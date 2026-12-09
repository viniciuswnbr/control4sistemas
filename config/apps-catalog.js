(function (global) {
  'use strict';

  /**
   * Catálogo declarativo dos 9 Micro-SaaS do Control 4 Labs.
   * Alimenta o Engine Universal (/app.html), a vitrine (/index.html) e o registro de produtos.
   */
  var CATEGORIES = [
    { id: 'all', label: 'Todos os Sistemas' },
    { id: 'vendas', label: 'Vendas & Atendimento' },
    { id: 'gestao', label: 'Gestão & Produção' },
    { id: 'documentos', label: 'Documentos & Balcão' }
  ];

  function toNum(v) {
    var n = Number(String(v == null ? 0 : v).replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  function brl(v) {
    return toNum(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  var APPS = {
    'orcamento-express': {
      code: 'orcamento-express',
      name: 'Orçamento Express PDF + Pix',
      shortName: 'Orçamento Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gere orçamentos profissionais com cálculo automático, sinal Pix 50%, PDF limpo e envio em 1 clique no WhatsApp.',
      route: '/orcamento-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      recordType: 'orcamento',
      primaryLabel: 'Novo Orçamento',
      deliverables: [
        'Cálculo automático de subtotal, desconto e sinal de 50% no Pix',
        'Impressão / PDF profissional pronto para enviar ao cliente',
        'Mensagem formatada para fechar o pedido no WhatsApp em 1 clique',
        'Sincronização na nuvem (Modo Cliente) + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Nome do Cliente / Empresa', type: 'text', placeholder: 'Ex: Padaria Pão Quente', required: true },
        { id: 'service', label: 'Descrição do Serviço / Produto', type: 'text', placeholder: 'Ex: Fachada em ACM + Letras Caixa', required: true },
        { id: 'qty', label: 'Quantidade', type: 'number', defaultValue: 1, step: '1', required: true },
        { id: 'unitPrice', label: 'Valor Unitário (R$)', type: 'number', defaultValue: 450, step: '0.01', required: true },
        { id: 'discountPct', label: 'Desconto (%)', type: 'number', defaultValue: 0, step: '0.5' },
        { id: 'pixKey', label: 'Sua Chave Pix (para sinal)', type: 'text', placeholder: 'Ex: financeiro@suaempresa.com.br' },
        { id: 'validityDays', label: 'Validade (dias)', type: 'number', defaultValue: 7, step: '1' },
        { id: 'notes', label: 'Observações / Prazo', type: 'textarea', placeholder: 'Ex: Prazo de entrega 5 dias úteis após aprovação.' }
      ],
      sampleRecords: [
        {
          id: 'sample-orc-1',
          client: 'Clínica Sorriso Bem',
          service: 'Kit 500 Cartões + 2 Banners Lona 90x120',
          qty: 1,
          unitPrice: 680,
          discountPct: 5,
          pixKey: 'pagamentos@control4sistemas.com.br',
          validityDays: 7,
          notes: 'Entrega em 4 dias úteis após sinal de 50%.'
        },
        {
          id: 'sample-orc-2',
          client: 'Restaurante Sabor da Casa',
          service: 'Manutenção Preventiva Ar-Condicionado (4 unid.)',
          qty: 4,
          unitPrice: 180,
          discountPct: 0,
          pixKey: '11999998888',
          validityDays: 5,
          notes: 'Atendimento agendado para sábado pela manhã.'
        }
      ],
      computeRecord: function (r) {
        var qty = Math.max(1, toNum(r.qty || 1));
        var unit = Math.max(0, toNum(r.unitPrice));
        var discPct = Math.min(100, Math.max(0, toNum(r.discountPct)));
        var subtotal = qty * unit;
        var discountVal = subtotal * (discPct / 100);
        var total = Math.max(0, subtotal - discountVal);
        var signal50 = total * 0.5;
        return {
          total: total,
          subtotal: subtotal,
          discountVal: discountVal,
          signal50: signal50,
          badgeText: 'Validade: ' + (toNum(r.validityDays) || 7) + ' dias',
          headline: r.client || 'Cliente sem nome',
          subline: r.service || 'Serviço',
          highlightValue: brl(total),
          detailLine: qty + 'x ' + brl(unit) + (discPct > 0 ? ' (-' + discPct + '%)' : '') + ' • Sinal 50%: ' + brl(signal50)
        };
      },
      computeSummary: function (records) {
        var totalVal = 0;
        var totalSignal = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['orcamento-express'].computeRecord(records[i]);
          totalVal += c.total;
          totalSignal += c.signal50;
        }
        return [
          { label: 'Orçamentos Ativos', value: String(records.length), tone: 'sky' },
          { label: 'Volume Orçado', value: brl(totalVal), tone: 'emerald' },
          { label: 'Sinais Pix (50%)', value: brl(totalSignal), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['orcamento-express'].computeRecord(r);
        var lines = [
          '*ORÇAMENTO EXPRESS*',
          'Cliente: *' + (r.client || '-') + '*',
          'Item/Serviço: ' + (r.service || '-'),
          'Qtd: ' + (r.qty || 1) + ' | Unitário: ' + brl(r.unitPrice),
          c.discountVal > 0 ? 'Desconto: -' + brl(c.discountVal) : '',
          '*Total: ' + brl(c.total) + '*',
          'Sinal para início (50%): *' + brl(c.signal50) + '*',
          r.pixKey ? 'Chave Pix: ' + r.pixKey : '',
          'Validade: ' + (r.validityDays || 7) + ' dias',
          r.notes ? 'Obs: ' + r.notes : ''
        ];
        return lines.filter(Boolean).join('\n');
      }
    },

    'cardapio-qr': {
      code: 'cardapio-qr',
      name: 'Cardápio QR Code de Mesa & Balcão',
      shortName: 'Cardápio QR Code',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Monte seu cardápio digital de mesa e balcão com preços promocionais, impressão de QR/lista e pedidos no WhatsApp.',
      route: '/cardapio-qr',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'cardapio_item',
      primaryLabel: 'Adicionar Item ao Cardápio',
      deliverables: [
        'Cadastro rápido de pratos, bebidas e combos com preço promocional',
        'Visualização limpa para imprimir placa de mesa ou cardápio do dia',
        'Cálculo automático de ticket médio e economia em promoções',
        'Envio do cardápio do dia formatado no WhatsApp em 1 clique'
      ],
      fields: [
        { id: 'name', label: 'Nome do Item / Combo', type: 'text', placeholder: 'Ex: Burger Artesanal Duplo + Refri', required: true },
        { id: 'group', label: 'Categoria', type: 'select', options: ['Lanches & Pratos', 'Bebidas', 'Sobremesas', 'Combos'], defaultValue: 'Lanches & Pratos' },
        { id: 'price', label: 'Preço Normal (R$)', type: 'number', defaultValue: 34.9, step: '0.10', required: true },
        { id: 'promoPrice', label: 'Preço Promocional (R$, opcional)', type: 'number', defaultValue: 0, step: '0.10' },
        { id: 'available', label: 'Disponibilidade', type: 'select', options: ['Disponível', 'Esgotado'], defaultValue: 'Disponível' },
        { id: 'notes', label: 'Descrição / Ingredientes', type: 'textarea', placeholder: 'Ex: Pão brioche, 2x smash 90g, cheddar e bacon.' }
      ],
      sampleRecords: [
        {
          id: 'sample-card-1',
          name: 'Combo Executivo Filé de Frango',
          group: 'Combos',
          price: 36.0,
          promoPrice: 29.9,
          available: 'Disponível',
          notes: 'Arroz, feijão, salada fresca e fritas crocantes.'
        },
        {
          id: 'sample-card-2',
          name: 'Suco Natural Laranja 500ml',
          group: 'Bebidas',
          price: 12.0,
          promoPrice: 0,
          available: 'Disponível',
          notes: 'Espremido na hora, sem adição de açúcar.'
        }
      ],
      computeRecord: function (r) {
        var price = toNum(r.price);
        var promo = toNum(r.promoPrice);
        var effective = promo > 0 && promo < price ? promo : price;
        var hasPromo = promo > 0 && promo < price;
        return {
          effective: effective,
          hasPromo: hasPromo,
          isAvailable: (r.available || 'Disponível') === 'Disponível',
          badgeText: (r.group || 'Cardápio') + ' • ' + (r.available || 'Disponível'),
          headline: r.name || 'Item',
          subline: r.notes || 'Sem descrição adicional',
          highlightValue: brl(effective),
          detailLine: hasPromo ? 'De ' + brl(price) + ' por ' + brl(promo) + ' (Promoção ativa)' : 'Preço de balcão: ' + brl(price)
        };
      },
      computeSummary: function (records) {
        var availableCount = 0;
        var promoCount = 0;
        var sum = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['cardapio-qr'].computeRecord(records[i]);
          if (c.isAvailable) availableCount += 1;
          if (c.hasPromo) promoCount += 1;
          sum += c.effective;
        }
        var avg = records.length ? sum / records.length : 0;
        return [
          { label: 'Itens Disponíveis', value: availableCount + '/' + records.length, tone: 'emerald' },
          { label: 'Em Promoção', value: String(promoCount), tone: 'amber' },
          { label: 'Ticket Médio', value: brl(avg), tone: 'sky' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['cardapio-qr'].computeRecord(r);
        return [
          '*ITEM DO CARDÁPIO*',
          '*' + (r.name || '-') + '* (' + (r.group || 'Geral') + ')',
          c.hasPromo ? 'De ~' + brl(r.price) + '~ por *' + brl(c.effective) + '*' : 'Valor: *' + brl(c.effective) + '*',
          'Status: ' + (r.available || 'Disponível'),
          r.notes ? 'Detalhes: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'agenda-express': {
      code: 'agenda-express',
      name: 'Agenda Rápida de Serviços',
      shortName: 'Agenda Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize horários de atendimento, valor do serviço, confirmação no WhatsApp e previsão de faturamento do dia.',
      route: '/agenda-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'agendamento',
      primaryLabel: 'Novo Agendamento',
      deliverables: [
        'Controle de data, horário, cliente e status do atendimento',
        'Previsão automática de faturamento confirmado vs. pendente',
        'Lembrete e confirmação pronta para WhatsApp em 1 clique',
        'Impressão da agenda do dia para recepção ou equipe'
      ],
      fields: [
        { id: 'client', label: 'Nome do Cliente', type: 'text', placeholder: 'Ex: Mariana Costa', required: true },
        { id: 'service', label: 'Serviço Agendado', type: 'text', placeholder: 'Ex: Corte + Escova Modelada', required: true },
        { id: 'date', label: 'Data', type: 'date', required: true },
        { id: 'time', label: 'Horário', type: 'text', placeholder: 'Ex: 14:30', defaultValue: '14:00', required: true },
        { id: 'value', label: 'Valor (R$)', type: 'number', defaultValue: 120, step: '0.01', required: true },
        { id: 'status', label: 'Status', type: 'select', options: ['Confirmado', 'Aguardando', 'Concluído'], defaultValue: 'Confirmado' },
        { id: 'notes', label: 'Observações', type: 'textarea', placeholder: 'Ex: Cliente prefere atendimento com sinal pago.' }
      ],
      sampleRecords: [
        {
          id: 'sample-ag-1',
          client: 'Juliana Mendes',
          service: 'Design de Sobrancelha + Henna',
          date: new Date().toISOString().slice(0, 10),
          time: '10:00',
          value: 85,
          status: 'Confirmado',
          notes: 'Confirmado via WhatsApp.'
        },
        {
          id: 'sample-ag-2',
          client: 'Rafael Oliveira',
          service: 'Revisão Elétrica Residencial',
          date: new Date().toISOString().slice(0, 10),
          time: '15:30',
          value: 260,
          status: 'Aguardando',
          notes: 'Enviar lembrete 2h antes.'
        }
      ],
      computeRecord: function (r) {
        var val = toNum(r.value);
        return {
          value: val,
          isConfirmed: r.status === 'Confirmado' || r.status === 'Concluído',
          badgeText: (r.date || 'Hoje') + ' às ' + (r.time || '--:--') + ' • ' + (r.status || 'Confirmado'),
          headline: r.client || 'Cliente',
          subline: r.service || 'Serviço',
          highlightValue: brl(val),
          detailLine: r.notes || 'Sem observações registradas'
        };
      },
      computeSummary: function (records) {
        var confirmedTotal = 0;
        var pendingCount = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['agenda-express'].computeRecord(records[i]);
          if (c.isConfirmed) confirmedTotal += c.value;
          else pendingCount += 1;
        }
        return [
          { label: 'Horários na Agenda', value: String(records.length), tone: 'sky' },
          { label: 'Receita Confirmada', value: brl(confirmedTotal), tone: 'emerald' },
          { label: 'Aguardando Confirmação', value: String(pendingCount), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return [
          '*CONFIRMAÇÃO DE AGENDAMENTO*',
          'Olá, *' + (r.client || '') + '*!',
          'Seu horário está registrado:',
          '• Serviço: ' + (r.service || '-'),
          '• Data: ' + (r.date || '-') + ' às ' + (r.time || '-'),
          '• Valor: ' + brl(r.value),
          '• Status: ' + (r.status || 'Confirmado'),
          r.notes ? 'Obs: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'encomendas-express': {
      code: 'encomendas-express',
      name: 'Controle de Encomendas & Prazos',
      shortName: 'Encomendas Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie encomendas sob medida, sinal pago, saldo restante na entrega e status de produção sem perder prazos.',
      route: '/encomendas-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'encomenda',
      primaryLabel: 'Nova Encomenda',
      deliverables: [
        'Cálculo automático de saldo restante (Total menos Sinal)',
        'Controle de etapa: Recebido → Em Produção → Pronto → Entregue',
        'Aviso de entrega pronto para enviar no WhatsApp do cliente',
        'Resumo financeiro do que já entrou e do que falta receber'
      ],
      fields: [
        { id: 'client', label: 'Cliente', type: 'text', placeholder: 'Ex: Festa da Sofia', required: true },
        { id: 'item', label: 'Descrição da Encomenda', type: 'text', placeholder: 'Ex: Bolo 3kg Ninho c/ Morango + 100 Docinhos', required: true },
        { id: 'total', label: 'Valor Total (R$)', type: 'number', defaultValue: 380, step: '0.01', required: true },
        { id: 'deposit', label: 'Sinal Pago (R$)', type: 'number', defaultValue: 190, step: '0.01' },
        { id: 'dueDate', label: 'Data de Entrega', type: 'date', required: true },
        { id: 'stage', label: 'Etapa', type: 'select', options: ['Recebido', 'Em Produção', 'Pronto', 'Entregue'], defaultValue: 'Em Produção' },
        { id: 'notes', label: 'Detalhes / Personalização', type: 'textarea', placeholder: 'Ex: Retirada às 16h.' }
      ],
      sampleRecords: [
        {
          id: 'sample-enc-1',
          client: 'Camila Ferreira',
          item: '30 Lembrancinhas Maternidade Personalizadas',
          total: 450,
          deposit: 225,
          dueDate: new Date().toISOString().slice(0, 10),
          stage: 'Pronto',
          notes: 'Fita azul marinho + tag com nome.'
        },
        {
          id: 'sample-enc-2',
          client: 'Buffet Alegria',
          item: '200 Salgados Assados Sortidos',
          total: 280,
          deposit: 140,
          dueDate: new Date().toISOString().slice(0, 10),
          stage: 'Em Produção',
          notes: 'Entregar quente às 18h.'
        }
      ],
      computeRecord: function (r) {
        var total = toNum(r.total);
        var deposit = toNum(r.deposit);
        var balance = Math.max(0, total - deposit);
        return {
          total: total,
          deposit: deposit,
          balance: balance,
          badgeText: (r.stage || 'Recebido') + ' • Entrega: ' + (r.dueDate || '-'),
          headline: r.client || 'Cliente',
          subline: r.item || 'Encomenda',
          highlightValue: brl(total),
          detailLine: 'Sinal: ' + brl(deposit) + ' • Falta na entrega: ' + brl(balance)
        };
      },
      computeSummary: function (records) {
        var totalVal = 0;
        var totalBalance = 0;
        var readyCount = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['encomendas-express'].computeRecord(records[i]);
          totalVal += c.total;
          totalBalance += c.balance;
          if (records[i].stage === 'Pronto') readyCount += 1;
        }
        return [
          { label: 'Total Encomendado', value: brl(totalVal), tone: 'sky' },
          { label: 'Saldo a Receber', value: brl(totalBalance), tone: 'amber' },
          { label: 'Prontos p/ Retirada', value: String(readyCount), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['encomendas-express'].computeRecord(r);
        return [
          '*ATUALIZAÇÃO DE ENCOMENDA*',
          'Cliente: *' + (r.client || '-') + '*',
          'Pedido: ' + (r.item || '-'),
          'Status atual: *' + (r.stage || 'Em Produção') + '*',
          'Entrega prevista: ' + (r.dueDate || '-'),
          'Total: ' + brl(c.total) + ' | Pago: ' + brl(c.deposit),
          '*Saldo restante: ' + brl(c.balance) + '*',
          r.notes ? 'Obs: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'consignado-express': {
      code: 'consignado-express',
      name: 'Painel de Comissões & Consignado',
      shortName: 'Consignado Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Calcule acertos de sacolas consignadas, devoluções, comissão automática da revendedora e saldo líquido a receber.',
      route: '/consignado-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'consignado',
      primaryLabel: 'Registrar Acerto',
      deliverables: [
        'Cálculo instantâneo de peças vendidas, devolvidas e comissão (%)',
        'Valor líquido exato a receber da revendedora sem erros de planilha',
        'Prestação de contas pronta para enviar no WhatsApp em 1 clique',
        'Impressão de comprovante de acerto de sacola consignada'
      ],
      fields: [
        { id: 'reseller', label: 'Nome da Revendedora / Parceira', type: 'text', placeholder: 'Ex: Patrícia Lima', required: true },
        { id: 'kit', label: 'Lote / Sacola', type: 'text', placeholder: 'Ex: Semijoias Coleção Verão', required: true },
        { id: 'qtySent', label: 'Peças Enviadas', type: 'number', defaultValue: 30, step: '1', required: true },
        { id: 'qtySold', label: 'Peças Vendidas', type: 'number', defaultValue: 18, step: '1', required: true },
        { id: 'avgPrice', label: 'Preço Médio por Peça (R$)', type: 'number', defaultValue: 65, step: '0.01', required: true },
        { id: 'commissionPct', label: 'Comissão da Revendedora (%)', type: 'number', defaultValue: 30, step: '1', required: true },
        { id: 'notes', label: 'Observações do Acerto', type: 'textarea', placeholder: 'Ex: Acerto combinado todo dia 10.' }
      ],
      sampleRecords: [
        {
          id: 'sample-cons-1',
          reseller: 'Fernanda Souza',
          kit: 'Maleta Semijoias #14',
          qtySent: 40,
          qtySold: 25,
          avgPrice: 70,
          commissionPct: 30,
          notes: 'Devolveu 15 peças em perfeito estado.'
        },
        {
          id: 'sample-cons-2',
          reseller: 'Carla Dias',
          kit: 'Moda Fitness #08',
          qtySent: 20,
          qtySold: 12,
          avgPrice: 110,
          commissionPct: 25,
          notes: 'Pagamento via Pix no acerto.'
        }
      ],
      computeRecord: function (r) {
        var sent = Math.max(0, toNum(r.qtySent));
        var sold = Math.min(sent, Math.max(0, toNum(r.qtySold)));
        var returned = Math.max(0, sent - sold);
        var avg = Math.max(0, toNum(r.avgPrice));
        var commPct = Math.min(100, Math.max(0, toNum(r.commissionPct)));
        var gross = sold * avg;
        var commission = gross * (commPct / 100);
        var netReceive = gross - commission;
        return {
          gross: gross,
          commission: commission,
          netReceive: netReceive,
          returned: returned,
          badgeText: sold + '/' + sent + ' vendidas • Devolução: ' + returned,
          headline: r.reseller || 'Revendedora',
          subline: r.kit || 'Lote consignado',
          highlightValue: brl(netReceive),
          detailLine: 'Bruto: ' + brl(gross) + ' • Comissão (' + commPct + '%): ' + brl(commission)
        };
      },
      computeSummary: function (records) {
        var grossTotal = 0;
        var commTotal = 0;
        var netTotal = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['consignado-express'].computeRecord(records[i]);
          grossTotal += c.gross;
          commTotal += c.commission;
          netTotal += c.netReceive;
        }
        return [
          { label: 'Total Vendido Bruto', value: brl(grossTotal), tone: 'sky' },
          { label: 'Comissões Pagas', value: brl(commTotal), tone: 'amber' },
          { label: 'Líquido a Receber', value: brl(netTotal), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['consignado-express'].computeRecord(r);
        return [
          '*ACERTO DE CONSIGNADO*',
          'Revendedora: *' + (r.reseller || '-') + '*',
          'Lote: ' + (r.kit || '-'),
          'Vendidas: ' + (r.qtySold || 0) + ' de ' + (r.qtySent || 0) + ' (Devolução: ' + c.returned + ')',
          'Total Bruto: ' + brl(c.gross),
          'Sua Comissão (' + (r.commissionPct || 0) + '%): ' + brl(c.commission),
          '*Valor Líquido a Repassar: ' + brl(c.netReceive) + '*',
          r.notes ? 'Obs: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'contratos-express': {
      code: 'contratos-express',
      name: 'Gerador de Contratos & Recibos',
      shortName: 'Contratos & Recibos',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Labs • Acesso Fundador',
      price: 127,
      priceFormatted: 'R$ 127',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Emita recibos de pagamento, contratos simples de prestação de serviço e termos de garantia prontos para imprimir ou enviar.',
      route: '/contratos-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=37n8ytlf',
      hotmartOfferCode: '37n8ytlf',
      recordType: 'documento',
      primaryLabel: 'Emitir Documento',
      deliverables: [
        'Modelos prontos: Recibo, Contrato de Serviço e Termo de Garantia',
        'Layout limpo A4 para imprimir ou salvar em PDF no navegador',
        'Resumo formal pronto para enviar no WhatsApp do cliente',
        'Histórico organizado de todos os recibos e termos emitidos'
      ],
      fields: [
        { id: 'docType', label: 'Modelo de Documento', type: 'select', options: ['Recibo de Pagamento', 'Recibo de Sinal / Entrada', 'Recibo de Prestação Autônoma', 'Contrato de Prestação de Serviço', 'Contrato de Locação / Aluguel', 'Contrato de Parceria / NDA', 'Termo de Garantia'], defaultValue: 'Recibo de Pagamento' },
        { id: 'client', label: 'Nome / Razão Social do Cliente', type: 'text', placeholder: 'Ex: João Pedro Almeida', required: true },
        { id: 'docId', label: 'CPF / CNPJ do Cliente', type: 'text', placeholder: 'Ex: 123.456.789-00' },
        { id: 'subject', label: 'Objeto / Referente a', type: 'text', placeholder: 'Ex: Instalação de 2 câmeras Wi-Fi + configuração', required: true },
        { id: 'amount', label: 'Valor Total (R$)', type: 'number', defaultValue: 550, step: '0.01', required: true },
        { id: 'paymentMethod', label: 'Forma de Pagamento', type: 'select', options: ['Pix', 'Cartão de Crédito', 'Cartão de Débito', 'Dinheiro', 'Transferência'], defaultValue: 'Pix' },
        { id: 'city', label: 'Cidade / UF', type: 'text', defaultValue: 'São Paulo / SP' },
        { id: 'notes', label: 'Cláusula / Observação', type: 'textarea', placeholder: 'Ex: Garantia de 90 dias para mão de obra.' }
      ],
      sampleRecords: [
        {
          id: 'sample-doc-1',
          docType: 'Recibo de Pagamento',
          client: 'Studio Bela Forma',
          docId: '42.123.456/0001-10',
          subject: 'Manutenção mensal de identidade visual e cardápio digital',
          amount: 450,
          paymentMethod: 'Pix',
          city: 'Curitiba / PR',
          notes: 'Pagamento quitado integralmente.'
        },
        {
          id: 'sample-doc-2',
          docType: 'Recibo de Sinal / Entrada',
          client: 'Marcos Henrique Silva',
          docId: '312.654.987-00',
          subject: 'Sinal de 50% para pintura residencial (3 cômodos)',
          amount: 900,
          paymentMethod: 'Pix',
          city: 'Campinas / SP',
          notes: 'Saldo restante de R$ 900,00 na entrega do serviço.'
        }
      ],
      computeRecord: function (r) {
        var amount = toNum(r.amount);
        return {
          amount: amount,
          badgeText: (r.docType || 'Documento') + ' • ' + (r.paymentMethod || 'Pix'),
          headline: r.client || 'Cliente',
          subline: r.subject || 'Objeto do documento',
          highlightValue: brl(amount),
          detailLine: (r.docId ? 'Doc: ' + r.docId + ' • ' : '') + (r.city || 'Brasil')
        };
      },
      computeSummary: function (records) {
        var sum = 0;
        for (var i = 0; i < records.length; i += 1) {
          sum += toNum(records[i].amount);
        }
        return [
          { label: 'Documentos Emitidos', value: String(records.length), tone: 'sky' },
          { label: 'Valor Documentado', value: brl(sum), tone: 'emerald' },
          { label: 'Formato', value: 'PDF A4 + WhatsApp', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return [
          '*' + String(r.docType || 'DOCUMENTO').toUpperCase() + '*',
          'Cliente: *' + (r.client || '-') + '*' + (r.docId ? ' (' + r.docId + ')' : ''),
          'Referente a: ' + (r.subject || '-'),
          'Valor: *' + brl(r.amount) + '* via ' + (r.paymentMethod || 'Pix'),
          'Local: ' + (r.city || '-'),
          r.notes ? 'Obs: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'calc-pro': {
      code: 'calc-pro',
      name: 'Calculadora Pro de Marketplace & Precificação',
      shortName: 'Calculadora Pro',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Descubra o preço de venda ideal para Mercado Livre, Shopee, iFood ou loja própria considerando taxas, frete, imposto e lucro real.',
      route: '/calc-pro',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'precificacao',
      primaryLabel: 'Calcular & Salvar Produto',
      deliverables: [
        'Precificação exata por markup reverso (sem perder margem nas taxas)',
        'Simulação de comissão de marketplace, imposto e embalagem/frete',
        'Lucro líquido em reais (R$) e margem real (%) por unidade vendida',
        'Comparativo salvo para consultar sua tabela de preços a qualquer hora'
      ],
      fields: [
        { id: 'product', label: 'Nome do Produto', type: 'text', placeholder: 'Ex: Garrafa Térmica Inox 500ml', required: true },
        { id: 'cost', label: 'Custo do Produto (R$)', type: 'number', defaultValue: 28, step: '0.01', required: true },
        { id: 'extraCost', label: 'Embalagem + Frete Fixo (R$)', type: 'number', defaultValue: 6.5, step: '0.01' },
        { id: 'feePct', label: 'Taxa Marketplace / Cartão (%)', type: 'number', defaultValue: 18, step: '0.1' },
        { id: 'taxPct', label: 'Imposto / NF (%)', type: 'number', defaultValue: 6, step: '0.1' },
        { id: 'marginPct', label: 'Margem Líquida Desejada (%)', type: 'number', defaultValue: 25, step: '0.5' }
      ],
      sampleRecords: [
        {
          id: 'sample-calc-1',
          product: 'Kit Organizador Viagem (Shopee/ML)',
          cost: 32,
          extraCost: 7,
          feePct: 18,
          taxPct: 6,
          marginPct: 25
        },
        {
          id: 'sample-calc-2',
          product: 'Camiseta Algodão Premium (Loja Própria)',
          cost: 29,
          extraCost: 4,
          feePct: 4.5,
          taxPct: 6,
          marginPct: 35
        }
      ],
      computeRecord: function (r) {
        var cost = Math.max(0, toNum(r.cost));
        var extra = Math.max(0, toNum(r.extraCost));
        var feePct = Math.min(60, Math.max(0, toNum(r.feePct)));
        var taxPct = Math.min(40, Math.max(0, toNum(r.taxPct)));
        var marginPct = Math.min(80, Math.max(0, toNum(r.marginPct)));
        var totalCost = cost + extra;
        var divisor = Math.max(0.05, 1 - (feePct + taxPct + marginPct) / 100);
        var suggestedPrice = totalCost / divisor;
        var feesVal = suggestedPrice * ((feePct + taxPct) / 100);
        var netProfit = suggestedPrice - totalCost - feesVal;
        return {
          suggestedPrice: suggestedPrice,
          netProfit: netProfit,
          totalCost: totalCost,
          badgeText: 'Taxas+Imp: ' + (feePct + taxPct).toFixed(1) + '% • Margem: ' + marginPct + '%',
          headline: r.product || 'Produto',
          subline: 'Custo total: ' + brl(totalCost) + ' • Taxas/Imp: ' + brl(feesVal),
          highlightValue: brl(suggestedPrice),
          detailLine: 'Lucro líquido por venda: ' + brl(netProfit)
        };
      },
      computeSummary: function (records) {
        var avgPrice = 0;
        var avgProfit = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['calc-pro'].computeRecord(records[i]);
          avgPrice += c.suggestedPrice;
          avgProfit += c.netProfit;
        }
        var count = records.length || 1;
        return [
          { label: 'Produtos Precificados', value: String(records.length), tone: 'sky' },
          { label: 'Preço Médio Sugerido', value: brl(avgPrice / count), tone: 'amber' },
          { label: 'Lucro Médio / Venda', value: brl(avgProfit / count), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['calc-pro'].computeRecord(r);
        return [
          '*PRECIFICAÇÃO — ' + (r.product || 'PRODUTO') + '*',
          'Custo + Embalagem: ' + brl(c.totalCost),
          'Taxas + Impostos: ' + ((toNum(r.feePct) + toNum(r.taxPct)).toFixed(1)) + '%',
          '*Preço Ideal de Venda: ' + brl(c.suggestedPrice) + '*',
          '*Lucro Líquido Estimado: ' + brl(c.netProfit) + '*'
        ].join('\n');
      }
    },

    'kit-balcao': {
      code: 'kit-balcao',
      name: 'Kit Operação Balcão Digital',
      shortName: 'Kit Balcão',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Registre abertura/fechamento de caixa, Pix, cartão, dinheiro, sangrias e recados de turno em segundos.',
      route: '/kit-balcao',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'caixa_turno',
      primaryLabel: 'Registrar Movimento / Turno',
      deliverables: [
        'Fechamento rápido de caixa (Dinheiro + Pix/Cartão - Saídas)',
        'Registro de sangrias, despesas de balcão e recados de turno',
        'Relatório de fechamento em 1 clique para enviar no WhatsApp do dono',
        'Comprovante de turno pronto para imprimir'
      ],
      fields: [
        { id: 'shiftType', label: 'Tipo de Registro', type: 'select', options: ['Fechamento de Turno', 'Abertura de Caixa', 'Sangria / Despesa'], defaultValue: 'Fechamento de Turno' },
        { id: 'operator', label: 'Operador / Responsável', type: 'text', placeholder: 'Ex: Lucas (Turno Manhã)', required: true },
        { id: 'cash', label: 'Dinheiro (R$)', type: 'number', defaultValue: 320, step: '0.01' },
        { id: 'pixCard', label: 'Pix + Cartões (R$)', type: 'number', defaultValue: 940, step: '0.01' },
        { id: 'expenses', label: 'Saídas / Sangrias (R$)', type: 'number', defaultValue: 85, step: '0.01' },
        { id: 'notes', label: 'Recado / Ocorrências do Turno', type: 'textarea', placeholder: 'Ex: Reposição de troco R$ 50 feita às 11h.' }
      ],
      sampleRecords: [
        {
          id: 'sample-balc-1',
          shiftType: 'Fechamento de Turno',
          operator: 'Ana Paula (Manhã)',
          cash: 410,
          pixCard: 1180,
          expenses: 65,
          notes: 'Caixa batido sem divergência.'
        }
      ],
      computeRecord: function (r) {
        var cash = toNum(r.cash);
        var pixCard = toNum(r.pixCard);
        var expenses = toNum(r.expenses);
        var gross = cash + pixCard;
        var net = gross - expenses;
        return {
          gross: gross,
          expenses: expenses,
          net: net,
          badgeText: r.shiftType || 'Turno',
          headline: r.operator || 'Operador',
          subline: 'Dinheiro: ' + brl(cash) + ' • Pix/Cartão: ' + brl(pixCard),
          highlightValue: brl(net),
          detailLine: 'Bruto: ' + brl(gross) + ' • Saídas: ' + brl(expenses)
        };
      },
      computeSummary: function (records) {
        var grossTotal = 0;
        var expTotal = 0;
        var netTotal = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['kit-balcao'].computeRecord(records[i]);
          grossTotal += c.gross;
          expTotal += c.expenses;
          netTotal += c.net;
        }
        return [
          { label: 'Entradas Brutas', value: brl(grossTotal), tone: 'sky' },
          { label: 'Saídas / Sangrias', value: brl(expTotal), tone: 'amber' },
          { label: 'Saldo Líquido', value: brl(netTotal), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['kit-balcao'].computeRecord(r);
        return [
          '*BALCÃO DIGITAL — ' + String(r.shiftType || 'TURNO').toUpperCase() + '*',
          'Responsável: *' + (r.operator || '-') + '*',
          'Dinheiro: ' + brl(r.cash) + ' | Pix/Cartão: ' + brl(r.pixCard),
          'Saídas/Sangrias: ' + brl(r.expenses),
          '*Saldo Líquido do Turno: ' + brl(c.net) + '*',
          r.notes ? 'Obs: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'cofre-whatsapp': {
      code: 'cofre-whatsapp',
      name: 'Cofre de Scripts & Respostas WhatsApp',
      shortName: 'Cofre WhatsApp',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 37,
      priceFormatted: 'R$ 37',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize suas melhores mensagens de atendimento, follow-up, cobrança Pix e pós-venda para copiar ou abrir no WhatsApp em 1 clique.',
      route: '/cofre-whatsapp',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=l07vdpwo',
      hotmartOfferCode: 'l07vdpwo',
      recordType: 'script_whatsapp',
      primaryLabel: 'Salvar Script',
      deliverables: [
        'Biblioteca organizada por etapa: Primeiro Contato, Follow-up, Pix e Pós-venda',
        'Envio direto para o WhatsApp ou cópia rápida para agilizar o atendimento',
        'Padronização da comunicação da equipe inteira sem perder o tom humano',
        'Sincronização na nuvem para acessar de qualquer celular ou computador'
      ],
      fields: [
        { id: 'title', label: 'Título do Script', type: 'text', placeholder: 'Ex: Follow-up Orçamento Enviado (24h)', required: true },
        { id: 'stage', label: 'Etapa do Atendimento', type: 'select', options: ['Primeiro Contato', 'Follow-up', 'Cobrança Pix', 'Pós-venda', 'Reativação'], defaultValue: 'Follow-up' },
        { id: 'shortcut', label: 'Atalho / Tag', type: 'text', placeholder: 'Ex: #followup24h' },
        { id: 'message', label: 'Texto da Mensagem', type: 'textarea', placeholder: 'Oi! Tudo bem? Passando para saber se conseguiu analisar o orçamento...', required: true }
      ],
      sampleRecords: [
        {
          id: 'sample-wpp-1',
          title: 'Follow-up gentil após orçamento',
          stage: 'Follow-up',
          shortcut: '#followup',
          message: 'Olá! Passando para confirmar se ficou alguma dúvida sobre o orçamento que te enviei. Se quiser, já deixo reservado na agenda desta semana!'
        },
        {
          id: 'sample-wpp-2',
          title: 'Confirmação de Pedido + Chave Pix',
          stage: 'Cobrança Pix',
          shortcut: '#pix',
          message: 'Perfeito! Para confirmarmos seu pedido, segue nossa chave Pix: [SUA_CHAVE]. Assim que enviar o comprovante, já iniciamos por aqui!'
        }
      ],
      computeRecord: function (r) {
        var msg = String(r.message || '');
        return {
          charCount: msg.length,
          badgeText: (r.stage || 'Script') + (r.shortcut ? ' • ' + r.shortcut : ''),
          headline: r.title || 'Script sem título',
          subline: msg.slice(0, 140) + (msg.length > 140 ? '...' : ''),
          highlightValue: msg.length + ' chars',
          detailLine: 'Pronto para copiar ou disparar no WhatsApp'
        };
      },
      computeSummary: function (records) {
        var stages = {};
        for (var i = 0; i < records.length; i += 1) {
          var st = records[i].stage || 'Geral';
          stages[st] = true;
        }
        return [
          { label: 'Scripts Salvos', value: String(records.length), tone: 'emerald' },
          { label: 'Etapas Cobertas', value: String(Object.keys(stages).length), tone: 'sky' },
          { label: 'Uso', value: '1 Clique no WhatsApp', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return String(r.message || r.title || '');
      }
    },
    'imob-express': {
      code: 'imob-express',
      name: 'Vitrine de Imóveis & Corretores',
      shortName: 'Imob Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Portfólio rápido de imóveis para venda e locação com filtro de bairro, valor e agendamento de visita no WhatsApp.',
      route: '/imob-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'imovel',
      primaryLabel: 'Cadastrar Imóvel',
      deliverables: [
        'Ficha completa por imóvel (quartos, metragem, bairro, valor e condomínio)',
        'Envio de ficha pronta para o cliente no WhatsApp em 1 clique',
        'Simulação rápida de entrada e parcela estimada',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'title', label: 'Título do Imóvel', type: 'text', placeholder: 'Ex: Apartamento 2 Quartos Centro', required: true },
        { id: 'neighborhood', label: 'Bairro / Cidade', type: 'text', placeholder: 'Ex: Vila Ema • São José dos Campos', required: true },
        { id: 'dealType', label: 'Finalidade', type: 'select', options: ['Venda', 'Locação'], defaultValue: 'Venda' },
        { id: 'price', label: 'Valor (R$)', type: 'number', defaultValue: 380000, step: '100', required: true },
        { id: 'areaM2', label: 'Área (m²)', type: 'number', defaultValue: 68, step: '1' },
        { id: 'specs', label: 'Detalhes (Quartos / Vagas)', type: 'text', placeholder: 'Ex: 2 quartos, 1 suíte, 1 vaga' }
      ],
      sampleRecords: [
        { id: 'sample-imob-1', title: 'Apartamento Varanda Gourmet', neighborhood: 'Jardim Aquarius', dealType: 'Venda', price: 540000, areaM2: 78, specs: '2 dorms (1 suíte), 2 vagas' },
        { id: 'sample-imob-2', title: 'Casa Térrea Quintal Amplo', neighborhood: 'Urbanova', dealType: 'Locação', price: 3200, areaM2: 145, specs: '3 dorms, área gourmet, 2 vagas' }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        var area = Math.max(1, toNum(r.areaM2 || 1));
        return {
          price: price,
          badgeText: (r.dealType || 'Venda') + ' • ' + area + ' m²',
          headline: r.title || 'Imóvel sem título',
          subline: (r.neighborhood || '-') + (r.specs ? ' • ' + r.specs : ''),
          highlightValue: brl(price),
          detailLine: 'Valor por m²: ' + brl(price / area)
        };
      },
      computeSummary: function (records) {
        var total = 0;
        for (var i = 0; i < records.length; i += 1) total += toNum(records[i].price);
        return [
          { label: 'Imóveis em Carteira', value: String(records.length), tone: 'sky' },
          { label: 'VGV / Volume', value: brl(total), tone: 'emerald' },
          { label: 'Canal', value: 'Ficha WhatsApp 1-Clique', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*IMÓVEL DISPONÍVEL*', '*' + (r.title || '-') + '*', 'Finalidade: ' + (r.dealType || 'Venda'), 'Bairro: ' + (r.neighborhood || '-'), 'Área: ' + (r.areaM2 || '-') + ' m²', 'Valor: *' + brl(r.price) + '*', r.specs ? 'Detalhes: ' + r.specs : ''].filter(Boolean).join('\n');
      }
    },
    'auto-vitrine': {
      code: 'auto-vitrine',
      name: 'Catálogo de Veículos & Seminovos',
      shortName: 'Auto Vitrine',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estoque digital de veículos seminovos com ano, km, câmbio, valor e proposta direta no WhatsApp.',
      route: '/auto-vitrine',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'veiculo',
      primaryLabel: 'Cadastrar Veículo',
      deliverables: [
        'Cadastro ágil de veículos com marca, modelo, ano, km e preço',
        'Comparativo de estoque e status (Disponível / Reservado / Vendido)',
        'Ficha pronta para enviar ao comprador no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'model', label: 'Marca / Modelo / Versão', type: 'text', placeholder: 'Ex: Honda HR-V EXL 1.8 Flex', required: true },
        { id: 'year', label: 'Ano / Modelo', type: 'text', placeholder: 'Ex: 2021/2022', required: true },
        { id: 'km', label: 'Quilometragem (km)', type: 'number', defaultValue: 42000, step: '500' },
        { id: 'price', label: 'Valor de Venda (R$)', type: 'number', defaultValue: 112900, step: '100', required: true },
        { id: 'status', label: 'Status', type: 'select', options: ['Disponível', 'Reservado', 'Vendido'], defaultValue: 'Disponível' },
        { id: 'notes', label: 'Destaques / Opcionais', type: 'text', placeholder: 'Ex: Automático, único dono, manual e chave reserva' }
      ],
      sampleRecords: [
        { id: 'sample-auto-1', model: 'Toyota Corolla XEi 2.0', year: '2022/2022', km: 35000, price: 129900, status: 'Disponível', notes: 'Automático, revisões em concessionária' },
        { id: 'sample-auto-2', model: 'Hyundai HB20 Comfort 1.0', year: '2023/2023', km: 19500, price: 71900, status: 'Disponível', notes: 'Completo, multimídia, laudo cautelar aprovado' }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        return {
          price: price,
          badgeText: (r.status || 'Disponível') + ' • ' + (r.year || '-'),
          headline: r.model || 'Veículo sem modelo',
          subline: toNum(r.km).toLocaleString('pt-BR') + ' km' + (r.notes ? ' • ' + r.notes : ''),
          highlightValue: brl(price),
          detailLine: 'Entrada sugerida (30%): ' + brl(price * 0.3)
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var avail = 0;
        for (var i = 0; i < records.length; i += 1) {
          total += toNum(records[i].price);
          if ((records[i].status || 'Disponível') === 'Disponível') avail += 1;
        }
        return [
          { label: 'Veículos no Estoque', value: String(records.length), tone: 'sky' },
          { label: 'Disponíveis', value: String(avail), tone: 'emerald' },
          { label: 'Valor em Pátio', value: brl(total), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*FICHA DO VEÍCULO*', '*' + (r.model || '-') + '*', 'Ano: ' + (r.year || '-'), 'KM: ' + toNum(r.km).toLocaleString('pt-BR') + ' km', 'Valor: *' + brl(r.price) + '*', r.notes ? 'Destaques: ' + r.notes : ''].filter(Boolean).join('\n');
      }
    },
    'marmita-express': {
      code: 'marmita-express',
      name: 'Sistema para Pizzaria, Marmitaria & Planejador',
      shortName: 'Pizzaria & Marmita',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie pizzas, marmitas do dia, combos semanais, planejador de cardápio de marmitas e pedidos no WhatsApp.',
      route: '/marmita-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'marmita',
      primaryLabel: 'Adicionar Marmita / Planejamento',
      deliverables: [
        'Cardápio do dia e combos semanais com preços P / M / G',
        'Planejador semanal de marmitas (cardápio + porções + lista de preparo)',
        'Resumo automático de pedidos para cozinha e entrega',
        'Envio direto no WhatsApp com chave Pix'
      ],
      fields: [
        { id: 'name', label: 'Nome da Marmita / Combo', type: 'text', placeholder: 'Ex: Executiva Frango Grelhado + Salada', required: true },
        { id: 'size', label: 'Tamanho / Pacote', type: 'select', options: ['P (400g)', 'M (550g)', 'G (750g)', 'Combo 5 unid', 'Combo 10 unid'], defaultValue: 'M (550g)' },
        { id: 'price', label: 'Preço (R$)', type: 'number', defaultValue: 24, step: '0.50', required: true },
        { id: 'deliveryFee', label: 'Taxa Entrega (R$)', type: 'number', defaultValue: 5, step: '0.50' },
        { id: 'notes', label: 'Acompanhamentos', type: 'text', placeholder: 'Ex: Arroz integral, feijão carioca e legumes' }
      ],
      sampleRecords: [
        { id: 'sample-mar-1', name: 'Bife Acebolado Tradicional', size: 'M (550g)', price: 25, deliveryFee: 5, notes: 'Arroz, feijão, farofa e batata sauté' },
        { id: 'sample-mar-2', name: 'Kit Semana Fit (5 Marmitas)', size: 'Combo 5 unid', price: 110, deliveryFee: 0, notes: 'Frango, patinho moído e tilápia' }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        var fee = Math.max(0, toNum(r.deliveryFee));
        return {
          total: price + fee,
          badgeText: r.size || 'M',
          headline: r.name || 'Marmita',
          subline: r.notes || 'Cardápio do dia',
          highlightValue: brl(price),
          detailLine: fee > 0 ? 'Com entrega: ' + brl(price + fee) : 'Entrega grátis'
        };
      },
      computeSummary: function (records) {
        var sum = 0;
        for (var i = 0; i < records.length; i += 1) sum += toNum(records[i].price);
        var avg = records.length ? sum / records.length : 0;
        return [
          { label: 'Opções Ativas', value: String(records.length), tone: 'sky' },
          { label: 'Ticket Médio', value: brl(avg), tone: 'emerald' },
          { label: 'Pedido', value: 'Direto no WhatsApp', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*CARDÁPIO DE HOJE*', '*' + (r.name || '-') + '* (' + (r.size || 'M') + ')', 'Valor: *' + brl(r.price) + '*', r.notes ? 'Acompanha: ' + r.notes : ''].filter(Boolean).join('\n');
      }
    },
    'mensalidade-express': {
      code: 'mensalidade-express',
      name: 'Controle de Mensalidades & Alunos',
      shortName: 'Mensalidades',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle vencimentos de alunos, personal, aulas e planos mensais com lembrete Pix em 1 clique.',
      route: '/mensalidade-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'mensalidade',
      primaryLabel: 'Cadastrar Aluno / Plano',
      deliverables: [
        'Lista de alunos ativos, vencimento e status (Em dia / A vencer / Atrasado)',
        'Cobrança amigável com chave Pix pronta para WhatsApp',
        'Resumo mensal de receita prevista e recebida',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'student', label: 'Nome do Aluno / Cliente', type: 'text', placeholder: 'Ex: Mariana Costa', required: true },
        { id: 'plan', label: 'Plano / Modalidade', type: 'text', placeholder: 'Ex: Pilates 2x/semana', required: true },
        { id: 'amount', label: 'Mensalidade (R$)', type: 'number', defaultValue: 220, step: '1', required: true },
        { id: 'dueDay', label: 'Dia de Vencimento', type: 'number', defaultValue: 10, step: '1' },
        { id: 'status', label: 'Status do Mês', type: 'select', options: ['Pago', 'A Vencer', 'Atrasado'], defaultValue: 'A Vencer' },
        { id: 'pixKey', label: 'Sua Chave Pix', type: 'text', placeholder: 'Ex: studio@gmail.com' }
      ],
      sampleRecords: [
        { id: 'sample-men-1', student: 'Carlos Eduardo', plan: 'Personal 3x/semana', amount: 480, dueDay: 10, status: 'Pago', pixKey: '12999998888' },
        { id: 'sample-men-2', student: 'Fernanda Lima', plan: 'Aulas de Inglês', amount: 260, dueDay: 15, status: 'A Vencer', pixKey: '12999998888' }
      ],
      computeRecord: function (r) {
        var amount = Math.max(0, toNum(r.amount));
        return {
          amount: amount,
          badgeText: (r.status || 'A Vencer') + ' • Dia ' + (r.dueDay || 10),
          headline: r.student || 'Aluno',
          subline: r.plan || 'Plano Mensal',
          highlightValue: brl(amount),
          detailLine: r.pixKey ? 'Pix: ' + r.pixKey : 'Lembrete pronto para WhatsApp'
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var paid = 0;
        for (var i = 0; i < records.length; i += 1) {
          var v = toNum(records[i].amount);
          total += v;
          if (records[i].status === 'Pago') paid += v;
        }
        return [
          { label: 'Alunos Ativos', value: String(records.length), tone: 'sky' },
          { label: 'Recebido no Mês', value: brl(paid), tone: 'emerald' },
          { label: 'Previsão Total', value: brl(total), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['Olá ' + (r.student || '') + '! Tudo bem?', 'Lembrete amigável da sua mensalidade (' + (r.plan || 'Plano') + ') com vencimento dia ' + (r.dueDay || 10) + '.', 'Valor: *' + brl(r.amount) + '*', r.pixKey ? 'Chave Pix: `' + r.pixKey + '`' : ''].filter(Boolean).join('\n');
      }
    },
    'os-express': {
      code: 'os-express',
      name: 'Ordem de Serviço & Assistência Técnica',
      shortName: 'OS Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Registre aparelhos, defeito relatado, orçamento, status de bancada e envie a OS pronta no WhatsApp.',
      route: '/os-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'os',
      primaryLabel: 'Nova Ordem de Serviço',
      deliverables: [
        'Abertura de OS com cliente, equipamento, defeito e valor estimado',
        'Status em tempo real (Em Análise / Aprovado / Pronto)',
        'Impressão limpa para balcão e envio no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Cliente', type: 'text', placeholder: 'Ex: João Pedro', required: true },
        { id: 'device', label: 'Equipamento / Modelo', type: 'text', placeholder: 'Ex: iPhone 13 128GB / Notebook Dell', required: true },
        { id: 'issue', label: 'Defeito / Serviço Solicitado', type: 'text', placeholder: 'Ex: Troca de tela + limpeza interna', required: true },
        { id: 'price', label: 'Valor do Serviço (R$)', type: 'number', defaultValue: 350, step: '10', required: true },
        { id: 'status', label: 'Status na Bancada', type: 'select', options: ['Em Análise', 'Aguardando Aprovação', 'Em Reparo', 'Pronto para Retirada'], defaultValue: 'Em Análise' }
      ],
      sampleRecords: [
        { id: 'sample-os-1', client: 'Rafael Mendes', device: 'Notebook Lenovo IdeaPad', issue: 'Troca de SSD + formatação', price: 390, status: 'Em Reparo' },
        { id: 'sample-os-2', client: 'Paula Souza', device: 'Samsung Galaxy S22', issue: 'Troca de conector de carga', price: 220, status: 'Pronto para Retirada' }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        return {
          price: price,
          badgeText: r.status || 'Em Análise',
          headline: (r.client || 'Cliente') + ' • ' + (r.device || 'Equipamento'),
          subline: r.issue || '-',
          highlightValue: brl(price),
          detailLine: 'Status: ' + (r.status || 'Em Análise')
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var ready = 0;
        for (var i = 0; i < records.length; i += 1) {
          total += toNum(records[i].price);
          if (records[i].status === 'Pronto para Retirada') ready += 1;
        }
        return [
          { label: 'OS Abertas', value: String(records.length), tone: 'sky' },
          { label: 'Prontas p/ Retirada', value: String(ready), tone: 'emerald' },
          { label: 'Valor em Bancada', value: brl(total), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*ORDEM DE SERVIÇO*', 'Cliente: ' + (r.client || '-'), 'Equipamento: ' + (r.device || '-'), 'Serviço: ' + (r.issue || '-'), 'Status: *' + (r.status || 'Em Análise') + '*', 'Valor: *' + brl(r.price) + '*'].join('\n');
      }
    },
    'obra-express': {
      code: 'obra-express',
      name: 'Controle de Obras & Reformas',
      shortName: 'Obra Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Acompanhe etapas da obra, materiais, diárias e pagamentos por cliente sem planilhas travadas.',
      route: '/obra-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'obra',
      primaryLabel: 'Lançar Etapa / Gasto',
      deliverables: [
        'Controle por etapa/ambiente com orçamento previsto vs. realizado',
        'Registro de materiais, mão de obra e saldo restante',
        'Relatório pronto para enviar ao cliente no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'project', label: 'Obra / Cliente', type: 'text', placeholder: 'Ex: Reforma Ap. 402 - Sr. Marcos', required: true },
        { id: 'stage', label: 'Etapa / Ambiente', type: 'text', placeholder: 'Ex: Elétrica + Gesso Sala', required: true },
        { id: 'budget', label: 'Orçado (R$)', type: 'number', defaultValue: 4500, step: '50', required: true },
        { id: 'spent', label: 'Gasto / Pago até agora (R$)', type: 'number', defaultValue: 2200, step: '50' },
        { id: 'status', label: 'Andamento', type: 'select', options: ['Não Iniciada', 'Em Execução', 'Concluída'], defaultValue: 'Em Execução' }
      ],
      sampleRecords: [
        { id: 'sample-obra-1', project: 'Casa Condomínio Floradas', stage: 'Pintura Interna Completa', budget: 6800, spent: 3400, status: 'Em Execução' },
        { id: 'sample-obra-2', project: 'Loja Centro', stage: 'Piso Porcelanato', budget: 5200, spent: 5200, status: 'Concluída' }
      ],
      computeRecord: function (r) {
        var budget = Math.max(0, toNum(r.budget));
        var spent = Math.max(0, toNum(r.spent));
        var balance = budget - spent;
        return {
          budget: budget,
          spent: spent,
          badgeText: r.status || 'Em Execução',
          headline: r.project || 'Obra',
          subline: r.stage || 'Etapa',
          highlightValue: brl(budget),
          detailLine: 'Realizado: ' + brl(spent) + ' • Saldo: ' + brl(balance)
        };
      },
      computeSummary: function (records) {
        var b = 0;
        var s = 0;
        for (var i = 0; i < records.length; i += 1) {
          b += toNum(records[i].budget);
          s += toNum(records[i].spent);
        }
        return [
          { label: 'Etapas / Obras', value: String(records.length), tone: 'sky' },
          { label: 'Total Orçado', value: brl(b), tone: 'emerald' },
          { label: 'Saldo Restante', value: brl(b - s), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        var bal = toNum(r.budget) - toNum(r.spent);
        return ['*RELATÓRIO DE OBRA*', 'Projeto: ' + (r.project || '-'), 'Etapa: ' + (r.stage || '-'), 'Status: ' + (r.status || '-'), 'Orçado: ' + brl(r.budget) + ' | Pago: ' + brl(r.spent), 'Saldo: *' + brl(bal) + '*'].join('\n');
      }
    },
    'estetica-agenda': {
      code: 'estetica-agenda',
      name: 'Sistema para Salão & Estética',
      shortName: 'Salão & Estética',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle atendimentos, sessões de pacotes fechados, retornos e confirmação automática no WhatsApp.',
      route: '/estetica-agenda',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'sessao',
      primaryLabel: 'Novo Pacote / Sessão',
      deliverables: [
        'Controle de sessões realizadas vs. restantes por paciente',
        'Lembrete de retorno e confirmação de horário em 1 clique',
        'Resumo financeiro de pacotes e procedimentos',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Paciente / Cliente', type: 'text', placeholder: 'Ex: Juliana Almeida', required: true },
        { id: 'procedure', label: 'Procedimento / Pacote', type: 'text', placeholder: 'Ex: Drenagem Linfática (10 sessões)', required: true },
        { id: 'totalSessions', label: 'Total de Sessões', type: 'number', defaultValue: 10, step: '1', required: true },
        { id: 'doneSessions', label: 'Sessões Realizadas', type: 'number', defaultValue: 3, step: '1' },
        { id: 'nextDate', label: 'Próximo Horário', type: 'text', placeholder: 'Ex: Quinta 15:00' },
        { id: 'price', label: 'Valor do Pacote (R$)', type: 'number', defaultValue: 950, step: '10' }
      ],
      sampleRecords: [
        { id: 'sample-est-1', client: 'Camila Ferreira', procedure: 'Limpeza de Pele + Peeling', totalSessions: 4, doneSessions: 1, nextDate: 'Sexta 14:30', price: 680 },
        { id: 'sample-est-2', client: 'Beatriz Rocha', procedure: 'Criolipólise + Radiofrequência', totalSessions: 6, doneSessions: 4, nextDate: 'Segunda 10:00', price: 1490 }
      ],
      computeRecord: function (r) {
        var total = Math.max(1, toNum(r.totalSessions || 1));
        var done = Math.min(total, Math.max(0, toNum(r.doneSessions)));
        var left = Math.max(0, total - done);
        return {
          price: toNum(r.price),
          badgeText: done + '/' + total + ' sessões',
          headline: r.client || 'Paciente',
          subline: (r.procedure || '-') + (r.nextDate ? ' • Próx: ' + r.nextDate : ''),
          highlightValue: brl(r.price),
          detailLine: left + (left === 1 ? ' sessão restante' : ' sessões restantes')
        };
      },
      computeSummary: function (records) {
        var totalVal = 0;
        var remaining = 0;
        for (var i = 0; i < records.length; i += 1) {
          totalVal += toNum(records[i].price);
          remaining += Math.max(0, toNum(records[i].totalSessions || 1) - toNum(records[i].doneSessions));
        }
        return [
          { label: 'Pacotes Ativos', value: String(records.length), tone: 'sky' },
          { label: 'Sessões a Realizar', value: String(remaining), tone: 'emerald' },
          { label: 'Valor em Pacotes', value: brl(totalVal), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        var left = Math.max(0, toNum(r.totalSessions || 1) - toNum(r.doneSessions));
        return ['Olá ' + (r.client || '') + '! ✨', 'Passando para confirmar sua próxima sessão de *' + (r.procedure || 'Estética') + '*:', 'Horário: *' + (r.nextDate || 'A confirmar') + '*', 'Sessões restantes no pacote: ' + left].join('\n');
      }
    },
    'locacao-express': {
      code: 'locacao-express',
      name: 'Aluguel de Trajes, Festas & Equipamentos',
      shortName: 'Locação Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie reservas, datas de retirada e devolução, caução e saldo a receber sem conflito de agenda.',
      route: '/locacao-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'locacao',
      primaryLabel: 'Nova Reserva',
      deliverables: [
        'Controle de retirada, devolução, caução e saldo da reserva',
        'Comprovante de locação pronto para imprimir ou enviar no WhatsApp',
        'Visão rápida de itens reservados e devoluções pendentes',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Cliente', type: 'text', placeholder: 'Ex: Lucas Martins', required: true },
        { id: 'item', label: 'Item / Traje / Kit', type: 'text', placeholder: 'Ex: Terno Slim Azul + Sapato 41', required: true },
        { id: 'pickupDate', label: 'Retirada', type: 'text', placeholder: 'Ex: 12/12 às 14h', required: true },
        { id: 'returnDate', label: 'Devolução', type: 'text', placeholder: 'Ex: 15/12 até 12h' },
        { id: 'price', label: 'Valor Locação (R$)', type: 'number', defaultValue: 280, step: '10', required: true },
        { id: 'deposit', label: 'Sinal / Caução Pago (R$)', type: 'number', defaultValue: 140, step: '10' }
      ],
      sampleRecords: [
        { id: 'sample-loc-1', client: 'Mariana Alves', item: 'Kit Pegue e Monte Provençal', pickupDate: 'Sábado 09:00', returnDate: 'Segunda 11:00', price: 240, deposit: 120 },
        { id: 'sample-loc-2', client: 'Eduardo Silva', item: 'Betoneira 400L + Andaime', pickupDate: '10/12', returnDate: '14/12', price: 420, deposit: 200 }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        var dep = Math.max(0, toNum(r.deposit));
        var rest = Math.max(0, price - dep);
        return {
          price: price,
          rest: rest,
          badgeText: 'Retirada: ' + (r.pickupDate || '-'),
          headline: (r.client || 'Cliente') + ' • ' + (r.item || 'Item'),
          subline: 'Devolução: ' + (r.returnDate || 'A combinar'),
          highlightValue: brl(price),
          detailLine: 'Pago: ' + brl(dep) + ' • Falta: ' + brl(rest)
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var toReceive = 0;
        for (var i = 0; i < records.length; i += 1) {
          var p = toNum(records[i].price);
          var d = toNum(records[i].deposit);
          total += p;
          toReceive += Math.max(0, p - d);
        }
        return [
          { label: 'Reservas Ativas', value: String(records.length), tone: 'sky' },
          { label: 'Total Contratado', value: brl(total), tone: 'emerald' },
          { label: 'Saldo na Retirada', value: brl(toReceive), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        var rest = Math.max(0, toNum(r.price) - toNum(r.deposit));
        return ['*COMPROVANTE DE RESERVA*', 'Cliente: ' + (r.client || '-'), 'Item: *' + (r.item || '-') + '*', 'Retirada: ' + (r.pickupDate || '-') + ' | Devolução: ' + (r.returnDate || '-'), 'Total: ' + brl(r.price) + ' | Saldo restante: *' + brl(rest) + '*'].join('\n');
      }
    },
    'financas-casal': {
      code: 'financas-casal',
      name: 'Controle Financeiro Casal & PME',
      shortName: 'Finanças Casal/PME',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize despesas compartilhadas, fluxo simples de pequena empresa, metas e divisão mensal sem planilhas.',
      route: '/financas-casal',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'despesa',
      primaryLabel: 'Lançar Despesa / Meta',
      deliverables: [
        'Lançamento simples de despesas da casa, PME, contas e metas',
        'Resumo automático do total mensal e divisão por responsável',
        'Exportação JSON/CSV e resumo pronto para compartilhar no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'item', label: 'Descrição da Conta / Meta', type: 'text', placeholder: 'Ex: Supermercado do Mês / Aluguel / Fornecedor', required: true },
        { id: 'category', label: 'Categoria', type: 'select', options: ['Casa & Contas', 'PME / Operacional', 'Mercado', 'Lazer', 'Meta / Reserva', 'Transporte'], defaultValue: 'Casa & Contas' },
        { id: 'amount', label: 'Valor (R$)', type: 'number', defaultValue: 450, step: '1', required: true },
        { id: 'payer', label: 'Quem Pagou / Responsável', type: 'select', options: ['Dividido 50/50', 'Parceiro(a) A', 'Parceiro(a) B', 'Caixa PME'], defaultValue: 'Dividido 50/50' }
      ],
      sampleRecords: [
        { id: 'sample-fin-1', item: 'Aluguel + Condomínio', category: 'Casa & Contas', amount: 2200, payer: 'Dividido 50/50' },
        { id: 'sample-fin-2', item: 'Reserva Viagem Férias', category: 'Meta / Reserva', amount: 600, payer: 'Dividido 50/50' }
      ],
      computeRecord: function (r) {
        var amount = Math.max(0, toNum(r.amount));
        return {
          amount: amount,
          badgeText: r.category || 'Casa',
          headline: r.item || 'Despesa',
          subline: 'Divisão: ' + (r.payer || 'Dividido 50/50'),
          highlightValue: brl(amount),
          detailLine: r.payer === 'Dividido 50/50' ? 'Cada um: ' + brl(amount / 2) : 'Lançado para ' + r.payer
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var half = 0;
        for (var i = 0; i < records.length; i += 1) {
          var v = toNum(records[i].amount);
          total += v;
          if ((records[i].payer || 'Dividido 50/50') === 'Dividido 50/50') half += v / 2;
        }
        return [
          { label: 'Lançamentos', value: String(records.length), tone: 'sky' },
          { label: 'Total do Mês', value: brl(total), tone: 'emerald' },
          { label: 'Cota 50/50 (cada)', value: brl(half), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*RESUMO FINANCEIRO*', (r.item || '-') + ' (' + (r.category || 'Casa') + ')', 'Valor: *' + brl(r.amount) + '*', 'Divisão: ' + (r.payer || 'Dividido 50/50')].join('\n');
      }
    },

    'crm-express': {
      code: 'crm-express',
      name: 'CRM Simples para Prestadores',
      shortName: 'CRM Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Acompanhe leads, orçamentos enviados, retornos pendentes e fechamentos no WhatsApp sem CRM complexo.',
      route: '/crm-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'lead_crm',
      primaryLabel: 'Novo Contato / Lead',
      deliverables: [
        'Funil simples: Novo Lead → Orçamento Enviado → Negociação → Fechado',
        'Previsão automática de valor em negociação vs. fechado',
        'Mensagem de follow-up pronta para WhatsApp em 1 clique',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Nome do Cliente / Empresa', type: 'text', placeholder: 'Ex: Clínica Vida Plena', required: true },
        { id: 'phone', label: 'WhatsApp do Cliente', type: 'text', placeholder: 'Ex: (11) 99999-8888' },
        { id: 'service', label: 'Serviço de Interesse', type: 'text', placeholder: 'Ex: Instalação de 2 aparelhos split', required: true },
        { id: 'stage', label: 'Etapa do Funil', type: 'select', options: ['Novo Lead', 'Orçamento Enviado', 'Em Negociação', 'Fechado', 'Concluído'], defaultValue: 'Novo Lead' },
        { id: 'value', label: 'Valor Estimado (R$)', type: 'number', defaultValue: 650, step: '1', required: true },
        { id: 'nextFollowUp', label: 'Próximo Retorno', type: 'text', placeholder: 'Ex: Amanhã 14h' },
        { id: 'notes', label: 'Observações', type: 'textarea', placeholder: 'Ex: Pediu opção de pagamento em 2x.' }
      ],
      sampleRecords: [
        {
          id: 'sample-crm-1',
          client: 'Condomínio Parque Verde',
          phone: '(12) 98888-1122',
          service: 'Revisão elétrica de áreas comuns',
          stage: 'Orçamento Enviado',
          value: 1450,
          nextFollowUp: 'Quinta-feira 10h',
          notes: 'Síndico pediu envio do PDF no WhatsApp.'
        },
        {
          id: 'sample-crm-2',
          client: 'Padaria Central',
          phone: '(11) 97777-3344',
          service: 'Manutenção preventiva de balcão refrigerado',
          stage: 'Fechado',
          value: 780,
          nextFollowUp: 'Visita agendada',
          notes: 'Sinal de 50% confirmado via Pix.'
        }
      ],
      computeRecord: function (r) {
        var val = Math.max(0, toNum(r.value));
        var stage = r.stage || 'Novo Lead';
        return {
          value: val,
          isClosed: stage === 'Fechado' || stage === 'Concluído',
          badgeText: stage + (r.nextFollowUp ? ' • Retorno: ' + r.nextFollowUp : ''),
          headline: r.client || 'Cliente',
          subline: r.service || 'Serviço',
          highlightValue: brl(val),
          detailLine: (r.phone ? r.phone + ' • ' : '') + (r.notes || 'Sem observações')
        };
      },
      computeSummary: function (records) {
        var openVal = 0;
        var closedVal = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['crm-express'].computeRecord(records[i]);
          if (c.isClosed) closedVal += c.value;
          else openVal += c.value;
        }
        return [
          { label: 'Contatos no Funil', value: String(records.length), tone: 'sky' },
          { label: 'Em Negociação', value: brl(openVal), tone: 'amber' },
          { label: 'Fechado', value: brl(closedVal), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        return [
          '*FOLLOW-UP COMERCIAL*',
          'Olá, *' + (r.client || 'cliente') + '*! Tudo bem?',
          'Passando para confirmar sobre: ' + (r.service || 'nosso orçamento') + ' (' + brl(r.value) + ').',
          r.nextFollowUp ? 'Combinado para: ' + r.nextFollowUp : '',
          'Posso te ajudar a concluir hoje?'
        ].filter(Boolean).join('\n');
      }
    },

    'estoque-express': {
      code: 'estoque-express',
      name: 'Controle de Estoque Simples',
      shortName: 'Estoque Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle entradas, saídas, estoque mínimo e valor parado em mercadorias sem planilhas confusas.',
      route: '/estoque-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'estoque_item',
      primaryLabel: 'Cadastrar Item no Estoque',
      deliverables: [
        'Alerta visual automático quando o item atinge o estoque mínimo',
        'Cálculo instantâneo do capital total imobilizado em estoque',
        'Lista de reposição pronta para enviar ao fornecedor no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'item', label: 'Nome do Produto / Insumo', type: 'text', placeholder: 'Ex: Embalagem Kraft M (pct 50 un)', required: true },
        { id: 'sku', label: 'Código / SKU (opcional)', type: 'text', placeholder: 'Ex: EMB-012' },
        { id: 'category', label: 'Categoria', type: 'select', options: ['Produtos', 'Insumos', 'Peças', 'Embalagens'], defaultValue: 'Produtos' },
        { id: 'qty', label: 'Quantidade Atual', type: 'number', defaultValue: 12, step: '1', required: true },
        { id: 'minQty', label: 'Estoque Mínimo', type: 'number', defaultValue: 5, step: '1', required: true },
        { id: 'unitCost', label: 'Custo Unitário (R$)', type: 'number', defaultValue: 24.5, step: '0.01', required: true },
        { id: 'notes', label: 'Fornecedor / Observação', type: 'textarea', placeholder: 'Ex: Fornecedor Distribuidora Sul' }
      ],
      sampleRecords: [
        {
          id: 'sample-est-1',
          item: 'Cabo Flexível 2,5mm (rolo 100m)',
          sku: 'CAB-25',
          category: 'Insumos',
          qty: 3,
          minQty: 5,
          unitCost: 145,
          notes: 'Repor esta semana com distribuidor.'
        },
        {
          id: 'sample-est-2',
          item: 'Caixa Kraft Delivery G (pct 50 un)',
          sku: 'EMB-G50',
          category: 'Embalagens',
          qty: 14,
          minQty: 6,
          unitCost: 38,
          notes: 'Estoque confortável para a quinzena.'
        }
      ],
      computeRecord: function (r) {
        var qty = Math.max(0, toNum(r.qty));
        var minQty = Math.max(0, toNum(r.minQty));
        var unitCost = Math.max(0, toNum(r.unitCost));
        var totalVal = qty * unitCost;
        var isLow = qty <= minQty;
        return {
          totalVal: totalVal,
          isLow: isLow,
          badgeText: (r.category || 'Estoque') + ' • ' + (isLow ? '⚠️ Repor Estoque' : 'OK'),
          headline: r.item || 'Item',
          subline: (r.sku ? 'SKU: ' + r.sku + ' • ' : '') + 'Qtd: ' + qty + ' (Mín: ' + minQty + ')',
          highlightValue: brl(totalVal),
          detailLine: 'Custo unitário: ' + brl(unitCost) + (r.notes ? ' • ' + r.notes : '')
        };
      },
      computeSummary: function (records) {
        var totalVal = 0;
        var lowCount = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['estoque-express'].computeRecord(records[i]);
          totalVal += c.totalVal;
          if (c.isLow) lowCount += 1;
        }
        return [
          { label: 'Itens Cadastrados', value: String(records.length), tone: 'sky' },
          { label: 'Alertas de Reposição', value: String(lowCount), tone: 'amber' },
          { label: 'Valor em Estoque', value: brl(totalVal), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['estoque-express'].computeRecord(r);
        return [
          '*CONTROLE DE ESTOQUE*',
          'Item: *' + (r.item || '-') + '*' + (r.sku ? ' (' + r.sku + ')' : ''),
          'Quantidade atual: *' + (r.qty || 0) + '* | Mínimo: ' + (r.minQty || 0),
          c.isLow ? 'Status: *REPOSIÇÃO NECESSÁRIA*' : 'Status: Estoque OK',
          r.notes ? 'Obs: ' + r.notes : ''
        ].filter(Boolean).join('\n');
      }
    },

    'vitrine-express': {
      code: 'vitrine-express',
      name: 'Vitrine Express WhatsApp',
      shortName: 'Vitrine Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Consolidado',
      price: 397,
      priceFormatted: 'R$ 397',
      billing: 'Pagamento único • Sem taxa por venda',
      tagline: 'Catálogo digital com pedidos no WhatsApp, Pix automático e painel próprio em 24h.',
      route: '/vitrine-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=iz12wh6q',
      hotmartOfferCode: 'iz12wh6q',
      recordType: 'catalogo_item',
      primaryLabel: 'Simular Produto na Vitrine',
      deliverables: [
        'Loja publicada em control4sistemas.com.br/loja/sua-marca',
        'Painel Admin com PIN exclusivo + importador rápido de catálogo',
        'Pedidos estruturados direto no WhatsApp + QR Code Pix automático',
        'Garantia Hotmart 7 dias + zero comissão por venda'
      ],
      fields: [
        { id: 'name', label: 'Nome do Produto', type: 'text', placeholder: 'Ex: Kit Camisetas Algodão Premium (3 un)', required: true },
        { id: 'category', label: 'Categoria', type: 'select', options: ['Destaques', 'Mais Vendidos', 'Promoções', 'Novidades'], defaultValue: 'Destaques' },
        { id: 'price', label: 'Preço (R$)', type: 'number', defaultValue: 129.9, step: '0.10', required: true },
        { id: 'stock', label: 'Disponibilidade', type: 'select', options: ['Em Estoque', 'Sob Encomenda', 'Esgotado'], defaultValue: 'Em Estoque' },
        { id: 'notes', label: 'Descrição Curta', type: 'textarea', placeholder: 'Ex: Tamanhos P, M, G e GG. Envio em 24h.' }
      ],
      sampleRecords: [
        { id: 'sample-vit-1', name: 'Tênis Casual Couro Legítimo', category: 'Destaques', price: 249.9, stock: 'Em Estoque', notes: 'Numeração 38 ao 43 • Pix com 5% off.' },
        { id: 'sample-vit-2', name: 'Mochila Executiva Impermeável', category: 'Mais Vendidos', price: 189.0, stock: 'Em Estoque', notes: 'Compartimento para notebook 15.6".' }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        return {
          price: price,
          badgeText: (r.category || 'Vitrine') + ' • ' + (r.stock || 'Em Estoque'),
          headline: r.name || 'Produto',
          subline: r.notes || 'Sem descrição',
          highlightValue: brl(price),
          detailLine: 'Pedido direto no WhatsApp • Taxa 0%'
        };
      },
      computeSummary: function (records) {
        var sum = 0;
        for (var i = 0; i < records.length; i += 1) sum += Math.max(0, toNum(records[i].price));
        return [
          { label: 'Produtos na Vitrine', value: String(records.length), tone: 'sky' },
          { label: 'Ticket Médio', value: brl(records.length ? sum / records.length : 0), tone: 'emerald' },
          { label: 'Comissão / Taxa', value: '0%', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*PEDIDO VITRINE EXPRESS*', 'Produto: *' + (r.name || '-') + '*', 'Valor: *' + brl(r.price) + '*', r.notes ? 'Obs: ' + r.notes : ''].filter(Boolean).join('\n');
      }
    },

    'pagina-vendas-express': {
      code: 'pagina-vendas-express',
      name: 'Página de Vendas Express',
      shortName: 'Página de Vendas',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estruture oferta, benefícios, garantia, FAQ e botão de checkout/WhatsApp para vender seu produto ou serviço em 24h.',
      route: '/pagina-vendas-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'pagina_vendas',
      primaryLabel: 'Criar Bloco de Oferta',
      deliverables: [
        'Estrutura completa: Promessa, Benefícios, Oferta, Garantia e CTA',
        'Link direto para checkout ou fechamento no WhatsApp',
        'Exportação pronta para publicar ou compartilhar no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'offerName', label: 'Nome do Produto / Serviço', type: 'text', placeholder: 'Ex: Consultoria Express de Tráfego Local', required: true },
        { id: 'headline', label: 'Promessa Principal (Headline)', type: 'text', placeholder: 'Ex: Lotamos sua agenda local em 15 dias com anúncios diretos', required: true },
        { id: 'price', label: 'Preço da Oferta (R$)', type: 'number', defaultValue: 297, step: '1', required: true },
        { id: 'guarantee', label: 'Garantia', type: 'select', options: ['7 dias incondicional', '15 dias', '30 dias', 'Sem garantia adicional'], defaultValue: '7 dias incondicional' },
        { id: 'ctaText', label: 'Texto do Botão (CTA)', type: 'text', defaultValue: 'Quero Garantir Minha Vaga' },
        { id: 'benefits', label: 'Principais Entregáveis', type: 'textarea', placeholder: 'Ex: Configuração de campanha + criativos + acompanhamento 15 dias' }
      ],
      sampleRecords: [
        {
          id: 'sample-pv-1',
          offerName: 'Pacote Clareamento + Limpeza Dental',
          headline: 'Sorriso mais branco em 2 sessões com avaliação inclusa',
          price: 490,
          guarantee: '7 dias incondicional',
          ctaText: 'Agendar Avaliação no WhatsApp',
          benefits: 'Avaliação completa, profilaxia e 2 sessões de clareamento.'
        }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.price));
        return {
          price: price,
          badgeText: 'Garantia: ' + (r.guarantee || '7 dias'),
          headline: r.offerName || 'Oferta',
          subline: r.headline || 'Headline da página',
          highlightValue: brl(price),
          detailLine: 'CTA: "' + (r.ctaText || 'Comprar Agora') + '"'
        };
      },
      computeSummary: function (records) {
        var sum = 0;
        for (var i = 0; i < records.length; i += 1) sum += Math.max(0, toNum(records[i].price));
        return [
          { label: 'Ofertas Estruturadas', value: String(records.length), tone: 'sky' },
          { label: 'Ticket Médio', value: brl(records.length ? sum / records.length : 0), tone: 'emerald' },
          { label: 'Entrega', value: '24h no ar', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*' + (r.offerName || 'OFERTA') + '*', r.headline || '', 'Investimento: *' + brl(r.price) + '*', r.benefits ? 'Inclui: ' + r.benefits : '', 'Garantia: ' + (r.guarantee || '7 dias')].filter(Boolean).join('\n');
      }
    },

    'proposta-express': {
      code: 'proposta-express',
      name: 'Gerador de Propostas Comerciais',
      shortName: 'Proposta Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Monte propostas comerciais com escopo, cronograma, condições de pagamento e PDF limpo para fechar contratos maiores.',
      route: '/proposta-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      recordType: 'proposta',
      primaryLabel: 'Nova Proposta Comercial',
      deliverables: [
        'Proposta estruturada com escopo, prazo e condições de pagamento',
        'Layout A4 pronto para imprimir ou salvar em PDF',
        'Resumo executivo pronto para enviar no WhatsApp do decisor',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Empresa / Cliente', type: 'text', placeholder: 'Ex: Construtora Horizonte', required: true },
        { id: 'project', label: 'Título da Proposta', type: 'text', placeholder: 'Ex: Gestão de Redes Sociais + Anúncios Locais', required: true },
        { id: 'value', label: 'Valor Total (R$)', type: 'number', defaultValue: 1800, step: '10', required: true },
        { id: 'deadline', label: 'Prazo de Entrega / Vigência', type: 'text', defaultValue: '30 dias' },
        { id: 'paymentTerms', label: 'Condições de Pagamento', type: 'select', options: ['50% sinal + 50% entrega', 'À vista no Pix (5% off)', 'Mensal recorrente', 'Parcelado 2x no cartão'], defaultValue: '50% sinal + 50% entrega' },
        { id: 'scope', label: 'Escopo e Entregáveis', type: 'textarea', placeholder: 'Ex: 12 posts mensais, 4 reels e relatório quinzenal.' }
      ],
      sampleRecords: [
        {
          id: 'sample-prop-1',
          client: 'Odonto Prime Centro',
          project: 'Implantação de Site + Google Meu Negócio',
          value: 1650,
          deadline: '10 dias úteis',
          paymentTerms: '50% sinal + 50% entrega',
          scope: 'Landing page responsiva, integração WhatsApp e otimização Google Maps.'
        }
      ],
      computeRecord: function (r) {
        var val = Math.max(0, toNum(r.value));
        return {
          val: val,
          badgeText: (r.paymentTerms || 'Proposta') + ' • ' + (r.deadline || '15 dias'),
          headline: r.client || 'Cliente',
          subline: r.project || 'Proposta Comercial',
          highlightValue: brl(val),
          detailLine: r.scope || 'Escopo sob medida'
        };
      },
      computeSummary: function (records) {
        var sum = 0;
        for (var i = 0; i < records.length; i += 1) sum += Math.max(0, toNum(records[i].value));
        return [
          { label: 'Propostas Ativas', value: String(records.length), tone: 'sky' },
          { label: 'Volume em Propostas', value: brl(sum), tone: 'emerald' },
          { label: 'Formato', value: 'PDF A4 + WhatsApp', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*PROPOSTA COMERCIAL*', 'Para: *' + (r.client || '-') + '*', 'Projeto: ' + (r.project || '-'), 'Investimento: *' + brl(r.value) + '*', 'Condição: ' + (r.paymentTerms || '-'), 'Prazo: ' + (r.deadline || '-'), r.scope ? 'Escopo: ' + r.scope : ''].filter(Boolean).join('\n');
      }
    },

    'captura-leads-express': {
      code: 'captura-leads-express',
      name: 'Página de Captura de Leads Express',
      shortName: 'Captura de Leads',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Capture nome, WhatsApp e interesse dos visitantes com isca digital ou orçamento rápido e receba leads organizados.',
      route: '/captura-leads-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      recordType: 'lead_captura',
      primaryLabel: 'Simular Lead Capturado',
      deliverables: [
        'Formulário enxuto de alta conversão (Nome + WhatsApp + Interesse)',
        'Isca digital ou chamada direta para atendimento no WhatsApp',
        'Lista de leads capturados com exportação CSV/JSON',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'leadName', label: 'Nome do Lead', type: 'text', placeholder: 'Ex: Mariana Costa', required: true },
        { id: 'whatsapp', label: 'WhatsApp', type: 'text', placeholder: 'Ex: (11) 98888-7766', required: true },
        { id: 'interest', label: 'Interesse / Isca Solicitada', type: 'text', placeholder: 'Ex: Guia de Manutenção Preventiva', required: true },
        { id: 'origin', label: 'Origem', type: 'select', options: ['Instagram Bio', 'Anúncio Meta', 'Google Ads', 'Indicação'], defaultValue: 'Instagram Bio' }
      ],
      sampleRecords: [
        { id: 'sample-cap-1', leadName: 'Rafael Oliveira', whatsapp: '(12) 99123-4567', interest: 'Tabela de Preços 2026', origin: 'Instagram Bio' },
        { id: 'sample-cap-2', leadName: 'Camila Santos', whatsapp: '(11) 98234-5678', interest: 'Avaliação Gratuita', origin: 'Anúncio Meta' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: r.origin || 'Orgânico',
          headline: r.leadName || 'Lead',
          subline: r.interest || 'Interesse',
          highlightValue: r.whatsapp || 'Sem WhatsApp',
          detailLine: 'Pronto para abordagem inicial no WhatsApp'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Leads Capturados', value: String(records.length), tone: 'sky' },
          { label: 'Canal Principal', value: 'WhatsApp', tone: 'emerald' },
          { label: 'Exportação', value: 'CSV / JSON', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['Olá, *' + (r.leadName || 'tudo bem') + '*! Vi seu interesse em *' + (r.interest || 'nosso material') + '*. Posso te enviar agora por aqui?'].join('\n');
      }
    },

    'kit-posts-express': {
      code: 'kit-posts-express',
      name: 'Kit de Posts para Instagram Express',
      shortName: 'Kit de Posts IG',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize seu calendário de posts, formatos, ganchos e chamadas para ação sem travar na hora de publicar.',
      route: '/kit-posts-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'post_ig',
      primaryLabel: 'Planejar Novo Post',
      deliverables: [
        'Calendário semanal de conteúdo (Feed, Reels e Stories)',
        'Roteiros prontos com Gancho + Desenvolvimento + CTA',
        'Cópia rápida para enviar ao designer ou publicar no Instagram',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'topic', label: 'Tema / Título do Post', type: 'text', placeholder: 'Ex: 3 erros que fazem seu cliente pedir desconto', required: true },
        { id: 'format', label: 'Formato', type: 'select', options: ['Carrossel', 'Reels', 'Post Único', 'Sequência Stories'], defaultValue: 'Carrossel' },
        { id: 'goal', label: 'Objetivo', type: 'select', options: ['Atrair Seguidores', 'Gerar Direct / WhatsApp', 'Autoridade', 'Quebra de Objeção'], defaultValue: 'Gerar Direct / WhatsApp' },
        { id: 'cta', label: 'Chamada para Ação (CTA)', type: 'text', defaultValue: 'Comente QUERO para receber no Direct' },
        { id: 'status', label: 'Status', type: 'select', options: ['Ideia', 'Em Produção', 'Pronto', 'Publicado'], defaultValue: 'Pronto' }
      ],
      sampleRecords: [
        { id: 'sample-post-1', topic: 'Bastidores: como entregamos em 24h', format: 'Reels', goal: 'Autoridade', cta: 'Chame no link da bio', status: 'Pronto' },
        { id: 'sample-post-2', topic: 'Checklist antes de fechar orçamento', format: 'Carrossel', goal: 'Gerar Direct / WhatsApp', cta: 'Salve para consultar depois', status: 'Publicado' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: (r.format || 'Post') + ' • ' + (r.status || 'Ideia'),
          headline: r.topic || 'Tema do post',
          subline: 'Objetivo: ' + (r.goal || 'Engajamento'),
          highlightValue: r.format || 'Feed',
          detailLine: 'CTA: ' + (r.cta || '-')
        };
      },
      computeSummary: function (records) {
        var ready = 0;
        for (var i = 0; i < records.length; i += 1) {
          if (records[i].status === 'Pronto' || records[i].status === 'Publicado') ready += 1;
        }
        return [
          { label: 'Posts Planejados', value: String(records.length), tone: 'sky' },
          { label: 'Prontos / Publicados', value: String(ready), tone: 'emerald' },
          { label: 'Formato', value: 'Feed + Reels', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*PAUTA INSTAGRAM*', 'Tema: *' + (r.topic || '-') + '*', 'Formato: ' + (r.format || '-') + ' | Objetivo: ' + (r.goal || '-'), 'CTA: ' + (r.cta || '-')].join('\n');
      }
    },

    'legendas-express': {
      code: 'legendas-express',
      name: 'Gerador de Legendas com IA Express',
      shortName: 'Legendas Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Crie e salve legendas persuasivas com gancho inicial, corpo direto, hashtags e CTA para Instagram e WhatsApp.',
      route: '/legendas-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'legenda_ia',
      primaryLabel: 'Criar Nova Legenda',
      deliverables: [
        'Estrutura validada: Gancho + Dor/Desejo + Prova + CTA',
        'Banco pessoal de legendas reutilizáveis por campanha',
        'Cópia em 1 clique para Instagram, TikTok ou Status do WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'product', label: 'Produto / Assunto', type: 'text', placeholder: 'Ex: Bolo Vulcão de Chocolate Belga', required: true },
        { id: 'tone', label: 'Tom de Voz', type: 'select', options: ['Direto & Comercial', 'Acolhedor & Próximo', 'Autoridade & Técnico', 'Urgência / Oferta'], defaultValue: 'Direto & Comercial' },
        { id: 'hook', label: 'Gancho (1ª linha)', type: 'text', placeholder: 'Ex: O segredo da nossa entrega no mesmo dia...', required: true },
        { id: 'body', label: 'Texto Principal', type: 'textarea', placeholder: 'Escreva os benefícios e detalhes da oferta.' },
        { id: 'cta', label: 'CTA Final', type: 'text', defaultValue: 'Clique no link da bio e peça pelo WhatsApp.' }
      ],
      sampleRecords: [
        {
          id: 'sample-leg-1',
          product: 'Combo Pizza Grande + Borda Recheada',
          tone: 'Urgência / Oferta',
          hook: 'Hoje a noite pede pizza quentinha sem taxa de espera.',
          body: 'Massa artesanal de fermentação lenta, recheio caprichado e entrega rápida na sua região.',
          cta: 'Peça direto pelo link da bio!'
        }
      ],
      computeRecord: function (r) {
        return {
          badgeText: r.tone || 'Comercial',
          headline: r.product || 'Legenda',
          subline: r.hook || 'Gancho inicial',
          highlightValue: 'Pronta',
          detailLine: r.cta || 'Sem CTA'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Legendas Salvas', value: String(records.length), tone: 'sky' },
          { label: 'Estrutura', value: 'Gancho + CTA', tone: 'emerald' },
          { label: 'Cópia', value: '1 Clique', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return [r.hook || '', '', r.body || '', '', r.cta || ''].filter(function (v, idx) { return v !== '' || idx === 1 || idx === 3; }).join('\n');
      }
    },

    'carrosseis-express': {
      code: 'carrosseis-express',
      name: 'Pack de Carrosséis Prontos Express',
      shortName: 'Carrosséis Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estruture carrosséis de 5 a 7 lâminas com capa magnética, desenvolvimento claro e última tela de conversão.',
      route: '/carrosseis-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'carrossel',
      primaryLabel: 'Montar Novo Carrossel',
      deliverables: [
        'Roteiro lâmina por lâmina (Capa, Conteúdo e CTA final)',
        'Modelos de educativo, comparativo, passo a passo e oferta',
        'Texto organizado pronto para copiar para o Canva ou Figma',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'cover', label: 'Capa (Slide 1)', type: 'text', placeholder: 'Ex: 5 sinais de que você precisa trocar seu filtro', required: true },
        { id: 'style', label: 'Modelo', type: 'select', options: ['Passo a Passo', 'Erros Comuns', 'Antes & Depois', 'Lista Prática'], defaultValue: 'Passo a Passo' },
        { id: 'slidesCount', label: 'Qtd de Lâminas', type: 'number', defaultValue: 6, step: '1' },
        { id: 'outline', label: 'Resumo dos Slides', type: 'textarea', placeholder: 'Slide 2: ...\nSlide 3: ...\nSlide final: CTA WhatsApp' }
      ],
      sampleRecords: [
        {
          id: 'sample-car-1',
          cover: 'Como escolher o plano ideal sem pagar mensalidade cara',
          style: 'Lista Prática',
          slidesCount: 6,
          outline: 'S2: Custo oculto de assinaturas | S3: O que você realmente usa | S4: Pagamento único | S5: Garantia | S6: Chame no WhatsApp'
        }
      ],
      computeRecord: function (r) {
        return {
          badgeText: (r.style || 'Carrossel') + ' • ' + (r.slidesCount || 5) + ' slides',
          headline: r.cover || 'Capa',
          subline: r.outline || 'Roteiro dos slides',
          highlightValue: (r.slidesCount || 5) + ' lâminas',
          detailLine: 'Pronto para diagramação'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Carrosséis Criados', value: String(records.length), tone: 'sky' },
          { label: 'Formato', value: 'Capa + Slides + CTA', tone: 'emerald' },
          { label: 'Uso', value: 'Canva / IG', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*ROTEIRO DE CARROSSEL (' + (r.slidesCount || 5) + ' slides)*', 'Capa: *' + (r.cover || '-') + '*', 'Modelo: ' + (r.style || '-'), r.outline || ''].filter(Boolean).join('\n');
      }
    },

    'link-bio-express': {
      code: 'link-bio-express',
      name: 'Link na Bio + QR Code Express',
      shortName: 'Link na Bio + QR',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Centralize WhatsApp, catálogo, catálogo PDF, endereço e chave Pix num único link leve com placa QR Code.',
      route: '/link-bio-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'bio_link',
      primaryLabel: 'Adicionar Botão / Link',
      deliverables: [
        'Botões ilimitados para WhatsApp, Cardápio, Localização e Instagram',
        'Ordenação por prioridade e destaque no botão principal',
        'Exportação da lista de links e pronto para QR Code de balcão',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'label', label: 'Texto do Botão', type: 'text', placeholder: 'Ex: Pedir no WhatsApp Agora', required: true },
        { id: 'url', label: 'Link de Destino (URL)', type: 'text', placeholder: 'Ex: https://wa.me/5511999998888', required: true },
        { id: 'kind', label: 'Tipo de Link', type: 'select', options: ['WhatsApp', 'Catálogo / Loja', 'Agendamento', 'Instagram / Rede', 'Localização Maps'], defaultValue: 'WhatsApp' },
        { id: 'highlight', label: 'Destaque', type: 'select', options: ['Principal', 'Secundário'], defaultValue: 'Principal' }
      ],
      sampleRecords: [
        { id: 'sample-bio-1', label: 'Falar no WhatsApp (Atendimento Rápido)', url: 'https://wa.me/5512988600746', kind: 'WhatsApp', highlight: 'Principal' },
        { id: 'sample-bio-2', label: 'Ver Catálogo Completo', url: 'https://control4sistemas.com.br/testar', kind: 'Catálogo / Loja', highlight: 'Secundário' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: (r.kind || 'Link') + ' • ' + (r.highlight || 'Principal'),
          headline: r.label || 'Botão',
          subline: r.url || 'https://...',
          highlightValue: r.highlight === 'Principal' ? 'Destaque' : 'Link',
          detailLine: 'Compatível com QR Code e Instagram Bio'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Botões Ativos', value: String(records.length), tone: 'sky' },
          { label: 'Taxa', value: 'R$ 0/mês', tone: 'emerald' },
          { label: 'QR Code', value: 'Incluso', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*LINK DA BIO*', (r.label || '-') + ': ' + (r.url || '-')].join('\n');
      }
    },

    'cupons-express': {
      code: 'cupons-express',
      name: 'Sistema de Cupons & Promoções Express',
      shortName: 'Cupons Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Crie códigos de desconto, campanhas relâmpago, regras de pedido mínimo e envie cupons prontos no WhatsApp.',
      route: '/cupons-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'cupom',
      primaryLabel: 'Criar Novo Cupom',
      deliverables: [
        'Cadastro de código promocional (% ou R$ fixo) e pedido mínimo',
        'Controle de validade e status (Ativo / Encerrado)',
        'Mensagem promocional pronta para lista de transmissão no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'code', label: 'Código do Cupom', type: 'text', placeholder: 'Ex: BEMVINDO10', required: true },
        { id: 'discountType', label: 'Tipo de Desconto', type: 'select', options: ['Percentual (%)', 'Valor Fixo (R$)', 'Frete Grátis'], defaultValue: 'Percentual (%)' },
        { id: 'discountVal', label: 'Valor do Desconto', type: 'number', defaultValue: 10, step: '1', required: true },
        { id: 'minOrder', label: 'Pedido Mínimo (R$)', type: 'number', defaultValue: 80, step: '5' },
        { id: 'status', label: 'Status', type: 'select', options: ['Ativo', 'Pausado', 'Encerrado'], defaultValue: 'Ativo' }
      ],
      sampleRecords: [
        { id: 'sample-cup-1', code: 'PRIMEIRACOMPRA', discountType: 'Percentual (%)', discountVal: 10, minOrder: 100, status: 'Ativo' },
        { id: 'sample-cup-2', code: 'PIX15', discountType: 'Valor Fixo (R$)', discountVal: 15, minOrder: 120, status: 'Ativo' }
      ],
      computeRecord: function (r) {
        var val = toNum(r.discountVal);
        var label = r.discountType === 'Valor Fixo (R$)' ? brl(val) + ' OFF' : (r.discountType === 'Frete Grátis' ? 'Frete Grátis' : val + '% OFF');
        return {
          isActive: (r.status || 'Ativo') === 'Ativo',
          badgeText: (r.status || 'Ativo') + ' • Mín: ' + brl(r.minOrder),
          headline: String(r.code || 'CUPOM').toUpperCase(),
          subline: r.discountType || 'Desconto',
          highlightValue: label,
          detailLine: 'Válido para pedidos acima de ' + brl(r.minOrder)
        };
      },
      computeSummary: function (records) {
        var active = 0;
        for (var i = 0; i < records.length; i += 1) {
          if ((records[i].status || 'Ativo') === 'Ativo') active += 1;
        }
        return [
          { label: 'Cupons Criados', value: String(records.length), tone: 'sky' },
          { label: 'Cupons Ativos', value: String(active), tone: 'emerald' },
          { label: 'Canal', value: 'WhatsApp + Vitrine', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['cupons-express'].computeRecord(r);
        return ['*CUPOM LIBERADO!*', 'Use o código *' + String(r.code || 'CUPOM').toUpperCase() + '* e ganhe *' + c.highlightValue + '*', toNum(r.minOrder) > 0 ? 'Válido para pedidos a partir de ' + brl(r.minOrder) : 'Sem valor mínimo!'].join('\n');
      }
    },

    'oficina-express': {
      code: 'oficina-express',
      name: 'Sistema para Oficina & Mecânica',
      shortName: 'Oficina Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Controle veículos no pátio, placa, peças, mão de obra, status de reparo e aprovação de orçamento no WhatsApp.',
      route: '/oficina-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'oficina_os',
      primaryLabel: 'Abrir Ordem de Oficina',
      deliverables: [
        'Ficha por veículo com placa, km, diagnóstico e peças',
        'Separação clara de valor de peças vs. mão de obra',
        'Pedido de aprovação de orçamento pronto no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'vehicle', label: 'Veículo / Placa', type: 'text', placeholder: 'Ex: Onix 1.0 • ABC-1D23', required: true },
        { id: 'client', label: 'Cliente', type: 'text', placeholder: 'Ex: Roberto Lima', required: true },
        { id: 'service', label: 'Serviço / Diagnóstico', type: 'text', placeholder: 'Ex: Troca de kit embreagem + óleo', required: true },
        { id: 'parts', label: 'Peças (R$)', type: 'number', defaultValue: 680, step: '10' },
        { id: 'labor', label: 'Mão de Obra (R$)', type: 'number', defaultValue: 350, step: '10' },
        { id: 'status', label: 'Status no Pátio', type: 'select', options: ['Aguardando Aprovação', 'Em Reparo', 'Pronto p/ Retirada', 'Entregue'], defaultValue: 'Em Reparo' }
      ],
      sampleRecords: [
        { id: 'sample-ofi-1', vehicle: 'HB20 1.6 • FGH-4J56', client: 'Carla Mendes', service: 'Revisão de freios (pastilhas + discos)', parts: 420, labor: 220, status: 'Aguardando Aprovação' },
        { id: 'sample-ofi-2', vehicle: 'Strada 1.4 • XYZ-9K88', client: 'Transportadora Alfa', service: 'Alinhamento, balanceamento e suspensão', parts: 590, labor: 280, status: 'Pronto p/ Retirada' }
      ],
      computeRecord: function (r) {
        var total = Math.max(0, toNum(r.parts)) + Math.max(0, toNum(r.labor));
        return {
          total: total,
          badgeText: r.status || 'Em Reparo',
          headline: r.vehicle || 'Veículo',
          subline: (r.client || 'Cliente') + ' • ' + (r.service || 'Serviço'),
          highlightValue: brl(total),
          detailLine: 'Peças: ' + brl(r.parts) + ' + Mão de obra: ' + brl(r.labor)
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var ready = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['oficina-express'].computeRecord(records[i]);
          total += c.total;
          if (records[i].status === 'Pronto p/ Retirada') ready += 1;
        }
        return [
          { label: 'Veículos no Pátio', value: String(records.length), tone: 'sky' },
          { label: 'Prontos p/ Retirada', value: String(ready), tone: 'amber' },
          { label: 'Faturamento Previsto', value: brl(total), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['oficina-express'].computeRecord(r);
        return ['*ORÇAMENTO / STATUS OFICINA*', 'Veículo: *' + (r.vehicle || '-') + '*', 'Cliente: ' + (r.client || '-'), 'Serviço: ' + (r.service || '-'), 'Peças: ' + brl(r.parts) + ' | Mão de obra: ' + brl(r.labor), '*Total: ' + brl(c.total) + '*', 'Status: ' + (r.status || '-')].join('\n');
      }
    },

    'petshop-express': {
      code: 'petshop-express',
      name: 'Sistema para Pet Shop Express',
      shortName: 'Pet Shop Express',
      category: 'gestao',
      categoryLabel: 'Gestão & Produção',
      badge: 'Labs • Acesso Fundador',
      price: 197,
      priceFormatted: 'R$ 197',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize agendamentos de banho e tosa, porte do pet, pacotes mensais e aviso de pet pronto no WhatsApp.',
      route: '/petshop-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=a4hxo75s',
      hotmartOfferCode: 'a4hxo75s',
      recordType: 'pet_atendimento',
      primaryLabel: 'Agendar Banho / Tosa',
      deliverables: [
        'Agenda de banho, tosa e hidratação com porte do pet',
        'Controle de tutor, telefone e status (Em Banho / Pronto)',
        'Aviso automático de "Pet pronto para buscar" no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'petName', label: 'Nome do Pet & Raça', type: 'text', placeholder: 'Ex: Thor (Golden Retriever)', required: true },
        { id: 'tutor', label: 'Nome do Tutor', type: 'text', placeholder: 'Ex: Fernanda Souza', required: true },
        { id: 'service', label: 'Serviço', type: 'select', options: ['Banho & Tosa Higiênica', 'Banho + Tosa Completa', 'Banho Simples', 'Pacote Mensal (4 banhos)'], defaultValue: 'Banho & Tosa Higiênica' },
        { id: 'size', label: 'Porte', type: 'select', options: ['Pequeno', 'Médio', 'Grande'], defaultValue: 'Médio' },
        { id: 'price', label: 'Valor (R$)', type: 'number', defaultValue: 95, step: '5', required: true },
        { id: 'status', label: 'Status', type: 'select', options: ['Agendado', 'Em Atendimento', 'Pronto p/ Buscar', 'Entregue'], defaultValue: 'Agendado' }
      ],
      sampleRecords: [
        { id: 'sample-pet-1', petName: 'Mel (Shih-tzu)', tutor: 'Juliana Alves', service: 'Banho + Tosa Completa', size: 'Pequeno', price: 85, status: 'Pronto p/ Buscar' },
        { id: 'sample-pet-2', petName: 'Rex (Border Collie)', tutor: 'Lucas Martins', service: 'Pacote Mensal (4 banhos)', size: 'Médio', price: 280, status: 'Agendado' }
      ],
      computeRecord: function (r) {
        var val = Math.max(0, toNum(r.price));
        return {
          val: val,
          badgeText: (r.size || 'Médio') + ' • ' + (r.status || 'Agendado'),
          headline: r.petName || 'Pet',
          subline: 'Tutor: ' + (r.tutor || '-') + ' • ' + (r.service || 'Banho'),
          highlightValue: brl(val),
          detailLine: 'Clique em WhatsApp para avisar o tutor'
        };
      },
      computeSummary: function (records) {
        var total = 0;
        var ready = 0;
        for (var i = 0; i < records.length; i += 1) {
          total += Math.max(0, toNum(records[i].price));
          if (records[i].status === 'Pronto p/ Buscar') ready += 1;
        }
        return [
          { label: 'Pets na Agenda', value: String(records.length), tone: 'sky' },
          { label: 'Prontos p/ Buscar', value: String(ready), tone: 'amber' },
          { label: 'Previsão do Dia', value: brl(total), tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*PET SHOP EXPRESS*', 'Olá, *' + (r.tutor || 'tutor') + '*!', 'Atualização de *' + (r.petName || 'seu pet') + '* (' + (r.service || 'Banho') + '): *' + (r.status || 'Pronto') + '*.'].join('\n');
      }
    },

    'advocacia-express': {
      code: 'advocacia-express',
      name: 'Kit para Advocacia Express',
      shortName: 'Advocacia Express',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Labs • Acesso Fundador',
      price: 247,
      priceFormatted: 'R$ 247',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Gerencie atendimentos iniciais, contratos de honorários, prazos de audiência e atualização de processos no WhatsApp.',
      route: '/advocacia-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9wdm2ev8',
      hotmartOfferCode: '9wdm2ev8',
      recordType: 'caso_juridico',
      primaryLabel: 'Novo Caso / Atendimento',
      deliverables: [
        'Controle de clientes, área jurídica, nº do processo e honorários',
        'Registro de prazos e próximo andamento do caso',
        'Atualização formal pronta para enviar ao cliente no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'client', label: 'Nome do Cliente', type: 'text', placeholder: 'Ex: Eduardo Pereira', required: true },
        { id: 'area', label: 'Área', type: 'select', options: ['Trabalhista', 'Cível / Consumidor', 'Família', 'Previdenciário', 'Empresarial'], defaultValue: 'Cível / Consumidor' },
        { id: 'caseNumber', label: 'Nº Processo / Referência', type: 'text', placeholder: 'Ex: 1004521-88.2026.8.26.0100' },
        { id: 'stage', label: 'Andamento Atual', type: 'text', placeholder: 'Ex: Aguardando audiência de conciliação', required: true },
        { id: 'fee', label: 'Honorários Combinados (R$)', type: 'number', defaultValue: 2500, step: '100' },
        { id: 'nextDate', label: 'Próximo Prazo / Data', type: 'text', placeholder: 'Ex: 18/12/2026 14h' }
      ],
      sampleRecords: [
        { id: 'sample-adv-1', client: 'Marina Almeida', area: 'Cível / Consumidor', caseNumber: '1023490-12.2026.8.26.0100', stage: 'Petição inicial protocolada', fee: 2400, nextDate: '22/12/2026' }
      ],
      computeRecord: function (r) {
        var fee = Math.max(0, toNum(r.fee));
        return {
          fee: fee,
          badgeText: (r.area || 'Jurídico') + (r.nextDate ? ' • Prazo: ' + r.nextDate : ''),
          headline: r.client || 'Cliente',
          subline: (r.caseNumber ? 'Proc: ' + r.caseNumber + ' • ' : '') + (r.stage || 'Em andamento'),
          highlightValue: brl(fee),
          detailLine: 'Resumo de andamento pronto para WhatsApp'
        };
      },
      computeSummary: function (records) {
        var total = 0;
        for (var i = 0; i < records.length; i += 1) total += Math.max(0, toNum(records[i].fee));
        return [
          { label: 'Casos Ativos', value: String(records.length), tone: 'sky' },
          { label: 'Honorários Contratados', value: brl(total), tone: 'emerald' },
          { label: 'Comunicação', value: 'WhatsApp Direto', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*ATUALIZAÇÃO DE PROCESSO*', 'Cliente: *' + (r.client || '-') + '*', r.caseNumber ? 'Processo: ' + r.caseNumber : '', 'Área: ' + (r.area || '-'), 'Andamento: ' + (r.stage || '-'), r.nextDate ? 'Próxima data: *' + r.nextDate + '*' : ''].filter(Boolean).join('\n');
      }
    },

    'curriculo-express': {
      code: 'curriculo-express',
      name: 'Gerador de Currículo & Portfólio Express',
      shortName: 'Currículo Express',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Labs • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Monte currículo limpo em PDF A4 e apresentação profissional de portfólio para enviar direto para recrutadores.',
      route: '/curriculo-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'curriculo',
      primaryLabel: 'Gerar / Salvar Currículo',
      deliverables: [
        'Layout limpo A4 otimizado para impressão e PDF',
        'Estrutura direta: Objetivo, Experiência, Formação e Links',
        'Mensagem de apresentação pronta para enviar no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'fullName', label: 'Nome Completo', type: 'text', placeholder: 'Ex: Bruno Henrique Ferreira', required: true },
        { id: 'role', label: 'Cargo / Área Pretendida', type: 'text', placeholder: 'Ex: Analista Administrativo / Financeiro', required: true },
        { id: 'city', label: 'Cidade / UF', type: 'text', defaultValue: 'São Paulo / SP' },
        { id: 'experience', label: 'Resumo de Experiência', type: 'textarea', placeholder: 'Ex: 4 anos em contas a pagar, conciliação bancária e Excel avançado.' },
        { id: 'portfolioUrl', label: 'LinkedIn / Portfólio (opcional)', type: 'text', placeholder: 'Ex: linkedin.com/in/brunoferreira' }
      ],
      sampleRecords: [
        {
          id: 'sample-cur-1',
          fullName: 'Larissa Nogueira',
          role: 'Assistente Comercial & Atendimento',
          city: 'Belo Horizonte / MG',
          experience: '3 anos em vendas internas, CRM e pós-venda via WhatsApp.',
          portfolioUrl: 'linkedin.com/in/larissanogueira'
        }
      ],
      computeRecord: function (r) {
        return {
          badgeText: r.city || 'Brasil',
          headline: r.fullName || 'Candidato',
          subline: r.role || 'Objetivo profissional',
          highlightValue: 'PDF A4',
          detailLine: r.experience || 'Resumo profissional'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Versões Salvas', value: String(records.length), tone: 'sky' },
          { label: 'Formato', value: 'PDF A4 Limpo', tone: 'emerald' },
          { label: 'Envio', value: 'WhatsApp + E-mail', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['Olá! Segue minha apresentação profissional:', '*' + (r.fullName || '-') + '* — ' + (r.role || '-'), r.city ? 'Local: ' + r.city : '', r.experience ? 'Resumo: ' + r.experience : '', r.portfolioUrl ? 'Link: ' + r.portfolioUrl : ''].filter(Boolean).join('\n');
      }
    },

    'certificado-express': {
      code: 'certificado-express',
      name: 'Gerador de Certificados Express',
      shortName: 'Certificado Express',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Labs • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Emita certificados de cursos, oficinas e eventos com carga horária, código de verificação e PDF A4 em segundos.',
      route: '/certificado-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'certificado',
      primaryLabel: 'Emitir Certificado',
      deliverables: [
        'Emissão rápida com nome do aluno, curso, carga horária e data',
        'Layout A4 pronto para imprimir ou salvar em PDF',
        'Envio imediato do comprovante/certificado no WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'student', label: 'Nome do Participante', type: 'text', placeholder: 'Ex: Mariana Ribeiro', required: true },
        { id: 'course', label: 'Curso / Workshop / Evento', type: 'text', placeholder: 'Ex: Imersão Design de Sobrancelhas', required: true },
        { id: 'hours', label: 'Carga Horária (h)', type: 'number', defaultValue: 8, step: '1', required: true },
        { id: 'date', label: 'Data de Conclusão', type: 'text', defaultValue: '09/12/2026' },
        { id: 'issuer', label: 'Instituição / Instrutor', type: 'text', placeholder: 'Ex: Instituto Bela Vista' }
      ],
      sampleRecords: [
        { id: 'sample-cert-1', student: 'Gabriel Costa', course: 'Workshop Fotografia de Produtos no Celular', hours: 6, date: '05/12/2026', issuer: 'Estúdio Foco' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: (r.hours || 4) + 'h • ' + (r.date || '2026'),
          headline: r.student || 'Participante',
          subline: r.course || 'Curso / Evento',
          highlightValue: 'Certificado A4',
          detailLine: r.issuer ? 'Emitido por: ' + r.issuer : 'Pronto para PDF'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Certificados Emitidos', value: String(records.length), tone: 'sky' },
          { label: 'Formato', value: 'PDF A4', tone: 'emerald' },
          { label: 'Entrega', value: 'WhatsApp / Impressão', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*CERTIFICADO DE CONCLUSÃO*', 'Participante: *' + (r.student || '-') + '*', 'Curso: ' + (r.course || '-'), 'Carga horária: ' + (r.hours || 4) + 'h | Data: ' + (r.date || '-'), r.issuer ? 'Emitente: ' + r.issuer : ''].filter(Boolean).join('\n');
      }
    },

    'sorteio-express': {
      code: 'sorteio-express',
      name: 'Sistema de Sorteios Express',
      shortName: 'Sorteio Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Organize campanhas de sorteio, números da rifa ou participantes, regras e divulgação transparente no WhatsApp.',
      route: '/sorteio-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'sorteio',
      primaryLabel: 'Cadastrar Campanha / Participante',
      deliverables: [
        'Registro de campanhas, prêmios, data do sorteio e participantes',
        'Controle de números reservados vs. pagos',
        'Resumo pronto para divulgar no WhatsApp e Instagram',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'campaign', label: 'Campanha / Prêmio', type: 'text', placeholder: 'Ex: Sorteio Kit Churrasco de Natal', required: true },
        { id: 'participant', label: 'Participante / Nº da Sorte', type: 'text', placeholder: 'Ex: Nº 042 — Camila Silva', required: true },
        { id: 'ticketPrice', label: 'Valor da Cota (R$, 0 se gratuito)', type: 'number', defaultValue: 0, step: '1' },
        { id: 'drawDate', label: 'Data do Sorteio', type: 'text', defaultValue: '20/12/2026 19h' },
        { id: 'status', label: 'Status', type: 'select', options: ['Confirmado', 'Aguardando Pagamento', 'Premiado'], defaultValue: 'Confirmado' }
      ],
      sampleRecords: [
        { id: 'sample-sort-1', campaign: 'Sorteio Dia dos Clientes', participant: 'Nº 017 — Lucas Rocha', ticketPrice: 0, drawDate: '15/12/2026 18h', status: 'Confirmado' },
        { id: 'sample-sort-2', campaign: 'Sorteio Dia dos Clientes', participant: 'Nº 023 — Ana Paula', ticketPrice: 0, drawDate: '15/12/2026 18h', status: 'Confirmado' }
      ],
      computeRecord: function (r) {
        var price = Math.max(0, toNum(r.ticketPrice));
        return {
          badgeText: (r.status || 'Confirmado') + ' • ' + (r.drawDate || '-'),
          headline: r.participant || 'Participante',
          subline: r.campaign || 'Campanha',
          highlightValue: price > 0 ? brl(price) : 'Gratuito',
          detailLine: 'Participação registrada com transparência'
        };
      },
      computeSummary: function (records) {
        var confirmed = 0;
        for (var i = 0; i < records.length; i += 1) {
          if (records[i].status === 'Confirmado') confirmed += 1;
        }
        return [
          { label: 'Participações', value: String(records.length), tone: 'sky' },
          { label: 'Confirmados', value: String(confirmed), tone: 'emerald' },
          { label: 'Divulgação', value: 'WhatsApp + IG', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*COMPROVANTE DE SORTEIO*', 'Campanha: *' + (r.campaign || '-') + '*', 'Participante: ' + (r.participant || '-'), 'Data do sorteio: ' + (r.drawDate || '-'), 'Status: ' + (r.status || 'Confirmado')].join('\n');
      }
    },

    'quiz-leads-express': {
      code: 'quiz-leads-express',
      name: 'Quiz Interativo para Captar Leads',
      shortName: 'Quiz de Leads',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Qualifique leads com perguntas rápidas antes de abrir o WhatsApp, aumentando a taxa de fechamento.',
      route: '/quiz-leads-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      recordType: 'quiz_lead',
      primaryLabel: 'Simular Resposta de Quiz',
      deliverables: [
        'Fluxo de 3 a 5 perguntas para diagnosticar o perfil do cliente',
        'Classificação automática do interesse antes do atendimento',
        'Envio das respostas formatadas direto no seu WhatsApp',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'leadName', label: 'Nome do Lead', type: 'text', placeholder: 'Ex: Tiago Mendes', required: true },
        { id: 'profile', label: 'Perfil / Resultado do Quiz', type: 'select', options: ['Pronto para Comprar', 'Pesquisando Opções', 'Precisa de Diagnóstico'], defaultValue: 'Pronto para Comprar' },
        { id: 'need', label: 'Principal Necessidade', type: 'text', placeholder: 'Ex: Automação de atendimento no WhatsApp', required: true },
        { id: 'budgetRange', label: 'Faixa de Investimento', type: 'select', options: ['Até R$ 200', 'R$ 200 a R$ 500', 'Acima de R$ 500'], defaultValue: 'R$ 200 a R$ 500' }
      ],
      sampleRecords: [
        { id: 'sample-quiz-1', leadName: 'Patrícia Lima', profile: 'Pronto para Comprar', need: 'Cardápio digital com pedido no WhatsApp', budgetRange: 'R$ 200 a R$ 500' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: r.profile || 'Qualificado',
          headline: r.leadName || 'Lead',
          subline: r.need || 'Necessidade',
          highlightValue: r.budgetRange || '-',
          detailLine: 'Lead qualificado via Quiz Interativo'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Respostas no Quiz', value: String(records.length), tone: 'sky' },
          { label: 'Qualificação', value: 'Automática', tone: 'emerald' },
          { label: 'Destino', value: 'WhatsApp', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*RESULTADO DO QUIZ*', 'Nome: *' + (r.leadName || '-') + '*', 'Perfil: ' + (r.profile || '-'), 'Necessidade: ' + (r.need || '-'), 'Faixa: ' + (r.budgetRange || '-')].join('\n');
      }
    },

    'chatbot-express': {
      code: 'chatbot-express',
      name: 'Chatbot de WhatsApp com Fluxos Prontos',
      shortName: 'Chatbot Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Pré-reserva Fundador',
      price: 297,
      priceFormatted: 'R$ 297',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Estruture menus de autoatendimento, respostas por palavra-chave e triagem inicial para WhatsApp Business.',
      route: '/chatbot-express',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'chatbot_fluxo',
      primaryLabel: 'Criar Bloco de Fluxo',
      deliverables: [
        'Árvore de atendimento pronta (Boas-vindas, Preços, Horários e Humano)',
        'Respostas rápidas organizadas por gatilho de palavra-chave',
        'Exportação dos scripts prontos para colar no WhatsApp Business / API',
        'Pré-reserva de Acesso Fundador sem cobrança antecipada'
      ],
      fields: [
        { id: 'trigger', label: 'Gatilho / Opção do Menu', type: 'text', placeholder: 'Ex: Opção 1 — Orçamento / Preços', required: true },
        { id: 'segment', label: 'Objetivo do Fluxo', type: 'select', options: ['Boas-vindas', 'Qualificação de Lead', 'Tabela de Preços', 'Agendamento', 'Pós-venda / Suporte'], defaultValue: 'Boas-vindas' },
        { id: 'replyText', label: 'Mensagem de Resposta Automática', type: 'textarea', placeholder: 'Ex: Olá! Para agilizar seu atendimento, me diga qual serviço você procura.', required: true },
        { id: 'nextStep', label: 'Próximo Passo / Encaminhamento', type: 'text', defaultValue: 'Transferir para atendente humano' }
      ],
      sampleRecords: [
        { id: 'sample-bot-1', trigger: 'Saudação Inicial ("Oi", "Olá")', segment: 'Boas-vindas', replyText: 'Olá! Bem-vindo(a). Digite 1 para Orçamento, 2 para Horários ou 3 para falar com a equipe.', nextStep: 'Aguardar escolha 1, 2 ou 3' },
        { id: 'sample-bot-2', trigger: 'Opção 1 — Orçamento', segment: 'Qualificação de Lead', replyText: 'Perfeito! Me envie seu nome e o serviço desejado que já calculamos na hora.', nextStep: 'Coletar dados e notificar vendedor' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: r.segment || 'Fluxo',
          headline: r.trigger || 'Gatilho',
          subline: r.replyText || 'Resposta automática',
          highlightValue: 'Ativo',
          detailLine: 'Próximo passo: ' + (r.nextStep || '-')
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Blocos de Fluxo', value: String(records.length), tone: 'sky' },
          { label: 'Atendimento', value: '24/7 Triagem', tone: 'emerald' },
          { label: 'Exportação', value: 'JSON / Texto', tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*FLUXO CHATBOT (' + (r.segment || 'Geral') + ')*', 'Gatilho: *' + (r.trigger || '-') + '*', 'Resposta:', r.replyText || '-', 'Encaminhamento: ' + (r.nextStep || '-')].join('\n');
      }
    },

    'metricas-express': {
      code: 'metricas-express',
      name: 'Dashboard de Métricas do Instagram Express',
      shortName: 'Métricas IG Express',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Acesso Fundador',
      price: 147,
      priceFormatted: 'R$ 147',
      billing: 'Acesso Fundador • Pagamento único',
      tagline: 'Acompanhe alcance, salvamentos, cliques na bio e leads vindos do Instagram numa visão simples semanal.',
      route: '/metricas-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=7reglh9l',
      hotmartOfferCode: '7reglh9l',
      recordType: 'metrica_ig',
      primaryLabel: 'Registrar Semana / Post',
      deliverables: [
        'Registro de alcance, curtidas, salvamentos e cliques no link da bio',
        'Cálculo automático de taxa de conversão de cliques para WhatsApp',
        'Relatório semanal pronto para enviar ao cliente ou sócio',
        'Sincronização na nuvem + Acesso Fundador vitalício'
      ],
      fields: [
        { id: 'period', label: 'Período / Campanha', type: 'text', placeholder: 'Ex: Semana 01/12 a 07/12', required: true },
        { id: 'reach', label: 'Alcance Total', type: 'number', defaultValue: 4200, step: '10', required: true },
        { id: 'bioClicks', label: 'Cliques na Bio / WhatsApp', type: 'number', defaultValue: 95, step: '1', required: true },
        { id: 'leads', label: 'Conversas Iniciadas', type: 'number', defaultValue: 28, step: '1' }
      ],
      sampleRecords: [
        { id: 'sample-met-1', period: 'Semana 1 — Dezembro', reach: 5400, bioClicks: 132, leads: 39 },
        { id: 'sample-met-2', period: 'Semana 2 — Dezembro', reach: 6850, bioClicks: 174, leads: 52 }
      ],
      computeRecord: function (r) {
        var reach = Math.max(1, toNum(r.reach));
        var clicks = Math.max(0, toNum(r.bioClicks));
        var leads = Math.max(0, toNum(r.leads));
        var ctr = ((clicks / reach) * 100).toFixed(2);
        return {
          reach: reach,
          clicks: clicks,
          leads: leads,
          badgeText: 'CTR Bio: ' + ctr + '%',
          headline: r.period || 'Período',
          subline: 'Alcance: ' + reach.toLocaleString('pt-BR') + ' • Cliques: ' + clicks,
          highlightValue: leads + ' leads',
          detailLine: 'Conversão clique → conversa: ' + (clicks ? ((leads / clicks) * 100).toFixed(1) : '0.0') + '%'
        };
      },
      computeSummary: function (records) {
        var totalReach = 0;
        var totalLeads = 0;
        for (var i = 0; i < records.length; i += 1) {
          totalReach += Math.max(0, toNum(records[i].reach));
          totalLeads += Math.max(0, toNum(records[i].leads));
        }
        return [
          { label: 'Períodos Registrados', value: String(records.length), tone: 'sky' },
          { label: 'Alcance Acumulado', value: totalReach.toLocaleString('pt-BR'), tone: 'emerald' },
          { label: 'Leads Gerados', value: String(totalLeads), tone: 'amber' }
        ];
      },
      formatWhatsApp: function (r) {
        var c = APPS['metricas-express'].computeRecord(r);
        return ['*RELATÓRIO INSTAGRAM*', 'Período: *' + (r.period || '-') + '*', 'Alcance: ' + c.reach.toLocaleString('pt-BR'), 'Cliques na Bio: ' + c.clicks + ' (' + c.badgeText + ')', 'Conversas no WhatsApp: *' + c.leads + '*'].join('\n');
      }
    },

    'clube-templates': {
      code: 'clube-templates',
      name: 'Clube de Templates Express (Assinatura)',
      shortName: 'Clube de Templates',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Labs • Assinatura (Em Definição)',
      price: 47,
      priceFormatted: 'R$ 47/mês',
      billing: 'Assinatura mensal • Cobrança recorrente sujeita à configuração do produtor no checkout',
      tagline: 'Biblioteca contínua de templates prontos para negócios locais. Modelo recorrente em pré-reserva (cobrança recorrente depende de configuração no checkout).',
      route: '/clube-templates',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'template_clube',
      primaryLabel: 'Explorar / Salvar Template',
      deliverables: [
        'Acesso aos novos modelos mensais de páginas, scripts e fluxos',
        'Organização por nicho e objetivo de venda',
        'Atenção: assinatura mensal sujeita à decisão do produtor e configuração recorrente no checkout',
        'Pré-reserva sem cobrança automática nesta etapa'
      ],
      fields: [
        { id: 'templateName', label: 'Nome do Template', type: 'text', placeholder: 'Ex: Pack Promoção Fim de Mês', required: true },
        { id: 'category', label: 'Categoria', type: 'select', options: ['Página de Vendas', 'Carrossel Canva', 'Script WhatsApp', 'Fluxo de Atendimento'], defaultValue: 'Página de Vendas' },
        { id: 'niche', label: 'Nicho Indicado', type: 'text', placeholder: 'Ex: Estética, Delivery, Serviços', required: true },
        { id: 'notes', label: 'Observações de Uso', type: 'textarea', placeholder: 'Ex: Trocar logo, WhatsApp e oferta principal.' }
      ],
      sampleRecords: [
        { id: 'sample-clube-1', templateName: 'Oferta Relâmpago 48h (WhatsApp + Página)', category: 'Página de Vendas', niche: 'Comércio Local', notes: 'Modelo recorrente sujeito à ativação de assinatura pelo produtor.' },
        { id: 'sample-clube-2', templateName: 'Sequência Stories de Reativação', category: 'Script WhatsApp', niche: 'Serviços & Estética', notes: 'Ideal para clientes que pediram orçamento há 15 dias.' }
      ],
      computeRecord: function (r) {
        return {
          badgeText: (r.category || 'Template') + ' • ' + (r.niche || 'Geral'),
          headline: r.templateName || 'Template',
          subline: r.notes || 'Pronto para adaptar ao seu negócio',
          highlightValue: 'R$ 47/mês*',
          detailLine: '*Assinatura recorrente pendente de configuração no checkout'
        };
      },
      computeSummary: function (records) {
        return [
          { label: 'Modelos no Catálogo', value: String(records.length), tone: 'sky' },
          { label: 'Plano Previsto', value: 'R$ 47/mês', tone: 'amber' },
          { label: 'Status Checkout', value: 'Pré-reserva', tone: 'emerald' }
        ];
      },
      formatWhatsApp: function (r) {
        return ['*CLUBE DE TEMPLATES*', 'Modelo: *' + (r.templateName || '-') + '*', 'Categoria: ' + (r.category || '-') + ' | Nicho: ' + (r.niche || '-'), r.notes ? 'Obs: ' + r.notes : ''].filter(Boolean).join('\n');
      }
    },

    'kit-ebook-express': {
      code: 'kit-ebook-express',
      name: 'Kit E-book + Planner Express',
      shortName: 'E-book + Planner',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Pré-reserva',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Guia prático em PDF acompanhado de planner de aplicação diária para colocar o método em prática sem enrolação.',
      route: '/kit-ebook-express',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'kit_digital',
      primaryLabel: 'Simular Item do Planner',
      deliverables: [
        'E-book direto ao ponto em PDF para leitura no celular ou computador',
        'Planner de aplicação em PDF pronto para imprimir ou preencher',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'module', label: 'Capítulo / Etapa', type: 'text', placeholder: 'Ex: Semana 1 — Diagnóstico e Meta', required: true },
        { id: 'action', label: 'Ação Prática', type: 'text', placeholder: 'Ex: Definir rotina de 20 min por dia', required: true },
        { id: 'status', label: 'Status', type: 'select', options: ['Pendente', 'Em Andamento', 'Concluído'], defaultValue: 'Em Andamento' }
      ],
      sampleRecords: [
        { id: 'sample-ebk-1', module: 'Módulo 1 — Organização Inicial', action: 'Mapear prioridades da semana no planner', status: 'Concluído' },
        { id: 'sample-ebk-2', module: 'Módulo 2 — Execução Diária', action: 'Aplicar bloco de foco de 30 minutos', status: 'Em Andamento' }
      ],
      computeRecord: function (r) {
        return { badgeText: r.status || 'Pendente', headline: r.module || 'Etapa', subline: r.action || 'Ação prática', highlightValue: 'PDF + Guia', detailLine: 'Kit Digital • Prévia estrutural' };
      },
      computeSummary: function (records) {
        return [{ label: 'Etapas do Kit', value: String(records.length), tone: 'sky' }, { label: 'Formato', value: 'E-book + Planner', tone: 'emerald' }, { label: 'Entrega', value: 'WhatsApp / E-mail', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*KIT E-BOOK + PLANNER*', 'Etapa: *' + (r.module || '-') + '*', 'Ação: ' + (r.action || '-'), 'Status: ' + (r.status || '-')].join('\n');
      }
    },

    'prompts-express': {
      code: 'prompts-express',
      name: 'Pack de Prompts de IA por Profissão',
      shortName: 'Prompts de IA',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Biblioteca organizada de prompts prontos para copiar e usar em atendimento, vendas, conteúdo e gestão por nicho.',
      route: '/prompts-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'prompt_ia',
      primaryLabel: 'Salvar Prompt Personalizado',
      deliverables: [
        'Prompts categorizados por profissão e objetivo comercial',
        'Estrutura pronta para copiar e colar no ChatGPT, Gemini ou Claude',
        'Entrega organizada via WhatsApp / e-mail em até 24h',
        'Acesso Fundador com atualizações incluídas'
      ],
      fields: [
        { id: 'profession', label: 'Profissão / Nicho', type: 'text', placeholder: 'Ex: Clínica de Estética / Advocacia', required: true },
        { id: 'goal', label: 'Objetivo do Prompt', type: 'text', placeholder: 'Ex: Responder objeção de preço no WhatsApp', required: true },
        { id: 'promptText', label: 'Texto do Prompt', type: 'textarea', placeholder: 'Atue como especialista em...', required: true }
      ],
      sampleRecords: [
        { id: 'sample-prm-1', profession: 'Prestadores de Serviço', goal: 'Quebra de objeção de preço', promptText: 'Escreva 3 respostas curtas e educadas para cliente que achou o orçamento caro, reforçando garantia e prazo.' }
      ],
      computeRecord: function (r) {
        return { badgeText: r.profession || 'Geral', headline: r.goal || 'Prompt', subline: r.promptText || '-', highlightValue: 'Copiar 1 clique', detailLine: 'Compatível com ChatGPT / Gemini' };
      },
      computeSummary: function (records) {
        return [{ label: 'Prompts no Banco', value: String(records.length), tone: 'sky' }, { label: 'Uso', value: 'IA Generativa', tone: 'emerald' }, { label: 'Entrega', value: 'Kit Digital', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*PROMPT DE IA (' + (r.profession || 'Geral') + ')*', 'Objetivo: *' + (r.goal || '-') + '*', r.promptText || '-'].join('\n');
      }
    },

    'planilha-financeira-express': {
      code: 'planilha-financeira-express',
      name: 'Planilha Financeira Inteligente Express',
      shortName: 'Planilha Financeira',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Modelo pronto de fluxo de caixa, entradas, saídas fixas/variáveis e meta mensal para Excel e Google Sheets.',
      route: '/planilha-financeira-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'planilha_fin',
      primaryLabel: 'Simular Lançamento',
      deliverables: [
        'Abas prontas de Entradas, Saídas, Meta Mensal e Resumo Anual',
        'Compatível com Google Sheets e Microsoft Excel',
        'Entrega do link/arquivo via WhatsApp e e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'desc', label: 'Descrição', type: 'text', placeholder: 'Ex: Receita Serviços Semana 1', required: true },
        { id: 'type', label: 'Tipo', type: 'select', options: ['Entrada', 'Saída Fixa', 'Saída Variável'], defaultValue: 'Entrada' },
        { id: 'amount', label: 'Valor (R$)', type: 'number', defaultValue: 850, step: '10', required: true }
      ],
      sampleRecords: [
        { id: 'sample-plf-1', desc: 'Fechamento Contratos Semana 1', type: 'Entrada', amount: 3200 },
        { id: 'sample-plf-2', desc: 'Aluguel + Internet', type: 'Saída Fixa', amount: 1150 }
      ],
      computeRecord: function (r) {
        var val = Math.max(0, toNum(r.amount));
        return { val: val, isIncome: r.type === 'Entrada', badgeText: r.type || 'Entrada', headline: r.desc || 'Lançamento', subline: 'Fluxo de Caixa', highlightValue: brl(val), detailLine: 'Compatível com Excel / Sheets' };
      },
      computeSummary: function (records) {
        var inc = 0;
        var out = 0;
        for (var i = 0; i < records.length; i += 1) {
          var c = APPS['planilha-financeira-express'].computeRecord(records[i]);
          if (c.isIncome) inc += c.val;
          else out += c.val;
        }
        return [{ label: 'Entradas', value: brl(inc), tone: 'emerald' }, { label: 'Saídas', value: brl(out), tone: 'amber' }, { label: 'Saldo', value: brl(inc - out), tone: 'sky' }];
      },
      formatWhatsApp: function (r) {
        return ['*PLANILHA FINANCEIRA*', (r.desc || '-') + ' (' + (r.type || '-') + ')', 'Valor: *' + brl(r.amount) + '*'].join('\n');
      }
    },

    'template-notion-express': {
      code: 'template-notion-express',
      name: 'Template Notion Express',
      shortName: 'Template Notion',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Workspace pronto no Notion para organizar projetos, tarefas da semana, finanças e rotina em um só painel.',
      route: '/template-notion-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'notion_tpl',
      primaryLabel: 'Simular Bloco Notion',
      deliverables: [
        'Template duplicável com 1 clique para sua conta gratuita do Notion',
        'Painéis de Tarefas, Projetos, Notas e Metas semanais',
        'Guia rápido de uso + entrega via WhatsApp/e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'pageName', label: 'Página / Base do Notion', type: 'text', placeholder: 'Ex: Painel Semanal de Tarefas', required: true },
        { id: 'area', label: 'Área', type: 'select', options: ['Trabalho & Projetos', 'Finanças', 'Rotina Pessoal', 'Conteúdo'], defaultValue: 'Trabalho & Projetos' },
        { id: 'notes', label: 'O que organiza', type: 'textarea', placeholder: 'Ex: Backlog, Em andamento, Concluído.' }
      ],
      sampleRecords: [
        { id: 'sample-not-1', pageName: 'Central de Projetos & Entregas', area: 'Trabalho & Projetos', notes: 'Visão Kanban + Lista de prioridades da semana.' }
      ],
      computeRecord: function (r) {
        return { badgeText: r.area || 'Notion', headline: r.pageName || 'Página', subline: r.notes || 'Template duplicável', highlightValue: '1 Clique', detailLine: 'Funciona no plano gratuito do Notion' };
      },
      computeSummary: function (records) {
        return [{ label: 'Bases Inclusas', value: String(records.length), tone: 'sky' }, { label: 'Plataforma', value: 'Notion Gratuito', tone: 'emerald' }, { label: 'Entrega', value: 'Link + Guia', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*TEMPLATE NOTION*', 'Base: *' + (r.pageName || '-') + '*', 'Área: ' + (r.area || '-'), r.notes || ''].filter(Boolean).join('\n');
      }
    },

    'planner-express': {
      code: 'planner-express',
      name: 'Planner Digital Imprimível Express',
      shortName: 'Planner Digital',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Pré-reserva',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Planner semanal, mensal e diário em PDF A4 pronto para imprimir ou usar em tablet.',
      route: '/planner-express',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'planner',
      primaryLabel: 'Adicionar Bloco do Planner',
      deliverables: [
        'Visão Diária, Semanal e Mensal em PDF A4 limpo',
        'Blocos de prioridades, hábitos e revisão da semana',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'day', label: 'Dia / Semana', type: 'text', placeholder: 'Ex: Segunda-feira', required: true },
        { id: 'priority', label: 'Prioridade Principal', type: 'text', placeholder: 'Ex: Finalizar 3 entregas da manhã', required: true },
        { id: 'status', label: 'Status', type: 'select', options: ['Planejado', 'Feito'], defaultValue: 'Planejado' }
      ],
      sampleRecords: [
        { id: 'sample-pln-1', day: 'Semana 1 — Foco Principal', priority: 'Organizar agenda e metas financeiras do mês', status: 'Planejado' }
      ],
      computeRecord: function (r) {
        return { badgeText: r.status || 'Planejado', headline: r.day || 'Dia', subline: r.priority || 'Prioridade', highlightValue: 'PDF A4', detailLine: 'Pronto para imprimir' };
      },
      computeSummary: function (records) {
        return [{ label: 'Blocos', value: String(records.length), tone: 'sky' }, { label: 'Formato', value: 'PDF A4 Imprimível', tone: 'emerald' }, { label: 'Entrega', value: 'Kit Digital', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*PLANNER DIGITAL*', (r.day || '-') + ': ' + (r.priority || '-')].join('\n');
      }
    },

    'scripts-whatsapp-express': {
      code: 'scripts-whatsapp-express',
      name: 'Banco de Scripts de WhatsApp Express',
      shortName: 'Scripts WhatsApp',
      category: 'vendas',
      categoryLabel: 'Vendas & Atendimento',
      badge: 'Kit Digital • Acesso Fundador',
      price: 97,
      priceFormatted: 'R$ 97',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Scripts prontos para primeiro atendimento, envio de orçamento, follow-up, cobrança educada e reativação de clientes.',
      route: '/scripts-whatsapp-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=pfnco99l',
      hotmartOfferCode: 'pfnco99l',
      recordType: 'script_wa',
      primaryLabel: 'Salvar Script',
      deliverables: [
        'Modelos para Abordagem, Orçamento, Follow-up e Reativação',
        'Cópia em 1 clique direto para o WhatsApp',
        'Entrega organizada via WhatsApp / e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'stage', label: 'Momento da Conversa', type: 'select', options: ['Primeiro Contato', 'Envio de Orçamento', 'Follow-up 48h', 'Quebra de Objeção', 'Reativação de Cliente'], defaultValue: 'Follow-up 48h' },
        { id: 'title', label: 'Título do Script', type: 'text', placeholder: 'Ex: Retorno após envio de proposta', required: true },
        { id: 'message', label: 'Mensagem Pronta', type: 'textarea', placeholder: 'Olá [Nome], tudo bem? Passando para...', required: true }
      ],
      sampleRecords: [
        { id: 'sample-scr-1', stage: 'Follow-up 48h', title: 'Retorno leve sem parecer insistente', message: 'Olá! Conseguiu dar uma olhada no orçamento que enviei? Se tiver alguma dúvida sobre prazos ou pagamento, estou por aqui.' }
      ],
      computeRecord: function (r) {
        return { badgeText: r.stage || 'Script', headline: r.title || 'Script', subline: r.message || '-', highlightValue: '1 Clique', detailLine: 'Pronto para copiar no WhatsApp' };
      },
      computeSummary: function (records) {
        return [{ label: 'Scripts Salvos', value: String(records.length), tone: 'sky' }, { label: 'Canal', value: 'WhatsApp', tone: 'emerald' }, { label: 'Uso', value: 'Cópia Rápida', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return r.message || '';
      }
    },

    'desafio-habitos-express': {
      code: 'desafio-habitos-express',
      name: 'Desafio de Hábitos 21/30 Dias Express',
      shortName: 'Desafio Hábitos',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Pré-reserva',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Roteiro estruturado de 21 e 30 dias com metas diárias simples para criar consistência sem sobrecarga.',
      route: '/desafio-habitos-express',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'desafio_habito',
      primaryLabel: 'Registrar Dia do Desafio',
      deliverables: [
        'Quadros de acompanhamento para desafios de 21 e 30 dias',
        'Checklist diário imprimível e versão digital',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'habit', label: 'Hábito do Desafio', type: 'text', placeholder: 'Ex: Caminhar 20 min + 2L de água', required: true },
        { id: 'day', label: 'Dia Atual (1 a 30)', type: 'number', defaultValue: 1, step: '1', required: true },
        { id: 'status', label: 'Concluído hoje?', type: 'select', options: ['Concluído', 'Pendente'], defaultValue: 'Concluído' }
      ],
      sampleRecords: [
        { id: 'sample-des-1', habit: 'Leitura 15 min + Sem celular ao acordar', day: 7, status: 'Concluído' }
      ],
      computeRecord: function (r) {
        return { badgeText: 'Dia ' + (r.day || 1) + ' • ' + (r.status || 'Concluído'), headline: r.habit || 'Hábito', subline: 'Meta de consistência 21/30 dias', highlightValue: 'Dia ' + (r.day || 1), detailLine: 'Kit Digital de Hábitos' };
      },
      computeSummary: function (records) {
        return [{ label: 'Hábitos Ativos', value: String(records.length), tone: 'sky' }, { label: 'Ciclo', value: '21 / 30 dias', tone: 'emerald' }, { label: 'Formato', value: 'Kit Digital', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*DESAFIO DE HÁBITOS*', 'Hábito: ' + (r.habit || '-'), 'Dia ' + (r.day || 1) + ': *' + (r.status || 'Concluído') + '*'].join('\n');
      }
    },

    'tracker-habitos-express': {
      code: 'tracker-habitos-express',
      name: 'Tracker de Hábitos e Humor Express',
      shortName: 'Tracker Hábitos',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Pré-reserva',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Acompanhe energia, humor, sono e hábitos diários em um mapa visual mensal simples.',
      route: '/tracker-habitos-express',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'tracker_humor',
      primaryLabel: 'Registrar Dia',
      deliverables: [
        'Mapa mensal de hábitos + escala visual de humor e energia',
        'Versão imprimível A4 + guia de preenchimento rápido',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'date', label: 'Data', type: 'text', defaultValue: '09/12/2026', required: true },
        { id: 'mood', label: 'Humor / Energia', type: 'select', options: ['Ótimo', 'Bom', 'Neutro', 'Cansado', 'Estressado'], defaultValue: 'Bom' },
        { id: 'habitsDone', label: 'Hábitos Cumpridos', type: 'text', placeholder: 'Ex: Água, Treino, Leitura', required: true }
      ],
      sampleRecords: [
        { id: 'sample-trk-1', date: '09/12/2026', mood: 'Bom', habitsDone: 'Água 2L, Caminhada 30 min' }
      ],
      computeRecord: function (r) {
        return { badgeText: 'Humor: ' + (r.mood || 'Bom'), headline: r.date || 'Hoje', subline: r.habitsDone || '-', highlightValue: r.mood || 'Bom', detailLine: 'Registro diário de bem-estar' };
      },
      computeSummary: function (records) {
        return [{ label: 'Dias Registrados', value: String(records.length), tone: 'sky' }, { label: 'Foco', value: 'Hábitos + Humor', tone: 'emerald' }, { label: 'Formato', value: 'PDF A4 + App', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*TRACKER DE HÁBITOS*', 'Data: ' + (r.date || '-'), 'Humor: ' + (r.mood || '-'), 'Hábitos: ' + (r.habitsDone || '-')].join('\n');
      }
    },

    'treino-casa-express': {
      code: 'treino-casa-express',
      name: 'Plano de Treino em Casa Express',
      shortName: 'Treino em Casa',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Sequências práticas de treino sem academia (20 a 30 min/dia) com divisão semanal e registro de evolução.',
      route: '/treino-casa-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'treino_casa',
      primaryLabel: 'Registrar Treino',
      deliverables: [
        'Fichas de treino A/B/C para fazer em casa sem aparelhos',
        'Progressão semanal para iniciantes e intermediários',
        'Entrega do guia PDF via WhatsApp e e-mail em até 24h',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'workout', label: 'Treino / Dia', type: 'text', placeholder: 'Ex: Treino A — Superiores + Core', required: true },
        { id: 'duration', label: 'Duração (min)', type: 'number', defaultValue: 25, step: '5' },
        { id: 'notes', label: 'Exercícios / Séries', type: 'textarea', placeholder: 'Ex: Flexão 3x10, Prancha 3x30s, Remada elástico 3x12' }
      ],
      sampleRecords: [
        { id: 'sample-trn-1', workout: 'Treino A — Corpo Todo (25 min)', duration: 25, notes: 'Agachamento 3x15, Flexão inclinada 3x10, Prancha 3x30s.' }
      ],
      computeRecord: function (r) {
        return { badgeText: (r.duration || 20) + ' min', headline: r.workout || 'Treino', subline: r.notes || '-', highlightValue: 'Sem Aparelhos', detailLine: 'Ficha prática em casa' };
      },
      computeSummary: function (records) {
        return [{ label: 'Fichas / Treinos', value: String(records.length), tone: 'sky' }, { label: 'Tempo Médio', value: '25 min', tone: 'emerald' }, { label: 'Formato', value: 'Guia PDF', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*PLANO DE TREINO EM CASA*', '*' + (r.workout || '-') + '* (' + (r.duration || 20) + ' min)', r.notes || ''].filter(Boolean).join('\n');
      }
    },

    'diario-sono-express': {
      code: 'diario-sono-express',
      name: 'Diário de Sono e Ansiedade Express',
      shortName: 'Diário de Sono',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Pré-reserva',
      price: 47,
      priceFormatted: 'R$ 47',
      billing: 'Kit Digital • Entrega em até 24h via WhatsApp/E-mail',
      tagline: 'Registre horários de sono, gatilhos do dia e técnicas de desaceleração noturna em um diário guiado.',
      route: '/diario-sono-express',
      checkoutUrl: '',
      hotmartOfferCode: '',
      recordType: 'diario_sono',
      primaryLabel: 'Registrar Noite / Desaceleração',
      deliverables: [
        'Diário noturno e matinal em PDF para mapear qualidade do sono',
        'Guia prático de higiene do sono e respiração',
        'Entrega em até 24h por WhatsApp/e-mail após a confirmação do pagamento',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'date', label: 'Data', type: 'text', defaultValue: '09/12/2026', required: true },
        { id: 'hours', label: 'Horas de Sono', type: 'number', defaultValue: 7.5, step: '0.5' },
        { id: 'quality', label: 'Qualidade', type: 'select', options: ['Repousante', 'Regular', 'Agitado'], defaultValue: 'Repousante' },
        { id: 'notes', label: 'Observação / Gatilho', type: 'textarea', placeholder: 'Ex: Desliguei telas 40 min antes de dormir.' }
      ],
      sampleRecords: [
        { id: 'sample-sno-1', date: '08/12/2026', hours: 7.5, quality: 'Repousante', notes: 'Respiração 4-7-8 antes de deitar.' }
      ],
      computeRecord: function (r) {
        return { badgeText: (r.hours || 7) + 'h • ' + (r.quality || 'Regular'), headline: r.date || 'Noite', subline: r.notes || 'Registro de sono', highlightValue: (r.hours || 7) + 'h', detailLine: 'Diário de Sono e Bem-estar' };
      },
      computeSummary: function (records) {
        return [{ label: 'Registros', value: String(records.length), tone: 'sky' }, { label: 'Foco', value: 'Sono & Calma', tone: 'emerald' }, { label: 'Formato', value: 'Kit PDF', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*DIÁRIO DE SONO*', 'Data: ' + (r.date || '-'), 'Sono: ' + (r.hours || 7) + 'h (' + (r.quality || '-') + ')', r.notes || ''].filter(Boolean).join('\n');
      }
    },

    'meditacao-express': {
      code: 'meditacao-express',
      name: 'Pack de Meditações Guiadas Express',
      shortName: 'Meditações Guiadas',
      category: 'documentos',
      categoryLabel: 'Documentos & Balcão',
      badge: 'Kit Digital • Acesso Fundador',
      price: 67,
      priceFormatted: 'R$ 67',
      billing: 'Kit Digital • Pagamento único',
      tagline: 'Roteiros e sessões curtas de foco, respiração e relaxamento (5 a 12 min) para rotina diária.',
      route: '/meditacao-express',
      checkoutUrl: 'https://pay.hotmart.com/T108789332B?checkoutMode=10&off=9sf8dtw1',
      hotmartOfferCode: '9sf8dtw1',
      recordType: 'meditacao',
      primaryLabel: 'Registrar Sessão',
      deliverables: [
        'Sessões curtas para Manhã (Foco), Pausa (Ansiedade) e Noite (Sono)',
        'Guia de respiração e roteiro impresso de apoio',
        '7 roteiros completos em PDF (áudios em gravação — entrega em até 24h por WhatsApp/e-mail após confirmação)',
        'Garantia do produtor de 7 dias'
      ],
      fields: [
        { id: 'session', label: 'Sessão / Tema', type: 'text', placeholder: 'Ex: Respiração para Desacelerar (7 min)', required: true },
        { id: 'moment', label: 'Momento', type: 'select', options: ['Manhã (Foco)', 'Pausa no Dia', 'Noite (Sono)'], defaultValue: 'Pausa no Dia' },
        { id: 'duration', label: 'Duração (min)', type: 'number', defaultValue: 8, step: '1' }
      ],
      sampleRecords: [
        { id: 'sample-med-1', session: 'Aterramento e Respiração Consciente', moment: 'Pausa no Dia', duration: 7 },
        { id: 'sample-med-2', session: 'Relaxamento Progressivo Noturno', moment: 'Noite (Sono)', duration: 10 }
      ],
      computeRecord: function (r) {
        return { badgeText: (r.moment || 'Pausa') + ' • ' + (r.duration || 8) + ' min', headline: r.session || 'Sessão', subline: 'Prática guiada curta', highlightValue: (r.duration || 8) + ' min', detailLine: 'Pack de Meditações Guiadas' };
      },
      computeSummary: function (records) {
        return [{ label: 'Sessões', value: String(records.length), tone: 'sky' }, { label: 'Duração', value: '5 a 12 min', tone: 'emerald' }, { label: 'Entrega', value: 'Kit Digital', tone: 'amber' }];
      },
      formatWhatsApp: function (r) {
        return ['*MEDITAÇÃO GUIADA*', (r.session || '-') + ' (' + (r.moment || '-') + ' • ' + (r.duration || 8) + ' min)'].join('\n');
      }
    }
  };

  function getApp(code) {
    var key = String(code || '').trim().toLowerCase();
    return APPS[key] || APPS['orcamento-express'];
  }

  function hasApp(code) {
    var key = String(code || '').trim().toLowerCase();
    return Boolean(APPS[key]);
  }

  function listApps(category) {
    return Object.keys(APPS)
      .map(function (k) {
        return APPS[k];
      })
      .filter(function (app) {
        return !category || category === 'all' || app.category === category;
      });
  }

  global.CT4_APPS_CATALOG = {
    CATEGORIES: CATEGORIES,
    APPS: APPS,
    get: getApp,
    has: hasApp,
    list: listApps,
    brl: brl
  };
})(window);
