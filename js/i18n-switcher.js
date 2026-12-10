/**
 * i18n-switcher.js — Seletor Bilíngue PT | EN para Control 4 Sistemas
 * Padrão espelhado do CotocoPositivo:
 *  - Idioma padrão: PT-BR (nunca troca sozinho pelo idioma do navegador)
 *  - Prioridade: ?lang= -> localStorage (control4_lang) -> pt
 *  - Preços em BRL: R$ XXX (BRL) na versão EN
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'control4_lang';
  var listeners = [];
  var currentLang = 'pt';

  var PAGE_META = {
    '/': {
      title: 'Control 4 Sistemas — Digital Catalog, WhatsApp Orders & Custom Systems',
      description: 'Online catalog with direct WhatsApp orders and zero per-sale commission. Test your store in 10 seconds or activate Vitrine Express for R$ 397 (BRL).'
    },
    '/index.html': {
      title: 'Control 4 Sistemas — Digital Catalog, WhatsApp Orders & Custom Systems',
      description: 'Online catalog with direct WhatsApp orders and zero per-sale commission. Test your store in 10 seconds or activate Vitrine Express for R$ 397 (BRL).'
    },
    '/testar': {
      title: 'Test Your Store in 10 Seconds (Free) — Control 4 Sistemas',
      description: 'Create a free live preview of your digital catalog with your store name and test WhatsApp orders in 10 seconds.'
    },
    '/testar.html': {
      title: 'Test Your Store in 10 Seconds (Free) — Control 4 Sistemas',
      description: 'Create a free live preview of your digital catalog with your store name and test WhatsApp orders in 10 seconds.'
    },
    '/ativar': {
      title: 'Activate Your Official System — Control 4 Sistemas',
      description: 'Confirm your business details, choose your exclusive link and admin PIN, and activate your Control 4 system.'
    },
    '/ativar.html': {
      title: 'Activate Your Official System — Control 4 Sistemas',
      description: 'Confirm your business details, choose your exclusive link and admin PIN, and activate your Control 4 system.'
    },
    '/privacidade': {
      title: 'Privacy Policy — Control 4 Sistemas',
      description: 'Privacy policy and LGPD data handling for Control 4 Sistemas.'
    },
    '/termos': {
      title: 'Terms of Use — Control 4 Sistemas',
      description: 'Terms of Use for Control 4 Sistemas websites, tools, and digital products.'
    },
    '/duvidas': {
      title: 'FAQ & Support — Control 4 Sistemas',
      description: 'Frequently asked questions about Vitrine Express, activation, Pix, and custom systems.'
    },
    '/comecar': {
      title: 'Get Started — Control 4 Sistemas',
      description: 'Choose how you want to start with Control 4 Sistemas: free 10-second preview or direct activation.'
    }
  };

  var PRODUCT_EN = {
    'vitrine-express': {
      badge: 'Established',
      billing: 'One-time payment • Zero per-sale fee',
      tagline: 'Digital catalog with WhatsApp orders, automatic Pix, and your own admin panel in 24h.',
      ctaLabel: 'Activate Vitrine Express',
      deliverables: [
        'Store published at control4sistemas.com.br/loja/your-brand',
        'Admin Panel with exclusive PIN + fast catalog importer',
        'Structured orders straight to WhatsApp + automatic Pix QR Code',
        '7-day Hotmart guarantee + zero commission per sale'
      ]
    },
    'sistema-por-audio': {
      badge: 'Assisted Setup',
      billing: 'Assisted Setup • One-time payment',
      tagline: 'Send a 1-minute WhatsApp voice note explaining how you work and get your mobile panel ready in 24h.',
      ctaLabel: 'Activate Sistema por Áudio',
      deliverables: [
        'Assisted build from your WhatsApp voice note (zero forms)',
        'Ready in 24h tailored to your business terms and math',
        'Mobile-installed panel (PWA) with no monthly or per-user fee',
        'Future updates and tweaks also requested via WhatsApp audio'
      ]
    },
    'crm-estamparia': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Quotes, artwork approval, production kanban, and deadline tracking for print shops.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Visual order Kanban: Artwork → Production → Ready → Delivered',
        'Client registry, size grids, prints, and order history',
        'Delivery deadline alerts and deposit tracking (50% / 100%)',
        'Founder Access with priority updates included'
      ]
    },
    'controle-revendas': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Consignment bags, stock per reseller, settlements, and commissions without spreadsheets.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Consignment bag tracking per reseller with automatic return dates',
        'Instant settlement and commission calculation',
        'Stock alerts and WhatsApp summary for each reseller',
        'Founder Access with lifetime updates'
      ]
    },
    'orcamento-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Generate professional quotes with auto-calculation, 50% Pix deposit, clean PDF, and 1-click WhatsApp send.',
      ctaLabel: 'Get Founder Access'
    },
    'calc-pro': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Smart pricing calculator: cost, markup, margin, card fees, and instant selling price.',
      ctaLabel: 'Get Founder Access'
    },
    'crm-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Simple client & deal pipeline with follow-up reminders and 1-click WhatsApp outreach.',
      ctaLabel: 'Get Founder Access'
    },
    'pagina-vendas-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'High-converting sales page builder with instant WhatsApp or checkout CTA.',
      ctaLabel: 'Get Founder Access'
    },
    'captura-leads-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Lead capture page with instant qualification and direct WhatsApp handoff.',
      ctaLabel: 'Get Founder Access'
    },
    'proposta-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Clean commercial proposals ready to print as PDF or send via WhatsApp in seconds.',
      ctaLabel: 'Get Founder Access'
    }
  };

  // Generic EN fallback for the remaining Express catalog products
  var DEFAULT_LABS_EN = {
    badge: 'Labs • Founder Access',
    billing: 'Founder Access • One-time payment',
    ctaLabel: 'Get Founder Access'
  };

  var EN_DICT = {
    // Shared Nav & Header
    'nav.bases': 'Ready Bases',
    'nav.portfolio': 'V1 Portfolio',
    'nav.diag': 'Diagnosis',
    'nav.margin': 'Margin Calculator',
    'nav.lotteries': 'Caixa Lotteries',
    'nav.partners': 'Partners',
    'nav.quote_cta': 'Request Quote',
    'nav.faq': 'FAQ',
    'nav.back_site': 'Back to site',
    'nav.back_catalog': '← Catalog',

    // Index — Hero
    'idx.hero_badge': 'Digital Catalog & WhatsApp Orders',
    'idx.hero_h1_html': 'Your online catalog with direct WhatsApp orders — <span class="text-sky-600">zero per-sale fee.</span>',
    'idx.hero_sub_html': 'Create a free preview with your store name in 10 seconds or activate your full storefront for <strong class="text-slate-900">R$ 397 (BRL)</strong> (one-time payment, no mandatory monthly fee).',
    'idx.hero_cta_test': 'Test My Store Free',
    'idx.hero_cta_real': '👀 See Live Working Store (Ateliê Fio & Alma) ↗',
    'idx.hero_p1': 'Runs in Browser',
    'idx.hero_p2': 'No Per-User Monthly Fee',
    'idx.hero_p3': '100% Custom-Fit',
    'idx.hero_audio': 'Prefer to explain by WhatsApp voice note? We build your system in 24h →',
    'idx.mockup_title': 'Orders & Clients Control',
    'idx.mockup_sub': 'Interactive example: search, add, edit, or delete',
    'idx.mockup_add': 'New Record',

    // Index — Sections
    'idx.labs_badge': 'CONTROL 4 LABS • 50+ EXPRESS SYSTEMS',
    'idx.labs_title': 'Ready-to-Use Digital Systems (One-Time Payment)',
    'idx.labs_sub': 'No monthly subscription per user. Pick a system, test the interactive preview, and activate in minutes. Interfaces & delivered materials in Portuguese (Brazil).',
    'idx.labs_preview_btn': 'View Preview',
    'idx.labs_buy_btn': 'Get Kit →',
    'idx.pt_content_notice': 'Note: System interfaces and delivered templates are currently in Portuguese (Brazil). Prices in BRL.',
    'idx.wa_float_status': 'Support • Online',
    'idx.wa_float_label': 'Choose Solution',
    'idx.wa_float_href': 'https://wa.me/5512988600746?text=Hello!%20I%20came%20from%20Control%204%20Sistemas.%20I%20am%20interested%20in%3A%0A1.%20Vitrine%20Express%0A2.%20Professional%20Website%0A3.%20Custom%20System',

    // Index — Footer
    'idx.footer_loc': 'Serving Vale do Paraíba (SP) and all of Brazil.',
    'idx.footer_packages': 'Packages',
    'idx.footer_audit': 'Free Audit',
    'idx.footer_pix': 'Free Pix Sign',
    'idx.footer_partner_kit': 'Partner Kit',
    'idx.footer_quote': 'Quote',
    'idx.footer_yt': 'YouTube Channel',
    'idx.footer_niches': 'Solutions by Segment',
    'idx.footer_privacy': 'Privacy Policy',
    'idx.footer_terms': 'Terms of Use',

    // Testar (/testar)
    'tst.badge': '⚡ No sign-up • No credit card • Instant result',
    'tst.h1': 'Test Your Ready Store in 10 Seconds (Free)',
    'tst.sub': 'Fill in the 3 fields below and see your digital catalog running with your store name and orders arriving straight to your WhatsApp.',
    'tst.step1': 'Name & Link',
    'tst.step2': 'WhatsApp & Niche',
    'tst.step3': 'Preview Ready',
    'tst.label_name': '1. Your store or business name',
    'tst.ph_name': 'E.g.: Ana’s Bakery',
    'tst.label_slug': 'Your exclusive link (live check)',
    'tst.slug_hint': 'Type the name above to check your link availability.',
    'tst.btn_continue': 'Continue →',
    'tst.label_segment': '2. Business segment',
    'tst.label_whats': 'Your WhatsApp (with area code)',
    'tst.btn_back': '← Back',
    'tst.btn_generate': '⚡ Generate My Preview Now',
    'tst.ready_badge': '✅ Personalized Preview Ready!',
    'tst.ready_title': 'Your store is ready to test',
    'tst.ready_sub_html': 'Open your interactive storefront to simulate a real WhatsApp order or claim your official link <code id="preview-ready-slug" class="text-emerald-300 font-mono"></code> now.',
    'tst.btn_open_live': '👀 Open My Live Preview →',
    'tst.btn_activate': '🚀 Activate Official Link Now',

    // Ativar (/ativar)
    'act.header_tag': '24/7 Self-Service Activation',
    'act.badge_default': '🚀 Final Step • Automatic Setup',
    'act.title_default': 'Activate Your Official Vitrine Express',
    'act.sub_default': 'Confirm your store details, choose your exclusive link and 4-digit admin PIN.',
    'act.notice_pt': 'Delivered system & templates are in Portuguese (Brazil) • Prices in BRL.',
    'act.lbl_name': 'Store or Business Name',
    'act.lbl_niche': 'Segment / Niche',
    'act.lbl_slug': 'Exclusive Store Link',
    'act.lbl_whats': 'WhatsApp to Receive Orders',
    'act.lbl_pin': '4-Digit Admin Panel PIN',
    'act.lbl_email': 'Email for Access & Receipt',
    'act.btn_submit_default': '🔒 Proceed to Secure Checkout & Activate',
    'act.wa_help': 'Need help? Chat on WhatsApp',

    // App (/app — 53 Express Products Universal Engine)
    'app.mode_badge': '🧪 Labs • Local Simulator',
    'app.btn_tour': '🎯 Tour',
    'app.btn_feedback': '💡 Suggest Improvement',
    'app.btn_founder': '🚀 Get Founder Access',

    // Legal / Shared
    'prv.h1': 'Privacy Policy',
    'trm.h1': 'Terms of Use',
    'duv.h1': 'Frequently Asked Questions'
  };

  function getInitialLang() {
    try {
      var params = new URLSearchParams(root.location.search || '');
      var q = (params.get('lang') || '').toLowerCase();
      if (q === 'en' || q === 'pt') {
        localStorage.setItem(STORAGE_KEY, q);
        return q;
      }
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'pt') return saved;
    } catch (_e) {}
    return 'pt';
  }

  function getLanguage() {
    return currentLang;
  }

  function t(key, ptFallback) {
    if (currentLang === 'en' && EN_DICT[key]) return EN_DICT[key];
    return ptFallback !== undefined ? ptFallback : key;
  }

  function getProductField(code, field, ptFallback) {
    if (currentLang !== 'en') return ptFallback;
    var p = PRODUCT_EN[code] || DEFAULT_LABS_EN;
    if (field === 'priceFormatted' && ptFallback) {
      return ptFallback.indexOf('(BRL)') === -1 ? ptFallback + ' (BRL)' : ptFallback;
    }
    return p[field] !== undefined ? p[field] : ptFallback;
  }

  function applyPageMeta(lang) {
    var path = (root.location && root.location.pathname) || '/';
    var meta = PAGE_META[path];
    if (!meta) return;
    if (!root.__ct4PtTitle) root.__ct4PtTitle = document.title;
    var descEl = document.querySelector('meta[name="description"]');
    if (descEl && !root.__ct4PtDesc) root.__ct4PtDesc = descEl.getAttribute('content') || '';

    if (lang === 'en') {
      document.title = meta.title;
      if (descEl && meta.description) descEl.setAttribute('content', meta.description);
    } else {
      document.title = root.__ct4PtTitle;
      if (descEl && root.__ct4PtDesc !== undefined) descEl.setAttribute('content', root.__ct4PtDesc);
    }
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'pt';

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      if (!el.hasAttribute('data-i18n-pt')) el.setAttribute('data-i18n-pt', el.textContent);
      el.textContent = currentLang === 'en' && EN_DICT[key] ? EN_DICT[key] : el.getAttribute('data-i18n-pt');
    }

    var htmlNodes = document.querySelectorAll('[data-i18n-html]');
    for (var h = 0; h < htmlNodes.length; h += 1) {
      var hel = htmlNodes[h];
      var hkey = hel.getAttribute('data-i18n-html');
      if (!hel.hasAttribute('data-i18n-html-pt')) hel.setAttribute('data-i18n-html-pt', hel.innerHTML);
      hel.innerHTML = currentLang === 'en' && EN_DICT[hkey] ? EN_DICT[hkey] : hel.getAttribute('data-i18n-html-pt');
    }

    var phNodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var p = 0; p < phNodes.length; p += 1) {
      var pel = phNodes[p];
      var pkey = pel.getAttribute('data-i18n-placeholder');
      if (!pel.hasAttribute('data-i18n-ph-pt')) pel.setAttribute('data-i18n-ph-pt', pel.getAttribute('placeholder') || '');
      pel.setAttribute('placeholder', currentLang === 'en' && EN_DICT[pkey] ? EN_DICT[pkey] : pel.getAttribute('data-i18n-ph-pt'));
    }

    var hrefNodes = document.querySelectorAll('[data-i18n-href]');
    for (var r = 0; r < hrefNodes.length; r += 1) {
      var rel = hrefNodes[r];
      var rkey = rel.getAttribute('data-i18n-href');
      if (!rel.hasAttribute('data-i18n-href-pt')) rel.setAttribute('data-i18n-href-pt', rel.getAttribute('href') || '');
      rel.setAttribute('href', currentLang === 'en' && EN_DICT[rkey] ? EN_DICT[rkey] : rel.getAttribute('data-i18n-href-pt'));
    }

    document.documentElement.lang = currentLang === 'en' ? 'en' : 'pt-BR';
    applyPageMeta(currentLang);
    translateLabsGrid(currentLang);

    var btns = document.querySelectorAll('.ct4-lang-btn');
    for (var j = 0; j < btns.length; j += 1) {
      var active = btns[j].getAttribute('data-lang') === currentLang;
      btns[j].setAttribute('aria-pressed', active ? 'true' : 'false');
      btns[j].style.opacity = active ? '1' : '0.58';
      btns[j].style.fontWeight = active ? '800' : '600';
      btns[j].style.textDecoration = active ? 'underline' : 'none';
    }

    for (var k = 0; k < listeners.length; k += 1) {
      try { listeners[k](currentLang); } catch (_e) {}
    }
  }

  function translateLabsGrid(lang) {
    var grid = document.getElementById('labs-products-grid');
    if (!grid) return;
    var cards = grid.querySelectorAll('article[data-labs-category]');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var links = card.querySelectorAll('a');
      for (var l = 0; l < links.length; l += 1) {
        var a = links[l];
        if (!a.hasAttribute('data-i18n-pt')) a.setAttribute('data-i18n-pt', a.textContent);
        var ptTxt = a.getAttribute('data-i18n-pt') || '';
        if (lang === 'en') {
          if (ptTxt.indexOf('Ver Prévia') !== -1) a.textContent = 'View Preview';
          else if (ptTxt.indexOf('Garantir Kit') !== -1) a.textContent = 'Get Kit →';
          else if (ptTxt.indexOf('Ativar') !== -1) a.textContent = ptTxt.replace('Ativar', 'Activate');
        } else {
          a.textContent = ptTxt;
        }
      }
      var spans = card.querySelectorAll('span');
      for (var s = 0; s < spans.length; s += 1) {
        var sp = spans[s];
        if (sp.children.length > 0) continue;
        if (!sp.hasAttribute('data-i18n-pt')) sp.setAttribute('data-i18n-pt', sp.textContent);
        var spt = sp.getAttribute('data-i18n-pt') || '';
        if (lang === 'en') {
          if (spt.indexOf('Labs • Acesso Fundador') !== -1) sp.textContent = 'Labs • Founder Access';
          else if (/^R\$\s*\d+/.test(spt.trim()) && spt.indexOf('(BRL)') === -1) sp.textContent = spt.trim() + ' (BRL)';
        } else {
          sp.textContent = spt;
        }
      }
    }
    var allBtn = document.querySelector('#labs-category-filters button[data-filter="all"]');
    if (allBtn) {
      if (!allBtn.hasAttribute('data-i18n-pt')) allBtn.setAttribute('data-i18n-pt', allBtn.textContent);
      var abt = allBtn.getAttribute('data-i18n-pt') || '';
      allBtn.textContent = lang === 'en' ? abt.replace('Todos', 'All') : abt;
    }
  }

  function injectStyles() {
    if (document.getElementById('ct4-i18n-styles')) return;
    var style = document.createElement('style');
    style.id = 'ct4-i18n-styles';
    style.textContent = [
      '.ct4-lang-switch{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:1px solid rgba(148,163,184,0.45);background:rgba(15,23,42,0.06);font-size:0.75rem;line-height:1;flex-shrink:0;color:inherit;}',
      '.ct4-lang-btn{background:none;border:none;color:inherit;cursor:pointer;padding:2px 3px;font:inherit;letter-spacing:0.04em;}',
      '.ct4-lang-sep{opacity:0.4;user-select:none;}'
    ].join('');
    document.head.appendChild(style);
  }

  function mountSwitcher() {
    injectStyles();
    if (document.querySelector('.ct4-lang-switch')) return;

    var header = document.querySelector('header');
    var container =
      (header && header.querySelector('.flex.items-center.gap-3')) ||
      (header && header.querySelector('.flex.items-center.gap-4')) ||
      (header && header.querySelector('.flex.items-center.gap-2.flex-wrap')) ||
      (header && header.querySelector('.flex.items-center.justify-between')) ||
      header ||
      document.body;
    if (!container) return;

    var wrap = document.createElement('div');
    wrap.className = 'ct4-lang-switch';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language selector PT / EN');
    wrap.innerHTML =
      '<button type="button" class="ct4-lang-btn" data-lang="pt" aria-pressed="true">PT</button>' +
      '<span class="ct4-lang-sep">|</span>' +
      '<button type="button" class="ct4-lang-btn" data-lang="en" aria-pressed="false">EN</button>';

    container.appendChild(wrap);

    var buttons = wrap.querySelectorAll('.ct4-lang-btn');
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].addEventListener('click', function () {
        var next = this.getAttribute('data-lang') || 'pt';
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (_e) {}
        applyLanguage(next);
      });
    }
  }

  function onLanguageChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  document.addEventListener('DOMContentLoaded', function () {
    mountSwitcher();
    applyLanguage(getInitialLang());
  });

  root.Control4I18n = {
    applyLanguage: applyLanguage,
    getLanguage: getLanguage,
    getInitialLang: getInitialLang,
    t: t,
    getProductField: getProductField,
    onLanguageChange: onLanguageChange,
    EN_DICT: EN_DICT,
    PRODUCT_EN: PRODUCT_EN
  };
})(typeof window !== 'undefined' ? window : globalThis);
