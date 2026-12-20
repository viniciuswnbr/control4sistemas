'use strict';

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const RESEND_FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || 'Control 4 Sistemas <contato@mail.control4sistemas.com.br>';
const SITE_URL = process.env.SITE_URL || 'https://control4sistemas.com.br';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendResendEmail({ to, cc, replyTo, subject, html, text }) {
  const recipient = String(to || '').trim().toLowerCase();
  if (!recipient || !recipient.includes('@')) {
    return { sent: false, skipped: true, reason: 'invalid_recipient' };
  }

  if (!RESEND_API_KEY) {
    console.log(`[email] RESEND_API_KEY não configurada; envio ignorado (${subject} -> ${recipient})`);
    return { sent: false, skipped: true, reason: 'missing_resend_api_key' };
  }

  const payload = {
    from: RESEND_FROM_EMAIL,
    to: [recipient],
    subject,
    html,
    text
  };
  if (cc) {
    const ccList = (Array.isArray(cc) ? cc : [cc])
      .map((item) => String(item || '').trim().toLowerCase())
      .filter((item) => item && item.includes('@'));
    if (ccList.length > 0) payload.cc = ccList;
  }
  if (replyTo && String(replyTo).includes('@')) {
    payload.reply_to = String(replyTo).trim().toLowerCase();
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const bodyText = await res.text();
    let json = null;
    try {
      json = bodyText ? JSON.parse(bodyText) : null;
    } catch (_err) {
      json = bodyText;
    }

    if (!res.ok) {
      console.error(`[email] Resend erro HTTP ${res.status}:`, json);
      return { sent: false, skipped: false, error: `HTTP ${res.status}` };
    }

    return { sent: true, id: json && json.id ? json.id : null };
  } catch (err) {
    console.error('[email] Falha ao enviar via Resend:', err && err.message ? err.message : err);
    return { sent: false, skipped: false, error: err && err.message ? err.message : 'fetch_error' };
  }
}

