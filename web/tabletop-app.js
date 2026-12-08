/**
 * ORDEM PARANORMAL - TABLETOP APP CONTROLLER (CELLBIT & C.R.I.S ENGINE)
 * Full management of the VTT tactical battlemap, 3-page interactive dossiers,
 * GM vs Player token permissions, dynamic "L" shaped CAMs HUD with Cellbit stream overlay,
 * WebRTC webcam & audio input, token spawner modal, notes auto-save, and multi-campaigns.
 */

(function () {
  'use strict';

  // Application State
  const state = {
    mode: 'gm', // 'gm' or character_id (e.g. 'arthur_cervero')
    isAuthorizedGM: false, // Confirmado pelo servidor na entrada da sala
    activeCampaignId: 'osnf',
    activeScenarioId: 'chale_carpazinha',
    activeDossierId: 'arthur_cervero',
    activeDossierCategory: 'player', // 'player', 'enemy', 'boss', 'notes', 'prop'
    activeDossierPage: 1,
    activeSubtabs: {
      page2: 'pericias',
      page3: 'habilidades'
    },
    crisFilters: {
      attacks: '',
      abilities: '',
      rituals: '',
      inventory: ''
    },
    data: null,
    canvasEngine: null,
    scenarioStates: {}, // caches non-player tokens and changes per scenario
    mediaStream: null,
    isCamActive: false,
    isMicMuted: false,
    audioContext: null,
    analyser: null,
    // WebRTC Peer Mesh & Audio Streaming State
    peerConnections: new Map(),
    remoteStreams: new Map(),
    audioElements: new Map(),
    activeRoomMembersList: [],
    privateAudioTargets: null,
    myClientId: null,
    // Google Meet Workspace Layout & Call State
    meetLayout: 'sidebar', // 'sidebar' | 'bottom' | 'focus'
    isHandRaised: false,
    isSpeaking: false,
    activeCallMembers: null
  };

  // Expose state and dom for tests and extensions
  window.TabletopState = state;
  window.TabletopMessageHandlers = window.TabletopMessageHandlers || [];
  window.registerTabletopMessageHandler = function(fn) {
    if (typeof fn === 'function') window.TabletopMessageHandlers.push(fn);
  };

  // DOM Elements cache
  const dom = {};
  window.TabletopDom = dom;

  function initElements() {
    dom.campaignSelector = document.getElementById('campaign-selector');
    dom.btnManageCampaigns = document.getElementById('btn-manage-campaigns');
    dom.roleSwitcher = document.getElementById('role-switcher');
    dom.gmLayerControls = document.getElementById('gm-layer-controls');
    dom.btnToggleGrid = document.getElementById('btn-toggle-grid');
    dom.btnQuickDice = document.getElementById('btn-quick-dice');

    // Scenario Folder Elements (C.R.I.S Style)
    dom.btnOpenScenariosDrawer = document.getElementById('btn-open-scenarios-drawer');
    dom.activeScenarioName = document.getElementById('active-scenario-name');
    dom.scenarioCountBadge = document.getElementById('scenario-count-badge');
    dom.btnPlayerFormation = document.getElementById('btn-player-formation');

    dom.modalScenariosDrawer = document.getElementById('modal-scenarios-drawer');
    dom.scenariosModalCampName = document.getElementById('scenarios-modal-camp-name');
    dom.btnCloseScenarios = document.getElementById('btn-close-scenarios');
    dom.btnOpenCreateScenario = document.getElementById('btn-open-create-scenario');
    dom.scenariosCardsContainer = document.getElementById('scenarios-cards-container');

    dom.modalCreateScenario = document.getElementById('modal-create-scenario');
    dom.btnCloseCreateScenario = document.getElementById('btn-close-create-scenario');
    dom.newScenarioTitle = document.getElementById('new-scenario-title');
    dom.newScenarioMapSelect = document.getElementById('new-scenario-map-select');
    dom.newScenarioFileInput = document.getElementById('new-scenario-file-input');
    dom.newScenarioGrid = document.getElementById('new-scenario-grid');
    dom.btnConfirmCreateScenario = document.getElementById('btn-confirm-create-scenario');

    // Floating Token Quick Action HUD & Context Menu
    dom.tokenFloatingHud = document.getElementById('token-floating-hud');
    dom.tfNameTag = document.getElementById('tf-name-tag');
    dom.tfBtnVisibility = document.getElementById('tf-btn-visibility');
    dom.tfBtnRotate = document.getElementById('tf-btn-rotate');
    dom.tfBtnDuplicate = document.getElementById('tf-btn-duplicate');
    dom.tfBtnSheet = document.getElementById('tf-btn-sheet');
    dom.tfBtnDelete = document.getElementById('tf-btn-delete');

    dom.tokenContextMenu = document.getElementById('token-context-menu');
    dom.tcmHeaderName = document.getElementById('tcm-header-name');
    dom.tcmBtnCustomVital = document.getElementById('tcm-btn-custom-vital');
    dom.tcmToggleVis = document.getElementById('tcm-toggle-vis');
    dom.tcmVisText = document.getElementById('tcm-vis-text');
    dom.tcmRotate = document.getElementById('tcm-rotate');
    dom.tcmDuplicate = document.getElementById('tcm-duplicate');
    dom.tcmOpenSheet = document.getElementById('tcm-open-sheet');
    dom.tcmCenterCam = document.getElementById('tcm-center-cam');
    dom.tcmDelete = document.getElementById('tcm-delete');

    // Sidebar & Folders
    dom.sidebarDocs = document.getElementById('sidebar-docs');
    dom.btnCollapseSidebar = document.getElementById('btn-collapse-sidebar');
    dom.btnPopoutCris = document.getElementById('btn-popout-cris');
    dom.btnExpandSidebar = document.getElementById('btn-expand-sidebar');
    dom.folderTabs = document.querySelectorAll('.folder-tab');
    dom.rosterPills = document.getElementById('roster-pills');
    dom.dossierCard = document.getElementById('dossier-card');
    dom.fieldNotesView = document.getElementById('field-notes-view');
    dom.notesTextarea = document.getElementById('notes-textarea');
    dom.notesSaveBadge = document.getElementById('notes-save-badge');

    dom.folderBadge = document.getElementById('folder-badge');
    dom.dossierCharName = document.getElementById('dossier-char-name');
    dom.dossierCharClass = document.getElementById('dossier-char-class');
    dom.pageTabs = document.querySelectorAll('.cris-page-nav .page-tab');
    dom.pages = document.querySelectorAll('.dossier-page');

    // C.R.I.S Page 1 Elements (Perfil, Sigilo, Métricas, Vitais, Defesas)
    dom.dossierPhotoImg = document.getElementById('dossier-photo-img');
    dom.dossierCharNameLine = document.getElementById('dossier-char-name-line');
    dom.dossierOriginLine = document.getElementById('dossier-origin-line');

    dom.sigilAgi = document.getElementById('sigil-agi-val');
    dom.sigilFor = document.getElementById('sigil-for-val');
    dom.sigilInt = document.getElementById('sigil-int-val');
    dom.sigilPre = document.getElementById('sigil-pre-val');
    dom.sigilVig = document.getElementById('sigil-vig-val');
    dom.sigilNodes = document.querySelectorAll('.sigil-attr-node');

    dom.metricNex = document.getElementById('metric-nex');
    dom.metricPeTurno = document.getElementById('metric-pe-turno');
    dom.metricSpeed = document.getElementById('metric-speed');

    dom.fillVida = document.getElementById('fill-vida');
    dom.textVida = document.getElementById('text-vida');
    dom.fillSan = document.getElementById('fill-san');
    dom.textSan = document.getElementById('text-san');
    dom.fillPe = document.getElementById('fill-pe');
    dom.textPe = document.getElementById('text-pe');
    dom.vitalBtns = document.querySelectorAll('.vital-btn');

    dom.crisDefVal = document.getElementById('cris-def-val');
    dom.crisDefCalc = document.getElementById('cris-def-calc');
    dom.crisBlockVal = document.getElementById('cris-block-val');
    dom.crisDodgeVal = document.getElementById('cris-dodge-val');

    // Condition Marks & Death/Madness Modes
    dom.deathMarks = [
      document.getElementById('death-mark-0'),
      document.getElementById('death-mark-1'),
      document.getElementById('death-mark-2')
    ];
    dom.madnessMarks = [
      document.getElementById('madness-mark-0'),
      document.getElementById('madness-mark-1'),
      document.getElementById('madness-mark-2')
    ];
    dom.btnToggleDeathMode = document.getElementById('btn-toggle-death-mode');
    dom.btnToggleMadnessMode = document.getElementById('btn-toggle-madness-mode');

    // C.R.I.S Roll Toast Elements
    dom.crisRollToast = document.getElementById('cris-roll-toast');
    dom.crtTitle = document.getElementById('crt-title');
    dom.crtBadge = document.getElementById('crt-badge');
    dom.crtDicePool = document.getElementById('crt-dice-pool');
    dom.crtTotal = document.getElementById('crt-total');
    dom.crtDamageBlock = document.getElementById('crt-damage-block');
    dom.crtDmgFormula = document.getElementById('crt-dmg-formula');
    dom.crtDmgPool = document.getElementById('crt-dmg-pool');
    dom.crtDmgVal = document.getElementById('crt-dmg-val');
    dom.crtDmgMultBadge = document.getElementById('crt-dmg-mult-badge');

    // C.R.I.S Page 2 Elements (Perícias & Combate)
    dom.crisSubtabs = document.querySelectorAll('.cris-subtab-btn');
    dom.crisSkillsRows = document.getElementById('cris-skills-rows');
    dom.filterAttacksInput = document.getElementById('filter-attacks-input');
    dom.inputFreeRoll = document.getElementById('input-free-roll');
    dom.btnFreeRollExec = document.getElementById('btn-free-roll-exec');
    dom.btnNewAttack = document.getElementById('btn-new-attack');
    dom.crisAttacksList = document.getElementById('cris-attacks-list');

    // C.R.I.S Page 3 Elements (Habilidades & Rituais)
    dom.filterAbilitiesInput = document.getElementById('filter-abilities-input');
    dom.btnAddAbility = document.getElementById('btn-add-ability');
    dom.btnNewAbility = document.getElementById('btn-new-ability');
    dom.crisAbilitiesList = document.getElementById('cris-abilities-list');

    dom.crisRitualsDt = document.getElementById('cris-rituals-dt');
    dom.btnAddRitual = document.getElementById('btn-add-ritual');
    dom.filterRitualsInput = document.getElementById('filter-rituals-input');
    dom.btnNewRitual = document.getElementById('btn-new-ritual');
    dom.crisRitualsList = document.getElementById('cris-rituals-list');

    // C.R.I.S Page 4 Elements (Inventário)
    dom.filterInventoryInput = document.getElementById('filter-inventory-input');
    dom.btnAddInventoryItem = document.getElementById('btn-add-inventory-item');
    dom.invPrestigeVal = document.getElementById('inv-prestige-val');
    dom.invPatentVal = document.getElementById('inv-patent-val');
    dom.limCat1 = document.getElementById('lim-cat-1');
    dom.limCat2 = document.getElementById('lim-cat-2');
    dom.limCat3 = document.getElementById('lim-cat-3');
    dom.limCat4 = document.getElementById('lim-cat-4');
    dom.curCat1 = document.getElementById('cur-cat-1');
    dom.curCat2 = document.getElementById('cur-cat-2');
    dom.curCat3 = document.getElementById('cur-cat-3');
    dom.curCat4 = document.getElementById('cur-cat-4');
    dom.invCreditVal = document.getElementById('inv-credit-val');
    dom.invLoadCur = document.getElementById('inv-load-cur');
    dom.invLoadMax = document.getElementById('inv-load-max');
    dom.btnCatAddPills = document.querySelectorAll('.btn-cat-add');
    dom.crisInventoryItems = document.getElementById('cris-inventory-items');

    // C.R.I.S Page 5 Elements (Detalhes & Histórico)
    dom.descAge = document.getElementById('desc-age');
    dom.descGender = document.getElementById('desc-gender');
    dom.descHeight = document.getElementById('desc-height');
    dom.descWeight = document.getElementById('desc-weight');
    dom.descBlood = document.getElementById('desc-blood');
    dom.descBackstory = document.getElementById('desc-backstory');
    dom.descMotivation = document.getElementById('desc-motivation');
    dom.descNightmare = document.getElementById('desc-nightmare');
    dom.descConnections = document.getElementById('desc-connections');
    dom.agentNotesTextarea = document.getElementById('agent-notes-textarea');

    // C.R.I.S Creator Modal
    dom.modalCrisCreator = document.getElementById('modal-cris-creator');
    dom.crisCreatorTitle = document.getElementById('cris-creator-title');
    dom.btnCloseCrisCreator = document.getElementById('btn-close-cris-creator');
    dom.crisCreatorForm = document.getElementById('cris-creator-form');
    dom.crisCreatorType = document.getElementById('cris-creator-type');
    dom.lblCreatorName = document.getElementById('lbl-creator-name');
    dom.crisInputName = document.getElementById('cris-input-name');
    dom.crisCreatorDynamicFields = document.getElementById('cris-creator-dynamic-fields');

    // Player Quick Actions (Bottom tray)
    dom.playerActionTray = document.getElementById('player-action-tray');
    dom.actionButtonsList = document.getElementById('action-buttons-list');

    // Viewport & CAMs
    dom.viewportContainer = document.getElementById('viewport-container');
    dom.canvas = document.getElementById('tabletop-canvas');
    dom.camsTopRow = document.getElementById('cams-top-row');
    dom.camsRightColumn = document.getElementById('cams-right-column');

    // Google Meet Workspace Elements
    dom.meetStageRoot = document.getElementById('meet-stage-root');
    dom.meetWorkspace = document.getElementById('meet-workspace');
    dom.meetTopBanner = document.getElementById('meet-top-banner');
    dom.meetBottomScenarioTitle = document.getElementById('meet-bottom-scenario-title');
    dom.meetBannerScenarioTitle = document.getElementById('meet-banner-scenario-title');
    dom.meetActiveRoleTag = document.getElementById('meet-active-role-tag');
    dom.btnMeetLayoutToggle = document.getElementById('btn-meet-layout-toggle');
    dom.meetLayoutLabel = document.getElementById('meet-layout-label');
    dom.btnMeetPinMap = document.getElementById('btn-meet-pin-map');
    dom.btnMeetFullscreen = document.getElementById('btn-meet-fullscreen');
    dom.meetParticipantsContainer = document.getElementById('meet-participants-container');
    dom.meetTilesGrid = document.getElementById('cams-right-column');
    dom.meetStripCount = document.getElementById('meet-strip-count');
    dom.btnMeetMinimizeStrip = document.getElementById('btn-meet-minimize-strip');
    dom.meetClockTime = document.getElementById('meet-clock-time');

    // Google Meet Bottom Controls
    dom.meetBottomControls = document.getElementById('meet-bottom-controls');
    dom.btnMeetMic = document.getElementById('btn-meet-mic');
    dom.btnMeetCam = document.getElementById('btn-meet-cam');
    dom.btnMeetHand = document.getElementById('btn-meet-hand');
    dom.btnMeetPresent = document.getElementById('btn-meet-present');
    dom.btnMeetDice = document.getElementById('btn-meet-dice');
    dom.meetQuickDiceBar = document.getElementById('meet-quick-dice-bar');
    dom.btnMeetReactions = document.getElementById('btn-meet-reactions');
    dom.meetReactionsPicker = document.getElementById('meet-reactions-picker');
    dom.meetFloatingEmojisContainer = document.getElementById('meet-floating-emojis-container');
    dom.btnMeetPeoplePill = document.getElementById('btn-meet-people-pill');
    dom.btnMeetChatPill = document.getElementById('btn-meet-chat-pill');
    dom.meetChatBadge = document.getElementById('meet-chat-badge');
    dom.btnMeetSettingsPill = document.getElementById('btn-meet-settings-pill');
    dom.meetBadgeCount = document.getElementById('meet-badge-count');

    // Side Drawer (Battle Log & Chat)
    dom.meetBattleLogDrawer = document.getElementById('meet-battle-log-drawer');
    dom.battleLogEntries = document.getElementById('battle-log-entries');
    dom.btnClearBattleLog = document.getElementById('btn-clear-battle-log');
    dom.btnCloseBattleLog = document.getElementById('btn-close-battle-log');
    dom.battleLogQuickInput = document.getElementById('battle-log-quick-input');
    dom.btnBattleLogSend = document.getElementById('btn-battle-log-send');
    dom.drawerSecretBar = document.getElementById('drawer-secret-bar');
    dom.chkDrawerSecretToggle = document.getElementById('chk-drawer-secret-toggle');

    // Side Drawer (People & Call Members)
    dom.meetPeopleDrawer = document.getElementById('meet-people-drawer');
    dom.btnClosePeopleDrawer = document.getElementById('btn-close-people-drawer');
    dom.peopleDrawerEntries = document.getElementById('people-drawer-entries');
    dom.peopleDrawerCountBadge = document.getElementById('people-drawer-count-badge');
    dom.btnManageMeetPeople = document.getElementById('btn-manage-meet-people');
    dom.meetStripTitleGroup = document.getElementById('meet-strip-title-group');

    // Bottom map buttons
    dom.btnCenterMap = document.getElementById('btn-center-map');
    dom.btnFogBrush = document.getElementById('btn-fog-brush');
    dom.btnFogClear = document.getElementById('btn-fog-clear');
    dom.btnFogHide = document.getElementById('btn-fog-hide');
    dom.btnOpenSpawnModal = document.getElementById('btn-open-spawn-modal');

    // Modals
    dom.modalSpawnToken = document.getElementById('modal-spawn-token');
    dom.btnCloseSpawnModal = document.getElementById('btn-close-spawn-modal');
    dom.spawnTokenSearch = document.getElementById('spawn-token-search');
    dom.spawnCatButtons = document.querySelectorAll('.spawn-cat-btn');
    dom.spawnTokenGrid = document.getElementById('spawn-token-grid');

    dom.modalMediaDevices = document.getElementById('modal-media-devices');
    dom.btnCloseMediaModal = document.getElementById('btn-close-media-modal');
    dom.selectVideoDevice = document.getElementById('select-video-device');
    dom.selectAudioDevice = document.getElementById('select-audio-device');
    dom.vuMeterFill = document.getElementById('vu-meter-fill');
    dom.btnStartCamera = document.getElementById('btn-start-camera');
    dom.btnStopCamera = document.getElementById('btn-stop-camera');

    dom.modalCampaigns = document.getElementById('modal-campaigns');
    dom.btnCloseCampaignsModal = document.getElementById('btn-close-campaigns-modal');
    dom.campaignsListContainer = document.getElementById('campaigns-list-container');
    dom.newCampaignName = document.getElementById('new-campaign-name');
    dom.btnCreateCampaign = document.getElementById('btn-create-campaign');
    dom.btnExportCampaign = document.getElementById('btn-export-campaign');
    dom.importCampaignFile = document.getElementById('import-campaign-file');

    dom.diceModal = document.getElementById('dice-modal');
    dom.btnCloseDice = document.getElementById('btn-close-dice');
    dom.diceResultLog = document.getElementById('dice-result-log');
    dom.diceBonus = document.getElementById('dice-bonus');
    dom.diceCrit = document.getElementById('dice-crit');
    dom.btnRollCustom = document.getElementById('btn-roll-custom');
    dom.gmSecretRollContainer = document.getElementById('gm-secret-roll-container');
    dom.chkSecretDiceRoll = document.getElementById('chk-secret-dice-roll');
  }

  function updateRoleSwitcherOptions() {
    if (!dom.roleSwitcher || !state.data || !state.data.characters) return;
    const existing = new Set(Array.from(dom.roleSwitcher.options).map(o => o.value));
    Object.values(state.data.characters).forEach(ch => {
      if ((ch.category === 'player' || isHumanPlayerCharacter(ch)) && !existing.has(ch.id)) {
        const opt = document.createElement('option');
        opt.value = ch.id;
        opt.textContent = `👤 ${ch.name}`;
        dom.roleSwitcher.appendChild(opt);
        existing.add(ch.id);
      }
    });
  }

  // Fetch or Load Initial Data
  async function loadData() {
    try {
      const resp = await fetch('../data/tabletop_data.json');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();
      if (state.data.active_scenario_id) {
        state.activeScenarioId = state.data.active_scenario_id;
      }
      if (state.data.active_campaign_id) {
        state.activeCampaignId = state.data.active_campaign_id;
      }
    } catch (err) {
      console.warn('Falha ao carregar tabletop_data.json, usando dados embutidos de emergência:', err);
      state.data = getFallbackData();
    }

    // Hidratação canônica das 99 Ameaças Oficiais (Livro 1.3 + Sobrevivendo ao Horror)
    if (state.data && state.data.characters && window.BestiaryEngine) {
      window.BestiaryEngine.hydrateThreatsIntoCharactersMap(state.data.characters);
    }

    // Hidratação persistente de fichas modificadas externamente ou no C.R.I.S (localStorage)
    if (state.data && state.data.characters) {
      Object.keys(state.data.characters).forEach(id => {
        try {
          const saved = localStorage.getItem(`cris_char_${id}`);
          if (saved) {
            const parsed = JSON.parse(saved);
            mergeCrisCharacterData(state.data.characters[id], parsed);
          }
        } catch (e) {
          console.warn('Erro ao restaurar cris_char_' + id, e);
        }
      });
      // Limpa qualquer resquício de personagem fantasma de teste (agente_celular / Dante Celular)
      try {
        localStorage.removeItem('cris_char_agente_celular');
        localStorage.removeItem('tabletop_active_call_members');
        delete state.data.characters['agente_celular'];
      } catch (_) {}

      // Hidratação persistente de fichas do Lobby (ordo_user_characters)
      try {
        const userCharsSaved = localStorage.getItem('ordo_user_characters');
        if (userCharsSaved) {
          const parsedUserList = JSON.parse(userCharsSaved);
          if (Array.isArray(parsedUserList)) {
            const cleanUserList = parsedUserList.filter(uc => uc && uc.id && uc.id !== 'agente_celular');
            if (cleanUserList.length !== parsedUserList.length) {
              localStorage.setItem('ordo_user_characters', JSON.stringify(cleanUserList));
            }
            cleanUserList.forEach(uc => {
              state.data.characters[uc.id] = Object.assign({}, uc, { category: 'player' });
            });
          }
        }
      } catch (err) {
        console.warn('Erro ao restaurar ordo_user_characters no tabletop:', err);
      }

      // Garante espelhamento bidirecional de poderes e habilidades
      Object.values(state.data.characters).forEach(c => {
        if (!c.abilities && c.powers) c.abilities = c.powers;
        if (!c.powers && c.abilities) c.powers = c.abilities;
      });
    }

    // Load custom campaigns from localStorage if any
    initCampaigns();
  }

  // Main Startup
  async function init() {
    try {
      console.log('INIT START');
      initElements();
      console.log('INIT: initElements ok');
      await loadData();
      console.log('INIT: loadData ok');

      // Resolução de Parâmetros de URL com Prioridade Máxima (Campaign, Role, User)
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has('invite')) {
        const invCode = urlParams.get('invite');
        window.location.replace(`lobby.html?join=${encodeURIComponent(invCode)}`);
        return;
      }
      if (urlParams.has('campaign')) {
        let campId = (urlParams.get('campaign') || '').trim();
        const cUpper = campId.toUpperCase();
        const cLower = campId.toLowerCase();
        if (cUpper === 'ORD-772' || cLower === 'osnf' || cLower.startsWith('osnf_')) campId = 'osnf';
        else if (cUpper === 'ORD-404' || cLower === 'desconjuracao' || cLower.startsWith('desconjuracao_')) campId = 'desconjuracao';
        else if (cUpper === 'ORD-666' || cLower === 'calamidade' || cLower.startsWith('calamidade_')) campId = 'calamidade';
        else if (cUpper === 'ORD-109' || cLower === 'quarentena' || cLower.startsWith('quarentena_')) campId = 'quarentena';

        if (campId) {
          state.activeCampaignId = campId;
          try { localStorage.setItem('tabletop_active_campaign', campId); } catch (_) {}
          const camp = (state.campaigns || []).find(c => c.id === campId) || state.data?.campaigns?.find(c => c.id === campId);
          if (camp) {
            state.activeGameMode = camp.game_mode || 'comum';
            if (camp.active_scenario_id) state.activeScenarioId = camp.active_scenario_id;
          }
          initCampaigns();
        }
      }

      const hasExplicitRole = urlParams.has('role') || urlParams.has('mode');
      if (hasExplicitRole) {
        let queryRole = urlParams.get('role') || urlParams.get('mode');
        if (queryRole === 'master' || queryRole === 'mestre') queryRole = 'gm';
        if (queryRole && queryRole !== 'agente_celular') {
          state.mode = queryRole;
          try { localStorage.setItem('tabletop_active_role', queryRole); } catch (_) {}
          if (queryRole !== 'gm') {
            state.activeDossierId = queryRole;
          }
        }
      } else {
        // Só restaura role salvo se a URL não especificou ?role= ou ?mode=
        const savedRole = localStorage.getItem('tabletop_active_role');
        if (savedRole && savedRole !== 'agente_celular' && (savedRole === 'gm' || (state.data && state.data.characters && state.data.characters[savedRole]))) {
          state.mode = savedRole;
          if (savedRole !== 'gm') {
            state.activeDossierId = savedRole;
          }
        }
      }
      const savedDossier = localStorage.getItem('tabletop_active_dossier');
      if (!hasExplicitRole && savedDossier && state.data && state.data.characters && state.data.characters[savedDossier]) {
        state.activeDossierId = savedDossier;
      }

      // Instantiate Tabletop Canvas Engine
      state.canvasEngine = new TabletopCanvas(dom.canvas);
      if (state.mode) {
        state.canvasEngine.isGM = (state.mode === 'gm');
        state.canvasEngine.localPlayerId = (state.mode === 'gm' ? null : state.mode);
      }
      console.log('INIT: TabletopCanvas ok');

      // Callbacks from Canvas
      state.canvasEngine.onTokenSelected = handleTokenSelected;
      state.canvasEngine.onTokenTransform = handleTokenTransform;
      state.canvasEngine.onTokenMoved = handleTokenMoved;
      state.canvasEngine.onTokenContextMenu = handleTokenContextMenu;
      state.canvasEngine.onTokenDeleted = deleteToken;
      state.canvasEngine.onFogAction = (stroke) => {
        broadcastSocketAction({
          type: 'FOG_UPDATE',
          scenarioId: state.activeScenarioId,
          ...stroke
        });
      };

      // Load active scenario and initial formation
      loadActiveScenario(false);
      console.log('INIT: loadActiveScenario ok');

      // Attach Event Listeners
      setupEvents();
      console.log('INIT: setupEvents ok');
      setupTokenHudEvents();
      setupScenarioFolderEvents();
      setupCrisBroadcastChannel();
      setupWebSocketSync();
      setupBackgroundAndWakeLockHandlers();
      loadPersistedBattleLog();
      console.log('INIT: sync & events ok');

      // Render Initial UI
      updateRoleSwitcherOptions();
      initActiveCallMembers();
      renderFolderCategory(state.activeDossierCategory);
      renderDossier(state.activeDossierId);
      renderDynamicCams();
      applyModePermissions();
      loadSavedNotes();
      console.log('INIT: initial render ok');

      // Trigger Entrance Cinematic Animation
      document.body.classList.add('page-loaded');

      // Visual Testing Hooks
      if (urlParams.has('test_page')) {
      const p = parseInt(urlParams.get('test_page'), 10);
      switchDossierPage(p);
    }
    if (urlParams.has('test_subtab')) {
      const st = urlParams.get('test_subtab');
      const btn = document.querySelector(`.cris-subtab-btn[data-subtab="${st}"]`);
      if (btn) btn.click();
    }
    if (urlParams.has('test_roll_attack')) {
      switchDossierPage(2);
      const btn = document.querySelector(`.cris-subtab-btn[data-subtab="combate"]`);
      if (btn) btn.click();
      const char = state.data.characters[state.activeDossierId];
      if (char && char.attacks && char.attacks.length > 0) {
        rollAttackAction(char, char.attacks[0]);
      }
    }
    if (window.location.search.includes('test_scenarios')) {
      openScenariosDrawer();
    }
    if (window.location.search.includes('test_teleport')) {
      teleportPlayersToScenario('floresta_carpazinha');
    }
    if (window.location.search.includes('test_token')) {
      if (state.canvasEngine.tokens.length > 0) {
        const tok = state.canvasEngine.tokens[0];
        state.canvasEngine.selectedToken = tok;
        handleTokenSelected(tok);
      }
    }
    if (window.location.search.includes('test_movement_suite')) {
      runMovementTestSuite();
    }

    // Inicializa Suporte Mobile VTT (WebSocket JOIN_ROOM já é disparado no ws.onopen em setupWebSocketSync)
    initMobileTabletopExperience();
    updateMobileQuickHeader();
    initEtapa7MobileAndPolish();
    console.log('INIT COMPLETED 100%!');
  } catch (err) {
    console.error('CRITICAL ERROR IN TABLETOP INIT:', err);
  }
}

  function runMovementTestSuite() {
    const engine = state.canvasEngine;
    if (!engine || engine.tokens.length === 0) return;

    const tok = engine.tokens[0];
    const initialX = tok.x;
    const initialY = tok.y;

    // Test 1: Limiar de 5px (Threshold test)
    const screenPos = engine.worldToScreen(tok.x, tok.y);
    const canvasRect = dom.canvas.getBoundingClientRect();
    const clientX = canvasRect.left + screenPos.x;
    const clientY = canvasRect.top + screenPos.y;

    dom.canvas.dispatchEvent(new MouseEvent('mousedown', {
      button: 0,
      clientX: clientX,
      clientY: clientY,
      bubbles: true
    }));

    const isPending = !!engine.pendingToken;
    const panFrozen = !engine.isPanning;

    // Deslocamento de apenas 2px (abaixo do limiar de 5px)
    window.dispatchEvent(new MouseEvent('mousemove', {
      clientX: clientX + 2,
      clientY: clientY + 1,
      bubbles: true
    }));

    const didNotStartDrag = !engine.isDraggingToken && !engine.hasMovedPastThreshold;
    const positionUnchanged = (tok.x === initialX && tok.y === initialY);

    // Mouseup (clique concluído)
    window.dispatchEvent(new MouseEvent('mouseup', {
      button: 0,
      clientX: clientX + 2,
      clientY: clientY + 1,
      bubbles: true
    }));

    const isSelected = (engine.selectedToken === tok);
    const test1Pass = isPending && panFrozen && didNotStartDrag && positionUnchanged && isSelected;

    // Test 2: Congelamento do Pan durante clique em Token
    const test2Pass = panFrozen && !engine.isPanning;

    // Test 3: Token Glide (Interpolação de Encaixe)
    tok.x = initialX + 28;
    tok.y = initialY + 19;
    const target = engine.getGridCenter(tok.x, tok.y, tok.size || engine.gridSize);
    engine.glideTokenTo(tok, target.x, target.y, 120);
    // Instant snap verification
    engine.snapTokenCenter(tok, false);
    const glidedToCenter = (Math.abs(tok.x - target.x) < 0.01 && Math.abs(tok.y - target.y) < 0.01);
    const test3Pass = glidedToCenter;

    // Create results overlay banner
    const banner = document.createElement('div');
    banner.id = 'movement-test-results-banner';
    banner.style.position = 'fixed';
    banner.style.top = '70px';
    banner.style.left = '50%';
    banner.style.transform = 'translateX(-50%)';
    banner.style.background = 'rgba(10, 10, 16, 0.96)';
    banner.style.border = '2px solid #10b981';
    banner.style.color = '#fff';
    banner.style.padding = '12px 24px';
    banner.style.borderRadius = '8px';
    banner.style.boxShadow = '0 8px 32px rgba(0,0,0,0.8)';
    banner.style.fontFamily = 'Oswald, sans-serif';
    banner.style.fontSize = '15px';
    banner.style.letterSpacing = '1px';
    banner.style.zIndex = '99999';
    banner.style.display = 'flex';
    banner.style.gap = '20px';

    banner.innerHTML = `
      <span style="color: ${test1Pass ? '#10b981' : '#ef4444'}">
        ${test1Pass ? '✅' : '❌'} LIMIAR 5PX: ${test1Pass ? 'APROVADO' : 'FALHOU'}
      </span>
      <span style="color: ${test2Pass ? '#10b981' : '#ef4444'}">
        ${test2Pass ? '✅' : '❌'} PAN CONGELADO: ${test2Pass ? 'APROVADO' : 'FALHOU'}
      </span>
      <span style="color: ${test3Pass ? '#10b981' : '#ef4444'}">
        ${test3Pass ? '✅' : '❌'} TOKEN GLIDE 120MS: ${test3Pass ? 'APROVADO' : 'FALHOU'}
      </span>
    `;
    document.body.appendChild(banner);
  }

  // ----------------------------------------------------
  // EVENT LISTENERS & NAVIGATION
  // ----------------------------------------------------
  function setupEvents() {
    // Smooth Page Navigation Animation
    document.querySelectorAll('.nav-link-btn[href]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href');
        document.body.classList.add('page-leaving');
        setTimeout(() => {
          window.location.href = href;
        }, 220);
      });
    });

    const btnShareCampaign = document.getElementById('btn-share-campaign-link');
    if (btnShareCampaign) {
      btnShareCampaign.addEventListener('click', () => {
        const camp = (state.data && state.data.campaigns && state.data.campaigns.find(c => c.id === state.activeCampaignId)) || {};
        const code = camp.code || 'ORD-772';
        const cfTunnel = localStorage.getItem('ordo_cloudflare_tunnel');
        const baseUrl = cfTunnel || window.location.origin;
        const inviteUrl = `${baseUrl}/web/lobby.html?join=${code}`;
        navigator.clipboard.writeText(inviteUrl).then(() => {
          alert(`🔗 Link Público Copiado!\n\nEnvie este link para seus jogadores entrarem na mesa:\n${inviteUrl}\n\nCódigo da Sala: ${code}`);
        }).catch(() => {
          prompt('Copie o link de convite abaixo:', inviteUrl);
        });
      });
    }

    // Mode Switcher (bloqueado para jogadores; em campanha cada um tem sua própria visão fixa)
    dom.roleSwitcher.addEventListener('change', (e) => {
      if (!state.isAuthorizedGM) {
        e.target.value = state.mode;
        return;
      }
      const val = e.target.value;
      try {
        localStorage.setItem('tabletop_active_role', val);
      } catch (err) {}
      if (val === 'gm') {
        state.mode = 'gm';
        state.canvasEngine.isGM = true;
        state.canvasEngine.localPlayerId = null;
        state.canvasEngine.activeLayer = 'tokens';
      } else {
        state.mode = val;
        state.canvasEngine.isGM = false;
        state.canvasEngine.localPlayerId = val;
        state.canvasEngine.activeLayer = 'tokens';
        selectDossier(val);
        if (state.data && state.data.characters && state.data.characters[val] && isHumanPlayerCharacter(state.data.characters[val])) {
          getActiveCallMembers().add(val);
          saveActiveCallMembers();
        }
      }
      applyModePermissions();
      renderDynamicCams();
      state.canvasEngine.render();
      sendWebSocketJoinRoom();
      updateMobileQuickHeader();
      if (state.crisBroadcastChannel) {
        state.crisBroadcastChannel.postMessage({
          type: 'ROLE_CHANGED',
          role: state.mode,
          characterId: state.mode === 'gm' ? state.activeDossierId : state.mode
        });
        if (val !== 'gm') {
          state.crisBroadcastChannel.postMessage({ type: 'MEET_JOIN', charId: val });
        }
      }
    });

    // Campaign Selector (se presente)
    dom.campaignSelector?.addEventListener('change', (e) => {
      switchCampaign(e.target.value);
    });

    // Drag & Drop tokens from external C.R.I.S window onto the canvas
    if (dom.canvas) {
      dom.canvas.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      });
      dom.canvas.addEventListener('drop', (e) => {
        e.preventDefault();
        let raw = e.dataTransfer.getData('application/json') || e.dataTransfer.getData('text/plain');
        if (!raw) {
          try { raw = localStorage.getItem('ordem_active_drag_token'); } catch (_) {}
        }
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && (parsed.charId || parsed.id)) {
              const targetId = parsed.charId || parsed.id;
              const rect = dom.canvas.getBoundingClientRect();
              const mx = e.clientX - rect.left;
              const my = e.clientY - rect.top;
              const worldPos = state.canvasEngine ? state.canvasEngine.screenToWorld(mx, my) : { x: mx, y: my };
              spawnTokenOnActiveScenario(targetId, worldPos);
            }
          } catch (err) {
            console.warn('Erro ao processar drop de token:', err);
          }
        }
      });
    }

    dom.btnManageCampaigns?.addEventListener('click', () => {
      openCampaignsModal();
    });

    function syncFogBrushFloatingBar() {
      const isFog = Boolean(state.mode === 'gm' && state.canvasEngine && state.canvasEngine.activeLayer === 'fog');
      if (dom.btnFogBrush) {
        dom.btnFogBrush.classList.toggle('active', isFog);
      }
      let bar = document.getElementById('fog-brush-floating-bar');
      if (!isFog) {
        if (bar) bar.style.display = 'none';
        return;
      }
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'fog-brush-floating-bar';
        bar.className = 'fog-brush-floating-bar';
        const host = dom.canvas ? dom.canvas.parentElement : document.body;
        host.appendChild(bar);
      }
      const mode = state.canvasEngine.fogBrushMode || 'reveal';
      const radius = state.canvasEngine.fogBrushSize || 90;
      bar.style.display = 'flex';
      bar.innerHTML = `
        <span class="fog-bar-kicker">☁️ PINCEL DE NÉVOA</span>
        <button type="button" class="fog-mode-btn ${mode === 'reveal' ? 'active-reveal' : ''}" data-fmode="reveal" title="Clique esquerdo revela a névoa">☀️ Revelar</button>
        <button type="button" class="fog-mode-btn ${mode === 'hide' ? 'active-hide' : ''}" data-fmode="hide" title="Clique esquerdo (ou botão direito) cobre com névoa">🌑 Cobrir</button>
        <label class="fog-size-wrap" title="Dica: Alt + Scroll do mouse também ajusta o raio">
          <span>Raio <strong id="fog-radius-lbl">${radius}px</strong></span>
          <input type="range" id="fog-radius-slider" min="25" max="260" step="5" value="${radius}">
        </label>
        <button type="button" class="fog-exit-btn" id="btn-exit-fog-brush" title="Voltar para mover Tokens">✓ Concluir</button>
      `;
      bar.querySelectorAll('.fog-mode-btn').forEach(b => {
        b.addEventListener('click', () => {
          state.canvasEngine.fogBrushMode = b.getAttribute('data-fmode') || 'reveal';
          state.canvasEngine.render();
          syncFogBrushFloatingBar();
        });
      });
      bar.querySelector('#fog-radius-slider')?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 90;
        state.canvasEngine.fogBrushSize = val;
        const lbl = bar.querySelector('#fog-radius-lbl');
        if (lbl) lbl.textContent = `${val}px`;
        state.canvasEngine.render();
      });
      bar.querySelector('#btn-exit-fog-brush')?.addEventListener('click', () => {
        const tokBtn = document.querySelector('.btn-layer[data-layer="tokens"]');
        if (tokBtn) tokBtn.click();
      });
      state.canvasEngine.onFogBrushChanged = (newSize) => {
        const sl = bar.querySelector('#fog-radius-slider');
        const lbl = bar.querySelector('#fog-radius-lbl');
        if (sl) sl.value = String(newSize);
        if (lbl) lbl.textContent = `${newSize}px`;
      };
    }

    // GM Layer Buttons
    document.querySelectorAll('.btn-layer[data-layer]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-layer[data-layer]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const layer = btn.getAttribute('data-layer');
        state.canvasEngine.activeLayer = layer;
        state.canvasEngine.canvas.style.cursor = (layer === 'fog' && state.mode === 'gm') ? 'crosshair' : 'default';
        syncFogBrushFloatingBar();
        state.canvasEngine.render();
      });
    });

    // Toggle Grid
    dom.btnToggleGrid.addEventListener('click', () => {
      state.canvasEngine.showGrid = !state.canvasEngine.showGrid;
      dom.btnToggleGrid.classList.toggle('active', state.canvasEngine.showGrid);
      state.canvasEngine.render();
    });

    // Protruding Folder Stack Tabs (Blue, Pink, Cyan, Kraft)
    dom.folderTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        dom.folderTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const cat = tab.getAttribute('data-cat');
        state.activeDossierCategory = cat;
        renderFolderCategory(cat);
      });
    });

    // 5-Page Dossier Navigation
    dom.pageTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const pageNum = parseInt(tab.getAttribute('data-page'), 10);
        switchDossierPage(pageNum);
      });
    });

    // Subtab navigation (Page 2 & Page 3)
    dom.crisSubtabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetSubtab = btn.getAttribute('data-subtab');
        const parentPage = btn.closest('.dossier-page');
        if (!parentPage) return;
        parentPage.querySelectorAll('.cris-subtab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        parentPage.querySelectorAll('.cris-subview').forEach(v => {
          v.classList.toggle('active', v.id === `subview-${targetSubtab}`);
        });
      });
    });

    // Sigil Attr Nodes Click -> Roll Attribute Test using C.R.I.S rules
    dom.sigilNodes.forEach(node => {
      node.addEventListener('click', () => {
        const attr = node.getAttribute('data-attr');
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const attrMap = { FOR: 'str', AGI: 'dex', INT: 'int', VIG: 'con', PRE: 'pre' };
        const attrKey = attrMap[attr] || attr.toLowerCase();
        const attrVal = (char.attributes && char.attributes[attrKey] !== undefined)
          ? char.attributes[attrKey]
          : ((char.attributes && char.attributes[attr] !== undefined) ? char.attributes[attr] : 1);

        const isThreatOrNpc = Boolean(
          char.category === 'enemy' ||
          char.category === 'boss' ||
          char.category === 'npc' ||
          char.origin === 'Criatura Paranormal' ||
          (char.class && char.class.includes('Criatura'))
        );
        const isSecret = Boolean(isThreatOrNpc || (state.mode === 'gm' && dom.chkDrawerSecretToggle && dom.chkDrawerSecretToggle.checked));

        if (window.CrisEngine) {
          const rollRes = window.CrisEngine.rollAttribute(attrVal, 0, 20);
          rollRes.author = char.name;
          rollRes.title = `${char.name} rolou ${getAttrName(attr)}`;
          rollRes.isSecret = isSecret;
          showCrisRollToast(rollRes);
          logDiceMessage(formatCrisRollHtml(rollRes));
        } else {
          openDiceModal();
          dom.diceBonus.value = 0;
          rollOrdemDice(attrVal, 0, 20, `${char.name}: Teste Puro de ${getAttrName(attr)} [${attr}]`, isSecret);
        }
      });

      // Right-click para editar valor do Atributo in-place
      node.style.cursor = 'pointer';
      node.title = 'Clique com botão esquerdo para ROLAR teste. Botão direito para EDITAR valor do atributo.';
      node.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const attr = node.getAttribute('data-attr');
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const attrMap = { FOR: 'str', AGI: 'dex', INT: 'int', VIG: 'con', PRE: 'pre' };
        const attrKey = attrMap[attr] || attr.toLowerCase();
        const curVal = (char.attributes && char.attributes[attrKey] !== undefined)
          ? char.attributes[attrKey]
          : ((char.attributes && char.attributes[attr] !== undefined) ? char.attributes[attr] : 1);

        const res = prompt(`Editar Atributo [${attr} - ${getAttrName(attr)}] de ${char.name} (Atual: ${curVal}):`, curVal);
        if (res === null) return;
        const newVal = parseInt(res.trim(), 10);
        if (isNaN(newVal)) return;

        if (!char.attributes) char.attributes = {};
        char.attributes[attrKey] = newVal;
        char.attributes[attr] = newVal;

        // Recalcula Vitais se VIG ou PRE mudou
        if (window.CrisEngine && char.class) {
          const vitals = window.CrisEngine.calcVitals(char.class, char.nex || '50%', char.attributes.con ?? 1, char.attributes.pre ?? 1, char.abilities || []);
          char.maxPv = vitals.maxPv;
          char.max_hp = vitals.maxPv;
          char.maxSan = vitals.maxSan;
          char.max_san = vitals.maxSan;
          char.maxPe = vitals.maxPe;
          char.max_pe = vitals.maxPe;
          char.peTurn = vitals.peTurn;
        }

        // Recalcula Carga se FOR mudou
        if (window.CrisEngine) {
          const forVal = char.attributes.str ?? 1;
          const hasMochila = (char.items || []).some(it => it.name && it.name.toLowerCase().includes('mochila'));
          char.maxLoad = window.CrisEngine.calcMaxLoad(forVal, hasMochila);
        }

        renderCrisPage1(char);
        renderCrisPage2(char);
        renderCrisPage4(char);

        if (state.crisBroadcastChannel) {
          state.crisBroadcastChannel.postMessage({
            type: 'TABLETOP_INIT_DATA',
            characters: state.data.characters,
            activeCharacterId: (state.mode === 'gm' ? state.activeDossierId : state.mode),
            role: state.mode || 'gm'
          });
        }
      });
    });

    // Edição In-Place do Cabeçalho do Personagem
    if (dom.dossierCharNameLine) {
      dom.dossierCharNameLine.style.cursor = 'pointer';
      dom.dossierCharNameLine.title = 'Clique para editar o Nome do Agente';
      dom.dossierCharNameLine.addEventListener('click', () => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const res = prompt(`Editar Nome do Agente:`, char.name);
        if (res && res.trim()) {
          char.name = res.trim();
          renderCrisPage1(char);
          if (dom.dossierCharName) dom.dossierCharName.textContent = char.name;
          renderDynamicCams();
          if (state.canvasEngine) state.canvasEngine.render();
          if (state.crisBroadcastChannel) {
            state.crisBroadcastChannel.postMessage({
              type: 'TABLETOP_INIT_DATA',
              characters: state.data.characters,
              activeCharacterId: (state.mode === 'gm' ? state.activeDossierId : state.mode),
            role: state.mode || 'gm'
            });
          }
        }
      });
    }

    if (dom.dossierOriginLine) {
      dom.dossierOriginLine.style.cursor = 'pointer';
      dom.dossierOriginLine.title = 'Clique para editar a Origem do Agente';
      dom.dossierOriginLine.addEventListener('click', () => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const curOrigin = char.backgroundName || char.origin || '';
        const res = prompt(`Editar Origem do Agente:`, curOrigin);
        if (res !== null) {
          char.backgroundName = res.trim();
          char.origin = res.trim();
          renderCrisPage1(char);
        }
      });
    }

    if (dom.metricNex) {
      dom.metricNex.style.cursor = 'pointer';
      dom.metricNex.title = 'Clique para editar o NEX do Agente (ex: 50%)';
      dom.metricNex.addEventListener('click', () => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const res = prompt(`Editar NEX (ex: 5%, 10%, 35%, 50%, 65%, 99%):`, char.nex || '50%');
        if (res && res.trim()) {
          char.nex = res.trim().endsWith('%') ? res.trim() : res.trim() + '%';
          if (window.CrisEngine && char.class) {
            const vitals = window.CrisEngine.calcVitals(char.class, char.nex, char.attributes?.con ?? 1, char.attributes?.pre ?? 1, char.abilities || []);
            char.maxPv = vitals.maxPv;
            char.max_hp = vitals.maxPv;
            char.maxSan = vitals.maxSan;
            char.max_san = vitals.maxSan;
            char.maxPe = vitals.maxPe;
            char.max_pe = vitals.maxPe;
            char.peTurn = vitals.peTurn;
          }
          renderCrisPage1(char);
        }
      });
    }

    if (dom.metricSpeed) {
      dom.metricSpeed.style.cursor = 'pointer';
      dom.metricSpeed.title = 'Clique para editar o Deslocamento (em metros ou X m / Y q)';
      dom.metricSpeed.addEventListener('click', () => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const currentM = char.movement !== undefined ? char.movement : (parseFloat(char.speed) || 9);
        const res = prompt(`Editar Deslocamento (em metros):`, currentM);
        if (res !== null) {
          const m = parseFloat(res) || 9;
          char.movement = m;
          char.speed = `${m} m / ${Math.round(m / 1.5)} q`;
          saveLocalChar(state.activeDossierId, char);
          renderCrisPage1(char);
          broadcastCharUpdate(state.activeDossierId, char);
        }
      });
    }

    // Condition Marks Checkboxes & Mode Buttons (C.R.I.S)
    dom.deathMarks.forEach((cb, idx) => {
      if (cb) {
        cb.addEventListener('change', () => {
          const char = state.data.characters[state.activeDossierId];
          if (!char) return;
          char.deathMarks = char.deathMarks || [false, false, false];
          char.deathMarks[idx] = cb.checked;
          const dCount = char.deathMarks.filter(Boolean).length;
          char.isDead = (dCount >= 3);
          if (dCount > 0) char.deathMode = true;
          if (dCount === 0 && (char.hp > 0)) char.deathMode = false;
          if (state.canvasEngine) {
            const tok = state.canvasEngine.tokens.find(t => t.character_id === state.activeDossierId);
            if (tok) {
              tok.deathMarks = char.deathMarks;
              tok.deathMode = char.deathMode;
              tok.isDead = char.isDead;
              state.canvasEngine.render();
            }
          }
          saveLocalChar(state.activeDossierId, char);
          renderCrisPage1(char);
          renderDynamicCams();
          broadcastCharUpdate(state.activeDossierId, char);
        });
      }
    });

    dom.madnessMarks.forEach((cb, idx) => {
      if (cb) {
        cb.addEventListener('change', () => {
          const char = state.data.characters[state.activeDossierId];
          if (!char) return;
          char.madnessMarks = char.madnessMarks || [false, false, false];
          char.madnessMarks[idx] = cb.checked;
          const mCount = char.madnessMarks.filter(Boolean).length;
          char.isInsane = (mCount >= 3);
          if (mCount > 0) char.madnessMode = true;
          if (mCount === 0 && (char.san > 0)) char.madnessMode = false;
          if (state.canvasEngine) {
            const tok = state.canvasEngine.tokens.find(t => t.character_id === state.activeDossierId);
            if (tok) {
              tok.madnessMarks = char.madnessMarks;
              tok.madnessMode = char.madnessMode;
              tok.isInsane = char.isInsane;
              state.canvasEngine.render();
            }
          }
          saveLocalChar(state.activeDossierId, char);
          renderCrisPage1(char);
          renderDynamicCams();
          broadcastCharUpdate(state.activeDossierId, char);
        });
      }
    });

    if (dom.btnToggleDeathMode) {
      dom.btnToggleDeathMode.addEventListener('click', () => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        char.deathMode = !char.deathMode;
        if (state.canvasEngine) {
          const tok = state.canvasEngine.tokens.find(t => t.character_id === state.activeDossierId);
          if (tok) {
            tok.deathMode = char.deathMode;
            state.canvasEngine.render();
          }
        }
        saveLocalChar(state.activeDossierId, char);
        renderCrisPage1(char);
        renderDynamicCams();
        broadcastCharUpdate(state.activeDossierId, char);
      });
    }

    if (dom.btnToggleMadnessMode) {
      dom.btnToggleMadnessMode.addEventListener('click', () => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        char.madnessMode = !char.madnessMode;
        if (state.canvasEngine) {
          const tok = state.canvasEngine.tokens.find(t => t.character_id === state.activeDossierId);
          if (tok) {
            tok.madnessMode = char.madnessMode;
            state.canvasEngine.render();
          }
        }
        saveLocalChar(state.activeDossierId, char);
        renderCrisPage1(char);
        renderDynamicCams();
        broadcastCharUpdate(state.activeDossierId, char);
      });
    }

    const btnCrisInjury = document.getElementById('btn-cris-debilitating-injury');
    if (btnCrisInjury) {
      btnCrisInjury.addEventListener('click', () => {
        const char = state.data?.characters?.[state.activeDossierId];
        if (char) rollDebilitatingInjury(char);
      });
    }

    // Vital Increment/Decrement Buttons (« ‹ › »)
    dom.vitalBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const stat = btn.getAttribute('data-stat');
        const delta = parseInt(btn.getAttribute('data-val'), 10) || 0;
        changeCharacterVital(state.activeDossierId, stat, delta);
      });
    });

    // Direct Click on Vital Texts to Edit
    [
      { el: dom.textVida, stat: 'hp', lbl: 'Pontos de Vida (PV)' },
      { el: dom.textSan, stat: 'san', lbl: 'Sanidade (SAN)' },
      { el: dom.textPe, stat: 'pe', lbl: 'Pontos de Esforço (PE)' }
    ].forEach(item => {
      if (item.el) {
        item.el.addEventListener('click', () => {
          promptEditVital(state.activeDossierId, item.stat, item.lbl);
        });
      }
    });

    // Free Roll Executor
    if (dom.btnFreeRollExec && dom.inputFreeRoll) {
      dom.btnFreeRollExec.addEventListener('click', () => {
        executeFreeRoll(dom.inputFreeRoll.value);
      });
      dom.inputFreeRoll.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          executeFreeRoll(dom.inputFreeRoll.value);
        }
      });
    }

    // Filters Real-Time Search
    if (dom.filterAttacksInput) {
      dom.filterAttacksInput.addEventListener('input', (e) => {
        state.crisFilters.attacks = e.target.value.toLowerCase().trim();
        renderAttacksList(state.data.characters[state.activeDossierId]);
      });
    }
    if (dom.filterAbilitiesInput) {
      dom.filterAbilitiesInput.addEventListener('input', (e) => {
        state.crisFilters.abilities = e.target.value.toLowerCase().trim();
        renderAbilitiesList(state.data.characters[state.activeDossierId]);
      });
    }
    if (dom.filterRitualsInput) {
      dom.filterRitualsInput.addEventListener('input', (e) => {
        state.crisFilters.rituals = e.target.value.toLowerCase().trim();
        renderRitualsList(state.data.characters[state.activeDossierId]);
      });
    }
    if (dom.filterInventoryInput) {
      dom.filterInventoryInput.addEventListener('input', (e) => {
        state.crisFilters.inventory = e.target.value.toLowerCase().trim();
        renderInventoryList(state.data.characters[state.activeDossierId]);
      });
    }

    // Quick Add Items by Category Pills -> Abre o Arsenal Oficial pré-filtrado na categoria (com opção Manual dentro do modal)
    dom.btnCatAddPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const catType = pill.getAttribute('data-type');
        if (window.ArsenalEngine && typeof window.ArsenalEngine.openArsenalModal === 'function') {
          window.ArsenalEngine.openArsenalModal(catType);
        } else {
          openCrisCreatorModal('item', catType);
        }
      });
    });

    const btnOpenArsenal = document.getElementById('btn-open-arsenal');
    if (btnOpenArsenal) {
      btnOpenArsenal.addEventListener('click', () => {
        if (window.ArsenalEngine) window.ArsenalEngine.openArsenalModal('weapons');
      });
    }
    const btnCombatOpenArsenal = document.getElementById('btn-combat-open-arsenal');
    if (btnCombatOpenArsenal) {
      btnCombatOpenArsenal.addEventListener('click', () => {
        if (window.ArsenalEngine) window.ArsenalEngine.openArsenalModal('weapons');
      });
    }
    const invPatentSelect = document.getElementById('inv-patent-select');
    if (invPatentSelect) {
      invPatentSelect.addEventListener('change', (e) => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        const newPatent = e.target.value;
        char.patent = newPatent;
        const pInfo = window.CrisEngine && window.CrisEngine.getPatentData ? window.CrisEngine.getPatentData(newPatent) : null;
        if (pInfo) {
          char.prestigePoints = pInfo.prestige;
          char.creditsLimit = pInfo.credits;
          if (!char.inventory_meta) char.inventory_meta = {};
          char.inventory_meta.patent = newPatent;
          char.inventory_meta.prestige_points = pInfo.prestige;
          char.inventory_meta.credit_limit = pInfo.credits;
          char.inventory_meta.category_limits = {
            "1": pInfo.itemsLimit.I,
            "2": pInfo.itemsLimit.II,
            "3": pInfo.itemsLimit.III,
            "4": pInfo.itemsLimit.IV
          };
        }
        renderInventoryStats(char);
        saveLocalChar(char.id, char);
        broadcastCharUpdate(char.id, char);
      });
    }

    // New Element Buttons
    if (dom.btnNewAttack) dom.btnNewAttack.addEventListener('click', () => openCrisCreatorModal('attack'));
    if (dom.btnNewAbility) dom.btnNewAbility.addEventListener('click', () => openCrisCreatorModal('ability'));
    if (dom.btnAddAbility) dom.btnAddAbility.addEventListener('click', () => openCrisCreatorModal('ability'));
    if (dom.btnNewRitual) dom.btnNewRitual.addEventListener('click', () => openCrisCreatorModal('ritual'));
    if (dom.btnAddRitual) dom.btnAddRitual.addEventListener('click', () => openCrisCreatorModal('ritual'));
    if (dom.btnAddInventoryItem) dom.btnAddInventoryItem.addEventListener('click', () => openCrisCreatorModal('item'));

    // Modal Cris Creator Handlers
    if (dom.btnCloseCrisCreator) {
      dom.btnCloseCrisCreator.addEventListener('click', closeCrisCreatorModal);
    }
    if (dom.crisCreatorForm) {
      dom.crisCreatorForm.addEventListener('submit', handleSaveCrisCreator);
    }

    // Auto-save Agent Notes
    if (dom.agentNotesTextarea) {
      dom.agentNotesTextarea.addEventListener('input', (e) => {
        const char = state.data.characters[state.activeDossierId];
        if (!char) return;
        if (!char.details) char.details = {};
        char.details.notes = e.target.value;
        try {
          localStorage.setItem(`ordem_agent_notes_${char.id}`, e.target.value);
        } catch (_) {}
      });
    }

    // Map Action Buttons
    dom.btnCenterMap.addEventListener('click', () => {
      state.canvasEngine.centerView();
    });

    dom.btnFogBrush.addEventListener('click', () => {
      if (state.canvasEngine.tacticalTool !== 'none') {
        state.canvasEngine.tacticalTool = 'none';
        syncTacticalRulerFloatingBar();
      }
      const targetLayer = state.canvasEngine.activeLayer === 'fog' ? 'tokens' : 'fog';
      const targetBtn = document.querySelector(`.btn-layer[data-layer="${targetLayer}"]`);
      if (targetBtn) targetBtn.click();
    });

    // Etapa 6: Régua Oficial de Alcances (Adjacente/Curto/Médio/Longo/Extremo) & Templates AoE
    function syncTacticalRulerFloatingBar() {
      const tool = state.canvasEngine ? state.canvasEngine.tacticalTool : 'none';
      const isOn = Boolean(tool && tool !== 'none');
      const rulerBtn = document.getElementById('btn-tactical-ruler');
      if (rulerBtn) rulerBtn.classList.toggle('active', isOn);

      let bar = document.getElementById('tactical-ruler-floating-bar');
      if (!isOn) {
        if (bar) bar.style.display = 'none';
        return;
      }
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'tactical-ruler-floating-bar';
        bar.className = 'fog-brush-floating-bar';
        const host = dom.canvas ? dom.canvas.parentElement : document.body;
        host.appendChild(bar);
      }
      const rad = state.canvasEngine.aoeRadiusMeters || 6;
      const pinnedCount = (state.canvasEngine.pinnedTemplates || []).length;
      bar.style.display = 'flex';
      bar.innerHTML = `
        <span class="fog-bar-kicker">📏 RÉGUA & ÁREAS</span>
        <button type="button" class="fog-mode-btn ${tool === 'ruler' ? 'active-reveal' : ''}" data-ttool="ruler">📏 Alcance</button>
        <button type="button" class="fog-mode-btn ${tool === 'aoe_circle' ? 'active-hide' : ''}" data-ttool="aoe_circle">💥 Esfera</button>
        <button type="button" class="fog-mode-btn ${tool === 'aoe_cone' ? 'active-hide' : ''}" data-ttool="aoe_cone">🔺 Cone</button>
        <select id="sel-aoe-radius" class="sah-select" style="padding:3px 6px; font-size:11px;">
          ${[3, 6, 9, 12, 18].map(m => `<option value="${m}" ${m === rad ? 'selected' : ''}>${m}m (${Math.round(m / 1.5)}q)</option>`).join('')}
        </select>
        ${pinnedCount > 0 ? `<button type="button" class="fog-mode-btn" id="btn-clear-aoe">🗑️ Limpar (${pinnedCount})</button>` : ''}
        <button type="button" class="fog-exit-btn" id="btn-exit-ruler">✓ Sair</button>
      `;
      bar.querySelectorAll('[data-ttool]').forEach(b => {
        b.addEventListener('click', () => {
          state.canvasEngine.tacticalTool = b.getAttribute('data-ttool');
          state.canvasEngine.canvas.style.cursor = 'crosshair';
          state.canvasEngine.render();
          syncTacticalRulerFloatingBar();
        });
      });
      bar.querySelector('#sel-aoe-radius')?.addEventListener('change', (e) => {
        state.canvasEngine.aoeRadiusMeters = parseInt(e.target.value, 10) || 6;
        state.canvasEngine.render();
      });
      bar.querySelector('#btn-clear-aoe')?.addEventListener('click', () => {
        state.canvasEngine.pinnedTemplates = [];
        state.canvasEngine.measureStartWorld = null;
        state.canvasEngine.measureEndWorld = null;
        state.canvasEngine.render();
        syncTacticalRulerFloatingBar();
      });
      bar.querySelector('#btn-exit-ruler')?.addEventListener('click', () => {
        state.canvasEngine.tacticalTool = 'none';
        state.canvasEngine.isMeasuring = false;
        state.canvasEngine.measureStartWorld = null;
        state.canvasEngine.measureEndWorld = null;
        state.canvasEngine.canvas.style.cursor = 'default';
        state.canvasEngine.render();
        syncTacticalRulerFloatingBar();
      });
    }

    document.getElementById('btn-tactical-ruler')?.addEventListener('click', () => {
      if (!state.canvasEngine) return;
      if (state.canvasEngine.activeLayer === 'fog') {
        const tokBtn = document.querySelector('.btn-layer[data-layer="tokens"]');
        if (tokBtn) tokBtn.click();
      }
      state.canvasEngine.tacticalTool = state.canvasEngine.tacticalTool === 'none' ? 'ruler' : 'none';
      state.canvasEngine.canvas.style.cursor = state.canvasEngine.tacticalTool !== 'none' ? 'crosshair' : 'default';
      if (state.canvasEngine.tacticalTool === 'none') {
        state.canvasEngine.measureStartWorld = null;
        state.canvasEngine.measureEndWorld = null;
      }
      syncTacticalRulerFloatingBar();
      state.canvasEngine.render();
    });

    document.getElementById('btn-open-interlude')?.addEventListener('click', () => {
      if (window.TabletopTacticsEngine) {
        const activeChar = state.data?.characters?.[state.activeDossierId];
        window.TabletopTacticsEngine.openInterludeModal(activeChar);
      }
    });

    function toggleMarkTokenTarget(tok) {
      if (!tok || !state.canvasEngine) return;
      const tid = tok.id || tok.character_id;
      if (state.canvasEngine.targetedTokenId === tid) {
        state.canvasEngine.targetedTokenId = null;
        showToast(`🎯 Alvo removido.`, 'info');
      } else {
        state.canvasEngine.targetedTokenId = tid;
        showToast(`🎯 Alvo de ataque marcado: <strong>${tok.name}</strong> (Ataques agora comparam com a Defesa + Reações Especiais!).`, 'success');
      }
      state.canvasEngine.render();
    }

    document.getElementById('tf-btn-target')?.addEventListener('click', () => {
      if (state.canvasEngine?.selectedToken) toggleMarkTokenTarget(state.canvasEngine.selectedToken);
    });
    document.getElementById('tcm-mark-target')?.addEventListener('click', () => {
      if (state.canvasEngine?.selectedToken) toggleMarkTokenTarget(state.canvasEngine.selectedToken);
      if (dom.tokenContextMenu) dom.tokenContextMenu.style.display = 'none';
    });
    document.getElementById('tcm-disturbing-presence')?.addEventListener('click', () => {
      const tok = state.canvasEngine?.selectedToken;
      const ch = tok && state.data?.characters?.[tok.character_id];
      if (ch && window.TabletopTacticsEngine) {
        window.TabletopTacticsEngine.openDisturbingPresenceModal(ch);
      }
      if (dom.tokenContextMenu) dom.tokenContextMenu.style.display = 'none';
    });

    // Point 2: "o botão revelar tudo não revela tudo" -> Sincronizado via WebSocket para todos!
    dom.btnFogClear.addEventListener('click', () => {
      state.canvasEngine.applyFogState({ allRevealed: true, strokes: [] });
      broadcastSocketAction({
        type: 'FOG_UPDATE',
        scenarioId: state.activeScenarioId,
        action: 'clear'
      });
      showToast('☀️ Mapa revelado para todos os jogadores!', 'success');
    });

    dom.btnFogHide.addEventListener('click', () => {
      state.canvasEngine.applyFogState({ allRevealed: false, strokes: [] });
      broadcastSocketAction({
        type: 'FOG_UPDATE',
        scenarioId: state.activeScenarioId,
        action: 'hide_all'
      });
      showToast('🌑 Mapa coberto com névoa para todos os jogadores.', 'info');
    });

    // Point 2: Floating Token Spawner Modal
    dom.btnOpenSpawnModal.addEventListener('click', () => {
      openSpawnModal();
    });

    dom.btnCloseSpawnModal.addEventListener('click', () => {
      dom.modalSpawnToken.classList.remove('active');
    });

    dom.spawnTokenSearch.addEventListener('input', () => {
      renderSpawnTokenGrid();
    });

    dom.spawnCatButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        dom.spawnCatButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderSpawnTokenGrid();
      });
    });

    // Point 7: GM Notes Auto-save in localStorage
    dom.notesTextarea.addEventListener('input', () => {
      saveNotes();
    });

    // Media Devices & WebCam Modal (Point 4)
    dom.btnCloseMediaModal.addEventListener('click', () => {
      dom.modalMediaDevices.classList.remove('active');
    });

    dom.btnStartCamera.addEventListener('click', () => {
      startWebcam();
    });

    dom.btnStopCamera.addEventListener('click', () => {
      stopWebcam();
    });

    // Campaigns Modal
    dom.btnCloseCampaignsModal?.addEventListener('click', () => {
      dom.modalCampaigns?.classList.remove('active');
    });

    dom.btnCreateCampaign?.addEventListener('click', () => {
      createNewCampaign();
    });

    dom.btnExportCampaign?.addEventListener('click', () => {
      exportCurrentCampaign();
    });

    dom.importCampaignFile?.addEventListener('change', (e) => {
      importCampaignFile(e);
    });

    // Quick Dice Modal
    dom.btnQuickDice.addEventListener('click', () => {
      openDiceModal();
    });

    dom.btnCloseDice.addEventListener('click', () => {
      dom.diceModal.classList.remove('active');
    });

    dom.diceModal.addEventListener('click', (e) => {
      if (e.target === dom.diceModal) {
        dom.diceModal.classList.remove('active');
      }
    });

    // Dice Preset Buttons
    document.querySelectorAll('.btn-dice').forEach(btn => {
      btn.addEventListener('click', () => {
        const count = parseInt(btn.getAttribute('data-d'), 10);
        const bonus = parseInt(dom.diceBonus.value, 10) || 0;
        const crit = parseInt(dom.diceCrit.value, 10) || 20;
        const isSecret = Boolean(state.mode === 'gm' && dom.chkSecretDiceRoll && dom.chkSecretDiceRoll.checked);
        rollOrdemDice(count, bonus, crit, isSecret ? 'Dados de Mundo (Mestre)' : 'Teste Rápido', isSecret);
      });
    });

    dom.btnRollCustom.addEventListener('click', () => {
      const bonus = parseInt(dom.diceBonus.value, 10) || 0;
      const crit = parseInt(dom.diceCrit.value, 10) || 20;
      const isSecret = Boolean(state.mode === 'gm' && dom.chkSecretDiceRoll && dom.chkSecretDiceRoll.checked);
      rollOrdemDice(3, bonus, crit, isSecret ? 'Dados de Mundo (Mestre)' : 'Teste Personalizado (3d20)', isSecret);
    });

    // Clickable Attributes to Roll
    document.querySelectorAll('.attr-box').forEach(box => {
      box.addEventListener('click', () => {
        const attrName = box.getAttribute('data-attr');
        const valElem = box.querySelector('.attr-val');
        const attrVal = valElem ? parseInt(valElem.textContent, 10) : 1;
        openDiceModal();
        rollOrdemDice(Math.max(1, attrVal), 0, 20, `Atributo Puro: ${attrName}`);
      });
    });

    // Opção A: Recolher Dossiê C.R.I.S à Esquerda (Mais espaço para Mapa & Câmeras)
    function collapseSidebar(silent = false) {
      if (!dom.sidebarDocs) return;
      dom.sidebarDocs.classList.add('collapsed');
      if (dom.btnExpandSidebar) dom.btnExpandSidebar.classList.add('visible');
      try { localStorage.setItem('ordem_cris_sidebar_collapsed', 'true'); } catch (_) {}
      const delay = silent ? 0 : 300;
      setTimeout(() => {
        if (state.canvasEngine) state.canvasEngine.resize();
        renderDynamicCams();
      }, delay);
    }

    function uncollapseSidebar(silent = false) {
      if (!dom.sidebarDocs) return;
      dom.sidebarDocs.classList.remove('collapsed');
      if (dom.btnExpandSidebar) dom.btnExpandSidebar.classList.remove('visible');
      try { localStorage.setItem('ordem_cris_sidebar_collapsed', 'false'); } catch (_) {}
      const delay = silent ? 0 : 300;
      setTimeout(() => {
        if (state.canvasEngine) state.canvasEngine.resize();
        renderDynamicCams();
      }, delay);
    }

    if (dom.btnCollapseSidebar) {
      dom.btnCollapseSidebar.addEventListener('click', () => collapseSidebar(false));
    }
    if (dom.btnExpandSidebar) {
      dom.btnExpandSidebar.addEventListener('click', () => uncollapseSidebar(false));
    }

    // Opção B: Popout External C.R.I.S Window (2º Monitor para o Mestre e Players)
    let crisPopoutRef = null;
    let crisPopoutCheckTimer = null;
    if (dom.btnPopoutCris) {
      dom.btnPopoutCris.addEventListener('click', () => {
        const isGM = (state.mode === 'gm');
        const charId = isGM ? (state.activeDossierId || 'arthur_cervero') : state.mode;
        const campId = state.activeCampaignId || 'osnf';
        const role = state.mode || 'gm';
        try { localStorage.setItem('tabletop_active_campaign', campId); } catch (_) {}
        try { localStorage.setItem('tabletop_active_role', role); } catch (_) {}
        crisPopoutRef = window.open(`tabletop-cris.html?campaign=${campId}&char=${charId}&role=${role}`, 'cris_popout_window', 'width=1400,height=920,menubar=no,toolbar=no,location=no,status=no,resizable=yes');
        // Compacta a janela principal para liberar espaço pro Mapa e Câmeras no Monitor 1
        collapseSidebar(false);

        // Watcher de monitoramento: se o usuário fechar a janela no 'X' nativo do navegador, reincorpora na hora!
        if (crisPopoutCheckTimer) clearInterval(crisPopoutCheckTimer);
        crisPopoutCheckTimer = setInterval(() => {
          if (!crisPopoutRef || crisPopoutRef.closed) {
            clearInterval(crisPopoutCheckTimer);
            crisPopoutCheckTimer = null;
            uncollapseSidebar(false);
          }
        }, 600);
      });
    }

    // Restaura estado de recolhimento salvo
    try {
      if (localStorage.getItem('ordem_cris_sidebar_collapsed') === 'true') {
        collapseSidebar(true);
      }
    } catch (_) {}

    // =========================================================
    // GOOGLE MEET WORKSPACE CONTROLS & LAYOUT ADAPTER
    // =========================================================
    function setMeetLayout(mode) {
      state.meetLayout = mode;
      if (!dom.meetStageRoot) return;
      dom.meetStageRoot.classList.remove('meet-mode-sidebar', 'meet-mode-bottom', 'meet-mode-focus');
      dom.meetStageRoot.classList.add(`meet-mode-${mode}`);

      const labels = {
        sidebar: 'Barra Lateral',
        bottom: 'Barra Inferior',
        focus: 'Foco no Mapa'
      };
      if (dom.meetLayoutLabel) dom.meetLayoutLabel.textContent = labels[mode] || 'Barra Lateral';

      setTimeout(() => {
        if (state.canvasEngine) state.canvasEngine.resize();
        renderDynamicCams();
      }, 150);
    }

    function cycleMeetLayout() {
      const modes = ['sidebar', 'bottom', 'focus'];
      const curIdx = modes.indexOf(state.meetLayout);
      const nextMode = modes[(curIdx + 1) % modes.length];
      setMeetLayout(nextMode);
    }

    if (dom.btnMeetLayoutToggle) {
      dom.btnMeetLayoutToggle.addEventListener('click', cycleMeetLayout);
    }

    if (dom.btnMeetMinimizeStrip) {
      dom.btnMeetMinimizeStrip.addEventListener('click', () => {
        setMeetLayout(state.meetLayout === 'focus' ? 'sidebar' : 'focus');
      });
    }

    if (dom.btnMeetPinMap) {
      dom.btnMeetPinMap.addEventListener('click', () => {
        dom.btnMeetPinMap.classList.toggle('active');
      });
    }

    if (dom.btnMeetFullscreen) {
      dom.btnMeetFullscreen.addEventListener('click', () => {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      });
    }

    // Google Meet Bottom Controls Bar
    if (dom.btnMeetMic) {
      dom.btnMeetMic.addEventListener('click', async () => {
        await toggleMic();
      });
    }

    if (dom.btnMeetCam) {
      dom.btnMeetCam.addEventListener('click', () => {
        if (state.isCamActive) {
          stopWebcam();
          dom.btnMeetCam.classList.remove('active');
          dom.btnMeetCam.classList.add('muted');
        } else {
          openMediaDevicesModal();
        }
      });
    }

    if (dom.btnMeetHand) {
      dom.btnMeetHand.addEventListener('click', () => {
        state.isHandRaised = !state.isHandRaised;
        dom.btnMeetHand.classList.toggle('hand-raised', state.isHandRaised);
        const mHandBtn = document.getElementById('btn-m-meet-hand');
        if (mHandBtn) mHandBtn.classList.toggle('active', state.isHandRaised);
        renderDynamicCams();
        broadcastSocketAction({
          type: 'HAND_RAISE',
          senderId: (state.mode === 'gm') ? 'master' : state.mode,
          handRaised: state.isHandRaised
        });
      });
    }

    if (dom.btnMeetPresent) {
      dom.btnMeetPresent.addEventListener('click', () => {
        focusPlayersOnMap();
      });
    }

    // Item 5: Quick Dice Bar (D20 rápido sem a janela modal antiga)
    if (dom.btnMeetDice) {
      dom.btnMeetDice.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dom.meetQuickDiceBar) {
          const isHidden = dom.meetQuickDiceBar.style.display === 'none';
          dom.meetQuickDiceBar.style.display = isHidden ? 'flex' : 'none';
        }
      });
    }

    document.querySelectorAll('.btn-quick-die').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const diceCount = parseInt(btn.getAttribute('data-dice'), 10) || 1;
        executeFastDiceRoll(diceCount, 0, 20);
        if (dom.meetQuickDiceBar) dom.meetQuickDiceBar.style.display = 'none';
      });
    });

    const btnQuickDieMod = document.getElementById('btn-quick-die-mod');
    if (btnQuickDieMod) {
      btnQuickDieMod.addEventListener('click', (e) => {
        e.stopPropagation();
        const modStr = prompt('Bônus ou penalidade circunstancial (ex: 5, -2):', '5');
        if (modStr !== null) {
          const mod = parseInt(modStr, 10) || 0;
          executeFastDiceRoll(1, mod, 20);
        }
        if (dom.meetQuickDiceBar) dom.meetQuickDiceBar.style.display = 'none';
      });
    }

    // Item 9: Reações Emojis (Google Meet style)
    if (dom.btnMeetReactions) {
      dom.btnMeetReactions.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dom.meetReactionsPicker) {
          const isHidden = dom.meetReactionsPicker.style.display === 'none';
          dom.meetReactionsPicker.style.display = isHidden ? 'flex' : 'none';
        }
      });
    }

    document.querySelectorAll('.btn-rx').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const emoji = btn.getAttribute('data-emoji') || '💖';
        const senderId = (state.mode === 'gm') ? 'master' : state.mode;
        const senderName = (state.mode === 'gm') ? 'Mestre' : (state.data?.characters?.[state.mode]?.name || 'Investigador');
        triggerMeetReaction(emoji, senderId, senderName);
        if (dom.meetReactionsPicker) dom.meetReactionsPicker.style.display = 'none';

        broadcastSocketAction({
          type: 'MEET_REACTION',
          emoji: emoji,
          senderId: senderId,
          senderName: senderName
        });

        if (state.crisBroadcastChannel) {
          state.crisBroadcastChannel.postMessage({
            type: 'MEET_REACTION',
            emoji: emoji,
            senderId: senderId,
            senderName: senderName
          });
        }
      });
    });

    // Fecha popovers ao clicar fora
    document.addEventListener('click', () => {
      if (dom.meetQuickDiceBar) dom.meetQuickDiceBar.style.display = 'none';
      if (dom.meetReactionsPicker) dom.meetReactionsPicker.style.display = 'none';
    });

    if (dom.btnMeetSettingsPill) {
      dom.btnMeetSettingsPill.addEventListener('click', () => {
        openMediaDevicesModal();
      });
    }

    // Item 5: Pessoas na Chamada & Log de Batalha (Side Drawers Google Meet style)
    if (dom.btnMeetPeoplePill) {
      dom.btnMeetPeoplePill.addEventListener('click', togglePeopleDrawer);
    }
    const btnManageMeetPeople = document.getElementById('btn-manage-meet-people');
    if (btnManageMeetPeople) {
      btnManageMeetPeople.addEventListener('click', togglePeopleDrawer);
    }
    const meetStripTitleGroup = document.getElementById('meet-strip-title-group');
    if (meetStripTitleGroup) {
      meetStripTitleGroup.addEventListener('click', togglePeopleDrawer);
    }

    if (dom.btnClosePeopleDrawer) {
      dom.btnClosePeopleDrawer.addEventListener('click', (e) => {
        e.stopPropagation();
        const drawer = dom.meetPeopleDrawer || document.getElementById('meet-people-drawer');
        if (drawer) {
          drawer.style.display = 'none';
          drawer.classList.remove('active');
        }
        if (dom.btnMeetPeoplePill) dom.btnMeetPeoplePill.classList.remove('active');
        const mPeopleBtn = document.getElementById('btn-m-meet-people');
        if (mPeopleBtn) mPeopleBtn.classList.remove('active');
      });
    }

    document.querySelectorAll('.btn-people-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-preset');
        setCallPreset(preset);
      });
    });

    if (dom.btnMeetChatPill) {
      dom.btnMeetChatPill.addEventListener('click', () => {
        if (dom.meetBattleLogDrawer) {
          const isHidden = dom.meetBattleLogDrawer.style.display === 'none';
          dom.meetBattleLogDrawer.style.display = isHidden ? 'flex' : 'none';
          dom.btnMeetChatPill.classList.toggle('active', isHidden);
          if (isHidden) {
            // If people drawer is open, close it
            if (dom.meetPeopleDrawer) {
              dom.meetPeopleDrawer.style.display = 'none';
              if (dom.btnMeetPeoplePill) dom.btnMeetPeoplePill.classList.remove('active');
            }
            state.unreadLogCount = 0;
            if (dom.meetChatBadge) {
              dom.meetChatBadge.style.display = 'none';
              dom.meetChatBadge.textContent = '0';
            }
            if (dom.battleLogEntries) {
              dom.battleLogEntries.scrollTop = dom.battleLogEntries.scrollHeight;
            }
          }
        }
      });
    }

    if (dom.btnCloseBattleLog) {
      dom.btnCloseBattleLog.addEventListener('click', () => {
        if (dom.meetBattleLogDrawer) dom.meetBattleLogDrawer.style.display = 'none';
        if (dom.btnMeetChatPill) dom.btnMeetChatPill.classList.remove('active');
      });
    }

    if (dom.btnClearBattleLog) {
      dom.btnClearBattleLog.addEventListener('click', () => {
        if (dom.battleLogEntries) dom.battleLogEntries.innerHTML = '';
        try { localStorage.removeItem('cris_battle_log'); } catch (e) {}
      });
    }

    if (dom.btnBattleLogSend && dom.battleLogQuickInput) {
      const handleSendLog = () => {
        const txt = dom.battleLogQuickInput.value.trim();
        if (!txt) return;
        dom.battleLogQuickInput.value = '';
        const author = (state.mode === 'gm') ? 'Mestre' : (state.data?.characters?.[state.mode]?.name || state.mode);

        const isSecretCmd = txt.startsWith('/segredo') || txt.startsWith('/s ') || txt.startsWith('/mundo') || txt.startsWith('/mestre') || txt.startsWith('/r s') || txt.startsWith('/rolar s');
        const isSecret = Boolean(state.mode === 'gm' && (isSecretCmd || (dom.chkDrawerSecretToggle && dom.chkDrawerSecretToggle.checked)));

        if (txt.startsWith('/r') || txt.startsWith('/rolar') || txt.startsWith('/d20') || isSecretCmd) {
          executeFastDiceRollFromText(txt, isSecret);
        } else {
          addBattleLogEntry(author, 'chat-msg', 'Mensagem', txt, '', false, true, true, isSecret);
        }
      };
      dom.btnBattleLogSend.addEventListener('click', handleSendLog);
      dom.battleLogQuickInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleSendLog();
      });
    }

    // Sincronização em tempo real de logs entre janelas/abas via storage event
    window.addEventListener('storage', (e) => {
      if (e.key === 'cris_battle_log') {
        loadPersistedBattleLog();
      }
    });

    // Atualizador de Relógio Google Meet
    function updateMeetClock() {
      if (dom.meetClockTime) {
        dom.meetClockTime.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }
    updateMeetClock();
    setInterval(updateMeetClock, 20000);

    // Dynamic Window Resize & ResizeObserver (100% Reativo em qualquer resolução!)
    window.addEventListener('resize', () => {
      if (state.canvasEngine) state.canvasEngine.resize();
      renderDynamicCams();
    });

    if (window.ResizeObserver && dom.viewportContainer) {
      const ro = new ResizeObserver(() => {
        if (state.canvasEngine) state.canvasEngine.resize();
        adjustMeetTileSizes();
      });
      ro.observe(dom.viewportContainer);
      if (dom.meetWorkspace) ro.observe(dom.meetWorkspace);
    }
  }

  // ----------------------------------------------------
  // C.R.I.S DATA MERGER (Sincronização Bilateral Total)
  // ----------------------------------------------------
  function saveLocalChar(charId, char) {
    if (!charId || !char) return;
    try {
      localStorage.setItem(`cris_char_${charId}`, JSON.stringify(char));
    } catch (e) {}
  }

  function broadcastCharUpdate(charId, char) {
    if (!charId || !char) return;
    if (state.crisBroadcastChannel) {
      try {
        state.crisBroadcastChannel.postMessage({
          type: 'CRIS_UPDATE_CHAR',
          characterId: charId,
          character: char
        });
      } catch (e) {}
    }
    broadcastSocketAction({
      type: 'UPDATE_CHARACTER',
      charId: charId,
      character: char
    });
  }

  function mergeCrisCharacterData(target, src) {
    if (!target || !src) return;

    if (src.name) target.name = src.name;
    if (src.player) target.player = src.player;
    if (src.origin) target.origin = src.origin;
    if (src.class) target.class = src.class;
    if (src.patent) target.patent = src.patent;
    if (src.nex !== undefined) target.nex = src.nex;

    if (src.movement !== undefined) {
      target.movement = parseFloat(src.movement) || 9;
      target.speed = `${target.movement} m / ${Math.round(target.movement / 1.5)} q`;
    } else if (src.speed !== undefined) {
      target.speed = src.speed;
      const parsedM = parseFloat(src.speed);
      if (!isNaN(parsedM)) target.movement = parsedM;
    }

    if (src.peTurn !== undefined) target.peTurn = src.peTurn;
    if (src.affinity !== undefined) target.affinity = src.affinity;
    if (src.sustainedElement !== undefined) target.sustainedElement = src.sustainedElement;
    if (src.defense !== undefined) target.defense = src.defense;
    if (src.ritualsDt !== undefined || src.rituals_dt !== undefined) {
      target.rituals_dt = src.ritualsDt || src.rituals_dt;
    }

    if (src.attributes) {
      target.attributes = target.attributes || {};
      const a = src.attributes;
      const str = a.str ?? a.FOR ?? target.attributes.str ?? 1;
      const dex = a.dex ?? a.AGI ?? target.attributes.dex ?? 1;
      const int = a.int ?? a.INT ?? target.attributes.int ?? 1;
      const con = a.con ?? a.VIG ?? target.attributes.con ?? 1;
      const pre = a.pre ?? a.PRE ?? target.attributes.pre ?? 1;
      target.attributes.str = str;
      target.attributes.dex = dex;
      target.attributes.int = int;
      target.attributes.con = con;
      target.attributes.pre = pre;
      target.attributes.FOR = str;
      target.attributes.AGI = dex;
      target.attributes.INT = int;
      target.attributes.VIG = con;
      target.attributes.PRE = pre;
    }

    if (src.currentPv !== undefined) { target.currentPv = src.currentPv; target.hp = src.currentPv; }
    else if (src.hp !== undefined) { target.hp = src.hp; target.currentPv = src.hp; }

    if (src.maxPv !== undefined) { target.maxPv = src.maxPv; target.max_hp = src.maxPv; }
    else if (src.max_hp !== undefined) { target.max_hp = src.max_hp; target.maxPv = src.max_hp; }

    if (src.currentSan !== undefined) { target.currentSan = src.currentSan; target.san = src.currentSan; }
    else if (src.san !== undefined) { target.san = src.san; target.currentSan = src.san; }

    if (src.maxSan !== undefined) { target.maxSan = src.maxSan; target.max_san = src.maxSan; }
    else if (src.max_san !== undefined) { target.max_san = src.max_san; target.maxSan = src.max_san; }

    if (src.currentPe !== undefined) { target.currentPe = src.currentPe; target.pe = src.currentPe; }
    else if (src.pe !== undefined) { target.pe = src.pe; target.currentPe = src.pe; }

    if (src.maxPe !== undefined) { target.maxPe = src.maxPe; target.max_pe = src.maxPe; }
    else if (src.max_pe !== undefined) { target.max_pe = src.max_pe; target.maxPe = src.max_pe; }

    if (Array.isArray(src.skills)) target.skills = src.skills;
    if (Array.isArray(src.inventory)) target.inventory = src.inventory;
    if (Array.isArray(src.attacks)) target.attacks = src.attacks;
    if (Array.isArray(src.powers)) {
      target.powers = src.powers;
      target.abilities = src.powers;
    } else if (Array.isArray(src.abilities)) {
      target.abilities = src.abilities;
      target.powers = src.abilities;
    }
    if (Array.isArray(src.rituals)) target.rituals = src.rituals;
    if (src.deathMarks) {
      target.deathMarks = src.deathMarks;
      const dCount = target.deathMarks.filter(Boolean).length;
      target.isDead = (dCount >= 3 || Boolean(src.isDead));
      if (dCount > 0) target.deathMode = true;
    }
    if (src.madnessMarks) {
      target.madnessMarks = src.madnessMarks;
      const mCount = target.madnessMarks.filter(Boolean).length;
      target.isInsane = (mCount >= 3 || Boolean(src.isInsane));
      if (mCount > 0) target.madnessMode = true;
    }
    if (src.track !== undefined) target.track = src.track;
    if (src.affinity !== undefined) target.affinity = src.affinity;
    if (Array.isArray(src.conditions)) target.conditions = [...src.conditions];
    if (src.isPdOn !== undefined) target.isPdOn = Boolean(src.isPdOn);
    if (src.currentPd !== undefined) { target.currentPd = src.currentPd; target.pd = src.currentPd; }
    if (src.maxPd !== undefined) target.maxPd = src.maxPd;
    if (src.useExperienceLevel !== undefined) target.useExperienceLevel = Boolean(src.useExperienceLevel);
    if (src.experienceLevel !== undefined) target.experienceLevel = src.experienceLevel;
    if (src.exposureNex !== undefined) target.exposureNex = src.exposureNex;
    if (src.sceneFearCount !== undefined) target.sceneFearCount = src.sceneFearCount;
    if (src.sceneCalmCount !== undefined) target.sceneCalmCount = src.sceneCalmCount;
    if (Array.isArray(src.activeFearEffects)) target.activeFearEffects = [...src.activeFearEffects];
    if (src.surrenderedToFearSession !== undefined) target.surrenderedToFearSession = Boolean(src.surrenderedToFearSession);
    if (src.activeComplexCast !== undefined) target.activeComplexCast = src.activeComplexCast;

    if (src.deathMode !== undefined) target.deathMode = src.deathMode;
    if (src.madnessMode !== undefined) target.madnessMode = src.madnessMode;
    if (src.isDead !== undefined) target.isDead = Boolean(src.isDead);
    if (src.isInsane !== undefined) target.isInsane = Boolean(src.isInsane);

    // Sincronização do Enigma de Medo & Buffs da Ameaça
    if (src.immunitiesText !== undefined) target.immunitiesText = src.immunitiesText;
    if (src.resistancesText !== undefined) {
      target.resistancesText = src.resistancesText;
      target.resistances = src.resistancesText;
    }
    if (src.vulnerabilitiesText !== undefined) target.vulnerabilitiesText = src.vulnerabilitiesText;
    if (src.enigmaOfFear !== undefined) target.enigmaOfFear = src.enigmaOfFear;
    if (src.enigmaConfig !== undefined) target.enigmaConfig = src.enigmaConfig;
    if (src.enigmaSolved !== undefined) target.enigmaSolved = Boolean(src.enigmaSolved);
    if (window.BestiaryEngine && window.BestiaryEngine.isThreatEntity(target) && (src.enigmaConfig !== undefined || src.enigmaSolved !== undefined)) {
      window.BestiaryEngine.applyEnigmaState(target);
    }
  }

  // ----------------------------------------------------
  // C.R.I.S REALTIME SYNC (BroadcastChannel: ordem_cris_channel)
  // ----------------------------------------------------
  function setupCrisBroadcastChannel() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const channel = new BroadcastChannel('ordem_cris_channel');
      channel.onmessage = (event) => {
        const msg = event.data;
        if (!msg || !msg.type) return;

        if (msg.type === 'CRIS_WINDOW_READY') {
          channel.postMessage({
            type: 'TABLETOP_INIT_DATA',
            characters: state.data.characters,
            activeCampaignId: state.activeCampaignId || 'osnf',
            campaigns: state.campaigns || state.data.campaigns,
            activeCharacterId: (state.mode === 'gm' ? state.activeDossierId : state.mode),
            role: state.mode || 'gm'
          });
        } else if (msg.type === 'SPAWN_TOKEN_FROM_EXTERNAL') {
          if (msg.charId) {
            spawnTokenOnActiveScenario(msg.charId, msg.pos);
          }
        } else if (msg.type === 'CRIS_UPDATE_CHAR') {
          if (msg.characterId && msg.character && state.data && state.data.characters) {
            let char = state.data.characters[msg.characterId];
            if (!char) {
              state.data.characters[msg.characterId] = msg.character;
              char = state.data.characters[msg.characterId];
            } else {
              mergeCrisCharacterData(char, msg.character);
            }

            // Sincroniza tokens no mapa
            if (state.canvasEngine) {
              const tok = state.canvasEngine.tokens.find(t => t.character_id === msg.characterId);
              if (tok) {
                tok.hp = char.hp;
                tok.max_hp = char.max_hp;
                tok.san = char.san;
                tok.pe = char.pe;
                tok.deathMarks = char.deathMarks;
                tok.madnessMarks = char.madnessMarks;
                tok.deathMode = char.deathMode;
                tok.madnessMode = char.madnessMode;
                tok.isDead = char.isDead;
                tok.isInsane = char.isInsane;
                if (char.name) tok.name = char.name;
                state.canvasEngine.render();
              }
            }

            // Persiste localmente para sessões futuras
            saveLocalChar(msg.characterId, char);

            // Atualiza câmeras com selos de status
            renderDynamicCams();

            // Atualiza dossiê ativo se for este personagem
            if (state.activeDossierId === msg.characterId) {
              renderCrisPage1(char);
              renderCrisPage2(char);
              renderCrisPage4(char);
              updateCrisVitalsDisplay(char);
              if (dom.dossierCharName) dom.dossierCharName.textContent = char.name;
            }

            // Atualiza câmeras de participantes estilo Google Meet
            renderDynamicCams();
          }
        } else if (msg.type === 'CRIS_UPDATE_VITALS') {
          const char = state.data.characters[msg.characterId];
          if (char && msg.vitals) {
            if (msg.vitals.hp !== undefined) {
              char.hp = msg.vitals.hp;
              char.currentPv = msg.vitals.hp;
            }
            if (msg.vitals.maxHp !== undefined) {
              char.max_hp = msg.vitals.maxHp;
              char.maxPv = msg.vitals.maxHp;
            }
            if (msg.vitals.san !== undefined) {
              char.san = msg.vitals.san;
              char.currentSan = msg.vitals.san;
            }
            if (msg.vitals.pe !== undefined) {
              char.pe = msg.vitals.pe;
              char.currentPe = msg.vitals.pe;
            }
            if (state.canvasEngine) {
              const tok = state.canvasEngine.tokens.find(t => t.character_id === msg.characterId);
              if (tok) {
                tok.hp = char.hp;
                tok.max_hp = char.max_hp;
                tok.san = char.san;
                tok.pe = char.pe;
                state.canvasEngine.render();
              }
            }
            try {
              localStorage.setItem(`cris_char_${msg.characterId}`, JSON.stringify(char));
            } catch (e) {}
            if (state.activeDossierId === msg.characterId) {
              updateCrisVitalsDisplay(char);
            }
            renderDynamicCams();
          }
        } else if (msg.type === 'CRIS_ROLL') {
          if (msg.rollResult) {
            showCrisRollToast(msg.rollResult);
            logDiceMessage(formatCrisRollHtml(msg.rollResult));
          }
        } else if (msg.type === 'CRIS_REINCORPORATE') {
          uncollapseSidebar(false);
          if (msg.characterId) {
            selectDossier(msg.characterId);
          }
        } else if (msg.type === 'MEET_REACTION') {
          if (msg.emoji) {
            triggerMeetReaction(msg.emoji, msg.senderId);
          }
        } else if (msg.type === 'MEET_SPEAKING') {
          if (msg.playerId) {
            const card = document.querySelector(`.meet-player-card[data-player-id="${msg.playerId}"]`);
            if (card) card.classList.toggle('speaking', Boolean(msg.isSpeaking));
            const chip = document.querySelector(`.m-cams-chip[data-player-id="${msg.playerId}"]`);
            if (chip) chip.classList.toggle('speaking', Boolean(msg.isSpeaking));
          }
        } else if (msg.type === 'BATTLE_LOG_ENTRY') {
          if (msg.author && msg.title) {
            addBattleLogEntry(msg.author, msg.typeKey || 'chat-msg', msg.title, msg.body || '', msg.total || '', Boolean(msg.isCrit));
          }
        } else if (msg.type === 'MEET_CALL_MEMBERS_SYNC') {
          if (Array.isArray(msg.activeCallMembers)) {
            state.activeCallMembers = new Set(msg.activeCallMembers.filter(id => id === 'master' || (state.data && state.data.characters && state.data.characters[id] && isHumanPlayerCharacter(state.data.characters[id]))));
            renderDynamicCams();
          }
        } else if (msg.type === 'MEET_JOIN') {
          if (msg.charId && state.data && state.data.characters && state.data.characters[msg.charId] && isHumanPlayerCharacter(state.data.characters[msg.charId])) {
            getActiveCallMembers().add(msg.charId);
            renderDynamicCams();
          }
        } else if (msg.type === 'MEET_LEAVE') {
          if (msg.charId && state.activeCallMembers) {
            state.activeCallMembers.delete(msg.charId);
            renderDynamicCams();
          }
        }
      };
      state.crisBroadcastChannel = channel;

      // Broadcast presence if local mode is a player
      if (state.mode && state.mode !== 'gm') {
        try {
          channel.postMessage({ type: 'MEET_JOIN', charId: state.mode });
        } catch (e) {}
      }

      window.addEventListener('beforeunload', () => {
        if (state.crisBroadcastChannel && state.mode && state.mode !== 'gm') {
          try {
            state.crisBroadcastChannel.postMessage({ type: 'MEET_LEAVE', charId: state.mode });
          } catch (e) {}
        }
      });
    } catch (err) {
      console.warn('Erro ao configurar canal C.R.I.S:', err);
    }
  }

  // ----------------------------------------------------
  // MODE & PERMISSIONS (GM vs PLAYER - Point 1)
  // ----------------------------------------------------
  function syncPlayerVisionAndToken(charId, centerCamera = false, canAutoSpawn = false) {
    if (!charId || charId === 'gm' || charId === 'master' || !state.canvasEngine) return;
    let cObj = state.data?.characters?.[charId] || null;
    if (!cObj) {
      try {
        const userChars = JSON.parse(localStorage.getItem('ordo_user_characters') || '[]');
        cObj = userChars.find(c => c && c.id === charId) || null;
        if (cObj && state.data) {
          cObj.category = 'player';
          state.data.characters = state.data.characters || {};
          state.data.characters[charId] = cObj;
        }
      } catch (_) {}
    }

    state.canvasEngine.isGM = false;
    state.canvasEngine.localPlayerId = charId;
    state.canvasEngine.activeLayer = 'tokens';

    if (Array.isArray(state.canvasEngine.tokens)) {
      let myToken = state.canvasEngine.tokens.find(t =>
        t.character_id === charId ||
        t.id === 'tok_' + charId ||
        (cObj && cObj.name && t.name === cObj.name && t.type === 'player')
      );

      if (!myToken && cObj && canAutoSpawn) {
        const camp = state.data?.campaigns?.find(c => c.id === state.activeCampaignId);
        const scen = camp?.scenarios?.find(s => s.id === state.activeScenarioId) || camp?.scenarios?.[0];
        const spawn = scen?.player_spawn || state.canvasEngine.playerSpawn || { x: 360, y: 360 };
        const grid = state.canvasEngine.gridSize || 60;
        const playerCount = state.canvasEngine.tokens.filter(t => t.type === 'player').length;
        myToken = {
          id: 'tok_' + charId,
          character_id: charId,
          name: cObj.name || 'Investigador',
          type: 'player',
          layer: 'tokens',
          visible_to_players: true,
          x: spawn.x + (playerCount % 4) * grid,
          y: spawn.y + Math.floor(playerCount / 4) * grid,
          size: 60,
          image: cObj.image || cObj.sheetPictureURL || 'assets/thumbnails/elemento_medo.webp',
          hp: cObj.currentPv ?? cObj.hp ?? 20,
          max_hp: cObj.maxPv ?? cObj.max_hp ?? 20,
          san: cObj.currentSan ?? cObj.san ?? 20,
          max_san: cObj.maxSan ?? cObj.max_san ?? 20,
          pe: cObj.currentPe ?? cObj.pe ?? 5,
          max_pe: cObj.maxPe ?? cObj.max_pe ?? 5
        };
        state.canvasEngine.tokens.push(myToken);
        state.canvasEngine.setTokens(state.canvasEngine.tokens);
      } else if (myToken) {
        myToken.character_id = charId;
        myToken.type = 'player';
        myToken.visible_to_players = true;
        myToken.layer = 'tokens';
        if (cObj) {
          myToken.name = cObj.name || myToken.name;
          if (cObj.image || cObj.sheetPictureURL) {
            myToken.image = cObj.image || cObj.sheetPictureURL;
          }
        }
      }

      if (myToken) {
        state.canvasEngine.selectedToken = myToken;
        if (typeof state.canvasEngine.syncPlayerVision === 'function') {
          state.canvasEngine.syncPlayerVision(false);
        }
        if (centerCamera) {
          const w = state.canvasEngine.width || dom.canvas.width || 800;
          const h = state.canvasEngine.height || dom.canvas.height || 600;
          state.canvasEngine.panX = (w / 2) - (myToken.x * state.canvasEngine.scale);
          state.canvasEngine.panY = (h / 2) - (myToken.y * state.canvasEngine.scale);
          state.canvasEngine.render();
        }
      }
    }
  }

  function applyModePermissions() {
    const isGM = (state.mode === 'gm');
    document.body.classList.toggle('mode-player', !isGM);
    document.body.classList.toggle('mode-gm', isGM);

    // Oculta seletor de Visão (jogadores nunca podem trocar para Visão de Mestre)
    const roleBox = document.getElementById('role-switcher-box') || dom.roleSwitcher?.closest('.select-box');
    if (roleBox) {
      roleBox.style.setProperty('display', 'none', 'important');
    }

    const char = (!isGM && state.data && state.data.characters) ? state.data.characters[state.mode] : null;
    const roleTextEl = document.getElementById('hud-role-readonly-text');
    if (roleTextEl) {
      if (isGM) {
        roleTextEl.textContent = '👑 Visão: Mestre';
        roleTextEl.style.color = '#ffd700';
      } else {
        roleTextEl.textContent = `🕵️ Visão: ${char ? char.name : state.mode}`;
        roleTextEl.style.color = '#00e5ff';
      }
    }

    if (dom.meetActiveRoleTag) {
      if (isGM) {
        dom.meetActiveRoleTag.textContent = '👑 Mestre';
      } else {
        dom.meetActiveRoleTag.textContent = char ? `👤 ${char.name}` : `👤 ${state.mode}`;
      }
    }

    if (dom.gmLayerControls) dom.gmLayerControls.style.display = isGM ? 'flex' : 'none';
    if (dom.drawerSecretBar) dom.drawerSecretBar.style.display = isGM ? 'flex' : 'none';
    if (dom.gmSecretRollContainer) dom.gmSecretRollContainer.style.display = isGM ? 'flex' : 'none';

    // Pasta de cenários e troca de mapa é estritamente restrita ao Mestre
    const scenarioBox = document.querySelector('.scenario-folder-box');
    if (scenarioBox) {
      scenarioBox.style.display = isGM ? 'flex' : 'none';
    }

    if (!isGM) {
      // Associa automaticamente a visão e o token ao personagem do jogador
      syncPlayerVisionAndToken(state.mode, false);

      // In player mode, allow selecting agents from pills to take notes
      dom.rosterPills.style.display = 'flex';
      const rosterHint = document.getElementById('player-roster-hint');
      if (rosterHint) rosterHint.style.display = 'block';
      dom.folderTabs.forEach(t => {
        if (t.getAttribute('data-cat') !== 'player') {
          t.style.display = 'none';
        } else {
          t.style.display = 'flex';
        }
      });
      // Player cannot edit notes
      dom.fieldNotesView.style.display = 'none';

      // Item 7: Jogadores NÃO podem transferir nem abrir cenários da mesa
      if (dom.btnOpenScenariosDrawer) {
        dom.btnOpenScenariosDrawer.disabled = true;
        dom.btnOpenScenariosDrawer.title = '🔒 Apenas o Mestre pode alterar o cenário da mesa';
        dom.btnOpenScenariosDrawer.style.opacity = '0.6';
        dom.btnOpenScenariosDrawer.style.cursor = 'not-allowed';
      }
      renderFolderCategory('player');
      selectDossier(state.mode);
    } else {
      hidePlayerTargetNotesView();
      const rosterHint = document.getElementById('player-roster-hint');
      if (rosterHint) rosterHint.style.display = 'none';
      dom.rosterPills.style.display = 'flex';
      dom.folderTabs.forEach(t => {
        t.style.display = 'flex';
      });
      if (dom.btnOpenScenariosDrawer) {
        dom.btnOpenScenariosDrawer.disabled = false;
        dom.btnOpenScenariosDrawer.title = 'Abrir Pasta de Cenários da Campanha';
        dom.btnOpenScenariosDrawer.style.opacity = '1';
        dom.btnOpenScenariosDrawer.style.cursor = 'pointer';
      }
      renderFolderCategory(state.activeDossierCategory || 'player');
      if (state.activeDossierId && state.data?.characters?.[state.activeDossierId]) {
        selectDossier(state.activeDossierId);
      }
    }
  }

  // ----------------------------------------------------
  // FOLDER CATEGORIES & DOSSIER SYSTEM
  // ----------------------------------------------------
  function renderFolderCategory(cat) {
    state.activeDossierCategory = cat;
    const threatFilterBar = document.getElementById('roster-threat-filter-bar');
    if (cat === 'notes') {
      if (state.mode !== 'gm') {
        alert('As anotações confidenciais de campo são acessíveis apenas pelo Mestre!');
        return;
      }
      if (threatFilterBar) threatFilterBar.style.display = 'none';
      dom.dossierCard.style.display = 'none';
      dom.rosterPills.style.display = 'none';
      dom.fieldNotesView.style.display = 'flex';
      loadSavedNotes();
      return;
    }

    dom.fieldNotesView.style.display = 'none';
    dom.dossierCard.style.display = 'flex';
    dom.rosterPills.style.display = 'flex';
    dom.rosterPills.innerHTML = '';

    const isThreatTab = (cat === 'enemy' || cat === 'boss');
    const activeSystemBook = window.BestiaryEngine ? window.BestiaryEngine.getActiveSystemBook(state) : 'ordem_1_3';

    if (threatFilterBar) {
      threatFilterBar.style.display = isThreatTab ? 'flex' : 'none';
      const sahChip = document.getElementById('roster-chip-sah');
      if (sahChip) {
        sahChip.style.display = (activeSystemBook === 'sobrevivendo_ao_horror') ? 'inline-flex' : 'none';
      }
      if (activeSystemBook !== 'sobrevivendo_ao_horror' && state.rosterThreatElem === 'sah') {
        state.rosterThreatElem = 'all';
      }
      const searchIn = document.getElementById('roster-threat-search');
      if (searchIn && !searchIn.dataset.bound) {
        searchIn.dataset.bound = '1';
        searchIn.addEventListener('input', () => {
          state.rosterThreatSearch = searchIn.value || '';
          renderFolderCategory(state.activeDossierCategory);
        });
      }
      const chipsWrap = document.getElementById('roster-threat-chips');
      if (chipsWrap) {
        if (!chipsWrap.dataset.bound) {
          chipsWrap.dataset.bound = '1';
          chipsWrap.addEventListener('click', (ev) => {
            const btn = ev.target.closest('.roster-elem-chip');
            if (!btn) return;
            state.rosterThreatElem = btn.getAttribute('data-elem') || 'all';
            renderFolderCategory(state.activeDossierCategory);
          });
        }
        const curElem = state.rosterThreatElem || 'all';
        chipsWrap.querySelectorAll('.roster-elem-chip').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-elem') === curElem);
        });
      }
    }

    let chars = [];
    if (cat === 'player') {
      const seenIds = new Set();
      // 1. O próprio personagem do jogador é SEMPRE o primeiro da lista!
      if (state.mode && state.mode !== 'gm') {
        let myChar = state.data.characters[state.mode];
        if (!myChar) {
          myChar = {
            id: state.mode,
            name: 'Meu Investigador',
            category: 'player',
            class: 'Especialista',
            origin: 'Investigador',
            nex: '50%',
            hp: 24, max_hp: 24, currentPv: 24, maxPv: 24,
            san: 20, max_san: 20, currentSan: 20, maxSan: 20,
            pe: 6, max_pe: 6, currentPe: 6, maxPe: 6,
            defense: 14,
            attributes: { dex: 2, str: 1, int: 3, pre: 2, con: 2 },
            attributesMap: { AGI: 2, FOR: 1, INT: 3, PRE: 2, VIG: 2 },
            image: 'assets/thumbnails/elemento_medo.webp',
            sheetPictureURL: 'assets/thumbnails/elemento_medo.webp'
          };
          state.data.characters[state.mode] = myChar;
        }
        chars.push(myChar);
        seenIds.add(state.mode);
      }
      // 2. Inclui todos os jogadores conectados na sala no momento
      (state.activeRoomMembersList || []).forEach(m => {
        if (!m.isGM && m.characterId && m.characterId !== 'agente_celular' && !seenIds.has(m.characterId)) {
          const ch = state.data.characters[m.characterId] || m.character;
          if (ch) {
            chars.push(ch);
            seenIds.add(m.characterId);
          }
        }
      });
      // 3. Inclui os investigadores da campanha ativa primeiro, depois os demais
      const activeCampObj = (state.data?.campaigns || []).find(c => c.id === state.activeCampaignId);
      if (activeCampObj && Array.isArray(activeCampObj.players)) {
        activeCampObj.players.forEach(pid => {
          const ch = state.data.characters[pid];
          if (ch && !seenIds.has(pid)) {
            chars.push(ch);
            seenIds.add(pid);
          }
        });
      }
      Object.values(state.data.characters).forEach(c => {
        if (!seenIds.has(c.id) && (c.category === 'player' || (!c.category && isHumanPlayerCharacter(c)))) {
          chars.push(c);
          seenIds.add(c.id);
        }
      });
    } else if (window.BestiaryEngine && (cat === 'enemy' || cat === 'boss')) {
      const subElem = state.rosterThreatElem || 'all';
      const baseList = window.BestiaryEngine.getFilteredThreats(state.data.characters, {
        state,
        systemBook: activeSystemBook,
        filter: cat,
        search: state.rosterThreatSearch || ''
      });
      chars = baseList.filter(m => {
        if (!subElem || subElem === 'all') return true;
        if (subElem === 'sah') return m.sourceBook === 'sobrevivendo_ao_horror';
        if (subElem === 'realidade') return m.element === 'Realidade' || m.threatGroup === 'realidade' || m.threatGroup === 'animal';
        if (subElem.startsWith('elem:')) {
          return (m.element || '').toLowerCase() === subElem.slice(5).toLowerCase();
        }
        return true;
      });
    } else {
      chars = Object.values(state.data.characters).filter(c => c.category === cat);
    }

    const isPlayerMode = (state.mode && state.mode !== 'gm');
    chars.forEach(c => {
      const pill = document.createElement('button');
      const isMe = isPlayerMode && (c.id === state.mode);
      const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(c) : (c.category === 'enemy' || c.category === 'boss');
      const fallbackThumb = isThreat ? 'assets/thumbnails/elemento_medo.webp' : 'assets/thumbnails/elemento_medo.webp';
      pill.className = `roster-pill-btn ${c.id === state.activeDossierId ? 'active' : ''}`;
      pill.setAttribute('data-char-id', c.id);
      const labelText = isPlayerMode
        ? (isMe ? `⭐ Minha Ficha (${c.name})` : `📝 ${c.name}`)
        : c.name;
      const sahPillBadge = (isThreat && c.sourceBook === 'sobrevivendo_ao_horror')
        ? ' <em class="bestiary-sah-badge">SaH</em>'
        : '';
      pill.innerHTML = `
        <img src="${c.image || fallbackThumb}" alt="${c.name}" onerror="this.src='${fallbackThumb}'">
        <span>${labelText}${sahPillBadge}</span>
      `;
      pill.addEventListener('click', () => {
        selectDossier(c.id);
      });
      dom.rosterPills.appendChild(pill);
    });

    // Se o personagem atualmente selecionado não pertence a esta categoria, seleciona o padrão
    const isCurrentInCat = chars.some(c => c.id === state.activeDossierId);
    if (!isCurrentInCat && chars.length > 0) {
      const defaultCharId = (state.mode && state.mode !== 'gm') ? state.mode : chars[0].id;
      selectDossier(defaultCharId);
    }
  }

  function selectDossier(charId) {
    state.activeDossierId = charId;
    try {
      localStorage.setItem('tabletop_active_dossier', charId);
    } catch (e) {}
    const isPlayer = (state.mode && state.mode !== 'gm');
    const isOtherAgent = isPlayer && (charId !== state.mode);

    if (isOtherAgent) {
      showPlayerTargetNotesView(charId);
    } else {
      hidePlayerTargetNotesView();
      renderDossier(charId);
    }

    renderPillsActiveState();
    renderDynamicCams();

    if (state.canvasEngine) {
      const matchTok = state.canvasEngine.tokens.find(t => t.character_id === charId);
      if (matchTok) {
        state.canvasEngine.selectedToken = matchTok;
        state.canvasEngine.render();
      }
    }
  }

  function showPlayerTargetNotesView(targetId) {
    if (!state.data || !state.data.characters) return;
    const target = state.data.characters[targetId];
    if (!target) return;

    if (dom.dossierCard) dom.dossierCard.style.display = 'none';
    if (dom.fieldNotesView) dom.fieldNotesView.style.display = 'none';
    const notesView = document.getElementById('player-target-notes-view');
    if (!notesView) return;

    notesView.style.display = 'flex';

    // Populate target data
    const avatar = document.getElementById('target-notes-avatar');
    if (avatar) {
      avatar.src = target.image || target.sheetPictureURL || 'assets/thumbnails/dante.webp';
      avatar.style.width = '100%';
      avatar.style.height = '100%';
      avatar.style.objectFit = 'cover';
      avatar.style.display = 'block';
    }

    const nameEl = document.getElementById('target-notes-name');
    if (nameEl) nameEl.textContent = target.name;

    const classEl = document.getElementById('target-notes-class');
    if (classEl) classEl.textContent = `${target.class || 'Agente'} (${target.track || 'Geral'}) • NEX ${target.nex || '0%'}`;

    const privBadge = document.getElementById('target-notes-privacy-badge');
    if (privBadge) {
      privBadge.textContent = target.category === 'player' ? '👤 AGENTE PARCEIRO' : '🔒 ARQUIVO CONFIDENCIAL';
    }

    // Load saved notes for this (my_char -> target_char)
    const textarea = document.getElementById('target-char-notes-textarea');
    const saveKey = `player_notes_${state.mode}_${targetId}`;
    if (textarea) {
      textarea.value = localStorage.getItem(saveKey) || '';
      textarea.oninput = () => {
        localStorage.setItem(saveKey, textarea.value);
        const statusBadge = document.getElementById('target-notes-save-badge');
        if (statusBadge) {
          statusBadge.textContent = '💾 Salvo';
        }
      };
    }

    // Return to my sheet button (Bottom and Top)
    const btnReturn = document.getElementById('btn-return-my-sheet');
    const btnReturnTop = document.getElementById('btn-return-my-sheet-top');
    const myChar = state.data.characters[state.mode];
    const myName = myChar ? myChar.name : 'Minha Ficha';
    if (btnReturn) {
      btnReturn.textContent = `◀ Retornar à Minha Ficha (${myName})`;
      btnReturn.onclick = () => {
        selectDossier(state.mode);
      };
    }
    if (btnReturnTop) {
      btnReturnTop.textContent = `◀ Minha Ficha (${myName})`;
      btnReturnTop.onclick = () => {
        selectDossier(state.mode);
      };
    }
  }

  function hidePlayerTargetNotesView() {
    const notesView = document.getElementById('player-target-notes-view');
    if (notesView) notesView.style.display = 'none';
    if (dom.dossierCard) dom.dossierCard.style.display = 'flex';
  }

  function renderPillsActiveState() {
    document.querySelectorAll('.roster-pill-btn').forEach(pill => {
      const pid = pill.getAttribute('data-char-id');
      if (pid && pid === state.activeDossierId) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });
  }

  // ----------------------------------------------------
  // C.R.I.S 5-PAGE DOSSIER RENDERING & INTERACTION
  // ----------------------------------------------------
  function renderDossier(charId) {
    if (!state.data || !state.data.characters) return;
    const char = state.data.characters[charId];
    if (!char) return;

    // Header bar
    const isThreatDossier = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(char) : (char.category === 'enemy' || char.category === 'boss');
    if (dom.dossierCharName) dom.dossierCharName.textContent = char.name;
    if (dom.dossierCharClass) {
      if (isThreatDossier) {
        const sahTag = char.sourceBook === 'sobrevivendo_ao_horror' ? ' • [SaH]' : '';
        dom.dossierCharClass.textContent = `${char.class || 'Ameaça'} (${char.size || 'Médio'}) • ${char.threat || ('VD ' + (char.vd ?? 0))}${sahTag}`;
        dom.dossierCharClass.style.cursor = '';
        dom.dossierCharClass.onclick = null;
      } else {
        const resolvedCls = char.class || char.className || 'Combatente';
        const resolvedTrk = char.track || char.trackName || 'Sem Trilha';
        dom.dossierCharClass.textContent = `${resolvedCls} (${resolvedTrk}) • NEX ${char.nex || '5%'}`;
        dom.dossierCharClass.title = 'Clique para escolher Classe, Trilha e Poderes';
        dom.dossierCharClass.style.cursor = 'pointer';
        dom.dossierCharClass.onclick = () => {
          if (window.ProgressionEngine) {
            window.ProgressionEngine.openProgressionModal(char, 'trilhas', (updated) => {
              recalculateCharacterDefenses(updated);
              saveLocalChar(updated.id, updated);
              broadcastCharUpdate(updated.id, updated);
              renderDossier(updated.id);
            });
          }
        };
      }
    }
    if (dom.folderBadge) {
      dom.folderBadge.textContent = char.category === 'boss' ? 'PERIGO IMINENTE // RELÍQUIA' : 
                                   isThreatDossier ? 'AMEAÇA CATALOGADA // BESTIÁRIO' : 'CONFIDENCIAL // ORDO';
    }

    // Ensure defenses are calculated
    recalculateCharacterDefenses(char);

    // Render all 5 pages
    renderCrisPage1(char);
    renderCrisPage2(char);
    renderCrisPage3(char);
    renderCrisPage4(char);
    renderCrisPage5(char);

    // Quick Action Tray Buttons (Bottom of screen for Player mode)
    if (dom.actionButtonsList) {
      dom.actionButtonsList.innerHTML = '';
      const abilitiesList = char.abilities || char.powers || [];
      abilitiesList.forEach(ab => {
        const abBtn = document.createElement('button');
        abBtn.className = 'btn-ability';
        abBtn.innerHTML = `
          <span>⚡ ${ab.name}</span>
          <span class="ab-cost">${ab.cost || 'Passiva'}</span>
        `;
        abBtn.title = ab.desc || ab.description || '';
        abBtn.addEventListener('click', () => {
          handleUseAbility(char, ab);
        });
        dom.actionButtonsList.appendChild(abBtn);
      });

      // Quick Action Tray: Rituais do Personagem
      (char.rituals || []).forEach(rit => {
        const ritBtn = document.createElement('button');
        ritBtn.className = 'btn-ability btn-ritual-tray';
        ritBtn.innerHTML = `
          <span>🔮 ${rit.name}</span>
          <span class="ab-cost">${rit.cost || '1 PE'}</span>
        `;
        ritBtn.title = `${rit.element || 'Paranormal'} • ${rit.circle || '1º'} • DT ${char.rituals_dt || 18}\n${rit.desc || rit.description || ''}`;
        ritBtn.addEventListener('click', () => {
          handleCastRitual(char, rit);
        });
        dom.actionButtonsList.appendChild(ritBtn);
      });

      if (state.activeGameMode === 'sobrevivendo_ao_horror') {
        const injuryBtn = document.createElement('button');
        injuryBtn.className = 'btn-ability btn-debilitating-injury';
        injuryBtn.innerHTML = `<span>🩸 Ferimento Debilitante</span><span class="ab-cost">1d6</span>`;
        injuryBtn.title = 'Rolar 1d6 na Tabela de Ferimentos Debilitantes (Suplemento Sobrevivendo ao Horror p. 106)';
        injuryBtn.addEventListener('click', () => {
          rollDebilitatingInjury(char);
        });
        dom.actionButtonsList.appendChild(injuryBtn);
      }
    }
  }

  function renderCrisPage1(char) {
    // 1. Reactive Portrait Machine (C.R.I.S 5 States + Dead + Insane)
    const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(char) : (char.category === 'enemy' || char.category === 'boss');
    const deathCount = (char.deathMarks || []).filter(Boolean).length;
    const isDead = deathCount >= 3 || Boolean(char.isDead);
    const curPv = Number(char.currentPv !== undefined ? char.currentPv : char.hp) || 0;
    const maxPv = Number(char.maxPv || char.max_hp) || 1;
    const isDying = isDead || Boolean(char.deathMode) || deathCount > 0 || curPv <= 0;

    const maxSanNum = Number(char.maxSan || char.max_san) || 0;
    const hasSanityPool = !isThreat && maxSanNum > 0;
    const madCount = (char.madnessMarks || []).filter(Boolean).length;
    const isInsane = hasSanityPool && (madCount >= 3 || Boolean(char.isInsane));
    const curSan = Number(char.currentSan !== undefined ? char.currentSan : char.san) || 0;
    const maxSan = maxSanNum || 1;
    const isCrazy = hasSanityPool && (isInsane || Boolean(char.madnessMode) || madCount > 0 || curSan <= 0);

    const fallbackThumb = isThreat ? 'assets/thumbnails/elemento_medo.webp' : 'assets/thumbnails/elemento_medo.webp';
    const portraitUrl = window.CrisEngine ? window.CrisEngine.getActivePortraitURL(char) : (char.image || fallbackThumb);
    if (dom.dossierPhotoImg) {
      dom.dossierPhotoImg.src = portraitUrl;
      dom.dossierPhotoImg.onerror = () => { dom.dossierPhotoImg.src = fallbackThumb; };
    }

    const pfpBox = document.querySelector('.cris-pfp-box');
    const badgeEl = document.getElementById('cris-page-reactive-badge');
    if (pfpBox) {
      pfpBox.classList.remove('state-normal', 'state-hurt', 'state-dying', 'state-dead', 'state-disturbed', 'state-crazy', 'state-insane');
      let badgeText = 'NORMAL';
      let badgeClass = 'badge-normal';

      if (isThreat) {
        if (curPv <= 0 || isDead) {
          pfpBox.classList.add('state-dead');
          badgeText = '💀 DERROTADO';
          badgeClass = 'badge-dead';
        } else if (curPv / maxPv <= 0.5) {
          pfpBox.classList.add('state-hurt');
          badgeText = 'MACHUCADO (<=50%)';
          badgeClass = 'badge-hurt';
        } else {
          pfpBox.classList.add('state-normal');
          badgeText = 'NORMAL';
          badgeClass = 'badge-normal';
        }
      } else if (isDead) {
        pfpBox.classList.add('state-dead');
        badgeText = '💀 MORTO';
        badgeClass = 'badge-dead';
      } else if (isDying) {
        pfpBox.classList.add('state-dying');
        badgeText = `⚠️ MORRENDO (${deathCount}/3)`;
        badgeClass = 'badge-dying';
      } else if (isInsane) {
        pfpBox.classList.add('state-insane');
        badgeText = '🌀 INSANO (NPC)';
        badgeClass = 'badge-insane';
      } else if (isCrazy) {
        pfpBox.classList.add('state-crazy');
        badgeText = `🌀 ENLOUQUECENDO (${madCount}/3)`;
        badgeClass = 'badge-crazy';
      } else if (curPv / maxPv <= 0.5) {
        pfpBox.classList.add('state-hurt');
        badgeText = 'FERIDO (<=50%)';
        badgeClass = 'badge-hurt';
      } else if (hasSanityPool && curSan / maxSan <= 0.5) {
        pfpBox.classList.add('state-disturbed');
        badgeText = 'PERTURBADO (<=50%)';
        badgeClass = 'badge-disturbed';
      } else {
        pfpBox.classList.add('state-normal');
      }

      if (badgeEl) {
        badgeEl.className = `reactive-badge ${badgeClass}`;
        badgeEl.textContent = badgeText;
      }
    }

    // 2. Agent Bio & Lines
    if (dom.dossierCharNameLine) dom.dossierCharNameLine.textContent = char.name;
    if (dom.dossierOriginLine) dom.dossierOriginLine.textContent = char.backgroundName || char.origin || 'Desconhecida';

    // 3. Sigilo Atributos SVG (Official Pentagram)
    const agiVal = char.attributes?.dex ?? char.attributes?.AGI ?? 1;
    const forVal = char.attributes?.str ?? char.attributes?.FOR ?? 1;
    const intVal = char.attributes?.int ?? char.attributes?.INT ?? 1;
    const preVal = char.attributes?.pre ?? char.attributes?.PRE ?? 1;
    const vigVal = char.attributes?.con ?? char.attributes?.VIG ?? 1;

    if (dom.sigilAgi) dom.sigilAgi.textContent = agiVal;
    if (dom.sigilFor) dom.sigilFor.textContent = forVal;
    if (dom.sigilInt) dom.sigilInt.textContent = intVal;
    if (dom.sigilPre) dom.sigilPre.textContent = preVal;
    if (dom.sigilVig) dom.sigilVig.textContent = vigVal;

    // 4. C.R.I.S Condition Markers (Marcas de Morte e Loucura)
    char.deathMarks = char.deathMarks || [false, false, false];
    char.madnessMarks = char.madnessMarks || [false, false, false];
    dom.deathMarks.forEach((cb, idx) => {
      if (cb) cb.checked = Boolean(char.deathMarks[idx]);
    });
    dom.madnessMarks.forEach((cb, idx) => {
      if (cb) cb.checked = Boolean(char.madnessMarks[idx]);
    });
    if (dom.btnToggleDeathMode) {
      dom.btnToggleDeathMode.classList.toggle('active', Boolean(char.deathMode));
    }
    if (dom.btnToggleMadnessMode) {
      dom.btnToggleMadnessMode.classList.toggle('active', Boolean(char.madnessMode));
    }

    // 5. Quick Metrics (Regra Oficial Ordem 1.3: Limite PE/Turno = NEX / 5; Sobrevivente = 1; SaH Nível & NEX separados)
    const isHorrorSheet = (state.activeGameMode === 'sobrevivendo_ao_horror');
    if (dom.metricNex) {
      if (isHorrorSheet && char.useExperienceLevel && window.SahSubsystemsEngine) {
        const effLvl = window.SahSubsystemsEngine.getEffectiveLevel(char);
        const expNex = window.SahSubsystemsEngine.getExposureNexPercent(char);
        dom.metricNex.textContent = `Nv.${effLvl} / ${expNex}%`;
        dom.metricNex.title = `Nível de Experiência ${effLvl} • Exposição Paranormal NEX ${expNex}%`;
      } else {
        dom.metricNex.textContent = char.nex || '50%';
        dom.metricNex.title = '';
      }
    }
    const nexInt = parseInt(char.nex, 10);
    const officialPeTurn = (char.class === 'Sobrevivente' || char.className === 'Sobrevivente')
      ? 1
      : (isHorrorSheet && char.useExperienceLevel && window.SahSubsystemsEngine
          ? window.SahSubsystemsEngine.getEffectiveLevel(char)
          : Math.max(1, Math.floor((isNaN(nexInt) ? 5 : nexInt) / 5)));
    if (dom.metricPeTurno) {
      const peLimitVal = char.peTurn ?? char.pe_per_turn ?? officialPeTurn;
      if (!isThreat && window.TabletopTacticsEngine) {
        const stPe = window.TabletopTacticsEngine.getPeTurnStatus(char);
        dom.metricPeTurno.textContent = stPe.spent > 0 ? `${stPe.spent}/${peLimitVal}` : `${peLimitVal}`;
        dom.metricPeTurno.style.color = stPe.exceeded ? '#f87171' : (stPe.spent >= peLimitVal ? '#f5c451' : '');
        dom.metricPeTurno.title = `Limite por Turno: ${peLimitVal} PE • Gasto neste turno: ${stPe.spent} PE (clique para iniciar Novo Turno)`;
        dom.metricPeTurno.style.cursor = 'pointer';
        dom.metricPeTurno.onclick = () => {
          window.TabletopTacticsEngine.resetPeTurnForChar(char);
          renderCrisPage1(char);
          showToast(`↺ Limite de PE/Turno de <strong>${char.name}</strong> resetado (0/${peLimitVal}).`, 'info');
        };
      } else {
        dom.metricPeTurno.textContent = peLimitVal;
        dom.metricPeTurno.style.color = '';
        dom.metricPeTurno.onclick = null;
      }
    }
    const rawMoveStr = String(char.movement !== undefined ? char.movement : (char.speed !== undefined ? char.speed : '9'));
    const moveMatch = rawMoveStr.match(/(\d+(?:[.,]\d+)?)/);
    if (/im[oó]vel/i.test(rawMoveStr) && !moveMatch) {
      char.speed = '0 m / 0 q (Imóvel)';
    } else {
      const m = moveMatch ? parseFloat(moveMatch[1].replace(',', '.')) : (isThreat ? 0 : 9);
      char.movement = m;
      char.speed = `${m} m / ${Math.round(m / 1.5)} q`;
    }
    if (dom.metricSpeed) dom.metricSpeed.textContent = char.speed;

    // 6. Vitals Interactive Bars (+ Barra Unificada PD e Central SaH)
    updateCrisVitalsDisplay(char);
    const horrorWrapEl = document.getElementById('cris-horror-mechanics-wrap');
    if (horrorWrapEl && window.SahSubsystemsEngine && typeof window.SahSubsystemsEngine.renderSheetHorrorToolbar === 'function') {
      window.SahSubsystemsEngine.renderSheetHorrorToolbar(char, horrorWrapEl, (updatedChar) => {
        recalculateCharacterDefenses(updatedChar);
        renderDossier(updatedChar.id);
      });
    }

    // 7. Defesas Unificadas (Equipamento + Sobrecarga + 38 Condições Oficiais + Poderes + Enigma)
    recalculateCharacterDefenses(char);
    if (dom.crisDefVal) dom.crisDefVal.textContent = char.defense ?? 10;
    if (dom.crisDefCalc) {
      dom.crisDefCalc.textContent = char._defCalcLabel || `= 10 + AGI ${agiVal}`;
    }
    if (dom.crisBlockVal) dom.crisBlockVal.textContent = char.block ?? 0;
    if (dom.crisDodgeVal) dom.crisDodgeVal.textContent = char.dodge ?? (char.defense ?? 10);

    // 7.5 Faixa de 38 Condições Oficiais & Automação na Ficha
    const condStripEl = document.getElementById('cris-sheet-conditions-strip');
    if (condStripEl && window.TokenConditionsModule && typeof window.TokenConditionsModule.renderSheetConditionsStrip === 'function') {
      window.TokenConditionsModule.renderSheetConditionsStrip(char, condStripEl, () => {
        renderDossier(char.id);
      });
    }

    // 8. Painel de Enigma de Medo & Presença Perturbadora em 1 Clique (Página 1 — Perfil)
    const enigmaBoxP1 = document.getElementById('cris-enigma-widget-p1');
    if (enigmaBoxP1 && window.BestiaryEngine) {
      window.BestiaryEngine.renderEnigmaWidget(char, enigmaBoxP1, {
        isGM: state.mode === 'gm',
        onUpdate: handleEnigmaUpdatedOnTabletop
      });
    }
    const existingDpBtn = document.getElementById('btn-dossier-disturbing-presence');
    if (existingDpBtn) existingDpBtn.remove();
    if (isThreat && state.mode === 'gm' && window.TabletopTacticsEngine) {
      const dpObj = window.TabletopTacticsEngine.parseDisturbingPresence(char);
      if (dpObj && enigmaBoxP1 && enigmaBoxP1.parentElement) {
        const dpBtn = document.createElement('button');
        dpBtn.id = 'btn-dossier-disturbing-presence';
        dpBtn.type = 'button';
        dpBtn.className = 'btn-sah-danger';
        dpBtn.style.cssText = 'width:100%; margin:8px 0 2px; padding:7px 10px; font-size:11.5px;';
        dpBtn.innerHTML = `😱 Exigir Presença Perturbadora (DT ${dpObj.dt} • ${dpObj.damage} Mental)`;
        dpBtn.addEventListener('click', () => {
          window.TabletopTacticsEngine.openDisturbingPresenceModal(char);
        });
        enigmaBoxP1.parentElement.insertBefore(dpBtn, enigmaBoxP1);
      }
    }
  }

  function handleEnigmaUpdatedOnTabletop(char, meta = {}) {
    if (!char) return;
    saveLocalChar(char.id, char);
    broadcastCharUpdate(char.id, char);

    if (state.canvasEngine && Array.isArray(state.canvasEngine.tokens)) {
      let tokenTouched = false;
      const hasEnigma = window.BestiaryEngine ? window.BestiaryEngine.hasActiveEnigmaConfig(char) : Boolean(char.enigmaOfFear);
      state.canvasEngine.tokens.forEach(tok => {
        if (tok.character_id === char.id) {
          tok.enigmaActive = hasEnigma;
          tok.enigmaSolved = Boolean(char.enigmaSolved);
          tokenTouched = true;
        }
      });
      if (tokenTouched) {
        state.canvasEngine.render();
        syncMapTokensToServer();
      }
    }

    if (state.activeDossierId === char.id) {
      renderDossier(char.id);
    }

    if (meta.toggledSolved) {
      const pills = window.BestiaryEngine ? window.BestiaryEngine.getEnigmaBuffPills(char) : [];
      const buffsTxt = pills.length > 0 ? ` (${pills.join(' • ')})` : '';
      if (char.enigmaSolved) {
        addBattleLogEntry(
          'Mestre',
          'roll-ritual',
          `🔓 ENIGMA DE MEDO RESOLVIDO!`,
          `O vínculo paranormal de <strong>${char.name}</strong> foi rompido! Buffs desativados${buffsTxt}.`,
          'RESOLVIDO',
          true
        );
        showToast(`🔓 Enigma de Medo de <strong>${char.name}</strong> resolvido! Buffs desativados.`, 'success');
      } else {
        addBattleLogEntry(
          'Mestre',
          'roll-ritual',
          `🔒 Enigma de Medo Reativado`,
          `Os buffs paranormais de <strong>${char.name}</strong> voltaram a ficar ativos${buffsTxt}.`,
          'ATIVO',
          false
        );
        showToast(`🔒 Enigma de Medo de <strong>${char.name}</strong> reativado.`, 'info');
      }
    } else if (meta.savedConfig) {
      showToast(`💾 Enigma de Medo atualizado em <strong>${char.name}</strong>.`, 'success');
    } else if (meta.removedEnigma) {
      showToast(`🗑️ Enigma de Medo removido de <strong>${char.name}</strong>.`, 'info');
    }
  }

  function renderCrisPage2(char) {
    renderSkillsRows(char);
    renderAttacksList(char);

    // Se for ameaça/monstro, ativa a sub-aba de COMBATE por padrão para exibir os ataques prontos
    if (char && (char.category === 'enemy' || char.category === 'boss')) {
      const page2 = document.getElementById('page-2-content');
      if (page2) {
        page2.querySelectorAll('.cris-subtab-btn').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-subtab') === 'combate');
        });
        page2.querySelectorAll('.cris-subview').forEach(v => {
          v.classList.toggle('active', v.id === 'subview-combate');
        });
      }
    }
  }

  function renderSkillsRows(char) {
    if (!dom.crisSkillsRows) return;
    dom.crisSkillsRows.innerHTML = '';
    const isOverloaded = (char.currentLoad || 0) > (char.maxLoad || 0);

    const skillsList = (char.skills && char.skills.length > 0)
      ? char.skills
      : (window.CrisEngine ? window.CrisEngine.SKILLS_DEFINITIONS : []);

    skillsList.forEach(sk => {
      const row = document.createElement('div');
      row.className = 'skill-row';
      if (sk.loadPenalty && isOverloaded) {
        row.classList.add('has-penalty');
      }

      const trainingDegree = sk.trainingDegree || (sk.bonus >= 15 ? '15' : sk.bonus >= 10 ? '10' : sk.bonus >= 5 ? '5' : '0');
      if (trainingDegree === '15') row.classList.add('expert');
      else if (trainingDegree === '10') row.classList.add('veteran');
      else if (trainingDegree === '5') row.classList.add('trained');

      const attrMap = { FOR: 'str', AGI: 'dex', INT: 'int', VIG: 'con', PRE: 'pre' };
      const attrKey = attrMap[sk.attribute] || sk.attribute?.toLowerCase();
      const baseAttrVal = (char.attributes && char.attributes[attrKey] !== undefined)
        ? char.attributes[attrKey]
        : ((char.attributes && char.attributes[sk.attribute] !== undefined) ? char.attributes[sk.attribute] : 1);
      const condMods = window.TokenConditionsModule ? window.TokenConditionsModule.getModifiersForCharacter(char) : null;
      const condSkillDelta = condMods ? (condMods.getSkillDiceMod(sk.attribute, sk.name).diceMod || 0) : 0;
      const enigmaDelta = parseInt(sk.enigmaDicePenalty, 10) || 0;
      const attrVal = baseAttrVal + condSkillDelta + enigmaDelta;

      const rawDiceStr = attrVal > 0 ? `${attrVal}d20` : `${Math.abs(attrVal) + 2}d20 kl1`;
      const diceNotation = (condSkillDelta < 0 || enigmaDelta < 0)
        ? `<span style="color:#f87171;" title="Modificador de Condição/Enigma (${condSkillDelta + enigmaDelta}d20)">${rawDiceStr}</span>`
        : rawDiceStr;
      let totalBonus = (parseInt(trainingDegree, 10) || 0) + (sk.otherBonus || sk.other || 0);
      if (sk.loadPenalty && isOverloaded) {
        totalBonus -= 5;
      }

      row.innerHTML = `
        <span class="s-icon" title="Rolar Perícia">🎲</span>
        <span class="s-name" title="${sk.description ? sk.description.replace(/<[^>]+>/g, ' ') : sk.name}">${sk.name}</span>
        <span class="s-attr">${diceNotation}</span>
        <span class="s-bonus">${totalBonus >= 0 ? '+' + totalBonus : totalBonus}</span>
        <span class="s-tr" title="Clique para alternar treino (+0 / +5 / +10 / +15)">+${trainingDegree}</span>
        <span class="s-oth" title="Clique para editar bônus outros">${(sk.otherBonus || sk.other) > 0 ? '+' + (sk.otherBonus || sk.other) : '-'}</span>
      `;

      // Clique em Treino (+0 / +5 / +10 / +15)
      const trEl = row.querySelector('.s-tr');
      if (trEl) {
        trEl.style.cursor = 'pointer';
        trEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const cur = parseInt(sk.trainingDegree || (sk.bonus >= 15 ? '15' : sk.bonus >= 10 ? '10' : sk.bonus >= 5 ? '5' : '0'), 10) || 0;
          const next = (cur === 0 ? '5' : cur === 5 ? '10' : cur === 10 ? '15' : '0');
          sk.trainingDegree = next;
          sk.bonus = parseInt(next, 10);
          renderSkillsRows(char);
          renderCrisPage1(char);
          if (state.crisBroadcastChannel) {
            state.crisBroadcastChannel.postMessage({
              type: 'TABLETOP_INIT_DATA',
              characters: state.data.characters,
              activeCharacterId: (state.mode === 'gm' ? state.activeDossierId : state.mode),
            role: state.mode || 'gm'
            });
          }
        });
      }

      // Clique em Outros Bônus
      const othEl = row.querySelector('.s-oth');
      if (othEl) {
        othEl.style.cursor = 'pointer';
        othEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const curOth = sk.otherBonus || sk.other || 0;
          const res = prompt(`Editar Bônus Outros para ${sk.name} (Atual: ${curOth}):`, curOth);
          if (res === null) return;
          const parsed = parseInt(res.trim(), 10);
          if (!isNaN(parsed)) {
            sk.otherBonus = parsed;
            sk.other = parsed;
            renderSkillsRows(char);
            renderCrisPage1(char);
          }
        });
      }

      row.addEventListener('click', () => {
        const isThreatOrNpc = Boolean(
          char.category === 'enemy' ||
          char.category === 'boss' ||
          char.category === 'npc' ||
          char.origin === 'Criatura Paranormal' ||
          (char.class && char.class.includes('Criatura'))
        );
        const isSecret = Boolean(isThreatOrNpc || (state.mode === 'gm' && dom.chkDrawerSecretToggle && dom.chkDrawerSecretToggle.checked));

        if (window.CrisEngine) {
          const rollRes = window.CrisEngine.rollSkill(char, sk.name);
          rollRes.author = char.name;
          rollRes.title = `${char.name} rolou ${sk.name}`;
          rollRes.isSecret = isSecret;
          showCrisRollToast(rollRes);
          logDiceMessage(formatCrisRollHtml(rollRes));
        } else {
          openDiceModal();
          dom.diceBonus.value = totalBonus;
          rollOrdemDice(attrVal, totalBonus, 20, `${char.name}: Teste de ${sk.name} [${sk.attribute}]`, isSecret);
        }
      });

      dom.crisSkillsRows.appendChild(row);
    });
  }

  function renderAttacksList(char) {
    if (!dom.crisAttacksList) return;
    dom.crisAttacksList.innerHTML = '';
    const query = state.crisFilters.attacks || '';

    const attacks = (char.attacks || []).filter(atk => {
      if (!query) return true;
      return atk.name.toLowerCase().includes(query) || (atk.description && atk.description.toLowerCase().includes(query));
    });

    if (attacks.length === 0) {
      dom.crisAttacksList.innerHTML = '<div class="cris-empty-msg">Nenhum ataque cadastrado ou correspondente à busca.</div>';
      return;
    }

    attacks.forEach(atk => {
      const card = document.createElement('div');
      card.className = 'attack-card';
      const critRange = atk.criticalRange || atk.crit_threat || 20;
      const critMult = atk.criticalMult || atk.crit_mult || 2;
      const dmgType = atk.damageType || atk.damage_type || 'Geral';
      const skillName = atk.skillUsed || atk.skill || 'Luta';

      card.innerHTML = `
        <div class="att-head">
          <div class="att-title-group">
            <span class="att-name">${atk.name}</span>
            <span class="att-stats-pill">${atk.damage} [${dmgType}]</span>
          </div>
          <button class="att-roll-btn" title="Rolar Ataque e Dano C.R.I.S">🎲</button>
        </div>
        <div class="att-body">
          <div class="att-body-row">
            <span>Teste: <strong>${skillName}</strong></span>
            <span>Crítico: <strong>${critRange}/x${critMult}</strong></span>
          </div>
          <div class="att-body-row">
            <span>Alcance: <strong>${atk.range || 'Corpo a corpo'}</strong></span>
          </div>
          ${(atk.description || atk.desc) ? `<div class="att-desc">${atk.description || atk.desc}</div>` : ''}
        </div>
      `;

      const rollBtn = card.querySelector('.att-roll-btn');
      rollBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        rollAttackAction(char, atk);
      });

      dom.crisAttacksList.appendChild(card);
    });
  }

  function renderCrisPage3(char) {
    renderAbilitiesList(char);
    renderRitualsList(char);
  }

  function renderAbilitiesList(char) {
    const progBtn = document.getElementById('btn-open-progression-modal');
    if (progBtn) {
      const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(char) : (char.category === 'enemy' || char.category === 'boss');
      progBtn.style.display = isThreat ? 'none' : 'inline-flex';
      progBtn.onclick = () => {
        if (window.ProgressionEngine) {
          window.ProgressionEngine.openProgressionModal(char, 'trilhas', (updated) => {
            recalculateCharacterDefenses(updated);
            saveLocalChar(updated.id, updated);
            broadcastCharUpdate(updated.id, updated);
            renderDossier(updated.id);
          });
        }
      };
    }

    const enigmaBoxP3 = document.getElementById('cris-enigma-widget-p3');
    if (enigmaBoxP3 && window.BestiaryEngine) {
      window.BestiaryEngine.renderEnigmaWidget(char, enigmaBoxP3, {
        isGM: state.mode === 'gm',
        onUpdate: handleEnigmaUpdatedOnTabletop
      });
    }

    if (!dom.crisAbilitiesList) return;
    dom.crisAbilitiesList.innerHTML = '';
    const query = state.crisFilters.abilities || '';

    const list = char.abilities || char.powers || [];
    const abilities = list.filter(ab => {
      const name = ab.name || '';
      const desc = ab.desc || ab.description || '';
      if (!query) return true;
      return name.toLowerCase().includes(query) || desc.toLowerCase().includes(query);
    });

    if (abilities.length === 0) {
      dom.crisAbilitiesList.innerHTML = '<div class="cris-empty-msg">Nenhuma habilidade cadastrada ou encontrada.</div>';
      return;
    }

    abilities.forEach((ab) => {
      const item = document.createElement('div');
      item.className = `cris-accordion-card open${ab.disabledByEnigma ? ' is-enigma-disabled' : ''}`;
      const descText = ab.desc || ab.description || '';
      const costText = ab.cost || 'Passiva';
      item.innerHTML = `
        <div class="acc-head">
          <div class="acc-title-group">
            <span class="acc-chevron">▼</span>
            <span class="acc-title">${ab.name}</span>
          </div>
          <span class="acc-badge">${costText}</span>
        </div>
        <div class="acc-body">
          <p class="acc-desc-text">${descText}</p>
          <div class="acc-actions">
            <button class="btn-use-power">${ab.disabledByEnigma ? '🚫 Desativada (Enigma Resolvido)' : '⚡ Usar Habilidade'}</button>
          </div>
        </div>
      `;

      const head = item.querySelector('.acc-head');
      head.addEventListener('click', () => {
        item.classList.toggle('open');
      });

      const actBtn = item.querySelector('.btn-use-power');
      actBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleUseAbility(char, ab);
      });

      dom.crisAbilitiesList.appendChild(item);
    });
  }

  function renderRitualsList(char) {
    if (window.RitualsEngine && typeof window.RitualsEngine.renderRitualsList === 'function') {
      return window.RitualsEngine.renderRitualsList(char, dom.crisRitualsList);
    }
    if (!dom.crisRitualsList) return;
    dom.crisRitualsList.innerHTML = '';
    if (dom.crisRitualsDt) {
      const pre = (char.attributes?.pre ?? char.attributes?.PRE) || 1;
      const peTurn = char.peTurn ?? char.pe_turn ?? (parseInt(char.nex, 10) / 10 || 1);
      const dt = window.CrisEngine ? window.CrisEngine.calcRitualsDc(peTurn, pre, 0) : (char.rituals_dt || (10 + peTurn + pre));
      dom.crisRitualsDt.textContent = dt;
      char.rituals_dt = dt;
    }
    const query = state.crisFilters.rituals || '';

    const rituals = (char.rituals || []).filter(rit => {
      if (!query) return true;
      return rit.name.toLowerCase().includes(query) || (rit.desc && rit.desc.toLowerCase().includes(query));
    });

    if (rituals.length === 0) {
      dom.crisRitualsList.innerHTML = '<div class="cris-empty-msg">Nenhum ritual cadastrado ou encontrado.</div>';
      return;
    }

    rituals.forEach((rit) => {
      const item = document.createElement('div');
      item.className = 'cris-accordion-card open';
      const elem = rit.element || 'Conhecimento';
      const color = getElementColor(elem);

      item.innerHTML = `
        <div class="acc-head">
          <div class="acc-title-group">
            <span class="acc-chevron">▼</span>
            <span class="acc-title">${rit.name}</span>
          </div>
          <div style="display:flex; gap:4px; align-items:center;">
            <span class="acc-badge" style="color: ${color}; border: 1px solid ${color}">${elem}</span>
            <span class="acc-badge">${rit.cost || '1 PE'}</span>
          </div>
        </div>
        <div class="acc-body">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:10px; color:#9ca3af; font-family:var(--font-mono);">
            <span>Círculo: <strong style="color:#fff">${rit.circle || '1º'}</strong></span>
            <span>Execução: <strong style="color:#fff">${rit.execution || 'Padrão'}</strong></span>
            <span>Alcance: <strong style="color:#fff">${rit.range || 'Curto'}</strong></span>
          </div>
          <p class="acc-desc-text" style="margin-bottom:8px;">${rit.desc || ''}</p>
          <div class="acc-actions">
            <button class="btn-use-power">🔮 Conjurar Ritual</button>
          </div>
        </div>
      `;

      const head = item.querySelector('.acc-head');
      head.addEventListener('click', () => {
        item.classList.toggle('open');
      });

      const castBtn = item.querySelector('.btn-use-power');
      castBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCastRitual(char, rit);
      });

      dom.crisRitualsList.appendChild(item);
    });
  }

  function getElementColor(elem) {
    switch((elem || '').toLowerCase()) {
      case 'sangue': return '#ef4444';
      case 'morte': return '#a3a3a3';
      case 'energia': return '#a855f7';
      case 'conhecimento': return '#eab308';
      case 'medo': return '#ffffff';
      default: return '#c084fc';
    }
  }

  function renderCrisPage4(char) {
    renderInventoryStats(char);
    renderInventoryList(char);
  }

  function renderInventoryStats(char) {
    const summary = (window.ArsenalEngine && typeof window.ArsenalEngine.computeInventorySummary === 'function')
      ? window.ArsenalEngine.computeInventorySummary(char)
      : null;

    const patentLabel = summary ? summary.patentLabel : (char.patent || 'Recruta');
    const prestigeVal = summary ? summary.prestige : (char.prestigePoints ?? 0);
    const creditVal = summary ? summary.credits : (char.creditsLimit || 'Baixo');
    const lims = summary ? summary.limits : { I: 2, II: 0, III: 0, IV: 0 };
    const counts = summary ? summary.counts : { I: 0, II: 0, III: 0, IV: 0 };

    if (dom.invPrestigeVal) dom.invPrestigeVal.textContent = prestigeVal;
    const patentSelect = document.getElementById('inv-patent-select');
    if (patentSelect) {
      const opt = Array.from(patentSelect.options).find(o => o.value.toLowerCase() === String(patentLabel).split('(')[0].trim().toLowerCase());
      if (opt) patentSelect.value = opt.value;
    } else if (dom.invPatentVal) {
      dom.invPatentVal.textContent = patentLabel;
    }
    if (dom.invCreditVal) dom.invCreditVal.textContent = creditVal;

    if (dom.limCat1) dom.limCat1.textContent = lims.I ?? 0;
    if (dom.limCat2) dom.limCat2.textContent = lims.II ?? 0;
    if (dom.limCat3) dom.limCat3.textContent = lims.III ?? 0;
    if (dom.limCat4) dom.limCat4.textContent = lims.IV ?? 0;

    if (dom.curCat1) {
      dom.curCat1.textContent = counts.I || 0;
      dom.curCat1.classList.toggle('over-limit', (counts.I || 0) > (lims.I ?? 0));
    }
    if (dom.curCat2) {
      dom.curCat2.textContent = counts.II || 0;
      dom.curCat2.classList.toggle('over-limit', (counts.II || 0) > (lims.II ?? 0));
    }
    if (dom.curCat3) {
      dom.curCat3.textContent = counts.III || 0;
      dom.curCat3.classList.toggle('over-limit', (counts.III || 0) > (lims.III ?? 0));
    }
    if (dom.curCat4) {
      dom.curCat4.textContent = counts.IV || 0;
      dom.curCat4.classList.toggle('over-limit', (counts.IV || 0) > (lims.IV ?? 0));
    }

    const currentSlots = summary ? summary.currentLoad : (char.inventory || []).reduce((s, i) => s + Number(i.slots ?? 1), 0);
    const maxCap = summary ? summary.maxLoad : (window.CrisEngine ? window.CrisEngine.calcMaxLoad(char) : 5);

    char.currentLoad = currentSlots;
    char.maxLoad = maxCap;

    const fmtSlots = (v) => String(v).replace('.', ',');
    if (dom.invLoadCur) dom.invLoadCur.textContent = fmtSlots(currentSlots);
    if (dom.invLoadMax) dom.invLoadMax.textContent = maxCap;

    const loadBox = dom.invLoadCur ? dom.invLoadCur.closest('.inv-stat-dual-box') : null;
    if (loadBox) {
      loadBox.classList.toggle('overloaded', currentSlots > maxCap);
      loadBox.title = currentSlots > maxCap
        ? `SOBRECARREGADO (${fmtSlots(currentSlots)}/${maxCap} esp. — Limite Absoluto: ${maxCap * 2}): -5 Defesa, -5 em Acrobacia/Crime/Furtividade e -3m deslocamento`
        : `Carga Normal (${fmtSlots(currentSlots)}/${maxCap} espaços)`;
    }
  }

  function renderInventoryList(char) {
    if (!dom.crisInventoryItems) return;
    dom.crisInventoryItems.innerHTML = '';
    const query = state.crisFilters.inventory || '';

    const fullInventory = char.inventory || [];
    const entries = fullInventory
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => {
        if (!query) return true;
        const descTxt = item.description || item.desc || '';
        return (item.name || '').toLowerCase().includes(query) || descTxt.toLowerCase().includes(query);
      });

    if (entries.length === 0) {
      dom.crisInventoryItems.innerHTML = '<div class="cris-empty-msg">Nenhum item no inventário. Clique em "🛡️ Arsenal" para requisitar equipamentos oficiais.</div>';
      return;
    }

    entries.forEach(({ item, originalIndex }) => {
      const card = document.createElement('div');
      card.className = 'inv-card';
      if (item.equipped) card.style.borderColor = '#f5c451';

      const defVal = item.defense_bonus ?? item.defenseBonus ?? 0;
      const slotStr = String(item.slots ?? 1).replace('.', ',');
      const canAtk = window.ArsenalEngine && window.ArsenalEngine.canItemGenerateAttack(item);
      const usableSpec = window.TabletopTacticsEngine?.classifyUsableItem?.(item) || null;
      const descTxt = item.description || item.desc || '';

      card.innerHTML = `
        <div class="inv-card-top-line">
          <div class="inv-card-left" style="flex:1; min-width:0; cursor:${descTxt ? 'pointer' : 'default'};">
            <span class="inv-card-title">${item.name}${item.sourceBook === 'sobrevivendo_ao_horror' ? ' <span class="arsenal-badge-sah">SaH</span>' : ''}</span>
          </div>
          <label class="inv-card-check" title="${item.equipped ? 'Item Equipado (Clique para Desequipar)' : 'Clique para Equipar'}">
            <input type="checkbox" class="inv-checkbox" ${item.equipped ? 'checked' : ''}>
          </label>
        </div>
        <div class="inv-card-bottom-line">
          <span class="inv-card-sub">
            Cat. ${item.category ?? '0'} • ${slotStr} esp.
            ${defVal ? `• <span style="color:#60a5fa">+${defVal} Def</span>` : ''}
            ${item.damage ? `• <span style="color:#f87171">${item.damage}${item.critRange ? ` (${item.critRange}/x${item.critMult || 2})` : ''}</span>` : ''}
          </span>
          <div class="inv-card-mini-actions">
            ${usableSpec ? `<button type="button" class="btn-inv-mini btn-inv-use" style="background:rgba(249,115,22,0.2); border-color:#fb923c; color:#fed7aa; font-weight:700; padding:2px 7px;" title="${usableSpec.kind === 'explosive' ? 'Arremessar / Detonar Explosivo (Área 6m + Teste de Resistência)' : 'Usar Consumível'}">${usableSpec.kind === 'explosive' ? '💣 Arremessar' : '🩹 Usar'}</button>` : ''}
            <button type="button" class="btn-inv-mini btn-inv-bench" title="Bancada: Modificações & Maldições">⚙️</button>
            ${canAtk ? `<button type="button" class="btn-inv-mini btn-inv-atk" title="Sincronizar Ataque na Aba Combate">⚔️</button>` : ''}
            <button type="button" class="btn-inv-mini danger btn-inv-del" title="Remover do Inventário">🗑️</button>
          </div>
        </div>
        ${descTxt ? `<div class="inv-card-desc-expand" style="display:none; margin-top:6px; padding-top:6px; border-top:1px dashed rgba(255,255,255,0.08); font-size:10.5px; color:#9ca3af; white-space:pre-line;"></div>` : ''}
      `;

      const descEl = card.querySelector('.inv-card-desc-expand');
      if (descEl) {
        descEl.textContent = descTxt;
        card.querySelector('.inv-card-left').addEventListener('click', () => {
          descEl.style.display = descEl.style.display === 'none' ? 'block' : 'none';
        });
      }

      card.querySelector('.btn-inv-use')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.TabletopTacticsEngine?.openGrenadeModal) {
          window.TabletopTacticsEngine.openGrenadeModal(char, item, originalIndex, () => {
            renderCrisPage1(char);
            renderCrisPage4(char);
          });
        }
      });

      card.querySelector('.btn-inv-bench').addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.ArsenalEngine) {
          window.ArsenalEngine.openWorkbenchForInventoryItem(char, originalIndex);
        }
      });

      const atkBtn = card.querySelector('.btn-inv-atk');
      if (atkBtn) {
        atkBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.ArsenalEngine) {
            window.ArsenalEngine.upsertLinkedAttackOnCharacter(char, item);
            renderAttacksList(char);
            saveLocalChar(char.id, char);
            broadcastCharUpdate(char.id, char);
          }
        });
      }

      card.querySelector('.btn-inv-del').addEventListener('click', (e) => {
        e.stopPropagation();
        const removed = char.inventory.splice(originalIndex, 1)[0];
        if (removed && removed.id && Array.isArray(char.attacks)) {
          char.attacks = char.attacks.filter(a => a.linkedItemId !== removed.id);
          renderAttacksList(char);
        }
        recalculateCharacterDefenses(char);
        renderCrisPage1(char);
        renderCrisPage4(char);
        saveLocalChar(char.id, char);
        broadcastCharUpdate(char.id, char);
      });

      const chk = card.querySelector('.inv-checkbox');
      chk.addEventListener('change', (e) => {
        e.stopPropagation();
        toggleItemEquipped(char, originalIndex);
      });

      dom.crisInventoryItems.appendChild(card);
    });
  }

  function renderCrisPage5(char) {
    const details = char.details || {};
    const phys = details.physical || {};
    const psycho = details.psychological || {};

    if (dom.descAge) dom.descAge.textContent = phys.age || '27 anos';
    if (dom.descGender) dom.descGender.textContent = phys.gender || 'Masculino';
    if (dom.descHeight) dom.descHeight.textContent = phys.height || '1.78 m';
    if (dom.descWeight) dom.descWeight.textContent = phys.weight || '74 kg';
    if (dom.descBlood) dom.descBlood.textContent = phys.blood_type || 'A+';

    if (dom.descBackstory) dom.descBackstory.textContent = details.backstory || char.backstory || 'Sem histórico registrado.';

    if (dom.descMotivation) dom.descMotivation.textContent = psycho.motivation || 'Honrar a Ordem.';
    if (dom.descNightmare) dom.descNightmare.textContent = psycho.nightmare || 'O desconhecido.';
    if (dom.descConnections) dom.descConnections.textContent = psycho.connections || 'Companheiros de equipe.';

    if (dom.agentNotesTextarea) {
      const saved = localStorage.getItem(`ordem_agent_notes_${char.id}`);
      dom.agentNotesTextarea.value = saved !== null ? saved : (details.notes || '');
    }
  }

  function getAttrName(abbr) {
    switch(abbr) {
      case 'AGI': return 'Agilidade';
      case 'FOR': return 'Força';
      case 'INT': return 'Intelecto';
      case 'PRE': return 'Presença';
      case 'VIG': return 'Vigor';
      default: return abbr;
    }
  }

  function toggleItemEquipped(char, itemIndex) {
    if (!char.inventory || !char.inventory[itemIndex]) return;
    const item = char.inventory[itemIndex];
    item.equipped = !item.equipped;

    recalculateCharacterDefenses(char);
    renderCrisPage1(char);
    renderCrisPage4(char);
    saveLocalChar(char.id, char);
    broadcastCharUpdate(char.id, char);

    if (state.canvasEngine) {
      const tok = state.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) tok.defense = char.defense;
      state.canvasEngine.render();
    }
    renderDynamicCams();
  }

  function recalculateCharacterDefenses(char) {
    if (window.ProgressionEngine && typeof window.ProgressionEngine.applyPassivePowerBonuses === 'function') {
      window.ProgressionEngine.applyPassivePowerBonuses(char);
    }
    const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(char) : (char.category === 'enemy' || char.category === 'boss');
    const agiVal = char.attributes?.dex ?? char.attributes?.AGI ?? 1;
    const fortSkill = (char.skills || []).find(s => s.name.toLowerCase() === 'fortitude');
    const fortBonus = (fortSkill && (fortSkill.bonus || 0) >= 5) ? ((fortSkill.bonus || 0) + (fortSkill.otherBonus || 0)) : 0;
    const reflSkill = (char.skills || []).find(s => s.name.toLowerCase() === 'reflexos');
    const reflBonus = (reflSkill && (reflSkill.bonus || 0) >= 5) ? ((reflSkill.bonus || 0) + (reflSkill.otherBonus || 0)) : 0;

    const condMods = window.TokenConditionsModule ? window.TokenConditionsModule.getModifiersForCharacter(char) : null;
    const condDefPenalty = condMods ? (condMods.defenseMod || 0) : 0;

    if (isThreat) {
      // Se BestiaryEngine estiver presente, re-aplica o estado de Enigma para pegar a Defesa fixa canônica limpa antes de somar condição
      if (window.BestiaryEngine && typeof window.BestiaryEngine.applyEnigmaState === 'function') {
        window.BestiaryEngine.applyEnigmaState(char);
      }
      const fixedThreatDef = Number(char.defense) || (10 + agiVal);
      char.defense = Math.max(0, fixedThreatDef + condDefPenalty);
      char.block = fortBonus;
      char.dodge = condMods?.autoFailReflexos ? char.defense : (char.defense + reflBonus);
      const dpBadge = window.BestiaryEngine ? window.BestiaryEngine.formatDisturbingPresenceBadge(char) : null;
      const condSuffix = condDefPenalty ? ` • Cond. ${condDefPenalty} (${condMods.defenseSource})` : '';
      char._defCalcLabel = dpBadge && dpBadge.hasPresence
        ? `Defesa Fixa • Presença ${dpBadge.label} (${dpBadge.damage})${condSuffix}`
        : `Defesa Fixa (${char.threat || 'Realidade'})${condSuffix}`;
      return;
    }

    let equipDefBonus = 0;
    let equipBlockBonus = 0;

    (char.inventory || []).forEach(item => {
      if (item.equipped) {
        const dBonus = parseInt(item.defense_bonus ?? item.defenseBonus ?? 0, 10) || 0;
        equipDefBonus += dBonus;
        if (item.block_bonus) equipBlockBonus += item.block_bonus;
        if (item.catalogId === 'bracadeira_reforcada') equipBlockBonus += 2;
      }
    });

    // Regra de Sobrecarga (OPRPG p. 51): -5 na Defesa quando currentLoad > maxLoad
    const invSum = window.ArsenalEngine ? window.ArsenalEngine.computeInventorySummary(char) : null;
    const overloadPenalty = (invSum ? invSum.isOverloaded : ((char.currentLoad || 0) > (char.maxLoad || 5))) ? -5 : 0;
    const powerDefBonus = Number(char._powerBonusDefense) || 0;
    const totalExtraDef = (char.bonusDefense || 0) + powerDefBonus + overloadPenalty + condDefPenalty;

    if (window.CrisEngine) {
      const defObj = window.CrisEngine.calcDefenses(
        agiVal,
        equipDefBonus,
        totalExtraDef,
        fortBonus + equipBlockBonus,
        condMods?.autoFailReflexos ? 0 : reflBonus
      );
      char.defense = defObj.defense;
      char.block = defObj.block;
      char.dodge = defObj.evade;
      char.equip_defense_bonus = equipDefBonus;
    } else {
      const baseDef = 10 + agiVal + equipDefBonus + totalExtraDef;
      char.defense = baseDef;
      char.equip_defense_bonus = equipDefBonus;
      char.dodge = baseDef + (condMods?.autoFailReflexos ? 0 : reflBonus);
      char.block = fortBonus + equipBlockBonus;
    }

    const parts = [`10 + AGI ${agiVal}`, `Equip ${equipDefBonus}`];
    if (powerDefBonus) parts.push(`Poderes +${powerDefBonus}`);
    if (overloadPenalty) parts.push(`Carga ${overloadPenalty}`);
    if (condDefPenalty) parts.push(`${condMods.defenseSource} ${condDefPenalty}`);
    char._defCalcLabel = `= ${parts.join(' + ').replace(/\+ -/g, '- ')}`;
  }

  function updateCrisVitalsDisplay(char) {
    if (!char) return;
    const isHorror = (state.activeGameMode === 'sobrevivendo_ao_horror');
    const usePdOnly = Boolean(isHorror && char.isPdOn);

    const sanLabel = document.querySelector('.metric-lbl-san, .cris-bar-group:nth-child(2) .cris-bar-title');
    const sanBarBox = document.querySelector('.cris-bar-group:nth-child(2) .cris-vital-bar');
    const peGroup = document.querySelector('.cris-bar-group:nth-child(3)');
    if (sanLabel) sanLabel.textContent = usePdOnly ? '💠 DETERMINAÇÃO (PD)' : 'SANIDADE';
    if (sanBarBox) sanBarBox.classList.toggle('bar-pd', usePdOnly);
    if (peGroup) peGroup.style.display = usePdOnly ? 'none' : '';

    const maxHp = char.max_hp || char.maxPv || 1;
    const curHp = Math.max(0, char.hp ?? char.currentPv ?? 0);
    if (dom.fillVida) dom.fillVida.style.width = `${Math.min(100, Math.max(0, (curHp / maxHp) * 100))}%`;
    if (dom.textVida) dom.textVida.textContent = `${curHp} / ${maxHp}`;

    if (usePdOnly) {
      const maxPd = char.maxPd || (window.SahSubsystemsEngine ? window.SahSubsystemsEngine.calcMaxPd(char) : 8);
      char.maxPd = maxPd;
      const curPd = Math.max(0, char.currentPd ?? char.pd ?? maxPd);
      char.currentPd = curPd;
      char.pd = curPd;
      if (dom.fillSan) dom.fillSan.style.width = `${Math.min(100, Math.max(0, (curPd / maxPd) * 100))}%`;
      if (dom.textSan) dom.textSan.textContent = `${curPd} / ${maxPd}`;
      return;
    }

    const maxSan = char.max_san || char.maxSan || 1;
    const maxPe = char.max_pe || char.maxPe || 1;
    const curSan = Math.max(0, char.san ?? char.currentSan ?? 0);
    const curPe = Math.max(0, char.pe ?? char.currentPe ?? 0);

    if (dom.fillSan) dom.fillSan.style.width = `${Math.min(100, Math.max(0, (curSan / maxSan) * 100))}%`;
    if (dom.textSan) dom.textSan.textContent = `${curSan} / ${maxSan}`;

    if (dom.fillPe) dom.fillPe.style.width = `${Math.min(100, Math.max(0, (curPe / maxPe) * 100))}%`;
    if (dom.textPe) dom.textPe.textContent = `${curPe} / ${maxPe}`;
  }

  function changeCharacterVital(charId, stat, delta) {
    const char = state.data.characters[charId];
    if (!char) return;

    // Check permissions
    const canEdit = (state.mode === 'gm') || (state.mode === char.id);
    if (!canEdit) {
      alert('Você só pode alterar os atributos e vitais do seu próprio personagem!');
      return;
    }

    if (stat === 'hp') {
      const maxHp = char.max_hp || char.maxPv || 1;
      const prevHp = char.hp ?? maxHp;
      // Regra Oficial Ordem Paranormal 1.3 (p. 88): não existem PV negativos; 0 PV = Inconsciente & Morrendo
      char.hp = Math.max(0, Math.min(maxHp, prevHp + delta));
      char.currentPv = char.hp;
      if (delta < 0 && Math.abs(delta) >= Math.ceil(maxHp / 2) && prevHp > 0) {
        const dtMassivo = 15 + 2 * Math.floor(Math.abs(delta) / 10);
        const isSaH = state.activeGameMode === 'sobrevivendo_ao_horror';
        showToast(`🩸 <strong>DANO MASSIVO (${Math.abs(delta)} dano)</strong> em ${char.name}! Role <strong>Fortitude DT ${dtMassivo}</strong>${isSaH ? ' (se falhar: Ferimento Debilitante 1d6!)' : ' (se falhar: cai a 0 PV!)'}`, 'warning');
      }
      if (char.hp === 0 && prevHp > 0) {
        char.deathMode = true;
      } else if (char.hp > 0) {
        char.deathMode = false;
        char.isDead = false;
      }
    } else if (state.activeGameMode === 'sobrevivendo_ao_horror' && char.isPdOn && (stat === 'san' || stat === 'pe' || stat === 'pd')) {
      const maxPd = char.maxPd || (window.SahSubsystemsEngine ? window.SahSubsystemsEngine.calcMaxPd(char) : 8);
      char.maxPd = maxPd;
      const prevPd = char.currentPd ?? char.pd ?? maxPd;
      char.currentPd = Math.max(0, Math.min(maxPd, prevPd + delta));
      char.pd = char.currentPd;
      if (char.currentPd === 0 && delta < 0 && stat === 'san' && window.SahSubsystemsEngine) {
        const fx = window.SahSubsystemsEngine.rollFearEffect2d10(char);
        if (fx) {
          addBattleLogEntry(char.name, 'roll-ritual', `😱 EFEITO DE MEDO (2d10 = ${fx.effectiveRoll}): ${fx.effect.name}`, `${fx.effect.desc}`, `2d10=${fx.effectiveRoll}`, false);
          showToast(`😱 <strong>${char.name}</strong> chegou a 0 PD! Efeito de Medo: <strong>${fx.effect.name}</strong>`, 'warning');
        }
      }
    } else if (stat === 'san') {
      const maxSan = char.max_san || char.maxSan || 1;
      char.san = Math.max(0, Math.min(maxSan, (char.san ?? 0) + delta));
      char.currentSan = char.san;
      if (char.san === 0 && delta < 0) {
        if (state.activeGameMode === 'sobrevivendo_ao_horror' && window.SahSubsystemsEngine) {
          const fx = window.SahSubsystemsEngine.rollFearEffect2d10(char);
          if (fx) {
            addBattleLogEntry(char.name, 'roll-ritual', `😱 EFEITO DE MEDO (2d10 = ${fx.effectiveRoll}): ${fx.effect.name}`, `${fx.effect.desc}`, `2d10=${fx.effectiveRoll}`, false);
            showToast(`😱 <strong>${char.name}</strong> chegou a 0 SAN! Efeito de Medo: <strong>${fx.effect.name}</strong>`, 'warning');
          }
        } else {
          char.madnessMarks = char.madnessMarks || [false, false, false];
          const nextIdx = char.madnessMarks.indexOf(false);
          if (nextIdx !== -1) {
            char.madnessMarks[nextIdx] = true;
          }
          if (char.madnessMarks.every(m => m)) {
            char.madnessMode = true;
          }
        }
      }
    } else if (stat === 'pe') {
      const maxPe = char.max_pe || char.maxPe || 1;
      char.pe = Math.max(0, Math.min(maxPe, (char.pe ?? 0) + delta));
      char.currentPe = char.pe;
    }

    updateCrisVitalsDisplay(char);
    renderCrisPage1(char);

    if (state.canvasEngine) {
      const tok = state.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) {
        tok.hp = char.hp;
        tok.max_hp = char.max_hp || char.maxPv;
        tok.san = char.san;
        tok.max_san = char.max_san || char.maxSan;
        tok.pe = char.pe;
        tok.max_pe = char.max_pe || char.maxPe;
      }
      state.canvasEngine.render();
    }

    renderDynamicCams();

    // Sincroniza com janela externa C.R.I.S se estiver aberta
    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'TABLETOP_TOKEN_UPDATE',
        characterId: char.id,
        vitals: { hp: char.hp, maxHp: char.max_hp || char.maxPv, san: char.san, maxSan: char.max_san || char.maxSan, pe: char.pe, maxPe: char.max_pe || char.maxPe }
      });
    }

    if (state.canvasEngine && state.canvasEngine.selectedToken && state.canvasEngine.selectedToken.character_id === char.id) {
      handleTokenSelected(state.canvasEngine.selectedToken);
    }
  }

  function promptEditVital(charId, stat, label) {
    const char = state.data.characters[charId];
    if (!char) return;

    const canEdit = (state.mode === 'gm') || (state.mode === char.id);
    if (!canEdit) {
      alert('Você só pode alterar os atributos e vitais do seu próprio personagem!');
      return;
    }

    const cur = (stat === 'hp') ? char.hp : (stat === 'san' ? char.san : char.pe);
    const max = (stat === 'hp') ? (char.max_hp || char.maxPv) : (stat === 'san' ? (char.max_san || char.maxSan) : (char.max_pe || char.maxPe));

    const res = prompt(`Alterar ${label} de ${char.name} (Atual: ${cur}/${max})\nDigite o novo valor exato ou relativo (ex: +5 ou -10):`, cur);
    if (res === null || res.trim() === '') return;

    const trimmed = res.trim();
    if (trimmed.startsWith('+')) {
      const delta = parseInt(trimmed.slice(1), 10) || 0;
      changeCharacterVital(charId, stat, delta);
    } else if (trimmed.startsWith('-')) {
      const delta = parseInt(trimmed.slice(1), 10) || 0;
      changeCharacterVital(charId, stat, -delta);
    } else {
      const num = parseInt(trimmed, 10);
      if (!isNaN(num)) {
        if (stat === 'hp') {
          char.hp = num;
          char.currentPv = Math.max(0, num);
          char.isDead = (num <= -10);
        } else if (stat === 'san') {
          char.san = Math.max(0, Math.min(max, num));
          char.currentSan = char.san;
        } else if (stat === 'pe') {
          char.pe = Math.max(0, Math.min(max, num));
          char.currentPe = char.pe;
        }
        updateCrisVitalsDisplay(char);
        renderCrisPage1(char);
        if (state.canvasEngine) {
          const tok = state.canvasEngine.tokens.find(t => t.character_id === char.id);
          if (tok) {
            tok.hp = char.hp;
            tok.san = char.san;
            tok.pe = char.pe;
          }
          state.canvasEngine.render();
        }
        renderDynamicCams();
        if (state.canvasEngine && state.canvasEngine.selectedToken && state.canvasEngine.selectedToken.character_id === char.id) {
          handleTokenSelected(state.canvasEngine.selectedToken);
        }
      }
    }
  }

  function executeFreeRoll(expr) {
    if (!expr || !expr.trim()) return;
    const raw = expr.trim();
    const match = raw.match(/^(\d*)d(\d+)(?:([+-])(\d+))?$/i);
    if (!match) {
      alert('Formato de rolagem inválido! Use por exemplo: 2d20, 1d20+5, 2d8, 1d100');
      return;
    }
    const count = parseInt(match[1], 10) || 1;
    const sides = parseInt(match[2], 10) || 20;
    const sign = match[3] || '+';
    const bonus = match[4] ? (sign === '-' ? -parseInt(match[4], 10) : parseInt(match[4], 10)) : 0;

    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const val = Math.floor(Math.random() * sides) + 1;
      rolls.push(val);
      sum += val;
    }
    const total = sum + bonus;

    openDiceModal();
    const pillsHtml = rolls.map(r => `<span class="die-pill ${r === sides ? 'die-best die-crit' : ''}">${r}</span>`).join(' ');
    const resultHtml = `
      <div class="roll-entry">
        <div class="roll-title">Rolagem Livre: <strong>${raw}</strong></div>
        <div class="roll-dice-pool">${pillsHtml}</div>
        <div class="roll-breakdown">
          <span>Soma dos Dados: <strong>${sum}</strong></span>
          ${bonus !== 0 ? ` + <span>Bônus: <strong>${bonus}</strong></span>` : ''}
          = <span class="roll-total">${total}</span>
        </div>
      </div>
    `;
    logDiceMessage(resultHtml);
  }

  function showCrisRollToast(roll) {
    if (!dom.crisRollToast) return;

    if (state.crisToastTimeout) {
      clearTimeout(state.crisToastTimeout);
      state.crisToastTimeout = null;
    }

    if (dom.crtTitle) dom.crtTitle.textContent = roll.title || 'Rolagem C.R.I.S';

    if (dom.crtBadge) {
      if (roll.isCritical) {
        dom.crtBadge.textContent = '💥 CRÍTICO!';
        dom.crtBadge.className = 'crt-badge crit';
        dom.crtBadge.style.display = 'inline-block';
      } else if (roll.isFumble) {
        dom.crtBadge.textContent = '💀 DESASTRE!';
        dom.crtBadge.className = 'crt-badge fumble';
        dom.crtBadge.style.display = 'inline-block';
      } else {
        dom.crtBadge.textContent = '';
        dom.crtBadge.style.display = 'none';
      }
    }

    if (dom.crtDicePool && roll.dice) {
      const threat = parseInt(roll.criticalRange || roll.critRange || 20, 10) || 20;
      dom.crtDicePool.innerHTML = roll.dice.map(d => {
        let cls = 'crt-die';
        if (d.discarded) cls += ' discarded';
        else cls += ' kept';
        if (d.value >= threat) cls += ' nat-20';
        if (d.value === 1) cls += ' nat-1';
        return `<span class="${cls}">${d.value}${d.discarded ? '<small>d</small>' : ''}</span>`;
      }).join(' ');
    }

    if (dom.crtTotal) {
      dom.crtTotal.textContent = roll.total;
    }

    if (dom.crtDamageBlock) {
      if (roll.damageRoll) {
        dom.crtDamageBlock.style.display = 'block';
        if (dom.crtDmgFormula) {
          const applied = roll.damageRoll.formula || '';
          const base = roll.damageRoll.baseFormula;
          dom.crtDmgFormula.textContent = (roll.damageRoll.isCritical && base && base !== applied)
            ? `${applied} [x${roll.damageRoll.critMult} de ${base}]`
            : `${applied}`;
        }
        if (dom.crtDmgMultBadge) {
          dom.crtDmgMultBadge.textContent = roll.damageRoll.isCritical ? `(CRÍTICO x${roll.damageRoll.critMult}!)` : '';
          dom.crtDmgMultBadge.style.color = '#eab308';
        }
        if (dom.crtDmgPool && (roll.damageRoll.diceDetails || roll.damageRoll.diceRolls || roll.damageRoll.rolls)) {
          const details = Array.isArray(roll.damageRoll.diceDetails) && roll.damageRoll.diceDetails.length > 0
            ? roll.damageRoll.diceDetails
            : (roll.damageRoll.diceRolls || roll.damageRoll.rolls || []).map(v => ({ value: v, sides: 0 }));
          const pillsHtml = details.map(d => {
            const isOne = d.value === 1;
            const isMax = d.sides > 0 && d.value === d.sides;
            const cls = `crt-dmg-die${isOne ? ' is-one' : ''}${isMax ? ' is-max' : ''}`;
            const title = d.sides ? `d${d.sides}${isOne ? ' (Resultado 1 — elegível p/ Afortunado)' : ''}` : '';
            return `<span class="${cls}" title="${title}">${d.value}${d.sides ? `<small>d${d.sides}</small>` : ''}</span>`;
          }).join(' ');

          const dmgBd = Array.isArray(roll.damageBreakdown) && roll.damageBreakdown.length > 0
            ? roll.damageBreakdown
            : (Array.isArray(roll.damageRoll.breakdown) ? roll.damageRoll.breakdown : []);
          const bdHtml = dmgBd.length > 0
            ? `<div class="crt-dmg-breakdown">${dmgBd.map(b => `${b.value >= 0 ? '+' : ''}${b.value} <em>${b.label}</em>`).join(' • ')}</div>`
            : ((roll.damageRoll.attrBonus || roll.damageRoll.staticBonus)
              ? `<div class="crt-dmg-breakdown">+${(roll.damageRoll.attrBonus || 0) + (roll.damageRoll.staticBonus || 0)} <em>modificadores</em></div>`
              : '');
          dom.crtDmgPool.innerHTML = pillsHtml + bdHtml;
        }
        if (dom.crtDmgVal) {
          dom.crtDmgVal.textContent = roll.damageRoll.total;
        }
      } else {
        dom.crtDamageBlock.style.display = 'none';
      }
    }

    dom.crisRollToast.style.display = 'block';
    requestAnimationFrame(() => {
      dom.crisRollToast.classList.add('visible');
    });

    const closeBtn = document.getElementById('crt-btn-close');
    if (closeBtn) {
      closeBtn.onclick = (e) => {
        e.stopPropagation();
        if (state.crisToastTimeout) clearTimeout(state.crisToastTimeout);
        dom.crisRollToast.classList.remove('visible');
        dom.crisRollToast.style.display = 'none';
      };
    }

    dom.crisRollToast.onclick = (e) => {
      if (state.crisToastTimeout) clearTimeout(state.crisToastTimeout);
      dom.crisRollToast.classList.remove('visible');
      setTimeout(() => {
        if (!dom.crisRollToast.classList.contains('visible')) {
          dom.crisRollToast.style.display = 'none';
        }
      }, 250);
    };

    // Adiciona automaticamente ao Log de Batalha de forma estruturada e legível
    if (!roll.skipBattleLog) {
      const author = roll.author || (state.mode === 'gm' ? 'Mestre' : (state.data?.characters?.[state.activeDossierId]?.name || 'Agente'));
      const isCrit = Boolean(roll.isCritical || roll.isCrit);
      const isSecret = Boolean(roll.isSecret);
      
      let bodyHtml = '';
      if (roll.damageRoll) {
        bodyHtml = formatBattleLogAttackHtml(roll);
        addBattleLogEntry(author, isCrit ? 'roll-crit' : 'roll-attack', roll.title || 'Ataque C.R.I.S', bodyHtml, '', isCrit, true, true, isSecret);
      } else if (roll.dice && roll.dice.length > 0) {
        bodyHtml = formatBattleLogSkillHtml(roll);
        addBattleLogEntry(author, isCrit ? 'roll-crit' : 'roll-skill', roll.title || 'Rolagem C.R.I.S', bodyHtml, '', isCrit, true, true, isSecret);
      } else {
        const diceStr = roll.dice ? roll.dice.map(d => typeof d === 'object' ? `${d.value}${d.discarded ? '(d)' : ''}` : d).join(', ') : '';
        addBattleLogEntry(author, isCrit ? 'roll-crit' : 'roll-skill', roll.title || 'Rolagem C.R.I.S', `Dados: [${diceStr}]`, roll.total, isCrit, true, true, isSecret);
      }
    }

    state.crisToastTimeout = setTimeout(() => {
      dom.crisRollToast.classList.remove('visible');
      setTimeout(() => {
        if (!dom.crisRollToast.classList.contains('visible')) {
          dom.crisRollToast.style.display = 'none';
        }
      }, 350);
    }, 4500);
  }

  // ----------------------------------------------------
  // LOG DE BATALHA & REAÇÕES GOOGLE MEET (Items 5 & 9)
  // ----------------------------------------------------
  function formatBattleLogAttackHtml(roll) {
    const threat = parseInt(roll.criticalRange || roll.critRange || 20, 10) || 20;
    const critMult = parseInt(roll.criticalMult || roll.critMult || 2, 10) || 2;
    const isCrit = Boolean(roll.isCritical);
    const naturalDie = roll.naturalDie ?? (roll.dice ? Math.max(...roll.dice.map(d => typeof d === 'object' ? d.value : d)) : 0);
    const bonus = parseInt(roll.bonus, 10) || 0;
    const bonusStr = bonus !== 0 ? (bonus > 0 ? `+${bonus}` : `${bonus}`) : '';

    // D20 dice pills
    const d20Pills = (roll.dice || []).map(d => {
      const val = typeof d === 'object' ? d.value : d;
      const isDiscarded = typeof d === 'object' ? Boolean(d.discarded) : false;
      let cls = 'blog-die';
      if (isDiscarded) cls += ' discarded';
      else cls += ' kept';
      if (val >= threat) cls += ' nat-crit';
      if (val === 1) cls += ' nat-fumble';
      return `<span class="${cls}">${val}${isDiscarded ? '<small>d</small>' : ''}</span>`;
    }).join(' ');

    const atkBd = Array.isArray(roll.attackBreakdown) ? roll.attackBreakdown : [];
    const atkBreakdownHtml = atkBd.length > 0
      ? atkBd.map(b => `${b.value >= 0 ? '+' : ''}${b.value} <small>(${b.label})</small>`).join(' ')
      : (bonusStr ? `+ Bônus <strong>${bonusStr}</strong>` : '');
    const buffsList = Array.isArray(roll.appliedBuffs) ? roll.appliedBuffs : [];

    let html = `
      <div class="blog-card-attack">
        ${buffsList.length > 0 ? `<div class="blog-buffs-strip">⚡ <strong>Buffs Ativos:</strong> ${buffsList.join(' • ')}</div>` : ''}
        <!-- SEÇÃO ACERTO -->
        <div class="blog-sub-sec attack-sub">
          <div class="blog-sub-header">
            <span class="blog-sub-label">🎯 TESTE DE ACERTO</span>
            <span class="blog-sub-badge">Margem: ${threat}/x${critMult}</span>
          </div>
          <div class="blog-dice-row">
            <div class="blog-pills-wrap">${d20Pills}</div>
            <div class="blog-math-breakdown">
              <span>Dado <strong>${naturalDie}</strong> ${atkBreakdownHtml} =</span>
              <span class="blog-final-hit ${isCrit ? 'crit' : ''}">
                ${roll.total} ${isCrit ? '💥 CRÍTICO!' : 'ACERTO'}
              </span>
            </div>
          </div>
        </div>
    `;

    // SEÇÃO DANO (se houver damageRoll ou dano calculado)
    const dmg = roll.damageRoll || (roll.damageDiceRolls ? {
      diceRolls: roll.damageDiceRolls,
      total: roll.damageTotal,
      formula: roll.damageAppliedFormula || roll.damageFormula,
      isCritical: roll.isCritical,
      staticBonus: roll.damageAttrBonus || 0,
      critMult: roll.critMult
    } : null);

    if (dmg) {
      const isCritDmg = Boolean(dmg.isCritical);
      const mult = dmg.critMult || critMult;
      const dDetails = Array.isArray(dmg.diceDetails) && dmg.diceDetails.length > 0
        ? dmg.diceDetails
        : (dmg.diceRolls || dmg.rolls || []).map(v => ({ value: v, sides: 0 }));
      const dRolls = dDetails.map(d => d.value);
      const hasOneDie = dDetails.some(d => d.value === 1);
      const firstOneDetail = dDetails.find(d => d.value === 1);
      const dmgPills = dDetails.map(d => {
        const isOne = d.value === 1;
        const isMax = d.sides > 0 && d.value === d.sides;
        const cls = `blog-die dmg${isOne ? ' is-one' : ''}${isMax ? ' is-max' : ''}`;
        const tip = d.sides ? `d${d.sides}${isOne ? ' (Resultado 1 — Afortunado)' : ''}` : '';
        return `<span class="${cls}" title="${tip}">${d.value}${d.sides ? `<small>d${d.sides}</small>` : ''}</span>`;
      }).join(' ');
      const formulaStr = dmg.formula || '1d6';
      const dmgBd = Array.isArray(roll.damageBreakdown) && roll.damageBreakdown.length > 0
        ? roll.damageBreakdown
        : (Array.isArray(dmg.breakdown) ? dmg.breakdown : []);
      const totalMod = (parseInt(dmg.staticBonus, 10) || 0) + (parseInt(dmg.attrBonus, 10) || 0);
      const dmgModHtml = dmgBd.length > 0
        ? dmgBd.map(b => `${b.value >= 0 ? '+' : ''}${b.value} <small>(${b.label})</small>`).join(' ')
        : (totalMod !== 0 ? `${totalMod > 0 ? '+' : ''}${totalMod} <small>(Mod)</small>` : '');
      const diceSum = dRolls.reduce((s, v) => s + (Number(v) || 0), 0);

      html += `
        <!-- SEÇÃO DANO -->
        <div class="blog-sub-sec damage-sub ${isCritDmg ? 'crit' : ''}">
          <div class="blog-sub-header">
            <span class="blog-sub-label">${isCritDmg ? `💥 DANO CRÍTICO (x${mult}!)` : '🩸 DANO INFLIGIDO'}</span>
            <span class="blog-sub-badge formula">${formulaStr}</span>
          </div>
          <div class="blog-dice-row">
            <div class="blog-pills-wrap">${dmgPills}</div>
            <div class="blog-math-breakdown">
              <span>Dados <strong>${diceSum}</strong> [${dRolls.join(', ')}] ${dmgModHtml} =</span>
              <span class="blog-final-dmg ${isCritDmg ? 'crit' : ''}">
                ${dmg.total} DANO
              </span>
            </div>
            ${(hasOneDie && roll.hasAfortunado) ? `<button type="button" class="btn-reroll-one" data-sides="${firstOneDetail?.sides || 6}" data-orig-total="${dmg.total}" onclick="window.handleAfortunadoRerollOne && window.handleAfortunadoRerollOne(this)">🎲 Re-rolar 1 (Afortunado${firstOneDetail?.sides ? ` • 1d${firstOneDetail.sides}` : ''})</button>` : ''}
          </div>
        </div>
      `;
    }

    html += `</div>`;
    return html;
  }

  function formatBattleLogSkillHtml(roll) {
    const naturalDie = roll.naturalDie ?? (roll.dice ? Math.max(...roll.dice.map(d => typeof d === 'object' ? d.value : d)) : 0);
    const bonus = parseInt(roll.bonus, 10) || 0;
    const bonusStr = bonus !== 0 ? (bonus > 0 ? `+${bonus}` : `${bonus}`) : '';
    const isCrit = Boolean(roll.isCritical);
    const isFumble = Boolean(roll.isFumble);

    const d20Pills = (roll.dice || []).map(d => {
      const val = typeof d === 'object' ? d.value : d;
      const isDiscarded = typeof d === 'object' ? Boolean(d.discarded) : false;
      let cls = 'blog-die';
      if (isDiscarded) cls += ' discarded';
      else cls += ' kept';
      if (val === 20) cls += ' nat-crit';
      if (val === 1) cls += ' nat-fumble';
      return `<span class="${cls}">${val}${isDiscarded ? '<small>d</small>' : ''}</span>`;
    }).join(' ');

    return `
      <div class="blog-card-skill">
        <div class="blog-sub-sec">
          <div class="blog-dice-row">
            <div class="blog-pills-wrap">${d20Pills}</div>
            <div class="blog-math-breakdown">
              <span>Dado <strong>${naturalDie}</strong> ${bonusStr ? `+ Mod <strong>${bonusStr}</strong>` : ''} =</span>
              <span class="blog-final-hit ${isCrit ? 'crit' : (isFumble ? 'fumble' : '')}">
                ${roll.total} ${isCrit ? '💥 CRÍTICO!' : (isFumble ? '💀 DESASTRE!' : '')}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function addBattleLogEntry(author, typeKey, title, body, total = '', isCrit = false, save = true, broadcast = true, isSecret = false, rollId = null) {
    if (!dom.battleLogEntries) return;

    // Se o cliente for jogador comum e a entrada for secreta, nunca renderiza nem salva!
    if (isSecret && state.mode !== 'gm') return;

    const actualRollId = rollId || ('roll_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7));
    const item = document.createElement('div');
    item.className = `blog-entry ${typeKey} ${isCrit ? 'roll-crit' : ''} ${isSecret ? 'blog-entry-secret' : ''}`;
    item.setAttribute('data-roll-id', actualRollId);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    let badgeHtml = '';
    if (isSecret) badgeHtml += `<span class="blog-entry-badge badge-secret">🔒 OCULTO AOS JOGADORES</span> `;
    if (typeKey === 'roll-power') badgeHtml += `<span class="blog-entry-badge badge-power">⚡ HABILIDADE</span>`;
    else if (typeKey === 'roll-ritual') badgeHtml += `<span class="blog-entry-badge badge-ritual">🔮 RITUAL</span>`;
    else if (typeKey === 'roll-attack') badgeHtml += `<span class="blog-entry-badge badge-attack">⚔️ ATAQUE</span>`;
    else if (typeKey === 'roll-skill') badgeHtml += `<span class="blog-entry-badge badge-skill">🎯 PERÍCIA</span>`;

    let bodyContent = body;
    let isStructuredCard = false;
    if (typeof body === 'object' && body !== null) {
      if (body.damageRoll || body.damageFormula) {
        bodyContent = formatBattleLogAttackHtml(body);
        isStructuredCard = true;
      } else if (body.dice && body.dice.length > 0) {
        bodyContent = formatBattleLogSkillHtml(body);
        isStructuredCard = true;
      } else {
        bodyContent = JSON.stringify(body);
      }
    } else if (typeof body === 'string' && (body.includes('blog-card-attack') || body.includes('blog-card-skill'))) {
      isStructuredCard = true;
    }

    let secretActionsHtml = '';
    if (isSecret && state.mode === 'gm') {
      secretActionsHtml = `
        <div class="blog-secret-actions">
          <button class="btn-reveal-secret-roll" data-roll-id="${actualRollId}">👁️ Revelar aos Agentes</button>
        </div>
      `;
    }

    item.innerHTML = `
      <div class="blog-entry-header">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="blog-entry-author">${author}</span>
          ${badgeHtml}
        </div>
        <span class="blog-entry-time">${timeStr}</span>
      </div>
      <div class="blog-entry-title" style="font-weight:700; color:#e2e8f0;">${title}</div>
      <div class="blog-entry-body">${bodyContent}</div>
      ${(!isStructuredCard && total !== '') ? `<div class="blog-entry-total">Resultado: ${total} ${isCrit ? '💥 CRÍTICO!' : ''}</div>` : ''}
      ${secretActionsHtml}
    `;

    // Hook do botão revelar para o Mestre
    const btnReveal = item.querySelector('.btn-reveal-secret-roll');
    if (btnReveal) {
      btnReveal.addEventListener('click', () => {
        btnReveal.classList.add('revealed');
        btnReveal.textContent = '✓ Revelado aos Agentes';
        broadcastSocketAction({
          type: 'REVEAL_SECRET_ROLL',
          rollId: actualRollId,
          entry: {
            author,
            typeKey,
            title,
            body: bodyContent,
            total,
            isCrit
          }
        });
      });
    }

    dom.battleLogEntries.appendChild(item);
    dom.battleLogEntries.scrollTop = dom.battleLogEntries.scrollHeight;

    // Transmite a rolagem para os outros jogadores da mesa em tempo real (servidor filtra se isSecret)
    if (broadcast) {
      broadcastSocketAction({
        type: 'BATTLE_LOG_ENTRY',
        isSecret: Boolean(isSecret),
        entry: { author, typeKey, title, body: bodyContent, total, isCrit, isSecret: Boolean(isSecret), rollId: actualRollId }
      });
    }

    // Persiste no localStorage
    if (save) {
      try {
        const stored = JSON.parse(localStorage.getItem('cris_battle_log') || '[]');
        stored.push({ author, typeKey, title, body: bodyContent, total, isCrit, timeStr, isSecret: Boolean(isSecret), rollId: actualRollId });
        if (stored.length > 100) stored.shift();
        localStorage.setItem('cris_battle_log', JSON.stringify(stored));
      } catch (e) {}
    }

    // Alerta / badge não-lido se o painel estiver fechado
    if (dom.meetBattleLogDrawer && dom.meetBattleLogDrawer.style.display === 'none') {
      state.unreadLogCount = (state.unreadLogCount || 0) + 1;
      if (dom.meetChatBadge) {
        dom.meetChatBadge.textContent = state.unreadLogCount;
        dom.meetChatBadge.style.display = 'inline-block';
      }
    }
  }

  function loadPersistedBattleLog() {
    if (!dom.battleLogEntries) return;
    try {
      const stored = JSON.parse(localStorage.getItem('cris_battle_log') || '[]');
      if (stored.length === 0) return;
      dom.battleLogEntries.innerHTML = '';
      stored.forEach(entry => {
        // Se a rolagem for secreta e o usuário atual for jogador, nunca carrega nem exibe!
        if (entry.isSecret && state.mode !== 'gm') return;

        const isSecret = Boolean(entry.isSecret);
        const item = document.createElement('div');
        item.className = `blog-entry ${entry.typeKey} ${entry.isCrit ? 'roll-crit' : ''} ${isSecret ? 'blog-entry-secret' : ''}`;
        if (entry.rollId) item.setAttribute('data-roll-id', entry.rollId);

        let badgeHtml = '';
        if (isSecret) badgeHtml += `<span class="blog-entry-badge badge-secret">🔒 OCULTO AOS JOGADORES</span> `;
        if (entry.typeKey === 'roll-power') badgeHtml += `<span class="blog-entry-badge badge-power">⚡ HABILIDADE</span>`;
        else if (entry.typeKey === 'roll-ritual') badgeHtml += `<span class="blog-entry-badge badge-ritual">🔮 RITUAL</span>`;
        else if (entry.typeKey === 'roll-attack') badgeHtml += `<span class="blog-entry-badge badge-attack">⚔️ ATAQUE</span>`;
        else if (entry.typeKey === 'roll-skill') badgeHtml += `<span class="blog-entry-badge badge-skill">🎯 PERÍCIA</span>`;

        let secretActionsHtml = '';
        if (isSecret && state.mode === 'gm') {
          secretActionsHtml = `
            <div class="blog-secret-actions">
              <button class="btn-reveal-secret-roll" data-roll-id="${entry.rollId || ''}">👁️ Revelar aos Agentes</button>
            </div>
          `;
        }

        const isStructured = typeof entry.body === 'string' && (entry.body.includes('blog-card-attack') || entry.body.includes('blog-card-skill'));

        item.innerHTML = `
          <div class="blog-entry-header">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="blog-entry-author">${entry.author}</span>
              ${badgeHtml}
            </div>
            <span class="blog-entry-time">${entry.timeStr || ''}</span>
          </div>
          <div class="blog-entry-title" style="font-weight:700; color:#e2e8f0;">${entry.title}</div>
          <div class="blog-entry-body">${entry.body}</div>
          ${(!isStructured && entry.total !== '') ? `<div class="blog-entry-total">Resultado: ${entry.total} ${entry.isCrit ? '💥 CRÍTICO!' : ''}</div>` : ''}
          ${secretActionsHtml}
        `;

        const btnReveal = item.querySelector('.btn-reveal-secret-roll');
        if (btnReveal) {
          btnReveal.addEventListener('click', () => {
            btnReveal.classList.add('revealed');
            btnReveal.textContent = '✓ Revelado aos Agentes';
            broadcastSocketAction({
              type: 'REVEAL_SECRET_ROLL',
              rollId: entry.rollId,
              entry: {
                author: entry.author,
                typeKey: entry.typeKey,
                title: entry.title,
                body: entry.body,
                total: entry.total,
                isCrit: entry.isCrit
              }
            });
          });
        }

        dom.battleLogEntries.appendChild(item);
      });
      dom.battleLogEntries.scrollTop = dom.battleLogEntries.scrollHeight;
    } catch (e) {}
  }

  function executeFastDiceRoll(diceCount, bonus = 0, critMargin = 20, isSecret = false, customTitle = null) {
    const isThreatOrNpc = state.data?.characters?.[state.activeDossierId] ? (
      state.data.characters[state.activeDossierId].category === 'enemy' ||
      state.data.characters[state.activeDossierId].category === 'boss' ||
      state.data.characters[state.activeDossierId].category === 'npc'
    ) : false;
    const author = (state.mode === 'gm') ? (isThreatOrNpc ? state.data.characters[state.activeDossierId].name : 'Mestre') : (state.data?.characters?.[state.activeDossierId]?.name || 'Agente');
    const rolls = [];
    let naturalMax = 0;
    for (let i = 0; i < diceCount; i++) {
      const v = Math.floor(Math.random() * 20) + 1;
      rolls.push(v);
      if (v > naturalMax) naturalMax = v;
    }
    const total = naturalMax + bonus;
    const isCrit = (naturalMax >= critMargin);
    const isFumble = (naturalMax === 1);

    const titleStr = customTitle || `${author} • ${isSecret ? 'Dados de Mundo' : 'Rolagem Rápida'} (${diceCount}d20${bonus !== 0 ? (bonus > 0 ? '+' + bonus : bonus) : ''})`;

    const rollRes = {
      author,
      title: titleStr,
      total: total,
      dice: rolls.map(v => ({ value: v, discarded: v !== naturalMax })),
      naturalDie: naturalMax,
      isCritical: isCrit,
      isFumble: isFumble,
      bonus: bonus,
      isSecret: Boolean(isSecret)
    };

    showCrisRollToast(rollRes);
  }

  function executeFastDiceRollFromText(txt, forceSecret = false) {
    let clean = txt.trim();
    let isSecret = forceSecret;
    if (clean.startsWith('/segredo') || clean.startsWith('/s ') || clean.startsWith('/mundo') || clean.startsWith('/mestre') || clean.startsWith('/r s') || clean.startsWith('/rolar s')) {
      isSecret = true;
      clean = clean.replace(/^\/(?:segredo|s|mundo|mestre|r\s+s|rolar\s+s)\b/i, '').trim();
    } else {
      clean = clean.replace(/^\/(?:rolar|r|d20)\b/i, '').trim();
    }

    const match = clean.match(/^(\d*)d(\d+)(?:([+-])(\d+))?(.*)$/i);
    let count = 1;
    let sides = 20;
    let bonus = 0;
    let label = '';

    if (match) {
      count = parseInt(match[1], 10) || 1;
      sides = parseInt(match[2], 10) || 20;
      const sign = match[3] || '+';
      bonus = match[4] ? (sign === '-' ? -parseInt(match[4], 10) : parseInt(match[4], 10)) : 0;
      label = (match[5] || '').trim();
    } else {
      label = clean;
    }

    const rolls = [];
    let sum = 0;
    let max = 0;
    for (let i = 0; i < count; i++) {
      const v = Math.floor(Math.random() * sides) + 1;
      rolls.push(v);
      sum += v;
      if (v > max) max = v;
    }

    // Se for d20 em Ordem Paranormal, pega o maior dado + bônus
    const isD20 = (sides === 20);
    const finalVal = isD20 ? (max + bonus) : (sum + bonus);
    const isCrit = isD20 && (max === 20);
    const isFumble = isD20 && (max === 1);

    const author = (state.mode === 'gm') ? (isSecret ? 'Mestre (Mundo)' : 'Mestre') : (state.data?.characters?.[state.mode]?.name || state.mode);
    const titlePrefix = isSecret ? '🔒 Dados de Mundo' : '🎲 Rolagem';
    const title = `${titlePrefix}${label ? ': ' + label : ''} (${count}d${sides}${bonus !== 0 ? (bonus > 0 ? '+' + bonus : bonus) : ''})`;

    const rollRes = {
      author,
      title,
      total: finalVal,
      dice: rolls.map(v => ({ value: v, discarded: isD20 ? (v !== max) : false })),
      naturalDie: isD20 ? max : sum,
      isCritical: isCrit,
      isFumble: isFumble,
      bonus: bonus,
      isSecret: Boolean(isSecret)
    };

    showCrisRollToast(rollRes);
  }

  function triggerMeetReaction(emoji, senderId, senderName) {
    const container = document.body;
    const particleCount = 7;

    for (let i = 0; i < particleCount; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'meet-reaction-particle';
        p.innerHTML = (i === 0 && senderName)
          ? `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;"><span>${emoji}</span><span style="font-size:11px;background:rgba(10,14,23,0.9);color:#e2e8f0;padding:2px 8px;border-radius:999px;border:1px solid rgba(0,229,255,0.4);white-space:nowrap;">${senderName}</span></div>`
          : emoji;

        const startX = (window.innerWidth / 2) + (Math.random() * 240 - 120);
        const driftX = (Math.random() * 180 - 90) + 'px';
        const rot = (Math.random() * 60 - 30) + 'deg';

        p.style.position = 'fixed';
        p.style.zIndex = '99998';
        p.style.pointerEvents = 'none';
        p.style.left = `${startX}px`;
        p.style.bottom = `${72 + Math.random() * 40}px`;
        p.style.setProperty('--drift-x', driftX);
        p.style.setProperty('--rot', rot);

        container.appendChild(p);

        setTimeout(() => {
          if (p.parentNode) p.parentNode.removeChild(p);
        }, 3000);
      }, i * 110);
    }

    if (senderId) {
      const card = document.querySelector(`.meet-player-card[data-player-id="${senderId}"]`);
      if (card) {
        const bubble = document.createElement('div');
        bubble.className = 'meet-hand-raised-badge';
        bubble.style.background = '#8b5cf6';
        bubble.innerHTML = `<span>${emoji}</span>`;
        card.appendChild(bubble);
        setTimeout(() => {
          if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
        }, 2800);
      }
    }
  }

  function formatCrisRollHtml(roll) {
    const dicePills = (roll.dice || []).map(d => {
      let cls = 'die-pill';
      if (!d.discarded) cls += ' die-best';
      if (d.discarded) cls += ' die-discarded';
      if (d.value === 20) cls += ' die-crit';
      if (d.value === 1) cls += ' die-fumble';
      return `<span class="${cls}">${d.value}${d.discarded ? '<small>d</small>' : ''}</span>`;
    }).join(' ');

    return `
      <div class="roll-entry">
        <div class="roll-title">${roll.title || 'Teste C.R.I.S'} (${roll.notation || ''})</div>
        <div class="roll-dice-pool">${dicePills}</div>
        <div class="roll-breakdown">
          <span>Dado Escolhido: <strong>${roll.naturalDie}</strong></span>
          ${roll.bonus !== 0 ? ` + <span>Modificador: <strong>${roll.bonus > 0 ? '+' + roll.bonus : roll.bonus}</strong></span>` : ''}
          = <span class="roll-total">${roll.total}</span>
        </div>
        ${roll.isCritical ? `<span class="crit-badge">💥 SUCESSO CRÍTICO!</span>` : (roll.isFumble ? `<span class="fumble-badge">💀 DESASTRE!</span>` : '')}
      </div>
    `;
  }

  function formatCrisAttackRollHtml(res, char, atk) {
    const { attackRoll, damageRoll } = res;
    const threat = parseInt(atk.criticalRange || atk.crit_threat || 20, 10) || 20;
    const critMult = parseInt(atk.criticalMult || atk.crit_mult || 2, 10) || 2;
    const isCrit = Boolean(attackRoll.isCritical);

    const attackDicePills = (attackRoll.dice || []).map(d => {
      let cls = 'die-pill';
      if (!d.discarded) cls += ' die-best';
      if (d.discarded) cls += ' die-discarded';
      if (d.value >= threat) cls += ' die-crit';
      if (d.value === 1) cls += ' die-fumble';
      return `<span class="${cls}">${d.value}${d.discarded ? '<small>d</small>' : ''}</span>`;
    }).join(' ');

    const dRolls = damageRoll.diceRolls || damageRoll.rolls || [];
    const dmgDicePills = dRolls.map(r => `<span class="die-pill die-dmg">${r}</span>`).join(' ');

    return `
      <div class="roll-entry">
        <div class="roll-title">${char.name}: Ataque com <strong>${atk.name}</strong> (${attackRoll.notation})</div>
        <div class="roll-dice-pool">${attackDicePills}</div>
        <div class="roll-breakdown">
          <span>Dado Mantido: <strong>${attackRoll.naturalDie}</strong></span>
          ${attackRoll.bonus !== 0 ? ` + <span>Bônus: <strong>${attackRoll.bonus > 0 ? '+' + attackRoll.bonus : attackRoll.bonus}</strong></span>` : ''}
          = <span class="roll-total">${attackRoll.total}</span>
          <span style="font-size:11px;color:#9ca3af;margin-left:6px;">(Margem: ${threat}/x${critMult})</span>
        </div>
        ${isCrit ? `<span class="crit-badge" style="background:#854d0e;color:#fef08a;border:1px solid #eab308;padding:2px 6px;border-radius:4px;font-weight:700;">💥 AMEAÇA CRÍTICA! (D20 Natural ${attackRoll.naturalDie} >= ${threat})</span>` : (attackRoll.isFumble ? `<span class="fumble-badge">💀 DESASTRE! (D20 = 1)</span>` : '')}
        <div class="roll-damage-block ${isCrit ? 'crit-damage' : ''}">
          <div class="dmg-header">
            ${isCrit ? `💥 <strong>DANO CRÍTICO (x${damageRoll.critMult}!)</strong>` : '🩸 <strong>DANO</strong>'}: <strong>${damageRoll.formula} [${atk.damageType || atk.damage_type || 'Geral'}]</strong>
          </div>
          <div class="roll-dice-pool">${dmgDicePills}</div>
          <div class="dmg-total-line">
            Total de Dano: <strong class="roll-total" style="color: #ef4444;">${damageRoll.total}</strong>
            ${damageRoll.attrBonus ? `<span style="font-size:11px; color:#9ca3af; margin-left:6px;">(inclui +${damageRoll.attrBonus} mod)</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function rollAttackAction(char, atk) {
    // Validação estrita de alcance contra o Alvo Marcado (🎯) no mapa (Ordem 1.3 p. 55)
    let effectiveAtk = atk;
    if (window.TabletopTacticsEngine && typeof window.TabletopTacticsEngine.checkAttackDistance === 'function' && state.canvasEngine?.targetedTokenId) {
      const atkTok = state.canvasEngine.tokens.find(t => t.character_id === char.id || t.id === 'tok_' + char.id);
      const tgtTok = state.canvasEngine.tokens.find(t =>
        t.id === state.canvasEngine.targetedTokenId || t.character_id === state.canvasEngine.targetedTokenId
      );
      if (atkTok && tgtTok && atkTok.id !== tgtTok.id) {
        const distCheck = window.TabletopTacticsEngine.checkAttackDistance(atkTok, tgtTok, atk, state.canvasEngine.gridSize || 60);
        if (distCheck.blocked) {
          showToast(`🚫 <strong>Bloqueado — Fora de Alcance!</strong> ${distCheck.warningText}`, 'warning', 5500);
          return;
        }
        if (distCheck.rangePenalty < 0) {
          showToast(`⚠️ <strong>Alcance Estendido (-5):</strong> ${distCheck.warningText}`, 'info', 4500);
          effectiveAtk = Object.assign({}, atk, {
            bonus: (parseInt(atk.bonus, 10) || 0) + distCheck.rangePenalty
          });
        }
      }
    }
    atk = effectiveAtk;

    const isThreatOrNpc = Boolean(
      char.category === 'enemy' ||
      char.category === 'boss' ||
      char.category === 'npc' ||
      char.origin === 'Criatura Paranormal' ||
      (char.class && char.class.includes('Criatura'))
    );
    const isSecret = Boolean(isThreatOrNpc || (state.mode === 'gm' && dom.chkDrawerSecretToggle && dom.chkDrawerSecretToggle.checked));

    if (window.CrisEngine) {
      const hadPendingBuffs = Boolean(char._pendingAttackBuffs);
      const res = window.CrisEngine.executeAttack(char, atk);
      if (hadPendingBuffs) {
        delete char._pendingAttackBuffs;
        if (state.activeDossierId === char.id) renderAttacksList(char);
      }
      res.title = `${char.name}: Ataque com ${atk.name}`;

      const hasAfortunado = Boolean(
        (window.PowerAutomations && typeof window.PowerAutomations.charHasPower === 'function' && window.PowerAutomations.charHasPower(char, 'afortunado')) ||
        [...(char.abilities || []), ...(char.powers || [])].some(p => /afortunado/i.test(typeof p === 'string' ? p : (p?.name || '')))
      );

      showCrisRollToast({
        author: char.name,
        title: res.title,
        total: res.totalAttack,
        naturalDie: res.attackRoll.naturalDie,
        dice: res.attackRoll.dice,
        bonus: res.attackRoll.bonus,
        criticalRange: atk.criticalRange || atk.crit_threat || 20,
        criticalMult: atk.criticalMult || atk.crit_mult || 2,
        isCritical: res.isCritical,
        isFumble: res.isFumble,
        damageRoll: res.damageRoll,
        appliedBuffs: res.appliedBuffs,
        attackBreakdown: res.attackBreakdown,
        damageBreakdown: res.damageBreakdown,
        hasAfortunado,
        isSecret: isSecret
      });

      logDiceMessage(formatCrisAttackRollHtml(res, char, atk));

      // Etapa 6: Ataque vs. Defesa + Reações Especiais contra o Token Alvo marcado no mapa!
      if (window.TabletopTacticsEngine && state.canvasEngine?.targetedTokenId) {
        const tgtTok = state.canvasEngine.tokens.find(t =>
          t.id === state.canvasEngine.targetedTokenId || t.character_id === state.canvasEngine.targetedTokenId
        );
        const tgtChar = tgtTok ? state.data?.characters?.[tgtTok.character_id] : null;
        if (tgtChar && tgtChar.id !== char.id) {
          recalculateCharacterDefenses(tgtChar);
          const dmgTotal = res.damageRoll ? (Number(res.damageRoll.total) || 0) : 0;
          window.TabletopTacticsEngine.openDefenseReactionModal(
            char,
            tgtChar,
            res.totalAttack,
            dmgTotal,
            {
              isCrit: Boolean(res.isCritical),
              isNatural20: res.attackRoll?.naturalDie === 20,
              isFumble: Boolean(res.isFumble || res.attackRoll?.naturalDie === 1)
            },
            (counterChar) => {
              const meleeAtk = (counterChar.attacks || []).find(a => /luta|corpo/i.test(`${a.skillUsed || a.skill || ''} ${a.type || ''}`)) || counterChar.attacks?.[0];
              if (meleeAtk) rollAttackAction(counterChar, meleeAtk);
            }
          );
        }
      }
      if (window.TabletopTacticsEngine && typeof window.TabletopTacticsEngine.consumeTurnAction === 'function') {
        window.TabletopTacticsEngine.consumeTurnAction(char.id, 'standard');
      }
      return;
    }

    const attrs = char.attributes || { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 };
    const skillObj = (char.skills || []).find(s => s.name.toLowerCase() === (atk.skill || 'luta').toLowerCase());
    const attrName = skillObj ? skillObj.attr : (atk.skill === 'Pontaria' ? 'AGI' : 'FOR');
    const diceCount = Math.max(1, attrs[attrName] || 1);
    const skillBonus = skillObj ? skillObj.bonus : 0;
    const otherBonus = atk.test_bonus || 0;
    const totalAttackBonus = skillBonus + otherBonus;
    const threat = atk.crit_threat || 20;
    const critMult = atk.crit_mult || 2;

    const attackRolls = [];
    let highest = 0;
    let isCrit = false;

    for (let i = 0; i < diceCount; i++) {
      const d = Math.floor(Math.random() * 20) + 1;
      attackRolls.push(d);
      if (d > highest) highest = d;
      if (d >= threat) isCrit = true;
    }

    const attackTotal = highest + totalAttackBonus;

    // Damage Formula calculation
    const dmgMatch = (atk.damage || '1d6').match(/^(\d+)d(\d+)(?:([+-])(\d+))?$/i);
    let dmgHtml = '';
    if (dmgMatch) {
      let numDice = parseInt(dmgMatch[1], 10);
      const dieSides = parseInt(dmgMatch[2], 10);
      const sign = dmgMatch[3] || '+';
      const flatDmg = dmgMatch[4] ? (sign === '-' ? -parseInt(dmgMatch[4], 10) : parseInt(dmgMatch[4], 10)) : 0;

      if (isCrit) {
        numDice = numDice * critMult;
      }

      const dmgRolls = [];
      let dmgDiceSum = 0;
      for (let j = 0; j < numDice; j++) {
        const r = Math.floor(Math.random() * dieSides) + 1;
        dmgRolls.push(r);
        dmgDiceSum += r;
      }
      const finalDamage = Math.max(0, dmgDiceSum + flatDmg);

      const dmgPills = dmgRolls.map(r => `<span class="die-pill ${r === dieSides ? 'die-best' : ''}">${r}</span>`).join(' ');
      dmgHtml = `
        <div class="roll-damage-block ${isCrit ? 'crit-damage' : ''}">
          <div class="dmg-header">
            💥 DANO ${isCrit ? `(CRÍTICO x${critMult}!)` : ''}: <strong>${numDice}d${dieSides}${flatDmg ? (flatDmg > 0 ? `+${flatDmg}` : `${flatDmg}`) : ''} [${atk.damage_type || 'Geral'}]</strong>
          </div>
          <div class="roll-dice-pool">${dmgPills}</div>
          <div class="dmg-total-line">
            Total de Dano: <strong class="roll-total" style="color: #ef4444;">${finalDamage}</strong>
          </div>
        </div>
      `;
    }

    const rollsHtml = attackRolls.map(r => {
      let cls = 'die-pill';
      if (r === highest) cls += ' die-best';
      if (r >= threat) cls += ' die-crit';
      return `<span class="${cls}">${r}</span>`;
    }).join(' ');

    const resultHtml = `
      <div class="roll-entry">
        <div class="roll-title">${char.name}: Ataque com <strong>${atk.name}</strong> (${diceCount}d20+${totalAttackBonus})</div>
        <div class="roll-dice-pool">${rollsHtml}</div>
        <div class="roll-breakdown">
          <span>Maior Dado: <strong>${highest}</strong></span> + 
          <span>Bônus [${atk.skill || 'Luta'}]: <strong>${totalAttackBonus}</strong></span> = 
          <span class="roll-total">${attackTotal}</span>
        </div>
        ${isCrit ? `<span class="crit-badge">💥 AMEAÇA CRÍTICA! (D20 >= ${threat})</span>` : (highest === 1 ? `<span class="fumble-badge">💀 FALHA GRAVE! (D20 = 1)</span>` : '')}
        ${dmgHtml}
      </div>
    `;
    logDiceMessage(resultHtml);
  }

  function handleUseAbility(char, ability) {
    if (ability && ability.disabledByEnigma) {
      showToast(`🚫 A habilidade <strong>${ability.name.replace(/^🚫\s*/, '')}</strong> foi desativada porque o Enigma de Medo de ${char.name} foi resolvido!`, 'warning');
      return;
    }

    const condMods = window.TokenConditionsModule ? window.TokenConditionsModule.getModifiersForCharacter(char) : { extraPeCost: 0 };
    const usePdPool = Boolean(state.activeGameMode === 'sobrevivendo_ao_horror' && char.isPdOn);
    const resLabel = usePdPool ? 'PD' : 'PE';
    let peCost = 0;
    let autoMessage = '';

    // Paridade completa com o motor PowerAutomations (arma Ataque Especial, Mão Pesada, Perito, etc. também na Mesa!)
    if (window.PowerAutomations && typeof window.PowerAutomations.activatePower === 'function') {
      const outcome = window.PowerAutomations.activatePower(char, ability, condMods, {
        alertFn: (m) => alert(m),
        renderVitals: () => { updateCrisVitalsDisplay(char); renderCrisPage1(char); },
        renderDefenses: () => { recalculateCharacterDefenses(char); renderCrisPage1(char); },
        renderAttacks: () => renderAttacksList(char),
        renderSkills: () => renderSkillsRows(char),
        broadcastVitals: () => broadcastCharUpdate(char.id, char),
        saveChar: () => saveLocalChar(char.id, char),
        showToast: (t, s) => showToast(`<strong>${t}</strong>${s ? ' — ' + s : ''}`, 'info')
      });
      if (!outcome || !outcome.handled) return;
      if (outcome.modalOpened) return;
      peCost = outcome.spentPe || 0;
      if (outcome.toastSub) {
        autoMessage = `<br><span style="color:#60a5fa; font-size:11px;">⚙️ ${outcome.toastSub}</span>`;
      }
      // Se estiver em modo PD, espelha o desconto de PE para PD
      if (usePdPool && peCost > 0) {
        char.currentPe = Math.min(char.maxPe || 999, (Number(char.currentPe ?? char.pe) || 0) + peCost);
        char.pe = char.currentPe;
        char.currentPd = Math.max(0, (Number(char.currentPd ?? char.pd) || 0) - peCost);
        char.pd = char.currentPd;
        updateCrisVitalsDisplay(char);
        saveLocalChar(char.id, char);
        broadcastCharUpdate(char.id, char);
      }
    } else {
      const costMatch = (ability.cost || '0 PE').match(/(\d+)\s*PE/i);
      peCost = costMatch ? parseInt(costMatch[1], 10) : 0;
      if (peCost > 0 && condMods && condMods.extraPeCost > 0) peCost += condMods.extraPeCost;
      const curPe = usePdPool
        ? (Number(char.currentPd ?? char.pd ?? 0) || 0)
        : ((char.currentPe !== undefined ? Number(char.currentPe) : Number(char.pe)) || 0);

      if (peCost > 0 && curPe < peCost) {
        alert(`Pontos de ${usePdPool ? 'Determinação' : 'Esforço'} insuficientes! ${char.name} possui ${curPe} ${resLabel}, mas "${ability.name}" exige ${peCost} ${resLabel}.`);
        return;
      }

      const newPe = Math.max(0, curPe - peCost);
      if (usePdPool) {
        char.currentPd = newPe;
        char.pd = newPe;
      } else {
        char.pe = newPe;
        char.currentPe = newPe;
      }
      updateCrisVitalsDisplay(char);
      saveLocalChar(char.id, char);
      broadcastCharUpdate(char.id, char);
    }

    // Etapa 6: Rastreador Automático de Limite de PE por Turno (peTurn)
    if (peCost > 0 && window.TabletopTacticsEngine) {
      const peSt = window.TabletopTacticsEngine.recordPeTurnSpend(char, peCost);
      if (peSt && peSt.exceeded) {
        showToast(`⚠️ <strong>Limite de PE/Turno excedido</strong> por ${char.name}: <strong>${peSt.spent}/${peSt.limit} ${resLabel}</strong> neste turno!`, 'warning');
      }
      renderCrisPage1(char);
    }

    if (state.canvasEngine) {
      const tok = state.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) tok.pe = char.pe;
    }

    renderDynamicCams();

    const title = `⚡ [${char.name}] ativou ${ability.name}`;
    const costLabel = peCost > 0 ? `-${peCost} ${resLabel}` : (ability.cost || 'Passiva');
    const descText = ability.desc || ability.description || '';
    const body = `Custo: <strong>${costLabel}</strong>${autoMessage}<br><em>${descText}</em>`;

    addBattleLogEntry(char.name, 'roll-power', title, body, costLabel, false);

    const rollRes = {
      author: char.name,
      title: `⚡ ${char.name} • ${ability.name}`,
      total: costLabel,
      dice: [],
      naturalDie: 0,
      isCritical: false,
      isFumble: false,
      bonus: 0,
      skipBattleLog: true
    };
    showCrisRollToast(rollRes);

    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'BATTLE_LOG_ENTRY',
        author: char.name,
        typeKey: 'roll-power',
        title: title,
        body: body,
        total: costLabel,
        isCrit: false,
        timestamp: Date.now()
      });
      state.crisBroadcastChannel.postMessage({
        type: 'CRIS_ROLL',
        characterId: char.id || state.activeDossierId,
        characterName: char.name,
        actionType: 'HABILIDADE ATIVADA',
        title: title,
        rollResult: rollRes,
        timestamp: Date.now()
      });
    }

    logDiceMessage(`⚡ [${char.name}] ativou <strong>${ability.name}</strong> (${costLabel}):<br><em>${descText}</em>${autoMessage}`);
  }

  function handleCastRitual(char, ritual, version = null) {
    if (window.RitualsEngine && typeof window.RitualsEngine.castRitual === 'function') {
      return window.RitualsEngine.castRitual(char, ritual, version || 'padrao');
    }
    const costMatch = (ritual.cost || '1 PE').match(/(\d+)\s*PE/i);
    const peCost = costMatch ? parseInt(costMatch[1], 10) : 1;
    const curPe = (char.currentPe !== undefined ? Number(char.currentPe) : Number(char.pe)) || 0;

    if (curPe < peCost) {
      alert(`Pontos de Esforço insuficientes! ${char.name} possui ${curPe} PE, mas o ritual "${ritual.name}" exige ${peCost} PE.`);
      return;
    }

    const newPe = Math.max(0, curPe - peCost);
    char.pe = newPe;
    char.currentPe = newPe;
    updateCrisVitalsDisplay(char);
    saveLocalChar(char.id, char);
    broadcastCharUpdate(char.id, char);

    if (state.canvasEngine) {
      const tok = state.canvasEngine.tokens.find(t => t.character_id === char.id);
      if (tok) tok.pe = char.pe;
    }

    renderDynamicCams();

    const dt = char.rituals_dt || 18;
    const title = `🔮 [${char.name}] conjurou ${ritual.name}`;
    const descText = ritual.desc || ritual.description || '';
    const body = `Elemento: <strong>${ritual.element || 'Conhecimento'}</strong> • Círculo: <strong>${ritual.circle || '1º'}</strong> • DT: <strong style="color: #c084fc;">${dt}</strong> • Custo: -${peCost} PE<br><em>${descText}</em>`;

    addBattleLogEntry(char.name, 'roll-ritual', title, body, `DT ${dt}`, false);

    const rollRes = {
      author: char.name,
      title: `🔮 ${char.name} • ${ritual.name}`,
      total: `DT ${dt}`,
      dice: [],
      naturalDie: dt,
      isCritical: false,
      isFumble: false,
      bonus: 0,
      damageRoll: { total: `-${peCost} PE`, formula: `${ritual.element || 'Paranormal'}` },
      skipBattleLog: true
    };
    showCrisRollToast(rollRes);

    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'BATTLE_LOG_ENTRY',
        author: char.name,
        typeKey: 'roll-ritual',
        title: title,
        body: body,
        total: `DT ${dt}`,
        isCrit: false,
        timestamp: Date.now()
      });
      state.crisBroadcastChannel.postMessage({
        type: 'CRIS_ROLL',
        characterId: char.id || state.activeDossierId,
        characterName: char.name,
        actionType: 'RITUAL PARANORMAL',
        title: title,
        rollResult: rollRes,
        timestamp: Date.now()
      });
    }

    const resultHtml = `
      <div class="roll-entry ritual-entry">
        <div class="roll-title">🔮 [${char.name}] conjurou <strong>${ritual.name}</strong> (-${peCost} PE)</div>
        <div class="ritual-log-meta">
          <span>Elemento: <strong>${ritual.element || 'Conhecimento'}</strong></span> • 
          <span>Círculo: <strong>${ritual.circle || '1º'}</strong></span> • 
          <span>DT: <strong style="color: #c084fc;">${dt}</strong></span>
        </div>
        <div class="ritual-log-stats">
          <span>Execução: ${ritual.execution || 'Padrão'}</span> | 
          <span>Alcance: ${ritual.range || 'Curto'}</span> | 
          <span>Resistência: ${ritual.resistance || 'Nenhuma'}</span>
        </div>
        <div class="ritual-log-desc"><em>${ritual.desc || ''}</em></div>
      </div>
    `;
    logDiceMessage(resultHtml);
  }

  function switchDossierPage(targetPage) {
    state.activeDossierPage = targetPage;

    if (dom.pageTabs) {
      dom.pageTabs.forEach(tab => {
        const p = parseInt(tab.getAttribute('data-page'), 10);
        tab.classList.toggle('active', p === targetPage);
      });
    }

    if (dom.pages) {
      dom.pages.forEach(page => {
        const p = parseInt(page.id.replace('page-', '').replace('-content', ''), 10) || parseInt(page.className.match(/page-(\d)/)[1], 10);
        page.classList.toggle('active', p === targetPage);
      });
    }

    if (targetPage === 2) {
      const char = state.data && state.data.characters ? state.data.characters[state.activeDossierId] : null;
      if (char && (char.category === 'enemy' || char.category === 'boss')) {
        const page2 = document.getElementById('page-2-content');
        if (page2) {
          page2.querySelectorAll('.cris-subtab-btn').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-subtab') === 'combate');
          });
          page2.querySelectorAll('.cris-subview').forEach(v => {
            v.classList.toggle('active', v.id === 'subview-combate');
          });
        }
      }
    }
  }

  function openCrisCreatorModal(type, subType = null) {
    if (!dom.modalCrisCreator) return;
    dom.crisCreatorType.value = type;
    dom.crisInputName.value = '';
    
    let title = 'NOVO ELEMENTO C.R.I.S';
    let fieldsHtml = '';

    if (type === 'attack') {
      title = 'CRIAR NOVO ATAQUE / ARMA';
      fieldsHtml = `
        <div class="form-group">
          <label>Perícia Utilizada:</label>
          <select id="cris-creator-skill" class="modal-search-input">
            <option value="Luta">Luta (Corpo a Corpo)</option>
            <option value="Pontaria">Pontaria (Distância)</option>
            <option value="Ocultismo">Ocultismo (Ritual)</option>
            <option value="Tática">Tática</option>
          </select>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>Dano (Fórmula):</label>
            <input type="text" id="cris-creator-damage" class="modal-search-input" placeholder="ex: 1d10+3, 2d6" required>
          </div>
          <div class="form-group">
            <label>Tipo de Dano:</label>
            <input type="text" id="cris-creator-dmgtype" class="modal-search-input" placeholder="ex: Balístico, Corte, Impacto">
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>Margem de Ameaça (Crítico):</label>
            <input type="number" id="cris-creator-crit" class="modal-search-input" value="20" min="15" max="20">
          </div>
          <div class="form-group">
            <label>Multiplicador Crítico:</label>
            <input type="number" id="cris-creator-critmult" class="modal-search-input" value="2" min="2" max="4">
          </div>
        </div>
        <div class="form-group">
          <label>Alcance:</label>
          <input type="text" id="cris-creator-range" class="modal-search-input" placeholder="ex: Corpo a corpo, Curto (9m), Médio (18m)">
        </div>
        <div class="form-group">
          <label>Especial / Descrição:</label>
          <input type="text" id="cris-creator-desc" class="modal-search-input" placeholder="Propriedades especiais da arma">
        </div>
      `;
    } else if (type === 'ability') {
      title = 'CRIAR NOVA HABILIDADE';
      fieldsHtml = `
        <div class="form-group">
          <label>Custo em PE:</label>
          <input type="text" id="cris-creator-cost" class="modal-search-input" placeholder="ex: 2 PE, 1 PE, Passiva" required>
        </div>
        <div class="form-group">
          <label>Descrição e Efeito:</label>
          <textarea id="cris-creator-desc" class="modal-search-input" rows="3" placeholder="Regras e efeitos da habilidade..." required></textarea>
        </div>
      `;
    } else if (type === 'ritual') {
      title = 'CRIAR NOVO RITUAL';
      fieldsHtml = `
        <div class="form-row-2">
          <div class="form-group">
            <label>Elemento:</label>
            <select id="cris-creator-element" class="modal-search-input">
              <option value="Conhecimento">Conhecimento</option>
              <option value="Sangue">Sangue</option>
              <option value="Morte">Morte</option>
              <option value="Energia">Energia</option>
              <option value="Medo">Medo</option>
            </select>
          </div>
          <div class="form-group">
            <label>Círculo:</label>
            <select id="cris-creator-circle" class="modal-search-input">
              <option value="1º">1º Círculo</option>
              <option value="2º">2º Círculo</option>
              <option value="3º">3º Círculo</option>
              <option value="4º">4º Círculo</option>
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>Custo em PE:</label>
            <input type="text" id="cris-creator-cost" class="modal-search-input" value="1 PE" required>
          </div>
          <div class="form-group">
            <label>Execução:</label>
            <input type="text" id="cris-creator-exec" class="modal-search-input" value="Padrão">
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>Alcance:</label>
            <input type="text" id="cris-creator-range" class="modal-search-input" value="Curto">
          </div>
          <div class="form-group">
            <label>Duração:</label>
            <input type="text" id="cris-creator-duration" class="modal-search-input" value="Instantânea">
          </div>
        </div>
        <div class="form-group">
          <label>Resistência:</label>
          <input type="text" id="cris-creator-resistance" class="modal-search-input" value="Vontade anula">
        </div>
        <div class="form-group">
          <label>Efeito / Descrição:</label>
          <textarea id="cris-creator-desc" class="modal-search-input" rows="3" placeholder="Efeitos do ritual..." required></textarea>
        </div>
      `;
    } else if (type === 'item') {
      title = subType ? `ADICIONAR ${subType.toUpperCase()}` : 'ADICIONAR ITEM AO INVENTÁRIO';
      fieldsHtml = `
        <div class="form-row-2">
          <div class="form-group">
            <label>Tipo de Item:</label>
            <select id="cris-creator-itemtype" class="modal-search-input">
              <option value="Arma" ${subType === 'Arma' ? 'selected' : ''}>Arma</option>
              <option value="Munição" ${subType === 'Munição' ? 'selected' : ''}>Munição</option>
              <option value="Proteção" ${subType === 'Proteção' ? 'selected' : ''}>Proteção</option>
              <option value="Geral" ${subType === 'Geral' ? 'selected' : ''}>Geral</option>
              <option value="Item Amaldiçoado" ${subType === 'Item Amaldiçoado' ? 'selected' : ''}>Item Amaldiçoado</option>
            </select>
          </div>
          <div class="form-group">
            <label>Categoria:</label>
            <select id="cris-creator-category" class="modal-search-input">
              <option value="0">0 (Livre)</option>
              <option value="I" selected>Cat. I</option>
              <option value="II">Cat. II</option>
              <option value="III">Cat. III</option>
              <option value="IV">Cat. IV</option>
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>Espaços de Carga:</label>
            <input type="number" id="cris-creator-slots" class="modal-search-input" value="1" min="0" max="5">
          </div>
          <div class="form-group">
            <label>Bônus de Defesa (se Proteção):</label>
            <input type="number" id="cris-creator-defbonus" class="modal-search-input" value="${subType === 'Proteção' ? '2' : '0'}" min="0" max="10">
          </div>
        </div>
        <div class="form-group">
          <label>Descrição / Efeito:</label>
          <input type="text" id="cris-creator-desc" class="modal-search-input" placeholder="Detalhes do item...">
        </div>
      `;
    }

    dom.crisCreatorTitle.textContent = title;
    dom.crisCreatorDynamicFields.innerHTML = fieldsHtml;
    dom.modalCrisCreator.classList.add('active');
  }

  function closeCrisCreatorModal() {
    if (dom.modalCrisCreator) dom.modalCrisCreator.classList.remove('active');
  }

  function handleSaveCrisCreator(e) {
    e.preventDefault();
    const char = state.data.characters[state.activeDossierId];
    if (!char) return;

    const type = dom.crisCreatorType.value;
    const name = dom.crisInputName.value.trim();
    if (!name) return;

    if (type === 'attack') {
      if (!char.attacks) char.attacks = [];
      const skill = document.getElementById('cris-creator-skill')?.value || 'Luta';
      const damage = document.getElementById('cris-creator-damage')?.value || '1d8';
      const damageType = document.getElementById('cris-creator-dmgtype')?.value || 'Corte';
      const critThreat = parseInt(document.getElementById('cris-creator-crit')?.value, 10) || 20;
      const critMult = parseInt(document.getElementById('cris-creator-critmult')?.value, 10) || 2;
      const range = document.getElementById('cris-creator-range')?.value || 'Corpo a corpo';
      const desc = document.getElementById('cris-creator-desc')?.value || '';

      char.attacks.push({
        id: `atk_${Date.now()}`,
        name,
        skill,
        damage,
        damage_type: damageType,
        crit_threat: critThreat,
        crit_mult: critMult,
        range,
        desc
      });
      renderAttacksList(char);
    } else if (type === 'ability') {
      if (!char.abilities) char.abilities = [];
      const cost = document.getElementById('cris-creator-cost')?.value || '1 PE';
      const desc = document.getElementById('cris-creator-desc')?.value || '';

      char.abilities.push({
        id: `ab_${Date.now()}`,
        name,
        cost,
        desc
      });
      renderAbilitiesList(char);
    } else if (type === 'ritual') {
      if (!char.rituals) char.rituals = [];
      const element = document.getElementById('cris-creator-element')?.value || 'Conhecimento';
      const circle = document.getElementById('cris-creator-circle')?.value || '1º';
      const cost = document.getElementById('cris-creator-cost')?.value || '1 PE';
      const exec = document.getElementById('cris-creator-exec')?.value || 'Padrão';
      const range = document.getElementById('cris-creator-range')?.value || 'Curto';
      const duration = document.getElementById('cris-creator-duration')?.value || 'Instantânea';
      const resistance = document.getElementById('cris-creator-resistance')?.value || 'Nenhuma';
      const desc = document.getElementById('cris-creator-desc')?.value || '';

      char.rituals.push({
        id: `rit_${Date.now()}`,
        name,
        element,
        circle,
        cost,
        execution: exec,
        range,
        duration,
        resistance,
        desc
      });
      renderRitualsList(char);
    } else if (type === 'item') {
      if (!char.inventory) char.inventory = [];
      const itemType = document.getElementById('cris-creator-itemtype')?.value || 'Geral';
      const category = document.getElementById('cris-creator-category')?.value || 'I';
      const slots = parseFloat(document.getElementById('cris-creator-slots')?.value ?? '1');
      const defBonus = parseInt(document.getElementById('cris-creator-defbonus')?.value, 10) || 0;
      const desc = document.getElementById('cris-creator-desc')?.value || '';

      char.inventory.push({
        id: `item_${Date.now()}`,
        name,
        type: itemType,
        category,
        slots: isNaN(slots) ? 1 : slots,
        defense_bonus: defBonus,
        defenseBonus: defBonus,
        equipped: false,
        desc,
        description: desc
      });
      renderCrisPage4(char);
    }

    saveLocalChar(char.id, char);
    broadcastCharUpdate(char.id, char);
    closeCrisCreatorModal();
  }
  // ----------------------------------------------------
  // GOOGLE MEET PARTICIPANTS FILMSTRIP & CELLBIT HUD
  // ----------------------------------------------------
  function isHumanPlayerCharacter(char) {
    if (!char || typeof char !== 'object') return false;
    if (char.id === 'master') return false;
    // Strict rejection of any non-player category
    if (char.category === 'enemy' || char.category === 'boss' || char.category === 'prop' || char.category === 'npc' || char.category === 'monster') return false;
    if (char.prop_category) return false;
    if (char.is_npc || char.isNpc || char.isMonster || char.isBoss) return false;
    // Must be explicitly a player or an Ordo agent
    if (char.category === 'player') return true;
    // If category is not set, must NOT be enemy/boss/monster in class or stats
    const cls = String(char.class || char.classe || '').toLowerCase();
    if (cls.includes('monstro') || cls.includes('relíquia') || cls.includes('reliquia') || cls.includes('ameaça') || cls.includes('antagonista') || cls.includes('cenário') || cls.includes('cenario') || cls.includes('objeto')) return false;
    if (char.origin || char.origem) return true;
    return false;
  }

  function getActiveCallMembers() {
    if (!state.activeCallMembers) {
      initActiveCallMembers();
    }
    return state.activeCallMembers;
  }

  function initActiveCallMembers() {
    const urlParams = new URLSearchParams(window.location.search);
    const allCampaignPlayers = state.data && state.data.characters
      ? Object.values(state.data.characters).filter(isHumanPlayerCharacter)
      : [];

    if (urlParams.has('cams')) {
      const p = urlParams.get('cams');
      if (p === '1') {
        state.activeCallMembers = new Set(['master']);
      } else if (p === '2') {
        const p1 = allCampaignPlayers[0]?.id || 'arthur_cervero';
        state.activeCallMembers = new Set(['master', p1]);
      } else if (p === '3') {
        const p1 = allCampaignPlayers[0]?.id || 'arthur_cervero';
        const p2 = allCampaignPlayers[1]?.id || 'dante';
        state.activeCallMembers = new Set(['master', p1, p2]);
      } else if (p === '4') {
        const p1 = allCampaignPlayers[0]?.id || 'arthur_cervero';
        const p2 = allCampaignPlayers[1]?.id || 'dante';
        const p3 = allCampaignPlayers[2]?.id || 'carina_leone';
        state.activeCallMembers = new Set(['master', p1, p2, p3]);
      } else if (p === '5') {
        const selected = allCampaignPlayers.slice(0, 4).map(x => x.id);
        state.activeCallMembers = new Set(['master', ...selected]);
      } else if (p === 'all' || p === '6') {
        state.activeCallMembers = new Set(['master', ...allCampaignPlayers.map(x => x.id)]);
      }
      return;
    }

    if (urlParams.has('call_members')) {
      const list = urlParams.get('call_members').split(',').map(s => s.trim()).filter(Boolean);
      state.activeCallMembers = new Set(list.filter(id => id === 'master' || (state.data && state.data.characters[id] && isHumanPlayerCharacter(state.data.characters[id]))));
      if (state.activeCallMembers.size > 0) return;
    }

    try {
      const saved = localStorage.getItem('tabletop_active_call_members');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed.filter(id => id === 'master' || (state.data && state.data.characters && state.data.characters[id] && isHumanPlayerCharacter(state.data.characters[id])));
          if (valid.length > 0) {
            state.activeCallMembers = new Set(valid);
            return;
          }
        }
      }
    } catch (e) {}

    // Smart default:
    // If in GM mode, default to 1 person (Mestre alone)
    // If in Player mode, default to 2 persons (Mestre + that player)
    if (state.mode && state.mode !== 'gm') {
      state.activeCallMembers = new Set(['master', state.mode]);
    } else {
      state.activeCallMembers = new Set(['master']);
    }
  }

  function saveActiveCallMembers() {
    try {
      localStorage.setItem('tabletop_active_call_members', JSON.stringify([...state.activeCallMembers]));
    } catch (e) {}
    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'MEET_CALL_MEMBERS_SYNC',
        activeCallMembers: [...state.activeCallMembers]
      });
    }
  }

  function toggleCallMember(id) {
    const activeMembers = getActiveCallMembers();
    if (activeMembers.has(id)) {
      if (activeMembers.size <= 1) {
        alert('A chamada deve ter pelo menos 1 participante.');
        return;
      }
      activeMembers.delete(id);
    } else {
      activeMembers.add(id);
    }
    saveActiveCallMembers();
    renderDynamicCams();
  }

  function setCallPreset(preset) {
    const allCampaignPlayers = Object.values(state.data.characters).filter(isHumanPlayerCharacter);
    if (preset === '1') {
      state.activeCallMembers = new Set(['master']);
    } else if (preset === '2') {
      const p1 = allCampaignPlayers[0]?.id || 'arthur_cervero';
      state.activeCallMembers = new Set(['master', p1]);
    } else if (preset === '5') {
      const selected = allCampaignPlayers.slice(0, 4).map(x => x.id);
      state.activeCallMembers = new Set(['master', ...selected]);
    } else if (preset === 'all') {
      state.activeCallMembers = new Set(['master', ...allCampaignPlayers.map(p => p.id)]);
    }
    saveActiveCallMembers();
    renderDynamicCams();
  }

  function togglePeopleDrawer() {
    const drawer = dom.meetPeopleDrawer || document.getElementById('meet-people-drawer');
    if (!drawer) return;
    const isCurrentlyOpen = (drawer.style.display === 'flex' || drawer.classList.contains('active'));
    const willOpen = !isCurrentlyOpen;
    drawer.style.display = willOpen ? 'flex' : 'none';
    drawer.classList.toggle('active', willOpen);
    if (dom.btnMeetPeoplePill) dom.btnMeetPeoplePill.classList.toggle('active', willOpen);
    const mPeopleBtn = document.getElementById('btn-m-meet-people');
    if (mPeopleBtn) mPeopleBtn.classList.toggle('active', willOpen);
    if (willOpen) {
      if (dom.meetBattleLogDrawer) {
        dom.meetBattleLogDrawer.style.display = 'none';
        dom.meetBattleLogDrawer.classList.remove('active');
        if (dom.btnMeetChatPill) dom.btnMeetChatPill.classList.remove('active');
      }
      renderPeopleDrawerList();
    }
  }

  function renderPeopleDrawerList() {
    const listContainer = dom.peopleDrawerEntries || document.getElementById('people-drawer-entries');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    const members = state.activeRoomMembersList || [];
    const countBadge = document.getElementById('people-drawer-count-badge');
    if (countBadge) countBadge.textContent = members.length;

    if (members.length === 0) {
      listContainer.innerHTML = `
        <div style="padding: 24px 16px; text-align: center; color: var(--text-muted, #94a3b8); font-size: 13px;">
          Nenhum participante conectado nesta operação no momento.
        </div>
      `;
      return;
    }

    // Apenas o Mestre autenticado pelo servidor pode ver botões de Mutar / Privado
    const isCurrentGM = (state.mode === 'gm' && state.isAuthorizedGM === true);

    members.forEach(m => {
      const row = document.createElement('div');
      const isThisUser = (m.clientId === state.myClientId || (isCurrentGM && m.isGM) || (m.characterId === state.mode));
      const isPrivateActive = state.privateAudioTargets && state.privateAudioTargets.has(m.characterId || m.clientId);

      row.className = `meet-online-peer-row ${isPrivateActive ? 'is-private-session' : ''}`;

      const avatarSrc = m.isGM 
        ? 'assets/thumbnails/senhor_verissimo.webp' 
        : (m.character?.image || m.character?.portrait || 'assets/thumbnails/elemento_medo.webp');
      
      const roleBadge = m.isGM 
        ? '<span class="peer-role-pill role-gm">👑 MESTRE</span>' 
        : '<span class="peer-role-pill role-agent">🕵️ INVESTIGADOR</span>';

      const micIcon = m.isMicOn ? '🎙️' : '🔇';
      const micClass = m.isMicOn ? 'active' : 'muted';
      const camIcon = m.isCamOn ? '📷' : '⬛';

      let actionsHtml = '';
      if (isCurrentGM && !m.isGM) {
        actionsHtml = `
          <div class="peer-actions-col">
            <button class="btn-peer-action btn-peer-mute" data-char-id="${m.characterId || ''}" data-client-id="${m.clientId}" title="Mutar microfone deste jogador">
              🔇 Mutar
            </button>
            <button class="btn-peer-action btn-peer-whisper ${isPrivateActive ? 'active' : ''}" data-char-id="${m.characterId || ''}" data-client-id="${m.clientId}" title="Conversa privada confidencial com o Mestre">
              ${isPrivateActive ? '🔓 Abrir' : '🔒 Privado'}
            </button>
          </div>
        `;
      } else if (isThisUser) {
        actionsHtml = `<span style="font-size: 11px; color: var(--gold-bright, #ffd700); font-weight: bold; margin-left: auto;">(Você)</span>`;
      }

      row.innerHTML = `
        <div class="peer-avatar-wrap">
          <img class="peer-avatar-img" src="${avatarSrc}" alt="${m.userName}" onerror="this.src='assets/thumbnails/elemento_medo.webp'" />
          <span class="peer-online-dot"></span>
        </div>
        <div class="peer-info-col">
          <div class="peer-name-line">
            <span class="peer-name-text">${m.userName}</span>
            ${roleBadge}
          </div>
          <div class="peer-status-line">
            <span>🟢 Conectado</span>
            <div class="peer-media-chips">
              <span class="peer-media-chip ${micClass}" title="Microfone: ${m.isMicOn ? 'Ativo' : 'Mudo'}">${micIcon}</span>
              <span class="peer-media-chip" title="Câmera: ${m.isCamOn ? 'Ligada' : 'Desligada'}">${camIcon}</span>
            </div>
            ${isPrivateActive ? '<span style="color: #fbbf24; font-weight: bold;">[🤫 PRIVADO]</span>' : ''}
          </div>
        </div>
        ${actionsHtml}
      `;

      // Event listener para Mute pelo Mestre
      const muteBtn = row.querySelector('.btn-peer-mute');
      if (muteBtn) {
        muteBtn.addEventListener('click', () => {
          handleGmMutePlayer(m);
        });
      }

      // Event listener para Conversa Privada pelo Mestre
      const whisperBtn = row.querySelector('.btn-peer-whisper');
      if (whisperBtn) {
        whisperBtn.addEventListener('click', () => {
          handleGmTogglePrivateAudio(m);
        });
      }

      listContainer.appendChild(row);
    });
  }

  function renderDynamicCams() {
    const container = dom.meetTilesGrid || dom.camsRightColumn;
    if (!container || !state.data || !state.data.characters) return;
    container.innerHTML = '';
    if (dom.camsTopRow) dom.camsTopRow.innerHTML = '';

    const liveMembers = Array.isArray(state.activeRoomMembersList) ? state.activeRoomMembersList : [];
    let totalCount = 0;

    if (liveMembers.length > 0) {
      const gmMembers = liveMembers.filter(m => m.isGM);
      const playerMembers = liveMembers.filter(m => !m.isGM);
      totalCount = gmMembers.length + playerMembers.length;

      if (dom.meetStripCount) dom.meetStripCount.textContent = totalCount;
      if (dom.meetBadgeCount) dom.meetBadgeCount.textContent = totalCount;
      const peopleDrawerBadge = document.getElementById('people-drawer-count-badge');
      if (peopleDrawerBadge) peopleDrawerBadge.textContent = totalCount;

      gmMembers.forEach((gmMember, idx) => {
        const masterObj = {
          id: 'master',
          name: gmMember.userName || 'Mestre (Mestre)',
          isMaster: true,
          image: 'assets/thumbnails/senhor_verissimo.webp',
          isDead: false,
          handRaised: Boolean(gmMember.handRaised),
          hp: 0,
          max_hp: 0,
          san: 0,
          max_san: 0,
          defense: 0
        };
        const masterCard = createCellbitCamCard(masterObj, idx, gmMember);
        container.appendChild(masterCard);
      });

      playerMembers.forEach((m, index) => {
        const charFromStore = state.data.characters[m.characterId] || m.character || {};
        const playerObj = Object.assign({
          id: m.characterId || ('peer_' + m.clientId),
          name: charFromStore.name || m.userName || 'Investigador',
          image: charFromStore.image || charFromStore.sheetPictureURL || 'assets/thumbnails/elemento_medo.webp',
          hp: charFromStore.hp ?? charFromStore.currentPv ?? 20,
          max_hp: charFromStore.max_hp ?? charFromStore.maxPv ?? 20,
          san: charFromStore.san ?? charFromStore.currentSan ?? 20,
          max_san: charFromStore.max_san ?? charFromStore.maxSan ?? 20,
          defense: charFromStore.defense ?? 12
        }, charFromStore, {
          id: m.characterId || charFromStore.id || ('peer_' + m.clientId),
          name: charFromStore.name || m.userName || 'Investigador',
          handRaised: Boolean(m.handRaised || charFromStore.handRaised)
        });
        const card = createCellbitCamCard(playerObj, index + 1, m);
        container.appendChild(card);
      });
    } else {
      const activeMembers = getActiveCallMembers();
      const hasMaster = activeMembers.has('master');
      const activePlayers = [];

      activeMembers.forEach(id => {
        if (id === 'master') return;
        const char = state.data.characters[id];
        if (isHumanPlayerCharacter(char)) {
          activePlayers.push(char);
        }
      });

      totalCount = (hasMaster ? 1 : 0) + activePlayers.length;

      if (dom.meetStripCount) dom.meetStripCount.textContent = totalCount;
      if (dom.meetBadgeCount) dom.meetBadgeCount.textContent = totalCount;
      const peopleDrawerBadge = document.getElementById('people-drawer-count-badge');
      if (peopleDrawerBadge) peopleDrawerBadge.textContent = totalCount;

      if (hasMaster) {
        const masterObj = {
          id: 'master',
          name: 'Mestre (Mestre)',
          isMaster: true,
          image: 'assets/thumbnails/senhor_verissimo.webp',
          isDead: false,
          hp: 0,
          max_hp: 0,
          san: 0,
          max_san: 0,
          defense: 0
        };
        const masterCard = createCellbitCamCard(masterObj, 0, null);
        container.appendChild(masterCard);
      }

      activePlayers.forEach((p, index) => {
        const card = createCellbitCamCard(p, index + 1, null);
        container.appendChild(card);
      });
    }

    // 3. Card de Sessão / Status quando houver apenas 1 participante (Mestre Solo)
    if (totalCount === 1 && state.mode === 'gm') {
      const soloCard = document.createElement('div');
      soloCard.className = 'meet-solo-session-card';
      const scenarioTitle = dom.meetBottomScenarioTitle ? dom.meetBottomScenarioTitle.textContent : 'Mesa Tática';
      soloCard.innerHTML = `
        <div class="solo-card-header">
          <span class="solo-pulse-indicator"></span>
          <span class="solo-title">SESSÃO ATIVA // TRANSMISSÃO</span>
        </div>
        <div class="solo-card-body">
          <div class="solo-info-row">
            <span class="solo-info-label">Cenário:</span>
            <span class="solo-info-val">${scenarioTitle}</span>
          </div>
          <div class="solo-info-row">
            <span class="solo-info-label">Câmera:</span>
            <span class="solo-info-val">Mestre da Ordem (Solo)</span>
          </div>
        </div>
        <button class="btn-solo-manage-call" title="Abrir painel para conectar jogadores">
          👥 Conectar Investigadores
        </button>
      `;
      const btn = soloCard.querySelector('.btn-solo-manage-call');
      if (btn) btn.addEventListener('click', togglePeopleDrawer);
      container.appendChild(soloCard);
    }

    adjustMeetTileSizes();
    renderPeopleDrawerList();
  }

  function adjustMeetTileSizes() {
    const container = dom.meetTilesGrid || dom.camsRightColumn;
    if (!container) return;

    const cards = container.querySelectorAll('.meet-player-card');
    const count = cards.length;
    if (count === 0) return;

    const countClass = count <= 6 ? `tiles-count-${count}` : 'tiles-count-many';
    container.className = `meet-tiles-grid ${countClass}`;

    // Em dispositivos móveis, usa altura confortável fixa e empilhamento vertical limpo
    if (window.innerWidth <= 960) {
      cards.forEach(card => {
        card.style.height = '205px';
        card.style.width = '100%';
        card.style.aspectRatio = 'unset';
        card.style.maxHeight = 'none';
      });
      return;
    }

    if (state.meetLayout === 'sidebar') {
      const containerH = container.clientHeight || 580;
      const cardWidth = container.clientWidth || 284;
      const gap = 8;
      let idealH;
      if (count === 1) {
        idealH = Math.min(220, Math.floor(cardWidth * 0.72));
      } else if (count === 2) {
        idealH = Math.min(185, Math.floor((containerH - gap) / 2));
      } else {
        // Natural Google Meet height: never crush below 150px! Allows smooth scrolling
        const computedH = Math.floor((containerH - (count - 1) * gap) / count);
        idealH = Math.max(152, Math.min(175, computedH));
      }

      cards.forEach(card => {
        card.style.height = `${idealH}px`;
        card.style.width = '100%';
        card.style.aspectRatio = 'unset';
        card.style.maxHeight = 'none';
      });
    } else if (state.meetLayout === 'bottom') {
      const containerW = container.clientWidth || 950;
      const gap = 8;
      if (count === 1) {
        cards.forEach(card => {
          card.style.height = '100%';
          card.style.width = '280px';
          card.style.margin = '0 auto';
        });
      } else {
        const idealW = Math.max(140, Math.min(360, Math.floor((containerW - (count - 1) * gap) / count)));
        cards.forEach(card => {
          card.style.width = `${idealW}px`;
          card.style.height = '100%';
          card.style.margin = '0';
        });
      }
    }

    updateMobileCamsStrip();
  }

  function updateMobileCamsStrip() {
    const strip = document.getElementById('m-quick-cams-strip');
    if (!strip || !state.data || !state.data.characters) return;
    strip.innerHTML = '';

    // No desktop (> 960px), a barra flutuante mobile fica permanentemente oculta
    if (window.innerWidth > 960) {
      strip.style.display = 'none';
      return;
    }

    const liveMembers = Array.isArray(state.activeRoomMembersList) ? state.activeRoomMembersList : [];
    if (liveMembers.length === 0) {
      strip.style.display = 'none';
      return;
    }
    strip.style.display = '';

    liveMembers.forEach(m => {
      const isMaster = Boolean(m.isGM);
      const isThisMe = (m.clientId === state.myClientId);
      const char = isMaster ? null : (state.data.characters[m.characterId] || m.character);
      const name = isMaster ? 'Mestre' : (char?.name || m.userName || 'Agente');
      const avatar = isMaster ? 'assets/thumbnails/senhor_verissimo.webp' : (char?.image || char?.sheetPictureURL || 'assets/thumbnails/elemento_medo.webp');
      const playerId = isMaster ? 'master' : (m.characterId || m.clientId);

      const isMuted = isThisMe
        ? (state.isMicMuted || !state.mediaStream || !state.mediaStream.getAudioTracks().some(t => t.enabled))
        : !m.isMicOn;
      const isSpeaking = (isThisMe && !isMuted && state.isSpeaking) || Boolean(m.isSpeaking);

      const chip = document.createElement('div');
      chip.className = `m-cams-chip ${isSpeaking ? 'speaking' : ''} ${isThisMe ? 'is-me' : ''}`;
      chip.setAttribute('data-player-id', playerId);
      chip.title = `${name} (${isMuted ? 'Mudo' : 'Falando'}) - Toque para abrir chamada de câmeras`;
      chip.innerHTML = `
        <img class="m-cams-chip-avatar" src="${avatar}" alt="${name}" onerror="this.src='assets/thumbnails/elemento_medo.webp'">
        <span class="m-cams-chip-name">${name.split(' ')[0]}</span>
        <span class="m-cams-chip-mic">${isMuted ? '🔇' : '🎙️'}</span>
      `;
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        setMobileTab('cams');
      });
      strip.appendChild(chip);
    });
  }

  function createCellbitCamCard(player, camNumber, memberOverride = null) {
    const card = document.createElement('div');
    const isMaster = Boolean(player.isMaster || player.id === 'master');
    card.className = `meet-player-card ${isMaster ? 'card-master' : ''} ${player.id === state.activeDossierId ? 'focused' : ''}`;
    card.setAttribute('data-player-id', player.id);

    const peerMember = memberOverride || (state.activeRoomMembersList || []).find(m => 
      (isMaster && m.isGM) || (m.characterId === player.id)
    );

    // Identifica se este card é a câmera/mic do usuário local ou peer remoto
    const isThisMyCam = peerMember && state.myClientId
      ? (peerMember.clientId === state.myClientId)
      : (isMaster ? (state.mode === 'gm') : (state.mode === player.id));
    const peerStream = isThisMyCam
      ? state.mediaStream
      : (peerMember && state.remoteStreams ? state.remoteStreams.get(peerMember.clientId) : getPeerMediaStream(isMaster ? 'master' : player.id));

    const streamHasLiveVideo = Boolean(peerStream && peerStream.getVideoTracks().some(t => t.enabled && t.readyState === 'live'));
    // Peer remoto: o canal de vídeo existe sempre; só mostra o vídeo quando ele anunciou câmera ligada
    const hasActiveVideo = isThisMyCam ? streamHasLiveVideo : (streamHasLiveVideo && Boolean(peerMember && peerMember.isCamOn));
    const isMuted = isThisMyCam ? (state.isMicMuted || !state.mediaStream || !state.mediaStream.getAudioTracks().some(t => t.enabled)) : (peerMember ? !peerMember.isMicOn : true);
    const isSpeaking = (isThisMyCam && !isMuted && state.isSpeaking) || Boolean(player.isSpeaking);
    if (isSpeaking) card.classList.add('speaking');

    const hasHandRaised = (isThisMyCam && state.isHandRaised) || Boolean(peerMember?.handRaised || player.handRaised);

    if (isMaster) {
      // CARD DA CÂMERA DO MESTRE (Item 8: apenas o nome do Mestre + " (Mestre)", sem vida, sanidade ou dados de NPC)
      card.innerHTML = `
        <div class="meet-tile-video-wrap">
          ${hasActiveVideo ? `
            <video class="meet-tile-video-feed" autoplay playsinline muted></video>
          ` : `
            <img class="meet-tile-avatar-backdrop" src="${player.image || 'assets/thumbnails/senhor_verissimo.webp'}" alt="Mestre" onerror="this.src='assets/thumbnails/senhor_verissimo.webp'">
          `}
        </div>

        <div class="meet-master-badge-tag">👑 Mestre</div>

        ${hasHandRaised ? `
          <div class="meet-hand-raised-badge" title="Mão levantada">
            <span>✋</span>
          </div>
        ` : ''}

        <!-- Bottom-Left Google Meet Participant Name Pill -->
        <div class="meet-tile-name-pill">
          <span class="meet-tile-mic-icon ${isMuted ? 'muted' : 'active'}">
            ${isMuted ? '🔇' : '🎙️'}
          </span>
          <span class="meet-tile-name-text">${player.name || 'Mestre (Mestre)'}</span>
        </div>

        <!-- Top-Right Hover Tools -->
        ${isThisMyCam ? `
          <div class="meet-tile-hover-tools">
            <button class="btn-meet-tile-tool btn-tool-cam" title="Configurar Câmera">📷</button>
            <button class="btn-meet-tile-tool btn-tool-mic" title="Mutar/Desmutar Microfone">${isMuted ? '🔇' : '🎤'}</button>
          </div>
        ` : ''}
      `;
    } else {
      // CARD DO INVESTIGADOR (Com HUD Cellbit oficial: PV, SAN, Defesa)
      const hpRatio = player.max_hp > 0 ? (player.hp / player.max_hp) : 0;
      const sanRatio = player.max_san > 0 ? (player.san / player.max_san) : 0;

      const deathCount = (player.deathMarks || []).filter(Boolean).length;
      const isDead = deathCount >= 3 || Boolean(player.isDead);
      const isDying = isDead || Boolean(player.deathMode) || deathCount > 0 || (player.hp <= 0);

      const madCount = (player.madnessMarks || []).filter(Boolean).length;
      const isInsane = madCount >= 3 || Boolean(player.isInsane);
      const isCrazy = isInsane || Boolean(player.madnessMode) || madCount > 0 || (player.san <= 0);

      let conditionClass = '';
      let stampHtml = '';

      if (isDead) {
        conditionClass = 'state-dead';
        stampHtml = '<div class="meet-status-stamp stamp-dead">💀 MORTO</div>';
      } else if (isDying) {
        conditionClass = 'state-dying';
        stampHtml = `<div class="meet-status-stamp stamp-dying">⚠️ MORRENDO (${deathCount}/3)</div>`;
      } else if (isInsane) {
        conditionClass = 'state-insane';
        stampHtml = '<div class="meet-status-stamp stamp-insane">🌀 INSANO (NPC)</div>';
      } else if (isCrazy) {
        conditionClass = 'state-crazy';
        stampHtml = `<div class="meet-status-stamp stamp-crazy">🌀 ENLOUQUECENDO (${madCount}/3)</div>`;
      } else if (hpRatio <= 0.5) {
        conditionClass = 'state-wounded';
      } else if (sanRatio <= 0.5) {
        conditionClass = 'state-disturbed';
      }

      if (conditionClass) card.classList.add(conditionClass);

      card.innerHTML = `
        <div class="meet-tile-video-wrap">
          ${hasActiveVideo ? `
            <video class="meet-tile-video-feed" autoplay playsinline muted></video>
          ` : `
            <img class="meet-tile-avatar-backdrop" src="${player.image || 'assets/thumbnails/elemento_medo.webp'}" alt="${player.name}" onerror="this.src='assets/thumbnails/elemento_medo.webp'">
          `}
        </div>

        ${stampHtml}

        ${hasHandRaised ? `
          <div class="meet-hand-raised-badge" title="Mão levantada">
            <span>✋</span>
          </div>
        ` : ''}

        <!-- Top-Left Cellbit HUD Overlay (Apenas Jogadores) -->
        <div class="meet-tile-hud-top">
          <div class="meet-mini-vitals">
            <div class="meet-mini-bar pv" title="Vida (PV): ${player.hp}/${player.max_hp} • Clique para editar">
              <div class="meet-mini-bar-fill" style="width: ${Math.max(0, Math.min(100, hpRatio * 100))}%"></div>
              <span class="meet-mini-bar-val">${player.hp}/${player.max_hp} PV</span>
            </div>
            <div class="meet-mini-bar san" title="Sanidade (SAN): ${player.san}/${player.max_san} • Clique para editar">
              <div class="meet-mini-bar-fill" style="width: ${Math.max(0, Math.min(100, sanRatio * 100))}%"></div>
              <span class="meet-mini-bar-val">${player.san}/${player.max_san} SAN</span>
            </div>
          </div>
          <div class="meet-defense-badge" title="Defesa: ${player.defense || 10}">
            🛡️ ${player.defense || 10}
          </div>
        </div>

        <!-- Bottom-Left Google Meet Participant Name Pill -->
        <div class="meet-tile-name-pill">
          <span class="meet-tile-mic-icon ${isMuted ? 'muted' : 'active'}">
            ${isMuted ? '🔇' : '🎙️'}
          </span>
          <span class="meet-tile-name-text">${player.name}</span>
        </div>

        <!-- Top-Right Google Meet Action Overlay (Appears on Hover) -->
        <div class="meet-tile-hover-tools">
          <button class="btn-meet-tile-tool btn-tool-focus" title="Focar este token no mapa">🎯</button>
          <button class="btn-meet-tile-tool btn-tool-sheet" title="Abrir Dossiê / Ficha C.R.I.S">📑</button>
          ${isThisMyCam ? `
            <button class="btn-meet-tile-tool btn-tool-cam" title="Configurar Câmera">📷</button>
            <button class="btn-meet-tile-tool btn-tool-mic" title="Mutar/Desmutar Microfone">${isMuted ? '🔇' : '🎤'}</button>
          ` : ''}
        </div>
      `;
    }

    // Bind WebCam / Remote peer stream if active video element was injected
    if (hasActiveVideo && peerStream) {
      const vid = card.querySelector('.meet-tile-video-feed');
      if (vid) {
        vid.muted = true;
        vid.defaultMuted = true;
        vid.playsInline = true;
        vid.setAttribute('playsinline', '');
        vid.setAttribute('webkit-playsinline', '');
        vid.setAttribute('muted', '');
        vid.srcObject = peerStream;
        vid.play().catch(e => console.warn('vid.play falhou:', e));
      }
    }

    // Click card to select in dossier and focus on map
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-meet-tile-tool') || e.target.closest('.meet-mini-bar')) return;
      selectDossier(player.id);
      focusTokenOnMap(player.id);
    });

    // Hover Tools Handlers
    const btnToolFocus = card.querySelector('.btn-tool-focus');
    if (btnToolFocus) {
      btnToolFocus.addEventListener('click', (e) => {
        e.stopPropagation();
        focusTokenOnMap(player.id);
      });
    }

    const btnToolSheet = card.querySelector('.btn-tool-sheet');
    if (btnToolSheet) {
      btnToolSheet.addEventListener('click', (e) => {
        e.stopPropagation();
        selectDossier(player.id);
        if (dom.sidebarDocs && dom.sidebarDocs.classList.contains('collapsed')) {
          dom.sidebarDocs.classList.remove('collapsed');
          if (dom.btnExpandSidebar) dom.btnExpandSidebar.classList.remove('visible');
          setTimeout(() => {
            if (state.canvasEngine) state.canvasEngine.resize();
            renderDynamicCams();
          }, 300);
        }
      });
    }

    const btnToolCam = card.querySelector('.btn-tool-cam');
    if (btnToolCam) {
      btnToolCam.addEventListener('click', (e) => {
        e.stopPropagation();
        openMediaDevicesModal();
      });
    }

    const btnToolMic = card.querySelector('.btn-tool-mic');
    if (btnToolMic) {
      btnToolMic.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMic();
      });
    }

    // Quick Vital Click-to-Edit on Mini Bars
    const pvBar = card.querySelector('.meet-mini-bar.pv');
    if (pvBar) {
      pvBar.addEventListener('click', (e) => {
        e.stopPropagation();
        promptEditVital(player.id, 'hp', 'Vida');
      });
    }

    const sanBar = card.querySelector('.meet-mini-bar.san');
    if (sanBar) {
      sanBar.addEventListener('click', (e) => {
        e.stopPropagation();
        promptEditVital(player.id, 'san', 'Sanidade');
      });
    }

    return card;
  }

  function handleDirectVitalPrompt(player, type) {
    const isPv = (type === 'pv');
    const cur = isPv ? player.hp : player.san;
    const max = isPv ? player.max_hp : player.max_san;
    const label = isPv ? 'Pontos de Vida (PV)' : 'Sanidade (SAN)';

    const res = prompt(`Alterar ${label} de ${player.name} (Atual: ${cur}/${max})\nDigite o novo valor exato ou relativo (ex: +10 ou -5):`, cur);
    if (res === null || res.trim() === '') return;

    let val = res.trim();
    if (val.startsWith('+')) {
      const delta = parseInt(val.slice(1), 10) || 0;
      if (isPv) player.hp = Math.min(max, player.hp + delta);
      else player.san = Math.min(max, player.san + delta);
    } else if (val.startsWith('-')) {
      const delta = parseInt(val.slice(1), 10) || 0;
      if (isPv) {
        player.hp = Math.max(-20, player.hp - delta);
        if (player.hp <= -10) player.isDead = true;
      } else {
        player.san = Math.max(0, player.san - delta);
      }
    } else {
      const num = parseInt(val, 10);
      if (!isNaN(num)) {
        if (isPv) {
          player.hp = num;
          player.isDead = (num <= -10);
        } else {
          player.san = Math.max(0, num);
        }
      }
    }

    // Sync token on canvas
    if (state.canvasEngine) {
      const tok = state.canvasEngine.tokens.find(t => t.character_id === player.id);
      if (tok) {
        tok.hp = player.hp;
        tok.san = player.san;
      }
      state.canvasEngine.render();
    }

    // Refresh active dossier inputs
    if (state.activeDossierId === player.id) {
      updateCrisVitalsDisplay(player);
    }

    renderDynamicCams();
  }

  function focusTokenOnMap(charId) {
    if (!state.canvasEngine) return;
    const tok = state.canvasEngine.tokens.find(t => t.character_id === charId);
    if (tok) {
      state.canvasEngine.selectedToken = tok;
      const canvasW = dom.canvas.width;
      const canvasH = dom.canvas.height;
      state.canvasEngine.panX = (canvasW / 2) - (tok.x * state.canvasEngine.scale);
      state.canvasEngine.panY = (canvasH / 2) - (tok.y * state.canvasEngine.scale);
      state.canvasEngine.render();
    }
  }

  // ----------------------------------------------------
  // POINT 2: FLOATING TOKEN SPAWNER MODAL
  // ----------------------------------------------------
  function openSpawnModal() {
    dom.modalSpawnToken.classList.add('active');
    renderSpawnTokenGrid();
  }

  function renderSpawnTokenGrid() {
    if (!dom.spawnTokenGrid || !state.data || !state.data.characters) return;
    dom.spawnTokenGrid.innerHTML = '';

    const query = (dom.spawnTokenSearch.value || '').toLowerCase().trim();
    const activeCatBtn = document.querySelector('.spawn-cat-btn.active');
    const selectedCat = activeCatBtn ? activeCatBtn.getAttribute('data-cat') : 'all';
    const activeSystemBook = window.BestiaryEngine ? window.BestiaryEngine.getActiveSystemBook(state) : 'ordem_1_3';

    const list = Object.values(state.data.characters).filter(c => {
      if (c.hiddenFromBestiary) return false;
      // Isolamento Estrito de Sistema (Ordem 1.3 vs Sobrevivendo ao Horror)
      if (window.BestiaryEngine && !window.BestiaryEngine.isThreatAllowedInSystem(c, activeSystemBook)) {
        return false;
      }
      // Category filter
      if (selectedCat !== 'all') {
        const charCat = c.category || 'player';
        if (selectedCat === 'prop') {
          if (charCat !== 'prop') return false;
        } else if (charCat !== selectedCat) {
          return false;
        }
      }
      // Query search
      if (query) {
        const sahTag = c.sourceBook === 'sobrevivendo_ao_horror' ? 'sah sobrevivendo ao horror' : '';
        const txt = `${c.name} ${c.class || ''} ${c.patent || ''} ${c.threat || ''} vd ${c.vd ?? ''} ${c.element || ''} ${c.size || ''} ${c.origin || ''} ${c.track || ''} ${sahTag}`.toLowerCase();
        if (!txt.includes(query)) return false;
      }
      return true;
    });

    if (list.length === 0) {
      dom.spawnTokenGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: #777; padding: 20px;">Nenhum token encontrado.</div>`;
      return;
    }

    list.forEach(c => {
      const card = document.createElement('div');
      card.className = 'spawn-token-card';
      const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(c) : (c.category === 'enemy' || c.category === 'boss');
      const fallbackThumb = isThreat ? 'assets/thumbnails/elemento_medo.webp' : 'assets/thumbnails/elemento_medo.webp';
      const sahBadge = (isThreat && c.sourceBook === 'sobrevivendo_ao_horror') ? ' <span class="bestiary-sah-badge">SaH</span>' : '';
      const subLine = isThreat
        ? `${c.element || 'Ameaça'} • ${c.threat || ('VD ' + (c.vd ?? 0))} • ${c.size || 'Médio'}`
        : `${c.class || 'Token'} • ${c.patent || ''}`;
      card.innerHTML = `
        <img class="spawn-card-avatar" src="${c.image || fallbackThumb}" alt="${c.name}" onerror="this.src='${fallbackThumb}'">
        <span class="spawn-card-name">${c.name}${sahBadge}</span>
        <span class="spawn-card-sub">${subLine}</span>
        <span class="spawn-card-stats">PV: ${c.hp ?? c.currentPv ?? 0}/${c.max_hp ?? c.maxPv ?? 0} • DEF: ${c.defense ?? 10}</span>
        <button class="spawn-btn-act">➕ Inserir no Mapa</button>
      `;

      card.querySelector('.spawn-btn-act').addEventListener('click', () => {
        spawnTokenFromData(c);
        dom.modalSpawnToken.classList.remove('active');
      });

      dom.spawnTokenGrid.appendChild(card);
    });
  }

  function spawnTokenOnActiveScenario(charId, customPos) {
    if (!state.canvasEngine || !state.data || !state.data.characters) return;
    const char = state.data.characters[charId];
    if (!char) return;

    let posX, posY;
    if (customPos && customPos.x !== undefined && customPos.y !== undefined) {
      posX = state.canvasEngine.snapToGrid(customPos.x);
      posY = state.canvasEngine.snapToGrid(customPos.y);
    } else {
      const center = state.canvasEngine.screenToWorld(dom.canvas.width / 2, dom.canvas.height / 2);
      const offset = (state.canvasEngine.tokens.length % 5) * 30;
      posX = state.canvasEngine.snapToGrid(center.x + offset);
      posY = state.canvasEngine.snapToGrid(center.y + offset);
    }

    const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(char) : (char.category === 'enemy' || char.category === 'boss');
    const fallbackThumb = isThreat ? 'assets/thumbnails/elemento_medo.webp' : 'assets/thumbnails/elemento_medo.webp';
    const size = window.BestiaryEngine
      ? window.BestiaryEngine.resolveTokenSizePx(char)
      : ((char.category === 'boss' || char.is_boss) ? 120 : 60);

    const newToken = {
      id: `token_${char.id}_${Date.now()}`,
      character_id: char.id,
      name: char.name,
      type: char.category || 'enemy',
      layer: 'tokens',
      visible_to_players: true,
      x: posX,
      y: posY,
      size: size,
      image: char.image || fallbackThumb,
      hp: char.hp !== undefined ? char.hp : (char.currentPv || 50),
      max_hp: char.max_hp !== undefined ? char.max_hp : (char.maxPv || 50),
      san: char.san !== undefined ? char.san : (char.currentSan || 0),
      max_san: char.max_san !== undefined ? char.max_san : (char.maxSan || 0),
      pe: char.pe !== undefined ? char.pe : (char.currentPe || 0),
      max_pe: char.max_pe !== undefined ? char.max_pe : (char.maxPe || 0),
      enigmaActive: Boolean(window.BestiaryEngine && window.BestiaryEngine.hasActiveEnigmaConfig(char)),
      enigmaSolved: Boolean(char.enigmaSolved),
      conditions: Array.isArray(char.conditions) ? [...char.conditions] : []
    };

    state.canvasEngine.tokens.push(newToken);
    state.canvasEngine.selectedToken = newToken;
    if (typeof syncTokenElementalAuras === 'function') syncTokenElementalAuras();
    state.canvasEngine.render();
    syncMapTokensToServer();

    addBattleLogEntry('Mestre', 'chat-msg', `⚠️ Invocação de Token`, `${char.name} foi invocado na mesa tática!`, '', false);
    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'TOKEN_SPAWNED_SUCCESS',
        charId: char.id,
        name: char.name
      });
    }
  }

  function spawnTokenFromData(char) {
    if (!state.canvasEngine) return;

    const center = state.canvasEngine.screenToWorld(dom.canvas.width / 2, dom.canvas.height / 2);
    const snapX = state.canvasEngine.snapToGrid(center.x);
    const snapY = state.canvasEngine.snapToGrid(center.y);

    const isHiddenLayer = state.canvasEngine.activeLayer === 'gm_hidden';
    const isThreat = window.BestiaryEngine ? window.BestiaryEngine.isThreatEntity(char) : (char.category === 'enemy' || char.category === 'boss');
    const fallbackThumb = isThreat ? 'assets/thumbnails/elemento_medo.webp' : 'assets/thumbnails/elemento_medo.webp';
    const resolvedSize = window.BestiaryEngine
      ? window.BestiaryEngine.resolveTokenSizePx(char)
      : ((char.category === 'boss') ? 120 : 60);

    const newToken = {
      id: `token_${char.id}_${Date.now()}`,
      character_id: char.id,
      name: char.name,
      type: char.category || 'player',
      layer: isHiddenLayer ? 'gm_hidden' : 'tokens',
      visible_to_players: !isHiddenLayer,
      x: snapX,
      y: snapY,
      size: resolvedSize,
      image: char.image || fallbackThumb,
      hp: char.hp ?? char.currentPv ?? 0,
      max_hp: char.max_hp ?? char.maxPv ?? 0,
      san: char.san ?? char.currentSan ?? 0,
      max_san: char.max_san ?? char.maxSan ?? 0,
      pe: char.pe ?? char.currentPe ?? 0,
      max_pe: char.max_pe ?? char.maxPe ?? 0,
      enigmaActive: Boolean(window.BestiaryEngine && window.BestiaryEngine.hasActiveEnigmaConfig(char)),
      enigmaSolved: Boolean(char.enigmaSolved),
      conditions: Array.isArray(char.conditions) ? [...char.conditions] : []
    };

    state.canvasEngine.tokens.push(newToken);
    state.canvasEngine.selectedToken = newToken;
    if (typeof syncTokenElementalAuras === 'function') syncTokenElementalAuras();
    state.canvasEngine.render();
    syncMapTokensToServer();
  }

  // ----------------------------------------------------
  // POINT 4: REAL WEBCAM & MICROPHONE SUPPORT (WEBRTC PEER MESH)
  // ----------------------------------------------------
  // Aviso flutuante simples (canto inferior) para eventos de chamada/sala
  function showToast(html, type = 'info', duration = 4000) {
    const colors = { info: '#00e5ff', success: '#22c55e', alert: '#c9a227', warning: '#f97316' };
    let box = document.getElementById('ordo-toast-stack');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ordo-toast-stack';
      box.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99999;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;max-width:92vw;';
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.style.cssText = `background:rgba(10,13,20,.96);color:#e8e8e8;border:1px solid ${colors[type] || colors.info};border-radius:10px;padding:10px 16px;font-size:14px;line-height:1.4;box-shadow:0 6px 24px rgba(0,0,0,.5);text-align:center;`;
    t.innerHTML = html;
    box.appendChild(t);
    setTimeout(() => t.remove(), duration);
  }

  function getPeerMediaStream(characterIdOrMaster) {
    const member = (state.activeRoomMembersList || []).find(m => 
      (characterIdOrMaster === 'master' && m.isGM) || 
      (m.characterId === characterIdOrMaster)
    );
    if (!member) return null;
    return state.remoteStreams ? state.remoteStreams.get(member.clientId) : null;
  }

  function getOrCreatePeerConnection(remoteClientId, remoteUserName) {
    if (state.peerConnections.has(remoteClientId)) {
      return state.peerConnections.get(remoteClientId);
    }

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    state.peerConnections.set(remoteClientId, pc);
    // Stream remoto montado trilha a trilha (replaceTrack não carrega msid de stream)
    pc._remoteStream = new MediaStream();
    pc._remoteAudioStream = new MediaStream();
    pc._webrtcAudioReceiving = false;
    pc._lastAudioBytes = 0;

    pc._statsTimer = setInterval(async () => {
      if (pc.connectionState === 'closed') {
        clearInterval(pc._statsTimer);
        return;
      }
      try {
        const stats = await pc.getStats();
        let receivingAudio = false;
        stats.forEach(report => {
          if (report.type === 'inbound-rtp' && report.kind === 'audio') {
            const bytes = report.bytesReceived || 0;
            if (bytes > (pc._lastAudioBytes || 0)) {
              receivingAudio = true;
            }
            pc._lastAudioBytes = bytes;
          }
        });
        const audioEl = state.audioElements.get(remoteClientId);
        pc._webrtcAudioReceiving = Boolean(receivingAudio && audioEl && !audioEl.paused && !audioEl.muted);
      } catch (_) {}
    }, 2000);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        broadcastSocketAction({
          type: 'WEBRTC_ICE',
          targetClientId: remoteClientId,
          candidate: event.candidate
        });
      }
    };

    pc.ontrack = (event) => {
      const remoteStream = pc._remoteStream;
      if (!remoteStream.getTracks().includes(event.track)) {
        remoteStream.getTracks().filter(t => t.kind === event.track.kind).forEach(t => remoteStream.removeTrack(t));
        remoteStream.addTrack(event.track);
      }
      if (event.track.kind === 'audio') {
        pc._remoteAudioStream = new MediaStream([event.track]);
      }
      event.track.onunmute = () => {
        if (event.track.kind === 'audio') {
          pc._remoteAudioStream = new MediaStream([event.track]);
          const el = state.audioElements.get(remoteClientId);
          if (el) {
            el.srcObject = pc._remoteAudioStream;
            el.play().catch(() => {});
          }
        }
        renderDynamicCams();
      };
      state.remoteStreams.set(remoteClientId, remoteStream);

      // Elemento de áudio dedicado para reprodução em tempo real da fala do jogador (WebRTC nativo de baixa latência)
      let audioEl = state.audioElements.get(remoteClientId);
      if (!audioEl) {
        audioEl = document.createElement('audio');
        audioEl.id = `remote-audio-${remoteClientId}`;
        audioEl.autoplay = true;
        audioEl.playsInline = true;
        audioEl.muted = false; // WebRTC ativo como canal principal (<50ms de latência)
        audioEl.volume = 1.0;
        document.body.appendChild(audioEl);
        state.audioElements.set(remoteClientId, audioEl);
      }
      if (pc._remoteAudioStream && pc._remoteAudioStream.getAudioTracks().length > 0) {
        audioEl.srcObject = pc._remoteAudioStream;
      } else {
        audioEl.srcObject = remoteStream;
      }
      audioEl.play().catch(() => {
        // Navegador bloqueou autoplay: libera o áudio no primeiro toque/clique do usuário
        if (state._audioUnlockArmed) return;
        state._audioUnlockArmed = true;
        showToast('🔊 Toque/clique em qualquer lugar da mesa para ouvir os outros jogadores.', 'info');
        const unlock = () => {
          state._audioUnlockArmed = false;
          state.audioElements.forEach(el => el.play().catch(() => {}));
          if (state.playbackAudioContext && state.playbackAudioContext.state === 'suspended') {
            state.playbackAudioContext.resume().catch(() => {});
          }
          document.removeEventListener('pointerdown', unlock, true);
          document.removeEventListener('keydown', unlock, true);
        };
        document.addEventListener('pointerdown', unlock, true);
        document.addEventListener('keydown', unlock, true);
      });

      renderDynamicCams();
    };

    pc.onconnectionstatechange = () => {
      console.log(`🔗 WebRTC com ${remoteUserName || remoteClientId}: ${pc.connectionState}`);
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        cleanupPeer(remoteClientId);
      }
    };

    return pc;
  }

  // Coloca as trilhas locais atuais (mic/câmera) nos canais de áudio e vídeo do peer
  function attachLocalTracksToPeer(pc) {
    const localAudio = state.mediaStream ? (state.mediaStream.getAudioTracks()[0] || null) : null;
    const localVideo = state.mediaStream ? (state.mediaStream.getVideoTracks()[0] || null) : null;
    let hasAudioTr = false;
    let hasVideoTr = false;
    pc.getTransceivers().forEach(tr => {
      const kind = tr.receiver?.track?.kind || tr.sender?.track?.kind;
      if (!kind || tr.stopped || tr.currentDirection === 'stopped') return;
      if (kind === 'audio') hasAudioTr = true;
      if (kind === 'video') hasVideoTr = true;
      try { tr.direction = 'sendrecv'; } catch (_) {}
      const wanted = kind === 'audio' ? localAudio : localVideo;
      if (tr.sender.track !== wanted) {
        tr.sender.replaceTrack(wanted).catch(e => console.warn('replaceTrack falhou:', e));
      }
    });
    if (!hasAudioTr) {
      try {
        if (localAudio && state.mediaStream) pc.addTrack(localAudio, state.mediaStream);
        else pc.addTransceiver('audio', { direction: 'sendrecv' });
      } catch (_) {}
    }
    if (!hasVideoTr) {
      try {
        if (localVideo && state.mediaStream) pc.addTrack(localVideo, state.mediaStream);
        else pc.addTransceiver('video', { direction: 'sendrecv' });
      } catch (_) {}
    }
  }

  async function renegotiatePeer(remoteClientId, pc) {
    if (!pc || pc.connectionState === 'closed') return;
    try {
      attachLocalTracksToPeer(pc);
      if (pc.signalingState !== 'stable') return;
      const offer = await pc.createOffer();
      if (pc.signalingState !== 'stable') return;
      await pc.setLocalDescription(offer);
      broadcastSocketAction({
        type: 'WEBRTC_OFFER',
        targetClientId: remoteClientId,
        sdp: pc.localDescription
      });
    } catch (err) {
      console.warn('Erro ao renegociar WebRTC com ' + remoteClientId, err);
    }
  }

  async function flushPendingIce(pc) {
    const list = pc._pendingIce || [];
    pc._pendingIce = [];
    for (const c of list) {
      try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch (e) { console.warn('ICE pendente falhou:', e); }
    }
  }

  async function initiatePeerCall(remoteClientId, remoteUserName) {
    if (state.peerConnections.has(remoteClientId)) return;
    const pc = getOrCreatePeerConnection(remoteClientId, remoteUserName);
    try {
      pc.addTransceiver('audio', { direction: 'sendrecv' });
      pc.addTransceiver('video', { direction: 'sendrecv' });
      attachLocalTracksToPeer(pc);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      broadcastSocketAction({
        type: 'WEBRTC_OFFER',
        targetClientId: remoteClientId,
        sdp: pc.localDescription
      });
    } catch (err) {
      console.warn('Erro ao criar oferta WebRTC para ' + remoteUserName, err);
    }
  }

  function cleanupPeer(remoteClientId) {
    const pc = state.peerConnections.get(remoteClientId);
    if (pc) {
      if (pc._statsTimer) clearInterval(pc._statsTimer);
      try { pc.close(); } catch (_) {}
      state.peerConnections.delete(remoteClientId);
    }
    state.remoteStreams.delete(remoteClientId);
    const audioEl = state.audioElements.get(remoteClientId);
    if (audioEl) {
      try { audioEl.remove(); } catch (_) {}
      state.audioElements.delete(remoteClientId);
    }
    renderDynamicCams();
    renderPeopleDrawerList();
  }

  function updatePeerMediaTracks() {
    if (!state.peerConnections) return;
    // Se houver participantes na sala sem RTCPeerConnection ativo, inicia a conexão agora
    (state.activeRoomMembersList || []).forEach(m => {
      if (m.clientId && m.clientId !== state.myClientId && !state.peerConnections.has(m.clientId)) {
        initiatePeerCall(m.clientId, m.userName);
      }
    });
    // Atualiza trilhas e renegocia SDP (necessário no Firefox quando a trilha era null no início)
    state.peerConnections.forEach((pc, remoteClientId) => {
      renegotiatePeer(remoteClientId, pc);
    });

    const isMicActive = Boolean(!state.isMicMuted && state.mediaStream && state.mediaStream.getAudioTracks().some(t => t.enabled));
    broadcastSocketAction({
      type: 'MEDIA_STATE_UPDATE',
      isCamOn: Boolean(state.isCamActive),
      isMicOn: isMicActive
    });
  }

  function updateMicButtonsUI() {
    const isMuted = state.isMicMuted || !state.mediaStream || !state.mediaStream.getAudioTracks().some(t => t.enabled);
    const icon = isMuted ? '🔇' : '🎙️';
    const text = isMuted ? 'Mudo' : 'Microfone';

    if (dom.btnMeetMic) {
      dom.btnMeetMic.classList.toggle('muted', isMuted);
      dom.btnMeetMic.classList.toggle('active', !isMuted);
      const ic = dom.btnMeetMic.querySelector('.ctrl-icon');
      if (ic) ic.textContent = isMuted ? '🔇' : '🎤';
    }

    const mMicBtn = document.getElementById('btn-m-meet-mic');
    if (mMicBtn) {
      mMicBtn.classList.toggle('muted', isMuted);
      mMicBtn.classList.toggle('active', !isMuted);
      const ic = mMicBtn.querySelector('.m-ctrl-icon');
      const tx = mMicBtn.querySelector('.m-ctrl-text');
      if (ic) ic.textContent = icon;
      if (tx) tx.textContent = text;
    }

    const mQuickMic = document.getElementById('m-quick-mic-fab');
    if (mQuickMic) {
      mQuickMic.classList.toggle('muted', isMuted);
      mQuickMic.classList.toggle('active', !isMuted);
      const ic = mQuickMic.querySelector('.fab-icon');
      const lb = mQuickMic.querySelector('.fab-label');
      if (ic) ic.textContent = icon;
      if (lb) lb.textContent = isMuted ? 'MUDO' : 'MIC';
    }
  }

  function updateCamButtonsUI() {
    const isActive = Boolean(state.isCamActive);
    const icon = isActive ? '📷' : '⬛';
    const text = isActive ? 'Câmera Ativa' : 'Câmera';

    if (dom.btnMeetCam) {
      dom.btnMeetCam.classList.toggle('active', isActive);
    }

    const mCamBtn = document.getElementById('btn-m-meet-cam');
    if (mCamBtn) {
      mCamBtn.classList.toggle('active', isActive);
      const ic = mCamBtn.querySelector('.m-ctrl-icon');
      const tx = mCamBtn.querySelector('.m-ctrl-text');
      if (ic) ic.textContent = icon;
      if (tx) tx.textContent = text;
    }

    const quickCamFab = document.getElementById('m-quick-cam-fab');
    if (quickCamFab) {
      quickCamFab.classList.toggle('active', isActive);
      const ic = quickCamFab.querySelector('.fab-icon');
      const lb = quickCamFab.querySelector('.fab-label');
      if (ic) ic.textContent = isActive ? '📷' : '🚫';
      if (lb) lb.textContent = isActive ? 'CAM ON' : 'CAM';
    }
  }

  function handleGmMutePlayer(m) {
    if (state.mode !== 'gm' || !state.isAuthorizedGM) {
      showToast('🔒 Apenas o Mestre pode silenciar jogadores.', 'warning');
      return;
    }
    broadcastSocketAction({
      type: 'GM_MUTE_PLAYER',
      targetClientId: m.clientId,
      targetCharacterId: m.characterId,
      targetUserId: m.userId
    });
    playTacticalBeep('alert');
    showToast(`🔇 Comando de mutar enviado para <strong>${m.userName}</strong>.`, 'info');
  }

  function handleGmTogglePrivateAudio(m) {
    if (state.mode !== 'gm' || !state.isAuthorizedGM) {
      showToast('🔒 Apenas o Mestre pode iniciar conversa confidencial.', 'warning');
      return;
    }
    if (!state.privateAudioTargets) {
      state.privateAudioTargets = new Set(['master', state.myClientId, m.characterId, m.clientId].filter(Boolean));
      state.privateTargetName = m.userName;
      state.audioElements.forEach((audioEl, peerClientId) => {
        audioEl.muted = (peerClientId !== m.clientId);
      });
      broadcastSocketAction({
        type: 'GM_SET_PRIVATE_AUDIO',
        enabled: true,
        gmClientId: state.myClientId,
        targetClientId: m.clientId,
        targetCharacterId: m.characterId,
        allowedCharacterIds: Array.from(state.privateAudioTargets),
        targetName: m.userName
      });
      playTacticalBeep('alert');
      showToast(`🔒 Conversa confidencial iniciada com <strong>${m.userName}</strong>. Os demais agentes foram silenciados.`, 'alert');
    } else {
      state.privateAudioTargets = null;
      state.privateTargetName = null;
      state.audioElements.forEach(audioEl => {
        audioEl.muted = false;
      });
      broadcastSocketAction({
        type: 'GM_SET_PRIVATE_AUDIO',
        enabled: false,
        allowedCharacterIds: null
      });
      playTacticalBeep('success');
      showToast('🔓 Canal de áudio restaurado para todos os agentes.', 'success');
    }
    renderPeopleDrawerList();
    renderDynamicCams();
  }

  async function openMediaDevicesModal() {
    if (dom.modalMediaDevices) dom.modalMediaDevices.classList.add('active');
    await enumerateMediaDevices();
  }

  async function enumerateMediaDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (dom.selectVideoDevice) dom.selectVideoDevice.innerHTML = '';
      if (dom.selectAudioDevice) dom.selectAudioDevice.innerHTML = '';

      devices.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.deviceId;
        if (d.kind === 'videoinput' && dom.selectVideoDevice) {
          opt.textContent = d.label || `Câmera ${dom.selectVideoDevice.children.length + 1}`;
          dom.selectVideoDevice.appendChild(opt);
        } else if (d.kind === 'audioinput' && dom.selectAudioDevice) {
          opt.textContent = d.label || `Microfone ${dom.selectAudioDevice.children.length + 1}`;
          dom.selectAudioDevice.appendChild(opt);
        }
      });
    } catch (err) {
      console.warn('Erro ao enumerar dispositivos:', err);
    }
  }

  async function startWebcam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('📷 Seu navegador não possui suporte para câmera local (verifique se está em HTTPS).', 'warning');
      return;
    }

    const videoId = dom.selectVideoDevice?.value;
    const audioId = dom.selectAudioDevice?.value;

    const attempts = [];
    if (videoId) attempts.push({ deviceId: { ideal: videoId } });
    attempts.push({ facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } });
    attempts.push({ facingMode: 'user' });
    attempts.push(true);

    let videoStream = null;
    for (const vCons of attempts) {
      try {
        videoStream = await navigator.mediaDevices.getUserMedia({ video: vCons, audio: false });
        if (videoStream && videoStream.getVideoTracks().length > 0) break;
      } catch (e) {
        console.warn('Tentativa de câmera falhou:', vCons, e);
      }
    }

    if (!videoStream) {
      showToast('📷 Permissão de câmera negada ou câmera ocupada por outro aplicativo.', 'warning');
      return;
    }

    // Preserva trilha de áudio existente ou solicita se não existir
    const existingAudio = state.mediaStream ? state.mediaStream.getAudioTracks() : [];
    if (state.mediaStream) {
      state.mediaStream.getVideoTracks().forEach(t => { try { t.stop(); } catch (_) {} state.mediaStream.removeTrack(t); });
    } else {
      state.mediaStream = new MediaStream();
    }

    videoStream.getVideoTracks().forEach(t => state.mediaStream.addTrack(t));

    if (existingAudio.length === 0) {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            ...(audioId ? { deviceId: { ideal: audioId } } : {})
          }
        }).catch(() => navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null));
        if (audioStream) {
          audioStream.getAudioTracks().forEach(t => state.mediaStream.addTrack(t));
          state.isMicMuted = false;
        }
      } catch (_) {}
    }

    state.isCamActive = true;
    if (state.mediaStream.getAudioTracks().length > 0) {
      setupAudioMeter(state.mediaStream);
    }
    updatePeerMediaTracks();
    updateCamButtonsUI();
    updateMicButtonsUI();

    if (dom.btnStartCamera) dom.btnStartCamera.style.display = 'none';
    if (dom.btnStopCamera) dom.btnStopCamera.style.display = 'block';
    if (dom.modalMediaDevices) dom.modalMediaDevices.classList.remove('active');

    renderDynamicCams();
    showToast('📷 Câmera ativada com sucesso!', 'info', 2500);
  }

  function stopWebcam() {
    if (state.mediaStream) {
      state.mediaStream.getVideoTracks().forEach(t => { t.stop(); state.mediaStream.removeTrack(t); });
    }
    state.isCamActive = false;
    updatePeerMediaTracks();
    updateCamButtonsUI();

    if (dom.btnStartCamera) dom.btnStartCamera.style.display = 'block';
    if (dom.btnStopCamera) dom.btnStopCamera.style.display = 'none';
    renderDynamicCams();
  }

  async function toggleCam() {
    if (state.isCamActive) {
      stopWebcam();
    } else {
      await startWebcam();
    }
  }

  async function toggleMic() {
    // Desbloqueia Web Audio API em navegadores móveis e desktop
    try {
      if (state.audioContext && state.audioContext.state === 'suspended') state.audioContext.resume().catch(() => {});
      if (state.playbackAudioContext && state.playbackAudioContext.state === 'suspended') state.playbackAudioContext.resume().catch(() => {});
    } catch (_) {}

    // Se não temos tracks de áudio ativas, tenta obter via getUserMedia com cascata de fallback
    if (!state.mediaStream || state.mediaStream.getAudioTracks().length === 0) {
      try {
        let stream = null;
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
          }).catch(() => null);
          if (!stream) {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
          }
        }
        if (!stream) {
          showToast('🎙️ Permissão de microfone negada ou indisponível.', 'warning');
          return;
        }
        if (state.mediaStream) {
          stream.getAudioTracks().forEach(t => state.mediaStream.addTrack(t));
        } else {
          state.mediaStream = stream;
        }
        state.isMicMuted = false;
        setupAudioMeter(state.mediaStream);
        updatePeerMediaTracks();
        updateMicButtonsUI();
        renderDynamicCams();
        showToast('🎙️ Microfone ativado!', 'info', 2000);
        return;
      } catch (err) {
        console.warn('Falha ao abrir microfone:', err);
        showToast('🎙️ Erro ao acessar microfone.', 'warning');
        return;
      }
    }

    const audioTracks = state.mediaStream ? state.mediaStream.getAudioTracks() : [];
    state.isMicMuted = !state.isMicMuted;
    if (audioTracks.length > 0) {
      audioTracks.forEach(t => t.enabled = !state.isMicMuted);
    }
    updatePeerMediaTracks();
    updateMicButtonsUI();
    renderDynamicCams();
    showToast(state.isMicMuted ? '🔇 Microfone silenciado' : '🎙️ Microfone ativado', 'info', 2000);
  }

  let lastSpokeTimestamp = 0;
  let lastVoiceRelayTimestamp = 0;

  function setupAudioMeter(stream) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (state._voiceProcessor) {
        try { state._voiceProcessor.disconnect(); } catch (_) {}
        state._voiceProcessor = null;
      }
      if (state.audioContext && state.audioContext.state !== 'closed') {
        try { state.audioContext.close(); } catch (_) {}
      }
      state.audioContext = new AudioContext();

      // Desbloqueia contexto de áudio em navegadores modernos
      if (state.audioContext.state === 'suspended') {
        state.audioContext.resume().catch(() => {});
      }
      const resumeAudioOnGesture = () => {
        if (state.audioContext && state.audioContext.state === 'suspended') {
          state.audioContext.resume().catch(() => {});
        }
        if (state.playbackAudioContext && state.playbackAudioContext.state === 'suspended') {
          state.playbackAudioContext.resume().catch(() => {});
        }
      };
      ['click', 'touchstart', 'pointerdown', 'keydown'].forEach(evt => {
        window.addEventListener(evt, resumeAudioOnGesture, { passive: true });
      });

      state.analyser = state.audioContext.createAnalyser();
      const source = state.audioContext.createMediaStreamSource(stream);
      source.connect(state.analyser);
      state.analyser.fftSize = 64;

      // Canal de retransmissão de voz por WebSocket (garante áudio bidirecional 100% mesmo via Cloudflare Tunnel / NAT restrito / Celular)
      if (typeof state.audioContext.createScriptProcessor === 'function') {
        const proc = state.audioContext.createScriptProcessor(2048, 1, 1);
        const silentGain = state.audioContext.createGain();
        silentGain.gain.value = 0;
        source.connect(proc);
        proc.connect(silentGain);
        silentGain.connect(state.audioContext.destination);
        state._voiceProcessor = proc;

        proc.onaudioprocess = (ev) => {
          if (state.isMicMuted || !state.mediaStream || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;

          const input = ev.inputBuffer.getChannelData(0);
          let sumSq = 0;
          for (let i = 0; i < input.length; i++) sumSq += input[i] * input[i];
          const rms = Math.sqrt(sumSq / input.length);
          const now = Date.now();
          if (rms > 0.0008) {
            lastVoiceRelayTimestamp = now;
          }
          // Transmite enquanto houver voz ativa (+850ms hangover para não cortar finais de palavras)
          if (now - lastVoiceRelayTimestamp > 850) return;

          const inRate = state.audioContext.sampleRate || 48000;
          const outRate = 16000;
          const ratio = inRate / outRate;
          const outLen = Math.max(1, Math.floor(input.length / ratio));
          const pcm16 = new Int16Array(outLen);
          for (let i = 0; i < outLen; i++) {
            const idx = Math.min(input.length - 1, Math.floor(i * ratio));
            const s = Math.max(-1, Math.min(1, input[idx]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
          }
          const bytes = new Uint8Array(pcm16.buffer);
          let bin = '';
          for (let i = 0; i < bytes.length; i++) {
            bin += String.fromCharCode(bytes[i]);
          }
          broadcastSocketAction({
            type: 'VOICE_STREAM',
            pcm: btoa(bin),
            sr: outRate,
            t: Date.now()
          });
        };
      }

      const buffer = new Uint8Array(state.analyser.frequencyBinCount);
      const updateMeter = () => {
        if (!state.mediaStream) return;
        state.analyser.getByteFrequencyData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) sum += buffer[i];
        const avg = sum / buffer.length;
        const pct = Math.min(100, Math.round((avg / 128) * 100));
        if (dom.vuMeterFill) dom.vuMeterFill.style.width = `${pct}%`;

        // Detecção de voz ativa altamente sensível com Hangover de 500ms
        const isDetectingVoiceNow = !state.isMicMuted && (pct > 1.5 || avg > 1.8);
        if (isDetectingVoiceNow) {
          lastSpokeTimestamp = Date.now();
        }
        const isNowSpeaking = (Date.now() - lastSpokeTimestamp < 500);

        if (isNowSpeaking !== state.isSpeaking) {
          state.isSpeaking = isNowSpeaking;
          const myId = (state.mode === 'gm') ? 'master' : state.mode;
          const card = document.querySelector(`.meet-player-card[data-player-id="${myId}"]`);
          if (card) {
            card.classList.toggle('speaking', isNowSpeaking);
          }
          const chip = document.querySelector(`.m-cams-chip[data-player-id="${myId}"]`);
          if (chip) {
            chip.classList.toggle('speaking', isNowSpeaking);
          }
          if (state.crisBroadcastChannel) {
            state.crisBroadcastChannel.postMessage({
              type: 'MEET_SPEAKING',
              playerId: myId,
              isSpeaking: isNowSpeaking
            });
          }
        }

        requestAnimationFrame(updateMeter);
      };
      updateMeter();
    } catch (err) {
      console.warn('VU meter indisponível:', err);
    }
  }

  function playIncomingVoiceStream(msg) {
    const senderClientId = msg.sender?.clientId || msg.senderClientId;
    if (!senderClientId || senderClientId === state.myClientId || !msg.pcm) return;

    // 1. Se o WebRTC nativo P2P já estiver conectado e reproduzindo áudio para este peer,
    // descarta o pacote de fallback do WebSocket para evitar eco e garantir latência instantânea (<50ms)
    const pc = state.peerConnections?.get(senderClientId);
    if (pc && pc.connectionState === 'connected' && pc._webrtcAudioReceiving) {
      return;
    }

    // 2. Proteção Anti-Delay: Descarta qualquer pacote com mais de 300ms de atraso na rede
    // Isso impede completamente o acúmulo de filas no TCP e elimina delays de 5-6 segundos!
    if (msg.t && (Date.now() - Number(msg.t) > 300)) {
      return;
    }

    // Respeita conversa privada do Mestre
    if (state.privateAudioTargets) {
      const inPrivate = state.privateAudioTargets.has(state.myClientId) || state.privateAudioTargets.has(state.mode === 'gm' ? 'master' : state.mode);
      const senderAllowed = state.privateAudioTargets.has(senderClientId) || state.privateAudioTargets.has(msg.sender?.isGM ? 'master' : msg.sender?.characterId);
      if (!inPrivate || !senderAllowed) return;
    }

    // Destaca o card de quem está falando na barra de câmeras
    const speakerPlayerId = msg.sender?.isGM ? 'master' : (msg.sender?.characterId || senderClientId);
    const card = document.querySelector(`.meet-player-card[data-player-id="${speakerPlayerId}"]`);
    if (card) {
      card.classList.add('speaking');
      clearTimeout(card._speakTimer);
      card._speakTimer = setTimeout(() => card.classList.remove('speaking'), 600);
    }

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!state.playbackAudioContext || state.playbackAudioContext.state === 'closed') {
        state.playbackAudioContext = new AudioContext();
      }
      const ctx = state.playbackAudioContext;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const bin = atob(msg.pcm);
      const sampleCount = Math.floor(bin.length / 2);
      if (sampleCount === 0) return;

      const sr = Number(msg.sr) || 16000;
      const audioBuf = ctx.createBuffer(1, sampleCount, sr);
      const ch = audioBuf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const b0 = bin.charCodeAt(i * 2);
        const b1 = bin.charCodeAt(i * 2 + 1);
        let s = (b1 << 8) | b0;
        if (s >= 0x8000) s -= 0x10000;
        ch[i] = s / 32768.0;
      }

      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);

      state._peerNextPlayTimes = state._peerNextPlayTimes || new Map();
      const now = ctx.currentTime;
      let nextTime = state._peerNextPlayTimes.get(senderClientId) || 0;
      // Mantém o buffer de jitter ultra-baixo (máx 80ms) para zerar qualquer atraso perceptível
      if (nextTime < now || nextTime > now + 0.08) {
        nextTime = now + 0.01;
      }
      src.start(nextTime);
      state._peerNextPlayTimes.set(senderClientId, nextTime + audioBuf.duration);
    } catch (e) {
      console.warn('Falha ao reproduzir VOICE_STREAM:', e);
    }
  }

  // ----------------------------------------------------
  // POINT 7: GM NOTES PERSISTENCE & LOCALSTORAGE
  // ----------------------------------------------------
  function saveNotes() {
    if (state.mode !== 'gm') return;
    const key = `ordem_vtt_notes_${state.activeCampaignId}`;
    localStorage.setItem(key, dom.notesTextarea.value);
    dom.notesSaveBadge.textContent = '💾 Salvo';
    setTimeout(() => {
      dom.notesSaveBadge.textContent = '💾 Salvo';
    }, 1000);
  }

  function loadSavedNotes() {
    const key = `ordem_vtt_notes_${state.activeCampaignId}`;
    const saved = localStorage.getItem(key);
    dom.notesTextarea.value = saved || '';
  }

  // ----------------------------------------------------
  // MULTI-CAMPAIGN MANAGER (C.R.I.S STYLE) & GAME MODES
  // ----------------------------------------------------
  function updateGameModeVisuals() {
    const badge = document.getElementById('cris-campaign-mode-badge');
    const isHorror = (state.activeGameMode === 'sobrevivendo_ao_horror');
    document.body.classList.toggle('mode-sobrevivendo-horror', isHorror);
    document.body.classList.toggle('mode-ordem-padrao', !isHorror);

    if (badge) {
      badge.textContent = isHorror ? 'SOBREVIVENDO AO HORROR' : 'ORDEM 1.3 // PADRÃO';
      badge.className = `campaign-mode-badge ${isHorror ? 'mode-horror' : 'mode-comum'}`;
    }

    // Isolamento estrito: nunca mistura SAN/PD com PE simultâneo!
    const activeChar = state.activeDossierId && state.data?.characters?.[state.activeDossierId];
    const usePdOnly = Boolean(isHorror && activeChar && activeChar.isPdOn);
    const sanLabel = document.querySelector('.metric-lbl-san, .cris-bar-group:nth-child(2) .cris-bar-title');
    const peGroup = document.querySelector('.cris-bar-group:nth-child(3)');
    if (sanLabel) {
      sanLabel.textContent = usePdOnly ? 'DETERMINAÇÃO (PD)' : 'SANIDADE';
    }
    if (peGroup) {
      peGroup.style.display = usePdOnly ? 'none' : '';
    }

    const horrorWrap = document.getElementById('cris-horror-mechanics-wrap');
    if (horrorWrap) {
      horrorWrap.style.display = isHorror ? 'block' : 'none';
    }

    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'TABLETOP_GAME_MODE',
        gameMode: state.activeGameMode
      });
    }
  }

  function rollDebilitatingInjury(char) {
    if (!char || state.activeGameMode !== 'sobrevivendo_ao_horror') return;
    // Tabela Oficial Sobrevivendo ao Horror v1.3 (p. 105 — Ferimentos Debilitantes 1d6)
    const roll = Math.floor(Math.random() * 6) + 1;
    const nexLevels = Math.max(1, Math.floor((parseInt(char.nex, 10) || 5) / 5));
    const injuries = {
      1: {
        title: "Ferimento em Agilidade (-1d20 AGI)",
        attr: "AGI",
        desc: "Sofre -1d20 em todos os testes baseados em Agilidade até tratamento em interlúdio (Medicina DT 20 + descanso)."
      },
      2: {
        title: "Ferimento em Força (-1d20 FOR)",
        attr: "FOR",
        desc: "Sofre -1d20 em todos os testes baseados em Força até tratamento em interlúdio (Medicina DT 20 + descanso)."
      },
      3: {
        title: "Ferimento em Intelecto (-1d20 INT)",
        attr: "INT",
        desc: "Sofre -1d20 em todos os testes baseados em Intelecto até tratamento em interlúdio (Medicina DT 20 + descanso)."
      },
      4: {
        title: "Ferimento em Presença (-1d20 PRE)",
        attr: "PRE",
        desc: "Sofre -1d20 em todos os testes baseados em Presença até tratamento em interlúdio (Medicina DT 20 + descanso)."
      },
      5: {
        title: `Ferimento em Vigor (-1d20 VIG & -${nexLevels} PV Máx)`,
        attr: "VIG",
        desc: `Sofre -1d20 em testes de Vigor e reduz PV máximos em ${nexLevels} (-1 por 5% NEX/nível) até tratamento em interlúdio.`
      },
      6: {
        title: "Ferimento Superficial (Cicatriz)",
        attr: null,
        desc: "A dor é excruciante, mas nenhum órgão vital foi comprometido. Sem penalidade mecânica."
      }
    };
    const injury = injuries[roll];
    showCrisRollToast({
      author: char.name,
      title: `FERIMENTO DEBILITANTE (SaH p.105): ${injury.title}`,
      dice: [{ value: roll, discarded: false }],
      total: `1d6 = ${roll}`,
      damageRoll: {
        formula: 'Sobrevivendo ao Horror p. 105',
        total: injury.title,
        rolls: [roll]
      },
      critical: (roll === 6),
      isFumble: (roll === 5),
      isCritical: (roll === 6)
    });
    if (injury.attr) {
      if (!char.conditions) char.conditions = [];
      if (!char.conditions.includes(injury.title)) {
        char.conditions.push(injury.title);
      }
      if (roll === 5) {
        char.max_hp = Math.max(1, (char.max_hp || char.maxPv || 10) - nexLevels);
        char.maxPv = char.max_hp;
        char.hp = Math.min(char.hp ?? char.max_hp, char.max_hp);
        char.currentPv = char.hp;
      }
    }
    saveLocalChar(state.activeDossierId, char);
    renderCrisPage1(char);
  }

  function initCampaigns() {
    const defaultCampaigns = [
      { id: 'osnf', name: 'O Segredo na Floresta', game_mode: 'comum' },
      { id: 'desconjuracao', name: 'Desconjuração', game_mode: 'comum' },
      { id: 'calamidade', name: 'Calamidade', game_mode: 'comum' },
      { id: 'quarentena', name: 'Quarentena / Panacea', game_mode: 'sobrevivendo_ao_horror' }
    ];

    const saved = localStorage.getItem('ordem_vtt_campaigns_list');
    const baseList = saved ? JSON.parse(saved) : defaultCampaigns;
    const mergedMap = new Map();
    (state.data?.campaigns || []).forEach(sc => {
      if (sc && sc.id) mergedMap.set(sc.id, Object.assign({}, sc));
    });
    (Array.isArray(baseList) ? baseList : defaultCampaigns).forEach(lc => {
      if (lc && lc.id) {
        mergedMap.set(lc.id, Object.assign({}, lc, mergedMap.get(lc.id) || {}));
      }
    });
    state.campaigns = Array.from(mergedMap.values());

    state.campaigns.forEach(c => {
      if (!c.game_mode) c.game_mode = 'comum';
    });

    if (dom.campaignSelector) {
      dom.campaignSelector.innerHTML = '';
      state.campaigns.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.name} [${c.game_mode === 'sobrevivendo_ao_horror' ? 'Sobrevivência' : 'Comum'}]`;
        if (c.id === state.activeCampaignId) opt.selected = true;
        dom.campaignSelector.appendChild(opt);
      });
    }

    const activeCamp = state.campaigns.find(c => c.id === state.activeCampaignId) || state.campaigns[0];
    state.activeGameMode = activeCamp ? activeCamp.game_mode : 'comum';
    updateGameModeVisuals();

    // Atualiza o Badge de Identificação da Campanha no Top Bar
    const nameEl = document.getElementById('current-campaign-display-name');
    const codeEl = document.getElementById('current-campaign-display-code');
    if (activeCamp) {
      if (nameEl) nameEl.textContent = activeCamp.name || activeCamp.title || state.activeCampaignId;
      if (codeEl) codeEl.textContent = activeCamp.code || 'ORD-772';
    }
  }

  function switchCampaign(campaignId) {
    state.activeCampaignId = campaignId;
    try { localStorage.setItem('tabletop_active_campaign', campaignId); } catch (_) {}
    loadSavedNotes();
    const camp = (state.campaigns || []).find(c => c.id === campaignId) || state.data?.campaigns?.find(c => c.id === campaignId);
    state.activeGameMode = camp?.game_mode || 'comum';
    updateGameModeVisuals();

    const nameEl = document.getElementById('current-campaign-display-name');
    const codeEl = document.getElementById('current-campaign-display-code');
    if (camp) {
      if (nameEl) nameEl.textContent = camp.name || camp.title || campaignId;
      if (codeEl) codeEl.textContent = camp.code || 'ORD-772';
    }
    state.activeScenarioId = camp?.active_scenario_id || (camp?.scenarios && camp.scenarios[0]?.id) || 'mansao_leone_terreo';
    loadActiveScenario(true);
    const modeName = state.activeGameMode === 'sobrevivendo_ao_horror' ? 'Sobrevivendo ao Horror' : 'Modo Comum';
    logDiceMessage(`📂 Campanha alterada para: <strong>${camp ? camp.name : campaignId}</strong> (${modeName})`);
    renderFolderCategory(state.activeDossierCategory || 'player');
    if (dom.modalSpawnToken && dom.modalSpawnToken.classList.contains('active')) {
      renderSpawnTokenGrid();
    }
    if (state.crisBroadcastChannel) {
      state.crisBroadcastChannel.postMessage({
        type: 'CAMPAIGN_CHANGED',
        campaignId: campaignId,
        campaignName: camp ? camp.name : campaignId
      });
    }
    if (state.activeDossierId) {
      renderDossier(state.activeDossierId);
    }
    sendWebSocketJoinRoom();
  }

  function openCampaignsModal() {
    dom.modalCampaigns.classList.add('active');
    renderCampaignsList();
  }

  function renderCampaignsList() {
    dom.campaignsListContainer.innerHTML = '';
    const campaigns = state.campaigns || [];

    campaigns.forEach(c => {
      const row = document.createElement('div');
      row.className = `campaign-item ${c.id === state.activeCampaignId ? 'active' : ''}`;
      row.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 4px; flex: 1;">
          <span><strong>${c.name}</strong></span>
          <div style="display: flex; gap: 6px; align-items: center;">
            <select class="camp-item-mode-select" data-camp-id="${c.id}">
              <option value="comum" ${c.game_mode === 'comum' ? 'selected' : ''}>🛡️ Modo Comum (v1.3)</option>
              <option value="sobrevivendo_ao_horror" ${c.game_mode === 'sobrevivendo_ao_horror' ? 'selected' : ''}>🩸 Sobrevivendo ao Horror</option>
            </select>
          </div>
        </div>
        <div>
          ${c.id !== state.activeCampaignId ? `<button class="campaign-item-act" data-camp-id="${c.id}">Carregar</button>` : `<span style="color:#10b981; font-weight: bold;">(Ativa)</span>`}
        </div>
      `;

      const sel = row.querySelector('.camp-item-mode-select');
      if (sel) {
        sel.addEventListener('change', (e) => {
          c.game_mode = e.target.value;
          localStorage.setItem('ordem_vtt_campaigns_list', JSON.stringify(state.campaigns));
          if (c.id === state.activeCampaignId) {
            state.activeGameMode = c.game_mode;
            updateGameModeVisuals();
            const activeChar = state.data?.characters?.[state.activeDossierId];
            if (activeChar) renderCrisPage1(activeChar);
          }
          initCampaigns();
        });
      }

      const btn = row.querySelector('.campaign-item-act');
      if (btn) {
        btn.addEventListener('click', () => {
          if (dom.campaignSelector) dom.campaignSelector.value = c.id;
          switchCampaign(c.id);
          renderCampaignsList();
        });
      }
      dom.campaignsListContainer.appendChild(row);
    });
  }

  function createNewCampaign() {
    const name = dom.newCampaignName.value.trim();
    if (!name) return;
    const modeSel = document.getElementById('new-campaign-mode');
    const mode = modeSel ? modeSel.value : 'comum';

    const id = 'camp_' + Date.now();
    const newCamp = { id, name, game_mode: mode };
    state.campaigns = state.campaigns || [];
    state.campaigns.push(newCamp);
    localStorage.setItem('ordem_vtt_campaigns_list', JSON.stringify(state.campaigns));

    dom.newCampaignName.value = '';
    initCampaigns();
    if (dom.campaignSelector) dom.campaignSelector.value = id;
    switchCampaign(id);
    renderCampaignsList();
  }

  function exportCurrentCampaign() {
    const payload = {
      campaign_id: state.activeCampaignId,
      campaign_name: dom.campaignSelector?.selectedOptions[0]?.text || state.activeCampaignId,
      notes: dom.notesTextarea.value,
      tokens: state.canvasEngine ? state.canvasEngine.tokens : [],
      characters: state.data.characters
    };

    const str = JSON.stringify(payload, null, 2);
    const blob = new Blob([str], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campanha_${state.activeCampaignId}_ordem.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importCampaignFile(e) {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          if (imported.characters) {
            state.data.characters = { ...state.data.characters, ...imported.characters };
          }
          if (imported.tokens && state.canvasEngine) {
            state.canvasEngine.setTokens(imported.tokens);
          }
          if (imported.notes) {
            dom.notesTextarea.value = imported.notes;
            saveNotes();
          }
          alert('Campanha importada com sucesso!');
          dom.modalCampaigns.classList.remove('active');
          renderDynamicCams();
          renderDossier(state.activeDossierId);
        } catch (err) {
          alert('Arquivo de campanha inválido.');
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  }

  // ----------------------------------------------------
  // ORDEM PARANORMAL DICE ENGINE
  // ----------------------------------------------------
  function openDiceModal() {
    dom.diceModal.classList.add('active');
  }

  function rollOrdemDice(diceCount, bonus, critThreat, testName, isSecret = false) {
    const rolls = [];
    let naturalMax = 0;
    let hasCrit = false;

    for (let i = 0; i < diceCount; i++) {
      const val = Math.floor(Math.random() * 20) + 1;
      rolls.push(val);
      if (val > naturalMax) naturalMax = val;
      if (val >= critThreat) hasCrit = true;
    }

    const total = naturalMax + bonus;

    let critBadge = '';
    if (hasCrit) {
      critBadge = `<span class="crit-badge">💥 AMEAÇA CRÍTICA! (D20 >= ${critThreat})</span>`;
    } else if (naturalMax === 1) {
      critBadge = `<span class="fumble-badge">💀 FALHA GRAVE! (D20 = 1)</span>`;
    }

    const rollsHtml = rolls.map(r => {
      let cls = 'die-pill';
      if (r === naturalMax) cls += ' die-best';
      if (r >= critThreat) cls += ' die-crit';
      return `<span class="${cls}">${r}</span>`;
    }).join(' ');

    const resultHtml = `
      <div class="roll-entry ${isSecret ? 'roll-secret' : ''}">
        <div class="roll-title">${isSecret ? '🔒 ' : ''}${testName} (${diceCount}d20 + ${bonus})</div>
        <div class="roll-dice-pool">${rollsHtml}</div>
        <div class="roll-breakdown">
          <span>Maior Dado: <strong>${naturalMax}</strong></span> + 
          <span>Bônus: <strong>${bonus}</strong></span> = 
          <span class="roll-total">${total}</span>
        </div>
        ${critBadge}
      </div>
    `;

    logDiceMessage(resultHtml);

    // Também registra no Log de Batalha (com flag isSecret se marcado)
    const author = (state.mode === 'gm') ? (isSecret ? 'Mestre (Mundo)' : 'Mestre') : (state.data?.characters?.[state.activeDossierId]?.name || 'Agente');
    const rollData = {
      author,
      title: testName,
      total,
      naturalDie: naturalMax,
      dice: rolls.map(v => ({ value: v, discarded: v !== naturalMax })),
      bonus,
      criticalRange: critThreat,
      isCritical: hasCrit,
      isFumble: (naturalMax === 1),
      isSecret: Boolean(isSecret)
    };
    addBattleLogEntry(author, hasCrit ? 'roll-crit' : 'roll-skill', testName, rollData, '', hasCrit, true, true, isSecret);
  }

  function logDiceMessage(htmlContent) {
    if (!dom.diceResultLog) return;
    const entry = document.createElement('div');
    entry.className = 'dice-log-item';
    entry.innerHTML = htmlContent;
    dom.diceResultLog.prepend(entry);
  }

  // ----------------------------------------------------
  // SCENARIOS FOLDER ENGINE (C.R.I.S SCENARIOS)
  // ----------------------------------------------------
  function syncMapTokensToServer() {
    if (!state.canvasEngine) return;
    broadcastSocketAction({
      type: 'MAP_TOKENS_SYNC',
      scenarioId: state.activeScenarioId,
      tokens: state.canvasEngine.tokens
    });
  }

  function loadActiveScenario(resetPositionsToSpawn = false, targetScenarioId = null, overrideTokens = null, overrideFogState = null) {
    if (!state.data || !state.data.campaigns) return;
    const camp = state.data.campaigns.find(c => c.id === state.activeCampaignId) || state.data.campaigns[0];
    if (!camp || !camp.scenarios || camp.scenarios.length === 0) return;

    const scenId = targetScenarioId || state.activeScenarioId || camp.active_scenario_id || camp.scenarios[0].id;
    const scenario = camp.scenarios.find(s => s.id === scenId) || camp.scenarios[0];
    state.activeScenarioId = scenario.id;
    camp.active_scenario_id = scenario.id;

    let combinedTokens = [];
    if (Array.isArray(overrideTokens) && overrideTokens.length > 0) {
      combinedTokens = JSON.parse(JSON.stringify(overrideTokens));
    } else {
      // 1. Manage Tokens: Teleport players while preserving vitals
      let players = [];
      if (state.canvasEngine && state.canvasEngine.tokens.length > 0) {
        players = state.canvasEngine.tokens.filter(t => t.type === 'player');
      } else if (state.data.tokens) {
        const campPlayers = Array.isArray(camp.players) && camp.players.length > 0 ? new Set(camp.players) : null;
        players = state.data.tokens.filter(t =>
          t.type === 'player' &&
          t.character_id &&
          state.data.characters?.[t.character_id] &&
          (!campPlayers || campPlayers.has(t.character_id))
        );
      }

      // Position players in formation at the scenario's spawn point ONLY if resetPositionsToSpawn is true!
      if (resetPositionsToSpawn) {
        const spawn = scenario.player_spawn || { x: 360, y: 360 };
        const grid = scenario.grid_size || 60;
        players.forEach((p, idx) => {
          p.x = spawn.x + (idx % 4) * grid;
          p.y = spawn.y + Math.floor(idx / 4) * grid;
        });
      }

      // 2. Load scenario monsters and props
      const savedMonsters = state.scenarioStates[scenario.id];
      const scenarioTokens = savedMonsters ? savedMonsters : JSON.parse(JSON.stringify(scenario.tokens || []));

      const seenTokenKeys = new Set();
      players.forEach(p => {
        const key = p.character_id || p.id;
        seenTokenKeys.add(key);
        combinedTokens.push(p);
      });
      scenarioTokens.forEach(st => {
        const key = st.type === 'player' ? (st.character_id || st.id) : (st.id || st.character_id);
        if (!seenTokenKeys.has(key)) {
          seenTokenKeys.add(key);
          combinedTokens.push(st);
        }
      });
    }

    state.canvasEngine.setTokens(combinedTokens);

    // 3. Load map image and grid into canvas engine
    state.canvasEngine.loadMap({
      id: scenario.id,
      title: scenario.title,
      image_url: scenario.map_image,
      width: scenario.width || 1800,
      height: scenario.height || 1200,
      grid_size: scenario.grid_size || 60,
      grid_color: 'rgba(255, 255, 255, 0.12)',
      fog_enabled: scenario.fog_enabled !== false,
      fog_state: overrideFogState || scenario.fog_state || null
    });

    if (overrideFogState) {
      state.canvasEngine.applyFogState(overrideFogState);
    } else if (scenario.fog_state) {
      state.canvasEngine.applyFogState(scenario.fog_state);
    }

    // 4. Update HUD labels
    if (dom.activeScenarioName) dom.activeScenarioName.textContent = scenario.title;
    const scenPillEl = document.getElementById('stitch-map-scenario-text');
    if (scenPillEl) scenPillEl.textContent = `${String(scenario.title || 'CENÁRIO ATIVO').toUpperCase()} • GRID 1.5M`;
    if (dom.scenarioCountBadge) dom.scenarioCountBadge.textContent = camp.scenarios.length;
    if (dom.meetBannerScenarioTitle) dom.meetBannerScenarioTitle.textContent = `Apresentando: ${scenario.title}`;
    if (dom.meetBottomScenarioTitle) dom.meetBottomScenarioTitle.textContent = scenario.title;

    if (state.mode && state.mode !== 'gm') {
      syncPlayerVisionAndToken(state.mode, false);
    }

    if (typeof syncTokenElementalAuras === 'function') {
      syncTokenElementalAuras();
    }

    renderDynamicCams();
  }

  function teleportPlayersToScenario(scenarioId) {
    if (state.mode !== 'gm') {
      alert('🔒 Acesso Restrito: Apenas o Mestre pode transferir a equipe de cenário.');
      return;
    }
    if (!state.data || !state.data.campaigns) return;
    const camp = state.data.campaigns.find(c => c.id === state.activeCampaignId);
    if (!camp) return;

    const targetScenario = camp.scenarios.find(s => s.id === scenarioId);
    if (!targetScenario) return;

    // Save outgoing scenario monsters and props
    const currentScenarioId = state.activeScenarioId;
    if (currentScenarioId && state.canvasEngine) {
      const nonPlayers = state.canvasEngine.tokens.filter(t => t.type !== 'player');
      state.scenarioStates[currentScenarioId] = JSON.parse(JSON.stringify(nonPlayers));
    }

    state.activeScenarioId = scenarioId;
    loadActiveScenario(true, scenarioId);
    dom.modalScenariosDrawer.classList.remove('active');

    focusPlayersOnMap();
    logDiceMessage(`⚡ [Mestre] moveu a equipe para o cenário: <strong>${targetScenario.title}</strong>!`);

    broadcastSocketAction({
      type: 'SCENARIO_CHANGE',
      scenarioId: scenarioId,
      scenarioTitle: targetScenario.title,
      tokens: state.canvasEngine.tokens,
      fogState: {
        allRevealed: Boolean(state.canvasEngine.fogAllRevealed),
        strokes: state.canvasEngine.gmFogStrokes || []
      }
    });
  }

  function arrangePlayersInFormation() {
    if (!state.canvasEngine) return;
    const camp = state.data.campaigns?.find(c => c.id === state.activeCampaignId);
    const scenario = camp?.scenarios.find(s => s.id === state.activeScenarioId);
    const spawn = scenario?.player_spawn || { x: 360, y: 360 };
    const grid = state.canvasEngine.gridSize;

    const players = state.canvasEngine.tokens.filter(t => t.type === 'player');
    players.forEach((p, idx) => {
      p.x = spawn.x + (idx % 4) * grid;
      p.y = spawn.y + Math.floor(idx / 4) * grid;
    });

    state.canvasEngine.render();
    focusPlayersOnMap();
    syncMapTokensToServer();
    logDiceMessage(`👥 Jogadores organizados em formação de entrada no grid.`);
  }

  function focusPlayersOnMap() {
    if (!state.canvasEngine) return;
    const players = state.canvasEngine.tokens.filter(t => t.type === 'player');
    if (players.length === 0) {
      state.canvasEngine.centerView();
      return;
    }

    let avgX = 0, avgY = 0;
    players.forEach(p => { avgX += p.x; avgY += p.y; });
    avgX /= players.length;
    avgY /= players.length;

    const canvasW = dom.canvas.width;
    const canvasH = dom.canvas.height;
    state.canvasEngine.panX = (canvasW / 2) - (avgX * state.canvasEngine.scale);
    state.canvasEngine.panY = (canvasH / 2) - (avgY * state.canvasEngine.scale);
    state.canvasEngine.render();

    if (state.canvasEngine.selectedToken) {
      handleTokenTransform(state.canvasEngine.selectedToken);
    }
  }

  function openScenariosDrawer() {
    dom.modalScenariosDrawer.classList.add('active');
    const camp = state.data?.campaigns?.find(c => c.id === state.activeCampaignId);
    dom.scenariosModalCampName.textContent = camp ? camp.name : 'Campanha';
    renderScenariosCards();
  }

  function renderScenariosCards() {
    if (!dom.scenariosCardsContainer) return;
    dom.scenariosCardsContainer.innerHTML = '';

    const camp = state.data?.campaigns?.find(c => c.id === state.activeCampaignId);
    if (!camp || !camp.scenarios || camp.scenarios.length === 0) {
      dom.scenariosCardsContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: #777; padding: 20px;">Nenhum cenário cadastrado nesta pasta.</div>`;
      return;
    }

    camp.scenarios.forEach((scen, idx) => {
      const isCurrent = (scen.id === state.activeScenarioId);
      const card = document.createElement('div');
      card.className = `scenario-card stitch-scenario-card ${isCurrent ? 'active-scenario' : ''}`;

      const enemyCount = (scen.tokens || []).filter(t => t.type === 'enemy' || t.type === 'boss').length;
      const propCount = (scen.tokens || []).filter(t => t.type === 'prop').length;
      const playerTokens = (scen.tokens || []).filter(t => t.type === 'player');
      const mapCode = `#MAP-${String(idx + 1).padStart(2, '0')}`;
      const gridPx = scen.grid_size || 60;
      const wPx = scen.width || 1800;
      const hPx = scen.height || 1200;

      const presentHtml = playerTokens.length > 0
        ? `<div class="stitch-scen-present-row"><span class="p-lbl">PRESENTES:</span>${playerTokens.slice(0, 5).map(pt => `<span class="p-agent">${(pt.name || 'Agente').split(' ')[0]}</span>`).join('')}</div>`
        : '';

      card.innerHTML = `
        <div class="scenario-thumb-wrap">
          <img class="scenario-thumb-img" src="${scen.map_image}" alt="${scen.title}" onerror="this.src='assets/maps/mansao_leone.webp'">
          <div class="stitch-scen-top-badges">
            ${isCurrent
              ? `<span class="badge-active-scenario"><span class="material-symbols-outlined">star</span> CENÁRIO ATUAL (MESA ATIVA)</span>`
              : `<span class="stitch-scen-avail-badge">DISPONÍVEL</span>`
            }
            ${playerTokens.length > 0 ? `<span class="stitch-scen-count-badge">${playerTokens.length} AGENTES PRESENTES</span>` : ''}
          </div>
        </div>
        <div class="scenario-info-body">
          <div class="stitch-scen-title-row">
            <div class="scenario-title">${scen.title}</div>
            <span class="stitch-scen-map-code">${mapCode}</span>
          </div>
          <div class="stitch-scen-specs">
            ${wPx}x${hPx} px • Grid: ${gridPx}px • ${enemyCount} Ameaças • ${propCount} Objetos
          </div>
          ${presentHtml}
          <div class="stitch-scen-actions-row">
            ${isCurrent ? `
              <button class="btn-teleport-players is-current"><span class="material-symbols-outlined">check_circle</span> EM ANDAMENTO NA MESA</button>
            ` : (state.mode === 'gm') ? `
              <button class="btn-teleport-players" data-scen-id="${scen.id}"><span class="material-symbols-outlined">rocket_launch</span> TELETRANSPORTAR AGENTES</button>
            ` : `
              <span class="stitch-scen-avail-badge">APENAS O MESTRE PODE TRANSFERIR</span>
            `}
          </div>
        </div>
      `;

      const btnTeleport = card.querySelector('.btn-teleport-players:not(.is-current)');
      if (btnTeleport) {
        btnTeleport.addEventListener('click', () => {
          if (state.mode !== 'gm') {
            alert('🔒 Acesso Restrito: Apenas o Mestre pode transferir a equipe de cenário.');
            return;
          }
          teleportPlayersToScenario(scen.id);
        });
      }

      dom.scenariosCardsContainer.appendChild(card);
    });
  }

  function setupScenarioFolderEvents() {
    dom.btnOpenScenariosDrawer.addEventListener('click', () => {
      if (state.mode !== 'gm') {
        alert('🔒 Acesso Restrito: Apenas o Mestre pode abrir a pasta de cenários.');
        return;
      }
      openScenariosDrawer();
    });

    dom.btnCloseScenarios.addEventListener('click', () => {
      dom.modalScenariosDrawer.classList.remove('active');
    });

    dom.btnPlayerFormation.addEventListener('click', () => {
      arrangePlayersInFormation();
    });

    dom.btnOpenCreateScenario.addEventListener('click', () => {
      dom.modalCreateScenario.classList.add('active');
      dom.newScenarioTitle.value = '';
    });

    dom.btnCloseCreateScenario.addEventListener('click', () => {
      dom.modalCreateScenario.classList.remove('active');
    });

    dom.newScenarioMapSelect.addEventListener('change', (e) => {
      if (e.target.value === 'custom_file') {
        dom.newScenarioFileInput.click();
      }
    });

    dom.btnConfirmCreateScenario.addEventListener('click', () => {
      const title = dom.newScenarioTitle.value.trim() || 'Novo Cenário';
      let mapUrl = dom.newScenarioMapSelect.value;
      const grid = parseInt(dom.newScenarioGrid.value, 10) || 60;

      if (mapUrl === 'custom_file' && dom.newScenarioFileInput.files && dom.newScenarioFileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          mapUrl = ev.target.result;
          createScenarioInActiveCamp(title, mapUrl, grid);
        };
        reader.readAsDataURL(dom.newScenarioFileInput.files[0]);
      } else {
        if (mapUrl === 'custom_file') mapUrl = 'assets/maps/mansao_leone.webp';
        createScenarioInActiveCamp(title, mapUrl, grid);
      }
    });
  }

  function createScenarioInActiveCamp(title, mapUrl, grid) {
    const camp = state.data?.campaigns?.find(c => c.id === state.activeCampaignId);
    if (!camp) return;

    const newScenario = {
      id: 'scen_' + Date.now(),
      title: title,
      map_image: mapUrl,
      grid_size: grid,
      width: 1800,
      height: 1200,
      player_spawn: { x: 360, y: 360 },
      fog_enabled: true,
      tokens: []
    };

    camp.scenarios.push(newScenario);
    dom.modalCreateScenario.classList.remove('active');
    renderScenariosCards();
    dom.scenarioCountBadge.textContent = camp.scenarios.length;
    logDiceMessage(`📂 Cenário "<strong>${title}</strong>" criado na pasta da campanha.`);
  }

  // ----------------------------------------------------
  // TOKEN FLOATING ACTION HUD & CONTEXT MENU (C.R.I.S)
  // ----------------------------------------------------
  function syncTokenShapeButtons(token) {
    const curShape = state.canvasEngine ? state.canvasEngine.getTokenShape(token) : 'circle';
    document.querySelectorAll('.tf-shape, .tcm-shape-chip').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-shape') === curShape);
    });
  }

  function updateGlobalTokenShapeButton() {
    const defShape = state.canvasEngine ? state.canvasEngine.defaultTokenShape : 'circle';
    const ico = document.getElementById('ico-global-token-shape');
    const lbl = document.getElementById('lbl-global-token-shape');
    if (ico) ico.textContent = defShape === 'figure' ? 'accessibility_new' : 'account_circle';
    if (lbl) lbl.textContent = defShape === 'figure' ? 'Tokens: Personagem' : 'Tokens: Círculo PFP';
  }

  function modifyTokenShape(token, shape) {
    if (!token || !state.canvasEngine) return;
    const canControl = state.mode === 'gm' || (state.mode && (token.character_id === state.mode || token.id === 'tok_' + state.mode));
    if (!canControl) return;
    token.tokenShape = (shape === 'figure') ? 'figure' : 'circle';
    if (token.character_id && state.data?.characters?.[token.character_id]) {
      state.data.characters[token.character_id].defaultTokenShape = token.tokenShape;
    }
    syncTokenShapeButtons(token);
    state.canvasEngine.requestRender();
    handleTokenTransform(token);
    broadcastSocketAction({
      type: 'TOKEN_UPDATE',
      scenarioId: state.activeScenarioId,
      tokenId: token.id,
      characterId: token.character_id,
      tokenShape: token.tokenShape,
      figureImage: token.figureImage
    });
    syncMapTokensToServer();
  }

  function handleTokenSelected(token) {
    if (token) {
      dom.tokenFloatingHud.style.display = 'flex';
      dom.tfNameTag.textContent = `${token.name} (${token.hp}/${token.max_hp} PV)`;

      // Active size multiplier pill
      const mult = Math.max(1, Math.round((token.size || state.canvasEngine.gridSize) / state.canvasEngine.gridSize));
      document.querySelectorAll('.tf-size').forEach(b => {
        b.classList.toggle('active', parseInt(b.getAttribute('data-size'), 10) === mult);
      });

      syncTokenShapeButtons(token);

      // Visibility button state (Material Symbol)
      dom.tfBtnVisibility.innerHTML = `<span class="material-symbols-outlined">${token.visible_to_players ? 'visibility' : 'visibility_off'}</span>`;

      handleTokenTransform(token);

      if (token.character_id && state.data.characters[token.character_id]) {
        selectDossier(token.character_id);
      }
    } else {
      dom.tokenFloatingHud.style.display = 'none';
      dom.tokenContextMenu.style.display = 'none';
    }
  }

  function handleTokenTransform(token) {
    if (!token || dom.tokenFloatingHud.style.display === 'none') return;
    const screen = state.canvasEngine.worldToScreen(token.x, token.y);
    const visualH = state.canvasEngine.getTokenVisualHeight
      ? state.canvasEngine.getTokenVisualHeight(token)
      : (token.size || state.canvasEngine.gridSize);
    const isFig = state.canvasEngine.getTokenShape && state.canvasEngine.getTokenShape(token) === 'figure';
    const topWorldOffset = isFig ? (visualH - (token.size || state.canvasEngine.gridSize) * 0.25) : (visualH / 2);
    const topPx = topWorldOffset * state.canvasEngine.scale;

    // Mantém o HUD do token dentro da área segura do mapa (sem cobrir a barra inferior nem o pill superior)
    const vp = document.getElementById('viewport-container');
    const vpW = vp ? vp.clientWidth : window.innerWidth;
    const vpH = vp ? vp.clientHeight : window.innerHeight;
    const hudW = dom.tokenFloatingHud.offsetWidth || 260;
    const hudH = dom.tokenFloatingHud.offsetHeight || 86;

    const minX = Math.round(hudW / 2) + 12;
    const maxX = Math.max(minX, vpW - Math.round(hudW / 2) - 12);
    const clampedX = Math.min(maxX, Math.max(minX, screen.x));

    const minTop = 64;
    const maxTop = Math.max(minTop, vpH - hudH - 68);
    const clampedTop = Math.min(maxTop, Math.max(minTop, screen.y - topPx - 12));

    dom.tokenFloatingHud.style.left = `${clampedX}px`;
    dom.tokenFloatingHud.style.top = `${clampedTop}px`;
  }

  function handleTokenContextMenu(token, clientX, clientY) {
    dom.tokenContextMenu.style.left = `${Math.min(window.innerWidth - 240, clientX)}px`;
    dom.tokenContextMenu.style.top = `${Math.min(window.innerHeight - 360, clientY)}px`;
    dom.tokenContextMenu.style.display = 'block';

    dom.tcmHeaderName.textContent = `${token.name} (${token.hp}/${token.max_hp} PV)`;
    dom.tcmVisText.textContent = token.visible_to_players ? 'Ocultar dos Jogadores' : 'Revelar para Jogadores';
    const dpBtn = document.getElementById('tcm-disturbing-presence');
    if (dpBtn) {
      const ch = state.data?.characters?.[token.character_id];
      const hasDp = Boolean(state.mode === 'gm' && ch && window.TabletopTacticsEngine?.parseDisturbingPresence(ch));
      dpBtn.style.display = hasDp ? 'flex' : 'none';
    }
    syncTokenShapeButtons(token);
  }

  function setupTokenHudEvents() {
    // Hide context menu on global click outside
    window.addEventListener('click', (e) => {
      if (!dom.tokenContextMenu.contains(e.target)) {
        dom.tokenContextMenu.style.display = 'none';
      }
    });

    // Floating HUD Quick Vitals
    document.querySelectorAll('.tf-btn[data-delta]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.canvasEngine.selectedToken) return;
        const delta = parseInt(btn.getAttribute('data-delta'), 10);
        modifyTokenVital(state.canvasEngine.selectedToken, delta, true);
      });
    });

    // Floating HUD Sizes (1x, 2x, 3x, 4x)
    document.querySelectorAll('.tf-btn.tf-size').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.canvasEngine.selectedToken) return;
        const size = parseInt(btn.getAttribute('data-size'), 10);
        modifyTokenSize(state.canvasEngine.selectedToken, size);
      });
    });

    // Floating HUD & Context Menu Token Shape ('circle' PFP vs 'figure' Character)
    document.querySelectorAll('.tf-btn.tf-shape, .tcm-shape-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.canvasEngine.selectedToken) return;
        const shape = btn.getAttribute('data-shape');
        modifyTokenShape(state.canvasEngine.selectedToken, shape);
        if (btn.classList.contains('tcm-shape-chip')) {
          dom.tokenContextMenu.style.display = 'none';
        }
      });
    });

    // Global / Default Token Shape Toggle on Map Bottom Bar
    updateGlobalTokenShapeButton();
    const btnGlobalShape = document.getElementById('btn-toggle-all-token-shapes');
    if (btnGlobalShape) {
      btnGlobalShape.addEventListener('click', () => {
        if (!state.canvasEngine) return;
        const nextShape = state.canvasEngine.defaultTokenShape === 'figure' ? 'circle' : 'figure';
        state.canvasEngine.defaultTokenShape = nextShape;
        try { localStorage.setItem('ordo_default_token_shape', nextShape); } catch (_) {}
        if (state.mode === 'gm') {
          (state.canvasEngine.tokens || []).forEach(t => { t.tokenShape = nextShape; });
          syncMapTokensToServer();
        } else if (state.mode) {
          const myTok = (state.canvasEngine.tokens || []).find(t => t.character_id === state.mode || t.id === 'tok_' + state.mode);
          if (myTok) modifyTokenShape(myTok, nextShape);
        }
        updateGlobalTokenShapeButton();
        if (state.canvasEngine.selectedToken) {
          syncTokenShapeButtons(state.canvasEngine.selectedToken);
          handleTokenTransform(state.canvasEngine.selectedToken);
        }
        state.canvasEngine.requestRender();
        showToast(nextShape === 'figure' ? 'Formato dos Tokens: <strong>Formato do Personagem (Silhueta)</strong>' : 'Formato dos Tokens: <strong>Círculo com PFP</strong>', 'info');
      });
    }

    // Upload Custom Character Sprite / Cutout PNG (Optimized <= 512px WebP/PNG)
    const figInput = document.getElementById('token-figure-file-input');
    const btnUploadFig = document.getElementById('tcm-upload-figure');
    if (btnUploadFig && figInput) {
      btnUploadFig.addEventListener('click', (e) => {
        e.stopPropagation();
        dom.tokenContextMenu.style.display = 'none';
        figInput.value = '';
        figInput.click();
      });
      figInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        const tok = state.canvasEngine?.selectedToken;
        if (!file || !tok) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const tempImg = new Image();
          tempImg.onload = () => {
            const maxDim = 512;
            let w = tempImg.naturalWidth || 256;
            let h = tempImg.naturalHeight || 256;
            if (w > maxDim || h > maxDim) {
              const s = maxDim / Math.max(w, h);
              w = Math.round(w * s);
              h = Math.round(h * s);
            }
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            c.getContext('2d').drawImage(tempImg, 0, 0, w, h);
            const optimizedUrl = c.toDataURL('image/webp', 0.88);
            tok.figureImage = optimizedUrl;
            tok.tokenShape = 'figure';
            state.canvasEngine.preloadImageUrl(optimizedUrl);
            modifyTokenShape(tok, 'figure');
            showToast(`Sprite recortado aplicado em <strong>${tok.name}</strong>!`, 'success');
          };
          tempImg.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    // Floating HUD Visibility
    dom.tfBtnVisibility.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine.selectedToken;
      if (!tok) return;
      tok.visible_to_players = !tok.visible_to_players;
      tok.layer = tok.visible_to_players ? 'tokens' : 'gm_hidden';
      dom.tfBtnVisibility.innerHTML = `<span class="material-symbols-outlined">${tok.visible_to_players ? 'visibility' : 'visibility_off'}</span>`;
      state.canvasEngine.render();
      syncMapTokensToServer();
    });

    // Floating HUD Rotate
    dom.tfBtnRotate.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine.selectedToken;
      if (!tok) return;
      tok.rotation = ((tok.rotation || 0) + 45) % 360;
      state.canvasEngine.render();
      syncMapTokensToServer();
    });

    // Floating HUD Duplicate
    dom.tfBtnDuplicate.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.canvasEngine.selectedToken) return;
      duplicateToken(state.canvasEngine.selectedToken);
    });

    // Floating HUD Open Sheet
    dom.tfBtnSheet.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine?.selectedToken;
      if (!tok) return;
      const charId = tok.character_id || (tok.id ? tok.id.replace(/^tok_/, '') : null);
      if (charId) {
        const char = state.data?.characters?.[charId];
        if (char && char.category && state.mode === 'gm' && state.activeDossierCategory !== char.category) {
          renderFolderCategory(char.category);
        } else if (state.mode !== 'gm') {
          renderFolderCategory('player');
        }
        selectDossier(charId);
      }
      dom.tokenFloatingHud.style.display = 'none';
      dom.tokenContextMenu.style.display = 'none';
      if (window.innerWidth <= 960) {
        if (typeof window.setMobileTab === 'function') {
          window.setMobileTab('sheet');
        }
      }
    });

    if (dom.tfNameTag) {
      dom.tfNameTag.style.cursor = 'pointer';
      dom.tfNameTag.title = 'Toque para abrir a ficha';
      dom.tfNameTag.addEventListener('click', (e) => {
        e.stopPropagation();
        dom.tfBtnSheet.click();
      });
    }

    if (dom.tcmHeaderName) {
      dom.tcmHeaderName.style.cursor = 'pointer';
      dom.tcmHeaderName.title = 'Toque para abrir a ficha';
      dom.tcmHeaderName.addEventListener('click', (e) => {
        e.stopPropagation();
        dom.tfBtnSheet.click();
      });
    }

    // Floating HUD Delete
    dom.tfBtnDelete.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine ? state.canvasEngine.selectedToken : null;
      if (!tok) return;
      deleteToken(tok);
    });

    // Context Menu Vitals
    document.querySelectorAll('.tcm-chip[data-delta]').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.canvasEngine.selectedToken) return;
        const delta = parseInt(chip.getAttribute('data-delta'), 10);
        modifyTokenVital(state.canvasEngine.selectedToken, delta, true);
        dom.tokenContextMenu.style.display = 'none';
      });
    });

    // Context Menu Custom Vital
    dom.tcmBtnCustomVital.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine.selectedToken;
      if (!tok) return;
      const res = prompt(`Alterar PV de ${tok.name} (Atual: ${tok.hp}/${tok.max_hp}):`, tok.hp);
      if (res !== null && !isNaN(parseInt(res, 10))) {
        modifyTokenVital(tok, parseInt(res, 10), false);
      }
      dom.tokenContextMenu.style.display = 'none';
    });

    // Context Menu Sizes
    document.querySelectorAll('.tcm-chip[data-size]').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.canvasEngine.selectedToken) return;
        const size = parseInt(chip.getAttribute('data-size'), 10);
        modifyTokenSize(state.canvasEngine.selectedToken, size);
        dom.tokenContextMenu.style.display = 'none';
      });
    });

    // Context Menu Actions
    dom.tcmToggleVis.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.tfBtnVisibility.click();
      dom.tokenContextMenu.style.display = 'none';
    });

    dom.tcmRotate.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.tfBtnRotate.click();
      dom.tokenContextMenu.style.display = 'none';
    });

    dom.tcmDuplicate.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.tfBtnDuplicate.click();
      dom.tokenContextMenu.style.display = 'none';
    });

    dom.tcmOpenSheet.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.tfBtnSheet.click();
      dom.tokenContextMenu.style.display = 'none';
    });

    dom.tcmCenterCam.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine.selectedToken;
      if (tok) {
        const canvasW = dom.canvas.width;
        const canvasH = dom.canvas.height;
        state.canvasEngine.panX = (canvasW / 2) - (tok.x * state.canvasEngine.scale);
        state.canvasEngine.panY = (canvasH / 2) - (tok.y * state.canvasEngine.scale);
        state.canvasEngine.render();
        handleTokenTransform(tok);
      }
      dom.tokenContextMenu.style.display = 'none';
    });

    dom.tcmDelete.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = state.canvasEngine ? state.canvasEngine.selectedToken : null;
      if (tok) deleteToken(tok);
    });
  }

  function deleteToken(tok) {
    if (!tok || !state.canvasEngine) return;
    const tokenId = tok.id;
    const charId = tok.character_id;
    const tokenName = tok.name || 'Token';
    state.canvasEngine.removeToken(tok);
    if (dom.tokenFloatingHud) dom.tokenFloatingHud.style.display = 'none';
    if (dom.tokenContextMenu) dom.tokenContextMenu.style.display = 'none';

    broadcastSocketAction({
      type: 'TOKEN_DELETE',
      scenarioId: state.activeScenarioId,
      tokenId: tokenId,
      characterId: charId
    });
    syncMapTokensToServer();
    showToast(`🗑️ Token "${tokenName}" removido da mesa tática.`, 'info');
  }

  function modifyTokenVital(token, value, isRelative = true) {
    if (isRelative) {
      token.hp = Math.max(-20, Math.min(token.max_hp || 100, token.hp + value));
    } else {
      token.hp = value;
    }

    if (token.character_id && state.data.characters[token.character_id]) {
      const char = state.data.characters[token.character_id];
      char.hp = token.hp;
      if (token.hp <= -10) char.isDead = true;
      else if (token.hp > 0) char.isDead = false;

      if (state.activeDossierId === token.character_id) {
        updateCrisVitalsDisplay(char);
      }
    }

    dom.tfNameTag.textContent = `${token.name} (${token.hp}/${token.max_hp} PV)`;
    dom.tcmHeaderName.textContent = `${token.name} (${token.hp}/${token.max_hp} PV)`;

    renderDynamicCams();
    state.canvasEngine.render();

    broadcastSocketAction({
      type: 'TOKEN_UPDATE',
      scenarioId: state.activeScenarioId,
      tokenId: token.id,
      characterId: token.character_id,
      hp: token.hp,
      san: token.san,
      isDead: token.isDead,
      isInsane: token.isInsane
    });
  }

  function modifyTokenSize(token, multiplier) {
    const grid = state.canvasEngine.gridSize;
    token.size = multiplier * grid;
    const center = state.canvasEngine.getGridCenter(token.x, token.y, token.size);
    token.x = center.x;
    token.y = center.y;

    document.querySelectorAll('.tf-size').forEach(b => {
      b.classList.toggle('active', parseInt(b.getAttribute('data-size'), 10) === multiplier);
    });

    state.canvasEngine.render();
    handleTokenTransform(token);
    syncMapTokensToServer();
  }

  function duplicateToken(token) {
    const grid = state.canvasEngine.gridSize;
    const copy = {
      ...token,
      id: `${token.id}_copy_${Date.now()}`,
      name: `${token.name} (Cópia)`,
      x: token.x + grid,
      y: token.y + grid
    };

    state.canvasEngine.tokens.push(copy);
    state.canvasEngine.selectedToken = copy;
    state.canvasEngine.render();
    handleTokenSelected(copy);
    syncMapTokensToServer();
    logDiceMessage(`📋 Token duplicado: <strong>${copy.name}</strong>`);
  }

  // ----------------------------------------------------
  // EMERGENCY FALLBACK DATA
  // ----------------------------------------------------
  function getFallbackData() {
    return {
      active_map: {
        id: 'chale_carpazinha',
        title: 'Chalé de Carpazinha (Interior)',
        image_url: 'assets/maps/mansao_interior.webp',
        width: 1024,
        height: 1024,
        grid_size: 64,
        grid_color: 'rgba(255, 255, 255, 0.14)',
        fog_enabled: true
      },
      maps: [
        { id: 'chale_carpazinha', title: 'Chalé de Carpazinha (Interior)', file: 'assets/maps/mansao_interior.webp', grid: 64 },
        { id: 'mansao_leone', title: 'Mansão Leone', file: 'assets/maps/mansao_leone.webp', grid: 60 },
        { id: 'floresta_carpazinha', title: 'Floresta de Carpazinha', file: 'assets/maps/floresta_carpazinha.webp', grid: 60 },
        { id: 'laboratorio_panacea', title: 'Laboratório Panacea', file: 'assets/maps/laboratorio_panacea.webp', grid: 60 }
      ],
      tokens: [],
      characters: {}
    };
  }

  // ----------------------------------------------------
  // MULTI-PLAYER WEBSOCKET REALTIME SYNCHRONIZATION
  // ----------------------------------------------------
  function applyServerAssignedPlayerRole(msg) {
    if (!msg || !msg.assignedCharacterId) return;
    const cId = msg.assignedCharacterId;
    const cObj = msg.assignedCharacter;
    state.data.characters = state.data.characters || {};
    if (!state.data.characters[cId]) {
      state.data.characters[cId] = cObj || {
        id: cId,
        name: msg.userName || 'Investigador',
        category: 'player',
        class: 'Especialista',
        origin: 'Investigador',
        nex: '50%',
        hp: 24, max_hp: 24, currentPv: 24, maxPv: 24,
        san: 20, max_san: 20, currentSan: 20, maxSan: 20,
        pe: 6, max_pe: 6, currentPe: 6, maxPe: 6,
        defense: 14,
        attributes: { dex: 2, str: 1, int: 3, pre: 2, con: 2 },
        attributesMap: { AGI: 2, FOR: 1, INT: 3, PRE: 2, VIG: 2 },
        image: 'assets/thumbnails/cesar_oliveira_cohen.webp',
        sheetPictureURL: 'assets/thumbnails/cesar_oliveira_cohen.webp'
      };
    } else if (cObj) {
      Object.assign(state.data.characters[cId], cObj, { category: 'player' });
    }
    state.isAuthorizedGM = false;
    state.mode = cId;
    state.activeDossierId = cId;
    try {
      localStorage.setItem('tabletop_active_role', cId);
      localStorage.setItem('tabletop_active_dossier', cId);
      const u = new URL(window.location.href);
      u.searchParams.set('role', cId);
      window.history.replaceState({}, '', u.toString());
    } catch (_) {}

    if (state.canvasEngine) {
      state.canvasEngine.isGM = false;
      state.canvasEngine.localPlayerId = cId;
      state.canvasEngine.activeLayer = 'tokens';
    }
    syncPlayerVisionAndToken(cId, true);
    updateRoleSwitcherOptions();
    applyModePermissions();
    hidePlayerTargetNotesView();
    renderFolderCategory('player');
    selectDossier(cId);
    renderDossier(cId);
    renderDynamicCams();
    renderPeopleDrawerList();
    updateMobileQuickHeader();
    if (msg.gmDowngraded) {
      showToast(`🎲 <strong>${msg.gmName || 'Outro usuário'}</strong> já é o Mestre desta sala. Você entrou automaticamente como <strong>Jogador (${state.data.characters[cId]?.name || cId})</strong>!`, 'info', 5500);
    }
  }

  function sendWebSocketJoinRoom() {
    if (!state.ws || state.ws.readyState !== WebSocket.OPEN) return;

    const campId = state.activeCampaignId || 'default';
    let deviceUid = '';
    let tabUid = '';
    try {
      deviceUid = localStorage.getItem('ordo_device_uid') || '';
      if (!deviceUid) {
        deviceUid = 'dev_' + Math.random().toString(36).slice(2, 9);
        localStorage.setItem('ordo_device_uid', deviceUid);
      }
      tabUid = sessionStorage.getItem('ordo_tab_uid') || '';
      if (!tabUid) {
        tabUid = 'tab_' + Math.random().toString(36).slice(2, 10);
        sessionStorage.setItem('ordo_tab_uid', tabUid);
      }
    } catch (_) {}

    let baseUserId = deviceUid || 'user_guest';
    let userName = 'Investigador';
    try {
      const profile = JSON.parse(localStorage.getItem('ordo_user_profile') || '{}');
      if (profile.id) baseUserId = profile.id;
      if (profile.codename) userName = profile.codename;
    } catch (_) {}

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('user')) {
      baseUserId = urlParams.get('user');
    }
    if (urlParams.has('name')) {
      userName = urlParams.get('name');
    }

    const userId = tabUid ? `${baseUserId}_${tabUid}` : baseUserId;
    state.myUserId = userId;

    const isGM = (state.mode === 'gm');
    const charId = isGM ? 'master' : (state.mode || state.activeDossierId);

    // Resolve ficha de fallback do dispositivo caso o servidor converta este cliente em Jogador
    let fallbackChar = null;
    try {
      const userChars = JSON.parse(localStorage.getItem('ordo_user_characters') || '[]')
        .filter(c => c && c.id && c.id !== 'agente_celular');
      if (userChars.length > 0) {
        fallbackChar = Object.assign({}, userChars[0], { category: 'player' });
      }
    } catch (_) {}

    // Resolve o objeto completo da ficha do personagem para compartilhamento em rede
    let charObj = null;
    if (!isGM && charId) {
      charObj = state.data?.characters?.[charId] || null;
      if (!charObj) {
        try {
          const userChars = JSON.parse(localStorage.getItem('ordo_user_characters') || '[]');
          charObj = userChars.find(c => c.id === charId) || null;
        } catch (_) {}
      }
      if (!charObj) {
        try {
          const cris = localStorage.getItem(`cris_char_${charId}`);
          if (cris) charObj = JSON.parse(cris);
        } catch (_) {}
      }
      if (charObj) {
        charObj.category = 'player';
        state.data.characters = state.data.characters || {};
        state.data.characters[charId] = charObj;
      }
    }

    const charName = charObj ? charObj.name : (isGM ? `${userName} (Mestre)` : userName);

    state.ws.send(JSON.stringify({
      type: 'JOIN_ROOM',
      campaignId: campId,
      userId: userId,
      baseUserId: baseUserId,
      tabId: tabUid || userId,
      rawUserName: userName,
      userName: charName,
      characterId: charId,
      character: charObj,
      fallbackCharacter: fallbackChar,
      isGM: isGM,
      isCamOn: Boolean(state.isCamActive),
      isMicOn: Boolean(!state.isMicMuted && state.mediaStream && state.mediaStream.getAudioTracks().some(t => t.enabled))
    }));
  }

  // ----------------------------------------------------
  // GESTÃO DE SEGUNDO PLANO, WAKE LOCK E AUTO-RECONEXÃO MOBILE
  // ----------------------------------------------------
  let wsReconnectTimer = null;
  let screenWakeLock = null;
  let isWakeLockEnabled = true;

  function scheduleWebSocketReconnect(delayMs = 3000) {
    if (state.wsStopReconnect) return;
    if (wsReconnectTimer) clearTimeout(wsReconnectTimer);
    wsReconnectTimer = setTimeout(() => {
      wsReconnectTimer = null;
      setupWebSocketSync();
    }, delayMs);
  }

  async function requestScreenWakeLock() {
    if (!isWakeLockEnabled) return;
    if ('wakeLock' in navigator) {
      try {
        if (!screenWakeLock) {
          screenWakeLock = await navigator.wakeLock.request('screen');
          console.log('💡 Wake Lock ativado: tela permanecerá acesa durante a partida.');
          updateWakeLockButtonsUI(true);
          screenWakeLock.addEventListener('release', () => {
            console.log('💡 Wake Lock liberado.');
            screenWakeLock = null;
            if (!isWakeLockEnabled) {
              updateWakeLockButtonsUI(false);
            }
          });
        }
      } catch (err) {
        console.warn('Wake Lock não pôde ser ativado:', err.message);
      }
    }
  }

  async function releaseScreenWakeLock() {
    isWakeLockEnabled = false;
    if (screenWakeLock) {
      try {
        await screenWakeLock.release();
      } catch (_) {}
      screenWakeLock = null;
    }
    updateWakeLockButtonsUI(false);
    showToast('🌙 Modo de tela normal restaurado (a tela pode apagar por inatividade).', 'info');
  }

  async function toggleScreenWakeLock() {
    if (isWakeLockEnabled && screenWakeLock) {
      await releaseScreenWakeLock();
    } else {
      isWakeLockEnabled = true;
      await requestScreenWakeLock();
      showToast('💡 Tela sempre acesa ativada: o celular não dormirá durante a partida.', 'success');
    }
  }

  function updateWakeLockButtonsUI(active) {
    const btnDesk = document.getElementById('btn-toggle-wakelock');
    const btnMob = document.getElementById('m-quick-btn-wakelock');
    if (btnDesk) {
      btnDesk.classList.toggle('active', active);
      btnDesk.textContent = active ? '💡 Tela Acesa' : '🌙 Tela Normal';
    }
    if (btnMob) {
      btnMob.classList.toggle('active', active);
      btnMob.textContent = active ? '💡 Tela' : '🌙 Normal';
    }
  }

  function setupBackgroundAndWakeLockHandlers() {
    // 1. Tenta ativar o Wake Lock logo no início
    requestScreenWakeLock();

    // 2. Interações de toque para desbloquear em navegadores mobile rigorosos
    const onFirstTouch = () => {
      requestScreenWakeLock();
      window.removeEventListener('pointerdown', onFirstTouch);
      window.removeEventListener('touchstart', onFirstTouch);
    };
    window.addEventListener('pointerdown', onFirstTouch, { passive: true });
    window.addEventListener('touchstart', onFirstTouch, { passive: true });

    // 3. Botões da UI
    document.getElementById('btn-toggle-wakelock')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleScreenWakeLock();
    });
    document.getElementById('m-quick-btn-wakelock')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleScreenWakeLock();
    });

    // 4. Monitor de Visibilidade da Aba (Page Visibility API)
    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState === 'visible') {
        console.log('📱 Aba retomada em primeiro plano!');
        
        // Re-ativa Wake Lock se estiver habilitado
        if (isWakeLockEnabled) {
          requestScreenWakeLock();
        }

        // Se o WebSocket caiu enquanto a aba estava em segundo plano, reconecta instantaneamente
        if (!state.ws || state.ws.readyState === WebSocket.CLOSED || state.ws.readyState === WebSocket.CLOSING) {
          console.log('📡 Reconexão relâmpago de WebSocket após retorno de segundo plano...');
          if (wsReconnectTimer) clearTimeout(wsReconnectTimer);
          wsReconnectTimer = null;
          setupWebSocketSync();
        } else if (state.ws.readyState === WebSocket.OPEN) {
          // Requisita estado atualizado de áudio e membros
          broadcastSocketAction({ type: 'REQUEST_AUDIO_STATE' });
        }

        // Destrava áudio caso o navegador móvel tenha suspendido o AudioContext
        if (window.ambientAudio && typeof window.ambientAudio.unlockAudio === 'function') {
          window.ambientAudio.unlockAudio();
        }

        // Redesenha canvas para evitar frames em branco pós-suspensão
        if (state.canvasEngine) {
          state.canvasEngine.render();
        }
      }
    });

    window.addEventListener('focus', () => {
      if (!state.ws || state.ws.readyState === WebSocket.CLOSED || state.ws.readyState === WebSocket.CLOSING) {
        if (wsReconnectTimer) clearTimeout(wsReconnectTimer);
        wsReconnectTimer = null;
        setupWebSocketSync();
      }
    });
  }

  function setupWebSocketSync() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      state.ws = ws;

      ws.onopen = () => {
        if (wsReconnectTimer) {
          clearTimeout(wsReconnectTimer);
          wsReconnectTimer = null;
        }
        console.log('📡 WebSocket conectado à malha da Ordo Realitas!');
        sendWebSocketJoinRoom();
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          handleWebSocketMessage(msg);
        } catch (err) {
          console.warn('Erro ao processar mensagem do WebSocket:', err);
        }
      };

      ws.onclose = () => {
        state.ws = null;
        // Fecha todas as conexões P2P: o novo clientId exigirá renegociação
        if (state.peerConnections) {
          [...state.peerConnections.keys()].forEach(id => cleanupPeer(id));
        }
        state.myClientId = null;
        if (state.wsStopReconnect) {
          console.log('📡 WebSocket encerrado sem reconexão automática.');
          return;
        }
        console.log('📡 WebSocket desconectado. Tentando reconectar em 3s...');
        scheduleWebSocketReconnect(3000);
      };

      ws.onerror = (err) => {
        console.warn('📡 Falha na conexão WebSocket:', err);
      };
    } catch (e) {
      console.warn('WebSocket não disponível neste ambiente:', e);
    }
  }

  async function handleWebSocketMessage(msg) {
    if (!msg || !msg.type) return;

    // 0. Confirmação de Entrada na Sala
    if (msg.type === 'JOINED_SUCCESS') {
      state.myClientId = msg.clientId;
      state.isAuthorizedGM = Boolean(msg.isGM);
      console.log('📡 Entrou na sala com Client ID:', state.myClientId, 'isGM:', state.isAuthorizedGM);

      // Aplica o cenário e tokens persistidos no servidor (evita F5 resetar para mansão leone ou spawn original)
      if (msg.activeScenarioId || msg.scenarioTokens || msg.fogState) {
        loadActiveScenario(false, msg.activeScenarioId || state.activeScenarioId, msg.scenarioTokens, msg.fogState);
      }
      if (msg.membraneState && typeof setMembraneState === 'function') {
        setMembraneState(msg.membraneState, false);
      }

      if (msg.isGM === false) {
        if (msg.assignedCharacterId) {
          applyServerAssignedPlayerRole(msg);
        } else {
          syncPlayerVisionAndToken(state.mode, true);
          applyModePermissions();
          renderPeopleDrawerList();
        }
      } else {
        state.mode = 'gm';
        if (state.canvasEngine) {
          state.canvasEngine.isGM = true;
          state.canvasEngine.localPlayerId = null;
        }
        applyModePermissions();
        renderPeopleDrawerList();
      }
      return;
    }

    // 0.05 Atualização dinâmica de papel (ex.: Host assumiu como Mestre e converteu esta aba para Jogador)
    if (msg.type === 'ROLE_ASSIGNED') {
      state.isAuthorizedGM = Boolean(msg.isGM);
      if (msg.isGM === false && msg.assignedCharacterId) {
        applyServerAssignedPlayerRole(msg);
      }
      return;
    }

    // 0.1 Servidor recusou o papel de Mestre: esta mesa já tem dono.
    if (msg.type === 'GM_ROLE_DENIED') {
      state.wsStopReconnect = true;
      try { state.ws?.close(); } catch (_) {}
      const code = msg.code || state.activeCampaignId || '';
      setTimeout(() => {
        window.location.href = `lobby.html?join=${encodeURIComponent(code)}`;
      }, 2500);
      try {
        showToast(`🎲 Esta mesa já tem Mestre (<strong>${msg.ownerName || 'outro usuário'}</strong>). Escolha um agente para entrar como jogador...`, 'alert');
      } catch (e) { console.warn(e); }
      return;
    }

    // 0.2 Esta aba foi substituída por outra aba/dispositivo do mesmo usuário.
    if (msg.type === 'SESSION_REPLACED') {
      state.wsStopReconnect = true;
      showToast('📡 Você abriu esta mesa em outra aba/dispositivo. Esta aba foi desconectada.', 'alert');
      return;
    }

    // 1. Sincronização Dinâmica de Participantes da Chamada Google Meet & Fichas Compartilhadas
    if (msg.type === 'ROOM_MEMBERS_SYNC') {
      state.activeRoomMembersList = Array.isArray(msg.members) ? msg.members : [];

      if (state.activeRoomMembersList.length > 0) {
        const connectedCharIds = new Set();
        const activeClientIds = new Set();

        state.activeRoomMembersList.forEach(m => {
          activeClientIds.add(m.clientId);
          if (m.isGM) {
            connectedCharIds.add('master');
          } else if (m.characterId && m.characterId !== 'agente_celular') {
            connectedCharIds.add(m.characterId);
            // Salva a ficha recebida do jogador na memória local deste cliente
            state.data.characters = state.data.characters || {};
            if (m.character) {
              m.character.category = 'player';
              state.data.characters[m.characterId] = m.character;
            } else if (!state.data.characters[m.characterId]) {
              state.data.characters[m.characterId] = {
                id: m.characterId,
                name: m.userName || 'Investigador',
                category: 'player',
                class: 'Especialista',
                origin: 'Investigador',
                hp: 20, max_hp: 20, san: 20, max_san: 20, pe: 5, max_pe: 5, defense: 12,
                image: 'assets/thumbnails/elemento_medo.webp'
              };
            }
            // Spawna o token do jogador conectado no canvas se ainda não estiver no mapa
            if (state.canvasEngine && Array.isArray(state.canvasEngine.tokens)) {
              const existingToken = state.canvasEngine.tokens.find(t => t.character_id === m.characterId || t.id === 'tok_' + m.characterId);
              if (!existingToken && m.character) {
                const c = m.character;
                const spawn = state.canvasEngine.playerSpawn || { x: 360, y: 360 };
                const newToken = {
                  id: 'tok_' + m.characterId,
                  character_id: m.characterId,
                  name: c.name,
                  type: 'player',
                  layer: 'tokens',
                  visible_to_players: true,
                  x: spawn.x + (Math.random() * 40 - 20),
                  y: spawn.y + (Math.random() * 40 - 20),
                  size: 64,
                  image: c.image || c.sheetPictureURL || 'assets/thumbnails/elemento_medo.webp',
                  hp: c.hp || c.currentPv || 20,
                  max_hp: c.max_hp || c.maxPv || 20,
                  san: c.san || c.currentSan || 20,
                  max_san: c.max_san || c.maxSan || 20,
                  pe: c.pe || c.currentPe || 5,
                  max_pe: c.max_pe || c.maxPe || 5
                };
                state.canvasEngine.tokens.push(newToken);
                state.canvasEngine.render();
              }
            }
          }

          // WebRTC P2P Mesh: Se este peer é outro participante conectado, negocia conexão de áudio e vídeo
          if (m.clientId !== state.myClientId && state.myClientId) {
            // Regra anti-colisão determinística: o menor clientId sempre inicia a chamada
            const shouldInitiate = (state.myClientId < m.clientId);
            if (shouldInitiate && !state.peerConnections.has(m.clientId)) {
              initiatePeerCall(m.clientId, m.userName);
            }
          }
        });

        // Limpa conexões de peers que saíram da sala
        if (state.peerConnections) {
          state.peerConnections.forEach((_, peerId) => {
            if (!activeClientIds.has(peerId)) {
              cleanupPeer(peerId);
            }
          });
        }

        state.activeCallMembers = connectedCharIds;
        updateRoleSwitcherOptions();
        renderDynamicCams();
        renderPeopleDrawerList();
        updateMobileQuickHeader();
        renderFolderCategory(state.mode === 'gm' ? (state.activeDossierCategory || 'player') : 'player');
      }
      return;
    }

    // 1.9 Canal de Voz em Tempo Real via WebSocket (Fallback Automático para Cloudflare Tunnel / NAT / Firefox)
    if (msg.type === 'VOICE_STREAM') {
      playIncomingVoiceStream(msg);
      return;
    }

    // 2. WebRTC Sinalização Direta (P2P Áudio e Vídeo com suporte a Renegociação SDP)
    if (msg.type === 'WEBRTC_OFFER') {
      const senderClientId = msg.sender?.clientId || msg.senderClientId;
      if (!senderClientId || senderClientId === state.myClientId) return;
      try {
        let pc = state.peerConnections.get(senderClientId);
        if (pc && (pc.connectionState === 'closed' || pc.connectionState === 'failed')) {
          cleanupPeer(senderClientId);
          pc = null;
        }
        if (!pc) {
          pc = getOrCreatePeerConnection(senderClientId, msg.sender?.userName || 'Agente');
        }
        // Tratamento de colisão de ofertas simultâneas (glare)
        if (pc.signalingState !== 'stable') {
          const isPolite = String(state.myClientId || '') > String(senderClientId);
          if (!isPolite) return;
          try {
            await pc.setLocalDescription({ type: 'rollback' });
          } catch (_) {
            cleanupPeer(senderClientId);
            pc = getOrCreatePeerConnection(senderClientId, msg.sender?.userName || 'Agente');
          }
        }
        await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
        pc.getTransceivers().forEach(tr => {
          try { tr.direction = 'sendrecv'; } catch (_) {}
        });
        attachLocalTracksToPeer(pc);
        await flushPendingIce(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        broadcastSocketAction({
          type: 'WEBRTC_ANSWER',
          targetClientId: senderClientId,
          sdp: pc.localDescription
        });
      } catch (err) {
        console.warn('Erro ao processar WEBRTC_OFFER:', err);
      }
      return;
    }

    if (msg.type === 'WEBRTC_ANSWER') {
      const senderClientId = msg.sender?.clientId || msg.senderClientId;
      if (!senderClientId) return;
      const pc = state.peerConnections.get(senderClientId);
      if (pc && pc.signalingState === 'have-local-offer') {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          await flushPendingIce(pc);
        } catch (err) {
          console.warn('Erro ao aplicar WEBRTC_ANSWER:', err);
        }
      }
      return;
    }

    if (msg.type === 'WEBRTC_ICE') {
      const senderClientId = msg.sender?.clientId || msg.senderClientId;
      if (!senderClientId || !msg.candidate) return;
      const pc = state.peerConnections.get(senderClientId);
      if (!pc) return;
      if (!pc.remoteDescription) {
        pc._pendingIce = pc._pendingIce || [];
        pc._pendingIce.push(msg.candidate);
        return;
      }
      try {
        await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
      } catch (err) {
        console.warn('Erro ao adicionar ICE Candidate:', err);
      }
      return;
    }

    // Etapa 7: Sincronização do Estado Dinâmico da Membrana
    if (msg.type === 'MEMBRANE_STATE_UPDATE' && msg.membraneState) {
      if (typeof setMembraneState === 'function') {
        setMembraneState(msg.membraneState, false);
      }
      return;
    }

    // 3. Moderação do Mestre: Mutar Jogador
    if (msg.type === 'GM_MUTE_PLAYER') {
      const isTarget = (msg.targetClientId && msg.targetClientId === state.myClientId) ||
                       (msg.targetCharacterId && (msg.targetCharacterId === state.mode || msg.targetCharacterId === state.activeDossierId)) ||
                       (msg.targetUserId && msg.targetUserId === state.myUserId);

      if (isTarget) {
        // Silencia microfone do jogador forçadamente
        if (state.mediaStream) {
          state.mediaStream.getAudioTracks().forEach(t => { t.enabled = false; });
        }
        state.isMicMuted = true;
        updateMicButtonsUI();
        if (typeof showToastMessage === 'function') {
          showToastMessage('🔇 O Diretor de Campo (Mestre) silenciou o seu microfone.');
        } else if (typeof showToast === 'function') {
          showToast('🔇 O Diretor de Campo (Mestre) silenciou o seu microfone.', 'warning');
        }
        broadcastSocketAction({
          type: 'MEDIA_STATE_UPDATE',
          isCamOn: Boolean(state.isCamActive),
          isMicOn: false
        });
      }
      return;
    }

    // 4. Moderação do Mestre: Conversa Privada / Sussurro Confidencial
    if (msg.type === 'GM_SET_PRIVATE_AUDIO') {
      const enabled = Boolean(msg.enabled || (Array.isArray(msg.allowedCharacterIds) && msg.allowedCharacterIds.length > 0));
      const gmClientId = msg.gmClientId || msg.sender?.clientId;
      const targetClientId = msg.targetClientId;
      const targetCharId = msg.targetCharacterId;

      if (enabled) {
        const allowed = new Set([gmClientId, targetClientId, 'master', targetCharId, ...(msg.allowedCharacterIds || [])].filter(Boolean));
        state.privateAudioTargets = allowed;
        const myRoleId = (state.mode === 'gm') ? 'master' : state.mode;
        const inPrivate = allowed.has(state.myClientId) || allowed.has(myRoleId);

        // Ajusta os elementos de áudio para quem está na conversa e quem está de fora
        state.audioElements.forEach((audioEl, peerClientId) => {
          if (inPrivate) {
            // Só ouve o parceiro da conversa confidencial
            audioEl.muted = !allowed.has(peerClientId);
          } else {
            // Quem está de fora não ouve nem o mestre nem o alvo
            audioEl.muted = allowed.has(peerClientId);
          }
        });

        if (inPrivate) {
          showToast('🔒 Canal Privado com o Mestre ativado. Áudio dos outros agentes atenuado.', 'alert');
        } else {
          showToast('🤫 O Mestre abriu uma conversa confidencial reservada.', 'info');
        }
      } else {
        state.privateAudioTargets = null;
        state.audioElements.forEach(audioEl => {
          audioEl.muted = false;
        });
        showToast('🔓 Conversa privada finalizada. Todos voltam a se ouvir normalmente.', 'success');
      }
      renderPeopleDrawerList();
      return;
    }

    // 5. Movimento de Token Tático no Canvas
    if (msg.type === 'TOKEN_MOVE') {
      if (state.canvasEngine && Array.isArray(state.canvasEngine.tokens)) {
        const tok = state.canvasEngine.tokens.find(t => t.id === msg.tokenId || t.character_id === msg.characterId);
        if (tok) {
          tok.x = msg.x;
          tok.y = msg.y;
          if (tok.type === 'player' && (state.mode === 'gm' || tok.character_id === state.mode || tok.id === 'tok_' + state.mode)) {
            state.canvasEngine.revealFogAt(tok.x, tok.y, (state.canvasEngine.gridSize || 64) * 3.0);
          }
          state.canvasEngine.render();
        }
      }
      return;
    }

    // 6. Atualização de Vitais / Condições / Formato do Token
    if (msg.type === 'TOKEN_UPDATE') {
      if (state.canvasEngine && Array.isArray(state.canvasEngine.tokens)) {
        const tok = state.canvasEngine.tokens.find(t => t.id === msg.tokenId || t.character_id === msg.characterId);
        if (tok) {
          if (msg.hp !== undefined) tok.hp = msg.hp;
          if (msg.san !== undefined) tok.san = msg.san;
          if (msg.isDead !== undefined) tok.isDead = msg.isDead;
          if (msg.isInsane !== undefined) tok.isInsane = msg.isInsane;
          if (msg.tokenShape !== undefined) tok.tokenShape = msg.tokenShape;
          if (msg.figureImage !== undefined) {
            tok.figureImage = msg.figureImage;
            state.canvasEngine.preloadImageUrl(msg.figureImage);
          }
          state.canvasEngine.render();
        }
      }
      if (state.data && state.data.characters && msg.characterId && state.data.characters[msg.characterId]) {
        const ch = state.data.characters[msg.characterId];
        if (msg.hp !== undefined) ch.currentPv = msg.hp;
        if (msg.san !== undefined) ch.currentSan = msg.san;
        if (msg.tokenShape !== undefined) ch.defaultTokenShape = msg.tokenShape;
        if (msg.figureImage !== undefined) ch.figureImage = msg.figureImage;
        if (state.activeDossierId === msg.characterId) {
          renderCrisPage1(ch);
        }
        renderDynamicCams();
        updateMobileQuickHeader();
      }
      return;
    }

    // 6.5 Remoção de Token em tempo real sincronizada
    if (msg.type === 'TOKEN_DELETE') {
      if (state.canvasEngine && Array.isArray(state.canvasEngine.tokens)) {
        const tok = state.canvasEngine.tokens.find(t => t && (t.id === msg.tokenId || (msg.characterId && t.character_id === msg.characterId)));
        if (tok) {
          state.canvasEngine.removeToken(tok);
        }
      }
      return;
    }

    // 7. Troca de Cenário enviada pelo Mestre (Abre Modal Stitch de Teletransporte na Visão do Jogador!)
    if (msg.type === 'SCENARIO_CHANGE') {
      if (msg.scenarioId && state.mode !== 'gm') {
        const oldTitle = document.getElementById('active-scenario-name')?.textContent || state.activeScenarioId || 'Setor Anterior';
        const newTitle = msg.scenarioTitle || msg.scenarioId;
        state.activeScenarioId = msg.scenarioId;
        loadActiveScenario(false, msg.scenarioId, msg.tokens, msg.fogState);

        const tpModal = document.getElementById('modal-player-teleport');
        const oldEl = document.getElementById('tp-old-scenario-title');
        const newEl = document.getElementById('tp-new-scenario-title');
        const btnConfirmTp = document.getElementById('btn-confirm-player-teleport');
        if (oldEl) oldEl.textContent = oldTitle;
        if (newEl) newEl.textContent = newTitle;
        if (tpModal) {
          tpModal.style.display = 'flex';
          tpModal.classList.add('active');
          if (btnConfirmTp && !btnConfirmTp._bound) {
            btnConfirmTp._bound = true;
            btnConfirmTp.addEventListener('click', () => {
              tpModal.classList.remove('active');
              tpModal.style.display = 'none';
            });
          }
        } else {
          showToast(`O Mestre transferiu a equipe para o cenário: <strong>${newTitle}</strong>`, 'info');
        }
      }
      return;
    }

    // 7.1 Sincronização de Tokens no Mapa
    if (msg.type === 'MAP_TOKENS_SYNC') {
      if (Array.isArray(msg.tokens) && state.canvasEngine) {
        state.canvasEngine.setTokens(msg.tokens);
        if (state.mode && state.mode !== 'gm') {
          syncPlayerVisionAndToken(state.mode, false, false);
        }
      }
      return;
    }

    // 7.2 Atualização de Névoa de Guerra (Fog of War)
    if (msg.type === 'FOG_UPDATE') {
      if (state.canvasEngine) {
        if (msg.action === 'clear') {
          state.canvasEngine.applyFogState({ allRevealed: true, strokes: [] });
          showToast('☀️ O Mestre revelou toda a névoa do mapa!', 'info');
        } else if (msg.action === 'hide_all') {
          state.canvasEngine.applyFogState({ allRevealed: false, strokes: [] });
          showToast('🌑 O Mestre cobriu o mapa com névoa.', 'info');
        } else if (msg.action === 'reveal_brush' || msg.action === 'hide_brush') {
          state.canvasEngine.applyFogStroke(msg);
        }
      }
      return;
    }

    // 7.3 Reações de Emojis em tempo real (Google Meet style)
    if (msg.type === 'MEET_REACTION') {
      if (msg.emoji) {
        triggerMeetReaction(msg.emoji, msg.senderId, msg.senderName || msg.sender?.userName);
      }
      return;
    }

    // 7.4 Levantar / Abaixar a Mão
    if (msg.type === 'HAND_RAISE') {
      const senderId = msg.senderId;
      const member = (state.activeRoomMembersList || []).find(m =>
        (senderId === 'master' && m.isGM) || (m.characterId === senderId)
      );
      if (member) {
        member.handRaised = Boolean(msg.handRaised);
      }
      renderDynamicCams();
      return;
    }

    // 8. Registro de Batalha / Rolagens
    if (msg.type === 'BATTLE_LOG_ENTRY') {
      const e = msg.entry || {};
      const isSecret = Boolean(msg.isSecret || e.isSecret);
      // Se for rolagem secreta e este cliente não for Mestre, bloqueia!
      if (isSecret && state.mode !== 'gm') return;

      addBattleLogEntry(
        e.author || 'Investigador',
        e.typeKey || 'roll-attack',
        e.title || 'Ação',
        e.body || e.roll || '',
        e.total || e.result || '',
        Boolean(e.isCrit),
        true,
        false, // NÃO re-transmite o que acabou de receber da rede!
        isSecret,
        e.rollId
      );
      return;
    }

    // 8.1. Revelação de Rolagem Secreta pelo Mestre para a Mesa
    if (msg.type === 'REVEAL_SECRET_ROLL') {
      const e = msg.entry || {};
      addBattleLogEntry(
        e.author || 'Mestre',
        e.typeKey || 'roll-attack',
        (e.title || 'Ação') + ' 👁️ [REVELADO]',
        e.body || '',
        e.total || '',
        Boolean(e.isCrit),
        true,
        false,
        false, // revelado agora é visível a todos
        msg.rollId
      );
      return;
    }

    // 8.5 Sincronização em tempo real de ficha atualizada (Inventário, Enigma de Medo, Ataques, etc.)
    if (msg.type === 'UPDATE_CHARACTER' && msg.charId && msg.character) {
      if (state.data && state.data.characters) {
        if (!state.data.characters[msg.charId]) {
          state.data.characters[msg.charId] = msg.character;
        } else {
          mergeCrisCharacterData(state.data.characters[msg.charId], msg.character);
        }
        const updatedChar = state.data.characters[msg.charId];
        if (state.canvasEngine && Array.isArray(state.canvasEngine.tokens)) {
          const hasEnigma = window.BestiaryEngine ? window.BestiaryEngine.hasActiveEnigmaConfig(updatedChar) : Boolean(updatedChar.enigmaOfFear);
          state.canvasEngine.tokens.forEach(tok => {
            if (tok.character_id === msg.charId) {
              tok.enigmaActive = hasEnigma;
              tok.enigmaSolved = Boolean(updatedChar.enigmaSolved);
            }
          });
          state.canvasEngine.render();
        }
        if (state.activeDossierId === msg.charId) {
          renderDossier(msg.charId);
        }
      }
      return;
    }

    // 9. Modular extensions dispatch hook
    if (Array.isArray(window.TabletopMessageHandlers)) {
      window.TabletopMessageHandlers.forEach(handler => {
        try { handler(msg); } catch (err) { console.warn('Modular handler error:', err); }
      });
    }
  }

  // ----------------------------------------------------
  // EXPERIÊNCIA MOBILE VTT & BOTTOM NAVIGATION
  // ----------------------------------------------------
  function initMobileTabletopExperience() {
    const root = document.querySelector('.tabletop-root');
    const navBtns = document.querySelectorAll('.m-nav-btn');
    if (!root || navBtns.length === 0) return;

    function setMobileTab(tabKey) {
      if (window.innerWidth > 960) {
        root.classList.remove('mobile-view-map', 'mobile-view-sheet', 'mobile-view-cams', 'mobile-view-chat');
        return;
      }
      root.classList.remove('mobile-view-map', 'mobile-view-sheet', 'mobile-view-cams', 'mobile-view-chat');
      root.classList.add(`mobile-view-${tabKey}`);

      navBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabKey);
      });

      if (tabKey === 'map') {
        if (state.canvasEngine) {
          state.canvasEngine.resize();
          state.canvasEngine.render();
        }
        updateMobileCamsStrip();
      } else if (tabKey === 'cams') {
        renderDynamicCams();
      } else if (tabKey === 'sheet') {
        if (dom.sidebarDocs) dom.sidebarDocs.classList.remove('collapsed');
        const isPlayer = (state.mode && state.mode !== 'gm');
        const targetId = state.activeDossierId || (isPlayer ? state.mode : 'arthur_cervero');
        if (isPlayer && targetId !== state.mode) {
          renderFolderCategory('player');
          selectDossier(targetId);
        } else if (isPlayer) {
          state.activeDossierId = state.mode;
          hidePlayerTargetNotesView();
          renderFolderCategory('player');
          selectDossier(state.mode);
          renderDossier(state.mode);
        } else {
          const char = state.data?.characters?.[targetId];
          const cat = char?.category || state.activeDossierCategory || 'player';
          renderFolderCategory(cat);
          selectDossier(targetId);
          renderDossier(targetId);
        }
      }
    }

    window.setMobileTab = setMobileTab;
    state.setMobileTab = setMobileTab;

    navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setMobileTab(btn.dataset.tab);
      });
    });

    // Padrão no mobile: Abre focado no Mapa com o Token do jogador centralizado (estritamente <= 960px)
    if (window.innerWidth <= 960) {
      setMobileTab('map');
    } else {
      root.classList.remove('mobile-view-map', 'mobile-view-sheet', 'mobile-view-cams', 'mobile-view-chat');
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) {
        root.classList.remove('mobile-view-map', 'mobile-view-sheet', 'mobile-view-cams', 'mobile-view-chat');
      } else if (!root.classList.contains('mobile-view-map') && !root.classList.contains('mobile-view-sheet') && !root.classList.contains('mobile-view-cams') && !root.classList.contains('mobile-view-chat')) {
        setMobileTab('map');
      }
    });

    // Botão FAB D20 Rápido (Mobile)
    document.getElementById('m-quick-roll-fab')?.addEventListener('click', () => {
      const roll = Math.floor(Math.random() * 20) + 1;
      const isCrit = (roll === 20);
      const author = state.data?.characters?.[state.activeDossierId]?.name || 'Investigador';
      addBattleLogEntry(author, 'roll-attack', 'Rolagem de D20 (Mobile)', `Rolou 1d20: [${roll}]`, roll, isCrit, true, true);
      showCrisDiceRollToast(author, '1d20 (Rápido)', [roll], roll, false, isCrit, null);
    });

    // Botão FAB Microfone Rápido (Mobile Map)
    document.getElementById('m-quick-mic-fab')?.addEventListener('click', () => {
      toggleMic();
    });

    // Botão FAB Câmera Rápido (Mobile Map)
    document.getElementById('m-quick-cam-fab')?.addEventListener('click', () => {
      toggleCam();
    });

    // Atalhos Rápidos no Cabeçalho Mobile do Mapa (Acesso Direto à Ficha e Câmeras)
    document.getElementById('m-quick-agent-info')?.addEventListener('click', () => {
      setMobileTab('sheet');
    });
    document.getElementById('m-quick-btn-sheet')?.addEventListener('click', () => {
      setMobileTab('sheet');
    });
    document.getElementById('m-quick-btn-cams')?.addEventListener('click', () => {
      setMobileTab('cams');
    });

    // Botões de Voltar ao Mapa (dentro da Ficha e das Câmeras)
    document.getElementById('btn-m-sheet-back-map')?.addEventListener('click', () => {
      setMobileTab('map');
    });
    document.getElementById('btn-m-cams-back-map')?.addEventListener('click', () => {
      setMobileTab('map');
    });

    // Barra de Controles Mobile na Aba Chamada (Google Meet)
    document.getElementById('btn-m-meet-mic')?.addEventListener('click', () => {
      toggleMic();
    });

    document.getElementById('btn-m-meet-cam')?.addEventListener('click', () => {
      toggleCam();
    });

    document.getElementById('btn-m-meet-hand')?.addEventListener('click', () => {
      state.isHandRaised = !state.isHandRaised;
      document.getElementById('btn-m-meet-hand')?.classList.toggle('active', state.isHandRaised);
      if (dom.btnMeetHand) dom.btnMeetHand.classList.toggle('hand-raised', state.isHandRaised);
      renderDynamicCams();
      broadcastSocketAction({
        type: 'HAND_RAISE',
        senderId: (state.mode === 'gm') ? 'master' : state.mode,
        handRaised: state.isHandRaised
      });
    });

    document.querySelectorAll('.btn-m-rx').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const emoji = btn.getAttribute('data-emoji') || '💖';
        const senderId = (state.mode === 'gm') ? 'master' : state.mode;
        const senderName = (state.mode === 'gm') ? 'Mestre' : (state.data?.characters?.[state.mode]?.name || 'Investigador');
        triggerMeetReaction(emoji, senderId, senderName);
        broadcastSocketAction({
          type: 'MEET_REACTION',
          emoji: emoji,
          senderId: senderId,
          senderName: senderName
        });
      });
    });

    document.getElementById('btn-m-meet-people')?.addEventListener('click', () => {
      togglePeopleDrawer();
    });

    // Botão Centralizar no Token (Mobile Header)
    document.getElementById('m-quick-btn-center')?.addEventListener('click', () => {
      if (state.canvasEngine) {
        const charId = state.mode !== 'gm' ? state.mode : state.activeDossierId;
        const myToken = state.canvasEngine.tokens?.find(t => t.character_id === charId || t.id === 'tok_' + charId);
        if (myToken) {
          state.canvasEngine.panX = (state.canvasEngine.width / 2) - myToken.x * state.canvasEngine.scale;
          state.canvasEngine.panY = (state.canvasEngine.height / 2) - myToken.y * state.canvasEngine.scale;
          state.canvasEngine.render();
        } else {
          state.canvasEngine.centerMap();
        }
      }
    });

    updateMobileQuickHeader();
  }

  function updateMobileQuickHeader() {
    const charId = state.mode !== 'gm' ? state.mode : state.activeDossierId;
    const char = state.data?.characters?.[charId];
    const nameEl = document.getElementById('m-quick-agent-name');
    const pvEl = document.getElementById('m-quick-pv');
    const sanEl = document.getElementById('m-quick-san');
    const peEl = document.getElementById('m-quick-pe');

    if (char) {
      if (nameEl) nameEl.textContent = char.name;
      const pv = char.currentPv ?? char.hp ?? 20;
      const maxPv = char.maxPv ?? char.max_hp ?? 20;
      const san = char.currentSan ?? char.san ?? 20;
      const maxSan = char.maxSan ?? char.max_san ?? 20;
      const pe = char.currentPe ?? char.pe ?? 5;
      const maxPe = char.maxPe ?? char.max_pe ?? 5;

      if (pvEl) pvEl.textContent = `${pv}/${maxPv}`;
      if (sanEl) sanEl.textContent = `${san}/${maxSan}`;
      if (peEl) peEl.textContent = `${pe}/${maxPe}`;
    } else if (state.mode === 'gm') {
      if (nameEl) nameEl.textContent = 'Diretor de Campo (Mestre)';
      if (pvEl) pvEl.textContent = '---';
      if (sanEl) sanEl.textContent = '---';
      if (peEl) peEl.textContent = '---';
    }
  }

  function broadcastSocketAction(action) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(action));
    }
  }

  function handleTokenMoved(token) {
    if (!token) return;
    broadcastSocketAction({
      type: 'TOKEN_MOVE',
      scenarioId: state.activeScenarioId,
      tokenId: token.id,
      characterId: token.character_id,
      x: token.x,
      y: token.y
    });
  }

  // ----------------------------------------------------
  // ETAPA 7: MODO COMPANION 4G, TAP-TO-MOVE, MEMBRANA & AURAS
  // ----------------------------------------------------
  function setCompanion4gMode(enabled, switchToSheetOnMobile = true) {
    const on = Boolean(enabled);
    state.companion4gMode = on;
    document.body.classList.toggle('companion-4g-mode', on);
    try { localStorage.setItem('ordo_companion_4g_mode', on ? '1' : '0'); } catch (_) {}

    const btn = document.getElementById('btn-companion-mode');
    if (btn) btn.classList.toggle('active', on);

    if (state.canvasEngine && typeof state.canvasEngine.setCompanion4gMode === 'function') {
      state.canvasEngine.setCompanion4gMode(on);
    }

    // Desliga track de vídeo local para economizar banda 4G (mantém microfone/áudio intactos)
    if (on && state.mediaStream) {
      state.mediaStream.getVideoTracks().forEach(t => { t.enabled = false; });
      state.isCamActive = false;
    }

    if (on && switchToSheetOnMobile && window.innerWidth <= 960 && typeof state.setMobileTab === 'function') {
      state.setMobileTab('sheet');
    }
  }

  function setTapToMoveMode(enabled) {
    const on = Boolean(enabled);
    state.tapToMoveEnabled = on;
    try { localStorage.setItem('ordo_tap_to_move_mode', on ? '1' : '0'); } catch (_) {}

    const btn = document.getElementById('btn-tap-to-move');
    if (btn) btn.classList.toggle('active', on);

    if (state.canvasEngine && typeof state.canvasEngine.setTapToMoveMode === 'function') {
      state.canvasEngine.setTapToMoveMode(on);
    }
  }

  function setMembraneState(membraneKey, broadcast = true) {
    const polish = window.OrdoMobilePolish;
    const key = (polish && polish.MEMBRANE_STATES[membraneKey]) ? membraneKey : 'estavel';
    state.membraneState = key;
    if (state.data) state.data.membrane_state = key;
    try { localStorage.setItem('ordo_membrane_state', key); } catch (_) {}

    const meta = polish ? polish.applyMembraneStateDOM(key) : { label: key, icon: '🌀', desc: '' };

    if (broadcast) {
      broadcastSocketAction({
        type: 'MEMBRANE_STATE_UPDATE',
        membraneState: key
      });
      if (typeof addBattleLogEntry === 'function') {
        addBattleLogEntry(
          'MEMBRANA',
          'system',
          `${meta.icon} Estado da Membrana: ${meta.label}`,
          meta.desc || '',
          null,
          false,
          true,
          false
        );
      }
    }
  }

  function syncTokenElementalAuras() {
    if (!state.canvasEngine || !state.data || !state.data.characters) return;
    let changed = false;
    state.canvasEngine.tokens.forEach(tok => {
      const ch = tok.character_id ? state.data.characters[tok.character_id] : null;
      const affinity = ch?.affinity || ch?.afinidade || tok.affinity || null;
      const sustained = ch?.sustainedElement || tok.sustainedElement || null;
      if (tok.affinity !== affinity) {
        tok.affinity = affinity;
        changed = true;
      }
      if (tok.sustainedElement !== sustained) {
        tok.sustainedElement = sustained;
        changed = true;
      }
    });
    if (changed) state.canvasEngine.requestRender();
  }

  function initEtapa7MobileAndPolish() {
    // 1. Modo Companion 4G
    const btn4g = document.getElementById('btn-companion-mode');
    if (btn4g) {
      btn4g.addEventListener('click', () => {
        const next = !state.companion4gMode;
        setCompanion4gMode(next, true);
        if (typeof showToast === 'function') {
          showToast(
            next
              ? '📶 Modo Companion 4G ativo: texturas do mapa e câmeras de vídeo pausadas.'
              : '🗺️ Modo Completo restaurado: texturas de mapa e câmeras reativadas.',
            'info'
          );
        }
      });
    }
    try {
      const saved4g = localStorage.getItem('ordo_companion_4g_mode') === '1';
      if (saved4g) setCompanion4gMode(true, false);
    } catch (_) {}

    // 2. Tap-to-Move (Movimento por Toque Duplo)
    const btnTap = document.getElementById('btn-tap-to-move');
    if (btnTap) {
      btnTap.addEventListener('click', () => {
        const next = !state.tapToMoveEnabled;
        setTapToMoveMode(next);
        if (typeof showToast === 'function') {
          showToast(
            next
              ? '👆 Movimento por Toque ativo: selecione um token e toque na célula de destino (2x para confirmar).'
              : '✋ Movimento por Toque desativado (arraste livre).',
            'info'
          );
        }
      });
    }
    try {
      const savedTap = localStorage.getItem('ordo_tap_to_move_mode') === '1';
      if (savedTap) setTapToMoveMode(true);
    } catch (_) {}

    // 3. Estado Dinâmico da Membrana
    const memSel = document.getElementById('membrane-state-select');
    if (memSel) {
      memSel.addEventListener('change', () => {
        setMembraneState(memSel.value, true);
      });
    }
    let initialMembrane = state.data?.membrane_state || 'estavel';
    try {
      const savedMem = localStorage.getItem('ordo_membrane_state');
      if (savedMem) initialMembrane = savedMem;
    } catch (_) {}
    setMembraneState(initialMembrane, false);

    // 4. Auras Elementais nos Tokens
    syncTokenElementalAuras();
  }

  // Expose for debugging, C.R.I.S automation, and automated verification
  window.tabletopApp = {
    state,
    dom,
    get canvasEngine() { return state.canvasEngine; },
    changeCharacterVital,
    selectDossier,
    renderDossier,
    renderCrisPage1,
    saveLocalChar,
    broadcastCharUpdate,
    rollDebilitatingInjury,
    switchCampaign,
    showPlayerTargetNotesView,
    hidePlayerTargetNotesView,
    spawnTokenOnActiveScenario,
    renderDynamicCams,
    adjustMeetTileSizes,
    setCallPreset,
    toggleCallMember,
    getActiveCallMembers,
    isHumanPlayerCharacter,
    setCompanion4gMode,
    setTapToMoveMode,
    setMembraneState,
    syncTokenElementalAuras
  };

  window.state = state;
  window.selectDossier = selectDossier;
  window.renderDossier = renderDossier;
  window.renderCrisPage1 = renderCrisPage1;
  window.saveLocalChar = saveLocalChar;
  window.broadcastCharUpdate = broadcastCharUpdate;
  window.rollDebilitatingInjury = rollDebilitatingInjury;
  window.switchCampaign = switchCampaign;
  window.broadcastSocketAction = broadcastSocketAction;

  // Ponte oficial para o módulo ArsenalEngine (Etapa 2)
  window.ArsenalHostBridge = {
    getCharacter() {
      return state.data && state.data.characters ? state.data.characters[state.activeDossierId] : null;
    },
    onCharacterUpdated(char) {
      if (!char) return;
      recalculateCharacterDefenses(char);
      renderCrisPage1(char);
      renderCrisPage4(char);
      renderAttacksList(char);
      saveLocalChar(char.id, char);
      broadcastCharUpdate(char.id, char);
      if (state.canvasEngine) {
        const tok = state.canvasEngine.tokens.find(t => t.character_id === char.id);
        if (tok) tok.defense = char.defense;
        state.canvasEngine.render();
      }
    },
    openManualItemModal() {
      openCrisCreatorModal('item');
    },
    showFeedback(msg) {
      logDiceMessage(`<div class="log-system-note" style="color:#f5c451; font-size:11.5px;">${msg}</div>`);
    }
  };
  window.addBattleLogEntry = addBattleLogEntry;
  window.showToast = showToast;
  window.changeCharacterVital = changeCharacterVital;
  window.handleCastRitual = handleCastRitual;
  window.showCrisRollToast = showCrisRollToast;
  window.handleAfortunadoRerollOne = function (btnEl) {
    if (!btnEl || btnEl.disabled) return;
    const sides = Math.max(2, parseInt(btnEl.getAttribute('data-sides'), 10) || 6);
    const origTotal = parseInt(btnEl.getAttribute('data-orig-total'), 10) || 0;
    const newVal = Math.floor(Math.random() * sides) + 1;
    const delta = newVal - 1;
    const nextTotal = origTotal + delta;
    btnEl.disabled = true;
    btnEl.textContent = `✦ Afortunado (1d${sides}): 1 → ${newVal} (Novo Total: ${nextTotal} DANO)`;
    const card = btnEl.closest('.damage-sub');
    const finalEl = card?.querySelector('.blog-final-dmg');
    if (finalEl) finalEl.textContent = `${nextTotal} DANO`;
    const onePill = card?.querySelector('.blog-die.dmg.is-one');
    if (onePill) {
      onePill.classList.remove('is-one');
      onePill.classList.add('is-rerolled');
      onePill.innerHTML = `${newVal}<small>d${sides}</small>`;
    }
    showToast(`✦ Afortunado re-rolou 1d${sides}: 1 → <strong>${newVal}</strong> (+${delta} dano • Novo total: <strong>${nextTotal}</strong>)!`, 'success');
  };
  window.rollAttackAction = rollAttackAction;
  window.isGM = () => Boolean(state.isAuthorizedGM && state.mode === 'gm');
  window.refreshActiveDossierConditions = function (charId) {
    if (!state.data || !state.data.characters) return;
    const targetId = charId || state.activeDossierId;
    const ch = state.data.characters[targetId];
    if (!ch) return;
    recalculateCharacterDefenses(ch);
    if (state.activeDossierId === targetId) {
      renderCrisPage1(ch);
      renderSkillsRows(ch);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
