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
    cloudActive: false,
    appliedCoupon: ''
  };

  var els = {
    brandKicker: document.getElementById('brand-kicker'),
    brandName: document.getElementById('brand-name'),
    brandTagline: document.getElementById('brand-tagline'),
    footerBrandName: document.getElementById('footer-brand-name'),
    footerTagline: document.getElementById('footer-tagline'),
    defaultLeadTime: document.getElementById('default-lead-time'),
    categoryFilters: document.getElementById('category-filters'),
    searchInput: document.getElementById('search-input'),
    productGrid: document.getElementById('product-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyStateText: document.getElementById('empty-state-text'),
    cartTriggerLabel: document.getElementById('cart-trigger-label'),
    cartTitle: document.getElementById('cart-title'),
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
    testOrderClientBtn: document.getElementById('test-order-client-btn'),
    toggleBulkImportBtn: document.getElementById('toggle-bulk-import-btn'),
    downloadStoryBtn: document.getElementById('download-story-btn'),
    adminBulkImportPanel: document.getElementById('admin-bulk-import-panel'),
    closeBulkImportBtn: document.getElementById('close-bulk-import-btn'),
    bulkImportTextarea: document.getElementById('bulk-import-textarea'),
    bulkImportPreview: document.getElementById('bulk-import-preview'),
    bulkImportSubmitBtn: document.getElementById('bulk-import-submit-btn'),
    bulkImportCount: document.getElementById('bulk-import-count'),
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
      image: img || (TENANT_SLUG === 'atelie-fio-e-alma' ? FALLBACK_CONFIG.products[0].image : ''),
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
      var themeObj = tenant.theme_json && typeof tenant.theme_json === 'object' ? tenant.theme_json : {};
      var fallbackProducts = (baseConfig && baseConfig.products) || FALLBACK_CONFIG.products;
      return {
        brandName: tenant.brand_name || baseConfig.brandName,
        tagline: tenant.tagline || baseConfig.tagline,
        whatsapp: tenant.whatsapp || baseConfig.whatsapp,
        pixKey: tenant.pix_key || baseConfig.pixKey || '',
        whatsappGreeting: tenant.whatsapp_greeting || baseConfig.whatsappGreeting,
        defaultLeadTime: tenant.default_lead_time || baseConfig.defaultLeadTime,
        deliveryFee: Number(themeObj.deliveryFee) || 0,
        minOrder: Number(themeObj.minOrder) || 0,
        storeStatus: themeObj.storeStatus === 'paused' ? 'paused' : 'open',
        pausedNotice: themeObj.pausedNotice || '',
        customDomain: themeObj.customDomain || '',
        couponCode: String(themeObj.couponCode || '').trim().toUpperCase(),
        couponDiscount: Math.min(90, Math.max(0, Number(themeObj.couponDiscount) || 0)),
        theme: Object.assign({}, baseConfig.theme || {}, themeObj),
        ui: baseConfig.ui || (
          /pizza|burger|confeit|doc|marmit|a[çc]a[ií]|bebida|adega|cafe|restaur|food/i.test(String(themeObj.niche || tenant.tagline || ''))
            ? UI_PROFILES.alimentacao
            : /estetica|barbear|salao|sal[ãa]o|servic|clinic|agenda|obra|assist/i.test(String(themeObj.niche || tenant.tagline || ''))
              ? UI_PROFILES.servicos
              : /croch[êe]|artesanato/i.test(String(themeObj.niche || tenant.brand_name || ''))
                ? undefined
                : UI_PROFILES.varejo
        ),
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

  var UI_PROFILES = {
    alimentacao: {
      eyebrow: 'CARDÁPIO DIGITAL • PEDIDO DIRETO',
      searchPlaceholder: 'Buscar no cardápio...',
      cartLabel: 'Meu Pedido',
      cartTitle: 'Seu Pedido',
      mobileCartCta: 'Ver Pedido',
      badgePrefix: '',
      defaultBadge: 'Entrega Rápida / Retirada',
      actionBtn: 'Adicionar',
      emptyText: 'Nenhum item encontrado para o filtro selecionado.',
      footerTagline: 'Cardápio digital com pedido direto no WhatsApp',
      showQuickChips: false
    },
    varejo: {
      eyebrow: 'CATÁLOGO OFICIAL • COMPRA DIRETA',
      searchPlaceholder: 'Buscar produto...',
      cartLabel: 'Sacola',
      cartTitle: 'Sua Sacola',
      mobileCartCta: 'Ver Sacola',
      badgePrefix: '',
      defaultBadge: 'Pronta Entrega',
      actionBtn: 'Comprar',
      emptyText: 'Nenhum produto encontrado para o filtro selecionado.',
      footerTagline: 'Catálogo oficial com pedido direto no WhatsApp',
      showQuickChips: false
    },
    servicos: {
      eyebrow: 'PORTFÓLIO DE SERVIÇOS & PACOTES',
      searchPlaceholder: 'Buscar procedimento ou serviço...',
      cartLabel: 'Agendar / Seleção',
      cartTitle: 'Sua Seleção de Serviços',
      mobileCartCta: 'Ver Seleção',
      badgePrefix: '',
      defaultBadge: 'Atendimento Agendado',
      actionBtn: 'Selecionar',
      emptyText: 'Nenhum serviço encontrado para o filtro selecionado.',
      footerTagline: 'Agendamento e orçamento direto pelo WhatsApp',
      showQuickChips: false
    }
  };

  var THEME_ALIMENTACAO = {
    background: '#FFFBF7',
    surface: '#FFFFFF',
    primary: '#991B1B',
    primaryDark: '#7F1D1D',
    text: '#1C1917',
    muted: '#57534E',
    border: '#F3E8E2',
    badgeBg: '#FEF2F2',
    badgeText: '#991B1B'
  };

  var THEME_ALIMENTACAO_AMBER = {
    background: '#FFFDF7',
    surface: '#FFFFFF',
    primary: '#B45309',
    primaryDark: '#92400E',
    text: '#1C1917',
    muted: '#57534E',
    border: '#F5E8D3',
    badgeBg: '#FEF3C7',
    badgeText: '#92400E'
  };

  var THEME_VAREJO = {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    primary: '#0F172A',
    primaryDark: '#1E293B',
    text: '#0F172A',
    muted: '#475569',
    border: '#E2E8F0',
    badgeBg: '#F1F5F9',
    badgeText: '#0F172A'
  };

  var THEME_SERVICOS = {
    background: '#F0F9FF',
    surface: '#FFFFFF',
    primary: '#0284C7',
    primaryDark: '#082F49',
    text: '#082F49',
    muted: '#475569',
    border: '#E0F2FE',
    badgeBg: '#E0F2FE',
    badgeText: '#082F49'
  };

  var DEMO_TENANTS = {
    'demo-pizzaria': {
      brandName: 'Forno & Brasa Pizzaria',
      tagline: 'Escolha seus itens e envie o pedido pronto no WhatsApp sem taxas',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Entrega Rápida / Retirada • 30 a 45 min',
      whatsappGreeting: 'Olá! Gostaria de fazer um pedido na Forno & Brasa Pizzaria:',
      ui: UI_PROFILES.alimentacao,
      theme: THEME_ALIMENTACAO,
      products: [
        {
          id: 'pizza-margherita',
          name: 'Pizza Margherita Napoletana (G)',
          category: 'Pizzas Clássicas',
          price: 58.9,
          leadTime: 'Entrega Rápida • 35 min',
          description: 'Molho de tomate italiano San Marzano, mozzarella di bufala, manjericão fresco e azeite extravirgem.',
          tags: ['pizza', 'margherita', 'forno-a-lenha'],
          image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'pizza-pepperoni',
          name: 'Pizza Pepperoni Crocante & Mel Picante',
          category: 'Pizzas Especiais',
          price: 64.9,
          leadTime: 'Entrega Rápida • 35 min',
          description: 'Massa de fermentação natural 48h, pepperoni americano fatiado e finalização com mel picante.',
          tags: ['pepperoni', 'especial', 'delivery'],
          image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'smash-burger-duplo',
          name: 'Smash Burger Duplo Bacon + Fritas',
          category: 'Burgers',
          price: 42.9,
          leadTime: 'Entrega Rápida • 25 min',
          description: 'Dois blends bovinos 90g prensados na chapa, cheddar inglês, bacon crocante e batata rústica.',
          tags: ['burger', 'smash', 'combo'],
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'combo-familia',
          name: 'Combo Família (2 Pizzas G + Refri 2L)',
          category: 'Combos',
          price: 114.9,
          leadTime: 'Entrega Rápida / Retirada',
          description: 'Escolha 2 sabores tradicionais tamanho grande + refrigerante 2 litros bem gelado.',
          tags: ['combo', 'familia', 'promocao'],
          image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-confeitaria': {
      brandName: 'Atelier Doce Encanto',
      tagline: 'Escolha seus itens e envie o pedido pronto no WhatsApp sem taxas',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Pronta entrega hoje ou encomenda programada',
      whatsappGreeting: 'Olá! Gostaria de encomendar doces no Atelier Doce Encanto:',
      ui: UI_PROFILES.alimentacao,
      theme: THEME_ALIMENTACAO_AMBER,
      products: [
        {
          id: 'bolo-red-velvet',
          name: 'Bolo Red Velvet Cream Cheese (1,5kg)',
          category: 'Bolos',
          price: 138.0,
          leadTime: 'Entrega Rápida / Retirada',
          description: 'Massa aveludada de cacau, recheio de cream cheese frosting e frutas vermelhas frescas.',
          tags: ['bolo', 'red velvet', 'festa'],
          image: 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'caixa-brigadeiros',
          name: 'Caixa Degustação 12 Brigadeiros Gourmet',
          category: 'Doces Finos',
          price: 49.9,
          leadTime: 'Entrega Rápida • 30 min',
          description: 'Seleção com chocolate belga ao leite, pistache, creme brûlée e ninho com nutella.',
          tags: ['brigadeiro', 'belga', 'presente'],
          image: 'https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'torta-limao-merengue',
          name: 'Torta de Limão Siciliano & Merengue',
          category: 'Tortas',
          price: 94.0,
          leadTime: 'Entrega Rápida / Retirada',
          description: 'Base sablée crocante, curd cremoso de limão siciliano e merengue suíço maçaricado.',
          tags: ['torta', 'limao', 'sobremesa'],
          image: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'brownie-pistache',
          name: 'Box 6 Brownies Recheados Premium',
          category: 'Doces Finos',
          price: 58.0,
          leadTime: 'Entrega Rápida / Retirada',
          description: 'Brownies úmidos de chocolate 70% com cobertura de doce de leite argentino e castanhas.',
          tags: ['brownie', 'chocolate', 'box'],
          image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-marmitaria': {
      brandName: 'Sabor & Saúde Cozinha',
      tagline: 'Escolha seus itens e envie o pedido pronto no WhatsApp sem taxas',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Entrega Rápida / Retirada • Almoço e Jantar',
      whatsappGreeting: 'Olá! Gostaria de fazer meu pedido na Sabor & Saúde Cozinha:',
      ui: UI_PROFILES.alimentacao,
      theme: THEME_ALIMENTACAO,
      products: [
        {
          id: 'marmita-exec-frango',
          name: 'Marmita Fit Frango Grelhado & Purê de Batata Doce',
          category: 'Marmitas Fit',
          price: 26.9,
          leadTime: 'Entrega Rápida • 30 min',
          description: '400g balanceados com filé de frango em ervas finas, purê cremoso e mix de legumes no vapor.',
          tags: ['marmita', 'fit', 'almoco'],
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'combo-10-marmitas',
          name: 'Kit Semanal 10 Marmitas Personalizadas',
          category: 'Kits Semanais',
          price: 229.0,
          leadTime: 'Entrega Programada',
          description: 'Monte 10 refeições ultracongeladas de 350g com opções low carb, tradicionais ou vegetarianas.',
          tags: ['kit', 'semanal', 'congeladas'],
          image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'acai-tigela-500',
          name: 'Açaí Puro na Tigela 500ml + 4 Adicionais',
          category: 'Açaí & Bowls',
          price: 29.9,
          leadTime: 'Entrega Rápida • 25 min',
          description: 'Açaí cremoso batido na hora com banana, morango, granola artesanal e leite em pó.',
          tags: ['acai', 'sobremesa', 'delivery'],
          image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'feijoada-completa',
          name: 'Feijoada Executiva Individual + Acompanhamentos',
          category: 'Tradicionais',
          price: 38.9,
          leadTime: 'Entrega Rápida • 35 min',
          description: 'Feijoada leve com carnes nobres, arroz branco, couve refogada, farofa crocante e laranja.',
          tags: ['feijoada', 'executiva', 'almoco'],
          image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-bebidas': {
      brandName: 'Adega & Empório Reserva',
      tagline: 'Escolha seus itens e envie o pedido pronto no WhatsApp sem taxas',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Entrega Rápida / Retirada • Bebidas Geladas',
      whatsappGreeting: 'Olá! Gostaria de pedir na Adega & Empório Reserva:',
      ui: UI_PROFILES.alimentacao,
      theme: THEME_ALIMENTACAO_AMBER,
      products: [
        {
          id: 'vinho-malbec',
          name: 'Vinho Tinto Reserva Malbec 750ml',
          category: 'Vinhos',
          price: 89.9,
          leadTime: 'Entrega Rápida / Retirada',
          description: 'Safra selecionada com notas de frutas negras, toque de carvalho e taninos macios.',
          tags: ['vinho', 'malbec', 'adega'],
          image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'kit-cervejas-artesanais',
          name: 'Pack 6 Cervejas Artesanais IPA & Pilsen',
          category: 'Cervejas',
          price: 78.0,
          leadTime: 'Entrega Gelada • 30 min',
          description: 'Seleção com 3 American IPA e 3 Munich Helles em lata 473ml na temperatura ideal.',
          tags: ['cerveja', 'ipa', 'pack'],
          image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'cafe-especial-graos',
          name: 'Café Especial Torra Média em Grãos 500g',
          category: 'Cafeteria',
          price: 54.0,
          leadTime: 'Entrega Rápida / Retirada',
          description: '100% Arábica de altitude da Mantiqueira, notas de chocolate ao leite e caramelo.',
          tags: ['cafe', 'graos', 'emporio'],
          image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'tabua-frios-emporio',
          name: 'Tábua de Frios & Queijos Artesanais (2 Pessoas)',
          category: 'Empório',
          price: 112.0,
          leadTime: 'Entrega Rápida • 40 min',
          description: 'Queijo brie, parmesão maturado, presunto parma, castanhas, geleia de pimenta e torradas.',
          tags: ['frios', 'queijos', 'petisco'],
          image: 'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-moda': {
      brandName: 'Studio Bella Moda',
      tagline: 'Confira a coleção disponível e finalize seu pedido pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Pronta Entrega • Envio em 24h úteis',
      whatsappGreeting: 'Olá! Gostaria de encomendar peças do Studio Bella Moda:',
      ui: UI_PROFILES.varejo,
      theme: THEME_VAREJO,
      products: [
        {
          id: 'conjunto-linho',
          name: 'Conjunto Alfaiataria Linho Off-White',
          category: 'Conjuntos',
          price: 249.9,
          leadTime: 'Pronta Entrega',
          description: 'Colete estruturado e calça pantalona em linho misto com caimento impecável e bolsos laterais.',
          tags: ['alfaiataria', 'linho', 'conjunto'],
          image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'vestido-midi',
          name: 'Vestido Midi Fluido Premium',
          category: 'Vestidos',
          price: 189.0,
          leadTime: 'Pronta Entrega',
          description: 'Tecido viscose premium com alças reguláveis, lastex nas costas e acabamento refinado.',
          tags: ['vestido', 'midi', 'viscose'],
          image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'blazer-estruturado',
          name: 'Blazer Alfaiataria Corte Reto',
          category: 'Casacos',
          price: 279.0,
          leadTime: 'Pronta Entrega',
          description: 'Forro acetinado, ombreiras discretas e botões forrados para compor looks casuais ou sociais.',
          tags: ['blazer', 'alfaiataria', 'social'],
          image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'tenis-couro-minimal',
          name: 'Tênis Casual Couro Minimalista',
          category: 'Calçados',
          price: 219.9,
          leadTime: 'Pronta Entrega',
          description: 'Couro legítimo macio, palmilha anatômica em gel e solado caixa baixo super versátil.',
          tags: ['tenis', 'calcados', 'couro'],
          image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-acessorios': {
      brandName: 'Maison Aurelia Joias & Ótica',
      tagline: 'Confira a coleção disponível e finalize seu pedido pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Pronta Entrega • Garantia e Certificado',
      whatsappGreeting: 'Olá! Gostaria de adquirir peças da Maison Aurelia:',
      ui: UI_PROFILES.varejo,
      theme: THEME_VAREJO,
      products: [
        {
          id: 'anel-ouro-18k',
          name: 'Anel Solitário Ouro 18k & Zircônia',
          category: 'Joias',
          price: 169.9,
          leadTime: 'Pronta Entrega',
          description: 'Banho em ouro 18k com 10 camadas, verniz hipoalergênico e cravação de alta precisão.',
          tags: ['anel', 'ouro', 'semijoia'],
          image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'oculos-polarizado',
          name: 'Óculos de Sol Acetato Italiano UV400',
          category: 'Ótica',
          price: 249.0,
          leadTime: 'Pronta Entrega',
          description: 'Armação leve em acetato tartaruga com lentes polarizadas e proteção UVA/UVB total.',
          tags: ['oculos', 'otica', 'solar'],
          image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'relogio-aco',
          name: 'Relógio Minimalista Aço Escovado',
          category: 'Relógios',
          price: 389.0,
          leadTime: 'Pronta Entrega',
          description: 'Mostrador safira resistente a riscos, caixa 40mm e resistência à água 5 ATM.',
          tags: ['relogio', 'aco', 'presente'],
          image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'colar-veneziana',
          name: 'Colar Ponto de Luz Corrente Veneziana',
          category: 'Joias',
          price: 129.0,
          leadTime: 'Pronta Entrega',
          description: 'Prata 925 legítima com pingente solitário 6mm e extensor ajustável de 45cm.',
          tags: ['colar', 'prata', 'presente'],
          image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-petshop': {
      brandName: 'Amigo Fiel Pet Shop',
      tagline: 'Confira a coleção disponível e finalize seu pedido pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Pronta Entrega • Delivery Pet no mesmo dia',
      whatsappGreeting: 'Olá! Gostaria de fazer um pedido no Amigo Fiel Pet Shop:',
      ui: UI_PROFILES.varejo,
      theme: THEME_VAREJO,
      products: [
        {
          id: 'racao-super-premium',
          name: 'Ração Super Premium Cães Adultos 10,1kg',
          category: 'Alimentação',
          price: 189.9,
          leadTime: 'Pronta Entrega',
          description: 'Fórmula rica em proteínas de alta digestibilidade, ômega 3 e 6 para pelagem brilhante.',
          tags: ['racao', 'caes', 'premium'],
          image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'cama-nuvem-pet',
          name: 'Cama Nuvem Pelúcia Lavável (Tam. M)',
          category: 'Conforto',
          price: 124.9,
          leadTime: 'Pronta Entrega',
          description: 'Fundo impermeável antiderrapante, zíper para lavagem fácil e enchimento siliconado.',
          tags: ['cama', 'pet', 'conforto'],
          image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'kit-brinquedos-corda',
          name: 'Kit 4 Brinquedos Interativos + Mordedor',
          category: 'Brinquedos',
          price: 64.9,
          leadTime: 'Pronta Entrega',
          description: 'Bolinha com dispenser de petiscos, corda trançada resistente e pelúcia com apito.',
          tags: ['brinquedo', 'mordedor', 'caes'],
          image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'arranhador-torre-gatos',
          name: 'Arranhador Torre Sisal Natural para Gatos',
          category: 'Gatos',
          price: 149.0,
          leadTime: 'Pronta Entrega',
          description: 'Base estável revestida em pelúcia, poste em sisal natural e bolinha suspensa.',
          tags: ['gatos', 'arranhador', 'sisal'],
          image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-artesanato': {
      brandName: 'Casa & Papel Presentes',
      tagline: 'Confira a coleção disponível e finalize seu pedido pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Pronta Entrega • Embalagem para presente grátis',
      whatsappGreeting: 'Olá! Gostaria de encomendar na Casa & Papel Presentes:',
      ui: UI_PROFILES.varejo,
      theme: THEME_VAREJO,
      products: [
        {
          id: 'planner-anual-linho',
          name: 'Planner Permanente Capa Linho Dourado',
          category: 'Papelaria',
          price: 89.9,
          leadTime: 'Pronta Entrega',
          description: 'Miolo 120g/m² que não marca o verso, divisórias mensais, bolso duplo e cartela de adesivos.',
          tags: ['planner', 'papelaria', 'organizacao'],
          image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'vela-aromatica-cera-coco',
          name: 'Vela Aromática Cera de Coco Lavanda & Baunilha',
          category: 'Casa & Decor',
          price: 68.0,
          leadTime: 'Pronta Entrega',
          description: 'Pavio 100% algodão, 35h de queima limpa em pote de vidro âmbar reutilizável.',
          tags: ['vela', 'decoracao', 'presente'],
          image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'caneca-ceramica-artesanal',
          name: 'Caneca Cerâmica Artesanal Esmaltada 320ml',
          category: 'Presentes',
          price: 59.0,
          leadTime: 'Pronta Entrega',
          description: 'Queimada em alta temperatura, pode ir ao micro-ondas e lava-louças com alça ergonômica.',
          tags: ['caneca', 'ceramica', 'artesanal'],
          image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'kit-presente-spa',
          name: 'Box Presente Difusor + Sabonete Botânico',
          category: 'Presentes',
          price: 119.0,
          leadTime: 'Pronta Entrega',
          description: 'Caixa rígida presenteável com laço em cetim, difusor de varetas 200ml e sabonete vegetal.',
          tags: ['box', 'presente', 'aromas'],
          image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-estetica': {
      brandName: 'Clínica Lumina Estética & Spa',
      tagline: 'Selecione os procedimentos ou pacotes e agende direto pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Atendimento Agendado • Segunda a Sábado',
      whatsappGreeting: 'Olá! Gostaria de agendar um procedimento na Clínica Lumina:',
      ui: UI_PROFILES.servicos,
      theme: THEME_SERVICOS,
      products: [
        {
          id: 'limpeza-pele',
          name: 'Limpeza de Pele Profunda + Peeling Diamante',
          category: 'Facial',
          price: 159.0,
          leadTime: 'Atendimento Agendado • 60 min',
          description: 'Extração indolor com vapor de ozônio, peeling de diamante, máscara calmante e LED terapia.',
          tags: ['facial', 'limpeza-de-pele', 'skincare'],
          image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'massagem-pedras',
          name: 'Massagem Relaxante com Pedras Quentes',
          category: 'Spa Corporal',
          price: 175.0,
          leadTime: 'Atendimento Agendado • 60 min',
          description: 'Alívio imediato de tensões musculares com óleos essenciais de lavanda e pedras vulcânicas.',
          tags: ['massagem', 'spa', 'relaxante'],
          image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'combo-detox',
          name: 'Protocolo Detox Corporal (4 Sessões)',
          category: 'Pacotes',
          price: 490.0,
          leadTime: 'Atendimento Agendado • 4x 50 min',
          description: 'Drenagem linfática associada a manta térmica e ativos redutores para retenção de líquidos.',
          tags: ['detox', 'drenagem', 'pacote'],
          image: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'harmonizacao-sobrancelhas',
          name: 'Design de Sobrancelhas + Brow Lamination',
          category: 'Olhar',
          price: 110.0,
          leadTime: 'Atendimento Agendado • 45 min',
          description: 'Mapeamento facial personalizado com visagismo, alinhamento dos fios e hidratação.',
          tags: ['sobrancelha', 'visagismo', 'olhar'],
          image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-barbearia': {
      brandName: 'Barbearia Navalha Nobre',
      tagline: 'Selecione os procedimentos ou pacotes e agende direto pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Atendimento Agendado • Sem fila de espera',
      whatsappGreeting: 'Olá! Gostaria de agendar um horário na Barbearia Navalha Nobre:',
      ui: UI_PROFILES.servicos,
      theme: THEME_SERVICOS,
      products: [
        {
          id: 'combo-corte-barba',
          name: 'Combo Corte Degradê + Barba Navalhada',
          category: 'Combos',
          price: 85.0,
          leadTime: 'Atendimento Agendado • 60 min',
          description: 'Corte na tesoura ou máquina com acabamento navalhado, toalha quente e óleo pós-barba.',
          tags: ['corte', 'barba', 'combo'],
          image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'corte-social-masculino',
          name: 'Corte Masculino Clássico ou Fade',
          category: 'Cabelo',
          price: 55.0,
          leadTime: 'Atendimento Agendado • 35 min',
          description: 'Consultoria de visagismo, lavagem com shampoo refrescante e finalização com pomada matte.',
          tags: ['corte', 'fade', 'cabelo'],
          image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'barboterapia-premium',
          name: 'Barboterapia Completa com Ozônio',
          category: 'Barba',
          price: 50.0,
          leadTime: 'Atendimento Agendado • 30 min',
          description: 'Esfoliação facial, vapor de ozônio, toalha quente aromática e hidratação dos fios.',
          tags: ['barba', 'barboterapia', 'toalha-quente'],
          image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'plano-mensal-barbearia',
          name: 'Plano Mensal Ilimitado (Corte + Barba)',
          category: 'Planos',
          price: 189.9,
          leadTime: 'Atendimento Agendado • Mensal',
          description: 'Mantenha o visual sempre alinhado o mês inteiro com agendamento prioritário.',
          tags: ['plano', 'assinatura', 'mensal'],
          image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-suplementos': {
      brandName: 'VittaLab Suplementos & Manipulação',
      tagline: 'Selecione os procedimentos ou pacotes e agende direto pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Atendimento Agendado / Retirada Rápida',
      whatsappGreeting: 'Olá! Gostaria de encomendar na VittaLab:',
      ui: UI_PROFILES.servicos,
      theme: THEME_SERVICOS,
      products: [
        {
          id: 'whey-isolado-900',
          name: 'Whey Protein Isolado 900g (Baunilha)',
          category: 'Proteínas',
          price: 189.9,
          leadTime: 'Pronta Entrega / Retirada',
          description: '27g de proteína por dose, zero adição de açúcar, rápida absorção e laudo de pureza.',
          tags: ['whey', 'proteina', 'fitness'],
          image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'creatina-creapure',
          name: 'Creatina Monohidratada 300g Pura',
          category: 'Performance',
          price: 94.9,
          leadTime: 'Pronta Entrega / Retirada',
          description: '100% pura com alta solubilidade para ganho de força, resistência e recuperação muscular.',
          tags: ['creatina', 'forca', 'treino'],
          image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'protocolo-imunidade',
          name: 'Combo Imunidade & Energia (Ômega 3 + Polivitamínico)',
          category: 'Saúde & Bem-Estar',
          price: 119.0,
          leadTime: 'Atendimento Agendado',
          description: 'Suplementação diária para foco, disposição e saúde cardiovascular com orientação farmacêutica.',
          tags: ['vitaminas', 'omega3', 'saude'],
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'avaliacao-bioimpedancia',
          name: 'Avaliação Corporal por Bioimpedância + Plano',
          category: 'Consultoria',
          price: 95.0,
          leadTime: 'Atendimento Agendado • 30 min',
          description: 'Mapeamento completo de massa magra, percentual de gordura e recomendação de protocolo.',
          tags: ['bioimpedancia', 'avaliacao', 'consultoria'],
          image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80'
        }
      ]
    },
    'demo-servicos': {
      brandName: 'TechFix Assistência & Serviços',
      tagline: 'Selecione os procedimentos ou pacotes e agende direto pelo WhatsApp',
      whatsapp: '5512988600746',
      pixKey: 'contato@control4sistemas.com.br',
      defaultLeadTime: 'Atendimento Agendado • Orçamento sem compromisso',
      whatsappGreeting: 'Olá! Gostaria de agendar um serviço na TechFix:',
      ui: UI_PROFILES.servicos,
      theme: THEME_SERVICOS,
      products: [
        {
          id: 'limpeza-ar-condicionado',
          name: 'Higienização Completa Ar-Condicionado Split',
          category: 'Climatização',
          price: 180.0,
          leadTime: 'Atendimento Agendado • 90 min',
          description: 'Limpeza química da evaporadora e condensadora, eliminação de fungos e checagem de gás.',
          tags: ['ar-condicionado', 'higienizacao', 'manutencao'],
          image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'revisao-notebook-ssd',
          name: 'Manutenção Preventiva Notebook + Troca Pasta Térmica',
          category: 'Informática',
          price: 149.0,
          leadTime: 'Atendimento Agendado • 24h',
          description: 'Limpeza interna completa, aplicação de pasta térmica prata e otimização de sistema.',
          tags: ['notebook', 'informatica', 'manutencao'],
          image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'instalacao-eletrica-residencial',
          name: 'Visita Técnica & Diagnóstico Elétrico Residencial',
          category: 'Elétrica',
          price: 120.0,
          leadTime: 'Atendimento Agendado • No dia',
          description: 'Avaliação de quadro de disjuntores, tomadas 220V, chuveiros e iluminação LED com laudo.',
          tags: ['eletricista', 'visita', 'residencial'],
          image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80'
        },
        {
          id: 'higienizacao-estofados',
          name: 'Higienização & Impermeabilização Sofá 3 Lugares',
          category: 'Casa & Estofados',
          price: 239.0,
          leadTime: 'Atendimento Agendado • Em domicílio',
          description: 'Extração profunda de ácaros e manchas com produtos biodegradáveis e secagem rápida.',
          tags: ['sofa', 'limpeza', 'domicilio'],
          image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'
        }
      ]
    }
  };

  function loadLocalJsonConfig() {
    if (DEMO_TENANTS[TENANT_SLUG]) {
      return Promise.resolve(cloneData(DEMO_TENANTS[TENANT_SLUG]));
    }
    if (TENANT_SLUG && TENANT_SLUG.indexOf('demo-') === 0 && DEMO_TENANTS['demo-servicos']) {
      return Promise.resolve(cloneData(DEMO_TENANTS['demo-servicos']));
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
      if (DEMO_TENANTS[TENANT_SLUG]) {
        state.cloudActive = false;
        return localConfig;
      }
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

  var STORE_EN_MAP = {
    'CARDÁPIO DIGITAL • PEDIDO DIRETO': 'DIGITAL MENU • DIRECT ORDER',
    'Buscar no cardápio...': 'Search menu...',
    'Meu Pedido': 'My Order',
    'Seu Pedido': 'Your Order',
    'Ver Pedido': 'View Order',
    'Entrega Rápida / Retirada': 'Fast Delivery / Pickup',
    'Adicionar': 'Add',
    'Nenhum item encontrado para o filtro selecionado.': 'No items found for the selected filter.',
    'Cardápio digital com pedido direto no WhatsApp': 'Digital menu with direct WhatsApp orders',
    'CATÁLOGO OFICIAL • COMPRA DIRETA': 'OFFICIAL CATALOG • DIRECT ORDER',
    'Buscar produto...': 'Search product...',
    'Sacola': 'Bag',
    'Sua Sacola': 'Your Bag',
    'Ver Sacola': 'View Bag',
    'Pronta Entrega': 'Ready to Ship',
    'Comprar': 'Buy',
    'Nenhum produto encontrado para o filtro selecionado.': 'No products found for the selected filter.',
    'Catálogo oficial com pedido direto no WhatsApp': 'Official catalog with direct WhatsApp orders',
    'PORTFÓLIO DE SERVIÇOS & PACOTES': 'SERVICES & PACKAGES PORTFOLIO',
    'Buscar procedimento ou serviço...': 'Search procedure or service...',
    'Agendar / Seleção': 'Schedule / Selection',
    'Sua Seleção de Serviços': 'Your Service Selection',
    'Ver Seleção': 'View Selection',
    'Atendimento Agendado': 'Scheduled Service',
    'Selecionar': 'Select',
    'Nenhum serviço encontrado para o filtro selecionado.': 'No services found for the selected filter.',
    'Agendamento e orçamento direto pelo WhatsApp': 'Booking and quotes directly via WhatsApp',
    'Escolha seus itens e envie o pedido pronto no WhatsApp sem taxas': 'Pick your items and send your ready order on WhatsApp with zero fees',
    'Entrega Rápida / Retirada • 30 a 45 min': 'Fast Delivery / Pickup • 30 to 45 min',
    'Entrega rápida: 30 a 45 minutos': 'Fast delivery: 30 to 45 minutes',
    'Pizzas Clássicas': 'Classic Pizzas',
    'Pizzas Especiais': 'Special Pizzas',
    'Combos': 'Combos',
    'Burgers': 'Burgers',
    'Pizza Margherita Napoletana (G)': 'Neapolitan Margherita Pizza (L)',
    'Molho de tomate italiano San Marzano, mozzarella di bufala, manjericão fresco e azeite extravirgem.': 'San Marzano Italian tomato sauce, buffalo mozzarella, fresh basil, and extra virgin olive oil.',
    'Pizza Pepperoni Crocante & Mel Picante': 'Crispy Pepperoni & Hot Honey Pizza',
    'Massa de fermentação natural 48h, pepperoni americano fatiado e finalização com mel picante.': '48h sourdough crust, sliced pepperoni, and hot honey finish.',
    'Smash Burger Duplo Bacon + Fritas': 'Double Bacon Smash Burger + Fries',
    'Dois blends bovinos 90g prensados na chapa, cheddar inglês, bacon crocante e batata rústica.': 'Two 90g seared beef patties, English cheddar, crispy bacon, and rustic fries.',
    'Combo Família (2 Pizzas G + Refri 2L)': 'Family Combo (2 Large Pizzas + 2L Soda)',
    'Escolha 2 sabores tradicionais tamanho grande + refrigerante 2 litros bem gelado.': 'Choose 2 traditional large flavors + ice-cold 2-liter soda.',
    'Pizza Margherita': 'Margherita Pizza',
    'Pizza Margherita Artesanal (G)': 'Artisanal Margherita Pizza (L)',
    'Molho de tomate, mussarela fresca, tomate cereja e manjericão': 'Tomato sauce, fresh mozzarella, cherry tomatoes, and basil',
    'Pizza Calabresa': 'Calabresa Sausage Pizza',
    'Pizza Quatro Queijos': 'Four Cheese Pizza',
    'Combo Família': 'Family Combo',
    '2 pizzas grandes + refrigerante 2L': '2 large pizzas + 2L soda',
    'Entrega Rápida • 35 min': 'Fast Delivery • 35 min',
    'Entrega Rápida • 25 min': 'Fast Delivery • 25 min',
    'Entrega Rápida • 30 min': 'Fast Delivery • 30 min',
    'Entrega Rápida • 40 min': 'Fast Delivery • 40 min',
    'Catálogo': 'Catalog',
    'Pronta entrega hoje ou encomenda programada': 'Ready for delivery today or scheduled order',
    'Bolos': 'Cakes',
    'Doces Finos': 'Fine Sweets',
    'Tortas': 'Pies & Tarts',
    'Bolo Red Velvet Cream Cheese (1,5kg)': 'Red Velvet Cream Cheese Cake (1.5kg)',
    'Massa aveludada de cacau, recheio de cream cheese frosting e frutas vermelhas frescas.': 'Velvety cocoa sponge, cream cheese frosting filling, and fresh berries.',
    'Caixa Degustação 12 Brigadeiros Gourmet': 'Tasting Box 12 Gourmet Brigadeiros',
    'Seleção com chocolate belga ao leite, pistache, creme brûlée e ninho com nutella.': 'Selection of milk Belgian chocolate, pistachio, crème brûlée, and Ninho with Nutella.',
    'Torta de Limão Siciliano & Merengue': 'Sicilian Lemon & Meringue Tart',
    'Base sablée crocante, curd cremoso de limão siciliano e merengue suíço maçaricado.': 'Crisp sablée crust, creamy Sicilian lemon curd, and torched Swiss meringue.',
    'Box 6 Brownies Recheados Premium': 'Box of 6 Premium Stuffed Brownies',
    'Brownies úmidos de chocolate 70% com cobertura de doce de leite argentino e castanhas.': 'Moist 70% dark chocolate brownies topped with dulce de leche and nuts.'
  };

  function isStoreEn() {
    if (window.Control4I18n && typeof window.Control4I18n.getLanguage === 'function') {
      return window.Control4I18n.getLanguage() === 'en';
    }
    try {
      var qp = new URLSearchParams(location.search).get('lang');
      if (qp === 'en' || qp === 'pt') return qp === 'en';
      return localStorage.getItem('control4_lang') === 'en';
    } catch (_e) { return false; }
  }

  function trStore(str) {
    if (!isStoreEn() || !str) return str;
    if (STORE_EN_MAP[str]) return STORE_EN_MAP[str];
    return String(str)
      .replace(/^Entrega Rápida • /, 'Fast Delivery • ')
      .replace(/^Entrega Rápida \/ Retirada/, 'Fast Delivery / Pickup');
  }

  function renderStoreHeader() {
    var cfg = state.config;
    var ui = cfg.ui || {};
    document.title = cfg.brandName + ' | ' + trStore(cfg.tagline);
    var canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl && location.protocol !== 'file:') {
      canonicalEl.setAttribute('href', location.origin + '/loja/' + encodeURIComponent(state.tenantSlug));
    }
    if (els.brandKicker && ui.eyebrow) {
      els.brandKicker.textContent = trStore(ui.eyebrow);
    }
    els.brandName.textContent = cfg.brandName;
    els.brandTagline.textContent = trStore(cfg.tagline);
    els.footerBrandName.textContent = cfg.brandName;
    if (els.footerTagline && ui.footerTagline) {
      els.footerTagline.textContent = trStore(ui.footerTagline);
    }
    els.defaultLeadTime.textContent = trStore(cfg.defaultLeadTime);
    if (els.searchInput && ui.searchPlaceholder) {
      els.searchInput.placeholder = trStore(ui.searchPlaceholder);
      els.searchInput.setAttribute('aria-label', trStore(ui.searchPlaceholder));
    }
    if (els.cartTriggerLabel && ui.cartLabel) {
      els.cartTriggerLabel.textContent = trStore(ui.cartLabel);
    }
    if (els.cartTitle && ui.cartTitle) {
      els.cartTitle.textContent = trStore(ui.cartTitle);
    }
    if (els.mobileOpenCartBtn && ui.mobileCartCta) {
      els.mobileOpenCartBtn.innerHTML = escapeHtml(trStore(ui.mobileCartCta)) + ' &rarr;';
    }
    if (els.emptyStateText && ui.emptyText) {
      els.emptyStateText.textContent = trStore(ui.emptyText);
    }
    var pausedBanner = document.getElementById('store-paused-banner');
    var pausedNoticeEl = document.getElementById('store-paused-notice-text');
    if (pausedBanner) {
      var isPaused = cfg.storeStatus === 'paused';
      pausedBanner.hidden = !isPaused;
      if (pausedNoticeEl) {
        pausedNoticeEl.textContent =
          cfg.pausedNotice || 'No momento não estamos recebendo novos pedidos. Volte em breve!';
      }
    }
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
        var label = isStoreEn() && cat === 'Todas' ? 'All' : trStore(cat);
        return (
          '<button type="button" class="category-pill' +
          activeClass +
          '" data-category="' +
          escapeHtml(cat) +
          '">' +
          escapeHtml(label) +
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
    var ui = state.config.ui || {};
    var isEn = isStoreEn();
    var showQuickChips = ui.showQuickChips !== false;
    var badgePrefix = typeof ui.badgePrefix === 'string' ? ui.badgePrefix : (isEn ? 'Made to order • ' : 'Sob encomenda • ');
    if (isEn && badgePrefix === 'Sob encomenda • ') badgePrefix = 'Made to order • ';
    var actionLabel = trStore(ui.actionBtn || (isEn ? 'Order' : 'Encomendar'));
    if (isEn) {
      if (actionLabel === 'Encomendar') actionLabel = 'Order';
      else if (actionLabel === 'Pedir') actionLabel = 'Order';
      else if (actionLabel === 'Adicionar') actionLabel = 'Add';
      else if (actionLabel === 'Agendar') actionLabel = 'Book';
    }
    var quick1xLabel = isEn ? 'Order 1x' : 'Pedir 1x';

    els.productGrid.innerHTML = items
      .map(function (prod) {
        var lead = trStore(prod.leadTime || state.config.defaultLeadTime);
        var badgeText = badgePrefix ? badgePrefix + lead : trStore(prod.leadTime || ui.defaultBadge || lead);
        var imgSrc = prod.image || (state.tenantSlug === 'atelie-fio-e-alma' ? FALLBACK_CONFIG.products[0].image : '');
        var sel = getCardSelection(prod.id);
        var quickUrl = buildQuickOrderUrl(prod.id);
        var pName = trStore(prod.name);
        var pCat = trStore(prod.category || 'Catálogo');
        var pDesc = trStore(prod.description || '');
        return (
          '<article class="product-card" data-product-card="' + escapeHtml(prod.id) + '">' +
            '<div class="product-media' + (imgSrc ? '' : ' is-fallback') + '" data-zoom-id="' + escapeHtml(prod.id) + '" role="button" tabindex="0" aria-label="' + (isEn ? 'Zoom photo of ' : 'Ampliar foto de ') + escapeHtml(pName) + '">' +
              (imgSrc ? '<img class="product-image" src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(pName) + '" loading="eager" decoding="async" onerror="this.parentNode.classList.add(\'is-fallback\');this.style.display=\'none\';" />' : '') +
              '<div class="product-media-fallback" aria-hidden="true">' +
                '<span class="product-media-fallback-cat">' + escapeHtml(pCat) + '</span>' +
                '<span class="product-media-fallback-title">' + escapeHtml(pName) + '</span>' +
              '</div>' +
              '<span class="product-lead-badge">' + escapeHtml(badgeText) + '</span>' +
            '</div>' +
            '<div class="product-body">' +
              '<span class="product-category">' + escapeHtml(pCat) + '</span>' +
              '<h2 class="product-title">' + escapeHtml(pName) + '</h2>' +
              '<p class="product-description">' + escapeHtml(pDesc) + '</p>' +
              (showQuickChips ? renderQuickChipsHtml('card', prod.id, sel.color, sel.size) : '') +
              '<div class="product-footer">' +
                '<span class="product-price">' + formatBRL(prod.price) + '</span>' +
                '<div class="product-actions">' +
                  '<button type="button" class="btn btn-primary btn-sm" data-add-id="' + escapeHtml(prod.id) + '">' +
                    escapeHtml(actionLabel) +
                  '</button>' +
                  '<a href="' + escapeHtml(quickUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-outline btn-sm" data-quick-order-id="' + escapeHtml(prod.id) + '" title="' + (isEn ? 'Order 1 unit directly on WhatsApp' : 'Pedir 1 unidade direto no WhatsApp') + '">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />' +
                    '</svg>' +
                    '<span>' + quick1xLabel + '</span>' +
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

  function generateOrderCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = 'P';
    for (var i = 0; i < 5; i += 1) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function getActiveOrderCode() {
    if (!state.pendingOrderCode) {
      state.pendingOrderCode = generateOrderCode();
    }
    return state.pendingOrderCode;
  }

  function buildWhatsAppUrlForItems(items, explicitOrderCode) {
    var phone = String(state.config.whatsapp || '5512988148993').replace(/\D/g, '');
    if (!Array.isArray(items) || items.length === 0) {
      return '#';
    }

    var orderCode = explicitOrderCode || getActiveOrderCode();
    var deliveryFee = Math.max(0, Number(state.config.deliveryFee) || 0);
    var totalValue = 0;
    var lines = [];
    var greeting =
      (state.config && state.config.whatsappGreeting) ||
      'Olá, ' + ((state.config && state.config.brandName) || 'Loja') + '! Gostaria de fazer um pedido:';
    lines.push(greeting);
    lines.push('🧾 *Pedido #' + orderCode + '*');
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
    var configuredCoupon = String((state.config && state.config.couponCode) || '').trim().toUpperCase();
    var configuredPct = Math.min(90, Math.max(0, Number(state.config && state.config.couponDiscount) || 0));
    var hasCoupon = Boolean(state.appliedCoupon && configuredCoupon && state.appliedCoupon === configuredCoupon && configuredPct > 0);
    var discountAmount = hasCoupon ? Number(((totalValue * configuredPct) / 100).toFixed(2)) : 0;
    var finalTotal = Math.max(0, totalValue - discountAmount) + (deliveryPref === 'Retirada no local' ? 0 : deliveryFee);
    var trackingUrl =
      (location.protocol === 'file:' ? 'https://control4sistemas.com.br' : location.origin) +
      '/loja/' +
      encodeURIComponent(state.tenantSlug) +
      '?pedido=' +
      encodeURIComponent(orderCode);

    lines.push('');
    if (discountAmount > 0) {
      lines.push('🏷️ *Cupom (' + configuredCoupon + ' -' + configuredPct + '%):* -' + formatBRL(discountAmount));
    }
    if (deliveryFee > 0 && deliveryPref !== 'Retirada no local') {
      lines.push('🚚 *Taxa fixa de entrega:* ' + formatBRL(deliveryFee));
      lines.push('💰 *Total do pedido:* ' + formatBRL(finalTotal));
    } else {
      lines.push('💰 *Total estimado:* ' + formatBRL(finalTotal) + ' (+ frete a combinar)');
    }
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
    lines.push('📦 *Acompanhar status:* ' + trackingUrl);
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
      var showQuickChips = ((state.config && state.config.ui) || {}).showQuickChips !== false;
      var notePlaceholder = showQuickChips
        ? 'Detalhes extras (ex.: fio mais fino, medida...)'
        : 'Observações do item (opcional)...';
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
              (showQuickChips ? renderQuickChipsHtml('cart', String(idx), entry.color || '', entry.size || '') : '') +
              '<input type="text" class="cart-item-note" data-note-idx="' + idx + '" value="' + escapeHtml(entry.note || '') + '" placeholder="' + notePlaceholder + '" aria-label="Personalização de ' + escapeHtml(prod.name) + '" />' +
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

    var deliveryFee = Math.max(0, Number(state.config.deliveryFee) || 0);
    var minOrder = Math.max(0, Number(state.config.minOrder) || 0);
    var isPaused = state.config.storeStatus === 'paused';
    var deliveryPref = els.customerDeliveryPref ? els.customerDeliveryPref.value : 'Entrega';
    var appliedFee = totalQty > 0 && deliveryPref !== 'Retirada no local' ? deliveryFee : 0;
    var configuredCoupon = String((state.config && state.config.couponCode) || '').trim().toUpperCase();
    var configuredPct = Math.min(90, Math.max(0, Number(state.config && state.config.couponDiscount) || 0));
    var hasCoupon = Boolean(totalQty > 0 && state.appliedCoupon && configuredCoupon && state.appliedCoupon === configuredCoupon && configuredPct > 0);
    var discountAmount = hasCoupon ? Number(((totalValue * configuredPct) / 100).toFixed(2)) : 0;
    var finalTotal = Math.max(0, totalValue - discountAmount) + appliedFee;

    var discountRow = document.getElementById('cart-discount-row');
    var discountLabelEl = document.getElementById('cart-discount-label');
    var discountValEl = document.getElementById('cart-discount-value');
    if (discountRow && discountValEl) {
      discountRow.hidden = !(discountAmount > 0);
      if (discountLabelEl) discountLabelEl.textContent = configuredCoupon + ' -' + configuredPct + '%';
      discountValEl.textContent = '- ' + formatBRL(discountAmount);
    }

    els.cartCount.textContent = String(totalQty);
    els.cartTotalValue.textContent = formatBRL(finalTotal);
    els.cartLeadTime.textContent = 'até ' + maxDays + ' dias úteis';

    var deliveryRow = document.getElementById('cart-delivery-row');
    var deliveryValEl = document.getElementById('cart-delivery-value');
    var shippingNoteEl = document.getElementById('cart-shipping-note');
    var minOrderWarnEl = document.getElementById('cart-min-order-warning');
    if (deliveryRow && deliveryValEl) {
      deliveryRow.hidden = !(appliedFee > 0);
      deliveryValEl.textContent = formatBRL(appliedFee);
    }
    if (shippingNoteEl) {
      shippingNoteEl.hidden = appliedFee > 0;
    }

    var belowMin = minOrder > 0 && totalValue < minOrder;
    if (minOrderWarnEl) {
      if (isPaused) {
        minOrderWarnEl.hidden = false;
        minOrderWarnEl.textContent = '⏸️ Loja temporariamente pausada para novos pedidos.';
      } else if (belowMin && totalQty > 0) {
        minOrderWarnEl.hidden = false;
        minOrderWarnEl.textContent =
          'Pedido mínimo: ' + formatBRL(minOrder) + ' (faltam ' + formatBRL(minOrder - totalValue) + ').';
      } else {
        minOrderWarnEl.hidden = true;
      }
    }

    updateMobileCartBar(summary);

    if (totalQty > 0 && !belowMin && !isPaused) {
      els.whatsappCheckoutBtn.href = buildWhatsAppUrlForItems(state.cart);
      els.whatsappCheckoutBtn.classList.remove('disabled');
      if (els.shareCartBtn) els.shareCartBtn.disabled = false;
      if (els.copyQuoteLinkBtn) els.copyQuoteLinkBtn.disabled = false;
    } else {
      els.whatsappCheckoutBtn.href = '#';
      els.whatsappCheckoutBtn.classList.add('disabled');
      if (els.shareCartBtn) els.shareCartBtn.disabled = totalQty === 0;
      if (els.copyQuoteLinkBtn) els.copyQuoteLinkBtn.disabled = totalQty === 0;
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

    var pinGate = document.getElementById('admin-pin-gate');
    var adminMain = document.getElementById('admin-main-content');
    var needsGate = state.cloudActive && !sessionStorage.getItem(PIN_SESSION_KEY);
    if (pinGate && adminMain) {
      pinGate.hidden = !needsGate;
      adminMain.hidden = needsGate;
    }
    if (!needsGate) {
      onAdminUnlocked();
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

  function getExistingCategories() {
    var products = (state.config && Array.isArray(state.config.products)) ? state.config.products : [];
    var categories = [];
    products.forEach(function (p) {
      if (p && p.category && categories.indexOf(p.category) === -1) {
        categories.push(p.category);
      }
    });
    return categories;
  }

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

  function fetchProductAnalysisFromPhoto(imageDataUrl, fallbackName, storeName) {
    if (location.protocol === 'file:') {
      if (fallbackName) {
        return Promise.resolve(generateLocalAiFallback(fallbackName, '', storeName));
      }
      return Promise.resolve({ empty: true, message: 'Análise de foto requer servidor ativo.' });
    }
    return fetch('/api/generate-copy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageDataUrl: imageDataUrl,
        name: fallbackName || '',
        storeName: storeName,
        existingCategories: getExistingCategories()
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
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
      if (state.cart.length === 0 || els.whatsappCheckoutBtn.classList.contains('disabled')) {
        ev.preventDefault();
        return;
      }
      var orderCode = getActiveOrderCode();
      els.whatsappCheckoutBtn.href = buildWhatsAppUrlForItems(state.cart, orderCode);
      recordCustomerOrder(orderCode);
      state.pendingOrderCode = '';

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

    if (els.testOrderClientBtn) {
      els.testOrderClientBtn.addEventListener('click', function () {
        var testUrl = '/loja/' + encodeURIComponent(state.tenantSlug) + '?autoadd=1';
        window.open(testUrl, '_blank', 'noopener');
      });
    }

    if (els.toggleBulkImportBtn && els.adminBulkImportPanel) {
      els.toggleBulkImportBtn.addEventListener('click', function () {
        var willOpen = els.adminBulkImportPanel.hidden;
        els.adminBulkImportPanel.hidden = !willOpen;
        if (willOpen && els.bulkImportTextarea) {
          els.bulkImportTextarea.focus();
        }
      });
    }

    if (els.closeBulkImportBtn && els.adminBulkImportPanel) {
      els.closeBulkImportBtn.addEventListener('click', function () {
        els.adminBulkImportPanel.hidden = true;
      });
    }

    if (els.bulkImportTextarea) {
      els.bulkImportTextarea.addEventListener('input', updateBulkImportPreview);
    }

    if (els.bulkImportSubmitBtn) {
      els.bulkImportSubmitBtn.addEventListener('click', handleBulkImportSubmit);
    }

    if (els.downloadStoryBtn) {
      els.downloadStoryBtn.addEventListener('click', generateAndDownloadStoryCanvas);
    }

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

    function autofillFormFromPhoto(forceOverwrite) {
      var imageDataUrl = state.pendingWebpImage || '';
      var isAnalyzableImage = /^data:image\/(webp|jpeg|jpg|png);base64,/i.test(imageDataUrl);
      if (!isAnalyzableImage) {
        showToast('Envie ou tire uma foto da peça primeiro para preencher os campos.');
        if (els.prodImageFile) els.prodImageFile.click();
        return;
      }

      var selectedFile = els.prodImageFile && els.prodImageFile.files && els.prodImageFile.files[0];
      var fileBasedName = selectedFile ? inferProductNameFromFileName(selectedFile.name) : '';
      var storeName = (state.config && state.config.brandName) || 'Loja';
      var defaultLead = (state.config && state.config.defaultLeadTime) || '7 a 10 dias úteis';

      if (els.adminAutofillBtn) {
        els.adminAutofillBtn.disabled = true;
        els.adminAutofillBtn.dataset.prevLabel = els.adminAutofillBtn.textContent;
        els.adminAutofillBtn.textContent = '⚡ Analisando foto...';
      }

      fetchProductAnalysisFromPhoto(imageDataUrl, fileBasedName, storeName)
        .then(function (result) {
          if (!result || result.empty) {
            showToast((result && result.message) || 'Não foi possível identificar a foto. Preencha os campos manualmente.');
            return;
          }

          var resolvedName = (result.name || result.title || '').trim();
          var resolvedCat = (result.category || '').trim();
          var resolvedDesc = (result.description || '').trim();
          var resolvedPrice = typeof result.suggestedPrice === 'number' && isFinite(result.suggestedPrice) && result.suggestedPrice > 0
            ? result.suggestedPrice.toFixed(2)
            : '';

          if (resolvedName && els.prodName && (forceOverwrite || !els.prodName.value.trim())) {
            els.prodName.value = resolvedName;
          }
          if (resolvedCat && els.prodCategory && (forceOverwrite || !els.prodCategory.value.trim())) {
            els.prodCategory.value = resolvedCat;
          }
          if (resolvedPrice && els.prodPrice && (forceOverwrite || !els.prodPrice.value.trim())) {
            els.prodPrice.value = resolvedPrice;
          }
          if (els.prodLeadTime && !els.prodLeadTime.value.trim()) {
            els.prodLeadTime.value = defaultLead;
          }
          if (resolvedDesc && els.prodDescription && (forceOverwrite || !els.prodDescription.value.trim())) {
            els.prodDescription.value = resolvedDesc;
          }
          if (Array.isArray(result.tags) && result.tags.length > 0 && els.prodTags && (forceOverwrite || !els.prodTags.value.trim())) {
            els.prodTags.value = result.tags.join(', ');
          }

          showToast(
            resolvedPrice
              ? 'Campos preenchidos pela foto! Confira o preço sugerido antes de salvar.'
              : 'Campos preenchidos com base na foto!'
          );
        })
        .catch(function () {
          showToast('Não foi possível analisar a foto agora. Preencha os campos manualmente.');
        })
        .finally(function () {
          if (els.adminAutofillBtn) {
            els.adminAutofillBtn.disabled = false;
            els.adminAutofillBtn.textContent = els.adminAutofillBtn.dataset.prevLabel || '⚡ Preencher pela foto';
          }
        });
    }

    if (els.adminAutofillBtn) {
      els.adminAutofillBtn.addEventListener('click', function () {
        autofillFormFromPhoto(true);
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
      document.documentElement.classList.remove('ct4-hydrating');
      if (window.Control4I18n && typeof window.Control4I18n.onLanguageChange === 'function') {
        window.Control4I18n.onLanguageChange(function () {
          applyPreviewModeFromUrl(params);
          renderStoreHeader();
          renderCategories();
          renderProducts();
          renderCart();
        });
      }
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

    function handleAdminPhotoSelection(ev) {
      var file = els.prodImageFile.files && els.prodImageFile.files[0];
      if (!file) return;
      if (els.prodImageLabelText) {
        els.prodImageLabelText.textContent = file.name;
      }
      els.imageMeta.textContent = 'Processando imagem...';
      els.imagePreviewWrap.hidden = false;
      var aspect = els.prodImageAspect ? els.prodImageAspect.value : '1:1';
      var isNewFileSelection = Boolean(ev && ev.target === els.prodImageFile);
      compressImageToWebp(file, 800, 0.80, aspect)
        .then(function (result) {
          state.pendingWebpImage = result.dataUrl;
          state.pendingWebpBlob = result.blob || null;
          els.imagePreview.src = result.dataUrl;
          els.imageMeta.textContent =
            'WebP ' + result.width + 'x' + result.height + 'px (' + aspect + ') • ' + result.sizeKB + ' KB';
          els.imagePreviewWrap.hidden = false;

          var isEditingExisting = Boolean(els.adminEditId && els.adminEditId.value.trim());
          var hasNameAlready = Boolean(els.prodName && els.prodName.value.trim());
          if (isNewFileSelection && (!isEditingExisting || !hasNameAlready)) {
            autofillFormFromPhoto(false);
          }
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

  function parseBRLPrice(raw) {
    var cleaned = String(raw || '').replace(/R\$/gi, '').replace(/\s+/g, '').trim();
    if (!cleaned) return NaN;
    if (cleaned.indexOf(',') !== -1 && cleaned.indexOf('.') !== -1) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else if (cleaned.indexOf(',') !== -1) {
      cleaned = cleaned.replace(',', '.');
    }
    var num = parseFloat(cleaned);
    return isNaN(num) || num < 0 ? NaN : Math.round(num * 100) / 100;
  }

  function parseBulkProductLines(rawText) {
    var lines = String(rawText || '').split(/\r?\n/);
    var valid = [];
    var invalidCount = 0;

    lines.forEach(function (rawLine) {
      var line = rawLine.trim();
      if (!line) return;

      if (line.indexOf('|') !== -1) {
        var parts = line.split('|').map(function (p) {
          return p.trim();
        });
        if (parts.length >= 3) {
          var pName = parts[0];
          var pCat = parts[1] || 'Geral';
          var pPrice = parseBRLPrice(parts[2]);
          var pDesc = parts.slice(3).join(' | ').trim();
          if (pName && !isNaN(pPrice)) {
            valid.push({ name: pName, category: pCat, price: pPrice, description: pDesc });
            return;
          }
        } else if (parts.length === 2) {
          var pName2 = parts[0];
          var pPrice2 = parseBRLPrice(parts[1]);
          if (pName2 && !isNaN(pPrice2)) {
            valid.push({ name: pName2, category: 'Geral', price: pPrice2, description: '' });
            return;
          }
        }
        invalidCount += 1;
        return;
      }

      var match = line.match(/^(.+?)\s*[-–—]\s*(?:R\$\s*)?(\d+(?:[.,]\d{1,2})?)\s*$/i);
      if (match) {
        var dName = match[1].trim();
        var dPrice = parseBRLPrice(match[2]);
        if (dName && !isNaN(dPrice)) {
          valid.push({ name: dName, category: 'Geral', price: dPrice, description: '' });
          return;
        }
      }
      invalidCount += 1;
    });

    return { valid: valid, invalidCount: invalidCount };
  }

  function updateBulkImportPreview() {
    if (!els.bulkImportTextarea || !els.bulkImportPreview || !els.bulkImportSubmitBtn) return;
    var parsed = parseBulkProductLines(els.bulkImportTextarea.value);
    var count = parsed.valid.length;

    if (els.bulkImportCount) {
      els.bulkImportCount.textContent = String(count);
    }
    els.bulkImportSubmitBtn.disabled = count === 0;

    if (count === 0 && parsed.invalidCount === 0) {
      els.bulkImportPreview.hidden = true;
      els.bulkImportPreview.innerHTML = '';
      return;
    }

    var html = parsed.valid
      .slice(0, 12)
      .map(function (item) {
        return (
          '<div class="bulk-import-preview-item">' +
          '<span><strong>' +
          escapeHtml(item.name) +
          '</strong> <small>(' +
          escapeHtml(item.category) +
          ')</small></span>' +
          '<strong>' +
          formatBRL(item.price) +
          '</strong>' +
          '</div>'
        );
      })
      .join('');

    if (parsed.valid.length > 12) {
      html +=
        '<div class="bulk-import-preview-warn">+ ' +
        (parsed.valid.length - 12) +
        ' itens adicionais detectados.</div>';
    }
    if (parsed.invalidCount > 0) {
      html +=
        '<div class="bulk-import-preview-warn">⚠️ ' +
        parsed.invalidCount +
        ' linha(s) ignorada(s) por formato inválido.</div>';
    }

    els.bulkImportPreview.innerHTML = html;
    els.bulkImportPreview.hidden = false;
  }

  function handleBulkImportSubmit() {
    if (!els.bulkImportTextarea || !els.bulkImportSubmitBtn) return;
    var parsed = parseBulkProductLines(els.bulkImportTextarea.value);
    if (parsed.valid.length === 0) {
      showToast('Nenhum produto válido encontrado para importar.');
      return;
    }

    els.bulkImportSubmitBtn.disabled = true;
    var infra = getInfraConfig();
    var defaultImg = FALLBACK_CONFIG.products[0].image;
    var defaultLead = state.config.defaultLeadTime || 'Sob consulta';

    var workPromise;
    if (hasSupabaseConfig(infra) && navigator.onLine) {
      workPromise = parsed.valid.reduce(function (chain, item, idx) {
        return chain.then(function () {
          return upsertProductInSupabase({
            id: null,
            name: item.name,
            category: item.category,
            price: item.price,
            leadTime: defaultLead,
            description: item.description,
            image: defaultImg,
            sortOrder: idx
          }).then(function (savedRow) {
            var mapped = mapSupabaseProduct(savedRow, FALLBACK_CONFIG.products);
            state.config.products.unshift(mapped);
          });
        });
      }, Promise.resolve()).then(function () {
        state.cloudActive = true;
      });
    } else {
      workPromise = Promise.resolve().then(function () {
        parsed.valid.forEach(function (item, idx) {
          state.config.products.unshift({
            id: slugify(item.name) + '-' + Date.now().toString(36).slice(-4) + '-' + idx,
            name: item.name,
            category: item.category,
            price: item.price,
            leadTime: defaultLead,
            description: item.description,
            tags: [],
            image: defaultImg
          });
        });
        saveConfigToLocalStorage();
      });
    }

    workPromise
      .then(function () {
        renderCategories();
        renderProducts();
        renderCart();
        renderAdminList();
        els.bulkImportTextarea.value = '';
        updateBulkImportPreview();
        if (els.adminBulkImportPanel) els.adminBulkImportPanel.hidden = true;
        showToast(parsed.valid.length + ' produtos importados com sucesso!');
      })
      .catch(function (err) {
        showToast((err && err.message) || 'Erro ao importar lista.');
      })
      .finally(function () {
        if (els.bulkImportSubmitBtn) els.bulkImportSubmitBtn.disabled = false;
      });
  }

  /**
   * Gerador de QR Code puro em JS (Byte mode, ECC Level L, Versões 1-6)
   * Zero dependências externas para renderização direta em Canvas.
   */
  function generateQrMatrix(text) {
    var bytes = [];
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code < 128) bytes.push(code);
      else if (code < 2048) {
        bytes.push(192 | (code >> 6), 128 | (code & 63));
      } else {
        bytes.push(224 | (code >> 12), 128 | ((code >> 6) & 63), 128 | (code & 63));
      }
    }

    // Versões 1-6 ECC-L: [totalCodewords, dataCodewords, ecPerBlock, alignPos[]]
    var specs = [
      null,
      [26, 19, 7, []],
      [44, 34, 10, [6, 18]],
      [70, 55, 15, [6, 22]],
      [100, 80, 20, [6, 26]],
      [134, 108, 26, [6, 30]],
      [172, 136, 18, [6, 34]]
    ];
    var ver = 1;
    while (ver <= 6 && bytes.length + 2 > specs[ver][1]) ver++;
    if (ver > 6) ver = 6;

    var spec = specs[ver];
    var size = ver * 4 + 17;
    var dataCap = spec[1];

    var bits = [];
    function pushBits(val, len) {
      for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1);
    }
    pushBits(4, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (var j = 0; j < bytes.length && j < dataCap - 2; j++) pushBits(bytes[j], 8);
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    var padBytes = [236, 17];
    var padIdx = 0;
    while (bits.length < dataCap * 8) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    var dataWords = [];
    for (var k = 0; k < bits.length; k += 8) {
      var w = 0;
      for (var b2 = 0; b2 < 8; b2++) w = (w << 1) | bits[k + b2];
      dataWords.push(w);
    }

    var GF_EXP = new Array(512);
    var GF_LOG = new Array(256);
    var x = 1;
    for (var g = 0; g < 255; g++) {
      GF_EXP[g] = x;
      GF_LOG[x] = g;
      x <<= 1;
      if (x & 256) x ^= 285;
    }
    for (var g2 = 255; g2 < 512; g2++) GF_EXP[g2] = GF_EXP[g2 - 255];

    function gfMul(a, b) {
      return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
    }

    function rsEncode(data, ecLen) {
      var gen = [1];
      for (var i2 = 0; i2 < ecLen; i2++) {
        var next = new Array(gen.length + 1).fill(0);
        var root = GF_EXP[i2];
        for (var j2 = 0; j2 < gen.length; j2++) {
          next[j2] ^= gen[j2];
          next[j2 + 1] ^= gfMul(gen[j2], root);
        }
        gen = next;
      }
      var res = data.concat(new Array(ecLen).fill(0));
      for (var i3 = 0; i3 < data.length; i3++) {
        var coef = res[i3];
        if (coef !== 0) {
          for (var j3 = 0; j3 < gen.length; j3++) {
            res[i3 + j3] ^= gfMul(gen[j3], coef);
          }
        }
      }
      return res.slice(data.length);
    }

    var blocks = ver === 6 ? 2 : 1;
    var blockDataLen = Math.floor(dataWords.length / blocks);
    var ecLen = spec[2];
    var dataBlocks = [];
    var ecBlocks = [];
    for (var bIdx = 0; bIdx < blocks; bIdx++) {
      var slice = dataWords.slice(bIdx * blockDataLen, (bIdx + 1) * blockDataLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecLen));
    }
    var codewords = [];
    for (var c = 0; c < blockDataLen; c++) {
      for (var b3 = 0; b3 < blocks; b3++) codewords.push(dataBlocks[b3][c]);
    }
    for (var c2 = 0; c2 < ecLen; c2++) {
      for (var b4 = 0; b4 < blocks; b4++) codewords.push(ecBlocks[b4][c2]);
    }

    var mat = Array.from({ length: size }, function () {
      return new Array(size).fill(null);
    });
    var isFunc = Array.from({ length: size }, function () {
      return new Array(size).fill(false);
    });

    function setMod(r, c, val) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = val;
        isFunc[r][c] = true;
      }
    }

    function drawFinder(r, c) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          var dark =
            inBox &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r + dr, c + dc, dark ? 1 : 0);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (var t = 8; t < size - 8; t++) {
      setMod(6, t, t % 2 === 0 ? 1 : 0);
      setMod(t, 6, t % 2 === 0 ? 1 : 0);
    }
    setMod(size - 8, 8, 1);

    var align = spec[3];
    if (align.length >= 2) {
      var pos = align[1];
      for (var dr2 = -2; dr2 <= 2; dr2++) {
        for (var dc2 = -2; dc2 <= 2; dc2++) {
          var dark2 = Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1;
          setMod(pos + dr2, pos + dc2, dark2 ? 1 : 0);
        }
      }
    }

    // Reserve format info
    for (var f = 0; f < 9; f++) {
      if (f !== 6) {
        isFunc[8][f] = true;
        isFunc[f][8] = true;
      }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      isFunc[8][size - 1 - f2] = true;
      if (f2 < 7) isFunc[size - 1 - f2][8] = true;
    }

    // Place data bits + mask 0 ((r + c) % 2 === 0)
    var cwBits = [];
    codewords.forEach(function (cw) {
      for (var b5 = 7; b5 >= 0; b5--) cwBits.push((cw >> b5) & 1);
    });
    var bitIdx = 0;
    var up = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (var step = 0; step < size; step++) {
        var row = up ? size - 1 - step : step;
        for (var d = 0; d < 2; d++) {
          var cc = col - d;
          if (!isFunc[row][cc]) {
            var bit = bitIdx < cwBits.length ? cwBits[bitIdx++] : 0;
            mat[row][cc] = (row + cc) % 2 === 0 ? bit ^ 1 : bit;
          }
        }
      }
      up = !up;
    }

    // Format info for ECC-L (01) + Mask 0 (000) -> 15-bit BCH masked = 0x77c4 (111011111000100)
    var fmt = 0x77c4;
    for (var fi = 0; fi < 15; fi++) {
      var fBit = (fmt >> fi) & 1;
      if (fi < 6) mat[8][fi] = fBit;
      else if (fi < 8) mat[8][fi + 1] = fBit;
      else mat[8][size - 15 + fi] = fBit;

      if (fi < 8) mat[size - 1 - fi][8] = fBit;
      else if (fi < 9) mat[7][8] = fBit;
      else mat[14 - fi][8] = fBit;
    }

    return mat;
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/);
    var lines = [];
    var current = '';
    words.forEach(function (w) {
      var test = current ? current + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function generateAndDownloadStoryCanvas() {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      showToast('Canvas não suportado neste navegador.');
      return;
    }

    var theme = state.config.theme || {};
    var accent = theme.accent || '#0EA5E9';
    var brandName = state.config.brandName || 'Minha Vitrine Express';
    var shortUrl = 'control4sistemas.com.br/loja/' + state.tenantSlug;
    var fullUrl = 'https://' + shortUrl;

    // Fundo elegante escuro com gradiente
    var grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#0B1120');
    grad.addColorStop(0.55, '#111C33');
    grad.addColorStop(1, '#064E3B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Brilhos decorativos sutis
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.beginPath();
    ctx.arc(920, 240, 320, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.beginPath();
    ctx.arc(160, 1660, 360, 0, Math.PI * 2);
    ctx.fill();

    // Badge superior
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(270, 150, 540, 68, 34);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6EE7B7';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('● LOJA ABERTA • ATENDIMENTO 24H', 540, 194);

    // Nome da Loja
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 74px "Plus Jakarta Sans", sans-serif';
    var nameLines = wrapCanvasText(ctx, brandName, 900).slice(0, 2);
    var nameY = 340;
    nameLines.forEach(function (ln) {
      ctx.fillText(ln, 540, nameY);
      nameY += 88;
    });

    // Chamada principal
    ctx.fillStyle = '#34D399';
    ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PEDIDOS ONLINE ABERTOS', 540, nameY + 70);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 38px "Plus Jakarta Sans", sans-serif';
    var subLines = wrapCanvasText(ctx, 'Peça direto pelo nosso catálogo sem fila', 860);
    var subY = nameY + 145;
    subLines.forEach(function (ln) {
      ctx.fillText(ln, 540, subY);
      subY += 50;
    });

    // Cartão branco do QR Code
    var cardW = 540;
    var cardH = 600;
    var cardX = (1080 - cardW) / 2;
    var cardY = 790;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 40);
    ctx.fill();

    // Renderizar QR Code em Canvas
    var qrMatrix = generateQrMatrix(fullUrl);
    var qrSizePx = 420;
    var cell = qrSizePx / qrMatrix.length;
    var qrStartX = cardX + (cardW - qrSizePx) / 2;
    var qrStartY = cardY + 52;

    ctx.fillStyle = '#0F172A';
    for (var r = 0; r < qrMatrix.length; r++) {
      for (var c = 0; c < qrMatrix.length; c++) {
        if (qrMatrix[r][c] === 1) {
          ctx.fillRect(
            Math.floor(qrStartX + c * cell),
            Math.floor(qrStartY + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Aponte a câmera e faça seu pedido', 540, cardY + 545);

    // Pílula com link curto
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(90, 1500, 900, 108, 54);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(shortUrl, 540, 1565);

    // Rodapé discreto
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Catálogo Oficial • Pedido direto no WhatsApp', 540, 1740);

    var fileName = 'story-' + slugify(state.tenantSlug || 'loja') + '.png';
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 1500);
        showToast('Story 1080x1920 baixado! Agora é só postar no Instagram.');
      }, 'image/png');
    } else {
      var dataUrl = canvas.toDataURL('image/png');
      var link = document.createElement('a');
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('Story 1080x1920 baixado!');
    }
  }

  function downloadCanvasPng(canvas, fileName, toastMsg) {
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 1500);
        if (toastMsg) showToast(toastMsg);
      }, 'image/png');
    } else {
      var dataUrl = canvas.toDataURL('image/png');
      var link = document.createElement('a');
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (toastMsg) showToast(toastMsg);
    }
  }

  function drawQrMatrixOnCanvas(ctx, fullUrl, startX, startY, qrSizePx, color) {
    var qrMatrix = generateQrMatrix(fullUrl);
    var cell = qrSizePx / qrMatrix.length;
    ctx.fillStyle = color || '#0F172A';
    for (var r = 0; r < qrMatrix.length; r++) {
      for (var c = 0; c < qrMatrix.length; c++) {
        if (qrMatrix[r][c] === 1) {
          ctx.fillRect(
            Math.floor(startX + c * cell),
            Math.floor(startY + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
  }

  function generateAndDownloadSquareStatusCanvas() {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var brandName = state.config.brandName || 'Minha Vitrine Express';
    var shortUrl = 'control4sistemas.com.br/loja/' + state.tenantSlug;
    var fullUrl = 'https://' + shortUrl;

    var grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#064E3B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(290, 72, 500, 56, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6EE7B7';
    ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('● CATÁLOGO ONLINE • PEÇA AGORA', 540, 108);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px "Plus Jakarta Sans", sans-serif';
    var nameLines = wrapCanvasText(ctx, brandName, 900).slice(0, 2);
    var nameY = 205;
    nameLines.forEach(function (ln) {
      ctx.fillText(ln, 540, nameY);
      nameY += 70;
    });

    var cardW = 460;
    var cardH = 500;
    var cardX = (1080 - cardW) / 2;
    var cardY = 360;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 32);
    ctx.fill();

    drawQrMatrixOnCanvas(ctx, fullUrl, cardX + 55, cardY + 38, 350, '#0F172A');

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Aponte a câmera e peça no WhatsApp', 540, cardY + 455);

    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(shortUrl, 540, 965);

    downloadCanvasPng(
      canvas,
      'status-whatsapp-' + slugify(state.tenantSlug || 'loja') + '.png',
      'Imagem quadrada 1080x1080 baixada! Poste no Status do WhatsApp.'
    );
  }

  function generateAndDownloadQrCardCanvas() {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var brandName = state.config.brandName || 'Minha Vitrine Express';
    var shortUrl = 'control4sistemas.com.br/loja/' + state.tenantSlug;
    var fullUrl = 'https://' + shortUrl;
    var pixKey = String(state.config.pixKey || '').trim();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 14;
    ctx.strokeRect(36, 36, 1008, 1278);

    ctx.fillStyle = '#065F46';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CARTÃO DIGITAL & PIX', 540, 125);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 62px "Plus Jakarta Sans", sans-serif';
    var nameLines = wrapCanvasText(ctx, brandName, 880).slice(0, 2);
    var nameY = 215;
    nameLines.forEach(function (ln) {
      ctx.fillText(ln, 540, nameY);
      nameY += 74;
    });

    drawQrMatrixOnCanvas(ctx, fullUrl, 290, 390, 500, '#0F172A');

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Escaneie para ver o catálogo completo', 540, 965);

    ctx.fillStyle = '#0284C7';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(shortUrl, 540, 1030);

    if (pixKey) {
      ctx.fillStyle = '#ECFDF5';
      ctx.beginPath();
      ctx.roundRect(120, 1095, 840, 130, 20);
      ctx.fill();
      ctx.fillStyle = '#065F46';
      ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Chave Pix para Pagamento:', 540, 1145);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 30px monospace';
      ctx.fillText(pixKey.slice(0, 40), 540, 1195);
    }

    downloadCanvasPng(
      canvas,
      'cartao-qr-' + slugify(state.tenantSlug || 'loja') + '.png',
      'Cartão QR imprimível baixado!'
    );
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
    var known = [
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
      'oficina',
      'obras',
      'imoveis',
      'advocacia',
      'curriculo'
    ];
    for (var i = 0; i < known.length; i += 1) {
      if (slug.indexOf(known[i]) !== -1) return known[i];
    }
    if (slug === 'atelie-fio-e-alma') return 'artesanato';
    return 'geral';
  }

  function applyPreviewModeFromUrl(params) {
    var previewFlag = params.get('preview');
    var nomeParam = (params.get('nome') || '').trim();
    var whatsParam = (params.get('whats') || '').replace(/\D/g, '');
    if (whatsParam && whatsParam.length <= 11 && whatsParam.indexOf('55') !== 0) {
      whatsParam = '55' + whatsParam;
    }

    var isDemoSlug = state.tenantSlug.indexOf('demo-') === 0;
    if (previewFlag !== '1' && !nomeParam && !whatsParam && !isDemoSlug) {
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

    var origemParam = (params.get('origem') || '').trim().toLowerCase();
    if (origemParam === 'calculadora' || previewFlag === '1' || isDemoSlug) {
      try {
        var rawImported = localStorage.getItem('ct4_imported_items');
        if (rawImported) {
          var parsedImported = JSON.parse(rawImported);
          if (Array.isArray(parsedImported) && parsedImported.length > 0) {
            var importedProducts = parsedImported
              .filter(function (it) {
                return it && String(it.nome || '').trim();
              })
              .map(function (it, idx) {
                return {
                  id: 'imported-calc-' + (idx + 1),
                  name: String(it.nome).trim(),
                  category: 'Meus Produtos',
                  price: Math.max(0, Number(it.preco_venda) || 0),
                  leadTime: state.config.defaultLeadTime || 'Sob consulta',
                  description: 'Item importado da Calculadora de Preço de Venda.',
                  image: '',
                  active: true,
                  sortOrder: idx + 1
                };
              });
            if (importedProducts.length > 0 && (origemParam === 'calculadora' || !Array.isArray(state.config.products) || state.config.products.length === 0)) {
              state.config.products = importedProducts;
              state.importedFromCalculator = true;
            }
          }
        }
      } catch (_err) {
        // ignore storage errors
      }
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
      var produtoParam = (params.get('produto') || '').trim().toLowerCase() || 'vitrine-express';
      var slugParam = (params.get('slug') || '').trim().toLowerCase();
      var slugSugerido =
        slugParam ||
        finalNome
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 48) || '';
      var langSuffix = isStoreEn() ? '&lang=en' : '';
      cta.href =
        '/ativar?produto=' +
        encodeURIComponent(produtoParam) +
        '&nome=' +
        encodeURIComponent(finalNome) +
        '&nicho=' +
        encodeURIComponent(seg) +
        '&whats=' +
        encodeURIComponent(finalWhats) +
        '&slug=' +
        encodeURIComponent(slugSugerido) +
        langSuffix;
      var registry = window.CT4_PRODUCTS_REGISTRY;
      var prodInfo = registry && typeof registry.get === 'function' ? registry.get(produtoParam) : null;
      var ptPrice = (prodInfo && prodInfo.priceFormatted) ? prodInfo.priceFormatted : 'R$ 397';
      var priceText = window.Control4I18n && typeof window.Control4I18n.getProductField === 'function'
        ? window.Control4I18n.getProductField(produtoParam, 'priceFormatted', ptPrice)
        : ptPrice;
      cta.textContent = isStoreEn()
        ? '🚀 Love it! Activate Now (' + priceText + ')'
        : '🚀 Gostei! Ativar Agora (' + priceText + ')';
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
      document.documentElement.classList.remove('ct4-hydrating');
      if (window.Control4I18n && typeof window.Control4I18n.onLanguageChange === 'function') {
        window.Control4I18n.onLanguageChange(function () {
          applyPreviewModeFromUrl(params);
          renderStoreHeader();
          renderCategories();
          renderProducts();
          renderCart();
        });
      }

      var loadedShared = applySharedCartFromUrl(params);
      renderCart();

      if (loadedShared) {
        openCart();
        showToast('Carrinho compartilhado carregado!');
      } else if (state.importedFromCalculator) {
        showToast('🧮 Seus produtos da calculadora foram importados para a prévia!');
      } else if (params.get('autoadd') === '1' && Array.isArray(state.config.products) && state.config.products.length > 0) {
        var firstActive = state.config.products.find(function (p) {
          return p && p.active !== false;
        }) || state.config.products[0];
        if (firstActive) {
          addToCart(firstActive.id);
          openCart();
          showToast('Modo Simulação: 1º item adicionado! Teste o envio no WhatsApp.');
        }
      }

      if (params.get('pedido')) {
        initOrderTracking(params.get('pedido'));
      }

      var magicPin = (params.get('pin') || '').trim();
      var magicSlug = (params.get('slug') || '').trim().toLowerCase();
      var slugMatches = !magicSlug || magicSlug === String(state.tenantSlug || '').toLowerCase();

      if (magicPin && slugMatches) {
        try {
          var cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('pin');
          window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
        } catch (_err) {
          // ignore history errors
        }

        if (state.cloudActive) {
          sha256Hex(magicPin)
            .then(function (hash) {
              return fetch('/api/store-settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ slug: state.tenantSlug, pinHash: hash, verifyOnly: true })
              }).then(function (res) {
                if (!res.ok) throw new Error('PIN inválido');
                return hash;
              });
            })
            .then(function (validHash) {
              sessionStorage.setItem(PIN_SESSION_KEY, validHash);
              openAdmin();
              showToast('🔓 Acesso liberado via Magic Link!');
            })
            .catch(function () {
              openAdmin();
            });
        } else {
          openAdmin();
        }
      } else if (params.get('admin') === '1') {
        openAdmin();
      }
    }).catch(function () {
      document.documentElement.classList.remove('ct4-hydrating');
    });
  }

  /* =========================================================================
     CT4 BLOCO 3 — Zero Suporte Admin, Tracking de Pedido & Captura de Prévia
     ========================================================================= */

  var ORDERS_LOCAL_KEY = storeKey + ':orders';
  var TOUR_DONE_KEY = 'ct4_admin_tour_done:' + TENANT_SLUG;

  function loadLocalOrders() {
    try {
      var raw = JSON.parse(localStorage.getItem(ORDERS_LOCAL_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_err) {
      return [];
    }
  }

  function saveLocalOrder(order) {
    var list = loadLocalOrders().filter(function (o) {
      return o.orderCode !== order.orderCode;
    });
    list.unshift(order);
    try {
      localStorage.setItem(ORDERS_LOCAL_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (_err) {
      // ignore storage errors
    }
  }

  function recordCustomerOrder(orderCode) {
    var summary = getCartSummary();
    var deliveryFee = Math.max(0, Number(state.config.deliveryFee) || 0);
    var deliveryPref = els.customerDeliveryPref ? els.customerDeliveryPref.value : 'Entrega';
    var appliedFee = deliveryPref === 'Retirada no local' ? 0 : deliveryFee;
    var total = summary.totalValue + appliedFee;

    var itemsPayload = state.cart
      .map(function (entry) {
        var prod = findProductById(entry.id);
        if (!prod) return null;
        return {
          name: prod.name,
          qty: Math.max(1, Number(entry.qty) || 1),
          price: Number(prod.price) || 0
        };
      })
      .filter(Boolean);

    var orderObj = {
      slug: state.tenantSlug,
      orderCode: orderCode,
      status: 'recebido',
      customerName: els.customerName ? els.customerName.value.trim() : '',
      customerPhone: els.customerPhone ? els.customerPhone.value.trim() : '',
      customerLocation: els.customerLocation ? els.customerLocation.value.trim() : '',
      paymentPref: els.customerPaymentPref ? els.customerPaymentPref.value : 'Pix',
      deliveryPref: deliveryPref,
      deliveryFee: appliedFee,
      total: total,
      items: itemsPayload,
      createdAt: new Date().toISOString()
    };

    saveLocalOrder(orderObj);

    if (location.protocol !== 'file:') {
      fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderObj)
      }).catch(function () {
        // non-blocking
      });
    }
  }

  function statusLabel(status) {
    if (status === 'em_preparo') return '👩‍🍳 Em Preparo';
    if (status === 'saiu_para_entrega') return '🛵 Saiu para Entrega';
    return '📥 Recebido';
  }

  function renderOrderTrackingBanner(orderCode, order) {
    var banner = document.getElementById('order-tracking-banner');
    var codeEl = document.getElementById('tracking-order-code');
    var metaEl = document.getElementById('tracking-order-meta');
    if (!banner || !codeEl) return;

    banner.hidden = false;
    codeEl.textContent = '#' + orderCode;

    var currentStatus = (order && order.status) || 'recebido';
    var stepOrder = ['recebido', 'em_preparo', 'saiu_para_entrega'];
    var activeIdx = Math.max(0, stepOrder.indexOf(currentStatus));

    banner.querySelectorAll('.tracking-step').forEach(function (stepEl) {
      var stepName = stepEl.getAttribute('data-step');
      var idx = stepOrder.indexOf(stepName);
      stepEl.classList.toggle('is-done', idx < activeIdx);
      stepEl.classList.toggle('is-active', idx === activeIdx);
    });

    if (metaEl) {
      if (order) {
        metaEl.textContent =
          'Status atual: ' +
          statusLabel(currentStatus) +
          (order.customerName ? ' • Cliente: ' + order.customerName : '') +
          (order.total ? ' • Total: ' + formatBRL(order.total) : '');
      } else {
        metaEl.textContent = 'Status atual: 📥 Recebido — aguardando confirmação da loja.';
      }
    }
  }

  function fetchOrderTracking(orderCode) {
    var cleanCode = String(orderCode || '').trim().toUpperCase();
    var localMatch = loadLocalOrders().find(function (o) {
      return o.orderCode === cleanCode;
    });

    if (location.protocol === 'file:') {
      renderOrderTrackingBanner(cleanCode, localMatch || null);
      return;
    }

    fetch(
      '/api/orders?slug=' +
        encodeURIComponent(state.tenantSlug) +
        '&pedido=' +
        encodeURIComponent(cleanCode),
      { cache: 'no-store' }
    )
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        var remoteOrder =
          data && Array.isArray(data.orders) && data.orders.length > 0 ? data.orders[0] : null;
        renderOrderTrackingBanner(cleanCode, remoteOrder || localMatch || null);
      })
      .catch(function () {
        renderOrderTrackingBanner(cleanCode, localMatch || null);
      });
  }

  function initOrderTracking(orderCode) {
    var cleanCode = String(orderCode || '').trim().toUpperCase();
    if (!cleanCode) return;
    fetchOrderTracking(cleanCode);
    var refreshBtn = document.getElementById('tracking-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        fetchOrderTracking(cleanCode);
        showToast('Status atualizado!');
      });
    }
    setInterval(function () {
      fetchOrderTracking(cleanCode);
    }, 30000);
  }

  function populateSettingsForm() {
    var cfg = state.config || {};
    var brandInput = document.getElementById('cfg-brand-name');
    var whatsInput = document.getElementById('cfg-whatsapp');
    var feeInput = document.getElementById('cfg-delivery-fee');
    var minInput = document.getElementById('cfg-min-order');
    var statusSelect = document.getElementById('cfg-store-status');
    var noticeInput = document.getElementById('cfg-paused-notice');
    var domainInput = document.getElementById('cfg-custom-domain');
    var couponCodeInput = document.getElementById('cfg-coupon-code');
    var couponDiscountInput = document.getElementById('cfg-coupon-discount');

    if (brandInput) brandInput.value = cfg.brandName || '';
    if (whatsInput) whatsInput.value = cfg.whatsapp || '';
    if (feeInput) feeInput.value = cfg.deliveryFee ? String(cfg.deliveryFee) : '';
    if (minInput) minInput.value = cfg.minOrder ? String(cfg.minOrder) : '';
    if (statusSelect) statusSelect.value = cfg.storeStatus === 'paused' ? 'paused' : 'open';
    if (noticeInput) noticeInput.value = cfg.pausedNotice || '';
    if (domainInput) domainInput.value = cfg.customDomain || '';
    if (couponCodeInput) couponCodeInput.value = cfg.couponCode || '';
    if (couponDiscountInput) couponDiscountInput.value = cfg.couponDiscount ? String(cfg.couponDiscount) : '';
  }

  function renderAdminOrders(orders) {
    var listEl = document.getElementById('admin-orders-list');
    var badgeEl = document.getElementById('admin-orders-badge');
    if (!listEl) return;

    var pendingCount = orders.filter(function (o) {
      return o.status !== 'saiu_para_entrega';
    }).length;
    if (badgeEl) {
      badgeEl.hidden = pendingCount === 0;
      badgeEl.textContent = String(pendingCount);
    }

    if (!Array.isArray(orders) || orders.length === 0) {
      listEl.innerHTML =
        '<div class="empty-state"><p>Nenhum pedido registrado ainda. Quando um cliente finalizar no WhatsApp, o pedido aparecerá aqui.</p></div>';
      return;
    }

    listEl.innerHTML = orders
      .map(function (order) {
        var itemsSummary = Array.isArray(order.items)
          ? order.items
              .map(function (it) {
                return (it.qty || 1) + 'x ' + (it.name || 'Item');
              })
              .join(', ')
          : '';
        return (
          '<div class="admin-order-card" data-order-code="' +
          escapeHtml(order.orderCode) +
          '">' +
            '<div class="admin-order-top">' +
              '<strong>#' +
              escapeHtml(order.orderCode) +
              ' • ' +
              escapeHtml(order.customerName || 'Cliente') +
              '</strong>' +
              '<span class="admin-order-status-pill">' +
              statusLabel(order.status) +
              '</span>' +
            '</div>' +
            '<div class="admin-order-items">' +
              (itemsSummary ? escapeHtml(itemsSummary) + '<br/>' : '') +
              '<strong>Total: ' +
              formatBRL(order.total || 0) +
              '</strong>' +
              (order.customerPhone ? ' • WhatsApp: ' + escapeHtml(order.customerPhone) : '') +
            '</div>' +
            '<div class="admin-order-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-order-action="em_preparo" data-order-id="' +
              escapeHtml(order.orderCode) +
              '">👩‍🍳 Aceitar (Em Preparo)</button>' +
              '<button type="button" class="btn btn-whatsapp btn-sm" data-order-action="saiu_para_entrega" data-order-id="' +
              escapeHtml(order.orderCode) +
              '">🛵 Saiu para Entrega + WhatsApp</button>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function loadAdminOrders() {
    var localOrders = loadLocalOrders();
    if (location.protocol === 'file:') {
      renderAdminOrders(localOrders);
      return;
    }

    fetch('/api/orders?slug=' + encodeURIComponent(state.tenantSlug), { cache: 'no-store' })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        var remote = data && Array.isArray(data.orders) ? data.orders : [];
        var seen = {};
        var merged = [];
        remote.concat(localOrders).forEach(function (o) {
          if (o && o.orderCode && !seen[o.orderCode]) {
            seen[o.orderCode] = true;
            merged.push(o);
          }
        });
        state.adminOrders = merged;
        renderAdminOrders(merged);
      })
      .catch(function () {
        state.adminOrders = localOrders;
        renderAdminOrders(localOrders);
      });
  }

  function updateOrderStatus(orderCode, nextStatus) {
    var orders = state.adminOrders || loadLocalOrders();
    var target = orders.find(function (o) {
      return o.orderCode === orderCode;
    });
    if (target) {
      target.status = nextStatus;
      saveLocalOrder(target);
      renderAdminOrders(orders);
    }

    var pinHash = sessionStorage.getItem(PIN_SESSION_KEY) || '';
    if (location.protocol !== 'file:') {
      fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: state.tenantSlug,
          pinHash: pinHash,
          orderCode: orderCode,
          status: nextStatus
        })
      }).catch(function () {
        // non-blocking
      });
    }

    var trackingUrl =
      (location.protocol === 'file:' ? 'https://control4sistemas.com.br' : location.origin) +
      '/loja/' +
      encodeURIComponent(state.tenantSlug) +
      '?pedido=' +
      encodeURIComponent(orderCode);

    var statusMsg =
      nextStatus === 'saiu_para_entrega'
        ? '🛵 Olá! Seu pedido *#' +
          orderCode +
          '* em *' +
          state.config.brandName +
          '* acabou de *sair para entrega*! Acompanhe aqui: ' +
          trackingUrl
        : '👩‍🍳 Olá! Seu pedido *#' +
          orderCode +
          '* em *' +
          state.config.brandName +
          '* foi *aceito e está em preparo*! Acompanhe em tempo real: ' +
          trackingUrl;

    var customerDigits = target && target.customerPhone ? String(target.customerPhone).replace(/\D/g, '') : '';
    if (customerDigits.length >= 10 && customerDigits.length <= 11 && customerDigits.indexOf('55') !== 0) {
      customerDigits = '55' + customerDigits;
    }

    if (customerDigits.length >= 12) {
      window.open(
        'https://wa.me/' + customerDigits + '?text=' + encodeURIComponent(statusMsg),
        '_blank',
        'noopener'
      );
    } else {
      showToast('Status atualizado para ' + statusLabel(nextStatus) + '!');
    }
  }

  function startAdminDriverTour(forceReplay) {
    var tourDone = false;
    try {
      tourDone = localStorage.getItem(TOUR_DONE_KEY) === '1';
    } catch (_err) {
      tourDone = false;
    }
    if (tourDone && !forceReplay) return;

    var driverFactory = window.driver && window.driver.js && window.driver.js.driver;
    if (typeof driverFactory !== 'function') return;

    var steps = [
      {
        element: '#admin-product-form',
        popover: {
          title: '1. Seus 3 itens modelo já estão prontos!',
          description: 'Já deixamos 3 itens modelo do seu nicho prontos — edite o primeiro e compartilhe seu link agora! Você também pode enviar fotos (otimizamos para WebP) e ajustar preços em segundos.',
          side: 'top',
          align: 'start'
        }
      },
      {
        element: '[data-admin-tab="settings"]',
        popover: {
          title: '2. WhatsApp, Pix e Entrega',
          description: 'Configure seu número de pedidos, chave Pix, taxa fixa de entrega e pedido mínimo.',
          side: 'bottom',
          align: 'center'
        }
      },
      {
        element: '#download-story-btn',
        popover: {
          title: '3. Divulgue com 1 clique',
          description: 'Baixe seu Story 1080x1920 com QR Code ou compartilhe seu link exclusivo no WhatsApp.',
          side: 'bottom',
          align: 'start'
        }
      },
      {
        element: '#admin-referral-card',
        popover: {
          title: '4. Indique e Ganhe R$ 80',
          description: 'Envie seu link exclusivo para outros lojistas e ganhe R$ 80 via Pix a cada ativação.',
          side: 'top',
          align: 'start'
        }
      }
    ].filter(function (s) {
      return Boolean(document.querySelector(s.element));
    });

    if (steps.length === 0) return;

    try {
      localStorage.setItem(TOUR_DONE_KEY, '1');
    } catch (_err) {
      // ignore
    }

    var driverObj = driverFactory({
      showProgress: true,
      nextBtnText: 'Próximo →',
      prevBtnText: '← Voltar',
      doneBtnText: 'Concluir',
      steps: steps
    });
    driverObj.drive();
  }

  function updateReferralAndPoweredLinks() {
    var slug = state.tenantSlug || TENANT_SLUG || 'vitrine';
    var referralUrl = 'https://www.control4sistemas.com.br/?ref=' + encodeURIComponent(slug);

    var footerLink = document.getElementById('footer-powered-link');
    if (footerLink) {
      footerLink.setAttribute('href', referralUrl);
    }

    var refInput = document.getElementById('admin-referral-link-input');
    if (refInput) {
      refInput.value = referralUrl;
    }

    var refWaBtn = document.getElementById('share-referral-wa-btn');
    if (refWaBtn) {
      var msg =
        'Olha essa plataforma que uso para meu catálogo no WhatsApp sem pagar comissão por venda! Crie a sua em segundos por aqui: ' +
        referralUrl;
      refWaBtn.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(msg));
    }
  }

  function onAdminUnlocked() {
    updateReferralAndPoweredLinks();
    populateSettingsForm();
    loadAdminOrders();
    setTimeout(function () {
      startAdminDriverTour(false);
    }, 250);
  }

  function bindBloco3Events() {
    // 1. PIN Gate & Esqueci meu PIN
    var pinForm = document.getElementById('admin-pin-form');
    var pinInput = document.getElementById('admin-pin-input');
    var pinError = document.getElementById('admin-pin-error');
    var pinSuccess = document.getElementById('admin-pin-success');
    var forgotPinBtn = document.getElementById('forgot-pin-btn');

    if (pinForm && pinInput) {
      pinForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (pinError) pinError.hidden = true;
        if (pinSuccess) pinSuccess.hidden = true;
        var rawPin = pinInput.value.trim();
        if (!rawPin) return;

        sha256Hex(rawPin).then(function (hash) {
          return fetch('/api/store-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug: state.tenantSlug, pinHash: hash, verifyOnly: true })
          })
            .then(function (res) {
              return res.json().then(function (data) {
                if (!res.ok) throw new Error((data && data.error) || 'PIN inválido.');
                return hash;
              });
            })
            .then(function (validHash) {
              sessionStorage.setItem(PIN_SESSION_KEY, validHash);
              var pinGate = document.getElementById('admin-pin-gate');
              var adminMain = document.getElementById('admin-main-content');
              if (pinGate) pinGate.hidden = true;
              if (adminMain) adminMain.hidden = false;
              pinInput.value = '';
              onAdminUnlocked();
            })
            .catch(function (err) {
              if (pinError) {
                pinError.textContent = err && err.message ? err.message : 'PIN incorreto.';
                pinError.hidden = false;
              }
            });
        });
      });
    }

    if (forgotPinBtn) {
      forgotPinBtn.addEventListener('click', function () {
        if (pinError) pinError.hidden = true;
        if (pinSuccess) pinSuccess.hidden = true;
        forgotPinBtn.disabled = true;
        forgotPinBtn.textContent = 'Enviando PIN...';

        fetch('/api/reset-pin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: state.tenantSlug })
        })
          .then(function (res) {
            return res.json().then(function (data) {
              if (!res.ok) throw new Error((data && data.error) || 'Não foi possível enviar o PIN.');
              return data;
            });
          })
          .then(function (data) {
            if (pinSuccess) {
              pinSuccess.textContent =
                '✅ PIN enviado para ' + (data.maskedEmail || 'seu e-mail cadastrado') + '!';
              pinSuccess.hidden = false;
            }
          })
          .catch(function (err) {
            if (pinError) {
              pinError.textContent = err && err.message ? err.message : 'Erro ao recuperar PIN.';
              pinError.hidden = false;
            }
          })
          .finally(function () {
            forgotPinBtn.disabled = false;
            forgotPinBtn.textContent = 'Esqueci meu PIN';
          });
      });
    }

    // 2. Tabs
    document.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetTab = btn.getAttribute('data-admin-tab');
        document.querySelectorAll('[data-admin-tab]').forEach(function (b) {
          var active = b.getAttribute('data-admin-tab') === targetTab;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        ['products', 'orders', 'settings'].forEach(function (tabName) {
          var panel = document.getElementById('admin-tab-' + tabName);
          if (panel) panel.hidden = tabName !== targetTab;
        });
        if (targetTab === 'orders') loadAdminOrders();
        if (targetTab === 'settings') populateSettingsForm();
      });
    });

    updateReferralAndPoweredLinks();

    // 3. Tour Driver.js, Indique e Ganhe, Novidades, Sugestões & Ajuda Rápida
    var replayTourBtn = document.getElementById('admin-replay-tour-btn');
    if (replayTourBtn) {
      replayTourBtn.addEventListener('click', function () {
        startAdminDriverTour(true);
      });
    }

    var copyRefBtn = document.getElementById('copy-referral-link-btn');
    var refInputEl = document.getElementById('admin-referral-link-input');
    if (copyRefBtn && refInputEl) {
      copyRefBtn.addEventListener('click', function () {
        var val = refInputEl.value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).catch(function () {});
        } else {
          refInputEl.select();
          try {
            document.execCommand('copy');
          } catch (_err) {
            // ignore
          }
        }
        var prev = copyRefBtn.textContent;
        copyRefBtn.textContent = '✓ Copiado!';
        setTimeout(function () {
          copyRefBtn.textContent = prev;
        }, 1800);
      });
    }

    var changelogBtn = document.getElementById('admin-changelog-btn');
    var changelogDrawer = document.getElementById('admin-changelog-drawer');
    var closeChangelogBtn = document.getElementById('close-admin-changelog-btn');
    var changelogList = document.getElementById('admin-changelog-list');
    var changelogLoaded = false;

    function loadChangelog() {
      if (changelogLoaded || !changelogList) return;
      changelogLoaded = true;
      fetch('/changelog.json')
        .then(function (r) {
          return r.json();
        })
        .then(function (items) {
          if (!Array.isArray(items) || items.length === 0) {
            changelogList.innerHTML = '<p class="text-muted">Nenhuma novidade publicada ainda.</p>';
            return;
          }
          changelogList.innerHTML = items
            .map(function (entry) {
              var bullets = Array.isArray(entry.items)
                ? '<ul>' +
                  entry.items
                    .map(function (li) {
                      return '<li>' + escapeHtml(li) + '</li>';
                    })
                    .join('') +
                  '</ul>'
                : '';
              return (
                '<div class="admin-changelog-card">' +
                '<div class="admin-changelog-meta">' +
                '<span><strong>' +
                escapeHtml(entry.version || '') +
                '</strong> • ' +
                escapeHtml(entry.date || '') +
                '</span>' +
                '<span class="admin-changelog-tag">' +
                escapeHtml(entry.tag || 'Novo') +
                '</span>' +
                '</div>' +
                '<strong>' +
                escapeHtml(entry.title || '') +
                '</strong>' +
                bullets +
                '</div>'
              );
            })
            .join('');
        })
        .catch(function () {
          changelogList.innerHTML = '<p class="text-muted">Não foi possível carregar as novidades agora.</p>';
        });
    }

    if (changelogBtn && changelogDrawer) {
      changelogBtn.addEventListener('click', function () {
        var willOpen = changelogDrawer.hidden;
        changelogDrawer.hidden = !willOpen;
        if (willOpen) loadChangelog();
      });
    }
    if (closeChangelogBtn && changelogDrawer) {
      closeChangelogBtn.addEventListener('click', function () {
        changelogDrawer.hidden = true;
      });
    }

    var feedbackBtn = document.getElementById('admin-feedback-btn');
    var feedbackDrawer = document.getElementById('admin-feedback-drawer');
    var closeFeedbackBtn = document.getElementById('close-admin-feedback-btn');
    var feedbackForm = document.getElementById('admin-feedback-form');
    var feedbackTitle = document.getElementById('admin-feedback-title');
    var feedbackDesc = document.getElementById('admin-feedback-desc');
    var feedbackStatus = document.getElementById('admin-feedback-status');
    var feedbackList = document.getElementById('admin-feedback-list');

    function renderFeatureIdeas(items) {
      if (!feedbackList) return;
      if (!Array.isArray(items) || items.length === 0) {
        feedbackList.innerHTML = '';
        return;
      }
      feedbackList.innerHTML = items
        .slice(0, 6)
        .map(function (idea) {
          return (
            '<div class="admin-idea-row">' +
            '<span>' +
            escapeHtml(idea.title || '') +
            '</span>' +
            '<button type="button" class="admin-idea-vote-btn" data-vote-id="' +
            escapeHtml(String(idea.id || '')) +
            '">▲ ' +
            Number(idea.votes || 0) +
            '</button>' +
            '</div>'
          );
        })
        .join('');
    }

    function loadFeatureIdeas() {
      fetch('/api/feature-request')
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          if (data && Array.isArray(data.items)) {
            renderFeatureIdeas(data.items);
          }
        })
        .catch(function () {
          // silent
        });
    }

    if (feedbackBtn && feedbackDrawer) {
      feedbackBtn.addEventListener('click', function () {
        var willOpen = feedbackDrawer.hidden;
        feedbackDrawer.hidden = !willOpen;
        if (willOpen) loadFeatureIdeas();
      });
    }
    if (closeFeedbackBtn && feedbackDrawer) {
      closeFeedbackBtn.addEventListener('click', function () {
        feedbackDrawer.hidden = true;
      });
    }
    if (feedbackList) {
      feedbackList.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('[data-vote-id]') : null;
        if (!btn) return;
        var id = btn.getAttribute('data-vote-id');
        btn.disabled = true;
        fetch('/api/feature-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'vote', id: id })
        })
          .then(function (r) {
            return r.json();
          })
          .then(function (data) {
            if (data && data.item && typeof data.item.votes !== 'undefined') {
              btn.textContent = '▲ ' + Number(data.item.votes);
            } else {
              var cur = parseInt(btn.textContent.replace(/\D/g, ''), 10) || 0;
              btn.textContent = '▲ ' + (cur + 1);
            }
          })
          .catch(function () {
            btn.disabled = false;
          });
      });
    }
    if (feedbackForm && feedbackTitle) {
      feedbackForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var title = feedbackTitle.value.trim();
        var description = feedbackDesc ? feedbackDesc.value.trim() : '';
        if (title.length < 3) return;
        if (feedbackStatus) {
          feedbackStatus.hidden = false;
          feedbackStatus.textContent = 'Enviando sugestão...';
        }
        fetch('/api/feature-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            store_slug: state.tenantSlug || TENANT_SLUG,
            title: title,
            description: description
          })
        })
          .then(function (r) {
            return r.json();
          })
          .then(function () {
            feedbackTitle.value = '';
            if (feedbackDesc) feedbackDesc.value = '';
            if (feedbackStatus) {
              feedbackStatus.textContent = '✅ Sugestão registrada! Obrigado por ajudar a evoluir a Control 4.';
            }
            loadFeatureIdeas();
          })
          .catch(function () {
            if (feedbackStatus) {
              feedbackStatus.textContent = 'Não foi possível enviar agora. Tente novamente em instantes.';
            }
          });
      });
    }

    var helpFab = document.getElementById('admin-help-fab');
    var helpDrawer = document.getElementById('admin-help-drawer');
    var closeHelpBtn = document.getElementById('close-admin-help-btn');
    if (helpFab && helpDrawer) {
      helpFab.addEventListener('click', function () {
        var willOpen = helpDrawer.hidden;
        helpDrawer.hidden = !willOpen;
        helpFab.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    }
    if (closeHelpBtn && helpDrawer && helpFab) {
      closeHelpBtn.addEventListener('click', function () {
        helpDrawer.hidden = true;
        helpFab.setAttribute('aria-expanded', 'false');
      });
    }

    // 4. Configurações da Loja + Domínio Próprio
    var settingsForm = document.getElementById('admin-settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var brandName = (document.getElementById('cfg-brand-name').value || '').trim();
        var whatsapp = (document.getElementById('cfg-whatsapp').value || '').replace(/\D/g, '');
        if (whatsapp.length >= 10 && whatsapp.length <= 11 && whatsapp.indexOf('55') !== 0) {
          whatsapp = '55' + whatsapp;
        }
        var deliveryFee = Math.max(0, Number(document.getElementById('cfg-delivery-fee').value) || 0);
        var minOrder = Math.max(0, Number(document.getElementById('cfg-min-order').value) || 0);
        var storeStatus = document.getElementById('cfg-store-status').value === 'paused' ? 'paused' : 'open';
        var pausedNotice = (document.getElementById('cfg-paused-notice').value || '').trim();
        var couponCode = ((document.getElementById('cfg-coupon-code') && document.getElementById('cfg-coupon-code').value) || '')
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, '')
          .slice(0, 24);
        var couponDiscount = Math.min(90, Math.max(0, Number(document.getElementById('cfg-coupon-discount') && document.getElementById('cfg-coupon-discount').value) || 0));

        var newSettings = {
          brandName: brandName || state.config.brandName,
          whatsapp: whatsapp || state.config.whatsapp,
          deliveryFee: deliveryFee,
          minOrder: minOrder,
          storeStatus: storeStatus,
          pausedNotice: pausedNotice,
          couponCode: couponCode,
          couponDiscount: couponDiscount
        };

        var applyLocally = function () {
          state.config.brandName = newSettings.brandName;
          state.config.whatsapp = newSettings.whatsapp;
          state.config.deliveryFee = newSettings.deliveryFee;
          state.config.minOrder = newSettings.minOrder;
          state.config.storeStatus = newSettings.storeStatus;
          state.config.pausedNotice = newSettings.pausedNotice;
          state.config.couponCode = newSettings.couponCode;
          state.config.couponDiscount = newSettings.couponDiscount;
          saveConfig();
          renderStoreHeader();
          renderCart();
          showToast('Configurações da loja salvas!');
        };

        if (!state.cloudActive || location.protocol === 'file:') {
          applyLocally();
          return;
        }

        getOrPromptAdminPinHash()
          .then(function (pinHash) {
            return fetch('/api/store-settings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ slug: state.tenantSlug, pinHash: pinHash, settings: newSettings })
            }).then(function (res) {
              return res.json().then(function (data) {
                if (!res.ok) throw new Error((data && data.error) || 'Erro ao salvar.');
                return data;
              });
            });
          })
          .then(function () {
            applyLocally();
          })
          .catch(function (err) {
            showToast(err && err.message ? err.message : 'Erro ao salvar configurações.');
          });
      });
    }

    var domainBtn = document.getElementById('request-domain-btn');
    if (domainBtn) {
      domainBtn.addEventListener('click', function () {
        var domainInput = document.getElementById('cfg-custom-domain');
        var feedback = document.getElementById('domain-request-feedback');
        var domain = domainInput ? domainInput.value.trim().toLowerCase() : '';
        if (!domain || domain.indexOf('.') === -1) {
          if (feedback) {
            feedback.textContent = 'Informe um domínio válido (ex.: www.sualoja.com.br).';
            feedback.hidden = false;
          }
          return;
        }

        var finishDomainRequest = function () {
          state.config.customDomain = domain;
          if (feedback) {
            feedback.innerHTML =
              '✅ Solicitação registrada para <strong>' +
              escapeHtml(domain) +
              '</strong>! Aponte o CNAME <code>cname.vercel-dns.com</code> no Registro.br e a propagação ocorre automaticamente.';
            feedback.hidden = false;
          }
          showToast('Domínio registrado!');
        };

        if (!state.cloudActive || location.protocol === 'file:') {
          finishDomainRequest();
          return;
        }

        getOrPromptAdminPinHash()
          .then(function (pinHash) {
            return fetch('/api/store-settings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                slug: state.tenantSlug,
                pinHash: pinHash,
                settings: { customDomain: domain }
              })
            });
          })
          .then(finishDomainRequest)
          .catch(function () {
            finishDomainRequest();
          });
      });
    }

    // 5. Pedidos no Admin
    var refreshOrdersBtn = document.getElementById('refresh-orders-btn');
    if (refreshOrdersBtn) {
      refreshOrdersBtn.addEventListener('click', function () {
        loadAdminOrders();
        showToast('Pedidos atualizados!');
      });
    }

    var ordersListEl = document.getElementById('admin-orders-list');
    if (ordersListEl) {
      ordersListEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-order-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-order-action');
        var orderId = btn.getAttribute('data-order-id');
        if (action && orderId) {
          updateOrderStatus(orderId, action);
        }
      });
    }

    // 6. Captura Silenciosa de Lead na Barra do /testar e /loja/demo-*
    var previewWaBtn = document.getElementById('preview-whatsapp-btn');
    var previewBackdrop = document.getElementById('preview-lead-backdrop');
    var previewModal = document.getElementById('preview-lead-modal');
    var closePreviewBtn = document.getElementById('close-preview-lead-btn');
    var previewForm = document.getElementById('preview-lead-form');
    var previewWhatsInput = document.getElementById('preview-lead-whats');
    var previewError = document.getElementById('preview-lead-error');

    function closePreviewLeadModal() {
      if (previewBackdrop) previewBackdrop.hidden = true;
      if (previewModal) previewModal.hidden = true;
    }

    if (previewWaBtn && previewModal && previewBackdrop) {
      previewWaBtn.addEventListener('click', function () {
        if (previewError) previewError.hidden = true;
        if (previewWhatsInput && !previewWhatsInput.value) {
          var urlWhats = new URLSearchParams(location.search).get('whats') || '';
          if (urlWhats) previewWhatsInput.value = urlWhats;
        }
        previewBackdrop.hidden = false;
        previewModal.hidden = false;
        if (previewWhatsInput) previewWhatsInput.focus();
      });
    }
    if (closePreviewBtn) closePreviewBtn.addEventListener('click', closePreviewLeadModal);
    if (previewBackdrop) previewBackdrop.addEventListener('click', closePreviewLeadModal);

    if (previewForm && previewWhatsInput) {
      previewForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (previewError) previewError.hidden = true;
        var digits = previewWhatsInput.value.replace(/\D/g, '');
        if (digits.length >= 10 && digits.length <= 11 && digits.indexOf('55') !== 0) {
          digits = '55' + digits;
        }
        if (digits.length < 12) {
          if (previewError) {
            previewError.textContent = 'Informe um WhatsApp válido com DDD.';
            previewError.hidden = false;
          }
          return;
        }

        var seg = resolvePreviewSegment(state.tenantSlug);
        var brandName = (state.config && state.config.brandName) || 'Minha Loja';
        var slugSugerido =
          brandName
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || state.tenantSlug;

        var previewUrl = location.href;
        var waText =
          'Olá! Salvei a prévia da minha loja *' +
          brandName +
          '* na Vitrine Express:\n' +
          previewUrl +
          '\n\nQuero testar ou ativar minha loja oficial!';

        if (location.protocol !== 'file:') {
          fetch('/api/save-preview-lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              slug: slugSugerido,
              brandName: brandName,
              niche: seg,
              whatsapp: digits
            })
          }).catch(function () {
            // non-blocking
          });
        }

        if (typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', {
            event_category: 'preview_whatsapp',
            event_label: slugSugerido
          });
        }

        closePreviewLeadModal();
        window.open('https://wa.me/' + digits + '?text=' + encodeURIComponent(waText), '_blank', 'noopener');
      });
    }
  }

  function bindBloco6Events() {
    var openSealBtn = document.getElementById('open-verified-seal-btn');
    var closeSealBtn = document.getElementById('close-verified-seal-btn');
    var sealModal = document.getElementById('verified-seal-modal');
    var sealCta = document.getElementById('verified-seal-cta');
    if (sealCta) {
      sealCta.href = 'https://www.control4sistemas.com.br/testar?ref=' + encodeURIComponent(state.tenantSlug || '');
    }
    if (openSealBtn && sealModal) {
      openSealBtn.addEventListener('click', function () {
        sealModal.hidden = false;
      });
    }
    if (closeSealBtn && sealModal) {
      closeSealBtn.addEventListener('click', function () {
        sealModal.hidden = true;
      });
    }

    var couponInput = document.getElementById('cart-coupon-input');
    var couponBtn = document.getElementById('cart-apply-coupon-btn');
    var couponFeedback = document.getElementById('cart-coupon-feedback');
    if (couponBtn && couponInput) {
      couponBtn.addEventListener('click', function () {
        var code = (couponInput.value || '').trim().toUpperCase();
        var configured = String((state.config && state.config.couponCode) || '').trim().toUpperCase();
        var pct = Math.min(90, Math.max(0, Number(state.config && state.config.couponDiscount) || 0));
        if (!code) {
          state.appliedCoupon = '';
          if (couponFeedback) couponFeedback.hidden = true;
          renderCart();
          return;
        }
        if (configured && code === configured && pct > 0) {
          state.appliedCoupon = code;
          if (couponFeedback) {
            couponFeedback.textContent = '✓ Cupom ' + code + ' aplicado (-' + pct + '%)!';
            couponFeedback.style.color = '#059669';
            couponFeedback.hidden = false;
          }
        } else {
          state.appliedCoupon = '';
          if (couponFeedback) {
            couponFeedback.textContent = 'Cupom inválido ou expirado.';
            couponFeedback.style.color = '#e11d48';
            couponFeedback.hidden = false;
          }
        }
        renderCart();
      });
    }

    var squareBtn = document.getElementById('download-status-square-btn');
    var qrCardBtn = document.getElementById('download-qr-card-btn');
    if (squareBtn) {
      squareBtn.addEventListener('click', function () {
        generateAndDownloadSquareStatusCanvas();
        markRoiStep('step2');
      });
    }
    if (qrCardBtn) {
      qrCardBtn.addEventListener('click', function () {
        generateAndDownloadQrCardCanvas();
        markRoiStep('step2');
      });
    }
    if (els.downloadStoryBtn) {
      els.downloadStoryBtn.addEventListener('click', function () {
        markRoiStep('step2');
      });
    }

    var roiStorageKey = 'ct4_roi_checklist:' + (state.tenantSlug || 'default');
    var roiState = { step1: false, step2: false, step3: false };
    try {
      var savedRoi = JSON.parse(localStorage.getItem(roiStorageKey) || '{}');
      if (savedRoi && typeof savedRoi === 'object') {
        roiState.step1 = Boolean(savedRoi.step1);
        roiState.step2 = Boolean(savedRoi.step2);
        roiState.step3 = Boolean(savedRoi.step3);
      }
    } catch (_err) {}

    var chk1 = document.getElementById('roi-chk-1');
    var chk2 = document.getElementById('roi-chk-2');
    var chk3 = document.getElementById('roi-chk-3');
    var barEl = document.getElementById('roi-checklist-bar');
    var pctEl = document.getElementById('roi-checklist-pct');

    function renderRoiChecklist() {
      try {
        localStorage.setItem(roiStorageKey, JSON.stringify(roiState));
      } catch (_err) {}
      if (chk1) chk1.checked = roiState.step1;
      if (chk2) chk2.checked = roiState.step2;
      if (chk3) chk3.checked = roiState.step3;
      var done = (roiState.step1 ? 1 : 0) + (roiState.step2 ? 1 : 0) + (roiState.step3 ? 1 : 0);
      var pct = [0, 33, 66, 100][done];
      if (barEl) barEl.style.width = pct + '%';
      if (pctEl) pctEl.textContent = pct === 100 ? '100% Meta R$ 397! 🎉' : pct + '% (' + done + '/3)';
    }

    function markRoiStep(key) {
      roiState[key] = true;
      renderRoiChecklist();
    }

    if (chk1) chk1.addEventListener('change', function () { roiState.step1 = chk1.checked; renderRoiChecklist(); });
    if (chk2) chk2.addEventListener('change', function () { roiState.step2 = chk2.checked; renderRoiChecklist(); });
    if (chk3) chk3.addEventListener('change', function () { roiState.step3 = chk3.checked; renderRoiChecklist(); });
    if (els.adminForm) {
      els.adminForm.addEventListener('submit', function () { markRoiStep('step1'); });
    }
    if (loadLocalOrders().length > 0) {
      roiState.step3 = true;
    }
    renderRoiChecklist();
  }

  function bindBloco7Events() {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }

    var ocrBtn = document.getElementById('ocr-catalog-btn');
    var ocrInput = document.getElementById('ocr-catalog-input');
    var ocrStatus = document.getElementById('ocr-catalog-status');

    if (ocrBtn && ocrInput) {
      ocrBtn.addEventListener('click', function () {
        ocrInput.click();
      });
      ocrInput.addEventListener('change', function () {
        var file = ocrInput.files && ocrInput.files[0];
        if (!file) return;
        if (ocrStatus) {
          ocrStatus.hidden = false;
          ocrStatus.textContent = '⏳ Lendo cardápio/lista da imagem...';
        }
        var reader = new FileReader();
        reader.onload = function () {
          fetch('/api/ocr-catalog', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: reader.result, mimeType: file.type || 'image/jpeg' })
          })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              if (data && data.ok && data.rawText) {
                if (els.bulkImportTextarea) {
                  els.bulkImportTextarea.value = data.rawText;
                  updateBulkImportPreview();
                }
                if (ocrStatus) {
                  ocrStatus.textContent = '✅ ' + (data.items ? data.items.length : 0) + ' itens extraídos! Revise abaixo e clique em Importar.';
                }
              } else {
                if (ocrStatus) {
                  ocrStatus.textContent = (data && data.message) || 'Não foi possível ler a imagem. Cole os itens manualmente abaixo.';
                }
              }
            })
            .catch(function () {
              if (ocrStatus) {
                ocrStatus.textContent = 'OCR indisponível no momento. Cole os itens manualmente no formato "Nome - Preço".';
              }
            });
        };
        reader.readAsDataURL(file);
        ocrInput.value = '';
      });
    }

    var exportCsvBtn = document.getElementById('export-backup-csv-btn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', function () {
        var products = (state.config && Array.isArray(state.config.products)) ? state.config.products : [];
        var rows = [['Nome', 'Categoria', 'Preco', 'Prazo', 'Descricao']];
        products.forEach(function (p) {
          rows.push([
            String(p.name || '').replace(/"/g, '""'),
            String(p.category || '').replace(/"/g, '""'),
            String(p.price != null ? p.price : ''),
            String(p.lead_time || '').replace(/"/g, '""'),
            String(p.description || '').replace(/"/g, '""')
          ]);
        });
        var csvContent = '\uFEFF' + rows.map(function (r) {
          return r.map(function (c) { return '"' + c + '"'; }).join(';');
        }).join('\n');
        var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'backup-catalogo-' + (state.tenantSlug || 'vitrine') + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Backup CSV baixado!');
      });
    }

    var openEmbedBtn = document.getElementById('open-embed-modal-btn');
    var embedModal = document.getElementById('embed-modal');
    var embedBackdrop = document.getElementById('embed-modal-backdrop');
    var closeEmbedBtn = document.getElementById('close-embed-modal-btn');
    var embedDirectInput = document.getElementById('embed-direct-link');
    var embedIframeArea = document.getElementById('embed-iframe-code');
    var copyDirectBtn = document.getElementById('copy-embed-direct-btn');
    var copyIframeBtn = document.getElementById('copy-embed-iframe-btn');

    function closeEmbedModal() {
      if (embedModal) embedModal.hidden = true;
      if (embedBackdrop) embedBackdrop.hidden = true;
    }

    if (openEmbedBtn && embedModal) {
      openEmbedBtn.addEventListener('click', function () {
        var storeUrl = 'https://control4sistemas.com.br/loja/' + encodeURIComponent(state.tenantSlug || 'sua-loja');
        if (embedDirectInput) embedDirectInput.value = storeUrl;
        if (embedIframeArea) {
          embedIframeArea.value = '<iframe src="' + storeUrl + '" width="100%" height="680" style="border:0;border-radius:16px;" loading="lazy" title="' + ((state.config && state.config.brand && state.config.brand.name) || 'Catálogo Digital') + '"></iframe>';
        }
        if (embedBackdrop) embedBackdrop.hidden = false;
        embedModal.hidden = false;
      });
    }
    if (closeEmbedBtn) closeEmbedBtn.addEventListener('click', closeEmbedModal);
    if (embedBackdrop) embedBackdrop.addEventListener('click', closeEmbedModal);
    if (copyDirectBtn && embedDirectInput) {
      copyDirectBtn.addEventListener('click', function () {
        navigator.clipboard.writeText(embedDirectInput.value).then(function () { showToast('Link direto copiado!'); });
      });
    }
    if (copyIframeBtn && embedIframeArea) {
      copyIframeBtn.addEventListener('click', function () {
        navigator.clipboard.writeText(embedIframeArea.value).then(function () { showToast('Código <iframe> copiado!'); });
      });
    }
  }

  bindBloco6Events();
  bindBloco3Events();
  bindBloco7Events();
  init();
  document.addEventListener('DOMContentLoaded', function () {
    if (window.Control4I18n && typeof window.Control4I18n.onLanguageChange === 'function') {
      window.Control4I18n.onLanguageChange(function () {
        renderStoreHeader();
        renderCategories();
        renderProducts();
      });
    }
  });
})();
