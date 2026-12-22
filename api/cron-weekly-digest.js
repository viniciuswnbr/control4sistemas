'use strict';

const crypto = require('crypto');
const { sendResendEmail } = require('./_email');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const CRON_SECRET = process.env.CRON_SECRET || '';
const DIGEST_RECIPIENT =
  process.env.WEEKLY_DIGEST_EMAIL ||
  process.env.ALERT_EMAIL ||
  process.env.ADMIN_EMAIL ||
  'contato@control4sistemas.com.br';

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isAuthorizedCron(req) {
  if (!CRON_SECRET) return false;
  const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const customHeader = String(req.headers['x-cron-secret'] || '').trim();
  return safeEqual(authHeader, CRON_SECRET) || safeEqual(customHeader, CRON_SECRET);
}

async function supabaseGet(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });
  if (!res.ok) {
    return [];
  }
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : [];
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatBRL(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  if (!isAuthorizedCron(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (!SUPABASE_SERVICE_KEY) {
    res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
    return;
  }

  const sinceIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const sinceEnc = encodeURIComponent(sinceIso);

  const [leads, sales, features] = await Promise.all([
    supabaseGet(
      `ct4_pending_stores?created_at=gte.${sinceEnc}&select=slug,brand_name,status,ref_code,product_code,created_at&order=created_at.desc&limit=500`
    ),
    supabaseGet(
      `sales_events?created_at=gte.${sinceEnc}&select=event_name,status,amount,ref_code,product_code,buyer_email,created_at&order=created_at.desc&limit=500`
    ),
    supabaseGet(
      `ct4_feature_requests?created_at=gte.${sinceEnc}&select=store_slug,title,category,votes,status,created_at&order=votes.desc,created_at.desc&limit=50`
    )
  ]);

  const cleanLeads = leads.filter(
    (l) => !String(l.brand_name || '').toLowerCase().includes('sentinela') && !String(l.slug || '').includes('sentinela')
  );
  const checkoutsStarted = cleanLeads.filter((l) =>
    ['pending', 'pending_payment', 'checkout_started'].includes(String(l.status || '').toLowerCase())
  ).length;

  const approvedSales = sales.filter((s) => {
    const st = String(s.status || '').toLowerCase();
    const ev = String(s.event_name || '').toUpperCase();
    return st === 'approved' || st === 'complete' || ev === 'PURCHASE_APPROVED' || ev === 'PURCHASE_COMPLETE';
  });
  const totalRevenue = approvedSales.reduce((acc, s) => acc + Number(s.amount || 0), 0);

  const referralMap = new Map();
  for (const row of [...cleanLeads, ...approvedSales]) {
    const ref = String(row.ref_code || '').trim();
    if (!ref) continue;
    referralMap.set(ref, (referralMap.get(ref) || 0) + 1);
  }
  const topReferrals = Array.from(referralMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const subject = `📊 Boletim Semanal CT4: ${approvedSales.length} venda(s) (${formatBRL(totalRevenue)}) | ${cleanLeads.length} leads`;

  const featuresHtml = features.length
    ? features
        .slice(0, 8)
        .map(
          (f) =>
            `<li><strong>[${escapeHtml(f.category || 'melhoria')}]</strong> ${escapeHtml(f.title)} — <em>/${escapeHtml(f.store_slug)}</em> (${Number(f.votes || 1)} voto(s))</li>`
        )
        .join('')
    : '<li>Nenhuma sugestão nova nesta semana.</li>';

  const referralsHtml = topReferrals.length
    ? topReferrals.map(([code, count]) => `<li><code>${escapeHtml(code)}</code>: ${count} evento(s)</li>`).join('')
    : '<li>Nenhuma indicação registrada nesta semana.</li>';

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0284c7;text-transform:uppercase;margin:0 0 8px;">CONTROL 4 HQ • BOLETIM EXECUTIVO SEMANAL</p>
      <h1 style="font-size:20px;margin:0 0 16px;">Resumo dos últimos 7 dias</h1>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
        <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>Novos Leads (/testar + /ativar)</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${cleanLeads.length}</td></tr>
        <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>Checkouts Iniciados</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${checkoutsStarted}</td></tr>
        <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>Vendas Aprovadas</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${approvedSales.length} (${formatBRL(totalRevenue)})</td></tr>
        <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>Sugestões no Mural</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${features.length}</td></tr>
      </table>
      <h2 style="font-size:15px;margin:16px 0 8px;">Indicações (ref_code)</h2>
      <ul style="margin:0 0 16px;padding-left:20px;font-size:13px;line-height:1.6;">${referralsHtml}</ul>
      <h2 style="font-size:15px;margin:16px 0 8px;">Sugestões da Semana (Mural de Lapidação)</h2>
      <ul style="margin:0 0 20px;padding-left:20px;font-size:13px;line-height:1.6;">${featuresHtml}</ul>
      <p style="font-size:12px;color:#64748b;">Gerado automaticamente toda segunda-feira às 07:00 BRT.</p>
    </div>
  `;

  const emailResult = await sendResendEmail({
    to: DIGEST_RECIPIENT,
    subject,
    html,
    text: `Boletim Semanal CT4: ${cleanLeads.length} leads, ${checkoutsStarted} checkouts, ${approvedSales.length} vendas (${formatBRL(totalRevenue)}), ${features.length} sugestões.`
  });

  res.status(200).json({
    ok: true,
    since: sinceIso,
    summary: {
      leads: cleanLeads.length,
      checkouts_started: checkoutsStarted,
      approved_sales: approvedSales.length,
      revenue_brl: totalRevenue,
      referrals: topReferrals.length,
      feature_requests: features.length
    },
    email: emailResult
  });
};
