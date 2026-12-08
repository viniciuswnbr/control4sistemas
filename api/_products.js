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
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=iz12wh6q',
    hotmartOfferCode: 'iz12wh6q',
    isLabs: false
  },
  'crm-estamparia': {
    code: 'crm-estamparia',
    name: 'CRM & Produção Estamparia',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'controle-revendas': {
    code: 'controle-revendas',
    name: 'Controle de Revendas & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'orcamento-express': {
    code: 'orcamento-express',
    name: 'Orçamento Express PDF + Pix',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=7reglh9l',
    hotmartOfferCode: '7reglh9l',
    isLabs: true
  },
  'cardapio-qr': {
    code: 'cardapio-qr',
    name: 'Cardápio QR Code de Mesa & Balcão',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'agenda-express': {
    code: 'agenda-express',
    name: 'Agenda Rápida de Serviços',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=9wdm2ev8',
    hotmartOfferCode: '9wdm2ev8',
    isLabs: true
  },
  'encomendas-express': {
    code: 'encomendas-express',
    name: 'Controle de Encomendas & Prazos',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'consignado-express': {
    code: 'consignado-express',
    name: 'Painel de Comissões & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
    hotmartOfferCode: 'a4hxo75s',
    isLabs: true
  },
  'contratos-express': {
    code: 'contratos-express',
    name: 'Gerador de Contratos & Recibos',
    badge: 'Labs • Acesso Fundador',
    price: 127,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=37n8ytlf',
    hotmartOfferCode: '37n8ytlf',
    isLabs: true
  },
  'calc-pro': {
    code: 'calc-pro',
    name: 'Calculadora Pro de Marketplace & Precificação',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=9sf8dtw1',
    hotmartOfferCode: '9sf8dtw1',
    isLabs: true
  },
  'kit-balcao': {
    code: 'kit-balcao',
    name: 'Kit Operação Balcão Digital',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=pfnco99l',
    hotmartOfferCode: 'pfnco99l',
    isLabs: true
  },
  'cofre-whatsapp': {
    code: 'cofre-whatsapp',
    name: 'Cofre de Scripts & Respostas WhatsApp',
    badge: 'Labs • Acesso Fundador',
    price: 37,
    checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=l07vdpwo',
    hotmartOfferCode: 'l07vdpwo',
    isLabs: true
  }
};

const HOTMART_PRODUCT_ID = '9146140';

const HOTMART_OFFER_TO_PRODUCTS = {
  l07vdpwo: ['cofre-whatsapp'],
  '9sf8dtw1': ['calc-pro'],
  pfnco99l: ['kit-balcao'],
  '37n8ytlf': ['contratos-express'],
  '7reglh9l': ['orcamento-express'],
  a4hxo75s: ['controle-revendas', 'cardapio-qr', 'encomendas-express', 'consignado-express'],
  '9wdm2ev8': ['crm-estamparia', 'agenda-express'],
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

module.exports = {
  PRODUCTS,
  DEFAULT_CODE: 'vitrine-express',
  HOTMART_PRODUCT_ID,
  HOTMART_OFFER_TO_PRODUCTS,
  getProduct,
  getProductByOfferCode,
  listProducts
};
