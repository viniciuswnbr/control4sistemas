(function (global) {
  'use strict';

  function sha256Hex(text) {
    var data = new TextEncoder().encode(String(text || ''));
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.from(new Uint8Array(buf))
        .map(function (b) {
          return ('00' + b.toString(16)).slice(-2);
        })
        .join('');
    });
  }

  function cleanPinFromUrl() {
    try {
      var cleanUrl = new URL(global.location.href);
      if (cleanUrl.searchParams.has('pin')) {
        cleanUrl.searchParams.delete('pin');
        global.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
    } catch (_err) {
      // ignore history errors
    }
  }

  function fetchCloudRecords(slug, productCode) {
    return fetch(
      '/api/app-records?store_slug=' +
        encodeURIComponent(slug) +
        '&product_code=' +
        encodeURIComponent(productCode) +
        '&limit=200'
    )
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        return Array.isArray(data && data.items) ? data.items : [];
      });
  }

  function createCloudRecord(slug, productCode, recordType, payload) {
    return fetch('/api/app-records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        store_slug: slug,
        product_code: productCode,
        record_type: recordType,
        payload: payload
      })
    }).then(function (res) {
      return res.json();
    });
  }

  function patchCloudRecord(slug, id, payload) {
    return fetch('/api/app-records', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: id,
        store_slug: slug,
        payload: payload
      })
    }).then(function (res) {
      return res.json();
    });
  }

  function deleteCloudRecord(slug, id) {
    return fetch(
      '/api/app-records?id=' + encodeURIComponent(id) + '&store_slug=' + encodeURIComponent(slug),
      { method: 'DELETE' }
    ).then(function (res) {
      return res.json();
    });
  }

  function initLabsCloud(opts) {
    var productCode = opts && opts.productCode ? opts.productCode : '';
    var badgeEl = opts && opts.badgeEl ? opts.badgeEl : null;
    var ctaEl = opts && opts.ctaEl ? opts.ctaEl : null;
    var onAuthenticated = opts && typeof opts.onAuthenticated === 'function' ? opts.onAuthenticated : null;

    var params = new URLSearchParams(global.location ? global.location.search : '');
    var slug = (params.get('slug') || '').trim().toLowerCase();
    var pin = (params.get('pin') || '').trim();
    if (!slug || !productCode) return;

    var sessionKey = 'ct4_labs_pin_' + productCode + ':' + slug;

    function activateUi(validSlug) {
      if (badgeEl) {
        badgeEl.textContent = '☁️ Nuvem Ativa • ' + validSlug;
        badgeEl.className =
          'inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-emerald-300';
      }
      if (ctaEl) {
        ctaEl.textContent = '✓ Acesso Oficial Liberado';
        ctaEl.className =
          'inline-flex items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 text-xs sm:text-sm font-bold text-emerald-300';
      }
    }

    var cachedHash = '';
    try {
      cachedHash = global.sessionStorage.getItem(sessionKey) || '';
    } catch (_err) {
      cachedHash = '';
    }

    if (pin) {
      cleanPinFromUrl();
      sha256Hex(pin)
        .then(function (hash) {
          return fetch('/api/store-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug: slug, pinHash: hash, verifyOnly: true })
          }).then(function (res) {
            if (!res.ok) throw new Error('PIN inválido');
            return hash;
          });
        })
        .then(function (validHash) {
          try {
            global.sessionStorage.setItem(sessionKey, validHash);
          } catch (_err) {}
          activateUi(slug);
          if (onAuthenticated) {
            onAuthenticated({
              slug: slug,
              pinHash: validHash,
              fetchRecords: function () { return fetchCloudRecords(slug, productCode); },
              createRecord: function (recordType, payload) { return createCloudRecord(slug, productCode, recordType, payload); },
              patchRecord: function (id, payload) { return patchCloudRecord(slug, id, payload); },
              deleteRecord: function (id) { return deleteCloudRecord(slug, id); }
            });
          }
        })
        .catch(function () {
          // Keep local demo mode if PIN is invalid
        });
    } else if (cachedHash) {
      activateUi(slug);
      if (onAuthenticated) {
        onAuthenticated({
          slug: slug,
          pinHash: cachedHash,
          fetchRecords: function () { return fetchCloudRecords(slug, productCode); },
          createRecord: function (recordType, payload) { return createCloudRecord(slug, productCode, recordType, payload); },
          patchRecord: function (id, payload) { return patchCloudRecord(slug, id, payload); },
          deleteRecord: function (id) { return deleteCloudRecord(slug, id); }
        });
      }
    }
  }

  global.CT4_LABS_CLOUD = {
    init: initLabsCloud
  };
})(window);
