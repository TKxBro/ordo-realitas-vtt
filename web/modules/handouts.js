/**
 * ORDEM PARANORMAL - MÓDULO DE HANDOUTS & EVIDÊNCIAS CONFIDENCIAIS
 * Ordo Realitas Tactical Tabletop Realtime Evidence System
 * 
 * Funcionalidades:
 * - Botão '[ 📂 Evidências ]' no topo do mapa e atalho mobile com badge dinâmica de contagem.
 * - Gaveta com acervo temático e pistas da campanha (Laudo, Carta, Fotos, K7, Luz Negra, Diário de Deus, etc).
 * - Visualização individual e Revelação em tempo real via WebSocket para todos os agentes conectados.
 * - Modal imersivo confidencial Ordo Realitas (borda dourada #c9a227, selo confidencial, zoom tático, texto datilografado).
 * - Suporte a criação de novas evidências (upload de imagem local ou link web + título + laudo).
 * - Integração oficial com battle log e sistema de broadcast da mesa tática.
 */

(function () {
  'use strict';

  // Acervo padrão das evidências canônicas de Ordem Paranormal (Versões em Alta Definição)
  const DEFAULT_HANDOUTS = [
    {
      id: 'laudo_cadavérico',
      title: 'Laudo de Necrópsia // Arnaldo Fritz',
      category: 'documento',
      date: '14 de Outubro de 2020 — IML / SP',
      image: 'assets/documents/laudo_arnaldo_fritz.svg',
      description: 'RELATÓRIO FORENSE CONFIDENCIAL // PROTOCOLO ORDO-9921\n\nCausa mortis preliminar apontada como colapso cardiovascular agudo, contudo a inspeção histológica revelou liquefação anômala das fibras cardíacas com deposição de resíduo viscoso negro (Lodo de Morte). As impressões digitais do perito continuavam a alterar sua morfologia 48 horas após a declaração do óbito.\n\n"O tempo não cura; o tempo apodrece." — Anotação manuscrita a lápis na margem do laudo.'
    },
    {
      id: 'carta_rasgada',
      title: 'Carta Rasgada de Santo Berço',
      category: 'documento',
      date: '22 de Julho de 2020 — Carpazinha',
      image: 'assets/documents/carta_santo_berco.svg',
      description: 'FRAGMENTO DE CORRESPONDÊNCIA RECUPERADO NA FLORESTA\n\n"...se você estiver lendo isso, não beba da água do poço central. O povo sorri o dia inteiro, mas os dentes deles estão caindo. Eles não dormem, eles apenas esperam pela bênção do Parasita. Quem morre em Santo Berço não descansa, vira raiz..."\n\nO restante da folha foi calcinado por fogo paranormal.'
    },
    {
      id: 'foto_mansao_leone',
      title: 'Foto Histórica: Mansão Leone (1965)',
      category: 'foto',
      date: 'Arquivo Municipal de Registros Históricos // 1965',
      image: 'assets/maps/mansao_leone.webp',
      description: 'REGISTRO VISUAL // MANSÃO DA FAMÍLIA LEONE\n\nFotografia capturada durante as obras de reforma estrutural de 1965. Sob as fundações do casarão, operários e engenheiros registraram galerias subterrâneas de alvenaria ciclópica sem correspondência com nenhuma civilização conhecida na América do Sul.\n\nA planta oficial foi confiscada pelos investigadores da Ordo Realitas após o incidente.'
    },
    {
      id: 'gravacao_k7',
      title: 'Fita K7: Gravação de Carpazinha',
      category: 'gravacao',
      date: '30 de Outubro de 2020 — 03:00 AM',
      image: 'assets/documents/gravacao_k7_carpazinha.svg',
      description: 'TRANSCRIÇÃO DE ÁUDIO MAGNÉTICO // FREQUÊNCIA 14.8 MHz\n\n[00:00:12] [Ruído intenso de estática e estalos metálicos]\n[00:00:18] VOZ NÃO IDENTIFICADA: "Eles estão nas árvores... não olhem para os galhos sem folhas... os ponteiros pararam às três..."\n[00:00:31] [Som de respiração cadavérica e badalar distorcido de sino]\n[00:00:45] [Áudio interrompido abruptamente por pulso eletromagnético]\n\nNota: A reprodução contínua causa náusea e perda de 1d4 de Sanidade em civis.'
    },
    {
      id: 'simbolo_ocultista',
      title: 'Símbolo Ocultista: O Caos do Anfitrião',
      category: 'ocultismo',
      date: 'Registro Esotérico // Elemento Energia',
      image: 'assets/documents/simbolo_anfitriao.svg',
      description: 'GLIFO PARANORMAL CLASSIFICADO COMO RISCO COGNITIVO GRAU IV\n\nSigilo geométrico traçado com pigmento eletrostático luminescente. Estudiosos da Realidade afirmam que o símbolo funciona como antena viva para entidades de Energia e Caos.\n\n"A lógica é uma gaiola dourada; apenas os loucos conseguem dobrar as barras."'
    },
    {
      id: 'manuscrito_luz_negra',
      title: 'Manuscrito Revelado sob Luz Negra',
      category: 'documento',
      date: 'Biblioteca da Ordo Realitas // Acervo Restrito',
      image: 'assets/documents/manuscrito_luz_negra.svg',
      description: 'TEXTO CRIPTOGRAFADO DE CONHECIMENTO\n\nFolha de pergaminho vegetal aparentemente estéril. Sob comprimento de onda ultravioleta (365nm), emergem caracteres rúnicos dourados descrevendo o ritual de Transfiguração e o selo de proteção da Membrana.\n\n"Saber é sofrer. Quanto mais se compreende a Espiral, mais fundo se afunda nela."'
    },
    {
      id: 'diario_de_deus',
      title: 'Diário de Deus: O Parasita de Dimensões',
      category: 'ocultismo',
      date: 'Século XIX — Manuscrito Original',
      image: 'assets/documents/diario_de_deus.svg',
      description: 'TOMO SAGRADO DOS HABITANTES DA FLORESTA\n\nEncadernação em couro carcomido e resina vegetal escura. Relata o pacto primordial realizado pela comunidade de Santo Berço para escapar da velhice e das dores da Realidade, alimentando a entidade no coração da caverna com os forasteiros que se perdem na névoa.'
    }
  ];

  // Estado interno do módulo
  let handoutsList = [];
  let currentFilter = 'todos';
  let searchQuery = '';
  let activeViewerHandout = null;
  let isImageZoomed = false;
  let currentZoomScale = 1.0;
  let currentDocFontSize = 15;
  let activeMobileTab = 'img'; // 'img' | 'text'

  // Utilitário para sanitizar HTML
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Verifica se o cliente atual é o Mestre (Diretor de Campo)
  function isMaster() {
    if (document.body.classList.contains('mode-gm')) return true;
    if (window.TabletopState) {
      if (window.TabletopState.mode === 'gm') return true;
      if (window.TabletopState.isAuthorizedGM === true) return true;
    }
    return false;
  }

  // Obtém ID da campanha ativa para persistência por campanha
  function getActiveCampaignId() {
    if (window.TabletopState && window.TabletopState.activeCampaignId) {
      return window.TabletopState.activeCampaignId;
    }
    try {
      return localStorage.getItem('tabletop_active_campaign') || 'osnf';
    } catch (_) {
      return 'osnf';
    }
  }

  // Controle de arquivos revelados para os agentes e status de leitura
  let revealedHandoutsList = [];
  let unreadHandoutIds = new Set();
  let selectedTargetKey = 'all';

  function getAvailableRecipients() {
    const list = [];
    const seen = new Set();
    const members = window.TabletopState?.activeRoomMembersList || [];

    members.forEach(m => {
      if (!m || m.isGM) return;
      const charObj = m.characterId && window.TabletopState?.data?.characters?.[m.characterId];
      const charName = m.character?.name || charObj?.name || m.userName || m.characterId || 'Agente';
      const userLabel = (m.userName && m.userName !== charName) ? ` (${m.userName})` : '';
      const key = `client:${m.clientId || ''}|char:${m.characterId || ''}|user:${m.userId || ''}`;
      if (m.characterId) seen.add(m.characterId);
      list.push({
        key,
        clientId: m.clientId || null,
        characterId: m.characterId || null,
        userId: m.userId || null,
        label: `${charName}${userLabel}`,
        shortName: charName,
        online: true
      });
    });

    const chars = window.TabletopState?.data?.characters || {};
    Object.values(chars).forEach(ch => {
      if (!ch || !ch.id || ch.category !== 'player' || seen.has(ch.id)) return;
      seen.add(ch.id);
      list.push({
        key: `client:|char:${ch.id}|user:`,
        clientId: null,
        characterId: ch.id,
        userId: null,
        label: ch.name || ch.id,
        shortName: ch.name || ch.id,
        online: false
      });
    });

    return list;
  }

  function getSelectedTargetInfo() {
    if (!selectedTargetKey || selectedTargetKey === 'all') return null;
    const found = getAvailableRecipients().find(r => r.key === selectedTargetKey);
    if (!found) {
      selectedTargetKey = 'all';
      return null;
    }
    return {
      targetClientId: found.clientId,
      targetCharacterId: found.characterId,
      targetUserId: found.userId,
      targetLabel: found.shortName
    };
  }

  function syncTargetSelectorsUI() {
    const gm = isMaster();
    const targetBar = document.getElementById('handouts-target-bar');
    if (targetBar) targetBar.style.display = gm ? 'flex' : 'none';

    const recipients = getAvailableRecipients();
    if (selectedTargetKey !== 'all' && !recipients.some(r => r.key === selectedTargetKey)) {
      selectedTargetKey = 'all';
    }

    const selects = [
      document.getElementById('handout-drawer-target-select'),
      document.getElementById('handout-viewer-target-select')
    ].filter(Boolean);

    const optionsHtml = [
      `<option value="all">🌐 Todos os Agentes</option>`,
      ...recipients.map(r => `<option value="${escapeHtml(r.key)}">${r.online ? '🟢' : '⚪'} ${escapeHtml(r.label)}</option>`)
    ].join('');

    selects.forEach(sel => {
      sel.style.display = gm ? '' : 'none';
      sel.innerHTML = optionsHtml;
      sel.value = selectedTargetKey;
      sel.classList.toggle('is-private-target', selectedTargetKey !== 'all');
    });

    const targetInfo = getSelectedTargetInfo();
    const hintEl = document.getElementById('handouts-target-hint');
    if (hintEl) {
      hintEl.textContent = targetInfo
        ? `Modo privado ativo: apenas ${targetInfo.targetLabel} receberá esta evidência.`
        : 'Modo aberto: todos os agentes conectados receberão.';
    }

    const revealBigBtn = document.getElementById('btn-handout-reveal-active');
    if (revealBigBtn) {
      revealBigBtn.style.display = gm ? 'inline-flex' : 'none';
      revealBigBtn.classList.toggle('is-private', Boolean(targetInfo));
      revealBigBtn.innerHTML = targetInfo
        ? `<span>📩 Enviar só para ${escapeHtml(targetInfo.targetLabel)}</span>`
        : `<span>📢 Revelar para Todos os Agentes</span>`;
    }
  }

  function getRevealedStorageKey() {
    return `ordem_handouts_revealed_${getActiveCampaignId()}`;
  }

  function getUnreadStorageKey() {
    return `ordem_handouts_unread_${getActiveCampaignId()}`;
  }

  function loadRevealedState() {
    revealedHandoutsList = [];
    unreadHandoutIds = new Set();
    try {
      const rawRevealed = localStorage.getItem(getRevealedStorageKey());
      if (rawRevealed) {
        const parsed = JSON.parse(rawRevealed);
        if (Array.isArray(parsed)) revealedHandoutsList = parsed;
      }
      const rawUnread = localStorage.getItem(getUnreadStorageKey());
      if (rawUnread) {
        const parsedUnread = JSON.parse(rawUnread);
        if (Array.isArray(parsedUnread)) {
          parsedUnread.forEach(id => {
            if (id) unreadHandoutIds.add(id);
          });
        }
      }
    } catch (e) {
      console.warn('[Handouts] Erro ao carregar arquivo de reveladas:', e);
    }
  }

  function saveRevealedState() {
    try {
      localStorage.setItem(getRevealedStorageKey(), JSON.stringify(revealedHandoutsList));
      localStorage.setItem(getUnreadStorageKey(), JSON.stringify(Array.from(unreadHandoutIds)));
    } catch (e) {
      console.warn('[Handouts] Erro ao salvar arquivo de reveladas:', e);
    }
  }

  function upsertRevealedHandout(handout, markUnread = false) {
    if (!handout || !handout.id) return null;
    const normalized = {
      id: handout.id,
      title: handout.title || 'Documento Confidencial',
      category: handout.category || 'evidência',
      date: handout.date || new Date().toLocaleDateString('pt-BR'),
      image: handout.image || 'assets/documents/carta_santo_berco.svg',
      description: handout.description || '',
      isCustom: Boolean(handout.isCustom),
      isPrivate: Boolean(handout.isPrivate),
      recipientLabel: handout.recipientLabel || '',
      revealedAt: handout.revealedAt || Date.now()
    };

    const existingIdx = revealedHandoutsList.findIndex(item => item.id === normalized.id);
    if (existingIdx >= 0) {
      revealedHandoutsList.splice(existingIdx, 1);
    }
    revealedHandoutsList.unshift(normalized);

    if (markUnread && !isMaster()) {
      unreadHandoutIds.add(normalized.id);
    }

    saveRevealedState();

    if (!isMaster()) {
      handoutsList = [...revealedHandoutsList];
    }

    updateBadgeCount();

    const drawer = document.getElementById('modal-handouts-drawer');
    if (drawer && drawer.classList.contains('active')) {
      renderHandoutsGrid();
    }

    return normalized;
  }

  function markHandoutAsRead(id) {
    if (!id || !unreadHandoutIds.has(id)) return;
    unreadHandoutIds.delete(id);
    saveRevealedState();
    updateBadgeCount();
    const drawer = document.getElementById('modal-handouts-drawer');
    if (drawer && drawer.classList.contains('active')) {
      renderHandoutsGrid();
    }
  }

  function showHandoutArrivalBanner(handout) {
    if (!handout) return;
    let stack = document.getElementById('handout-arrival-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'handout-arrival-toast-stack';
      stack.className = 'handout-arrival-toast-stack';
      document.body.appendChild(stack);
    }

    const existing = Array.from(stack.children).find(el => el.dataset.handoutToastId === handout.id);
    if (existing) existing.remove();

    const card = document.createElement('div');
    card.className = 'handout-arrival-toast';
    card.dataset.handoutToastId = handout.id;

    const safeTitle = escapeHtml(handout.title || 'Documento Confidencial');
    const safeImg = escapeHtml(handout.image || 'assets/documents/carta_santo_berco.svg');
    const kickerText = handout.isPrivate
      ? '🔒 Evidência Privada (Só para você)'
      : '📂 Nova Evidência Recebida';

    card.innerHTML = `
      <img class="handout-arrival-thumb" src="${safeImg}" alt="" onerror="this.src='assets/documents/carta_santo_berco.svg'">
      <div class="handout-arrival-body">
        <div class="handout-arrival-kicker">${kickerText}</div>
        <div class="handout-arrival-title" title="${safeTitle}">${safeTitle}</div>
        <div class="handout-arrival-sub">Guardada em Evidências para ler quando quiser</div>
      </div>
      <div class="handout-arrival-actions">
        <button type="button" class="btn-handout-toast-open">👁️ Abrir</button>
        <button type="button" class="btn-handout-toast-dismiss" title="Manter guardada em Evidências">Guardar</button>
      </div>
    `;

    const openBtn = card.querySelector('.btn-handout-toast-open');
    const dismissBtn = card.querySelector('.btn-handout-toast-dismiss');

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        card.remove();
        openHandoutViewer(handout);
      });
    }
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        card.remove();
      });
    }

    stack.appendChild(card);
    setTimeout(() => {
      if (card.parentNode) card.remove();
    }, 9000);
  }

  // Carrega acervo mesclando padrões com criados pelo usuário (para GM) ou arquivo revelado (para Jogadores)
  function loadHandouts() {
    loadRevealedState();

    if (!isMaster()) {
      handoutsList = [...revealedHandoutsList];
      updateBadgeCount();
      return;
    }

    const campId = getActiveCampaignId();
    let customItems = [];
    try {
      const stored = localStorage.getItem(`ordem_handouts_custom_${campId}`) || localStorage.getItem('ordem_handouts_custom_global');
      if (stored) {
        customItems = JSON.parse(stored);
      }
    } catch (e) {
      console.warn('[Handouts] Erro ao carregar evidências personalizadas:', e);
    }

    // Mescla padrões e customizados (garantindo IDs únicos)
    const existingIds = new Set();
    handoutsList = [];

    // Primeiro insere itens personalizados
    if (Array.isArray(customItems)) {
      customItems.forEach(item => {
        if (item && item.id && !existingIds.has(item.id)) {
          existingIds.add(item.id);
          handoutsList.push(item);
        }
      });
    }

    // Em seguida insere os padrões canônicos
    DEFAULT_HANDOUTS.forEach(item => {
      if (!existingIds.has(item.id)) {
        existingIds.add(item.id);
        handoutsList.push(item);
      }
    });

    updateBadgeCount();
  }

  // Salva itens personalizados no localStorage
  function saveCustomHandouts() {
    const campId = getActiveCampaignId();
    const customItems = handoutsList.filter(h => h.isCustom);
    try {
      localStorage.setItem(`ordem_handouts_custom_${campId}`, JSON.stringify(customItems));
    } catch (e) {
      console.warn('[Handouts] Não foi possível persistir no localStorage:', e);
    }
    updateBadgeCount();
  }

  // Atualiza número no badge do botão no HUD e Mobile
  function updateBadgeCount() {
    const count = handoutsList.length;
    const unread = !isMaster() ? unreadHandoutIds.size : 0;
    const badges = document.querySelectorAll('.handouts-badge-count, #handouts-count-badge');
    badges.forEach(b => {
      b.textContent = String(count);
      b.classList.toggle('has-unread', unread > 0);
      b.title = unread > 0 ? `${unread} evidência(s) nova(s) guardada(s)` : `${count} evidência(s)`;
    });
  }

  // Injeta ou conecta o botão '[ 📂 Evidências ]' no topo do mapa
  function setupHudButtons() {
    // 1. HUD flutuante do mapa (Desktop e Tablet)
    const hudBar = document.querySelector('.map-floating-hud');
    if (hudBar && !document.getElementById('btn-open-handouts')) {
      const btn = document.createElement('button');
      btn.id = 'btn-open-handouts';
      btn.className = 'btn-handouts-pill';
      btn.type = 'button';
      btn.title = 'Acervo de Evidências e Pistas Confidenciais da Ordem';
      btn.innerHTML = `
        <span class="btn-handouts-icon">📂</span>
        <span class="btn-handouts-label">Evidências</span>
        <span id="handouts-count-badge" class="handouts-badge-count">${handoutsList.length}</span>
      `;
      btn.addEventListener('click', () => openHandoutsDrawer());

      // Insere logo antes do botão de dados ou após a pasta de cenários
      const diceBtn = document.getElementById('btn-quick-dice');
      if (diceBtn) {
        hudBar.insertBefore(btn, diceBtn);
      } else {
        hudBar.appendChild(btn);
      }
    } else if (document.getElementById('btn-open-handouts')) {
      const btn = document.getElementById('btn-open-handouts');
      btn.onclick = () => openHandoutsDrawer();
    }

    // 2. Atalho para Celular (Mobile Quick Actions)
    const mobileActions = document.querySelector('.m-quick-actions');
    if (mobileActions && !document.getElementById('m-quick-btn-handouts')) {
      const mBtn = document.createElement('button');
      mBtn.id = 'm-quick-btn-handouts';
      mBtn.className = 'm-quick-header-action-btn';
      mBtn.type = 'button';
      mBtn.title = 'Evidências Confidenciais';
      mBtn.innerHTML = `📂 Pistas`;
      mBtn.addEventListener('click', () => openHandoutsDrawer());
      mobileActions.appendChild(mBtn);
    }
  }

  // Constrói a estrutura HTML dos modais caso ainda não existam no DOM
  function ensureModalsInDOM() {
    // Modal da Gaveta do Acervo
    if (!document.getElementById('modal-handouts-drawer')) {
      const drawerModal = document.createElement('div');
      drawerModal.id = 'modal-handouts-drawer';
      drawerModal.className = 'modal-dialog';
      drawerModal.innerHTML = `
        <div class="handouts-drawer-dialog">
          <div class="handouts-header">
            <div class="handouts-header-title-wrap">
              <span class="handouts-sub-tag">ARQUIVO CONFIDENCIAL // ORDO REALITAS</span>
              <h2 class="handouts-title">📂 Acervo de Evidências & Pistas</h2>
            </div>
            <button id="btn-close-handouts-drawer" class="btn-close-handouts" title="Fechar Gaveta">✕</button>
          </div>

          <div class="handouts-toolbar">
            <div class="handouts-search-box">
              <span class="handouts-search-icon">🔍</span>
              <input type="text" id="handouts-search-input" class="handouts-search-input" placeholder="Buscar pistas, laudos, nomes, locais...">
            </div>

            <div class="handouts-filter-group">
              <button class="handout-filter-btn active" data-filter="todos">Todos</button>
              <button class="handout-filter-btn" data-filter="documento">📄 Documentos</button>
              <button class="handout-filter-btn" data-filter="foto">📷 Fotos</button>
              <button class="handout-filter-btn" data-filter="gravacao">📼 Áudios</button>
              <button class="handout-filter-btn" data-filter="ocultismo">🔮 Ocultismo</button>
            </div>

            <button id="btn-toggle-new-handout" class="btn-toggle-new-handout" title="Cadastrar nova pista confidencial">
              <span>➕ Nova Evidência</span>
            </button>
          </div>

          <div id="handouts-target-bar" class="handouts-target-bar" style="display: none;">
            <span class="handouts-target-label">🎯 Enviar evidência para:</span>
            <select id="handout-drawer-target-select" class="handouts-target-select">
              <option value="all">🌐 Todos os Agentes</option>
            </select>
            <span id="handouts-target-hint" class="handouts-target-hint">Modo aberto: todos os agentes conectados receberão.</span>
          </div>

          <!-- Formulário de Nova Evidência -->
          <div id="handout-create-panel" class="handout-create-panel">
            <h4 class="handout-create-title">📑 Registrar Nova Evidência na Operação</h4>
            <form id="handout-create-form">
              <div class="handout-form-grid">
                <div class="handout-form-group">
                  <label class="handout-form-label">Título da Pista *</label>
                  <input type="text" id="new-handout-title" class="handout-form-input" placeholder="Ex: Diário Oculto de Santo Berço" required>
                </div>

                <div class="handout-form-group">
                  <label class="handout-form-label">Categoria</label>
                  <select id="new-handout-category" class="handout-form-select">
                    <option value="documento">📄 Documento / Registro</option>
                    <option value="foto">📷 Fotografia / Cenário</option>
                    <option value="gravacao">📼 Áudio / Depoimento</option>
                    <option value="ocultismo">🔮 Glifo / Artefato Ocultista</option>
                  </select>
                </div>

                <div class="handout-form-group">
                  <label class="handout-form-label">Data / Origem / Registro</label>
                  <input type="text" id="new-handout-date" class="handout-form-input" placeholder="Ex: 31/10/2020 — Subsolo da Mansão">
                </div>

                <div class="handout-form-group">
                  <label class="handout-form-label">Imagem da Pista (URL ou Arquivo Local)</label>
                  <div class="handout-file-upload-row">
                    <input type="text" id="new-handout-image-url" class="handout-form-input" style="flex: 1;" placeholder="Cole a URL ou anexe ao lado...">
                    <label class="handout-file-btn" title="Anexar arquivo do dispositivo">
                      <span>📁 Anexar</span>
                      <input type="file" id="new-handout-file" class="handout-file-input-native" accept="image/*">
                    </label>
                    <img id="new-handout-preview" class="handout-preview-thumb" alt="Prévia">
                  </div>
                </div>

                <div class="handout-form-group full-width">
                  <label class="handout-form-label">Relatório Confidencial / Texto Datilografado *</label>
                  <textarea id="new-handout-desc" class="handout-form-textarea" placeholder="Digite as informações forenses, trechos rasgados ou pistas obtidas..." required></textarea>
                </div>
              </div>

              <div class="handout-create-actions">
                <button type="button" id="btn-cancel-new-handout" class="btn-handout-cancel">Cancelar</button>
                <button type="submit" class="btn-handout-save">Salvar no Dossiê</button>
              </div>
            </form>
          </div>

          <!-- Grade de Pistas -->
          <div id="handouts-grid" class="handouts-grid-container"></div>
        </div>
      `;
      document.body.appendChild(drawerModal);
    }

    // Modal Confidencial Imersivo (Viewer Fullscreen & Mobile Responsive)
    if (!document.getElementById('modal-handout-viewer')) {
      const viewerModal = document.createElement('div');
      viewerModal.id = 'modal-handout-viewer';
      viewerModal.className = 'modal-dialog';
      viewerModal.innerHTML = `
        <div class="handout-viewer-dialog">
          <div class="handout-viewer-header">
            <div class="handout-header-left">
              <div class="handout-stamp-badge">
                <span>CONFIDENCIAL // ORDO REALITAS</span>
              </div>
              <!-- Abas de Alternância (Essenciais no Celular e Otimizadas no PC) -->
              <div class="handout-view-tabs" id="handout-view-tabs">
                <button id="btn-handout-tab-img" class="handout-tab-btn active" type="button">🖼️ Documento HD</button>
                <button id="btn-handout-tab-text" class="handout-tab-btn" type="button">📜 Laudo / Texto</button>
              </div>
            </div>

            <div class="handout-viewer-header-meta">
              <span class="handout-security-level">SIGILO NÍVEL 5</span>
              <button id="btn-close-handout-viewer" class="btn-close-handouts" title="Fechar Documento">✕</button>
            </div>
          </div>

          <div class="handout-viewer-body mode-tab-img" id="handout-viewer-body">
            <!-- Painel de Imagem / Documento Visual HD -->
            <div class="handout-viewer-img-pane" id="handout-viewer-img-pane">
              <div class="handout-img-toolbar">
                <button id="btn-handout-zoom-in" class="handout-tool-btn" type="button" title="Aumentar Zoom">🔍 Zoom +</button>
                <button id="btn-handout-zoom-out" class="handout-tool-btn" type="button" title="Diminuir Zoom">🔍 Zoom -</button>
                <button id="btn-handout-zoom-reset" class="handout-tool-btn" type="button" title="Ajustar à Tela">↺ Ajustar</button>
                <span id="handout-zoom-level-text" class="handout-zoom-text">100%</span>
              </div>
              <div id="handout-viewer-img-wrap" class="handout-viewer-img-wrap" title="Clique ou Arraste para Inspecionar">
                <img id="handout-viewer-img" class="handout-viewer-img" src="" alt="Evidência Confidencial">
              </div>
            </div>

            <!-- Painel de Texto / Laudo Datilografado Legível -->
            <div class="handout-viewer-text-pane" id="handout-viewer-text-pane">
              <div class="handout-text-toolbar">
                <span class="handout-text-toolbar-title">📄 TRANSCRIÇÃO & LAUDO PERICIAL</span>
                <div class="handout-font-controls">
                  <span class="handout-font-label">Tamanho do Texto:</span>
                  <button id="btn-handout-font-dec" class="handout-font-btn" type="button" title="Diminuir Fonte">A-</button>
                  <button id="btn-handout-font-inc" class="handout-font-btn" type="button" title="Aumentar Fonte">A+</button>
                  <span id="handout-font-size-text" class="handout-font-size-text">15px</span>
                </div>
              </div>
              <h2 id="handout-viewer-title" class="handout-viewer-doc-title">Documento</h2>
              <span id="handout-viewer-date" class="handout-viewer-doc-date">Data</span>
              <div id="handout-viewer-content" class="handout-viewer-doc-content"></div>
              
              <div class="handout-viewer-signature-box">
                <span>ARQUIVO DA ORDEM // CÓD. ORDO-EV-772</span>
                <span>AUTENTICADO DIGITALMENTE</span>
              </div>
            </div>
          </div>

          <div class="handout-viewer-footer">
            <div class="handout-viewer-footer-left">
              <select id="handout-viewer-target-select" class="handouts-target-select" style="display: none;" title="Escolha quem receberá esta evidência">
                <option value="all">🌐 Todos os Agentes</option>
              </select>
              <button id="btn-handout-reveal-active" class="btn-handout-reveal-big" type="button" style="display: none;">
                <span>📢 Revelar para Todos os Agentes</span>
              </button>
            </div>
            <button id="btn-handout-close-active" class="btn-handout-close-big" type="button">
              <span>✖ FECHAR DOCUMENTO</span>
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(viewerModal);
    }

    bindModalEvents();
  }

  // Conecta ouvintes de eventos da interface
  function bindModalEvents() {
    // Fechamento da Gaveta
    const drawerModal = document.getElementById('modal-handouts-drawer');
    const closeDrawerBtn = document.getElementById('btn-close-handouts-drawer');
    if (closeDrawerBtn) {
      closeDrawerBtn.onclick = () => closeHandoutsDrawer();
    }
    if (drawerModal) {
      drawerModal.onclick = (e) => {
        if (e.target === drawerModal) closeHandoutsDrawer();
      };
    }

    // Fechamento do Viewer Confidencial
    const viewerModal = document.getElementById('modal-handout-viewer');
    const closeViewerBtn = document.getElementById('btn-close-handout-viewer');
    const closeViewerBigBtn = document.getElementById('btn-handout-close-active');
    if (closeViewerBtn) closeViewerBtn.onclick = () => closeHandoutViewer();
    if (closeViewerBigBtn) closeViewerBigBtn.onclick = () => closeHandoutViewer();
    if (viewerModal) {
      viewerModal.onclick = (e) => {
        if (e.target === viewerModal) closeHandoutViewer();
      };
    }

    // Abas de visualização (Documento HD vs Texto Datilografado)
    const tabImgBtn = document.getElementById('btn-handout-tab-img');
    const tabTextBtn = document.getElementById('btn-handout-tab-text');
    const viewerBody = document.getElementById('handout-viewer-body');

    function switchViewerTab(tab) {
      activeMobileTab = tab;
      if (tabImgBtn) tabImgBtn.classList.toggle('active', tab === 'img');
      if (tabTextBtn) tabTextBtn.classList.toggle('active', tab === 'text');
      if (viewerBody) {
        viewerBody.classList.toggle('mode-tab-img', tab === 'img');
        viewerBody.classList.toggle('mode-tab-text', tab === 'text');
      }
    }
    if (tabImgBtn) tabImgBtn.onclick = () => switchViewerTab('img');
    if (tabTextBtn) tabTextBtn.onclick = () => switchViewerTab('text');

    // Ferramentas de Zoom da Imagem HD
    const imgEl = document.getElementById('handout-viewer-img');
    const zoomText = document.getElementById('handout-zoom-level-text');
    const btnZoomIn = document.getElementById('btn-handout-zoom-in');
    const btnZoomOut = document.getElementById('btn-handout-zoom-out');
    const btnZoomReset = document.getElementById('btn-handout-zoom-reset');

    function updateZoom(scale) {
      currentZoomScale = Math.max(0.6, Math.min(3.5, scale));
      if (imgEl) {
        imgEl.style.transform = `scale(${currentZoomScale})`;
      }
      if (zoomText) {
        zoomText.textContent = `${Math.round(currentZoomScale * 100)}%`;
      }
    }

    if (btnZoomIn) btnZoomIn.onclick = () => updateZoom(currentZoomScale + 0.3);
    if (btnZoomOut) btnZoomOut.onclick = () => updateZoom(currentZoomScale - 0.3);
    if (btnZoomReset) btnZoomReset.onclick = () => updateZoom(1.0);

    // Ferramentas de Tamanho da Fonte do Texto
    const contentEl = document.getElementById('handout-viewer-content');
    const fontSizeText = document.getElementById('handout-font-size-text');
    const btnFontInc = document.getElementById('btn-handout-font-inc');
    const btnFontDec = document.getElementById('btn-handout-font-dec');

    function updateFontSize(size) {
      currentDocFontSize = Math.max(12, Math.min(26, size));
      if (contentEl) {
        contentEl.style.fontSize = `${currentDocFontSize}px`;
      }
      if (fontSizeText) {
        fontSizeText.textContent = `${currentDocFontSize}px`;
      }
    }

    if (btnFontInc) btnFontInc.onclick = () => updateFontSize(currentDocFontSize + 2);
    if (btnFontDec) btnFontDec.onclick = () => updateFontSize(currentDocFontSize - 2);

    // Tecla ESC fecha modais abertos
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (viewerModal && viewerModal.classList.contains('active')) {
          closeHandoutViewer();
          e.stopPropagation();
        } else if (drawerModal && drawerModal.classList.contains('active')) {
          closeHandoutsDrawer();
          e.stopPropagation();
        }
      }
    });

    // Clique na imagem alterna zoom 100% / 180%
    const imgWrap = document.getElementById('handout-viewer-img-wrap');
    if (imgWrap) {
      imgWrap.onclick = (e) => {
        if (e.target.closest('button')) return;
        updateZoom(currentZoomScale > 1.1 ? 1.0 : 1.8);
      };
    }

    // Botão de Revelação (Global ou Privada) dentro do Viewer (apenas Mestre)
    const revealActiveBtn = document.getElementById('btn-handout-reveal-active');
    if (revealActiveBtn) {
      revealActiveBtn.onclick = () => {
        if (activeViewerHandout) {
          revealHandoutToAll(activeViewerHandout);
        }
      };
    }

    // Seletores de destinatário (Gaveta e Visualizador sincronizados)
    [
      document.getElementById('handout-drawer-target-select'),
      document.getElementById('handout-viewer-target-select')
    ].filter(Boolean).forEach(sel => {
      sel.onchange = (e) => {
        selectedTargetKey = e.target.value || 'all';
        syncTargetSelectorsUI();
        renderHandoutsGrid();
      };
    });

    // Busca de evidências
    const searchInput = document.getElementById('handouts-search-input');
    if (searchInput) {
      searchInput.oninput = (e) => {
        searchQuery = (e.target.value || '').trim().toLowerCase();
        renderHandoutsGrid();
      };
    }

    // Filtros de categoria
    const filterBtns = document.querySelectorAll('.handout-filter-btn');
    filterBtns.forEach(btn => {
      btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter || 'todos';
        renderHandoutsGrid();
      };
    });

    // Toggle de criação de nova evidência
    const toggleCreateBtn = document.getElementById('btn-toggle-new-handout');
    const createPanel = document.getElementById('handout-create-panel');
    const cancelCreateBtn = document.getElementById('btn-cancel-new-handout');
    if (toggleCreateBtn && createPanel) {
      toggleCreateBtn.onclick = () => {
        createPanel.classList.toggle('active');
      };
    }
    if (cancelCreateBtn && createPanel) {
      cancelCreateBtn.onclick = () => {
        createPanel.classList.remove('active');
        resetCreateForm();
      };
    }

    // Upload de arquivo de imagem local
    const fileInput = document.getElementById('new-handout-file');
    const urlInput = document.getElementById('new-handout-image-url');
    const previewImg = document.getElementById('new-handout-preview');

    if (fileInput) {
      fileInput.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const dataUrl = event.target.result;
            if (urlInput) urlInput.value = dataUrl;
            if (previewImg) {
              previewImg.src = dataUrl;
              previewImg.style.display = 'block';
            }
          };
          reader.readAsDataURL(file);
        }
      };
    }

    if (urlInput && previewImg) {
      urlInput.oninput = () => {
        const val = urlInput.value.trim();
        if (val) {
          previewImg.src = val;
          previewImg.style.display = 'block';
        } else {
          previewImg.style.display = 'none';
        }
      };
    }

    // Submissão do formulário de criação
    const form = document.getElementById('handout-create-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        handleCreateHandout();
      };
    }
  }

  // Reseta o formulário de cadastro
  function resetCreateForm() {
    const form = document.getElementById('handout-create-form');
    if (form) form.reset();
    const preview = document.getElementById('new-handout-preview');
    if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
  }

  // Criação de nova evidência
  function handleCreateHandout() {
    const titleInput = document.getElementById('new-handout-title');
    const catInput = document.getElementById('new-handout-category');
    const dateInput = document.getElementById('new-handout-date');
    const urlInput = document.getElementById('new-handout-image-url');
    const descInput = document.getElementById('new-handout-desc');
    const createPanel = document.getElementById('handout-create-panel');

    const title = (titleInput?.value || '').trim();
    const description = (descInput?.value || '').trim();
    if (!title || !description) {
      if (typeof window.showToast === 'function') {
        window.showToast('⚠️ Preencha o Título e a Descrição Confidencial da evidência.', 'warning');
      }
      return;
    }

    const category = catInput?.value || 'documento';
    const date = (dateInput?.value || '').trim() || new Date().toLocaleDateString('pt-BR');
    let image = (urlInput?.value || '').trim();

    if (!image) {
      // Fallback temático por categoria
      if (category === 'foto') image = 'assets/thumbnails/mansao_leone.webp';
      else if (category === 'gravacao') image = 'assets/thumbnails/fita_carpazinha_osnf.webp';
      else if (category === 'ocultismo') image = 'assets/thumbnails/teoria_simbolo_anfitriao.webp';
      else image = 'assets/thumbnails/documento_desconjuracao.webp';
    }

    const newHandout = {
      id: 'custom_handout_' + Date.now(),
      title: title,
      category: category,
      date: date,
      image: image,
      description: description,
      isCustom: true
    };

    handoutsList.unshift(newHandout);
    saveCustomHandouts();
    renderHandoutsGrid();
    resetCreateForm();
    if (createPanel) createPanel.classList.remove('active');

    if (typeof window.showToast === 'function') {
      window.showToast(`✅ Evidência <strong>${escapeHtml(title)}</strong> adicionada ao acervo!`, 'success');
    }
  }

  // Exclui uma evidência personalizada
  function deleteHandout(id) {
    if (!confirm('Deseja realmente remover esta evidência do acervo?')) return;
    handoutsList = handoutsList.filter(h => h.id !== id);
    saveCustomHandouts();
    renderHandoutsGrid();
    if (typeof window.showToast === 'function') {
      window.showToast('🗑️ Evidência removida do acervo.', 'info');
    }
  }

  // Renderiza os cartões de evidência no acervo
  function renderHandoutsGrid() {
    const grid = document.getElementById('handouts-grid');
    if (!grid) return;

    const gm = isMaster();

    const filtered = handoutsList.filter(item => {
      // Filtro por categoria
      if (currentFilter !== 'todos' && item.category !== currentFilter) {
        return false;
      }
      // Filtro por texto de busca
      if (searchQuery) {
        const fullText = `${item.title} ${item.date} ${item.description} ${item.category}`.toLowerCase();
        if (!fullText.includes(searchQuery)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="handouts-empty-state">
          <span class="handouts-empty-icon">🗂️</span>
          <p>${gm
            ? 'Nenhuma evidência encontrada no arquivo com os critérios atuais.'
            : 'Nenhuma evidência revelada pelo Mestre ainda. Documentos revelados ficam salvos aqui para você consultar quando quiser.'}</p>
        </div>
      `;
      return;
    }

    const revealedMap = new Map(revealedHandoutsList.map(h => [h.id, h]));
    const targetInfo = gm ? getSelectedTargetInfo() : null;

    grid.innerHTML = filtered.map(item => {
      const isCustom = Boolean(item.isCustom);
      const isUnread = !gm && unreadHandoutIds.has(item.id);
      const revealedEntry = revealedMap.get(item.id);
      const isRevealed = Boolean(revealedEntry);
      const isPrivate = Boolean(item.isPrivate || revealedEntry?.isPrivate);
      const statusBadge = isUnread
        ? '<div class="handout-card-status-pill is-unread">🆕 NOVA</div>'
        : (isRevealed ? '<div class="handout-card-status-pill is-revealed">✓ REVELADA</div>' : '');
      const privateBadge = isPrivate
        ? `<div class="handout-card-status-pill is-private">${gm && revealedEntry?.recipientLabel ? `🔒 P/ ${escapeHtml(revealedEntry.recipientLabel)}` : '🔒 PESSOAL'}</div>`
        : '';
      const revealBtnLabel = targetInfo ? `📩 P/ ${escapeHtml(targetInfo.targetLabel)}` : '📢 Revelar';

      return `
        <div class="handout-card ${isUnread ? 'is-unread' : ''}" data-id="${escapeHtml(item.id)}">
          <div class="handout-card-thumb-wrap" onclick="window.HandoutsModule.viewHandoutById('${escapeHtml(item.id)}')">
            <img class="handout-card-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.src='assets/thumbnails/documento_desconjuracao.webp'">
            ${statusBadge}
            ${privateBadge}
            <div class="handout-card-stamp-overlay">CONFIDENCIAL</div>
            <div class="handout-card-category-tag">${escapeHtml(item.category || 'evidência')}</div>
          </div>
          <div class="handout-card-body">
            <h3 class="handout-card-title">${escapeHtml(item.title)}</h3>
            <span class="handout-card-date">${escapeHtml(item.date || '')}</span>
            <div class="handout-card-snippet">${escapeHtml(item.description || '')}</div>
            <div class="handout-card-actions">
              <button class="btn-handout-action-view" onclick="window.HandoutsModule.viewHandoutById('${escapeHtml(item.id)}')">
                <span>👁️ Visualizar</span>
              </button>
              ${gm ? `
                <button class="btn-handout-action-reveal ${targetInfo ? 'is-private' : ''}" onclick="window.HandoutsModule.revealHandoutById('${escapeHtml(item.id)}')">
                  <span>${revealBtnLabel}</span>
                </button>
              ` : ''}
              ${(gm && isCustom) ? `
                <button class="btn-handout-action-delete" title="Excluir Evidência" onclick="window.HandoutsModule.deleteHandoutById('${escapeHtml(item.id)}')">
                  🗑️
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Abre a gaveta de evidências
  function openHandoutsDrawer() {
    ensureModalsInDOM();
    loadHandouts();
    const newBtn = document.getElementById('btn-toggle-new-handout');
    if (newBtn) newBtn.style.display = isMaster() ? '' : 'none';
    syncTargetSelectorsUI();
    renderHandoutsGrid();
    const modal = document.getElementById('modal-handouts-drawer');
    if (modal) {
      modal.classList.add('active');
    }
  }

  // Fecha a gaveta de evidências
  function closeHandoutsDrawer() {
    const modal = document.getElementById('modal-handouts-drawer');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // Abre o visualizador confidencial imersivo estilo Ordo Realitas
  function openHandoutViewer(handout) {
    if (!handout) return;
    ensureModalsInDOM();
    if (handout.id) {
      markHandoutAsRead(handout.id);
    }
    activeViewerHandout = handout;
    isImageZoomed = false;
    currentZoomScale = 1.0;

    const modal = document.getElementById('modal-handout-viewer');
    const titleEl = document.getElementById('handout-viewer-title');
    const dateEl = document.getElementById('handout-viewer-date');
    const contentEl = document.getElementById('handout-viewer-content');
    const imgEl = document.getElementById('handout-viewer-img');
    const imgWrap = document.getElementById('handout-viewer-img-wrap');
    const revealBtn = document.getElementById('btn-handout-reveal-active');
    const zoomText = document.getElementById('handout-zoom-level-text');
    const fontSizeText = document.getElementById('handout-font-size-text');

    if (titleEl) titleEl.textContent = handout.title || 'DOCUMENTO CONFIDENCIAL';
    if (dateEl) dateEl.textContent = handout.date ? `REGISTRO: ${handout.date}` : 'ARQUIVO CLASSIFICADO // ORDO REALITAS';
    if (contentEl) {
      contentEl.textContent = handout.description || '';
      contentEl.style.fontSize = `${currentDocFontSize}px`;
    }
    if (fontSizeText) fontSizeText.textContent = `${currentDocFontSize}px`;

    if (imgEl) {
      imgEl.src = handout.image || 'assets/documents/carta_santo_berco.svg';
      imgEl.style.transform = 'scale(1.0)';
      imgEl.onerror = () => { imgEl.src = 'assets/documents/carta_santo_berco.svg'; };
    }
    if (zoomText) zoomText.textContent = '100%';
    if (imgWrap) imgWrap.classList.remove('zoomed');

    // Botão e seletor de revelação dentro do visualizador ativo apenas para o Mestre
    syncTargetSelectorsUI();

    if (modal) {
      modal.classList.add('active');
    }
  }

  // Fecha o visualizador confidencial
  function closeHandoutViewer() {
    const modal = document.getElementById('modal-handout-viewer');
    if (modal) {
      modal.classList.remove('active');
    }
    activeViewerHandout = null;
    isImageZoomed = false;
  }

  function isTargetedToMe(msg) {
    const hasTarget = Boolean(msg.targetClientId || msg.targetCharacterId || msg.targetUserId);
    if (!hasTarget) return true;
    const myClientId = window.TabletopState?.myClientId || null;
    const myMode = window.TabletopState?.mode || null;
    const myCharId = window.TabletopState?.activeDossierId || null;
    let myUserId = null;
    try { myUserId = localStorage.getItem('ordo_user_id'); } catch (_) {}

    return Boolean(
      (msg.targetClientId && myClientId && msg.targetClientId === myClientId) ||
      (msg.targetCharacterId && ((myMode && msg.targetCharacterId === myMode) || (myCharId && msg.targetCharacterId === myCharId))) ||
      (msg.targetUserId && myUserId && msg.targetUserId === myUserId)
    );
  }

  // Revela a evidência para todos ou para um agente específico via WebSocket
  function revealHandoutToAll(handout, explicitTarget = null) {
    if (!handout) return;

    if (!isMaster()) {
      if (typeof window.showToast === 'function') {
        window.showToast('🔒 Apenas o Diretor de Campo (Mestre) pode revelar evidências globalmente.', 'warning');
      }
      return;
    }

    const target = explicitTarget || getSelectedTargetInfo();
    const isPrivate = Boolean(target && (target.targetClientId || target.targetCharacterId || target.targetUserId));

    const payloadHandout = {
      id: handout.id || ('handout_' + Date.now()),
      title: handout.title || 'Documento Confidencial',
      category: handout.category || 'evidência',
      description: handout.description || '',
      image: handout.image || '',
      date: handout.date || new Date().toLocaleDateString('pt-BR'),
      isCustom: Boolean(handout.isCustom),
      isPrivate,
      recipientLabel: isPrivate ? target.targetLabel : '',
      revealedAt: Date.now()
    };

    upsertRevealedHandout(payloadHandout, false);

    // Dispara ação para o WebSocket (toda a sala ou destinatário único)
    if (typeof window.broadcastSocketAction === 'function') {
      const socketPayload = {
        type: 'HANDOUT_BROADCAST',
        handout: payloadHandout
      };
      if (isPrivate) {
        if (target.targetClientId) socketPayload.targetClientId = target.targetClientId;
        if (target.targetCharacterId) socketPayload.targetCharacterId = target.targetCharacterId;
        if (target.targetUserId) socketPayload.targetUserId = target.targetUserId;
        if (target.targetLabel) socketPayload.targetLabel = target.targetLabel;
      }
      window.broadcastSocketAction(socketPayload);
    }

    // Registra apenas localmente no battle log (broadcast=false para não vazar envio privado)
    if (typeof window.addBattleLogEntry === 'function') {
      const logDesc = isPrivate
        ? `Enviou privadamente para ${target.targetLabel}: ${handout.title} (salvo em Evidências).`
        : `O Mestre revelou o documento confidencial: ${handout.title} (salvo em Evidências).`;
      window.addBattleLogEntry(
        'Mestre',
        'chat-msg',
        isPrivate ? 'Arquivo Privado Enviado' : 'Arquivo Revelado',
        logDesc,
        '',
        false,
        true,
        false
      );
    }

    // Feedback visual para o Mestre (sem forçar pop-up nos jogadores)
    if (typeof window.showToast === 'function') {
      const toastMsg = isPrivate
        ? `📩 Evidência <strong>${escapeHtml(handout.title)}</strong> enviada privadamente para <strong>${escapeHtml(target.targetLabel)}</strong>!`
        : `📢 Evidência <strong>${escapeHtml(handout.title)}</strong> enviada para todos os agentes!`;
      window.showToast(toastMsg, 'success');
    }
  }

  // Listener para mensagens recebidas via WebSocket (Requisito 7)
  function handleTabletopIncomingMessage(msg) {
    if (!msg) return;

    if (msg.type === 'ROOM_MEMBERS_SYNC' && isMaster()) {
      syncTargetSelectorsUI();
      return;
    }

    if (msg.type === 'HANDOUT_BROADCAST' && msg.handout) {
      if (isMaster()) {
        upsertRevealedHandout(msg.handout, false);
        return;
      }

      if (!isTargetedToMe(msg)) {
        return;
      }

      const isPrivate = Boolean(
        msg.handout.isPrivate ||
        msg.targetClientId ||
        msg.targetCharacterId ||
        msg.targetUserId
      );
      const handoutToSave = { ...msg.handout, isPrivate };

      console.log('[Handouts] Recebido HANDOUT_BROADCAST:', handoutToSave.title, isPrivate ? '(privado)' : '(geral)');

      // Salva no arquivo pessoal do agente sem interromper com modal tela cheia
      const savedHandout = upsertRevealedHandout(handoutToSave, true) || handoutToSave;

      // Registra localmente no battle log
      if (typeof window.addBattleLogEntry === 'function') {
        const logDesc = isPrivate
          ? `Você recebeu privadamente o documento confidencial: ${savedHandout.title} (guardado em Evidências).`
          : `O Mestre revelou o documento confidencial: ${savedHandout.title} (guardado em Evidências).`;
        window.addBattleLogEntry(
          'Mestre',
          'chat-msg',
          isPrivate ? 'Arquivo Privado Recebido' : 'Arquivo Revelado',
          logDesc,
          '',
          false,
          true,
          false
        );
      }

      // Banner não-intrusivo com opção de abrir na hora ou guardar para depois
      showHandoutArrivalBanner(savedHandout);
    }
  }

  // Inicialização geral do módulo
  function initModule() {
    loadHandouts();
    ensureModalsInDOM();
    setupHudButtons();

    // Registra listener no roteador central de mensagens da mesa tática (Requisito 7)
    if (typeof window.registerTabletopMessageHandler === 'function') {
      window.registerTabletopMessageHandler(handleTabletopIncomingMessage);
    } else {
      window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
      window.TabletopMessageHandlers.push(handleTabletopIncomingMessage);
    }

    // Re-checa inserção de botões e role GM/Agente após estabilizar estado da sala
    setTimeout(() => {
      loadHandouts();
      setupHudButtons();
    }, 500);
    setTimeout(() => {
      loadHandouts();
      setupHudButtons();
    }, 1500);
  }

  // Expõe API no escopo global para manipulação e testes
  window.HandoutsModule = {
    openDrawer: openHandoutsDrawer,
    closeDrawer: closeHandoutsDrawer,
    openViewer: openHandoutViewer,
    closeViewer: closeHandoutViewer,
    revealHandout: revealHandoutToAll,
    viewHandoutById: function (id) {
      const found = handoutsList.find(h => h.id === id);
      if (found) openHandoutViewer(found);
    },
    revealHandoutById: function (id) {
      const found = handoutsList.find(h => h.id === id);
      if (found) revealHandoutToAll(found);
    },
    deleteHandoutById: function (id) {
      deleteHandout(id);
    },
    getHandouts: function () {
      return handoutsList;
    },
    refresh: function () {
      loadHandouts();
      renderHandoutsGrid();
      setupHudButtons();
    }
  };

  // Inicializa quando o documento estiver pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initModule);
  } else {
    initModule();
  }

})();
