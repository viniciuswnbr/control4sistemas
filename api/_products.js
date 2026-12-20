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
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=sistema-por-audio&sck=sistema-por-audio',
    hotmartOfferCode: 'U109083161O',
    isLabs: false
  },
  'crm-estamparia': {
    code: 'crm-estamparia',
    name: 'CRM & Produção Estamparia',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=crm-estamparia&sck=crm-estamparia',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'controle-revendas': {
    code: 'controle-revendas',
    name: 'Controle de Revendas & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=controle-revendas&sck=controle-revendas',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'orcamento-express': {
    code: 'orcamento-express',
    name: 'Orçamento Express PDF + Pix',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/S108971490D?s1=orcamento-express&sck=orcamento-express',
    hotmartOfferCode: 'S108971490D',
    isLabs: true
  },
  'cardapio-qr': {
    code: 'cardapio-qr',
    name: 'Cardápio QR Code de Mesa & Balcão',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=cardapio-qr&sck=cardapio-qr',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'agenda-express': {
    code: 'agenda-express',
    name: 'Agenda Rápida de Serviços',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=agenda-express&sck=agenda-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'encomendas-express': {
    code: 'encomendas-express',
    name: 'Controle de Encomendas & Prazos',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=encomendas-express&sck=encomendas-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'consignado-express': {
    code: 'consignado-express',
    name: 'Painel de Comissões & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=consignado-express&sck=consignado-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'contratos-express': {
    code: 'contratos-express',
    name: 'Gerador de Contratos & Recibos',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/S108971490D?s1=contratos-express&sck=contratos-express',
    hotmartOfferCode: 'S108971490D',
    isLabs: true
  },
  'calc-pro': {
    code: 'calc-pro',
    name: 'Calculadora Pro de Marketplace & Precificação',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T109083135G?s1=calc-pro&sck=calc-pro',
    hotmartOfferCode: 'T109083135G',
    isLabs: true
  },
  'kit-balcao': {
    code: 'kit-balcao',
    name: 'Kit Operação Balcão Digital',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=kit-balcao&sck=kit-balcao',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'cofre-whatsapp': {
    code: 'cofre-whatsapp',
    name: 'Cofre de Scripts & Respostas WhatsApp',
    badge: 'Labs • Acesso Fundador',
    price: 47,
    checkoutUrl: 'https://pay.hotmart.com/E109083120U?s1=cofre-whatsapp&sck=cofre-whatsapp',
    hotmartOfferCode: 'E109083120U',
    isLabs: true
  },
  'imob-express': {
    code: 'imob-express',
    name: 'Vitrine de Imóveis & Corretores',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=imob-express&sck=imob-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'auto-vitrine': {
    code: 'auto-vitrine',
    name: 'Catálogo de Veículos & Seminovos',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=auto-vitrine&sck=auto-vitrine',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'marmita-express': {
    code: 'marmita-express',
    name: 'Sistema para Pizzaria, Marmitaria & Planejador',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=marmita-express&sck=marmita-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'mensalidade-express': {
    code: 'mensalidade-express',
    name: 'Controle de Mensalidades & Alunos',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=mensalidade-express&sck=mensalidade-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'os-express': {
    code: 'os-express',
    name: 'Ordem de Serviço & Assistência Técnica',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=os-express&sck=os-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'obra-express': {
    code: 'obra-express',
    name: 'Controle de Obras & Reformas',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=obra-express&sck=obra-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'estetica-agenda': {
    code: 'estetica-agenda',
    name: 'Sistema para Salão & Estética',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=estetica-agenda&sck=estetica-agenda',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'locacao-express': {
    code: 'locacao-express',
    name: 'Aluguel de Trajes, Festas & Equipamentos',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=locacao-express&sck=locacao-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'financas-casal': {
    code: 'financas-casal',
    name: 'Controle Financeiro Casal & PME',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=financas-casal&sck=financas-casal',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'crm-express': {
    code: 'crm-express',
    name: 'CRM Simples para Prestadores',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=crm-express&sck=crm-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'estoque-express': {
    code: 'estoque-express',
    name: 'Controle de Estoque Simples',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=estoque-express&sck=estoque-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'pagina-vendas-express': {
    code: 'pagina-vendas-express',
    name: 'Página de Vendas Express',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=pagina-vendas-express&sck=pagina-vendas-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'proposta-express': {
    code: 'proposta-express',
    name: 'Gerador de Propostas Comerciais',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/S108971490D?s1=proposta-express&sck=proposta-express',
    hotmartOfferCode: 'S108971490D',
    isLabs: true
  },
  'captura-leads-express': {
    code: 'captura-leads-express',
    name: 'Página de Captura de Leads Express',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/S108971490D?s1=captura-leads-express&sck=captura-leads-express',
    hotmartOfferCode: 'S108971490D',
    isLabs: true
  },
  'kit-posts-express': {
    code: 'kit-posts-express',
    name: 'Kit de Posts para Instagram Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=kit-posts-express&sck=kit-posts-express',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'legendas-express': {
    code: 'legendas-express',
    name: 'Gerador de Legendas com IA Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=legendas-express&sck=legendas-express',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'carrosseis-express': {
    code: 'carrosseis-express',
    name: 'Pack de Carrosséis Prontos Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=carrosseis-express&sck=carrosseis-express',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'link-bio-express': {
    code: 'link-bio-express',
    name: 'Link na Bio + QR Code Express',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T109083135G?s1=link-bio-express&sck=link-bio-express',
    hotmartOfferCode: 'T109083135G',
    isLabs: true
  },
  'cupons-express': {
    code: 'cupons-express',
    name: 'Sistema de Cupons & Promoções Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=cupons-express&sck=cupons-express',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'oficina-express': {
    code: 'oficina-express',
    name: 'Sistema para Oficina & Mecânica',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=oficina-express&sck=oficina-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'petshop-express': {
    code: 'petshop-express',
    name: 'Sistema para Pet Shop Express',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=petshop-express&sck=petshop-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'advocacia-express': {
    code: 'advocacia-express',
    name: 'Kit para Advocacia Express',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/U109083161O?s1=advocacia-express&sck=advocacia-express',
    hotmartOfferCode: 'U109083161O',
    isLabs: true
  },
  'curriculo-express': {
    code: 'curriculo-express',
    name: 'Gerador de Currículo & Portfólio Express',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T109083135G?s1=curriculo-express&sck=curriculo-express',
    hotmartOfferCode: 'T109083135G',
    isLabs: true
  },
  'certificado-express': {
    code: 'certificado-express',
    name: 'Gerador de Certificados Express',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/X109083145S?s1=certificado-express&sck=certificado-express',
    hotmartOfferCode: 'X109083145S',
    isLabs: true
  },
  'sorteio-express': {
    code: 'sorteio-express',
    name: 'Sistema de Sorteios Express',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T109083135G?s1=sorteio-express&sck=sorteio-express',
    hotmartOfferCode: 'T109083135G',
    isLabs: true
  },
  'quiz-leads-express': {
    code: 'quiz-leads-express',
    name: 'Quiz Interativo para Captar Leads',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/S108971490D?s1=quiz-leads-express&sck=quiz-leads-express',
    hotmartOfferCode: 'S108971490D',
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
    checkoutUrl: 'https://pay.hotmart.com/S108971490D?s1=metricas-express&sck=metricas-express',
    hotmartOfferCode: 'S108971490D',
    isLabs: true
  },
  'clube-templates': {
    code: 'clube-templates',
    name: 'Clube de Templates Express (Assinatura)',
    badge: 'Labs • Assinatura (Em Definição)',
    price: 47,
    checkoutUrl: 'https://pay.hotmart.com/E109083120U?s1=clube-templates&sck=clube-templates',
    hotmartOfferCode: 'E109083120U',
    isLabs: true
  },
  'prompts-express': {
    code: 'prompts-express',
    name: 'Pack de Prompts de IA por Profissão',
    badge: 'Kit Digital • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/N108891174P',
    hotmartOfferCode: '',
    isLabs: true
  },
  'planilha-financeira-express': {
    code: 'planilha-financeira-express',
    name: 'Planilha Financeira Inteligente Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/T108891225H',
    hotmartOfferCode: '',
    isLabs: true
  },
  'scripts-whatsapp-express': {
    code: 'scripts-whatsapp-express',
    name: 'Banco de Scripts de WhatsApp Express',
    badge: 'Kit Digital • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/K108891281X',
    hotmartOfferCode: '',
    isLabs: true
  }
};

const HOTMART_PRODUCT_ID = '9146140';
const HOTMART_CHECKOUT_BASE = 'https://pay.hotmart.com/T108789332B?checkoutMode=10';

const HOTMART_OFFER_TO_PRODUCTS = {
  // 5 Faixas Control4 Express (links oficiais)
  e109083120u: ['clube-templates', 'cofre-whatsapp'],
  t109083135g: ['calc-pro', 'link-bio-express', 'curriculo-express', 'sorteio-express'],
  x109083145s: ['kit-balcao', 'financas-casal', 'kit-posts-express', 'legendas-express', 'carrosseis-express', 'cupons-express', 'certificado-express'],
  s108971490d: ['orcamento-express', 'proposta-express', 'captura-leads-express', 'quiz-leads-express', 'metricas-express', 'contratos-express'],
  u109083161o: ['crm-estamparia', 'agenda-express', 'auto-vitrine', 'sistema-por-audio', 'crm-express', 'pagina-vendas-express', 'obra-express', 'oficina-express', 'advocacia-express', 'controle-revendas', 'cardapio-qr', 'encomendas-express', 'consignado-express', 'imob-express', 'marmita-express', 'mensalidade-express', 'os-express', 'estetica-agenda', 'locacao-express', 'estoque-express', 'petshop-express'],
  // Ofertas legadas (retrocompatibilidade)
  l07vdpwo: ['cofre-whatsapp'],
  '9sf8dtw1': ['calc-pro', 'link-bio-express', 'curriculo-express', 'sorteio-express'],
  pfnco99l: ['kit-balcao', 'financas-casal', 'kit-posts-express', 'legendas-express', 'carrosseis-express', 'cupons-express', 'certificado-express'],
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
  const base = (product && product.checkoutUrl) || HOTMART_CHECKOUT_BASE;
  const url = new URL(base);
  if (
    product &&
    product.hotmartOfferCode &&
    url.pathname.toUpperCase().includes('T108789332B') &&
    !url.searchParams.has('off')
  ) {
    url.searchParams.set('off', product.hotmartOfferCode);
  }
  if (opts.sck) {
    url.searchParams.set('sck', String(opts.sck).trim());
  } else if (!url.searchParams.has('sck') && product && product.code) {
    url.searchParams.set('sck', product.code);
  }
  if (opts.s1) {
    url.searchParams.set('s1', String(opts.s1).trim());
  } else if (!url.searchParams.has('s1') && product && product.code) {
    url.searchParams.set('s1', product.code);
  }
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
