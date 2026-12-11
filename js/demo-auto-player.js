/**
 * demo-auto-player.js — Auto-player driver.js para roteiros JSON da Fábrica de Demos
 * Regras:
 *  - Vanilla JS puro, reutiliza window.driver.js.driver já carregado no CT4
 *  - Auto-avanço com onHighlightStarted + setTimeout (nunca setInterval)
 *  - Pausa imediata no primeiro pointerdown/keydown fora do popover (sem fechar ao clicar no overlay)
 *  - Botão "Retomar" / "Resume" no balão quando pausado
 *  - Saída visível: showButtons: ['next', 'close'] + badge "Sair do tour" / "Exit tour"
 *  - Limpa timer pendente no onDestroyed
 *  - Mobile (< 768px): usa mobilePosition; Desktop: usa desktopPosition/desktopAlign
 */
(function (root) {
  'use strict';

  var activeTimer = null;
  var activeDriver = null;
  var isPaused = false;
  var currentSceneDuration = 5;
  var exitBadgeEl = null;
  var autoBtnEl = null;
  var cachedRoteiro = null;
  var cleanupListeners = null;

  function getLang() {
    if (root.Control4I18n && typeof root.Control4I18n.getLanguage === 'function') {
      return root.Control4I18n.getLanguage() === 'en' ? 'en' : 'pt';
    }
    var params = new URLSearchParams(root.location.search || '');
    return (params.get('lang') || '').toLowerCase() === 'en' ? 'en' : 'pt';
  }

  function pickText(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.pt || obj.en || '';
  }

  function clearPendingTimer() {
    if (activeTimer !== null) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
  }

  function scheduleNextStep(sec) {
    clearPendingTimer();
    var delay = Number(sec) > 0 ? Number(sec) : 5;
    activeTimer = setTimeout(function () {
      if (!isPaused && activeDriver && typeof activeDriver.moveNext === 'function') {
        activeDriver.moveNext();
      }
    }, delay * 1000);
  }

  function removeResumeButton() {
    var existing = document.querySelector('[data-testid="btn-resume-tour"]');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function ensureCloseButton() {
    var pop = document.querySelector('.driver-popover');
    if (!pop || pop.querySelector('.driver-popover-close-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'driver-popover-close-btn';
    btn.setAttribute('aria-label', getLang() === 'en' ? 'Close' : 'Fechar');
    btn.innerHTML = '&times;';
    btn.addEventListener('click', function () {
      if (activeDriver && typeof activeDriver.destroy === 'function') {
        activeDriver.destroy();
      }
    });
    pop.appendChild(btn);
  }

  function showResumeButton() {
    if (document.querySelector('[data-testid="btn-resume-tour"]')) return;
    var footer = document.querySelector('.driver-popover-footer');
    if (!footer) return;
    var lang = getLang();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-testid', 'btn-resume-tour');
    btn.textContent = lang === 'en' ? '▶ Resume' : '▶ Retomar';
    btn.style.cssText = 'background:#f59e0b;color:#0f172a;border:none;border-radius:4px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;margin-right:6px;';
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      isPaused = false;
      removeResumeButton();
      scheduleNextStep(currentSceneDuration);
    });
    var nextBtn = footer.querySelector('.driver-popover-next-btn');
    if (nextBtn && nextBtn.parentNode) {
      nextBtn.parentNode.insertBefore(btn, nextBtn);
    } else {
      footer.appendChild(btn);
    }
  }

  function pauseTour() {
    if (!activeDriver) return;
    isPaused = true;
    clearPendingTimer();
    showResumeButton();
  }

  function removeExitBadge() {
    if (exitBadgeEl && exitBadgeEl.parentNode) {
      exitBadgeEl.parentNode.removeChild(exitBadgeEl);
    }
    exitBadgeEl = null;
  }

  function createExitBadge(lang) {
    removeExitBadge();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-testid', 'btn-exit-tour');
    btn.textContent = lang === 'en' ? '✕ Exit tour' : '✕ Sair do tour';
    btn.style.cssText = [
      'position:fixed',
      'bottom:16px',
      'right:16px',
      'z-index:2147483647',
      'pointer-events:auto',
      'background:#0f172a',
      'color:#f8fafc',
      'border:1px solid #f59e0b',
      'border-radius:9999px',
      'padding:8px 14px',
      'font-size:12px',
      'font-weight:700',
      'cursor:pointer',
      'box-shadow:0 8px 24px rgba(0,0,0,0.45)'
    ].join(';');
    btn.addEventListener('click', function () {
      if (activeDriver && typeof activeDriver.destroy === 'function') {
        activeDriver.destroy();
      }
    });
    document.body.appendChild(btn);
    exitBadgeEl = btn;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function executeSceneAction(scene) {
    var action = scene && scene.action;
    if (!action || !action.type) return;

    if (action.type === 'goto') {
      var targetPath = String(action.url || '').split('?')[0];
      if (targetPath && root.location.pathname !== targetPath) {
        root.location.href = action.url;
      }
      return;
    }

    if (action.type === 'type' && action.selector) {
      var input = document.querySelector(action.selector);
      if (input) {
        input.focus();
        input.value = action.value != null ? String(action.value) : '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }

    if (action.type === 'click' && action.selector) {
      var target = document.querySelector(action.selector);
      if (target && typeof target.click === 'function') {
        target.click();
      }
    }
  }

  function attachPauseListeners() {
    if (cleanupListeners) cleanupListeners();

    function handleInteraction(ev) {
      if (!activeDriver) return;
      var target = ev && ev.target;
      if (target && target.closest) {
        if (
          target.closest('.driver-popover') ||
          target.closest('[data-testid="btn-exit-tour"]') ||
          target.closest('[data-testid="btn-auto-demo"]') ||
          target.closest('[data-testid="btn-resume-tour"]')
        ) {
          return;
        }
        // Prevent driver.js from closing the tour on darkened overlay click
        if (target.closest('.driver-overlay')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          pauseTour();
          return;
        }
      }
      pauseTour();
    }

    document.addEventListener('pointerdown', handleInteraction, { capture: true });
    document.addEventListener('click', handleInteraction, { capture: true });
    document.addEventListener('keydown', handleInteraction, { capture: true });

    cleanupListeners = function () {
      document.removeEventListener('pointerdown', handleInteraction, { capture: true });
      document.removeEventListener('click', handleInteraction, { capture: true });
      document.removeEventListener('keydown', handleInteraction, { capture: true });
      cleanupListeners = null;
    };
  }

  function startTour(roteiro) {
    if (!root.driver || !root.driver.js || typeof root.driver.js.driver !== 'function') return;
    if (!roteiro || !Array.isArray(roteiro.scenes) || !roteiro.scenes.length) return;

    if (activeDriver && typeof activeDriver.destroy === 'function') {
      activeDriver.destroy();
    }

    clearPendingTimer();
    isPaused = false;
    var lang = getLang();
    var isMobile = root.innerWidth < 768;
    var scenes = roteiro.scenes;

    var steps = scenes.map(function (scene) {
      var headline = pickText(scene.headline, lang);
      var sub = pickText(scene.sub, lang);
      var descHtml = '<p style="margin:0 0 6px 0;">' + escapeHtml(sub) + '</p>';
      if (scene.cta && scene.cta.url) {
        var ctaHref = scene.cta.url + (lang === 'en' && scene.cta.url.indexOf('?') === -1 ? '?lang=en' : '');
        var ctaLabel = pickText(scene.cta.label, lang) || (lang === 'en' ? 'Try it free' : 'Testar grátis');
        descHtml += '<div style="margin-top:10px;"><a data-testid="tour-cta-testar" href="' + escapeHtml(ctaHref) + '" style="display:inline-block;background:#f59e0b;color:#0f172a;font-weight:700;padding:7px 14px;border-radius:8px;text-decoration:none;font-size:12px;">' + escapeHtml(ctaLabel) + ' →</a></div>';
      }

      var popover = {
        title: headline,
        description: descHtml
      };
      if (isMobile) {
        popover.side = scene.mobilePosition || 'bottom';
        popover.align = 'center';
      } else {
        if (scene.desktopPosition) popover.side = scene.desktopPosition;
        if (scene.desktopAlign) popover.align = scene.desktopAlign;
      }

      return {
        element: scene.highlight || (scene.action && scene.action.selector) || 'body',
        popover: popover
      };
    });

    createExitBadge(lang);
    if (!document.getElementById('ct4-tour-overlay-style')) {
      var st = document.createElement('style');
      st.id = 'ct4-tour-overlay-style';
      st.textContent = '.driver-overlay{pointer-events:auto !important;}';
      document.head.appendChild(st);
    }
    attachPauseListeners();

    activeDriver = root.driver.js.driver({
      showProgress: true,
      allowClose: false,
      showButtons: ['next', 'close'],
      nextBtnText: lang === 'en' ? 'Next →' : 'Próximo →',
      doneBtnText: lang === 'en' ? 'Finish' : 'Concluir',
      steps: steps,
      onHighlightStarted: function (_element, _step, opts) {
        clearPendingTimer();
        var idx = opts && opts.state ? opts.state.activeIndex : 0;
        var scene = scenes[idx];
        if (!scene) return;

        currentSceneDuration = Number(scene.duration) > 0 ? Number(scene.duration) : 5;
        executeSceneAction(scene);
        setTimeout(ensureCloseButton, 20);

        if (isPaused) {
          setTimeout(showResumeButton, 50);
        } else {
          removeResumeButton();
          scheduleNextStep(currentSceneDuration);
        }
      },
      onDestroyed: function () {
        clearPendingTimer();
        if (cleanupListeners) cleanupListeners();
        removeExitBadge();
        removeResumeButton();
        activeDriver = null;
      }
    });

    activeDriver.drive();
  }

  function updateButtonLabel() {
    if (!autoBtnEl) return;
    var lang = getLang();
    autoBtnEl.textContent = lang === 'en' ? '▶ Watch Automatic Demo (20s)' : '▶ Assistir Demo Automática (20s)';
  }

  function injectAutoButton(roteiroUrl) {
    if (document.querySelector('[data-testid="btn-auto-demo"]')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-testid', 'btn-auto-demo');
    btn.className = 'rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors shadow-md shadow-amber-500/15';
    autoBtnEl = btn;
    updateButtonLabel();

    btn.addEventListener('click', function () {
      if (cachedRoteiro) {
        startTour(cachedRoteiro);
        return;
      }
      fetch(roteiroUrl)
        .then(function (r) { return r.json(); })
        .then(function (data) {
          cachedRoteiro = data;
          startTour(data);
        })
        .catch(function (err) {
          console.error('Failed to load demo roteiro:', err);
        });
    });

    var resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn && resetBtn.parentNode) {
      var wrap = document.createElement('div');
      wrap.className = 'flex flex-wrap items-center gap-2';
      resetBtn.parentNode.insertBefore(wrap, resetBtn);
      wrap.appendChild(btn);
      wrap.appendChild(resetBtn);
    } else {
      var main = document.querySelector('main');
      if (main) main.insertBefore(btn, main.firstChild);
    }
  }

  function init() {
    var scriptEl = document.querySelector('script[data-demo-roteiro]');
    var roteiroUrl = (scriptEl && scriptEl.getAttribute('data-demo-roteiro')) || root.CT4_DEMO_ROTEIRO_URL || '/demos/crm-estamparia/roteiro.json';

    injectAutoButton(roteiroUrl);

    if (root.Control4I18n && typeof root.Control4I18n.onLanguageChange === 'function') {
      root.Control4I18n.onLanguageChange(updateButtonLabel);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  root.CT4_DEMO_AUTO_PLAYER = {
    startTour: startTour
  };
})(window);
