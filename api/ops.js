const HANDLERS = {
  'health-links': require('./_handlers/health-links'),
  'save-preview-lead': require('./_handlers/save-preview-lead'),
  'check-activation': require('./_handlers/check-activation'),
  'ocr-catalog': require('./_handlers/ocr-catalog'),
  'feature-request': require('./_handlers/feature-request'),
  'reset-pin': require('./_handlers/reset-pin'),
  'generate-copy': require('./_handlers/generate-copy'),
  'license': require('./_handlers/license'),
  'estamparia': require('./_handlers/estamparia'),
  'estamparia-admin': require('./_handlers/estamparia-admin'),
};

module.exports = async function handler(req, res) {
  let fn = req.query && req.query.fn;
  if (!fn && req.url) {
    const match = req.url.match(/^\/api\/([a-z0-9-]+)/i);
    if (match && match[1] && match[1] !== 'ops') {
      fn = match[1];
    }
  }

  const target = fn ? HANDLERS[fn] : null;
  if (!target) {
    return res.status(404).json({ error: 'API handler not found' });
  }

  return target(req, res);
};
