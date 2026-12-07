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
