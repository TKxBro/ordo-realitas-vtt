/**
 * ============================================================================
 * ARSENAL ENGINE — EQUIPAMENTOS, MODIFICAÇÕES, PATENTES, CARGA & MALDIÇÕES
 * Ordo Realitas VTT (Ordem Paranormal v1.3 & Sobrevivendo ao Horror v1.3)
 *
 * - Isolamento estrito por sistema (ordem_1_3 vs sobrevivendo_ao_horror)
 * - Cálculo canônico de Categoria (0 a IV), Patentes, Carga (0, 0.5, 1..5 esp.)
 * - Validação de Modificações, Maldições (+II na 1ª, +I nas demais) e Elementos Opressores
 * - Geração e sincronização em 1 clique de Ataques na Aba Combate
 * - Compatível com Browser (tabletop.html + tabletop-cris.html) e Bun/Node (testes)
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.ArsenalEngine = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  const CAT_TO_INT = { '0': 0, 'I': 1, 'II': 2, 'III': 3, 'IV': 4, '1': 1, '2': 2, '3': 3, '4': 4 };
  const INT_TO_CAT = ['0', 'I', 'II', 'III', 'IV'];
  const RANGE_STEPS = ['Corpo a corpo', 'Curto', 'Médio', 'Longo', 'Extremo'];

  // Ciclo de Opressão Elemental (OPRPG p. 144 / linha 6218):
  // Sangue oprime Conhecimento; Conhecimento oprime Energia; Energia oprime Morte; Morte oprime Sangue.
  const OPPOSING_ELEMENTS = {
    Sangue: ['Conhecimento', 'Morte'],
    Conhecimento: ['Energia', 'Sangue'],
    Energia: ['Morte', 'Conhecimento'],
    Morte: ['Sangue', 'Energia']
  };

  const ELEMENT_COLORS = {
    Sangue: '#ef4444',
    Morte: '#a1a1aa',
    Energia: '#c084fc',
    Conhecimento: '#f5c451',
    Medo: '#f8fafc',
    Varia: '#38bdf8'
  };

  function getCatalog() {
    if (root && root.OFFICIAL_ARSENAL_CATALOG) return root.OFFICIAL_ARSENAL_CATALOG;
    if (typeof require === 'function') {
      try { return require('./official-arsenal-catalog.js'); } catch (_) {}
    }
    return { weapons: [], maneuvers: [], ammo: [], protections: [], modifications: [], generalItems: [], curses: [], cursedItems: [] };
  }

  function catToInt(cat) {
    if (cat === 0 || cat === '0' || !cat) return 0;
    const s = String(cat).trim().toUpperCase();
    return CAT_TO_INT[s] !== undefined ? CAT_TO_INT[s] : 0;
  }

  function intToCat(num) {
    const n = Math.max(0, parseInt(num, 10) || 0);
    if (n <= 4) return INT_TO_CAT[n];
    return `>${INT_TO_CAT[4]} (${n})`;
  }

  function formatSlots(val) {
    const n = Number(val ?? 0);
    if (isNaN(n) || n <= 0) return '0';
    return String(n).replace('.', ',');
  }

  // --------------------------------------------------------------------------
  // 1. ISOLAMENTO DE SISTEMA (ORDEM 1.3 vs SOBREVIVENDO AO HORROR)
  // --------------------------------------------------------------------------
  function getActiveSystemBook(charOverride = null) {
    const ch = charOverride || getActiveCharacter();
    // 1. Verifica activeGameMode ou campanha ativa na Mesa Tática
    if (root && root.state) {
      if (root.state.activeGameMode) {
        const gm = String(root.state.activeGameMode).toLowerCase();
        if (gm.includes('sobrevivendo')) return 'sobrevivendo_ao_horror';
      }
      const campId = root.state.activeCampaignId || root.state.campaignId;
      const camps = (root.state.campaigns || root.state.data?.campaigns || []);
      const camp = campId ? camps.find(c => c.id === campId) : camps[0];
      if (camp && camp.game_mode) {
        const gm = String(camp.game_mode).toLowerCase();
        if (gm.includes('sobrevivendo')) return 'sobrevivendo_ao_horror';
        return 'ordem_1_3';
      }
    }
    // 2. Verifica na ficha do personagem ativo
    if (ch) {
      const cm = String(ch.game_mode || ch.system || '').toLowerCase();
      if (ch.isSobrevivendoAoHorror || cm.includes('sobrevivendo') || ch.class === 'Sobrevivente' || ch.className === 'Sobrevivente') {
        return 'sobrevivendo_ao_horror';
      }
    }
    return 'ordem_1_3';
  }

  function isItemAllowedInSystem(item, systemBook) {
    if (!item) return false;
    if (systemBook === 'ordem_1_3') {
      return item.sourceBook !== 'sobrevivendo_ao_horror';
    }
    // Em Sobrevivendo ao Horror (suplemento de Ordem 1.3), ambos os acervos estão disponíveis
    return true;
  }

  // --------------------------------------------------------------------------
  // 2. VALIDAÇÃO DE ELEMENTOS OPRESSORES, MODIFICAÇÕES E CÁLCULO DE ITEM
  // --------------------------------------------------------------------------
  function areCurseElementsOpposing(elemA, elemB) {
    if (!elemA || !elemB || elemA === 'Varia' || elemB === 'Varia' || elemA === 'Medo' || elemB === 'Medo') {
      return false;
    }
    return Boolean(OPPOSING_ELEMENTS[elemA] && OPPOSING_ELEMENTS[elemA].includes(elemB));
  }

  function characterHasAbility(char, keyword) {
    if (!char) return false;
    const kw = keyword.toLowerCase();
    const list = [...(char.powers || []), ...(char.abilities || [])];
    return list.some(p => {
      const txt = (typeof p === 'string' ? p : `${p?.name || ''} ${p?.automationId || ''}`).toLowerCase();
      return txt.includes(kw);
    });
  }

  function isTrainedInSkill(char, skillName) {
    if (!char || !Array.isArray(char.skills)) return false;
    const sk = char.skills.find(s => (s.name || '').toLowerCase() === skillName.toLowerCase());
    if (!sk) return false;
    return (parseInt(sk.bonus ?? sk.trainingDegree, 10) || 0) > 0;
  }

  function getApplicableModifications(baseItem, systemBook = 'ordem_1_3') {
    const cat = getCatalog();
    if (!baseItem || baseItem.isCursedSpecial) return [];
    const iType = baseItem.itemType || baseItem.type || 'Geral';
    const sub = baseItem.subcategory || baseItem.subtype || '';
    const isSoqueira = baseItem.id === 'soqueira' || (baseItem.name || '').toLowerCase() === 'soqueira';

    return (cat.modifications || []).filter(mod => {
      if (!isItemAllowedInSystem(mod, systemBook)) return false;
      if (isSoqueira && mod.target === 'Arma') {
        return Array.isArray(mod.allowedWeaponTypes) && mod.allowedWeaponTypes.includes('Corpo a Corpo');
      }
      if (mod.target === 'Arma' && iType === 'Arma') {
        if (mod.allowedWeaponTypes && !mod.allowedWeaponTypes.includes(baseItem.weaponType)) return false;
        if (mod.requiresAutomatic && !baseItem.automatic) return false;
        return true;
      }
      if (mod.target === 'Munição' && iType === 'Munição') {
        if (mod.allowedAmmoIds && baseItem.id && !mod.allowedAmmoIds.includes(baseItem.id)) return false;
        return true;
      }
      if (mod.target === 'Proteção' && iType === 'Proteção') {
        if (mod.allowedSubtypes && sub && !mod.allowedSubtypes.includes(sub)) return false;
        return true;
      }
      if (mod.target === 'Acessório' && (sub === 'Acessório' || iType === 'Acessório')) {
        return true;
      }
      if (mod.target === 'Paranormal' && (sub === 'Paranormal' || iType === 'Paranormal')) {
        if (mod.allowedItemIds && (!baseItem.id || !mod.allowedItemIds.includes(baseItem.id))) return false;
        return true;
      }
      return false;
    });
  }

  function getApplicableCurses(baseItem) {
    const cat = getCatalog();
    if (!baseItem || baseItem.isCursedSpecial) return [];
    const iType = baseItem.itemType || baseItem.type || 'Geral';
    const sub = baseItem.subcategory || baseItem.subtype || '';
    const isSoqueira = baseItem.id === 'soqueira' || (baseItem.name || '').toLowerCase() === 'soqueira';

    return (cat.curses || []).filter(curse => {
      if (isSoqueira && curse.target === 'Arma') {
        return !curse.allowedWeaponTypes || curse.allowedWeaponTypes.includes('Corpo a Corpo');
      }
      if (curse.target === 'Arma' && iType === 'Arma') {
        if (curse.allowedWeaponTypes && !curse.allowedWeaponTypes.includes(baseItem.weaponType)) return false;
        return true;
      }
      if (curse.target === 'Proteção' && iType === 'Proteção') return true;
      if (curse.target === 'Acessório' && (sub === 'Acessório' || iType === 'Acessório')) return true;
      return false;
    });
  }

  function upgradeRangeStep(baseRange, deltaSteps) {
    if (!deltaSteps || !baseRange) return baseRange || 'Corpo a corpo';
    const clean = baseRange.split('(')[0].trim();
    const idx = RANGE_STEPS.findIndex(r => r.toLowerCase() === clean.toLowerCase());
    if (idx <= 0) return baseRange; // Corpo a corpo não sobe com Mira Telescópica
    const nextIdx = Math.min(RANGE_STEPS.length - 1, idx + deltaSteps);
    return RANGE_STEPS[nextIdx];
  }

  function addExtraBaseDie(damageStr, extraCount) {
    if (!extraCount || !damageStr) return damageStr;
    const m = String(damageStr).trim().match(/^(\d+)d(\d+)(.*)$/i);
    if (!m) return damageStr;
    const newCount = (parseInt(m[1], 10) || 1) + extraCount;
    return `${newCount}d${m[2]}${m[3] || ''}`;
  }

  function getFavoriteWeaponReduction(char) {
    if (!char) return 0;
    // Técnica Secreta (NEX 40% Aniquilador) substitui a redução de A Favorita para -2 categorias
    if (characterHasAbility(char, 'técnica secreta') || characterHasAbility(char, 'tecnica secreta')) return 2;
    if (characterHasAbility(char, 'a favorita')) return 1;
    return 0;
  }

  function resolveModsFromCrisArray(rawMods, cat) {
    const modIds = [];
    const curseIds = [];
    if (!Array.isArray(rawMods) || !cat) return { modIds, curseIds };
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const allMods = cat.modifications || [];
    const allCurses = cat.curses || [];

    for (const entry of rawMods) {
      const name = typeof entry === 'string' ? entry : (entry?.name || '');
      const clean = norm(name);
      if (!clean) continue;

      const isExplicitCurse = entry && typeof entry === 'object' && entry.modType === 'curse';
      if (!isExplicitCurse) {
        const modMatch = allMods.find(m => norm(m.name) === clean || norm(m.id) === clean);
        if (modMatch && !modIds.includes(modMatch.id)) {
          modIds.push(modMatch.id);
          continue;
        }
      }
      const curseMatch = allCurses.find(c => norm(c.name) === clean || norm(c.id) === clean);
      if (curseMatch && !curseIds.includes(curseMatch.id)) {
        curseIds.push(curseMatch.id);
      }
    }
    return { modIds, curseIds };
  }

  function computeConfiguredItem(baseItem, modIds = [], curseIds = [], char = null, options = {}) {
    const cat = getCatalog();
    const allMods = cat.modifications || [];
    const allCurses = cat.curses || [];

    const appliedMods = [];
    const seenModIds = new Set();
    for (const id of modIds) {
      if (seenModIds.has(id)) continue;
      const m = allMods.find(x => x.id === id);
      if (m) {
        seenModIds.add(id);
        appliedMods.push(m);
      }
    }

    // Verifica incompatibilidades entre modificações (ex.: Discreta vs Reforçada)
    const warnings = [];
    const errors = [];
    for (const m of appliedMods) {
      if (Array.isArray(m.incompatibleWith)) {
        for (const incId of m.incompatibleWith) {
          if (seenModIds.has(incId)) {
            const other = allMods.find(x => x.id === incId);
            errors.push(`Modificações incompatíveis: ${m.name} e ${other ? other.name : incId}.`);
          }
        }
      }
    }

    const appliedCurses = [];
    const seenCurseIds = new Set();
    for (const id of curseIds) {
      if (seenCurseIds.has(id)) continue;
      const c = allCurses.find(x => x.id === id);
      if (c) {
        seenCurseIds.add(id);
        appliedCurses.push(c);
      }
    }

    // Verifica elementos opressores entre maldições no mesmo item (OPRPG p. 144)
    for (let i = 0; i < appliedCurses.length; i++) {
      for (let j = i + 1; j < appliedCurses.length; j++) {
        if (areCurseElementsOpposing(appliedCurses[i].element, appliedCurses[j].element)) {
          errors.push(`Elementos opressores não podem coexistir no mesmo item: ${appliedCurses[i].name} (${appliedCurses[i].element}) vs ${appliedCurses[j].name} (${appliedCurses[j].element}).`);
        }
      }
    }

    // Cálculo de Categoria (OPRPG pp. 50, 58, 144):
    // +1 por modificação; +2 na 1ª maldição, +1 por maldição subsequente
    const baseCatStr = baseItem.baseCategory || baseItem.category || '0';
    let catInt = catToInt(baseCatStr);
    catInt += appliedMods.length;
    if (appliedCurses.length > 0) {
      catInt += 2 + (appliedCurses.length - 1);
    }

    const iType = baseItem.itemType || baseItem.type || 'Geral';
    const sub = baseItem.subcategory || baseItem.subtype || '';

    // Reduções automáticas de habilidades do personagem
    const favReduction = getFavoriteWeaponReduction(char);
    const baseNameLower = String(baseItem.baseName || baseItem.name || '').toLowerCase();
    const isFavWeapon = Boolean(
      (iType === 'Arma' || baseItem.itemType === 'weapon') &&
      favReduction > 0 &&
      (options.isFavorite ?? baseItem.isFavorite ?? (char?.favoriteWeaponName && char.favoriteWeaponName.toLowerCase() === baseNameLower))
    );

    if (char) {
      if (iType === 'Geral' && characterHasAbility(char, 'remendão')) {
        catInt = Math.max(0, catInt - 1);
      }
      if ((sub === 'Paranormal' || iType === 'Paranormal') && characterHasAbility(char, 'ferramentas paranormais')) {
        catInt = Math.max(0, catInt - 1);
      }
      if (isFavWeapon) {
        catInt = Math.max(0, catInt - favReduction);
      }
    }

    if (catInt > 4) {
      errors.push(`Categoria final excede o limite máximo IV do sistema (Cat. calculada: ${catInt}). Remova uma modificação ou maldição.`);
    }

    // Cálculo de Espaços (Slots)
    let slots = Number(baseItem.baseSlots ?? baseItem.slots ?? 1);
    if (baseItem.id === 'revolver_compacto' && isTrainedInSkill(char, 'Crime')) {
      slots = 0;
    }
    for (const m of appliedMods) {
      if (m.slotsDelta) slots += m.slotsDelta;
    }
    slots = Math.max(0, slots);
    if (slots === 0.5 && characterHasAbility(char, 'inventário organizado')) {
      slots = 0.25;
    }

    // Cálculo de Defesa / RD
    let defenseBonus = parseInt(baseItem.baseDefenseBonus ?? baseItem.defenseBonus ?? baseItem.defense_bonus ?? 0, 10) || 0;
    let rdPhysical = parseInt(baseItem.rdPhysical ?? 0, 10) || 0;
    for (const m of appliedMods) {
      if (m.defenseBonus) defenseBonus += m.defenseBonus;
      if (m.rdSet !== undefined) rdPhysical = Math.max(rdPhysical, m.rdSet);
    }
    for (const c of appliedCurses) {
      if (c.defenseBonus) defenseBonus += c.defenseBonus;
    }

    // Cálculo de Estatísticas de Arma / Ataque
    let attackBonus = parseInt(baseItem.attackBonus ?? 0, 10) || 0;
    let damage = baseItem.baseDamage || baseItem.damage || '';
    let critRange = parseInt(baseItem.baseCritRange ?? baseItem.critRange ?? 20, 10) || 20;
    let critMult = parseInt(baseItem.baseCritMult ?? baseItem.critMult ?? 2, 10) || 2;
    let range = baseItem.baseRange || baseItem.range || 'Corpo a corpo';
    let automatic = Boolean(baseItem.automatic);
    let lancinante = false;

    if (iType === 'Arma' || baseItem.id === 'soqueira') {
      if (baseItem.id === 'soqueira' && !damage) damage = '1d3+1';
      let extraBaseDice = 0;
      let flatDmg = 0;
      const extraDiceTerms = [];
      let flatCritRangeBonus = 0;
      let rangeDelta = 0;
      let doubleThreat = false;

      for (const m of appliedMods) {
        if (m.attackBonus) attackBonus += m.attackBonus;
        if (m.extraBaseDice) extraBaseDice += m.extraBaseDice;
        if (m.damageFlatBonus) flatDmg += m.damageFlatBonus;
        if (m.extraDamageDice) extraDiceTerms.push(m.extraDamageDice);
        if (m.critRangeBonus) flatCritRangeBonus += m.critRangeBonus;
        if (m.critMultBonus) critMult += m.critMultBonus;
        if (m.rangeStepDelta) rangeDelta += m.rangeStepDelta;
        if (m.grantsAutomatic) automatic = true;
      }

      for (const c of appliedCurses) {
        if (c.doubleCritThreat) doubleThreat = true;
        if (c.rangeStepDelta && baseItem.weaponType !== 'Corpo a Corpo') rangeDelta += c.rangeStepDelta;
        if (c.extraDamageDice) extraDiceTerms.push(c.extraDamageDice);
        if (c.lancinante) lancinante = true;
      }

      if (char && baseItem.weaponType === 'Corpo a Corpo' && characterHasAbility(char, 'golpe pesado')) {
        extraBaseDice += 1;
      }

      if (extraBaseDice > 0) {
        damage = addExtraBaseDie(damage, extraBaseDice);
      }
      if (extraDiceTerms.length > 0) {
        damage = `${damage}+${extraDiceTerms.join('+')}`;
      }
      if (flatDmg > 0) {
        damage = `${damage}+${flatDmg}`;
      }

      // Predadora (OPRPG p. 146): duplica a margem de ameaça ANTES de bônus planos!
      // Ex.: 19 (2 faces: 19-20) -> 4 faces (17-20 => 17); 18 (3 faces) -> 6 faces (15-20 => 15); 20 (1 face) -> 2 faces (19).
      if (doubleThreat) {
        const baseSpan = Math.max(1, 21 - critRange);
        critRange = Math.max(2, 21 - baseSpan * 2);
      }
      critRange = Math.max(2, critRange - flatCritRangeBonus);
      if (rangeDelta > 0) {
        range = upgradeRangeStep(range, rangeDelta);
      }
    } else if (iType === 'Munição') {
      for (const m of appliedMods) {
        if (m.critMultBonus) critMult += m.critMultBonus;
      }
    }

    // Nome composto legível e descrição enriquecida
    const tags = [...appliedMods.map(m => m.name), ...appliedCurses.map(c => `✦ ${c.name}`)];
    const baseName = baseItem.baseName || baseItem.name || 'Item';
    const displayName = tags.length > 0 ? `${baseName} (${tags.join(', ')})` : baseName;

    const descParts = [];
    if (baseItem.baseDescription || baseItem.description || baseItem.desc) {
      descParts.push(baseItem.baseDescription || baseItem.description || baseItem.desc);
    }
    if (appliedMods.length > 0) {
      descParts.push('Modificações: ' + appliedMods.map(m => `${m.name} (${m.description})`).join(' | '));
    }
    if (appliedCurses.length > 0) {
      descParts.push('Maldições: ' + appliedCurses.map(c => `${c.name} [${c.element}] — ${c.description}`).join(' | '));
    }
    const fullDesc = descParts.join('\n');

    const isCursed = Boolean(baseItem.isCursedSpecial || iType === 'Item Amaldiçoado' || appliedCurses.length > 0);
    if (char && isCursed) {
      const patentData = getPatentInfo(char.patent);
      if (!patentData.allowCursed) {
        warnings.push(`A patente atual (${patentData.label}) não libera Itens Amaldiçoados pela Ordem (requer Agente Especial+, exceto achados em missão).`);
      }
    }

    const finalCatStr = catInt <= 4 ? intToCat(catInt) : 'IV';

    return {
      catalogId: baseItem.catalogId || baseItem.id || '',
      baseName,
      name: displayName,
      type: iType,
      itemType: iType,
      subcategory: sub,
      subtype: baseItem.subtype || sub,
      sourceBook: baseItem.sourceBook || 'ordem_1_3',
      baseCategory: baseCatStr,
      category: finalCatStr,
      rawCategoryInt: catInt,
      baseSlots: Number(baseItem.baseSlots ?? baseItem.slots ?? 1),
      slots,
      defenseBonus,
      defense_bonus: defenseBonus,
      rdPhysical,
      damage: damage || undefined,
      baseDamage: baseItem.baseDamage || baseItem.damage || undefined,
      damageType: baseItem.damageType || undefined,
      critRange: iType === 'Arma' ? critRange : undefined,
      baseCritRange: baseItem.baseCritRange ?? baseItem.critRange,
      critMult: iType === 'Arma' ? critMult : undefined,
      baseCritMult: baseItem.baseCritMult ?? baseItem.critMult,
      attackBonus: attackBonus || 0,
      range: iType === 'Arma' ? range : undefined,
      baseRange: baseItem.baseRange || baseItem.range,
      weaponType: baseItem.weaponType,
      proficiency: baseItem.proficiency,
      grip: baseItem.grip,
      agile: Boolean(baseItem.agile),
      automatic,
      applyStrToDamage: Boolean(baseItem.applyStrToDamage),
      skillUsed: baseItem.skillUsed,
      lancinante,
      element: baseItem.element || (appliedCurses[0] ? appliedCurses[0].element : undefined),
      isCursedSpecial: Boolean(baseItem.isCursedSpecial),
      isCursed,
      isFavorite: isFavWeapon,
      favoriteReduction: isFavWeapon ? favReduction : 0,
      attackProfile: baseItem.attackProfile || null,
      modifications: appliedMods.map(m => m.id),
      modificationNames: appliedMods.map(m => m.name),
      curses: appliedCurses.map(c => c.id),
      curseNames: appliedCurses.map(c => c.name),
      baseDescription: baseItem.baseDescription || baseItem.description || baseItem.desc || '',
      description: fullDesc,
      desc: fullDesc,
      warnings,
      errors,
      valid: errors.length === 0
    };
  }

  // --------------------------------------------------------------------------
  // 3. RESUMO DE INVENTÁRIO, PATENTES E CARGA DO PERSONAGEM
  // --------------------------------------------------------------------------
  function getPatentInfo(patentName) {
    if (root && root.CrisEngine && typeof root.CrisEngine.getPatentData === 'function') {
      return root.CrisEngine.getPatentData(patentName);
    }
    return {
      label: patentName || 'Recruta',
      prestige: 0,
      credits: 'Baixo',
      allowCursed: false,
      itemsLimit: { '0': null, 'I': 2, 'II': 0, 'III': 0, 'IV': 0 }
    };
  }

  function computeInventorySummary(char) {
    if (!char) {
      return {
        patentLabel: 'Recruta',
        prestige: 0,
        credits: 'Baixo',
        allowCursed: false,
        limits: { I: 2, II: 0, III: 0, IV: 0 },
        counts: { '0': 0, I: 0, II: 0, III: 0, IV: 0 },
        overLimitCategories: [],
        cursedCount: 0,
        cursedRestrictedWarning: false,
        currentLoad: 0,
        maxLoad: 5,
        absoluteMaxLoad: 10,
        isOverloaded: false,
        isAboveAbsoluteMax: false
      };
    }

    const defaultPatent = (char.class === 'Sobrevivente' || char.className === 'Sobrevivente')
      ? 'Sobrevivente'
      : ((char.class === 'Mundano' || char.className === 'Mundano') ? 'Mundano' : 'Recruta');

    const patentName = char.patent || char.inventory_meta?.patent || defaultPatent;
    const patentData = getPatentInfo(patentName);

    const limits = {
      I: patentData.itemsLimit?.I ?? 0,
      II: patentData.itemsLimit?.II ?? 0,
      III: patentData.itemsLimit?.III ?? 0,
      IV: patentData.itemsLimit?.IV ?? 0
    };

    const counts = { '0': 0, I: 0, II: 0, III: 0, IV: 0 };
    let currentLoad = 0;
    let cursedCount = 0;

    for (const it of (char.inventory || [])) {
      const slotVal = Number(it.slots ?? 1);
      currentLoad += isNaN(slotVal) ? 0 : Math.max(0, slotVal);
      const cStr = intToCat(catToInt(it.category));
      if (counts[cStr] !== undefined) counts[cStr]++;
      if (it.isCursed || it.isCursedSpecial || it.type === 'Item Amaldiçoado' || (Array.isArray(it.curses) && it.curses.length > 0)) {
        cursedCount++;
      }
    }

    // Arredonda imprecisões de ponto flutuante (0.5 + 0.25)
    currentLoad = Math.round(currentLoad * 100) / 100;

    const forVal = parseInt(char.attributes?.str ?? char.attributes?.FOR ?? 1, 10) || 0;
    const maxLoad = (root && root.CrisEngine && typeof root.CrisEngine.calcMaxLoad === 'function')
      ? root.CrisEngine.calcMaxLoad(forVal, false, char)
      : (forVal <= 0 ? 2 : forVal * 5);

    const overLimitCategories = ['I', 'II', 'III', 'IV'].filter(k => counts[k] > limits[k]);

    return {
      patentLabel: patentData.label || patentName,
      prestige: char.prestigePoints ?? char.inventory_meta?.prestige_points ?? patentData.prestige,
      credits: patentData.credits || 'Baixo',
      allowCursed: Boolean(patentData.allowCursed),
      limits,
      counts,
      overLimitCategories,
      cursedCount,
      cursedRestrictedWarning: cursedCount > 0 && !patentData.allowCursed,
      currentLoad,
      maxLoad,
      absoluteMaxLoad: maxLoad * 2,
      isOverloaded: currentLoad > maxLoad,
      isAboveAbsoluteMax: currentLoad > maxLoad * 2
    };
  }

  // --------------------------------------------------------------------------
  // 4. GERAÇÃO AUTOMÁTICA DE ATAQUE EM 1 CLIQUE (ABA COMBATE)
  // --------------------------------------------------------------------------
  function canItemGenerateAttack(item) {
    if (!item) return false;
    return Boolean(
      item.type === 'Arma' ||
      item.itemType === 'Arma' ||
      item.catalogId === 'soqueira' ||
      item.id === 'soqueira' ||
      item.attackProfile
    );
  }

  function buildAttackFromItem(item, char = null) {
    if (!canItemGenerateAttack(item)) return null;

    if (item.attackProfile) {
      const ap = item.attackProfile;
      return {
        id: `atk_${item.id || Date.now()}`,
        linkedItemId: item.id,
        name: item.name,
        skill: ap.skillUsed || 'Luta',
        skillUsed: ap.skillUsed || 'Luta',
        type: ap.skillUsed === 'Pontaria' ? 'Ataque à Distância' : 'Corpo a Corpo',
        damage: ap.damage || '1d6',
        damageType: ap.damageType || item.element || 'Impacto',
        damage_type: ap.damageType || item.element || 'Impacto',
        criticalRange: ap.critRange || 20,
        crit_threat: ap.critRange || 20,
        criticalMult: ap.critMult || 2,
        crit_mult: ap.critMult || 2,
        attackBonus: ap.attackBonus || 0,
        test_bonus: ap.attackBonus || 0,
        damageAttribute: ap.damageAttribute ?? '',
        range: ap.range || 'Curto',
        description: item.description || item.desc || '',
        desc: item.description || item.desc || ''
      };
    }

    const isMelee = item.weaponType === 'Corpo a Corpo' || item.catalogId === 'soqueira';
    const skillName = isMelee ? 'Luta' : 'Pontaria';
    const forVal = parseInt(char?.attributes?.str ?? char?.attributes?.FOR ?? 1, 10) || 0;
    const agiVal = parseInt(char?.attributes?.dex ?? char?.attributes?.AGI ?? 1, 10) || 0;
    const useAgi = Boolean(item.agile && agiVal > forVal);

    let dmgAttr = '';
    if (isMelee || item.weaponType === 'Arremesso' || item.applyStrToDamage) {
      dmgAttr = useAgi ? 'AGI' : 'FOR';
    }

    return {
      id: `atk_${item.id || Date.now()}`,
      linkedItemId: item.id,
      name: item.name,
      skill: skillName,
      skillUsed: skillName,
      type: isMelee ? 'Corpo a Corpo' : 'Ataque à Distância',
      governingAttribute: isMelee ? (useAgi ? 'AGI' : 'FOR') : 'AGI',
      damageAttribute: dmgAttr,
      agile: Boolean(item.agile),
      lancinante: Boolean(item.lancinante),
      curses: Array.isArray(item.curses) ? [...item.curses] : [],
      attackBonus: parseInt(item.attackBonus, 10) || 0,
      test_bonus: parseInt(item.attackBonus, 10) || 0,
      damage: item.damage || '1d6',
      damageType: item.damageType || 'Corte',
      damage_type: item.damageType || 'Corte',
      criticalRange: parseInt(item.critRange, 10) || 20,
      crit_threat: parseInt(item.critRange, 10) || 20,
      criticalMult: parseInt(item.critMult, 10) || 2,
      crit_mult: parseInt(item.critMult, 10) || 2,
      range: item.range || (isMelee ? 'Corpo a corpo' : 'Curto'),
      description: item.description || item.desc || '',
      desc: item.description || item.desc || ''
    };
  }

  function upsertLinkedAttackOnCharacter(char, item) {
    if (!char || !canItemGenerateAttack(item)) return null;
    if (!Array.isArray(char.attacks)) char.attacks = [];
    const built = buildAttackFromItem(item, char);
    if (!built) return null;

    const existingIdx = char.attacks.findIndex(a =>
      (item.id && a.linkedItemId === item.id) ||
      (!a.linkedItemId && a.name === item.baseName) ||
      (!a.linkedItemId && a.name === item.name)
    );

    if (existingIdx >= 0) {
      built.id = char.attacks[existingIdx].id || built.id;
      char.attacks[existingIdx] = built;
    } else {
      char.attacks.push(built);
    }
    return built;
  }

  // --------------------------------------------------------------------------
  // 5. INTEGRAÇÃO COM A UI (TABLETOP.HTML E TABLETOP-CRIS.HTML)
  // --------------------------------------------------------------------------
  const uiState = {
    activeTab: 'weapons',
    searchQuery: '',
    categoryFilter: 'ALL',
    bookFilter: 'ALL',
    configuringItem: null,
    editingInventoryIndex: null,
    selectedModIds: [],
    selectedCurseIds: [],
    autoCreateAttack: true,
    autoEquip: true
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getActiveCharacter() {
    if (typeof document === 'undefined') return null;
    if (root.state && root.state.data && root.state.data.characters && root.state.activeDossierId) {
      return root.state.data.characters[root.state.activeDossierId];
    }
    if (root.ArsenalHostBridge && typeof root.ArsenalHostBridge.getCharacter === 'function') {
      return root.ArsenalHostBridge.getCharacter();
    }
    return null;
  }

  function notifyHostCharacterChanged(char) {
    if (!char) return;
    const summary = computeInventorySummary(char);
    char.currentLoad = summary.currentLoad;
    char.maxLoad = summary.maxLoad;
    char.creditsLimit = summary.credits;
    char.currentItemsLimit = {
      I: summary.counts.I,
      II: summary.counts.II,
      III: summary.counts.III,
      IV: summary.counts.IV
    };

    if (root.ArsenalHostBridge && typeof root.ArsenalHostBridge.onCharacterUpdated === 'function') {
      root.ArsenalHostBridge.onCharacterUpdated(char, summary);
    }
  }

  function ensureArsenalModal() {
    if (typeof document === 'undefined') return null;
    let modal = document.getElementById('ordo-arsenal-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ordo-arsenal-modal';
    modal.className = 'arsenal-modal-backdrop';
    modal.innerHTML = `
      <div class="arsenal-modal-window" role="dialog" aria-modal="true" aria-labelledby="arsenal-modal-title">
        <div class="arsenal-modal-header">
          <div class="arsenal-header-brand">
            <span class="arsenal-shield-icon">🛡️</span>
            <div>
              <h3 id="arsenal-modal-title">ARSENAL & BANCADA DA ORDO REALITAS</h3>
              <p id="arsenal-system-subtitle" class="arsenal-subtitle">REQUISIÇÃO OFICIAL DE EQUIPAMENTOS, MODIFICAÇÕES E ITENS AMALDIÇOADOS</p>
            </div>
          </div>
          <div class="arsenal-header-actions">
            <button type="button" id="btn-arsenal-manual-item" class="btn-arsenal-ghost" title="Criar item personalizado manualmente">✏️ Item Manual</button>
            <button type="button" id="btn-arsenal-close" class="btn-arsenal-close" title="Fechar">✕</button>
          </div>
        </div>

        <div id="arsenal-patent-status-bar" class="arsenal-status-bar"></div>

        <div id="arsenal-catalog-view" class="arsenal-catalog-view">
          <div class="arsenal-tabs-bar" id="arsenal-tabs-bar">
            <button type="button" class="arsenal-tab-btn active" data-arsenal-tab="weapons">⚔️ Armas</button>
            <button type="button" class="arsenal-tab-btn" data-arsenal-tab="protections">🛡️ Proteções</button>
            <button type="button" class="arsenal-tab-btn" data-arsenal-tab="ammo">🧱 Munições</button>
            <button type="button" class="arsenal-tab-btn" data-arsenal-tab="general">🎒 Gerais & Paranormais</button>
            <button type="button" class="arsenal-tab-btn" data-arsenal-tab="sah_specials" id="arsenal-tab-sah-specials">💊 Medicamentos & Catalisadores</button>
            <button type="button" class="arsenal-tab-btn" data-arsenal-tab="cursed">👁️ Amaldiçoados</button>
            <button type="button" class="arsenal-tab-btn" data-arsenal-tab="maneuvers">🥊 Manobras</button>
          </div>

          <div class="arsenal-filters-row">
            <input type="search" id="arsenal-search-input" class="arsenal-search-input" placeholder="Buscar arma, item, elemento, dano ou regra...">
            <select id="arsenal-cat-filter" class="arsenal-select">
              <option value="ALL">Todas Categorias</option>
              <option value="0">Cat. 0 (Livre)</option>
              <option value="I">Cat. I</option>
              <option value="II">Cat. II</option>
              <option value="III">Cat. III</option>
              <option value="IV">Cat. IV</option>
            </select>
            <select id="arsenal-book-filter" class="arsenal-select" style="display:none;">
              <option value="ALL">Acervo Completo (SaH + Base)</option>
              <option value="sobrevivendo_ao_horror">Exclusivos Sobrevivendo ao Horror</option>
              <option value="ordem_1_3">Apenas Livro Básico 1.3</option>
            </select>
          </div>

          <div id="arsenal-items-grid" class="arsenal-items-grid"></div>
        </div>

        <div id="arsenal-workbench-view" class="arsenal-workbench-view" style="display:none;"></div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeArsenalModal();
    });
    modal.querySelector('#btn-arsenal-close').addEventListener('click', closeArsenalModal);
    modal.querySelector('#btn-arsenal-manual-item').addEventListener('click', () => {
      closeArsenalModal();
      if (root.ArsenalHostBridge && typeof root.ArsenalHostBridge.openManualItemModal === 'function') {
        root.ArsenalHostBridge.openManualItemModal();
      }
    });

    modal.querySelectorAll('.arsenal-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        uiState.activeTab = btn.getAttribute('data-arsenal-tab');
        modal.querySelectorAll('.arsenal-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderCatalogGrid();
      });
    });

    modal.querySelector('#arsenal-search-input').addEventListener('input', (e) => {
      uiState.searchQuery = e.target.value.trim().toLowerCase();
      renderCatalogGrid();
    });
    modal.querySelector('#arsenal-cat-filter').addEventListener('change', (e) => {
      uiState.categoryFilter = e.target.value;
      renderCatalogGrid();
    });
    modal.querySelector('#arsenal-book-filter').addEventListener('change', (e) => {
      uiState.bookFilter = e.target.value;
      renderCatalogGrid();
    });

    return modal;
  }

  function openArsenalModal(initialTab = 'weapons') {
    const modal = ensureArsenalModal();
    if (!modal) return;

    const tabMap = {
      'Arma': 'weapons',
      'Munição': 'ammo',
      'Proteção': 'protections',
      'Geral': 'general',
      'Item Amaldiçoado': 'cursed'
    };
    uiState.activeTab = tabMap[initialTab] || initialTab || 'weapons';
    uiState.configuringItem = null;
    uiState.editingInventoryIndex = null;

    const sysBook = getActiveSystemBook();
    const sahTab = modal.querySelector('#arsenal-tab-sah-specials');
    const bookSelect = modal.querySelector('#arsenal-book-filter');
    const subtitle = modal.querySelector('#arsenal-system-subtitle');

    if (sysBook === 'sobrevivendo_ao_horror') {
      if (sahTab) sahTab.style.display = '';
      if (bookSelect) bookSelect.style.display = '';
      if (subtitle) subtitle.textContent = 'SISTEMA ATIVO: SOBREVIVENDO AO HORROR v1.3 • ISOLAMENTO ESTRITO ATIVADO';
    } else {
      if (sahTab) sahTab.style.display = 'none';
      if (uiState.activeTab === 'sah_specials') uiState.activeTab = 'general';
      if (bookSelect) {
        bookSelect.style.display = 'none';
        uiState.bookFilter = 'ALL';
      }
      if (subtitle) subtitle.textContent = 'SISTEMA ATIVO: ORDEM PARANORMAL LIVRO BÁSICO v1.3 • ISOLAMENTO ESTRITO ATIVADO';
    }

    modal.querySelectorAll('.arsenal-tab-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-arsenal-tab') === uiState.activeTab);
    });

    modal.querySelector('#arsenal-catalog-view').style.display = '';
    modal.querySelector('#arsenal-workbench-view').style.display = 'none';

    renderStatusBar();
    renderCatalogGrid();
    modal.classList.add('active');
  }

  function openWorkbenchForInventoryItem(char, itemIdx) {
    if (!char || !Array.isArray(char.inventory) || !char.inventory[itemIdx]) return;
    const modal = ensureArsenalModal();
    if (!modal) return;

    const invItem = char.inventory[itemIdx];
    const cat = getCatalog();
    const allBase = [
      ...(cat.weapons || []),
      ...(cat.protections || []),
      ...(cat.ammo || []),
      ...(cat.generalItems || []),
      ...(cat.cursedItems || []),
      ...(cat.maneuvers || [])
    ];
    const baseMatch = allBase.find(x => x.id === invItem.catalogId || x.name === invItem.baseName || x.name === invItem.name);

    const syntheticBase = baseMatch ? { ...baseMatch } : {
      id: invItem.catalogId || invItem.id,
      name: invItem.baseName || invItem.name,
      itemType: invItem.type || invItem.itemType || 'Geral',
      subcategory: invItem.subcategory || '',
      subtype: invItem.subtype || '',
      category: invItem.baseCategory || invItem.category || 'I',
      slots: invItem.baseSlots ?? invItem.slots ?? 1,
      defenseBonus: invItem.baseDefenseBonus ?? invItem.defense_bonus ?? invItem.defenseBonus ?? 0,
      damage: invItem.baseDamage || invItem.damage || '',
      damageType: invItem.damageType || '',
      critRange: invItem.baseCritRange ?? invItem.critRange ?? 20,
      critMult: invItem.baseCritMult ?? invItem.critMult ?? 2,
      range: invItem.baseRange || invItem.range || 'Corpo a corpo',
      weaponType: invItem.weaponType || (invItem.damage ? 'Corpo a Corpo' : undefined),
      agile: Boolean(invItem.agile),
      automatic: Boolean(invItem.automatic),
      applyStrToDamage: Boolean(invItem.applyStrToDamage),
      isCursedSpecial: Boolean(invItem.isCursedSpecial),
      sourceBook: invItem.sourceBook || 'ordem_1_3',
      description: invItem.baseDescription || invItem.description || invItem.desc || ''
    };

    uiState.configuringItem = syntheticBase;
    uiState.editingInventoryIndex = itemIdx;
    let modIds = Array.isArray(invItem.modifications) ? [...invItem.modifications] : [];
    let curseIds = Array.isArray(invItem.curses) ? [...invItem.curses] : [];
    if (modIds.length === 0 && curseIds.length === 0 && Array.isArray(invItem.mods) && invItem.mods.length > 0) {
      const resolved = resolveModsFromCrisArray(invItem.mods, cat);
      modIds = resolved.modIds;
      curseIds = resolved.curseIds;
    }
    uiState.selectedModIds = modIds;
    uiState.selectedCurseIds = curseIds;

    const favRed = getFavoriteWeaponReduction(char);
    const isWeapon = (syntheticBase.itemType === 'Arma' || invItem.itemType === 'weapon');
    const unreducedCat = catToInt(syntheticBase.category) + modIds.length + (curseIds.length > 0 ? 2 + (curseIds.length - 1) : 0);
    const crisCat = catToInt(invItem.category || '0');
    const nameMatchFav = char?.favoriteWeaponName && char.favoriteWeaponName.toLowerCase() === String(syntheticBase.name || '').toLowerCase();
    uiState.isFavoriteWeapon = Boolean(
      isWeapon && favRed > 0 && (invItem.isFavorite || nameMatchFav || (crisCat > 0 && crisCat < unreducedCat))
    );

    uiState.autoCreateAttack = canItemGenerateAttack(syntheticBase);
    uiState.autoEquip = Boolean(invItem.equipped);

    renderStatusBar();
    renderWorkbench();
    modal.querySelector('#arsenal-catalog-view').style.display = 'none';
    modal.querySelector('#arsenal-workbench-view').style.display = 'block';
    modal.classList.add('active');
  }

  function closeArsenalModal() {
    const modal = document.getElementById('ordo-arsenal-modal');
    if (modal) modal.classList.remove('active');
  }

  function renderStatusBar() {
    const bar = document.getElementById('arsenal-patent-status-bar');
    if (!bar) return;
    const char = getActiveCharacter();
    const sum = computeInventorySummary(char);

    const catBadges = ['I', 'II', 'III', 'IV'].map(k => {
      const over = sum.counts[k] > sum.limits[k];
      return `<span class="arsenal-lim-chip ${over ? 'over' : ''}">Cat ${k}: <strong>${sum.counts[k]}/${sum.limits[k]}</strong></span>`;
    }).join('');

    bar.innerHTML = `
      <div class="arsenal-status-left">
        <span class="arsenal-agent-pill">👤 ${escapeHtml(char ? char.name : 'Agente')}</span>
        <span class="arsenal-patent-pill">🎖️ ${escapeHtml(sum.patentLabel)} (${sum.prestige} PP • Crédito ${escapeHtml(sum.credits)})</span>
      </div>
      <div class="arsenal-status-right">
        ${catBadges}
        <span class="arsenal-load-chip ${sum.isOverloaded ? 'over' : ''}">🎒 Carga: <strong>${formatSlots(sum.currentLoad)} / ${sum.maxLoad}</strong> esp.${sum.isOverloaded ? ' ⚠️ SOBRECARREGADO' : ''}</span>
      </div>
    `;
  }

  function getActiveTabItems() {
    const cat = getCatalog();
    const sysBook = getActiveSystemBook();
    let list = [];

    switch (uiState.activeTab) {
      case 'weapons': list = cat.weapons || []; break;
      case 'protections': list = cat.protections || []; break;
      case 'ammo': list = cat.ammo || []; break;
      case 'general':
        list = (cat.generalItems || []).filter(i => i.subcategory !== 'Medicamento' && i.subcategory !== 'Catalisador');
        break;
      case 'sah_specials':
        list = (cat.generalItems || []).filter(i => i.subcategory === 'Medicamento' || i.subcategory === 'Catalisador');
        break;
      case 'cursed': list = cat.cursedItems || []; break;
      case 'maneuvers': list = cat.maneuvers || []; break;
      default: list = cat.weapons || [];
    }

    return list.filter(item => {
      if (!isItemAllowedInSystem(item, sysBook)) return false;
      if (sysBook === 'sobrevivendo_ao_horror' && uiState.bookFilter !== 'ALL') {
        if (item.sourceBook !== uiState.bookFilter) return false;
      }
      if (uiState.categoryFilter !== 'ALL' && String(item.category) !== uiState.categoryFilter) {
        return false;
      }
      if (uiState.searchQuery) {
        const hay = `${item.name} ${item.subcategory || ''} ${item.weaponType || ''} ${item.proficiency || ''} ${item.damage || ''} ${item.damageType || ''} ${item.element || ''} ${item.description || ''}`.toLowerCase();
        if (!hay.includes(uiState.searchQuery)) return false;
      }
      return true;
    });
  }

  function renderCatalogGrid() {
    const grid = document.getElementById('arsenal-items-grid');
    if (!grid) return;

    const items = getActiveTabItems();
    if (items.length === 0) {
      grid.innerHTML = `<div class="arsenal-empty">Nenhum equipamento encontrado com os filtros atuais neste sistema.</div>`;
      return;
    }

    const char = getActiveCharacter();
    grid.innerHTML = '';

    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'arsenal-card';

      const isSaH = item.sourceBook === 'sobrevivendo_ao_horror';
      const elemColor = item.element ? (ELEMENT_COLORS[item.element] || '#c084fc') : null;
      const canCustomize = getApplicableModifications(item, getActiveSystemBook()).length > 0 || getApplicableCurses(item).length > 0;

      let statsRow = '';
      if (item.itemType === 'Arma') {
        const critStr = item.critRange && item.critRange < 20 ? `${item.critRange}/x${item.critMult || 2}` : `x${item.critMult || 2}`;
        statsRow = `
          <div class="arsenal-stats-strip">
            <span class="astat dmg">💥 ${escapeHtml(item.damage)} ${escapeHtml(item.damageType)}</span>
            <span class="astat crit">🎯 Crít ${critStr}</span>
            <span class="astat">${escapeHtml(item.proficiency)} • ${escapeHtml(item.grip)}</span>
            <span class="astat">📏 ${escapeHtml(item.range)}</span>
          </div>
        `;
      } else if (item.itemType === 'Proteção') {
        statsRow = `
          <div class="arsenal-stats-strip">
            <span class="astat def">🛡️ +${item.defenseBonus} Defesa</span>
            ${item.rdPhysical ? `<span class="astat">🧱 RD Física ${item.rdPhysical}</span>` : ''}
            <span class="astat">${escapeHtml(item.proficiency)}</span>
          </div>
        `;
      } else {
        statsRow = `
          <div class="arsenal-stats-strip">
            ${item.subcategory ? `<span class="astat">${escapeHtml(item.subcategory)}</span>` : ''}
            ${item.duration ? `<span class="astat">⏱️ ${escapeHtml(item.duration)}</span>` : ''}
            ${elemColor ? `<span class="astat" style="color:${elemColor}; border-color:${elemColor}55;">✦ ${escapeHtml(item.element)}</span>` : ''}
          </div>
        `;
      }

      card.innerHTML = `
        <div class="arsenal-card-top">
          <div class="arsenal-card-title-wrap">
            <span class="arsenal-card-title">${escapeHtml(item.name)}</span>
            ${isSaH ? `<span class="arsenal-badge-sah">SaH</span>` : ''}
          </div>
          <div class="arsenal-card-meta-pills">
            <span class="arsenal-cat-pill">Cat. ${escapeHtml(item.category)}</span>
            <span class="arsenal-slot-pill">${formatSlots(item.slots)} esp.</span>
          </div>
        </div>
        ${statsRow}
        <p class="arsenal-card-desc">${escapeHtml(item.description)}</p>
        <div class="arsenal-card-actions">
          ${canCustomize ? `<button type="button" class="btn-arsenal-bench">⚙️ Modificar / Amaldiçoar</button>` : ''}
          <button type="button" class="btn-arsenal-equip">➕ Requisitar</button>
        </div>
      `;

      const benchBtn = card.querySelector('.btn-arsenal-bench');
      if (benchBtn) {
        benchBtn.addEventListener('click', () => {
          uiState.configuringItem = item;
          uiState.editingInventoryIndex = null;
          uiState.selectedModIds = [];
          uiState.selectedCurseIds = [];
          uiState.autoCreateAttack = canItemGenerateAttack(item);
          uiState.autoEquip = (item.itemType === 'Arma' || item.itemType === 'Proteção' || Boolean(item.attackProfile));
          renderWorkbench();
          document.getElementById('arsenal-catalog-view').style.display = 'none';
          document.getElementById('arsenal-workbench-view').style.display = 'block';
        });
      }

      card.querySelector('.btn-arsenal-equip').addEventListener('click', () => {
        if (!char) return;
        const configured = computeConfiguredItem(item, [], [], char);
        commitItemToCharacter(char, configured, null, canItemGenerateAttack(configured), item.itemType === 'Arma' || item.itemType === 'Proteção');
        renderStatusBar();
      });

      grid.appendChild(card);
    });
  }

  function renderWorkbench() {
    const view = document.getElementById('arsenal-workbench-view');
    const baseItem = uiState.configuringItem;
    if (!view || !baseItem) return;

    const char = getActiveCharacter();
    const sysBook = getActiveSystemBook(char);
    const validMods = getApplicableModifications(baseItem, sysBook);
    const validCurses = getApplicableCurses(baseItem);
    const favReduction = getFavoriteWeaponReduction(char);
    const isWeaponItem = (baseItem.itemType === 'Arma' || baseItem.type === 'Arma');
    const configured = computeConfiguredItem(baseItem, uiState.selectedModIds, uiState.selectedCurseIds, char, {
      isFavorite: uiState.isFavoriteWeapon
    });

    const modsHtml = validMods.length === 0
      ? `<div class="bench-empty-note">Este item não aceita modificações mundanas.</div>`
      : validMods.map(m => {
          const checked = uiState.selectedModIds.includes(m.id);
          return `
            <label class="bench-option-chip ${checked ? 'selected' : ''}">
              <input type="checkbox" data-mod-id="${escapeHtml(m.id)}" ${checked ? 'checked' : ''}>
              <div class="bench-opt-body">
                <div class="bench-opt-head">
                  <strong>${escapeHtml(m.name)}</strong>
                  <span class="bench-cost-tag">+I Cat</span>
                </div>
                <span>${escapeHtml(m.description)}</span>
              </div>
            </label>
          `;
        }).join('');

    const cursesHtml = validCurses.length === 0
      ? `<div class="bench-empty-note">Este item não aceita maldições genéricas.</div>`
      : validCurses.map(c => {
          const checked = uiState.selectedCurseIds.includes(c.id);
          const color = ELEMENT_COLORS[c.element] || '#c084fc';
          return `
            <label class="bench-option-chip curse ${checked ? 'selected' : ''}" style="${checked ? `border-color:${color};` : ''}">
              <input type="checkbox" data-curse-id="${escapeHtml(c.id)}" ${checked ? 'checked' : ''}>
              <div class="bench-opt-body">
                <div class="bench-opt-head">
                  <strong style="color:${color}">✦ ${escapeHtml(c.name)}</strong>
                  <span class="bench-cost-tag" style="color:${color}">${escapeHtml(c.element)}</span>
                </div>
                <span>${escapeHtml(c.description)}</span>
              </div>
            </label>
          `;
        }).join('');

    const alertsHtml = [
      ...configured.errors.map(err => `<div class="bench-alert error">⛔ ${escapeHtml(err)}</div>`),
      ...configured.warnings.map(w => `<div class="bench-alert warn">⚠️ ${escapeHtml(w)}</div>`)
    ].join('');

    let previewStats = `
      <span class="bprev-pill">Categoria Final: <strong>Cat. ${escapeHtml(configured.category)}</strong> (Base ${escapeHtml(configured.baseCategory)})</span>
      ${configured.isFavorite ? `<span class="bprev-pill" style="border-color:rgba(236,194,70,0.5);color:#ecc246;">★ Arma Favorita (-${configured.favoriteReduction} Cat)</span>` : ''}
      <span class="bprev-pill">Espaços: <strong>${formatSlots(configured.slots)}</strong></span>
    `;
    if (configured.damage) {
      previewStats += `
        <span class="bprev-pill dmg">Dano Final: <strong>${escapeHtml(configured.damage)}</strong></span>
        <span class="bprev-pill crit">Crítico Final: <strong>${configured.critRange}/x${configured.critMult}</strong></span>
        ${configured.attackBonus ? `<span class="bprev-pill">+${configured.attackBonus} Ataque</span>` : ''}
        <span class="bprev-pill">Alcance: <strong>${escapeHtml(configured.range || 'Corpo a corpo')}</strong></span>
      `;
    }
    if (configured.defenseBonus) {
      previewStats += `<span class="bprev-pill def">+${configured.defenseBonus} Defesa</span>`;
    }
    if (configured.rdPhysical) {
      previewStats += `<span class="bprev-pill">RD Física ${configured.rdPhysical}</span>`;
    }

    const isEditing = uiState.editingInventoryIndex !== null;

    view.innerHTML = `
      <div class="bench-top-nav">
        <button type="button" id="btn-bench-back" class="btn-arsenal-ghost">${isEditing ? '← Voltar ao Catálogo' : '← Voltar à Lista'}</button>
        <span class="bench-mode-label">${isEditing ? 'EDITANDO EQUIPAMENTO DO INVENTÁRIO' : 'BANCADA DE CUSTOMIZAÇÃO DA ORDEM'}</span>
      </div>

      <div class="bench-preview-box">
        <h4 class="bench-preview-title">${escapeHtml(configured.name)}</h4>
        <div class="bench-preview-pills">${previewStats}</div>
        ${alertsHtml}
      </div>

      <div class="bench-columns">
        <div class="bench-col">
          <h5>🔧 MODIFICAÇÕES (+I CATEGORIA CADA)</h5>
          <div class="bench-options-list">${modsHtml}</div>
        </div>
        <div class="bench-col">
          <h5>👁️ MALDIÇÕES DO OUTRO LADO (+II NA 1ª, +I NAS DEMAIS)</h5>
          <div class="bench-options-list">${cursesHtml}</div>
        </div>
      </div>

      <div class="bench-footer">
        <div class="bench-toggles">
          ${(isWeaponItem && favReduction > 0) ? `
            <label class="bench-chk" style="color:#ecc246;">
              <input type="checkbox" id="chk-bench-favorite" ${uiState.isFavoriteWeapon ? 'checked' : ''}>
              <span>★ Arma Favorita (A Favorita / Técnica Secreta: -${favReduction} Cat)</span>
            </label>
          ` : ''}
          <label class="bench-chk">
            <input type="checkbox" id="chk-bench-equip" ${uiState.autoEquip ? 'checked' : ''}>
            <span>Equipar imediatamente na ficha</span>
          </label>
          ${canItemGenerateAttack(configured) ? `
            <label class="bench-chk">
              <input type="checkbox" id="chk-bench-attack" ${uiState.autoCreateAttack ? 'checked' : ''}>
              <span>⚔️ Gerar / Atualizar Ataque pronto na Aba Combate</span>
            </label>
          ` : ''}
        </div>
        <button type="button" id="btn-bench-confirm" class="btn-arsenal-confirm" ${!configured.valid ? 'disabled' : ''}>
          ${isEditing ? '💾 Salvar Alterações no Item' : '✅ Confirmar e Adicionar ao Inventário'}
        </button>
      </div>
    `;

    view.querySelector('#btn-bench-back').addEventListener('click', () => {
      uiState.configuringItem = null;
      uiState.editingInventoryIndex = null;
      view.style.display = 'none';
      document.getElementById('arsenal-catalog-view').style.display = '';
      renderCatalogGrid();
    });

    view.querySelectorAll('input[data-mod-id]').forEach(inp => {
      inp.addEventListener('change', () => {
        const id = inp.getAttribute('data-mod-id');
        if (inp.checked) {
          if (!uiState.selectedModIds.includes(id)) uiState.selectedModIds.push(id);
        } else {
          uiState.selectedModIds = uiState.selectedModIds.filter(x => x !== id);
        }
        renderWorkbench();
      });
    });

    view.querySelectorAll('input[data-curse-id]').forEach(inp => {
      inp.addEventListener('change', () => {
        const id = inp.getAttribute('data-curse-id');
        if (inp.checked) {
          if (!uiState.selectedCurseIds.includes(id)) uiState.selectedCurseIds.push(id);
        } else {
          uiState.selectedCurseIds = uiState.selectedCurseIds.filter(x => x !== id);
        }
        renderWorkbench();
      });
    });

    const chkFav = view.querySelector('#chk-bench-favorite');
    if (chkFav) {
      chkFav.addEventListener('change', () => {
        uiState.isFavoriteWeapon = chkFav.checked;
        renderWorkbench();
      });
    }

    const chkEquip = view.querySelector('#chk-bench-equip');
    if (chkEquip) chkEquip.addEventListener('change', () => { uiState.autoEquip = chkEquip.checked; });

    const chkAtk = view.querySelector('#chk-bench-attack');
    if (chkAtk) chkAtk.addEventListener('change', () => { uiState.autoCreateAttack = chkAtk.checked; });

    view.querySelector('#btn-bench-confirm').addEventListener('click', () => {
      if (!configured.valid || !char) return;
      if (uiState.isFavoriteWeapon) {
        char.favoriteWeaponName = baseItem.baseName || baseItem.name;
      } else if (char.favoriteWeaponName && char.favoriteWeaponName.toLowerCase() === String(baseItem.baseName || baseItem.name || '').toLowerCase()) {
        delete char.favoriteWeaponName;
      }
      commitItemToCharacter(char, configured, uiState.editingInventoryIndex, uiState.autoCreateAttack, uiState.autoEquip);
      closeArsenalModal();
    });
  }

  function commitItemToCharacter(char, configured, editIdx = null, shouldCreateAttack = true, equipped = false) {
    if (!char) return;
    if (!Array.isArray(char.inventory)) char.inventory = [];

    const existingId = (editIdx !== null && char.inventory[editIdx]) ? char.inventory[editIdx].id : null;
    const itemRecord = {
      ...configured,
      id: existingId || `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      equipped: Boolean(equipped)
    };
    delete itemRecord.warnings;
    delete itemRecord.errors;
    delete itemRecord.valid;

    if (editIdx !== null && char.inventory[editIdx]) {
      char.inventory[editIdx] = itemRecord;
    } else {
      char.inventory.push(itemRecord);
    }

    let createdAttack = null;
    if (shouldCreateAttack && canItemGenerateAttack(itemRecord)) {
      createdAttack = upsertLinkedAttackOnCharacter(char, itemRecord);
    }

    notifyHostCharacterChanged(char);

    if (root.ArsenalHostBridge && typeof root.ArsenalHostBridge.showFeedback === 'function') {
      const atkMsg = createdAttack ? ' + Ataque sincronizado na Aba Combate!' : '';
      root.ArsenalHostBridge.showFeedback(`🛡️ ${itemRecord.name} (Cat. ${itemRecord.category}) salvo no inventário${atkMsg}`);
    }
  }

  return {
    getCatalog,
    catToInt,
    intToCat,
    formatSlots,
    getActiveSystemBook,
    isItemAllowedInSystem,
    areCurseElementsOpposing,
    getApplicableModifications,
    getApplicableCurses,
    computeConfiguredItem,
    computeInventorySummary,
    canItemGenerateAttack,
    buildAttackFromItem,
    upsertLinkedAttackOnCharacter,
    openArsenalModal,
    openWorkbenchForInventoryItem,
    closeArsenalModal
  };
});
