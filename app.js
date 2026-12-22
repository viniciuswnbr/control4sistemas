/**
 * Control 4 Sistemas — Frontend Controller Modular
 * - Rastreamento UTM (sessionStorage) & registrarConversao()
 * - Botão Flutuante de WhatsApp Inteligente (IntersectionObserver)
 * - Menu Mobile & Ano Atual
 * - Demonstração interativa de CRUD
 * - Calculadora de Prejuízo com Planilhas
 * - FAQ Comercial Accordion
 * - Formulário de Orçamento -> WhatsApp Juliana + /obrigado
 * - Calculadora de Comissão (parceiros.html)
 * - Calculadora de Margem e Precificação (calculadora-margem.html)
 */

(function () {
  'use strict';

  const WHATSAPP_BUDGET_NUMBER = '5512988600746';
  const CORPORATE_EMAIL = 'contato@control4sistemas.com.br';
  const UTM_STORAGE_KEY = 'c4_utm_source';

  /* -------------------------------------------------------------------------
   * 0. RASTREAMENTO UTM & CONVERSÃO GLOBAL
   * ------------------------------------------------------------------------- */
  function captureUtmSource() {
    try {
      const params = new URLSearchParams(window.location.search);
      const utmSource = params.get('utm_source');
      if (utmSource && utmSource.trim()) {
        sessionStorage.setItem(UTM_STORAGE_KEY, utmSource.trim());
      }
      return sessionStorage.getItem(UTM_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  }

  function getUtmSource() {
    try {
      return sessionStorage.getItem(UTM_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  }

  function buildWhatsAppUrl(message) {
    const utmSource = getUtmSource();
    const finalMessage = utmSource
      ? `${message}\n\n[Origem: ${utmSource}]`
      : message;
    return `https://wa.me/${WHATSAPP_BUDGET_NUMBER}?text=${encodeURIComponent(finalMessage)}`;
  }

  const activeUtm = captureUtmSource();

  function isConfirmedLeadOrigin(origem) {
    return /^(contato_formulario|contato_whatsapp|whatsapp_flutuante_|diagnostico_.*wa|diagnostico_whatsapp|obrigado_reabrir_whatsapp|parceiros_whatsapp)/.test(String(origem || ''));
  }

  // Sobrescreve/expõe registrarConversao globalmente com suporte a UTM
  // generate_lead só dispara em envio de formulário confirmado ou clique de WhatsApp confirmado.
  window.registrarConversao = function registrarConversao(origem) {
    const utmSource = getUtmSource() || 'direto';
    const labelComUtm = `${origem} | utm:${utmSource}`;

    if (isConfirmedLeadOrigin(origem) && typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', {
        event_category: 'contato',
        event_label: labelComUtm,
        utm_source: utmSource,
      });
    }

    if (typeof window.clarity === 'function') {
      window.clarity('set', 'lead_origem', origem);
      window.clarity('set', 'utm_source', utmSource);
      window.clarity('event', 'clique_orcamento');
    }
  };

  window.c4BuildWhatsAppUrl = buildWhatsAppUrl;

  // Atualiza links estáticos de WhatsApp com UTM caso exista na sessão
  if (activeUtm) {
    document.querySelectorAll('a[data-wa-base-msg]').forEach((anchor) => {
      const baseMsg = anchor.getAttribute('data-wa-base-msg');
      if (baseMsg) {
        anchor.href = buildWhatsAppUrl(baseMsg);
      }
    });
  }

  // Inicializa ícones Lucide e ano atual
  if (window.lucide) {
    window.lucide.createIcons();
  }

  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------------------------------------------------------------
   * 1. MENU MOBILE
   * ------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function toggleMobileMenu(forceClose = false) {
    if (!mobileMenu || !mobileMenuBtn) return;
    const isHidden = mobileMenu.classList.contains('hidden');
    const shouldOpen = forceClose ? false : isHidden;

    mobileMenu.classList.toggle('hidden', !shouldOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(shouldOpen));

    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', shouldOpen);
      iconClose.classList.toggle('hidden', !shouldOpen);
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => toggleMobileMenu());
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(true));
  });

  /* -------------------------------------------------------------------------
   * 2. BOTÃO FLUTUANTE DE WHATSAPP INTELIGENTE (INTERSECTION OBSERVER)
   * ------------------------------------------------------------------------- */
  const waFloatBtn = document.getElementById('wa-float-btn');
  const waFloatLabel = document.getElementById('wa-float-label');

  const WA_CONTEXT_MAP = {
    hero: {
      label: 'Orçamento Sob Medida',
      msg: 'Olá Juliana! Vi o site da Control 4 Sistemas e gostaria de solicitar um orçamento para um sistema sob medida.',
    },
    metricas: {
      label: 'Reduzir Retrabalho',
      msg: 'Olá Juliana! Quero entender como reduzir o retrabalho operacional na minha empresa com um sistema da Control 4.',
    },
    'calculadora-prejuizo': {
      label: 'Eliminar Prejuízo',
      msg: 'Olá Juliana! Usei a calculadora de planilhas no site e quero eliminar o retrabalho operacional da minha equipe.',
    },
    comparativo: {
      label: 'Sair das Planilhas',
      msg: 'Olá Juliana! Vi o comparativo de Planilhas vs. Sistema Sob Medida e quero avaliar a migração para minha empresa.',
    },
    bases: {
      label: 'Bases Customizáveis',
      msg: 'Olá Juliana! Tenho interesse em uma das Bases Prontas Customizáveis da Control 4 Sistemas.',
    },
    projetos: {
      label: 'Portfólio & Estoque V1',
      msg: 'Olá Juliana! Estava vendo o portfólio de sistemas (Pedidos, Estoque, O.S.) e quero saber como adaptar para minha empresa.',
    },
    servicos: {
      label: 'Serviços Estratégicos',
      msg: 'Olá Juliana! Gostaria de informações sobre os Serviços Estratégicos (Auditoria, B2B Express ou CTO Sob Demanda).',
    },
    'para-quem': {
      label: 'Avaliar Meu Cenário',
      msg: 'Olá Juliana! Quero avaliar se um sistema sob medida da Control 4 faz sentido para o momento da minha empresa.',
    },
    faq: {
      label: 'Tirar Dúvidas',
      msg: 'Olá Juliana! Estava lendo o FAQ e gostaria de tirar uma dúvida sobre prazo, código ou integrações.',
    },
    contato: {
      label: 'Falar com Juliana',
      msg: 'Olá Juliana! Quero solicitar um orçamento personalizado para minha empresa.',
    },
  };

  let currentWaContext = 'hero';

  function updateFloatingWhatsApp(sectionId) {
    if (!waFloatBtn) return;
    if (waFloatBtn.getAttribute('data-wa-locked') === 'true') return;
    const ctx = WA_CONTEXT_MAP[sectionId];
    if (!ctx) return;

    currentWaContext = sectionId;
    waFloatBtn.href = buildWhatsAppUrl(ctx.msg);
    if (waFloatLabel) {
      waFloatLabel.textContent = ctx.label;
    }
  }

  if (waFloatBtn) {
    const isLocked = waFloatBtn.getAttribute('data-wa-locked') === 'true';
    const defaultMsg = waFloatBtn.getAttribute('data-wa-default');
    if (!isLocked) {
      if (defaultMsg) {
        waFloatBtn.href = buildWhatsAppUrl(defaultMsg);
      } else {
        updateFloatingWhatsApp('hero');
      }
    }

    waFloatBtn.addEventListener('click', () => {
      window.registrarConversao(`whatsapp_flutuante_${currentWaContext}`);
    });

    const observedSections = document.querySelectorAll('section[data-wa-section]');
    if (observedSections.length > 0 && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          let topCandidate = null;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!topCandidate || entry.intersectionRatio > topCandidate.intersectionRatio) {
                topCandidate = entry;
              }
            }
          });
          if (topCandidate) {
            const id = topCandidate.target.getAttribute('data-wa-section') || topCandidate.target.id;
            updateFloatingWhatsApp(id);
          }
        },
        {
          root: null,
          rootMargin: '-25% 0px -45% 0px',
          threshold: [0.1, 0.35, 0.6],
        }
      );

      observedSections.forEach((sec) => observer.observe(sec));
    }
  }

  /* -------------------------------------------------------------------------
   * 3. DEMONSTRAÇÃO INTERATIVA DE CRUD (GESTÃO DE PEDIDOS)
   * ------------------------------------------------------------------------- */
  const crudTableBody = document.getElementById('crud-table-body');
  const crudSearch = document.getElementById('crud-search');
  const crudFilter = document.getElementById('crud-filter');
  const crudAddBtn = document.getElementById('crud-add-btn');
  const crudCount = document.getElementById('crud-count');

  const STATUS_CYCLE = ['Pago', 'Pendente', 'Em Análise'];

  const sampleRecords = [
    { id: 1042, cliente: 'Distribuidora Vale', valor: 'R$ 4.850,00', status: 'Pago' },
    { id: 1043, cliente: 'Comercial Horizonte', valor: 'R$ 2.190,00', status: 'Pendente' },
    { id: 1044, cliente: 'Indústria Paulista', valor: 'R$ 9.400,00', status: 'Em Análise' },
  ];

  const EXTRA_CLIENTS = [
    { cliente: 'Mercado Central', valor: 'R$ 1.750,00', status: 'Pendente' },
    { cliente: 'Transportadora Sul', valor: 'R$ 6.320,00', status: 'Pago' },
    { cliente: 'Clínica São José', valor: 'R$ 3.100,00', status: 'Em Análise' },
  ];
  let extraIndex = 0;

  function getStatusBadgeClass(status) {
    if (status === 'Pago') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Pendente') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-sky-50 text-sky-700 border-sky-200';
  }

  function translateCrudStatus(status) {
    if (!window.Control4I18n || window.Control4I18n.getLanguage() !== 'en') return status;
    if (status === 'Pago') return 'Paid';
    if (status === 'Pendente') return 'Pending';
    if (status === 'Em Análise') return 'In Review';
    return status;
  }

  function renderCrudTable() {
    if (!crudTableBody) return;

    const query = (crudSearch ? crudSearch.value : '').trim().toLowerCase();
    const statusFilter = crudFilter ? crudFilter.value : 'todos';

    const filtered = sampleRecords.filter((item) => {
      const matchesText =
        item.cliente.toLowerCase().includes(query) || String(item.id).includes(query);
      const matchesStatus = statusFilter === 'todos' || item.status === statusFilter;
      return matchesText && matchesStatus;
    });

    if (filtered.length === 0) {
      var isEnEmpty = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
      crudTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="py-6 text-center text-slate-400 font-mono">
            ${isEnEmpty ? 'No records found.' : 'Nenhum registro encontrado.'}
          </td>
        </tr>
      `;
    } else {
      crudTableBody.innerHTML = filtered
        .map(
          (item) => `
          <tr class="hover:bg-slate-50/80 transition-colors">
            <td class="py-2.5 px-3 font-mono text-slate-500">#${item.id}</td>
            <td class="py-2.5 px-3 font-medium text-slate-800">${item.cliente}</td>
            <td class="py-2.5 px-3 font-mono text-slate-700">${item.valor}</td>
            <td class="py-2.5 px-3">
              <span class="inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(item.status)}">
                ${translateCrudStatus(item.status)}
              </span>
            </td>
            <td class="py-2.5 px-3 text-right whitespace-nowrap">
              <button
                type="button"
                data-action="toggle-status"
                data-id="${item.id}"
                class="inline-flex items-center justify-center rounded p-1 text-slate-500 hover:bg-sky-50 hover:text-sky-600 transition-colors cursor-pointer"
                title="${(window.Control4I18n && window.Control4I18n.getLanguage() === 'en') ? 'Change status' : 'Alterar status'}"
                aria-label="${(window.Control4I18n && window.Control4I18n.getLanguage() === 'en') ? 'Change status of order' : 'Alterar status do pedido'} ${item.id}"
              >
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
              <button
                type="button"
                data-action="delete"
                data-id="${item.id}"
                class="inline-flex items-center justify-center rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer ml-1"
                title="${(window.Control4I18n && window.Control4I18n.getLanguage() === 'en') ? 'Delete record' : 'Excluir registro'}"
                aria-label="${(window.Control4I18n && window.Control4I18n.getLanguage() === 'en') ? 'Delete order' : 'Excluir pedido'} ${item.id}"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </td>
          </tr>
        `
        )
        .join('');
    }

    if (crudCount) {
      var isEnCrud = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
      crudCount.textContent = isEnCrud
        ? `${filtered.length} record(s) shown`
        : `${filtered.length} registro(s) exibido(s)`;
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function trackDemoTableInteraction() {
    if (typeof window.clarity === 'function') {
      window.clarity('event', 'interacao_demo_tabela');
    }
  }

  if (crudTableBody) {
    renderCrudTable();

    if (window.Control4I18n && typeof window.Control4I18n.onLanguageChange === 'function') {
      window.Control4I18n.onLanguageChange(renderCrudTable);
    }

    if (crudSearch) crudSearch.addEventListener('input', renderCrudTable);
    if (crudFilter) crudFilter.addEventListener('change', renderCrudTable);

    if (crudAddBtn) {
      crudAddBtn.addEventListener('click', () => {
        const nextId = sampleRecords.length
          ? Math.max(...sampleRecords.map((r) => r.id)) + 1
          : 1045;
        const template = EXTRA_CLIENTS[extraIndex % EXTRA_CLIENTS.length];
        extraIndex += 1;

        sampleRecords.unshift({
          id: nextId,
          cliente: template.cliente,
          valor: template.valor,
          status: template.status,
        });
        renderCrudTable();
        trackDemoTableInteraction();
      });
    }

    crudTableBody.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;

      const id = Number(btn.getAttribute('data-id'));
      const action = btn.getAttribute('data-action');
      const index = sampleRecords.findIndex((r) => r.id === id);
      if (index === -1) return;

      if (action === 'toggle-status') {
        const currentStatus = sampleRecords[index].status;
        const nextIdx = (STATUS_CYCLE.indexOf(currentStatus) + 1) % STATUS_CYCLE.length;
        sampleRecords[index].status = STATUS_CYCLE[nextIdx];
        renderCrudTable();
        trackDemoTableInteraction();
      } else if (action === 'delete') {
        sampleRecords.splice(index, 1);
        renderCrudTable();
        trackDemoTableInteraction();
      }
    });
  }

  /* -------------------------------------------------------------------------
   * 4. CALCULADORA DE PREJUÍZO COM PLANILHAS (INDEX.HTML)
   * ------------------------------------------------------------------------- */
  const sliderFuncionarios = document.getElementById('calc-funcionarios');
  const sliderHoras = document.getElementById('calc-horas');
  const labelFuncionarios = document.getElementById('calc-funcionarios-val');
  const labelHoras = document.getElementById('calc-horas-val');
  const outPrejuizoAnual = document.getElementById('calc-prejuizo-anual');
  const outPrejuizoMensal = document.getElementById('calc-prejuizo-mensal');
  const outHorasAno = document.getElementById('calc-horas-ano');
  const btnEliminarPrejuizo = document.getElementById('calc-eliminar-btn');

  function formatBRL(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value);
  }

  function formatBRLDetailed(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  const CUSTO_HORA_MEDIO_BRL = 45; // Custo hora médio com encargos B2B
  const SEMANAS_ANO = 52;

  function updateLossCalculator() {
    if (!sliderFuncionarios || !sliderHoras) return;

    const funcionarios = Number(sliderFuncionarios.value) || 1;
    const horasSemana = Number(sliderHoras.value) || 1;

    const horasAno = funcionarios * horasSemana * SEMANAS_ANO;
    const custoAnual = horasAno * CUSTO_HORA_MEDIO_BRL;
    const custoMensal = custoAnual / 12;

    if (labelFuncionarios) {
      labelFuncionarios.textContent = `${funcionarios} ${funcionarios === 1 ? 'pessoa' : 'pessoas'}`;
    }
    if (labelHoras) {
      labelHoras.textContent = `${horasSemana}h / sem`;
    }
    if (outPrejuizoAnual) {
      outPrejuizoAnual.textContent = formatBRL(custoAnual);
    }
    if (outPrejuizoMensal) {
      outPrejuizoMensal.textContent = `${formatBRL(custoMensal)} / mês`;
    }
    if (outHorasAno) {
      outHorasAno.textContent = `${horasAno.toLocaleString('pt-BR')} horas/ano`;
    }

    return { funcionarios, horasSemana, custoAnual, horasAno };
  }

  if (sliderFuncionarios && sliderHoras) {
    updateLossCalculator();
    sliderFuncionarios.addEventListener('input', updateLossCalculator);
    sliderHoras.addEventListener('input', updateLossCalculator);

    if (btnEliminarPrejuizo) {
      btnEliminarPrejuizo.addEventListener('click', () => {
        const stats = updateLossCalculator();

        const desafioField = document.getElementById('desafio');
        if (desafioField && stats) {
          desafioField.value = `Temos ${stats.funcionarios} pessoa(s) gastando cerca de ${stats.horasSemana}h/semana em planilhas (estimativa de ${formatBRL(stats.custoAnual)}/ano perdidos). Queremos automatizar esse processo.`;
        }
      });
    }
  }

  /* -------------------------------------------------------------------------
   * 5. FAQ COMERCIAL ACCORDION
   * ------------------------------------------------------------------------- */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      const isExpanded = btn.getAttribute('aria-expanded') === 'true';

      // Fecha outros itens abertos para manter interface limpa
      faqTriggers.forEach((otherBtn) => {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          const otherPanelId = otherBtn.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) otherPanel.classList.add('hidden');
          const otherIcon = otherBtn.querySelector('.faq-chevron');
          if (otherIcon) otherIcon.classList.remove('rotate-180');
        }
      });

      btn.setAttribute('aria-expanded', String(!isExpanded));
      panel.classList.toggle('hidden', isExpanded);
      const chevron = btn.querySelector('.faq-chevron');
      if (chevron) {
        chevron.classList.toggle('rotate-180', !isExpanded);
      }
    });
  });

  /* -------------------------------------------------------------------------
   * 6. CÓPIA RÁPIDA DE E-MAIL CORPORATIVO
   * ------------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailLabel = document.getElementById('copy-email-label');

  if (copyEmailBtn && copyEmailLabel) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(CORPORATE_EMAIL);
        copyEmailLabel.textContent = 'Copiado!';
        setTimeout(() => {
          copyEmailLabel.textContent = 'Copiar';
        }, 2000);
      } catch {
        copyEmailLabel.textContent = CORPORATE_EMAIL;
      }
    });
  }

  /* -------------------------------------------------------------------------
   * 7. MÁSCARA DE WHATSAPP, VALIDAÇÃO DO FORMULÁRIO E REDIRECT /OBRIGADO
   * ------------------------------------------------------------------------- */
  const form = document.getElementById('lead-form');
  const whatsappInput = document.getElementById('whatsapp');
  const feedbackBox = document.getElementById('form-feedback');

  function formatPhoneBR(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  if (whatsappInput) {
    whatsappInput.addEventListener('input', (event) => {
      event.target.value = formatPhoneBR(event.target.value);
    });
  }

  function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.querySelector(`.error-msg[data-for="${fieldId}"]`);
    if (!input || !errorEl) return;

    if (message) {
      input.classList.add('input-error');
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    } else {
      input.classList.remove('input-error');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }

  function validateForm() {
    const nome = document.getElementById('nome').value.trim();
    const empresa = document.getElementById('empresa').value.trim();
    const whatsappDigits = document.getElementById('whatsapp').value.replace(/\D/g, '');
    const desafio = document.getElementById('desafio').value.trim();

    let isValid = true;

    if (nome.length < 2) {
      setFieldError('nome', 'Informe seu nome.');
      isValid = false;
    } else {
      setFieldError('nome', '');
    }

    if (empresa.length < 2) {
      setFieldError('empresa', 'Informe sua empresa.');
      isValid = false;
    } else {
      setFieldError('empresa', '');
    }

    if (whatsappDigits.length < 10 || whatsappDigits.length > 11) {
      setFieldError('whatsapp', 'Informe um WhatsApp válido com DDD.');
      isValid = false;
    } else {
      setFieldError('whatsapp', '');
    }

    if (desafio.length < 10) {
      setFieldError('desafio', 'Descreva brevemente o que deseja controlar.');
      isValid = false;
    } else {
      setFieldError('desafio', '');
    }

    return {
      isValid,
      nome,
      empresa,
      whatsapp: document.getElementById('whatsapp').value.trim(),
      desafio,
    };
  }

  if (form) {
    ['nome', 'empresa', 'whatsapp', 'desafio'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => setFieldError(id, ''));
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const { isValid, nome, empresa, whatsapp, desafio } = validateForm();
      if (!isValid) return;

      const structuredMessage = [
        '*[ORÇAMENTO - CONTROL 4 SISTEMAS]*',
        '',
        `*Nome:* ${nome}`,
        `*Empresa:* ${empresa}`,
        `*WhatsApp:* ${whatsapp}`,
        '*Necessidade:*',
        desafio,
        '',
        '_Enviado via control4sistemas.com.br_',
      ].join('\n');

      const whatsappUrl = buildWhatsAppUrl(structuredMessage);

      if (feedbackBox) {
        feedbackBox.innerHTML = `
          <div class="font-semibold text-emerald-700">Mensagem pronta para a Juliana!</div>
          <p class="mt-1 text-xs text-slate-600">
            Abrindo o WhatsApp (+55 12 98860-0746) e redirecionando para os próximos passos...
            <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="underline text-sky-600 font-semibold">Clique aqui caso não abra</a>.
          </p>
        `;
        feedbackBox.classList.remove('hidden');
      }

      window.registrarConversao('contato_formulario');
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      setTimeout(() => {
        window.location.href = '/obrigado';
      }, 900);
    });
  }

  /* -------------------------------------------------------------------------
   * 8. CALCULADORA DE COMISSÃO (PARCEIROS.HTML)
   * ------------------------------------------------------------------------- */
  const parceirosClientes = document.getElementById('parceiros-clientes');
  const parceirosTicket = document.getElementById('parceiros-ticket');

  function updateParceirosCalc() {
    if (!parceirosClientes || !parceirosTicket) return;

    const clientes = Number(parceirosClientes.value) || 1;
    const ticketSetup = Number(parceirosTicket.value) || 5000;

    // Modelo transparente: 15% no setup + R$ 150/mês de recorrência por cliente ativo
    const comissaoSetup = clientes * (ticketSetup * 0.15);
    const recorrenciaMensal = clientes * 150;
    const ganhoAnual = comissaoSetup + recorrenciaMensal * 12;

    const elClientesVal = document.getElementById('parceiros-clientes-val');
    const elTicketVal = document.getElementById('parceiros-ticket-val');
    const elSetupOut = document.getElementById('parceiros-setup-total');
    const elRecorrenteMesOut = document.getElementById('parceiros-recorrente-mes');
    const elAnualOut = document.getElementById('parceiros-ganho-anual');
    const waBtn = document.getElementById('parceiros-wa-btn');

    if (elClientesVal) elClientesVal.textContent = `${clientes} ${clientes === 1 ? 'cliente' : 'clientes'}`;
    if (elTicketVal) elTicketVal.textContent = formatBRL(ticketSetup);
    if (elSetupOut) elSetupOut.textContent = formatBRL(comissaoSetup);
    if (elRecorrenteMesOut) elRecorrenteMesOut.textContent = `${formatBRL(recorrenciaMensal)} / mês`;
    if (elAnualOut) elAnualOut.textContent = formatBRL(ganhoAnual);

    if (waBtn) {
      const msg = `Olá Juliana! Quero me cadastrar no Programa de Parceiros da Control 4 Sistemas. Simulei ${clientes} indicação(ões) com ticket médio de ${formatBRL(ticketSetup)}.`;
      waBtn.href = buildWhatsAppUrl(msg);
    }
  }

  if (parceirosClientes && parceirosTicket) {
    updateParceirosCalc();
    parceirosClientes.addEventListener('input', updateParceirosCalc);
    parceirosTicket.addEventListener('input', updateParceirosCalc);
  }

  /* -------------------------------------------------------------------------
   * 9. CALCULADORA DE PRECIFICAÇÃO E MARGEM (CALCULADORA-MARGEM.HTML)
   * ------------------------------------------------------------------------- */
  const mCusto = document.getElementById('margem-custo');
  const mVariaveis = document.getElementById('margem-variaveis');
  const mImpostos = document.getElementById('margem-impostos');
  const mTaxas = document.getElementById('margem-taxas');
  const mLucro = document.getElementById('margem-lucro');

  function updateMargemCalc() {
    if (!mCusto || !mVariaveis || !mImpostos || !mTaxas || !mLucro) return;

    const custoBase = Math.max(0, Number(mCusto.value) || 0);
    const custoVariavel = Math.max(0, Number(mVariaveis.value) || 0);
    const impostosPct = Math.max(0, Number(mImpostos.value) || 0);
    const taxasPct = Math.max(0, Number(mTaxas.value) || 0);
    const margemDesejadaPct = Math.max(0, Number(mLucro.value) || 0);

    const custoTotal = custoBase + custoVariavel;
    const somaPercentuais = impostosPct + taxasPct + margemDesejadaPct;

    const warningEl = document.getElementById('margem-warning');
    const outPreco = document.getElementById('margem-preco-venda');
    const outLucro = document.getElementById('margem-lucro-valor');
    const outMarkup = document.getElementById('margem-markup');
    const outImpostosTaxas = document.getElementById('margem-impostos-valor');

    const barCusto = document.getElementById('bar-custo');
    const barTaxas = document.getElementById('bar-taxas');
    const barLucro = document.getElementById('bar-lucro');

    if (somaPercentuais >= 100) {
      if (warningEl) warningEl.classList.remove('hidden');
      if (outPreco) outPreco.textContent = 'Inválido';
      if (outLucro) outLucro.textContent = 'R$ 0,00';
      if (outMarkup) outMarkup.textContent = '0%';
      if (outImpostosTaxas) outImpostosTaxas.textContent = 'R$ 0,00';
      return;
    }

    if (warningEl) warningEl.classList.add('hidden');

    const divisor = 1 - somaPercentuais / 100;
    const precoVenda = custoTotal / divisor;
    const valorImpostosTaxas = precoVenda * ((impostosPct + taxasPct) / 100);
    const lucroLiquido = precoVenda * (margemDesejadaPct / 100);
    const markupPct = custoTotal > 0 ? ((precoVenda - custoTotal) / custoTotal) * 100 : 0;

    if (outPreco) outPreco.textContent = formatBRLDetailed(precoVenda);
    if (outLucro) outLucro.textContent = formatBRLDetailed(lucroLiquido);
    if (outMarkup) outMarkup.textContent = `${markupPct.toFixed(1).replace('.', ',')}%`;
    if (outImpostosTaxas) outImpostosTaxas.textContent = formatBRLDetailed(valorImpostosTaxas);

    if (precoVenda > 0 && barCusto && barTaxas && barLucro) {
      const pctCusto = (custoTotal / precoVenda) * 100;
      const pctTaxas = impostosPct + taxasPct;
      const pctLucro = margemDesejadaPct;
      barCusto.style.width = `${pctCusto.toFixed(1)}%`;
      barTaxas.style.width = `${pctTaxas.toFixed(1)}%`;
      barLucro.style.width = `${pctLucro.toFixed(1)}%`;
    }
  }

  if (mCusto && mVariaveis && mImpostos && mTaxas && mLucro) {
    updateMargemCalc();
    [mCusto, mVariaveis, mImpostos, mTaxas, mLucro].forEach((input) => {
      input.addEventListener('input', updateMargemCalc);
    });
  }

  /* -------------------------------------------------------------------------
   * 10. RASTREAMENTO DE PROFUNDIDADE DE SCROLL (25%, 50%, 75%, 90%)
   * ------------------------------------------------------------------------- */
  (function initScrollDepthTracking() {
    const thresholds = [25, 50, 75, 90];
    const fired = new Set();
    let ticking = false;

    function checkScrollDepth() {
      ticking = false;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const maxScroll = docEl.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;

      const percent = Math.min(100, Math.round((scrollTop / maxScroll) * 100));

      thresholds.forEach((t) => {
        if (percent >= t && !fired.has(t)) {
          fired.add(t);
          if (typeof window.gtag === 'function') {
            window.gtag('event', 'scroll_depth', { percent: t });
          }
        }
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(checkScrollDepth);
        }
      },
      { passive: true }
    );
  })();

  /* -------------------------------------------------------------------------
   * 11. RASTREAMENTO DE CLIQUE NOS 8 CARDS DO PORTFÓLIO (HOME)
   * ------------------------------------------------------------------------- */
  document.querySelectorAll('a[data-portfolio-system]').forEach((link) => {
    link.addEventListener('click', () => {
      const systemName = link.getAttribute('data-portfolio-system') || '';
      const slug = link.getAttribute('data-portfolio-slug') || '';

      if (typeof window.gtag === 'function' && systemName) {
        window.gtag('event', 'select_portfolio_system', {
          system_name: systemName,
        });
      }
      if (typeof window.clarity === 'function' && slug) {
        window.clarity('event', 'clique_sistema_' + slug);
      }
    });
  });

  /* -------------------------------------------------------------------------
   * 12. BANNER DISCRETO DE AVISO DE COOKIES / LGPD (PRIMEIRA VISITA)
   * ------------------------------------------------------------------------- */
  (function initLgpdBanner() {
    const LGPD_KEY = 'c4_lgpd_consent';
    try {
      if (localStorage.getItem(LGPD_KEY) === 'accepted') return;
    } catch {
      return;
    }

    const banner = document.createElement('aside');
    banner.id = 'c4-lgpd-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Aviso de Privacidade e Cookies');
    banner.className =
      'fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-30 rounded-xl border border-slate-200 bg-white/95 backdrop-blur-md p-4 shadow-lg text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center gap-3';

    banner.innerHTML = `
      <p class="leading-relaxed flex-1">
        Utilizamos cookies e métricas anônimas (GA4 e Clarity) para melhorar sua experiência. Ao continuar, você concorda com nossa
        <a href="/privacidade" class="text-sky-600 underline hover:text-sky-700 font-medium">Política de Privacidade</a>.
      </p>
      <button
        type="button"
        id="c4-lgpd-accept"
        class="shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
      >
        Entendi
      </button>
    `;

    document.body.appendChild(banner);

    const acceptBtn = document.getElementById('c4-lgpd-accept');
    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => {
        try {
          localStorage.setItem(LGPD_KEY, 'accepted');
        } catch {
          // ignore storage errors
        }
        banner.remove();
      });
    }
  })();

  /* -------------------------------------------------------------------------
   * 13. TESTADOR INSTANTÂNEO DE PRÉVIA (HOME /#testar E /testar)
   * ------------------------------------------------------------------------- */
  (function initInstantPreviewForm() {
    const form = document.getElementById('instant-preview-form');
    if (!form) return;

    const nameInput = document.getElementById('preview-store-name');
    const slugInput = document.getElementById('preview-store-slug');
    const slugStatusEl = document.getElementById('preview-slug-status');
    const slugSuggestionsEl = document.getElementById('preview-slug-suggestions');
    const segmentInput = document.getElementById('preview-store-segment');
    const whatsInput = document.getElementById('preview-store-whats');
    const errorEl = document.getElementById('instant-preview-error');
    const importBannerEl = document.getElementById('preview-import-banner');
    const importBannerTextEl = document.getElementById('preview-import-banner-text');

    const step1El = document.getElementById('preview-step-1');
    const step2El = document.getElementById('preview-step-2');
    const step3El = document.getElementById('preview-step-3');
    const nextStep1Btn = document.getElementById('preview-next-step1-btn');
    const backStep2Btn = document.getElementById('preview-back-step2-btn');
    const isMultiStep = Boolean(step1El && step2El && step3El);

    const funnel = window.CT4_FUNNEL || {};
    const SUPABASE_URL = funnel.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
    const SUPABASE_ANON_KEY = funnel.SUPABASE_ANON_KEY || '';
    let slugEditedManually = false;
    let slugAvailable = true;
    let slugCheckTimer = null;

    function slugify(text) {
      return String(text || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
    }

    function setPreviewSlugStatus(msg, tone) {
      if (!slugStatusEl) return;
      slugStatusEl.textContent = msg;
      slugStatusEl.className = 'mt-1.5 text-xs';
      if (tone === 'ok') slugStatusEl.classList.add('text-emerald-400');
      else if (tone === 'err') slugStatusEl.classList.add('text-rose-400');
      else slugStatusEl.classList.add('text-slate-400');
    }

    function checkPreviewSlug(slug) {
      if (slugSuggestionsEl) {
        slugSuggestionsEl.innerHTML = '';
        slugSuggestionsEl.classList.add('hidden');
      }
      if (!slug || slug.length < 3) {
        slugAvailable = false;
        setPreviewSlugStatus('Use pelo menos 3 caracteres (letras, números e hífen).', 'err');
        return Promise.resolve(false);
      }
      if (slug.indexOf('demo-') === 0 || slug === 'atelie-fio-e-alma') {
        slugAvailable = false;
        setPreviewSlugStatus('Esse endereço é reservado. Escolha outro nome.', 'err');
        return Promise.resolve(false);
      }
      if (!SUPABASE_ANON_KEY) {
        slugAvailable = true;
        setPreviewSlugStatus('✓ Link pronto: /loja/' + slug, 'ok');
        return Promise.resolve(true);
      }
      setPreviewSlugStatus('Verificando disponibilidade...', 'muted');
      return fetch(
        `${SUPABASE_URL}/rest/v1/store_tenants?select=slug&slug=eq.${encodeURIComponent(slug)}&limit=1`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
      )
        .then((r) => (r.ok ? r.json() : []))
        .then((rows) => {
          if (Array.isArray(rows) && rows.length > 0) {
            slugAvailable = false;
            setPreviewSlugStatus('Este endereço já está em uso. Tente outra variação:', 'err');
            if (slugSuggestionsEl) {
              ['oficial', 'delivery', 'online'].forEach((suf) => {
                const cand = `${slug.slice(0, 38)}-${suf}`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 text-xs font-mono text-emerald-300 cursor-pointer';
                btn.textContent = cand;
                btn.addEventListener('click', () => {
                  if (slugInput) slugInput.value = cand;
                  slugEditedManually = true;
                  checkPreviewSlug(cand);
                });
                slugSuggestionsEl.appendChild(btn);
              });
              slugSuggestionsEl.classList.remove('hidden');
            }
            return false;
          }
          slugAvailable = true;
          var isEnSlug = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
          setPreviewSlugStatus(
            isEnSlug
              ? ('✓ Address available! Your store will be at /loja/' + slug)
              : ('✓ Endereço disponível! Sua loja ficará em /loja/' + slug),
            'ok'
          );
          return true;
        })
        .catch(() => {
          slugAvailable = true;
          var isEnSlugErr = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
          setPreviewSlugStatus(
            isEnSlugErr ? ('Address ready: /loja/' + slug) : ('Endereço pronto: /loja/' + slug),
            'muted'
          );
          return true;
        });
    }

    function setStep(stepNum) {
      if (!isMultiStep) return;
      [step1El, step2El, step3El].forEach((el, idx) => {
        if (el) el.classList.toggle('hidden', idx + 1 !== stepNum);
      });
      [1, 2, 3].forEach((n) => {
        const pill = document.getElementById(`step-pill-${n}`);
        const label = document.getElementById(`step-label-${n}`);
        if (pill) {
          pill.className = n <= stepNum
            ? 'inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold'
            : 'inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-slate-400 text-xs font-extrabold';
        }
        if (label) {
          label.className = n <= stepNum ? 'text-xs font-semibold text-white' : 'text-xs font-semibold text-slate-400';
        }
      });
      if (errorEl) errorEl.classList.add('hidden');
    }

    if (nameInput && slugInput) {
      nameInput.addEventListener('input', () => {
        if (!slugEditedManually) {
          const generated = slugify(nameInput.value);
          slugInput.value = generated;
          if (slugCheckTimer) clearTimeout(slugCheckTimer);
          slugCheckTimer = setTimeout(() => checkPreviewSlug(generated), 320);
        }
      });
      slugInput.addEventListener('input', () => {
        slugEditedManually = true;
        const clean = String(slugInput.value || '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+/, '')
          .replace(/-{2,}/g, '-')
          .slice(0, 48);
        slugInput.value = clean;
        if (slugCheckTimer) clearTimeout(slugCheckTimer);
        slugCheckTimer = setTimeout(() => checkPreviewSlug(slugify(clean)), 320);
      });
    }

    if (nextStep1Btn) {
      nextStep1Btn.addEventListener('click', async () => {
        const nome = (nameInput ? nameInput.value : '').trim();
        const slugVal = slugify((slugInput ? slugInput.value : '') || nome);
        if (slugInput && !slugInput.value) slugInput.value = slugVal;
        if (errorEl) errorEl.classList.add('hidden');
        if (nome.length < 2) {
          if (errorEl) {
            errorEl.textContent = 'Informe o nome da sua loja para continuar.';
            errorEl.classList.remove('hidden');
          }
          if (nameInput) nameInput.focus();
          return;
        }
        const ok = await checkPreviewSlug(slugVal);
        if (!ok) {
          if (errorEl) {
            errorEl.textContent = 'Escolha um link disponível para sua loja antes de continuar.';
            errorEl.classList.remove('hidden');
          }
          return;
        }
        setStep(2);
        if (whatsInput) whatsInput.focus();
      });
    }

    if (backStep2Btn) {
      backStep2Btn.addEventListener('click', () => setStep(1));
    }

    const urlParams = new URLSearchParams(window.location.search);
    const origemParam = (urlParams.get('origem') || '').trim().toLowerCase();
    const nomeUrlParam = (urlParams.get('nome') || '').trim();
    const produtoParam = (urlParams.get('produto') || '').trim().toLowerCase();
    const nichoParam = (urlParams.get('nicho') || '').trim().toLowerCase();
    const autoseedParam = urlParams.get('autoseed') === '1';

    if (nomeUrlParam && nameInput && !nameInput.value) {
      nameInput.value = nomeUrlParam;
    }

    const productSeeds = window.CT4_PRODUCT_SEEDS || {};
    const activeProductSeed = produtoParam && productSeeds[produtoParam] ? productSeeds[produtoParam] : null;
    const effectiveNiche = nichoParam || (activeProductSeed ? activeProductSeed.defaultNiche : '');

    function getPreviewProductPrice(code) {
      const targetCode = code || 'vitrine-express';
      const registry = window.CT4_PRODUCTS_REGISTRY;
      const prod = registry && typeof registry.get === 'function' ? registry.get(targetCode) : null;
      const ptPrice = (prod && prod.priceFormatted) ? prod.priceFormatted : 'R$ 397';
      const i18n = window.Control4I18n;
      const priceText = i18n && typeof i18n.getProductField === 'function'
        ? i18n.getProductField(targetCode, 'priceFormatted', ptPrice)
        : ptPrice;
      const nameText = i18n && typeof i18n.getProductField === 'function'
        ? i18n.getProductField(targetCode, 'name', (prod && prod.name) || 'Vitrine Express')
        : ((prod && prod.name) || 'Vitrine Express');
      return { priceText: priceText, nameText: nameText };
    }

    function updateTestarActivateButtons() {
      const i18n = window.Control4I18n;
      const isEn = i18n && i18n.getLanguage() === 'en';
      const activeCode = produtoParam || 'vitrine-express';
      const info = getPreviewProductPrice(activeCode);
      const officialBtn = document.getElementById('preview-activate-official-btn');
      if (officialBtn) {
        officialBtn.textContent = isEn
          ? `🚀 Activate Official Link Now (${info.priceText})`
          : `🚀 Ativar Link Oficial Agora (${info.priceText})`;
      }
      const ctxActivateBtn = document.getElementById('product-context-activate-cta');
      if (ctxActivateBtn) {
        ctxActivateBtn.textContent = isEn
          ? `🚀 Activate ${info.nameText} (${info.priceText})`
          : `🚀 Ativar ${info.nameText} (${info.priceText})`;
      }
    }

    updateTestarActivateButtons();
    if (window.Control4I18n && typeof window.Control4I18n.onLanguageChange === 'function') {
      window.Control4I18n.onLanguageChange(updateTestarActivateButtons);
    }

    if (effectiveNiche && segmentInput) {
      const hasOption = Array.from(segmentInput.options).some((opt) => opt.value === effectiveNiche);
      if (hasOption) {
        segmentInput.value = effectiveNiche;
      }
    }

    if (activeProductSeed) {
      const ctxCard = document.getElementById('product-context-preview');
      const ctxIcon = document.getElementById('product-context-icon');
      const ctxBadge = document.getElementById('product-context-badge');
      const ctxTitle = document.getElementById('product-context-title');
      const ctxSubtitle = document.getElementById('product-context-subtitle');
      const ctxItems = document.getElementById('product-context-items');
      const ctxActivate = document.getElementById('product-context-activate-cta');
      const pal = activeProductSeed.palette || {};

      if (ctxCard) {
        ctxCard.style.backgroundColor = pal.bg || 'rgba(16,185,129,0.08)';
        ctxCard.style.borderColor = pal.border || 'rgba(16,185,129,0.35)';
        ctxCard.classList.remove('hidden');
      }
      if (ctxIcon && activeProductSeed.svgIcon) {
        ctxIcon.innerHTML = activeProductSeed.svgIcon;
      }
      if (ctxBadge) {
        ctxBadge.textContent = `Prévia configurada para: ${activeProductSeed.badgeLabel}`;
        ctxBadge.style.backgroundColor = pal.badgeBg || 'rgba(16,185,129,0.16)';
        ctxBadge.style.color = pal.badgeText || '#6EE7B7';
      }
      if (ctxTitle) ctxTitle.textContent = activeProductSeed.title;
      if (ctxSubtitle) ctxSubtitle.textContent = activeProductSeed.subtitle;
      if (ctxActivate) {
        ctxActivate.href = `/ativar?produto=${encodeURIComponent(activeProductSeed.productCode)}`;
      }
      if (ctxItems && Array.isArray(activeProductSeed.items)) {
        ctxItems.innerHTML = activeProductSeed.items
          .map((it) => {
            const priceLabel = Number(it.price || 0) > 0
              ? Number(it.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
              : 'Incluso';
            return (
              '<div class="rounded-xl border border-slate-800/90 bg-slate-950/75 p-3.5 text-xs">' +
              `<div class="text-[11px] font-mono mb-1" style="color:${pal.badgeText || '#6EE7B7'}">${it.category}</div>` +
              `<div class="font-bold text-white leading-snug">${it.name}</div>` +
              `<div class="mt-2 flex items-center justify-between text-slate-300">` +
              `<span class="font-extrabold" style="color:${pal.accent || '#10B981'}">${priceLabel}</span>` +
              `<span class="text-[11px] text-slate-400">${it.lead_time || ''}</span>` +
              '</div></div>'
            );
          })
          .join('');
      }
    }

    const nicheSeeds = window.CT4_NICHE_SEEDS || {};
    const activeSeed = nichoParam && nicheSeeds[nichoParam] ? nicheSeeds[nichoParam] : null;
    if (autoseedParam && activeSeed && Array.isArray(activeSeed.products)) {
      const autoseedCard = document.getElementById('autoseed-preview-card');
      const autoseedTitle = document.getElementById('autoseed-preview-title');
      const autoseedGrid = document.getElementById('autoseed-items-grid');
      const autoseedDemoBtn = document.getElementById('autoseed-open-demo-btn');

      try {
        const seededForImport = activeSeed.products.map((p) => ({
          nome: p.name,
          categoria: p.category,
          preco: p.price,
          prazo: p.lead_time,
          descricao: p.description
        }));
        localStorage.setItem('ct4_imported_items', JSON.stringify(seededForImport));
      } catch (_err) {
        // ignore storage errors
      }

      if (autoseedTitle) {
        autoseedTitle.textContent = `3 itens modelo de "${nichoParam}" carregados na sua prévia`;
      }
      if (autoseedDemoBtn) {
        autoseedDemoBtn.href = `/loja/demo-${encodeURIComponent(nichoParam)}?preview=1&autoseed=1`;
      }
      if (autoseedGrid) {
        autoseedGrid.innerHTML = activeSeed.products
          .map((p) => {
            const priceStr = Number(p.price || 0).toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            });
            return (
              '<div class="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs">' +
              `<div class="text-[11px] font-mono text-emerald-300 mb-1">${p.category}</div>` +
              `<div class="font-bold text-white leading-snug">${p.name}</div>` +
              `<div class="mt-2 flex items-center justify-between text-slate-300">` +
              `<span class="font-extrabold text-emerald-400">${priceStr}</span>` +
              `<span class="text-[11px] text-slate-400">${p.lead_time || ''}</span>` +
              '</div></div>'
            );
          })
          .join('');
      }
      if (autoseedCard) {
        autoseedCard.classList.remove('hidden');
      }
    }

    let importedItemsCount = 0;
    try {
      const parsedItems = JSON.parse(localStorage.getItem('ct4_imported_items') || '[]');
      if (Array.isArray(parsedItems)) {
        importedItemsCount = parsedItems.filter((it) => it && it.nome).length;
      }
    } catch (_err) {
      importedItemsCount = 0;
    }

    if (importBannerEl && importBannerTextEl) {
      if (origemParam === 'calculadora' && importedItemsCount > 0) {
        importBannerTextEl.textContent = `🧮 ${importedItemsCount} ${importedItemsCount === 1 ? 'item calculado pronto' : 'itens calculados prontos'} para entrar automaticamente na sua prévia!`;
        importBannerEl.classList.remove('hidden');
      } else if (origemParam === 'placa-pix' && nomeUrlParam) {
        importBannerTextEl.textContent = `⚡ Dados da sua Placa Pix ("${nomeUrlParam}") importados! Informe seu WhatsApp para ver sua vitrine ao vivo.`;
        importBannerEl.classList.remove('hidden');
      }
    }

    if (whatsInput) {
      whatsInput.addEventListener('input', () => {
        let digits = whatsInput.value.replace(/\D/g, '').slice(0, 11);
        if (digits.length > 6) {
          whatsInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        } else if (digits.length > 2) {
          whatsInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        } else {
          whatsInput.value = digits;
        }
      });
    }

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nome = (nameInput ? nameInput.value : '').trim();
      const slugVal = slugify((slugInput ? slugInput.value : '') || nome);
      const segmento = (segmentInput ? segmentInput.value : 'pizzaria').trim() || 'pizzaria';
      let whatsDigits = (whatsInput ? whatsInput.value : '').replace(/\D/g, '');

      if (errorEl) errorEl.classList.add('hidden');

      if (nome.length < 2) {
        if (errorEl) {
          errorEl.textContent = 'Informe o nome da sua loja para gerar a prévia.';
          errorEl.classList.remove('hidden');
        }
        if (nameInput) nameInput.focus();
        return;
      }

      if (whatsDigits.length < 10) {
        if (errorEl) {
          errorEl.textContent = 'Informe um WhatsApp válido com DDD (ex.: 12 99999-9999).';
          errorEl.classList.remove('hidden');
        }
        if (whatsInput) whatsInput.focus();
        return;
      }

      if (whatsDigits.length <= 11 && !whatsDigits.startsWith('55')) {
        whatsDigits = `55${whatsDigits}`;
      }

      // Salva o lead antes de abrir prévia ou Hotmart (recuperação de abandono)
      try {
        fetch('/api/save-preview-lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            slug: slugVal || 'preview',
            brandName: nome,
            niche: segmento,
            whatsapp: whatsDigits
          })
        }).catch(() => {});
      } catch (_err) {
        // non-blocking
      }

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'instant_preview_generate', {
          event_category: 'vitrine_express',
          event_label: segmento,
        });
      }
      if (typeof window.clarity === 'function') {
        window.clarity('set', 'preview_segmento', segmento);
        window.clarity('event', 'instant_preview_generate');
      }

      const origemQuery = origemParam ? `&origem=${encodeURIComponent(origemParam)}` : '';
      const prodQuery = produtoParam ? `&produto=${encodeURIComponent(produtoParam)}` : '';
      const isEnReady = window.Control4I18n && window.Control4I18n.getLanguage() === 'en';
      const langQuery = isEnReady ? '&lang=en' : '';
      const targetUrl = `/loja/demo-${encodeURIComponent(segmento)}?nome=${encodeURIComponent(nome)}&whats=${encodeURIComponent(whatsDigits)}&slug=${encodeURIComponent(slugVal)}&preview=1${origemQuery}${prodQuery}${langQuery}`;

      if (isMultiStep) {
        const readyTitle = document.getElementById('preview-ready-title');
        const readySlug = document.getElementById('preview-ready-slug');
        const openLiveBtn = document.getElementById('preview-open-live-btn');
        const activateOfficialBtn = document.getElementById('preview-activate-official-btn');
        if (readyTitle) {
          readyTitle.textContent = isEnReady ? `${nome} is ready to test!` : `${nome} está pronta para testar!`;
        }
        if (readySlug) readySlug.textContent = `/loja/${slugVal}`;
        if (openLiveBtn) openLiveBtn.href = targetUrl;
        if (activateOfficialBtn) {
          activateOfficialBtn.href = `/ativar?nome=${encodeURIComponent(nome)}&nicho=${encodeURIComponent(segmento)}&whats=${encodeURIComponent(whatsDigits)}&slug=${encodeURIComponent(slugVal)}${prodQuery}${langQuery}`;
        }
        updateTestarActivateButtons();
        setStep(3);
      } else {
        window.location.href = targetUrl;
      }
    });
  })();
})();
