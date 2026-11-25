/**
 * Ordem Paranormal - Investigation Corkboard Application Controller
 * Handles data loading with fallbacks, UI events, search & filters, 
 * Dossier drawer interactions, audio feedback, and layout organizing.
 */

// Embedded fallback canon graph in case local fetch is restricted
const FALLBACK_CANON_GRAPH = {
  version: "1.0.0",
  nodes: [
    {
      id: "arthur_cervero",
      label: "Arthur Cervero",
      aliases: ["Agente Cervero"],
      category: "Personagem",
      season: "OSNF",
      status: "Canônico",
      image: "/assets/thumbnails/arthur_cervero.webp",
      summary: "Músico e agente veterano da Ordo Realitas. Sobrevivente do massacre de Santo Berço e participante ativo das operações em Carpazinha e São Paulo. Carrega a maldição e a memória dos companheiros caídos.",
      threat_level: "Agente Veterano (Elite)",
      source_url: "https://ordemparanormal.fandom.com/wiki/Arthur_Cervero",
      x: -280,
      y: -120
    },
    {
      id: "thiago_fritz",
      label: "Thiago Fritz",
      aliases: ["Investigador Fritz"],
      category: "Personagem",
      season: "AOP",
      status: "Canônico",
      image: "/assets/thumbnails/thiago_fritz.webp",
      summary: "Policial civil e investigador de elite da Ordem. Mentor de Arthur, Joui e Cesar. Deu sua vida no confronto contra o Parasita de Dimensões para garantir que a equipe escapasse viva do casarão.",
      threat_level: "Agente Veterano (Morto)",
      source_url: "https://ordemparanormal.fandom.com/wiki/Thiago_Fritz",
      x: -500,
      y: -300
    },
    {
      id: "joui_jouki",
      label: "Joui Jouki",
      aliases: ["O Mascarado", "Joe"],
      category: "Personagem",
      season: "OSNF",
      status: "Canônico",
      image: "https://static.wikia.nocookie.net/ordemparanormal/images/3/36/Joui_Jouki_Calamidade.png",
      summary: "Atleta olímpico de ginástica artística recrutado após a tragédia de sua família no Japão. Em Calamidade, sacrificou sua identidade ao vestir a Máscara do Desespero e se tornou o Algoz das Sombras para proteger seus amigos.",
      threat_level: "Agente de Elite / Marcado",
      source_url: "https://ordemparanormal.fandom.com/wiki/Joui_Jouki",
      x: -150,
      y: -280
    },
    {
      id: "cesar_cohen",
      label: "Cesar Cohen",
      aliases: ["Kaiser"],
      category: "Personagem",
      season: "OSNF",
      status: "Canônico",
      image: "/assets/thumbnails/cesar_cohen.webp",
      summary: "Hacker autodidata e perito de tecnologia da equipe de Carpazinha. Desenvolveu rituais e sistemas de decifração essenciais contra as seitas. Tombou em Desconjuração na batalha contra a Magistrada.",
      threat_level: "Especialista em Ocultismo",
      source_url: "https://ordemparanormal.fandom.com/wiki/Cesar_Cohen",
      x: -350,
      y: 60
    },
    {
      id: "elizabeth_webber",
      label: "Elizabeth Webber",
      aliases: ["Liz"],
      category: "Personagem",
      season: "AOP",
      status: "Canônico",
      image: "/assets/thumbnails/elizabeth_webber.webp",
      summary: "Cientista forense brilhante que liderou as investigações analíticas da Ordem em seus primórdios. Foi executada brutalmente por Santo Berço nas minas de Carpazinha.",
      threat_level: "Cientista Forense (Morta)",
      source_url: "https://ordemparanormal.fandom.com/wiki/Elizabeth_Webber",
      x: -640,
      y: -140
    },
    {
      id: "senhor_verissimo",
      label: "Senhor Veríssimo",
      aliases: ["Líder da Ordo Realitas"],
      category: "Personagem",
      season: "AOP",
      status: "Canônico",
      image: "/assets/thumbnails/senhor_verissimo.webp",
      summary: "O enigmático e inflexível líder da Ordo Realitas. Dedicou toda a sua vida a manter a Membrana intacta e combater as ameaças paranormais que tentam invadir a realidade.",
      threat_level: "Comando Supremo",
      source_url: "https://ordemparanormal.fandom.com/wiki/Senhor_Ver%C3%ADssimo",
      x: 0,
      y: -460
    },
    {
      id: "dante",
      label: "Dante",
      aliases: ["Ocultista Dante"],
      category: "Personagem",
      season: "Desconjuração",
      status: "Canônico",
      image: "/assets/thumbnails/dante.webp",
      summary: "Ocultista profundo com laços no cemitério e comunhão direta com os mortos. Portador de rituais proibidos de Conhecimento e Morte. Peça central na deciphering da Calamidade.",
      threat_level: "Ocultista Mestre",
      source_url: "https://ordemparanormal.fandom.com/wiki/Dante",
      x: 180,
      y: -160
    },
    {
      id: "carina_leone",
      label: "Carina Leone",
      aliases: ["Carina"],
      category: "Personagem",
      season: "Desconjuração",
      status: "Canônico",
      image: "/assets/thumbnails/carina_leone.webp",
      summary: "Membro da família mafiosa Leone e atiradora implacável. Uniu forças à Ordem após testemunhar horrores sobrenaturais e jurou vingança contra os cultistas que dizimaram sua família.",
      threat_level: "Atiradora de Elite",
      source_url: "https://ordemparanormal.fandom.com/wiki/Carina_Leone",
      x: 380,
      y: -220
    },
    {
      id: "rubens_naluti",
      label: "Rubens Naluti",
      aliases: ["Doutor Rubens"],
      category: "Personagem",
      season: "Desconjuração",
      status: "Canônico",
      image: "/assets/thumbnails/rubens_naluti.webp",
      summary: "Médico e pesquisador de campo dedicado a curar os ferimentos do corpo e da mente provocados pela exposição ao Outro Lado. Possui ligação profunda com rituais de Sangue para sobrevivência.",
      threat_level: "Médico de Campo",
      source_url: "https://ordemparanormal.fandom.com/wiki/Rubens_Naluti",
      x: 340,
      y: -50
    },
    {
      id: "kian",
      label: "Kian",
      aliases: ["O Primeiro Ocultista", "Kian Sabe"],
      category: "Personagem",
      season: "Desconjuração",
      status: "Canônico",
      image: "https://static.wikia.nocookie.net/ordemparanormal/images/7/7b/Kian_Verdadeiro.png",
      summary: "Entidade milenar e primeiro homem a transcender ao Outro Lado. Busca a Desconjuração: aniquilar todo o paranormal e todas as pessoas marcadas para 'curar' a realidade, mesmo que isso custe milhões de vidas.",
      threat_level: "Nível Apocalíptico",
      source_url: "https://ordemparanormal.fandom.com/wiki/Kian",
      x: 260,
      y: 250
    },
    {
      id: "gal_salathiel",
      label: "Gal Salathiel",
      aliases: ["O Ceifador"],
      category: "Personagem",
      season: "Desconjuração",
      status: "Canônico",
      image: "/assets/thumbnails/gal_salathiel.webp",
      summary: "Ocultista fanático e líder dos Escriptas, servo devoto de Kian. Assassino frio que empunha rituais de Sangue e Morte com extrema ferocidade.",
      threat_level: "Comandante Escripta",
      source_url: "https://ordemparanormal.fandom.com/wiki/Gal_Salathiel",
      x: 480,
      y: 180
    },
    {
      id: "reliquia_morte",
      label: "Deus da Morte",
      aliases: ["Relíquia de Morte", "O Lodo Negro"],
      category: "Relíquia",
      season: "OSNF",
      status: "Canônico",
      image: "https://static.wikia.nocookie.net/ordemparanormal/images/2/29/Deus_da_Morte.png",
      summary: "Uma das quatro Relíquias do Outro Lado. O ápice do elemento Morte, capaz de dobrar o tempo, drenar a entropia da vida e congelar a existência em lodo eterno. Foi adorado como deus em Santo Berço.",
      threat_level: "Relíquia Suprema (VD 400)",
      source_url: "https://ordemparanormal.fandom.com/wiki/Deus_da_Morte",
      x: -480,
      y: 280
    },
    {
      id: "reliquia_sangue",
      label: "O Diabo",
      aliases: ["Relíquia de Sangue", "O Trono"],
      category: "Relíquia",
      season: "Calamidade",
      status: "Canônico",
      image: "https://static.wikia.nocookie.net/ordemparanormal/images/5/5f/O_Diabo.png",
      summary: "A personificação viva do Sangue: dor, ódio, fúria e sentimento exacerbado. Reside em seu palácio no Outro Lado e pactua com mortais em troca de sua carne e lealdade brutal.",
      threat_level: "Relíquia Suprema (VD 400)",
      source_url: "https://ordemparanormal.fandom.com/wiki/O_Diabo",
      x: -100,
      y: 420
    },
    {
      id: "reliquia_conhecimento",
      label: "A Magistrada",
      aliases: ["Relíquia de Conhecimento", "Máscara do Desespero"],
      category: "Relíquia",
      season: "Desconjuração",
      status: "Canônico",
      image: "https://static.wikia.nocookie.net/ordemparanormal/images/9/91/A_Magistrada.png",
      summary: "A encarnação do Conhecimento e da Ordem Cósmica. Busca o equilíbrio rígido entre as regras do Outro Lado e a Realidade. Aquele que a veste renuncia à própria individualidade para ser o juiz imparcial.",
      threat_level: "Relíquia Suprema (VD 400)",
      source_url: "https://ordemparanormal.fandom.com/wiki/A_Magistrada",
      x: 60,
      y: 120
    },
    {
      id: "reliquia_energia",
      label: "O Anfitrião",
      aliases: ["Relíquia de Energia", "O Caos"],
      category: "Relíquia",
      season: "Calamidade",
      status: "Canônico",
      image: "https://static.wikia.nocookie.net/ordemparanormal/images/d/da/O_Anfitri%C3%A3o.png",
      summary: "A personificação da Energia e da imprevisibilidade total. Trata o mundo como um jogo sádico de apostas, luzes estroboscópicas e entropia acelerada.",
      threat_level: "Relíquia Suprema (VD 400)",
      source_url: "https://ordemparanormal.fandom.com/wiki/O_Anfitri%C3%A3o",
      x: -260,
      y: 380
    },
    {
      id: "degolado",
      label: "O Degolado",
      aliases: ["A Criatura de Carpazinha"],
      category: "Criatura",
      season: "OSNF",
      status: "Canônico",
      image: "/assets/thumbnails/degolado.webp",
      summary: "Monstruosidade invocada através dos experimentos sangrentos na floresta de Carpazinha. Teve sua cabeça ceifada e seus brados ecoam atraindo agentes desprevenidos para o abraço da Morte.",
      threat_level: "Criatura Perigosa (VD 240)",
      source_url: "https://ordemparanormal.fandom.com/wiki/O_Degolado",
      x: -680,
      y: 80
    },
    {
      id: "santo_berco",
      label: "Santo Berço",
      aliases: ["A Cidade sem Pecado"],
      category: "Local",
      season: "OSNF",
      status: "Canônico",
      image: "/assets/thumbnails/santo_berco.webp",
      summary: "Vila subterrânea oculta no interior de Carpazinha que vivia sob um ciclo temporal hipnótico alimentado pela Relíquia de Morte. Seus habitantes acreditavam estar no paraíso eterno.",
      threat_level: "Zona de Alta Distorção",
      source_url: "https://ordemparanormal.fandom.com/wiki/Santo_Ber%C3%A7o",
      x: -650,
      y: -340
    },
    {
      id: "ordem_realitas",
      label: "Ordo Realitas",
      aliases: ["A Ordem"],
      category: "Organização",
      season: "AOP",
      status: "Canônico",
      image: "/assets/thumbnails/ordem_realitas.webp",
      summary: "Organização secreta internacional fundada com o objetivo único de proteger a humanidade, conter as manifestações do Outro Lado e restabelecer a Membrana.",
      threat_level: "Bastião da Realidade",
      source_url: "https://ordemparanormal.fandom.com/wiki/Ordo_Realitas",
      x: -180,
      y: -460
    },
    {
      id: "escriptas",
      label: "Os Escriptas",
      aliases: ["Culto de Kian"],
      category: "Organização",
      season: "Desconjuração",
      status: "Canônico",
      image: "/assets/thumbnails/escriptas.webp",
      summary: "Facção fanática liderada por Gal Salathiel sob as ordens de Kian. Operavam infiltrados no orfanato e nos túneis de São Paulo gravando símbolos de desconjuração em carne humana.",
      threat_level: "Culto Hostil",
      source_url: "https://ordemparanormal.fandom.com/wiki/Escriptas",
      x: 500,
      y: 360
    },
    {
      id: "teoria_marca_kian",
      label: "Origem da Marca de Kian",
      aliases: ["A Tatuagem Primordial"],
      category: "Documento",
      season: "Calamidade",
      status: "Teoria",
      image: "/assets/thumbnails/teoria_marca_kian.webp",
      summary: "Teoria investigativa de que Kian não nasceu com a marca, mas sim dividiu sua alma em quatro fragmentos correspondentes aos quatro elementos do Outro Lado antes da civilização suméria.",
      threat_level: "Classificado: Hipótese",
      source_url: "https://ordemparanormal.fandom.com",
      x: 420,
      y: 480
    },
    {
      id: "ponta_solta_tenebre",
      label: "O Destino de Tenebris",
      aliases: ["A Cidade Esquecida"],
      category: "Local",
      season: "Calamidade",
      status: "Ponta Solta",
      image: "/assets/thumbnails/ponta_solta_tenebre.webp",
      summary: "O labirinto dimensional onde o Coliseu foi erguido. Permanece instável após a batalha de Calamidade Parte 1. Não se sabe quem atualmente governa seus portais.",
      threat_level: "Incógnita Dimensional",
      source_url: "https://ordemparanormal.fandom.com",
      x: 120,
      y: 420
    },
    {
      id: "ponta_solta_henri",
      label: "Paradeiro do Henri",
      aliases: ["O Menino da Máscara"],
      category: "Personagem",
      season: "Desconjuração",
      status: "Ponta Solta",
      image: "/assets/thumbnails/ponta_solta_henri.webp",
      summary: "Resgatado das correntes da seita e protegido por Joui. Desapareceu misteriosamente durante a confusão do orfanato. Não se sabe se foi capturado ou se vive escondido.",
      threat_level: "Desconhecido / Em Fuga",
      source_url: "https://ordemparanormal.fandom.com",
      x: -50,
      y: -120
    },
    {
      id: "cris_santos",
      label: "Cristopher Cohen",
      aliases: ["Cris Santos"],
      category: "Personagem",
      season: "AOP",
      status: "Canônico",
      image: "/assets/thumbnails/cris_santos.webp",
      summary: "Pai devoto, agente da primeira geração da Ordem e amigo íntimo de Thiago Fritz. Sacrificou sua sanidade e vida na escola abandonada para conter a aberração de Sangue.",
      threat_level: "Agente Pioneiro (Morto)",
      source_url: "https://ordemparanormal.fandom.com/wiki/Cristopher_Santos",
      x: -460,
      y: -460
    },
    {
      id: "milo_montgomery",
      label: "Milo Montgomery",
      aliases: ["Agente Milo"],
      category: "Personagem",
      season: "Quarentena",
      status: "Extra-Sessão",
      image: "/assets/thumbnails/milo_montgomery.webp",
      summary: "Investigador destacado para a contenção do complexo de biotecnologia Panacea. Sobreviveu a contaminações celulares extremas causadas por esporos paranormais.",
      threat_level: "Agente Especial",
      source_url: "https://ordemparanormal.fandom.com/wiki/Quarentena",
      x: 600,
      y: -200
    }
  ],
  links: [
    { source: "thiago_fritz", target: "ordem_realitas", relation: "Veterano juramentado", type: "alianca" },
    { source: "senhor_verissimo", target: "ordem_realitas", relation: "Líder supremo", type: "alianca" },
    { source: "elizabeth_webber", target: "thiago_fritz", relation: "Parceiros de investigação", type: "alianca" },
    { source: "cris_santos", target: "thiago_fritz", relation: "Irmãos de armas", type: "alianca" },
    { source: "arthur_cervero", target: "thiago_fritz", relation: "Discípulo e protegido", type: "alianca" },
    { source: "joui_jouki", target: "arthur_cervero", relation: "Irmãos de equipe (Equipe E)", type: "alianca" },
    { source: "cesar_cohen", target: "arthur_cervero", relation: "Companheiro inseparável", type: "alianca" },
    { source: "thiago_fritz", target: "santo_berco", relation: "Investigou o casarão", type: "teoria" },
    { source: "santo_berco", target: "reliquia_morte", relation: "Alimentado pelo Deus da Morte", type: "paranormal" },
    { source: "degolado", target: "santo_berco", relation: "Guardião maldito", type: "conflito" },
    { source: "degolado", target: "elizabeth_webber", relation: "Executou na floresta", type: "conflito" },
    { source: "joui_jouki", target: "reliquia_conhecimento", relation: "Vestiu a Máscara do Desespero", type: "paranormal" },
    { source: "joui_jouki", target: "ponta_solta_henri", relation: "Protegeu e salvou da seita", type: "alianca" },
    { source: "kian", target: "escriptas", relation: "Mestre reverenciado", type: "paranormal" },
    { source: "gal_salathiel", target: "kian", relation: "Braço direito fanático", type: "alianca" },
    { source: "gal_salathiel", target: "cesar_cohen", relation: "Confronto mortal", type: "conflito" },
    { source: "dante", target: "kian", relation: "Estudou os enigmas milenares", type: "teoria" },
    { source: "dante", target: "carina_leone", relation: "Companheiros em Calamidade", type: "alianca" },
    { source: "carina_leone", target: "rubens_naluti", relation: "Pacto de sobrevivência", type: "alianca" },
    { source: "reliquia_sangue", target: "kian", relation: "Pacto milenar de poder", type: "conflito" },
    { source: "reliquia_energia", target: "reliquia_conhecimento", relation: "Oposição cósmica (Caos vs Regras)", type: "conflito" },
    { source: "reliquia_morte", target: "reliquia_sangue", relation: "Oposição de elementos", type: "conflito" },
    { source: "teoria_marca_kian", target: "kian", relation: "Hipótese de fragmentação de alma", type: "teoria" },
    { source: "ponta_solta_tenebre", target: "reliquia_energia", relation: "Anfitrião distorceu seus limites", type: "ponta_solta" },
    { source: "milo_montgomery", target: "ordem_realitas", relation: "Operação Quarentena", type: "alianca" }
  ]
};

