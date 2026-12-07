'use strict';

const crypto = require('crypto');
const {
  sendResendEmail,
  buildAbandonedCartEmail,
  buildOnboardingDay1Email
} = require('./_email');
const { getProduct } = require('./_products');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const WEBHOOK_SECRET_TOKEN = process.env.WEBHOOK_SECRET_TOKEN || '';

const NICHE_PRESETS = {
  pizzaria: {
    tagline: 'Massa artesanal e pedidos rápidos direto no WhatsApp',
    defaultLeadTime: 'Entrega rápida: 30 a 45 minutos',
    theme: {
      background: '#FFFBF5',
      surface: '#FFFFFF',
      primary: '#DC2626',
      primaryDark: '#B91C1C',
      text: '#1C1917',
      muted: '#57534E',
      border: '#F3E8E2',
      badgeBg: '#FEE2E2',
      badgeText: '#991B1B'
    },
    products: [
      {
        name: 'Pizza Margherita Artesanal (G)',
        category: 'Pizzas Clássicas',
        price: 58.9,
        lead_time: '30 a 40 min',
        description: 'Molho de tomate italiano, mozzarella fresca, manjericão e azeite extravirgem.',
        sort_order: 1
      },
      {
        name: 'Pizza Calabresa & Cebola Roxa (G)',
        category: 'Pizzas Clássicas',
        price: 54.9,
        lead_time: '30 a 40 min',
        description: 'Calabresa defumada fatiada fina, cebola roxa e borda crocante.',
        sort_order: 2
      },
      {
        name: 'Combo Família (2 Pizzas G + Refri 2L)',
        category: 'Combos',
        price: 109.9,
        lead_time: '35 a 45 min',
        description: 'Escolha 2 sabores tradicionais tamanho grande + refrigerante 2 litros.',
        sort_order: 3
      }
    ]
  },
  moda: {
    tagline: 'Curadoria exclusiva com pedidos diretos no WhatsApp',
    defaultLeadTime: 'Envio em até 24h úteis ou retirada na loja',
    theme: {
      background: '#FDF8FA',
      surface: '#FFFFFF',
      primary: '#BE185D',
      primaryDark: '#9D174D',
      text: '#1F2937',
      muted: '#6B7280',
      border: '#F3E8EE',
      badgeBg: '#FCE7F3',
      badgeText: '#9D174D'
    },
    products: [
      {
        name: 'Conjunto Alfaiataria Linho',
        category: 'Conjuntos',
        price: 229.9,
        lead_time: 'Envio em 24h',
        description: 'Peça estruturada em linho misto com caimento leve e acabamento premium.',
        sort_order: 1
      },
      {
        name: 'Vestido Midi Fluido',
        category: 'Vestidos',
        price: 189.0,
        lead_time: 'Envio em 24h',
        description: 'Tecido viscose premium com alças reguláveis e modelagem confortável.',
        sort_order: 2
      },
      {
        name: 'Bolsa Baguete Couro Ecológico',
        category: 'Acessórios',
        price: 139.9,
        lead_time: 'Envio em 24h',
        description: 'Acabamento sofisticado com ferragens douradas e alça dupla removível.',
        sort_order: 3
      }
    ]
  },
  estetica: {
    tagline: 'Protocolos, bem-estar e agendamento direto no WhatsApp',
    defaultLeadTime: 'Atendimento com hora marcada (Seg a Sáb)',
    theme: {
      background: '#F6FBF9',
      surface: '#FFFFFF',
      primary: '#0F766E',
      primaryDark: '#115E59',
      text: '#0F172A',
      muted: '#475569',
      border: '#D1FAE5',
      badgeBg: '#CCFBF1',
      badgeText: '#0F766E'
    },
    products: [
      {
        name: 'Limpeza de Pele Profunda',
        category: 'Facial',
        price: 149.0,
        lead_time: 'Sessão 60 min',
        description: 'Extração suave com vapor de ozônio, peeling e máscara calmante.',
        sort_order: 1
      },
      {
        name: 'Massagem Relaxante Pedras Quentes',
        category: 'Corporal',
        price: 165.0,
        lead_time: 'Sessão 60 min',
        description: 'Alívio de tensões musculares com óleos essenciais e pedras vulcânicas.',
        sort_order: 2
      },
      {
        name: 'Combo Detox Corporal (4 Sessões)',
        category: 'Pacotes',
        price: 480.0,
        lead_time: '4x 50 min',
        description: 'Drenagem linfática associada a ativos redutores para retenção de líquidos.',
        sort_order: 3
      }
    ]
  },
  artesanato: {
    tagline: 'Peças exclusivas feitas sob encomenda com pedido no WhatsApp',
    defaultLeadTime: 'Prazo médio de produção: 5 a 10 dias úteis',
    theme: {
      background: '#FAF6F0',
      surface: '#FFFFFF',
      primary: '#B85D43',
      primaryDark: '#9A4A33',
      text: '#2E2522',
      muted: '#6E5D57',
      border: '#EAE0D5',
      badgeBg: '#F5E6DF',
      badgeText: '#8E3F29'
    },
    products: [
      {
        name: 'Peça Destaque Artesanal',
        category: 'Destaques',
        price: 149.9,
        lead_time: '5 a 7 dias úteis',
        description: 'Produto editável de exemplo. Personalize foto, preço e descrição no painel admin.',
        sort_order: 1
      },
      {
        name: 'Kit Presente Personalizado',
        category: 'Kits',
        price: 189.0,
        lead_time: '7 a 10 dias úteis',
        description: 'Conjunto especial sob encomenda com embalagem pronta para presente.',
        sort_order: 2
      },
      {
        name: 'Edição Limitada da Loja',
        category: 'Coleção',
        price: 99.9,
        lead_time: '3 a 5 dias úteis',
        description: 'Item pronto para você editar no painel ?admin=1 com seu PIN de 4 dígitos.',
        sort_order: 3
      }
    ]
  }
};

