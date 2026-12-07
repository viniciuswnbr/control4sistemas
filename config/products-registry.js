(function (global) {
  'use strict';

  /**
   * Registro Central Multi-Produto da Control 4 Sistemas.
   * Fonte única para vitrine comercial, /ativar?produto={code} e telemetria.
   * Espelho serverless em api/_products.js.
   */
  var PRODUCTS = {
    'vitrine-express': {
      code: 'vitrine-express',
      name: 'Vitrine Express',
      badge: 'Consolidado',
      badgeTone: 'emerald',
      price: 397,
      priceFormatted: 'R$ 397',
      billing: 'Pagamento único • Sem taxa por venda',
      tagline: 'Catálogo digital com pedidos no WhatsApp, Pix automático e painel próprio em 24h.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B',
      hotmartOfferCode: 'T108789332B',
      testUrl: '/testar',
      activateUrl: '/ativar?produto=vitrine-express',
      ctaLabel: 'Ativar Vitrine Express',
      isLabs: false,
      deliverables: [
        'Loja publicada em control4sistemas.com.br/loja/sua-marca',
        'Painel Admin com PIN exclusivo + importador rápido de catálogo',
        'Pedidos estruturados direto no WhatsApp + QR Code Pix automático',
        'Garantia Hotmart 7 dias + zero comissão por venda'
      ]
    },
    'crm-estamparia': {
      code: 'crm-estamparia',
      name: 'CRM & Produção Estamparia',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Orçamentos, aprovação de arte, kanban de produção e controle de prazos para estamparias e personalizados.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/estamparia',
      activateUrl: '/ativar?produto=crm-estamparia',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Kanban visual de pedidos: Arte → Produção → Pronto → Entregue',
        'Cadastro de clientes, grades de tamanho, estampas e histórico',
        'Alertas de prazo de entrega e controle de sinal (50% / 100%)',
        'Acesso Fundador com atualizações prioritárias incluídas'
      ]
    },
    'controle-revendas': {
      code: 'controle-revendas',
      name: 'Controle de Revendas & Consignado',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle de sacolas consignadas, estoque por revendedora, acertos e comissões sem planilhas.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/portfolio/revenda-consignado.html',
      activateUrl: '/ativar?produto=controle-revendas',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Ficha individual por revendedora (saída, devolução e acerto)',
        'Cálculo automático de comissão e saldo a receber',
        'Resumo pronto para enviar no WhatsApp da revendedora',
        'Acesso Fundador com atualizações prioritárias incluídas'
      ]
    }
  };

  function getProduct(code) {
    var key = String(code || '').trim().toLowerCase();
    return PRODUCTS[key] || PRODUCTS['vitrine-express'];
  }

  function listProducts() {
    return Object.keys(PRODUCTS).map(function (k) {
      return PRODUCTS[k];
    });
  }

  global.CT4_PRODUCTS_REGISTRY = {
    PRODUCTS: PRODUCTS,
    DEFAULT_CODE: 'vitrine-express',
    get: getProduct,
    list: listProducts
  };
})(window);
