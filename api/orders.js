'use strict';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

const VALID_STATUSES = new Set(['recebido', 'em_preparo', 'saiu_para_entrega']);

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
  if (!SUPABASE_SERVICE_KEY) {
    res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const slug = String((req.query && req.query.slug) || '').trim().toLowerCase();
      const pedido = String((req.query && req.query.pedido) || '').trim().toUpperCase();
      if (!slug) {
        res.status(400).json({ error: 'slug é obrigatório.' });
        return;
      }

      let path =
        `sales_events?provider=eq.vitrine_order&store_slug=eq.${encodeURIComponent(slug)}` +
        `&order=created_at.desc&limit=30&select=id,status,amount,transaction_id,raw_payload,created_at`;
      if (pedido) {
        path =
          `sales_events?provider=eq.vitrine_order&store_slug=eq.${encodeURIComponent(slug)}` +
          `&transaction_id=eq.${encodeURIComponent(pedido)}&order=created_at.desc&limit=1` +
          `&select=id,status,amount,transaction_id,raw_payload,created_at`;
      }

      const rows = await supabaseFetch(path, { method: 'GET' });
      const orders = (Array.isArray(rows) ? rows : []).map((row) => ({
        orderCode: row.transaction_id || '',
        status: row.status || 'recebido',
        total: Number(row.amount) || 0,
        createdAt: row.created_at,
        ...(row.raw_payload && typeof row.raw_payload === 'object' ? row.raw_payload : {})
      }));

      res.status(200).json({ ok: true, orders });
      return;
    }

    let body = {};
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    } catch (_err) {
      res.status(400).json({ error: 'Invalid JSON body' });
      return;
    }

    if (req.method === 'POST') {
      const slug = String(body.slug || '').trim().toLowerCase();
      const orderCode = String(body.orderCode || '').trim().toUpperCase();
      if (!slug || !orderCode) {
        res.status(400).json({ error: 'slug e orderCode são obrigatórios.' });
        return;
      }

      const total = Math.max(0, Number(body.total) || 0);
      const payloadData = {
        orderCode,
        customerName: String(body.customerName || '').trim(),
        customerPhone: String(body.customerPhone || '').replace(/\D/g, ''),
        customerLocation: String(body.customerLocation || '').trim(),
        paymentPref: String(body.paymentPref || '').trim(),
        deliveryPref: String(body.deliveryPref || '').trim(),
        deliveryFee: Math.max(0, Number(body.deliveryFee) || 0),
        items: Array.isArray(body.items) ? body.items : [],
        updatedAt: new Date().toISOString()
      };

      await supabaseFetch('sales_events', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          provider: 'vitrine_order',
          event_name: 'STORE_ORDER',
          status: 'recebido',
          product_id: orderCode,
          product_name: payloadData.customerName || 'Pedido Loja',
          amount: total,
          currency: 'BRL',
          store_slug: slug,
          transaction_id: orderCode,
          raw_payload: payloadData
        })
      });

      res.status(200).json({ ok: true, orderCode, status: 'recebido' });
      return;
    }

    if (req.method === 'PATCH') {
      const slug = String(body.slug || '').trim().toLowerCase();
      const orderCode = String(body.orderCode || '').trim().toUpperCase();
      const status = String(body.status || '').trim();
      const pinHash = String(body.pinHash || '').trim().toLowerCase();

      if (!slug || !orderCode || !VALID_STATUSES.has(status)) {
        res.status(400).json({ error: 'Parâmetros inválidos para atualização do pedido.' });
        return;
      }

      const tenantRows = await supabaseFetch(
        `store_tenants?slug=eq.${encodeURIComponent(slug)}&select=admin_pin_hash&limit=1`,
        { method: 'GET' }
      );
      if (Array.isArray(tenantRows) && tenantRows.length > 0) {
        if (String(tenantRows[0].admin_pin_hash || '').trim().toLowerCase() !== pinHash) {
          res.status(401).json({ error: 'PIN inválido.' });
          return;
        }
      }

      const existingRows = await supabaseFetch(
        `sales_events?provider=eq.vitrine_order&store_slug=eq.${encodeURIComponent(slug)}&transaction_id=eq.${encodeURIComponent(orderCode)}&limit=1`,
        { method: 'GET' }
      );
      const existingPayload =
        Array.isArray(existingRows) && existingRows[0] && existingRows[0].raw_payload
          ? existingRows[0].raw_payload
          : {};

      await supabaseFetch(
        `sales_events?provider=eq.vitrine_order&store_slug=eq.${encodeURIComponent(slug)}&transaction_id=eq.${encodeURIComponent(orderCode)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({
            status,
            raw_payload: {
              ...existingPayload,
              updatedAt: new Date().toISOString()
            }
          })
        }
      );

      res.status(200).json({ ok: true, orderCode, status });
      return;
    }

    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({
      error: 'Erro ao processar pedido.',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
