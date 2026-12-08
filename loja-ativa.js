(function () {
  'use strict';

  var funnel = window.CT4_FUNNEL || {};
  var SUPABASE_URL = funnel.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
  var SUPABASE_ANON_KEY = funnel.SUPABASE_ANON_KEY || '';
  var SITE_URL = 'https://www.control4sistemas.com.br';
  var WHATSAPP_SUPPORT = funnel.WHATSAPP_SUPPORT || '5512988600746';

  var stateLoading = document.getElementById('state-loading');
  var stateReady = document.getElementById('state-ready');
  var loadingSlugEl = document.getElementById('loading-slug');
  var loadingCountdownEl = document.getElementById('loading-countdown');
  var loadingAttemptEl = document.getElementById('loading-attempt');
  var magicLinkPreviewEl = document.getElementById('magic-link-preview');
  var copyMagicLinkBtn = document.getElementById('copy-magic-link-btn');
  var manualRecheckBtn = document.getElementById('manual-recheck-btn');

  var readyTitleEl = document.getElementById('ready-title');
  var publicLinkEl = document.getElementById('public-store-link');
  var openPublicBtn = document.getElementById('open-public-btn');
  var copyPublicBtn = document.getElementById('copy-public-btn');
  var adminLinkEl = document.getElementById('admin-store-link');
  var openAdminBtn = document.getElementById('open-admin-btn');
  var openMagicSystemBtn = document.getElementById('open-magic-system-btn');
  var readyPinEl = document.getElementById('ready-pin');
  var vipWhatsappBtn = document.getElementById('vip-whatsapp-btn');

  var checklistProgressLabel = document.getElementById('checklist-progress-label');
  var checklistProgressBar = document.getElementById('checklist-progress-bar');
  var chkStep1 = document.getElementById('chk-step-1');
  var chkStep2 = document.getElementById('chk-step-2');
  var chkStep3 = document.getElementById('chk-step-3');
  var step1CopyLinkBtn = document.getElementById('step1-copy-link-btn');
  var step1CopyPinBtn = document.getElementById('step1-copy-pin-btn');
  var step2BioText = document.getElementById('step2-bio-text');
  var step2CopyBioBtn = document.getElementById('step2-copy-bio-btn');
  var step2OpenInstagramBtn = document.getElementById('step2-open-instagram-btn');
  var step3TestOrderBtn = document.getElementById('step3-test-order-btn');

  function resolveActivationInfo() {
    var params = new URLSearchParams(location.search);
    var slug = (params.get('slug') || params.get('s1') || '').trim().toLowerCase();
    var email = (params.get('email') || '').trim().toLowerCase();
    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('ct4_pending_activation') || '{}') || {};
    } catch (_err) {
      saved = {};
    }
    return {
      slug: slug || String(saved.slug || '').trim().toLowerCase(),
      email: email || String(saved.email || '').trim().toLowerCase(),
      pin: String(saved.pin || '').trim()
    };
  }

  var info = resolveActivationInfo();
  var attempts = 0;
  var maxAttempts = 120;
  var pollTimer = null;
  var countdownSeconds = 30;
  var countdownTimer = null;

  function copyWithFeedback(text, btn, defaultLabel, successLabel) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (btn) {
          btn.textContent = successLabel || 'Copiado!';
          setTimeout(function () {
            btn.textContent = defaultLabel;
          }, 2000);
        }
      });
    }
  }

  function formatCountdown(sec) {
    var s = Math.max(0, sec);
    return '00:' + (s < 10 ? '0' + s : String(s));
  }

  function startCountdown() {
    if (loadingCountdownEl) {
      loadingCountdownEl.textContent = formatCountdown(countdownSeconds);
    }
    countdownTimer = setInterval(function () {
      countdownSeconds = Math.max(0, countdownSeconds - 1);
      if (loadingCountdownEl) {
        loadingCountdownEl.textContent = formatCountdown(countdownSeconds);
      }
      if (countdownSeconds === 0 && countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
    }, 1000);
  }

  if (loadingSlugEl) {
    loadingSlugEl.textContent = info.slug ? '/loja/' + info.slug : 'sua loja';
  }

  var magicUrl =
    SITE_URL +
    '/loja-ativa?slug=' +
    encodeURIComponent(info.slug || '') +
    '&email=' +
    encodeURIComponent(info.email || '');

  if (magicLinkPreviewEl) {
    magicLinkPreviewEl.textContent = magicUrl;
  }
  if (copyMagicLinkBtn) {
    copyMagicLinkBtn.addEventListener('click', function () {
      copyWithFeedback(magicUrl, copyMagicLinkBtn, '📋 Copiar Link Mágico', '✓ Link Mágico Copiado!');
    });
  }

  function initChecklist(slug, publicUrl) {
    var storageKey = 'ct4_onboarding_checklist_' + slug;
    var state = { step1: false, step2: false, step3: false };
    try {
      var raw = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (raw && typeof raw === 'object') {
        state.step1 = Boolean(raw.step1);
        state.step2 = Boolean(raw.step2);
        state.step3 = Boolean(raw.step3);
      }
    } catch (_err) {
      // ignore storage errors
    }

    function saveAndRender() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch (_err) {
        // ignore storage errors
      }
      if (chkStep1) chkStep1.checked = state.step1;
      if (chkStep2) chkStep2.checked = state.step2;
      if (chkStep3) chkStep3.checked = state.step3;

      var doneCount = (state.step1 ? 1 : 0) + (state.step2 ? 1 : 0) + (state.step3 ? 1 : 0);
      var pctMap = [0, 33, 66, 100];
      var pct = pctMap[doneCount];
      if (checklistProgressBar) checklistProgressBar.style.width = pct + '%';
      if (checklistProgressLabel) {
        checklistProgressLabel.textContent =
          pct === 100 ? '100% Concluído! 🎉' : pct + '% (' + doneCount + '/3)';
      }
    }

    function markStep(stepKey) {
      state[stepKey] = true;
      saveAndRender();
    }

    if (chkStep1) {
      chkStep1.addEventListener('change', function () {
        state.step1 = chkStep1.checked;
        saveAndRender();
      });
    }
    if (chkStep2) {
      chkStep2.addEventListener('change', function () {
        state.step2 = chkStep2.checked;
        saveAndRender();
      });
    }
    if (chkStep3) {
      chkStep3.addEventListener('change', function () {
        state.step3 = chkStep3.checked;
        saveAndRender();
      });
    }

    if (step1CopyLinkBtn) {
      step1CopyLinkBtn.addEventListener('click', function () {
        copyWithFeedback(publicUrl, step1CopyLinkBtn, '📋 Copiar Link da Loja', '✓ Link Copiado!');
        markStep('step1');
      });
    }

    if (step1CopyPinBtn) {
      step1CopyPinBtn.addEventListener('click', function () {
        var pinText = info.pin || 'O PIN escolhido na ativação';
        copyWithFeedback(pinText, step1CopyPinBtn, '🔑 Copiar PIN', info.pin ? '✓ PIN Copiado!' : '✓ Confirmado!');
        markStep('step1');
      });
    }

    var shortUrl = 'control4sistemas.com.br/loja/' + encodeURIComponent(slug);
    var suggestedBio =
      '🛍️ Peça online sem fila!\n⚡ Atendimento direto no WhatsApp\n👇 Acesse nosso catálogo:\n' +
      shortUrl;
    if (step2BioText) {
      step2BioText.value = suggestedBio;
    }

    if (step2CopyBioBtn) {
      step2CopyBioBtn.addEventListener('click', function () {
        copyWithFeedback(suggestedBio, step2CopyBioBtn, '📋 Copiar Texto da Bio', '✓ Bio Copiada!');
        markStep('step2');
      });
    }

    if (step2OpenInstagramBtn) {
      step2OpenInstagramBtn.addEventListener('click', function () {
        markStep('step2');
      });
    }

    if (step3TestOrderBtn) {
      step3TestOrderBtn.href = publicUrl + '?autoadd=1';
      step3TestOrderBtn.addEventListener('click', function () {
        markStep('step3');
      });
    }

    saveAndRender();
  }

  function showReady(tenant) {
    if (pollTimer) clearTimeout(pollTimer);
    if (countdownTimer) clearInterval(countdownTimer);
    if (stateLoading) stateLoading.classList.add('hidden');
    if (stateReady) stateReady.classList.remove('hidden');

    var productCode = (tenant.product_code || 'vitrine-express').toLowerCase();
    var isVitrine = productCode === 'vitrine-express';
    var publicUrl = isVitrine
      ? SITE_URL + '/loja/' + encodeURIComponent(tenant.slug)
      : SITE_URL + '/app/' + encodeURIComponent(productCode) + '?slug=' + encodeURIComponent(tenant.slug);
    var adminUrl = isVitrine
      ? (info.pin
          ? publicUrl + '?slug=' + encodeURIComponent(tenant.slug) + '&pin=' + encodeURIComponent(info.pin)
          : publicUrl + '?admin=1')
      : (info.pin
          ? SITE_URL + '/app/' + encodeURIComponent(productCode) + '?slug=' + encodeURIComponent(tenant.slug) + '&pin=' + encodeURIComponent(info.pin)
          : publicUrl);

    if (readyTitleEl && tenant.brand_name) {
      readyTitleEl.textContent = tenant.brand_name + ' está no ar!';
    }
    if (publicLinkEl) {
      publicLinkEl.textContent = publicUrl;
      publicLinkEl.href = publicUrl;
    }
    if (openPublicBtn) openPublicBtn.href = publicUrl;
    if (adminLinkEl) {
      adminLinkEl.textContent = adminUrl;
      adminLinkEl.href = adminUrl;
    }
    if (openAdminBtn) openAdminBtn.href = adminUrl;
    if (openMagicSystemBtn) openMagicSystemBtn.href = adminUrl;
    if (readyPinEl) {
      readyPinEl.textContent = info.pin ? info.pin : 'O PIN de 4 dígitos escolhido na ativação';
    }
    if (vipWhatsappBtn) {
      var msg =
        'Olá! Acabei de ativar minha Vitrine Express (' +
        tenant.slug +
        ') e gostaria de suporte VIP para configurar meu domínio próprio.';
      vipWhatsappBtn.href = 'https://wa.me/' + WHATSAPP_SUPPORT + '?text=' + encodeURIComponent(msg);
    }

    if (copyPublicBtn) {
      copyPublicBtn.addEventListener('click', function () {
        copyWithFeedback(publicUrl, copyPublicBtn, 'Copiar', 'Copiado!');
      });
    }

    initChecklist(tenant.slug, publicUrl);

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'store_provisioned', {
        event_category: 'vitrine_express',
        event_label: tenant.slug
      });
    }
  }

  function checkStoreActive() {
    if (!info.slug && !info.email) {
      if (loadingAttemptEl) {
        loadingAttemptEl.textContent = 'Slug ou e-mail não informado na URL. Fale com o suporte VIP se já pagou.';
      }
      return;
    }

    attempts += 1;
    if (loadingAttemptEl) {
      loadingAttemptEl.textContent = 'Verificando ativação automática (' + attempts + '/' + maxAttempts + ')...';
    }

    var query = [];
    if (info.slug) query.push('slug=' + encodeURIComponent(info.slug));
    if (info.email) query.push('email=' + encodeURIComponent(info.email));

    fetch('/api/check-activation?' + query.join('&'), { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && data.status === 'provisioned' && data.slug) {
          showReady(data);
          return;
        }
        if (attempts < maxAttempts) {
          pollTimer = setTimeout(checkStoreActive, 5000);
        } else if (loadingAttemptEl) {
          loadingAttemptEl.textContent =
            'Aguardando confirmação do gateway de pagamento. Clique em "Verificar Agora" em instantes.';
        }
      })
      .catch(function () {
        if (attempts < maxAttempts) {
          pollTimer = setTimeout(checkStoreActive, 5000);
        }
      });
  }

  if (manualRecheckBtn) {
    manualRecheckBtn.addEventListener('click', function () {
      if (pollTimer) clearTimeout(pollTimer);
      checkStoreActive();
    });
  }

  startCountdown();
  checkStoreActive();
})();
