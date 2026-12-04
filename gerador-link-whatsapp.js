(function () {
  'use strict';

  var phoneInput = document.getElementById('wa-phone');
  var messageInput = document.getElementById('wa-message');
  var urlOutput = document.getElementById('wa-generated-url');
  var copyBtn = document.getElementById('wa-copy-link-btn');
  var testBtn = document.getElementById('wa-test-link-btn');
  var qrCanvas = document.getElementById('wa-qr-canvas');
  var downloadQrBtn = document.getElementById('wa-download-qr-btn');

  function cleanPhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 11 && digits.indexOf('55') !== 0) {
      digits = '55' + digits;
    }
    return digits || '5512999999999';
  }

  function buildUrl() {
    var phone = cleanPhone(phoneInput && phoneInput.value);
    var msg = (messageInput && messageInput.value ? messageInput.value : '').trim();
    var base = 'https://wa.me/' + phone;
    return msg ? base + '?text=' + encodeURIComponent(msg) : base;
  }

  function renderQr(url) {
    if (!qrCanvas || typeof window.qrcode !== 'function') return;
    var ctx = qrCanvas.getContext('2d');
    var size = qrCanvas.width || 240;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    var qr = window.qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    var count = qr.getModuleCount();
    var padding = 16;
    var cell = (size - padding * 2) / count;

    ctx.fillStyle = '#0F172A';
    for (var r = 0; r < count; r += 1) {
      for (var c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(padding + c * cell, padding + r * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  function updateAll() {
    var url = buildUrl();
    if (urlOutput) urlOutput.textContent = url;
    if (testBtn) testBtn.href = url;
    renderQr(url);
  }

  if (phoneInput) phoneInput.addEventListener('input', updateAll);
  if (messageInput) messageInput.addEventListener('input', updateAll);

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var url = buildUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          copyBtn.textContent = '✓ Link Copiado!';
          setTimeout(function () {
            copyBtn.textContent = '📋 Copiar Link';
          }, 2000);
        });
      }
    });
  }

  if (downloadQrBtn && qrCanvas) {
    downloadQrBtn.addEventListener('click', function () {
      var link = document.createElement('a');
      link.download = 'qrcode-whatsapp.png';
      link.href = qrCanvas.toDataURL('image/png');
      link.click();
    });
  }

  updateAll();
})();
