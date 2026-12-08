import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'solucoes');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const BASE_URL = 'https://control4sistemas.com.br';

const SOLUTIONS = [
  {
    slug: 'catalogo-whatsapp-pizzaria',
    productCode: 'vitrine-express',
    nicheParam: 'pizzaria',
    badge: 'Pizzarias & Delivery',
    title: 'Catálogo WhatsApp para Pizzaria sem Taxa por Pedido',
    headline: 'Receba pedidos de pizza direto no WhatsApp com taxa zero',
    description: 'Substitua aplicativos com comissão de até 27% por um catálogo digital próprio para sua pizzaria com Pix automático e pedido pronto no WhatsApp.',
    appName: 'Vitrine Express — Pizzaria',
    price: '397.00',
    painPoint: 'Perca zero margem com taxas de marketplace e fidelize seus clientes no seu próprio link.',
    benefits: [
      'Cardápio com sabores, bordas, combos e bebidas organizado por categoria',
      'Pedido formatado automático no WhatsApp da cozinha e balcão',
      'QR Code Pix na hora e zero comissão por venda'
    ]
  },
  {
    slug: 'orcamento-pdf-eletricista',
    productCode: 'orcamento-express',
    nicheParam: 'servicos',
    badge: 'Eletricistas & Manutenção',
    title: 'Orçamento PDF + Pix para Eletricista em 1 Clique',
    headline: 'Envie orçamentos profissionais em PDF para serviços elétricos',
    description: 'Gere orçamentos limpos com materiais, mão de obra, sinal de 50% no Pix e envio imediato no WhatsApp do cliente.',
    appName: 'Orçamento Express — Eletricista',
    price: '147.00',
    painPoint: 'Chega de mandar preço solto em texto no WhatsApp e perder serviços para concorrentes mais organizados.',
    benefits: [
      'Cálculo automático de itens, desconto e sinal de 50% no Pix',
      'Geração de PDF profissional pronto para imprimir ou enviar',
      'Histórico de orçamentos na nuvem com acesso pelo celular'
    ]
  },
  {
    slug: 'agenda-online-manicure',
    productCode: 'estetica-agenda',
    nicheParam: 'estetica',
    badge: 'Manicures & Nail Designers',
    title: 'Agenda Online para Manicure com Confirmação no WhatsApp',
    headline: 'Organize horários de manicure e reduza faltas no estúdio',
    description: 'Controle agendamentos, pacotes de alongamento, sinal Pix e lembretes automáticos pelo WhatsApp sem planilhas.',
    appName: 'Agenda & Pacotes — Manicure',
    price: '247.00',
    painPoint: 'Evite horários vagos por esquecimento e tenha previsão clara do faturamento da semana.',
    benefits: [
      'Agenda diária e semanal com status de confirmação',
      'Controle de pacotes, retornos e serviços adicionais',
      'Lembrete de horário pronto para enviar no WhatsApp'
    ]
  },
  {
    slug: 'vitrine-imoveis-corretor',
    productCode: 'imob-express',
    nicheParam: 'imoveis',
    badge: 'Corretores & Imobiliárias',
    title: 'Vitrine de Imóveis para Corretor com Captação no WhatsApp',
    headline: 'Apresente seus imóveis em uma vitrine rápida e feche mais visitas',
    description: 'Catálogo profissional para corretores autônomos divulgarem casas, apartamentos e lançamentos com filtro e contato direto no WhatsApp.',
    appName: 'Vitrine de Imóveis — Corretor',
    price: '247.00',
    painPoint: 'Pare de enviar dezenas de fotos soltas no WhatsApp; mande um link organizado com ficha completa do imóvel.',
    benefits: [
      'Ficha com metragem, quartos, bairro, valor e diferenciais',
      'Link compartilhável para Instagram, tráfego pago e WhatsApp',
      'Botão direto para agendar visita com o corretor'
    ]
  },
  {
    slug: 'ordem-servico-assistencia-tecnica',
    productCode: 'os-express',
    nicheParam: 'assistencia',
    badge: 'Assistência Técnica & Celulares',
    title: 'Sistema de Ordem de Serviço para Assistência Técnica',
    headline: 'Controle ordens de serviço, laudos e garantias sem papelada',
    description: 'Gerencie entrada de aparelhos, orçamento, status do reparo e comprovante de entrega pelo celular ou balcão.',
    appName: 'OS Express — Assistência Técnica',
    price: '197.00',
    painPoint: 'Elimine fichas de papel perdidas e dê transparência total ao cliente sobre o status do conserto.',
    benefits: [
      'Registro de defeito relatado, IMEI/série, peças e garantia',
      'Atualização rápida de status: Análise, Aprovado, Pronto',
      'Envio do resumo da OS e cobrança Pix direto no WhatsApp'
    ]
  },
  {
    slug: 'cardapio-marmitaria-fit',
    productCode: 'marmita-express',
    nicheParam: 'marmitaria',
    badge: 'Marmitarias & Alimentação Saudável',
    title: 'Cardápio Digital para Marmitaria Fit e Combos Semanais',
    headline: 'Venda kits de marmitas fit no WhatsApp sem pagar comissão',
    description: 'Monte combos semanais, cardápio do dia e opções personalizadas com pedido estruturado e Pix automático.',
    appName: 'Marmita Express — Marmitaria Fit',
    price: '197.00',
    painPoint: 'Simplifique pedidos recorrentes de kits de 5, 10 ou 20 marmitas sem erro de anotação.',
    benefits: [
      'Destaque para combos semanais e kits promocionais',
      'Observações de preparo e taxa de entrega por bairro',
      'Pagamento único sem mensalidade abusiva de plataforma'
    ]
  },
  {
    slug: 'cardapio-qr-hamburgueria',
    productCode: 'cardapio-qr',
    nicheParam: 'pizzaria',
    badge: 'Hamburguerias & Lanchonetes',
    title: 'Cardápio QR Code para Hamburgueria de Mesa e Balcão',
    headline: 'Agilize pedidos na mesa e no balcão da sua hamburgueria',
    description: 'Cardápio digital leve com QR Code para mesas, combos promocionais e integração direta com WhatsApp.',
    appName: 'Cardápio QR — Hamburgueria',
    price: '197.00',
    painPoint: 'Reduza fila no balcão e atualize preços ou promoções em segundos sem reimprimir cardápio.',
    benefits: [
      'Placa QR Code pronta para imprimir e colocar nas mesas',
      'Atualização instantânea de preços e itens esgotados',
      'Cálculo automático de combos e adicionais'
    ]
  },
  {
    slug: 'crm-producao-estamparia',
    productCode: 'crm-estamparia',
    nicheParam: 'personalizados',
    badge: 'Estamparias & Personalizados',
    title: 'CRM e Controle de Produção para Estamparia e Brindes',
    headline: 'Gerencie arte, grade de tamanhos e prazos na sua estamparia',
    description: 'Kanban de pedidos do orçamento à entrega com aprovação de arte e controle de sinal de 50% para estamparias.',
    appName: 'CRM Estamparia',
    price: '247.00',
    painPoint: 'Nunca mais atrase entrega por falta de controle entre aprovação de arte e produção.',
    benefits: [
      'Etapas visuais: Orçamento, Arte, Produção, Pronto',
      'Cadastro de grades P/M/G/GG, cores e observações',
      'Alertas de prazo de entrega e saldo pendente'
    ]
  },
  {
    slug: 'controle-revendas-semijoias',
    productCode: 'controle-revendas',
    nicheParam: 'joias',
    badge: 'Semijoias & Consignado',
    title: 'Controle de Revendas e Maletas Consignadas de Semijoias',
    headline: 'Controle maletas consignadas, devoluções e comissões sem planilhas',
    description: 'Ficha individual por revendedora com saída, acerto, comissão automática e resumo pronto para WhatsApp.',
    appName: 'Controle de Revendas',
    price: '197.00',
    painPoint: 'Saiba exatamente quanto cada revendedora vendeu, devolveu e precisa acertar.',
    benefits: [
      'Registro de saída e devolução de peças por revendedora',
      'Cálculo automático de comissão e saldo líquido',
      'Extrato de acerto compartilhável no WhatsApp'
    ]
  },
  {
    slug: 'agenda-barbearia-whatsapp',
    productCode: 'agenda-express',
    nicheParam: 'barbearia',
    badge: 'Barbearias & Estética Masculina',
    title: 'Agenda Rápida para Barbearia com Lembrete no WhatsApp',
    headline: 'Lote a cadeira da sua barbearia com agenda organizada no celular',
    description: 'Controle horários de corte, barba e combos com previsão de faturamento do dia e confirmação em 1 clique.',
    appName: 'Agenda Express — Barbearia',
    price: '247.00',
    painPoint: 'Acabe com furos na agenda e conflitos de horário no fim de semana.',
    benefits: [
      'Visão limpa dos horários confirmados e pendentes',
      'Previsão automática de faturamento diário',
      'Confirmação rápida pelo WhatsApp do cliente'
    ]
  },
  {
    slug: 'catalogo-veiculos-seminovos',
    productCode: 'auto-vitrine',
    nicheParam: 'veiculos',
    badge: 'Lojas de Veículos & Seminovos',
    title: 'Catálogo Digital de Veículos e Seminovos para WhatsApp',
    headline: 'Mostre seu estoque de seminovos com link rápido e captação de leads',
    description: 'Vitrine automotiva com ano, quilometragem, câmbio, valor e botão direto para simulação no WhatsApp.',
    appName: 'Auto Vitrine — Seminovos',
    price: '247.00',
    painPoint: 'Substitua catálogos em PDF pesados por um link sempre atualizado do seu pátio.',
    benefits: [
      'Ficha técnica clara para carros e motos',
      'Atualização instantânea de veículos vendidos',
      'CTA direto para proposta e agendamento de test-drive'
    ]
  },
  {
    slug: 'controle-obras-reformas',
    productCode: 'obra-express',
    nicheParam: 'servicos',
    badge: 'Empreiteiros & Reformas',
    title: 'Controle de Obras, Etapas e Pagamentos para Reformas',
    headline: 'Acompanhe etapas da obra, materiais e medições sem dor de cabeça',
    description: 'Painel simples para empreiteiros, arquitetos e prestadores controlarem cronograma, gastos e parcelas.',
    appName: 'Obra Express',
    price: '197.00',
    painPoint: 'Tenha clareza do que já foi executado e recebido em cada reforma.',
    benefits: [
      'Checklist de etapas e status da execução',
      'Controle de medições e valores recebidos',
      'Relatório rápido para enviar ao cliente no WhatsApp'
    ]
  },
  {
    slug: 'mensalidades-academia-pilates',
    productCode: 'mensalidade-express',
    nicheParam: 'estetica',
    badge: 'Estúdios, Pilates & Treinos',
    title: 'Controle de Mensalidades e Alunos para Estúdios e Personal',
    headline: 'Saiba quem pagou e cobre vencimentos em 1 clique no WhatsApp',
    description: 'Gerencie alunos ativos, datas de vencimento, planos mensais e cobrança amigável via Pix.',
    appName: 'Mensalidade Express',
    price: '197.00',
    painPoint: 'Reduza inadimplência com lembretes rápidos e visão clara dos vencimentos da semana.',
    benefits: [
      'Lista de alunos em dia, a vencer e em atraso',
      'Mensagem de cobrança com chave Pix pronta',
      'Previsão de receita recorrente mensal'
    ]
  },
  {
    slug: 'aluguel-trajes-festas',
    productCode: 'locacao-express',
    nicheParam: 'roupas',
    badge: 'Locação de Trajes, Festas & Equipamentos',
    title: 'Sistema de Locação e Devolução de Trajes e Equipamentos',
    headline: 'Controle reservas, datas de retirada e caução sem planilhas',
    description: 'Painel para locadoras de vestidos, ternos, móveis de festa ou ferramentas controlarem prazos e devoluções.',
    appName: 'Locação Express',
    price: '197.00',
    painPoint: 'Evite conflito de reservas na mesma data e controle devoluções pendentes.',
    benefits: [
      'Agenda de retirada e devolução por item',
      'Registro de sinal e caução do contrato',
      'Comprovante de locação pronto para WhatsApp'
    ]
  },
  {
    slug: 'contratos-servicos-prestador',
    productCode: 'contratos-express',
    nicheParam: 'servicos',
    badge: 'Prestadores de Serviço & Autônomos',
    title: 'Gerador de Contratos e Recibos Profissionais em PDF',
    headline: 'Feche serviços com contrato claro e recibo assinado em minutos',
    description: 'Crie contratos de prestação de serviço e recibos com validade prática, PDF limpo e envio pelo WhatsApp.',
    appName: 'Contratos Express',
    price: '127.00',
    painPoint: 'Proteja seu trabalho contra mal-entendidos sobre escopo, prazo e pagamento.',
    benefits: [
      'Modelos prontos editáveis para serviços e vendas',
      'Geração de PDF limpo em segundos no navegador',
      'Arquivo salvo na nuvem para consultar quando precisar'
    ]
  },
  {
    slug: 'encomendas-confeitaria-artesanal',
    productCode: 'encomendas-express',
    nicheParam: 'confeitaria',
    badge: 'Confeitarias & Bolos Artesanais',
    title: 'Controle de Encomendas e Prazos para Confeitaria',
    headline: 'Organize encomendas de bolos, doces e datas festivas sem atrasos',
    description: 'Registre pedidos sob encomenda, tema, massa, recheio, horário de entrega e sinal de 50% no Pix.',
    appName: 'Encomendas Express',
    price: '197.00',
    painPoint: 'Nunca mais misture detalhes de recheio ou horário de retirada em caderno.',
    benefits: [
      'Agenda cronológica por data e hora de entrega',
      'Controle de sinal pago e saldo restante na retirada',
      'Resumo da encomenda para confirmar com o cliente'
    ]
  }
];

