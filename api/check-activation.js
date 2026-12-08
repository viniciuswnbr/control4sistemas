'use strict';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

async function supabaseFetch(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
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
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }
  if (!SUPABASE_SERVICE_KEY) {
    res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
    return;
  }

  const slug = String((req.query && req.query.slug) || '')
    .trim()
    .toLowerCase()
    .slice(0, 64);
  const email = String((req.query && req.query.email) || '')
    .trim()
    .toLowerCase()
    .slice(0, 160);

  if (!slug && !email) {
    res.status(400).json({ error: 'Informe slug ou email.' });
    return;
  }

  try {
    let pendingRow = null;

    if (slug) {
      try {
        const rows = await supabaseFetch(
          `ct4_pending_stores?select=slug,brand_name,email,status,product_code,provisioned_at&slug=eq.${encodeURIComponent(
            slug
          )}&order=created_at.desc&limit=1`
        );
        if (Array.isArray(rows) && rows[0]) pendingRow = rows[0];
      } catch (_colErr) {
        const rows = await supabaseFetch(
          `ct4_pending_stores?select=slug,brand_name,email,status,provisioned_at&slug=eq.${encodeURIComponent(
            slug
          )}&order=created_at.desc&limit=1`
        );
        if (Array.isArray(rows) && rows[0]) pendingRow = rows[0];
      }
    }

    if (!pendingRow && email) {
      try {
        const rows = await supabaseFetch(
          `ct4_pending_stores?select=slug,brand_name,email,status,product_code,provisioned_at&email=eq.${encodeURIComponent(
            email
          )}&order=created_at.desc&limit=1`
        );
        if (Array.isArray(rows) && rows[0]) pendingRow = rows[0];
      } catch (_colErr) {
        const rows = await supabaseFetch(
          `ct4_pending_stores?select=slug,brand_name,email,status,provisioned_at&email=eq.${encodeURIComponent(
            email
          )}&order=created_at.desc&limit=1`
        );
        if (Array.isArray(rows) && rows[0]) pendingRow = rows[0];
      }
    }

    const resolvedSlug = (pendingRow && pendingRow.slug) || slug;
    let activeTenant = null;
    if (resolvedSlug) {
      const tRows = await supabaseFetch(
        `store_tenants?select=slug,brand_name,whatsapp,active&slug=eq.${encodeURIComponent(
          resolvedSlug
        )}&active=eq.true&limit=1`
      );
      if (Array.isArray(tRows) && tRows[0]) activeTenant = tRows[0];
    }

    const isProvisioned = Boolean(
      (pendingRow && pendingRow.status === 'provisioned') || activeTenant
    );

    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.status(200).json({
      ok: true,
      status: isProvisioned ? 'provisioned' : (pendingRow && pendingRow.status) || 'pending',
      slug: resolvedSlug || null,
      brand_name:
        (activeTenant && activeTenant.brand_name) ||
        (pendingRow && pendingRow.brand_name) ||
        null,
      product_code: (pendingRow && pendingRow.product_code) || 'vitrine-express',
      provisioned_at: (pendingRow && pendingRow.provisioned_at) || null
    });
  } catch (err) {
    res.status(500).json({
      error: 'Erro ao consultar status de ativação.',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
