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

  const slug = String(body.slug || 'preview').trim().toLowerCase().slice(0, 64);
  const brandName = String(body.brandName || 'Minha Loja').trim().slice(0, 120);
  const niche = String(body.niche || 'geral').trim().toLowerCase().slice(0, 40);
  const rawEmail = String(body.email || '').trim().toLowerCase().slice(0, 160);
  const email = rawEmail && rawEmail.includes('@') ? rawEmail : 'preview-whatsapp@control4sistemas.com.br';
  const rawWhats = String(body.whatsapp || '').replace(/\D/g, '');
  const whatsapp =
    rawWhats.length >= 10 && rawWhats.length <= 11 && rawWhats.indexOf('55') !== 0
      ? `55${rawWhats}`
      : rawWhats;

  if (whatsapp.length < 12) {
    res.status(400).json({ error: 'WhatsApp com DDD inválido.' });
    return;
  }

  const baseRecord = {
    slug,
    brand_name: brandName,
    niche,
    whatsapp,
    email,
    admin_pin_hash: 'preview_whatsapp',
    status: body.intent === 'checkout' ? 'pending' : 'preview_saved'
  };

  try {
    try {
      await supabaseFetch('ct4_pending_stores', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          ...baseRecord,
          origem: 'preview_whatsapp'
        })
      });
    } catch (_colErr) {
      await supabaseFetch('ct4_pending_stores', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(baseRecord)
      });
    }

    try {
      await supabaseFetch('sales_events', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          provider: 'preview_whatsapp',
          event_name: 'PREVIEW_LEAD_SAVED',
          status: 'preview_saved',
          store_slug: slug,
          product_name: brandName,
          raw_payload: { slug, brandName, niche, whatsapp, origem: 'preview_whatsapp' }
        })
      });
    } catch (_err) {
      // Non-blocking telemetry
    }

    res.status(200).json({ ok: true, status: 'preview_saved' });
  } catch (err) {
    res.status(500).json({
      error: 'Erro ao registrar lead da prévia.',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
