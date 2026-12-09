import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const HOST = 'control4sistemas.com.br';
const KEY = 'c4f8a2e9b1d740368e5a9c2f1b4d7e08';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.join(ROOT_DIR, 'sitemap.xml');

function extractLocs(xml) {
  const locs = [];
  const regex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const url = match[1].trim();
    if (url) locs.push(url);
  }
  return locs;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error(`Sitemap não encontrado: ${SITEMAP_PATH}`);
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urlList = extractLocs(xml);
  if (urlList.length === 0) {
    throw new Error('Nenhuma URL encontrada em sitemap.xml');
  }

  if (dryRun) {
    console.log(`[DRY-RUN] IndexNow pronto para ${urlList.length} URLs (${KEY_LOCATION})`);
    return;
  }

  const response = await fetch('https://api.indexnow.org/IndexNow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  const text = await response.text();
  console.log(`[IndexNow] ct4: HTTP ${response.status} (${urlList.length} URLs)${text ? ` - ${text.slice(0, 120)}` : ''}`);
  if (response.status >= 400) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[IndexNow] Erro:', err);
  process.exit(1);
});
