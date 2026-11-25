/**
 * ============================================================================
 * ORDEM PARANORMAL - MÓDULO DE CONDIÇÕES & MARCADORES TÁTICOS (TOKEN CONDITIONS)
 * Compatível com Mesa Tática / C.R.I.S / Ordo Realitas Tabletop
 * ============================================================================
 */
(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. CATÁLOGO COMPLETO DAS CONDIÇÕES OFICIAIS DE ORDEM PARANORMAL
  // --------------------------------------------------------------------------
  const CONDITIONS = [
    {
      id: 'abalado',
      name: 'Abalado',
      emoji: '😨',
      color: '#f59e0b',
      rgb: '245, 158, 11',
      category: 'mental',
      description: '-1d20 em testes de perícia. Se ficar abalado novamente, fica Apavorado.'
    },
    {
      id: 'agonizando',
      name: 'Agonizando',
      emoji: '⚠️',
      color: '#ef4444',
      rgb: '239, 68, 68',
      category: 'lethal',
      description: 'Com 0 PV. Fica caído e inconsciente; no início de cada turno perde 1 rodada de vida até morrer se não estabilizado.'
    },
    {
      id: 'apavorado',
      name: 'Apavorado',
      emoji: '😱',
      color: '#dc2626',
      rgb: '220, 38, 38',
      category: 'mental',
      description: '-2d20 em testes de perícia e deve fugir da fonte de medo pela rota mais rápida. Não pode se aproximar voluntariamente.'
    },
    {
      id: 'asfixiado',
      name: 'Asfixiado',
      emoji: '🫁',
      color: '#06b6d4',
      rgb: '6, 182, 212',
      category: 'physical',
      description: 'Não pode falar ou respirar. Deve prender a respiração (Vigor rodadas); após isso começa a sufocar e perde 1d6 PV por rodada.'
    },
    {
      id: 'caido',
      name: 'Caído',
      emoji: '⤵️',
      color: '#78716c',
      rgb: '120, 113, 108',
      category: 'physical',
      description: 'Deitado no chão: sofre -2d20 em ataques corpo a corpo e seu deslocamento é reduzido a 1,5m. Sofre -5 na Defesa contra ataques corpo a corpo, mas recebe +5 na Defesa contra ataques à distância.'
    },
    {
      id: 'cego',
      name: 'Cego',
      emoji: '🙈',
      color: '#475569',
      rgb: '71, 85, 105',
      category: 'physical',
      description: 'Fica Desprevenido e Lento, não pode fazer testes de Percepção visuais e sofre -2d20 em perícias baseadas em Força ou Agilidade. Todos os alvos recebem camuflagem total contra seus ataques.'
    },
    {
      id: 'confuso',
      name: 'Confuso',
      emoji: '🌀',
      color: '#a855f7',
      rgb: '168, 85, 247',
      category: 'mental',
      description: 'No início do turno role 1d6: 1) Move-se em direção aleatória (1d8); 2–3) Não faz ações, fica balbuciando; 4–5) Ataca o ser mais próximo; 6) A condição termina e pode agir normalmente.'
    },
    {
      id: 'desprevenido',
      name: 'Desprevenido',
      emoji: '🛡️❌',
      color: '#f97316',
      rgb: '249, 115, 22',
      category: 'physical',
      description: '-5 na Defesa e -1d20 em testes de Reflexos. Não pode realizar reações defensivas nem ataques de oportunidade.'
    },
    {
      id: 'enfeiticado',
      name: 'Enfeitiçado',
      emoji: '💫',
      color: '#ec4899',
      rgb: '236, 72, 153',
      category: 'mental',
      description: 'Considera a fonte do efeito como um amigo prestativo. Não ataca o manipulador, mas se defende se atacado.'
    },
    {
      id: 'envenenado',
      name: 'Envenenado',
      emoji: '🧪',
      color: '#10b981',
      rgb: '16, 185, 129',
      category: 'physical',
      description: 'Sofre dano recorrente de veneno ou penalidade em testes de Vigor e atributos no início de cada rodada.'
    },
    {
      id: 'esmagado',
      name: 'Esmagado',
      emoji: '🪨',
      color: '#854d0e',
      rgb: '133, 77, 14',
      category: 'physical',
      description: 'Preso sob grande peso ou escombros. Fica Imóvel, Caído e sofre 2d6 de dano de impacto por rodada presa.'
    },
    {
      id: 'fatigado',
      name: 'Fatigado',
      emoji: '😮‍💨',
      color: '#eab308',
      rgb: '234, 179, 8',
      category: 'physical',
      description: 'O personagem fica Fraco (-1d20 em testes de Força, Agilidade e Vigor) e Vulnerável (-2 na Defesa). Se ficar fatigado novamente, fica Exausto.'
    },
    {
      id: 'imovel',
      name: 'Imóvel',
      emoji: '⛓️',
      color: '#64748b',
      rgb: '100, 116, 139',
      category: 'physical',
      description: 'Deslocamento reduzido a 0m. Não pode se mover nem usar ações de movimento para deslocamento.'
    },
    {
      id: 'inconsciente',
      name: 'Inconsciente',
      emoji: '💤',
      color: '#3b82f6',
      rgb: '59, 130, 246',
      category: 'lethal',
      description: 'Fica Indefeso e Caído. Não pode realizar ações, reações ou perceber nada do ambiente ao redor.'
    },
    {
      id: 'indefeso',
      name: 'Indefeso',
      emoji: '❌',
      color: '#b91c1c',
      rgb: '185, 28, 28',
      category: 'lethal',
      description: 'Desprevenido, -10 na Defesa, falha automática em Reflexos. Ataques adjacentes são Golpes de Misericórdia (crítico automático).'
    },
    {
      id: 'lento',
      name: 'Lento',
      emoji: '🐢',
      color: '#14b8a6',
      rgb: '20, 184, 166',
      category: 'physical',
      description: 'Todos os seus modos de deslocamento são reduzidos pela metade. Não pode correr nem realizar investidas.'
    },
    {
      id: 'morrendo',
      name: 'Morrendo',
      emoji: '💀',
      color: '#991b1b',
      rgb: '153, 27, 27',
      category: 'lethal',
      description: 'À beira da morte (0 PV ou menos). Inconsciente e Indefeso; deve fazer testes de morte até ser estabilizado ou falecer.'
    },
    {
      id: 'paralisado',
      name: 'Paralisado',
      emoji: '⚡',
      color: '#facc15',
      rgb: '250, 204, 21',
      category: 'physical',
      description: 'Fica Indefeso e Imóvel. Não pode falar nem realizar qualquer ação física, exceto puramente mentais.'
    },
    {
      id: 'petrificado',
      name: 'Petrificado',
      emoji: '🗿',
      color: '#94a3b8',
      rgb: '148, 163, 184',
      category: 'physical',
      description: 'Transformado em pedra. Fica Inconsciente, Indefeso e imune a dano convencional exceto quebra/ácido; ganha RD 10.'
    },
    {
      id: 'sangrando',
      name: 'Sangrando',
      emoji: '🩸',
      color: '#dc2626',
      rgb: '220, 38, 38',
      category: 'physical',
      description: 'Com um ferimento aberto: no início de cada turno deve fazer um teste de Vigor (DT 20). Se passar, estabiliza (dois sucessos removem a condição); se falhar, perde 1d6 PV. Medicina (DT 20) também estanca.'
    },
    {
      id: 'surdo',
      name: 'Surdo',
      emoji: '🙉',
      color: '#6b7280',
      rgb: '107, 114, 128',
      category: 'physical',
      description: 'Não pode fazer testes de Percepção para ouvir e sofre -2d20 em testes de Iniciativa. Considerado em condição ruim para lançar rituais.'
    },
    {
      id: 'vulneravel',
      name: 'Vulnerável',
      emoji: '🎯',
      color: '#f43f5e',
      rgb: '244, 63, 94',
      category: 'physical',
      description: 'O personagem sofre -2 na Defesa.'
    }
  ];

  const CONDITIONS_MAP = {};
  CONDITIONS.forEach(c => {
    CONDITIONS_MAP[c.id] = c;
  });

  // --------------------------------------------------------------------------
  // 2. ESTADO DO MÓDULO & ELEMENTOS DOM
  // --------------------------------------------------------------------------
  const moduleState = {
    activeToken: null,
    currentFilter: 'all',
    searchQuery: '',
    modalEl: null,
    gridEl: null,
    hudConditionsBar: null,
    hudBtnConditions: null,
    contextMenuBtn: null
  };

  // Helper para obter token por ID
  function findTokenById(tokenId) {
    if (!tokenId) return null;
    const engine = window.TabletopState ? window.TabletopState.canvasEngine : null;
    if (!engine || !Array.isArray(engine.tokens)) return null;
    return engine.tokens.find(t => t.id === tokenId || t.character_id === tokenId) || null;
  }

  function getActiveToken() {
    const engine = window.TabletopState ? window.TabletopState.canvasEngine : null;
    if (engine && engine.selectedToken) {
      return engine.selectedToken;
    }
    return moduleState.activeToken;
  }

  // --------------------------------------------------------------------------
  // 3. RENDERIZAÇÃO VISUAL NO CANVAS DO MAPA (CANVAS HOOK)
  // --------------------------------------------------------------------------
  function installCanvasRenderHook() {
    if (!window.TabletopCanvas || !window.TabletopCanvas.prototype) {
      setTimeout(installCanvasRenderHook, 100);
      return;
    }

    if (window.TabletopCanvas.prototype._tokenConditionsHooked) {
      return;
    }

    const origDrawTokens = window.TabletopCanvas.prototype.drawTokens;
    window.TabletopCanvas.prototype.drawTokens = function (ctx) {
      // Executa renderização padrão original de tokens
      origDrawTokens.apply(this, arguments);

      // Renderiza as badges de condições táticas sobre cada token
      drawAllTokenConditionsBadges(this, ctx);
    };

    window.TabletopCanvas.prototype._tokenConditionsHooked = true;
  }

  function drawAllTokenConditionsBadges(engine, ctx) {
    if (!engine || !Array.isArray(engine.tokens) || engine.tokens.length === 0) return;

    engine.tokens.forEach(tok => {
      if (!tok) return;
      const conditions = Array.isArray(tok.conditions) ? tok.conditions : [];
      if (conditions.length === 0) return;

      const isHidden = tok.layer === 'gm_hidden' || !tok.visible_to_players;
      if (!engine.isGM && isHidden) return;

      drawSingleTokenBadges(engine, ctx, tok, conditions, isHidden);
    });
  }

  function drawSingleTokenBadges(engine, ctx, tok, conditions, isHidden) {
    const condList = conditions
      .map(id => CONDITIONS_MAP[id])
      .filter(Boolean);

    if (condList.length === 0) return;

    const size = tok.size || engine.gridSize || 60;
    const radius = size / 2;
    const scale = engine.scale || 1;

    ctx.save();
    ctx.translate(tok.x, tok.y);

    if (isHidden) {
      ctx.globalAlpha = 0.55;
    }

    // Dimensões no espaço do mundo para manter tamanho legível na tela (21px de diâmetro)
    const badgeRadius = 10.5 / scale;
    const badgeDiameter = badgeRadius * 2;
    const gap = 3.5 / scale;
    const maxPerRow = 5;

    // Agrupa em linhas para não ultrapassar a largura do token
    const rows = [];
    for (let i = 0; i < condList.length; i += maxPerRow) {
      rows.push(condList.slice(i, i + maxPerRow));
    }

    const hasHpBar = Boolean(tok.max_hp && tok.max_hp > 0);
    const baseOffset = hasHpBar ? (17 / scale) : (11 / scale);
    const rowHeight = badgeDiameter + gap;

    rows.forEach((row, rowIndex) => {
      const rowY = -radius - baseOffset - (rowIndex * rowHeight);
      const rowWidth = row.length * badgeDiameter + (row.length - 1) * gap;
      const startX = -rowWidth / 2 + badgeRadius;

      row.forEach((cond, colIndex) => {
        const bx = startX + colIndex * (badgeDiameter + gap);
        const by = rowY;

        // 1. Sombra e Fundo Circular
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(10, 10, 16, 0.94)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 4 / scale;
        ctx.shadowOffsetX = 1 / scale;
        ctx.shadowOffsetY = 1 / scale;
        ctx.fill();

        // 2. Anel de borda colorido temático
        ctx.strokeStyle = cond.color || '#c9a227';
        ctx.lineWidth = 1.6 / scale;
        ctx.stroke();
        ctx.restore();

        // 3. Emoji centralizado
        ctx.save();
        const fontSize = Math.max(8, Math.round(12 / scale));
        ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cond.emoji, bx, by + (0.5 / scale));
        ctx.restore();
      });
    });

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. ATUALIZAÇÃO DO TOKEN FLOATING HUD
  // --------------------------------------------------------------------------
  function updateTokenHudConditions(token) {
    if (!moduleState.hudConditionsBar) {
      moduleState.hudConditionsBar = document.getElementById('tf-conditions-bar');
    }
    const bar = moduleState.hudConditionsBar;
    if (!bar) return;

    if (!token) {
      bar.innerHTML = '';
      return;
    }

    const conditions = Array.isArray(token.conditions) ? token.conditions : [];
    if (conditions.length === 0) {
      bar.innerHTML = '';
      return;
    }

    const pillsHtml = conditions.map(condId => {
      const cond = CONDITIONS_MAP[condId];
      if (!cond) return '';
      return `
        <div class="tf-cond-pill" style="border-color: ${cond.color}; --cond-color: ${cond.color};" title="${cond.name}: ${escapeHtml(cond.description)}">
          <span class="tf-cond-emoji">${cond.emoji}</span>
          <span class="tf-cond-name">${cond.name}</span>
          <button type="button" class="tf-cond-rm-btn" data-cond-id="${cond.id}" title="Remover condição">✕</button>
        </div>
      `;
    }).join('');

    bar.innerHTML = pillsHtml;

    // Vincula cliques para remoção rápida
    bar.querySelectorAll('.tf-cond-rm-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const cid = btn.getAttribute('data-cond-id');
        if (cid) {
          removeCondition(token, cid);
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. MODAL DE SELEÇÃO DE CONDIÇÕES
  // --------------------------------------------------------------------------
  function openConditionsModal(token) {
    const targetToken = token || getActiveToken();
    if (!targetToken) {
      if (typeof window.showToast === 'function') {
        window.showToast('Selecione um token no mapa primeiro para gerenciar suas condições.', 'warning');
      }
      return;
    }

    moduleState.activeToken = targetToken;

    // Assegura existência do modal no DOM
    ensureModalStructure();

    const targetBadge = document.getElementById('tc-target-name');
    if (targetBadge) {
      targetBadge.textContent = targetToken.name || 'Token';
    }

    // Limpa busca e redefine filtro para 'all'
    moduleState.searchQuery = '';
    const searchInput = document.getElementById('tc-search-input');
    if (searchInput) searchInput.value = '';

    renderConditionsGrid();
    updateFilterCounts();

    if (moduleState.modalEl) {
      moduleState.modalEl.classList.add('active');
    }
  }

  function closeConditionsModal() {
    if (moduleState.modalEl) {
      moduleState.modalEl.classList.remove('active');
    }
  }

  function updateFilterCounts() {
    const token = moduleState.activeToken;
    const activeConditions = Array.isArray(token?.conditions) ? token.conditions : [];

    const countAllEl = document.getElementById('tc-count-all');
    const countActiveEl = document.getElementById('tc-count-active');

    if (countAllEl) countAllEl.textContent = String(CONDITIONS.length);
    if (countActiveEl) countActiveEl.textContent = String(activeConditions.length);

    const summaryEl = document.getElementById('tc-footer-summary');
    if (summaryEl) {
      if (activeConditions.length === 0) {
        summaryEl.innerHTML = 'Nenhuma condição ativa neste token.';
      } else {
        const names = activeConditions
          .map(id => CONDITIONS_MAP[id]?.name)
          .filter(Boolean)
          .join(', ');
        summaryEl.innerHTML = `<strong>${activeConditions.length} ativa(s):</strong> ${escapeHtml(names)}`;
      }
    }
  }

  function renderConditionsGrid() {
    if (!moduleState.gridEl) {
      moduleState.gridEl = document.getElementById('token-conditions-grid');
    }
    const grid = moduleState.gridEl;
    if (!grid) return;

    const token = moduleState.activeToken;
    const activeConditions = Array.isArray(token?.conditions) ? token.conditions : [];
    const query = (moduleState.searchQuery || '').trim().toLowerCase();
    const filter = moduleState.currentFilter || 'all';

    const filtered = CONDITIONS.filter(cond => {
      // Filtro por Categoria / Estado
      if (filter === 'active') {
        if (!activeConditions.includes(cond.id)) return false;
      } else if (filter !== 'all') {
        if (cond.category !== filter) return false;
      }

      // Filtro por Busca de Texto
      if (query) {
        const matchName = cond.name.toLowerCase().includes(query);
        const matchDesc = cond.description.toLowerCase().includes(query);
        const matchId = cond.id.toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchId) return false;
      }

      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="tc-empty-state">
          <span>Nenhuma condição encontrada para o filtro atual.</span>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(cond => {
      const isActive = activeConditions.includes(cond.id);
      return `
        <div class="tc-card ${isActive ? 'active' : ''}"
             data-cond-id="${cond.id}"
             style="--cond-color: ${cond.color}; --cond-rgb: ${cond.rgb};">
          <div class="tc-card-emoji-wrap">
            <span class="tc-card-emoji">${cond.emoji}</span>
          </div>
          <div class="tc-card-body">
            <div class="tc-card-title-row">
              <span class="tc-card-name">${cond.name}</span>
              <span class="tc-card-check">${isActive ? '✓' : ''}</span>
            </div>
            <div class="tc-card-desc">${escapeHtml(cond.description)}</div>
          </div>
        </div>
      `;
    }).join('');

    // Vincula cliques nos cards para alternar condição
    grid.querySelectorAll('.tc-card').forEach(card => {
      card.addEventListener('click', () => {
        const condId = card.getAttribute('data-cond-id');
        if (condId && moduleState.activeToken) {
          toggleCondition(moduleState.activeToken, condId);
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 6. OPERAÇÕES DE CONDIÇÕES & SINCRONIZAÇÃO
  // --------------------------------------------------------------------------
  function toggleCondition(tokenOrId, condId) {
    const token = (typeof tokenOrId === 'string') ? findTokenById(tokenOrId) : tokenOrId;
    if (!token) return;

    if (!Array.isArray(token.conditions)) {
      token.conditions = [];
    }

    const idx = token.conditions.indexOf(condId);
    if (idx >= 0) {
      removeCondition(token, condId);
    } else {
      addCondition(token, condId);
    }
  }

  function addCondition(tokenOrId, condId) {
    const token = (typeof tokenOrId === 'string') ? findTokenById(tokenOrId) : tokenOrId;
    if (!token) return;

    if (!Array.isArray(token.conditions)) {
      token.conditions = [];
    }

    if (!token.conditions.includes(condId)) {
      token.conditions.push(condId);
      onConditionsUpdated(token, condId, true);
    }
  }

  function removeCondition(tokenOrId, condId) {
    const token = (typeof tokenOrId === 'string') ? findTokenById(tokenOrId) : tokenOrId;
    if (!token || !Array.isArray(token.conditions)) return;

    const idx = token.conditions.indexOf(condId);
    if (idx >= 0) {
      token.conditions.splice(idx, 1);
      onConditionsUpdated(token, condId, false);
    }
  }

  function clearConditions(tokenOrId) {
    const token = (typeof tokenOrId === 'string') ? findTokenById(tokenOrId) : tokenOrId;
    if (!token || !Array.isArray(token.conditions) || token.conditions.length === 0) return;

    token.conditions = [];
    onConditionsUpdated(token, null, false, true);
  }

  function onConditionsUpdated(token, condId, wasAdded, wasCleared = false) {
    const cond = condId ? CONDITIONS_MAP[condId] : null;

    // 1. Sincronização via WebSocket (Requisito 4)
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'TOKEN_CONDITIONS_UPDATE',
        tokenId: token.id,
        characterId: token.character_id,
        conditions: [...token.conditions]
      });
    }

    // 2. Notificação no Battle Log (Requisito 4)
    if (typeof window.addBattleLogEntry === 'function') {
      if (wasCleared) {
        window.addBattleLogEntry(
          'Mestre',
          'chat-msg',
          'Condição Tática',
          `${token.name} teve todas as suas condições removidas.`,
          '',
          false
        );
      } else if (cond) {
        const actionVerb = wasAdded ? 'recebeu a condição' : 'removeu a condição';
        window.addBattleLogEntry(
          'Mestre',
          'chat-msg',
          'Condição Tática',
          `${token.name} ${actionVerb}: ${cond.name} ${cond.emoji}`,
          '',
          false
        );
      }
    }

    // 3. Atualização no Canvas
    const engine = window.TabletopState ? window.TabletopState.canvasEngine : null;
    if (engine) {
      engine.render();
    }

    // 4. Se GM, persiste alteração de mapa para novos ingressantes
    if (window.TabletopState && window.TabletopState.mode === 'gm') {
      if (typeof window.syncMapTokensToServer === 'function') {
        window.syncMapTokensToServer();
      } else if (typeof window.broadcastSocketAction === 'function' && engine) {
        window.broadcastSocketAction({
          type: 'MAP_TOKENS_SYNC',
          scenarioId: window.TabletopState.activeScenarioId,
          tokens: engine.tokens
        });
      }
    }

    // 5. Atualiza HUD e Modal se o token atual for este
    if (moduleState.activeToken && (moduleState.activeToken.id === token.id || moduleState.activeToken.character_id === token.character_id)) {
      updateTokenHudConditions(token);
      renderConditionsGrid();
      updateFilterCounts();
    }
  }

  // --------------------------------------------------------------------------
  // 7. WEBSOCKET MESSAGE HANDLER (INCOMING)
  // --------------------------------------------------------------------------
  function setupWebSocketHandler() {
    if (typeof window.registerTabletopMessageHandler === 'function') {
      window.registerTabletopMessageHandler(handleIncomingMessage);
    } else {
      window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
      window.TabletopMessageHandlers.push(handleIncomingMessage);
    }
  }

  function handleIncomingMessage(msg) {
    if (!msg) return;

    if (msg.type === 'TOKEN_CONDITIONS_UPDATE') {
      const engine = window.TabletopState ? window.TabletopState.canvasEngine : null;
      if (!engine || !Array.isArray(engine.tokens)) return;

      const token = engine.tokens.find(t => t.id === msg.tokenId || (msg.characterId && t.character_id === msg.characterId));
      if (token) {
        token.conditions = Array.isArray(msg.conditions) ? [...msg.conditions] : [];
        engine.render();

        const activeTok = getActiveToken();
        if (activeTok && (activeTok.id === token.id || activeTok.character_id === token.character_id)) {
          updateTokenHudConditions(token);
          if (moduleState.modalEl && moduleState.modalEl.classList.contains('active')) {
            renderConditionsGrid();
            updateFilterCounts();
          }
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. CRIAÇÃO DINÂMICA / ASSEGURAÇÃO DE ESTRUTURA DOM
  // --------------------------------------------------------------------------
  function ensureElementsAttached() {
    // A. Botão e Barra de Condições no Floating HUD (#token-floating-hud)
    const floatingHud = document.getElementById('token-floating-hud');
    if (floatingHud) {
      let conditionsBar = document.getElementById('tf-conditions-bar');
      if (!conditionsBar) {
        conditionsBar = document.createElement('div');
        conditionsBar.id = 'tf-conditions-bar';
        conditionsBar.className = 'tf-conditions-bar';

        const nameTag = document.getElementById('tf-name-tag');
        if (nameTag && nameTag.nextSibling) {
          floatingHud.insertBefore(conditionsBar, nameTag.nextSibling);
        } else {
          floatingHud.prepend(conditionsBar);
        }
      }
      moduleState.hudConditionsBar = conditionsBar;

      const tfActions = floatingHud.querySelector('.tf-actions');
      if (tfActions && !document.getElementById('tf-btn-conditions')) {
        const btnCond = document.createElement('button');
        btnCond.id = 'tf-btn-conditions';
        btnCond.className = 'tf-btn tf-conditions-btn';
        btnCond.type = 'button';
        btnCond.title = 'Condições e Marcadores Táticos';
        btnCond.innerHTML = '🎭 Condições';

        const deleteBtn = document.getElementById('tf-btn-delete');
        if (deleteBtn) {
          tfActions.insertBefore(btnCond, deleteBtn);
        } else {
          tfActions.appendChild(btnCond);
        }

        btnCond.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          openConditionsModal();
        });
      } else if (document.getElementById('tf-btn-conditions') && !moduleState.hudBtnConditions) {
        const btnCond = document.getElementById('tf-btn-conditions');
        btnCond.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          openConditionsModal();
        });
        moduleState.hudBtnConditions = btnCond;
      }
    }

    // B. Item no Menu de Contexto (#token-context-menu)
    const contextMenu = document.getElementById('token-context-menu');
    if (contextMenu && !document.getElementById('tcm-conditions')) {
      const btnCtxCond = document.createElement('button');
      btnCtxCond.className = 'tcm-item';
      btnCtxCond.id = 'tcm-conditions';
      btnCtxCond.type = 'button';
      btnCtxCond.innerHTML = '<span class="tcm-icon">🎭</span> Condições Táticas...';

      const deleteItem = document.getElementById('tcm-delete');
      if (deleteItem) {
        contextMenu.insertBefore(btnCtxCond, deleteItem);
      } else {
        contextMenu.appendChild(btnCtxCond);
      }

      btnCtxCond.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        contextMenu.style.display = 'none';
        openConditionsModal();
      });
    } else if (document.getElementById('tcm-conditions') && !moduleState.contextMenuBtn) {
      const btnCtxCond = document.getElementById('tcm-conditions');
      btnCtxCond.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (contextMenu) contextMenu.style.display = 'none';
        openConditionsModal();
      });
      moduleState.contextMenuBtn = btnCtxCond;
    }

    // C. Modal de Condições (#modal-token-conditions)
    ensureModalStructure();
  }

  function ensureModalStructure() {
    let modal = document.getElementById('modal-token-conditions');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-token-conditions';
      modal.className = 'modal-dialog';
      modal.innerHTML = `
        <div class="modal-content token-conditions-modal-content">
          <div class="modal-header">
            <div class="tc-header-title">
              <span class="tc-icon">🎭</span>
              <span>CONDIÇÕES TÁTICAS</span>
              <span id="tc-target-name" class="tc-target-badge">Token</span>
            </div>
            <button id="btn-close-conditions-modal" class="btn-close-modal" type="button">✕</button>
          </div>
          <div class="modal-toolbar tc-toolbar">
            <div class="tc-search-box">
              <span class="tc-search-icon">🔍</span>
              <input type="text" id="tc-search-input" class="modal-search-input" placeholder="Buscar condição (ex: sangrando, abalado, defesa)...">
            </div>
            <div class="tc-filter-row">
              <div class="tc-filter-pills" id="tc-filter-pills">
                <button class="tc-pill active" data-filter="all">Todas (<span id="tc-count-all">22</span>)</button>
                <button class="tc-pill" data-filter="active">Ativas (<span id="tc-count-active">0</span>)</button>
                <button class="tc-pill" data-filter="mental">Mentais</button>
                <button class="tc-pill" data-filter="physical">Físicas</button>
                <button class="tc-pill" data-filter="lethal">Críticas</button>
              </div>
              <button id="tc-btn-clear-all" class="tc-clear-btn" type="button" title="Remover todas as condições deste token">✕ Limpar Todas</button>
            </div>
          </div>
          <div id="token-conditions-grid" class="token-conditions-grid"></div>
          <div class="tc-modal-footer">
            <div class="tc-footer-summary" id="tc-footer-summary">
              Selecione as condições para aplicar ou remover do token.
            </div>
            <button id="btn-done-conditions-modal" class="btn-primary" type="button">Concluir</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    moduleState.modalEl = modal;
    moduleState.gridEl = modal.querySelector('#token-conditions-grid');

    // Botões de fechar
    const btnClose = modal.querySelector('#btn-close-conditions-modal');
    if (btnClose && !btnClose._hasEvent) {
      btnClose.addEventListener('click', closeConditionsModal);
      btnClose._hasEvent = true;
    }

    const btnDone = modal.querySelector('#btn-done-conditions-modal');
    if (btnDone && !btnDone._hasEvent) {
      btnDone.addEventListener('click', closeConditionsModal);
      btnDone._hasEvent = true;
    }

    // Fechar ao clicar no backdrop (fora do modal-content)
    if (!modal._hasBackdropClick) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeConditionsModal();
        }
      });
      modal._hasBackdropClick = true;
    }

    // Botão Limpar Todas
    const btnClearAll = modal.querySelector('#tc-btn-clear-all');
    if (btnClearAll && !btnClearAll._hasEvent) {
      btnClearAll.addEventListener('click', () => {
        if (moduleState.activeToken) {
          clearConditions(moduleState.activeToken);
        }
      });
      btnClearAll._hasEvent = true;
    }

    // Input de busca
    const searchInput = modal.querySelector('#tc-search-input');
    if (searchInput && !searchInput._hasEvent) {
      searchInput.addEventListener('input', (e) => {
        moduleState.searchQuery = e.target.value;
        renderConditionsGrid();
      });
      searchInput._hasEvent = true;
    }

    // Filtros de Categoria (Pills)
    const filterPills = modal.querySelectorAll('.tc-pill');
    filterPills.forEach(pill => {
      if (!pill._hasEvent) {
        pill.addEventListener('click', () => {
          filterPills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          moduleState.currentFilter = pill.getAttribute('data-filter') || 'all';
          renderConditionsGrid();
        });
        pill._hasEvent = true;
      }
    });

    // Tecla Escape para fechar
    if (!window._tcKeyHandlerAttached) {
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && moduleState.modalEl && moduleState.modalEl.classList.contains('active')) {
          closeConditionsModal();
        }
      });
      window._tcKeyHandlerAttached = true;
    }
  }

  // --------------------------------------------------------------------------
  // 9. INTEGRAÇÃO COM SELEÇÃO DO CANVAS ENGINE
  // --------------------------------------------------------------------------
  function hookCanvasEngineSelection() {
    const engine = window.TabletopState ? window.TabletopState.canvasEngine : null;
    if (!engine) {
      setTimeout(hookCanvasEngineSelection, 150);
      return;
    }

    if (engine._tcSelectionHooked) return;

    const origOnTokenSelected = engine.onTokenSelected;
    engine.onTokenSelected = function (token) {
      if (typeof origOnTokenSelected === 'function') {
        origOnTokenSelected.apply(this, arguments);
      }
      moduleState.activeToken = token;
      updateTokenHudConditions(token);
    };

    engine._tcSelectionHooked = true;

    // Se já havia um token selecionado no boot
    if (engine.selectedToken) {
      moduleState.activeToken = engine.selectedToken;
      updateTokenHudConditions(engine.selectedToken);
    }
  }

  // --------------------------------------------------------------------------
  // 10. UTILITÁRIOS
  // --------------------------------------------------------------------------
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --------------------------------------------------------------------------
  // 11. INICIALIZAÇÃO
  // --------------------------------------------------------------------------
  function init() {
    ensureElementsAttached();
    installCanvasRenderHook();
    hookCanvasEngineSelection();
    setupWebSocketHandler();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Segunda passada de garantia quando o tabletop-app.js tiver completado o setup
  window.addEventListener('load', () => {
    ensureElementsAttached();
    installCanvasRenderHook();
    hookCanvasEngineSelection();
  });

  // --------------------------------------------------------------------------
  // 12. EXPOSIÇÃO GLOBAL DA API (PONTO DE ACESSO & TESTES)
  // --------------------------------------------------------------------------
  window.TokenConditionsModule = {
    CONDITIONS,
    CONDITIONS_MAP,
    getCondition(id) {
      return CONDITIONS_MAP[id] || null;
    },
    openModal: openConditionsModal,
    closeModal: closeConditionsModal,
    toggleCondition,
    addCondition,
    removeCondition,
    clearConditions,
    updateHud: updateTokenHudConditions,
    renderBadges: drawAllTokenConditionsBadges
  };

})();
