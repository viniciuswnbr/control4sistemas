'use strict';

const crypto = require('crypto');
const {
  sendResendEmail,
  buildAbandonedCartEmail,
  buildOnboardingDay1Email,
  buildCentralLicenseEmail,
  buildExpressDeliveryEmail
} = require('./_email');
const { PRODUCTS, getProduct, getProductByOfferCode } = require('./_products');
const { getNichePreset } = require('./_niche-seeds');

const CONTROL4_CC_EMAIL = 'contato@control4sistemas.com.br';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const WEBHOOK_SECRET_TOKEN = process.env.WEBHOOK_SECRET_TOKEN || '';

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

const REVOCATION_HOTMART_EVENTS = new Set([
  'PURCHASE_CANCELED',
  'PURCHASE_REFUNDED',
  'PURCHASE_CHARGEBACK',
  'PURCHASE_PROTESTED',
  'SUBSCRIPTION_CANCELLATION'
]);

const REVOCATION_HOTMART_STATUSES = new Set([
  'CANCELED',
  'CANCELLED',
  'REFUNDED',
  'CHARGEBACK',
  'PROTESTED'
]);

const CENTRAL_HOTMART_PLANS = {
  S108971490D: { plan: 'setup', maxSessions: 15, durationDays: null },
  U108971654G: { plan: 'mensal', maxSessions: 30, durationDays: 35 },
  X108971735P: { plan: 'anual', maxSessions: 30, durationDays: 365 }
};

const CENTRAL_PRODUCT_CODES = new Set(['central-whatsapp', 'central-social', 'central-emails']);

function detectCentralProductCode(parsed) {
  const slug = String(parsed.slug || '').trim().toLowerCase();
  if (CENTRAL_PRODUCT_CODES.has(slug)) return slug;
  if (slug && PRODUCTS && PRODUCTS[slug]) return '';
  const name = String(parsed.productName || '').toLowerCase();
  if (name.includes('social')) return 'central-social';
  if (name.includes('e-mail') || name.includes('email')) return 'central-emails';
  if (name.includes('whatsapp')) return 'central-whatsapp';
  const prodId = String(parsed.productId || '').toUpperCase();
  if (CENTRAL_HOTMART_PLANS[prodId]) return 'central-whatsapp';
  const offer = String(parsed.offerCode || '').toUpperCase();
  if (CENTRAL_HOTMART_PLANS[offer]) return 'central-whatsapp';
  return '';
}

function generateCentralLicenseKey(productCode) {
  const prefixMap = {
    'central-whatsapp': 'W',
    'central-social': 'S',
    'central-emails': 'E'
  };
  const prefix = prefixMap[productCode] || 'C';
  const rand = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CT4${prefix}-${rand()}-${rand()}-${rand()}`;
}

async function revokeCentralLicenses(parsed) {
  if (!parsed.transactionId && !parsed.email) return { revoked: 0 };
  try {
    let matches = [];
    if (parsed.transactionId) {
      matches = await supabaseFetch(
        `ct4_licenses?select=id,license_key,status,notes&hotmart_transaction=eq.${encodeURIComponent(parsed.transactionId)}`,
        { method: 'GET' }
      );
    }
    if ((!Array.isArray(matches) || matches.length === 0) && parsed.email) {
      matches = await supabaseFetch(
        `ct4_licenses?select=id,license_key,status,notes&customer_email=eq.${encodeURIComponent(parsed.email)}&status=eq.active`,
        { method: 'GET' }
      );
    }
    if (!Array.isArray(matches) || matches.length === 0) return { revoked: 0 };

    let revoked = 0;
    const nowIso = new Date().toISOString();
    for (const lic of matches) {
      if (lic.status === 'revoked') continue;
      const reasonNote = `Revogada via Hotmart (${parsed.eventName || 'CANCEL/REFUND'}) em ${nowIso}`;
      const nextNotes = lic.notes ? `${lic.notes} | ${reasonNote}` : reasonNote;
      await supabaseFetch(`ct4_licenses?id=eq.${encodeURIComponent(lic.id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          status: 'revoked',
          notes: nextNotes.slice(0, 500),
          updated_at: nowIso
        })
      });
      revoked += 1;
    }
    return { revoked };
  } catch (_err) {
    return { revoked: 0, error: true };
  }
}

