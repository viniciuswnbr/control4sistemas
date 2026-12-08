'use strict';

const crypto = require('crypto');
const { sendResendEmail } = require('../_email');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const SITE_URL = process.env.SITE_URL || 'https://control4sistemas.com.br';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(String(text || '')).digest('hex');
}

function maskEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  const parts = clean.split('@');
  if (parts.length !== 2) return '***';
  const local = parts[0];
  const domain = parts[1];
  const prefix = local.slice(0, 1) || '*';
  return `${prefix}***@${domain}`;
}

function recoverFourDigitPin(targetHash) {
  const normalized = String(targetHash || '').trim().toLowerCase();
  if (!normalized) return null;
  for (let i = 0; i <= 9999; i += 1) {
    const candidate = String(i).padStart(4, '0');
    if (sha256Hex(candidate) === normalized) {
      return candidate;
    }
  }
  return null;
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
  if (!slug) {
    res.status(400).json({ error: 'Slug da loja é obrigatório.' });
    return;
  }

  try {
    const rows = await supabaseFetch(
      `store_tenants?slug=eq.${encodeURIComponent(slug)}&select=slug,brand_name,owner_email,admin_pin_hash&limit=1`,
      { method: 'GET' }
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      res.status(404).json({ error: 'Loja não encontrada na nuvem.' });
      return;
    }

    const tenant = rows[0];
    let ownerEmail = String(tenant.owner_email || '').trim().toLowerCase();

    if (!ownerEmail || !ownerEmail.includes('@')) {
      const pendingRows = await supabaseFetch(
        `ct4_pending_stores?slug=eq.${encodeURIComponent(slug)}&order=created_at.desc&limit=1`,
        { method: 'GET' }
      );
      if (Array.isArray(pendingRows) && pendingRows.length > 0 && pendingRows[0].email) {
        ownerEmail = String(pendingRows[0].email).trim().toLowerCase();
      }
    }

    if (!ownerEmail || !ownerEmail.includes('@')) {
      res.status(400).json({
        error: 'Nenhum e-mail de proprietário cadastrado para esta loja. Fale com o suporte no WhatsApp.'
      });
      return;
    }

    let pinToSend = recoverFourDigitPin(tenant.admin_pin_hash);
    if (!pinToSend) {
      pinToSend = String(Math.floor(1000 + Math.random() * 9000));
      const newHash = sha256Hex(pinToSend);
      await supabaseFetch(`store_tenants?slug=eq.${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ admin_pin_hash: newHash })
      });
    }

    const adminUrl = `${SITE_URL}/loja/${encodeURIComponent(slug)}?admin=1`;
    const brandName = tenant.brand_name || slug;

    const emailResult = await sendResendEmail({
      to: ownerEmail,
      subject: `🔑 Seu PIN do Painel Admin — ${brandName}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
          <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0284c7;text-transform:uppercase;margin:0 0 10px;">CONTROL 4 SISTEMAS</p>
          <h1 style="font-size:20px;margin:0 0 12px;color:#0f172a;">Recuperação de PIN Administrativo</h1>
          <p style="font-size:14px;line-height:1.6;color:#334155;">
            Você solicitou o PIN de acesso ao painel administrativo da loja <strong>${brandName}</strong>:
          </p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin:18px 0;text-align:center;">
            <span style="display:block;font-size:12px;color:#64748b;margin-bottom:6px;">SEU PIN DE ACESSO</span>
            <strong style="font-size:28px;letter-spacing:0.25em;font-family:monospace;color:#0f172a;">${pinToSend}</strong>
          </div>
          <div style="margin:20px 0;">
            <a href="${adminUrl}" style="display:inline-block;background:#0284c7;color:#ffffff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;">
              Abrir Painel Admin Agora
            </a>
          </div>
          <p style="font-size:12px;color:#64748b;">
            Se você não solicitou este lembrete, apenas ignore este e-mail.
          </p>
        </div>
      `,
      text: `Seu PIN de acesso ao Painel Admin da loja ${brandName} é: ${pinToSend}. Acesse em: ${adminUrl}`
    });

    if (!emailResult.sent) {
      res.status(502).json({
        error: 'Não foi possível disparar o e-mail de recuperação agora.',
        reason: emailResult.reason || emailResult.error || 'email_failed'
      });
      return;
    }

    res.status(200).json({
      ok: true,
      maskedEmail: maskEmail(ownerEmail)
    });
  } catch (err) {
    res.status(500).json({
      error: 'Erro ao recuperar PIN.',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
