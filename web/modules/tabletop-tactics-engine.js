/**
 * ============================================================================
 * TABLETOP TACTICS ENGINE — ETAPA 6 (FUNÇÕES NEED TO HAVE DE MESA)
 * Ordo Realitas VTT (Ordem Paranormal v1.3 & Sobrevivendo ao Horror v1.3)
 *
 * Implementa 5 subsistemas essenciais de mesa:
 * 1. Régua Oficial de Alcances (Adjacente/Curto/Médio/Longo/Extremo) + AoE
 *    (Esfera e Cone) com detecção automática de tokens na área.
 * 2. Presença Perturbadora em 1 Clique (Vontade DT X • Yd6 mental, metade no
 *    sucesso, imunidade automática por NEX e conversão automática para PD).
 * 3. Ataque vs. Defesa + Reações Especiais (1 por rodada: Esquiva +Reflexos,
 *    Bloqueio RD Fortitude, Contra-Ataque se errar e treinado em Luta).
 * 4. Painel de Cena de Interlúdio Oficial (2 ações por agente: Alimentar-se,
 *    Dormir Precário/Normal/Confortável/Luxuoso, Exercitar-se, Ler,
 *    Manutenção e Relaxar — respeitando regras de PD do SaH p. 104).
 * 5. Rastreador de Limite de PE por Turno (peTurn) integrado às habilidades,
 *    rituais e troca de turno no CombatTracker.
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.TabletopTacticsEngine = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getCrisEngine() {
    if (root && root.CrisEngine) return root.CrisEngine;
    if (typeof require === 'function') {
      try { return require('../cris-engine.js'); } catch (_) {}
    }
    return null;
  }

  function getTokenConditions() {
    if (root && root.TokenConditionsModule) return root.TokenConditionsModule;
    if (typeof require === 'function') {
      try { return require('./token-conditions.js'); } catch (_) {}
    }
    return null;
  }

  function getSahEngine() {
    if (root && root.SahSubsystemsEngine) return root.SahSubsystemsEngine;
    if (typeof require === 'function') {
      try { return require('./sah-subsystems-engine.js'); } catch (_) {}
    }
    return null;
  }

  function rollDiceFormula(formula) {
    const clean = String(formula || '1d6').trim();
    if (/^\d+$/.test(clean)) {
      const flat = parseInt(clean, 10) || 0;
      return { total: flat, rolls: [flat], formula: clean };
    }
    const m = clean.match(/(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/i);
    if (!m) return { total: 1, rolls: [1], formula: clean };
    const count = Math.max(1, parseInt(m[1], 10));
    const sides = Math.max(1, parseInt(m[2], 10));
    const sign = m[3] === '-' ? -1 : 1;
    const bonus = m[4] ? sign * parseInt(m[4], 10) : 0;
    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const r = sides === 1 ? 1 : (Math.floor(Math.random() * sides) + 1);
      rolls.push(r);
      sum += r;
    }
    return { total: Math.max(0, sum + bonus), rolls, bonus, formula: clean };
  }

  function getSkillInfo(char, skillName) {
    const target = String(skillName || '').toLowerCase();
    const list = Array.isArray(char?.skills) ? char.skills : [];
    const found = list.find(s => String(s?.name || '').toLowerCase() === target);
    if (!found) return { trained: false, bonus: 0, trainingDegree: 0 };
    const deg = parseInt(found.trainingDegree ?? found.bonus ?? 0, 10) || 0;
    const other = parseInt(found.otherBonus ?? 0, 10) || 0;
    return {
      trained: deg >= 5,
      trainingDegree: deg,
      bonus: deg + other
    };
  }

  function getCharNexNumber(char) {
    if (!char) return 5;
    if (char.useExperienceLevel && char.exposureNex !== undefined) {
      return parseInt(char.exposureNex, 10) || 0;
    }
    const raw = String(char.nex || '5%');
    if (/est[aá]gio/i.test(raw)) return 0;
    const n = parseInt(raw.replace(/\D+/g, ''), 10);
    return isNaN(n) ? 5 : n;
  }

  function getCharPeTurnLimit(char) {
    if (!char) return 1;
    const cls = String(char.class || char.className || '');
    if (cls === 'Sobrevivente') return 1;
    const explicit = parseInt(char.peTurn ?? char.pe_per_turn, 10);
    if (!isNaN(explicit) && explicit >= 1) return explicit;
    const nex = getCharNexNumber(char);
    return Math.max(1, Math.floor(nex / 5));
  }

  // ==========================================================================
  // 1. RÉGUA OFICIAL DE ALCANCES & TEMPLATES DE ÁREA (Livro 1.3 p. 84)
  // ==========================================================================
  const ORDEM_RANGE_BANDS = [
    { id: 'adjacente', label: 'Adjacente', maxMeters: 1.5, maxSquares: 1, color: '#22c55e' },
    { id: 'curto', label: 'Curto', maxMeters: 9, maxSquares: 6, color: '#22d3ee' },
    { id: 'medio', label: 'Médio', maxMeters: 18, maxSquares: 12, color: '#f5c451' },
    { id: 'longo', label: 'Longo', maxMeters: 36, maxSquares: 24, color: '#fb923c' },
    { id: 'extremo', label: 'Extremo', maxMeters: 90, maxSquares: 60, color: '#f87171' }
  ];

  function classifyOrdemRange(distPx, gridSize = 60) {
    const g = Math.max(10, Number(gridSize) || 60);
    const squares = Math.round((distPx / g) * 10) / 10;
    const wholeSquares = Math.max(0, Math.round(distPx / g));
    const meters = Math.round(wholeSquares * 1.5 * 10) / 10;

    let band = { id: 'fora', label: 'Fora de Alcance (>90m)', maxMeters: Infinity, maxSquares: Infinity, color: '#94a3b8' };
    for (const b of ORDEM_RANGE_BANDS) {
      if (meters <= b.maxMeters) {
        band = b;
        break;
      }
    }
    return {
      distPx: Math.round(distPx),
      squares: wholeSquares,
      exactSquares: squares,
      meters,
      bandId: band.id,
      bandLabel: band.label,
      color: band.color,
      pillText: `${meters.toFixed(1).replace('.0', '')}m (${wholeSquares}q) • ${band.label}`
    };
  }

  /**
   * Identifica quais tokens estão dentro de um template AoE ('circle' ou 'cone').
   */
  function getTokensInAoE(tokens, template, gridSize = 60) {
    if (!Array.isArray(tokens) || !template) return [];
    const g = Math.max(10, Number(gridSize) || 60);
    const radiusPx = ((Number(template.radiusMeters) || 6) / 1.5) * g;

    return tokens.filter(tok => {
      if (!tok) return false;
      const dx = tok.x - template.x;
      const dy = tok.y - template.y;
      const dist = Math.hypot(dx, dy);
      const tokRadius = (tok.size || g) * 0.4;

      if (template.type === 'circle') {
        return dist <= (radiusPx + tokRadius);
      }

      if (template.type === 'cone') {
        if (dist > radiusPx + tokRadius) return false;
        if (dist < 4) return true;
        const coneAngle = Math.atan2(template.endY - template.y, template.endX - template.x);
        const tokAngle = Math.atan2(dy, dx);
        let diff = tokAngle - coneAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        // Cone padrão 60 graus (meio-ângulo ~30 graus = PI/6)
        const halfSpread = (template.spreadRad || (Math.PI / 3)) / 2;
        return Math.abs(diff) <= halfSpread + 0.08;
      }
      return false;
    });
  }

  // ==========================================================================
  // 2. PRESENÇA PERTURBADORA EM 1 CLIQUE (Livro 1.3 p. 180 + SaH p. 104)
  // ==========================================================================
  function parseDisturbingPresence(threat) {
    const dp = threat?.disturbingPresence;
    if (!dp) return null;
    if (typeof dp === 'object') {
      return {
        dt: parseInt(dp.dt, 10) || 20,
        damage: String(dp.damage || dp.dmg || '2d6').trim(),
        immunityNex: dp.immunityNex !== undefined ? parseInt(dp.immunityNex, 10) : 99,
        threatName: threat.name || 'Criatura Paranormal'
      };
    }
    const str = String(dp);
    const dtM = str.match(/DT\s*(\d+)/i);
    const dmgM = str.match(/(\d+d\d+(?:\s*[+-]\s*\d+)?)/i);
    const nexM = str.match(/NEX\s*(\d+)%/i);
    return {
      dt: dtM ? parseInt(dtM[1], 10) : 20,
      damage: dmgM ? dmgM[1] : '2d6',
      immunityNex: nexM ? parseInt(nexM[1], 10) : 99,
      threatName: threat.name || 'Criatura Paranormal'
    };
  }

  function resolveDisturbingPresenceForAgent(agent, dpConfig, options = {}) {
    if (!agent || !dpConfig) return null;
    const agentNex = getCharNexNumber(agent);
    const immunityNex = parseInt(dpConfig.immunityNex, 10);
    if (!isNaN(immunityNex) && immunityNex > 0 && agentNex >= immunityNex) {
      return {
        agentId: agent.id,
        agentName: agent.name,
        immune: true,
        agentNex,
        immunityNex,
        passed: true,
        finalDamage: 0,
        pool: agent.isPdOn ? 'PD' : 'SAN',
        summary: `🛡️ Imune por NEX (${agentNex}% ≥ ${immunityNex}%)`
      };
    }

    const ce = getCrisEngine();
    const sah = getSahEngine();
    const willRoll = options.forcedWillTotal !== undefined
      ? { total: options.forcedWillTotal, output: String(options.forcedWillTotal) }
      : (ce ? ce.rollSkill(agent, 'Vontade', 0) : { total: Math.floor(Math.random() * 20) + 1, output: '1d20' });

    const passed = willRoll.total >= dpConfig.dt;
    const effectiveFormula = (agent.isPdOn && sah)
      ? sah.convertMentalDamageFormulaToPd(dpConfig.damage, 'creature')
      : dpConfig.damage;

    const dmgRoll = options.forcedDamageTotal !== undefined
      ? { total: options.forcedDamageTotal, rolls: [options.forcedDamageTotal], formula: effectiveFormula }
      : rollDiceFormula(effectiveFormula);

    const rawDamage = dmgRoll.total;
    const finalDamage = passed ? Math.floor(rawDamage / 2) : rawDamage;
    const pool = agent.isPdOn ? 'PD' : 'SAN';

    let reachedZero = false;
    let fearEffect = null;

    if (finalDamage > 0) {
      if (agent.isPdOn) {
        const curPd = Number(agent.currentPd ?? agent.pd ?? agent.maxPd ?? 0);
        agent.currentPd = Math.max(0, curPd - finalDamage);
        agent.pd = agent.currentPd;
        reachedZero = agent.currentPd === 0;
      } else {
        const curSan = Number(agent.currentSan ?? agent.san ?? agent.maxSan ?? 0);
        agent.currentSan = Math.max(0, curSan - finalDamage);
        agent.san = agent.currentSan;
        reachedZero = agent.currentSan === 0;
      }
      if (reachedZero && sah && sah.isSahActive(agent)) {
        fearEffect = sah.rollFearEffect2d10(agent);
      }
    }

    return {
      agentId: agent.id,
      agentName: agent.name,
      immune: false,
      dt: dpConfig.dt,
      willRoll,
      passed,
      effectiveFormula,
      rawDamage,
      finalDamage,
      pool,
      reachedZero,
      fearEffect,
      summary: `${passed ? '✓ Passou (½ dano)' : '✕ Falhou'} • Vontade ${willRoll.total} vs DT ${dpConfig.dt} → -${finalDamage} ${pool}`
    };
  }

  // ==========================================================================
  // 3. ATAQUE VS. DEFESA + REAÇÕES ESPECIAIS (1 POR RODADA — Livro 1.3 p. 88)
  // ==========================================================================
  const tacticsState = {
    currentRound: 1,
    targetedTokenId: null,
    targetedCharId: null
  };

  function getCurrentRound() {
    if (isBrowser && window.CombatTracker) {
      const st = window.CombatTracker.state
        || (typeof window.CombatTracker.getState === 'function' ? window.CombatTracker.getState() : null);
      if (st && st.isActive && st.round) return Number(st.round) || 1;
    }
    return tacticsState.currentRound;
  }

  function hasUsedReactionThisRound(char) {
    if (!char) return false;
    return char._reactionUsedRound === getCurrentRound();
  }

  function markReactionUsed(char) {
    if (!char) return;
    char._reactionUsedRound = getCurrentRound();
  }

  function resetAllReactions(charactersMap) {
    tacticsState.currentRound += 1;
    if (!charactersMap) return;
    Object.values(charactersMap).forEach(ch => {
      if (ch) delete ch._reactionUsedRound;
    });
  }

  function evaluateAttackVsTarget(attacker, target, attackTotal, damageTotal, critOrOptions = false) {
    if (!target) return null;
    const tc = getTokenConditions();
    const condMods = tc ? tc.getModifiersForCharacter(target) : { autoFailReflexos: false, cannotAct: false, speedMode: 'normal' };

    const opts = (critOrOptions && typeof critOrOptions === 'object')
      ? critOrOptions
      : { isCrit: Boolean(critOrOptions), isNatural20: false, isFumble: false };
    const isCrit = Boolean(opts.isCrit);
    const isNatural20 = Boolean(opts.isNatural20);
    const isFumble = Boolean(opts.isFumble);

    const passiveDefense = Number(target.defense) || 10;
    const refl = getSkillInfo(target, 'Reflexos');
    const fort = getSkillInfo(target, 'Fortitude');
    const luta = getSkillInfo(target, 'Luta');

    // Regra Oficial Livro 1.3 p. 86/88: apenas 20 natural é sucesso automático; 1 natural é falha automática;
    // ameaça crítica (ex: 18–19) só acerta se o total igualar ou superar a Defesa!
    // Criaturas/Ameaças NÃO possuem Reações Especiais de Agente (Esquiva/Bloqueio/Contra-Ataque).
    const isAgentTarget = target.category === 'player'
      || (!target.category && !target.vd && !target.is_boss && !/criatura|amea[cç]a|monstro|rel[ií]quia/i.test(String(target.class || target.className || '')));
    const hitsPassive = isFumble ? false : (isNatural20 || (attackTotal >= passiveDefense));
    const alreadyReacted = hasUsedReactionThisRound(target);
    const canDodge = isAgentTarget && hitsPassive && !alreadyReacted && refl.trained && !condMods.autoFailReflexos && !condMods.cannotAct && condMods.speedMode !== '0m';
    const canBlock = isAgentTarget && hitsPassive && !alreadyReacted && fort.trained && !condMods.cannotAct;
    const canCounter = isAgentTarget && !hitsPassive && !alreadyReacted && luta.trained && !condMods.cannotAct;

    const dodgeDefense = passiveDefense + refl.bonus;
    const blockRd = fort.bonus;

    return {
      attackerName: attacker?.name || 'Atacante',
      targetId: target.id,
      targetName: target.name || 'Alvo',
      isAgentTarget,
      attackTotal,
      damageTotal: Math.max(0, Number(damageTotal) || 0),
      isCrit,
      isNatural20,
      isFumble,
      passiveDefense,
      hitsPassive,
      alreadyReacted,
      canDodge,
      dodgeBonus: refl.bonus,
      dodgeDefense,
      canBlock,
      blockRd,
      canCounter
    };
  }

  function applySpecialReaction(target, evalObj, reactionType = 'none') {
    if (!target || !evalObj) return null;
    const dmg = evalObj.damageTotal;

    if (reactionType === 'esquiva') {
      if (!evalObj.canDodge) return { error: 'Alvo não pode Esquivar (ataque já errou, sem treinamento em Reflexos, já usou reação ou impedido por condição).' };
      markReactionUsed(target);
      const stillHits = evalObj.isNatural20 || (!evalObj.isFumble && evalObj.attackTotal >= evalObj.dodgeDefense);
      const appliedDmg = stillHits ? dmg : 0;
      if (appliedDmg > 0) applyHpDamage(target, appliedDmg);
      return {
        reactionType: 'esquiva',
        hit: stillHits,
        finalDefense: evalObj.dodgeDefense,
        appliedDmg,
        summary: stillHits
          ? `💨 Esquivou (Def ${evalObj.dodgeDefense}), mas o golpe ainda acertou (${evalObj.attackTotal}) → -${appliedDmg} PV`
          : `💨 ESQUIVA PERFEITA! Defesa subiu para ${evalObj.dodgeDefense} contra ${evalObj.attackTotal} (0 dano!)`
      };
    }

    if (reactionType === 'bloqueio') {
      if (!evalObj.canBlock) return { error: 'Alvo não pode Bloquear (sem treinamento em Fortitude ou já usou reação).' };
      markReactionUsed(target);
      const reduced = Math.max(0, dmg - evalObj.blockRd);
      if (reduced > 0) applyHpDamage(target, reduced);
      return {
        reactionType: 'bloqueio',
        hit: true,
        rdApplied: evalObj.blockRd,
        appliedDmg: reduced,
        summary: `🛡️ BLOQUEIO! RD ${evalObj.blockRd} (Fortitude) reduziu ${dmg} → -${reduced} PV`
      };
    }

    if (reactionType === 'contra_ataque') {
      if (!evalObj.canCounter) return { error: 'Alvo não pode Contra-Atacar (sem treinamento em Luta ou já usou reação).' };
      if (evalObj.hitsPassive) return { error: 'Contra-Ataque só pode ser declarado quando o ataque inimigo ERRA a Defesa!' };
      markReactionUsed(target);
      return {
        reactionType: 'contra_ataque',
        hit: false,
        appliedDmg: 0,
        triggerCounter: true,
        summary: `⚔️ CONTRA-ATAQUE declarado por ${target.name} após o erro (${evalObj.attackTotal} vs Def ${evalObj.passiveDefense})!`
      };
    }

    // Sem reação: aceita resultado passivo
    const applied = evalObj.hitsPassive ? dmg : 0;
    if (applied > 0) applyHpDamage(target, applied);
    return {
      reactionType: 'none',
      hit: evalObj.hitsPassive,
      appliedDmg: applied,
      summary: evalObj.hitsPassive
        ? `🩸 Impacto direto (${evalObj.attackTotal} vs Def ${evalObj.passiveDefense}) → -${applied} PV`
        : `🛡️ Ataque errou a Defesa Passiva (${evalObj.attackTotal} vs Def ${evalObj.passiveDefense})`
    };
  }

  function applyHpDamage(char, amount) {
    const cur = Number(char.currentPv ?? char.hp ?? 0);
    const next = Math.max(0, cur - Math.max(0, amount));
    char.currentPv = next;
    char.hp = next;
    if (next === 0 && cur > 0) char.deathMode = true;
    return next;
  }

  // ==========================================================================
  // 4. PAINEL DE CENA DE INTERLÚDIO OFICIAL (Livro 1.3 p. 92–94 + SaH p. 104)
  // ==========================================================================
  const SLEEP_CONDITIONS = {
    precaria: { label: 'Precária (½× Limite PE)', mult: 0.5 },
    normal: { label: 'Normal (1× Limite PE)', mult: 1 },
    confortavel: { label: 'Confortável (2× Limite PE)', mult: 2 },
    luxuosa: { label: 'Luxuosa (3× Limite PE)', mult: 3 }
  };

  const MEAL_DISHES = {
    nutritivo: { label: 'Nutritivo (+1d6 PV)', stat: 'pv', formula: '1d6' },
    energetico: { label: 'Energético (+1d6 PE/PD)', stat: 'pe', formula: '1d6' },
    saboroso: { label: 'Saboroso (+1d6 SAN/PD)', stat: 'san', formula: '1d6' },
    favorito: { label: 'Prato Favorito (+2 SAN/PD)', stat: 'san', formula: '2' },
    reconstituinte: { label: 'Reconstituinte (+1 Degrau no Sono)', stat: 'sleep_boost', formula: '0' }
  };

  function getInterludeActionsLeft(char) {
    if (!char) return 0;
    if (char._interludeActionsLeft === undefined) char._interludeActionsLeft = 2;
    return char._interludeActionsLeft;
  }

  function resetInterludeScene(char) {
    if (!char) return;
    char._interludeActionsLeft = 2;
    char._interludeSleepBoost = false;
  }

  function performInterludeAction(char, actionType, options = {}) {
    if (!char) return null;
    const left = getInterludeActionsLeft(char);
    if (left <= 0) {
      return { success: false, error: `${char.name} já utilizou as 2 ações desta cena de Interlúdio! Clique em "Nova Cena de Interlúdio" para reiniciar.` };
    }

    const peTurn = getCharPeTurnLimit(char);
    const maxPv = Number(char.maxPv ?? char.max_hp ?? 20);
    const maxPe = Number(char.maxPe ?? char.max_pe ?? 10);
    const maxSan = Number(char.maxSan ?? char.max_san ?? 20);
    const maxPd = Number(char.maxPd ?? 10);
    let summary = '';

    if (actionType === 'dormir') {
      const order = ['precaria', 'normal', 'confortavel', 'luxuosa'];
      let idx = Math.max(0, order.indexOf(options.condition || 'normal'));
      if (char._interludeSleepBoost && idx < order.length - 1) {
        idx += 1;
        char._interludeSleepBoost = false;
      }
      const condObj = SLEEP_CONDITIONS[order[idx]];
      const recAmount = Math.max(1, Math.floor(peTurn * condObj.mult));

      const prevPv = Number(char.currentPv ?? char.hp ?? 0);
      char.currentPv = Math.min(maxPv, prevPv + recAmount);
      char.hp = char.currentPv;

      if (char.isPdOn) {
        // Regra Oficial SaH p. 104: Dormir recupera APENAS PV no modo PD!
        summary = `🛏️ Dormir (${condObj.label}): recuperou +${char.currentPv - prevPv} PV (no modo PD, use Relaxar para recuperar PD).`;
      } else {
        const prevPe = Number(char.currentPe ?? char.pe ?? 0);
        char.currentPe = Math.min(maxPe, prevPe + recAmount);
        char.pe = char.currentPe;
        summary = `🛏️ Dormir (${condObj.label}): recuperou +${char.currentPv - prevPv} PV e +${char.currentPe - prevPe} PE.`;
      }
    } else if (actionType === 'relaxar') {
      const allies = Math.max(0, parseInt(options.alliesCount, 10) || 0);
      const recAmount = peTurn + allies;
      if (char.isPdOn) {
        // Regra Oficial SaH p. 104: Relaxar recupera PD!
        const prevPd = Number(char.currentPd ?? char.pd ?? 0);
        char.currentPd = Math.min(maxPd, prevPd + recAmount);
        char.pd = char.currentPd;
        summary = `☕ Relaxar${allies ? ` (+${allies} aliado(s))` : ''}: recuperou +${char.currentPd - prevPd} PD!`;
      } else {
        const prevSan = Number(char.currentSan ?? char.san ?? 0);
        char.currentSan = Math.min(maxSan, prevSan + recAmount);
        char.san = char.currentSan;
        summary = `☕ Relaxar${allies ? ` (+${allies} aliado(s))` : ''}: recuperou +${char.currentSan - prevSan} SAN!`;
      }
    } else if (actionType === 'alimentar') {
      const dish = MEAL_DISHES[options.dish || 'nutritivo'] || MEAL_DISHES.nutritivo;
      if (dish.stat === 'sleep_boost') {
        char._interludeSleepBoost = true;
        summary = `🍲 Alimentar-se (${dish.label}): sua próxima ação Dormir nesta cena sobe 1 degrau de conforto!`;
      } else {
        const rolled = rollDiceFormula(dish.formula).total;
        if (dish.stat === 'pv') {
          const prev = Number(char.currentPv ?? char.hp ?? 0);
          char.currentPv = Math.min(maxPv, prev + rolled);
          char.hp = char.currentPv;
          summary = `🍲 Alimentar-se (${dish.label}): recuperou +${char.currentPv - prev} PV!`;
        } else if (char.isPdOn) {
          const prev = Number(char.currentPd ?? char.pd ?? 0);
          char.currentPd = Math.min(maxPd, prev + rolled);
          char.pd = char.currentPd;
          summary = `🍲 Alimentar-se (${dish.label}): recuperou +${char.currentPd - prev} PD!`;
        } else if (dish.stat === 'pe') {
          const prev = Number(char.currentPe ?? char.pe ?? 0);
          char.currentPe = Math.min(maxPe, prev + rolled);
          char.pe = char.currentPe;
          summary = `🍲 Alimentar-se (${dish.label}): recuperou +${char.currentPe - prev} PE!`;
        } else {
          const prev = Number(char.currentSan ?? char.san ?? 0);
          char.currentSan = Math.min(maxSan, prev + rolled);
          char.san = char.currentSan;
          summary = `🍲 Alimentar-se (${dish.label}): recuperou +${char.currentSan - prev} SAN!`;
        }
      }
    } else if (actionType === 'exercitar') {
      char._interludePhysicalBonus = (char._interludePhysicalBonus || 0) + 1;
      summary = `🏋️ Exercitar-se: ganhou +1d6 para gastar em um teste de AGI, FOR ou VIG até o fim da próxima cena!`;
    } else if (actionType === 'ler') {
      char._interludeMentalBonus = (char._interludeMentalBonus || 0) + 1;
      summary = `📚 Ler: ganhou +1d6 para gastar em um teste de INT ou PRE até o fim da próxima cena!`;
    } else if (actionType === 'manutencao') {
      summary = `🔧 Manutenção: equipamento reparado (ou avance 1 ação de Fabricação em Campo em Sobrevivendo ao Horror).`;
    }

    char._interludeActionsLeft = Math.max(0, left - 1);
    return {
      success: true,
      actionType,
      actionsLeft: char._interludeActionsLeft,
      summary
    };
  }

  // ==========================================================================
  // 5. RASTREADOR DE LIMITE DE PE POR TURNO (peTurn — Livro 1.3 p. 78)
  // ==========================================================================
  function getPeTurnStatus(char) {
    if (!char) return { spent: 0, limit: 1, remaining: 1, exceeded: false };
    const limit = getCharPeTurnLimit(char);
    const spent = Math.max(0, parseInt(char._peSpentThisTurn, 10) || 0);
    return {
      spent,
      limit,
      remaining: Math.max(0, limit - spent),
      exceeded: spent > limit
    };
  }

  function checkPeTurnBudget(char, incomingCost) {
    const cost = Math.max(0, parseInt(incomingCost, 10) || 0);
    const st = getPeTurnStatus(char);
    const wouldBe = st.spent + cost;
    return {
      cost,
      spent: st.spent,
      limit: st.limit,
      wouldBe,
      withinLimit: wouldBe <= st.limit,
      exceededBy: Math.max(0, wouldBe - st.limit)
    };
  }

  function recordPeTurnSpend(char, amount) {
    if (!char) return null;
    const cost = Math.max(0, parseInt(amount, 10) || 0);
    char._peSpentThisTurn = (parseInt(char._peSpentThisTurn, 10) || 0) + cost;
    return getPeTurnStatus(char);
  }

  function resetPeTurnForChar(char) {
    if (!char) return;
    char._peSpentThisTurn = 0;
  }

  function resetPeTurnAll(charactersMap) {
    if (!charactersMap) return;
    Object.values(charactersMap).forEach(ch => {
      if (ch) ch._peSpentThisTurn = 0;
    });
  }

  // ==========================================================================
  // 6. MODAIS INTERATIVOS STITCH (PRESENÇA PERTURBADORA, REAÇÃO, INTERLÚDIO)
  // ==========================================================================
  function syncCharUI(char) {
    if (!isBrowser || !char) return;
    if (typeof window.saveLocalChar === 'function') {
      try { window.saveLocalChar(char.id, char); } catch (_) {}
    }
    if (typeof window.broadcastCharUpdate === 'function') {
      try { window.broadcastCharUpdate(char.id, char); } catch (_) {}
    }
    if (window.tabletopApp && typeof window.tabletopApp.renderDossier === 'function' && window.state?.activeDossierId === char.id) {
      try { window.tabletopApp.renderDossier(char.id); } catch (_) {}
    }
    if (window.state?.canvasEngine) {
      const tok = window.state.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) {
        tok.hp = char.currentPv ?? char.hp;
        tok.san = char.currentSan ?? char.san;
        tok.pe = char.currentPe ?? char.pe;
      }
      window.state.canvasEngine.render();
    }
  }

  function openDisturbingPresenceModal(threatOrConfig, agentsList = null) {
    if (!isBrowser) return;
    const dp = threatOrConfig?.dt ? threatOrConfig : parseDisturbingPresence(threatOrConfig);
    if (!dp) {
      window.showToast?.('Esta ameaça não possui Presença Perturbadora configurada.', 'info');
      return;
    }

    const agents = Array.isArray(agentsList) && agentsList.length > 0
      ? agentsList
      : Object.values(window.state?.data?.characters || {}).filter(c =>
          c && (c.category === 'player' || (!c.category && !c.vd && !c.is_boss))
        );

    let backdrop = document.getElementById('ordo-dp-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-dp-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('is-open'); });
    }

    const resultsMap = {};

    function renderModal() {
      backdrop.innerHTML = `
        <div class="enigma-modal-card" style="width:min(680px, 95vw);" role="dialog" aria-modal="true">
          <div class="enigma-modal-header">
            <div>
              <div style="font-size:10px; letter-spacing:1.2px; color:#c084fc; text-transform:uppercase; font-weight:700;">
                C.R.I.S // TESTE DE PRESENÇA PERTURBADORA (LIVRO 1.3 p. 180)
              </div>
              <h3 style="margin:2px 0 0; font-family:Oswald,sans-serif; font-size:18px; color:#f8fafc;">
                😱 ${escapeHtml(dp.threatName)} — Vontade DT ${dp.dt} • ${escapeHtml(dp.damage)} Mental
              </h3>
            </div>
            <button type="button" class="enigma-modal-close" id="btn-close-dp">✕</button>
          </div>
          <div class="enigma-modal-body" style="padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
            <div class="sah-status-strip">
              Imunidade automática para agentes com <strong>NEX ≥ ${dp.immunityNex}%</strong>. Passar em Vontade reduz o dano mental pela metade.
            </div>
            <div style="display:flex; flex-direction:column; gap:7px;">
              ${agents.length === 0 ? '<div class="sah-empty">Nenhum agente cadastrado na operação.</div>' : agents.map(ag => {
                const res = resultsMap[ag.id];
                return `
                  <div class="sah-runner-row ${res ? (res.immune || res.passed ? 'status-won' : 'status-lost') : ''}">
                    <div class="sah-runner-info">
                      <strong>${escapeHtml(ag.name)}</strong>
                      <span class="sah-pill-gold">NEX ${getCharNexNumber(ag)}%</span>
                      <span class="sah-pill-cyan">${ag.isPdOn ? `PD ${ag.currentPd ?? 0}/${ag.maxPd ?? 1}` : `SAN ${ag.currentSan ?? ag.san ?? 0}/${ag.maxSan ?? ag.max_san ?? 1}`}</span>
                    </div>
                    <div>
                      ${res
                        ? `<span style="font-size:11.5px; color:#f8fafc;">${escapeHtml(res.summary)}</span>`
                        : `<button type="button" class="btn-sah-gold btn-dp-roll-one" data-ag-id="${escapeHtml(ag.id)}">🎲 Rolar Vontade</button>`
                      }
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="enigma-modal-footer">
            <button type="button" class="btn-sah-gold" id="btn-dp-roll-all">⚡ Rolar Todos os Agentes</button>
            <button type="button" class="btn-enigma-save" id="btn-done-dp">Concluir</button>
          </div>
        </div>
      `;

      backdrop.querySelector('#btn-close-dp')?.addEventListener('click', () => backdrop.classList.remove('is-open'));
      backdrop.querySelector('#btn-done-dp')?.addEventListener('click', () => backdrop.classList.remove('is-open'));

      const runOne = (ag) => {
        if (!ag || resultsMap[ag.id]) return;
        const res = resolveDisturbingPresenceForAgent(ag, dp);
        resultsMap[ag.id] = res;
        syncCharUI(ag);
        window.addBattleLogEntry?.(ag.name, 'roll-ritual', `😱 Presença Perturbadora (${dp.threatName})`, res.summary, res.immune ? 'IMUNE' : `-${res.finalDamage} ${res.pool}`, false);
      };

      backdrop.querySelectorAll('.btn-dp-roll-one').forEach(btn => {
        btn.addEventListener('click', () => {
          const ag = agents.find(a => a.id === btn.getAttribute('data-ag-id'));
          runOne(ag);
          renderModal();
        });
      });

      backdrop.querySelector('#btn-dp-roll-all')?.addEventListener('click', () => {
        agents.forEach(runOne);
        renderModal();
      });
    }

    renderModal();
    backdrop.classList.add('is-open');
  }

  function openDefenseReactionModal(attacker, target, attackTotal, damageTotal, critOrOptions = false, onCounterCallback = null) {
    if (!isBrowser || !target) return;
    const ev = evaluateAttackVsTarget(attacker, target, attackTotal, damageTotal, critOrOptions);
    if (!ev) return;

    let backdrop = document.getElementById('ordo-reaction-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-reaction-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('is-open'); });
    }

    backdrop.innerHTML = `
      <div class="enigma-modal-card" style="width:min(540px, 95vw);" role="dialog" aria-modal="true">
        <div class="enigma-modal-header">
          <div>
            <div style="font-size:10px; letter-spacing:1.2px; color:#f5c451; text-transform:uppercase; font-weight:700;">
              ATAQUE VS. DEFESA // REAÇÃO ESPECIAL (1 POR RODADA)
            </div>
            <h3 style="margin:2px 0 0; font-family:Oswald,sans-serif; font-size:18px; color:#f8fafc;">
              ⚔️ ${escapeHtml(ev.attackerName)} → 🎯 ${escapeHtml(ev.targetName)}
            </h3>
          </div>
          <button type="button" class="enigma-modal-close" id="btn-close-react">✕</button>
        </div>
        <div class="enigma-modal-body" style="padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
          <div class="sah-event-banner" style="border-color:${ev.hitsPassive ? '#f87171' : '#34d399'};">
            <div>Ataque: <strong>${ev.attackTotal}</strong>${ev.isCrit ? ' <strong style="color:#f5c451;">(CRÍTICO!)</strong>' : ''} vs Defesa Passiva: <strong>${ev.passiveDefense}</strong> →
              <strong style="color:${ev.hitsPassive ? '#fca5a5' : '#6ee7b7'};">${ev.hitsPassive ? `ACERTOU (${ev.damageTotal} de dano)` : 'ERROU A DEFESA PASSIVA!'}</strong>
            </div>
            ${ev.isAgentTarget && ev.alreadyReacted ? '<div style="font-size:11px; color:#fb923c; margin-top:4px;">⚠️ Este agente já gastou sua 1 Reação Especial nesta rodada!</div>' : ''}
            ${!ev.isAgentTarget ? '<div style="font-size:11px; color:#94a3b8; margin-top:4px;">Criaturas e ameaças não utilizam Reações Especiais de Agente (Esquiva/Bloqueio/Contra-Ataque).</div>' : ''}
          </div>
          ${ev.isAgentTarget ? `
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <button type="button" class="btn-sah-act" id="btn-react-dodge" ${ev.canDodge ? '' : 'disabled'}>
                💨 Esquivar (Def → ${ev.dodgeDefense})
              </button>
              <button type="button" class="btn-sah-act" id="btn-react-block" ${ev.canBlock ? '' : 'disabled'}>
                🛡️ Bloquear (RD ${ev.blockRd} → ${Math.max(0, ev.damageTotal - ev.blockRd)} dano)
              </button>
              <button type="button" class="btn-sah-gold" id="btn-react-counter" ${ev.canCounter && !ev.hitsPassive ? '' : 'disabled'}>
                ⚔️ Contra-Atacar (se errou)
              </button>
              <button type="button" class="btn-sah-danger" id="btn-react-none">
                ${ev.hitsPassive ? `🩸 Aceitar Dano (-${ev.damageTotal} PV)` : '✓ Encerrar (Sem Dano)'}
              </button>
            </div>
          ` : `
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" class="btn-sah-ghost" id="btn-cancel-react">Cancelar</button>
              <button type="button" class="${ev.hitsPassive ? 'btn-sah-danger' : 'btn-sah-gold'}" id="btn-react-none">
                ${ev.hitsPassive ? `🩸 Aplicar -${ev.damageTotal} PV em ${escapeHtml(ev.targetName)}` : '✓ Encerrar (Ataque Errou)'}
              </button>
            </div>
          `}
        </div>
      </div>
    `;

    const finish = (type) => {
      const res = applySpecialReaction(target, ev, type);
      if (res && !res.error) {
        syncCharUI(target);
        window.addBattleLogEntry?.(target.name, 'roll-attack', `🛡️ Resolução vs ${ev.attackerName}`, res.summary, res.appliedDmg > 0 ? `-${res.appliedDmg} PV` : '0 DANO', false);
        window.showToast?.(res.summary, res.appliedDmg > 0 ? 'warning' : 'success');
        backdrop.classList.remove('is-open');
        flushPendingAutoEndTurn();
        if (res.triggerCounter && typeof onCounterCallback === 'function') {
          onCounterCallback(target, attacker);
        }
      }
    };

    backdrop.querySelector('#btn-close-react')?.addEventListener('click', () => backdrop.classList.remove('is-open'));
    backdrop.querySelector('#btn-cancel-react')?.addEventListener('click', () => backdrop.classList.remove('is-open'));
    backdrop.querySelector('#btn-react-dodge')?.addEventListener('click', () => finish('esquiva'));
    backdrop.querySelector('#btn-react-block')?.addEventListener('click', () => finish('bloqueio'));
    backdrop.querySelector('#btn-react-counter')?.addEventListener('click', () => finish('contra_ataque'));
    backdrop.querySelector('#btn-react-none')?.addEventListener('click', () => finish('none'));
    backdrop.classList.add('is-open');
  }

  function openInterludeModal(charOverride = null) {
    if (!isBrowser) return;
    const char = charOverride
      || (window.state?.data?.characters?.[window.state?.activeDossierId])
      || window.state?.currentChar;
    if (!char) {
      window.showToast?.('Selecione um agente para abrir a Cena de Interlúdio.', 'warning');
      return;
    }

    let backdrop = document.getElementById('ordo-interlude-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-interlude-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('is-open'); });
    }

    function renderInterlude() {
      const left = getInterludeActionsLeft(char);
      const peTurn = getCharPeTurnLimit(char);
      const isSah = getSahEngine()?.isSahActive(char);

      backdrop.innerHTML = `
        <div class="enigma-modal-card" style="width:min(760px, 95vw);" role="dialog" aria-modal="true">
          <div class="enigma-modal-header">
            <div>
              <div style="font-size:10px; letter-spacing:1.2px; color:#f5c451; text-transform:uppercase; font-weight:700;">
                C.R.I.S // CENA DE INTERLÚDIO OFICIAL (LIVRO 1.3 p. 92–94)
              </div>
              <h3 style="margin:2px 0 0; font-family:Oswald,sans-serif; font-size:18px; color:#f8fafc;">
                ⛺ Interlúdio — ${escapeHtml(char.name)} (${left}/2 Ações Restantes • Limite ${peTurn})
              </h3>
            </div>
            <button type="button" class="enigma-modal-close" id="btn-close-interlude">✕</button>
          </div>
          <div class="enigma-modal-body" style="padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
            <div class="sah-status-strip" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span>
                🩸 PV: <strong>${char.currentPv ?? char.hp ?? 0}/${char.maxPv ?? char.max_hp ?? 1}</strong> •
                ${char.isPdOn
                  ? `💠 PD: <strong>${char.currentPd ?? 0}/${char.maxPd ?? 1}</strong>`
                  : `🧠 SAN: <strong>${char.currentSan ?? char.san ?? 0}/${char.maxSan ?? char.max_san ?? 1}</strong> • ⚡ PE: <strong>${char.currentPe ?? char.pe ?? 0}/${char.maxPe ?? char.max_pe ?? 1}</strong>`
                }
              </span>
              <button type="button" class="btn-sah-ghost" id="btn-reset-interlude">↺ Nova Cena de Interlúdio (2 Ações)</button>
            </div>

            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:9px;">
              <div class="sah-card">
                <strong>🛏️ Dormir (${char.isPdOn ? 'Apenas PV em PD' : 'Recupera PV & PE'})</strong>
                <select id="sel-int-sleep" class="sah-select">
                  ${Object.entries(SLEEP_CONDITIONS).map(([k, v]) => `<option value="${k}" ${k === 'normal' ? 'selected' : ''}>${v.label}</option>`).join('')}
                </select>
                <button type="button" class="btn-sah-gold" id="btn-int-sleep" ${left <= 0 ? 'disabled' : ''}>🛏️ Executar Dormir</button>
              </div>

              <div class="sah-card">
                <strong>🍲 Alimentar-se (Pratos Especiais)</strong>
                <select id="sel-int-meal" class="sah-select">
                  ${Object.entries(MEAL_DISHES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}
                </select>
                <button type="button" class="btn-sah-gold" id="btn-int-meal" ${left <= 0 ? 'disabled' : ''}>🍲 Executar Alimentar-se</button>
              </div>

              <div class="sah-card">
                <strong>☕ Relaxar (${char.isPdOn ? 'Recupera PD' : 'Recupera SAN'})</strong>
                <label style="font-size:11px; color:#cbd5e1;">Aliados relaxando junto (+1 cada):
                  <input type="number" id="in-int-allies" class="sah-num-in" min="0" max="8" value="0">
                </label>
                <button type="button" class="btn-sah-gold" id="btn-int-relax" ${left <= 0 ? 'disabled' : ''}>☕ Executar Relaxar</button>
              </div>

              <div class="sah-card">
                <strong>🎯 Preparo & Manutenção</strong>
                <div class="sah-inline-row">
                  <button type="button" class="btn-sah-act" id="btn-int-exercise" ${left <= 0 ? 'disabled' : ''}>🏋️ Exercitar (+1d6 Fís)</button>
                  <button type="button" class="btn-sah-act" id="btn-int-read" ${left <= 0 ? 'disabled' : ''}>📚 Ler (+1d6 Ment)</button>
                  <button type="button" class="btn-sah-act" id="btn-int-maint" ${left <= 0 ? 'disabled' : ''}>🔧 Manutenção</button>
                  ${isSah ? `<button type="button" class="btn-sah-emerald" id="btn-int-craft">🔨 Fabricar (SaH)</button>` : ''}
                </div>
              </div>
            </div>
          </div>
          <div class="enigma-modal-footer">
            <span style="font-size:11px; color:#94a3b8;">Cada agente realiza até 2 ações por cena de Interlúdio.</span>
            <button type="button" class="btn-enigma-save" id="btn-done-interlude">Concluir</button>
          </div>
        </div>
      `;

      const exec = (act, opts = {}) => {
        const res = performInterludeAction(char, act, opts);
        if (res && res.success) {
          syncCharUI(char);
          window.addBattleLogEntry?.(char.name, 'chat-msg', `⛺ Ação de Interlúdio`, res.summary, `${res.actionsLeft}/2`, false);
          window.showToast?.(res.summary, 'success');
          renderInterlude();
        } else if (res?.error) {
          window.showToast?.(res.error, 'warning');
        }
      };

      backdrop.querySelector('#btn-close-interlude')?.addEventListener('click', () => backdrop.classList.remove('is-open'));
      backdrop.querySelector('#btn-done-interlude')?.addEventListener('click', () => backdrop.classList.remove('is-open'));
      backdrop.querySelector('#btn-reset-interlude')?.addEventListener('click', () => { resetInterludeScene(char); renderInterlude(); });
      backdrop.querySelector('#btn-int-sleep')?.addEventListener('click', () => exec('dormir', { condition: backdrop.querySelector('#sel-int-sleep')?.value }));
      backdrop.querySelector('#btn-int-meal')?.addEventListener('click', () => exec('alimentar', { dish: backdrop.querySelector('#sel-int-meal')?.value }));
      backdrop.querySelector('#btn-int-relax')?.addEventListener('click', () => exec('relaxar', { alliesCount: backdrop.querySelector('#in-int-allies')?.value }));
      backdrop.querySelector('#btn-int-exercise')?.addEventListener('click', () => exec('exercitar'));
      backdrop.querySelector('#btn-int-read')?.addEventListener('click', () => exec('ler'));
      backdrop.querySelector('#btn-int-maint')?.addEventListener('click', () => exec('manutencao'));
      backdrop.querySelector('#btn-int-craft')?.addEventListener('click', () => {
        backdrop.classList.remove('is-open');
        getSahEngine()?.openSahModal(char, 'fabricacao');
      });
    }

    renderInterlude();
    backdrop.classList.add('is-open');
  }

  // ==========================================================================
  // 7. GRANADAS, EXPLOSIVOS & CONSUMÍVEIS TÁTICOS (LIVRO 1.3 p. 66 + SaH)
  // ==========================================================================
  function classifyUsableItem(item) {
    if (!item) return null;
    const id = String(item.id || '').toLowerCase();
    const nm = String(item.name || '').toLowerCase();
    const sub = String(item.subcategory || '').toLowerCase();

    if (sub === 'explosivo' || /granada|mina antipessoal|explosiv|dinamite|molotov/i.test(`${id} ${nm}`)) {
      if (/fragmenta/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: '8d6', damageType: 'Perfuração', saveSkill: 'Reflexos', dtAttr: 'AGI', halfOnPass: true, radiusMeters: 6, shape: 'circle' };
      }
      if (/incendi[aá]ria|molotov/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: '6d6', damageType: 'Fogo', saveSkill: 'Reflexos', dtAttr: 'AGI', halfOnPass: true, failCondition: 'em_chamas', radiusMeters: 6, shape: 'circle' };
      }
      if (/atordoamento/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: null, damageType: 'Atordoamento', saveSkill: 'Fortitude', dtAttr: 'AGI', failCondition: 'atordoado', passConditions: ['ofuscado', 'surdo'], radiusMeters: 6, shape: 'circle' };
      }
      if (/fuma[cç]a/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: null, damageType: 'Fumaça Espessa', saveSkill: null, dtAttr: 'AGI', autoCondition: 'cego', radiusMeters: 6, shape: 'circle' };
      }
      if (/son[ií]fero/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: null, damageType: 'Gás Sonífero', saveSkill: 'Fortitude', dtAttr: 'AGI', failCondition: 'inconsciente', passConditions: ['exausto'], radiusMeters: 6, shape: 'circle' };
      }
      if (/\bpem\b/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: '6d6', damageType: 'Energia (vs Criaturas de Energia / Eletrônicos)', saveSkill: 'Fortitude', dtAttr: 'AGI', halfOnPass: true, radiusMeters: 6, shape: 'circle' };
      }
      if (/mina/i.test(`${id} ${nm}`)) {
        return { kind: 'explosive', damage: '12d6', damageType: 'Perfuração', saveSkill: 'Reflexos', dtAttr: 'INT', halfOnPass: true, radiusMeters: 6, shape: 'cone' };
      }
      return { kind: 'explosive', damage: '6d6', damageType: 'Impacto', saveSkill: 'Reflexos', dtAttr: 'AGI', halfOnPass: true, radiusMeters: 6, shape: 'circle' };
    }

    if (/cicatrizante/i.test(`${id} ${nm}`)) {
      return { kind: 'heal', formula: '2d8+2', stat: 'pv', label: 'Cicatrizante (+2d8+2 PV)' };
    }
    return null;
  }

  function calcExplosiveDt(char, attrKey = 'AGI') {
    const peTurn = getCharPeTurnLimit(char);
    const attrs = char?.attributes || {};
    const val = Number(
      attrKey === 'INT'
        ? (attrs.INT ?? attrs.int ?? 1)
        : (attrs.AGI ?? attrs.agi ?? attrs.dex ?? 1)
    ) || 0;
    const hasExpert = Array.isArray(char?.abilities) && char.abilities.some(a => /perito em explosivos/i.test(a?.name || ''));
    const bonus = hasExpert ? 2 : 0;
    return {
      dt: 10 + peTurn + val + bonus,
      peTurn,
      attrKey,
      attrVal: val,
      bonus
    };
  }

  function addConditionIfPossible(targetChar, targetToken, condId) {
    if (!condId) return;
    const tc = getTokenConditions();
    if (tc && typeof tc.toggleConditionOnEntity === 'function' && targetChar) {
      if (!Array.isArray(targetChar.conditions) || !targetChar.conditions.includes(condId)) {
        tc.toggleConditionOnEntity(targetChar, condId, true);
      }
    } else if (targetChar) {
      targetChar.conditions = Array.isArray(targetChar.conditions) ? targetChar.conditions : [];
      if (!targetChar.conditions.includes(condId)) targetChar.conditions.push(condId);
    }
    if (targetToken && targetChar && Array.isArray(targetChar.conditions)) {
      targetToken.conditions = [...targetChar.conditions];
    }
  }

  function openGrenadeModal(thrower, item, invIndex = -1, onConsumed = null) {
    if (!isBrowser || !thrower || !item) return;
    const spec = classifyUsableItem(item);
    if (!spec) return;

    if (spec.kind === 'heal') {
      const roll = rollDiceFormula(spec.formula);
      const maxPv = Number(thrower.maxPv ?? thrower.max_hp ?? 20);
      const prev = Number(thrower.currentPv ?? thrower.hp ?? 0);
      thrower.currentPv = Math.min(maxPv, prev + roll.total);
      thrower.hp = thrower.currentPv;
      if (invIndex >= 0 && Array.isArray(thrower.inventory) && thrower.inventory[invIndex] === item) {
        thrower.inventory.splice(invIndex, 1);
      }
      syncCharUI(thrower);
      if (typeof onConsumed === 'function') onConsumed();
      const msg = `🩹 ${thrower.name} usou ${item.name} (${spec.formula}: [${roll.rolls.join(', ')}]) e recuperou +${thrower.currentPv - prev} PV!`;
      window.addBattleLogEntry?.(thrower.name, 'roll-skill', `🩹 ${item.name}`, msg, `+${thrower.currentPv - prev} PV`, false);
      window.showToast?.(msg, 'success');
      return;
    }

    const dtInfo = calcExplosiveDt(thrower, spec.dtAttr);
    const eng = window.state?.canvasEngine;
    const g = eng?.gridSize || 60;
    const mapTokens = (eng?.tokens || [])
      .filter(t => t && t.type !== 'prop')
      .sort((a, b) => (a.type === 'player' ? 1 : 0) - (b.type === 'player' ? 1 : 0));

    // Se já houver um template AoE fixado no mapa, pré-seleciona quem está dentro dele!
    const lastTpl = eng?.pinnedTemplates?.length ? eng.pinnedTemplates[eng.pinnedTemplates.length - 1] : null;
    const inBlastIds = new Set(
      lastTpl
        ? getTokensInAoE(mapTokens, lastTpl, g).map(t => t.id)
        : mapTokens.filter(t => t.type !== 'player').map(t => t.id)
    );

    let backdrop = document.getElementById('ordo-grenade-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-grenade-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('is-open'); });
    }

    backdrop.innerHTML = `
      <div class="enigma-modal-card" style="width:min(650px, 95vw);" role="dialog" aria-modal="true">
        <div class="enigma-modal-header">
          <div>
            <div style="font-size:10px; letter-spacing:1.2px; color:#fb923c; text-transform:uppercase; font-weight:700;">
              C.R.I.S // ARREMESSO DE EXPLOSIVO (RAIO ${spec.radiusMeters}m • LIVRO 1.3 p. 66)
            </div>
            <h3 style="margin:2px 0 0; font-family:Oswald,sans-serif; font-size:18px; color:#f8fafc;">
              💣 ${escapeHtml(item.name)} — ${spec.saveSkill ? `${spec.saveSkill} DT ${dtInfo.dt}` : 'Efeito de Área Automático'} ${spec.damage ? `• ${spec.damage} (${spec.damageType})` : ''}
            </h3>
          </div>
          <button type="button" class="enigma-modal-close" id="btn-close-grenade">✕</button>
        </div>
        <div class="enigma-modal-body" style="padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
          <div class="sah-status-strip" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span>
              Fórmula DT: <strong>10 + Limite PE (${dtInfo.peTurn}) + ${dtInfo.attrKey} (${dtInfo.attrVal})${dtInfo.bonus ? ` + Perito (${dtInfo.bonus})` : ''} = DT ${dtInfo.dt}</strong>
            </span>
            <button type="button" class="btn-sah-ghost" id="btn-grenade-aim-map">🎯 Desenhar Esfera 6m no Mapa</button>
          </div>
          <div style="font-size:12px; color:#cbd5e1;">
            Marque os alvos atingidos na explosão (${lastTpl ? 'pré-selecionados pelo template ativo no mapa' : 'inimigos no mapa pré-selecionados'}):
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; max-height:240px; overflow-y:auto;">
            ${mapTokens.length === 0 ? '<div class="sah-empty">Nenhum token no mapa atual.</div>' : mapTokens.map(t => `
              <label class="sah-runner-row" style="cursor:pointer;">
                <div class="sah-runner-info">
                  <input type="checkbox" class="chk-grenade-target" value="${escapeHtml(t.id)}" ${inBlastIds.has(t.id) ? 'checked' : ''}>
                  <strong>${escapeHtml(t.name)}</strong>
                  <span class="sah-pill-cyan">PV ${t.hp ?? 0}/${t.max_hp ?? 1}</span>
                </div>
                <span style="font-size:11px; color:#94a3b8;">${t.type === 'player' ? 'Agente' : 'Ameaça'}</span>
              </label>
            `).join('')}
          </div>
          <label style="display:flex; align-items:center; gap:7px; font-size:12px; color:#fde68a; cursor:pointer;">
            <input type="checkbox" id="chk-grenade-consume" checked>
            Consumir 1x <strong>${escapeHtml(item.name)}</strong> do inventário após detonar
          </label>
        </div>
        <div class="enigma-modal-footer">
          <button type="button" class="btn-sah-ghost" id="btn-cancel-grenade">Cancelar</button>
          <button type="button" class="btn-sah-gold" id="btn-detonate-grenade">💥 Detonar ${escapeHtml(item.name)}</button>
        </div>
      </div>
    `;

    backdrop.querySelector('#btn-close-grenade')?.addEventListener('click', () => backdrop.classList.remove('is-open'));
    backdrop.querySelector('#btn-cancel-grenade')?.addEventListener('click', () => backdrop.classList.remove('is-open'));

    backdrop.querySelector('#btn-grenade-aim-map')?.addEventListener('click', () => {
      backdrop.classList.remove('is-open');
      if (eng) {
        eng.tacticalTool = spec.shape === 'cone' ? 'aoe_cone' : 'aoe_circle';
        eng.aoeRadiusMeters = spec.radiusMeters || 6;
        eng.canvas.style.cursor = 'crosshair';
        eng.onAoEPlaced = () => {
          openGrenadeModal(thrower, item, invIndex, onConsumed);
        };
        eng.requestRender();
        window.showToast?.(`🎯 Clique e arraste 1 vez no mapa para posicionar a área de ${spec.radiusMeters}m — o modal reabrirá automaticamente com os alvos marcados!`, 'info');
      }
    });

    backdrop.querySelector('#btn-detonate-grenade')?.addEventListener('click', () => {
      const checkedIds = Array.from(backdrop.querySelectorAll('.chk-grenade-target:checked')).map(el => el.value);
      const consume = Boolean(backdrop.querySelector('#chk-grenade-consume')?.checked);
      const ce = getCrisEngine();
      const baseDmg = spec.damage ? rollDiceFormula(spec.damage) : null;

      // Posiciona um flash/template de 6m no centro dos alvos atingidos (e limpa automaticamente após 4s)
      const hitTokens = mapTokens.filter(t => checkedIds.includes(t.id));
      if (eng && hitTokens.length > 0) {
        const hasPreview = (eng.pinnedTemplates || []).some(t => t.isGrenadePreview);
        if (!hasPreview) {
          const avgX = hitTokens.reduce((s, t) => s + t.x, 0) / hitTokens.length;
          const avgY = hitTokens.reduce((s, t) => s + t.y, 0) / hitTokens.length;
          eng.pinnedTemplates.push({
            type: spec.shape === 'cone' ? 'cone' : 'circle',
            x: avgX,
            y: avgY,
            endX: avgX + g * 4,
            endY: avgY,
            radiusMeters: spec.radiusMeters || 6,
            isGrenadePreview: true
          });
          eng.requestRender();
        }
        setTimeout(() => {
          eng.pinnedTemplates = (eng.pinnedTemplates || []).filter(t => !t.isGrenadePreview);
          eng.requestRender();
        }, 4000);
      }

      const lines = [];
      hitTokens.forEach(tok => {
        const tChar = (tok.character_id && window.state?.data?.characters?.[tok.character_id]) || null;
        let passed = false;
        let saveTotal = null;
        if (spec.saveSkill) {
          const r = (ce && tChar)
            ? ce.rollSkill(tChar, spec.saveSkill, 0)
            : { total: (Math.floor(Math.random() * 20) + 1) + 5 };
          saveTotal = r.total;
          passed = saveTotal >= dtInfo.dt;
        }

        let appliedDmg = 0;
        if (baseDmg) {
          appliedDmg = (passed && spec.halfOnPass) ? Math.floor(baseDmg.total / 2) : baseDmg.total;
          if (tChar) {
            applyHpDamage(tChar, appliedDmg);
            tok.hp = tChar.currentPv ?? tChar.hp;
          } else {
            tok.hp = Math.max(0, (Number(tok.hp) || 0) - appliedDmg);
          }
        }

        const condNotes = [];
        if (spec.autoCondition) {
          addConditionIfPossible(tChar, tok, spec.autoCondition);
          condNotes.push(`+${spec.autoCondition}`);
        } else if (!passed && spec.failCondition) {
          addConditionIfPossible(tChar, tok, spec.failCondition);
          condNotes.push(`+${spec.failCondition}`);
        } else if (passed && Array.isArray(spec.passConditions)) {
          spec.passConditions.forEach(c => {
            addConditionIfPossible(tChar, tok, c);
            condNotes.push(`+${c}`);
          });
        }

        if (tChar) syncCharUI(tChar);
        lines.push(
          `• <strong>${escapeHtml(tok.name)}</strong>: ` +
          (spec.saveSkill ? `${spec.saveSkill} ${saveTotal} vs DT ${dtInfo.dt} (${passed ? 'Passou' : 'Falhou'}) ` : '') +
          (baseDmg ? `→ <strong>-${appliedDmg} PV</strong> ` : '') +
          (condNotes.length ? `[${condNotes.join(', ')}]` : '')
        );
      });

      if (consume && invIndex >= 0 && Array.isArray(thrower.inventory)) {
        const idx = thrower.inventory.indexOf(item) !== -1 ? thrower.inventory.indexOf(item) : invIndex;
        if (idx >= 0 && thrower.inventory[idx]) {
          thrower.inventory.splice(idx, 1);
          syncCharUI(thrower);
          if (typeof onConsumed === 'function') onConsumed();
        }
      }

      if (eng) eng.requestRender();
      if (typeof window.tabletopApp?.spawnTokenOnActiveScenario === 'function') {
        try { window.broadcastSocketAction?.({ type: 'MAP_TOKENS_SYNC', scenarioId: window.state?.activeScenarioId, tokens: eng?.tokens || [] }); } catch (_) {}
      }

      const dmgHeader = baseDmg ? `Rolagem ${spec.damage}: <strong>${baseDmg.total}</strong> [${baseDmg.rolls.join(', ')}] (${spec.damageType})<br>` : '';
      const bodyHtml = `${dmgHeader}${lines.length ? lines.join('<br>') : '<em>Nenhum alvo marcado na área.</em>'}`;
      window.addBattleLogEntry?.(
        thrower.name,
        'roll-attack',
        `💥 ${thrower.name} detonou ${item.name} (DT ${dtInfo.dt})`,
        bodyHtml,
        baseDmg ? `${baseDmg.total} DANO` : `DT ${dtInfo.dt}`,
        false
      );
      window.showToast?.(`💥 ${item.name} detonada (${hitTokens.length} alvo(s) na área)!`, 'warning');
      backdrop.classList.remove('is-open');
      consumeTurnAction(thrower.id, 'standard');
    });

    backdrop.classList.add('is-open');
  }

  // ==========================================================================
  // 8. ALCANCE DE ATAQUE & LIMITE DE MOVIMENTAÇÃO POR TURNO EM COMBATE
  // ==========================================================================
  function getTokenMovementBudget(token, char) {
    let base = 9;
    if (char) {
      if (typeof char.movement === 'number' && !isNaN(char.movement)) base = char.movement;
      else if (char.speed) {
        const m = String(char.speed).match(/(\d+(?:[.,]\d+)?)/);
        if (m) base = parseFloat(m[1].replace(',', '.')) || 9;
      }
      if (char.currentLoad !== undefined && char.maxLoad !== undefined && Number(char.currentLoad) > Number(char.maxLoad)) {
        base = Math.max(1.5, base - 3);
      }
      const tc = getTokenConditions();
      const cm = tc ? tc.getModifiersForCharacter(char) : null;
      if (cm?.speedMode === '0m') base = 0;
      else if (cm?.speedMode === 'half') base = Math.max(1.5, Math.floor((base / 2) / 1.5) * 1.5);
    }
    const moved = Math.max(0, Number(token?._movedMetersThisTurn || 0));
    const maxPerTurn = base * 2; // até 2 ações de movimento (Movimento + Padrão convertida em Movimento)
    return {
      maxPerAction: base,
      maxPerTurn,
      moved,
      remainingAction: Math.max(0, Number((base - moved).toFixed(1))),
      remainingTurn: Math.max(0, Number((maxPerTurn - moved).toFixed(1)))
    };
  }

  function resetMovementForToken(token) {
    if (token) token._movedMetersThisTurn = 0;
  }

  function resetMovementForAllTokens(tokens) {
    if (!Array.isArray(tokens)) return;
    tokens.forEach(t => { if (t) t._movedMetersThisTurn = 0; });
  }

  function resolveAttackMaxRangeMeters(attack) {
    const rawRange = String(attack?.range || '').toLowerCase();
    const skill = String(attack?.skillUsed || attack?.skill || '').toLowerCase();
    const nameDesc = `${attack?.name || ''} ${attack?.description || ''} ${attack?.type || ''}`.toLowerCase();

    const isExplicitRanged = skill.includes('pontaria') || /dist[aâ]ncia|bal[ií]stico|curto|m[eé]dio|longo|extremo/.test(`${rawRange} ${nameDesc}`);
    const isMelee = !isExplicitRanged && (skill.includes('luta') || /corpo a corpo|adjacente|toque|1[,.]5\s*m/.test(`${rawRange} ${nameDesc}`) || rawRange === '-' || rawRange === '');

    if (isMelee) {
      const isReach = /alongad|lan[cç]a|bast[aã]o|chicote|3\s*m/.test(`${rawRange} ${nameDesc}`);
      return { isMelee: true, maxMeters: isReach ? 3 : 1.5, label: isReach ? 'Alongada (3m)' : 'Corpo a Corpo (1,5m)' };
    }
    if (/extremo|90\s*m/.test(rawRange)) return { isMelee: false, maxMeters: 90, label: 'Extremo (90m)' };
    if (/longo|36\s*m/.test(rawRange)) return { isMelee: false, maxMeters: 36, label: 'Longo (36m)' };
    if (/m[eé]dio|18\s*m/.test(rawRange)) return { isMelee: false, maxMeters: 18, label: 'Médio (18m)' };
    if (/curto|9\s*m/.test(rawRange)) return { isMelee: false, maxMeters: 9, label: 'Curto (9m)' };
    const mNum = rawRange.match(/(\d+(?:[.,]\d+)?)\s*m/);
    if (mNum) {
      const val = parseFloat(mNum[1].replace(',', '.')) || 9;
      return { isMelee: val <= 3, maxMeters: val, label: `${val}m` };
    }
    return { isMelee: false, maxMeters: 18, label: 'Médio (18m)' };
  }

  function checkAttackDistance(attackerTok, targetTok, attack, gridSize = 60) {
    if (!attackerTok || !targetTok) return { inRange: true, blocked: false, rangePenalty: 0 };
    const g = Math.max(10, Number(gridSize) || 60);
    const r1 = (attackerTok.size || g) / 2;
    const r2 = (targetTok.size || g) / 2;
    const centerDist = Math.hypot((targetTok.x || 0) - (attackerTok.x || 0), (targetTok.y || 0) - (attackerTok.y || 0));
    // Distância borda-a-borda + 1 célula (tokens adjacentes colados = 1,5m / 1q)
    const edgeGapPx = Math.max(0, centerDist - r1 - r2);
    const squares = Math.max(1, Math.round((edgeGapPx + g) / g));
    const distanceMeters = Number((squares * 1.5).toFixed(1));

    const spec = resolveAttackMaxRangeMeters(attack);
    const inRange = distanceMeters <= (spec.maxMeters + 0.01);

    // Regra Oficial Ordem 1.3 (p. 55):
    // - Corpo a Corpo: bloqueio estrito além de 1,5m (ou 3m Alongada).
    // - À Distância: até 1 categoria de alcance além do normal aplica -5 no ataque; além disso, bloqueio estrito!
    const nextBandMap = { 9: 18, 18: 36, 36: 90, 90: 90 };
    const hardMaxMeters = spec.isMelee ? spec.maxMeters : (nextBandMap[spec.maxMeters] || (spec.maxMeters * 2));
    const blocked = distanceMeters > (hardMaxMeters + 0.01);
    const rangePenalty = (!inRange && !blocked && !spec.isMelee) ? -5 : 0;

    return {
      inRange,
      blocked,
      rangePenalty,
      isMelee: spec.isMelee,
      distanceMeters,
      distanceSquares: squares,
      maxRangeMeters: spec.maxMeters,
      hardMaxMeters,
      rangeLabel: spec.label,
      warningText: blocked
        ? `${attack?.name || 'Ataque'} tem alcance ${spec.label}, mas ${targetTok.name || 'o alvo'} está a ${distanceMeters}m (${squares}q). Aproxime-se para atacar!`
        : (rangePenalty < 0
          ? `${attack?.name || 'Ataque'} está 1 categoria além do alcance ${spec.label} (${distanceMeters}m) — penalidade oficial de -5 aplicada no ataque!`
          : '')
    };
  }

  let _pendingAutoEndTurnCharId = null;

  function isActiveCombatant(charId) {
    if (!isBrowser || !charId || !window.CombatTracker?.state?.isActive) return false;
    const list = window.CombatTracker.state.combatants || [];
    const cur = list[window.CombatTracker.state.activeIndex];
    if (!cur) return false;
    return cur.characterId === charId || cur.id === charId || cur.tokenId === 'tok_' + charId;
  }

  function hasOpenCombatResolutionModal() {
    if (!isBrowser) return false;
    return Boolean(
      document.getElementById('ordo-reaction-modal')?.classList.contains('is-open') ||
      document.getElementById('ordo-ritual-dmg-modal')?.classList.contains('is-open') ||
      document.getElementById('ordo-grenade-modal')?.classList.contains('is-open')
    );
  }

  function flushPendingAutoEndTurn() {
    if (!_pendingAutoEndTurnCharId) return;
    const charId = _pendingAutoEndTurnCharId;
    if (!isActiveCombatant(charId) || hasOpenCombatResolutionModal()) return;
    _pendingAutoEndTurnCharId = null;
    const ch = window.state?.data?.characters?.[charId];
    window.showToast?.(`✓ Turno de <strong>${ch?.name || 'Combatente'}</strong> concluído (Movimento + Ação Padrão) — passando turno!`, 'info');
    setTimeout(() => {
      if (isActiveCombatant(charId) && !hasOpenCombatResolutionModal()) {
        window.CombatTracker.nextTurn();
      }
    }, 650);
  }

  function consumeTurnAction(charId, actionKind = 'standard') {
    if (!isBrowser || !charId || !isActiveCombatant(charId)) return;
    const ch = window.state?.data?.characters?.[charId];
    if (!ch) return;
    if (actionKind === 'standard') ch._turnStandardUsed = true;
    else if (actionKind === 'move') ch._turnMoveUsed = true;
    else if (actionKind === 'full') {
      ch._turnStandardUsed = true;
      ch._turnMoveUsed = true;
    }

    if (ch._turnStandardUsed && ch._turnMoveUsed) {
      _pendingAutoEndTurnCharId = charId;
      // Aguarda 120ms para ver se abriu modal de reação/dano antes de passar o turno
      setTimeout(() => flushPendingAutoEndTurn(), 120);
    }
  }

  function resetTurnActionsForChar(char) {
    if (!char) return;
    char._turnStandardUsed = false;
    char._turnMoveUsed = false;
    if (_pendingAutoEndTurnCharId === char.id) _pendingAutoEndTurnCharId = null;
  }

  function resetTurnActionsAll(charactersMap) {
    _pendingAutoEndTurnCharId = null;
    if (!charactersMap) return;
    Object.values(charactersMap).forEach(ch => {
      if (ch) {
        ch._turnStandardUsed = false;
        ch._turnMoveUsed = false;
      }
    });
  }

  return {
    ORDEM_RANGE_BANDS,
    SLEEP_CONDITIONS,
    MEAL_DISHES,
    tacticsState,
    classifyOrdemRange,
    getTokensInAoE,
    parseDisturbingPresence,
    resolveDisturbingPresenceForAgent,
    getCurrentRound,
    hasUsedReactionThisRound,
    markReactionUsed,
    resetAllReactions,
    evaluateAttackVsTarget,
    applySpecialReaction,
    getInterludeActionsLeft,
    resetInterludeScene,
    performInterludeAction,
    getCharPeTurnLimit,
    getPeTurnStatus,
    checkPeTurnBudget,
    recordPeTurnSpend,
    resetPeTurnForChar,
    resetPeTurnAll,
    openDisturbingPresenceModal,
    openDefenseReactionModal,
    openInterludeModal,
    classifyUsableItem,
    calcExplosiveDt,
    openGrenadeModal,
    getTokenMovementBudget,
    resetMovementForToken,
    resetMovementForAllTokens,
    resolveAttackMaxRangeMeters,
    checkAttackDistance,
    consumeTurnAction,
    flushPendingAutoEndTurn,
    resetTurnActionsForChar,
    resetTurnActionsAll
  };
});
