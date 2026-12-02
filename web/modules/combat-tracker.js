/**
 * =========================================================
 * ORDEM PARANORMAL - MESA TÁTICA TABLETOP
 * Módulo: Combat Tracker & Iniciativa (combat-tracker.js)
 * Sincronização em tempo real via WebSocket, Battle Log,
 * Centralização de câmera no Canvas e Design Responsivo.
 * =========================================================
 */

(function () {
  'use strict';

  // ESTADO DO COMBATE
  const combatState = {
    isActive: false,
    round: 1,
    turnCount: 0,
    activeIndex: 0,
    isCollapsed: false,
    combatants: []
  };

  // CACHE DE ELEMENTOS DO DOM
  let dom = {};

  // -------------------------------------------------------------
  // UTILITÁRIOS & HELPERS
  // -------------------------------------------------------------

  function getTabletopState() {
    return window.TabletopState || window.state || {};
  }

  function isGM() {
    const state = getTabletopState();
    if (state.mode !== undefined) {
      return !state.mode || state.mode === 'gm';
    }
    return document.body.classList.contains('mode-gm');
  }

  function getLocalCharacterId() {
    const state = getTabletopState();
    if (!state.mode || state.mode === 'gm') return null;
    return state.mode;
  }

  function getCurrentCombatant() {
    if (!combatState.combatants.length) return null;
    return combatState.combatants[combatState.activeIndex] || null;
  }

  function isLocalCombatantTurn() {
    const localCharId = getLocalCharacterId();
    if (!localCharId) return false;
    const current = getCurrentCombatant();
    if (!current) return false;
    return (
      current.characterId === localCharId ||
      current.id === localCharId ||
      current.tokenId === 'tok_' + localCharId ||
      current.tokenId === localCharId
    );
  }

  function getCharacterAgi(charOrToken) {
    if (!charOrToken) return 1;
    // 1. attributesMap (formato Ordem Paranormal OSNF/C.R.I.S)
    if (charOrToken.attributesMap) {
      if (charOrToken.attributesMap.AGI !== undefined) return Number(charOrToken.attributesMap.AGI) || 0;
      if (charOrToken.attributesMap.agi !== undefined) return Number(charOrToken.attributesMap.agi) || 0;
      if (charOrToken.attributesMap.dex !== undefined) return Number(charOrToken.attributesMap.dex) || 0;
    }
    // 2. attributes
    if (charOrToken.attributes) {
      if (charOrToken.attributes.AGI !== undefined) return Number(charOrToken.attributes.AGI) || 0;
      if (charOrToken.attributes.agi !== undefined) return Number(charOrToken.attributes.agi) || 0;
      if (charOrToken.attributes.dex !== undefined) return Number(charOrToken.attributes.dex) || 0;
    }
    // 3. atributos diretos
    if (charOrToken.AGI !== undefined) return Number(charOrToken.AGI) || 0;
    if (charOrToken.agi !== undefined) return Number(charOrToken.agi) || 0;
    if (charOrToken.dex !== undefined) return Number(charOrToken.dex) || 0;
    return 1;
  }

  function broadcast(action) {
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction(action);
    } else {
      const state = getTabletopState();
      if (state.ws && state.ws.readyState === WebSocket.OPEN) {
        state.ws.send(JSON.stringify(action));
      }
    }
  }

  function logToBattle(author, typeKey, title, body, total = '', isCrit = false) {
    if (typeof window.addBattleLogEntry === 'function') {
      window.addBattleLogEntry(author, typeKey, title, body, total, isCrit, true, true);
    } else {
      console.log(`[BattleLog] ${author} - ${title}: ${body}`);
    }
  }

  function toast(message) {
    if (typeof window.showToast === 'function') {
      window.showToast(message);
    }
  }

  // -------------------------------------------------------------
  // CENTRALIZAÇÃO DE CÂMERA (CanvasEngine)
  // -------------------------------------------------------------
  function centerCameraOnToken(tokenId, characterId) {
    const state = getTabletopState();
    const engine = state.canvasEngine;
    if (!engine || !Array.isArray(engine.tokens)) return;

    const tok = engine.tokens.find(t =>
      (tokenId && t.id === tokenId) ||
      (characterId && (t.character_id === characterId || t.id === 'tok_' + characterId || t.id === characterId))
    );

    if (tok && typeof tok.x === 'number' && typeof tok.y === 'number') {
      const scale = engine.scale || 1;
      const halfWidth = (engine.width || 800) / 2;
      const halfHeight = (engine.height || 600) / 2;
      const tokenOffset = (tok.size || engine.gridSize || 60) / 2;

      engine.panX = halfWidth - (tok.x + tokenOffset) * scale;
      engine.panY = halfHeight - (tok.y + tokenOffset) * scale;
      engine.selectedToken = tok;

      if (typeof engine.render === 'function') {
        engine.render();
      }

      toast(`🎯 Câmera focada em ${tok.name || 'Token'}`);
    }
  }

  // -------------------------------------------------------------
  // ORDENAÇÃO DA FILA DE INICIATIVA
  // -------------------------------------------------------------
  function sortCombatants() {
    const currentActive = combatState.combatants[combatState.activeIndex];

    combatState.combatants.sort((a, b) => {
      // 1. Quem já rolou fica na frente de quem ainda não rolou
      if (a.hasRolled && !b.hasRolled) return -1;
      if (!a.hasRolled && b.hasRolled) return 1;

      // 2. Maior iniciativa primeiro
      const initDiff = (b.initiative || 0) - (a.initiative || 0);
      if (initDiff !== 0) return initDiff;

      // 3. Desempate por Agilidade (AGI)
      const agiDiff = (b.agi || 0) - (a.agi || 0);
      if (agiDiff !== 0) return agiDiff;

      // 4. Ordem alfabética
      return (a.name || '').localeCompare(b.name || '');
    });

    // Se ainda não houve passagem manual de turno (turnCount === 0), o turno ativo
    // aponta SEMPRE para o índice 0 da fila ordenada (quem tirou a maior iniciativa)
    if (!combatState.turnCount || combatState.turnCount === 0) {
      combatState.activeIndex = 0;
    } else if (currentActive) {
      const newIdx = combatState.combatants.findIndex(c => c.id === currentActive.id);
      if (newIdx !== -1) {
        combatState.activeIndex = newIdx;
      }
    }
  }

  // -------------------------------------------------------------
  // COLETA AUTOMÁTICA DE COMBATENTES DO MAPA
  // -------------------------------------------------------------
  function collectCombatantsFromScene() {
    const state = getTabletopState();
    const engine = state.canvasEngine;
    const tokens = (engine && Array.isArray(engine.tokens)) ? engine.tokens : [];
    const characters = state.data?.characters || {};

    const list = [];
    const seenIds = new Set();

    // 1. Tokens ativos na camada de jogo
    tokens.forEach(t => {
      if (!t || (t.layer === 'gm_hidden' && !isGM())) return;
      const char = t.character_id ? characters[t.character_id] : null;

      // Ignora estritamente props, pistas, baús e objetos inanimados
      const isProp = t.type === 'prop' ||
                     (t.id && String(t.id).startsWith('prop_')) ||
                     (t.character_id && String(t.character_id).startsWith('prop_')) ||
                     (char && char.category === 'prop') ||
                     /\b(prop|baú|bau|diário|diario|pista|porta|barricada|poça|poca|relógio|relogio|cadeira|mesa)\b/i.test(t.name || char?.name || '');
      if (isProp) return;

      // Determina se é jogador ou NPC/Monstro/Ameaça
      const isPlayer = t.type === 'player' ||
                       (char && (char.category === 'player' || char.type === 'player')) ||
                       (t.id && String(t.id).startsWith('player_'));
      const isNPC = !isPlayer;

      let categoryLabel = 'Investigador';
      if (isNPC) {
        if (char?.category === 'boss') categoryLabel = 'Relíquia / Chefe';
        else if (char?.category === 'enemy') categoryLabel = 'Ameaça';
        else if (char?.category === 'npc') categoryLabel = 'NPC';
        else categoryLabel = 'Monstro';
      }

      const agi = getCharacterAgi(char || t);
      const uniqueId = t.id || (t.character_id ? 'tok_' + t.character_id : 'tok_' + Math.random().toString(36).substr(2, 6));

      if (seenIds.has(uniqueId)) return;
      seenIds.add(uniqueId);

      list.push({
        id: uniqueId,
        tokenId: t.id,
        characterId: t.character_id || null,
        name: t.name || (char ? char.name : (isNPC ? 'Ameaça' : 'Investigador')),
        avatar: t.image || (char ? (char.image || char.sheetPictureURL) : (isNPC ? 'assets/thumbnails/zumbi_de_sangue.webp' : 'assets/thumbnails/arthur_cervero.webp')),
        isNPC: isNPC,
        categoryLabel: categoryLabel,
        initiative: 0,
        hasRolled: false,
        agi: agi,
        hp: t.hp ?? (char?.hp || 20),
        maxHp: t.max_hp ?? (char?.max_hp || 20)
      });
    });

    // 2. Se não houver tokens no canvas, carrega os investigadores conhecidos
    if (list.length === 0) {
      Object.entries(characters).forEach(([charId, c]) => {
        if (!c || c.category === 'prop' || charId.startsWith('prop_')) return;
        const isPlayer = c.category === 'player' || c.type === 'player';
        const isNPC = !isPlayer;
        const categoryLabel = isPlayer ? 'Investigador' : (c.category === 'boss' ? 'Relíquia / Chefe' : (c.category === 'enemy' ? 'Ameaça' : 'NPC'));
        const agi = getCharacterAgi(c);

        list.push({
          id: 'char_' + charId,
          tokenId: null,
          characterId: charId,
          name: c.name || charId,
          avatar: c.image || c.sheetPictureURL || (isNPC ? 'assets/thumbnails/zumbi_de_sangue.webp' : 'assets/thumbnails/arthur_cervero.webp'),
          isNPC: isNPC,
          categoryLabel: categoryLabel,
          initiative: 0,
          hasRolled: false,
          agi: agi,
          hp: c.hp || 20,
          maxHp: c.max_hp || 20
        });
      });
    }

    return list;
  }

  // -------------------------------------------------------------
  // CONTROLE DO COMBATE (START / END / NEXT TURN)
  // -------------------------------------------------------------

  function startCombat() {
    if (!isGM()) {
      toast('Apenas o Mestre pode iniciar o combate.');
      return;
    }

    combatState.combatants = collectCombatantsFromScene();
    combatState.isActive = true;
    combatState.round = 1;
    combatState.turnCount = 0;
    combatState.activeIndex = 0;
    combatState.isCollapsed = false;

    sortCombatants();

    // Etapa 6: Reseta Limite de PE/Turno, Reações e Movimentação ao iniciar combate
    const tState = getTabletopState();
    if (window.TabletopTacticsEngine && tState.data?.characters) {
      window.TabletopTacticsEngine.resetPeTurnAll(tState.data.characters);
      window.TabletopTacticsEngine.resetTurnActionsAll?.(tState.data.characters);
      Object.values(tState.data.characters).forEach(ch => { if (ch) delete ch._reactionUsedRound; });
      if (tState.canvasEngine?.tokens) {
        window.TabletopTacticsEngine.resetMovementForAllTokens(tState.canvasEngine.tokens);
      }
      if (tState.activeDossierId && tState.data.characters[tState.activeDossierId]) {
        window.tabletopApp?.renderCrisPage1?.(tState.data.characters[tState.activeDossierId]);
      }
    }

    // Notifica outros participantes via WebSocket
    broadcast({
      type: 'COMBAT_START',
      round: combatState.round,
      combatants: combatState.combatants,
      activeIndex: combatState.activeIndex
    });

    // Registra no Battle Log
    logToBattle('Mestre', 'chat-msg', '⚔️ Combate Iniciado!', 'Iniciem suas rolagens de Iniciativa (AGI d20 + bônus de Iniciativa)!', 'Rodada 1', false);
    toast('⚔️ Combate iniciado! Rolem iniciativa.');

    render();
  }

  function endCombat() {
    if (!isGM()) {
      toast('Apenas o Mestre pode encerrar o combate.');
      return;
    }

    if (!confirm('Deseja realmente encerrar o combate atual?')) {
      return;
    }

    combatState.isActive = false;
    combatState.combatants = [];
    combatState.round = 1;
    combatState.turnCount = 0;
    combatState.activeIndex = 0;

    broadcast({
      type: 'COMBAT_END'
    });

    logToBattle('Mestre', 'chat-msg', '🏁 Combate Encerrado', 'O combate foi finalizado pelo Mestre.', '', false);
    toast('🏁 Combate finalizado.');

    render();
  }

  function nextTurn() {
    if (!combatState.isActive || combatState.combatants.length === 0) return;

    if (!isGM() && !isLocalCombatantTurn()) {
      toast('Apenas o Mestre ou o combatente da vez podem passar o turno.');
      return;
    }

    let nextIndex = combatState.activeIndex + 1;
    let nextRound = combatState.round;

    if (nextIndex >= combatState.combatants.length) {
      nextIndex = 0;
      nextRound += 1;
      const tState = getTabletopState();
      if (window.TabletopTacticsEngine && tState.data?.characters) {
        window.TabletopTacticsEngine.resetPeTurnAll(tState.data.characters);
        if (tState.canvasEngine?.tokens) {
          window.TabletopTacticsEngine.resetMovementForAllTokens(tState.canvasEngine.tokens);
        }
      }
      logToBattle('Mestre', 'chat-msg', '⚠️ Nova Rodada!', `Início da Rodada ${nextRound}!`, `Rodada ${nextRound}`, false);
      toast(`⚠️ Início da Rodada ${nextRound}!`);
    }

    combatState.activeIndex = nextIndex;
    combatState.round = nextRound;
    combatState.turnCount = (combatState.turnCount || 0) + 1;

    const current = combatState.combatants[nextIndex];
    if (current) {
      // Etapa 6: Reseta o Limite de PE por Turno e Movimentação do combatente que está assumindo o turno!
      const tState = getTabletopState();
      const activeChar = current.characterId ? tState.data?.characters?.[current.characterId] : null;
      if (activeChar && window.TabletopTacticsEngine) {
        window.TabletopTacticsEngine.resetPeTurnForChar(activeChar);
        window.TabletopTacticsEngine.resetTurnActionsForChar?.(activeChar);
        const activeTok = tState.canvasEngine?.tokens?.find(t => t.id === current.tokenId || t.character_id === current.characterId);
        if (activeTok) window.TabletopTacticsEngine.resetMovementForToken(activeTok);
        if (tState.activeDossierId === activeChar.id) {
          window.tabletopApp?.renderCrisPage1?.(activeChar);
        }
      }
      logToBattle('Mestre', 'chat-msg', `Turno: ${current.name}`, `É a vez de ${current.name} agir (Iniciativa ${current.initiative || '--'})`, '', false);
      centerCameraOnToken(current.tokenId, current.characterId);
    }

    broadcast({
      type: 'COMBAT_NEXT_TURN',
      activeIndex: nextIndex,
      round: nextRound
    });

    render();
    scrollActiveCardIntoView();
  }

  // -------------------------------------------------------------
  // ROLAGENS DE INICIATIVA
  // -------------------------------------------------------------

  function getParticipantInitiativeBonus(participant) {
    if (!participant) return 0;
    const state = getTabletopState();
    const char = participant.characterId ? state.data?.characters?.[participant.characterId] : null;
    if (!char) return Number(participant.initBonus || 0);
    if (Array.isArray(char.skills)) {
      const sk = char.skills.find(s => (s.name || '').toLowerCase() === 'iniciativa');
      if (sk) {
        return (parseInt(sk.bonus ?? sk.trainingDegree, 10) || 0) + (parseInt(sk.otherBonus, 10) || 0);
      }
    } else if (char.skills && typeof char.skills === 'object') {
      const val = char.skills.Iniciativa ?? char.skills.iniciativa;
      if (val !== undefined) return parseInt(val, 10) || 0;
    }
    return 0;
  }

  function computeOrdemInitiativeRoll(agiRaw, initSkillBonus) {
    const agi = Number.isFinite(Number(agiRaw)) ? parseInt(agiRaw, 10) : 1;
    const bonus = parseInt(initSkillBonus, 10) || 0;
    if (window.CrisEngine && typeof window.CrisEngine.rollAttribute === 'function') {
      const r = window.CrisEngine.rollAttribute(agi, bonus, 20);
      return {
        total: r.total,
        naturalDie: r.naturalDie,
        isCrit: r.isCritical,
        output: r.output,
        agi,
        bonus
      };
    }
    const count = agi > 0 ? agi : Math.abs(agi) + 2;
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(Math.floor(Math.random() * 20) + 1);
    const kept = agi > 0 ? Math.max(...rolls) : Math.min(...rolls);
    const total = kept + bonus;
    const bonusStr = bonus ? (bonus > 0 ? ` + ${bonus}` : ` - ${Math.abs(bonus)}`) : '';
    return {
      total,
      naturalDie: kept,
      isCrit: kept === 20,
      output: `[${rolls.join(', ')}]${bonusStr} = ${total}`,
      agi,
      bonus
    };
  }

  function rollInitiativeForParticipant(participant) {
    if (!participant) return;

    const agi = participant.agi !== undefined ? participant.agi : 1;
    const initBonus = getParticipantInitiativeBonus(participant);
    const res = computeOrdemInitiativeRoll(agi, initBonus);

    participant.initiative = res.total;
    participant.hasRolled = true;

    broadcast({
      type: 'COMBAT_INITIATIVE_ROLL',
      participantId: participant.id,
      initiative: res.total,
      author: participant.name,
      roll: res.naturalDie,
      agi: agi,
      isCrit: res.isCrit
    });

    logToBattle(
      participant.name,
      res.isCrit ? 'roll-crit' : 'roll-skill',
      'Iniciativa',
      `Rolou (${agi} AGI, +${initBonus} Iniciativa): ${res.output}${res.isCrit ? ' [20 NATURAL!]' : ''}`,
      String(res.total),
      res.isCrit
    );

    toast(`${participant.name}: Iniciativa ${res.total} (${res.output})`);

    sortCombatants();
    render();
  }

  function rollLocalPlayerInitiative() {
    const localCharId = getLocalCharacterId();
    if (!localCharId) {
      toast('Selecione seu agente para rolar iniciativa individual.');
      return;
    }

    let p = combatState.combatants.find(c =>
      c.characterId === localCharId || c.id === localCharId || c.tokenId === 'tok_' + localCharId
    );

    if (!p) {
      // Se não estiver na fila, adiciona
      const state = getTabletopState();
      const char = state.data?.characters?.[localCharId];
      if (char) {
        p = {
          id: 'tok_' + localCharId,
          tokenId: 'tok_' + localCharId,
          characterId: localCharId,
          name: char.name || 'Investigador',
          avatar: char.image || char.sheetPictureURL || 'assets/thumbnails/arthur_cervero.webp',
          isNPC: false,
          initiative: 0,
          hasRolled: false,
          agi: getCharacterAgi(char),
          hp: char.hp || 20,
          maxHp: char.max_hp || 20
        };
        combatState.combatants.push(p);
      }
    }

    if (p) {
      rollInitiativeForParticipant(p);
    }
  }

  function rollAllNpcsInitiative() {
    if (!isGM()) {
      toast('Apenas o Mestre pode rolar iniciativa para todos os NPCs.');
      return;
    }

    const npcs = combatState.combatants.filter(c => c.isNPC);
    if (npcs.length === 0) {
      toast('Nenhum NPC ou monstro na lista de combate.');
      return;
    }

    npcs.forEach(p => {
      const agi = p.agi !== undefined ? p.agi : 1;
      const initBonus = getParticipantInitiativeBonus(p);
      const res = computeOrdemInitiativeRoll(agi, initBonus);

      p.initiative = res.total;
      p.hasRolled = true;

      broadcast({
        type: 'COMBAT_INITIATIVE_ROLL',
        participantId: p.id,
        initiative: res.total,
        author: p.name,
        roll: res.naturalDie,
        agi: agi,
        isCrit: res.isCrit
      });

      logToBattle(
        p.name,
        res.isCrit ? 'roll-crit' : 'roll-skill',
        'Iniciativa (NPC)',
        `Rolou (${agi} AGI, +${initBonus} Iniciativa): ${res.output}`,
        String(res.total),
        res.isCrit
      );
    });

    toast(`🎲 Iniciativa rolada para ${npcs.length} NPCs/criaturas!`);
    sortCombatants();
    render();
  }

  // -------------------------------------------------------------
  // TRATAMENTO DE MENSAGENS WEBSOCKET
  // -------------------------------------------------------------
  function handleSocketMessage(msg) {
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'COMBAT_START': {
        combatState.isActive = true;
        combatState.round = Number(msg.round) || 1;
        combatState.activeIndex = Number(msg.activeIndex) || 0;
        if (Array.isArray(msg.combatants) && msg.combatants.length > 0) {
          combatState.combatants = msg.combatants;
        }
        sortCombatants();
        render();
        toast('⚔️ O Combate começou! Role sua Iniciativa!');
        break;
      }

      case 'COMBAT_END': {
        combatState.isActive = false;
        combatState.combatants = [];
        combatState.round = 1;
        combatState.activeIndex = 0;
        render();
        toast('🏁 O Combate foi finalizado.');
        break;
      }

      case 'COMBAT_NEXT_TURN': {
        combatState.activeIndex = Number(msg.activeIndex) || 0;
        combatState.round = Number(msg.round) || combatState.round;
        render();
        scrollActiveCardIntoView();

        const current = getCurrentCombatant();
        if (current) {
          const tState = getTabletopState();
          const activeChar = current.characterId ? tState.data?.characters?.[current.characterId] : null;
          if (activeChar && window.TabletopTacticsEngine) {
            window.TabletopTacticsEngine.resetPeTurnForChar(activeChar);
            if (tState.activeDossierId === activeChar.id) {
              window.tabletopApp?.renderCrisPage1?.(activeChar);
            }
          }
          const localCharId = getLocalCharacterId();
          if (localCharId && (current.characterId === localCharId || current.id === localCharId)) {
            toast('⚔️ É O SEU TURNO! Seu Limite de PE por Turno foi renovado!');
          }
        }
        break;
      }

      case 'COMBAT_INITIATIVE_ROLL': {
        const p = combatState.combatants.find(c =>
          c.id === msg.participantId ||
          c.characterId === msg.participantId ||
          c.tokenId === msg.participantId
        );
        if (p) {
          p.initiative = Number(msg.initiative) || 0;
          p.hasRolled = true;
          sortCombatants();
          render();
        }
        break;
      }

      case 'REQUEST_COMBAT_STATE': {
        if (isGM() && combatState.isActive) {
          broadcast({
            type: 'COMBAT_START',
            round: combatState.round,
            combatants: combatState.combatants,
            activeIndex: combatState.activeIndex
          });
        }
        break;
      }
    }
  }

  // -------------------------------------------------------------
  // RENDERIZAÇÃO DA INTERFACE (DOM)
  // -------------------------------------------------------------

  function scrollActiveCardIntoView() {
    setTimeout(() => {
      if (!dom.queueContainer) return;
      const activeCard = dom.queueContainer.querySelector('.ct-card.active-turn');
      if (activeCard) {
        activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 50);
  }

  function render() {
    if (!dom.dock) return;

    const gm = isGM();
    const canPassTurn = gm || isLocalCombatantTurn();
    const active = combatState.isActive;
    const current = getCurrentCombatant();

    // 1. Classes do Dock
    dom.dock.classList.toggle('ct-inactive', !active);
    dom.dock.classList.toggle('ct-collapsed', Boolean(combatState.isCollapsed));
    dom.dock.style.display = active ? 'flex' : 'none';

    // Atualiza botão no HUD
    const hudBtn = document.getElementById('btn-hud-combat-tracker');
    if (hudBtn) {
      if (active) {
        hudBtn.classList.add('is-active-combat');
        hudBtn.innerHTML = `⚔️ Combate (R${combatState.round})`;
      } else {
        hudBtn.classList.remove('is-active-combat');
        hudBtn.innerHTML = `⚔️ Combate`;
      }
    }

    // 2. Contador de Rodada e Status
    if (dom.roundLabel) {
      dom.roundLabel.textContent = `RODADA ${combatState.round}`;
    }
    if (dom.statusTag) {
      dom.statusTag.textContent = active ? 'COMBATE ATIVO' : 'FORA DE COMBATE';
    }

    // 3. Pré-visualização quando recolhido
    if (dom.turnInfoPreview) {
      if (active && current) {
        dom.turnInfoPreview.innerHTML = `Vez de: <strong>${escapeHtml(current.name)}</strong> (Inic: ${current.initiative || '--'})`;
      } else {
        dom.turnInfoPreview.textContent = active ? 'Aguardando combatentes...' : 'Combate inativo';
      }
    }

    // 4. Botão Alternar Combate (Iniciar/Encerrar)
    if (dom.btnToggleCombat) {
      if (gm) {
        dom.btnToggleCombat.style.display = 'inline-flex';
        if (active) {
          dom.btnToggleCombat.className = 'ct-btn ct-btn-end';
          dom.btnToggleCombat.innerHTML = '🏁 Encerrar';
          dom.btnToggleCombat.title = 'Mestre: Encerrar Combate Atual';
        } else {
          dom.btnToggleCombat.className = 'ct-btn ct-btn-start';
          dom.btnToggleCombat.innerHTML = '⚔️ Iniciar Combate';
          dom.btnToggleCombat.title = 'Mestre: Iniciar Combate com Tokens do Mapa';
        }
      } else {
        dom.btnToggleCombat.style.display = 'none';
      }
    }

    // 5. Botão Rolar Iniciativa (Jogador)
    if (dom.btnRollInit) {
      if (active) {
        dom.btnRollInit.style.display = 'inline-flex';
        if (gm) {
          dom.btnRollInit.innerHTML = '🎲 Rolar (Sel)';
          dom.btnRollInit.title = 'Rolar Iniciativa para token selecionado';
        } else {
          dom.btnRollInit.innerHTML = '🎲 Rolar Iniciativa';
          dom.btnRollInit.title = 'Rolar 1d20 + AGI do seu Investigador';
        }
      } else {
        dom.btnRollInit.style.display = 'none';
      }
    }

    // 6. Botão Rolar Todos NPCs (Mestre)
    if (dom.btnRollNpcs) {
      dom.btnRollNpcs.style.display = (gm && active) ? 'inline-flex' : 'none';
    }

    // 7. Botão Próximo Turno
    if (dom.btnNextTurn) {
      dom.btnNextTurn.style.display = (active && canPassTurn) ? 'inline-flex' : 'none';
    }

    // 8. Ícone do Botão de Recolher / Expandir
    if (dom.btnCollapseToggle) {
      dom.btnCollapseToggle.innerHTML = `
        <span class="ct-collapse-icon">${combatState.isCollapsed ? '▼' : '▲'}</span>
      `;
      dom.btnCollapseToggle.title = combatState.isCollapsed ? 'Expandir Fila de Combate' : 'Recolher Fila de Combate';
    }

    // 9. Fila de Combatentes
    if (dom.queueList) {
      dom.queueList.innerHTML = '';

      if (!active || combatState.combatants.length === 0) {
        const emptyNotice = document.createElement('div');
        emptyNotice.className = 'ct-empty-notice';
        emptyNotice.textContent = active
          ? 'Nenhum combatente ativo na mesa.'
          : (gm ? 'Clique em "⚔️ Iniciar Combate" para puxar os tokens do mapa.' : 'Aguardando o Mestre iniciar o combate...');
        dom.queueList.appendChild(emptyNotice);
        return;
      }

      combatState.combatants.forEach((c, index) => {
        const isCurrentTurn = (index === combatState.activeIndex);
        const card = createCombatantCard(c, index, isCurrentTurn);
        dom.queueList.appendChild(card);
      });
    }
  }

  function createCombatantCard(c, index, isCurrentTurn) {
    const card = document.createElement('div');
    card.className = `ct-card ${isCurrentTurn ? 'active-turn' : ''} ${c.isNPC ? 'is-npc' : 'is-player'}`;
    card.setAttribute('data-id', c.id);

    // Tag 'TURNO ATUAL'
    const turnBadge = document.createElement('span');
    turnBadge.className = 'ct-turn-badge';
    turnBadge.textContent = 'TURNO ATUAL';
    card.appendChild(turnBadge);

    // Avatar Wrap com Foto Circular
    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'ct-avatar-wrap';

    const img = document.createElement('img');
    img.className = 'ct-avatar-img';
    img.src = c.avatar || 'assets/thumbnails/arthur_cervero.webp';
    img.alt = c.name;
    img.onerror = () => {
      img.src = 'assets/thumbnails/arthur_cervero.webp';
    };
    avatarWrap.appendChild(img);

    // Pill de Iniciativa
    const initPill = document.createElement('span');
    initPill.className = `ct-init-pill ${c.hasRolled ? '' : 'unrolled'}`;
    initPill.textContent = c.hasRolled ? `🎲 ${c.initiative}` : '🎲 --';
    initPill.title = c.hasRolled
      ? `Iniciativa: ${c.initiative} (Clique para re-rolar)`
      : 'Iniciativa não rolada (Clique para rolar)';

    initPill.addEventListener('click', (e) => {
      e.stopPropagation();
      rollInitiativeForParticipant(c);
    });

    avatarWrap.appendChild(initPill);
    card.appendChild(avatarWrap);

    // Informações (Nome, Tipo e HP)
    const info = document.createElement('div');
    info.className = 'ct-card-info';

    const nameEl = document.createElement('span');
    nameEl.className = 'ct-card-name';
    nameEl.textContent = c.name;
    nameEl.title = c.name;
    info.appendChild(nameEl);

    const subEl = document.createElement('div');
    subEl.className = 'ct-card-sub';
    subEl.textContent = c.categoryLabel || (c.isNPC ? 'Ameaça' : 'Investigador');
    info.appendChild(subEl);

    // Barra de PV (se houver dados)
    if (typeof c.hp === 'number' && typeof c.maxHp === 'number' && c.maxHp > 0) {
      const hpBar = document.createElement('div');
      hpBar.className = 'ct-hp-bar';
      const pct = Math.max(0, Math.min(100, Math.round((c.hp / c.maxHp) * 100)));
      const hpFill = document.createElement('div');
      hpFill.className = 'ct-hp-fill' + (pct <= 25 ? ' danger' : (pct <= 50 ? ' warn' : ''));
      hpFill.style.width = `${pct}%`;
      hpBar.appendChild(hpFill);
      info.appendChild(hpBar);
    }

    card.appendChild(info);

    // Clique no Card: Centraliza a Câmera no Token do Canvas
    card.addEventListener('click', () => {
      centerCameraOnToken(c.tokenId, c.characterId);
    });

    return card;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // -------------------------------------------------------------
  // INICIALIZAÇÃO DA INTERFACE NO DOM
  // -------------------------------------------------------------

  function buildCombatTrackerHtml() {
    const dock = document.createElement('div');
    dock.id = 'combat-tracker-dock';
    dock.className = 'combat-tracker-dock ct-inactive';

    dock.innerHTML = `
      <div class="ct-header-bar">
        <div class="ct-round-badge-group">
          <span class="ct-swords-icon">⚔️</span>
          <span class="ct-round-label" id="ct-round-label">RODADA 1</span>
          <span class="ct-status-tag" id="ct-status-tag">FORA DE COMBATE</span>
        </div>

        <div class="ct-turn-info-preview" id="ct-turn-info-preview">
          Combate inativo
        </div>

        <div class="ct-controls-group">
          <button id="ct-btn-roll-init" class="ct-btn ct-btn-dice" style="display: none;">
            🎲 Rolar Iniciativa
          </button>
          
          <button id="ct-btn-roll-npcs" class="ct-btn ct-btn-npcs" style="display: none;">
            🎲 Rolar NPCs
          </button>

          <button id="ct-btn-next-turn" class="ct-btn ct-btn-next" style="display: none;">
            ⏭️ Próximo Turno
          </button>

          <button id="ct-btn-toggle-combat" class="ct-btn ct-btn-start" style="display: none;">
            ⚔️ Iniciar Combate
          </button>

          <button id="ct-btn-collapse-toggle" class="ct-btn-icon" title="Recolher / Expandir">
            ▲
          </button>
        </div>
      </div>

      <div class="ct-queue-container" id="ct-queue-container">
        <div class="ct-queue-list" id="ct-queue-list"></div>
      </div>
    `;

    return dock;
  }

  function initElements() {
    const existing = document.getElementById('combat-tracker-dock');
    if (existing) {
      existing.remove();
    }

    // Procura o melhor container (viewport do mapa)
    const container = document.getElementById('viewport-container') ||
      document.querySelector('.map-container') ||
      document.querySelector('.tabletop-viewport') ||
      document.body;

    const dock = buildCombatTrackerHtml();
    container.appendChild(dock);

    // Injeta botão na barra flutuante do mapa (HUD)
    const hudBar = document.querySelector('.map-floating-hud');
    if (hudBar && !document.getElementById('btn-hud-combat-tracker')) {
      const btnCombat = document.createElement('button');
      btnCombat.id = 'btn-hud-combat-tracker';
      btnCombat.className = 'btn-hud-icon gm-only';
      btnCombat.type = 'button';
      btnCombat.title = 'Controle de Combate & Iniciativa (Mestre)';
      btnCombat.innerHTML = '⚔️ Combate';
      btnCombat.addEventListener('click', () => {
        if (!combatState.isActive) {
          startCombat();
        } else {
          toggleCollapse();
        }
      });
      const diceBtn = document.getElementById('btn-quick-dice') || document.getElementById('btn-hud-ambient-audio');
      if (diceBtn && diceBtn.parentNode === hudBar) {
        hudBar.insertBefore(btnCombat, diceBtn);
      } else {
        hudBar.appendChild(btnCombat);
      }
    }

    dom.dock = dock;
    dom.roundLabel = dock.querySelector('#ct-round-label');
    dom.statusTag = dock.querySelector('#ct-status-tag');
    dom.turnInfoPreview = dock.querySelector('#ct-turn-info-preview');
    dom.queueContainer = dock.querySelector('#ct-queue-container');
    dom.queueList = dock.querySelector('#ct-queue-list');
    dom.btnRollInit = dock.querySelector('#ct-btn-roll-init');
    dom.btnRollNpcs = dock.querySelector('#ct-btn-roll-npcs');
    dom.btnNextTurn = dock.querySelector('#ct-btn-next-turn');
    dom.btnToggleCombat = dock.querySelector('#ct-btn-toggle-combat');
    dom.btnCollapseToggle = dock.querySelector('#ct-btn-collapse-toggle');

    // Eventos dos botões
    dom.btnToggleCombat.addEventListener('click', () => {
      if (combatState.isActive) {
        endCombat();
      } else {
        startCombat();
      }
    });

    dom.btnRollInit.addEventListener('click', () => {
      if (isGM()) {
        const state = getTabletopState();
        const selTok = state.canvasEngine?.selectedToken;
        if (selTok) {
          const p = combatState.combatants.find(c => c.tokenId === selTok.id || c.characterId === selTok.character_id);
          if (p) {
            rollInitiativeForParticipant(p);
            return;
          }
        }
        rollAllNpcsInitiative();
      } else {
        rollLocalPlayerInitiative();
      }
    });

    dom.btnRollNpcs.addEventListener('click', () => {
      rollAllNpcsInitiative();
    });

    dom.btnNextTurn.addEventListener('click', () => {
      nextTurn();
    });

    dom.btnCollapseToggle.addEventListener('click', () => {
      combatState.isCollapsed = !combatState.isCollapsed;
      render();
    });

    // Clicar na pré-visualização quando recolhido expande o dock
    if (dom.turnInfoPreview) {
      dom.turnInfoPreview.style.cursor = 'pointer';
      dom.turnInfoPreview.addEventListener('click', () => {
        combatState.isCollapsed = false;
        render();
      });
    }

    const roundGroup = dock.querySelector('.ct-round-badge-group');
    if (roundGroup) {
      roundGroup.style.cursor = 'pointer';
      roundGroup.title = 'Clique para recolher ou expandir a fila de combate';
      roundGroup.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        combatState.isCollapsed = !combatState.isCollapsed;
        render();
      });
    }
  }

  function init() {
    initElements();

    // Registra listener no websocket unificado do tabletop
    if (typeof window.registerTabletopMessageHandler === 'function') {
      window.registerTabletopMessageHandler(handleSocketMessage);
    } else {
      window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
      window.TabletopMessageHandlers.push(handleSocketMessage);
    }

    // Solicita estado do combate caso entre no meio de uma partida
    broadcast({ type: 'REQUEST_COMBAT_STATE' });

    // Observa mudanças de papel (GM vs Jogador)
    const roleObserver = new MutationObserver(() => {
      render();
    });
    roleObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    render();
  }

  // API GLOBAL EXPOSTA
  window.CombatTracker = {
    get state() { return combatState; },
    getState() { return combatState; },
    startCombat,
    endCombat,
    nextTurn,
    sortCombatants,
    rollInitiativeForParticipant,
    rollLocalPlayerInitiative,
    rollAllNpcsInitiative,
    centerCameraOnToken,
    render,
    init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
