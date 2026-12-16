/**
 * config/novidades.js
 * Lista editável de lançamentos e novidades exibida na seção #novidades da home.
 * Para adicionar uma novidade, insira um objeto no topo do array CT4_NOVIDADES.
 * Os cards são ordenados automaticamente por dateIso (mais recente primeiro).
 */
(function (root) {
  'use strict';

  var CT4_NOVIDADES = [
    {
      id: 'central-social',
      dateIso: '2026-12-16',
      datePt: '16 Dez 2026',
      dateEn: 'Dec 16, 2026',
      badgePt: 'Lançamento',
      badgeEn: 'Launch',
      highlight: true,
      titlePt: 'Central Social (Instagram & Facebook)',
      titleEn: 'Central Social (Instagram & Facebook)',
      summaryPt: 'Gerencie várias contas de Instagram e Facebook em 1 janela no Windows com sessões isoladas: setup R$ 147 + R$ 47/mês ou R$ 697 único.',
      summaryEn: 'Manage multiple Instagram and Facebook accounts in 1 Windows window with isolated sessions: R$ 147 setup + R$ 47/mo or R$ 697 one-time.',
      ctaPt: 'Ver detalhes',
      ctaEn: 'See details',
      hrefPt: '/central-social',
      hrefEn: '/en/central-social',
      buyCtaPt: 'Contratar agora',
      buyCtaEn: 'Hire now',
      buyHref: 'https://pay.hotmart.com/S108971490D'
    },
    {
      id: 'central-emails',
      dateIso: '2026-12-16',
      datePt: '16 Dez 2026',
      dateEn: 'Dec 16, 2026',
      badgePt: 'Lançamento',
      badgeEn: 'Launch',
      highlight: true,
      titlePt: 'Central de E-mails (Gmail, Outlook, Yahoo & Webmail)',
      titleEn: 'Central de E-mails (Gmail, Outlook, Yahoo & Webmail)',
      summaryPt: 'Reúna várias caixas de e-mail em 1 janela no Windows com filtro por provedor e login oficial: setup R$ 147 + R$ 47/mês ou R$ 697 único.',
      summaryEn: 'Keep multiple email inboxes in 1 Windows window with provider filters and official login: R$ 147 setup + R$ 47/mo or R$ 697 one-time.',
      ctaPt: 'Ver detalhes',
      ctaEn: 'See details',
      hrefPt: '/central-emails',
      hrefEn: '/en/central-emails',
      buyCtaPt: 'Contratar agora',
      buyCtaEn: 'Hire now',
      buyHref: 'https://pay.hotmart.com/S108971490D'
    },
    {
      id: 'central-multi-whatsapp',
      dateIso: '2026-12-14',
      datePt: '14 Dez 2026',
      dateEn: 'Dec 14, 2026',
      badgePt: 'Lançamento',
      badgeEn: 'Launch',
      highlight: true,
      titlePt: 'Central Multi-WhatsApp',
      titleEn: 'Central Multi-WhatsApp',
      summaryPt: 'Atendimento multi-atendente no WhatsApp em app desktop: setup R$ 147 + R$ 47/mês ou R$ 697 único.',
      summaryEn: 'Multi-agent WhatsApp desktop desk: R$ 147 setup + R$ 47/mo (BRL) or R$ 697 one-time (BRL).',
      ctaPt: 'Ver detalhes',
      ctaEn: 'See details',
      hrefPt: '/central-whatsapp',
      hrefEn: '/en/central-whatsapp',
      buyCtaPt: 'Contratar agora',
      buyCtaEn: 'Hire now',
      buyHref: 'https://pay.hotmart.com/S108971490D'
    },
    {
      id: 'placa-pix-5-modelos',
      dateIso: '2026-12-12',
      datePt: '12 Dez 2026',
      dateEn: 'Dec 12, 2026',
      badgePt: 'Grátis',
      badgeEn: 'Free Tool',
      highlight: false,
      titlePt: 'Placa Pix com 5 modelos',
      titleEn: 'Pix Counter Sign with 5 templates',
      summaryPt: 'Gere grátis sua placa Pix personalizada para imprimir no balcão em 5 modelos prontos.',
      summaryEn: 'Generate your free custom counter Pix sign ready to print in 5 ready-made templates.',
      ctaPt: 'Criar placa grátis',
      ctaEn: 'Create free sign',
      hrefPt: '/placa-pix',
      hrefEn: '/placa-pix'
    },
    {
      id: 'vitrine-53-produtos',
      dateIso: '2026-12-10',
      datePt: '10 Dez 2026',
      dateEn: 'Dec 10, 2026',
      badgePt: 'Catálogo',
      badgeEn: 'Catalog',
      highlight: false,
      titlePt: 'Vitrine com 53 produtos Express',
      titleEn: 'Showcase with 53 Express products',
      summaryPt: 'Explore 53 sistemas e catálogos Express prontos para ativar sem mensalidade obrigatória.',
      summaryEn: 'Explore 53 Express systems and digital catalogs ready to activate with no mandatory monthly fee.',
      ctaPt: 'Explorar vitrine',
      ctaEn: 'Explore catalog',
      hrefPt: '#catalogo-completo',
      hrefEn: '#catalogo-completo'
    }
  ];

  root.CT4_NOVIDADES = CT4_NOVIDADES;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getActiveLang() {
    if (root.Control4I18n && typeof root.Control4I18n.getLanguage === 'function') {
      return root.Control4I18n.getLanguage() === 'en' ? 'en' : 'pt';
    }
    return document.documentElement.lang && document.documentElement.lang.toLowerCase().indexOf('en') === 0
      ? 'en'
      : 'pt';
  }

  function renderNovidades(langOverride) {
    var grid = document.getElementById('novidades-grid');
    if (!grid) return;

    var lang = langOverride === 'en' || langOverride === 'pt' ? langOverride : getActiveLang();
    var isEn = lang === 'en';

    var items = (root.CT4_NOVIDADES || []).slice().sort(function (a, b) {
      return String(b.dateIso || '').localeCompare(String(a.dateIso || ''));
    });

    grid.innerHTML = items.map(function (item) {
      var dateLabel = isEn ? item.dateEn : item.datePt;
      var badgeLabel = isEn ? item.badgeEn : item.badgePt;
      var title = isEn ? item.titleEn : item.titlePt;
      var summary = isEn ? item.summaryEn : item.summaryPt;
      var cta = isEn ? item.ctaEn : item.ctaPt;
      var href = isEn ? (item.hrefEn || item.hrefPt) : item.hrefPt;
      var buyCta = isEn ? item.buyCtaEn : item.buyCtaPt;
      var buyHref = item.buyHref || '';

      var cardClass = item.highlight
        ? 'group rounded-2xl border-2 border-emerald-500/70 bg-gradient-to-br from-emerald-50/80 via-white to-white p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-emerald-600 transition-all flex flex-col justify-between'
        : 'group rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:shadow-md hover:border-sky-300 transition-all flex flex-col justify-between';

      var badgeClass = item.highlight
        ? 'inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white'
        : 'inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-700';

      var linkClass = item.highlight
        ? 'mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 group-hover:text-emerald-800 transition-colors'
        : 'mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 group-hover:text-sky-700 transition-colors';

      var footerHtml = buyHref
        ? '<div class="mt-4 flex flex-wrap items-center gap-2">' +
            '<a href="' + escapeHtml(buyHref) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors">' +
              '<span>' + escapeHtml(buyCta) + '</span>' +
              '<span aria-hidden="true">&rarr;</span>' +
            '</a>' +
            '<a href="' + escapeHtml(href) + '" class="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">' +
              '<span>' + escapeHtml(cta) + '</span>' +
            '</a>' +
          '</div>'
        : '<a href="' + escapeHtml(href) + '" class="' + linkClass + '">' +
            '<span>' + escapeHtml(cta) + '</span>' +
            '<span aria-hidden="true" class="transition-transform group-hover:translate-x-0.5">&rarr;</span>' +
          '</a>';

      return (
        '<article class="' + cardClass + '" data-novidade-id="' + escapeHtml(item.id) + '">' +
          '<div>' +
            '<div class="flex items-center justify-between gap-2 mb-3">' +
              '<span class="' + badgeClass + '">' +
                (item.highlight ? '<span class="h-1.5 w-1.5 rounded-full bg-white animate-pulse"></span>' : '') +
                escapeHtml(badgeLabel) +
              '</span>' +
              '<time datetime="' + escapeHtml(item.dateIso) + '" class="font-mono text-xs text-slate-500">' + escapeHtml(dateLabel) + '</time>' +
            '</div>' +
            '<h3 class="text-lg font-extrabold text-slate-900 leading-snug">' + escapeHtml(title) + '</h3>' +
            '<p class="mt-2 text-sm text-slate-600 leading-relaxed">' + escapeHtml(summary) + '</p>' +
          '</div>' +
          footerHtml +
        '</article>'
      );
    }).join('');
  }

  function initNovidades() {
    renderNovidades();
    if (root.Control4I18n && typeof root.Control4I18n.onLanguageChange === 'function') {
      root.Control4I18n.onLanguageChange(renderNovidades);
    }
  }

  root.renderCt4Novidades = renderNovidades;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNovidades);
  } else {
    initNovidades();
  }
})(typeof window !== 'undefined' ? window : globalThis);