const REGIONS = [
  { suffix: '', label: '', preposition: '', localNote: 'para negócios locais e vendas online em todo o Brasil' },
  { suffix: 'vale-do-paraiba', label: 'Vale do Paraíba', preposition: 'no Vale do Paraíba', localNote: 'ideal para comércios de São José dos Campos, Taubaté, Jacareí, Pindamonhangaba e região' },
  { suffix: 'sao-paulo', label: 'São Paulo', preposition: 'em São Paulo', localNote: 'pensado para quem precisa de velocidade comercial na capital, Grande SP e interior paulista' },
  { suffix: 'brasil', label: 'Brasil', preposition: 'no Brasil', localNote: 'com ativação digital em 24h, Pix nativo e suporte em português para todo o país' }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderPage(sol, reg) {
  const pageSlug = reg.suffix ? `${sol.slug}-${reg.suffix}` : sol.slug;
  const regionTag = reg.label ? ` ${reg.preposition}` : '';
  const fullTitle = `${sol.title}${regionTag} | Control 4 Sistemas`;
  const fullHeadline = `${sol.headline}${regionTag}`;
  const fullDesc = `${sol.description} ${reg.localNote.charAt(0).toUpperCase() + reg.localNote.slice(1)}.`;
  const canonicalUrl = `${BASE_URL}/solucoes/${pageSlug}`;
  const ctaTestUrl = sol.productCode === 'vitrine-express'
    ? `/testar?nicho=${sol.nicheParam}&autoseed=1`
    : `/app/${sol.productCode}`;
  const ctaActivateUrl = `/ativar?produto=${sol.productCode}`;

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${sol.appName}${reg.label ? ` (${reg.label})` : ''}`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: canonicalUrl,
    description: fullDesc,
    offers: {
      '@type': 'Offer',
      price: sol.price,
      priceCurrency: 'BRL'
    },
    provider: {
      '@type': 'Organization',
      name: 'Control 4 Sistemas',
      url: BASE_URL
    }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Como funciona ${sol.appName}${regionTag}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${sol.description} Tudo roda direto no navegador do celular ou computador, sem precisar instalar aplicativo.`
        }
      },
      {
        '@type': 'Question',
        name: 'Preciso pagar comissão por venda ou mensalidade alta?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Não. A Control 4 Sistemas trabalha com pagamento único de ativação e zero taxa por pedido ou atendimento fechado.'
        }
      },
      {
        '@type': 'Question',
        name: 'Posso testar antes de ativar meu acesso?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sim. Você pode testar gratuitamente a demonstração interativa ou gerar uma prévia com o nome do seu negócio antes de confirmar.'
        }
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(fullDesc)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta name="theme-color" content="#0F172A" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:description" content="${escapeHtml(fullDesc)}" />
  <script type="application/ld+json">${JSON.stringify(softwareSchema, null, 2)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema, null, 2)}</script>
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- Google Analytics 4 (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-FXN3Y3MRDR"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', 'G-FXN3Y3MRDR');
  </script>

  <!-- Microsoft Clarity -->
  <script type="text/javascript">
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'zh9ji51ore');
  </script>
  <link rel="icon" href="/favicon.ico" sizes="48x48" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
