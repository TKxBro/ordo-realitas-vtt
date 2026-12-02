/**
 * ============================================================================
 * BESTIARY ENGINE — MOTOR CANÔNICO DE AMEAÇAS, RELÍQUIAS & ENIGMA DE MEDO
 * Ordo Realitas VTT (Ordem Paranormal v1.3 & Sobrevivendo ao Horror v1.3)
 *
 * - Hidrata todas as 99 fichas canônicas (67 Livro Básico + 32 SaH)
 * - Isolamento estrito de sistema: campanhas Ordem 1.3 exibem apenas as 67
 *   ameaças do Livro Básico; campanhas Sobrevivendo ao Horror liberam as 32
 *   ameaças exclusivas do suplemento (+ filtro rápido SaH / Realidade / Relíquias)
 * - Sistema Universal de Enigma de Medo:
 *   • Presets mecânicos exatos para todas as 23 criaturas canônicas com Enigma
 *   • Opção de criar/editar Enigma de Medo customizado em QUALQUER monstro
 *   • Botão de 1 clique "Resolver Enigma de Medo" que desativa automaticamente
 *     os buffs do monstro (Imunidade a Dano, Defesa, RD, Bônus/Dados de
 *     Resistência, Ataque, Voo e Habilidades seladas) de forma 100% reversível
 * - Compatível com Browser (tabletop.html + tabletop-cris.html) e Bun/Node
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.BestiaryEngine = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  const SAH_CAMPAIGN_IDS = new Set(['quarentena', 'ord-109', 'sobrevivendo', 'panacea']);
  const SAVE_SKILL_NAMES = new Set(['fortitude', 'reflexos', 'vontade']);

  // --------------------------------------------------------------------------
  // PRESETS MECÂNICOS CANÔNICOS DAS 23 AMEAÇAS COM ENIGMA DE MEDO (+ KIAN)
  // --------------------------------------------------------------------------
  const CANONICAL_ENIGMA_PRESETS = {
    o_diabo: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      bonusSaveMod: 10,
      buffSummary: 'Imunidade a Dano • +10 em Resistências (Fort/Refl/Von caem para +25)'
    },
    o_deus_da_morte: {
      mode: 'canonical',
      sealedKeywords: ['Regeneração', '50 PV', 'Renascer'],
      buffSummary: 'Regeneração (50 PV/turno) • Renascer em corpo próximo a 0 PV'
    },
    a_magistrada: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      sealedKeywords: ['Onipresença'],
      buffSummary: 'Imunidade a Dano • Habilidade Onipresença'
    },
    o_anfitriao: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      buffSummary: 'Imunidade a Dano'
    },
    degolificada: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      buffSummary: 'Imunidade a Dano'
    },
    aniquilacao: {
      mode: 'canonical',
      bonusRdText: 'Dano 50',
      sealedKeywords: ['Tempestade de Espinhos'],
      buffSummary: 'RD Dano 50 • Habilidade Tempestade de Espinhos'
    },
    ceifador_espiral: {
      mode: 'canonical',
      bonusRdText: 'Dano 50',
      sealedKeywords: ['Terras Desoladas'],
      buffSummary: 'RD Dano 50 • Efeito Terras Desoladas'
    },
    nidere: {
      mode: 'canonical',
      bonusDefense: 10,
      bonusSaveDice: 2,
      sealedKeywords: ['Regeneração Acelerada', 'Senso de Direção'],
      buffSummary: '+10 Defesa • +2d20 em Resistências • Regeneração Acelerada & Senso de Direção'
    },
    anjo: {
      mode: 'canonical',
      bonusRdText: 'Dano 50',
      solvedMovement: '9m (6q)',
      sealedKeywords: ['Julgamento', 'Voo'],
      buffSummary: 'RD Dano 50 • Deslocamento de Voo • Habilidade Julgamento'
    },
    aracnasita: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      buffSummary: 'Imunidade a Dano (exceto fogo)'
    },
    escutado: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      buffSummary: 'Imunidade a Dano (vulnerável após Spiralem Melodiam)'
    },
    espreitador: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      buffSummary: 'Imunidade a Dano enquanto oculto nas frestas'
    },
    o_estrangeiro: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      sealedKeywords: ['Incubar'],
      buffSummary: 'Imunidade a Dano • Habilidade Incubar'
    },
    parasita_de_culpa: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      buffSummary: 'Imunidade a Dano (exceto pelo hospedeiro no sonho)'
    },
    anomalia: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      grantsConditionImmunity: true,
      buffSummary: 'Imunidade a Dano e a todas as Condições'
    },
    ciborgue: {
      mode: 'canonical',
      bonusDefense: 15,
      solvedMovement: '0m (Imóvel)',
      sealedKeywords: ['Estado'],
      buffSummary: '+15 Defesa (cai para 10) • Deslocamento Ativo (0m) • 4 Estados'
    },
    telopsia: {
      mode: 'canonical',
      sealedKeywords: ['Retorno', 'Fita', 'VHS'],
      buffSummary: 'Imortalidade / Retorno pela Fita VHS Amaldiçoada'
    },
    viajante: {
      mode: 'canonical',
      sealedKeywords: ['Invisibilidade'],
      buffSummary: 'Invisibilidade Permanente'
    },
    mulher_afogada: {
      mode: 'canonical',
      sealedKeywords: ['Líquido', 'Fuga', 'Tubula'],
      buffSummary: 'Dispersão e Fuga pelas Tubulações de Água'
    },
    espectro_inesquecido: {
      mode: 'canonical',
      bonusRdText: 'Balístico, corte, impacto, perfuração',
      buffSummary: 'RD Física 15 da Manifestação'
    },
    melancolia: {
      mode: 'canonical',
      grantsDamageImmunity: true,
      solvedVulnerability: 'Todos os danos não-paranormais',
      sealedKeywords: ['Invisibilidade', 'Incorpór'],
      buffSummary: 'Imunidade a Dano • Invisibilidade & Incorporeidade'
    },
    memento_mori: {
      mode: 'canonical',
      sealedKeywords: ['Ampulheta'],
      buffSummary: 'Perseguição Implacável da Ampulheta da Morte'
    },
    o_terminal: {
      mode: 'canonical',
      sealedKeywords: ['Neblina'],
      buffSummary: 'Neblina Paranormal Intransponível do Covil'
    },
    kian: {
      mode: 'canonical',
      defaultDescription: 'Realizar o Rito da Desconjuração Inversa / Acorrentar Kian através da intervenção de um Marcado.',
      grantsDamageImmunity: true,
      bonusDefense: 10,
      buffSummary: 'Imunidade a Dano • +10 Defesa Suprema'
    }
  };

  function getCatalog() {
    if (root && root.OFFICIAL_THREATS_CATALOG) return root.OFFICIAL_THREATS_CATALOG;
    if (typeof require === 'function') {
      try { return require('./official-threats-catalog.js'); } catch (_) {}
    }
    return { version: '1.3.0', counts: { total: 0 }, threats: [] };
  }

  function deepClone(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isThreatEntity(char) {
    if (!char || typeof char !== 'object') return false;
    if (char.category === 'player' || char.category === 'prop') return false;
    return Boolean(
      char.category === 'enemy' ||
      char.category === 'boss' ||
      char.is_boss ||
      char.threatGroup ||
      char.origin === 'Criatura Paranormal' ||
      char.origin === 'Ameaça da Realidade' ||
      char.origin === 'Animal'
    );
  }

  // --------------------------------------------------------------------------
  // SISTEMA DE ENIGMA DE MEDO & DESATIVAÇÃO DE BUFFS
  // --------------------------------------------------------------------------
  function captureOriginalSnapshot(char) {
    if (!char || typeof char !== 'object') return;
    if (char._enigmaOriginalSnapshot) return;

    const skillsSnap = {};
    (char.skills || []).forEach(sk => {
      if (sk && sk.name) {
        skillsSnap[sk.name.toLowerCase()] = {
          bonus: parseInt(sk.bonus ?? sk.trainingDegree, 10) || 0,
          trainingDegree: String(sk.trainingDegree ?? sk.bonus ?? '0'),
          otherBonus: parseInt(sk.otherBonus, 10) || 0
        };
      }
    });

    const attacksSnap = (char.attacks || []).map(atk => ({
      id: atk.id || atk.name,
      bonus: parseInt(atk.bonus, 10) || 0,
      attackBonus: parseInt(atk.attackBonus ?? 0, 10) || 0
    }));

    // Limpa flags temporárias antes do snapshot base
    const baseAbilities = deepClone((char.abilities || char.powers || []).filter(ab => !ab._injectedEnigmaEntry));
    baseAbilities.forEach(ab => { delete ab.disabledByEnigma; });

    char._enigmaOriginalSnapshot = {
      defense: Number(char.defense) || 10,
      immunitiesText: String(char.immunitiesText || ''),
      resistancesText: String(char.resistancesText || char.resistances || ''),
      vulnerabilitiesText: String(char.vulnerabilitiesText || ''),
      movement: char.movement !== undefined ? char.movement : '9m (6q)',
      speed: char.speed !== undefined ? char.speed : '9 m / 6 q',
      skills: skillsSnap,
      attacks: attacksSnap,
      abilities: baseAbilities
    };
  }

  function stripDamageImmunityText(immText, stripConditions = false) {
    if (!immText) return '';
    const parts = String(immText)
      .split(/[,;]/)
      .map(s => s.trim())
      .filter(Boolean);

    const kept = [];
    for (let p of parts) {
      const lower = p.toLowerCase();
      if (stripConditions && (lower === 'condições' || lower.includes('todas as condições') || lower.includes('dano e todas as condições'))) {
        continue;
      }
      // Remove "dano" genérico ou "dano (exceto ...)", preservando "dano e efeitos de Sangue/Morte/Energia/Conhecimento"
      if (
        lower === 'dano' ||
        lower.startsWith('dano (exceto') ||
        lower === 'imune a dano' ||
        lower === 'dano e todas as condições'
      ) {
        continue;
      }
      kept.push(p);
    }
    return kept.join(', ');
  }

  function stripBonusRdText(rdText, bonusRd) {
    if (!rdText) return '';
    if (!bonusRd) return rdText;
    const targetLower = bonusRd.trim().toLowerCase();
    if (rdText.trim().toLowerCase() === targetLower) return '';

    const clauses = String(rdText)
      .split(';')
      .map(s => s.trim())
      .filter(Boolean)
      .filter(clause => !clause.toLowerCase().includes(targetLower));
    return clauses.join('; ');
  }

  function buildDefenseAbilityDescription(immText, rdText, vulnText, solvedNote) {
    const segs = [];
    if (immText) segs.push(`Imunidades: ${immText}`);
    if (rdText) segs.push(`Resistências (RD): ${rdText}`);
    if (vulnText) segs.push(`Vulnerabilidades: ${vulnText}`);
    if (segs.length === 0) segs.push('Sem imunidades ou reduções de dano ativas.');
    if (solvedNote) segs.push(solvedNote);
    return segs.join(' • ');
  }

  function ensureEnigmaConfig(char) {
    if (!char || !isThreatEntity(char)) return null;
    captureOriginalSnapshot(char);

    const preset = CANONICAL_ENIGMA_PRESETS[char.id] || (char.id === 'sukkal' ? CANONICAL_ENIGMA_PRESETS.sukkalgir : null);
    if (!char.enigmaOfFear && preset && preset.defaultDescription) {
      char.enigmaOfFear = preset.defaultDescription;
    }

    if (!char.enigmaConfig) {
      if (char.enigmaOfFear || preset) {
        const p = preset || {};
        char.enigmaConfig = {
          enabled: true,
          mode: p.mode || 'canonical',
          description: char.enigmaOfFear || p.defaultDescription || '',
          grantsDamageImmunity: Boolean(p.grantsDamageImmunity),
          grantsConditionImmunity: Boolean(p.grantsConditionImmunity),
          bonusDefense: Number(p.bonusDefense) || 0,
          bonusRdText: p.bonusRdText || '',
          bonusSaveMod: Number(p.bonusSaveMod) || 0,
          bonusSaveDice: Number(p.bonusSaveDice) || 0,
          bonusAttackMod: Number(p.bonusAttackMod) || 0,
          solvedMovement: p.solvedMovement || '',
          solvedVulnerability: p.solvedVulnerability || '',
          sealedKeywords: Array.isArray(p.sealedKeywords) ? p.sealedKeywords.slice() : [],
          sealedAbilityIds: [],
          buffSummary: p.buffSummary || ''
        };
      } else {
        char.enigmaConfig = {
          enabled: false,
          mode: 'custom',
          description: '',
          grantsDamageImmunity: false,
          grantsConditionImmunity: false,
          bonusDefense: 0,
          bonusRdText: '',
          bonusSaveMod: 0,
          bonusSaveDice: 0,
          bonusAttackMod: 0,
          solvedMovement: '',
          solvedVulnerability: '',
          sealedKeywords: [],
          sealedAbilityIds: [],
          buffSummary: ''
        };
      }
    }

    if (typeof char.enigmaSolved !== 'boolean') {
      char.enigmaSolved = false;
    }
    return char.enigmaConfig;
  }

  function hasActiveEnigmaConfig(char) {
    if (!char || !isThreatEntity(char)) return false;
    const cfg = ensureEnigmaConfig(char);
    return Boolean((cfg && cfg.enabled && (cfg.description || char.enigmaOfFear)) || char.enigmaOfFear);
  }

  function getEnigmaBuffPills(char) {
    if (!char || !isThreatEntity(char)) return [];
    const cfg = ensureEnigmaConfig(char);
    if (!cfg || !cfg.enabled) return [];

    const pills = [];
    if (cfg.grantsDamageImmunity) pills.push('🛡️ Imunidade a Dano');
    if (cfg.grantsConditionImmunity) pills.push('🛡️ Imunidade a Condições');
    if (cfg.bonusDefense > 0) pills.push(`🛡️ +${cfg.bonusDefense} Defesa`);
    if (cfg.bonusRdText) pills.push(`🧱 RD: ${cfg.bonusRdText}`);
    if (cfg.bonusSaveMod > 0) pills.push(`🎲 +${cfg.bonusSaveMod} em Resistências`);
    if (cfg.bonusSaveDice > 0) pills.push(`🎲 +${cfg.bonusSaveDice}d20 em Resistências`);
    if (cfg.bonusAttackMod > 0) pills.push(`⚔️ +${cfg.bonusAttackMod} em Ataques`);
    if (cfg.solvedMovement) pills.push(`🦶 Deslocamento Especial`);
    if (cfg.solvedVulnerability) pills.push(`🩸 Evita Vulnerabilidade (${cfg.solvedVulnerability})`);

    const sealedNames = [];
    if (Array.isArray(cfg.sealedKeywords) && cfg.sealedKeywords.length > 0) {
      sealedNames.push(...cfg.sealedKeywords);
    }
    if (Array.isArray(cfg.sealedAbilityIds) && cfg.sealedAbilityIds.length > 0) {
      const abList = char._enigmaOriginalSnapshot?.abilities || char.abilities || [];
      cfg.sealedAbilityIds.forEach(aid => {
        const found = abList.find(a => (a.id || a.name) === aid);
        if (found && !sealedNames.includes(found.name)) sealedNames.push(found.name);
      });
    }
    if (sealedNames.length > 0) {
      pills.push(`⚡ Selos: ${sealedNames.join(', ')}`);
    }

    if (pills.length === 0 && cfg.buffSummary) {
      pills.push(cfg.buffSummary);
    }
    return pills;
  }

  /**
   * Aplica deterministicamente o estado do Enigma de Medo (Ativo = Buffs ON | Resolvido = Buffs OFF).
   */
  function applyEnigmaState(char) {
    if (!char || !isThreatEntity(char)) return char;
    const cfg = ensureEnigmaConfig(char);
    const snap = char._enigmaOriginalSnapshot;
    if (!snap) return char;

    // 1. Restaura baseline limpa antes de projetar estado atual
    let nextDef = snap.defense;
    let nextImm = snap.immunitiesText;
    let nextRd = snap.resistancesText;
    let nextVuln = snap.vulnerabilitiesText;
    let nextMove = snap.movement;
    let nextSpeed = snap.speed;

    const restoredAbilities = deepClone(snap.abilities);

    if (!cfg || !cfg.enabled) {
      char.enigmaOfFear = null;
      char.enigmaSolved = false;
      char.defense = nextDef;
      char.immunitiesText = nextImm;
      char.resistancesText = nextRd;
      char.resistances = nextRd;
      char.vulnerabilitiesText = nextVuln;
      char.movement = nextMove;
      char.speed = nextSpeed;
      (char.skills || []).forEach(sk => {
        const sBase = snap.skills[(sk.name || '').toLowerCase()];
        if (sBase) {
          sk.bonus = sBase.bonus;
          sk.trainingDegree = sBase.trainingDegree;
          sk.otherBonus = sBase.otherBonus;
        }
        delete sk.enigmaDicePenalty;
      });
      (char.attacks || []).forEach((atk, i) => {
        const aBase = snap.attacks[i];
        if (aBase) {
          atk.bonus = aBase.bonus;
          atk.attackBonus = aBase.attackBonus;
        }
      });
      char.abilities = restoredAbilities.filter(ab => !String(ab.id || '').startsWith('ab_enigma_'));
      char.powers = char.abilities;
      return char;
    }

    char.enigmaOfFear = cfg.description || char.enigmaOfFear || 'Enigma de Medo configurado pelo Mestre.';
    const isSolved = Boolean(char.enigmaSolved);
    const isCustom = (cfg.mode === 'custom');

    if (!isCustom) {
      // MODO CANÔNICO: a ficha impressa do livro já inclui os buffs ativos; resolver o Enigma os desativa/subtrai
      if (isSolved) {
        nextDef = Math.max(0, nextDef - (Number(cfg.bonusDefense) || 0));
        if (cfg.grantsDamageImmunity || cfg.grantsConditionImmunity) {
          nextImm = stripDamageImmunityText(nextImm, Boolean(cfg.grantsConditionImmunity));
        }
        if (cfg.bonusRdText) {
          nextRd = stripBonusRdText(nextRd, cfg.bonusRdText);
        }
        if (cfg.solvedVulnerability) {
          nextVuln = nextVuln ? `${nextVuln}; ${cfg.solvedVulnerability}` : cfg.solvedVulnerability;
        }
        if (cfg.solvedMovement) {
          nextMove = cfg.solvedMovement;
          nextSpeed = cfg.solvedMovement;
        }
      }
    } else {
      // MODO CUSTOMIZADO (adicionado pelo Mestre em qualquer monstro):
      // Enquanto Enigma ATIVO (!isSolved), adiciona os buffs configurados; quando RESOLVIDO (isSolved), desativa-os!
      if (!isSolved) {
        nextDef = nextDef + (Number(cfg.bonusDefense) || 0);
        if (cfg.grantsDamageImmunity && !/\bdano\b/i.test(nextImm)) {
          nextImm = nextImm ? `Dano, ${nextImm}` : 'Dano';
        }
        if (cfg.grantsConditionImmunity && !/condi[çc][õo]es/i.test(nextImm)) {
          nextImm = nextImm ? `${nextImm}, todas as condições` : 'Todas as condições';
        }
        if (cfg.bonusRdText) {
          nextRd = nextRd ? `${cfg.bonusRdText}; ${nextRd}` : cfg.bonusRdText;
        }
      } else {
        // Caso o monstro já tivesse imunidade/RD nativa que o Mestre marcou para cair no Enigma:
        if (cfg.grantsDamageImmunity || cfg.grantsConditionImmunity) {
          nextImm = stripDamageImmunityText(nextImm, Boolean(cfg.grantsConditionImmunity));
        }
        if (cfg.bonusRdText) {
          nextRd = stripBonusRdText(nextRd, cfg.bonusRdText);
        }
        if (cfg.solvedVulnerability) {
          nextVuln = nextVuln ? `${nextVuln}; ${cfg.solvedVulnerability}` : cfg.solvedVulnerability;
        }
        if (cfg.solvedMovement) {
          nextMove = cfg.solvedMovement;
          nextSpeed = cfg.solvedMovement;
        }
      }
    }

    char.defense = nextDef;
    char.immunitiesText = nextImm;
    char.resistancesText = nextRd;
    char.resistances = nextRd;
    char.vulnerabilitiesText = nextVuln;
    char.movement = nextMove;
    char.speed = nextSpeed;

    // Perícias (Resistências Fortitude / Reflexos / Vontade)
    (char.skills || []).forEach(sk => {
      const key = (sk.name || '').toLowerCase();
      const sBase = snap.skills[key];
      const baseBonus = sBase ? sBase.bonus : (parseInt(sk.bonus ?? sk.trainingDegree, 10) || 0);
      const baseOther = sBase ? sBase.otherBonus : (parseInt(sk.otherBonus, 10) || 0);
      delete sk.enigmaDicePenalty;

      if (SAVE_SKILL_NAMES.has(key)) {
        if (!isCustom) {
          if (isSolved) {
            const reduced = Math.max(0, baseBonus - (Number(cfg.bonusSaveMod) || 0));
            sk.bonus = reduced;
            sk.trainingDegree = String(reduced);
            if (cfg.bonusSaveDice > 0) {
              sk.enigmaDicePenalty = -Math.abs(Number(cfg.bonusSaveDice));
            }
          } else {
            sk.bonus = baseBonus;
            sk.trainingDegree = String(baseBonus);
          }
        } else {
          if (!isSolved) {
            const boosted = baseBonus + (Number(cfg.bonusSaveMod) || 0);
            sk.bonus = boosted;
            sk.trainingDegree = String(boosted);
            if (cfg.bonusSaveDice > 0) {
              sk.enigmaDicePenalty = Math.abs(Number(cfg.bonusSaveDice));
            }
          } else {
            sk.bonus = baseBonus;
            sk.trainingDegree = String(baseBonus);
          }
        }
      } else {
        sk.bonus = baseBonus;
        sk.trainingDegree = String(baseBonus);
      }
      sk.otherBonus = baseOther;
    });

    // Ataques (bônus de ataque do Enigma)
    (char.attacks || []).forEach((atk, i) => {
      const aBase = snap.attacks[i];
      const baseBonus = aBase ? aBase.bonus : (parseInt(atk.bonus, 10) || 0);
      if (!isCustom) {
        atk.bonus = isSolved ? Math.max(0, baseBonus - (Number(cfg.bonusAttackMod) || 0)) : baseBonus;
      } else {
        atk.bonus = !isSolved ? (baseBonus + (Number(cfg.bonusAttackMod) || 0)) : baseBonus;
      }
    });

    // Habilidades & Card de Defesas / Enigma
    const sealedKeys = (cfg.sealedKeywords || []).map(k => String(k).toLowerCase()).filter(Boolean);
    const sealedIds = new Set(cfg.sealedAbilityIds || []);

    let hasDefCard = false;
    let hasEnigmaCard = false;

    restoredAbilities.forEach(ab => {
      const abId = String(ab.id || '');
      const abName = String(ab.name || '');
      const abDesc = String(ab.description || ab.desc || '');

      if (abId.startsWith('ab_def_') || abName.includes('Defesas & Resistências')) {
        hasDefCard = true;
        const note = isSolved ? '[🔓 Buffs do Enigma Desativados]' : '';
        const newDesc = buildDefenseAbilityDescription(nextImm, nextRd, nextVuln, note);
        ab.description = newDesc;
        ab.desc = newDesc;
        ab.cost = isSolved ? '🔓 Vulnerável' : 'Passiva';
        return;
      }

      if (abId.startsWith('ab_enigma_') || abName.includes('Enigma de Medo')) {
        hasEnigmaCard = true;
        ab.name = isSolved ? '🔓 Enigma de Medo [RESOLVIDO — BUFFS DESATIVADOS]' : '🔒 Enigma de Medo [ATIVO]';
        ab.cost = isSolved ? 'Resolvido' : 'Enigma';
        ab.description = char.enigmaOfFear;
        ab.desc = char.enigmaOfFear;
        return;
      }

      // Verifica se esta habilidade é selada/desativada quando o Enigma é resolvido
      if (isSolved) {
        const idMatch = sealedIds.has(abId || abName);
        const kwMatch = sealedKeys.some(kw => abName.toLowerCase().includes(kw) || abDesc.toLowerCase().includes(kw));
        if (idMatch || kwMatch) {
          ab.disabledByEnigma = true;
          if (!ab.name.startsWith('🚫 ')) {
            ab.name = `🚫 ${abName}`;
          }
          ab.cost = 'Desativada (Enigma)';
          const suffix = `\n\n[🔓 DESATIVADO PELO ENIGMA DE MEDO RESOLVIDO]`;
          if (!abDesc.includes('DESATIVADO PELO ENIGMA')) {
            ab.description = abDesc + suffix;
            ab.desc = ab.description;
          }
        }
      }
    });

    if (!hasDefCard && (nextImm || nextRd || nextVuln)) {
      restoredAbilities.unshift({
        id: `ab_def_${char.id}`,
        name: '🛡️ Defesas & Resistências',
        cost: isSolved ? '🔓 Vulnerável' : 'Passiva',
        description: buildDefenseAbilityDescription(nextImm, nextRd, nextVuln, isSolved ? '[🔓 Buffs do Enigma Desativados]' : ''),
        desc: buildDefenseAbilityDescription(nextImm, nextRd, nextVuln, isSolved ? '[🔓 Buffs do Enigma Desativados]' : '')
      });
    }

    if (!hasEnigmaCard) {
      restoredAbilities.push({
        id: `ab_enigma_${char.id}`,
        _injectedEnigmaEntry: true,
        name: isSolved ? '🔓 Enigma de Medo [RESOLVIDO — BUFFS DESATIVADOS]' : '🔒 Enigma de Medo [ATIVO]',
        cost: isSolved ? 'Resolvido' : 'Enigma',
        description: char.enigmaOfFear,
        desc: char.enigmaOfFear
      });
    }

    char.abilities = restoredAbilities;
    char.powers = restoredAbilities;
    return char;
  }

  function setEnigmaSolved(char, solved) {
    if (!char || !isThreatEntity(char)) return char;
    const cfg = ensureEnigmaConfig(char);
    if (!cfg || !cfg.enabled) return char;
    char.enigmaSolved = Boolean(solved);
    return applyEnigmaState(char);
  }

  function toggleEnigmaSolved(char) {
    if (!char || !isThreatEntity(char)) return char;
    const cfg = ensureEnigmaConfig(char);
    if (!cfg || !cfg.enabled) return char;
    return setEnigmaSolved(char, !char.enigmaSolved);
  }

  function saveCustomEnigmaConfig(char, newConfig) {
    if (!char || !isThreatEntity(char)) return char;
    captureOriginalSnapshot(char);
    const existing = ensureEnigmaConfig(char);
    const wasCanonical = existing && existing.mode === 'canonical' && Boolean(CANONICAL_ENIGMA_PRESETS[char.id]);

    char.enigmaConfig = {
      enabled: newConfig.enabled !== false,
      mode: newConfig.mode || (wasCanonical ? 'canonical' : 'custom'),
      description: String(newConfig.description || '').trim() || 'Enigma de Medo configurado pelo Mestre.',
      grantsDamageImmunity: Boolean(newConfig.grantsDamageImmunity),
      grantsConditionImmunity: Boolean(newConfig.grantsConditionImmunity),
      bonusDefense: Math.max(0, parseInt(newConfig.bonusDefense, 10) || 0),
      bonusRdText: String(newConfig.bonusRdText || '').trim(),
      bonusSaveMod: Math.max(0, parseInt(newConfig.bonusSaveMod, 10) || 0),
      bonusSaveDice: Math.max(0, parseInt(newConfig.bonusSaveDice, 10) || 0),
      bonusAttackMod: Math.max(0, parseInt(newConfig.bonusAttackMod, 10) || 0),
      solvedMovement: String(newConfig.solvedMovement || '').trim(),
      solvedVulnerability: String(newConfig.solvedVulnerability || '').trim(),
      sealedKeywords: Array.isArray(newConfig.sealedKeywords) ? newConfig.sealedKeywords : [],
      sealedAbilityIds: Array.isArray(newConfig.sealedAbilityIds) ? newConfig.sealedAbilityIds : [],
      buffSummary: String(newConfig.buffSummary || '').trim()
    };

    if (typeof newConfig.enigmaSolved === 'boolean') {
      char.enigmaSolved = newConfig.enigmaSolved;
    }
    return applyEnigmaState(char);
  }

  function removeEnigmaConfig(char) {
    if (!char || !isThreatEntity(char)) return char;
    captureOriginalSnapshot(char);
    char.enigmaConfig = { enabled: false, mode: 'custom', description: '' };
    char.enigmaSolved = false;
    char.enigmaOfFear = null;
    return applyEnigmaState(char);
  }

  // --------------------------------------------------------------------------
  // WIDGET & MODAL VISUAL STITCH DE ENIGMA DE MEDO (MESA + CENTRAL C.R.I.S)
  // --------------------------------------------------------------------------
  function renderEnigmaWidget(char, containerEl, options = {}) {
    if (!containerEl) return;
    if (!char || !isThreatEntity(char)) {
      containerEl.style.display = 'none';
      containerEl.innerHTML = '';
      return;
    }

    const isGM = options.isGM !== false;
    const hasEnigma = hasActiveEnigmaConfig(char);
    const isSolved = Boolean(char.enigmaSolved);

    // Jogadores só veem o banner se o monstro tiver um Enigma configurado
    if (!hasEnigma && !isGM) {
      containerEl.style.display = 'none';
      containerEl.innerHTML = '';
      return;
    }

    containerEl.style.display = 'block';

    if (!hasEnigma) {
      containerEl.innerHTML = `
        <div class="enigma-dossier-box is-empty">
          <div class="enigma-empty-row">
            <span class="enigma-empty-lbl">🔒 Sem Enigma de Medo configurado nesta ameaça</span>
            <button type="button" class="btn-enigma-cfg-open">+ Configurar Enigma de Medo</button>
          </div>
        </div>
      `;
      containerEl.querySelector('.btn-enigma-cfg-open')?.addEventListener('click', () => {
        openEnigmaConfigModal(char, options.onUpdate);
      });
      return;
    }

    const pills = getEnigmaBuffPills(char);
    const pillsHtml = pills.length > 0
      ? `<div class="enigma-buff-pills-row">
          <span class="enigma-buff-lbl">${isSolved ? 'Buffs Desativados:' : 'Buffs Ativos do Enigma:'}</span>
          ${pills.map(p => `<span class="enigma-buff-pill ${isSolved ? 'is-off' : 'is-on'}">${escapeHtml(p)}</span>`).join('')}
        </div>`
      : '';

    const descHtml = isGM || isSolved
      ? `<div class="enigma-desc-text">${escapeHtml(char.enigmaOfFear || '')}</div>`
      : `<div class="enigma-desc-text is-redacted">Vínculo paranormal oculto. Investigar pistas em campo para descobrir como quebrar este Enigma de Medo.</div>`;

    const gmControlsHtml = isGM
      ? `<div class="enigma-actions-row">
          <button type="button" class="btn-enigma-toggle-solve ${isSolved ? 'is-solved' : 'is-active'}">
            ${isSolved ? '🔒 Reativar Enigma (Restaurar Buffs)' : '🔓 Marcar Enigma Resolvido (Desativar Buffs)'}
          </button>
          <button type="button" class="btn-enigma-edit" title="Configurar / Editar Enigma e Buffs">⚙️ Configurar</button>
        </div>`
      : '';

    containerEl.innerHTML = `
      <div class="enigma-dossier-box ${isSolved ? 'state-solved' : 'state-active'}">
        <div class="enigma-box-head">
          <span class="enigma-box-title">
            ${isSolved ? '🔓 ENIGMA DE MEDO // RESOLVIDO' : '🔒 ENIGMA DE MEDO // ATIVO'}
          </span>
          <span class="enigma-status-tag ${isSolved ? 'solved' : 'active'}">
            ${isSolved ? 'BUFFS DESATIVADOS' : 'PROTEGIDO PELO MEDO'}
          </span>
        </div>
        ${descHtml}
        ${pillsHtml}
        ${gmControlsHtml}
      </div>
    `;

    containerEl.querySelector('.btn-enigma-toggle-solve')?.addEventListener('click', () => {
      const nextSolved = !char.enigmaSolved;
      setEnigmaSolved(char, nextSolved);
      if (typeof options.onUpdate === 'function') {
        options.onUpdate(char, { toggledSolved: true, isSolved: nextSolved });
      }
    });

    containerEl.querySelector('.btn-enigma-edit')?.addEventListener('click', () => {
      openEnigmaConfigModal(char, options.onUpdate);
    });
  }

  function openEnigmaConfigModal(char, onSaveCallback) {
    if (typeof document === 'undefined' || !char) return;
    const cfg = ensureEnigmaConfig(char);
    const snap = char._enigmaOriginalSnapshot;
    const baseAbilities = (snap?.abilities || char.abilities || []).filter(ab =>
      !String(ab.id || '').startsWith('ab_def_') &&
      !String(ab.id || '').startsWith('ab_enigma_') &&
      !String(ab.name || '').includes('Defesas & Resistências') &&
      !String(ab.name || '').includes('Presença Perturbadora') &&
      !String(ab.name || '').includes('Enigma de Medo')
    );

    let backdrop = document.getElementById('ordo-enigma-config-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ordo-enigma-config-modal';
      backdrop.className = 'enigma-modal-backdrop';
      document.body.appendChild(backdrop);
    }

    const selectedIds = new Set(cfg.sealedAbilityIds || []);
    const kwStr = (cfg.sealedKeywords || []).join(', ');

    const abilitiesCheckboxes = baseAbilities.length > 0
      ? baseAbilities.map(ab => {
          const key = ab.id || ab.name;
          const kwHit = (cfg.sealedKeywords || []).some(kw =>
            kw && (String(ab.name || '').toLowerCase().includes(kw.toLowerCase()) || String(ab.description || '').toLowerCase().includes(kw.toLowerCase()))
          );
          const checked = selectedIds.has(key) || kwHit ? 'checked' : '';
          return `
            <label class="enigma-ab-chk">
              <input type="checkbox" class="enigma-chk-sealed-ab" value="${escapeHtml(key)}" ${checked}>
              <span><strong>${escapeHtml(ab.name)}</strong> <small>(${escapeHtml(ab.cost || 'Passiva')})</small></span>
            </label>
          `;
        }).join('')
      : '<div style="font-size:11px; color:#9ca3af;">Nenhuma habilidade especial extra listada nesta ficha.</div>';

    backdrop.innerHTML = `
      <div class="enigma-modal-window" role="dialog" aria-modal="true">
        <div class="enigma-modal-header">
          <div>
            <span class="enigma-modal-kicker">ARQUIVO ÔMEGA // VÍNCULO DO MEDO</span>
            <h3 class="enigma-modal-title">🔒 Enigma de Medo — ${escapeHtml(char.name)}</h3>
          </div>
          <button type="button" class="enigma-modal-close" id="btn-close-enigma-modal">✕</button>
        </div>

        <div class="enigma-modal-body">
          <div class="enigma-form-group">
            <label for="enigma-cfg-desc">Condição / Pista para Resolver o Enigma de Medo:</label>
            <textarea id="enigma-cfg-desc" rows="3" placeholder="Ex: Destruir o símbolo ritualístico no altar ou expor a criatura ao objeto de sua morte...">${escapeHtml(cfg.description || char.enigmaOfFear || '')}</textarea>
          </div>

          <div class="enigma-buffs-section-title">⚡ Buffs Ativos do Enigma (Desativados automaticamente ao resolver!)</div>

          <div class="enigma-toggles-grid">
            <label class="enigma-chk-card">
              <input type="checkbox" id="enigma-cfg-dmg-imm" ${cfg.grantsDamageImmunity ? 'checked' : ''}>
              <span>🛡️ <strong>Imunidade a Dano</strong> enquanto o Enigma estiver ativo</span>
            </label>
            <label class="enigma-chk-card">
              <input type="checkbox" id="enigma-cfg-cond-imm" ${cfg.grantsConditionImmunity ? 'checked' : ''}>
              <span>🌀 <strong>Imunidade a Condições</strong> enquanto o Enigma estiver ativo</span>
            </label>
          </div>

          <div class="enigma-num-grid">
            <div class="enigma-form-group">
              <label for="enigma-cfg-def">Bônus de Defesa do Enigma:</label>
              <input type="number" id="enigma-cfg-def" min="0" max="60" value="${Number(cfg.bonusDefense) || 0}">
            </div>
            <div class="enigma-form-group">
              <label for="enigma-cfg-rd">Redução de Dano (RD) do Enigma:</label>
              <input type="text" id="enigma-cfg-rd" placeholder="Ex: Dano 20 ou Dano 50" value="${escapeHtml(cfg.bonusRdText || '')}">
            </div>
            <div class="enigma-form-group">
              <label for="enigma-cfg-save-mod">Bônus em Resistências (Fort/Refl/Von):</label>
              <input type="number" id="enigma-cfg-save-mod" min="0" max="40" value="${Number(cfg.bonusSaveMod) || 0}">
            </div>
            <div class="enigma-form-group">
              <label for="enigma-cfg-save-dice">Dados Extras em Resistências (+Xd20):</label>
              <input type="number" id="enigma-cfg-save-dice" min="0" max="6" value="${Number(cfg.bonusSaveDice) || 0}">
            </div>
            <div class="enigma-form-group">
              <label for="enigma-cfg-atk-mod">Bônus nos Ataques do Enigma:</label>
              <input type="number" id="enigma-cfg-atk-mod" min="0" max="40" value="${Number(cfg.bonusAttackMod) || 0}">
            </div>
            <div class="enigma-form-group">
              <label for="enigma-cfg-vuln">Vulnerabilidade Gerada ao Resolver:</label>
              <input type="text" id="enigma-cfg-vuln" placeholder="Opcional (ex: Sangue, Fogo...)" value="${escapeHtml(cfg.solvedVulnerability || '')}">
            </div>
          </div>

          <div class="enigma-form-group">
            <label>Habilidades da Ameaça Desativadas quando o Enigma for Resolvido:</label>
            <div class="enigma-abilities-list">${abilitiesCheckboxes}</div>
          </div>

          <div class="enigma-form-group">
            <label for="enigma-cfg-kw">Palavras-chave seladas (opcional, separadas por vírgula):</label>
            <input type="text" id="enigma-cfg-kw" placeholder="Ex: Regeneração, Invisibilidade, Onipresença" value="${escapeHtml(kwStr)}">
          </div>
        </div>

        <div class="enigma-modal-footer">
          ${cfg.enabled ? `<button type="button" class="btn-enigma-remove" id="btn-enigma-remove">🗑️ Remover Enigma</button>` : '<span></span>'}
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-enigma-cancel" id="btn-enigma-cancel">Cancelar</button>
            <button type="button" class="btn-enigma-save" id="btn-enigma-save">💾 Salvar Enigma de Medo</button>
          </div>
        </div>
      </div>
    `;

    backdrop.classList.add('is-open');

    const close = () => backdrop.classList.remove('is-open');
    backdrop.querySelector('#btn-close-enigma-modal')?.addEventListener('click', close);
    backdrop.querySelector('#btn-enigma-cancel')?.addEventListener('click', close);

    backdrop.querySelector('#btn-enigma-remove')?.addEventListener('click', () => {
      removeEnigmaConfig(char);
      close();
      if (typeof onSaveCallback === 'function') {
        onSaveCallback(char, { removedEnigma: true });
      }
    });

    backdrop.querySelector('#btn-enigma-save')?.addEventListener('click', () => {
      const desc = backdrop.querySelector('#enigma-cfg-desc')?.value || '';
      const dmgImm = Boolean(backdrop.querySelector('#enigma-cfg-dmg-imm')?.checked);
      const condImm = Boolean(backdrop.querySelector('#enigma-cfg-cond-imm')?.checked);
      const bDef = parseInt(backdrop.querySelector('#enigma-cfg-def')?.value, 10) || 0;
      const bRd = backdrop.querySelector('#enigma-cfg-rd')?.value || '';
      const bSave = parseInt(backdrop.querySelector('#enigma-cfg-save-mod')?.value, 10) || 0;
      const bSaveDice = parseInt(backdrop.querySelector('#enigma-cfg-save-dice')?.value, 10) || 0;
      const bAtk = parseInt(backdrop.querySelector('#enigma-cfg-atk-mod')?.value, 10) || 0;
      const sVuln = backdrop.querySelector('#enigma-cfg-vuln')?.value || '';
      const kwRaw = backdrop.querySelector('#enigma-cfg-kw')?.value || '';
      const keywords = kwRaw.split(',').map(s => s.trim()).filter(Boolean);
      const sealedIds = Array.from(backdrop.querySelectorAll('.enigma-chk-sealed-ab:checked')).map(el => el.value);

      saveCustomEnigmaConfig(char, {
        enabled: true,
        mode: cfg.enabled ? cfg.mode : 'custom',
        description: desc,
        grantsDamageImmunity: dmgImm,
        grantsConditionImmunity: condImm,
        bonusDefense: bDef,
        bonusRdText: bRd,
        bonusSaveMod: bSave,
        bonusSaveDice: bSaveDice,
        bonusAttackMod: bAtk,
        solvedMovement: cfg.solvedMovement || '',
        solvedVulnerability: sVuln,
        sealedKeywords: keywords,
        sealedAbilityIds: sealedIds
      });

      close();
      if (typeof onSaveCallback === 'function') {
        onSaveCallback(char, { savedConfig: true });
      }
    });
  }

  /**
   * Detecta o livro/sistema ativo da campanha atual ('ordem_1_3' vs 'sobrevivendo_ao_horror').
   */
  function getActiveSystemBook(stateOverride = null) {
    const st = stateOverride || (root && root.state ? root.state : null);

    let urlCamp = '';
    try {
      if (root && root.location && root.location.search) {
        const params = new URLSearchParams(root.location.search);
        const qSys = (params.get('system') || params.get('mode_rules') || '').toLowerCase();
        if (qSys.includes('sobrevivendo') || qSys === 'sah') return 'sobrevivendo_ao_horror';
        if (qSys === 'ordem_1_3' || qSys === 'comum') return 'ordem_1_3';
        urlCamp = (params.get('campaign') || '').trim().toLowerCase();
      }
    } catch (_) {}

    if (st) {
      if (st.activeGameMode) {
        const gm = String(st.activeGameMode).toLowerCase();
        if (gm.includes('sobrevivendo') || gm === 'sah') return 'sobrevivendo_ao_horror';
      }
      const campId = String(st.activeCampaignId || st.campaignId || urlCamp || '').trim();
      const campLower = campId.toLowerCase();
      if (SAH_CAMPAIGN_IDS.has(campLower) || campLower.startsWith('quarentena_')) {
        return 'sobrevivendo_ao_horror';
      }
      const camps = (st.campaigns || st.data?.campaigns || []);
      const camp = campId ? camps.find(c => c.id === campId) : null;
      if (camp && camp.game_mode) {
        const gm = String(camp.game_mode).toLowerCase();
        if (gm.includes('sobrevivendo') || gm === 'sah') return 'sobrevivendo_ao_horror';
        return 'ordem_1_3';
      }
      if (campId) {
        return 'ordem_1_3';
      }
    }

    if (urlCamp) {
      if (SAH_CAMPAIGN_IDS.has(urlCamp) || urlCamp.startsWith('quarentena_')) {
        return 'sobrevivendo_ao_horror';
      }
      return 'ordem_1_3';
    }

    try {
      if (typeof localStorage !== 'undefined') {
        const savedCamp = String(localStorage.getItem('tabletop_active_campaign') || '').trim().toLowerCase();
        if (SAH_CAMPAIGN_IDS.has(savedCamp) || savedCamp.startsWith('quarentena_')) {
          return 'sobrevivendo_ao_horror';
        }
      }
    } catch (_) {}

    return 'ordem_1_3';
  }

  function isThreatAllowedInSystem(entity, systemBook = null, bookFilter = 'ALL') {
    if (!entity) return false;
    if (!isThreatEntity(entity)) return true;

    const activeSys = systemBook || getActiveSystemBook();
    const src = entity.sourceBook || 'ordem_1_3';

    if (activeSys !== 'sobrevivendo_ao_horror') {
      return src !== 'sobrevivendo_ao_horror';
    }

    if (bookFilter && bookFilter !== 'ALL') {
      return src === bookFilter;
    }
    return true;
  }

  function hydrateThreatsIntoCharactersMap(charactersMap, normalizerFn = null) {
    if (!charactersMap || typeof charactersMap !== 'object') return charactersMap;
    const cat = getCatalog();
    const threats = Array.isArray(cat.threats) ? cat.threats : [];

    for (let i = 0; i < threats.length; i++) {
      const canon = deepClone(threats[i]);
      const id = canon.id;
      const existing = charactersMap[id];

      if (existing && (existing.category === 'player' || existing.category === 'prop')) {
        continue;
      }

      // Preserva customizações de upload e estado salvo de Enigma de Medo
      const savedEnigmaConfig = existing?.enigmaConfig ? deepClone(existing.enigmaConfig) : null;
      const savedEnigmaSolved = typeof existing?.enigmaSolved === 'boolean' ? existing.enigmaSolved : false;

      if (existing) {
        if (typeof existing.image === 'string' && existing.image.includes('/uploads/')) {
          canon.image = existing.image;
        }
        if (typeof existing.sheetPictureURL === 'string' && existing.sheetPictureURL.includes('/uploads/')) {
          canon.sheetPictureURL = existing.sheetPictureURL;
        }
      }

      let target;
      if (typeof normalizerFn === 'function') {
        const normalized = normalizerFn(id, canon);
        normalized.defense = canon.defense;
        normalized.hp = existing?.hp !== undefined && existing?.max_hp === canon.max_hp ? existing.hp : canon.hp;
        normalized.currentPv = normalized.hp;
        normalized.max_hp = canon.max_hp;
        normalized.maxPv = canon.max_hp;
        normalized.san = canon.san;
        normalized.max_san = canon.max_san;
        normalized.currentSan = canon.currentSan;
        normalized.maxSan = canon.maxSan;
        normalized.sourceBook = canon.sourceBook;
        normalized.threatGroup = canon.threatGroup;
        normalized.vd = canon.vd;
        normalized.threat = canon.threat;
        normalized.size = canon.size;
        normalized.sizeMult = canon.sizeMult;
        normalized.tokenSizePx = canon.tokenSizePx;
        normalized.disturbingPresence = canon.disturbingPresence;
        normalized.enigmaOfFear = canon.enigmaOfFear;
        normalized.immunitiesText = canon.immunitiesText;
        normalized.resistancesText = canon.resistancesText;
        normalized.vulnerabilitiesText = canon.vulnerabilitiesText;
        normalized.resistances = canon.resistances;
        normalized.movement = canon.movement;
        normalized.speed = canon.speed;
        normalized.skills = canon.skills;
        normalized.attacks = canon.attacks;
        normalized.abilities = canon.abilities;
        normalized.powers = canon.powers;
        normalized.is_boss = canon.is_boss;
        normalized.category = canon.category;
        delete normalized._enigmaOriginalSnapshot;
        charactersMap[id] = normalized;
        target = normalized;
      } else {
        delete canon._enigmaOriginalSnapshot;
        if (existing) {
          delete existing._enigmaOriginalSnapshot;
          delete existing.enigmaConfig;
        }
        target = Object.assign(existing || {}, canon);
        charactersMap[id] = target;
      }

      captureOriginalSnapshot(target);
      if (savedEnigmaConfig) {
        target.enigmaConfig = savedEnigmaConfig;
      }
      target.enigmaSolved = savedEnigmaSolved;
      ensureEnigmaConfig(target);
      applyEnigmaState(target);
    }

    if (charactersMap.sukkal && charactersMap.sukkalgir) {
      const sukImg = charactersMap.sukkal.image || charactersMap.sukkalgir.image;
      Object.assign(charactersMap.sukkal, deepClone(charactersMap.sukkalgir), {
        id: 'sukkal',
        image: sukImg,
        sheetPictureURL: sukImg,
        hiddenFromBestiary: true
      });
    }

    ['kian', 'parasita_de_dimensoes'].forEach(campId => {
      if (charactersMap[campId]) {
        charactersMap[campId].sourceBook = 'ordem_1_3';
        charactersMap[campId].isCampaignThreat = true;
        ensureEnigmaConfig(charactersMap[campId]);
        applyEnigmaState(charactersMap[campId]);
      }
    });

    return charactersMap;
  }

  function getFilteredThreats(charactersMap, opts = {}) {
    if (!charactersMap || typeof charactersMap !== 'object') return [];
    const systemBook = opts.systemBook || getActiveSystemBook(opts.state || null);
    const bookFilter = opts.bookFilter || 'ALL';
    const filter = opts.filter || 'all';
    const query = String(opts.search || '').trim().toLowerCase();

    const list = Object.values(charactersMap).filter(m => {
      if (!isThreatEntity(m) || m.hiddenFromBestiary) return false;
      if (!isThreatAllowedInSystem(m, systemBook, bookFilter)) return false;

      const isBoss = (m.category === 'boss' || Boolean(m.is_boss));
      if (filter === 'comum' || filter === 'enemy') {
        if (isBoss) return false;
      } else if (filter === 'boss') {
        if (!isBoss) return false;
      } else if (filter === 'sah') {
        if (m.sourceBook !== 'sobrevivendo_ao_horror') return false;
      } else if (filter === 'realidade') {
        if (m.element !== 'Realidade' && m.threatGroup !== 'realidade' && m.threatGroup !== 'animal') return false;
      } else if (filter === 'enigma') {
        if (!hasActiveEnigmaConfig(m)) return false;
      } else if (filter.startsWith('elem:')) {
        const elem = filter.slice(5);
        if ((m.element || '').toLowerCase() !== elem.toLowerCase()) return false;
      }

      if (query) {
        const atkNames = Array.isArray(m.attacks) ? m.attacks.map(a => a.name).join(' ') : '';
        const abNames = Array.isArray(m.abilities) ? m.abilities.map(a => `${a.name} ${a.description || ''}`).join(' ') : '';
        const bookTag = m.sourceBook === 'sobrevivendo_ao_horror' ? 'sah sobrevivendo ao horror suplemento' : 'livro basico ordem 1.3';
        const haystack = [
          m.name,
          m.threat,
          `vd ${m.vd ?? ''}`,
          m.element,
          m.class,
          m.origin,
          m.size,
          m.threatGroup,
          m.enigmaOfFear || '',
          m.resistancesText || '',
          atkNames,
          abNames,
          bookTag
        ].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      const vdA = typeof a.vd === 'number' ? a.vd : (parseInt(String(a.threat || '').replace(/\D+/g, ''), 10) || 0);
      const vdB = typeof b.vd === 'number' ? b.vd : (parseInt(String(b.threat || '').replace(/\D+/g, ''), 10) || 0);
      if (filter === 'boss' || filter === 'enigma') {
        const relA = a.threatGroup === 'reliquia' ? 1 : 0;
        const relB = b.threatGroup === 'reliquia' ? 1 : 0;
        if (relA !== relB) return relB - relA;
        if (vdA !== vdB) return vdB - vdA;
      } else if (filter === 'sah') {
        const criA = (a.threatGroup === 'criatura' || a.threatGroup === 'reliquia') ? 1 : 0;
        const criB = (b.threatGroup === 'criatura' || b.threatGroup === 'reliquia') ? 1 : 0;
        if (criA !== criB) return criB - criA;
        if (vdA !== vdB) return vdA - vdB;
      } else {
        if (vdA !== vdB) return vdA - vdB;
      }
      return String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR');
    });

    return list;
  }

  function resolveTokenSizePx(char) {
    if (!char) return 60;
    if (typeof char.tokenSizePx === 'number' && char.tokenSizePx >= 36) {
      return char.tokenSizePx;
    }
    const sz = String(char.size || '').toLowerCase();
    if (sz === 'colossal') return 240;
    if (sz === 'enorme') return 180;
    if (sz === 'grande') return 120;
    if (sz === 'pequeno') return 56;
    if (sz === 'minúsculo' || sz === 'minusculo') return 52;
    if (char.category === 'boss' || char.is_boss) return 120;
    if (char.category === 'prop' && typeof char.size === 'number') return char.size;
    return 60;
  }

  function formatDisturbingPresenceBadge(char) {
    if (char && char.disturbingPresence && char.disturbingPresence.dt) {
      const dp = char.disturbingPresence;
      return {
        hasPresence: true,
        label: `DT ${dp.dt}`,
        damage: dp.damage || '',
        nexImmune: dp.nexImmune || null,
        detail: `Vontade DT ${dp.dt} (${dp.damage || 'mental'})${dp.nexImmune ? ` • Imune NEX ${dp.nexImmune}+` : ''}`
      };
    }
    return {
      hasPresence: false,
      label: 'Realidade',
      damage: '—',
      nexImmune: null,
      detail: 'Sem Presença Perturbadora'
    };
  }

  return {
    CANONICAL_ENIGMA_PRESETS,
    getCatalog,
    isThreatEntity,
    getActiveSystemBook,
    isThreatAllowedInSystem,
    hydrateThreatsIntoCharactersMap,
    getFilteredThreats,
    resolveTokenSizePx,
    formatDisturbingPresenceBadge,
    ensureEnigmaConfig,
    hasActiveEnigmaConfig,
    getEnigmaBuffPills,
    applyEnigmaState,
    setEnigmaSolved,
    toggleEnigmaSolved,
    saveCustomEnigmaConfig,
    removeEnigmaConfig,
    renderEnigmaWidget,
    openEnigmaConfigModal
  };
});
