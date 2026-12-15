import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('C:/Users/shev/Documents/_orchestrator/package.json');
const { chromium } = require('playwright');

const repoDir = 'C:/Users/shev/Documents/ct4';
const queuePath = path.join(repoDir, 'scripts', 'video-queue.json');
const factoryDir = path.join(repoDir, 'preview', 'factory');
const publicDir = path.join(repoDir, 'public');

fs.mkdirSync(factoryDir, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
};

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--slug' && argv[i + 1]) {
      args.slug = argv[++i];
    } else if (token === '--thumb-only') {
      args.thumbOnly = true;
    }
  }
  return args;
}

function startLocalServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(urlObj.pathname);

      if (pathname.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, mocked: true }));
        return;
      }

      if (pathname.startsWith('/loja/')) {
        pathname = '/loja-shell.html';
      } else if (pathname === '/') {
        pathname = '/index.html';
      }

      let filePath = path.join(repoDir, pathname.replace(/^\/+/, ''));
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const htmlCandidate = `${filePath}.html`;
        if (fs.existsSync(htmlCandidate)) {
          filePath = htmlCandidate;
        } else {
          const publicCandidate = path.join(publicDir, pathname.replace(/^\/+/, ''));
          if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
            filePath = publicCandidate;
          } else {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not found');
            return;
          }
        }
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function installOverlay(page, isVertical, item) {
  await page.evaluate(({ vertical, product }) => {
    if (document.getElementById('ct4-video-overlay-root')) return;

    const style = document.createElement('style');
    style.id = 'ct4-video-overlay-style';
    style.textContent = `
      #ct4-video-subtitle {
        position: fixed;
        left: 50%;
        bottom: ${vertical ? '36px' : '22px'};
        transform: translateX(-50%);
        z-index: 99998;
        max-width: ${vertical ? '90vw' : '78vw'};
        padding: ${vertical ? '12px 18px' : '10px 20px'};
        border-radius: 14px;
        background: rgba(4, 30, 43, 0.92);
        border: 1px solid rgba(45, 212, 191, 0.55);
        color: #f8fafc;
        font-family: Inter, system-ui, -apple-system, sans-serif;
        font-size: ${vertical ? '19px' : '18px'};
        font-weight: 600;
        line-height: 1.35;
        text-align: center;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.48);
        backdrop-filter: blur(8px);
        transition: opacity 0.25s ease;
        pointer-events: none;
      }
      #ct4-video-subtitle strong {
        color: #2dd4bf;
        font-weight: 800;
      }
      #ct4-video-closing {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 28px;
        background: radial-gradient(circle at top right, rgba(20, 184, 166, 0.28), transparent 55%),
                    linear-gradient(135deg, #041e2b 0%, #082f49 55%, #0c4a6e 100%);
        color: #f8fafc;
        font-family: Inter, system-ui, -apple-system, sans-serif;
        text-align: center;
      }
      #ct4-video-closing .card {
        max-width: ${vertical ? '620px' : '760px'};
        width: 100%;
        padding: ${vertical ? '34px 26px' : '38px 42px'};
        border-radius: 24px;
        background: rgba(4, 30, 43, 0.86);
        border: 1px solid rgba(45, 212, 191, 0.45);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      }
      #ct4-video-closing .badge {
        display: inline-block;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(20, 184, 166, 0.16);
        border: 1px solid rgba(45, 212, 191, 0.45);
        color: #2dd4bf;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-bottom: 14px;
      }
      #ct4-video-closing h2 {
        margin: 0 0 10px;
        font-size: ${vertical ? '32px' : '38px'};
        font-weight: 900;
        line-height: 1.15;
      }
      #ct4-video-closing .price {
        font-size: ${vertical ? '44px' : '50px'};
        font-weight: 900;
        color: #2dd4bf;
        margin: 10px 0 8px;
      }
      #ct4-video-closing .sub {
        font-size: ${vertical ? '18px' : '19px'};
        color: #cbd5e1;
        margin: 0 0 18px;
      }
      #ct4-video-closing .cta {
        display: inline-block;
        padding: 13px 26px;
        border-radius: 14px;
        background: #14b8a6;
        color: #041e2b;
        font-size: 18px;
        font-weight: 800;
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'ct4-video-overlay-root';
    root.innerHTML = `
      <div id="ct4-video-subtitle"></div>
      <div id="ct4-video-closing">
        <div class="card">
          <div class="badge">Control 4 Sistemas</div>
          <h2>${product.name}</h2>
          <div class="price">${product.price} único</div>
          <p class="sub">Sem mensalidade • Pronto para celular e computador</p>
          <div class="cta">${product.cta_url.replace('https://', '')}</div>
        </div>
      </div>
    `;
    document.body.appendChild(root);
  }, { vertical: isVertical, product: item });
}

async function setSubtitle(page, html) {
  await page.evaluate((content) => {
    const el = document.getElementById('ct4-video-subtitle');
    if (el) el.innerHTML = content;
  }, html);
}

async function showClosing(page) {
  await page.evaluate(() => {
    const sub = document.getElementById('ct4-video-subtitle');
    if (sub) sub.style.display = 'none';
    const closing = document.getElementById('ct4-video-closing');
    if (closing) closing.style.display = 'flex';
  });
}

async function runSistemaPorAudioFlow(page, baseUrl, isVertical, item, screenShotPath) {
  await page.goto(`${baseUrl}/sistema-por-audio.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  await installOverlay(page, isVertical, item);

  await setSubtitle(page, 'Seu <strong>Sistema Sob Medida</strong> pronto em até 24h');
  await page.waitForTimeout(2800);

  if (screenShotPath && !fs.existsSync(screenShotPath)) {
    await page.evaluate(() => {
      const sub = document.getElementById('ct4-video-subtitle');
      if (sub) sub.style.opacity = '0';
    });
    await page.screenshot({ path: screenShotPath });
    await page.evaluate(() => {
      const sub = document.getElementById('ct4-video-subtitle');
      if (sub) sub.style.opacity = '1';
    });
  }

  // Rola suavemente até a área de briefing rápido
  const textarea = page.locator('#audio-briefing-textarea');
  await textarea.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);

  await setSubtitle(page, 'Descreva sua rotina por <strong>áudio ou texto</strong>');
  await page.waitForTimeout(1800);

  await textarea.click();
  await textarea.type(
    'Oficina Mecânica Ribeiro: quero controlar ordens de serviço, placa do veículo, sinal de 50% no Pix e prazo de entrega.',
    { delay: 22 }
  );
  await page.waitForTimeout(1600);

  await setSubtitle(page, 'Sem mensalidade • <strong>Dados fictícios</strong> de demonstração');
  const dictateBtn = page.locator('#audio-dictate-btn');
  if (await dictateBtn.count()) {
    await dictateBtn.hover();
  }
  await page.waitForTimeout(2600);

  // Mostra CTA de ativação
  const ctaBtn = page.locator('a[href*="ativar?produto=sistema-por-audio"]').first();
  if (await ctaBtn.count()) {
    await ctaBtn.scrollIntoViewIfNeeded();
  }
  await setSubtitle(page, 'Pagamento único de <strong>R$ 247</strong> • Celular e PC');
  await page.waitForTimeout(3000);

  await showClosing(page);
  await page.waitForTimeout(3400);
}

async function runCrmEstampariaFlow(page, baseUrl, isVertical, item, screenShotPath) {
  await page.goto(`${baseUrl}/demo-crm-estamparia.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await installOverlay(page, isVertical, item);

  await setSubtitle(page, '<strong>CRM &amp; Produção Estamparia</strong> em 1 tela');
  await page.waitForTimeout(3000);

  if (screenShotPath && !fs.existsSync(screenShotPath)) {
    await page.screenshot({ path: screenShotPath });
  }

  await page.evaluate(() => window.scrollBy({ top: 320, behavior: 'smooth' }));
  await setSubtitle(page, 'Faturamento, custo de malha/DTF e <strong>lucro real</strong>');
  await page.waitForTimeout(4500);

  await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
  await setSubtitle(page, 'Controle de pedidos e prazos sem planilhas');
  await page.waitForTimeout(4500);

  await showClosing(page);
  await page.waitForTimeout(3500);
}

async function runGenericAppFlow(page, baseUrl, isVertical, item, screenShotPath) {
  const targetUrl = item.route.startsWith('/') ? `${baseUrl}${item.route}` : `${baseUrl}/${item.route}`;
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1100);
  await installOverlay(page, isVertical, item);

  await setSubtitle(page, `<strong>${item.name}</strong> • Control 4 Sistemas`);
  await page.waitForTimeout(3200);

  if (screenShotPath && !fs.existsSync(screenShotPath)) {
    await page.screenshot({ path: screenShotPath });
  }

  await page.evaluate(() => window.scrollBy({ top: 340, behavior: 'smooth' }));
  await setSubtitle(page, 'Preencha em segundos com cálculo automático');
  await page.waitForTimeout(4500);

  await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'smooth' }));
  await setSubtitle(page, `Pagamento único de <strong>${item.price}</strong> • Sem mensalidade`);
  await page.waitForTimeout(4000);

  await showClosing(page);
  await page.waitForTimeout(3500);
}

async function recordVariant(browser, baseUrl, item, isVertical, screenShotPath) {
  const width = isVertical ? 720 : 1280;
  const height = isVertical ? 1280 : 720;
  const tmpVideoDir = path.join(factoryDir, `_tmp_${item.id}_${isVertical ? 'v' : 'h'}`);
  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
  fs.mkdirSync(tmpVideoDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width, height },
    recordVideo: { dir: tmpVideoDir, size: { width, height } },
  });
  const page = await context.newPage();

  if (item.id === 'sistema-por-audio') {
    await runSistemaPorAudioFlow(page, baseUrl, isVertical, item, screenShotPath);
  } else if (item.id === 'crm-estamparia') {
    await runCrmEstampariaFlow(page, baseUrl, isVertical, item, screenShotPath);
  } else {
    await runGenericAppFlow(page, baseUrl, isVertical, item, screenShotPath);
  }

  const video = page.video();
  await context.close();
  const webmPath = await video.path();

  const outMp4 = path.join(
    factoryDir,
    `${item.id}-${isVertical ? 'vertical' : 'horizontal'}-raw.mp4`
  );

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      webmPath,
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'medium',
      '-crf',
      '20',
      '-movflags',
      '+faststart',
      outMp4,
    ],
    { stdio: 'pipe' }
  );

  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
  return outMp4;
}

async function generateThumbnail(browser, item, screenShotPath) {
  const thumbPath = path.join(factoryDir, `${item.id}-thumb.png`);
  let screenDataUri = '';
  if (screenShotPath && fs.existsSync(screenShotPath)) {
    const b64 = fs.readFileSync(screenShotPath).toString('base64');
    screenDataUri = `data:image/png;base64,${b64}`;
  }

  const headline = item.thumbnail_headline || item.name.toUpperCase();
  const sub = item.thumbnail_sub || 'Sistema Web Sem Mensalidade';

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Orbitron:wght@700;800;900&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px;
    height: 720px;
    overflow: hidden;
    background: radial-gradient(circle at 80% 20%, rgba(20, 184, 166, 0.34), transparent 45%),
                radial-gradient(circle at 15% 85%, rgba(45, 212, 191, 0.20), transparent 45%),
                linear-gradient(135deg, #041E2B 0%, #082F49 52%, #0C4A6E 100%);
    font-family: 'Montserrat', system-ui, sans-serif;
    color: #F8FAFC;
    position: relative;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(45, 212, 191, 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(45, 212, 191, 0.08) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .wrap {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 48px 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 40px;
  }
  .left {
    flex: 1.15;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
  }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand-text {
    font-family: 'Orbitron', system-ui, sans-serif;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #E2E8F0;
  }
  .brand-text span {
    color: #2DD4BF;
  }
  .main-copy {
    margin: 16px 0;
  }
  .pill {
    display: inline-block;
    padding: 8px 18px;
    border-radius: 999px;
    background: rgba(20, 184, 166, 0.18);
    border: 2px solid #2DD4BF;
    color: #5EEAD4;
    font-family: 'Orbitron', system-ui, sans-serif;
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 0.08em;
    margin-bottom: 22px;
  }
  h1 {
    font-family: 'Orbitron', system-ui, sans-serif;
    font-size: 56px;
    font-weight: 900;
    line-height: 1.08;
    letter-spacing: 0.02em;
    color: #FFFFFF;
    text-shadow: 0 8px 30px rgba(0, 0, 0, 0.45);
    margin-bottom: 20px;
  }
  .sub {
    font-family: 'Montserrat', system-ui, sans-serif;
    font-size: 27px;
    font-weight: 700;
    line-height: 1.35;
    color: #BAE6FD;
  }
  .bottom-row {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .price-box {
    padding: 14px 28px;
    border-radius: 16px;
    background: linear-gradient(135deg, #14B8A6 0%, #2DD4BF 100%);
    color: #041E2B;
    font-family: 'Orbitron', system-ui, sans-serif;
    font-size: 36px;
    font-weight: 900;
    box-shadow: 0 12px 32px rgba(20, 184, 166, 0.42);
  }
  .price-note {
    font-size: 20px;
    font-weight: 800;
    color: #2DD4BF;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .right {
    flex: 0.95;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .browser-frame {
    width: 100%;
    border-radius: 22px;
    overflow: hidden;
    border: 3px solid rgba(45, 212, 191, 0.65);
    background: #0F172A;
    box-shadow: 0 26px 70px rgba(0, 0, 0, 0.65);
    transform: perspective(1000px) rotateY(-6deg) rotateZ(1deg);
  }
  .browser-bar {
    height: 32px;
    background: #041E2B;
    border-bottom: 1px solid rgba(45, 212, 191, 0.28);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 14px;
  }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: #2DD4BF; opacity: 0.7; }
  .screen-img {
    width: 100%;
    height: 390px;
    object-fit: cover;
    object-position: top center;
    display: block;
  }
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="wrap">
    <div class="left">
      <div class="brand-row">
        <!-- Logo Planeta CT4 -->
        <svg width="64" height="64" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="34" fill="#082F49" stroke="#2DD4BF" stroke-width="4"/>
          <ellipse cx="50" cy="52" rx="46" ry="15" transform="rotate(-18 50 52)" stroke="#14B8A6" stroke-width="4.5" fill="none"/>
          <text x="27" y="60" font-family="Orbitron, sans-serif" font-weight="900" font-size="28" fill="#FFFFFF">C<tspan fill="#2DD4BF">4</tspan></text>
        </svg>
        <div class="brand-text">CONTROL 4 <span>SISTEMAS</span></div>
      </div>

      <div class="main-copy">
        <div class="pill">SEM MENSALIDADE</div>
        <h1>${headline}</h1>
        <p class="sub">${sub}</p>
      </div>

      <div class="bottom-row">
        <div class="price-box">${item.price}</div>
        <div class="price-note">Pagamento<br/>Único</div>
      </div>
    </div>

    <div class="right">
      <div class="browser-frame">
        <div class="browser-bar">
          <div class="dot"></div>
          <div class="dot" style="opacity:0.45"></div>
          <div class="dot" style="opacity:0.25"></div>
        </div>
        ${screenDataUri ? `<img class="screen-img" src="${screenDataUri}" alt="Tela do sistema" />` : ''}
      </div>
    </div>
  </div>
</body>
</html>`;

  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.setContent(html, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(500);
  await page.screenshot({ path: thumbPath });
  await page.close();
  return thumbPath;
}

async function main() {
  const args = parseArgs(process.argv);
  const queue = JSON.parse(fs.readFileSync(queuePath, 'utf-8'));

  const item = args.slug
    ? queue.items.find((i) => i.id === args.slug)
    : queue.items.find((i) => i.status === 'pending');

  if (!item) {
    console.error('Nenhum item pendente encontrado na fila.');
    process.exit(1);
  }
  if (item.status === 'published' || item.status === 'scheduled') {
    console.error(`Bloqueado: ${item.id} já está com status '${item.status}'. Nunca duplicar.`);
    process.exit(1);
  }

  const { server, baseUrl } = await startLocalServer();
  const browser = await chromium.launch({
    headless: true,
    args: ['--disable-gpu', '--no-sandbox'],
  });

  try {
    const screenShotPath = path.join(factoryDir, `${item.id}-screen.png`);
    let horizontalRaw = item.files?.horizontal_raw ? path.join(repoDir, item.files.horizontal_raw) : null;
    let verticalRaw = item.files?.vertical_raw ? path.join(repoDir, item.files.vertical_raw) : null;

    if (!args.thumbOnly) {
      horizontalRaw = await recordVariant(browser, baseUrl, item, false, screenShotPath);
      verticalRaw = await recordVariant(browser, baseUrl, item, true, null);
    }

    const thumbPath = await generateThumbnail(browser, item, screenShotPath);

    console.log(
      JSON.stringify({
        ok: true,
        slug: item.id,
        horizontal_raw: horizontalRaw ? path.relative(repoDir, horizontalRaw).replace(/\\/g, '/') : null,
        vertical_raw: verticalRaw ? path.relative(repoDir, verticalRaw).replace(/\\/g, '/') : null,
        thumbnail_png: path.relative(repoDir, thumbPath).replace(/\\/g, '/'),
      })
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
