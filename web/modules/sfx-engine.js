// web/modules/sfx-engine.js
// Soundboard Tática de Efeitos Sonoros (SFX) com Ducking Automático e Atalhos // Ordo Realitas

(function() {
  'use strict';

  // -------------------------------------------------------------------
  // 1. CATÁLOGO DE SFX (Totalmente customizável pelo Mestre)
  // -------------------------------------------------------------------
  const DEFAULT_SFX = [];

  // -------------------------------------------------------------------
  // 2. ESTADO DA SOUNDBOARD
  // -------------------------------------------------------------------
  const state = {
    audioCtx: null,
    masterSfxVolume: 0.85,
    isDuckingEnabled: true,
    activeTab: 'all',
    categories: [
      { id: 'paranormal', name: '🩸 Outro Lado' },
      { id: 'tension', name: '🏚️ Tensão & Ambiente' },
      { id: 'combat', name: '⚔️ Combate' },
      { id: 'custom', name: '📁 Geral / Outros' }
    ],
    customSfx: [],
    audioBuffers: new Map(), // url -> AudioBuffer
    bindingHotkeySfxId: null, // ID do som aguardando pressionamento de tecla
    editingSfxId: null, // ID do som em edição no modal (ou null para novo)
    selectedUploadFile: null,
    dom: {}
  };

  // Carrega atalhos customizados do localStorage
  function getCustomHotkeys() {
    try {
      return JSON.parse(localStorage.getItem('ordo_sfx_hotkeys') || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveCustomHotkeys(map) {
    try {
      localStorage.setItem('ordo_sfx_hotkeys', JSON.stringify(map));
    } catch (_) {}
  }

  function getEffectiveHotkey(sfx) {
    const customMap = getCustomHotkeys();
    if (customMap[sfx.id] !== undefined) return customMap[sfx.id];
    return sfx.defaultHotkey || sfx.hotkey || '';
  }

  const isPopoutMode = Boolean(
    window.SFX_POPOUT_MODE ||
    new URLSearchParams(window.location.search).get('popout') === '1'
  );

  const sfxChannel = typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('ordem_sfx_sync')
    : null;

  let sfxPopoutWin = null;
  let sfxPopoutWatchTimer = null;
  let isMainTabletopConnected = Boolean(isPopoutMode && window.opener && !window.opener.closed);

  function postSfxSync(type, payload = {}) {
    if (!sfxChannel) return;
    try {
      sfxChannel.postMessage({ type, ...payload });
    } catch (_) {}
  }

  function updatePopoutSyncBadge(connected) {
    isMainTabletopConnected = Boolean(connected);
    const badge = document.getElementById('sfx-popout-sync-badge');
    if (!badge) return;
    if (connected) {
      badge.textContent = '🟢 Mesa Conectada';
      badge.classList.remove('is-standalone');
      badge.title = 'Disparos aqui tocam e transmitem pela Mesa Tática aberta';
    } else {
      badge.textContent = '🟡 Modo Standalone';
      badge.classList.add('is-standalone');
      badge.title = 'Nenhuma Mesa Tática principal detectada; tocando localmente';
    }
  }

  function isGmUser() {
    if (isPopoutMode) {
      try {
        if (window.opener && !window.opener.closed && typeof window.opener.isGM === 'function') {
          return window.opener.isGM();
        }
      } catch (_) {}
      return new URLSearchParams(window.location.search).get('gm') !== '0';
    }
    if (typeof window.isGM === 'function') return window.isGM();
    if (window.TabletopState) {
      if (typeof window.TabletopState.isAuthorizedGM === 'boolean') {
        return window.TabletopState.isAuthorizedGM && (window.TabletopState.mode === 'gm');
      }
      if (window.TabletopState.mode) return window.TabletopState.mode === 'gm';
    }
    return Boolean(document.body.classList.contains('mode-gm'));
  }

  function openPopout() {
    if (!isGmUser()) {
      if (typeof window.showToast === 'function') {
        window.showToast('🔒 Apenas o Mestre pode destacar a Soundboard.', 'warning');
      }
      return null;
    }

    if (sfxPopoutWin && !sfxPopoutWin.closed) {
      sfxPopoutWin.focus();
      closeDrawer();
      return sfxPopoutWin;
    }

    const url = 'sfx-popout.html?gm=1&v=20261112_01';
    sfxPopoutWin = window.open(
      url,
      'ordem_sfx_popout',
      'width=920,height=660,menubar=no,toolbar=no,location=no,status=no,resizable=yes'
    );

    if (!sfxPopoutWin) {
      if (typeof window.showToast === 'function') {
        window.showToast('⚠️ Pop-up bloqueado! Permita janelas pop-up para destacar o Soundboard.', 'warning', 5000);
      }
      return null;
    }

    closeDrawer();

    if (sfxPopoutWatchTimer) clearInterval(sfxPopoutWatchTimer);
    sfxPopoutWatchTimer = setInterval(() => {
      if (!sfxPopoutWin || sfxPopoutWin.closed) {
        clearInterval(sfxPopoutWatchTimer);
        sfxPopoutWatchTimer = null;
        sfxPopoutWin = null;
      }
    }, 600);

    return sfxPopoutWin;
  }

  function getAudioContext() {
    if (!state.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtxClass) return null;
      state.audioCtx = new AudioCtxClass();
    }
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }
    return state.audioCtx;
  }

  // Pre-carrega buffer de áudio na memória
  async function loadAudioBuffer(url) {
    if (state.audioBuffers.has(url)) return state.audioBuffers.get(url);
    const ctx = getAudioContext();
    if (!ctx) return null;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const arrayBuf = await resp.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arrayBuf);
      state.audioBuffers.set(url, audioBuf);
      return audioBuf;
    } catch (err) {
      console.warn('Erro ao carregar buffer de SFX:', url, err);
      return null;
    }
  }

  // Pré-carrega todos os SFX padrão em segundo plano
  function preloadDefaultBuffers() {
    DEFAULT_SFX.forEach(s => {
      loadAudioBuffer(s.url);
    });
  }

  // -------------------------------------------------------------------
  // 3. REPRODUÇÃO LOCAL COM DUCKING
  // -------------------------------------------------------------------
  async function playSfxLocally(sfxItem, customVolume = null) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const baseVol = (typeof customVolume === 'number') ? customVolume : (sfxItem.volume || 1.0);
    const finalGain = Math.max(0, Math.min(1.5, baseVol * state.masterSfxVolume));

    // Ducking automático na música de fundo/ambiência
    if (state.isDuckingEnabled && window.AmbientAudio && typeof window.AmbientAudio.applyDucking === 'function') {
      const dur = sfxItem.duration || 1.5;
      window.AmbientAudio.applyDucking(dur + 0.2, 0.35);
    }

    // Tenta tocar via AudioBuffer (zero latência)
    let buffer = state.audioBuffers.get(sfxItem.url);
    if (!buffer) {
      buffer = await loadAudioBuffer(sfxItem.url);
    }

    if (buffer) {
      try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(finalGain, ctx.currentTime);
        source.connect(gainNode);
        gainNode.connect(ctx.destination);
        source.start(0);
        return;
      } catch (err) {
        console.warn('Fallback para HTMLAudio:', err);
      }
    }

    // Fallback via HTMLAudioElement
    try {
      const audioEl = new Audio(sfxItem.url);
      audioEl.volume = Math.max(0, Math.min(1.0, finalGain));
      audioEl.play().catch(e => console.warn('Erro ao tocar HTMLAudio SFX:', e));
    } catch (e) {}
  }

  // -------------------------------------------------------------------
  // 4. DISPARO PELO MESTRE (BROADCAST VIA WEBSOCKET)
  // -------------------------------------------------------------------
  function triggerSfx(sfxItem) {
    if (!isGmUser()) {
      if (typeof window.showToast === 'function') {
        window.showToast('🔒 Apenas o Mestre pode disparar efeitos sonoros na mesa.', 'warning');
      }
      return;
    }

    // Feedback visual momentâneo no Pad da janela atual
    const pad = document.querySelector(`.sfx-pad-card[data-sfx-id="${sfxItem.id}"]`);
    if (pad) {
      pad.classList.add('is-playing');
      setTimeout(() => pad.classList.remove('is-playing'), Math.round((sfxItem.duration || 1.2) * 1000));
    }

    // Se estiver na janela destacada e a Mesa principal estiver conectada, delega a ela
    // para evitar áudio duplicado e garantir Ducking + broadcast WebSocket na sala
    if (isPopoutMode) {
      try {
        if (window.opener && !window.opener.closed && window.opener.sfxEngine) {
          window.opener.sfxEngine.state.masterSfxVolume = state.masterSfxVolume;
          window.opener.sfxEngine.state.isDuckingEnabled = state.isDuckingEnabled;
          window.opener.sfxEngine.triggerSfx(sfxItem);
          return;
        }
      } catch (_) {}

      if (sfxChannel && isMainTabletopConnected) {
        postSfxSync('SFX_POPOUT_TRIGGER', {
          sfxItem,
          masterSfxVolume: state.masterSfxVolume,
          isDuckingEnabled: state.isDuckingEnabled
        });
        return;
      }
    }

    // Toca imediatamente na máquina do Mestre
    playSfxLocally(sfxItem);

    // Notifica janela destacada (caso aberta) para refletir pulso visual se disparado pela Mesa
    if (!isPopoutMode && sfxChannel) {
      postSfxSync('SFX_PAD_PULSE', { sfxId: sfxItem.id, duration: sfxItem.duration || 1.2 });
    }

    // Notifica todos os participantes conectados via WebSocket
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'SFX_TRIGGER',
        sfxId: sfxItem.id,
        name: sfxItem.name,
        url: sfxItem.url,
        volume: sfxItem.volume || 1.0,
        duration: sfxItem.duration || 1.5
      });
    }

    // Registra discretamente no battle log se houver
    if (typeof window.addBattleLogEntry === 'function') {
      window.addBattleLogEntry('Mestre', 'chat-msg', `${sfxItem.icon || '🔊'} ${sfxItem.name}`, `Efeito sonoro disparado na cena.`, '', false, false, false);
    }
  }

  // -------------------------------------------------------------------
  // 5. RECEBIMENTO VIA WEBSOCKET (RECEPÇÃO NOS PLAYERS)
  // -------------------------------------------------------------------
  function handleIncomingSocketMessage(msg) {
    if (!msg || msg.type !== 'SFX_TRIGGER') return;
    // O Mestre já tocou instantaneamente no clique local
    if (isGmUser() && msg.sender?.isGM && msg.sender?.clientId === window.TabletopState?.myClientId) {
      return;
    }
    const item = {
      id: msg.sfxId,
      name: msg.name,
      url: msg.url,
      volume: msg.volume || 1.0,
      duration: msg.duration || 1.5
    };
    playSfxLocally(item);
  }

  // -------------------------------------------------------------------
  // 6. GERENCIADOR DE ATALHOS DE TECLADO
  // -------------------------------------------------------------------
  function setupGlobalHotkeyListener() {
    window.addEventListener('keydown', (e) => {
      // 1. Se estiver gravando nova tecla para um pad
      if (state.bindingHotkeySfxId) {
        e.preventDefault();
        e.stopPropagation();
        const pressedKey = e.key.toUpperCase();
        const sfxId = state.bindingHotkeySfxId;
        state.bindingHotkeySfxId = null;

        const map = getCustomHotkeys();
        if (pressedKey === 'ESCAPE' || pressedKey === 'BACKSPACE' || pressedKey === 'DELETE') {
          delete map[sfxId];
          if (typeof window.showToast === 'function') window.showToast('Atalho de tecla removido.', 'info');
        } else {
          map[sfxId] = pressedKey;
          if (typeof window.showToast === 'function') window.showToast(`Atalho configurado: [${pressedKey}]`, 'success');
        }
        saveCustomHotkeys(map);
        renderPads();
        return;
      }

      // 2. Atalhos normais: apenas para o Mestre
      if (!isGmUser()) return;

      // Ignora se o usuário estiver digitando em campos de texto
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable)) {
        return;
      }

      // Teclas modificadoras puras não disparam
      if (e.key === 'Control' || e.key === 'Alt' || e.key === 'Shift' || e.key === 'Meta') return;

      const pressedKey = e.key.toUpperCase();
      const allSfx = [...DEFAULT_SFX, ...state.customSfx];
      const matched = allSfx.find(s => getEffectiveHotkey(s) === pressedKey);

      if (matched) {
        e.preventDefault();
        triggerSfx(matched);
      }
    });
  }

  // -------------------------------------------------------------------
  // 7. CARREGAMENTO, CATEGORIAS E CRUD DE SFX
  // -------------------------------------------------------------------
  async function loadCategoriesFromServer() {
    try {
      const resp = await fetch('/api/sfx/categories');
      if (resp.ok) {
        const list = await resp.json();
        if (Array.isArray(list) && list.length > 0) {
          state.categories = list;
          renderCategoryTabs();
          updateCategorySelects();
        }
      }
    } catch (err) {
      console.warn('Erro ao carregar categorias de SFX:', err);
    }
  }

  async function createCategory(name, icon = '🏷️') {
    const rawName = String(name || '').trim();
    if (!rawName) return null;
    try {
      const resp = await fetch('/api/sfx/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: rawName, icon })
      });
      const res = await resp.json();
      if (res.success && res.category) {
        if (!state.categories.some(c => c.id === res.category.id)) {
          state.categories.push(res.category);
        }
        renderCategoryTabs();
        updateCategorySelects(res.category.id);
        postSfxSync('SFX_SYNC_CATALOG');
        if (typeof window.showToast === 'function') window.showToast(`Categoria "${res.category.name}" criada!`, 'success');
        return res.category;
      }
    } catch (err) {
      console.error('Falha ao criar categoria:', err);
    }
    return null;
  }

  async function loadCustomSfxFromServer() {
    try {
      const resp = await fetch('/api/sfx');
      if (resp.ok) {
        const list = await resp.json();
        if (Array.isArray(list)) {
          state.customSfx = list;
          renderCategoryTabs();
          renderPads();
        }
      }
    } catch (err) {
      console.warn('Erro ao carregar SFX customizados:', err);
    }
  }

  async function uploadCustomSfx(fileOrUrl, metadata) {
    try {
      if (typeof fileOrUrl === 'string') {
        const resp = await fetch('/api/sfx/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: metadata.name,
            category: metadata.category || 'custom',
            icon: metadata.icon || '🔊',
            hotkey: metadata.hotkey || '',
            volume: metadata.volume || 1.0,
            url: fileOrUrl
          })
        });
        const res = await resp.json();
        if (res.success && res.sfx) {
          state.customSfx = state.customSfx.filter(s => s.id !== res.sfx.id);
          state.customSfx.push(res.sfx);
          renderCategoryTabs();
          renderPads();
          return res.sfx;
        }
      } else {
        const formData = new FormData();
        formData.append('audio', fileOrUrl);
        formData.append('name', metadata.name);
        formData.append('category', metadata.category || 'custom');
        formData.append('icon', metadata.icon || '🔊');
        formData.append('hotkey', metadata.hotkey || '');
        formData.append('volume', metadata.volume || 1.0);

        const resp = await fetch('/api/sfx/upload', {
          method: 'POST',
          body: formData
        });
        const res = await resp.json();
        if (res.success && res.sfx) {
          state.customSfx = state.customSfx.filter(s => s.id !== res.sfx.id);
          state.customSfx.push(res.sfx);
          renderCategoryTabs();
          renderPads();
          return res.sfx;
        }
      }
    } catch (err) {
      console.error('Falha no upload de SFX:', err);
    }
    return null;
  }

  async function editCustomSfx(id, fileOrUrlOrNull, metadata) {
    try {
      if (fileOrUrlOrNull && typeof fileOrUrlOrNull !== 'string') {
        // Envio com novo arquivo
        const formData = new FormData();
        formData.append('id', id);
        formData.append('audio', fileOrUrlOrNull);
        formData.append('name', metadata.name);
        formData.append('category', metadata.category || 'custom');
        formData.append('icon', metadata.icon || '🔊');
        formData.append('hotkey', metadata.hotkey || '');
        formData.append('volume', metadata.volume || 1.0);

        const resp = await fetch('/api/sfx/edit', {
          method: 'POST',
          body: formData
        });
        const res = await resp.json();
        if (res.success && res.sfx) {
          const idx = state.customSfx.findIndex(s => s.id === id);
          if (idx !== -1) state.customSfx[idx] = res.sfx;
          else state.customSfx.push(res.sfx);
          renderPads();
          return res.sfx;
        }
      } else {
        // Envio de metadados (e url se alterada)
        const payload = {
          id,
          name: metadata.name,
          category: metadata.category || 'custom',
          icon: metadata.icon || '🔊',
          hotkey: metadata.hotkey || '',
          volume: metadata.volume || 1.0
        };
        if (typeof fileOrUrlOrNull === 'string' && fileOrUrlOrNull) {
          payload.url = fileOrUrlOrNull;
        }
        const resp = await fetch('/api/sfx/edit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const res = await resp.json();
        if (res.success && res.sfx) {
          const idx = state.customSfx.findIndex(s => s.id === id);
          if (idx !== -1) state.customSfx[idx] = res.sfx;
          else state.customSfx.push(res.sfx);
          renderPads();
          return res.sfx;
        }
      }
    } catch (err) {
      console.error('Falha ao editar SFX:', err);
    }
    return null;
  }

  async function deleteCustomSfx(id) {
    if (!confirm('Deseja realmente excluir este efeito sonoro customizado?')) return;
    try {
      const resp = await fetch('/api/sfx/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const res = await resp.json();
      if (res.success) {
        state.customSfx = state.customSfx.filter(s => s.id !== id);
        renderCategoryTabs();
        renderPads();
        postSfxSync('SFX_SYNC_CATALOG');
        if (typeof window.showToast === 'function') window.showToast('Efeito sonoro removido.', 'info');
      }
    } catch (err) {
      console.warn('Erro ao excluir SFX:', err);
    }
  }

  // -------------------------------------------------------------------
  // 8. INTERFACE DO USUÁRIO (DRAWER, TABS, MODAL)
  // -------------------------------------------------------------------
  function renderCategoryTabs() {
    const tabsBar = document.getElementById('sfx-category-tabs-bar');
    if (!tabsBar) return;

    const allSfx = [...DEFAULT_SFX, ...state.customSfx];

    let html = `
      <button class="sfx-tab-btn ${state.activeTab === 'all' ? 'is-active' : ''}" data-tab="all" type="button">
        📁 Todos os Sons (${allSfx.length})
      </button>
    `;

    for (const cat of state.categories) {
      const count = allSfx.filter(s => s.category === cat.id).length;
      html += `
        <button class="sfx-tab-btn ${state.activeTab === cat.id ? 'is-active' : ''}" data-tab="${cat.id}" type="button">
          ${cat.name} ${count > 0 ? `(${count})` : ''}
        </button>
      `;
    }

    html += `
      <button id="btn-sfx-tab-add-cat" class="sfx-tab-btn" type="button" style="color: #4ade80; border-bottom-color: transparent;" title="Criar nova categoria">
        ➕ Nova Categoria
      </button>
    `;

    tabsBar.innerHTML = html;

    // Conecta eventos de clique nas abas
    tabsBar.querySelectorAll('.sfx-tab-btn').forEach(btn => {
      if (btn.id === 'btn-sfx-tab-add-cat') {
        btn.addEventListener('click', () => {
          const catName = prompt('Digite o nome da nova categoria de efeitos sonoros:');
          if (catName && catName.trim()) {
            createCategory(catName.trim(), '🏷️');
          }
        });
        return;
      }

      btn.addEventListener('click', () => {
        tabsBar.querySelectorAll('.sfx-tab-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        state.activeTab = btn.getAttribute('data-tab') || 'all';
        renderPads();
      });
    });
  }

  function updateCategorySelects(selectedId = null) {
    const select = document.getElementById('sfx-input-category');
    if (!select) return;

    const cur = selectedId || select.value || 'custom';
    select.innerHTML = state.categories.map(c => `
      <option value="${c.id}" ${c.id === cur ? 'selected' : ''}>${c.name}</option>
    `).join('');
  }

  function buildDOM() {
    // 1. Botão do Header [ 🔊 SFX ] (apenas na Mesa Tática integrada)
    let hudBtn = null;
    if (!isPopoutMode) {
      hudBtn = document.getElementById('btn-hud-sfx-board');
      if (!hudBtn) {
        const hudBar = document.querySelector('.map-floating-hud');
        if (hudBar) {
          hudBtn = document.createElement('button');
          hudBtn.id = 'btn-hud-sfx-board';
          hudBtn.className = 'btn-hud-icon btn-sfx-hud gm-only';
          hudBtn.title = 'Soundboard de Efeitos Sonoros com Ducking e Atalhos (Mestre)';
          hudBtn.type = 'button';
          hudBtn.innerHTML = `
            <span class="sfx-hud-icon">🔊</span>
            <span class="sfx-hud-label">SFX</span>
          `;
          const ambBtn = document.getElementById('btn-hud-ambient-audio');
          if (ambBtn && ambBtn.parentNode === hudBar) {
            hudBar.insertBefore(hudBtn, ambBtn.nextSibling);
          } else {
            hudBar.appendChild(hudBtn);
          }
        }
      }
    }
    state.dom.hudBtn = hudBtn;

    // 2. Drawer / Painel da Soundboard
    let drawer = document.getElementById('sfx-drawer-backdrop');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'sfx-drawer-backdrop';
      drawer.className = isPopoutMode
        ? 'sfx-drawer-backdrop sfx-is-popout is-open'
        : 'sfx-drawer-backdrop';
      drawer.innerHTML = `
        <div class="sfx-drawer-dialog" role="dialog" aria-modal="${isPopoutMode ? 'false' : 'true'}" aria-labelledby="sfx-drawer-title">
          <!-- Header -->
          <div class="sfx-drawer-header">
            <div class="sfx-header-left">
              <span class="sfx-header-badge">ORD-SFX // v1.2</span>
              <h3 class="sfx-header-title" id="sfx-drawer-title">SOUNDBOARD TÁTICA // SFX</h3>
              ${isPopoutMode ? '<span id="sfx-popout-sync-badge" class="sfx-popout-sync-badge">🟡 Conectando...</span>' : ''}
            </div>
            <div class="sfx-header-actions">
              <button id="btn-sfx-open-new-cat" class="btn-sfx-header-cat" type="button" title="Criar nova aba de categoria">🏷️ Nova Categoria</button>
              <button id="btn-sfx-open-upload" class="btn-sfx-header-add" type="button">➕ Novo SFX</button>
              ${isPopoutMode
                ? '<button id="btn-sfx-reincorporate" class="btn-sfx-reincorporate" type="button" title="Fechar janela destacada e voltar para a Mesa">⇲ Reincorporar</button>'
                : '<button id="btn-sfx-popout" class="btn-sfx-header-popout" type="button" title="Destacar Soundboard em janela separada (sempre à mão)">⧉ Destacar</button><button id="btn-sfx-close-drawer" class="btn-sfx-close" type="button" title="Fechar">✕</button>'}
            </div>
          </div>

          <!-- Toolbar (Volume e Ducking) -->
          <div class="sfx-drawer-toolbar">
            <div class="sfx-volume-group">
              <span>🔊 Volume SFX:</span>
              <input type="range" id="sfx-master-slider" class="sfx-volume-slider" min="0" max="100" value="85" />
              <span id="sfx-master-val">85%</span>
            </div>
            <div class="sfx-ducking-group">
              <label class="sfx-checkbox-label" title="Diminui suavemente a música de fundo enquanto o efeito sonoro toca">
                <input type="checkbox" id="sfx-ducking-toggle" checked />
                <span>Audio Ducking na Música (Atenuação Automática)</span>
              </label>
            </div>
          </div>

          <!-- Category Tabs (Dinâmico) -->
          <div id="sfx-category-tabs-bar" class="sfx-category-tabs"></div>

          <!-- Pads Body -->
          <div class="sfx-pads-body">
            <div id="sfx-pads-grid" class="sfx-pads-grid"></div>
          </div>
        </div>
      `;
      const mountTarget = isPopoutMode ? (document.getElementById('sfx-popout-mount') || document.body) : document.body;
      mountTarget.appendChild(drawer);
    }
    state.dom.drawer = drawer;

    // 3. Modal de Adicionar / Editar SFX
    let uploadModal = document.getElementById('sfx-upload-modal-backdrop');
    if (!uploadModal) {
      uploadModal = document.createElement('div');
      uploadModal.id = 'sfx-upload-modal-backdrop';
      uploadModal.className = 'sfx-upload-modal-backdrop';
      uploadModal.innerHTML = `
        <div class="sfx-upload-modal-dialog">
          <div class="sfx-upload-header">
            <h4 class="sfx-upload-title" id="sfx-modal-dialog-title">ADICIONAR NOVO EFEITO SONORO</h4>
            <button class="btn-sfx-modal-close" id="btn-sfx-modal-close-x" type="button" title="Fechar">✕</button>
          </div>

          <!-- Dropzone de Arquivo -->
          <div class="sfx-form-row">
            <label class="sfx-form-label">Arquivo de Áudio (.mp3, .wav, .ogg):</label>
            <div id="sfx-dropzone" class="sfx-dropzone">
              <input type="file" id="sfx-file-input" accept="audio/*" style="display: none;" />
              <div class="sfx-dropzone-text" id="sfx-dropzone-label">
                📁 Clique ou arraste um arquivo de áudio aqui
              </div>
            </div>
          </div>

          <!-- URL Direta ou Freesound -->
          <div class="sfx-form-row">
            <label class="sfx-form-label">Ou Cole a URL Direta do Áudio / Freesound:</label>
            <input type="text" id="sfx-input-url" class="sfx-form-input" placeholder="https://freesound.org/... ou https://exemplo.com/audio.mp3" />
            <div id="sfx-freesound-badge" class="sfx-url-status-badge">
              🔊 <strong>Link do Freesound Detectado:</strong> O áudio será extraído e salvo no servidor automaticamente!
            </div>
          </div>

          <!-- Linha: Nome do Som + Ícone -->
          <div class="sfx-form-cols">
            <div class="sfx-form-row sfx-col-flex">
              <label class="sfx-form-label">Nome do Som:</label>
              <input type="text" id="sfx-input-name" class="sfx-form-input" placeholder="Ex: Batida na Porta, Rugido..." />
            </div>
            <div class="sfx-form-row sfx-col-fixed-sm">
              <label class="sfx-form-label" style="justify-content: center;">Ícone:</label>
              <input type="text" id="sfx-input-icon" class="sfx-form-input" value="🔊" style="text-align: center; font-size: 16px;" maxlength="4" />
            </div>
          </div>

          <!-- Linha: Categoria com Botão de Criar Nova Categoria -->
          <div class="sfx-form-row">
            <label class="sfx-form-label">Categoria:</label>
            <div class="sfx-category-select-wrap">
              <select id="sfx-input-category" class="sfx-form-input" style="flex: 1;"></select>
              <button id="btn-sfx-inline-cat" class="btn-sfx-inline-cat" type="button" title="Criar nova categoria">➕ Nova</button>
            </div>
            <div id="sfx-new-category-box" class="sfx-new-category-box">
              <input type="text" id="sfx-new-category-name" class="sfx-form-input" placeholder="Nome da nova categoria (ex: Portas, Monstros...)" style="flex: 1;" />
              <button id="btn-sfx-save-cat" class="btn-sfx-save-cat" type="button">Criar Categoria</button>
            </div>
          </div>

          <!-- Linha: Atalho de Teclado + Volume (Ganho) -->
          <div class="sfx-form-cols">
            <div class="sfx-form-row sfx-col-flex">
              <label class="sfx-form-label">Tecla de Atalho:</label>
              <input type="text" id="sfx-input-hotkey" class="sfx-form-input" placeholder="Ex: T, 1, K" maxlength="2" style="text-transform: uppercase; text-align: center; font-weight: 700; color: #ffd700;" />
            </div>
            <div class="sfx-form-row sfx-col-flex">
              <label class="sfx-form-label">Volume (Ganho):</label>
              <div class="sfx-modal-volume-wrap">
                <input type="range" id="sfx-input-volume" class="sfx-modal-volume-slider" min="0" max="150" value="100" />
                <span id="sfx-modal-volume-val" class="sfx-modal-volume-val">100%</span>
              </div>
            </div>
          </div>

          <!-- Ações do Modal -->
          <div class="sfx-upload-actions">
            <button id="btn-sfx-cancel-upload" class="btn-sfx-cancel" type="button">Cancelar</button>
            <button id="btn-sfx-save-upload" class="btn-sfx-confirm" type="button">Salvar Efeito</button>
          </div>
        </div>
      `;
      document.body.appendChild(uploadModal);
    }
    state.dom.uploadModal = uploadModal;

    bindEvents();
    renderCategoryTabs();
    updateCategorySelects();
  }

  // -------------------------------------------------------------------
  // 9. RENDERIZAÇÃO DOS PADS DA SOUNDBOARD
  // -------------------------------------------------------------------
  function renderPads() {
    const grid = document.getElementById('sfx-pads-grid');
    if (!grid) return;

    const allSfx = [...DEFAULT_SFX, ...state.customSfx];
    const filtered = allSfx.filter(s => {
      if (state.activeTab === 'all') return true;
      return s.category === state.activeTab;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 48px 24px; text-align: center; color: #94a3b8; font-size: 13px;">
          <div style="font-size: 32px; margin-bottom: 8px;">🔊</div>
          <strong style="color: #c9a227; font-size: 15px;">Nenhum efeito sonoro cadastrado nesta categoria</strong><br><br>
          Clique no botão <strong style="color: #4ade80;">[➕ Novo SFX]</strong> acima para enviar seus próprios arquivos de áudio (.mp3, .wav, .ogg) ou colar links do Freesound!
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(sfx => {
      const hotkey = getEffectiveHotkey(sfx);
      const isBinding = (state.bindingHotkeySfxId === sfx.id);

      return `
        <div class="sfx-pad-card" data-sfx-id="${sfx.id}" title="Clique para disparar som na cena">
          <div class="sfx-pad-icon">${sfx.icon || '🔊'}</div>
          <div class="sfx-pad-name" title="${sfx.name}">${sfx.name}</div>
          <div class="sfx-pad-footer">
            <span class="sfx-hotkey-badge ${isBinding ? 'is-binding' : ''}" data-bind-id="${sfx.id}" title="Clique para alterar a tecla de atalho">
              ${isBinding ? 'Pressione Tecla...' : (hotkey ? `[${hotkey}]` : '+ Atalho')}
            </span>
            <span class="sfx-pad-duration">${sfx.duration ? sfx.duration + 's' : ''}</span>
            <div style="display: flex; gap: 2px;">
              <button class="btn-sfx-pad-edit" data-edit-id="${sfx.id}" title="Editar este efeito">✏️</button>
              <button class="btn-sfx-pad-delete" data-del-id="${sfx.id}" title="Excluir este efeito">🗑️</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Liga cliques nos cards e botões
    grid.querySelectorAll('.sfx-pad-card').forEach(card => {
      const sfxId = card.getAttribute('data-sfx-id');
      const item = allSfx.find(s => s.id === sfxId);
      if (!item) return;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.sfx-hotkey-badge') || e.target.closest('.btn-sfx-pad-edit') || e.target.closest('.btn-sfx-pad-delete')) {
          return;
        }
        triggerSfx(item);
      });

      const badge = card.querySelector('.sfx-hotkey-badge');
      if (badge) {
        badge.addEventListener('click', (e) => {
          e.stopPropagation();
          state.bindingHotkeySfxId = (state.bindingHotkeySfxId === sfxId) ? null : sfxId;
          renderPads();
        });
      }

      const editBtn = card.querySelector('.btn-sfx-pad-edit');
      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openUploadModal(item);
        });
      }

      const delBtn = card.querySelector('.btn-sfx-pad-delete');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteCustomSfx(sfxId);
        });
      }
    });
  }

  // -------------------------------------------------------------------
  // 10. CONTROLE DO MODAL DE UPLOAD / EDIÇÃO
  // -------------------------------------------------------------------
  function openUploadModal(existingSfx = null) {
    const uploadModal = state.dom.uploadModal;
    if (!uploadModal) return;

    state.selectedUploadFile = null;
    const fileInput = document.getElementById('sfx-file-input');
    if (fileInput) fileInput.value = '';

    const titleEl = document.getElementById('sfx-modal-dialog-title');
    const saveBtn = document.getElementById('btn-sfx-save-upload');
    const dropzoneLabel = document.getElementById('sfx-dropzone-label');
    const urlInput = document.getElementById('sfx-input-url');
    const nameInput = document.getElementById('sfx-input-name');
    const iconInput = document.getElementById('sfx-input-icon');
    const hotkeyInput = document.getElementById('sfx-input-hotkey');
    const catSelect = document.getElementById('sfx-input-category');
    const volSlider = document.getElementById('sfx-input-volume');
    const volVal = document.getElementById('sfx-modal-volume-val');
    const fsBadge = document.getElementById('sfx-freesound-badge');
    const newCatBox = document.getElementById('sfx-new-category-box');

    if (newCatBox) newCatBox.classList.remove('is-open');
    if (fsBadge) fsBadge.classList.remove('is-visible');

    updateCategorySelects(existingSfx ? existingSfx.category : null);

    if (existingSfx) {
      state.editingSfxId = existingSfx.id;
      if (titleEl) titleEl.textContent = `EDITAR EFEITO: ${existingSfx.name}`;
      if (saveBtn) saveBtn.textContent = 'Salvar Alterações';
      if (nameInput) nameInput.value = existingSfx.name || '';
      if (iconInput) iconInput.value = existingSfx.icon || '🔊';
      if (hotkeyInput) hotkeyInput.value = existingSfx.hotkey || '';
      if (catSelect) catSelect.value = existingSfx.category || 'custom';
      
      const volNum = Math.round((existingSfx.volume !== undefined ? existingSfx.volume : 1.0) * 100);
      if (volSlider) volSlider.value = volNum;
      if (volVal) volVal.textContent = `${volNum}%`;

      if (urlInput) urlInput.value = existingSfx.url || '';
      if (dropzoneLabel) {
        dropzoneLabel.textContent = `🎵 Arquivo atual: ${existingSfx.fileName || existingSfx.name} (clique para substituir se desejar)`;
      }
    } else {
      state.editingSfxId = null;
      if (titleEl) titleEl.textContent = 'ADICIONAR NOVO EFEITO SONORO';
      if (saveBtn) saveBtn.textContent = 'Salvar Efeito';
      if (nameInput) nameInput.value = '';
      if (iconInput) iconInput.value = '🔊';
      if (hotkeyInput) hotkeyInput.value = '';
      if (urlInput) urlInput.value = '';
      if (volSlider) volSlider.value = 100;
      if (volVal) volVal.textContent = '100%';
      if (dropzoneLabel) dropzoneLabel.textContent = '📁 Clique ou arraste um arquivo de áudio aqui';
    }

    uploadModal.classList.add('is-open');
  }

  function closeUploadModal() {
    const uploadModal = state.dom.uploadModal;
    if (uploadModal) uploadModal.classList.remove('is-open');
    state.editingSfxId = null;
    state.selectedUploadFile = null;
  }

  // -------------------------------------------------------------------
  // 11. BINDING DE EVENTOS DA INTERFACE
  // -------------------------------------------------------------------
  function bindEvents() {
    // Abrir drawer da Soundboard
    state.dom.hudBtn?.addEventListener('click', openDrawer);

    // Destacar Soundboard em janela própria (estilo Ficha)
    document.getElementById('btn-sfx-popout')?.addEventListener('click', openPopout);

    // Reincorporar Soundboard na Mesa Tática (a partir da janela destacada)
    document.getElementById('btn-sfx-reincorporate')?.addEventListener('click', () => {
      postSfxSync('SFX_POPOUT_REINCORPORATE');
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.focus();
          if (window.opener.sfxEngine) window.opener.sfxEngine.openDrawer();
        }
      } catch (_) {}
      window.close();
    });

    // Fechar drawer (apenas no modo embutido)
    document.getElementById('btn-sfx-close-drawer')?.addEventListener('click', closeDrawer);
    if (!isPopoutMode) {
      state.dom.drawer?.addEventListener('click', (e) => {
        if (e.target === state.dom.drawer) closeDrawer();
      });
    }

    // Volume Master SFX
    const volSlider = document.getElementById('sfx-master-slider');
    const volVal = document.getElementById('sfx-master-val');
    if (volSlider && volVal) {
      volSlider.addEventListener('input', (e) => {
        state.masterSfxVolume = parseInt(e.target.value, 10) / 100;
        volVal.textContent = `${e.target.value}%`;
        postSfxSync('SFX_SYNC_AUDIO_PREFS', {
          masterSfxVolume: state.masterSfxVolume,
          isDuckingEnabled: state.isDuckingEnabled
        });
      });
    }

    // Toggle de Audio Ducking
    const duckingToggle = document.getElementById('sfx-ducking-toggle');
    if (duckingToggle) {
      duckingToggle.addEventListener('change', (e) => {
        state.isDuckingEnabled = e.target.checked;
        postSfxSync('SFX_SYNC_AUDIO_PREFS', {
          masterSfxVolume: state.masterSfxVolume,
          isDuckingEnabled: state.isDuckingEnabled
        });
      });
    }

    // Abrir Modal de Upload
    document.getElementById('btn-sfx-open-upload')?.addEventListener('click', () => {
      openUploadModal(null);
    });

    // Criar Nova Categoria via botão do header da Soundboard
    document.getElementById('btn-sfx-open-new-cat')?.addEventListener('click', () => {
      const catName = prompt('Digite o nome da nova categoria de efeitos sonoros:');
      if (catName && catName.trim()) {
        createCategory(catName.trim(), '🏷️');
      }
    });

    // Fechar Modal de Upload
    document.getElementById('btn-sfx-cancel-upload')?.addEventListener('click', closeUploadModal);
    document.getElementById('btn-sfx-modal-close-x')?.addEventListener('click', closeUploadModal);

    // Dropzone e Seleção de Arquivo
    const dropzone = document.getElementById('sfx-dropzone');
    const fileInput = document.getElementById('sfx-file-input');
    const dropzoneLabel = document.getElementById('sfx-dropzone-label');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          state.selectedUploadFile = e.dataTransfer.files[0];
          dropzoneLabel.textContent = `🎵 ${state.selectedUploadFile.name}`;
          const nameInput = document.getElementById('sfx-input-name');
          if (nameInput && !nameInput.value) {
            nameInput.value = state.selectedUploadFile.name.replace(/\.[^/.]+$/, "");
          }
        }
      });
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          state.selectedUploadFile = fileInput.files[0];
          dropzoneLabel.textContent = `🎵 ${state.selectedUploadFile.name}`;
          const nameInput = document.getElementById('sfx-input-name');
          if (nameInput && !nameInput.value) {
            nameInput.value = state.selectedUploadFile.name.replace(/\.[^/.]+$/, "");
          }
        }
      });
    }

    // Detector de links do Freesound em tempo real
    const urlInput = document.getElementById('sfx-input-url');
    const fsBadge = document.getElementById('sfx-freesound-badge');
    if (urlInput && fsBadge) {
      const checkUrl = () => {
        const val = urlInput.value.trim();
        if (val.includes('freesound.org')) {
          fsBadge.classList.add('is-visible');
        } else {
          fsBadge.classList.remove('is-visible');
        }
      };
      urlInput.addEventListener('input', checkUrl);
      urlInput.addEventListener('paste', () => setTimeout(checkUrl, 50));
    }

    // Slider de Volume no Modal
    const modalVolSlider = document.getElementById('sfx-input-volume');
    const modalVolVal = document.getElementById('sfx-modal-volume-val');
    if (modalVolSlider && modalVolVal) {
      modalVolSlider.addEventListener('input', (e) => {
        modalVolVal.textContent = `${e.target.value}%`;
      });
    }

    // Botão de alternar caixa de nova categoria inline
    const btnInlineCat = document.getElementById('btn-sfx-inline-cat');
    const newCatBox = document.getElementById('sfx-new-category-box');
    const newCatInput = document.getElementById('sfx-new-category-name');
    const btnSaveCat = document.getElementById('btn-sfx-save-cat');

    if (btnInlineCat && newCatBox) {
      btnInlineCat.addEventListener('click', () => {
        newCatBox.classList.toggle('is-open');
        if (newCatBox.classList.contains('is-open') && newCatInput) {
          newCatInput.focus();
        }
      });
    }

    if (btnSaveCat && newCatInput) {
      btnSaveCat.addEventListener('click', async () => {
        const val = newCatInput.value.trim();
        if (!val) {
          alert('Por favor, informe o nome da categoria.');
          return;
        }
        btnSaveCat.disabled = true;
        btnSaveCat.textContent = 'Criando...';
        const created = await createCategory(val, '🏷️');
        btnSaveCat.disabled = false;
        btnSaveCat.textContent = 'Criar Categoria';
        if (created) {
          newCatInput.value = '';
          newCatBox.classList.remove('is-open');
        }
      });
    }

    // Salvar Efeito (Upload ou Edição)
    document.getElementById('btn-sfx-save-upload')?.addEventListener('click', async () => {
      const name = document.getElementById('sfx-input-name').value.trim();
      const url = document.getElementById('sfx-input-url').value.trim();
      const icon = document.getElementById('sfx-input-icon').value.trim() || '🔊';
      const hotkey = document.getElementById('sfx-input-hotkey').value.trim().toUpperCase();
      const volume = parseInt(document.getElementById('sfx-input-volume').value, 10) / 100;
      const category = document.getElementById('sfx-input-category')?.value || 'custom';

      if (!name) {
        alert('Por favor, informe o nome do efeito sonoro.');
        return;
      }

      const isEdit = Boolean(state.editingSfxId);
      if (!isEdit && !state.selectedUploadFile && !url) {
        alert('Por favor, selecione um arquivo de áudio ou cole uma URL (ex: link do Freesound).');
        return;
      }

      const saveBtn = document.getElementById('btn-sfx-save-upload');
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = isEdit ? 'Salvando Alterações...' : 'Processando e Baixando Áudio...';
      }

      let res = null;
      if (isEdit) {
        const target = state.selectedUploadFile || url || null;
        res = await editCustomSfx(state.editingSfxId, target, { name, category, icon, hotkey, volume });
      } else {
        const target = state.selectedUploadFile || url;
        res = await uploadCustomSfx(target, { name, category, icon, hotkey, volume });
      }

      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = isEdit ? 'Salvar Alterações' : 'Salvar Efeito';
      }

      if (res) {
        closeUploadModal();
        state.activeTab = category;
        renderCategoryTabs();
        renderPads();
        postSfxSync('SFX_SYNC_CATALOG');
        if (typeof window.showToast === 'function') {
          window.showToast(`SFX "${name}" ${isEdit ? 'atualizado' : 'adicionado'} com sucesso!`, 'success');
        }
      } else {
        alert(`Erro ao ${isEdit ? 'atualizar' : 'salvar'} efeito sonoro. Verifique o link ou o arquivo e tente novamente.`);
      }
    });
  }

  function openDrawer() {
    if (!state.dom.drawer) return;
    state.dom.drawer.classList.add('is-open');
    state.dom.hudBtn?.classList.add('is-active');
    renderCategoryTabs();
    renderPads();
  }

  function closeDrawer() {
    if (!state.dom.drawer) return;
    state.dom.drawer.classList.remove('is-open');
    state.dom.hudBtn?.classList.remove('is-active');
    state.bindingHotkeySfxId = null;
  }

  function setupSyncChannel() {
    if (!sfxChannel) {
      updatePopoutSyncBadge(Boolean(isPopoutMode && window.opener && !window.opener.closed));
      return;
    }

    sfxChannel.onmessage = (event) => {
      const msg = event?.data;
      if (!msg || !msg.type) return;

      if (msg.type === 'SFX_PING_MAIN' && !isPopoutMode) {
        postSfxSync('SFX_PONG_MAIN', {
          masterSfxVolume: state.masterSfxVolume,
          isDuckingEnabled: state.isDuckingEnabled
        });
        return;
      }

      if (msg.type === 'SFX_PONG_MAIN' && isPopoutMode) {
        updatePopoutSyncBadge(true);
        if (typeof msg.masterSfxVolume === 'number') {
          state.masterSfxVolume = msg.masterSfxVolume;
          const slider = document.getElementById('sfx-master-slider');
          const val = document.getElementById('sfx-master-val');
          if (slider) slider.value = Math.round(state.masterSfxVolume * 100);
          if (val) val.textContent = `${Math.round(state.masterSfxVolume * 100)}%`;
        }
        if (typeof msg.isDuckingEnabled === 'boolean') {
          state.isDuckingEnabled = msg.isDuckingEnabled;
          const toggle = document.getElementById('sfx-ducking-toggle');
          if (toggle) toggle.checked = state.isDuckingEnabled;
        }
        return;
      }

      if (msg.type === 'SFX_POPOUT_TRIGGER' && !isPopoutMode && msg.sfxItem) {
        if (typeof msg.masterSfxVolume === 'number') {
          state.masterSfxVolume = msg.masterSfxVolume;
        }
        if (typeof msg.isDuckingEnabled === 'boolean') {
          state.isDuckingEnabled = msg.isDuckingEnabled;
        }
        triggerSfx(msg.sfxItem);
        return;
      }

      if (msg.type === 'SFX_PAD_PULSE' && isPopoutMode && msg.sfxId) {
        const pad = document.querySelector(`.sfx-pad-card[data-sfx-id="${msg.sfxId}"]`);
        if (pad) {
          pad.classList.add('is-playing');
          setTimeout(() => pad.classList.remove('is-playing'), Math.round((msg.duration || 1.2) * 1000));
        }
        return;
      }

      if (msg.type === 'SFX_POPOUT_REINCORPORATE' && !isPopoutMode) {
        openDrawer();
        return;
      }

      if (msg.type === 'SFX_SYNC_CATALOG') {
        loadCategoriesFromServer();
        loadCustomSfxFromServer();
        return;
      }

      if (msg.type === 'SFX_SYNC_AUDIO_PREFS') {
        if (typeof msg.masterSfxVolume === 'number') {
          state.masterSfxVolume = msg.masterSfxVolume;
          const slider = document.getElementById('sfx-master-slider');
          const val = document.getElementById('sfx-master-val');
          if (slider) slider.value = Math.round(state.masterSfxVolume * 100);
          if (val) val.textContent = `${Math.round(state.masterSfxVolume * 100)}%`;
        }
        if (typeof msg.isDuckingEnabled === 'boolean') {
          state.isDuckingEnabled = msg.isDuckingEnabled;
          const toggle = document.getElementById('sfx-ducking-toggle');
          if (toggle) toggle.checked = state.isDuckingEnabled;
        }
      }
    };

    if (isPopoutMode) {
      updatePopoutSyncBadge(Boolean(window.opener && !window.opener.closed));
      postSfxSync('SFX_PING_MAIN');
      window.addEventListener('beforeunload', () => {
        postSfxSync('SFX_POPOUT_CLOSED');
      });
    }
  }

  // -------------------------------------------------------------------
  // 12. INICIALIZAÇÃO DO MÓDULO
  // -------------------------------------------------------------------
  function init() {
    buildDOM();
    preloadDefaultBuffers();
    setupGlobalHotkeyListener();
    setupSyncChannel();
    loadCategoriesFromServer();
    loadCustomSfxFromServer();

    if (isPopoutMode) {
      renderCategoryTabs();
      renderPads();
    } else {
      // Registra listener no roteador global de WebSocket da Mesa Tática
      if (typeof window.registerTabletopMessageHandler === 'function') {
        window.registerTabletopMessageHandler(handleIncomingSocketMessage);
      } else {
        window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
        window.TabletopMessageHandlers.push(handleIncomingSocketMessage);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // -------------------------------------------------------------------
  // 13. EXPORTAÇÃO DA API PÚBLICA
  // -------------------------------------------------------------------
  window.sfxEngine = {
    get state() { return state; },
    isPopoutMode,
    DEFAULT_SFX,
    triggerSfx,
    playLocally: playSfxLocally,
    openDrawer,
    closeDrawer,
    openPopout,
    openUploadModal,
    closeUploadModal,
    uploadCustomSfx,
    editCustomSfx,
    deleteCustomSfx,
    createCategory
  };

  window.SFXEngine = window.sfxEngine;

})();
