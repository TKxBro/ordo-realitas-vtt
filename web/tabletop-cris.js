/**
 * tabletop-cris.js
 * Módulo Completo da Janela Externalizada C.R.I.S (2º Monitor de Mestre e Jogadores)
 * Integração bilateral em tempo real via BroadcastChannel ('ordem_cris_channel')
 */

(function () {
  "use strict";

  // Estado Geral da Janela C.R.I.S
  const state = {
    characters: {},
    campaigns: [],
    activeCampaignId: "osnf",
    activeRole: "gm", // 'gm' ou id de personagem (ex: 'arthur_cervero')
    activeFolder: "players", // 'players', 'monsters', 'props', 'sheet'
    previousFolder: "players",
    monstersFilter: "all",
    monstersSearch: "",
    propsFilter: "all",
    propsSearch: "",
    playersColsLayout: "auto",
    currentCharId: "",
    currentChar: null,
    broadcastChannel: null,
    activeTab: "attacks",
    skillsFilter: "",
    toastTimer: null
  };

  // Mapeamento canônico de siglas de atributos para chaves internas C.R.I.S
  const ATTR_KEY_MAP = {
    AGI: "dex",
    FOR: "str",
    INT: "int",
    PRE: "pre",
    VIG: "con"
  };

  const ATTR_NAME_MAP = {
    dex: "AGI",
    str: "FOR",
    int: "INT",
    pre: "PRE",
    con: "VIG"
  };

  // =========================================================================
  // 1. INICIALIZAÇÃO
  // =========================================================================
  async function init() {
    setupBroadcastChannel();
    setupEventListeners();
    await loadCharactersData();

    // Determina papel (Mestre vs Jogador)
    const urlParams = new URLSearchParams(window.location.search);
    const queryRole = urlParams.get("role");
    const queryChar = urlParams.get("char") || urlParams.get("id");
    const savedRole = localStorage.getItem("tabletop_active_role");
    state.activeRole = queryRole || (queryChar ? "gm" : savedRole) || "gm";
    const isPlayer = (state.activeRole !== "gm");

    if (isPlayer) {
      state.currentCharId = queryChar && state.characters[queryChar] ? queryChar : state.activeRole;
      state.activeFolder = urlParams.get("folder") || "sheet";
    } else {
      // GM (ou acesso direto à ficha pelo Lobby via ?char=<id>)
      if (queryChar && state.characters[queryChar]) {
        state.currentCharId = queryChar;
      } else if (Object.keys(state.characters).length > 0) {
        state.currentCharId = Object.keys(state.characters)[0];
      }
      const queryFolder = urlParams.get("folder") || (queryChar ? "sheet" : "players");
      state.activeFolder = queryFolder;
    }

    // Determina campanha ativa
    const queryCamp = urlParams.get("campaign") || localStorage.getItem("tabletop_active_campaign") || "osnf";
    state.activeCampaignId = queryCamp;

    setupFolderTabsEvents();
    populateCharacterSelector();
    loadCharacter(state.currentCharId);
    updateFolderBadges();
    applyRolePermissions();

    // Avisa a mesa principal que a janela externa está pronta
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "CRIS_WINDOW_READY",
        characterId: state.currentCharId,
        activeCampaignId: state.activeCampaignId,
        role: state.activeRole
      });
    }
  }

  // =========================================================================
  // 2. SINCRONIZAÇÃO VIA BROADCASTCHANNEL ('ordem_cris_channel')
  // =========================================================================
  function setupBroadcastChannel() {
    if (typeof BroadcastChannel === "undefined") {
      updateSyncStatus(false, "BroadcastChannel não suportado neste navegador");
      return;
    }

    try {
      state.broadcastChannel = new BroadcastChannel("ordem_cris_channel");
      state.broadcastChannel.onmessage = handleBroadcastMessage;
      updateSyncStatus(true, "Sincronizado com a Mesa");
    } catch (err) {
      console.warn("Falha ao inicializar BroadcastChannel:", err);
      updateSyncStatus(false, "Erro na Sincronização");
    }
  }

  function handleBroadcastMessage(event) {
    const data = event.data;
    if (!data || !data.type) return;

    switch (data.type) {
      case "CAMPAIGN_CHANGED":
        if (data.campaignId) {
          state.activeCampaignId = data.campaignId;
          const campSel = document.getElementById("cris-campaign-selector");
          if (campSel) campSel.value = data.campaignId;
          updateFolderBadges();
          if (state.activeFolder === "players") {
            renderPlayersFolder();
          } else if (state.activeFolder === "monsters") {
            renderMonstersFolder();
          }
        }
        break;

      case "TABLETOP_TOKEN_UPDATE":
        if (data.characterId === state.currentCharId && state.currentChar) {
          if (data.vitals) {
            if (data.vitals.hp !== undefined) state.currentChar.currentPv = data.vitals.hp;
            if (data.vitals.maxHp !== undefined) state.currentChar.maxPv = data.vitals.maxHp;
            if (data.vitals.san !== undefined) state.currentChar.currentSan = data.vitals.san;
            if (data.vitals.maxSan !== undefined) state.currentChar.maxSan = data.vitals.maxSan;
            if (data.vitals.pe !== undefined) state.currentChar.currentPe = data.vitals.pe;
            if (data.vitals.maxPe !== undefined) state.currentChar.maxPe = data.vitals.maxPe;
          } else {
            if (data.hp !== undefined) state.currentChar.currentPv = data.hp;
            if (data.max_hp !== undefined) state.currentChar.maxPv = data.max_hp;
            if (data.san !== undefined) state.currentChar.currentSan = data.san;
            if (data.pe !== undefined) state.currentChar.currentPe = data.pe;
          }
          renderVitals();
          updatePortraitState();
          saveCurrentCharacterLocal();
        }
        break;

      case "TABLETOP_SELECT_CHAR":
        if (data.characterId && state.characters[data.characterId]) {
          const sel = document.getElementById("cris-char-selector");
          if (sel) sel.value = data.characterId;
          loadCharacter(data.characterId);
        }
        break;

      case "TABLETOP_INIT_DATA":
        if (data.role) {
          state.activeRole = data.role;
        }
        if (data.campaigns) {
          state.campaigns = data.campaigns;
        }
        if (data.activeCampaignId) {
          state.activeCampaignId = data.activeCampaignId;
          const campSel = document.getElementById("cris-campaign-selector");
          if (campSel) campSel.value = data.activeCampaignId;
        }
        if (data.characters) {
          for (const [id, c] of Object.entries(data.characters)) {
            const norm = normalizeCharacterData(id, c);
            if (!state.characters[id]) {
              state.characters[id] = norm;
            } else {
              Object.assign(state.characters[id], norm);
            }
          }
          if (window.BestiaryEngine) {
            window.BestiaryEngine.hydrateThreatsIntoCharactersMap(state.characters, normalizeCharacterData);
          }
          applyRolePermissions();
          updateFolderBadges();
          if (state.activeFolder === "monsters") {
            renderMonstersFolder();
          }
        }
        break;

      case "ROLE_CHANGED":
        if (data.role) {
          state.activeRole = data.role;
          if (state.activeRole !== "gm") {
            state.currentCharId = state.activeRole;
          }
          applyRolePermissions();
        }
        break;

      case "TABLETOP_PING":
        if (state.broadcastChannel) {
          state.broadcastChannel.postMessage({
            type: "CRIS_PONG",
            characterId: state.currentCharId,
            timestamp: Date.now()
          });
        }
        break;
    }
  }

  function broadcastVitalsUpdate() {
    if (!state.broadcastChannel || !state.currentChar) return;
    state.broadcastChannel.postMessage({
      type: "CRIS_UPDATE_VITALS",
      characterId: state.currentCharId,
      vitals: {
        hp: state.currentChar.currentPv,
        maxHp: state.currentChar.maxPv,
        san: state.currentChar.currentSan,
        maxSan: state.currentChar.maxSan,
        pe: state.currentChar.currentPe,
        maxPe: state.currentChar.maxPe
      },
      timestamp: Date.now()
    });
  }

  function broadcastRoll(title, rollResult, actionType = "TESTE DE PERÍCIA", attackData = null) {
    if (!state.broadcastChannel || !state.currentChar) return;
    state.broadcastChannel.postMessage({
      type: "CRIS_ROLL",
      characterId: state.currentCharId,
      characterName: state.currentChar.name,
      actionType,
      title,
      rollResult,
      attackData,
      timestamp: Date.now()
    });
  }

  function broadcastCharUpdate() {
    if (!state.broadcastChannel || !state.currentChar) return;
    state.broadcastChannel.postMessage({
      type: "CRIS_UPDATE_CHAR",
      characterId: state.currentCharId,
      character: state.currentChar,
      timestamp: Date.now()
    });
  }

  function updateSyncStatus(online, text) {
    const el = document.getElementById("cris-sync-status");
    if (!el) return;
    if (online) {
      el.className = "sync-pill online";
      el.innerHTML = '<span class="sync-dot"></span><span class="sync-text">🟢 ' + text + "</span>";
    } else {
      el.className = "sync-pill offline";
      el.innerHTML = '<span class="sync-dot" style="background:#ef4444;box-shadow:none;"></span><span class="sync-text">🔴 ' + text + "</span>";
    }
  }

  // =========================================================================
  // 3. CARREGAMENTO E NORMALIZAÇÃO DE DADOS
  // =========================================================================
  async function loadCharactersData() {
    try {
      const resp = await fetch("../data/tabletop_data.json");
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.characters) {
          for (const [id, c] of Object.entries(json.characters)) {
            state.characters[id] = normalizeCharacterData(id, c);
          }
        }
        if (json && json.campaigns) {
          state.campaigns = json.campaigns;
        }
      }
    } catch (e) {
      console.warn("Fetch de tabletop_data.json falhou, usando fallbacks locais:", e);
    }

    // Hidratação canônica das 99 Ameaças Oficiais (Livro 1.3 + Sobrevivendo ao Horror)
    if (window.BestiaryEngine) {
      window.BestiaryEngine.hydrateThreatsIntoCharactersMap(state.characters, normalizeCharacterData);
    }

    // Hidratação de personagens criados no Lobby (ordo_user_characters)
    try {
      const userCharsSaved = localStorage.getItem("ordo_user_characters");
      if (userCharsSaved) {
        const parsedList = JSON.parse(userCharsSaved);
        if (Array.isArray(parsedList)) {
          parsedList.forEach(uc => {
            if (uc && uc.id) {
              state.characters[uc.id] = normalizeCharacterData(uc.id, uc);
            }
          });
        }
      }
    } catch (e) {
      console.warn("Erro ao ler ordo_user_characters no C.R.I.S:", e);
    }

    // Hidratação de edições locais cris_char_
    Object.keys(state.characters).forEach(id => {
      try {
        const saved = localStorage.getItem(`cris_char_${id}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          Object.assign(state.characters[id], parsed);
        }
      } catch (_) {}
    });

    // Se nenhum personagem carregou (ex: modo arquivo puro offline), cria um agente neutro de base
    if (Object.keys(state.characters).length === 0) {
      const placeholder = normalizeCharacterData("novo_agente", {
        name: "Novo Agente",
        className: "Combatente",
        backgroundName: "",
        nex: "5%",
        patent: "Recruta",
        attributes: { dex: 1, str: 1, int: 1, pre: 1, con: 1 },
        currentPv: 20,
        maxPv: 20,
        currentSan: 12,
        maxSan: 12,
        currentPe: 2,
        maxPe: 2,
        sheetPictureURL: "assets/icon.svg"
      });
      state.characters["novo_agente"] = placeholder;
    }
  }

  function normalizeCharacterData(id, raw) {
    // Mescla com a estrutura oficial vazia do CrisEngine
    const base = window.CrisEngine ? window.CrisEngine.createEmptyCrisCharacter() : {};
    const c = Object.assign({}, base, raw);
    c.id = id;

    // Normalização de atributos
    c.attributes = c.attributes || {};
    if (raw.attributes) {
      c.attributes.dex = raw.attributes.dex ?? raw.attributes.AGI ?? 1;
      c.attributes.str = raw.attributes.str ?? raw.attributes.FOR ?? 1;
      c.attributes.int = raw.attributes.int ?? raw.attributes.INT ?? 1;
      c.attributes.pre = raw.attributes.pre ?? raw.attributes.PRE ?? 1;
      c.attributes.con = raw.attributes.con ?? raw.attributes.VIG ?? 1;
    } else {
      c.attributes = { dex: 1, str: 1, int: 1, pre: 1, con: 1 };
    }

    // Normalização de vitais
    c.currentPv = raw.currentPv ?? raw.hp ?? 20;
    c.maxPv = raw.maxPv ?? raw.max_hp ?? c.currentPv ?? 20;
    c.currentSan = raw.currentSan ?? raw.san ?? 20;
    c.maxSan = raw.maxSan ?? raw.max_san ?? c.currentSan ?? 20;
    c.currentPe = raw.currentPe ?? raw.pe ?? 10;
    c.maxPe = raw.maxPe ?? raw.max_pe ?? c.currentPe ?? 10;
    c.peTurn = raw.peTurn ?? raw.pe_per_turn ?? (parseInt(raw.nex, 10) / 10 || 3);

    // Retratos
    c.sheetPictureURL = raw.sheetPictureURL || raw.image || `assets/thumbnails/${id}.webp`;
    c.sheetPictureHurtURL = raw.sheetPictureHurtURL || c.sheetPictureURL;
    c.sheetPictureDyingURL = raw.sheetPictureDyingURL || c.sheetPictureURL;
    c.sheetPictureDisturbedURL = raw.sheetPictureDisturbedURL || c.sheetPictureURL;
    c.sheetPictureCrazyURL = raw.sheetPictureCrazyURL || c.sheetPictureURL;

    // Condições & Progressão
    c.deathMarks = Array.isArray(raw.deathMarks) ? raw.deathMarks : [false, false, false];
    c.madnessMarks = Array.isArray(raw.madnessMarks) ? raw.madnessMarks : [false, false, false];
    c.deathMode = Boolean(raw.deathMode);
    c.madnessMode = Boolean(raw.madnessMode);
    c.conditions = Array.isArray(raw.conditions) ? [...raw.conditions] : (Array.isArray(c.conditions) ? c.conditions : []);
    c.track = raw.track || raw.trackName || c.track || "";
    c.trackName = raw.trackName || raw.track || c.trackName || "";
    c.affinity = raw.affinity || c.affinity || "";
    if (raw.isPdOn !== undefined) c.isPdOn = Boolean(raw.isPdOn);
    if (raw.currentPd !== undefined) c.currentPd = raw.currentPd;
    if (raw.maxPd !== undefined) c.maxPd = raw.maxPd;
    if (raw.useExperienceLevel !== undefined) c.useExperienceLevel = Boolean(raw.useExperienceLevel);
    if (raw.experienceLevel !== undefined) c.experienceLevel = raw.experienceLevel;
    if (raw.exposureNex !== undefined) c.exposureNex = raw.exposureNex;

    // Listas
    c.attacks = Array.isArray(raw.attacks) ? raw.attacks : [];
    c.powers = Array.isArray(raw.powers) ? raw.powers : [];
    c.rituals = Array.isArray(raw.rituals) ? raw.rituals : [];
    c.inventory = Array.isArray(raw.inventory) ? raw.inventory : [];

    // Se tiver 'actions' em criaturas (monstros), converte para ataques
    if (Array.isArray(raw.actions) && c.attacks.length === 0) {
      c.attacks = raw.actions.map((act, idx) => ({
        id: `att_act_${idx}`,
        name: act.name || "Ataque Natural",
        skillUsed: "Luta",
        type: "Corpo a Corpo",
        damage: act.desc && act.desc.includes("d") ? (act.desc.match(/\d+d\d+(?:\+\d+)?/) || ["1d6"])[0] : "1d6",
        damageType: "Físico",
        criticalRange: 20,
        criticalMult: 2,
        range: "Corpo a corpo",
        description: act.desc || ""
      }));
    }

    // Perícias: garante que todas as 28 canônicas existam
    c.skills = ensureAllCanonicalSkills(raw.skills || []);

    // Categoria, props e metadados do Bestiário Canônico
    c.category = raw.category || c.category || "player";
    c.is_boss = Boolean(raw.is_boss || raw.category === "boss");
    c.prop_category = raw.prop_category || c.prop_category || "";
    c.subtype = raw.subtype || c.subtype || "";
    c.element = raw.element || c.element || "";
    c.vd = raw.vd ?? c.vd;
    c.threat = raw.threat || c.threat || "";
    c.size = raw.size || c.size || "";
    c.sizeMult = raw.sizeMult ?? c.sizeMult ?? 1;
    c.tokenSizePx = raw.tokenSizePx ?? c.tokenSizePx;
    c.sourceBook = raw.sourceBook || c.sourceBook || "ordem_1_3";
    c.threatGroup = raw.threatGroup || c.threatGroup || "";
    c.disturbingPresence = raw.disturbingPresence !== undefined ? raw.disturbingPresence : c.disturbingPresence;
    c.enigmaOfFear = raw.enigmaOfFear !== undefined ? raw.enigmaOfFear : c.enigmaOfFear;
    if (raw.enigmaConfig !== undefined) c.enigmaConfig = raw.enigmaConfig;
    if (raw.enigmaSolved !== undefined) c.enigmaSolved = Boolean(raw.enigmaSolved);
    if (raw.immunitiesText !== undefined) c.immunitiesText = raw.immunitiesText;
    if (raw.resistancesText !== undefined) c.resistancesText = raw.resistancesText;
    if (raw.vulnerabilitiesText !== undefined) c.vulnerabilitiesText = raw.vulnerabilitiesText;
    if (raw.defense !== undefined) c.defense = raw.defense;
    c.role = raw.role || c.role || "";
    c.details = raw.details || c.details || "";

    // Biografia segura (trata string direta de descrição em monstros/props)
    const rawBioDesc = typeof raw.description === "string" ? raw.description : "";
    const existingDesc = (c.description && typeof c.description === "object") ? c.description : {};
    c.description = {
      age: raw.age || existingDesc.age || "",
      gender: raw.gender || existingDesc.gender || "",
      height: raw.height || existingDesc.height || "",
      weight: raw.weight || existingDesc.weight || "",
      blood: raw.blood || existingDesc.blood || "",
      history: raw.backstory || raw.history || existingDesc.history || rawBioDesc || "",
      goal: raw.goal || existingDesc.goal || "",
      nightmare: raw.nightmare || existingDesc.nightmare || "",
      connections: raw.connections || existingDesc.connections || "",
      anotation: raw.anotation || existingDesc.anotation || ""
    };
    c.bioText = rawBioDesc || c.description.history;

    // Restaura customizações salvas no localStorage
    try {
      const saved = localStorage.getItem(`cris_char_${id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(c, parsed);
      }
    } catch (e) {
      // Ignora erro de storage
    }

    return c;
  }

  function ensureAllCanonicalSkills(existingSkills) {
    const canonicals = window.CrisEngine ? window.CrisEngine.SKILLS_DEFINITIONS : [];
    const resultMap = {};

    for (const s of existingSkills) {
      if (s && s.name) {
        resultMap[s.name.toLowerCase()] = s;
      }
    }

    return canonicals.map(canon => {
      const found = resultMap[canon.name.toLowerCase()];
      if (found) {
        return {
          name: canon.name,
          attribute: canon.attribute,
          trainingDegree: found.trainingDegree !== undefined ? String(found.trainingDegree) : (found.training || "0"),
          bonus: found.bonus || 0,
          otherBonus: found.otherBonus || 0,
          onlyTrained: Boolean(canon.onlyTrained),
          loadPenalty: Boolean(canon.loadPenalty),
          description: canon.description
        };
      }
      return {
        name: canon.name,
        attribute: canon.attribute,
        trainingDegree: "0",
        bonus: 0,
        otherBonus: 0,
        onlyTrained: Boolean(canon.onlyTrained),
        loadPenalty: Boolean(canon.loadPenalty),
        description: canon.description
      };
    });
  }

  function populateCharacterSelector() {
    const sel = document.getElementById("cris-char-selector");
    if (!sel) return;
    sel.innerHTML = "";

    if (state.activeRole !== "gm") {
      const c = state.characters[state.activeRole];
      if (c) {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${c.name || c.id} (Minha Ficha)`;
        opt.selected = true;
        sel.appendChild(opt);
      }
      sel.style.display = "none";
      return;
    }

    sel.style.display = "";
    for (const [id, c] of Object.entries(state.characters)) {
      const opt = document.createElement("option");
      opt.value = id;
      const cls = c.className ? ` (${c.className})` : "";
      opt.textContent = `${c.name || id}${cls}`;
      if (id === state.currentCharId) opt.selected = true;
      sel.appendChild(opt);
    }
  }

  // =========================================================================
  // 4. CARREGAMENTO E RENDERIZAÇÃO DO PERSONAGEM
  // =========================================================================
  function loadCharacter(charId) {
    if (!state.characters[charId]) return;
    state.currentCharId = charId;
    state.currentChar = state.characters[charId];

    if (window.ProgressionEngine && typeof window.ProgressionEngine.applyPassivePowerBonuses === "function") {
      window.ProgressionEngine.applyPassivePowerBonuses(state.currentChar);
    }

    renderHeader();
    updatePortraitState();
    renderAttributes();
    renderVitals();
    renderConditions();
    renderDefenses();
    renderSkillsTable();
    renderTabPane(state.activeTab);
  }

  let _serverSaveTimer = null;
  function saveCurrentCharacterLocal(immediateServerSync = false) {
    if (!state.currentChar || !state.currentCharId) return;
    try {
      localStorage.setItem(`cris_char_${state.currentCharId}`, JSON.stringify(state.currentChar));
    } catch (e) {
      console.warn("Falha ao salvar no localStorage:", e);
    }

    // Sincroniza também com ordo_user_characters (usado pelo Lobby)
    try {
      const rawList = localStorage.getItem("ordo_user_characters");
      if (rawList) {
        const list = JSON.parse(rawList);
        if (Array.isArray(list)) {
          const idx = list.findIndex(item => item && item.id === state.currentCharId);
          if (idx !== -1) {
            list[idx] = Object.assign({}, list[idx], state.currentChar, {
              image: state.currentChar.sheetPictureURL || state.currentChar.image
            });
            localStorage.setItem("ordo_user_characters", JSON.stringify(list));
          }
        }
      }
    } catch (e) {
      // Ignora erro de storage
    }

    const pushToServer = () => {
      fetch("/api/save_character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character: state.currentChar })
      }).catch(() => {});
    };

    if (immediateServerSync) {
      clearTimeout(_serverSaveTimer);
      pushToServer();
    } else {
      clearTimeout(_serverSaveTimer);
      _serverSaveTimer = setTimeout(pushToServer, 600);
    }

    broadcastCharUpdate();
  }

  function setSelectCaseInsensitive(id, val) {
    const sel = document.getElementById(id);
    if (!sel) return;
    const target = String(val || "").toLowerCase().trim();
    for (let i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value.toLowerCase() === target || sel.options[i].text.toLowerCase() === target) {
        sel.selectedIndex = i;
        return;
      }
    }
  }

  function getPatentLimits(patentStr) {
    if (!window.CrisEngine || !window.CrisEngine.PATENTS_LIMITS) {
      return { I: 3, II: 2, III: 1, IV: 0 };
    }
    const clean = String(patentStr || "").toLowerCase().trim();
    for (const [key, val] of Object.entries(window.CrisEngine.PATENTS_LIMITS)) {
      if (key.toLowerCase() === clean) {
        return val.itemsLimit;
      }
    }
    return { I: 3, II: 2, III: 1, IV: 0 };
  }

  // =========================================================================
  // 5. HEADER OPERACIONAL
  // =========================================================================
  function renderHeader() {
    const c = state.currentChar;
    if (!c) return;

    setVal("cris-header-name", c.name || "Sem Nome");
    const clsLbl = c.className || c.class || "";
    const trkLbl = c.trackName || c.track || "";
    setVal("cris-header-class", clsLbl ? `${clsLbl}${trkLbl ? " (" + trkLbl + ")" : ""}` : "");
    setVal("cris-header-origin", c.backgroundName || c.origin || "");
    setSelectCaseInsensitive("cris-header-nex", c.nex || "50%");
    setSelectCaseInsensitive("cris-header-patent", c.patent || "Agente especial");
    setVal("cris-header-prestige", c.prestigePoints ?? 50);

    const m = c.movement ?? 9;
    setVal("cris-speed-m", m);
    setVal("cris-speed-q", Math.round(m / 1.5));
  }

  // =========================================================================
  // 6. FOTO COM 5 ESTADOS REATIVOS
  // =========================================================================
  function updatePortraitState() {
    const c = state.currentChar;
    if (!c) return;

    const imgEl = document.getElementById("cris-portrait-img");
    const frameEl = document.getElementById("cris-portrait-frame");
    const badgeEl = document.getElementById("cris-reactive-badge");
    if (!imgEl || !frameEl || !badgeEl) return;

    const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(c) : (c.category === "enemy" || c.category === "boss" || Boolean(c.is_boss));
    const deathCount = (c.deathMarks || []).filter(Boolean).length;
    const isDead = deathCount >= 3 || Boolean(c.isDead);
    const curPv = Number(c.currentPv !== undefined ? c.currentPv : c.hp) || 0;
    const maxPv = Number(c.maxPv || c.max_hp) || 1;
    const isDying = isDead || Boolean(c.deathMode) || deathCount > 0 || curPv <= 0;

    const maxSanNum = Number(c.maxSan || c.max_san) || 0;
    const hasSanityPool = !isThreat && maxSanNum > 0;
    const madCount = (c.madnessMarks || []).filter(Boolean).length;
    const isInsane = hasSanityPool && (madCount >= 3 || Boolean(c.isInsane));
    const curSan = Number(c.currentSan !== undefined ? c.currentSan : c.san) || 0;
    const maxSan = maxSanNum || 1;
    const isCrazy = hasSanityPool && (isInsane || Boolean(c.madnessMode) || madCount > 0 || curSan <= 0);

    const fallbackThumb = isThreat ? "assets/thumbnails/elemento_medo.webp" : "assets/icon.svg";
    let activeUrl = c.sheetPictureURL || c.image || fallbackThumb;
    let stateClass = "state-normal";
    let badgeText = "NORMAL";
    let badgeClass = "badge-normal";

    if (isThreat) {
      if (curPv <= 0 || isDead) {
        activeUrl = c.sheetPictureDyingURL || activeUrl;
        stateClass = "state-dead";
        badgeText = "💀 DERROTADO";
        badgeClass = "badge-dead";
      } else if (curPv / maxPv <= 0.5) {
        activeUrl = c.sheetPictureHurtURL || activeUrl;
        stateClass = "state-hurt";
        badgeText = "MACHUCADO (<=50%)";
        badgeClass = "badge-hurt";
      }
    } else if (isDead) {
      activeUrl = c.sheetPictureDyingURL || activeUrl;
      stateClass = "state-dead";
      badgeText = "💀 MORTO";
      badgeClass = "badge-dead";
    } else if (isDying) {
      activeUrl = c.sheetPictureDyingURL || activeUrl;
      stateClass = "state-dying";
      badgeText = `⚠️ MORRENDO (${deathCount}/3)`;
      badgeClass = "badge-dying";
    } else if (isInsane) {
      activeUrl = c.sheetPictureCrazyURL || activeUrl;
      stateClass = "state-insane";
      badgeText = "🌀 INSANO (NPC)";
      badgeClass = "badge-insane";
    } else if (isCrazy) {
      activeUrl = c.sheetPictureCrazyURL || activeUrl;
      stateClass = "state-crazy";
      badgeText = `🌀 ENLOUQUECENDO (${madCount}/3)`;
      badgeClass = "badge-crazy";
    } else if (curPv / maxPv <= 0.5) {
      activeUrl = c.sheetPictureHurtURL || activeUrl;
      stateClass = "state-hurt";
      badgeText = "FERIDO (<=50%)";
      badgeClass = "badge-hurt";
    } else if (hasSanityPool && curSan / maxSan <= 0.5) {
      activeUrl = c.sheetPictureDisturbedURL || activeUrl;
      stateClass = "state-disturbed";
      badgeText = "PERTURBADO (<=50%)";
      badgeClass = "badge-disturbed";
    }

    imgEl.src = activeUrl;
    imgEl.onerror = () => { imgEl.src = fallbackThumb; };

    frameEl.className = `portrait-frame ${stateClass}`;
    badgeEl.className = `reactive-badge ${badgeClass}`;
    badgeEl.textContent = badgeText;
  }

  // =========================================================================
  // 7. ATRIBUTOS (SIGILO SVG & INPUTS RÁPIDOS)
  // =========================================================================
  function renderAttributes() {
    const c = state.currentChar;
    if (!c || !c.attributes) return;

    const attrs = {
      AGI: c.attributes.dex ?? 1,
      FOR: c.attributes.str ?? 1,
      INT: c.attributes.int ?? 1,
      PRE: c.attributes.pre ?? 1,
      VIG: c.attributes.con ?? 1
    };

    setText("sigil-agi-val", attrs.AGI);
    setText("sigil-for-val", attrs.FOR);
    setText("sigil-int-val", attrs.INT);
    setText("sigil-pre-val", attrs.PRE);
    setText("sigil-vig-val", attrs.VIG);

    setVal("in-attr-dex", attrs.AGI);
    setVal("in-attr-str", attrs.FOR);
    setVal("in-attr-int", attrs.INT);
    setVal("in-attr-pre", attrs.PRE);
    setVal("in-attr-con", attrs.VIG);
  }

  function handleRollAttribute(attrKeyAbbr) {
    const c = state.currentChar;
    if (!c || !window.CrisEngine) return;

    const key = ATTR_KEY_MAP[attrKeyAbbr] || "int";
    const val = parseInt(c.attributes[key], 10) || 0;
    const rollRes = window.CrisEngine.rollAttribute(val, 0, 20);

    const title = `${c.name} • Teste de ${attrKeyAbbr}`;
    showRollToast(title, "TESTE DE ATRIBUTO", rollRes);
    broadcastRoll(title, rollRes, "TESTE DE ATRIBUTO");
  }

  function changeAttribute(key, delta) {
    const c = state.currentChar;
    if (!c || !c.attributes) return;

    const cur = parseInt(c.attributes[key], 10) || 0;
    const next = Math.max(0, Math.min(10, cur + delta));
    c.attributes[key] = next;

    renderAttributes();
    renderDefenses();
    renderSkillsTable();
    renderTabPane("rituals");
    renderTabPane("inventory");
    saveCurrentCharacterLocal();
  }

  // =========================================================================
  // 8. VITAIS (PV, SAN, PE)
  // =========================================================================
  function renderVitals() {
    const c = state.currentChar;
    if (!c) return;

    const isSah = window.SahSubsystemsEngine ? window.SahSubsystemsEngine.isSahActive(c) : false;
    const usePd = Boolean(isSah && c.isPdOn);

    const sanNameEl = document.querySelector(".san-block .vital-name");
    const sanBarEl = document.getElementById("cris-san-bar");
    const peBlockEl = document.querySelector(".pe-block");
    if (sanNameEl) sanNameEl.textContent = usePd ? "DETERMINAÇÃO (PD)" : "SANIDADE";
    if (sanBarEl) sanBarEl.classList.toggle("pd-fill", usePd);
    if (peBlockEl) peBlockEl.style.display = usePd ? "none" : "";

    const pv = Math.max(0, parseInt(c.currentPv, 10) || 0);
    const maxPv = Math.max(1, parseInt(c.maxPv, 10) || 1);
    setVal("cris-pv-current", pv);
    setVal("cris-pv-max", maxPv);
    const pctPv = Math.min(100, Math.round((pv / maxPv) * 100));
    setStyleWidth("cris-pv-bar", `${pctPv}%`);
    setText("cris-pv-percent", `${pctPv}%`);

    if (usePd) {
      const maxPd = Math.max(1, parseInt(c.maxPd || (window.SahSubsystemsEngine ? window.SahSubsystemsEngine.calcMaxPd(c) : 8), 10) || 8);
      c.maxPd = maxPd;
      const curPd = Math.max(0, parseInt(c.currentPd ?? c.pd ?? maxPd, 10) || 0);
      c.currentPd = curPd;
      c.pd = curPd;
      setVal("cris-san-current", curPd);
      setVal("cris-san-max", maxPd);
      const pctPd = Math.min(100, Math.round((curPd / maxPd) * 100));
      setStyleWidth("cris-san-bar", `${pctPd}%`);
      setText("cris-san-percent", `${pctPd}%`);
    } else {
      const san = Math.max(0, parseInt(c.currentSan, 10) || 0);
      const maxSan = Math.max(1, parseInt(c.maxSan, 10) || 1);
      const pe = Math.max(0, parseInt(c.currentPe, 10) || 0);
      const maxPe = Math.max(1, parseInt(c.maxPe, 10) || 1);

      setVal("cris-san-current", san);
      setVal("cris-san-max", maxSan);
      setVal("cris-pe-current", pe);
      setVal("cris-pe-max", maxPe);
      setVal("cris-pe-turn", c.peTurn ?? 5);

      const pctSan = Math.min(100, Math.round((san / maxSan) * 100));
      const pctPe = Math.min(100, Math.round((pe / maxPe) * 100));

      setStyleWidth("cris-san-bar", `${pctSan}%`);
      setText("cris-san-percent", `${pctSan}%`);

      setStyleWidth("cris-pe-bar", `${pctPe}%`);
      setText("cris-pe-percent", `${pctPe}%`);
    }

    const sahToolbarEl = document.getElementById("cris-sah-sheet-toolbar");
    if (sahToolbarEl && window.SahSubsystemsEngine && typeof window.SahSubsystemsEngine.renderSheetHorrorToolbar === "function") {
      window.SahSubsystemsEngine.renderSheetHorrorToolbar(c, sahToolbarEl, (updated) => {
        saveCurrentCharacterLocal();
        loadCharacter(updated.id);
      });
    }
  }

  function changeVital(vitalKey, delta) {
    const c = state.currentChar;
    if (!c) return;
    const isSah = window.SahSubsystemsEngine ? window.SahSubsystemsEngine.isSahActive(c) : false;
    const usePd = Boolean(isSah && c.isPdOn);

    if (vitalKey === "pv") {
      const max = parseInt(c.maxPv, 10) || 1;
      c.currentPv = Math.max(0, Math.min(max + 50, (parseInt(c.currentPv, 10) || 0) + delta));
    } else if (usePd && (vitalKey === "san" || vitalKey === "pe" || vitalKey === "pd")) {
      const max = parseInt(c.maxPd || 8, 10) || 8;
      c.currentPd = Math.max(0, Math.min(max + 50, (parseInt(c.currentPd ?? c.pd ?? max, 10) || 0) + delta));
      c.pd = c.currentPd;
    } else if (vitalKey === "san") {
      const max = parseInt(c.maxSan, 10) || 1;
      c.currentSan = Math.max(0, Math.min(max + 50, (parseInt(c.currentSan, 10) || 0) + delta));
    } else if (vitalKey === "pe") {
      const max = parseInt(c.maxPe, 10) || 1;
      c.currentPe = Math.max(0, Math.min(max + 50, (parseInt(c.currentPe, 10) || 0) + delta));
    }

    renderVitals();
    updatePortraitState();
    broadcastVitalsUpdate();
    saveCurrentCharacterLocal();
  }

  // =========================================================================
  // 9. CONDIÇÕES (MARCAS DE MORTE & LOUCURA)
  // =========================================================================
  function renderConditions() {
    const c = state.currentChar;
    if (!c) return;

    setCheck("cris-death-mode-toggle", Boolean(c.deathMode));
    setCheck("cris-madness-mode-toggle", Boolean(c.madnessMode));

    c.deathMarks = c.deathMarks || [false, false, false];
    c.madnessMarks = c.madnessMarks || [false, false, false];

    for (let i = 0; i < 3; i++) {
      setCheck(`cris-death-mark-${i}`, Boolean(c.deathMarks[i]));
      setCheck(`cris-madness-mark-${i}`, Boolean(c.madnessMarks[i]));
    }
  }

  // =========================================================================
  // 10. DEFESAS (DEFESA, BLOQUEIO, ESQUIVA)
  // =========================================================================
  function renderDefenses() {
    const c = state.currentChar;
    if (!c) return;

    const agi = parseInt(c.attributes ? c.attributes.dex : 1, 10) || 1;

    // Calcula bônus de equipamentos equipados
    let equipDef = 0;
    let equipBlock = 0;
    if (Array.isArray(c.inventory)) {
      for (const item of c.inventory) {
        if (item.equipped) {
          if (item.defenseBonus || item.defBonus) {
            equipDef += parseInt(item.defenseBonus || item.defBonus, 10) || 0;
          }
          if (item.blockBonus) {
            equipBlock += parseInt(item.blockBonus, 10) || 0;
          }
        }
      }
    }

    const otherBonus = parseInt(document.getElementById("cris-def-other-bonus")?.value, 10) || 0;

    // Busca bônus de perícias para bloqueio e esquiva
    const fortSkill = (c.skills || []).find(s => s.name === "Fortitude");
    const reflSkill = (c.skills || []).find(s => s.name === "Reflexos");
    const fortBonus = fortSkill ? calcSkillTotalBonus(fortSkill) : 0;
    const reflBonus = reflSkill ? calcSkillTotalBonus(reflSkill) : 0;

    const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(c) : (c.category === "enemy" || c.category === "boss" || Boolean(c.is_boss));
    if (!isThreat && window.ProgressionEngine && typeof window.ProgressionEngine.applyPassivePowerBonuses === "function") {
      window.ProgressionEngine.applyPassivePowerBonuses(c);
    }
    const powerDefBonus = !isThreat ? (Number(c._powerBonusDefense) || 0) : 0;
    const tempDefBonus = !isThreat ? (Number(c._tempDefenseBonus) || 0) : 0;
    const hasCascaGrossa = !isThreat && Array.isArray(c.powers) && c.powers.some(p => String(p?.name || "").toLowerCase().includes("casca grossa"));
    const vigVal = parseInt(c.attributes?.con ?? c.attributes?.VIG ?? 0, 10) || 0;
    const cascaBlockBonus = hasCascaGrossa ? Math.max(0, vigVal) : 0;

    const condMods = (window.TokenConditionsModule && typeof window.TokenConditionsModule.getModifiersForCharacter === "function")
      ? window.TokenConditionsModule.getModifiersForCharacter(c)
      : { defenseMod: 0, defenseSource: "", autoFailReflexos: false };
    const condDefMod = Number(condMods.defenseMod) || 0;

    if (isThreat) {
      const fixedDef = Math.max(0, (Number(c.defense) || (10 + agi)) + otherBonus + condDefMod);
      setText("cris-def-val", fixedDef);
      setText("cris-def-calc", `Defesa Canônica (${c.threat || "Ameaça"})${otherBonus ? " + Outros " + otherBonus : ""}${condDefMod ? " " + condDefMod + " (" + condMods.defenseSource + ")" : ""}`);
      setText("cris-block-val", fortBonus);
      setText("cris-dodge-val", condMods.autoFailReflexos ? fixedDef : (fixedDef + reflBonus));
    } else {
      const totalOtherDef = otherBonus + powerDefBonus + tempDefBonus + condDefMod;
      let defRes = { defense: 10 + agi + equipDef + totalOtherDef, block: fortBonus, evade: 10 + agi + equipDef + totalOtherDef + reflBonus };
      if (window.CrisEngine) {
        defRes = window.CrisEngine.calcDefenses(agi, equipDef, totalOtherDef, fortBonus, reflBonus);
      }

      const finalDef = Math.max(0, defRes.defense);
      const calcParts = [`= 10 + AGI ${agi} + Equip ${equipDef}`];
      if (otherBonus) calcParts.push(`+ Outros ${otherBonus}`);
      if (powerDefBonus) calcParts.push(`+ Poderes ${powerDefBonus}`);
      if (tempDefBonus) calcParts.push(`+ Temp ${tempDefBonus}`);
      if (condDefMod) calcParts.push(`${condDefMod} (${condMods.defenseSource})`);
      setText("cris-def-val", finalDef);
      setText("cris-def-calc", calcParts.join(" "));
      setText("cris-block-val", (defRes.block ?? fortBonus) + cascaBlockBonus);
      setText("cris-dodge-val", condMods.autoFailReflexos ? finalDef : (defRes.evade ?? (finalDef + reflBonus)));
    }

    const condStripEl = document.getElementById("cris-sheet-conditions-strip");
    if (condStripEl && window.TokenConditionsModule && typeof window.TokenConditionsModule.renderSheetConditionsStrip === "function") {
      window.TokenConditionsModule.renderSheetConditionsStrip(c, condStripEl, () => {
        saveCurrentCharacterLocal();
        loadCharacter(c.id);
      });
    }

    const enigmaSheetEl = document.getElementById("cris-sheet-enigma-widget");
    if (enigmaSheetEl && window.BestiaryEngine) {
      window.BestiaryEngine.renderEnigmaWidget(c, enigmaSheetEl, {
        isGM: state.activeRole === "gm",
        onUpdate: (updatedChar) => {
          syncEntityEnigmaFromCris(updatedChar);
          loadCharacter(updatedChar.id);
        }
      });
    }
  }

  function syncEntityEnigmaFromCris(entity) {
    if (!entity) return;
    try {
      localStorage.setItem(`cris_char_${entity.id}`, JSON.stringify(entity));
    } catch (_) {}
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "CRIS_UPDATE_CHAR",
        characterId: entity.id,
        character: entity,
        timestamp: Date.now()
      });
    }
    updateFolderBadges();
  }

  // =========================================================================
  // 11. TABELA COMPLETA DAS 28 PERÍCIAS
  // =========================================================================
  function calcSkillTotalBonus(skill) {
    const c = state.currentChar;
    if (!skill) return 0;

    const degreeVal = parseInt(skill.trainingDegree, 10) || 0;
    const otherVal = parseInt(skill.otherBonus, 10) || 0;
    let total = degreeVal + otherVal;

    // Aplica penalidade de carga (-5) se sobrecarregado
    if (skill.loadPenalty && c && isOverloaded(c)) {
      total -= 5;
    }
    return total;
  }

  function isOverloaded(c) {
    if (!c) return false;
    const currentLoad = (c.inventory || []).reduce((acc, it) => acc + (parseInt(it.slots, 10) || 0), 0);
    const forca = c.attributes ? c.attributes.str : 1;
    const hasMochila = (c.inventory || []).some(it => it.equipped && it.type === "Mochila");
    const maxLoad = window.CrisEngine ? window.CrisEngine.calcMaxLoad(forca, hasMochila) : Math.max(2, forca * 5);
    return currentLoad > maxLoad;
  }

  function renderSkillsTable() {
    const c = state.currentChar;
    const tbody = document.getElementById("cris-skills-tbody");
    if (!c || !tbody) return;

    tbody.innerHTML = "";
    const filter = (state.skillsFilter || "").toLowerCase().trim();

    const skills = c.skills || [];
    const condMods = (window.TokenConditionsModule && typeof window.TokenConditionsModule.getModifiersForCharacter === "function")
      ? window.TokenConditionsModule.getModifiersForCharacter(c)
      : null;
    let visibleCount = 0;

    skills.forEach((skill, index) => {
      if (filter && !skill.name.toLowerCase().includes(filter)) return;
      visibleCount++;

      const tr = document.createElement("tr");

      // Rolar
      const tdRoll = document.createElement("td");
      tdRoll.className = "th-roll";
      const btnRoll = document.createElement("button");
      btnRoll.className = "btn-roll-skill";
      btnRoll.title = `Rolar ${skill.name} (${skill.attribute})`;
      btnRoll.innerHTML = "🎲";
      btnRoll.addEventListener("click", () => handleRollSkill(skill));
      tdRoll.appendChild(btnRoll);
      tr.appendChild(tdRoll);

      // Nome com Badge de Penalidade de Carga se aplicável
      const tdName = document.createElement("td");
      tdName.className = "th-name";
      const nameWrap = document.createElement("div");
      nameWrap.className = "skill-name-wrap";

      const btnName = document.createElement("button");
      btnName.className = "skill-name-btn";
      btnName.textContent = skill.name;
      btnName.title = "Clique para ver as regras canônicas desta perícia";
      btnName.addEventListener("click", () => openSkillRulesModal(skill));
      nameWrap.appendChild(btnName);

      if (skill.loadPenalty && isOverloaded(c)) {
        const badge = document.createElement("span");
        badge.className = "skill-load-badge";
        badge.title = "Penalidade por excesso de carga ativada (-5)";
        badge.textContent = "-5 Carga";
        nameWrap.appendChild(badge);
      }
      if (condMods && typeof condMods.getSkillDiceMod === "function") {
        const cMod = condMods.getSkillDiceMod(skill.name, skill.attribute);
        if (cMod.autoFail) {
          const badge = document.createElement("span");
          badge.className = "skill-load-badge";
          badge.style.background = "rgba(239,68,68,0.22)";
          badge.style.color = "#fca5a5";
          badge.title = (cMod.reasons || []).join(" • ");
          badge.textContent = "Falha Auto";
          nameWrap.appendChild(badge);
        } else if (cMod.diceMod < 0) {
          const badge = document.createElement("span");
          badge.className = "skill-load-badge";
          badge.style.background = "rgba(239,68,68,0.18)";
          badge.style.color = "#fca5a5";
          badge.title = (cMod.reasons || []).join(" • ");
          badge.textContent = `${cMod.diceMod}d20`;
          nameWrap.appendChild(badge);
        }
      }
      tdName.appendChild(nameWrap);
      tr.appendChild(tdName);

      // Atributo
      const tdAttr = document.createElement("td");
      tdAttr.className = "th-attr";
      const pill = document.createElement("span");
      pill.className = "attr-pill";
      pill.textContent = skill.attribute;
      tdAttr.appendChild(pill);
      tr.appendChild(tdAttr);

      // Grau de Treinamento
      const tdTrain = document.createElement("td");
      tdTrain.className = "th-training";
      const selTrain = document.createElement("select");
      selTrain.className = "skill-train-select";
      const opts = [
        { val: "0", label: "Destreinado (+0)" },
        { val: "5", label: "Treinado (+5)" },
        { val: "10", label: "Veterano (+10)" },
        { val: "15", label: "Expert (+15)" }
      ];
      const degStr = String(skill.trainingDegree ?? "0");
      if (!opts.some(o => o.val === degStr)) {
        opts.push({ val: degStr, label: `Bestiário (+${degStr})` });
      }
      opts.forEach(o => {
        const opt = document.createElement("option");
        opt.value = o.val;
        opt.textContent = o.label;
        if (String(skill.trainingDegree) === o.val) opt.selected = true;
        selTrain.appendChild(opt);
      });
      selTrain.addEventListener("change", (e) => {
        skill.trainingDegree = e.target.value;
        skill.bonus = parseInt(e.target.value, 10) || 0;
        renderSkillsTable();
        renderDefenses();
        saveCurrentCharacterLocal();
      });
      tdTrain.appendChild(selTrain);
      tr.appendChild(tdTrain);

      // Bônus Outros
      const tdOther = document.createElement("td");
      tdOther.className = "th-other";
      const inOther = document.createElement("input");
      inOther.type = "number";
      inOther.className = "skill-other-in";
      inOther.value = skill.otherBonus || 0;
      inOther.addEventListener("change", (e) => {
        skill.otherBonus = parseInt(e.target.value, 10) || 0;
        renderSkillsTable();
        renderDefenses();
        saveCurrentCharacterLocal();
      });
      tdOther.appendChild(inOther);
      tr.appendChild(tdOther);

      // Total
      const tdTotal = document.createElement("td");
      tdTotal.className = "th-total";
      const totalVal = calcSkillTotalBonus(skill);
      const totalBadge = document.createElement("span");
      let rankClass = "";
      if (String(skill.trainingDegree) === "5") rankClass = "trained";
      if (String(skill.trainingDegree) === "10") rankClass = "veteran";
      if (String(skill.trainingDegree) === "15") rankClass = "expert";
      totalBadge.className = `skill-total-badge ${rankClass}`;
      totalBadge.textContent = totalVal >= 0 ? `+${totalVal}` : totalVal;
      tdTotal.appendChild(totalBadge);
      tr.appendChild(tdTotal);

      tbody.appendChild(tr);
    });

    setText("cris-skills-count", `${visibleCount} Perícia${visibleCount !== 1 ? "s" : ""}`);

    // Banner de buffs armados para a próxima perícia (Perito, Eclético, Empenho, etc.)
    const tableWrap = tbody.closest(".skills-table-wrap") || tbody.parentElement?.parentElement;
    if (tableWrap) {
      let existingBanner = document.getElementById("cris-armed-skill-banner");
      const ps = c._pendingSkillBuffs;
      if (ps && ((ps.skillBonus || 0) !== 0 || (ps.skillDice || 0) !== 0 || (ps.bonusDiceFormulas && ps.bonusDiceFormulas.length > 0) || ps.allowUntrained || ps.overrideAttr)) {
        if (!existingBanner) {
          existingBanner = document.createElement("div");
          existingBanner.id = "cris-armed-skill-banner";
          tableWrap.parentElement?.insertBefore(existingBanner, tableWrap);
        }
        existingBanner.style.cssText = "background:rgba(0,218,243,0.1);border:1px solid rgba(0,218,243,0.38);border-radius:8px;padding:7px 10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;color:#8aefff;";
        const tags = (ps.labels && ps.labels.length > 0) ? ps.labels.join(" • ") : "Buff ativo";
        existingBanner.innerHTML = `
          <span>⚡ <strong>Próxima Perícia:</strong> ${escapeHtml(tags)}</span>
          <button type="button" id="btn-clear-armed-skill-buffs" class="btn-cris-secondary" style="font-size:10.5px;padding:2px 8px;">Limpar</button>
        `;
        existingBanner.querySelector("#btn-clear-armed-skill-buffs")?.addEventListener("click", () => {
          delete c._pendingSkillBuffs;
          renderSkillsTable();
        });
      } else if (existingBanner) {
        existingBanner.remove();
      }
    }
  }

  function handleRollSkill(skill) {
    const c = state.currentChar;
    if (!c || !window.CrisEngine) return;

    try {
      const hadSkillBuffs = Boolean(c._pendingSkillBuffs);
      const rollRes = window.CrisEngine.rollSkill(c, skill.name, 0);
      const title = `${c.name} • ${skill.name}`;
      const buffLabels = [
        ...(rollRes.appliedBuffs || []),
        ...(rollRes.passiveBuffs || [])
      ];
      const tag = buffLabels.length > 0
        ? `PERÍCIA (${skill.attribute}) • ${buffLabels.join(" + ")}`
        : `PERÍCIA (${skill.attribute})`;

      if (hadSkillBuffs) {
        delete c._pendingSkillBuffs;
        renderSkillsTable();
      }

      showRollToast(title, tag, rollRes);
      broadcastRoll(title, rollRes, tag);
    } catch (e) {
      console.error("Erro ao rolar perícia:", e);
    }
  }

  // =========================================================================
  // 12. ABAS DE AÇÃO (ATAQUES, HABILIDADES, RITUAIS, INVENTÁRIO, BIOGRAFIA)
  // =========================================================================
  function renderTabPane(tabKey) {
    state.activeTab = tabKey;

    // Atualiza botões
    document.querySelectorAll(".cris-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabKey);
    });

    // Atualiza panes
    document.querySelectorAll(".cris-tab-pane").forEach(pane => {
      pane.classList.toggle("active", pane.id === `pane-${tabKey}`);
    });

    switch (tabKey) {
      case "attacks": renderAttacksPane(); break;
      case "abilities": renderAbilitiesPane(); break;
      case "rituals": renderRitualsPane(); break;
      case "inventory": renderInventoryPane(); break;
      case "biography": renderBiographyPane(); break;
    }
  }

  /* ABA ATAQUES */
  function renderAttacksPane() {
    const c = state.currentChar;
    const list = document.getElementById("cris-attacks-list");
    if (!c || !list) return;

    list.innerHTML = "";

    // Banner de buffs armados para o próximo ataque (Ataque Especial, Mão Pesada, etc.)
    const pb = c._pendingAttackBuffs;
    if (pb && ((pb.attackBonus || 0) !== 0 || (pb.damageBonus || 0) !== 0 || (pb.meleeDamageBonus || 0) !== 0)) {
      const banner = document.createElement("div");
      banner.id = "cris-armed-buffs-banner";
      banner.style.cssText = "background:rgba(236,194,70,0.12);border:1px solid rgba(236,194,70,0.45);border-radius:8px;padding:8px 12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:#f6df90;";
      const tags = (pb.labels && pb.labels.length > 0) ? pb.labels.join(" • ") : "Buff ativo";
      banner.innerHTML = `
        <span>⚡ <strong>Próximo Ataque:</strong> ${escapeHtml(tags)}</span>
        <button type="button" id="btn-clear-armed-buffs" class="btn-cris-secondary" style="font-size:11px;padding:3px 8px;">Limpar</button>
      `;
      banner.querySelector("#btn-clear-armed-buffs")?.addEventListener("click", () => {
        delete c._pendingAttackBuffs;
        renderAttacksPane();
      });
      list.appendChild(banner);
    }

    const attacks = c.attacks || [];

    if (attacks.length === 0) {
      list.innerHTML = '<div class="card-subtitle" style="text-align:center;padding:1.5rem;">Nenhum ataque cadastrado. Clique em "+ Novo Ataque" para adicionar.</div>';
      return;
    }

    attacks.forEach((att, idx) => {
      const card = document.createElement("div");
      card.className = "attack-card";

      const linkedItem = (c.inventory || []).find(it => it && ((att.itemId && it.id === att.itemId) || (att.name && it.name === att.name)));
      const isLancinante = Boolean(
        att.lancinante ||
        (Array.isArray(att.curses) && att.curses.includes("lancinante")) ||
        (linkedItem && (linkedItem.lancinante || (Array.isArray(linkedItem.curses) && linkedItem.curses.includes("lancinante")) || (Array.isArray(linkedItem.mods) && linkedItem.mods.some(m => String(m?.name || m || "").toLowerCase() === "lancinante"))))
      );
      const dmgTypeLabel = isLancinante
        ? `${escapeHtml(att.damageType || "Físico")} <span style="color:#ff6b7b;">(+1d8 Sangue, multiplica no crítico)</span>`
        : escapeHtml(att.damageType || "");

      card.innerHTML = `
        <div class="att-head">
          <div class="att-name-group">
            <h5 class="att-title">${escapeHtml(att.name)}</h5>
            <span class="att-meta">${escapeHtml(att.skillUsed || "Pontaria")} • ${escapeHtml(att.type || "Ataque")}</span>
          </div>
          <div class="att-actions">
            <button class="btn-roll-attack" data-att-idx="${idx}">⚔ ROLAR</button>
            <button class="btn-card-icon btn-card-edit" data-edit-att="${idx}" title="Editar Ataque">✏</button>
            <button class="btn-card-icon btn-card-del" data-del-att="${idx}" title="Remover Ataque">🗑</button>
          </div>
        </div>
        <div class="att-stats-bar">
          <span class="att-stat-item">Dano: <strong>${escapeHtml(att.damage || "1d6")}</strong> ${dmgTypeLabel}</span>
          <span class="att-stat-item">Crítico: <strong>${att.criticalRange || 20}/x${att.criticalMult || 2}</strong></span>
          <span class="att-stat-item">Alcance: <strong>${escapeHtml(att.range || "Corpo a corpo")}</strong></span>
        </div>
        ${att.description ? `<p class="att-desc-text">${escapeHtml(att.description)}</p>` : ""}
      `;

      card.querySelector(".btn-roll-attack").addEventListener("click", () => handleExecuteAttack(att));
      card.querySelector(".btn-card-edit").addEventListener("click", () => openAttackModal(att, idx));
      card.querySelector(".btn-card-del").addEventListener("click", () => deleteAttack(idx));

      list.appendChild(card);
    });
  }

  function handleExecuteAttack(attack) {
    const c = state.currentChar;
    if (!c || !window.CrisEngine) return;

    try {
      const hadBuffs = Boolean(c._pendingAttackBuffs);
      const execRes = window.CrisEngine.executeAttack(c, attack);
      const title = `${c.name} • ${attack.name}`;
      const buffNote = (execRes.appliedBuffs && execRes.appliedBuffs.length > 0)
        ? `ATAQUE & DANO (${execRes.appliedBuffs.join(" + ")})`
        : "ATAQUE & DANO";

      if (hadBuffs) {
        delete c._pendingAttackBuffs;
        renderAttacksPane();
      }

      if (execRes.attackRoll && Array.isArray(execRes.attackBreakdown)) {
        execRes.attackRoll.breakdown = execRes.attackBreakdown;
      }
      if (execRes.damageRoll && Array.isArray(execRes.damageBreakdown)) {
        execRes.damageRoll.breakdown = execRes.damageBreakdown;
      }

      showRollToast(title, buffNote, execRes.attackRoll, execRes.damageRoll, attack);
      broadcastRoll(title, execRes.attackRoll, buffNote, { damage: execRes.damageRoll, attack });
    } catch (e) {
      console.error("Erro ao executar ataque:", e);
    }
  }

  function deleteAttack(idx) {
    if (!state.currentChar || !confirm("Deseja realmente remover este ataque?")) return;
    state.currentChar.attacks.splice(idx, 1);
    renderAttacksPane();
    saveCurrentCharacterLocal();
  }

  /* ABA HABILIDADES */
  function renderAbilitiesPane() {
    const c = state.currentChar;
    const list = document.getElementById("cris-abilities-list");
    if (!c || !list) return;

    list.innerHTML = "";
    const powers = c.powers || [];

    if (powers.length === 0) {
      list.innerHTML = '<div class="card-subtitle" style="text-align:center;padding:1.5rem;">Nenhuma habilidade cadastrada. Clique em "+ Novo Poder" para adicionar.</div>';
      return;
    }

    powers.forEach((pow, idx) => {
      const card = document.createElement("div");
      card.className = `ability-card${pow.disabledByEnigma ? " is-enigma-disabled" : ""}`;

      card.innerHTML = `
        <div class="ability-head">
          <h5 class="ability-title">${escapeHtml(pow.name)}</h5>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <span class="ability-cost-badge">${escapeHtml(pow.cost || "Passiva")}</span>
            <button class="btn-activate-power" data-pow-idx="${idx}">${pow.disabledByEnigma ? "🚫 Selada" : "⚡ Ativar"}</button>
            <button class="btn-card-icon btn-card-edit" data-edit-pow="${idx}">✏</button>
            <button class="btn-card-icon btn-card-del" data-del-pow="${idx}">🗑</button>
          </div>
        </div>
        <p class="ability-desc">${escapeHtml(pow.description || "")}</p>
      `;

      card.querySelector(".btn-activate-power").addEventListener("click", () => handleActivatePower(pow));
      card.querySelector(".btn-card-edit").addEventListener("click", () => openAbilityModal(pow, idx));
      card.querySelector(".btn-card-del").addEventListener("click", () => deleteAbility(idx));

      list.appendChild(card);
    });
  }

  function appendBattleLogToStorage(entry) {
    try {
      const stored = JSON.parse(localStorage.getItem('cris_battle_log') || '[]');
      stored.push(entry);
      if (stored.length > 100) stored.shift();
      localStorage.setItem('cris_battle_log', JSON.stringify(stored));
    } catch (e) {}
  }

  function handleActivatePower(power) {
    const c = state.currentChar;
    if (!c) return;
    if (power && power.disabledByEnigma) {
      alert(`A habilidade "${power.name.replace(/^🚫\s*/, "")}" está desativada porque o Enigma de Medo foi resolvido!`);
      return;
    }

    const condMods = (window.TokenConditionsModule && typeof window.TokenConditionsModule.getModifiersForCharacter === "function")
      ? window.TokenConditionsModule.getModifiersForCharacter(c)
      : { extraPeCost: 0 };

    let peCost = 0;
    let toastSub = "";

    if (window.PowerAutomations && typeof window.PowerAutomations.activatePower === "function") {
      const outcome = window.PowerAutomations.activatePower(c, power, condMods, {
        alertFn: (m) => alert(m),
        renderVitals,
        renderDefenses,
        renderAttacks: renderAttacksPane,
        renderSkills: renderSkillsTable,
        broadcastVitals: broadcastVitalsUpdate,
        saveChar: saveCurrentCharacterLocal,
        showToast: (t, s) => showSimpleToast(t, s)
      });
      if (!outcome || !outcome.handled) return;
      if (outcome.modalOpened) return;
      peCost = outcome.spentPe || 0;
      toastSub = outcome.toastSub || "";
    }

    const title = `⚡ ${c.name} ativou ${power.name}`;
    const costLabel = peCost > 0 ? `-${peCost} PE` : (power.cost || "Ativado");
    const descText = power.description || power.desc || "";
    const finalSub = toastSub || (peCost > 0 ? `Gastou ${peCost} PE` : "Poder Ativado");
    showSimpleToast(title, finalSub);

    const rollRes = {
      author: c.name,
      title: `⚡ ${c.name} • ${power.name}`,
      total: costLabel,
      dice: [],
      naturalDie: 0,
      isCritical: false,
      isFumble: false,
      bonus: 0,
      skipBattleLog: true
    };

    broadcastRoll(title, rollRes, "HABILIDADE ATIVADA");

    const logEntry = {
      author: c.name,
      typeKey: "roll-power",
      title: title,
      body: `Efeito: <strong>${escapeHtml(finalSub)}</strong><br><em>${escapeHtml(descText)}</em>`,
      total: costLabel,
      isCrit: false,
      timeStr: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      timestamp: Date.now()
    };

    appendBattleLogToStorage(logEntry);

    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "BATTLE_LOG_ENTRY",
        ...logEntry
      });
    }
  }

  function deleteAbility(idx) {
    if (!state.currentChar || !confirm("Deseja remover esta habilidade?")) return;
    state.currentChar.powers.splice(idx, 1);
    renderAbilitiesPane();
    saveCurrentCharacterLocal();
  }

  /* ABA RITUAIS */
  function renderRitualsPane() {
    const c = state.currentChar;
    const list = document.getElementById("cris-rituals-list");
    if (!c || !list) return;

    if (window.RitualsEngine && typeof window.RitualsEngine.renderRitualsList === 'function') {
      return window.RitualsEngine.renderRitualsList(c, list);
    }

    const peTurn = parseInt(c.peTurn, 10) || 5;
    const pre = parseInt(c.attributes ? c.attributes.pre : 1, 10) || 1;
    const dt = window.CrisEngine ? window.CrisEngine.calcRitualsDc(peTurn, pre, 0) : (10 + peTurn + pre);

    setText("cris-rituals-dt-val", dt);
    setText("cris-rituals-dt-calc", `(10 + PE/Turno ${peTurn} + PRE ${pre})`);

    list.innerHTML = "";
    const rituals = c.rituals || [];

    if (rituals.length === 0) {
      list.innerHTML = '<div class="card-subtitle" style="text-align:center;padding:1.5rem;">Nenhum ritual cadastrado. Clique em "+ Novo Ritual" para adicionar.</div>';
      return;
    }

    rituals.forEach((rit, idx) => {
      const card = document.createElement("div");
      const elemLower = (rit.element || "conhecimento").toLowerCase();
      card.className = `ritual-card elem-${elemLower}`;

      card.innerHTML = `
        <div class="ritual-head">
          <div class="ritual-title-group">
            <h5 class="ritual-title">${escapeHtml(rit.name)}</h5>
            <span class="elem-tag tag-${elemLower}">${escapeHtml(rit.element || "Conhecimento")} • ${escapeHtml(rit.circle || "1º")}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button class="btn-cast-ritual" data-rit-idx="${idx}">👁️ Conjurar</button>
            <button class="btn-card-icon btn-card-edit" data-edit-rit="${idx}">✏</button>
            <button class="btn-card-icon btn-card-del" data-del-rit="${idx}">🗑</button>
          </div>
        </div>
        <div class="ritual-meta-grid">
          <div>Execução: <strong>${escapeHtml(rit.execution || "Padrão")}</strong></div>
          <div>Alcance: <strong>${escapeHtml(rit.range || "Curto")}</strong></div>
          <div>Duração: <strong>${escapeHtml(rit.duration || "Instantânea")}</strong></div>
          <div>Custo: <strong>${escapeHtml(rit.cost || "1 PE")}</strong></div>
        </div>
        <p class="ability-desc">${escapeHtml(rit.description || "")}</p>
      `;

      card.querySelector(".btn-cast-ritual").addEventListener("click", () => handleCastRitual(rit));
      card.querySelector(".btn-card-edit").addEventListener("click", () => openRitualModal(rit, idx));
      card.querySelector(".btn-card-del").addEventListener("click", () => deleteRitual(idx));

      list.appendChild(card);
    });
  }

  function handleCastRitual(ritual, version = null) {
    const c = state.currentChar;
    if (!c) return;

    if (window.RitualsEngine && typeof window.RitualsEngine.castRitual === 'function') {
      return window.RitualsEngine.castRitual(c, ritual, version || 'padrao');
    }

    const costMatch = String(ritual.cost || "").match(/(\d+)\s*PE/i);
    const peCost = costMatch ? parseInt(costMatch[1], 10) : 1;

    if (c.currentPe < peCost) {
      alert(`PE insuficiente para conjurar! ${c.name} tem ${c.currentPe} PE, custo: ${peCost} PE.`);
      return;
    }

    c.currentPe -= peCost;
    renderVitals();
    broadcastVitalsUpdate();
    saveCurrentCharacterLocal();

    const peTurn = parseInt(c.peTurn, 10) || 5;
    const pre = parseInt(c.attributes ? c.attributes.pre : 1, 10) || 1;
    const dt = window.CrisEngine ? window.CrisEngine.calcRitualsDc(peTurn, pre, 0) : (c.ritualsDt || c.rituals_dt || (10 + peTurn + pre));

    const title = `🔮 ${c.name} conjurou ${ritual.name}`;
    showSimpleToast(title, `Elemento ${ritual.element} • -${peCost} PE • DT ${dt}`);

    const rollRes = {
      author: c.name,
      title: `🔮 ${c.name} • ${ritual.name}`,
      total: `DT ${dt}`,
      dice: [],
      naturalDie: dt,
      isCritical: false,
      isFumble: false,
      bonus: 0,
      damageRoll: { total: `-${peCost} PE`, formula: `${ritual.element || 'Paranormal'}` },
      skipBattleLog: true
    };

    broadcastRoll(title, rollRes, "RITUAL PARANORMAL");

    const logEntry = {
      author: c.name,
      typeKey: "roll-ritual",
      title: title,
      body: `Elemento: <strong>${ritual.element || 'Conhecimento'}</strong> • Círculo: <strong>${ritual.circle || '1º'}</strong> • DT: <strong style="color:#c084fc;">${dt}</strong> • Custo: -${peCost} PE<br><em>${escapeHtml(ritual.description || '')}</em>`,
      total: `DT ${dt}`,
      isCrit: false,
      timeStr: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      timestamp: Date.now()
    };

    appendBattleLogToStorage(logEntry);

    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "BATTLE_LOG_ENTRY",
        ...logEntry
      });
    }
  }

  function deleteRitual(idx) {
    if (!state.currentChar || !confirm("Deseja remover este ritual?")) return;
    state.currentChar.rituals.splice(idx, 1);
    renderRitualsPane();
    saveCurrentCharacterLocal();
  }

  /* ABA INVENTÁRIO */
  function renderInventoryPane() {
    const c = state.currentChar;
    const list = document.getElementById("cris-inventory-list");
    if (!c || !list) return;

    const inventory = c.inventory || [];
    const summary = (window.ArsenalEngine && typeof window.ArsenalEngine.computeInventorySummary === "function")
      ? window.ArsenalEngine.computeInventorySummary(c)
      : null;

    const currentLoad = summary
      ? summary.currentLoad
      : Math.round(inventory.reduce((acc, it) => acc + (parseFloat(it.slots ?? 0) || 0), 0) * 100) / 100;
    const maxLoad = summary
      ? summary.maxLoad
      : (window.CrisEngine ? window.CrisEngine.calcMaxLoad(c) : 5);

    c.currentLoad = currentLoad;
    c.maxLoad = maxLoad;

    const fmtLoad = String(currentLoad).replace(".", ",");
    setText("cris-load-val", `${fmtLoad} / ${maxLoad} Espaços`);
    const pct = Math.min(100, Math.round((currentLoad / Math.max(1, maxLoad)) * 100));
    setStyleWidth("cris-load-fill", `${pct}%`);

    const isOver = currentLoad > maxLoad;
    const fillEl = document.getElementById("cris-load-fill");
    const alertEl = document.getElementById("cris-load-alert");
    if (fillEl) fillEl.classList.toggle("overload", isOver);
    if (alertEl) alertEl.style.display = isOver ? "block" : "none";

    // Limites de Patente com contagem real vs limite
    const limits = summary ? summary.limits : getPatentLimits(c.patent);
    const counts = summary ? summary.counts : { I: 0, II: 0, III: 0, IV: 0 };

    const chipsContainer = document.getElementById("cris-patent-chips");
    if (chipsContainer) {
      chipsContainer.innerHTML = ["I", "II", "III", "IV"].map(k => {
        const lim = limits[k] ?? 0;
        const cur = counts[k] ?? 0;
        const over = cur > lim;
        return `<span class="patent-chip ${over ? "over-limit" : ""}">Cat ${k}: ${cur}/${lim}</span>`;
      }).join("");
    }

    list.innerHTML = "";
    if (inventory.length === 0) {
      list.innerHTML = '<div class="card-subtitle" style="text-align:center;padding:1.5rem;">Inventário vazio. Clique em "🛡️ Arsenal Oficial" ou "+ Item Manual" para adicionar.</div>';
      return;
    }

    inventory.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = `item-card ${item.equipped ? "equipped" : ""}`;
      const defVal = item.defenseBonus ?? item.defense_bonus ?? item.defense ?? 0;
      const descTxt = item.description || item.desc || "";
      const slotStr = String(item.slots ?? 1).replace(".", ",");

      card.innerHTML = `
        <div class="item-left">
          <input type="checkbox" class="item-equip-checkbox" ${item.equipped ? "checked" : ""} title="Equipar / Desequipar Item" data-item-idx="${idx}">
          <div class="item-info-group">
            <span class="item-name-title">${escapeHtml(item.name)}</span>
            <div class="item-meta-chips">
              <span class="chip-meta">${escapeHtml(item.type || "Geral")}</span>
              <span class="chip-meta">Cat: ${escapeHtml(item.category ?? "0")}</span>
              <span class="chip-meta">${slotStr} Espaço(s)</span>
              ${defVal ? `<span class="chip-meta" style="color:#4ade80;">+${defVal} Defesa</span>` : ""}
              ${item.damage ? `<span class="chip-meta" style="color:#f87171;">💥 ${escapeHtml(item.damage)}</span>` : ""}
            </div>
            ${descTxt ? `<p class="att-desc-text" style="margin-top:0.25rem; white-space:pre-line;">${escapeHtml(descTxt)}</p>` : ""}
          </div>
        </div>
        <div class="item-actions">
          <button class="btn-card-icon btn-card-bench" title="Bancada: Modificações e Maldições" data-bench-item="${idx}">⚙️</button>
          <button class="btn-card-icon btn-card-edit" title="Edição Manual" data-edit-item="${idx}">✏</button>
          <button class="btn-card-icon btn-card-del" title="Remover Item" data-del-item="${idx}">🗑</button>
        </div>
      `;

      card.querySelector(".item-equip-checkbox").addEventListener("change", (e) => {
        item.equipped = e.target.checked;
        renderInventoryPane();
        renderDefenses();
        renderSkillsTable();
        saveCurrentCharacterLocal();
      });

      card.querySelector(".btn-card-bench").addEventListener("click", () => {
        if (window.ArsenalEngine) {
          window.ArsenalEngine.openWorkbenchForInventoryItem(c, idx);
        }
      });
      card.querySelector(".btn-card-edit").addEventListener("click", () => openItemModal(item, idx));
      card.querySelector(".btn-card-del").addEventListener("click", () => deleteItem(idx));

      list.appendChild(card);
    });
  }

  function deleteItem(idx) {
    if (!state.currentChar || !confirm("Deseja remover este item do inventário?")) return;
    state.currentChar.inventory.splice(idx, 1);
    renderInventoryPane();
    renderDefenses();
    renderSkillsTable();
    saveCurrentCharacterLocal();
  }

  /* ABA BIOGRAFIA */
  function renderBiographyPane() {
    const c = state.currentChar;
    if (!c) return;

    const desc = c.description || {};
    setVal("bio-age", desc.age || "");
    setVal("bio-gender", desc.gender || "");
    setVal("bio-height", desc.height || "");
    setVal("bio-weight", desc.weight || "");
    setVal("bio-blood", desc.blood || "");

    setVal("bio-history", desc.history || "");
    setVal("bio-goal", desc.goal || "");
    setVal("bio-nightmare", desc.nightmare || "");
    setVal("bio-connections", desc.connections || "");
    setVal("bio-anotation", desc.anotation || "");
  }

  function saveBiographyFields() {
    const c = state.currentChar;
    if (!c) return;

    c.description = c.description || {};
    c.description.age = getVal("bio-age");
    c.description.gender = getVal("bio-gender");
    c.description.height = getVal("bio-height");
    c.description.weight = getVal("bio-weight");
    c.description.blood = getVal("bio-blood");

    c.description.history = getVal("bio-history");
    c.description.goal = getVal("bio-goal");
    c.description.nightmare = getVal("bio-nightmare");
    c.description.connections = getVal("bio-connections");
    c.description.anotation = getVal("bio-anotation");

    saveCurrentCharacterLocal();
  }

  // =========================================================================
  // 13. FLOATING ROLL TOAST
  // =========================================================================
  function showRollToast(title, actionTag, rollResult, damageResult = null, attackObj = null) {
    const toast = document.getElementById("cris-roll-toast");
    if (!toast) return;

    clearTimeout(state.toastTimer);

    setText("toast-title", title);
    setText("toast-action-tag", actionTag);

    // Banner crítico ou desastre
    const alertEl = document.getElementById("toast-banner-alert");
    const alertText = document.getElementById("toast-crit-text");
    if (rollResult.isCritical) {
      alertEl.className = "toast-crit-banner";
      alertEl.style.display = "flex";
      alertText.textContent = "✦ SUCESSO CRÍTICO!";
    } else if (rollResult.isFumble) {
      alertEl.className = "toast-crit-banner fumble";
      alertEl.style.display = "flex";
      alertText.textContent = "☠ DESASTRE NO TESTE!";
    } else {
      alertEl.style.display = "none";
    }

    // Dados Sorteados
    const dicesContainer = document.getElementById("toast-dices-container");
    if (dicesContainer && Array.isArray(rollResult.dice)) {
      dicesContainer.innerHTML = "";
      rollResult.dice.forEach(d => {
        const chip = document.createElement("div");
        let cls = "toast-die-chip";
        if (d.discarded) cls += " discarded";
        else cls += " kept";
        if (d.value === 20 || (attackObj && d.value >= (attackObj.criticalRange || 20))) {
          cls += " crit-die";
        }
        chip.className = cls;
        chip.textContent = d.value;
        dicesContainer.appendChild(chip);
      });
    }

    // Fórmula e Total (com detalhamento auditável dos bônus de ataque)
    const atkBd = Array.isArray(rollResult.breakdown) ? rollResult.breakdown : [];
    const mathLineText = atkBd.length > 0
      ? `Dado ${rollResult.naturalDie} ${atkBd.map(b => `${b.value >= 0 ? "+" : ""}${b.value} (${b.label})`).join(" ")} = ${rollResult.total}`
      : (rollResult.output || rollResult.notation || "");
    setText("toast-math-line", mathLineText);
    setText("toast-total-num", rollResult.total);

    // Bloco de dano (se for ataque)
    const dmgBlock = document.getElementById("toast-damage-block");
    if (dmgBlock) {
      if (damageResult) {
        dmgBlock.style.display = "block";
        const typeSuffix = damageResult.breakdownText
          ? `(${damageResult.breakdownText})`
          : (attackObj ? (attackObj.damageType || "") : "");
        setText("toast-damage-formula", `Dano: ${damageResult.formula || ""} = ${damageResult.total} ${typeSuffix}`);

        // Dados individuais rolados no dano (ex: 6d12 + 3d8)
        const dmgDicesEl = document.getElementById("toast-damage-dices");
        const dDetails = Array.isArray(damageResult.diceDetails) && damageResult.diceDetails.length > 0
          ? damageResult.diceDetails
          : (damageResult.diceRolls || []).map(v => ({ value: v, sides: 0 }));
        if (dmgDicesEl) {
          dmgDicesEl.innerHTML = dDetails.map(d => {
            const isOne = d.value === 1;
            const isMax = d.sides > 0 && d.value === d.sides;
            const border = isOne ? "#c084fc" : (isMax ? "#f5c451" : "rgba(248,113,113,0.5)");
            const bg = isOne ? "rgba(168,85,247,0.28)" : "rgba(127,29,29,0.35)";
            const color = isOne ? "#f3e8ff" : (isMax ? "#fef08a" : "#fecaca");
            const sidesTag = d.sides ? `<small style="font-size:9px;opacity:0.75;margin-left:2px;">d${d.sides}</small>` : "";
            return `<span class="toast-dmg-die-chip" style="display:inline-flex;align-items:baseline;padding:2px 7px;border-radius:5px;border:1px solid ${border};background:${bg};color:${color};font-weight:700;font-size:12.5px;" title="${d.sides ? `d${d.sides}` : ""}">${d.value}${sidesTag}</span>`;
          }).join("");
        }

        // Detalhamento auditável de cada bônus de dano (Força, Ataque Especial, Passivas...)
        const dmgBdEl = document.getElementById("toast-damage-breakdown");
        if (dmgBdEl) {
          const diceSum = dDetails.reduce((s, d) => s + (Number(d.value) || 0), 0);
          const bd = Array.isArray(damageResult.breakdown) ? damageResult.breakdown : [];
          const modStr = bd.length > 0
            ? bd.map(b => `${b.value >= 0 ? "+" : ""}${b.value} (${b.label})`).join(" ")
            : ((damageResult.attrBonus || damageResult.staticBonus)
              ? `+${(damageResult.attrBonus || 0) + (damageResult.staticBonus || 0)} (Mod)`
              : "");
          dmgBdEl.textContent = `Dados: ${diceSum}${modStr ? ` ${modStr}` : ""} = ${damageResult.total}`;
        }

        // Botão Afortunado (SOMENTE se o personagem tiver "Afortunado" na ficha e cair algum 1)
        const rerollWrap = document.getElementById("toast-damage-reroll-wrap");
        if (rerollWrap) {
          rerollWrap.innerHTML = "";
          const curChar = state.currentChar;
          const hasAfortunado = Boolean(curChar && (
            (window.PowerAutomations && typeof window.PowerAutomations.charHasPower === "function" && window.PowerAutomations.charHasPower(curChar, "afortunado")) ||
            [...(curChar.abilities || []), ...(curChar.powers || [])].some(p => /afortunado/i.test(typeof p === "string" ? p : (p?.name || "")))
          ));
          const oneIdx = dDetails.findIndex(d => d.value === 1);
          if (hasAfortunado && oneIdx !== -1) {
            const sides = dDetails[oneIdx].sides || 6;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.style.cssText = "background:rgba(168,85,247,0.25);border:1px solid #c084fc;color:#f3e8ff;border-radius:6px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;";
            btn.textContent = `🎲 Re-rolar 1 (Afortunado • 1d${sides})`;
            btn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              const newVal = Math.floor(Math.random() * sides) + 1;
              const delta = newVal - 1;
              const newTotal = (Number(damageResult.total) || 0) + delta;
              btn.disabled = true;
              btn.textContent = `✦ Afortunado (1d${sides}): 1 → ${newVal} (Novo Total: ${newTotal})`;
              setText("toast-damage-formula", `Dano: ${damageResult.formula || ""} = ${newTotal} ${typeSuffix}`);
              const chips = dmgDicesEl?.querySelectorAll(".toast-dmg-die-chip");
              if (chips && chips[oneIdx]) {
                chips[oneIdx].style.borderColor = "#34d399";
                chips[oneIdx].style.background = "rgba(16,185,129,0.28)";
                chips[oneIdx].style.color = "#a7f3d0";
                chips[oneIdx].innerHTML = `${newVal}<small style="font-size:9px;opacity:0.75;margin-left:2px;">d${sides}</small>`;
              }
              if (dmgBdEl) dmgBdEl.textContent += ` → Afortunado: ${newTotal}`;
            });
            rerollWrap.appendChild(btn);
          }
        }

        const critMultEl = document.getElementById("toast-damage-mult");
        if (critMultEl) {
          critMultEl.style.display = damageResult.isCritical ? "block" : "none";
          critMultEl.textContent = `Crítico Aplicado! (x${damageResult.critMult || 2})`;
        }
      } else {
        dmgBlock.style.display = "none";
      }
    }

    toast.style.display = "block";

    // Auto dismiss após 9s (com dano) ou 6.5s (perícia)
    state.toastTimer = setTimeout(() => {
      toast.style.display = "none";
    }, damageResult ? 9000 : 6500);
  }

  function showSimpleToast(title, sub) {
    const toast = document.getElementById("cris-roll-toast");
    if (!toast) return;

    clearTimeout(state.toastTimer);
    setText("toast-title", title);
    setText("toast-action-tag", "AÇÃO C.R.I.S");
    document.getElementById("toast-banner-alert").style.display = "none";
    document.getElementById("toast-dices-container").innerHTML = "";
    setText("toast-math-line", sub);
    setText("toast-total-num", "OK");
    document.getElementById("toast-damage-block").style.display = "none";

    toast.style.display = "block";
    state.toastTimer = setTimeout(() => { toast.style.display = "none"; }, 3500);
  }

  // =========================================================================
  // 14. MODAIS (RETRATOS, ATAQUES, PODERES, RITUAIS, ITENS, REGRAS)
  // =========================================================================
  function openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add("active");
  }

  function closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.remove("active");
  }

  /* Modal Retratos */
  function openPortraitModal() {
    const c = state.currentChar;
    if (!c) return;

    setVal("input-pic-normal", c.sheetPictureURL || "");
    setVal("input-pic-hurt", c.sheetPictureHurtURL || "");
    setVal("input-pic-dying", c.sheetPictureDyingURL || "");
    setVal("input-pic-disturbed", c.sheetPictureDisturbedURL || "");
    setVal("input-pic-crazy", c.sheetPictureCrazyURL || "");

    setImgSrc("preview-pic-normal", c.sheetPictureURL);
    setImgSrc("preview-pic-hurt", c.sheetPictureHurtURL);
    setImgSrc("preview-pic-dying", c.sheetPictureDyingURL);
    setImgSrc("preview-pic-disturbed", c.sheetPictureDisturbedURL);
    setImgSrc("preview-pic-crazy", c.sheetPictureCrazyURL);

    openModal("modal-portraits");
  }

  function savePortraitModal() {
    const c = state.currentChar;
    if (!c) return;

    c.sheetPictureURL = getVal("input-pic-normal") || c.sheetPictureURL;
    c.image = c.sheetPictureURL;
    c.sheetPictureHurtURL = getVal("input-pic-hurt") || c.sheetPictureURL;
    c.sheetPictureDyingURL = getVal("input-pic-dying") || c.sheetPictureURL;
    c.sheetPictureDisturbedURL = getVal("input-pic-disturbed") || c.sheetPictureURL;
    c.sheetPictureCrazyURL = getVal("input-pic-crazy") || c.sheetPictureURL;

    updatePortraitState();
    closeModal("modal-portraits");
    saveCurrentCharacterLocal(true);
  }

  function setupPortraitUploadListeners() {
    const picker = document.getElementById("cris-portrait-file-picker");
    let activeTargetInput = null;
    let activeTargetPreview = null;

    document.querySelectorAll(".btn-upload-portrait").forEach(btn => {
      btn.addEventListener("click", () => {
        activeTargetInput = btn.dataset.targetInput;
        activeTargetPreview = btn.dataset.targetPreview;
        picker?.click();
      });
    });

    ["normal", "hurt", "dying", "disturbed", "crazy"].forEach(k => {
      const inp = document.getElementById(`input-pic-${k}`);
      inp?.addEventListener("input", () => {
        if (inp.value.trim()) setImgSrc(`preview-pic-${k}`, inp.value.trim());
      });
    });

    picker?.addEventListener("change", async e => {
      const f = e.target.files?.[0];
      if (!f || !activeTargetInput) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const resp = await fetch("/api/upload_image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ dataUrl: reader.result })
          });
          const data = await resp.json();
          if (data?.success && data.url) {
            setVal(activeTargetInput, data.url);
            if (activeTargetPreview) setImgSrc(activeTargetPreview, data.url);
          }
        } catch (err) {
          console.warn("Falha no upload de retrato:", err);
        }
      };
      reader.readAsDataURL(f);
      e.target.value = "";
    });
  }

  /* Modal Ataque */
  function openAttackModal(att = null, editIdx = null) {
    const title = document.getElementById("modal-attack-title");
    const editId = document.getElementById("attack-edit-id");

    if (att !== null && editIdx !== null) {
      if (title) title.textContent = "EDITAR ATAQUE";
      if (editId) editId.value = String(editIdx);

      setVal("attack-name", att.name || "");
      setVal("attack-skill", att.skillUsed || "Pontaria");
      setVal("attack-type", att.type || "Ataque à Distância");
      setVal("attack-damage", att.damage || "1d6");
      setVal("attack-damage-type", att.damageType || "Balístico");
      setVal("attack-crit-range", att.criticalRange || 20);
      setVal("attack-crit-mult", att.criticalMult || 2);
      setVal("attack-range", att.range || "Curto");
      setVal("attack-desc", att.description || "");
    } else {
      if (title) title.textContent = "NOVO ATAQUE";
      if (editId) editId.value = "";
      document.getElementById("form-modal-attack").reset();
    }
    openModal("modal-attack");
  }

  function handleSaveAttack(e) {
    e.preventDefault();
    const c = state.currentChar;
    if (!c) return;

    const editIdx = document.getElementById("attack-edit-id")?.value;
    const attObj = {
      name: getVal("attack-name"),
      skillUsed: getVal("attack-skill"),
      type: getVal("attack-type"),
      damage: getVal("attack-damage"),
      damageType: getVal("attack-damage-type"),
      criticalRange: parseInt(getVal("attack-crit-range"), 10) || 20,
      criticalMult: parseInt(getVal("attack-crit-mult"), 10) || 2,
      range: getVal("attack-range"),
      description: getVal("attack-desc")
    };

    if (editIdx !== "" && editIdx !== null && c.attacks[editIdx]) {
      c.attacks[editIdx] = attObj;
    } else {
      c.attacks.push(attObj);
    }

    closeModal("modal-attack");
    renderAttacksPane();
    saveCurrentCharacterLocal();
  }

  /* Modal Habilidade */
  function openAbilityModal(pow = null, editIdx = null) {
    const title = document.getElementById("modal-ability-title");
    const editId = document.getElementById("ability-edit-id");

    if (pow !== null && editIdx !== null) {
      if (title) title.textContent = "EDITAR HABILIDADE";
      if (editId) editId.value = String(editIdx);
      setVal("ability-name", pow.name || "");
      setVal("ability-cost", pow.cost || "");
      setVal("ability-desc", pow.description || "");
    } else {
      if (title) title.textContent = "NOVO PODER / HABILIDADE";
      if (editId) editId.value = "";
      document.getElementById("form-modal-ability").reset();
    }
    openModal("modal-ability");
  }

  function handleSaveAbility(e) {
    e.preventDefault();
    const c = state.currentChar;
    if (!c) return;

    const editIdx = document.getElementById("ability-edit-id")?.value;
    const powObj = {
      name: getVal("ability-name"),
      cost: getVal("ability-cost"),
      description: getVal("ability-desc")
    };

    if (editIdx !== "" && editIdx !== null && c.powers[editIdx]) {
      c.powers[editIdx] = powObj;
    } else {
      c.powers.push(powObj);
    }

    closeModal("modal-ability");
    renderAbilitiesPane();
    saveCurrentCharacterLocal();
  }

  /* Modal Ritual */
  function openRitualModal(rit = null, editIdx = null) {
    const title = document.getElementById("modal-ritual-title");
    const editId = document.getElementById("ritual-edit-id");

    if (rit !== null && editIdx !== null) {
      if (title) title.textContent = "EDITAR RITUAL";
      if (editId) editId.value = String(editIdx);
      setVal("ritual-name", rit.name || "");
      setVal("ritual-element", rit.element || "Conhecimento");
      setVal("ritual-circle", rit.circle || "1º");
      setVal("ritual-cost", rit.cost || "1 PE");
      setVal("ritual-exec", rit.execution || "Padrão");
      setVal("ritual-range", rit.range || "Toque");
      setVal("ritual-duration", rit.duration || "Instantânea");
      setVal("ritual-resistance", rit.resistance || "Nenhuma");
      setVal("ritual-desc", rit.description || "");
    } else {
      if (title) title.textContent = "NOVO RITUAL PARANORMAL";
      if (editId) editId.value = "";
      document.getElementById("form-modal-ritual").reset();
    }
    openModal("modal-ritual");
  }

  function handleSaveRitual(e) {
    e.preventDefault();
    const c = state.currentChar;
    if (!c) return;

    const editIdx = document.getElementById("ritual-edit-id")?.value;
    const ritObj = {
      name: getVal("ritual-name"),
      element: getVal("ritual-element"),
      circle: getVal("ritual-circle"),
      cost: getVal("ritual-cost"),
      execution: getVal("ritual-exec"),
      range: getVal("ritual-range"),
      duration: getVal("ritual-duration"),
      resistance: getVal("ritual-resistance"),
      description: getVal("ritual-desc")
    };

    if (editIdx !== "" && editIdx !== null && c.rituals[editIdx]) {
      c.rituals[editIdx] = ritObj;
    } else {
      c.rituals.push(ritObj);
    }

    closeModal("modal-ritual");
    renderRitualsPane();
    saveCurrentCharacterLocal();
  }

  /* Modal Item */
  function openItemModal(item = null, editIdx = null) {
    const title = document.getElementById("modal-item-title");
    const editId = document.getElementById("item-edit-id");

    if (item !== null && editIdx !== null) {
      if (title) title.textContent = "EDITAR ITEM";
      if (editId) editId.value = String(editIdx);
      setVal("item-name", item.name || "");
      const validItemTypes = ["Proteção", "Arma", "Equipamento Geral", "Acessório", "Mochila", "Item Amaldiçoado"];
      let resolvedType = item.type;
      if (!validItemTypes.includes(resolvedType)) {
        const rawIT = String(item.itemType || "").toLowerCase();
        const rawTg = String(item.tag || "").toLowerCase();
        if (rawIT === "weapon" || resolvedType === "Corpo a Corpo" || resolvedType === "Arma de Disparo") resolvedType = "Arma";
        else if (rawIT === "protection") resolvedType = "Proteção";
        else if (rawIT === "curseditem") resolvedType = "Item Amaldiçoado";
        else if (rawTg.includes("acess")) resolvedType = "Acessório";
        else if (String(item.name || "").toLowerCase().includes("mochila")) resolvedType = "Mochila";
        else resolvedType = "Equipamento Geral";
      }
      setVal("item-type", resolvedType);
      setVal("item-category", item.category || "I");
      setVal("item-slots", item.slots || 1);
      setVal("item-defbonus", item.defenseBonus ?? item.defense_bonus ?? item.defense ?? 0);
      setCheck("item-equipped", Boolean(item.equipped));
      setVal("item-desc", item.description || "");
    } else {
      if (title) title.textContent = "NOVO ITEM";
      if (editId) editId.value = "";
      document.getElementById("form-modal-item").reset();
    }
    openModal("modal-item");
  }

  function handleSaveItem(e) {
    e.preventDefault();
    const c = state.currentChar;
    if (!c) return;

    const editIdx = document.getElementById("item-edit-id")?.value;
    const itObj = {
      name: getVal("item-name"),
      type: getVal("item-type"),
      category: getVal("item-category"),
      slots: parseInt(getVal("item-slots"), 10) || 1,
      defenseBonus: parseInt(getVal("item-defbonus"), 10) || 0,
      equipped: document.getElementById("item-equipped")?.checked || false,
      description: getVal("item-desc")
    };

    if (editIdx !== "" && editIdx !== null && c.inventory[editIdx]) {
      c.inventory[editIdx] = itObj;
    } else {
      c.inventory.push(itObj);
    }

    closeModal("modal-item");
    renderInventoryPane();
    renderDefenses();
    renderSkillsTable();
    saveCurrentCharacterLocal();
  }

  /* Modal Regras Canônicas de Perícia */
  function openSkillRulesModal(skill) {
    setText("modal-skill-title", `${skill.name} (${skill.attribute})`);
    const body = document.getElementById("modal-skill-body");
    if (body) {
      body.innerHTML = skill.description || "<p>Nenhuma descrição adicional cadastrada para esta perícia.</p>";
    }
    openModal("modal-skill-rules");
  }

  // =========================================================================
  // 15. EVENT LISTENERS
  // =========================================================================
  function setupEventListeners() {
    // Seletor de Agentes
    document.getElementById("cris-char-selector")?.addEventListener("change", (e) => {
      loadCharacter(e.target.value);
    });

    // Edições in-place no Header
    document.getElementById("cris-header-name")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.name = e.target.value.trim();
        populateCharacterSelector();
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-header-class")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.className = e.target.value.trim();
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-header-origin")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.backgroundName = e.target.value.trim();
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-header-nex")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.nex = e.target.value;
        const nexIdx = window.CrisEngine && window.CrisEngine.NEX_INDEX ? window.CrisEngine.NEX_INDEX[e.target.value] : 10;
        state.currentChar.peTurn = Math.max(1, Math.floor(nexIdx / 2) || 1);
        setVal("cris-pe-turn", state.currentChar.peTurn);
        renderTabPane("rituals");
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-header-patent")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.patent = e.target.value;
        renderTabPane("inventory");
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-header-prestige")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.prestigePoints = parseInt(e.target.value, 10) || 0;
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-speed-m")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        const m = parseFloat(e.target.value) || 9;
        state.currentChar.movement = m;
        state.currentChar.speed = `${m} m / ${Math.round(m / 1.5)} q`;
        setVal("cris-speed-q", Math.round(m / 1.5));
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-speed-q")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        const q = parseInt(e.target.value, 10) || 6;
        const m = q * 1.5;
        state.currentChar.movement = m;
        state.currentChar.speed = `${m} m / ${q} q`;
        setVal("cris-speed-m", m);
        saveCurrentCharacterLocal();
      }
    });

    // Reincorporar / Fechar Janela (Garantido em qualquer método de fechamento)
    function sendReincorporateSignal() {
      if (state.currentChar) {
        saveCurrentCharacterLocal();
        if (state.broadcastChannel) {
          try {
            state.broadcastChannel.postMessage({
              type: "CRIS_UPDATE_CHAR",
              characterId: state.currentCharId,
              character: state.currentChar
            });
            state.broadcastChannel.postMessage({
              type: "CRIS_REINCORPORATE",
              characterId: state.currentCharId
            });
          } catch (e) {
            console.warn("Falha ao enviar sinal de reincorporação:", e);
          }
        }
      }
    }

    document.getElementById("btn-reincorporate")?.addEventListener("click", () => {
      sendReincorporateSignal();
      window.close();
    });

    window.addEventListener("beforeunload", () => {
      sendReincorporateSignal();
    });

    window.addEventListener("pagehide", () => {
      sendReincorporateSignal();
    });

    // Nós de Atributos SVG (Clique para Rolar)
    document.querySelectorAll(".sigil-attr-node").forEach(node => {
      node.addEventListener("click", () => {
        const attr = node.getAttribute("data-attr");
        handleRollAttribute(attr);
      });
    });

    // Ajustadores numéricos de Atributos
    document.querySelectorAll(".btn-adj-mini").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-attr-key");
        const action = btn.getAttribute("data-action");
        changeAttribute(key, action === "inc" ? 1 : -1);
      });
    });

    ["dex", "str", "int", "pre", "con"].forEach(key => {
      document.getElementById(`in-attr-${key}`)?.addEventListener("change", (e) => {
        if (state.currentChar && state.currentChar.attributes) {
          state.currentChar.attributes[key] = parseInt(e.target.value, 10) || 0;
          renderAttributes();
          renderDefenses();
          renderSkillsTable();
          renderTabPane("rituals");
          renderTabPane("inventory");
          saveCurrentCharacterLocal();
        }
      });
    });

    // Inputs diretos de Vitais
    document.getElementById("cris-pv-current")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.currentPv = parseInt(e.target.value, 10) || 0;
        renderVitals();
        updatePortraitState();
        broadcastVitalsUpdate();
        saveCurrentCharacterLocal();
      }
    });
    document.getElementById("cris-pv-max")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.maxPv = parseInt(e.target.value, 10) || 1;
        renderVitals();
        updatePortraitState();
        broadcastVitalsUpdate();
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-san-current")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.currentSan = parseInt(e.target.value, 10) || 0;
        renderVitals();
        updatePortraitState();
        broadcastVitalsUpdate();
        saveCurrentCharacterLocal();
      }
    });
    document.getElementById("cris-san-max")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.maxSan = parseInt(e.target.value, 10) || 1;
        renderVitals();
        updatePortraitState();
        broadcastVitalsUpdate();
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-pe-current")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.currentPe = parseInt(e.target.value, 10) || 0;
        renderVitals();
        broadcastVitalsUpdate();
        saveCurrentCharacterLocal();
      }
    });
    document.getElementById("cris-pe-max")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.maxPe = parseInt(e.target.value, 10) || 1;
        renderVitals();
        broadcastVitalsUpdate();
        saveCurrentCharacterLocal();
      }
    });

    document.getElementById("cris-pe-turn")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.peTurn = parseInt(e.target.value, 10) || 1;
        renderTabPane("rituals");
        saveCurrentCharacterLocal();
      }
    });

    // Botões Rápidos de Vitais (+/-)
    document.querySelectorAll(".btn-quick-delta").forEach(btn => {
      btn.addEventListener("click", () => {
        const vital = btn.getAttribute("data-vital");
        const delta = parseInt(btn.getAttribute("data-delta"), 10) || 0;
        changeVital(vital, delta);
      });
    });

    // Marcas e Condições
    document.getElementById("cris-death-mode-toggle")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.deathMode = e.target.checked;
        updatePortraitState();
        renderConditions();
        saveCurrentCharacterLocal();
      }
    });
    document.getElementById("cris-madness-mode-toggle")?.addEventListener("change", (e) => {
      if (state.currentChar) {
        state.currentChar.madnessMode = e.target.checked;
        updatePortraitState();
        renderConditions();
        saveCurrentCharacterLocal();
      }
    });

    for (let i = 0; i < 3; i++) {
      document.getElementById(`cris-death-mark-${i}`)?.addEventListener("change", (e) => {
        if (state.currentChar) {
          state.currentChar.deathMarks = state.currentChar.deathMarks || [false, false, false];
          state.currentChar.deathMarks[i] = e.target.checked;
          const deathCount = state.currentChar.deathMarks.filter(Boolean).length;
          state.currentChar.isDead = (deathCount >= 3);
          if (deathCount > 0) state.currentChar.deathMode = true;
          updatePortraitState();
          renderConditions();
          saveCurrentCharacterLocal();
        }
      });
      document.getElementById(`cris-madness-mark-${i}`)?.addEventListener("change", (e) => {
        if (state.currentChar) {
          state.currentChar.madnessMarks = state.currentChar.madnessMarks || [false, false, false];
          state.currentChar.madnessMarks[i] = e.target.checked;
          const madCount = state.currentChar.madnessMarks.filter(Boolean).length;
          state.currentChar.isInsane = (madCount >= 3);
          if (madCount > 0) state.currentChar.madnessMode = true;
          updatePortraitState();
          renderConditions();
          saveCurrentCharacterLocal();
        }
      });
    }

    // Outros Bônus de Defesa
    document.getElementById("cris-def-other-bonus")?.addEventListener("change", () => {
      renderDefenses();
    });

    // Busca de Perícias
    document.getElementById("cris-skills-search")?.addEventListener("input", (e) => {
      state.skillsFilter = e.target.value;
      renderSkillsTable();
    });

    // Navegação de Abas
    document.querySelectorAll(".cris-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        renderTabPane(tab);
      });
    });

    // Botões para Adicionar Entidades nas Abas
    document.getElementById("btn-add-attack")?.addEventListener("click", () => openAttackModal());
    document.getElementById("btn-add-ability")?.addEventListener("click", () => openAbilityModal());
    document.getElementById("btn-cris-open-progression")?.addEventListener("click", () => {
      if (window.ProgressionEngine && state.currentChar) {
        window.ProgressionEngine.openProgressionModal(state.currentChar, "trilhas", (updated) => {
          saveCurrentCharacterLocal();
          loadCharacter(updated.id);
        });
      }
    });
    document.getElementById("btn-add-ritual")?.addEventListener("click", () => openRitualModal());
    document.getElementById("btn-cris-open-grimoire")?.addEventListener("click", () => {
      if (window.RitualsEngine) {
        window.RitualsEngine.openGrimoireModal(state.currentChar);
      }
    });
    document.getElementById("btn-add-item")?.addEventListener("click", () => openItemModal());
    document.getElementById("btn-cris-open-arsenal")?.addEventListener("click", () => {
      if (window.ArsenalEngine) window.ArsenalEngine.openArsenalModal("weapons");
    });
    document.getElementById("btn-cris-attacks-arsenal")?.addEventListener("click", () => {
      if (window.ArsenalEngine) window.ArsenalEngine.openArsenalModal("weapons");
    });

    // Submissão de Formulários de Modais
    document.getElementById("form-modal-attack")?.addEventListener("submit", handleSaveAttack);
    document.getElementById("form-modal-ability")?.addEventListener("submit", handleSaveAbility);
    document.getElementById("form-modal-ritual")?.addEventListener("submit", handleSaveRitual);
    document.getElementById("form-modal-item")?.addEventListener("submit", handleSaveItem);

    // Retratos Reativos Modal
    document.getElementById("btn-open-portrait-modal")?.addEventListener("click", openPortraitModal);
    document.getElementById("btn-save-portraits")?.addEventListener("click", savePortraitModal);
    setupPortraitUploadListeners();

    // Preview dinâmico de imagens nos inputs de retratos
    ["normal", "hurt", "dying", "disturbed", "crazy"].forEach(stateName => {
      document.getElementById(`input-pic-${stateName}`)?.addEventListener("input", (e) => {
        setImgSrc(`preview-pic-${stateName}`, e.target.value);
      });
    });

    // Botão Fechar Toast
    document.getElementById("toast-btn-close")?.addEventListener("click", () => {
      const toast = document.getElementById("cris-roll-toast");
      if (toast) toast.style.display = "none";
    });

    // Botões Fechar Modais
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        closeModal(id);
      });
    });

    // Salvar campos da Biografia ao alterar
    ["bio-age", "bio-gender", "bio-height", "bio-weight", "bio-blood", "bio-history", "bio-goal", "bio-nightmare", "bio-connections", "bio-anotation"].forEach(id => {
      document.getElementById(id)?.addEventListener("change", saveBiographyFields);
    });

    // Log de Batalha Sincronizado na Janela Externa
    const btnToggleLog = document.getElementById("btn-toggle-cris-log");
    const drawerLog = document.getElementById("cris-battle-log-drawer");
    const btnCloseLog = document.getElementById("btn-close-cris-log");
    const btnClearLog = document.getElementById("btn-clear-cris-log");

    function renderCrisBattleLog() {
      const container = document.getElementById("cris-log-entries");
      if (!container) return;
      try {
        const stored = JSON.parse(localStorage.getItem('cris_battle_log') || '[]');
        if (stored.length === 0) {
          container.innerHTML = '<div style="color:#64748b;font-size:11px;text-align:center;padding:2rem;">Nenhum registro de batalha ainda.</div>';
          return;
        }
        container.innerHTML = '';
        stored.forEach(entry => {
          const item = document.createElement('div');
          item.className = `blog-entry ${entry.typeKey || ''} ${entry.isCrit ? 'roll-crit' : ''}`;
          item.innerHTML = `
            <div class="blog-entry-header">
              <span class="blog-entry-author">${escapeHtml(entry.author)}</span>
              <span class="blog-entry-time">${escapeHtml(entry.timeStr || '')}</span>
            </div>
            <div class="blog-entry-title">${escapeHtml(entry.title)}</div>
            <div class="blog-entry-body">${entry.body || ''}</div>
            ${entry.total ? `<div class="blog-entry-total">Resultado: ${escapeHtml(String(entry.total))}</div>` : ''}
          `;
          container.appendChild(item);
        });
        container.scrollTop = container.scrollHeight;
      } catch (e) {}
    }

    if (btnToggleLog && drawerLog) {
      btnToggleLog.addEventListener("click", () => {
        const isHidden = drawerLog.style.display === "none";
        drawerLog.style.display = isHidden ? "flex" : "none";
        btnToggleLog.classList.toggle("active", isHidden);
        if (isHidden) renderCrisBattleLog();
      });
    }

    if (btnCloseLog && drawerLog) {
      btnCloseLog.addEventListener("click", () => {
        drawerLog.style.display = "none";
        btnToggleLog?.classList.remove("active");
      });
    }

    if (btnClearLog) {
      btnClearLog.addEventListener("click", () => {
        try { localStorage.removeItem('cris_battle_log'); } catch (e) {}
        renderCrisBattleLog();
      });
    }

    window.addEventListener("storage", (e) => {
      if (e.key === "cris_battle_log" && drawerLog && drawerLog.style.display !== "none") {
        renderCrisBattleLog();
      }
    });
  }

  // =========================================================================
  // 16. FUNÇÕES UTILITÁRIAS
  // =========================================================================
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text ?? "";
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val ?? "";
  }

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function setCheck(id, checked) {
    const el = document.getElementById(id);
    if (el) el.checked = Boolean(checked);
  }

  function setStyleWidth(id, widthStr) {
    const el = document.getElementById(id);
    if (el) el.style.width = widthStr;
  }

  function setImgSrc(id, src) {
    const el = document.getElementById(id);
    if (el && src) {
      el.src = src;
      el.onerror = () => { el.src = "assets/icon.svg"; };
    }
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // =========================================================================
  // 17. MANILA FOLDERS WORKSPACE (RASCUNHO DO MESTRE // 3 PASTAS DE DOCUMENTOS)
  // =========================================================================

  function setupFolderTabsEvents() {
    // 3 Abas do rascunho
    document.getElementById("tab-folder-players")?.addEventListener("click", () => switchFolder("players"));
    document.getElementById("tab-folder-monsters")?.addEventListener("click", () => switchFolder("monsters"));
    document.getElementById("tab-folder-props")?.addEventListener("click", () => switchFolder("props"));

    // Botão de retorno da Ficha Detalhada para as Pastas
    document.getElementById("btn-back-to-folders")?.addEventListener("click", () => {
      if (state.activeRole !== "gm") return;
      switchFolder(state.previousFolder || "players");
    });

    // Seletor de Campanha Ativa na pasta de Players
    document.getElementById("cris-campaign-selector")?.addEventListener("change", (e) => {
      const campId = e.target.value;
      state.activeCampaignId = campId;
      try { localStorage.setItem("tabletop_active_campaign", campId); } catch (_) {}
      if (state.broadcastChannel) {
        state.broadcastChannel.postMessage({
          type: "CAMPAIGN_CHANGED",
          campaignId: campId
        });
      }
      renderPlayersFolder();
      updateFolderBadges();
      if (state.activeFolder === "monsters") {
        renderMonstersFolder();
      }
    });

    // Switches de Layout de Colunas da pasta de Players
    document.querySelectorAll(".btn-layout-col").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".btn-layout-col").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const cols = btn.getAttribute("data-cols");
        state.playersColsLayout = cols;
        const grid = document.getElementById("players-dossiers-grid");
        if (grid) {
          grid.className = `players-dossiers-grid layout-${cols === "auto" ? "auto" : "cols-" + cols}`;
        }
      });
    });

    // Subfiltros de Monstros
    document.querySelectorAll("#folder-view-monsters .folder-subtab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#folder-view-monsters .folder-subtab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.monstersFilter = btn.getAttribute("data-subfilter") || "all";
        renderMonstersFolder();
      });
    });

    // Busca de Monstros
    document.getElementById("monsters-search-input")?.addEventListener("input", (e) => {
      state.monstersSearch = e.target.value.toLowerCase().trim();
      renderMonstersFolder();
    });

    // Subfiltros de Props
    document.querySelectorAll("#folder-view-props .folder-subtab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#folder-view-props .folder-subtab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.propsFilter = btn.getAttribute("data-subfilter") || "all";
        renderPropsFolder();
      });
    });

    // Busca de Props
    document.getElementById("props-search-input")?.addEventListener("input", (e) => {
      state.propsSearch = e.target.value.toLowerCase().trim();
      renderPropsFolder();
    });
  }

  function applyRolePermissions() {
    const isPlayer = (state.activeRole !== "gm");
    document.body.classList.toggle("mode-player", isPlayer);
    document.body.classList.toggle("mode-gm", !isPlayer);

    const deskBrandTitle = document.querySelector(".desk-brand-titles .brand-title");
    const deskBrandSub = document.querySelector(".desk-brand-titles .brand-sub");

    if (isPlayer) {
      // Jogador externo: Mantém a visualização antiga (Ficha de 3 colunas exclusiva do seu personagem)
      state.currentCharId = state.activeRole;
      state.activeFolder = "sheet";

      // Esconde as 3 abas de pastas de documentos
      const manilaTabs = document.querySelector(".manila-tabs-container");
      if (manilaTabs) manilaTabs.style.display = "none";

      // Esconde seletores administrativos de campanha e de troca de personagem
      const campSel = document.getElementById("cris-campaign-selector");
      if (campSel) campSel.style.display = "none";
      const charSel = document.getElementById("cris-char-selector");
      if (charSel) charSel.style.display = "none";

      // Esconde banner de voltar para as pastas
      const backBanner = document.getElementById("cris-folder-back-banner");
      if (backBanner) backBanner.style.display = "none";

      // Esconde todas as pastas de mestre
      const viewPlayers = document.getElementById("folder-view-players");
      if (viewPlayers) viewPlayers.style.display = "none";
      const viewMonsters = document.getElementById("folder-view-monsters");
      if (viewMonsters) viewMonsters.style.display = "none";
      const viewProps = document.getElementById("folder-view-props");
      if (viewProps) viewProps.style.display = "none";

      // Exibe a ficha de 3 colunas original
      const viewSheet = document.getElementById("folder-view-cris-sheet");
      if (viewSheet) viewSheet.style.display = "block";

      const c = state.characters[state.currentCharId];
      if (deskBrandTitle) deskBrandTitle.textContent = "ORDO REALITAS // FICHA PESSOAL";
      if (deskBrandSub) deskBrandSub.textContent = c ? `AGENTE ${c.name.toUpperCase()}` : "ACESSO INDIVIDUAL";

      populateCharacterSelector();
      loadCharacter(state.currentCharId);
    } else {
      // Modo Mestre: Acesso total às 3 pastas
      const manilaTabs = document.querySelector(".manila-tabs-container");
      if (manilaTabs) manilaTabs.style.display = "flex";

      const campSel = document.getElementById("cris-campaign-selector");
      if (campSel) campSel.style.display = "";
      const charSel = document.getElementById("cris-char-selector");
      if (charSel) charSel.style.display = "";

      const backBanner = document.getElementById("cris-folder-back-banner");
      if (backBanner) backBanner.style.display = "";

      if (deskBrandTitle) deskBrandTitle.textContent = "ORDO REALITAS // TERMINAL TÁTICO";
      if (deskBrandSub) deskBrandSub.textContent = "MESA DE DOSSIÊS DO MESTRE";

      populateCharacterSelector();
      switchFolder(state.activeFolder || "players");
    }
  }

  function switchFolder(folderName) {
    if (state.activeRole !== "gm") {
      // Bloqueio rigoroso: player NUNCA sai da ficha pessoal
      state.activeFolder = "sheet";
      const viewSheet = document.getElementById("folder-view-cris-sheet");
      if (viewSheet) viewSheet.style.display = "block";
      const viewPlayers = document.getElementById("folder-view-players");
      if (viewPlayers) viewPlayers.style.display = "none";
      const viewMonsters = document.getElementById("folder-view-monsters");
      if (viewMonsters) viewMonsters.style.display = "none";
      const viewProps = document.getElementById("folder-view-props");
      if (viewProps) viewProps.style.display = "none";
      return;
    }

    if (folderName !== "sheet") {
      state.previousFolder = folderName;
    }
    state.activeFolder = folderName;

    // Atualiza tabs do topo
    document.getElementById("tab-folder-players")?.classList.toggle("active", folderName === "players");
    document.getElementById("tab-folder-monsters")?.classList.toggle("active", folderName === "monsters");
    document.getElementById("tab-folder-props")?.classList.toggle("active", folderName === "props");

    // Mostra a view correta
    const views = {
      players: document.getElementById("folder-view-players"),
      monsters: document.getElementById("folder-view-monsters"),
      props: document.getElementById("folder-view-props"),
      sheet: document.getElementById("folder-view-cris-sheet")
    };

    for (const [key, el] of Object.entries(views)) {
      if (el) el.style.display = (key === folderName ? (key === "sheet" ? "block" : "flex") : "none");
    }

    if (folderName === "players") renderPlayersFolder();
    else if (folderName === "monsters") renderMonstersFolder();
    else if (folderName === "props") renderPropsFolder();
  }

  function updateFolderBadges() {
    // 1. Players count
    const camp = (state.campaigns || []).find(c => c.id === state.activeCampaignId);
    let pCount = 0;
    if (camp && Array.isArray(camp.players) && camp.players.length > 0) {
      pCount = camp.players.length;
    } else {
      pCount = Object.values(state.characters).filter(c => c.category === "player" || !c.category).length;
    }
    const bPlayers = document.getElementById("badge-players-count");
    if (bPlayers) bPlayers.textContent = pCount;

    // 2. Monsters count (Isolado estritamente pelo Sistema Ativo da Campanha)
    const activeSystemBook = window.BestiaryEngine ? window.BestiaryEngine.getActiveSystemBook(state) : "ordem_1_3";
    const allMonsters = window.BestiaryEngine
      ? window.BestiaryEngine.getFilteredThreats(state.characters, { state, systemBook: activeSystemBook, filter: "all" })
      : Object.values(state.characters).filter(c => c.category === "enemy" || c.category === "boss" || c.is_boss);
    const comuns = allMonsters.filter(c => c.category !== "boss" && !c.is_boss);
    const bosses = allMonsters.filter(c => c.category === "boss" || c.is_boss);
    const sahOnly = allMonsters.filter(c => c.sourceBook === "sobrevivendo_ao_horror");

    const bMonsters = document.getElementById("badge-monsters-count");
    if (bMonsters) bMonsters.textContent = allMonsters.length;
    const cMonAll = document.getElementById("count-monsters-all");
    if (cMonAll) cMonAll.textContent = allMonsters.length;
    const cMonCom = document.getElementById("count-monsters-comum");
    if (cMonCom) cMonCom.textContent = comuns.length;
    const cMonBoss = document.getElementById("count-monsters-boss");
    if (cMonBoss) cMonBoss.textContent = bosses.length;
    const subtabSah = document.getElementById("subtab-monsters-sah");
    if (subtabSah) {
      subtabSah.style.display = (activeSystemBook === "sobrevivendo_ao_horror") ? "inline-flex" : "none";
      const cMonSah = document.getElementById("count-monsters-sah");
      if (cMonSah) cMonSah.textContent = sahOnly.length;
    }

    // 3. Props count
    const allProps = Object.values(state.characters).filter(c => c.category === "prop");
    const npcs = allProps.filter(c => c.prop_category === "npc");
    const evids = allProps.filter(c => c.prop_category === "evidencia");
    const cens = allProps.filter(c => c.prop_category === "cenario");

    const bProps = document.getElementById("badge-props-count");
    if (bProps) bProps.textContent = allProps.length;
    const cPropAll = document.getElementById("count-props-all");
    if (cPropAll) cPropAll.textContent = allProps.length;
    const cPropNpc = document.getElementById("count-props-npc");
    if (cPropNpc) cPropNpc.textContent = npcs.length;
    const cPropEvid = document.getElementById("count-props-evidencia");
    if (cPropEvid) cPropEvid.textContent = evids.length;
    const cPropCen = document.getElementById("count-props-cenario");
    if (cPropCen) cPropCen.textContent = cens.length;
  }

  function renderPlayersFolder() {
    const grid = document.getElementById("players-dossiers-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const campSelector = document.getElementById("cris-campaign-selector");
    if (campSelector && state.activeCampaignId) {
      campSelector.value = state.activeCampaignId;
    }

    const camp = (state.campaigns || []).find(c => c.id === state.activeCampaignId);
    let players = [];
    if (camp && Array.isArray(camp.players) && camp.players.length > 0) {
      players = camp.players.map(id => state.characters[id]).filter(Boolean);
    } else {
      players = Object.values(state.characters).filter(c => c.category === "player" || !c.category);
    }

    updateFolderBadges();

    players.forEach(p => {
      const card = createPlayerDossierCard(p);
      grid.appendChild(card);
    });
  }

  function getCharacterReactiveBadge(char) {
    const currentPv = char.currentPv ?? char.hp ?? 20;
    const maxPv = char.maxPv ?? char.max_hp ?? 20;
    const currentSan = char.currentSan ?? char.san ?? 20;
    const maxSan = char.maxSan ?? char.max_san ?? 20;

    if (currentPv <= 0) return { text: "MORRENDO", cls: "badge-dying" };
    if (currentSan <= 0) return { text: "ENLOUQUECENDO", cls: "badge-crazy" };
    if (currentPv <= Math.floor(maxPv / 2)) return { text: "MACHUCADO", cls: "badge-hurt" };
    if (currentSan <= Math.floor(maxSan / 2)) return { text: "PERTURBADO", cls: "badge-disturbed" };
    return { text: "NORMAL", cls: "badge-normal" };
  }

  function createPlayerDossierCard(p) {
    const card = document.createElement("div");
    card.className = "player-dossier-card";
    card.setAttribute("data-player-id", p.id);

    const badge = getCharacterReactiveBadge(p);
    const pv = p.currentPv ?? p.hp ?? 20;
    const maxPv = p.maxPv ?? p.max_hp ?? 20;
    const san = p.currentSan ?? p.san ?? 20;
    const maxSan = p.maxSan ?? p.max_san ?? 20;
    const pe = p.currentPe ?? p.pe ?? 10;
    const maxPe = p.maxPe ?? p.max_pe ?? 10;

    const pvPct = Math.max(0, Math.min(100, (pv / (maxPv || 1)) * 100));
    const sanPct = Math.max(0, Math.min(100, (san / (maxSan || 1)) * 100));
    const pePct = Math.max(0, Math.min(100, (pe / (maxPe || 1)) * 100));

    const attrs = p.attributes || {};
    const agi = attrs.dex ?? attrs.AGI ?? 1;
    const for_ = attrs.str ?? attrs.FOR ?? 1;
    const int_ = attrs.int ?? attrs.INT ?? 1;
    const pre = attrs.pre ?? attrs.PRE ?? 1;
    const vig = attrs.con ?? attrs.VIG ?? 1;

    // Regra Oficial Ordem Paranormal 1.3 (p. 88): Defesa = 10 + AGI + Proteção; Esquiva = Defesa + Reflexos (se treinado); Bloqueio = RD Fortitude (se treinado)
    const def = p.defense ?? (10 + agi + (p.protectionDefense || 0) + (p.bonusDefense || 0));
    const reflSk = (p.skills || []).find(s => s.name === "Reflexos");
    const fortSk = (p.skills || []).find(s => s.name === "Fortitude");
    const dodge = (reflSk && (reflSk.bonus || 0) >= 5) ? (def + (reflSk.bonus || 0) + (reflSk.otherBonus || 0)) : def;
    const block = (fortSk && (fortSk.bonus || 0) >= 5) ? ((fortSk.bonus || 0) + (fortSk.otherBonus || 0)) : 0;

    // Ataques
    let attacksHtml = "";
    if (Array.isArray(p.attacks) && p.attacks.length > 0) {
      attacksHtml = p.attacks.slice(0, 3).map((att, idx) => `
        <button class="btn-quick-attack" data-char-id="${p.id}" data-attack-idx="${idx}" title="Rolar Teste de Acerto e Dano de ${escapeHtml(att.name)}">
          <span>⚔️ ${escapeHtml(att.name)}</span>
          <span class="att-dmg">${escapeHtml(att.damage || "1d6")}</span>
        </button>
      `).join("");
    } else {
      attacksHtml = '<span style="font-size: 10px; color: #6b7280; font-style: italic;">Nenhuma arma equipada</span>';
    }

    // Poderes / Rituais
    let powersHtml = "";
    const quickPowers = [...(p.powers || []).slice(0, 2), ...(p.rituals || []).slice(0, 2)];
    if (quickPowers.length > 0) {
      powersHtml = quickPowers.map(pw => `
        <button class="btn-quick-power" data-char-id="${p.id}" data-power-name="${escapeHtml(pw.name)}" title="Conjurar ${escapeHtml(pw.name)}">
          ⚡ ${escapeHtml(pw.name)} (${escapeHtml(pw.cost || pw.circle || "1 PE")})
        </button>
      `).join("");
    }

    card.innerHTML = `
      <div class="pd-head">
        <div class="pd-pfp-box">
          <img src="${p.sheetPictureURL || p.image || 'assets/thumbnails/' + p.id + '.webp'}" alt="${escapeHtml(p.name)}" onerror="this.src='assets/icon.svg'">
          <div class="pd-pfp-badge ${badge.cls}">${badge.text}</div>
        </div>
        <div class="pd-titles">
          <h3 class="pd-name">${escapeHtml(p.name)}</h3>
          <span class="pd-class">${escapeHtml(p.className || p.class || 'Agente')} • NEX ${escapeHtml(p.nex || '5%')}</span>
          <span class="pd-meta">${escapeHtml(p.backgroundName || p.origin || 'Origem')} • ${escapeHtml(p.speedMeters || 9)}m / ${escapeHtml(p.speedSquares || 6)}q • ${escapeHtml(p.patent || 'Agente')}</span>
        </div>
      </div>

      <div class="pd-vitals">
        <!-- PV -->
        <div class="pd-vital-row">
          <div class="vital-label-line">
            <span class="vital-tag-pv">VIDA (PV): <strong id="val-pv-${p.id}">${pv}</strong> / ${maxPv}</span>
            <div class="vital-steppers-wrap">
              <button class="btn-vital-step btn-step-pv-minus" data-char-id="${p.id}" data-op="-1">-</button>
              <input type="number" class="vital-num-in" id="in-pv-${p.id}" value="${pv}" min="0" max="${maxPv}">
              <button class="btn-vital-step btn-step-pv-plus" data-char-id="${p.id}" data-op="+1">+</button>
            </div>
          </div>
          <div class="vital-progress-bar">
            <div class="vital-bar-fill bar-pv" id="bar-pv-${p.id}" style="width: ${pvPct}%;"></div>
          </div>
        </div>

        <!-- SAN -->
        <div class="pd-vital-row">
          <div class="vital-label-line">
            <span class="vital-tag-san">SANIDADE (SAN): <strong id="val-san-${p.id}">${san}</strong> / ${maxSan}</span>
            <div class="vital-steppers-wrap">
              <button class="btn-vital-step btn-step-san-minus" data-char-id="${p.id}" data-op="-1">-</button>
              <input type="number" class="vital-num-in" id="in-san-${p.id}" value="${san}" min="0" max="${maxSan}">
              <button class="btn-vital-step btn-step-san-plus" data-char-id="${p.id}" data-op="+1">+</button>
            </div>
          </div>
          <div class="vital-progress-bar">
            <div class="vital-bar-fill bar-san" id="bar-san-${p.id}" style="width: ${sanPct}%;"></div>
          </div>
        </div>

        <!-- PE -->
        <div class="pd-vital-row">
          <div class="vital-label-line">
            <span class="vital-tag-pe">ESFORÇO (PE): <strong id="val-pe-${p.id}">${pe}</strong> / ${maxPe}</span>
            <div class="vital-steppers-wrap">
              <button class="btn-vital-step btn-step-pe-minus" data-char-id="${p.id}" data-op="-1">-</button>
              <input type="number" class="vital-num-in" id="in-pe-${p.id}" value="${pe}" min="0" max="${maxPe}">
              <button class="btn-vital-step btn-step-pe-plus" data-char-id="${p.id}" data-op="+1">+</button>
            </div>
          </div>
          <div class="vital-progress-bar">
            <div class="vital-bar-fill bar-pe" id="bar-pe-${p.id}" style="width: ${pePct}%;"></div>
          </div>
        </div>
      </div>

      <!-- Atributos -->
      <div class="pd-attrs-sigil">
        <div class="pd-attr-node" data-char-id="${p.id}" data-attr="AGI" data-val="${agi}" title="Rolar Teste de Agilidade">
          <span class="attr-node-sigla">AGI</span>
          <span class="attr-node-val">${agi}</span>
        </div>
        <div class="pd-attr-node" data-char-id="${p.id}" data-attr="FOR" data-val="${for_}" title="Rolar Teste de Força">
          <span class="attr-node-sigla">FOR</span>
          <span class="attr-node-val">${for_}</span>
        </div>
        <div class="pd-attr-node" data-char-id="${p.id}" data-attr="INT" data-val="${int_}" title="Rolar Teste de Intelecto">
          <span class="attr-node-sigla">INT</span>
          <span class="attr-node-val">${int_}</span>
        </div>
        <div class="pd-attr-node" data-char-id="${p.id}" data-attr="PRE" data-val="${pre}" title="Rolar Teste de Presença">
          <span class="attr-node-sigla">PRE</span>
          <span class="attr-node-val">${pre}</span>
        </div>
        <div class="pd-attr-node" data-char-id="${p.id}" data-attr="VIG" data-val="${vig}" title="Rolar Teste de Vigor">
          <span class="attr-node-sigla">VIG</span>
          <span class="attr-node-val">${vig}</span>
        </div>
      </div>

      <!-- Defesas -->
      <div class="pd-defenses-row">
        <div class="pd-def-item">DEF: <strong>${def}</strong></div>
        <div class="pd-def-item">ESQUIVA: <strong>${dodge}</strong></div>
        <div class="pd-def-item">BLOQUEIO: <strong>${block}</strong></div>
      </div>

      <!-- Ações Rápidas -->
      <div class="pd-quick-actions">
        <span class="quick-action-label">ATAQUES RÁPIDOS:</span>
        <div class="pd-attacks-list">${attacksHtml}</div>
        ${powersHtml ? `<span class="quick-action-label" style="margin-top: 4px;">PODERES & RITUAIS:</span><div class="pd-powers-list">${powersHtml}</div>` : ''}
      </div>

      <!-- Footer do Card -->
      <div class="pd-card-footer">
        <button class="btn-open-full-sheet" data-char-id="${p.id}">
          🔍 Abrir Ficha C.R.I.S Completa
        </button>
      </div>
    `;

    // Eventos de Vitais
    bindCardVitalsEvents(card, p);

    // Eventos de Atributos
    card.querySelectorAll(".pd-attr-node").forEach(node => {
      node.addEventListener("click", () => {
        const attr = node.getAttribute("data-attr");
        const val = parseInt(node.getAttribute("data-val"), 10) || 1;
        rollDossierAttribute(p, attr, val);
      });
    });

    // Eventos de Ataques Rápidos
    card.querySelectorAll(".btn-quick-attack").forEach(btn => {
      btn.addEventListener("click", () => {
        const attIdx = parseInt(btn.getAttribute("data-attack-idx"), 10);
        if (p.attacks && p.attacks[attIdx]) {
          rollDossierAttack(p, p.attacks[attIdx]);
        }
      });
    });

    // Eventos de Poderes Rápidos
    card.querySelectorAll(".btn-quick-power").forEach(btn => {
      btn.addEventListener("click", () => {
        const pName = btn.getAttribute("data-power-name");
        activateDossierPower(p, pName);
      });
    });

    // Abrir Ficha Completa
    card.querySelector(".btn-open-full-sheet")?.addEventListener("click", () => {
      openCharacterDetailedSheet(p.id);
    });

    return card;
  }

  function bindCardVitalsEvents(card, p) {
    const updateVital = (type, delta, absoluteVal = null) => {
      const maxKey = type === 'pv' ? 'maxPv' : (type === 'san' ? 'maxSan' : 'maxPe');
      const curKey = type === 'pv' ? 'currentPv' : (type === 'san' ? 'currentSan' : 'currentPe');
      const maxVal = p[maxKey] || 20;

      let newVal = absoluteVal !== null ? absoluteVal : ((p[curKey] || 0) + delta);
      newVal = Math.max(0, Math.min(maxVal, newVal));
      p[curKey] = newVal;

      // Atualiza DOM local do card
      const valEl = card.querySelector(`#val-${type}-${p.id}`);
      if (valEl) valEl.textContent = newVal;
      const inEl = card.querySelector(`#in-${type}-${p.id}`);
      if (inEl) inEl.value = newVal;
      const barEl = card.querySelector(`#bar-${type}-${p.id}`);
      if (barEl) barEl.style.width = `${Math.round((newVal / maxVal) * 100)}%`;

      // Atualiza badge reativo
      const badge = getCharacterReactiveBadge(p);
      const bEl = card.querySelector(".pd-pfp-badge");
      if (bEl) {
        bEl.className = `pd-pfp-badge ${badge.cls}`;
        bEl.textContent = badge.text;
      }

      // Sincroniza via BroadcastChannel
      if (state.broadcastChannel) {
        const vitalsPayload = {};
        if (type === 'pv') vitalsPayload.hp = newVal;
        if (type === 'san') vitalsPayload.san = newVal;
        if (type === 'pe') vitalsPayload.pe = newVal;

        state.broadcastChannel.postMessage({
          type: "CRIS_UPDATE_VITALS",
          characterId: p.id,
          vitals: vitalsPayload
        });
      }

      // Persiste no storage
      try {
        localStorage.setItem(`cris_char_${p.id}`, JSON.stringify(p));
      } catch (_) {}
    };

    // Steppers PV
    card.querySelector(".btn-step-pv-minus")?.addEventListener("click", () => updateVital('pv', -1));
    card.querySelector(".btn-step-pv-plus")?.addEventListener("click", () => updateVital('pv', +1));
    card.querySelector(`#in-pv-${p.id}`)?.addEventListener("change", (e) => updateVital('pv', 0, parseInt(e.target.value, 10)));

    // Steppers SAN
    card.querySelector(".btn-step-san-minus")?.addEventListener("click", () => updateVital('san', -1));
    card.querySelector(".btn-step-san-plus")?.addEventListener("click", () => updateVital('san', +1));
    card.querySelector(`#in-san-${p.id}`)?.addEventListener("change", (e) => updateVital('san', 0, parseInt(e.target.value, 10)));

    // Steppers PE
    card.querySelector(".btn-step-pe-minus")?.addEventListener("click", () => updateVital('pe', -1));
    card.querySelector(".btn-step-pe-plus")?.addEventListener("click", () => updateVital('pe', +1));
    card.querySelector(`#in-pe-${p.id}`)?.addEventListener("change", (e) => updateVital('pe', 0, parseInt(e.target.value, 10)));
  }

  function rollDossierAttribute(p, attr, val) {
    if (!window.CrisEngine) return;
    const res = window.CrisEngine.rollAttribute(Number(val) || 0, 0, 20);
    showRollToast(`${p.name} • ${attr}`, "TESTE DE ATRIBUTO", res);
    const diceVals = (res.dices || res.rolls || []).map(d => (typeof d === "object" ? d.val ?? d.value : d)).join(", ");
    appendBattleLogToStorage({
      author: p.name,
      typeKey: "roll-skill",
      title: `${p.name} rolou ${attr}`,
      body: `Dados: [${diceVals}]`,
      total: String(res.total),
      isCrit: Boolean(res.isCrit || res.isCritical)
    });
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "CRIS_ROLL",
        rollResult: res
      });
      state.broadcastChannel.postMessage({
        type: "BATTLE_LOG_ENTRY",
        author: p.name,
        typeKey: "roll-skill",
        title: `${p.name} rolou ${attr}`,
        body: `Dados: [${diceVals}]`,
        total: String(res.total),
        isCrit: Boolean(res.isCrit || res.isCritical)
      });
    }
  }

  function rollDossierAttack(p, att) {
    if (!window.CrisEngine) return;
    const execFn = window.CrisEngine.executeAttack || window.CrisEngine.rollAttack;
    if (!execFn) return;
    const res = execFn.call(window.CrisEngine, p, att);
    const atkRes = res.attackResult || res.attackRoll || res;
    const dmgRes = res.damageResult || res.damageRoll || null;
    const atkTotal = atkRes.total ?? res.totalAttack ?? res.total ?? 0;
    const dmgTotal = dmgRes ? dmgRes.total : (res.totalDamage ?? res.damageTotal ?? 0);
    const isCrit = Boolean(atkRes.isCritical || atkRes.isCrit || res.isCritical || res.isCrit);
    showRollToast(`${p.name} • ${att.name}`, "ATAQUE", atkRes, dmgRes, att);
    appendBattleLogToStorage({
      author: p.name,
      typeKey: "roll-attack",
      title: `${p.name} atacou com ${att.name}`,
      body: `Acerto: ${atkTotal} | Dano: ${dmgTotal} (${att.damageType || 'Físico'})`,
      total: String(atkTotal),
      isCrit: isCrit
    });
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "CRIS_ROLL",
        rollResult: res
      });
      state.broadcastChannel.postMessage({
        type: "BATTLE_LOG_ENTRY",
        author: p.name,
        typeKey: "roll-attack",
        title: `${p.name} atacou com ${att.name}`,
        body: `Acerto: ${atkTotal} | Dano: ${dmgTotal} (${att.damageType || 'Físico'})`,
        total: String(atkTotal),
        isCrit: isCrit
      });
    }
  }

  function activateDossierPower(p, powerName) {
    appendBattleLogToStorage({
      author: p.name,
      typeKey: "roll-power",
      title: `${p.name} ativou ${powerName}`,
      body: `Poder operacional ativado em campo.`,
      total: "OK",
      isCrit: false
    });
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "BATTLE_LOG_ENTRY",
        author: p.name,
        typeKey: "roll-power",
        title: `${p.name} ativou ${powerName}`,
        body: `Poder operacional ativado em campo.`,
        total: "OK",
        isCrit: false
      });
    }
  }

  function openCharacterDetailedSheet(charId) {
    if (state.activeRole !== "gm" && charId !== state.activeRole) {
      return;
    }
    state.previousFolder = state.activeFolder || "players";
    loadCharacter(charId);
    const char = state.characters[charId];
    const hintEl = document.getElementById("back-hint-entity-name");
    if (hintEl && char) {
      hintEl.textContent = `Dossiê Detalhado // ${char.name}`;
    }
    switchFolder("sheet");
  }

  // =========================================================================
  // 18. MONSTROS CATALOGUE (SUBPASTAS, BUSCA, ARRASTAR E INVOCAR)
  // =========================================================================

  function renderMonstersFolder() {
    const grid = document.getElementById("monsters-cards-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const activeSystemBook = window.BestiaryEngine ? window.BestiaryEngine.getActiveSystemBook(state) : "ordem_1_3";
    if (activeSystemBook !== "sobrevivendo_ao_horror" && state.monstersFilter === "sah") {
      state.monstersFilter = "all";
      document.querySelectorAll("#folder-view-monsters .folder-subtab-btn").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-subfilter") === "all");
      });
    }

    const filter = state.monstersFilter || "all";
    const search = state.monstersSearch || "";

    const filtered = window.BestiaryEngine
      ? window.BestiaryEngine.getFilteredThreats(state.characters, {
          state,
          systemBook: activeSystemBook,
          filter,
          search
        })
      : Object.values(state.characters).filter(m => m.category === "enemy" || m.category === "boss" || m.is_boss);

    updateFolderBadges();

    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #99907b; font-family: Oswald, sans-serif;">Nenhuma criatura encontrada para este filtro.</div>';
      return;
    }

    filtered.forEach((m, idx) => {
      const card = createMonsterCard(m, idx);
      grid.appendChild(card);
    });
  }

  function getEntityCleanDescription(ent, fallback) {
    if (!ent) return fallback;
    if (typeof ent.bioText === "string" && ent.bioText.trim()) return ent.bioText.trim();
    if (typeof ent.description === "string" && ent.description.trim()) return ent.description.trim();
    if (ent.description && typeof ent.description === "object") {
      const candidate = ent.description.history || ent.description.anotation || ent.description.goal || "";
      if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
    }
    if (typeof ent.details === "string" && ent.details.trim()) return ent.details.trim();
    if (typeof ent.role === "string" && ent.role.trim()) return ent.role.trim();
    return fallback;
  }

  function createMonsterCard(m, idx = 0) {
    const card = document.createElement("div");
    card.className = "monster-catalogue-card stitch-monster-card";
    card.setAttribute("draggable", "true");
    card.setAttribute("data-monster-id", m.id);

    // Drag & Drop
    card.addEventListener("dragstart", (e) => {
      const dragPayload = JSON.stringify({
        type: "spawn_token",
        charId: m.id,
        name: m.name,
        category: m.category || "enemy"
      });
      e.dataTransfer.setData("text/plain", dragPayload);
      e.dataTransfer.setData("application/json", dragPayload);
      e.dataTransfer.effectAllowed = "copy";
      try {
        localStorage.setItem("ordem_active_drag_token", dragPayload);
      } catch (_) {}
    });

    const isBoss = (m.category === "boss" || m.is_boss);
    const elem = m.element || "Medo";
    const elemLower = elem.toLowerCase();
    const hp = m.currentPv ?? m.hp ?? 60;
    const maxHp = m.maxPv ?? m.max_hp ?? hp;
    const def = m.defense ?? 15;
    const vdRaw = String(m.threat || "").replace(/^VD\s*/i, "").trim();
    const vdLabel = vdRaw ? `VD ${vdRaw}` : (m.vd !== undefined ? `VD ${m.vd}` : (isBoss ? "VD 320" : "VD 40"));
    const dpInfo = window.BestiaryEngine
      ? window.BestiaryEngine.formatDisturbingPresenceBadge(m)
      : { hasPresence: Boolean(m.disturbingPresence), label: m.disturbingPresence ? `DT ${m.disturbingPresence.dt}` : "Realidade", detail: "" };
    const codePrefix = m.threatGroup === "reliquia" ? "REL" : (m.threatGroup === "realidade" || m.threatGroup === "animal" ? "REA" : "CRI");
    const codeRef = `#${codePrefix}-${String(idx + 1).padStart(2, '0')}`;
    const hasEnigma = window.BestiaryEngine ? window.BestiaryEngine.hasActiveEnigmaConfig(m) : Boolean(m.enigmaOfFear);
    const isEnigmaSolved = Boolean(m.enigmaSolved);
    const sahPill = m.sourceBook === "sobrevivendo_ao_horror" ? '<span class="bestiary-sah-badge">SaH</span>' : '';
    const enigmaPill = hasEnigma
      ? `<span class="bestiary-enigma-badge ${isEnigmaSolved ? 'is-solved' : ''}" title="${escapeHtml(m.enigmaOfFear || '')}">${isEnigmaSolved ? '🔓 RESOLVIDO' : '🔒 ENIGMA'}</span>`
      : '';
    const subHeaderLabel = m.threatGroup === "reliquia"
      ? "RELÍQUIA DA CALAMIDADE // OUTRO LADO"
      : (m.threatGroup === "realidade" ? "AMEAÇA DA REALIDADE // CAMPO"
        : (m.threatGroup === "animal" ? "FAUNA HOSTIL // REALIDADE" : (isBoss ? "AMEAÇA SUPREMA // OUTRO LADO" : "CRIATURA PARANORMAL // CAMPO")));

    let attacksDesc = "";
    if (Array.isArray(m.attacks) && m.attacks.length > 0) {
      attacksDesc = m.attacks.slice(0, 2).map(a => `
        <div class="stitch-m-atk-row">
          <span class="m-atk-name">${escapeHtml(a.name)}</span>
          <span class="m-atk-dmg">${escapeHtml(a.testDice ? `${a.testDice}d20+${a.bonus || 0} • ` : '')}${escapeHtml(a.damage || '2d8')}</span>
        </div>
      `).join("");
    } else {
      const cleanDesc = getEntityCleanDescription(m, "Manifestação hostil catalogada nos arquivos da Ordo Realitas.");
      attacksDesc = `<div class="stitch-m-desc-line">${escapeHtml(cleanDesc.slice(0, 120))}${cleanDesc.length > 120 ? '...' : ''}</div>`;
    }
    const enigmaBox = hasEnigma && m.enigmaOfFear
      ? `<div class="stitch-enigma-callout ${isEnigmaSolved ? 'is-solved' : ''}"><strong>${isEnigmaSolved ? '🔓 Enigma Resolvido:' : '🔒 Enigma de Medo:'}</strong> ${escapeHtml(m.enigmaOfFear.slice(0, 115))}${m.enigmaOfFear.length > 115 ? '...' : ''}</div>`
      : '';
    const enigmaActionBtnHtml = hasEnigma
      ? `<div style="display:flex; gap:5px; width:100%;">
          <button type="button" class="btn-card-enigma-quick btn-toggle-card-enigma ${isEnigmaSolved ? 'is-solved' : ''}" style="flex:1;" title="${isEnigmaSolved ? 'Reativar Enigma e restaurar buffs' : 'Marcar Enigma como Resolvido e desativar buffs da criatura'}">
            ${isEnigmaSolved ? '✅ Enigma Resolvido (Buffs OFF)' : '🔓 Resolver Enigma (Desativar Buffs)'}
          </button>
          <button type="button" class="btn-card-enigma-quick btn-cfg-card-enigma" style="width:auto; padding:6px 9px;" title="Editar Enigma de Medo e Buffs">⚙️</button>
        </div>`
      : `<button type="button" class="btn-card-enigma-quick is-add btn-cfg-card-enigma" title="Adicionar um Enigma de Medo customizado e seus buffs nesta ameaça">
          🔒 + Configurar Enigma de Medo
        </button>`;

    card.innerHTML = `
      <div class="stitch-m-banner">
        <img src="${m.sheetPictureURL || m.image || 'assets/thumbnails/' + m.id + '.webp'}" alt="${escapeHtml(m.name)}" onerror="this.src='assets/thumbnails/carnical_preto_da_morte.webp'">
        <div class="stitch-m-banner-grad"></div>
        <div class="stitch-m-top-pills">
          <span class="m-pill-elem elem-${elemLower}">${escapeHtml(elem)}</span>
          <span class="m-pill-tier ${isBoss ? 'is-boss' : ''}">${isBoss ? (m.threatGroup === 'reliquia' ? 'RELÍQUIA' : 'CHEFE') : escapeHtml(m.size || 'MÉDIO')}</span>
          ${sahPill}
          ${enigmaPill}
        </div>
        <span class="stitch-m-vd-badge">${escapeHtml(vdLabel)}</span>
      </div>

      <div class="stitch-m-body">
        <div class="stitch-m-title-row">
          <h4 class="monster-name">${escapeHtml(m.name)}</h4>
          <span class="stitch-m-code">${codeRef}</span>
        </div>
        <div class="stitch-m-sub">${subHeaderLabel}</div>

        <div class="stitch-m-stats-grid">
          <div class="m-stat-box">
            <span class="ms-lbl">PONTOS DE VIDA</span>
            <strong class="ms-val is-pv">${hp}/${maxHp}</strong>
          </div>
          <div class="m-stat-box">
            <span class="ms-lbl">DEFESA TÁTICA</span>
            <strong class="ms-val is-def">${def}</strong>
          </div>
          <div class="m-stat-box" title="${escapeHtml(dpInfo.detail || '')}">
            <span class="ms-lbl">PRESENÇA DT</span>
            <strong class="ms-val is-dt">${escapeHtml(dpInfo.label)}</strong>
          </div>
        </div>

        <div class="monster-attacks-preview stitch-m-atks-box">
          ${attacksDesc}
          ${enigmaBox}
        </div>

        <div class="stitch-m-actions">
          <button class="btn-spawn-map stitch-btn-invoke-full" data-char-id="${m.id}" title="Invocar token imediatamente no mapa ativo da mesa">
            <span class="material-symbols-outlined">add_circle</span>
            <span>Invocar na Mesa</span>
          </button>
          <div class="stitch-m-sec-btns">
            <button class="btn-view-monster-sheet" data-char-id="${m.id}" title="Ver Ficha C.R.I.S Completa">
              <span class="material-symbols-outlined">visibility</span>
              <span>Abrir Ficha</span>
            </button>
            <button class="btn-roll-monster-atk" data-char-id="${m.id}" title="Rolar Ataque Rápido da Criatura">
              <span class="material-symbols-outlined">casino</span>
              <span>Rolar Ataque</span>
            </button>
          </div>
          ${enigmaActionBtnHtml}
        </div>
      </div>
    `;

    card.querySelector(".btn-toggle-card-enigma")?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (window.BestiaryEngine) {
        window.BestiaryEngine.toggleEnigmaSolved(m);
        syncEntityEnigmaFromCris(m);
        renderMonstersFolder();
      }
    });

    card.querySelector(".btn-cfg-card-enigma")?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (window.BestiaryEngine) {
        window.BestiaryEngine.openEnigmaConfigModal(m, (updated) => {
          syncEntityEnigmaFromCris(updated);
          renderMonstersFolder();
        });
      }
    });

    card.querySelector(".btn-spawn-map")?.addEventListener("click", () => {
      spawnEntityOnTabletop(m.id, m.name);
    });

    card.querySelector(".btn-view-monster-sheet")?.addEventListener("click", () => {
      openCharacterDetailedSheet(m.id);
    });

    card.querySelector(".btn-roll-monster-atk")?.addEventListener("click", () => {
      const firstAtk = (Array.isArray(m.attacks) && m.attacks[0]) || { name: "Ataque Paranormal", bonus: 10, damage: "2d8+4", critical: 20, critMult: 2, damageType: elem };
      rollDossierAttack(m, firstAtk);
    });

    return card;
  }

  // =========================================================================
  // 19. PROPS CATALOGUE (NPCS, EVIDÊNCIAS, ASSETS DE CENÁRIO)
  // =========================================================================

  function renderPropsFolder() {
    const grid = document.getElementById("props-cards-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const allProps = Object.values(state.characters).filter(c => c.category === "prop");
    const filter = state.propsFilter || "all";
    const search = state.propsSearch || "";

    const filtered = allProps.filter(p => {
      // Subpasta
      if (filter !== "all" && p.prop_category !== filter) return false;
      // Busca
      if (search) {
        const descStr = getEntityCleanDescription(p, "");
        const q = `${p.name} ${p.prop_category || ''} ${p.role || ''} ${descStr}`.toLowerCase();
        if (!q.includes(search)) return false;
      }
      return true;
    });

    updateFolderBadges();

    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #99907b; font-family: Oswald, sans-serif;">Nenhum item ou NPC encontrado para este filtro.</div>';
      return;
    }

    filtered.forEach((p, idx) => {
      const card = createPropCard(p, idx);
      grid.appendChild(card);
    });
  }

  function createPropCard(p, idx = 0) {
    const card = document.createElement("div");
    card.className = "prop-catalogue-card stitch-prop-card";
    card.setAttribute("draggable", "true");
    card.setAttribute("data-prop-id", p.id);

    // Drag & Drop
    card.addEventListener("dragstart", (e) => {
      const dragPayload = JSON.stringify({
        type: "spawn_token",
        charId: p.id,
        name: p.name,
        category: "prop"
      });
      e.dataTransfer.setData("text/plain", dragPayload);
      e.dataTransfer.setData("application/json", dragPayload);
      e.dataTransfer.effectAllowed = "copy";
      try {
        localStorage.setItem("ordem_active_drag_token", dragPayload);
      } catch (_) {}
    });

    const sub = p.prop_category || "cenario";
    const cleanDesc = getEntityCleanDescription(p, "Recurso de cena ou elemento investigativo catalogado pela Ordo Realitas.");
    const codePrefix = sub === "npc" ? "NPC" : (sub === "evidencia" ? "EVID" : "PROP");
    const codeRef = `#${codePrefix}-${String(idx + 1).padStart(2, '0')}`;
    let subBadge = "";
    if (sub === "npc") subBadge = '<span class="prop-subtype-badge subtype-npc">NPC // ALIADO</span>';
    else if (sub === "evidencia") subBadge = '<span class="prop-subtype-badge subtype-evidencia">PISTA // EVIDÊNCIA</span>';
    else subBadge = '<span class="prop-subtype-badge subtype-cenario">ASSET DE CENÁRIO</span>';

    card.innerHTML = `
      <div class="stitch-prop-banner">
        <img src="${p.sheetPictureURL || p.image || 'assets/thumbnails/' + p.id + '.webp'}" alt="${escapeHtml(p.name)}" onerror="this.src='assets/thumbnails/diario_de_deus.webp'">
        <span class="stitch-prop-corner-tag">${codeRef}</span>
      </div>

      <div class="stitch-prop-body">
        <div class="stitch-prop-head">
          <h4 class="prop-name">${escapeHtml(p.name)}</h4>
          ${subBadge}
        </div>

        <div class="prop-desc-block stitch-prop-desc">
          ${escapeHtml(cleanDesc.slice(0, 140))}${cleanDesc.length > 140 ? '...' : ''}
        </div>

        <div class="monster-actions-bottom">
          <button class="btn-spawn-map stitch-btn-invoke-full" data-char-id="${p.id}" title="Adicionar este asset ou NPC ao mapa ativo">
            <span class="material-symbols-outlined">add_circle</span>
            <span>Invocar na Mesa</span>
          </button>
        </div>
      </div>
    `;

    // Botão Invocar na Mesa
    card.querySelector(".btn-spawn-map")?.addEventListener("click", () => {
      spawnEntityOnTabletop(p.id, p.name);
    });

    return card;
  }

  function spawnEntityOnTabletop(charId, name) {
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({
        type: "SPAWN_TOKEN_FROM_EXTERNAL",
        charId: charId
      });
    }
    // Feedback visual
    const toast = document.createElement("div");
    toast.className = "cris-spawn-toast";
    toast.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: #15803d; color: #fff; padding: 10px 18px; border-radius: 6px; font-family: Oswald, sans-serif; font-size: 13px; font-weight: 700; box-shadow: 0 4px 16px rgba(0,0,0,0.8); z-index: 9999; animation: toastIn 0.3s ease;";
    toast.innerHTML = `✅ <strong>${escapeHtml(name)}</strong> invocado com sucesso no mapa da mesa!`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.4s ease";
      setTimeout(() => toast.remove(), 400);
    }, 2200);
  }


  // Exposição global para integração e testes
  window.state = state;
  window.saveLocalChar = function (id, charObj) {
    if (id && charObj) state.characters[id] = charObj;
    saveCurrentCharacterLocal();
    if (state.currentChar && (!id || state.currentChar.id === id)) {
      renderVitals();
      renderDefenses();
      if (state.activeTab === "inventory") renderInventoryPane();
      if (state.activeTab === "rituals") renderRitualsPane();
      if (state.activeTab === "abilities") renderAbilitiesPane();
    }
  };
  window.broadcastCharUpdate = broadcastCharUpdate;
  window.addBattleLogEntry = function (author, typeKey, title, body, total, isCrit) {
    const entry = {
      author: author || "Sistema",
      typeKey: typeKey || "chat-msg",
      title: title || "",
      body: body || "",
      total: total || "",
      isCrit: Boolean(isCrit),
      timeStr: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      timestamp: Date.now()
    };
    appendBattleLogToStorage(entry);
    if (state.broadcastChannel) {
      state.broadcastChannel.postMessage({ type: "BATTLE_LOG_ENTRY", ...entry });
    }
  };
  window.refreshActiveDossierConditions = function (charId) {
    if (!state.currentChar || (charId && state.currentChar.id !== charId)) return;
    loadCharacter(state.currentChar.id);
  };

  window.crisSheet = {
    state,
    init,
    loadCharacter,
    handleActivatePower,
    handleCastRitual,
    appendBattleLogToStorage,
    switchFolder,
    applyRolePermissions,
    renderPlayersFolder,
    renderMonstersFolder,
    renderPropsFolder,
    spawnEntityOnTabletop
  };

  // Ponte oficial para o módulo ArsenalEngine no Terminal C.R.I.S
  window.ArsenalHostBridge = {
    getCharacter() {
      return state.currentChar;
    },
    onCharacterUpdated(char) {
      if (!char) return;
      renderInventoryPane();
      renderAttacksPane();
      renderDefenses();
      renderSkillsTable();
      saveCurrentCharacterLocal();
    },
    openManualItemModal() {
      openItemModal();
    },
    showFeedback(msg) {
      const toast = document.createElement("div");
      toast.style.cssText = "position:fixed; bottom:20px; right:20px; background:#0f172a; border:1px solid #f5c451; color:#f5c451; padding:10px 16px; border-radius:6px; font-family:Inter,sans-serif; font-size:12px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.8); z-index:13000;";
      toast.textContent = msg;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2600);
    }
  };

  // Inicialização no DOM
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
