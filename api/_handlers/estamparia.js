'use strict';

const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

const ALLOWED_ORIGINS = new Set([
  'https://viniciuswnbr.github.io',
  'https://control4sistemas.com.br',
  'https://www.control4sistemas.com.br',
]);

// In-memory rate limit per warm serverless instance (complemented by DB check)
const ipHits = new Map();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS_PER_IP = 10;

function applyCors(req, res) {
  const origin = String(req.headers.origin || '');
  if (
    ALLOWED_ORIGINS.has(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://viniciuswnbr.github.io');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function getClientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xff || req.socket?.remoteAddress || 'unknown';
}

function isIpRateLimited(ip) {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    ipHits.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_HITS_PER_IP;
}

async function supabaseFetch(path, options = {}) {
  if (!SUPABASE_SERVICE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY not configured');
  }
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

function sanitizeText(val, maxLen = 200) {
  return String(val || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeDigits(val, maxLen = 20) {
  return String(val || '').replace(/\D/g, '').slice(0, maxLen);
}

async function handleQuote(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Missing JSON body' });
  }

  // Honeypot anti-spam
  if (body.website || body.hp_field) {
    return res.status(200).json({ ok: true, ignored: true });
  }

  const ip = getClientIp(req);
  if (isIpRateLimited(ip)) {
    return res.status(429).json({ error: 'Muitas solicitações. Aguarde alguns minutos.' });
  }

  const tenantSlug = sanitizeText(body.tenant_slug || 'faro', 64).toLowerCase() || 'faro';
  const clienteNome = sanitizeText(body.cliente_nome, 120);
  const clienteWhatsapp = sanitizeDigits(body.cliente_whatsapp, 15);
  const produtoNome = sanitizeText(body.produto_nome, 160);
  const produtoId = sanitizeText(body.produto_id, 80);
  const cor = sanitizeText(body.cor, 60);
  const tamanho = sanitizeText(body.tamanho_ou_grade || 'M', 60);
  const quantidade = Math.min(10000, Math.max(1, parseInt(body.quantidade, 10) || 1));
  const precoUnit = Math.max(0, Number(body.preco_unitario) || 0);
  const arteFrente = sanitizeText(body.arte_frente || '', 120);
  const arteCostas = sanitizeText(body.arte_costas || '', 120);
  const mockupRef = sanitizeText(body.mockup_ref || '', 160);
  const observacoes = sanitizeText(body.observacoes || '', 500);
  const idempotencyKey = sanitizeText(body.idempotency_key || '', 80);

  if (clienteNome.length < 2) {
    return res.status(400).json({ error: 'Informe seu nome (mínimo 2 caracteres).' });
  }
  if (clienteWhatsapp.length < 10 || clienteWhatsapp.length > 15) {
    return res.status(400).json({ error: 'Informe um WhatsApp válido com DDD.' });
  }
  if (!produtoNome) {
    return res.status(400).json({ error: 'Produto não informado.' });
  }
  if (!idempotencyKey || !/^[a-zA-Z0-9_-]{8,80}$/.test(idempotencyKey)) {
    return res.status(400).json({ error: 'idempotency_key inválido.' });
  }

  try {
    const tenants = await supabaseFetch(
      `estamparia_tenants?slug=eq.${encodeURIComponent(tenantSlug)}&select=id,user_id,slug,nome_empresa&limit=1`
    );
    const tenant = Array.isArray(tenants) ? tenants[0] : null;
    if (!tenant || !tenant.user_id) {
      return res.status(404).json({ error: 'Loja não encontrada.' });
    }

    // Idempotency check
    const existing = await supabaseFetch(
      `estamparia_pedidos?tenant_id=eq.${encodeURIComponent(tenant.id)}&os_meta->>idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&select=id,numero_os,os_meta&limit=1`
    );
    if (Array.isArray(existing) && existing.length > 0) {
      const row = existing[0];
      const tok = row.os_meta?.tracking_token || '';
      return res.status(200).json({
        ok: true,
        duplicate: true,
        numero_os: row.numero_os,
        tracking_token: tok,
        tracking_url: tok
          ? `https://control4sistemas.com.br/estamparia?acompanhar=${encodeURIComponent(tok)}`
          : null,
      });
    }

    // DB rate limit by WhatsApp (max 5 quotes in 10 min)
    const tenMinAgo = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const recent = await supabaseFetch(
      `estamparia_pedidos?tenant_id=eq.${encodeURIComponent(tenant.id)}&cliente_whatsapp=eq.${encodeURIComponent(clienteWhatsapp)}&created_at=gte.${encodeURIComponent(tenMinAgo)}&select=id`
    );
    if (Array.isArray(recent) && recent.length >= 5) {
      return res.status(429).json({ error: 'Limite de orçamentos recentes atingido. Tente em alguns minutos.' });
    }

    const trackingToken = crypto.randomBytes(12).toString('hex');
    const today = new Date().toISOString().slice(0, 10);
    const subtotal = Math.round(precoUnit * quantidade * 100) / 100;

    const localEstampa =
      arteFrente && arteCostas && arteCostas !== 'Sem estampa'
        ? 'Frente e Costa'
        : arteCostas && arteCostas !== 'Sem estampa'
          ? 'Costa'
          : 'Frente';

    const obsParts = [`Pedido via Vitrine 3D (${produtoNome})`];
    if (cor) obsParts.push(`Cor: ${cor}`);
    if (tamanho) obsParts.push(`Tam/Grade: ${tamanho}`);
    if (arteFrente) obsParts.push(`Frente: ${arteFrente}`);
    if (arteCostas) obsParts.push(`Costas: ${arteCostas}`);
    if (observacoes) obsParts.push(`Obs cliente: ${observacoes}`);

    const osMeta = {
      origem: 'vitrine',
      idempotency_key: idempotencyKey,
      tracking_token: trackingToken,
      data_pedido: today,
      tecido: 'PV',
      gola: 'Careca',
      cores_peca: { corpo: cor || 'Padrão', manga: cor || 'Padrão', gola: cor || 'Padrão' },
      tipo_estampa: 'DTF',
      local_estampa: localEstampa,
      cores_estampa: [],
      obs_costura: obsParts.join(' | '),
      itens: [
        {
          id: `vitrine-${Date.now()}`,
          modelo: produtoNome,
          especificacao: [cor, tamanho].filter(Boolean).join(' • '),
          quantidade,
          produto_grade: `${produtoNome}${cor ? ` (${cor})` : ''}${tamanho ? ` - ${tamanho}` : ''}`,
          valor_unitario: precoUnit,
          subtotal,
        },
      ],
      forma_pagamento: 'Pix',
      checklist_producao: {
        tecido: false,
        arte: false,
        costureira: false,
        estampa: false,
        embalada: false,
      },
      vitrine_arte_ref: mockupRef || [arteFrente, arteCostas].filter(Boolean).join(' / '),
      vitrine_produto_id: produtoId,
      observacoes_cliente: observacoes,
    };

    const insertPayload = {
      tenant_id: tenant.id,
      user_id: tenant.user_id,
      cliente_nome: clienteNome,
      cliente_whatsapp: clienteWhatsapp,
      status: 'orcamento',
      data_entrega: null,
      grade: { P: 0, M: 0, G: 0, GG: 0, G1: 0 },
      brindes: [],
      custo_malha_kg: 0,
      rendimento_kg: 0,
      custo_producao_total: 0,
      valor_venda_total: subtotal,
      valor_pago: 0,
      os_meta: osMeta,
    };

    const inserted = await supabaseFetch('estamparia_pedidos', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(insertPayload),
    });

    const created = Array.isArray(inserted) ? inserted[0] : inserted;
    return res.status(201).json({
      ok: true,
      numero_os: created?.numero_os || null,
      tracking_token: trackingToken,
      tracking_url: `https://control4sistemas.com.br/estamparia?acompanhar=${encodeURIComponent(trackingToken)}`,
    });
  } catch (err) {
    console.error('[estamparia/quote] error:', err?.message || err);
    return res.status(500).json({ error: 'Erro ao registrar orçamento.' });
  }
}

async function handleTrack(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = sanitizeText(req.query?.token || '', 64);
  if (!/^[a-f0-9]{16,64}$/i.test(token)) {
    return res.status(400).json({ error: 'Token de acompanhamento inválido.' });
  }

  try {
    const rows = await supabaseFetch(
      `estamparia_pedidos?os_meta->>tracking_token=eq.${encodeURIComponent(token)}&select=numero_os,tenant_id,cliente_nome,status,data_entrega,valor_venda_total,valor_pago,created_at,os_meta&limit=1`
    );
    const pedido = Array.isArray(rows) ? rows[0] : null;
    if (!pedido) {
      return res.status(404).json({ error: 'Ordem de Serviço não encontrada.' });
    }

    const tenants = await supabaseFetch(
      `estamparia_tenants?id=eq.${encodeURIComponent(pedido.tenant_id)}&select=nome_empresa,whatsapp&limit=1`
    );
    const tenant = Array.isArray(tenants) ? tenants[0] : null;
    const meta = pedido.os_meta || {};

    // Strictly sanitize items so NO cost or internal profit fields ever leave the server
    const itensPublicos = Array.isArray(meta.itens)
      ? meta.itens.map((it) => ({
          produto_grade: it.produto_grade || it.modelo || 'Item personalizado',
          quantidade: Number(it.quantidade) || 1,
          valor_unitario: Number(it.valor_unitario) || 0,
          subtotal: Number(it.subtotal) || 0,
        }))
      : [];

    return res.status(200).json({
      ok: true,
      os: {
        numero_os: pedido.numero_os,
        status: pedido.status,
        data_pedido: meta.data_pedido || String(pedido.created_at || '').slice(0, 10),
        data_entrega: pedido.data_entrega || null,
        cliente_nome: pedido.cliente_nome,
        loja_nome: tenant?.nome_empresa || 'Estamparia',
        loja_whatsapp: tenant?.whatsapp || null,
        tipo_estampa: meta.tipo_estampa || null,
        local_estampa: meta.local_estampa || null,
        itens: itensPublicos,
        checklist_producao: meta.checklist_producao || null,
        valor_venda_total: Number(pedido.valor_venda_total) || 0,
        valor_pago: Number(pedido.valor_pago) || 0,
        origem: meta.origem || 'crm',
      },
    });
  } catch (err) {
    console.error('[estamparia/track] error:', err?.message || err);
    return res.status(500).json({ error: 'Erro ao consultar acompanhamento.' });
  }
}

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const action = String(req.query?.action || '').trim().toLowerCase();
  if (action === 'quote') {
    return handleQuote(req, res);
  }
  if (action === 'track') {
    return handleTrack(req, res);
  }
  return res.status(400).json({ error: 'Ação inválida.' });
};