const NICHE_ALIASES = {
  confeitaria: 'pizzaria',
  marmitaria: 'pizzaria',
  bebidas: 'pizzaria',
  acessorios: 'moda',
  petshop: 'artesanato',
  barbearia: 'estetica',
  suplementos: 'estetica',
  servicos: 'estetica'
};

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyWebhookAuth(req, rawBody) {
  if (!WEBHOOK_SECRET_TOKEN) {
    return true;
  }

  const headerToken =
    req.headers['x-webhook-token'] ||
    req.headers['x-hotmart-hottok'] ||
    (req.query && req.query.token) ||
    '';
  const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();

  if (safeEqual(headerToken, WEBHOOK_SECRET_TOKEN) || safeEqual(authHeader, WEBHOOK_SECRET_TOKEN)) {
    return true;
  }

  const kiwifySig = req.headers['x-kiwify-signature'] || '';
  if (kiwifySig && rawBody) {
    const hmac = crypto.createHmac('sha1', WEBHOOK_SECRET_TOKEN).update(rawBody).digest('hex');
    const hmac256 = crypto.createHmac('sha256', WEBHOOK_SECRET_TOKEN).update(rawBody).digest('hex');
    if (safeEqual(kiwifySig, hmac) || safeEqual(kiwifySig, hmac256)) {
      return true;
    }
  }

  return false;
}

const ABANDONED_HOTMART_EVENTS = new Set([
  'PURCHASE_CANCELED',
  'PURCHASE_PROTESTED',
  'PURCHASE_BILLET_PRINTED',
  'PURCHASE_EXPIRED',
  'CART_ABANDONMENT'
]);

