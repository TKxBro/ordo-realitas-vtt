/**
 * ============================================================================
 * PROGRESSION ENGINE — TRILHAS POR NEX, PODERES DE CLASSE, GERAIS & PARANORMAIS
 * Ordo Realitas VTT (Ordem Paranormal v1.3 & Sobrevivendo ao Horror v1.3)
 *
 * - Isolamento estrito de sistema ('ordem_1_3' vs 'sobrevivendo_ao_horror')
 * - Hidrata CrisEngine.CLASSES_TABLE com as 9 novas Trilhas SaH, 3 Trilhas de
 *   Sobrevivente completas e 31 novos Poderes de Classe SaH
 * - Seletor interativo de Trilha (10%/40%/65%/99% ou Estágios 2/4), Poderes de
 *   Classe, 30 Poderes Paranormais (+ Afinidade Elemental) e 34 Poderes Gerais
 * - Automação passiva imediata de PV/PE/Defesa/Carga (Sangue de Ferro, Potencial
 *   Aprimorado, Vitalidade Reforçada, Vontade Inabalável, Precognição, etc.)
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.ProgressionEngine = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const SAH_CAMPAIGN_IDS = new Set(['quarentena', 'ord-109', 'sobrevivendo', 'panacea']);

  function getProgressionCatalog() {
    if (root && root.OFFICIAL_PROGRESSION_CATALOG) return root.OFFICIAL_PROGRESSION_CATALOG;
    if (typeof require === 'function') {
      try { return require('./official-progression-catalog.js'); } catch (_) {}
    }
    return { sahTrails: {}, sahClassPowers: {}, generalPowers: [], paranormalPowers: [] };
  }

  function getCrisEngine() {
    if (root && root.CrisEngine) return root.CrisEngine;
    if (typeof require === 'function') {
      try { return require('../cris-engine.js'); } catch (_) {}
    }
    return null;
  }

  function stripHtml(html) {
    if (!html) return '';
    return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function slugify(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  function getActiveSystemBook(charOverride = null) {
    if (root && root.BestiaryEngine && typeof root.BestiaryEngine.getActiveSystemBook === 'function') {
      return root.BestiaryEngine.getActiveSystemBook();
    }
    if (root && root.ArsenalEngine && typeof root.ArsenalEngine.getActiveSystemBook === 'function') {
      return root.ArsenalEngine.getActiveSystemBook(charOverride);
    }
    if (isBrowser) {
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
    }
    if (charOverride && (charOverride.class === 'Sobrevivente' || charOverride.className === 'Sobrevivente' || charOverride.isSobrevivendoAoHorror)) {
      return 'sobrevivendo_ao_horror';
    }
    return 'ordem_1_3';
  }

  /**
   * Hidrata CrisEngine.CLASSES_TABLE uma única vez com as Trilhas e Poderes do SaH,
   * preservando sourceBook ('ordem_1_3' vs 'sobrevivendo_ao_horror') para isolamento estrito.
   */
  function hydrateCrisClassesTable() {
    const ce = getCrisEngine();
    const cat = getProgressionCatalog();
    if (!ce || !ce.CLASSES_TABLE || ce._progressionHydrated) return;

    for (const [clsName, clsObj] of Object.entries(ce.CLASSES_TABLE)) {
      if (Array.isArray(clsObj.paths)) {
        clsObj.paths.forEach(p => {
          if (!p.sourceBook) {
            p.sourceBook = clsName === 'Sobrevivente' ? 'sobrevivendo_ao_horror' : 'ordem_1_3';
          }
          if (Array.isArray(p.abilities)) {
            const tiers = ['10%', '40%', '65%', '99%'];
            p.abilities.forEach((ab, idx) => {
              if (!ab.nex) ab.nex = tiers[idx] || `${(idx + 1) * 25}%`;
              ab.cleanDescription = stripHtml(ab.description);
            });
          }
        });
      }
      if (Array.isArray(clsObj.powers)) {
        clsObj.powers.forEach(pw => {
          if (!pw.sourceBook) pw.sourceBook = 'ordem_1_3';
          pw.cleanDescription = stripHtml(pw.description);
        });
      }
    }

    // Substitui os stubs vazios de Sobrevivente pelas 3 trilhas completas + Cicatrizado
    if (ce.CLASSES_TABLE.Sobrevivente && cat.sahTrails?.Sobrevivente) {
      ce.CLASSES_TABLE.Sobrevivente.paths = cat.sahTrails.Sobrevivente.map(t => Object.assign({}, t));
      const hasCicatrizado = (ce.CLASSES_TABLE.Sobrevivente.abilities || []).some(a => a.name === 'Cicatrizado');
      if (!hasCicatrizado) {
        ce.CLASSES_TABLE.Sobrevivente.abilities = ce.CLASSES_TABLE.Sobrevivente.abilities || [];
        ce.CLASSES_TABLE.Sobrevivente.abilities.push({
          name: 'Cicatrizado (Estágio 5)',
          cost: 'Reação / Passiva',
          description: 'Sofre –1d20 em testes de resistência contra o elemento sobrevivido, mas 1/sessão pode sacrificar 1 PV permanente para ignorar dano mental/custo de PE, ou 1 PE permanente para reduzir dano físico à metade.'
        });
      }
    }

    // Adiciona as 9 novas Trilhas do SaH (3 Combatente, 3 Especialista, 3 Ocultista)
    for (const clsName of ['Combatente', 'Especialista', 'Ocultista']) {
      const targetCls = ce.CLASSES_TABLE[clsName];
      if (!targetCls) continue;

      const extraTrails = cat.sahTrails?.[clsName] || [];
      extraTrails.forEach(tr => {
        if (!targetCls.paths.some(existing => existing.name.toLowerCase() === tr.name.toLowerCase())) {
          targetCls.paths.push(Object.assign({}, tr));
        }
      });

      const extraPowers = cat.sahClassPowers?.[clsName] || [];
      extraPowers.forEach(pw => {
        if (!targetCls.powers.some(existing => existing.name.toLowerCase() === pw.name.toLowerCase())) {
          targetCls.powers.push(Object.assign({}, pw, { cleanDescription: pw.description }));
        }
      });
    }

    ce._progressionHydrated = true;
  }

  function normalizeClassName(rawClass) {
    const s = String(rawClass || 'Combatente').trim().toLowerCase();
    if (s.includes('ocultista')) return 'Ocultista';
    if (s.includes('especialista')) return 'Especialista';
    if (s.includes('sobrevivente')) return 'Sobrevivente';
    if (s.includes('mundano')) return 'Mundano';
    return 'Combatente';
  }

  function parseCharacterNexNumber(char) {
    if (!char) return 5;
    const raw = String(char.nex || '5%').trim();
    if (/est[aá]gio\s*(\d+)/i.test(raw)) {
      const st = parseInt(raw.match(/(\d+)/)[1], 10) || 1;
      return st; // 1..5 para Sobrevivente
    }
    const n = parseInt(raw.replace(/\D+/g, ''), 10);
    return isNaN(n) ? 5 : n;
  }

  function isTrailTierUnlocked(char, tierLabel) {
    const cls = normalizeClassName(char?.class || char?.className);
    const nexVal = parseCharacterNexNumber(char);
    if (cls === 'Sobrevivente' || /est[aá]gio/i.test(String(tierLabel))) {
      const reqStage = parseInt(String(tierLabel).replace(/\D+/g, ''), 10) || 2;
      const curStage = nexVal <= 5 ? nexVal : Math.max(1, Math.min(5, Math.ceil(nexVal / 5)));
      return curStage >= reqStage;
    }
    const reqNex = parseInt(String(tierLabel).replace(/\D+/g, ''), 10) || 10;
    return nexVal >= reqNex;
  }

  function getTrailsForClass(className, systemBook = null) {
    hydrateCrisClassesTable();
    const ce = getCrisEngine();
    const activeSys = systemBook || getActiveSystemBook();
    const normCls = normalizeClassName(className);
    if (normCls === 'Sobrevivente' && activeSys !== 'sobrevivendo_ao_horror') {
      return [];
    }
    const clsData = ce?.CLASSES_TABLE?.[normCls];
    if (!clsData || !Array.isArray(clsData.paths)) return [];

    return clsData.paths.filter(tr => {
      const src = tr.sourceBook || 'ordem_1_3';
      if (activeSys !== 'sobrevivendo_ao_horror' && src === 'sobrevivendo_ao_horror') {
        return false;
      }
      return true;
    });
  }

  function getClassPowersForClass(className, systemBook = null) {
    hydrateCrisClassesTable();
    const ce = getCrisEngine();
    const activeSys = systemBook || getActiveSystemBook();
    const normCls = normalizeClassName(className);
    const clsData = ce?.CLASSES_TABLE?.[normCls];
    if (!clsData || !Array.isArray(clsData.powers)) return [];

    return clsData.powers.filter(pw => {
      const src = pw.sourceBook || 'ordem_1_3';
      if (activeSys !== 'sobrevivendo_ao_horror' && src === 'sobrevivendo_ao_horror') {
        return false;
      }
      return true;
    }).map(pw => ({
      id: pw.id || slugify(pw.name),
      name: pw.name,
      cost: pw.cost || 'Passiva',
      prereq: pw.prereq || extractPrereqFromHtml(pw.description),
      sourceBook: pw.sourceBook || 'ordem_1_3',
      description: pw.cleanDescription || stripHtml(pw.description)
    }));
  }

  function extractPrereqFromHtml(desc) {
    if (!desc) return '—';
    const m = String(desc).match(/Pr[eé]-requisitos?:\s*<\/em>\s*([^.<]+)/i) || String(desc).match(/Pr[eé]-requisitos?:\s*([^.<]+)/i);
    return m ? m[1].trim() : '—';
  }

  function getParanormalPowers(systemBook = null, elementFilter = 'all') {
    const cat = getProgressionCatalog();
    const activeSys = systemBook || getActiveSystemBook();
    const list = (cat.paranormalPowers || []).filter(pw => {
      const src = pw.sourceBook || 'ordem_1_3';
      if (activeSys !== 'sobrevivendo_ao_horror' && src === 'sobrevivendo_ao_horror') {
        return false;
      }
      if (elementFilter && elementFilter !== 'all') {
        if (elementFilter === 'sah') return src === 'sobrevivendo_ao_horror';
        return String(pw.element || '').toLowerCase() === elementFilter.toLowerCase();
      }
      return true;
    });
    return list;
  }

  function getGeneralPowers(systemBook = null) {
    const cat = getProgressionCatalog();
    const activeSys = systemBook || getActiveSystemBook();
    if (activeSys !== 'sobrevivendo_ao_horror') return [];
    return (cat.generalPowers || []).slice();
  }

  function hasPowerOnChar(char, powerName, isAffinityUpgrade = false) {
    if (!char) return false;
    const list = char.abilities || char.powers || [];
    const target = isAffinityUpgrade ? `${powerName} (Afinidade)`.toLowerCase() : String(powerName).toLowerCase();
    return list.some(p => {
      const nm = String(p?.name || '').trim().toLowerCase();
      if (isAffinityUpgrade) return nm === target || (nm.includes(String(powerName).toLowerCase()) && nm.includes('afinidade'));
      return nm === target || nm === `[trilha] ${target}`;
    });
  }

  /**
   * Recalcula bônus passivos de PV, PE, Defesa e Deslocamento derivados de Poderes adquiridos.
   */
  function applyPassivePowerBonuses(char) {
    if (!char || char.category === 'enemy' || char.category === 'boss') return char;
    const ce = getCrisEngine();
    const list = char.abilities || char.powers || [];
    const namesLower = list.map(p => String(p?.name || '').toLowerCase());

    const hasKw = (kw) => namesLower.some(n => n.includes(kw));

    // Recalcula PV/PE/SAN máximos via CrisEngine.recalculateMaxVitals se disponível
    const clsName = normalizeClassName(char.class || char.className);
    const nexKey = String(char.nex || '5%').includes('%') ? String(char.nex) : `${parseInt(char.nex, 10) || 5}%`;

    if (ce && typeof ce.recalculateMaxVitals === 'function' && ce.CLASSES_TABLE?.[clsName] && clsName !== 'Sobrevivente') {
      const attrs = {
        AGI: char.attributes?.dex ?? char.attributes?.AGI ?? 1,
        FOR: char.attributes?.str ?? char.attributes?.FOR ?? 1,
        INT: char.attributes?.int ?? char.attributes?.INT ?? 1,
        PRE: char.attributes?.pre ?? char.attributes?.PRE ?? 1,
        VIG: char.attributes?.con ?? char.attributes?.VIG ?? 1
      };
      const powerTokens = [];
      if (hasKw('sangue de ferro')) powerTokens.push('sangue-de-ferro');
      if (hasKw('potencial aprimorado')) powerTokens.push('potencial-aprimorado');
      if (hasKw('potencial aprimorado (afinidade)')) powerTokens.push('potencial-aprimorado-afinidade');
      if (hasKw('calejado')) powerTokens.push('calejado');

      const vitals = ce.recalculateMaxVitals(clsName, nexKey, attrs, powerTokens, Boolean(char.isPdOn));
      if (vitals && vitals.maxPv > 0) {
        const nexSteps = Math.max(1, Math.floor((parseInt(nexKey, 10) || 5) / 5));
        let extraPv = 0;
        let extraPe = 0;
        if (hasKw('vitalidade reforçada') || hasKw('vitalidade reforcada')) extraPv += nexSteps;
        if (hasKw('casca grossa')) extraPv += nexSteps;
        if (hasKw('vontade inabalável') || hasKw('vontade inabalavel')) extraPe += Math.floor(nexSteps / 2);
        if (hasKw('personalidade esotérica') || hasKw('personalidade esoterica')) extraPe += 3;
        if (hasKw('potencial aprimorado (afinidade)')) extraPe += nexSteps;

        const prevMaxPv = char.maxPv || char.max_hp || vitals.maxPv;
        const prevMaxPe = char.maxPe || char.max_pe || vitals.maxPe;
        const newMaxPv = vitals.maxPv + extraPv;
        const newMaxPe = vitals.maxPe + extraPe;

        if ((char.hp ?? char.currentPv) === prevMaxPv || (char.hp ?? char.currentPv) > newMaxPv) {
          char.hp = newMaxPv;
          char.currentPv = newMaxPv;
        }
        if ((char.pe ?? char.currentPe) === prevMaxPe || (char.pe ?? char.currentPe) > newMaxPe) {
          char.pe = newMaxPe;
          char.currentPe = newMaxPe;
        }
        char.max_hp = newMaxPv;
        char.maxPv = newMaxPv;
        char.max_pe = newMaxPe;
        char.maxPe = newMaxPe;
      }
    }

    // Bônus passivos de Defesa por poderes (Precognição +2, Reflexos Defensivos +2, Patrulha +2, Mobilidade Acrobática +2)
    let bonusDef = 0;
    if (hasKw('precognição') || hasKw('precognicao')) bonusDef += 2;
    if (hasKw('reflexos defensivos')) bonusDef += 2;
    if (hasKw('patrulha')) bonusDef += 2;
    if (hasKw('mobilidade acrobática') || hasKw('mobilidade acrobatica')) bonusDef += 2;
    char._powerBonusDefense = bonusDef;
    return char;
  }

  function addPowerToCharacter(char, powerObj, options = {}) {
    if (!char || !powerObj) return false;
    char.abilities = Array.isArray(char.abilities) ? char.abilities : (Array.isArray(char.powers) ? char.powers : []);
    char.powers = char.abilities;

    const isAffinity = Boolean(options.affinity);
    const finalName = isAffinity ? `${powerObj.name} (Afinidade)` : powerObj.name;
    if (hasPowerOnChar(char, powerObj.name, isAffinity)) {
      return false;
    }

    const descText = isAffinity
      ? `[Afinidade de ${powerObj.element}] ${powerObj.affinityText || powerObj.description}`
      : (options.nexPrefix ? `[Trilha ${options.nexPrefix}] ${powerObj.description}` : powerObj.description);

    const entry = {
      id: `${powerObj.id || slugify(finalName)}${isAffinity ? '_afinidade' : ''}`,
      name: finalName,
      cost: powerObj.cost || 'Passiva',
      description: descText,
      desc: descText,
      sourceBook: powerObj.sourceBook || 'ordem_1_3',
      powerType: options.powerType || 'class'
    };

    char.abilities.push(entry);
    char.powers = char.abilities;
    applyPassivePowerBonuses(char);
    return true;
  }

  function removePowerFromCharacter(char, powerName) {
    if (!char) return false;
    const list = char.abilities || char.powers || [];
    const target = String(powerName || '').trim().toLowerCase();
    const next = list.filter(p => String(p?.name || '').trim().toLowerCase() !== target);
    if (next.length === list.length) return false;
    char.abilities = next;
    char.powers = next;
    applyPassivePowerBonuses(char);
    return true;
  }

  /**
   * Define a Trilha do personagem e sincroniza todas as habilidades de trilha desbloqueadas até o NEX atual.
   */
  function getAvailableClasses(systemBook = null) {
    const activeSys = systemBook || getActiveSystemBook();
    return activeSys === 'sobrevivendo_ao_horror'
      ? ['Combatente', 'Especialista', 'Ocultista', 'Sobrevivente']
      : ['Combatente', 'Especialista', 'Ocultista'];
  }

  function getAllTrails(systemBook = null, classFilter = 'ALL') {
    const activeSys = systemBook || getActiveSystemBook();
    const classes = getAvailableClasses(activeSys);
    const out = [];
    classes.forEach(cls => {
      if (classFilter && classFilter !== 'ALL' && cls !== normalizeClassName(classFilter)) return;
      getTrailsForClass(cls, activeSys).forEach(tr => {
        out.push(Object.assign({}, tr, { parentClass: cls }));
      });
    });
    return out;
  }

  function getAllClassPowers(systemBook = null, classFilter = 'ALL') {
    const activeSys = systemBook || getActiveSystemBook();
    const classes = getAvailableClasses(activeSys);
    const out = [];
    classes.forEach(cls => {
      if (classFilter && classFilter !== 'ALL' && cls !== normalizeClassName(classFilter)) return;
      getClassPowersForClass(cls, activeSys).forEach(pw => {
        out.push(Object.assign({}, pw, { parentClass: cls }));
      });
    });
    return out;
  }

  function selectAndSyncTrail(char, trailName, systemBook = null) {
    if (!char || !trailName) return { added: 0, trail: null };
    const allTrails = getAllTrails(systemBook, 'ALL');
    const ownCls = normalizeClassName(char.class || char.className);
    const trail = allTrails.find(t => t.parentClass === ownCls && t.name.toLowerCase() === String(trailName).toLowerCase())
      || allTrails.find(t => t.name.toLowerCase() === String(trailName).toLowerCase());
    if (!trail) return { added: 0, trail: null };
    if (trail.parentClass && trail.parentClass !== ownCls) {
      char.class = trail.parentClass;
      char.className = trail.parentClass;
    }

    // Remove habilidades antigas de outra trilha (marcadas com powerType === 'trail' ou [Trilha ...])
    const prevTrack = String(char.track || '').toLowerCase();
    if (prevTrack && prevTrack !== trail.name.toLowerCase() && Array.isArray(char.abilities)) {
      char.abilities = char.abilities.filter(ab =>
        ab.powerType !== 'trail' && !String(ab.description || ab.desc || '').startsWith('[Trilha ')
      );
      char.powers = char.abilities;
    }

    char.track = trail.name;
    char.trackName = trail.name;
    let added = 0;
    (trail.abilities || []).forEach(ab => {
      if (isTrailTierUnlocked(char, ab.nex)) {
        const ok = addPowerToCharacter(char, {
          id: `trail_${slugify(trail.name)}_${slugify(ab.name)}`,
          name: `${ab.name} (${ab.nex})`,
          cost: ab.cost || 'Passiva',
          sourceBook: trail.sourceBook || 'ordem_1_3',
          description: ab.cleanDescription || stripHtml(ab.description)
        }, { nexPrefix: `${trail.name} ${ab.nex}`, powerType: 'trail' });
        if (ok) added++;
      }
    });

    return { added, trail };
  }

  // --------------------------------------------------------------------------
  // MODAL INTERATIVO STITCH: TRILHAS, PODERES DE CLASSE, PARANORMAIS & GERAIS
  // --------------------------------------------------------------------------
  const modalState = {
    char: null,
    tab: 'trilhas',
    classFilter: 'ALL',
    search: '',
    elemFilter: 'all',
    selectedTrailName: '',
    onUpdate: null
  };

  function openProgressionModal(char, initialTab = 'trilhas', onUpdateCallback = null) {
    if (!isBrowser) return;
    hydrateCrisClassesTable();

    const targetChar = char
      || (window.state?.data?.characters?.[window.state?.activeDossierId])
      || window.state?.currentChar;
    if (!targetChar) return;

    modalState.char = targetChar;
    modalState.tab = initialTab || 'trilhas';
    modalState.classFilter = 'ALL';
    modalState.search = '';
    modalState.elemFilter = 'all';
    modalState.selectedTrailName = targetChar.track || targetChar.trackName || '';
    modalState.onUpdate = onUpdateCallback;

    let backdrop = document.getElementById('ordo-progression-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-progression-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
    }

    renderProgressionModalContents(backdrop);
    backdrop.classList.add('is-open');
  }

  function closeProgressionModal() {
    const backdrop = document.getElementById('ordo-progression-modal');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function triggerCharSync(char) {
    if (!isBrowser || !char) return;
    if (window.tabletopApp && typeof window.tabletopApp.syncTokenElementalAuras === 'function') {
      window.tabletopApp.syncTokenElementalAuras();
    }
    if (typeof modalState.onUpdate === 'function') {
      modalState.onUpdate(char);
      if (window.tabletopApp && typeof window.tabletopApp.syncTokenElementalAuras === 'function') {
        window.tabletopApp.syncTokenElementalAuras();
      }
      return;
    }
    if (typeof window.saveLocalChar === 'function') {
      try { window.saveLocalChar(char.id, char); } catch (_) {}
    }
    if (typeof window.broadcastCharUpdate === 'function') {
      try { window.broadcastCharUpdate(char.id, char); } catch (_) {}
    }
    if (window.state?.activeDossierId === char.id && typeof window.refreshActiveDossierConditions === 'function') {
      window.refreshActiveDossierConditions(char.id);
    }
    if (window.tabletopApp && typeof window.tabletopApp.syncTokenElementalAuras === 'function') {
      window.tabletopApp.syncTokenElementalAuras();
    }
  }

  function renderProgressionModalContents(backdrop) {
    const char = modalState.char;
    if (!char || !backdrop) return;

    const activeSys = getActiveSystemBook(char);
    const isSah = (activeSys === 'sobrevivendo_ao_horror');
    if (!isSah && modalState.tab === 'gerais') {
      modalState.tab = 'trilhas';
    }

    const clsName = normalizeClassName(char.class || char.className);
    const availClasses = getAvailableClasses(activeSys);
    if (modalState.classFilter !== 'ALL' && !availClasses.includes(modalState.classFilter)) {
      modalState.classFilter = 'ALL';
    }

    const allTrailsInSys = getAllTrails(activeSys, 'ALL');
    const trails = getAllTrails(activeSys, modalState.classFilter);
    const allClassPowersInSys = getAllClassPowers(activeSys, 'ALL');
    const classPowers = getAllClassPowers(activeSys, modalState.classFilter);
    const paraPowers = getParanormalPowers(activeSys, modalState.elemFilter);
    const genPowers = getGeneralPowers(activeSys);

    if (!modalState.selectedTrailName && trails.length > 0) {
      const curTrk = String(char.track || char.trackName || '').toLowerCase();
      const matchOwn = trails.find(t => t.name.toLowerCase() === curTrk)
        || trails.find(t => t.parentClass === clsName)
        || trails[0];
      modalState.selectedTrailName = matchOwn.name;
    }

    const classIcons = { Combatente: '⚔️', Especialista: '🎯', Ocultista: '👁️', Sobrevivente: '🔦' };
    const classFilterBarHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px; padding:7px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border:1px solid rgba(148,163,184,0.2);">
        <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
          <span style="font-size:11px; color:#94a3b8; font-weight:700; margin-right:2px;">CLASSE:</span>
          <button type="button" class="roster-elem-chip btn-prog-cls-filter ${modalState.classFilter === 'ALL' ? 'active' : ''}" data-cls="ALL">
            📚 Todas (${modalState.tab === 'trilhas' ? allTrailsInSys.length : allClassPowersInSys.length})
          </button>
          ${availClasses.map(c => {
            const cnt = modalState.tab === 'trilhas'
              ? getTrailsForClass(c, activeSys).length
              : getClassPowersForClass(c, activeSys).length;
            return `
              <button type="button" class="roster-elem-chip btn-prog-cls-filter ${modalState.classFilter === c ? 'active' : ''}" data-cls="${c}">
                ${classIcons[c] || '•'} ${c} (${cnt})${c === clsName ? ' ★' : ''}
              </button>
            `;
          }).join('')}
        </div>
        <div style="display:flex; align-items:center; gap:6px; font-size:11px;">
          <span style="color:#cbd5e1;">Classe da Ficha:</span>
          <select id="prog-char-class-select" style="background:#090d16; color:#f5c451; border:1px solid rgba(245,196,81,0.45); border-radius:5px; padding:3px 7px; font-size:11.5px; font-weight:700;">
            ${availClasses.map(c => `<option value="${c}" ${c === clsName ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <span style="color:#cbd5e1;">NEX:</span>
          <select id="prog-char-nex-select" style="background:#090d16; color:#f8fafc; border:1px solid rgba(148,163,184,0.35); border-radius:5px; padding:3px 7px; font-size:11.5px;">
            ${clsName === 'Sobrevivente'
              ? [1, 2, 3, 4, 5].map(st => `<option value="Estágio ${st}" ${String(char.nex || '').includes(String(st)) ? 'selected' : ''}>Estágio ${st}</option>`).join('')
              : ['5%','10%','15%','20%','25%','30%','35%','40%','45%','50%','55%','60%','65%','70%','75%','80%','85%','90%','95%','99%'].map(nx => `<option value="${nx}" ${String(char.nex || '50%') === nx ? 'selected' : ''}>${nx}</option>`).join('')
            }
          </select>
        </div>
      </div>
    `;

    let bodyHtml = '';
    const q = modalState.search.trim().toLowerCase();

    if (modalState.tab === 'trilhas') {
      const filteredTrails = trails.filter(t => !q || `${t.name} ${t.parentClass} ${stripHtml(t.description)}`.toLowerCase().includes(q));
      if (filteredTrails.length === 0) {
        bodyHtml = `${classFilterBarHtml}<div style="padding:24px; text-align:center; color:#94a3b8;">Nenhuma trilha encontrada para este filtro.</div>`;
      } else {
        const activeTrail = filteredTrails.find(t => t.name === modalState.selectedTrailName) || filteredTrails[0];
        const groupedHtml = (modalState.classFilter === 'ALL' ? availClasses : [modalState.classFilter]).map(cGroup => {
          const groupItems = filteredTrails.filter(t => t.parentClass === cGroup);
          if (groupItems.length === 0) return '';
          return `
            <div style="margin-bottom:8px;">
              <div style="font-size:10.5px; font-weight:800; color:#94a3b8; letter-spacing:0.06em; text-transform:uppercase; margin-bottom:4px;">
                ${classIcons[cGroup] || ''} Trilhas de ${cGroup} (${groupItems.length})
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:6px;">
                ${groupItems.map(t => `
                  <button type="button" class="roster-elem-chip btn-prog-trail-pick ${t.name === activeTrail.name ? 'active' : ''}" data-trail="${escapeHtml(t.name)}" style="padding:5px 11px; font-size:12px;">
                    ${escapeHtml(t.name)}${t.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="bestiary-sah-badge">SaH</span>' : ''}
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('');

        bodyHtml = `
          ${classFilterBarHtml}
          ${groupedHtml}
          <div style="padding:10px 12px; border-radius:8px; background:rgba(15,23,42,0.85); border:1px solid rgba(245,196,81,0.28); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <div style="flex:1; min-width:240px;">
              <div style="font-size:15px; font-weight:800; color:#f5c451;">
                🛤️ Trilha: ${escapeHtml(activeTrail.name)}
                <span style="font-size:11px; font-weight:700; color:#38bdf8; margin-left:6px;">[${escapeHtml(activeTrail.parentClass)}]</span>
                ${activeTrail.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="bestiary-sah-badge">SaH</span>' : ''}
              </div>
              <div style="font-size:11.5px; color:#cbd5e1;">${escapeHtml(stripHtml(activeTrail.shortDescription || activeTrail.description || ''))}</div>
            </div>
            <button type="button" id="btn-prog-sync-trail" class="btn-arsenal-confirm" style="padding:7px 13px; font-size:12px;">
              ⚡ Definir ${activeTrail.parentClass !== clsName ? `${activeTrail.parentClass} + ` : ''}Trilha (${escapeHtml(char.nex || '5%')})
            </button>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${(activeTrail.abilities || []).map((ab, idx) => {
              const unlocked = isTrailTierUnlocked(char, ab.nex);
              const fullAbName = `${ab.name} (${ab.nex})`;
              const learned = hasPowerOnChar(char, fullAbName) || hasPowerOnChar(char, ab.name);
              return `
                <div style="padding:10px 12px; border-radius:8px; background:${unlocked ? 'rgba(30,41,59,0.75)' : 'rgba(15,23,42,0.45)'}; border:1px solid ${learned ? '#10b981' : (unlocked ? 'rgba(245,196,81,0.35)' : 'rgba(255,255,255,0.08)')}; opacity:${unlocked ? '1' : '0.68'};">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
                    <div>
                      <span style="font-family:monospace; font-size:11px; font-weight:700; padding:2px 6px; border-radius:4px; background:${unlocked ? 'rgba(245,196,81,0.2)' : 'rgba(100,116,139,0.25)'}; color:${unlocked ? '#f5c451' : '#94a3b8'};">${escapeHtml(ab.nex)}</span>
                      <strong style="margin-left:6px; color:#f8fafc;">${escapeHtml(ab.name)}</strong>
                    </div>
                    ${learned
                      ? `<button type="button" class="btn-enigma-remove btn-prog-rm-name" data-pname="${escapeHtml(fullAbName)}" style="padding:4px 9px; font-size:11px;">✓ Na Ficha (Remover)</button>`
                      : `<button type="button" class="btn-enigma-cfg-open btn-prog-add-trail-ab" data-tidx="${idx}" style="padding:4px 9px; font-size:11px;">+ Adicionar</button>`
                    }
                  </div>
                  <div style="font-size:11.5px; color:#cbd5e1; line-height:1.4;">${escapeHtml(ab.cleanDescription || stripHtml(ab.description))}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        backdrop._activeTrailRef = activeTrail;
      }
    } else if (modalState.tab === 'classe' || modalState.tab === 'gerais') {
      const srcList = modalState.tab === 'classe' ? classPowers : genPowers;
      const filtered = srcList.filter(p => !q || `${p.name} ${p.description} ${p.prereq} ${p.parentClass || ''}`.toLowerCase().includes(q));
      bodyHtml = `
        ${modalState.tab === 'classe' ? classFilterBarHtml : ''}
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${filtered.length === 0 ? '<div style="padding:20px; text-align:center; color:#94a3b8;">Nenhum poder encontrado.</div>' : filtered.map((pw, idx) => {
            const learned = hasPowerOnChar(char, pw.name);
            return `
              <div style="padding:10px 12px; border-radius:8px; background:rgba(17,24,39,0.82); border:1px solid ${learned ? '#10b981' : 'rgba(255,255,255,0.1)'};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
                  <div>
                    <strong style="color:#f8fafc;">${escapeHtml(pw.name)}</strong>
                    ${pw.parentClass ? `<span style="font-size:10px; color:#38bdf8; margin-left:5px; font-weight:700;">[${escapeHtml(pw.parentClass)}]</span>` : ''}
                    ${pw.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="bestiary-sah-badge">SaH</span>' : ''}
                    <span style="font-size:10.5px; color:#f5c451; margin-left:6px;">Pré-req: ${escapeHtml(pw.prereq || '—')} • ${escapeHtml(pw.cost || 'Passiva')}</span>
                  </div>
                  ${learned
                    ? `<button type="button" class="btn-enigma-remove btn-prog-rm-name" data-pname="${escapeHtml(pw.name)}" style="padding:4px 9px; font-size:11px;">✓ Adquirido (Remover)</button>`
                    : `<button type="button" class="btn-enigma-cfg-open btn-prog-learn-std" data-pidx="${idx}" style="padding:4px 10px; font-size:11px;">+ Adquirir Poder</button>`
                  }
                </div>
                <div style="font-size:11.5px; color:#cbd5e1; line-height:1.4;">${escapeHtml(pw.description)}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      backdrop._currentStdList = filtered;
    } else if (modalState.tab === 'paranormais') {
      const filtered = paraPowers.filter(p => !q || `${p.name} ${p.description} ${p.affinityText} ${p.element}`.toLowerCase().includes(q));
      const curAff = char.affinity || '';
      bodyHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px; padding:8px 10px; border-radius:7px; background:rgba(88,28,135,0.2); border:1px solid rgba(192,132,252,0.35);">
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${['all', 'Sangue', 'Morte', 'Conhecimento', 'Energia', ...(isSah ? ['sah'] : [])].map(el => `
              <button type="button" class="roster-elem-chip btn-prog-elem ${modalState.elemFilter === el ? 'active' : ''}" data-elem="${el}">
                ${el === 'all' ? 'Todos' : (el === 'sah' ? '☣️ SaH (8)' : el)}
              </button>
            `).join('')}
          </div>
          <div style="display:flex; align-items:center; gap:6px; font-size:11.5px;">
            <span style="color:#e9d5ff; font-weight:700;">Afinidade (NEX 50%+):</span>
            <select id="prog-affinity-select" style="background:#0f172a; color:#f8fafc; border:1px solid rgba(192,132,252,0.5); border-radius:5px; padding:3px 7px; font-size:11.5px;">
              <option value="" ${!curAff ? 'selected' : ''}>Sem Afinidade</option>
              <option value="Sangue" ${curAff === 'Sangue' ? 'selected' : ''}>🩸 Sangue</option>
              <option value="Morte" ${curAff === 'Morte' ? 'selected' : ''}>⏳ Morte</option>
              <option value="Conhecimento" ${curAff === 'Conhecimento' ? 'selected' : ''}>👁️ Conhecimento</option>
              <option value="Energia" ${curAff === 'Energia' ? 'selected' : ''}>⚡ Energia</option>
            </select>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${filtered.map((pw, idx) => {
            const learnedBase = hasPowerOnChar(char, pw.name, false);
            const learnedAff = hasPowerOnChar(char, pw.name, true);
            return `
              <div style="padding:10px 12px; border-radius:8px; background:rgba(17,24,39,0.84); border:1px solid ${learnedBase ? '#a855f7' : 'rgba(255,255,255,0.1)'};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                  <div>
                    <strong style="color:#f8fafc;">${escapeHtml(pw.name)}</strong>
                    <span class="roster-elem-chip" style="margin-left:5px;">${escapeHtml(pw.element)}</span>
                    ${pw.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="bestiary-sah-badge">SaH</span>' : ''}
                    <span style="font-size:10.5px; color:#c084fc; margin-left:6px;">Pré-req: ${escapeHtml(pw.prereq || '—')}</span>
                  </div>
                  <div style="display:flex; gap:5px;">
                    ${learnedBase
                      ? `<button type="button" class="btn-enigma-remove btn-prog-rm-name" data-pname="${escapeHtml(pw.name)}" style="padding:4px 8px; font-size:10.5px;">✓ Base</button>`
                      : `<button type="button" class="btn-enigma-cfg-open btn-prog-learn-para" data-pidx="${idx}" data-aff="0" style="padding:4px 9px; font-size:10.5px;">+ Transcender</button>`
                    }
                    ${learnedAff
                      ? `<button type="button" class="btn-enigma-remove btn-prog-rm-name" data-pname="${escapeHtml(pw.name + ' (Afinidade)')}" style="padding:4px 8px; font-size:10.5px;">✓ Afinidade</button>`
                      : `<button type="button" class="btn-enigma-cfg-open btn-prog-learn-para" data-pidx="${idx}" data-aff="1" style="padding:4px 9px; font-size:10.5px; border-color:#f5c451; color:#f5c451;">✦ + Afinidade</button>`
                    }
                  </div>
                </div>
                <div style="font-size:11.5px; color:#cbd5e1; line-height:1.4;">${escapeHtml(pw.description)}</div>
                ${pw.affinityText ? `<div style="font-size:11px; color:#e9d5ff; margin-top:4px;"><strong>✦ Afinidade:</strong> ${escapeHtml(pw.affinityText)}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
      backdrop._currentParaList = filtered;
    }

    backdrop.innerHTML = `
      <div class="enigma-modal-window" style="width:min(840px, 96vw); max-height:90vh;" role="dialog" aria-modal="true">
        <div class="enigma-modal-header">
          <div>
            <span class="enigma-modal-kicker">C.R.I.S // PROGRESSÃO DE AGENTE (${escapeHtml(clsName.toUpperCase())} • NEX ${escapeHtml(char.nex || '5%')})</span>
            <h3 class="enigma-modal-title">⚡ Trilhas, Poderes de Classe & Poderes Paranormais — ${escapeHtml(char.name)}</h3>
          </div>
          <button type="button" class="enigma-modal-close" id="btn-close-prog-modal">✕</button>
        </div>

        <div style="padding:10px 18px 0; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="roster-elem-chip btn-prog-tab ${modalState.tab === 'trilhas' ? 'active' : ''}" data-tab="trilhas" style="padding:5px 11px; font-size:12px;">🛤️ Trilhas (${allTrailsInSys.length})</button>
            <button type="button" class="roster-elem-chip btn-prog-tab ${modalState.tab === 'classe' ? 'active' : ''}" data-tab="classe" style="padding:5px 11px; font-size:12px;">⚔️ Poderes de Classe (${allClassPowersInSys.length})</button>
            <button type="button" class="roster-elem-chip btn-prog-tab ${modalState.tab === 'paranormais' ? 'active' : ''}" data-tab="paranormais" style="padding:5px 11px; font-size:12px;">👁️ Poderes Paranormais (${getParanormalPowers(activeSys).length})</button>
            ${isSah ? `<button type="button" class="roster-elem-chip btn-prog-tab ${modalState.tab === 'gerais' ? 'active' : ''}" data-tab="gerais" style="padding:5px 11px; font-size:12px;">🎒 Poderes Gerais SaH (${genPowers.length})</button>` : ''}
          </div>
          <input type="text" id="prog-search-in" value="${escapeHtml(modalState.search)}" placeholder="🔍 Buscar trilha ou poder..." style="background:#141a26; border:1px solid rgba(148,163,184,0.3); border-radius:6px; color:#f8fafc; padding:5px 10px; font-size:12px; min-width:200px;">
        </div>

        <div class="enigma-modal-body" style="max-height:64vh; overflow-y:auto;">
          ${bodyHtml}
        </div>

        <div class="enigma-modal-footer">
          <span style="font-size:11.5px; color:#94a3b8;">Classe: <strong style="color:#38bdf8;">${escapeHtml(clsName)}</strong> • Trilha: <strong style="color:#f5c451;">${escapeHtml(char.track || char.trackName || 'Nenhuma')}</strong> • Afinidade: <strong style="color:#c084fc;">${escapeHtml(char.affinity || 'Nenhuma')}</strong></span>
          <button type="button" class="btn-enigma-save" id="btn-prog-done">Concluir</button>
        </div>
      </div>
    `;

    backdrop.querySelector('#btn-close-prog-modal')?.addEventListener('click', closeProgressionModal);
    backdrop.querySelector('#btn-prog-done')?.addEventListener('click', closeProgressionModal);

    backdrop.querySelectorAll('.btn-prog-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.tab = btn.getAttribute('data-tab');
        renderProgressionModalContents(backdrop);
      });
    });

    backdrop.querySelectorAll('.btn-prog-cls-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.classFilter = btn.getAttribute('data-cls') || 'ALL';
        const nextList = getAllTrails(activeSys, modalState.classFilter);
        if (nextList.length > 0 && !nextList.some(t => t.name === modalState.selectedTrailName)) {
          modalState.selectedTrailName = nextList[0].name;
        }
        renderProgressionModalContents(backdrop);
      });
    });

    backdrop.querySelector('#prog-char-class-select')?.addEventListener('change', (e) => {
      const nextCls = e.target.value || 'Combatente';
      char.class = nextCls;
      char.className = nextCls;
      if (nextCls === 'Sobrevivente' && !/est[aá]gio/i.test(String(char.nex || ''))) {
        char.nex = 'Estágio 1';
      } else if (nextCls !== 'Sobrevivente' && /est[aá]gio/i.test(String(char.nex || ''))) {
        char.nex = '10%';
      }
      applyPassivePowerBonuses(char);
      triggerCharSync(char);
      renderProgressionModalContents(backdrop);
    });

    backdrop.querySelector('#prog-char-nex-select')?.addEventListener('change', (e) => {
      char.nex = e.target.value || '50%';
      applyPassivePowerBonuses(char);
      triggerCharSync(char);
      renderProgressionModalContents(backdrop);
    });

    const searchIn = backdrop.querySelector('#prog-search-in');
    if (searchIn) {
      searchIn.addEventListener('input', (e) => {
        modalState.search = e.target.value;
        renderProgressionModalContents(backdrop);
        const again = backdrop.querySelector('#prog-search-in');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }

    backdrop.querySelectorAll('.btn-prog-trail-pick').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.selectedTrailName = btn.getAttribute('data-trail');
        renderProgressionModalContents(backdrop);
      });
    });

    backdrop.querySelector('#btn-prog-sync-trail')?.addEventListener('click', () => {
      selectAndSyncTrail(char, modalState.selectedTrailName, activeSys);
      applyPassivePowerBonuses(char);
      triggerCharSync(char);
      renderProgressionModalContents(backdrop);
    });

    backdrop.querySelectorAll('.btn-prog-add-trail-ab').forEach(btn => {
      btn.addEventListener('click', () => {
        const activeTrail = backdrop._activeTrailRef || trails.find(t => t.name === modalState.selectedTrailName) || trails[0];
        const ab = activeTrail?.abilities?.[parseInt(btn.getAttribute('data-tidx'), 10)];
        if (ab) {
          if (!char.track) {
            char.track = activeTrail.name;
            char.trackName = activeTrail.name;
          }
          addPowerToCharacter(char, {
            id: `trail_${slugify(activeTrail.name)}_${slugify(ab.name)}`,
            name: `${ab.name} (${ab.nex})`,
            cost: ab.cost || 'Passiva',
            sourceBook: activeTrail.sourceBook || 'ordem_1_3',
            description: ab.cleanDescription || stripHtml(ab.description)
          }, { nexPrefix: `${activeTrail.name} ${ab.nex}`, powerType: 'trail' });
          triggerCharSync(char);
          renderProgressionModalContents(backdrop);
        }
      });
    });

    backdrop.querySelectorAll('.btn-prog-learn-std').forEach(btn => {
      btn.addEventListener('click', () => {
        const pw = backdrop._currentStdList?.[parseInt(btn.getAttribute('data-pidx'), 10)];
        if (pw) {
          addPowerToCharacter(char, pw, { powerType: modalState.tab === 'gerais' ? 'general' : 'class' });
          triggerCharSync(char);
          renderProgressionModalContents(backdrop);
        }
      });
    });

    backdrop.querySelectorAll('.btn-prog-learn-para').forEach(btn => {
      btn.addEventListener('click', () => {
        const pw = backdrop._currentParaList?.[parseInt(btn.getAttribute('data-pidx'), 10)];
        const isAff = btn.getAttribute('data-aff') === '1';
        if (pw) {
          addPowerToCharacter(char, pw, { affinity: isAff, powerType: 'paranormal' });
          triggerCharSync(char);
          renderProgressionModalContents(backdrop);
        }
      });
    });

    backdrop.querySelectorAll('.btn-prog-rm-name').forEach(btn => {
      btn.addEventListener('click', () => {
        removePowerFromCharacter(char, btn.getAttribute('data-pname'));
        triggerCharSync(char);
        renderProgressionModalContents(backdrop);
      });
    });

    backdrop.querySelectorAll('.btn-prog-elem').forEach(btn => {
      btn.addEventListener('click', () => {
        modalState.elemFilter = btn.getAttribute('data-elem');
        renderProgressionModalContents(backdrop);
      });
    });

    backdrop.querySelector('#prog-affinity-select')?.addEventListener('change', (e) => {
      char.affinity = e.target.value || '';
      triggerCharSync(char);
      renderProgressionModalContents(backdrop);
    });
  }

  // Hidrata imediatamente caso CrisEngine já esteja carregado
  hydrateCrisClassesTable();

  return {
    getProgressionCatalog,
    getActiveSystemBook,
    hydrateCrisClassesTable,
    getAvailableClasses,
    getAllTrails,
    getAllClassPowers,
    getTrailsForClass,
    getClassPowersForClass,
    getParanormalPowers,
    getGeneralPowers,
    isTrailTierUnlocked,
    hasPowerOnChar,
    addPowerToCharacter,
    removePowerFromCharacter,
    selectAndSyncTrail,
    applyPassivePowerBonuses,
    openProgressionModal,
    closeProgressionModal
  };
});
