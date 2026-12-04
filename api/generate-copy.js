'use strict';

/**
 * Endpoint leve estilo "Shopify Magic" para gerar título persuasivo,
 * descrição com benefícios/materiais e tags de busca para produtos da Vitrine Express.
 * Usa GEMINI_API_KEY quando configurada no ambiente Vercel, com fallback local estruturado.
 */

function buildSmartFallbackCopy(name, category, storeName) {
  const cleanName = String(name || '').trim() || 'Produto Artesanal';
  const cleanCategory = String(category || '').trim() || 'Catálogo';
  const cleanStore = String(storeName || '').trim() || 'nossa loja';
  const lower = (cleanName + ' ' + cleanCategory).toLowerCase();

  let title = cleanName;
  let description = '';
  let tags = [];

  if (/bolo|doce|torta|brownie|brigadeiro|pizza|lanche|hamburguer|combo|refeicao|marmita/.test(lower)) {
    title = cleanName.includes('Artesanal') ? cleanName : `${cleanName} — Feito na Hora`;
    description = `Preparado com ingredientes selecionados e frescor garantido pela ${cleanStore}. Sabor marcante, porção generosa e embalagem segura para chegar perfeito até você. Peça direto pelo WhatsApp sem taxas.`;
    tags = [cleanCategory.toLowerCase(), 'artesanal', 'feito-na-hora', 'delivery', 'sem-taxa'];
  } else if (/bolsa|croche|tapete|sousplat|cesto|amigurumi|vestido|conjunto|moda|camisa|blusa|brinco/.test(lower)) {
    title = `${cleanName} — Acabamento Premium`;
    description = `Peça exclusiva desenvolvida com materiais de alta durabilidade, toque confortável e acabamento cuidadoso nos detalhes. Ideal para uso diário ou para presentear com personalidade. Encomende direto pelo WhatsApp.`;
    tags = [cleanCategory.toLowerCase(), 'acabamento-premium', 'exclusivo', 'presente', 'sob-medida'];
  } else if (/limpeza|massagem|estetica|design|sobrancelha|manicure|cabelo|sessao|pacote|consulta/.test(lower)) {
    title = `${cleanName} — Protocolo Personalizado`;
    description = `Atendimento individualizado com foco em resultado visível, conforto e bem-estar desde a primeira sessão. Técnicas atualizadas e materiais esterilizados no ${cleanStore}. Agende seu horário pelo WhatsApp.`;
    tags = [cleanCategory.toLowerCase(), 'agendamento', 'bem-estar', 'atendimento-vip', 'protocolo'];
  } else {
    title = `${cleanName} — Seleção Especial`;
    description = `${cleanName} da linha ${cleanCategory}, produzido com padrão de qualidade ${cleanStore} para oferecer excelente custo-benefício e durabilidade. Confira disponibilidade e garanta o seu direto pelo WhatsApp.`;
    tags = [cleanCategory.toLowerCase(), 'qualidade', 'custo-beneficio', 'pedido-whatsapp'];
  }

  return {
    title,
    description,
    tags: Array.from(new Set(tags.filter(Boolean))).slice(0, 5),
    provider: 'smart-fallback'
  };
}