function parsePaymentApproval(payload, query) {
  const p = payload && typeof payload === 'object' ? payload : {};

  // Kiwify
  const isKiwify =
    p.order_status === 'paid' ||
    p.webhook_event_type === 'order_approved';

  // Hotmart
  const hotmartEvent = String(p.event || '').trim().toUpperCase();
  const hotmartStatus = String((p.data && p.data.purchase && p.data.purchase.status) || '').trim().toUpperCase();
  const isHotmart =
    hotmartEvent === 'PURCHASE_APPROVED' ||
    hotmartStatus === 'APPROVED';

  const isHotmartAbandoned =
    !isHotmart &&
    (ABANDONED_HOTMART_EVENTS.has(hotmartEvent) ||
      ['CANCELED', 'PROTESTED', 'BILLET_PRINTED', 'EXPIRED'].includes(hotmartStatus));

  // Mercado Pago
  const isMercadoPago =
    p.status === 'approved' ||
    (p.data && p.data.status === 'approved') ||
    (p.action === 'payment.updated' && (!p.status || p.status === 'approved'));

  const provider = isKiwify
    ? 'kiwify'
    : isHotmart || isHotmartAbandoned
      ? 'hotmart'
      : isMercadoPago
        ? 'mercadopago'
        : '';

  const rawSck = String(
    p.sck ||
      (p.TrackingParameters && p.TrackingParameters.sck) ||
      (p.tracking_parameters && p.tracking_parameters.sck) ||
      (p.data && p.data.purchase && p.data.purchase.origin && p.data.purchase.origin.sck) ||
      (query && query.sck) ||
      ''
  )
    .trim()
    .toLowerCase();

  const referralCode = rawSck.startsWith('ref_') ? rawSck.slice(4) : '';
  const sckAsSlug = rawSck && !rawSck.startsWith('ref_') ? rawSck : '';

  const slug = String(
    p.s1 ||
      (p.TrackingParameters && p.TrackingParameters.s1) ||
      (p.tracking_parameters && p.tracking_parameters.s1) ||
      sckAsSlug ||
      p.xcod ||
      (p.data && p.data.purchase && p.data.purchase.origin && p.data.purchase.origin.xcod) ||
      (p.metadata && (p.metadata.s1 || p.metadata.slug)) ||
      p.external_reference ||
      (query && (query.s1 || query.slug)) ||
      ''
  )
    .trim()
    .toLowerCase();

  const email = String(
    (p.Customer && p.Customer.email) ||
      (p.customer && p.customer.email) ||
      (p.data && p.data.buyer && p.data.buyer.email) ||
      (p.payer && p.payer.email) ||
      p.email ||
      ''
  )
    .trim()
    .toLowerCase();

  const productId = String(
    (p.data && p.data.product && (p.data.product.ucode || p.data.product.id)) ||
      p.prod ||
      p.product_id ||
      ''
  ).trim();

  const productName = String(
    (p.data && p.data.product && p.data.product.name) ||
      p.prod_name ||
      p.product_name ||
      ''
  ).trim();

  const rawPrice =
    (p.data && p.data.purchase && p.data.purchase.price && p.data.purchase.price.value) ||
    (p.data && p.data.purchase && p.data.purchase.original_offer_price && p.data.purchase.original_offer_price.value) ||
    p.cms_marketplace ||
    p.price ||
    0;

  const amount = Number(rawPrice) || 0;
  const currency = String(
    (p.data && p.data.purchase && p.data.purchase.price && p.data.purchase.price.currency_value) || 'BRL'
  ).trim();

  const eventName = String(
    p.event || p.webhook_event_type || p.status || p.order_status || (isHotmart ? 'PURCHASE_APPROVED' : 'UNKNOWN')
  ).trim();

  const transactionId = String(
    (p.data && p.data.purchase && p.data.purchase.transaction) || p.transaction || p.order_id || p.id || ''
  ).trim();

  return {
    approved: Boolean(provider) && !isHotmartAbandoned,
    abandoned: isHotmartAbandoned,
    provider,
    slug,
    email,
    productId,
    productName,
    amount,
    currency,
    eventName,
    transactionId
  };
}

async function recordSalesEvent(parsed, payload) {
  try {
    const p = payload && typeof payload === 'object' ? payload : {};
    const provider = parsed.provider || (p.data && p.data.purchase ? 'hotmart' : p.order_status ? 'kiwify' : 'unknown');
    const eventStatus = parsed.approved
      ? 'approved'
      : parsed.abandoned
        ? 'abandoned'
        : String(p.event || p.order_status || 'pending').toLowerCase();
    await supabaseFetch('sales_events', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        provider,
        event_name: parsed.eventName || 'UNKNOWN',
        status: eventStatus,
        product_id: parsed.productId || null,
        product_name: parsed.productName || null,
        amount: parsed.amount || 0,
        currency: parsed.currency || 'BRL',
        buyer_email: parsed.email || null,
        store_slug: parsed.slug || null,
        transaction_id: parsed.transactionId || null,
        raw_payload: p
      })
    });
  } catch (_err) {
    // Non-blocking: never fail store provisioning if telemetry table is not yet created
  }
}

