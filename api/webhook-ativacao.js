'use strict';

const crypto = require('crypto');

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

function parsePaymentApproval(payload, query) {
  const p = payload && typeof payload === 'object' ? payload : {};

  // Kiwify
  const isKiwify =
    p.order_status === 'paid' ||
    p.webhook_event_type === 'order_approved';

  // Hotmart
  const isHotmart =
    p.event === 'PURCHASE_APPROVED' ||
    (p.data && p.data.purchase && p.data.purchase.status === 'APPROVED');

  // Mercado Pago
  const isMercadoPago =
    p.status === 'approved' ||
    (p.data && p.data.status === 'approved') ||
    (p.action === 'payment.updated' && (!p.status || p.status === 'approved'));

  const provider = isKiwify
    ? 'kiwify'
    : isHotmart
      ? 'hotmart'
      : isMercadoPago
        ? 'mercadopago'
        : '';

  const slug = String(
    p.s1 ||
      (p.TrackingParameters && p.TrackingParameters.s1) ||
      (p.tracking_parameters && p.tracking_parameters.s1) ||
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

  return {
    approved: Boolean(provider),
    provider,
    slug,
    email
  };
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
  if (!parsed.approved) {
    res.status(200).json({ ignored: true, reason: 'Payment status not approved' });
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
      res.status(404).json({ error: 'Pending store record not found', slug: parsed.slug, email: parsed.email });
      return;
    }

    const pending = pendingRows[0];
    const preset = NICHE_PRESETS[pending.niche] || NICHE_PRESETS.artesanato;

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

    res.status(200).json({
      ok: true,
      slug: pending.slug,
      status: 'provisioned'
    });
  } catch (err) {
    res.status(500).json({
      error: 'Provisioning failed',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