// Web Audio API Synthesizer for Detective Sound Effects
class AudioEffects {
  constructor() {
    this.enabled = false;
    this.audioCtx = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
    }
    return this.enabled;
  }

  playPinSound() {
    if (!this.enabled || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.09);
    } catch (e) {}
  }

  playDrawerSound() {
    if (!this.enabled || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.audioCtx.currentTime + 0.22);

      gain.gain.setValueAtTime(0.18, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.23);
    } catch (e) {}
  }
}

// Application Main Controller
class InvestigationApp {
  constructor() {
    this.canvasElement = document.getElementById('corkboard-canvas');
    this.canvasEngine = new InvestigationCanvas(this.canvasElement);
    this.audio = new AudioEffects();
    
    // UI Elements
    this.searchInput = document.getElementById('search-input');
    this.seasonFilter = document.getElementById('season-filter');
    this.statusFilter = document.getElementById('status-filter');
    this.categoryFilter = document.getElementById('category-filter');
    this.btnOrganize = document.getElementById('btn-organize');
    this.btnResetLayout = document.getElementById('btn-reset-layout');
    this.btnResetView = document.getElementById('btn-reset-view');
    this.btnSoundToggle = document.getElementById('btn-sound-toggle');
    this.soundIcon = document.getElementById('sound-icon');
    
    // Telemetry Elements
    this.nodeCountEl = document.getElementById('node-count');
    this.linkCountEl = document.getElementById('link-count');
    this.fpsIndicatorEl = document.getElementById('fps-indicator');
    this.statusBanner = document.getElementById('status-banner');
    this.tooltipEl = document.getElementById('canvas-tooltip');
    
    // Navigation Cluster
    this.btnZoomIn = document.getElementById('btn-zoom-in');
    this.btnZoomOut = document.getElementById('btn-zoom-out');
    this.btnFitAll = document.getElementById('btn-fit-all');
    
    // Drawer Elements
    this.drawer = document.getElementById('dossier-drawer');
    this.btnCloseDrawer = document.getElementById('btn-close-drawer');
    this.dossierName = document.getElementById('dossier-name');
    this.dossierPhoto = document.getElementById('dossier-photo');
    this.dossierCaption = document.getElementById('dossier-caption');
    this.dossierThreat = document.getElementById('dossier-threat');
    this.dossierSummary = document.getElementById('dossier-summary');
    this.dossierConnections = document.getElementById('dossier-connections');
    this.dossierWikiLink = document.getElementById('dossier-wiki-link');
    this.btnDossierFocus = document.getElementById('btn-dossier-focus');
    this.badgeStatus = document.getElementById('badge-status');
    this.badgeCategory = document.getElementById('badge-category');
    this.badgeSeason = document.getElementById('badge-season');

    this.activeData = null;

    this.init();
  }