async function supabaseFetch(path, options) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      ...(options && options.headers ? options.headers : {})
    }
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch (_err) {
    json = text;
  }

  if (!res.ok) {
    const errMsg = typeof json === 'object' && json && json.message ? json.message : `HTTP ${res.status}`;
    throw new Error(errMsg);
  }
  return json;
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  if (!SUPABASE_SERVICE_KEY) {
    res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
    return;
  }

  const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(payload);

  if (!verifyWebhookAuth(req, rawBody)) {
    res.status(401).json({ error: 'Invalid webhook token or signature' });
    return;
  }

  const parsed = parsePaymentApproval(payload, req.query);
  await recordSalesEvent(parsed, payload);

  if (parsed.abandoned) {
    let brandName = '';
    let resolvedSlug = parsed.slug;
    try {
      let pendingRows = [];
      if (parsed.slug) {
        pendingRows = await supabaseFetch(
          `ct4_pending_stores?slug=eq.${encodeURIComponent(parsed.slug)}&order=created_at.desc&limit=1`,
          { method: 'GET' }
        );
      } else if (parsed.email) {
        pendingRows = await supabaseFetch(
          `ct4_pending_stores?email=eq.${encodeURIComponent(parsed.email)}&order=created_at.desc&limit=1`,
          { method: 'GET' }
        );
      }
      if (Array.isArray(pendingRows) && pendingRows.length > 0) {
        brandName = pendingRows[0].brand_name || '';
        resolvedSlug = resolvedSlug || pendingRows[0].slug || '';
      }
    } catch (_err) {
      // Non-blocking lookup for recovery email enrichment
    }

    const recoveryEmail = parsed.email
      ? await sendResendEmail({
          to: parsed.email,
          ...buildAbandonedCartEmail({
            slug: resolvedSlug,
            email: parsed.email,
            brandName
          })
        })
      : { sent: false, skipped: true, reason: 'missing_buyer_email' };

    res.status(200).json({
      ok: true,
      recorded: true,
      status: 'abandoned',
      slug: resolvedSlug || null,
      recoveryEmail
    });
    return;
  }

  if (!parsed.approved) {
    res.status(200).json({ ignored: true, recorded: true, reason: 'Payment status not approved' });
    return;
  }

  try {
    let pendingRows = [];
    if (parsed.slug) {
      pendingRows = await supabaseFetch(
        `ct4_pending_stores?slug=eq.${encodeURIComponent(parsed.slug)}&order=created_at.desc&limit=1`,
        { method: 'GET' }
      );
    }
    if ((!Array.isArray(pendingRows) || pendingRows.length === 0) && parsed.email) {
      pendingRows = await supabaseFetch(
        `ct4_pending_stores?email=eq.${encodeURIComponent(parsed.email)}&status=eq.pending_payment&order=created_at.desc&limit=1`,
        { method: 'GET' }
      );
    }

    if (!Array.isArray(pendingRows) || pendingRows.length === 0) {
      if (!parsed.slug && parsed.productId) {
        res.status(200).json({
          ok: true,
          recorded: true,
          provisioned: false,
          productId: parsed.productId
        });
        return;
      }
      res.status(404).json({ error: 'Pending store record not found', slug: parsed.slug, email: parsed.email });
      return;
    }

    const pending = pendingRows[0];
    const productMeta = getProduct(pending.product_code || 'vitrine-express');
    const presetKey = NICHE_ALIASES[pending.niche] || pending.niche;
    const preset = NICHE_PRESETS[presetKey] || NICHE_PRESETS.artesanato;

    await supabaseFetch('store_tenants?on_conflict=slug', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        slug: pending.slug,
        brand_name: pending.brand_name,
        tagline: preset.tagline,
        whatsapp: pending.whatsapp,
        pix_key: '',
        whatsapp_greeting: `Olá! Gostaria de fazer um pedido em ${pending.brand_name}:`,
        default_lead_time: preset.defaultLeadTime,
        admin_pin_hash: pending.admin_pin_hash,
        theme_json: preset.theme,
        niche: pending.niche || 'artesanato',
        owner_email: pending.email || parsed.email || '',
        active: true
      })
    });

    const existingProducts = await supabaseFetch(
      `store_products?select=id&tenant_slug=eq.${encodeURIComponent(pending.slug)}&limit=1`,
      { method: 'GET' }
    );

    if (!Array.isArray(existingProducts) || existingProducts.length === 0) {
      const starterProducts = preset.products.map((prod) => ({
        tenant_slug: pending.slug,
        name: prod.name,
        category: prod.category,
        price: prod.price,
        lead_time: prod.lead_time,
        description: prod.description,
        image_url: '',
        sort_order: prod.sort_order,
        active: true
      }));

      await supabaseFetch('store_products', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(starterProducts)
      });
    }

    await supabaseFetch(`ct4_pending_stores?id=eq.${encodeURIComponent(pending.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        status: 'provisioned',
        checkout_provider: parsed.provider,
        checkout_payload: payload,
        provisioned_at: new Date().toISOString()
      })
    });

    const buyerEmail = pending.email || parsed.email || '';
    const onboardingEmail = buyerEmail
      ? await sendResendEmail({
          to: buyerEmail,
          ...buildOnboardingDay1Email({
            slug: pending.slug,
            email: buyerEmail,
            brandName: pending.brand_name
          })
        })
      : { sent: false, skipped: true, reason: 'missing_buyer_email' };

    res.status(200).json({
      ok: true,
      slug: pending.slug,
      product_code: productMeta.code,
      status: 'provisioned',
      onboardingEmail
    });
  } catch (err) {
    res.status(500).json({
      error: 'Provisioning failed',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
