'use strict';

const crypto = require('crypto');
const { sendResendEmail, escapeHtml } = require('../_email');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

const OFFLINE_GRACE_HOURS = 72;
const OWNER_LICENSE_EMAIL = String(process.env.OWNER_LICENSE_EMAIL || 'viniciuswn@gmail.com')
  .trim()
  .toLowerCase();

const PRODUCT_PREFIX = {
  'central-whatsapp': 'W',
  'central-social': 'S',
  'central-emails': 'E',
  'central-delivery': 'D',
  all: 'A'
};

const CENTRAL_PRODUCTS = {
  'central-whatsapp': {
    namePt: 'Central WhatsApp',
    nameEn: 'WhatsApp Hub',
    installerUrl:
      'https://github.com/viniciuswnbr/central-whatsapp-releases/releases/download/v0.3.0/Central-WhatsApp-Setup-0.3.0.exe',
    deliveryUrl: 'https://control4sistemas.com.br/central-whatsapp-entrega',
    pageUrlPt: 'https://control4sistemas.com.br/central-whatsapp',
    pageUrlEn: 'https://control4sistemas.com.br/en/central-whatsapp'
  },
  'central-social': {
    namePt: 'Central Social',
    nameEn: 'Social Hub',
    installerUrl:
      'https://github.com/viniciuswnbr/central-social-releases/releases/download/v0.1.0/Central-Social-Setup-0.1.0.exe',
    deliveryUrl: 'https://control4sistemas.com.br/central-social-entrega',
    pageUrlPt: 'https://control4sistemas.com.br/central-social',
    pageUrlEn: 'https://control4sistemas.com.br/en/central-social'
  },
  'central-emails': {
    namePt: 'Central de E-mails',
    nameEn: 'Email Hub',
    installerUrl:
      'https://github.com/viniciuswnbr/central-emails-releases/releases/download/v0.1.0/Central-Emails-Setup-0.1.0.exe',
    deliveryUrl: 'https://control4sistemas.com.br/central-emails-entrega',
    pageUrlPt: 'https://control4sistemas.com.br/central-emails',
    pageUrlEn: 'https://control4sistemas.com.br/en/central-emails'
  },
  'central-delivery': {
    namePt: 'Central Delivery',
    nameEn: 'Delivery Hub',
    installerUrl:
      'https://github.com/viniciuswnbr/central-delivery-releases/releases/download/v0.1.0/Central-Delivery-Setup-0.1.0.exe',
    deliveryUrl: 'https://control4sistemas.com.br/central-delivery-entrega',
    pageUrlPt: 'https://control4sistemas.com.br/central-delivery',
    pageUrlEn: 'https://control4sistemas.com.br/en/central-delivery'
  }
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
  const envAdminToken = String(process.env.ADMIN_API_TOKEN || '').trim();
  if (!envAdminToken) return false;
  const providedToken = String(
    req.headers['x-admin-token'] ||
      String(req.headers.authorization || '').replace(/^Bearer\s+/i, '') ||
      ''
  ).trim();
  if (!providedToken) return false;
  return safeEqual(providedToken, envAdminToken);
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
      const isTrial = row.plan === 'trial';
      return res.status(403).json({
        valid: false,
        reason: isTrial ? 'trial_expired' : 'expired',
        plan: row.plan,
        message: isTrial
          ? 'Seu teste grátis de 7 dias expirou. Suas sessões e configurações continuam salvas — contrate um plano para continuar usando.'
          : 'Licença expirada. Renove sua assinatura para continuar.'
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
  if (!String(process.env.ADMIN_API_TOKEN || '').trim()) {
    return res.status(503).json({ error: 'Admin authentication not configured' });
  }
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

async function handleReset(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const body = parseBody(req);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
  const productCode = String(body.productCode || 'central-whatsapp').trim().toLowerCase().slice(0, 64);

  if (!email || !email.includes('@')) {
    return res.status(400).json({ ok: false, error: 'Informe um e-mail válido.' });
  }

  const rows = await supabaseFetch(
    `ct4_licenses?customer_email=eq.${encodeURIComponent(email)}&product_code=eq.${encodeURIComponent(productCode)}&status=eq.active&order=created_at.desc`,
    { method: 'GET' }
  );

  const genericOk =
    'Se houver uma licença ativa para este e-mail, enviamos uma nova chave e revogamos a anterior.';

  if (!Array.isArray(rows) || rows.length === 0) {
    return res.status(200).json({ ok: true, message: genericOk });
  }

  const latest = rows[0];
  if (latest.plan === 'trial') {
    return res.status(403).json({
      ok: false,
      reason: 'trial_no_reset',
      error: 'O reset automático por e-mail é exclusivo para licenças pagas.'
    });
  }
  if (latest.expires_at) {
    const expMs = new Date(latest.expires_at).getTime();
    if (Number.isFinite(expMs) && expMs < Date.now()) {
      return res.status(403).json({
        ok: false,
        reason: 'expired',
        error: 'Sua licença está expirada. Renove sua assinatura para receber uma nova chave.'
      });
    }
  }

  const newKey = generateLicenseKey(latest.product_code);
  const nowIso = new Date().toISOString();

  await supabaseFetch('ct4_licenses', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      license_key: newKey,
      customer_name: latest.customer_name,
      customer_email: latest.customer_email,
      product_code: latest.product_code,
      plan: latest.plan,
      status: 'active',
      max_sessions: Number(latest.max_sessions) > 0 ? Number(latest.max_sessions) : 15,
      max_machines: Number(latest.max_machines) > 0 ? Number(latest.max_machines) : 2,
      machine_ids: [],
      expires_at: latest.expires_at || null,
      hotmart_transaction: latest.hotmart_transaction || null,
      hotmart_subscriber_code: latest.hotmart_subscriber_code || null,
      notes: `Reset por e-mail em ${nowIso} (substituiu ${latest.license_key})`.slice(0, 500)
    })
  });

  for (const oldRow of rows) {
    const prevNote = oldRow.notes ? `${oldRow.notes} | ` : '';
    await supabaseFetch(`ct4_licenses?id=eq.${encodeURIComponent(oldRow.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        status: 'revoked',
        notes: `${prevNote}Revogada por reset em ${nowIso} (nova: ${newKey})`.slice(0, 500),
        updated_at: nowIso
      })
    });
  }

  const productMeta = CENTRAL_PRODUCTS[latest.product_code] || CENTRAL_PRODUCTS['central-whatsapp'];
  const productLabel = productMeta.namePt;
  const customerName = escapeHtml(latest.customer_name || 'Cliente');
  const emailResult = await sendResendEmail({
    to: latest.customer_email,
    replyTo: 'contato@control4sistemas.com.br',
    subject: `Nova chave de acesso — ${productLabel}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
        <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0284c7;text-transform:uppercase;margin:0 0 10px;">CONTROL 4 SISTEMAS</p>
        <h1 style="font-size:20px;margin:0 0 12px;color:#0f172a;">Sua nova chave de acesso</h1>
        <p style="font-size:14px;line-height:1.6;color:#334155;">
          Olá, ${customerName}. Conforme solicitado, geramos uma nova chave de acesso para o aplicativo <strong>${escapeHtml(productLabel)}</strong>.
        </p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin:18px 0;text-align:center;">
          <span style="display:block;font-size:12px;color:#64748b;margin-bottom:6px;">NOVA CHAVE DE LICENÇA</span>
          <strong style="font-size:22px;letter-spacing:0.08em;font-family:monospace;color:#0f172a;">${escapeHtml(newKey)}</strong>
        </div>
        <p style="font-size:13px;line-height:1.6;color:#475569;">
          Por segurança, a chave anterior foi revogada. Basta colar esta nova chave no aplicativo — suas conversas, logins e configurações locais continuam preservados.
        </p>
        <p style="font-size:12px;color:#64748b;margin-top:20px;">
          Em caso de dúvidas, responda este e-mail ou fale com <a href="mailto:contato@control4sistemas.com.br" style="color:#0284c7;">contato@control4sistemas.com.br</a>.
        </p>
      </div>
    `,
    text: `Olá, ${latest.customer_name || 'Cliente'}.\n\nSua nova chave de acesso para o ${productLabel} é: ${newKey}\n\nPor segurança, a chave anterior foi revogada. Basta colar esta nova chave no aplicativo — suas conversas, logins e configurações locais continuam preservados.\n\nDúvidas: contato@control4sistemas.com.br`
  });

  if (!emailResult.sent) {
    return res.status(502).json({
      ok: false,
      error: 'Não foi possível enviar o e-mail no momento. Tente novamente em instantes.',
      reason: emailResult.reason || emailResult.error || 'email_failed'
    });
  }

  return res.status(200).json({ ok: true, message: genericOk });
}

async function handleTrial(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const body = parseBody(req);
  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
  const productCode = String(body.productCode || 'central-whatsapp').trim().toLowerCase().slice(0, 64);
  const lang = String(body.lang || 'pt').trim().toLowerCase() === 'en' ? 'en' : 'pt';
  const maxSessions =
    productCode === 'central-whatsapp' && Number(body.maxSessions) === 30 ? 30 : 15;

  const isOwnerEmail = email === OWNER_LICENSE_EMAIL;
  const effectiveProductCode = isOwnerEmail && productCode === 'all' ? 'all' : productCode;

  const productMeta =
    effectiveProductCode === 'all'
      ? {
          namePt: 'Todas as Centrais Control4 (Master)',
          nameEn: 'All Control4 Hubs (Master)',
          installerUrl: 'https://control4sistemas.com.br/central-delivery',
          deliveryUrl: 'https://control4sistemas.com.br/central-delivery-entrega',
          pageUrlPt: 'https://control4sistemas.com.br/',
          pageUrlEn: 'https://control4sistemas.com.br/en/'
        }
      : CENTRAL_PRODUCTS[effectiveProductCode];

  if (!productMeta) {
    return res.status(400).json({
      ok: false,
      reason: 'invalid_product',
      error: lang === 'en' ? 'Invalid product.' : 'Produto inválido para teste grátis.'
    });
  }

  if (!name || name.length < 2) {
    return res.status(400).json({
      ok: false,
      reason: 'invalid_name',
      error: lang === 'en' ? 'Please enter your name.' : 'Informe seu nome.'
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      reason: 'invalid_email',
      error: lang === 'en' ? 'Please enter a valid email address.' : 'Informe um e-mail válido.'
    });
  }

  if (isOwnerEmail) {
    const existingOwner = await supabaseFetch(
      `ct4_licenses?select=id,license_key,product_code&customer_email=eq.${encodeURIComponent(email)}&plan=eq.vitalicio&status=eq.active&product_code=in.(${encodeURIComponent(effectiveProductCode)},all)&order=created_at.desc&limit=1`,
      { method: 'GET' }
    );

    let ownerRow = Array.isArray(existingOwner) && existingOwner.length > 0 ? existingOwner[0] : null;
    let ownerCreatedId = null;

    if (!ownerRow) {
      const newOwnerKey = generateLicenseKey(effectiveProductCode);
      const insertedOwner = await supabaseFetch('ct4_licenses', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          license_key: newOwnerKey,
          customer_name: name || 'Vinicius (Proprietário)',
          customer_email: email,
          product_code: effectiveProductCode,
          plan: 'vitalicio',
          status: 'active',
          max_sessions: 30,
          max_machines: 10,
          machine_ids: [],
          expires_at: null,
          notes: `Chave vitalícia proprietário (${effectiveProductCode}) gerada em ${new Date().toISOString()}`
        })
      });
      ownerRow = Array.isArray(insertedOwner) ? insertedOwner[0] : insertedOwner;
      ownerCreatedId = ownerRow && ownerRow.id ? ownerRow.id : null;
    }

    const ownerKey = ownerRow && ownerRow.license_key ? ownerRow.license_key : '';
    const productLabel = lang === 'en' ? productMeta.nameEn : productMeta.namePt;

    const ownerEmailRes = await sendResendEmail({
      to: email,
      replyTo: 'contato@control4sistemas.com.br',
      subject: `Chave Vitalícia Control4 — ${productLabel}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
          <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0284c7;text-transform:uppercase;margin:0 0 10px;">CONTROL 4 SISTEMAS • LICENÇA VITALÍCIA PROPRIETÁRIO</p>
          <h1 style="font-size:21px;margin:0 0 12px;color:#0f172a;">Chave vitalícia — ${escapeHtml(productLabel)}</h1>
          <p style="font-size:14px;line-height:1.6;color:#334155;">
            Chave sem expiração (até 10 máquinas, 30 sessões) para <strong>${escapeHtml(ownerRow.product_code)}</strong>:
          </p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin:18px 0;text-align:center;">
            <span style="display:block;font-size:12px;color:#64748b;margin-bottom:6px;">CHAVE VITALÍCIA (${escapeHtml(ownerRow.product_code)})</span>
            <strong style="font-size:22px;letter-spacing:0.08em;font-family:monospace;color:#0f172a;">${escapeHtml(ownerKey)}</strong>
          </div>
          <p style="font-size:13px;color:#475569;">
            Instalador: <a href="${productMeta.installerUrl}" style="color:#0284c7;">${productMeta.installerUrl}</a>
          </p>
        </div>
      `,
      text: `Chave vitalicia Control4 (${ownerRow.product_code}): ${ownerKey}\nInstalador: ${productMeta.installerUrl}`
    });

    if (!ownerEmailRes.sent) {
      if (ownerCreatedId) {
        await supabaseFetch(`ct4_licenses?id=eq.${encodeURIComponent(ownerCreatedId)}`, {
          method: 'DELETE',
          headers: { Prefer: 'return=minimal' }
        }).catch(() => {});
      }
      return res.status(502).json({
        ok: false,
        reason: ownerEmailRes.reason || ownerEmailRes.error || 'email_failed',
        error: 'Não foi possível enviar a chave vitalícia por e-mail agora.'
      });
    }

    return res.status(200).json({
      ok: true,
      owner: true,
      productCode: ownerRow.product_code,
      installerUrl: productMeta.installerUrl,
      deliveryUrl: productMeta.deliveryUrl,
      message: 'Chave vitalícia enviada para viniciuswn@gmail.com! Confira sua caixa de entrada.'
    });
  }

  const existing = await supabaseFetch(
    `ct4_licenses?select=id,plan,status,expires_at&customer_email=eq.${encodeURIComponent(email)}&product_code=eq.${encodeURIComponent(productCode)}&limit=1`,
    { method: 'GET' }
  );

  if (Array.isArray(existing) && existing.length > 0) {
    const row = existing[0];
    const isTrial = row.plan === 'trial';
    return res.status(409).json({
      ok: false,
      reason: isTrial ? 'trial_already_used' : 'license_already_exists',
      error: isTrial
        ? lang === 'en'
          ? 'This email has already used the 7-day free trial for this app. Choose a plan to continue (your local sessions remain saved).'
          : 'Este e-mail já utilizou o teste grátis de 7 dias para este aplicativo. Contrate um plano para continuar usando (suas sessões locais ficam preservadas).'
        : lang === 'en'
          ? 'This email already has a license for this app.'
          : 'Este e-mail já possui uma licença cadastrada para este aplicativo.'
    });
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + 7 * 24 * 60 * 60 * 1000).toISOString();
  const licenseKey = generateLicenseKey(productCode);

  const inserted = await supabaseFetch('ct4_licenses', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      license_key: licenseKey,
      customer_name: name,
      customer_email: email,
      product_code: productCode,
      plan: 'trial',
      status: 'active',
      max_sessions: maxSessions,
      max_machines: 2,
      machine_ids: [],
      expires_at: expiresAt,
      notes: `Teste grátis 7 dias (${lang}) solicitado via site em ${nowIso}`
    })
  });

  const createdRow = Array.isArray(inserted) ? inserted[0] : inserted;
  const createdId = createdRow && createdRow.id ? createdRow.id : null;

  const productLabel = lang === 'en' ? productMeta.nameEn : productMeta.namePt;
  const pageUrl = lang === 'en' ? productMeta.pageUrlEn : productMeta.pageUrlPt;
  const formattedExp = new Date(expiresAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'pt-BR', {
    timeZone: 'America/Sao_Paulo'
  });

  const subject =
    lang === 'en'
      ? `Your 7-day free trial — ${productLabel}`
      : `Seu teste grátis de 7 dias — ${productLabel}`;

  const html =
    lang === 'en'
      ? `
      <div style="font-family:Inter,Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
        <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#10b981;text-transform:uppercase;margin:0 0 10px;">CONTROL 4 SISTEMAS • 7-DAY FREE TRIAL</p>
        <h1 style="font-size:21px;margin:0 0 12px;color:#0f172a;">Welcome, ${escapeHtml(name)}!</h1>
        <p style="font-size:14px;line-height:1.6;color:#334155;">
          Here is your temporary 7-day license key and Windows installer for <strong>${escapeHtml(productLabel)}</strong> (valid until <strong>${escapeHtml(formattedExp)}</strong>).
        </p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin:18px 0;text-align:center;">
          <span style="display:block;font-size:12px;color:#64748b;margin-bottom:6px;">TEMPORARY LICENSE KEY (7 DAYS)</span>
          <strong style="font-size:22px;letter-spacing:0.08em;font-family:monospace;color:#0f172a;">${escapeHtml(licenseKey)}</strong>
        </div>
        <div style="margin:20px 0;">
          <a href="${productMeta.installerUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:10px;font-size:14px;">
            Download Windows Installer (.exe) &rarr;
          </a>
        </div>
        <p style="font-size:13px;line-height:1.6;color:#475569;">
          Install the app, paste the key above, and start using it. When the 7-day trial ends, your local sessions and settings remain saved — simply choose a plan (R$ 147 setup + R$ 47/mo or R$ 697 12-month) at <a href="${pageUrl}" style="color:#0284c7;">${pageUrl}</a>.
        </p>
        <p style="font-size:12px;color:#64748b;margin-top:20px;">
          Questions? Reply to this email or message us on WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
        </p>
      </div>
    `
      : `
      <div style="font-family:Inter,Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
        <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#10b981;text-transform:uppercase;margin:0 0 10px;">CONTROL 4 SISTEMAS • TESTE GRÁTIS 7 DIAS</p>
        <h1 style="font-size:21px;margin:0 0 12px;color:#0f172a;">Olá, ${escapeHtml(name)}! Seu teste de 7 dias está liberado</h1>
        <p style="font-size:14px;line-height:1.6;color:#334155;">
          Abaixo estão o instalador Windows e a sua chave temporária para testar o <strong>${escapeHtml(productLabel)}</strong> por 7 dias (válida até <strong>${escapeHtml(formattedExp)}</strong>).
        </p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin:18px 0;text-align:center;">
          <span style="display:block;font-size:12px;color:#64748b;margin-bottom:6px;">CHAVE TEMPORÁRIA DE TESTE (7 DIAS)</span>
          <strong style="font-size:22px;letter-spacing:0.08em;font-family:monospace;color:#0f172a;">${escapeHtml(licenseKey)}</strong>
        </div>
        <div style="margin:20px 0;">
          <a href="${productMeta.installerUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:10px;font-size:14px;">
            Baixar Instalador Windows (.exe) &rarr;
          </a>
        </div>
        <p style="font-size:13px;line-height:1.6;color:#475569;">
          Guia de instalação: <a href="${productMeta.deliveryUrl}" style="color:#0284c7;">${productMeta.deliveryUrl}</a>.<br />
          Após os 7 dias, suas sessões e configurações ficam preservadas no computador — basta contratar um plano (R$ 147 + R$ 47/mês ou R$ 697 por 12 meses) em <a href="${pageUrl}" style="color:#0284c7;">${pageUrl}</a> para continuar.
        </p>
        <p style="font-size:12px;color:#64748b;margin-top:20px;">
          Dúvidas? Responda este e-mail ou chame no WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
        </p>
      </div>
    `;

  const text =
    lang === 'en'
      ? `Hello ${name}! Your 7-day free trial key for ${productLabel} (valid until ${formattedExp}) is: ${licenseKey}\n\nWindows Installer (.exe): ${productMeta.installerUrl}\nPlans (R$ 147 + R$ 47/mo or R$ 697): ${pageUrl}\nWhatsApp: (12) 98860-0746`
      : `Olá ${name}! Sua chave de teste grátis de 7 dias para ${productLabel} (válida até ${formattedExp}) é: ${licenseKey}\n\nInstalador Windows (.exe): ${productMeta.installerUrl}\nGuia de instalação: ${productMeta.deliveryUrl}\nPlanos (R$ 147 + R$ 47/mês ou R$ 697): ${pageUrl}\nWhatsApp: (12) 98860-0746`;

  const emailResult = await sendResendEmail({
    to: email,
    cc: 'contato@control4sistemas.com.br',
    replyTo: 'contato@control4sistemas.com.br',
    subject,
    html,
    text
  });

  if (!emailResult.sent) {
    if (createdId) {
      await supabaseFetch(`ct4_licenses?id=eq.${encodeURIComponent(createdId)}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' }
      }).catch(() => {});
    }
    return res.status(502).json({
      ok: false,
      reason: emailResult.reason || emailResult.error || 'email_failed',
      error:
        lang === 'en'
          ? 'Could not send the trial email right now. Please try again shortly.'
          : 'Não foi possível enviar o e-mail do teste agora. Tente novamente em instantes.'
    });
  }

  return res.status(201).json({
    ok: true,
    productCode,
    expiresAt,
    installerUrl: productMeta.installerUrl,
    deliveryUrl: productMeta.deliveryUrl,
    message:
      lang === 'en'
        ? 'Trial key and installer link sent to your email! Check your inbox (and spam folder).'
        : 'Chave temporária e link do instalador enviados para o seu e-mail! Confira sua caixa de entrada (ou spam).'
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-token');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (!SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
  }

  const action = String((req.query && req.query.action) || '').trim().toLowerCase();
  const url = String(req.url || '');

  try {
    if (action === 'trial' || url.includes('/api/license/trial')) {
      return await handleTrial(req, res);
    }
    if (action === 'admin' || url.includes('/api/license/admin')) {
      return await handleAdmin(req, res);
    }
    if (action === 'reset' || url.includes('/api/license/reset')) {
      return await handleReset(req, res);
    }
    return await handleVerify(req, res);
  } catch (err) {
    return res.status(500).json({
      error: 'License handler error',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
