(function () {
  'use strict';

  const storeInput = document.getElementById('pix-store-name');
  const keyInput = document.getElementById('pix-key');
  const cityInput = document.getElementById('pix-city');
  const colorInput = document.getElementById('pix-color');
  const logoInput = document.getElementById('pix-logo');
  const clearLogoBtn = document.getElementById('clear-logo-btn');
  const emvPreview = document.getElementById('emv-preview');
  const copyEmvBtn = document.getElementById('copy-emv-btn');
  const canvas = document.getElementById('pix-plaque-canvas');
  const downloadPngBtn = document.getElementById('download-pix-png');
  const printA4Btn = document.getElementById('print-pix-a4');
  const trojanCard = document.getElementById('placa-pix-trojan-card');
  const trojanCta = document.getElementById('placa-pix-trojan-cta');

  let loadedLogoImg = null;

  function normalizeAscii(str, maxLen, fallback) {
    const clean = String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9 &.-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
    return (clean || fallback).slice(0, maxLen);
  }

  function normalizePixKey(raw) {
    const key = String(raw || '').trim();
    if (!key) return 'contato@control4sistemas.com.br';
    // Se tiver @ ou letras (exceto telefone com +), trata como e-mail ou chave aleatória
    if (key.includes('@') || /[a-zA-Z]/.test(key)) {
      return key;
    }
    const digits = key.replace(/\D/g, '');
    // Telefone BR: 10 ou 11 dígitos sem +55 -> prefixa +55
    if (key.startsWith('+')) {
      return '+' + digits;
    }
    // Se 11 dígitos e o terceiro dígito é 9 (celular) e usuário digitou com parênteses/traço ou sem:
    // Mantém 11 dígitos como CPF se for só números e não parecer telefone formatado,
    // mas se tiver parênteses/espaço ou começar com DDD+9, prefixa +55 apenas se formatado como fone.
    if (/[()\s-]/.test(key) && (digits.length === 10 || digits.length === 11)) {
      return '+55' + digits;
    }
    return digits || key;
  }

  function tlv(id, value) {
    const str = String(value);
    const len = String(str.length).padStart(2, '0');
    return id + len + str;
  }

  function crc16ccitt(payload) {
    let crc = 0xffff;
    for (let i = 0; i < payload.length; i += 1) {
      crc ^= payload.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j += 1) {
        if ((crc & 0x8000) !== 0) {
          crc = ((crc << 1) ^ 0x1021) & 0xffff;
        } else {
          crc = (crc << 1) & 0xffff;
        }
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function buildEmvPixPayload(storeName, rawKey, city) {
    const pixKey = normalizePixKey(rawKey);
    const merchantName = normalizeAscii(storeName, 25, 'LOJA');
    const merchantCity = normalizeAscii(city, 15, 'TAUBATE');

    const gui = tlv('00', 'br.gov.bcb.pix');
    const keyField = tlv('01', pixKey);
    const merchantAccount = tlv('26', gui + keyField);
    const additionalData = tlv('62', tlv('05', '***'));

    const withoutCrc =
      tlv('00', '01') +
      merchantAccount +
      tlv('52', '0000') +
      tlv('53', '986') +
      tlv('58', 'BR') +
      tlv('59', merchantName) +
      tlv('60', merchantCity) +
      additionalData +
      '6304';

    return withoutCrc + crc16ccitt(withoutCrc);
  }

  function drawPlaque() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const storeName = (storeInput.value || '').trim() || 'Minha Loja';
    const rawKey = (keyInput.value || '').trim() || 'contato@control4sistemas.com.br';
    const city = (cityInput.value || '').trim() || 'Taubaté';
    const primaryColor = (colorInput.value || '#059669').trim();

    const emvPayload = buildEmvPixPayload(storeName, rawKey, city);
    if (emvPreview) {
      emvPreview.textContent = emvPayload;
    }
    if (trojanCta) {
      trojanCta.href = '/testar?nome=' + encodeURIComponent(storeName) + '&origem=placa-pix';
    }

    // Fundo branco
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Borda externa sutil
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    // Cabeçalho colorido
    const headerH = loadedLogoImg ? 290 : 230;
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, W, headerH);

    let titleY = 128;
    if (loadedLogoImg) {
      const boxSize = 116;
      const logoX = (W - boxSize) / 2;
      const logoY = 36;
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(logoX - 8, logoY - 8, boxSize + 16, boxSize + 16, 22);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(logoX, logoY, boxSize, boxSize, 16);
      ctx.clip();

      const scale = Math.max(boxSize / loadedLogoImg.width, boxSize / loadedLogoImg.height);
      const drawW = loadedLogoImg.width * scale;
      const drawH = loadedLogoImg.height * scale;
      ctx.drawImage(
        loadedLogoImg,
        logoX + (boxSize - drawW) / 2,
        logoY + (boxSize - drawH) / 2,
        drawW,
        drawH
      );
      ctx.restore();
      titleY = 216;
    }

    // Nome da loja
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.fillText(storeName.slice(0, 28), W / 2, titleY);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(city.toUpperCase(), W / 2, titleY + 40);

    // Selo "PAGUE COM PIX"
    const badgeY = headerH + 54;
    ctx.fillStyle = '#F1F5F9';
    ctx.beginPath();
    ctx.roundRect((W - 360) / 2, badgeY, 360, 56, 28);
    ctx.fill();
    ctx.fillStyle = primaryColor;
    ctx.font = '800 26px "JetBrains Mono", monospace';
    ctx.fillText('PAGUE COM PIX', W / 2, badgeY + 37);

    // QR Code central
    const qrTop = badgeY + 90;
    const qrBoxSize = 520;
    const qrLeft = (W - qrBoxSize) / 2;

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(qrLeft - 24, qrTop - 24, qrBoxSize + 48, qrBoxSize + 48, 28);
    ctx.fill();
    ctx.stroke();

    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(emvPayload);
      qr.make();
      const count = qr.getModuleCount();
      const cellSize = qrBoxSize / count;
      ctx.fillStyle = '#0F172A';
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(
              qrLeft + c * cellSize,
              qrTop + r * cellSize,
              Math.ceil(cellSize),
              Math.ceil(cellSize)
            );
          }
        }
      }
    }

    // Chave Pix abaixo do QR
    const keySectionY = qrTop + qrBoxSize + 86;
    ctx.fillStyle = '#64748B';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('CHAVE PIX', W / 2, keySectionY);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(rawKey.slice(0, 42), W / 2, keySectionY + 40);

    ctx.fillStyle = '#475569';
    ctx.font = '500 22px Inter, sans-serif';
    ctx.fillText('Aponte a câmera do app do seu banco para pagar', W / 2, keySectionY + 86);

    // Rodapé discreto
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, H - 84, W, 84);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, H - 84);
    ctx.lineTo(W, H - 84);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '500 18px Inter, sans-serif';
    ctx.fillText(
      'Gerado gratuitamente por Control 4 Sistemas — Crie também seu catálogo WhatsApp sem taxas',
      W / 2,
      H - 36
    );
    ctx.textAlign = 'left';
  }

  // Event listeners
  [storeInput, keyInput, cityInput, colorInput].forEach(function (el) {
    if (el) {
      el.addEventListener('input', drawPlaque);
    }
  });

  document.querySelectorAll('.color-preset').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const c = btn.getAttribute('data-color');
      if (c && colorInput) {
        colorInput.value = c;
        drawPlaque();
      }
    });
  });

  if (logoInput) {
    logoInput.addEventListener('change', function () {
      const file = logoInput.files && logoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          loadedLogoImg = img;
          if (clearLogoBtn) clearLogoBtn.classList.remove('hidden');
          drawPlaque();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (clearLogoBtn) {
    clearLogoBtn.addEventListener('click', function () {
      loadedLogoImg = null;
      if (logoInput) logoInput.value = '';
      clearLogoBtn.classList.add('hidden');
      drawPlaque();
    });
  }

  if (copyEmvBtn && emvPreview) {
    copyEmvBtn.addEventListener('click', async function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(emvPreview.textContent || '');
        copyEmvBtn.textContent = 'Copiado!';
        setTimeout(function () {
          copyEmvBtn.textContent = 'Copiar código';
        }, 2000);
      }
    });
  }

  function highlightTrojanCard() {
    if (!trojanCard) return;
    trojanCard.classList.add('ring-2', 'ring-emerald-500', 'shadow-lg');
  }

  if (downloadPngBtn && canvas) {
    downloadPngBtn.addEventListener('click', function () {
      const slug = (storeInput.value || 'loja')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'loja';
      const link = document.createElement('a');
      link.download = 'placa-pix-' + slug + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      highlightTrojanCard();
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'placa_pix_download_png', { event_category: 'lead_magnet' });
      }
    });
  }

  if (printA4Btn) {
    printA4Btn.addEventListener('click', function () {
      highlightTrojanCard();
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'placa_pix_print_a4', { event_category: 'lead_magnet' });
      }
      window.print();
    });
  }

  if (trojanCta) {
    trojanCta.addEventListener('click', function () {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'placa_pix_trojan_cta_click', { event_category: 'lead_magnet' });
      }
      if (typeof window.clarity === 'function') {
        window.clarity('event', 'placa_pix_trojan_cta_click');
      }
    });
  }

  if (typeof window.lucide !== 'undefined') {
    window.lucide.createIcons();
  }
  drawPlaque();
})();
