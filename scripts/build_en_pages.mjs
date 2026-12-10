import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE_URL = 'https://control4sistemas.com.br';

const PAGES = [
  {
    src: 'index.html',
    ptUrl: `${BASE_URL}/`,
    enFile: 'en/index.html',
    enUrl: `${BASE_URL}/en`,
    enTitle: 'Control 4 Sistemas — Digital Catalog, WhatsApp Orders & Custom Systems',
    enDesc: 'Online catalog with direct WhatsApp orders and zero per-sale commission. Test your store in 10 seconds or activate Vitrine Express for R$ 397 (BRL).'
  },
  {
    src: 'testar.html',
    ptUrl: `${BASE_URL}/testar`,
    enFile: 'en/testar.html',
    enUrl: `${BASE_URL}/en/testar`,
    enTitle: 'Test Your Store in 10 Seconds (Free) — Control 4 Sistemas',
    enDesc: 'Create a free live preview of your digital catalog with your store name and test WhatsApp orders in 10 seconds.'
  },
  {
    src: 'ativar.html',
    ptUrl: `${BASE_URL}/ativar`,
    enFile: 'en/ativar.html',
    enUrl: `${BASE_URL}/en/ativar`,
    enTitle: 'Activate Your Official System — Control 4 Sistemas',
    enDesc: 'Confirm your business details, choose your exclusive link and admin PIN, and activate your Control 4 system.'
  }
];

const TOP5_EXPRESS = [
  { slug: 'vitrine-express', name: 'Vitrine Express' },
  { slug: 'crm-express', name: 'CRM Express' },
  { slug: 'pagina-vendas-express', name: 'Página de Vendas Express' },
  { slug: 'captura-leads-express', name: 'Captura de Leads Express' },
  { slug: 'proposta-express', name: 'Proposta Express' }
];

function injectHreflang(html, ptUrl, enUrl) {
  const cleaned = html.replace(/<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\s*\/?>\r?\n?/gi, '');
  const tags = [
    `  <link rel="alternate" hreflang="pt-BR" href="${ptUrl}">`,
    `  <link rel="alternate" hreflang="en" href="${enUrl}">`,
    `  <link rel="alternate" hreflang="x-default" href="${ptUrl}">`
  ].join('\n');
  return cleaned.replace(/<\/head>/i, `${tags}\n</head>`);
}

fs.mkdirSync(path.join(ROOT, 'en'), { recursive: true });

for (const page of PAGES) {
  const srcPath = path.join(ROOT, page.src);
  let ptHtml = fs.readFileSync(srcPath, 'utf8');
  ptHtml = injectHreflang(ptHtml, page.ptUrl, page.enUrl);
  fs.writeFileSync(srcPath, ptHtml, 'utf8');

  let enHtml = ptHtml
    .replace(/<html\s+lang="pt-BR"/i, '<html lang="en"')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${page.enTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${page.enDesc}">`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${page.enUrl}">`)
    .replace(/src="app\.js"/g, 'src="/app.js"')
    .replace(/<\/head>/i, `  <script>try{localStorage.setItem('control4_lang','en');}catch(_e){}</script>\n</head>`);

  const outPath = path.join(ROOT, page.enFile);
  fs.writeFileSync(outPath, enHtml, 'utf8');
  console.log(`Generated ${page.enFile}`);
}

// Top 5 Express product static /en/ wrappers using app.html
const appTemplate = fs.readFileSync(path.join(ROOT, 'app.html'), 'utf8');
for (const prod of TOP5_EXPRESS) {
  const enUrl = `${BASE_URL}/en/${prod.slug}`;
  const ptUrl = `${BASE_URL}/${prod.slug}`;
  let enHtml = injectHreflang(appTemplate, ptUrl, enUrl)
    .replace(/<html\s+lang="pt-BR"/i, '<html lang="en"')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${prod.name} — Control 4 Sistemas</title>`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${enUrl}">`)
    .replace(/<\/head>/i, `  <script>try{localStorage.setItem('control4_lang','en');}catch(_e){}</script>\n</head>`);
  fs.writeFileSync(path.join(ROOT, `en/${prod.slug}.html`), enHtml, 'utf8');
  console.log(`Generated en/${prod.slug}.html`);
}

// Update sitemap.xml
const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
const today = '2026-12-10';
const allEnUrls = [
  ...PAGES.map((p) => p.enUrl),
  ...TOP5_EXPRESS.map((p) => `${BASE_URL}/en/${p.slug}`)
];
let added = 0;
for (const url of allEnUrls) {
  if (!sitemap.includes(`<loc>${url}</loc>`)) {
    const entry = `  <url>\n    <loc>${url}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    sitemap = sitemap.replace('</urlset>', `${entry}</urlset>`);
    added += 1;
  }
}
fs.writeFileSync(sitemapPath, sitemap, 'utf8');
console.log(`Updated sitemap.xml (+${added} EN URLs)`);
