/**
 * ORDO REALITAS // TERMINAL DE AGENTES & RECEPÇÃO C.R.I.S
 * lobby.js - Controlador do Dashboard de Usuário, Recrutamento e Fluxo de Convites
 */

(function () {
  "use strict";

  // =========================================================================
  // 1. CONSTANTES E DADOS CANÔNICOS DE ORDEM PARANORMAL RPG
  // =========================================================================

  // 1.1. 26 ORIGENS OFICIAIS — LIVRO BÁSICO ORDEM PARANORMAL RPG v1.3 (pp. 16–20)
  const ORDEM13_ORIGINS = {
    "Acadêmico": {
      powerName: "Saber é Poder",
      description: "Quando faz um teste usando Intelecto, você pode gastar 2 PE para receber +5 nesse teste.",
      skills: ["Ciências", "Investigação"]
    },
    "Agente de Saúde": {
      powerName: "Técnica Medicinal",
      description: "Sempre que cura um personagem, você adiciona seu Intelecto no total de PV curados.",
      skills: ["Intuição", "Medicina"]
    },
    "Amnésico": {
      powerName: "Vislumbres do Passado",
      description: "Uma vez por sessão, pode fazer um teste de Intelecto (DT 10) para reconhecer pessoas ou lugares familiares; se passar, recebe 1d4 PE temporários e uma pista útil.",
      skills: ["Percepção", "Vontade"]
    },
    "Artista": {
      powerName: "Magnum Opus",
      description: "Uma vez por missão, uma pessoa envolvida em cena de interação o reconhece, concedendo +5 em testes de Presença e perícias baseadas em Presença contra ela.",
      skills: ["Artes", "Enganação"]
    },
    "Atleta": {
      powerName: "110%",
      description: "Quando faz um teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria), você pode gastar 2 PE para receber +5 nesse teste.",
      skills: ["Acrobacia", "Atletismo"]
    },
    "Chef": {
      powerName: "Ingrediente Secreto",
      description: "Em cenas de interlúdio, ao cozinhar com a ação alimentar-se, você e os aliados recebem o benefício de dois pratos.",
      skills: ["Fortitude", "Profissão"]
    },
    "Criminoso": {
      powerName: "O Crime Compensa",
      description: "No final de uma missão, escolha um item encontrado; na próxima missão você o mantém sem contar no seu limite de itens por patente.",
      skills: ["Crime", "Furtividade"]
    },
    "Cultista Arrependido": {
      powerName: "Traços do Outro Lado",
      description: "Você possui um poder paranormal à sua escolha, porém começa o jogo com metade da Sanidade inicial normal de sua classe.",
      skills: ["Ocultismo", "Religião"]
    },
    "Desgarrado": {
      powerName: "Calejado",
      description: "A vida sem os confortos modernos o tornou resistente: você recebe +1 PV para cada 5% de NEX.",
      skills: ["Fortitude", "Sobrevivência"]
    },
    "Engenheiro": {
      powerName: "Ferramenta Favorita",
      description: "Um item à sua escolha (exceto armas) conta como uma categoria abaixo para você.",
      skills: ["Profissão", "Tecnologia"]
    },
    "Executivo": {
      powerName: "Processo Otimizado",
      description: "Em testes estendidos ou ao revisar documentos físicos/digitais, você pode pagar 2 PE para receber +5 nesse teste.",
      skills: ["Diplomacia", "Profissão"]
    },
    "Investigador": {
      powerName: "Faro para Pistas",
      description: "Uma vez por cena, quando fizer um teste para procurar pistas, você pode gastar 1 PE para receber +5 nesse teste.",
      skills: ["Investigação", "Percepção"]
    },
    "Lutador": {
      powerName: "Mão Pesada",
      description: "Você recebe +2 em rolagens de dano com ataques corpo a corpo.",
      skills: ["Luta", "Reflexos"]
    },
    "Magnata": {
      powerName: "Patrocinador da Ordem",
      description: "Seu limite de crédito é sempre considerado uma categoria acima do atual.",
      skills: ["Diplomacia", "Pilotagem"]
    },
    "Mercenário": {
      powerName: "Posição de Combate",
      description: "No primeiro turno de cada cena de ação, você pode gastar 2 PE para receber uma ação de movimento adicional.",
      skills: ["Iniciativa", "Intimidação"]
    },
    "Militar": {
      powerName: "Para Bellum",
      description: "Você recebe +2 em rolagens de dano com armas de fogo.",
      skills: ["Pontaria", "Tática"]
    },
    "Operário": {
      powerName: "Ferramenta de Trabalho",
      description: "Escolha uma arma simples ou tática ligada à sua profissão; você sabe usá-la e recebe +1 em ataque, dano e margem de ameaça com ela.",
      skills: ["Fortitude", "Profissão"]
    },
    "Policial": {
      powerName: "Patrulha",
      description: "Você recebe +2 em Defesa passiva.",
      skills: ["Percepção", "Pontaria"]
    },
    "Religioso": {
      powerName: "Acalentar",
      description: "Você recebe +5 em testes de Religião para acalmar, e o aliado acalmado recupera 1d6 + sua Presença em Sanidade.",
      skills: ["Religião", "Vontade"]
    },
    "Servidor Público": {
      powerName: "Espírito Cívico",
      description: "Sempre que faz um teste para ajudar, você pode gastar 1 PE para aumentar o bônus concedido em +2.",
      skills: ["Intuição", "Vontade"]
    },
    "Teórico da Conspiração": {
      powerName: "Eu Já Sabia",
      description: "Você não se abala facilmente diante de entidades: recebe resistência a dano mental igual ao seu Intelecto.",
      skills: ["Investigação", "Ocultismo"]
    },
    "T.I.": {
      powerName: "Motor de Busca",
      description: "Com acesso à internet, você pode gastar 2 PE para substituir qualquer teste de perícia por um teste de Tecnologia.",
      skills: ["Investigação", "Tecnologia"]
    },
    "Trabalhador Rural": {
      powerName: "Desbravador",
      description: "Ao fazer um teste de Adestramento ou Sobrevivência, pode gastar 2 PE para receber +5, e ignora penalidade de deslocamento em terreno difícil.",
      skills: ["Adestramento", "Sobrevivência"]
    },
    "Trambiqueiro": {
      powerName: "Impostor",
      description: "Uma vez por cena, você pode gastar 2 PE para substituir um teste de qualquer perícia por um teste de Enganação.",
      skills: ["Crime", "Enganação"]
    },
    "Universitário": {
      powerName: "Dedicação",
      description: "Você recebe +1 PE e +1 ao seu limite de gasto de PE por turno (aumenta +1 PE a cada NEX ímpar).",
      skills: ["Atualidades", "Investigação"]
    },
    "Vítima": {
      powerName: "Cicatrizes Psicológicas",
      description: "Você sobreviveu ao Outro Lado: recebe +1 de Sanidade para cada 5% de NEX.",
      skills: ["Reflexos", "Vontade"]
    }
  };

  // 1.2. 20 ORIGENS OFICIAIS EXCLUSIVAS — SUPLEMENTO SOBREVIVENDO AO HORROR v1.3 (pp. 7–13)
  const SAH_ORIGINS = {
    "Amigo dos Animais": {
      powerName: "Companheiro Animal",
      description: "Você possui um parceiro animal fiel que fornece +2 em uma perícia escolhida (e evolui como aliado em NEX 35% e 70%).",
      skills: ["Adestramento", "Percepção"]
    },
    "Astronauta": {
      powerName: "Acostumado ao Extremo",
      description: "Quando sofre dano de fogo, frio ou mental, pode gastar 1 PE/PD para reduzir esse dano em 5 (+1 custo por uso adicional na cena).",
      skills: ["Ciências", "Fortitude"]
    },
    "Chef do Outro Lado": {
      powerName: "Fome do Outro Lado",
      description: "Em interlúdio, prepara pratos com partes de criaturas (DT 15) concedendo RD 10 ao elemento, ao custo de -1 SAN/PD permanente por refeição.",
      skills: ["Ocultismo", "Profissão"]
    },
    "Colegial": {
      powerName: "Poder da Amizade",
      description: "Escolha um melhor amigo no grupo: em alcance médio com contato visual, você recebe +2 em todos os testes de perícia.",
      skills: ["Atualidades", "Tecnologia"]
    },
    "Cosplayer": {
      powerName: "Não é Fantasia, é Cosplay!",
      description: "Usa Artes no lugar de Enganação para disfarces e recebe +2 em perícias temáticas ao vestir um cosplay adequado.",
      skills: ["Artes", "Vontade"]
    },
    "Diplomata": {
      powerName: "Conexões",
      description: "Recebe +2 em Diplomacia e pode gastar 10 min e 2 PE/PD com um contato para substituir um teste de perícia por Diplomacia.",
      skills: ["Atualidades", "Diplomacia"]
    },
    "Explorador": {
      powerName: "Manual do Sobrevivente",
      description: "Pode gastar 2 PE/PD para +5 contra armadilhas, clima, doenças, fome ou veneno; sono precário em interlúdio conta como normal.",
      skills: ["Fortitude", "Sobrevivência"]
    },
    "Experimento": {
      powerName: "Mutação",
      description: "Recebe Resistência a Dano 2 e +2 em uma perícia física (FOR, AGI ou VIG), mas sofre -1d20 em Diplomacia.",
      skills: ["Atletismo", "Fortitude"]
    },
    "Fanático por Criaturas": {
      powerName: "Conhecimento Oculto",
      description: "Identifica criaturas por rastros/imagens com Ocultismo e, se passar, recebe +2 em todos os testes contra aquela criatura na missão.",
      skills: ["Investigação", "Ocultismo"]
    },
    "Fotógrafo": {
      powerName: "Através da Lente",
      description: "Ao fazer Investigação ou Percepção olhando através de câmera ou analisando fotos, pode gastar 2 PE/PD para +5 no teste.",
      skills: ["Artes", "Percepção"]
    },
    "Inventor Paranormal": {
      powerName: "Invenção Paranormal",
      description: "Possui um invento (cat. 0, 1 espaço) com um ritual de 1º círculo ativado via Profissão (engenheiro) DT 15 (+5 por uso na missão).",
      skills: ["Profissão", "Vontade"]
    },
    "Jovem Místico": {
      powerName: "A Culpa é das Estrelas",
      description: "No início da cena, gaste 1 PE/PD e role 1d6; se cair seu número da sorte, recebe +2 em testes de perícia até o fim da cena.",
      skills: ["Ocultismo", "Religião"]
    },
    "Legista do Turno da Noite": {
      powerName: "Luto Habitual",
      description: "Sofre metade do dano mental por cadáveres/cenas forenses e pode gastar 2 PE/PD para +5 em Medicina (primeiros socorros/necropsia).",
      skills: ["Ciências", "Medicina"]
    },
    "Mateiro": {
      powerName: "Mapa Celeste",
      description: "Sabe sempre os pontos cardeais sob o céu, pode gastar 2 PE/PD para rolar novamente Sobrevivência e ignora sono precário.",
      skills: ["Percepção", "Sobrevivência"]
    },
    "Mergulhador": {
      powerName: "Fôlego de Nadador",
      description: "Recebe +5 PV máximos, prende a respiração pelo dobro de rodadas e nada com deslocamento total ao passar em Atletismo.",
      skills: ["Atletismo", "Fortitude"]
    },
    "Motorista": {
      powerName: "Mãos no Volante",
      description: "Não sofre penalidade de ataque em veículos em movimento e pode gastar 2 PE/PD para +5 em Pilotagem ou resistência ao dirigir.",
      skills: ["Pilotagem", "Reflexos"]
    },
    "Nerd Entusiasta": {
      powerName: "O Inteligentão",
      description: "O bônus obtido ao utilizar a ação de interlúdio Ler aumenta em +1 dado (de +1d6 para +2d6).",
      skills: ["Ciências", "Tecnologia"]
    },
    "Profetizado": {
      powerName: "Luta ou Fuga",
      description: "Recebe +2 em Vontade; ao surgir um sinal da sua premonição de morte, recebe +2 PE/PD temporários até o fim da cena.",
      skills: ["Vontade", "Percepção"]
    },
    "Psicólogo": {
      powerName: "Terapia",
      description: "Usa Profissão como Diplomacia e, 1x/rodada por 2 PE/PD, substitui um teste de resistência contra dano mental falho em alcance curto.",
      skills: ["Intuição", "Profissão"]
    },
    "Repórter Investigativo": {
      powerName: "Encontrar a Verdade",
      description: "Pode usar Investigação no lugar de Diplomacia para persuadir e gastar 2 PE/PD para receber +5 em testes de Investigação.",
      skills: ["Atualidades", "Investigação"]
    }
  };

  function getActiveOriginsCatalog(ruleSys) {
    return ruleSys === "sobrevivendo_ao_horror" ? SAH_ORIGINS : ORDEM13_ORIGINS;
  }

  const CANONICAL_SKILLS = [
    { id: "acrobacia", name: "Acrobacia", attr: "AGI", onlyTrained: false, armorPenalty: true },
    { id: "adestramento", name: "Adestramento", attr: "PRE", onlyTrained: true, armorPenalty: false },
    { id: "artes", name: "Artes", attr: "PRE", onlyTrained: true, armorPenalty: false },
    { id: "atletismo", name: "Atletismo", attr: "FOR", onlyTrained: false, armorPenalty: false },
    { id: "atualidades", name: "Atualidades", attr: "INT", onlyTrained: false, armorPenalty: false },
    { id: "ciencias", name: "Ciências", attr: "INT", onlyTrained: true, armorPenalty: false },
    { id: "crime", name: "Crime", attr: "AGI", onlyTrained: true, armorPenalty: true },
    { id: "diplomacia", name: "Diplomacia", attr: "PRE", onlyTrained: false, armorPenalty: false },
    { id: "enganacao", name: "Enganação", attr: "PRE", onlyTrained: false, armorPenalty: false },
    { id: "fortitude", name: "Fortitude", attr: "VIG", onlyTrained: false, armorPenalty: false },
    { id: "furtividade", name: "Furtividade", attr: "AGI", onlyTrained: false, armorPenalty: true },
    { id: "iniciativa", name: "Iniciativa", attr: "AGI", onlyTrained: false, armorPenalty: false },
    { id: "intimidacao", name: "Intimidação", attr: "PRE", onlyTrained: false, armorPenalty: false },
    { id: "intuicao", name: "Intuição", attr: "PRE", onlyTrained: false, armorPenalty: false },
    { id: "investigacao", name: "Investigação", attr: "INT", onlyTrained: false, armorPenalty: false },
    { id: "luta", name: "Luta", attr: "FOR", onlyTrained: false, armorPenalty: false },
    { id: "medicina", name: "Medicina", attr: "INT", onlyTrained: false, armorPenalty: false },
    { id: "ocultismo", name: "Ocultismo", attr: "INT", onlyTrained: true, armorPenalty: false },
    { id: "percepcao", name: "Percepção", attr: "PRE", onlyTrained: false, armorPenalty: false },
    { id: "pilotagem", name: "Pilotagem", attr: "AGI", onlyTrained: true, armorPenalty: false },
    { id: "pontaria", name: "Pontaria", attr: "AGI", onlyTrained: false, armorPenalty: false },
    { id: "profissao", name: "Profissão", attr: "INT", onlyTrained: true, armorPenalty: false },
    { id: "reflexos", name: "Reflexos", attr: "AGI", onlyTrained: false, armorPenalty: false },
    { id: "religiao", name: "Religião", attr: "PRE", onlyTrained: true, armorPenalty: false },
    { id: "sobrevivencia", name: "Sobrevivência", attr: "INT", onlyTrained: false, armorPenalty: false },
    { id: "tatica", name: "Tática", attr: "INT", onlyTrained: true, armorPenalty: false },
    { id: "tecnologia", name: "Tecnologia", attr: "INT", onlyTrained: true, armorPenalty: false },
    { id: "vontade", name: "Vontade", attr: "PRE", onlyTrained: false, armorPenalty: false }
  ];

  const CANONICAL_CLASSES = {
    "Combatente": {
      name: "Combatente",
      systems: ["comum", "sobrevivendo_ao_horror"],
      element: "Sangue",
      color: "#ffb4ab",
      basePv: 20, pvPerLevel: 4, addVigPerLevel: true,
      baseSan: 12, sanPerLevel: 3,
      basePe: 2, pePerLevel: 2, addPrePerLevel: true,
      basePd: 6, pdPerLevel: 3, addPreToPdPerLevel: false,
      initialAttrPoints: 4,
      proficiencies: "Armas simples, armas táticas e proteções leves.",
      abilityName: "Ataque Especial",
      abilityDesc: "Quando faz um ataque, pode gastar 2 PE para receber +5 no teste de ataque ou na rolagem de dano.",
      mandatorySkills: ["Luta", "Fortitude"],
      freeSkillsBonus: 1
    },
    "Especialista": {
      name: "Especialista",
      systems: ["comum", "sobrevivendo_ao_horror"],
      element: "Energia",
      color: "#00daf3",
      basePv: 16, pvPerLevel: 3, addVigPerLevel: true,
      baseSan: 16, sanPerLevel: 4,
      basePe: 3, pePerLevel: 3, addPrePerLevel: true,
      basePd: 8, pdPerLevel: 4, addPreToPdPerLevel: false,
      initialAttrPoints: 4,
      proficiencies: "Armas simples e proteções leves.",
      abilityName: "Eclético & Perito",
      abilityDesc: "Escolhe 2 perícias treinadas para somar +1d6 por 2 PE, e pode gastar 2 PE para contar como treinado em uma perícia.",
      mandatorySkills: [],
      freeSkillsBonus: 7
    },
    "Ocultista": {
      name: "Ocultista",
      systems: ["comum", "sobrevivendo_ao_horror"],
      element: "Morte & Conhecimento",
      color: "#ddb7ff",
      basePv: 12, pvPerLevel: 2, addVigPerLevel: true,
      baseSan: 20, sanPerLevel: 5,
      basePe: 4, pePerLevel: 4, addPrePerLevel: true,
      basePd: 10, pdPerLevel: 5, addPreToPdPerLevel: false,
      initialAttrPoints: 4,
      proficiencies: "Armas simples.",
      abilityName: "Escolhido pelo Outro Lado",
      abilityDesc: "Inicia com 3 rituais de 1º círculo à sua escolha (+1 ritual a cada novo NEX).",
      mandatorySkills: ["Ocultismo", "Vontade"],
      freeSkillsBonus: 3
    },
    "Mundano": {
      name: "Mundano",
      systems: ["comum"],
      element: "Realidade (NEX 0%)",
      color: "#9ba3b5",
      basePv: 8, pvPerLevel: 0, addVigPerLevel: false,
      baseSan: 8, sanPerLevel: 0,
      basePe: 1, pePerLevel: 0, addPrePerLevel: false,
      basePd: 4, pdPerLevel: 0, addPreToPdPerLevel: false,
      initialAttrPoints: 4,
      proficiencies: "Armas simples.",
      abilityName: "Empenho",
      abilityDesc: "Compensa falta de treino com esforço: quando faz um teste de perícia, pode gastar 1 PE para receber +2 nesse teste.",
      mandatorySkills: [],
      freeSkillsBonus: 1
    },
    "Sobrevivente": {
      name: "Sobrevivente",
      systems: ["sobrevivendo_ao_horror"],
      element: "Survival Horror (Estágios 1–5)",
      color: "#ecc246",
      basePv: 8, pvPerLevel: 2, addVigPerLevel: false,
      baseSan: 8, sanPerLevel: 2,
      basePe: 2, pePerLevel: 1, addPrePerLevel: false,
      basePd: 4, pdPerLevel: 2, addPreToPdPerLevel: false,
      initialAttrPoints: 3,
      proficiencies: "Armas simples (evolui por Estágios 1 a 5 sem NEX inicial).",
      abilityName: "Empenho & Evolução por Estágios",
      abilityDesc: "Gasta 1 PE/PD para receber +2 em testes de perícia; recebe Trilha no Estágio 2/4, +1 Atributo no Estágio 3 e Cicatrizado no Estágio 5.",
      mandatorySkills: [],
      freeSkillsBonus: 1
    }
  };

  const CANONICAL_PORTRAITS = [
    { id: "arthur_cervero", name: "Arthur Cervero", path: "assets/thumbnails/arthur_cervero.webp" },
    { id: "joui_jouki", name: "Joui Jouki", path: "assets/thumbnails/joui_jouki.webp" },
    { id: "cesar_oliveira_cohen", name: "Cesar Cohen", path: "assets/thumbnails/cesar_oliveira_cohen.webp" },
    { id: "dante", name: "Dante", path: "assets/thumbnails/dante.webp" },
    { id: "carina_leone", name: "Carina Leone", path: "assets/thumbnails/carina_leone.webp" },
    { id: "agatha_volkomenn", name: "Agatha Volkomenn", path: "assets/thumbnails/agatha_volkomenn.webp" },
    { id: "senhor_verissimo", name: "Senhor Veríssimo", path: "assets/thumbnails/senhor_verissimo.webp" },
    { id: "thiago_fritz", name: "Thiago Fritz", path: "assets/thumbnails/thiago_fritz.webp" },
    { id: "antonio_pontevedra", name: "Balu (Antônio)", path: "assets/thumbnails/antonio_pontevedra.webp" },
    { id: "elizabeth_webber", name: "Elizabeth Webber", path: "assets/thumbnails/elizabeth_webber.webp" },
    { id: "rubens_naluti", name: "Rubens Naluti", path: "assets/thumbnails/rubens_naluti.webp" },
    { id: "alexsander_kothe", name: "Alexsander Kothe", path: "assets/thumbnails/alexsander_kothe.webp" }
  ];

  const DEFAULT_CAMPAIGNS = [
    {
      id: "osnf",
      name: "O Segredo na Floresta",
      code: "ORD-772",
      active_scenario_id: "chale_carpazinha",
      active_scenario_title: "Chalé de Carpazinha (Interior)",
      game_mode: "comum",
      gm_id: "master",
      players: ["arthur_cervero", "joui_jouki", "cesar_oliveira_cohen", "dante"]
    },
    {
      id: "desconjuracao",
      name: "Desconjuração",
      code: "ORD-404",
      active_scenario_id: "orfanato_subsolo",
      active_scenario_title: "Orfanato Santa Menefreda (Catacumbas)",
      game_mode: "comum",
      gm_id: "master",
      players: ["arthur_cervero", "joui_jouki", "cesar_oliveira_cohen", "dante"]
    },
    {
      id: "calamidade",
      name: "Calamidade",
      code: "ORD-666",
      active_scenario_id: "arena_coliseu",
      active_scenario_title: "Coliseu do Diabo",
      game_mode: "comum",
      gm_id: "master",
      players: ["arthur_cervero", "joui_jouki", "dante"]
    },
    {
      id: "quarentena",
      name: "Quarentena / Panacea",
      code: "ORD-109",
      active_scenario_id: "laboratorio_panacea",
      active_scenario_title: "Laboratório Quarentena (Complexo Panacea)",
      game_mode: "sobrevivendo_ao_horror",
      gm_id: "master",
      players: ["arthur_cervero", "joui_jouki", "cesar_oliveira_cohen", "dante"]
    }
  ];

  // =========================================================================
  // 2. ESTADO DA APLICAÇÃO (STATE)
  // =========================================================================

  const state = {
    userProfile: null,
    userCharacters: [],
    campaigns: [],
    activeInviteCode: null,
    activeInviteCampaign: null,
    selectedInviteAgentId: null,
    activeDossierChar: null,

    // Estado do Wizard do Criador de Fichas
    creatorDraft: {
      step: 1,
      ruleSystem: "comum", // "comum" (Ordem 1.3) | "sobrevivendo_ao_horror" (SaH 1.3) — nunca se mesclam
      isPdOn: false,
      survivorStage: 1,
      survivorTrail: "Durão",
      skillSearchQuery: "",
      name: "",
      age: 26,
      origin: "Investigador",
      nex: "5%",
      avatar: "assets/thumbnails/arthur_cervero.webp",
      avatarStates: {
        normal: "assets/thumbnails/arthur_cervero.webp",
        hurt: "",
        dying: "",
        disturbed: "",
        crazy: ""
      },
      className: "Combatente",
      attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
      pointsToDistribute: 4,
      selectedSkills: new Set(),
      customUploadDataUrl: ""
    }
  };

  // =========================================================================
  // 3. PERSISTÊNCIA & HIDRATAÇÃO (LOCALSTORAGE)
  // =========================================================================

  let tempWelcomeAvatar = "assets/thumbnails/arthur_cervero.webp";
  let pendingPinProfileTarget = null;
  let profileSyncDebounce = null;

  function setVaultSyncBadgeState(mode) {
    const pill = document.getElementById("profile-vault-sync-pill");
    if (!pill) return;
    if (mode === "syncing") {
      pill.classList.add("syncing");
      pill.innerHTML = '<span class="material-symbols-outlined" style="font-size:12px;">sync</span> SALVANDO';
    } else if (mode === "saved") {
      pill.classList.remove("syncing");
      pill.innerHTML = '<span class="material-symbols-outlined" style="font-size:12px;">cloud_done</span> SALVO';
    }
  }

  function getSessionTokenForProfile(profileId) {
    if (!profileId) return "";
    try {
      return localStorage.getItem(`ordo_vault_token_${profileId}`) || "";
    } catch (_) {
      return "";
    }
  }

  function setSessionTokenForProfile(profileId, token, recoveryKey) {
    if (!profileId) return;
    try {
      if (token) localStorage.setItem(`ordo_vault_token_${profileId}`, token);
      if (recoveryKey) localStorage.setItem(`ordo_vault_recovery_${profileId}`, recoveryKey);
    } catch (_) {}
  }

  function getRecoveryKeyForProfile(profileId) {
    if (!profileId) return "";
    try {
      return localStorage.getItem(`ordo_vault_recovery_${profileId}`) || "";
    } catch (_) {
      return "";
    }
  }

  async function uploadImageIfBase64(dataUrl) {
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) return dataUrl;
    try {
      const res = await fetch("/api/upload_image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl })
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.success && json.url) return json.url;
      }
    } catch (_) {}
    return dataUrl;
  }

  async function syncProfileToServer(extraOpts = {}) {
    if (!state.userProfile || !state.userProfile.id) return null;
    setVaultSyncBadgeState("syncing");
    try {
      const pid = state.userProfile.id;
      const payload = {
        profile: state.userProfile,
        characters: state.userCharacters || [],
        campaigns: state.campaigns || [],
        sessionToken: getSessionTokenForProfile(pid),
        ...extraOpts
      };
      const res = await fetch("/api/profiles/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data && data.success) {
        state.userProfile = { ...state.userProfile, ...data.profile };
        localStorage.setItem("ordo_user_profile", JSON.stringify(state.userProfile));
        if (Array.isArray(data.characters)) {
          state.userCharacters = data.characters;
          localStorage.setItem("ordo_user_characters", JSON.stringify(state.userCharacters));
        }
        setSessionTokenForProfile(state.userProfile.id, data.sessionToken, data.recoveryKey);
        setVaultSyncBadgeState("saved");
        return data;
      }
    } catch (err) {
      console.warn("Aviso ao sincronizar cofre com servidor:", err);
    }
    setVaultSyncBadgeState("saved");
    return null;
  }

  function scheduleProfileCloudSync() {
    if (!state.userProfile || !state.userProfile.id) return;
    if (profileSyncDebounce) clearTimeout(profileSyncDebounce);
    profileSyncDebounce = setTimeout(() => {
      profileSyncDebounce = null;
      syncProfileToServer();
    }, 320);
  }

  async function bootstrapProfileFromServer() {
    if (!state.userProfile || !state.userProfile.id) return;
    const pid = state.userProfile.id;
    try {
      const res = await fetch("/api/profiles/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: pid,
          sessionToken: getSessionTokenForProfile(pid)
        })
      });
      if (res.status === 404) {
        // Migração transparente: perfil existia no localStorage mas ainda não no servidor -> registra no cofre!
        const regRes = await fetch("/api/profiles/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: state.userProfile,
            characters: state.userCharacters || [],
            campaigns: state.campaigns || []
          })
        });
        if (regRes.ok) {
          const regData = await regRes.json();
          if (regData && regData.success) {
            state.userProfile = regData.profile;
            localStorage.setItem("ordo_user_profile", JSON.stringify(state.userProfile));
            setSessionTokenForProfile(regData.profile.id, regData.sessionToken, regData.recoveryKey);
            renderUserProfile();
          }
        }
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data && data.success) {
          applyLoadedProfileRecord(data, false);
        }
      }
    } catch (err) {
      console.warn("bootstrapProfileFromServer warning:", err);
    }
  }

  function applyLoadedProfileRecord(data, showWelcomeToast = true) {
    if (!data || !data.profile) return;
    state.userProfile = data.profile;
    localStorage.setItem("ordo_user_profile", JSON.stringify(state.userProfile));
    setSessionTokenForProfile(data.profile.id, data.sessionToken, data.recoveryKey);

    if (Array.isArray(data.characters)) {
      state.userCharacters = data.characters.filter(c => c && c.id && c.id !== "agente_celular");
      localStorage.setItem("ordo_user_characters", JSON.stringify(state.userCharacters));
      state.userCharacters.forEach(ch => {
        try { localStorage.setItem(`cris_char_${ch.id}`, JSON.stringify(ch)); } catch (_) {}
      });
    }

    if (Array.isArray(data.campaigns) && data.campaigns.length > 0) {
      data.campaigns.forEach(pc => {
        if (!pc || !pc.id) return;
        const idx = state.campaigns.findIndex(c => c.id === pc.id || (c.code && pc.code && c.code.toUpperCase() === pc.code.toUpperCase()));
        if (idx === -1) state.campaigns.push(pc);
      });
      localStorage.setItem("ordem_vtt_campaigns_list", JSON.stringify(state.campaigns));
    }

    renderUserProfile();
    renderAgentsGrid();
    renderCampaigns();
    renderTicker();
    syncCampaignsFromServer();

    if (showWelcomeToast) {
      playTacticalBeep("success");
      showToast(`Cofre carregado: <strong>${state.userProfile.codename}</strong> (${state.userCharacters.length} ficha(s) restaurada(s))!`, "success", 4000);
    }
  }

  function switchVaultTab(tabKey) {
    document.querySelectorAll(".stitch-vault-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.vaultTab === tabKey);
    });
    document.getElementById("vault-pane-saved")?.classList.toggle("active", tabKey === "saved");
    document.getElementById("vault-pane-create")?.classList.toggle("active", tabKey === "create");
    document.getElementById("vault-pane-import")?.classList.toggle("active", tabKey === "import");
    const pinBox = document.getElementById("welcome-pin-challenge-box");
    if (pinBox && tabKey !== "saved") pinBox.style.display = "none";
  }

  async function refreshSavedProfilesListInWelcome() {
    const listEl = document.getElementById("welcome-saved-profiles-list");
    const countEl = document.getElementById("welcome-saved-count");
    if (!listEl) return [];

    let profiles = [];
    try {
      const res = await fetch("/api/profiles");
      if (res.ok) {
        const json = await res.json();
        profiles = Array.isArray(json.profiles) ? json.profiles : [];
      }
    } catch (_) {}

    if (countEl) countEl.textContent = String(profiles.length);
    listEl.innerHTML = "";

    if (profiles.length === 0) {
      listEl.innerHTML = `
        <div style="padding:18px;text-align:center;background:#181c22;border:1px dashed rgba(236,194,70,0.3);border-radius:8px;color:#9ba3b5;font-size:12.5px;">
          Nenhum perfil salvo neste servidor ainda.<br>
          Clique na aba <strong style="color:#ecc246;">Criar Novo Perfil</strong> acima para inaugurar seu Cofre C.R.I.S.
        </div>
      `;
      return profiles;
    }

    profiles.forEach(prof => {
      const isCurrent = state.userProfile && state.userProfile.id === prof.id;
      const card = document.createElement("div");
      card.className = `stitch-saved-profile-card ${isCurrent ? "active-current" : ""}`;
      card.dataset.profileId = prof.id;

      card.innerHTML = `
        <div class="stitch-sp-left">
          <div class="stitch-sp-avatar">
            <img src="${prof.avatar || "assets/thumbnails/arthur_cervero.webp"}" alt="${prof.codename}">
          </div>
          <div class="stitch-sp-meta">
            <div class="stitch-sp-name-row">
              <span class="stitch-sp-name">${prof.codename}</span>
              ${prof.hasPin ? '<span class="material-symbols-outlined" style="font-size:15px;color:#ecc246;" title="Protegido por PIN">lock</span>' : ''}
              ${isCurrent ? '<span class="stitch-class-mini-pill" style="background:rgba(0,218,243,0.18);color:#00daf3;">ATIVO</span>' : ''}
            </div>
            <span class="stitch-sp-sub">${prof.rank || "Investigador"}</span>
            <div class="stitch-sp-counts">
              <span>${prof.agentsCount || 0} Ficha(s)</span>
              <span>•</span>
              <span>${prof.campaignsCount || 0} Mesa(s) GM</span>
            </div>
          </div>
        </div>
        <button type="button" class="btn-ordo-primary" style="padding:7px 14px;font-size:12px;">
          <span class="material-symbols-outlined" style="font-size:16px;">login</span> Entrar
        </button>
      `;

      card.addEventListener("click", () => attemptLoginSavedProfile(prof));
      listEl.appendChild(card);
    });

    return profiles;
  }

  async function attemptLoginSavedProfile(profSummary, explicitSecret = "") {
    const savedToken = getSessionTokenForProfile(profSummary.id);
    const body = {
      profileId: profSummary.id,
      sessionToken: savedToken
    };
    if (explicitSecret) {
      if (explicitSecret.toUpperCase().startsWith("ORDO-")) {
        body.recoveryKey = explicitSecret.trim().toUpperCase();
      } else {
        body.pin = explicitSecret.trim();
      }
    }

    try {
      const res = await fetch("/api/profiles/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.status === 401 && data?.requiresPin) {
        pendingPinProfileTarget = profSummary;
        const pinBox = document.getElementById("welcome-pin-challenge-box");
        const pinTitle = document.getElementById("welcome-pin-target-name");
        const pinInput = document.getElementById("welcome-login-pin-input");
        if (pinTitle) pinTitle.textContent = `DESBLOQUEAR PERFIL: ${profSummary.codename.toUpperCase()}`;
        if (pinBox) pinBox.style.display = "block";
        if (pinInput) {
          if (explicitSecret) {
            playTacticalBeep("alert");
            showToast("PIN ou Chave de Recuperação incorretos!", "error");
          }
          pinInput.value = "";
          pinInput.focus();
        }
        return;
      }
      if (res.ok && data && data.success) {
        document.getElementById("welcome-pin-challenge-box")?.style.setProperty("display", "none");
        document.getElementById("modal-welcome")?.classList.remove("active");
        applyLoadedProfileRecord(data, true);
        checkForInviteParam();
      } else {
        showToast(data?.error || "Falha ao carregar perfil.", "error");
      }
    } catch (err) {
      showToast("Erro de conexão ao acessar o Cofre de Perfis.", "error");
    }
  }

  function initUserProfile() {
    try {
      const saved = localStorage.getItem("ordo_user_profile");
      if (saved) {
        state.userProfile = JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Erro ao ler ordo_user_profile:", e);
    }

    if (!state.userProfile || !state.userProfile.id || !state.userProfile.codename) {
      state.userProfile = null;
      setTimeout(() => {
        openWelcomeModal(false);
      }, 150);
    }
  }

  async function openWelcomeModal(allowClose = false) {
    const modal = document.getElementById("modal-welcome");
    const closeBtn = document.getElementById("btn-close-welcome");
    const nameInput = document.getElementById("welcome-name-input");
    const pinCreateInput = document.getElementById("welcome-pin-create-input");
    const grid = document.getElementById("welcome-avatars-grid");
    const previewImg = document.getElementById("welcome-preview-img");

    if (!modal) return;
    if (closeBtn) closeBtn.style.display = (allowClose || Boolean(state.userProfile?.id)) ? "inline-flex" : "none";

    tempWelcomeAvatar = "assets/thumbnails/arthur_cervero.webp";
    if (previewImg) previewImg.src = tempWelcomeAvatar;
    if (nameInput) nameInput.value = "";
    if (pinCreateInput) pinCreateInput.value = "";

    document.querySelectorAll(".stitch-vault-tab").forEach(btn => {
      btn.onclick = () => {
        switchVaultTab(btn.dataset.vaultTab);
        playTacticalBeep("click");
      };
    });

    if (grid) {
      grid.innerHTML = "";
      CANONICAL_PORTRAITS.forEach(p => {
        const btn = document.createElement("div");
        btn.className = `profile-preset-btn ${p.path === tempWelcomeAvatar ? "selected" : ""}`;
        btn.title = p.name;
        btn.innerHTML = `<img src="${p.path}" alt="${p.name}">`;
        btn.onclick = () => {
          tempWelcomeAvatar = p.path;
          if (previewImg) previewImg.src = p.path;
          grid.querySelectorAll(".profile-preset-btn").forEach(b => b.classList.remove("selected"));
          btn.classList.add("selected");
          playTacticalBeep("click");
        };
        grid.appendChild(btn);
      });
    }

    const fileInput = document.getElementById("welcome-upload-file");
    const triggerBtn = document.getElementById("btn-welcome-upload-trigger");
    if (fileInput && triggerBtn) {
      triggerBtn.onclick = () => fileInput.click();
      fileInput.onchange = async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          showToast("Arquivo muito grande. O limite é de 5MB.", "warning");
          return;
        }
        const reader = new FileReader();
        reader.onload = async ev => {
          tempWelcomeAvatar = await uploadImageIfBase64(ev.target.result);
          if (previewImg) previewImg.src = tempWelcomeAvatar;
          grid?.querySelectorAll(".profile-preset-btn").forEach(b => b.classList.remove("selected"));
          playTacticalBeep("action");
          showToast("Foto armazenada com sucesso!", "info");
        };
        reader.readAsDataURL(file);
      };
    }

    modal.classList.add("active");
    const profiles = await refreshSavedProfilesListInWelcome();
    if (profiles.length > 0) {
      switchVaultTab("saved");
    } else {
      switchVaultTab("create");
      setTimeout(() => nameInput?.focus(), 200);
    }
  }

  async function confirmWelcome() {
    const nameInput = document.getElementById("welcome-name-input");
    const pinInput = document.getElementById("welcome-pin-create-input");
    const modal = document.getElementById("modal-welcome");
    let name = (nameInput && nameInput.value.trim()) || "";

    if (!name) {
      const rnd = Math.floor(100 + Math.random() * 900);
      name = `Investigador #${rnd}`;
    }

    const rawPin = (pinInput && pinInput.value.trim()) || "";
    const newUserId = "usr_" + Math.random().toString(36).substring(2, 9);

    const newProfile = {
      id: newUserId,
      codename: name,
      rank: "Investigador // NEX 5%",
      avatar: tempWelcomeAvatar || "assets/thumbnails/arthur_cervero.webp"
    };

    // Novo perfil inicia com fichas limpas próprias (sem misturar com conta anterior)
    state.userProfile = newProfile;
    state.userCharacters = [];
    localStorage.setItem("ordo_user_characters", JSON.stringify([]));

    try {
      const res = await fetch("/api/profiles/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: newProfile,
          pin: rawPin,
          characters: [],
          campaigns: state.campaigns || []
        })
      });
      if (res.ok) {
        const reg = await res.json();
        if (reg && reg.success) {
          state.userProfile = reg.profile;
          setSessionTokenForProfile(reg.profile.id, reg.sessionToken, reg.recoveryKey);
        }
      }
    } catch (_) {}

    localStorage.setItem("ordo_user_profile", JSON.stringify(state.userProfile));
    renderUserProfile();
    renderAgentsGrid();
    renderCampaigns();
    renderTicker();

    if (modal) modal.classList.remove("active");

    playTacticalBeep("success");
    showToast(`Perfil <strong>${state.userProfile.codename}</strong> criado e salvo no Cofre da Ordo Realitas!`, "success", 4500);

    checkForInviteParam();
  }

  function saveUserProfile() {
    try {
      localStorage.setItem("ordo_user_profile", JSON.stringify(state.userProfile));
    } catch (e) {
      console.warn("Erro ao salvar ordo_user_profile:", e);
    }
    scheduleProfileCloudSync();
  }

  function loadUserCharacters() {
    try {
      const saved = localStorage.getItem("ordo_user_characters");
      if (saved) {
        state.userCharacters = JSON.parse(saved);
        if (!Array.isArray(state.userCharacters)) {
          state.userCharacters = Object.values(state.userCharacters);
        }
        state.userCharacters = state.userCharacters.filter(c => c && c.id && c.id !== "agente_celular");
      } else {
        state.userCharacters = [];
      }
    } catch (e) {
      console.warn("Erro ao ler ordo_user_characters:", e);
      state.userCharacters = [];
    }
  }

  function saveUserCharacters() {
    try {
      if (state.userProfile?.id) {
        state.userCharacters.forEach(c => {
          if (c) c.ownerProfileId = state.userProfile.id;
        });
      }
      localStorage.setItem("ordo_user_characters", JSON.stringify(state.userCharacters));
      state.userCharacters.forEach(char => {
        if (char && char.id) {
          localStorage.setItem(`cris_char_${char.id}`, JSON.stringify(char));
        }
      });
    } catch (e) {
      console.warn("Erro ao salvar ordo_user_characters:", e);
    }
    scheduleProfileCloudSync();
  }

  function loadCampaigns() {
    try {
      const saved = localStorage.getItem("ordem_vtt_campaigns_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.campaigns = parsed;
        } else {
          state.campaigns = [...DEFAULT_CAMPAIGNS];
        }
      } else {
        state.campaigns = [...DEFAULT_CAMPAIGNS];
      }
    } catch (e) {
      console.warn("Erro ao ler campanhas:", e);
      state.campaigns = [...DEFAULT_CAMPAIGNS];
    }

    // Remove campanhas de teste ou duplicadas osnf_* antigas
    state.campaigns = state.campaigns.filter(c => c && c.id !== "camp_test_gm" && !(String(c.id).startsWith("osnf_") && c.name === "O Segredo na Floresta"));

    // Garante que todas as campanhas canônicas da Ordem estejam sempre presentes com ID e Código oficiais
    DEFAULT_CAMPAIGNS.forEach(defCamp => {
      const idx = state.campaigns.findIndex(c => c.id === defCamp.id || (c.code && defCamp.code && c.code.toUpperCase() === defCamp.code.toUpperCase()));
      if (idx === -1) {
        state.campaigns.push(Object.assign({}, defCamp));
      } else {
        state.campaigns[idx] = Object.assign({}, state.campaigns[idx], {
          id: defCamp.id,
          code: defCamp.code,
          name: defCamp.name
        });
      }
    });

    // Garante que cada campanha possua código de convite único
    state.campaigns.forEach(c => {
      if (!c.code) {
        c.code = generateInviteCode();
      }
      if (!c.players) c.players = [];
    });
    saveCampaigns();
  }

  function saveCampaigns() {
    try {
      localStorage.setItem("ordem_vtt_campaigns_list", JSON.stringify(state.campaigns));
    } catch (e) {
      console.warn("Erro ao salvar campanhas:", e);
    }
    scheduleProfileCloudSync();
  }

  async function syncCampaignsFromServer() {
    try {
      const res = await fetch("/api/campaigns");
      if (res.ok) {
        const sList = await res.json();
        if (Array.isArray(sList) && sList.length > 0) {
          let hasChanges = false;
          sList.forEach(sc => {
            const idx = state.campaigns.findIndex(c => c.id === sc.id || (c.code && sc.code && c.code.toUpperCase() === sc.code.toUpperCase()));
            if (idx === -1) {
              state.campaigns.push(sc);
              hasChanges = true;
            } else {
              state.campaigns[idx] = Object.assign({}, sc, state.campaigns[idx]);
              // Dono da mesa é decidido pelo servidor: sempre prevalece sobre o cache local
              if (sc.gm_id && state.campaigns[idx].gm_id !== sc.gm_id) {
                state.campaigns[idx].gm_id = sc.gm_id;
                state.campaigns[idx].creatorId = sc.creatorId || sc.gm_id;
                state.campaigns[idx].creatorName = sc.creatorName || state.campaigns[idx].creatorName;
                hasChanges = true;
              }
            }
          });
          if (hasChanges) {
            saveCampaigns();
            renderCampaigns();
          }
        }
      }
    } catch (err) {
      console.warn("syncCampaignsFromServer error:", err);
    }
  }

  function generateInviteCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "ORD-";
    for (let i = 0; i < 3; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // =========================================================================
  // 4. EFEITOS SONOROS TÁTICOS (WEB AUDIO API SINTÉTICO)
  // =========================================================================

  let audioCtx = null;

  function playTacticalBeep(type = "beep") {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === "click") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "step") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(880, now + 0.04);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === "alert") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.setValueAtTime(180, now + 0.1);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch (_) {
      // Ignora erro se áudio estiver desativado pelo navegador
    }
  }

  // =========================================================================
  // 5. TOAST NOTIFICATIONS
  // =========================================================================

  function showToast(message, type = "normal", duration = 3500) {
    const container = document.getElementById("lobby-toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `lobby-toast ${type === "success" ? "toast-success" : type === "error" ? "toast-error" : ""}`;
    toast.innerHTML = message;

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 350);
    }, duration);
  }

  // =========================================================================
  // 6. RENDERIZAÇÃO DA INTERFACE PRINCIPAL
  // =========================================================================

  function renderUserProfile() {
    const nameEl = document.getElementById("user-codename");
    const rankEl = document.getElementById("user-rank");
    const avatarImg = document.getElementById("user-avatar-img");

    if (state.userProfile) {
      if (nameEl) nameEl.textContent = state.userProfile.codename;
      if (rankEl) rankEl.textContent = state.userProfile.rank;
      if (avatarImg) avatarImg.src = state.userProfile.avatar;
    } else {
      if (nameEl) nameEl.textContent = "Identificando...";
      if (rankEl) rankEl.textContent = "Clique para Credenciar";
      if (avatarImg) avatarImg.src = "assets/thumbnails/arthur_cervero.webp";
    }
  }

  function renderTunnelStatus() {
    const badge = document.getElementById("tunnel-status-badge");
    const dot = document.getElementById("tunnel-pulse-dot");
    const text = document.getElementById("tunnel-status-text");
    if (!badge || !text || !dot) return;

    // Detecta túnel por query param ou localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const queryTunnel = urlParams.get("tunnel") || urlParams.get("cf");
    const savedTunnel = localStorage.getItem("ordo_cloudflare_tunnel");
    const tunnelUrl = queryTunnel || savedTunnel;

    if (tunnelUrl) {
      dot.className = "tunnel-pulse-dot";
      text.textContent = `Túnel Ativo: ${tunnelUrl.replace(/^https?:\/\//, "").substring(0, 24)}...`;
      badge.title = `Túnel Cloudflare Ativo: ${tunnelUrl} (Clique para copiar link direto)`;
      badge.dataset.tunnelUrl = tunnelUrl;
    } else {
      dot.className = "tunnel-pulse-dot local-mode";
      text.textContent = "Rede Local (Porta 8080)";
      badge.title = "Servidor local. Clique para configurar URL pública de túnel Cloudflare.";
      delete badge.dataset.tunnelUrl;
    }
  }

  async function checkBackendTunnelAndStatus() {
    try {
      const resp = await fetch("/api/status");
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.tunnel && json.tunnel.active && json.tunnel.url) {
          localStorage.setItem("ordo_cloudflare_tunnel", json.tunnel.url);
          renderTunnelStatus();
        }
      }
    } catch (_) {
      // Backend offline ou modo estático sem servidor Node/Bun
    }
  }

  function renderTicker() {
    const agentsCount = document.getElementById("ticker-agents-count");
    const campaignsCount = document.getElementById("ticker-campaigns-count");
    const clockEl = document.getElementById("ticker-clock");

    if (agentsCount) agentsCount.textContent = state.userCharacters.length;
    if (campaignsCount) campaignsCount.textContent = state.campaigns.length;

    if (clockEl) {
      const now = new Date();
      const pad = n => String(n).padStart(2, "0");
      const dStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} UTC-3`;
      clockEl.textContent = dStr;
    }
  }

  // =========================================================================
  // 7. RENDERIZAÇÃO DE AGENTES (MEUS AGENTES)
  // =========================================================================

  function renderAgentsGrid() {
    const grid = document.getElementById("agents-grid");
    const badge = document.getElementById("agents-badge-count");
    if (!grid) return;

    if (badge) badge.textContent = state.userCharacters.length;
    grid.innerHTML = "";

    // Se o usuário não tiver agentes cadastrados: Estado Vazio Acolhedor
    if (!state.userCharacters || state.userCharacters.length === 0) {
      grid.innerHTML = `
        <div class="empty-state-card">
          <div class="empty-state-icon">📋</div>
          <h3 class="empty-state-title">NENHUM AGENTE CADASTRADO NO TERMINAL</h3>
          <p class="empty-state-desc">
            O Paranormal avança enquanto a Ordo Realitas precisa de novos olhos e braços no front.
            Recrute seu primeiro agente para iniciar missões, distribuir atributos e alocá-lo em operações táticas.
          </p>
          <div class="empty-actions-row">
            <button id="btn-empty-recruit" class="btn-ordo-primary">
              <span>➕ Recrutar Novo Agente / Criar Ficha</span>
            </button>
            <button id="btn-empty-import" class="btn-ordo-secondary">
              <span>⚡ Importar Agentes Canônicos (Arthur, Joui, Dante...)</span>
            </button>
          </div>
        </div>
      `;

      document.getElementById("btn-empty-recruit")?.addEventListener("click", () => {
        playTacticalBeep("click");
        openCreatorModal();
      });

      document.getElementById("btn-empty-import")?.addEventListener("click", () => {
        playTacticalBeep("click");
        importCanonicalPresetAgents();
      });

      return;
    }

    // Renderiza cada card de agente
    state.userCharacters.forEach(agent => {
      const card = createAgentCardElement(agent);
      grid.appendChild(card);
    });
  }

  function createAgentCardElement(agent) {
    const card = document.createElement("div");
    const classLower = (agent.className || "Combatente").toLowerCase();
    card.className = `agent-card class-${classLower}`;
    card.dataset.agentId = agent.id;

    // Resolução de status de campanha
    const isAllocated = Boolean(agent.campaignId);
    const campaignName = agent.campaignName || getCampaignNameById(agent.campaignId);

    // Extrai atributos para o pentagrama compacto
    const attrs = agent.attributesMap || {
      AGI: agent.attributes?.dex || 1,
      FOR: agent.attributes?.str || 1,
      INT: agent.attributes?.int || 1,
      PRE: agent.attributes?.pre || 1,
      VIG: agent.attributes?.con || 1
    };

    const pv = agent.currentPv ?? agent.hp ?? 20;
    const maxPv = agent.maxPv ?? agent.max_hp ?? pv;
    const san = agent.currentSan ?? agent.san ?? 20;
    const maxSan = agent.maxSan ?? agent.max_san ?? san;
    const pe = agent.currentPe ?? agent.pe ?? 5;
    const maxPe = agent.maxPe ?? agent.max_pe ?? pe;

    const pvPct = Math.min(100, Math.max(0, (pv / (maxPv || 1)) * 100));
    const sanPct = Math.min(100, Math.max(0, (san / (maxSan || 1)) * 100));
    const pePct = Math.min(100, Math.max(0, (pe / (maxPe || 1)) * 100));

    // Código de matrícula tático (#01-AC)
    const initials = (agent.name || "AG").trim().split(/\s+/).map(p => p[0] || "").join("").slice(0, 2).toUpperCase();
    const idxNum = String((state.userCharacters.indexOf(agent) + 1) || 1).padStart(2, "0");
    const agentCodeTag = `#${idxNum}-${initials}`;
    const isOccultist = classLower.includes("ocult");
    const statusText = isAllocated ? (isOccultist ? "Paranormal Ativo" : "Em Campo") : "Em Reserva";
    const statusClass = isAllocated ? (isOccultist ? "status-occult" : "status-active") : "status-reserve";
    const deployIcon = isAllocated ? (isOccultist ? "auto_fix_high" : "swords") : "hourglass_empty";
    const deployPill = isAllocated ? (isOccultist ? "EM RITUAL" : "ATIVO") : "LIVRE";
    const nexLabel = String(agent.nex || "5%").toUpperCase().startsWith("NEX") ? agent.nex : `NEX ${agent.nex || "5%"}`;

    const attrColor = (key, val) => {
      const n = Number(val) || 0;
      if (key === "INT" && n >= 3) return "attr-cyan";
      if (key === "PRE" && n >= 4) return isOccultist ? "attr-purple" : "attr-gold";
      if ((key === "AGI" || key === "FOR" || key === "VIG") && n >= 3) return key === "AGI" && n >= 4 ? "attr-cyan" : "attr-gold";
      return "";
    };

    card.innerHTML = `
      <div class="stitch-card-corner-glow"></div>
      <div class="stitch-agent-body">
        <!-- Linha de Status & NEX -->
        <div class="stitch-agent-top-row">
          <span class="stitch-nex-badge">${nexLabel}</span>
          <span class="stitch-status-pill ${statusClass}">
            <span class="stitch-status-dot"></span>
            ${statusText}
          </span>
        </div>

        <!-- Cabeçalho do Agente -->
        <div class="stitch-agent-profile">
          <div class="stitch-agent-avatar">
            <img src="${agent.image || agent.sheetPictureURL || 'assets/thumbnails/arthur_cervero.webp'}" alt="${agent.name}">
            <span class="stitch-avatar-code">${agentCodeTag}</span>
          </div>
          <div class="stitch-agent-identity">
            <h3 class="agent-name" title="${agent.name}">${agent.name}</h3>
            <span class="stitch-agent-class ${classLower}">${agent.className || 'Combatente'}</span>
            <span class="stitch-agent-origin" title="Origem">Origem: ${agent.origin || agent.backgroundName || 'Investigador'}</span>
          </div>
        </div>

        <!-- Box de Alocação em Missão -->
        <div class="stitch-deploy-box ${isAllocated ? (isOccultist ? 'deploy-occult' : 'deploy-active') : 'deploy-reserve'}">
          <div class="stitch-deploy-left">
            <span class="stitch-deploy-dot"></span>
            <span class="material-symbols-outlined stitch-deploy-ico">${deployIcon}</span>
            <span class="stitch-deploy-text">${isAllocated ? `Alocado: ${campaignName}` : 'Disponível no Quartel'}</span>
          </div>
          <span class="stitch-deploy-pill">${deployPill}</span>
        </div>

        <!-- Barras Vitais (PV, SAN, PE) -->
        <div class="stitch-vitals-stack">
          <div class="vital-bar-item">
            <div class="vital-labels">
              <span class="vital-lbl-name lbl-pv"><span class="v-dot dot-pv"></span>PV (VIDA)</span>
              <span class="vital-lbl-val">${pv} / ${maxPv}</span>
            </div>
            <div class="vital-track"><div class="vital-fill fill-pv" style="width: ${pvPct}%;"></div></div>
          </div>
          <div class="vital-bar-item">
            <div class="vital-labels">
              <span class="vital-lbl-name lbl-san"><span class="v-dot dot-san"></span>SAN (SANIDADE)</span>
              <span class="vital-lbl-val">${san} / ${maxSan}</span>
            </div>
            <div class="vital-track"><div class="vital-fill fill-san" style="width: ${sanPct}%;"></div></div>
          </div>
          <div class="vital-bar-item">
            <div class="vital-labels">
              <span class="vital-lbl-name lbl-pe"><span class="v-dot dot-pe"></span>PE (ESFORÇO)</span>
              <span class="vital-lbl-val">${pe} / ${maxPe}</span>
            </div>
            <div class="vital-track"><div class="vital-fill fill-pe" style="width: ${pePct}%;"></div></div>
          </div>
        </div>

        <!-- Faixa Horizontal de Atributos (AGI / FOR / INT / PRE / VIG) -->
        <div class="stitch-attrs-strip">
          <div class="stitch-attr-cell"><span class="attr-k">AGI</span><span class="attr-v ${attrColor('AGI', attrs.AGI)}">${attrs.AGI ?? 1}</span></div>
          <div class="stitch-attr-cell"><span class="attr-k">FOR</span><span class="attr-v ${attrColor('FOR', attrs.FOR)}">${attrs.FOR ?? 1}</span></div>
          <div class="stitch-attr-cell"><span class="attr-k">INT</span><span class="attr-v ${attrColor('INT', attrs.INT)}">${attrs.INT ?? 1}</span></div>
          <div class="stitch-attr-cell"><span class="attr-k">PRE</span><span class="attr-v ${attrColor('PRE', attrs.PRE)}">${attrs.PRE ?? 1}</span></div>
          <div class="stitch-attr-cell"><span class="attr-k">VIG</span><span class="attr-v ${attrColor('VIG', attrs.VIG)}">${attrs.VIG ?? 1}</span></div>
        </div>
      </div>

      <!-- Footer de Ações Stitch -->
      <div class="card-actions-row stitch-agent-footer">
        <button class="btn-card-dossier" data-action="sheet" title="Abrir Ficha Completa Editável" style="background:rgba(0,218,243,0.12);border-color:rgba(0,218,243,0.4);color:#8aefff;">
          <span class="material-symbols-outlined">assignment</span>
          <span>Ficha</span>
        </button>
        <button class="btn-card-dossier" data-action="dossier" title="Abrir Resumo / Dossiê C.R.I.S">
          <span class="material-symbols-outlined">visibility</span>
          <span>Dossiê</span>
        </button>
        <button class="btn-card-alloc ${isAllocated ? 'is-allocated' : 'is-free'}" data-action="allocate" title="${isAllocated ? 'Remanejar de Missão' : 'Alocar em Operação Ativa'}">
          <span class="material-symbols-outlined">${isAllocated ? 'sync_alt' : 'add_circle'}</span>
          <span>${isAllocated ? 'Mudar' : 'Alocar'}</span>
        </button>
        <button class="btn-card-icon" data-action="portraits" title="Alterar Retratos (Padrão e Estados)">
          <span class="material-symbols-outlined">photo_camera</span>
        </button>
        <button class="btn-card-icon delete-btn" data-action="delete" title="Arquivar / Excluir Agente">
          <span class="material-symbols-outlined">delete</span>
        </button>
      </div>
    `;

    // Eventos de Ação do Card
    card.querySelector('[data-action="sheet"]')?.addEventListener("click", () => {
      playTacticalBeep("click");
      openAgentFullSheet(agent);
    });

    card.querySelector('[data-action="dossier"]')?.addEventListener("click", () => {
      playTacticalBeep("click");
      openDossierModal(agent);
    });

    card.querySelector('[data-action="allocate"]')?.addEventListener("click", () => {
      playTacticalBeep("click");
      promptAgentAllocation(agent);
    });

    card.querySelector('[data-action="portraits"]')?.addEventListener("click", () => {
      playTacticalBeep("click");
      openAgentPortraitsModal(agent);
    });

    card.querySelector('[data-action="delete"]')?.addEventListener("click", () => {
      playTacticalBeep("alert");
      confirmDeleteAgent(agent);
    });

    return card;
  }

  function buildCompactPentagramSvg(attrs) {
    // Coordenadas calculadas para pentagrama em viewBox 160 x 140
    // Vertices: AGI(80, 20), FOR(34, 54), INT(126, 54), PRE(110, 110), VIG(50, 110)
    const pAGI = { x: 80, y: 20 };
    const pFOR = { x: 34, y: 54 };
    const pINT = { x: 126, y: 54 };
    const pPRE = { x: 110, y: 110 };
    const pVIG = { x: 50, y: 110 };

    return `
      <svg viewBox="0 0 160 135" class="compact-pentagram-svg">
        <circle cx="80" cy="67" r="54" class="penta-bg-circle" />
        <polygon points="${pAGI.x},${pAGI.y} ${pPRE.x},${pPRE.y} ${pFOR.x},${pFOR.y} ${pINT.x},${pINT.y} ${pVIG.x},${pVIG.y}" class="penta-line" fill="none" />
        
        <!-- Nó AGI -->
        <circle cx="${pAGI.x}" cy="${pAGI.y}" r="12" class="penta-node-circle" />
        <text x="${pAGI.x}" y="${pAGI.y}" class="penta-val-text">${attrs.AGI ?? 1}</text>
        <text x="${pAGI.x}" y="${pAGI.y - 13}" class="penta-lbl-text">AGI</text>

        <!-- Nó FOR -->
        <circle cx="${pFOR.x}" cy="${pFOR.y}" r="12" class="penta-node-circle" />
        <text x="${pFOR.x}" y="${pFOR.y}" class="penta-val-text">${attrs.FOR ?? 1}</text>
        <text x="${pFOR.x - 14}" y="${pFOR.y - 2}" class="penta-lbl-text">FOR</text>

        <!-- Nó INT -->
        <circle cx="${pINT.x}" cy="${pINT.y}" r="12" class="penta-node-circle" />
        <text x="${pINT.x}" y="${pINT.y}" class="penta-val-text">${attrs.INT ?? 1}</text>
        <text x="${pINT.x + 14}" y="${pINT.y - 2}" class="penta-lbl-text">INT</text>

        <!-- Nó VIG -->
        <circle cx="${pVIG.x}" cy="${pVIG.y}" r="12" class="penta-node-circle" />
        <text x="${pVIG.x}" y="${pVIG.y}" class="penta-val-text">${attrs.VIG ?? 1}</text>
        <text x="${pVIG.x}" y="${pVIG.y + 16}" class="penta-lbl-text">VIG</text>

        <!-- Nó PRE -->
        <circle cx="${pPRE.x}" cy="${pPRE.y}" r="12" class="penta-node-circle" />
        <text x="${pPRE.x}" y="${pPRE.y}" class="penta-val-text">${attrs.PRE ?? 1}</text>
        <text x="${pPRE.x}" y="${pPRE.y + 16}" class="penta-lbl-text">PRE</text>
      </svg>
    `;
  }

  function getCampaignNameById(cId) {
    if (!cId) return "";
    const camp = state.campaigns.find(c => c.id === cId);
    return camp ? camp.name : cId;
  }

  // =========================================================================
  // 8. RENDERIZAÇÃO DE CAMPANHAS (MINHAS OPERAÇÕES)
  // =========================================================================

  function renderCampaigns() {
    const gmGrid = document.getElementById("gm-campaigns-grid");
    const playerGrid = document.getElementById("player-campaigns-grid");
    if (!gmGrid || !playerGrid) return;

    gmGrid.innerHTML = "";
    playerGrid.innerHTML = "";

    const currentUserId = state.userProfile?.id;

    // Subseção 1: Campanhas que Mestro (GM)
    // Mostra operações oficiais ainda sem dono e operações cujo Mestre é este usuário
    const gmCampaigns = state.campaigns.filter(camp => {
      const owner = camp.gm_id || camp.creatorId;
      return !owner || owner === "master" || (currentUserId && owner === currentUserId);
    });

    if (gmCampaigns.length === 0) {
      gmGrid.innerHTML = `
        <div class="empty-state-card" style="grid-column: 1 / -1; padding: 22px; text-align: center;">
          <div style="font-size: 26px; margin-bottom: 8px;">🎲</div>
          <h4 style="color: var(--gold-bright); font-family: var(--font-display); font-size: 14px; margin-bottom: 6px;">NENHUMA OPERAÇÃO SOB SEU COMANDO</h4>
          <p style="color: var(--text-muted); font-size: 13px; line-height: 1.5; max-width: 500px; margin: 0 auto 14px auto;">
            Você ainda não criou nenhuma operação como Mestre.<br>Se você for conduzir uma mesa, clique em <strong>Nova Operação</strong> para criar uma missão e gerar um código de convite para os seus jogadores.
          </p>
          <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
            <button id="btn-gm-empty-create" class="btn-ordo-primary" style="font-size: 12px; padding: 8px 16px;">
              <span>➕ Criar Nova Operação</span>
            </button>
            <button id="btn-gm-adopt-sample" class="btn-ordo-secondary" style="font-size: 12px; padding: 8px 16px;">
              <span>📦 Adotar Operação de Exemplo (OSNF)</span>
            </button>
          </div>
        </div>
      `;
      document.getElementById("btn-gm-empty-create")?.addEventListener("click", () => {
        playTacticalBeep("click");
        openNewCampaignModal();
      });
      document.getElementById("btn-gm-adopt-sample")?.addEventListener("click", () => {
        playTacticalBeep("click");
        adoptSampleCampaignAsGm();
      });
    } else {
      gmCampaigns.forEach(camp => {
        const card = createGmCampaignCard(camp);
        gmGrid.appendChild(card);
      });
    }

    // Subseção 2: Campanhas que Participo (Player)
    // Filtra campanhas que possuem agentes alocados do usuário
    const joinedCampaigns = [];
    state.userCharacters.forEach(char => {
      if (char.campaignId) {
        const camp = state.campaigns.find(c => c.id === char.campaignId || c.code === char.campaignId);
        if (camp && !joinedCampaigns.some(jc => jc.campaign.id === camp.id && jc.agent.id === char.id)) {
          joinedCampaigns.push({ campaign: camp, agent: char });
        }
      }
    });

    if (joinedCampaigns.length === 0) {
      playerGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 24px; background: rgba(16,21,32,0.5); border: 1px dashed rgba(255,255,255,0.1); border-radius: var(--radius-md); text-align: center; color: var(--text-muted); font-size: 13px;">
          Você ainda não alocou nenhum agente em missões ativas como jogador.<br>
          Insira o código de convite do seu Mestre (ex: <strong>ORD-772</strong>) no campo acima ou clique em <strong>⚔️ Alocar</strong> em um de seus agentes.
        </div>
      `;
    } else {
      joinedCampaigns.forEach(({ campaign, agent }) => {
        const card = createPlayerCampaignCard(campaign, agent);
        playerGrid.appendChild(card);
      });
    }
  }

  function adoptSampleCampaignAsGm() {
    if (!state.userProfile || !state.userProfile.id) {
      openWelcomeModal();
      return;
    }
    const sample = {
      id: "osnf_" + Math.random().toString(36).substring(2, 7),
      name: "O Segredo na Floresta",
      code: "ORD-" + Math.floor(100 + Math.random() * 900),
      active_scenario_id: "chale_carpazinha",
      active_scenario_title: "Chalé de Carpazinha (Interior)",
      game_mode: "comum",
      gm_id: state.userProfile.id,
      creatorId: state.userProfile.id,
      creatorName: state.userProfile.codename,
      players: []
    };
    state.campaigns.unshift(sample);
    saveCampaigns();
    renderCampaigns();
    renderTicker();
    playTacticalBeep("success");
    showToast(`📦 Operação <strong>${sample.name}</strong> adotada sob seu comando como Mestre! Código: <strong>${sample.code}</strong>`, "success", 5000);
  }

  function createGmCampaignCard(camp) {
    const card = document.createElement("div");
    card.className = "campaign-card stitch-op-card";
    const isHorror = camp.game_mode === "sobrevivendo_ao_horror";
    const modeClass = isHorror ? "mode-horror" : "mode-comum";
    const modeLabel = isHorror ? "Sobrevivência ao Horror" : "Modo Comum";
    const playerCount = (camp.players || []).length;
    const scenarioTitle = camp.active_scenario_title || camp.active_scenario_id || "Chalé de Carpazinha";
    const activeScen = (camp.scenarios || []).find(s => s.id === camp.active_scenario_id) || (camp.scenarios || [])[0];
    const mapBg = activeScen?.map_image || "assets/maps/mansao_interior.webp";

    card.innerHTML = `
      <div class="stitch-op-bg" style="background-image: url('${mapBg}');"></div>
      <div class="stitch-op-content">
        <div class="stitch-op-top-row">
          <div class="stitch-op-badges">
            <span class="campaign-code-pill stitch-code-gold" data-code="${camp.code}" title="Clique para copiar o código">
              <span>${camp.code}</span>
              <span class="material-symbols-outlined">content_copy</span>
            </span>
            <span class="campaign-mode-badge ${modeClass}">${modeLabel}</span>
          </div>
          <div class="stitch-op-online-pill ${isHorror ? 'is-alert' : ''}">
            <span class="online-dot"></span>
            <span>${playerCount} Agente${playerCount === 1 ? '' : 's'}</span>
          </div>
        </div>

        <h4 class="campaign-name">${camp.name}</h4>
        <p class="stitch-op-scenario">
          <span class="material-symbols-outlined">map</span>
          <span>Cenário Ativo: ${scenarioTitle}</span>
        </p>

        <div class="stitch-op-squad-bar">
          <span class="squad-lbl">ESQUADRÃO:</span>
          <span class="squad-count">${playerCount > 0 ? `${playerCount} investigador${playerCount === 1 ? '' : 'es'} vinculado${playerCount === 1 ? '' : 's'}` : 'Aguardando mobilização'}</span>
          <span class="squad-membrane ${isHorror ? 'is-critical' : ''}">${isHorror ? 'Membrana: 0.45 // CRÍTICO' : 'Membrana: 0.82'}</span>
        </div>
      </div>

      <div class="campaign-actions-row stitch-op-actions">
        <a href="tabletop.html?campaign=${camp.id}&role=gm&user=${encodeURIComponent(state.userProfile?.id || '')}" class="btn-open-mesa stitch-btn-gm" title="Abrir Mesa Tática como Mestre">
          <span class="material-symbols-outlined">table_bar</span>
          <span>Mestrar (Mesa Tática)</span>
        </a>
        <button class="btn-join-as-player stitch-btn-op-ghost" data-code="${camp.code}" title="Entrar nesta operação como Jogador com um de seus Agentes">
          <span class="material-symbols-outlined">person_play</span>
          <span>Jogar</span>
        </button>
        <button class="btn-copy-invite btn-copy-link-only stitch-btn-op-ghost" data-code="${camp.code}" title="Copiar Link de Convite para Jogadores">
          <span class="material-symbols-outlined">share</span>
          <span>Convite</span>
        </button>
        <button class="btn-delete-campaign stitch-btn-op-icon" data-camp-id="${camp.id}" title="Encerrar e Excluir Operação">
          <span class="material-symbols-outlined">delete</span>
        </button>
      </div>
    `;

    card.querySelector('.campaign-code-pill')?.addEventListener("click", () => {
      copyToClipboard(camp.code, "Código de convite copiado!");
    });

    card.querySelector('.btn-join-as-player')?.addEventListener("click", () => {
      playTacticalBeep("click");
      handleInviteCode(camp.code);
    });

    card.querySelector('.btn-copy-link-only')?.addEventListener("click", () => {
      const inviteUrl = buildInviteUrl(camp.code);
      copyToClipboard(inviteUrl, "Link de convite para jogadores copiado para a área de transferência!");
    });

    card.querySelector('.btn-delete-campaign')?.addEventListener("click", async () => {
      const confirmed = window.confirm(`⚠️ CONFIRMAÇÃO DE ENCERRAMENTO // ORDO REALITAS\n\nDeseja realmente encerrar e apagar a campanha "${camp.name}" (${camp.code})?\nEsta ação removerá a campanha permanentemente do servidor e colocará os agentes alocados de volta em reserva.`);
      if (!confirmed) return;
      await deleteCampaign(camp.id, camp.name);
    });

    return card;
  }

  async function deleteCampaign(campId, campName) {
    try {
      // 1. Notifica o backend se o servidor estiver ativo
      try {
        await fetch("/api/delete_campaign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ campaignId: campId })
        });
      } catch (err) {
        console.warn("Aviso ao sincronizar exclusão com servidor:", err);
      }

      // 2. Remove da lista local
      state.campaigns = state.campaigns.filter(c => c.id !== campId && c.code !== campId);
      saveCampaigns();

      // 3. Desvincula agentes locais que participavam da operação apagada
      let unlinked = 0;
      state.userCharacters.forEach(c => {
        if (c.campaignId === campId || c.campaignId === String(campId)) {
          c.campaignId = null;
          c.campaignName = null;
          c.is_in_campaign = false;
          unlinked++;
        }
      });
      if (unlinked > 0) {
        saveUserCharacters();
      }

      // 4. Atualiza componentes visuais
      renderCampaigns();
      renderAgentsGrid();
      renderTicker();

      playTacticalBeep("action");
      showToast(`🗑️ Operação <strong>${campName || campId}</strong> encerrada e excluída com sucesso!`, "info");
    } catch (err) {
      console.error("Erro ao deletar campanha:", err);
      showToast("❌ Erro ao apagar campanha.", "error");
    }
  }

  function createPlayerCampaignCard(camp, agent) {
    const card = document.createElement("div");
    card.className = "campaign-card stitch-op-card stitch-op-player";
    const scenarioTitle = camp.active_scenario_title || camp.active_scenario_id || "Em Missão";
    const activeScen = (camp.scenarios || []).find(s => s.id === camp.active_scenario_id) || (camp.scenarios || [])[0];
    const mapBg = activeScen?.map_image || "assets/maps/mansao_interior.webp";

    card.innerHTML = `
      <div class="stitch-op-bg" style="background-image: url('${mapBg}');"></div>
      <div class="stitch-op-content">
        <div class="stitch-op-top-row">
          <div class="stitch-op-badges">
            <span class="campaign-code-pill stitch-code-purple" data-code="${camp.code}">
              <span>${camp.code}</span>
            </span>
            <span class="campaign-mode-badge mode-comum">Em Campo</span>
          </div>
          <div class="stitch-op-online-pill">
            <span class="online-dot"></span>
            <span>Diretor: ${camp.creatorName || 'Mestre'}</span>
          </div>
        </div>

        <h4 class="campaign-name">${camp.name}</h4>
        <p class="stitch-op-scenario is-purple">
          <span class="material-symbols-outlined">location_city</span>
          <span>Cenário: ${scenarioTitle}</span>
        </p>

        <div class="stitch-assigned-agent-box">
          <div class="stitch-assigned-left">
            <div class="player-agent-avatar">
              <img src="${agent.image || agent.sheetPictureURL || 'assets/thumbnails/arthur_cervero.webp'}" alt="${agent.name}">
            </div>
            <div class="player-agent-info">
              <span class="player-agent-label">AGENTE DESIGNADO</span>
              <span class="player-agent-name">${agent.name} (${agent.className || 'Especialista'})</span>
            </div>
          </div>
          <span class="stitch-assigned-nex">NEX ${agent.nex || '5%'}</span>
        </div>
      </div>

      <div class="campaign-actions-row stitch-op-actions">
        <a href="tabletop.html?campaign=${camp.id}&role=${agent.id}&user=${state.userProfile.id}" class="btn-open-mesa stitch-btn-player">
          <span class="material-symbols-outlined">casino</span>
          <span>Entrar na Mesa como Agente</span>
        </a>
      </div>
    `;

    return card;
  }

  function buildInviteUrl(code) {
    const savedTunnel = localStorage.getItem("ordo_cloudflare_tunnel");
    let base = window.location.href;
    if (savedTunnel && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
      base = savedTunnel.replace(/\/+$/, "") + "/web/lobby.html";
    }
    const url = new URL(base);
    url.searchParams.set("join", code);
    return url.toString();
  }

  function copyToClipboard(text, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        playTacticalBeep("success");
        showToast(`📋 ${successMessage}`, "success");
      }).catch(() => fallbackCopy(text, successMessage));
    } else {
      fallbackCopy(text, successMessage);
    }
  }

  function fallbackCopy(text, successMessage) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      playTacticalBeep("success");
      showToast(`📋 ${successMessage}`, "success");
    } catch (_) {
      prompt("Copie o link manualmente:", text);
    }
    ta.remove();
  }

  // =========================================================================
  // 9. CRIADOR DE FICHAS OFICIAL (RECRUTAMENTO C.R.I.S)
  // =========================================================================

  function openCreatorModal(presetSystem) {
    const initialSystem = presetSystem === "sobrevivendo_ao_horror" ? "sobrevivendo_ao_horror" : "comum";
    state.creatorDraft = {
      step: 1,
      ruleSystem: initialSystem,
      isPdOn: false,
      survivorStage: 1,
      survivorTrail: "Durão",
      skillSearchQuery: "",
      name: "",
      age: 26,
      origin: initialSystem === "sobrevivendo_ao_horror" ? "Repórter Investigativo" : "Investigador",
      nex: initialSystem === "sobrevivendo_ao_horror" ? "Estágio 1" : "5%",
      avatar: "assets/thumbnails/arthur_cervero.webp",
      avatarStates: {
        normal: "assets/thumbnails/arthur_cervero.webp",
        hurt: "",
        dying: "",
        disturbed: "",
        crazy: ""
      },
      className: initialSystem === "sobrevivendo_ao_horror" ? "Sobrevivente" : "Combatente",
      attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
      pointsToDistribute: initialSystem === "sobrevivendo_ao_horror" ? 3 : 4,
      selectedSkills: new Set(),
      customUploadDataUrl: ""
    };

    setupSystemSelectorControls();
    applyRuleSystemToWizardUI(initialSystem, true);
    populateAvatarsGrid();
    setupCrisStatesControls();
    setupAttributesControls();
    setupSkillsControls();
    goToWizardStep(1);

    const modal = document.getElementById("modal-creator");
    if (modal) modal.classList.add("active");
  }

  function closeCreatorModal() {
    const modal = document.getElementById("modal-creator");
    if (modal) modal.classList.remove("active");
  }

  function setupSystemSelectorControls() {
    const btnComum = document.getElementById("btn-sys-comum");
    const btnSah = document.getElementById("btn-sys-sah");
    const pdCheckbox = document.getElementById("char-sah-pd-checkbox");
    const trailSelect = document.getElementById("survivor-trail-select");

    if (btnComum) {
      btnComum.onclick = () => {
        if (state.creatorDraft.ruleSystem === "comum") return;
        applyRuleSystemToWizardUI("comum", false);
        playTacticalBeep("action");
      };
    }
    if (btnSah) {
      btnSah.onclick = () => {
        if (state.creatorDraft.ruleSystem === "sobrevivendo_ao_horror") return;
        applyRuleSystemToWizardUI("sobrevivendo_ao_horror", false);
        playTacticalBeep("action");
      };
    }
    if (pdCheckbox) {
      pdCheckbox.checked = Boolean(state.creatorDraft.isPdOn);
      pdCheckbox.onchange = e => {
        state.creatorDraft.isPdOn = Boolean(e.target.checked);
        playTacticalBeep("click");
      };
    }
    if (trailSelect) {
      trailSelect.value = state.creatorDraft.survivorTrail || "Durão";
      trailSelect.onchange = e => {
        state.creatorDraft.survivorTrail = e.target.value;
        playTacticalBeep("click");
      };
    }
  }

  function resetDraftAttributePoolForClass() {
    const cls = CANONICAL_CLASSES[state.creatorDraft.className] || CANONICAL_CLASSES.Combatente;
    const basePts = cls.initialAttrPoints || 4;
    state.creatorDraft.attributes = { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 };
    state.creatorDraft.pointsToDistribute = basePts;
  }

  function applyRuleSystemToWizardUI(ruleSys, isInit) {
    const draft = state.creatorDraft;
    draft.ruleSystem = ruleSys;
    draft.selectedSkills = new Set();

    const btnComum = document.getElementById("btn-sys-comum");
    const btnSah = document.getElementById("btn-sys-sah");
    const sysPill = document.getElementById("wizard-active-system-pill");
    const pdRow = document.getElementById("sah-pd-toggle-row");
    const pdCheck = document.getElementById("char-sah-pd-checkbox");
    const origLabel = document.getElementById("char-origin-label");
    const nexLabel = document.getElementById("char-nex-label");
    const classSysHint = document.getElementById("wizard-class-sys-hint");

    if (btnComum) btnComum.classList.toggle("active", ruleSys === "comum");
    if (btnSah) btnSah.classList.toggle("active", ruleSys === "sobrevivendo_ao_horror");

    if (ruleSys === "sobrevivendo_ao_horror") {
      if (sysPill) {
        sysPill.textContent = "SOBREVIVENDO AO HORROR v1.3";
        sysPill.style.color = "#ffb4ab";
      }
      if (pdRow) pdRow.style.display = "block";
      if (origLabel) origLabel.textContent = "ORIGEM EXCLUSIVA (SOBREVIVENDO AO HORROR — 20 ORIGENS) *";
      if (classSysHint) classSysHint.textContent = "SISTEMA ATIVO: SOBREVIVENDO AO HORROR v1.3";
      if (!SAH_ORIGINS[draft.origin]) draft.origin = "Repórter Investigativo";
      if (!isInit) draft.className = "Sobrevivente";
    } else {
      draft.isPdOn = false;
      if (pdCheck) pdCheck.checked = false;
      if (pdRow) pdRow.style.display = "none";
      if (sysPill) {
        sysPill.textContent = "ORDEM 1.3 PADRÃO";
        sysPill.style.color = "#00daf3";
      }
      if (origLabel) origLabel.textContent = "ORIGEM CANÔNICA (ORDEM PARANORMAL v1.3 — 26 ORIGENS) *";
      if (classSysHint) classSysHint.textContent = "SISTEMA ATIVO: ORDEM PARANORMAL v1.3";
      if (!ORDEM13_ORIGINS[draft.origin]) draft.origin = "Investigador";
      if (draft.className === "Sobrevivente" || !isInit) draft.className = "Combatente";
    }

    if (nexLabel) {
      nexLabel.textContent = draft.className === "Sobrevivente"
        ? "ESTÁGIO DE SOBREVIVENTE (SAH P. 30) *"
        : "NÍVEL DE EXPOSIÇÃO PARANORMAL (NEX) *";
    }

    populateOriginsSelect();
    populateNexOrStageSelect();
    renderClassCardsForSystem();
    resetDraftAttributePoolForClass();
  }

  function populateNexOrStageSelect() {
    const select = document.getElementById("char-nex-select");
    const nexLabel = document.getElementById("char-nex-label");
    if (!select) return;
    select.innerHTML = "";

    if (state.creatorDraft.className === "Sobrevivente") {
      if (nexLabel) nexLabel.textContent = "ESTÁGIO DE SOBREVIVENTE (SAH P. 30 — NEX 0%) *";
      const stages = [
        { val: "Estágio 1", label: "Estágio 1 // Empenho (Pessoa Comum)" },
        { val: "Estágio 2", label: "Estágio 2 // 1ª Habilidade de Trilha" },
        { val: "Estágio 3", label: "Estágio 3 // Aumento de Atributo" },
        { val: "Estágio 4", label: "Estágio 4 // 2ª Habilidade de Trilha" },
        { val: "Estágio 5", label: "Estágio 5 // Cicatrizado" }
      ];
      if (!stages.some(s => s.val === state.creatorDraft.nex)) state.creatorDraft.nex = "Estágio 1";
      stages.forEach(st => {
        const opt = document.createElement("option");
        opt.value = st.val;
        opt.textContent = st.label;
        if (st.val === state.creatorDraft.nex) opt.selected = true;
        select.appendChild(opt);
      });
    } else if (state.creatorDraft.className === "Mundano") {
      if (nexLabel) nexLabel.textContent = "EXPOSIÇÃO PARANORMAL (MUNDANO) *";
      state.creatorDraft.nex = "0%";
      const opt = document.createElement("option");
      opt.value = "0%";
      opt.textContent = "NEX 0% // Mundano (Livro Básico p. 23)";
      opt.selected = true;
      select.appendChild(opt);
    } else {
      if (nexLabel) nexLabel.textContent = "NÍVEL DE EXPOSIÇÃO PARANORMAL (NEX) *";
      const tiers = [
        ["5%", "NEX 5% // Recruta (Iniciante)"],
        ["10%", "NEX 10% // Trilha (1ª Habilidade)"],
        ["15%", "NEX 15% // 1º Poder de Classe"],
        ["20%", "NEX 20% // +1 Atributo"],
        ["25%", "NEX 25% // Agente Veterano"],
        ["30%", "NEX 30% // 2º Poder de Classe"],
        ["35%", "NEX 35% // Grau de Treinamento (+10)"],
        ["40%", "NEX 40% // Trilha (2ª Habilidade)"],
        ["45%", "NEX 45% // 3º Poder de Classe"],
        ["50%", "NEX 50% // Versatilidade & Afinidade"],
        ["55%", "NEX 55% // Agente Especial"],
        ["60%", "NEX 60% // 4º Poder de Classe"],
        ["65%", "NEX 65% // Trilha (3ª Habilidade)"],
        ["70%", "NEX 70% // Grau de Treinamento (+15)"],
        ["75%", "NEX 75% // Oficial de Operações"],
        ["80%", "NEX 80% // +1 Atributo"],
        ["85%", "NEX 85% // Agente de Elite"],
        ["90%", "NEX 90% // 6º Poder de Classe"],
        ["95%", "NEX 95% // +1 Atributo"],
        ["99%", "NEX 99% // Trilha (4ª Habilidade / Ápice)"]
      ];
      if (!tiers.some(t => t[0] === state.creatorDraft.nex)) state.creatorDraft.nex = "5%";
      tiers.forEach(([val, label]) => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = label;
        if (val === state.creatorDraft.nex) opt.selected = true;
        select.appendChild(opt);
      });
    }

    select.onchange = e => {
      state.creatorDraft.nex = e.target.value;
      if (state.creatorDraft.className === "Sobrevivente") {
        state.creatorDraft.survivorStage = parseInt(e.target.value.replace(/\D+/g, ""), 10) || 1;
        updateSurvivorTrailVisibility();
      }
      playTacticalBeep("click");
    };
  }

  function updateSurvivorTrailVisibility() {
    const trailBox = document.getElementById("survivor-trail-box");
    if (!trailBox) return;
    const isSurv = state.creatorDraft.className === "Sobrevivente";
    const stage = parseInt(String(state.creatorDraft.nex).replace(/\D+/g, ""), 10) || 1;
    trailBox.style.display = (isSurv && stage >= 2) ? "block" : "none";
  }

  function renderClassCardsForSystem() {
    const grid = document.getElementById("wizard-class-cards-grid");
    if (!grid) return;
    const ruleSys = state.creatorDraft.ruleSystem;
    const availableClasses = Object.values(CANONICAL_CLASSES).filter(c => c.systems.includes(ruleSys));

    grid.innerHTML = "";
    availableClasses.forEach(cls => {
      const isSelected = state.creatorDraft.className === cls.name;
      const card = document.createElement("div");
      card.className = `class-select-card ${isSelected ? "selected" : ""}`;
      card.dataset.class = cls.name;

      const isSurv = cls.name === "Sobrevivente";
      const vitalsHtml = state.creatorDraft.isPdOn
        ? `
          <div>PV: <strong style="color:#f87171;">${cls.basePv} + VIG</strong> (+${cls.pvPerLevel}${cls.addVigPerLevel ? "+VIG" : ""}/${isSurv ? "estágio" : "NEX"})</div>
          <div>PD: <strong style="color:#00daf3;">${cls.basePd} + PRE</strong> (+${cls.pdPerLevel}/${isSurv ? "estágio" : "NEX"})</div>
          <div>ATRIBUTOS: <strong style="color:#ecc246;">${cls.initialAttrPoints} pts</strong></div>
        `
        : `
          <div>PV: <strong style="color:#f87171;">${cls.basePv} + VIG</strong> (+${cls.pvPerLevel}${cls.addVigPerLevel ? "+VIG" : ""}/${isSurv ? "estágio" : "NEX"})</div>
          <div>SAN: <strong style="color:#ddb7ff;">${cls.baseSan}</strong> (+${cls.sanPerLevel}/${isSurv ? "estágio" : "NEX"})</div>
          <div>PE: <strong style="color:#ecc246;">${cls.basePe} + PRE</strong> (+${cls.pePerLevel}${cls.addPrePerLevel ? "+PRE" : ""}/${isSurv ? "estágio" : "NEX"})</div>
        `;

      card.innerHTML = `
        <div class="class-card-header">
          <span class="class-title">${cls.name.toUpperCase()}</span>
          <span class="class-element-tag" style="background:rgba(255,255,255,0.06);color:${cls.color};border:1px solid ${cls.color}44;">${cls.element}</span>
        </div>
        <div class="class-vitals-preview">${vitalsHtml}</div>
        <p class="class-desc-text"><strong>${cls.abilityName}:</strong> ${cls.abilityDesc}</p>
      `;

      card.onclick = () => {
        const prevClass = state.creatorDraft.className;
        state.creatorDraft.className = cls.name;
        state.creatorDraft.selectedSkills = new Set();
        if (prevClass !== cls.name) {
          populateNexOrStageSelect();
          resetDraftAttributePoolForClass();
        }
        updateSurvivorTrailVisibility();
        renderClassCardsForSystem();
        playTacticalBeep("click");
      };
      grid.appendChild(card);
    });
    updateSurvivorTrailVisibility();
  }

  function goToWizardStep(step) {
    if (step < 1 || step > 5) return;
    state.creatorDraft.step = step;
    playTacticalBeep("step");

    document.querySelectorAll(".wizard-step-node").forEach(node => {
      const s = parseInt(node.dataset.step, 10);
      node.classList.remove("active", "completed");
      const circle = node.querySelector(".step-num-circle");
      if (s === step) {
        node.classList.add("active");
        if (circle) circle.textContent = String(s);
      } else if (s < step) {
        node.classList.add("completed");
        if (circle) circle.innerHTML = '<span class="material-symbols-outlined" style="font-size:15px;">check</span>';
      } else {
        if (circle) circle.textContent = String(s);
      }
    });

    document.querySelectorAll(".wizard-step-pane").forEach(pane => {
      pane.classList.remove("active");
    });
    const activePane = document.getElementById(`wizard-pane-${step}`);
    if (activePane) activePane.classList.add("active");

    const btnPrev = document.getElementById("btn-wizard-prev");
    const btnNext = document.getElementById("btn-wizard-next");
    const btnFinish = document.getElementById("btn-wizard-finish");

    if (btnPrev) btnPrev.style.display = step > 1 ? "inline-flex" : "none";
    if (btnNext) btnNext.style.display = step < 5 ? "inline-flex" : "none";
    if (btnFinish) btnFinish.style.display = step === 5 ? "inline-flex" : "none";

    if (step === 2) {
      renderClassCardsForSystem();
    } else if (step === 3) {
      updateAttributesVisuals();
    } else if (step === 4) {
      updateSkillsVisuals();
    } else if (step === 5) {
      updateReviewSummary();
    }
  }

  function populateOriginsSelect() {
    const select = document.getElementById("char-origin-select");
    if (!select) return;

    const originsMap = getActiveOriginsCatalog(state.creatorDraft.ruleSystem);
    select.innerHTML = "";
    Object.keys(originsMap).sort().forEach(origName => {
      const opt = document.createElement("option");
      opt.value = origName;
      opt.textContent = origName;
      if (origName === state.creatorDraft.origin) opt.selected = true;
      select.appendChild(opt);
    });

    updateOriginDetails();
    select.onchange = e => {
      state.creatorDraft.origin = e.target.value;
      state.creatorDraft.selectedSkills = new Set();
      updateOriginDetails();
      playTacticalBeep("click");
    };
  }

  function updateOriginDetails() {
    const originsMap = getActiveOriginsCatalog(state.creatorDraft.ruleSystem);
    const origin = originsMap[state.creatorDraft.origin];
    const titleEl = document.getElementById("origin-power-title");
    const descEl = document.getElementById("origin-power-desc");
    const skillsPill = document.getElementById("origin-skills-pill");
    if (origin && titleEl && descEl) {
      titleEl.textContent = `PODER DE ORIGEM: ${origin.powerName.toUpperCase()}`;
      descEl.textContent = origin.description;
      if (skillsPill) {
        skillsPill.textContent = (origin.skills || []).join(" • ");
      }
    }
  }

  function updatePrimaryAvatar(newUrl) {
    state.creatorDraft.avatar = newUrl;
    state.creatorDraft.avatarStates.normal = newUrl;

    const previewImg = document.getElementById("selected-avatar-preview");
    if (previewImg) previewImg.src = newUrl;

    const normalThumb = document.getElementById("cris-thumb-normal");
    if (normalThumb) normalThumb.src = newUrl;

    ["hurt", "dying", "disturbed", "crazy"].forEach(stateKey => {
      if (!state.creatorDraft.avatarStates[stateKey]) {
        const thumb = document.getElementById(`cris-thumb-${stateKey}`);
        if (thumb) thumb.src = newUrl;
      }
    });
  }

  function populateAvatarsGrid() {
    const grid = document.getElementById("avatars-preset-grid");
    if (!grid) return;

    grid.innerHTML = "";
    CANONICAL_PORTRAITS.forEach(p => {
      const btn = document.createElement("div");
      btn.className = `preset-avatar-btn ${p.path === state.creatorDraft.avatar ? 'selected' : ''}`;
      btn.title = p.name;
      btn.innerHTML = `<img src="${p.path}" alt="${p.name}">`;

      btn.addEventListener("click", () => {
        state.creatorDraft.customUploadDataUrl = "";
        updatePrimaryAvatar(p.path);
        grid.querySelectorAll(".preset-avatar-btn").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        playTacticalBeep("click");
      });

      grid.appendChild(btn);
    });

    const fileInput = document.getElementById("avatar-file-input");
    const uploadBtn = document.getElementById("btn-trigger-upload");
    if (uploadBtn && fileInput) {
      uploadBtn.onclick = () => fileInput.click();
      fileInput.onchange = e => {
        const file = e.target.files?.[0];
        if (file) {
          if (file.size > 5 * 1024 * 1024) {
            showToast("Arquivo muito grande. O limite é de 5MB.", "warning");
            return;
          }
          const reader = new FileReader();
          reader.onload = ev => {
            const dataUrl = ev.target.result;
            state.creatorDraft.customUploadDataUrl = dataUrl;
            updatePrimaryAvatar(dataUrl);
            grid.querySelectorAll(".preset-avatar-btn").forEach(b => b.classList.remove("selected"));
            playTacticalBeep("success");
            showToast("Foto personalizada carregada com sucesso!", "success");
          };
          reader.readAsDataURL(file);
        }
      };
    }
  }

  function setupCrisStatesControls() {
    const toggleBtn = document.getElementById("toggle-cris-states");
    const statesBody = document.getElementById("cris-states-body");
    const arrow = document.getElementById("arrow-cris-states");

    const currentPrimary = state.creatorDraft.avatar || "assets/thumbnails/arthur_cervero.webp";
    const normalThumb = document.getElementById("cris-thumb-normal");
    if (normalThumb) normalThumb.src = currentPrimary;

    ["hurt", "dying", "disturbed", "crazy"].forEach(stateKey => {
      const thumb = document.getElementById(`cris-thumb-${stateKey}`);
      const overlay = document.getElementById(`overlay-${stateKey}`);
      const clearBtn = document.querySelector(`.btn-state-clear[data-target="${stateKey}"]`);
      const customImg = state.creatorDraft.avatarStates[stateKey];

      if (thumb) thumb.src = customImg || currentPrimary;
      if (overlay) {
        if (customImg) {
          overlay.textContent = "Customizado ✓";
          overlay.classList.add("customized");
        } else {
          overlay.textContent = "Usa Normal";
          overlay.classList.remove("customized");
        }
      }
      if (clearBtn) {
        clearBtn.style.display = customImg ? "inline-block" : "none";
      }
    });

    if (toggleBtn && statesBody) {
      toggleBtn.onclick = () => {
        const isClosed = statesBody.style.display === "none";
        statesBody.style.display = isClosed ? "block" : "none";
        if (arrow) arrow.textContent = isClosed ? "Recolher ▴" : "Configurar ▾";
        playTacticalBeep("click");
      };
    }

    const stateKeys = ["hurt", "dying", "disturbed", "crazy"];
    stateKeys.forEach(stateKey => {
      const uploadBtn = document.querySelector(`.btn-state-upload[data-target="${stateKey}"]`);
      const clearBtn = document.querySelector(`.btn-state-clear[data-target="${stateKey}"]`);
      const fileInput = document.getElementById(`upload-state-${stateKey}`);
      const thumb = document.getElementById(`cris-thumb-${stateKey}`);
      const overlay = document.getElementById(`overlay-${stateKey}`);

      if (uploadBtn && fileInput) {
        uploadBtn.onclick = () => fileInput.click();

        fileInput.onchange = e => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) {
            showToast("Arquivo muito grande. O limite é de 5MB.", "warning");
            return;
          }
          const reader = new FileReader();
          reader.onload = ev => {
            const dataUrl = ev.target.result;
            state.creatorDraft.avatarStates[stateKey] = dataUrl;
            if (thumb) thumb.src = dataUrl;
            if (overlay) {
              overlay.textContent = "Customizado ✓";
              overlay.classList.add("customized");
            }
            if (clearBtn) clearBtn.style.display = "inline-block";
            playTacticalBeep("action");
            showToast(`Retrato de estado [${stateKey.toUpperCase()}] definido!`, "info");
          };
          reader.readAsDataURL(file);
        };
      }

      if (clearBtn) {
        clearBtn.onclick = () => {
          state.creatorDraft.avatarStates[stateKey] = "";
          const fallback = state.creatorDraft.avatarStates.normal || state.creatorDraft.avatar;
          if (thumb) thumb.src = fallback;
          if (overlay) {
            overlay.textContent = "Usa Normal";
            overlay.classList.remove("customized");
          }
          clearBtn.style.display = "none";
          if (fileInput) fileInput.value = "";
          playTacticalBeep("click");
          showToast(`Retrato de estado [${stateKey.toUpperCase()}] restaurado para o Normal.`, "info");
        };
      }
    });
  }

  function setupAttributesControls() {
    document.querySelectorAll(".btn-attr-step").forEach(btn => {
      btn.onclick = () => {
        const attr = btn.dataset.attr;
        const dir = parseInt(btn.dataset.dir, 10);
        handleAttributeStep(attr, dir);
      };
    });
  }

  // Regra Canônica Ordem 1.3 p. 15 & SaH p. 30:
  // Atributos começam em 1 (máx 3 na criação); pode reduzir APENAS UM atributo para 0 para ganhar +1 ponto!
  function handleAttributeStep(attr, dir) {
    const attrs = state.creatorDraft.attributes;
    const current = attrs[attr];
    const pointsLeft = state.creatorDraft.pointsToDistribute;

    if (dir > 0) {
      if (pointsLeft <= 0) {
        playTacticalBeep("alert");
        showToast("Sem pontos disponíveis para distribuir!", "error");
        return;
      }
      if (current >= 3) {
        playTacticalBeep("alert");
        showToast("O limite inicial na criação é 3 no atributo!", "error");
        return;
      }
      attrs[attr] += 1;
      state.creatorDraft.pointsToDistribute -= 1;
      playTacticalBeep("step");
    } else if (dir < 0) {
      if (current <= 0) {
        playTacticalBeep("alert");
        showToast("O valor mínimo de um atributo é 0!", "error");
        return;
      }
      if (current === 1) {
        const zeroCount = Object.values(attrs).filter(v => v === 0).length;
        if (zeroCount >= 1) {
          playTacticalBeep("alert");
          showToast("Apenas 1 atributo pode ser reduzido a 0 para ganhar +1 ponto!", "error");
          return;
        }
      }
      attrs[attr] -= 1;
      state.creatorDraft.pointsToDistribute += 1;
      playTacticalBeep("step");
    }

    updateAttributesVisuals();
  }

  // Cálculo Canônico Exato para Ordem 1.3 (NEX 0% a 99%) e Sobrevivendo ao Horror (Estágios 1–5 & PD)
  function computeDraftDerivedStats(draft) {
    const classInfo = CANONICAL_CLASSES[draft.className] || CANONICAL_CLASSES.Combatente;
    const attrs = draft.attributes || { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 };
    const isSurvivor = draft.className === "Sobrevivente";
    const isMundano = draft.className === "Mundano" || draft.nex === "0%";

    let totalTiers = 1; // Nível 1 (NEX 5% ou Estágio 1)
    let extraLevels = 0;
    let peTurn = 1;

    if (isSurvivor) {
      const stg = parseInt(String(draft.nex).replace(/\D+/g, ""), 10) || 1;
      totalTiers = Math.max(1, Math.min(5, stg));
      extraLevels = totalTiers - 1;
      peTurn = 1; // SaH p. 30: Limite de PE de Sobrevivente é sempre 1
    } else if (isMundano) {
      totalTiers = 0;
      extraLevels = 0;
      peTurn = 1;
    } else {
      const nexNum = parseInt(String(draft.nex).replace(/\D+/g, ""), 10) || 5;
      totalTiers = nexNum >= 99 ? 20 : Math.max(1, Math.floor(nexNum / 5));
      extraLevels = Math.max(0, totalTiers - 1);
      peTurn = totalTiers; // Ordem 1.3 p. 23: Limite de PE/turno = 1 em 5%, 2 em 10% ... 20 em 99%
    }

    const vigPerLvl = classInfo.addVigPerLevel ? attrs.VIG : 0;
    const prePerLvl = classInfo.addPrePerLevel ? attrs.PRE : 0;

    let calcPv = (classInfo.basePv + attrs.VIG) + (classInfo.pvPerLevel + vigPerLvl) * extraLevels;
    let calcSan = classInfo.baseSan + classInfo.sanPerLevel * extraLevels;
    let calcPe = (classInfo.basePe + (isMundano ? 0 : attrs.PRE)) + (classInfo.pePerLevel + prePerLvl) * extraLevels;
    let calcPd = (classInfo.basePd + attrs.PRE) + classInfo.pdPerLevel * extraLevels;
    let calcDef = 10 + attrs.AGI;
    const calcLoad = attrs.FOR <= 0 ? 2 : attrs.FOR * 5;

    // Bônus de Trilha de Sobrevivente (Durão: +4 PV no Estágio 2, +2 PV no Estágio 3)
    if (isSurvivor && draft.survivorTrail === "Durão") {
      if (totalTiers >= 2) calcPv += 4;
      if (totalTiers >= 3) calcPv += 2;
    }

    // Bônus Passivos de Origens Oficiais (Ordem 1.3 & SaH)
    if (draft.origin === "Desgarrado" && totalTiers > 0) calcPv += totalTiers;
    if (draft.origin === "Mergulhador") calcPv += 5;
    if (draft.origin === "Vítima" && totalTiers > 0) calcSan += totalTiers;
    if (draft.origin === "Cultista Arrependido") {
      // Ordem 1.3 p. 17: Começa com metade da Sanidade inicial normal para sua classe
      calcSan = Math.floor(classInfo.baseSan / 2) + classInfo.sanPerLevel * extraLevels;
    }
    if (draft.origin === "Universitário" && totalTiers > 0) {
      const oddTiers = Math.ceil(totalTiers / 2); // 5%, 15%, 25%...
      calcPe += oddTiers;
      calcPd += oddTiers;
      peTurn += 1;
    }
    if (draft.origin === "Policial") calcDef += 2;

    return {
      pv: Math.max(1, calcPv),
      san: Math.max(1, calcSan),
      pe: Math.max(1, calcPe),
      pd: Math.max(1, calcPd),
      def: calcDef,
      load: calcLoad,
      peTurn,
      totalTiers
    };
  }

  function updateAttributesVisuals() {
    const draft = state.creatorDraft;
    const attrs = draft.attributes;
    const classInfo = CANONICAL_CLASSES[draft.className] || CANONICAL_CLASSES.Combatente;

    ["AGI", "FOR", "INT", "PRE", "VIG"].forEach(a => {
      const valEl = document.getElementById(`ctrl-val-${a.toLowerCase()}`);
      if (valEl) valEl.textContent = attrs[a];

      const svgValEl = document.getElementById(`w-svg-val-${a.toLowerCase()}`);
      if (svgValEl) svgValEl.textContent = attrs[a];
    });

    const ptsTracker = document.getElementById("attr-points-left");
    if (ptsTracker) {
      ptsTracker.textContent = `${draft.pointsToDistribute} / ${classInfo.initialAttrPoints || 4}`;
    }

    const stats = computeDraftDerivedStats(draft);
    document.getElementById("derived-pv").textContent = stats.pv;
    document.getElementById("derived-def").textContent = stats.def;
    document.getElementById("derived-load").textContent = `${stats.load} espaços`;

    const sanEl = document.getElementById("derived-san");
    const sanLbl = document.getElementById("derived-san-label");
    const peBox = document.getElementById("derived-pe-box");
    const peEl = document.getElementById("derived-pe");

    if (draft.ruleSystem === "sobrevivendo_ao_horror" && draft.isPdOn) {
      if (sanEl) { sanEl.textContent = stats.pd; sanEl.style.color = "#00daf3"; }
      if (sanLbl) sanLbl.textContent = "DETERMINAÇÃO (PD)";
      if (peBox) peBox.style.display = "none";
    } else {
      if (sanEl) { sanEl.textContent = stats.san; sanEl.style.color = "#ddb7ff"; }
      if (sanLbl) sanLbl.textContent = "SANIDADE (SAN)";
      if (peBox) peBox.style.display = "";
      if (peEl) peEl.textContent = stats.pe;
    }
  }

  function setupSkillsControls() {
    const searchInput = document.getElementById("wizard-skill-search");
    if (searchInput) {
      searchInput.value = state.creatorDraft.skillSearchQuery || "";
      searchInput.oninput = e => {
        state.creatorDraft.skillSearchQuery = (e.target.value || "").trim().toLowerCase();
        updateSkillsVisuals();
      };
    }
  }

  function updateSkillsVisuals() {
    const grid = document.getElementById("skills-checkbox-grid");
    const counter = document.getElementById("skills-points-counter");
    const progressFill = document.getElementById("skills-progress-fill");
    const progressBadge = document.getElementById("skills-progress-badge");
    const rulesExp = document.getElementById("skills-rules-explanation");
    if (!grid) return;

    const draft = state.creatorDraft;
    const classInfo = CANONICAL_CLASSES[draft.className] || CANONICAL_CLASSES.Combatente;
    const intAttr = Math.max(0, draft.attributes.INT ?? 1);
    let extraStageSkill = 0;
    if (draft.className === "Sobrevivente" && draft.survivorTrail === "Esperto") {
      const stg = parseInt(String(draft.nex).replace(/\D+/g, ""), 10) || 1;
      if (stg >= 2) extraStageSkill = 1;
    }
    const maxFreeSkills = Math.max(0, classInfo.freeSkillsBonus + intAttr + extraStageSkill);

    const lockedSkills = new Set(classInfo.mandatorySkills);
    const originsMap = getActiveOriginsCatalog(draft.ruleSystem);
    const originInfo = originsMap[draft.origin];
    if (originInfo && originInfo.skills) {
      originInfo.skills.forEach(s => lockedSkills.add(s));
    }

    lockedSkills.forEach(s => draft.selectedSkills.add(s));

    let freeChosen = 0;
    draft.selectedSkills.forEach(s => {
      if (!lockedSkills.has(s)) freeChosen++;
    });

    const remaining = Math.max(0, maxFreeSkills - freeChosen);
    const pad = n => String(n).padStart(2, "0");
    if (counter) {
      counter.innerHTML = `${pad(remaining)} <span style="font-size:15px;color:#99907b;font-weight:400;">/ ${pad(maxFreeSkills)} RESTANTES</span>`;
    }
    const pct = maxFreeSkills > 0 ? Math.min(100, Math.round((freeChosen / maxFreeSkills) * 100)) : 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressBadge) {
      progressBadge.textContent = remaining === 0 ? "COMPLETO" : "EM PROGRESSO";
      progressBadge.style.color = remaining === 0 ? "#00daf3" : "#ecc246";
    }
    if (rulesExp) {
      rulesExp.innerHTML = `Origem <strong style="color:#dfe2eb;">${draft.origin}</strong> + Classe <strong style="color:#ecc246;">${draft.className}</strong> concedem perícias automáticas, além de <strong style="color:#00daf3;">${maxFreeSkills} perícias livres</strong> (${classInfo.freeSkillsBonus} base + ${intAttr} INT${extraStageSkill ? " + 1 Esperto" : ""}).`;
    }

    const query = draft.skillSearchQuery || "";
    const attrColors = {
      AGI: "attr-pill-agi",
      INT: "attr-pill-int",
      PRE: "attr-pill-pre",
      FOR: "attr-pill-for",
      VIG: "attr-pill-vig"
    };

    grid.innerHTML = "";
    CANONICAL_SKILLS.forEach(skill => {
      if (query && !skill.name.toLowerCase().includes(query) && !skill.attr.toLowerCase().includes(query)) {
        return;
      }
      const isLocked = lockedSkills.has(skill.name);
      const isChecked = draft.selectedSkills.has(skill.name);
      const flags = `${skill.armorPenalty ? "+" : ""}${skill.onlyTrained ? "*" : ""}`;

      const item = document.createElement("label");
      item.className = `skill-check-item stitch-skill-card ${isChecked ? "checked" : ""} ${isLocked ? "locked-auto" : ""}`;

      item.innerHTML = `
        <div class="stitch-skill-left">
          <input type="checkbox" class="skill-check-input" ${isChecked ? "checked" : ""} ${isLocked ? "disabled" : ""}>
          <div class="stitch-skill-texts">
            <span class="skill-check-label">${skill.name}</span>
            <span class="stitch-skill-status">${isChecked ? (isLocked ? "+5 Origem/Classe" : "+5 Treinado") : "+0 Destreinado"}</span>
          </div>
        </div>
        <div class="stitch-skill-right">
          ${flags ? `<span class="stitch-skill-flags" title="Restrições canônicas">${flags}</span>` : ""}
          <span class="skill-attr-tag ${attrColors[skill.attr] || ""}">${skill.attr}</span>
        </div>
      `;

      if (!isLocked) {
        item.addEventListener("click", e => {
          if (e.target.tagName !== "INPUT") return;
          const checked = e.target.checked;

          if (checked) {
            let currentFree = 0;
            draft.selectedSkills.forEach(s => {
              if (!lockedSkills.has(s)) currentFree++;
            });

            if (currentFree >= maxFreeSkills) {
              e.preventDefault();
              e.target.checked = false;
              playTacticalBeep("alert");
              showToast(`Você já selecionou o limite máximo de ${maxFreeSkills} perícias livres!`, "error");
              return;
            }
            draft.selectedSkills.add(skill.name);
            playTacticalBeep("click");
          } else {
            draft.selectedSkills.delete(skill.name);
            playTacticalBeep("click");
          }
          updateSkillsVisuals();
        });
      }

      grid.appendChild(item);
    });
  }

  function updateReviewSummary() {
    const draft = state.creatorDraft;
    const nameInput = document.getElementById("char-name-input");
    draft.name = (nameInput && nameInput.value.trim()) || "Novo Agente";

    const ageInput = document.getElementById("char-age-input");
    draft.age = (ageInput && parseInt(ageInput.value, 10)) || 26;

    const nexSelect = document.getElementById("char-nex-select");
    if (nexSelect && nexSelect.value) draft.nex = nexSelect.value;

    const avatarImg = document.getElementById("review-avatar-img");
    if (avatarImg) avatarImg.src = draft.avatar;

    const nameEl = document.getElementById("review-agent-name");
    if (nameEl) nameEl.textContent = draft.name;

    const nexBadge = document.getElementById("review-nex-badge");
    if (nexBadge) nexBadge.textContent = draft.className === "Sobrevivente" ? draft.nex.toUpperCase() : `NEX ${draft.nex}`;

    const sysTag = document.getElementById("review-sys-tag");
    if (sysTag) {
      sysTag.textContent = draft.ruleSystem === "sobrevivendo_ao_horror"
        ? `SOBREVIVENDO AO HORROR v1.3${draft.isPdOn ? " // COM PD" : ""}`
        : "ORDEM PARANORMAL v1.3 // PADRÃO";
    }

    const mOrigin = document.getElementById("review-meta-origin");
    const mClass = document.getElementById("review-meta-class");
    const mAge = document.getElementById("review-meta-age");
    if (mOrigin) mOrigin.textContent = draft.origin.toUpperCase();
    if (mClass) {
      mClass.textContent = draft.className === "Sobrevivente"
        ? `SOBREVIVENTE (${draft.survivorTrail.toUpperCase()})`
        : draft.className.toUpperCase();
    }
    if (mAge) mAge.textContent = `${draft.age} ANOS`;

    const originsMap = getActiveOriginsCatalog(draft.ruleSystem);
    const originInfo = originsMap[draft.origin] || { powerName: "Poder", description: "" };
    const classInfo = CANONICAL_CLASSES[draft.className] || CANONICAL_CLASSES.Combatente;

    const oPowT = document.getElementById("review-origin-pow-title");
    const oPowD = document.getElementById("review-origin-pow-desc");
    const cPowT = document.getElementById("review-class-pow-title");
    const cPowD = document.getElementById("review-class-pow-desc");
    if (oPowT) oPowT.textContent = `PODER DE ORIGEM: ${originInfo.powerName.toUpperCase()}`;
    if (oPowD) oPowD.textContent = originInfo.description;
    if (cPowT) cPowT.textContent = `HABILIDADE: ${classInfo.abilityName.toUpperCase()}`;
    if (cPowD) cPowD.textContent = classInfo.abilityDesc;

    const stats = computeDraftDerivedStats(draft);
    document.getElementById("review-pv").textContent = `${stats.pv} / ${stats.pv}`;
    document.getElementById("review-def").textContent = `${stats.def} (10+${draft.attributes.AGI} AGI${draft.origin === "Policial" ? "+2" : ""})`;

    const revSan = document.getElementById("review-san");
    const revSanLbl = document.getElementById("review-san-label");
    const revPeBox = document.getElementById("review-pe-box");
    const revPe = document.getElementById("review-pe");

    if (draft.ruleSystem === "sobrevivendo_ao_horror" && draft.isPdOn) {
      if (revSan) { revSan.textContent = `${stats.pd} / ${stats.pd}`; revSan.style.color = "#00daf3"; }
      if (revSanLbl) revSanLbl.textContent = "DETERMINAÇÃO (PD)";
      if (revPeBox) revPeBox.style.display = "none";
    } else {
      if (revSan) { revSan.textContent = `${stats.san} / ${stats.san}`; revSan.style.color = "#ddb7ff"; }
      if (revSanLbl) revSanLbl.textContent = "SANIDADE (SAN)";
      if (revPeBox) revPeBox.style.display = "";
      if (revPe) revPe.textContent = `${stats.pe} / ${stats.pe}`;
    }

    const a = draft.attributes;
    document.getElementById("review-attrs-summary").textContent = `AGI ${a.AGI} • FOR ${a.FOR} • INT ${a.INT} • PRE ${a.PRE} • VIG ${a.VIG}`;

    const tagsContainer = document.getElementById("review-skills-tags-wrap");
    if (tagsContainer) {
      tagsContainer.innerHTML = "";
      const sortedSkills = Array.from(draft.selectedSkills).sort();
      sortedSkills.forEach(sName => {
        const tag = document.createElement("span");
        tag.className = "review-skill-tag";
        tag.textContent = `${sName} (+5)`;
        tagsContainer.appendChild(tag);
      });
    }
  }

  function finishRecruitment() {
    const draft = state.creatorDraft;
    const nameInput = document.getElementById("char-name-input");
    if (nameInput && nameInput.value.trim()) {
      draft.name = nameInput.value.trim();
    }
    if (!draft.name) draft.name = "Novo Agente";

    const classInfo = CANONICAL_CLASSES[draft.className] || CANONICAL_CLASSES.Combatente;
    const originsMap = getActiveOriginsCatalog(draft.ruleSystem);
    const originInfo = originsMap[draft.origin] || { powerName: "Origem", description: "" };
    const stats = computeDraftDerivedStats(draft);

    const newCharId = "agent_" + Math.random().toString(36).substring(2, 9);
    let charObj = null;
    if (window.CrisEngine && typeof window.CrisEngine.createEmptyCrisCharacter === "function") {
      charObj = window.CrisEngine.createEmptyCrisCharacter(draft.name, draft.className, draft.nex);
    } else {
      charObj = { id: newCharId, name: draft.name, className: draft.className, nex: draft.nex };
    }

    charObj.id = newCharId;
    charObj.name = draft.name;
    charObj.ruleSystem = draft.ruleSystem; // "comum" | "sobrevivendo_ao_horror"
    charObj.isPdOn = Boolean(draft.ruleSystem === "sobrevivendo_ao_horror" && draft.isPdOn);
    charObj.className = draft.className;
    charObj.class = draft.className;
    charObj.subClass = draft.className === "Sobrevivente" ? draft.survivorTrail : "";
    charObj.survivorStage = draft.className === "Sobrevivente"
      ? (parseInt(String(draft.nex).replace(/\D+/g, ""), 10) || 1)
      : 0;
    charObj.nex = draft.nex;
    charObj.origin = draft.origin;
    charObj.backgroundName = draft.origin;
    charObj.category = "player";
    charObj.campaignId = null;

    const normalPic = draft.avatarStates?.normal || draft.avatar || "assets/thumbnails/arthur_cervero.webp";
    charObj.image = normalPic;
    charObj.sheetPictureURL = normalPic;
    charObj.sheetPictureHurtURL = draft.avatarStates?.hurt || normalPic;
    charObj.sheetPictureDyingURL = draft.avatarStates?.dying || normalPic;
    charObj.sheetPictureDisturbedURL = draft.avatarStates?.disturbed || normalPic;
    charObj.sheetPictureCrazyURL = draft.avatarStates?.crazy || normalPic;

    charObj.attributesMap = { ...draft.attributes };
    charObj.attributes = {
      dex: draft.attributes.AGI,
      str: draft.attributes.FOR,
      int: draft.attributes.INT,
      pre: draft.attributes.PRE,
      con: draft.attributes.VIG
    };

    charObj.hp = stats.pv;
    charObj.max_hp = stats.pv;
    charObj.currentPv = stats.pv;
    charObj.maxPv = stats.pv;

    charObj.san = stats.san;
    charObj.max_san = stats.san;
    charObj.currentSan = stats.san;
    charObj.maxSan = stats.san;

    charObj.pe = stats.pe;
    charObj.max_pe = stats.pe;
    charObj.currentPe = stats.pe;
    charObj.maxPe = stats.pe;

    charObj.currentPd = stats.pd;
    charObj.maxPd = stats.pd;

    charObj.peTurn = stats.peTurn;
    charObj.defense = stats.def;
    charObj.passiveDefense = stats.def;
    charObj.speed = "9 m / 6 q";
    charObj.movement = 9;
    charObj.maxLoad = stats.load;

    charObj.skills = CANONICAL_SKILLS.map(sk => {
      const isTrained = draft.selectedSkills.has(sk.name);
      return {
        name: sk.name,
        attribute: sk.attr,
        bonus: isTrained ? 5 : 0,
        trainingDegree: isTrained ? "5" : "0",
        otherBonus: 0,
        onlyTrained: Boolean(sk.onlyTrained),
        armorPenalty: Boolean(sk.armorPenalty)
      };
    });

    charObj.powers = [
      {
        id: "pow_origin",
        name: `${originInfo.powerName} (Origem: ${draft.origin})`,
        description: originInfo.description
      },
      {
        id: "pow_class",
        name: `${classInfo.abilityName} (Classe: ${draft.className})`,
        description: classInfo.abilityDesc
      }
    ];
    charObj.abilities = charObj.powers;

    const atkDice = draft.attributes.FOR > 0 ? `${draft.attributes.FOR}d20` : "2d20kl1";
    charObj.attacks = [
      {
        id: "atk_1",
        name: draft.className === "Combatente" ? "Golpe Corpo a Corpo" : "Ataque Desarmado",
        test: atkDice,
        damage: `1d3${draft.attributes.FOR > 0 ? ` + ${draft.attributes.FOR}` : ""}`,
        crit: "20 / x2",
        range: "Corpo a Corpo"
      }
    ];

    state.userCharacters.unshift(charObj);
    saveUserCharacters();

    closeCreatorModal();
    renderAgentsGrid();
    renderTicker();

    playTacticalBeep("success");
    const sysLbl = draft.ruleSystem === "sobrevivendo_ao_horror" ? "Sobrevivendo ao Horror" : "Ordem 1.3";
    showToast(`Dossiê de <strong>${charObj.name}</strong> [${sysLbl}] homologado com sucesso!`, "success", 5000);
  }

  // =========================================================================
  // 10. FLUXO DE CONVITE (STITCH CORRIGIDO + ISOLAMENTO DE SISTEMA)
  // =========================================================================

  function checkForInviteParam() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("join") || urlParams.get("code") || urlParams.get("invite");
    if (code) {
      handleInviteCode(code.trim().toUpperCase());
    }
  }

  async function handleInviteCode(code) {
    if (!code) return;
    const cleanCode = code.trim().toUpperCase();

    let camp = state.campaigns.find(c => (c.code && c.code.toUpperCase() === cleanCode) || c.id === cleanCode || c.id === code);

    if (!camp) {
      try {
        const res = await fetch("/api/campaigns");
        if (res.ok) {
          const sList = await res.json();
          if (Array.isArray(sList)) {
            camp = sList.find(c => (c.code && c.code.toUpperCase() === cleanCode) || c.id === cleanCode || c.id === code);
            if (camp) {
              const existingIdx = state.campaigns.findIndex(c => c.id === camp.id);
              if (existingIdx >= 0) {
                state.campaigns[existingIdx] = Object.assign({}, state.campaigns[existingIdx], camp);
              } else {
                state.campaigns.push(camp);
              }
              saveCampaigns();
              renderCampaigns();
            }
          }
        }
      } catch (err) {
        console.warn("Erro ao buscar campanhas remotas:", err);
      }
    }

    if (!camp) {
      camp = {
        id: "camp_" + cleanCode.toLowerCase().replace(/[^a-z0-9]/g, "_"),
        name: `Operação Autorizada [${cleanCode}]`,
        code: cleanCode,
        active_scenario_id: "mansao_leone_terreo",
        active_scenario_title: "Mansão Leone (Térreo)",
        game_mode: "comum",
        players: []
      };
      state.campaigns.push(camp);
      saveCampaigns();
    }

    state.activeInviteCode = cleanCode;
    state.activeInviteCampaign = camp;
    state.selectedInviteAgentId = null;

    openInviteModal(camp);
  }

  function getAgentRuleSystem(agent) {
    if (agent.ruleSystem) return agent.ruleSystem;
    if (agent.className === "Sobrevivente" || agent.isPdOn || SAH_ORIGINS[agent.origin]) {
      return "sobrevivendo_ao_horror";
    }
    return "comum";
  }

  function openInviteModal(camp) {
    const modal = document.getElementById("modal-invite");
    if (!modal) return;

    const campSystem = camp.game_mode === "sobrevivendo_ao_horror" ? "sobrevivendo_ao_horror" : "comum";
    document.getElementById("invite-campaign-name").textContent = camp.name;
    document.getElementById("invite-campaign-code").textContent = camp.code;
    document.getElementById("invite-campaign-scenario").textContent = camp.active_scenario_title || "Mansão Leone";

    const modeEl = document.getElementById("invite-campaign-mode");
    const modeSub = document.getElementById("invite-campaign-mode-sub");
    if (modeEl) {
      modeEl.textContent = campSystem === "sobrevivendo_ao_horror"
        ? "Sobrevivendo ao Horror v1.3"
        : "Ordem Paranormal v1.3";
      modeEl.style.color = campSystem === "sobrevivendo_ao_horror" ? "#ffb4ab" : "#ecc246";
    }
    if (modeSub) {
      modeSub.textContent = campSystem === "sobrevivendo_ao_horror"
        ? "Exige ficha Sobrevivendo ao Horror"
        : "Exige ficha Ordem 1.3 Padrão";
    }

    const connLbl = document.getElementById("invite-connected-label");
    if (connLbl) {
      const pCount = Array.isArray(camp.players) ? camp.players.length : 0;
      connLbl.textContent = `${pCount} Investigador(es) vinculado(s) aguardando reforço`;
    }

    const list = document.getElementById("invite-agents-list");
    const availCounter = document.getElementById("invite-agents-avail-count");
    list.innerHTML = "";

    const allAgents = state.userCharacters || [];
    const compatibleAgents = allAgents.filter(a => getAgentRuleSystem(a) === campSystem);
    if (availCounter) {
      availCounter.textContent = `${compatibleAgents.length}/${allAgents.length} COMPATÍVEIS`;
    }

    if (allAgents.length === 0) {
      document.getElementById("btn-confirm-invite").disabled = true;
    } else {
      let firstPicked = false;
      allAgents.forEach(agent => {
        const agentSys = getAgentRuleSystem(agent);
        const isCompatible = agentSys === campSystem;
        const isSelected = isCompatible && !firstPicked;
        if (isSelected) {
          firstPicked = true;
          state.selectedInviteAgentId = agent.id;
        }

        const pv = agent.currentPv ?? agent.hp ?? 20;
        const maxPv = agent.maxPv ?? agent.max_hp ?? pv;
        const san = agent.currentSan ?? agent.san ?? 16;
        const maxSan = agent.maxSan ?? agent.max_san ?? san;
        const pe = agent.currentPe ?? agent.pe ?? 4;
        const maxPe = agent.maxPe ?? agent.max_pe ?? pe;
        const pd = agent.currentPd ?? 8;
        const maxPd = agent.maxPd ?? pd;

        const vitalsLine = agent.isPdOn
          ? `<span style="color:#ffb4ab;">PV <strong>${pv}</strong>/${maxPv}</span> • <span style="color:#00daf3;">PD <strong>${pd}</strong>/${maxPd}</span>`
          : `<span style="color:#ffb4ab;">PV <strong>${pv}</strong>/${maxPv}</span> • <span style="color:#ddb7ff;">SAN <strong>${san}</strong>/${maxSan}</span> • <span style="color:#ecc246;">PE <strong>${pe}</strong>/${maxPe}</span>`;

        const statusBadge = !isCompatible
          ? `<span class="stitch-agent-status-pill is-mismatch" title="Os sistemas Ordem 1.3 e Sobrevivendo ao Horror não se mesclam">OUTRO SISTEMA</span>`
          : (agent.campaignId === camp.id
              ? `<span class="stitch-agent-status-pill is-avail">NA OPERAÇÃO</span>`
              : `<span class="stitch-agent-status-pill is-avail">DISPONÍVEL</span>`);

        const item = document.createElement("div");
        item.className = `invite-agent-pick-item stitch-invite-agent-row ${isSelected ? "selected" : ""} ${!isCompatible ? "disabled-mismatch" : ""}`;
        item.dataset.agentId = agent.id;

        item.innerHTML = `
          <input type="radio" name="invite_agent_radio" class="invite-pick-radio" ${isSelected ? "checked" : ""} ${!isCompatible ? "disabled" : ""} style="display:none;">
          <div class="invite-pick-avatar">
            <img src="${agent.image || agent.sheetPictureURL || "assets/thumbnails/arthur_cervero.webp"}" alt="${agent.name}">
          </div>
          <div class="invite-pick-info" style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="invite-pick-name">${agent.name}</span>
              <span class="stitch-class-mini-pill">${agent.className || "Agente"}</span>
            </div>
            <span class="invite-pick-meta">${agent.className || "Combatente"} • Origem: ${agent.origin || "Investigador"} • ${agent.className === "Sobrevivente" ? (agent.nex || "Estágio 1") : `NEX ${agent.nex || "5%"}`}</span>
            <div class="stitch-invite-vitals-mini">${vitalsLine}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
            ${statusBadge}
            <div class="stitch-radio-dot"></div>
          </div>
        `;

        if (isCompatible) {
          item.addEventListener("click", () => {
            list.querySelectorAll(".invite-agent-pick-item").forEach(i => {
              i.classList.remove("selected");
              const r = i.querySelector("input[type='radio']");
              if (r) r.checked = false;
            });
            item.classList.add("selected");
            const radio = item.querySelector("input[type='radio']");
            if (radio) radio.checked = true;
            state.selectedInviteAgentId = agent.id;
            playTacticalBeep("click");
          });
        } else {
          item.addEventListener("click", () => {
            playTacticalBeep("alert");
            showToast("Os sistemas Ordem 1.3 e Sobrevivendo ao Horror não se mesclam! Crie ou selecione uma ficha do mesmo sistema da mesa.", "warning");
          });
        }

        list.appendChild(item);
      });

      document.getElementById("btn-confirm-invite").disabled = !firstPicked;
    }

    // Botão Stitch: "+ Criar nova ficha para ingressar nesta mesa" (pré-seleciona o sistema da operação!)
    const createBtn = document.createElement("button");
    createBtn.type = "button";
    createBtn.className = "stitch-invite-new-agent-btn";
    createBtn.innerHTML = `
      <span class="material-symbols-outlined" style="font-size:18px;">person_add</span>
      <span>Criar nova ficha (${campSystem === "sobrevivendo_ao_horror" ? "Sobrevivendo ao Horror" : "Ordem 1.3"}) para ingressar nesta mesa</span>
    `;
    createBtn.addEventListener("click", () => {
      closeInviteModal();
      openCreatorModal(campSystem);
    });
    list.appendChild(createBtn);

    modal.classList.add("active");
  }

  function closeInviteModal() {
    const modal = document.getElementById("modal-invite");
    if (modal) modal.classList.remove("active");
  }

  async function confirmInviteAndJoin() {
    if (!state.selectedInviteAgentId || !state.activeInviteCampaign) {
      playTacticalBeep("alert");
      showToast("Selecione um agente compatível para enviar à missão!", "error");
      return;
    }

    const agent = state.userCharacters.find(c => c.id === state.selectedInviteAgentId);
    const camp = state.activeInviteCampaign;

    if (!agent) {
      showToast("Agente selecionado não encontrado!", "error");
      return;
    }

    const campSys = camp.game_mode === "sobrevivendo_ao_horror" ? "sobrevivendo_ao_horror" : "comum";
    if (getAgentRuleSystem(agent) !== campSys) {
      playTacticalBeep("alert");
      showToast("Isolamento de Sistema: esta ficha pertence a outro sistema e não pode se mesclar a esta campanha!", "error");
      return;
    }

    agent.campaignId = camp.id;
    agent.campaignName = camp.name;
    saveUserCharacters();

    // Garante que a campanha liste o agente nos participantes
    if (!camp.players) camp.players = [];
    if (!camp.players.includes(agent.id)) {
      camp.players.push(agent.id);
    }
    saveCampaigns();

    // Sincroniza vínculo com o servidor backend
    try {
      await fetch("/api/join_campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: camp.id,
          code: camp.code,
          character: agent,
          userId: state.userProfile?.id || "user_" + Date.now()
        })
      });
    } catch (err) {
      console.warn("Aviso ao sincronizar join com servidor:", err);
    }

    playTacticalBeep("success");
    showToast(`🚀 Agente <strong>${agent.name}</strong> alocado na missão! Redirecionando para a mesa tática...`, "success", 2500);

    // Redireciona para a mesa tática configurada
    setTimeout(() => {
      window.location.href = `tabletop.html?campaign=${encodeURIComponent(camp.id)}&role=${encodeURIComponent(agent.id)}&user=${encodeURIComponent(state.userProfile?.id || "player")}`;
    }, 1200);
  }

  // =========================================================================
  // 11. DOSSIÊ C.R.I.S MODAL
  // =========================================================================

  function openDossierModal(agent) {
    state.activeDossierChar = agent;
    const modal = document.getElementById("modal-dossier");
    const title = document.getElementById("modal-dossier-title");
    const sub = document.getElementById("modal-dossier-sub");
    const body = document.getElementById("modal-dossier-body");
    if (!modal || !body) return;

    if (title) title.textContent = `DOSSIÊ: ${agent.name.toUpperCase()} // C.R.I.S`;
    if (sub) sub.textContent = `${agent.className || 'Especialista'} • NEX ${agent.nex || '5%'} • ID: ${agent.id}`;

    const isReserve = !agent.campaignId;
    const attrs = agent.attributesMap || {
      AGI: agent.attributes?.dex || 1,
      FOR: agent.attributes?.str || 1,
      INT: agent.attributes?.int || 1,
      PRE: agent.attributes?.pre || 1,
      VIG: agent.attributes?.con || 1
    };

    const pv = agent.currentPv ?? agent.hp ?? 20;
    const maxPv = agent.maxPv ?? agent.max_hp ?? pv;
    const san = agent.currentSan ?? agent.san ?? 20;
    const maxSan = agent.maxSan ?? agent.max_san ?? san;
    const pe = agent.currentPe ?? agent.pe ?? 5;
    const maxPe = agent.maxPe ?? agent.max_pe ?? pe;

    // Aviso canônico se o agente estiver em reserva
    const reserveBannerHtml = isReserve ? `
      <div class="dossier-reserve-alert">
        <span style="font-size: 20px;">⚠️</span>
        <div>
          <strong>AGENTE EM RESERVA:</strong> Este personagem está cadastrado e pronto para missões, mas só entrará no mapa tático ao ser vinculado a uma operação ativa.
        </div>
      </div>
    ` : `
      <div style="display: flex; align-items: center; gap: 8px; background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.3); color: #34d399; padding: 8px 14px; border-radius: var(--radius-sm); font-size: 12px; margin-bottom: 16px;">
        <span>⚔️</span>
        <div><strong>ALOCADO NA OPERAÇÃO:</strong> ${agent.campaignName || getCampaignNameById(agent.campaignId)}</div>
      </div>
    `;

    const normalPic = agent.sheetPictureURL || agent.image || 'assets/thumbnails/arthur_cervero.webp';
    const hurtPic = agent.sheetPictureHurtURL || normalPic;
    const dyingPic = agent.sheetPictureDyingURL || normalPic;
    const disturbedPic = agent.sheetPictureDisturbedURL || normalPic;
    const crazyPic = agent.sheetPictureCrazyURL || normalPic;

    // Renderiza o conteúdo resumido do dossiê
    body.innerHTML = `
      ${reserveBannerHtml}

      <div style="display: grid; grid-template-columns: 100px 1fr; gap: 16px; align-items: center; background: rgba(8,11,17,0.7); padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); margin-bottom: 14px;">
        <div style="width: 100px; height: 100px; border-radius: var(--radius-md); border: 2px solid var(--gold-primary); overflow: hidden; background: #000; box-shadow: 0 0 12px var(--gold-glow);">
          <img id="dossier-main-pfp" src="${normalPic}" alt="${agent.name}" style="width: 100%; height: 100%; object-fit: cover; transition: all 0.2s ease;">
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <h3 style="font-family: var(--font-display); font-size: 22px; color: #ffffff;">${agent.name}</h3>
          <div style="font-family: var(--font-mono); font-size: 12px; color: var(--gold-bright);">
            ${agent.className || 'Combatente'} • Origem: ${agent.origin || agent.backgroundName || 'Investigador'} • NEX: ${agent.nex || '5%'}
          </div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
            Deslocamento: 9m / 6q • Defesa: ${agent.defense || (10 + (attrs.AGI || 1))} • Carga Máx: ${agent.maxLoad || 10} espaços
          </div>
        </div>
      </div>

      <!-- Galeria C.R.I.S dos 5 Estados Reativos -->
      <div style="margin-bottom: 16px; background: rgba(0,0,0,0.35); padding: 10px 14px; border-radius: var(--radius-sm); border: 1px solid rgba(255,255,255,0.06);">
        <span class="form-label" style="display: block; margin-bottom: 8px;">RETRATOS REATIVOS C.R.I.S (CLIQUE PARA VISUALIZAR):</span>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px;">
          <div class="dossier-state-pill" data-src="${normalPic}" title="Normal (PV > 50%)" style="cursor: pointer; text-align: center; background: rgba(0,0,0,0.4); padding: 6px; border-radius: 4px; border: 1px solid rgba(16,185,129,0.35);">
            <div style="width: 100%; aspect-ratio: 1; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
              <img src="${normalPic}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <span style="font-family: var(--font-mono); font-size: 8px; color: #34d399; font-weight: bold;">NORMAL</span>
          </div>
          <div class="dossier-state-pill" data-src="${hurtPic}" title="Ferido (PV ≤ 50%)" style="cursor: pointer; text-align: center; background: rgba(0,0,0,0.4); padding: 6px; border-radius: 4px; border: 1px solid rgba(245,158,11,0.35);">
            <div style="width: 100%; aspect-ratio: 1; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
              <img src="${hurtPic}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <span style="font-family: var(--font-mono); font-size: 8px; color: #fbbf24; font-weight: bold;">FERIDO</span>
          </div>
          <div class="dossier-state-pill" data-src="${dyingPic}" title="Morrendo (PV = 0)" style="cursor: pointer; text-align: center; background: rgba(0,0,0,0.4); padding: 6px; border-radius: 4px; border: 1px solid rgba(239,68,68,0.35);">
            <div style="width: 100%; aspect-ratio: 1; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
              <img src="${dyingPic}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <span style="font-family: var(--font-mono); font-size: 8px; color: #f87171; font-weight: bold;">MORRENDO</span>
          </div>
          <div class="dossier-state-pill" data-src="${disturbedPic}" title="Perturbado (SAN ≤ 50%)" style="cursor: pointer; text-align: center; background: rgba(0,0,0,0.4); padding: 6px; border-radius: 4px; border: 1px solid rgba(139,92,246,0.35);">
            <div style="width: 100%; aspect-ratio: 1; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
              <img src="${disturbedPic}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <span style="font-family: var(--font-mono); font-size: 8px; color: #a78bfa; font-weight: bold;">PERTURBADO</span>
          </div>
          <div class="dossier-state-pill" data-src="${crazyPic}" title="Enlouquecendo (SAN = 0)" style="cursor: pointer; text-align: center; background: rgba(0,0,0,0.4); padding: 6px; border-radius: 4px; border: 1px solid rgba(236,72,153,0.35);">
            <div style="width: 100%; aspect-ratio: 1; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
              <img src="${crazyPic}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <span style="font-family: var(--font-mono); font-size: 8px; color: #f472b6; font-weight: bold;">ENLOUQUECENDO</span>
          </div>
        </div>
      </div>

      <!-- Vitals e Pentagrama -->
      <div style="display: grid; grid-template-columns: 140px 1fr; gap: 16px; align-items: center; background: rgba(8,11,17,0.5); padding: 14px; border-radius: var(--radius-md); border: 1px solid rgba(255,255,255,0.05); margin-bottom: 16px;">
        <div style="width: 140px; height: 120px;">
          ${buildCompactPentagramSvg(attrs)}
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 12px;">
            <span style="color: #f87171; font-weight: bold;">PONTOS DE VIDA (PV):</span>
            <strong>${pv} / ${maxPv}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 12px;">
            <span style="color: #60a5fa; font-weight: bold;">SANIDADE (SAN):</span>
            <strong>${san} / ${maxSan}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 12px;">
            <span style="color: #facc15; font-weight: bold;">PONTOS DE ESFORÇO (PE):</span>
            <strong>${pe} / ${maxPe} (Limite por Turno: ${agent.peTurn || 1})</strong>
          </div>
        </div>
      </div>

      <!-- Perícias Treinadas -->
      <div style="margin-bottom: 16px;">
        <span class="form-label" style="display: block; margin-bottom: 6px;">PERÍCIAS REGISTRADAS:</span>
        <div class="review-skills-tags-wrap">
          ${(agent.skills || []).filter(s => parseInt(s.bonus, 10) > 0 || parseInt(s.trainingDegree, 10) > 0).map(s => `
            <span class="review-skill-tag" style="border-color: var(--gold-dim); color: var(--gold-bright);">
              ${s.name} (+${s.bonus || 5})
            </span>
          `).join('') || '<span style="color: var(--text-muted); font-size: 12px;">Nenhuma perícia treinada gravada.</span>'}
        </div>
      </div>

      <!-- Habilidades e Poderes -->
      <div>
        <span class="form-label" style="display: block; margin-bottom: 6px;">HABILIDADES E PODERES:</span>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${(agent.powers || agent.abilities || []).map(p => `
            <div style="background: rgba(0,0,0,0.4); padding: 8px 12px; border-radius: var(--radius-sm); border-left: 3px solid var(--gold-primary); font-size: 12px;">
              <strong style="color: #ffffff; display: block;">${p.name}</strong>
              <span style="color: var(--text-muted);">${p.description || ''}</span>
            </div>
          `).join('') || '<span style="color: var(--text-muted); font-size: 12px;">Nenhuma habilidade cadastrada.</span>'}
        </div>
      </div>
    `;

    const mainPfp = body.querySelector("#dossier-main-pfp");
    body.querySelectorAll(".dossier-state-pill").forEach(pill => {
      pill.addEventListener("click", () => {
        const src = pill.dataset.src;
        if (mainPfp && src) {
          mainPfp.src = src;
          body.querySelectorAll(".dossier-state-pill").forEach(p => p.style.boxShadow = "none");
          pill.style.boxShadow = "0 0 10px var(--gold-glow)";
          playTacticalBeep("step");
        }
      });
    });

    modal.classList.add("active");
  }

  function closeDossierModal() {
    const modal = document.getElementById("modal-dossier");
    if (modal) modal.classList.remove("active");
  }

  function popoutDossier() {
    if (!state.activeDossierChar) return;
    const url = `tabletop-cris.html?id=${state.activeDossierChar.id}`;
    window.open(url, `cris_${state.activeDossierChar.id}`, "width=1280,height=800,menubar=no,toolbar=no,location=no,status=no");
  }

  // =========================================================================
  // 12. ALOCAÇÃO & EXCLUSÃO DE AGENTES
  // =========================================================================

  function promptAgentAllocation(agent) {
    const isReserve = !agent.campaignId;
    let msg = `Alocar ou desvincular ${agent.name}:\n\n`;
    msg += `0. Colocar em RESERVA\n`;
    state.campaigns.forEach((c, idx) => {
      msg += `${idx + 1}. ${c.name} (${c.code})\n`;
    });
    msg += `\nDigite o número da campanha desejada (ou 0 para Reserva):`;

    const choice = prompt(msg, isReserve ? "1" : "0");
    if (choice === null) return;

    const num = parseInt(choice.trim(), 10);
    if (num === 0) {
      agent.campaignId = null;
      agent.campaignName = null;
      saveUserCharacters();
      renderAgentsGrid();
      renderCampaigns();
      playTacticalBeep("step");
      showToast(`Agente <strong>${agent.name}</strong> movido para a Reserva.`, "normal");
    } else if (num >= 1 && num <= state.campaigns.length) {
      const camp = state.campaigns[num - 1];
      agent.campaignId = camp.id;
      agent.campaignName = camp.name;
      if (!camp.players) camp.players = [];
      if (!camp.players.includes(agent.id)) camp.players.push(agent.id);
      saveUserCharacters();
      saveCampaigns();
      renderAgentsGrid();
      renderCampaigns();
      playTacticalBeep("success");
      showToast(`Agente <strong>${agent.name}</strong> alocado na campanha <strong>${camp.name}</strong>!`, "success");
    } else {
      showToast("⚠️ Opção inválida.", "error");
    }
  }

  function confirmDeleteAgent(agent) {
    const ok = confirm(`CONFIDENCIAL // ORDO REALITAS\n\nTem certeza de que deseja apagar permanentemente os registros do agente "${agent.name}"?`);
    if (ok) {
      state.userCharacters = state.userCharacters.filter(c => c.id !== agent.id);
      saveUserCharacters();
      renderAgentsGrid();
      renderCampaigns();
      renderTicker();
      playTacticalBeep("alert");
      showToast(`🗑️ Registros do agente <strong>${agent.name}</strong> eliminados.`, "normal");
    }
  }

  // =========================================================================
  // 13. IMPORTAÇÃO RÁPIDA DE AGENTES CANÔNICOS
  // =========================================================================

  function importCanonicalPresetAgents() {
    const presets = [
      {
        id: "arthur_cervero",
        name: "Arthur Cervero",
        className: "Especialista",
        origin: "Músico",
        nex: "50%",
        image: "assets/thumbnails/arthur_cervero.webp",
        attributesMap: { AGI: 3, FOR: 1, INT: 3, PRE: 4, VIG: 2 },
        hp: 48, max_hp: 52, san: 52, max_san: 65, pe: 46, max_pe: 55, defense: 18,
        campaignId: "osnf",
        campaignName: "O Segredo na Floresta"
      },
      {
        id: "joui_jouki",
        name: "Joui Jouki",
        className: "Combatente",
        origin: "Atleta",
        nex: "50%",
        image: "assets/thumbnails/joui_jouki.webp",
        attributesMap: { AGI: 4, FOR: 2, INT: 1, PRE: 2, VIG: 3 },
        hp: 68, max_hp: 68, san: 40, max_san: 40, pe: 35, max_pe: 35, defense: 20,
        campaignId: "osnf",
        campaignName: "O Segredo na Floresta"
      },
      {
        id: "dante",
        name: "Dante",
        className: "Ocultista",
        origin: "Religioso",
        nex: "50%",
        image: "assets/thumbnails/dante.webp",
        attributesMap: { AGI: 1, FOR: 1, INT: 3, PRE: 4, VIG: 2 },
        hp: 42, max_hp: 42, san: 68, max_san: 68, pe: 50, max_pe: 50, defense: 14,
        campaignId: null // Reserva
      }
    ];

    presets.forEach(p => {
      if (!state.userCharacters.some(c => c.id === p.id)) {
        state.userCharacters.push(p);
      }
    });

    saveUserCharacters();
    renderAgentsGrid();
    renderCampaigns();
    renderTicker();

    playTacticalBeep("success");
    showToast("⚡ Agentes canônicos Arthur, Joui e Dante importados!", "success");
  }

  // =========================================================================
  // 14. MODAL NOVA CAMPANHA / OPERAÇÃO
  // =========================================================================

  function openNewCampaignModal() {
    const modal = document.getElementById("modal-new-campaign");
    const codeInput = document.getElementById("new-camp-code");
    const nameInput = document.getElementById("new-camp-name");

    if (modal && codeInput) {
      codeInput.value = generateInviteCode();
      if (nameInput) nameInput.value = "";
      modal.classList.add("active");
    }
  }

  function closeNewCampaignModal() {
    const modal = document.getElementById("modal-new-campaign");
    if (modal) modal.classList.remove("active");
  }

  async function saveNewCampaign() {
    const nameInput = document.getElementById("new-camp-name");
    const scenarioSelect = document.getElementById("new-camp-scenario");
    const modeSelect = document.getElementById("new-camp-mode");
    const codeInput = document.getElementById("new-camp-code");

    const name = (nameInput && nameInput.value.trim()) || "Nova Operação";
    const scenarioId = scenarioSelect ? scenarioSelect.value : "chale_carpazinha";
    const scenarioTitle = scenarioSelect ? scenarioSelect.options[scenarioSelect.selectedIndex].text : "Chalé de Carpazinha";
    const mode = modeSelect ? modeSelect.value : "comum";
    const code = (codeInput && codeInput.value.trim()) || generateInviteCode();

    const newCamp = {
      id: "camp_" + Math.random().toString(36).substring(2, 9),
      name: name,
      title: name,
      code: code,
      active_scenario_id: scenarioId,
      active_scenario_title: scenarioTitle,
      game_mode: mode,
      gm_id: state.userProfile?.id || "master",
      creatorId: state.userProfile?.id || "master",
      creatorName: state.userProfile?.codename || "Mestre",
      players: []
    };

    state.campaigns.unshift(newCamp);
    saveCampaigns();

    // Sincroniza com servidor backend se disponível
    try {
      await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: newCamp.id,
          name: name,
          title: name,
          code: code,
          scenario: scenarioId,
          active_scenario_id: scenarioId,
          active_scenario_title: scenarioTitle,
          game_mode: mode,
          creatorId: state.userProfile?.id || "master",
          creatorName: state.userProfile?.codename || "Mestre"
        })
      });
    } catch (_) {}

    closeNewCampaignModal();
    renderCampaigns();
    renderTicker();

    playTacticalBeep("success");
    showToast(`🎲 Operação <strong>${newCamp.name}</strong> criada com o código <strong>${newCamp.code}</strong>!`, "success");
  }

  // =========================================================================
  // 15. MODAL EDITAR PERFIL DO USUÁRIO
  // =========================================================================

  let tempProfileAvatar = null;

  function openProfileModal() {
    const modal = document.getElementById("modal-profile");
    const nameInput = document.getElementById("edit-profile-name");
    const rankSelect = document.getElementById("edit-profile-rank");
    const pinInput = document.getElementById("edit-profile-pin");
    const recDisplay = document.getElementById("profile-recovery-key-display");
    const idBadge = document.getElementById("profile-id-badge");
    const statusLine = document.getElementById("profile-vault-status-line");
    const grid = document.getElementById("profile-avatars-grid");
    const previewImg = document.getElementById("profile-preview-img");

    if (modal && nameInput && rankSelect && grid && state.userProfile) {
      nameInput.value = state.userProfile.codename || "Investigador";
      rankSelect.value = state.userProfile.rank || "Investigador // NEX 5%";
      if (pinInput) pinInput.value = "";
      if (idBadge) idBadge.textContent = state.userProfile.id;
      const recKey = getRecoveryKeyForProfile(state.userProfile.id) || "SINCRONIZANDO...";
      if (recDisplay) recDisplay.textContent = recKey;
      if (statusLine) {
        statusLine.textContent = `COFRE ATIVO • ${(state.userCharacters || []).length} FICHA(S) SALVA(S) EM DISCO${state.userProfile.hasPin ? " • PROTEGIDO POR PIN" : ""}`;
      }

      tempProfileAvatar = state.userProfile.avatar || "assets/thumbnails/arthur_cervero.webp";
      if (previewImg) previewImg.src = tempProfileAvatar;

      grid.innerHTML = "";
      CANONICAL_PORTRAITS.forEach(p => {
        const btn = document.createElement("div");
        btn.className = `profile-preset-btn ${p.path === tempProfileAvatar ? "selected" : ""}`;
        btn.title = p.name;
        btn.innerHTML = `<img src="${p.path}" alt="${p.name}">`;
        btn.onclick = () => {
          tempProfileAvatar = p.path;
          if (previewImg) previewImg.src = p.path;
          grid.querySelectorAll(".profile-preset-btn").forEach(b => b.classList.remove("selected"));
          btn.classList.add("selected");
          playTacticalBeep("click");
        };
        grid.appendChild(btn);
      });

      const fileInput = document.getElementById("profile-upload-file");
      const triggerBtn = document.getElementById("btn-profile-upload-trigger");
      if (fileInput && triggerBtn) {
        triggerBtn.onclick = () => fileInput.click();
        fileInput.onchange = e => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) {
            showToast("Arquivo muito grande. O limite é de 5MB.", "warning");
            return;
          }
          const reader = new FileReader();
          reader.onload = async ev => {
            tempProfileAvatar = await uploadImageIfBase64(ev.target.result);
            if (previewImg) previewImg.src = tempProfileAvatar;
            grid.querySelectorAll(".profile-preset-btn").forEach(b => b.classList.remove("selected"));
            playTacticalBeep("action");
            showToast("Foto carregada no servidor! Clique em Salvar no Cofre para confirmar.", "info");
          };
          reader.readAsDataURL(file);
        };
      }

      modal.classList.add("active");
    }
  }

  function closeProfileModal() {
    const modal = document.getElementById("modal-profile");
    if (modal) modal.classList.remove("active");
  }

  async function saveProfileModal() {
    const nameInput = document.getElementById("edit-profile-name");
    const rankSelect = document.getElementById("edit-profile-rank");
    const pinInput = document.getElementById("edit-profile-pin");

    if (nameInput) state.userProfile.codename = nameInput.value.trim() || "Agente Corvo";
    if (rankSelect) state.userProfile.rank = rankSelect.value;
    if (tempProfileAvatar) state.userProfile.avatar = tempProfileAvatar;

    const pinRaw = pinInput ? pinInput.value.trim() : "";
    const extraOpts = {};
    if (pinRaw.toUpperCase() === "REMOVER") {
      extraOpts.newPin = "";
    } else if (pinRaw.length >= 3) {
      extraOpts.newPin = pinRaw;
    }

    localStorage.setItem("ordo_user_profile", JSON.stringify(state.userProfile));
    await syncProfileToServer(extraOpts);
    renderUserProfile();
    closeProfileModal();

    playTacticalBeep("success");
    showToast("Cofre do perfil sincronizado e salvo no servidor!", "success");
  }

  function exportProfileBackupJson() {
    if (!state.userProfile) {
      showToast("Nenhum perfil ativo para exportar.", "warning");
      return;
    }
    const bundle = {
      schema: "ordo_realitas_profile_vault_v1",
      exportedAt: new Date().toISOString(),
      profile: state.userProfile,
      recoveryKey: getRecoveryKeyForProfile(state.userProfile.id) || null,
      characters: state.userCharacters || [],
      campaigns: state.campaigns || []
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeSlug = String(state.userProfile.codename || "investigador")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "_");
    a.href = url;
    a.download = `${safeSlug}.ordo-profile.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    playTacticalBeep("success");
    showToast("Arquivo de backup (.ordo-profile.json) exportado com sucesso!", "success");
  }

  function importProfileBackupFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      try {
        const parsed = JSON.parse(String(ev.target.result || "{}"));
        if (!parsed || (!parsed.profile && !Array.isArray(parsed.characters))) {
          showToast("Arquivo JSON inválido: não contém um Cofre Ordo Realitas.", "error");
          return;
        }
        const importedProf = parsed.profile || state.userProfile || {
          id: "usr_" + Math.random().toString(36).slice(2, 9),
          codename: "Investigador Restaurado",
          rank: "Investigador // NEX 5%",
          avatar: "assets/thumbnails/arthur_cervero.webp"
        };
        const importedChars = Array.isArray(parsed.characters) ? parsed.characters : [];
        const importedCamps = Array.isArray(parsed.campaigns) ? parsed.campaigns : (state.campaigns || []);

        const res = await fetch("/api/profiles/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: importedProf,
            sessionToken: getSessionTokenForProfile(importedProf.id),
            characters: importedChars,
            campaigns: importedCamps
          })
        });
        const reg = await res.json();
        if (res.ok && reg && reg.success) {
          document.getElementById("modal-welcome")?.classList.remove("active");
          document.getElementById("modal-profile")?.classList.remove("active");
          applyLoadedProfileRecord(reg, false);
          playTacticalBeep("success");
          showToast(`Backup restaurado e salvo no servidor: <strong>${reg.profile.codename}</strong> (${reg.characters.length} ficha(s))!`, "success", 5000);
        } else {
          showToast(reg?.error || "Erro ao registrar backup no servidor.", "error");
        }
      } catch (err) {
        showToast("Falha ao ler o arquivo JSON de backup.", "error");
      }
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // 16. MODAL DO TÚNEL CLOUDFLARE
  // =========================================================================

  function openTunnelModal() {
    const modal = document.getElementById("modal-tunnel");
    const urlInput = document.getElementById("tunnel-url-input");
    if (modal && urlInput) {
      urlInput.value = localStorage.getItem("ordo_cloudflare_tunnel") || "";
      modal.classList.add("active");
    }
  }

  function closeTunnelModal() {
    const modal = document.getElementById("modal-tunnel");
    if (modal) modal.classList.remove("active");
  }

  function saveTunnelConfig() {
    const urlInput = document.getElementById("tunnel-url-input");
    const val = (urlInput && urlInput.value.trim()) || "";
    if (val) {
      localStorage.setItem("ordo_cloudflare_tunnel", val);
      showToast("🟢 URL do Túnel Cloudflare salva!", "success");
    } else {
      localStorage.removeItem("ordo_cloudflare_tunnel");
      showToast("🔴 Conexão definida para modo Local.", "normal");
    }
    renderTunnelStatus();
    closeTunnelModal();
  }

  // =========================================================================
  // 17. CONFIGURAÇÃO DE EVENT LISTENERS GLOBAIS
  // =========================================================================

  function setupGlobalEventListeners() {
    // Top Bar Actions
    document.getElementById("btn-open-creator-modal")?.addEventListener("click", () => {
      playTacticalBeep("click");
      openCreatorModal();
    });

    document.getElementById("btn-open-new-campaign-modal")?.addEventListener("click", () => {
      playTacticalBeep("click");
      openNewCampaignModal();
    });

    document.getElementById("tunnel-status-badge")?.addEventListener("click", e => {
      const tUrl = e.currentTarget.dataset.tunnelUrl;
      if (tUrl) {
        copyToClipboard(tUrl, "URL do Túnel Cloudflare copiada!");
      } else {
        openTunnelModal();
      }
    });

    document.getElementById("user-profile-widget")?.addEventListener("click", () => {
      playTacticalBeep("click");
      if (!state.userProfile || !state.userProfile.id) {
        openWelcomeModal();
      } else {
        openProfileModal();
      }
    });

    // Modal Welcome & Vault Actions
    document.getElementById("btn-close-welcome")?.addEventListener("click", () => {
      if (state.userProfile?.id) {
        document.getElementById("modal-welcome")?.classList.remove("active");
      }
    });
    document.getElementById("btn-confirm-welcome")?.addEventListener("click", confirmWelcome);
    document.getElementById("welcome-name-input")?.addEventListener("keydown", e => {
      if (e.key === "Enter") confirmWelcome();
    });
    const submitPinChallenge = () => {
      const val = document.getElementById("welcome-login-pin-input")?.value?.trim() || "";
      if (!pendingPinProfileTarget || !val) {
        showToast("Digite o PIN ou a Chave de Recuperação!", "warning");
        return;
      }
      attemptLoginSavedProfile(pendingPinProfileTarget, val);
    };
    document.getElementById("btn-submit-pin-login")?.addEventListener("click", submitPinChallenge);
    document.getElementById("welcome-login-pin-input")?.addEventListener("keydown", e => {
      if (e.key === "Enter") submitPinChallenge();
    });
    document.getElementById("btn-welcome-import-backup")?.addEventListener("click", () => {
      document.getElementById("welcome-import-backup-file")?.click();
    });
    document.getElementById("welcome-import-backup-file")?.addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (f) importProfileBackupFile(f);
      e.target.value = "";
    });

    // Ingress Quick Bar
    const submitIngress = () => {
      const input = document.getElementById("ingress-code-input");
      if (input && input.value.trim()) {
        playTacticalBeep("click");
        handleInviteCode(input.value.trim());
      } else {
        showToast("⚠️ Digite um código de convite (ex: ORD-872)", "error");
      }
    };

    document.getElementById("btn-submit-ingress")?.addEventListener("click", submitIngress);
    document.getElementById("ingress-code-input")?.addEventListener("keydown", e => {
      if (e.key === "Enter") submitIngress();
    });

    // Modal Criador Wizard Actions
    document.getElementById("btn-close-creator")?.addEventListener("click", closeCreatorModal);
    document.getElementById("btn-wizard-prev")?.addEventListener("click", () => {
      goToWizardStep(state.creatorDraft.step - 1);
    });
    document.getElementById("btn-wizard-next")?.addEventListener("click", () => {
      goToWizardStep(state.creatorDraft.step + 1);
    });
    document.getElementById("btn-wizard-finish")?.addEventListener("click", finishRecruitment);

    document.querySelectorAll(".wizard-step-node").forEach(node => {
      node.addEventListener("click", () => {
        const s = parseInt(node.dataset.step, 10);
        goToWizardStep(s);
      });
    });

    // Modal Invite Actions
    document.getElementById("btn-close-invite")?.addEventListener("click", closeInviteModal);
    document.getElementById("btn-cancel-invite")?.addEventListener("click", closeInviteModal);
    document.getElementById("btn-confirm-invite")?.addEventListener("click", confirmInviteAndJoin);

    // Modal Dossier Actions
    document.getElementById("btn-close-dossier")?.addEventListener("click", closeDossierModal);
    document.getElementById("btn-close-dossier-footer")?.addEventListener("click", closeDossierModal);
    document.getElementById("btn-popout-dossier")?.addEventListener("click", popoutDossier);

    // Modal Nova Campanha Actions
    document.getElementById("btn-close-new-campaign")?.addEventListener("click", closeNewCampaignModal);
    document.getElementById("btn-cancel-new-camp")?.addEventListener("click", closeNewCampaignModal);
    document.getElementById("btn-save-new-campaign")?.addEventListener("click", saveNewCampaign);
    document.getElementById("btn-regenerate-code")?.addEventListener("click", () => {
      const codeInput = document.getElementById("new-camp-code");
      if (codeInput) {
        codeInput.value = generateInviteCode();
        playTacticalBeep("step");
      }
    });

    // Modal Perfil & Cofre Actions
    document.getElementById("btn-close-profile")?.addEventListener("click", closeProfileModal);
    document.getElementById("btn-cancel-profile")?.addEventListener("click", closeProfileModal);
    document.getElementById("btn-save-profile")?.addEventListener("click", saveProfileModal);
    document.getElementById("btn-copy-recovery-key")?.addEventListener("click", () => {
      const key = getRecoveryKeyForProfile(state.userProfile?.id);
      if (key) copyToClipboard(key, "Chave de Recuperação copiada! Guarde em local seguro.");
      else showToast("Sincronize o perfil para gerar sua chave.", "info");
    });
    document.getElementById("btn-export-profile-json")?.addEventListener("click", exportProfileBackupJson);
    document.getElementById("btn-import-profile-json")?.addEventListener("click", () => {
      document.getElementById("profile-import-backup-file")?.click();
    });
    document.getElementById("profile-import-backup-file")?.addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (f) importProfileBackupFile(f);
      e.target.value = "";
    });
    document.getElementById("btn-switch-profile")?.addEventListener("click", async () => {
      await syncProfileToServer();
      closeProfileModal();
      openWelcomeModal(true);
    });

    // Modal Túnel Actions
    document.getElementById("btn-close-tunnel")?.addEventListener("click", closeTunnelModal);
    document.getElementById("btn-close-tunnel-dialog")?.addEventListener("click", closeTunnelModal);
    document.getElementById("btn-save-tunnel")?.addEventListener("click", saveTunnelConfig);

    // Modal Importador C.R.I.S Actions
    setupCrisImportModalEvents();
    setupAgentPortraitsModalEvents();

    // Fechamento de modais clicando no backdrop escuro (exceto modal-welcome se ainda não houver perfil!)
    document.querySelectorAll(".lobby-modal-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", e => {
        if (e.target === backdrop) {
          if (backdrop.id === "modal-welcome" && (!state.userProfile || !state.userProfile.id)) {
            return;
          }
          backdrop.classList.remove("active");
        }
      });
    });

    // Atualiza relógio do ticker a cada 1 segundo
    setInterval(renderTicker, 1000);
  }

  // =========================================================================
  // 17B. IMPORTADOR DO C.R.I.S (crisordemparanormal.com -> VTT)
  // =========================================================================

  function buildCrisBookmarkletCode() {
    // Script autocontido para rodar na aba do crisordemparanormal.com/agente/<ID>
    const fnStr = `(async()=>{try{if(!location.hostname.includes("crisordemparanormal")){alert("Abra uma ficha no crisordemparanormal.com primeiro!");return;}const m=location.pathname.match(/\\/agente\\/(?:[^/]+\\/)*([A-Za-z0-9_-]{6,})/);if(!m){alert("Abra a página da ficha de um agente (/agente/...) para exportar.");return;}const id=m[1];let token="";try{token=await new Promise(res=>{const req=indexedDB.open("firebaseLocalStorageDb");req.onerror=()=>res("");req.onsuccess=()=>{try{const db=req.result;if(!db.objectStoreNames.contains("firebaseLocalStorage")){res("");return;}const tx=db.transaction("firebaseLocalStorage","readonly");const st=tx.objectStore("firebaseLocalStorage");const all=st.getAll();all.onsuccess=()=>{const hit=(all.result||[]).find(x=>x&&x.value&&x.value.stsTokenManager&&x.value.stsTokenManager.accessToken);res(hit?hit.value.stsTokenManager.accessToken:"");};all.onerror=()=>res("");}catch(e){res("");}};});}catch(e){}const headers={Accept:"application/json"};if(token)headers.Authorization="Bearer "+token;const r=await fetch("https://firestore.googleapis.com/v1/projects/cris-ordem-paranormal/databases/(default)/documents/characters/"+encodeURIComponent(id),{headers});if(!r.ok){alert("Não foi possível ler a ficha (HTTP "+r.status+"). Verifique se você está logado no C.R.I.S.");return;}const doc=await r.json();const unwrap=v=>{if(!v||typeof v!=="object")return v;if("nullValue"in v)return null;if("booleanValue"in v)return Boolean(v.booleanValue);if("integerValue"in v)return parseInt(v.integerValue,10);if("doubleValue"in v)return Number(v.doubleValue);if("stringValue"in v)return String(v.stringValue);if("timestampValue"in v)return String(v.timestampValue);if("arrayValue"in v)return(v.arrayValue&&v.arrayValue.values||[]).map(unwrap);if("mapValue"in v){const o={};const f=(v.mapValue&&v.mapValue.fields)||{};for(const k of Object.keys(f))o[k]=unwrap(f[k]);return o;}return v;};const data=unwrap({mapValue:{fields:doc.fields||{}}});data.crisOriginalId=id;const json=JSON.stringify(data,null,2);try{await navigator.clipboard.writeText(json);}catch(e){}const slug=(data.name||"agente").toLowerCase().replace(/[^a-z0-9]+/gi,"-").replace(/(^-|-$)/g,"");const blob=new Blob([json],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(slug||"agente")+".cris.json";document.body.appendChild(a);a.click();a.remove();alert("Ficha '"+(data.name||id)+"' exportada! Arquivo .cris.json baixado e JSON copiado para a área de transferência.");}catch(err){alert("Erro ao exportar do C.R.I.S: "+(err.message||err));}})();`;
    return "javascript:" + encodeURIComponent(fnStr);
  }

  function switchCrisImportTab(tabKey) {
    document.querySelectorAll("[data-cris-tab]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.crisTab === tabKey);
    });
    document.getElementById("cris-pane-url")?.classList.toggle("active", tabKey === "url");
    document.getElementById("cris-pane-bookmarklet")?.classList.toggle("active", tabKey === "bookmarklet");
  }

  function openCrisImportModal(initialTab = "url") {
    const modal = document.getElementById("modal-cris-import");
    if (!modal) return;
    const bmLink = document.getElementById("cris-bookmarklet-link");
    if (bmLink) bmLink.href = buildCrisBookmarkletCode();
    const statusEl = document.getElementById("cris-url-status");
    if (statusEl) statusEl.style.display = "none";
    switchCrisImportTab(initialTab);
    modal.classList.add("active");
  }

  function closeCrisImportModal() {
    document.getElementById("modal-cris-import")?.classList.remove("active");
  }

  function setCrisUrlStatus(msg, tone = "info") {
    const el = document.getElementById("cris-url-status");
    if (!el) return;
    const palette = {
      info: { bg: "rgba(0,218,243,0.1)", border: "rgba(0,218,243,0.3)", color: "#8aefff" },
      error: { bg: "rgba(255,77,77,0.12)", border: "rgba(255,77,77,0.35)", color: "#ffb3b3" },
      warn: { bg: "rgba(236,194,70,0.12)", border: "rgba(236,194,70,0.35)", color: "#f6df90" },
      success: { bg: "rgba(46,204,113,0.12)", border: "rgba(46,204,113,0.35)", color: "#9bf0be" }
    }[tone] || {};
    el.style.display = "block";
    el.style.background = palette.bg;
    el.style.border = `1px solid ${palette.border}`;
    el.style.color = palette.color;
    el.innerHTML = msg;
  }

  function finalizeCrisCharacterImport(rawData) {
    if (!window.CrisEngine || typeof window.CrisEngine.importFromCrisJson !== "function") {
      throw new Error("CrisEngine.importFromCrisJson não está disponível.");
    }
    const charObj = window.CrisEngine.importFromCrisJson(rawData);
    state.userCharacters.unshift(charObj);
    saveUserCharacters();
    renderAgentsGrid();
    renderTicker();
    closeCrisImportModal();
    playTacticalBeep("success");
    const sysLbl = charObj.ruleSystem === "sobrevivendo_ao_horror" ? "Sobrevivendo ao Horror" : "Ordem 1.3";
    showToast(`Ficha <strong>${charObj.name}</strong> (${charObj.className} • ${charObj.nex} • ${sysLbl}) importada do C.R.I.S!`, "success", 5500);
    return charObj;
  }

  async function handleCrisFetchUrl() {
    const input = document.getElementById("cris-import-url-input");
    const btn = document.getElementById("btn-cris-fetch-url");
    const urlOrId = (input?.value || "").trim();
    if (!urlOrId) {
      setCrisUrlStatus("Cole o link da ficha no C.R.I.S ou o ID do agente.", "warn");
      return;
    }

    if (btn) btn.disabled = true;
    setCrisUrlStatus("Consultando ficha pública no C.R.I.S...", "info");

    try {
      const resp = await fetch("/api/cris/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urlOrId })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        if (data.requiresBookmarklet) {
          setCrisUrlStatus(
            `${data.error} <button type="button" id="btn-cris-jump-bookmarklet" class="btn-ordo-secondary" style="margin-top:8px;font-size:11px;padding:4px 10px;">Ir para Bookmarklet &amp; JSON</button>`,
            "warn"
          );
          document.getElementById("btn-cris-jump-bookmarklet")?.addEventListener("click", () => {
            switchCrisImportTab("bookmarklet");
          });
        } else {
          setCrisUrlStatus(data.error || "Não foi possível puxar a ficha.", "error");
        }
        return;
      }

      finalizeCrisCharacterImport(data.rawCharacter);
    } catch (err) {
      setCrisUrlStatus(`Erro de conexão: ${err.message || err}`, "error");
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function setupCrisImportModalEvents() {
    document.getElementById("btn-open-cris-import-modal")?.addEventListener("click", () => openCrisImportModal("url"));
    document.getElementById("btn-vault-open-cris-import")?.addEventListener("click", () => openCrisImportModal("url"));
    document.getElementById("btn-close-cris-import")?.addEventListener("click", closeCrisImportModal);
    document.getElementById("btn-close-cris-import-footer")?.addEventListener("click", closeCrisImportModal);

    document.querySelectorAll("[data-cris-tab]").forEach(btn => {
      btn.addEventListener("click", () => switchCrisImportTab(btn.dataset.crisTab));
    });

    document.getElementById("btn-cris-fetch-url")?.addEventListener("click", handleCrisFetchUrl);
    document.getElementById("cris-import-url-input")?.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleCrisFetchUrl();
      }
    });

    document.getElementById("btn-copy-cris-bookmarklet")?.addEventListener("click", async () => {
      const rawJs = decodeURIComponent(buildCrisBookmarkletCode().replace(/^javascript:/, ""));
      try {
        await navigator.clipboard.writeText(rawJs);
        showToast("Script do exportador copiado! Cole no Console (F12) da aba do C.R.I.S ou salve como favorito.", "success", 4500);
      } catch (e) {
        showToast("Não foi possível copiar automaticamente. Arraste o botão roxo para a barra de favoritos.", "warning");
      }
    });

    document.getElementById("btn-cris-pick-json-file")?.addEventListener("click", () => {
      document.getElementById("cris-import-json-file")?.click();
    });

    document.getElementById("cris-import-json-file")?.addEventListener("change", async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const text = await f.text();
        const ta = document.getElementById("cris-import-json-textarea");
        if (ta) ta.value = text;
        finalizeCrisCharacterImport(text);
      } catch (err) {
        showToast(`Arquivo JSON inválido: ${err.message || err}`, "error");
      } finally {
        e.target.value = "";
      }
    });

    document.getElementById("btn-cris-import-json-submit")?.addEventListener("click", () => {
      const ta = document.getElementById("cris-import-json-textarea");
      const rawText = (ta?.value || "").trim();
      if (!rawText) {
        showToast("Cole o JSON exportado do C.R.I.S ou carregue um arquivo .cris.json.", "warning");
        return;
      }
      try {
        finalizeCrisCharacterImport(rawText);
        if (ta) ta.value = "";
      } catch (err) {
        showToast(`Erro ao ler JSON do C.R.I.S: ${err.message || err}`, "error");
      }
    });
  }

  // =========================================================================
  // 17C. FICHA DIRETA NO LOBBY + EDITOR DE RETRATOS (PADRÃO E ESTADOS)
  // =========================================================================

  function openAgentFullSheet(agent) {
    if (!agent || !agent.id) return;
    // Garante que a ficha esteja salva em localStorage antes de abrir tabletop-cris.html
    try {
      localStorage.setItem(`cris_char_${agent.id}`, JSON.stringify(agent));
    } catch (e) {}
    const campParam = agent.campaignId ? `&campaign=${encodeURIComponent(agent.campaignId)}` : "";
    const url = `tabletop-cris.html?char=${encodeURIComponent(agent.id)}&folder=sheet&role=gm${campParam}`;
    window.open(url, "_blank");
  }

  let _editingPortraitsAgentId = null;

  function openAgentPortraitsModal(agent) {
    if (!agent) return;
    _editingPortraitsAgentId = agent.id;
    const modal = document.getElementById("modal-agent-portraits");
    if (!modal) return;

    const title = document.getElementById("agent-portraits-title");
    if (title) title.textContent = `RETRATOS // ${(agent.name || "AGENTE").toUpperCase()}`;

    const fallback = "assets/thumbnails/arthur_cervero.webp";
    const normal = agent.sheetPictureURL || agent.image || fallback;
    const map = {
      normal,
      hurt: agent.sheetPictureHurtURL || normal,
      dying: agent.sheetPictureDyingURL || normal,
      disturbed: agent.sheetPictureDisturbedURL || normal,
      crazy: agent.sheetPictureCrazyURL || normal
    };

    Object.entries(map).forEach(([k, val]) => {
      const inp = document.getElementById(`lobby-input-pic-${k}`);
      const prev = document.getElementById(`lobby-preview-pic-${k}`);
      if (inp) inp.value = val || "";
      if (prev) prev.src = val || fallback;
    });

    modal.classList.add("active");
  }

  function closeAgentPortraitsModal() {
    document.getElementById("modal-agent-portraits")?.classList.remove("active");
    _editingPortraitsAgentId = null;
  }

  async function saveAgentPortraitsModal() {
    const agent = state.userCharacters.find(c => c.id === _editingPortraitsAgentId);
    if (!agent) return;

    const getVal = id => (document.getElementById(id)?.value || "").trim();
    const normalUrl = getVal("lobby-input-pic-normal") || agent.sheetPictureURL || agent.image || "assets/thumbnails/arthur_cervero.webp";

    agent.sheetPictureURL = normalUrl;
    agent.image = normalUrl;
    agent.sheetPictureHurtURL = getVal("lobby-input-pic-hurt") || normalUrl;
    agent.sheetPictureDyingURL = getVal("lobby-input-pic-dying") || normalUrl;
    agent.sheetPictureDisturbedURL = getVal("lobby-input-pic-disturbed") || normalUrl;
    agent.sheetPictureCrazyURL = getVal("lobby-input-pic-crazy") || normalUrl;

    try {
      localStorage.setItem(`cris_char_${agent.id}`, JSON.stringify(agent));
    } catch (e) {}

    saveUserCharacters();
    fetch("/api/save_character", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ character: agent })
    }).catch(() => {});

    renderAgentsGrid();
    if (state.activeDossierChar && state.activeDossierChar.id === agent.id) {
      openDossierModal(agent);
    }

    closeAgentPortraitsModal();
    playTacticalBeep("success");
    showToast(`Retratos de <strong>${agent.name}</strong> atualizados com sucesso!`, "success");
  }

  function setupAgentPortraitsModalEvents() {
    document.getElementById("btn-dossier-open-sheet")?.addEventListener("click", () => {
      if (state.activeDossierChar) {
        openAgentFullSheet(state.activeDossierChar);
      }
    });
    document.getElementById("btn-dossier-edit-portraits")?.addEventListener("click", () => {
      if (state.activeDossierChar) {
        openAgentPortraitsModal(state.activeDossierChar);
      }
    });

    document.getElementById("btn-close-agent-portraits")?.addEventListener("click", closeAgentPortraitsModal);
    document.getElementById("btn-cancel-agent-portraits")?.addEventListener("click", closeAgentPortraitsModal);
    document.getElementById("btn-save-agent-portraits")?.addEventListener("click", saveAgentPortraitsModal);

    let activeStateKey = null;
    const picker = document.getElementById("lobby-portrait-file-picker");

    document.querySelectorAll(".btn-lobby-upload-portrait").forEach(btn => {
      btn.addEventListener("click", () => {
        activeStateKey = btn.dataset.state;
        picker?.click();
      });
    });

    ["normal", "hurt", "dying", "disturbed", "crazy"].forEach(k => {
      const inp = document.getElementById(`lobby-input-pic-${k}`);
      inp?.addEventListener("input", () => {
        const prev = document.getElementById(`lobby-preview-pic-${k}`);
        if (prev && inp.value.trim()) prev.src = inp.value.trim();
      });
    });

    picker?.addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (!f || !activeStateKey) return;
      const targetState = activeStateKey;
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
            const inp = document.getElementById(`lobby-input-pic-${targetState}`);
            const prev = document.getElementById(`lobby-preview-pic-${targetState}`);
            if (inp) inp.value = data.url;
            if (prev) prev.src = data.url;
            showToast("Imagem enviada e pronta para salvar!", "info", 2500);
          } else {
            showToast(data?.error || "Falha ao enviar imagem.", "error");
          }
        } catch (err) {
          showToast(`Erro no upload: ${err.message || err}`, "error");
        }
      };
      reader.readAsDataURL(f);
      e.target.value = "";
    });
  }

  // =========================================================================
  // 18. INICIALIZAÇÃO DO LOBBY
  // =========================================================================

  function init() {
    initUserProfile();
    loadUserCharacters();
    loadCampaigns();
    bootstrapProfileFromServer();
    syncCampaignsFromServer();

    renderUserProfile();
    renderTunnelStatus();
    renderAgentsGrid();
    renderCampaigns();
    renderTicker();

    setupGlobalEventListeners();
    checkForInviteParam();
    checkBackendTunnelAndStatus();

    // Exposição pública para testes e integrações externas
    window.OrdoLobby = {
      state,
      openWelcomeModal,
      confirmWelcome,
      openCreatorModal,
      closeCreatorModal,
      openCrisImportModal,
      closeCrisImportModal,
      goToWizardStep,
      finishRecruitment,
      importCanonicalPresetAgents,
      openInviteModal,
      closeInviteModal,
      handleInviteCode,
      openDossierModal,
      closeDossierModal,
      openProfileModal,
      closeProfileModal,
      adoptSampleCampaignAsGm,
      deleteCampaign,
      renderAgentsGrid,
      renderCampaigns
    };
    window.importCanonicalPresetAgents = importCanonicalPresetAgents;

    console.log("ORDO REALITAS // TERMINAL DE AGENTES CARREGADO COM SUCESSO.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
