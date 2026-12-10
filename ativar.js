(function () {
  'use strict';

  var funnel = window.CT4_FUNNEL || {};
  var registry = window.CT4_PRODUCTS_REGISTRY || null;
  var SUPABASE_URL = funnel.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
  var SUPABASE_ANON_KEY = funnel.SUPABASE_ANON_KEY || '';
  var WHATSAPP_SUPPORT = funnel.WHATSAPP_SUPPORT || '5512988600746';

  var urlParams = new URLSearchParams(location.search || '');
  var requestedProductCode = (urlParams.get('produto') || 'vitrine-express').trim().toLowerCase();
  var selectedProduct = registry
    ? registry.get(requestedProductCode)
    : {
        code: 'vitrine-express',
        name: 'Vitrine Express',
        badge: 'Consolidado',
        priceFormatted: 'R$ 397',
        billing: 'Pagamento único • Sem taxa por venda',
        tagline: 'Confirme os dados da sua loja, escolha o link exclusivo e o PIN de 4 dígitos do seu painel administrativo.',
        checkoutUrl: funnel.CHECKOUT_VITRINE_URL || 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=iz12wh6q',
        ctaLabel: 'Ativar Vitrine Express',
        isLabs: false,
        deliverables: []
      };
  var CHECKOUT_URL = selectedProduct.checkoutUrl || '';

  function renderSelectedProductUI() {
    var i18n = window.Control4I18n;
    var isEn = i18n && i18n.getLanguage() === 'en';
    var badgeEl = document.getElementById('act-product-badge');
    var titleEl = document.getElementById('act-product-title');
    var subtitleEl = document.getElementById('act-product-subtitle');
    var priceEl = document.getElementById('act-product-price');
    var billingEl = document.getElementById('act-product-billing');
    var delivEl = document.getElementById('act-product-deliverables');
    var btnEl = document.getElementById('act-submit-btn');

    var badgeText = i18n ? i18n.getProductField(selectedProduct.code, 'badge', selectedProduct.badge) : selectedProduct.badge;
    var taglineText = i18n ? i18n.getProductField(selectedProduct.code, 'tagline', selectedProduct.tagline) : selectedProduct.tagline;
    var priceText = i18n ? i18n.getProductField(selectedProduct.code, 'priceFormatted', selectedProduct.priceFormatted) : selectedProduct.priceFormatted;
    var billingText = i18n ? i18n.getProductField(selectedProduct.code, 'billing', selectedProduct.billing) : selectedProduct.billing;
    var delivList = (isEn && i18n.PRODUCT_EN[selectedProduct.code] && i18n.PRODUCT_EN[selectedProduct.code].deliverables)
      ? i18n.PRODUCT_EN[selectedProduct.code].deliverables
      : selectedProduct.deliverables;

    if (badgeEl) {
      badgeEl.textContent = selectedProduct.isLabs
        ? '🧪 ' + badgeText + (isEn ? ' • Limited Spots' : ' • Vagas Limitadas')
        : '🚀 ' + badgeText + (isEn ? ' • Automatic Setup' : ' • Instalação Automática');
      if (selectedProduct.isLabs) {
        badgeEl.className =
          'inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-xs font-semibold text-amber-300 mb-3';
      }
    }
    var nameText = i18n ? i18n.getProductField(selectedProduct.code, 'name', selectedProduct.name) : selectedProduct.name;
    if (titleEl) {
      titleEl.textContent = selectedProduct.isLabs
        ? (isEn ? 'Founder Access: ' : 'Acesso Fundador: ') + nameText
        : (isEn ? 'Activate Your Official ' : 'Ative Sua ') + nameText + (isEn ? '' : ' Oficial');
    }
    if (subtitleEl && taglineText) {
      subtitleEl.textContent = isEn
        ? taglineText + ' (Content & interface in Portuguese - Brazil)'
        : taglineText;
    }
    if (priceEl && priceText) {
      priceEl.textContent = priceText;
    }
    if (billingEl && billingText) {
      billingEl.textContent = billingText;
    }
    if (delivEl && Array.isArray(delivList) && delivList.length > 0) {
      delivEl.innerHTML = delivList
        .map(function (item) {
          return '<li>✓ ' + item + '</li>';
        })
        .join('');
    }
    if (btnEl) {
      btnEl.textContent = selectedProduct.checkoutUrl
        ? (isEn ? '🔒 Proceed to Secure Checkout & Activate (' : '🔒 Ir para Pagamento Seguro & Ativar (') + priceText + ')'
        : (isEn ? '🚀 Reserve Founder Access (' : '🚀 Reservar Acesso Fundador (') + priceText + ')';
    }
  }

  if (window.Control4I18n && typeof window.Control4I18n.onLanguageChange === 'function') {
    window.Control4I18n.onLanguageChange(renderSelectedProductUI);
  }

  var form = document.getElementById('activate-form');
  var nameInput = document.getElementById('act-name');
  var nicheInput = document.getElementById('act-niche');
  var nicheCustomWrap = document.getElementById('act-niche-custom-wrap');
  var nicheCustomInput = document.getElementById('act-niche-custom');
  var slugInput = document.getElementById('act-slug');
  var whatsInput = document.getElementById('act-whats');
  var pinInput = document.getElementById('act-pin');
  var emailInput = document.getElementById('act-email');
  var slugStatus = document.getElementById('slug-status');
  var slugSuggestionsEl = document.getElementById('slug-suggestions');
  var errorEl = document.getElementById('act-error');
  var previewNoticeEl = document.getElementById('preview-prefill-notice');
  var submitBtn = document.getElementById('act-submit-btn');

  var slugEditedManually = false;
  var slugAvailable = false;
  var slugCheckTimer = null;

  function slugify(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  function cleanPhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 11 && digits.indexOf('55') !== 0) {
      digits = '55' + digits;
    }
    return digits;
  }

  function formatPhoneMask(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.indexOf('55') === 0 && digits.length >= 12) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 11);
    if (digits.length > 6) {
      return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
    }
    if (digits.length > 2) {
      return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
    }
    return digits;
  }

  function sha256Hex(text) {
    var encoder = new TextEncoder();
    var data = encoder.encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.from(new Uint8Array(buf))
        .map(function (b) {
          return ('00' + b.toString(16)).slice(-2);
        })
        .join('');
    });
  }

  function setSlugStatus(message, tone) {
    if (!slugStatus) return;
    slugStatus.textContent = message;
    slugStatus.className = 'mt-1.5 text-xs';
    if (tone === 'ok') {
      slugStatus.classList.add('text-emerald-400');
    } else if (tone === 'err') {
      slugStatus.classList.add('text-rose-400');
    } else {
      slugStatus.classList.add('text-slate-400');
    }
  }

  function clearSlugSuggestions() {
    if (!slugSuggestionsEl) return;
    slugSuggestionsEl.innerHTML = '';
    slugSuggestionsEl.classList.add('hidden');
  }

  function renderSlugSuggestions(suggestions) {
    if (!slugSuggestionsEl) return;
    slugSuggestionsEl.innerHTML = '';
    if (!Array.isArray(suggestions) || suggestions.length === 0) {
      slugSuggestionsEl.classList.add('hidden');
      return;
    }

    var label = document.createElement('span');
    label.className = 'w-full text-[11px] font-medium text-slate-400';
    label.textContent = 'Sugestões disponíveis (clique para usar):';
    slugSuggestionsEl.appendChild(label);

    suggestions.slice(0, 3).forEach(function (suggested) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 text-xs font-mono text-emerald-300 transition-colors cursor-pointer';
      btn.textContent = suggested;
      btn.addEventListener('click', function () {
        if (slugInput) slugInput.value = suggested;
        slugEditedManually = true;
        slugAvailable = true;
        clearSlugSuggestions();
        var isEnAtv1 = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
        setSlugStatus(
          isEnAtv1 ? '✓ Address available! Your store will be at /loja/' + suggested : '✓ Endereço disponível! Sua loja ficará em /loja/' + suggested,
          'ok'
        );
      });
      slugSuggestionsEl.appendChild(btn);
    });

    slugSuggestionsEl.classList.remove('hidden');
  }

  function fetchFreeSlugSuggestions(slug) {
    var base = String(slug || '')
      .replace(/-(oficial|delivery|sp|online)$/i, '')
      .slice(0, 38)
      .replace(/-+$/g, '');
    if (!base) return Promise.resolve([]);

    var suffixes = ['oficial', 'delivery', 'sp', 'online'];
    var candidates = suffixes
      .map(function (suf) {
        return (base + '-' + suf).slice(0, 48);
      })
      .filter(function (cand, idx, arr) {
        return cand !== slug && arr.indexOf(cand) === idx;
      });

    if (candidates.length === 0) return Promise.resolve([]);

    return fetch(
      SUPABASE_URL +
        '/rest/v1/store_tenants?select=slug&slug=in.(' +
        candidates.map(encodeURIComponent).join(',') +
        ')',
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + SUPABASE_ANON_KEY
        }
      }
    )
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        var taken = {};
        if (Array.isArray(rows)) {
          rows.forEach(function (r) {
            if (r && r.slug) taken[r.slug] = true;
          });
        }
        return candidates
          .filter(function (cand) {
            return !taken[cand] && cand !== 'atelie-fio-e-alma' && cand.indexOf('demo-') !== 0;
          })
          .slice(0, 3);
      })
      .catch(function () {
        return candidates.slice(0, 3);
      });
  }

  function checkSlugAvailability(slug) {
    clearSlugSuggestions();
    if (!slug || slug.length < 3) {
      slugAvailable = false;
      setSlugStatus('Use pelo menos 3 caracteres (letras, números e hífen).', 'err');
      return Promise.resolve(false);
    }

    if (slug.indexOf('demo-') === 0 || slug === 'atelie-fio-e-alma') {
      slugAvailable = false;
      setSlugStatus('Esse endereço é reservado. Escolha outro nome ou clique em uma sugestão:', 'err');
      fetchFreeSlugSuggestions(slug).then(renderSlugSuggestions);
      return Promise.resolve(false);
    }

    setSlugStatus('Verificando disponibilidade...', 'muted');

    return fetch(
      SUPABASE_URL +
        '/rest/v1/store_tenants?select=slug&slug=eq.' +
        encodeURIComponent(slug) +
        '&limit=1',
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + SUPABASE_ANON_KEY
        }
      }
    )
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (Array.isArray(rows) && rows.length > 0) {
          slugAvailable = false;
          setSlugStatus('Este endereço já está em uso. Escolha uma variação livre abaixo:', 'err');
          return fetchFreeSlugSuggestions(slug).then(function (freeList) {
            renderSlugSuggestions(freeList);
            return false;
          });
        }
        slugAvailable = true;
        clearSlugSuggestions();
        var isEnAtv2 = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
        setSlugStatus(
          isEnAtv2 ? '✓ Address available! Your store will be at /loja/' + slug : '✓ Endereço disponível! Sua loja ficará em /loja/' + slug,
          'ok'
        );
        return true;
      })
      .catch(function () {
        slugAvailable = true;
        var isEnAtv3 = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
        setSlugStatus(isEnAtv3 ? 'Address ready: /loja/' + slug : 'Endereço pronto: /loja/' + slug, 'muted');
        return true;
      });
  }

  function scheduleSlugCheck() {
    if (slugCheckTimer) clearTimeout(slugCheckTimer);
    slugCheckTimer = setTimeout(function () {
      var clean = slugify(slugInput.value);
      slugInput.value = clean;
      checkSlugAvailability(clean);
    }, 320);
  }

  function prefillFromUrl() {
    var params = new URLSearchParams(location.search);
    var nome = (params.get('nome') || '').trim();
    var nicho = (params.get('nicho') || '').trim().toLowerCase();
    var whats = (params.get('whats') || '').trim();
    var slugParam = slugify((params.get('slug') || '').trim());
    var hasPreviewData = Boolean(nome || nicho || whats || slugParam);

    if (nome && nameInput) {
      nameInput.value = nome;
    }

    var targetSlug = slugParam || (nome ? slugify(nome) : '');
    if (slugInput && targetSlug) {
      slugInput.value = targetSlug;
      if (slugParam) {
        slugEditedManually = true;
      }
      checkSlugAvailability(targetSlug);
    }

    if (nicho && nicheInput) {
      var allowed = [
        'pizzaria',
        'confeitaria',
        'marmitaria',
        'bebidas',
        'moda',
        'acessorios',
        'petshop',
        'artesanato',
        'estetica',
        'barbearia',
        'suplementos',
        'servicos',
        'oficina',
        'obras',
        'imoveis',
        'advocacia',
        'curriculo',
        'outro'
      ];
      if (allowed.indexOf(nicho) !== -1) {
        nicheInput.value = nicho;
      } else {
        nicheInput.value = 'outro';
        if (nicheCustomInput) nicheCustomInput.value = nicho;
      }
      if (nicheCustomWrap) {
        nicheCustomWrap.classList.toggle('hidden', nicheInput.value !== 'outro');
      }
    }

    if (whats && whatsInput) {
      whatsInput.value = formatPhoneMask(whats);
    }

    if (hasPreviewData && previewNoticeEl) {
      previewNoticeEl.classList.remove('hidden');
    }
  }

  if (nicheInput && nicheCustomWrap) {
    nicheInput.addEventListener('change', function () {
      var isOutro = nicheInput.value === 'outro';
      nicheCustomWrap.classList.toggle('hidden', !isOutro);
      if (isOutro && nicheCustomInput) {
        nicheCustomInput.focus();
      }
    });
  }

  if (nameInput) {
    nameInput.addEventListener('input', function () {
      if (!slugEditedManually && slugInput) {
        slugInput.value = slugify(nameInput.value);
        scheduleSlugCheck();
      }
    });
  }

  if (slugInput) {
    slugInput.addEventListener('input', function () {
      slugEditedManually = true;
      scheduleSlugCheck();
    });
  }

  if (whatsInput) {
    whatsInput.addEventListener('input', function () {
      whatsInput.value = formatPhoneMask(whatsInput.value);
    });
  }

  if (pinInput) {
    pinInput.addEventListener('input', function () {
      pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 4);
    });
  }

  function showError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.classList.remove('hidden');
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (errorEl) errorEl.classList.add('hidden');

      var nome = (nameInput ? nameInput.value : '').trim();
      var selectedNiche = (nicheInput ? nicheInput.value : 'artesanato').trim();
      var customNiche = (nicheCustomInput ? nicheCustomInput.value : '').trim();
      var nicho = selectedNiche === 'outro' && customNiche ? customNiche : selectedNiche;
      var slug = slugify(slugInput ? slugInput.value : '');
      var whats = cleanPhone(whatsInput ? whatsInput.value : '');
      var pin = (pinInput ? pinInput.value : '').trim();
      var email = (emailInput ? emailInput.value : '').trim().toLowerCase();

      if (nome.length < 2) {
        showError('Informe o nome da sua loja.');
        if (nameInput) nameInput.focus();
        return;
      }
      if (slug.length < 3) {
        showError('Escolha um endereço válido para sua loja (mínimo 3 caracteres).');
        if (slugInput) slugInput.focus();
        return;
      }
      if (whats.length < 12) {
        showError('Informe um WhatsApp válido com DDD.');
        if (whatsInput) whatsInput.focus();
        return;
      }
      if (!/^\d{4}$/.test(pin)) {
        showError('Escolha um PIN numérico de exatamente 4 dígitos.');
        if (pinInput) pinInput.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('Informe um e-mail válido para receber a confirmação.');
        if (emailInput) emailInput.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Preparando seu ambiente...';
      }

      checkSlugAvailability(slug)
        .then(function (isAvailable) {
          if (!isAvailable) {
            throw new Error('Este endereço de loja já está em uso. Escolha outro.');
          }
          return sha256Hex(pin);
        })
        .then(function (pinHash) {
          var refCodeForStore =
            window.CT4_REFERRAL && typeof window.CT4_REFERRAL.getRef === 'function'
              ? window.CT4_REFERRAL.getRef()
              : '';
          var basePayload = {
            slug: slug,
            brand_name: nome,
            niche: nicho,
            whatsapp: whats,
            email: email,
            admin_pin_hash: pinHash,
            status: selectedProduct.checkoutUrl ? 'pending_payment' : 'founder_prereserve'
          };
          var payloadWithProduct = Object.assign({}, basePayload, {
            product_code: selectedProduct.code
          });
          if (refCodeForStore) {
            payloadWithProduct.ref_code = refCodeForStore;
          }
          var postHeaders = {
            'Content-Type': 'application/json',
            apikey: SUPABASE_ANON_KEY,
            Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
            Prefer: 'return=minimal'
          };

          return fetch(SUPABASE_URL + '/rest/v1/ct4_pending_stores', {
            method: 'POST',
            headers: postHeaders,
            body: JSON.stringify(payloadWithProduct)
          }).then(function (res) {
            if (res.ok) return;
            if (res.status === 400) {
              return fetch(SUPABASE_URL + '/rest/v1/ct4_pending_stores', {
                method: 'POST',
                headers: postHeaders,
                body: JSON.stringify(basePayload)
              }).then(function (retryRes) {
                if (!retryRes.ok) {
                  throw new Error('Não foi possível registrar sua pré-ativação. Tente novamente.');
                }
              });
            }
            throw new Error('Não foi possível registrar sua pré-ativação. Tente novamente.');
          });
        })
        .then(function () {
          try {
            localStorage.setItem(
              'ct4_pending_activation',
              JSON.stringify({
                slug: slug,
                brandName: nome,
                email: email,
                pin: pin,
                productCode: selectedProduct.code
              })
            );
          } catch (_err) {
            // ignore storage errors
          }

          if (typeof window.gtag === 'function') {
            window.gtag('event', 'begin_checkout', {
              event_category: selectedProduct.code,
              event_label: slug
            });
          }
          if (typeof window.clarity === 'function') {
            window.clarity('set', 'ativacao_slug', slug);
            window.clarity('set', 'product_code', selectedProduct.code);
            window.clarity('event', 'begin_checkout');
          }

          if (!selectedProduct.checkoutUrl) {
            var founderMsg =
              'Olá! Acabei de reservar o Acesso Fundador para *' +
              selectedProduct.name +
              '* (' +
              selectedProduct.priceFormatted +
              ').\n\nMarca/Empresa: ' +
              nome +
              '\nIdentificador: ' +
              slug +
              '\nE-mail: ' +
              email;
            window.location.href =
              'https://wa.me/' + WHATSAPP_SUPPORT + '?text=' + encodeURIComponent(founderMsg);
            return;
          }

          var checkoutTarget;
          var refCode =
            window.CT4_REFERRAL && typeof window.CT4_REFERRAL.getRef === 'function'
              ? window.CT4_REFERRAL.getRef()
              : '';
          if (typeof funnel.buildCheckoutUrl === 'function') {
            checkoutTarget = funnel.buildCheckoutUrl({
              checkoutUrl: selectedProduct.checkoutUrl,
              name: nome,
              email: email,
              phone: whats,
              slug: slug,
              ref: refCode,
              search: location.search
            });
          } else {
            var phoneDigits = String(whats || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
            var checkoutParams = new URLSearchParams();
            checkoutParams.set('name', nome);
            checkoutParams.set('email', email);
            if (phoneDigits) checkoutParams.set('phonenumber', phoneDigits);
            checkoutParams.set('s1', slug);
            checkoutParams.set('sck', refCode ? 'ref_' + refCode : slug);
            var activeParams = new URLSearchParams(location.search);
            ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'xcod'].forEach(function (k) {
              var v = activeParams.get(k);
              if (v) checkoutParams.set(k, v);
            });
            var separator = CHECKOUT_URL.indexOf('?') !== -1 ? '&' : '?';
            checkoutTarget = CHECKOUT_URL + separator + checkoutParams.toString();
          }

          window.location.href = checkoutTarget;
        })
        .catch(function (err) {
          showError(err && err.message ? err.message : 'Erro ao iniciar ativação.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = selectedProduct.checkoutUrl
              ? '🔒 Ir para Pagamento Seguro & Ativar (' + selectedProduct.priceFormatted + ')'
              : '🚀 Reservar Acesso Fundador (' + selectedProduct.priceFormatted + ')';
          }
        });
    });
  }

  function renderReferralBanner() {
    var bannerEl = document.getElementById('referral-bonus-banner');
    if (!bannerEl) return;
    var refSlug =
      window.CT4_REFERRAL && typeof window.CT4_REFERRAL.getRef === 'function'
        ? window.CT4_REFERRAL.getRef()
        : '';
    if (!refSlug) return;
    var isEnRef = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
    bannerEl.textContent = isEnRef
      ? ('🎁 Active referral from @' + refSlug + ': you unlocked an exclusive bonus + priority activation support!')
      : ('🎁 Indicação ativa de @' + refSlug + ': você garantiu bônus exclusivo + suporte prioritário na ativação!');
    bannerEl.classList.remove('hidden');
  }

  renderSelectedProductUI();
  renderReferralBanner();
  prefillFromUrl();
})();