  async init() {
    this.bindEvents();
    await this.loadGraphData();
  }

  showStatus(msg) {
    if (!this.statusBanner) return;
    this.statusBanner.textContent = msg;
    this.statusBanner.classList.add('show');
    clearTimeout(this.statusTimer);
    this.statusTimer = setTimeout(() => {
      this.statusBanner.classList.remove('show');
    }, 3800);
  }

  async loadGraphData() {
    let loadedData = null;
    let sourceLabel = '';

    // Step 1: Attempt to load merged_graph.json
    try {
      const res = await fetch('../data/merged_graph.json');
      if (res.ok) {
        loadedData = await res.json();
        sourceLabel = 'Grafo Unificado (merged_graph.json)';
      }
    } catch (err) {
      // Continue to next fallback
    }

    // Step 2: Attempt to load base_canon_graph.json
    if (!loadedData) {
      try {
        const res = await fetch('../data/base_canon_graph.json');
        if (res.ok) {
          loadedData = await res.json();
          sourceLabel = 'Grafo Canônico Base (base_canon_graph.json)';
        }
      } catch (err) {
        // Continue to fallback
      }
    }

    // Step 3: Built-in Mock Data Fallback
    if (!loadedData || !loadedData.nodes || loadedData.nodes.length === 0) {
      loadedData = FALLBACK_CANON_GRAPH;
      sourceLabel = 'Base de Evidências Canônica Integrada';
    }

    this.activeData = loadedData;
    this.canvasEngine.setData(loadedData);
    
    // Check if user has a custom layout saved in localStorage
    try {
      const savedLayoutStr = localStorage.getItem('ordem_investigation_mural_user_layout');
      if (savedLayoutStr) {
        const savedLayout = JSON.parse(savedLayoutStr);
        let restoredCount = 0;
        this.canvasEngine.nodes.forEach(n => {
          if (savedLayout[n.id] && typeof savedLayout[n.id].x === 'number') {
            n.x = savedLayout[n.id].x;
            n.y = savedLayout[n.id].y;
            restoredCount++;
          }
        });
        if (restoredCount > 0) {
          this.canvasEngine.invalidateCordsBake();
        }
      }
    } catch (e) {}

    const hasPositions = loadedData.nodes && loadedData.nodes.some(n => n.x !== undefined && n.x !== null);
    const urlParams = new URLSearchParams(window.location.search);
    const hasSpecialParam = urlParams.has('test_enigma') || urlParams.has('test_arquivos') || urlParams.has('test_live') || urlParams.has('season') || urlParams.has('node');

    if (!hasPositions) {
      this.autoOrganizeLayout();
    } else if (!hasSpecialParam) {
      this.canvasEngine.resetView(true);
    }

    const n = loadedData.nodes ? loadedData.nodes.length : 0;
    const l = loadedData.links ? loadedData.links.length : 0;
    this.showStatus(`📁 ${sourceLabel} carregado: ${n} pistas e ${l} ligações.`);
    this.updateCounters(n, l);

    // Process deep-linking and test query parameters immediately
    if (urlParams.has('test_enigma')) {
      this.seasonFilter.value = 'Enigma do Medo';
      this.canvasEngine.activeFilter.season = 'Enigma do Medo';
      this.canvasEngine.invalidateCordsBake();
      const miaNode = this.canvasEngine.nodesById.get('mia');
      if (miaNode) {
        this.canvasEngine.selectNode(miaNode);
        this.openDossier(miaNode);
        this.canvasEngine.focusNode(miaNode, 0.85, true);
      } else {
        this.canvasEngine.resetView(true);
      }
    } else if (urlParams.has('test_arquivos')) {
      this.seasonFilter.value = 'Arquivos Secretos';
      this.canvasEngine.activeFilter.season = 'Arquivos Secretos';
      this.canvasEngine.invalidateCordsBake();
      const panaceaNode = this.canvasEngine.nodesById.get('arquivo_secreto_01_panacea');
      if (panaceaNode) {
        this.canvasEngine.selectNode(panaceaNode);
        this.openDossier(panaceaNode);
        this.canvasEngine.focusNode(panaceaNode, 0.85, true);
      } else {
        this.canvasEngine.resetView(true);
      }
    } else if (urlParams.has('test_live')) {
      this.categoryFilter.value = 'Teoria';
      this.canvasEngine.activeFilter.category = 'Teoria';
      this.canvasEngine.invalidateCordsBake();
      const liveNode = this.canvasEngine.nodesById.get('teoria_natureza_quinta_entidade');
      if (liveNode) {
        this.canvasEngine.selectNode(liveNode);
        this.openDossier(liveNode);
        this.canvasEngine.focusNode(liveNode, 0.85, true);
      } else {
        this.canvasEngine.resetView(true);
      }
    } else if (urlParams.has('season')) {
      const s = urlParams.get('season');
      this.seasonFilter.value = s;
      this.canvasEngine.activeFilter.season = s;
      this.canvasEngine.invalidateCordsBake();
      this.canvasEngine.resetView(true);
    } else if (urlParams.has('node')) {
      const targetNode = this.canvasEngine.nodesById.get(urlParams.get('node'));
      if (targetNode) {
        this.canvasEngine.selectNode(targetNode);
        this.openDossier(targetNode);
        this.canvasEngine.focusNode(targetNode, 0.85, true);
      }
    }
  }

