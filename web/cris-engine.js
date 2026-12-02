/**
 * cris-engine.js
 * Motor de Regras, Cálculos e Dados Canônicos do Sistema C.R.I.S / Ordem Paranormal RPG
 * Reconstrução CleanRoom baseada nas especificações oficiais e dados extraídos do CRIS.
 * Suporta execução universal: Node.js (CommonJS / exports) e Browser (window.CrisEngine).
 */

(function (root, factory) {
  const exported = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = exported;
  }
  if (typeof root !== "undefined") {
    root.CrisEngine = exported;
  }
  if (typeof window !== "undefined") {
    window.CrisEngine = exported;
  }
  if (typeof globalThis !== "undefined") {
    globalThis.CrisEngine = exported;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  // =========================================================================
  // 1. NEX INDEX (Mapeamento de Nível NEX 5% -> 1 até 99% -> 20)
  // =========================================================================
  const NEX_INDEX = {
  "5%": 1,
  "10%": 2,
  "15%": 3,
  "20%": 4,
  "25%": 5,
  "30%": 6,
  "35%": 7,
  "40%": 8,
  "45%": 9,
  "50%": 10,
  "55%": 11,
  "60%": 12,
  "65%": 13,
  "70%": 14,
  "75%": 15,
  "80%": 16,
  "85%": 17,
  "90%": 18,
  "95%": 19,
  "99%": 20
};

  // =========================================================================
  // 2. TABELA DE CLASSES (CLASSES_TABLE)
  // =========================================================================
  const CLASSES_TABLE = {
  "Mundano": {
    "name": "Mundano",
    "shortDescription": "Você é uma pessoa comum, com uma ocupação regular e uma vida normal. Claro, considerando que você é um personagem de Ordem Paranormal RPG, essa normalidade toda não vai durar muito...",
    "description": "",
    "initialPv": 8,
    "levelPv": 0,
    "initialPe": 1,
    "levelPe": 0,
    "initialSan": 8,
    "levelSan": 0,
    "initialPd": 4,
    "levelPd": 0,
    "noAttrPerLevel": true,
    "fixedPeTurn": 1,
    "trainedSkills": {
      "skills": [],
      "optionSkils": [],
      "quantity": 1
    },
    "proficiencies": "Armas simples",
    "abilities": [
      {
        "name": "Empenho",
        "hasAutomation": false,
        "description": "Você pode não ter treinamento especial, mas compensa com dedicação e esforço. Quando faz um teste de perícia, você pode gastar 1 PE para receber +2 nesse teste."
      }
    ],
    "powers": [],
    "paths": [],
    "table": []
  },
  "Sobrevivente": {
    "name": "Sobrevivente",
    "shortDescription": "Classe exclusiva de Sobrevivendo ao Horror para pessoas comuns enfrentando ameaças brutais em estágios 1 a 5.",
    "description": "<p>Representa pessoas comuns que evoluem por Estágios (1 a 5) antes de eventual recrutamento especial pela Ordo Realitas.</p>",
    "initialPv": 8,
    "levelPv": 2,
    "initialPe": 2,
    "levelPe": 1,
    "initialSan": 8,
    "levelSan": 2,
    "initialPd": 4,
    "levelPd": 2,
    "noAttrPerLevel": true,
    "fixedPeTurn": 1,
    "trainedSkills": {
      "skills": [],
      "optionSkils": [],
      "quantity": 1
    },
    "proficiencies": "Armas simples",
    "abilities": [
      {
        "name": "Empenho",
        "hasAutomation": false,
        "description": "Quando faz um teste de perícia, você pode gastar 1 PE/PD para receber +2 nesse teste."
      }
    ],
    "powers": [],
    "paths": [
      { "name": "Durão" },
      { "name": "Esperto" },
      { "name": "Esotérico" }
    ],
    "table": []
  },
  "Combatente": {
    "name": "Combatente",
    "shortDescription": "Treinado para lutar com todo tipo de armas, e com a força e a coragem para encarar os perigos de frente, É o tipo de agente que prefere abordagens mais diretas e costuma atirar primeiro e perguntar depois.",
    "description": "<p>Do mercenário especialista em armas de fogo até o perito em espadas, combatentes apresentam uma gama enorme de habilidades e técnicas especiais que aprimoram sua eficiência no campo de batalha, tornando-os membros essenciais em qualquer missão de extermínio.</p><p>Além de treinar seu corpo, o combatente também é perito em liderar seus aliados em batalha e cuidar de seu equipamento de combate, sempre preparado para assumir a linha de frente quando a coisa fica feia.</p><p><span>Combatentes Famosos: </span>Senhor Veríssimo, Joui Jouki, Gal, Antônio “Balu” Pontevedra, Tristan Monteiro e Ryder Staten.</p>",
    "initialPv": 20,
    "levelPv": 4,
    "initialPe": 2,
    "levelPe": 2,
    "initialSan": 12,
    "levelSan": 3,
    "initialPd": 6,
    "levelPd": 3,
    "trainedSkills": {
      "skills": [],
      "optionSkils": [
        [
          "Luta",
          "Pontaria"
        ],
        [
          "Fortitude",
          "Reflexos"
        ]
      ],
      "quantity": 1
    },
    "proficiencies": "Armas simples, táticas e proteções leves",
    "abilities": [
      {
        "name": "Ataque Especial",
        "hasAutomation": false,
        "description": "Quando faz um ataque, você pode gastar 2 PE para receber +5 no teste de ataque ou na rolagem de dano. Conforme avança de NEX, você pode gastar +1 PE para receber mais bônus de +5. Você pode aplicar cada bônus de +5 em ataque ou dano. Por exemplo, em NEX 55%, você pode gastar 4 PE para receber +5 no teste de ataque e +10 na rolagem de dano."
      }
    ],
    "powers": [
      {
        "name": "Armamento Pesado",
        "hasAutomation": false,
        "description": "<p>Você recebe proficiência com armas pesadas. <em>Pré-requisito:</em> For 2.</p>"
      },
      {
        "name": "Artista Marcial",
        "hasAutomation": false,
        "description": "<p>Seus ataques desarmados causam 1d6 pontos de dano, podem causar dano letal e contam como armas ágeis. Em NEX 35%, o dano aumenta para 1d8 e, em NEX 70%, para 1d10.</p>"
      },
      {
        "name": "Ataque de Oportunidade",
        "hasAutomation": false,
        "description": "<p>Sempre que um ser sair voluntariamente de um espaço adjacente ao seu, você pode gastar uma reação e 1 PE para fazer um ataque corpo a corpo contra ele.</p>"
      },
      {
        "name": "Combater com Duas Armas",
        "hasAutomation": false,
        "description": "<p>Se estiver empunhando duas armas (e pelo menos uma for leve) e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –1d20 em todos os testes de ataque até o seu próximo turno. <em>Pré-requisitos:</em> Agi 3, treinado em Luta ou Pontaria.</p>"
      },
      {
        "name": "Combate Defensivo",
        "hasAutomation": false,
        "description": "<p>Quando usa a ação agredir, você pode combater defensivamente. Se fizer isso, até seu próximo turno, sofre –1d20 em todos os testes de ataque, mas recebe +5 na Defesa. <em>Pré-requisito:</em> Int 2.</p>"
      },
      {
        "name": "Golpe Demolidor",
        "hasAutomation": false,
        "description": "<p>Quando usa a manobra quebrar ou ataca um objeto, você pode gastar 1 PE para causar dois dados de dano extra do mesmo tipo de sua arma. <em>Pré-requisitos:</em> For 2, treinado em Luta.</p>"
      },
      {
        "name": "Golpe Pesado",
        "hasAutomation": false,
        "description": "<p>O dano de suas armas corpo a corpo aumenta em mais um dado do mesmo tipo.</p>"
      },
      {
        "name": "Incansável",
        "hasAutomation": false,
        "description": "<p>Uma vez por cena, você pode gastar 2 PE para fazer uma ação de investigação adicional, mas deve usar Força ou Agilidade como atributo-base do teste.</p>"
      },
      {
        "name": "Presteza Atlética",
        "hasAutomation": false,
        "description": "<p>Quando faz um teste de facilitar a investigação, você pode gastar 1 PE para usar Força ou Agilidade no lugar do atributo-base da perícia. Se passar no teste, o próximo aliado que usar seu bônus também recebe +1d20 no teste.</p>"
      },
      {
        "name": "Proteção Pesada",
        "hasAutomation": false,
        "description": "<p>Você recebe proficiência com Proteções Pesadas. <em>Pré-requisito:</em> NEX 30%.</p>"
      },
      {
        "name": "Reflexos Defensivos",
        "hasAutomation": true,
        "isAutomationOn": true,
        "automationId": "reflexos-defensivos",
        "description": "<p>Você recebe +2 em Defesa e em testes de resistência. <em>Pré-requisitos:</em> Agi 2.</p>"
      },
      {
        "name": "Saque Rápido",
        "hasAutomation": false,
        "description": "<p>Você pode sacar ou guardar itens como uma ação livre (em vez de ação de movimento). Além disso, caso esteja usando a regra opcional de contagem de munição, uma vez por rodada pode recarregar uma arma de disparo como uma ação livre. <em>Pré-requisito:</em> treinado em Iniciativa.</p>"
      },
      {
        "name": "Segurar o Gatilho",
        "hasAutomation": false,
        "description": "<p>Sempre que acerta um ataque com uma arma de fogo, pode fazer outro ataque com a mesma arma contra o mesmo alvo, pagando 2 PE por cada ataque já realizado no turno. Ou seja, pode fazer o primeiro ataque extra gastando 2 PE e, se acertar, pode fazer um segundo ataque extra gastando mais 4 PE e assim por diante, até errar um ataque ou atingir o limite de seus PE por rodada. <em>Pré-requisito:</em> NEX 60%.</p>"
      },
      {
        "name": "Sentido Tático",
        "hasAutomation": false,
        "description": "<p>Você pode gastar uma ação de movimento e 2 PE para analisar o ambiente. Se fizer isso, recebe um bônus em Defesa e em testes de resistência igual ao seu Intelecto até o final da cena. <em>Pré-requisitos:</em> treinado em Percepção e Tática.</p>"
      },
      {
        "name": "Tanque de Guerra",
        "hasAutomation": false,
        "description": "<p>Se estiver usando uma proteção pesada, a Defesa e a resistência a dano que ela fornece aumentam em +2. <em>Pré-requisito:</em> Proteção Pesada.</p>"
      },
      {
        "name": "Tiro Certeiro",
        "hasAutomation": false,
        "description": "<p>Se estiver usando uma arma de disparo, você soma sua Agilidade nas rolagens de dano e ignora a penalidade contra alvos envolvidos em combate corpo a corpo (mesmo se não usar a ação mirar). <em>Pré-requisito:</em> treinado em Pontaria.</p>"
      },
      {
        "name": "Tiro de Cobertura",
        "hasAutomation": false,
        "description": "<p>Você pode gastar uma ação padrão e 1 PE para disparar uma arma de fogo na direção de um personagem no alcance da arma apenas para forçá-lo a se proteger. Faça um teste de Pontaria contra a Vontade do alvo. Se vencer, até o início do seu próximo turno o alvo não pode sair do lugar onde está e sofre –5 em testes de ataque. A critério do mestre, o alvo recebe +5 no teste de Vontade se estiver em um lugar extremamente perigoso, como uma casa em chamas ou um barco afundando. Este é um efeito de medo.</p>"
      },
      {
        "name": "Transcender",
        "hasAutomation": false,
        "description": "<p>Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX. Você pode escolher este poder várias vezes.</p>"
      },
      {
        "name": "Treinamento em Perícia",
        "hasAutomation": false,
        "description": "<p>Escolha duas perícias. Você se torna treinado nessas perícias. A partir de NEX 35%, você pode escolher perícias nas quais já é treinado para se tornar veterano. A partir de NEX 70%, pode escolher perícias nas quais já é veterano para se tornar expert. Você pode escolher este poder várias vezes.</p>"
      }
    ],
    "paths": [
      {
        "name": "Aniquilador",
        "description": "<p>Você é treinado para abater alvos com eficiência e velocidade. Suas armas são suas melhores amigas e você cuida tão bem delas quanto de seus companheiros de equipe. Talvez até melhor.</p>",
        "abilities": [
          {
            "name": "NEX 10% - A Favorita",
            "hasAutomation": false,
            "description": "<p>Escolha uma arma para ser sua favorita, como katana ou fuzil de assalto. A categoria da arma escolhida é reduzida em I.</p>"
          },
          {
            "name": "NEX 40% - Técnica Secreta",
            "hasAutomation": false,
            "description": "<p>A categoria da arma favorita passa a ser reduzida em II. Quando faz um ataque com ela, você pode gastar 2 PE para executar um dos efeitos abaixo como parte do ataque. Você pode adicionar mais efeitos gastando +2 PE por efeito adicional.</p><p><span><em>Amplo.</em></span> O ataque pode atingir um alvo adicional em seu alcance e adjacente ao original (use o mesmo teste de ataque para ambos).</p><p><span><em>Destruidor.</em></span> Aumenta o multiplicador de crítico da arma em +1.</p>"
          },
          {
            "name": "NEX 65% - Técnica Sublime",
            "hasAutomation": false,
            "description": "<p>Você adiciona os seguintes efeitos à lista de sua Técnica Secreta:</p><p><span>Letal.</span> Aumenta a margem de ameaça em +2. Você pode escolher este efeito duas vezes para aumentar a margem de ameaça em +5.</p><p><span><em>Perfurante.</em></span> Ignora até 5 pontos de resistência a dano de qualquer tipo do alvo.</p>"
          },
          {
            "name": "NEX 99% - Máquina de Matar",
            "hasAutomation": false,
            "description": "<p>A categoria da arma favorita passa a ser reduzida em III, ela recebe +2 na margem de ameaça e seu dano aumenta em um dado do mesmo tipo.</p>"
          }
        ]
      },
      {
        "name": "Comandante de Campo",
        "description": "<p>Sem um oficial uma batalha não passa de uma briga de bar. Você é treinado para coordenar e auxiliar seus companheiros em combate, tomando decisões rápidas e tirando melhor proveito da situação e do talento de seus aliados.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Inspirar Confiança",
            "hasAutomation": false,
            "description": "<p>Sua liderança inspira seus aliados. Você pode gastar uma reação e 2 PE para fazer um aliado em alcance curto rolar novamente um teste recém realizado.</p>"
          },
          {
            "name": "NEX 40% - Estrategista",
            "hasAutomation": false,
            "description": "<p>Você pode direcionar aliados em alcance curto. Gaste uma ação padrão e 1 PE por aliado que quiser direcionar (limitado pelo seu Intelecto). No próximo turno dos aliados afetados, eles ganham uma ação de movimento adicional.</p>"
          },
          {
            "name": "NEX 65% - Brecha na Guarda",
            "hasAutomation": false,
            "description": "<p>Uma vez por rodada, quando um aliado causar dano em um inimigo que esteja em seu alcance curto, você pode gastar uma reação e 2 PE para que você ou outro aliado em alcance curto faça um ataque adicional contra o mesmo inimigo. Além disso, o alcance de inspirar confiança e estrategista aumenta para médio.</p>"
          },
          {
            "name": "NEX 99% - Oficial Comandante",
            "hasAutomation": false,
            "description": "<p>Você pode gastar uma ação padrão e 5 PE para que cada aliado que você possa ver em alcance médio receba uma ação padrão adicional no próximo turno dele.</p>"
          }
        ]
      },
      {
        "name": "Guerreiro",
        "description": "<p>Você treinou sua musculatura e movimentos a ponto de transformar seu corpo em uma verdadeira arma. Com golpes corpo a corpo tão poderosos quanto uma bala, você encara os perigos de frente.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Técnica Letal",
            "hasAutomation": false,
            "description": "<p>Você recebe um aumento de +2 na margem de ameaça com todos os seus ataques corpo a corpo.</p>"
          },
          {
            "name": "NEX 40% - Revidar",
            "hasAutomation": false,
            "description": "<p>Sempre que bloquear um ataque, você pode gastar uma reação e 2 PE para fazer um ataque corpo a corpo no inimigo que o atacou.</p>"
          },
          {
            "name": "NEX 65% - Força Opressora",
            "hasAutomation": false,
            "description": "<p>Quando acerta um ataque corpo a corpo, você pode gastar 1 PE para realizar uma manobra derrubar ou empurrar contra o alvo do ataque como ação livre. Se escolher empurrar, recebe um bônus de +5 para cada 10 pontos de dano que causou no alvo. Se escolher derrubar e vencer no teste oposto, você pode gastar 1 PE para fazer um ataque adicional contra o alvo caído.</p>"
          },
          {
            "name": "NEX 99% - Potência Máxima",
            "hasAutomation": false,
            "description": "<p>Quando usa seu Ataque Especial com armas corpo a corpo, todos os bônus numéricos são dobrados. Por exemplo, se usar 5 PE para receber +5 no ataque e +15 no dano, você recebe +10 no ataque e +30 no dano.</p>"
          }
        ]
      },
      {
        "name": "Operações Especiais",
        "description": "<p>Você é um combatente eficaz, e suas ações são calculadas e otimizadas, sempre antevendo os movimentos inimigos e se posicionando da maneira mais inteligente no campo de batalha.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Iniciativa Aprimorada",
            "hasAutomation": false,
            "description": "<p>Você recebe +5 em Iniciativa e uma ação de movimento adicional na primeira rodada.</p>"
          },
          {
            "name": "NEX 40% - Ataque Extra",
            "hasAutomation": false,
            "description": "<p>Uma vez por rodada, quando faz um ataque, você pode gastar 2 PE para fazer um ataque adicional.</p>"
          },
          {
            "name": "NEX 65% - Surto de Adrenalina",
            "hasAutomation": false,
            "description": "<p>Uma vez por rodada, você pode gastar 5 PE para realizar uma ação padrão ou de movimento adicional.</p>"
          },
          {
            "name": "NEX 99% - Sempre Alerta",
            "hasAutomation": false,
            "description": "<p>Você recebe uma ação padrão adicional no início de cada cena de combate.</p>"
          }
        ]
      },
      {
        "name": "Tropa de Choque",
        "description": "<p>Você é duro na queda. Treinou seu corpo para resistir a traumas físicos, tornando-o praticamente inquebrável, e por isso não teme se colocar entre seus aliados e o perigo.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Casca Grossa",
            "hasAutomation": true,
            "isAutomationOn": true,
            "automationId": "nex-10%-casca-grossa",
            "description": "<p>Você recebe +1 PV para cada 5% de NEX e, quando faz um bloqueio, soma seu Vigor na resistência a dano recebida.</p>"
          },
          {
            "name": "NEX 40% - Cai Dentro",
            "hasAutomation": false,
            "description": "<p>Sempre que um oponente em alcance curto ataca um de seus aliados, você pode gastar uma reação e 1 PE para fazer com que esse oponente faça um teste de Vontade (DT Vig). Se falhar, o oponente deve atacar você em vez de seu aliado. Este poder só funciona se você puder ser efetivamente atacado e estiver no alcance do ataque (por exemplo, adjacente a um oponente atacando em corpo a corpo ou dentro do alcance de uma arma de ataque à distância). Um oponente que passe no teste de Vontade não pode ser afetado por seu poder Cai Dentro até o final da cena.</p>"
          },
          {
            "name": "NEX 65% - Duro de Matar",
            "hasAutomation": false,
            "description": "<p>Ao sofrer dano não paranormal, você pode gastar uma reação e 2 PE para reduzir esse dano à metade. Em NEX 85%, você pode usar esta habilidade para reduzir dano paranormal.</p>"
          },
          {
            "name": "NEX 99% - Inquebrável",
            "hasAutomation": false,
            "description": "<p>Enquanto estiver machucado, você recebe +5 na Defesa e resistência a dano 5. Enquanto estiver morrendo, em vez do normal, você não fica indefeso e ainda pode realizar ações. Você ainda segue as regras de morte normalmente.</p>"
          }
        ]
      }
    ],
    "table": [
      "Ataque especial (2 PE, +5)",
      "Habilidade de trilha",
      "Poder de combatente",
      "Aumento de atributo",
      "Ataque especial (3 PE, +10)",
      "Poder de combatente",
      "Grau de treinamento",
      "Habilidade de trilha",
      "Poder de combatente",
      "Aumento de atributo, versatilidade",
      "Ataque especial (4 PE, +15)",
      "Poder de combatente",
      "Habilidade de trilha",
      "Grau de treinamento",
      "Poder de combatente",
      "Aumento de atributo",
      "Ataque especial (5 PE, +20)",
      "Poder de combatente",
      "Aumento de atributo",
      "Habilidade de trilha"
    ]
  },
  "Especialista": {
    "name": "Especialista",
    "shortDescription": "Um agente que confia mais em esperteza do que em força bruta. Um especialista se vale de conhecimento técnico, raciocínio rápido ou mesmo lábia para resolver mistérios e enfrentar o paranormal.",
    "description": "<p>Cientistas, inventores, pesquisadores e técnicos de vários tipos são exemplos de especialistas, que são tão variados quanto as áreas do conhecimento e da tecnologia. Alguns ainda preferem estudar engenharia social e se tornam excelentes espiões infiltrados, ou mesmo estudam técnicas especiais de combate como artes marciais e tiro a distância, aliando conhecimento técnico e habilidade.</p><p>O que une todos os especialistas é sua incrível capacidade de aprender e improvisar usando seu intelecto e conhecimento avançado, que pode tirar o grupo todo dos mais diversos tipos de enrascadas.</p><p><span>Especialistas Famosos: </span>Aaron, Arthur Cervero, Rubens Naluti, Elizabeth Webber, Samuel Norte, Chizue Akechi.</p>",
    "initialPv": 16,
    "levelPv": 3,
    "initialPe": 3,
    "levelPe": 3,
    "initialSan": 16,
    "levelSan": 4,
    "initialPd": 8,
    "levelPd": 4,
    "trainedSkills": {
      "skills": [],
      "optionSkils": [],
      "quantity": 7
    },
    "proficiencies": "Armas simples e proteções leves",
    "abilities": [
      {
        "name": "Eclético",
        "hasAutomation": false,
        "description": "Quando faz um teste de uma perícia, você pode gastar 2 PE para receber os benefícios de ser treinado nesta perícia."
      },
      {
        "name": "Perito",
        "hasAutomation": false,
        "description": "Escolha duas perícias nas quais você é treinado (exceto Luta e Pontaria). Quando faz um teste de uma dessas perícias, você pode gastar 2 PE para somar +1d6 no resultado do teste. Conforme avança de NEX, você pode gastar +1 PE para aumentar o dado de bônus. Por exemplo, em NEX 55%, pode gastar 4 PE para receber +1d10 no teste."
      }
    ],
    "powers": [
      {
        "name": "Artista Marcial",
        "hasAutomation": false,
        "description": "<p>Seus ataques desarmados causam 1d6 pontos de dano, podem causar dano letal e contam como armas ágeis. Em NEX 35%, o dano aumenta para 1d8 e, em NEX 70%, para 1d10.</p>"
      },
      {
        "name": "Balística Avançada",
        "hasAutomation": false,
        "description": "<p>Você recebe proficiência com armas táticas de fogo e +2 em rolagens de dano com essas armas.</p>"
      },
      {
        "name": "Conhecimento Aplicado",
        "hasAutomation": false,
        "description": "<p>Quando faz um teste de perícia (exceto Luta e Pontaria), você pode gastar 2 PE para mudar o atributo-base da perícia para Int. <em>Pré-requisito:</em> Int 2.</p>"
      },
      {
        "name": "Engenhosidade",
        "hasAutomation": false,
        "description": "Em NEX 40%, quando usa sua habilidade Eclético, você pode gastar 2 PE adicionais para receber os benefícios de ser veterano na perícia. Em NEX 75%, pode gastar 4 PE adicionais para receber os benefícios de ser expert na perícia."
      },
      {
        "name": "Hacker",
        "hasAutomation": false,
        "description": "<p>Você recebe +5 em testes de Tecnologia para invadir sistemas e diminui o tempo necessário para hackear qualquer sistema para uma ação completa. <em>Pré-requisito:</em> treinado em Tecnologia.</p>"
      },
      {
        "name": "Mãos Rápidas",
        "hasAutomation": false,
        "description": "<p>Ao fazer um teste de Crime, você pode pagar 1 PE para fazê-lo como uma ação livre. <em>Pré-requisitos:</em> Agi 3, treinado em Crime.</p>"
      },
      {
        "name": "Mochila de Utilidades",
        "hasAutomation": false,
        "description": "<p>Um item a sua escolha (exceto armas) conta como uma categoria abaixo e ocupa 1 espaço a menos.</p>"
      },
      {
        "name": "Movimento Tático",
        "hasAutomation": false,
        "description": "<p>Você pode gastar 1 PE para ignorar a penalidade em deslocamento por terreno difícil e por escalar até o final do turno. <em>Pré-requisito:</em> treinado em Atletismo.</p>"
      },
      {
        "name": "Na Trilha Certa",
        "hasAutomation": false,
        "description": "<p>Sempre que tiver sucesso em um teste para procurar pistas, você pode gastar 1 PE para receber +1d20 no próximo teste. Os custos e os bônus são cumulativos (se passar num segundo teste, pode pagar 2 PE para receber um total de +2d20 no próximo teste, e assim por diante).</p>"
      },
      {
        "name": "Nerd",
        "hasAutomation": false,
        "description": "<p>Você é um repositório de conhecimento útil (e inútil). Uma vez por cena, pode gastar 2 PE para fazer um teste de Atualidades (DT 20). Se passar, recebe uma informação útil para essa cena (se for uma investigação, uma dica para uma pista; se for um combate, uma fraqueza de um inimigo, e assim por diante). A fonte da informação pode ser desde um livro antigo que você leu na biblioteca até um episódio de sua série de ficção favorita.</p>"
      },
      {
        "name": "Ninja Urbano",
        "hasAutomation": false,
        "description": "<p>Você recebe proficiência com armas táticas de ataque corpo a corpo e de disparo (exceto de fogo) e +2 em rolagens de dano com essas armas.</p>"
      },
      {
        "name": "Pensamento Ágil",
        "hasAutomation": false,
        "description": "<p>Uma vez por rodada, durante uma cena de investigação, você pode gastar 2 PE para fazer uma ação de procurar pistas adicional.</p>"
      },
      {
        "name": "Perito em Explosivos",
        "hasAutomation": false,
        "description": "<p>Você soma seu Intelecto na DT para resistir aos seus explosivos e pode excluir dos efeitos da explosão um número de alvos igual ao seu valor de Intelecto.</p>"
      },
      {
        "name": "Primeira Impressão",
        "hasAutomation": false,
        "description": "<p>Você recebe +2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição que fizer em uma cena.</p>"
      },
      {
        "name": "Transcender",
        "hasAutomation": false,
        "description": "<p>Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX. Você pode escolher este poder várias vezes.</p>"
      },
      {
        "name": "Treinamento em Perícia",
        "hasAutomation": false,
        "description": "<p>Escolha duas perícias. Você se torna treinado nessas perícias. A partir de NEX 35%, você pode escolher perícias nas quais já é treinado para se tornar veterano. A partir de NEX 70%, pode escolher perícias nas quais já é veterano para se tornar expert. Você pode escolher este poder várias vezes.</p>"
      }
    ],
    "paths": [
      {
        "name": "Atirador de Elite",
        "description": "<p>Um tiro, uma morte. Ao contrário dos combatentes, você é perito em neutralizar ameaças de longe, terminando uma briga antes mesmo que ela comece. Você trata sua arma como uma ferramenta de precisão, sendo capaz de executar façanhas incríveis.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Mira de Elite",
            "hasAutomation": false,
            "description": "<p>Você recebe proficiência com armas de fogo que usam balas longas e soma seu Intelecto em rolagens de dano com essas armas.</p>"
          },
          {
            "name": "NEX 40% - Disparo Letal",
            "hasAutomation": false,
            "description": "<p>Quando faz a ação mirar você pode gastar 1 PE para aumentar em +2 a margem de ameaça do próximo ataque que fizer até o final de seu próximo turno.</p>"
          },
          {
            "name": "NEX 65% - Disparo Impactante",
            "hasAutomation": false,
            "description": "<p>Se estiver usando uma arma de fogo com calibre grosso você pode gastar 2 PE para fazer as manobras derrubar, desarmar, empurrar e quebrar usando um ataque a distância.</p>"
          },
          {
            "name": "NEX 99% - Atirar para Matar",
            "hasAutomation": false,
            "description": "<p>Quando faz um acerto crítico com uma arma de fogo, você causa dano máximo, sem precisar rolar dados.</p>"
          }
        ]
      },
      {
        "name": "Infiltrador",
        "description": "<p>Você é um perito em infiltração e sabe neutralizar alvos desprevenidos sem causar alarde. Combinando talento acrobático, destreza manual e conhecimento técnico você é capaz de superar qualquer barreira de defesa, mesmo quando a missão parece impossível.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Ataque Furtivo",
            "hasAutomation": false,
            "description": "<p>Você sabe atingir os pontos vitais de um inimigo distraído. Uma vez por rodada, quando atinge um alvo desprevenido com um ataque corpo a corpo ou em alcance curto, ou um alvo que você esteja flanqueando, você pode gastar 1 PE para causar +1d6 pontos de dano do mesmo tipo da arma. Em NEX 40% o dano adicional aumenta para +2d6, em NEX 65% aumenta para +3d6 e em NEX 99% aumenta para +4d6.</p>"
          },
          {
            "name": "NEX 40% - Gatuno",
            "hasAutomation": true,
            "isAutomationOn": true,
            "automationId": "nex-40%-gatuno",
            "description": "<p>Você recebe +5 em Atletismo e Crime e pode percorrer seu deslocamento normal quando se esconder sem penalidade (veja a perícia Furtividade).</p>"
          },
          {
            "name": "NEX 65% - Assassinar",
            "hasAutomation": false,
            "description": "<p>Você pode gastar uma ação de movimento e 3 PE para analisar um alvo em alcance curto. Até o fim de seu próximo turno, seu primeiro Ataque Furtivo que causar dano a ele tem seus dados de dano extras dessa habilidade dobrados. Além disso, se sofrer dano de seu ataque, o alvo fica inconsciente ou morrendo, à sua escolha (Fortitude DT Agi evita).</p>"
          },
          {
            "name": "NEX 99% - Sombra Fugaz",
            "hasAutomation": false,
            "description": "<p>Quando faz um teste de Furtividade após atacar ou fazer outra ação chamativa, você pode gastar 3 PE para não sofrer a penalidade de –3d20 no teste.</p>"
          }
        ]
      },
      {
        "name": "Médico de Campo",
        "description": "<p>Você é treinado em técnicas de primeiros socorros e tratamento de emergência, o que torna você um membro valioso para qualquer grupo de agentes. Ao contrário dos profissionais de saúde convencionais, você está acostumado com o campo de batalha e sabe tomar decisões rápidas no meio do caos.</p><p><span>Especial: </span>para escolher esta trilha, você precisa ser treinado em Medicina. Para usar as habilidades desta trilha, você precisa possuir um kit de medicina.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Paramédico",
            "hasAutomation": false,
            "description": "<p>Você pode usar uma ação padrão e 2 PE para curar 2d10 pontos de vida a de si mesmo ou de um aliado adjacente. Você pode curar +1d10 PV respectivamente em NEX 40%, 65% e 99%, gastando +1 PE por dado adicional de cura.</p>"
          },
          {
            "name": "NEX 40% - Equipe de Trauma",
            "hasAutomation": false,
            "description": "<p>Você pode usar uma ação padrão e 2 PE para remover uma condição negativa (exceto morrendo) de um aliado adjacente.</p>"
          },
          {
            "name": "NEX 65% - Resgate",
            "hasAutomation": false,
            "description": "<p>Uma vez por rodada, se estiver em alcance curto de um aliado machucado ou morrendo, você pode se aproximar do aliado com uma ação livre (desde que seja capaz de fazê-lo usando seu deslocamento normal). Além disso, sempre que curar PV ou remover condições do aliado, você e o aliado recebem +5 na Defesa até o início de seu próximo turno. Por fim, para você, o total de espaços ocupados por carregar um personagem é reduzido pela metade.</p>"
          },
          {
            "name": "NEX 99% - Reanimação",
            "hasAutomation": false,
            "description": "<p>Uma vez por cena, você pode gastar uma ação completa e 10 PE para trazer de volta a vida um personagem que tenha morrido na mesma cena (exceto morte por dano massivo).</p>"
          }
        ]
      },
      {
        "name": "Negociador",
        "description": "<p>Você é um diplomata habilidoso e consegue influenciar outras pessoas, seja por lábia ou intimidação. Sua capacidade de avaliar situações com rapidez e eficiência pode tirar o grupo de apuros que nem a mais poderosa das armas poderia resolver.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Eloquência",
            "hasAutomation": false,
            "description": "<p>Você pode usar uma ação completa e 1 PE por alvo em alcance curto para afetar outros personagens com sua fala. Faça um teste de Diplomacia, Enganação ou Intimidação contra a Vontade dos alvos. Se você vencer, os alvos ficam fascinados enquanto você se concentrar (uma ação padrão por rodada). Um alvo hostil ou que esteja envolvido em combate recebe +5 em seu teste de resistência e tem direito a um novo teste por rodada, sempre que você se concentrar. Um personagem que passar no teste fica imune a este efeito por um dia.</p>"
          },
          {
            "name": "NEX 40% - Discurso Motivador",
            "hasAutomation": false,
            "description": "<p>Você pode gastar uma ação padrão e 4 PE para inspirar seus aliados com suas palavras. Você e todos os seus aliados em alcance curto ganham +1d20 em testes de perícia até o fim da cena. A partir de NEX 65%, você pode gastar 8 PE para fornecer um bônus total de +2d20.</p>"
          },
          {
            "name": "NEX 65% - Eu Conheço um Cara",
            "hasAutomation": false,
            "description": "<p>Uma vez por missão, você pode ativar sua rede de contatos para pedir um favor, como por exemplo trocar todo o equipamento do seu grupo (como se tivesse uma segunda fase de preparação de missão), conseguir um local de descanso ou mesmo ser resgatado de uma cena. O mestre tem a palavra final de quando é possível usar essa habilidade e quais favores podem ser obtidos.</p>"
          },
          {
            "name": "NEX 99% - Truque de Mestre",
            "hasAutomation": false,
            "description": "<p>Acostumado a uma vida de fingimento e manipulação, você pode gastar 5 PE para simular o efeito de qualquer habilidade que você tenha visto um de seus aliados usar durante a cena. Você ignora os pré-requisitos da habilidade, mas ainda precisa pagar todos os seus custos, incluindo ações, PE e materiais, e ela usa os seus parâmetros de jogo, como se você estivesse usando a habilidade em questão.</p>"
          }
        ]
      },
      {
        "name": "Técnico",
        "description": "<p>Sua principal habilidade é a manutenção e reparo do valioso equipamento que seu time carrega em missão. Seu conhecimento técnico também permite que improvise ferramentas com o que tiver à disposição e sabote os itens usados por seus inimigos.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Inventário Otimizado",
            "hasAutomation": false,
            "description": "<p>Você soma seu Intelecto à sua Força para calcular sua capacidade de carga. Por exemplo, se você tem Força 1 e Intelecto 3, seu inventário tem 20 espaços.</p>"
          },
          {
            "name": "NEX 40% - Remendão",
            "hasAutomation": false,
            "description": "<p>Você pode gastar uma ação completa e 1 PE para remover a condição quebrado de um equipamento adjacente até o final da cena. Além disso, qualquer equipamento geral tem sua categoria reduzida em I para você.</p>"
          },
          {
            "name": "NEX 65% - Improvisar",
            "hasAutomation": false,
            "description": "<p>Você pode improvisar equipamentos com materiais ao seu redor. Escolha um equipamento geral e gaste uma ação completa e 2 PE, mais 2 PE por categoria do item escolhido. Você cria uma versão funcional do equipamento, que segue suas regras de espaço e categoria como normal. Ao final da cena, seu equipamento improvisado se torna inútil.</p>"
          },
          {
            "name": "NEX 99% - Preparado para Tudo",
            "hasAutomation": false,
            "description": "<p>Você sempre tem o que precisa para qualquer situação. Sempre que precisar de um item qualquer (exceto armas), pode gastar uma ação de movimento e 3 PE por categoria do item para lembrar que colocou ele no fundo da bolsa! Depois de encontrado, o item segue normalmente as regras de inventário.</p>"
          }
        ]
      }
    ],
    "table": [
      "Eclético, perito (2 PE, +1d6)",
      "Habilidade de trilha",
      "Poder de especialista",
      "Aumento de atributo",
      "Perito (3 PE, +1d8)",
      "Poder de especialista",
      "Grau de treinamento",
      "Engenhosidade (veterano), habilidade de trilha",
      "Poder de especialista",
      "Aumento de atributo, versatilidade",
      "Perito (4 PE, +1d10)",
      "Poder de especialista",
      "Habilidade de trilha",
      "Grau de treinamento",
      "Engenhosidade (expert), poder de especialista",
      "Aumento de atributo",
      "Perito (5 PE, +1d12)",
      "Poder de especialista",
      "Aumento de atributo",
      "Habilidade de trilha"
    ]
  },
  "Ocultista": {
    "name": "Ocultista",
    "shortDescription": "O Outro Lado é misterioso, perigoso e, de certa forma, cativante. Muitos estudiosos das entidades se perdem em seus reinos obscuros em busca de poder, mas existem aqueles que visam compreender e dominar os mistérios paranormais para usá-los para combater o próprio Outro Lado. Esse tipo de agente não é apenas um conhecedor do oculto, como também possui talento para se conectar com elementos paranormais.",
    "description": "<p>Ao contrário da crendice popular, ocultistas não são intrinsecamente malignos. Seria como dizer que o cientista que inventou a pólvora é culpado pelo assassino que disparou o revólver. Para a Ordem, o Paranormal é uma força que pode ser usada para os mais diversos propósitos, de acordo com a intenção de seu usuário.</p><p>Ocultistas aplicam seu conhecimento acadêmico e suas capacidades de conjuração de rituais em missões para investigar e combater o Paranormal em todas as suas formas, principalmente quando munição convencional não é o suficiente para lidar com a tarefa.</p><p><span>Ocultistas Famosos:</span> Agatha Volkomenn, Dante, Arnaldo Fritz, Marc Menet, Kian.</p>",
    "initialPv": 12,
    "levelPv": 2,
    "initialPe": 4,
    "levelPe": 4,
    "initialSan": 20,
    "levelSan": 5,
    "initialPd": 10,
    "levelPd": 5,
    "trainedSkills": {
      "skills": [
        "Ocultismo",
        "Vontade"
      ],
      "optionSkils": [],
      "quantity": 3
    },
    "proficiencies": "Armas simples",
    "abilities": [
      {
        "name": "Escolhido pelo Outro Lado",
        "hasAutomation": false,
        "description": "Você teve uma experiência paranormal e foi marcado pelo Outro Lado, absorvendo o conhecimento e poder necessários para realizar rituais. Você pode lançar rituais de 1º círculo. À medida que aumenta seu NEX, pode lançar rituais de círculos maiores (2º círculo em NEX 25%, 3º círculo em NEX 55% e 4º círculo em NEX 85%). Você começa com três rituais de 1º círculo. Sempre que avança de NEX, aprende um ritual de qualquer círculo que possa lançar. Esses rituais não contam no seu limite de rituais conhecidos."
      }
    ],
    "powers": [
      {
        "name": "Camuflar Ocultismo",
        "hasAutomation": false,
        "description": "<p>Você pode gastar uma ação livre para esconder símbolos e sigilos que estejam desenhados ou gravados em objetos ou em sua pele, tornando-os invisíveis para outras pessoas além de você mesmo. Além disso, quando lança um ritual, pode gastar +2 PE para lançá-lo sem usar componentes ritualísticos e sem gesticular (o que permite conjurar um ritual com as mãos presas), usando apenas concentração. Outros seres só perceberão que você lançou um ritual se passarem num teste de Ocultismo (DT 25).</p>"
      },
      {
        "name": "Criar Selo",
        "hasAutomation": false,
        "description": "<p>Você sabe fabricar selos paranormais de rituais que conheça. Fabricar um selo gasta uma ação de interlúdio e um número de PE iguais ao custo de conjurar o ritual. Você pode ter um número máximo de selos criados a qualquer momento igual à sua Presença.</p>"
      },
      {
        "name": "Envolto em Mistério",
        "hasAutomation": false,
        "description": "<p>Sua aparência e postura assombrosas o permitem manipular e assustar pessoas ignorantes ou supersticiosas. O mestre define o que exatamente você pode fazer e quem se encaixa nessa descrição. Como regra geral, você recebe +5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo.</p>"
      },
      {
        "name": "Especialista em Elemento",
        "hasAutomation": false,
        "description": "<p>Escolha um elemento. A DT para resistir aos seus rituais desse elemento aumenta em +2.</p>"
      },
      {
        "name": "Ferramentas Paranormais",
        "hasAutomation": false,
        "description": "<p>Você reduz a categoria de um item paranormal em I e pode ativar itens paranormais sem pagar seu custo em PE.</p>"
      },
      {
        "name": "Fluxo de Poder",
        "hasAutomation": false,
        "description": "<p>Você pode manter dois efeitos sustentados de rituais ativos simultaneamente com apenas uma ação livre, pagando o custo de cada efeito separadamente. <em>Pré-requisito:</em> NEX 60%.</p>"
      },
      {
        "name": "Guiado pelo Paranormal",
        "hasAutomation": false,
        "description": "<p>Uma vez por cena, você pode gastar 2 PE para fazer uma ação de investigação adicional.</p>"
      },
      {
        "name": "Identificação Paranormal",
        "hasAutomation": false,
        "description": "<p>Você recebe +10 em testes de Ocultismo para identificar criaturas, objetos ou rituais.</p>"
      },
      {
        "name": "Improvisar Componentes",
        "hasAutomation": false,
        "description": "<p>Uma vez por cena, você pode gastar uma ação completa para fazer um teste de Investigação (DT 15). Se passar, encontra objetos que podem servir como componentes ritualísticos de um elemento à sua escolha. O mestre define se é possível usar esse poder na cena atual.</p>"
      },
      {
        "name": "Intuição Paranormal",
        "hasAutomation": false,
        "description": "<p>Sempre que usa a ação facilitar investigação, você soma seu Intelecto ou Presença no teste (à sua escolha).</p>"
      },
      {
        "name": "Mestre em Elemento",
        "hasAutomation": false,
        "description": "<p>Escolha um elemento. O custo para lançar rituais desse elemento diminui em –1 PE. <em>Pré-requisitos:</em> Especialista em Elemento no elemento escolhido, NEX 45%.</p>"
      },
      {
        "name": "Ritual Potente",
        "hasAutomation": false,
        "description": "<p>Você soma seu Intelecto nas rolagens de dano ou nos efeitos de cura de seus rituais. <em>Pré-requisito:</em> Int 2.</p>"
      },
      {
        "name": "Ritual Predileto",
        "hasAutomation": false,
        "description": "<p>Escolha um ritual que você conhece. Você reduz em –1 PE o custo do ritual. Essa redução se acumula com reduções fornecidas por outras fontes.</p>"
      },
      {
        "name": "Tatuagem Ritualística",
        "hasAutomation": false,
        "description": "<p>Símbolos marcados em sua pele reduzem em –1 PE o custo de rituais de alcance pessoal que têm você como alvo.</p>"
      },
      {
        "name": "Transcender",
        "hasAutomation": false,
        "description": "<p>Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX. Você pode escolher este poder várias vezes.</p>"
      },
      {
        "name": "Treinamento em Perícia",
        "hasAutomation": false,
        "description": "<p>Escolha duas perícias. Você se torna treinado nessas perícias. A partir de NEX 35%, você pode escolher perícias nas quais já é treinado para se tornar veterano. A partir de NEX 70%, pode escolher perícias nas quais já é veterano para se tornar expert. Você pode escolher este poder várias vezes.</p>"
      }
    ],
    "paths": [
      {
        "name": "Conduíte",
        "description": "<p>Você domina os aspectos fundamentais da conjuração de rituais e é capaz de aumentar o alcance e velocidade de suas conjurações. Conforme sua conexão com as entidades paranormais aumenta você se torna capaz de interferir com os rituais de outros ocultistas.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Ampliar Ritual",
            "hasAutomation": false,
            "description": "<p>Quando lança um ritual, você pode gastar +2 PE para aumentar seu alcance em um passo (de curto para médio, de médio para longo ou de longo para extremo) ou dobrar sua área de efeito.</p>"
          },
          {
            "name": "NEX 40% - Acelerar Ritual",
            "hasAutomation": false,
            "description": "<p>Uma vez por rodada, você pode aumentar o custo de um ritual em 4 PE para conjurá-lo como uma ação livre.</p>"
          },
          {
            "name": "NEX 65% - Anular Ritual",
            "hasAutomation": false,
            "description": "<p>Quando for alvo de um ritual, você pode gastar uma quantidade de PE igual ao custo pago por esse ritual e fazer um teste oposto de Ocultismo contra o conjurador. Se vencer, você anula o ritual, cancelando todos os seus efeitos.</p>"
          },
          {
            "name": "NEX 99% - Canalizar o Medo",
            "hasAutomation": false,
            "description": "<p>Você aprende o ritual Canalizar o Medo.</p>"
          }
        ]
      },
      {
        "name": "Flagelador",
        "description": "<p>Dor é um poderoso catalisador Paranormal e você aprendeu a transformá-la em poder para seus rituais. Quando se torna especialmente poderoso, consegue usar a dor e o sofrimento de seus inimigos como instrumento de seus rituais ocultistas.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Poder do Flagelo",
            "hasAutomation": false,
            "description": "<p>Ao conjurar um ritual, você pode gastar seus próprios pontos de vida para pagar o custo em pontos de esforço, à taxa de 2 PV por PE pago. Pontos de vida gastos dessa forma só podem ser recuperados com descanso.</p>"
          },
          {
            "name": "NEX 40% - Abraçar a Dor",
            "hasAutomation": false,
            "description": "<p>Sempre que sofrer dano não paranormal, você pode gastar uma reação e 2 PE para reduzir esse dano à metade.</p>"
          },
          {
            "name": "NEX 65% - Absorver Agonia",
            "hasAutomation": false,
            "description": "<p>Sempre que reduz um ou mais inimigos a 0 PV com um ritual, você recebe uma quantidade de PE temporários igual ao círculo do ritual utilizado. Por exemplo, se ativar esse poder com um ritual de 2º círculo, receberá 2 PE.</p>"
          },
          {
            "name": "NEX 99% - Medo Tangível",
            "hasAutomation": false,
            "description": "<p>Você aprende o ritual Medo Tangível.</p>"
          }
        ]
      },
      {
        "name": "Graduado",
        "description": "<p>Você foca seus estudos em se tornar um conjurador versátil e poderoso, conhecendo mais rituais que os outros ocultistas e sendo capaz de torná-los mais difíceis de serem resistidos. Seu objetivo é desvendar e dominar os segredos do Outro Lado a fundo, custe o que custar.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Saber Ampliado",
            "hasAutomation": false,
            "description": "<p>Você aprende um ritual de 1º círculo. Toda vez que ganha acesso a um novo círculo, aprende um ritual adicional daquele círculo. Esses rituais não contam no seu limite de rituais.</p>"
          },
          {
            "name": "NEX 40% - Grimório Ritualístico",
            "hasAutomation": false,
            "description": "<p>Você cria um grimório especial, que armazena rituais que sua mente não seria capaz de guardar. Você aprende uma quantidade de rituais de 1º ou 2º círculos igual ao seu Intelecto. Quando ganha acesso a um novo círculo, pode incluir um novo ritual desse círculo em seu grimório. Esses rituais não contam em seu limite de rituais conhecidos. Para conjurar um ritual armazenado em seu grimório, você precisa antes gastar uma ação completa folheando o grimório e relembrando o ritual. O grimório ocupa 1 espaço em seu inventário. Se perdê-lo, você pode replicá-lo com duas ações de interlúdio.</p>"
          },
          {
            "name": "NEX 65% - Rituais Eficientes",
            "hasAutomation": true,
            "isAutomationOn": true,
            "automationId": "nex-65%-rituais-eficientes",
            "description": "<p>A DT para resistir a todos os seus rituais aumenta em +5.</p>"
          },
          {
            "name": "NEX 99% - Conhecendo o Medo",
            "hasAutomation": false,
            "description": "<p>Você aprende o ritual Conhecendo o Medo.</p>"
          }
        ]
      },
      {
        "name": "Intuitivo",
        "description": "<p>Assim como combatentes treinam seus corpos para resistir a traumas físicos, você preparou sua mente para resistir aos efeitos do Outro Lado. Seu foco e força de vontade fazem com que você expanda os limites de suas capacidades paranormais.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Mente Sã",
            "hasAutomation": false,
            "description": "<p>Você compreende melhor as entidades do Outro Lado, e passa a ser menos abalado por seus efeitos. Você recebe resistência paranormal +5 (+5 em testes de resistência contra efeitos paranormais).</p>"
          },
          {
            "name": "NEX 40% - Presença Poderosa",
            "hasAutomation": false,
            "description": "<p>Sua resiliência mental faz com que você possa extrair mais do Outro Lado. Você adiciona sua Presença ao seu limite de PE por turno, mas apenas para conjurar rituais (não para DT).</p>"
          },
          {
            "name": "NEX 65% - Inabalável",
            "hasAutomation": false,
            "description": "<p>Você recebe resistência a dano mental e paranormal 10. Além disso, quando é alvo de um efeito paranormal que permite um teste de Vontade para reduzir o dano à metade, você não sofre dano algum se passar.</p>"
          },
          {
            "name": "NEX 99% - Presença do Medo",
            "hasAutomation": false,
            "description": "<p>Você aprende o ritual Presença do Medo.</p>"
          }
        ]
      },
      {
        "name": "Lâmina Paranormal",
        "description": "<p>Alguns ocultistas preferem ficar fechados em suas bibliotecas estudando livros e rituais. Outros preferem investigar fenômenos paranormais em sua fonte. Já você, prefere usar o paranormal como uma arma. Você aprendeu e dominou técnicas de luta mesclando suas habilidades de conjuração com suas capacidades de combate. Apesar do nome, membros dessa trilha podem utilizar tanto armas corpo a corpo quanto de ataque à distância.</p>",
        "abilities": [
          {
            "name": "NEX 10% - Lâmina Maldita",
            "hasAutomation": false,
            "description": "<p>Você aprende o ritual Amaldiçoar Arma. Se já o conhece, pode gastar +1 PE quando o lança para reduzir seu tempo de conjuração para movimento. Além disso, quando conjura esse ritual, você pode usar Ocultismo, em vez de Luta ou Pontaria, para testes de ataque com a arma amaldiçoada.</p>"
          },
          {
            "name": "NEX 40% - Gladiador Paranormal",
            "hasAutomation": false,
            "description": "<p>Sempre que acerta um ataque corpo a corpo em um inimigo, você recebe 2 PE temporários. Você pode ganhar um máximo de PE temporários por cena igual ao seu limite de PE. PE temporários desaparecem no final da cena.</p>"
          },
          {
            "name": "NEX 65% - Conjuração Marcial",
            "hasAutomation": false,
            "description": "<p>Uma vez por rodada, quando você lança um ritual com execução de uma ação padrão, pode gastar 2 PE para fazer um ataque corpo a corpo como uma ação livre.</p>"
          },
          {
            "name": "NEX 99% - Lâmina do Medo",
            "hasAutomation": false,
            "description": "<p>Você aprende o ritual Lâmina do Medo.</p>"
          }
        ]
      }
    ],
    "table": [
      "Escolhido pelo Outro Lado (1º círculo)",
      "Habilidade de trilha",
      "Poder de ocultista",
      "Aumento de atributo",
      "Escolhido pelo Outro Lado (2º círculo)",
      "Poder de ocultista",
      "Grau de treinamento",
      "Habilidade de trilha",
      "Poder de ocultista",
      "Aumento de atributo, versatilidade",
      "Escolhido pelo Outro Lado (3º círculo)",
      "Poder de ocultista",
      "Habilidade de trilha",
      "Grau de treinamento",
      "Poder de ocultista",
      "Aumento de atributo",
      "Escolhido pelo Outro Lado (4º círculo)",
      "Poder de ocultista",
      "Aumento de atributo",
      "Habilidade de trilha"
    ]
  }
};

  // =========================================================================
  // 3. TABELA DE PERÍCIAS CANÔNICAS (28 Perícias com Atributo, Regras e Descrições)
  // =========================================================================
  const SKILLS_DEFINITIONS = [
  {
    "name": "Acrobacia",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": true,
    "description": "<p>Você consegue fazer proezas acrobáticas.</p><p><span>Amortecer Queda (Veterano, DT 15).</span> Quando cai, você pode gastar uma reação e fazer um teste de Acrobacia para reduzir o dano. Se passar, reduz o dano da queda em 1d6, mais 1d6 para cada 5 pontos pelos quais o resultado do teste exceder a DT. Se reduzir o dano a zero, você cai de pé.</p><p><span>Equilíbrio.</span> Se estiver andando por superfícies precárias, você precisa fazer testes de Acrobacia para não cair. Cada ação de movimento exige um teste. Se passar, você avança metade do seu deslocamento. Se falhar, não avança. Se falhar por 5 ou mais, cai. A DT é 10 para piso escorregadio, 15 para uma superfície estreita (como o topo de um muro) e 20 para uma superfície muito estreita (como uma corda esticada). Você pode sofrer -1d20 no teste para avançar seu deslocamento total. Quando está se equilibrando você fica desprevenido e, se sofrer dano, deve fazer um novo teste de Acrobacia; se falhar, cai.</p><p><span>Escapar.</span> Você pode escapar de amarras. A DT é igual ao resultado do teste de Agilidade de quem o amarrou +10, se você estiver preso por cordas, ou 30, se você estiver preso por algemas. Este uso gasta uma ação completa.</p><p><span>Levantar-se Rapidamente (Treinado, DT 20).</span> Se estiver caído, você pode fazer um teste de Acrobacia para ficar de pé. Você precisa ter uma ação de movimento disponível. Se passar no teste, se levanta como uma ação livre. Se falhar, gasta sua ação de movimento, mas continua caído.</p><p><span>Passar por Espaço Apertado (Treinado, DT 25).</span> Você pode se espremer por lugares estreitos, por onde apenas sua cabeça normalmente passaria. Você gasta uma ação completa e avança metade do deslocamento.</p><p><span>Passar por Inimigo.</span> Você pode atravessar um espaço ocupado por um inimigo como parte de seu movimento. Faça um teste de Acrobacia oposto ao teste de Acrobacia, Iniciativa ou Luta do oponente (o que for melhor). Se você passar, atravessa o espaço; se falhar, não atravessa e sua ação de movimento termina. Um espaço ocupado por um inimigo conta como terreno difícil.</p>"
  },
  {
    "name": "Adestramento",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você sabe lidar com animais.</p><p><span>Acalmar Animal (DT 25).</span> Você acalma um animal nervoso ou agressivo. Isso permite a você controlar um touro furioso ou convencer um cão de guarda a não atacá-lo. Este uso gasta uma ação completa.</p><p><span>Cavalgar.</span> Você pode andar à cavalo. Montar exige uma ação de movimento, mas você pode montar como uma ação livre com um teste de Adestramento contra DT 20 (porém, se falhar por 5 ou mais, cai no chão).</p><p>Andar em terreno plano não exige testes, mas passar por obstáculos ou andar em terreno acidentado, sim. A DT é 15 para obstáculos pequenos ou terreno ruim (estrada esburacada) e 20 para obstáculos grandes ou terreno muito ruim (floresta à noite). Se você falhar, cai da montaria e sofre 1d6 pontos de dano. Cavalgar é parte de seu movimento e não exige uma ação.</p><p>Se estiver à cavalo, você pode galopar. Gaste uma ação completa e faça um teste de Adestramento. Você avança um número de quadrados de 1,5m igual ao seu deslocamento (modificado pela montaria) mais o resultado do teste. Você só pode galopar em linha reta e não pode galopar em terreno difícil.</p><p><span>Manejar Animal (DT 15).</span> Você faz um animal realizar uma tarefa para a qual foi treinado. Isso permite usar Adestramento como Pilotagem para veículos de tração animal, como carroças. Este uso gasta uma ação de movimento.</p>"
  },
  {
    "name": "Artes",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você sabe se expressar com diversas formas de arte, como música, dança, escrita, pintura, atuação e outras.</p><p><span>Impressionar.</span> Faça um teste de Artes oposto pelo teste de Vontade de quem você está tentando impressionar. Se você passar, recebe +2 em testes de perícia baseadas em Presença contra essa pessoa no mesmo dia. Se falhar, sofre –2 nesses testes, e não pode tentar de novo no mesmo dia. Se estiver tentando impressionar mais de uma pessoa, o mestre faz apenas um teste pela plateia toda, usando o melhor bônus. Este uso leva de alguns minutos (música ou dança) até algumas horas (apresentação de teatro).</p>"
  },
  {
    "name": "Atletismo",
    "attribute": "FOR",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você pode realizar façanhas atléticas.</p><p><span>Corrida.</span> Gaste uma ação completa e faça um teste de Atletismo. Você avança um número de quadrados de 1,5m igual ao seu deslocamento mais o resultado do teste. Por exemplo, se você tem deslocamento 9m (6 quadrados) e tira 15 no teste, avança 21 quadrados. Você só pode correr em linha reta e não pode correr em terreno difícil. Você pode correr por um número de rodadas igual ao seu Vigor. Após isso, deve fazer um teste de Fortitude por rodada (DT 5 + 5 por teste anterior). Se falhar, fica fatigado.</p><p><span>Escalar.</span> Gaste uma ação de movimento e faça um teste de Atletismo. Se passar, você avança metade do seu deslocamento. Se falhar, não avança. Se falhar por 5 ou mais, você cai. A DT é 10 para superfícies com apoios para os pés e mãos (como um barranco com raízes), 15 para um portão ou árvore, 20 para um muro ou parede com reentrâncias e 25 para um muro ou parede liso (como um prédio). Você pode sofrer -1d20 no teste para avançar seu deslocamento total. Quando está escalando você fica desprevenido e, se sofrer dano, deve fazer um novo teste de Atletismo; se falhar, você cai. Se um personagem adjacente a você estiver escalando e cair, você pode tentar pegá-lo. Faça um teste de Atletismo contra a DT da superfície +5. Se passar, você segura o personagem. Se falhar por 5 ou mais, você também cai!</p><p><span>Natação.</span> Se estiver na água, você precisa gastar uma ação de movimento e fazer um teste de Atletismo por rodada para não afundar. A DT é 10 para água calma, 15 para agitada e 20 ou mais para tempestuosa. Se passar, você pode avançar metade de seu deslocamento. Se falhar, consegue boiar, mas não avançar. Se falhar por 5 ou mais, você afunda. Se quiser avançar mais, você pode gastar uma segunda ação de movimento na mesma rodada para outro teste de Atletismo. Se você estiver submerso (seja por ter falhado no teste de Atletismo, seja por ter mergulhado de propósito), deve prender a respiração. Você pode prender a respiração por um número de rodadas igual ao seu Vigor. Após isso, deve fazer um teste de Fortitude por rodada (DT 5 + 5 por teste anterior). Se falhar, se afoga (é reduzido a 0 pontos de vida) e poderá morrer. Você sofre penalidade de carga em testes de natação.</p><p><span>Saltar.</span> Você pode pular sobre buracos ou obstáculos ou alcançar algo elevado. Para um salto longo, a DT é 5 por quadrado de 1,5m (DT 10 para 3m, 15 para 4,5m, 20 para 6m e assim por diante). Para um salto em altura, a DT é 15 por quadrado de 1,5m (30 para 3m). Você deve ter pelo menos 6m para correr e pegar impulso (sem esse espaço, a DT aumenta em +5). Saltar é parte de seu movimento e não exige uma ação.</p>"
  },
  {
    "name": "Atualidades",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você é um conhecedor de assuntos gerais, como política, esporte e entretenimento, e pode responder dúvidas relativas a esses assuntos. A DT é 15 para informações comuns, como o nome do autor de um livro, 20 para informações específicas, como a história do fundador de uma empresa, e 25 para informações quase desconhecidas, como uma lenda urbana já esquecida.</p>"
  },
  {
    "name": "Ciências",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você estudou diversos campos científicos, como matemática, física, química e biologia, e pode responder dúvidas relativas a esses assuntos. Questões simples, como a composição química de uma substância conhecida, não exigem teste. Questões complexas, como detalhes sobre o funcionamento de um procedimento científico específico, exigem um teste contra DT 20. Por fim, questões envolvendo campos experimentais, como avaliar a capacidade de proteção de uma liga metálica recém-criada, exigem um teste contra DT 30.</p>"
  },
  {
    "name": "Crime",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": true,
    "description": "<p>Você sabe exercer atividades ilícitas.</p><p><span>Arrombar.</span> Você abre uma fechadura trancada. A DT é 20 para fechaduras comuns (porta de um apartamento), 25 para fechaduras reforçadas (porta de uma loja) e 30 para fechaduras avançadas (cofre de um banco). Este uso gasta uma ação completa.</p><p><span>Furto (DT 20).</span> Você pega um objeto de outra pessoa (ou planta um objeto nas posses dela). Gaste uma ação padrão e faça um teste de Crime. Se passar, você pega (ou coloca) o que queria. A vítima tem direito a um teste de Percepção (DT igual ao resultado de seu teste de Crime). Se passar, ela percebe sua tentativa, tenha você conseguido ou não</p><p><span>Ocultar.</span> Você esconde um objeto em você mesmo. Gaste uma ação padrão e faça um teste de Crime oposto pelo teste de Percepção de qualquer um que possa vê-lo. Se uma pessoa revistar você, recebe +10 no teste de Percepção.</p><p><span>Sabotar (Veterano).</span> Você desabilita um dispositivo. Uma ação simples, como desativar um alarme, tem DT 20. Uma ação complexa, como sabotar uma pistola para que exploda quando disparada, tem DT 30. Se você falhar por 5 ou mais, algo sai errado (o alarme dispara, você acha que a arma está sabotada, mas na verdade ainda funciona...). Este uso gasta 1d4+1 ações completas. Você pode sofrer uma penalidade de -1d20 em seu teste para fazê-lo como uma ação completa.</p><p>Os usos arrombar e sabotar exigem um kit de ladrão. Sem ele, você sofre –5 no teste.</p>"
  },
  {
    "name": "Diplomacia",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você convence pessoas com lábia e argumentação.</p><p><span>Acalmar (treinado, DT 20).</span> Você estabiliza um personagem adjacente que esteja enlouquecendo, fazendo com que ele fique com Sanidade 1. A DT aumenta em +5 para cada vez que ele tiver sido acalmado na cena. Este uso gasta uma ação padrão.</p><p><span>Mudar Atitude.</span> Você muda a categoria de atitude de um NPC em relação a você ou a outra pessoa (veja a página ao lado para a explicação das categorias de atitude). Faça um teste de Diplomacia oposto pelo teste de Vontade do alvo. Se você passar, muda a atitude dele em uma categoria para cima ou para baixo, à sua escolha. Se passar por 10 ou mais, muda a atitude em até duas categorias. Se falhar por 5 ou mais, a atitude do alvo muda uma categoria na direção oposta. Este uso gasta um minuto. Você pode sofrer –2d20 no teste para fazê-lo como uma ação completa (para evitar uma briga, por exemplo). Você só pode mudar a atitude de uma mesma pessoa uma vez por dia.</p><p><span>Persuasão (DT 20).</span> Você convence uma pessoa a fazer alguma coisa, como responder a uma pergunta ou prestar um favor. Se essa coisa for custosa (como emprestar um carro) você sofre –5 em seu teste. Se for perigosa (como cometer um crime) você sofre –10 ou falha automaticamente. De acordo com o mestre, seu teste pode ser oposto ao teste de Vontade da pessoa. Este uso gasta um minuto ou mais, de acordo com o mestre.</p>"
  },
  {
    "name": "Enganação",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você manipula pessoas com blefes e trapaças.</p><p><span>Disfarce (Treinado).</span> Você muda sua aparência ou a de outra pessoa. Faça um teste de Enganação oposto pelo teste de Percepção de quem prestar atenção no disfarçado. Se você passar, a pessoa acredita no disfarce; caso contrário, percebe que há algo errado. Se o disfarce é de uma pessoa específica, aqueles que conhecem essa pessoa recebem +10 no teste de Percepção. Um disfarce exige pelo menos dez minutos e um kit de disfarces. Sem ele, você sofre –5 no teste.</p><p><span>Falsificação (Veterano).</span> Você falsifica um documento. Faça um teste de Enganação oposto pelo teste de Percepção de quem examinar o documento. Se você passar, a pessoa acredita que ele é válido; caso contrário, percebe que é falso. Se o documento é muito complexo, ou inclui uma assinatura ou carimbo específico, você sofre –2d20 no teste.</p><p><span>Fintar (Treinado).</span> Você pode gastar uma ação padrão e fazer um teste de Enganação oposto a um teste de Reflexos de um ser em alcance curto. Se você passar, ele fica desprevenido contra seu próximo ataque, se realizado até o fim de seu próximo turno.</p><p><span>Insinuação (DT 20).</span> Você fala algo para alguém sem que outras pessoas entendam do que você está falando. Se você passar, o receptor entende sua mensagem. Se falhar por 5 ou mais, entende algo diferente do que você queria. Outras pessoas podem fazer um teste de Intuição oposto ao seu teste de Enganação. Se passarem, entendem o que você está dizendo.</p><p><span>Intriga (DT 20).</span> Você espalha uma fofoca. Por exemplo, pode dizer que o dono do bar está aguando a cerveja para enfurecer o povo contra ele. Intrigas muito improváveis (convencer o povo que o delegado é um ET que está abduzindo as pessoas) têm DT 30. Este uso exige pelo menos um dia, mas pode levar mais tempo, de acordo com o mestre. Uma pessoa pode investigar a fonte da fofoca e chegar até você. Isso exige um teste de Investigação por parte dela, com DT igual ao resultado do seu teste para a intriga.</p><p><span>Mentir.</span> Você faz uma pessoa acreditar em algo que não é verdade. Seu teste é oposto pelo teste de Intuição da vítima. Mentiras muito implausíveis impõem uma penalidade de –2d20 em seu teste (“Por que estou com o crachá do chefe de segurança? Ora, porque ele deixou cair e estou indo devolver!”).</p>"
  },
  {
    "name": "Fortitude",
    "attribute": "VIG",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você usa esta perícia para testes de resistência contra efeitos que exigem vitalidade, como doenças e venenos. A DT é determina pelo efeito. Você também usa Fortitude para manter seu fôlego quando está correndo ou sem respirar. A DT é 5 +5 por teste anterior (veja a perícia Atletismo para mais detalhes).</p>"
  },
  {
    "name": "Furtividade",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": true,
    "description": "<p>Você sabe ser discreto e sorrateiro.</p><p><span>Esconder-se.</span> Faça um teste de Furtividade oposto pelos testes de Percepção de qualquer um que possa notá-lo. Todos que falharem não conseguem percebê-lo (você tem camuflagem total contra eles). Esconder-se é uma ação livre que você só pode fazer no final do seu turno e apenas se terminar seu turno em um lugar onde seja possível se esconder (atrás de uma porta, num quarto escuro, numa mata densa, no meio de uma multidão...). Se tiver se movido durante o turno, você sofre –1d20 no teste (você pode se mover à metade do deslocamento normal para não sofrer essa penalidade). Se tiver atacado ou feito outra ação muito chamativa, sofre –3d20.</p><p><span>Seguir.</span> Faça um teste de Furtividade oposto ao teste de Percepção da pessoa sendo seguida. Você sofre –5 se estiver em um lugar sem esconderijos ou sem movimento, como um descampado ou rua deserta. A vítima recebe +5 em seu teste de Percepção se estiver tomando precauções para não ser seguida (como olhar para trás de vez em quando). Se você passar, segue a pessoa até ela chegar ao seu destino. Se falhar, a pessoa o percebe na metade do caminho.</p>"
  },
  {
    "name": "Iniciativa",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Esta perícia determina sua velocidade de reação. Quando uma cena de ação começa, cada personagem envolvido faz um teste de Iniciativa. Eles então agem em ordem decrescente dos resultados.</p>"
  },
  {
    "name": "Intimidação",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você pode assustar ou coagir outras pessoas. Todos os usos de Intimidação são efeitos de medo.</p><p><span>Assustar (treinado).</span> Gaste uma ação padrão e faça um teste de Intimidação oposto pelo teste de Vontade de um ser em alcance curto. Se você passar, ele fica abalado pelo resto da cena (não cumulativo). Se você passar por 10 ou mais, ele fica apavorado por uma rodada e então abalado pelo resto da cena.</p><p><span>Coagir.</span> Faça um teste de Intimidação oposto pelo teste de Vontade de uma pessoa adjacente. Se você passar, ela obedece uma ordem sua (como fazer uma pequena tarefa, deixar que você passe por um lugar que ele estava protegendo etc.). Se você mandar a pessoa fazer algo perigoso ou que vá contra a natureza dela, ela recebe +5 no teste ou passa automaticamente. Este uso gasta um minuto ou mais, de acordo com o mestre, e deixa a pessoa hostil contra você.</p>"
  },
  {
    "name": "Intuição",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Esta perícia mede sua empatia e “sexto sentido”.</p><p><span>Perceber Mentira.</span> Você descobre se alguém está mentindo (veja a perícia Enganação).</p><p><span>Pressentimento (treinado, DT 20).</span> Você analisa uma pessoa, para ter uma ideia de sua índole ou caráter, ou uma situação, para perceber qualquer fato estranho (por exemplo, se os habitantes de uma cidadezinha estão agindo de forma esquisita). Este uso apenas indica se há algo anormal; para descobrir a causa, veja a perícia Investigação.</p>"
  },
  {
    "name": "Investigação",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você sabe como descobrir pistas e informações.</p><p><span>Interrogar.</span> Você descobre informações perguntando ou indo para um lugar movimentado e mantendo os ouvidos atentos. Informações gerais (“Quem é o dono desse restaurante?”) não exigem teste. Informações restritas, que poucas pessoas conhecem (“Quem é o delegado encarregado desse caso?”), têm DT 20. Informações confidenciais, ou que podem colocar em risco quem falar sobre elas, têm DT 30. Este uso gasta desde uma hora até um dia, a critério do mestre.</p><p><span>Procurar.</span> Você examina um local. A DT varia: 15 para um item discreto ou no meio de uma bagunça, mas não necessariamente escondido; 20 para um item escondido (cofre atrás de um quadro, documento no fundo falso de uma gaveta); 30 para um item muito bem escondido (passagem secreta ativada por um botão, documento escrito com tinta invisível). Este uso gasta desde uma ação completa (examinar uma escrivaninha) até um dia (pesquisar uma biblioteca).</p>"
  },
  {
    "name": "Luta",
    "attribute": "FOR",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você usa Luta para fazer ataques corpo a corpo. A DT é a Defesa do alvo. Se você acertar, causa dano de acordo com a arma utilizada.</p>"
  },
  {
    "name": "Medicina",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você sabe tratar ferimentos, doenças e venenos.</p><p><span>Primeiros Socorros (DT 20).</span> Um personagem adjacente que esteja morrendo e inconsciente perde essas condições e fica com 1 PV. A DT aumenta em +5 para cada vez que ele tiver sido estabilizado na cena. Este uso gasta uma ação padrão.</p><p><span>Cuidados Prolongados (Veterano, DT 20).</span> Você trata até uma pessoa por ponto de Intelecto para que elas se recuperem mais rapidamente. Se passar, elas recuperam o dobro dos PV por descanso nesse dia. Este uso leva uma hora.</p><p><span>Necropsia (Treinado, DT 20).</span> Você examina um cadáver para determinar a causa e o momento aproximado da morte. Causas raras ou extraordinárias, como um veneno exótico ou uma maldição, possuem DT +10. Este uso leva dez minutos.</p><p><span>Tratamento (Treinado).</span> Você ajuda a vítima de uma doença ou veneno com efeito contínuo. Gaste uma ação completa e faça um teste contra a DT da doença ou veneno. Se você passar, o paciente recebe +5 em seu próximo teste de Fortitude contra esse efeito.</p><p>Esta perícia exige um kit de medicina. Sem ele, você sofre –5 no teste. Você pode usar a perícia Medicina em si mesmo, mas sofre -1d20 no teste.</p>"
  },
  {
    "name": "Ocultismo",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você estudou o Paranormal.</p><p><span>Identificar Criatura.</span> Você analisa uma criatura paranormal que possa ver. A DT do teste é igual à DT para resistir à Presença Perturbadora da criatura. Se você passar, descobre uma característica da criatura, como um poder ou vulnerabilidade. Para cada 5 pontos pelos quais o resultado do teste superar a DT, você descobre outra característica. Se falhar por 5 ou mais, tira uma conclusão errada (por exemplo, acredita que uma criatura é vulnerável à Morte, quando na verdade é vulnerável a Energia). Este uso gasta uma ação completa.</p><p><span>Identificar Item Amaldiçoado (DT 20).</span> Você pode gastar uma ação de interlúdio para estudar um item amaldiçoado e identificar seus poderes ou qual ritual o objeto contém. Você pode sofrer -2d20 no teste para fazê-lo como uma ação completa.</p><p><span>Identificar Ritual (DT 10 +5 por círculo do ritual).</span> Quando alguém lança um ritual, você pode descobrir qual é observando seus gestos, palavras e componentes. Este uso é uma reação.</p><p><span>Informação.</span> Você responde dúvidas relativas ao Outro Lado, objetos amaldiçoados, fenômenos paranormais, runas, profecias,etc. Questões simples não exigem teste. Questões complexas exigem um teste contra DT 20. Por fim, mistérios e enigmas exigem um teste contra DT 30.</p>"
  },
  {
    "name": "Percepção",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você nota coisas usando os sentidos.</p><p><span>Observar.</span> Você vê coisas discretas ou escondidas. A DT varia de 15, para coisas difíceis de serem vistas (um livro específico em uma estante) a 30, para coisas quase invisíveis (uma gota de sangue em uma folha no meio de uma floresta à noite). Para pessoas ou coisas escondidas, a DT é o resultado do teste de Furtividade ou Crime feito para esconder a pessoa ou ocultar o item. Você também pode perceber disfarces e falsificações (veja a perícia Enganação) e ler lábios (DT 20).</p><p><span>Ouvir.</span> Você escuta barulhos sutis. Uma conversa casual próxima tem DT 0 — ou seja, a menos que exista alguma penalidade, você passa automaticamente. Ouvir pessoas sussurrando tem DT 15. Ouvir do outro lado de uma porta aumenta a DT em +5. Você pode fazer testes de Percepção para ouvir mesmo que esteja dormindo, mas sofre –2d20 no teste; um sucesso faz você acordar. Perceber seres que não possam ser vistos tem DT 20, ou +10 no teste de Furtividade do ser, o que for maior. Mesmo que você passe no teste, ainda sofre penalidades normais por lutar sem ver o inimigo.</p>"
  },
  {
    "name": "Pilotagem",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você sabe operar veículos terrestres e aquáticos, como motos, carros e lanchas. Pilotar um veículo gasta uma ação de movimento por turno. Situações comuns (dirigir em uma estrada, velejar em clima tranquilo) não exigem teste. Situações ruins (dirigir em uma estrada de chão e sem iluminação, velejar em chuva ou ventania) exigem um teste por turno contra DT 15. Situações terríveis (dirigir em terreno acidentado, velejar durante uma tempestade) exigem um teste por turno contra DT 25. Se você possuir grau de treinamento veterano nesta perícia, pode pilotar veículos aéreos, como aviões e helicópteros.</p>"
  },
  {
    "name": "Pontaria",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você usa Pontaria para fazer ataques à distância. A DT é a Defesa do alvo. Se você acertar, causa dano de acordo com a arma utilizada.</p>"
  },
  {
    "name": "Profissão",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você sabe exercer uma profissão específica, como advogado, engenheiro, jornalista ou publicitário. Converse com o mestre para definir os detalhes de sua profissão e que tipos de testes você pode fazer com ela. Por exemplo, um advogado pode fazer um teste de Profissão para argumentar com a polícia, enquanto um administrador pode usar esta perícia para investigar os documentos de uma corporação.</p><p>Um personagem treinado nesta perícia possui seus próprios rendimentos ou, caso não trabalhe mais, uma reserva de capital. Isso permite que você comece cada missão com um item adicional, além daqueles fornecidos pela Ordem. O item é de categoria I se você for treinado, de categoria II se você for veterano e de categoria III se você for expert.</p>"
  },
  {
    "name": "Reflexos",
    "attribute": "AGI",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você usa esta perícia para testes de resistência contra efeitos que exigem reação rápida, como armadilhas e explosões. A DT é determina pelo efeito. Você também usa Reflexos para evitar fintas.</p>"
  },
  {
    "name": "Religião",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você possui conhecimento sobre teologia e as diversas religiões do mundo.</p><p><span>Acalmar (DT 20).</span> Você pode usar Religião como Diplomacia para acalmar um personagem que esteja enlouquecendo.</p><p><span>Informação.</span> Você pode responder dúvidas relativas a mitos, profecias, relíquias sagradas etc. A DT é 10 para questões simples, 20 para questões complexas e 30 para mistérios e enigmas.</p><p><span>Rito (Veterano, DT 20).</span> Você realiza uma cerimônia religiosa (batizado, casamento, funeral...).</p>"
  },
  {
    "name": "Sobrevivência",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você pode se guiar em regiões selvagens e evitar perigos da natureza.</p><p><span>Acampamento (Treinado).</span> Você pode conseguir abrigo e alimento nos ermos, caçando, pescando, colhendo frutos, etc. A DT depende do tipo de terreno: 15 para campo aberto, 20 para mata fechada e 25 para regiões extremas, como desertos, pântanos ou montanhas. Regiões especialmente áridas ou estéreis e clima ruim (neve, tempestade etc.) impõem uma penalidade de –5 (cumulativa). Se passar, você e seu grupo podem usar as ações alimentar-se e dormir mesmo estando ao relento.</p><p><span>Identificar Animal (Treinado, DT 20).</span> Com uma ação completa, você pode identificar um animal exótico. Veja a perícia Ocultismo.</p><p><span>Orientar-se.</span> Um personagem viajando em regiões selvagens precisa fazer um teste de Sobrevivência por dia para avançar. A DT depende do tipo de terreno (veja acima). Se passar, você avança seu deslocamento normal. Se falhar, avança metade. Se falhar por 5 ou mais, se perde e não avança pelo dia inteiro. Num grupo, um personagem deve ser escolhido como guia. Personagens treinados em Sobrevivência podem fazer testes para ajudá-lo. Entretanto, se mais de um personagem quiser fazer o teste por si só, todos deverão rolar os dados em segredo. Os jogadores devem decidir qual guia seguir antes de verem o resultado!</p><p><span>Rastrear (Treinado).</span> Você pode identificar e seguir rastros. A DT varia: 15 para rastrear um grupo grande, ou um único ser em solo macio, como lama ou neve; 20 para um ser em solo comum (grama, terra); 25 para um ser em solo duro (estrada, piso de interiores). Visibilidade precária ou clima ruim (noite, chuva, neblina) impõem –1d20 no teste. Você precisa fazer um teste por dia de perseguição. Enquanto rastreia, seu deslocamento é reduzido à metade. Se falhar, pode tentar novamente gastando mais um dia. Porém, a cada dia desde a criação dos rastros, a DT aumenta em +1.</p>"
  },
  {
    "name": "Tática",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você recebeu educação militar.</p><p><span>Analisar Terreno (DT 20).</span> Como uma ação de movimento, você pode observar o campo de batalha. Se passar, descobre uma vantagem, como cobertura, camuflagem ou terreno elevado, se houver.</p><p><span>Plano de Ação (Veterano, DT 20).</span> Como uma ação padrão, você orienta um aliado em alcance médio. Se passar, fornece +5 na Iniciativa dele. Se isso fizer com que um aliado que ainda não tenha agido nesta rodada fique com uma Iniciativa maior do que a sua, ele age imediatamente após seu turno. Nas próximas rodadas, ele age de acordo com a nova ordem.</p>"
  },
  {
    "name": "Tecnologia",
    "attribute": "INT",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": true,
    "loadPenalty": false,
    "description": "<p>Você possui conhecimentos avançados de eletrônica e informática. Usos cotidianos, como mexer em um computador ou celular, não exigem treinamento nesta perícia ou testes. Esta perícia serve para usos avançados, como reprogramar um sistema de vigilância ou invadir um servidor seguro.</p><p><span>Falsificação (Veterano).</span> Como o uso de Enganação, mas apenas para documentos eletrônicos.</p><p><span>Hackear.</span> Você invade um computador protegido. A DT é 15 para computadores pessoais, 20 para redes profissionais e 25 para grandes servidores corporativos, governamentais ou militares. Este uso gasta 1d4+1 ações completas. Você pode sofrer uma penalidade de –1d20 em seu teste para fazê-lo como uma ação completa. Se você falhar no teste, não pode tentar novamente até ter alguma informação nova que o ajude na invasão, como um nome de usuário ou senha. Se falhar por 5 ou mais, pode ser rastreado pelos administradores do sistema que tentou invadir.</p><p>Uma vez que invada o sistema, você pode fazer o que veio fazer. Para procurar uma informação específica, veja o uso localizar arquivo, abaixo. Outras ações, como alterar ou deletar arquivos, corromper ou desativar aplicativos ou bloquear o acesso de outros usuários, podem exigir novos testes de Tecnologia, à critério do mestre.</p><p><span>Localizar Arquivo.</span> Você procura um arquivo específico em um computador ou rede que possa acessar (se você não tiver acesso ao sistema, precisará primeiro invadi-lo; veja o uso hackear, acima). O tempo exigido e a DT do teste variam de acordo com o tamanho do sistema no qual você está pesquisando: uma ação completa e DT 15 para um computador pessoal, 1d4+1 ações completas e DT 20 para uma rede pequena e 1d6+2 ações completas e DT 25 para uma rede corporativa ou governamental. Este uso se refere apenas a localizar arquivos em sistemas privados que você não conhece. Para procurar informações públicas, na internet, use a perícia Investigação.</p><p><span>Operar Dispositivo.</span> Você opera um dispositivo eletrônico complexo. Isso permite que você acesse câmeras remotamente, destrave fechaduras eletrônicas, ative ou desative alarmes, etc. A DT é 15 para aparelhos comuns, 20 para equipamento profissional e 25 para sistemas protegidos. Este uso gasta 1d4+1 ações completas e exige um kit de eletrônica. Você pode sofrer uma penalidade de –1d20 em seu teste para fazê-lo como uma ação completa. Sem o kit, você sofre –5 nos testes de operar dispositivo.</p>"
  },
  {
    "name": "Vontade",
    "attribute": "PRE",
    "bonus": 0,
    "otherBonus": 0,
    "trainingDegree": "0",
    "onlyTrained": false,
    "loadPenalty": false,
    "description": "<p>Você usa esta perícia para testes de resistência contra efeitos que exigem determinação, como intimidação e rituais que afetam a mente. A DT é determinada pelo efeito. Você também usa Vontade para conjurar rituais em condições adversas.</p>"
  }
];

  // =========================================================================
  // 4. LIMITES DE PATENTES E RECURSOS (PATENTS_LIMITS)
  // =========================================================================
  const PATENTS_LIMITS = {
  "Mundano": {
    "label": "Mundano (Sem Patente)",
    "prestige": 0,
    "credits": "Baixo",
    "allowCursed": false,
    "itemsLimit": { "0": null, "I": 1, "II": 0, "III": 0, "IV": 0 }
  },
  "Sobrevivente": {
    "label": "Sobrevivente (Sem Patente)",
    "prestige": 0,
    "credits": "Baixo",
    "allowCursed": false,
    "itemsLimit": { "0": null, "I": 1, "II": 0, "III": 0, "IV": 0 }
  },
  "Recruta": {
    "label": "Recruta",
    "prestige": 0,
    "credits": "Baixo",
    "allowCursed": false,
    "itemsLimit": { "0": null, "I": 2, "II": 0, "III": 0, "IV": 0 }
  },
  "Operador": {
    "label": "Operador",
    "prestige": 20,
    "credits": "Médio",
    "allowCursed": false,
    "itemsLimit": { "0": null, "I": 3, "II": 1, "III": 0, "IV": 0 }
  },
  "Agente especial": {
    "label": "Agente Especial",
    "prestige": 50,
    "credits": "Médio",
    "allowCursed": true,
    "itemsLimit": { "0": null, "I": 3, "II": 2, "III": 1, "IV": 0 }
  },
  "Agente Especial": {
    "label": "Agente Especial",
    "prestige": 50,
    "credits": "Médio",
    "allowCursed": true,
    "itemsLimit": { "0": null, "I": 3, "II": 2, "III": 1, "IV": 0 }
  },
  "Oficial de operações": {
    "label": "Oficial de Operações",
    "prestige": 100,
    "credits": "Alto",
    "allowCursed": true,
    "itemsLimit": { "0": null, "I": 3, "II": 3, "III": 2, "IV": 1 }
  },
  "Oficial de Operações": {
    "label": "Oficial de Operações",
    "prestige": 100,
    "credits": "Alto",
    "allowCursed": true,
    "itemsLimit": { "0": null, "I": 3, "II": 3, "III": 2, "IV": 1 }
  },
  "Agente de elite": {
    "label": "Agente de Elite",
    "prestige": 200,
    "credits": "Ilimitado",
    "allowCursed": true,
    "itemsLimit": { "0": null, "I": 3, "II": 3, "III": 3, "IV": 2 }
  },
  "Agente de Elite": {
    "label": "Agente de Elite",
    "prestige": 200,
    "credits": "Ilimitado",
    "allowCursed": true,
    "itemsLimit": { "0": null, "I": 3, "II": 3, "III": 3, "IV": 2 }
  }
};

  function getPatentData(patentName) {
    if (!patentName) return PATENTS_LIMITS["Recruta"];
    if (PATENTS_LIMITS[patentName]) return PATENTS_LIMITS[patentName];
    const norm = String(patentName).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (const [k, v] of Object.entries(PATENTS_LIMITS)) {
      const kn = k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (kn === norm) return v;
    }
    return PATENTS_LIMITS["Recruta"];
  }

  // =========================================================================
  // 5. AUTOMAÇÕES DE PODERES E HABILIDADES (characterAutomations)
  // =========================================================================
  const a = NEX_INDEX; // Alias para compatibilidade com lógica C.R.I.S nativa

  const AUTOMATIONS = [
    {
      id: "potencial-aprimorado",
      onAdd(e){e.maxPe+=a[e.nex],e.currentPe+=a[e.nex]},
      onRemove(e){e.maxPe-=a[e.nex],e.currentPe-=a[e.nex],e.maxPe<=0&&(e.maxPe=0),e.currentPe<=0&&(e.currentPe=0)},
      onNexUp(e){e.maxPe++,e.currentPe++},
      onNexDown(e){e.maxPe--,e.currentPe--,e.maxPe<=0&&(e.maxPe=0),e.currentPe<=0&&(e.currentPe=0)}
    },
    {
      id: "sangue-de-ferro",
      onAdd(e){e.maxPv+=a[e.nex]*2,e.currentPv+=a[e.nex]*2},
      onRemove(e){e.maxPv-=a[e.nex]*2,e.currentPv-=a[e.nex]*2,e.maxPv<=0&&(e.maxPv=0),e.currentPv<=0&&(e.currentPv=0)},
      onNexUp(e){e.maxPv+=2,e.currentPv+=2},
      onNexDown(e){e.maxPv-=2,e.currentPv-=2,e.maxPv<=0&&(e.maxPv=0),e.currentPv<=0&&(e.currentPv=0)}
    },
    {
      id: "calejado",
      onAdd(e){e.maxPv+=a[e.nex],e.currentPv+=a[e.nex]},
      onRemove(e){e.maxPv-=a[e.nex],e.currentPv-=a[e.nex],e.maxPv<=0&&(e.maxPv=0),e.currentPv<=0&&(e.currentPv=0)},
      onNexUp(e){e.maxPv++,e.currentPv++},
      onNexDown(e){e.maxPv--,e.currentPv--,e.maxPv<=0&&(e.maxPv=0),e.currentPv<=0&&(e.currentPv=0)}
    },
    {
      id: "mobilidade-acrobatica",
      onAdd(e){e.bonusDefense+=2,e.movement+=3},
      onRemove(e){e.bonusDefense-=2,e.movement-=3,e.bonusDefense<=0&&(e.bonusDefense=0),e.movement<=0&&(e.movement=0)}
    },
    {
      id: "patrulha",
      onAdd(e){e.bonusDefense+=2},
      onRemove(e){e.bonusDefense-=2,e.bonusDefense<=0&&(e.bonusDefense=0)}
    },
    {
      id: "dedicacao",
      onAdd(e){e.maxPe+=Math.floor(1+(a[e.nex]*1/2-1)),e.currentPe+=Math.floor(1+(a[e.nex]*1/2-1)),e.peTurn||(e.peTurn="1"),e.peTurn=Math.floor(parseInt(e.peTurn)+1).toString()},
      onRemove(e){e.maxPe-=Math.floor(1+(a[e.nex]*1/2-1)),e.currentPe-=Math.floor(1+(a[e.nex]*1/2-1)),e.peTurn&&(e.peTurn=Math.floor(parseInt(e.peTurn)-1).toString(),parseInt(e.peTurn)<=1&&(e.peTurn="1"))},
      onNexUp(e){a[e.nex]%2!==0&&e.maxPe++,a[e.nex]%2!==0&&e.currentPe++},
      onNexDown(e){a[e.nex]%2!==0&&e.maxPe--,a[e.nex]%2!==0&&e.currentPe--,e.maxPe<=1&&(e.maxPe=1),e.currentPe<=1&&(e.currentPe=1)}
    },
    {
      id: "cicatrizes-psicologicas",
      onAdd(e){e.maxSan+=a[e.nex],e.currentSan+=a[e.nex]},
      onRemove(e){e.maxSan-=a[e.nex],e.currentSan-=a[e.nex]},
      onNexUp(e){e.maxSan++,e.currentSan++},
      onNexDown(e){e.maxSan--,e.currentSan--}
    },
    {
      id: "reflexos-defensivos",
      onAdd(e){e.bonusDefense+=2},
      onRemove(e){e.bonusDefense-=2,e.bonusDefense<=0&&(e.bonusDefense=0)}
    },
    {
      id: "nex-10%-casca-grossa",
      onAdd(e){e.maxPv+=a[e.nex],e.currentPv+=a[e.nex]},
      onRemove(e){e.maxPv-=a[e.nex],e.currentPv-=a[e.nex]},
      onNexUp(e){e.maxPv++,e.currentPv++},
      onNexDown(e){e.maxPv--,e.currentPv--}
    },
    {
      id: "nex-40%-gatuno",
      onAdd(e){e.skills[3].otherBonus+=5,e.skills[6].otherBonus+=5},
      onRemove(e){e.skills[3].otherBonus-=5,e.skills[6].otherBonus-=5,e.skills[3].otherBonus<=0&&(e.skills[3].otherBonus=0),e.skills[6].otherBonus<=0&&(e.skills[3].otherBonus=0)}
    },
    {
      id: "nex-65%-rituais-eficientes",
      onAdd(e){e.ritualsDc+=5},
      onRemove(e){e.ritualsDc-=5,e.ritualsDc<=1&&(e.ritualsDc=1)}
    }
  ];

  const AUTOMATIONS_MAP = {};
  for (const auto of AUTOMATIONS) {
    AUTOMATIONS_MAP[auto.id] = auto;
  }

  // =========================================================================
  // 6. CÁLCULOS MATEMÁTICOS E MECÂNICAS DERIVADAS
  // =========================================================================

  /**
   * Calcula a capacidade de carga máxima em espaços/slots.
   * Regra oficial: 5 * Força (ou 2 se Força == 0). Mochila Militar adiciona +2 ou +5.
   * @param {number} forca - Valor do atributo Força (FOR)
   * @param {boolean|number} [hasMochilaMilitar=false] - Se possui mochila militar (ou bônus numérico de slots)
   * @returns {number} Capacidade máxima de carga
   */
  function calcMaxLoad(forca, hasMochilaMilitar = false, character = null) {
    const charObj = (forca && typeof forca === "object") ? forca : character;
    let f = (forca && typeof forca === "object")
      ? (parseInt(forca.attributes?.str ?? forca.attributes?.FOR ?? 1, 10) || 0)
      : (parseInt(forca, 10) || 0);

    let extraFlat = 0;
    if (charObj) {
      const pList = [...(charObj.powers || []), ...(charObj.abilities || [])];
      const hasPwr = (kw) => pList.some(p => {
        const nm = (typeof p === "string" ? p : ((p?.name || "") + " " + (p?.automationId || ""))).toLowerCase();
        return nm.includes(kw);
      });
      const intVal = parseInt(charObj.attributes?.int ?? charObj.attributes?.INT ?? 0, 10) || 0;
      // Trilha Técnico NEX 10%: Inventário Otimizado soma INT à FOR para calcular capacidade de carga
      if (hasPwr("inventário otimizado") || hasPwr("inventario otimizado") || hasPwr("inventario-otimizado")) {
        f += Math.max(0, intVal);
      }
      // Poder Geral SaH: Inventário Organizado soma +INT espaços diretamente
      if (hasPwr("inventário organizado") || hasPwr("inventario organizado")) {
        extraFlat += Math.max(0, intVal);
      }
      // Poder Combatente SaH: Mochileiro (+5 espaços) / Trilha Muambeiro SaH: Mascate (+5 espaços)
      if (hasPwr("mochileiro")) extraFlat += 5;
      if (hasPwr("mascate")) extraFlat += 5;
    }

    let base = f <= 0 ? 2 : 5 * f;
    base += extraFlat;

    if (hasMochilaMilitar) {
      if (typeof hasMochilaMilitar === "number") {
        base += hasMochilaMilitar;
      } else {
        base += 2;
      }
    } else if (charObj && Array.isArray(charObj.inventory)) {
      const mochilas = charObj.inventory.filter(it =>
        (it.equipped !== false) &&
        ((it.name || "").toLowerCase().includes("mochila militar") || it.type === "Mochila")
      ).length;
      if (mochilas > 0) base += 2;
    }
    return base;
  }

  /**
   * Calcula vitais máximos (PV, PE, SAN, PD) e peTurn com base na classe, NEX, atributos e poderes.
   * @param {string|object} classe - Nome da classe ("Combatente", "Especialista", "Ocultista", "Mundano") ou objeto de classe
   * @param {string} [nex="5%"] - Grau de NEX ("5%" a "99%")
   * @param {number} [vig=1] - Atributo Vigor (VIG / CON)
   * @param {number} [pre=1] - Atributo Presença (PRE)
   * @param {Array<string|object>} [poderes=[]] - Lista de poderes/habilidades ativos
   * @param {number} [transcenderCount=0] - Quantidade de vezes que pegou Transcender (não ganha SAN no nível)
   * @returns {{ maxPv: number, maxPe: number, maxSan: number, maxPd: number, peTurn: string }}
   */
  function calcVitals(classe, nex = "5%", vig = 1, pre = 1, poderes = [], transcenderCount = 0) {
    let classData = classe;
    if (typeof classe === "string") {
      classData = CLASSES_TABLE[classe] || CLASSES_TABLE.Combatente;
    } else if (!classData || !classData.initialPv) {
      classData = CLASSES_TABLE.Combatente;
    }

    vig = parseInt(vig, 10) || 0;
    pre = parseInt(pre, 10) || 0;

    let nexIndex = NEX_INDEX[nex] || 1;
    if (typeof nex === "string" && nex.toLowerCase().includes("estágio")) {
      nexIndex = Math.max(1, Math.min(5, parseInt(nex.replace(/\D+/g, ""), 10) || 1));
    } else if (nex === "0%" || classData.name === "Mundano") {
      nexIndex = 1;
    }
    const deltaN = Math.max(0, nexIndex - 1);

    // Base vitals progression (Sobrevivente/Mundano não somam VIG/PRE por estágio)
    const vigPerLevel = classData.noAttrPerLevel ? 0 : vig;
    const prePerLevel = classData.noAttrPerLevel ? 0 : pre;
    const initialPreAdd = classData.name === "Mundano" ? 0 : pre;

    let maxPv = classData.initialPv + vig + deltaN * (classData.levelPv + vigPerLevel);
    let maxPe = classData.initialPe + initialPreAdd + deltaN * (classData.levelPe + prePerLevel);

    // Contagem de Transcender
    let transCount = transcenderCount;
    if (Array.isArray(poderes) && transCount === 0) {
      transCount = poderes.filter(p => {
        const name = typeof p === "string" ? p : (p && p.name);
        return name && name.toLowerCase().includes("transcender");
      }).length;
    }

    const effectiveSanLevels = Math.max(0, deltaN - transCount);
    let maxSan = classData.initialSan + effectiveSanLevels * classData.levelSan;
    // SaH p. 104: PD inicial = basePd + PRE; a cada novo NEX/estágio soma apenas levelPd (sem PRE repetido)
    let maxPd = classData.initialPd + pre + effectiveSanLevels * classData.levelPd;
    let peTurn = classData.fixedPeTurn || nexIndex;

    // Automações de poderes conhecidos
    const powerTokens = Array.isArray(poderes) ? poderes.map(p => {
      if (typeof p === "string") return p.toLowerCase();
      return (((p.automationId || "") + " " + (p.name || "")).toLowerCase());
    }) : [];

    const hasPower = key => powerTokens.some(t => t.includes(key.toLowerCase()));

    // Sangue de Ferro: +2 PV por índice de NEX
    if (hasPower("sangue-de-ferro") || hasPower("sangue de ferro")) {
      maxPv += nexIndex * 2;
    }
    // Calejado: +1 PV por índice de NEX
    if (hasPower("calejado")) {
      maxPv += nexIndex * 1;
    }
    // Casca Grossa (NEX 10% Tropa de Choque): +1 PV por índice de NEX
    if (hasPower("casca-grossa") || hasPower("casca grossa")) {
      maxPv += nexIndex * 1;
    }
    // Potencial Aprimorado: +1 PE por índice de NEX
    if (hasPower("potencial-aprimorado") || hasPower("potencial aprimorado")) {
      maxPe += nexIndex * 1;
    }
    // Dedicação: maxPe += Math.floor(1 + (nexIndex * 0.5 - 1)), peTurn += 1
    if (hasPower("dedicacao") || hasPower("dedicação")) {
      maxPe += Math.floor(1 + (nexIndex * 0.5 - 1));
      peTurn += 1;
    }
    // Cicatrizes Psicológicas: +1 San por índice de NEX
    if (hasPower("cicatrizes-psicologicas") || hasPower("cicatrizes psicológicas")) {
      maxSan += nexIndex * 1;
    }

    return {
      maxPv: Math.max(0, maxPv),
      maxPe: Math.max(0, maxPe),
      maxSan: Math.max(0, maxSan),
      maxPd: Math.max(0, maxPd),
      peTurn: peTurn.toString()
    };
  }

  /**
   * Calcula os derivados de defesa: Defesa, Bloqueio e Esquiva.
   * - Defesa = 10 + Agilidade + Armadura + Outros
   * - Bloqueio = Bônus de Fortitude
   * - Esquiva = Defesa + Bônus de Reflexos
   * @param {number} agi - Agilidade (AGI / DEX)
   * @param {number} [armorDefense=0] - Bônus da armadura equipada
   * @param {number} [otherBonus=0] - Bônus manuais ou de poderes
   * @param {number|null} [fortitudeBonus=null] - Bônus total da perícia Fortitude
   * @param {number|null} [reflexosBonus=null] - Bônus total da perícia Reflexos
   * @returns {{ defense: number, block: number|null, evade: number|null }}
   */
  function calcDefenses(agi, armorDefense = 0, otherBonus = 0, fortitudeBonus = null, reflexosBonus = null) {
    const a = parseInt(agi, 10) || 0;
    const arm = parseInt(armorDefense, 10) || 0;
    const oth = parseInt(otherBonus, 10) || 0;
    const defense = 10 + a + arm + oth;

    let block = null;
    if (fortitudeBonus !== null && fortitudeBonus !== undefined) {
      block = parseInt(fortitudeBonus, 10) || 0;
    }

    let evade = null;
    if (reflexosBonus !== null && reflexosBonus !== undefined) {
      evade = defense + (parseInt(reflexosBonus, 10) || 0);
    }

    return {
      defense,
      block,
      evade
    };
  }

  /**
   * Calcula a DT (Dificuldade do Teste) de resistência a rituais.
   * Regra oficial: DT = 10 + peTurn + Presença + bônus adicionais.
   * @param {number|string} peTurn - Limite de PE por turno
   * @param {number} pre - Atributo Presença
   * @param {number} [extraBonus=0] - Bônus de poderes (ex: Rituais Eficientes +5)
   * @returns {number} DT final dos rituais
   */
  function calcRitualsDc(peTurn, pre, extraBonus = 0) {
    const pt = parseInt(peTurn, 10) || 1;
    const p = parseInt(pre, 10) || 0;
    const b = parseInt(extraBonus, 10) || 0;
    return 10 + pt + p + b;
  }

  // =========================================================================
  // 7. MOTOR DE ROLAGEM DE DADOS (DICE ENGINE)
  // =========================================================================

  /**
   * Avalia criticidade e desastre de um dado natural de 20 faces.
   * @param {number} naturalDie - Resultado natural do d20 mantido
   * @param {number} [critRange=20] - Margem de ameaça (ex: 18, 19, 20)
   * @returns {{ isCritical: boolean, isFumble: boolean, criticalState: number }}
   */
  function evaluateCritical(naturalDie, critRange = 20) {
    const die = parseInt(naturalDie, 10) || 0;
    const threat = parseInt(critRange, 10) || 20;
    const isCritical = die >= threat;
    const isFumble = die === 1;
    return {
      isCritical,
      isFumble,
      criticalState: isCritical ? 1 : isFumble ? -1 : 0
    };
  }

  /**
   * Rola teste de atributo ou perícia segundo as regras do sistema Ordem Paranormal.
   * - Se attrValue > 0: rola attrValue d20s, mantém o maior (kh1), descartados marcados com "d".
   * - Se attrValue <= 0: rola (|attrValue| + 2) d20s, mantém o menor (kl1), descartados marcados com "d".
   * @param {number} attrValue - Quantidade do atributo
   * @param {number} [bonus=0] - Bônus total de treino e modificadores
   * @param {number} [critThreat=20] - Margem de ameaça para acerto crítico
   * @returns {object} Resultado completo da rolagem
   */
  function rollAttribute(attrValue, bonus = 0, critThreat = 20) {
    const attr = parseInt(attrValue, 10) || 0;
    const bon = parseInt(bonus, 10) || 0;
    const threat = parseInt(critThreat, 10) || 20;

    const diceCount = attr > 0 ? attr : Math.abs(attr) + 2;
    const rawRolls = [];
    for (let i = 0; i < diceCount; i++) {
      rawRolls.push(Math.floor(Math.random() * 20) + 1);
    }

    let keptIndex = 0;
    if (attr > 0) {
      let maxVal = -Infinity;
      for (let i = 0; i < rawRolls.length; i++) {
        if (rawRolls[i] > maxVal) {
          maxVal = rawRolls[i];
          keptIndex = i;
        }
      }
    } else {
      let minVal = Infinity;
      for (let i = 0; i < rawRolls.length; i++) {
        if (rawRolls[i] < minVal) {
          minVal = rawRolls[i];
          keptIndex = i;
        }
      }
    }

    const dice = rawRolls.map((val, idx) => ({
      value: val,
      discarded: idx !== keptIndex
    }));

    const naturalDie = rawRolls[keptIndex];
    const total = naturalDie + bon;
    const critEval = evaluateCritical(naturalDie, threat);

    const diceTooltip = "[" + dice.map(d => (d.discarded ? d.value + "d" : d.value.toString())).join(", ") + "]";
    const bonusStr = bon === 0 ? "" : (bon > 0 ? " + " + bon : " - " + Math.abs(bon));
    const output = diceTooltip + bonusStr + " = " + total;
    const notation = (attr > 0 ? attr + "d20kh1" : diceCount + "d20kl1") + (bon !== 0 ? (bon > 0 ? "+" + bon : bon.toString()) : "");

    return {
      total,
      naturalDie,
      dice,
      bonus: bon,
      critical: critEval.criticalState,
      isCritical: critEval.isCritical,
      isFumble: critEval.isFumble,
      output,
      notation,
      diceTooltip
    };
  }

  /**
   * Rola uma expressão de dano (ex: "1d8", "2d12", "1d10+2").
   * No crítico, multiplica a quantidade de dados por critMult. Adiciona damageAttrBonus.
   * @param {string} damageFormula - Expressão de dano (ex: "2d12", "1d8+2")
   * @param {boolean} [isCritical=false] - Se o ataque foi crítico
   * @param {number} [critMult=2] - Multiplicador de dados no crítico
   * @param {number} [damageAttrBonus=0] - Bônus numérico de atributo (ex: Força)
   * @returns {object} Detalhes do dano rolado
   */
  function rollDamage(damageFormula, isCritical = false, critMult = 2, damageAttrBonus = 0, options = {}) {
    const formula = (damageFormula || "1d6").trim();
    const mult = isCritical ? Math.max(1, parseInt(critMult, 10) || 2) : 1;
    const attrBonus = parseInt(damageAttrBonus, 10) || 0;
    const isLancinante = Boolean(options && options.lancinante);

    let totalDiceSum = 0;
    let lancinanteSum = 0;
    const allDiceValues = [];
    const allDiceDetails = [];
    let formulaStaticBonus = 0;
    const formulaParts = [];
    const baseType = (options && options.damageType) ? String(options.damageType).trim() : "";

    const termRegex = /([+-]?\s*\d+d\d+|[+-]?\s*\d+)/gi;
    let match;
    let parsedAny = false;
    let firstDiceTermMultiplied = false;
    let lancinanteTermMultiplied = false;

    while ((match = termRegex.exec(formula)) !== null) {
      let term = match[0].replace(/\s+/g, "");
      if (!term) continue;
      parsedAny = true;

      let sign = 1;
      let signPrefix = "";
      if (term.startsWith("+")) {
        term = term.slice(1);
        signPrefix = "+";
      } else if (term.startsWith("-")) {
        sign = -1;
        signPrefix = "-";
        term = term.slice(1);
      }

      if (term.includes("d")) {
        const parts = term.split("d");
        const baseCount = parseInt(parts[0], 10) || 1;
        const sides = parseInt(parts[1], 10) || 6;
        // Regra Oficial Ordem 1.3 p. 55: apenas os dados básicos da arma (1º termo de dados) multiplicam no crítico;
        // Exceção Oficial p. 146 (Maldição Lancinante): o +1d8 único da Lancinante também multiplica em críticos!
        let isLancinanteThisTerm = false;
        let shouldMultiply = false;
        if (!firstDiceTermMultiplied) {
          shouldMultiply = true;
          firstDiceTermMultiplied = true;
        } else if (isLancinante && !lancinanteTermMultiplied && sides === 8 && baseCount === 1) {
          shouldMultiply = true;
          lancinanteTermMultiplied = true;
          isLancinanteThisTerm = true;
        }
        const count = shouldMultiply ? baseCount * mult : baseCount;
        const useMax = Boolean(options && options.maxDamage);

        for (let i = 0; i < count; i++) {
          const roll = useMax ? sides : (Math.floor(Math.random() * sides) + 1);
          allDiceValues.push(roll);
          allDiceDetails.push({ value: roll, sides, sign });
          totalDiceSum += sign * roll;
          if (isLancinanteThisTerm) lancinanteSum += sign * roll;
        }

        const partStr = `${count}d${sides}`;
        if (formulaParts.length > 0) {
          formulaParts.push(signPrefix ? ` ${signPrefix} ${partStr}` : ` + ${partStr}`);
        } else {
          formulaParts.push(sign === -1 ? `-${partStr}` : partStr);
        }
      } else {
        const val = parseInt(term, 10) || 0;
        formulaStaticBonus += sign * val;
        if (formulaParts.length > 0) {
          formulaParts.push(signPrefix ? ` ${signPrefix} ${val}` : ` + ${val}`);
        } else {
          formulaParts.push(sign === -1 ? `-${val}` : `${val}`);
        }
      }
    }

    if (!parsedAny) {
      const roll = Math.floor(Math.random() * 6) + 1;
      allDiceValues.push(roll);
      totalDiceSum = roll;
      formulaParts.push("1d6");
    }

    const appliedFormula = formulaParts.join("") || formula;
    const total = totalDiceSum + formulaStaticBonus + attrBonus;
    const dicePartStr = "[" + allDiceValues.join(", ") + "]";
    let extrasStr = "";
    if (formulaStaticBonus !== 0) {
      extrasStr += formulaStaticBonus > 0 ? " + " + formulaStaticBonus : " - " + Math.abs(formulaStaticBonus);
    }
    if (attrBonus !== 0) {
      extrasStr += attrBonus > 0 ? " + " + attrBonus : " - " + Math.abs(attrBonus);
    }
    const output = dicePartStr + extrasStr + " = " + total;

    let damageByType = null;
    let breakdownText = "";
    if (lancinanteTermMultiplied && lancinanteSum > 0) {
      const baseDmgTotal = total - lancinanteSum;
      const baseLabel = baseType || "Físico";
      damageByType = [
        { amount: baseDmgTotal, type: baseLabel },
        { amount: lancinanteSum, type: "Sangue" }
      ];
      breakdownText = `${baseDmgTotal} ${baseLabel} + ${lancinanteSum} Sangue`;
    }

    return {
      total,
      diceTotal: totalDiceSum,
      diceRolls: allDiceValues,
      diceDetails: allDiceDetails,
      staticBonus: formulaStaticBonus,
      attrBonus,
      baseFormula: formula,
      formula: appliedFormula,
      appliedFormula,
      isCritical,
      critMult: mult,
      lancinanteDamage: lancinanteTermMultiplied ? lancinanteSum : 0,
      damageByType,
      breakdownText,
      output
    };
  }

  /**
   * Rola uma perícia de um personagem, aplicando sobrecarga se exceder maxLoad.
   * @param {object} character - Ficha do agente C.R.I.S
   * @param {string|object} skillNameOrObject - Nome da perícia ou objeto de perícia
   * @param {number} [otherModifier=0] - Bônus circunstancial adicional
   * @returns {object} Resultado da rolagem
   */
  function getConditionMods(character) {
    const tcMod = (typeof globalThis !== "undefined" && globalThis.TokenConditionsModule)
      || (typeof window !== "undefined" && window.TokenConditionsModule)
      || (typeof require === "function" ? (() => { try { return require("./modules/token-conditions.js"); } catch (_) { return null; } })() : null);
    if (tcMod && typeof tcMod.getModifiersForCharacter === "function") {
      return tcMod.getModifiersForCharacter(character);
    }
    return null;
  }

  function rollSkill(character, skillNameOrObject, otherModifier = 0) {
    let skill = skillNameOrObject;
    if (typeof skillNameOrObject === "string") {
      skill = (character.skills || []).find(s => s.name.toLowerCase() === skillNameOrObject.toLowerCase());
      if (!skill) {
        throw new Error("Perícia \"" + skillNameOrObject + "\" não encontrada no personagem.");
      }
    }

    const attrKeyMap = {
      AGI: "dex",
      FOR: "str",
      INT: "int",
      PRE: "pre",
      VIG: "con"
    };

    const pendingSkill = (character && character._pendingSkillBuffs && typeof character._pendingSkillBuffs === "object")
      ? character._pendingSkillBuffs
      : null;
    const effectiveAttr = (pendingSkill && pendingSkill.overrideAttr) ? pendingSkill.overrideAttr : skill.attribute;
    const attrKey = attrKeyMap[effectiveAttr] || "int";
    const enigmaDiceMod = parseInt(skill.enigmaDicePenalty, 10) || 0;
    const condMods = getConditionMods(character);
    const condSkill = condMods ? condMods.getSkillDiceMod(effectiveAttr, skill.name) : { diceMod: 0, reasons: [] };

    const powAutomations = (typeof globalThis !== "undefined" && globalThis.PowerAutomations) ? globalThis.PowerAutomations : null;
    const passiveSk = (powAutomations && typeof powAutomations.getPassiveSkillModifiers === "function")
      ? powAutomations.getPassiveSkillModifiers(character, skill.name)
      : { bonus: 0, diceMod: 0, reasons: [] };

    const pendingDiceMod = pendingSkill ? (parseInt(pendingSkill.skillDice, 10) || 0) : 0;
    const pendingFlatBonus = pendingSkill ? (parseInt(pendingSkill.skillBonus, 10) || 0) : 0;

    const attrVal = getAttrValue(character, attrKey) + enigmaDiceMod + (condSkill.diceMod || 0) + (passiveSk.diceMod || 0) + pendingDiceMod;
    const skillBaseBonus = parseInt(skill.bonus ?? skill.trainingDegree, 10) || 0;
    const skillOtherBonus = parseInt(skill.otherBonus, 10) || 0;
    let totalBonus = skillBaseBonus + skillOtherBonus + (passiveSk.bonus || 0) + pendingFlatBonus + (parseInt(otherModifier, 10) || 0);

    if ((skill.loadPenalty || skill.armorPenalty) && character.currentLoad > character.maxLoad) {
      totalBonus -= 5;
    }

    const res = rollAttribute(attrVal, totalBonus);

    // Rola dados bônus extras (ex: Perito +1d6..1d12)
    if (pendingSkill && Array.isArray(pendingSkill.bonusDiceFormulas) && pendingSkill.bonusDiceFormulas.length > 0) {
      for (const f of pendingSkill.bonusDiceFormulas) {
        const m = String(f || "").match(/^(\d+)d(\d+)$/i);
        if (!m) continue;
        const cnt = parseInt(m[1], 10) || 1;
        const sds = parseInt(m[2], 10) || 6;
        let sumExtra = 0;
        const rollsExtra = [];
        for (let i = 0; i < cnt; i++) {
          const r = Math.floor(Math.random() * sds) + 1;
          rollsExtra.push(r);
          sumExtra += r;
        }
        res.total += sumExtra;
        res.output += ` + ${f}[${rollsExtra.join(",")}] = ${res.total}`;
      }
    }

    if (pendingSkill && Array.isArray(pendingSkill.labels) && pendingSkill.labels.length > 0) {
      res.appliedBuffs = [...pendingSkill.labels];
    }
    if (passiveSk.reasons && passiveSk.reasons.length > 0) {
      res.passiveBuffs = [...passiveSk.reasons];
    }

    if (condSkill.diceMod) {
      res.conditionDiceMod = condSkill.diceMod;
      res.conditionReasons = condSkill.reasons;
      res.output += ` [${condSkill.reasons.join(", ")}]`;
    }
    if (condMods && condMods.autoFailReflexos && String(skill.name || "").toLowerCase() === "reflexos") {
      res.autoFailedByCondition = "Indefeso";
      res.total = 0;
      res.isFumble = true;
      res.isCritical = false;
      res.output = `[FALHA AUTOMÁTICA: INDEFESO] = 0`;
    }
    if (skill.onlyTrained && skillBaseBonus <= 0 && !(pendingSkill && pendingSkill.allowUntrained)) {
      res.untrainedRestricted = true;
    }
    return res;
  }

  /**
   * Executa um ataque completo com teste de acerto, verificação de crítico e rolagem de dano.
   * @param {object} character - Ficha do personagem
   * @param {object} attack - Objeto do ataque
   * @returns {object} Resumo do ataque e dano
   */
  function getAttrValue(character, attrKey) {
    if (!character) return 1;
    const attrs = character.attributes || character.attributesMap || {};
    const lower = (attrKey || "").toLowerCase();
    const upper = (attrKey || "").toUpperCase();
    if (lower === "str" || lower === "for" || upper === "FOR") return attrs.FOR ?? attrs.str ?? attrs.for ?? 1;
    if (lower === "dex" || lower === "agi" || upper === "AGI") return attrs.AGI ?? attrs.dex ?? attrs.agi ?? 1;
    if (lower === "int" || upper === "INT") return attrs.INT ?? attrs.int ?? 1;
    if (lower === "pre" || upper === "PRE") return attrs.PRE ?? attrs.pre ?? 1;
    if (lower === "con" || lower === "vig" || upper === "VIG") return attrs.VIG ?? attrs.con ?? attrs.vig ?? 1;
    return attrs[attrKey] ?? attrs[upper] ?? attrs[lower] ?? 1;
  }

  /**
   * Executa um ataque completo: rola teste de ataque do atributo/perícia e calcula o dano.
   * @param {object} character - Ficha do personagem
   * @param {object} attack - Objeto do ataque
   * @returns {object} Resumo do ataque e dano
   */
  function executeAttack(character, attack) {
    const skillName = attack.skillUsed || attack.skill || (attack.type === "Ataque à Distância" ? "Pontaria" : "Luta");
    const isMelee = attack.type === "Corpo a Corpo" || skillName.toLowerCase() === "luta";
    const forVal = getAttrValue(character, "FOR");
    const agiVal = getAttrValue(character, "AGI");

    let attrKey = attack.governingAttribute || (isMelee ? "FOR" : "AGI");
    if (attack.agile && agiVal > forVal && !attack.governingAttribute) {
      attrKey = "AGI";
    }
    const powAutomations = (typeof globalThis !== "undefined" && globalThis.PowerAutomations) ? globalThis.PowerAutomations : null;
    const passiveAtk = (powAutomations && typeof powAutomations.getPassiveAttackModifiers === "function")
      ? powAutomations.getPassiveAttackModifiers(character, attack)
      : { attackBonus: 0, damageBonus: 0, critRangeBonus: 0, critMultBonus: 0, addAgiToRangedDmg: false, addIntToRangedDmg: false, reasons: [] };

    const pendingBuffs = (character && character._pendingAttackBuffs && typeof character._pendingAttackBuffs === "object")
      ? character._pendingAttackBuffs
      : null;
    const buffAtkDice = pendingBuffs ? (parseInt(pendingBuffs.attackDice, 10) || 0) : 0;

    const baseTestDice = attack.testDice ? parseInt(attack.testDice, 10) : getAttrValue(character, attrKey);
    const condMods = getConditionMods(character);
    const condAtk = condMods ? condMods.getAttackDiceMod(isMelee, attrKey) : { diceMod: 0, reasons: [] };
    const attrVal = baseTestDice + (condAtk.diceMod || 0) + buffAtkDice;

    let resolvedSkillBonus = parseInt(attack.skillBonus, 10);
    if (isNaN(resolvedSkillBonus)) {
      const isNpcThreat = Boolean(character && (character.category === "enemy" || character.category === "boss" || character.origin === "Criatura Paranormal"));
      if (!isNpcThreat && character && Array.isArray(character.skills)) {
        const skObj = character.skills.find(s => (s.name || "").toLowerCase() === skillName.toLowerCase());
        resolvedSkillBonus = skObj
          ? ((parseInt(skObj.bonus ?? skObj.trainingDegree, 10) || 0) + (parseInt(skObj.otherBonus ?? skObj.other, 10) || 0))
          : 0;
      } else {
        resolvedSkillBonus = 0;
      }
    }

    const buffAtkBonus = pendingBuffs ? (parseInt(pendingBuffs.attackBonus, 10) || 0) : 0;
    const buffDmgBonus = pendingBuffs
      ? ((parseInt(pendingBuffs.damageBonus, 10) || 0)
        + (isMelee ? (parseInt(pendingBuffs.meleeDamageBonus, 10) || 0) : (parseInt(pendingBuffs.rangedDamageBonus, 10) || 0)))
      : 0;
    const buffCritRange = pendingBuffs ? (parseInt(pendingBuffs.critRangeBonus, 10) || 0) : 0;
    const buffCritMult = pendingBuffs ? (parseInt(pendingBuffs.critMultBonus, 10) || 0) : 0;
    const appliedBuffLabels = [
      ...(pendingBuffs && Array.isArray(pendingBuffs.labels) ? pendingBuffs.labels : []),
      ...(passiveAtk.reasons || [])
    ];

    const flatWeaponAtkBonus = parseInt(attack.attackBonus ?? attack.testBonus ?? attack.test_bonus ?? 0, 10) || 0;
    const attackBonus = flatWeaponAtkBonus
      + resolvedSkillBonus
      + (parseInt(attack.bonus, 10) || 0)
      + (passiveAtk.attackBonus || 0)
      + buffAtkBonus;
    const critRange = Math.max(2, (parseInt(attack.criticalRange || attack.crit_threat, 10) || 20) - (passiveAtk.critRangeBonus || 0) - buffCritRange);
    const critMult = (parseInt(attack.criticalMult || attack.crit_mult, 10) || 2) + (passiveAtk.critMultBonus || 0) + buffCritMult;

    const attackRoll = rollAttribute(attrVal, attackBonus, critRange);

    let attrBonus = 0;
    const dmgAttr = attack.damageAttribute ?? (attack.agile && agiVal > forVal ? "AGI" : "");
    if (dmgAttr === "Força" || dmgAttr === "str" || dmgAttr === "FOR") {
      attrBonus = forVal;
    } else if (dmgAttr === "Agilidade" || dmgAttr === "dex" || dmgAttr === "AGI") {
      attrBonus = agiVal;
    } else if (dmgAttr === "Intelecto" || dmgAttr === "int" || dmgAttr === "INT") {
      attrBonus = getAttrValue(character, "INT");
    }
    if (passiveAtk.addAgiToRangedDmg && !(dmgAttr === "Agilidade" || dmgAttr === "dex" || dmgAttr === "AGI")) {
      attrBonus += agiVal;
    }
    if (passiveAtk.addIntToRangedDmg && !(dmgAttr === "Intelecto" || dmgAttr === "int" || dmgAttr === "INT")) {
      attrBonus += getAttrValue(character, "INT");
    }

    let hasLancinante = Boolean(attack.lancinante || (Array.isArray(attack.curses) && attack.curses.includes("lancinante")));
    if (!hasLancinante && character && Array.isArray(character.inventory)) {
      const linkedItem = character.inventory.find(it =>
        it && ((attack.itemId && it.id === attack.itemId) || (attack.name && it.name === attack.name))
      );
      if (linkedItem) {
        hasLancinante = Boolean(
          linkedItem.lancinante ||
          (Array.isArray(linkedItem.curses) && linkedItem.curses.includes("lancinante")) ||
          (Array.isArray(linkedItem.mods) && linkedItem.mods.some(m => String(m?.name || m || "").toLowerCase() === "lancinante"))
        );
      }
    }

    let finalDmgFormula = attack.damage || "1d6";
    if (pendingBuffs && Array.isArray(pendingBuffs.extraDamageDice) && pendingBuffs.extraDamageDice.length > 0) {
      finalDmgFormula = `${finalDmgFormula} + ${pendingBuffs.extraDamageDice.join(" + ")}`;
    }

    const passiveDmgBonus = passiveAtk.damageBonus || 0;
    const totalFlatDmgMod = attrBonus + passiveDmgBonus + buffDmgBonus;
    const damageRoll = rollDamage(finalDmgFormula, attackRoll.isCritical, critMult, totalFlatDmgMod, {
      lancinante: hasLancinante,
      damageType: attack.damageType || "Físico",
      maxDamage: Boolean(pendingBuffs && pendingBuffs.maxDamage)
    });

    // Breakdown 100% auditável de ataque e dano (exibe cada fonte separadamente!)
    const attackBreakdown = [];
    if (resolvedSkillBonus !== 0) attackBreakdown.push({ label: skillName, value: resolvedSkillBonus });
    if (flatWeaponAtkBonus !== 0) attackBreakdown.push({ label: "Arma", value: flatWeaponAtkBonus });
    if (parseInt(attack.bonus, 10)) attackBreakdown.push({ label: "Bônus", value: parseInt(attack.bonus, 10) });
    if (passiveAtk.attackBonus) attackBreakdown.push({ label: (passiveAtk.reasons || []).join(", ") || "Passivas", value: passiveAtk.attackBonus });
    if (buffAtkBonus !== 0) attackBreakdown.push({ label: (pendingBuffs?.labels || []).join(", ") || "Buff Ativo", value: buffAtkBonus });

    const damageBreakdown = [];
    if (damageRoll.staticBonus) damageBreakdown.push({ label: "Fórmula", value: damageRoll.staticBonus });
    if (attrBonus !== 0) damageBreakdown.push({ label: dmgAttr || "Atributo", value: attrBonus });
    if (passiveDmgBonus !== 0) damageBreakdown.push({ label: (passiveAtk.reasons || []).join(", ") || "Passivas", value: passiveDmgBonus });
    if (buffDmgBonus !== 0) damageBreakdown.push({ label: (pendingBuffs?.labels || []).join(", ") || "Buff Ativo", value: buffDmgBonus });

    damageRoll.breakdown = damageBreakdown;

    return {
      attackRoll,
      damageRoll,
      totalAttack: attackRoll.total,
      totalDamage: damageRoll.total,
      critical: attackRoll.critical,
      isCritical: attackRoll.isCritical,
      isFumble: attackRoll.isFumble,
      appliedBuffs: appliedBuffLabels,
      attackBreakdown,
      damageBreakdown,
      attackTooltip: attackRoll.output,
      damageTooltip: damageRoll.output
    };
  }

  /**
   * Retorna a URL do retrato ativo baseado na máquina de estados de vitais e condições.
   * Prioridade: Morto (3 marcas / isDead) > Morrendo (0 PV / deathMode / marcas) > Insano (3 marcas) > Enlouquecendo (0 SAN / madnessMode / marcas) > Machucado (<= 50% PV) > Perturbado (<= 50% SAN) > Normal.
   * @param {object} character - Ficha do agente
   * @returns {string} URL da imagem
   */
  function getActivePortraitURL(character) {
    if (!character) return "/assets/blank-profile.webp";
    const defaultPic = character.sheetPictureURL || character.image || "/assets/blank-profile.webp";

    const deathCount = (character.deathMarks || []).filter(Boolean).length;
    const isDead = deathCount >= 3 || Boolean(character.isDead);
    const curPv = Number(character.currentPv !== undefined ? character.currentPv : character.hp) || 0;
    const isDying = isDead || Boolean(character.deathMode) || deathCount > 0 || curPv <= 0;

    const isThreatEntity = Boolean(
      character.category === "enemy" ||
      character.category === "boss" ||
      character.is_boss ||
      character.threatGroup ||
      character.origin === "Criatura Paranormal" ||
      character.origin === "Ameaça da Realidade" ||
      character.origin === "Animal"
    );
    const maxSanNum = Number(character.maxSan || character.max_san) || 0;
    const hasSanityPool = !isThreatEntity && maxSanNum > 0;
    const madCount = (character.madnessMarks || []).filter(Boolean).length;
    const isInsane = hasSanityPool && madCount >= 3;
    const curSan = Number(character.currentSan !== undefined ? character.currentSan : character.san) || 0;
    const isCrazy = hasSanityPool && (isInsane || Boolean(character.madnessMode) || madCount > 0 || curSan <= 0);

    if (isDead) {
      return character.sheetPictureDyingURL || defaultPic;
    }
    if (isDying) {
      return character.sheetPictureDyingURL || defaultPic;
    }
    if (isInsane) {
      return character.sheetPictureCrazyURL || defaultPic;
    }
    if (isCrazy) {
      return character.sheetPictureCrazyURL || defaultPic;
    }

    const maxPv = Number(character.maxPv || character.max_hp) || 1;
    if (maxPv > 0 && curPv / maxPv <= 0.5) {
      return character.sheetPictureHurtURL || defaultPic;
    }

    const maxSan = Number(character.maxSan || character.max_san) || 1;
    if (maxSan > 0 && curSan / maxSan <= 0.5) {
      return character.sheetPictureDisturbedURL || defaultPic;
    }

    return defaultPic;
  }

  // =========================================================================
  // 8. FÁBRICA DE FICHA DEFAULT C.R.I.S (74 CAMPOS NATIVOS)
  // =========================================================================

  function generateUUID() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Cria uma ficha vazia e válida contendo rigorosamente os 74 campos nativos do schema C.R.I.S.
   * @param {string} [name="Novo Agente"] - Nome do personagem
   * @param {string} [className="Combatente"] - Nome da classe ("Combatente", "Especialista", "Ocultista", "Mundano")
   * @param {string} [nex="5%"] - NEX inicial ("5%" a "99%")
   * @returns {object} Documento de personagem completo compatível com Firestore
   */
  function createEmptyCrisCharacter(name = "Novo Agente", className = "Combatente", nex = "5%") {
    const chosenClass = CLASSES_TABLE[className] || CLASSES_TABLE.Combatente;
    const isMundano = chosenClass.name === "Mundano";
    const patentName = isMundano ? "Mundano" : "Recruta";
    const patentData = PATENTS_LIMITS[patentName] || PATENTS_LIMITS["Recruta"];

    const defaultAttrs = {
      str: 1,
      dex: 1,
      int: 1,
      con: 1,
      pre: 1
    };

    const vitals = calcVitals(chosenClass, nex, defaultAttrs.con, defaultAttrs.pre, []);
    const peTurnVal = vitals.peTurn;
    const ritualsDcVal = calcRitualsDc(peTurnVal, defaultAttrs.pre, 0);
    const maxLoadVal = calcMaxLoad(defaultAttrs.str, false);
    const defenses = calcDefenses(defaultAttrs.dex, 0, 0, 0, 0);

    const clonedSkills = SKILLS_DEFINITIONS.map(s => ({
      name: s.name,
      attribute: s.attribute,
      trainingDegree: "0",
      bonus: 0,
      otherBonus: 0,
      onlyTrained: Boolean(s.onlyTrained),
      loadPenalty: Boolean(s.loadPenalty),
      description: s.description
    }));

    if (chosenClass.name === "Ocultista") {
      const ocIdx = clonedSkills.findIndex(s => s.name === "Ocultismo");
      if (ocIdx !== -1) {
        clonedSkills[ocIdx].trainingDegree = "5";
        clonedSkills[ocIdx].bonus = 5;
      }
      const vonIdx = clonedSkills.findIndex(s => s.name === "Vontade");
      if (vonIdx !== -1) {
        clonedSkills[vonIdx].trainingDegree = "5";
        clonedSkills[vonIdx].bonus = 5;
      }
    }

    const initialPowers = (chosenClass.abilities || []).map(ab => ({
      id: generateUUID(),
      name: ab.name,
      description: ab.description || "",
      hasAutomation: Boolean(ab.hasAutomation),
      automationId: ab.automationId || "",
      isAutomationOn: Boolean(ab.isAutomationOn)
    }));

    return {
      attacks: [],
      attributes: { ...defaultAttrs },
      backgroundName: "",
      block: defenses.block,
      bonusDefense: 0,
      campaignDocId: "",
      canAnyoneEdit: false,
      canDMEdit: true,
      className: chosenClass.name,
      creditsLimit: patentData.credits,
      currentItemsLimit: { I: 0, II: 0, III: 0, IV: 0 },
      currentLoad: 0,
      currentPd: vitals.maxPd,
      currentPe: vitals.maxPe,
      currentProtection: "",
      currentPv: vitals.maxPv,
      currentSan: vitals.maxSan,
      deathMarks: [false, false, false],
      deathMode: false,
      description: {
        anotation: "",
        physical: "",
        personal: "",
        history: "",
        goal: ""
      },
      didDiceRoll: "",
      evade: defenses.evade,
      id: generateUUID(),
      imunidades: [],
      initiativeValue: 0,
      inventory: [],
      isNexLevelOn: false,
      isPdOn: false,
      isSobrevivendoAoHorror: false,
      itemsLimit: {
        I: patentData.itemsLimit.I,
        II: patentData.itemsLimit.II,
        III: patentData.itemsLimit.III,
        IV: patentData.itemsLimit.IV
      },
      lastDiceResult: [],
      madnessMarks: [false, false, false],
      madnessMode: false,
      maxLoad: maxLoadVal,
      maxPd: vitals.maxPd,
      maxPe: vitals.maxPe,
      maxPv: vitals.maxPv,
      maxSan: vitals.maxSan,
      movement: 9,
      name: name,
      nex: nex,
      nexString: "0%",
      patent: patentName,
      pdMarks: [false, false, false],
      pdMode: false,
      peTurn: peTurnVal,
      player: "",
      powers: initialPowers,
      prestigePoints: patentData.prestige,
      private: false,
      proficiencies: chosenClass.proficiencies || "",
      protectionDefense: 0,
      resistances: "",
      resistencias: {},
      resultDiceBorderColor: "#450808",
      resultDiceColor: "#fff",
      rituals: [],
      ritualsDc: ritualsDcVal,
      sheetPictureCrazyFullPathL: "",
      sheetPictureCrazyURL: "",
      sheetPictureDisturbedFullPathL: "",
      sheetPictureDisturbedURL: "",
      sheetPictureDyingFullPathL: "",
      sheetPictureDyingURL: "",
      sheetPictureFullPath: "",
      sheetPictureHurtFullPathL: "",
      sheetPictureHurtURL: "",
      sheetPictureURL: "",
      skills: clonedSkills,
      skinDice: {
        label: "Sangue",
        img: "/img/skins/sangue-skin-dice-icon.webp",
        color: "#7b000f",
        isSolid: true
      },
      statsClass: chosenClass.name,
      timestamp: new Date().toISOString(),
      uid: "",
      vulnerabilidades: []
    };
  }

  /**
   * Converte um JSON exportado do C.R.I.S (ou resposta Firestore REST) para o formato do VTT.
   * @param {string|object} rawInput
   * @returns {object} Ficha completa normalizada para o lobby e tabletop
   */
  function importFromCrisJson(rawInput) {
    let parsed = rawInput;
    if (typeof rawInput === "string") {
      parsed = JSON.parse(rawInput.trim());
    }
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Dados da ficha inválidos.");
    }

    // Se vier embrulhado em formato Firestore REST ({ fields: { ... } })
    const unwrapFs = (val) => {
      if (!val || typeof val !== "object") return val;
      if ("nullValue" in val) return null;
      if ("booleanValue" in val) return Boolean(val.booleanValue);
      if ("integerValue" in val) return parseInt(val.integerValue, 10);
      if ("doubleValue" in val) return Number(val.doubleValue);
      if ("stringValue" in val) return String(val.stringValue);
      if ("timestampValue" in val) return String(val.timestampValue);
      if ("arrayValue" in val) return (val.arrayValue?.values || []).map(unwrapFs);
      if ("mapValue" in val) {
        const out = {};
        for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
          out[k] = unwrapFs(v);
        }
        return out;
      }
      return val;
    };

    if (parsed.fields && typeof parsed.fields === "object" && !parsed.attributes && !parsed.skills) {
      const docName = typeof parsed.name === "string" ? parsed.name : "";
      parsed = unwrapFs({ mapValue: { fields: parsed.fields } });
      if (docName && !parsed.crisOriginalId) {
        parsed.crisOriginalId = docName.split("/").pop();
      }
    }

    const rawName = String(parsed.name || parsed.nome || "Agente Importado").trim() || "Agente Importado";
    const rawClass = String(parsed.className || parsed.statsClass || parsed.class || "Combatente").trim();
    const chosenClassKey = CLASSES_TABLE[rawClass] ? rawClass : (
      Object.keys(CLASSES_TABLE).find(k => k.toLowerCase() === rawClass.toLowerCase()) || "Combatente"
    );
    const rawNex = parsed.nex !== undefined ? String(parsed.nex) : (parsed.nexString || "5%");
    const normNex = rawNex.includes("%") ? rawNex : `${rawNex}%`;

    const base = createEmptyCrisCharacter(rawName, chosenClassKey, normNex);
    const charObj = Object.assign({}, base, parsed);

    const localId = "agent_" + Math.random().toString(36).substring(2, 9);
    charObj.crisOriginalId = parsed.crisOriginalId || parsed.id || "";
    charObj.id = localId;
    charObj.name = rawName;
    charObj.className = chosenClassKey;
    charObj.class = chosenClassKey;
    charObj.statsClass = chosenClassKey;
    charObj.nex = normNex;
    charObj.origin = parsed.backgroundName || parsed.origin || "";
    charObj.backgroundName = charObj.origin;
    charObj.track = parsed.track || parsed.trackName || parsed.subClass || "";
    charObj.trackName = charObj.track;
    charObj.category = "player";
    charObj.campaignId = null;

    // Sistema de Regras (Ordem 1.3 vs Sobrevivendo ao Horror)
    const isSaH = Boolean(parsed.isPdOn || parsed.isSobrevivendoAoHorror || chosenClassKey === "Sobrevivente");
    charObj.ruleSystem = parsed.ruleSystem || (isSaH ? "sobrevivendo_ao_horror" : "comum");
    charObj.isPdOn = Boolean(parsed.isPdOn);
    charObj.isSobrevivendoAoHorror = Boolean(parsed.isSobrevivendoAoHorror || isSaH);

    // Atributos (suporta str/dex/int/con/pre e FOR/AGI/INT/VIG/PRE)
    const srcAttr = parsed.attributes || parsed.atributos || {};
    const strVal = Number(srcAttr.str ?? srcAttr.FOR ?? srcAttr.forca ?? 1) || 0;
    const dexVal = Number(srcAttr.dex ?? srcAttr.AGI ?? srcAttr.agilidade ?? 1) || 0;
    const intVal = Number(srcAttr.int ?? srcAttr.INT ?? srcAttr.intelecto ?? 1) || 0;
    const preVal = Number(srcAttr.pre ?? srcAttr.PRE ?? srcAttr.presenca ?? 1) || 0;
    const conVal = Number(srcAttr.con ?? srcAttr.VIG ?? srcAttr.vigor ?? 1) || 0;
    charObj.attributes = { str: strVal, dex: dexVal, int: intVal, pre: preVal, con: conVal };
    charObj.attributesMap = { AGI: dexVal, FOR: strVal, INT: intVal, PRE: preVal, VIG: conVal };

    // Vitais + Aliases usados pelos cards do Lobby/Tabletop
    const numOr = (val, fallback) => (val !== undefined && val !== null && !Number.isNaN(Number(val))) ? Number(val) : fallback;
    charObj.maxPv = numOr(parsed.maxPv ?? parsed.max_hp, base.maxPv);
    charObj.currentPv = numOr(parsed.currentPv ?? parsed.hp, charObj.maxPv);
    charObj.hp = charObj.currentPv;
    charObj.max_hp = charObj.maxPv;

    charObj.maxSan = numOr(parsed.maxSan ?? parsed.max_san, base.maxSan);
    charObj.currentSan = numOr(parsed.currentSan ?? parsed.san, charObj.maxSan);
    charObj.san = charObj.currentSan;
    charObj.max_san = charObj.maxSan;

    charObj.maxPe = numOr(parsed.maxPe ?? parsed.max_pe, base.maxPe);
    charObj.currentPe = numOr(parsed.currentPe ?? parsed.pe, charObj.maxPe);
    charObj.pe = charObj.currentPe;
    charObj.max_pe = charObj.maxPe;

    charObj.maxPd = numOr(parsed.maxPd, base.maxPd);
    charObj.currentPd = numOr(parsed.currentPd, charObj.maxPd);
    charObj.peTurn = numOr(parsed.peTurn ?? parsed.pe_per_turn, base.peTurn);

    // Defesas & Carga
    const evadeVal = numOr(parsed.evade ?? parsed.passiveDefense ?? parsed.defense, base.evade);
    charObj.evade = evadeVal;
    charObj.passiveDefense = evadeVal;
    charObj.defense = evadeVal;
    charObj.block = numOr(parsed.block, base.block);
    charObj.movement = numOr(parsed.movement, 9);
    charObj.speed = parsed.speed || `${charObj.movement} m / ${Math.max(1, Math.round(charObj.movement / 1.5))} q`;
    charObj.maxLoad = numOr(parsed.maxLoad, calcMaxLoad(strVal, false));

    // Retratos
    const fallbackThumb = "assets/thumbnails/arthur_cervero.webp";
    const mainPic = parsed.sheetPictureURL || parsed.image || fallbackThumb;
    charObj.sheetPictureURL = mainPic;
    charObj.image = mainPic;
    charObj.sheetPictureHurtURL = parsed.sheetPictureHurtURL || mainPic;
    charObj.sheetPictureDyingURL = parsed.sheetPictureDyingURL || mainPic;
    charObj.sheetPictureDisturbedURL = parsed.sheetPictureDisturbedURL || mainPic;
    charObj.sheetPictureCrazyURL = parsed.sheetPictureCrazyURL || mainPic;

    // Perícias canônicas (mescla mantendo todas as 28)
    const rawSkillsList = Array.isArray(parsed.skills)
      ? parsed.skills
      : (parsed.skills && typeof parsed.skills === "object"
        ? Object.entries(parsed.skills).map(([k, v]) => Object.assign({ name: k }, v || {}))
        : []);
    const skillLookup = {};
    rawSkillsList.forEach(sk => {
      if (sk && sk.name) skillLookup[sk.name.toLowerCase().trim()] = sk;
    });

    charObj.skills = SKILLS_DEFINITIONS.map(canon => {
      const found = skillLookup[canon.name.toLowerCase()];
      const rawDeg = found ? String(found.trainingDegree ?? found.bonus ?? "0") : "0";
      const degNum = parseInt(rawDeg, 10) || 0;
      const normalizedDeg = degNum >= 15 ? "15" : (degNum >= 10 ? "10" : (degNum >= 5 ? "5" : "0"));
      const bonusVal = found ? numOr(found.bonus, degNum) : 0;
      return {
        name: canon.name,
        attribute: canon.attribute,
        trainingDegree: normalizedDeg,
        bonus: bonusVal,
        otherBonus: found ? numOr(found.otherBonus, 0) : 0,
        onlyTrained: Boolean(canon.onlyTrained),
        loadPenalty: Boolean(canon.loadPenalty),
        armorPenalty: Boolean(canon.loadPenalty),
        description: canon.description
      };
    });

    // Listas
    charObj.attacks = Array.isArray(parsed.attacks) ? parsed.attacks : [];
    charObj.powers = Array.isArray(parsed.powers) ? parsed.powers : [];
    charObj.abilities = charObj.powers;
    charObj.rituals = Array.isArray(parsed.rituals) ? parsed.rituals : [];

    // Normaliza inventário do C.R.I.S (preserva mods[] e converte para modifications[]/curses[])
    const normSlug = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const hasFavPower = charObj.powers.some(p => {
      const n = String(p?.name || "").toLowerCase();
      return n.includes("a favorita") || n.includes("técnica secreta") || n.includes("tecnica secreta");
    });

    charObj.inventory = (Array.isArray(parsed.inventory) ? parsed.inventory : []).map(rawItem => {
      if (!rawItem || typeof rawItem !== "object") return rawItem;
      const item = { ...rawItem };

      // Mapeia itemType/tag do C.R.I.S para os tipos oficiais do VTT
      const rawIType = String(item.itemType || "").toLowerCase();
      const rawTag = String(item.tag || "").toLowerCase();
      if (rawIType === "weapon" || item.type === "Corpo a Corpo" || item.type === "Arma de Disparo") {
        if (!item.weaponType) item.weaponType = item.type === "Arma de Disparo" ? "Arma de Disparo" : "Corpo a Corpo";
        item.type = "Arma";
      } else if (rawIType === "protection") {
        item.type = "Proteção";
        if (item.defenseBonus === undefined && item.defense !== undefined) {
          item.defenseBonus = Number(item.defense) || 0;
        }
      } else if (rawIType === "curseditem") {
        item.type = "Item Amaldiçoado";
        item.isCursedSpecial = true;
      } else if (rawTag.includes("acess")) {
        item.type = "Acessório";
      } else if (String(item.name || "").toLowerCase().includes("mochila")) {
        item.type = "Mochila";
      } else if (!item.type || rawIType === "misc") {
        item.type = "Equipamento Geral";
      }

      if (Array.isArray(item.mods) && item.mods.length > 0) {
        const modIds = Array.isArray(item.modifications) ? [...item.modifications] : [];
        const modNames = Array.isArray(item.modificationNames) ? [...item.modificationNames] : [];
        const curseIds = Array.isArray(item.curses) ? [...item.curses] : [];
        const curseNames = Array.isArray(item.curseNames) ? [...item.curseNames] : [];

        for (const m of item.mods) {
          const mName = typeof m === "string" ? m : (m?.name || "");
          if (!mName) continue;
          const mId = normSlug(mName);
          if (m && typeof m === "object" && m.modType === "curse") {
            if (!curseIds.includes(mId)) curseIds.push(mId);
            if (!curseNames.includes(mName)) curseNames.push(mName);
          } else {
            if (!modIds.includes(mId)) modIds.push(mId);
            if (!modNames.includes(mName)) modNames.push(mName);
          }
        }
        item.modifications = modIds;
        item.modificationNames = modNames;
        item.curses = curseIds;
        item.curseNames = curseNames;
      }

      if (hasFavPower && (item.itemType === "weapon" || item.type === "Corpo a Corpo" || item.type === "Arma") && !charObj.favoriteWeaponName) {
        if ((item.mods && item.mods.length > 0) || item.isFavorite) {
          item.isFavorite = true;
          charObj.favoriteWeaponName = item.baseName || item.name;
        }
      }
      return item;
    });

    // Descrição / Biografia
    const rawDesc = (parsed.description && typeof parsed.description === "object") ? parsed.description : {};
    charObj.description = {
      anotation: rawDesc.anotation || "",
      physical: rawDesc.physical || "",
      personal: rawDesc.personal || "",
      history: rawDesc.history || rawDesc.backstory || "",
      goal: rawDesc.goal || "",
      age: rawDesc.age || "",
      gender: rawDesc.gender || "",
      height: rawDesc.height || "",
      weight: rawDesc.weight || "",
      blood: rawDesc.blood || "",
      nightmare: rawDesc.nightmare || "",
      connections: rawDesc.connections || ""
    };

    charObj.importedFromCrisAt = new Date().toISOString();
    return charObj;
  }

  // =========================================================================
  // EXPORTAÇÃO PÚBLICA
  // =========================================================================
  return {
    NEX_INDEX,
    CLASSES_TABLE,
    SKILLS_DEFINITIONS,
    PATENTS_LIMITS,
    getPatentData,
    AUTOMATIONS,
    AUTOMATIONS_MAP,
    calcMaxLoad,
    calcVitals,
    calcDefenses,
    calcRitualsDc,
    evaluateCritical,
    rollAttribute,
    rollDamage,
    rollSkill,
    executeAttack,
    getActivePortraitURL,
    createEmptyCrisCharacter,
    importFromCrisJson
  };
});
