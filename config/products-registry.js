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
      category: 'vendas',
      badge: 'Consolidado',
      badgeTone: 'emerald',
      price: 397,
      priceFormatted: 'R$ 397',
      billing: 'Pagamento único • Sem taxa por venda',
      tagline: 'Catálogo digital com pedidos no WhatsApp, Pix automático e painel próprio em 24h.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=iz12wh6q',
      hotmartOfferCode: 'iz12wh6q',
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
    'sistema-por-audio': {
      code: 'sistema-por-audio',
      name: 'Sistema Sob Medida por Áudio',
      category: 'gestao',
      badge: 'Implantação Assistida',
      badgeTone: 'sky',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Implantação Assistida • Pagamento único',
      tagline: 'Mande um áudio de 1 minuto no WhatsApp explicando como você trabalha e receba seu painel pronto no celular em 24h.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/sistema-por-audio',
      activateUrl: '/ativar?produto=sistema-por-audio',
      ctaLabel: 'Ativar Sistema por Áudio',
      isLabs: false,
      deliverables: [
        'Construção assistida a partir do seu áudio no WhatsApp (zero formulários)',
        'Base pronta em 24h adaptada aos termos e cálculos do seu negócio',
        'Painel instalado no celular (PWA) sem mensalidade nem taxa por usuário',
        'Evolução e ajustes posteriores também por áudio no WhatsApp'
      ]
    },
    'crm-estamparia': {
      code: 'crm-estamparia',
      name: 'CRM & Produção Estamparia',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Orçamentos, aprovação de arte, kanban de produção e controle de prazos para estamparias e personalizados.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/demo-crm-estamparia',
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
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle de sacolas consignadas, estoque por revendedora, acertos e comissões sem planilhas.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/demo-controle-revendas',
      activateUrl: '/ativar?produto=controle-revendas',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Ficha individual por revendedora (saída, devolução e acerto)',
        'Cálculo automático de comissão e saldo a receber',
        'Resumo pronto para enviar no WhatsApp da revendedora',
        'Acesso Fundador com atualizações prioritárias incluídas'
      ]
    },
    'orcamento-express': {
      code: 'orcamento-express',
      name: 'Orçamento Express PDF + Pix',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gere orçamentos profissionais com cálculo automático, sinal Pix 50%, PDF limpo e envio em 1 clique no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      testUrl: '/orcamento-express',
      activateUrl: '/ativar?produto=orcamento-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cálculo automático de subtotal, desconto e sinal de 50% no Pix',
        'Impressão / PDF profissional pronto para enviar ao cliente',
        'Mensagem formatada para fechar o pedido no WhatsApp em 1 clique',
        'Sincronização na nuvem (Modo Cliente) + Acesso Fundador vitalício'
      ]
    },
    'cardapio-qr': {
      code: 'cardapio-qr',
      name: 'Cardápio QR Code de Mesa & Balcão',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Monte seu cardápio digital de mesa e balcão com preços promocionais, impressão de QR/lista e pedidos no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/cardapio-qr',
      activateUrl: '/ativar?produto=cardapio-qr',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cadastro rápido de pratos, bebidas e combos com preço promocional',
        'Visualização limpa para imprimir placa de mesa ou cardápio do dia',
        'Cálculo automático de ticket médio e economia em promoções',
        'Envio do cardápio do dia formatado no WhatsApp em 1 clique'
      ]
    },
    'agenda-express': {
      code: 'agenda-express',
      name: 'Agenda Rápida de Serviços',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize horários de atendimento, valor do serviço, confirmação no WhatsApp e previsão de faturamento do dia.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/agenda-express',
      activateUrl: '/ativar?produto=agenda-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Controle de data, horário, cliente e status do atendimento',
        'Previsão automática de faturamento confirmado vs. pendente',
        'Lembrete e confirmação pronta para WhatsApp em 1 clique',
        'Impressão da agenda do dia para recepção ou equipe'
      ]
    },
    'encomendas-express': {
      code: 'encomendas-express',
      name: 'Controle de Encomendas & Prazos',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie encomendas sob medida, sinal pago, saldo restante na entrega e status de produção sem perder prazos.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/encomendas-express',
      activateUrl: '/ativar?produto=encomendas-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cálculo automático de saldo restante (Total menos Sinal)',
        'Controle de etapa: Recebido → Em Produção → Pronto → Entregue',
        'Aviso de entrega pronto para enviar no WhatsApp do cliente',
        'Resumo financeiro do que já entrou e do que falta receber'
      ]
    },
    'consignado-express': {
      code: 'consignado-express',
      name: 'Painel de Comissões & Consignado',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Calcule acertos de sacolas consignadas, devoluções, comissão automática da revendedora e saldo líquido a receber.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/consignado-express',
      activateUrl: '/ativar?produto=consignado-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cálculo instantâneo de peças vendidas, devolvidas e comissão (%)',
        'Valor líquido exato a receber da revendedora sem erros de planilha',
        'Prestação de contas pronta para enviar no WhatsApp em 1 clique',
        'Impressão de comprovante de acerto de sacola consignada'
      ]
    },
    'contratos-express': {
      code: 'contratos-express',
      name: 'Gerador de Contratos & Recibos',
      category: 'documentos',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 127,
      priceFormatted: 'R$ 127',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Emita recibos de pagamento, contratos simples de prestação de serviço e termos de garantia prontos para imprimir ou enviar.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=37n8ytlf',
      hotmartOfferCode: '37n8ytlf',
      testUrl: '/contratos-express',
      activateUrl: '/ativar?produto=contratos-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Modelos prontos: Recibo, Contrato de Serviço e Termo de Garantia',
        'Layout limpo A4 para imprimir ou salvar em PDF no navegador',
        'Resumo formal pronto para enviar no WhatsApp do cliente',
        'Histórico organizado de todos os recibos e termos emitidos'
      ]
    },
    'calc-pro': {
      code: 'calc-pro',
      name: 'Calculadora Pro de Marketplace & Precificação',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Descubra o preço de venda ideal para Mercado Livre, Shopee, iFood ou loja própria considerando taxas, frete, imposto e lucro real.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/calc-pro',
      activateUrl: '/ativar?produto=calc-pro',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Precificação exata por markup reverso (sem perder margem nas taxas)',
        'Simulação de comissão de marketplace, imposto e embalagem/frete',
        'Lucro líquido em reais (R$) e margem real (%) por unidade vendida',
        'Comparativo salvo para consultar sua tabela de preços a qualquer hora'
      ]
    },
    'kit-balcao': {
      code: 'kit-balcao',
      name: 'Kit Operação Balcão Digital',
      category: 'documentos',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Registre abertura/fechamento de caixa, Pix, cartão, dinheiro, sangrias e recados de turno em segundos.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/kit-balcao',
      activateUrl: '/ativar?produto=kit-balcao',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Fechamento rápido de caixa (Dinheiro + Pix/Cartão - Saídas)',
        'Registro de sangrias, despesas de balcão e recados de turno',
        'Relatório de fechamento em 1 clique para enviar no WhatsApp do dono',
        'Comprovante de turno pronto para imprimir'
      ]
    },
    'cofre-whatsapp': {
      code: 'cofre-whatsapp',
      name: 'Cofre de Scripts & Respostas WhatsApp',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 37,
      priceFormatted: 'R$ 37',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize suas melhores mensagens de atendimento, follow-up, cobrança Pix e pós-venda para copiar ou abrir no WhatsApp em 1 clique.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=l07vdpwo',
      hotmartOfferCode: 'l07vdpwo',
      testUrl: '/cofre-whatsapp',
      activateUrl: '/ativar?produto=cofre-whatsapp',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Biblioteca organizada por etapa: Primeiro Contato, Follow-up, Pix e Pós-venda',
        'Envio direto para o WhatsApp ou cópia rápida para agilizar o atendimento',
        'Padronização da comunicação da equipe inteira sem perder o tom humano',
        'Sincronização na nuvem para acessar de qualquer celular ou computador'
      ]
    },
    'imob-express': {
      code: 'imob-express',
      name: 'Vitrine de Imóveis & Corretores',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Portfólio rápido de imóveis para venda e locação com filtro de bairro, valor e agendamento de visita no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/imob-express',
      activateUrl: '/ativar?produto=imob-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Ficha completa por imóvel (quartos, metragem, bairro, valor e condomínio)',
        'Envio de ficha pronta para o cliente no WhatsApp em 1 clique',
        'Simulação rápida de entrada e parcela estimada',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'auto-vitrine': {
      code: 'auto-vitrine',
      name: 'Catálogo de Veículos & Seminovos',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estoque digital de veículos seminovos com ano, km, câmbio, valor e proposta direta no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/auto-vitrine',
      activateUrl: '/ativar?produto=auto-vitrine',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cadastro ágil de veículos com marca, modelo, ano, km e preço',
        'Comparativo de estoque e status (Disponível / Reservado / Vendido)',
        'Ficha pronta para enviar ao comprador no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'marmita-express': {
      code: 'marmita-express',
      name: 'Sistema para Pizzaria, Marmitaria & Planejador',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie pizzas, marmitas do dia, combos semanais, planejador de cardápio de marmitas e pedidos no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/marmita-express',
      activateUrl: '/ativar?produto=marmita-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cardápio do dia e combos semanais com preços P / M / G',
        'Resumo automático de pedidos para cozinha e entrega',
        'Envio direto no WhatsApp com chave Pix',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'mensalidade-express': {
      code: 'mensalidade-express',
      name: 'Controle de Mensalidades & Alunos',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle vencimentos de alunos, personal, aulas e planos mensais com lembrete Pix em 1 clique.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/mensalidade-express',
      activateUrl: '/ativar?produto=mensalidade-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Lista de alunos ativos, vencimento e status (Em dia / A vencer / Atrasado)',
        'Cobrança amigável com chave Pix pronta para WhatsApp',
        'Resumo mensal de receita prevista e recebida',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'os-express': {
      code: 'os-express',
      name: 'Ordem de Serviço & Assistência Técnica',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Registre aparelhos, defeito relatado, orçamento, status de bancada e envie a OS pronta no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/os-express',
      activateUrl: '/ativar?produto=os-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Abertura de OS com cliente, equipamento, defeito e valor estimado',
        'Status em tempo real (Em Análise / Aprovado / Pronto)',
        'Impressão limpa para balcão e envio no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'obra-express': {
      code: 'obra-express',
      name: 'Controle de Obras & Reformas',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Acompanhe etapas da obra, materiais, diárias e pagamentos por cliente sem planilhas travadas.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/obra-express',
      activateUrl: '/ativar?produto=obra-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Controle por etapa/ambiente com orçamento previsto vs. realizado',
        'Registro de materiais, mão de obra e saldo restante',
        'Relatório pronto para enviar ao cliente no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'estetica-agenda': {
      code: 'estetica-agenda',
      name: 'Sistema para Salão & Estética',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle atendimentos, sessões de pacotes fechados, retornos e confirmação automática no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/estetica-agenda',
      activateUrl: '/ativar?produto=estetica-agenda',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Controle de sessões realizadas vs. restantes por paciente',
        'Lembrete de retorno e confirmação de horário em 1 clique',
        'Resumo financeiro de pacotes e procedimentos',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'locacao-express': {
      code: 'locacao-express',
      name: 'Aluguel de Trajes, Festas & Equipamentos',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie reservas, datas de retirada e devolução, caução e saldo a receber sem conflito de agenda.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/locacao-express',
      activateUrl: '/ativar?produto=locacao-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Controle de retirada, devolução, caução e saldo da reserva',
        'Comprovante de locação pronto para imprimir ou enviar no WhatsApp',
        'Visão rápida de itens reservados e devoluções pendentes',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'financas-casal': {
      code: 'financas-casal',
      name: 'Controle Financeiro Casal & PME',
      category: 'documentos',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize despesas compartilhadas, fluxo simples de pequena empresa, metas e divisão mensal sem planilhas.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/financas-casal',
      activateUrl: '/ativar?produto=financas-casal',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Lançamento simples de despesas da casa, PME, contas e metas',
        'Resumo automático do total mensal e divisão por responsável',
        'Exportação JSON/CSV e resumo pronto para compartilhar no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'crm-express': {
      code: 'crm-express',
      name: 'CRM Simples para Prestadores',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Acompanhe leads, orçamentos enviados, retornos pendentes e fechamentos no WhatsApp sem CRM complexo.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/crm-express',
      activateUrl: '/ativar?produto=crm-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Funil simples: Novo Lead → Orçamento Enviado → Negociação → Fechado',
        'Previsão automática de valor em negociação vs. fechado',
        'Mensagem de follow-up pronta para WhatsApp em 1 clique',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'estoque-express': {
      code: 'estoque-express',
      name: 'Controle de Estoque Simples',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle entradas, saídas, estoque mínimo e valor parado em mercadorias sem planilhas confusas.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/estoque-express',
      activateUrl: '/ativar?produto=estoque-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Alerta visual automático quando o item atinge o estoque mínimo',
        'Cálculo instantâneo do capital total imobilizado em estoque',
        'Lista de reposição pronta para enviar ao fornecedor no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'pagina-vendas-express': {
      code: 'pagina-vendas-express',
      name: 'Página de Vendas Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estruture oferta, benefícios, garantia, FAQ e botão de checkout/WhatsApp para vender seu produto ou serviço em 24h.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/pagina-vendas-express',
      activateUrl: '/ativar?produto=pagina-vendas-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Estrutura completa: Promessa, Benefícios, Oferta, Garantia e CTA',
        'Link direto para checkout ou fechamento no WhatsApp',
        'Exportação pronta para publicar ou compartilhar no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'proposta-express': {
      code: 'proposta-express',
      name: 'Gerador de Propostas Comerciais',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Monte propostas comerciais com escopo, cronograma, condições de pagamento e PDF limpo para fechar contratos maiores.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      testUrl: '/proposta-express',
      activateUrl: '/ativar?produto=proposta-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Proposta estruturada com escopo, prazo e condições de pagamento',
        'Layout A4 pronto para imprimir ou salvar em PDF',
        'Resumo executivo pronto para enviar no WhatsApp do decisor',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'captura-leads-express': {
      code: 'captura-leads-express',
      name: 'Página de Captura de Leads Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Capture nome, WhatsApp e interesse dos visitantes com isca digital ou orçamento rápido e receba leads organizados.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      testUrl: '/captura-leads-express',
      activateUrl: '/ativar?produto=captura-leads-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Formulário enxuto de alta conversão (Nome + WhatsApp + Interesse)',
        'Isca digital ou chamada direta para atendimento no WhatsApp',
        'Lista de leads capturados com exportação CSV/JSON',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'kit-posts-express': {
      code: 'kit-posts-express',
      name: 'Kit de Posts para Instagram Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize seu calendário de posts, formatos, ganchos e chamadas para ação sem travar na hora de publicar.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/kit-posts-express',
      activateUrl: '/ativar?produto=kit-posts-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Calendário semanal de conteúdo (Feed, Reels e Stories)',
        'Roteiros prontos com Gancho + Desenvolvimento + CTA',
        'Cópia rápida para enviar ao designer ou publicar no Instagram',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'legendas-express': {
      code: 'legendas-express',
      name: 'Gerador de Legendas com IA Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Crie e salve legendas persuasivas com gancho inicial, corpo direto, hashtags e CTA para Instagram e WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/legendas-express',
      activateUrl: '/ativar?produto=legendas-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Estrutura validada: Gancho + Dor/Desejo + Prova + CTA',
        'Banco pessoal de legendas reutilizáveis por campanha',
        'Cópia em 1 clique para Instagram, TikTok ou Status do WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'carrosseis-express': {
      code: 'carrosseis-express',
      name: 'Pack de Carrosséis Prontos Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estruture carrosséis de 5 a 7 lâminas com capa magnética, desenvolvimento claro e última tela de conversão.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/carrosseis-express',
      activateUrl: '/ativar?produto=carrosseis-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Roteiro lâmina por lâmina (Capa, Conteúdo e CTA final)',
        'Modelos de educativo, comparativo, passo a passo e oferta',
        'Texto organizado pronto para copiar para o Canva ou Figma',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'link-bio-express': {
      code: 'link-bio-express',
      name: 'Link na Bio + QR Code Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Centralize WhatsApp, catálogo, endereço e chave Pix num único link leve com placa QR Code.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/link-bio-express',
      activateUrl: '/ativar?produto=link-bio-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Botões ilimitados para WhatsApp, Cardápio, Localização e Instagram',
        'Ordenação por prioridade e destaque no botão principal',
        'Exportação da lista de links e pronto para QR Code de balcão',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'cupons-express': {
      code: 'cupons-express',
      name: 'Sistema de Cupons & Promoções Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Crie códigos de desconto, campanhas relâmpago, regras de pedido mínimo e envie cupons prontos no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/cupons-express',
      activateUrl: '/ativar?produto=cupons-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Cadastro de código promocional (% ou R$ fixo) e pedido mínimo',
        'Controle de validade e status (Ativo / Encerrado)',
        'Mensagem promocional pronta para lista de transmissão no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'oficina-express': {
      code: 'oficina-express',
      name: 'Sistema para Oficina & Mecânica',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle veículos no pátio, placa, peças, mão de obra, status de reparo e aprovação de orçamento no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/oficina-express',
      activateUrl: '/ativar?produto=oficina-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Ficha por veículo com placa, km, diagnóstico e peças',
        'Separação clara de valor de peças vs. mão de obra',
        'Pedido de aprovação de orçamento pronto no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'petshop-express': {
      code: 'petshop-express',
      name: 'Sistema para Pet Shop Express',
      category: 'gestao',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize agendamentos de banho e tosa, porte do pet, pacotes mensais e aviso de pet pronto no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      testUrl: '/petshop-express',
      activateUrl: '/ativar?produto=petshop-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Agenda de banho, tosa e hidratação com porte do pet',
        'Controle de tutor, telefone e status (Em Banho / Pronto)',
        'Aviso automático de "Pet pronto para buscar" no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'advocacia-express': {
      code: 'advocacia-express',
      name: 'Kit para Advocacia Express',
      category: 'documentos',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie atendimentos iniciais, contratos de honorários, prazos de audiência e atualização de processos no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      testUrl: '/advocacia-express',
      activateUrl: '/ativar?produto=advocacia-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Controle de clientes, área jurídica, nº do processo e honorários',
        'Registro de prazos e próximo andamento do caso',
        'Atualização formal pronta para enviar ao cliente no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'curriculo-express': {
      code: 'curriculo-express',
      name: 'Gerador de Currículo & Portfólio Express',
      category: 'documentos',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Monte currículo limpo em PDF A4 e apresentação profissional de portfólio para enviar direto para recrutadores.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/curriculo-express',
      activateUrl: '/ativar?produto=curriculo-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Layout limpo A4 otimizado para impressão e PDF',
        'Estrutura direta: Objetivo, Experiência, Formação e Links',
        'Mensagem de apresentação pronta para enviar no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'certificado-express': {
      code: 'certificado-express',
      name: 'Gerador de Certificados Express',
      category: 'documentos',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Emita certificados de cursos, oficinas e eventos com carga horária, código de verificação e PDF A4 em segundos.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/certificado-express',
      activateUrl: '/ativar?produto=certificado-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Emissão rápida com nome do aluno, curso, carga horária e data',
        'Layout A4 pronto para imprimir ou salvar em PDF',
        'Envio imediato do comprovante/certificado no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'sorteio-express': {
      code: 'sorteio-express',
      name: 'Sistema de Sorteios Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize campanhas de sorteio, números da rifa ou participantes, regras e divulgação transparente no WhatsApp.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/sorteio-express',
      activateUrl: '/ativar?produto=sorteio-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Registro de campanhas, prêmios, data do sorteio e participantes',
        'Controle de números reservados vs. pagos',
        'Resumo pronto para divulgar no WhatsApp e Instagram',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'quiz-leads-express': {
      code: 'quiz-leads-express',
      name: 'Quiz Interativo para Captar Leads',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Qualifique leads com perguntas rápidas antes de abrir o WhatsApp, aumentando a taxa de fechamento.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      testUrl: '/quiz-leads-express',
      activateUrl: '/ativar?produto=quiz-leads-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Fluxo de 3 a 5 perguntas para diagnosticar o perfil do cliente',
        'Classificação automática do interesse antes do atendimento',
        'Envio das respostas formatadas direto no seu WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'chatbot-express': {
      code: 'chatbot-express',
      name: 'Chatbot de WhatsApp com Fluxos Prontos',
      category: 'vendas',
      badge: 'Labs • Pré-reserva Fundador',
      badgeTone: 'amber',
      price: 297,
      priceFormatted: 'R$ 297',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estruture menus de autoatendimento, respostas por palavra-chave e triagem inicial para WhatsApp Business.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/chatbot-express',
      activateUrl: '/ativar?produto=chatbot-express',
      ctaLabel: 'Reservar Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Árvore de atendimento pronta (Boas-vindas, Preços, Horários e Humano)',
        'Respostas rápidas organizadas por gatilho de palavra-chave',
        'Exportação dos scripts prontos para colar no WhatsApp Business / API',
        'Pré-reserva de Acesso Fundador sem cobrança antecipada'
      ]
    },
    'metricas-express': {
      code: 'metricas-express',
      name: 'Dashboard de Métricas do Instagram Express',
      category: 'vendas',
      badge: 'Labs • Acesso Fundador',
      badgeTone: 'amber',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Acompanhe alcance, salvamentos, cliques na bio e leads vindos do Instagram numa visão simples semanal.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      testUrl: '/metricas-express',
      activateUrl: '/ativar?produto=metricas-express',
      ctaLabel: 'Garantir Acesso Fundador',
      isLabs: true,
      deliverables: [
        'Registro de alcance, curtidas, salvamentos e cliques no link da bio',
        'Cálculo automático de taxa de conversão de cliques para WhatsApp',
        'Relatório semanal pronto para enviar ao cliente ou sócio',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ]
    },
    'clube-templates': {
      code: 'clube-templates',
      name: 'Clube de Templates Express (Assinatura)',
      category: 'vendas',
      badge: 'Labs • Assinatura (Em Definição)',
      badgeTone: 'amber',
      price: 47,
      priceFormatted: 'R$ 47/mês',
      billing: 'Assinatura mensal • Cobrança recorrente sujeita à configuração do produtor no checkout',
      tagline: 'Biblioteca contínua de templates prontos para negócios locais. Modelo recorrente em pré-reserva.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/clube-templates',
      activateUrl: '/ativar?produto=clube-templates',
      ctaLabel: 'Reservar Vaga no Clube',
      isLabs: true,
      deliverables: [
        'Acesso aos novos modelos mensais de páginas, scripts e fluxos',
        'Organização por nicho e objetivo de venda',
        'Atenção: assinatura mensal sujeita à decisão do produtor e configuração recorrente no checkout',
        'Pré-reserva sem cobrança automática nesta etapa'
      ]
    },
    'kit-ebook-express': {
      code: 'kit-ebook-express',
      name: 'Kit E-book + Planner Express',
      category: 'documentos',
      badge: 'Kit Digital • Pré-reserva',
      badgeTone: 'amber',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Guia prático em PDF acompanhado de planner de aplicação diária para colocar o método em prática sem enrolação.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/kit-ebook-express',
      activateUrl: '/ativar?produto=kit-ebook-express',
      ctaLabel: 'Reservar Kit Digital',
      isLabs: true,
      deliverables: [
        'E-book direto ao ponto em PDF para leitura no celular ou computador',
        'Planner de aplicação em PDF pronto para imprimir ou preencher',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ]
    },
    'prompts-express': {
      code: 'prompts-express',
      name: 'Pack de Prompts de IA por Profissão',
      category: 'documentos',
      badge: 'Kit Digital • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Biblioteca organizada de prompts prontos para copiar e usar em atendimento, vendas, conteúdo e gestão por nicho.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/prompts-express',
      activateUrl: '/ativar?produto=prompts-express',
      ctaLabel: 'Garantir Kit Digital',
      isLabs: true,
      deliverables: [
        'Prompts categorizados por profissão e objetivo comercial',
        'Estrutura pronta para copiar e colar no ChatGPT, Gemini ou Claude',
        'Entrega organizada via WhatsApp / e-mail em até 24h',
        'Acesso Fundador com atualizações incluídas'
      ]
    },
    'planilha-financeira-express': {
      code: 'planilha-financeira-express',
      name: 'Planilha Financeira Inteligente Express',
      category: 'documentos',
      badge: 'Kit Digital • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Modelo pronto de fluxo de caixa, entradas, saídas fixas/variáveis e meta mensal para Excel e Google Sheets.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/planilha-financeira-express',
      activateUrl: '/ativar?produto=planilha-financeira-express',
      ctaLabel: 'Garantir Kit Digital',
      isLabs: true,
      deliverables: [
        'Abas prontas de Entradas, Saídas, Meta Mensal e Resumo Anual',
        'Compatível com Google Sheets e Microsoft Excel',
        'Entrega do link/arquivo via WhatsApp e e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ]
    },
    'template-notion-express': {
      code: 'template-notion-express',
      name: 'Template Notion Express',
      category: 'documentos',
      badge: 'Kit Digital • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Workspace pronto no Notion para organizar projetos, tarefas da semana, finanças e rotina em um só painel.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/template-notion-express',
      activateUrl: '/ativar?produto=template-notion-express',
      ctaLabel: 'Garantir Kit Digital',
      isLabs: true,
      deliverables: [
        'Template duplicável com 1 clique para sua conta gratuita do Notion',
        'Painéis de Tarefas, Projetos, Notas e Metas semanais',
        'Guia rápido de uso + entrega via WhatsApp/e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ]
    },
    'planner-express': {
      code: 'planner-express',
      name: 'Planner Digital Imprimível Express',
      category: 'documentos',
      badge: 'Kit Digital • Pré-reserva',
      badgeTone: 'amber',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Planner semanal, mensal e diário em PDF A4 pronto para imprimir ou usar em tablet.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/planner-express',
      activateUrl: '/ativar?produto=planner-express',
      ctaLabel: 'Reservar Kit Digital',
      isLabs: true,
      deliverables: [
        'Visão Diária, Semanal e Mensal em PDF A4 limpo',
        'Blocos de prioridades, hábitos e revisão da semana',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ]
    },
    'scripts-whatsapp-express': {
      code: 'scripts-whatsapp-express',
      name: 'Banco de Scripts de WhatsApp Express',
      category: 'vendas',
      badge: 'Kit Digital • Acesso Fundador',
      badgeTone: 'amber',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Scripts prontos para primeiro atendimento, envio de orçamento, follow-up, cobrança educada e reativação de clientes.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      testUrl: '/scripts-whatsapp-express',
      activateUrl: '/ativar?produto=scripts-whatsapp-express',
      ctaLabel: 'Garantir Kit Digital',
      isLabs: true,
      deliverables: [
        'Modelos para Abordagem, Orçamento, Follow-up e Reativação',
        'Cópia em 1 clique direto para o WhatsApp',
        'Entrega organizada via WhatsApp / e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ]
    },
    'desafio-habitos-express': {
      code: 'desafio-habitos-express',
      name: 'Desafio de Hábitos 21/30 Dias Express',
      category: 'documentos',
      badge: 'Kit Digital • Pré-reserva',
      badgeTone: 'amber',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Roteiro estruturado de 21 e 30 dias com metas diárias simples para criar consistência sem sobrecarga.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/desafio-habitos-express',
      activateUrl: '/ativar?produto=desafio-habitos-express',
      ctaLabel: 'Reservar Kit Digital',
      isLabs: true,
      deliverables: [
        'Quadros de acompanhamento para desafios de 21 e 30 dias',
        'Checklist diário imprimível e versão digital',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ]
    },
    'tracker-habitos-express': {
      code: 'tracker-habitos-express',
      name: 'Tracker de Hábitos e Humor Express',
      category: 'documentos',
      badge: 'Kit Digital • Pré-reserva',
      badgeTone: 'amber',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Acompanhe energia, humor, sono e hábitos diários em um mapa visual mensal simples.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/tracker-habitos-express',
      activateUrl: '/ativar?produto=tracker-habitos-express',
      ctaLabel: 'Reservar Kit Digital',
      isLabs: true,
      deliverables: [
        'Mapa mensal de hábitos + escala visual de humor e energia',
        'Versão imprimível A4 + guia de preenchimento rápido',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ]
    },
    'treino-casa-express': {
      code: 'treino-casa-express',
      name: 'Plano de Treino em Casa Express',
      category: 'documentos',
      badge: 'Kit Digital • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Sequências práticas de treino sem academia (20 a 30 min/dia) com divisão semanal e registro de evolução.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/treino-casa-express',
      activateUrl: '/ativar?produto=treino-casa-express',
      ctaLabel: 'Garantir Kit Digital',
      isLabs: true,
      deliverables: [
        'Fichas de treino A/B/C para fazer em casa sem aparelhos',
        'Progressão semanal para iniciantes e intermediários',
        'Entrega do guia PDF via WhatsApp e e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ]
    },
    'diario-sono-express': {
      code: 'diario-sono-express',
      name: 'Diário de Sono e Ansiedade Express',
      category: 'documentos',
      badge: 'Kit Digital • Pré-reserva',
      badgeTone: 'amber',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Registre horários de sono, gatilhos do dia e técnicas de desaceleração noturna em um diário guiado.',
      checkoutUrl: '',
      hotmartOfferCode: '',
      testUrl: '/diario-sono-express',
      activateUrl: '/ativar?produto=diario-sono-express',
      ctaLabel: 'Reservar Kit Digital',
      isLabs: true,
      deliverables: [
        'Diário noturno e matinal em PDF para mapear qualidade do sono',
        'Guia prático de higiene do sono e respiração',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ]
    },
    'meditacao-express': {
      code: 'meditacao-express',
      name: 'Pack de Meditações Guiadas Express',
      category: 'documentos',
      badge: 'Kit Digital • Acesso Fundador',
      badgeTone: 'amber',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Roteiros e sessões curtas de foco, respiração e relaxamento (5 a 12 min) para rotina diária.',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      testUrl: '/meditacao-express',
      activateUrl: '/ativar?produto=meditacao-express',
      ctaLabel: 'Garantir Kit Digital',
      isLabs: true,
      deliverables: [
        'Sessões curtas para Manhã (Foco), Pausa (Ansiedade) e Noite (Sono)',
        'Guia de respiração e roteiro impresso de apoio',
        '7 roteiros completos em PDF (áudios em gravação — entrega em até 24h por WhatsApp/e-mail após confirmação)',
        'Garantia do produtor de 7 dias'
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

  var HOTMART_CHECKOUT_BASE = 'https://pay.hotmart.com/T108789332B?checkoutMode=10';

  function buildCheckoutUrl(code, opts) {
    var data = opts || {};
    var product = getProduct(code);
    var url = new URL(HOTMART_CHECKOUT_BASE);
    if (product && product.hotmartOfferCode) {
      url.searchParams.set('off', product.hotmartOfferCode);
    }
    if (data.sck) url.searchParams.set('sck', String(data.sck).trim());
    if (data.s1) url.searchParams.set('s1', String(data.s1).trim());
    if (data.name) url.searchParams.set('name', String(data.name).trim());
    if (data.email) url.searchParams.set('email', String(data.email).trim().toLowerCase());
    var rawPhone = data.phone || data.phonenumber || '';
    var phoneDigits = String(rawPhone).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    if (phoneDigits) {
      url.searchParams.set('phonenumber', phoneDigits);
      url.searchParams.set('phone', phoneDigits);
    }
    return url.toString();
  }

  global.CT4_PRODUCTS_REGISTRY = {
    PRODUCTS: PRODUCTS,
    DEFAULT_CODE: 'vitrine-express',
    HOTMART_CHECKOUT_BASE: HOTMART_CHECKOUT_BASE,
    get: getProduct,
    list: listProducts,
    buildCheckoutUrl: buildCheckoutUrl
  };
})(window);
