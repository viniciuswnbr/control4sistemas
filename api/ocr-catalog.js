'use strict';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_OCR_MODEL || 'gemini-2.5-flash';

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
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
    res.status(400).json({ error: 'JSON inválido' });
    return;
  }

  const rawImage = String(body.imageBase64 || '').trim();
  let mimeType = String(body.mimeType || 'image/jpeg').trim();
  let base64Data = rawImage;

  const dataUrlMatch = rawImage.match(/^data:([^;]+);base64,(.+)$/i);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1];
    base64Data = dataUrlMatch[2];
  }

  if (!base64Data || base64Data.length < 32) {
    res.status(400).json({ error: 'Envie uma imagem válida do cardápio ou tabela.' });
    return;
  }

  if (!GEMINI_API_KEY) {
    res.status(200).json({
      ok: false,
      fallback: true,
      reason: 'missing_gemini_key',
      message:
        'Leitura automática por foto indisponível no momento (GEMINI_API_KEY não configurada). Cole seus itens manualmente abaixo no formato "Nome - Preço".'
    });
    return;
  }

  try {
    const prompt = [
      'Extraia todos os produtos/serviços e preços visíveis nesta imagem de cardápio, lista ou tabela.',
      'Retorne APENAS um JSON válido no formato:',
      '{"items":[{"name":"Nome do item","category":"Categoria","price":29.90,"description":"Breve descrição opcional"}]}',
      'Se não houver categoria explícita, use "Catálogo". Preço deve ser número decimal.'
    ].join('\n');

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        GEMINI_MODEL
      )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType, data: base64Data } }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1
          }
        })
      }
    );

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      res.status(200).json({
        ok: false,
        fallback: true,
        reason: `gemini_http_${apiRes.status}`,
        message: 'Não foi possível ler a imagem automaticamente. Cole os itens manualmente abaixo.',
        details: errText.slice(0, 200)
      });
      return;
    }

    const data = await apiRes.json();
    const rawText =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text
        ? data.candidates[0].content.parts[0].text
        : '';

    const cleaned = rawText.replace(/^```(?:json)?|```$/gim, '').trim();
    const parsed = JSON.parse(cleaned || '{}');
    const items = Array.isArray(parsed.items)
      ? parsed.items
          .map((it) => ({
            name: String((it && it.name) || '').trim(),
            category: String((it && it.category) || 'Catálogo').trim() || 'Catálogo',
            price: Number(String((it && it.price) || 0).replace(',', '.')) || 0,
            description: String((it && it.description) || '').trim()
          }))
          .filter((it) => it.name.length > 0)
      : [];

    const linesText = items
      .map((it) => {
        const priceStr = it.price > 0 ? it.price.toFixed(2).replace('.', ',') : '0,00';
        return it.description
          ? `${it.name} | ${it.category} | ${priceStr} | ${it.description}`
          : `${it.name} | ${it.category} | ${priceStr}`;
      })
      .join('\n');

    res.status(200).json({
      ok: true,
      items,
      rawText: linesText
    });
  } catch (err) {
    res.status(200).json({
      ok: false,
      fallback: true,
      reason: 'ocr_parse_error',
      message: 'Não foi possível extrair os itens da foto. Cole seus itens manualmente abaixo.',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
