/**
 * ============================================================================
 * SAH SUBSYSTEMS ENGINE — PACOTE D (SOBREVIVENDO AO HORROR v1.3)
 * Ordo Realitas VTT
 *
 * Implementa 100% dos subsistemas táticos exclusivos de Sobrevivendo ao Horror:
 * 1. Pontos de Determinação (PD — p. 104): cálculo por classe/estágio, barra
 *    unificada substituindo SAN+PE, conversor de dano mental (criaturas e visões)
 *    e Custo do Paranormal dobrado em PD.
 * 2. Nível de Experiência (1–20) vs NEX (0%–99%) (p. 98–103): separação de
 *    competência mundana e exposição paranormal, gatilhos de ganho de NEX
 *    (dobrado em Monstruoso) e Alterações Gerais/Elementais por NEX (25%–90%).
 * 3. Medo em Jogo & Tabela 2.2 de Efeitos de Medo (2d10 — p. 87–89): 6 Visões
 *    de Medo, Ambiente Horripilante, rolagem 2d10 cumulativa (+1/uso na cena),
 *    salto de efeitos repetidos, aplicação automática de condições, Acalmar
 *    (DT +5/uso) e Se Entregar para o Medo (2d10+5).
 * 4. Perseguições (p. 90–91, Tabela 2.3): rastreador multi-agente (2/3/5/7
 *    sucessos), Cortar Caminho, Esforço Extra (Nd4 PV), Criar Obstáculo (-5 DT),
 *    Despistar, Sacrifício e Eventos 1d20.
 * 5. Furtividade & Visibilidade (p. 92–93, Tabela 2.4): medidor individual
 *    (0 a 3+) e do Grupo (>=5 expõe vis>=1), Esconder-se, Distrair (DT +5/uso),
 *    Chamar Atenção e Eventos 1d20.
 * 6. Fabricação em Campo (p. 94, Tabela 2.5): bancada com DT por Categoria
 *    (15 a 35), Profissão (Armeiro/Químico/Engenheiro), verificação de Kit (-5),
 *    Item Improvisado (-5 DT, 1 cena) e 1 vs 2 ações de manutenção.
 * 7. Conjuração Complexa em 3 Rodadas & Desastres Paranormais 1d8 (p. 114–118):
 *    1ª Etapa (Símbolo Elemental -1d20), 2ª Etapa (Componentes +1d20 ou
 *    Catalisador), 3ª Etapa (Invocação DT 20+PE), Extrapolando os Limites
 *    (+PRE limite PE, +1 círculo), Ritual Desconhecido (+5 DT) e Tabela 1d8.
 *
 * Isolamento Estrito: 100% oculto e inerte em campanhas 'ordem_1_3'.
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.SahSubsystemsEngine = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const SAH_CAMPAIGN_IDS = new Set(['quarentena', 'ord-109', 'sobrevivendo', 'panacea']);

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

  function getArsenalCatalog() {
    if (root && root.OFFICIAL_ARSENAL_CATALOG) return root.OFFICIAL_ARSENAL_CATALOG;
    if (typeof require === 'function') {
      try { return require('./official-arsenal-catalog.js'); } catch (_) {}
    }
    return null;
  }

  function getActiveSystemBook(charOverride = null) {
    if (root && root.BestiaryEngine && typeof root.BestiaryEngine.getActiveSystemBook === 'function') {
      return root.BestiaryEngine.getActiveSystemBook();
    }
    if (isBrowser) {
      try {
        const params = new URLSearchParams(window.location.search);
        const qSys = (params.get('system') || params.get('mode_rules') || '').toLowerCase();
        if (qSys.includes('sobrevivendo') || qSys === 'sah') return 'sobrevivendo_ao_horror';
        if (qSys === 'ordem_1_3' || qSys === 'comum') return 'ordem_1_3';
        const qCamp = (params.get('campaign') || '').trim().toLowerCase();
        if (SAH_CAMPAIGN_IDS.has(qCamp) || qCamp.startsWith('quarentena_')) return 'sobrevivendo_ao_horror';
      } catch (_) {}
      if (window.state) {
        const gm = String(window.state.activeGameMode || '').toLowerCase();
        if (gm.includes('sobrevivendo') || gm === 'sah') return 'sobrevivendo_ao_horror';
        const cid = String(window.state.activeCampaignId || window.state.campaignId || '').toLowerCase();
        if (SAH_CAMPAIGN_IDS.has(cid) || cid.startsWith('quarentena_')) return 'sobrevivendo_ao_horror';
      }
    }
    if (charOverride && (charOverride.class === 'Sobrevivente' || charOverride.className === 'Sobrevivente' || charOverride.isSobrevivendoAoHorror)) {
      return 'sobrevivendo_ao_horror';
    }
    return 'ordem_1_3';
  }

  function isSahActive(charOverride = null) {
    return getActiveSystemBook(charOverride) === 'sobrevivendo_ao_horror';
  }

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1;
  }

  function rollFormulaSimple(formula) {
    const clean = String(formula || '').trim();
    if (/^\d+$/.test(clean)) {
      const flat = parseInt(clean, 10) || 0;
      return { total: flat, rolls: [flat], bonus: 0, formula: clean };
    }
    const m = clean.match(/(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/i);
    if (!m) return { total: 1, rolls: [1], bonus: 0, formula: clean || '1' };
    const count = Math.max(1, parseInt(m[1], 10));
    const sides = Math.max(1, parseInt(m[2], 10));
    const sign = m[3] === '-' ? -1 : 1;
    const bonus = m[4] ? sign * parseInt(m[4], 10) : 0;
    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const r = sides === 1 ? 1 : rollDie(sides);
      rolls.push(r);
      sum += r;
    }
    return { total: Math.max(0, sum + bonus), rolls, bonus, formula: clean };
  }

  // ==========================================================================
  // 1. PONTOS DE DETERMINAÇÃO (PD — SaH p. 104) & NÍVEL DE EXPERIÊNCIA (p. 98)
  // ==========================================================================
  function parseSurvivorStage(char) {
    const rawStage = parseInt(char?.survivorStage ?? char?.stage, 10);
    if (!isNaN(rawStage) && rawStage >= 1) return Math.min(5, rawStage);
    const nexStr = String(char?.nex || '');
    const m = nexStr.match(/est[aá]gio\s*(\d+)/i);
    if (m) return Math.max(1, Math.min(5, parseInt(m[1], 10)));
    const lvl = parseInt(char?.experienceLevel, 10);
    if (!isNaN(lvl) && lvl >= 1) return Math.min(5, lvl);
    return 1;
  }

  function getEffectiveLevel(char) {
    if (!char) return 1;
    const cls = String(char.class || char.className || 'Combatente');
    if (cls === 'Sobrevivente') {
      return parseSurvivorStage(char);
    }
    if (char.useExperienceLevel) {
      return Math.max(1, Math.min(20, parseInt(char.experienceLevel, 10) || 1));
    }
    const nexNum = parseInt(String(char.nex || '5%').replace(/\D/g, ''), 10);
    if (isNaN(nexNum) || nexNum <= 5) return 1;
    if (nexNum >= 99) return 20;
    return Math.max(1, Math.min(20, Math.floor(nexNum / 5)));
  }

  function getExposureNexPercent(char) {
    if (!char) return 0;
    if (char.useExperienceLevel && char.exposureNex !== undefined) {
      return Math.max(0, Math.min(99, parseInt(char.exposureNex, 10) || 0));
    }
    if (String(char.class || char.className) === 'Sobrevivente' && char.exposureNex === undefined) {
      return 0;
    }
    const nexNum = parseInt(String(char.nex || '0').replace(/\D/g, ''), 10);
    return isNaN(nexNum) ? 0 : Math.max(0, Math.min(99, nexNum));
  }

  function calcMaxPd(char) {
    if (!char) return 8;
    const cls = String(char.class || char.className || 'Especialista').trim();
    const pre = Number(char.attributes?.pre ?? char.attributes?.PRE ?? 1) || 0;
    const lvl = getEffectiveLevel(char);
    const extraLevels = Math.max(0, lvl - 1);

    let basePd = 8;
    if (cls === 'Combatente') {
      basePd = (6 + pre) + extraLevels * (3 + pre);
    } else if (cls === 'Especialista') {
      basePd = (8 + pre) + extraLevels * (4 + pre);
    } else if (cls === 'Ocultista') {
      basePd = (10 + pre) + extraLevels * (5 + pre);
    } else if (cls === 'Sobrevivente') {
      basePd = (4 + pre) + extraLevels * 2;
    } else {
      basePd = (6 + pre) + extraLevels * (3 + pre);
    }

    const powerPeBonus = Number(char._powerBonusPe) || 0;
    return Math.max(1, basePd + powerPeBonus);
  }

  function togglePdMode(char, enabled) {
    if (!char) return null;
    const turnOn = Boolean(enabled);
    char.isPdOn = turnOn;
    if (turnOn) {
      const computedMax = calcMaxPd(char);
      char.maxPd = computedMax;
      if (char.currentPd === undefined || char.currentPd === null || char.currentPd > computedMax) {
        char.currentPd = computedMax;
      }
      char.pd = char.currentPd;
    }
    return {
      isPdOn: char.isPdOn,
      currentPd: char.currentPd,
      maxPd: char.maxPd
    };
  }

  function stepDownDieSides(sides) {
    if (sides >= 12) return 10;
    if (sides >= 10) return 8;
    if (sides >= 8) return 6;
    if (sides >= 6) return 4;
    return 1;
  }

  /**
   * Converte dano mental para a regra de Pontos de Determinação (SaH p. 104):
   * - 'creature': reduz o passo de cada dado (d10->d8->d6->d4->1) e divide a quantidade pela metade (arredondado para cima). Ex: 9d8 -> 5d6; 8d6 -> 4d4.
   * - 'fear_vision': reduz apenas o passo de cada dado em 1 passo. Ex: 4d8 -> 4d6; 1d6 -> 1d4; 1d4 -> 1.
   */
  function convertMentalDamageFormulaToPd(formula, sourceType = 'creature') {
    const clean = String(formula || '').trim();
    const m = clean.match(/(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/i);
    if (!m) return clean || '1';
    const origCount = Math.max(1, parseInt(m[1], 10));
    const origSides = Math.max(2, parseInt(m[2], 10));
    const bonusPart = m[3] && m[4] ? `${m[3]}${m[4]}` : '';

    const newCount = sourceType === 'creature' ? Math.ceil(origCount / 2) : origCount;
    const newSides = stepDownDieSides(origSides);
    if (newSides === 1) {
      const flatBonus = m[3] && m[4] ? (m[3] === '-' ? -parseInt(m[4], 10) : parseInt(m[4], 10)) : 0;
      return String(Math.max(1, newCount + flatBonus));
    }
    return `${newCount}d${newSides}${bonusPart}`;
  }

  // ==========================================================================
  // 2. SEPARANDO NÍVEL & NEX + ALTERAÇÕES POR NEX (SaH p. 98–103)
  // ==========================================================================
  const EXPOSURE_EVENTS = {
    branda: { label: 'Exposição Branda (Contato Indireto)', gain: 0 },
    moderada: { label: 'Exposição Moderada (Membrana Danificada / Item)', gain: 1 },
    profunda: { label: 'Exposição Profunda (Criatura até VD 300)', gain: 2 },
    total: { label: 'Exposição Total (Membrana Arruinada / VD 300+)', gain: 5 },
    ritual: { label: 'Aprender Ritual (+1% por Círculo)', gain: 1 }
  };

  function toggleExperienceLevelSplit(char, enabled) {
    if (!char) return null;
    char.useExperienceLevel = Boolean(enabled);
    if (char.useExperienceLevel) {
      if (!char.experienceLevel) {
        char.experienceLevel = getEffectiveLevel(char);
      }
      if (char.exposureNex === undefined || char.exposureNex === null) {
        const parsed = parseInt(String(char.nex || '0').replace(/\D/g, ''), 10);
        char.exposureNex = isNaN(parsed) ? 0 : Math.min(99, parsed);
      }
      recalculateVitalsFromExperienceLevel(char);
    }
    return {
      useExperienceLevel: char.useExperienceLevel,
      experienceLevel: char.experienceLevel,
      exposureNex: char.exposureNex
    };
  }

  function recalculateVitalsFromExperienceLevel(char) {
    if (!char) return;
    const ce = getCrisEngine();
    const lvl = getEffectiveLevel(char);
    const cls = String(char.class || char.className || 'Combatente');
    if (cls === 'Sobrevivente') {
      char.peTurn = 1;
      char.pe_per_turn = 1;
    } else {
      char.peTurn = lvl;
      char.pe_per_turn = lvl;
    }
    if (ce && typeof ce.calcMaxVitals === 'function') {
      const equivNex = cls === 'Sobrevivente' ? `Estágio ${lvl}` : `${Math.min(99, lvl * 5 === 100 ? 99 : lvl * 5)}%`;
      const vit = ce.calcMaxVitals(cls, equivNex, {
        con: char.attributes?.con ?? char.attributes?.VIG ?? 1,
        pre: char.attributes?.pre ?? char.attributes?.PRE ?? 1
      });
      if (vit) {
        char.maxPv = vit.maxPv + (Number(char._powerBonusPv) || 0);
        char.max_hp = char.maxPv;
        char.currentPv = Math.min(char.currentPv ?? char.hp ?? char.maxPv, char.maxPv);
        char.hp = char.currentPv;

        char.maxPe = vit.maxPe + (Number(char._powerBonusPe) || 0);
        char.max_pe = char.maxPe;
        char.currentPe = Math.min(char.currentPe ?? char.pe ?? char.maxPe, char.maxPe);
        char.pe = char.currentPe;

        char.maxSan = vit.maxSan;
        char.max_san = char.maxSan;
        char.currentSan = Math.min(char.currentSan ?? char.san ?? char.maxSan, char.maxSan);
        char.san = char.currentSan;
      }
    }
    if (char.isPdOn) {
      char.maxPd = calcMaxPd(char);
      char.currentPd = Math.min(char.currentPd ?? char.maxPd, char.maxPd);
      char.pd = char.currentPd;
    }
  }

  function applyExposureEvent(char, eventKey, circle = 1) {
    if (!char) return null;
    const ev = EXPOSURE_EVENTS[eventKey] || EXPOSURE_EVENTS.moderada;
    let delta = eventKey === 'ritual' ? Math.max(1, Math.min(4, parseInt(circle, 10) || 1)) : ev.gain;
    const isMonstruoso = String(char.track || char.trackName || '').trim().toLowerCase() === 'monstruoso';
    if (isMonstruoso && delta > 0) {
      delta *= 2; // Regra Oficial Trilha Monstruoso (SaH p. 16): dobro de NEX sempre que se expõe!
    }
    const prev = getExposureNexPercent(char);
    const next = Math.max(0, Math.min(99, prev + delta));
    char.exposureNex = next;
    if (!char.useExperienceLevel) {
      char.nex = `${next}%`;
    }
    return {
      previousNex: prev,
      newNex: next,
      gained: next - prev,
      doubledByMonstruoso: isMonstruoso && delta > 0,
      alterations: getNexAlterationsForChar(char)
    };
  }

  const NEX_ALTERATIONS = {
    general: [
      { nex: 25, title: 'NEX 25% — Presságios do Outro Lado', effect: 'Pode rolar Ocultismo destreinado (ou +2 se treinado), mas sofre -5 em Diplomacia, Enganação ou Intimidação.' },
      { nex: 35, title: 'NEX 35% — Escolhido pelo Acaso', effect: 'Soma 1 atributo (exceto PRE) nos PE/PD totais, mas sofre -5 em Atletismo, Fortitude ou Reflexos.' },
      { nex: 50, title: 'NEX 50% — Limiar da Afinidade', effect: 'Mais Outro Lado do que Realidade: desenvolve Afinidade Elemental ao Transcender e manifesta marcas visuais.' }
    ],
    sangue: [
      { nex: 60, title: 'Sangue 60% — Fome & Intensidade', effect: '+1d20 em Sobrevivência e imune a calor/frio extremos; não pode mais escolher 10 em testes.' },
      { nex: 75, title: 'Sangue 75% — Anatomia Predatória', effect: 'Conjura Aprimorar Físico em si (-1 PE se já conhece); sofre -1d20 em Ciências, Medicina e Tecnologia.' },
      { nex: 90, title: 'Sangue 90% — Devorar', effect: 'Conjura Forma Monstruosa (-1 PE; +2 PE suprime penalidades); penalidade mental sobe para -2d20.' }
    ],
    morte: [
      { nex: 60, title: 'Morte 60% — Percepção Espiral', effect: '+1d20 em Iniciativa e Reflexos; sofre -1d20 em Diplomacia e Intuição.' },
      { nex: 75, title: 'Morte 75% — Silêncio Cinzento', effect: 'Conjura Velocidade Mortal (-1 PE se já conhece); penalidade sobe para -2d20 em Diplomacia, Intuição, Enganação e Intimidação.' },
      { nex: 90, title: 'Morte 90% — Fora do Tempo', effect: 'Imune a surpreendido e declara ações após seres de Iniciativa menor; perde 3 PE/PD na 1ª interação social da cena.' }
    ],
    conhecimento: [
      { nex: 60, title: 'Conhecimento 60% — Visão de Sigilos', effect: 'Efeito permanente de Terceiro Olho (-1 PE se já conhece); fica permanentemente Ofuscado.' },
      { nex: 75, title: 'Conhecimento 75% — Correntes Visíveis', effect: 'Efeito permanente de Detecção de Ameaças; penalidade de Ofuscado aumenta para -2d20.' },
      { nex: 90, title: 'Conhecimento 90% — Cego pela Verdade', effect: 'Conjura Vidência sem superfície (-1 PE); fora de escuridão fica Cego em vez de Ofuscado.' }
    ],
    energia: [
      { nex: 60, title: 'Energia 60% — Ruído & Sorte', effect: 'Conjura Coincidência Forçada (-1 PE); rola 1d6 de Caos no início de cada cena.' },
      { nex: 75, title: 'Energia 75% — Plasma Metamórfico', effect: 'Conjura Tela de Ruído (-1 PE); efeitos da tabela 1d6 de Caos escalam para o patamar de 75%.' },
      { nex: 90, title: 'Energia 90% — Transmissão Viva', effect: 'Conjura Salto Fantasma (-1 PE), dispensa fala em rituais e ganha +2 DT digitando em eletrônico; Caos em escala máxima.' }
    ]
  };

  function getNexAlterationsForChar(char) {
    if (!char) return [];
    const isMonstruoso = String(char.track || char.trackName || '').trim().toLowerCase() === 'monstruoso';
    const nexVal = (char.useExperienceLevel || isMonstruoso)
      ? getExposureNexPercent(char)
      : parseInt(String(char.nex || '0').replace(/\D/g, ''), 10) || 0;

    const unlocked = NEX_ALTERATIONS.general.filter(a => nexVal >= a.nex);
    const aff = String(char.affinity || char.monstruosoElement || '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (aff && NEX_ALTERATIONS[aff]) {
      unlocked.push(...NEX_ALTERATIONS[aff].filter(a => nexVal >= a.nex));
    }
    return unlocked;
  }

  // ==========================================================================
  // 3. MEDO EM JOGO & TABELA 2.2: EFEITOS DE MEDO (2d10 — SaH p. 87–89)
  // ==========================================================================
  const FEAR_VISIONS = [
    { id: 'inquietante', name: 'Visão Inquietante', formula: '1d4', dt: 15, saveMode: 'none', desc: 'Cadáver em quarto ou restos de ritual.' },
    { id: 'perturbadora', name: 'Visão Perturbadora', formula: '1d6', dt: 20, saveMode: 'half', desc: 'Cena de crime violenta ou altar ritualístico.' },
    { id: 'assustadora', name: 'Visão Assustadora', formula: '2d6', dt: 25, saveMode: 'half', desc: 'Indício claro de criatura do Outro Lado.' },
    { id: 'sinistra', name: 'Visão Sinistra', formula: '4d4', dt: 30, saveMode: 'half', desc: 'Sangue brotando de parede maciça ou cadáver se movendo.' },
    { id: 'macabra', name: 'Visão Macabra', formula: '4d8', dt: 35, saveMode: 'half', desc: 'Paredes de carne pulsante, horror indiscutível.' },
    { id: 'aterrorizante', name: 'Visão Aterrorizante', formula: '4d12', dt: 40, saveMode: 'half', desc: 'Criaturas impossíveis devastando a realidade.' }
  ];

  const FEAR_EFFECTS_TABLE_2D10 = [
    { roll: 2, id: 'encorajamento', name: 'Encorajamento', condition: null, healPerLevel: 1, desc: 'Recupera 1 ponto de SAN/PD por 5% de NEX (ou nível) e recebe +1d20 em um teste até o fim da cena!' },
    { roll: 3, id: 'surto_adrenalina', name: 'Surto de Adrenalina', condition: null, desc: '+5 em testes de ataque e rolagens de dano até o fim da cena; ações que não sejam agredir exigem Vontade DT 20.' },
    { roll: 4, id: 'hesitacao', name: 'Hesitação', condition: 'atordoado', desc: 'Você gagueja e vacila: fica Atordoado por 1 rodada.' },
    { roll: 5, id: 'fraqueza', name: 'Fraqueza', condition: 'fraco', desc: 'Você passa mal e começa a suar frio: fica Fraco (-1d20 em AGI, FOR e VIG).' },
    { roll: 6, id: 'lapso', name: 'Lapso', condition: 'frustrado', desc: 'Sua memória recente falha e fica nebulosa: você fica Frustrado (-1d20 em INT e PRE).' },
    { roll: 7, id: 'ansiedade', name: 'Ansiedade', condition: null, desc: 'Nervosismo extremo: falha automaticamente no próximo teste que fizer (ou gaste 1 ação padrão inútil para limpar).' },
    { roll: 8, id: 'desorientacao', name: 'Desorientação', condition: 'desprevenido', desc: 'Dificuldade de compreender onde está: você fica Desprevenido (-5 Defesa, -1d20 Reflexos).' },
    { roll: 9, id: 'desespero', name: 'Desespero', condition: null, desc: 'Tristeza e culpa avassaladoras: falha automaticamente em qualquer teste de Vontade.' },
    { roll: 10, id: 'histeria', name: 'Histeria', condition: 'abalado', desc: 'Ri ou chora descontroladamente por 1d4 rodadas: sofre -1d20 em todos os testes.' },
    { roll: 11, id: 'abalo', name: 'Abalo', condition: 'abalado', desc: 'Tremendo e ofegante: você fica Abalado (-1d20 em testes).' },
    { roll: 12, id: 'alucinacao', name: 'Alucinação', condition: null, desc: 'Vultos e vozes distorcidas: se o maior d20 rolado em qualquer teste for ímpar, o teste falha automaticamente.' },
    { roll: 13, id: 'susto', name: 'Susto', condition: 'apavorado', desc: 'Arfa de forma incontrolável: você fica Apavorado (-2d20 em perícias e deve fugir).' },
    { roll: 14, id: 'confusao', name: 'Confusão', condition: 'confuso', desc: 'Perde o controle das ações: você fica Confuso (role 1d6 no início do turno).' },
    { roll: 15, id: 'paralisia', name: 'Paralisia', condition: 'paralisado', desc: 'Congela de terror: fica Paralisado por 1d4 rodadas e depois Abalado.' },
    { roll: 16, id: 'pavor', name: 'Pavor', condition: 'apavorado', desc: 'Pânico total: gasta todas as ações fugindo; ações de concentração têm 50% de falha; se encurralado, não realiza ações.' },
    { roll: 17, id: 'desmaio', name: 'Desmaio', condition: 'inconsciente', desc: 'Sua mente desliga por choque: você cai Inconsciente.' },
    { roll: 18, id: 'trauma', name: 'Trauma', condition: 'paralisado', traumaAttrRoll: true, desc: 'Fica Paralisado e rola 1d6: de 1 a 5 perde 1 ponto permanente no atributo sorteado (6 = sem perda de atributo).' },
    { roll: 19, id: 'loucura', name: 'Loucura', condition: null, madness: true, desc: 'Sua mente sucumbe ao terror: você entra em Enlouquecendo!' },
    { roll: 20, id: 'choque_sistemico', name: 'Choque Sistêmico', condition: 'morrendo', systemicShock: true, desc: 'Colapso cardiorrespiratório: você cai imediatamente a 0 PV e Morrendo!' }
  ];

  function applyMentalDamageToChar(char, amount, isFromFear = true) {
    if (!char) return { applied: 0, reachedZero: false };
    let dmg = Math.max(0, Math.floor(amount));
    if (isFromFear && amount > 0) {
      dmg = Math.max(1, dmg); // Regra Oficial SaH p. 87: mínimo de 1 ponto de dano mental em situações de medo!
    }
    if (dmg <= 0) return { applied: 0, reachedZero: false };

    if (char.isPdOn) {
      const prevPd = Number(char.currentPd ?? char.pd ?? char.maxPd ?? 0);
      const nextPd = Math.max(0, prevPd - dmg);
      char.currentPd = nextPd;
      char.pd = nextPd;
      return { applied: dmg, pool: 'PD', prev: prevPd, current: nextPd, reachedZero: nextPd === 0 };
    }

    const prevSan = Number(char.currentSan ?? char.san ?? char.maxSan ?? 0);
    const nextSan = Math.max(0, prevSan - dmg);
    char.currentSan = nextSan;
    char.san = nextSan;
    return { applied: dmg, pool: 'SAN', prev: prevSan, current: nextSan, reachedZero: nextSan === 0 };
  }

  function restoreMentalPool(char, amount) {
    if (!char) return 0;
    const gain = Math.max(0, Math.floor(amount));
    if (char.isPdOn) {
      const maxPd = char.maxPd || calcMaxPd(char);
      const prev = Number(char.currentPd ?? char.pd ?? 0);
      char.currentPd = Math.min(maxPd, prev + gain);
      char.pd = char.currentPd;
      if (char.currentPd > 0) char.activeFearEffects = [];
      return char.currentPd - prev;
    }
    const maxSan = Number(char.maxSan ?? char.max_san ?? 1);
    const prev = Number(char.currentSan ?? char.san ?? 0);
    char.currentSan = Math.min(maxSan, prev + gain);
    char.san = char.currentSan;
    if (char.currentSan > 0) char.activeFearEffects = [];
    return char.currentSan - prev;
  }

  function triggerFearVision(char, visionId, forcedSaveTotal = null) {
    if (!char) return null;
    const vision = FEAR_VISIONS.find(v => v.id === visionId) || FEAR_VISIONS[1];
    const ce = getCrisEngine();
    const saveRoll = forcedSaveTotal !== null
      ? { total: forcedSaveTotal, output: String(forcedSaveTotal) }
      : (ce ? ce.rollSkill(char, 'Vontade', 0) : { total: rollDie(20), output: '1d20' });

    const passed = saveRoll.total >= vision.dt;
    const effFormula = char.isPdOn
      ? convertMentalDamageFormulaToPd(vision.formula, 'fear_vision')
      : vision.formula;

    const rolled = rollFormulaSimple(effFormula);
    let finalDmg = rolled.total;
    if (passed) {
      finalDmg = vision.saveMode === 'none' ? 0 : Math.max(1, Math.floor(rolled.total / 2));
    } else {
      finalDmg = Math.max(1, rolled.total);
    }

    const dmgRes = applyMentalDamageToChar(char, finalDmg, true);
    let autoFearEffect = null;
    if (dmgRes.reachedZero && finalDmg > 0) {
      autoFearEffect = rollFearEffect2d10(char);
    }
    return {
      vision,
      effectiveFormula: effFormula,
      saveRoll,
      passed,
      rawDamage: rolled.total,
      finalDamage: dmgRes.applied,
      pool: dmgRes.pool || (char.isPdOn ? 'PD' : 'SAN'),
      reachedZero: dmgRes.reachedZero,
      autoFearEffect
    };
  }

  function rollFearEffect2d10(char, options = {}) {
    if (!char) return null;
    char.activeFearEffects = Array.isArray(char.activeFearEffects) ? char.activeFearEffects : [];
    const prevCount = parseInt(char.sceneFearCount, 10) || 0;
    const surrenderBonus = options.surrender ? 5 : 0;

    const d1 = options.fixedDice ? options.fixedDice[0] : rollDie(10);
    const d2 = options.fixedDice ? options.fixedDice[1] : rollDie(10);
    const sceneMod = prevCount + surrenderBonus;
    let total = d1 + d2 + sceneMod;
    if (!options.surrender) {
      char.sceneFearCount = prevCount + 1;
    }

    let lookupRoll = Math.max(2, Math.min(20, total));
    // Regra Oficial SaH p. 88: caso role um efeito que já possui, recebe o próximo efeito na tabela!
    while (lookupRoll < 20 && char.activeFearEffects.includes(FEAR_EFFECTS_TABLE_2D10.find(e => e.roll === lookupRoll)?.id)) {
      lookupRoll++;
    }

    const entry = FEAR_EFFECTS_TABLE_2D10.find(e => e.roll === lookupRoll) || FEAR_EFFECTS_TABLE_2D10[FEAR_EFFECTS_TABLE_2D10.length - 1];
    if (!char.activeFearEffects.includes(entry.id)) {
      char.activeFearEffects.push(entry.id);
    }

    const tc = getTokenConditions();
    let extraNote = '';

    if (entry.condition && tc) {
      tc.addCondition(char, entry.condition);
    }
    if (entry.healPerLevel) {
      const healAmt = getEffectiveLevel(char) * entry.healPerLevel;
      const healed = restoreMentalPool(char, healAmt);
      extraNote = `Recuperou +${healed} ${char.isPdOn ? 'PD' : 'SAN'}!`;
    }
    if (entry.traumaAttrRoll) {
      const attrRoll = options.fixedTraumaDie || rollDie(6);
      const attrMap = {
        1: { key: 'dex', label: 'Agilidade' },
        2: { key: 'str', label: 'Força' },
        3: { key: 'int', label: 'Intelecto' },
        4: { key: 'pre', label: 'Presença' },
        5: { key: 'con', label: 'Vigor' }
      };
      if (attrMap[attrRoll] && char.attributes) {
        const k = attrMap[attrRoll].key;
        char.attributes[k] = (parseInt(char.attributes[k], 10) || 1) - 1;
        extraNote = `1d6 = ${attrRoll}: Perdeu -1 permanente em ${attrMap[attrRoll].label}!`;
      } else {
        extraNote = `1d6 = 6: Escapou de perda permanente de atributo!`;
      }
    }
    if (entry.madness) {
      char.madnessMode = true;
    }
    if (entry.systemicShock) {
      char.currentPv = 0;
      char.hp = 0;
      char.deathMode = true;
    }

    return {
      d1,
      d2,
      modifier: sceneMod,
      rawTotal: total,
      effectiveRoll: lookupRoll,
      effect: entry,
      extraNote
    };
  }

  function performCalmAction(healerChar, targetChar, skillName = 'Diplomacia', forcedRoll = null) {
    if (!targetChar) return null;
    const calmUses = parseInt(targetChar.sceneCalmCount, 10) || 0;
    const dt = 15 + calmUses * 5; // SaH p. 88: DT aumenta em +5 para cada vez acalmado na mesma cena!
    const ce = getCrisEngine();
    const actor = healerChar || targetChar;
    const roll = forcedRoll !== null
      ? { total: forcedRoll, output: String(forcedRoll) }
      : (ce ? ce.rollSkill(actor, skillName, 0) : { total: rollDie(20), output: '1d20' });

    const passed = roll.total >= dt;
    if (passed) {
      targetChar.sceneCalmCount = calmUses + 1;
      restoreMentalPool(targetChar, 1);
    }
    return { passed, dt, roll, newCalmCount: targetChar.sceneCalmCount || calmUses };
  }

  function surrenderToFear(char) {
    if (!char || char.surrenderedToFearSession) {
      return { success: false, reason: 'ALREADY_USED_IN_SESSION' };
    }
    char.surrenderedToFearSession = true;
    const secondEffect = rollFearEffect2d10(char, { surrender: true });
    char._pendingSurrenderRecovery = true;
    return { success: true, secondEffect };
  }

  function resolveSurrenderNextRoundRecovery(char) {
    if (!char) return null;
    const lvl = getEffectiveLevel(char);
    const recRoll = rollFormulaSimple(`${lvl}d4`);
    const healed = restoreMentalPool(char, recRoll.total);
    const tc = getTokenConditions();
    if (tc) {
      tc.removeCondition(char, 'paralisado');
      tc.removeCondition(char, 'inconsciente');
    }
    char._pendingSurrenderRecovery = false;
    return { formula: `${lvl}d4`, rolled: recRoll.total, healed };
  }

  // ==========================================================================
  // 4. PERSEGUIÇÕES (SaH p. 90–91, TABELA 2.3)
  // ==========================================================================
  const CHASE_EVENTS_TABLE = [
    { min: 1, max: 8, type: 'none', name: 'Caminho Livre', skill: null, dt: 0, desc: 'Nenhum evento inesperado nesta rodada.' },
    { min: 9, max: 10, type: 'obstacle', name: 'Obstáculo: Entulhos no Caminho', skill: 'Atletismo', dt: 15, desc: 'Força/Atletismo DT 15 no início da rodada; falha impõe -2d20 na corrida.' },
    { min: 11, max: 12, type: 'obstacle', name: 'Obstáculo: Piso Escorregadio', skill: 'Acrobacia', dt: 20, desc: 'Acrobacia DT 20; falha impõe -2d20 no teste da perseguição.' },
    { min: 13, max: 14, type: 'obstacle', name: 'Obstáculo: Entulho Rolando!', skill: 'Reflexos', dt: 20, desc: 'Reflexos DT 20; falha impõe -2d20 no teste da perseguição.' },
    { min: 15, max: 15, type: 'obstacle', name: 'Obstáculo: Multidão Bloqueando', skill: 'Intimidação', dt: 20, desc: 'Intimidação DT 20; falha impõe -2d20 no teste da perseguição.' },
    { min: 16, max: 17, type: 'shortcut', name: 'Atalho: Passagem Pesada', skill: 'Atletismo', dt: 15, desc: 'Opcional (Força/Atletismo DT 15): sucesso concede +2d20; falha impõe -2d20.' },
    { min: 18, max: 18, type: 'shortcut', name: 'Atalho: Vias Labirínticas', skill: 'Percepção', dt: 20, desc: 'Opcional (Percepção DT 20): sucesso concede +2d20; falha impõe -2d20.' },
    { min: 19, max: 19, type: 'shortcut', name: 'Atalho: Porta Trancada', skill: 'Crime', dt: 25, desc: 'Opcional (Crime DT 25): sucesso concede +2d20; falha impõe -2d20.' },
    { min: 20, max: 20, type: 'shortcut', name: 'Atalho: Trilha Oculta', skill: 'Sobrevivência', dt: 20, desc: 'Opcional (Sobrevivência DT 20): sucesso concede +2d20; falha impõe -2d20.' }
  ];

  const chaseState = {
    active: false,
    mode: 'standard', // short (2/2), standard (3/3), long5 (5/3), long7 (7/3)
    targetSuccesses: 3,
    maxFailures: 3,
    baseDt: 20,
    roundDtMod: 0,
    sacrificeBonusDice: 0,
    motorized: false,
    currentEvent: null,
    runners: {} // charId -> { id, name, role: 'presa'|'cacador', successes: 0, failures: 0, extraEffortUses: 0, status: 'running'|'won'|'lost' }
  };

  function initChaseScene(config = {}) {
    chaseState.active = true;
    chaseState.targetSuccesses = parseInt(config.targetSuccesses, 10) || 3;
    chaseState.maxFailures = parseInt(config.maxFailures, 10) || 3;
    chaseState.baseDt = parseInt(config.baseDt, 10) || 20;
    chaseState.motorized = Boolean(config.motorized);
    chaseState.roundDtMod = 0;
    chaseState.sacrificeBonusDice = 0;
    chaseState.currentEvent = null;
    chaseState.runners = {};
    (config.participants || []).forEach(p => {
      if (!p || !p.id) return;
      chaseState.runners[p.id] = {
        id: p.id,
        name: p.name || p.id,
        role: p.role || 'presa',
        successes: 0,
        failures: 0,
        extraEffortUses: 0,
        status: 'running'
      };
    });
    return chaseState;
  }

  function executeChaseAction(char, actionType = 'correr', forcedRollTotal = null) {
    if (!char) return null;
    if (!chaseState.runners[char.id]) {
      chaseState.runners[char.id] = {
        id: char.id,
        name: char.name || char.id,
        role: 'presa',
        successes: 0,
        failures: 0,
        extraEffortUses: 0,
        status: 'running'
      };
    }
    const runner = chaseState.runners[char.id];
    const ce = getCrisEngine();
    const baseSkill = chaseState.motorized ? 'Pilotagem' : 'Atletismo';
    const effectiveDt = Math.max(5, chaseState.baseDt + chaseState.roundDtMod);

    let skillToRoll = baseSkill;
    let extraDice = chaseState.sacrificeBonusDice || 0;
    let pvLost = 0;
    let note = '';

    // Poder Engolir o Choro (Combatente SaH): ignora penalidade de condições ao fugir
    const hasEngolirChoro = (char.powers || char.abilities || []).some(p =>
      String(p.name || '').toLowerCase().includes('engolir o choro')
    );

    if (actionType === 'sacrificio') {
      runner.failures += 1;
      chaseState.sacrificeBonusDice += 1;
      if (runner.failures >= chaseState.maxFailures) runner.status = 'lost';
      return {
        actionType,
        passed: false,
        dt: effectiveDt,
        runner: { ...runner },
        note: 'Falhou voluntariamente para conceder +1d20 aos aliados nesta rodada!'
      };
    }

    if (actionType === 'cortar_caminho') {
      extraDice -= 2;
    } else if (actionType === 'esforco_extra') {
      extraDice += 1;
      runner.extraEffortUses += 1;
      const dmgRoll = rollFormulaSimple(`${runner.extraEffortUses}d4`);
      pvLost = dmgRoll.total;
      const curPv = Number(char.currentPv ?? char.hp ?? 10);
      char.currentPv = Math.max(0, curPv - pvLost);
      char.hp = char.currentPv;
      note = `Esforço Extra (${runner.extraEffortUses}d4): perdeu ${pvLost} PV!`;
    } else if (actionType === 'criar_obstaculo') {
      extraDice -= 1;
      const strAttr = Number(char.attributes?.str ?? char.attributes?.FOR ?? 1);
      const strRoll = ce ? ce.rollAttribute(strAttr, 0, 20) : { total: rollDie(20) };
      if (strRoll.total >= 15) {
        chaseState.roundDtMod = -5;
        note = `Obstáculo criado (Força ${strRoll.total} vs DT 15): DT da rodada reduzida em -5!`;
      } else {
        note = `Falhou ao criar obstáculo (Força ${strRoll.total} vs DT 15).`;
      }
    } else if (actionType === 'despistar') {
      if (runner.successes < 1) {
        return { error: 'Despistar exige pelo menos 1 sucesso acumulado na perseguição!' };
      }
      skillToRoll = 'Furtividade';
    }

    const savedConds = hasEngolirChoro && runner.role === 'presa' ? char.conditions : null;
    if (savedConds) char.conditions = [];

    let roll;
    if (forcedRollTotal !== null) {
      roll = { total: forcedRollTotal, output: String(forcedRollTotal) };
    } else if (ce) {
      // Injeta dados extras temporariamente ajustando o atributo correspondente
      const attrMap = { Atletismo: 'str', Pilotagem: 'dex', Furtividade: 'dex' };
      const aKey = attrMap[skillToRoll] || 'str';
      const origAttr = Number(char.attributes?.[aKey] ?? 1);
      if (char.attributes) char.attributes[aKey] = origAttr + extraDice;
      roll = ce.rollSkill(char, skillToRoll, 0);
      if (char.attributes) char.attributes[aKey] = origAttr;
    } else {
      roll = { total: rollDie(20), output: '1d20' };
    }

    if (savedConds) char.conditions = savedConds;

    const finalDt = Math.max(5, chaseState.baseDt + chaseState.roundDtMod);
    const passed = roll.total >= finalDt;

    if (passed) {
      const gain = (actionType === 'cortar_caminho' || actionType === 'despistar') ? 2 : 1;
      runner.successes += gain;
    } else {
      const loss = actionType === 'despistar' ? 2 : 1;
      runner.failures += loss;
    }

    if (runner.successes >= chaseState.targetSuccesses) runner.status = 'won';
    else if (runner.failures >= chaseState.maxFailures) runner.status = 'lost';

    return {
      actionType,
      skillUsed: skillToRoll,
      roll,
      dt: finalDt,
      passed,
      pvLost,
      note,
      runner: { ...runner }
    };
  }

  function rollChaseEvent1d20(fixedD20 = null) {
    const d20 = fixedD20 !== null ? fixedD20 : rollDie(20);
    const ev = CHASE_EVENTS_TABLE.find(e => d20 >= e.min && d20 <= e.max) || CHASE_EVENTS_TABLE[0];
    chaseState.currentEvent = { d20, ...ev };
    chaseState.roundDtMod = 0;
    chaseState.sacrificeBonusDice = 0;
    return chaseState.currentEvent;
  }

  // ==========================================================================
  // 5. FURTIVIDADE & VISIBILIDADE (SaH p. 92–93, TABELA 2.4)
  // ==========================================================================
  const STEALTH_EVENTS_TABLE = [
    { min: 1, max: 2, id: 'perto_demais', deltaAll: 0, deltaOne: 0, mentalDmg: '1d6', desc: 'O algoz chega muito perto de um agente sorteado! Ficar imóvel evita ser visto, mas causa 1d6 de dano mental.' },
    { min: 3, max: 5, id: 'busca_implacavel', deltaAll: 2, deltaOne: 0, mentalDmg: null, desc: 'O algoz procura de forma implacável! Visibilidade de TODOS aumenta em +2.' },
    { min: 6, max: 8, id: 'salto_direcao', deltaAll: 0, deltaOne: 2, mentalDmg: null, desc: 'O algoz avança na direção de um agente sorteado: visibilidade dele aumenta em +2.' },
    { min: 9, max: 15, id: 'procura_padrao', deltaAll: 1, deltaOne: 0, mentalDmg: null, desc: 'O algoz vasculha a área: visibilidade de TODOS aumenta em +1.' },
    { min: 16, max: 17, id: 'passo_proximo', deltaAll: 0, deltaOne: 1, mentalDmg: null, desc: 'O algoz se aproxima de um agente sorteado: visibilidade dele aumenta em +1.' },
    { min: 18, max: 19, id: 'pausa', deltaAll: 0, deltaOne: 0, mentalDmg: null, desc: 'O algoz para por um instante. Nenhum efeito na visibilidade.' },
    { min: 20, max: 20, id: 'algoz_distraido', deltaAll: 0, deltaOne: -1, mentalDmg: null, desc: 'O algoz se distrai sozinho! Visibilidade de um agente sorteado diminui em -1.' }
  ];

  const stealthState = {
    active: false,
    baseHideDt: 15,
    distractUses: 0,
    lastEvent: null,
    agents: {} // charId -> { id, name, visibility: 0, exposed: false }
  };

  function hasPowerByName(char, substr) {
    const needle = substr.toLowerCase();
    return (char?.powers || char?.abilities || []).some(p => String(p.name || '').toLowerCase().includes(needle));
  }

  function initStealthScene(participants = [], baseHideDt = 15) {
    stealthState.active = true;
    stealthState.baseHideDt = parseInt(baseHideDt, 10) || 15;
    stealthState.distractUses = 0;
    stealthState.lastEvent = null;
    stealthState.agents = {};
    participants.forEach(p => {
      if (!p || !p.id) return;
      // Caçador NEX 65% Atacar das Sombras começa com visibilidade -1 (SaH p. 16)!
      const startVis = hasPowerByName(p, 'atacar das sombras') ? -1 : 0;
      stealthState.agents[p.id] = {
        id: p.id,
        name: p.name || p.id,
        visibility: startVis,
        exposed: false
      };
    });
    recalcStealthExposures();
    return stealthState;
  }

  function recalcStealthExposures() {
    const list = Object.values(stealthState.agents);
    const groupVis = list.reduce((sum, a) => sum + Math.max(0, a.visibility), 0);
    const groupAlarm = groupVis >= 5; // SaH p. 92: grupo >= 5 expõe todos com visibilidade >= 1!
    list.forEach(a => {
      a.exposed = a.visibility >= 3 || (groupAlarm && a.visibility >= 1);
    });
    return { groupVisibility: groupVis, groupAlarm };
  }

  function executeStealthAction(char, actionType, allyId = null, forcedRollTotal = null) {
    if (!char) return null;
    if (!stealthState.agents[char.id]) {
      stealthState.agents[char.id] = {
        id: char.id,
        name: char.name || char.id,
        visibility: hasPowerByName(char, 'atacar das sombras') ? -1 : 0,
        exposed: false
      };
    }
    const ag = stealthState.agents[char.id];
    const ce = getCrisEngine();
    let roll = null;
    let dt = stealthState.baseHideDt;
    let passed = true;
    let note = '';

    if (actionType === 'discreta') {
      note = 'Ação Discreta (+0 Visibilidade, metade do deslocamento, -1d20 em testes).';
    } else if (actionType === 'comum') {
      ag.visibility += 1;
      note = 'Ação Comum (+1 Visibilidade).';
    } else if (actionType === 'chamativa') {
      ag.visibility += 2;
      note = 'Ação Chamativa (+2 Visibilidade).';
    } else if (actionType === 'esconder') {
      roll = forcedRollTotal !== null
        ? { total: forcedRollTotal, output: String(forcedRollTotal) }
        : (ce ? ce.rollSkill(char, 'Furtividade', 0) : { total: rollDie(20), output: '1d20' });
      passed = roll.total >= dt;
      if (passed) {
        const drop = hasPowerByName(char, 'esconderijo desesperado') ? 2 : 1; // SaH p. 19
        ag.visibility = Math.max(-1, ag.visibility - drop);
        note = `Escondeu-se com sucesso (${roll.total} vs DT ${dt}): -${drop} Visibilidade!`;
      } else {
        note = `Falhou em Esconder-se (${roll.total} vs DT ${dt}): visibilidade inalterada.`;
      }
    } else if (actionType === 'distrair') {
      dt = 15 + stealthState.distractUses * 5; // SaH p. 93: +5 DT por uso na mesma cena!
      stealthState.distractUses += 1;
      roll = forcedRollTotal !== null
        ? { total: forcedRollTotal, output: String(forcedRollTotal) }
        : (ce ? ce.rollSkill(char, 'Enganação', 0) : { total: rollDie(20), output: '1d20' });
      passed = roll.total >= dt;
      const targetAg = (allyId && stealthState.agents[allyId]) ? stealthState.agents[allyId] : ag;
      if (passed) {
        targetAg.visibility = Math.max(-1, targetAg.visibility - 1);
        note = `Distração funcionou (${roll.total} vs DT ${dt}): -1 Visibilidade em ${targetAg.name}!`;
      } else {
        ag.visibility += 1;
        note = `Distração falhou (${roll.total} vs DT ${dt}): +1 Visibilidade em ${ag.name}!`;
      }
    } else if (actionType === 'chamar_atencao') {
      ag.visibility += 2;
      const targetAg = (allyId && stealthState.agents[allyId]) ? stealthState.agents[allyId] : null;
      if (targetAg) {
        targetAg.visibility = Math.max(-1, targetAg.visibility - 1);
        note = `${ag.name} chamou atenção (+2 Vis) para reduzir -1 Vis em ${targetAg.name}!`;
      } else {
        note = `${ag.name} chamou atenção (+2 Visibilidade).`;
      }
    }

    const summary = recalcStealthExposures();
    return {
      actionType,
      roll,
      dt,
      passed,
      note,
      agent: { ...ag },
      ...summary
    };
  }

  function rollStealthEvent1d20(fixedD20 = null) {
    const d20 = fixedD20 !== null ? fixedD20 : rollDie(20);
    const ev = STEALTH_EVENTS_TABLE.find(e => d20 >= e.min && d20 <= e.max) || STEALTH_EVENTS_TABLE[5];
    const agentsList = Object.values(stealthState.agents);
    let pickedAgent = null;
    if (agentsList.length > 0) {
      pickedAgent = agentsList[Math.floor(Math.random() * agentsList.length)];
    }

    if (ev.deltaAll !== 0) {
      agentsList.forEach(a => { a.visibility = Math.max(-1, a.visibility + ev.deltaAll); });
    }
    if (ev.deltaOne !== 0 && pickedAgent) {
      pickedAgent.visibility = Math.max(-1, pickedAgent.visibility + ev.deltaOne);
    }

    const summary = recalcStealthExposures();
    stealthState.lastEvent = {
      d20,
      ...ev,
      targetAgentName: pickedAgent ? pickedAgent.name : null,
      ...summary
    };
    return stealthState.lastEvent;
  }

  // ==========================================================================
  // 6. FABRICAÇÃO EM CAMPO (SaH p. 94, TABELA 2.5)
  // ==========================================================================
  const CRAFT_DT_BY_CATEGORY = {
    '0': 15,
    'I': 20,
    '1': 20,
    'II': 25,
    '2': 25,
    'III': 30,
    '3': 30,
    'IV': 35,
    '4': 35
  };

  function getCraftableItemsList() {
    const cat = getArsenalCatalog();
    if (!cat) return [];
    const results = [];

    (cat.weapons || []).forEach(w => {
      if (w.isManeuver) return;
      results.push({
        id: w.id,
        name: w.name,
        category: String(w.category ?? '0'),
        slots: w.slots ?? 1,
        profession: 'Armeiro',
        actionsRequired: 2,
        isConsumable: false,
        type: 'Arma',
        rawItem: w
      });
    });

    (cat.protections || []).forEach(p => {
      results.push({
        id: p.id,
        name: p.name,
        category: String(p.category ?? 'I'),
        slots: p.slots ?? 2,
        profession: 'Armeiro',
        actionsRequired: 2,
        isConsumable: false,
        type: 'Proteção',
        rawItem: p
      });
    });

    (cat.ammunition || []).forEach(a => {
      results.push({
        id: a.id,
        name: a.name,
        category: String(a.category ?? '0'),
        slots: a.slots ?? 1,
        profession: 'Armeiro / Químico',
        actionsRequired: 1,
        isConsumable: true,
        type: 'Munição',
        rawItem: a
      });
    });

    (cat.generalItems || []).forEach(g => {
      const sub = String(g.subtype || g.group || g.type || '').toLowerCase();
      // SaH p. 94: Itens paranormais ou amaldiçoados NÃO podem ser fabricados em campo!
      if (sub.includes('paranormal') || sub.includes('catalisador') || g.isParanormal) return;
      const isChem = sub.includes('explosiv') || sub.includes('medicament') || sub.includes('consum') ||
        /granada|cicatrizante|spray|mina|antibiótico|analgésico|antídoto|estimulante|calmante/i.test(g.name);
      results.push({
        id: g.id,
        name: g.name,
        category: String(g.category ?? '0'),
        slots: g.slots ?? 1,
        profession: isChem ? 'Químico' : 'Engenheiro',
        actionsRequired: isChem ? 1 : 2,
        isConsumable: isChem,
        type: isChem ? 'Consumível / Explosivo' : 'Equipamento Geral',
        rawItem: g
      });
    });

    return results;
  }

  function hasProfessionKitInInventory(char) {
    return (char?.inventory || []).some(it =>
      /kit|utens[ií]lio|ferramenta/i.test(String(it.name || ''))
    );
  }

  function attemptFieldCraft(char, itemId, options = {}) {
    if (!char) return null;
    const list = getCraftableItemsList();
    const entry = list.find(i => i.id === itemId);
    if (!entry) return { success: false, error: 'Item não encontrado para fabricação em campo.' };

    const improvised = Boolean(options.improvised && !entry.isConsumable);
    const baseDt = CRAFT_DT_BY_CATEGORY[String(entry.category)] ?? 15;
    const finalDt = Math.max(5, baseDt - (improvised ? 5 : 0)); // SaH p. 94: Item improvisado reduz DT em -5!
    const hasKit = options.hasKitOverride !== undefined ? Boolean(options.hasKitOverride) : hasProfessionKitInInventory(char);
    const kitMod = hasKit ? 0 : -5; // SaH p. 94: sem kit de Profissão sofre -5 no teste!

    const ce = getCrisEngine();
    const roll = options.forcedRollTotal !== undefined
      ? { total: options.forcedRollTotal + kitMod, output: `${options.forcedRollTotal}${kitMod ? kitMod : ''}` }
      : (ce ? ce.rollSkill(char, 'Profissão', kitMod) : { total: rollDie(20) + kitMod, output: '1d20' });

    const passed = roll.total >= finalDt;
    char._craftProgress = char._craftProgress || {};
    const progKey = `${entry.id}_${improvised ? 'imp' : 'std'}`;

    let completed = false;
    let currentActionsDone = char._craftProgress[progKey] || 0;

    if (passed) {
      currentActionsDone += 1;
      if (currentActionsDone >= entry.actionsRequired) {
        completed = true;
        delete char._craftProgress[progKey];
        char.inventory = Array.isArray(char.inventory) ? char.inventory : [];
        char.inventory.push({
          id: `crafted_${entry.id}_${Date.now()}`,
          catalogId: entry.id,
          name: improvised ? `${entry.name} (Improvisado — 1 Cena)` : entry.name,
          category: entry.category,
          slots: entry.slots,
          type: entry.type,
          equipped: false,
          improvised,
          description: `${entry.rawItem?.description || ''}${improvised ? ' [Fabricado de forma improvisada: dura apenas 1 cena.]' : ' [Fabricado em campo.]'}`.trim()
        });
      } else {
        char._craftProgress[progKey] = currentActionsDone;
      }
    }

    return {
      item: entry,
      improvised,
      hasKit,
      kitMod,
      dt: finalDt,
      roll,
      passed,
      progress: `${completed ? entry.actionsRequired : currentActionsDone}/${entry.actionsRequired}`,
      completed
    };
  }

  // ==========================================================================
  // 7. CONJURAÇÃO COMPLEXA (3 RODADAS) & DESASTRES PARANORMAIS 1d8 (p. 114–118)
  // ==========================================================================
  const STAGE1_SYMBOL_BONUSES = {
    none: { label: 'Símbolo Padrão (Sem penalidade)', dicePenalty: 0 },
    sangue_pv: { element: 'Sangue', label: '🩸 Sangue: Recupera 2d6 PV ao passar (-1d20 Ocultismo)', dicePenalty: -1 },
    sangue_dano: { element: 'Sangue', label: '🩸 Sangue: +1 dado de dano de Sangue (-1d20 Ocultismo)', dicePenalty: -1 },
    sangue_cond: { element: 'Sangue', label: '🩸 Sangue: Alvos que falhem ficam Sangrando (-1d20 Ocultismo)', dicePenalty: -1 },
    morte_dt: { element: 'Morte', label: '⏳ Morte: +2 na DT do ritual (-1d20 Ocultismo)', dicePenalty: -1, bonusDt: 2 },
    morte_dano: { element: 'Morte', label: '⏳ Morte: +1 dado de dano de Morte (-1d20 Ocultismo)', dicePenalty: -1 },
    morte_pen: { element: 'Morte', label: '⏳ Morte: Alvos que falhem sofrem -2 em testes (-1d20 Ocultismo)', dicePenalty: -1 },
    conhecimento_pe: { element: 'Conhecimento', label: '👁️ Conhecimento: +2 no Limite de PE (-1d20 Ocultismo)', dicePenalty: -1, bonusPeLimit: 2 },
    conhecimento_dano: { element: 'Conhecimento', label: '👁️ Conhecimento: +1 dado de dano de Conhecimento (-1d20 Ocultismo)', dicePenalty: -1 },
    conhecimento_req: { element: 'Conhecimento', label: '👁️ Conhecimento: Ignora 1 requisito de aprimoramento (-1d20 Ocultismo)', dicePenalty: -1 },
    energia_mov: { element: 'Energia', label: '⚡ Energia: +1 ação de movimento no próx. turno (-1d20 Ocultismo)', dicePenalty: -1 },
    energia_dano: { element: 'Energia', label: '⚡ Energia: +1 dado de dano de Energia (-1d20 Ocultismo)', dicePenalty: -1 },
    energia_cond: { element: 'Energia', label: '⚡ Energia: Alvos que falhem ficam Ofuscados (-1d20 Ocultismo)', dicePenalty: -1 }
  };

  const PARANORMAL_DISASTERS_1D8 = [
    { roll: 1, id: 'consumido', name: 'Consumido pelo Outro Lado', attrLoss: null, condition: 'morrendo', instantDeath: true, desc: 'O conjurador morre instantaneamente e se transforma em uma criatura do elemento do ritual com VD = 4 × NEX!' },
    { roll: 2, id: 'surto_elemental', name: 'Surto Elemental (Raio 9m)', attrLoss: null, condition: null, areaDicePerCircle: '3d12', desc: 'Explosão bruta: conjurador e todos a até 9m sofrem 3d12 de dano elemental por círculo do ritual (terceiros: Reflexos DT ritual + 5 reduz à metade).' },
    { roll: 3, id: 'assalto_psiquico', name: 'Assalto Psíquico', attrLoss: null, condition: null, mentalDicePerCircle: '2d10', desc: 'Visões incompreensíveis devastam a psiquê: sofre 2d10 pontos de dano mental por círculo do ritual!' },
    { roll: 4, id: 'decrepitude_motora', name: 'Decrepitude Motora', attrLoss: 'dex', attrLabel: 'Agilidade', condition: 'desprevenido', desc: 'Nervos dilacerados: perde 1 ponto permanente de Agilidade e fica Desprevenido até o fim da cena.' },
    { roll: 5, id: 'definhamento_muscular', name: 'Definhamento Muscular', attrLoss: 'str', attrLabel: 'Força', condition: 'debilitado', desc: 'Músculos parcialmente consumidos: perde 1 ponto permanente de Força e fica Debilitado até o fim da cena.' },
    { roll: 6, id: 'oblivio_mental', name: 'Oblívio Mental', attrLoss: 'int', attrLabel: 'Intelecto', condition: 'esmorecido', desc: 'Parte da mente é apagada: perde 1 ponto permanente de Intelecto e fica Esmorecido até o fim da cena.' },
    { roll: 7, id: 'eu_perdido', name: 'Eu Perdido', attrLoss: 'pre', attrLabel: 'Presença', condition: 'alquebrado', desc: 'Personalidade manchada pelas Entidades: perde 1 ponto permanente de Presença e fica Alquebrado até o fim da cena.' },
    { roll: 8, id: 'dor_profunda', name: 'Dor Profunda', attrLoss: 'con', attrLabel: 'Vigor', condition: 'enjoado', desc: 'Órgãos internos retorcidos: perde 1 ponto permanente de Vigor e fica Enjoado até o fim da cena.' }
  ];

  function rollParanormalDisaster1d8(char, ritualCircle = 1, ritualElement = 'Conhecimento', fixedD8 = null) {
    if (!char) return null;
    const d8 = fixedD8 !== null ? fixedD8 : rollDie(8);
    const circle = Math.max(1, Math.min(4, parseInt(ritualCircle, 10) || 1));
    const entry = PARANORMAL_DISASTERS_1D8.find(d => d.roll === d8) || PARANORMAL_DISASTERS_1D8[0];
    const tc = getTokenConditions();

    let effectSummary = '';
    if (entry.instantDeath) {
      const nexVal = getExposureNexPercent(char) || parseInt(char.nex, 10) || 5;
      const targetVd = Math.max(20, nexVal * 4);
      char.currentPv = 0;
      char.hp = 0;
      char.isDead = true;
      char.deathMarks = [true, true, true];
      effectSummary = `Morte instantânea! Transforma-se em criatura de ${ritualElement} com VD ~${targetVd}.`;
    } else if (entry.areaDicePerCircle) {
      const f = `${3 * circle}d12`;
      const dmg = rollFormulaSimple(f);
      const prevPv = Number(char.currentPv ?? char.hp ?? 1);
      char.currentPv = Math.max(0, prevPv - dmg.total);
      char.hp = char.currentPv;
      effectSummary = `Explosão ${f} (${ritualElement}): causou ${dmg.total} de dano no conjurador e na área de 9m!`;
    } else if (entry.mentalDicePerCircle) {
      const f = `${2 * circle}d10`;
      const mDmg = rollFormulaSimple(f);
      const res = applyMentalDamageToChar(char, mDmg.total, true);
      effectSummary = `Assalto Psíquico (${f}): perdeu ${res.applied} ${res.pool}!`;
    } else if (entry.attrLoss && char.attributes) {
      char.attributes[entry.attrLoss] = (parseInt(char.attributes[entry.attrLoss], 10) || 1) - 1;
      effectSummary = `Perdeu -1 permanente em ${entry.attrLabel} e recebeu ${entry.condition}!`;
    }

    if (entry.condition && tc) {
      tc.addCondition(char, entry.condition);
    }

    return {
      d8,
      circle,
      element: ritualElement,
      disaster: entry,
      effectSummary
    };
  }

  function startComplexCast(char, ritual, options = {}) {
    if (!char || !ritual) return null;
    const tc = getTokenConditions();
    // SaH p. 114: Enquanto conjura o ritual, o personagem fica desprevenido!
    if (tc) tc.addCondition(char, 'desprevenido');

    const skipStage1 = Boolean(options.tattooSkipStage1);
    const pre = Number(char.attributes?.pre ?? char.attributes?.PRE ?? 1) || 0;
    const basePeTurn = Number(char.peTurn ?? char.pe_per_turn ?? getEffectiveLevel(char)) || 1;

    char.activeComplexCast = {
      ritualId: ritual.id || ritual.name,
      ritualName: ritual.name,
      element: ritual.element || 'Conhecimento',
      circle: parseInt(String(ritual.circle || '1').replace(/\D/g, ''), 10) || 1,
      baseCost: parseInt(String(ritual.cost || '1').replace(/\D/g, ''), 10) || 1,
      stage: skipStage1 ? 2 : 1,
      symbolChoice: skipStage1 ? 'none' : (options.symbolChoice || 'none'),
      sacrificeComponents: Boolean(options.sacrificeComponents),
      accelerateRitual: Boolean(options.accelerateRitual),
      tattooDiscount: Boolean(options.tattooDiscount || skipStage1),
      extraStandardActions: parseInt(options.extraStandardActions, 10) || 0,
      unknownRitual: Boolean(options.unknownRitual),
      extrapolatedPeLimit: basePeTurn + pre // SaH p. 116: Extrapolando os Limites soma PRE no limite de PE!
    };
    return char.activeComplexCast;
  }

  function advanceComplexCastStage(char, stageUpdates = {}) {
    if (!char || !char.activeComplexCast) return null;
    const st = char.activeComplexCast;
    Object.assign(st, stageUpdates);
    if (st.stage === 1) {
      st.stage = 2;
      return { stage: 2, completed: false, state: st };
    }
    if (st.stage === 2) {
      st.stage = 3;
      return { stage: 3, completed: false, state: st };
    }
    return resolveComplexCastFinalStage(char, stageUpdates);
  }

  function resolveComplexCastFinalStage(char, finalOpts = {}) {
    if (!char || !char.activeComplexCast) return null;
    const st = Object.assign(char.activeComplexCast, finalOpts);
    const ce = getCrisEngine();
    const tc = getTokenConditions();

    const symMeta = STAGE1_SYMBOL_BONUSES[st.symbolChoice] || STAGE1_SYMBOL_BONUSES.none;
    let peCost = Math.max(1, (parseInt(st.totalPeChosen, 10) || st.baseCost) - (st.tattooDiscount ? 1 : 0));
    if (st.accelerateRitual) peCost += 4; // SaH p. 116: Acelerar Ritual custa +4 PE para reduzir 1 rodada

    const condMods = tc ? tc.getModifiersForCharacter(char) : { extraPeCost: 0 };
    if (condMods.extraPeCost > 0) peCost += condMods.extraPeCost;

    // Deduz PE ou PD (mesmo se falhar, SaH p. 116: "todos os seus custos são pagos mesmo assim")
    if (char.isPdOn) {
      char.currentPd = Math.max(0, (Number(char.currentPd ?? char.pd) || 0) - peCost);
      char.pd = char.currentPd;
    } else {
      char.currentPe = Math.max(0, (Number(char.currentPe ?? char.pe) || 0) - peCost);
      char.pe = char.currentPe;
    }

    if (st.sacrificeComponents && Array.isArray(char.inventory)) {
      const compIdx = char.inventory.findIndex(i => /componente/i.test(String(i.name || '')));
      if (compIdx !== -1) char.inventory.splice(compIdx, 1);
    }

    const diceDelta = (symMeta.dicePenalty || 0) + (st.sacrificeComponents ? 1 : 0);
    const flatBonus = (parseInt(st.extraStandardActions, 10) || 0) * 2;
    const dt = 20 + peCost + (st.unknownRitual ? 5 : 0);

    let ocultRoll;
    if (st.forcedOcultismoTotal !== undefined) {
      ocultRoll = { total: st.forcedOcultismoTotal, output: String(st.forcedOcultismoTotal) };
    } else if (ce) {
      const origInt = Number(char.attributes?.int ?? 1);
      if (char.attributes) char.attributes.int = origInt + diceDelta;
      ocultRoll = ce.rollSkill(char, 'Ocultismo', flatBonus);
      if (char.attributes) char.attributes.int = origInt;
    } else {
      ocultRoll = { total: rollDie(20) + flatBonus, output: '1d20' };
    }

    const passed = ocultRoll.total >= dt;
    let healPv = 0;
    let costLoss = null;
    let disaster = null;

    // Limpa Desprevenido temporário do foco ritualístico
    if (tc) tc.removeCondition(char, 'desprevenido');
    delete char.activeComplexCast;

    if (passed) {
      if (st.symbolChoice === 'sangue_pv') {
        healPv = rollFormulaSimple('2d6').total;
        const maxPv = Number(char.maxPv ?? char.max_hp ?? 20);
        char.currentPv = Math.min(maxPv, (Number(char.currentPv ?? char.hp) || 0) + healPv);
        char.hp = char.currentPv;
      }
    } else {
      // Falha na 3ª Etapa: o ritual não funciona, aplica Custo do Paranormal e, se desconhecido, Desastre Paranormal 1d8!
      if (String(st.element).toLowerCase() !== 'medo') {
        costLoss = applyMentalDamageToChar(char, peCost, false);
        if (!char.isPdOn && (dt - ocultRoll.total) >= 5) {
          char.maxSan = Math.max(1, (Number(char.maxSan ?? char.max_san) || 1) - 1);
          char.max_san = char.maxSan;
        }
      }
      if (st.unknownRitual) {
        disaster = rollParanormalDisaster1d8(char, st.circle, st.element, st.forcedDisasterRoll ?? null);
      }
    }

    return {
      passed,
      peCost,
      dt,
      ocultRoll,
      healPv,
      costLoss,
      disaster,
      extrapolatedPeLimit: st.extrapolatedPeLimit + (symMeta.bonusPeLimit || 0),
      bonusRitualDt: symMeta.bonusDt || 0
    };
  }

  // ==========================================================================
  // 8. INTERFACE INTERATIVA STITCH (MODAL CENTRAL DE HORROR + WIDGETS DE FICHA)
  // ==========================================================================
  const uiState = {
    activeTab: 'medo', // 'medo' | 'pd_nex' | 'perseguicao' | 'furtividade' | 'fabricacao' | 'complexa'
    char: null,
    onUpdate: null,
    craftSearch: ''
  };

  function getActiveCharInBrowser() {
    if (!isBrowser) return uiState.char;
    if (uiState.char) return uiState.char;
    if (window.state?.data?.characters && window.state.activeDossierId) {
      return window.state.data.characters[window.state.activeDossierId];
    }
    if (window.state?.currentChar) return window.state.currentChar;
    return null;
  }

  function getAllPlayerCharsInBrowser() {
    if (!isBrowser) return [];
    const map = window.state?.data?.characters || window.state?.characters || {};
    return Object.values(map).filter(c =>
      c && (c.category === 'player' || (!c.category && !c.vd))
    );
  }

  function notifyHostSync(char, logTitle = null, logBody = null, badge = '') {
    if (!isBrowser) return;
    if (char) {
      if (typeof uiState.onUpdate === 'function') {
        try { uiState.onUpdate(char); } catch (_) {}
      }
      if (typeof window.saveLocalChar === 'function') {
        try { window.saveLocalChar(char.id, char); } catch (_) {}
      }
      if (typeof window.broadcastCharUpdate === 'function') {
        try { window.broadcastCharUpdate(char.id, char); } catch (_) {}
      }
      if (typeof window.refreshActiveDossierConditions === 'function') {
        try { window.refreshActiveDossierConditions(char.id); } catch (_) {}
      }
    }
    if (logTitle && typeof window.addBattleLogEntry === 'function') {
      window.addBattleLogEntry(char ? char.name : 'Sobrevivendo ao Horror', 'roll-ritual', logTitle, logBody || '', badge, false);
    }
    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'SAH_SUBSYSTEM_SYNC',
        chaseState,
        stealthState,
        timestamp: Date.now()
      });
    }
  }

  function renderSheetHorrorToolbar(char, containerEl, onUpdateCallback = null) {
    if (!isBrowser || !containerEl) return;
    const isThreat = root.BestiaryEngine ? root.BestiaryEngine.isThreatEntity(char) : (char?.category === 'enemy' || char?.category === 'boss');
    if (!isSahActive(char) || !char || isThreat) {
      containerEl.style.display = 'none';
      return;
    }

    containerEl.style.display = 'block';
    uiState.onUpdate = onUpdateCallback;

    const pdActive = Boolean(char.isPdOn);
    const expActive = Boolean(char.useExperienceLevel);
    const expNex = getExposureNexPercent(char);
    const effLvl = getEffectiveLevel(char);
    const castActive = char.activeComplexCast ? `🕯️ Etapa ${char.activeComplexCast.stage}/3 (${char.activeComplexCast.ritualName})` : '';

    containerEl.innerHTML = `
      <div class="sah-sheet-box">
        <div class="sah-sheet-head">
          <span class="sah-sheet-title">☣️ SOBREVIVENDO AO HORROR // REGRAS TÁTICAS</span>
          <button type="button" class="btn-sah-hub-open" data-open-tab="medo">🧭 Abrir Central SaH</button>
        </div>
        <div class="sah-sheet-toggles">
          <label class="sah-mini-toggle ${pdActive ? 'is-on' : ''}" title="Regra Jogando sem Sanidade (SaH p. 104): substitui SAN e PE por Pontos de Determinação (PD)">
            <input type="checkbox" class="cb-sah-pd-toggle" ${pdActive ? 'checked' : ''}>
            <span>💠 Modo PD ${pdActive ? `(${char.currentPd ?? char.maxPd}/${char.maxPd ?? calcMaxPd(char)})` : '(Sem SAN)'}</span>
          </label>
          <label class="sah-mini-toggle ${expActive ? 'is-on' : ''}" title="Separando Nível e NEX (SaH p. 98): Nível de Experiência governa classe/PV/PE, enquanto NEX mede apenas Exposição ao Outro Lado">
            <input type="checkbox" class="cb-sah-exp-toggle" ${expActive ? 'checked' : ''}>
            <span>🧬 ${expActive ? `Nível ${effLvl} • NEX ${expNex}%` : 'Separar Nível & NEX'}</span>
          </label>
        </div>
        <div class="sah-sheet-quick-btns">
          <button type="button" class="btn-sah-quick" data-sah-tab="medo" title="Visões de Medo e Tabela 2d10 de Pânico">😱 Medo (2d10)</button>
          <button type="button" class="btn-sah-quick" data-sah-tab="perseguicao" title="Rastreador de Perseguição">🏃 Perseguição</button>
          <button type="button" class="btn-sah-quick" data-sah-tab="furtividade" title="Medidor de Visibilidade (0 a 3+)">👁️ Furtividade</button>
          <button type="button" class="btn-sah-quick" data-sah-tab="fabricacao" title="Fabricação em Campo (Tabela 2.5)">🔧 Fabricar</button>
          <button type="button" class="btn-sah-quick" data-sah-tab="complexa" title="Conjuração Complexa em 3 Rodadas & Desastres 1d8">🕯️ ${castActive || 'Conj. Complexa'}</button>
          <button type="button" class="btn-sah-quick btn-sah-injury" id="btn-sah-inline-injury" title="Rola 1d6 na Tabela de Ferimentos Debilitantes (p. 105)">🩸 Ferimento (1d6)</button>
        </div>
      </div>
    `;

    containerEl.querySelector('.cb-sah-pd-toggle')?.addEventListener('change', (e) => {
      togglePdMode(char, e.target.checked);
      notifyHostSync(char, 'Modo Pontos de Determinação (PD)', `${char.name} ${char.isPdOn ? `ativou PD (${char.currentPd}/${char.maxPd})` : 'voltou para SAN + PE separados'}.`, char.isPdOn ? 'PD ON' : 'SAN+PE');
    });

    containerEl.querySelector('.cb-sah-exp-toggle')?.addEventListener('change', (e) => {
      toggleExperienceLevelSplit(char, e.target.checked);
      notifyHostSync(char, 'Nível de Experiência & NEX', `${char.name} ${char.useExperienceLevel ? `separou Nível ${char.experienceLevel} de Exposição NEX ${char.exposureNex}%` : 'unificou NEX padrão'}.`, 'SaH p.98');
    });

    containerEl.querySelector('.btn-sah-hub-open')?.addEventListener('click', () => {
      openSahModal(char, 'medo', onUpdateCallback);
    });

    containerEl.querySelectorAll('[data-sah-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        openSahModal(char, btn.getAttribute('data-sah-tab'), onUpdateCallback);
      });
    });

    containerEl.querySelector('#btn-sah-inline-injury')?.addEventListener('click', () => {
      if (typeof window.rollDebilitatingInjury === 'function') {
        window.rollDebilitatingInjury(char);
      } else {
        const d6 = rollDie(6);
        const labels = ['Agilidade (-1d20)', 'Força (-1d20)', 'Intelecto (-1d20)', 'Presença (-1d20)', 'Vigor (-1d20 e -PV)', 'Cicatriz Superficial (Sem penalidade)'];
        notifyHostSync(char, `🩸 Ferimento Debilitante (1d6 = ${d6})`, `Resultado em <strong>${char.name}</strong>: <strong>${labels[d6 - 1]}</strong>.`, `1d6=${d6}`);
      }
    });
  }

  function openSahModal(char = null, initialTab = 'medo', onUpdateCallback = null) {
    if (!isBrowser) return;
    const target = char || getActiveCharInBrowser();
    if (!isSahActive(target)) {
      if (typeof window.showToast === 'function') {
        window.showToast('Os subsistemas de Sobrevivendo ao Horror só ficam disponíveis em operações desse modo.', 'warning');
      }
      return;
    }

    uiState.char = target;
    uiState.activeTab = initialTab || 'medo';
    if (onUpdateCallback) uiState.onUpdate = onUpdateCallback;

    let backdrop = document.getElementById('ordo-sah-subsystems-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-sah-subsystems-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeSahModal();
      });
    }

    renderSahModalContents(backdrop);
    backdrop.classList.add('is-open');
  }

  function closeSahModal() {
    if (!isBrowser) return;
    const backdrop = document.getElementById('ordo-sah-subsystems-modal');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function renderSahModalContents(backdrop) {
    const char = uiState.char || getActiveCharInBrowser();
    if (!char) return;
    const tab = uiState.activeTab;

    const tabs = [
      { id: 'medo', label: '😱 Medo (2d10)' },
      { id: 'pd_nex', label: '💠 PD & Nível/NEX' },
      { id: 'perseguicao', label: '🏃 Perseguição' },
      { id: 'furtividade', label: '👁️ Furtividade' },
      { id: 'fabricacao', label: '🔧 Fabricação em Campo' },
      { id: 'complexa', label: '🕯️ Conj. Complexa & 1d8' }
    ];

    let bodyHtml = '';

    if (tab === 'medo') {
      const poolLbl = char.isPdOn ? `PD ${char.currentPd ?? 0}/${char.maxPd ?? calcMaxPd(char)}` : `SAN ${char.currentSan ?? char.san ?? 0}/${char.maxSan ?? char.max_san ?? 1}`;
      const sceneCount = parseInt(char.sceneFearCount, 10) || 0;
      const calmDt = 15 + (parseInt(char.sceneCalmCount, 10) || 0) * 5;
      const activeFx = (char.activeFearEffects || []).map(fid => FEAR_EFFECTS_TABLE_2D10.find(e => e.id === fid)?.name || fid);

      bodyHtml = `
        <div class="sah-pane-grid">
          <div class="sah-card">
            <div class="sah-card-head">
              <strong>Visões de Medo & Ambiente Horripilante (SaH p. 87)</strong>
              <span class="sah-pill-cyan">${escapeHtml(char.name)} • ${poolLbl}</span>
            </div>
            <p class="sah-help">Rola automaticamente Vontade contra a DT da visão, aplica redução em PD se ativo e garante mínimo de 1 dano mental.</p>
            <div class="sah-visions-grid">
              ${FEAR_VISIONS.map(v => {
                const shownDmg = char.isPdOn ? `${convertMentalDamageFormulaToPd(v.formula, 'fear_vision')} PD` : `${v.formula} SAN`;
                return `
                  <button type="button" class="btn-sah-vision" data-vision-id="${v.id}">
                    <strong>${v.name}</strong>
                    <span>${shownDmg} • Vontade DT ${v.dt} (${v.saveMode === 'none' ? 'anula' : 'reduz ½'})</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="sah-inline-row" style="margin-top:8px;">
              <span style="font-size:11px; color:#94a3b8;">Ambiente Horripilante (dano/rodada):</span>
              <button type="button" class="btn-sah-act" data-env-dmg="1">-1 Mental</button>
              <button type="button" class="btn-sah-act" data-env-dmg="2">-2 Mental</button>
              <button type="button" class="btn-sah-act" data-env-dmg="5">-5 Mental</button>
            </div>
          </div>

          <div class="sah-card">
            <div class="sah-card-head">
              <strong>Tabela 2.2: Efeitos de Medo (2d10+${sceneCount})</strong>
              <button type="button" class="btn-sah-ghost" id="btn-reset-fear-scene">↺ Nova Cena</button>
            </div>
            <p class="sah-help">Disparado ao zerar ${char.isPdOn ? 'PD' : 'SAN'} por dano mental. Soma +1 por efeito adicional na cena e salta efeitos repetidos automaticamente.</p>
            <div class="sah-inline-row">
              <button type="button" class="btn-sah-gold" id="btn-roll-fear-2d10">🎲 Rolar Efeito de Medo (2d10${sceneCount ? '+' + sceneCount : ''})</button>
              <button type="button" class="btn-sah-act" id="btn-calm-agent">🤝 Acalmar (DT ${calmDt})</button>
              <button type="button" class="btn-sah-danger" id="btn-surrender-fear" ${char.surrenderedToFearSession ? 'disabled' : ''}>🖤 Se Entregar ao Medo (2d10+${5 + sceneCount})</button>
              ${char._pendingSurrenderRecovery ? `<button type="button" class="btn-sah-emerald" id="btn-surrender-recover">🌅 Recuperar (${getEffectiveLevel(char)}d4)</button>` : ''}
            </div>
            <div class="sah-status-strip">
              ${activeFx.length > 0 ? `Efeitos ativos nesta cena: <strong>${escapeHtml(activeFx.join(', '))}</strong>` : 'Nenhum efeito de pânico ativo no momento.'}
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'pd_nex') {
      const maxPd = calcMaxPd(char);
      const effLvl = getEffectiveLevel(char);
      const expNex = getExposureNexPercent(char);
      const alterations = getNexAlterationsForChar(char);

      bodyHtml = `
        <div class="sah-pane-grid">
          <div class="sah-card">
            <div class="sah-card-head">
              <strong>💠 Jogando sem Sanidade: Pontos de Determinação (SaH p. 104)</strong>
              <span class="sah-pill-cyan">PD Máx Calculado: ${maxPd}</span>
            </div>
            <p class="sah-help">Unifica PE e SAN em uma única reserva (${char.class || char.className}: ${maxPd} PD). Falhas no Custo do Paranormal consomem o dobro de PD.</p>
            <div class="sah-inline-row">
              <label class="sah-mini-toggle ${char.isPdOn ? 'is-on' : ''}">
                <input type="checkbox" id="modal-cb-pd" ${char.isPdOn ? 'checked' : ''}>
                <span>Ativar Pontos de Determinação (PD) neste Agente</span>
              </label>
              ${char.isPdOn ? `
                <button type="button" class="btn-sah-act" data-pd-delta="-5">-5 PD</button>
                <button type="button" class="btn-sah-act" data-pd-delta="-1">-1 PD</button>
                <strong style="color:#22d3ee; font-family:monospace;">${char.currentPd ?? maxPd} / ${char.maxPd ?? maxPd} PD</strong>
                <button type="button" class="btn-sah-act" data-pd-delta="1">+1 PD</button>
                <button type="button" class="btn-sah-act" data-pd-delta="5">+5 PD</button>
              ` : ''}
            </div>
          </div>

          <div class="sah-card">
            <div class="sah-card-head">
              <strong>🧬 Separando Nível de Experiência (1–20) e NEX (0%–99%) (SaH p. 98)</strong>
              <span class="sah-pill-gold">Nível ${effLvl} • Exposição ${expNex}%</span>
            </div>
            <div class="sah-inline-row" style="margin-bottom:8px;">
              <label class="sah-mini-toggle ${char.useExperienceLevel ? 'is-on' : ''}">
                <input type="checkbox" id="modal-cb-exp-split" ${char.useExperienceLevel ? 'checked' : ''}>
                <span>Separar Nível Mundano & Exposição Paranormal</span>
              </label>
              ${char.useExperienceLevel ? `
                <label style="font-size:11px; color:#cbd5e1;">Nível (1–20):
                  <input type="number" id="in-sah-exp-lvl" min="1" max="20" value="${effLvl}" class="sah-num-in">
                </label>
                <label style="font-size:11px; color:#cbd5e1;">NEX Exposição (%):
                  <input type="number" id="in-sah-exp-nex" min="0" max="99" value="${expNex}" class="sah-num-in">
                </label>
              ` : ''}
            </div>
            <div class="sah-inline-row">
              <span style="font-size:11px; color:#94a3b8;">Gatilhos Oficiais de Exposição:</span>
              <button type="button" class="btn-sah-act" data-exp-ev="moderada">+1% Moderada</button>
              <button type="button" class="btn-sah-act" data-exp-ev="profunda">+2% Profunda (VD≤300)</button>
              <button type="button" class="btn-sah-act" data-exp-ev="total">+5% Total (VD 300+)</button>
              <button type="button" class="btn-sah-act" data-exp-ev="ritual">+1% Aprender Ritual (1º)</button>
            </div>
            <div class="sah-alterations-list">
              ${alterations.length === 0
                ? '<div class="sah-empty">Nenhuma alteração paranormal ativa (ocorrem a partir de NEX 25%, 35%, 50%, 60%, 75% e 90%).</div>'
                : alterations.map(a => `<div class="sah-alt-item"><strong>${escapeHtml(a.title)}:</strong> ${escapeHtml(a.effect)}</div>`).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'perseguicao') {
      if (!chaseState.active) {
        const players = getAllPlayerCharsInBrowser();
        initChaseScene({
          targetSuccesses: 3,
          maxFailures: 3,
          baseDt: 20,
          participants: players.length > 0 ? players : [char]
        });
      }
      const runners = Object.values(chaseState.runners);
      bodyHtml = `
        <div class="sah-card">
          <div class="sah-card-head">
            <strong>🏃 Rastreador Tático de Perseguição (SaH p. 90–91)</strong>
            <div style="display:flex; gap:6px; align-items:center;">
              <select id="sel-chase-scale" class="sah-select">
                <option value="2:2" ${chaseState.targetSuccesses === 2 ? 'selected' : ''}>Curta (2 Sucessos / 2 Falhas)</option>
                <option value="3:3" ${chaseState.targetSuccesses === 3 ? 'selected' : ''}>Padrão (3 Sucessos / 3 Falhas)</option>
                <option value="5:3" ${chaseState.targetSuccesses === 5 ? 'selected' : ''}>Longa (5 Sucessos / 3 Falhas)</option>
                <option value="7:3" ${chaseState.targetSuccesses === 7 ? 'selected' : ''}>Caçada (7 Sucessos / 3 Falhas)</option>
              </select>
              <label style="font-size:11px; color:#cbd5e1;">DT Base:
                <input type="number" id="in-chase-dt" value="${chaseState.baseDt}" min="5" max="45" class="sah-num-in">
              </label>
              <label class="sah-mini-toggle ${chaseState.motorized ? 'is-on' : ''}">
                <input type="checkbox" id="cb-chase-motor" ${chaseState.motorized ? 'checked' : ''}>
                <span>🚗 Veículo (Pilotagem)</span>
              </label>
              <button type="button" class="btn-sah-gold" id="btn-roll-chase-event">🎲 Evento (1d20)</button>
              <button type="button" class="btn-sah-ghost" id="btn-reset-chase">↺ Reiniciar</button>
            </div>
          </div>
          ${chaseState.currentEvent ? `
            <div class="sah-event-banner">
              <strong>Evento d20 = ${chaseState.currentEvent.d20} — ${escapeHtml(chaseState.currentEvent.name)}:</strong> ${escapeHtml(chaseState.currentEvent.desc)}
            </div>
          ` : ''}
          ${chaseState.roundDtMod ? `<div class="sah-status-strip">Obstáculo ativo nesta rodada: <strong>${chaseState.roundDtMod} na DT</strong> (DT efetiva ${Math.max(5, chaseState.baseDt + chaseState.roundDtMod)})</div>` : ''}
          <div class="sah-runners-list">
            ${runners.map(r => `
              <div class="sah-runner-row status-${r.status}">
                <div class="sah-runner-info">
                  <strong>${escapeHtml(r.name)}</strong>
                  <button type="button" class="btn-sah-role" data-runner-role="${r.id}">${r.role === 'cacador' ? '🎯 Caçador' : '🦌 Presa'}</button>
                  <span class="sah-score-pill ok">✓ ${r.successes}/${chaseState.targetSuccesses}</span>
                  <span class="sah-score-pill fail">✕ ${r.failures}/${chaseState.maxFailures}</span>
                  ${r.status === 'won' ? '<span class="sah-badge-win">ESCAPOU / ALCANÇOU!</span>' : ''}
                  ${r.status === 'lost' ? '<span class="sah-badge-lose">CAPTURADO / PERDEU!</span>' : ''}
                </div>
                <div class="sah-runner-actions">
                  <button type="button" class="btn-sah-act" data-chase-act="correr" data-cid="${r.id}">🏃 Correr</button>
                  <button type="button" class="btn-sah-act" data-chase-act="cortar_caminho" data-cid="${r.id}" title="-2d20, ganha +2 sucessos">⚡ Cortar (-2d)</button>
                  <button type="button" class="btn-sah-act" data-chase-act="esforco_extra" data-cid="${r.id}" title="+1d20, sofre Nd4 PV">🩸 Esforço (+1d)</button>
                  ${r.role === 'presa' ? `
                    <button type="button" class="btn-sah-act" data-chase-act="criar_obstaculo" data-cid="${r.id}" title="Força DT 15 reduz DT em -5">🚧 Obstáculo</button>
                    <button type="button" class="btn-sah-act" data-chase-act="despistar" data-cid="${r.id}" title="Furtividade: +2 sucessos ou +2 falhas">🌫️ Despistar</button>
                  ` : ''}
                  <button type="button" class="btn-sah-act" data-chase-act="sacrificio" data-cid="${r.id}" title="Falha própria, +1d20 para aliados">🛡️ Sacrifício</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (tab === 'furtividade') {
      if (!stealthState.active) {
        const players = getAllPlayerCharsInBrowser();
        initStealthScene(players.length > 0 ? players : [char], 15);
      }
      const summary = recalcStealthExposures();
      const agents = Object.values(stealthState.agents);
      const distractDt = 15 + stealthState.distractUses * 5;

      bodyHtml = `
        <div class="sah-card">
          <div class="sah-card-head">
            <strong>👁️ Medidor de Visibilidade & Furtividade (SaH p. 92–93)</strong>
            <div style="display:flex; gap:8px; align-items:center;">
              <span class="${summary.groupAlarm ? 'sah-badge-lose' : 'sah-pill-cyan'}">
                Visibilidade do Grupo: ${summary.groupVisibility}/5 ${summary.groupAlarm ? '⚠️ GRUPO DESCOBERTO!' : ''}
              </span>
              <button type="button" class="btn-sah-gold" id="btn-roll-stealth-event">🎲 Evento Algoz (1d20)</button>
              <button type="button" class="btn-sah-ghost" id="btn-reset-stealth">↺ Zerar Visibilidade</button>
            </div>
          </div>
          ${stealthState.lastEvent ? `
            <div class="sah-event-banner">
              <strong>Evento d20 = ${stealthState.lastEvent.d20}:</strong> ${escapeHtml(stealthState.lastEvent.desc)}
              ${stealthState.lastEvent.targetAgentName ? ` (Alvo sorteado: <strong>${escapeHtml(stealthState.lastEvent.targetAgentName)}</strong>)` : ''}
            </div>
          ` : ''}
          <div class="sah-runners-list">
            ${agents.map(a => `
              <div class="sah-runner-row ${a.exposed ? 'status-lost' : ''}">
                <div class="sah-runner-info">
                  <strong>${escapeHtml(a.name)}</strong>
                  <span class="sah-vis-pips">
                    ${[0, 1, 2].map(idx => `<span class="vis-pip ${a.visibility > idx ? 'lit' : ''}">👁️</span>`).join('')}
                  </span>
                  <span class="sah-score-pill ${a.exposed ? 'fail' : 'ok'}">Vis: ${a.visibility}/3</span>
                  ${a.exposed ? '<span class="sah-badge-lose">🚨 VISTO PELO ALGOZ!</span>' : '<span style="font-size:11px; color:#4ade80;">Oculto</span>'}
                </div>
                <div class="sah-runner-actions">
                  <button type="button" class="btn-sah-act" data-st-act="discreta" data-cid="${a.id}" title="+0 Visibilidade, metade deslocamento, -1d20">🤫 Discreta (+0)</button>
                  <button type="button" class="btn-sah-act" data-st-act="comum" data-cid="${a.id}">🚶 Comum (+1)</button>
                  <button type="button" class="btn-sah-act" data-st-act="chamativa" data-cid="${a.id}">📢 Chamativa (+2)</button>
                  <button type="button" class="btn-sah-act" data-st-act="esconder" data-cid="${a.id}">🌑 Esconder-se (DT ${stealthState.baseHideDt})</button>
                  <button type="button" class="btn-sah-act" data-st-act="distrair" data-cid="${a.id}">🪨 Distrair (DT ${distractDt})</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (tab === 'fabricacao') {
      const q = (uiState.craftSearch || '').toLowerCase().trim();
      const items = getCraftableItemsList().filter(it =>
        !q || it.name.toLowerCase().includes(q) || it.profession.toLowerCase().includes(q) || it.type.toLowerCase().includes(q)
      );
      const hasKit = hasProfessionKitInInventory(char);

      bodyHtml = `
        <div class="sah-card">
          <div class="sah-card-head">
            <strong>🔧 Bancada de Fabricação em Campo (SaH p. 94 — Tabela 2.5)</strong>
            <span class="${hasKit ? 'sah-pill-cyan' : 'sah-badge-lose'}">
              ${hasKit ? '🧰 Kit detectado no inventário (+0)' : '⚠️ Sem Kit no inventário (-5 no teste)'}
            </span>
          </div>
          <div class="sah-inline-row" style="margin-bottom:8px;">
            <input type="text" id="in-sah-craft-search" value="${escapeHtml(uiState.craftSearch)}" placeholder="Buscar arma, munição, explosivo, cicatrizante, equipamento..." class="sah-search-in">
            <label class="sah-mini-toggle" id="lbl-craft-imp">
              <input type="checkbox" id="cb-sah-craft-improvised">
              <span>🩹 Fabricar Versão Improvisada (-5 na DT • dura 1 cena)</span>
            </label>
          </div>
          <div class="sah-craft-grid">
            ${items.slice(0, 48).map(it => {
              const dt = CRAFT_DT_BY_CATEGORY[String(it.category)] ?? 15;
              const progStd = char._craftProgress?.[`${it.id}_std`] || 0;
              const progImp = char._craftProgress?.[`${it.id}_imp`] || 0;
              const progTxt = (progStd || progImp) ? ` (${Math.max(progStd, progImp)}/${it.actionsRequired})` : '';
              return `
                <div class="sah-craft-card">
                  <div>
                    <strong>${escapeHtml(it.name)}</strong>
                    <div style="font-size:10.5px; color:#94a3b8;">Cat ${it.category} (DT ${dt}) • ${it.profession} • ${it.actionsRequired} ação(ões)${progTxt}</div>
                  </div>
                  <button type="button" class="btn-sah-gold btn-do-craft" data-item-id="${it.id}">🔨 Fabricar</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (tab === 'complexa') {
      const rituals = Array.isArray(char.rituals) && char.rituals.length > 0
        ? char.rituals
        : (root.OfficialRitualsCatalog || []).slice(0, 12);
      const st = char.activeComplexCast;

      bodyHtml = `
        <div class="sah-pane-grid">
          <div class="sah-card">
            <div class="sah-card-head">
              <strong>🕯️ Conjuração Complexa em 3 Rodadas (SaH p. 114–117)</strong>
              <span class="sah-pill-gold">Extrapolando Limites: +PRE no Limite de PE e +1 Círculo</span>
            </div>
            ${!st ? `
              <p class="sah-help">Inicie as 3 etapas (1ª O Símbolo • 2ª Componentes/Catalisador • 3ª Invocando a Entidade). O conjurador fica Desprevenido até concluir.</p>
              <div class="sah-inline-row" style="flex-wrap:wrap; gap:8px;">
                <select id="sel-cc-ritual" class="sah-select">
                  ${rituals.map((r, idx) => `<option value="${idx}">${escapeHtml(r.name)} (${escapeHtml(r.element || 'Conhecimento')} • ${escapeHtml(String(r.circle || '1º'))})</option>`).join('')}
                </select>
                <select id="sel-cc-symbol" class="sah-select">
                  ${Object.entries(STAGE1_SYMBOL_BONUSES).map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join('')}
                </select>
              </div>
              <div class="sah-inline-row" style="margin-top:8px; flex-wrap:wrap;">
                <label class="sah-mini-toggle"><input type="checkbox" id="cb-cc-sacrifice"><span>🔥 Consumir Componente na 2ª Etapa (+1d20)</span></label>
                <label class="sah-mini-toggle"><input type="checkbox" id="cb-cc-accel"><span>⚡ Acelerar Ritual (+4 PE, -1 rodada)</span></label>
                <label class="sah-mini-toggle"><input type="checkbox" id="cb-cc-tattoo"><span>🖋️ Tatuagem Ritualística (-1 PE, pula 1ª etapa)</span></label>
                <label class="sah-mini-toggle"><input type="checkbox" id="cb-cc-unknown"><span>⚠️ Ritual Desconhecido (+5 DT • Falha gera Desastre 1d8!)</span></label>
              </div>
              <div style="margin-top:10px;">
                <button type="button" class="btn-sah-gold" id="btn-cc-start">🕯️ Iniciar 1ª Rodada de Conjuração Complexa</button>
              </div>
            ` : `
              <div class="sah-event-banner">
                <strong>Conjuração em Andamento: ${escapeHtml(st.ritualName)}</strong> — Etapa Atual: <strong>${st.stage}ª / 3</strong>
                <div style="font-size:11px; margin-top:4px;">Limite de PE Extrapolado: <strong>${st.extrapolatedPeLimit}</strong> • Símbolo: <strong>${escapeHtml(STAGE1_SYMBOL_BONUSES[st.symbolChoice]?.label || 'Padrão')}</strong> ${st.unknownRitual ? '• <strong style="color:#f87171;">RITUAL DESCONHECIDO (+5 DT)</strong>' : ''}</div>
              </div>
              <div class="sah-inline-row" style="margin-top:8px;">
                <label style="font-size:11px; color:#cbd5e1;">PE/PD totais nesta invocação:
                  <input type="number" id="in-cc-pe-total" value="${st.baseCost}" min="1" max="${st.extrapolatedPeLimit + 5}" class="sah-num-in">
                </label>
                <label style="font-size:11px; color:#cbd5e1;">Ações Padrão Extras (+2 cada):
                  <input type="number" id="in-cc-extra-act" value="${st.extraStandardActions || 0}" min="0" max="6" class="sah-num-in">
                </label>
                ${st.stage < 3
                  ? `<button type="button" class="btn-sah-gold" id="btn-cc-next">⏩ Concluir ${st.stage}ª Etapa → Avançar Rodada</button>`
                  : `<button type="button" class="btn-sah-emerald" id="btn-cc-finish">🔮 3ª Etapa: Invocar a Entidade (Rolar Ocultismo)</button>`
                }
                <button type="button" class="btn-sah-danger" id="btn-cc-abort">✕ Interromper Concentração</button>
              </div>
            `}
          </div>

          <div class="sah-card">
            <div class="sah-card-head">
              <strong>💥 Tabela de Desastres Paranormais (1d8 — SaH p. 118)</strong>
              <button type="button" class="btn-sah-danger" id="btn-roll-disaster-1d8">☢️ Rolar Desastre Paranormal (1d8)</button>
            </div>
            <p class="sah-help">Ocorre automaticamente ao falhar em um Ritual Desconhecido, ou quando invocado diretamente pelo Mestre.</p>
            <div class="sah-inline-row">
              <label style="font-size:11px; color:#cbd5e1;">Círculo:
                <select id="sel-dis-circle" class="sah-select">
                  <option value="1">1º Círculo</option>
                  <option value="2">2º Círculo</option>
                  <option value="3">3º Círculo</option>
                  <option value="4">4º Círculo</option>
                </select>
              </label>
              <label style="font-size:11px; color:#cbd5e1;">Elemento:
                <select id="sel-dis-elem" class="sah-select">
                  <option value="Sangue">Sangue</option>
                  <option value="Morte">Morte</option>
                  <option value="Conhecimento">Conhecimento</option>
                  <option value="Energia">Energia</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      `;
    }

    backdrop.innerHTML = `
      <div class="enigma-modal-card sah-modal-card" role="dialog" aria-modal="true">
        <div class="enigma-modal-header">
          <div>
            <div style="font-size:10px; letter-spacing:1.2px; color:#22d3ee; text-transform:uppercase; font-weight:700;">
              C.R.I.S // SUPLEMENTO OFICIAL SOBREVIVENDO AO HORROR v1.3
            </div>
            <h3 style="margin:2px 0 0; font-family:Oswald,sans-serif; font-size:18px; color:#f8fafc;">
              ☣️ Central Tática de Horror — ${escapeHtml(char.name)}
            </h3>
          </div>
          <button type="button" class="enigma-modal-close" id="btn-close-sah-modal">✕</button>
        </div>
        <div class="sah-tabs-bar">
          ${tabs.map(t => `<button type="button" class="btn-sah-tab ${t.id === tab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="enigma-modal-body sah-modal-body">
          ${bodyHtml}
        </div>
        <div class="enigma-modal-footer">
          <span style="font-size:11px; color:#94a3b8;">Isolamento ativo: exclusivo de operações Sobrevivendo ao Horror</span>
          <button type="button" class="btn-enigma-save" id="btn-done-sah-modal">Concluir</button>
        </div>
      </div>
    `;

    // Bind Modal Events
    backdrop.querySelector('#btn-close-sah-modal')?.addEventListener('click', closeSahModal);
    backdrop.querySelector('#btn-done-sah-modal')?.addEventListener('click', closeSahModal);
    backdrop.querySelectorAll('.btn-sah-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        uiState.activeTab = btn.getAttribute('data-tab');
        renderSahModalContents(backdrop);
      });
    });

    // Tab 1: Medo
    backdrop.querySelectorAll('.btn-sah-vision').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = triggerFearVision(char, btn.getAttribute('data-vision-id'));
        if (res) {
          const fxTxt = res.autoFearEffect ? `<br>😱 <strong>Efeito de Medo (${res.autoFearEffect.effectiveRoll}): ${res.autoFearEffect.effect.name}</strong> — ${res.autoFearEffect.effect.desc}` : '';
          notifyHostSync(char, `😱 ${res.vision.name}`, `Vontade: <strong>${res.saveRoll.total}</strong> vs DT ${res.vision.dt} (${res.passed ? 'Passou' : 'Falhou'}) → Perdeu <strong>${res.finalDamage} ${res.pool}</strong>.${fxTxt}`, `-${res.finalDamage} ${res.pool}`);
          renderSahModalContents(backdrop);
        }
      });
    });
    backdrop.querySelectorAll('[data-env-dmg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const amt = parseInt(btn.getAttribute('data-env-dmg'), 10) || 1;
        const dmgRes = applyMentalDamageToChar(char, amt, true);
        const fx = dmgRes.reachedZero ? rollFearEffect2d10(char) : null;
        notifyHostSync(char, '🏚️ Ambiente Horripilante', `${char.name} sofreu <strong>${dmgRes.applied} ${dmgRes.pool}</strong>.${fx ? `<br>😱 <strong>${fx.effect.name}</strong>: ${fx.effect.desc}` : ''}`, `-${dmgRes.applied} ${dmgRes.pool}`);
        renderSahModalContents(backdrop);
      });
    });
    backdrop.querySelector('#btn-roll-fear-2d10')?.addEventListener('click', () => {
      const fx = rollFearEffect2d10(char);
      if (fx) {
        notifyHostSync(char, `😱 Efeito de Medo (2d10 = ${fx.effectiveRoll}): ${fx.effect.name}`, `${escapeHtml(fx.effect.desc)}${fx.extraNote ? `<br><strong>${escapeHtml(fx.extraNote)}</strong>` : ''}`, `2d10=${fx.effectiveRoll}`);
        renderSahModalContents(backdrop);
      }
    });
    backdrop.querySelector('#btn-calm-agent')?.addEventListener('click', () => {
      const res = performCalmAction(char, char, 'Diplomacia');
      if (res) {
        notifyHostSync(char, `🤝 Ação Acalmar (DT ${res.dt})`, `Teste: <strong>${res.roll.total}</strong> vs DT ${res.dt} → ${res.passed ? '<strong>Sucesso! Recuperou +1 e estabilizou o pânico.</strong>' : '<strong>Falhou!</strong>'}`, res.passed ? 'ACALMOU' : 'FALHOU');
        renderSahModalContents(backdrop);
      }
    });
    backdrop.querySelector('#btn-surrender-fear')?.addEventListener('click', () => {
      const res = surrenderToFear(char);
      if (res.success && res.secondEffect) {
        notifyHostSync(char, `🖤 Se Entregar para o Medo!`, `${char.name} entregou-se ao terror: <strong>${res.secondEffect.effect.name}</strong> (${res.secondEffect.effectiveRoll}). Na próxima rodada recuperará ${getEffectiveLevel(char)}d4!`, 'ENTREGA');
        renderSahModalContents(backdrop);
      }
    });
    backdrop.querySelector('#btn-surrender-recover')?.addEventListener('click', () => {
      const rec = resolveSurrenderNextRoundRecovery(char);
      if (rec) {
        notifyHostSync(char, `🌅 Superação do Medo (${rec.formula})`, `${char.name} recuperou <strong>+${rec.healed}</strong> e limpou Paralisado/Inconsciente!`, `+${rec.healed}`);
        renderSahModalContents(backdrop);
      }
    });
    backdrop.querySelector('#btn-reset-fear-scene')?.addEventListener('click', () => {
      char.sceneFearCount = 0;
      char.sceneCalmCount = 0;
      char.activeFearEffects = [];
      notifyHostSync(char);
      renderSahModalContents(backdrop);
    });

    // Tab 2: PD & NEX
    backdrop.querySelector('#modal-cb-pd')?.addEventListener('change', (e) => {
      togglePdMode(char, e.target.checked);
      notifyHostSync(char);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelectorAll('[data-pd-delta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = parseInt(btn.getAttribute('data-pd-delta'), 10) || 0;
        const maxPd = char.maxPd || calcMaxPd(char);
        char.currentPd = Math.max(0, Math.min(maxPd, (Number(char.currentPd ?? maxPd) || 0) + d));
        char.pd = char.currentPd;
        notifyHostSync(char);
        renderSahModalContents(backdrop);
      });
    });
    backdrop.querySelector('#modal-cb-exp-split')?.addEventListener('change', (e) => {
      toggleExperienceLevelSplit(char, e.target.checked);
      notifyHostSync(char);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#in-sah-exp-lvl')?.addEventListener('change', (e) => {
      char.experienceLevel = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1));
      recalculateVitalsFromExperienceLevel(char);
      notifyHostSync(char);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#in-sah-exp-nex')?.addEventListener('change', (e) => {
      char.exposureNex = Math.max(0, Math.min(99, parseInt(e.target.value, 10) || 0));
      notifyHostSync(char);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelectorAll('[data-exp-ev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = applyExposureEvent(char, btn.getAttribute('data-exp-ev'), 1);
        if (res) {
          notifyHostSync(char, `🧬 Exposição Paranormal (+${res.gained}% NEX)`, `${char.name} agora possui <strong>NEX ${res.newNex}%</strong>${res.doubledByMonstruoso ? ' (dobrado por Trilha Monstruoso!)' : ''}.`, `NEX ${res.newNex}%`);
          renderSahModalContents(backdrop);
        }
      });
    });

    // Tab 3: Perseguição
    backdrop.querySelector('#sel-chase-scale')?.addEventListener('change', (e) => {
      const [s, f] = e.target.value.split(':').map(Number);
      chaseState.targetSuccesses = s;
      chaseState.maxFailures = f;
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#in-chase-dt')?.addEventListener('change', (e) => {
      chaseState.baseDt = parseInt(e.target.value, 10) || 20;
    });
    backdrop.querySelector('#cb-chase-motor')?.addEventListener('change', (e) => {
      chaseState.motorized = e.target.checked;
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#btn-roll-chase-event')?.addEventListener('click', () => {
      const ev = rollChaseEvent1d20();
      notifyHostSync(null, `🏃 Evento de Perseguição (1d20 = ${ev.d20})`, `<strong>${ev.name}:</strong> ${ev.desc}`, `d20=${ev.d20}`);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#btn-reset-chase')?.addEventListener('click', () => {
      initChaseScene({ targetSuccesses: chaseState.targetSuccesses, maxFailures: chaseState.maxFailures, baseDt: chaseState.baseDt, motorized: chaseState.motorized, participants: getAllPlayerCharsInBrowser() });
      renderSahModalContents(backdrop);
    });
    backdrop.querySelectorAll('[data-runner-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rid = btn.getAttribute('data-runner-role');
        if (chaseState.runners[rid]) {
          chaseState.runners[rid].role = chaseState.runners[rid].role === 'presa' ? 'cacador' : 'presa';
          renderSahModalContents(backdrop);
        }
      });
    });
    backdrop.querySelectorAll('[data-chase-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cid');
        const act = btn.getAttribute('data-chase-act');
        const actor = (window.state?.data?.characters?.[cid]) || (window.state?.characters?.[cid]) || char;
        const res = executeChaseAction(actor, act);
        if (res && !res.error) {
          notifyHostSync(actor, `🏃 Perseguição (${actor.name}): ${act}`, `Teste: <strong>${res.roll ? res.roll.total : 'Auto'}</strong> vs DT ${res.dt} → Sucessos: <strong>${res.runner.successes}/${chaseState.targetSuccesses}</strong> | Falhas: <strong>${res.runner.failures}/${chaseState.maxFailures}</strong>. ${res.note || ''}`, res.passed ? 'SUCESSO' : 'FALHA');
          renderSahModalContents(backdrop);
        } else if (res?.error && typeof window.showToast === 'function') {
          window.showToast(res.error, 'warning');
        }
      });
    });

    // Tab 4: Furtividade
    backdrop.querySelector('#btn-roll-stealth-event')?.addEventListener('click', () => {
      const ev = rollStealthEvent1d20();
      notifyHostSync(null, `👁️ Evento de Furtividade (1d20 = ${ev.d20})`, `${ev.desc}${ev.targetAgentName ? ` (Alvo: <strong>${ev.targetAgentName}</strong>)` : ''}`, `Vis Grupo ${ev.groupVisibility}/5`);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#btn-reset-stealth')?.addEventListener('click', () => {
      initStealthScene(getAllPlayerCharsInBrowser(), stealthState.baseHideDt);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelectorAll('[data-st-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cid');
        const act = btn.getAttribute('data-st-act');
        const actor = (window.state?.data?.characters?.[cid]) || (window.state?.characters?.[cid]) || char;
        const res = executeStealthAction(actor, act);
        if (res) {
          notifyHostSync(actor, `👁️ Furtividade (${actor.name})`, `${res.note} (Visibilidade: <strong>${res.agent.visibility}/3</strong> | Grupo: <strong>${res.groupVisibility}/5</strong>)`, `Vis ${res.agent.visibility}`);
          renderSahModalContents(backdrop);
        }
      });
    });

    // Tab 5: Fabricação em Campo
    backdrop.querySelector('#in-sah-craft-search')?.addEventListener('input', (e) => {
      uiState.craftSearch = e.target.value;
      renderSahModalContents(backdrop);
      const input = backdrop.querySelector('#in-sah-craft-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    });
    backdrop.querySelectorAll('.btn-do-craft').forEach(btn => {
      btn.addEventListener('click', () => {
        const imp = Boolean(backdrop.querySelector('#cb-sah-craft-improvised')?.checked);
        const res = attemptFieldCraft(char, btn.getAttribute('data-item-id'), { improvised: imp });
        if (res) {
          notifyHostSync(char, `🔧 Fabricação em Campo: ${res.item.name}`, `Profissão (${res.item.profession}): <strong>${res.roll.total}</strong> vs DT ${res.dt} → ${res.passed ? `Progresso <strong>${res.progress}</strong>${res.completed ? ' — <strong>Item adicionado ao inventário!</strong>' : ''}` : '<strong>Falhou na manutenção!</strong>'}`, res.completed ? 'FABRICADO!' : res.progress);
          renderSahModalContents(backdrop);
        }
      });
    });

    // Tab 6: Conjuração Complexa & Desastres 1d8
    backdrop.querySelector('#btn-cc-start')?.addEventListener('click', () => {
      const rituals = Array.isArray(char.rituals) && char.rituals.length > 0 ? char.rituals : (root.OfficialRitualsCatalog || []).slice(0, 12);
      const rIdx = parseInt(backdrop.querySelector('#sel-cc-ritual')?.value, 10) || 0;
      const chosenRit = rituals[rIdx];
      if (!chosenRit) return;
      const st = startComplexCast(char, chosenRit, {
        symbolChoice: backdrop.querySelector('#sel-cc-symbol')?.value || 'none',
        sacrificeComponents: Boolean(backdrop.querySelector('#cb-cc-sacrifice')?.checked),
        accelerateRitual: Boolean(backdrop.querySelector('#cb-cc-accel')?.checked),
        tattooSkipStage1: Boolean(backdrop.querySelector('#cb-cc-tattoo')?.checked),
        unknownRitual: Boolean(backdrop.querySelector('#cb-cc-unknown')?.checked)
      });
      notifyHostSync(char, `🕯️ Conjuração Complexa Iniciada: ${st.ritualName}`, `${char.name} iniciou a ${st.stage}ª Etapa (fica Desprevenido enquanto canaliza o símbolo).`, `Etapa ${st.stage}/3`);
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#btn-cc-next')?.addEventListener('click', () => {
      const extraAct = parseInt(backdrop.querySelector('#in-cc-extra-act')?.value, 10) || 0;
      const totalPe = parseInt(backdrop.querySelector('#in-cc-pe-total')?.value, 10) || 1;
      const st = char.activeComplexCast;
      if (st && st.accelerateRitual && st.stage === 2) {
        const res = resolveComplexCastFinalStage(char, { extraStandardActions: extraAct, totalPeChosen: totalPe });
        notifyHostSync(char, `🔮 Conjuração Complexa Acelerada!`, `Ocultismo: <strong>${res.ocultRoll.total}</strong> vs DT ${res.dt} → ${res.passed ? '<strong>SUCESSO!</strong>' : '<strong>FALHOU!</strong>'}`, res.passed ? 'CONJURADO' : 'FALHOU');
      } else {
        const adv = advanceComplexCastStage(char, { extraStandardActions: extraAct, totalPeChosen: totalPe });
        notifyHostSync(char, `🕯️ Conjuração Complexa — Avançou para ${adv.stage}ª Etapa`, `${char.name} concluiu a etapa anterior e avançou a concentração.`, `Etapa ${adv.stage}/3`);
      }
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#btn-cc-finish')?.addEventListener('click', () => {
      const extraAct = parseInt(backdrop.querySelector('#in-cc-extra-act')?.value, 10) || 0;
      const totalPe = parseInt(backdrop.querySelector('#in-cc-pe-total')?.value, 10) || 1;
      const res = resolveComplexCastFinalStage(char, { extraStandardActions: extraAct, totalPeChosen: totalPe });
      if (res) {
        const disTxt = res.disaster ? `<br>☢️ <strong>DESASTRE PARANORMAL (1d8 = ${res.disaster.d8}): ${res.disaster.disaster.name}</strong> — ${res.disaster.effectSummary}` : '';
        notifyHostSync(char, `🔮 3ª Etapa: Invocando a Entidade`, `Ocultismo: <strong>${res.ocultRoll.total}</strong> vs DT ${res.dt} (Custo -${res.peCost}) → ${res.passed ? `<strong>RITUAL MANIFESTADO!</strong>${res.healPv ? ` (+${res.healPv} PV pelo Símbolo de Sangue)` : ''}` : '<strong>FALHA NA CONJURAÇÃO!</strong>'}${disTxt}`, res.passed ? `DT +${res.bonusRitualDt}` : 'FALHA');
        renderSahModalContents(backdrop);
      }
    });
    backdrop.querySelector('#btn-cc-abort')?.addEventListener('click', () => {
      delete char.activeComplexCast;
      getTokenConditions()?.removeCondition(char, 'desprevenido');
      notifyHostSync(char, '✕ Conjuração Complexa Interrompida', `${char.name} interrompeu o ritual.`, 'CANCELADO');
      renderSahModalContents(backdrop);
    });
    backdrop.querySelector('#btn-roll-disaster-1d8')?.addEventListener('click', () => {
      const cir = parseInt(backdrop.querySelector('#sel-dis-circle')?.value, 10) || 1;
      const elem = backdrop.querySelector('#sel-dis-elem')?.value || 'Sangue';
      const dis = rollParanormalDisaster1d8(char, cir, elem);
      if (dis) {
        notifyHostSync(char, `☢️ DESASTRE PARANORMAL (1d8 = ${dis.d8}): ${dis.disaster.name}`, `${escapeHtml(dis.disaster.desc)}<br><strong>${escapeHtml(dis.effectSummary)}</strong>`, `1d8=${dis.d8}`);
        renderSahModalContents(backdrop);
      }
    });
  }

  return {
    FEAR_VISIONS,
    FEAR_EFFECTS_TABLE_2D10,
    CHASE_EVENTS_TABLE,
    STEALTH_EVENTS_TABLE,
    CRAFT_DT_BY_CATEGORY,
    STAGE1_SYMBOL_BONUSES,
    PARANORMAL_DISASTERS_1D8,
    chaseState,
    stealthState,
    getActiveSystemBook,
    isSahActive,
    getEffectiveLevel,
    getExposureNexPercent,
    calcMaxPd,
    togglePdMode,
    convertMentalDamageFormulaToPd,
    toggleExperienceLevelSplit,
    recalculateVitalsFromExperienceLevel,
    applyExposureEvent,
    getNexAlterationsForChar,
    applyMentalDamageToChar,
    restoreMentalPool,
    triggerFearVision,
    rollFearEffect2d10,
    performCalmAction,
    surrenderToFear,
    resolveSurrenderNextRoundRecovery,
    initChaseScene,
    executeChaseAction,
    rollChaseEvent1d20,
    initStealthScene,
    executeStealthAction,
    rollStealthEvent1d20,
    getCraftableItemsList,
    attemptFieldCraft,
    startComplexCast,
    advanceComplexCastStage,
    resolveComplexCastFinalStage,
    rollParanormalDisaster1d8,
    renderSheetHorrorToolbar,
    openSahModal,
    closeSahModal
  };
});
