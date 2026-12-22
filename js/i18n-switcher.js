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
  var currentLang = getInitialLang();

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
      tagline: 'Digital catalog with WhatsApp orders, automatic Pix, admin panel, and profile setup in 24h.',
      ctaLabel: 'Activate Vitrine Express',
      deliverables: [
        'Store published at control4sistemas.com.br/loja/your-brand + profile setup',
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
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Automatic calculation of subtotal, discount, and 50% Pix deposit',
        'Clean Print / PDF layout ready to send to your client',
        'Formatted message to close the order on WhatsApp in 1 click',
        'Cloud sync (Client Mode) + lifetime Founder Access'
      ]
    },
    'calc-pro': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Smart pricing calculator: cost, markup, margin, card fees, and instant selling price.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Exact pricing via reverse markup (never lose margin to fees)',
        'Simulation of marketplace commission, tax, and packaging/shipping',
        'Net profit in BRL (R$) and real margin (%) per unit sold',
        'Saved comparison to check your price table anytime'
      ]
    },
    'crm-express': {
      name: 'Simple CRM for Service Providers',
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Track leads, sent quotes, pending follow-ups, and closed deals on WhatsApp without a complex CRM.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Simple funnel: New Lead → Quote Sent → Negotiating → Closed',
        'Automatic pipeline forecast: negotiating vs. closed value',
        '1-click ready WhatsApp follow-up message',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'pagina-vendas-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'High-converting sales page builder with instant WhatsApp or checkout CTA.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Complete structure: Promise, Benefits, Offer, Guarantee, and CTA',
        'Direct link to checkout or closing on WhatsApp',
        'Ready export to publish or share on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'captura-leads-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Lead capture page with instant qualification and direct WhatsApp handoff.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Lean high-converting form (Name + WhatsApp + Interest)',
        'Lead magnet or direct call to WhatsApp support',
        'Captured leads list with CSV/JSON export',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'proposta-express': {
      badge: 'Labs • Founder Access',
      billing: 'Founder Access • One-time payment',
      tagline: 'Clean commercial proposals ready to print as PDF or send via WhatsApp in seconds.',
      ctaLabel: 'Get Founder Access',
      deliverables: [
        'Structured proposal with scope, timeline, and payment terms',
        'A4 layout ready to print or save as PDF',
        'Executive summary ready to send to the decision-maker on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'cardapio-qr': {
      deliverables: [
        'Quick registration of dishes, drinks, and combos with promo pricing',
        'Clean view to print table tents or daily menus',
        'Automatic average ticket and combo savings calculation',
        'Send the formatted daily menu on WhatsApp in 1 click'
      ]
    },
    'agenda-express': {
      deliverables: [
        'Track date, time, client, and appointment status',
        'Automatic forecast of confirmed vs. pending revenue',
        'Reminder and confirmation ready for WhatsApp in 1 click',
        'Print the daily schedule for reception or staff'
      ]
    },
    'encomendas-express': {
      deliverables: [
        'Automatic remaining balance calculation (Total minus Deposit)',
        'Stage tracking: Received → In Production → Ready → Delivered',
        'Delivery notice ready to send to the customer on WhatsApp',
        'Financial summary of payments received and balance due'
      ]
    },
    'consignado-express': {
      deliverables: [
        'Instant calculation of sold, returned items, and commission (%)',
        'Exact net amount due from reseller without spreadsheet errors',
        'Settlement statement ready to send on WhatsApp in 1 click',
        'Printable consignment bag settlement receipt'
      ]
    },
    'contratos-express': {
      deliverables: [
        'Ready templates: Receipt, Service Contract, and Warranty Term',
        'Clean A4 layout to print or save as PDF in the browser',
        'Formal summary ready to send to the client on WhatsApp',
        'Organized history of all issued receipts and terms'
      ]
    },
    'kit-balcao': {
      deliverables: [
        'Fast cash register closing (Cash + Pix/Card - Outflows)',
        'Log cash drops, counter expenses, and shift notes',
        '1-click closing report to send to the owner on WhatsApp',
        'Shift receipt ready to print'
      ]
    },
    'cofre-whatsapp': {
      deliverables: [
        'Library organized by stage: First Contact, Follow-up, Pix, and Post-sale',
        'Direct send to WhatsApp or quick copy to speed up replies',
        'Standardize team communication without losing a human tone',
        'Cloud sync to access from any phone or computer'
      ]
    },
    'imob-express': {
      deliverables: [
        'Complete property sheet (bedrooms, area, neighborhood, price, HOA)',
        'Send ready property sheet to the client on WhatsApp in 1 click',
        'Quick down payment and estimated installment simulation',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'auto-vitrine': {
      deliverables: [
        'Fast vehicle entry with make, model, year, mileage, and price',
        'Inventory comparison and status (Available / Reserved / Sold)',
        'Vehicle sheet ready to send to the buyer on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'marmita-express': {
      deliverables: [
        'Daily menu and weekly combos with S / M / L pricing',
        'Automatic order summary for kitchen and delivery',
        'Direct send on WhatsApp with Pix key',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'mensalidade-express': {
      deliverables: [
        'Active students list, due date, and status (Paid / Due Soon / Overdue)',
        'Friendly payment reminder with Pix key ready for WhatsApp',
        'Monthly summary of expected vs. received revenue',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'os-express': {
      deliverables: [
        'Open work orders with client, device, issue, and estimated cost',
        'Real-time status (Inspecting / Approved / Ready)',
        'Clean print for counter and WhatsApp delivery',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'obra-express': {
      deliverables: [
        'Track by stage/room with planned vs. actual budget',
        'Log materials, labor, and remaining balance',
        'Report ready to send to the client on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'estetica-agenda': {
      deliverables: [
        'Track completed vs. remaining sessions per patient',
        'Follow-up reminder and appointment confirmation in 1 click',
        'Financial summary of packages and procedures',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'locacao-express': {
      deliverables: [
        'Track pickup, return, security deposit, and booking balance',
        'Rental receipt ready to print or send on WhatsApp',
        'Quick view of reserved items and pending returns',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'financas-casal': {
      deliverables: [
        'Simple entry of household, SMB, bills, and goal expenses',
        'Automatic monthly total summary and split by person',
        'JSON/CSV export and summary ready to share on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'estoque-express': {
      deliverables: [
        'Automatic visual alert when an item hits minimum stock',
        'Instant calculation of total capital tied up in inventory',
        'Restock list ready to send to the supplier on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'kit-posts-express': {
      deliverables: [
        'Weekly content calendar (Feed, Reels, and Stories)',
        'Ready scripts with Hook + Body + CTA',
        'Quick copy to send to your designer or post on Instagram',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'legendas-express': {
      deliverables: [
        'Proven structure: Hook + Pain/Desire + Proof + CTA',
        'Personal bank of reusable captions by campaign',
        '1-click copy for Instagram, TikTok, or WhatsApp Status',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'carrosseis-express': {
      deliverables: [
        'Slide-by-slide script (Cover, Content, and Final CTA)',
        'Templates for educational, comparison, step-by-step, and offer posts',
        'Organized text ready to copy into Canva or Figma',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'link-bio-express': {
      deliverables: [
        'Unlimited buttons for WhatsApp, Menu, Location, and Instagram',
        'Priority ordering and highlight on the primary button',
        'Export link list and ready for counter QR Code',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'cupons-express': {
      deliverables: [
        'Create promo codes (% or fixed R$) and minimum order',
        'Track expiration date and status (Active / Ended)',
        'Promo message ready for WhatsApp broadcast lists',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'oficina-express': {
      deliverables: [
        'Vehicle sheet with license plate, mileage, diagnosis, and parts',
        'Clear separation of parts cost vs. labor cost',
        'Quote approval request ready for WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'petshop-express': {
      deliverables: [
        'Bath, grooming, and hydration schedule with pet size',
        'Track owner, phone, and status (In Bath / Ready)',
        'Automatic "Pet ready for pickup" notice on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'advocacia-express': {
      deliverables: [
        'Track clients, practice area, case number, and legal fees',
        'Log deadlines and next case step',
        'Formal update ready to send to the client on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'curriculo-express': {
      deliverables: [
        'Clean A4 layout optimized for printing and PDF',
        'Direct structure: Objective, Experience, Education, and Links',
        'Intro message ready to send on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'certificado-express': {
      deliverables: [
        'Fast issuance with student name, course, hours, and date',
        'A4 layout ready to print or save as PDF',
        'Immediate certificate delivery on WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'sorteio-express': {
      deliverables: [
        'Log campaigns, prizes, draw date, and participants',
        'Track reserved vs. paid numbers',
        'Summary ready to promote on WhatsApp and Instagram',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'quiz-leads-express': {
      deliverables: [
        '3 to 5 question flow to diagnose the customer profile',
        'Automatic interest classification before support',
        'Send formatted answers straight to your WhatsApp',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'chatbot-express': {
      deliverables: [
        'Ready support tree (Welcome, Pricing, Hours, and Human)',
        'Quick replies organized by keyword trigger',
        'Export ready scripts to paste into WhatsApp Business / API',
        'Founder Access pre-reserve with no upfront charge'
      ]
    },
    'metricas-express': {
      deliverables: [
        'Log reach, likes, saves, and bio link clicks',
        'Automatic calculation of click-to-WhatsApp conversion rate',
        'Weekly report ready to send to client or partner',
        'Cloud sync + lifetime Founder Access'
      ]
    },
    'clube-templates': {
      deliverables: [
        'Access to new monthly templates for pages, scripts, and flows',
        'Organized by niche and sales goal',
        'Note: monthly subscription subject to producer setup & recurring checkout',
        'Pre-reserve with no automatic charge at this stage'
      ]
    },
    'prompts-express': {
      deliverables: [
        'Prompts categorized by profession and business goal',
        'Ready-to-paste structure for ChatGPT, Gemini, or Claude',
        'Organized delivery via WhatsApp / email within 24h',
        'Founder Access with updates included'
      ]
    },
    'planilha-financeira-express': {
      deliverables: [
        'Ready tabs for Inflows, Outflows, Monthly Goal, and Annual Summary',
        'Visual due-date and overdue alerts so you never miss a bill',
        'Compatible with Google Sheets and Microsoft Excel',
        'Link/file delivery via WhatsApp and email within 24h'
      ]
    },
    'scripts-whatsapp-express': {
      deliverables: [
        'Templates for First Contact, Quote, Follow-up, and Reactivation',
        '1-click copy straight to WhatsApp',
        'Organized delivery via WhatsApp / email within 24h',
        '7-day producer guarantee'
      ]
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
    'nav.news': 'What’s New',
    'nav.pains': '5 Pain Packages',
    'nav.central': 'Central WhatsApp',
    'nav.catalog': 'Full Catalog',
    'nav.bases': 'Ready Bases',
    'nav.portfolio': 'V1 Portfolio',
    'nav.diag': 'Diagnosis',
    'nav.margin': 'Margin Calculator',
    'nav.lotteries': 'Lottery Tools',
    'nav.partners': 'Partners',
    'nav.quote_cta': 'Request Quote',
    'nav.faq': 'FAQ',
    'nav.back_site': 'Back to site',
    'nav.back_catalog': '← Catalog',

    // Index — Novidades & Hero
    'idx.news_badge': 'Latest Releases',
    'idx.news_title': 'What’s New at Control 4',
    'idx.news_sub': 'Recent product launches, free tools, and catalog updates.',
    'idx.hero_badge': 'Ready-to-Use & Custom Systems • No Monthly Fee',
    'idx.hero_h1_html': 'Stop losing money to guesswork — <span class="text-sky-600">fix your bottleneck in 24h.</span>',
    'idx.hero_sub_html': 'Pick a ready package for your main business pain or activate Central Multi-WhatsApp. One-time payment starting at <strong class="text-slate-900">R$ 67 (BRL)</strong>, zero per-sale fee.',
    'idx.hero_cta_pains': 'See the 5 Pain Packages',
    'idx.hero_cta_test': 'Test Vitrine Free',
    'idx.hero_p1': 'Runs in Browser',
    'idx.hero_p2': 'No Per-User Monthly Fee',
    'idx.hero_p3': '24h Activation',
    'idx.hero_audio': 'Prefer to explain by WhatsApp voice note? We build your system in 24h →',
    'idx.hero_cw_badge': 'New Launch • Multi-Agent',
    'idx.hero_cw_title': 'Central Multi-WhatsApp',
    'idx.hero_cw_desc': 'Run multiple WhatsApp accounts in one desktop app with isolated sessions, alerts, and shortcuts.',
    'idx.hero_cw_price': 'R$ 147 setup + R$ 47/mo (BRL) or R$ 697/yr',
    'idx.hero_cw_buy': 'Hire Central Now →',
    'idx.hero_cw_details': 'See Details',
    'idx.pains_badge': '5 PACKAGES BY PAIN POINT',
    'idx.pains_title': 'Pick Your Main Bottleneck & Hire Directly',
    'idx.pains_sub': 'No endless choices. See the pain in one line, test the live screen, and activate with one-time payment.',
    'idx.pain1_badge': 'Pain #1 • Cash Visibility',
    'idx.pain1_title': 'Smart Financial Spreadsheet + Due Alert',
    'idx.pain1_pain': 'No clear view of monthly profit or when each bill is due.',
    'idx.pain1_buy': 'Hire R$ 67 (BRL) →',
    'idx.pain2_badge': 'Pain #2 • Wrong Pricing',
    'idx.pain2_title': 'Pro Price Calculator (Cost, Fee, Tax & Margin)',
    'idx.pain2_pain': 'High sales volume, yet card/marketplace fees and taxes eat your profit.',
    'idx.pain2_buy': 'Hire R$ 67 (BRL) →',
    'idx.pain3_badge': 'Pain #3 • Forgotten Quotes',
    'idx.pain3_title': 'Light CRM with WhatsApp Follow-Up',
    'idx.pain3_pain': 'You send a quote, forget to follow up, and lose the deal.',
    'idx.pain3_buy': 'Hire R$ 247 (BRL) →',
    'idx.pain4_badge': 'Pain #4 • Stuck / Missing Stock',
    'idx.pain4_title': 'Simple Stock Control + Minimum Alert',
    'idx.pain4_pain': 'Items run out right at checkout or cash stays trapped on shelves.',
    'idx.pain4_buy': 'Hire R$ 247 (BRL) →',
    'idx.pain5_badge': 'Pain #5 • Weak Digital Presence',
    'idx.pain5_title': 'Vitrine Express + Profile Setup',
    'idx.pain5_pain': 'Customers ask for a catalog on WhatsApp and you send loose photos with no store link.',
    'idx.pain5_buy': 'Hire R$ 397 (BRL) →',
    'idx.pain_test_btn': 'View / Test',
    'idx.pain5_test_btn': 'Test Free',
    'idx.cat_badge': 'FULL CATALOG',
    'idx.cat_title': 'Other Solutions by Category',
    'idx.cat_sub': 'Need something specific? Expand a category below to inspect and hire directly.',
    'idx.cat_sales': 'Sales, Catalogs & WhatsApp (21 systems)',
    'idx.cat_mgmt': 'Management, Operations & Niches (19 systems)',
    'idx.cat_free': 'Free Tools & Diagnostics (7 tools)',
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
    'tst.f1_t': '1. Instant preview',
    'tst.f1_d': 'No login, no password, no need to talk to anyone.',
    'tst.f2_t': '2. Test on your WhatsApp',
    'tst.f2_d': 'Add items to the bag and receive the formatted order on your phone.',
    'tst.f3_t': '3. Automatic 24h activation',
    'tst.f3_d': 'Liked it? Activate right away and get your official link + PIN-protected admin panel.',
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
    'act.prefill_notice': '✨ Your preview details are loaded! Just enter your email to launch your store.',
    'act.label_name': 'Store Name',
    'act.ph_name': 'E.g.: Ana’s Bakery',
    'act.label_niche': 'Segment',
    'act.label_niche_custom': 'What is your business segment?',
    'act.ph_niche_custom': 'E.g.: Flower Shop, Auto Repair, Building Materials...',
    'act.label_slug': 'Your Store URL',
    'act.ph_slug': 'anas-bakery',
    'act.slug_hint': 'Type your store name or customize the link above.',
    'act.label_whats': 'Order WhatsApp (with area code)',
    'act.label_pin': 'Admin PIN (4 digits)',
    'act.ph_pin': 'E.g.: 2026',
    'act.label_email': 'Your Best Email (for receipt & access)',
    'act.ph_email': 'contact@yourstore.com',
    'act.g1_title': 'Instant Activation:',
    'act.g1_desc': 'Store & admin panel unlocked on screen within 30s after Pix.',
    'act.g2_title': '7-Day Hotmart Guarantee:',
    'act.g2_desc': '100% protected payment with full refund if you don’t like it.',
    'act.g3_title': 'Zero Per-Sale Commission:',
    'act.g3_desc': 'Orders go straight to your WhatsApp with no middlemen.',
    'act.submit_btn': '🔒 Proceed to Secure Checkout & Activate Store',
    'act.submit_note': 'As soon as payment is approved, your store is created automatically in seconds and unlocked on the confirmation page.',

    // App (/app — 53 Express Products Universal Engine)
    'app.mode_badge': '🧪 Labs • Local Simulator',
    'app.btn_tour': '🎯 Tour',
    'app.btn_feedback': '💡 Suggest Improvement',
    'app.btn_founder': '🚀 Get Founder Access',
    'app.btn_print': '🖨️ Print / PDF',
    'app.btn_embed': '🔗 Embed / Bio',
    'app.btn_wpp_summary': '💬 WhatsApp Summary',
    'app.form_heading': 'New Record',
    'app.btn_reset': 'Restore samples',
    'app.records_title': 'Records & Calculations',
    'app.records_search_ph': 'Filter records...',
    'app.comp_title': '⚡ Paper & Spreadsheet vs. Control 4 System',
    'app.comp_badge': 'Average savings: +6h/week',
    'app.comp_bad_title': '❌ On Paper, Notes, or Spreadsheets',
    'app.comp_bad_1': '• Typing the same data and prices every time on WhatsApp',
    'app.comp_bad_2': '• Risk of calculation errors, wrong discounts, or lost history',
    'app.comp_bad_3': '• No automatic backup or quick mobile access',
    'app.comp_good_title': '✅ With Control 4 Labs System',
    'app.comp_good_1': '• Auto calculation, clean PDF, and 1-click WhatsApp send',
    'app.comp_good_2': '• Totals, KPIs, and organization updated in real time',
    'app.comp_good_3': '• Installable on mobile (PWA) + JSON/CSV Backup + Lifetime cloud',
    'app.inc_title': '✅ What is included in Founder Access',
    'app.ref_badge': '💸 Control 4 Partner Program',
    'app.ref_title': 'Refer & Earn R$ 80 via Pix',
    'app.ref_desc': 'Refer this system to another business owner. For each confirmed activation via your link, you earn R$ 80 (BRL) straight to Pix.',
    'app.ref_copy': 'Copy Link',
    'app.explore_more': 'Explore other Control 4 Labs Micro-SaaS',

    // Storefront Preview (/loja/demo-*/)
    'loja.preview_bar_html': '👀 <strong>Free Preview Mode</strong> — This is how your customers will order on your WhatsApp.',
    'loja.preview_wa_btn': '📲 Save & Send Preview on WhatsApp',
    'loja.preview_activate_btn': '🚀 Love it! Activate My Official Store Now',
    'loja.bag': 'Bag',
    'loja.search_ph': 'Search item...',
    'loja.search_aria': 'Search item in catalog',
    'loja.empty': 'No items found for the selected filter.',
    'loja.verified_btn': '🛡️ Control 4 Verified Store',
    'loja.powered_by': '⚡ Built with Control 4 Sistemas — Create yours in 10s',
    'loja.manage_btn': 'Manage catalog',
    'loja.mobile_cart_cta': 'View Bag / Order →',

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
      var enPrice = String(ptFallback).replace(/\/mês/g, '/month');
      return enPrice.indexOf('(BRL)') === -1 ? enPrice + ' (BRL)' : enPrice;
    }
    if (p[field] !== undefined) return p[field];
    var cardEn = LABS_CARDS_EN[code];
    if (cardEn) {
      if (field === 'name' && cardEn[0]) return cardEn[0];
      if (field === 'tagline' && cardEn[1]) return cardEn[1];
    }
    if (DEFAULT_LABS_EN[field] !== undefined) return DEFAULT_LABS_EN[field];
    return ptFallback;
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

    var ariaNodes = document.querySelectorAll('[data-i18n-aria-label]');
    for (var a = 0; a < ariaNodes.length; a += 1) {
      var ael = ariaNodes[a];
      var akey = ael.getAttribute('data-i18n-aria-label');
      if (!ael.hasAttribute('data-i18n-aria-pt')) ael.setAttribute('data-i18n-aria-pt', ael.getAttribute('aria-label') || '');
      ael.setAttribute('aria-label', currentLang === 'en' && EN_DICT[akey] ? EN_DICT[akey] : ael.getAttribute('data-i18n-aria-pt'));
    }

    document.documentElement.lang = currentLang === 'en' ? 'en' : 'pt-BR';
    applyPageMeta(currentLang);
    translateLabsGrid(currentLang);
    translateTextNodes(currentLang);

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

    var preloadStyle = document.getElementById('ct4-i18n-preload');
    if (preloadStyle && preloadStyle.parentNode) {
      preloadStyle.parentNode.removeChild(preloadStyle);
    }
  }

  var PT_EN_TEXT = {
    'Bases Prontas': 'Ready Bases',
    'Portfólio V1': 'V1 Portfolio',
    'Diagnóstico': 'Diagnosis',
    'Calculadora de Margem': 'Margin Calculator',
    'Loterias Caixa': 'Lottery Tools',
    'Parceiros': 'Partners',
    'Solicitar Orçamento': 'Request Quote',
    '1. Prévia instantânea': '1. Instant preview',
    'Sem login, sem senha, sem precisar falar com ninguém.': 'No login, no password, no need to talk to anyone.',
    '2. Teste no seu WhatsApp': '2. Test on your WhatsApp',
    'Adicione itens à sacola e receba o pedido formatado no seu celular.': 'Add items to the bag and receive the formatted order on your phone.',
    '3. Ativação automática 24h': '3. Automatic 24h activation',
    'Gostou? Ative na hora e receba o link oficial + painel admin com PIN.': 'Liked it? Activate right away and get your official link + PIN-protected admin panel.',
    'Portfólio V1 (8 Sistemas)': 'V1 Portfolio (8 Systems)',
    'Diagnóstico Interativo (1 min)': 'Interactive Diagnosis (1 min)',
    'Serviços Estratégicos': 'Strategic Services',
    'Calculadora de Margem (Grátis)': 'Margin Calculator (Free)',
    'Gerador Loterias Caixa (Grátis)': 'Lottery Generator (Free)',
    'Programa de Parceiros': 'Partner Program',
    'Dúvidas Frequentes': 'FAQ',
    'Catálogo Digital & Pedidos no WhatsApp': 'Digital Catalog & WhatsApp Orders',
    'Seu catálogo online com pedido direto no WhatsApp —': 'Your online catalog with direct WhatsApp orders —',
    'sem taxa por venda.': 'zero per-sale fee.',
    'Testar Minha Loja Grátis': 'Test My Store Free',
    '👀 Ver Loja Real Funcionando (Ateliê Fio & Alma) ↗': '👀 See Live Store (Ateliê Fio & Alma) ↗',
    'Funciona no Navegador': 'Runs in Browser',
    'Sem Mensalidade por Usuário': 'No Per-User Monthly Fee',
    '100% Sob Medida': '100% Custom-Built',
    'Prefere explicar por áudio no WhatsApp? Montamos seu sistema em 24h →': 'Prefer explaining via WhatsApp audio? We build your system in 24h →',
    'Controle de Pedidos & Clientes': 'Orders & Customer Control',
    'Exemplo interativo: busque, adicione, edite ou remova': 'Interactive demo: search, add, edit, or remove',
    'Novo Registro': 'New Record',
    'Todos os Status': 'All Statuses',
    'Pago': 'Paid',
    'Pendente': 'Pending',
    'Em Análise': 'In Review',
    'Código': 'Code',
    'Cliente': 'Customer',
    'Valor': 'Amount',
    'Status': 'Status',
    'Ações': 'Actions',
    '3 registros exibidos': '3 records shown',
    'Clique nos ícones para testar': 'Click icons to test',
    'Buscar código ou cliente...': 'Search code or customer...',
    'Nenhum registro encontrado.': 'No records found.',
    '-70% de retrabalho operacional': '-70% operational rework',
    'Menos digitação manual e erros de conferência entre setores.': 'Less manual typing and cross-team checking errors.',
    'Entrega ágil por etapas': 'Agile staged delivery',
    'Sua equipe começa a usar as primeiras telas em semanas, não em anos.': 'Your team starts using the first screens in weeks, not years.',
    '100% adaptado ao seu processo': '100% tailored to your process',
    'O sistema se molda à sua regra de negócio — nunca o contrário.': 'The system adapts to your business rules — never the other way around.',
    '⚡ Sem cadastro • Sem cartão • Resultado na hora': '⚡ No sign-up • No card • Instant result',
    'Teste Sua Loja Pronta em 10 Segundos (Grátis)': 'Test Your Store in 10 Seconds (Free)',
    'Coloque o nome da sua loja e seu WhatsApp para ver seu catálogo funcionando e testar um pedido real chegando no seu celular.': 'Enter your store name and WhatsApp to see your catalog live and test a real order arriving on your phone.',
    'Nome da sua loja': 'Your store name',
    'Ex.: Doceria da Ana': 'E.g.: Ana’s Bakery',
    'Segmento': 'Segment',
    'Pizzaria & Hamburgueria': 'Pizzeria & Burger Shop',
    'Doceria, Bolos & Confeitaria': 'Bakery, Cakes & Sweets',
    'Marmitaria, Restaurante & Açaí': 'Meal Prep, Restaurant & Açaí',
    'Adega, Cafeteria & Empório': 'Wine Shop, Café & Deli',
    'Moda, Roupas & Calçados': 'Fashion, Clothing & Shoes',
    'Joias, Ótica & Acessórios': 'Jewelry, Eyewear & Accessories',
    'Pet Shop & Agropecuária': 'Pet Shop & Farm Supply',
    'Papelaria, Presentes & Artesanato': 'Stationery, Gifts & Crafts',
    'Clínica de Estética & Spa': 'Aesthetics Clinic & Spa',
    'Barbearia & Salão de Beleza': 'Barbershop & Beauty Salon',
    'Suplementos, Fitness & Farmácia': 'Supplements, Fitness & Pharmacy',
    'Serviços Locais, Assistência & Autônomos': 'Local Services, Repair & Freelancers',
    'Oficina Mecânica & Auto Center': 'Auto Repair & Service Center',
    'Obras, Reformas & Engenharia': 'Construction, Remodeling & Engineering',
    'Imobiliária & Corretores': 'Real Estate & Brokers',
    'Advocacia & Consultoria Jurídica': 'Law Firm & Legal Consulting',
    'Currículo, Portfólio & Carreira': 'Resume, Portfolio & Career',
    'Outro (fora da lista)': 'Other (not listed)',
    'Alimentação & Delivery': 'Food & Delivery',
    'Moda, Casa & Varejo': 'Fashion, Home & Retail',
    'Beleza, Saúde & Serviços': 'Beauty, Health & Services',
    'Outro Segmento': 'Other Segment',
    'Seu WhatsApp (com DDD)': 'Your WhatsApp (with area code)',
    'Seu catálogo abre na hora com o seu nome e pedidos indo direto para o seu WhatsApp.': 'Your catalog opens immediately with your name and orders going straight to your WhatsApp.',
    '⚡ Gerar Minha Prévia Agora': '⚡ Generate My Preview Now',
    'Diagnóstico Financeiro Rápido': 'Quick Financial Diagnosis',
    'Quanto sua empresa perde por ano com planilhas manuais?': 'How much does your company lose per year with manual spreadsheets?',
    'Ajuste os controles abaixo para estimar o custo oculto de retrabalho, conferência duplicada e preenchimento manual na sua operação.': 'Adjust the sliders below to estimate the hidden cost of rework, duplicate checks, and manual data entry in your operation.',
    'Nº de funcionários usando planilhas': 'No. of employees using spreadsheets',
    '5 pessoas': '5 people',
    '1 pessoa': '1 person',
    '20 pessoas': '20 people',
    '40 pessoas': '40 people',
    'Horas gastas por semana (por pessoa)': 'Hours spent per week (per person)',
    '6h / sem': '6h / wk',
    '1h/sem': '1h/wk',
    '15h/sem': '15h/wk',
    '30h/sem': '30h/wk',
    'Custo Anual Estimado': 'Estimated Annual Cost',
    'Prejuízo Invisível': 'Hidden Loss',
    'Baseado em custo médio operacional de R$ 45/hora (salário + encargos).': 'Based on an average operational cost of R$ 45/hour (BRL).',
    'Impacto Mensal': 'Monthly Impact',
    'Tempo Perdido': 'Time Lost',
    'Eliminar esse prejuízo agora': 'Eliminate this loss now',
    'Ou faça o Diagnóstico Interativo em 1 minuto': 'Or take the 1-minute Interactive Diagnosis',
    'Comparativo Técnico & Operacional': 'Technical & Operational Comparison',
    'Planilhas Manuais vs. Sistema Sob Medida Control 4': 'Manual Spreadsheets vs. Control 4 Custom System',
    'Entenda por que planilhas que funcionavam com 2 pessoas viram gargalos caros quando a empresa cresce.': 'See why spreadsheets that worked with 2 people become expensive bottlenecks as your business grows.',
    'Critério de Operação': 'Operational Criterion',
    'Planilhas / Controles Manuais': 'Spreadsheets / Manual Controls',
    'Sistema Sob Medida Control 4': 'Control 4 Custom System',
    'Segurança & Risco de Perda de Dados': 'Security & Data Loss Risk',
    'Planilhas': 'Spreadsheets',
    'Arquivo corrompido, fórmula apagada sem querer ou cópia desatualizada em pendrive/e-mail.': 'Corrupted file, accidentally deleted formula, or outdated copy on a flash drive/email.',
    'Sistema Control 4': 'Control 4 System',
    'Banco de dados estruturado na nuvem com backups automáticos e permissões por perfil de acesso.': 'Structured cloud database with automatic backups and role-based access permissions.',
    'Velocidade & Escalabilidade': 'Speed & Scalability',
    'Trava ao passar de milhares de linhas; exige copiar/colar entre abas e fechamentos lentos.': 'Freezes past thousands of rows; requires copy/pasting across tabs and slow closings.',
    'Consultas instantâneas mesmo com dezenas de milhares de registros, filtros e relatórios em 1 clique.': 'Instant queries even with tens of thousands of records, filters, and 1-click reports.',
    'Acesso no Celular e Multi-usuário': 'Mobile Access & Multi-User',
    'Ruim de preencher no celular, conflitos de "arquivo bloqueado para edição" e versões paralelas.': 'Hard to fill on mobile, "file locked for editing" conflicts, and parallel versions.',
    'Interface responsiva no navegador (PC, tablet e celular) com vários usuários simultâneos em tempo real.': 'Responsive browser interface (PC, tablet, and mobile) with multiple simultaneous real-time users.',
    'Auditoria & Histórico de Alterações': 'Audit & Change History',
    'Impossível saber quem alterou um valor, apagou um pedido ou mudou um prazo na semana passada.': 'Impossible to know who changed a value, deleted an order, or altered a deadline last week.',
    'Log completo de auditoria: usuário, data, hora e valor anterior em cada movimentação crítica.': 'Full audit log: user, date, time, and previous value on every critical change.',
    'Alertas Automáticos no WhatsApp': 'Automatic WhatsApp Alerts',
    'Zero automação: alguém precisa abrir o arquivo todo dia para cobrar clientes ou avisar estoque baixo.': 'Zero automation: someone has to open the file daily to follow up with clients or check low stock.',
    'Disparos automáticos de resumo diário, confirmação de O.S./agenda e alertas de estoque mínimo.': 'Automated daily summaries, work order/schedule confirmations, and low-stock alerts.',
    'Quer descobrir qual base acelera a troca das suas planilhas?': 'Want to find out which base accelerates replacing your spreadsheets?',
    'Fazer Diagnóstico Gratuito': 'Take Free Diagnosis',
    'Orçamento Rápido': 'Quick Quote',
    'Arquitetura Acelerada': 'Accelerated Architecture',
    '3 Bases Prontas Customizáveis para sua operação': '3 Ready Customizable Bases for your operation',
    'Base estruturada para implantação rápida — 100% personalizável para a regra do seu negócio': 'Structured base for fast deployment — 100% customizable to your business rules',
    'BASE 01': 'BASE 01',
    '1. Pedidos & Estoque': '1. Orders & Inventory',
    'Ideal para distribuidoras, comércios e indústrias que precisam controlar entradas, saídas, reservas e faturamento sem furos.': 'Ideal for distributors, retail, and manufacturers needing tight control of inflows, outflows, reservations, and billing.',
    'Baixa automática de estoque por pedido': 'Automatic inventory deduction per order',
    'Tabelas de preço por cliente ou volume': 'Price tables by customer or volume',
    'Alertas de estoque mínimo e histórico': 'Low-stock alerts and history',
    'Adaptar esta base para meu negócio': 'Adapt this base for my business',
    'BASE 02': 'BASE 02',
    '2. Agendamento & Serviços': '2. Scheduling & Services',
    'Para prestadores de serviço, assistências técnicas, clínicas e equipes de campo que precisam de agenda e O.S. integradas.': 'For service providers, repair shops, clinics, and field teams needing integrated scheduling and work orders.',
    'Agenda por técnico, sala ou equipamento': 'Schedule by technician, room, or equipment',
    'Checklist em campo e assinatura digital': 'Field checklist and digital signature',
    'Lembretes automáticos via WhatsApp': 'Automatic WhatsApp reminders',
    'BASE 03': 'BASE 03',
    '3. Financeiro & Comissões': '3. Finance & Commissions',
    'Clareza total sobre fluxo de caixa, contas a pagar/receber, DRE gerencial e cálculo automático de comissões de vendedores.': 'Full clarity on cash flow, payables/receivables, management P&L, and automatic sales commission calculation.',
    'Regras customizadas de comissão por meta': 'Custom goal-based commission rules',
    'Conciliação, centros de custo e boletos': 'Reconciliation, cost centers, and invoices',
    'Relatórios em PDF/Excel em 1 clique': '1-click PDF/Excel reports',
    'Cases em Produção': 'Production Cases',
    'Resultados reais já operando no ar': 'Real results already live in production',
    'Projetos publicados com foco em velocidade, experiência mobile e conversão direta sem taxas de intermediários.': 'Published projects focused on speed, mobile experience, and direct conversion with zero middleman fees.',
    'Vitrine Express Ativa': 'Active Vitrine Express',
    'Case #1 · Vitrine Express WhatsApp': 'Case #1 · Vitrine Express WhatsApp',
    'Ateliê Fio & Alma — Catálogo Digital Artesanal': 'Ateliê Fio & Alma — Handmade Digital Catalog',
    'Loja online completa sob medida para encomendas artesanais em crochê, operando com arquitetura leve e painel administrativo protegido por PIN para gestão autônoma de produtos.': 'Complete custom online store for handmade crochet orders, running on lightweight architecture with a PIN-protected admin panel.',
    'Carregamento Instantâneo': 'Instant Loading',
    'Frontend estático leve com abertura imediata no 4G.': 'Lightweight static frontend opening immediately on 4G.',
    'Fotos Otimizadas WebP': 'WebP Optimized Photos',
    'Conversão automática de imagens no navegador antes do envio.': 'Automatic browser-side image conversion before upload.',
    'WhatsApp Taxa Zero': 'Zero-Fee WhatsApp',
    'Pedidos fechados direto no WhatsApp sem comissão por venda.': 'Orders closed straight on WhatsApp with zero per-sale commission.',
    'Visitar Loja em Produção': 'Visit Live Store',
    'Quero uma Vitrine Express': 'I Want a Vitrine Express',
    'Lojas Reais Rodando Agora': 'Live Stores Running Now',
    'Lojas ativas recebendo pedidos reais hoje': 'Active stores receiving real orders today',
    'Criar a minha prévia grátis →': 'Create my free preview →',
    'Loja Oficial Ativa': 'Active Official Store',
    'control4sistemas.com.br/loja/atelie-fio-e-alma • Catálogo artesanal com fotos WebP e pedidos no WhatsApp.': 'control4sistemas.com.br/loja/atelie-fio-e-alma • Handmade catalog with WebP photos and WhatsApp orders.',
    'Visitar Loja ao Vivo ↗': 'Visit Live Store ↗',
    'Demo em Produção': 'Live Demo',
    'control4sistemas.com.br/demos/auto-escola-connect • Catálogo de serviços com acessibilidade PcD e Libras.': 'control4sistemas.com.br/demos/auto-escola-connect • Service catalog with accessibility and sign language.',
    'Teste agora: 3 Lojas Demo Interativas por Nicho': 'Try now: 3 Interactive Demo Stores by Niche',
    'Carrinho funcional + Checkout WhatsApp': 'Working cart + WhatsApp Checkout',
    'Gastronomia & Delivery': 'Food & Delivery',
    'Cardápio digital com combos, sabores e pedido direto no WhatsApp sem taxa de app.': 'Digital menu with combos, flavors, and direct WhatsApp orders with zero app fees.',
    'Testar Demo Pizzaria →': 'Try Pizzeria Demo →',
    'Moda & Acessórios': 'Fashion & Accessories',
    'Vitrine com seleção de cores e tamanhos, fotos otimizadas e sacola compartilhável.': 'Storefront with color/size selection, optimized photos, and shareable bag.',
    'Testar Demo Moda →': 'Try Fashion Demo →',
    'Estética & Serviços': 'Aesthetics & Services',
    'Catálogo de protocolos faciais, pacotes e agendamento imediato via WhatsApp.': 'Catalog of facial treatments, packages, and instant WhatsApp booking.',
    'Testar Demo Estética →': 'Try Aesthetics Demo →',
    'Ferramentas gratuitas para o seu negócio:': 'Free tools for your business:',
    'Link Pix Valor Fixo': 'Fixed-Amount Pix Link',
    'Placa Pix Balcão': 'Counter Pix Sign',
    'Calculadora de Preço': 'Price Calculator',
    'Gerador Link WhatsApp': 'WhatsApp Link Generator',
    'Auditoria PageSpeed': 'PageSpeed Audit',
    'Para Gestores de Tráfego': 'For Traffic Managers',
    'Começar Projeto →': 'Start Project →',
    'Portfólio Interativo V1': 'Interactive V1 Portfolio',
    '8 Soluções prontas para testar agora no navegador': '8 Ready Solutions to test right now in your browser',
    'Explore nossas versões V1 funcionais e veja na prática a velocidade e clareza das interfaces da Control 4 Sistemas.': 'Explore our working V1 versions and see the speed and clarity of Control 4 Sistemas interfaces in action.',
    '8 demos V1 disponíveis': '8 V1 demos available',
    'Comercial': 'Sales',
    'Pedidos & Comissões': 'Orders & Commissions',
    'Emissão rápida de pedidos com cálculo automático de comissão por vendedor e status de faturamento.': 'Fast order creation with automatic salesperson commission calculation and billing status.',
    'Testar Versão V1': 'Test V1 Version',
    'Serviços': 'Services',
    'Ordens de Serviço com Assinatura': 'Work Orders with Signature',
    'Abertura de O.S., checklist técnico, fotos e coleta de assinatura digital do cliente direto na tela.': 'Work order opening, technical checklist, photos, and digital customer signature right on screen.',
    'Logística': 'Logistics',
    'Estoque com Leitor de Barras': 'Inventory with Barcode Scanner',
    'Movimentação ágil de entradas, saídas e inventário com leitura de código de barras USB ou câmera.': 'Fast stock inflows, outflows, and inventory counts using USB or camera barcode scanning.',
    'Saúde': 'Health',
    'Agendamento para Clínicas': 'Clinic Scheduling',
    'Grade de horários por profissional, confirmação de consultas, histórico do paciente e sala de espera.': 'Schedules by practitioner, appointment confirmations, patient history, and waiting room.',
    'Compras B2B': 'B2B Purchasing',
    'Portal de Cotação Fornecedores': 'Supplier Quote Portal',
    'Envio de cotações por link único para fornecedores preencherem preços e comparação automática do menor valor.': 'Send quotes via a unique link for suppliers to fill prices with automatic lowest-price comparison.',
    'Operações': 'Operations',
    'Controle de Frota': 'Fleet Control',
    'Gestão de veículos, quilometragem, abastecimentos, manutenções preventivas e vencimento de CNH/IPVA.': 'Vehicle management, mileage, fuel logs, preventive maintenance, and license/tax expirations.',
    'Engenharia': 'Engineering',
    'Gestor de Obras': 'Construction Manager',
    'Acompanhamento físico-financeiro por obra, diário de campo, medições e controle de materiais por etapa.': 'Physical-financial tracking per job site, field log, measurements, and materials by stage.',
    'Varejo & B2B': 'Retail & B2B',
    'Gestão de Revenda & Consignado': 'Reseller & Consignment Management',
    'Controle de remessas com revendedores, acerto de vendas, devoluções e saldo em poder de terceiros.': 'Track consignments with resellers, sales settlements, returns, and third-party balances.',
    'Economia Real de Tempo': 'Real Time Savings',
    'Papel & Planilha vs. Sistema Control 4': 'Paper & Spreadsheet vs. Control 4 System',
    'Troque horas de digitação manual por organização automática e atendimento em 1 clique.': 'Trade hours of manual typing for automatic organization and 1-click customer service.',
    '❌ No Papel, Bloco de Notas ou Planilha': '❌ On Paper, Notes, or Spreadsheets',
    '• Responde preço e envia foto por foto no WhatsApp': '• Answering prices and sending photos one by one on WhatsApp',
    '• Perde pedidos no meio das conversas e erra cálculos': '• Losing orders in chat threads and making calculation mistakes',
    '• Sem backup seguro nem link profissional para o cliente': '• No safe backup or professional link for the customer',
    '✅ Com os Sistemas Control 4': '✅ With Control 4 Systems',
    '• Catálogo, orçamento ou agenda organizados e prontos em 1 link': '• Catalog, quote, or schedule organized and ready in 1 link',
    '• Pedido estruturado com Pix e totais automáticos no WhatsApp': '• Structured order with Pix and automatic totals on WhatsApp',
    '• Instalável no celular (PWA), backup JSON/CSV e pagamento único': '• Installable on mobile (PWA), JSON/CSV backup, and one-time payment',
    'Control 4 Labs & Produtos Prontos': 'Control 4 Labs & Ready Products',
    'Ecossistema Control 4: Produtos Prontos & Labs (Acesso Fundador)': 'Control 4 Ecosystem: Ready Products & Labs (Founder Access)',
    'Escolha um produto validado para ativar em 24h ou teste grátis na hora qualquer Micro-SaaS do Control 4 Labs com condição de Fundador.': 'Pick a validated product to activate in 24h or test any Control 4 Labs Micro-SaaS free right now with Founder pricing.',
    'Todos (53)': 'All (53)',
    'Vendas & Atendimento': 'Sales & Service',
    'Gestão & Produção': 'Management & Production',
    'Documentos & Balcão': 'Documents & Counter',
    '🎙️ Implantação Assistida': '🎙️ Assisted Setup',
    'Sistema Sob Medida por Áudio': 'Custom System via Audio',
    'Mande um áudio de 1 min no WhatsApp explicando como você trabalha e receba seu painel pronto no celular em 24h.': 'Send a 1-min WhatsApp voice note explaining how you work and get your mobile panel ready in 24h.',
    'Como Funciona': 'How It Works',
    'Ativar Agora →': 'Activate Now →',
    '✓ Consolidado': '✓ Established',
    'Catálogo digital com pedidos no WhatsApp, Pix automático e painel próprio em 24h.': 'Digital catalog with WhatsApp orders, automatic Pix, and your own admin panel in 24h.',
    'Testar Grátis': 'Try Free',
    '🧪 Labs • Acesso Fundador': '🧪 Labs • Founder Access',
    'Orçamentos, aprovação de arte, kanban de produção e controle de prazos para estamparias e personalizados.': 'Quotes, artwork approval, production kanban, and deadline tracking for print shops.',
    'Testar Demonstração': 'Try Demo',
    'Acesso Fundador →': 'Founder Access →',
    'Controle de sacolas consignadas, estoque por revendedora, acertos e comissões sem planilhas.': 'Consignment bags, stock per reseller, settlements, and commissions without spreadsheets.',
    '🧪 Labs • Vendas': '🧪 Labs • Sales',
    'Orçamentos com cálculo automático, sinal Pix 50%, PDF limpo e envio em 1 clique no WhatsApp.': 'Quotes with auto-calculation, 50% Pix deposit, clean PDF, and 1-click WhatsApp send.',
    'Testar Agora': 'Test Now',
    'Cardápio digital com promoções, placa imprimível e pedidos organizados no WhatsApp.': 'Digital menu with promos, printable sign, and organized WhatsApp orders.',
    '🧪 Labs • Gestão': '🧪 Labs • Management',
    'Horários, receita confirmada, lembretes no WhatsApp e impressão da agenda do dia.': 'Time slots, confirmed revenue, WhatsApp reminders, and printable daily schedule.',
    'Acompanhe encomendas sob medida, sinal pago, saldo restante e aviso de retirada.': 'Track custom orders, deposit paid, remaining balance, and pickup alerts.',
    'Acerto rápido de sacolas, peças devolvidas, comissão (%) e saldo líquido no WhatsApp.': 'Fast bag settlement, returned items, commission (%), and net balance on WhatsApp.',
    '🧪 Labs • Documentos': '🧪 Labs • Documents',
    'Emita recibos, contratos de serviço e termos de garantia em PDF A4 ou WhatsApp.': 'Issue receipts, service contracts, and warranty terms in A4 PDF or WhatsApp.',
    'Preço ideal para Mercado Livre, Shopee e loja própria com taxas, frete e lucro real.': 'Ideal selling price for marketplaces and your own store with fees, shipping, and real profit.',
    '🧪 Labs • Balcão': '🧪 Labs • Counter',
    'Fechamento de caixa, Pix, dinheiro, sangrias e recados de turno enviados no WhatsApp.': 'Cashier closing, Pix, cash, withdrawals, and shift notes sent to WhatsApp.',
    'Respostas prontas de atendimento, follow-up e cobrança Pix para copiar em 1 clique.': 'Ready-made support, follow-up, and Pix billing replies to copy in 1 click.',
    '🧪 Labs • Imóveis': '🧪 Labs • Real Estate',
    'Portfólio rápido de imóveis para venda e locação com filtro de bairro, valor e agendamento no WhatsApp.': 'Fast real estate portfolio for sale and rent with neighborhood/price filters and WhatsApp booking.',
    '🧪 Labs • Veículos': '🧪 Labs • Vehicles',
    'Estoque digital de veículos seminovos com ano, km, câmbio, valor e proposta direta no WhatsApp.': 'Digital pre-owned vehicle inventory with year, mileage, transmission, price, and WhatsApp offers.',
    '🧪 Labs • Food': '🧪 Labs • Food',
    'Gerencie pizzas, marmitas do dia, combos semanais, planejador de marmitas e pedidos no WhatsApp.': 'Manage pizzas, daily meals, weekly combos, meal planner, and WhatsApp orders.',
    'Controle vencimentos de alunos, personal, aulas e planos mensais com lembrete Pix em 1 clique.': 'Track student due dates, personal training, classes, and monthly plans with 1-click Pix reminders.',
    '🧪 Labs • Assistência': '🧪 Labs • Repair',
    'Registre aparelhos, defeito relatado, orçamento, status de bancada e envie a OS pronta no WhatsApp.': 'Log devices, reported issue, quote, bench status, and send the work order on WhatsApp.',
    '🧪 Labs • Obras': '🧪 Labs • Construction',
    'Acompanhe etapas da obra, materiais, diárias e pagamentos por cliente sem planilhas travadas.': 'Track project stages, materials, daily labor, and client payments without clunky spreadsheets.',
    '🧪 Labs • Estética': '🧪 Labs • Aesthetics',
    'Controle atendimentos, sessões de pacotes fechados, retornos e confirmação automática no WhatsApp.': 'Track appointments, package sessions, follow-ups, and automatic WhatsApp confirmations.',
    '🧪 Labs • Locação': '🧪 Labs • Rentals',
    'Gerencie reservas, datas de retirada e devolução, caução e saldo a receber sem conflito de agenda.': 'Manage bookings, pickup/return dates, security deposit, and balance due without conflicts.',
    '🧪 Labs • Finanças': '🧪 Labs • Finance',
    'Organize despesas compartilhadas, fluxo simples de pequena empresa, metas e divisão mensal sem planilhas.': 'Organize shared expenses, simple SMB cash flow, goals, and monthly splits without spreadsheets.',
    '🧪 Labs • Prestadores': '🧪 Labs • Providers',
    'Acompanhe leads, orçamentos enviados, retornos pendentes e fechamentos no WhatsApp sem CRM complexo.': 'Track leads, sent quotes, pending follow-ups, and WhatsApp closings without a complex CRM.',
    '🧪 Labs • Estoque': '🧪 Labs • Inventory',
    'Controle entradas, saídas, estoque mínimo e valor parado em mercadorias sem planilhas confusas.': 'Track stock inflows, outflows, minimum stock, and tied-up capital without messy spreadsheets.',
    'Estruture oferta, benefícios, garantia e botão de checkout/WhatsApp para vender seu produto ou serviço em 24h.': 'Structure your offer, benefits, guarantee, and checkout/WhatsApp button to sell in 24h.',
    '🧪 Labs • Propostas': '🧪 Labs • Proposals',
    'Monte propostas com escopo, prazo, condições de pagamento e PDF limpo para fechar contratos maiores.': 'Build proposals with scope, timeline, payment terms, and clean PDF to close bigger deals.',
    '🧪 Labs • Leads': '🧪 Labs • Leads',
    'Capture nome, WhatsApp e interesse com isca digital ou orçamento rápido e receba leads organizados.': 'Capture name, WhatsApp, and interest with a lead magnet or quick quote and get organized leads.',
    '🧪 Labs • Social': '🧪 Labs • Social',
    'Organize calendário de posts, formatos, ganchos e CTAs para Feed e Reels sem travar na criação.': 'Organize post calendars, formats, hooks, and CTAs for Feed and Reels without writer’s block.',
    '🧪 Labs • Copy': '🧪 Labs • Copy',
    'Crie e salve legendas persuasivas com gancho inicial, corpo direto e CTA para Instagram e WhatsApp.': 'Create and save persuasive captions with an opening hook, direct body, and CTA for Instagram & WhatsApp.',
    '🧪 Labs • Conteúdo': '🧪 Labs • Content',
    'Estruture carrosséis de 5 a 7 lâminas com capa magnética, desenvolvimento claro e tela final de conversão.': 'Structure 5-to-7 slide carousels with a magnetic cover, clear flow, and conversion closing slide.',
    '🧪 Labs • Bio & QR': '🧪 Labs • Bio & QR',
    'Centralize WhatsApp, catálogo, endereço e chave Pix num único link leve com placa QR Code.': 'Centralize WhatsApp, catalog, address, and Pix key in a single fast link with a QR Code sign.',
    '🧪 Labs • Promoções': '🧪 Labs • Promos',
    'Crie códigos de desconto, campanhas relâmpago, pedido mínimo e envie cupons prontos no WhatsApp.': 'Create discount codes, flash campaigns, minimum order rules, and send ready coupons on WhatsApp.',
    '🧪 Labs • Oficina': '🧪 Labs • Auto Shop',
    'Controle veículos no pátio, placa, peças, mão de obra e aprovação de orçamento no WhatsApp.': 'Track vehicles in the shop, license plate, parts, labor, and quote approvals on WhatsApp.',
    '🧪 Labs • Pet Shop': '🧪 Labs • Pet Shop',
    'Organize agendamentos de banho e tosa, porte do pet, pacotes mensais e aviso de pet pronto.': 'Organize grooming bookings, pet size, monthly packages, and pet-ready alerts.',
    '🧪 Labs • Advocacia': '🧪 Labs • Legal',
    'Gerencie atendimentos, honorários, prazos de audiência e atualização de processos no WhatsApp.': 'Manage consultations, legal fees, hearing deadlines, and case updates on WhatsApp.',
    '🧪 Labs • Carreira': '🧪 Labs • Career',
    'Monte currículo limpo em PDF A4 e apresentação profissional para enviar direto para recrutadores.': 'Build a clean A4 PDF resume and professional presentation to send straight to recruiters.',
    '🧪 Labs • Certificados': '🧪 Labs • Certificates',
    'Emita certificados de cursos, oficinas e eventos com carga horária e PDF A4 em segundos.': 'Issue course, workshop, and event certificates with hours and A4 PDF in seconds.',
    '🧪 Labs • Campanhas': '🧪 Labs • Campaigns',
    'Organize campanhas de sorteio, números, participantes e divulgação transparente no WhatsApp.': 'Organize raffle campaigns, numbers, participants, and transparent sharing on WhatsApp.',
    '🧪 Labs • Quiz': '🧪 Labs • Quiz',
    'Qualifique leads com perguntas rápidas antes de abrir o WhatsApp para fechar mais vendas.': 'Qualify leads with quick questions before opening WhatsApp to close more sales.',
    '🧪 Labs • Automação': '🧪 Labs • Automation',
    'Estruture menus de autoatendimento, palavras-chave e triagem inicial para WhatsApp Business.': 'Structure self-service menus, keywords, and initial triage for WhatsApp Business.',
    'Pré-reserva →': 'Pre-reserve →',
    '🧪 Labs • Métricas': '🧪 Labs • Metrics',
    'Acompanhe alcance, cliques na bio e leads vindos do Instagram numa visão semanal simples.': 'Track reach, bio clicks, and Instagram leads in a simple weekly view.',
    '🧪 Labs • Assinatura': '🧪 Labs • Subscription',
    'Biblioteca contínua de templates prontos. Cobrança recorrente pendente de configuração no checkout.': 'Ongoing library of ready templates. Recurring billing pending checkout setup.',
    'Ver Modelos': 'View Templates',
    '📦 Kit Digital • Guia': '📦 Digital Kit • Guide',
    'Guia prático em PDF acompanhado de planner de aplicação diária. Entrega em até 24h após confirmação.': 'Practical PDF guide paired with a daily action planner. Delivered within 24h after confirmation.',
    'Ver Prévia': 'View Preview',
    '📦 Kit Digital • IA': '📦 Digital Kit • AI',
    'Biblioteca organizada de prompts prontos por profissão para atendimento, vendas e conteúdo.': 'Organized library of ready-to-use prompts by profession for support, sales, and content.',
    'Garantir Kit →': 'Get Kit →',
    '📦 Kit Digital • Planilha': '📦 Digital Kit • Spreadsheet',
    'Fluxo de caixa, entradas, saídas fixas e variáveis e meta mensal para Excel e Google Sheets.': 'Cash flow, inflows, fixed/variable expenses, and monthly goals for Excel and Google Sheets.',
    '📦 Kit Digital • Notion': '📦 Digital Kit • Notion',
    'Workspace pronto no Notion para organizar projetos, tarefas da semana, finanças e rotina.': 'Ready Notion workspace to organize projects, weekly tasks, finances, and routine.',
    '📦 Kit Digital • PDF A4': '📦 Digital Kit • PDF A4',
    'Planner semanal, mensal e diário em PDF A4 pronto para imprimir ou usar em tablet.': 'Weekly, monthly, and daily A4 PDF planner ready to print or use on a tablet.',
    '📦 Kit Digital • Scripts': '📦 Digital Kit • Scripts',
    'Scripts prontos para primeiro contato, envio de orçamento, follow-up e reativação.': 'Ready scripts for first contact, sending quotes, follow-ups, and reactivation.',
    '📦 Kit Digital • Hábitos': '📦 Digital Kit • Habits',
    'Roteiro estruturado de 21 e 30 dias com metas diárias simples para criar consistência.': 'Structured 21- and 30-day roadmap with simple daily goals to build consistency.',
    '📦 Kit Digital • Bem-estar': '📦 Digital Kit • Wellness',
    'Acompanhe energia, humor, sono e hábitos diários em um mapa visual mensal simples.': 'Track energy, mood, sleep, and daily habits in a simple monthly visual map.',
    '📦 Kit Digital • Treino': '📦 Digital Kit • Workout',
    'Sequências práticas de treino sem academia (20 a 30 min/dia) com divisão semanal.': 'Practical no-gym workout sequences (20–30 min/day) with a weekly split.',
    '📦 Kit Digital • Sono': '📦 Digital Kit • Sleep',
    'Registre horários de sono, gatilhos do dia e técnicas de desaceleração noturna.': 'Log sleep schedules, daily triggers, and evening wind-down techniques.',
    '📦 Kit Digital • Meditação': '📦 Digital Kit • Meditation',
    'Roteiros e sessões curtas de foco, respiração e relaxamento (5 a 12 min) para rotina diária.': 'Short scripts and sessions for focus, breathing, and relaxation (5–12 min) for daily routine.',
    'Investimento Transparente': 'Transparent Investment',
    'Pacotes ancorados para começar com clareza': 'Clear packages to get started',
    'Valores iniciais transparentes, sem taxa sobre vendas e sem cobrança surpresa por usuário.': 'Transparent starting prices, zero per-sale fees, and no surprise per-user charges.',
    'Taxa 0% sobre vendas': '0% per-sale fee',
    'Catálogo Rápido': 'Fast Catalog',
    'Vitrine Express WhatsApp': 'Vitrine Express WhatsApp',
    'A partir de': 'Starting at',
    'setup': 'setup',
    '+ R$ 49/mês hospedagem e suporte': '+ R$ 49/mo (BRL) hosting & support',
    'Catálogo rápido, fotos otimizadas em WebP, carrinho WhatsApp e taxa 0% sobre suas vendas.': 'Fast catalog, WebP-optimized photos, WhatsApp cart, and 0% fee on your sales.',
    'Fotos WebP automáticas (1:1 ou 4:5)': 'Automatic WebP photos (1:1 or 4:5)',
    'Carrinho compartilhável + chave Pix': 'Shareable cart + Pix key',
    'Painel admin protegido por PIN': 'PIN-protected admin panel',
    'SEO Local + IA': 'Local SEO + AI',
    'Alta Conversão': 'High Conversion',
    'Site Profissional + Google/IA': 'Professional Website + Google/AI',
    'Entrega rápida com foco em geração de leads': 'Fast delivery focused on lead generation',
    'Página de alta conversão, SEO local Vale do Paraíba, Schema JSON-LD e botão WhatsApp.': 'High-conversion page, local SEO, JSON-LD Schema, and WhatsApp button.',
    'Schema JSON-LD + /llms.txt para IAs': 'JSON-LD Schema + /llms.txt for AI',
    'SEO local (Taubaté, Vale do Paraíba e BR)': 'Local SEO (Taubaté, Vale do Paraíba & BR)',
    'GA4, Clarity e WhatsApp integrados': 'GA4, Clarity & WhatsApp integrated',
    'Quero um Site Profissional': 'I Want a Professional Website',
    'Operação & Dados': 'Operations & Data',
    'Sob Medida': 'Custom-Built',
    'Sistema & Automação Sob Medida': 'Custom System & Automation',
    'Sem mensalidade abusiva por usuário': 'No abusive per-user monthly fee',
    'Painéis de gestão, integrações Supabase/APIs e fluxos personalizados para eliminar planilhas.': 'Management dashboards, Supabase/API integrations, and custom workflows to eliminate spreadsheets.',
    'Banco de dados Supabase em tempo real': 'Real-time Supabase database',
    'Integrações com APIs e automações': 'API integrations & automations',
    'Acesso multiusuário sem taxa extra': 'Multi-user access with no extra fee',
    'Quero um Sistema Sob Medida': 'I Want a Custom System',
    'Comece rápido com entregas de alto impacto': 'Start fast with high-impact deliveries',
    'Além dos sistemas sob medida, oferecemos pacotes objetivos para destravar sua operação digital imediatamente.': 'Beyond custom systems, we offer focused packages to unlock your digital operation right away.',
    'Diagnóstico Express': 'Express Diagnosis',
    'Auditoria de Velocidade e Segurança': 'Speed & Security Audit',
    'Raio-X completo do seu site ou sistema atual: gargalos de lentidão, falhas de segurança, SEO técnico e plano de ação priorizado.': 'Full X-ray of your current site or system: speed bottlenecks, security flaws, technical SEO, and prioritized action plan.',
    'Relatório técnico em até 48h': 'Technical report within 48h',
    'Reunião de entrega explicativa': 'Walkthrough delivery call',
    'Solicitar Auditoria': 'Request Audit',
    'Mais Procurado': 'Most Popular',
    '5 dias úteis': '5 business days',
    'Pacote Presença Digital B2B Express': 'B2B Express Digital Presence Pack',
    'Página institucional ou landing page B2B de alta conversão no ar em 5 dias, otimizada para Google, WhatsApp e rastreamento UTM.': 'High-converting B2B landing page live in 5 days, optimized for Google, WhatsApp, and UTM tracking.',
    'Copy comercial + Design limpo': 'Sales copy + Clean design',
    'Analytics, Clarity e WhatsApp integrados': 'Analytics, Clarity & WhatsApp integrated',
    'Quero meu B2B Express': 'I Want My B2B Express',
    'Acompanhamento Contínuo': 'Ongoing Advisory',
    'Assinatura CTO Sob Demanda': 'Fractional CTO Subscription',
    'Liderança técnica recorrente para sua empresa: decisões de arquitetura, evolução de sistemas, integrações e suporte estratégico.': 'Ongoing technical leadership for your business: architecture decisions, system evolution, integrations, and strategic support.',
    'Sem custo trabalhista de CTO CLT': 'No full-time executive payroll cost',
    'Prioridade em melhorias e automações': 'Priority for improvements & automations',
    'Consultar Planos': 'View Plans',
    'Alinhamento de Expectativa': 'Expectation Alignment',
    'Para quem a Control 4 Sistemas é ideal?': 'Who is Control 4 Sistemas ideal for?',
    'PARA QUEM É': 'WHO IT IS FOR',
    'Empresas que já faturam e perderam o controle operando com dezenas de planilhas soltas.': 'Companies already generating revenue that lost control operating with dozens of loose spreadsheets.',
    'Operações com regras próprias (comissões, consignado, O.S., cotações) que ERPs engessados não atendem.': 'Operations with custom rules (commissions, consignment, work orders, quotes) that rigid ERPs cannot handle.',
    'Gestores que valorizam atendimento direto com quem desenvolve e entrega ágil por etapas.': 'Managers who value direct communication with builders and agile staged delivery.',
    'Negócios que querem ter propriedade sobre seus dados sem pagar licença cara por cada usuário.': 'Businesses that want ownership of their data without paying steep per-user license fees.',
    'PARA QUEM NÃO É': 'WHO IT IS NOT FOR',
    'Quem procura apenas um aplicativo gratuito genérico para uso pessoal.': 'Anyone looking only for a generic free app for personal use.',
    'Empresas que não querem dedicar 15 minutos para validar as telas junto com a equipe.': 'Companies unwilling to spend 15 minutes validating screens with their team.',
    'Projetos que buscam apenas "o mais barato possível" abrindo mão de segurança e estabilidade.': 'Projects looking only for "the cheapest possible" at the expense of security and stability.',
    'Dúvidas Comerciais': 'Commercial FAQ',
    'Perguntas Frequentes': 'Frequently Asked Questions',
    '1. O código-fonte e os dados do sistema são meus?': '1. Do I own the source code and system data?',
    'Sim. Diferente de softwares alugados (SaaS), no modelo sob medida você tem controle total sobre o banco de dados da sua empresa e pode hospedar em servidor próprio ou nuvem gerenciada por nós.': 'Yes. Unlike rented SaaS tools, in the custom model you have full control over your company’s database and can host on your own server or our managed cloud.',
    '2. O sistema funciona no celular, tablet e computador?': '2. Does the system work on mobile, tablet, and desktop?',
    'Sim! Desenvolvemos aplicações web responsivas que funcionam direto no navegador do computador, notebook, tablet ou celular (Android e iOS), sem precisar instalar nada pesado.': 'Yes! We build responsive web apps that run straight in the browser on desktop, laptop, tablet, or phone (Android & iOS) with no heavy installs.',
    '3. Existe mensalidade obrigatória por usuário?': '3. Is there a mandatory per-user monthly fee?',
    'Não cobramos por quantidade de usuários cadastrados. Você paga pelo desenvolvimento/implantação do sistema e, caso deseje, pode contratar um plano opcional de hospedagem, backups e suporte contínuo.': 'We do not charge per registered user. You pay for development/setup and, if you wish, can opt into an optional hosting, backup, and ongoing support plan.',
    '4. Consigo integrar com planilhas antigas, WhatsApp ou outros sistemas?': '4. Can I integrate with old spreadsheets, WhatsApp, or other systems?',
    'Sim. Importamos seus cadastros atuais de Excel/CSV para você não começar do zero e integramos via API com WhatsApp, gateways de pagamento/boletos, emissão fiscal e ERPs existentes.': 'Yes. We import your existing Excel/CSV records so you don’t start from scratch and integrate via API with WhatsApp, payment gateways, invoicing, and existing ERPs.',
    '5. Qual é o prazo médio de entrega?': '5. What is the average delivery timeline?',
    'Partindo de uma das nossas 3 Bases Prontas Customizáveis, a primeira versão funcional entra em produção entre 2 e 4 semanas, com entregas semanais para sua equipe validar cada etapa.': 'Starting from one of our 3 Ready Customizable Bases, the first working version goes live in 2 to 4 weeks, with weekly deliveries for your team to validate each stage.',
    'Orçamento': 'Quote',
    'Solicite um orçamento para seu sistema': 'Request a quote for your system',
    'Conte o que você precisa controlar na sua empresa e agende uma conversa rápida de 15 minutos para receber uma proposta clara.': 'Tell us what you need to manage in your company and schedule a quick 15-minute chat to receive a clear proposal.',
    'WhatsApp para Orçamento': 'WhatsApp for Quotes',
    'Chamar Juliana no WhatsApp': 'Message Juliana on WhatsApp',
    'E-mail Corporativo': 'Business Email',
    'Copiar': 'Copy',
    'Enviar Detalhes do Projeto': 'Send Project Details',
    'A mensagem será enviada diretamente para o WhatsApp da Juliana (+55 12 98860-0746).': 'Your message will be sent directly to Juliana’s WhatsApp (+55 12 98860-0746).',
    'Nome *': 'Name *',
    'Empresa *': 'Company *',
    'Seu WhatsApp *': 'Your WhatsApp *',
    'O que deseja gerenciar ou controlar? *': 'What do you want to manage or control? *',
    'Solicitar Orçamento via WhatsApp': 'Request Quote via WhatsApp',
    'Atendimento no Vale do Paraíba (SP) e em todo o Brasil.': 'Serving Vale do Paraíba (SP) and all of Brazil.',
    'Seu nome': 'Your name',
    'Nome da sua empresa': 'Your company name',
    'Ex.: Quero controlar pedidos, estoque e comissões...': 'E.g.: I want to track orders, inventory, and commissions...',
    'Pacotes': 'Packages',
    'Auditoria Grátis': 'Free Audit',
    'Placa Pix Grátis': 'Free Pix Sign',
    'Kit Parceiro': 'Partner Kit',
    'Canal no YouTube': 'YouTube Channel',
    'Soluções por Segmento': 'Solutions by Segment',
    'Pizzaria': 'Pizzeria',
    'Confeitaria': 'Bakery',
    'Marmitaria': 'Meal Prep',
    'Adega & Cafeteria': 'Wine Shop & Café',
    'Loja de Roupas': 'Clothing Store',
    'Joias & Ótica': 'Jewelry & Eyewear',
    'Pet Shop': 'Pet Shop',
    'Artesanato & Papelaria': 'Crafts & Stationery',
    'Estética': 'Aesthetics',
    'Barbearia': 'Barbershop',
    'Suplementos': 'Supplements',
    'Serviços Locais': 'Local Services',
    'Control 4 Sistemas — CNPJ / Atendimento Comercial B2B': 'Control 4 Sistemas — B2B Commercial Support',
    'Política de Privacidade': 'Privacy Policy',
    'Termos de Uso': 'Terms of Use',
    'Atendimento • Online': 'Support • Online',
    'Escolher Solução': 'Choose Solution',
    '🔗 Incorporar no Meu Site / Bio': '🔗 Embed on My Site / Bio',
    'Link Direto (Bio / WhatsApp)': 'Direct Link (Bio / WhatsApp)',
    'Código <iframe> para Seu Site': '<iframe> Code for Your Site',
    '📋 Copiar <iframe>': '📋 Copy <iframe>',
    '💡 Sugerir Melhoria': '💡 Suggest Improvement',
    'O que facilitaria seu dia?': 'What would make your day easier?',
    'Detalhes (opcional)': 'Details (optional)',
    'Enviar Sugestão para o Labs': 'Send Suggestion to Labs',
    'Sua Sacola de Encomendas': 'Your Order Bag',
    'Bairro / Cidade': 'Neighborhood / City',
    'Enviar Pedido no WhatsApp': 'Send Order on WhatsApp',
    '🛡️ Loja Verificada Control 4': '🛡️ Control 4 Verified Store',
    '⚡ Testar Grátis': '⚡ Try Free',
    'Quer uma vitrine oficial para o seu negócio?': 'Want an official storefront for your business?'
  };

  var originalTextMap = typeof WeakMap === 'function' ? new WeakMap() : null;

  function mapDynamicPtToEn(trimmed) {
    if (PT_EN_TEXT[trimmed]) return PT_EN_TEXT[trimmed];
    if (/^\d+\s+registros exibidos$/.test(trimmed)) return trimmed.replace('registros exibidos', 'records shown');
    if (/^\d+\s+pessoas$/.test(trimmed)) return trimmed.replace('pessoas', 'people');
    if (/^\d+h\s*\/\s*sem$/.test(trimmed)) return trimmed.replace('sem', 'wk');
    if (/^\d+h\/sem$/.test(trimmed)) return trimmed.replace('h/sem', 'h/wk');
    if (/^R\$\s*[\d.,]+\s*\/\s*mês$/.test(trimmed)) return trimmed.replace('/ mês', '/ month (BRL)').replace('/mês', '/month (BRL)');
    if (/^[\d.,]+\s+horas\/ano$/.test(trimmed)) return trimmed.replace('horas/ano', 'hours/yr');
    if (/^R\$\s*[\d.,]+\s+único$/.test(trimmed)) return trimmed.replace('único', '(BRL) one-time');
    if (trimmed === 'R$ 47/mês*') return 'R$ 47/month* (BRL)';
    if (/^\d+\s+registro\(s\)\s+exibido\(s\)$/.test(trimmed)) return trimmed.replace('registro(s) exibido(s)', 'record(s) shown');
    if (trimmed === 'Buscar por cliente ou código...') return 'Search by client or code...';
    return null;
  }

  function translateTextNodes(lang) {
    if (!document.body || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentNode;
      if (!parent || parent.nodeType !== 1) continue;
      var tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') continue;
      if (parent.closest && parent.closest('[data-i18n], [data-i18n-html], .ct4-lang-switch, #labs-products-grid, #labs-category-filters, #crud-table-body, #crud-count')) continue;

      if (originalTextMap && !originalTextMap.has(node)) {
        originalTextMap.set(node, node.nodeValue);
      }
      var orig = originalTextMap ? originalTextMap.get(node) : node.nodeValue;
      if (lang === 'en') {
        var trimmed = String(orig || '').replace(/\s+/g, ' ').trim();
        if (!trimmed) continue;
        var translated = mapDynamicPtToEn(trimmed);
        if (translated) {
          var lead = (orig.match(/^\s*/) || [''])[0];
          var trail = (orig.match(/\s*$/) || [''])[0];
          node.nodeValue = lead + translated + trail;
        }
      } else if (orig !== undefined) {
        node.nodeValue = orig;
      }
    }

    var optgroups = document.querySelectorAll('optgroup[label]');
    for (var g = 0; g < optgroups.length; g += 1) {
      var og = optgroups[g];
      if (!og.hasAttribute('data-i18n-label-pt')) og.setAttribute('data-i18n-label-pt', og.getAttribute('label') || '');
      var ogPt = og.getAttribute('data-i18n-label-pt');
      og.setAttribute('label', lang === 'en' && PT_EN_TEXT[ogPt] ? PT_EN_TEXT[ogPt] : ogPt);
    }

    var phEls = document.querySelectorAll('input[placeholder]:not([data-i18n-placeholder]), textarea[placeholder]:not([data-i18n-placeholder])');
    for (var p = 0; p < phEls.length; p += 1) {
      var pel = phEls[p];
      if (!pel.hasAttribute('data-i18n-ph-auto-pt')) pel.setAttribute('data-i18n-ph-auto-pt', pel.getAttribute('placeholder') || '');
      var phPt = pel.getAttribute('data-i18n-ph-auto-pt');
      var phEn = PT_EN_TEXT[phPt] || mapDynamicPtToEn(phPt);
      pel.setAttribute('placeholder', lang === 'en' && phEn ? phEn : phPt);
    }

    var ariaEls = document.querySelectorAll('[aria-label]:not([data-i18n-aria-label])');
    for (var ar = 0; ar < ariaEls.length; ar += 1) {
      var ael = ariaEls[ar];
      if (!ael.hasAttribute('data-i18n-aria-auto-pt')) ael.setAttribute('data-i18n-aria-auto-pt', ael.getAttribute('aria-label') || '');
      var ariaPt = ael.getAttribute('data-i18n-aria-auto-pt');
      if (lang === 'en') {
        var ariaEn = null;
        if (ariaPt === 'Links do rodapé') ariaEn = 'Footer links';
        else if (ariaPt === 'Garantias da ativação') ariaEn = 'Activation guarantees';
        else if (ariaPt === 'Abrir sacola de encomendas') ariaEn = 'Open order bag';
        else if (ariaPt === 'Filtros do catálogo') ariaEn = 'Catalog filters';
        else if (ariaPt === 'Categorias') ariaEn = 'Categories';
        else if (ariaPt === 'Catálogo de peças') ariaEn = 'Product catalog';
        else if (ariaPt === 'Navegação principal') ariaEn = 'Main navigation';
        else if (ariaPt === 'Control 4 Sistemas - Ir para o topo') ariaEn = 'Control 4 Sistemas - Back to top';
        else if (ariaPt === 'Filtrar por status') ariaEn = 'Filter by status';
        else if (ariaPt === 'Falar com a Control 4 Sistemas no WhatsApp') ariaEn = 'Chat with Control 4 Sistemas on WhatsApp';
        else if (ariaPt === 'Canal Oficial da Control 4 Sistemas no YouTube') ariaEn = 'Control 4 Sistemas Official YouTube Channel';
        else if (ariaPt === 'Modo Prévia Gratuita') ariaEn = 'Free Preview Mode';
        else if (ariaPt === 'Acompanhamento do pedido') ariaEn = 'Order tracking';
        else if (ariaPt === 'Buscar peça no catálogo') ariaEn = 'Search product in catalog';
        else if (ariaPt === 'Fechar sacola') ariaEn = 'Close bag';
        else if (ariaPt === 'Fechar modo admin') ariaEn = 'Close admin mode';
        else if (ariaPt === 'Seções do painel') ariaEn = 'Panel sections';
        else if (ariaPt === 'Ajuda rápida') ariaEn = 'Quick help';
        else if (ariaPt === 'Fechar ajuda') ariaEn = 'Close help';
        else if (ariaPt === 'Novidades da plataforma') ariaEn = 'Platform updates';
        else if (ariaPt === 'Fechar novidades') ariaEn = 'Close updates';
        else if (ariaPt === 'Sugerir melhoria') ariaEn = 'Suggest improvement';
        else if (ariaPt === 'Fechar sugestões') ariaEn = 'Close suggestions';
        else if (ariaPt === 'Fechar modal') ariaEn = 'Close modal';
        else if (ariaPt === 'Fechar') ariaEn = 'Close';
        else if (ariaPt === 'Imagem ampliada do produto') ariaEn = 'Enlarged product image';
        else if (ariaPt === 'Fechar imagem ampliada') ariaEn = 'Close enlarged image';
        else if (/^Alterar status do pedido\s+/.test(ariaPt)) ariaEn = ariaPt.replace('Alterar status do pedido', 'Change status of order');
        else if (/^Excluir pedido\s+/.test(ariaPt)) ariaEn = ariaPt.replace('Excluir pedido', 'Delete order');
        ael.setAttribute('aria-label', ariaEn || ariaPt);
      } else {
        ael.setAttribute('aria-label', ariaPt);
      }
    }
  }

  var LABS_CARDS_EN = {
    'sistema-por-audio': ['Custom System via Voice Note', 'Send a 1-min WhatsApp voice note explaining how you work and get your mobile panel ready in 24h.'],
    'vitrine-express': ['Vitrine Express', 'Digital catalog with WhatsApp orders, automatic Pix, and your own admin panel in 24h.'],
    'crm-estamparia': ['Print Shop CRM & Production', 'Quotes, artwork approval, production Kanban, and deadline tracking for print shops and custom goods.'],
    'controle-revendas': ['Reseller & Consignment Control', 'Track consignment bags, stock per reseller, settlements, and commissions without spreadsheets.'],
    'orcamento-express': ['Express Quote PDF + Pix', 'Quotes with auto-calculation, 50% Pix deposit, clean PDF, and 1-click WhatsApp send.'],
    'cardapio-qr': ['Table & Counter QR Menu', 'Digital menu with promos, printable QR sign, and organized WhatsApp orders.'],
    'agenda-express': ['Fast Service Schedule', 'Time slots, confirmed revenue, WhatsApp reminders, and printable daily schedule.'],
    'encomendas-express': ['Custom Orders & Deadlines', 'Track custom orders, deposit paid, remaining balance, and pickup alerts.'],
    'consignado-express': ['Commissions & Consignment Panel', 'Fast bag settlement, returned items, commission (%), and net balance on WhatsApp.'],
    'contratos-express': ['Contracts & Receipts Generator', 'Issue receipts, service contracts, and warranty terms in A4 PDF or WhatsApp.'],
    'calc-pro': ['Pro Pricing Calculator', 'Ideal price for Mercado Livre, Shopee, and your own store with fees, shipping, and real profit.'],
    'kit-balcao': ['Digital Counter Operations Kit', 'Cashier closing, Pix, cash, withdrawals, and shift notes sent to WhatsApp.'],
    'cofre-whatsapp': ['WhatsApp Scripts Vault', 'Ready-to-copy customer service, follow-up, and Pix payment reminders in 1 click.'],
    'imob-express': ['Real Estate & Brokers Showcase', 'Fast property portfolio for sale and rent with neighborhood/price filters and WhatsApp booking.'],
    'auto-vitrine': ['Pre-Owned Vehicles Catalog', 'Digital used-car inventory with year, mileage, transmission, price, and direct WhatsApp offers.'],
    'marmita-express': ['Pizzeria & Meal Prep System', 'Manage pizzas, daily meals, weekly combos, meal planner, and WhatsApp orders.'],
    'mensalidade-express': ['Tuition & Student Billing Control', 'Track student due dates, personal training, classes, and monthly plans with 1-click Pix reminders.'],
    'os-express': ['Work Order & Repair Shop', 'Log devices, reported issue, quote, bench status, and send the work order on WhatsApp.'],
    'obra-express': ['Construction & Renovation Control', 'Track project stages, materials, daily labor, and client payments without clunky spreadsheets.'],
    'estetica-agenda': ['Salon & Aesthetics System', 'Track appointments, package sessions, follow-ups, and automatic WhatsApp confirmations.'],
    'locacao-express': ['Apparel & Equipment Rental', 'Manage bookings, pickup/return dates, security deposit, and balance due with zero schedule conflicts.'],
    'financas-casal': ['Couple & SMB Financial Control', 'Organize shared expenses, simple small-business cash flow, goals, and monthly splits without spreadsheets.'],
    'crm-express': ['Simple CRM for Service Providers', 'Track leads, sent quotes, pending follow-ups, and closed deals on WhatsApp without a complex CRM.'],
    'estoque-express': ['Simple Inventory Control', 'Track stock in, stock out, minimum levels, and tied-up capital without confusing spreadsheets.'],
    'pagina-vendas-express': ['Express Sales Page', 'Structure your offer, benefits, guarantee, and checkout/WhatsApp CTA to sell in 24h.'],
    'proposta-express': ['Commercial Proposal Generator', 'Build proposals with scope, timeline, payment terms, and clean PDF to close bigger deals.'],
    'captura-leads-express': ['Lead Capture Page', 'Capture name, WhatsApp, and interest with a lead magnet or quick quote and receive organized leads.'],
    'kit-posts-express': ['Instagram Posts Kit', 'Organize post calendar, formats, hooks, and CTAs for Feed and Reels without writer’s block.'],
    'legendas-express': ['AI Caption Generator', 'Create and save persuasive captions with an opening hook, direct body, and CTA for Instagram & WhatsApp.'],
    'carrosseis-express': ['Ready Carousels Pack', 'Structure 5-to-7-slide carousels with a magnetic cover, clear flow, and high-converting closing slide.'],
    'link-bio-express': ['Link in Bio + QR Code', 'Centralize WhatsApp, catalog, address, and Pix key in one fast link with a printable QR sign.'],
    'cupons-express': ['Coupons & Promos System', 'Create discount codes, flash campaigns, minimum order rules, and send ready coupons on WhatsApp.'],
    'oficina-express': ['Auto Shop & Mechanics System', 'Track vehicles in the shop, license plate, parts, labor, and quote approvals on WhatsApp.'],
    'petshop-express': ['Pet Shop System', 'Organize grooming appointments, pet size, monthly packages, and ready-for-pickup alerts.'],
    'advocacia-express': ['Law Practice Kit', 'Manage consultations, legal fees, hearing deadlines, and case updates on WhatsApp.'],
    'curriculo-express': ['Resume & Portfolio Generator', 'Build a clean A4 PDF resume and professional presentation to send directly to recruiters.'],
    'certificado-express': ['Certificate Generator', 'Issue course, workshop, and event certificates with hours and A4 PDF in seconds.'],
    'sorteio-express': ['Raffle & Giveaway System', 'Organize raffle campaigns, numbers, participants, and transparent sharing on WhatsApp.'],
    'quiz-leads-express': ['Interactive Lead Quiz', 'Qualify leads with quick questions before opening WhatsApp to close more sales.'],
    'chatbot-express': ['WhatsApp Chatbot with Ready Flows', 'Structure self-service menus, keywords, and initial triage for WhatsApp Business.'],
    'metricas-express': ['Instagram Metrics Dashboard', 'Track reach, bio clicks, and leads from Instagram in a simple weekly view.'],
    'clube-templates': ['Templates Club', 'Ongoing library of ready templates. Recurring billing pending checkout setup.'],
    'prompts-express': ['AI Prompts Pack', 'Organized library of ready prompts by profession for support, sales, and content.'],
    'planilha-financeira-express': ['Smart Financial Spreadsheet + Due Alert', 'Cash flow, inflows, fixed/variable outflows, monthly goals, and due-date alerts for Excel & Google Sheets.'],
    'scripts-whatsapp-express': ['WhatsApp Scripts Bank', 'Ready scripts for first contact, quote delivery, follow-up, and reactivation.']
  };

  function translateLabsGrid(lang) {
    var grid = document.getElementById('labs-products-grid');
    if (!grid) return;
    var cards = grid.querySelectorAll('article[data-labs-category]');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var code = card.getAttribute('data-product-code') || '';
      var enCard = LABS_CARDS_EN[code];
      var h3 = card.querySelector('h3');
      var descP = card.querySelector('p.mt-2');
      if (h3) {
        if (!h3.hasAttribute('data-i18n-pt')) h3.setAttribute('data-i18n-pt', h3.textContent);
        h3.textContent = (lang === 'en' && enCard) ? enCard[0] : h3.getAttribute('data-i18n-pt');
      }
      if (descP) {
        if (!descP.hasAttribute('data-i18n-pt')) descP.setAttribute('data-i18n-pt', descP.textContent);
        descP.textContent = (lang === 'en' && enCard) ? enCard[1] : descP.getAttribute('data-i18n-pt');
      }
      var links = card.querySelectorAll('a');
      for (var l = 0; l < links.length; l += 1) {
        var a = links[l];
        if (!a.hasAttribute('data-i18n-pt')) a.setAttribute('data-i18n-pt', a.textContent);
        var ptTxt = a.getAttribute('data-i18n-pt') || '';
        if (lang === 'en') {
          if (ptTxt.indexOf('Ver Prévia') !== -1) a.textContent = 'View Preview';
          else if (ptTxt.indexOf('Testar Demonstração') !== -1) a.textContent = 'Try Demo';
          else if (ptTxt.indexOf('Testar Agora') !== -1) a.textContent = 'Try Now';
          else if (ptTxt.indexOf('Acesso Fundador') !== -1) a.textContent = 'Founder Access →';
          else if (ptTxt.indexOf('Pré-reserva') !== -1) a.textContent = 'Pre-Reserve →';
          else if (ptTxt.indexOf('Ver Modelos') !== -1) a.textContent = 'View Templates';
          else if (ptTxt.indexOf('Garantir Kit') !== -1) a.textContent = 'Get Kit →';
          else if (ptTxt.indexOf('Testar Grátis') !== -1) a.textContent = 'Try Free';
          else if (ptTxt.indexOf('Como Funciona') !== -1) a.textContent = 'How It Works';
          else if (ptTxt.indexOf('Ativar Agora') !== -1) a.textContent = 'Activate Now →';
          else if (ptTxt.indexOf('Ativar') !== -1) a.textContent = ptTxt.replace('Ativar', 'Activate');
        } else {
          a.textContent = ptTxt;
        }
      }
      var LABS_SPAN_MAP = {
        '🧪 Labs • Acesso Fundador': '🧪 Labs • Founder Access',
        '🧪 Labs • Vendas': '🧪 Labs • Sales',
        '🧪 Labs • Gestão': '🧪 Labs • Management',
        '🧪 Labs • Documentos': '🧪 Labs • Documents',
        '🧪 Labs • Balcão': '🧪 Labs • Counter',
        '🧪 Labs • Imóveis': '🧪 Labs • Real Estate',
        '🧪 Labs • Veículos': '🧪 Labs • Vehicles',
        '🧪 Labs • Food': '🧪 Labs • Food',
        '🧪 Labs • Assistência': '🧪 Labs • Repair & Support',
        '🧪 Labs • Obras': '🧪 Labs • Construction',
        '🧪 Labs • Estética': '🧪 Labs • Beauty & Aesthetics',
        '🧪 Labs • Locação': '🧪 Labs • Rentals',
        '🧪 Labs • Finanças': '🧪 Labs • Finance',
        '🧪 Labs • Prestadores': '🧪 Labs • Service Providers',
        '🧪 Labs • Estoque': '🧪 Labs • Inventory',
        '🧪 Labs • Propostas': '🧪 Labs • Proposals',
        '🧪 Labs • Leads': '🧪 Labs • Leads',
        '🧪 Labs • Social': '🧪 Labs • Social',
        '🧪 Labs • Copy': '🧪 Labs • Copy',
        '🧪 Labs • Conteúdo': '🧪 Labs • Content',
        '🧪 Labs • Bio & QR': '🧪 Labs • Bio & QR',
        '🧪 Labs • Promoções': '🧪 Labs • Promotions',
        '🧪 Labs • Oficina': '🧪 Labs • Auto Shop',
        '🧪 Labs • Pet Shop': '🧪 Labs • Pet Shop',
        '🧪 Labs • Advocacia': '🧪 Labs • Legal',
        '🧪 Labs • Carreira': '🧪 Labs • Career',
        '🧪 Labs • Certificados': '🧪 Labs • Certificates',
        '🧪 Labs • Campanhas': '🧪 Labs • Campaigns',
        '🧪 Labs • Quiz': '🧪 Labs • Quiz',
        '🧪 Labs • Automação': '🧪 Labs • Automation',
        '🧪 Labs • Métricas': '🧪 Labs • Metrics',
        '🧪 Labs • Assinatura': '🧪 Labs • Subscription',
        '📦 Kit Digital • IA': '📦 Digital Kit • AI',
        '📦 Kit Digital • Planilha': '📦 Digital Kit • Spreadsheet',
        '📦 Kit Digital • Scripts': '📦 Digital Kit • Scripts',
        '📦 Kit Digital • Guia': '📦 Digital Kit • Guide',
        '📦 Kit Digital • Notion': '📦 Digital Kit • Notion',
        '📦 Kit Digital • PDF A4': '📦 Digital Kit • PDF A4',
        'R$ 47/mês*': 'R$ 47/month* (BRL)'
      };
      var spans = card.querySelectorAll('span');
      for (var s = 0; s < spans.length; s += 1) {
        var sp = spans[s];
        if (sp.children.length > 0) continue;
        if (!sp.hasAttribute('data-i18n-pt')) sp.setAttribute('data-i18n-pt', sp.textContent);
        var spt = sp.getAttribute('data-i18n-pt') || '';
        var sptTrim = spt.replace(/\s+/g, ' ').trim();
        if (lang === 'en') {
          if (LABS_SPAN_MAP[sptTrim]) sp.textContent = LABS_SPAN_MAP[sptTrim];
          else if (spt.indexOf('Labs • Acesso Fundador') !== -1) sp.textContent = 'Labs • Founder Access';
          else if (spt.indexOf('Implantação Assistida') !== -1) sp.textContent = '🎙️ Assisted Setup';
          else if (spt.indexOf('Consolidado') !== -1) sp.textContent = '✓ Established';
          else if (/^R\$\s*\d+/.test(sptTrim) && spt.indexOf('(BRL)') === -1) sp.textContent = sptTrim.replace('/mês', '/month').replace('único', '(BRL) one-time');
        } else {
          sp.textContent = spt;
        }
      }
    }
    var filterBtns = document.querySelectorAll('#labs-category-filters button[data-filter]');
    for (var fb = 0; fb < filterBtns.length; fb += 1) {
      var btn = filterBtns[fb];
      if (!btn.hasAttribute('data-i18n-pt')) btn.setAttribute('data-i18n-pt', btn.textContent);
      var fpt = btn.getAttribute('data-i18n-pt') || '';
      var ftype = btn.getAttribute('data-filter');
      if (lang === 'en') {
        if (ftype === 'all') btn.textContent = fpt.replace('Todos', 'All');
        else if (ftype === 'vendas') btn.textContent = 'Sales & Service';
        else if (ftype === 'gestao') btn.textContent = 'Management & Production';
        else if (ftype === 'documentos') btn.textContent = 'Documents & Counter';
      } else {
        btn.textContent = fpt;
      }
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
      (header && header.querySelector('.header-inner')) ||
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

  function inferCtaLocation(el) {
    if (!el || !el.getAttribute) return 'page';
    var explicit = el.getAttribute('data-cta-location');
    if (explicit) return explicit;
    if (el.closest('header, #navbar')) return 'header';
    if (el.closest('footer')) return 'footer';
    if (el.closest('#hero')) return 'hero';
    if (el.closest('#pacotes-dor')) return 'card_produto';
    if (el.closest('#catalogo-completo')) return 'catalogo';
    if (el.closest('#novidades')) return 'novidades';
    if (el.closest('#ecossistema-labs')) return 'ecossistema';
    return 'page';
  }

  function trackCtaClick(destination, ctaText, ctaId, ctaLocation) {
    if (typeof root.gtag !== 'function') return;
    var label = String(ctaText || ctaId || destination || 'cta').slice(0, 120);
    var payload = {
      site: 'control4',
      page: (root.location && root.location.pathname) || '/',
      destination: String(destination || ctaId || ctaText || 'cta').slice(0, 200),
      cta_label: label,
      cta_location: String(ctaLocation || 'page').slice(0, 80)
    };
    if (ctaText) payload.cta_text = String(ctaText).slice(0, 120);
    if (ctaId) payload.cta_id = String(ctaId).slice(0, 100);
    root.gtag('event', 'cta_click', payload);
  }

  function initCtaTracking() {
    document.addEventListener('click', function (ev) {
      var target = ev.target && ev.target.closest
        ? ev.target.closest('a, button')
        : null;
      if (!target) return;
      var href = target.getAttribute('href') || '';
      var ctaId = target.getAttribute('data-cta') || target.getAttribute('data-checkout-plan') || target.id || '';
      var inPrimaryProductSection = Boolean(target.closest('#hero, #pacotes-dor, #catalogo-completo, #novidades, footer'));
      var isCheckoutOrCta =
        href.indexOf('pay.hotmart.com') !== -1 ||
        href.indexOf('go.hotmart.com') !== -1 ||
        href.indexOf('wa.me/') !== -1 ||
        href.indexOf('/testar') === 0 ||
        href.indexOf('/ativar') === 0 ||
        href.indexOf('/central-whatsapp') === 0 ||
        href.indexOf('/central-social') === 0 ||
        href.indexOf('/central-emails') === 0 ||
        href.indexOf('/diagnostico') === 0 ||
        href.indexOf('/comecar') === 0 ||
        href.indexOf('/sistema-por-audio') === 0 ||
        href.indexOf('/planilha-financeira-express') === 0 ||
        href.indexOf('/calc-pro') === 0 ||
        href.indexOf('/crm-express') === 0 ||
        href.indexOf('/estoque-express') === 0 ||
        href.indexOf('/vitrine-express') === 0 ||
        target.hasAttribute('data-cta') ||
        target.hasAttribute('data-checkout-plan') ||
        (inPrimaryProductSection && Boolean(href) && href !== '#');
      if (!isCheckoutOrCta) return;
      var ctaText = (target.textContent || target.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      var dest = href || ctaId || ctaText;
      var ctaLocation = inferCtaLocation(target);
      trackCtaClick(dest, ctaText, ctaId, ctaLocation);
    }, { capture: true, passive: true });
  }

  function initI18n() {
    mountSwitcher();
    applyLanguage(getInitialLang());
    initCtaTracking();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initI18n);
  } else {
    initI18n();
  }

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
