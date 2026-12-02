/**
 * mobile-polish.js — Etapa 7 (Ordo Realitas VTT)
 * -------------------------------------------------------------------------
 * 1. Bottom-Sheets deslizantes (Swipe-to-Close) para modais no mobile (<= 900px).
 * 2. Helper de Estado da Membrana (Intacta / Estável / Danificada / Arruinada / Rompida).
 * 3. Helper de Auras Elementais de Afinidade & Rituais Sustentados.
 */
(function () {
  'use strict';

  const MEMBRANE_STATES = {
    intacta: {
      id: 'intacta',
      label: 'Intacta',
      short: 'Intacta',
      icon: '🛡️',
      color: '#38bdf8',
      desc: 'A realidade está firme. Rituais operam normalmente sem anomalias ambientais.'
    },
    estavel: {
      id: 'estavel',
      label: 'Estável',
      short: 'Estável',
      icon: '🌀',
      color: '#94a3b8',
      desc: 'Estado padrão da Membrana na maioria das cidades.'
    },
    danificada: {
      id: 'danificada',
      label: 'Danificada',
      short: 'Danificada',
      icon: '⚠️',
      color: '#f59e0b',
      desc: 'Sinais sutis do Outro Lado: temperaturas caem, sombras se alongam e criaturas surgem.'
    },
    arruinada: {
      id: 'arruinada',
      label: 'Arruinada',
      short: 'Arruinada',
      icon: '🩸',
      color: '#ef4444',
      desc: 'O Outro Lado vaza pela realidade. Rituais e manifestações ficam intensificados.'
    },
    rompida: {
      id: 'rompida',
      label: 'Rompida',
      short: 'Rompida',
      icon: '💀',
      color: '#c084fc',
      desc: 'Colapso total da Membrana. A realidade e o Outro Lado colidem abertamente.'
    }
  };

  const ELEMENT_AURAS = {
    sangue: {
      primary: '#ef4444',
      secondary: 'rgba(220, 38, 38, 0.24)',
      glow: 'rgba(239, 68, 68, 0.55)',
      label: 'Sangue'
    },
    morte: {
      primary: '#94a3b8',
      secondary: 'rgba(15, 23, 42, 0.45)',
      glow: 'rgba(148, 163, 184, 0.50)',
      label: 'Morte'
    },
    energia: {
      primary: '#a855f7',
      secondary: 'rgba(34, 211, 238, 0.22)',
      glow: 'rgba(168, 85, 247, 0.55)',
      label: 'Energia'
    },
    conhecimento: {
      primary: '#f5c451',
      secondary: 'rgba(245, 196, 81, 0.22)',
      glow: 'rgba(245, 196, 81, 0.55)',
      label: 'Conhecimento'
    },
    medo: {
      primary: '#e2e8f0',
      secondary: 'rgba(226, 232, 240, 0.18)',
      glow: 'rgba(248, 250, 252, 0.50)',
      label: 'Medo'
    }
  };

  function normalizeElementKey(raw) {
    if (!raw) return null;
    const s = String(raw).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    if (s.includes('sangue')) return 'sangue';
    if (s.includes('morte')) return 'morte';
    if (s.includes('energia')) return 'energia';
    if (s.includes('conhecimento')) return 'conhecimento';
    if (s.includes('medo')) return 'medo';
    return null;
  }

  function getElementAura(rawElement) {
    const key = normalizeElementKey(rawElement);
    return key ? ELEMENT_AURAS[key] : null;
  }

  function applyMembraneStateDOM(stateKey) {
    const normalized = MEMBRANE_STATES[stateKey] ? stateKey : 'estavel';
    const meta = MEMBRANE_STATES[normalized];
    document.body.dataset.membrane = normalized;
    const vp = document.getElementById('viewport-container');
    if (vp) vp.dataset.membrane = normalized;

    const sel = document.getElementById('membrane-state-select');
    if (sel && sel.value !== normalized) sel.value = normalized;

    const pill = document.getElementById('membrane-state-pill');
    if (pill) {
      pill.textContent = `${meta.icon} Membrana: ${meta.short}`;
      pill.title = meta.desc;
      pill.style.borderColor = meta.color;
    }
    return meta;
  }

  /**
   * Habilita arrastar para baixo (Swipe-to-Close) nos modais que viram Bottom-Sheets no mobile (<= 900px).
   */
  const SHEET_SELECTORS = [
    '.token-conditions-modal-content',
    '.cris-grimoire-modal',
    '.arsenal-modal-window',
    '.enigma-modal-window',
    '.enigma-modal-card'
  ].join(', ');

  function findCloseButtonForSheet(sheetEl) {
    const overlay = sheetEl.closest('.modal-overlay, .modal-dialog, .enigma-modal-overlay, .enigma-modal-backdrop, .token-conditions-modal-overlay, .cris-grimoire-overlay, .arsenal-modal-overlay') || sheetEl.parentElement;
    if (!overlay) return null;
    return overlay.querySelector('[id*="close"], .modal-close-btn, .enigma-modal-close, .btn-close-modal, .tcm-close');
  }

  function closeSheetOverlay(sheetEl) {
    const closeBtn = findCloseButtonForSheet(sheetEl);
    if (closeBtn && typeof closeBtn.click === 'function') {
      closeBtn.click();
      return;
    }
    const overlay = sheetEl.closest('.modal-overlay, .modal-dialog, .enigma-modal-overlay, .enigma-modal-backdrop, .token-conditions-modal-overlay, .cris-grimoire-overlay, .arsenal-modal-overlay');
    if (overlay) {
      if (overlay.classList.contains('enigma-modal-backdrop') || overlay.classList.contains('modal-dialog')) {
        overlay.classList.remove('is-open', 'open', 'active', 'visible');
      } else {
        overlay.style.display = 'none';
        overlay.classList.remove('is-open', 'open', 'active', 'visible');
      }
    }
  }

  function initMobileBottomSheetSwipe() {
    let activeSheet = null;
    let startY = 0;
    let currentDy = 0;
    let tracking = false;

    document.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 900) return;
      if (!e.touches || e.touches.length !== 1) return;
      const sheet = e.target.closest(SHEET_SELECTORS);
      if (!sheet) return;

      // Só inicia swipe se o toque começar no topo/cabeçalho do sheet ou se o scroll interno estiver em 0
      const rect = sheet.getBoundingClientRect();
      const touchY = e.touches[0].clientY;
      const inTopHandleZone = (touchY - rect.top) <= 64;
      const scrollable = e.target.closest('.enigma-modal-body, .arsenal-items-grid, .cris-grimoire-grid, .token-conditions-grid, .sah-tab-body');
      const atTop = !scrollable || scrollable.scrollTop <= 2;

      if (!inTopHandleZone && !atTop) return;

      activeSheet = sheet;
      startY = touchY;
      currentDy = 0;
      tracking = true;
      activeSheet.style.transition = 'none';
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!tracking || !activeSheet || !e.touches || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startY;
      if (dy > 0) {
        currentDy = dy;
        activeSheet.style.transform = `translateY(${Math.min(dy, 360)}px)`;
      } else {
        currentDy = 0;
        activeSheet.style.transform = '';
      }
    }, { passive: true });

    document.addEventListener('touchend', () => {
      if (!tracking || !activeSheet) return;
      const sheet = activeSheet;
      const dy = currentDy;
      tracking = false;
      activeSheet = null;
      currentDy = 0;

      sheet.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
      if (dy >= 90) {
        sheet.style.transform = 'translateY(100%)';
        setTimeout(() => {
          closeSheetOverlay(sheet);
          sheet.style.transform = '';
          sheet.style.transition = '';
        }, 180);
      } else {
        sheet.style.transform = '';
        setTimeout(() => {
          sheet.style.transition = '';
        }, 210);
      }
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileBottomSheetSwipe);
  } else {
    initMobileBottomSheetSwipe();
  }

  window.OrdoMobilePolish = {
    MEMBRANE_STATES,
    ELEMENT_AURAS,
    normalizeElementKey,
    getElementAura,
    applyMembraneStateDOM,
    closeSheetOverlay
  };
})();
