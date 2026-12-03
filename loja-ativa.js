(function () {
  'use strict';

  var funnel = window.CT4_FUNNEL || {};
  var SUPABASE_URL = funnel.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
  var SUPABASE_ANON_KEY = funnel.SUPABASE_ANON_KEY || '';
  var SITE_URL = funnel.SITE_URL || 'https://control4sistemas.com.br';
  var WHATSAPP_SUPPORT = funnel.WHATSAPP_SUPPORT || '5512988600746';

  var stateLoading = document.getElementById('state-loading');
  var stateReady = document.getElementById('state-ready');
  var loadingSlugEl = document.getElementById('loading-slug');
  var loadingAttemptEl = document.getElementById('loading-attempt');
  var manualRecheckBtn = document.getElementById('manual-recheck-btn');

  var readyTitleEl = document.getElementById('ready-title');
  var publicLinkEl = document.getElementById('public-store-link');
  var openPublicBtn = document.getElementById('open-public-btn');
  var copyPublicBtn = document.getElementById('copy-public-btn');
  var adminLinkEl = document.getElementById('admin-store-link');
  var openAdminBtn = document.getElementById('open-admin-btn');
  var readyPinEl = document.getElementById('ready-pin');
  var vipWhatsappBtn = document.getElementById('vip-whatsapp-btn');

  function resolveActivationInfo() {
    var params = new URLSearchParams(location.search);
    var slug = (params.get('slug') || params.get('s1') || '').trim().toLowerCase();
    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('ct4_pending_activation') || '{}') || {};
    } catch (_err) {
      saved = {};
    }
    return {
      slug: slug || String(saved.slug || '').trim().toLowerCase(),
      pin: String(saved.pin || '').trim()
    };
  }

  var info = resolveActivationInfo();
  var attempts = 0;
  var maxAttempts = 40;
  var pollTimer = null;

  if (loadingSlugEl) {
    loadingSlugEl.textContent = info.slug ? '/loja/' + info.slug : 'sua loja';
  }

  function showReady(tenant) {
    if (pollTimer) clearTimeout(pollTimer);
    if (stateLoading) stateLoading.classList.add('hidden');
    if (stateReady) stateReady.classList.remove('hidden');

    var publicUrl = SITE_URL + '/loja/' + encodeURIComponent(tenant.slug);
    var adminUrl = publicUrl + '?admin=1';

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
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(publicUrl).then(function () {
            copyPublicBtn.textContent = 'Copiado!';
            setTimeout(function () {
              copyPublicBtn.textContent = 'Copiar';
            }, 2000);
          });
        }
      });
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'store_provisioned', {
        event_category: 'vitrine_express',
        event_label: tenant.slug
      });
    }
  }

  function checkStoreActive() {
    if (!info.slug) {
      if (loadingAttemptEl) {
        loadingAttemptEl.textContent = 'Slug não informado na URL. Fale com o suporte VIP se já pagou.';
      }
      return;
    }

    attempts += 1;
    if (loadingAttemptEl) {
      loadingAttemptEl.textContent = 'Verificando ativação (tentativa ' + attempts + ')...';
    }

    fetch(
      SUPABASE_URL +
        '/rest/v1/store_tenants?select=slug,brand_name,whatsapp,active&slug=eq.' +
        encodeURIComponent(info.slug) +
        '&active=eq.true&limit=1',
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + SUPABASE_ANON_KEY
        },
        cache: 'no-store'
      }
    )
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (Array.isArray(rows) && rows[0]) {
          showReady(rows[0]);
          return;
        }
        if (attempts < maxAttempts) {
          pollTimer = setTimeout(checkStoreActive, 3000);
        } else if (loadingAttemptEl) {
          loadingAttemptEl.textContent =
            'Aguardando confirmação do gateway de pagamento. Clique em "Verificar Agora" em instantes.';
        }
      })
      .catch(function () {
        if (attempts < maxAttempts) {
          pollTimer = setTimeout(checkStoreActive, 3000);
        }
      });
  }

  if (manualRecheckBtn) {
    manualRecheckBtn.addEventListener('click', function () {
      if (pollTimer) clearTimeout(pollTimer);
      checkStoreActive();
    });
  }

  checkStoreActive();
})();
