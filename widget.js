(function () {
  'use strict';

  if (window.__ct4WidgetLoaded) return;
  window.__ct4WidgetLoaded = true;

  var scriptEl = document.currentScript;
  var attrSlug = scriptEl ? scriptEl.getAttribute('data-slug') : '';
  var attrWa = scriptEl ? scriptEl.getAttribute('data-whatsapp') : '';
  var attrBrand = scriptEl ? scriptEl.getAttribute('data-brand') : '';

  function detectSlug() {
    if (attrSlug) return attrSlug.trim().toLowerCase();
    var m = location.pathname.match(/\/loja\/([^/]+)/i);
    if (m && m[1]) return decodeURIComponent(m[1]).trim().toLowerCase();
    return 'atelie-fio-e-alma';
  }

  var slug = detectSlug();
  var STORE_PRESETS = {
    'atelie-fio-e-alma': {
      brand: 'Ateliê Fio & Alma',
      whatsapp: '5512988148993',
      faqs: [
        { q: 'Qual o prazo de produção?', a: 'Em média 7 a 12 dias úteis para peças sob encomenda.' },
        { q: 'Quais as formas de pagamento?', a: 'Pix sem taxas, cartão ou sinal de 50% na encomenda.' },
        { q: 'Fazem envio para todo o Brasil?', a: 'Sim! Enviamos pelos Correios ou entrega combinada no Vale do Paraíba.' }
      ]
    },
    'demo-pizzaria': {
      brand: 'Forno & Brasa Pizzaria',
      whatsapp: '5512988600746',
      faqs: [
        { q: 'Qual o tempo de entrega?', a: 'De 30 a 45 minutos para toda a região.' },
        { q: 'Horário de funcionamento?', a: 'Terça a Domingo, das 18h às 23h30.' },
        { q: 'Aceitam Pix e cartão na entrega?', a: 'Sim! Pix direto na chave da loja ou maquininha na entrega.' }
      ]
    },
    'demo-moda': {
      brand: 'Studio Bella Moda',
      whatsapp: '5512988600746',
      faqs: [
        { q: 'Qual o prazo de envio?', a: 'Despachamos em até 24h úteis após confirmação.' },
        { q: 'Posso trocar se não servir?', a: 'Sim, primeira troca gratuita em até 7 dias corridos.' },
        { q: 'Quais as formas de pagamento?', a: 'Pix com aprovação imediata ou cartão.' }
      ]
    },
    'demo-estetica': {
      brand: 'Espaço Lumina Estética',
      whatsapp: '5512988600746',
      faqs: [
        { q: 'Como funciona o agendamento?', a: 'Escolha o protocolo no catálogo e confirme dia/horário no WhatsApp.' },
        { q: 'Horário de atendimento?', a: 'Segunda a Sábado, das 09h às 19h com hora marcada.' },
        { q: 'Formas de pagamento?', a: 'Pix, cartão de débito/crédito ou pacotes mensais.' }
      ]
    }
  };

  var preset = STORE_PRESETS[slug] || {
    brand: attrBrand || 'Atendimento Online',
    whatsapp: attrWa || '5512988600746',
    faqs: [
      { q: 'Qual o prazo de entrega / atendimento?', a: 'Consulte nosso prazo atualizado direto pelo WhatsApp.' },
      { q: 'Quais as formas de pagamento?', a: 'Aceitamos Pix sem taxas e principais meios combinados no pedido.' },
      { q: 'Como finalizar meu pedido?', a: 'Monte seu carrinho ou clique abaixo para falar direto no WhatsApp.' }
    ]
  };

  var brandName = attrBrand || preset.brand;
  var waNumber = (attrWa || preset.whatsapp).replace(/\D/g, '');

  var style = document.createElement('style');
  style.textContent =
    '#ct4-widget-root{position:fixed;right:18px;bottom:78px;z-index:9990;font-family:Inter,system-ui,-apple-system,sans-serif;}' +
    '@media(min-width:768px){#ct4-widget-root{bottom:22px;right:22px;}}' +
    '#ct4-widget-btn{display:inline-flex;align-items:center;gap:8px;background:#0F172A;color:#fff;border:none;border-radius:999px;padding:11px 16px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 10px 25px rgba(15,23,42,.25);transition:transform .15s ease;}' +
    '#ct4-widget-btn:hover{transform:translateY(-2px);}' +
    '#ct4-widget-panel{position:absolute;right:0;bottom:54px;width:min(320px,calc(100vw - 32px));background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 20px 45px rgba(15,23,42,.2);overflow:hidden;display:none;}' +
    '#ct4-widget-panel.open{display:block;}' +
    '.ct4-w-head{background:#0F172A;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;}' +
    '.ct4-w-head strong{font-size:14px;display:block;}' +
    '.ct4-w-head span{font-size:11px;color:#94A3B8;}' +
    '.ct4-w-close{background:transparent;border:none;color:#CBD5E1;font-size:20px;cursor:pointer;line-height:1;}' +
    '.ct4-w-body{padding:12px;max-height:280px;overflow-y:auto;background:#F8FAFC;}' +
    '.ct4-w-faq{width:100%;text-align:left;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:9px 11px;margin-bottom:8px;cursor:pointer;font-size:12.5px;font-weight:600;color:#0F172A;}' +
    '.ct4-w-faq:hover{border-color:#0284C7;}' +
    '.ct4-w-ans{display:none;margin-top:6px;font-weight:400;color:#475569;font-size:12px;line-height:1.4;}' +
    '.ct4-w-faq.active .ct4-w-ans{display:block;}' +
    '.ct4-w-foot{padding:10px 12px;border-top:1px solid #E2E8F0;background:#fff;text-align:center;}' +
    '.ct4-w-wa{display:block;width:100%;background:#10B981;color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:10px;border-radius:10px;}' +
    '.ct4-w-wa:hover{background:#059669;}' +
    '.ct4-w-brand{display:block;margin-top:6px;font-size:10px;color:#94A3B8;text-decoration:none;}';
  document.head.appendChild(style);

  var isEnWidget = (function () {
    try {
      var qp = new URLSearchParams(location.search).get('lang');
      if (qp === 'en' || qp === 'pt') return qp === 'en';
      return localStorage.getItem('control4_lang') === 'en';
    } catch (_e) { return false; }
  })();
  var root = document.createElement('div');
  root.id = 'ct4-widget-root';
  root.innerHTML =
    '<div id="ct4-widget-panel" role="dialog" aria-label="' + (isEnWidget ? 'Quick support' : 'Atendimento rápido') + '">' +
      '<div class="ct4-w-head">' +
        '<div><strong>' + brandName + '</strong><span>' + (isEnWidget ? 'Quick questions &amp; WhatsApp' : 'Dúvidas rápidas &amp; WhatsApp') + '</span></div>' +
        '<button type="button" class="ct4-w-close" aria-label="' + (isEnWidget ? 'Close' : 'Fechar') + '">&times;</button>' +
      '</div>' +
      '<div class="ct4-w-body">' +
        preset.faqs.map(function (item) {
          return '<button type="button" class="ct4-w-faq">' + item.q + '<div class="ct4-w-ans">' + item.a + '</div></button>';
        }).join('') +
      '</div>' +
      '<div class="ct4-w-foot">' +
        '<a class="ct4-w-wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + waNumber + '?text=' + encodeURIComponent('Olá! Estava no catálogo da ' + brandName + ' e tenho uma dúvida.') + '">' + (isEnWidget ? '💬 Chat on WhatsApp' : '💬 Falar no WhatsApp') + '</a>' +
        '<a class="ct4-w-brand" href="https://control4sistemas.com.br/" target="_blank" rel="noopener">' + (isEnWidget ? 'Widget by Control 4 Sistemas' : 'Widget por Control 4 Sistemas') + '</a>' +
      '</div>' +
    '</div>' +
    '<button type="button" id="ct4-widget-btn" aria-expanded="false">' + (isEnWidget ? '💬 Questions?' : '💬 Dúvidas?') + '</button>';

  document.body.appendChild(root);

  var btn = document.getElementById('ct4-widget-btn');
  var panel = document.getElementById('ct4-widget-panel');
  var closeBtn = root.querySelector('.ct4-w-close');

  function togglePanel(force) {
    var isOpen = typeof force === 'boolean' ? force : !panel.classList.contains('open');
    panel.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  btn.addEventListener('click', function () { togglePanel(); });
  closeBtn.addEventListener('click', function () { togglePanel(false); });
  root.querySelectorAll('.ct4-w-faq').forEach(function (faqBtn) {
    faqBtn.addEventListener('click', function () {
      faqBtn.classList.toggle('active');
    });
  });
})();
