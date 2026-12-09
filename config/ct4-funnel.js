(function (global) {
  'use strict';

  /**
   * Configuração centralizada do funil self-service Vitrine Express (Control 4 Sistemas).
   * Substitua CHECKOUT_VITRINE_URL pelo link oficial do checkout (Kiwify / Hotmart / Mercado Pago).
   */
  global.CT4_FUNNEL = {
    CHECKOUT_VITRINE_URL: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=iz12wh6q',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_KIT_EBOOK_URL: '/ativar?produto=kit-ebook-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_PROMPTS_URL: '/ativar?produto=prompts-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_PLANILHA_FINANCEIRA_URL: '/ativar?produto=planilha-financeira-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_TEMPLATE_NOTION_URL: '/ativar?produto=template-notion-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_PLANNER_URL: '/ativar?produto=planner-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_SCRIPTS_WHATSAPP_URL: '/ativar?produto=scripts-whatsapp-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_DESAFIO_HABITOS_URL: '/ativar?produto=desafio-habitos-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_TRACKER_HABITOS_URL: '/ativar?produto=tracker-habitos-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_TREINO_CASA_URL: '/ativar?produto=treino-casa-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_DIARIO_SONO_URL: '/ativar?produto=diario-sono-express',
    // TODO: trocar pelo link pay.hotmart.com quando o produtor criar o produto
    CHECKOUT_MEDITACAO_URL: '/ativar?produto=meditacao-express',
    WHATSAPP_SUPPORT: '5512988600746',
    SITE_URL: 'https://control4sistemas.com.br',
    SUPABASE_URL: 'https://eyinimyrycqaafupkaaa.supabase.co',
    SUPABASE_ANON_KEY:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5aW5pbXlyeWNxYWFmdXBrYWFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTEzNjAsImV4cCI6MjExMDk2NzM2MH0.s8hXWZ7FEg8CF0gccz9_txft-2nui1bEX_NPosdHaZ4',
    getKitCheckoutUrl: function (code) {
      var map = {
        'kit-ebook-express': this.CHECKOUT_KIT_EBOOK_URL,
        'prompts-express': this.CHECKOUT_PROMPTS_URL,
        'planilha-financeira-express': this.CHECKOUT_PLANILHA_FINANCEIRA_URL,
        'template-notion-express': this.CHECKOUT_TEMPLATE_NOTION_URL,
        'planner-express': this.CHECKOUT_PLANNER_URL,
        'scripts-whatsapp-express': this.CHECKOUT_SCRIPTS_WHATSAPP_URL,
        'desafio-habitos-express': this.CHECKOUT_DESAFIO_HABITOS_URL,
        'tracker-habitos-express': this.CHECKOUT_TRACKER_HABITOS_URL,
        'treino-casa-express': this.CHECKOUT_TREINO_CASA_URL,
        'diario-sono-express': this.CHECKOUT_DIARIO_SONO_URL,
        'meditacao-express': this.CHECKOUT_MEDITACAO_URL
      };
      return map[String(code || '').trim().toLowerCase()] || '';
    },
    buildCheckoutUrl: function (opts) {
      var data = opts || {};
      var baseUrl = data.checkoutUrl || this.CHECKOUT_VITRINE_URL || 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=iz12wh6q';
      var params = new URLSearchParams();
      if (data.name) params.set('name', String(data.name).trim());
      if (data.email) params.set('email', String(data.email).trim().toLowerCase());
      var phoneDigits = String(data.phone || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
      if (phoneDigits) params.set('phonenumber', phoneDigits);
      var refCode =
        data.ref ||
        (global.CT4_REFERRAL && typeof global.CT4_REFERRAL.getRef === 'function' ? global.CT4_REFERRAL.getRef() : '');
      if (data.slug) {
        params.set('s1', String(data.slug).trim());
        params.set('sck', refCode ? 'ref_' + refCode : String(data.slug).trim());
      } else if (refCode) {
        params.set('sck', 'ref_' + refCode);
      }
      var utmSourceParams = new URLSearchParams(data.search || (global.location ? global.location.search : ''));
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'xcod'].forEach(function (key) {
        var val = utmSourceParams.get(key);
        if (val && !params.has(key)) {
          params.set(key, val);
        }
      });
      var separator = baseUrl.indexOf('?') !== -1 ? '&' : '?';
      return baseUrl + separator + params.toString();
    }
  };
})(window);
