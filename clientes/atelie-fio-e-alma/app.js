(function () {
  'use strict';

  function resolveTenantSlug() {
    var params = new URLSearchParams(location.search);
    var querySlug = params.get('loja') || params.get('tenant');
    if (querySlug) {
      return querySlug.trim().toLowerCase();
    }
    var lojaMatch = location.pathname.match(/\/loja\/([^/]+)/i);
    if (lojaMatch && lojaMatch[1]) {
      return decodeURIComponent(lojaMatch[1]).trim().toLowerCase();
    }
    var clienteMatch = location.pathname.match(/\/clientes\/([^/]+)/i);
    if (clienteMatch && clienteMatch[1]) {
      return decodeURIComponent(clienteMatch[1]).trim().toLowerCase();
    }
    return 'atelie-fio-e-alma';
  }

  var TENANT_SLUG = resolveTenantSlug();
  var STORAGE_PREFIX = 'ct4_whitelabel_v2:';
  var storeKey = STORAGE_PREFIX + TENANT_SLUG;
  var CONFIG_STORAGE_KEY = storeKey + ':config';
  var CART_STORAGE_KEY = storeKey + ':cart';
  var INFRA_STORAGE_KEY = STORAGE_PREFIX + 'infra_config';
  var PIN_SESSION_KEY = storeKey + ':admin_pin_hash';
  var CUSTOMER_STORAGE_KEY = 'atelie_fio_alma_cliente';
  var BUYER_PROFILE_KEY = 'ct4_buyer_profile';

  var QUICK_COLORS = [
    { label: 'Cru', swatch: '#F2ECE1' },
    { label: 'Terracota', swatch: '#B85D43' },
    { label: 'Verde Musgo', swatch: '#4A5D3F' },
    { label: 'Mostarda', swatch: '#D49B27' },
    { label: 'Cinza', swatch: '#8E8E8E' },
    { label: 'Outra cor', swatch: 'conic-gradient(#B85D43, #D49B27, #4A5D3F, #8E8E8E, #B85D43)' }
  ];
  var QUICK_SIZES = ['Padrão', 'P', 'M', 'G'];

  // Credenciais públicas de produção (nunca incluir service_role ou api_secret no frontend)
  var SUPABASE_URL = 'https://eyinimyrycqaafupkaaa.supabase.co';
  var SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5aW5pbXlyeWNxYWFmdXBrYWFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTEzNjAsImV4cCI6MjExMDk2NzM2MH0.s8hXWZ7FEg8CF0gccz9_txft-2nui1bEX_NPosdHaZ4';
  var CLOUDINARY_CLOUD_NAME = 'cl6z7xrd';
  var CLOUDINARY_UPLOAD_PRESET = 'vitrine_express_unsigned';

  var FALLBACK_CONFIG = {
    brandName: 'Ateliê Fio & Alma',
    tagline: 'Peças em crochê feitas à mão sob encomenda',
    whatsapp: '5512988148993',
    pixKey: '',
    defaultLeadTime: 'Prazo médio de produção: 7 a 12 dias úteis',
    whatsappGreeting: 'Olá! Gostaria de fazer uma encomenda no Ateliê Fio & Alma:',
    theme: {
      background: '#FAF6F0',
      surface: '#FFFFFF',
      primary: '#B85D43',
      primaryDark: '#9A4A33',
      text: '#2E2522',
      muted: '#6E5D57',
      border: '#EAE0D5',
      badgeBg: '#F5E6DF',
      badgeText: '#8E3F29'
    },
    products: [
      {
        id: 'bolsa-terracota-boho',
        name: 'Bolsa Tiracolo Boho Terracota',
        category: 'Bolsas',
        price: 189.9,
        leadTime: '7 a 10 dias úteis',
        description: 'Confeccionada em fio de malha ecológico com ponto fechado estruturado, alça transversal regulável e fecho magnético.',
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F3EAE0'/><circle cx='300' cy='220' r='130' fill='%23E8D7C8'/><path d='M210 210 Q300 110 390 210' fill='none' stroke='%239A4A33' stroke-width='10' stroke-linecap='round'/><rect x='190' y='205' width='220' height='155' rx='36' fill='%23B85D43'/><path d='M205 245 Q300 280 395 245' fill='none' stroke='%23FAF6F0' stroke-width='4' stroke-dasharray='8 8'/><circle cx='300' cy='265' r='10' fill='%23FAF6F0'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%236E5D57'>Bolsa Tiracolo Boho</text></svg>"
      },
      {
        id: 'tapete-mandala-cru',
        name: 'Tapete Mandala Algodão Cru',
        category: 'Decoração',
        price: 249.0,
        leadTime: '10 a 12 dias úteis',
        description: 'Tapete circular de 1,10m em barbante 100% algodão natural, ideal para sala de estar ou quarto infantil.',
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23EFE6DB'/><circle cx='300' cy='225' r='145' fill='%23FAF6F0' stroke='%23D4B9A3' stroke-width='6' stroke-dasharray='12 8'/><circle cx='300' cy='225' r='105' fill='none' stroke='%23B85D43' stroke-width='5' stroke-dasharray='6 10'/><circle cx='300' cy='225' r='65' fill='%23F5E6DF' stroke='%239A4A33' stroke-width='4'/><circle cx='300' cy='225' r='22' fill='%23B85D43'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%236E5D57'>Tapete Mandala 1,10m</text></svg>"
      },
      {
        id: 'sousplat-folha-mesa',
        name: 'Jogo 4 Sousplats Ponto Folha',
        category: 'Mesa Posta',
        price: 159.9,
        leadTime: '7 a 9 dias úteis',
        description: 'Kit com 4 peças de 38cm em fio 100% algodão mercerizado com acabamento delicado em bico rendado.',
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F5EDE3'/><circle cx='255' cy='235' r='105' fill='%23DFC9B5' stroke='%23B85D43' stroke-width='4' stroke-dasharray='8 6'/><circle cx='345' cy='215' r='105' fill='%23FAF6F0' stroke='%239A4A33' stroke-width='5' stroke-dasharray='10 6'/><circle cx='345' cy='215' r='72' fill='none' stroke='%23D4B9A3' stroke-width='3'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%236E5D57'>Kit 4 Sousplats</text></svg>"
      },
      {
        id: 'cesto-organizador-trio',
        name: 'Trio de Cestos Organizadores',
        category: 'Decoração',
        price: 175.0,
        leadTime: '7 a 10 dias úteis',
        description: 'Conjunto P, M e G em fio de malha firme com base em MDF e alças laterais. Perfeito para bancadas e quartos.',
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F2E8DD'/><rect x='145' y='210' width='120' height='120' rx='18' fill='%23C9856D'/><rect x='250' y='175' width='135' height='155' rx='20' fill='%23B85D43'/><rect x='365' y='230' width='95' height='100' rx='16' fill='%23E3CFC0' stroke='%239A4A33' stroke-width='3'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%236E5D57'>Trio de Cestos</text></svg>"
      },
      {
        id: 'cardigan-tricot-artesanal',
        name: 'Cardigã Crochê Square Outono',
        category: 'Vestuário',
        price: 289.0,
        leadTime: '10 a 12 dias úteis',
        description: 'Peça autoral feita com squares tradicionais em lã acrílica macia antialérgica. Tamanhos P ao GG sob medida.',
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F6EFE7'/><rect x='215' y='130' width='170' height='210' rx='18' fill='%23B85D43'/><rect x='155' y='140' width='68' height='165' rx='16' fill='%239A4A33'/><rect x='377' y='140' width='68' height='165' rx='16' fill='%239A4A33'/><rect x='245' y='165' width='46' height='46' rx='6' fill='%23FAF6F0' opacity='0.85'/><rect x='309' y='165' width='46' height='46' rx='6' fill='%23E8D7C8'/><rect x='245' y='225' width='46' height='46' rx='6' fill='%23E8D7C8'/><rect x='309' y='225' width='46' height='46' rx='6' fill='%23FAF6F0' opacity='0.85'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%236E5D57'>Cardigã Square</text></svg>"
      },
      {
        id: 'amigurumi-ursinho-linho',
        name: 'Ursinho Amigurumi Linho & Mel',
        category: 'Infantil',
        price: 129.0,
        leadTime: '5 a 8 dias úteis',
        description: 'Boneco artesanal em fio 100% algodão com olhos com trava de segurança e enchimento hipoalergênico.',
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F4EBE1'/><circle cx='245' cy='155' r='32' fill='%23C9856D'/><circle cx='355' cy='155' r='32' fill='%23C9856D'/><circle cx='300' cy='200' r='70' fill='%23D49A7E'/><ellipse cx='300' cy='295' rx='65' ry='75' fill='%23B85D43'/><circle cx='278' cy='190' r='6' fill='%232E2522'/><circle cx='322' cy='190' r='6' fill='%232E2522'/><ellipse cx='300' cy='215' rx='22' ry='16' fill='%23FAF6F0'/><circle cx='300' cy='210' r='6' fill='%232E2522'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%236E5D57'>Ursinho Amigurumi</text></svg>"
      }
    ]
  };

  var state = {
    tenantSlug: TENANT_SLUG,
    baseConfig: null,
    config: null,
    cart: [],
    cardSelections: {},
    isSharedCart: false,
    activeCategory: 'Todas',
    searchQuery: '',
    pendingWebpImage: '',
    pendingWebpBlob: null,
    cloudActive: false
  };

  var els = {
    brandName: document.getElementById('brand-name'),
    brandTagline: document.getElementById('brand-tagline'),
    footerBrandName: document.getElementById('footer-brand-name'),
    defaultLeadTime: document.getElementById('default-lead-time'),
    categoryFilters: document.getElementById('category-filters'),
    searchInput: document.getElementById('search-input'),
    productGrid: document.getElementById('product-grid'),
    emptyState: document.getElementById('empty-state'),
    cartCount: document.getElementById('cart-count'),
    mobileCartBar: document.getElementById('mobile-cart-bar'),
    mobileCartSummary: document.getElementById('mobile-cart-summary'),
    openCartBtn: document.getElementById('open-cart-btn'),
    mobileOpenCartBtn: document.getElementById('mobile-open-cart-btn'),
    closeCartBtn: document.getElementById('close-cart-btn'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartDrawer: document.getElementById('cart-drawer'),
    sharedCartBanner: document.getElementById('shared-cart-banner'),
    cartItems: document.getElementById('cart-items'),
    customerName: document.getElementById('customer-name'),
    customerPhone: document.getElementById('customer-phone'),
    customerLocation: document.getElementById('customer-location'),
    customerPaymentPref: document.getElementById('customer-payment-pref'),
    customerDeliveryPref: document.getElementById('customer-delivery-pref'),
    customerNotes: document.getElementById('customer-notes'),
    buyerAutofillBadge: document.getElementById('buyer-autofill-badge'),
    clearBuyerProfileBtn: document.getElementById('clear-buyer-profile-btn'),
    cartLeadTime: document.getElementById('cart-lead-time'),
    cartTotalValue: document.getElementById('cart-total-value'),
    whatsappCheckoutBtn: document.getElementById('whatsapp-checkout-btn'),
    shareCartBtn: document.getElementById('share-cart-btn'),
    copyQuoteLinkBtn: document.getElementById('copy-quote-link-btn'),
    openAdminBtn: document.getElementById('open-admin-btn'),
    closeAdminBtn: document.getElementById('close-admin-btn'),
    adminBackdrop: document.getElementById('admin-backdrop'),
    adminModal: document.getElementById('admin-modal'),
    printCatalogPdfBtn: document.getElementById('print-catalog-pdf-btn'),
    adminWidgetSnippet: document.getElementById('admin-widget-snippet'),
    copyWidgetSnippetBtn: document.getElementById('copy-widget-snippet-btn'),
    exportConfigBtn: document.getElementById('export-config-btn'),
    resetConfigBtn: document.getElementById('reset-config-btn'),
    adminForm: document.getElementById('admin-product-form'),
    adminFormHeading: document.getElementById('admin-form-heading'),
    adminEditId: document.getElementById('admin-edit-id'),
    prodName: document.getElementById('prod-name'),
    prodCategory: document.getElementById('prod-category'),
    prodPrice: document.getElementById('prod-price'),
    prodLeadTime: document.getElementById('prod-leadtime'),
    prodDescription: document.getElementById('prod-description'),
    prodTags: document.getElementById('prod-tags'),
    adminAutofillBtn: document.getElementById('admin-autofill-btn'),
    adminAiCopyBtn: document.getElementById('admin-ai-copy-btn'),
    printCatalogSheet: document.getElementById('print-catalog-sheet'),
    prodImageAspect: document.getElementById('prod-image-aspect'),
    prodImageFile: document.getElementById('prod-image-file'),
    prodImageLabelText: document.getElementById('prod-image-label-text'),
    inappBrowserWarning: document.getElementById('inapp-browser-warning'),
    imagePreviewWrap: document.getElementById('image-preview-wrap'),
    imagePreview: document.getElementById('image-preview'),
    imageMeta: document.getElementById('image-meta'),
    adminCancelEditBtn: document.getElementById('admin-cancel-edit-btn'),
    adminProductCount: document.getElementById('admin-product-count'),
    adminProductList: document.getElementById('admin-product-list'),
    lightbox: document.getElementById('image-lightbox'),
    closeLightboxBtn: document.getElementById('close-lightbox-btn'),
    lightboxImage: document.getElementById('lightbox-image'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    toast: document.getElementById('toast')
  };

  var toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.hidden = true;
    }, 2800);
  }

  function formatBRL(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(value) || 0);
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function slugify(text) {
    return String(text || 'peca')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'peca';
  }

  function getInfraConfig(baseConfig) {
    var runtime = window.VITRINE_CONFIG || {};
    var fromBase = baseConfig || (state && state.baseConfig) || {};
    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(INFRA_STORAGE_KEY) || '{}');
    } catch (_err) {
      saved = {};
    }
    var sbBase = fromBase.supabase || {};
    var cldBase = fromBase.cloudinary || {};
    return {
      supabaseUrl: (runtime.supabaseUrl || saved.supabaseUrl || sbBase.url || SUPABASE_URL || '').replace(/\/+$/, ''),
      supabaseAnonKey: runtime.supabaseAnonKey || saved.supabaseAnonKey || sbBase.anonKey || SUPABASE_ANON_KEY || '',
      cloudinaryCloudName:
        runtime.cloudinaryCloudName || saved.cloudinaryCloudName || cldBase.cloudName || CLOUDINARY_CLOUD_NAME || '',
      cloudinaryUploadPreset:
        runtime.cloudinaryUploadPreset ||
        saved.cloudinaryUploadPreset ||
        cldBase.uploadPreset ||
        CLOUDINARY_UPLOAD_PRESET ||
        ''
    };
  }

  function hasSupabaseConfig(infra) {
    return Boolean(infra && infra.supabaseUrl && infra.supabaseAnonKey);
  }

  function hasCloudinaryConfig(infra) {
    return Boolean(infra && infra.cloudinaryCloudName && infra.cloudinaryUploadPreset);
  }

  function sha256Hex(text) {
    var data = new TextEncoder().encode(String(text || ''));
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.from(new Uint8Array(buf))
        .map(function (b) {
          return b.toString(16).padStart(2, '0');
        })
        .join('');
    });
  }

  function getOrPromptAdminPinHash() {
    var cached = sessionStorage.getItem(PIN_SESSION_KEY);
    if (cached) {
      return Promise.resolve(cached);
    }
    var pin = window.prompt('Digite o PIN administrativo da loja para salvar na nuvem:');
    if (pin === null) {
      return Promise.reject(new Error('Operação cancelada pelo usuário.'));
    }
    return sha256Hex(pin.trim()).then(function (hash) {
      sessionStorage.setItem(PIN_SESSION_KEY, hash);
      return hash;
    });
  }

  function supabaseHeaders(infra, extra) {
    return Object.assign(
      {
        apikey: infra.supabaseAnonKey,
        Authorization: 'Bearer ' + infra.supabaseAnonKey,
        'Content-Type': 'application/json'
      },
      extra || {}
    );
  }

  function mapSupabaseProduct(row, fallbackList) {
    var img = row.image_url || '';
    if (!img && Array.isArray(fallbackList)) {
      var match = fallbackList.find(function (p) {
        return p.name === row.name;
      });
      img = match ? match.image : '';
    }
    return {
      id: row.id,
      name: row.name,
      category: row.category || 'Artesanal',
      price: Number(row.price) || 0,
      leadTime: row.lead_time || '',
      description: row.description || '',
      image: img || FALLBACK_CONFIG.products[0].image,
      sortOrder: Number(row.sort_order) || 0
    };
  }

  function fetchFromSupabase(baseConfig) {
    var infra = getInfraConfig(baseConfig);
    if (!hasSupabaseConfig(infra) || !navigator.onLine) {
      return Promise.resolve(null);
    }

    var slug = encodeURIComponent(state.tenantSlug);
    var tenantUrl =
      infra.supabaseUrl +
      '/rest/v1/store_tenants?slug=eq.' +
      slug +
      '&active=eq.true&select=*';
    var productsUrl =
      infra.supabaseUrl +
      '/rest/v1/store_products?tenant_slug=eq.' +
      slug +
      '&active=eq.true&order=sort_order.asc,created_at.desc&select=*';

    var headers = supabaseHeaders(infra);

    return Promise.all([
      fetch(tenantUrl, { headers: headers, cache: 'no-store' }),
      fetch(productsUrl, { headers: headers, cache: 'no-store' })
    ]).then(function (responses) {
      if (!responses[0].ok || !responses[1].ok) {
        throw new Error('Supabase HTTP error');
      }
      return Promise.all([responses[0].json(), responses[1].json()]);
    }).then(function (results) {
      var tenants = results[0];
      var products = results[1];
      if (!Array.isArray(tenants) || tenants.length === 0) {
        return null;
      }
      var tenant = tenants[0];
      var fallbackProducts = (baseConfig && baseConfig.products) || FALLBACK_CONFIG.products;
      return {
        brandName: tenant.brand_name || baseConfig.brandName,
        tagline: tenant.tagline || baseConfig.tagline,
        whatsapp: tenant.whatsapp || baseConfig.whatsapp,
        pixKey: tenant.pix_key || baseConfig.pixKey || '',
        whatsappGreeting: tenant.whatsapp_greeting || baseConfig.whatsappGreeting,
        defaultLeadTime: tenant.default_lead_time || baseConfig.defaultLeadTime,
        theme: Object.assign({}, baseConfig.theme || {}, tenant.theme_json || {}),
        supabase: baseConfig.supabase,
        cloudinary: baseConfig.cloudinary,
        products: Array.isArray(products)
          ? products.map(function (row) {
              return mapSupabaseProduct(row, fallbackProducts);
            })
          : []
      };
    });
  }

  var DEMO_TENANTS = {
    'demo-pizzaria': {
      brandName: 'Forno & Brasa Pizzaria',
      tagline: 'Massa artesanal de fermentação natural assada em forno a lenha',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Entrega rápida: 30 a 45 minutos',
      whatsappGreeting: 'Olá! Gostaria de fazer um pedido na Forno & Brasa Pizzaria:',
      theme: {
        background: '#FFFBF5',
        surface: '#FFFFFF',
        primary: '#DC2626',
        primaryDark: '#B91C1C',
        text: '#1C1917',
        muted: '#57534E',
        border: '#F3E8E2',
        badgeBg: '#FEE2E2',
        badgeText: '#991B1B'
      },
      products: [
        {
          id: 'pizza-margherita',
          name: 'Pizza Margherita Napoletana (G)',
          category: 'Pizzas Clássicas',
          price: 58.9,
          leadTime: '30 a 40 min',
          description: 'Molho de tomate italiano San Marzano, mozzarella di bufala, manjericão fresco e azeite extravirgem.',
          tags: ['pizza', 'margherita', 'artesanal', 'forno-a-lenha'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FEF2F2'/><circle cx='300' cy='230' r='140' fill='%23F59E0B'/><circle cx='300' cy='230' r='118' fill='%23DC2626'/><circle cx='255' cy='195' r='22' fill='%23FFFBEB'/><circle cx='340' cy='210' r='24' fill='%23FFFBEB'/><circle cx='290' cy='270' r='22' fill='%23FFFBEB'/><ellipse cx='305' cy='220' rx='16' ry='8' fill='%2316A34A' transform='rotate(-25 305 220)'/><ellipse cx='265' cy='245' rx='14' ry='7' fill='%2316A34A' transform='rotate(20 265 245)'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%237F1D1D'>Margherita Napoletana</text></svg>"
        },
        {
          id: 'pizza-calabresa',
          name: 'Pizza Calabresa Artesanal & Cebola Roxa',
          category: 'Pizzas Clássicas',
          price: 54.9,
          leadTime: '30 a 40 min',
          description: 'Calabresa defumada fatiada fina, cebola roxa caramelizada, orégano e borda crocante de 48h.',
          tags: ['calabresa', 'tradicional', 'delivery'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FFF7ED'/><circle cx='300' cy='230' r='140' fill='%23D97706'/><circle cx='300' cy='230' r='118' fill='%23FDE68A'/><circle cx='250' cy='190' r='18' fill='%23B91C1C'/><circle cx='335' cy='195' r='18' fill='%23B91C1C'/><circle cx='300' cy='245' r='18' fill='%23B91C1C'/><circle cx='245' cy='265' r='18' fill='%23B91C1C'/><circle cx='345' cy='265' r='18' fill='%23B91C1C'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%2378350F'>Calabresa Artesanal</text></svg>"
        },
        {
          id: 'combo-familia',
          name: 'Combo Família (2 Pizzas G + Refri 2L)',
          category: 'Combos',
          price: 109.9,
          leadTime: '35 a 45 min',
          description: 'Escolha 2 sabores tradicionais tamanho grande + refrigerante 2 litros bem gelado.',
          tags: ['combo', 'familia', 'promocao'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FEF2F2'/><circle cx='230' cy='230' r='95' fill='%23DC2626' stroke='%23F59E0B' stroke-width='12'/><circle cx='370' cy='230' r='95' fill='%23B91C1C' stroke='%23F59E0B' stroke-width='12'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%237F1D1D'>Combo Família 2 Pizzas</text></svg>"
        },
        {
          id: 'pizza-nutella',
          name: 'Corniccione de Nutella com Morango',
          category: 'Doces',
          price: 46.0,
          leadTime: '25 a 35 min',
          description: 'Massa leve assada no forno a lenha com creme de avelã original e morangos frescos.',
          tags: ['doce', 'nutella', 'sobremesa'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FDF2F8'/><circle cx='300' cy='230' r='130' fill='%2378350F' stroke='%23F59E0B' stroke-width='12'/><circle cx='260' cy='205' r='16' fill='%23EF4444'/><circle cx='335' cy='210' r='16' fill='%23EF4444'/><circle cx='295' cy='265' r='16' fill='%23EF4444'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%2378350F'>Nutella com Morango</text></svg>"
        }
      ]
    },
    'demo-moda': {
      brandName: 'Studio Bella Moda & Acessórios',
      tagline: 'Curadoria feminina, alfaiataria leve e acessórios exclusivos',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Envio em até 24h úteis ou retirada na loja',
      whatsappGreeting: 'Olá! Gostaria de encomendar peças do Studio Bella:',
      theme: {
        background: '#FDF8FA',
        surface: '#FFFFFF',
        primary: '#BE185D',
        primaryDark: '#9D174D',
        text: '#1F2937',
        muted: '#6B7280',
        border: '#F3E8EE',
        badgeBg: '#FCE7F3',
        badgeText: '#9D174D'
      },
      products: [
        {
          id: 'conjunto-linho',
          name: 'Conjunto Alfaiataria Linho Off-White',
          category: 'Conjuntos',
          price: 229.9,
          leadTime: 'Envio em 24h',
          description: 'Colete estruturado e calça pantalona em linho misto com caimento impecável e bolsos laterais.',
          tags: ['alfaiataria', 'linho', 'conjunto'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FDF2F8'/><rect x='230' y='110' width='140' height='120' rx='14' fill='%23FBCFE8' stroke='%23BE185D' stroke-width='4'/><path d='M235 235 L365 235 L385 375 L315 375 L300 285 L285 375 L215 375 Z' fill='%23FCE7F3' stroke='%23BE185D' stroke-width='4'/><text x='300' y='430' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23831843'>Conjunto Linho</text></svg>"
        },
        {
          id: 'vestido-midi',
          name: 'Vestido Midi Fluido Terracota',
          category: 'Vestidos',
          price: 189.0,
          leadTime: 'Envio em 24h',
          description: 'Tecido viscose premium com alças reguláveis, lastex nas costas e fenda discreta.',
          tags: ['vestido', 'midi', 'viscose'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FFF1F2'/><path d='M245 120 L355 120 L335 210 L395 365 L205 365 L265 210 Z' fill='%23BE185D'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23831843'>Vestido Midi Fluido</text></svg>"
        },
        {
          id: 'bolsa-baguete',
          name: 'Bolsa Baguete Couro Ecológico',
          category: 'Acessórios',
          price: 139.9,
          leadTime: 'Envio em 24h',
          description: 'Acabamento matelassê, ferragens douradas antioxidação e alça dupla removível.',
          tags: ['bolsa', 'baguete', 'acessorios'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FAF5FF'/><path d='M210 215 Q300 120 390 215' fill='none' stroke='%239D174D' stroke-width='10'/><rect x='175' y='210' width='250' height='135' rx='30' fill='%23BE185D'/><circle cx='300' cy='270' r='12' fill='%23FDE68A'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23831843'>Bolsa Baguete</text></svg>"
        },
        {
          id: 'brinco-argola',
          name: 'Brinco Argola Orgânica Banho Ouro 18k',
          category: 'Acessórios',
          price: 79.9,
          leadTime: 'Envio em 24h',
          description: 'Design minimalista ultraleve com tarraxa anatômica e verniz hipoalergênico.',
          tags: ['brinco', 'semijoia', 'ouro'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23FFFBEB'/><circle cx='245' cy='230' r='58' fill='none' stroke='%23D97706' stroke-width='16'/><circle cx='355' cy='230' r='58' fill='none' stroke='%23D97706' stroke-width='16'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%2378350F'>Argola Ouro 18k</text></svg>"
        }
      ]
    },
    'demo-estetica': {
      brandName: 'Espaço Lumina Estética & Serviços',
      tagline: 'Protocolos faciais, spa corporal e pacotes de bem-estar',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Atendimento com hora marcada (Seg a Sáb)',
      whatsappGreeting: 'Olá! Gostaria de agendar um protocolo no Espaço Lumina:',
      theme: {
        background: '#F6FBF9',
        surface: '#FFFFFF',
        primary: '#0F766E',
        primaryDark: '#115E59',
        text: '#0F172A',
        muted: '#475569',
        border: '#D1FAE5',
        badgeBg: '#CCFBF1',
        badgeText: '#0F766E'
      },
      products: [
        {
          id: 'limpeza-pele',
          name: 'Limpeza de Pele Profunda + Peeling de Diamante',
          category: 'Facial',
          price: 149.0,
          leadTime: 'Sessão 60 min',
          description: 'Extração indolor com vapor de ozônio, peeling de diamante, máscara calmante e LED terapia.',
          tags: ['facial', 'limpeza-de-pele', 'skincare'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23ECFDF5'/><circle cx='300' cy='220' r='120' fill='%23CCFBF1' stroke='%230F766E' stroke-width='6'/><path d='M255 215 Q300 260 345 215' fill='none' stroke='%230F766E' stroke-width='6' stroke-linecap='round'/><circle cx='270' cy='190' r='7' fill='%230F766E'/><circle cx='330' cy='190' r='7' fill='%230F766E'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23115E59'>Limpeza de Pele</text></svg>"
        },
        {
          id: 'massagem-pedras',
          name: 'Massagem Relaxante Pedras Quentes',
          category: 'Corporal',
          price: 165.0,
          leadTime: 'Sessão 60 min',
          description: 'Alívio imediato de tensões musculares com óleos essenciais de lavanda e pedras vulcânicas.',
          tags: ['massagem', 'spa', 'relaxante'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F0FDFA'/><ellipse cx='300' cy='290' rx='110' ry='42' fill='%23115E59'/><ellipse cx='300' cy='230' rx='85' ry='34' fill='%230F766E'/><ellipse cx='300' cy='178' rx='60' ry='26' fill='%2314B8A6'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23115E59'>Pedras Quentes</text></svg>"
        },
        {
          id: 'combo-detox',
          name: 'Combo Detox Corporal (4 Sessões)',
          category: 'Pacotes',
          price: 480.0,
          leadTime: '4x 50 min',
          description: 'Drenagem linfática associada a manta térmica e ativos redutores para retenção de líquidos.',
          tags: ['detox', 'drenagem', 'pacote'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23ECFDF5'/><rect x='170' y='135' width='260' height='190' rx='24' fill='%230F766E'/><text x='300' y='225' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='44' fill='%23FFFFFF'>4 SESSÕES</text><text x='300' y='265' text-anchor='middle' font-family='sans-serif' font-size='20' fill='%23CCFBF1'>DETOX CORPORAL</text><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23115E59'>Combo Detox 4x</text></svg>"
        },
        {
          id: 'design-sobrancelhas',
          name: 'Design de Sobrancelhas + Henna',
          category: 'Olhar',
          price: 65.0,
          leadTime: 'Sessão 35 min',
          description: 'Mapeamento facial personalizado com visagismo e aplicação de henna de longa duração.',
          tags: ['sobrancelha', 'henna', 'visagismo'],
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 480'><rect width='600' height='480' fill='%23F0FDFA'/><path d='M160 220 Q230 165 280 205' fill='none' stroke='%230F766E' stroke-width='14' stroke-linecap='round'/><path d='M320 205 Q370 165 440 220' fill='none' stroke='%230F766E' stroke-width='14' stroke-linecap='round'/><text x='300' y='425' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%23115E59'>Design + Henna</text></svg>"
        }
      ]
    },
    'demo-artesanato': cloneData(FALLBACK_CONFIG)
  };

  function loadLocalJsonConfig() {
    if (DEMO_TENANTS[TENANT_SLUG]) {
      return Promise.resolve(cloneData(DEMO_TENANTS[TENANT_SLUG]));
    }
    if (location.protocol === 'file:') {
      return Promise.resolve(cloneData(FALLBACK_CONFIG));
    }
    return fetch('./store-config.json', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('HTTP ' + res.status);
        }
        return res.json();
      })
      .catch(function () {
        return cloneData(FALLBACK_CONFIG);
      });
  }

  function loadBaseConfig() {
    return loadLocalJsonConfig().then(function (localConfig) {
      return fetchFromSupabase(localConfig)
        .then(function (remoteConfig) {
          if (remoteConfig) {
            state.cloudActive = true;
            return remoteConfig;
          }
          state.cloudActive = false;
          return localConfig;
        })
        .catch(function () {
          state.cloudActive = false;
          return localConfig;
        });
    });
  }

  function mergeWithLocalConfig(baseConfig) {
    try {
      var saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!saved) {
        return cloneData(baseConfig);
      }
      var parsed = JSON.parse(saved);
      return Object.assign({}, baseConfig, parsed, {
        theme: Object.assign({}, baseConfig.theme || {}, parsed.theme || {}),
        products: Array.isArray(parsed.products) ? parsed.products : baseConfig.products
      });
    } catch (_err) {
      return cloneData(baseConfig);
    }
  }

  function saveConfigToLocalStorage() {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(state.config));
      return true;
    } catch (_err) {
      showToast('Espaço local cheio. Exporte o store-config.json.');
      return false;
    }
  }

  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      state.cart = Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      state.cart = [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_err) {
      // Ignore storage errors for cart
    }
  }

  function loadCustomerInfo() {
    try {
      var rawGlobal = localStorage.getItem(BUYER_PROFILE_KEY);
      var rawLegacy = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      var raw = rawGlobal || rawLegacy;
      if (!raw) {
        if (els.buyerAutofillBadge) els.buyerAutofillBadge.hidden = true;
        return;
      }
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        var filledAny = false;
        if (els.customerName && parsed.name) {
          els.customerName.value = String(parsed.name);
          filledAny = true;
        }
        if (els.customerPhone && parsed.phone) {
          els.customerPhone.value = String(parsed.phone);
          filledAny = true;
        }
        if (els.customerLocation && parsed.location) {
          els.customerLocation.value = String(parsed.location);
          filledAny = true;
        }
        if (els.customerPaymentPref && parsed.paymentPref) {
          els.customerPaymentPref.value = String(parsed.paymentPref);
        }
        if (els.customerDeliveryPref && parsed.deliveryPref) {
          els.customerDeliveryPref.value = String(parsed.deliveryPref);
        }
        if (els.buyerAutofillBadge) {
          els.buyerAutofillBadge.hidden = !filledAny;
        }
      }
    } catch (_err) {
      // Ignore storage errors for customer info
    }
  }

  function saveCustomerInfo() {
    try {
      var payload = {
        name: els.customerName ? els.customerName.value.trim() : '',
        phone: els.customerPhone ? els.customerPhone.value.trim() : '',
        location: els.customerLocation ? els.customerLocation.value.trim() : '',
        paymentPref: els.customerPaymentPref ? els.customerPaymentPref.value : 'Pix',
        deliveryPref: els.customerDeliveryPref ? els.customerDeliveryPref.value : 'Entrega'
      };
      localStorage.setItem(BUYER_PROFILE_KEY, JSON.stringify(payload));
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(payload));
    } catch (_err) {
      // Ignore storage errors for customer info
    }
  }

  function clearBuyerProfile() {
    try {
      localStorage.removeItem(BUYER_PROFILE_KEY);
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    } catch (_err) {
      // Ignore
    }
    if (els.customerName) els.customerName.value = '';
    if (els.customerPhone) els.customerPhone.value = '';
    if (els.customerLocation) els.customerLocation.value = '';
    if (els.customerPaymentPref) els.customerPaymentPref.value = 'Pix';
    if (els.customerDeliveryPref) els.customerDeliveryPref.value = 'Entrega';
    if (els.buyerAutofillBadge) els.buyerAutofillBadge.hidden = true;
    els.whatsappCheckoutBtn.href = buildWhatsAppUrlForItems(state.cart);
    showToast('Dados do comprador limpos.');
  }

  function buildChipPrefix(color, size) {
    var parts = [];
    if (color) parts.push('Cor: ' + color);
    if (size) parts.push('Tam: ' + size);
    return parts.join(' | ');
  }

  function extractExtraNote(note) {
    var raw = String(note || '').trim();
    if (!raw) return '';
    return raw.replace(/^(?:Cor:\s*[^|—]+)?(?:\s*\|\s*)?(?:Tam:\s*[^|—]+)?(?:\s*—\s*)?/i, '').trim();
  }

  function syncEntryNoteFromChips(entry) {
    var extra = extractExtraNote(entry.note);
    var prefix = buildChipPrefix(entry.color, entry.size);
    if (prefix && extra) {
      entry.note = prefix + ' — ' + extra;
    } else if (prefix) {
      entry.note = prefix;
    } else {
      entry.note = extra;
    }
  }

  function getMaxLeadTimeDays(items) {
    var maxDays = 0;
    (items || []).forEach(function (entry) {
      var prod = findProductById(entry.id);
      if (!prod) return;
      var lead = String(prod.leadTime || state.config.defaultLeadTime || '');
      var matches = lead.match(/\d+/g);
      if (matches) {
        matches.forEach(function (numStr) {
          var n = parseInt(numStr, 10);
          if (!isNaN(n) && n > maxDays) {
            maxDays = n;
          }
        });
      }
    });
    if (maxDays === 0) {
      var defMatches = String((state.config && state.config.defaultLeadTime) || '').match(/\d+/g);
      if (defMatches) {
        defMatches.forEach(function (numStr) {
          var n = parseInt(numStr, 10);
          if (!isNaN(n) && n > maxDays) {
            maxDays = n;
          }
        });
      }
    }
    return maxDays > 0 ? maxDays : 12;
  }

  function buildShareCartUrl(items) {
    var list = Array.isArray(items) ? items : [];
    var serialized = list
      .map(function (entry) {
        var base = encodeURIComponent(entry.id) + ':' + Math.max(1, Number(entry.qty) || 1);
        if (entry.color || entry.size) {
          base += ':' + encodeURIComponent(entry.color || '') + ':' + encodeURIComponent(entry.size || '');
        }
        return base;
      })
      .join(',');

    var url = new URL(location.href);
    url.searchParams.set('cart', serialized);
    return url.toString();
  }

  function renderQuickChipsHtml(scopeAttr, itemKey, selectedColor, selectedSize) {
    var colorChips = QUICK_COLORS.map(function (c) {
      var isActive = selectedColor === c.label;
      return (
        '<button type="button" class="option-chip' +
        (isActive ? ' active' : '') +
        '" data-' + scopeAttr + '-color="' + escapeHtml(itemKey) +
        '" data-color="' + escapeHtml(c.label) +
        '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
          '<span class="color-dot" style="background:' + escapeHtml(c.swatch) + ';" aria-hidden="true"></span>' +
          '<span>' + escapeHtml(c.label) + '</span>' +
        '</button>'
      );
    }).join('');

    var sizeChips = QUICK_SIZES.map(function (s) {
      var isActive = selectedSize === s;
      return (
        '<button type="button" class="option-chip' +
        (isActive ? ' active' : '') +
        '" data-' + scopeAttr + '-size="' + escapeHtml(itemKey) +
        '" data-size="' + escapeHtml(s) +
        '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
          escapeHtml(s) +
        '</button>'
      );
    }).join('');

    return (
      '<div class="quick-options">' +
        '<div class="chip-group" role="group" aria-label="Cores rápidas">' + colorChips + '</div>' +
        '<div class="chip-group" role="group" aria-label="Tamanhos rápidos">' + sizeChips + '</div>' +
      '</div>'
    );
  }

  function applyTheme(theme) {
    if (!theme) return;
    var root = document.documentElement.style;
    var map = {
      background: '--bg',
      surface: '--surface',
      primary: '--primary',
      primaryDark: '--primary-dark',
      text: '--text',
      muted: '--muted',
      border: '--border',
      badgeBg: '--badge-bg',
      badgeText: '--badge-text'
    };
    Object.keys(map).forEach(function (key) {
      if (theme[key]) {
        root.setProperty(map[key], theme[key]);
      }
    });
    if (theme.background) {
      var themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', theme.background);
      }
    }
  }

  function renderStoreHeader() {
    var cfg = state.config;
    document.title = cfg.brandName + ' | ' + cfg.tagline;
    var canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl && location.protocol !== 'file:') {
      canonicalEl.setAttribute('href', location.origin + '/loja/' + encodeURIComponent(state.tenantSlug));
    }
    els.brandName.textContent = cfg.brandName;
    els.brandTagline.textContent = cfg.tagline;
    els.footerBrandName.textContent = cfg.brandName;
    els.defaultLeadTime.textContent = cfg.defaultLeadTime;
  }

  function renderCategories() {
    var categories = ['Todas'];
    state.config.products.forEach(function (prod) {
      if (prod.category && categories.indexOf(prod.category) === -1) {
        categories.push(prod.category);
      }
    });

    if (categories.indexOf(state.activeCategory) === -1) {
      state.activeCategory = 'Todas';
    }

    els.categoryFilters.innerHTML = categories
      .map(function (cat) {
        var activeClass = cat === state.activeCategory ? ' active' : '';
        return (
          '<button type="button" class="category-pill' +
          activeClass +
          '" data-category="' +
          escapeHtml(cat) +
          '">' +
          escapeHtml(cat) +
          '</button>'
        );
      })
      .join('');
  }

  function getFilteredProducts() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.config.products.filter(function (prod) {
      var matchesCategory = state.activeCategory === 'Todas' || prod.category === state.activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      var haystack = (
        prod.name +
        ' ' +
        prod.category +
        ' ' +
        (prod.description || '') +
        ' ' +
        (Array.isArray(prod.tags) ? prod.tags.join(' ') : prod.tags || '')
      ).toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function getCardSelection(prodId) {
    if (!state.cardSelections[prodId]) {
      state.cardSelections[prodId] = { color: '', size: '' };
    }
    return state.cardSelections[prodId];
  }

  function buildQuickOrderUrl(prodId) {
    var prod = findProductById(prodId);
    if (!prod) return '#';
    var sel = getCardSelection(prodId);
    return buildWhatsAppUrlForItems([
      {
        id: prod.id,
        qty: 1,
        color: sel.color || '',
        size: sel.size || '',
        note: ''
      }
    ]);
  }

  function renderProducts() {
    var items = getFilteredProducts();
    if (items.length === 0) {
      els.productGrid.innerHTML = '';
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.productGrid.innerHTML = items
      .map(function (prod) {
        var lead = prod.leadTime || state.config.defaultLeadTime;
        var imgSrc = prod.image || FALLBACK_CONFIG.products[0].image;
        var sel = getCardSelection(prod.id);
        var quickUrl = buildQuickOrderUrl(prod.id);
        return (
          '<article class="product-card" data-product-card="' + escapeHtml(prod.id) + '">' +
            '<div class="product-media" data-zoom-id="' + escapeHtml(prod.id) + '" role="button" tabindex="0" aria-label="Ampliar foto de ' + escapeHtml(prod.name) + '">' +
              '<img class="product-image" src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(prod.name) + '" loading="lazy" />' +
              '<span class="product-lead-badge">Sob encomenda • ' + escapeHtml(lead) + '</span>' +
            '</div>' +
            '<div class="product-body">' +
              '<span class="product-category">' + escapeHtml(prod.category || 'Artesanal') + '</span>' +
              '<h2 class="product-title">' + escapeHtml(prod.name) + '</h2>' +
              '<p class="product-description">' + escapeHtml(prod.description || '') + '</p>' +
              renderQuickChipsHtml('card', prod.id, sel.color, sel.size) +
              '<div class="product-footer">' +
                '<span class="product-price">' + formatBRL(prod.price) + '</span>' +
                '<div class="product-actions">' +
                  '<button type="button" class="btn btn-primary btn-sm" data-add-id="' + escapeHtml(prod.id) + '">' +
                    'Encomendar' +
                  '</button>' +
                  '<a href="' + escapeHtml(quickUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-outline btn-sm" data-quick-order-id="' + escapeHtml(prod.id) + '" title="Pedir 1 unidade direto no WhatsApp">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />' +
                    '</svg>' +
                    '<span>Pedir 1x</span>' +
                  '</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function findProductById(id) {
    return state.config.products.find(function (p) {
      return p.id === id;
    });
  }

  function addToCart(productId) {
    var prod = findProductById(productId);
    if (!prod) return;

    var sel = getCardSelection(productId);
    var color = sel.color || '';
    var size = sel.size || '';

    var existing = state.cart.find(function (item) {
      return (
        item.id === productId &&
        (item.color || '') === color &&
        (item.size || '') === size
      );
    });

    if (existing) {
      existing.qty += 1;
    } else {
      var newEntry = {
        id: prod.id,
        qty: 1,
        color: color,
        size: size,
        note: ''
      };
      syncEntryNoteFromChips(newEntry);
      state.cart.push(newEntry);
    }

    saveCart();
    renderCart();
    showToast('"' + prod.name + '" adicionado à sacola');
  }

  function updateCartItemQty(cartIdx, delta) {
    var entry = state.cart[cartIdx];
    if (!entry) return;

    entry.qty += delta;
    if (entry.qty <= 0) {
      state.cart.splice(cartIdx, 1);
    }
    if (state.cart.length === 0) {
      state.isSharedCart = false;
    }
    saveCart();
    renderCart();
  }

  function removeCartItem(cartIdx) {
    if (cartIdx < 0 || cartIdx >= state.cart.length) return;
    state.cart.splice(cartIdx, 1);
    if (state.cart.length === 0) {
      state.isSharedCart = false;
    }
    saveCart();
    renderCart();
  }

  function buildWhatsAppUrlForItems(items) {
    var phone = String(state.config.whatsapp || '5512988148993').replace(/\D/g, '');
    if (!Array.isArray(items) || items.length === 0) {
      return '#';
    }

    var totalValue = 0;
    var lines = [];
    var greeting =
      (state.config && state.config.whatsappGreeting) ||
      'Olá, ' + ((state.config && state.config.brandName) || 'Loja') + '! Gostaria de fazer um pedido:';
    lines.push(greeting);
    lines.push('');

    items.forEach(function (entry) {
      var prod = findProductById(entry.id);
      if (!prod) return;
      var qty = Math.max(1, Number(entry.qty) || 1);
      var subtotal = Number(prod.price) * qty;
      totalValue += subtotal;

      var details = buildChipPrefix(entry.color, entry.size);
      var extra = extractExtraNote(entry.note);
      var line = '• *' + qty + 'x ' + prod.name + '*' + (details ? ' (' + details + ')' : '') + ' — ' + formatBRL(subtotal);
      lines.push(line);
      if (extra) {
        lines.push('   Obs.: ' + extra);
      }
    });

    var maxDays = getMaxLeadTimeDays(items);
    var customerName = els.customerName ? els.customerName.value.trim() : '';
    var customerPhone = els.customerPhone ? els.customerPhone.value.trim() : '';
    var customerLocation = els.customerLocation ? els.customerLocation.value.trim() : '';
    var paymentPref = els.customerPaymentPref ? els.customerPaymentPref.value : '';
    var deliveryPref = els.customerDeliveryPref ? els.customerDeliveryPref.value : '';
    var generalNotes = els.customerNotes ? els.customerNotes.value.trim() : '';
    var shareUrl = buildShareCartUrl(items);

    lines.push('');
    lines.push('💰 *Total estimado:* ' + formatBRL(totalValue) + ' (+ frete a combinar)');
    lines.push('⏳ *Prazo:* até ' + maxDays + ' dias úteis');
    lines.push('👤 *Cliente:* ' + (customerName || 'A informar') + (customerPhone ? ' (' + customerPhone + ')' : ''));
    lines.push('📍 *' + (deliveryPref || 'Entrega') + ':* ' + (customerLocation || 'A informar'));
    if (paymentPref) {
      lines.push('💳 *Pagamento:* ' + paymentPref);
    }
    if (generalNotes) {
      lines.push('📝 *Obs:* ' + generalNotes);
    }

    var pixKey = state.config.pixKey ? String(state.config.pixKey).trim() : '';
    if (pixKey) {
      lines.push('💳 *Chave Pix:* ' + pixKey);
    }

    lines.push('');
    lines.push('🔗 *Link da sacola:* ' + shareUrl);

    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function getCartSummary() {
    var totalQty = 0;
    var totalValue = 0;

    state.cart.forEach(function (entry) {
      var prod = findProductById(entry.id);
      if (!prod) return;
      var subtotal = Number(prod.price) * entry.qty;
      totalQty += entry.qty;
      totalValue += subtotal;
    });

    return {
      totalQty: totalQty,
      totalValue: totalValue,
      maxDays: getMaxLeadTimeDays(state.cart)
    };
  }

  function updateMobileCartBar(summary) {
    if (!els.mobileCartBar) return;
    var sum = summary || getCartSummary();
    var isDrawerClosed = Boolean(els.cartDrawer && els.cartDrawer.hidden);
    if (sum.totalQty > 0 && isDrawerClosed) {
      els.mobileCartBar.hidden = false;
      els.mobileCartSummary.textContent =
        sum.totalQty + (sum.totalQty === 1 ? ' item' : ' itens') + ' • ' + formatBRL(sum.totalValue);
    } else {
      els.mobileCartBar.hidden = true;
    }
  }

  function renderCart() {
    // Remove orphaned items if product was deleted in admin
    state.cart = state.cart.filter(function (entry) {
      return Boolean(findProductById(entry.id));
    });

    var summary = getCartSummary();
    var totalQty = summary.totalQty;
    var totalValue = summary.totalValue;
    var maxDays = summary.maxDays;

    if (els.sharedCartBanner) {
      els.sharedCartBanner.hidden = !(state.isSharedCart && state.cart.length > 0);
    }

    if (state.cart.length === 0) {
      els.cartItems.innerHTML =
        '<div class="cart-empty">' +
          '<p>Sua sacola está vazia.</p>' +
          '<p>Escolha uma peça do catálogo para montar sua encomenda sob medida.</p>' +
        '</div>';
    } else {
      els.cartItems.innerHTML = state.cart
        .map(function (entry, idx) {
          var prod = findProductById(entry.id);
          if (!prod) return '';
          var subtotal = Number(prod.price) * entry.qty;
          var lead = prod.leadTime || state.config.defaultLeadTime;

          return (
            '<div class="cart-item" data-cart-idx="' + idx + '">' +
              '<div class="cart-item-top">' +
                '<img class="cart-item-thumb" src="' + escapeHtml(prod.image || '') + '" alt="' + escapeHtml(prod.name) + '" />' +
                '<div class="cart-item-info">' +
                  '<h3 class="cart-item-name">' + escapeHtml(prod.name) + '</h3>' +
                  '<span class="cart-item-meta">' + formatBRL(subtotal) + ' • ' + escapeHtml(lead) + '</span>' +
                '</div>' +
              '</div>' +
              renderQuickChipsHtml('cart', String(idx), entry.color || '', entry.size || '') +
              '<input type="text" class="cart-item-note" data-note-idx="' + idx + '" value="' + escapeHtml(entry.note || '') + '" placeholder="Detalhes extras (ex.: fio mais fino, medida...)" aria-label="Personalização de ' + escapeHtml(prod.name) + '" />' +
              '<div class="cart-item-actions">' +
                '<div class="qty-control">' +
                  '<button type="button" class="qty-btn" data-qty-idx="' + idx + '" data-delta="-1" aria-label="Diminuir quantidade">-</button>' +
                  '<span class="qty-value">' + entry.qty + '</span>' +
                  '<button type="button" class="qty-btn" data-qty-idx="' + idx + '" data-delta="1" aria-label="Aumentar quantidade">+</button>' +
                '</div>' +
                '<button type="button" class="remove-item-btn" data-remove-idx="' + idx + '">Remover</button>' +
              '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    els.cartCount.textContent = String(totalQty);
    els.cartTotalValue.textContent = formatBRL(totalValue);
    els.cartLeadTime.textContent = 'até ' + maxDays + ' dias úteis';

    updateMobileCartBar(summary);

    if (totalQty > 0) {
      els.whatsappCheckoutBtn.href = buildWhatsAppUrlForItems(state.cart);
      els.whatsappCheckoutBtn.classList.remove('disabled');
      if (els.shareCartBtn) els.shareCartBtn.disabled = false;
      if (els.copyQuoteLinkBtn) els.copyQuoteLinkBtn.disabled = false;
    } else {
      els.whatsappCheckoutBtn.href = '#';
      els.whatsappCheckoutBtn.classList.add('disabled');
      if (els.shareCartBtn) els.shareCartBtn.disabled = true;
      if (els.copyQuoteLinkBtn) els.copyQuoteLinkBtn.disabled = true;
    }
  }

  function openCart() {
    els.cartBackdrop.hidden = false;
    els.cartDrawer.hidden = false;
    document.body.style.overflow = 'hidden';
    updateMobileCartBar();
  }

  function closeCart() {
    els.cartBackdrop.hidden = true;
    els.cartDrawer.hidden = true;
    document.body.style.overflow = '';
    updateMobileCartBar();
  }

  // Admin & Client-side WebP Compression with Centered Auto-Crop (1:1 or 4:5)
  function compressImageToWebp(file, maxDimension, quality, aspectRatio) {
    maxDimension = maxDimension || 800;
    quality = typeof quality === 'number' ? quality : 0.80;
    aspectRatio = aspectRatio === '4:5' ? '4:5' : '1:1';
    var targetRatio = aspectRatio === '4:5' ? 4 / 5 : 1;

    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Falha ao ler arquivo de imagem.'));
      };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () {
          reject(new Error('Formato de imagem inválido.'));
        };
        img.onload = function () {
          var width = img.naturalWidth || img.width;
          var height = img.naturalHeight || img.height;

          // Mathematical object-fit: cover centered crop
          var sx = 0;
          var sy = 0;
          var sWidth = width;
          var sHeight = height;

          if (width / height > targetRatio) {
            sHeight = height;
            sWidth = height * targetRatio;
            sx = (width - sWidth) / 2;
          } else {
            sWidth = width;
            sHeight = width / targetRatio;
            sy = (height - sHeight) / 2;
          }

          var targetW;
          var targetH;
          if (aspectRatio === '4:5') {
            targetH = Math.max(1, Math.min(maxDimension, Math.round(sHeight)));
            targetW = Math.max(1, Math.round(targetH * (4 / 5)));
          } else {
            var side = Math.max(1, Math.min(maxDimension, Math.round(Math.min(sWidth, sHeight))));
            targetW = side;
            targetH = side;
          }

          var canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;

          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);

          var webpDataUrl = canvas.toDataURL('image/webp', quality);
          var approxBytes = Math.round((webpDataUrl.length * 3) / 4);

          if (typeof canvas.toBlob === 'function') {
            canvas.toBlob(
              function (blob) {
                resolve({
                  dataUrl: webpDataUrl,
                  blob: blob,
                  width: targetW,
                  height: targetH,
                  sizeKB: Math.max(1, Math.round((blob ? blob.size : approxBytes) / 1024))
                });
              },
              'image/webp',
              quality
            );
          } else {
            resolve({
              dataUrl: webpDataUrl,
              blob: null,
              width: targetW,
              height: targetH,
              sizeKB: Math.max(1, Math.round(approxBytes / 1024))
            });
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function uploadWebpToCloudinary(blob, fileName) {
    var infra = getInfraConfig();
    if (!hasCloudinaryConfig(infra)) {
      return Promise.resolve('');
    }
    var formData = new FormData();
    formData.append('file', blob, (slugify(fileName) || 'peca') + '.webp');
    formData.append('upload_preset', infra.cloudinaryUploadPreset);
    formData.append('folder', 'vitrine-express/' + state.tenantSlug);

    var endpoint =
      'https://api.cloudinary.com/v1_1/' +
      encodeURIComponent(infra.cloudinaryCloudName) +
      '/image/upload';

    return fetch(endpoint, {
      method: 'POST',
      body: formData
    })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Falha no upload Cloudinary (HTTP ' + res.status + ').');
        }
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.secure_url) {
          throw new Error('Resposta inválida do Cloudinary.');
        }
        return data.secure_url;
      });
  }

  function isUuid(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));
  }

  function upsertProductInSupabase(payload) {
    var infra = getInfraConfig();
    if (!hasSupabaseConfig(infra)) {
      return Promise.resolve(null);
    }
    return getOrPromptAdminPinHash().then(function (pinHash) {
      var rpcUrl = infra.supabaseUrl + '/rest/v1/rpc/vitrine_upsert_product';
      return fetch(rpcUrl, {
        method: 'POST',
        headers: supabaseHeaders(infra),
        body: JSON.stringify({
          p_tenant_slug: state.tenantSlug,
          p_pin_hash: pinHash,
          p_product_id: isUuid(payload.id) ? payload.id : null,
          p_name: payload.name,
          p_category: payload.category,
          p_price: payload.price,
          p_lead_time: payload.leadTime,
          p_description: payload.description,
          p_image_url: payload.image || '',
          p_sort_order: payload.sortOrder || 0
        })
      }).then(function (res) {
        if (!res.ok) {
          return res.text().then(function (txt) {
            if (res.status === 400 || res.status === 401 || txt.indexOf('PIN') !== -1) {
              sessionStorage.removeItem(PIN_SESSION_KEY);
            }
            throw new Error('Erro ao salvar no Supabase: ' + (txt || res.status));
          });
        }
        return res.json();
      });
    });
  }

  function deleteProductInSupabase(productId) {
    var infra = getInfraConfig();
    if (!hasSupabaseConfig(infra) || !isUuid(productId)) {
      return Promise.resolve(false);
    }
    return getOrPromptAdminPinHash().then(function (pinHash) {
      var rpcUrl = infra.supabaseUrl + '/rest/v1/rpc/vitrine_delete_product';
      return fetch(rpcUrl, {
        method: 'POST',
        headers: supabaseHeaders(infra),
        body: JSON.stringify({
          p_tenant_slug: state.tenantSlug,
          p_pin_hash: pinHash,
          p_product_id: productId
        })
      }).then(function (res) {
        if (!res.ok) {
          return res.text().then(function (txt) {
            if (txt.indexOf('PIN') !== -1) {
              sessionStorage.removeItem(PIN_SESSION_KEY);
            }
            throw new Error('Erro ao excluir no Supabase: ' + (txt || res.status));
          });
        }
        return true;
      });
    });
  }

  function resetAdminForm() {
    els.adminForm.reset();
    els.adminEditId.value = '';
    state.pendingWebpImage = '';
    state.pendingWebpBlob = null;
    els.imagePreviewWrap.hidden = true;
    els.imagePreview.src = '';
    els.imageMeta.textContent = '';
    if (els.prodImageLabelText) {
      els.prodImageLabelText.textContent = 'Escolher foto da galeria ou câmera';
    }
    els.adminFormHeading.textContent = 'Adicionar nova peça';
    els.adminCancelEditBtn.hidden = true;
  }

  function renderAdminList() {
    var products = state.config.products;
    els.adminProductCount.textContent = String(products.length);

    els.adminProductList.innerHTML = products
      .map(function (prod) {
        return (
          '<div class="admin-product-row">' +
            '<div class="admin-product-info">' +
              '<img class="admin-product-thumb" src="' + escapeHtml(prod.image || '') + '" alt="' + escapeHtml(prod.name) + '" />' +
              '<div class="admin-product-text">' +
                '<strong>' + escapeHtml(prod.name) + '</strong>' +
                '<span>' + escapeHtml(prod.category) + ' • ' + formatBRL(prod.price) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="admin-row-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-admin-edit="' + escapeHtml(prod.id) + '">Editar</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-admin-delete="' + escapeHtml(prod.id) + '">Excluir</button>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openAdmin() {
    if (els.adminWidgetSnippet) {
      els.adminWidgetSnippet.textContent =
        '<script src="https://control4sistemas.com.br/widget.js" data-slug="' +
        state.tenantSlug +
        '"></script>';
    }
    renderAdminList();
    if (els.inappBrowserWarning) {
      var ua = navigator.userAgent || '';
      var isInApp = /Instagram|FBAN|FBAV|FB_IAB|Line|MicroMessenger|wv\)/i.test(ua);
      els.inappBrowserWarning.hidden = !isInApp;
    }
    els.adminBackdrop.hidden = false;
    els.adminModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeAdmin() {
    els.adminBackdrop.hidden = true;
    els.adminModal.hidden = true;
    document.body.style.overflow = '';
  }

  function openLightbox(productId) {
    var prod = findProductById(productId);
    if (!prod || !els.lightbox) return;
    var imgSrc = prod.image || FALLBACK_CONFIG.products[0].image;
    els.lightboxImage.src = imgSrc;
    els.lightboxImage.alt = prod.name || 'Peça do catálogo';
    els.lightboxCaption.textContent = (prod.name || '') + ' • ' + formatBRL(prod.price);
    els.lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!els.lightbox || els.lightbox.hidden) return;
    els.lightbox.hidden = true;
    els.lightboxImage.src = '';
    document.body.style.overflow = '';
  }

  function startEditProduct(id) {
    var prod = findProductById(id);
    if (!prod) return;
    els.adminEditId.value = prod.id;
    els.prodName.value = prod.name || '';
    els.prodCategory.value = prod.category || '';
    els.prodPrice.value = prod.price != null ? prod.price : '';
    els.prodLeadTime.value = prod.leadTime || '';
    els.prodDescription.value = prod.description || '';
    if (els.prodTags) {
      els.prodTags.value = Array.isArray(prod.tags) ? prod.tags.join(', ') : (prod.tags || '');
    }
    state.pendingWebpImage = prod.image || '';
    state.pendingWebpBlob = null;

    if (prod.image) {
      els.imagePreview.src = prod.image;
      els.imageMeta.textContent = 'Imagem atual carregada';
      els.imagePreviewWrap.hidden = false;
    } else {
      els.imagePreviewWrap.hidden = true;
    }

    els.adminFormHeading.textContent = 'Editando: ' + prod.name;
    els.adminCancelEditBtn.hidden = false;
    els.adminModal.querySelector('.modal-body').scrollTop = 0;
  }

  function renderPrintCatalogSheet() {
    if (!els.printCatalogSheet || !state.config) return;
    var cfg = state.config;
    var products = Array.isArray(cfg.products) ? cfg.products : [];
    var waDisplay = String(cfg.whatsapp || '').replace(/\D/g, '');
    var pixDisplay = cfg.pixKey ? String(cfg.pixKey).trim() : '';

    var cardsHtml = products
      .map(function (p) {
        return (
          '<div class="print-sheet-card">' +
            '<img src="' + escapeHtml(p.image || FALLBACK_CONFIG.products[0].image) + '" alt="' + escapeHtml(p.name) + '" />' +
            '<div class="print-sheet-info">' +
              '<div class="print-sheet-cat">' + escapeHtml(p.category || 'Catálogo') + '</div>' +
              '<h3 class="print-sheet-title">' + escapeHtml(p.name) + '</h3>' +
              '<p class="print-sheet-desc">' + escapeHtml(p.description || '') + '</p>' +
              '<div class="print-sheet-price">' + formatBRL(p.price) + '</div>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');

    els.printCatalogSheet.innerHTML =
      '<div class="print-sheet-header">' +
        '<div class="print-sheet-brand">' +
          '<h1>' + escapeHtml(cfg.brandName) + '</h1>' +
          '<p>' + escapeHtml(cfg.tagline) + '</p>' +
        '</div>' +
        '<div class="print-sheet-contact">' +
          (waDisplay ? '<div><strong>WhatsApp:</strong> +' + escapeHtml(waDisplay) + '</div>' : '') +
          (pixDisplay ? '<div><strong>Chave Pix:</strong> ' + escapeHtml(pixDisplay) + '</div>' : '') +
          '<div><strong>Prazo:</strong> ' + escapeHtml(cfg.defaultLeadTime || '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="print-sheet-grid">' + cardsHtml + '</div>' +
      '<div class="print-sheet-footer">Catálogo gerado via Control 4 Sistemas • control4sistemas.com.br/loja/' + escapeHtml(state.tenantSlug) + '</div>';
  }

  function generateLocalAiFallback(name, category, storeName) {
    var lower = (name + ' ' + category).toLowerCase();
    var title = name;
    var description = '';
    var tags = [];
    if (/bolo|doce|torta|pizza|lanche|combo|marmita/.test(lower)) {
      title = name.indexOf('Artesanal') !== -1 ? name : name + ' — Feito na Hora';
      description = 'Preparado com ingredientes selecionados e frescor garantido pela ' + storeName + '. Sabor marcante e embalagem segura. Peça direto pelo WhatsApp sem taxas.';
      tags = [category.toLowerCase() || 'gastronomia', 'artesanal', 'feito-na-hora', 'delivery'];
    } else if (/bolsa|croche|tapete|vestido|conjunto|moda|brinco/.test(lower)) {
      title = name + ' — Acabamento Premium';
      description = 'Peça exclusiva desenvolvida com materiais de alta durabilidade e acabamento cuidadoso nos detalhes. Ideal para uso diário ou presente. Encomende direto pelo WhatsApp.';
      tags = [category.toLowerCase() || 'moda', 'acabamento-premium', 'exclusivo', 'presente'];
    } else {
      title = name + ' — Seleção Especial';
      description = name + ' da linha ' + (category || 'Catálogo') + ', com padrão de qualidade ' + storeName + ' e excelente custo-benefício. Garanta o seu direto pelo WhatsApp.';
      tags = [category.toLowerCase() || 'catalogo', 'qualidade', 'pedido-whatsapp'];
    }
    return { title: title, description: description, tags: tags };
  }

  var autofillCursor = 0;

  function fetchProductCopySuggestion(rawName, rawCategory, storeName) {
    if (location.protocol === 'file:') {
      return Promise.resolve(generateLocalAiFallback(rawName, rawCategory, storeName));
    }
    return fetch('/api/generate-copy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: rawName, category: rawCategory, storeName: storeName })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function () {
        return generateLocalAiFallback(rawName, rawCategory, storeName);
      });
  }

  function inferProductNameFromFileName(fileName) {
    if (!fileName) return '';
    var base = String(fileName).replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
    if (!base) return '';
    if (/^(img|dsc|pxl|vid|mvimg|photo|foto|image|imagem|dcim|cam|screenshot|captura de tela|whatsapp image)/i.test(base)) {
      return '';
    }
    var cleaned = base.replace(/\b\d{4,}\b/g, '').replace(/\s+/g, ' ').trim();
    if (cleaned.length < 3) return '';
    return cleaned.replace(/\b\w/g, function (c) {
      return c.toUpperCase();
    });
  }

  function buildAutofillPreset() {
    var products = (state.config && Array.isArray(state.config.products)) ? state.config.products : [];
    var existingCategories = [];
    var totalPrice = 0;
    var priceCount = 0;

    products.forEach(function (p) {
      if (p && p.category && existingCategories.indexOf(p.category) === -1) {
        existingCategories.push(p.category);
      }
      if (p && typeof p.price === 'number' && p.price > 0) {
        totalPrice += p.price;
        priceCount += 1;
      }
    });

    var avgPrice = priceCount > 0 ? Math.round((totalPrice / priceCount) * 10) / 10 : 129.9;
    var defaultLead = (state.config && state.config.defaultLeadTime) || '7 a 10 dias úteis';

    var presets = [
      { name: 'Bolsa Crochê Natural', category: existingCategories[0] || 'Bolsas', price: 189.9, leadTime: defaultLead },
      { name: 'Sousplat Terracota', category: existingCategories[1] || existingCategories[0] || 'Mesa Posta', price: 65.0, leadTime: defaultLead },
      { name: 'Cesto Organizador Fio de Malha', category: existingCategories[2] || existingCategories[0] || 'Decoração', price: 119.9, leadTime: defaultLead },
      { name: 'Capa de Almofada Boho', category: existingCategories[0] || 'Decoração', price: 98.0, leadTime: defaultLead }
    ];

    var chosen = presets[autofillCursor % presets.length];
    autofillCursor += 1;

    var selectedFile = els.prodImageFile && els.prodImageFile.files && els.prodImageFile.files[0];
    var fileBasedName = selectedFile ? inferProductNameFromFileName(selectedFile.name) : '';

    return {
      name: fileBasedName || chosen.name,
      category: chosen.category,
      price: (chosen.price || avgPrice).toFixed(2),
      leadTime: chosen.leadTime
    };
  }

  function exportStoreConfig() {
    var json = JSON.stringify(state.config, null, 2);
    var blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'store-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('store-config.json exportado!');
  }

  function bindEvents() {
    els.categoryFilters.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-category]');
      if (!btn) return;
      state.activeCategory = btn.getAttribute('data-category');
      renderCategories();
      renderProducts();
    });

    els.searchInput.addEventListener('input', function () {
      state.searchQuery = els.searchInput.value;
      renderProducts();
    });

    els.productGrid.addEventListener('click', function (ev) {
      var cardColorBtn = ev.target.closest('[data-card-color]');
      if (cardColorBtn) {
        var prodId = cardColorBtn.getAttribute('data-card-color');
        var color = cardColorBtn.getAttribute('data-color');
        var sel = getCardSelection(prodId);
        sel.color = sel.color === color ? '' : color;
        var cardEl = cardColorBtn.closest('[data-product-card]');
        if (cardEl) {
          cardEl.querySelectorAll('[data-card-color]').forEach(function (b) {
            var active = b.getAttribute('data-color') === sel.color;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          var quickLink = cardEl.querySelector('[data-quick-order-id]');
          if (quickLink) {
            quickLink.href = buildQuickOrderUrl(prodId);
          }
        }
        return;
      }

      var cardSizeBtn = ev.target.closest('[data-card-size]');
      if (cardSizeBtn) {
        var prodIdSize = cardSizeBtn.getAttribute('data-card-size');
        var size = cardSizeBtn.getAttribute('data-size');
        var selSize = getCardSelection(prodIdSize);
        selSize.size = selSize.size === size ? '' : size;
        var cardElSize = cardSizeBtn.closest('[data-product-card]');
        if (cardElSize) {
          cardElSize.querySelectorAll('[data-card-size]').forEach(function (b) {
            var active = b.getAttribute('data-size') === selSize.size;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          var quickLinkSize = cardElSize.querySelector('[data-quick-order-id]');
          if (quickLinkSize) {
            quickLinkSize.href = buildQuickOrderUrl(prodIdSize);
          }
        }
        return;
      }

      var quickOrderBtn = ev.target.closest('[data-quick-order-id]');
      if (quickOrderBtn) {
        var qId = quickOrderBtn.getAttribute('data-quick-order-id');
        quickOrderBtn.href = buildQuickOrderUrl(qId);
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', {
            event_category: 'whatsapp_quick_order',
            event_label: qId
          });
        }
        return;
      }

      var btn = ev.target.closest('[data-add-id]');
      if (btn) {
        addToCart(btn.getAttribute('data-add-id'));
        return;
      }
      var media = ev.target.closest('[data-zoom-id]');
      if (media) {
        openLightbox(media.getAttribute('data-zoom-id'));
      }
    });

    els.productGrid.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var media = ev.target.closest('[data-zoom-id]');
      if (!media) return;
      ev.preventDefault();
      openLightbox(media.getAttribute('data-zoom-id'));
    });

    if (els.closeLightboxBtn) {
      els.closeLightboxBtn.addEventListener('click', closeLightbox);
    }
    if (els.lightbox) {
      els.lightbox.addEventListener('click', function (ev) {
        if (ev.target === els.lightbox) {
          closeLightbox();
        }
      });
    }

    els.openCartBtn.addEventListener('click', openCart);
    els.mobileOpenCartBtn.addEventListener('click', openCart);
    els.closeCartBtn.addEventListener('click', closeCart);
    els.cartBackdrop.addEventListener('click', closeCart);

    els.cartItems.addEventListener('click', function (ev) {
      var cartColorBtn = ev.target.closest('[data-cart-color]');
      if (cartColorBtn) {
        var cIdx = parseInt(cartColorBtn.getAttribute('data-cart-color'), 10);
        var colorVal = cartColorBtn.getAttribute('data-color');
        var cEntry = state.cart[cIdx];
        if (cEntry) {
          cEntry.color = cEntry.color === colorVal ? '' : colorVal;
          syncEntryNoteFromChips(cEntry);
          saveCart();
          renderCart();
        }
        return;
      }

      var cartSizeBtn = ev.target.closest('[data-cart-size]');
      if (cartSizeBtn) {
        var sIdx = parseInt(cartSizeBtn.getAttribute('data-cart-size'), 10);
        var sizeVal = cartSizeBtn.getAttribute('data-size');
        var sEntry = state.cart[sIdx];
        if (sEntry) {
          sEntry.size = sEntry.size === sizeVal ? '' : sizeVal;
          syncEntryNoteFromChips(sEntry);
          saveCart();
          renderCart();
        }
        return;
      }

      var qtyBtn = ev.target.closest('[data-qty-idx]');
      if (qtyBtn) {
        updateCartItemQty(
          parseInt(qtyBtn.getAttribute('data-qty-idx'), 10),
          Number(qtyBtn.getAttribute('data-delta'))
        );
        return;
      }
      var removeBtn = ev.target.closest('[data-remove-idx]');
      if (removeBtn) {
        removeCartItem(parseInt(removeBtn.getAttribute('data-remove-idx'), 10));
      }
    });

    els.cartItems.addEventListener('input', function (ev) {
      var input = ev.target.closest('[data-note-idx]');
      if (!input) return;
      var idx = parseInt(input.getAttribute('data-note-idx'), 10);
      var entry = state.cart[idx];
      if (entry) {
        entry.note = input.value;
        saveCart();
        els.whatsappCheckoutBtn.href = buildWhatsAppUrlForItems(state.cart);
      }
    });

    function handleCustomerFieldInput() {
      saveCustomerInfo();
      els.whatsappCheckoutBtn.href = buildWhatsAppUrlForItems(state.cart);
      document.querySelectorAll('[data-quick-order-id]').forEach(function (link) {
        link.href = buildQuickOrderUrl(link.getAttribute('data-quick-order-id'));
      });
    }

    if (els.customerName) {
      els.customerName.addEventListener('input', handleCustomerFieldInput);
    }
    if (els.customerPhone) {
      els.customerPhone.addEventListener('input', handleCustomerFieldInput);
    }
    if (els.customerLocation) {
      els.customerLocation.addEventListener('input', handleCustomerFieldInput);
    }
    if (els.customerPaymentPref) {
      els.customerPaymentPref.addEventListener('change', handleCustomerFieldInput);
    }
    if (els.customerDeliveryPref) {
      els.customerDeliveryPref.addEventListener('change', handleCustomerFieldInput);
    }
    if (els.customerNotes) {
      els.customerNotes.addEventListener('input', handleCustomerFieldInput);
    }
    if (els.clearBuyerProfileBtn) {
      els.clearBuyerProfileBtn.addEventListener('click', clearBuyerProfile);
    }

    els.whatsappCheckoutBtn.addEventListener('click', function (ev) {
      if (state.cart.length === 0) {
        ev.preventDefault();
        return;
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'whatsapp_checkout',
          event_label: state.config.brandName
        });
      }
    });

    // Admin events
    els.openAdminBtn.addEventListener('click', openAdmin);
    els.closeAdminBtn.addEventListener('click', closeAdmin);
    els.adminBackdrop.addEventListener('click', closeAdmin);
    els.adminCancelEditBtn.addEventListener('click', resetAdminForm);
    els.exportConfigBtn.addEventListener('click', exportStoreConfig);

    if (els.printCatalogPdfBtn) {
      els.printCatalogPdfBtn.addEventListener('click', function () {
        renderPrintCatalogSheet();
        window.print();
      });
    }

    if (els.copyWidgetSnippetBtn && els.adminWidgetSnippet) {
      els.copyWidgetSnippetBtn.addEventListener('click', function () {
        var snippet = els.adminWidgetSnippet.textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(snippet).then(function () {
            showToast('Código do widget copiado!');
          });
        } else {
          window.prompt('Copie o código do widget:', snippet);
        }
      });
    }

    if (els.adminAutofillBtn) {
      els.adminAutofillBtn.addEventListener('click', function () {
        var preset = buildAutofillPreset();
        var currentName = els.prodName ? els.prodName.value.trim() : '';
        var currentCat = els.prodCategory ? els.prodCategory.value.trim() : '';
        var currentPrice = els.prodPrice ? els.prodPrice.value.trim() : '';
        var currentLead = els.prodLeadTime ? els.prodLeadTime.value.trim() : '';

        var allCoreFilled = Boolean(currentName && currentCat && currentPrice);
        var finalName = (!currentName || allCoreFilled) ? preset.name : currentName;
        var finalCat = (!currentCat || allCoreFilled) ? preset.category : currentCat;
        var finalPrice = (!currentPrice || allCoreFilled) ? preset.price : currentPrice;
        var finalLead = (!currentLead || allCoreFilled) ? preset.leadTime : currentLead;

        if (els.prodName) els.prodName.value = finalName;
        if (els.prodCategory) els.prodCategory.value = finalCat;
        if (els.prodPrice) els.prodPrice.value = finalPrice;
        if (els.prodLeadTime) els.prodLeadTime.value = finalLead;

        var storeName = (state.config && state.config.brandName) || 'Loja';
        els.adminAutofillBtn.disabled = true;
        var prevLabel = els.adminAutofillBtn.textContent;
        els.adminAutofillBtn.textContent = '⚡ Preenchendo...';

        fetchProductCopySuggestion(finalName, finalCat, storeName)
          .then(function (result) {
            if (result.description && els.prodDescription) els.prodDescription.value = result.description;
            if (Array.isArray(result.tags) && els.prodTags) {
              els.prodTags.value = result.tags.join(', ');
            }
            showToast('Campos preenchidos automaticamente!');
          })
          .finally(function () {
            els.adminAutofillBtn.disabled = false;
            els.adminAutofillBtn.textContent = prevLabel;
          });
      });
    }

    if (els.adminAiCopyBtn) {
      els.adminAiCopyBtn.addEventListener('click', function () {
        var rawName = els.prodName ? els.prodName.value.trim() : '';
        var rawCategory = els.prodCategory ? els.prodCategory.value.trim() : '';
        var storeName = (state.config && state.config.brandName) || 'Loja';
        if (!rawName) {
          showToast('Digite o nome da peça/produto primeiro.');
          if (els.prodName) els.prodName.focus();
          return;
        }
        els.adminAiCopyBtn.disabled = true;
        var prevLabel = els.adminAiCopyBtn.textContent;
        els.adminAiCopyBtn.textContent = '✨ Gerando...';

        fetchProductCopySuggestion(rawName, rawCategory, storeName)
          .then(function (result) {
            if (result.title && els.prodName) els.prodName.value = result.title;
            if (result.description && els.prodDescription) els.prodDescription.value = result.description;
            if (Array.isArray(result.tags) && els.prodTags) {
              els.prodTags.value = result.tags.join(', ');
            }
            showToast('Descrição persuasiva gerada!');
          })
          .finally(function () {
            els.adminAiCopyBtn.disabled = false;
            els.adminAiCopyBtn.textContent = prevLabel;
          });
      });
    }

    els.resetConfigBtn.addEventListener('click', function () {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
      state.config = cloneData(state.baseConfig);
      applyTheme(state.config.theme);
      renderStoreHeader();
      renderCategories();
      renderProducts();
      renderCart();
      if (els.adminWidgetSnippet) {
      els.adminWidgetSnippet.textContent =
        '<script src="https://control4sistemas.com.br/widget.js" data-slug="' +
        state.tenantSlug +
        '"></script>';
    }
    renderAdminList();
      resetAdminForm();
      showToast('Catálogo restaurado para o padrão.');
    });

    function handleAdminPhotoSelection() {
      var file = els.prodImageFile.files && els.prodImageFile.files[0];
      if (!file) return;
      if (els.prodImageLabelText) {
        els.prodImageLabelText.textContent = file.name;
      }
      els.imageMeta.textContent = 'Processando imagem...';
      els.imagePreviewWrap.hidden = false;
      var aspect = els.prodImageAspect ? els.prodImageAspect.value : '1:1';
      compressImageToWebp(file, 800, 0.80, aspect)
        .then(function (result) {
          state.pendingWebpImage = result.dataUrl;
          state.pendingWebpBlob = result.blob || null;
          els.imagePreview.src = result.dataUrl;
          els.imageMeta.textContent =
            'WebP ' + result.width + 'x' + result.height + 'px (' + aspect + ') • ' + result.sizeKB + ' KB';
          els.imagePreviewWrap.hidden = false;
        })
        .catch(function (err) {
          els.imagePreviewWrap.hidden = true;
          showToast(err.message || 'Erro ao processar imagem.');
        });
    }

    els.prodImageFile.addEventListener('change', handleAdminPhotoSelection);
    if (els.prodImageAspect) {
      els.prodImageAspect.addEventListener('change', handleAdminPhotoSelection);
    }

    els.adminForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var editId = els.adminEditId.value.trim();
      var name = els.prodName.value.trim();
      var category = els.prodCategory.value.trim() || 'Artesanal';
      var price = parseFloat(els.prodPrice.value);
      var leadTime = els.prodLeadTime.value.trim() || state.config.defaultLeadTime;
      var description = els.prodDescription.value.trim();

      if (!name || isNaN(price)) {
        showToast('Preencha nome e preço válidos.');
        return;
      }

      var saveBtn = document.getElementById('admin-save-btn');
      if (saveBtn) saveBtn.disabled = true;

      var infra = getInfraConfig();
      var hasNewPhoto = Boolean(state.pendingWebpBlob);
      var uploadPromise = Promise.resolve(state.pendingWebpImage || '');
      if (hasNewPhoto && hasCloudinaryConfig(infra)) {
        showToast('Enviando foto WebP para o Cloudinary...');
        uploadPromise = uploadWebpToCloudinary(state.pendingWebpBlob, name).catch(function () {
          return state.pendingWebpImage || '';
        });
      }

      uploadPromise
        .then(function (finalImageUrl) {
          var existing = editId ? findProductById(editId) : null;
          var resolvedImage =
            finalImageUrl ||
            (existing ? existing.image : '') ||
            FALLBACK_CONFIG.products[0].image;

          if (hasSupabaseConfig(infra) && navigator.onLine) {
            return upsertProductInSupabase({
              id: editId || null,
              name: name,
              category: category,
              price: price,
              leadTime: leadTime,
              description: description,
              image: resolvedImage,
              sortOrder: existing ? existing.sortOrder || 0 : 0
            }).then(function (savedRow) {
              var mapped = mapSupabaseProduct(savedRow, FALLBACK_CONFIG.products);
              if (editId && existing) {
                Object.assign(existing, mapped);
              } else {
                state.config.products.unshift(mapped);
              }
              state.cloudActive = true;
              showToast(
                hasNewPhoto
                  ? 'Foto otimizada e salva na vitrine!'
                  : editId
                    ? 'Peça atualizada na nuvem!'
                    : 'Peça salva no Supabase!'
              );
            });
          }

          if (editId && existing) {
            existing.name = name;
            existing.category = category;
            existing.price = price;
            existing.leadTime = leadTime;
            existing.description = description;
            existing.tags = els.prodTags
              ? els.prodTags.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean)
              : [];
            if (resolvedImage) {
              existing.image = resolvedImage;
            }
            showToast(hasNewPhoto ? 'Foto otimizada e salva na vitrine!' : 'Peça atualizada localmente!');
          } else {
            var newId = slugify(name) + '-' + Date.now().toString(36).slice(-4);
            state.config.products.unshift({
              id: newId,
              name: name,
              category: category,
              price: price,
              leadTime: leadTime,
              description: description,
              tags: els.prodTags
                ? els.prodTags.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean)
                : [],
              image: resolvedImage
            });
            showToast(hasNewPhoto ? 'Foto otimizada e salva na vitrine!' : 'Nova peça adicionada localmente!');
          }
          saveConfigToLocalStorage();
        })
        .then(function () {
          renderCategories();
          renderProducts();
          renderCart();
          renderAdminList();
          resetAdminForm();
        })
        .catch(function (err) {
          showToast(err.message || 'Erro ao salvar peça.');
        })
        .finally(function () {
          if (saveBtn) saveBtn.disabled = false;
        });
    });

    els.adminProductList.addEventListener('click', function (ev) {
      var editBtn = ev.target.closest('[data-admin-edit]');
      if (editBtn) {
        startEditProduct(editBtn.getAttribute('data-admin-edit'));
        return;
      }
      var delBtn = ev.target.closest('[data-admin-delete]');
      if (delBtn) {
        var id = delBtn.getAttribute('data-admin-delete');
        var infra = getInfraConfig();
        var deletePromise =
          hasSupabaseConfig(infra) && navigator.onLine && isUuid(id)
            ? deleteProductInSupabase(id)
            : Promise.resolve(false);

        deletePromise
          .then(function (deletedRemotely) {
            state.config.products = state.config.products.filter(function (p) {
              return p.id !== id;
            });
            if (!deletedRemotely) {
              saveConfigToLocalStorage();
            }
            renderCategories();
            renderProducts();
            renderCart();
            if (els.adminWidgetSnippet) {
      els.adminWidgetSnippet.textContent =
        '<script src="https://control4sistemas.com.br/widget.js" data-slug="' +
        state.tenantSlug +
        '"></script>';
    }
    renderAdminList();
            showToast(deletedRemotely ? 'Peça removida do Supabase.' : 'Peça removida.');
          })
          .catch(function (err) {
            showToast(err.message || 'Erro ao remover peça.');
          });
      }
    });

    function copyCartLinkWithFeedback(triggerBtn, defaultText) {
      if (state.cart.length === 0) {
        showToast('Adicione peças à sacola antes de compartilhar.');
        return;
      }
      var shareUrl = buildShareCartUrl(state.cart);
      var onCopied = function () {
        showToast('Link copiado!');
        if (triggerBtn) {
          triggerBtn.textContent = '✓ Link copiado!';
          setTimeout(function () {
            triggerBtn.textContent = defaultText;
          }, 2200);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(onCopied)
          .catch(function () {
            window.prompt('Copie o link da sacola:', shareUrl);
          });
      } else {
        window.prompt('Copie o link da sacola:', shareUrl);
      }
    }

    if (els.shareCartBtn) {
      els.shareCartBtn.addEventListener('click', function () {
        copyCartLinkWithFeedback(els.shareCartBtn, '🔗 Compartilhar Carrinho');
      });
    }

    if (els.copyQuoteLinkBtn) {
      els.copyQuoteLinkBtn.addEventListener('click', function () {
        copyCartLinkWithFeedback(els.copyQuoteLinkBtn, '📋 Copiar link do orçamento');
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (els.lightbox && !els.lightbox.hidden) closeLightbox();
        if (!els.adminModal.hidden) closeAdmin();
        if (!els.cartDrawer.hidden) closeCart();
      }
    });
  }

  function applySharedCartFromUrl(params) {
    var cartParam = params.get('cart');
    if (!cartParam) return false;

    var items = [];
    cartParam.split(',').forEach(function (pair) {
      var parts = pair.split(':');
      if (parts.length < 2) return;
      var id = decodeURIComponent(parts[0] || '').trim();
      var qty = Math.max(1, parseInt(parts[1], 10) || 1);
      var color = parts[2] ? decodeURIComponent(parts[2]).trim() : '';
      var size = parts[3] ? decodeURIComponent(parts[3]).trim() : '';
      var prod = findProductById(id);
      if (prod) {
        var entry = { id: prod.id, qty: qty, color: color, size: size, note: '' };
        syncEntryNoteFromChips(entry);
        items.push(entry);
      }
    });

    if (items.length > 0) {
      state.cart = items;
      state.isSharedCart = true;
      saveCart();
      return true;
    }
    return false;
  }

  function resolvePreviewSegment(slug) {
    if (!slug) return 'geral';
    if (slug.indexOf('pizzaria') !== -1) return 'pizzaria';
    if (slug.indexOf('moda') !== -1) return 'moda';
    if (slug.indexOf('estetica') !== -1) return 'estetica';
    if (slug.indexOf('artesanato') !== -1 || slug === 'atelie-fio-e-alma') return 'artesanato';
    return 'geral';
  }

  function applyPreviewModeFromUrl(params) {
    var previewFlag = params.get('preview');
    var nomeParam = (params.get('nome') || '').trim();
    var whatsParam = (params.get('whats') || '').replace(/\D/g, '');
    if (whatsParam && whatsParam.length <= 11 && whatsParam.indexOf('55') !== 0) {
      whatsParam = '55' + whatsParam;
    }

    if (previewFlag !== '1' && !nomeParam && !whatsParam) {
      return;
    }

    if (nomeParam) {
      state.config.brandName = nomeParam;
      state.config.whatsappGreeting = 'Olá! Gostaria de fazer um pedido em ' + nomeParam + ':';
      document.title = nomeParam + ' | Catálogo Digital';
    }
    if (whatsParam) {
      state.config.whatsapp = whatsParam;
    }

    var bar = document.getElementById('preview-mode-bar');
    var cta = document.getElementById('preview-activate-cta');
    if (bar) {
      bar.hidden = false;
    }
    if (cta) {
      var seg = resolvePreviewSegment(state.tenantSlug);
      var finalNome = nomeParam || state.config.brandName || '';
      var finalWhats = whatsParam || state.config.whatsapp || '';
      cta.href =
        '/ativar?nome=' +
        encodeURIComponent(finalNome) +
        '&nicho=' +
        encodeURIComponent(seg) +
        '&whats=' +
        encodeURIComponent(finalWhats);
    }
  }

  function init() {
    loadCart();
    loadCustomerInfo();
    bindEvents();

    loadBaseConfig().then(function (baseConfig) {
      var params = new URLSearchParams(location.search);
      state.baseConfig = baseConfig;
      state.config = state.cloudActive ? cloneData(baseConfig) : mergeWithLocalConfig(baseConfig);
      applyPreviewModeFromUrl(params);
      applyTheme(state.config.theme);
      renderStoreHeader();
      renderCategories();
      renderProducts();

      var loadedShared = applySharedCartFromUrl(params);
      renderCart();

      if (loadedShared) {
        openCart();
        showToast('Carrinho compartilhado carregado!');
      }

      if (params.get('admin') === '1') {
        openAdmin();
      }
    });
  }

  init();
})();
