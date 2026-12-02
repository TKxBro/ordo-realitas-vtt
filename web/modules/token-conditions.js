/**
 * ============================================================================
 * ORDEM PARANORMAL v1.3 — MÓDULO CANÔNICO DAS 38 CONDIÇÕES & AUTOMAÇÃO TÁTICA
 * Ordo Realitas VTT (Mesa Tática + Central C.R.I.S + Bun/Node)
 *
 * - Todas as 38 Condições Oficiais do Apêndice (Livro Básico v1.3, L12287–12370)
 * - Regra Oficial de Não-Acúmulo de Penalidades Iguais (L12411: aplica a pior)
 * - Herança automática de condições compostas (Cego, Exausto, Paralisado, etc.)
 * - Cadeias de escalonamento (Abalado->Apavorado, Fatigado->Exausto->Inconsciente,
 *   Fraco->Debilitado->Inconsciente, Frustrado->Esmorecido)
 * - Automação direta nos dados (CrisEngine.rollSkill / executeAttack), Defesa,
 *   Deslocamento e Custo de PE (+1 PE em Alquebrado)
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.TokenConditionsModule = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

  // --------------------------------------------------------------------------
  // 1. AS 38 CONDIÇÕES OFICIAIS DE ORDEM PARANORMAL RPG v1.3
  // --------------------------------------------------------------------------
  const CONDITIONS = [
    {
      id: 'abalado',
      name: 'Abalado',
      emoji: '😨',
      color: '#f59e0b',
      rgb: '245, 158, 11',
      category: 'mental',
      typeTag: 'Medo',
      escalatesTo: 'apavorado',
      autoTag: '-1d20 em testes',
      description: 'O personagem sofre –1d20 em testes. Se ficar abalado novamente, em vez disso fica apavorado. Condição de medo.'
    },
    {
      id: 'agarrado',
      name: 'Agarrado',
      emoji: '🤼',
      color: '#d97706',
      rgb: '217, 119, 6',
      category: 'physical',
      typeTag: 'Paralisia',
      inherits: ['desprevenido', 'imovel'],
      autoTag: '-5 Def, 0m, -1d20 Ataque',
      description: 'O personagem fica desprevenido e imóvel, sofre –1d20 em testes de ataque e só pode atacar com armas leves. Ataques à distância contra um alvo envolvido na manobra agarrar têm 50% de chance de acertar o alvo errado. Condição de paralisia.'
    },
    {
      id: 'alquebrado',
      name: 'Alquebrado',
      emoji: '💔',
      color: '#c084fc',
      rgb: '192, 132, 252',
      category: 'mental',
      typeTag: 'Mental',
      autoTag: '+1 PE em habilidades/rituais',
      description: 'O custo em pontos de esforço das habilidades e dos rituais do personagem aumenta em +1. Condição mental.'
    },
    {
      id: 'apavorado',
      name: 'Apavorado',
      emoji: '😱',
      color: '#dc2626',
      rgb: '220, 38, 38',
      category: 'mental',
      typeTag: 'Medo',
      autoTag: '-2d20 em perícias',
      description: 'O personagem sofre –2d20 em testes de perícia e deve fugir da fonte do medo da maneira mais eficiente possível. Se não puder, poderá agir, mas não poderá se aproximar voluntariamente da fonte do medo. Condição de medo.'
    },
    {
      id: 'asfixiado',
      name: 'Asfixiado',
      emoji: '🫁',
      color: '#06b6d4',
      rgb: '6, 182, 212',
      category: 'physical',
      typeTag: 'Física',
      autoTag: 'Fortitude DT 5+5/teste ou 1d6 PV',
      description: 'O personagem não pode respirar. Pode prender a respiração por um número de rodadas igual ao seu Vigor; depois disso, faz teste de Fortitude por rodada (DT 5 + 5 por teste anterior) ou cai inconsciente e perde 1d6 PV por rodada.'
    },
    {
      id: 'atordoado',
      name: 'Atordoado',
      emoji: '💫',
      color: '#fbbf24',
      rgb: '251, 191, 36',
      category: 'mental',
      typeTag: 'Mental',
      inherits: ['desprevenido'],
      autoTag: '-5 Def, sem ações',
      description: 'O personagem fica desprevenido e não pode fazer ações. Condição mental.'
    },
    {
      id: 'caido',
      name: 'Caído',
      emoji: '⤵️',
      color: '#78716c',
      rgb: '120, 113, 108',
      category: 'physical',
      typeTag: 'Posição',
      autoTag: '-2d20 atq CaC, 1,5m, -5/+5 Def',
      description: 'Deitado no chão. O personagem sofre –2d20 em ataques corpo a corpo e seu deslocamento é reduzido a 1,5m. Além disso, sofre –5 na Defesa contra ataques corpo a corpo, mas recebe +5 na Defesa contra ataques à distância.'
    },
    {
      id: 'cego',
      name: 'Cego',
      emoji: '🙈',
      color: '#475569',
      rgb: '71, 85, 105',
      category: 'physical',
      typeTag: 'Sentidos',
      inherits: ['desprevenido', 'lento'],
      autoTag: '-5 Def, Lento, -2d20 FOR/AGI',
      description: 'O personagem fica desprevenido e lento, não pode fazer testes de Percepção para observar e sofre –2d20 em testes de perícias baseadas em Agilidade ou Força. Todos os alvos de seus ataques recebem camuflagem total (50% falha). Condição de sentidos.'
    },
    {
      id: 'confuso',
      name: 'Confuso',
      emoji: '🌀',
      color: '#a855f7',
      rgb: '168, 85, 247',
      category: 'mental',
      typeTag: 'Mental',
      autoTag: '1d6 no início do turno',
      description: 'Comporta-se de modo aleatório. Role 1d6 no início do turno: 1) Move-se em direção aleatória (1d8); 2–3) Não faz ações, fica balbuciando; 4–5) Usa a arma em mãos para atacar o ser mais próximo; 6) A condição termina e pode agir normalmente. Condição mental.'
    },
    {
      id: 'debilitado',
      name: 'Debilitado',
      emoji: '🦴',
      color: '#ea580c',
      rgb: '234, 88, 12',
      category: 'physical',
      typeTag: 'Física',
      escalatesTo: 'inconsciente',
      autoTag: '-2d20 em AGI, FOR e VIG',
      description: 'O personagem sofre –2d20 em testes de Agilidade, Força e Vigor. Se ficar debilitado novamente, em vez disso fica inconsciente.'
    },
    {
      id: 'desprevenido',
      name: 'Desprevenido',
      emoji: '🛡️',
      color: '#f97316',
      rgb: '249, 115, 22',
      category: 'physical',
      typeTag: 'Tática',
      autoTag: '-5 Defesa, -1d20 Reflexos',
      description: 'Despreparado para reagir. O personagem sofre –5 na Defesa e –1d20 em Reflexos. Você fica desprevenido contra inimigos que não possa perceber.'
    },
    {
      id: 'doente',
      name: 'Doente',
      emoji: '🤒',
      color: '#84cc16',
      rgb: '132, 204, 22',
      category: 'physical',
      typeTag: 'Física',
      autoTag: 'Efeito de doença',
      description: 'Sob efeito de uma doença.'
    },
    {
      id: 'em_chamas',
      name: 'Em Chamas',
      emoji: '🔥',
      color: '#f97316',
      rgb: '249, 115, 22',
      category: 'physical',
      typeTag: 'Fogo',
      autoTag: '1d6 fogo/turno',
      description: 'O personagem está pegando fogo. No início de seus turnos, sofre 1d6 pontos de dano de fogo. Pode gastar uma ação padrão para apagar o fogo com as mãos; imersão em água também apaga as chamas.'
    },
    {
      id: 'enjoado',
      name: 'Enjoado',
      emoji: '🤢',
      color: '#65a30d',
      rgb: '101, 163, 13',
      category: 'physical',
      typeTag: 'Física',
      autoTag: 'Só 1 ação padrão OU movimento',
      description: 'O personagem só pode realizar uma ação padrão ou de movimento (não ambas) por rodada.'
    },
    {
      id: 'enlouquecendo',
      name: 'Enlouquecendo',
      emoji: '👁️',
      color: '#9333ea',
      rgb: '147, 51, 234',
      category: 'lethal',
      typeTag: 'Insanidade',
      autoTag: '0 SAN (3 turnos -> Insano)',
      description: 'Com 0 pontos de Sanidade. Se iniciar três turnos (não necessariamente consecutivos) enlouquecendo na mesma cena, fica insano (perde o personagem). Diplomacia (DT 20 + 5/uso) ou recuperar >= 1 SAN encerra.'
    },
    {
      id: 'enredado',
      name: 'Enredado',
      emoji: '🕸️',
      color: '#94a3b8',
      rgb: '148, 163, 184',
      category: 'physical',
      typeTag: 'Paralisia',
      inherits: ['lento', 'vulneravel'],
      autoTag: 'Lento, -2 Def, -1d20 Ataque',
      description: 'O personagem fica lento, vulnerável e sofre –1d20 em testes de ataque. Condição de paralisia.'
    },
    {
      id: 'envenenado',
      name: 'Envenenado',
      emoji: '🧪',
      color: '#10b981',
      rgb: '16, 185, 129',
      category: 'physical',
      typeTag: 'Veneno',
      autoTag: 'Efeito/dano de veneno',
      description: 'O efeito desta condição varia de acordo com o veneno (pode ser outra condição ou dano recorrente acumulativo; duração padrão cena).'
    },
    {
      id: 'esmorecido',
      name: 'Esmorecido',
      emoji: '😞',
      color: '#6366f1',
      rgb: '99, 102, 241',
      category: 'mental',
      typeTag: 'Mental',
      autoTag: '-2d20 em INT e PRE',
      description: 'O personagem sofre –2d20 em testes de Intelecto e Presença. Condição mental.'
    },
    {
      id: 'exausto',
      name: 'Exausto',
      emoji: '🥵',
      color: '#ca8a04',
      rgb: '202, 138, 4',
      category: 'physical',
      typeTag: 'Fadiga',
      inherits: ['debilitado', 'lento', 'vulneravel'],
      escalatesTo: 'inconsciente',
      autoTag: '-2d20 Físico, Lento, -2 Def',
      description: 'O personagem fica debilitado, lento e vulnerável. Se ficar exausto novamente, em vez disso fica inconsciente. Condição de fadiga.'
    },
    {
      id: 'fascinado',
      name: 'Fascinado',
      emoji: '✨',
      color: '#ec4899',
      rgb: '236, 72, 153',
      category: 'mental',
      typeTag: 'Mental',
      autoTag: '-2d20 Percepção, sem ações',
      description: 'Com a atenção presa em alguma coisa. O personagem sofre –2d20 em Percepção e não pode fazer ações, exceto observar aquilo que o fascinou. Qualquer ação hostil contra o personagem anula esta condição. Condição mental.'
    },
    {
      id: 'fatigado',
      name: 'Fatigado',
      emoji: '😮‍💨',
      color: '#eab308',
      rgb: '234, 179, 8',
      category: 'physical',
      typeTag: 'Fadiga',
      inherits: ['fraco', 'vulneravel'],
      escalatesTo: 'exausto',
      autoTag: '-1d20 Físico, -2 Def',
      description: 'O personagem fica fraco e vulnerável. Se ficar fatigado novamente, em vez disso fica exausto. Condição de fadiga.'
    },
    {
      id: 'fraco',
      name: 'Fraco',
      emoji: '🥀',
      color: '#f59e0b',
      rgb: '245, 158, 11',
      category: 'physical',
      typeTag: 'Física',
      escalatesTo: 'debilitado',
      autoTag: '-1d20 em AGI, FOR e VIG',
      description: 'O personagem sofre –1d20 em testes de Agilidade, Força e Vigor. Se ficar fraco novamente, em vez disso fica debilitado.'
    },
    {
      id: 'frustrado',
      name: 'Frustrado',
      emoji: '😣',
      color: '#818cf8',
      rgb: '129, 140, 248',
      category: 'mental',
      typeTag: 'Mental',
      escalatesTo: 'esmorecido',
      autoTag: '-1d20 em INT e PRE',
      description: 'O personagem sofre –1d20 em testes de Intelecto e Presença. Se ficar frustrado novamente, em vez disso fica esmorecido. Condição mental.'
    },
    {
      id: 'imovel',
      name: 'Imóvel',
      emoji: '⛓️',
      color: '#64748b',
      rgb: '100, 116, 139',
      category: 'physical',
      typeTag: 'Paralisia',
      autoTag: 'Deslocamento 0m',
      description: 'Todas as formas de deslocamento do personagem são reduzidas a 0m. Condição de paralisia.'
    },
    {
      id: 'inconsciente',
      name: 'Inconsciente',
      emoji: '💤',
      color: '#3b82f6',
      rgb: '59, 130, 246',
      category: 'lethal',
      typeTag: 'Crítica',
      inherits: ['indefeso'],
      autoTag: '-10 Def, sem ações/reações',
      description: 'O personagem fica indefeso e não pode fazer ações, incluindo reações. Balançar um ser para acordá-lo gasta uma ação padrão (exceto se estiver com 0 PV).'
    },
    {
      id: 'indefeso',
      name: 'Indefeso',
      emoji: '❌',
      color: '#b91c1c',
      rgb: '185, 28, 28',
      category: 'lethal',
      typeTag: 'Crítica',
      inherits: ['desprevenido'],
      autoTag: '-10 Defesa, falha Reflexos',
      description: 'O personagem é considerado desprevenido, mas sofre –10 na Defesa, falha automaticamente em testes de Reflexos e pode sofrer golpes de misericórdia.'
    },
    {
      id: 'lento',
      name: 'Lento',
      emoji: '🐢',
      color: '#14b8a6',
      rgb: '20, 184, 166',
      category: 'physical',
      typeTag: 'Paralisia',
      autoTag: 'Metade do deslocamento',
      description: 'Todas as formas de deslocamento do personagem são reduzidas à metade (arredonde para baixo para 1,5m) e ele não pode correr ou fazer investidas. Condição de paralisia.'
    },
    {
      id: 'machucado',
      name: 'Machucado',
      emoji: '🩹',
      color: '#f87171',
      rgb: '248, 113, 113',
      category: 'physical',
      typeTag: 'Estado',
      autoTag: '<= 50% PV máximos',
      description: 'O personagem tem metade ou menos de seus pontos de vida totais.'
    },
    {
      id: 'morrendo',
      name: 'Morrendo',
      emoji: '💀',
      color: '#991b1b',
      rgb: '153, 27, 27',
      category: 'lethal',
      typeTag: 'Morte',
      autoTag: '0 PV (3 turnos -> Morte)',
      description: 'Com 0 pontos de vida. Um personagem morrendo também fica inconsciente e, se iniciar três turnos (não necessariamente consecutivos) morrendo na mesma cena, morre. Medicina (DT 20 + 5/uso) estabiliza.'
    },
    {
      id: 'ofuscado',
      name: 'Ofuscado',
      emoji: '☀️',
      color: '#fde047',
      rgb: '253, 224, 71',
      category: 'physical',
      typeTag: 'Sentidos',
      autoTag: '-1d20 Ataque e Percepção',
      description: 'O personagem sofre –1d20 em testes de ataque e de Percepção. Condição de sentidos.'
    },
    {
      id: 'paralisado',
      name: 'Paralisado',
      emoji: '⚡',
      color: '#facc15',
      rgb: '250, 204, 21',
      category: 'physical',
      typeTag: 'Paralisia',
      inherits: ['imovel', 'indefeso'],
      autoTag: '0m, -10 Def, só ações mentais',
      description: 'O personagem fica imóvel e indefeso e só pode realizar ações puramente mentais. Condição de paralisia.'
    },
    {
      id: 'pasmo',
      name: 'Pasmo',
      emoji: '😶',
      color: '#a78bfa',
      rgb: '167, 139, 250',
      category: 'mental',
      typeTag: 'Mental',
      autoTag: 'Não pode fazer ações',
      description: 'O personagem não pode fazer ações. Condição mental.'
    },
    {
      id: 'perturbado',
      name: 'Perturbado',
      emoji: '🧠',
      color: '#d946ef',
      rgb: '217, 70, 239',
      category: 'mental',
      typeTag: 'Insanidade',
      autoTag: '< 50% SAN máxima',
      description: 'O personagem tem menos da metade de seus pontos de Sanidade (ou Determinação) máximos.'
    },
    {
      id: 'petrificado',
      name: 'Petrificado',
      emoji: '🗿',
      color: '#94a3b8',
      rgb: '148, 163, 184',
      category: 'lethal',
      typeTag: 'Transformação',
      inherits: ['inconsciente', 'indefeso'],
      autoTag: 'Inconsciente, -10 Def, RD 10',
      description: 'O personagem fica inconsciente e recebe resistência a dano 10.'
    },
    {
      id: 'sangrando',
      name: 'Sangrando',
      emoji: '🩸',
      color: '#dc2626',
      rgb: '220, 38, 38',
      category: 'physical',
      typeTag: 'Física',
      autoTag: 'Vigor DT 20 ou -1d6 PV/turno',
      description: 'Com um ferimento aberto. No início de seu turno, faz um teste de Vigor (DT 20): se passar, estabiliza e remove essa condição; se falhar, perde 1d6 PV e continua sangrando. Medicina (DT 20, ação completa) também remove.'
    },
    {
      id: 'surdo',
      name: 'Surdo',
      emoji: '🙉',
      color: '#6b7280',
      rgb: '107, 114, 128',
      category: 'physical',
      typeTag: 'Sentidos',
      autoTag: '-2d20 Iniciativa, falha Escutar',
      description: 'O personagem não pode fazer testes de Percepção para ouvir e sofre –2d20 em testes de Iniciativa. Além disso, é considerado em condição ruim para lançar rituais (Ocultismo DT 15 + PE). Condição de sentidos.'
    },
    {
      id: 'surpreendido',
      name: 'Surpreendido',
      emoji: '❗',
      color: '#fb923c',
      rgb: '251, 146, 60',
      category: 'physical',
      typeTag: 'Tática',
      inherits: ['desprevenido'],
      autoTag: '-5 Def, sem ações',
      description: 'Não ciente de seus inimigos. O personagem fica desprevenido e não pode fazer ações.'
    },
    {
      id: 'vulneravel',
      name: 'Vulnerável',
      emoji: '🎯',
      color: '#f43f5e',
      rgb: '244, 63, 94',
      category: 'physical',
      typeTag: 'Tática',
      autoTag: '-2 na Defesa',
      description: 'O personagem sofre –2 na Defesa.'
    }
  ];

  // Mapa rápido + alias legado 'agonizando' -> 'morrendo'
  const CONDITIONS_MAP = {};
  CONDITIONS.forEach(c => {
    CONDITIONS_MAP[c.id] = c;
  });
  const LEGACY_ALIASES = { agonizando: 'morrendo' };

  function normalizeCondId(id) {
    if (!id) return '';
    const clean = String(id).trim().toLowerCase();
    return LEGACY_ALIASES[clean] || clean;
  }

  function expandInheritedConditions(rawIds) {
    const expanded = new Set();
    const queue = (Array.isArray(rawIds) ? rawIds : []).map(normalizeCondId).filter(id => CONDITIONS_MAP[id]);
    while (queue.length > 0) {
      const cur = queue.shift();
      if (expanded.has(cur)) continue;
      expanded.add(cur);
      const def = CONDITIONS_MAP[cur];
      if (def && Array.isArray(def.inherits)) {
        def.inherits.forEach(parentId => {
          if (!expanded.has(parentId)) queue.push(parentId);
        });
      }
    }
    return expanded;
  }

  /**
   * Calcula todos os modificadores mecânicos ativos de um conjunto de condições,
   * respeitando a Regra Oficial de Não-Acúmulo (OPRPG v1.3, L12411: aplica a pior penalidade).
   */
  function computeConditionModifiers(rawIds) {
    const directIds = (Array.isArray(rawIds) ? rawIds : []).map(normalizeCondId).filter(id => CONDITIONS_MAP[id]);
    const expanded = expandInheritedConditions(directIds);

    // 1. Defesa Passiva (não acumula: -10 Indefeso < -5 Desprevenido < -2 Vulnerável)
    let defenseMod = 0;
    let defenseSource = '';
    if (expanded.has('indefeso')) {
      defenseMod = -10;
      defenseSource = 'Indefeso';
    } else if (expanded.has('desprevenido')) {
      defenseMod = -5;
      defenseSource = 'Desprevenido';
    } else if (expanded.has('vulneravel')) {
      defenseMod = -2;
      defenseSource = 'Vulnerável';
    }

    const isProne = expanded.has('caido');
    const extraPeCost = expanded.has('alquebrado') ? 1 : 0;
    const bonusRd = expanded.has('petrificado') ? 10 : 0;
    const autoFailReflexos = expanded.has('indefeso');
    const autoFailVisualPercepcao = expanded.has('cego');
    const autoFailAudioPercepcao = expanded.has('surdo');
    const cannotAct = expanded.has('inconsciente') || expanded.has('atordoado') || expanded.has('pasmo') || expanded.has('surpreendido') || expanded.has('petrificado');

    let speedMode = null;
    if (expanded.has('imovel') || expanded.has('inconsciente') || expanded.has('paralisado') || expanded.has('petrificado')) {
      speedMode = '0m';
    } else if (isProne) {
      speedMode = '1.5m';
    } else if (expanded.has('lento')) {
      speedMode = 'half';
    }

    function getSkillDiceMod(attrKey, skillName) {
      const attrUp = String(attrKey || '').toUpperCase();
      const normAttr = (attrUp === 'DEX' ? 'AGI' : attrUp === 'STR' ? 'FOR' : attrUp === 'CON' ? 'VIG' : attrUp);
      const skLow = String(skillName || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      const penalties = [0];
      const reasons = [];

      if (expanded.has('apavorado')) { penalties.push(-2); reasons.push('Apavorado -2d20'); }
      else if (expanded.has('abalado')) { penalties.push(-1); reasons.push('Abalado -1d20'); }

      if (normAttr === 'AGI' || normAttr === 'FOR' || normAttr === 'VIG') {
        if (expanded.has('debilitado')) { penalties.push(-2); reasons.push('Debilitado -2d20'); }
        else if (expanded.has('fraco')) { penalties.push(-1); reasons.push('Fraco -1d20'); }
      }

      if (normAttr === 'INT' || normAttr === 'PRE') {
        if (expanded.has('esmorecido')) { penalties.push(-2); reasons.push('Esmorecido -2d20'); }
        else if (expanded.has('frustrado')) { penalties.push(-1); reasons.push('Frustrado -1d20'); }
      }

      if ((normAttr === 'AGI' || normAttr === 'FOR') && expanded.has('cego')) {
        penalties.push(-2);
        reasons.push('Cego -2d20');
      }

      if (skLow === 'reflexos' && expanded.has('desprevenido')) {
        penalties.push(-1);
        reasons.push('Desprevenido -1d20');
      }

      if (skLow === 'percepcao') {
        if (expanded.has('fascinado')) { penalties.push(-2); reasons.push('Fascinado -2d20'); }
        else if (expanded.has('ofuscado')) { penalties.push(-1); reasons.push('Ofuscado -1d20'); }
      }

      if (skLow === 'iniciativa' && expanded.has('surdo')) {
        penalties.push(-2);
        reasons.push('Surdo -2d20');
      }

      const worst = Math.min(...penalties);
      return { diceMod: worst, reasons };
    }

    function getAttackDiceMod(isMelee, attrKey) {
      const attrUp = String(attrKey || '').toUpperCase();
      const normAttr = (attrUp === 'DEX' ? 'AGI' : attrUp === 'STR' ? 'FOR' : attrUp === 'CON' ? 'VIG' : attrUp);
      const penalties = [0];
      const reasons = [];

      if (expanded.has('apavorado')) { penalties.push(-2); reasons.push('Apavorado -2d20'); }
      else if (expanded.has('abalado')) { penalties.push(-1); reasons.push('Abalado -1d20'); }

      if (expanded.has('agarrado')) { penalties.push(-1); reasons.push('Agarrado -1d20'); }
      if (expanded.has('enredado')) { penalties.push(-1); reasons.push('Enredado -1d20'); }
      if (expanded.has('ofuscado')) { penalties.push(-1); reasons.push('Ofuscado -1d20'); }

      if (isMelee && isProne) {
        penalties.push(-2);
        reasons.push('Caído -2d20 CaC');
      }

      if ((normAttr === 'AGI' || normAttr === 'FOR') && expanded.has('cego')) {
        penalties.push(-2);
        reasons.push('Cego -2d20');
      }

      if (normAttr === 'AGI' || normAttr === 'FOR' || normAttr === 'VIG') {
        if (expanded.has('debilitado')) { penalties.push(-2); reasons.push('Debilitado -2d20'); }
        else if (expanded.has('fraco')) { penalties.push(-1); reasons.push('Fraco -1d20'); }
      }

      if (normAttr === 'INT' || normAttr === 'PRE') {
        if (expanded.has('esmorecido')) { penalties.push(-2); reasons.push('Esmorecido -2d20'); }
        else if (expanded.has('frustrado')) { penalties.push(-1); reasons.push('Frustrado -1d20'); }
      }

      const worst = Math.min(...penalties);
      return { diceMod: worst, reasons };
    }

    const summaryBadges = [];
    if (defenseMod !== 0) summaryBadges.push(`${defenseMod} Defesa (${defenseSource})`);
    if (isProne) summaryBadges.push('Caído (-2d20 CaC | Def -5 CaC/+5 Dist)');
    if (expanded.has('apavorado')) summaryBadges.push('-2d20 Perícias (Apavorado)');
    else if (expanded.has('abalado')) summaryBadges.push('-1d20 Testes (Abalado)');
    if (expanded.has('debilitado')) summaryBadges.push('-2d20 Físico (Debilitado)');
    else if (expanded.has('fraco')) summaryBadges.push('-1d20 Físico (Fraco)');
    if (expanded.has('esmorecido')) summaryBadges.push('-2d20 Mental (Esmorecido)');
    else if (expanded.has('frustrado')) summaryBadges.push('-1d20 Mental (Frustrado)');
    if (extraPeCost > 0) summaryBadges.push(`+${extraPeCost} PE Custo (Alquebrado)`);
    if (bonusRd > 0) summaryBadges.push(`RD ${bonusRd} (Petrificado)`);
    if (speedMode === '0m') summaryBadges.push('Desloc. 0m');
    else if (speedMode === 'half') summaryBadges.push('Desloc. Metade (Lento)');

    return {
      activeIds: directIds,
      expandedSet: expanded,
      defenseMod,
      defenseSource,
      isProne,
      extraPeCost,
      bonusRd,
      autoFailReflexos,
      autoFailVisualPercepcao,
      autoFailAudioPercepcao,
      cannotAct,
      speedMode,
      summaryBadges,
      getSkillDiceMod,
      getAttackDiceMod
    };
  }

  function resolveActiveConditionIds(charOrToken) {
    if (!charOrToken) return [];
    const own = Array.isArray(charOrToken.conditions) ? charOrToken.conditions : [];
    if (isBrowser && window.state && window.state.canvasEngine && Array.isArray(window.state.canvasEngine.tokens)) {
      const charId = charOrToken.character_id || charOrToken.id;
      const matchTok = window.state.canvasEngine.tokens.find(t => t.id === charOrToken.id || (charId && t.character_id === charId));
      if (matchTok && Array.isArray(matchTok.conditions) && matchTok.conditions.length > 0) {
        return matchTok.conditions;
      }
    }
    return own;
  }

  function getModifiersForCharacter(charOrToken) {
    return computeConditionModifiers(resolveActiveConditionIds(charOrToken));
  }

  // --------------------------------------------------------------------------
  // 2. ESTADO DE UI & INTEGRAÇÃO DOM (SOMENTE NO BROWSER)
  // --------------------------------------------------------------------------
  const moduleState = {
    activeTarget: null, // Pode ser um token do mapa OU um objeto character da ficha!
    currentFilter: 'all',
    searchQuery: '',
    modalEl: null,
    gridEl: null,
    hudConditionsBar: null,
    hudBtnConditions: null,
    contextMenuBtn: null
  };

  function findTokenById(tokenOrCharId) {
    if (!isBrowser || !tokenOrCharId) return null;
    const engine = (window.TabletopState && window.TabletopState.canvasEngine) || (window.state && window.state.canvasEngine);
    if (!engine || !Array.isArray(engine.tokens)) return null;
    return engine.tokens.find(t => t.id === tokenOrCharId || t.character_id === tokenOrCharId) || null;
  }

  function findCharacterForTarget(target) {
    if (!isBrowser || !target) return null;
    const charId = target.character_id || target.id;
    if (window.state && window.state.data && window.state.data.characters && window.state.data.characters[charId]) {
      return window.state.data.characters[charId];
    }
    if (window.state && window.state.characters && window.state.characters[charId]) {
      return window.state.characters[charId];
    }
    if (!target.layer && target.attributes) return target;
    return null;
  }

  function getActiveTarget() {
    if (!isBrowser) return moduleState.activeTarget;
    const engine = (window.TabletopState && window.TabletopState.canvasEngine) || (window.state && window.state.canvasEngine);
    if (engine && engine.selectedToken) {
      return engine.selectedToken;
    }
    if (moduleState.activeTarget) return moduleState.activeTarget;
    if (window.state && window.state.data && window.state.data.characters && window.state.activeDossierId) {
      return window.state.data.characters[window.state.activeDossierId] || null;
    }
    if (window.state && window.state.currentChar) {
      return window.state.currentChar;
    }
    return null;
  }

  function syncConditionsAcrossTokenAndChar(target, nextConditions) {
    const cleanList = Array.from(new Set((nextConditions || []).map(normalizeCondId).filter(id => CONDITIONS_MAP[id])));
    if (target) {
      target.conditions = [...cleanList];
    }
    if (!isBrowser) return cleanList;

    const charId = target?.character_id || target?.id;
    const tok = findTokenById(target?.id || charId);
    if (tok) {
      tok.conditions = [...cleanList];
    }
    const ch = findCharacterForTarget(target);
    if (ch) {
      ch.conditions = [...cleanList];
    }
    return cleanList;
  }

  function installCanvasRenderHook() {
    if (!isBrowser) return;
    if (!window.TabletopCanvas || !window.TabletopCanvas.prototype) {
      setTimeout(installCanvasRenderHook, 100);
      return;
    }
    if (window.TabletopCanvas.prototype._tokenConditionsHooked) return;

    const origDrawTokens = window.TabletopCanvas.prototype.drawTokens;
    window.TabletopCanvas.prototype.drawTokens = function (ctx) {
      origDrawTokens.apply(this, arguments);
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
    const condList = conditions.map(id => CONDITIONS_MAP[normalizeCondId(id)]).filter(Boolean);
    if (condList.length === 0) return;

    const size = tok.size || engine.gridSize || 60;
    const radius = size / 2;
    const scale = engine.scale || 1;

    ctx.save();
    ctx.translate(tok.x, tok.y);
    if (isHidden) ctx.globalAlpha = 0.55;

    const badgeRadius = 10.5 / scale;
    const badgeDiameter = badgeRadius * 2;
    const gap = 3.5 / scale;
    const maxPerRow = 5;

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

        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(10, 10, 16, 0.94)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 4 / scale;
        ctx.shadowOffsetX = 1 / scale;
        ctx.shadowOffsetY = 1 / scale;
        ctx.fill();
        ctx.strokeStyle = cond.color || '#c9a227';
        ctx.lineWidth = 1.6 / scale;
        ctx.stroke();
        ctx.restore();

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

  function updateTokenHudConditions(token) {
    if (!isBrowser) return;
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

    bar.innerHTML = conditions.map(rawId => {
      const cond = CONDITIONS_MAP[normalizeCondId(rawId)];
      if (!cond) return '';
      return `
        <div class="tf-cond-pill" style="border-color: ${cond.color}; --cond-color: ${cond.color};" title="${cond.name}: ${escapeHtml(cond.description)}">
          <span class="tf-cond-emoji">${cond.emoji}</span>
          <span class="tf-cond-name">${cond.name}</span>
          <button type="button" class="tf-cond-rm-btn" data-cond-id="${cond.id}" title="Remover condição">✕</button>
        </div>
      `;
    }).join('');

    bar.querySelectorAll('.tf-cond-rm-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const cid = btn.getAttribute('data-cond-id');
        if (cid) removeCondition(token, cid);
      });
    });
  }

  /**
   * Renderiza uma barra compacta de Condições Ativas + botão "🎭 Condições (38)" dentro da Ficha C.R.I.S.
   */
  function renderSheetConditionsStrip(char, containerEl, onChangedCallback = null) {
    if (!isBrowser || !containerEl || !char) return;
    const tok = findTokenById(char.id);
    if (tok && Array.isArray(tok.conditions) && (!Array.isArray(char.conditions) || char.conditions.length === 0)) {
      char.conditions = [...tok.conditions];
    }
    const activeIds = Array.isArray(char.conditions) ? char.conditions : [];
    const mods = computeConditionModifiers(activeIds);

    const pillsHtml = activeIds.length > 0
      ? activeIds.map(id => {
          const c = CONDITIONS_MAP[normalizeCondId(id)];
          if (!c) return '';
          return `
            <span class="sheet-cond-chip" style="border-color:${c.color};" title="${escapeHtml(c.description)}">
              <span>${c.emoji} ${escapeHtml(c.name)}</span>
              <button type="button" class="sheet-cond-rm" data-cid="${c.id}" title="Remover ${escapeHtml(c.name)}">✕</button>
            </span>
          `;
        }).join('')
      : '<span class="sheet-cond-none">Nenhuma condição ativa</span>';

    const autoSummaryHtml = mods.summaryBadges.length > 0
      ? `<div class="sheet-cond-auto-line">⚙️ Automação ativa: <strong>${escapeHtml(mods.summaryBadges.join(' • '))}</strong></div>`
      : '';

    containerEl.innerHTML = `
      <div class="sheet-conditions-widget">
        <div class="sheet-cond-head">
          <span class="sheet-cond-title">🎭 CONDIÇÕES ATIVAS (${activeIds.length}/38)</span>
          <button type="button" class="btn-sheet-open-conds">🎭 Gerenciar Condições</button>
        </div>
        <div class="sheet-cond-chips-wrap">${pillsHtml}</div>
        ${autoSummaryHtml}
      </div>
    `;

    containerEl.querySelector('.btn-sheet-open-conds')?.addEventListener('click', (e) => {
      e.stopPropagation();
      moduleState.onSheetUpdated = onChangedCallback;
      openConditionsModal(tok || char);
    });

    containerEl.querySelectorAll('.sheet-cond-rm').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cid = btn.getAttribute('data-cid');
        if (cid) {
          removeCondition(tok || char, cid);
          if (typeof onChangedCallback === 'function') onChangedCallback(char);
        }
      });
    });
  }

  function openConditionsModal(targetOverride = null) {
    if (!isBrowser) return;
    const target = targetOverride || getActiveTarget();
    if (!target) {
      if (typeof window.showToast === 'function') {
        window.showToast('Selecione um token ou personagem primeiro para gerenciar suas 38 condições oficiais.', 'warning');
      }
      return;
    }

    moduleState.activeTarget = target;
    ensureModalStructure();

    const targetBadge = document.getElementById('tc-target-name');
    if (targetBadge) {
      targetBadge.textContent = target.name || 'Agente / Token';
    }

    moduleState.searchQuery = '';
    const searchInput = document.getElementById('tc-search-input');
    if (searchInput) searchInput.value = '';

    renderConditionsGrid();
    updateFilterCounts();

    if (moduleState.modalEl) {
      moduleState.modalEl.classList.add('active');
      moduleState.modalEl.style.display = 'flex';
    }
  }

  function closeConditionsModal() {
    if (moduleState.modalEl) {
      moduleState.modalEl.classList.remove('active');
      moduleState.modalEl.style.display = '';
    }
  }

  function updateFilterCounts() {
    if (!isBrowser) return;
    const target = moduleState.activeTarget;
    const activeConditions = Array.isArray(target?.conditions) ? target.conditions : [];
    const mods = computeConditionModifiers(activeConditions);

    const countAllEl = document.getElementById('tc-count-all');
    const countActiveEl = document.getElementById('tc-count-active');
    if (countAllEl) countAllEl.textContent = String(CONDITIONS.length);
    if (countActiveEl) countActiveEl.textContent = String(activeConditions.length);

    const summaryEl = document.getElementById('tc-footer-summary');
    if (summaryEl) {
      if (activeConditions.length === 0) {
        summaryEl.innerHTML = 'Nenhuma condição ativa neste alvo.';
      } else {
        const names = activeConditions.map(id => CONDITIONS_MAP[normalizeCondId(id)]?.name).filter(Boolean).join(', ');
        const autoTxt = mods.summaryBadges.length > 0 ? ` — <span style="color:#f5c451;">${escapeHtml(mods.summaryBadges.join(' | '))}</span>` : '';
        summaryEl.innerHTML = `<strong>${activeConditions.length} ativa(s):</strong> ${escapeHtml(names)}${autoTxt}`;
      }
    }
  }

  function renderConditionsGrid() {
    if (!isBrowser) return;
    if (!moduleState.gridEl) {
      moduleState.gridEl = document.getElementById('token-conditions-grid');
    }
    const grid = moduleState.gridEl;
    if (!grid) return;

    const target = moduleState.activeTarget;
    const activeConditions = (Array.isArray(target?.conditions) ? target.conditions : []).map(normalizeCondId);
    const query = (moduleState.searchQuery || '').trim().toLowerCase();
    const filter = moduleState.currentFilter || 'all';

    const filtered = CONDITIONS.filter(cond => {
      if (filter === 'active') {
        if (!activeConditions.includes(cond.id)) return false;
      } else if (filter !== 'all') {
        if (cond.category !== filter) return false;
      }
      if (query) {
        const hay = `${cond.name} ${cond.description} ${cond.id} ${cond.typeTag || ''} ${cond.autoTag || ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="tc-empty-state"><span>Nenhuma condição encontrada para o filtro atual.</span></div>`;
      return;
    }

    grid.innerHTML = filtered.map(cond => {
      const isActive = activeConditions.includes(cond.id);
      const nextCond = cond.escalatesTo ? CONDITIONS_MAP[cond.escalatesTo] : null;
      const escalateBtnHtml = (isActive && nextCond)
        ? `<button type="button" class="btn-tc-escalate" data-from="${cond.id}" data-to="${nextCond.id}" title="Regra de acúmulo: aplicar ${cond.name} novamente escala para ${nextCond.name}!">⬆️ Escalar → ${nextCond.name}</button>`
        : '';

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
            ${cond.autoTag ? `<div style="font-size:10px; font-weight:700; color:${cond.color}; margin-bottom:2px;">⚙️ ${escapeHtml(cond.autoTag)}</div>` : ''}
            <div class="tc-card-desc">${escapeHtml(cond.description)}</div>
            ${escalateBtnHtml}
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.tc-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-tc-escalate')) return;
        const condId = card.getAttribute('data-cond-id');
        if (condId && moduleState.activeTarget) {
          toggleCondition(moduleState.activeTarget, condId);
        }
      });
    });

    grid.querySelectorAll('.btn-tc-escalate').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const fromId = btn.getAttribute('data-from');
        if (fromId && moduleState.activeTarget) {
          addCondition(moduleState.activeTarget, fromId, { escalateIfPresent: true });
        }
      });
    });
  }

  function resolveTargetObject(tokenOrCharOrId) {
    if (!tokenOrCharOrId) return null;
    if (typeof tokenOrCharOrId === 'object') return tokenOrCharOrId;
    const tok = findTokenById(tokenOrCharOrId);
    if (tok) return tok;
    if (isBrowser && window.state?.data?.characters?.[tokenOrCharOrId]) {
      return window.state.data.characters[tokenOrCharOrId];
    }
    if (isBrowser && window.state?.characters?.[tokenOrCharOrId]) {
      return window.state.characters[tokenOrCharOrId];
    }
    return null;
  }

  function toggleCondition(targetOrId, condId) {
    const target = resolveTargetObject(targetOrId);
    if (!target) return;
    const normId = normalizeCondId(condId);
    if (!CONDITIONS_MAP[normId]) return;

    const cur = (Array.isArray(target.conditions) ? target.conditions : []).map(normalizeCondId);
    if (cur.includes(normId)) {
      removeCondition(target, normId);
    } else {
      addCondition(target, normId);
    }
  }

  function addCondition(targetOrId, condId, options = {}) {
    const target = resolveTargetObject(targetOrId);
    if (!target) return;
    let normId = normalizeCondId(condId);
    const def = CONDITIONS_MAP[normId];
    if (!def) return;

    let cur = (Array.isArray(target.conditions) ? target.conditions : []).map(normalizeCondId);

    // Regra Oficial de Escalonamento (Abalado->Apavorado, Fatigado->Exausto->Inconsciente, Fraco->Debilitado->Inconsciente, Frustrado->Esmorecido)
    if (cur.includes(normId) && options.escalateIfPresent && def.escalatesTo) {
      const escalatedId = def.escalatesTo;
      cur = cur.filter(id => id !== normId);
      if (!cur.includes(escalatedId)) cur.push(escalatedId);
      syncConditionsAcrossTokenAndChar(target, cur);
      onConditionsUpdated(target, escalatedId, true, false, def.name);
      return;
    }

    if (!cur.includes(normId)) {
      cur.push(normId);
      syncConditionsAcrossTokenAndChar(target, cur);
      onConditionsUpdated(target, normId, true);
    }
  }

  function removeCondition(targetOrId, condId) {
    const target = resolveTargetObject(targetOrId);
    if (!target) return;
    const normId = normalizeCondId(condId);
    const cur = (Array.isArray(target.conditions) ? target.conditions : []).map(normalizeCondId);
    if (!cur.includes(normId)) return;

    const next = cur.filter(id => id !== normId);
    syncConditionsAcrossTokenAndChar(target, next);
    onConditionsUpdated(target, normId, false);
  }

  function clearConditions(targetOrId) {
    const target = resolveTargetObject(targetOrId);
    if (!target) return;
    syncConditionsAcrossTokenAndChar(target, []);
    onConditionsUpdated(target, null, false, true);
  }

  function refreshCharacterSheetAfterConditionChange(charObj) {
    if (!isBrowser || !charObj) return;
    if (typeof window.saveLocalChar === 'function') {
      try { window.saveLocalChar(charObj.id, charObj); } catch (_) {}
    }
    if (typeof window.broadcastCharUpdate === 'function') {
      try { window.broadcastCharUpdate(charObj.id, charObj); } catch (_) {}
    }
    // Re-renderiza Dossiê na Mesa Tática se for o personagem ativo
    if (window.state && window.state.activeDossierId === charObj.id && window.tabletopApp && typeof window.tabletopApp.renderDossier === 'function') {
      try { window.tabletopApp.renderDossier(charObj.id); } catch (_) {}
    } else if (typeof window.refreshActiveDossierConditions === 'function') {
      try { window.refreshActiveDossierConditions(charObj.id); } catch (_) {}
    }
    if (typeof moduleState.onSheetUpdated === 'function') {
      try { moduleState.onSheetUpdated(charObj); } catch (_) {}
    }
  }

  function onConditionsUpdated(target, condId, wasAdded, wasCleared = false, escalatedFromName = null) {
    if (!isBrowser) return;
    const cond = condId ? CONDITIONS_MAP[condId] : null;
    const charId = target.character_id || target.id;
    const tok = findTokenById(target.id || charId);
    const ch = findCharacterForTarget(target);
    const conditionsArr = Array.isArray(target.conditions) ? [...target.conditions] : [];

    if (typeof window.broadcastSocketAction === 'function') {
      window.broadcastSocketAction({
        type: 'TOKEN_CONDITIONS_UPDATE',
        tokenId: tok ? tok.id : null,
        characterId: charId,
        conditions: conditionsArr
      });
    }

    if (window.state && window.state.broadcastChannel) {
      try {
        window.state.broadcastChannel.postMessage({
          type: 'CRIS_UPDATE_CHAR',
          characterId: charId,
          character: ch || target,
          timestamp: Date.now()
        });
      } catch (_) {}
    }

    if (typeof window.addBattleLogEntry === 'function') {
      if (wasCleared) {
        window.addBattleLogEntry('Mestre', 'chat-msg', 'Condição Tática', `${target.name} teve todas as condições removidas.`, '', false);
      } else if (cond) {
        const msgTxt = escalatedFromName
          ? `${target.name} escalou de ${escalatedFromName} para: <strong>${cond.name} ${cond.emoji}</strong> (${cond.autoTag || ''})`
          : `${target.name} ${wasAdded ? 'recebeu' : 'removeu'} a condição: <strong>${cond.name} ${cond.emoji}</strong>`;
        window.addBattleLogEntry('Mestre', 'chat-msg', 'Condição Tática', msgTxt, '', false);
      }
    }

    const engine = (window.TabletopState && window.TabletopState.canvasEngine) || (window.state && window.state.canvasEngine);
    if (engine) engine.render();

    if ((window.TabletopState && window.TabletopState.mode === 'gm') || (window.state && window.state.mode === 'gm')) {
      if (typeof window.syncMapTokensToServer === 'function') {
        window.syncMapTokensToServer();
      }
    }

    if (tok) updateTokenHudConditions(tok);
    renderConditionsGrid();
    updateFilterCounts();
    if (ch) refreshCharacterSheetAfterConditionChange(ch);
  }

  function setupWebSocketHandler() {
    if (!isBrowser) return;
    if (typeof window.registerTabletopMessageHandler === 'function') {
      window.registerTabletopMessageHandler(handleIncomingMessage);
    } else {
      window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
      window.TabletopMessageHandlers.push(handleIncomingMessage);
    }
  }

  function handleIncomingMessage(msg) {
    if (!msg || msg.type !== 'TOKEN_CONDITIONS_UPDATE') return;
    const clean = Array.isArray(msg.conditions) ? msg.conditions.map(normalizeCondId).filter(id => CONDITIONS_MAP[id]) : [];

    const tok = findTokenById(msg.tokenId || msg.characterId);
    if (tok) tok.conditions = [...clean];

    if (msg.characterId && window.state?.data?.characters?.[msg.characterId]) {
      const ch = window.state.data.characters[msg.characterId];
      ch.conditions = [...clean];
      if (typeof window.refreshActiveDossierConditions === 'function') {
        window.refreshActiveDossierConditions(msg.characterId);
      }
    }

    const engine = (window.TabletopState && window.TabletopState.canvasEngine) || (window.state && window.state.canvasEngine);
    if (engine) engine.render();

    if (tok && moduleState.activeTarget && (moduleState.activeTarget.id === tok.id || moduleState.activeTarget.character_id === tok.character_id)) {
      updateTokenHudConditions(tok);
      if (moduleState.modalEl && moduleState.modalEl.classList.contains('active')) {
        renderConditionsGrid();
        updateFilterCounts();
      }
    }
  }

  function ensureElementsAttached() {
    if (!isBrowser) return;
    const floatingHud = document.getElementById('token-floating-hud');
    if (floatingHud) {
      let conditionsBar = document.getElementById('tf-conditions-bar');
      if (!conditionsBar) {
        conditionsBar = document.createElement('div');
        conditionsBar.id = 'tf-conditions-bar';
        conditionsBar.className = 'tf-conditions-bar';
        const nameTag = document.getElementById('tf-name-tag');
        if (nameTag && nameTag.nextSibling) floatingHud.insertBefore(conditionsBar, nameTag.nextSibling);
        else floatingHud.prepend(conditionsBar);
      }
      moduleState.hudConditionsBar = conditionsBar;

      const tfActions = floatingHud.querySelector('.tf-actions');
      if (tfActions && !document.getElementById('tf-btn-conditions')) {
        const btnCond = document.createElement('button');
        btnCond.id = 'tf-btn-conditions';
        btnCond.className = 'tf-btn tf-conditions-btn';
        btnCond.type = 'button';
        btnCond.title = '38 Condições Oficiais & Automação';
        btnCond.innerHTML = '🎭 Condições';
        const deleteBtn = document.getElementById('tf-btn-delete');
        if (deleteBtn) tfActions.insertBefore(btnCond, deleteBtn);
        else tfActions.appendChild(btnCond);
        btnCond.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          openConditionsModal();
        });
      }
    }

    const contextMenu = document.getElementById('token-context-menu');
    if (contextMenu && !document.getElementById('tcm-conditions')) {
      const btnCtxCond = document.createElement('button');
      btnCtxCond.className = 'tcm-item';
      btnCtxCond.id = 'tcm-conditions';
      btnCtxCond.type = 'button';
      btnCtxCond.innerHTML = '<span class="tcm-icon">🎭</span> Condições Oficiais (38)...';
      const deleteItem = document.getElementById('tcm-delete');
      if (deleteItem) contextMenu.insertBefore(btnCtxCond, deleteItem);
      else contextMenu.appendChild(btnCtxCond);
      btnCtxCond.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        contextMenu.style.display = 'none';
        openConditionsModal();
      });
    }

    ensureModalStructure();
  }

  function ensureModalStructure() {
    if (!isBrowser) return;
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
              <span>38 CONDIÇÕES OFICIAIS // AUTOMAÇÃO C.R.I.S</span>
              <span id="tc-target-name" class="tc-target-badge">Agente</span>
            </div>
            <button id="btn-close-conditions-modal" class="btn-close-modal" type="button">✕</button>
          </div>
          <div class="modal-toolbar tc-toolbar">
            <div class="tc-search-box">
              <span class="tc-search-icon">🔍</span>
              <input type="text" id="tc-search-input" class="modal-search-input" placeholder="Buscar condição (ex: abalado, desprevenido, alquebrado, caído)...">
            </div>
            <div class="tc-filter-row">
              <div class="tc-filter-pills" id="tc-filter-pills">
                <button class="tc-pill active" data-filter="all">Todas (<span id="tc-count-all">38</span>)</button>
                <button class="tc-pill" data-filter="active">Ativas (<span id="tc-count-active">0</span>)</button>
                <button class="tc-pill" data-filter="mental">Mentais / Medo</button>
                <button class="tc-pill" data-filter="physical">Físicas / Sentidos</button>
                <button class="tc-pill" data-filter="lethal">Críticas</button>
              </div>
              <button id="tc-btn-clear-all" class="tc-clear-btn" type="button" title="Remover todas as condições">✕ Limpar Todas</button>
            </div>
          </div>
          <div id="token-conditions-grid" class="token-conditions-grid"></div>
          <div class="tc-modal-footer">
            <div class="tc-footer-summary" id="tc-footer-summary">
              Selecione as condições para aplicar penalidades automáticas nos dados e na Defesa.
            </div>
            <button id="btn-done-conditions-modal" class="btn-primary" type="button">Concluir</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    moduleState.modalEl = modal;
    moduleState.gridEl = modal.querySelector('#token-conditions-grid');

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

    if (!modal._hasBackdropClick) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeConditionsModal();
      });
      modal._hasBackdropClick = true;
    }

    const btnClearAll = modal.querySelector('#tc-btn-clear-all');
    if (btnClearAll && !btnClearAll._hasEvent) {
      btnClearAll.addEventListener('click', () => {
        if (moduleState.activeTarget) clearConditions(moduleState.activeTarget);
      });
      btnClearAll._hasEvent = true;
    }

    const searchInput = modal.querySelector('#tc-search-input');
    if (searchInput && !searchInput._hasEvent) {
      searchInput.addEventListener('input', (e) => {
        moduleState.searchQuery = e.target.value;
        renderConditionsGrid();
      });
      searchInput._hasEvent = true;
    }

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

    if (!window._tcKeyHandlerAttached) {
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && moduleState.modalEl && moduleState.modalEl.classList.contains('active')) {
          closeConditionsModal();
        }
      });
      window._tcKeyHandlerAttached = true;
    }
  }

  function hookCanvasEngineSelection() {
    if (!isBrowser) return;
    const engine = (window.TabletopState && window.TabletopState.canvasEngine) || (window.state && window.state.canvasEngine);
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
      if (token) moduleState.activeTarget = token;
      updateTokenHudConditions(token);
    };
    engine._tcSelectionHooked = true;
    if (engine.selectedToken) {
      moduleState.activeTarget = engine.selectedToken;
      updateTokenHudConditions(engine.selectedToken);
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function init() {
    if (!isBrowser) return;
    ensureElementsAttached();
    installCanvasRenderHook();
    hookCanvasEngineSelection();
    setupWebSocketHandler();
  }

  if (isBrowser) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
    window.addEventListener('load', () => {
      ensureElementsAttached();
      installCanvasRenderHook();
      hookCanvasEngineSelection();
    });
  }

  return {
    CONDITIONS,
    CONDITIONS_MAP,
    getCondition(id) {
      return CONDITIONS_MAP[normalizeCondId(id)] || null;
    },
    computeConditionModifiers,
    getModifiersForCharacter,
    renderSheetConditionsStrip,
    openModal: openConditionsModal,
    closeModal: closeConditionsModal,
    toggleCondition,
    addCondition,
    removeCondition,
    clearConditions,
    updateHud: updateTokenHudConditions,
    renderBadges: drawAllTokenConditionsBadges
  };
});