</head>
<body class="bg-slate-950 text-white min-h-screen flex flex-col font-sans antialiased">
  <header class="border-b border-slate-800 bg-slate-900/85 backdrop-blur sticky top-0 z-40">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
      <a href="/" class="font-mono text-xs sm:text-sm font-bold tracking-wider text-white flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
        <span>CONTROL 4 <span class="text-sky-400">//</span> SISTEMAS</span>
      </a>
      <div class="flex items-center gap-3 text-xs sm:text-sm">
        <a href="${ctaTestUrl}" class="text-sky-400 hover:text-sky-300 font-medium">Testar Agora</a>
        <a href="${ctaActivateUrl}" class="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3.5 py-1.5 transition-colors">
          Ativar Acesso
        </a>
      </div>
    </div>
  </header>

  <main class="flex-1">
    <section class="border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 py-14 sm:py-20">
      <div class="max-w-4xl mx-auto px-4 text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-xs font-semibold text-emerald-300 mb-4">
          ${escapeHtml(sol.badge)}${reg.label ? ` • ${escapeHtml(reg.label)}` : ''}
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          ${escapeHtml(fullHeadline)}
        </h1>
        <p class="text-base sm:text-lg text-slate-300 mt-4 leading-relaxed max-w-2xl mx-auto">
          ${escapeHtml(fullDesc)}
        </p>
        <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="${ctaTestUrl}" class="w-full sm:w-auto rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 text-sm sm:text-base transition-colors">
            Testar Demonstração Grátis
          </a>
          <a href="${ctaActivateUrl}" class="w-full sm:w-auto rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3.5 text-sm sm:text-base transition-colors">
            Ativar por R$ ${escapeHtml(sol.price.replace('.00', ''))} (Pagamento Único)
          </a>
        </div>
      </div>
    </section>

    <section class="py-12 sm:py-16 max-w-5xl mx-auto px-4">
      <div class="grid md:grid-cols-2 gap-8 items-start">
        <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 class="text-xl font-bold text-white mb-3">Por que migrar agora</h2>
          <p class="text-sm text-slate-300 leading-relaxed mb-4">${escapeHtml(sol.painPoint)}</p>
          <ul class="space-y-3 text-sm text-slate-200">
            ${sol.benefits.map((b) => `<li class="flex items-start gap-2"><span class="text-emerald-400 font-bold">✓</span><span>${escapeHtml(b)}</span></li>`).join('\n            ')}
          </ul>
        </div>
        <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 class="text-xl font-bold text-white mb-4">Perguntas Frequentes</h2>
          <div class="space-y-4 text-sm">
            ${faqSchema.mainEntity.map((q) => `<div><h3 class="font-semibold text-sky-300">${escapeHtml(q.name)}</h3><p class="text-slate-300 mt-1">${escapeHtml(q.acceptedAnswer.text)}</p></div>`).join('\n            ')}
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="border-t border-slate-800 py-8 text-center text-xs text-slate-400">
    <p>Control 4 Sistemas • Soluções Digitais sem Taxa por Venda</p>
    <div class="mt-2 flex items-center justify-center gap-4">
      <a href="/" class="hover:text-white">Início</a>
      <a href="/testar" class="hover:text-white">Testar Vitrine</a>
      <a href="/duvidas" class="hover:text-white">Dúvidas</a>
    </div>
  </footer>
