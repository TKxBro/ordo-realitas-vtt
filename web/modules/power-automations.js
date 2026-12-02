/**
 * ============================================================================
 * POWER AUTOMATIONS ENGINE — HABILIDADES ATIVAS, PASSIVAS E CUSTO EM PE
 * Ordo Realitas VTT (Ordem Paranormal v1.3 & Sobrevivendo ao Horror v1.3)
 *
 * Garante que TODAS as habilidades cadastradas no sistema (Classe, Trilha,
 * Gerais, Paranormais, SaH e customizadas/homebrew) tenham comportamento
 * funcional: extração e desconto de PE, seletores por NEX, buffs armados
 * para o próximo ataque / próxima perícia / próximo ritual, curas imediatas
 * e confirmação de bônus passivos já aplicados.
 * ============================================================================
 */
(function (root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.PowerAutomations = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (root) {
  'use strict';

  function normText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripHtml(str) {
    return String(str || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
  }

  function getNexNumber(char) {
    const raw = String(char?.nex ?? '5').replace(/\D+/g, '');
    return parseInt(raw, 10) || 5;
  }

  function getAttrVal(char, attrKey) {
    const attrs = char?.attributes || char?.attributesMap || {};
    const k = String(attrKey || '').toUpperCase();
    if (k === 'FOR') return parseInt(attrs.FOR ?? attrs.str ?? attrs.for ?? 1, 10) || 0;
    if (k === 'AGI') return parseInt(attrs.AGI ?? attrs.dex ?? attrs.agi ?? 1, 10) || 0;
    if (k === 'INT') return parseInt(attrs.INT ?? attrs.int ?? 1, 10) || 0;
    if (k === 'PRE') return parseInt(attrs.PRE ?? attrs.pre ?? 1, 10) || 0;
    if (k === 'VIG') return parseInt(attrs.VIG ?? attrs.con ?? attrs.vig ?? 1, 10) || 0;
    return 1;
  }

  function charHasPower(char, keyword) {
    if (!char) return false;
    const kw = normText(keyword);
    const list = [...(char.powers || []), ...(char.abilities || [])];
    return list.some(p => {
      const n = normText(typeof p === 'string' ? p : (p?.name || ''));
      const aid = normText(typeof p === 'object' ? (p?.automationId || '') : '');
      return n.includes(kw) || aid.includes(kw);
    });
  }

  function rollDiceFormula(formula) {
    const clean = String(formula || '1d6').replace(/\s+/g, '');
    const m = clean.match(/^(\d+)d(\d+)([+-]\d+)?$/i);
    if (!m) return { total: 0, rolls: [], formula: clean };
    const count = parseInt(m[1], 10) || 1;
    const sides = parseInt(m[2], 10) || 6;
    const flat = parseInt(m[3] || '0', 10) || 0;
    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * sides) + 1;
      rolls.push(r);
      sum += r;
    }
    return { total: sum + flat, rolls, flat, formula: clean };
  }

  /**
   * Extrai o custo base em PE de um poder (campo cost explícito ou texto da descrição).
   */
  function extractPeCost(power, condMods = { extraPeCost: 0 }, overrideCost = null) {
    let base = 0;
    if (overrideCost !== null && overrideCost !== undefined) {
      base = parseInt(overrideCost, 10) || 0;
    } else {
      const explicitMatch = String(power?.cost || '').match(/(\d+)\s*PE/i);
      if (explicitMatch) {
        base = parseInt(explicitMatch[1], 10) || 0;
      } else if (power?.peCost !== undefined) {
        base = parseInt(power.peCost, 10) || 0;
      } else {
        const descClean = stripHtml(power?.description || power?.desc || '');
        const spendMatch = descClean.match(/(?:gastar|gaste|pagando|pagar|custa|custo:?|descontando)\s+(?:até\s+)?(\d+)\s*PE/i)
          || descClean.match(/\b(\d+)\s*PE\b(?!\s*(?:tempor[aá]ri|adicional|por|a mais|a menos|máximo|no total))/i);
        if (spendMatch) {
          base = parseInt(spendMatch[1], 10) || 0;
        }
      }
    }
    const extra = base > 0 ? (parseInt(condMods?.extraPeCost, 10) || 0) : 0;
    return { base, extra, total: base + extra };
  }

  function spendCharacterPe(char, peAmount, powerName, ctx) {
    if (!peAmount || peAmount <= 0) return true;
    const usePd = Boolean(char.isPdOn);
    const resLbl = usePd ? 'PD' : 'PE';
    const cur = parseInt(usePd ? (char.currentPd ?? char.pd ?? 0) : (char.currentPe ?? char.pe ?? 0), 10) || 0;
    if (cur < peAmount) {
      const msg = `${usePd ? 'Pontos de Determinação' : 'Pontos de Esforço'} insuficientes! ${char.name} possui ${cur} ${resLbl}, mas "${powerName}" exige ${peAmount} ${resLbl}.`;
      if (ctx?.alertFn) ctx.alertFn(msg);
      return false;
    }

    // Verificação oficial de Limite de PE por Turno (Livro 1.3 p. 78)
    const tac = (typeof globalThis !== 'undefined' && globalThis.TabletopTacticsEngine) ? globalThis.TabletopTacticsEngine : null;
    if (tac && typeof tac.checkPeTurnBudget === 'function') {
      const budget = tac.checkPeTurnBudget(char, peAmount);
      if (!budget.withinLimit) {
        const warnMsg = `⚠️ LIMITE DE ${resLbl}/TURNO EXCEDIDO!\n\n${char.name} já gastou ${budget.spent}/${budget.limit} ${resLbl} neste turno.\nGastar +${peAmount} ${resLbl} com "${powerName}" levaria o total para ${budget.wouldBe}/${budget.limit} ${resLbl}.\n\nDeseja forçar o gasto mesmo assim?`;
        const ok = (typeof confirm === 'function') ? confirm(warnMsg) : false;
        if (!ok) return false;
      }
    }

    if (usePd) {
      char.currentPd = cur - peAmount;
      char.pd = char.currentPd;
    } else {
      char.currentPe = cur - peAmount;
      char.pe = char.currentPe;
    }

    if (tac && typeof tac.recordPeTurnSpend === 'function') {
      tac.recordPeTurnSpend(char, peAmount);
    }

    if (ctx?.renderVitals) ctx.renderVitals();
    if (typeof window !== 'undefined' && window.tabletopApp?.renderCrisPage1 && window.state?.activeDossierId === char.id) {
      window.tabletopApp.renderCrisPage1(char);
    }
    if (ctx?.broadcastVitals) ctx.broadcastVitals();
    if (ctx?.saveChar) ctx.saveChar();
    return true;
  }

  function armAttackBuff(char, { attackBonus = 0, attackDice = 0, damageBonus = 0, meleeDamageBonus = 0, rangedDamageBonus = 0, extraDamageDice = '', critRangeBonus = 0, critMultBonus = 0, maxDamage = false, label = '' }, ctx) {
    if (!char._pendingAttackBuffs) {
      char._pendingAttackBuffs = {
        attackBonus: 0,
        attackDice: 0,
        damageBonus: 0,
        meleeDamageBonus: 0,
        rangedDamageBonus: 0,
        extraDamageDice: [],
        critRangeBonus: 0,
        critMultBonus: 0,
        maxDamage: false,
        labels: []
      };
    }
    const b = char._pendingAttackBuffs;
    b.attackBonus += attackBonus;
    b.attackDice += attackDice;
    b.damageBonus += damageBonus;
    b.meleeDamageBonus += meleeDamageBonus;
    b.rangedDamageBonus += rangedDamageBonus;
    if (extraDamageDice) {
      if (!Array.isArray(b.extraDamageDice)) b.extraDamageDice = b.extraDamageDice ? [b.extraDamageDice] : [];
      b.extraDamageDice.push(extraDamageDice);
    }
    b.critRangeBonus += critRangeBonus;
    b.critMultBonus += critMultBonus;
    if (maxDamage) b.maxDamage = true;
    if (label && !b.labels.includes(label)) b.labels.push(label);
    if (ctx?.renderAttacks) ctx.renderAttacks();
  }

  function armSkillBuff(char, { skillBonus = 0, skillDice = 0, bonusDiceFormula = '', allowUntrained = false, overrideAttr = '', label = '' }, ctx) {
    if (!char._pendingSkillBuffs) {
      char._pendingSkillBuffs = {
        skillBonus: 0,
        skillDice: 0,
        bonusDiceFormulas: [],
        allowUntrained: false,
        overrideAttr: '',
        labels: []
      };
    }
    const s = char._pendingSkillBuffs;
    s.skillBonus += skillBonus;
    s.skillDice += skillDice;
    if (bonusDiceFormula) s.bonusDiceFormulas.push(bonusDiceFormula);
    if (allowUntrained) s.allowUntrained = true;
    if (overrideAttr) s.overrideAttr = overrideAttr;
    if (label && !s.labels.includes(label)) s.labels.push(label);
    if (ctx?.renderSkills) ctx.renderSkills();
  }

  function armRitualBuff(char, { peDiscount = 0, dcBonus = 0, extraRange = false, fastCast = false, label = '' }) {
    if (!char._pendingRitualBuffs) {
      char._pendingRitualBuffs = { peDiscount: 0, dcBonus: 0, extraRange: false, fastCast: false, labels: [] };
    }
    const r = char._pendingRitualBuffs;
    r.peDiscount += peDiscount;
    r.dcBonus += dcBonus;
    if (extraRange) r.extraRange = true;
    if (fastCast) r.fastCast = true;
    if (label && !r.labels.includes(label)) r.labels.push(label);
  }

  /**
   * Modificadores passivos de ataque/dano derivados das habilidades do personagem.
   * Chamado por CrisEngine.executeAttack().
   */
  function getPassiveAttackModifiers(char, attack) {
    const out = {
      attackBonus: 0,
      damageBonus: 0,
      critRangeBonus: 0,
      critMultBonus: 0,
      extraBaseDice: 0,
      forceIntAttr: false,
      useOcultismoSkill: false,
      addAgiToRangedDmg: false,
      addIntToRangedDmg: false,
      reasons: []
    };
    if (!char) return out;

    const skillName = String(attack?.skillUsed || attack?.skill || (attack?.type === 'Ataque à Distância' ? 'Pontaria' : 'Luta'));
    const isMelee = attack?.type === 'Corpo a Corpo' || skillName.toLowerCase() === 'luta';
    const isRanged = !isMelee;

    // Guerreiro NEX 10%: Técnica Letal (+2 margem de ameaça CaC)
    if (isMelee && charHasPower(char, 'tecnica letal')) {
      out.critRangeBonus += 2;
      out.reasons.push('Técnica Letal (+2 Margem)');
    }

    // Paranormal: Golpe de Sorte (+1 margem de ameaça; +1x crítico se Afinidade)
    if (charHasPower(char, 'golpe de sorte')) {
      out.critRangeBonus += 1;
      const list = [...(char.powers || []), ...(char.abilities || [])];
      const gs = list.find(p => normText(p?.name).includes('golpe de sorte'));
      if (gs && (normText(gs.name).includes('afinidad') || normText(gs.description).includes('afinidad') && gs.isAffinity)) {
        out.critMultBonus += 1;
        out.reasons.push('Golpe de Sorte + Afinidade (+1 Margem, +1x Crít)');
      } else {
        out.reasons.push('Golpe de Sorte (+1 Margem)');
      }
    }

    // Combatente: Tiro Certeiro (soma AGI ao dano à distância)
    if (isRanged && charHasPower(char, 'tiro certeiro')) {
      out.addAgiToRangedDmg = true;
      out.reasons.push('Tiro Certeiro (+AGI dano)');
    }

    // Especialista Atirador de Elite NEX 10%: Mira de Elite (soma INT ao dano à distância)
    if (isRanged && charHasPower(char, 'mira de elite')) {
      out.addIntToRangedDmg = true;
      out.reasons.push('Mira de Elite (+INT dano)');
    }

    // Especialista: Balística Avançada (+2 dano com armas de fogo)
    if (isRanged && charHasPower(char, 'balistica avancada')) {
      out.damageBonus += 2;
      out.reasons.push('Balística Avançada (+2 dano)');
    }

    // Especialista: Ninja Urbano (+2 dano com armas corpo a corpo/arremesso táticas)
    if (isMelee && charHasPower(char, 'ninja urbano')) {
      out.damageBonus += 2;
      out.reasons.push('Ninja Urbano (+2 dano)');
    }

    // Aniquilador NEX 99%: Máquina de Matar (+1x crítico na arma favorita)
    if (charHasPower(char, 'maquina de matar') && char.favoriteWeaponName &&
        normText(attack?.name).includes(normText(char.favoriteWeaponName))) {
      out.critMultBonus += 1;
      out.reasons.push('Máquina de Matar (+1x Crít)');
    }

    return out;
  }

  /**
   * Modificadores passivos de perícia derivados das habilidades do personagem.
   * Chamado por CrisEngine.rollSkill().
   */
  function getPassiveSkillModifiers(char, skillName) {
    const out = { bonus: 0, diceMod: 0, reasons: [] };
    if (!char || !skillName) return out;
    const sk = normText(skillName);

    // Operações Especiais NEX 10%: Iniciativa Aprimorada (+5 Iniciativa)
    if (sk === 'iniciativa' && charHasPower(char, 'iniciativa aprimorada')) {
      out.bonus += 5;
      out.reasons.push('Iniciativa Aprimorada (+5)');
    }
    // Combatente: Sentido Tático (soma INT em Iniciativa e Percepção)
    if ((sk === 'iniciativa' || sk === 'percepcao') && charHasPower(char, 'sentido tatico')) {
      const intV = Math.max(0, getAttrVal(char, 'INT'));
      if (intV > 0) {
        out.bonus += intV;
        out.reasons.push(`Sentido Tático (+${intV} INT)`);
      }
    }
    // Ocultista Intuitivo NEX 10%: Mente Sã (+5 em testes de resistência contra efeitos paranormais / Vontade)
    if (sk === 'vontade' && charHasPower(char, 'mente sa')) {
      out.bonus += 2;
      out.reasons.push('Mente Sã (+2)');
    }
    // Poderes Gerais de +2/+5 em perícias específicas
    if ((sk === 'acrobacia') && charHasPower(char, 'acrobatico')) {
      out.bonus += 2;
      out.reasons.push('Acrobático (+2)');
    }
    if ((sk === 'atletismo') && charHasPower(char, 'atletico')) {
      out.bonus += 2;
      out.reasons.push('Atlético (+2)');
    }
    if ((sk === 'furtividade') && charHasPower(char, 'sorrateiro')) {
      out.bonus += 2;
      out.reasons.push('Sorrateiro (+2)');
    }
    if ((sk === 'percepcao' || sk === 'investigacao') && charHasPower(char, 'observador')) {
      out.bonus += 2;
      out.reasons.push('Observador (+2)');
    }
    if ((sk === 'diplomacia' || sk === 'enganacao' || sk === 'intimidacao') && charHasPower(char, 'persuasivo')) {
      out.bonus += 2;
      out.reasons.push('Persuasivo (+2)');
    }
    if ((sk === 'tecnologia') && charHasPower(char, 'rato de computador')) {
      out.bonus += 2;
      out.reasons.push('Rato de Computador (+2)');
    }
    if ((sk === 'pilotagem') && charHasPower(char, 'as do volante')) {
      out.bonus += 2;
      out.reasons.push('Ás do Volante (+2)');
    }
    if ((sk === 'medicina') && charHasPower(char, 'especialista em emergencias')) {
      out.bonus += 2;
      out.reasons.push('Especialista em Emergências (+2)');
    }
    if ((sk === 'ciencias') && charHasPower(char, 'pesquisador cientifico')) {
      out.bonus += 2;
      out.reasons.push('Pesquisador Científico (+2)');
    }
    if ((sk === 'atualidades') && charHasPower(char, 'informado')) {
      out.bonus += 2;
      out.reasons.push('Informado (+2)');
    }
    if ((sk === 'crime') && charHasPower(char, 'dedos ageis')) {
      out.bonus += 2;
      out.reasons.push('Dedos Ágeis (+2)');
    }
    return out;
  }

  /**
   * Modais interativos (Ataque Especial, Técnica Secreta/Sublime, Perito, Poder do Flagelo)
   */
  function openChoiceModal({ id, title, subtitle, htmlBody, onMount }) {
    if (typeof document === 'undefined') return;
    let modal = document.getElementById(id);
    if (!modal) {
      modal = document.createElement('div');
      modal.id = id;
      modal.className = 'cris-modal-backdrop';
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="cris-modal-window" style="max-width:540px;">
        <div class="modal-head">
          <h3 class="modal-title">${title}</h3>
          <button type="button" class="modal-close-btn" data-close-pow-modal>&times;</button>
        </div>
        <div class="modal-body-scroll">
          ${subtitle ? `<p class="modal-intro" style="margin-bottom:12px;">${subtitle}</p>` : ''}
          ${htmlBody}
        </div>
        <div class="modal-foot">
          <button type="button" class="btn-cris-secondary" data-close-pow-modal>Cancelar</button>
        </div>
      </div>
    `;
    const closeFn = () => modal.classList.remove('active');
    modal.querySelectorAll('[data-close-pow-modal]').forEach(el => el.addEventListener('click', closeFn));
    if (onMount) onMount(modal, closeFn);
    modal.classList.add('active');
  }

  function openAtaqueEspecialModal(char, condMods, ctx) {
    const nexNum = getNexNumber(char);
    const extraPe = condMods?.extraPeCost || 0;
    const maxStep = nexNum >= 85 ? 4 : (nexNum >= 55 ? 3 : (nexNum >= 25 ? 2 : 1));
    const tiers = [];
    for (let step = 1; step <= maxStep; step++) {
      const pe = step + 1 + extraPe;
      const totalBonus = step * 5;
      const options = [];
      for (let atk = totalBonus; atk >= 0; atk -= 5) {
        const dmg = totalBonus - atk;
        const parts = [];
        if (atk > 0) parts.push(`+${atk} Ataque`);
        if (dmg > 0) parts.push(`+${dmg} Dano`);
        options.push({ atk, dmg, label: parts.join(' e ') });
      }
      tiers.push({ pe, totalBonus, options });
    }

    const htmlBody = tiers.map(t => {
      const canAfford = (char.currentPe || 0) >= t.pe;
      const btns = t.options.map(o => `
        <button type="button" class="btn-cris-secondary btn-pow-opt"
          data-pe="${t.pe}" data-atk="${o.atk}" data-dmg="${o.dmg}" data-label="${o.label}"
          ${canAfford ? '' : 'disabled'}
          style="padding:7px 12px;font-size:12px;${canAfford ? 'border-color:rgba(236,194,70,0.45);color:#f6df90;' : 'opacity:0.4;cursor:not-allowed;'}">
          ⚡ ${o.label}
        </button>
      `).join('');
      return `
        <div style="background:rgba(15,20,30,0.7);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:10px 12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;">
            <strong style="color:#ecc246;">Bônus Total +${t.totalBonus}</strong>
            <span style="color:${canAfford ? '#00daf3' : '#ff6b6b'};font-weight:700;">Custo: ${t.pe} PE</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">${btns}</div>
        </div>
      `;
    }).join('');

    openChoiceModal({
      id: 'modal-power-choice',
      title: `⚡ ATAQUE ESPECIAL (NEX ${nexNum}%)`,
      subtitle: `Escolha como distribuir o bônus para o seu <strong>próximo ataque</strong> (PE atual: <strong>${char.currentPe}/${char.maxPe}</strong>).`,
      htmlBody,
      onMount: (modal, closeFn) => {
        modal.querySelectorAll('.btn-pow-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const pe = parseInt(btn.dataset.pe, 10) || 0;
            const atk = parseInt(btn.dataset.atk, 10) || 0;
            const dmg = parseInt(btn.dataset.dmg, 10) || 0;
            const lbl = btn.dataset.label || '';
            if (!spendCharacterPe(char, pe, 'Ataque Especial', ctx)) return;
            armAttackBuff(char, { attackBonus: atk, damageBonus: dmg, label: `Ataque Especial (${lbl})` }, ctx);
            closeFn();
            ctx?.showToast?.(`⚡ ${char.name} armou Ataque Especial`, `${lbl} (-${pe} PE) no próximo ataque`);
          });
        });
      }
    });
  }

  function openTecnicaSecretaModal(char, condMods, ctx) {
    const isSublime = charHasPower(char, 'tecnica sublime');
    const basePe = isSublime ? 1 : 2;
    const pe = basePe + (condMods?.extraPeCost || 0);
    const canAfford = (char.currentPe || 0) >= pe;

    const opts = [
      { id: 'destruidor', label: 'Destruidor (+1x Crítico)', critMult: 1, critRange: 0, extraDice: '', dmgBonus: 0, msg: '+1x no multiplicador crítico' },
      { id: 'letal', label: 'Letal (+2 Margem de Ameaça)', critMult: 0, critRange: 2, extraDice: '', dmgBonus: 0, msg: '+2 na margem de ameaça' },
      { id: 'amplo', label: 'Amplo (Alcance +1 passo / Adjacentes)', critMult: 0, critRange: 0, extraDice: '', dmgBonus: 0, msg: 'Atinge alvos adjacentes / +1 passo de alcance' },
      { id: 'poderoso', label: 'Poderoso (+2 Dano / Ignora RD parcial)', critMult: 0, critRange: 0, extraDice: '', dmgBonus: 4, msg: '+4 de dano com arma favorita' }
    ];
    if (isSublime) {
      opts.push({ id: 'sublime_let', label: 'Sublime: Crítico Letal (+2 Margem e +1x Crít)', critMult: 1, critRange: 2, extraDice: '', dmgBonus: 0, msg: '+2 margem e +1x multiplicador' });
    }

    const htmlBody = `
      <div style="background:rgba(15,20,30,0.7);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:10px 12px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:12px;">
          <strong style="color:#ecc246;">${isSublime ? 'Técnica Sublime (NEX 65%)' : 'Técnica Secreta (NEX 40%)'}</strong>
          <span style="color:${canAfford ? '#00daf3' : '#ff6b6b'};font-weight:700;">Custo: ${pe} PE</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${opts.map((o, idx) => `
            <button type="button" class="btn-cris-secondary btn-ts-opt" data-idx="${idx}" ${canAfford ? '' : 'disabled'}
              style="text-align:left;padding:8px 12px;font-size:12px;${canAfford ? 'border-color:rgba(236,194,70,0.4);color:#f6df90;' : 'opacity:0.4;'}">
              ⚡ ${o.label}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    openChoiceModal({
      id: 'modal-power-choice',
      title: `⚡ ${isSublime ? 'TÉCNICA SUBLIME' : 'TÉCNICA SECRETA'}`,
      subtitle: `Aplique um efeito especial na sua arma favorita para o <strong>próximo ataque</strong> (PE atual: <strong>${char.currentPe}/${char.maxPe}</strong>).`,
      htmlBody,
      onMount: (modal, closeFn) => {
        modal.querySelectorAll('.btn-ts-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const o = opts[parseInt(btn.dataset.idx, 10)];
            if (!spendCharacterPe(char, pe, 'Técnica Secreta', ctx)) return;
            armAttackBuff(char, {
              critMultBonus: o.critMult,
              critRangeBonus: o.critRange,
              damageBonus: o.dmgBonus,
              extraDamageDice: o.extraDice,
              label: `Técnica Secreta (${o.label})`
            }, ctx);
            closeFn();
            ctx?.showToast?.(`⚡ ${char.name} armou Técnica Secreta`, `${o.msg} (-${pe} PE)`);
          });
        });
      }
    });
  }

  function openPeritoModal(char, condMods, ctx) {
    const nexNum = getNexNumber(char);
    const extraPe = condMods?.extraPeCost || 0;
    const tiers = [
      { minNex: 5, pe: 2 + extraPe, die: '1d6', label: 'Perito Básico (+1d6)' },
      { minNex: 25, pe: 3 + extraPe, die: '1d8', label: 'Perito Veterano (+1d8)' },
      { minNex: 55, pe: 4 + extraPe, die: '1d10', label: 'Perito Expert (+1d10)' },
      { minNex: 85, pe: 5 + extraPe, die: '1d12', label: 'Perito Mestre (+1d12)' }
    ].filter(t => nexNum >= t.minNex);

    const htmlBody = `
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${tiers.map((t, idx) => {
          const canAfford = (char.currentPe || 0) >= t.pe;
          return `
            <button type="button" class="btn-cris-secondary btn-perito-opt" data-idx="${idx}" ${canAfford ? '' : 'disabled'}
              style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;font-size:12.5px;${canAfford ? 'border-color:rgba(0,218,243,0.4);color:#8aefff;' : 'opacity:0.4;'}">
              <span>⚡ ${t.label}</span>
              <strong>${t.pe} PE</strong>
            </button>
          `;
        }).join('')}
      </div>
    `;

    openChoiceModal({
      id: 'modal-power-choice',
      title: `⚡ PERITO (NEX ${nexNum}%)`,
      subtitle: `O dado bônus será rolado e somado automaticamente no seu <strong>próximo teste de perícia</strong> (PE atual: <strong>${char.currentPe}/${char.maxPe}</strong>).`,
      htmlBody,
      onMount: (modal, closeFn) => {
        modal.querySelectorAll('.btn-perito-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = tiers[parseInt(btn.dataset.idx, 10)];
            if (!spendCharacterPe(char, t.pe, 'Perito', ctx)) return;
            armSkillBuff(char, { bonusDiceFormula: t.die, label: `Perito (+${t.die})` }, ctx);
            closeFn();
            ctx?.showToast?.(`⚡ ${char.name} armou Perito`, `+${t.die} (-${t.pe} PE) no próximo teste de perícia`);
          });
        });
      }
    });
  }

  function openPoderDoFlageloModal(char, ctx) {
    const opts = [1, 2, 3, 4, 5].map(peGain => ({ peGain, pvCost: peGain * 2 }));
    const htmlBody = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${opts.map((o, idx) => {
          const canPay = (char.currentPv || 0) > o.pvCost;
          return `
            <button type="button" class="btn-cris-secondary btn-flagelo-opt" data-idx="${idx}" ${canPay ? '' : 'disabled'}
              style="padding:8px 14px;font-size:12.5px;${canPay ? 'border-color:rgba(255,77,77,0.45);color:#ff9b9b;' : 'opacity:0.4;'}">
              🩸 -${o.pvCost} PV → +${o.peGain} PE
            </button>
          `;
        }).join('')}
      </div>
    `;
    openChoiceModal({
      id: 'modal-power-choice',
      title: '🩸 PODER DO FLAGELO',
      subtitle: `Pague <strong>2 PV para ganhar 1 PE</strong> temporário/imediato (PV atual: <strong>${char.currentPv}/${char.maxPv}</strong>).`,
      htmlBody,
      onMount: (modal, closeFn) => {
        modal.querySelectorAll('.btn-flagelo-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const o = opts[parseInt(btn.dataset.idx, 10)];
            if ((char.currentPv || 0) <= o.pvCost) return;
            char.currentPv -= o.pvCost;
            char.hp = char.currentPv;
            char.currentPe = Math.min((char.maxPe || 0) + o.peGain, (char.currentPe || 0) + o.peGain);
            char.pe = char.currentPe;
            ctx?.renderVitals?.();
            ctx?.broadcastVitals?.();
            ctx?.saveChar?.();
            closeFn();
            ctx?.showToast?.(`🩸 ${char.name} usou Poder do Flagelo`, `-${o.pvCost} PV convertidos em +${o.peGain} PE`);
          });
        });
      }
    });
  }

  /**
   * Registro completo de habilidades ativas, curas e passivas do sistema.
   */
  const ABILITY_HANDLERS = [
    // --- MODAIS DE ESCOLHA ---
    { match: ['ataque especial'], run: (c, p, cm, ctx) => { openAtaqueEspecialModal(c, cm, ctx); return { handled: true, modalOpened: true }; } },
    { match: ['tecnica secreta', 'tecnica sublime'], run: (c, p, cm, ctx) => { openTecnicaSecretaModal(c, cm, ctx); return { handled: true, modalOpened: true }; } },
    { match: ['perito'], exclude: ['explosivo'], run: (c, p, cm, ctx) => { openPeritoModal(c, cm, ctx); return { handled: true, modalOpened: true }; } },
    { match: ['poder do flagelo'], run: (c, p, cm, ctx) => { openPoderDoFlageloModal(c, ctx); return { handled: true, modalOpened: true }; } },

    // --- BUFFS DE PRÓXIMO ATAQUE ---
    { match: ['mao pesada'], pe: 0, type: 'attack', buff: () => ({ meleeDamageBonus: 2 }), label: 'Mão Pesada (+2 Dano CaC)' },
    { match: ['ataque furtivo'], pe: 1, type: 'attack', buff: (c) => {
      const n = getNexNumber(c);
      const dice = n >= 99 ? '4d6' : (n >= 65 ? '3d6' : (n >= 40 ? '2d6' : '1d6'));
      return { extraDamageDice: dice, _dynLabel: `Ataque Furtivo (+${dice})` };
    }},
    { match: ['assassinar'], pe: 3, type: 'attack', buff: (c) => {
      const n = getNexNumber(c);
      const dice = n >= 99 ? '4d6' : (n >= 65 ? '3d6' : '2d6');
      return { extraDamageDice: dice, critRangeBonus: 2, _dynLabel: `Assassinar (+${dice}, +2 Margem)` };
    }},
    { match: ['ataque extra'], pe: 2, type: 'attack', buff: () => ({ attackBonus: 0 }), label: 'Ataque Extra (Ação adicional armada)' },
    { match: ['revidar'], pe: 2, type: 'attack', buff: () => ({ attackBonus: 0 }), label: 'Revidar (Contra-ataque armado)' },
    { match: ['forca opressora'], pe: 1, type: 'attack', buff: () => ({ meleeDamageBonus: 0 }), label: 'Força Opressora (Derrubar/Empurrar ao acertar)' },
    { match: ['potencia maxima'], pe: 5, type: 'attack', buff: () => ({ maxDamage: true }), label: 'Potência Máxima (Dano máximo no CaC)' },
    { match: ['disparo letal'], pe: 2, type: 'attack', buff: () => ({ critRangeBonus: 2 }), label: 'Disparo Letal (+2 Margem de Ameaça)' },
    { match: ['disparo impactante'], pe: 2, type: 'attack', buff: () => ({ rangedDamageBonus: 0 }), label: 'Disparo Impactante (Empurrar/Derrubar no disparo)' },
    { match: ['atirar para matar'], pe: 5, type: 'attack', buff: () => ({ maxDamage: true }), label: 'Atirar para Matar (Dano máximo em crítico)' },
    { match: ['combater com duas armas'], pe: 0, type: 'attack', buff: () => ({ attackDice: -1 }), label: 'Duas Armas (-1d20 por ataque extra)' },
    { match: ['combate defensivo'], pe: 0, type: 'attack', buff: (c) => {
      c._tempDefenseBonus = (c._tempDefenseBonus || 0) + 5;
      return { attackDice: -1 };
    }, label: 'Combate Defensivo (+5 Defesa, -1d20 ataque)' },
    { match: ['golpe demolidor'], pe: 1, type: 'attack', buff: () => ({ extraDamageDice: '2d6' }), label: 'Golpe Demolidor (+2d6 vs objetos/RD)' },
    { match: ['segurar o gatilho'], pe: 2, type: 'attack', buff: () => ({ attackBonus: 0 }), label: 'Segurar o Gatilho (Disparo consecutivo)' },
    { match: ['ataque de oportunidade'], pe: 1, type: 'attack', buff: () => ({ attackBonus: 0 }), label: 'Ataque de Oportunidade (Reação)' },
    { match: ['lamina maldita'], pe: 1, type: 'attack', buff: (c) => {
      const intV = getAttrVal(c, 'INT');
      return { attackBonus: Math.max(0, intV - getAttrVal(c, 'FOR')), label: 'Lâmina Maldita' };
    }, label: 'Lâmina Maldita (Conjuração marcial)' },
    { match: ['arma de sangue'], pe: 1, type: 'attack', buff: () => ({ extraDamageDice: '1d6' }), label: 'Arma de Sangue (+1d6 Sangue)' },
    { match: ['sangue fervente'], pe: 2, type: 'attack', buff: () => ({ attackBonus: 2, damageBonus: 2 }), label: 'Sangue Fervente (+2 Ataque e +2 Dano)' },
    { match: ['pancada forte'], pe: 2, type: 'attack', buff: () => ({ extraDamageDice: '1d8' }), label: 'Pancada Forte (+1d8 Dano CaC)' },
    { match: ['atacar das sombras'], pe: 2, type: 'attack', buff: () => ({ extraDamageDice: '2d6' }), label: 'Atacar das Sombras (+2d6 Dano)' },
    { match: ['valentao'], pe: 0, type: 'attack', buff: () => ({ attackBonus: 2, damageBonus: 2 }), label: 'Valentão (+2 Ataque e +2 Dano)' },
    { match: ['caminho para forca'], pe: 1, type: 'attack', buff: () => ({ critRangeBonus: 2 }), label: 'Caminho para Forca (+2 Margem)' },
    { match: ['sem tempo, irmao', 'sem tempo irmao'], pe: 1, type: 'attack', buff: () => ({ attackBonus: 2 }), label: 'Sem Tempo, Irmão (+2 Ataque rápido)' },
    { match: ['tiro de cobertura'], pe: 1, type: 'attack', buff: () => ({ attackBonus: 0 }), label: 'Tiro de Cobertura (-5 no próximo ataque alvo)' },
    { match: ['espreitar da besta'], pe: 2, type: 'attack', buff: () => ({ attackDice: 1 }), label: 'Espreitar da Besta (+1d20)' },
    { match: ['instintos sanguinarios'], pe: 2, type: 'attack', buff: () => ({ damageBonus: 5 }), label: 'Instintos Sanguinários (+5 Dano)' },

    // --- BUFFS DE PRÓXIMA PERÍCIA ---
    { match: ['ecletico'], pe: 2, type: 'skill', buff: () => ({ allowUntrained: true }), label: 'Eclético (Rolar sem penalidade de treino)' },
    { match: ['empenho'], pe: 1, type: 'skill', buff: (c) => {
      armAttackBuff(c, { attackBonus: 2, label: 'Empenho (+2 Ataque)' });
      return { skillBonus: 2 };
    }, label: 'Empenho (+2 no próximo teste)' },
    { match: ['conhecimento aplicado'], pe: 2, type: 'skill', buff: () => ({ overrideAttr: 'INT' }), label: 'Conhecimento Aplicado (Usa INT)' },
    { match: ['engenhosidade'], pe: 2, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Engenhosidade (+5 Perícia)' },
    { match: ['eloquencia'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Eloquência (+5 Social)' },
    { match: ['discurso motivador'], pe: 4, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Discurso Motivador (+1d20 cena)' },
    { match: ['manipular entropia'], pe: 2, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Manipular Entropia (+1d20)' },
    { match: ['afortunado'], pe: 0, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Afortunado (+1d20 re-rolagem)' },
    { match: ['causalidade fortuita'], pe: 2, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Causalidade Fortuita (+5)' },
    { match: ['valer-se do caos', 'valer se do caos'], pe: 1, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Valer-se do Caos (+1d20)' },
    { match: ['percepcao paranormal'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Percepção Paranormal (+5)' },
    { match: ['sensitivo'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Sensitivo (+5 Intuição/Social)' },
    { match: ['visao do oculto'], pe: 0, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Visão do Oculto (+5 Percepção)' },
    { match: ['olhar sinistro'], pe: 1, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Olhar Sinistro (+1d20)' },
    { match: ['sentido premonitorio'], pe: 2, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Sentido Premonitório (+1d20)' },
    { match: ['deixe os sussurros guiarem'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Sussurros (+5 Investigação/Percepção)' },
    { match: ['primeira impressao'], pe: 0, type: 'skill', buff: () => ({ skillDice: 2 }), label: 'Primeira Impressão (+2d20 Social)' },
    { match: ['presteza atletica'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Presteza Atlética (+5 Atletismo)' },
    { match: ['na trilha certa'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Na Trilha Certa (+5 Investigação)' },
    { match: ['carteirada'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Carteirada (+5 Autoridade)' },
    { match: ['o sorriso'], pe: 2, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'O Sorriso (+1d20 Social)' },
    { match: ['metodo investigativo'], pe: 2, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Método Investigativo (+5)' },
    { match: ['conhecimento pratico'], pe: 1, type: 'skill', buff: () => ({ overrideAttr: 'INT' }), label: 'Conhecimento Prático (Usa INT)' },
    { match: ['leitor contumaz', 'rato de biblioteca', 'a forca do saber'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Erudição (+5 em Perícia)' },
    { match: ['solucoes improvisadas'], pe: 2, type: 'skill', buff: () => ({ allowUntrained: true }), label: 'Soluções Improvisadas (Sem treino)' },
    { match: ['leitura fria'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Leitura Fria (+5 Intuição)' },
    { match: ['maos firmes'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Mãos Firmes (+5 Crime/Furtividade)' },
    { match: ['flashback'], pe: 2, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Flashback (+5 Memória/Conhecimento)' },
    { match: ['remoer memorias'], pe: 1, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Remoer Memórias (+1d20)' },
    { match: ['esperto', 'entendido'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 2 }), label: 'Esperto / Entendido (+2 Perícia)' },
    { match: ['identificacao paranormal'], pe: 0, type: 'skill', buff: () => ({ skillBonus: 10 }), label: 'Identificação Paranormal (+10 Ocultismo)' },
    { match: ['camuflar ocultismo'], pe: 2, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Camuflar Ocultismo (+5)' },
    { match: ['guiado pelo paranormal'], pe: 2, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Guiado pelo Paranormal (+1d20)' },
    { match: ['interrogador'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Interrogador (+5 Intimidação)' },
    { match: ['mentiroso nato'], pe: 0, type: 'skill', buff: () => ({ skillDice: 1 }), label: 'Mentiroso Nato (+1d20 Enganação)' },
    { match: ['detector de mentiras'], pe: 1, type: 'skill', buff: () => ({ skillBonus: 5 }), label: 'Detector de Mentiras (+5 Intuição)' },

    // --- BUFFS DE RITUAL ---
    { match: ['ampliar ritual'], pe: 2, type: 'ritual', buff: () => ({ extraRange: true }), label: 'Ampliar Ritual (+1 passo de alcance/área)' },
    { match: ['acelerar ritual'], pe: 4, type: 'ritual', buff: () => ({ fastCast: true }), label: 'Acelerar Ritual (Conjuração ação livre)' },
    { match: ['anular ritual'], pe: 0, type: 'ritual', buff: () => ({ dcBonus: 0 }), label: 'Anular Ritual (Contramágica armada)' },
    { match: ['ritual predileto'], pe: 0, type: 'ritual', buff: () => ({ peDiscount: 1 }), label: 'Ritual Predileto (-1 PE)' },
    { match: ['mestre em elemento'], pe: 0, type: 'ritual', buff: () => ({ peDiscount: 1 }), label: 'Mestre em Elemento (-1 PE)' },
    { match: ['sincronia paranormal', 'tracado conjuratorio', 'dominio esoterico'], pe: 1, type: 'ritual', buff: () => ({ dcBonus: 2 }), label: 'Conjuração Potencializada (+2 DT)' },

    // --- CURAS / DEFESA / AÇÕES IMEDIATAS ---
    { match: ['paramedico', 'equipe de trauma', 'resgate', 'reanimacao'], pe: 2, type: 'instant', runInstant: (c, p) => {
      const n = normText(p.name);
      const dice = n.includes('equipe') ? '5d10' : '2d10';
      const r = rollDiceFormula(dice);
      const maxPv = c.maxPv || c.max_hp || 20;
      c.currentPv = Math.min(maxPv, (c.currentPv ?? c.hp ?? 0) + r.total);
      c.hp = c.currentPv;
      return `Curou +${r.total} PV (${dice}: [${r.rolls.join(', ')}])`;
    }},
    { match: ['terapia', 'palavras-chave', 'reprogramacao mental', 'palavras de devocao'], pe: 2, type: 'instant', runInstant: (c) => {
      const pre = Math.max(0, getAttrVal(c, 'PRE'));
      const r = rollDiceFormula(`1d6+${pre}`);
      const maxSan = c.maxSan || c.max_san || 20;
      c.currentSan = Math.min(maxSan, (c.currentSan ?? c.san ?? 0) + r.total);
      c.san = c.currentSan;
      return `Recuperou +${r.total} SAN (1d6+${pre}: [${r.rolls.join(', ')}])`;
    }},
    { match: ['sangue vivo'], pe: 0, type: 'instant', runInstant: (c) => {
      const r = rollDiceFormula('1d4');
      const maxPv = c.maxPv || c.max_hp || 20;
      c.currentPv = Math.min(maxPv, (c.currentPv ?? c.hp ?? 0) + r.total);
      c.hp = c.currentPv;
      return `Regeneração: +${r.total} PV (1d4)`;
    }},
    { match: ['campo protetor'], pe: 1, type: 'instant', runInstant: (c) => {
      c._tempDefenseBonus = (c._tempDefenseBonus || 0) + 5;
      return '+5 Defesa na esquiva/reação ativado';
    }},
    { match: ['surto temporal'], pe: 3, type: 'instant', runInstant: () => 'Concedeu 1 Ação Padrão extra neste turno!' },
    { match: ['surto de adrenalina'], pe: 5, type: 'instant', runInstant: () => 'Concedeu 1 Ação Padrão extra neste turno!' },
    { match: ['duro de matar'], pe: 2, type: 'instant', runInstant: () => 'Dano sofrido reduzido à metade!' },
    { match: ['cai dentro'], pe: 1, type: 'instant', runInstant: () => 'Provocação tática armada (-1d20 nos inimigos contra aliados)' },
    { match: ['abracar a dor', 'absorver agonia', 'escapar da morte', 'encarar a morte', 'engolir o choro'], pe: 1, type: 'instant', runInstant: () => 'Resistência paranormal / sobrevivência ativada' },
    { match: ['antecipar vitalidade'], pe: 2, type: 'instant', runInstant: (c) => {
      const r = rollDiceFormula('2d6');
      c.tempPv = (c.tempPv || 0) + r.total;
      return `+${r.total} PV Temporários (2d6)`;
    }},

    // --- PASSIVAS CONFIRMADAS (JÁ APLICADAS NA FICHA) ---
    { match: ['sangue de ferro'], type: 'passive', desc: '+2 PV por 5% de NEX (já aplicado no PV Máximo)' },
    { match: ['casca grossa'], type: 'passive', desc: (c) => `+1 PV/5% NEX (já aplicado) e soma +${getAttrVal(c, 'VIG')} (VIG) na RD ao Bloquear` },
    { match: ['reflexos defensivos'], type: 'passive', desc: '+2 em Defesa e testes de resistência (já aplicado)' },
    { match: ['golpe pesado'], type: 'passive', desc: '+1 dado de dano base em armas corpo a corpo (já aplicado na Bancada/Ficha)' },
    { match: ['a favorita'], type: 'passive', desc: 'Categoria da arma favorita reduzida (já aplicado na Bancada/Arsenal)' },
    { match: ['potencial aprimorado', 'calejado', 'vitalidade reforcada', 'vontade inabalavel', 'personalidade esoterica', 'dedicacao', 'cicatrizes psicologicas'], type: 'passive', desc: 'Bônus permanente de PV/PE/SAN já aplicado na ficha' },
    { match: ['tiro certeiro', 'mira de elite', 'balistica avancada', 'ninja urbano', 'tecnica letal', 'golpe de sorte', 'maquina de matar'], type: 'passive', desc: 'Modificador passivo já aplicado automaticamente nos ataques' },
    { match: ['iniciativa aprimorada', 'sentido tatico', 'mente sa', 'acrobatico', 'atletico', 'sorrateiro', 'observador', 'persuasivo', 'rato de computador', 'as do volante', 'especialista em emergencias', 'pesquisador cientifico', 'informado', 'dedos ageis'], type: 'passive', desc: 'Bônus passivo já aplicado automaticamente na rolagem da perícia' },
    { match: ['inventario otimizado', 'inventario organizado', 'mochileiro', 'mascate', 'remendao', 'ferramentas paranormais', 'mochila de utilidades'], type: 'passive', desc: 'Redução de categoria / carga extra já aplicada automaticamente' },
    { match: ['precognicao', 'patrulha', 'mobilidade acrobatica', 'protecao pesada', 'tanque de guerra'], type: 'passive', desc: 'Bônus passivo de Defesa/Deslocamento já aplicado na ficha' },
    { match: ['gatuno', 'rituais eficientes', 'ritual potente', 'especialista em elemento', 'escolhido pelo outro lado'], type: 'passive', desc: 'Efeito passivo de perícias/rituais já ativo na ficha' }
  ];

  function findRuleForPower(power) {
    const n = normText(power?.name || '');
    for (const rule of ABILITY_HANDLERS) {
      if (rule.exclude && rule.exclude.some(ex => n.includes(ex))) continue;
      if (rule.match.some(kw => n.includes(kw))) return rule;
    }
    return null;
  }

  /**
   * Fallback inteligente para habilidades customizadas/homebrew com base na descrição.
   */
  function runDescriptionFallback(char, power, condMods, ctx) {
    const desc = stripHtml(power?.description || power?.desc || '');
    const cost = extractPeCost(power, condMods);
    if (cost.total > 0 && !spendCharacterPe(char, cost.total, power.name, ctx)) {
      return { handled: false };
    }

    const peNote = cost.total > 0 ? ` (-${cost.total} PE)` : '';
    const dmgMatch = desc.match(/\+(\d+)\s*(?:em\s+rolagens\s+de\s+dano|de\s+dano|no\s+dano)/i);
    const atkMatch = desc.match(/\+(\d+)\s*(?:em\s+testes?\s+de\s+ataque|no\s+ataque)/i);
    const diceDmgMatch = desc.match(/\+(\d+d\d+)\s*(?:de\s+dano|no\s+dano)/i);
    const healMatch = desc.match(/(?:recupera|cura)\s+(\d+d\d+(?:\+\d+)?)\s*(?:PV|pontos\s+de\s+vida)/i);
    const sanMatch = desc.match(/(?:recupera|cura)\s+(\d+d\d+(?:\+\d+)?)\s*(?:SAN|sanidade)/i);
    const defMatch = desc.match(/\+(\d+)\s*(?:em|na)\s+defesa/i);

    if (healMatch) {
      const r = rollDiceFormula(healMatch[1]);
      const maxPv = char.maxPv || char.max_hp || 20;
      char.currentPv = Math.min(maxPv, (char.currentPv ?? char.hp ?? 0) + r.total);
      char.hp = char.currentPv;
      ctx?.renderVitals?.();
      ctx?.broadcastVitals?.();
      ctx?.saveChar?.();
      return { handled: true, spentPe: cost.total, toastSub: `Curou +${r.total} PV${peNote}` };
    }
    if (sanMatch) {
      const r = rollDiceFormula(sanMatch[1]);
      const maxSan = char.maxSan || char.max_san || 20;
      char.currentSan = Math.min(maxSan, (char.currentSan ?? char.san ?? 0) + r.total);
      char.san = char.currentSan;
      ctx?.renderVitals?.();
      ctx?.broadcastVitals?.();
      ctx?.saveChar?.();
      return { handled: true, spentPe: cost.total, toastSub: `Recuperou +${r.total} SAN${peNote}` };
    }
    if (dmgMatch || atkMatch || diceDmgMatch) {
      const atkB = atkMatch ? parseInt(atkMatch[1], 10) : 0;
      const dmgB = dmgMatch ? parseInt(dmgMatch[1], 10) : 0;
      const extraD = diceDmgMatch ? diceDmgMatch[1] : '';
      armAttackBuff(char, {
        attackBonus: atkB,
        damageBonus: dmgB,
        extraDamageDice: extraD,
        label: `${power.name}`
      }, ctx);
      return { handled: true, spentPe: cost.total, toastSub: `Armado no próximo ataque${peNote}` };
    }
    if (defMatch) {
      const defB = parseInt(defMatch[1], 10) || 0;
      char._tempDefenseBonus = (char._tempDefenseBonus || 0) + defB;
      return { handled: true, spentPe: cost.total, toastSub: `+${defB} Defesa temporária${peNote}` };
    }

    return {
      handled: true,
      spentPe: cost.total,
      toastSub: cost.total > 0 ? `Gastou ${cost.total} PE` : 'Habilidade ativada'
    };
  }

  /**
   * Ponto principal de ativação de qualquer poder/habilidade na ficha.
   */
  function activatePower(char, power, condMods = { extraPeCost: 0 }, ctx = {}) {
    if (!char || !power) return { handled: false };
    const rule = findRuleForPower(power);
    if (!rule) {
      return runDescriptionFallback(char, power, condMods, ctx);
    }

    if (typeof rule.run === 'function') {
      return rule.run(char, power, condMods, ctx);
    }

    if (rule.type === 'passive') {
      const descMsg = typeof rule.desc === 'function' ? rule.desc(char) : rule.desc;
      return { handled: true, spentPe: 0, toastSub: descMsg };
    }

    const cost = extractPeCost(power, condMods, rule.pe !== undefined ? rule.pe : null);
    if (cost.total > 0 && !spendCharacterPe(char, cost.total, power.name, ctx)) {
      return { handled: false };
    }
    const peNote = cost.total > 0 ? ` (-${cost.total} PE)` : '';

    if (rule.type === 'attack') {
      const payload = typeof rule.buff === 'function' ? rule.buff(char) : (rule.buff || {});
      const lbl = payload._dynLabel || rule.label || power.name;
      armAttackBuff(char, { ...payload, label: lbl }, ctx);
      return { handled: true, spentPe: cost.total, toastSub: `${lbl} armado${peNote}` };
    }

    if (rule.type === 'skill') {
      const payload = typeof rule.buff === 'function' ? rule.buff(char) : (rule.buff || {});
      const lbl = payload._dynLabel || rule.label || power.name;
      armSkillBuff(char, { ...payload, label: lbl }, ctx);
      return { handled: true, spentPe: cost.total, toastSub: `${lbl} armado${peNote}` };
    }

    if (rule.type === 'ritual') {
      const payload = typeof rule.buff === 'function' ? rule.buff(char) : (rule.buff || {});
      armRitualBuff(char, { ...payload, label: rule.label || power.name });
      return { handled: true, spentPe: cost.total, toastSub: `${rule.label || power.name} armado${peNote}` };
    }

    if (rule.type === 'instant' && typeof rule.runInstant === 'function') {
      const msg = rule.runInstant(char, power);
      ctx?.renderVitals?.();
      ctx?.renderDefenses?.();
      ctx?.broadcastVitals?.();
      ctx?.saveChar?.();
      return { handled: true, spentPe: cost.total, toastSub: `${msg}${peNote}` };
    }

    return { handled: true, spentPe: cost.total, toastSub: `Ativado${peNote}` };
  }

  return {
    extractPeCost,
    activatePower,
    getPassiveAttackModifiers,
    getPassiveSkillModifiers,
    armAttackBuff,
    armSkillBuff,
    armRitualBuff,
    rollDiceFormula
  };
});