function buildAbandonedCartEmail({ slug, email, brandName, niche, whatsapp, productCode }) {
  const safeSlug = encodeURIComponent(slug || '');
  const safeEmail = encodeURIComponent(email || '');
  const resumeParams = new URLSearchParams();
  if (slug) resumeParams.set('slug', slug);
  if (email) resumeParams.set('email', email);
  if (brandName) resumeParams.set('nome', brandName);
  if (niche) resumeParams.set('nicho', niche);
  if (whatsapp) resumeParams.set('whats', whatsapp);
  if (productCode) resumeParams.set('produto', productCode);
  const resumeUrl = `https://www.control4sistemas.com.br/ativar?${resumeParams.toString()}`;
  const { buildCheckoutUrl } = require('./_products');
  const checkoutUrl = buildCheckoutUrl(productCode || 'vitrine-express', {
    sck: slug || undefined,
    s1: slug || undefined,
    email: email || undefined
  });

  const storeLabel = brandName ? ` para <strong>${escapeHtml(brandName)}</strong>` : '';
  const subject = 'Sua Vitrine Express está quase pronta — retome sua ativação';
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0284c7;text-transform:uppercase;margin:0 0 12px;">CONTROL 4 SISTEMAS</p>
      <h1 style="font-size:22px;margin:0 0 12px;color:#0f172a;">Falta só um passo para colocar sua loja no ar</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Notamos que o pagamento da sua Vitrine Express${storeLabel} não foi concluído ou o Pix/boleto expirou.
        Seus dados de reserva continuam salvos para você retomar em segundos, sem comissão por venda.
      </p>
      <div style="margin:24px 0;">
        <a href="${resumeUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:10px;font-size:15px;">
          Retomar Ativação da Minha Loja
        </a>
      </div>
      <p style="font-size:13px;line-height:1.5;color:#475569;">
        Prefere ir direto para o pagamento? <a href="${checkoutUrl}" style="color:#0284c7;font-weight:600;">Clique aqui para abrir o checkout Hotmart</a>.
      </p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
      <p style="font-size:12px;color:#64748b;">
        Dúvidas? Responda este e-mail ou chame no WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
      </p>
    </div>
  `;
  const text = `Sua Vitrine Express está quase pronta. Retome sua ativação em: ${resumeUrl} (ou acesse o checkout direto: ${checkoutUrl}).`;

  return { subject, html, text };
}

function buildOnboardingDay1Email({ slug, email, brandName, pin }) {
  const safeSlug = encodeURIComponent(slug || '');
  const safeEmail = encodeURIComponent(email || '');
  const storeUrl = `${SITE_URL}/loja/${slug}`;
  const adminUrl = pin
    ? `${SITE_URL}/loja/${safeSlug}?slug=${safeSlug}&pin=${encodeURIComponent(pin)}`
    : `${SITE_URL}/loja/${safeSlug}?admin=1`;
  const magicUrl = `${SITE_URL}/loja-ativa?slug=${safeSlug}&email=${safeEmail}`;

  const subject = `✅ Sua loja ${brandName || slug} está no ar! Links + Painel Admin`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#10b981;text-transform:uppercase;margin:0 0 12px;">VITRINE EXPRESS ATIVADA</p>
      <h1 style="font-size:22px;margin:0 0 12px;color:#0f172a;">Parabéns! ${escapeHtml(brandName || slug)} já está online</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Sua vitrine foi provisionada automaticamente. Guarde este e-mail com os seus acessos oficiais:
      </p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:20px 0;font-size:14px;line-height:1.7;">
        <div><strong>Link Oficial da Loja:</strong> <a href="${storeUrl}" style="color:#0284c7;">${storeUrl}</a></div>
        <div><strong>Link do Painel Admin:</strong> <a href="${adminUrl}" style="color:#0284c7;">${adminUrl}</a></div>
        <div><strong>PIN de Acesso (4 dígitos):</strong> O PIN numérico de 4 dígitos que você definiu na ativação.</div>
        <div><strong>Link Mágico de Boas-Vindas:</strong> <a href="${magicUrl}" style="color:#0284c7;">Abrir página de entrega</a></div>
      </div>
      <h2 style="font-size:16px;margin:20px 0 10px;color:#0f172a;">Checklist rápido em 3 passos:</h2>
      <ol style="font-size:14px;line-height:1.7;color:#334155;padding-left:20px;margin:0 0 20px;">
        <li>Acesse o <strong>Painel Admin</strong> com seu PIN e cadastre sua chave Pix + logo.</li>
        <li>Edite os 3 produtos iniciais ou adicione novos itens pelo celular (conversão automática para WebP).</li>
        <li>Coloque o link oficial na <strong>Bio do Instagram</strong> e no <strong>Status do WhatsApp</strong>.</li>
      </ol>
      <p style="font-size:12px;color:#64748b;">
        Suporte VIP no WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
      </p>
    </div>
  `;
  const text = `Sua loja ${brandName || slug} está no ar! Loja: ${storeUrl} | Admin: ${adminUrl} (entre com seu PIN de 4 dígitos) | Link Mágico: ${magicUrl}.`;

  return { subject, html, text };
}