</body>
</html>
`;
}

function parseSitemap(xml) {
  const entries = [];
  const regex = /<url>\s*([\s\S]*?)\s*<\/url>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const block = match[1];
    const getTag = (tag) => {
      const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`));
      return m ? m[1].trim() : '';
    };
    const loc = getTag('loc');
    if (!loc) continue;
    entries.push({
      loc,
      lastmod: getTag('lastmod') || new Date().toISOString().slice(0, 10),
      changefreq: getTag('changefreq') || 'monthly',
      priority: getTag('priority') || '0.7'
    });
  }
  return entries;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
const generatedUrls = [];

for (const sol of SOLUTIONS) {
  for (const reg of REGIONS) {
    const pageSlug = reg.suffix ? `${sol.slug}-${reg.suffix}` : sol.slug;
    const html = renderPage(sol, reg);
    fs.writeFileSync(path.join(OUT_DIR, `${pageSlug}.html`), html, 'utf8');
    generatedUrls.push(`${BASE_URL}/solucoes/${pageSlug}`);
  }
}

const existingXml = fs.existsSync(SITEMAP_PATH) ? fs.readFileSync(SITEMAP_PATH, 'utf8') : '';
const existingEntries = parseSitemap(existingXml);
const byLoc = new Map(existingEntries.map((e) => [e.loc, e]));

for (const url of generatedUrls) {
  byLoc.set(url, {
    loc: url,
    lastmod: today,
    changefreq: 'monthly',
    priority: '0.75'
  });
}

const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
];
for (const entry of byLoc.values()) {
  xmlLines.push('  <url>');
  xmlLines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
  xmlLines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
  xmlLines.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`);
  xmlLines.push(`    <priority>${escapeXml(entry.priority)}</priority>`);
  xmlLines.push('  </url>');
}
xmlLines.push('</urlset>');
fs.writeFileSync(SITEMAP_PATH, xmlLines.join('\n') + '\n', 'utf8');

console.log(`Geradas ${generatedUrls.length} páginas SEO em ${OUT_DIR}. Sitemap atualizado com ${byLoc.size} URLs.`);