async function provisionCentralLicenseIfApplicable(parsed, payload) {
  const productCode = detectCentralProductCode(parsed);
  if (!productCode || !parsed.email) return null;

  const prodIdUpper = String(parsed.productId || '').toUpperCase();
  const offerUpper = String(parsed.offerCode || '').toUpperCase();
  const planMeta =
    CENTRAL_HOTMART_PLANS[prodIdUpper] ||
    CENTRAL_HOTMART_PLANS[offerUpper] ||
    { plan: 'mensal', maxSessions: 30, durationDays: 35 };

  const buyerName = String(
    (payload && payload.data && payload.data.buyer && payload.data.buyer.name) ||
      (payload && payload.Customer && payload.Customer.full_name) ||
      parsed.email.split('@')[0] ||
      'Cliente'
  )
    .trim()
    .slice(0, 120);

  const subscriberCode = String(
    (payload && payload.data && payload.data.subscription && payload.data.subscription.subscriber && payload.data.subscription.subscriber.code) ||
      ''
  ).trim();

  const expiresAt = planMeta.durationDays
    ? new Date(Date.now() + planMeta.durationDays * 24 * 60 * 60 * 1000).toISOString()
    : null;

  if (parsed.transactionId) {
    const existingByTx = await supabaseFetch(
      `ct4_licenses?select=id,status&hotmart_transaction=eq.${encodeURIComponent(parsed.transactionId)}&limit=1`,
      { method: 'GET' }
    );
    if (Array.isArray(existingByTx) && existingByTx[0]) {
      return { renewed: false, existing: true, duplicate: true, emailSent: false };
    }
  }

  const existingByEmail = await supabaseFetch(
    `ct4_licenses?select=id,license_key,plan,notes&customer_email=eq.${encodeURIComponent(parsed.email)}&product_code=eq.${encodeURIComponent(productCode)}&limit=1`,
    { method: 'GET' }
  );

  const nowIso = new Date().toISOString();
  if (Array.isArray(existingByEmail) && existingByEmail[0]) {
    const prev = existingByEmail[0];
    const upgradeNote = prev.plan === 'trial'
      ? `${prev.notes ? `${prev.notes} | ` : ''}Convertida de trial para ${planMeta.plan} em ${nowIso}`.slice(0, 500)
      : prev.notes || null;
    await supabaseFetch(`ct4_licenses?id=eq.${encodeURIComponent(prev.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        status: 'active',
        plan: planMeta.plan,
        max_sessions: planMeta.maxSessions,
        expires_at: expiresAt,
        hotmart_transaction: parsed.transactionId || null,
        hotmart_subscriber_code: subscriberCode || null,
        notes: upgradeNote,
        updated_at: nowIso
      })
    });
    const emailRes = await sendResendEmail({
      to: parsed.email,
      cc: CONTROL4_CC_EMAIL,
      replyTo: CONTROL4_CC_EMAIL,
      ...buildCentralLicenseEmail({
        productCode,
        buyerName,
        licenseKey: prev.license_key,
        plan: planMeta.plan,
        maxSessions: planMeta.maxSessions
      })
    });
    return { renewed: true, emailSent: Boolean(emailRes && emailRes.sent) };
  }

  const licenseKey = generateCentralLicenseKey(productCode);
  await supabaseFetch('ct4_licenses', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      license_key: licenseKey,
      customer_name: buyerName,
      customer_email: parsed.email,
      product_code: productCode,
      plan: planMeta.plan,
      status: 'active',
      max_sessions: planMeta.maxSessions,
      max_machines: 2,
      expires_at: expiresAt,
      hotmart_transaction: parsed.transactionId || null,
      hotmart_subscriber_code: subscriberCode || null,
      notes: 'Gerada automaticamente via webhook Hotmart'
    })
  });
  const emailRes = await sendResendEmail({
    to: parsed.email,
    cc: CONTROL4_CC_EMAIL,
    replyTo: CONTROL4_CC_EMAIL,
    ...buildCentralLicenseEmail({
      productCode,
      buyerName,
      licenseKey,
      plan: planMeta.plan,
      maxSessions: planMeta.maxSessions
    })
  });
  return { created: true, emailSent: Boolean(emailRes && emailRes.sent) };
}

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

  const isHotmartRevocation =
    !isHotmart &&
    (REVOCATION_HOTMART_EVENTS.has(hotmartEvent) ||
      REVOCATION_HOTMART_STATUSES.has(hotmartStatus));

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
    : isHotmart || isHotmartAbandoned || isHotmartRevocation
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

  const offerCode = String(
    (p.data && p.data.purchase && p.data.purchase.offer && p.data.purchase.offer.code) ||
      (p.data && p.data.offer && p.data.offer.code) ||
      (p.offer && typeof p.offer === 'object' ? p.offer.code : p.offer) ||
      p.offer_code ||
      p.off ||
      (query && query.off) ||
      ''
  )
    .trim()
    .toLowerCase();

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
    approved: Boolean(provider) && !isHotmartAbandoned && !isHotmartRevocation,
    abandoned: isHotmartAbandoned,
    revoked: isHotmartRevocation,
    provider,
    slug,
    email,
    productId,
    offerCode,
    productName,
    amount,
    currency,
    eventName,
    transactionId
  };
}

async function hasProcessedApprovedTransaction(transactionId) {
  if (!transactionId) return false;
  try {
    const rows = await supabaseFetch(
      `sales_events?select=id&transaction_id=eq.${encodeURIComponent(transactionId)}&status=eq.approved&limit=1`,
      { method: 'GET' }
    );
    return Array.isArray(rows) && rows.length > 0;
  } catch (_err) {
    return false;
  }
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
  const alreadyProcessed = parsed.approved
    ? await hasProcessedApprovedTransaction(parsed.transactionId)
    : false;
  await recordSalesEvent(parsed, payload);

  if (parsed.revoked) {
    const licenseRevocation = await revokeCentralLicenses(parsed);
    if (!parsed.abandoned) {
      res.status(200).json({
        ok: true,
        recorded: true,
        status: 'revoked',
        licenseRevocation
      });
      return;
    }
  }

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
      const centralLicense = await provisionCentralLicenseIfApplicable(parsed, payload);
      if (centralLicense) {
        res.status(200).json({
          ok: true,
          recorded: true,
          provisioned: true,
          license_provisioned: true,
          ...centralLicense
        });
        return;
      }
      if (parsed.slug || parsed.productId || parsed.offerCode) {
        const directProduct =
          parsed.slug && PRODUCTS && PRODUCTS[parsed.slug]
            ? getProduct(parsed.slug)
            : getProductByOfferCode(parsed.offerCode || parsed.productId, parsed.slug);

        if (alreadyProcessed) {
          res.status(200).json({
            ok: true,
            recorded: true,
            duplicate: true,
            provisioned: true,
            delivery_type: 'express_email',
            product_code: directProduct.code,
            emailSent: false
          });
          return;
        }

        const buyerName = String(
          (payload && payload.data && payload.data.buyer && payload.data.buyer.name) ||
            (payload && payload.Customer && payload.Customer.full_name) ||
            (parsed.email ? parsed.email.split('@')[0] : 'Cliente')
        )
          .trim()
          .slice(0, 120);

        const deliveryEmail = parsed.email
          ? await sendResendEmail({
              to: parsed.email,
              cc: CONTROL4_CC_EMAIL,
              replyTo: CONTROL4_CC_EMAIL,
              ...buildExpressDeliveryEmail({
                product: directProduct,
                buyerName,
                transactionId: parsed.transactionId
              })
            })
          : { sent: false, skipped: true, reason: 'missing_buyer_email' };

        res.status(200).json({
          ok: true,
          recorded: true,
          provisioned: true,
          delivery_type: 'express_email',
          productId: parsed.productId || null,
          offer_code: parsed.offerCode || null,
          product_code: directProduct.code,
          emailSent: Boolean(deliveryEmail && deliveryEmail.sent)
        });
        return;
      }
      res.status(404).json({ error: 'Pending store record not found', slug: parsed.slug, email: parsed.email });
      return;
    }

    const pending = pendingRows[0];
    if (pending.status === 'provisioned' || alreadyProcessed) {
      res.status(200).json({
        ok: true,
        slug: pending.slug,
        product_code: pending.product_code || 'vitrine-express',
        status: 'provisioned',
        duplicate: true,
        onboardingEmail: { sent: false, skipped: true, reason: 'already_provisioned' }
      });
      return;
    }
    const productMeta = getProductByOfferCode(parsed.offerCode, pending.product_code);
    const preset = getNichePreset(pending.niche);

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
        product_code: productMeta.code,
        checkout_provider: parsed.provider,
        checkout_payload: payload,
        provisioned_at: new Date().toISOString()
      })
    });

    const buyerEmail = pending.email || parsed.email || '';
    const onboardingEmail = buyerEmail
      ? await sendResendEmail({
          to: buyerEmail,
          cc: CONTROL4_CC_EMAIL,
          replyTo: CONTROL4_CC_EMAIL,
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