function buildOnboardingDay2Email({ slug, brandName }) {
  const storeUrl = `${SITE_URL}/loja/${slug}`;
  const adminUrl = `${SITE_URL}/loja/${slug}?admin=1`;

  const subject = `📲 2 dicas rápidas para ${brandName || 'sua loja'} receber pedidos hoje`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0284c7;text-transform:uppercase;margin:0 0 12px;">DICA DE DIVULGAÇÃO • DIA 2</p>
      <h1 style="font-size:21px;margin:0 0 12px;color:#0f172a;">Como fazer seus primeiros pedidos chegarem no WhatsApp</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Sua loja <strong>${escapeHtml(brandName || slug)}</strong> já está pronta em <a href="${storeUrl}" style="color:#0284c7;">${storeUrl}</a>.
        Aplique estas duas ações hoje em menos de 3 minutos:
      </p>
      <ul style="font-size:14px;line-height:1.7;color:#334155;padding-left:20px;">
        <li><strong>Status do WhatsApp + Bio do Instagram:</strong> Cole o link da sua loja na Bio e poste uma foto de destaque no Status com a frase <em>"Peça direto no nosso catálogo sem esperar resposta"</em>.</li>
        <li><strong>Gerador de Story 1080x1920 no Painel:</strong> Dentro do seu <a href="${adminUrl}" style="color:#0284c7;">Painel Admin</a>, use o Gerador de Story pronto com o QR Code da sua vitrine para postar nos Stories do Instagram.</li>
      </ul>
      <div style="margin:24px 0;">
        <a href="${adminUrl}" style="display:inline-block;background:#0284c7;color:#ffffff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;">
          Abrir Meu Painel Admin
        </a>
      </div>
    </div>
  `;
  const text = `Dicas Dia 2 para ${brandName || slug}: coloque ${storeUrl} na Bio do Instagram e Status do WhatsApp, e gere seu Story com QR Code no Painel Admin: ${adminUrl}.`;

  return { subject, html, text };
}

function buildOnboardingDay7Email({ slug, brandName }) {
  const storeUrl = `${SITE_URL}/loja/${slug}`;
  const partnerUrl = `${SITE_URL}/kit-parceiro`;

  const subject = `🚀 1 semana com ${brandName || 'sua Vitrine Express'}: tudo certo + convite especial`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#10b981;text-transform:uppercase;margin:0 0 12px;">CHECK-IN DE 7 DIAS</p>
      <h1 style="font-size:21px;margin:0 0 12px;color:#0f172a;">Como estão os pedidos em ${escapeHtml(brandName || slug)}?</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Sua vitrine completou 7 dias no ar (${escapeHtml(storeUrl)}). Se precisar de qualquer ajuste no catálogo ou ajuda para conectar seu domínio próprio, é só chamar nosso suporte VIP no WhatsApp.
      </p>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px;margin:20px 0;">
        <h2 style="font-size:16px;margin:0 0 8px;color:#14532d;">Indique outro comerciante e ganhe comissão</h2>
        <p style="font-size:14px;line-height:1.6;color:#166534;margin:0 0 12px;">
          Conhece outro lojista, pizzaria ou prestador de serviço que ainda paga taxa alta em apps? Indique pelo nosso Kit Parceiro e ganhe de 20% a 30% de comissão sobre o setup.
        </p>
        <a href="${partnerUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:13px;">
          Conhecer o Kit Parceiro
        </a>
      </div>
    </div>
  `;
  const text = `Check-in de 7 dias da loja ${brandName || slug} (${storeUrl}). Indique outro comerciante pelo Kit Parceiro e ganhe comissão: ${partnerUrl}.`;

  return { subject, html, text };
}

function buildOnboardingNoEdit72hEmail({ slug, email, brandName, productCode }) {
  const safeSlug = encodeURIComponent(slug || '');
  const safeEmail = encodeURIComponent(email || '');
  const isVitrine = !productCode || productCode === 'vitrine-express';
  const magicUrl = isVitrine
    ? `${SITE_URL}/loja-ativa?slug=${safeSlug}&email=${safeEmail}`
    : `${SITE_URL}/app/${encodeURIComponent(productCode)}?slug=${safeSlug}`;

  const subject = `⚡ Falta só 1 clique para ${brandName || 'seu sistema'} começar a vender hoje`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#f59e0b;text-transform:uppercase;margin:0 0 12px;">LEMBRETE RÁPIDO • 72H</p>
      <h1 style="font-size:21px;margin:0 0 12px;color:#0f172a;">Sua loja ${escapeHtml(brandName || slug)} ainda está com os itens modelo</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Percebemos que você ativou seu sistema há 3 dias, mas ainda não personalizou os primeiros itens.
        Leva menos de 2 minutos: você pode editar o primeiro produto ou importar seu cardápio por foto/texto direto no painel.
      </p>
      <div style="margin:24px 0;">
        <a href="${magicUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:10px;font-size:15px;">
          🚀 Abrir Meu Sistema Agora (Link Mágico)
        </a>
      </div>
      <p style="font-size:13px;color:#64748b;">
        Precisa de ajuda? Responda este e-mail ou chame no WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
      </p>
    </div>
  `;
  const text = `Sua loja ${brandName || slug} ainda está com os itens modelo. Acesse direto pelo Link Mágico: ${magicUrl}`;

  return { subject, html, text };
}

function buildCentralLicenseEmail({ productCode, buyerName, licenseKey, plan, maxSessions }) {
  const names = {
    'central-whatsapp': 'Central Multi-WhatsApp',
    'central-social': 'Central Social (Instagram & Facebook)',
    'central-emails': 'Central de E-mails'
  };
  const label = names[productCode] || 'Central Control 4';
  const pageUrl = `${SITE_URL}/${encodeURIComponent(productCode || 'central-whatsapp')}`;
  const safeName = escapeHtml(buyerName || 'Cliente');
  const safeKey = escapeHtml(licenseKey || '');
  const planLabel = plan === 'anual' ? 'Anual (12 meses)' : plan === 'mensal' ? 'Mensal' : 'Setup / Vitalício';

  const subject = `🔑 Sua chave de acesso do ${label} chegou!`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#10b981;text-transform:uppercase;margin:0 0 12px;">CONTROL 4 SISTEMAS</p>
      <h1 style="font-size:22px;margin:0 0 12px;color:#0f172a;">Olá, ${safeName}! Seu acesso ao ${escapeHtml(label)} está liberado</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Pagamento confirmado! Abaixo está sua chave oficial de ativação (guarde este e-mail — você usará a mesma chave em futuras atualizações):
      </p>
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:18px;margin:20px 0;">
        <div style="font-size:12px;color:#64748b;text-transform:uppercase;font-weight:700;">Chave de Licença (${escapeHtml(planLabel)} • até ${Number(maxSessions) || 15} sessões)</div>
        <div style="font-family:monospace;font-size:20px;font-weight:800;color:#0f172a;margin-top:6px;letter-spacing:0.06em;">${safeKey}</div>
      </div>
      <div style="margin:20px 0;">
        <a href="${pageUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:10px;font-size:14px;">
          Baixar Instalador &amp; Ver Instruções
        </a>
      </div>
      <p style="font-size:13px;line-height:1.6;color:#475569;">
        O PDF de boas-vindas também fica disponível na sua área de compras da Hotmart. Se precisar resetar sua chave no futuro, use a opção direto na tela de ativação do app.
      </p>
      <p style="font-size:12px;color:#64748b;">
        Dúvidas? Responda este e-mail ou chame no WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
      </p>
    </div>
  `;
  const text = `Olá, ${buyerName || 'Cliente'}! Pagamento confirmado para ${label} (${planLabel}). Sua chave de ativação: ${licenseKey}. Baixe o instalador em: ${pageUrl}. Dúvidas: contato@control4sistemas.com.br ou WhatsApp (12) 98860-0746.`;

  return { subject, html, text };
}

