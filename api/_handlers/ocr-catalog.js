'use strict';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const DEFAULT_WORKER_OCR_CHAIN = process.env.GEMINI_OCR_MODEL
  ? [process.env.GEMINI_OCR_MODEL, 'gemini-3.8-flash', 'gemini-3.5-flash']
  : ['gemini-3.8-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash'];
const RETRYABLE_STATUS_CODES = new Set([404, 408, 429, 503]);
const OCR_TIMEOUT_MS = 20000;
const OCR_CONFIDENCE_THRESHOLD = 0.7;

function validateOcrPayload(rawText) {
  const cleaned = String(rawText || '').replace(/^```(?:json)?|```$/gim, '').trim();
  const parsed = JSON.parse(cleaned || '{}');
  if (!parsed || !Array.isArray(parsed.items)) {
    return { valid: false, items: [], confidence: 0, droppedCount: 0 };
  }

  let validPriceCount = 0;
  let droppedCount = 0;
  const items = [];

  for (const it of parsed.items) {
    const name = String((it && it.name) || '').trim();
    const category = String((it && it.category) || 'Catálogo').trim() || 'Catálogo';
    const rawPrice = Number(String((it && it.price) ?? 0).replace(',', '.'));
    const price = Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : -1;
    const description = String((it && it.description) || '').trim();

    if (!name || price < 0) {
      droppedCount += 1;
      continue;
    }
    if (price > 0) validPriceCount += 1;
    items.push({ name, category, price, description });
  }

  const totalRaw = parsed.items.length;
  const completenessRatio = totalRaw > 0 ? items.length / totalRaw : 0;
  const priceRatio = items.length > 0 ? validPriceCount / items.length : 0;
  const confidence =
    items.length === 0
      ? 0
      : Number((0.5 * completenessRatio + 0.5 * priceRatio).toFixed(2));

  return {
    valid: items.length > 0,
    items,
    confidence,
    droppedCount
  };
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

    let apiRes = null;
    let modelUsed = DEFAULT_WORKER_OCR_CHAIN[0];
    const attemptedModels = [];
    const startedAt = Date.now();
    let lastStatus = 0;
    let lastErrText = '';

    for (let i = 0; i < DEFAULT_WORKER_OCR_CHAIN.length; i++) {
      const candidateModel = DEFAULT_WORKER_OCR_CHAIN[i];
      const isLast = i === DEFAULT_WORKER_OCR_CHAIN.length - 1;
      attemptedModels.push(candidateModel);
      modelUsed = candidateModel;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), OCR_TIMEOUT_MS);
      try {
        const resAttempt = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            candidateModel
          )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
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
        clearTimeout(timer);

        if (resAttempt.ok) {
          apiRes = resAttempt;
          break;
        }

        lastStatus = resAttempt.status;
        lastErrText = await resAttempt.text();
        if (RETRYABLE_STATUS_CODES.has(resAttempt.status) && !isLast) {
          await new Promise((r) => setTimeout(r, 300 * Math.pow(2, i)));
          continue;
        }
        break;
      } catch (fetchErr) {
        clearTimeout(timer);
        const isAbort =
          fetchErr &&
          (fetchErr.name === 'AbortError' ||
            String(fetchErr.message || '').toLowerCase().includes('abort'));
        lastStatus = isAbort ? 408 : 500;
        lastErrText = fetchErr && fetchErr.message ? fetchErr.message : 'Fetch error';
        if (isAbort && !isLast) {
          await new Promise((r) => setTimeout(r, 300 * Math.pow(2, i)));
          continue;
        }
        if (isLast) break;
      }
    }

    const latencyMs = Date.now() - startedAt;

    if (!apiRes || !apiRes.ok) {
      console.warn(
        JSON.stringify({
          event: 'ocr_catalog_telemetry',
          task_type: 'ocr_catalog',
          model_used: modelUsed,
          attempted_models: attemptedModels,
          fallback_occurred: attemptedModels.length > 1,
          latency_ms: latencyMs,
          status: 'error',
          http_status: lastStatus
        })
      );
      res.status(200).json({
        ok: false,
        fallback: true,
        reason: `gemini_http_${lastStatus || 500}`,
        message: 'Não foi possível ler a imagem automaticamente. Cole os itens manualmente abaixo.',
        details: String(lastErrText || '').slice(0, 200)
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

    const validation = validateOcrPayload(rawText);
    const items = validation.items;
    const needsSampleReview =
      !validation.valid ||
      validation.confidence < OCR_CONFIDENCE_THRESHOLD ||
      validation.droppedCount > 0;

    console.info(
      JSON.stringify({
        event: 'ocr_catalog_telemetry',
        task_type: 'ocr_catalog',
        model_used: modelUsed,
        attempted_models: attemptedModels,
        fallback_occurred: attemptedModels.length > 1,
        latency_ms: latencyMs,
        status: attemptedModels.length > 1 ? 'fallback_success' : 'success',
        confidence: validation.confidence,
        needs_sample_review: needsSampleReview,
        items_count: items.length
      })
    );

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
      rawText: linesText,
      model: modelUsed,
      confidence: validation.confidence,
      needs_sample_review: needsSampleReview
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

module.exports.validateOcrPayload = validateOcrPayload;
module.exports.DEFAULT_WORKER_OCR_CHAIN = DEFAULT_WORKER_OCR_CHAIN;
