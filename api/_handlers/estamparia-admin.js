'use strict';

const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const ESTAMPARIA_REDIRECT_URL = 'https://control4sistemas.com.br/estamparia';

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminAuth(req) {
  const envAdminToken = String(process.env.ADMIN_API_TOKEN || '').trim();
  if (!envAdminToken) return { ok: false, status: 503, error: 'ADMIN_API_TOKEN não configurado.' };
  const providedToken = String(
    req.headers['x-admin-token'] ||
      String(req.headers.authorization || '').replace(/^Bearer\s+/i, '') ||
      ''
  ).trim();
  if (!providedToken || !safeEqual(providedToken, envAdminToken)) {
    return { ok: false, status: 401, error: 'Não autorizado.' };
  }
  return { ok: true };
}

function maskEmail(email) {
  const str = String(email || '').trim();
  const at = str.indexOf('@');
  if (at <= 1) return str ? '***' : '';
  return `${str[0]}***${str.slice(at)}`;
}

async function supabaseRest(path, options = {}) {
  if (!SUPABASE_SERVICE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY ausente.');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  if (!res.ok) {
    const msg = typeof json === 'object' && json && json.message ? json.message : `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json;
}

async function supabaseAuthAdmin(path, options = {}) {
  if (!SUPABASE_SERVICE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY ausente.');
  const res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  if (!res.ok) {
    const msg =
      (typeof json === 'object' && json && (json.msg || json.message || json.error_description)) ||
      `Auth HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json;
}

async function writeAudit({ action, targetUserId, targetSlug, status, details }) {
  try {
    await supabaseRest('estamparia_admin_audit', {
      method: 'POST',
      body: JSON.stringify({
        actor: 'admin_token',
        action,
        target_user_id: targetUserId || null,
        target_slug: targetSlug || null,
        status: status || 'ok',
        details: details || {},
      }),
    });
  } catch (err) {
    console.error('[estamparia-admin] audit write failed:', err?.message || err);
  }
}

async function handleGet(req, res) {
  const q = String(req.query?.q || '').trim().toLowerCase();
  try {
    const [tenants, authData, audits] = await Promise.all([
      supabaseRest('estamparia_tenants?select=id,slug,nome_empresa,whatsapp,user_id,created_at&order=created_at.desc'),
      supabaseAuthAdmin('admin/users?page=1&per_page=100'),
      supabaseRest('estamparia_admin_audit?select=id,action,target_slug,status,details,created_at&order=created_at.desc&limit=20'),
    ]);

    const usersById = new Map();
    for (const u of authData?.users || []) {
      usersById.set(u.id, u);
    }

    const items = (Array.isArray(tenants) ? tenants : [])
      .map((t) => {
        const u = t.user_id ? usersById.get(t.user_id) : null;
        return {
          tenant_id: t.id,
          slug: t.slug,
          nome_empresa: t.nome_empresa,
          whatsapp: t.whatsapp || null,
          user_id: t.user_id || null,
          email_masked: u?.email ? maskEmail(u.email) : null,
          email_confirmed_at: u?.email_confirmed_at || null,
          last_sign_in_at: u?.last_sign_in_at || null,
          created_at: t.created_at,
          status: u ? (u.last_sign_in_at ? 'ativo' : 'aguardando_primeiro_acesso') : 'sem_usuario',
          _search: `${t.slug} ${t.nome_empresa} ${u?.email || ''}`.toLowerCase(),
        };
      })
      .filter((item) => (!q ? true : item._search.includes(q)))
      .map(({ _search, ...rest }) => rest);

    return res.status(200).json({
      ok: true,
      tenants: items,
      audits: Array.isArray(audits) ? audits : [],
      redirect_url: ESTAMPARIA_REDIRECT_URL,
    });
  } catch (err) {
    console.error('[estamparia-admin GET] error:', err?.message || err);
    return res.status(500).json({ error: 'Erro ao consultar acessos da Estamparia.' });
  }
}

async function handlePost(req, res) {
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'JSON inválido.' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Corpo JSON obrigatório.' });
  }

  const action = String(body.action || '').trim();
  const userId = String(body.user_id || '').trim();
  const slug = String(body.slug || '').trim().toLowerCase();
  const confirmed = body.confirmed === true;

  if (!confirmed) {
    return res.status(400).json({ error: 'Confirmação explícita obrigatória (confirmed: true).' });
  }
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) {
    return res.status(400).json({ error: 'user_id inválido.' });
  }

  try {
    const user = await supabaseAuthAdmin(`admin/users/${encodeURIComponent(userId)}`);
    const userEmail = String(user?.email || '').trim();
    if (!userEmail) {
      return res.status(404).json({ error: 'Usuário sem e-mail cadastrado.' });
    }

    if (action === 'resend_magic_link') {
      await supabaseAuthAdmin(`otp?redirect_to=${encodeURIComponent(ESTAMPARIA_REDIRECT_URL)}`, {
        method: 'POST',
        body: JSON.stringify({
          email: userEmail,
          create_user: false,
        }),
      });
      await writeAudit({
        action,
        targetUserId: userId,
        targetSlug: slug,
        status: 'ok',
        details: { redirect_to: ESTAMPARIA_REDIRECT_URL, email_masked: maskEmail(userEmail) },
      });
      return res.status(200).json({
        ok: true,
        message: `Link mágico reenviado diretamente para ${maskEmail(userEmail)}.`,
      });
    }

    if (action === 'send_recovery_link') {
      await supabaseAuthAdmin(`recover?redirect_to=${encodeURIComponent(ESTAMPARIA_REDIRECT_URL)}`, {
        method: 'POST',
        body: JSON.stringify({ email: userEmail }),
      });
      await writeAudit({
        action,
        targetUserId: userId,
        targetSlug: slug,
        status: 'ok',
        details: { redirect_to: ESTAMPARIA_REDIRECT_URL, email_masked: maskEmail(userEmail) },
      });
      return res.status(200).json({
        ok: true,
        message: `Link de recuperação enviado diretamente para ${maskEmail(userEmail)}.`,
      });
    }

    if (action === 'set_temp_password') {
      const tempPassword = String(body.temp_password || '');
      if (tempPassword.length < 8 || tempPassword.length > 72) {
        return res.status(400).json({ error: 'Senha temporária deve ter entre 8 e 72 caracteres.' });
      }
      await supabaseAuthAdmin(`admin/users/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        body: JSON.stringify({ password: tempPassword }),
      });
      await writeAudit({
        action,
        targetUserId: userId,
        targetSlug: slug,
        status: 'ok',
        details: { email_masked: maskEmail(userEmail) },
      });
      return res.status(200).json({
        ok: true,
        message: `Senha temporária atualizada para ${maskEmail(userEmail)}.`,
      });
    }

    if (action === 'revoke_sessions') {
      await supabaseAuthAdmin(`admin/users/${encodeURIComponent(userId)}/logout?scope=global`, {
        method: 'POST',
      });
      await writeAudit({
        action,
        targetUserId: userId,
        targetSlug: slug,
        status: 'ok',
        details: { email_masked: maskEmail(userEmail) },
      });
      return res.status(200).json({
        ok: true,
        message: `Sessões revogadas para ${maskEmail(userEmail)}.`,
      });
    }

    return res.status(400).json({ error: 'Ação desconhecida.' });
  } catch (err) {
    await writeAudit({
      action: action || 'unknown',
      targetUserId: userId,
      targetSlug: slug,
      status: 'error',
      details: { error: String(err?.message || err).slice(0, 200) },
    });
    return res.status(500).json({ error: 'Falha ao executar ação administrativa.' });
  }
}

module.exports = async function handler(req, res) {
  const auth = verifyAdminAuth(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }
  if (req.method === 'GET') {
    return handleGet(req, res);
  }
  if (req.method === 'POST') {
    return handlePost(req, res);
  }
  return res.status(405).json({ error: 'Method not allowed' });
};