function buildExpressDeliveryEmail({ product, buyerName, transactionId }) {
  const prod = product || { code: 'vitrine-express', name: 'Sistema Control 4 Express' };
  const safeName = escapeHtml(buyerName || 'Cliente');
  const safeProdName = escapeHtml(prod.name || prod.code);
  const accessUrl = `${SITE_URL}/${encodeURIComponent(prod.code)}`;
  const activateUrl = `${SITE_URL}/ativar?produto=${encodeURIComponent(prod.code)}`;

  const subject = `✅ Acesso liberado: ${prod.name || 'Sistema Control 4 Express'}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#10b981;text-transform:uppercase;margin:0 0 12px;">CONTROL 4 EXPRESS</p>
      <h1 style="font-size:22px;margin:0 0 12px;color:#0f172a;">Olá, ${safeName}! Seu acesso a ${safeProdName} está pronto</h1>
      <p style="font-size:15px;line-height:1.6;color:#334155;">
        Recebemos a confirmação do seu pagamento na Hotmart${transactionId ? ` (transação <code>${escapeHtml(transactionId)}</code>)` : ''}.
        Você já pode acessar e usar seu sistema agora mesmo pelos links abaixo:
      </p>
      <div style="margin:22px 0;display:flex;gap:12px;flex-wrap:wrap;">
        <a href="${accessUrl}" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:10px;font-size:14px;">
          🚀 Abrir ${safeProdName}
        </a>
        <a href="${activateUrl}" style="display:inline-block;background:#0284c7;color:#ffffff;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:10px;font-size:14px;">
          ⚙️ Personalizar / Ativar Dados
        </a>
      </div>
      <p style="font-size:13px;line-height:1.6;color:#475569;">
        O PDF de boas-vindas da faixa também está disponível automaticamente no seu e-mail e área de compras da Hotmart.
      </p>
      <p style="font-size:12px;color:#64748b;">
        Precisa de ajuda na configuração? Responda este e-mail ou chame no WhatsApp: <a href="https://wa.me/5512988600746" style="color:#0284c7;">(12) 98860-0746</a>.
      </p>
    </div>
  `;
  const text = `Olá, ${buyerName || 'Cliente'}! Pagamento confirmado para ${prod.name || prod.code}. Acesse agora: ${accessUrl} | Personalizar: ${activateUrl}. Suporte: contato@control4sistemas.com.br / WhatsApp (12) 98860-0746.`;

  return { subject, html, text };
}

module.exports = {
  escapeHtml,
  sendResendEmail,
  buildAbandonedCartEmail,
  buildOnboardingDay1Email,
  buildOnboardingDay2Email,
  buildOnboardingDay7Email,
  buildOnboardingNoEdit72hEmail,
  buildCentralLicenseEmail,
  buildExpressDeliveryEmail
};
