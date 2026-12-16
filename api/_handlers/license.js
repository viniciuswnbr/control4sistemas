'use strict';

const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

const DEFAULT_ADMIN_PASSWORD_HASH =
  'd97a9973230aa340689733de75eb1be37963544a7e1708f02387abf6460d78c5';

const OFFLINE_GRACE_HOURS = 72;

const PRODUCT_PREFIX = {
  'central-whatsapp': 'W',
  'central-social': 'S',
  'central-emails': 'E',
  all: 'A'
};

function getSigningPrivateKey() {
  const raw = String(process.env.LICENSE_SIGNING_PRIVATE_KEY || '').trim();
  if (!raw) return '';
  return raw.replace(/\\n/g, '\n');
}

function signPayload(payloadObj) {
  const pem = getSigningPrivateKey();
  if (!pem) {
    throw new Error('LICENSE_SIGNING_PRIVATE_KEY not configured');
  }
  const message = JSON.stringify(payloadObj);
  const sig = crypto.sign(null, Buffer.from(message, 'utf8'), pem);
  return sig.toString('base64');
}

function generateLicenseKey(productCode) {
  const prefix = PRODUCT_PREFIX[productCode] || 'C';
  const rand = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CT4${prefix}-${rand()}-${rand()}-${rand()}`;
}

async function supabaseFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      ...(options.headers || {})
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
    throw new Error(errMsg(msg));
  }
  return json;
}

function errMsg(msg) {
  return String(msg || 'Supabase error');
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body || '{}');
    } catch (_err) {
      return {};
    }
  }
  return typeof req.body === 'object' ? req.body : {};
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminAuth(req) {
  const envAdminToken = process.env.ADMIN_API_TOKEN || '';
  const envWebhookToken = process.env.WEBHOOK_SECRET_TOKEN || '';
  const providedToken = String(
    req.headers['x-admin-token'] ||
      String(req.headers.authorization || '').replace(/^Bearer\s+/i, '') ||
      (req.query && req.query.token) ||
      ''
  ).trim();
  const providedHash = String(req.headers['x-admin-hash'] || '').trim().toLowerCase();

  if (envAdminToken && safeEqual(providedToken, envAdminToken)) return true;
  if (envWebhookToken && safeEqual(providedToken, envWebhookToken)) return true;
  if (providedHash && safeEqual(providedHash, DEFAULT_ADMIN_PASSWORD_HASH)) return true;
  if (providedToken) {
    const tokenSha = crypto.createHash('sha256').update(providedToken).digest('hex');
    if (safeEqual(tokenSha, DEFAULT_ADMIN_PASSWORD_HASH)) return true;
    if (safeEqual(providedToken.toLowerCase(), DEFAULT_ADMIN_PASSWORD_HASH)) return true;
  }
  return false;
}

async function handleVerify(req, res) {
  const body = parseBody(req);
  const q = req.query || {};
  const licenseKey = String(body.licenseKey || body.key || q.licenseKey || q.key || '')
    .trim()
    .toUpperCase()
    .slice(0, 64);
  const machineId = String(body.machineId || q.machineId || '')
    .trim()
    .slice(0, 128);
  const productCode = String(body.productCode || q.productCode || '')
    .trim()
    .toLowerCase()
    .slice(0, 64);

  if (!licenseKey) {
    return res.status(400).json({ valid: false, reason: 'missing_key', message: 'Informe a chave de licença.' });
  }

  const rows = await supabaseFetch(
    `ct4_licenses?license_key=eq.${encodeURIComponent(licenseKey)}&limit=1`,
    { method: 'GET' }
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    return res.status(403).json({
      valid: false,
      reason: 'not_found',
      message: 'Chave de licença não encontrada.'
    });
  }

  const row = rows[0];

  if (row.status !== 'active') {
    return res.status(403).json({
      valid: false,
      reason: 'revoked',
      message: 'Esta licença foi revogada ou suspensa.'
    });
  }

  if (row.product_code !== 'all' && productCode && row.product_code !== productCode) {
    return res.status(403).json({
      valid: false,
      reason: 'wrong_product',
      message: 'Esta chave não é válida para este aplicativo.'
    });
  }

  if (row.expires_at) {
    const expMs = new Date(row.expires_at).getTime();
    if (Number.isFinite(expMs) && expMs < Date.now()) {
      return res.status(403).json({
        valid: false,
        reason: 'expired',
        message: 'Licença expirada. Renove sua assinatura para continuar.'
      });
    }
  }

  const machineIds = Array.isArray(row.machine_ids) ? [...row.machine_ids] : [];
  const maxMachines = Number(row.max_machines) > 0 ? Number(row.max_machines) : 2;
  let machineAdded = false;

  if (machineId && !machineIds.includes(machineId)) {
    if (machineIds.length >= maxMachines) {
      return res.status(403).json({
        valid: false,
        reason: 'machine_limit',
        message: `Limite de ${maxMachines} máquina(s) atingido para esta licença.`
      });
    }
    machineIds.push(machineId);
    machineAdded = true;
  }

  const nowIso = new Date().toISOString();
  const patchBody = {
    last_verified_at: nowIso,
    updated_at: nowIso
  };
  if (machineAdded) {
    patchBody.machine_ids = machineIds;
  }

  await supabaseFetch(`ct4_licenses?id=eq.${encodeURIComponent(row.id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(patchBody)
  });

  const payload = {
    v: 1,
    valid: true,
    licenseKey: row.license_key,
    customerName: row.customer_name,
    productCode: row.product_code,
    plan: row.plan,
    maxSessions: Number(row.max_sessions) > 0 ? Number(row.max_sessions) : 15,
    maxMachines,
    machineId: machineId || '',
    expiresAt: row.expires_at || null,
    issuedAt: nowIso,
    offlineGraceHours: OFFLINE_GRACE_HOURS
  };

  let signature = '';
  try {
    signature = signPayload(payload);
  } catch (err) {
    return res.status(500).json({
      valid: false,
      reason: 'server_misconfigured',
      message: err.message
    });
  }

  return res.status(200).json({
    valid: true,
    alg: 'Ed25519',
    payload,
    signature
  });
}

