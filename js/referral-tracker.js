(function (global) {
  'use strict';

  var STORAGE_KEY = 'ct4_ref';
  var TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

  function sanitizeRef(raw) {
    return String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 48);
  }

  function readStoredRef() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return '';
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.code) return '';
      if (parsed.expiresAt && Date.now() > Number(parsed.expiresAt)) {
        global.localStorage.removeItem(STORAGE_KEY);
        return '';
      }
      return sanitizeRef(parsed.code);
    } catch (_err) {
      return '';
    }
  }

  function saveRef(code) {
    var clean = sanitizeRef(code);
    if (!clean) return '';
    try {
      global.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          code: clean,
          savedAt: Date.now(),
          expiresAt: Date.now() + TTL_MS
        })
      );
    } catch (_err) {
      // ignore storage errors
    }
    return clean;
  }

  function captureFromUrl() {
    try {
      var params = new URLSearchParams(global.location ? global.location.search : '');
      var ref = params.get('ref');
      if (ref) {
        return saveRef(ref);
      }
    } catch (_err) {
      // ignore URL errors
    }
    return readStoredRef();
  }

  function applyToHotmartUrl(url) {
    var ref = readStoredRef();
    if (!ref || !url) return url;
    try {
      var parsed = new URL(url, global.location ? global.location.origin : 'https://control4sistemas.com.br');
      if (parsed.hostname.indexOf('hotmart.com') === -1) return url;
      parsed.searchParams.set('sck', 'ref_' + ref);
      return parsed.toString();
    } catch (_err) {
      return url;
    }
  }

  var activeRef = captureFromUrl();

  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (ev) {
      var anchor = ev.target && ev.target.closest ? ev.target.closest('a[href*="hotmart.com"]') : null;
      if (!anchor) return;
      var updated = applyToHotmartUrl(anchor.getAttribute('href'));
      if (updated && updated !== anchor.getAttribute('href')) {
        anchor.setAttribute('href', updated);
      }
    });
  }

  global.CT4_REFERRAL = {
    STORAGE_KEY: STORAGE_KEY,
    TTL_DAYS: 30,
    getRef: function () {
      return activeRef || readStoredRef();
    },
    setRef: function (code) {
      activeRef = saveRef(code);
      return activeRef;
    },
    applyToHotmartUrl: applyToHotmartUrl
  };
})(window);
