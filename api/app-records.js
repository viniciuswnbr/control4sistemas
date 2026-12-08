'use strict';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_SERVICE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
  };
}

function normalizeSlug(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 80);
}

function normalizeToken(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 64);
}

function parseJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (!SUPABASE_SERVICE_KEY) {
    res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const storeSlug = normalizeSlug(req.query && (req.query.store_slug || req.query.slug));
      const productCode = normalizeToken(req.query && req.query.product_code);
      const recordType = normalizeToken(req.query && req.query.record_type);
      const limit = Math.min(200, Math.max(1, Number(req.query && req.query.limit) || 100));

      if (!storeSlug || !productCode) {
        res.status(400).json({ error: 'Missing required query params: store_slug and product_code' });
        return;
      }

      let path =
        `ct4_app_records?select=id,store_slug,product_code,record_type,payload,created_at,updated_at` +
        `&store_slug=eq.${encodeURIComponent(storeSlug)}` +
        `&product_code=eq.${encodeURIComponent(productCode)}`;

      if (recordType) {
        path += `&record_type=eq.${encodeURIComponent(recordType)}`;
      }
      path += `&order=created_at.desc&limit=${limit}`;

      const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
        method: 'GET',
        headers: getHeaders()
      });

      const rows = await response.json();
      if (!response.ok) {
        res.status(response.status).json({ error: 'Failed to load app records', details: rows });
        return;
      }

      res.status(200).json({ ok: true, items: Array.isArray(rows) ? rows : [] });
      return;
    }

    if (req.method === 'POST') {
      let body;
      try {
        body = parseJsonBody(req);
      } catch (_err) {
        res.status(400).json({ error: 'Invalid JSON payload' });
        return;
      }

      const storeSlug = normalizeSlug(body.store_slug || body.slug);
      const productCode = normalizeToken(body.product_code);
      const recordType = normalizeToken(body.record_type);
      const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};

      if (!storeSlug || !productCode || !recordType) {
        res.status(400).json({ error: 'Missing required fields: store_slug, product_code, record_type' });
        return;
      }

      const response = await fetch(`${SUPABASE_URL}/rest/v1/ct4_app_records`, {
        method: 'POST',
        headers: { ...getHeaders(), Prefer: 'return=representation' },
        body: JSON.stringify({
          store_slug: storeSlug,
          product_code: productCode,
          record_type: recordType,
          payload
        })
      });

      const created = await response.json();
      if (!response.ok) {
        res.status(response.status).json({ error: 'Failed to create app record', details: created });
        return;
      }

      res.status(201).json({ ok: true, item: Array.isArray(created) ? created[0] : created });
      return;
    }

    if (req.method === 'PATCH') {
      let body;
      try {
        body = parseJsonBody(req);
      } catch (_err) {
        res.status(400).json({ error: 'Invalid JSON payload' });
        return;
      }

      const id = String(body.id || '').trim();
      const storeSlug = normalizeSlug(body.store_slug || body.slug);
      if (!id || !storeSlug) {
        res.status(400).json({ error: 'Missing required fields: id and store_slug' });
        return;
      }

      const patchData = {
        updated_at: new Date().toISOString()
      };
      if (body.payload && typeof body.payload === 'object') {
        patchData.payload = body.payload;
      }
      if (body.record_type) {
        patchData.record_type = normalizeToken(body.record_type);
      }

      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/ct4_app_records?id=eq.${encodeURIComponent(id)}&store_slug=eq.${encodeURIComponent(storeSlug)}`,
        {
          method: 'PATCH',
          headers: { ...getHeaders(), Prefer: 'return=representation' },
          body: JSON.stringify(patchData)
        }
      );

      const updated = await response.json();
      if (!response.ok) {
        res.status(response.status).json({ error: 'Failed to update app record', details: updated });
        return;
      }

      res.status(200).json({ ok: true, item: Array.isArray(updated) ? updated[0] : updated });
      return;
    }

    if (req.method === 'DELETE') {
      const id = String((req.query && req.query.id) || '').trim();
      const storeSlug = normalizeSlug(req.query && (req.query.store_slug || req.query.slug));
      if (!id || !storeSlug) {
        res.status(400).json({ error: 'Missing required query params: id and store_slug' });
        return;
      }

      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/ct4_app_records?id=eq.${encodeURIComponent(id)}&store_slug=eq.${encodeURIComponent(storeSlug)}`,
        {
          method: 'DELETE',
          headers: { ...getHeaders(), Prefer: 'return=minimal' }
        }
      );

      if (!response.ok) {
        const errBody = await response.text();
        res.status(response.status).json({ error: 'Failed to delete app record', details: errBody });
        return;
      }

      res.status(200).json({ ok: true, deleted: id });
      return;
    }

    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({
      error: 'Internal error in app-records',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
