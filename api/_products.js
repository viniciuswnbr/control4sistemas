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
    checkoutUrl: 'https://pay.hotmart.com/T108789332B',
    hotmartOfferCode: 'T108789332B',
    isLabs: false
  },
  'crm-estamparia': {
    code: 'crm-estamparia',
    name: 'CRM & Produção Estamparia',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'controle-revendas': {
    code: 'controle-revendas',
    name: 'Controle de Revendas & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'orcamento-express': {
    code: 'orcamento-express',
    name: 'Orçamento Express PDF + Pix',
    badge: 'Labs • Acesso Fundador',
    price: 147,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'cardapio-qr': {
    code: 'cardapio-qr',
    name: 'Cardápio QR Code de Mesa & Balcão',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'agenda-express': {
    code: 'agenda-express',
    name: 'Agenda Rápida de Serviços',
    badge: 'Labs • Acesso Fundador',
    price: 247,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'encomendas-express': {
    code: 'encomendas-express',
    name: 'Controle de Encomendas & Prazos',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'consignado-express': {
    code: 'consignado-express',
    name: 'Painel de Comissões & Consignado',
    badge: 'Labs • Acesso Fundador',
    price: 197,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'contratos-express': {
    code: 'contratos-express',
    name: 'Gerador de Contratos & Recibos',
    badge: 'Labs • Acesso Fundador',
    price: 127,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'calc-pro': {
    code: 'calc-pro',
    name: 'Calculadora Pro de Marketplace & Precificação',
    badge: 'Labs • Acesso Fundador',
    price: 67,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'kit-balcao': {
    code: 'kit-balcao',
    name: 'Kit Operação Balcão Digital',
    badge: 'Labs • Acesso Fundador',
    price: 97,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  },
  'cofre-whatsapp': {
    code: 'cofre-whatsapp',
    name: 'Cofre de Scripts & Respostas WhatsApp',
    badge: 'Labs • Acesso Fundador',
    price: 37,
    checkoutUrl: '',
    hotmartOfferCode: '',
    isLabs: true
  }
};

function getProduct(code) {
  const key = String(code || '').trim().toLowerCase();
  return PRODUCTS[key] || PRODUCTS['vitrine-express'];
}

function listProducts() {
  return Object.values(PRODUCTS);
}

module.exports = {
  PRODUCTS,
  DEFAULT_CODE: 'vitrine-express',
  getProduct,
  listProducts
};
