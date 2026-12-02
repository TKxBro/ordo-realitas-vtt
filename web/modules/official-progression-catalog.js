/**
 * ============================================================================
 * OFFICIAL PROGRESSION CATALOG — TRILHAS, PODERES DE CLASSE, GERAIS & PARANORMAIS
 * Ordem Paranormal RPG v1.3 & Sobrevivendo ao Horror v1.3
 *
 * - Complementa CrisEngine.CLASSES_TABLE (que já traz as 15 Trilhas e 50 Poderes do Livro 1.3)
 * - 9 Novas Trilhas SaH + 3 Trilhas completas de Sobrevivente (Estágios 2 e 4 + Cicatrizado)
 * - 31 Novos Poderes de Classe SaH (11 Combatente, 11 Especialista, 9 Ocultista)
 * - 34 Poderes Gerais SaH
 * - Todos os 30 Poderes Paranormais (22 Livro Básico v1.3 + 8 SaH) com Afinidade!
 * ============================================================================
 */
(function (root) {
  'use strict';

  const OFFICIAL_PROGRESSION_CATALOG = {
    sahTrails: {
      Combatente: [
        {
          id: 'agente_secreto',
          name: 'Agente Secreto',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Operativo infiltrado sob identidades e credenciais oficiais de fachada.',
          abilities: [
            { nex: '10%', name: 'Carteirada', cost: 'Passiva', description: 'Treina Diplomacia ou Enganação (+2 se já treinado). Inicia cada missão com documentos especiais de fachada (0 espaço; concede acesso restrito, porte de arma e jurisdição).' },
            { nex: '40%', name: 'O Sorriso', cost: '2 PE', description: '+2 em Diplomacia e Enganação. Ao falhar em teste dessas perícias, pode gastar 2 PE para rolar novamente (aceitando o 2º resultado). 1/cena pode usar Diplomacia para acalmar a si mesmo.' },
            { nex: '65%', name: 'Método Investigativo', cost: '2 PE', description: 'Aumenta a urgência de cenas de investigação em +1 rodada. Quando o Mestre rola evento de investigação, pode gastar 2 PE (+2 PE cumulativo na cena) para transformar em "nenhum evento".' },
            { nex: '99%', name: 'Multifacetado', cost: '5 SAN', description: '1/cena gasta 5 SAN (recuperáveis apenas no fim da missão) para receber todas as habilidades até NEX 65% de uma trilha escolhida de Combatente ou Especialista até o fim da cena.' }
          ]
        },
        {
          id: 'cacador',
          name: 'Caçador',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Rastreador implacável especializado em estudar hábitos e emboscar criaturas do Outro Lado.',
          abilities: [
            { nex: '10%', name: 'Rastrear o Paranormal', cost: 'Passiva', description: 'Treina Sobrevivência (+2 se já treinado). Pode usar Sobrevivência no lugar de Ocultismo para identificar criaturas e no lugar de Investigação/Percepção para rastros e pistas paranormais.' },
            { nex: '40%', name: 'Estudar Fraquezas', cost: 'Interlúdio', description: 'Gasta 1 ação de interlúdio analisando pista ligada a um ser específico para descobrir 1 característica útil e receber +1 em testes de perícia contra ele por pista até o fim da missão.' },
            { nex: '65%', name: 'Atacar das Sombras', cost: 'Passiva', description: 'Ignora penalidade de –1d20 em Furtividade por deslocamento normal; com arma silenciosa, a penalidade após atacar cai para –1d20 (em vez de –3d20); inicia cenas de furtividade com –1 de visibilidade.' },
            { nex: '99%', name: 'Estudar a Presa', cost: 'Passiva', description: 'Ao usar Estudar Fraquezas em criatura ou cultista, define seu tipo como "presa": recebe +1d20 em testes de perícia, +1 margem de ameaça, +1 multiplicador de crítico e RD 5 contra esse tipo.' }
          ]
        },
        {
          id: 'monstruoso',
          name: 'Monstruoso',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Combatente cujo corpo passa por simbiose gradual e irreversível com um Elemento Paranormal.',
          abilities: [
            { nex: '10%', name: 'Ser Amaldiçoado', cost: 'Ritual Diário', description: 'Treina Ocultismo (+2 se já treinado). Escolha um Elemento: recebe RD 5 elemental/física e benefício sensorial/combate (Sangue: faro e +VIG contra-ataque; Morte: imune a fadiga e +FOR PV; Conhecimento: visão no escuro e +INT Defesa; Energia: +AGI no bloqueio), com –1d20 em 2 perícias opostas.' },
            { nex: '40%', name: 'Ser Macabro', cost: 'Variável', description: 'A RD elemental sobe para 10 (penalidade passa a –2d20). Pode calcular PE usando o atributo do elemento no lugar de PRE e recebe habilidade ativa elemental (cura 1d8/PE, +1d20 Intimidação, +1 INT ou +1d6 Energia/PE).' },
            { nex: '65%', name: 'Ser Assustador', cost: '1 PE / Passiva', description: 'A RD elemental sobe para 15 (–1 PRE permanente). Recebe evolução anatômica elemental (Sangue: mordida 1d8 + 50% ignorar crítico; Morte: Vigor DT 15 levanta de morrendo e recupera 2 PE em críticos/abates; Conhecimento: dados extras de INT; Energia: drena eletricidade para recuperar PE).' },
            { nex: '99%', name: 'Ser Aterrorizante', cost: 'Passiva', description: 'Conta como criatura paranormal, RD elemental sobe para 20 e desbloqueia forma ápice elemental (Forma Monstruosa, Fim Inevitável, ritual de 4º círculo de Conhecimento ou Deflagração de Energia + voo).' }
          ]
        }
      ],
      Especialista: [
        {
          id: 'bibliotecario',
          name: 'Bibliotecário',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Erudito capaz de transformar acervos, diários e registros ocultos em vantagem tática imediata.',
          abilities: [
            { nex: '10%', name: 'Conhecimento Prático', cost: '2 PE', description: 'Ao fazer um teste de perícia (exceto Luta ou Pontaria), pode gastar 2 PE para usar Intelecto como atributo-base do teste (–1 PE se possuir Conhecimento Aplicado).' },
            { nex: '40%', name: 'Leitor Contumaz', cost: '2 PE / Interlúdio', description: 'Os dados de bônus da ação de interlúdio Ler aumentam para 1d8 e podem ser usados em qualquer perícia; pode gastar 2 PE ao ativar para rolar 2d8.' },
            { nex: '65%', name: 'Rato de Biblioteca', cost: 'Passiva', description: '1/cena em ambiente com livros/arquivos, pode gastar alguns minutos (ou 1 rodada em investigação) para receber os benefícios da ação de interlúdio Ler ou Revisar Caso.' },
            { nex: '99%', name: 'A Força do Saber', cost: 'Passiva', description: 'Aumenta Intelecto em +1, soma seu Intelecto ao total de PE máximos e muda permanentemente o atributo-base de 1 perícia escolhida para Intelecto.' }
          ]
        },
        {
          id: 'perseverante',
          name: 'Perseverante',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Sobrevivente obstinado que recusa a derrota em fugas desesperadas e momentos letais.',
          abilities: [
            { nex: '10%', name: 'Soluções Improvisadas', cost: '2 PE', description: '1/teste pode gastar 2 PE para rolar novamente 1 dado de um teste recém-realizado, mantendo o melhor resultado.' },
            { nex: '40%', name: 'Fuga Obstinada', cost: 'Passiva', description: 'Recebe +1d20 em testes de perícia para fugir e, como presa em cenas de perseguição, suporta até 4 falhas antes de ser capturado.' },
            { nex: '65%', name: 'Determinação Inquestionável', cost: '5 PE', description: '1/cena pode gastar uma ação padrão e 5 PE para remover de si uma condição de medo, mental ou de paralisia.' },
            { nex: '99%', name: 'Só Mais um Passo...', cost: '5 PE', description: '1/rodada quando sofrer dano que o reduziria a 0 PV (exceto dano massivo), pode gastar 5 PE para permanecer de pé com 1 PV.' }
          ]
        },
        {
          id: 'muambeiro',
          name: 'Muambeiro',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Artífice de campo capaz de improvisar munições, equipamentos e artefatos paranormais.',
          abilities: [
            { nex: '10%', name: 'Mascate', cost: 'Passiva', description: 'Treina Profissão (armeiro, engenheiro ou químico), recebe +5 espaços de carga e reduz em –10 (em vez de –5) a DT para fabricar itens improvisados em campo.' },
            { nex: '40%', name: 'Fabricação Própria', cost: 'Interlúdio', description: 'Reduz pela metade o tempo de fabricação mundana (1 ação de manutenção produz 2 munições/explosivos/consumíveis ou 1 arma/proteção/item geral).' },
            { nex: '65%', name: 'Laboratório de Campo', cost: 'Interlúdio', description: 'Treina Profissão (+5 se já treinado) e passa a poder fabricar e consertar itens paranormais em campo.' },
            { nex: '99%', name: 'Achado Conveniente', cost: '5 PE', description: 'Pode gastar uma ação completa e 5 PE para retirar da mochila qualquer item não-paranormal de até Categoria III até o fim da cena.' }
          ]
        }
      ],
      Ocultista: [
        {
          id: 'exorcista',
          name: 'Exorcista',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Canalizador de fé e liturgia esotérica contra manifestações mentais e possessões.',
          abilities: [
            { nex: '10%', name: 'Revelação do Mal', cost: 'Passiva', description: 'Treina Religião (+2 se já treinado). Pode usar Religião no lugar de Investigação/Percepção para pistas e seres paranormais, e no lugar de Ocultismo.' },
            { nex: '40%', name: 'Poder da Fé', cost: '2 PE', description: 'Torna-se veterano em Religião (+1d20 se já veterano). Ao falhar em um teste de resistência, pode gastar 2 PE para refazer o teste usando Religião.' },
            { nex: '65%', name: 'Parareligiosidade', cost: '2 PE', description: 'Ao conjurar um ritual (exceto de Medo), pode gastar +2 PE para aplicar o efeito de 1 Catalisador Ritualístico à sua escolha (Ampliador, Perturbador, Potencializador ou Prolongador) sem consumir item.' },
            { nex: '99%', name: 'Chagas da Resistência', cost: '10 PV', description: 'Sempre que sua Sanidade for reduzida a 0, você pode sacrificar 10 PV para permanecer com 1 de Sanidade.' }
          ]
        },
        {
          id: 'possuido',
          name: 'Possuído',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Receptáculo vivo que divide o próprio corpo com uma presença faminta do Outro Lado.',
          abilities: [
            { nex: '10%', name: 'Poder Não Desejado', cost: 'Pontos de Possessão', description: 'Sempre que recebe poder de Ocultista, escolhe Transcender. Recebe Pontos de Possessão (PP = 3 + 2 por Transcender; limite PRE/turno); 1 PP recupera 10 PV ou 2 PE.' },
            { nex: '40%', name: 'As Sombras Dentro de Mim', cost: '2 PE', description: 'Dormir recupera 2 PP. Pode gastar 2 PE para receber +1d20 em Acrobacia, Atletismo e Furtividade por 1 rodada e reduzir em –1 qualquer ganho de visibilidade.' },
            { nex: '65%', name: 'Ele Me Ensina', cost: 'Passiva', description: 'Escolhe entre Transcender ou aprender a habilidade de NEX 10% de outra trilha de Ocultista cujos pré-requisitos cumpra.' },
            { nex: '99%', name: 'Tornamo-nos Um', cost: '6 PE', description: 'Recebe dádiva suprema da sua Afinidade Elemental por 6 PE (Sangue: cura 50 PV e +35 FOR/VIG; Morte: turno extra na iniciativa; Conhecimento: adquire qualquer poder na cena; Energia: teletransporte alcance médio).' }
          ]
        },
        {
          id: 'parapsicologo',
          name: 'Parapsicólogo',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Especialista clínico nos traumas psíquicos provocados pelo contato com o Outro Lado.',
          abilities: [
            { nex: '10%', name: 'Terapia', cost: '2 PE', description: 'Pré-requisito: treinado em Profissão (psicólogo). Usa Profissão (psicólogo) como Diplomacia e, 1/rodada quando você ou aliado em alcance curto falha contra dano mental, gasta 2 PE para substituir o teste por Profissão (psicólogo).' },
            { nex: '40%', name: 'Palavras-chave', cost: '1+ PE', description: 'Ao passar em um teste para acalmar, pode gastar até seu limite de PE por turno para recuperar 1 SAN (ou 1 PD) adicional por PE gasto.' },
            { nex: '65%', name: 'Reprogramação Mental', cost: '5 PE / Interlúdio', description: 'No interlúdio, gasta 5 PE com um aliado voluntário para conceder a ele 1 Poder Geral, Poder da classe dele ou habilidade de trilha 10% até o próximo interlúdio.' },
            { nex: '99%', name: 'A Sanidade Está Lá Fora', cost: '5 PE', description: 'Pode gastar uma ação de movimento e 5 PE para remover todas as condições mentais e de medo de si mesmo ou de uma pessoa adjacente.' }
          ]
        }
      ],
      Sobrevivente: [
        {
          id: 'durao',
          name: 'Durão',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Pessoa calejada que suporta castigo físico extremo para proteger o grupo.',
          abilities: [
            { nex: 'Estágio 2', name: 'Durão', cost: 'Passiva', description: 'Você recebe +4 Pontos de Vida imediatos e +2 PV adicionais ao alcançar o Estágio 3.' },
            { nex: 'Estágio 4', name: 'Pancada Forte', cost: '1 PE', description: 'Ao fazer um ataque, pode gastar 1 PE para receber +1d20 no teste de ataque (se recrutado como Combatente, reduz em –1 PE o custo de Ataque Especial).' }
          ]
        },
        {
          id: 'esperto',
          name: 'Esperto',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Mente rápida e observadora que encontra saídas onde ninguém mais vê.',
          abilities: [
            { nex: 'Estágio 2', name: 'Esperto', cost: 'Passiva', description: 'Você se torna treinado em +1 perícia à sua escolha.' },
            { nex: 'Estágio 4', name: 'Entendido', cost: '1 PE', description: 'Escolha 2 perícias treinadas (exceto Luta e Pontaria): pode gastar 1 PE para somar +1d4 no teste (se recrutado como Especialista, reduz em –1 PE o custo de Perito).' }
          ]
        },
        {
          id: 'esoterico',
          name: 'Esotérico',
          sourceBook: 'sobrevivendo_ao_horror',
          shortDescription: 'Sensitivo que pressente ecos da Membrana e canaliza seu primeiro ritual.',
          abilities: [
            { nex: 'Estágio 2', name: 'Esotérico', cost: '1 PE', description: 'Pode gastar uma ação padrão e 1 PE para sentir manifestações e energias paranormais em alcance curto.' },
            { nex: 'Estágio 4', name: 'Iniciado', cost: 'Passiva', description: 'Você aprende e pode conjurar 1 ritual de 1º círculo à sua escolha (soma-se aos rituais iniciais caso recrutado como Ocultista).' }
          ]
        }
      ]
    },

    sahClassPowers: {
      Combatente: [
        { id: 'apego_angustiado', name: 'Apego Angustiado', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Você não fica inconsciente por estar morrendo, mas perde 2 pontos de Sanidade ao fim de cada rodada em que permanecer consciente e morrendo.' },
        { id: 'caminho_para_forca', name: 'Caminho para Forca', cost: '1 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Gasta 1 PE na ação sacrifício (perseguição) para conceder +2d20 totais aos aliados, ou 1 PE em chamar atenção (furtividade) para reduzir em –2 a visibilidade dos aliados.' },
        { id: 'ciente_das_cicatrizes', name: 'Ciente das Cicatrizes', cost: 'Passiva', prereq: 'Treinado em Luta ou Pontaria', sourceBook: 'sobrevivendo_ao_horror', description: 'Pode usar Luta ou Pontaria para procurar pistas envolvendo armas ou ferimentos.' },
        { id: 'correria_desesperada', name: 'Correria Desesperada', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Recebe +3m em seu deslocamento e +1d20 em testes de perícia para fugir em perseguições.' },
        { id: 'engolir_o_choro', name: 'Engolir o Choro', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Ignora penalidades de condições em testes de perícia para fugir e em testes de Furtividade.' },
        { id: 'instinto_de_fuga', name: 'Instinto de Fuga', cost: 'Passiva', prereq: 'Treinado em Intuição', sourceBook: 'sobrevivendo_ao_horror', description: 'Quando uma cena de perseguição se inicia, você recebe +2 em todos os testes de perícia durante essa cena.' },
        { id: 'mochileiro', name: 'Mochileiro', cost: 'Passiva', prereq: 'Vig 2', sourceBook: 'sobrevivendo_ao_horror', description: 'Aumenta sua capacidade de carga em +5 espaços e permite vestir +1 item adicional.' },
        { id: 'paranoia_defensiva', name: 'Paranoia Defensiva', cost: '3 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: '1/cena gasta 1 rodada e 3 PE: você e cada aliado escolhem receber +5 na Defesa contra o próximo ataque ou +5 em um único teste de perícia até o fim da cena.' },
        { id: 'sacrificar_os_joelhos', name: 'Sacrificar os Joelhos', cost: '2 PE', prereq: 'Treinado em Atletismo', sourceBook: 'sobrevivendo_ao_horror', description: '1/cena de perseguição, ao usar esforço extra, pode gastar 2 PE para passar automaticamente no teste.' },
        { id: 'sem_tempo_irmao', name: 'Sem Tempo, Irmão', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: '1/cena de investigação passa automaticamente em facilitar investigação, mas rola uma vez extra na tabela de eventos de investigação.' },
        { id: 'valentao', name: 'Valentão', cost: '1 PE / Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Usa Força no lugar de Presença em Intimidação e, 1/cena, pode gastar 1 PE para assustar como ação livre.' }
      ],
      Especialista: [
        { id: 'acolher_o_terror', name: 'Acolher o Terror', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Pode usar a opção Se Entregar para o Medo +1 vez adicional por sessão.' },
        { id: 'contatos_oportunos', name: 'Contatos Oportunos', cost: 'Interlúdio', prereq: 'Treinado em Crime', sourceBook: 'sobrevivendo_ao_horror', description: 'Gasta 1 ação de interlúdio para acionar 1 Aliado local à sua escolha até o fim da missão.' },
        { id: 'disfarce_sutil', name: 'Disfarce Sutil', cost: '1 PE', prereq: 'Pre 2, treinado em Enganação', sourceBook: 'sobrevivendo_ao_horror', description: 'Gasta 1 PE para se disfarçar como ação completa sem kit de disfarces (+5 se usar kit).' },
        { id: 'esconderijo_desesperado', name: 'Esconderijo Desesperado', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Ignora –1d20 em Furtividade por deslocamento normal; em cenas de furtividade, esconder-se reduz sua visibilidade em –2 (em vez de –1).' },
        { id: 'especialista_diletante', name: 'Especialista Diletante', cost: 'Passiva', prereq: 'NEX 30%', sourceBook: 'sobrevivendo_ao_horror', description: 'Aprende 1 poder de outra classe (que não pertença a trilha nem seja paranormal, cumprindo pré-requisitos).' },
        { id: 'flashback', name: 'Flashback', cost: 'Passiva', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Você recebe o poder de uma segunda Origem à sua escolha.' },
        { id: 'leitura_fria', name: 'Leitura Fria', cost: 'Interlúdio', prereq: 'Treinado em Intuição', sourceBook: 'sobrevivendo_ao_horror', description: '1/interlúdio faz 3 perguntas pessoais sobre um NPC observado; recebe 2 PE temporários para cada resposta desconhecida.' },
        { id: 'maos_firmes', name: 'Mãos Firmes', cost: '2 PE', prereq: 'Treinado em Furtividade', sourceBook: 'sobrevivendo_ao_horror', description: 'Pode gastar 2 PE para receber +1d20 em Furtividade ao esconder objetos ou realizar ações discretas.' },
        { id: 'plano_de_fuga', name: 'Plano de Fuga', cost: '2 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Usa Intelecto no lugar de Força para criar obstáculos em perseguição e, 1/cena, pode gastar 2 PE para passar automaticamente.' },
        { id: 'remoer_memorias', name: 'Remoer Memórias', cost: '2 PE', prereq: 'Int 1', sourceBook: 'sobrevivendo_ao_horror', description: '1/cena pode gastar 2 PE para substituir um teste de perícia baseada em INT ou PRE por um teste puro de Intelecto (DT 15).' },
        { id: 'resistir_a_pressao', name: 'Resistir à Pressão', cost: '5 PE', prereq: 'Treinado em Investigação', sourceBook: 'sobrevivendo_ao_horror', description: '1/cena de investigação gasta 5 PE para adicionar +1 rodada de urgência, na qual todos os investigadores recebem +2 em testes de perícia.' }
      ],
      Ocultista: [
        { id: 'deixe_os_sussurros_guiarem', name: 'Deixe os Sussurros Guiarem', cost: '2 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: '1/cena gasta 1 rodada e 2 PE para receber +2 em testes de investigação até o fim da cena, mas perde 1 SAN a cada falha.' },
        { id: 'dominio_esoterico', name: 'Domínio Esotérico', cost: 'Passiva', prereq: 'Int 3', sourceBook: 'sobrevivendo_ao_horror', description: 'Você pode combinar os efeitos de até 2 Catalisadores Ritualísticos diferentes na mesma conjuração.' },
        { id: 'estalos_macabros', name: 'Estalos Macabros', cost: '1 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Gasta 1 PE para usar Ocultismo em ações de distração (furtividade) ou fintar (combate), com +5 contra pessoas e animais.' },
        { id: 'minha_dor_me_impulsiona', name: 'Minha Dor me Impulsiona', cost: '1 PE', prereq: 'Vig 2', sourceBook: 'sobrevivendo_ao_horror', description: 'Se estiver com pelo menos 5 PV perdidos, pode gastar 1 PE para somar +1d6 em testes de Acrobacia, Atletismo ou Furtividade.' },
        { id: 'nos_olhos_do_monstro', name: 'Nos Olhos do Monstro', cost: '3 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Gasta 1 rodada e 3 PE encarando uma criatura paranormal para receber +5 em testes (exceto ataques) contra ela até o fim da cena.' },
        { id: 'olhar_sinistro', name: 'Olhar Sinistro', cost: 'Passiva', prereq: 'Pre 1', sourceBook: 'sobrevivendo_ao_horror', description: 'Você pode usar Presença no lugar de Intelecto para Ocultismo e pode usar Ocultismo para coagir.' },
        { id: 'sentido_premonitorio', name: 'Sentido Premonitório', cost: '3 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Em cenas fora de combate, gasta 3 PE (sustentado 1 PE/rodada) para pressentir 1 rodada à frente (urgência, eventos e ações de perseguidores).' },
        { id: 'sincronia_paranormal', name: 'Sincronia Paranormal', cost: '2 PE', prereq: 'Pre 2', sourceBook: 'sobrevivendo_ao_horror', description: 'Ação padrão + 2 PE (sustentado 1 PE/rodada): conecta aliados em alcance médio e distribui PRE dados de +1d20 para testes de INT/PRE a cada rodada.' },
        { id: 'tracado_conjuratorio', name: 'Traçado Conjuratório', cost: '1 PE', prereq: '—', sourceBook: 'sobrevivendo_ao_horror', description: 'Ação completa + 1 PE para desenhar símbolo de 1,5m na cena; permanecer sobre ele concede +2 em Ocultismo, +2 em resistências e +2 na DT de seus rituais.' }
      ]
    },

    generalPowers: [
      { id: 'acrobatico', name: 'Acrobático', prereq: 'Agi 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Acrobacia (+2 se já treinado); terreno difícil não reduz seu deslocamento nem impede investidas.' },
      { id: 'as_do_volante', name: 'Ás do Volante', prereq: 'Agi 2', cost: 'Reação', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Pilotagem (+2 se já treinado); 1/rodada pode testar Pilotagem para evitar dano ao veículo que estiver dirigindo.' },
      { id: 'atletico', name: 'Atlético', prereq: 'For 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Atletismo (+2 se já treinado) e recebe +3m em seu deslocamento.' },
      { id: 'atraente', name: 'Atraente', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Recebe +5 em Artes, Diplomacia, Enganação e Intimidação contra pessoas que possam se sentir atraídas por você.' },
      { id: 'dedos_ageis', name: 'Dedos Ágeis', prereq: 'Agi 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Crime (+2 se já treinado); pode arrombar como ação padrão, furtar como ação livre (1/rodada) e sabotar como ação completa.' },
      { id: 'detector_de_mentiras', name: 'Detector de Mentiras', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Intuição (+2 se já treinado); outros seres sofrem –10 em Enganação para mentir para você.' },
      { id: 'especialista_em_emergencias', name: 'Especialista em Emergências', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Medicina (+2 se já treinado); aplica cicatrizantes e medicamentos como ação de movimento e saca 1/rodada como ação livre.' },
      { id: 'estigmado', name: 'Estigmado', prereq: '—', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você pode converter dano mental causado por efeitos de medo em perda direta de Pontos de Vida (1:1).' },
      { id: 'foco_em_pericia', name: 'Foco em Perícia', prereq: 'Treinado na perícia', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Escolha uma perícia treinada (exceto Luta e Pontaria): você recebe +1d20 em todos os testes dessa perícia.' },
      { id: 'inventario_organizado', name: 'Inventário Organizado', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Soma seu Intelecto à capacidade de carga e itens de 0,5 espaço passam a ocupar 0,25 espaço.' },
      { id: 'informado', name: 'Informado', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Atualidades (+2 se já treinado) e pode usá-la no lugar de outras perícias para obter informações.' },
      { id: 'interrogador', name: 'Interrogador', prereq: 'For 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Intimidação (+2 se já treinado) e pode coagir como ação padrão (1/cena por alvo).' },
      { id: 'mentiroso_nato', name: 'Mentiroso Nato', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Enganação (+2 se já treinado) e reduz a penalidade por mentiras implausíveis para –1d20.' },
      { id: 'observador', name: 'Observador', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Investigação (+2 se já treinado) e soma seu Intelecto em testes de Intuição.' },
      { id: 'pai_de_pet', name: 'Pai de Pet', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Adestramento (+2 se já treinado) e possui um animal parceiro que concede +2 em duas perícias (exceto Luta/Pontaria).' },
      { id: 'palavras_de_devocao', name: 'Palavras de Devoção', prereq: 'Pre 2', cost: '3 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Religião (+2 se já treinado); 1/cena gasta ação completa e 3 PE para conceder RD mental 5 a até 2xPRE aliados na cena.' },
      { id: 'parceiro', name: 'Parceiro', prereq: 'Treinado em Diplomacia, NEX 30%', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você possui um Aliado permanente à sua escolha que o acompanha nas missões.' },
      { id: 'pensamento_tatico', name: 'Pensamento Tático', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Tática (+2 se já treinado); passar em analisar terreno concede +1 ação de movimento na 1ª rodada do próximo combate ali.' },
      { id: 'personalidade_esoterica', name: 'Personalidade Esotérica', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você recebe +3 PE máximos e torna-se treinado em Ocultismo (+2 se já treinado).' },
      { id: 'persuasivo', name: 'Persuasivo', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Diplomacia (+2 se já treinado) e reduz em 5 a penalidade por pedidos custosos ou perigosos.' },
      { id: 'pesquisador_cientifico', name: 'Pesquisador Científico', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Ciências (+2 se já treinado) e pode usá-la no lugar de Ocultismo ou Sobrevivência para identificar criaturas e animais.' },
      { id: 'proativo', name: 'Proativo', prereq: 'Agi 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Iniciativa (+2 se já treinado); obter 19 ou 20 natural em qualquer dado de Iniciativa concede +1 ação padrão no 1º turno.' },
      { id: 'provisoes_de_emergencia', name: 'Provisões de Emergência', prereq: '—', cost: 'Interlúdio', sourceBook: 'sobrevivendo_ao_horror', description: '1/missão pode gastar uma ação de interlúdio para recuperar um conjunto de equipamentos equivalente à sua patente.' },
      { id: 'racionalidade_inflexivel', name: 'Racionalidade Inflexível', prereq: 'Int 3', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você pode usar Intelecto no lugar de Presença como atributo-base de Vontade e para calcular seus PE máximos.' },
      { id: 'rato_de_computador', name: 'Rato de Computador', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Tecnologia (+2 se já treinado); hackear/localizar arquivos leva ação completa e, 1/investigação, busca pista em computador sem gastar rodada.' },
      { id: 'resposta_rapida', name: 'Resposta Rápida', prereq: 'Agi 2', cost: '2 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Reflexos (+2 se já treinado); pode gastar 2 PE para refazer teste falho de Percepção contra emboscada usando Reflexos.' },
      { id: 'talentoso', name: 'Talentoso', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Artes (+2 se já treinado); ao impressionar, o bônus aumenta em +1 para cada 5 pontos acima da DT.' },
      { id: 'teimosia_obstinada', name: 'Teimosia Obstinada', prereq: 'Pre 2', cost: '2 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Vontade (+2 se já treinado); pode gastar 2 PE para receber +5 em Vontade contra condições mentais ou mudança de atitude.' },
      { id: 'tenacidade', name: 'Tenacidade', prereq: 'Vig 2', cost: 'Ação Livre', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Fortitude (+2 se já treinado); se estiver morrendo porém consciente, pode testar Fortitude (DT 20 + 10/teste) como ação livre para estabilizar.' },
      { id: 'sentidos_agucados', name: 'Sentidos Aguçados', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Percepção (+2 se já treinado), não fica desprevenido contra inimigos que não possa ver e pode rolar novamente 1x a chance de falha por camuflagem.' },
      { id: 'sobrevivencialista', name: 'Sobrevivencialista', prereq: 'Int 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Sobrevivência (+2 se já treinado), recebe +2 contra clima severo e ignora terreno difícil natural.' },
      { id: 'sorrateiro', name: 'Sorrateiro', prereq: 'Agi 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Treina Furtividade (+2 se já treinado) e não sofre penalidade por mover-se ao deslocamento normal furtivamente.' },
      { id: 'vitalidade_reforcada', name: 'Vitalidade Reforçada', prereq: 'Vig 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você recebe +1 PV para cada 5% de NEX (ou nível) e +2 em testes de Fortitude.' },
      { id: 'vontade_inabalavel', name: 'Vontade Inabalável', prereq: 'Pre 2', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você recebe +1 PE para cada 10% de NEX (ou 2 níveis) e +2 em testes de Vontade.' }
    ],

    paranormalPowers: [
      // LIVRO BÁSICO v1.3 (22 Poderes)
      { id: 'aprender_ritual', name: 'Aprender Ritual', element: 'Varia', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Aprende e pode conjurar 1 ritual de 1º círculo (2º em NEX 45%, 3º em NEX 75%), contando como poder do elemento do ritual (limite de INT rituais por este poder).', affinityText: 'Pode aprender rituais do seu elemento sem precisar de componentes ritualísticos.' },
      { id: 'resistir_a_elemento', name: 'Resistir a <Elemento>', element: 'Varia', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Escolha Sangue, Morte, Conhecimento ou Energia: você recebe resistência 10 contra esse elemento.', affinityText: 'Aumenta a resistência ao elemento escolhido para 20.' },

      // CONHECIMENTO (Livro 1.3 + SaH)
      { id: 'expansao_de_conhecimento', name: 'Expansão de Conhecimento', element: 'Conhecimento', prereq: 'Conhecimento 1', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você aprende 1 poder de classe que não pertença à sua classe (cumprindo seus pré-requisitos).', affinityText: 'Você aprende um segundo poder de outra classe.' },
      { id: 'percepcao_paranormal', name: 'Percepção Paranormal', element: 'Conhecimento', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Em cenas de investigação, ao procurar pistas, você pode rolar novamente 1 dado com resultado menor que 10 (aceitando o 2º resultado).', affinityText: 'Pode rolar novamente até 2 dados com resultado menor que 10.' },
      { id: 'precognicao', name: 'Precognição', element: 'Conhecimento', prereq: 'Conhecimento 1', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você possui um sexto sentido que o avisa do perigo: recebe +2 na Defesa e +2 em testes de resistência.', affinityText: 'Você fica imune à condição desprevenido.' },
      { id: 'sensitivo', name: 'Sensitivo', element: 'Conhecimento', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você sente as emoções e intenções de outros seres, recebendo +5 em Diplomacia, Intimidação e Intuição.', affinityText: 'Quando faz um teste oposto usando uma dessas perícias, o oponente sofre –1d20.' },
      { id: 'visao_do_oculto', name: 'Visão do Oculto', element: 'Conhecimento', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você enxerga no escuro e recebe +5 em testes de Percepção.', affinityText: 'Você ignora camuflagem parcial e total.' },
      { id: 'absorver_conhecimento', name: 'Absorver Conhecimento', element: 'Conhecimento', prereq: '—', cost: '1 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Empunhando fonte escrita, gasta ação completa e 1 PE para obter resposta contida nela; no interlúdio Ler, aumenta o dado de bônus em +1 passo.', affinityText: 'Rituais de Conhecimento contra 1 pessoa (exceto você) que possa tocar custam –1 PE.' },
      { id: 'apatia_herege', name: 'Apatia Herege', element: 'Conhecimento', prereq: 'Conhecimento 1', cost: '2 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Ao fazer um teste contra condição de medo, pode gastar 2 PE para rolar novamente (aceitando a 2ª rolagem).', affinityText: 'Pode decidir usar após saber se falhou e escolhe o melhor resultado entre os dois.' },

      // ENERGIA (Livro 1.3 + SaH)
      { id: 'afortunado', name: 'Afortunado', element: 'Energia', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: '1/rolagem pode rolar novamente um resultado 1 em qualquer dado que não seja d20.', affinityText: 'Além disso, 1/teste pode rolar novamente um resultado 1 em d20.' },
      { id: 'campo_protetor', name: 'Campo Protetor', element: 'Energia', prereq: 'Energia 1', cost: '1 PE', sourceBook: 'ordem_1_3', description: 'Quando usa a reação esquiva, pode gastar 1 PE para receber +5 na Defesa.', affinityText: 'Também recebe +5 em Reflexos e, se passar em Reflexos para reduzir dano à metade, não sofre dano algum.' },
      { id: 'causalidade_fortuita', name: 'Causalidade Fortuita', element: 'Energia', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Em cenas de investigação, a DT para procurar pistas diminui em –5 para você até encontrar sua primeira pista na cena.', affinityText: 'A DT para procurar pistas é sempre –5 para você.' },
      { id: 'golpe_de_sorte', name: 'Golpe de Sorte', element: 'Energia', prereq: 'Energia 1', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Seus ataques recebem +1 na margem de ameaça.', affinityText: 'Seus ataques recebem +1 no multiplicador de crítico.' },
      { id: 'manipular_entropia', name: 'Manipular Entropia', element: 'Energia', prereq: 'Energia 1', cost: '2 PE', sourceBook: 'ordem_1_3', description: 'Quando outro ser em alcance curto faz um teste de perícia, você pode gastar 2 PE para fazê-lo rolar novamente 1 dos dados.', affinityText: 'Pode fazer o alvo rolar novamente qualquer quantidade de dados daquele teste.' },
      { id: 'conexao_empatica', name: 'Conexão Empática', element: 'Energia', prereq: 'Energia 1', cost: '2 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Gasta ação completa e 2 PE tocando objeto elétrico ligado para conversar com ele como ser senciente até o fim da cena.', affinityText: 'Recebe +5 em testes de perícias baseadas em INT ou PRE usando o item.' },
      { id: 'valer_se_do_caos', name: 'Valer-se do Caos', element: 'Energia', prereq: '—', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Ao fazer um teste, pode receber +1d20; porém, se falhar no teste ou tirar 5 ou menos nesse dado extra, perde 1d4 de Sanidade.', affinityText: 'Só perde Sanidade em falha ou se tirar 1 ou 2 no dado extra.' },

      // MORTE (Livro 1.3 + SaH)
      { id: 'encarar_a_morte', name: 'Encarar a Morte', element: 'Morte', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Durante cenas de ação, seu limite de gasto de PE por turno aumenta em +1 (não aumenta a DT de efeitos).', affinityText: 'O bônus no limite de PE por turno passa para +3 (+2 adicionais).' },
      { id: 'escapar_da_morte', name: 'Escapar da Morte', element: 'Morte', prereq: 'Morte 1', cost: 'Passiva', sourceBook: 'ordem_1_3', description: '1/cena, se um ataque ou efeito fosse reduzi-lo a 0 PV (exceto dano massivo), você fica com 1 PV.', affinityText: 'Evita completamente o dano (em caso de dano massivo, fica com 1 PV).' },
      { id: 'potencial_aprimorado', name: 'Potencial Aprimorado', element: 'Morte', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você recebe +1 Ponto de Esforço (PE) por nível de exposição (NEX).', affinityText: 'Você recebe +1 PE adicional por NEX (totalizando +2 PE por NEX).' },
      { id: 'potencial_reaproveitado', name: 'Potencial Reaproveitado', element: 'Morte', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: '1/rodada, quando passa em um teste de resistência, você ganha 2 PE temporários cumulativos até o fim da cena.', affinityText: 'Você ganha 3 PE temporários em vez de 2.' },
      { id: 'surto_temporal', name: 'Surto Temporal', element: 'Morte', prereq: 'Morte 2', cost: '3 PE', sourceBook: 'ordem_1_3', description: '1/cena, durante seu turno, você pode gastar 3 PE para realizar uma ação padrão adicional.', affinityText: 'Pode usar este poder 1/turno em vez de 1/cena.' },
      { id: 'antecipar_vitalidade', name: 'Antecipar Vitalidade', element: 'Morte', prereq: '—', cost: 'Carga', sourceBook: 'sobrevivendo_ao_horror', description: 'Acumula 1 carga de antecipação (máx. VIG) para receber +1d20 num teste; cada carga consome a recuperação de PV da próxima ação dormir.', affinityText: 'Limite aumenta em +2 cargas e remove 2 cargas por ação dormir.' },
      { id: 'aura_de_pavor', name: 'Aura de Pavor', element: 'Morte', prereq: '—', cost: '2 PE', sourceBook: 'sobrevivendo_ao_horror', description: 'Ação de movimento + 2 PE: deixa 1 pessoa ou animal em alcance médio apavorado (Vontade DT PRE reduz para abalado).', affinityText: 'Aumenta a DT em +5 e afeta quaisquer pessoas/animais escolhidos no alcance.' },

      // SANGUE (Livro 1.3 + SaH)
      { id: 'anatomia_insana', name: 'Anatomia Insana', element: 'Sangue', prereq: 'Sangue 2', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você tem 50% de chance (resultado par em 1d4) de ignorar o dano adicional de um acerto crítico ou ataque furtivo.', affinityText: 'Você se torna totalmente imune aos efeitos extras de acertos críticos e ataques furtivos.' },
      { id: 'arma_de_sangue', name: 'Arma de Sangue', element: 'Sangue', prereq: '—', cost: '2 PE', sourceBook: 'ordem_1_3', description: 'Ação de movimento + 2 PE cria arma natural leve de Sangue (1d6 dano de Sangue, sem ocupar mãos); 1/turno ao agredir, gasta 1 PE para ataque extra com ela.', affinityText: 'A arma torna-se permanente e causa 1d10 pontos de dano de Sangue.' },
      { id: 'sangue_de_ferro', name: 'Sangue de Ferro', element: 'Sangue', prereq: '—', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Você recebe +2 Pontos de Vida (PV) por nível de exposição (NEX).', affinityText: 'Você recebe +5 em Fortitude e se torna imune a venenos e doenças.' },
      { id: 'sangue_fervente', name: 'Sangue Fervente', element: 'Sangue', prereq: 'Sangue 2', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Enquanto estiver machucado (<= 50% PV), você recebe +1 em Agilidade ou Força à sua escolha.', affinityText: 'O bônus em Agilidade ou Força enquanto machucado aumenta para +2.' },
      { id: 'sangue_vivo', name: 'Sangue Vivo', element: 'Sangue', prereq: 'Sangue 1', cost: 'Passiva', sourceBook: 'ordem_1_3', description: 'Na primeira vez que ficar machucado em uma cena, você recebe Cura Acelerada 2 até o limite da metade dos seus PV máximos.', affinityText: 'A Cura Acelerada aumenta para 5.' },
      { id: 'espreitar_da_besta', name: 'Espreitar da Besta', element: 'Sangue', prereq: '—', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Recebe +5 em Furtividade, usa Furtividade como caçador em perseguições e não sofre –1d20 em ações discretas.', affinityText: 'O bônus em Furtividade aumenta para +10.' },
      { id: 'instintos_sanguinarios', name: 'Instintos Sanguinários', element: 'Sangue', prereq: '—', cost: 'Passiva', sourceBook: 'sobrevivendo_ao_horror', description: 'Você recebe visão no escuro e faro.', affinityText: 'Não pode ser flanqueado, não fica desprevenido e recebe +5 em resistências contra armadilhas.' }
    ]
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = OFFICIAL_PROGRESSION_CATALOG;
  }
  if (root) {
    root.OFFICIAL_PROGRESSION_CATALOG = OFFICIAL_PROGRESSION_CATALOG;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
