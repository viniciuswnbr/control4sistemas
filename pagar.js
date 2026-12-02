(function () {
  'use strict';

  function normalizeAscii(str, maxLen, fallback) {
    var clean = String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9 &.-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
    return (clean || fallback).slice(0, maxLen);
  }

  function normalizePixKey(raw) {
    var key = String(raw || '').trim();
    if (!key) return 'contato@control4sistemas.com.br';
    if (key.indexOf('@') !== -1 || /[a-zA-Z]/.test(key)) {
      return key;
    }
    var digits = key.replace(/\D/g, '');
    if (key.charAt(0) === '+') {
      return '+' + digits;
    }
    if (/[()\s-]/.test(key) && (digits.length === 10 || digits.length === 11)) {
      return '+55' + digits;
    }
    return digits || key;
  }

  function tlv(id, value) {
    var str = String(value);
    var len = String(str.length).padStart(2, '0');
    return id + len + str;
  }

  function crc16ccitt(payload) {
    var crc = 0xffff;
    for (var i = 0; i < payload.length; i += 1) {
      crc ^= payload.charCodeAt(i) << 8;
      for (var j = 0; j < 8; j += 1) {
        if ((crc & 0x8000) !== 0) {
          crc = ((crc << 1) ^ 0x1021) & 0xffff;
        } else {
          crc = (crc << 1) & 0xffff;
        }
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function buildEmvPixWithAmount(storeName, rawKey, city, amountNum) {
    var pixKey = normalizePixKey(rawKey);
    var merchantName = normalizeAscii(storeName, 25, 'PROFISSIONAL');
    var merchantCity = normalizeAscii(city, 15, 'TAUBATE');

    var gui = tlv('00', 'br.gov.bcb.pix');
    var keyField = tlv('01', pixKey);
    var merchantAccount = tlv('26', gui + keyField);
    var amountField = amountNum > 0 ? tlv('54', amountNum.toFixed(2)) : '';
    var additionalData = tlv('62', tlv('05', '***'));

    var withoutCrc =
      tlv('00', '01') +
      merchantAccount +
      tlv('52', '0000') +
      tlv('53', '986') +
      amountField +
      tlv('58', 'BR') +
      tlv('59', merchantName) +
      tlv('60', merchantCity) +
      additionalData +
      '6304';

    return withoutCrc + crc16ccitt(withoutCrc);
  }

  function formatBRL(val) {
    return Number(val || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function slugify(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'cobranca';
  }

  function renderQrSvg(container, emvText, cellSize) {
    if (!container || typeof window.qrcode !== 'function') return;
    var qr = window.qrcode(0, 'M');
    qr.addData(emvText);
    qr.make();
    container.innerHTML = qr.createSvgTag({ cellSize: cellSize || 5, margin: 2 });
  }

  function copyText(text, btn, defaultLabel) {
    if (!text) return;
    var onDone = function () {
      if (btn) {
        btn.textContent = '✓ Código Pix Copiado!';
        setTimeout(function () {
          btn.textContent = defaultLabel;
        }, 2400);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        window.prompt('Copie o código Pix:', text);
      });
    } else {
      window.prompt('Copie o código Pix:', text);
    }
  }

  var params = new URLSearchParams(location.search);
  var pathMatch = location.pathname.match(/\/pagar\/([^/]+)/i);
  var pathClient = pathMatch && pathMatch[1] ? decodeURIComponent(pathMatch[1]) : '';

  var payerView = document.getElementById('payer-view');
  var generatorView = document.getElementById('generator-view');

  function showPayerMode(data) {
    if (generatorView) generatorView.classList.add('hidden');
    if (payerView) payerView.classList.remove('hidden');

    var emv = buildEmvPixWithAmount(data.name, data.pix, data.city, data.amount);
    document.title = 'Pagar ' + formatBRL(data.amount) + ' para ' + data.name + ' via Pix';

    document.getElementById('payer-merchant-name').textContent = data.name;
    document.getElementById('payer-service-desc').textContent = data.desc || 'Cobrança Pix com valor fixo';
    document.getElementById('payer-city-badge').textContent = data.city;
    document.getElementById('payer-amount-display').textContent = formatBRL(data.amount);
    document.getElementById('payer-emv-code').textContent = emv;
    renderQrSvg(document.getElementById('payer-qr-box'), emv, 5);

    var copyBtn = document.getElementById('payer-copy-btn');
    copyBtn.onclick = function () {
      copyText(emv, copyBtn, '📋 Copiar Código Pix Copia-e-Cola');
    };
  }

  function showGeneratorMode() {
    if (payerView) payerView.classList.add('hidden');
    if (generatorView) generatorView.classList.remove('hidden');
  }

  var genName = document.getElementById('gen-name');
  var genKey = document.getElementById('gen-key');
  var genCity = document.getElementById('gen-city');
  var genAmount = document.getElementById('gen-amount');
  var genDesc = document.getElementById('gen-desc');
  var linkOutput = document.getElementById('generated-link-output');
  var copyLinkBtn = document.getElementById('copy-generated-link-btn');
  var shareWaBtn = document.getElementById('share-link-wa-btn');
  var previewBtn = document.getElementById('preview-payer-btn');
  var previewCopyEmvBtn = document.getElementById('preview-copy-emv-btn');

  function getFormData() {
    var name = (genName && genName.value.trim()) || 'Studio Ana Manicure';
    var pix = (genKey && genKey.value.trim()) || 'contato@control4sistemas.com.br';
    var city = (genCity && genCity.value.trim()) || 'Taubate';
    var amount = Math.max(0.01, parseFloat((genAmount && genAmount.value) || '150') || 150);
    var desc = (genDesc && genDesc.value.trim()) || 'Serviço agendado';
    return { name: name, pix: pix, city: city, amount: amount, desc: desc };
  }

  function updateGeneratorPreview() {
    var d = getFormData();
    var emv = buildEmvPixWithAmount(d.name, d.pix, d.city, d.amount);
    var origin = location.protocol === 'file:' ? 'https://control4sistemas.com.br' : location.origin;
    var shareUrl =
      origin +
      '/pagar/' +
      slugify(d.name) +
      '?nome=' + encodeURIComponent(d.name) +
      '&pix=' + encodeURIComponent(d.pix) +
      '&v=' + encodeURIComponent(d.amount.toFixed(2)) +
      '&desc=' + encodeURIComponent(d.desc) +
      '&cidade=' + encodeURIComponent(d.city);

    document.getElementById('preview-merchant').textContent = d.name;
    document.getElementById('preview-desc').textContent = d.desc;
    document.getElementById('preview-amount').textContent = formatBRL(d.amount);
    document.getElementById('preview-emv-text').textContent = emv;
    renderQrSvg(document.getElementById('preview-qr-box'), emv, 4);

    if (linkOutput) linkOutput.value = shareUrl;
    if (shareWaBtn) {
      var waMsg =
        'Olá! Segue o link para pagamento Pix de *' +
        formatBRL(d.amount) +
        '* referente a *' +
        d.desc +
        '* (' +
        d.name +
        '):\n' +
        shareUrl;
      shareWaBtn.href = 'https://wa.me/?text=' + encodeURIComponent(waMsg);
    }
    if (previewCopyEmvBtn) {
      previewCopyEmvBtn.onclick = function () {
        copyText(emv, previewCopyEmvBtn, '📋 Testar Copiar Código Pix Copia-e-Cola');
      };
    }
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', function () {
      copyText(linkOutput.value, copyLinkBtn, 'Copiar Link');
    });
  }

  if (previewBtn) {
    previewBtn.addEventListener('click', function () {
      showPayerMode(getFormData());
    });
  }

  var switchBtn = document.getElementById('switch-to-generator-btn');
  if (switchBtn) {
    switchBtn.addEventListener('click', function () {
      showGeneratorMode();
      updateGeneratorPreview();
    });
  }

  [genName, genKey, genCity, genAmount, genDesc].forEach(function (el) {
    if (el) el.addEventListener('input', updateGeneratorPreview);
  });

  // Detecta se abriu em modo pagador via URL
  var paramPix = params.get('pix');
  var paramVal = parseFloat((params.get('v') || params.get('valor') || '0').replace(',', '.'));
  if (paramPix && !isNaN(paramVal) && paramVal > 0) {
    var nome = params.get('nome') || (pathClient ? pathClient.replace(/-/g, ' ') : 'Profissional');
    showPayerMode({
      name: nome,
      pix: paramPix,
      amount: paramVal,
      desc: params.get('desc') || 'Pagamento Pix',
      city: params.get('cidade') || 'Taubate'
    });
  } else {
    showGeneratorMode();
    updateGeneratorPreview();
  }
})();
