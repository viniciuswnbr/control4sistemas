'use strict';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5aW5pbXlyeWNxYWFmdXBrYWFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTEzNjAsImV4cCI6MjExMDk2NzM2MH0.s8hXWZ7FEg8CF0gccz9_txft-2nui1bEX_NPosdHaZ4';

const FALLBACK_IDEAS = [
  {
    id: 'idea-cupons',
    title: 'Cupons de desconto por porcentagem ou valor fixo',
    category: 'vendas',
    votes: 14,
    status: 'planned'
  },
  {
    id: 'idea-variacoes',
    title: 'Grade de variações (Tamanho P/M/G e Cores) no produto',
    category: 'catalogo',
    votes: 11,
    status: 'open'
  },
  {
    id: 'idea-relatorio-mensal',
    title: 'Resumo mensal de vendas e produtos mais pedidos',
    category: 'gestao',
    votes: 8,
    status: 'open'
  }
];

function classifyFeatureRequest(title, description, rawCategory) {
  const explicit = String(rawCategory || '').trim().toLowerCase();
  if (explicit === 'bug' || explicit === 'melhoria' || explicit === 'novo_nicho') {
    return explicit;
  }
  const text = `${title || ''} ${description || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (/\b(erro|bug|quebr|nao funciona|trav|falha|404|500|branco|sumiu|carrega|lento|corromp)\b/.test(text)) {
    return 'bug';
  }
  if (/\b(nicho|segmento|ramo|template|modelo|barbearia|pizzaria|petshop|clinica|imobili|restaurante|oficina|otica|estetica|manicure|eletricista|corretor)\b/.test(text)) {
    return 'novo_nicho';
  }
  return 'melhoria';
}

function getHeaders(useServiceKey) {
  const key = (useServiceKey && SUPABASE_SERVICE_KEY) || SUPABASE_ANON_KEY;
  return {
    'Content-Type': 'application/json',
    apikey: key,
    Authorization: `Bearer ${key}`
  };
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'GET') {
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/ct4_feature_requests?select=id,store_slug,title,description,category,votes,status,created_at&order=votes.desc,created_at.desc&limit=12`,
        { method: 'GET', headers: getHeaders(true) }
      );
      if (response.ok) {
        const rows = await response.json();
        res.status(200).json({ ok: true, items: Array.isArray(rows) && rows.length > 0 ? rows : FALLBACK_IDEAS });
        return;
      }
    } catch (_err) {
      // Fall through to safe fallback
    }
    res.status(200).json({ ok: true, fallback: true, items: FALLBACK_IDEAS });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  let body = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch (_err) {
    res.status(400).json({ error: 'Invalid JSON payload' });
    return;
  }

  const action = String(body.action || 'create').trim().toLowerCase();

  if (action === 'vote') {
    const id = String(body.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Missing feature request id' });
      return;
    }

    try {
      const fetchRes = await fetch(
        `${SUPABASE_URL}/rest/v1/ct4_feature_requests?id=eq.${encodeURIComponent(id)}&select=id,votes`,
        { method: 'GET', headers: getHeaders(true) }
      );
      if (fetchRes.ok) {
        const rows = await fetchRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const nextVotes = Number(rows[0].votes || 0) + 1;
          const patchRes = await fetch(
            `${SUPABASE_URL}/rest/v1/ct4_feature_requests?id=eq.${encodeURIComponent(id)}`,
            {
              method: 'PATCH',
              headers: { ...getHeaders(true), Prefer: 'return=representation' },
              body: JSON.stringify({ votes: nextVotes })
            }
          );
          if (patchRes.ok) {
            const updated = await patchRes.json();
            res.status(200).json({ ok: true, item: Array.isArray(updated) ? updated[0] : { id, votes: nextVotes } });
            return;
          }
        }
      }
    } catch (_err) {
      // Safe fallback below
    }

    res.status(200).json({ ok: true, fallback: true, id, voted: true });
    return;
  }

  const storeSlug = String(body.store_slug || body.slug || 'loja-desconhecida').trim().slice(0, 64);
  const title = String(body.title || '').trim().slice(0, 140);
  const description = String(body.description || '').trim().slice(0, 800);
  const category = classifyFeatureRequest(title, description, body.category);

  if (title.length < 3) {
    res.status(400).json({ error: 'Descreva sua sugestão com pelo menos 3 caracteres.' });
    return;
  }

  try {
    const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/ct4_feature_requests`, {
      method: 'POST',
      headers: { ...getHeaders(true), Prefer: 'return=representation' },
      body: JSON.stringify({
        store_slug: storeSlug,
        title,
        description,
        category,
        votes: 1,
        status: 'open'
      })
    });

    if (insertRes.ok) {
      const created = await insertRes.json();
      res.status(201).json({ ok: true, item: Array.isArray(created) ? created[0] : created });
      return;
    }
  } catch (_err) {
    // Safe fallback below so client never gets blocked
  }

  res.status(201).json({
    ok: true,
    fallback: true,
    item: {
      id: 'local-' + Date.now(),
      store_slug: storeSlug,
      title,
      description,
      category,
      votes: 1,
      status: 'open'
    }
  });
};
