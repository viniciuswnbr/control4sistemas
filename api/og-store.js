'use strict';

/**
 * OpenGraph Dinâmico & URLs Canônicas para crawlers sociais (WhatsApp, Facebook, Telegram, etc.)
 * em rotas /loja/:slug e /pagar (ou /pagar/:cliente).
 */

const SUPABASE_URL = 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5aW5pbXlyeWNxYWFmdXBrYWFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTEzNjAsImV4cCI6MjExMDk2NzM2MH0.s8hXWZ7FEg8CF0gccz9_txft-2nui1bEX_NPosdHaZ4';

const FALLBACK_STORES = {
  'atelie-fio-e-alma': {
    brand_name: 'Ateliê Fio & Alma',
    tagline: 'Peças em crochê feitas à mão sob encomenda — Peça direto no WhatsApp sem taxas.',
    image: 'https://control4sistemas.com.br/assets/og-vitrine.png'
  },
  'demo-pizzaria': {
    brand_name: 'Forno & Brasa Pizzaria',
    tagline: 'Massa artesanal de fermentação natural assada em forno a lenha. Peça no WhatsApp!',
    image: 'https://control4sistemas.com.br/assets/og-vitrine.png'
  },
  'demo-moda': {
    brand_name: 'Studio Bella Moda & Acessórios',
    tagline: 'Curadoria feminina, alfaiataria leve e acessórios exclusivos. Catálogo WhatsApp.',
    image: 'https://control4sistemas.com.br/assets/og-vitrine.png'
  },
  'demo-estetica': {
    brand_name: 'Espaço Lumina Estética & Serviços',
    tagline: 'Protocolos faciais, spa corporal e pacotes de bem-estar com agendamento direto.',
    image: 'https://control4sistemas.com.br/assets/og-vitrine.png'
  },
  'demo-artesanato': {
    brand_name: 'Vitrine Artesanato & Geral',
    tagline: 'Catálogo digital artesanal — Peça direto no WhatsApp sem taxas.',
    image: 'https://control4sistemas.com.br/assets/og-vitrine.png'
  }
};

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchStoreMeta(slug) {
  const cleanSlug = String(slug || 'atelie-fio-e-alma').trim().toLowerCase();
  const fallback = FALLBACK_STORES[cleanSlug] || {
    brand_name: cleanSlug
      .split('-')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' '),
    tagline: 'Catálogo digital Vitrine Express — Peça direto pelo WhatsApp sem taxas.',
    image: 'https://control4sistemas.com.br/assets/og-vitrine.png'
  };

  try {
    const tenantRes = await fetch(
      `${SUPABASE_URL}/rest/v1/store_tenants?select=slug,brand_name,tagline&slug=eq.${encodeURIComponent(cleanSlug)}&active=eq.true&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );
    if (tenantRes.ok) {
      const rows = await tenantRes.json();
      if (Array.isArray(rows) && rows[0]) {
        fallback.brand_name = rows[0].brand_name || fallback.brand_name;
        fallback.tagline = rows[0].tagline || fallback.tagline;
      }
    }

    const prodRes = await fetch(
      `${SUPABASE_URL}/rest/v1/store_products?select=image_url&tenant_slug=eq.${encodeURIComponent(cleanSlug)}&active=eq.true&order=sort_order.asc&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );
    if (prodRes.ok) {
      const prods = await prodRes.json();
      if (Array.isArray(prods) && prods[0] && prods[0].image_url && /^https?:\/\//i.test(prods[0].image_url)) {
        fallback.image = prods[0].image_url;
      }
    }
  } catch (_err) {
    // Usa fallback estruturado em caso de timeout
  }

  return fallback;
}

module.exports = async function handler(req, res) {
  const query = req.query || {};
  const type = String(query.type || 'loja').toLowerCase();

  let title = 'Control 4 Sistemas | Vitrine Express';
  let description = 'Catálogo digital rápido com pedidos no WhatsApp e taxa zero.';
  let canonicalUrl = 'https://control4sistemas.com.br/';
  let ogImage = 'https://control4sistemas.com.br/assets/og-vitrine.png';

  if (type === 'pagar') {
    const cliente = String(query.cliente || query.nome || '').trim();
    const valorRaw = String(query.v || query.valor || '').trim();
    const desc = String(query.desc || '').trim();
    const valorNum = Number(valorRaw.replace(',', '.'));
    const valorFormatted =
      !Number.isNaN(valorNum) && valorNum > 0
        ? valorNum.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
        : '';

    const displayNome = cliente
      ? cliente.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Link de Cobrança Pix';

    title = valorFormatted
      ? `Pagar ${valorFormatted} para ${displayNome} via Pix`
      : `${displayNome} | Cobrança Pix com Valor Fixo`;
    description = desc
      ? `Pagamento Pix para ${displayNome} (${desc})${valorFormatted ? ' no valor de ' + valorFormatted : ''}. Copie o código Pix ou escaneie o QR Code.`
      : `Pagamento Pix rápido e seguro${valorFormatted ? ' de ' + valorFormatted : ''} via Control 4 Sistemas.`;
    canonicalUrl = cliente
      ? `https://control4sistemas.com.br/pagar/${encodeURIComponent(cliente)}`
      : 'https://control4sistemas.com.br/pagar';
  } else {
    const slug = String(query.slug || 'atelie-fio-e-alma').trim().toLowerCase();
    const meta = await fetchStoreMeta(slug);
    title = `${meta.brand_name} | Catálogo Digital`;
    description = meta.tagline;
    ogImage = meta.image;
    canonicalUrl = `https://control4sistemas.com.br/loja/${encodeURIComponent(slug)}`;
  }

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(canonicalUrl)}" />
</head>
<body>
  <p>Redirecionando para <a href="${escapeHtml(canonicalUrl)}">${escapeHtml(title)}</a>...</p>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.status(200).send(html);
};
