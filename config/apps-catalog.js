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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=7reglh9l',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=9wdm2ev8',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=a4hxo75s',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=37n8ytlf',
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
        { id: 'docType', label: 'Tipo de Documento', type: 'select', options: ['Recibo de Pagamento', 'Contrato de Prestação de Serviço', 'Termo de Garantia'], defaultValue: 'Recibo de Pagamento' },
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=9sf8dtw1',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=pfnco99l',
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
      checkoutUrl: 'https://pay.hotmart.com/H105485337L?off=l07vdpwo',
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
