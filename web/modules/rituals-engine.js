/**
 * ============================================================================
 * RITUALS ENGINE - AUTOMAÇÃO DE RITUAIS & CUSTO DO PARANORMAL (C.R.I.S)
 * Ordem Paranormal VTT
 * 
 * Conecta-se à Aba 3 (Habilidades & Rituais) da ficha de personagem (#dossier-card -> .page-3)
 * Automatiza cálculo de DT, custos (Padrão/Discente/Verdadeiro), verificação de PE,
 * rolagem do teste de Ocultismo contra o Custo do Paranormal, perda de Sanidade em caso de falha,
 * síntese sonora Web Audio e sincronização via WebSockets / BroadcastChannel.
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. CONSTANTES E METADADOS ELEMENTAIS
  // --------------------------------------------------------------------------

  const ELEMENT_METADATA = {
    sangue: {
      name: 'Sangue',
      seal: '🩸',
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.12)',
      border: 'rgba(239, 68, 68, 0.45)',
      glow: '0 0 16px rgba(239, 68, 68, 0.4)',
      className: 'elem-sangue',
      lore: 'O Sangue anseia por intensidade, violência e sentimentos desenfreados.'
    },
    morte: {
      name: 'Morte',
      seal: '⏳',
      color: '#a1a1aa',
      bg: 'rgba(161, 161, 170, 0.12)',
      border: 'rgba(161, 161, 170, 0.45)',
      glow: '0 0 16px rgba(161, 161, 170, 0.35)',
      className: 'elem-morte',
      lore: 'A Morte busca o tempo, a entropia e o lodo irrevogável do fim.'
    },
    energia: {
      name: 'Energia',
      seal: '⚡',
      color: '#c084fc',
      bg: 'rgba(192, 132, 252, 0.14)',
      border: 'rgba(192, 132, 252, 0.5)',
      glow: '0 0 18px rgba(192, 132, 252, 0.45)',
      className: 'elem-energia',
      lore: 'A Energia é a transformação caótica, as fagulhas elétricas e o imprevisível.'
    },
    conhecimento: {
      name: 'Conhecimento',
      seal: '👁️',
      color: '#eab308',
      bg: 'rgba(234, 179, 8, 0.12)',
      border: 'rgba(234, 179, 8, 0.45)',
      glow: '0 0 16px rgba(234, 179, 8, 0.4)',
      className: 'elem-conhecimento',
      lore: 'O Conhecimento busca a verdade velada, os símbolos e a ordem cósmica.'
    },
    medo: {
      name: 'Medo',
      seal: '💀',
      color: '#f8fafc',
      bg: 'rgba(255, 255, 255, 0.14)',
      border: 'rgba(255, 255, 255, 0.6)',
      glow: '0 0 20px rgba(255, 255, 255, 0.5)',
      className: 'elem-medo',
      lore: 'O Medo é a certeza infinita do Outro Lado que nenhum mortal pode controlar.'
    },
    varia: {
      name: 'Varia (4 Elem.)',
      seal: '✦',
      color: '#38bdf8',
      bg: 'rgba(56, 189, 248, 0.13)',
      border: 'rgba(56, 189, 248, 0.5)',
      glow: '0 0 16px rgba(56, 189, 248, 0.4)',
      className: 'elem-conhecimento',
      lore: 'Escolhe-se um elemento entre Sangue, Morte, Conhecimento ou Energia ao aprender o ritual.'
    }
  };

  const SAH_CAMPAIGN_IDS = new Set(['quarentena', 'ord-109', 'sobrevivendo', 'panacea']);

  function getActiveSystemBook(charOverride = null) {
    if (window.BestiaryEngine && typeof window.BestiaryEngine.getActiveSystemBook === 'function') {
      return window.BestiaryEngine.getActiveSystemBook();
    }
    if (window.ArsenalEngine && typeof window.ArsenalEngine.getActiveSystemBook === 'function') {
      return window.ArsenalEngine.getActiveSystemBook(charOverride);
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const qSys = (params.get('system') || params.get('mode_rules') || '').toLowerCase();
      if (qSys.includes('sobrevivendo') || qSys === 'sah') return 'sobrevivendo_ao_horror';
      const qCamp = (params.get('campaign') || '').trim().toLowerCase();
      if (SAH_CAMPAIGN_IDS.has(qCamp) || qCamp.startsWith('quarentena_')) return 'sobrevivendo_ao_horror';
    } catch (_) {}
    if (window.state) {
      const gm = String(window.state.activeGameMode || '').toLowerCase();
      if (gm.includes('sobrevivendo')) return 'sobrevivendo_ao_horror';
      const cid = String(window.state.activeCampaignId || window.state.campaignId || '').toLowerCase();
      if (SAH_CAMPAIGN_IDS.has(cid) || cid.startsWith('quarentena_')) return 'sobrevivendo_ao_horror';
    }
    return 'ordem_1_3';
  }

  function isRitualAllowedInSystem(rit, systemBook = null, bookFilter = 'ALL') {
    if (!rit) return false;
    const activeSys = systemBook || getActiveSystemBook();
    const src = rit.sourceBook || 'ordem_1_3';
    if (activeSys !== 'sobrevivendo_ao_horror') {
      return src !== 'sobrevivendo_ao_horror';
    }
    if (bookFilter && bookFilter !== 'ALL') {
      return src === bookFilter;
    }
    return true;
  }

  function hasCharPower(char, keyword) {
    if (!char) return false;
    const list = [...(char.powers || []), ...(char.abilities || [])];
    const kw = String(keyword).toLowerCase();
    return list.some(p => {
      const nm = typeof p === 'string' ? p : `${p?.name || ''} ${p?.id || ''}`;
      return nm.toLowerCase().includes(kw);
    });
  }

  function getAvailableCatalystsForChar(char) {
    if (!char) return [];
    const out = [];
    const inv = Array.isArray(char.inventory) ? char.inventory : [];
    inv.forEach((item, idx) => {
      if (!item) return;
      const cid = String(item.catalogId || item.id || '').toLowerCase();
      const nm = String(item.name || '').toLowerCase();
      if (cid.startsWith('cat_') || nm.includes('catalisador')) {
        let kind = 'perturbador';
        if (cid.includes('ampliador') || nm.includes('ampliador')) kind = 'ampliador';
        else if (cid.includes('potencializador') || nm.includes('potencializador')) kind = 'potencializador';
        else if (cid.includes('prolongador') || nm.includes('prolongador')) kind = 'prolongador';
        else if (cid.includes('perturbador') || nm.includes('perturbador')) kind = 'perturbador';
        out.push({
          mode: 'inventory',
          invIndex: idx,
          itemId: item.id,
          kind,
          label: `${item.name} (Consumir do Inventário)`
        });
      }
    });
    if (hasCharPower(char, 'parareligiosidade')) {
      [
        { kind: 'perturbador', label: '✨ Parareligiosidade (+2 PE): Perturbador (+2 DT)' },
        { kind: 'potencializador', label: '✨ Parareligiosidade (+2 PE): Potencializador (+1 dado dano)' },
        { kind: 'ampliador', label: '✨ Parareligiosidade (+2 PE): Ampliador (+1 alcance / 2x área)' },
        { kind: 'prolongador', label: '✨ Parareligiosidade (+2 PE): Prolongador (2x duração)' }
      ].forEach(v => out.push({ mode: 'parareligiosidade', kind: v.kind, label: v.label }));
    }
    return out;
  }

  function getElementMeta(elemName) {
    if (!elemName) return ELEMENT_METADATA.conhecimento;
    const clean = String(elemName).trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return ELEMENT_METADATA[clean] || ELEMENT_METADATA.conhecimento;
  }

  function getCircleNumber(circleStr) {
    if (!circleStr) return 1;
    const match = String(circleStr).match(/(\d+)/);
    if (match) {
      return Math.min(4, Math.max(1, parseInt(match[1], 10)));
    }
    return 1;
  }

  // --------------------------------------------------------------------------
  // 2. CÁLCULO DE DT DOS RITUAIS & VERSÕES (PADRÃO, DISCENTE, VERDADEIRO)
  // --------------------------------------------------------------------------

  /**
   * Calcula a DT de Resistência aos rituais do personagem.
   * Regra oficial Ordem Paranormal: DT = 10 + limite de PE por turno + Presença.
   */
  function getCharacterRitualDt(char) {
    if (!char) return { dt: 18, peTurn: 5, pre: 3, formula: '10 + PE/Turno 5 + PRE 3' };
    
    const pre = (char.attributes?.pre ?? char.attributes?.PRE ?? (char.attributes ? char.attributes.pre : 1)) || 1;
    const rawNexNum = parseInt(String(char.nex || '5').replace(/\D+/g, ''), 10) || 5;
    const calcFallbackPeTurn = rawNexNum >= 99 ? 20 : Math.max(1, Math.floor(rawNexNum / 5));
    const peTurn = parseInt(char.peTurn ?? char.pe_turn, 10) || calcFallbackPeTurn;

    let dt = 10 + peTurn + pre;
    if (window.CrisEngine && typeof window.CrisEngine.calcRitualsDc === 'function') {
      try {
        dt = window.CrisEngine.calcRitualsDc(peTurn, pre, 0);
      } catch (e) {
        dt = 10 + peTurn + pre;
      }
    }

    return {
      dt,
      peTurn,
      pre,
      formula: `10 + Limite PE (${peTurn}) + PRE (${pre})`
    };
  }

  /**
   * Calcula as 3 versões de cada ritual com seus custos em PE e DT do Custo do Paranormal.
   */
  function getRitualVersions(ritual) {
    const circle = getCircleNumber(ritual.circle);
    
    // Custo base de PE do ritual
    let baseCost = 1;
    if (ritual.cost) {
      const match = String(ritual.cost).match(/(\d+)\s*PE/i);
      if (match) baseCost = parseInt(match[1], 10);
    } else {
      baseCost = circle === 1 ? 1 : (circle === 2 ? 3 : (circle === 3 ? 6 : 10));
    }

    // Regra Ordem Paranormal:
    // Custo extra de Discente: 1º (+2 PE), 2º (+3 PE), 3º (+4 PE), 4º (+5 PE)
    // Custo extra de Verdadeiro: 1º (+5 PE), 2º (+7 PE), 3º (+9 PE), 4º (+10 PE)
    const defaultDiscenteExtra = circle === 1 ? 2 : (circle === 2 ? 3 : (circle === 3 ? 4 : 5));
    const defaultVerdadeiroExtra = circle === 1 ? 5 : (circle === 2 ? 7 : (circle === 3 ? 9 : 10));

    let discenteExtra = defaultDiscenteExtra;
    let discenteDesc = '';
    let verdadeiroExtra = defaultVerdadeiroExtra;
    let verdadeiroDesc = '';

    // Verifica se upgrades customizados ou objetos discente/verdadeiro do catálogo oficial foram definidos no ritual
    if (ritual.discente && typeof ritual.discente === 'object') {
      const m = String(ritual.discente.cost || '').match(/\+?(\d+)\s*PE/i);
      if (m) discenteExtra = parseInt(m[1], 10);
      discenteDesc = ritual.discente.text || ritual.discente.desc || ritual.discente.description || '';
    }
    if (ritual.verdadeiro && typeof ritual.verdadeiro === 'object') {
      const m = String(ritual.verdadeiro.cost || '').match(/\+?(\d+)\s*PE/i);
      if (m) verdadeiroExtra = parseInt(m[1], 10);
      verdadeiroDesc = ritual.verdadeiro.text || ritual.verdadeiro.desc || ritual.verdadeiro.description || '';
    }
    if (Array.isArray(ritual.upgrades)) {
      ritual.upgrades.forEach(up => {
        const type = (up.type || up.name || '').toLowerCase();
        const costMatch = String(up.cost || '').match(/\+?(\d+)\s*PE/i);
        const extra = costMatch ? parseInt(costMatch[1], 10) : null;
        if (type.includes('discente')) {
          if (extra !== null) discenteExtra = extra;
          discenteDesc = up.desc || up.description || discenteDesc;
        } else if (type.includes('verdadeiro')) {
          if (extra !== null) verdadeiroExtra = extra;
          verdadeiroDesc = up.desc || up.description || verdadeiroDesc;
        }
      });
    }

    // Regra Oficial Ordem Paranormal v1.3 p. 121 (O Custo do Paranormal):
    // DT = 20 + total de PE gastos na conjuração!
    const padraoCost = baseCost;
    const discenteCost = baseCost + discenteExtra;
    const verdadeiroCost = baseCost + verdadeiroExtra;
    const baseParanormalDt = 20 + padraoCost;
    const sanDiceCount = circle;

    return {
      circle,
      baseParanormalDt,
      sanDiceCount,
      sanDiceFormula: `${padraoCost} SAN`,
      padrao: {
        id: 'padrao',
        name: 'Padrão',
        cost: padraoCost,
        extraCost: 0,
        label: `${padraoCost} PE`,
        dtCusto: 20 + padraoCost,
        hasCanonicalUpgrade: true,
        desc: ritual.desc || ritual.description || ''
      },
      discente: {
        id: 'discente',
        name: 'Discente',
        cost: discenteCost,
        extraCost: discenteExtra,
        label: `${discenteCost} PE (+${discenteExtra} PE)`,
        dtCusto: 20 + discenteCost,
        hasCanonicalUpgrade: Boolean(discenteDesc),
        desc: discenteDesc || `Aprimoramento Discente (+${discenteExtra} PE): amplifica o poder, dano ou duração da manifestação.`
      },
      verdadeiro: {
        id: 'verdadeiro',
        name: 'Verdadeiro',
        cost: verdadeiroCost,
        extraCost: verdadeiroExtra,
        label: `${verdadeiroCost} PE (+${verdadeiroExtra} PE)`,
        dtCusto: 20 + verdadeiroCost,
        hasCanonicalUpgrade: Boolean(verdadeiroDesc),
        desc: verdadeiroDesc || `Aprimoramento Verdadeiro (+${verdadeiroExtra} PE): manifestação absoluta e irrestrita da entidade.`
      }
    };
  }

  // --------------------------------------------------------------------------
  // 3. SÍNTESE SONORA (WEB AUDIO API)
  // --------------------------------------------------------------------------

  let audioCtxInstance = null;

  function getAudioContext() {
    if (!audioCtxInstance || audioCtxInstance.state === 'closed') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtxInstance = new AudioContextClass();
      }
    }
    if (audioCtxInstance && audioCtxInstance.state === 'suspended') {
      audioCtxInstance.resume().catch(() => {});
    }
    return audioCtxInstance;
  }

  function playSfx(type) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (type === 'insufficient-pe') {
        // Alerta sonoro ríspido: buzina dupla de erro/esgotamento
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(160, now);
        osc2.frequency.setValueAtTime(115, now);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.setValueAtTime(0.01, now + 0.08);
        gain.gain.setValueAtTime(0.12, now + 0.12);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.28);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.28);
        osc2.stop(now + 0.28);
      } else if (type === 'cast-success') {
        // Acorde harmônico místico etéreo (sucesso no ritual)
        const notes = [523.25, 659.25, 783.99, 1046.5]; // Dó maior estendido
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.04);

          gain.gain.setValueAtTime(0.07, now + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + idx * 0.04);
          osc.stop(now + 0.65);
        });
      } else if (type === 'paranormal-failure') {
        // Ruído dissonante e distorção descendente: O Paranormal cobrou o preço
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.55);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(700, now);
        filter.frequency.linearRampToValueAtTime(140, now + 0.55);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.55);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.55);
      } else if (type === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(650, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      }
    } catch (e) {
      console.warn('[RitualsEngine] Audio play error:', e);
    }
  }

  // --------------------------------------------------------------------------
  // 4. NOTIFICAÇÕES TOAST (ATMOSFÉRICAS E TÁTICAS)
  // --------------------------------------------------------------------------

  function showRitualToast(title, message, type = 'info', metaText = '', duration = 4500) {
    let stack = document.getElementById('rituals-engine-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'rituals-engine-toast-stack';
      document.body.appendChild(stack);
    }

    const toast = document.createElement('div');
    toast.className = `rituals-toast toast-${type}`;

    let icon = '⚡';
    if (type === 'error') icon = '⚠️';
    if (type === 'corruption') icon = '💀';
    if (type === 'success') icon = '🔮';

    toast.innerHTML = `
      <div class="rituals-toast-icon">${icon}</div>
      <div class="rituals-toast-content">
        <div class="rituals-toast-title">${title}</div>
        <div class="rituals-toast-msg">${message}</div>
        ${metaText ? `<div class="rituals-toast-meta">${metaText}</div>` : ''}
      </div>
    `;

    stack.appendChild(toast);

    // Também aciona o toast global ordo se existir
    if (window.showToast && typeof window.showToast === 'function') {
      try {
        const ordoType = type === 'error' ? 'alert' : (type === 'success' ? 'success' : 'warning');
        window.showToast(`<strong>${title}</strong><br>${message}`, ordoType, duration);
      } catch (err) {}
    }

    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, duration);
  }

  // --------------------------------------------------------------------------
  // 5. MOTOR DE ROLAGENS (OCULTISMO, DANO & SANIDADE)
  // --------------------------------------------------------------------------

  /**
   * Rola o teste de Ocultismo de um personagem.
   * Ordem Paranormal: Rola INT d20s, mantém o maior + bônus de Ocultismo.
   */
  function rollOcultismo(char) {
    const skills = char.skills || [];
    const ocultismoSkill = skills.find(s => 
      (s.name || '').toLowerCase() === 'ocultismo' || 
      (s.id || '').toLowerCase() === 'ocultismo'
    );

    const intAttr = (char.attributes?.int ?? char.attributes?.INT ?? (char.attributes ? char.attributes.int : 1)) || 1;
    const bonus = ocultismoSkill ? (parseInt(ocultismoSkill.bonus, 10) || 0) : 0;

    // Se o CrisEngine oficial estiver disponível, utiliza-o
    if (window.CrisEngine && typeof window.CrisEngine.rollSkill === 'function' && ocultismoSkill) {
      try {
        const res = window.CrisEngine.rollSkill(char, ocultismoSkill);
        return {
          total: res.total,
          naturalDie: res.naturalDie,
          dice: res.dice || [],
          bonus: res.bonus,
          isCritical: res.isCritical,
          isFumble: res.isFumble,
          output: res.output || `Total: ${res.total}`
        };
      } catch (e) {
        console.warn('[RitualsEngine] CrisEngine.rollSkill fallback:', e);
      }
    }

    // Rolagem padrão Ordem Paranormal
    const diceCount = intAttr > 0 ? intAttr : Math.abs(intAttr) + 2;
    const rawDice = [];
    for (let i = 0; i < diceCount; i++) {
      rawDice.push(Math.floor(Math.random() * 20) + 1);
    }

    let keptIdx = 0;
    if (intAttr > 0) {
      let maxVal = -1;
      rawDice.forEach((v, idx) => {
        if (v > maxVal) {
          maxVal = v;
          keptIdx = idx;
        }
      });
    } else {
      let minVal = 999;
      rawDice.forEach((v, idx) => {
        if (v < minVal) {
          minVal = v;
          keptIdx = idx;
        }
      });
    }

    const dice = rawDice.map((val, idx) => ({
      value: val,
      discarded: idx !== keptIdx
    }));

    const naturalDie = rawDice[keptIdx];
    const total = naturalDie + bonus;
    const isCritical = naturalDie >= 20;
    const isFumble = naturalDie === 1;

    const diceStr = dice.map(d => (d.discarded ? d.value + 'd' : d.value)).join(', ');
    const output = `[${diceStr}]${bonus ? (bonus > 0 ? ' + ' + bonus : ' - ' + Math.abs(bonus)) : ''} = ${total}`;

    return {
      total,
      naturalDie,
      dice,
      bonus,
      isCritical,
      isFumble,
      output
    };
  }

  /**
   * Rola a perda de Sanidade ao falhar no teste do Custo do Paranormal.
   * 1º Círculo: 1d6, 2º: 2d6, 3º: 3d6, 4º: 4d6.
   */
  function rollSanityLoss(circleNum) {
    const diceCount = Math.max(1, Math.min(4, circleNum || 1));
    const rolls = [];
    let total = 0;
    for (let i = 0; i < diceCount; i++) {
      const r = Math.floor(Math.random() * 6) + 1;
      rolls.push(r);
      total += r;
    }
    return {
      total,
      rolls,
      formula: `${diceCount}d6`
    };
  }

  /**
   * Detecta e rola expressões de dano ou cura encontradas no texto do ritual (ex: 3d6, 2d8+3, etc.).
   */
  function extractAndRollFormula(text, isCritical = false) {
    if (!text) return null;
    const match = text.match(/(\d+d\d+(?:\s*[+-]\s*\d+)?)/i);
    if (!match) return null;

    const formula = match[1].replace(/\s+/g, '');

    if (window.CrisEngine && typeof window.CrisEngine.rollDamage === 'function') {
      try {
        const dmg = window.CrisEngine.rollDamage(formula, isCritical);
        return {
          formula,
          total: dmg.total,
          output: dmg.output || `${formula} = ${dmg.total}`
        };
      } catch (err) {}
    }

    const parts = formula.match(/^(\d+)d(\d+)(?:([+-])(\d+))?$/i);
    if (!parts) return null;

    const count = parseInt(parts[1], 10);
    const sides = parseInt(parts[2], 10);
    const sign = parts[3];
    const mod = parts[4] ? parseInt(parts[4], 10) : 0;

    const mult = isCritical ? 2 : 1;
    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count * mult; i++) {
      const r = Math.floor(Math.random() * sides) + 1;
      rolls.push(r);
      sum += r;
    }

    let total = sum;
    if (sign === '+') total += mod;
    if (sign === '-') total -= mod;

    return {
      formula: isCritical ? `${formula} (CRÍTICO x2)` : formula,
      total,
      rolls,
      output: `[${rolls.join(' + ')}]${mod ? (sign + mod) : ''} = ${total}`
    };
  }

  // --------------------------------------------------------------------------
  // 6. DEDUÇÃO DE VITAIS E SINCRONIZAÇÃO
  // --------------------------------------------------------------------------

  function deductCharacterPe(char, peCost) {
    if (char.isPdOn) {
      const curPd = Number(char.currentPd ?? char.pd ?? 0) || 0;
      const newPd = Math.max(0, curPd - peCost);
      char.currentPd = newPd;
      char.pd = newPd;
      syncVitalsToUI(char);
      syncCharacterState(char, 'pd', -peCost, newPd);
      return { oldPe: curPd, newPe: newPd, cost: peCost };
    }
    const curPe = (char.currentPe !== undefined ? Number(char.currentPe) : Number(char.pe)) || 0;
    const newPe = Math.max(0, curPe - peCost);

    char.pe = newPe;
    char.currentPe = newPe;

    if (window.tabletopApp && window.tabletopApp.canvasEngine) {
      const tok = window.tabletopApp.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) tok.pe = char.pe;
      window.tabletopApp.canvasEngine.render();
    }

    syncVitalsToUI(char);
    syncCharacterState(char, 'pe', -peCost, char.pe);

    return { oldPe: curPe, newPe: char.pe, cost: peCost };
  }

  function deductCharacterSanity(char, sanLost, permanentLoss = 0) {
    if (char.isPdOn) {
      if (permanentLoss > 0) {
        const curMaxPd = Math.max(1, Number(char.maxPd || 1) - permanentLoss);
        char.maxPd = curMaxPd;
      }
      const curPd = Number(char.currentPd ?? char.pd ?? 0) || 0;
      const newPd = Math.min(Number(char.maxPd || 999), Math.max(0, curPd - sanLost));
      char.currentPd = newPd;
      char.pd = newPd;
      syncVitalsToUI(char);
      syncCharacterState(char, 'pd', -sanLost, newPd);
      return { oldSan: curPd, newSan: newPd, lost: sanLost, permanentLoss };
    }

    if (permanentLoss > 0) {
      const oldMaxSan = Number(char.max_san || char.maxSan || 1);
      const newMaxSan = Math.max(1, oldMaxSan - permanentLoss);
      char.max_san = newMaxSan;
      char.maxSan = newMaxSan;
    }

    const curSan = (char.currentSan !== undefined ? Number(char.currentSan) : Number(char.san)) || 0;
    const maxCap = Number(char.max_san || char.maxSan || 999);
    const newSan = Math.min(maxCap, Math.max(0, curSan - sanLost));

    char.san = newSan;
    char.currentSan = newSan;
    if (newSan === 0) {
      char.madnessMarks = char.madnessMarks || [false, false, false];
      const nextIdx = char.madnessMarks.indexOf(false);
      if (nextIdx !== -1) char.madnessMarks[nextIdx] = true;
      if (char.madnessMarks.every(m => m)) char.madnessMode = true;
    }

    if (window.tabletopApp && window.tabletopApp.canvasEngine) {
      const tok = window.tabletopApp.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) {
        tok.san = char.san;
        tok.max_san = char.max_san;
      }
      window.tabletopApp.canvasEngine.render();
    }

    syncVitalsToUI(char);
    syncCharacterState(char, 'san', -sanLost, char.san);

    return { oldSan: curSan, newSan: char.san, lost: sanLost, permanentLoss };
  }

  function syncVitalsToUI(char) {
    if (window.tabletopApp && typeof window.tabletopApp.renderCrisPage1 === 'function') {
      try {
        window.tabletopApp.renderCrisPage1(char);
      } catch (e) {}
    }

    // Atualiza barras de PE diretamente
    const curPe = Math.max(0, char.pe ?? 0);
    const maxPe = char.max_pe || char.maxPe || 1;
    const pePct = Math.min(100, Math.max(0, (curPe / maxPe) * 100));

    const fillPe = document.getElementById('fill-pe') || document.getElementById('cris-pe-fill');
    const textPe = document.getElementById('text-pe') || document.getElementById('cris-pe-val');
    if (fillPe) fillPe.style.width = `${pePct}%`;
    if (textPe) textPe.textContent = `${curPe} / ${maxPe}`;

    // Atualiza barras de Sanidade diretamente
    const curSan = Math.max(0, char.san ?? 0);
    const maxSan = char.max_san || char.maxSan || 1;
    const sanPct = Math.min(100, Math.max(0, (curSan / maxSan) * 100));

    const fillSan = document.getElementById('fill-san') || document.getElementById('cris-san-fill');
    const textSan = document.getElementById('text-san') || document.getElementById('cris-san-val');
    if (fillSan) fillSan.style.width = `${sanPct}%`;
    if (textSan) textSan.textContent = `${curSan} / ${maxSan}`;

    // Atualiza badge de PE nos cards de rituais abertos
    const peBadges = document.querySelectorAll('.cur-pe-display-val');
    peBadges.forEach(b => {
      b.textContent = `${curPe} / ${maxPe}`;
    });
  }

  function syncCharacterState(char, statName, delta, currentVal) {
    // 1. Salva no localStorage local
    if (window.saveLocalChar && typeof window.saveLocalChar === 'function') {
      try {
        window.saveLocalChar(char.id, char);
      } catch (e) {}
    }

    // 2. Transmite via broadcastCharUpdate
    if (window.broadcastCharUpdate && typeof window.broadcastCharUpdate === 'function') {
      try {
        window.broadcastCharUpdate(char.id, char);
      } catch (e) {}
    }

    // 3. Transmite via broadcastSocketAction para todos na mesa e Mestre
    if (window.broadcastSocketAction && typeof window.broadcastSocketAction === 'function') {
      try {
        window.broadcastSocketAction({
          type: 'UPDATE_CHARACTER',
          charId: char.id,
          character: char
        });
        window.broadcastSocketAction({
          type: 'VITAL_UPDATE',
          charId: char.id,
          stat: statName,
          delta: delta,
          current: currentVal
        });
      } catch (e) {}
    }

    // 4. Sincroniza via BroadcastChannel C.R.I.S se ativo
    const bc = (window.state && window.state.crisBroadcastChannel) || null;
    if (bc) {
      try {
        bc.postMessage({
          type: 'TABLETOP_TOKEN_UPDATE',
          charId: char.id,
          character: char
        });
      } catch (e) {}
    }
  }

  // --------------------------------------------------------------------------
  // 7. CONJURAÇÃO DE RITUAL & CUSTO DO PARANORMAL
  // --------------------------------------------------------------------------

  /**
   * Executa a conjuração completa de um ritual:
   * 1. Valida PE suficiente.
   * 2. Deduz os PE.
   * 3. Rola teste de Ocultismo vs DT do Custo do Paranormal.
   * 4. Se sucesso: celebração e dano/cura rolados.
   * 5. Se falha: deduz Sanidade e emite aviso do preço paranormal.
   * 6. Registra no battle log e sincroniza via sockets.
   */
  function castRitual(char, ritual, versionKey = 'padrao', catalystOpt = null) {
    if (!char || !ritual) {
      console.error('[RitualsEngine] Personagem ou ritual indefinido.');
      return;
    }

    const versions = getRitualVersions(ritual);
    const chosenVersion = versions[versionKey] || versions.padrao;
    let peCost = chosenVersion.cost;

    // Condição Oficial Alquebrado (Livro 1.3 L12295): +1 PE no custo de habilidades e rituais!
    const condMods = (window.TokenConditionsModule && typeof window.TokenConditionsModule.getModifiersForCharacter === 'function')
      ? window.TokenConditionsModule.getModifiersForCharacter(char)
      : { extraPeCost: 0, activeIds: [] };
    if (condMods.extraPeCost > 0) {
      peCost += condMods.extraPeCost;
    }

    // Catalisador via Parareligiosidade (+2 PE)
    const isFearRitual = String(ritual.element || '').trim().toLowerCase() === 'medo';
    const activeCatalyst = (!isFearRitual && catalystOpt && catalystOpt.kind) ? catalystOpt : null;
    if (activeCatalyst && activeCatalyst.mode === 'parareligiosidade') {
      peCost += 2;
    }

    const elemMeta = getElementMeta(ritual.element);
    const resourceLabel = char.isPdOn ? 'PD' : 'PE';
    const mentalLabel = char.isPdOn ? 'Determinação (PD)' : 'Sanidade';
    const curPool = char.isPdOn
      ? (Number(char.currentPd ?? char.pd ?? 0) || 0)
      : ((char.currentPe !== undefined ? Number(char.currentPe) : Number(char.pe)) || 0);

    // ------------------------------------------------------------------------
    // PASSO 1: VERIFICAÇÃO DE PONTOS DE ESFORÇO / DETERMINAÇÃO
    // ------------------------------------------------------------------------
    if (curPool < peCost) {
      playSfx('insufficient-pe');
      showRitualToast(
        `${resourceLabel} insuficientes para conjurar este ritual!`,
        `${char.name} possui apenas <strong>${curPool} ${resourceLabel}</strong>, mas a versão <strong>${chosenVersion.name}</strong> de "${ritual.name}" exige <strong>${peCost} ${resourceLabel}</strong>${condMods.extraPeCost ? ' (inclui +1 Alquebrado)' : ''}.`,
        'error',
        `Disponível: ${curPool} ${resourceLabel} • Necessário: ${peCost} ${resourceLabel}`
      );
      return { success: false, reason: 'INSUFFICIENT_PE' };
    }

    // Consome Catalisador do inventário se selecionado
    let catalystSummaryTag = '';
    if (activeCatalyst) {
      if (activeCatalyst.mode === 'inventory' && Array.isArray(char.inventory)) {
        const idx = char.inventory.findIndex(it => it && (it.id === activeCatalyst.itemId)) !== -1
          ? char.inventory.findIndex(it => it && (it.id === activeCatalyst.itemId))
          : activeCatalyst.invIndex;
        if (idx >= 0 && char.inventory[idx]) {
          char.inventory.splice(idx, 1);
        }
      }
      const catNames = {
        perturbador: 'Catalisador Perturbador (+2 DT)',
        potencializador: 'Catalisador Potencializador (+1 dado de dano)',
        ampliador: 'Catalisador Ampliador (+1 alcance / 2x área)',
        prolongador: 'Catalisador Prolongador (2x duração)'
      };
      catalystSummaryTag = catNames[activeCatalyst.kind] || activeCatalyst.kind;
    }

    // ------------------------------------------------------------------------
    // PASSO 2: DEDUÇÃO DOS PONTOS DE ESFORÇO / DETERMINAÇÃO (+ LIMITE PE/TURNO)
    // ------------------------------------------------------------------------
    deductCharacterPe(char, peCost);
    if (window.TabletopTacticsEngine && typeof window.TabletopTacticsEngine.recordPeTurnSpend === 'function') {
      const peSt = window.TabletopTacticsEngine.recordPeTurnSpend(char, peCost);
      if (peSt && peSt.exceeded && typeof window.showToast === 'function') {
        window.showToast(`⚠️ <strong>Limite de PE/Turno excedido</strong> por ${char.name}: <strong>${peSt.spent}/${peSt.limit} ${resourceLabel}</strong> neste turno!`, 'warning');
      }
      if (window.tabletopApp && typeof window.tabletopApp.renderCrisPage1 === 'function' && window.state?.activeDossierId === char.id) {
        window.tabletopApp.renderCrisPage1(char);
      }
    }

    // Etapa 7: Se o ritual possui duração Sustentada, projeta Aura Elemental no token do conjurador!
    const rawDuration = String(chosenVersion.duration || ritual.duration || '').toLowerCase();
    if (rawDuration.includes('sustentad')) {
      char.sustainedElement = elemMeta.name;
      if (typeof window.saveLocalChar === 'function') {
        try { window.saveLocalChar(char.id, char); } catch (_) {}
      }
      if (typeof window.broadcastCharUpdate === 'function') {
        try { window.broadcastCharUpdate(char.id, char); } catch (_) {}
      }
      if (window.tabletopApp && typeof window.tabletopApp.syncTokenElementalAuras === 'function') {
        window.tabletopApp.syncTokenElementalAuras();
      }
    }

    // DT de Resistência do alvo (10 + Limite PE + PRE + Perturbador)
    const dtRes = getCharacterRitualDt(char);
    if (activeCatalyst && activeCatalyst.kind === 'perturbador') {
      dtRes.dt += 2;
    }
    // Regra Oficial Livro 1.3 p. 121: DT do Custo do Paranormal = 20 + PE gastos
    const dtCustoParanormal = 20 + peCost;

    // ------------------------------------------------------------------------
    // PASSO 3: O CUSTO DO PARANORMAL / INVOCANDO O MEDO (LIVRO 1.3 P. 121)
    // ------------------------------------------------------------------------
    let ocultismoRoll = { total: 0, output: 'Automático (Medo)', isCritical: false };
    let passedCusto = true;
    let sanLoss = 0;
    let permSanLoss = 0;
    let custoSummaryNote = '';

    if (isFearRitual) {
      // Invocando o Medo (Livro 1.3 p. 121): sem teste de Ocultismo; sofre dano mental = PE gastos + perde 1/2/3 SAN permanente!
      passedCusto = false;
      sanLoss = peCost;
      permSanLoss = versionKey === 'verdadeiro' ? 3 : (versionKey === 'discente' ? 2 : 1);
      deductCharacterSanity(char, sanLoss, permSanLoss);
      custoSummaryNote = `Invocando o Medo: -${sanLoss} ${mentalLabel} e -${permSanLoss} ${mentalLabel} Permanente`;
      playSfx('paranormal-failure');
      showRitualToast(
        `Invocando o Medo! ${char.name} pagou o tributo irreversível`,
        `Rituais de Medo não permitem teste do Custo do Paranormal: perdeu <strong>${sanLoss}</strong> de ${mentalLabel} e <strong>-${permSanLoss} permanente</strong>!`,
        'corruption',
        custoSummaryNote
      );
    } else {
      ocultismoRoll = rollOcultismo(char);
      passedCusto = ocultismoRoll.total >= dtCustoParanormal;
      if (!passedCusto) {
        // Regra Oficial Livro 1.3 p. 121: perde SAN igual aos PE gastos; se falhar por 5 ou mais, perde 1 ponto de SAN permanente!
        sanLoss = peCost;
        const failedByFiveOrMore = (dtCustoParanormal - ocultismoRoll.total) >= 5;
        permSanLoss = failedByFiveOrMore ? 1 : 0;
        deductCharacterSanity(char, sanLoss, permSanLoss);
        custoSummaryNote = `-${sanLoss} ${mentalLabel}${permSanLoss > 0 ? ` e -1 ${mentalLabel} Permanente (falha por 5+)` : ''}`;
        playSfx('paranormal-failure');
        showRitualToast(
          `O Paranormal cobrou seu preço! ${char.name} perdeu ${custoSummaryNote}`,
          `Falha no teste de Ocultismo (${ocultismoRoll.total} vs DT ${dtCustoParanormal} [20 + ${peCost} PE]).`,
          'corruption',
          custoSummaryNote
        );
      } else {
        playSfx('cast-success');
        showRitualToast(
          'Ritual conjurado com sucesso!',
          `<strong>${char.name}</strong> conjurou <strong>${ritual.name}</strong> (${chosenVersion.name}) resistindo ao Custo do Paranormal!`,
          'success',
          `Ocultismo: ${ocultismoRoll.total} vs DT ${dtCustoParanormal} • Custo: -${peCost} ${resourceLabel}`
        );
      }
    }

    // ------------------------------------------------------------------------
    // PASSO 4: ROLAGEM DE DANO / CURA / EFEITO DO RITUAL (+ POTENCIALIZADOR)
    // ------------------------------------------------------------------------
    let ritualText = `${chosenVersion.desc || ''} ${ritual.desc || ritual.description || ''}`;
    if (activeCatalyst && activeCatalyst.kind === 'potencializador') {
      ritualText = ritualText.replace(/\b(\d+)d(\d+)/, (_, cnt, sides) => `${parseInt(cnt, 10) + 1}d${sides}`);
    }
    const damageRoll = extractAndRollFormula(ritualText, ocultismoRoll.isCritical);

    // ------------------------------------------------------------------------
    // PASSO 5: LOG DE BATALHA, CHAT & BROADCAST SOCKETS
    // ------------------------------------------------------------------------
    const logTitle = passedCusto
      ? `${elemMeta.seal} [${char.name}] conjurou ${ritual.name} (${chosenVersion.name})`
      : `💀 [${char.name}] sofreu o Custo do Paranormal ao conjurar ${ritual.name}!`;

    const battleLogTotalBadge = passedCusto ? `DT ${dtRes.dt}` : `-${sanLoss}${permSanLoss ? ` (-${permSanLoss} perm)` : ''} ${char.isPdOn ? 'PD' : 'SAN'}`;

    const battleLogBody = `
      <div class="ritual-cast-log-card ${passedCusto ? 'success' : 'corruption'}">
        <div class="ritual-log-title">
          <span>${elemMeta.seal} ${ritual.name} (${chosenVersion.name})</span>
          <span class="ritual-log-status-badge ${passedCusto ? 'pass' : 'fail'}">
            ${passedCusto ? 'SUCESSO NO CUSTO' : (isFearRitual ? 'TRIBUTO DO MEDO' : 'PREÇO COBRADO')}
          </span>
        </div>
        <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">
          Elemento: <strong style="color: ${elemMeta.color}">${elemMeta.name}</strong> • 
          Círculo: <strong>${ritual.circle || '1º'}</strong> • 
          Resistência: <strong class="meta-highlight-dt">DT ${dtRes.dt}</strong> • 
          Custo: <strong class="meta-highlight-cost">-${peCost} ${resourceLabel}</strong>
          ${catalystSummaryTag ? ` • <strong style="color:#fdba74;">🧪 ${catalystSummaryTag}</strong>` : ''}
        </div>
        <div class="ritual-log-ocultismo-box">
          ${isFearRitual
            ? `<div class="ritual-log-san-loss">Invocando o Medo (Livro 1.3 p. 121): <strong>${custoSummaryNote}</strong></div>`
            : `Teste de Ocultismo: <strong>${ocultismoRoll.output}</strong> (vs DT Custo do Paranormal <span class="dt-highlight">${dtCustoParanormal}</span>)
               ${passedCusto
                 ? '<span style="color:#4ade80; margin-left:6px;">[Resistiu à Corrupção]</span>'
                 : `<div class="ritual-log-san-loss">Perdeu ${custoSummaryNote}</div>`
               }`
          }
        </div>
        ${damageRoll ? `
          <div class="ritual-log-damage">
            💥 Dano / Efeito: <strong>${damageRoll.total}</strong> <small>(${damageRoll.output})</small>
          </div>
        ` : ''}
        <div style="font-size: 11px; color: #cbd5e1; margin-top: 6px; font-style: italic;">
          ${chosenVersion.desc || ritual.desc || ritual.description || ''}
        </div>
      </div>
    `;

    // 1. Battle Log Oficial
    if (window.addBattleLogEntry && typeof window.addBattleLogEntry === 'function') {
      try {
        window.addBattleLogEntry(
          char.name,
          'roll-ritual',
          logTitle,
          battleLogBody,
          battleLogTotalBadge,
          ocultismoRoll.isCritical
        );
      } catch (e) {}
    }

    // 2. Dice Result Log (Painel lateral de dados)
    const diceLogContainer = (window.tabletopApp && window.tabletopApp.dom && window.tabletopApp.dom.diceResultLog) || document.getElementById('dice-result-log');
    if (diceLogContainer) {
      const entry = document.createElement('div');
      entry.className = 'dice-log-item';
      entry.innerHTML = `
        <div class="roll-title" style="color: ${passedCusto ? '#c084fc' : '#ef4444'}">${logTitle}</div>
        ${battleLogBody}
      `;
      diceLogContainer.prepend(entry);
    }

    // 3. Toast de Rolagem Central C.R.I.S (showCrisRollToast) + Feedback visual imediato na Mesa
    const rollToastFn = (typeof window.showCrisRollToast === 'function' ? window.showCrisRollToast : null)
      || (window.tabletopApp && typeof window.tabletopApp.showCrisRollToast === 'function' ? window.tabletopApp.showCrisRollToast : null);
    if (rollToastFn) {
      try {
        rollToastFn({
          author: char.name,
          title: `${elemMeta.seal} ${char.name} • ${ritual.name} (${chosenVersion.name})`,
          total: passedCusto ? `DT ${dtRes.dt}` : `-${sanLoss} ${char.isPdOn ? 'PD' : 'SAN'}`,
          dice: ocultismoRoll.dice || [],
          naturalDie: ocultismoRoll.naturalDie || 0,
          isCritical: Boolean(ocultismoRoll.isCritical),
          isFumble: Boolean(ocultismoRoll.isFumble),
          bonus: ocultismoRoll.bonus || 0,
          damageRoll: damageRoll
            ? { total: damageRoll.total, formula: `${damageRoll.formula} (${elemMeta.name})` }
            : { total: `-${peCost} ${resourceLabel}`, formula: `${elemMeta.name} • DT ${dtRes.dt}` },
          skipBattleLog: true
        });
      } catch (e) {}
    }

    if (typeof window.showToast === 'function') {
      const dmgBit = damageRoll ? ` • 💥 <strong>${damageRoll.total}</strong> (${damageRoll.formula})` : '';
      const custoBit = passedCusto ? `Ocultismo ${ocultismoRoll.total} ✓` : `Custo Falhou (-${sanLoss} ${char.isPdOn ? 'PD' : 'SAN'})`;
      window.showToast(
        `${elemMeta.seal} <strong>${ritual.name}</strong> (${chosenVersion.name}) — -${peCost} ${resourceLabel} • DT ${dtRes.dt}${dmgBit} • ${custoBit}`,
        passedCusto ? 'success' : 'warning',
        5500
      );
    }

    // 3.5 Se o ritual rolou dano e existe um Alvo Marcado (🎯) no mapa, oferece aplicar Dano Cheio ou Metade (Passou na DT)!
    const eng = window.state?.canvasEngine;
    if (damageRoll && damageRoll.total > 0 && eng?.targetedTokenId) {
      const tgtTok = eng.tokens.find(t => t.id === eng.targetedTokenId || t.character_id === eng.targetedTokenId);
      const tgtChar = tgtTok?.character_id ? window.state?.data?.characters?.[tgtTok.character_id] : null;
      if (tgtTok && (!tgtChar || tgtChar.id !== char.id)) {
        let rModal = document.getElementById('ordo-ritual-dmg-modal');
        if (!rModal) {
          rModal = document.createElement('div');
          rModal.id = 'ordo-ritual-dmg-modal';
          rModal.className = 'enigma-modal-backdrop';
          document.body.appendChild(rModal);
          rModal.addEventListener('click', (e) => { if (e.target === rModal) rModal.classList.remove('is-open'); });
        }
        const fullDmg = damageRoll.total;
        const halfDmg = Math.floor(fullDmg / 2);
        rModal.innerHTML = `
          <div class="enigma-modal-card" style="width:min(480px, 94vw);" role="dialog" aria-modal="true">
            <div class="enigma-modal-header">
              <div>
                <div style="font-size:10px; letter-spacing:1.2px; color:${elemMeta.color}; text-transform:uppercase; font-weight:700;">
                  ${elemMeta.seal} RITUAL DE ${elemMeta.name.toUpperCase()} // RESISTÊNCIA DT ${dtRes.dt}
                </div>
                <h3 style="margin:2px 0 0; font-family:Oswald,sans-serif; font-size:17px; color:#f8fafc;">
                  ${ritual.name} → 🎯 ${tgtTok.name}
                </h3>
              </div>
              <button type="button" class="enigma-modal-close" id="btn-close-rit-dmg">✕</button>
            </div>
            <div class="enigma-modal-body" style="padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
              <div class="sah-status-strip">
                Rolagem (${damageRoll.formula}): <strong>${fullDmg} de dano (${elemMeta.name})</strong> • Resistência do alvo: <strong>DT ${dtRes.dt}</strong>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                <button type="button" class="btn-sah-danger" id="btn-rit-dmg-full">💥 Falhou na DT (-${fullDmg} PV)</button>
                <button type="button" class="btn-sah-gold" id="btn-rit-dmg-half">🛡️ Passou na DT (-${halfDmg} PV)</button>
              </div>
            </div>
          </div>
        `;
        const applyRitDmg = (amt, note) => {
          if (tgtChar) {
            const cur = Number(tgtChar.currentPv ?? tgtChar.hp ?? 0);
            const next = Math.max(0, cur - amt);
            tgtChar.currentPv = next;
            tgtChar.hp = next;
            tgtTok.hp = next;
            if (typeof window.saveLocalChar === 'function') window.saveLocalChar(tgtChar.id, tgtChar);
            if (typeof window.broadcastCharUpdate === 'function') window.broadcastCharUpdate(tgtChar.id, tgtChar);
          } else {
            tgtTok.hp = Math.max(0, (Number(tgtTok.hp) || 0) - amt);
          }
          eng.requestRender();
          window.addBattleLogEntry?.(char.name, 'roll-ritual', `${elemMeta.seal} Dano de ${ritual.name} em ${tgtTok.name}`, `${note}: <strong>-${amt} PV</strong> em ${tgtTok.name}.`, `-${amt} PV`, false);
          window.showToast?.(`${elemMeta.seal} -${amt} PV aplicados em ${tgtTok.name}!`, 'warning');
          rModal.classList.remove('is-open');
          window.TabletopTacticsEngine?.flushPendingAutoEndTurn?.();
        };
        rModal.querySelector('#btn-close-rit-dmg')?.addEventListener('click', () => {
          rModal.classList.remove('is-open');
          window.TabletopTacticsEngine?.flushPendingAutoEndTurn?.();
        });
        rModal.querySelector('#btn-rit-dmg-full')?.addEventListener('click', () => applyRitDmg(fullDmg, `Falhou na DT ${dtRes.dt}`));
        rModal.querySelector('#btn-rit-dmg-half')?.addEventListener('click', () => applyRitDmg(halfDmg, `Passou na DT ${dtRes.dt} (½ dano)`));
        rModal.classList.add('is-open');
      }
    }

    // 4. Broadcast via Sockets para a mesa
    if (window.broadcastSocketAction && typeof window.broadcastSocketAction === 'function') {
      try {
        window.broadcastSocketAction({
          type: 'RITUAL_CAST',
          charId: char.id,
          characterName: char.name,
          ritualName: ritual.name,
          versionName: chosenVersion.name,
          peCost: peCost,
          dtResistencia: dtRes.dt,
          passedParanormalCost: passedCusto,
          sanityLost: sanLoss,
          damageRoll: damageRoll ? damageRoll.total : null,
          element: elemMeta.name
        });
      } catch (e) {}
    }

    // 5. BroadcastChannel C.R.I.S
    const bc = (window.state && window.state.crisBroadcastChannel) || null;
    if (bc) {
      try {
        bc.postMessage({
          type: 'BATTLE_LOG_ENTRY',
          author: char.name,
          typeKey: 'roll-ritual',
          title: logTitle,
          body: battleLogBody,
          total: battleLogTotalBadge,
          isCrit: ocultismoRoll.isCritical,
          timestamp: Date.now()
        });
      } catch (e) {}
    }

    // Contabiliza Ação Padrão / Completa do turno em combate ativo
    if (window.TabletopTacticsEngine && typeof window.TabletopTacticsEngine.consumeTurnAction === 'function') {
      const execStr = String(ritual.execution || ritual.execucao || '').toLowerCase();
      const actionKind = execStr.includes('completa') ? 'full' : (execStr.includes('movimento') ? 'move' : 'standard');
      window.TabletopTacticsEngine.consumeTurnAction(char.id, actionKind);
    }

    return {
      success: true,
      passedCusto,
      peCost,
      sanLoss,
      ocultismoRoll,
      damageRoll
    };
  }

  // --------------------------------------------------------------------------
  // 8. RENDERIZADOR DA LISTA DE RITUAIS (ABA 3: #dossier-card -> .page-3)
  // --------------------------------------------------------------------------

  function renderRitualsList(char, targetContainer = null) {
    let container = targetContainer;
    if (!container) {
      container = document.querySelector('#dossier-card .page-3 #cris-rituals-list') || 
                  document.getElementById('cris-rituals-list');
    }
    if (!container) return;

    if (!char) {
      container.innerHTML = '<div class="cris-empty-msg">Nenhum personagem selecionado.</div>';
      return;
    }

    // Atualiza a DT de rituais no cabeçalho
    const dtInfo = getCharacterRitualDt(char);
    char.rituals_dt = dtInfo.dt;

    const dtHeaderVal = document.getElementById('cris-rituals-dt') || document.getElementById('cris-rituals-dt-val');
    if (dtHeaderVal) {
      dtHeaderVal.textContent = dtInfo.dt;
      dtHeaderVal.title = dtInfo.formula;
    }

    const dtHeaderCalc = document.getElementById('cris-rituals-dt-calc');
    if (dtHeaderCalc) {
      dtHeaderCalc.textContent = `(10 + PE/Turno ${dtInfo.peTurn} + PRE ${dtInfo.pre})`;
    }

    // Filtro de busca de rituais
    let query = '';
    const filterInput = document.getElementById('filter-rituals-input');
    if (filterInput) {
      query = filterInput.value.toLowerCase().trim();
    } else if (window.state && window.state.crisFilters && window.state.crisFilters.rituals) {
      query = window.state.crisFilters.rituals.toLowerCase().trim();
    }

    const rituals = (char.rituals || []).filter(rit => {
      if (!query) return true;
      const name = (rit.name || '').toLowerCase();
      const desc = (rit.desc || rit.description || '').toLowerCase();
      const elem = (rit.element || '').toLowerCase();
      return name.includes(query) || desc.includes(query) || elem.includes(query);
    });

    container.innerHTML = '';

    if (rituals.length === 0) {
      container.innerHTML = `
        <div class="cris-empty-msg rituals-empty" style="text-align: center; padding: 24px 16px; color: #64748b; font-family: var(--font-mono, monospace);">
          ${query ? 'Nenhum ritual corresponde à busca.' : 'Nenhum ritual cadastrado. Clique em "+ Novo Ritual" para canalizar o Paranormal.'}
        </div>
      `;
      return;
    }

    const listWrapper = document.createElement('div');
    listWrapper.className = 'cris-rituals-engine-list';

    rituals.forEach((rit, idx) => {
      const elemMeta = getElementMeta(rit.element);
      const versions = getRitualVersions(rit);
      const card = document.createElement('div');
      card.className = `cris-ritual-card ${elemMeta.className} open`;
      card.dataset.ritualIdx = idx;

      // Estado local da versão selecionada no card (default: 'padrao')
      let selectedVersionKey = 'padrao';
      const activeSysBook = getActiveSystemBook(char);
      const isFearCard = String(rit.element || '').trim().toLowerCase() === 'medo';
      const availCatalysts = (activeSysBook === 'sobrevivendo_ao_horror' && !isFearCard)
        ? getAvailableCatalystsForChar(char)
        : [];
      const sahCardBadge = rit.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="bestiary-sah-badge">SaH</span>' : '';

      card.innerHTML = `
        <!-- Cabeçalho do Ritual -->
        <div class="cris-ritual-head">
          <div class="cris-ritual-title-group">
            <span class="cris-ritual-chevron">▶</span>
            <span class="elem-seal-badge ${elemMeta.className}">
              <span>${elemMeta.seal}</span>
              <span>${elemMeta.name}</span>
            </span>
            <span class="circle-badge">${rit.circle || '1º Círculo'}</span>
            <span class="cris-ritual-name" title="${rit.name}">${rit.name}${sahCardBadge}</span>
          </div>
          <div class="cris-ritual-badges-right">
            <span class="cost-pill">${rit.cost || versions.padrao.label}</span>
          </div>
        </div>

        <!-- Corpo com Metadados, Seletor de Versão e Ação -->
        <div class="cris-ritual-body">
          <div class="cris-ritual-meta-grid">
            <div>Execução: <strong>${rit.execution || 'Padrão'}</strong></div>
            <div>Alcance: <strong>${rit.range || 'Curto'}</strong></div>
            <div>Duração: <strong>${rit.duration || 'Instantânea'}</strong></div>
            <div>Alvo: <strong>${rit.target || '1 ser'}</strong></div>
            <div>Resistência: <strong class="meta-highlight-dt">${rit.resistance || 'Vontade anula'} (DT ${dtInfo.dt})</strong></div>
            <div>Custo Paranormal: <strong class="meta-highlight-cost">DT ${versions.baseParanormalDt} (Ocultismo)</strong></div>
          </div>

          <div class="cris-ritual-desc">
            ${highlightFormulas(rit.desc || rit.description || 'Nenhuma descrição informada.')}
          </div>

          <!-- Seletor de Versão (Padrão, Discente, Verdadeiro) -->
          <div class="ritual-version-selector-container">
            <div class="ritual-version-header">
              <span class="ritual-version-label">⚡ Selecionar Versão de Conjuração:</span>
              <span class="paranormal-dt-hint">Custo do Outro Lado: DT ${versions.baseParanormalDt}</span>
            </div>
            <div class="ritual-versions-bar">
              <button class="btn-ritual-version active" data-version="padrao" type="button">
                <span class="ver-title">✦ Padrão</span>
                <span class="ver-cost">${versions.padrao.label}</span>
              </button>
              <button class="btn-ritual-version" data-version="discente" type="button">
                <span class="ver-title">✦ Discente</span>
                <span class="ver-cost">${versions.discente.label}</span>
              </button>
              <button class="btn-ritual-version" data-version="verdadeiro" type="button">
                <span class="ver-title">✦ Verdadeiro</span>
                <span class="ver-cost">${versions.verdadeiro.label}</span>
              </button>
            </div>
            <div class="version-selected-desc" id="v-desc-${idx}">
              ${versions.padrao.desc || 'Versão padrão do ritual.'}
            </div>
          </div>

          ${availCatalysts.length > 0 ? `
          <div class="ritual-catalyst-bar" style="margin: 8px 0; padding: 7px 9px; border-radius: 6px; background: rgba(194,65,12,0.16); border: 1px solid rgba(251,146,60,0.4); display: flex; flex-direction: column; gap: 4px;">
            <label style="font-size: 10.5px; font-weight: 700; color: #fdba74;">🧪 Catalisador Ritualístico (Sobrevivendo ao Horror):</label>
            <select class="ritual-catalyst-select" style="background: #0f172a; color: #f8fafc; border: 1px solid rgba(251,146,60,0.45); border-radius: 5px; padding: 4px 7px; font-size: 11px;">
              <option value="">— Nenhum catalisador (conjuração normal) —</option>
              ${availCatalysts.map((c, ci) => `<option value="${ci}">${c.label}</option>`).join('')}
            </select>
          </div>
          ` : ''}

          <!-- Barra de Ações & Botão Conjurar -->
          <div class="cris-ritual-actions-row">
            <div class="ritual-pe-indicator">
              <span>Seu ${char.isPdOn ? 'PD' : 'PE'}:</span>
              <strong class="cur-pe-display-val">${char.isPdOn ? `${char.currentPd ?? char.pd ?? 0} / ${char.maxPd ?? 1}` : `${(char.currentPe !== undefined ? char.currentPe : char.pe) || 0} / ${char.max_pe || char.maxPe || 1}`}</strong>
            </div>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              ${activeSysBook === 'sobrevivendo_ao_horror' ? `
                <button class="btn-sah-complex-cast" type="button" style="background:rgba(8,145,178,0.22); border:1px solid rgba(34,211,238,0.55); color:#a5f3fc; border-radius:6px; padding:6px 10px; font-size:11px; font-weight:700; cursor:pointer;" title="Conjuração Complexa em 3 Rodadas (Sobrevivendo ao Horror p. 114)">🕯️ 3 Rodadas</button>
              ` : ''}
              <button class="btn-cast-ritual-auto" type="button">
                <span>⚡ Conjurar (${versions.padrao.cost} ${char.isPdOn ? 'PD' : 'PE'})</span>
              </button>
            </div>
          </div>
        </div>
      `;

      // ----------------------------------------------------------------------
      // Handlers do Card
      // ----------------------------------------------------------------------
      const head = card.querySelector('.cris-ritual-head');
      head.addEventListener('click', () => {
        card.classList.toggle('open');
      });

      const versionBtns = card.querySelectorAll('.btn-ritual-version');
      const vDescBox = card.querySelector(`#v-desc-${idx}`);
      const castBtn = card.querySelector('.btn-cast-ritual-auto');

      function updateVersionUI(verKey) {
        selectedVersionKey = verKey;
        versionBtns.forEach(btn => {
          btn.classList.toggle('active', btn.dataset.version === verKey);
        });
        const vData = versions[verKey] || versions.padrao;
        if (vDescBox) vDescBox.textContent = vData.desc;
        if (castBtn) {
          castBtn.innerHTML = `<span>⚡ Conjurar (${vData.cost} PE)</span>`;
          const curPeVal = (char.currentPe !== undefined ? Number(char.currentPe) : Number(char.pe)) || 0;
          if (curPeVal < vData.cost) {
            castBtn.classList.add('insufficient-pe');
          } else {
            castBtn.classList.remove('insufficient-pe');
          }
        }
      }

      versionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          playSfx('click');
          updateVersionUI(btn.dataset.version);
        });
      });

      castBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const catSel = card.querySelector('.ritual-catalyst-select');
        const chosenCat = (catSel && catSel.value !== '') ? availCatalysts[parseInt(catSel.value, 10)] : null;
        castRitual(char, rit, selectedVersionKey, chosenCat);
        // Re-renderiza a lista caso tenha consumido um catalisador do inventário
        renderRitualsList(char, container);
      });

      const complexBtn = card.querySelector('.btn-sah-complex-cast');
      if (complexBtn) {
        complexBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.SahSubsystemsEngine) {
            window.SahSubsystemsEngine.startComplexCast(char, rit);
            window.SahSubsystemsEngine.openSahModal(char, 'complexa');
          }
        });
      }

      listWrapper.appendChild(card);
    });

    container.appendChild(listWrapper);
  }

  function highlightFormulas(text) {
    if (!text) return '';
    return text.replace(/(\d+d\d+(?:\s*[+-]\s*\d+)?)/g, '<span class="formula-dice">$1</span>');
  }

  // --------------------------------------------------------------------------
  // 8.5. GRIMÓRIO OFICIAL DE RITUAIS (CATÁLOGO DOS LIVROS OFICIAIS)
  // --------------------------------------------------------------------------

  let grimoireState = {
    search: '',
    element: 'all',
    circle: 'all',
    book: 'ALL',
    targetChar: null
  };

  function ensureGrimoireModal() {
    let modal = document.getElementById('cris-grimoire-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'cris-grimoire-modal';
    modal.className = 'cris-grimoire-backdrop';
    modal.style.display = 'none';

    modal.innerHTML = `
      <div class="cris-grimoire-dialog" role="dialog" aria-modal="true" aria-labelledby="grimoire-title">
        <!-- Top header -->
        <div class="cris-grimoire-header">
          <div class="cris-grimoire-title-wrap">
            <div class="cris-grimoire-kicker">C.R.I.S // ARQUIVOS CONFIDENCIAIS DA ORDO REALITAS</div>
            <h2 id="grimoire-title" class="cris-grimoire-title">📖 GRIMÓRIO OFICIAL DE RITUAIS</h2>
            <div class="cris-grimoire-subtitle" id="grimoire-subtitle-txt">Acervo canônico completo do Outro Lado com custos e aprimoramentos</div>
          </div>
          <button id="btn-close-grimoire" class="cris-grimoire-close" type="button" title="Fechar Grimório (Esc)">✕</button>
        </div>

        <!-- Controls / Filters -->
        <div class="cris-grimoire-controls">
          <div class="cris-grimoire-search-row">
            <span class="cris-grimoire-search-icon">🔍</span>
            <input type="text" id="grimoire-search-input" class="cris-grimoire-search" placeholder="Buscar por nome, elemento, círculo ou efeito..." autocomplete="off" />
          </div>

          <div class="cris-grimoire-filters-bar">
            <div class="cris-grimoire-filter-group">
              <span class="grimoire-filter-lbl">Elemento:</span>
              <div class="grimoire-filter-pills" id="grimoire-elem-filters">
                <button class="grimoire-pill active" data-elem="all" type="button">Todos</button>
                <button class="grimoire-pill pill-sangue" data-elem="sangue" type="button">🩸 Sangue</button>
                <button class="grimoire-pill pill-morte" data-elem="morte" type="button">⏳ Morte</button>
                <button class="grimoire-pill pill-energia" data-elem="energia" type="button">⚡ Energia</button>
                <button class="grimoire-pill pill-conhecimento" data-elem="conhecimento" type="button">👁️ Conhecimento</button>
                <button class="grimoire-pill pill-medo" data-elem="medo" type="button">💀 Medo</button>
                <button class="grimoire-pill" id="grimoire-pill-sah" data-elem="sah" type="button" style="display:none; border-color:rgba(251,146,60,0.65); color:#fdba74;">☣️ Exclusivos SaH</button>
              </div>
            </div>

            <div class="cris-grimoire-filter-group">
              <span class="grimoire-filter-lbl">Círculo:</span>
              <div class="grimoire-filter-pills" id="grimoire-circle-filters">
                <button class="grimoire-pill active" data-circle="all" type="button">Todos</button>
                <button class="grimoire-pill" data-circle="1" type="button">1º Círculo</button>
                <button class="grimoire-pill" data-circle="2" type="button">2º Círculo</button>
                <button class="grimoire-pill" data-circle="3" type="button">3º Círculo</button>
                <button class="grimoire-pill" data-circle="4" type="button">4º Círculo</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Meta status row -->
        <div class="cris-grimoire-count-bar">
          <span id="grimoire-count-text">Exibindo 40 rituais</span>
          <span id="grimoire-target-badge" class="grimoire-target-badge">Agente: Dante</span>
        </div>

        <!-- Catalog List -->
        <div class="cris-grimoire-body" id="grimoire-rituals-catalog-list">
          <!-- Injetado dinamicamente -->
        </div>

        <!-- Footer -->
        <div class="cris-grimoire-footer">
          <span class="grimoire-footer-tip">💡 Clique em <strong>+ Aprender Ritual</strong> para adicionar diretamente à aba Rituais do seu Agente.</span>
          <button id="btn-grimoire-footer-close" class="btn-cris-outline" type="button">Concluir & Fechar</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Eventos do modal
    const closeBtn = modal.querySelector('#btn-close-grimoire');
    const footerClose = modal.querySelector('#btn-grimoire-footer-close');
    const searchInput = modal.querySelector('#grimoire-search-input');
    const elemPills = modal.querySelectorAll('#grimoire-elem-filters .grimoire-pill');
    const circlePills = modal.querySelectorAll('#grimoire-circle-filters .grimoire-pill');

    const handleClose = () => closeGrimoireModal();
    if (closeBtn) closeBtn.addEventListener('click', handleClose);
    if (footerClose) footerClose.addEventListener('click', handleClose);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) handleClose();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display !== 'none') {
        handleClose();
      }
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        grimoireState.search = e.target.value.toLowerCase().trim();
        renderGrimoireCatalog();
      });
    }

    elemPills.forEach(pill => {
      pill.addEventListener('click', () => {
        elemPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        grimoireState.element = pill.dataset.elem || 'all';
        renderGrimoireCatalog();
      });
    });

    circlePills.forEach(pill => {
      pill.addEventListener('click', () => {
        circlePills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        grimoireState.circle = pill.dataset.circle || 'all';
        renderGrimoireCatalog();
      });
    });

    return modal;
  }

  function openGrimoireModal(targetChar = null) {
    const modal = ensureGrimoireModal();
    const char = targetChar || getCurrentActiveCharacter();
    grimoireState.targetChar = char;

    const targetBadge = modal.querySelector('#grimoire-target-badge');
    if (targetBadge) {
      if (char) {
        targetBadge.textContent = `Vinculando ao Agente: ${char.name || 'Agente Selecionado'}`;
        targetBadge.style.display = 'inline-block';
      } else {
        targetBadge.textContent = `Nenhum agente ativo (Modo Consulta)`;
        targetBadge.style.display = 'inline-block';
      }
    }

    modal.style.display = 'flex';
    document.body.classList.add('cris-modal-open');

    renderGrimoireCatalog();

    const searchInput = modal.querySelector('#grimoire-search-input');
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 50);
    }
  }

  function closeGrimoireModal() {
    const modal = document.getElementById('cris-grimoire-modal');
    if (modal) {
      modal.style.display = 'none';
    }
    document.body.classList.remove('cris-modal-open');
  }

  function isRitualLearned(char, ritualDef) {
    if (!char || !char.rituals || !Array.isArray(char.rituals)) return false;
    const defName = String(ritualDef.name).trim().toLowerCase();
    const defId = ritualDef.id ? String(ritualDef.id).toLowerCase() : '';
    return char.rituals.some(r => {
      const rName = String(r.name || '').trim().toLowerCase();
      const rId = r.id ? String(r.id).toLowerCase() : '';
      return rName === defName || (defId && rId === defId);
    });
  }

  function learnRitual(char, ritualDef) {
    if (!char) {
      showRitualToast('Erro: Selecione um personagem para aprender o ritual.', 'error');
      return;
    }
    if (!char.rituals) char.rituals = [];

    if (isRitualLearned(char, ritualDef)) {
      showRitualToast(`O agente ${char.name} já conhece o ritual ${ritualDef.name}!`, 'info');
      return;
    }

    const newRitual = {
      id: ritualDef.id || ('rit_' + Date.now()),
      name: ritualDef.name,
      element: ritualDef.element,
      circle: `${ritualDef.circle}º Círculo`,
      cost: ritualDef.cost || `${ritualDef.circle} PE`,
      exec: ritualDef.execution || 'Padrão',
      execution: ritualDef.execution || 'Padrão',
      range: ritualDef.range || 'Pessoal',
      target: ritualDef.target || 'Você',
      duration: ritualDef.duration || 'Cena',
      resistance: ritualDef.resistance || 'Nenhuma',
      damage: ritualDef.damageFormula || '',
      damageFormula: ritualDef.damageFormula || '',
      desc: ritualDef.description,
      description: ritualDef.description,
      discente: ritualDef.discente || null,
      verdadeiro: ritualDef.verdadeiro || null,
      sourceBook: ritualDef.sourceBook || 'ordem_1_3'
    };

    char.rituals.push(newRitual);

    // Salva e sincroniza
    syncCharacterState(char, 'rituals', 0, char.rituals.length);

    // Re-renderiza Aba 3 se estiver visível
    renderRitualsList(char);

    // Re-renderiza o catálogo do grimório para refletir o novo status
    renderGrimoireCatalog();

    // Efeito sonoro e feedback
    playSfx('cast');
    showRitualToast(`📖 Ritual "${ritualDef.name}" (${ritualDef.element}) aprendido com sucesso por ${char.name}!`, 'success');

    if (window.addBattleLogEntry && typeof window.addBattleLogEntry === 'function') {
      window.addBattleLogEntry(
        char.name || 'Agente',
        'chat-msg',
        'Ritual Aprendido',
        `Aprendeu o ritual oficial: <strong>${ritualDef.name}</strong> (${ritualDef.circle}º Círculo • ${ritualDef.element}).`,
        '',
        false
      );
    }
  }

  function forgetRitual(char, ritualDef) {
    if (!char || !char.rituals) return;
    const defName = String(ritualDef.name).trim().toLowerCase();
    const idx = char.rituals.findIndex(r => String(r.name || '').trim().toLowerCase() === defName);
    if (idx !== -1) {
      char.rituals.splice(idx, 1);
      syncCharacterState(char, 'rituals', 0, char.rituals.length);
      renderRitualsList(char);
      renderGrimoireCatalog();
      showRitualToast(`Ritual "${ritualDef.name}" removido do dossiê de ${char.name}.`, 'info');
    }
  }

  function renderGrimoireCatalog() {
    const listContainer = document.getElementById('grimoire-rituals-catalog-list');
    const countText = document.getElementById('grimoire-count-text');
    if (!listContainer) return;

    const rawCatalog = window.OfficialRitualsCatalog || [];
    const activeSystemBook = getActiveSystemBook(grimoireState.targetChar);
    const catalog = rawCatalog.filter(rit => isRitualAllowedInSystem(rit, activeSystemBook));

    const sahPillBtn = document.getElementById('grimoire-pill-sah');
    if (sahPillBtn) {
      const sahCount = catalog.filter(r => r.sourceBook === 'sobrevivendo_ao_horror').length;
      sahPillBtn.style.display = (activeSystemBook === 'sobrevivendo_ao_horror') ? 'inline-flex' : 'none';
      sahPillBtn.textContent = `☣️ Exclusivos SaH (${sahCount})`;
    }
    if (activeSystemBook !== 'sobrevivendo_ao_horror' && grimoireState.element === 'sah') {
      grimoireState.element = 'all';
      document.querySelectorAll('#grimoire-elem-filters .grimoire-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.elem === 'all');
      });
    }

    // Atualiza contadores dinâmicos das pílulas de elemento
    const elemCounts = { all: catalog.length, sangue: 0, morte: 0, energia: 0, conhecimento: 0, medo: 0 };
    catalog.forEach(r => {
      const elList = Array.isArray(r.elements) ? r.elements : [r.element];
      elList.forEach(el => {
        const key = String(el || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (elemCounts[key] !== undefined) elemCounts[key]++;
      });
    });
    const labelsMap = {
      all: `Todos (${elemCounts.all})`,
      sangue: `🩸 Sangue (${elemCounts.sangue})`,
      morte: `⏳ Morte (${elemCounts.morte})`,
      energia: `⚡ Energia (${elemCounts.energia})`,
      conhecimento: `👁️ Conhecimento (${elemCounts.conhecimento})`,
      medo: `💀 Medo (${elemCounts.medo})`
    };
    document.querySelectorAll('#grimoire-elem-filters .grimoire-pill').forEach(p => {
      const k = p.dataset.elem;
      if (labelsMap[k]) p.textContent = labelsMap[k];
    });
    const subTxt = document.getElementById('grimoire-subtitle-txt');
    if (subTxt) {
      subTxt.textContent = activeSystemBook === 'sobrevivendo_ao_horror'
        ? `${catalog.length} rituais canônicos (82 Livro Básico v1.3 + 16 Sobrevivendo ao Horror)`
        : `${catalog.length} rituais canônicos oficiais (Livro Básico Ordem Paranormal v1.3)`;
    }

    if (!catalog.length) {
      listContainer.innerHTML = `
        <div class="cris-empty-msg" style="text-align: center; padding: 40px; color: #94a3b8;">
          Nenhum ritual catalogado encontrado. Verifique se <code>official-rituals-catalog.js</code> foi carregado.
        </div>
      `;
      return;
    }

    const { search, element, circle, targetChar } = grimoireState;

    const filtered = catalog.filter(rit => {
      // Element / SaH filter
      if (element === 'sah') {
        if (rit.sourceBook !== 'sobrevivendo_ao_horror') return false;
      } else if (element !== 'all') {
        const elList = (Array.isArray(rit.elements) ? rit.elements : [rit.element])
          .map(x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
        if (!elList.includes(element)) return false;
      }

      // Circle filter
      if (circle !== 'all') {
        const cNum = parseInt(circle, 10);
        if (rit.circle !== cNum) return false;
      }

      // Search term
      if (search) {
        const nameMatch = (rit.name || '').toLowerCase().includes(search);
        const descMatch = (rit.description || '').toLowerCase().includes(search);
        const elemMatch = (rit.element || '').toLowerCase().includes(search);
        const dmgMatch = (rit.damageFormula || '').toLowerCase().includes(search);
        const discenteMatch = rit.discente && rit.discente.text && rit.discente.text.toLowerCase().includes(search);
        const verdadeiroMatch = rit.verdadeiro && rit.verdadeiro.text && rit.verdadeiro.text.toLowerCase().includes(search);
        if (!nameMatch && !descMatch && !elemMatch && !dmgMatch && !discenteMatch && !verdadeiroMatch) {
          return false;
        }
      }

      return true;
    });

    if (countText) {
      countText.textContent = `Exibindo ${filtered.length} de ${catalog.length} rituais oficiais`;
    }

    if (!filtered.length) {
      listContainer.innerHTML = `
        <div class="cris-empty-msg" style="text-align: center; padding: 48px 16px; color: #94a3b8; font-family: var(--font-mono, monospace);">
          🔍 Nenhum ritual encontrado com os filtros selecionados.<br>
          <span style="font-size: 12px; color: #64748b; margin-top: 6px; display: inline-block;">Experimente buscar por outro nome ou limpar os filtros de elemento e círculo.</span>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'cris-grimoire-cards-grid';

    filtered.forEach(rit => {
      const elemMeta = getElementMeta(rit.element);
      const learned = isRitualLearned(targetChar, rit);

      const card = document.createElement('div');
      card.className = `cris-grimoire-card ${elemMeta.className} ${learned ? 'is-learned' : ''}`;

      card.innerHTML = `
        <div class="grimoire-card-head">
          <div class="grimoire-elem-badge ${elemMeta.className}">
            <span class="grimoire-elem-seal">${elemMeta.seal}</span>
            <span class="grimoire-elem-name">${elemMeta.name}</span>
          </div>
          <div class="grimoire-card-tags">
            <span class="grimoire-tag circle-tag">${rit.circle}º Círculo</span>
            <span class="grimoire-tag cost-tag">${rit.cost}</span>
            ${rit.damageFormula ? `<span class="grimoire-tag damage-tag">⚡ ${rit.damageFormula}</span>` : ''}
          </div>
        </div>

        <h3 class="grimoire-card-title">${rit.name}${rit.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="bestiary-sah-badge">SaH</span>' : ''}</h3>

        <div class="grimoire-meta-grid">
          <div class="grimoire-meta-item"><span>Execução:</span> <strong>${rit.execution || 'Padrão'}</strong></div>
          <div class="grimoire-meta-item"><span>Alcance:</span> <strong>${rit.range || 'Pessoal'}</strong></div>
          <div class="grimoire-meta-item"><span>Alvo:</span> <strong>${rit.target || 'Você'}</strong></div>
          <div class="grimoire-meta-item"><span>Duração:</span> <strong>${rit.duration || 'Cena'}</strong></div>
          <div class="grimoire-meta-item full-row"><span>Resistência:</span> <strong>${rit.resistance || 'Nenhuma'}</strong></div>
        </div>

        <div class="grimoire-card-desc">
          ${highlightFormulas(rit.description)}
        </div>

        ${(rit.discente || rit.verdadeiro) ? `
          <div class="grimoire-upgrades-box">
            ${rit.discente ? `
              <div class="grimoire-upgrade-row">
                <span class="upgrade-lbl discente-lbl">DISCENTE (${rit.discente.cost}):</span>
                <span class="upgrade-txt">${highlightFormulas(rit.discente.text)}</span>
              </div>
            ` : ''}
            ${rit.verdadeiro ? `
              <div class="grimoire-upgrade-row">
                <span class="upgrade-lbl verdadeiro-lbl">VERDADEIRO (${rit.verdadeiro.cost}):</span>
                <span class="upgrade-txt">${highlightFormulas(rit.verdadeiro.text)}</span>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div class="grimoire-card-actions">
          ${learned ? `
            <div class="grimoire-learned-badge">
              <span>✓ Já no Dossiê</span>
            </div>
            <button class="btn-grimoire-remove" type="button" title="Esquecer este ritual">✕ Esquecer</button>
          ` : `
            <button class="btn-grimoire-learn" type="button">
              <span>➕ Aprender Ritual</span>
            </button>
          `}
        </div>
      `;

      // Eventos do card
      const learnBtn = card.querySelector('.btn-grimoire-learn');
      if (learnBtn) {
        learnBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          learnRitual(targetChar || getCurrentActiveCharacter(), rit);
        });
      }

      const removeBtn = card.querySelector('.btn-grimoire-remove');
      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          forgetRitual(targetChar || getCurrentActiveCharacter(), rit);
        });
      }

      grid.appendChild(card);
    });

    listContainer.appendChild(grid);
  }


  // --------------------------------------------------------------------------
  // 9. INICIALIZAÇÃO & HOOKS DE INTEGRAÇÃO
  // --------------------------------------------------------------------------

  function init() {
    // 1. Hook para filtro de rituais na Aba 3
    const filterInput = document.getElementById('filter-rituals-input');
    if (filterInput) {
      filterInput.addEventListener('input', () => {
        const activeChar = getCurrentActiveCharacter();
        if (activeChar) {
          renderRitualsList(activeChar);
        }
      });
    }

    // 2. Hook para botões do Grimório Oficial
    const bindGrimoireBtn = (el) => {
      if (!el || el.dataset.grimoireBound) return;
      el.dataset.grimoireBound = 'true';
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openGrimoireModal();
      });
    };

    bindGrimoireBtn(document.getElementById('btn-open-grimoire'));
    bindGrimoireBtn(document.getElementById('btn-open-grimoire-action'));
    document.querySelectorAll('[data-action="open-grimoire"]').forEach(bindGrimoireBtn);

    // Auto-injeta botão do Grimório se não existir na view
    const injectGrimoireButtonIfNeeded = () => {
      const headerRow = document.querySelector('#subview-rituais .rituals-header-row');
      if (headerRow && !document.getElementById('btn-open-grimoire')) {
        const btn = document.createElement('button');
        btn.id = 'btn-open-grimoire';
        btn.className = 'btn-cris-purple';
        btn.type = 'button';
        btn.innerHTML = '📖 Grimório Oficial';
        btn.title = 'Abrir acervo dos 40 rituais oficiais';
        headerRow.appendChild(btn);
        bindGrimoireBtn(btn);
      }
    };
    injectGrimoireButtonIfNeeded();

    // 3. Hook para troca de abas na ficha (quando clica em "RITUAIS")
    const subtabRitualsBtn = document.querySelector('.cris-subtab-btn[data-subtab="rituais"]');
    if (subtabRitualsBtn) {
      subtabRitualsBtn.addEventListener('click', () => {
        injectGrimoireButtonIfNeeded();
        const activeChar = getCurrentActiveCharacter();
        if (activeChar) {
          setTimeout(() => renderRitualsList(activeChar), 30);
        }
      });
    }

    // 4. Hook no dossier render
    if (window.tabletopApp) {
      const originalRenderDossier = window.tabletopApp.renderDossier;
      if (typeof originalRenderDossier === 'function') {
        window.tabletopApp.renderDossier = function (charId) {
          const res = originalRenderDossier.apply(this, arguments);
          try {
            injectGrimoireButtonIfNeeded();
            const char = (window.state && window.state.data && window.state.data.characters && window.state.data.characters[charId]) || null;
            if (char) {
              renderRitualsList(char);
            }
          } catch (e) {}
          return res;
        };
      }
    }

    // 5. Renderiza imediatamente se já houver ficha ativa
    const activeChar = getCurrentActiveCharacter();
    if (activeChar) {
      renderRitualsList(activeChar);
    }
  }

  function getCurrentActiveCharacter() {
    if (window.state && window.state.data && window.state.data.characters && window.state.activeDossierId) {
      return window.state.data.characters[window.state.activeDossierId];
    }
    if (window.state && window.state.currentChar) {
      return window.state.currentChar;
    }
    if (window.CrisSheetState && window.CrisSheetState.character) {
      return window.CrisSheetState.character;
    }
    if (window.tabletopApp && typeof window.tabletopApp.getActiveCharacter === 'function') {
      return window.tabletopApp.getActiveCharacter();
    }
    if (window.state && window.state.data && window.state.data.characters) {
      const chars = Object.values(window.state.data.characters);
      const player = chars.find(c => c.category === 'player' || (!c.category && c.type !== 'monster'));
      if (player) return player;
      return chars[0] || null;
    }
    return null;
  }

  // --------------------------------------------------------------------------
  // 10. EXPORTAÇÃO GLOBAL
  // --------------------------------------------------------------------------

  const RitualsEngine = {
    ELEMENT_METADATA,
    getElementMeta,
    getCircleNumber,
    getCharacterRitualDt,
    getRitualVersions,
    rollOcultismo,
    rollSanityLoss,
    extractAndRollFormula,
    deductCharacterPe,
    deductCharacterSanity,
    castRitual,
    renderRitualsList,
    playSfx,
    showRitualToast,
    ensureGrimoireModal,
    openGrimoireModal,
    closeGrimoireModal,
    renderGrimoireCatalog,
    learnRitual,
    forgetRitual,
    isRitualLearned,
    init
  };

  window.RitualsEngine = RitualsEngine;

  // Garante que changeCharacterVital seja acessível globalmente
  if (!window.changeCharacterVital && window.tabletopApp && window.tabletopApp.changeCharacterVital) {
    window.changeCharacterVital = window.tabletopApp.changeCharacterVital;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
