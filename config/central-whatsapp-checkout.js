(function (global) {
  'use strict';

  /**
   * Configuração dos links de checkout Hotmart da Central Multi-WhatsApp (v0.3.0).
   * Preencher com as URLs reais de pay.hotmart.com fornecidas pelo Shev.
   * Enquanto estiver vazio (''), o botão direciona para o WhatsApp comercial
   * com o plano selecionado pré-preenchido (sem inventar link Hotmart).
   */
  global.CENTRAL_WHATSAPP_CHECKOUT = {
    version: '0.3.0',
    // Exemplo: 'https://pay.hotmart.com/SEU_CODIGO?checkoutMode=10&off=...'
    setupMensalUrl: '',
    anual12MesesUrl: '',
    whatsappNumber: '5512988600746',
    onboardingVideoUrl: ''
  };
})(window);
