(function () {
  'use strict';

  var funnel = window.CT4_FUNNEL || {};
  var SUPABASE_URL = funnel.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
  var SUPABASE_ANON_KEY = funnel.SUPABASE_ANON_KEY || '';
  var CHECKOUT_URL = funnel.CHECKOUT_VITRINE_URL || 'https://pay.hotmart.com/T108789332B';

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
        setSlugStatus('✓ Endereço disponível! Sua loja ficará em /loja/' + suggested, 'ok');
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
        setSlugStatus('✓ Endereço disponível! Sua loja ficará em /loja/' + slug, 'ok');
        return true;
      })
      .catch(function () {
        slugAvailable = true;
        setSlugStatus('Endereço pronto: /loja/' + slug, 'muted');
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
          return fetch(SUPABASE_URL + '/rest/v1/ct4_pending_stores', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: SUPABASE_ANON_KEY,
              Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
              Prefer: 'return=minimal'
            },
            body: JSON.stringify({
              slug: slug,
              brand_name: nome,
              niche: nicho,
              whatsapp: whats,
              email: email,
              admin_pin_hash: pinHash,
              status: 'pending_payment'
            })
          }).then(function (res) {
            if (!res.ok) {
              throw new Error('Não foi possível registrar sua pré-ativação. Tente novamente.');
            }
          });
        })
        .then(function () {
          try {
            localStorage.setItem(
              'ct4_pending_activation',
              JSON.stringify({ slug: slug, brandName: nome, email: email, pin: pin })
            );
          } catch (_err) {
            // ignore storage errors
          }

          if (typeof window.gtag === 'function') {
            window.gtag('event', 'begin_checkout', {
              event_category: 'vitrine_express',
              event_label: slug
            });
          }
          if (typeof window.clarity === 'function') {
            window.clarity('set', 'ativacao_slug', slug);
            window.clarity('event', 'begin_checkout');
          }

          var checkoutTarget;
          if (typeof funnel.buildCheckoutUrl === 'function') {
            checkoutTarget = funnel.buildCheckoutUrl({
              name: nome,
              email: email,
              phone: whats,
              slug: slug,
              search: location.search
            });
          } else {
            var phoneDigits = String(whats || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
            var checkoutParams = new URLSearchParams();
            checkoutParams.set('name', nome);
            checkoutParams.set('email', email);
            if (phoneDigits) checkoutParams.set('phonenumber', phoneDigits);
            checkoutParams.set('s1', slug);
            checkoutParams.set('sck', slug);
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
            submitBtn.textContent = '🔒 Ir para Pagamento Seguro & Ativar Loja';
          }
        });
    });
  }

  prefillFromUrl();
})();
