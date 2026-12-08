'use strict';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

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
    const msg = typeof json === 'object' && json && json.message ? json.message : `HTTP ${res.status}`;
    throw new Error(msg);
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

  let body = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch (_err) {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  const slug = String(body.slug || '').trim().toLowerCase();
  const pinHash = String(body.pinHash || '').trim().toLowerCase();
  const settings = body.settings && typeof body.settings === 'object' ? body.settings : {};

  if (!slug || !pinHash) {
    res.status(400).json({ error: 'Slug e PIN são obrigatórios.' });
    return;
  }

  try {
    const rows = await supabaseFetch(
      `store_tenants?slug=eq.${encodeURIComponent(slug)}&select=slug,brand_name,whatsapp,admin_pin_hash,theme_json&limit=1`,
      { method: 'GET' }
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      res.status(404).json({ error: 'Loja não encontrada na nuvem.' });
      return;
    }

    const tenant = rows[0];
    if (String(tenant.admin_pin_hash || '').trim().toLowerCase() !== pinHash) {
      res.status(401).json({ error: 'PIN inválido. Verifique e tente novamente.' });
      return;
    }

    if (body.verifyOnly) {
      res.status(200).json({ ok: true, verified: true });
      return;
    }

    const brandName = String(settings.brandName || tenant.brand_name || '').trim();
    const rawWhats = String(settings.whatsapp || tenant.whatsapp || '').replace(/\D/g, '');
    const whatsapp =
      rawWhats.length >= 10 && rawWhats.length <= 11 && rawWhats.indexOf('55') !== 0
        ? `55${rawWhats}`
        : rawWhats;

    const deliveryFee = Math.max(0, Number(settings.deliveryFee) || 0);
    const minOrder = Math.max(0, Number(settings.minOrder) || 0);
    const storeStatus = settings.storeStatus === 'paused' ? 'paused' : 'open';
    const pausedNotice = String(settings.pausedNotice || '').trim().slice(0, 220);
    const customDomain = String(settings.customDomain || '').trim().toLowerCase().slice(0, 120);
    const couponCode = String(settings.couponCode || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 24);
    const couponDiscount = Math.min(90, Math.max(0, Number(settings.couponDiscount) || 0));

    const existingTheme = tenant.theme_json && typeof tenant.theme_json === 'object' ? tenant.theme_json : {};
    const nextTheme = {
      ...existingTheme,
      deliveryFee,
      minOrder,
      storeStatus,
      pausedNotice,
      couponCode,
      couponDiscount,
      ...(customDomain ? { customDomain } : {})
    };

    const patchBody = {
      brand_name: brandName,
      whatsapp,
      whatsapp_greeting: `Olá! Gostaria de fazer um pedido em ${brandName}:`,
      theme_json: nextTheme
    };

    await supabaseFetch(`store_tenants?slug=eq.${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(patchBody)
    });

    if (customDomain) {
      try {
        await supabaseFetch('sales_events', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({
            provider: 'vitrine_self_service',
            event_name: 'CUSTOM_DOMAIN_REQUEST',
            status: 'requested',
            store_slug: slug,
            product_name: customDomain,
            raw_payload: { slug, customDomain, requestedAt: new Date().toISOString() }
          })
        });
      } catch (_err) {
        // Non-blocking telemetry
      }
    }

    res.status(200).json({
      ok: true,
      settings: {
        brandName,
        whatsapp,
        deliveryFee,
        minOrder,
        storeStatus,
        pausedNotice,
        customDomain
      }
    });
  } catch (err) {
    res.status(500).json({
      error: 'Erro ao salvar configurações da loja.',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
