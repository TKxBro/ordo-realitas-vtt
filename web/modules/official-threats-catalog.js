/**
 * ============================================================================
 * OFFICIAL THREATS CATALOG — ORDEM PARANORMAL v1.3 & SOBREVIVENDO AO HORROR v1.3
 * Todas as 99 Fichas Canônicas (67 Livro Básico + 32 Sobrevivendo ao Horror)
 * Inclui Criaturas, as 4 Relíquias completas (Ataques + Enigma de Medo),
 * Ameaças da Realidade, Serial Killers e Animais — isoladas por sourceBook.
 * ============================================================================
 */
(function (root) {
  'use strict';
  const OFFICIAL_THREATS_CATALOG = {
  "version": "1.3.0",
  "counts": {
    "total": 99,
    "ordem_1_3": 67,
    "sobrevivendo_ao_horror": 32,
    "relics": 4,
    "creatures": 58,
    "reality": 22,
    "animals": 15
  },
  "threats": [
    {
      "id": "aberracao_de_carne",
      "catalogIndex": 1,
      "name": "Aberração de Carne",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 40",
      "hp": 70,
      "max_hp": 70,
      "currentPv": 70,
      "maxPv": 70,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 19,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "3d6",
        "nexImmune": "30%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto, perfuração 5; Sangue 10",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto, perfuração 5; Sangue 10",
      "attributes": {
        "dex": 1,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 3,
        "AGI": 1,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+6",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 2d6+6 impacto",
          "desc": "Teste: 3d20+10 • Dano: 2d6+6 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_aberracao_de_carne",
          "name": "👁️ Presença Perturbadora (DT 15 • 3d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_aberracao_de_carne",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração 5; Sangue 10 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração 5; Sangue 10 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_aberracao_de_carne",
          "name": "⚡ Habilidades/Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Reação: ao acertar pancada, agarrar 3d20+12, até 2 alvos); *Abocanhar* (Movimento: leva até 2 agarrados à boca central, 3d6 perfuração ao entrar e início do turno [Fort DT 15 metade]; aliado adjacente gasta padrão Atletismo DT 20 para soltar).",
          "desc": "*Agarrão* (Reação: ao acertar pancada, agarrar 3d20+12, até 2 alvos); *Abocanhar* (Movimento: leva até 2 agarrados à boca central, 3d6 perfuração ao entrar e início do turno [Fort DT 15 metade]; aliado adjacente gasta padrão Atletismo DT 20 para soltar)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_aberracao_de_carne",
          "name": "👁️ Presença Perturbadora (DT 15 • 3d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_aberracao_de_carne",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração 5; Sangue 10 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração 5; Sangue 10 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_aberracao_de_carne",
          "name": "⚡ Habilidades/Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Reação: ao acertar pancada, agarrar 3d20+12, até 2 alvos); *Abocanhar* (Movimento: leva até 2 agarrados à boca central, 3d6 perfuração ao entrar e início do turno [Fort DT 15 metade]; aliado adjacente gasta padrão Atletismo DT 20 para soltar).",
          "desc": "*Agarrão* (Reação: ao acertar pancada, agarrar 3d20+12, até 2 alvos); *Abocanhar* (Movimento: leva até 2 agarrados à boca central, 3d6 perfuração ao entrar e início do turno [Fort DT 15 metade]; aliado adjacente gasta padrão Atletismo DT 20 para soltar)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 40). Defesa 19, PV 70 (Machucado 35). RD: Balístico, impacto, perfuração 5; Sangue 10.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 40). Defesa 19, PV 70 (Machucado 35). RD: Balístico, impacto, perfuração 5; Sangue 10.",
        "anotation": ""
      }
    },
    {
      "id": "aniquilacao",
      "catalogIndex": 2,
      "name": "Aniquilação",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 380,
      "threat": "VD 380",
      "nex": "VD 380",
      "element": "Sangue",
      "size": "Colossal",
      "sizeMult": 4,
      "tokenSizePx": 240,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 380",
      "hp": 1200,
      "max_hp": 1200,
      "currentPv": 1200,
      "maxPv": 1200,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 58,
      "movement": "15m (10q)",
      "speed": "15m (10q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "9d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Desconhecido. Quando resolvido, perde RD 50 e *Tempestade de Espinhos*.",
      "immunitiesText": "",
      "resistancesText": "Dano 50",
      "vulnerabilitiesText": "Morte",
      "resistances": "Dano 50",
      "attributes": {
        "dex": 4,
        "str": 5,
        "int": 3,
        "pre": 4,
        "con": 5,
        "AGI": 4,
        "FOR": 5,
        "INT": 3,
        "PRE": 4,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+30",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 4d10+30 Sangue",
          "desc": "Teste: 5d20+40 • Dano: 4d10+30 Sangue"
        },
        {
          "id": "atk_2",
          "name": "Tentáculos Espinhentos (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12+30",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 2d12+30 Sangue",
          "desc": "Teste: 5d20+40 • Dano: 2d12+30 Sangue"
        },
        {
          "id": "atk_3",
          "name": "Disparo de Espinhos (x3)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+20",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio",
          "description": "Teste: 4d20+40 • Dano: 2d10+20 Sangue",
          "desc": "Teste: 4d20+40 • Dano: 2d10+20 Sangue"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_aniquilacao",
          "name": "👁️ Presença Perturbadora (DT 45 • 9d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_aniquilacao",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Dano 50 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Dano 50 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_aniquilacao",
          "name": "⚡ Habilidades/Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Reação: tentáculos espinhentos agarram 5d20+50, até 4 alvos); *Instinto Aniquilador* (Reação: ser em alcance curto move >3m sofre 1 ataque de tentáculos espinhentos); *Apertar e Destruir* (Livre: início do turno, agarrados sofrem 40 Sangue); *Bater as Asas* (Movimento: alcance longo 8d6 mental + empurra 6m + atordoado 1 rod; Fort DT 40 metade/evita); *Estrangulamento Final* (Movimento: desloca 15m, quem ficar adjacente fica agarrado e asfixiado, Ref DT 30 evita/escapa com padrão); *Tempestade de Espinhos* (Completa, 1x/cena: alcance médio 20d6+20 Sangue, Ref DT 40 metade; perde Disparo de Espinhos).",
          "desc": "*Agarrão* (Reação: tentáculos espinhentos agarram 5d20+50, até 4 alvos); *Instinto Aniquilador* (Reação: ser em alcance curto move >3m sofre 1 ataque de tentáculos espinhentos); *Apertar e Destruir* (Livre: início do turno, agarrados sofrem 40 Sangue); *Bater as Asas* (Movimento: alcance longo 8d6 mental + empurra 6m + atordoado 1 rod; Fort DT 40 metade/evita); *Estrangulamento Final* (Movimento: desloca 15m, quem ficar adjacente fica agarrado e asfixiado, Ref DT 30 evita/escapa com padrão); *Tempestade de Espinhos* (Completa, 1x/cena: alcance médio 20d6+20 Sangue, Ref DT 40 metade; perde Disparo de Espinhos)."
        },
        {
          "id": "ab_enigma_aniquilacao",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Desconhecido. Quando resolvido, perde RD 50 e *Tempestade de Espinhos*.",
          "desc": "Desconhecido. Quando resolvido, perde RD 50 e *Tempestade de Espinhos*."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_aniquilacao",
          "name": "👁️ Presença Perturbadora (DT 45 • 9d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_aniquilacao",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Dano 50 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Dano 50 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_aniquilacao",
          "name": "⚡ Habilidades/Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Reação: tentáculos espinhentos agarram 5d20+50, até 4 alvos); *Instinto Aniquilador* (Reação: ser em alcance curto move >3m sofre 1 ataque de tentáculos espinhentos); *Apertar e Destruir* (Livre: início do turno, agarrados sofrem 40 Sangue); *Bater as Asas* (Movimento: alcance longo 8d6 mental + empurra 6m + atordoado 1 rod; Fort DT 40 metade/evita); *Estrangulamento Final* (Movimento: desloca 15m, quem ficar adjacente fica agarrado e asfixiado, Ref DT 30 evita/escapa com padrão); *Tempestade de Espinhos* (Completa, 1x/cena: alcance médio 20d6+20 Sangue, Ref DT 40 metade; perde Disparo de Espinhos).",
          "desc": "*Agarrão* (Reação: tentáculos espinhentos agarram 5d20+50, até 4 alvos); *Instinto Aniquilador* (Reação: ser em alcance curto move >3m sofre 1 ataque de tentáculos espinhentos); *Apertar e Destruir* (Livre: início do turno, agarrados sofrem 40 Sangue); *Bater as Asas* (Movimento: alcance longo 8d6 mental + empurra 6m + atordoado 1 rod; Fort DT 40 metade/evita); *Estrangulamento Final* (Movimento: desloca 15m, quem ficar adjacente fica agarrado e asfixiado, Ref DT 30 evita/escapa com padrão); *Tempestade de Espinhos* (Completa, 1x/cena: alcance médio 20d6+20 Sangue, Ref DT 40 metade; perde Disparo de Espinhos)."
        },
        {
          "id": "ab_enigma_aniquilacao",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Desconhecido. Quando resolvido, perde RD 50 e *Tempestade de Espinhos*.",
          "desc": "Desconhecido. Quando resolvido, perde RD 50 e *Tempestade de Espinhos*."
        }
      ],
      "image": "assets/thumbnails/aniquilacao.webp",
      "sheetPictureURL": "assets/thumbnails/aniquilacao.webp",
      "bioText": "Criatura Paranormal (Sangue • Colossal • VD 380). Defesa 58, PV 1200 (Machucado 600). RD: Dano 50. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Colossal • VD 380). Defesa 58, PV 1200 (Machucado 600). RD: Dano 50. Possui Enigma de Medo.",
        "anotation": "Desconhecido. Quando resolvido, perde RD 50 e *Tempestade de Espinhos*."
      }
    },
    {
      "id": "carente",
      "catalogIndex": 3,
      "name": "Carente",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 300,
      "threat": "VD 300",
      "nex": "VD 300",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 300",
      "hp": 700,
      "max_hp": 700,
      "currentPv": 700,
      "maxPv": 700,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 40,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "7d8",
        "nexImmune": "90%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto, perfuração e Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto, perfuração e Sangue 20",
      "attributes": {
        "dex": 4,
        "str": 4,
        "int": 2,
        "pre": 3,
        "con": 4,
        "AGI": 4,
        "FOR": 4,
        "INT": 2,
        "PRE": 3,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Enganação",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras de Sangue (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+20",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+35 • Dano: 2d8+20 Sangue",
          "desc": "Teste: 4d20+35 • Dano: 2d8+20 Sangue"
        },
        {
          "id": "atk_2",
          "name": "Ferrão de Sangue",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12+20",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+35 • Dano: 2d12+20 Sangue",
          "desc": "Teste: 4d20+35 • Dano: 2d12+20 Sangue"
        },
        {
          "id": "atk_3",
          "name": "Tentáculo",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+20",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+35 • Dano: 2d8+20 Sangue",
          "desc": "Teste: 4d20+35 • Dano: 2d8+20 Sangue"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_carente",
          "name": "👁️ Presença Perturbadora (DT 35 • 7d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune).",
          "desc": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune)."
        },
        {
          "id": "ab_def_carente",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_carente",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Carência* (quem já esteve envolvido em gestação recebe +1d20 em ataques contra o carente e vice-versa); *Regeneração de Sangue* (Cura Acelerada 20; desativa até fim da cena se inconsciente ou sofrer dano de Energia).",
          "desc": "*Carência* (quem já esteve envolvido em gestação recebe +1d20 em ataques contra o carente e vice-versa); *Regeneração de Sangue* (Cura Acelerada 20; desativa até fim da cena se inconsciente ou sofrer dano de Energia)."
        },
        {
          "id": "ab_4_carente",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Forma Infantil* (Movimento: retrai para criança, não abre a 1ª porta sozinho); *Rasteira de Tentáculo* (Reação, 1x/rod: adjacente a 2+ seres, ataca 1 com tentáculo; se acertar, caído e empurrado 6m); *Sugada Mortal* (Livre: atingido pelo ferrão fica debilitado e enjoado até fim da cena, Fort DT 35 evita); *Você é Minha Mamãe?* (Movimento: abraça adjacente, paralisado até soltar, Ref DT 25 evita; solta se sofrer dano de Energia).",
          "desc": "*Forma Infantil* (Movimento: retrai para criança, não abre a 1ª porta sozinho); *Rasteira de Tentáculo* (Reação, 1x/rod: adjacente a 2+ seres, ataca 1 com tentáculo; se acertar, caído e empurrado 6m); *Sugada Mortal* (Livre: atingido pelo ferrão fica debilitado e enjoado até fim da cena, Fort DT 35 evita); *Você é Minha Mamãe?* (Movimento: abraça adjacente, paralisado até soltar, Ref DT 25 evita; solta se sofrer dano de Energia)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_carente",
          "name": "👁️ Presença Perturbadora (DT 35 • 7d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune).",
          "desc": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune)."
        },
        {
          "id": "ab_def_carente",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_carente",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Carência* (quem já esteve envolvido em gestação recebe +1d20 em ataques contra o carente e vice-versa); *Regeneração de Sangue* (Cura Acelerada 20; desativa até fim da cena se inconsciente ou sofrer dano de Energia).",
          "desc": "*Carência* (quem já esteve envolvido em gestação recebe +1d20 em ataques contra o carente e vice-versa); *Regeneração de Sangue* (Cura Acelerada 20; desativa até fim da cena se inconsciente ou sofrer dano de Energia)."
        },
        {
          "id": "ab_4_carente",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Forma Infantil* (Movimento: retrai para criança, não abre a 1ª porta sozinho); *Rasteira de Tentáculo* (Reação, 1x/rod: adjacente a 2+ seres, ataca 1 com tentáculo; se acertar, caído e empurrado 6m); *Sugada Mortal* (Livre: atingido pelo ferrão fica debilitado e enjoado até fim da cena, Fort DT 35 evita); *Você é Minha Mamãe?* (Movimento: abraça adjacente, paralisado até soltar, Ref DT 25 evita; solta se sofrer dano de Energia).",
          "desc": "*Forma Infantil* (Movimento: retrai para criança, não abre a 1ª porta sozinho); *Rasteira de Tentáculo* (Reação, 1x/rod: adjacente a 2+ seres, ataca 1 com tentáculo; se acertar, caído e empurrado 6m); *Sugada Mortal* (Livre: atingido pelo ferrão fica debilitado e enjoado até fim da cena, Fort DT 35 evita); *Você é Minha Mamãe?* (Movimento: abraça adjacente, paralisado até soltar, Ref DT 25 evita; solta se sofrer dano de Energia)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 300). Defesa 40, PV 700 (Machucado 350). RD: Balístico, impacto, perfuração e Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 300). Defesa 40, PV 700 (Machucado 350). RD: Balístico, impacto, perfuração e Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "dama_de_sangue",
      "catalogIndex": 4,
      "name": "Dama de Sangue",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Sangue",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 60",
      "hp": 105,
      "max_hp": 105,
      "currentPv": 105,
      "maxPv": 105,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 20,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "3d6",
        "nexImmune": "35%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto e perfuração 10; Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto e perfuração 10; Sangue 20",
      "attributes": {
        "dex": 2,
        "str": 3,
        "int": 1,
        "pre": 2,
        "con": 2,
        "AGI": 2,
        "FOR": 3,
        "INT": 1,
        "PRE": 2,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Tentáculo (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+5",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 2d6+5 impacto",
          "desc": "Teste: 3d20+10 • Dano: 2d6+5 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_dama_de_sangue",
          "name": "👁️ Presença Perturbadora (DT 20 • 3d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune).",
          "desc": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune)."
        },
        {
          "id": "ab_def_dama_de_sangue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_dama_de_sangue",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Consumir* (começa sem as 7 habilidades de flores; gasta ação padrão adjacente a cadáver para ganhar cada flor na ordem; enquanto <7 corpos, usa ações para ir consumir corpos).",
          "desc": "*Consumir* (começa sem as 7 habilidades de flores; gasta ação padrão adjacente a cadáver para ganhar cada flor na ordem; enquanto <7 corpos, usa ações para ir consumir corpos)."
        },
        {
          "id": "ab_4_dama_de_sangue",
          "name": "⚡ Ações das 7 Flores (e fraquezas/enigmas de cada flor)",
          "cost": "Ação / Passiva",
          "description": "",
          "desc": ""
        }
      ],
      "powers": [
        {
          "id": "ab_pp_dama_de_sangue",
          "name": "👁️ Presença Perturbadora (DT 20 • 3d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune).",
          "desc": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune)."
        },
        {
          "id": "ab_def_dama_de_sangue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_dama_de_sangue",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Consumir* (começa sem as 7 habilidades de flores; gasta ação padrão adjacente a cadáver para ganhar cada flor na ordem; enquanto <7 corpos, usa ações para ir consumir corpos).",
          "desc": "*Consumir* (começa sem as 7 habilidades de flores; gasta ação padrão adjacente a cadáver para ganhar cada flor na ordem; enquanto <7 corpos, usa ações para ir consumir corpos)."
        },
        {
          "id": "ab_4_dama_de_sangue",
          "name": "⚡ Ações das 7 Flores (e fraquezas/enigmas de cada flor)",
          "cost": "Ação / Passiva",
          "description": "",
          "desc": ""
        }
      ],
      "image": "assets/thumbnails/dama_de_sangue.png",
      "sheetPictureURL": "assets/thumbnails/dama_de_sangue.png",
      "bioText": "Criatura Paranormal (Sangue • Enorme • VD 60). Defesa 20, PV 105 (Machucado 52). RD: Balístico, impacto e perfuração 10; Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Enorme • VD 60). Defesa 20, PV 105 (Machucado 52). RD: Balístico, impacto e perfuração 10; Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "enpap_x",
      "catalogIndex": 5,
      "name": "Enpap-X",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 180,
      "threat": "VD 180",
      "nex": "VD 180",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 180",
      "hp": 360,
      "max_hp": 360,
      "currentPv": 360,
      "maxPv": 360,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 36,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 25,
        "damage": "6d6",
        "nexImmune": "60%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto e perfuração 10; Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto e perfuração 10; Sangue 20",
      "attributes": {
        "dex": 2,
        "str": 4,
        "int": 1,
        "pre": 2,
        "con": 3,
        "AGI": 2,
        "FOR": 4,
        "INT": 1,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Socão (x4)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 20,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+10",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+20 • Dano: 2d10+10 impacto",
          "desc": "Teste: 4d20+20 • Dano: 2d10+10 impacto"
        },
        {
          "id": "atk_2",
          "name": "Correntes (x3)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+10",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 2d20+15 • Dano: 2d8+10 impacto",
          "desc": "Teste: 2d20+15 • Dano: 2d8+10 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_enpap_x",
          "name": "👁️ Presença Perturbadora (DT 25 • 6d6 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune).",
          "desc": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune)."
        },
        {
          "id": "ab_def_enpap_x",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_enpap_x",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Transformação* (inicia como Existido comum; ao cair a 0 PV, transforma-se com 360 PV e ativa PP).",
          "desc": "*Transformação* (inicia como Existido comum; ao cair a 0 PV, transforma-se com 360 PV e ativa PP)."
        },
        {
          "id": "ab_4_enpap_x",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Acorrentar* (Livre: ao acertar correntes em Médio ou menor, agarrar à distância 2d20+17, até 2 alvos; início do turno causa 4d6 impacto); *Forma Desencadeada* (Reação: crítico com socão/corrente derruba ou empurra 3m); *Crescer* (Reação: cada acerto de socão dá +1d6 cumulativo nos próximos danos no turno: +1d6, +2d6, +3d6); *Marcas do Terror* (Movimento: alcance curto 4d6 mental, Von DT 25 metade e imune na cena).",
          "desc": "*Acorrentar* (Livre: ao acertar correntes em Médio ou menor, agarrar à distância 2d20+17, até 2 alvos; início do turno causa 4d6 impacto); *Forma Desencadeada* (Reação: crítico com socão/corrente derruba ou empurra 3m); *Crescer* (Reação: cada acerto de socão dá +1d6 cumulativo nos próximos danos no turno: +1d6, +2d6, +3d6); *Marcas do Terror* (Movimento: alcance curto 4d6 mental, Von DT 25 metade e imune na cena)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_enpap_x",
          "name": "👁️ Presença Perturbadora (DT 25 • 6d6 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune).",
          "desc": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune)."
        },
        {
          "id": "ab_def_enpap_x",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_enpap_x",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Transformação* (inicia como Existido comum; ao cair a 0 PV, transforma-se com 360 PV e ativa PP).",
          "desc": "*Transformação* (inicia como Existido comum; ao cair a 0 PV, transforma-se com 360 PV e ativa PP)."
        },
        {
          "id": "ab_4_enpap_x",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Acorrentar* (Livre: ao acertar correntes em Médio ou menor, agarrar à distância 2d20+17, até 2 alvos; início do turno causa 4d6 impacto); *Forma Desencadeada* (Reação: crítico com socão/corrente derruba ou empurra 3m); *Crescer* (Reação: cada acerto de socão dá +1d6 cumulativo nos próximos danos no turno: +1d6, +2d6, +3d6); *Marcas do Terror* (Movimento: alcance curto 4d6 mental, Von DT 25 metade e imune na cena).",
          "desc": "*Acorrentar* (Livre: ao acertar correntes em Médio ou menor, agarrar à distância 2d20+17, até 2 alvos; início do turno causa 4d6 impacto); *Forma Desencadeada* (Reação: crítico com socão/corrente derruba ou empurra 3m); *Crescer* (Reação: cada acerto de socão dá +1d6 cumulativo nos próximos danos no turno: +1d6, +2d6, +3d6); *Marcas do Terror* (Movimento: alcance curto 4d6 mental, Von DT 25 metade e imune na cena)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 180). Defesa 36, PV 360 (Machucado 180). RD: Balístico, impacto e perfuração 10; Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 180). Defesa 36, PV 360 (Machucado 180). RD: Balístico, impacto e perfuração 10; Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "kerberos",
      "catalogIndex": 6,
      "name": "Kerberos",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 340,
      "threat": "VD 340",
      "nex": "VD 340",
      "element": "Sangue",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 340",
      "hp": 1150,
      "max_hp": 1150,
      "currentPv": 1150,
      "maxPv": 1150,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 46,
      "movement": "18m (12q)",
      "speed": "18m (12q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "10d6",
        "nexImmune": "99%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto, perfuração e Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto, perfuração e Sangue 20",
      "attributes": {
        "dex": 4,
        "str": 5,
        "int": 0,
        "pre": 3,
        "con": 5,
        "AGI": 4,
        "FOR": 5,
        "INT": 0,
        "PRE": 3,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12+30",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 4d12+30 Sangue",
          "desc": "Teste: 5d20+40 • Dano: 4d12+30 Sangue"
        },
        {
          "id": "atk_2",
          "name": "Disparo de Espinhos",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+20",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio",
          "description": "Teste: 4d20+35 • Dano: 4d8+20 Sangue",
          "desc": "Teste: 4d20+35 • Dano: 4d8+20 Sangue"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_kerberos",
          "name": "👁️ Presença Perturbadora (DT 35 • 10d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 10d6 de dano mental (NEX 99%+ imune).",
          "desc": "Vontade DT 35 evita metade de 10d6 de dano mental (NEX 99%+ imune)."
        },
        {
          "id": "ab_def_kerberos",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_kerberos",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Ataque Flexível* (faz até 4 ataques/rodada combinando corpo a corpo e distância, máx. 3 do mesmo ataque).",
          "desc": "*Ataque Flexível* (faz até 4 ataques/rodada combinando corpo a corpo e distância, máx. 3 do mesmo ataque)."
        },
        {
          "id": "ab_4_kerberos",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Devorar* (Livre, 1x/cena: ao reduzir a 0 PV com mordida, mata instantaneamente e cura metade dos PV totais da vítima; Fort DT 40 evita); *Derrubar e Devorar* (Completa: derrubar a até 3m 5d20+45; se vencer, faz 3 mordidas com dano aumentado para 4d12+40).",
          "desc": "*Devorar* (Livre, 1x/cena: ao reduzir a 0 PV com mordida, mata instantaneamente e cura metade dos PV totais da vítima; Fort DT 40 evita); *Derrubar e Devorar* (Completa: derrubar a até 3m 5d20+45; se vencer, faz 3 mordidas com dano aumentado para 4d12+40)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_kerberos",
          "name": "👁️ Presença Perturbadora (DT 35 • 10d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 10d6 de dano mental (NEX 99%+ imune).",
          "desc": "Vontade DT 35 evita metade de 10d6 de dano mental (NEX 99%+ imune)."
        },
        {
          "id": "ab_def_kerberos",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_kerberos",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Ataque Flexível* (faz até 4 ataques/rodada combinando corpo a corpo e distância, máx. 3 do mesmo ataque).",
          "desc": "*Ataque Flexível* (faz até 4 ataques/rodada combinando corpo a corpo e distância, máx. 3 do mesmo ataque)."
        },
        {
          "id": "ab_4_kerberos",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Devorar* (Livre, 1x/cena: ao reduzir a 0 PV com mordida, mata instantaneamente e cura metade dos PV totais da vítima; Fort DT 40 evita); *Derrubar e Devorar* (Completa: derrubar a até 3m 5d20+45; se vencer, faz 3 mordidas com dano aumentado para 4d12+40).",
          "desc": "*Devorar* (Livre, 1x/cena: ao reduzir a 0 PV com mordida, mata instantaneamente e cura metade dos PV totais da vítima; Fort DT 40 evita); *Derrubar e Devorar* (Completa: derrubar a até 3m 5d20+45; se vencer, faz 3 mordidas com dano aumentado para 4d12+40)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Enorme • VD 340). Defesa 46, PV 1150 (Machucado 575). RD: Balístico, impacto, perfuração e Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Enorme • VD 340). Defesa 46, PV 1150 (Machucado 575). RD: Balístico, impacto, perfuração e Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "minotauro",
      "catalogIndex": 7,
      "name": "Minotauro",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 280,
      "threat": "VD 280",
      "nex": "VD 280",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 280",
      "hp": 750,
      "max_hp": 750,
      "currentPv": 750,
      "maxPv": 750,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 44,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "8d6",
        "nexImmune": "80%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto, perfuração e Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto, perfuração e Sangue 20",
      "attributes": {
        "dex": 4,
        "str": 5,
        "int": 1,
        "pre": 3,
        "con": 5,
        "AGI": 4,
        "FOR": 5,
        "INT": 1,
        "PRE": 3,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Chifres",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "6d12+20",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+30 • Dano: 6d12+20 perfuração",
          "desc": "Teste: 5d20+30 • Dano: 6d12+20 perfuração"
        },
        {
          "id": "atk_2",
          "name": "Machado (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 32,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12+20",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+32 • Dano: 4d12+20 corte",
          "desc": "Teste: 5d20+32 • Dano: 4d12+20 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_minotauro",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune)."
        },
        {
          "id": "ab_def_minotauro",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_minotauro",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Cravar Chifres* (Livre: investida acertada com chifres agarra; enquanto agarrado, minotauro não usa chifres e vítima sofre 4d12+20 Sangue no fim de cada turno dela).",
          "desc": "*Cravar Chifres* (Livre: investida acertada com chifres agarra; enquanto agarrado, minotauro não usa chifres e vítima sofre 4d12+20 Sangue no fim de cada turno dela)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_minotauro",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune)."
        },
        {
          "id": "ab_def_minotauro",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_minotauro",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Cravar Chifres* (Livre: investida acertada com chifres agarra; enquanto agarrado, minotauro não usa chifres e vítima sofre 4d12+20 Sangue no fim de cada turno dela).",
          "desc": "*Cravar Chifres* (Livre: investida acertada com chifres agarra; enquanto agarrado, minotauro não usa chifres e vítima sofre 4d12+20 Sangue no fim de cada turno dela)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 280). Defesa 44, PV 750 (Machucado 375). RD: Balístico, impacto, perfuração e Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 280). Defesa 44, PV 750 (Machucado 375). RD: Balístico, impacto, perfuração e Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "mulher_afogada",
      "catalogIndex": 8,
      "name": "Mulher Afogada",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 140,
      "threat": "VD 140",
      "nex": "VD 140",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 140",
      "hp": 240,
      "max_hp": 240,
      "currentPv": 240,
      "maxPv": 240,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 28,
      "movement": "9m (6q); Forma líquida 36m (24q)",
      "speed": "9m (6q); Forma líquida 36m (24q)",
      "disturbingPresence": {
        "dt": 25,
        "damage": "4d8",
        "nexImmune": "50%"
      },
      "enigmaOfFear": "Bloquear todas as saídas de água, fechar o registro hidráulico do local e abrir todas as torneiras, forçando sua manifestação física sem rota de fuga.",
      "immunitiesText": "",
      "resistancesText": "Balístico, Energia, impacto e perfuração 10; Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, Energia, impacto e perfuração 10; Sangue 20",
      "attributes": {
        "dex": 4,
        "str": 3,
        "int": 2,
        "pre": 2,
        "con": 3,
        "AGI": 4,
        "FOR": 3,
        "INT": 2,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+8",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 4d8+8 perfuração",
          "desc": "Teste: 3d20+15 • Dano: 4d8+8 perfuração"
        },
        {
          "id": "atk_2",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d6+6",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 4d6+6 corte",
          "desc": "Teste: 3d20+15 • Dano: 4d6+6 corte"
        },
        {
          "id": "atk_3",
          "name": "Jato de Sangue",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+8",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 4d20+10 • Dano: 4d8+8 Sangue",
          "desc": "Teste: 4d20+10 • Dano: 4d8+8 Sangue"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_mulher_afogada",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_mulher_afogada",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, Energia, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, Energia, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_mulher_afogada",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Forma de Sangue* (forma líquida padrão: RD balístico, corte, impacto, perfuração e Sangue 20; deslocamento 36m pelos canos; usa apenas ações da Forma de Sangue; forçada à forma física se resolverem Enigma de Medo).",
          "desc": "*Forma de Sangue* (forma líquida padrão: RD balístico, corte, impacto, perfuração e Sangue 20; deslocamento 36m pelos canos; usa apenas ações da Forma de Sangue; forçada à forma física se resolverem Enigma de Medo)."
        },
        {
          "id": "ab_4_mulher_afogada",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Sugar Sangue* (Movimento: devora morto adjacente nesta cena, cura 40 PV). *Forma de Sangue:* *Afogar em Sangue* (Padrão: alcance curto fica asfixiado; início do turno Fort DT 24 encerra e expele); *Arrancar Sangue* (Reação: ao ser arrancada de quem asfixia, causa 6d6 Sangue); *Invadir Órgãos* (Movimento: contra quem asfixia, 6d6 Sangue + enjoado).",
          "desc": "*Sugar Sangue* (Movimento: devora morto adjacente nesta cena, cura 40 PV). *Forma de Sangue:* *Afogar em Sangue* (Padrão: alcance curto fica asfixiado; início do turno Fort DT 24 encerra e expele); *Arrancar Sangue* (Reação: ao ser arrancada de quem asfixia, causa 6d6 Sangue); *Invadir Órgãos* (Movimento: contra quem asfixia, 6d6 Sangue + enjoado)."
        },
        {
          "id": "ab_enigma_mulher_afogada",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Bloquear todas as saídas de água, fechar o registro hidráulico do local e abrir todas as torneiras, forçando sua manifestação física sem rota de fuga.",
          "desc": "Bloquear todas as saídas de água, fechar o registro hidráulico do local e abrir todas as torneiras, forçando sua manifestação física sem rota de fuga."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_mulher_afogada",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_mulher_afogada",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, Energia, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, Energia, impacto e perfuração 10; Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_mulher_afogada",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Forma de Sangue* (forma líquida padrão: RD balístico, corte, impacto, perfuração e Sangue 20; deslocamento 36m pelos canos; usa apenas ações da Forma de Sangue; forçada à forma física se resolverem Enigma de Medo).",
          "desc": "*Forma de Sangue* (forma líquida padrão: RD balístico, corte, impacto, perfuração e Sangue 20; deslocamento 36m pelos canos; usa apenas ações da Forma de Sangue; forçada à forma física se resolverem Enigma de Medo)."
        },
        {
          "id": "ab_4_mulher_afogada",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Sugar Sangue* (Movimento: devora morto adjacente nesta cena, cura 40 PV). *Forma de Sangue:* *Afogar em Sangue* (Padrão: alcance curto fica asfixiado; início do turno Fort DT 24 encerra e expele); *Arrancar Sangue* (Reação: ao ser arrancada de quem asfixia, causa 6d6 Sangue); *Invadir Órgãos* (Movimento: contra quem asfixia, 6d6 Sangue + enjoado).",
          "desc": "*Sugar Sangue* (Movimento: devora morto adjacente nesta cena, cura 40 PV). *Forma de Sangue:* *Afogar em Sangue* (Padrão: alcance curto fica asfixiado; início do turno Fort DT 24 encerra e expele); *Arrancar Sangue* (Reação: ao ser arrancada de quem asfixia, causa 6d6 Sangue); *Invadir Órgãos* (Movimento: contra quem asfixia, 6d6 Sangue + enjoado)."
        },
        {
          "id": "ab_enigma_mulher_afogada",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Bloquear todas as saídas de água, fechar o registro hidráulico do local e abrir todas as torneiras, forçando sua manifestação física sem rota de fuga.",
          "desc": "Bloquear todas as saídas de água, fechar o registro hidráulico do local e abrir todas as torneiras, forçando sua manifestação física sem rota de fuga."
        }
      ],
      "image": "assets/thumbnails/mulher_afogada.png",
      "sheetPictureURL": "assets/thumbnails/mulher_afogada.png",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 140). Defesa 28, PV 240 (Machucado 120). RD: Balístico, Energia, impacto e perfuração 10; Sangue 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 140). Defesa 28, PV 240 (Machucado 120). RD: Balístico, Energia, impacto e perfuração 10; Sangue 20. Possui Enigma de Medo.",
        "anotation": "Bloquear todas as saídas de água, fechar o registro hidráulico do local e abrir todas as torneiras, forçando sua manifestação física sem rota de fuga."
      }
    },
    {
      "id": "tita_de_sangue",
      "catalogIndex": 9,
      "name": "Titã de Sangue",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 220,
      "threat": "VD 220",
      "nex": "VD 220",
      "element": "Sangue",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 220",
      "hp": 550,
      "max_hp": 550,
      "currentPv": 550,
      "maxPv": 550,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 35,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 30,
        "damage": "7d6",
        "nexImmune": "70%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto, perfuração e Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto, perfuração e Sangue 20",
      "attributes": {
        "dex": 2,
        "str": 5,
        "int": 1,
        "pre": 1,
        "con": 4,
        "AGI": 2,
        "FOR": 5,
        "INT": 1,
        "PRE": 1,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12+10",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+25 • Dano: 4d12+10 perfuração",
          "desc": "Teste: 5d20+25 • Dano: 4d12+10 perfuração"
        },
        {
          "id": "atk_2",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+10",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+25 • Dano: 4d8+10 corte",
          "desc": "Teste: 5d20+25 • Dano: 4d8+10 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_tita_de_sangue",
          "name": "👁️ Presença Perturbadora (DT 30 • 7d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune).",
          "desc": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune)."
        },
        {
          "id": "ab_def_tita_de_sangue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_tita_de_sangue",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Sede de Sangue* (+4d6 Sangue contra machucados ou sangrando).",
          "desc": "*Sede de Sangue* (+4d6 Sangue contra machucados ou sangrando)."
        },
        {
          "id": "ab_4_tita_de_sangue",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Estraçalhar* (Livre: ao acertar mordida, alvo sofre 4d12+10 perfuração + sangrando até fim da cena; Ref DT 30 metade e evita condição).",
          "desc": "*Estraçalhar* (Livre: ao acertar mordida, alvo sofre 4d12+10 perfuração + sangrando até fim da cena; Ref DT 30 metade e evita condição)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_tita_de_sangue",
          "name": "👁️ Presença Perturbadora (DT 30 • 7d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune).",
          "desc": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune)."
        },
        {
          "id": "ab_def_tita_de_sangue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_tita_de_sangue",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Sede de Sangue* (+4d6 Sangue contra machucados ou sangrando).",
          "desc": "*Sede de Sangue* (+4d6 Sangue contra machucados ou sangrando)."
        },
        {
          "id": "ab_4_tita_de_sangue",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Estraçalhar* (Livre: ao acertar mordida, alvo sofre 4d12+10 perfuração + sangrando até fim da cena; Ref DT 30 metade e evita condição).",
          "desc": "*Estraçalhar* (Livre: ao acertar mordida, alvo sofre 4d12+10 perfuração + sangrando até fim da cena; Ref DT 30 metade e evita condição)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Enorme • VD 220). Defesa 35, PV 550 (Machucado 275). RD: Balístico, impacto, perfuração e Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Enorme • VD 220). Defesa 35, PV 550 (Machucado 275). RD: Balístico, impacto, perfuração e Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "zumbi_de_sangue",
      "catalogIndex": 10,
      "name": "Zumbi de Sangue",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Sangue",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 20",
      "hp": 45,
      "max_hp": 45,
      "currentPv": 45,
      "maxPv": 45,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 17,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "2d6",
        "nexImmune": "25%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto e perfuração 5; Sangue 10",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto e perfuração 5; Sangue 10",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 2,
        "FOR": 2,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+5",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d6+5 corte",
          "desc": "Teste: 2d20+5 • Dano: 1d6+5 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_zumbi_de_sangue",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_zumbi_de_sangue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte"
        }
      ],
      "powers": [
        {
          "id": "ab_pp_zumbi_de_sangue",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_zumbi_de_sangue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte"
        }
      ],
      "image": "assets/thumbnails/zumbi_de_sangue.png",
      "sheetPictureURL": "assets/thumbnails/zumbi_de_sangue.png",
      "bioText": "Criatura Paranormal (Sangue • Médio • VD 20). Defesa 17, PV 45 (Machucado 22). RD: Balístico, impacto e perfuração 5; Sangue 10.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Médio • VD 20). Defesa 17, PV 45 (Machucado 22). RD: Balístico, impacto e perfuração 5; Sangue 10.",
        "anotation": ""
      }
    },
    {
      "id": "zumbi_de_sangue_bestial",
      "catalogIndex": 11,
      "name": "Zumbi de Sangue Bestial",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 100,
      "threat": "VD 100",
      "nex": "VD 100",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 100",
      "hp": 200,
      "max_hp": 200,
      "currentPv": 200,
      "maxPv": 200,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 23,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "4d6",
        "nexImmune": "45%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto e perfuração 5; Sangue 10",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto e perfuração 5; Sangue 10",
      "attributes": {
        "dex": 2,
        "str": 3,
        "int": 0,
        "pre": 2,
        "con": 3,
        "AGI": 2,
        "FOR": 3,
        "INT": 0,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "13",
          "bonus": 13,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida de Sangue",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+5",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 2d10+5 perfuração",
          "desc": "Teste: 3d20+15 • Dano: 2d10+5 perfuração"
        },
        {
          "id": "atk_2",
          "name": "Garras de Sangue (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+5",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 2d6+5 corte",
          "desc": "Teste: 3d20+15 • Dano: 2d6+5 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_zumbi_de_sangue_bestial",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune)."
        },
        {
          "id": "ab_def_zumbi_de_sangue_bestial",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_zumbi_de_sangue_bestial",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Furtivo e Letal* (contra desprevenido: +1d20 ataque e +2 dados de dano do mesmo tipo); *Instinto Predatório* (move deslocamento normal sem penalidade em Furtividade).",
          "desc": "*Furtivo e Letal* (contra desprevenido: +1d20 ataque e +2 dados de dano do mesmo tipo); *Instinto Predatório* (move deslocamento normal sem penalidade em Furtividade)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_zumbi_de_sangue_bestial",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune)."
        },
        {
          "id": "ab_def_zumbi_de_sangue_bestial",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 5; Sangue 10 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_zumbi_de_sangue_bestial",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Furtivo e Letal* (contra desprevenido: +1d20 ataque e +2 dados de dano do mesmo tipo); *Instinto Predatório* (move deslocamento normal sem penalidade em Furtividade).",
          "desc": "*Furtivo e Letal* (contra desprevenido: +1d20 ataque e +2 dados de dano do mesmo tipo); *Instinto Predatório* (move deslocamento normal sem penalidade em Furtividade)."
        }
      ],
      "image": "assets/thumbnails/zumbi_de_sangue_bestial.png",
      "sheetPictureURL": "assets/thumbnails/zumbi_de_sangue_bestial.png",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 100). Defesa 23, PV 200 (Machucado 100). RD: Balístico, impacto e perfuração 5; Sangue 10.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 100). Defesa 23, PV 200 (Machucado 100). RD: Balístico, impacto e perfuração 5; Sangue 10.",
        "anotation": ""
      }
    },
    {
      "id": "o_diabo",
      "catalogIndex": 12,
      "name": "O Diabo",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "reliquia",
      "sourceBook": "ordem_1_3",
      "vd": 400,
      "threat": "VD 400",
      "nex": "VD 400",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Relíquia de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 400",
      "hp": 1666,
      "max_hp": 1666,
      "currentPv": 1666,
      "maxPv": 1666,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 20,
      "max_pe": 20,
      "currentPe": 20,
      "maxPe": 20,
      "defense": 66,
      "movement": "18m (12q)",
      "speed": "18m (12q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "10d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Resolvido apenas pelo Deus da Morte (*Destruir o Diabo*). Quando resolvido, perde imunidade a dano e seus bônus de resistência caem para +25.",
      "immunitiesText": "Atordoado, condições de paralisia, dano, dano e efeitos de Sangue",
      "resistancesText": "Balístico, impacto e perfuração 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto e perfuração 20",
      "attributes": {
        "dex": 6,
        "str": 6,
        "int": 6,
        "pre": 6,
        "con": 6,
        "AGI": 6,
        "FOR": 6,
        "INT": 6,
        "PRE": 6,
        "VIG": 6
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Arma Sangrenta (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 6,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+50",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Corpo a corpo",
          "description": "Teste: 6d20+45 • Dano: 2d10+50 Sangue",
          "desc": "Teste: 6d20+45 • Dano: 2d10+50 Sangue"
        },
        {
          "id": "atk_2",
          "name": "Chifre do Diabo",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 6,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+50",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Corpo a corpo",
          "description": "Teste: 6d20+45 • Dano: 2d8+50 Sangue",
          "desc": "Teste: 6d20+45 • Dano: 2d8+50 Sangue"
        },
        {
          "id": "atk_3",
          "name": "Arma Sangrenta (x2) [Distância • Médio]",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 6,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+50",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Médio",
          "description": "Teste: 6d20+45 • Dano: 2d10+50 Sangue",
          "desc": "Teste: 6d20+45 • Dano: 2d10+50 Sangue"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_diabo",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_diabo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Atordoado, condições de paralisia, dano, dano e efeitos de Sangue • Resistências (RD): Balístico, impacto e perfuração 20 • Vulnerabilidades: Morte",
          "desc": "Imunidades: Atordoado, condições de paralisia, dano, dano e efeitos de Sangue • Resistências (RD): Balístico, impacto e perfuração 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_o_diabo",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Ardiloso* (pode escolher não ativar PP); *Decepar Máscara* (única coisa capaz de resolver o Enigma de Medo da Máscara do Desespero); *Potência de Sangue* (recupera 50 PV no início do turno; perícias de FOR/VIG/PRE +35, demais +25).",
          "desc": "*Ardiloso* (pode escolher não ativar PP); *Decepar Máscara* (única coisa capaz de resolver o Enigma de Medo da Máscara do Desespero); *Potência de Sangue* (recupera 50 PV no início do turno; perícias de FOR/VIG/PRE +35, demais +25)."
        },
        {
          "id": "ab_4_o_diabo",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Explodir em Sangue* (Livre, até 2x/turno: ao causar dano com arma sangrenta ou tocar ferida, causa 10d6 Sangue); *Sangrar* (L8476+L8492, Livre: ao acertar chifre, prende no alvo causando vulnerabilidade a Sangue; remover gasta padrão e causa 8d8 Sangue; chifre regenera no início do turno); *Transportar pelo Sangue* (Movimento: teletransporta para grande quantidade de sangue exposta ou adjacente a machucado/morrendo); *Senhor do Sangue* (Padrão, 1x/cena: invoca/controla criaturas de Sangue somando até VD 400 em alcance médio); *Pacto* (Padrão: se aceito, alvo sofre 10d6 mental e se enlouquecer vira servo obcecado); *Desejos de Sangue* (Completa: todos em alcance médio atacam outro personagem em alcance curto à escolha do Diabo com maior potencial de dano sem rituais; Von DT 45 evita e imune na cena).",
          "desc": "*Explodir em Sangue* (Livre, até 2x/turno: ao causar dano com arma sangrenta ou tocar ferida, causa 10d6 Sangue); *Sangrar* (L8476+L8492, Livre: ao acertar chifre, prende no alvo causando vulnerabilidade a Sangue; remover gasta padrão e causa 8d8 Sangue; chifre regenera no início do turno); *Transportar pelo Sangue* (Movimento: teletransporta para grande quantidade de sangue exposta ou adjacente a machucado/morrendo); *Senhor do Sangue* (Padrão, 1x/cena: invoca/controla criaturas de Sangue somando até VD 400 em alcance médio); *Pacto* (Padrão: se aceito, alvo sofre 10d6 mental e se enlouquecer vira servo obcecado); *Desejos de Sangue* (Completa: todos em alcance médio atacam outro personagem em alcance curto à escolha do Diabo com maior potencial de dano sem rituais; Von DT 45 evita e imune na cena)."
        },
        {
          "id": "ab_enigma_o_diabo",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Resolvido apenas pelo Deus da Morte (*Destruir o Diabo*). Quando resolvido, perde imunidade a dano e seus bônus de resistência caem para +25.",
          "desc": "Resolvido apenas pelo Deus da Morte (*Destruir o Diabo*). Quando resolvido, perde imunidade a dano e seus bônus de resistência caem para +25."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_diabo",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_diabo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Atordoado, condições de paralisia, dano, dano e efeitos de Sangue • Resistências (RD): Balístico, impacto e perfuração 20 • Vulnerabilidades: Morte",
          "desc": "Imunidades: Atordoado, condições de paralisia, dano, dano e efeitos de Sangue • Resistências (RD): Balístico, impacto e perfuração 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_o_diabo",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Ardiloso* (pode escolher não ativar PP); *Decepar Máscara* (única coisa capaz de resolver o Enigma de Medo da Máscara do Desespero); *Potência de Sangue* (recupera 50 PV no início do turno; perícias de FOR/VIG/PRE +35, demais +25).",
          "desc": "*Ardiloso* (pode escolher não ativar PP); *Decepar Máscara* (única coisa capaz de resolver o Enigma de Medo da Máscara do Desespero); *Potência de Sangue* (recupera 50 PV no início do turno; perícias de FOR/VIG/PRE +35, demais +25)."
        },
        {
          "id": "ab_4_o_diabo",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Explodir em Sangue* (Livre, até 2x/turno: ao causar dano com arma sangrenta ou tocar ferida, causa 10d6 Sangue); *Sangrar* (L8476+L8492, Livre: ao acertar chifre, prende no alvo causando vulnerabilidade a Sangue; remover gasta padrão e causa 8d8 Sangue; chifre regenera no início do turno); *Transportar pelo Sangue* (Movimento: teletransporta para grande quantidade de sangue exposta ou adjacente a machucado/morrendo); *Senhor do Sangue* (Padrão, 1x/cena: invoca/controla criaturas de Sangue somando até VD 400 em alcance médio); *Pacto* (Padrão: se aceito, alvo sofre 10d6 mental e se enlouquecer vira servo obcecado); *Desejos de Sangue* (Completa: todos em alcance médio atacam outro personagem em alcance curto à escolha do Diabo com maior potencial de dano sem rituais; Von DT 45 evita e imune na cena).",
          "desc": "*Explodir em Sangue* (Livre, até 2x/turno: ao causar dano com arma sangrenta ou tocar ferida, causa 10d6 Sangue); *Sangrar* (L8476+L8492, Livre: ao acertar chifre, prende no alvo causando vulnerabilidade a Sangue; remover gasta padrão e causa 8d8 Sangue; chifre regenera no início do turno); *Transportar pelo Sangue* (Movimento: teletransporta para grande quantidade de sangue exposta ou adjacente a machucado/morrendo); *Senhor do Sangue* (Padrão, 1x/cena: invoca/controla criaturas de Sangue somando até VD 400 em alcance médio); *Pacto* (Padrão: se aceito, alvo sofre 10d6 mental e se enlouquecer vira servo obcecado); *Desejos de Sangue* (Completa: todos em alcance médio atacam outro personagem em alcance curto à escolha do Diabo com maior potencial de dano sem rituais; Von DT 45 evita e imune na cena)."
        },
        {
          "id": "ab_enigma_o_diabo",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Resolvido apenas pelo Deus da Morte (*Destruir o Diabo*). Quando resolvido, perde imunidade a dano e seus bônus de resistência caem para +25.",
          "desc": "Resolvido apenas pelo Deus da Morte (*Destruir o Diabo*). Quando resolvido, perde imunidade a dano e seus bônus de resistência caem para +25."
        }
      ],
      "image": "assets/thumbnails/o_diabo.webp",
      "sheetPictureURL": "assets/thumbnails/o_diabo.webp",
      "bioText": "Relíquia (Sangue • Grande • VD 400). Defesa 66, PV 1666 (Machucado 833). RD: Balístico, impacto e perfuração 20. Possui Enigma de Medo.",
      "description": {
        "history": "Relíquia (Sangue • Grande • VD 400). Defesa 66, PV 1666 (Machucado 833). RD: Balístico, impacto e perfuração 20. Possui Enigma de Medo.",
        "anotation": "Resolvido apenas pelo Deus da Morte (*Destruir o Diabo*). Quando resolvido, perde imunidade a dano e seus bônus de resistência caem para +25."
      }
    },
    {
      "id": "aracnasita",
      "catalogIndex": 13,
      "name": "Aracnasita",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 80,
      "threat": "VD 80",
      "nex": "VD 80",
      "element": "Morte",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 80",
      "hp": 140,
      "max_hp": 140,
      "currentPv": 140,
      "maxPv": 140,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 23,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "4d6",
        "nexImmune": "40%"
      },
      "enigmaOfFear": "Ao sofrer dano de fogo, perde imunidade a dano até o início do próximo turno dela.",
      "immunitiesText": "Dano (exceto fogo)",
      "resistancesText": "",
      "vulnerabilitiesText": "Energia",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 2,
        "int": 1,
        "pre": 1,
        "con": 2,
        "AGI": 3,
        "FOR": 2,
        "INT": 1,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "8",
          "bonus": 8,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+10",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+15 • Dano: 2d10+10 perfuração",
          "desc": "Teste: 2d20+15 • Dano: 2d10+10 perfuração"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_aracnasita",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune)."
        },
        {
          "id": "ab_def_aracnasita",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano (exceto fogo) • Vulnerabilidades: Energia",
          "desc": "Imunidades: Dano (exceto fogo) • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_aracnasita",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Percepção Tátil* (percebe tudo na teia, ignora penalidades de visão/sentidos).",
          "desc": "*Percepção Tátil* (percebe tudo na teia, ignora penalidades de visão/sentidos)."
        },
        {
          "id": "ab_4_aracnasita",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Estacar* (Livre: ao causar dano com mordida, +1d10 Morte + agarrado, solta com padrão Atletismo DT 20); *Desovar Aranhas* (Reação, 1x/cena ao ficar machucada: 1º turno curto 2d6 mental Von DT 15 metade; 2º turno curto 2d8 Morte Fort DT 15 metade; 3º turno expande p/ médio; 4º turno morto em médio vira nova aracnasita 70 PV sem Desovar); *Disparar Teia* (Movimento: área 3m em curto, agarrado Ref DT 20 evita, início do turno 2d8+10 Morte; destrói com 15 corte ou padrão Atletismo DT 20).",
          "desc": "*Estacar* (Livre: ao causar dano com mordida, +1d10 Morte + agarrado, solta com padrão Atletismo DT 20); *Desovar Aranhas* (Reação, 1x/cena ao ficar machucada: 1º turno curto 2d6 mental Von DT 15 metade; 2º turno curto 2d8 Morte Fort DT 15 metade; 3º turno expande p/ médio; 4º turno morto em médio vira nova aracnasita 70 PV sem Desovar); *Disparar Teia* (Movimento: área 3m em curto, agarrado Ref DT 20 evita, início do turno 2d8+10 Morte; destrói com 15 corte ou padrão Atletismo DT 20)."
        },
        {
          "id": "ab_enigma_aracnasita",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Ao sofrer dano de fogo, perde imunidade a dano até o início do próximo turno dela.",
          "desc": "Ao sofrer dano de fogo, perde imunidade a dano até o início do próximo turno dela."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_aracnasita",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune)."
        },
        {
          "id": "ab_def_aracnasita",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano (exceto fogo) • Vulnerabilidades: Energia",
          "desc": "Imunidades: Dano (exceto fogo) • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_aracnasita",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Percepção Tátil* (percebe tudo na teia, ignora penalidades de visão/sentidos).",
          "desc": "*Percepção Tátil* (percebe tudo na teia, ignora penalidades de visão/sentidos)."
        },
        {
          "id": "ab_4_aracnasita",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Estacar* (Livre: ao causar dano com mordida, +1d10 Morte + agarrado, solta com padrão Atletismo DT 20); *Desovar Aranhas* (Reação, 1x/cena ao ficar machucada: 1º turno curto 2d6 mental Von DT 15 metade; 2º turno curto 2d8 Morte Fort DT 15 metade; 3º turno expande p/ médio; 4º turno morto em médio vira nova aracnasita 70 PV sem Desovar); *Disparar Teia* (Movimento: área 3m em curto, agarrado Ref DT 20 evita, início do turno 2d8+10 Morte; destrói com 15 corte ou padrão Atletismo DT 20).",
          "desc": "*Estacar* (Livre: ao causar dano com mordida, +1d10 Morte + agarrado, solta com padrão Atletismo DT 20); *Desovar Aranhas* (Reação, 1x/cena ao ficar machucada: 1º turno curto 2d6 mental Von DT 15 metade; 2º turno curto 2d8 Morte Fort DT 15 metade; 3º turno expande p/ médio; 4º turno morto em médio vira nova aracnasita 70 PV sem Desovar); *Disparar Teia* (Movimento: área 3m em curto, agarrado Ref DT 20 evita, início do turno 2d8+10 Morte; destrói com 15 corte ou padrão Atletismo DT 20)."
        },
        {
          "id": "ab_enigma_aracnasita",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Ao sofrer dano de fogo, perde imunidade a dano até o início do próximo turno dela.",
          "desc": "Ao sofrer dano de fogo, perde imunidade a dano até o início do próximo turno dela."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Grande • VD 80). Defesa 23, PV 140 (Machucado 70). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Morte • Grande • VD 80). Defesa 23, PV 140 (Machucado 70). Possui Enigma de Medo.",
        "anotation": "Ao sofrer dano de fogo, perde imunidade a dano até o início do próximo turno dela."
      }
    },
    {
      "id": "carnical_preto_da_morte",
      "catalogIndex": 14,
      "name": "Carniçal Preto da Morte",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 200,
      "threat": "VD 200",
      "nex": "VD 200",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 200",
      "hp": 400,
      "max_hp": 400,
      "currentPv": 400,
      "maxPv": 400,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 38,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 30,
        "damage": "6d6",
        "nexImmune": "65%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "Dano balístico",
      "resistancesText": "Corte, impacto e perfuração 10; Morte 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto e perfuração 10; Morte 20",
      "attributes": {
        "dex": 4,
        "str": 4,
        "int": 3,
        "pre": 3,
        "con": 3,
        "AGI": 4,
        "FOR": 4,
        "INT": 3,
        "PRE": 3,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garra da Morte (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+20",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+25 • Dano: 4d10+20 Morte",
          "desc": "Teste: 4d20+25 • Dano: 4d10+20 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_carnical_preto_da_morte",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune)."
        },
        {
          "id": "ab_def_carnical_preto_da_morte",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano balístico • Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Dano balístico • Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_carnical_preto_da_morte",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Físico Paranormal* (salta dobro); *Instinto Mortal* (machucado: usa Hipnose como livre no início do turno + 1 garra extra se atacar mesmo alvo com as 2); *Corpo Fechado* (mirar na cabeça ignora imunidade balística).",
          "desc": "*Físico Paranormal* (salta dobro); *Instinto Mortal* (machucado: usa Hipnose como livre no início do turno + 1 garra extra se atacar mesmo alvo com as 2); *Corpo Fechado* (mirar na cabeça ignora imunidade balística)."
        },
        {
          "id": "ab_4_carnical_preto_da_morte",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Pancada Poderosa* (Reação: crítico empurra 6m, colisão 4d6 impacto); *Comando* (Movimento: curto Von DT 29 evita, efeito básico de *Perturbação*); *Hipnose* (Padrão: curto Von DT 29 evita, controla até 3 alvos; repete Von fim do turno com +1 cumulativo; alvo enlouquecendo falha auto permanente); *Reanimar Corpos* (Completa, 1x/cena: 2d4+2 corpos em médio viram Esqueletos de Lodo).",
          "desc": "*Pancada Poderosa* (Reação: crítico empurra 6m, colisão 4d6 impacto); *Comando* (Movimento: curto Von DT 29 evita, efeito básico de *Perturbação*); *Hipnose* (Padrão: curto Von DT 29 evita, controla até 3 alvos; repete Von fim do turno com +1 cumulativo; alvo enlouquecendo falha auto permanente); *Reanimar Corpos* (Completa, 1x/cena: 2d4+2 corpos em médio viram Esqueletos de Lodo)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_carnical_preto_da_morte",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune)."
        },
        {
          "id": "ab_def_carnical_preto_da_morte",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano balístico • Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Dano balístico • Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_carnical_preto_da_morte",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Físico Paranormal* (salta dobro); *Instinto Mortal* (machucado: usa Hipnose como livre no início do turno + 1 garra extra se atacar mesmo alvo com as 2); *Corpo Fechado* (mirar na cabeça ignora imunidade balística).",
          "desc": "*Físico Paranormal* (salta dobro); *Instinto Mortal* (machucado: usa Hipnose como livre no início do turno + 1 garra extra se atacar mesmo alvo com as 2); *Corpo Fechado* (mirar na cabeça ignora imunidade balística)."
        },
        {
          "id": "ab_4_carnical_preto_da_morte",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Pancada Poderosa* (Reação: crítico empurra 6m, colisão 4d6 impacto); *Comando* (Movimento: curto Von DT 29 evita, efeito básico de *Perturbação*); *Hipnose* (Padrão: curto Von DT 29 evita, controla até 3 alvos; repete Von fim do turno com +1 cumulativo; alvo enlouquecendo falha auto permanente); *Reanimar Corpos* (Completa, 1x/cena: 2d4+2 corpos em médio viram Esqueletos de Lodo).",
          "desc": "*Pancada Poderosa* (Reação: crítico empurra 6m, colisão 4d6 impacto); *Comando* (Movimento: curto Von DT 29 evita, efeito básico de *Perturbação*); *Hipnose* (Padrão: curto Von DT 29 evita, controla até 3 alvos; repete Von fim do turno com +1 cumulativo; alvo enlouquecendo falha auto permanente); *Reanimar Corpos* (Completa, 1x/cena: 2d4+2 corpos em médio viram Esqueletos de Lodo)."
        }
      ],
      "image": "assets/thumbnails/carnical_preto_da_morte.webp",
      "sheetPictureURL": "assets/thumbnails/carnical_preto_da_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 200). Defesa 38, PV 400 (Machucado 200). RD: Corte, impacto e perfuração 10; Morte 20.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 200). Defesa 38, PV 400 (Machucado 200). RD: Corte, impacto e perfuração 10; Morte 20.",
        "anotation": ""
      }
    },
    {
      "id": "ceifador_espiral",
      "catalogIndex": 15,
      "name": "Ceifador Espiral",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 380,
      "threat": "VD 380",
      "nex": "VD 380",
      "element": "Morte",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 380",
      "hp": 999,
      "max_hp": 999,
      "currentPv": 999,
      "maxPv": 999,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 58,
      "movement": "15m (10q)",
      "speed": "15m (10q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "9d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Transformar a espiral em linha. Quando resolvido, perde RD 50 e Terras Desoladas volta a terreno normal no fim do próximo turno.",
      "immunitiesText": "Condições de paralisia, efeitos e dano de Morte",
      "resistancesText": "Dano 50",
      "vulnerabilitiesText": "Energia",
      "resistances": "Dano 50",
      "attributes": {
        "dex": 5,
        "str": 5,
        "int": 5,
        "pre": 5,
        "con": 5,
        "AGI": 5,
        "FOR": 5,
        "INT": 5,
        "PRE": 5,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Foice da Morte (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "5d10+20",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 5d10+20 Morte",
          "desc": "Teste: 5d20+40 • Dano: 5d10+20 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_ceifador_espiral",
          "name": "👁️ Presença Perturbadora (DT 45 • 9d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_ceifador_espiral",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, efeitos e dano de Morte • Resistências (RD): Dano 50 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Condições de paralisia, efeitos e dano de Morte • Resistências (RD): Dano 50 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_ceifador_espiral",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Decepar* (crítico de foice reduz alvo a 25 PV e drena 1 FOR/AGI/VIG permanente, ou mata se <=25 PV; ao matar ganha 50 PV temp e +1d10 dano na foice na cena).",
          "desc": "*Decepar* (crítico de foice reduz alvo a 25 PV e drena 1 FOR/AGI/VIG permanente, ou mata se <=25 PV; ao matar ganha 50 PV temp e +1d10 dano na foice na cena)."
        },
        {
          "id": "ab_4_ceifador_espiral",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Transporte pelo Pó* (Movimento: dentro de Cinzas das Terras Desoladas teletransporta e faz 1 ataque de foice livre); *Contemplar a Espiral* (Completa: médio visível 10d10+30 mental, Von DT 43 metade; quem sofrer dano fica imune na cena); *Cinzas das Terras Desoladas* (Completa: longo 10d10+20 Morte + enjoado, Fort DT 43 metade/evita; terminar turno na área causa 20 Morte).",
          "desc": "*Transporte pelo Pó* (Movimento: dentro de Cinzas das Terras Desoladas teletransporta e faz 1 ataque de foice livre); *Contemplar a Espiral* (Completa: médio visível 10d10+30 mental, Von DT 43 metade; quem sofrer dano fica imune na cena); *Cinzas das Terras Desoladas* (Completa: longo 10d10+20 Morte + enjoado, Fort DT 43 metade/evita; terminar turno na área causa 20 Morte)."
        },
        {
          "id": "ab_enigma_ceifador_espiral",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Transformar a espiral em linha. Quando resolvido, perde RD 50 e Terras Desoladas volta a terreno normal no fim do próximo turno.",
          "desc": "Transformar a espiral em linha. Quando resolvido, perde RD 50 e Terras Desoladas volta a terreno normal no fim do próximo turno."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_ceifador_espiral",
          "name": "👁️ Presença Perturbadora (DT 45 • 9d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_ceifador_espiral",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, efeitos e dano de Morte • Resistências (RD): Dano 50 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Condições de paralisia, efeitos e dano de Morte • Resistências (RD): Dano 50 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_ceifador_espiral",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Decepar* (crítico de foice reduz alvo a 25 PV e drena 1 FOR/AGI/VIG permanente, ou mata se <=25 PV; ao matar ganha 50 PV temp e +1d10 dano na foice na cena).",
          "desc": "*Decepar* (crítico de foice reduz alvo a 25 PV e drena 1 FOR/AGI/VIG permanente, ou mata se <=25 PV; ao matar ganha 50 PV temp e +1d10 dano na foice na cena)."
        },
        {
          "id": "ab_4_ceifador_espiral",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Transporte pelo Pó* (Movimento: dentro de Cinzas das Terras Desoladas teletransporta e faz 1 ataque de foice livre); *Contemplar a Espiral* (Completa: médio visível 10d10+30 mental, Von DT 43 metade; quem sofrer dano fica imune na cena); *Cinzas das Terras Desoladas* (Completa: longo 10d10+20 Morte + enjoado, Fort DT 43 metade/evita; terminar turno na área causa 20 Morte).",
          "desc": "*Transporte pelo Pó* (Movimento: dentro de Cinzas das Terras Desoladas teletransporta e faz 1 ataque de foice livre); *Contemplar a Espiral* (Completa: médio visível 10d10+30 mental, Von DT 43 metade; quem sofrer dano fica imune na cena); *Cinzas das Terras Desoladas* (Completa: longo 10d10+20 Morte + enjoado, Fort DT 43 metade/evita; terminar turno na área causa 20 Morte)."
        },
        {
          "id": "ab_enigma_ceifador_espiral",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Transformar a espiral em linha. Quando resolvido, perde RD 50 e Terras Desoladas volta a terreno normal no fim do próximo turno.",
          "desc": "Transformar a espiral em linha. Quando resolvido, perde RD 50 e Terras Desoladas volta a terreno normal no fim do próximo turno."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Grande • VD 380). Defesa 58, PV 999 (Machucado 499). RD: Dano 50. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Morte • Grande • VD 380). Defesa 58, PV 999 (Machucado 499). RD: Dano 50. Possui Enigma de Medo.",
        "anotation": "Transformar a espiral em linha. Quando resolvido, perde RD 50 e Terras Desoladas volta a terreno normal no fim do próximo turno."
      }
    },
    {
      "id": "enraizado",
      "catalogIndex": 16,
      "name": "Enraizado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 120,
      "threat": "VD 120",
      "nex": "VD 120",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 120",
      "hp": 140,
      "max_hp": 140,
      "currentPv": 140,
      "maxPv": 140,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 28,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "4d6",
        "nexImmune": "50%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Corte, impacto e perfuração 10; Morte 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto e perfuração 10; Morte 20",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 1,
        "pre": 1,
        "con": 3,
        "AGI": 3,
        "FOR": 3,
        "INT": 1,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Punho Espinhento (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+8+2d12",
          "damageType": "impacto + 2d12 Morte",
          "damage_type": "impacto + 2d12 Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 2d8+8 impacto + 2d12 Morte",
          "desc": "Teste: 3d20+15 • Dano: 2d8+8 impacto + 2d12 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_enraizado",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_enraizado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_enraizado",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Imortalidade* (ao morrer vira poça, retorna em 1d2 rodadas com 70 PV; 20 dano fogo/Energia somados na poça destrói); *Veneno Pútrido* (1ª vez na cena que sofrer dano do punho fica envenenado: início do turno Fort DT 23 ou 4d12 Morte; se passar cura).",
          "desc": "*Imortalidade* (ao morrer vira poça, retorna em 1d2 rodadas com 70 PV; 20 dano fogo/Energia somados na poça destrói); *Veneno Pútrido* (1ª vez na cena que sofrer dano do punho fica envenenado: início do turno Fort DT 23 ou 4d12 Morte; se passar cura)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_enraizado",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_enraizado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_enraizado",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Imortalidade* (ao morrer vira poça, retorna em 1d2 rodadas com 70 PV; 20 dano fogo/Energia somados na poça destrói); *Veneno Pútrido* (1ª vez na cena que sofrer dano do punho fica envenenado: início do turno Fort DT 23 ou 4d12 Morte; se passar cura).",
          "desc": "*Imortalidade* (ao morrer vira poça, retorna em 1d2 rodadas com 70 PV; 20 dano fogo/Energia somados na poça destrói); *Veneno Pútrido* (1ª vez na cena que sofrer dano do punho fica envenenado: início do turno Fort DT 23 ou 4d12 Morte; se passar cura)."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 120). Defesa 28, PV 140 (Machucado 70). RD: Corte, impacto e perfuração 10; Morte 20.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 120). Defesa 28, PV 140 (Machucado 70). RD: Corte, impacto e perfuração 10; Morte 20.",
        "anotation": ""
      }
    },
    {
      "id": "escutado",
      "catalogIndex": 17,
      "name": "Escutado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 160,
      "threat": "VD 160",
      "nex": "VD 160",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 160",
      "hp": 290,
      "max_hp": 290,
      "currentPv": 290,
      "maxPv": 290,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 29,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 25,
        "damage": "4d8",
        "nexImmune": "55%"
      },
      "enigmaOfFear": "Expor o Escutado a uma parte completa da melodia proibida (*Spiralem Melodiam*) para derrotá-lo.",
      "immunitiesText": "Dano",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 4,
        "str": 3,
        "int": 1,
        "pre": 2,
        "con": 3,
        "AGI": 4,
        "FOR": 3,
        "INT": 1,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 20,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d6+10",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+20 • Dano: 3d6+10 perfuração",
          "desc": "Teste: 3d20+20 • Dano: 3d6+10 perfuração"
        },
        {
          "id": "atk_2",
          "name": "Cabeça Arremessada (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d10+10",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 4d20+15 • Dano: 1d10+10 impacto",
          "desc": "Teste: 4d20+15 • Dano: 1d10+10 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_escutado",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune)."
        },
        {
          "id": "ab_def_escutado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano",
          "desc": "Imunidades: Dano"
        },
        {
          "id": "ab_3_escutado",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Multiplicação Melódica* (início do turno, se ouvindo *Spiralem Melodiam*, cria cópia em curto com 145 PV e sem imunidade a dano; cópias também multiplicam).",
          "desc": "*Multiplicação Melódica* (início do turno, se ouvindo *Spiralem Melodiam*, cria cópia em curto com 145 PV e sem imunidade a dano; cópias também multiplicam)."
        },
        {
          "id": "ab_4_escutado",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Vomitar Lodo* (Movimento, 1x/cena na 1ª rod de cada cópia: curto 4d10+10 Morte + lento na cena; Ref DT 25 metade/evita).",
          "desc": "*Vomitar Lodo* (Movimento, 1x/cena na 1ª rod de cada cópia: curto 4d10+10 Morte + lento na cena; Ref DT 25 metade/evita)."
        },
        {
          "id": "ab_enigma_escutado",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Expor o Escutado a uma parte completa da melodia proibida (*Spiralem Melodiam*) para derrotá-lo.",
          "desc": "Expor o Escutado a uma parte completa da melodia proibida (*Spiralem Melodiam*) para derrotá-lo."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_escutado",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune)."
        },
        {
          "id": "ab_def_escutado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano",
          "desc": "Imunidades: Dano"
        },
        {
          "id": "ab_3_escutado",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Multiplicação Melódica* (início do turno, se ouvindo *Spiralem Melodiam*, cria cópia em curto com 145 PV e sem imunidade a dano; cópias também multiplicam).",
          "desc": "*Multiplicação Melódica* (início do turno, se ouvindo *Spiralem Melodiam*, cria cópia em curto com 145 PV e sem imunidade a dano; cópias também multiplicam)."
        },
        {
          "id": "ab_4_escutado",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Vomitar Lodo* (Movimento, 1x/cena na 1ª rod de cada cópia: curto 4d10+10 Morte + lento na cena; Ref DT 25 metade/evita).",
          "desc": "*Vomitar Lodo* (Movimento, 1x/cena na 1ª rod de cada cópia: curto 4d10+10 Morte + lento na cena; Ref DT 25 metade/evita)."
        },
        {
          "id": "ab_enigma_escutado",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Expor o Escutado a uma parte completa da melodia proibida (*Spiralem Melodiam*) para derrotá-lo.",
          "desc": "Expor o Escutado a uma parte completa da melodia proibida (*Spiralem Melodiam*) para derrotá-lo."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 160). Defesa 29, PV 290 (Machucado 145). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 160). Defesa 29, PV 290 (Machucado 145). Possui Enigma de Medo.",
        "anotation": "Expor o Escutado a uma parte completa da melodia proibida (*Spiralem Melodiam*) para derrotá-lo."
      }
    },
    {
      "id": "esqueleto_de_lodo",
      "catalogIndex": 18,
      "name": "Esqueleto de Lodo",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 20",
      "hp": 40,
      "max_hp": 40,
      "currentPv": 40,
      "maxPv": 40,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 14,
      "movement": "6m (4q)",
      "speed": "6m (4q)",
      "disturbingPresence": {
        "dt": 14,
        "damage": "2d4",
        "nexImmune": "25%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Corte, impacto e perfuração 5; Morte 10",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto e perfuração 5; Morte 10",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 0,
        "pre": 1,
        "con": 1,
        "AGI": 2,
        "FOR": 2,
        "INT": 0,
        "PRE": 1,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+2",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 2d6+2 corte",
          "desc": "Teste: 2d20+5 • Dano: 2d6+2 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_esqueleto_de_lodo",
          "name": "👁️ Presença Perturbadora (DT 14 • 2d4 mental)",
          "cost": "DT 14",
          "description": "Vontade DT 14 evita metade de 2d4 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 14 evita metade de 2d4 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_esqueleto_de_lodo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_esqueleto_de_lodo",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Imortalidade* (poça retorna em 1d3 rodadas com 20 PV; qualquer dano de fogo ou Energia na poça destrói).",
          "desc": "*Imortalidade* (poça retorna em 1d3 rodadas com 20 PV; qualquer dano de fogo ou Energia na poça destrói)."
        },
        {
          "id": "ab_4_esqueleto_de_lodo",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Espiral de Lodo* (Completa: linha de 9m, 2d10 Morte, Ref DT 14 metade).",
          "desc": "*Espiral de Lodo* (Completa: linha de 9m, 2d10 Morte, Ref DT 14 metade)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_esqueleto_de_lodo",
          "name": "👁️ Presença Perturbadora (DT 14 • 2d4 mental)",
          "cost": "DT 14",
          "description": "Vontade DT 14 evita metade de 2d4 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 14 evita metade de 2d4 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_esqueleto_de_lodo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_esqueleto_de_lodo",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Imortalidade* (poça retorna em 1d3 rodadas com 20 PV; qualquer dano de fogo ou Energia na poça destrói).",
          "desc": "*Imortalidade* (poça retorna em 1d3 rodadas com 20 PV; qualquer dano de fogo ou Energia na poça destrói)."
        },
        {
          "id": "ab_4_esqueleto_de_lodo",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Espiral de Lodo* (Completa: linha de 9m, 2d10 Morte, Ref DT 14 metade).",
          "desc": "*Espiral de Lodo* (Completa: linha de 9m, 2d10 Morte, Ref DT 14 metade)."
        }
      ],
      "image": "assets/thumbnails/esqueleto_de_lodo.png",
      "sheetPictureURL": "assets/thumbnails/esqueleto_de_lodo.png",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 20). Defesa 14, PV 40 (Machucado 20). RD: Corte, impacto e perfuração 5; Morte 10.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 20). Defesa 14, PV 40 (Machucado 20). RD: Corte, impacto e perfuração 5; Morte 10.",
        "anotation": ""
      }
    },
    {
      "id": "marionete",
      "catalogIndex": 19,
      "name": "Marionete",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 280,
      "threat": "VD 280",
      "nex": "VD 280",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 280",
      "hp": 700,
      "max_hp": 700,
      "currentPv": 700,
      "maxPv": 700,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 40,
      "movement": "6m (4q)",
      "speed": "6m (4q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "8d6",
        "nexImmune": "85%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Corte, impacto, perfuração e Morte 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto, perfuração e Morte 20",
      "attributes": {
        "dex": 3,
        "str": 5,
        "int": 1,
        "pre": 5,
        "con": 2,
        "AGI": 3,
        "FOR": 5,
        "INT": 1,
        "PRE": 5,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Foice Óssea (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "10d8+10",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+30 • Dano: 10d8+10 Morte",
          "desc": "Teste: 5d20+30 • Dano: 10d8+10 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_marionete",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune)."
        },
        {
          "id": "ab_def_marionete",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_marionete",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Momento Passivo* (deslocamento não reduz, ignora terreno difícil e efeitos de chão).",
          "desc": "*Momento Passivo* (deslocamento não reduz, ignora terreno difícil e efeitos de chão)."
        },
        {
          "id": "ab_4_marionete",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Reflexos Guiados por Corda* (Reação, 1x/rod: ser fica adjacente -> 1 ataque de foice); *Ironia do Destino* (Completa: 2 ataques de foice; se acertar o 2º, agarra e move 6m; enquanto agarrar, divide todo dano sofrido metade/metade com o agarrado).",
          "desc": "*Reflexos Guiados por Corda* (Reação, 1x/rod: ser fica adjacente -> 1 ataque de foice); *Ironia do Destino* (Completa: 2 ataques de foice; se acertar o 2º, agarra e move 6m; enquanto agarrar, divide todo dano sofrido metade/metade com o agarrado)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_marionete",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune)."
        },
        {
          "id": "ab_def_marionete",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_marionete",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Momento Passivo* (deslocamento não reduz, ignora terreno difícil e efeitos de chão).",
          "desc": "*Momento Passivo* (deslocamento não reduz, ignora terreno difícil e efeitos de chão)."
        },
        {
          "id": "ab_4_marionete",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Reflexos Guiados por Corda* (Reação, 1x/rod: ser fica adjacente -> 1 ataque de foice); *Ironia do Destino* (Completa: 2 ataques de foice; se acertar o 2º, agarra e move 6m; enquanto agarrar, divide todo dano sofrido metade/metade com o agarrado).",
          "desc": "*Reflexos Guiados por Corda* (Reação, 1x/rod: ser fica adjacente -> 1 ataque de foice); *Ironia do Destino* (Completa: 2 ataques de foice; se acertar o 2º, agarra e move 6m; enquanto agarrar, divide todo dano sofrido metade/metade com o agarrado)."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 280). Defesa 40, PV 700 (Machucado 350). RD: Corte, impacto, perfuração e Morte 20.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 280). Defesa 40, PV 700 (Machucado 350). RD: Corte, impacto, perfuração e Morte 20.",
        "anotation": ""
      }
    },
    {
      "id": "mumia_xipofaga",
      "catalogIndex": 20,
      "name": "Múmia Xipófaga",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 240,
      "threat": "VD 240",
      "nex": "VD 240",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 240",
      "hp": 400,
      "max_hp": 400,
      "currentPv": 400,
      "maxPv": 400,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 35,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 30,
        "damage": "6d8",
        "nexImmune": "75%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Corte, impacto e perfuração 10; Morte 20",
      "vulnerabilitiesText": "Energia, fogo",
      "resistances": "Corte, impacto e perfuração 10; Morte 20",
      "attributes": {
        "dex": 5,
        "str": 4,
        "int": 2,
        "pre": 3,
        "con": 4,
        "AGI": 5,
        "FOR": 4,
        "INT": 2,
        "PRE": 3,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garra Enfaixada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+30",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+30 • Dano: 4d8+30 corte",
          "desc": "Teste: 4d20+30 • Dano: 4d8+30 corte"
        },
        {
          "id": "atk_2",
          "name": "Vomitar Lodo (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d6+30+3d8",
          "damageType": "Morte + 3d8 mental",
          "damage_type": "Morte + 3d8 mental",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 5d20+25 • Dano: 3d6+30 Morte + 3d8 mental",
          "desc": "Teste: 5d20+25 • Dano: 3d6+30 Morte + 3d8 mental"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_mumia_xipofaga",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d8 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune)."
        },
        {
          "id": "ab_def_mumia_xipofaga",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia, fogo",
          "desc": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia, fogo"
        },
        {
          "id": "ab_3_mumia_xipofaga",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Faixas da Permanência* (a 0 PV continua agindo até fim do próximo turno; morre se não terminar com >=1 PV).",
          "desc": "*Faixas da Permanência* (a 0 PV continua agindo até fim do próximo turno; morre se não terminar com >=1 PV)."
        },
        {
          "id": "ab_4_mumia_xipofaga",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrada Mumificadora* (Livre: ao acertar garra, agarrar 4d20+30; início do turno da vítima causa 4d8+30 Morte e cura a múmia igual; se 0 PV vira Esqueleto de Lodo); *Amalgamar* (Padrão, com 0 PV: funde com morto ou criatura de Morte adjacente, até 2x; cada vez cura 200 PV, +1 ataque de garra [x3, x4] e +5 dano [+5, +10]).",
          "desc": "*Agarrada Mumificadora* (Livre: ao acertar garra, agarrar 4d20+30; início do turno da vítima causa 4d8+30 Morte e cura a múmia igual; se 0 PV vira Esqueleto de Lodo); *Amalgamar* (Padrão, com 0 PV: funde com morto ou criatura de Morte adjacente, até 2x; cada vez cura 200 PV, +1 ataque de garra [x3, x4] e +5 dano [+5, +10])."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_mumia_xipofaga",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d8 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune)."
        },
        {
          "id": "ab_def_mumia_xipofaga",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia, fogo",
          "desc": "Resistências (RD): Corte, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia, fogo"
        },
        {
          "id": "ab_3_mumia_xipofaga",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Faixas da Permanência* (a 0 PV continua agindo até fim do próximo turno; morre se não terminar com >=1 PV).",
          "desc": "*Faixas da Permanência* (a 0 PV continua agindo até fim do próximo turno; morre se não terminar com >=1 PV)."
        },
        {
          "id": "ab_4_mumia_xipofaga",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrada Mumificadora* (Livre: ao acertar garra, agarrar 4d20+30; início do turno da vítima causa 4d8+30 Morte e cura a múmia igual; se 0 PV vira Esqueleto de Lodo); *Amalgamar* (Padrão, com 0 PV: funde com morto ou criatura de Morte adjacente, até 2x; cada vez cura 200 PV, +1 ataque de garra [x3, x4] e +5 dano [+5, +10]).",
          "desc": "*Agarrada Mumificadora* (Livre: ao acertar garra, agarrar 4d20+30; início do turno da vítima causa 4d8+30 Morte e cura a múmia igual; se 0 PV vira Esqueleto de Lodo); *Amalgamar* (Padrão, com 0 PV: funde com morto ou criatura de Morte adjacente, até 2x; cada vez cura 200 PV, +1 ataque de garra [x3, x4] e +5 dano [+5, +10])."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 240). Defesa 35, PV 400 (Machucado 200). RD: Corte, impacto e perfuração 10; Morte 20.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 240). Defesa 35, PV 400 (Machucado 200). RD: Corte, impacto e perfuração 10; Morte 20.",
        "anotation": ""
      }
    },
    {
      "id": "nidere",
      "catalogIndex": 21,
      "name": "Nidere",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 320,
      "threat": "VD 320",
      "nex": "VD 320",
      "element": "Morte",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 320",
      "hp": 800,
      "max_hp": 800,
      "currentPv": 800,
      "maxPv": 800,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 50,
      "movement": "24m (18q)",
      "speed": "24m (18q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "8d6",
        "nexImmune": "95%"
      },
      "enigmaOfFear": "Encontrar o covil sem o Nidere presente, decifrar a engenhoca de ossos e destruir a origem. Quando destruída, sofre -10 Defesa, -2d20 em resistências e perde *Regeneração Acelerada* e *Senso de Direção Perfeito*.",
      "immunitiesText": "",
      "resistancesText": "Corte, impacto, perfuração e Morte 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto, perfuração e Morte 20",
      "attributes": {
        "dex": 5,
        "str": 5,
        "int": 3,
        "pre": 4,
        "con": 5,
        "AGI": 5,
        "FOR": 5,
        "INT": 3,
        "PRE": 4,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "23",
          "bonus": 23,
          "otherBonus": 0
        },
        {
          "name": "Sobrevivência",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garra Invertida (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+40",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+35 • Dano: 4d10+40 Morte",
          "desc": "Teste: 5d20+35 • Dano: 4d10+40 Morte"
        },
        {
          "id": "atk_2",
          "name": "Mordida Invertida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12+40",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+35 • Dano: 4d12+40 Morte",
          "desc": "Teste: 5d20+35 • Dano: 4d12+40 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_nidere",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 95%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 95%+ imune)."
        },
        {
          "id": "ab_def_nidere",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_nidere",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Caçador Veloz* (sem penalidade em Furtividade no deslocamento normal); *Regeneração Acelerada* (Cura Acelerada 50; perde com Enigma); *Senso de Direção Perfeito* (+2d20 em Percepção e Sobrevivência já inclusos; perde com Enigma).",
          "desc": "*Caçador Veloz* (sem penalidade em Furtividade no deslocamento normal); *Regeneração Acelerada* (Cura Acelerada 50; perde com Enigma); *Senso de Direção Perfeito* (+2d20 em Percepção e Sobrevivência já inclusos; perde com Enigma)."
        },
        {
          "id": "ab_4_nidere",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Reverter* (Livre: dano da garra deixa enjoado até fim do próximo turno); *Rastrear e Abater* (Livre: +6d6 dano contra desprevenidos).",
          "desc": "*Reverter* (Livre: dano da garra deixa enjoado até fim do próximo turno); *Rastrear e Abater* (Livre: +6d6 dano contra desprevenidos)."
        },
        {
          "id": "ab_enigma_nidere",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Encontrar o covil sem o Nidere presente, decifrar a engenhoca de ossos e destruir a origem. Quando destruída, sofre -10 Defesa, -2d20 em resistências e perde *Regeneração Acelerada* e *Senso de Direção Perfeito*.",
          "desc": "Encontrar o covil sem o Nidere presente, decifrar a engenhoca de ossos e destruir a origem. Quando destruída, sofre -10 Defesa, -2d20 em resistências e perde *Regeneração Acelerada* e *Senso de Direção Perfeito*."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_nidere",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 95%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 95%+ imune)."
        },
        {
          "id": "ab_def_nidere",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_nidere",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Caçador Veloz* (sem penalidade em Furtividade no deslocamento normal); *Regeneração Acelerada* (Cura Acelerada 50; perde com Enigma); *Senso de Direção Perfeito* (+2d20 em Percepção e Sobrevivência já inclusos; perde com Enigma).",
          "desc": "*Caçador Veloz* (sem penalidade em Furtividade no deslocamento normal); *Regeneração Acelerada* (Cura Acelerada 50; perde com Enigma); *Senso de Direção Perfeito* (+2d20 em Percepção e Sobrevivência já inclusos; perde com Enigma)."
        },
        {
          "id": "ab_4_nidere",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Reverter* (Livre: dano da garra deixa enjoado até fim do próximo turno); *Rastrear e Abater* (Livre: +6d6 dano contra desprevenidos).",
          "desc": "*Reverter* (Livre: dano da garra deixa enjoado até fim do próximo turno); *Rastrear e Abater* (Livre: +6d6 dano contra desprevenidos)."
        },
        {
          "id": "ab_enigma_nidere",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Encontrar o covil sem o Nidere presente, decifrar a engenhoca de ossos e destruir a origem. Quando destruída, sofre -10 Defesa, -2d20 em resistências e perde *Regeneração Acelerada* e *Senso de Direção Perfeito*.",
          "desc": "Encontrar o covil sem o Nidere presente, decifrar a engenhoca de ossos e destruir a origem. Quando destruída, sofre -10 Defesa, -2d20 em resistências e perde *Regeneração Acelerada* e *Senso de Direção Perfeito*."
        }
      ],
      "image": "assets/thumbnails/nidere.webp",
      "sheetPictureURL": "assets/thumbnails/nidere.webp",
      "bioText": "Criatura Paranormal (Morte • Grande • VD 320). Defesa 50, PV 800 (Machucado 400). RD: Corte, impacto, perfuração e Morte 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Morte • Grande • VD 320). Defesa 50, PV 800 (Machucado 400). RD: Corte, impacto, perfuração e Morte 20. Possui Enigma de Medo.",
        "anotation": "Encontrar o covil sem o Nidere presente, decifrar a engenhoca de ossos e destruir a origem. Quando destruída, sofre -10 Defesa, -2d20 em resistências e perde *Regeneração Acelerada* e *Senso de Direção Perfeito*."
      }
    },
    {
      "id": "sempiternal",
      "catalogIndex": 22,
      "name": "Sempiternal",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 360,
      "threat": "VD 360",
      "nex": "VD 360",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 360",
      "hp": 990,
      "max_hp": 990,
      "currentPv": 990,
      "maxPv": 990,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 53,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "8d8",
        "nexImmune": null
      },
      "enigmaOfFear": null,
      "immunitiesText": "Condições de paralisia, dano e efeitos de Morte",
      "resistancesText": "Corte, impacto e perfuração 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto e perfuração 20",
      "attributes": {
        "dex": 5,
        "str": 5,
        "int": 4,
        "pre": 5,
        "con": 4,
        "AGI": 5,
        "FOR": 5,
        "INT": 4,
        "PRE": 5,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Dedos Alongados (x4)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10",
          "damageType": "Morte + envelhecimento",
          "damage_type": "Morte + envelhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 4d10 Morte + envelhecimento",
          "desc": "Teste: 5d20+40 • Dano: 4d10 Morte + envelhecimento"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_sempiternal",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_sempiternal",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_sempiternal",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Toque Acelerador* (cada acerto de dedos envelhece 1d10 anos: >=20 fraco, >=40 debilitado, >=60 morre; afinidade com Morte é imune).",
          "desc": "*Toque Acelerador* (cada acerto de dedos envelhece 1d10 anos: >=20 fraco, >=40 debilitado, >=60 morre; afinidade com Morte é imune)."
        },
        {
          "id": "ab_4_sempiternal",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Correntes de Lodo* (Movimento: área alcance médio 20d6 Morte, Fort DT 40 metade; se ficar machucado ganha vulnerabilidade a Morte na cena; se cair a 0 PV vira Enraizado).",
          "desc": "*Correntes de Lodo* (Movimento: área alcance médio 20d6 Morte, Fort DT 40 metade; se ficar machucado ganha vulnerabilidade a Morte na cena; se cair a 0 PV vira Enraizado)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_sempiternal",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_sempiternal",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_sempiternal",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Toque Acelerador* (cada acerto de dedos envelhece 1d10 anos: >=20 fraco, >=40 debilitado, >=60 morre; afinidade com Morte é imune).",
          "desc": "*Toque Acelerador* (cada acerto de dedos envelhece 1d10 anos: >=20 fraco, >=40 debilitado, >=60 morre; afinidade com Morte é imune)."
        },
        {
          "id": "ab_4_sempiternal",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Correntes de Lodo* (Movimento: área alcance médio 20d6 Morte, Fort DT 40 metade; se ficar machucado ganha vulnerabilidade a Morte na cena; se cair a 0 PV vira Enraizado).",
          "desc": "*Correntes de Lodo* (Movimento: área alcance médio 20d6 Morte, Fort DT 40 metade; se ficar machucado ganha vulnerabilidade a Morte na cena; se cair a 0 PV vira Enraizado)."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 360). Defesa 53, PV 990 (Machucado 495). RD: Corte, impacto e perfuração 20.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 360). Defesa 53, PV 990 (Machucado 495). RD: Corte, impacto e perfuração 20.",
        "anotation": ""
      }
    },
    {
      "id": "succ",
      "catalogIndex": 23,
      "name": "Succ",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 40",
      "hp": 65,
      "max_hp": 65,
      "currentPv": 65,
      "maxPv": 65,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 20,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "3d6",
        "nexImmune": "30%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Corte, impacto e perfuração 5; Morte 10",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto e perfuração 5; Morte 10",
      "attributes": {
        "dex": 4,
        "str": 2,
        "int": 0,
        "pre": 1,
        "con": 1,
        "AGI": 4,
        "FOR": 2,
        "INT": 0,
        "PRE": 1,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+2",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+10 • Dano: 2d8+2 perfuração",
          "desc": "Teste: 4d20+10 • Dano: 2d8+2 perfuração"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_succ",
          "name": "👁️ Presença Perturbadora (DT 15 • 3d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_succ",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_succ",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Sucção* (Livre: ao acertar mordida, prende no rosto; Fort DT 17 solta, falha = inconsciente e reduzido a 0 PV/morrendo no início do próximo turno do succ; solta se sofrer >=10 dano na mesma rodada).",
          "desc": "*Sucção* (Livre: ao acertar mordida, prende no rosto; Fort DT 17 solta, falha = inconsciente e reduzido a 0 PV/morrendo no início do próximo turno do succ; solta se sofrer >=10 dano na mesma rodada)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_succ",
          "name": "👁️ Presença Perturbadora (DT 15 • 3d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_succ",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_succ",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Sucção* (Livre: ao acertar mordida, prende no rosto; Fort DT 17 solta, falha = inconsciente e reduzido a 0 PV/morrendo no início do próximo turno do succ; solta se sofrer >=10 dano na mesma rodada).",
          "desc": "*Sucção* (Livre: ao acertar mordida, prende no rosto; Fort DT 17 solta, falha = inconsciente e reduzido a 0 PV/morrendo no início do próximo turno do succ; solta se sofrer >=10 dano na mesma rodada)."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 40). Defesa 20, PV 65 (Machucado 32). RD: Corte, impacto e perfuração 5; Morte 10.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 40). Defesa 20, PV 65 (Machucado 32). RD: Corte, impacto e perfuração 5; Morte 10.",
        "anotation": ""
      }
    },
    {
      "id": "o_deus_da_morte",
      "catalogIndex": 24,
      "name": "O Deus da Morte",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "reliquia",
      "sourceBook": "ordem_1_3",
      "vd": 400,
      "threat": "VD 400",
      "nex": "VD 400",
      "element": "Morte",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Relíquia de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 400",
      "hp": 2000,
      "max_hp": 2000,
      "currentPv": 2000,
      "maxPv": 2000,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 20,
      "max_pe": 20,
      "currentPe": 20,
      "maxPe": 20,
      "defense": 60,
      "movement": "15m (10q)",
      "speed": "15m (10q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "10d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Resolvido apenas pelo caos ilógico do Anfitrião (*Transformar a Morte*). Quando resolvido, perde a regeneração de 50 PV/turno e a capacidade de renascer em um corpo próximo quando reduzido a 0 PV ou menos.",
      "immunitiesText": "Atordoado, condições de paralisia, dano e efeitos de Morte",
      "resistancesText": "Corte, impacto e perfuração 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Corte, impacto e perfuração 20",
      "attributes": {
        "dex": 6,
        "str": 6,
        "int": 5,
        "pre": 5,
        "con": 7,
        "AGI": 6,
        "FOR": 6,
        "INT": 5,
        "PRE": 5,
        "VIG": 7
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Soco Espiral (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 6,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "5d10+50",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 6d20+45 • Dano: 5d10+50 Morte",
          "desc": "Teste: 6d20+45 • Dano: 5d10+50 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_deus_da_morte",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_deus_da_morte",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Atordoado, condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Atordoado, condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_o_deus_da_morte",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Ciclo Infinito* (recupera 50 PV início do turno; a <=0 PV vira poça de Lodo e renasce no próximo turno no cadáver mais próximo/maior NEX com PV cheio e sem condições); *Destruir o Diabo* (única coisa capaz de resolver o Enigma de Medo do Diabo); *Potência de Morte* (perícias FOR/VIG/PRE +35, demais +25); *Senhor do Tempo* (início da rodada rola 1d20 e ganha 1 turno extra nessa contagem de iniciativa).",
          "desc": "*Ciclo Infinito* (recupera 50 PV início do turno; a <=0 PV vira poça de Lodo e renasce no próximo turno no cadáver mais próximo/maior NEX com PV cheio e sem condições); *Destruir o Diabo* (única coisa capaz de resolver o Enigma de Medo do Diabo); *Potência de Morte* (perícias FOR/VIG/PRE +35, demais +25); *Senhor do Tempo* (início da rodada rola 1d20 e ganha 1 turno extra nessa contagem de iniciativa)."
        },
        {
          "id": "ab_4_o_deus_da_morte",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Livre: soco espiral em Médio ou menor agarra 6d20+47); *Controlar Relógio Interno* (Livre: início de cada turno encerra até 2 condições); *Controlar Mortos* (Movimento: criaturas de Morte em alcance longo movem e atacam); *Espiral Descendente* (Movimento: alvo agarrado envelhece 3d20 anos e sofre 1 dano mental por ano); *Espiral Destrutiva* (Padrão: esfera 12m raio em alcance longo, 10d10+50 Morte, Fort DT 45 metade).",
          "desc": "*Agarrão* (Livre: soco espiral em Médio ou menor agarra 6d20+47); *Controlar Relógio Interno* (Livre: início de cada turno encerra até 2 condições); *Controlar Mortos* (Movimento: criaturas de Morte em alcance longo movem e atacam); *Espiral Descendente* (Movimento: alvo agarrado envelhece 3d20 anos e sofre 1 dano mental por ano); *Espiral Destrutiva* (Padrão: esfera 12m raio em alcance longo, 10d10+50 Morte, Fort DT 45 metade)."
        },
        {
          "id": "ab_enigma_o_deus_da_morte",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Resolvido apenas pelo caos ilógico do Anfitrião (*Transformar a Morte*). Quando resolvido, perde a regeneração de 50 PV/turno e a capacidade de renascer em um corpo próximo quando reduzido a 0 PV ou menos.",
          "desc": "Resolvido apenas pelo caos ilógico do Anfitrião (*Transformar a Morte*). Quando resolvido, perde a regeneração de 50 PV/turno e a capacidade de renascer em um corpo próximo quando reduzido a 0 PV ou menos."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_deus_da_morte",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_deus_da_morte",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Atordoado, condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Atordoado, condições de paralisia, dano e efeitos de Morte • Resistências (RD): Corte, impacto e perfuração 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_o_deus_da_morte",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Ciclo Infinito* (recupera 50 PV início do turno; a <=0 PV vira poça de Lodo e renasce no próximo turno no cadáver mais próximo/maior NEX com PV cheio e sem condições); *Destruir o Diabo* (única coisa capaz de resolver o Enigma de Medo do Diabo); *Potência de Morte* (perícias FOR/VIG/PRE +35, demais +25); *Senhor do Tempo* (início da rodada rola 1d20 e ganha 1 turno extra nessa contagem de iniciativa).",
          "desc": "*Ciclo Infinito* (recupera 50 PV início do turno; a <=0 PV vira poça de Lodo e renasce no próximo turno no cadáver mais próximo/maior NEX com PV cheio e sem condições); *Destruir o Diabo* (única coisa capaz de resolver o Enigma de Medo do Diabo); *Potência de Morte* (perícias FOR/VIG/PRE +35, demais +25); *Senhor do Tempo* (início da rodada rola 1d20 e ganha 1 turno extra nessa contagem de iniciativa)."
        },
        {
          "id": "ab_4_o_deus_da_morte",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Livre: soco espiral em Médio ou menor agarra 6d20+47); *Controlar Relógio Interno* (Livre: início de cada turno encerra até 2 condições); *Controlar Mortos* (Movimento: criaturas de Morte em alcance longo movem e atacam); *Espiral Descendente* (Movimento: alvo agarrado envelhece 3d20 anos e sofre 1 dano mental por ano); *Espiral Destrutiva* (Padrão: esfera 12m raio em alcance longo, 10d10+50 Morte, Fort DT 45 metade).",
          "desc": "*Agarrão* (Livre: soco espiral em Médio ou menor agarra 6d20+47); *Controlar Relógio Interno* (Livre: início de cada turno encerra até 2 condições); *Controlar Mortos* (Movimento: criaturas de Morte em alcance longo movem e atacam); *Espiral Descendente* (Movimento: alvo agarrado envelhece 3d20 anos e sofre 1 dano mental por ano); *Espiral Destrutiva* (Padrão: esfera 12m raio em alcance longo, 10d10+50 Morte, Fort DT 45 metade)."
        },
        {
          "id": "ab_enigma_o_deus_da_morte",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Resolvido apenas pelo caos ilógico do Anfitrião (*Transformar a Morte*). Quando resolvido, perde a regeneração de 50 PV/turno e a capacidade de renascer em um corpo próximo quando reduzido a 0 PV ou menos.",
          "desc": "Resolvido apenas pelo caos ilógico do Anfitrião (*Transformar a Morte*). Quando resolvido, perde a regeneração de 50 PV/turno e a capacidade de renascer em um corpo próximo quando reduzido a 0 PV ou menos."
        }
      ],
      "image": "assets/thumbnails/o_deus_da_morte.webp",
      "sheetPictureURL": "assets/thumbnails/o_deus_da_morte.webp",
      "bioText": "Relíquia (Morte • Grande • VD 400). Defesa 60, PV 2000 (Machucado 1000). RD: Corte, impacto e perfuração 20. Possui Enigma de Medo.",
      "description": {
        "history": "Relíquia (Morte • Grande • VD 400). Defesa 60, PV 2000 (Machucado 1000). RD: Corte, impacto e perfuração 20. Possui Enigma de Medo.",
        "anotation": "Resolvido apenas pelo caos ilógico do Anfitrião (*Transformar a Morte*). Quando resolvido, perde a regeneração de 50 PV/turno e a capacidade de renascer em um corpo próximo quando reduzido a 0 PV ou menos."
      }
    },
    {
      "id": "anjo",
      "catalogIndex": 25,
      "name": "Anjo",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 380,
      "threat": "VD 380",
      "nex": "VD 380",
      "element": "Conhecimento",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 380",
      "hp": 1111,
      "max_hp": 1111,
      "currentPv": 1111,
      "maxPv": 1111,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 57,
      "movement": "Voo 24m (16q)",
      "speed": "Voo 24m (16q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "10d6",
        "nexImmune": null
      },
      "enigmaOfFear": "Enganar seu alinhamento de Justiça Perfeita fazendo-o falhar em julgar corretamente; perde RD 50, voo e *Julgamento*.",
      "immunitiesText": "Condições de paralisia, dano e efeitos de Conhecimento",
      "resistancesText": "Dano 50",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Dano 50",
      "attributes": {
        "dex": 4,
        "str": 5,
        "int": 5,
        "pre": 5,
        "con": 5,
        "AGI": 4,
        "FOR": 5,
        "INT": 5,
        "PRE": 5,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Asas do Conhecimento (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+40",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 4d10+40 Conhecimento",
          "desc": "Teste: 5d20+40 • Dano: 4d10+40 Conhecimento"
        },
        {
          "id": "atk_2",
          "name": "Olhares do Saber (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "6d8+20",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Longo",
          "description": "Teste: 4d20+40 • Dano: 6d8+20 Conhecimento",
          "desc": "Teste: 4d20+40 • Dano: 6d8+20 Conhecimento"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_anjo",
          "name": "👁️ Presença Perturbadora (DT 40 • 10d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 10d6 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 10d6 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_anjo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, dano e efeitos de Conhecimento • Resistências (RD): Dano 50 • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Condições de paralisia, dano e efeitos de Conhecimento • Resistências (RD): Dano 50 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_anjo",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Julgamento* (dano de Conhecimento das asas/olhares causa metade em dano mental após RD; Sanidade 0 colapsa e inexiste/morre instantaneamente).",
          "desc": "*Julgamento* (dano de Conhecimento das asas/olhares causa metade em dano mental após RD; Sanidade 0 colapsa e inexiste/morre instantaneamente)."
        },
        {
          "id": "ab_4_anjo",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Faixas Detentoras* (Livre: asas em Médio/menor agarra 5d20+45 + fascinado, 1 alvo); *Chamas Reveladoras* (Padrão: área alcance médio 10d8 Conhecimento, Von DT 43 metade + auréola reveladora ignora furtividade/invisibilidade); *Raio Dourado* (Completa, 1x/cena: linha 3m alcance longo 15d8+50 Conhecimento, Ref DT 43 metade).",
          "desc": "*Faixas Detentoras* (Livre: asas em Médio/menor agarra 5d20+45 + fascinado, 1 alvo); *Chamas Reveladoras* (Padrão: área alcance médio 10d8 Conhecimento, Von DT 43 metade + auréola reveladora ignora furtividade/invisibilidade); *Raio Dourado* (Completa, 1x/cena: linha 3m alcance longo 15d8+50 Conhecimento, Ref DT 43 metade)."
        },
        {
          "id": "ab_enigma_anjo",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Enganar seu alinhamento de Justiça Perfeita fazendo-o falhar em julgar corretamente; perde RD 50, voo e *Julgamento*.",
          "desc": "Enganar seu alinhamento de Justiça Perfeita fazendo-o falhar em julgar corretamente; perde RD 50, voo e *Julgamento*."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_anjo",
          "name": "👁️ Presença Perturbadora (DT 40 • 10d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 10d6 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 10d6 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_anjo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, dano e efeitos de Conhecimento • Resistências (RD): Dano 50 • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Condições de paralisia, dano e efeitos de Conhecimento • Resistências (RD): Dano 50 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_anjo",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Julgamento* (dano de Conhecimento das asas/olhares causa metade em dano mental após RD; Sanidade 0 colapsa e inexiste/morre instantaneamente).",
          "desc": "*Julgamento* (dano de Conhecimento das asas/olhares causa metade em dano mental após RD; Sanidade 0 colapsa e inexiste/morre instantaneamente)."
        },
        {
          "id": "ab_4_anjo",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Faixas Detentoras* (Livre: asas em Médio/menor agarra 5d20+45 + fascinado, 1 alvo); *Chamas Reveladoras* (Padrão: área alcance médio 10d8 Conhecimento, Von DT 43 metade + auréola reveladora ignora furtividade/invisibilidade); *Raio Dourado* (Completa, 1x/cena: linha 3m alcance longo 15d8+50 Conhecimento, Ref DT 43 metade).",
          "desc": "*Faixas Detentoras* (Livre: asas em Médio/menor agarra 5d20+45 + fascinado, 1 alvo); *Chamas Reveladoras* (Padrão: área alcance médio 10d8 Conhecimento, Von DT 43 metade + auréola reveladora ignora furtividade/invisibilidade); *Raio Dourado* (Completa, 1x/cena: linha 3m alcance longo 15d8+50 Conhecimento, Ref DT 43 metade)."
        },
        {
          "id": "ab_enigma_anjo",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Enganar seu alinhamento de Justiça Perfeita fazendo-o falhar em julgar corretamente; perde RD 50, voo e *Julgamento*.",
          "desc": "Enganar seu alinhamento de Justiça Perfeita fazendo-o falhar em julgar corretamente; perde RD 50, voo e *Julgamento*."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Enorme • VD 380). Defesa 57, PV 1111 (Machucado 555). RD: Dano 50. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Enorme • VD 380). Defesa 57, PV 1111 (Machucado 555). RD: Dano 50. Possui Enigma de Medo.",
        "anotation": "Enganar seu alinhamento de Justiça Perfeita fazendo-o falhar em julgar corretamente; perde RD 50, voo e *Julgamento*."
      }
    },
    {
      "id": "bicho_papao",
      "catalogIndex": 26,
      "name": "Bicho-Papão",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 300,
      "threat": "VD 300",
      "nex": "VD 300",
      "element": "Conhecimento",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 300",
      "hp": 750,
      "max_hp": 750,
      "currentPv": 750,
      "maxPv": 750,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 41,
      "movement": "15m (10q)",
      "speed": "15m (10q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "7d8",
        "nexImmune": "90%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto e Conhecimento 20",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte, impacto e Conhecimento 20",
      "attributes": {
        "dex": 5,
        "str": 4,
        "int": 3,
        "pre": 5,
        "con": 4,
        "AGI": 5,
        "FOR": 4,
        "INT": 3,
        "PRE": 5,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "18",
          "bonus": 18,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras Atormentadoras (x3)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+10",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+35 • Dano: 4d10+10 Conhecimento",
          "desc": "Teste: 5d20+35 • Dano: 4d10+10 Conhecimento"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_bicho_papao",
          "name": "👁️ Presença Perturbadora (DT 35 • 7d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune).",
          "desc": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune)."
        },
        {
          "id": "ab_def_bicho_papao",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_bicho_papao",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Tormento Infantil* (desprevenido ouvindo cantiga infantil; foca ações em choro de criança); *Destruir Mente* (+1d8 mental por acerto de garra em alvo perturbado); *Tamanho Adaptável* (reduz tamanho p/ esconderijos, sem penalidade de deslocamento furtivo/escalar).",
          "desc": "*Tormento Infantil* (desprevenido ouvindo cantiga infantil; foca ações em choro de criança); *Destruir Mente* (+1d8 mental por acerto de garra em alvo perturbado); *Tamanho Adaptável* (reduz tamanho p/ esconderijos, sem penalidade de deslocamento furtivo/escalar)."
        },
        {
          "id": "ab_4_bicho_papao",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Atormentar* (Movimento: curto 3d8 mental, +3d8 se escondido, Von DT 30 metade); *Saltar e Assustar* (Completa: sai do esconderijo até alvo em curto causando 10d8 mental, Von DT 35 metade).",
          "desc": "*Atormentar* (Movimento: curto 3d8 mental, +3d8 se escondido, Von DT 30 metade); *Saltar e Assustar* (Completa: sai do esconderijo até alvo em curto causando 10d8 mental, Von DT 35 metade)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_bicho_papao",
          "name": "👁️ Presença Perturbadora (DT 35 • 7d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune).",
          "desc": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune)."
        },
        {
          "id": "ab_def_bicho_papao",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_bicho_papao",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Tormento Infantil* (desprevenido ouvindo cantiga infantil; foca ações em choro de criança); *Destruir Mente* (+1d8 mental por acerto de garra em alvo perturbado); *Tamanho Adaptável* (reduz tamanho p/ esconderijos, sem penalidade de deslocamento furtivo/escalar).",
          "desc": "*Tormento Infantil* (desprevenido ouvindo cantiga infantil; foca ações em choro de criança); *Destruir Mente* (+1d8 mental por acerto de garra em alvo perturbado); *Tamanho Adaptável* (reduz tamanho p/ esconderijos, sem penalidade de deslocamento furtivo/escalar)."
        },
        {
          "id": "ab_4_bicho_papao",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Atormentar* (Movimento: curto 3d8 mental, +3d8 se escondido, Von DT 30 metade); *Saltar e Assustar* (Completa: sai do esconderijo até alvo em curto causando 10d8 mental, Von DT 35 metade).",
          "desc": "*Atormentar* (Movimento: curto 3d8 mental, +3d8 se escondido, Von DT 30 metade); *Saltar e Assustar* (Completa: sai do esconderijo até alvo em curto causando 10d8 mental, Von DT 35 metade)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Grande • VD 300). Defesa 41, PV 750 (Machucado 375). RD: Balístico, corte, impacto e Conhecimento 20.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Grande • VD 300). Defesa 41, PV 750 (Machucado 375). RD: Balístico, corte, impacto e Conhecimento 20.",
        "anotation": ""
      }
    },
    {
      "id": "espreitador",
      "catalogIndex": 27,
      "name": "Espreitador",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 220,
      "threat": "VD 220",
      "nex": "VD 220",
      "element": "Conhecimento",
      "size": "Pequeno",
      "sizeMult": 1,
      "tokenSizePx": 56,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 220",
      "hp": 500,
      "max_hp": 500,
      "currentPv": 500,
      "maxPv": 500,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 34,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 30,
        "damage": "7d6",
        "nexImmune": "70%"
      },
      "enigmaOfFear": "Alvo simula dormir no escuro às 2h11 para atraí-lo e fecha-se a porta do esconderijo antes dele voltar; encurralado, perde imunidade a dano.",
      "immunitiesText": "Dano",
      "resistancesText": "",
      "vulnerabilitiesText": "Sangue",
      "resistances": "",
      "attributes": {
        "dex": 4,
        "str": 2,
        "int": 3,
        "pre": 3,
        "con": 2,
        "AGI": 4,
        "FOR": 2,
        "INT": 3,
        "PRE": 3,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+2",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+10 • Dano: 1d6+2 impacto",
          "desc": "Teste: 2d20+10 • Dano: 1d6+2 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_espreitador",
          "name": "👁️ Presença Perturbadora (DT 30 • 7d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune).",
          "desc": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune)."
        },
        {
          "id": "ab_def_espreitador",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Dano • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_espreitador",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Correr pelas Frestas* (Movimento: teletransporta longo por fresta Pequena/menor); *Espreitar* (Completa, 1x/cena: adjacente a dormindo 10d6 mental, Von DT 30 metade; se enlouquecendo permite Cópia Observada); *Cópia Observada* (Padrão: cria cópia do alvo enlouquecido que causa dano de Conhecimento, sem rituais/poderes paranormais).",
          "desc": "*Correr pelas Frestas* (Movimento: teletransporta longo por fresta Pequena/menor); *Espreitar* (Completa, 1x/cena: adjacente a dormindo 10d6 mental, Von DT 30 metade; se enlouquecendo permite Cópia Observada); *Cópia Observada* (Padrão: cria cópia do alvo enlouquecido que causa dano de Conhecimento, sem rituais/poderes paranormais)."
        },
        {
          "id": "ab_enigma_espreitador",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Alvo simula dormir no escuro às 2h11 para atraí-lo e fecha-se a porta do esconderijo antes dele voltar; encurralado, perde imunidade a dano.",
          "desc": "Alvo simula dormir no escuro às 2h11 para atraí-lo e fecha-se a porta do esconderijo antes dele voltar; encurralado, perde imunidade a dano."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_espreitador",
          "name": "👁️ Presença Perturbadora (DT 30 • 7d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune).",
          "desc": "Vontade DT 30 evita metade de 7d6 de dano mental (NEX 70%+ imune)."
        },
        {
          "id": "ab_def_espreitador",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Dano • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_espreitador",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Correr pelas Frestas* (Movimento: teletransporta longo por fresta Pequena/menor); *Espreitar* (Completa, 1x/cena: adjacente a dormindo 10d6 mental, Von DT 30 metade; se enlouquecendo permite Cópia Observada); *Cópia Observada* (Padrão: cria cópia do alvo enlouquecido que causa dano de Conhecimento, sem rituais/poderes paranormais).",
          "desc": "*Correr pelas Frestas* (Movimento: teletransporta longo por fresta Pequena/menor); *Espreitar* (Completa, 1x/cena: adjacente a dormindo 10d6 mental, Von DT 30 metade; se enlouquecendo permite Cópia Observada); *Cópia Observada* (Padrão: cria cópia do alvo enlouquecido que causa dano de Conhecimento, sem rituais/poderes paranormais)."
        },
        {
          "id": "ab_enigma_espreitador",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Alvo simula dormir no escuro às 2h11 para atraí-lo e fecha-se a porta do esconderijo antes dele voltar; encurralado, perde imunidade a dano.",
          "desc": "Alvo simula dormir no escuro às 2h11 para atraí-lo e fecha-se a porta do esconderijo antes dele voltar; encurralado, perde imunidade a dano."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Pequeno • VD 220). Defesa 34, PV 500 (Machucado 250). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Pequeno • VD 220). Defesa 34, PV 500 (Machucado 250). Possui Enigma de Medo.",
        "anotation": "Alvo simula dormir no escuro às 2h11 para atraí-lo e fecha-se a porta do esconderijo antes dele voltar; encurralado, perde imunidade a dano."
      }
    },
    {
      "id": "o_estrangeiro",
      "catalogIndex": 28,
      "name": "Estrangeiro",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 340,
      "threat": "VD 340",
      "nex": "VD 340",
      "element": "Conhecimento",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 340",
      "hp": 750,
      "max_hp": 750,
      "currentPv": 750,
      "maxPv": 750,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 50,
      "movement": "Voo 15m (10q)",
      "speed": "Voo 15m (10q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "10d6",
        "nexImmune": "99%"
      },
      "enigmaOfFear": "Decifrar linguagem/sinais/intenções e usar tecnologias paranormais dele; perde imunidade a dano (mantém imunidade a Conhecimento) e não pode usar *Incubar*.",
      "immunitiesText": "Dano",
      "resistancesText": "",
      "vulnerabilitiesText": "Sangue",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 5,
        "int": 5,
        "pre": 5,
        "con": 3,
        "AGI": 3,
        "FOR": 5,
        "INT": 5,
        "PRE": 5,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Ciência",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Ocultismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Toque Sutil (x3)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+10",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+35 • Dano: 4d8+10 Conhecimento",
          "desc": "Teste: 5d20+35 • Dano: 4d8+10 Conhecimento"
        },
        {
          "id": "atk_2",
          "name": "Rajada Psíquica (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+20",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Extremo",
          "description": "Teste: 5d20+35 • Dano: 4d10+20 Conhecimento",
          "desc": "Teste: 5d20+35 • Dano: 4d10+20 Conhecimento"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_estrangeiro",
          "name": "👁️ Presença Perturbadora (DT 40 • 10d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune).",
          "desc": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune)."
        },
        {
          "id": "ab_def_o_estrangeiro",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Dano • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_o_estrangeiro",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Comandar* (Livre: ao causar dano com rajada psíquica, Von DT 35 ou Atacar/Render-se/Fugir; INT 5+ imune); *Apagar Memória* (Livre: quem fica insano é controlado ou perde memória e recupera 1d4 SAN); *Oblívio* (Livre: dano do Toque Sutil faz esquecer o Estrangeiro/considerá-lo invisível, Von DT 30 evita; fim do turno repete Von e se passar sofre 6d6 mental); *Incubar* (Completa: toca alvo em Oblívio e implanta larva 1d6 mental/cena; SAN 0 eclode novo Estrangeiro).",
          "desc": "*Comandar* (Livre: ao causar dano com rajada psíquica, Von DT 35 ou Atacar/Render-se/Fugir; INT 5+ imune); *Apagar Memória* (Livre: quem fica insano é controlado ou perde memória e recupera 1d4 SAN); *Oblívio* (Livre: dano do Toque Sutil faz esquecer o Estrangeiro/considerá-lo invisível, Von DT 30 evita; fim do turno repete Von e se passar sofre 6d6 mental); *Incubar* (Completa: toca alvo em Oblívio e implanta larva 1d6 mental/cena; SAN 0 eclode novo Estrangeiro)."
        },
        {
          "id": "ab_enigma_o_estrangeiro",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Decifrar linguagem/sinais/intenções e usar tecnologias paranormais dele; perde imunidade a dano (mantém imunidade a Conhecimento) e não pode usar *Incubar*.",
          "desc": "Decifrar linguagem/sinais/intenções e usar tecnologias paranormais dele; perde imunidade a dano (mantém imunidade a Conhecimento) e não pode usar *Incubar*."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_estrangeiro",
          "name": "👁️ Presença Perturbadora (DT 40 • 10d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune).",
          "desc": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune)."
        },
        {
          "id": "ab_def_o_estrangeiro",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Dano • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_o_estrangeiro",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Comandar* (Livre: ao causar dano com rajada psíquica, Von DT 35 ou Atacar/Render-se/Fugir; INT 5+ imune); *Apagar Memória* (Livre: quem fica insano é controlado ou perde memória e recupera 1d4 SAN); *Oblívio* (Livre: dano do Toque Sutil faz esquecer o Estrangeiro/considerá-lo invisível, Von DT 30 evita; fim do turno repete Von e se passar sofre 6d6 mental); *Incubar* (Completa: toca alvo em Oblívio e implanta larva 1d6 mental/cena; SAN 0 eclode novo Estrangeiro).",
          "desc": "*Comandar* (Livre: ao causar dano com rajada psíquica, Von DT 35 ou Atacar/Render-se/Fugir; INT 5+ imune); *Apagar Memória* (Livre: quem fica insano é controlado ou perde memória e recupera 1d4 SAN); *Oblívio* (Livre: dano do Toque Sutil faz esquecer o Estrangeiro/considerá-lo invisível, Von DT 30 evita; fim do turno repete Von e se passar sofre 6d6 mental); *Incubar* (Completa: toca alvo em Oblívio e implanta larva 1d6 mental/cena; SAN 0 eclode novo Estrangeiro)."
        },
        {
          "id": "ab_enigma_o_estrangeiro",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Decifrar linguagem/sinais/intenções e usar tecnologias paranormais dele; perde imunidade a dano (mantém imunidade a Conhecimento) e não pode usar *Incubar*.",
          "desc": "Decifrar linguagem/sinais/intenções e usar tecnologias paranormais dele; perde imunidade a dano (mantém imunidade a Conhecimento) e não pode usar *Incubar*."
        }
      ],
      "image": "assets/thumbnails/o_estrangeiro.webp",
      "sheetPictureURL": "assets/thumbnails/o_estrangeiro.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Grande • VD 340). Defesa 50, PV 750 (Machucado 375). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Grande • VD 340). Defesa 50, PV 750 (Machucado 375). Possui Enigma de Medo.",
        "anotation": "Decifrar linguagem/sinais/intenções e usar tecnologias paranormais dele; perde imunidade a dano (mantém imunidade a Conhecimento) e não pode usar *Incubar*."
      }
    },
    {
      "id": "existido",
      "catalogIndex": 29,
      "name": "Existido",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 20",
      "hp": 36,
      "max_hp": 36,
      "currentPv": 36,
      "maxPv": 36,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 13,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 14,
        "damage": "1d6",
        "nexImmune": "25%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e impacto 5; Conhecimento 10",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte e impacto 5; Conhecimento 10",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 4,
        "pre": 2,
        "con": 2,
        "AGI": 1,
        "FOR": 1,
        "INT": 4,
        "PRE": 2,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Ciências",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Ocultismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+1",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20+5 • Dano: 1d4+1 impacto",
          "desc": "Teste: 1d20+5 • Dano: 1d4+1 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_existido",
          "name": "👁️ Presença Perturbadora (DT 14 • 1d6 mental)",
          "cost": "DT 14",
          "description": "Vontade DT 14 evita metade de 1d6 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 14 evita metade de 1d6 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_existido",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e impacto 5; Conhecimento 10 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e impacto 5; Conhecimento 10 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_existido",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Brilho Enlouquecedor* (Livre, 1x/rod: médio visível 1d6 mental, Von DT 14 metade); *Fortalecimento Paranormal* (Movimento, se causou dano com Brilho na cena: +1d20 testes AGI/FOR/VIG e +2d4 Conhecimento nas pancadas).",
          "desc": "*Brilho Enlouquecedor* (Livre, 1x/rod: médio visível 1d6 mental, Von DT 14 metade); *Fortalecimento Paranormal* (Movimento, se causou dano com Brilho na cena: +1d20 testes AGI/FOR/VIG e +2d4 Conhecimento nas pancadas)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_existido",
          "name": "👁️ Presença Perturbadora (DT 14 • 1d6 mental)",
          "cost": "DT 14",
          "description": "Vontade DT 14 evita metade de 1d6 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 14 evita metade de 1d6 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_existido",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e impacto 5; Conhecimento 10 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e impacto 5; Conhecimento 10 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_existido",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Brilho Enlouquecedor* (Livre, 1x/rod: médio visível 1d6 mental, Von DT 14 metade); *Fortalecimento Paranormal* (Movimento, se causou dano com Brilho na cena: +1d20 testes AGI/FOR/VIG e +2d4 Conhecimento nas pancadas).",
          "desc": "*Brilho Enlouquecedor* (Livre, 1x/rod: médio visível 1d6 mental, Von DT 14 metade); *Fortalecimento Paranormal* (Movimento, se causou dano com Brilho na cena: +1d20 testes AGI/FOR/VIG e +2d4 Conhecimento nas pancadas)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 20). Defesa 13, PV 36 (Machucado 18). RD: Balístico, corte e impacto 5; Conhecimento 10.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 20). Defesa 13, PV 36 (Machucado 18). RD: Balístico, corte e impacto 5; Conhecimento 10.",
        "anotation": ""
      }
    },
    {
      "id": "lembrado",
      "catalogIndex": 30,
      "name": "Lembrado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 100,
      "threat": "VD 100",
      "nex": "VD 100",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 100",
      "hp": 180,
      "max_hp": 180,
      "currentPv": 180,
      "maxPv": 180,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 22,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "4d6",
        "nexImmune": "45%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e impacto 10; Conhecimento 20",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte e impacto 10; Conhecimento 20",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 4,
        "pre": 2,
        "con": 2,
        "AGI": 2,
        "FOR": 2,
        "INT": 4,
        "PRE": 2,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Ciências",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Ocultismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d4+7",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 2d4+7 impacto",
          "desc": "Teste: 2d20+5 • Dano: 2d4+7 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_lembrado",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune)."
        },
        {
          "id": "ab_def_lembrado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_lembrado",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Aura Manifestada* (seres em alcance curto sofrem -2d20 em todos os testes).",
          "desc": "*Aura Manifestada* (seres em alcance curto sofrem -2d20 em todos os testes)."
        },
        {
          "id": "ab_4_lembrado",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Expandir Aura* (Padrão: alcance curto 6d6 mental, Von DT 20 metade).",
          "desc": "*Expandir Aura* (Padrão: alcance curto 6d6 mental, Von DT 20 metade)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_lembrado",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune)."
        },
        {
          "id": "ab_def_lembrado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_lembrado",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Aura Manifestada* (seres em alcance curto sofrem -2d20 em todos os testes).",
          "desc": "*Aura Manifestada* (seres em alcance curto sofrem -2d20 em todos os testes)."
        },
        {
          "id": "ab_4_lembrado",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Expandir Aura* (Padrão: alcance curto 6d6 mental, Von DT 20 metade).",
          "desc": "*Expandir Aura* (Padrão: alcance curto 6d6 mental, Von DT 20 metade)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 100). Defesa 22, PV 180 (Machucado 90). RD: Balístico, corte e impacto 10; Conhecimento 20.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 100). Defesa 22, PV 180 (Machucado 90). RD: Balístico, corte e impacto 10; Conhecimento 20.",
        "anotation": ""
      }
    },
    {
      "id": "ocioso",
      "catalogIndex": 31,
      "name": "Ocioso",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 260,
      "threat": "VD 260",
      "nex": "VD 260",
      "element": "Conhecimento",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 260",
      "hp": 390,
      "max_hp": 390,
      "currentPv": 390,
      "maxPv": 390,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 37,
      "movement": "Voo 0m (0q)",
      "speed": "Voo 0m (0q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "8d6",
        "nexImmune": "80%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto e Conhecimento 20",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte, impacto e Conhecimento 20",
      "attributes": {
        "dex": 1,
        "str": 5,
        "int": 1,
        "pre": 5,
        "con": 3,
        "AGI": 1,
        "FOR": 5,
        "INT": 1,
        "PRE": 5,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Retaliação Teletransportada",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+20",
          "damageType": "Impacto (Não letal)",
          "damage_type": "Impacto (Não letal)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Retaliação Teletransportada: 4d10+20 Impacto (Não letal)",
          "desc": "Retaliação Teletransportada: 4d10+20 Impacto (Não letal)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_ocioso",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune)."
        },
        {
          "id": "ab_def_ocioso",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_ocioso",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Sempre Presente* (visível apenas para o alvo escolhido no início da cena; invisível para os demais).",
          "desc": "*Sempre Presente* (visível apenas para o alvo escolhido no início da cena; invisível para os demais)."
        },
        {
          "id": "ab_4_ocioso",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Retaliação* (Reação: ao ser atacado/alvo de habilidade, teletransporta adjacente ao atacante e ataca 5d20+30 | 4d10+20 impacto não letal); *Permanecer Próximo* (Livre, 1x/rod: teletransporta p/ campo de visão do alvo); *Aterrorizar* (Completa: alvo adjacente sofre 4d10+10 mental).",
          "desc": "*Retaliação* (Reação: ao ser atacado/alvo de habilidade, teletransporta adjacente ao atacante e ataca 5d20+30 | 4d10+20 impacto não letal); *Permanecer Próximo* (Livre, 1x/rod: teletransporta p/ campo de visão do alvo); *Aterrorizar* (Completa: alvo adjacente sofre 4d10+10 mental)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_ocioso",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune)."
        },
        {
          "id": "ab_def_ocioso",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte, impacto e Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_ocioso",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Sempre Presente* (visível apenas para o alvo escolhido no início da cena; invisível para os demais).",
          "desc": "*Sempre Presente* (visível apenas para o alvo escolhido no início da cena; invisível para os demais)."
        },
        {
          "id": "ab_4_ocioso",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Retaliação* (Reação: ao ser atacado/alvo de habilidade, teletransporta adjacente ao atacante e ataca 5d20+30 | 4d10+20 impacto não letal); *Permanecer Próximo* (Livre, 1x/rod: teletransporta p/ campo de visão do alvo); *Aterrorizar* (Completa: alvo adjacente sofre 4d10+10 mental).",
          "desc": "*Retaliação* (Reação: ao ser atacado/alvo de habilidade, teletransporta adjacente ao atacante e ataca 5d20+30 | 4d10+20 impacto não letal); *Permanecer Próximo* (Livre, 1x/rod: teletransporta p/ campo de visão do alvo); *Aterrorizar* (Completa: alvo adjacente sofre 4d10+10 mental)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Grande • VD 260). Defesa 37, PV 390 (Machucado 195). RD: Balístico, corte, impacto e Conhecimento 20.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Grande • VD 260). Defesa 37, PV 390 (Machucado 195). RD: Balístico, corte, impacto e Conhecimento 20.",
        "anotation": ""
      }
    },
    {
      "id": "parasita_de_culpa",
      "catalogIndex": 32,
      "name": "Parasita de Culpa",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 60",
      "hp": 90,
      "max_hp": 90,
      "currentPv": 90,
      "maxPv": 90,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 15,
      "movement": "6m (4q)",
      "speed": "6m (4q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "2d6",
        "nexImmune": "35%"
      },
      "enigmaOfFear": "Perceber o sonho compartilhado, identificar o hospedeiro e o hospedeiro confrontar e derrotar as manifestações sozinho dentro do sonho.",
      "immunitiesText": "Dano (exceto causado pelo hospedeiro)",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 0,
        "int": 4,
        "pre": 4,
        "con": 1,
        "AGI": 2,
        "FOR": 0,
        "INT": 4,
        "PRE": 4,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 0,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20 • Dano: 1d4 impacto",
          "desc": "Teste: 1d20 • Dano: 1d4 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_parasita_de_culpa",
          "name": "👁️ Presença Perturbadora (DT 20 • 2d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 2d6 de dano mental (NEX 35%+ imune).",
          "desc": "Vontade DT 20 evita metade de 2d6 de dano mental (NEX 35%+ imune)."
        },
        {
          "id": "ab_def_parasita_de_culpa",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano (exceto causado pelo hospedeiro)",
          "desc": "Imunidades: Dano (exceto causado pelo hospedeiro)"
        },
        {
          "id": "ab_3_parasita_de_culpa",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Devorar Culpa* (fixado em dormindo prende dormindo em alcance médio em sonho compartilhado).",
          "desc": "*Devorar Culpa* (fixado em dormindo prende dormindo em alcance médio em sonho compartilhado)."
        },
        {
          "id": "ab_4_parasita_de_culpa",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Fixar* (Completa: Furtividade 2d20+15 vs Percepção -2d20 de quem dorme); *Atormentar* (Completa: início de cada cena do sonho 2d6 mental, Von DT 20 metade); *Cópias do Hospedeiro* (Completa: até 4 cópias com 20 PV causando dano de Conhecimento, ou PRE/mental no sonho).",
          "desc": "*Fixar* (Completa: Furtividade 2d20+15 vs Percepção -2d20 de quem dorme); *Atormentar* (Completa: início de cada cena do sonho 2d6 mental, Von DT 20 metade); *Cópias do Hospedeiro* (Completa: até 4 cópias com 20 PV causando dano de Conhecimento, ou PRE/mental no sonho)."
        },
        {
          "id": "ab_enigma_parasita_de_culpa",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Perceber o sonho compartilhado, identificar o hospedeiro e o hospedeiro confrontar e derrotar as manifestações sozinho dentro do sonho.",
          "desc": "Perceber o sonho compartilhado, identificar o hospedeiro e o hospedeiro confrontar e derrotar as manifestações sozinho dentro do sonho."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_parasita_de_culpa",
          "name": "👁️ Presença Perturbadora (DT 20 • 2d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 2d6 de dano mental (NEX 35%+ imune).",
          "desc": "Vontade DT 20 evita metade de 2d6 de dano mental (NEX 35%+ imune)."
        },
        {
          "id": "ab_def_parasita_de_culpa",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano (exceto causado pelo hospedeiro)",
          "desc": "Imunidades: Dano (exceto causado pelo hospedeiro)"
        },
        {
          "id": "ab_3_parasita_de_culpa",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Devorar Culpa* (fixado em dormindo prende dormindo em alcance médio em sonho compartilhado).",
          "desc": "*Devorar Culpa* (fixado em dormindo prende dormindo em alcance médio em sonho compartilhado)."
        },
        {
          "id": "ab_4_parasita_de_culpa",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Fixar* (Completa: Furtividade 2d20+15 vs Percepção -2d20 de quem dorme); *Atormentar* (Completa: início de cada cena do sonho 2d6 mental, Von DT 20 metade); *Cópias do Hospedeiro* (Completa: até 4 cópias com 20 PV causando dano de Conhecimento, ou PRE/mental no sonho).",
          "desc": "*Fixar* (Completa: Furtividade 2d20+15 vs Percepção -2d20 de quem dorme); *Atormentar* (Completa: início de cada cena do sonho 2d6 mental, Von DT 20 metade); *Cópias do Hospedeiro* (Completa: até 4 cópias com 20 PV causando dano de Conhecimento, ou PRE/mental no sonho)."
        },
        {
          "id": "ab_enigma_parasita_de_culpa",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Perceber o sonho compartilhado, identificar o hospedeiro e o hospedeiro confrontar e derrotar as manifestações sozinho dentro do sonho.",
          "desc": "Perceber o sonho compartilhado, identificar o hospedeiro e o hospedeiro confrontar e derrotar as manifestações sozinho dentro do sonho."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 60). Defesa 15, PV 90 (Machucado 45). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 60). Defesa 15, PV 90 (Machucado 45). Possui Enigma de Medo.",
        "anotation": "Perceber o sonho compartilhado, identificar o hospedeiro e o hospedeiro confrontar e derrotar as manifestações sozinho dentro do sonho."
      }
    },
    {
      "id": "rastejador_sombrio",
      "catalogIndex": 33,
      "name": "Rastejador Sombrio",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 180,
      "threat": "VD 180",
      "nex": "VD 180",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 180",
      "hp": 330,
      "max_hp": 330,
      "currentPv": 330,
      "maxPv": 330,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 41,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 25,
        "damage": "6d6",
        "nexImmune": "60%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e impacto 10; Conhecimento 20",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte e impacto 10; Conhecimento 20",
      "attributes": {
        "dex": 4,
        "str": 3,
        "int": 3,
        "pre": 3,
        "con": 3,
        "AGI": 4,
        "FOR": 3,
        "INT": 3,
        "PRE": 3,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Ocultismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Toque da Dor (x3)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 20,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d8+5",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+20 • Dano: 4d8+5 Conhecimento",
          "desc": "Teste: 4d20+20 • Dano: 4d8+5 Conhecimento"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_rastejador_sombrio",
          "name": "👁️ Presença Perturbadora (DT 25 • 6d6 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune).",
          "desc": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune)."
        },
        {
          "id": "ab_def_rastejador_sombrio",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_rastejador_sombrio",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Vulnerabilidade a Luz* (luz forte completa: -10 Defesa e perde Desespero, Rastejar e Tentáculos das Sombras).",
          "desc": "*Vulnerabilidade a Luz* (luz forte completa: -10 Defesa e perde Desespero, Rastejar e Tentáculos das Sombras)."
        },
        {
          "id": "ab_4_rastejador_sombrio",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Rastejar* (Livre: sob cobertura/camuflagem +10 Furtividade e sem redução de deslocamento); *Tentáculos das Sombras* (Movimento: agarra até 3 seres em médio, Ref DT 28 evita, arrasta em médio e fim do turno 4d6 mental); *Desespero* (Livre: dano do Toque da Dor causa igual dano mental, Von DT 25 metade).",
          "desc": "*Rastejar* (Livre: sob cobertura/camuflagem +10 Furtividade e sem redução de deslocamento); *Tentáculos das Sombras* (Movimento: agarra até 3 seres em médio, Ref DT 28 evita, arrasta em médio e fim do turno 4d6 mental); *Desespero* (Livre: dano do Toque da Dor causa igual dano mental, Von DT 25 metade)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_rastejador_sombrio",
          "name": "👁️ Presença Perturbadora (DT 25 • 6d6 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune).",
          "desc": "Vontade DT 25 evita metade de 6d6 de dano mental (NEX 60%+ imune)."
        },
        {
          "id": "ab_def_rastejador_sombrio",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e impacto 10; Conhecimento 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_rastejador_sombrio",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Vulnerabilidade a Luz* (luz forte completa: -10 Defesa e perde Desespero, Rastejar e Tentáculos das Sombras).",
          "desc": "*Vulnerabilidade a Luz* (luz forte completa: -10 Defesa e perde Desespero, Rastejar e Tentáculos das Sombras)."
        },
        {
          "id": "ab_4_rastejador_sombrio",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Rastejar* (Livre: sob cobertura/camuflagem +10 Furtividade e sem redução de deslocamento); *Tentáculos das Sombras* (Movimento: agarra até 3 seres em médio, Ref DT 28 evita, arrasta em médio e fim do turno 4d6 mental); *Desespero* (Livre: dano do Toque da Dor causa igual dano mental, Von DT 25 metade).",
          "desc": "*Rastejar* (Livre: sob cobertura/camuflagem +10 Furtividade e sem redução de deslocamento); *Tentáculos das Sombras* (Movimento: agarra até 3 seres em médio, Ref DT 28 evita, arrasta em médio e fim do turno 4d6 mental); *Desespero* (Livre: dano do Toque da Dor causa igual dano mental, Von DT 25 metade)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 180). Defesa 41, PV 330 (Machucado 165). RD: Balístico, corte e impacto 10; Conhecimento 20.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 180). Defesa 41, PV 330 (Machucado 165). RD: Balístico, corte e impacto 10; Conhecimento 20.",
        "anotation": ""
      }
    },
    {
      "id": "silhueta",
      "catalogIndex": 34,
      "name": "Silhueta",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 360,
      "threat": "VD 360",
      "nex": "VD 360",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 360",
      "hp": 500,
      "max_hp": 500,
      "currentPv": 500,
      "maxPv": 500,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 55,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "8d8",
        "nexImmune": null
      },
      "enigmaOfFear": null,
      "immunitiesText": "Condições de paralisia, efeitos e dano de Conhecimento, manobras de combate",
      "resistancesText": "Dano 30",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Dano 30",
      "attributes": {
        "dex": 4,
        "str": 4,
        "int": 5,
        "pre": 5,
        "con": 4,
        "AGI": 4,
        "FOR": 4,
        "INT": 5,
        "PRE": 5,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Toque Devastador (Aura Tangível)",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "20d12",
          "damageType": "Conhecimento (Fort DT 42 metade)",
          "damage_type": "Conhecimento (Fort DT 42 metade)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Toque Devastador (Aura Tangível): 20d12 Conhecimento (Fort DT 42 metade)",
          "desc": "Toque Devastador (Aura Tangível): 20d12 Conhecimento (Fort DT 42 metade)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_silhueta",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_silhueta",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, efeitos e dano de Conhecimento, manobras de combate • Resistências (RD): Dano 30 • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Condições de paralisia, efeitos e dano de Conhecimento, manobras de combate • Resistências (RD): Dano 30 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_silhueta",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Aura Tangível* (tocar nela causa 20d12 Conhecimento, Fort DT 42 metade; 0 PV desintegra; máx 1x/turno); *Conhecimento Verdadeiro* (testes INT/PRE +25, AGI/FOR/VIG +20).",
          "desc": "*Aura Tangível* (tocar nela causa 20d12 Conhecimento, Fort DT 42 metade; 0 PV desintegra; máx 1x/turno); *Conhecimento Verdadeiro* (testes INT/PRE +25, AGI/FOR/VIG +20)."
        },
        {
          "id": "ab_4_silhueta",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Reescrever a Realidade* (Livre ao deslocar: transforma objetos não portados em alcance curto); *Toque Devastador* (Padrão: toca até 2 seres/objetos aplicando *Aura Tangível*).",
          "desc": "*Reescrever a Realidade* (Livre ao deslocar: transforma objetos não portados em alcance curto); *Toque Devastador* (Padrão: toca até 2 seres/objetos aplicando *Aura Tangível*)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_silhueta",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_silhueta",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, efeitos e dano de Conhecimento, manobras de combate • Resistências (RD): Dano 30 • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Condições de paralisia, efeitos e dano de Conhecimento, manobras de combate • Resistências (RD): Dano 30 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_silhueta",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Aura Tangível* (tocar nela causa 20d12 Conhecimento, Fort DT 42 metade; 0 PV desintegra; máx 1x/turno); *Conhecimento Verdadeiro* (testes INT/PRE +25, AGI/FOR/VIG +20).",
          "desc": "*Aura Tangível* (tocar nela causa 20d12 Conhecimento, Fort DT 42 metade; 0 PV desintegra; máx 1x/turno); *Conhecimento Verdadeiro* (testes INT/PRE +25, AGI/FOR/VIG +20)."
        },
        {
          "id": "ab_4_silhueta",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Reescrever a Realidade* (Livre ao deslocar: transforma objetos não portados em alcance curto); *Toque Devastador* (Padrão: toca até 2 seres/objetos aplicando *Aura Tangível*).",
          "desc": "*Reescrever a Realidade* (Livre ao deslocar: transforma objetos não portados em alcance curto); *Toque Devastador* (Padrão: toca até 2 seres/objetos aplicando *Aura Tangível*)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 360). Defesa 55, PV 500 (Machucado 250). RD: Dano 30.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 360). Defesa 55, PV 500 (Machucado 250). RD: Dano 30.",
        "anotation": ""
      }
    },
    {
      "id": "vulto",
      "catalogIndex": 35,
      "name": "Vulto",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 40",
      "hp": 60,
      "max_hp": 60,
      "currentPv": 60,
      "maxPv": 60,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 19,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "3d6",
        "nexImmune": "30%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e perfuração 5; Conhecimento 10",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte e perfuração 5; Conhecimento 10",
      "attributes": {
        "dex": 4,
        "str": 2,
        "int": 2,
        "pre": 2,
        "con": 1,
        "AGI": 4,
        "FOR": 2,
        "INT": 2,
        "PRE": 2,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Toque Macabro (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6",
          "damageType": "Conhecimento",
          "damage_type": "Conhecimento",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+10 • Dano: 2d6 Conhecimento",
          "desc": "Teste: 4d20+10 • Dano: 2d6 Conhecimento"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_vulto",
          "name": "👁️ Presença Perturbadora (DT 15 • 3d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_vulto",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 5; Conhecimento 10 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e perfuração 5; Conhecimento 10 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_vulto",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Aura Tangível / Sustos* (+2d6 Conhecimento contra alvos sob condição de medo).",
          "desc": "*Aura Tangível / Sustos* (+2d6 Conhecimento contra alvos sob condição de medo)."
        },
        {
          "id": "ab_4_vulto",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Plantar Paranoia* (Completa: alcance médio abalado, ou apavorado se já abalado; Von DT 15 evita, -1d20 se vulto escondido).",
          "desc": "*Plantar Paranoia* (Completa: alcance médio abalado, ou apavorado se já abalado; Von DT 15 evita, -1d20 se vulto escondido)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_vulto",
          "name": "👁️ Presença Perturbadora (DT 15 • 3d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 3d6 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_vulto",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 5; Conhecimento 10 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte e perfuração 5; Conhecimento 10 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_vulto",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Aura Tangível / Sustos* (+2d6 Conhecimento contra alvos sob condição de medo).",
          "desc": "*Aura Tangível / Sustos* (+2d6 Conhecimento contra alvos sob condição de medo)."
        },
        {
          "id": "ab_4_vulto",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Plantar Paranoia* (Completa: alcance médio abalado, ou apavorado se já abalado; Von DT 15 evita, -1d20 se vulto escondido).",
          "desc": "*Plantar Paranoia* (Completa: alcance médio abalado, ou apavorado se já abalado; Von DT 15 evita, -1d20 se vulto escondido)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 40). Defesa 19, PV 60 (Machucado 30). RD: Balístico, corte e perfuração 5; Conhecimento 10.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 40). Defesa 19, PV 60 (Machucado 30). RD: Balístico, corte e perfuração 5; Conhecimento 10.",
        "anotation": ""
      }
    },
    {
      "id": "a_magistrada",
      "catalogIndex": 36,
      "name": "A Magistrada (Máscara do Desespero)",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "reliquia",
      "sourceBook": "ordem_1_3",
      "vd": 400,
      "threat": "VD 400",
      "nex": "VD 400",
      "element": "Conhecimento",
      "size": "Minúsculo",
      "sizeMult": 1,
      "tokenSizePx": 52,
      "class": "Relíquia de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 400",
      "hp": 1200,
      "max_hp": 1200,
      "currentPv": 1200,
      "maxPv": 1200,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 20,
      "max_pe": 20,
      "currentPe": 20,
      "maxPe": 20,
      "defense": 55,
      "movement": "Voo 12m (8q)",
      "speed": "Voo 12m (8q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "10d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Abalar o Equilíbrio quebrando as regras da Realidade através do Medo (um Marcado) ou através da brutalidade do Diabo (*Decepar Máscara*). Quando resolvido, perde imunidade a dano e *Onipresença*.",
      "immunitiesText": "Condições, dano",
      "resistancesText": "",
      "vulnerabilitiesText": "Sangue",
      "resistances": "",
      "attributes": {
        "dex": 4,
        "str": 4,
        "int": 6,
        "pre": 6,
        "con": 5,
        "AGI": 4,
        "FOR": 4,
        "INT": 6,
        "PRE": 6,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Ciência",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Ocultismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Religião",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Reescrever Realidade",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Ataque à Distância",
          "testDice": 6,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "10d6+10d6",
          "damageType": "Conhecimento + Mental (Von DT 45 metade)",
          "damage_type": "Conhecimento + Mental (Von DT 45 metade)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio",
          "description": "Reescrever Realidade: 10d6+10d6 Conhecimento + Mental (Von DT 45 metade)",
          "desc": "Reescrever Realidade: 10d6+10d6 Conhecimento + Mental (Von DT 45 metade)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_a_magistrada",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_a_magistrada",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições, dano • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Condições, dano • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_a_magistrada",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Destronar o Anfitrião* (única capaz de resolver o Enigma de Medo do Anfitrião); *Potência do Conhecimento* (testes INT/PRE/VIG +35, demais +25).",
          "desc": "*Destronar o Anfitrião* (única capaz de resolver o Enigma de Medo do Anfitrião); *Potência do Conhecimento* (testes INT/PRE/VIG +35, demais +25)."
        },
        {
          "id": "ab_4_a_magistrada",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Conjuração Verdadeira* (Livre, 1x/turno: conjura qualquer ritual de Conhecimento até ação completa e até 20 PE, DT 45); *Onipresença* (Movimento: teletransporta p/ qualquer sombra/escuridão na Realidade; sabe tudo, ignora furtividade/visão); *Reescrever Realidade* (Padrão: em alcance médio altera objeto até 1t [Ref DT 45 se vestido/empunhado] ou contra ser causa 10d6 Conhecimento + 10d6 mental + 1 condição exceto morrendo/enlouquecendo [Von DT 45 metade/evita]).",
          "desc": "*Conjuração Verdadeira* (Livre, 1x/turno: conjura qualquer ritual de Conhecimento até ação completa e até 20 PE, DT 45); *Onipresença* (Movimento: teletransporta p/ qualquer sombra/escuridão na Realidade; sabe tudo, ignora furtividade/visão); *Reescrever Realidade* (Padrão: em alcance médio altera objeto até 1t [Ref DT 45 se vestido/empunhado] ou contra ser causa 10d6 Conhecimento + 10d6 mental + 1 condição exceto morrendo/enlouquecendo [Von DT 45 metade/evita])."
        },
        {
          "id": "ab_enigma_a_magistrada",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Abalar o Equilíbrio quebrando as regras da Realidade através do Medo (um Marcado) ou através da brutalidade do Diabo (*Decepar Máscara*). Quando resolvido, perde imunidade a dano e *Onipresença*.",
          "desc": "Abalar o Equilíbrio quebrando as regras da Realidade através do Medo (um Marcado) ou através da brutalidade do Diabo (*Decepar Máscara*). Quando resolvido, perde imunidade a dano e *Onipresença*."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_a_magistrada",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_a_magistrada",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições, dano • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Condições, dano • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_a_magistrada",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Destronar o Anfitrião* (única capaz de resolver o Enigma de Medo do Anfitrião); *Potência do Conhecimento* (testes INT/PRE/VIG +35, demais +25).",
          "desc": "*Destronar o Anfitrião* (única capaz de resolver o Enigma de Medo do Anfitrião); *Potência do Conhecimento* (testes INT/PRE/VIG +35, demais +25)."
        },
        {
          "id": "ab_4_a_magistrada",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Conjuração Verdadeira* (Livre, 1x/turno: conjura qualquer ritual de Conhecimento até ação completa e até 20 PE, DT 45); *Onipresença* (Movimento: teletransporta p/ qualquer sombra/escuridão na Realidade; sabe tudo, ignora furtividade/visão); *Reescrever Realidade* (Padrão: em alcance médio altera objeto até 1t [Ref DT 45 se vestido/empunhado] ou contra ser causa 10d6 Conhecimento + 10d6 mental + 1 condição exceto morrendo/enlouquecendo [Von DT 45 metade/evita]).",
          "desc": "*Conjuração Verdadeira* (Livre, 1x/turno: conjura qualquer ritual de Conhecimento até ação completa e até 20 PE, DT 45); *Onipresença* (Movimento: teletransporta p/ qualquer sombra/escuridão na Realidade; sabe tudo, ignora furtividade/visão); *Reescrever Realidade* (Padrão: em alcance médio altera objeto até 1t [Ref DT 45 se vestido/empunhado] ou contra ser causa 10d6 Conhecimento + 10d6 mental + 1 condição exceto morrendo/enlouquecendo [Von DT 45 metade/evita])."
        },
        {
          "id": "ab_enigma_a_magistrada",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Abalar o Equilíbrio quebrando as regras da Realidade através do Medo (um Marcado) ou através da brutalidade do Diabo (*Decepar Máscara*). Quando resolvido, perde imunidade a dano e *Onipresença*.",
          "desc": "Abalar o Equilíbrio quebrando as regras da Realidade através do Medo (um Marcado) ou através da brutalidade do Diabo (*Decepar Máscara*). Quando resolvido, perde imunidade a dano e *Onipresença*."
        }
      ],
      "image": "assets/thumbnails/a_magistrada.webp",
      "sheetPictureURL": "assets/thumbnails/a_magistrada.webp",
      "bioText": "Relíquia (Conhecimento • Minúsculo • VD 400). Defesa 55, PV 1200 (Machucado 600). Possui Enigma de Medo.",
      "description": {
        "history": "Relíquia (Conhecimento • Minúsculo • VD 400). Defesa 55, PV 1200 (Machucado 600). Possui Enigma de Medo.",
        "anotation": "Abalar o Equilíbrio quebrando as regras da Realidade através do Medo (um Marcado) ou através da brutalidade do Diabo (*Decepar Máscara*). Quando resolvido, perde imunidade a dano e *Onipresença*."
      }
    },
    {
      "id": "anarquico",
      "catalogIndex": 37,
      "name": "Anárquico",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 20",
      "hp": 30,
      "max_hp": 30,
      "currentPv": 30,
      "maxPv": 30,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 21,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 14,
        "damage": "2d6",
        "nexImmune": "25%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Energia 5",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Energia 5",
      "attributes": {
        "dex": 3,
        "str": 2,
        "int": 0,
        "pre": 0,
        "con": 1,
        "AGI": 3,
        "FOR": 2,
        "INT": 0,
        "PRE": 0,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada Errática",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 2d12 impacto",
          "desc": "Teste: 2d20+5 • Dano: 2d12 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_anarquico",
          "name": "👁️ Presença Perturbadora (DT 14 • 2d6 mental)",
          "cost": "DT 14",
          "description": "Vontade DT 14 evita metade de 2d6 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 14 evita metade de 2d6 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_anarquico",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Energia 5 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Energia 5 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anarquico",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Comportamento Errático* (início do turno rola 1d6: 1-2 investida/agredir; 3-4 luz prismática médio 2d8 Energia + atordoado 1 rod Fort DT 14; 5 explosão curto 2d6 Energia Ref DT 14 metade, +1d6 adjacentes; 6 agredir desprevenido mas sem esquiva; se não puder agir ganha RD 5).",
          "desc": "*Comportamento Errático* (início do turno rola 1d6: 1-2 investida/agredir; 3-4 luz prismática médio 2d8 Energia + atordoado 1 rod Fort DT 14; 5 explosão curto 2d6 Energia Ref DT 14 metade, +1d6 adjacentes; 6 agredir desprevenido mas sem esquiva; se não puder agir ganha RD 5)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_anarquico",
          "name": "👁️ Presença Perturbadora (DT 14 • 2d6 mental)",
          "cost": "DT 14",
          "description": "Vontade DT 14 evita metade de 2d6 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 14 evita metade de 2d6 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_anarquico",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Energia 5 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Energia 5 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anarquico",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Comportamento Errático* (início do turno rola 1d6: 1-2 investida/agredir; 3-4 luz prismática médio 2d8 Energia + atordoado 1 rod Fort DT 14; 5 explosão curto 2d6 Energia Ref DT 14 metade, +1d6 adjacentes; 6 agredir desprevenido mas sem esquiva; se não puder agir ganha RD 5).",
          "desc": "*Comportamento Errático* (início do turno rola 1d6: 1-2 investida/agredir; 3-4 luz prismática médio 2d8 Energia + atordoado 1 rod Fort DT 14; 5 explosão curto 2d6 Energia Ref DT 14 metade, +1d6 adjacentes; 6 agredir desprevenido mas sem esquiva; se não puder agir ganha RD 5)."
        }
      ],
      "image": "assets/thumbnails/anarquico.webp",
      "sheetPictureURL": "assets/thumbnails/anarquico.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 20). Defesa 21, PV 30 (Machucado 15). RD: Energia 5.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 20). Defesa 21, PV 30 (Machucado 15). RD: Energia 5.",
        "anotation": ""
      }
    },
    {
      "id": "anarquico_descontrolado",
      "catalogIndex": 38,
      "name": "Anárquico Descontrolado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 120,
      "threat": "VD 120",
      "nex": "VD 120",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 120",
      "hp": 120,
      "max_hp": 120,
      "currentPv": 120,
      "maxPv": 120,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 28,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 21,
        "damage": "4d6",
        "nexImmune": "50%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e perfuração 10; Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte e perfuração 10; Energia 20",
      "attributes": {
        "dex": 4,
        "str": 3,
        "int": 2,
        "pre": 2,
        "con": 3,
        "AGI": 4,
        "FOR": 3,
        "INT": 2,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada Energética (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+15 • Dano: 4d12 impacto",
          "desc": "Teste: 4d20+15 • Dano: 4d12 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_anarquico_descontrolado",
          "name": "👁️ Presença Perturbadora (DT 21 • 4d6 mental)",
          "cost": "DT 21",
          "description": "Vontade DT 21 evita metade de 4d6 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 21 evita metade de 4d6 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_anarquico_descontrolado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anarquico_descontrolado",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Aceleração* (Livre: dano da pancada faz alvo sofrer 4d12 Energia no próximo turno se usar movimento+padrão ou completa); *Autodestruição* (Movimento: explode e morre, curto 8d12 Energia, Ref DT 25 metade, adjacentes -2d20 no teste).",
          "desc": "*Aceleração* (Livre: dano da pancada faz alvo sofrer 4d12 Energia no próximo turno se usar movimento+padrão ou completa); *Autodestruição* (Movimento: explode e morre, curto 8d12 Energia, Ref DT 25 metade, adjacentes -2d20 no teste)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_anarquico_descontrolado",
          "name": "👁️ Presença Perturbadora (DT 21 • 4d6 mental)",
          "cost": "DT 21",
          "description": "Vontade DT 21 evita metade de 4d6 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 21 evita metade de 4d6 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_anarquico_descontrolado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anarquico_descontrolado",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Aceleração* (Livre: dano da pancada faz alvo sofrer 4d12 Energia no próximo turno se usar movimento+padrão ou completa); *Autodestruição* (Movimento: explode e morre, curto 8d12 Energia, Ref DT 25 metade, adjacentes -2d20 no teste).",
          "desc": "*Aceleração* (Livre: dano da pancada faz alvo sofrer 4d12 Energia no próximo turno se usar movimento+padrão ou completa); *Autodestruição* (Movimento: explode e morre, curto 8d12 Energia, Ref DT 25 metade, adjacentes -2d20 no teste)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 120). Defesa 28, PV 120 (Machucado 60). RD: Balístico, corte e perfuração 10; Energia 20.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 120). Defesa 28, PV 120 (Machucado 60). RD: Balístico, corte e perfuração 10; Energia 20.",
        "anotation": ""
      }
    },
    {
      "id": "anomalia",
      "catalogIndex": 39,
      "name": "Anomalia",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 380,
      "threat": "VD 380",
      "nex": "VD 380",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 380",
      "hp": 1000,
      "max_hp": 1000,
      "currentPv": 1000,
      "maxPv": 1000,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 10,
      "movement": "0m (0q)",
      "speed": "0m (0q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "9d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Mergulhar na Anomalia para entendê-la no Outro Lado; transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidade a dano/condições (mantém PV).",
      "immunitiesText": "Dano e todas as condições",
      "resistancesText": "",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "",
      "attributes": {
        "dex": 0,
        "str": 0,
        "int": 5,
        "pre": 5,
        "con": 0,
        "AGI": 0,
        "FOR": 0,
        "INT": 5,
        "PRE": 5,
        "VIG": 0
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Romper Consciência",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "10d6",
          "damageType": "Mental (Von DT 41 metade)",
          "damage_type": "Mental (Von DT 41 metade)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio",
          "description": "Romper Consciência: 10d6 Mental (Von DT 41 metade)",
          "desc": "Romper Consciência: 10d6 Mental (Von DT 41 metade)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_anomalia",
          "name": "👁️ Presença Perturbadora (DT 45 • 9d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_anomalia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano e todas as condições • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Dano e todas as condições • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anomalia",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Existência Impossível* (existe dentro de portas/compartimentos abertos); *Imaterial* (não faz testes normais, imune a dano/condições até resolver Enigma).",
          "desc": "*Existência Impossível* (existe dentro de portas/compartimentos abertos); *Imaterial* (não faz testes normais, imune a dano/condições até resolver Enigma)."
        },
        {
          "id": "ab_4_anomalia",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Romper Consciência* (Livre, início do turno: sorteia 1 ser visível 10d6 mental, Von DT 41 metade; se insano é absorvido); *Manipular Ondas da Existência* (Livre, fim do turno: opera/sobrecarrega até 6 objetos tecnológicos em médio, 2d12 Energia por objeto, Ref DT 30 metade); *Manifestar o Impossível* (Completa: invoca criaturas de Energia somando até VD 240 em curto).",
          "desc": "*Romper Consciência* (Livre, início do turno: sorteia 1 ser visível 10d6 mental, Von DT 41 metade; se insano é absorvido); *Manipular Ondas da Existência* (Livre, fim do turno: opera/sobrecarrega até 6 objetos tecnológicos em médio, 2d12 Energia por objeto, Ref DT 30 metade); *Manifestar o Impossível* (Completa: invoca criaturas de Energia somando até VD 240 em curto)."
        },
        {
          "id": "ab_enigma_anomalia",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Mergulhar na Anomalia para entendê-la no Outro Lado; transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidade a dano/condições (mantém PV).",
          "desc": "Mergulhar na Anomalia para entendê-la no Outro Lado; transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidade a dano/condições (mantém PV)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_anomalia",
          "name": "👁️ Presença Perturbadora (DT 45 • 9d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 9d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_anomalia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano e todas as condições • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Dano e todas as condições • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anomalia",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Existência Impossível* (existe dentro de portas/compartimentos abertos); *Imaterial* (não faz testes normais, imune a dano/condições até resolver Enigma).",
          "desc": "*Existência Impossível* (existe dentro de portas/compartimentos abertos); *Imaterial* (não faz testes normais, imune a dano/condições até resolver Enigma)."
        },
        {
          "id": "ab_4_anomalia",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Romper Consciência* (Livre, início do turno: sorteia 1 ser visível 10d6 mental, Von DT 41 metade; se insano é absorvido); *Manipular Ondas da Existência* (Livre, fim do turno: opera/sobrecarrega até 6 objetos tecnológicos em médio, 2d12 Energia por objeto, Ref DT 30 metade); *Manifestar o Impossível* (Completa: invoca criaturas de Energia somando até VD 240 em curto).",
          "desc": "*Romper Consciência* (Livre, início do turno: sorteia 1 ser visível 10d6 mental, Von DT 41 metade; se insano é absorvido); *Manipular Ondas da Existência* (Livre, fim do turno: opera/sobrecarrega até 6 objetos tecnológicos em médio, 2d12 Energia por objeto, Ref DT 30 metade); *Manifestar o Impossível* (Completa: invoca criaturas de Energia somando até VD 240 em curto)."
        },
        {
          "id": "ab_enigma_anomalia",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Mergulhar na Anomalia para entendê-la no Outro Lado; transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidade a dano/condições (mantém PV).",
          "desc": "Mergulhar na Anomalia para entendê-la no Outro Lado; transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidade a dano/condições (mantém PV)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 380). Defesa 10, PV 1000 (Machucado 500). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 380). Defesa 10, PV 1000 (Machucado 500). Possui Enigma de Medo.",
        "anotation": "Mergulhar na Anomalia para entendê-la no Outro Lado; transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidade a dano/condições (mantém PV)."
      }
    },
    {
      "id": "anomiatico",
      "catalogIndex": 40,
      "name": "Anomiático",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 240,
      "threat": "VD 240",
      "nex": "VD 240",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 240",
      "hp": 600,
      "max_hp": 600,
      "currentPv": 600,
      "maxPv": 600,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 41,
      "movement": "18m (12q)",
      "speed": "18m (12q)",
      "disturbingPresence": {
        "dt": 30,
        "damage": "6d8",
        "nexImmune": "75%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e perfuração 10; Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte e perfuração 10; Energia 20",
      "attributes": {
        "dex": 5,
        "str": 3,
        "int": 1,
        "pre": 4,
        "con": 3,
        "AGI": 5,
        "FOR": 3,
        "INT": 1,
        "PRE": 4,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garra Desintegradora (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12+20",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+30 • Dano: 4d12+20 Energia",
          "desc": "Teste: 5d20+30 • Dano: 4d12+20 Energia"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_anomiatico",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d8 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune)."
        },
        {
          "id": "ab_def_anomiatico",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anomiatico",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Comportamento Errático* (Livre, início do turno rola 3x 1d6: 1-2 salta 18m e ataca com garras; 3 facho de Energia adjacente a alvo aleatório; 4 explode perdendo 50 PV e causando 8d12+20 adj / 6d12+20 curto / 4d12+20 médio Energia [Ref DT 30 metade em curto/médio]; 5 desprevenido mas sem esquiva; 6 toca adjacente 10d12+20 Energia Fort DT 30 metade; +10 RD por ação perdida).",
          "desc": "*Comportamento Errático* (Livre, início do turno rola 3x 1d6: 1-2 salta 18m e ataca com garras; 3 facho de Energia adjacente a alvo aleatório; 4 explode perdendo 50 PV e causando 8d12+20 adj / 6d12+20 curto / 4d12+20 médio Energia [Ref DT 30 metade em curto/médio]; 5 desprevenido mas sem esquiva; 6 toca adjacente 10d12+20 Energia Fort DT 30 metade; +10 RD por ação perdida)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_anomiatico",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d8 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d8 de dano mental (NEX 75%+ imune)."
        },
        {
          "id": "ab_def_anomiatico",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_anomiatico",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Comportamento Errático* (Livre, início do turno rola 3x 1d6: 1-2 salta 18m e ataca com garras; 3 facho de Energia adjacente a alvo aleatório; 4 explode perdendo 50 PV e causando 8d12+20 adj / 6d12+20 curto / 4d12+20 médio Energia [Ref DT 30 metade em curto/médio]; 5 desprevenido mas sem esquiva; 6 toca adjacente 10d12+20 Energia Fort DT 30 metade; +10 RD por ação perdida).",
          "desc": "*Comportamento Errático* (Livre, início do turno rola 3x 1d6: 1-2 salta 18m e ataca com garras; 3 facho de Energia adjacente a alvo aleatório; 4 explode perdendo 50 PV e causando 8d12+20 adj / 6d12+20 curto / 4d12+20 médio Energia [Ref DT 30 metade em curto/médio]; 5 desprevenido mas sem esquiva; 6 toca adjacente 10d12+20 Energia Fort DT 30 metade; +10 RD por ação perdida)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 240). Defesa 41, PV 600 (Machucado 300). RD: Balístico, corte e perfuração 10; Energia 20.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 240). Defesa 41, PV 600 (Machucado 300). RD: Balístico, corte e perfuração 10; Energia 20.",
        "anotation": ""
      }
    },
    {
      "id": "ciborgue",
      "catalogIndex": 41,
      "name": "Ciborgue",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 80,
      "threat": "VD 80",
      "nex": "VD 80",
      "element": "Energia",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 80",
      "hp": 160,
      "max_hp": 160,
      "currentPv": 160,
      "maxPv": 160,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 25,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "2d6",
        "nexImmune": "40%"
      },
      "enigmaOfFear": "Resolver a fraqueza específica de cada um dos 4 estados enquanto ativo; sem estados, desativa (Defesa 10, deslocamento 0m).",
      "immunitiesText": "Condições de paralisia",
      "resistancesText": "Balístico, corte e perfuração 10; Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte e perfuração 10; Energia 20",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 2,
        "pre": 2,
        "con": 3,
        "AGI": 3,
        "FOR": 3,
        "INT": 2,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Braço Laminado (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d12+10+3d20+10+2d8+10",
          "damageType": "corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto",
          "damage_type": "corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto",
          "criticalRange": 18,
          "crit_threat": 18,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d12+10 corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto",
          "desc": "Teste: 3d20+10 • Dano: 1d12+10 corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_ciborgue",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 40%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 40%+ imune)."
        },
        {
          "id": "ab_def_ciborgue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_ciborgue",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Regeneração Energética* (cura 20 PV início do turno; perde se perder 3+ estados); *Estado de Combate* (assume Alpha, Beta, Gama ou Delta no início do turno).",
          "desc": "*Regeneração Energética* (cura 20 PV início do turno; perde se perder 3+ estados); *Estado de Combate* (assume Alpha, Beta, Gama ou Delta no início do turno)."
        },
        {
          "id": "ab_4_ciborgue",
          "name": "⚡ Estados/Ataques",
          "cost": "Ação / Passiva",
          "description": "*Alpha:* Braço Laminado (corpo a corpo x2) 3d20+10, crít 18 | 1d12+10 corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto; *Investida Energética* (Completa: avança 24m, +1d20 ataque, 4d8+10 + derruba Fort DT 20). *Gama:* Canhão (distância, Longo) 3d20+10 | 4d12+5 Energia. *Delta:* Raio Energético (distância, Médio) 3d20+10 | 1d12+5 Energia + *Desorientar* (Livre: alquebrado/atordoado Von DT 20) + *Criar Barreira* (Movimento: +5 Defesa) + *Reiniciar* (Movimento: encerra 1 condição).",
          "desc": "*Alpha:* Braço Laminado (corpo a corpo x2) 3d20+10, crít 18 | 1d12+10 corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto; *Investida Energética* (Completa: avança 24m, +1d20 ataque, 4d8+10 + derruba Fort DT 20). *Gama:* Canhão (distância, Longo) 3d20+10 | 4d12+5 Energia. *Delta:* Raio Energético (distância, Médio) 3d20+10 | 1d12+5 Energia + *Desorientar* (Livre: alquebrado/atordoado Von DT 20) + *Criar Barreira* (Movimento: +5 Defesa) + *Reiniciar* (Movimento: encerra 1 condição)."
        },
        {
          "id": "ab_enigma_ciborgue",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Resolver a fraqueza específica de cada um dos 4 estados enquanto ativo; sem estados, desativa (Defesa 10, deslocamento 0m).",
          "desc": "Resolver a fraqueza específica de cada um dos 4 estados enquanto ativo; sem estados, desativa (Defesa 10, deslocamento 0m)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_ciborgue",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d6 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 40%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d6 de dano mental (NEX 40%+ imune)."
        },
        {
          "id": "ab_def_ciborgue",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_ciborgue",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Regeneração Energética* (cura 20 PV início do turno; perde se perder 3+ estados); *Estado de Combate* (assume Alpha, Beta, Gama ou Delta no início do turno).",
          "desc": "*Regeneração Energética* (cura 20 PV início do turno; perde se perder 3+ estados); *Estado de Combate* (assume Alpha, Beta, Gama ou Delta no início do turno)."
        },
        {
          "id": "ab_4_ciborgue",
          "name": "⚡ Estados/Ataques",
          "cost": "Ação / Passiva",
          "description": "*Alpha:* Braço Laminado (corpo a corpo x2) 3d20+10, crít 18 | 1d12+10 corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto; *Investida Energética* (Completa: avança 24m, +1d20 ataque, 4d8+10 + derruba Fort DT 20). *Gama:* Canhão (distância, Longo) 3d20+10 | 4d12+5 Energia. *Delta:* Raio Energético (distância, Médio) 3d20+10 | 1d12+5 Energia + *Desorientar* (Livre: alquebrado/atordoado Von DT 20) + *Criar Barreira* (Movimento: +5 Defesa) + *Reiniciar* (Movimento: encerra 1 condição).",
          "desc": "*Alpha:* Braço Laminado (corpo a corpo x2) 3d20+10, crít 18 | 1d12+10 corte. *Beta:* Punho Energizado (corpo a corpo) 3d20+10 | 2d8+10 impacto; *Investida Energética* (Completa: avança 24m, +1d20 ataque, 4d8+10 + derruba Fort DT 20). *Gama:* Canhão (distância, Longo) 3d20+10 | 4d12+5 Energia. *Delta:* Raio Energético (distância, Médio) 3d20+10 | 1d12+5 Energia + *Desorientar* (Livre: alquebrado/atordoado Von DT 20) + *Criar Barreira* (Movimento: +5 Defesa) + *Reiniciar* (Movimento: encerra 1 condição)."
        },
        {
          "id": "ab_enigma_ciborgue",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Resolver a fraqueza específica de cada um dos 4 estados enquanto ativo; sem estados, desativa (Defesa 10, deslocamento 0m).",
          "desc": "Resolver a fraqueza específica de cada um dos 4 estados enquanto ativo; sem estados, desativa (Defesa 10, deslocamento 0m)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Grande • VD 80). Defesa 25, PV 160 (Machucado 80). RD: Balístico, corte e perfuração 10; Energia 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Energia • Grande • VD 80). Defesa 25, PV 160 (Machucado 80). RD: Balístico, corte e perfuração 10; Energia 20. Possui Enigma de Medo.",
        "anotation": "Resolver a fraqueza específica de cada um dos 4 estados enquanto ativo; sem estados, desativa (Defesa 10, deslocamento 0m)."
      }
    },
    {
      "id": "infecticidio",
      "catalogIndex": 42,
      "name": "Infecticídio",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 280,
      "threat": "VD 280",
      "nex": "VD 280",
      "element": "Energia",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 280",
      "hp": 600,
      "max_hp": 600,
      "currentPv": 600,
      "maxPv": 600,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 25,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "8d6",
        "nexImmune": "85%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, perfuração e Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte, perfuração e Energia 20",
      "attributes": {
        "dex": 3,
        "str": 5,
        "int": 1,
        "pre": 1,
        "con": 5,
        "AGI": 3,
        "FOR": 5,
        "INT": 1,
        "PRE": 1,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancadas Infectadas (x3)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d12+20",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+30 • Dano: 4d12+20 Energia",
          "desc": "Teste: 5d20+30 • Dano: 4d12+20 Energia"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_infecticidio",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune)."
        },
        {
          "id": "ab_def_infecticidio",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_infecticidio",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Horda* (sofre metade de alvo único, dobro de área; mesmo errando ataque causa metade do dano, salvo esquiva).",
          "desc": "*Horda* (sofre metade de alvo único, dobro de área; mesmo errando ataque causa metade do dano, salvo esquiva)."
        },
        {
          "id": "ab_4_infecticidio",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Infecção* (Livre: vírus do infecticídio Fort DT 30 evita); *Consumação Insidiosa* (Reação: reduzir a 0 PV cura 50 PV); *Atropelar* (Completa: dobro deslocamento fazendo 1 pancada em cada espaço atravessado).",
          "desc": "*Infecção* (Livre: vírus do infecticídio Fort DT 30 evita); *Consumação Insidiosa* (Reação: reduzir a 0 PV cura 50 PV); *Atropelar* (Completa: dobro deslocamento fazendo 1 pancada em cada espaço atravessado)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_infecticidio",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 85%+ imune)."
        },
        {
          "id": "ab_def_infecticidio",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_infecticidio",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Horda* (sofre metade de alvo único, dobro de área; mesmo errando ataque causa metade do dano, salvo esquiva).",
          "desc": "*Horda* (sofre metade de alvo único, dobro de área; mesmo errando ataque causa metade do dano, salvo esquiva)."
        },
        {
          "id": "ab_4_infecticidio",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Infecção* (Livre: vírus do infecticídio Fort DT 30 evita); *Consumação Insidiosa* (Reação: reduzir a 0 PV cura 50 PV); *Atropelar* (Completa: dobro deslocamento fazendo 1 pancada em cada espaço atravessado).",
          "desc": "*Infecção* (Livre: vírus do infecticídio Fort DT 30 evita); *Consumação Insidiosa* (Reação: reduzir a 0 PV cura 50 PV); *Atropelar* (Completa: dobro deslocamento fazendo 1 pancada em cada espaço atravessado)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Enorme • VD 280). Defesa 25, PV 600 (Machucado 300). RD: Balístico, corte, perfuração e Energia 20.",
      "description": {
        "history": "Criatura Paranormal (Energia • Enorme • VD 280). Defesa 25, PV 600 (Machucado 300). RD: Balístico, corte, perfuração e Energia 20.",
        "anotation": ""
      }
    },
    {
      "id": "perturbado_de_energia",
      "catalogIndex": 43,
      "name": "Perturbado de Energia",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 40",
      "hp": 60,
      "max_hp": 60,
      "currentPv": 60,
      "maxPv": 60,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 19,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "2d8",
        "nexImmune": "30%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e perfuração 5; Energia 10",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte e perfuração 5; Energia 10",
      "attributes": {
        "dex": 4,
        "str": 1,
        "int": 0,
        "pre": 0,
        "con": 0,
        "AGI": 4,
        "FOR": 1,
        "INT": 0,
        "PRE": 0,
        "VIG": 0
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Toque Plasmático (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+10 • Dano: 2d12 Energia",
          "desc": "Teste: 4d20+10 • Dano: 2d12 Energia"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_perturbado_de_energia",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d8 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d8 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d8 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_perturbado_de_energia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 5; Energia 10 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 5; Energia 10 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_perturbado_de_energia",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Implantar Confusão* (Livre, 1x/rod: agarrar 4d20+10 após toque; causa 2d8 mental [Von DT 15 metade] + vulnerabilidade a Energia na cena).",
          "desc": "*Implantar Confusão* (Livre, 1x/rod: agarrar 4d20+10 após toque; causa 2d8 mental [Von DT 15 metade] + vulnerabilidade a Energia na cena)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_perturbado_de_energia",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d8 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d8 de dano mental (NEX 30%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d8 de dano mental (NEX 30%+ imune)."
        },
        {
          "id": "ab_def_perturbado_de_energia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 5; Energia 10 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 5; Energia 10 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_perturbado_de_energia",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Implantar Confusão* (Livre, 1x/rod: agarrar 4d20+10 após toque; causa 2d8 mental [Von DT 15 metade] + vulnerabilidade a Energia na cena).",
          "desc": "*Implantar Confusão* (Livre, 1x/rod: agarrar 4d20+10 após toque; causa 2d8 mental [Von DT 15 metade] + vulnerabilidade a Energia na cena)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 40). Defesa 19, PV 60 (Machucado 30). RD: Balístico, corte e perfuração 5; Energia 10.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 40). Defesa 19, PV 60 (Machucado 30). RD: Balístico, corte e perfuração 5; Energia 10.",
        "anotation": ""
      }
    },
    {
      "id": "sukkalgir",
      "catalogIndex": 44,
      "name": "Sukkalgir",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 160,
      "threat": "VD 160",
      "nex": "VD 160",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 160",
      "hp": 220,
      "max_hp": 220,
      "currentPv": 220,
      "maxPv": 220,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 34,
      "movement": "Voo 18m (12q)",
      "speed": "Voo 18m (12q)",
      "disturbingPresence": {
        "dt": 25,
        "damage": "4d8",
        "nexImmune": "55%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "Dano balístico, corte e perfuração",
      "resistancesText": "Impacto e Energia 10",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Impacto e Energia 10",
      "attributes": {
        "dex": 3,
        "str": 2,
        "int": 3,
        "pre": 3,
        "con": 2,
        "AGI": 3,
        "FOR": 2,
        "INT": 3,
        "PRE": 3,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida do Outro Lado (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12",
          "damageType": "mental",
          "damage_type": "mental",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 2d12 mental",
          "desc": "Teste: 3d20+15 • Dano: 2d12 mental"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_sukkalgir",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune)."
        },
        {
          "id": "ab_def_sukkalgir",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano balístico, corte e perfuração • Resistências (RD): Impacto e Energia 10 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Dano balístico, corte e perfuração • Resistências (RD): Impacto e Energia 10 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_sukkalgir",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Aura Desesperada* (início turno em curto 2d12 mental, Von DT 25 metade); *Espírito Plasmático* (atravessa paredes).",
          "desc": "*Aura Desesperada* (início turno em curto 2d12 mental, Von DT 25 metade); *Espírito Plasmático* (atravessa paredes)."
        },
        {
          "id": "ab_4_sukkalgir",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Livre: mordida agarra 3d20+15); *Grito de Desespero* (Completa: médio 3d12 mental, Von DT 20 metade, cobertura dá +5).",
          "desc": "*Agarrão* (Livre: mordida agarra 3d20+15); *Grito de Desespero* (Completa: médio 3d12 mental, Von DT 20 metade, cobertura dá +5)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_sukkalgir",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune)."
        },
        {
          "id": "ab_def_sukkalgir",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano balístico, corte e perfuração • Resistências (RD): Impacto e Energia 10 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Dano balístico, corte e perfuração • Resistências (RD): Impacto e Energia 10 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_sukkalgir",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Aura Desesperada* (início turno em curto 2d12 mental, Von DT 25 metade); *Espírito Plasmático* (atravessa paredes).",
          "desc": "*Aura Desesperada* (início turno em curto 2d12 mental, Von DT 25 metade); *Espírito Plasmático* (atravessa paredes)."
        },
        {
          "id": "ab_4_sukkalgir",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Livre: mordida agarra 3d20+15); *Grito de Desespero* (Completa: médio 3d12 mental, Von DT 20 metade, cobertura dá +5).",
          "desc": "*Agarrão* (Livre: mordida agarra 3d20+15); *Grito de Desespero* (Completa: médio 3d12 mental, Von DT 20 metade, cobertura dá +5)."
        }
      ],
      "image": "assets/thumbnails/sukkal.webp",
      "sheetPictureURL": "assets/thumbnails/sukkal.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 160). Defesa 34, PV 220 (Machucado 110). RD: Impacto e Energia 10.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 160). Defesa 34, PV 220 (Machucado 110). RD: Impacto e Energia 10.",
        "anotation": ""
      }
    },
    {
      "id": "telopsia",
      "catalogIndex": 45,
      "name": "Telopsia",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 340,
      "threat": "VD 340",
      "nex": "VD 340",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 340",
      "hp": 560,
      "max_hp": 560,
      "currentPv": 560,
      "maxPv": 560,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 48,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "10d6",
        "nexImmune": "99%"
      },
      "enigmaOfFear": "Encontrar e destruir a fita VHS amaldiçoada (reduz PV a 0 e o destrói definitivamente; senão sempre retorna).",
      "immunitiesText": "Condições de paralisia",
      "resistancesText": "Balístico, corte, perfuração e Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte, perfuração e Energia 20",
      "attributes": {
        "dex": 4,
        "str": 2,
        "int": 3,
        "pre": 5,
        "con": 2,
        "AGI": 4,
        "FOR": 2,
        "INT": 3,
        "PRE": 5,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Toque Desintegrador (x3)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "6d12+30",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+35 • Dano: 6d12+30 Energia",
          "desc": "Teste: 4d20+35 • Dano: 6d12+30 Energia"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_telopsia",
          "name": "👁️ Presença Perturbadora (DT 40 • 10d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune).",
          "desc": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune)."
        },
        {
          "id": "ab_def_telopsia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_telopsia",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Viajar pela Tela* (Movimento: teletransporta p/ tela em longo + desloca 9m); *Tela Zumbificadora* (Padrão: médio 6d6 mental + confuso [ou fascinado se já confuso], Von DT 30 metade/evita); *Prender na Tela* (Completa: curto Fort DT 30 ou paralisado dentro da tela sofrendo 2d12 mental/turno; 50+ dano no telopsia permite novo Fort).",
          "desc": "*Viajar pela Tela* (Movimento: teletransporta p/ tela em longo + desloca 9m); *Tela Zumbificadora* (Padrão: médio 6d6 mental + confuso [ou fascinado se já confuso], Von DT 30 metade/evita); *Prender na Tela* (Completa: curto Fort DT 30 ou paralisado dentro da tela sofrendo 2d12 mental/turno; 50+ dano no telopsia permite novo Fort)."
        },
        {
          "id": "ab_enigma_telopsia",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Encontrar e destruir a fita VHS amaldiçoada (reduz PV a 0 e o destrói definitivamente; senão sempre retorna).",
          "desc": "Encontrar e destruir a fita VHS amaldiçoada (reduz PV a 0 e o destrói definitivamente; senão sempre retorna)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_telopsia",
          "name": "👁️ Presença Perturbadora (DT 40 • 10d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune).",
          "desc": "Vontade DT 40 evita metade de 10d6 de dano mental (NEX 99%+ imune)."
        },
        {
          "id": "ab_def_telopsia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_telopsia",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Viajar pela Tela* (Movimento: teletransporta p/ tela em longo + desloca 9m); *Tela Zumbificadora* (Padrão: médio 6d6 mental + confuso [ou fascinado se já confuso], Von DT 30 metade/evita); *Prender na Tela* (Completa: curto Fort DT 30 ou paralisado dentro da tela sofrendo 2d12 mental/turno; 50+ dano no telopsia permite novo Fort).",
          "desc": "*Viajar pela Tela* (Movimento: teletransporta p/ tela em longo + desloca 9m); *Tela Zumbificadora* (Padrão: médio 6d6 mental + confuso [ou fascinado se já confuso], Von DT 30 metade/evita); *Prender na Tela* (Completa: curto Fort DT 30 ou paralisado dentro da tela sofrendo 2d12 mental/turno; 50+ dano no telopsia permite novo Fort)."
        },
        {
          "id": "ab_enigma_telopsia",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Encontrar e destruir a fita VHS amaldiçoada (reduz PV a 0 e o destrói definitivamente; senão sempre retorna).",
          "desc": "Encontrar e destruir a fita VHS amaldiçoada (reduz PV a 0 e o destrói definitivamente; senão sempre retorna)."
        }
      ],
      "image": "assets/thumbnails/telopsia.webp",
      "sheetPictureURL": "assets/thumbnails/telopsia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 340). Defesa 48, PV 560 (Machucado 280). RD: Balístico, corte, perfuração e Energia 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 340). Defesa 48, PV 560 (Machucado 280). RD: Balístico, corte, perfuração e Energia 20. Possui Enigma de Medo.",
        "anotation": "Encontrar e destruir a fita VHS amaldiçoada (reduz PV a 0 e o destrói definitivamente; senão sempre retorna)."
      }
    },
    {
      "id": "tempestuoso",
      "catalogIndex": 46,
      "name": "Tempestuoso",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 360,
      "threat": "VD 360",
      "nex": "VD 360",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 360",
      "hp": 950,
      "max_hp": 950,
      "currentPv": 950,
      "maxPv": 950,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 56,
      "movement": "24m (12q)",
      "speed": "24m (12q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "8d8",
        "nexImmune": null
      },
      "enigmaOfFear": null,
      "immunitiesText": "Condições de paralisia",
      "resistancesText": "Balístico, corte, perfuração e Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte, perfuração e Energia 20",
      "attributes": {
        "dex": 5,
        "str": 4,
        "int": 2,
        "pre": 5,
        "con": 4,
        "AGI": 5,
        "FOR": 4,
        "INT": 2,
        "PRE": 5,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras Radioativas (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d20+20",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 5d20+40 • Dano: 4d20+20 Energia",
          "desc": "Teste: 5d20+40 • Dano: 4d20+20 Energia"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_tempestuoso",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_tempestuoso",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_tempestuoso",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Aura Radioativa* (início turno em curto 2d20+20 Energia, Fort DT 40 metade); *Espectro Radioativo* (ataques/habilidades corpo a corpo alcançam Curto).",
          "desc": "*Aura Radioativa* (início turno em curto 2d20+20 Energia, Fort DT 40 metade); *Espectro Radioativo* (ataques/habilidades corpo a corpo alcançam Curto)."
        },
        {
          "id": "ab_4_tempestuoso",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Raio de Energia Radioativa* (Livre: acertar 2 garras no mesmo ser projeta raio em outro alvo médio 4d20+20 Energia, Ref DT 40 metade); *Expandir em Radiação* (Completa: longo 10d20+20 Energia, Ref DT 40 metade; perde 100 PV).",
          "desc": "*Raio de Energia Radioativa* (Livre: acertar 2 garras no mesmo ser projeta raio em outro alvo médio 4d20+20 Energia, Ref DT 40 metade); *Expandir em Radiação* (Completa: longo 10d20+20 Energia, Ref DT 40 metade; perde 100 PV)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_tempestuoso",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_tempestuoso",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia • Resistências (RD): Balístico, corte, perfuração e Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_tempestuoso",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Aura Radioativa* (início turno em curto 2d20+20 Energia, Fort DT 40 metade); *Espectro Radioativo* (ataques/habilidades corpo a corpo alcançam Curto).",
          "desc": "*Aura Radioativa* (início turno em curto 2d20+20 Energia, Fort DT 40 metade); *Espectro Radioativo* (ataques/habilidades corpo a corpo alcançam Curto)."
        },
        {
          "id": "ab_4_tempestuoso",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Raio de Energia Radioativa* (Livre: acertar 2 garras no mesmo ser projeta raio em outro alvo médio 4d20+20 Energia, Ref DT 40 metade); *Expandir em Radiação* (Completa: longo 10d20+20 Energia, Ref DT 40 metade; perde 100 PV).",
          "desc": "*Raio de Energia Radioativa* (Livre: acertar 2 garras no mesmo ser projeta raio em outro alvo médio 4d20+20 Energia, Ref DT 40 metade); *Expandir em Radiação* (Completa: longo 10d20+20 Energia, Ref DT 40 metade; perde 100 PV)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 360). Defesa 56, PV 950 (Machucado 475). RD: Balístico, corte, perfuração e Energia 20.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 360). Defesa 56, PV 950 (Machucado 475). RD: Balístico, corte, perfuração e Energia 20.",
        "anotation": ""
      }
    },
    {
      "id": "viajante",
      "catalogIndex": 47,
      "name": "Viajante",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 200,
      "threat": "VD 200",
      "nex": "VD 200",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 200",
      "hp": 360,
      "max_hp": 360,
      "currentPv": 360,
      "maxPv": 360,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 34,
      "movement": "9m (6q), Escalada 9m (6q)",
      "speed": "9m (6q), Escalada 9m (6q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "6d6",
        "nexImmune": "60%"
      },
      "enigmaOfFear": "Fotografá-lo com dispositivo de captura de imagem remove *Invisibilidade Permanente* até o início do próximo turno de quem fotografou.",
      "immunitiesText": "",
      "resistancesText": "Balístico, corte e perfuração 10; Energia 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte e perfuração 10; Energia 20",
      "attributes": {
        "dex": 4,
        "str": 2,
        "int": 3,
        "pre": 4,
        "con": 2,
        "AGI": 4,
        "FOR": 2,
        "INT": 3,
        "PRE": 4,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12+10",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+15 • Dano: 2d12+10 impacto",
          "desc": "Teste: 4d20+15 • Dano: 2d12+10 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_viajante",
          "name": "👁️ Presença Perturbadora (DT 20 • 6d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 6d6 de dano mental (NEX 60%+ imune).",
          "desc": "Vontade DT 20 evita metade de 6d6 de dano mental (NEX 60%+ imune)."
        },
        {
          "id": "ab_def_viajante",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_viajante",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Invisibilidade Permanente* (camuflagem total, +15 Furtividade, alvos desprevenidos).",
          "desc": "*Invisibilidade Permanente* (camuflagem total, +15 Furtividade, alvos desprevenidos)."
        },
        {
          "id": "ab_4_viajante",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Livre: pancada agarra 2d20+15); *Devorar Memória* (Completa: agarrado sofre 4d12 mental e esquece 1 pessoa, Von DT 29 metade/evita; cada ser perturbado dá +1d12 dano na pancada na cena).",
          "desc": "*Agarrão* (Livre: pancada agarra 2d20+15); *Devorar Memória* (Completa: agarrado sofre 4d12 mental e esquece 1 pessoa, Von DT 29 metade/evita; cada ser perturbado dá +1d12 dano na pancada na cena)."
        },
        {
          "id": "ab_enigma_viajante",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Fotografá-lo com dispositivo de captura de imagem remove *Invisibilidade Permanente* até o início do próximo turno de quem fotografou.",
          "desc": "Fotografá-lo com dispositivo de captura de imagem remove *Invisibilidade Permanente* até o início do próximo turno de quem fotografou."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_viajante",
          "name": "👁️ Presença Perturbadora (DT 20 • 6d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 6d6 de dano mental (NEX 60%+ imune).",
          "desc": "Vontade DT 20 evita metade de 6d6 de dano mental (NEX 60%+ imune)."
        },
        {
          "id": "ab_def_viajante",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte e perfuração 10; Energia 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_viajante",
          "name": "⚡ Passiva",
          "cost": "Ação / Passiva",
          "description": "*Invisibilidade Permanente* (camuflagem total, +15 Furtividade, alvos desprevenidos).",
          "desc": "*Invisibilidade Permanente* (camuflagem total, +15 Furtividade, alvos desprevenidos)."
        },
        {
          "id": "ab_4_viajante",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrão* (Livre: pancada agarra 2d20+15); *Devorar Memória* (Completa: agarrado sofre 4d12 mental e esquece 1 pessoa, Von DT 29 metade/evita; cada ser perturbado dá +1d12 dano na pancada na cena).",
          "desc": "*Agarrão* (Livre: pancada agarra 2d20+15); *Devorar Memória* (Completa: agarrado sofre 4d12 mental e esquece 1 pessoa, Von DT 29 metade/evita; cada ser perturbado dá +1d12 dano na pancada na cena)."
        },
        {
          "id": "ab_enigma_viajante",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Fotografá-lo com dispositivo de captura de imagem remove *Invisibilidade Permanente* até o início do próximo turno de quem fotografou.",
          "desc": "Fotografá-lo com dispositivo de captura de imagem remove *Invisibilidade Permanente* até o início do próximo turno de quem fotografou."
        }
      ],
      "image": "assets/thumbnails/viajante.webp",
      "sheetPictureURL": "assets/thumbnails/viajante.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 200). Defesa 34, PV 360 (Machucado 180). RD: Balístico, corte e perfuração 10; Energia 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 200). Defesa 34, PV 360 (Machucado 180). RD: Balístico, corte e perfuração 10; Energia 20. Possui Enigma de Medo.",
        "anotation": "Fotografá-lo com dispositivo de captura de imagem remove *Invisibilidade Permanente* até o início do próximo turno de quem fotografou."
      }
    },
    {
      "id": "o_anfitriao",
      "catalogIndex": 48,
      "name": "Anfitrião",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "reliquia",
      "sourceBook": "ordem_1_3",
      "vd": 413,
      "threat": "VD 413",
      "nex": "VD 413",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Relíquia de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 413",
      "hp": 1413,
      "max_hp": 1413,
      "currentPv": 1413,
      "maxPv": 1413,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 20,
      "max_pe": 20,
      "currentPe": 20,
      "maxPe": 20,
      "defense": 59,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 45,
        "damage": "10d8",
        "nexImmune": null
      },
      "enigmaOfFear": "Só pode ser enfrentado sob proteção do Equilíbrio (Máscara do Desespero — *Destronar o Anfitrião*). Resolver seu Enigma de Medo remove a imunidade a dano do Anfitrião.",
      "immunitiesText": "Condições de paralisia, dano, dano e efeitos de Energia",
      "resistancesText": "",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "",
      "attributes": {
        "dex": 7,
        "str": 5,
        "int": 6,
        "pre": 6,
        "con": 5,
        "AGI": 7,
        "FOR": 5,
        "INT": 6,
        "PRE": 6,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "35",
          "bonus": 35,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_liber",
          "name": "Corte Caótico (Liber)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 7,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d12+20",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "7d20+45 | 3d12+20 Energia + Romance Forçado (2 alvos decidem quem sofre o dano).",
          "desc": "7d20+45 | 3d12+20 Energia + Romance Forçado."
        },
        {
          "id": "atk_plautus",
          "name": "Lança e Adaga (x2 — Plautus)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 7,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d12+20",
          "damageType": "Energia (+4d12 desprevenido/flanqueado)",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "7d20+45 (x2) | 2d12+20 Energia (+4d12 Energia se alvo desprevenido ou flanqueado).",
          "desc": "7d20+45 (x2) | 2d12+20 Energia (+4d12 Eu Sou o Caos)."
        },
        {
          "id": "atk_silenus",
          "name": "Corte de Água (Silenus)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 7,
          "bonus": 45,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "5d12+20",
          "damageType": "Energia + Asfixia (Fort DT 35)",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "7d20+45 | 5d12+20 Energia + Afogamento (Fortitude DT 35 evita).",
          "desc": "7d20+45 | 5d12+20 Energia + Afogamento (Fort DT 35)."
        },
        {
          "id": "atk_aeneas",
          "name": "Queimar (Aeneas — Cone Médio)",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Ataque à Distância",
          "testDice": 6,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "10d6+20",
          "damageType": "Energia (Ref DT 45 metade)",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio (Cone)",
          "description": "Cone em alcance médio: 10d6+20 Energia (Reflexos DT 45 reduz à metade).",
          "desc": "Cone médio: 10d6+20 Energia (Ref DT 45 metade)."
        },
        {
          "id": "atk_amphitruo",
          "name": "Teatro (Amphitruo)",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Ataque à Distância",
          "testDice": 6,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "10d6",
          "damageType": "Mental (Artes DT 35 ou Von DT 45 evita)",
          "damage_type": "Mental",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio",
          "description": "Causa 10d6 de dano mental (Artes DT 35 ou Vontade DT 45 evita).",
          "desc": "10d6 mental (Artes DT 35 ou Von DT 45 evita)."
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_anfitriao",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_anfitriao",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, dano, dano e efeitos de Energia • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia, dano, dano e efeitos de Energia • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_o_anfitriao",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Potência de Energia* (AGI/INT +35, demais +25); *Ato 1* (divide-se em 5 facetas — *Amphitruo, Aeneas, Liber, Silenus, Plautus* — cada uma com 250 PV, RD 20 e suas habilidades próprias); *Ato 2* (forma única com 1413 PV, todas as habilidades e 3 ações padrão diferentes/rodada); *Transformar a Morte* (resolve Enigma de Medo do Deus da Morte); *Trilha Sonora (Ato 2)* (início do turno longo 2d10 mental); *Roleta Maluca (Ato 2)* (início do turno longo 1d6: 1 -5 Def; 2 gasta ação completa sem sentido ou 4d10 mental; 3 4d20 Energia; 4 -1d20 Pontaria; 5 -1d20 Luta; 6 nada).",
          "desc": "*Potência de Energia* (AGI/INT +35, demais +25); *Ato 1* (divide-se em 5 facetas — *Amphitruo, Aeneas, Liber, Silenus, Plautus* — cada uma com 250 PV, RD 20 e suas habilidades próprias); *Ato 2* (forma única com 1413 PV, todas as habilidades e 3 ações padrão diferentes/rodada); *Transformar a Morte* (resolve Enigma de Medo do Deus da Morte); *Trilha Sonora (Ato 2)* (início do turno longo 2d10 mental); *Roleta Maluca (Ato 2)* (início do turno longo 1d6: 1 -5 Def; 2 gasta ação completa sem sentido ou 4d10 mental; 3 4d20 Energia; 4 -1d20 Pontaria; 5 -1d20 Luta; 6 nada)."
        },
        {
          "id": "ab_4_o_anfitriao",
          "name": "⚡ Ações/Ataques",
          "cost": "Ação / Passiva",
          "description": "*Teatro (Amphitruo — Padrão)*: 10d6 mental (Artes DT 35 ou Von DT 45 evita); *Queimar (Aeneas — Padrão)*: cone médio 10d6+20 Energia (Ref DT 45 metade); *Corte Caótico (Liber — Padrão)*: corpo a corpo 7d20+45 | 3d12+20 Energia + *Romance Forçado* (Livre: 2 alvos decidem quem sofre o dano); *Lança e Adaga (Plautus — Padrão)*: corpo a corpo x2 7d20+45 | 2d12+20 Energia + *Eu Sou o Caos* (Livre: +4d12 Energia desprevenido/flanqueado); *Corte de Água (Silenus — Padrão)*: corpo a corpo 7d20+45 | 5d12+20 Energia + *Afogamento* (Livre: asfixiado Fort DT 35 evita/repete); *Teletransporte* (Movimento: alcance médio).",
          "desc": "*Teatro (Amphitruo — Padrão)*: 10d6 mental (Artes DT 35 ou Von DT 45 evita); *Queimar (Aeneas — Padrão)*: cone médio 10d6+20 Energia (Ref DT 45 metade); *Corte Caótico (Liber — Padrão)*: corpo a corpo 7d20+45 | 3d12+20 Energia + *Romance Forçado* (Livre: 2 alvos decidem quem sofre o dano); *Lança e Adaga (Plautus — Padrão)*: corpo a corpo x2 7d20+45 | 2d12+20 Energia + *Eu Sou o Caos* (Livre: +4d12 Energia desprevenido/flanqueado); *Corte de Água (Silenus — Padrão)*: corpo a corpo 7d20+45 | 5d12+20 Energia + *Afogamento* (Livre: asfixiado Fort DT 35 evita/repete); *Teletransporte* (Movimento: alcance médio)."
        },
        {
          "id": "ab_enigma_o_anfitriao",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Só pode ser enfrentado sob proteção do Equilíbrio (Máscara do Desespero — *Destronar o Anfitrião*). Resolver seu Enigma de Medo remove a imunidade a dano do Anfitrião.",
          "desc": "Só pode ser enfrentado sob proteção do Equilíbrio (Máscara do Desespero — *Destronar o Anfitrião*). Resolver seu Enigma de Medo remove a imunidade a dano do Anfitrião."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_anfitriao",
          "name": "👁️ Presença Perturbadora (DT 45 • 10d8 mental)",
          "cost": "DT 45",
          "description": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 45 evita metade de 10d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_anfitriao",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Condições de paralisia, dano, dano e efeitos de Energia • Vulnerabilidades: Conhecimento",
          "desc": "Imunidades: Condições de paralisia, dano, dano e efeitos de Energia • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_o_anfitriao",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Potência de Energia* (AGI/INT +35, demais +25); *Ato 1* (divide-se em 5 facetas — *Amphitruo, Aeneas, Liber, Silenus, Plautus* — cada uma com 250 PV, RD 20 e suas habilidades próprias); *Ato 2* (forma única com 1413 PV, todas as habilidades e 3 ações padrão diferentes/rodada); *Transformar a Morte* (resolve Enigma de Medo do Deus da Morte); *Trilha Sonora (Ato 2)* (início do turno longo 2d10 mental); *Roleta Maluca (Ato 2)* (início do turno longo 1d6: 1 -5 Def; 2 gasta ação completa sem sentido ou 4d10 mental; 3 4d20 Energia; 4 -1d20 Pontaria; 5 -1d20 Luta; 6 nada).",
          "desc": "*Potência de Energia* (AGI/INT +35, demais +25); *Ato 1* (divide-se em 5 facetas — *Amphitruo, Aeneas, Liber, Silenus, Plautus* — cada uma com 250 PV, RD 20 e suas habilidades próprias); *Ato 2* (forma única com 1413 PV, todas as habilidades e 3 ações padrão diferentes/rodada); *Transformar a Morte* (resolve Enigma de Medo do Deus da Morte); *Trilha Sonora (Ato 2)* (início do turno longo 2d10 mental); *Roleta Maluca (Ato 2)* (início do turno longo 1d6: 1 -5 Def; 2 gasta ação completa sem sentido ou 4d10 mental; 3 4d20 Energia; 4 -1d20 Pontaria; 5 -1d20 Luta; 6 nada)."
        },
        {
          "id": "ab_4_o_anfitriao",
          "name": "⚡ Ações/Ataques",
          "cost": "Ação / Passiva",
          "description": "*Teatro (Amphitruo — Padrão)*: 10d6 mental (Artes DT 35 ou Von DT 45 evita); *Queimar (Aeneas — Padrão)*: cone médio 10d6+20 Energia (Ref DT 45 metade); *Corte Caótico (Liber — Padrão)*: corpo a corpo 7d20+45 | 3d12+20 Energia + *Romance Forçado* (Livre: 2 alvos decidem quem sofre o dano); *Lança e Adaga (Plautus — Padrão)*: corpo a corpo x2 7d20+45 | 2d12+20 Energia + *Eu Sou o Caos* (Livre: +4d12 Energia desprevenido/flanqueado); *Corte de Água (Silenus — Padrão)*: corpo a corpo 7d20+45 | 5d12+20 Energia + *Afogamento* (Livre: asfixiado Fort DT 35 evita/repete); *Teletransporte* (Movimento: alcance médio).",
          "desc": "*Teatro (Amphitruo — Padrão)*: 10d6 mental (Artes DT 35 ou Von DT 45 evita); *Queimar (Aeneas — Padrão)*: cone médio 10d6+20 Energia (Ref DT 45 metade); *Corte Caótico (Liber — Padrão)*: corpo a corpo 7d20+45 | 3d12+20 Energia + *Romance Forçado* (Livre: 2 alvos decidem quem sofre o dano); *Lança e Adaga (Plautus — Padrão)*: corpo a corpo x2 7d20+45 | 2d12+20 Energia + *Eu Sou o Caos* (Livre: +4d12 Energia desprevenido/flanqueado); *Corte de Água (Silenus — Padrão)*: corpo a corpo 7d20+45 | 5d12+20 Energia + *Afogamento* (Livre: asfixiado Fort DT 35 evita/repete); *Teletransporte* (Movimento: alcance médio)."
        },
        {
          "id": "ab_enigma_o_anfitriao",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Só pode ser enfrentado sob proteção do Equilíbrio (Máscara do Desespero — *Destronar o Anfitrião*). Resolver seu Enigma de Medo remove a imunidade a dano do Anfitrião.",
          "desc": "Só pode ser enfrentado sob proteção do Equilíbrio (Máscara do Desespero — *Destronar o Anfitrião*). Resolver seu Enigma de Medo remove a imunidade a dano do Anfitrião."
        }
      ],
      "image": "assets/thumbnails/o_anfitriao.webp",
      "sheetPictureURL": "assets/thumbnails/o_anfitriao.webp",
      "bioText": "Relíquia (Energia • Médio • VD 413). Defesa 59, PV 1413 (Machucado 706). Possui Enigma de Medo.",
      "description": {
        "history": "Relíquia (Energia • Médio • VD 413). Defesa 59, PV 1413 (Machucado 706). Possui Enigma de Medo.",
        "anotation": "Só pode ser enfrentado sob proteção do Equilíbrio (Máscara do Desespero — *Destronar o Anfitrião*). Resolver seu Enigma de Medo remove a imunidade a dano do Anfitrião."
      }
    },
    {
      "id": "degolificada",
      "catalogIndex": 49,
      "name": "Degolificada",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "ordem_1_3",
      "vd": 320,
      "threat": "VD 320",
      "nex": "VD 320",
      "element": "Medo",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Medo",
      "className": "Criatura de Medo",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Medo)",
      "patent": "VD 320",
      "hp": 850,
      "max_hp": 850,
      "currentPv": 850,
      "maxPv": 850,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 45,
      "movement": "6m (4q)",
      "speed": "6m (4q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "9d6",
        "nexImmune": "95%"
      },
      "enigmaOfFear": "Confrontá-la com a causa de sua morte sem rota de fuga remove imunidade a dano.",
      "immunitiesText": "Dano",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 5,
        "int": 3,
        "pre": 4,
        "con": 4,
        "AGI": 3,
        "FOR": 5,
        "INT": 3,
        "PRE": 4,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "8d8+20",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+35 • Dano: 8d8+20 impacto",
          "desc": "Teste: 5d20+35 • Dano: 8d8+20 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_degolificada",
          "name": "👁️ Presença Perturbadora (DT 40 • 9d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune).",
          "desc": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune)."
        },
        {
          "id": "ab_def_degolificada",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano",
          "desc": "Imunidades: Dano"
        },
        {
          "id": "ab_3_degolificada",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrar e Estrangular* (Livre: pancada agarra 5d20+35 + asfixiado, até 2 alvos); *Grito Rasgado* (Livre, 1x/cena: médio 4d10+10 mental + 1d4 surdez [Von DT 35 metade/evita]); *Desfiguramento Capilar* (Movimento: agarrados sofrem 10d6+20 perfuração [Fort DT 35 metade] + 6d10 mental [Von DT 35 metade]).",
          "desc": "*Agarrar e Estrangular* (Livre: pancada agarra 5d20+35 + asfixiado, até 2 alvos); *Grito Rasgado* (Livre, 1x/cena: médio 4d10+10 mental + 1d4 surdez [Von DT 35 metade/evita]); *Desfiguramento Capilar* (Movimento: agarrados sofrem 10d6+20 perfuração [Fort DT 35 metade] + 6d10 mental [Von DT 35 metade])."
        },
        {
          "id": "ab_enigma_degolificada",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Confrontá-la com a causa de sua morte sem rota de fuga remove imunidade a dano.",
          "desc": "Confrontá-la com a causa de sua morte sem rota de fuga remove imunidade a dano."
        },
        {
          "id": "ab_5_degolificada",
          "name": "⚡ Metamorfoses (`L11011–11095`)",
          "cost": "Ação / Passiva",
          "description": "*Devoradora (Sangue)*: matar e manter agarrado -> mordida 5d20+35 | 10d10+20 Sangue + RD Sangue 20; *Decrépita (Morte)*: após 3 erros contra ela -> deslocamento 12m, RD Morte 20, agarrar curto Ref DT 35; *Conturbada (Energia)*: enlouquecer alvo -> atravessa paredes, ignora cobertura, dano vira Energia, RD Energia 20; *Gnóstica (Conhecimento)*: resposta errada ao enigma -> fim do turno alvo mais próximo sofre 4d6 mental + atordoado 1 rod (Von DT 35 metade/evita).",
          "desc": "*Devoradora (Sangue)*: matar e manter agarrado -> mordida 5d20+35 | 10d10+20 Sangue + RD Sangue 20; *Decrépita (Morte)*: após 3 erros contra ela -> deslocamento 12m, RD Morte 20, agarrar curto Ref DT 35; *Conturbada (Energia)*: enlouquecer alvo -> atravessa paredes, ignora cobertura, dano vira Energia, RD Energia 20; *Gnóstica (Conhecimento)*: resposta errada ao enigma -> fim do turno alvo mais próximo sofre 4d6 mental + atordoado 1 rod (Von DT 35 metade/evita)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_degolificada",
          "name": "👁️ Presença Perturbadora (DT 40 • 9d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune).",
          "desc": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune)."
        },
        {
          "id": "ab_def_degolificada",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano",
          "desc": "Imunidades: Dano"
        },
        {
          "id": "ab_3_degolificada",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Agarrar e Estrangular* (Livre: pancada agarra 5d20+35 + asfixiado, até 2 alvos); *Grito Rasgado* (Livre, 1x/cena: médio 4d10+10 mental + 1d4 surdez [Von DT 35 metade/evita]); *Desfiguramento Capilar* (Movimento: agarrados sofrem 10d6+20 perfuração [Fort DT 35 metade] + 6d10 mental [Von DT 35 metade]).",
          "desc": "*Agarrar e Estrangular* (Livre: pancada agarra 5d20+35 + asfixiado, até 2 alvos); *Grito Rasgado* (Livre, 1x/cena: médio 4d10+10 mental + 1d4 surdez [Von DT 35 metade/evita]); *Desfiguramento Capilar* (Movimento: agarrados sofrem 10d6+20 perfuração [Fort DT 35 metade] + 6d10 mental [Von DT 35 metade])."
        },
        {
          "id": "ab_enigma_degolificada",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Confrontá-la com a causa de sua morte sem rota de fuga remove imunidade a dano.",
          "desc": "Confrontá-la com a causa de sua morte sem rota de fuga remove imunidade a dano."
        },
        {
          "id": "ab_5_degolificada",
          "name": "⚡ Metamorfoses (`L11011–11095`)",
          "cost": "Ação / Passiva",
          "description": "*Devoradora (Sangue)*: matar e manter agarrado -> mordida 5d20+35 | 10d10+20 Sangue + RD Sangue 20; *Decrépita (Morte)*: após 3 erros contra ela -> deslocamento 12m, RD Morte 20, agarrar curto Ref DT 35; *Conturbada (Energia)*: enlouquecer alvo -> atravessa paredes, ignora cobertura, dano vira Energia, RD Energia 20; *Gnóstica (Conhecimento)*: resposta errada ao enigma -> fim do turno alvo mais próximo sofre 4d6 mental + atordoado 1 rod (Von DT 35 metade/evita).",
          "desc": "*Devoradora (Sangue)*: matar e manter agarrado -> mordida 5d20+35 | 10d10+20 Sangue + RD Sangue 20; *Decrépita (Morte)*: após 3 erros contra ela -> deslocamento 12m, RD Morte 20, agarrar curto Ref DT 35; *Conturbada (Energia)*: enlouquecer alvo -> atravessa paredes, ignora cobertura, dano vira Energia, RD Energia 20; *Gnóstica (Conhecimento)*: resposta errada ao enigma -> fim do turno alvo mais próximo sofre 4d6 mental + atordoado 1 rod (Von DT 35 metade/evita)."
        }
      ],
      "image": "assets/thumbnails/degolificada.webp",
      "sheetPictureURL": "assets/thumbnails/degolificada.webp",
      "bioText": "Criatura Paranormal (Medo • Médio • VD 320). Defesa 45, PV 850 (Machucado 425). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Medo • Médio • VD 320). Defesa 45, PV 850 (Machucado 425). Possui Enigma de Medo.",
        "anotation": "Confrontá-la com a causa de sua morte sem rota de fuga remove imunidade a dano."
      }
    },
    {
      "id": "bandido",
      "catalogIndex": 50,
      "name": "Bandido",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 8,
      "max_hp": 8,
      "currentPv": 8,
      "maxPv": 8,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 14,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 1,
        "pre": 1,
        "con": 1,
        "AGI": 2,
        "FOR": 2,
        "INT": 1,
        "PRE": 1,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Faca",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+2",
          "damageType": "Perfuração",
          "damage_type": "Perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d4+2 perfuração",
          "desc": "Teste: 2d20+5 • Dano: 1d4+2 perfuração"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_bandido",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ataque Furtivo* +1d6.",
          "desc": "*Ataque Furtivo* +1d6."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_bandido",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ataque Furtivo* +1d6.",
          "desc": "*Ataque Furtivo* +1d6."
        }
      ],
      "image": "assets/thumbnails/capanga.png",
      "sheetPictureURL": "assets/thumbnails/capanga.png",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 14, PV 8 (Machucado 4).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 14, PV 8 (Machucado 4).",
        "anotation": ""
      }
    },
    {
      "id": "capanga",
      "catalogIndex": 51,
      "name": "Capanga",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 17,
      "max_hp": 17,
      "currentPv": 17,
      "maxPv": 17,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 13,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 2,
        "int": 1,
        "pre": 1,
        "con": 2,
        "AGI": 1,
        "FOR": 2,
        "INT": 1,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bastão",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+7",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d8+7 impacto",
          "desc": "Teste: 2d20+5 • Dano: 1d8+7 impacto"
        },
        {
          "id": "atk_2",
          "name": "Revólver",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+5",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 1d20+5 • Dano: 2d6+5 balístico",
          "desc": "Teste: 1d20+5 • Dano: 2d6+5 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_capanga",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ataque Furtivo* +2d6.",
          "desc": "*Ataque Furtivo* +2d6."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_capanga",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ataque Furtivo* +2d6.",
          "desc": "*Ataque Furtivo* +2d6."
        }
      ],
      "image": "assets/thumbnails/capanga.png",
      "sheetPictureURL": "assets/thumbnails/capanga.png",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 13, PV 17 (Machucado 8).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 13, PV 17 (Machucado 8).",
        "anotation": ""
      }
    },
    {
      "id": "soldado_de_aluguel",
      "catalogIndex": 52,
      "name": "Soldado de Aluguel",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 25,
      "max_hp": 25,
      "currentPv": 25,
      "maxPv": 25,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 18,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 1,
        "pre": 1,
        "con": 2,
        "AGI": 2,
        "FOR": 2,
        "INT": 1,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Machete",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+9",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+10 • Dano: 1d6+9 corte",
          "desc": "Teste: 2d20+10 • Dano: 1d6+9 corte"
        },
        {
          "id": "atk_2",
          "name": "Fuzil de Assalto",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+9",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Médio",
          "description": "Teste: 2d20+10 • Dano: 2d8+9 balístico",
          "desc": "Teste: 2d20+10 • Dano: 2d8+9 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_soldado_de_aluguel",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ataque em Movimento* (Completa).",
          "desc": "*Ataque em Movimento* (Completa)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_soldado_de_aluguel",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ataque em Movimento* (Completa).",
          "desc": "*Ataque em Movimento* (Completa)."
        }
      ],
      "image": "assets/thumbnails/forca_d.webp",
      "sheetPictureURL": "assets/thumbnails/forca_d.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 18, PV 25 (Machucado 12).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 18, PV 25 (Machucado 12).",
        "anotation": ""
      }
    },
    {
      "id": "assassino",
      "catalogIndex": 53,
      "name": "Assassino",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 80,
      "threat": "VD 80",
      "nex": "VD 80",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 80",
      "hp": 90,
      "max_hp": 90,
      "currentPv": 90,
      "maxPv": 90,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 26,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 4,
        "str": 2,
        "int": 3,
        "pre": 3,
        "con": 2,
        "AGI": 4,
        "FOR": 2,
        "INT": 3,
        "PRE": 3,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Faca (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 17,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+11",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+17 • Dano: 1d4+11 corte",
          "desc": "Teste: 4d20+17 • Dano: 1d4+11 corte"
        },
        {
          "id": "atk_2",
          "name": "Pistola (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d12+14",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 16,
          "crit_threat": 16,
          "criticalMult": 4,
          "crit_mult": 4,
          "range": "Curto",
          "description": "Teste: 4d20+15 • Dano: 1d12+14 balístico",
          "desc": "Teste: 4d20+15 • Dano: 1d12+14 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_assassino",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Evasão* • *Ataque Furtivo* +4d6; *Mão na Boca* (Livre: agarrar 2d20+15 silencia); *Assassinar* (Movimento: dobra dados de Ataque Furtivo).",
          "desc": "*Evasão* • *Ataque Furtivo* +4d6; *Mão na Boca* (Livre: agarrar 2d20+15 silencia); *Assassinar* (Movimento: dobra dados de Ataque Furtivo)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_assassino",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Evasão* • *Ataque Furtivo* +4d6; *Mão na Boca* (Livre: agarrar 2d20+15 silencia); *Assassinar* (Movimento: dobra dados de Ataque Furtivo).",
          "desc": "*Evasão* • *Ataque Furtivo* +4d6; *Mão na Boca* (Livre: agarrar 2d20+15 silencia); *Assassinar* (Movimento: dobra dados de Ataque Furtivo)."
        }
      ],
      "image": "assets/thumbnails/mascarados.webp",
      "sheetPictureURL": "assets/thumbnails/mascarados.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 80). Defesa 26, PV 90 (Machucado 45).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 80). Defesa 26, PV 90 (Machucado 45).",
        "anotation": ""
      }
    },
    {
      "id": "comandante_mercenario",
      "catalogIndex": 54,
      "name": "Comandante Mercenário",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 120,
      "threat": "VD 120",
      "nex": "VD 120",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 120",
      "hp": 145,
      "max_hp": 145,
      "currentPv": 145,
      "maxPv": 145,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 29,
      "movement": "6m",
      "speed": "6m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 2,
        "pre": 2,
        "con": 3,
        "AGI": 3,
        "FOR": 3,
        "INT": 2,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Machete (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 17,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+15",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+17 • Dano: 1d6+15 corte",
          "desc": "Teste: 3d20+17 • Dano: 1d6+15 corte"
        },
        {
          "id": "atk_2",
          "name": "Metralhadora (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 17,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d12+15",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Médio",
          "description": "Teste: 2d20+17 • Dano: 3d12+15 balístico",
          "desc": "Teste: 2d20+17 • Dano: 3d12+15 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_comandante_mercenario",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Sadismo* (+1d20 ataque e +1 dado dano após causar dano) • *Ataque em Movimento* (Completa, 2 ataques); *Ordens* (Movimento: aliados médio +1d20 perícia e +1 dado dano na cena).",
          "desc": "*Sadismo* (+1d20 ataque e +1 dado dano após causar dano) • *Ataque em Movimento* (Completa, 2 ataques); *Ordens* (Movimento: aliados médio +1d20 perícia e +1 dado dano na cena)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_comandante_mercenario",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Sadismo* (+1d20 ataque e +1 dado dano após causar dano) • *Ataque em Movimento* (Completa, 2 ataques); *Ordens* (Movimento: aliados médio +1d20 perícia e +1 dado dano na cena).",
          "desc": "*Sadismo* (+1d20 ataque e +1 dado dano após causar dano) • *Ataque em Movimento* (Completa, 2 ataques); *Ordens* (Movimento: aliados médio +1d20 perícia e +1 dado dano na cena)."
        }
      ],
      "image": "assets/thumbnails/forca_d.webp",
      "sheetPictureURL": "assets/thumbnails/forca_d.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 120). Defesa 29, PV 145 (Machucado 72).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 120). Defesa 29, PV 145 (Machucado 72).",
        "anotation": ""
      }
    },
    {
      "id": "cultista_iniciado",
      "catalogIndex": 55,
      "name": "Cultista Iniciado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 15,
      "max_hp": 15,
      "currentPv": 15,
      "maxPv": 15,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 2,
        "pre": 2,
        "con": 1,
        "AGI": 1,
        "FOR": 1,
        "INT": 2,
        "PRE": 2,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Faca",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 0,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+1",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20 • Dano: 1d4+1 corte",
          "desc": "Teste: 1d20 • Dano: 1d4+1 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_cultista_iniciado",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conjurador* (2 rituais 1º círc, limite 3 PE, DT 15)",
          "desc": "*Conjurador* (2 rituais 1º círc, limite 3 PE, DT 15)"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_cultista_iniciado",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conjurador* (2 rituais 1º círc, limite 3 PE, DT 15)",
          "desc": "*Conjurador* (2 rituais 1º círc, limite 3 PE, DT 15)"
        }
      ],
      "image": "assets/thumbnails/cultista_iniciado.png",
      "sheetPictureURL": "assets/thumbnails/cultista_iniciado.png",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 15 (Machucado 7).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 15 (Machucado 7).",
        "anotation": ""
      }
    },
    {
      "id": "cultista_investido",
      "catalogIndex": 56,
      "name": "Cultista Investido",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 35,
      "max_hp": 35,
      "currentPv": 35,
      "maxPv": 35,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 17,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 1,
        "int": 2,
        "pre": 2,
        "con": 1,
        "AGI": 2,
        "FOR": 1,
        "INT": 2,
        "PRE": 2,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Faca",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+1",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d4+1 corte",
          "desc": "Teste: 2d20+5 • Dano: 1d4+1 corte"
        },
        {
          "id": "atk_2",
          "name": "Revólver",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 0,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 2d20 • Dano: 2d6 balístico",
          "desc": "Teste: 2d20 • Dano: 2d6 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_cultista_investido",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conjurador* (2x 1º + 2x 2º círc, limite 5 PE, DT 17)",
          "desc": "*Conjurador* (2x 1º + 2x 2º círc, limite 5 PE, DT 17)"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_cultista_investido",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conjurador* (2x 1º + 2x 2º círc, limite 5 PE, DT 17)",
          "desc": "*Conjurador* (2x 1º + 2x 2º círc, limite 5 PE, DT 17)"
        }
      ],
      "image": "assets/thumbnails/escriptas.webp",
      "sheetPictureURL": "assets/thumbnails/escriptas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 17, PV 35 (Machucado 17).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 17, PV 35 (Machucado 17).",
        "anotation": ""
      }
    },
    {
      "id": "lider_de_culto",
      "catalogIndex": 57,
      "name": "Líder de Culto",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 140,
      "threat": "VD 140",
      "nex": "VD 140",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 140",
      "hp": 150,
      "max_hp": 150,
      "currentPv": 150,
      "maxPv": 150,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 27,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 1,
        "int": 3,
        "pre": 3,
        "con": 2,
        "AGI": 2,
        "FOR": 1,
        "INT": 3,
        "PRE": 3,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Faca",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+1",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+10 • Dano: 1d4+1 corte",
          "desc": "Teste: 2d20+10 • Dano: 1d4+1 corte"
        },
        {
          "id": "atk_2",
          "name": "Revólver",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 2d20+5 • Dano: 2d6 balístico",
          "desc": "Teste: 2d20+5 • Dano: 2d6 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_lider_de_culto",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conjurador* (2x 1º + 2x 2º + 2x 3º círc, limite 10 PE, DT 25)",
          "desc": "*Conjurador* (2x 1º + 2x 2º + 2x 3º círc, limite 10 PE, DT 25)"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_lider_de_culto",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conjurador* (2x 1º + 2x 2º + 2x 3º círc, limite 10 PE, DT 25)",
          "desc": "*Conjurador* (2x 1º + 2x 2º + 2x 3º círc, limite 10 PE, DT 25)"
        }
      ],
      "image": "assets/thumbnails/kian.webp",
      "sheetPictureURL": "assets/thumbnails/kian.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 140). Defesa 27, PV 150 (Machucado 75).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 140). Defesa 27, PV 150 (Machucado 75).",
        "anotation": ""
      }
    },
    {
      "id": "policial",
      "catalogIndex": 58,
      "name": "Policial",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 15,
      "max_hp": 15,
      "currentPv": 15,
      "maxPv": 15,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 19,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 1,
        "pre": 1,
        "con": 2,
        "AGI": 2,
        "FOR": 2,
        "INT": 1,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bastão",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+7",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d8+7 impacto",
          "desc": "Teste: 2d20+5 • Dano: 1d8+7 impacto"
        },
        {
          "id": "atk_2",
          "name": "Pistola",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d12+5",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 18,
          "crit_threat": 18,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 2d20+5 • Dano: 1d12+5 balístico",
          "desc": "Teste: 2d20+5 • Dano: 1d12+5 balístico"
        }
      ],
      "abilities": [],
      "powers": [],
      "image": "assets/thumbnails/policial.png",
      "sheetPictureURL": "assets/thumbnails/policial.png",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 19, PV 15 (Machucado 7).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 19, PV 15 (Machucado 7).",
        "anotation": ""
      }
    },
    {
      "id": "policial_de_elite",
      "catalogIndex": 59,
      "name": "Policial de Elite",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 60",
      "hp": 40,
      "max_hp": 40,
      "currentPv": 40,
      "maxPv": 40,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 27,
      "movement": "6m",
      "speed": "6m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 1,
        "pre": 1,
        "con": 3,
        "AGI": 3,
        "FOR": 3,
        "INT": 1,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bastão (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+13",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d8+13 impacto",
          "desc": "Teste: 3d20+10 • Dano: 1d8+13 impacto"
        },
        {
          "id": "atk_2",
          "name": "Fuzil de Assalto",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+13",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 17,
          "crit_threat": 17,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Médio",
          "description": "Teste: 3d20+10 • Dano: 2d8+13 balístico",
          "desc": "Teste: 3d20+10 • Dano: 2d8+13 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_policial_de_elite",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Fortificação* (50% ignorar crítico/furtivo) • *Lança-Granadas* (Padrão, 1x/cena: 6m médio 8d6 impacto Ref DT 19 metade); *Empurrar e Atirar* (Completa: empurra 3m Fort DT 19 + tiro +1d20 e +2d8 dano).",
          "desc": "*Fortificação* (50% ignorar crítico/furtivo) • *Lança-Granadas* (Padrão, 1x/cena: 6m médio 8d6 impacto Ref DT 19 metade); *Empurrar e Atirar* (Completa: empurra 3m Fort DT 19 + tiro +1d20 e +2d8 dano)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_policial_de_elite",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Fortificação* (50% ignorar crítico/furtivo) • *Lança-Granadas* (Padrão, 1x/cena: 6m médio 8d6 impacto Ref DT 19 metade); *Empurrar e Atirar* (Completa: empurra 3m Fort DT 19 + tiro +1d20 e +2d8 dano).",
          "desc": "*Fortificação* (50% ignorar crítico/furtivo) • *Lança-Granadas* (Padrão, 1x/cena: 6m médio 8d6 impacto Ref DT 19 metade); *Empurrar e Atirar* (Completa: empurra 3m Fort DT 19 + tiro +1d20 e +2d8 dano)."
        }
      ],
      "image": "assets/thumbnails/policial.png",
      "sheetPictureURL": "assets/thumbnails/policial.png",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 60). Defesa 27, PV 40 (Machucado 20).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 60). Defesa 27, PV 40 (Machucado 20).",
        "anotation": ""
      }
    },
    {
      "id": "chefe_de_policia",
      "catalogIndex": 60,
      "name": "Chefe de Polícia",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "ordem_1_3",
      "vd": 100,
      "threat": "VD 100",
      "nex": "VD 100",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 100",
      "hp": 105,
      "max_hp": 105,
      "currentPv": 105,
      "maxPv": 105,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 25,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 3,
        "int": 2,
        "pre": 3,
        "con": 3,
        "AGI": 2,
        "FOR": 3,
        "INT": 2,
        "PRE": 3,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bastão (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+8",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 1d8+8 impacto",
          "desc": "Teste: 3d20+15 • Dano: 1d8+8 impacto"
        },
        {
          "id": "atk_2",
          "name": "Espingarda (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 17,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d6+12",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 2d20+17 • Dano: 4d6+12 balístico",
          "desc": "Teste: 2d20+17 • Dano: 4d6+12 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_chefe_de_policia",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Teimoso* (Reação, 1x/cena: ignora efeito c/ resistência ou reduz dano à metade).",
          "desc": "*Teimoso* (Reação, 1x/cena: ignora efeito c/ resistência ou reduz dano à metade)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_chefe_de_policia",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Teimoso* (Reação, 1x/cena: ignora efeito c/ resistência ou reduz dano à metade).",
          "desc": "*Teimoso* (Reação, 1x/cena: ignora efeito c/ resistência ou reduz dano à metade)."
        }
      ],
      "image": "assets/thumbnails/policial.png",
      "sheetPictureURL": "assets/thumbnails/policial.png",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 100). Defesa 25, PV 105 (Machucado 52).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 100). Defesa 25, PV 105 (Machucado 52).",
        "anotation": ""
      }
    },
    {
      "id": "cao_de_guarda",
      "catalogIndex": 61,
      "name": "Cão de Guarda",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 12,
      "max_hp": 12,
      "currentPv": 12,
      "maxPv": 12,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 14,
      "movement": "12m",
      "speed": "12m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 2,
        "FOR": 2,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+2",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d6+2 corte",
          "desc": "Teste: 2d20+5 • Dano: 1d6+2 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_cao_de_guarda",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Derrubar* (Livre: bônus 2d20+5).",
          "desc": "*Derrubar* (Livre: bônus 2d20+5)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_cao_de_guarda",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Derrubar* (Livre: bônus 2d20+5).",
          "desc": "*Derrubar* (Livre: bônus 2d20+5)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 14, PV 12 (Machucado 6).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 14, PV 12 (Machucado 6).",
        "anotation": ""
      }
    },
    {
      "id": "enxame_de_abelhas",
      "catalogIndex": 62,
      "name": "Enxame de Abelhas",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 10,
      "max_hp": 10,
      "currentPv": 10,
      "maxPv": 10,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 15,
      "movement": "3m, voo 9m",
      "speed": "3m, voo 9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 0,
        "int": 0,
        "pre": 1,
        "con": 0,
        "AGI": 1,
        "FOR": 0,
        "INT": 0,
        "PRE": 1,
        "VIG": 0
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Enxame de Ferroadas (Automático)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6",
          "damageType": "Perfuração (Automático no espaço)",
          "damage_type": "Perfuração (Automático no espaço)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Enxame de Ferroadas (Automático): 2d6 Perfuração (Automático no espaço)",
          "desc": "Enxame de Ferroadas (Automático): 2d6 Perfuração (Automático no espaço)"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_enxame_de_abelhas",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Enxame* (fim do turno 2d6 perfuração automático); *Zumbido Nauseante* (enjoado 1 rod, Fort DT 15 evita).",
          "desc": "*Enxame* (fim do turno 2d6 perfuração automático); *Zumbido Nauseante* (enjoado 1 rod, Fort DT 15 evita)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_enxame_de_abelhas",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Enxame* (fim do turno 2d6 perfuração automático); *Zumbido Nauseante* (enjoado 1 rod, Fort DT 15 evita).",
          "desc": "*Enxame* (fim do turno 2d6 perfuração automático); *Zumbido Nauseante* (enjoado 1 rod, Fort DT 15 evita)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 15, PV 10 (Machucado 5).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 15, PV 10 (Machucado 5).",
        "anotation": ""
      }
    },
    {
      "id": "enxame_de_ratos",
      "catalogIndex": 63,
      "name": "Enxame de Ratos",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 15,
      "max_hp": 15,
      "currentPv": 15,
      "maxPv": 15,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 13,
      "movement": "9m, escalar/nadar 6m",
      "speed": "9m, escalar/nadar 6m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 0,
        "int": 0,
        "pre": 1,
        "con": 1,
        "AGI": 1,
        "FOR": 0,
        "INT": 0,
        "PRE": 1,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Enxame de Mordidas (Automático)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6",
          "damageType": "Perfuração + Doença (Fort DT 15)",
          "damage_type": "Perfuração + Doença (Fort DT 15)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Enxame de Mordidas (Automático): 2d6 Perfuração + Doença (Fort DT 15)",
          "desc": "Enxame de Mordidas (Automático): 2d6 Perfuração + Doença (Fort DT 15)"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_enxame_de_ratos",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Enxame* (fim do turno 2d6 perfuração automático); *Doença* (febre hemorrágica Fort DT 15 evita).",
          "desc": "*Enxame* (fim do turno 2d6 perfuração automático); *Doença* (febre hemorrágica Fort DT 15 evita)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_enxame_de_ratos",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Enxame* (fim do turno 2d6 perfuração automático); *Doença* (febre hemorrágica Fort DT 15 evita).",
          "desc": "*Enxame* (fim do turno 2d6 perfuração automático); *Doença* (febre hemorrágica Fort DT 15 evita)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 13, PV 15 (Machucado 7).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 13, PV 15 (Machucado 7).",
        "anotation": ""
      }
    },
    {
      "id": "jacare",
      "catalogIndex": 64,
      "name": "Jacaré",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 40,
      "max_hp": 40,
      "currentPv": 40,
      "maxPv": 40,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "6m, nadar 9m",
      "speed": "6m, nadar 9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 1,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+8",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+5 • Dano: 1d8+8 corte",
          "desc": "Teste: 3d20+5 • Dano: 1d8+8 corte"
        },
        {
          "id": "atk_2",
          "name": "Cauda",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d12",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+5 • Dano: 1d12 impacto",
          "desc": "Teste: 3d20+5 • Dano: 1d12 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_jacare",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Giro da Morte* (+2d8 dano ao agarrar na água) • *Agarrão* (Livre: 3d20+7).",
          "desc": "*Giro da Morte* (+2d8 dano ao agarrar na água) • *Agarrão* (Livre: 3d20+7)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_jacare",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Giro da Morte* (+2d8 dano ao agarrar na água) • *Agarrão* (Livre: 3d20+7).",
          "desc": "*Giro da Morte* (+2d8 dano ao agarrar na água) • *Agarrão* (Livre: 3d20+7)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 16, PV 40 (Machucado 20).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 16, PV 40 (Machucado 20).",
        "anotation": ""
      }
    },
    {
      "id": "javaporco",
      "catalogIndex": 65,
      "name": "Javaporco",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 35,
      "max_hp": 35,
      "currentPv": 35,
      "maxPv": 35,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 14,
      "movement": "12m",
      "speed": "12m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 2,
        "int": 0,
        "pre": 1,
        "con": 3,
        "AGI": 1,
        "FOR": 2,
        "INT": 0,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+4",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d8+4 corte",
          "desc": "Teste: 2d20+5 • Dano: 1d8+4 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_javaporco",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ferocidade* (após sofrer dano: +1d20 ataque e +1 dado dano na cena) • *Mordida Final* (Reação ao cair a 0 PV).",
          "desc": "*Ferocidade* (após sofrer dano: +1d20 ataque e +1 dado dano na cena) • *Mordida Final* (Reação ao cair a 0 PV)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_javaporco",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Ferocidade* (após sofrer dano: +1d20 ataque e +1 dado dano na cena) • *Mordida Final* (Reação ao cair a 0 PV).",
          "desc": "*Ferocidade* (após sofrer dano: +1d20 ataque e +1 dado dano na cena) • *Mordida Final* (Reação ao cair a 0 PV)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 14, PV 35 (Machucado 17).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 14, PV 35 (Machucado 17).",
        "anotation": ""
      }
    },
    {
      "id": "onca_pintada",
      "catalogIndex": 66,
      "name": "Onça-Pintada",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 55,
      "max_hp": 55,
      "currentPv": 55,
      "maxPv": 55,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "12m, escalar/nadar 6m",
      "speed": "12m, escalar/nadar 6m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 3,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+5",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d8+5 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d8+5 corte"
        },
        {
          "id": "atk_2",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+5",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d6+5 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d6+5 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_onca_pintada",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+7); *Bote* (Completa: investida c/ mordida + 2 garras).",
          "desc": "*Agarrão* (Livre: 3d20+7); *Bote* (Completa: investida c/ mordida + 2 garras)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_onca_pintada",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+7); *Bote* (Completa: investida c/ mordida + 2 garras).",
          "desc": "*Agarrão* (Livre: 3d20+7); *Bote* (Completa: investida c/ mordida + 2 garras)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 16, PV 55 (Machucado 27).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 16, PV 55 (Machucado 27).",
        "anotation": ""
      }
    },
    {
      "id": "sucuri",
      "catalogIndex": 67,
      "name": "Sucuri",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "ordem_1_3",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 68,
      "max_hp": 68,
      "currentPv": 68,
      "maxPv": 68,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "6m, escalar/nadar 9m",
      "speed": "6m, escalar/nadar 9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 3,
        "AGI": 2,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+8",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d6+8 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d6+8 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_sucuri",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+12); *Constrição* (Livre: início do turno 2d6+8 impacto em agarrado).",
          "desc": "*Agarrão* (Livre: 3d20+12); *Constrição* (Livre: início do turno 2d6+8 impacto em agarrado)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_sucuri",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+12); *Constrição* (Livre: início do turno 2d6+8 impacto em agarrado).",
          "desc": "*Agarrão* (Livre: 3d20+12); *Constrição* (Livre: início do turno 2d6+8 impacto em agarrado)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 16, PV 68 (Machucado 34).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 16, PV 68 (Machucado 34).",
        "anotation": ""
      }
    },
    {
      "id": "sepultado",
      "catalogIndex": 68,
      "name": "Sepultado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 20",
      "hp": 50,
      "max_hp": 50,
      "currentPv": 50,
      "maxPv": 50,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "9m (6q), Escalada 9m (6q)",
      "speed": "9m (6q), Escalada 9m (6q)",
      "disturbingPresence": {
        "dt": 15,
        "damage": "2d4",
        "nexImmune": "25%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto e perfuração 5; Morte 10",
      "vulnerabilitiesText": "Energia",
      "resistances": "Balístico, corte, impacto e perfuração 5; Morte 10",
      "attributes": {
        "dex": 1,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 3,
        "AGI": 1,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Dedos Ósseos (x3)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+5",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+5 • Dano: 1d6+5 corte",
          "desc": "Teste: 3d20+5 • Dano: 1d6+5 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_sepultado",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d4 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d4 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d4 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_sepultado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Balístico, corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_sepultado",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Membros Longos* (alcance natural 3m); *Parte do Cenário* (+10 Furtividade em cemitérios/mausoléus; Ocultismo DT 20 reação detecta).",
          "desc": "*Membros Longos* (alcance natural 3m); *Parte do Cenário* (+10 Furtividade em cemitérios/mausoléus; Ocultismo DT 20 reação detecta)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_sepultado",
          "name": "👁️ Presença Perturbadora (DT 15 • 2d4 mental)",
          "cost": "DT 15",
          "description": "Vontade DT 15 evita metade de 2d4 de dano mental (NEX 25%+ imune).",
          "desc": "Vontade DT 15 evita metade de 2d4 de dano mental (NEX 25%+ imune)."
        },
        {
          "id": "ab_def_sepultado",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Balístico, corte, impacto e perfuração 5; Morte 10 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_sepultado",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Membros Longos* (alcance natural 3m); *Parte do Cenário* (+10 Furtividade em cemitérios/mausoléus; Ocultismo DT 20 reação detecta).",
          "desc": "*Membros Longos* (alcance natural 3m); *Parte do Cenário* (+10 Furtividade em cemitérios/mausoléus; Ocultismo DT 20 reação detecta)."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 20). Defesa 16, PV 50 (Machucado 25). RD: Balístico, corte, impacto e perfuração 5; Morte 10.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 20). Defesa 16, PV 50 (Machucado 25). RD: Balístico, corte, impacto e perfuração 5; Morte 10.",
        "anotation": ""
      }
    },
    {
      "id": "mescla",
      "catalogIndex": 69,
      "name": "Mescla",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 60",
      "hp": 100,
      "max_hp": 100,
      "currentPv": 100,
      "maxPv": 100,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 21,
      "movement": "12m, Escalada 12m, Voo 9m",
      "speed": "12m, Escalada 12m, Voo 9m",
      "disturbingPresence": {
        "dt": 20,
        "damage": "3d6",
        "nexImmune": "35%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "Químico",
      "resistancesText": "Balístico, corte, perfuração 10; Sangue 20",
      "vulnerabilitiesText": "Morte, fogo e frio",
      "resistances": "Balístico, corte, perfuração 10; Sangue 20",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 1,
        "pre": 1,
        "con": 2,
        "AGI": 3,
        "FOR": 3,
        "INT": 1,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Acrobacia",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "8",
          "bonus": 8,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+5",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 2d6+5 corte",
          "desc": "Teste: 3d20+10 • Dano: 2d6+5 corte"
        },
        {
          "id": "atk_2",
          "name": "Cuspe Ácido",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d12",
          "damageType": "Sangue",
          "damage_type": "Sangue",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 3d20+10 • Dano: 3d12 Sangue",
          "desc": "Teste: 3d20+10 • Dano: 3d12 Sangue"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_mescla",
          "name": "👁️ Presença Perturbadora (DT 20 • 3d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune).",
          "desc": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune)."
        },
        {
          "id": "ab_def_mescla",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Químico • Resistências (RD): Balístico, corte, perfuração 10; Sangue 20 • Vulnerabilidades: Morte, fogo e frio",
          "desc": "Imunidades: Químico • Resistências (RD): Balístico, corte, perfuração 10; Sangue 20 • Vulnerabilidades: Morte, fogo e frio"
        },
        {
          "id": "ab_3_mescla",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Fluidos Repugnantes* (quem causa dano corpo a corpo/curto nela ou sofre dano de Sangue dela fica enjoado 1 rod, Fort DT 20 evita); *Percepção Multifacetada* (não pode ser flanqueada nem surpreendida).",
          "desc": "*Fluidos Repugnantes* (quem causa dano corpo a corpo/curto nela ou sofre dano de Sangue dela fica enjoado 1 rod, Fort DT 20 evita); *Percepção Multifacetada* (não pode ser flanqueada nem surpreendida)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_mescla",
          "name": "👁️ Presença Perturbadora (DT 20 • 3d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune).",
          "desc": "Vontade DT 20 evita metade de 3d6 de dano mental (NEX 35%+ imune)."
        },
        {
          "id": "ab_def_mescla",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Químico • Resistências (RD): Balístico, corte, perfuração 10; Sangue 20 • Vulnerabilidades: Morte, fogo e frio",
          "desc": "Imunidades: Químico • Resistências (RD): Balístico, corte, perfuração 10; Sangue 20 • Vulnerabilidades: Morte, fogo e frio"
        },
        {
          "id": "ab_3_mescla",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Fluidos Repugnantes* (quem causa dano corpo a corpo/curto nela ou sofre dano de Sangue dela fica enjoado 1 rod, Fort DT 20 evita); *Percepção Multifacetada* (não pode ser flanqueada nem surpreendida).",
          "desc": "*Fluidos Repugnantes* (quem causa dano corpo a corpo/curto nela ou sofre dano de Sangue dela fica enjoado 1 rod, Fort DT 20 evita); *Percepção Multifacetada* (não pode ser flanqueada nem surpreendida)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 60). Defesa 21, PV 100 (Machucado 50). RD: Balístico, corte, perfuração 10; Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 60). Defesa 21, PV 100 (Machucado 50). RD: Balístico, corte, perfuração 10; Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "espectro_inesquecido",
      "catalogIndex": 70,
      "name": "Espectro Inesquecido",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 220,
      "threat": "VD 220",
      "nex": "VD 220",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 220",
      "hp": 340,
      "max_hp": 340,
      "currentPv": 340,
      "maxPv": 340,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 27,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "6d8",
        "nexImmune": "75%"
      },
      "enigmaOfFear": "Condições únicas ligadas à morte, personalidade e escolhas do Marcado original quando vivo, reveladas a quem compartilha a mesma Marca.",
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25",
      "attributes": {
        "dex": 2,
        "str": 1,
        "int": 3,
        "pre": 3,
        "con": 2,
        "AGI": 2,
        "FOR": 1,
        "INT": 3,
        "PRE": 3,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Ciências",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Intimidação",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Intuição",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Investigação",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Medicina",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Lâmina Espectral",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+31",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+10 • Dano: 1d4+31 Energia",
          "desc": "Teste: 2d20+10 • Dano: 1d4+31 Energia"
        },
        {
          "id": "atk_2",
          "name": "Pistola Sinalizadora Espectral",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+32",
          "damageType": "Energia",
          "damage_type": "Energia",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 3d20+15 • Dano: 2d6+32 Energia",
          "desc": "Teste: 3d20+15 • Dano: 2d6+32 Energia"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_espectro_inesquecido",
          "name": "👁️ Presença Perturbadora (DT 35 • 6d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 6d8 de dano mental (NEX 75%+ imune).",
          "desc": "Vontade DT 35 evita metade de 6d8 de dano mental (NEX 75%+ imune)."
        },
        {
          "id": "ab_def_espectro_inesquecido",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_espectro_inesquecido",
          "name": "⚡ Passivas/Poderes",
          "cost": "Ação / Passiva",
          "description": "*Balística Avançada*, *Conhecimento Aplicado*, *Eclético*, *Investigação Científica*, *Na Trilha Certa*, *Pensamento Ágil*, *Perito*, *Equipe de Trauma*, *Paramédico*.",
          "desc": "*Balística Avançada*, *Conhecimento Aplicado*, *Eclético*, *Investigação Científica*, *Na Trilha Certa*, *Pensamento Ágil*, *Perito*, *Equipe de Trauma*, *Paramédico*."
        },
        {
          "id": "ab_enigma_espectro_inesquecido",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Condições únicas ligadas à morte, personalidade e escolhas do Marcado original quando vivo, reveladas a quem compartilha a mesma Marca.",
          "desc": "Condições únicas ligadas à morte, personalidade e escolhas do Marcado original quando vivo, reveladas a quem compartilha a mesma Marca."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_espectro_inesquecido",
          "name": "👁️ Presença Perturbadora (DT 35 • 6d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 6d8 de dano mental (NEX 75%+ imune).",
          "desc": "Vontade DT 35 evita metade de 6d8 de dano mental (NEX 75%+ imune)."
        },
        {
          "id": "ab_def_espectro_inesquecido",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_espectro_inesquecido",
          "name": "⚡ Passivas/Poderes",
          "cost": "Ação / Passiva",
          "description": "*Balística Avançada*, *Conhecimento Aplicado*, *Eclético*, *Investigação Científica*, *Na Trilha Certa*, *Pensamento Ágil*, *Perito*, *Equipe de Trauma*, *Paramédico*.",
          "desc": "*Balística Avançada*, *Conhecimento Aplicado*, *Eclético*, *Investigação Científica*, *Na Trilha Certa*, *Pensamento Ágil*, *Perito*, *Equipe de Trauma*, *Paramédico*."
        },
        {
          "id": "ab_enigma_espectro_inesquecido",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Condições únicas ligadas à morte, personalidade e escolhas do Marcado original quando vivo, reveladas a quem compartilha a mesma Marca.",
          "desc": "Condições únicas ligadas à morte, personalidade e escolhas do Marcado original quando vivo, reveladas a quem compartilha a mesma Marca."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 220). Defesa 27, PV 340 (Machucado 170). RD: Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 220). Defesa 27, PV 340 (Machucado 170). RD: Balístico, corte, impacto, perfuração, Conhecimento e Morte 15; Energia 25. Possui Enigma de Medo.",
        "anotation": "Condições únicas ligadas à morte, personalidade e escolhas do Marcado original quando vivo, reveladas a quem compartilha a mesma Marca."
      }
    },
    {
      "id": "derretido",
      "catalogIndex": 71,
      "name": "Derretido",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 80,
      "threat": "VD 80",
      "nex": "VD 80",
      "element": "Sangue",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 80",
      "hp": 140,
      "max_hp": 140,
      "currentPv": 140,
      "maxPv": 140,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 23,
      "movement": "9m, Escalada 9m",
      "speed": "9m, Escalada 9m",
      "disturbingPresence": {
        "dt": 20,
        "damage": "4d6",
        "nexImmune": "40%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "Balístico, corte, impacto e perfuração",
      "resistancesText": "Sangue 20",
      "vulnerabilitiesText": "Morte, fogo e químico",
      "resistances": "Sangue 20",
      "attributes": {
        "dex": 1,
        "str": 4,
        "int": 0,
        "pre": 1,
        "con": 4,
        "AGI": 1,
        "FOR": 4,
        "INT": 0,
        "PRE": 1,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Enganação",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Matéria Nociva / Arrastar",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "6d6",
          "damageType": "Sangue (Fort DT 20 metade)",
          "damage_type": "Sangue (Fort DT 20 metade)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Matéria Nociva / Arrastar: 6d6 Sangue (Fort DT 20 metade)",
          "desc": "Matéria Nociva / Arrastar: 6d6 Sangue (Fort DT 20 metade)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_derretido",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune)."
        },
        {
          "id": "ab_def_derretido",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Balístico, corte, impacto e perfuração • Resistências (RD): Sangue 20 • Vulnerabilidades: Morte, fogo e químico",
          "desc": "Imunidades: Balístico, corte, impacto e perfuração • Resistências (RD): Sangue 20 • Vulnerabilidades: Morte, fogo e químico"
        },
        {
          "id": "ab_3_derretido",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Amorfo* (passa por qualquer fresta d'água ficando lento); *Liberdade de Espaço* (invade espaços de outros seres; terreno difícil); *Matéria Nociva* (entrar/iniciar turno na área dele causa 6d6 Sangue + lento e enjoado 1 rod, Fort DT 20 metade e evita lento).",
          "desc": "*Amorfo* (passa por qualquer fresta d'água ficando lento); *Liberdade de Espaço* (invade espaços de outros seres; terreno difícil); *Matéria Nociva* (entrar/iniciar turno na área dele causa 6d6 Sangue + lento e enjoado 1 rod, Fort DT 20 metade e evita lento)."
        },
        {
          "id": "ab_4_derretido",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Arrastar Repulsivo* (Padrão: ao mover arrasta seres na área [Atletismo DT 20 evita], 4d6 Sangue + caído); *Rastro Corrosivo* (Padrão: rastro causa 1d6 ácido e terreno difícil); *Simular Corpo* (Padrão: +10 Furtividade/Enganação no escuro/penumbra); *Consumir* (Completa: dissolve ser inconsciente a 0 PV na área, cura 20 PV); *Deslizar Nojento* (Completa: triplo do deslocamento).",
          "desc": "*Arrastar Repulsivo* (Padrão: ao mover arrasta seres na área [Atletismo DT 20 evita], 4d6 Sangue + caído); *Rastro Corrosivo* (Padrão: rastro causa 1d6 ácido e terreno difícil); *Simular Corpo* (Padrão: +10 Furtividade/Enganação no escuro/penumbra); *Consumir* (Completa: dissolve ser inconsciente a 0 PV na área, cura 20 PV); *Deslizar Nojento* (Completa: triplo do deslocamento)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_derretido",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 40%+ imune)."
        },
        {
          "id": "ab_def_derretido",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Balístico, corte, impacto e perfuração • Resistências (RD): Sangue 20 • Vulnerabilidades: Morte, fogo e químico",
          "desc": "Imunidades: Balístico, corte, impacto e perfuração • Resistências (RD): Sangue 20 • Vulnerabilidades: Morte, fogo e químico"
        },
        {
          "id": "ab_3_derretido",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Amorfo* (passa por qualquer fresta d'água ficando lento); *Liberdade de Espaço* (invade espaços de outros seres; terreno difícil); *Matéria Nociva* (entrar/iniciar turno na área dele causa 6d6 Sangue + lento e enjoado 1 rod, Fort DT 20 metade e evita lento).",
          "desc": "*Amorfo* (passa por qualquer fresta d'água ficando lento); *Liberdade de Espaço* (invade espaços de outros seres; terreno difícil); *Matéria Nociva* (entrar/iniciar turno na área dele causa 6d6 Sangue + lento e enjoado 1 rod, Fort DT 20 metade e evita lento)."
        },
        {
          "id": "ab_4_derretido",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Arrastar Repulsivo* (Padrão: ao mover arrasta seres na área [Atletismo DT 20 evita], 4d6 Sangue + caído); *Rastro Corrosivo* (Padrão: rastro causa 1d6 ácido e terreno difícil); *Simular Corpo* (Padrão: +10 Furtividade/Enganação no escuro/penumbra); *Consumir* (Completa: dissolve ser inconsciente a 0 PV na área, cura 20 PV); *Deslizar Nojento* (Completa: triplo do deslocamento).",
          "desc": "*Arrastar Repulsivo* (Padrão: ao mover arrasta seres na área [Atletismo DT 20 evita], 4d6 Sangue + caído); *Rastro Corrosivo* (Padrão: rastro causa 1d6 ácido e terreno difícil); *Simular Corpo* (Padrão: +10 Furtividade/Enganação no escuro/penumbra); *Consumir* (Completa: dissolve ser inconsciente a 0 PV na área, cura 20 PV); *Deslizar Nojento* (Completa: triplo do deslocamento)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Enorme • VD 80). Defesa 23, PV 140 (Machucado 70). RD: Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Enorme • VD 80). Defesa 23, PV 140 (Machucado 70). RD: Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "o_uivar",
      "catalogIndex": 72,
      "name": "O Uivar",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 100,
      "threat": "VD 100",
      "nex": "VD 100",
      "element": "Energia",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 100",
      "hp": 100,
      "max_hp": 100,
      "currentPv": 100,
      "maxPv": 100,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 20,
      "movement": "Voo 12m (8q)",
      "speed": "Voo 12m (8q)",
      "disturbingPresence": {
        "dt": 20,
        "damage": "4d6",
        "nexImmune": "45%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "Dano *(mais Incorpóreo via Vibrações Térmicas)*",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 0,
        "int": 3,
        "pre": 3,
        "con": 1,
        "AGI": 3,
        "FOR": 0,
        "INT": 3,
        "PRE": 3,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Beijo Gélido",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "6d6",
          "damageType": "Energia / Frio (Fort DT 20 metade)",
          "damage_type": "Energia / Frio (Fort DT 20 metade)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Beijo Gélido: 6d6 Energia / Frio (Fort DT 20 metade)",
          "desc": "Beijo Gélido: 6d6 Energia / Frio (Fort DT 20 metade)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_uivar",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune)."
        },
        {
          "id": "ab_def_o_uivar",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano *(mais Incorpóreo via Vibrações Térmicas)*",
          "desc": "Imunidades: Dano *(mais Incorpóreo via Vibrações Térmicas)*"
        },
        {
          "id": "ab_3_o_uivar",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Alterações Climáticas* (raio 90m: frio extremo, neblina, neve e vento forte); *Vibrações Térmicas* (invisível e incorpóreo).",
          "desc": "*Alterações Climáticas* (raio 90m: frio extremo, neblina, neve e vento forte); *Vibrações Térmicas* (invisível e incorpóreo)."
        },
        {
          "id": "ab_4_o_uivar",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Granizo Perfurante* (Movimento: gera granizo; se usar Congelar na mesma rod, seres sem cobertura sofrem 2d8 perfuração, Ref DT 20 metade); *Congelar* (Padrão: raio 90m 2d8 frio Fort DT 20 metade + penumbra/escuridão, gelo -1d20, granizo/chuva/vendaval); *Beijo Gélido* (Padrão: corpo a corpo 6d6 Energia + lento, Fort DT 20 metade; a 0 PV vira estátua de gelo [petrificado, 20 PV, RD 20/fogo] curando 20 PV do Uivar; destruir estátua faz o Uivar perder 10 PV).",
          "desc": "*Granizo Perfurante* (Movimento: gera granizo; se usar Congelar na mesma rod, seres sem cobertura sofrem 2d8 perfuração, Ref DT 20 metade); *Congelar* (Padrão: raio 90m 2d8 frio Fort DT 20 metade + penumbra/escuridão, gelo -1d20, granizo/chuva/vendaval); *Beijo Gélido* (Padrão: corpo a corpo 6d6 Energia + lento, Fort DT 20 metade; a 0 PV vira estátua de gelo [petrificado, 20 PV, RD 20/fogo] curando 20 PV do Uivar; destruir estátua faz o Uivar perder 10 PV)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_uivar",
          "name": "👁️ Presença Perturbadora (DT 20 • 4d6 mental)",
          "cost": "DT 20",
          "description": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune).",
          "desc": "Vontade DT 20 evita metade de 4d6 de dano mental (NEX 45%+ imune)."
        },
        {
          "id": "ab_def_o_uivar",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano *(mais Incorpóreo via Vibrações Térmicas)*",
          "desc": "Imunidades: Dano *(mais Incorpóreo via Vibrações Térmicas)*"
        },
        {
          "id": "ab_3_o_uivar",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Alterações Climáticas* (raio 90m: frio extremo, neblina, neve e vento forte); *Vibrações Térmicas* (invisível e incorpóreo).",
          "desc": "*Alterações Climáticas* (raio 90m: frio extremo, neblina, neve e vento forte); *Vibrações Térmicas* (invisível e incorpóreo)."
        },
        {
          "id": "ab_4_o_uivar",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Granizo Perfurante* (Movimento: gera granizo; se usar Congelar na mesma rod, seres sem cobertura sofrem 2d8 perfuração, Ref DT 20 metade); *Congelar* (Padrão: raio 90m 2d8 frio Fort DT 20 metade + penumbra/escuridão, gelo -1d20, granizo/chuva/vendaval); *Beijo Gélido* (Padrão: corpo a corpo 6d6 Energia + lento, Fort DT 20 metade; a 0 PV vira estátua de gelo [petrificado, 20 PV, RD 20/fogo] curando 20 PV do Uivar; destruir estátua faz o Uivar perder 10 PV).",
          "desc": "*Granizo Perfurante* (Movimento: gera granizo; se usar Congelar na mesma rod, seres sem cobertura sofrem 2d8 perfuração, Ref DT 20 metade); *Congelar* (Padrão: raio 90m 2d8 frio Fort DT 20 metade + penumbra/escuridão, gelo -1d20, granizo/chuva/vendaval); *Beijo Gélido* (Padrão: corpo a corpo 6d6 Energia + lento, Fort DT 20 metade; a 0 PV vira estátua de gelo [petrificado, 20 PV, RD 20/fogo] curando 20 PV do Uivar; destruir estátua faz o Uivar perder 10 PV)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Médio • VD 100). Defesa 20, PV 100 (Machucado 50).",
      "description": {
        "history": "Criatura Paranormal (Energia • Médio • VD 100). Defesa 20, PV 100 (Machucado 50).",
        "anotation": ""
      }
    },
    {
      "id": "melancolia",
      "catalogIndex": 73,
      "name": "Melancolia",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 140,
      "threat": "VD 140",
      "nex": "VD 140",
      "element": "Conhecimento",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 140",
      "hp": 200,
      "max_hp": 200,
      "currentPv": 200,
      "maxPv": 200,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 29,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 25,
        "damage": "4d8",
        "nexImmune": "50%"
      },
      "enigmaOfFear": "Perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo na DT atual) e prestar apoio com pequenos rituais de Ocultismo (cada sucesso reduz a DT em 5; chegando a DT 0, perde invisibilidade, incorporeidade e imunidade a dano, tornando-se vulnerável a todos os danos não-paranormais).",
      "immunitiesText": "Dano",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 4,
        "str": 0,
        "int": 4,
        "pre": 3,
        "con": 1,
        "AGI": 4,
        "FOR": 0,
        "INT": 4,
        "PRE": 3,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Parasitose Melancólica",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Ataque à Distância",
          "testDice": 4,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6",
          "damageType": "Mental (Von DT 25–40)",
          "damage_type": "Mental (Von DT 25–40)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Parasitose Melancólica: 2d6 Mental (Von DT 25–40)",
          "desc": "Parasitose Melancólica: 2d6 Mental (Von DT 25–40)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_melancolia",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_melancolia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano",
          "desc": "Imunidades: Dano"
        },
        {
          "id": "ab_3_melancolia",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Parasita Invisível* (invisível e incorpórea; infecção inicial Von DT 25); *Parasitose Melancólica* (doença mental c/ 4 estágios que ignoram imunidades mentais/medo: I Medo [Minúsculo, DT 25, abalado], II Sangue [Pequeno, DT 30, alquebrado+frustrado], III Morte [Médio, DT 35, esmorecido], IV Conhecimento [Grande, DT 40, busca tirar a própria vida]); *Parasitas Poderosos*.",
          "desc": "*Parasita Invisível* (invisível e incorpórea; infecção inicial Von DT 25); *Parasitose Melancólica* (doença mental c/ 4 estágios que ignoram imunidades mentais/medo: I Medo [Minúsculo, DT 25, abalado], II Sangue [Pequeno, DT 30, alquebrado+frustrado], III Morte [Médio, DT 35, esmorecido], IV Conhecimento [Grande, DT 40, busca tirar a própria vida]); *Parasitas Poderosos*."
        },
        {
          "id": "ab_enigma_melancolia",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo na DT atual) e prestar apoio com pequenos rituais de Ocultismo (cada sucesso reduz a DT em 5; chegando a DT 0, perde invisibilidade, incorporeidade e imunidade a dano, tornando-se vulnerável a todos os danos não-paranormais).",
          "desc": "Perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo na DT atual) e prestar apoio com pequenos rituais de Ocultismo (cada sucesso reduz a DT em 5; chegando a DT 0, perde invisibilidade, incorporeidade e imunidade a dano, tornando-se vulnerável a todos os danos não-paranormais)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_melancolia",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 50%+ imune)."
        },
        {
          "id": "ab_def_melancolia",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Dano",
          "desc": "Imunidades: Dano"
        },
        {
          "id": "ab_3_melancolia",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Parasita Invisível* (invisível e incorpórea; infecção inicial Von DT 25); *Parasitose Melancólica* (doença mental c/ 4 estágios que ignoram imunidades mentais/medo: I Medo [Minúsculo, DT 25, abalado], II Sangue [Pequeno, DT 30, alquebrado+frustrado], III Morte [Médio, DT 35, esmorecido], IV Conhecimento [Grande, DT 40, busca tirar a própria vida]); *Parasitas Poderosos*.",
          "desc": "*Parasita Invisível* (invisível e incorpórea; infecção inicial Von DT 25); *Parasitose Melancólica* (doença mental c/ 4 estágios que ignoram imunidades mentais/medo: I Medo [Minúsculo, DT 25, abalado], II Sangue [Pequeno, DT 30, alquebrado+frustrado], III Morte [Médio, DT 35, esmorecido], IV Conhecimento [Grande, DT 40, busca tirar a própria vida]); *Parasitas Poderosos*."
        },
        {
          "id": "ab_enigma_melancolia",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo na DT atual) e prestar apoio com pequenos rituais de Ocultismo (cada sucesso reduz a DT em 5; chegando a DT 0, perde invisibilidade, incorporeidade e imunidade a dano, tornando-se vulnerável a todos os danos não-paranormais).",
          "desc": "Perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo na DT atual) e prestar apoio com pequenos rituais de Ocultismo (cada sucesso reduz a DT em 5; chegando a DT 0, perde invisibilidade, incorporeidade e imunidade a dano, tornando-se vulnerável a todos os danos não-paranormais)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Grande • VD 140). Defesa 29, PV 200 (Machucado 100). Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Grande • VD 140). Defesa 29, PV 200 (Machucado 100). Possui Enigma de Medo.",
        "anotation": "Perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo na DT atual) e prestar apoio com pequenos rituais de Ocultismo (cada sucesso reduz a DT em 5; chegando a DT 0, perde invisibilidade, incorporeidade e imunidade a dano, tornando-se vulnerável a todos os danos não-paranormais)."
      }
    },
    {
      "id": "quibungo",
      "catalogIndex": 74,
      "name": "Quibungo",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 160,
      "threat": "VD 160",
      "nex": "VD 160",
      "element": "Sangue",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Sangue",
      "className": "Criatura de Sangue",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Sangue)",
      "patent": "VD 160",
      "hp": 320,
      "max_hp": 320,
      "currentPv": 320,
      "maxPv": 320,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 34,
      "movement": "15m, Escalada 15m, Natação 15m",
      "speed": "15m, Escalada 15m, Natação 15m",
      "disturbingPresence": {
        "dt": 25,
        "damage": "4d8",
        "nexImmune": "55%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto, perfuração e Sangue 20",
      "vulnerabilitiesText": "Morte",
      "resistances": "Balístico, impacto, perfuração e Sangue 20",
      "attributes": {
        "dex": 4,
        "str": 4,
        "int": 1,
        "pre": 3,
        "con": 4,
        "AGI": 4,
        "FOR": 4,
        "INT": 1,
        "PRE": 3,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Atletismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "8",
          "bonus": 8,
          "otherBonus": 0
        },
        {
          "name": "Sobrevivência",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x4)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 20,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+10",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+20 • Dano: 2d6+10 corte",
          "desc": "Teste: 4d20+20 • Dano: 2d6+10 corte"
        },
        {
          "id": "atk_2",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 20,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d12+10",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+20 • Dano: 3d12+10 perfuração",
          "desc": "Teste: 4d20+20 • Dano: 3d12+10 perfuração"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_quibungo",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune)."
        },
        {
          "id": "ab_def_quibungo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_quibungo",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Besta da Mata* (+10 Furtividade e camuflagem total >9m em mata fechada); *Regeneração Acelerada* (Cura Acelerada 10/Morte).",
          "desc": "*Besta da Mata* (+10 Furtividade e camuflagem total >9m em mata fechada); *Regeneração Acelerada* (Cura Acelerada 10/Morte)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_quibungo",
          "name": "👁️ Presença Perturbadora (DT 25 • 4d8 mental)",
          "cost": "DT 25",
          "description": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune).",
          "desc": "Vontade DT 25 evita metade de 4d8 de dano mental (NEX 55%+ imune)."
        },
        {
          "id": "ab_def_quibungo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte",
          "desc": "Resistências (RD): Balístico, impacto, perfuração e Sangue 20 • Vulnerabilidades: Morte"
        },
        {
          "id": "ab_3_quibungo",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Besta da Mata* (+10 Furtividade e camuflagem total >9m em mata fechada); *Regeneração Acelerada* (Cura Acelerada 10/Morte).",
          "desc": "*Besta da Mata* (+10 Furtividade e camuflagem total >9m em mata fechada); *Regeneração Acelerada* (Cura Acelerada 10/Morte)."
        }
      ],
      "image": "assets/thumbnails/elemento_sangue.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_sangue.webp",
      "bioText": "Criatura Paranormal (Sangue • Grande • VD 160). Defesa 34, PV 320 (Machucado 160). RD: Balístico, impacto, perfuração e Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Sangue • Grande • VD 160). Defesa 34, PV 320 (Machucado 160). RD: Balístico, impacto, perfuração e Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "profundo",
      "catalogIndex": 75,
      "name": "Profundo",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 200,
      "threat": "VD 200",
      "nex": "VD 200",
      "element": "Energia",
      "size": "Enorme",
      "sizeMult": 3,
      "tokenSizePx": 180,
      "class": "Criatura de Energia",
      "className": "Criatura de Energia",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Energia)",
      "patent": "VD 200",
      "hp": 380,
      "max_hp": 380,
      "currentPv": 380,
      "maxPv": 380,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 34,
      "movement": "6m (4q), Natação 15m (10q)",
      "speed": "6m (4q), Natação 15m (10q)",
      "disturbingPresence": {
        "dt": 30,
        "damage": "6d6",
        "nexImmune": "65%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto, perfuração, Energia e Sangue 20",
      "vulnerabilitiesText": "Conhecimento",
      "resistances": "Balístico, corte, impacto, perfuração, Energia e Sangue 20",
      "attributes": {
        "dex": 4,
        "str": 4,
        "int": 2,
        "pre": 2,
        "con": 2,
        "AGI": 4,
        "FOR": 4,
        "INT": 2,
        "PRE": 2,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+20",
          "damageType": "perfuração",
          "damage_type": "perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+25 • Dano: 4d10+20 perfuração",
          "desc": "Teste: 4d20+25 • Dano: 4d10+20 perfuração"
        },
        {
          "id": "atk_2",
          "name": "Tentáculos (x6)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 4,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d10+10",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 4d20+25 • Dano: 2d10+10 impacto",
          "desc": "Teste: 4d20+25 • Dano: 2d10+10 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_profundo",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune)."
        },
        {
          "id": "ab_def_profundo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração, Energia e Sangue 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração, Energia e Sangue 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_profundo",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Camuflagem Submersa* (camuflagem a 1,5m, total >1,5m, +10 Furtividade); *Regeneração Acelerada* (Cura Acelerada 20/Morte e fogo).",
          "desc": "*Camuflagem Submersa* (camuflagem a 1,5m, total >1,5m, +10 Furtividade); *Regeneração Acelerada* (Cura Acelerada 20/Morte e fogo)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_profundo",
          "name": "👁️ Presença Perturbadora (DT 30 • 6d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune).",
          "desc": "Vontade DT 30 evita metade de 6d6 de dano mental (NEX 65%+ imune)."
        },
        {
          "id": "ab_def_profundo",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração, Energia e Sangue 20 • Vulnerabilidades: Conhecimento",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração, Energia e Sangue 20 • Vulnerabilidades: Conhecimento"
        },
        {
          "id": "ab_3_profundo",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Camuflagem Submersa* (camuflagem a 1,5m, total >1,5m, +10 Furtividade); *Regeneração Acelerada* (Cura Acelerada 20/Morte e fogo).",
          "desc": "*Camuflagem Submersa* (camuflagem a 1,5m, total >1,5m, +10 Furtividade); *Regeneração Acelerada* (Cura Acelerada 20/Morte e fogo)."
        }
      ],
      "image": "assets/thumbnails/elemento_energia.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_energia.webp",
      "bioText": "Criatura Paranormal (Energia • Enorme • VD 200). Defesa 34, PV 380 (Machucado 190). RD: Balístico, corte, impacto, perfuração, Energia e Sangue 20.",
      "description": {
        "history": "Criatura Paranormal (Energia • Enorme • VD 200). Defesa 34, PV 380 (Machucado 190). RD: Balístico, corte, impacto, perfuração, Energia e Sangue 20.",
        "anotation": ""
      }
    },
    {
      "id": "memento_mori",
      "catalogIndex": 76,
      "name": "Memento Mori",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 260,
      "threat": "VD 260",
      "nex": "VD 260",
      "element": "Morte",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 260",
      "hp": 650,
      "max_hp": 650,
      "currentPv": 650,
      "maxPv": 650,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 44,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "8d6",
        "nexImmune": "80%"
      },
      "enigmaOfFear": "Roubar/afastar a *Ampulheta da Morte* faz o Memento Mori parar de perseguir o alvo e perseguir o item; mitos falam de um ritual desconhecido capaz de destruir a ampulheta e matá-lo de vez.",
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto, perfuração e Morte 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Balístico, corte, impacto, perfuração e Morte 20",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 3,
        "pre": 3,
        "con": 3,
        "AGI": 1,
        "FOR": 1,
        "INT": 3,
        "PRE": 3,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+30",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+30 • Dano: 4d10+30 corte",
          "desc": "Teste: 5d20+30 • Dano: 4d10+30 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_memento_mori",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune)."
        },
        {
          "id": "ab_def_memento_mori",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_memento_mori",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*A Ampulheta da Morte* (item amaldiçoado indestrutível vinculado ao alvo); *Ininterrupto* (1 ação de movimento/rod, imune a redução/impedimento de deslocamento); *Inevitável Fim* (a 0 PV desaparece até fim da cena, retorna depois).",
          "desc": "*A Ampulheta da Morte* (item amaldiçoado indestrutível vinculado ao alvo); *Ininterrupto* (1 ação de movimento/rod, imune a redução/impedimento de deslocamento); *Inevitável Fim* (a 0 PV desaparece até fim da cena, retorna depois)."
        },
        {
          "id": "ab_enigma_memento_mori",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Roubar/afastar a *Ampulheta da Morte* faz o Memento Mori parar de perseguir o alvo e perseguir o item; mitos falam de um ritual desconhecido capaz de destruir a ampulheta e matá-lo de vez.",
          "desc": "Roubar/afastar a *Ampulheta da Morte* faz o Memento Mori parar de perseguir o alvo e perseguir o item; mitos falam de um ritual desconhecido capaz de destruir a ampulheta e matá-lo de vez."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_memento_mori",
          "name": "👁️ Presença Perturbadora (DT 35 • 8d6 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune).",
          "desc": "Vontade DT 35 evita metade de 8d6 de dano mental (NEX 80%+ imune)."
        },
        {
          "id": "ab_def_memento_mori",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_memento_mori",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*A Ampulheta da Morte* (item amaldiçoado indestrutível vinculado ao alvo); *Ininterrupto* (1 ação de movimento/rod, imune a redução/impedimento de deslocamento); *Inevitável Fim* (a 0 PV desaparece até fim da cena, retorna depois).",
          "desc": "*A Ampulheta da Morte* (item amaldiçoado indestrutível vinculado ao alvo); *Ininterrupto* (1 ação de movimento/rod, imune a redução/impedimento de deslocamento); *Inevitável Fim* (a 0 PV desaparece até fim da cena, retorna depois)."
        },
        {
          "id": "ab_enigma_memento_mori",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Roubar/afastar a *Ampulheta da Morte* faz o Memento Mori parar de perseguir o alvo e perseguir o item; mitos falam de um ritual desconhecido capaz de destruir a ampulheta e matá-lo de vez.",
          "desc": "Roubar/afastar a *Ampulheta da Morte* faz o Memento Mori parar de perseguir o alvo e perseguir o item; mitos falam de um ritual desconhecido capaz de destruir a ampulheta e matá-lo de vez."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Médio • VD 260). Defesa 44, PV 650 (Machucado 325). RD: Balístico, corte, impacto, perfuração e Morte 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Morte • Médio • VD 260). Defesa 44, PV 650 (Machucado 325). RD: Balístico, corte, impacto, perfuração e Morte 20. Possui Enigma de Medo.",
        "anotation": "Roubar/afastar a *Ampulheta da Morte* faz o Memento Mori parar de perseguir o alvo e perseguir o item; mitos falam de um ritual desconhecido capaz de destruir a ampulheta e matá-lo de vez."
      }
    },
    {
      "id": "rascunho",
      "catalogIndex": 77,
      "name": "Rascunho",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 300,
      "threat": "VD 300",
      "nex": "VD 300",
      "element": "Conhecimento",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 300",
      "hp": 750,
      "max_hp": 750,
      "currentPv": 750,
      "maxPv": 750,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 48,
      "movement": "15m (10q)",
      "speed": "15m (10q)",
      "disturbingPresence": {
        "dt": 35,
        "damage": "7d8",
        "nexImmune": "90%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "Balístico, corte, impacto, perfuração, Conhecimento e Energia 20",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Balístico, corte, impacto, perfuração, Conhecimento e Energia 20",
      "attributes": {
        "dex": 2,
        "str": 2,
        "int": 5,
        "pre": 5,
        "con": 2,
        "AGI": 2,
        "FOR": 2,
        "INT": 5,
        "PRE": 5,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Aterrorizar / Possuir Objeto",
          "skill": "Ocultismo",
          "skillUsed": "Ocultismo",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 25,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "7d8",
          "damageType": "Mental (Von DT 35 metade)",
          "damage_type": "Mental (Von DT 35 metade)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Aterrorizar / Possuir Objeto: 7d8 Mental (Von DT 35 metade)",
          "desc": "Aterrorizar / Possuir Objeto: 7d8 Mental (Von DT 35 metade)"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_rascunho",
          "name": "👁️ Presença Perturbadora (DT 35 • 7d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune).",
          "desc": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune)."
        },
        {
          "id": "ab_def_rascunho",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Energia 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Energia 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_rascunho",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Vulnerabilidade à Luz* (iluminado por completo: -10 Defesa, perde RD e foge); *Ele Não Existe* (enquanto observado diretamente — mesmo por espelho — é invisível, inaudível e incorpóreo; para atingi-lo é preciso lutar sem olhar = penalidades de cego).",
          "desc": "*Vulnerabilidade à Luz* (iluminado por completo: -10 Defesa, perde RD e foge); *Ele Não Existe* (enquanto observado diretamente — mesmo por espelho — é invisível, inaudível e incorpóreo; para atingi-lo é preciso lutar sem olhar = penalidades de cego)."
        },
        {
          "id": "ab_4_rascunho",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Possuir Objeto* (Movimento, 1x/rod se não observado: arremessa objeto em médio 4d6 impacto [dobrado 8d6 se muito pesado], Ref DT 35 metade); *Aterrorizar* (Padrão: 9m 7d8 mental, Von DT 35 metade); *Piscar* (Completa, 3x/cena: teletransporte extremo + Aterrorizar livre se adjacente).",
          "desc": "*Possuir Objeto* (Movimento, 1x/rod se não observado: arremessa objeto em médio 4d6 impacto [dobrado 8d6 se muito pesado], Ref DT 35 metade); *Aterrorizar* (Padrão: 9m 7d8 mental, Von DT 35 metade); *Piscar* (Completa, 3x/cena: teletransporte extremo + Aterrorizar livre se adjacente)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_rascunho",
          "name": "👁️ Presença Perturbadora (DT 35 • 7d8 mental)",
          "cost": "DT 35",
          "description": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune).",
          "desc": "Vontade DT 35 evita metade de 7d8 de dano mental (NEX 90%+ imune)."
        },
        {
          "id": "ab_def_rascunho",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Energia 20 • Vulnerabilidades: Sangue",
          "desc": "Resistências (RD): Balístico, corte, impacto, perfuração, Conhecimento e Energia 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_rascunho",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Vulnerabilidade à Luz* (iluminado por completo: -10 Defesa, perde RD e foge); *Ele Não Existe* (enquanto observado diretamente — mesmo por espelho — é invisível, inaudível e incorpóreo; para atingi-lo é preciso lutar sem olhar = penalidades de cego).",
          "desc": "*Vulnerabilidade à Luz* (iluminado por completo: -10 Defesa, perde RD e foge); *Ele Não Existe* (enquanto observado diretamente — mesmo por espelho — é invisível, inaudível e incorpóreo; para atingi-lo é preciso lutar sem olhar = penalidades de cego)."
        },
        {
          "id": "ab_4_rascunho",
          "name": "⚡ Ações",
          "cost": "Ação / Passiva",
          "description": "*Possuir Objeto* (Movimento, 1x/rod se não observado: arremessa objeto em médio 4d6 impacto [dobrado 8d6 se muito pesado], Ref DT 35 metade); *Aterrorizar* (Padrão: 9m 7d8 mental, Von DT 35 metade); *Piscar* (Completa, 3x/cena: teletransporte extremo + Aterrorizar livre se adjacente).",
          "desc": "*Possuir Objeto* (Movimento, 1x/rod se não observado: arremessa objeto em médio 4d6 impacto [dobrado 8d6 se muito pesado], Ref DT 35 metade); *Aterrorizar* (Padrão: 9m 7d8 mental, Von DT 35 metade); *Piscar* (Completa, 3x/cena: teletransporte extremo + Aterrorizar livre se adjacente)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Médio • VD 300). Defesa 48, PV 750 (Machucado 375). RD: Balístico, corte, impacto, perfuração, Conhecimento e Energia 20.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Médio • VD 300). Defesa 48, PV 750 (Machucado 375). RD: Balístico, corte, impacto, perfuração, Conhecimento e Energia 20.",
        "anotation": ""
      }
    },
    {
      "id": "medusa",
      "catalogIndex": 78,
      "name": "Medusa",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 320,
      "threat": "VD 320",
      "nex": "VD 320",
      "element": "Conhecimento",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Conhecimento",
      "className": "Criatura de Conhecimento",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Conhecimento)",
      "patent": "VD 320",
      "hp": 380,
      "max_hp": 380,
      "currentPv": 380,
      "maxPv": 380,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 50,
      "movement": "12m, Escalada 12m, Natação 12m",
      "speed": "12m, Escalada 12m, Natação 12m",
      "disturbingPresence": {
        "dt": 40,
        "damage": "9d6",
        "nexImmune": "95%"
      },
      "enigmaOfFear": null,
      "immunitiesText": "Conhecimento",
      "resistancesText": "Corte, impacto, perfuração e Morte 20",
      "vulnerabilitiesText": "Sangue",
      "resistances": "Corte, impacto, perfuração e Morte 20",
      "attributes": {
        "dex": 5,
        "str": 5,
        "int": 4,
        "pre": 5,
        "con": 3,
        "AGI": 5,
        "FOR": 5,
        "INT": 4,
        "PRE": 5,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "25",
          "bonus": 25,
          "otherBonus": 0
        },
        {
          "name": "Expert em todas (",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "8d8+20",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+35 • Dano: 8d8+20 corte",
          "desc": "Teste: 5d20+35 • Dano: 8d8+20 corte"
        },
        {
          "id": "atk_2",
          "name": "Cauda",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "8d8+40",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 5d20+35 • Dano: 8d8+40 impacto",
          "desc": "Teste: 5d20+35 • Dano: 8d8+40 impacto"
        },
        {
          "id": "atk_3",
          "name": "Jato Venenoso",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 35,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "8d12",
          "damageType": "Morte",
          "damage_type": "Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Longo",
          "description": "Teste: 5d20+35 • Dano: 8d12 Morte",
          "desc": "Teste: 5d20+35 • Dano: 8d12 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_medusa",
          "name": "👁️ Presença Perturbadora (DT 40 • 9d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune).",
          "desc": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune)."
        },
        {
          "id": "ab_def_medusa",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Conhecimento • Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Conhecimento • Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_medusa",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Recuperação Acelerada* (Cura Acelerada 20; não cura críticos ou corte no pescoço Def 60); *Veneno Mortal* (garras/jato envenenam: Fort DT 40 início do turno ou 4d10 Morte); *Camuflagem Sombria* (+10 Furtividade e camuflagem na penumbra/escuridão); *Conhecimento de Eras*; *Olhar Petrificante* (olhar diretamente exige Ref DT 40 ou petrificado temporalmente até matar a Medusa; lutar sem olhar = cego).",
          "desc": "*Recuperação Acelerada* (Cura Acelerada 20; não cura críticos ou corte no pescoço Def 60); *Veneno Mortal* (garras/jato envenenam: Fort DT 40 início do turno ou 4d10 Morte); *Camuflagem Sombria* (+10 Furtividade e camuflagem na penumbra/escuridão); *Conhecimento de Eras*; *Olhar Petrificante* (olhar diretamente exige Ref DT 40 ou petrificado temporalmente até matar a Medusa; lutar sem olhar = cego)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_medusa",
          "name": "👁️ Presença Perturbadora (DT 40 • 9d6 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune).",
          "desc": "Vontade DT 40 evita metade de 9d6 de dano mental (NEX 95%+ imune)."
        },
        {
          "id": "ab_def_medusa",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Conhecimento • Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Sangue",
          "desc": "Imunidades: Conhecimento • Resistências (RD): Corte, impacto, perfuração e Morte 20 • Vulnerabilidades: Sangue"
        },
        {
          "id": "ab_3_medusa",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Recuperação Acelerada* (Cura Acelerada 20; não cura críticos ou corte no pescoço Def 60); *Veneno Mortal* (garras/jato envenenam: Fort DT 40 início do turno ou 4d10 Morte); *Camuflagem Sombria* (+10 Furtividade e camuflagem na penumbra/escuridão); *Conhecimento de Eras*; *Olhar Petrificante* (olhar diretamente exige Ref DT 40 ou petrificado temporalmente até matar a Medusa; lutar sem olhar = cego).",
          "desc": "*Recuperação Acelerada* (Cura Acelerada 20; não cura críticos ou corte no pescoço Def 60); *Veneno Mortal* (garras/jato envenenam: Fort DT 40 início do turno ou 4d10 Morte); *Camuflagem Sombria* (+10 Furtividade e camuflagem na penumbra/escuridão); *Conhecimento de Eras*; *Olhar Petrificante* (olhar diretamente exige Ref DT 40 ou petrificado temporalmente até matar a Medusa; lutar sem olhar = cego)."
        }
      ],
      "image": "assets/thumbnails/elemento_conhecimento.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_conhecimento.webp",
      "bioText": "Criatura Paranormal (Conhecimento • Grande • VD 320). Defesa 50, PV 380 (Machucado 190). RD: Corte, impacto, perfuração e Morte 20.",
      "description": {
        "history": "Criatura Paranormal (Conhecimento • Grande • VD 320). Defesa 50, PV 380 (Machucado 190). RD: Corte, impacto, perfuração e Morte 20.",
        "anotation": ""
      }
    },
    {
      "id": "o_amigo_imaginario",
      "catalogIndex": 79,
      "name": "Amigo Imaginário",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 360,
      "threat": "VD 360",
      "nex": "VD 360",
      "element": "Medo",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Criatura de Medo",
      "className": "Criatura de Medo",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Medo)",
      "patent": "VD 360",
      "hp": 1000,
      "max_hp": 1000,
      "currentPv": 1000,
      "maxPv": 1000,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 56,
      "movement": "12m (8q)",
      "speed": "12m (8q)",
      "disturbingPresence": {
        "dt": 40,
        "damage": "8d8",
        "nexImmune": null
      },
      "enigmaOfFear": null,
      "immunitiesText": "Morte, Sangue",
      "resistancesText": "Balístico, corte, impacto e perfuração 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Balístico, corte, impacto e perfuração 20",
      "attributes": {
        "dex": 5,
        "str": 5,
        "int": 3,
        "pre": 5,
        "con": 4,
        "AGI": 5,
        "FOR": 5,
        "INT": 3,
        "PRE": 5,
        "VIG": 4
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "30",
          "bonus": 30,
          "otherBonus": 0
        },
        {
          "name": "Furtividade",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "28",
          "bonus": 28,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+10",
          "damageType": "corte",
          "damage_type": "corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+40 • Dano: 4d10+10 corte",
          "desc": "Teste: 5d20+40 • Dano: 4d10+10 corte"
        },
        {
          "id": "atk_2",
          "name": "Tentáculos",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 5,
          "bonus": 40,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d10+20",
          "damageType": "impacto",
          "damage_type": "impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Médio",
          "description": "Teste: 5d20+40 • Dano: 4d10+20 impacto",
          "desc": "Teste: 5d20+40 • Dano: 4d10+20 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_amigo_imaginario",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_amigo_imaginario",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Morte, Sangue • Resistências (RD): Balístico, corte, impacto e perfuração 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Morte, Sangue • Resistências (RD): Balístico, corte, impacto e perfuração 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_o_amigo_imaginario",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Quadros* (7 quadros: observar exige Von DT 40 ou \"Entra no Quadro\" sofrendo 8d8 mental [Von DT 40 evita]); *O Sino* (início do turno extremo: pasmo 1 rod [Von DT 40 evita/imune] + quem Entrou em Quadro não se afasta); *Frenesi de Sangue* (machucado: VIG 5, Fort 5d20+30, escalada 15m, 2 ações padrão + 2 movimento/rod, Sino distorcido força morder).",
          "desc": "*Quadros* (7 quadros: observar exige Von DT 40 ou \"Entra no Quadro\" sofrendo 8d8 mental [Von DT 40 evita]); *O Sino* (início do turno extremo: pasmo 1 rod [Von DT 40 evita/imune] + quem Entrou em Quadro não se afasta); *Frenesi de Sangue* (machucado: VIG 5, Fort 5d20+30, escalada 15m, 2 ações padrão + 2 movimento/rod, Sino distorcido força morder)."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_amigo_imaginario",
          "name": "👁️ Presença Perturbadora (DT 40 • 8d8 mental)",
          "cost": "DT 40",
          "description": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX).",
          "desc": "Vontade DT 40 evita metade de 8d8 de dano mental (Sem imunidade por NEX)."
        },
        {
          "id": "ab_def_o_amigo_imaginario",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Imunidades: Morte, Sangue • Resistências (RD): Balístico, corte, impacto e perfuração 20 • Vulnerabilidades: Energia",
          "desc": "Imunidades: Morte, Sangue • Resistências (RD): Balístico, corte, impacto e perfuração 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_o_amigo_imaginario",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Quadros* (7 quadros: observar exige Von DT 40 ou \"Entra no Quadro\" sofrendo 8d8 mental [Von DT 40 evita]); *O Sino* (início do turno extremo: pasmo 1 rod [Von DT 40 evita/imune] + quem Entrou em Quadro não se afasta); *Frenesi de Sangue* (machucado: VIG 5, Fort 5d20+30, escalada 15m, 2 ações padrão + 2 movimento/rod, Sino distorcido força morder).",
          "desc": "*Quadros* (7 quadros: observar exige Von DT 40 ou \"Entra no Quadro\" sofrendo 8d8 mental [Von DT 40 evita]); *O Sino* (início do turno extremo: pasmo 1 rod [Von DT 40 evita/imune] + quem Entrou em Quadro não se afasta); *Frenesi de Sangue* (machucado: VIG 5, Fort 5d20+30, escalada 15m, 2 ações padrão + 2 movimento/rod, Sino distorcido força morder)."
        }
      ],
      "image": "assets/thumbnails/o_amigo_imaginario.webp",
      "sheetPictureURL": "assets/thumbnails/o_amigo_imaginario.webp",
      "bioText": "Criatura Paranormal (Medo • Grande • VD 360). Defesa 56, PV 1000 (Machucado 500). RD: Balístico, corte, impacto e perfuração 20.",
      "description": {
        "history": "Criatura Paranormal (Medo • Grande • VD 360). Defesa 56, PV 1000 (Machucado 500). RD: Balístico, corte, impacto e perfuração 20.",
        "anotation": ""
      }
    },
    {
      "id": "bebado_local",
      "catalogIndex": 80,
      "name": "Bêbado Local",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 6,
      "max_hp": 6,
      "currentPv": 6,
      "maxPv": 6,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 12,
      "movement": "6m",
      "speed": "6m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 0,
        "pre": 0,
        "con": 1,
        "AGI": 1,
        "FOR": 1,
        "INT": 0,
        "PRE": 0,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Soco",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 0,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d3+1",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20 • Dano: 1d3+1 impacto",
          "desc": "Teste: 1d20 • Dano: 1d3+1 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_bebado_local",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Causos e Histórias*, *Espião Involuntário*, *Invisibilidade Social*",
          "desc": "*Causos e Histórias*, *Espião Involuntário*, *Invisibilidade Social*"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_bebado_local",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Causos e Histórias*, *Espião Involuntário*, *Invisibilidade Social*",
          "desc": "*Causos e Histórias*, *Espião Involuntário*, *Invisibilidade Social*"
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 12, PV 6 (Machucado 3).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 12, PV 6 (Machucado 3).",
        "anotation": ""
      }
    },
    {
      "id": "burocrata",
      "catalogIndex": 81,
      "name": "Burocrata",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 6,
      "max_hp": 6,
      "currentPv": 6,
      "maxPv": 6,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 11,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 2,
        "pre": 2,
        "con": 1,
        "AGI": 1,
        "FOR": 1,
        "INT": 2,
        "PRE": 2,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Soco",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 0,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d3+1",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20 • Dano: 1d3+1 impacto",
          "desc": "Teste: 1d20 • Dano: 1d3+1 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_burocrata",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Atendimento Protocolar*, *Burocracia Frustrante*, *Morosidade*, *Preencha o Formulário*",
          "desc": "*Atendimento Protocolar*, *Burocracia Frustrante*, *Morosidade*, *Preencha o Formulário*"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_burocrata",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Atendimento Protocolar*, *Burocracia Frustrante*, *Morosidade*, *Preencha o Formulário*",
          "desc": "*Atendimento Protocolar*, *Burocracia Frustrante*, *Morosidade*, *Preencha o Formulário*"
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 11, PV 6 (Machucado 3).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 11, PV 6 (Machucado 3).",
        "anotation": ""
      }
    },
    {
      "id": "fazendeiro_isolado",
      "catalogIndex": 82,
      "name": "Fazendeiro Isolado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 16,
      "max_hp": 16,
      "currentPv": 16,
      "maxPv": 16,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 2,
        "int": 1,
        "pre": 2,
        "con": 2,
        "AGI": 1,
        "FOR": 2,
        "INT": 1,
        "PRE": 2,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Peixeira",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+5",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d8+5 corte",
          "desc": "Teste: 2d20+5 • Dano: 1d8+5 corte"
        },
        {
          "id": "atk_2",
          "name": "Espingarda",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d6",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 1d20+5 • Dano: 4d6 balístico",
          "desc": "Teste: 1d20+5 • Dano: 4d6 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_fazendeiro_isolado",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*De Sol a Sol*, *Histórias de Pescador*, *Resiliência do Campo* • *Atiçar os Cães* (Movimento: próximo ataque +1d8 perfuração + caído Luta DT 15).",
          "desc": "*De Sol a Sol*, *Histórias de Pescador*, *Resiliência do Campo* • *Atiçar os Cães* (Movimento: próximo ataque +1d8 perfuração + caído Luta DT 15)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_fazendeiro_isolado",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*De Sol a Sol*, *Histórias de Pescador*, *Resiliência do Campo* • *Atiçar os Cães* (Movimento: próximo ataque +1d8 perfuração + caído Luta DT 15).",
          "desc": "*De Sol a Sol*, *Histórias de Pescador*, *Resiliência do Campo* • *Atiçar os Cães* (Movimento: próximo ataque +1d8 perfuração + caído Luta DT 15)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 16 (Machucado 8).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 16 (Machucado 8).",
        "anotation": ""
      }
    },
    {
      "id": "investigador",
      "catalogIndex": 83,
      "name": "Investigador",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 68,
      "max_hp": 68,
      "currentPv": 68,
      "maxPv": 68,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 18,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 1,
        "int": 2,
        "pre": 1,
        "con": 2,
        "AGI": 2,
        "FOR": 1,
        "INT": 2,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Soco",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d3+1",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20+10 • Dano: 1d3+1 impacto",
          "desc": "Teste: 1d20+10 • Dano: 1d3+1 impacto"
        },
        {
          "id": "atk_2",
          "name": "Revólver",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+6",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 2d20+10 • Dano: 2d6+6 balístico",
          "desc": "Teste: 2d20+10 • Dano: 2d6+6 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_investigador",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Fonte de Informações* • *Olhar do Investigador* (Movimento: Investigação DT 15 -> +1d6 dano na cena).",
          "desc": "*Fonte de Informações* • *Olhar do Investigador* (Movimento: Investigação DT 15 -> +1d6 dano na cena)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_investigador",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Fonte de Informações* • *Olhar do Investigador* (Movimento: Investigação DT 15 -> +1d6 dano na cena).",
          "desc": "*Fonte de Informações* • *Olhar do Investigador* (Movimento: Investigação DT 15 -> +1d6 dano na cena)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 18, PV 68 (Machucado 34).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 18, PV 68 (Machucado 34).",
        "anotation": ""
      }
    },
    {
      "id": "medico",
      "catalogIndex": 84,
      "name": "Médico",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 14,
      "max_hp": 14,
      "currentPv": 14,
      "maxPv": 14,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 13,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 2,
        "pre": 2,
        "con": 1,
        "AGI": 1,
        "FOR": 1,
        "INT": 2,
        "PRE": 2,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bisturi",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+1",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 18,
          "crit_threat": 18,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d4+1 corte",
          "desc": "Teste: 2d20+5 • Dano: 1d4+1 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_medico",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conhecimento Anatômico* (bisturi deixa atordoado 1 rod + sangrando, Fort DT 15 evita) • *Tratar Ferimentos* (Padrão: cura 2d10+2 PV, 1x/dia/ser).",
          "desc": "*Conhecimento Anatômico* (bisturi deixa atordoado 1 rod + sangrando, Fort DT 15 evita) • *Tratar Ferimentos* (Padrão: cura 2d10+2 PV, 1x/dia/ser)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_medico",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Conhecimento Anatômico* (bisturi deixa atordoado 1 rod + sangrando, Fort DT 15 evita) • *Tratar Ferimentos* (Padrão: cura 2d10+2 PV, 1x/dia/ser).",
          "desc": "*Conhecimento Anatômico* (bisturi deixa atordoado 1 rod + sangrando, Fort DT 15 evita) • *Tratar Ferimentos* (Padrão: cura 2d10+2 PV, 1x/dia/ser)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 13, PV 14 (Machucado 7).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 13, PV 14 (Machucado 7).",
        "anotation": ""
      }
    },
    {
      "id": "religioso",
      "catalogIndex": 85,
      "name": "Religioso",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 32,
      "max_hp": 32,
      "currentPv": 32,
      "maxPv": 32,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 15,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 1,
        "int": 2,
        "pre": 3,
        "con": 1,
        "AGI": 1,
        "FOR": 1,
        "INT": 2,
        "PRE": 3,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d3+1",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20+5 • Dano: 1d3+1 impacto",
          "desc": "Teste: 1d20+5 • Dano: 1d3+1 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_religioso",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Fé Inabalável* (+10 Von vs paranormal), *Potência da Voz*, *Seguidores* (1d4+1 iniciados) • *Voz Guia* (Padrão: +1d20 próximo teste), *Voz Acusadora* (Padrão: curto 3d6 mental + alquebrado, Von DT 15 metade/evita), *Sacrifício Sagrado* (Reação).",
          "desc": "*Fé Inabalável* (+10 Von vs paranormal), *Potência da Voz*, *Seguidores* (1d4+1 iniciados) • *Voz Guia* (Padrão: +1d20 próximo teste), *Voz Acusadora* (Padrão: curto 3d6 mental + alquebrado, Von DT 15 metade/evita), *Sacrifício Sagrado* (Reação)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_religioso",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Fé Inabalável* (+10 Von vs paranormal), *Potência da Voz*, *Seguidores* (1d4+1 iniciados) • *Voz Guia* (Padrão: +1d20 próximo teste), *Voz Acusadora* (Padrão: curto 3d6 mental + alquebrado, Von DT 15 metade/evita), *Sacrifício Sagrado* (Reação).",
          "desc": "*Fé Inabalável* (+10 Von vs paranormal), *Potência da Voz*, *Seguidores* (1d4+1 iniciados) • *Voz Guia* (Padrão: +1d20 próximo teste), *Voz Acusadora* (Padrão: curto 3d6 mental + alquebrado, Von DT 15 metade/evita), *Sacrifício Sagrado* (Reação)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 15, PV 32 (Machucado 16).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 40). Defesa 15, PV 32 (Machucado 16).",
        "anotation": ""
      }
    },
    {
      "id": "serial_killer_predador_sofisticado",
      "catalogIndex": 86,
      "name": "Serial Killer: Predador Sofisticado",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 60",
      "hp": 60,
      "max_hp": 60,
      "currentPv": 60,
      "maxPv": 60,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 21,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 2,
        "pre": 3,
        "con": 1,
        "AGI": 3,
        "FOR": 3,
        "INT": 2,
        "PRE": 3,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Navalha (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+13",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d8+13 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d8+13 corte"
        },
        {
          "id": "atk_2",
          "name": "Machado (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+13",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 2d8+13 corte",
          "desc": "Teste: 3d20+10 • Dano: 2d8+13 corte"
        },
        {
          "id": "atk_3",
          "name": "Pistola Silenciada (x2)",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d12+13",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Curto",
          "description": "Teste: 3d20+10 • Dano: 1d12+13 balístico",
          "desc": "Teste: 3d20+10 • Dano: 1d12+13 balístico"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_serial_killer_predador_sofisticado",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Escondido em Plena Vista*, *Recursos Abundantes*, *Sorriso Sedutor* • *Ataque Furtivo* +3d6; *Guarda-Costas* (Padrão, 1x/cena: chama 1d4+1 capangas).",
          "desc": "*Escondido em Plena Vista*, *Recursos Abundantes*, *Sorriso Sedutor* • *Ataque Furtivo* +3d6; *Guarda-Costas* (Padrão, 1x/cena: chama 1d4+1 capangas)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_serial_killer_predador_sofisticado",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Escondido em Plena Vista*, *Recursos Abundantes*, *Sorriso Sedutor* • *Ataque Furtivo* +3d6; *Guarda-Costas* (Padrão, 1x/cena: chama 1d4+1 capangas).",
          "desc": "*Escondido em Plena Vista*, *Recursos Abundantes*, *Sorriso Sedutor* • *Ataque Furtivo* +3d6; *Guarda-Costas* (Padrão, 1x/cena: chama 1d4+1 capangas)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 60). Defesa 21, PV 60 (Machucado 30).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 60). Defesa 21, PV 60 (Machucado 30).",
        "anotation": ""
      }
    },
    {
      "id": "serial_killer_cacador_de_gente",
      "catalogIndex": 87,
      "name": "Serial Killer: Caçador de Gente",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 80,
      "threat": "VD 80",
      "nex": "VD 80",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 80",
      "hp": 80,
      "max_hp": 80,
      "currentPv": 80,
      "maxPv": 80,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 23,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 3,
        "int": 1,
        "pre": 1,
        "con": 3,
        "AGI": 2,
        "FOR": 3,
        "INT": 1,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+15",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 1d4+15 impacto",
          "desc": "Teste: 3d20+15 • Dano: 1d4+15 impacto"
        },
        {
          "id": "atk_2",
          "name": "Machado (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d8+15",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 3,
          "crit_mult": 3,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 2d8+15 corte",
          "desc": "Teste: 3d20+15 • Dano: 2d8+15 corte"
        },
        {
          "id": "atk_3",
          "name": "Motosserra (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d6+15",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 4,
          "crit_mult": 4,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 3d6+15 corte",
          "desc": "Teste: 3d20+15 • Dano: 3d6+15 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_serial_killer_cacador_de_gente",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Abrutalhado* (RD 10/paranormal machucado), *Área de Caça* (+1d20), *Faro para Humanos* (+2d20 Sobrevivência) • *Ataque Furtivo* +4d6; *Imparável* (Movimento); *Assustar* (Padrão: curto 4d6 mental Von DT 20 metade); *Fatalidade* (Padrão: pancada c/ ferimento debilitante).",
          "desc": "*Abrutalhado* (RD 10/paranormal machucado), *Área de Caça* (+1d20), *Faro para Humanos* (+2d20 Sobrevivência) • *Ataque Furtivo* +4d6; *Imparável* (Movimento); *Assustar* (Padrão: curto 4d6 mental Von DT 20 metade); *Fatalidade* (Padrão: pancada c/ ferimento debilitante)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_serial_killer_cacador_de_gente",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Abrutalhado* (RD 10/paranormal machucado), *Área de Caça* (+1d20), *Faro para Humanos* (+2d20 Sobrevivência) • *Ataque Furtivo* +4d6; *Imparável* (Movimento); *Assustar* (Padrão: curto 4d6 mental Von DT 20 metade); *Fatalidade* (Padrão: pancada c/ ferimento debilitante).",
          "desc": "*Abrutalhado* (RD 10/paranormal machucado), *Área de Caça* (+1d20), *Faro para Humanos* (+2d20 Sobrevivência) • *Ataque Furtivo* +4d6; *Imparável* (Movimento); *Assustar* (Padrão: curto 4d6 mental Von DT 20 metade); *Fatalidade* (Padrão: pancada c/ ferimento debilitante)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 80). Defesa 23, PV 80 (Machucado 40).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 80). Defesa 23, PV 80 (Machucado 40).",
        "anotation": ""
      }
    },
    {
      "id": "serial_killer_artista_da_morte",
      "catalogIndex": 88,
      "name": "Serial Killer: Artista da Morte",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 140,
      "threat": "VD 140",
      "nex": "VD 140",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 140",
      "hp": 150,
      "max_hp": 150,
      "currentPv": 150,
      "maxPv": 150,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 27,
      "movement": "9m",
      "speed": "9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 1,
        "int": 3,
        "pre": 3,
        "con": 1,
        "AGI": 3,
        "FOR": 1,
        "INT": 3,
        "PRE": 3,
        "VIG": 1
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bisturi (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 15,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d4+17",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 4,
          "crit_mult": 4,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+15 • Dano: 1d4+17 corte",
          "desc": "Teste: 3d20+15 • Dano: 1d4+17 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_serial_killer_artista_da_morte",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Matar é uma Arte*, *Cenas Imprevisíveis* (4d8 mental + enjoado Von DT 25) • *Ataque Furtivo* +7d6; *Discurso Artístico* (Padrão: curto 4d8 mental + alquebrado e frustrado, Von DT 25 metade e evita frustrado).",
          "desc": "*Matar é uma Arte*, *Cenas Imprevisíveis* (4d8 mental + enjoado Von DT 25) • *Ataque Furtivo* +7d6; *Discurso Artístico* (Padrão: curto 4d8 mental + alquebrado e frustrado, Von DT 25 metade e evita frustrado)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_serial_killer_artista_da_morte",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Matar é uma Arte*, *Cenas Imprevisíveis* (4d8 mental + enjoado Von DT 25) • *Ataque Furtivo* +7d6; *Discurso Artístico* (Padrão: curto 4d8 mental + alquebrado e frustrado, Von DT 25 metade e evita frustrado).",
          "desc": "*Matar é uma Arte*, *Cenas Imprevisíveis* (4d8 mental + enjoado Von DT 25) • *Ataque Furtivo* +7d6; *Discurso Artístico* (Padrão: curto 4d8 mental + alquebrado e frustrado, Von DT 25 metade e evita frustrado)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 140). Defesa 27, PV 150 (Machucado 75).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 140). Defesa 27, PV 150 (Machucado 75).",
        "anotation": ""
      }
    },
    {
      "id": "ariranha",
      "catalogIndex": 89,
      "name": "Ariranha",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 32,
      "max_hp": 32,
      "currentPv": 32,
      "maxPv": 32,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "12m, Natação 9m",
      "speed": "12m, Natação 9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 1,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 2,
        "FOR": 1,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d4+2",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 2d4+2 corte",
          "desc": "Teste: 2d20+5 • Dano: 2d4+2 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_ariranha",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Evasão*, *Táticas Familiares* (+2 atq/dano por outra ariranha)",
          "desc": "*Evasão*, *Táticas Familiares* (+2 atq/dano por outra ariranha)"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_ariranha",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Evasão*, *Táticas Familiares* (+2 atq/dano por outra ariranha)",
          "desc": "*Evasão*, *Táticas Familiares* (+2 atq/dano por outra ariranha)"
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 32 (Machucado 16).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 32 (Machucado 16).",
        "anotation": ""
      }
    },
    {
      "id": "cavalo",
      "catalogIndex": 90,
      "name": "Cavalo",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 12,
      "max_hp": 12,
      "currentPv": 12,
      "maxPv": 12,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 13,
      "movement": "15m",
      "speed": "15m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 1,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Cascos",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d4+3",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+5 • Dano: 2d4+3 impacto",
          "desc": "Teste: 3d20+5 • Dano: 2d4+3 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_cavalo",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Montaria*",
          "desc": "*Montaria*"
        }
      ],
      "powers": [
        {
          "id": "ab_compact_cavalo",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Montaria*",
          "desc": "*Montaria*"
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 10). Defesa 13, PV 12 (Machucado 6).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 10). Defesa 13, PV 12 (Machucado 6).",
        "anotation": ""
      }
    },
    {
      "id": "gorila",
      "catalogIndex": 91,
      "name": "Gorila",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 40,
      "threat": "VD 40",
      "nex": "VD 40",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 40",
      "hp": 70,
      "max_hp": 70,
      "currentPv": 70,
      "maxPv": 70,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 19,
      "movement": "9m, Escalar 9m",
      "speed": "9m, Escalar 9m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 2,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 3,
        "AGI": 2,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Pancada (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+3",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+10 • Dano: 1d6+3 impacto",
          "desc": "Teste: 2d20+10 • Dano: 1d6+3 impacto"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_gorila",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Morder* (Livre: acertar 2 pancadas -> mordida 2d20+10, 1d6+4 corte).",
          "desc": "*Morder* (Livre: acertar 2 pancadas -> mordida 2d20+10, 1d6+4 corte)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_gorila",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Morder* (Livre: acertar 2 pancadas -> mordida 2d20+10, 1d6+4 corte).",
          "desc": "*Morder* (Livre: acertar 2 pancadas -> mordida 2d20+10, 1d6+4 corte)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 19, PV 70 (Machucado 35).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 40). Defesa 19, PV 70 (Machucado 35).",
        "anotation": ""
      }
    },
    {
      "id": "enxame_de_tocandiras",
      "catalogIndex": 92,
      "name": "Enxame de Tocandiras",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 22,
      "max_hp": 22,
      "currentPv": 22,
      "maxPv": 22,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "6m, Escalar 6m",
      "speed": "6m, Escalar 6m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 0,
        "int": 0,
        "pre": 1,
        "con": 0,
        "AGI": 1,
        "FOR": 0,
        "INT": 0,
        "PRE": 1,
        "VIG": 0
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_special_1",
          "name": "Enxame de Picadas (Automático)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "4d4",
          "damageType": "Perfuração + Dor (Fort DT 20)",
          "damage_type": "Perfuração + Dor (Fort DT 20)",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Enxame de Picadas (Automático): 4d4 Perfuração + Dor (Fort DT 20)",
          "desc": "Enxame de Picadas (Automático): 4d4 Perfuração + Dor (Fort DT 20)"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_enxame_de_tocandiras",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Enxame* (fim do turno 4d4 perfuração auto); *Dor Debilitante* (-1d20 em todos os testes Fort DT 20 evita); *Por Dentro das Roupas* (2d4/turno ao sair até gastar ação movimento).",
          "desc": "*Enxame* (fim do turno 4d4 perfuração auto); *Dor Debilitante* (-1d20 em todos os testes Fort DT 20 evita); *Por Dentro das Roupas* (2d4/turno ao sair até gastar ação movimento)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_enxame_de_tocandiras",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Enxame* (fim do turno 4d4 perfuração auto); *Dor Debilitante* (-1d20 em todos os testes Fort DT 20 evita); *Por Dentro das Roupas* (2d4/turno ao sair até gastar ação movimento).",
          "desc": "*Enxame* (fim do turno 4d4 perfuração auto); *Dor Debilitante* (-1d20 em todos os testes Fort DT 20 evita); *Por Dentro das Roupas* (2d4/turno ao sair até gastar ação movimento)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 22 (Machucado 11).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 16, PV 22 (Machucado 11).",
        "anotation": ""
      }
    },
    {
      "id": "leao",
      "catalogIndex": 93,
      "name": "Leão",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 60",
      "hp": 80,
      "max_hp": 80,
      "currentPv": 80,
      "maxPv": 80,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 18,
      "movement": "15m",
      "speed": "15m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 0,
        "pre": 2,
        "con": 2,
        "AGI": 3,
        "FOR": 3,
        "INT": 0,
        "PRE": 2,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+4",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d6+4 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d6+4 corte"
        },
        {
          "id": "atk_2",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+4",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d8+4 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d8+4 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_leao",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+12); *Bote* (Completa: investida c/ mordida + 2 garras).",
          "desc": "*Agarrão* (Livre: 3d20+12); *Bote* (Completa: investida c/ mordida + 2 garras)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_leao",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+12); *Bote* (Completa: investida c/ mordida + 2 garras).",
          "desc": "*Agarrão* (Livre: 3d20+12); *Bote* (Completa: investida c/ mordida + 2 garras)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 60). Defesa 18, PV 80 (Machucado 40).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 60). Defesa 18, PV 80 (Machucado 40).",
        "anotation": ""
      }
    },
    {
      "id": "lobo",
      "catalogIndex": 94,
      "name": "Lobo",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 18,
      "max_hp": 18,
      "currentPv": 18,
      "maxPv": 18,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 15,
      "movement": "12m",
      "speed": "12m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 3,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+4",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+5 • Dano: 1d6+4 corte",
          "desc": "Teste: 3d20+5 • Dano: 1d6+4 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_lobo",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Táticas de Alcateia* (flanqueando: +1d20 extra [total +2d20] e +1d6 dano) • *Derrubar* (Livre: 3d20+5).",
          "desc": "*Táticas de Alcateia* (flanqueando: +1d20 extra [total +2d20] e +1d6 dano) • *Derrubar* (Livre: 3d20+5)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_lobo",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Táticas de Alcateia* (flanqueando: +1d20 extra [total +2d20] e +1d6 dano) • *Derrubar* (Livre: 3d20+5).",
          "desc": "*Táticas de Alcateia* (flanqueando: +1d20 extra [total +2d20] e +1d6 dano) • *Derrubar* (Livre: 3d20+5)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 15, PV 18 (Machucado 9).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 20). Defesa 15, PV 18 (Machucado 9).",
        "anotation": ""
      }
    },
    {
      "id": "touro",
      "catalogIndex": 95,
      "name": "Touro",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 20,
      "threat": "VD 20",
      "nex": "VD 20",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 20",
      "hp": 38,
      "max_hp": 38,
      "currentPv": 38,
      "maxPv": 38,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 15,
      "movement": "12m",
      "speed": "12m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 3,
        "int": 0,
        "pre": 1,
        "con": 2,
        "AGI": 1,
        "FOR": 3,
        "INT": 0,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Chifres",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "2d6+6",
          "damageType": "Perfuração",
          "damage_type": "Perfuração",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+5 • Dano: 2d6+6 perfuração",
          "desc": "Teste: 3d20+5 • Dano: 2d6+6 perfuração"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_touro",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Atropelamento* (Completa, recarga movimento: linha dobro deslocamento 2d6+6 impacto + caído Ref DT 15 metade/evita).",
          "desc": "*Atropelamento* (Completa, recarga movimento: linha dobro deslocamento 2d6+6 impacto + caído Ref DT 15 metade/evita)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_touro",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Atropelamento* (Completa, recarga movimento: linha dobro deslocamento 2d6+6 impacto + caído Ref DT 15 metade/evita).",
          "desc": "*Atropelamento* (Completa, recarga movimento: linha dobro deslocamento 2d6+6 impacto + caído Ref DT 15 metade/evita)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 20). Defesa 15, PV 38 (Machucado 19).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 20). Defesa 15, PV 38 (Machucado 19).",
        "anotation": ""
      }
    },
    {
      "id": "urso_pardo",
      "catalogIndex": 96,
      "name": "Urso Pardo",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "animal",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 60,
      "threat": "VD 60",
      "nex": "VD 60",
      "element": "Realidade",
      "size": "Grande",
      "sizeMult": 2,
      "tokenSizePx": 120,
      "class": "Ameaça (Animal)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 60",
      "hp": 90,
      "max_hp": 90,
      "currentPv": 90,
      "maxPv": 90,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 19,
      "movement": "12m",
      "speed": "12m",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 3,
        "int": 0,
        "pre": 2,
        "con": 3,
        "AGI": 1,
        "FOR": 3,
        "INT": 0,
        "PRE": 2,
        "VIG": 3
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "10",
          "bonus": 10,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Garras (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+4",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 19,
          "crit_threat": 19,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d6+4 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d6+4 corte"
        },
        {
          "id": "atk_2",
          "name": "Mordida",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 3,
          "bonus": 10,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d8+4",
          "damageType": "Corte",
          "damage_type": "Corte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 3d20+10 • Dano: 1d8+4 corte",
          "desc": "Teste: 3d20+10 • Dano: 1d8+4 corte"
        }
      ],
      "abilities": [
        {
          "id": "ab_compact_urso_pardo",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+12).",
          "desc": "*Agarrão* (Livre: 3d20+12)."
        }
      ],
      "powers": [
        {
          "id": "ab_compact_urso_pardo",
          "name": "⚡ Habilidades & Táticas",
          "cost": "Ficha",
          "description": "*Agarrão* (Livre: 3d20+12).",
          "desc": "*Agarrão* (Livre: 3d20+12)."
        }
      ],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Grande • VD 60). Defesa 19, PV 90 (Machucado 45).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Grande • VD 60). Defesa 19, PV 90 (Machucado 45).",
        "anotation": ""
      }
    },
    {
      "id": "amanda_sousa_antonella_blanchard",
      "catalogIndex": 97,
      "name": "Amanda Sousa / Antonella Blanchard",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 10,
      "threat": "VD 10",
      "nex": "VD 10",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 10",
      "hp": 30,
      "max_hp": 30,
      "currentPv": 30,
      "maxPv": 30,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 16,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 3,
        "str": 1,
        "int": 3,
        "pre": 3,
        "con": 2,
        "AGI": 3,
        "FOR": 1,
        "INT": 3,
        "PRE": 3,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Atualidades",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Diplomacia",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Enganação",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Ocultismo",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Profissão (executiva)",
          "attribute": "INT",
          "attr": "INT",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Tapa",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 1,
          "bonus": 0,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d3+1",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 1d20 • Dano: 1d3+1 impacto",
          "desc": "Teste: 1d20 • Dano: 1d3+1 impacto"
        },
        {
          "id": "atk_2",
          "name": "Pistola",
          "skill": "Pontaria",
          "skillUsed": "Pontaria",
          "type": "Ataque à Distância",
          "testDice": 3,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d12",
          "damageType": "Balístico",
          "damage_type": "Balístico",
          "criticalRange": 18,
          "crit_threat": 18,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Curto",
          "description": "Teste: 3d20+5 • Dano: 1d12 balístico",
          "desc": "Teste: 3d20+5 • Dano: 1d12 balístico"
        }
      ],
      "abilities": [],
      "powers": [],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 16, PV 30 (Machucado 15).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 10). Defesa 16, PV 30 (Machucado 15).",
        "anotation": ""
      }
    },
    {
      "id": "vigia_ensandecido",
      "catalogIndex": 98,
      "name": "Vigia Ensandecido",
      "category": "enemy",
      "is_boss": false,
      "threatGroup": "realidade",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 5,
      "threat": "VD 5",
      "nex": "VD 5",
      "element": "Realidade",
      "size": "Médio",
      "sizeMult": 1,
      "tokenSizePx": 64,
      "class": "Ameaça (Realidade)",
      "className": "Ameaça da Realidade",
      "origin": "Ameaça da Realidade",
      "backgroundName": "Ameaça da Realidade",
      "patent": "VD 5",
      "hp": 11,
      "max_hp": 11,
      "currentPv": 11,
      "maxPv": 11,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 14,
      "movement": "9m (6q)",
      "speed": "9m (6q)",
      "disturbingPresence": null,
      "enigmaOfFear": null,
      "immunitiesText": "",
      "resistancesText": "",
      "vulnerabilitiesText": "",
      "resistances": "",
      "attributes": {
        "dex": 1,
        "str": 2,
        "int": 1,
        "pre": 1,
        "con": 2,
        "AGI": 1,
        "FOR": 2,
        "INT": 1,
        "PRE": 1,
        "VIG": 2
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Bastão",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 2,
          "bonus": 5,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "1d6+2",
          "damageType": "Impacto",
          "damage_type": "Impacto",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 2d20+5 • Dano: 1d6+2 impacto",
          "desc": "Teste: 2d20+5 • Dano: 1d6+2 impacto"
        }
      ],
      "abilities": [],
      "powers": [],
      "image": "assets/thumbnails/ordo_realitas.webp",
      "sheetPictureURL": "assets/thumbnails/ordo_realitas.webp",
      "bioText": "Ameaça da Realidade (Realidade • Médio • VD 5). Defesa 14, PV 11 (Machucado 5).",
      "description": {
        "history": "Ameaça da Realidade (Realidade • Médio • VD 5). Defesa 14, PV 11 (Machucado 5).",
        "anotation": ""
      }
    },
    {
      "id": "o_terminal",
      "catalogIndex": 99,
      "name": "O Terminal",
      "category": "boss",
      "is_boss": true,
      "threatGroup": "criatura",
      "sourceBook": "sobrevivendo_ao_horror",
      "vd": 260,
      "threat": "VD 260",
      "nex": "VD 260",
      "element": "Morte",
      "size": "Colossal",
      "sizeMult": 4,
      "tokenSizePx": 240,
      "class": "Criatura de Morte",
      "className": "Criatura de Morte",
      "origin": "Criatura Paranormal",
      "backgroundName": "Outro Lado (Morte)",
      "patent": "VD 260",
      "hp": 700,
      "max_hp": 700,
      "currentPv": 700,
      "maxPv": 700,
      "san": 0,
      "max_san": 0,
      "currentSan": 0,
      "maxSan": 0,
      "pe": 10,
      "max_pe": 10,
      "currentPe": 10,
      "maxPe": 10,
      "defense": 28,
      "movement": "Imóvel (impresso `15m",
      "speed": "Imóvel (impresso `15m",
      "disturbingPresence": {
        "dt": 30,
        "damage": "8d6",
        "nexImmune": "85%"
      },
      "enigmaOfFear": "Covil protegido por neblina paranormal intransponível; exige realizar o ritual de conexão às histórias das vítimas da Linha Magenta (p. 195) para atravessar a neblina e enfrentá-lo.",
      "immunitiesText": "",
      "resistancesText": "Balístico, impacto e perfuração 10; Morte 20",
      "vulnerabilitiesText": "Energia",
      "resistances": "Balístico, impacto e perfuração 10; Morte 20",
      "attributes": {
        "dex": 0,
        "str": 5,
        "int": 2,
        "pre": 4,
        "con": 5,
        "AGI": 0,
        "FOR": 5,
        "INT": 2,
        "PRE": 4,
        "VIG": 5
      },
      "skills": [
        {
          "name": "Percepção",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "5",
          "bonus": 5,
          "otherBonus": 0
        },
        {
          "name": "Iniciativa",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Fortitude",
          "attribute": "VIG",
          "attr": "VIG",
          "trainingDegree": "15",
          "bonus": 15,
          "otherBonus": 0
        },
        {
          "name": "Reflexos",
          "attribute": "AGI",
          "attr": "AGI",
          "trainingDegree": "0",
          "bonus": 0,
          "otherBonus": 0
        },
        {
          "name": "Vontade",
          "attribute": "PRE",
          "attr": "PRE",
          "trainingDegree": "20",
          "bonus": 20,
          "otherBonus": 0
        }
      ],
      "attacks": [
        {
          "id": "atk_1",
          "name": "Tentáculos (x2)",
          "skill": "Luta",
          "skillUsed": "Luta",
          "type": "Corpo a Corpo",
          "testDice": 5,
          "bonus": 30,
          "skillBonus": 0,
          "attackBonus": 0,
          "damage": "3d6+3d6",
          "damageType": "impacto + 3d6 Morte",
          "damage_type": "impacto + 3d6 Morte",
          "criticalRange": 20,
          "crit_threat": 20,
          "criticalMult": 2,
          "crit_mult": 2,
          "range": "Corpo a corpo",
          "description": "Teste: 5d20+30 • Dano: 3d6 impacto + 3d6 Morte",
          "desc": "Teste: 5d20+30 • Dano: 3d6 impacto + 3d6 Morte"
        }
      ],
      "abilities": [
        {
          "id": "ab_pp_o_terminal",
          "name": "👁️ Presença Perturbadora (DT 30 • 8d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 8d6 de dano mental (NEX 85%+ imune).",
          "desc": "Vontade DT 30 evita metade de 8d6 de dano mental (NEX 85%+ imune)."
        },
        {
          "id": "ab_def_o_terminal",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_o_terminal",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Lamúrio Melancólico* (terminar turno a <=9m exige Von DT 30 ou 1d6 mental + frustrado 1 rod); *Troca Equivalente* (inicia c/ 8 casulos ocupados [20 PV cada; tentáculo Def 18, 25 PV]; transfere 10 pontos de cada dano sofrido p/ um casulo); *Úlcera Raivosa* (fim de rodada em que sofreu >=50 dano cria bolha Def 20 PV 100 que explode em 2 rodadas gerando 2d4 Esqueletos de Lodo); *Corpo Tentacular* (imóvel, falha auto em Reflexos, 3 ações padrão/rodada).",
          "desc": "*Lamúrio Melancólico* (terminar turno a <=9m exige Von DT 30 ou 1d6 mental + frustrado 1 rod); *Troca Equivalente* (inicia c/ 8 casulos ocupados [20 PV cada; tentáculo Def 18, 25 PV]; transfere 10 pontos de cada dano sofrido p/ um casulo); *Úlcera Raivosa* (fim de rodada em que sofreu >=50 dano cria bolha Def 20 PV 100 que explode em 2 rodadas gerando 2d4 Esqueletos de Lodo); *Corpo Tentacular* (imóvel, falha auto em Reflexos, 3 ações padrão/rodada)."
        },
        {
          "id": "ab_enigma_o_terminal",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Covil protegido por neblina paranormal intransponível; exige realizar o ritual de conexão às histórias das vítimas da Linha Magenta (p. 195) para atravessar a neblina e enfrentá-lo.",
          "desc": "Covil protegido por neblina paranormal intransponível; exige realizar o ritual de conexão às histórias das vítimas da Linha Magenta (p. 195) para atravessar a neblina e enfrentá-lo."
        }
      ],
      "powers": [
        {
          "id": "ab_pp_o_terminal",
          "name": "👁️ Presença Perturbadora (DT 30 • 8d6 mental)",
          "cost": "DT 30",
          "description": "Vontade DT 30 evita metade de 8d6 de dano mental (NEX 85%+ imune).",
          "desc": "Vontade DT 30 evita metade de 8d6 de dano mental (NEX 85%+ imune)."
        },
        {
          "id": "ab_def_o_terminal",
          "name": "🛡️ Defesas & Resistências",
          "cost": "Passiva",
          "description": "Resistências (RD): Balístico, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia",
          "desc": "Resistências (RD): Balístico, impacto e perfuração 10; Morte 20 • Vulnerabilidades: Energia"
        },
        {
          "id": "ab_3_o_terminal",
          "name": "⚡ Passivas",
          "cost": "Ação / Passiva",
          "description": "*Lamúrio Melancólico* (terminar turno a <=9m exige Von DT 30 ou 1d6 mental + frustrado 1 rod); *Troca Equivalente* (inicia c/ 8 casulos ocupados [20 PV cada; tentáculo Def 18, 25 PV]; transfere 10 pontos de cada dano sofrido p/ um casulo); *Úlcera Raivosa* (fim de rodada em que sofreu >=50 dano cria bolha Def 20 PV 100 que explode em 2 rodadas gerando 2d4 Esqueletos de Lodo); *Corpo Tentacular* (imóvel, falha auto em Reflexos, 3 ações padrão/rodada).",
          "desc": "*Lamúrio Melancólico* (terminar turno a <=9m exige Von DT 30 ou 1d6 mental + frustrado 1 rod); *Troca Equivalente* (inicia c/ 8 casulos ocupados [20 PV cada; tentáculo Def 18, 25 PV]; transfere 10 pontos de cada dano sofrido p/ um casulo); *Úlcera Raivosa* (fim de rodada em que sofreu >=50 dano cria bolha Def 20 PV 100 que explode em 2 rodadas gerando 2d4 Esqueletos de Lodo); *Corpo Tentacular* (imóvel, falha auto em Reflexos, 3 ações padrão/rodada)."
        },
        {
          "id": "ab_enigma_o_terminal",
          "name": "🔒 Enigma de Medo",
          "cost": "Enigma",
          "description": "Covil protegido por neblina paranormal intransponível; exige realizar o ritual de conexão às histórias das vítimas da Linha Magenta (p. 195) para atravessar a neblina e enfrentá-lo.",
          "desc": "Covil protegido por neblina paranormal intransponível; exige realizar o ritual de conexão às histórias das vítimas da Linha Magenta (p. 195) para atravessar a neblina e enfrentá-lo."
        }
      ],
      "image": "assets/thumbnails/elemento_morte.webp",
      "sheetPictureURL": "assets/thumbnails/elemento_morte.webp",
      "bioText": "Criatura Paranormal (Morte • Colossal • VD 260). Defesa 28, PV 700 (Machucado 350). RD: Balístico, impacto e perfuração 10; Morte 20. Possui Enigma de Medo.",
      "description": {
        "history": "Criatura Paranormal (Morte • Colossal • VD 260). Defesa 28, PV 700 (Machucado 350). RD: Balístico, impacto e perfuração 10; Morte 20. Possui Enigma de Medo.",
        "anotation": "Covil protegido por neblina paranormal intransponível; exige realizar o ritual de conexão às histórias das vítimas da Linha Magenta (p. 195) para atravessar a neblina e enfrentá-lo."
      }
    }
  ]
};

  if (typeof module === 'object' && module.exports) {
    module.exports = OFFICIAL_THREATS_CATALOG;
  }
  if (root) {
    root.OFFICIAL_THREATS_CATALOG = OFFICIAL_THREATS_CATALOG;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