async function handleAdmin(req, res) {
  if (!verifyAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    const q = req.query || {};
    const filters = [];
    if (q.product_code && q.product_code !== 'all_filter') {
      filters.push(`product_code=eq.${encodeURIComponent(String(q.product_code))}`);
    }
    if (q.status && q.status !== 'all') {
      filters.push(`status=eq.${encodeURIComponent(String(q.status))}`);
    }
    const queryStr = filters.length ? `&${filters.join('&')}` : '';
    const rows = await supabaseFetch(
      `ct4_licenses?select=*&order=created_at.desc&limit=200${queryStr}`,
      { method: 'GET' }
    );
    return res.status(200).json({ ok: true, licenses: Array.isArray(rows) ? rows : [] });
  }

  if (req.method === 'POST') {
    const body = parseBody(req);
    const customerName = String(body.customer_name || '').trim().slice(0, 120);
    const customerEmail = String(body.customer_email || '').trim().toLowerCase().slice(0, 160);
    const productCode = String(body.product_code || 'central-whatsapp').trim().toLowerCase();
    const plan = String(body.plan || 'mensal').trim().toLowerCase();
    const maxSessions = Number(body.max_sessions) > 0 ? Math.round(Number(body.max_sessions)) : 15;
    const maxMachines = Number(body.max_machines) > 0 ? Math.round(Number(body.max_machines)) : 2;
    const notes = String(body.notes || '').trim().slice(0, 500);
    const customKey = String(body.license_key || '').trim().toUpperCase().slice(0, 64);

    if (!customerName || !customerEmail) {
      return res.status(400).json({ error: 'Nome e e-mail do cliente são obrigatórios.' });
    }

    let expiresAt = null;
    if (plan !== 'vitalicio') {
      if (body.expires_at) {
        const d = new Date(body.expires_at);
        if (!Number.isNaN(d.getTime())) expiresAt = d.toISOString();
      } else {
        const days = Number(body.duration_days) > 0
          ? Number(body.duration_days)
          : plan === 'anual'
            ? 365
            : plan === 'trial'
              ? 7
              : 35;
        expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      }
    }

    const licenseKey = customKey || generateLicenseKey(productCode);

    const created = await supabaseFetch('ct4_licenses', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        license_key: licenseKey,
        customer_name: customerName,
        customer_email: customerEmail,
        product_code: productCode,
        plan,
        status: 'active',
        max_sessions: maxSessions,
        max_machines: maxMachines,
        expires_at: expiresAt,
        notes: notes || null
      })
    });

    return res.status(201).json({
      ok: true,
      license: Array.isArray(created) ? created[0] : created
    });
  }

  if (req.method === 'PATCH') {
    const body = parseBody(req);
    const id = String(body.id || '').trim();
    const licenseKey = String(body.license_key || '').trim().toUpperCase();
    if (!id && !licenseKey) {
      return res.status(400).json({ error: 'Informe id ou license_key.' });
    }

    const patch = { updated_at: new Date().toISOString() };
    if (body.status === 'active' || body.status === 'revoked') patch.status = body.status;
    if (body.expires_at !== undefined) patch.expires_at = body.expires_at || null;
    if (Number(body.max_sessions) > 0) patch.max_sessions = Math.round(Number(body.max_sessions));
    if (Number(body.max_machines) > 0) patch.max_machines = Math.round(Number(body.max_machines));
    if (Array.isArray(body.machine_ids)) patch.machine_ids = body.machine_ids;
    if (body.notes !== undefined) patch.notes = body.notes ? String(body.notes).slice(0, 500) : null;

    const filter = id
      ? `id=eq.${encodeURIComponent(id)}`
      : `license_key=eq.${encodeURIComponent(licenseKey)}`;

    const updated = await supabaseFetch(`ct4_licenses?${filter}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(patch)
    });

    return res.status(200).json({
      ok: true,
      license: Array.isArray(updated) ? updated[0] : updated
    });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-token, x-admin-hash');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (!SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
  }

  const action = String((req.query && req.query.action) || '').trim().toLowerCase();
  const url = String(req.url || '');

  try {
    if (action === 'admin' || url.includes('/api/license/admin')) {
      return await handleAdmin(req, res);
    }
    return await handleVerify(req, res);
  } catch (err) {
    return res.status(500).json({
      error: 'License handler error',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
