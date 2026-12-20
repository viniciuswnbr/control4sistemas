'use strict';

const CHECKOUT_TARGETS = [
  {
    id: 'desafio-30-dias',
    brand: 'CotocoPositivo',
    name: 'Desafio 30 Dias de Clareza Mental',
    url: 'https://pay.hotmart.com/L108783003K?off=tjxbvq00',
    price: 19.9
  },
  {
    id: 'bem-estar-3-etapas',
    brand: 'CotocoPositivo',
    name: 'Técnicas Simples de Bem-Estar em 3 Etapas',
    url: 'https://pay.hotmart.com/Y105534592Y',
    price: null
  },
  {
    id: 'multi-agentes-ia',
    brand: 'CotocoPositivo',
    name: 'Criando Meu Primeiro Multi-Agentes de IA',
    url: 'https://pay.hotmart.com/N105811785J',
    price: null
  },
  {
    id: 'robo-carrosseis-ia',
    brand: 'Control 4 Sistemas',
    name: 'Do Zero ao Piloto Automático: Robô de Carrosséis com IA',
    url: 'https://pay.hotmart.com/W108591562M',
    price: null
  },
  {
    id: 'vitrine-express',
    brand: 'Control 4 Sistemas',
    name: 'Vitrine Express (Contratação 100% Online)',
    url: 'https://pay.hotmart.com/T108789332B',
    price: 397.0
  },
  {
    id: 'faixa-47',
    brand: 'Control 4 Sistemas',
    name: 'Control4 Express Faixa 47',
    url: 'https://pay.hotmart.com/E109083120U',
    price: 47.0
  },
  {
    id: 'faixa-67',
    brand: 'Control 4 Sistemas',
    name: 'Control4 Express Faixa 67',
    url: 'https://pay.hotmart.com/T109083135G',
    price: 67.0
  },
  {
    id: 'faixa-97',
    brand: 'Control 4 Sistemas',
    name: 'Control4 Express Faixa 97',
    url: 'https://pay.hotmart.com/X109083145S',
    price: 97.0
  },
  {
    id: 'faixa-147',
    brand: 'Control 4 Sistemas',
    name: 'Control4 Express Faixa 147',
    url: 'https://pay.hotmart.com/S108971490D',
    price: 147.0
  },
  {
    id: 'faixa-247',
    brand: 'Control 4 Sistemas',
    name: 'Control4 Express Faixa 247',
    url: 'https://pay.hotmart.com/U109083161O',
    price: 247.0
  }
];

async function probeCheckout(target) {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(target.url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Control4-HealthCheck/1.0 (+https://control4sistemas.com.br)'
      }
    });

    const latencyMs = Date.now() - startedAt;
    const html = await response.text();
    const lower = html.toLowerCase();
    const unavailable =
      lower.includes('não está mais disponível') ||
      lower.includes('produto não encontrado') ||
      lower.includes('offer not found') ||
      lower.includes('indisponível');

    const ok = response.ok && !unavailable;

    return {
      ...target,
      ok,
      httpStatus: response.status,
      unavailable,
      finalUrl: response.url,
      latencyMs
    };
  } catch (err) {
    return {
      ...target,
      ok: false,
      httpStatus: 0,
      unavailable: false,
      finalUrl: target.url,
      latencyMs: Date.now() - startedAt,
      error: err && err.message ? err.message : 'Request failed'
    };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const results = await Promise.all(CHECKOUT_TARGETS.map(probeCheckout));
  const allHealthy = results.every((item) => item.ok);

  res.status(200).json({
    ok: allHealthy,
    checkedAt: new Date().toISOString(),
    results
  });
};