  bindEvents() {
    // Engine Callbacks
    this.canvasEngine.onNodeSelected = (node) => {
      this.audio.playPinSound();
      this.openDossier(node);
    };

    this.canvasEngine.onNodeHovered = (node, clientX, clientY) => {
      if (node) {
        this.tooltipEl.textContent = `${node.label} (${node.category || 'Pista'})`;
        this.tooltipEl.style.left = `${clientX}px`;
        this.tooltipEl.style.top = `${clientY}px`;
        this.tooltipEl.classList.add('active');
      } else {
        this.tooltipEl.classList.remove('active');
      }
    };

    this.canvasEngine.onBackgroundClicked = () => {
      this.closeDossier();
    };

    // Auto-save user layout when dragging nodes manually
    this.canvasEngine.onNodeMoved = (node) => {
      this.saveUserLayout();
    };

    this.canvasEngine.onTelemetryUpdate = (data) => {
      if (this.fpsIndicatorEl) {
        this.fpsIndicatorEl.textContent = `${data.fps} FPS`;
        if (data.fps >= 50) {
          this.fpsIndicatorEl.className = 'telemetry-value high';
        } else {
          this.fpsIndicatorEl.className = 'telemetry-value low';
        }
      }
    };

    // Toolbar Filters
    this.searchInput.addEventListener('input', (e) => {
      this.canvasEngine.activeFilter.search = e.target.value;
    });

    this.seasonFilter.addEventListener('change', (e) => {
      this.canvasEngine.activeFilter.season = e.target.value;
    });

    this.statusFilter.addEventListener('change', (e) => {
      this.canvasEngine.activeFilter.status = e.target.value;
    });

    this.categoryFilter.addEventListener('change', (e) => {
      this.canvasEngine.activeFilter.category = e.target.value;
    });

    // Reset View Button
    this.btnResetView.addEventListener('click', () => {
      this.canvasEngine.resetView();
    });

    // Reset Layout Button
    if (this.btnResetLayout) {
      this.btnResetLayout.addEventListener('click', () => {
        this.resetToDefaultLayout();
      });
    }

    // Organize / Cluster Layout
    this.btnOrganize.addEventListener('click', () => {
      this.autoOrganizeLayout();
    });

    // Sound Toggle
    this.btnSoundToggle.addEventListener('click', () => {
      const enabled = this.audio.toggle();
      this.soundIcon.textContent = enabled ? 'volume_up' : 'volume_off';
      this.showStatus(enabled ? 'Efeitos sonoros ativados' : 'Efeitos sonoros silenciados');
    });

    // Zoom Buttons
    this.btnZoomIn.addEventListener('click', () => {
      const newScale = Math.min(this.canvasEngine.maxScale, this.canvasEngine.scale * 1.25);
      this.canvasEngine.scale = newScale;
    });

    this.btnZoomOut.addEventListener('click', () => {
      const newScale = Math.max(this.canvasEngine.minScale, this.canvasEngine.scale * 0.8);
      this.canvasEngine.scale = newScale;
    });

    this.btnFitAll.addEventListener('click', () => {
      this.canvasEngine.resetView();
    });

    // Cord Legend Click to filter by connection type
    document.querySelectorAll('.legend-item').forEach(item => {
      item.addEventListener('click', () => {
        const type = item.getAttribute('data-type');
        const allItems = document.querySelectorAll('.legend-item');
        if (this.canvasEngine.activeFilter.linkType === type) {
          this.canvasEngine.activeFilter.linkType = null;
          allItems.forEach(el => el.classList.remove('active'));
          this.showStatus('Exibindo todas as ligações e investigações');
        } else {
          allItems.forEach(el => el.classList.remove('active'));
          item.classList.add('active');
          this.canvasEngine.activeFilter.linkType = type;
          const names = {
            'conflito': 'Conflitos e Mortes (Fios Vermelhos)',
            'alianca': 'Alianças e Vínculos Canônicos (Fios Azuis)',
            'paranormal': 'Paranormal e Relíquias (Fios Roxos)',
            'teoria': 'Teorias e Suspeitas (Fios Amarelos)',
            'ponta_solta': 'Pontas Soltas e Mistérios (Fios Laranja)'
          };
          this.showStatus(`Isolando: ${names[type] || type.toUpperCase()}`);
        }
      });
    });

    // Dossier Drawer Controls
    this.btnCloseDrawer.addEventListener('click', () => {
      this.closeDossier();
    });

    this.btnDossierFocus.addEventListener('click', () => {
      if (this.canvasEngine.selectedNode) {
        this.canvasEngine.focusNode(this.canvasEngine.selectedNode, 1.2);
      }
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== this.searchInput) {
        e.preventDefault();
        this.searchInput.focus();
        this.searchInput.select();
      } else if (e.key === 'Escape') {
        if (this.drawer.classList.contains('open')) {
          this.closeDossier();
        } else if (this.searchInput.value) {
          this.searchInput.value = '';
          this.canvasEngine.activeFilter.search = '';
          this.searchInput.blur();
        }
      }
    });
  }

  updateCounters(nodesCount, linksCount) {
    if (this.nodeCountEl) this.nodeCountEl.textContent = nodesCount;
    if (this.linkCountEl) this.linkCountEl.textContent = linksCount;
  }

  /* -------------------------------------------------------------
     Dossier Drawer Population
  ------------------------------------------------------------- */
  openDossier(node) {
    this.audio.playDrawerSound();
    this.drawer.classList.add('open');

    this.dossierName.textContent = node.label;
    this.dossierCaption.textContent = `REGISTRO: ${node.id.toUpperCase()}`;

    // Badges
    this.badgeStatus.textContent = (node.status || 'CANÔNICO').toUpperCase();
    this.badgeStatus.className = 'dossier-badge';
    if (node.status === 'Teoria') this.badgeStatus.classList.add('badge-theory');
    else if (node.status === 'Ponta Solta') this.badgeStatus.classList.add('badge-unresolved');
    else this.badgeStatus.classList.add('badge-canon');

    this.badgeCategory.textContent = (node.category || 'EVIDÊNCIA').toUpperCase();
    this.badgeSeason.textContent = (node.season || 'ORDEM').toUpperCase();

    // Threat / Element
    this.dossierThreat.textContent = `${node.threat_level || 'Ameaça Moderada'} ${node.element ? `• Elemento: ${node.element}` : ''}`;
    
    // Summary
    this.dossierSummary.textContent = node.summary || 'Nenhum detalhe confidencial anexado ainda.';

    // Photo
    if (node.image) {
      this.dossierPhoto.src = node.image;
      this.dossierPhoto.style.display = 'block';
    } else {
      this.dossierPhoto.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%231a1a24"/><text x="50%" y="50%" fill="%23888899" font-size="32" text-anchor="middle" dominant-baseline="middle">👁️</text></svg>';
    }

    // Wiki Link
    if (node.source_url) {
      this.dossierWikiLink.href = node.source_url;
      this.dossierWikiLink.style.display = 'flex';
    } else {
      this.dossierWikiLink.style.display = 'none';
    }

    // Connections List
    this.buildConnectionsList(node);
  }

  buildConnectionsList(node) {
    this.dossierConnections.innerHTML = '';
    const relevantLinks = this.canvasEngine.links.filter(l => l.source === node.id || l.target === node.id);

    if (relevantLinks.length === 0) {
      this.dossierConnections.innerHTML = '<div style="color: #777; font-size: 11px; font-style: italic;">Nenhuma linha estendida para esta pista no momento.</div>';
      return;
    }

    relevantLinks.forEach(link => {
      const otherId = (link.source === node.id) ? link.target : link.source;
      const otherNode = this.canvasEngine.nodesById.get(otherId);
      if (!otherNode) return;

      const card = document.createElement('div');
      card.className = 'connection-card';

      const color = this.canvasEngine.colors[link.type] || '#ccc';

      card.innerHTML = `
        <div class="conn-left">
          <span class="conn-dot" style="background-color: ${color}; box-shadow: 0 0 6px ${color};"></span>
          <div class="conn-info">
            <span class="conn-target-name">${otherNode.label}</span>
            <span class="conn-relation">${link.relation || 'Ligação direta'}</span>
          </div>
        </div>
        <span class="conn-action">&rarr;</span>
      `;

      card.addEventListener('click', () => {
        this.canvasEngine.selectNode(otherNode);
        this.canvasEngine.focusNode(otherNode, 1.15);
      });

      this.dossierConnections.appendChild(card);
    });
  }

  closeDossier() {
    this.drawer.classList.remove('open');
    this.canvasEngine.selectedNode = null;
  }

  saveUserLayout() {
    const layout = {};
    this.canvasEngine.nodes.forEach(n => {
      layout[n.id] = { x: Math.round(n.x), y: Math.round(n.y) };
    });
    try {
      localStorage.setItem('ordem_investigation_mural_user_layout', JSON.stringify(layout));
      this.showStatus('💾 Posições ajustadas salvas no navegador');
    } catch (e) {
      console.warn('Erro ao salvar layout no localStorage:', e);
    }
  }

  resetToDefaultLayout() {
    try {
      localStorage.removeItem('ordem_investigation_mural_user_layout');
    } catch (e) {}
    if (this.activeData && this.activeData.nodes) {
      const originalMap = new Map();
      this.activeData.nodes.forEach(n => originalMap.set(n.id, { x: n.x, y: n.y }));
      this.canvasEngine.nodes.forEach(n => {
        const orig = originalMap.get(n.id);
        if (orig && typeof orig.x === 'number') {
          n.x = orig.x;
          n.y = orig.y;
        }
      });
      this.canvasEngine.invalidateCordsBake();
      this.canvasEngine.resetView(true);
      this.showStatus('✨ Layout canônico padrão restaurado!');
    }
  }

  /* -------------------------------------------------------------
     Auto-Clustering / Thematic Regional Grid Organization
  ------------------------------------------------------------- */
  autoOrganizeLayout() {
    // If original activeData has master curated positions, restore them cleanly
    if (this.activeData && this.activeData.nodes) {
      const originalMap = new Map();
      this.activeData.nodes.forEach(n => originalMap.set(n.id, { x: n.x, y: n.y }));
      this.canvasEngine.nodes.forEach(n => {
        const orig = originalMap.get(n.id);
        if (orig && typeof orig.x === 'number') {
          n.x = orig.x;
          n.y = orig.y;
        }
      });
      this.canvasEngine.invalidateCordsBake();
      this.canvasEngine.resetView(false);
      this.showStatus('🕸️ Mural alinhado aos 7 polos de investigação canônicos!');
      return;
    }
  }
}

// Start application when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.app = new InvestigationApp();
  document.body.classList.add('page-loaded');

  // Smooth page switch animation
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
});
