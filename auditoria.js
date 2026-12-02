(function () {
  'use strict';

  const WA_PHONE = '5512988600746';

  const CHANNEL_PROFILES = {
    direct: {
      label: 'Só Instagram / Direct',
      score: 38,
      lossRate: 0.28,
      lossLabel: 'pedidos perdidos por demora ou atrito no Direct',
      bottlenecks: [
        'Cliente desiste esperando preço e disponibilidade no Direct',
        'Sem catálogo organizado para comparar peças e montar carrinho',
        'Atendimento manual repetitivo sem fechamento automático no WhatsApp',
      ],
    },
    linktree: {
      label: 'Linktree genérico',
      score: 44,
      lossRate: 0.22,
      lossLabel: 'vendas perdidas por falta de vitrine e carrinho',
      bottlenecks: [
        'Lista genérica de botões sem fotos, preços ou botão de compra',
        'Visitante precisa abrir várias abas e acaba saindo antes de pedir',
        'Zero estrutura de SEO local ou dados para Google e IAs',
      ],
    },
    marketplace: {
      label: 'Marketplace com taxa 15%–27%',
      score: 52,
      lossRate: 0.21,
      lossLabel: 'em comissões pagas a plataformas por ano',
      bottlenecks: [
        'Margem corroída por taxas de 15% a 27% em cima de cada venda',
        'Cliente fiel compra no app terceiro em vez do seu canal direto',
        'Dependência total de regras, repasses e algoritmo da plataforma',
      ],
    },
  };

  const form = document.getElementById('audit-form');
  const bizNameInput = document.getElementById('biz-name');
  const bizHandleInput = document.getElementById('biz-handle');
  const bizRevenueInput = document.getElementById('biz-revenue');
  const canvas = document.getElementById('audit-card-canvas');
  const scoreBadge = document.getElementById('score-badge');
  const summaryHeadline = document.getElementById('summary-headline');
  const downloadBtn = document.getElementById('download-audit-btn');
  const shareBtn = document.getElementById('share-audit-btn');
  const waCta = document.getElementById('audit-wa-cta');
  const psCurrentScoreEl = document.getElementById('ps-current-score');
  const psStatusEl = document.getElementById('pagespeed-status');

  let livePageSpeedScore = null;
  let lastTestedUrl = '';

  function formatBRL(val) {
    return Number(val || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    });
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let currentY = y;

    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        line = words[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
    }
    return currentY;
  }

  function computeDiagnostic() {
    const name = (bizNameInput.value || '').trim() || 'Seu Negócio';
    const handle = (bizHandleInput.value || '').trim() || '@seunegocio';
    const monthlyRevenue = Math.max(500, Number(bizRevenueInput.value) || 6000);
    const checked = document.querySelector('input[name="biz-channel"]:checked');
    const channelKey = checked ? checked.value : 'direct';
    const profile = CHANNEL_PROFILES[channelKey] || CHANNEL_PROFILES.direct;

    let score = profile.score;
    if (livePageSpeedScore !== null) {
      score = livePageSpeedScore;
    } else if (handle.includes('.com') || handle.includes('http')) {
      score = Math.min(64, score + 6);
    }

    const annualLoss = Math.round(monthlyRevenue * profile.lossRate * 12);

    return {
      name,
      handle,
      monthlyRevenue,
      channelKey,
      channelLabel: profile.label,
      score,
      annualLoss,
      lossLabel: profile.lossLabel,
      bottlenecks: profile.bottlenecks,
    };
  }

  function renderAuditCanvas(data) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#1E293B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Top badge
    ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
    ctx.beginPath();
    ctx.roundRect(64, 60, 470, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('AUDITORIA DE PRESENÇA DIGITAL', 88, 90);

    // Business name & handle
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 48px Inter, sans-serif';
    ctx.fillText(data.name.slice(0, 28), 64, 175);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText(data.handle.slice(0, 38) + '  •  ' + data.channelLabel, 64, 218);

    // Score + Annual Loss Cards
    // Score card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(64, 265, 310, 210, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('NOTA ATUAL', 92, 312);

    ctx.fillStyle = data.score < 45 ? '#F59E0B' : '#38BDF8';
    ctx.font = '800 84px "JetBrains Mono", monospace';
    ctx.fillText(String(data.score), 92, 412);
    ctx.fillStyle = '#64748B';
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText('/100', 210, 412);

    // Annual loss card
    ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
    ctx.beginPath();
    ctx.roundRect(402, 265, 614, 210, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FCA5A5';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('DINHEIRO NA MESA POR ANO (ESTIMADO)', 432, 312);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 62px "JetBrains Mono", monospace';
    ctx.fillText(formatBRL(data.annualLoss) + '/ano', 432, 396);

    ctx.fillStyle = '#FECACA';
    ctx.font = '500 22px Inter, sans-serif';
    ctx.fillText(data.lossLabel.slice(0, 52), 432, 442);

    // 3 Bottlenecks section
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText('3 Gargalos Imediatos Identificados:', 64, 548);

    let cardY = 580;
    data.bottlenecks.forEach(function (item, idx) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.beginPath();
      ctx.roundRect(64, cardY, 952, 108, 18);
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.fillText('0' + (idx + 1), 92, cardY + 62);

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '500 24px Inter, sans-serif';
      wrapText(ctx, item, 160, cardY + 46, 820, 32);

      cardY += 126;
    });

    // Footer
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.beginPath();
    ctx.roundRect(64, 968, 952, 64, 16);
    ctx.fill();

    ctx.fillStyle = '#34D399';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('CONTROL 4 // SISTEMAS', 90, 1008);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 21px Inter, sans-serif';
    ctx.fillText('Diagnóstico gratuito • control4sistemas.com.br/auditoria', 430, 1008);
  }

  function updateDiagnostic() {
    const data = computeDiagnostic();
    renderAuditCanvas(data);

    if (scoreBadge) {
      scoreBadge.textContent = data.score + '/100';
      scoreBadge.className =
        'font-mono text-base font-extrabold ' + (data.score < 45 ? 'text-amber-600' : data.score >= 85 ? 'text-emerald-600' : 'text-sky-600');
    }

    if (psCurrentScoreEl) {
      psCurrentScoreEl.textContent = data.score + '/100';
      psCurrentScoreEl.className =
        'text-2xl font-mono font-extrabold ' + (data.score < 50 ? 'text-rose-600' : data.score < 85 ? 'text-amber-600' : 'text-emerald-600');
    }

    if (summaryHeadline) {
      summaryHeadline.textContent =
        data.name + ' pode estar deixando ' + formatBRL(data.annualLoss) + '/ano na mesa';
    }

    if (waCta) {
      const msg =
        'Olá! Fiz o Diagnóstico de Presença Digital no site da Control 4 Sistemas:\n' +
        '• Negócio: ' + data.name + ' (' + data.handle + ')\n' +
        '• Canal atual: ' + data.channelLabel + '\n' +
        '• Nota: ' + data.score + '/100\n' +
        '• Perda estimada: ' + formatBRL(data.annualLoss) + '/ano\n\n' +
        'Quero ver uma prévia da Vitrine Express para o meu negócio!';
      waCta.href = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg);
    }

    return data;
  }

  function normalizeWebsiteUrl(raw) {
    const val = String(raw || '').trim();
    if (!val || val.startsWith('@') || val.includes(' ')) return '';
    if (/^https?:\/\//i.test(val)) return val;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(val)) return 'https://' + val;
    return '';
  }

  async function runPageSpeedCheck(rawHandle) {
    const targetUrl = normalizeWebsiteUrl(rawHandle);
    if (!targetUrl) {
      livePageSpeedScore = null;
      lastTestedUrl = '';
      if (psStatusEl) psStatusEl.textContent = 'Estimativa de canal';
      updateDiagnostic();
      return;
    }
    if (targetUrl === lastTestedUrl && livePageSpeedScore !== null) {
      return;
    }

    if (psStatusEl) psStatusEl.textContent = 'Consultando Google PageSpeed...';
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;

    try {
      const apiUrl =
        'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=' +
        encodeURIComponent(targetUrl) +
        '&strategy=mobile';
      const res = await fetch(apiUrl, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      const rawScore =
        json &&
        json.lighthouseResult &&
        json.lighthouseResult.categories &&
        json.lighthouseResult.categories.performance &&
        json.lighthouseResult.categories.performance.score;

      if (typeof rawScore === 'number') {
        livePageSpeedScore = Math.round(rawScore * 100);
        lastTestedUrl = targetUrl;
        if (psStatusEl) psStatusEl.textContent = 'Google PageSpeed Mobile ao vivo';
      } else {
        throw new Error('Score indisponível');
      }
    } catch (_err) {
      livePageSpeedScore = null;
      if (psStatusEl) psStatusEl.textContent = 'Estimativa (API PageSpeed indisponível)';
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      updateDiagnostic();
    }
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const data = updateDiagnostic();
      runPageSpeedCheck(bizHandleInput ? bizHandleInput.value : '');
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'auditoria_gerada', {
          event_category: 'lead_magnet',
          event_label: data.channelKey,
          value: data.annualLoss,
        });
      }
    });

    form.addEventListener('input', function () {
      if (!normalizeWebsiteUrl(bizHandleInput ? bizHandleInput.value : '')) {
        livePageSpeedScore = null;
        if (psStatusEl) psStatusEl.textContent = 'Estimativa de canal';
      }
      updateDiagnostic();
    });
    form.addEventListener('change', updateDiagnostic);
  }

  if (downloadBtn && canvas) {
    downloadBtn.addEventListener('click', function () {
      const data = updateDiagnostic();
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'negocio';
      const link = document.createElement('a');
      link.download = 'diagnostico-' + slug + '-control4.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async function () {
      const data = updateDiagnostic();
      const text =
        'Diagnóstico Digital (' + data.name + '): Nota ' + data.score + '/100 — ' +
        formatBRL(data.annualLoss) + '/ano deixados na mesa. Faça o seu grátis em https://control4sistemas.com.br/auditoria';
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Diagnóstico Digital - Control 4 Sistemas',
            text: text,
            url: 'https://control4sistemas.com.br/auditoria',
          });
          return;
        } catch (_err) {
          // Fallback to clipboard
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        shareBtn.querySelector('span').textContent = 'Resumo Copiado!';
        setTimeout(function () {
          shareBtn.querySelector('span').textContent = 'Compartilhar Resultado';
        }, 2200);
      }
    });
  }

  if (typeof window.lucide !== 'undefined') {
    window.lucide.createIcons();
  }
  updateDiagnostic();
})();