function parseImageDataUrl(dataUrl) {
  const raw = String(dataUrl || '').trim();
  const match = raw.match(/^data:(image\/(?:webp|jpeg|jpg|png));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return null;
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const data = match[2].replace(/\s+/g, '');
  if (!data || data.length > 6 * 1024 * 1024) return null;
  return { mimeType, data };
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (_err) {
      body = {};
    }
  }
  body = body || {};

  const name = String(body.name || '').trim();
  const category = String(body.category || '').trim();
  const storeName = String(body.storeName || '').trim();
  const existingCategories = Array.isArray(body.existingCategories)
    ? body.existingCategories.map((c) => String(c || '').trim()).filter(Boolean).slice(0, 15)
    : [];
  const parsedImage = parseImageDataUrl(body.imageDataUrl);

  if (!name && !parsedImage) {
    res.status(400).json({ error: 'Envie uma foto ou informe o nome do produto.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    if (name) {
      res.status(200).json(buildSmartFallbackCopy(name, category, storeName));
    } else {
      res.status(200).json({
        empty: true,
        provider: 'no-api-key',
        message: 'Preenchimento por foto indisponível sem chave de IA configurada.'
      });
    }
    return;
  }

  const endpoint =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' +
    encodeURIComponent(apiKey);

  if (parsedImage) {
    const categoriesHint = existingCategories.length
      ? `Categorias já usadas na loja: ${existingCategories.join(', ')}. Prefira uma dessas se fizer sentido, ou crie uma categoria curta de 1 a 2 palavras.`
      : 'Sugira uma categoria curta de 1 a 2 palavras em português (ex.: Bolsas, Decoração, Mesa Posta, Cozinha, Banheiro, Vestuário, Infantil).';

    const visionPrompt = [
      'Você é um especialista em catalogação de produtos e copywriting para e-commerce artesanal no Brasil.',
      `Loja: "${storeName || 'Loja Local'}"`,
      name ? `Nome já informado (opcional, melhore apenas se genérico): "${name}"` : 'Analise a foto do produto e identifique exatamente o que é a peça.',
      category ? `Categoria já informada: "${category}"` : categoriesHint,
      'Responda APENAS um JSON válido com as chaves:',
      '- "name": nome claro, específico e comercial do produto visto na foto em português (ex.: "Capa de Botijão de Gás Crochê Amarelo", máx. 55 caracteres).',
      '- "category": categoria do produto em português (1 a 2 palavras, primeira letra maiúscula).',
      '- "description": descrição atraente (2 a 3 frases, máx. 260 caracteres) descrevendo apenas o que é visível na foto (tipo de peça, cores, estilo/ponto/acabamento aparente, uso ideal) + chamada leve para encomendar pelo WhatsApp.',
      '- "tags": array com 4 a 5 tags curtas de busca em minúsculas (sem #).',
      '- "suggestedPrice": número decimal com estimativa realista de preço de venda no Brasil em reais (ex.: 79.9) apenas se for possível estimar pelo tipo de peça, ou null se incerto.'
    ].join('\n');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { inlineData: { mimeType: parsedImage.mimeType, data: parsedImage.data } },
                { text: visionPrompt }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        throw new Error('Gemini Vision HTTP ' + response.status);
      }

      const data = await response.json();
      const rawText =
        data &&
        data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts &&
        data.candidates[0].content.parts[0] &&
        data.candidates[0].content.parts[0].text;

      if (!rawText) {
        throw new Error('Empty Gemini Vision response');
      }

      const parsed = JSON.parse(rawText);
      const resolvedName = String(parsed.name || parsed.title || name || '').trim();
      const resolvedCategory = String(parsed.category || category || '').trim();
      const resolvedPrice =
        typeof parsed.suggestedPrice === 'number' && isFinite(parsed.suggestedPrice) && parsed.suggestedPrice > 0
          ? Math.round(parsed.suggestedPrice * 100) / 100
          : null;

      res.status(200).json({
        name: resolvedName,
        title: resolvedName,
        category: resolvedCategory,
        description: String(parsed.description || '').trim(),
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.map((t) => String(t || '').trim().toLowerCase()).filter(Boolean).slice(0, 5)
          : [],
        suggestedPrice: resolvedPrice,
        provider: 'gemini-vision'
      });
      return;
    } catch (_err) {
      if (name) {
        res.status(200).json(buildSmartFallbackCopy(name, category, storeName));
      } else {
        res.status(200).json({
          empty: true,
          provider: 'vision-fallback-empty',
          message: 'Não foi possível identificar a foto automaticamente. Preencha os campos manualmente.'
        });
      }
      return;
    }
  }

  const prompt = [
    'Você é um especialista em copywriting para e-commerce e catálogos de WhatsApp no Brasil.',
    `Loja: "${storeName || 'Loja Local'}"`,
    `Produto informado: "${name}"`,
    `Categoria: "${category || 'Geral'}"`,
    'Responda APENAS um JSON válido com as chaves:',
    '- "title": título comercial curto e persuasivo em português (máx. 60 caracteres).',
    '- "description": descrição clara com benefícios, materiais/ingredientes e chamada leve para pedir no WhatsApp (2 a 3 frases, máx. 260 caracteres).',
    '- "tags": array com 4 tags curtas de busca em minúsculas (sem #).'
  ].join('\n');

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      throw new Error('Gemini API HTTP ' + response.status);
    }

    const data = await response.json();
    const rawText =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    if (!rawText) {
      throw new Error('Empty Gemini response');
    }

    const parsed = JSON.parse(rawText);
    const fallback = buildSmartFallbackCopy(name, category, storeName);
    res.status(200).json({
      title: String(parsed.title || fallback.title).trim(),
      description: String(parsed.description || fallback.description).trim(),
      tags: Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags.slice(0, 5) : fallback.tags,
      provider: 'gemini'
    });
  } catch (_err) {
    res.status(200).json(buildSmartFallbackCopy(name, category, storeName));
  }
};
