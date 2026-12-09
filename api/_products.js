'use strict';

/**
 * Espelho serverless do Registro Central Multi-Produto (config/products-registry.js).
 */
const PRODUCTS = {
  'vitrine-express': {
    code: 'vitrine-express',
    name: 'Vitrine Express',
    badge: 'Consolidado',
    price: 397,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=iz12wh6q',
    hotmartOfferCode: 'iz12wh6q',
    isLabs: false
  },
  'sistema-por-audio': {
    code: 'sistema-por-audio',
    name: 'Sistema Sob Medida por Áudio',
    badge: 'Implantação Assistida',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: false
  },
  'crm-estamparia': {
    code: 'crm-estamparia',
    name: 'CRM & Produção Estamparia',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'controle-revendas': {
    code: 'controle-revendas',
    name: 'Controle de Revendas & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'orcamento-express': {
    code: 'orcamento-express',
    name: 'Orçamento Express PDF + Pix',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
    hotmartOfferCode: '7reglh9l',
    isLabs: true
  },
  'cardapio-qr': {
    code: 'cardapio-qr',
    name: 'Cardápio QR Code de Mesa & Balcão',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'agenda-express': {
    code: 'agenda-express',
    name: 'Agenda Rápida de Serviços',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'encomendas-express': {
    code: 'encomendas-express',
    name: 'Controle de Encomendas & Prazos',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'consignado-express': {
    code: 'consignado-express',
    name: 'Painel de Comissões & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'contratos-express': {
    code: 'contratos-express',
    name: 'Gerador de Contratos & Recibos',
    badge: 'Labs • Acesso Fundador',
    price: 127,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=37n8ytlf',
    hotmartOfferCode: '37n8ytlf',
    isLabs: true
  },
  'calc-pro': {
    code: 'calc-pro',
    name: 'Calculadora Pro de Marketplace & Precificação',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'kit-balcao': {
    code: 'kit-balcao',
    name: 'Kit Operação Balcão Digital',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'cofre-whatsapp': {
    code: 'cofre-whatsapp',
    name: 'Cofre de Scripts & Respostas WhatsApp',
    badge: 'Labs • Acesso Fundador',
    price: 37,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=l07vdpwo',
    hotmartOfferCode: 'l07vdpwo',
    isLabs: true
  },
  'imob-express': {
    code: 'imob-express',
    name: 'Vitrine de Imóveis & Corretores',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'auto-vitrine': {
    code: 'auto-vitrine',
    name: 'Catálogo de Veículos & Seminovos',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'marmita-express': {
    code: 'marmita-express',
    name: 'Sistema para Pizzaria, Marmitaria & Planejador',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'mensalidade-express': {
    code: 'mensalidade-express',
    name: 'Controle de Mensalidades & Alunos',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'os-express': {
    code: 'os-express',
    name: 'Ordem de Serviço & Assistência Técnica',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'obra-express': {
    code: 'obra-express',
    name: 'Controle de Obras & Reformas',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'estetica-agenda': {
    code: 'estetica-agenda',
    name: 'Sistema para Salão & Estética',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'locacao-express': {
    code: 'locacao-express',
    name: 'Aluguel de Trajes, Festas & Equipamentos',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'financas-casal': {
    code: 'financas-casal',
    name: 'Controle Financeiro Casal & PME',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'crm-express': {
    code: 'crm-express',
    name: 'CRM Simples para Prestadores',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'estoque-express': {
    code: 'estoque-express',
    name: 'Controle de Estoque Simples',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'pagina-vendas-express': {
    code: 'pagina-vendas-express',
    name: 'Página de Vendas Express',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'proposta-express': {
    code: 'proposta-express',
    name: 'Gerador de Propostas Comerciais',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
    hotmartOfferCode: '7reglh9l',
    isLabs: true
  },
  'captura-leads-express': {
    code: 'captura-leads-express',
    name: 'Página de Captura de Leads Express',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
    hotmartOfferCode: '7reglh9l',
    isLabs: true
  },
  'kit-posts-express': {
    code: 'kit-posts-express',
    name: 'Kit de Posts para Instagram Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'legendas-express': {
    code: 'legendas-express',
    name: 'Gerador de Legendas com IA Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'carrosseis-express': {
    code: 'carrosseis-express',
    name: 'Pack de Carrosséis Prontos Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'link-bio-express': {
    code: 'link-bio-express',
    name: 'Link na Bio + QR Code Express',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'cupons-express': {
    code: 'cupons-express',
    name: 'Sistema de Cupons & Promoções Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'oficina-express': {
    code: 'oficina-express',
    name: 'Sistema para Oficina & Mecânica',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'petshop-express': {
    code: 'petshop-express',
    name: 'Sistema para Pet Shop Express',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'advocacia-express': {
    code: 'advocacia-express',
    name: 'Kit para Advocacia Express',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'curriculo-express': {
    code: 'curriculo-express',
    name: 'Gerador de Currículo & Portfólio Express',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'certificado-express': {
    code: 'certificado-express',
    name: 'Gerador de Certificados Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'sorteio-express': {
    code: 'sorteio-express',
    name: 'Sistema de Sorteios Express',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'quiz-leads-express': {
    code: 'quiz-leads-express',
    name: 'Quiz Interativo para Captar Leads',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
    hotmartOfferCode: '7reglh9l',
    isLabs: true
  },
  'chatbot-express': {
    code: 'chatbot-express',
    name: 'Chatbot de WhatsApp com Fluxos Prontos',
    badge: 'Labs • Pré-reserva Fundador',
    price: 297,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'metricas-express': {
    code: 'metricas-express',
    name: 'Dashboard de Métricas do Instagram Express',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
    hotmartOfferCode: '7reglh9l',
    isLabs: true
  },
  'clube-templates': {
    code: 'clube-templates',
    name: 'Clube de Templates Express (Assinatura)',
    badge: 'Labs • Assinatura (Em Definição)',
    price: 47,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'kit-ebook-express': {
    code: 'kit-ebook-express',
    name: 'Kit E-book + Planner Express',
    badge: 'Kit Digital • Pré-reserva',
    price: 47,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'prompts-express': {
    code: 'prompts-express',
    name: 'Pack de Prompts de IA por Profissão',
    badge: 'Kit Digital • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'planilha-financeira-express': {
    code: 'planilha-financeira-express',
    name: 'Planilha Financeira Inteligente Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'template-notion-express': {
    code: 'template-notion-express',
    name: 'Template Notion Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'planner-express': {
    code: 'planner-express',
    name: 'Planner Digital Imprimível Express',
    badge: 'Kit Digital • Pré-reserva',
    price: 47,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'scripts-whatsapp-express': {
    code: 'scripts-whatsapp-express',
    name: 'Banco de Scripts de WhatsApp Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'desafio-habitos-express': {
    code: 'desafio-habitos-express',
    name: 'Desafio de Hábitos 21/30 Dias Express',
    badge: 'Kit Digital • Pré-reserva',
    price: 47,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'tracker-habitos-express': {
    code: 'tracker-habitos-express',
    name: 'Tracker de Hábitos e Humor Express',
    badge: 'Kit Digital • Pré-reserva',
    price: 47,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'treino-casa-express': {
    code: 'treino-casa-express',
    name: 'Plano de Treino em Casa Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'diario-sono-express': {
    code: 'diario-sono-express',
    name: 'Diário de Sono e Ansiedade Express',
    badge: 'Kit Digital • Pré-reserva',
    price: 47,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'meditacao-express': {
    code: 'meditacao-express',
    name: 'Pack de Meditações Guiadas Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  }
};

const HOTMART_PRODUCT_ID = '9146140';
const HOTMART_CHECKOUT_BASE = 'https://pay.hotmart.com/T108789332B?checkoutMode=10';

const HOTMART_OFFER_TO_PRODUCTS = {
  l07vdpwo: ['cofre-whatsapp'],
  '9sf8dtw1': ['calc-pro', 'link-bio-express', 'curriculo-express', 'sorteio-express', 'planilha-financeira-express', 'template-notion-express', 'treino-casa-express', 'meditacao-express'],
  pfnco99l: ['kit-balcao', 'financas-casal', 'kit-posts-express', 'legendas-express', 'carrosseis-express', 'cupons-express', 'certificado-express', 'prompts-express', 'scripts-whatsapp-express'],
  '37n8ytlf': ['contratos-express'],
  '7reglh9l': ['orcamento-express', 'proposta-express', 'captura-leads-express', 'quiz-leads-express', 'metricas-express'],
  a4hxo75s: [
    'controle-revendas',
    'cardapio-qr',
    'encomendas-express',
    'consignado-express',
    'marmita-express',
    'mensalidade-express',
    'os-express',
    'locacao-express',
    'estoque-express',
    'imob-express',
    'estetica-agenda',
    'petshop-express'
  ],
  '9wdm2ev8': ['crm-estamparia', 'agenda-express', 'auto-vitrine', 'sistema-por-audio', 'crm-express', 'pagina-vendas-express', 'obra-express', 'oficina-express', 'advocacia-express'],
  iz12wh6q: ['vitrine-express'],
  t108789332b: ['vitrine-express']
};

function getProduct(code) {
  const key = String(code || '').trim().toLowerCase();
  return PRODUCTS[key] || PRODUCTS['vitrine-express'];
}

function getProductByOfferCode(offerCode, preferredCode) {
  const normalizedOffer = String(offerCode || '').trim().toLowerCase();
  const normalizedPreferred = String(preferredCode || '').trim().toLowerCase();
  const candidates = HOTMART_OFFER_TO_PRODUCTS[normalizedOffer];

  if (Array.isArray(candidates) && candidates.length > 0) {
    if (normalizedPreferred && candidates.includes(normalizedPreferred)) {
      return getProduct(normalizedPreferred);
    }
    return getProduct(candidates[0]);
  }

  return getProduct(normalizedPreferred || 'vitrine-express');
}

function listProducts() {
  return Object.values(PRODUCTS);
}

function buildCheckoutUrl(code, opts = {}) {
  const product = getProduct(code);
  const url = new URL(HOTMART_CHECKOUT_BASE);
  if (product.hotmartOfferCode) {
    url.searchParams.set('off', product.hotmartOfferCode);
  }
  if (opts.sck) url.searchParams.set('sck', String(opts.sck).trim());
  if (opts.s1) url.searchParams.set('s1', String(opts.s1).trim());
  if (opts.name) url.searchParams.set('name', String(opts.name).trim());
  if (opts.email) url.searchParams.set('email', String(opts.email).trim().toLowerCase());
  const rawPhone = opts.phone || opts.phonenumber || '';
  const phoneDigits = String(rawPhone).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (phoneDigits) {
    url.searchParams.set('phonenumber', phoneDigits);
    url.searchParams.set('phone', phoneDigits);
  }
  return url.toString();
}

module.exports = {
  PRODUCTS,
  DEFAULT_CODE: 'vitrine-express',
  HOTMART_PRODUCT_ID,
  HOTMART_CHECKOUT_BASE,
  HOTMART_OFFER_TO_PRODUCTS,
  getProduct,
  getProductByOfferCode,
  listProducts,
  buildCheckoutUrl
};
