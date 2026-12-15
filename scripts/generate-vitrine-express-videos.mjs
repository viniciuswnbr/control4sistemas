import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('C:/Users/shev/Documents/_orchestrator/package.json');
const { chromium } = require('playwright');

const repoDir = 'C:/Users/shev/Documents/ct4';
const outDir = path.join(repoDir, 'preview');
const publicDir = path.join(repoDir, 'public');
const tmpVideoDir = path.join(outDir, '_tmp_vitrine_video');

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(tmpVideoDir, { recursive: true });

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

async function installOverlay(page, isVertical) {
  await page.evaluate((vertical) => {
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
        background: rgba(2, 6, 23, 0.90);
        border: 1px solid rgba(56, 189, 248, 0.45);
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
        color: #34d399;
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
        background: radial-gradient(circle at top, rgba(16, 185, 129, 0.22), rgba(2, 6, 23, 0.97) 60%);
        font-family: Inter, system-ui, -apple-system, sans-serif;
        color: #f8fafc;
        text-align: center;
      }
      #ct4-video-closing.visible {
        display: flex;
      }
      .ct4-close-card {
        max-width: ${vertical ? '600px' : '780px'};
        width: 100%;
        border-radius: 24px;
        border: 1px solid rgba(52, 211, 153, 0.45);
        background: rgba(15, 23, 42, 0.92);
        padding: ${vertical ? '40px 28px' : '38px 44px'};
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
      }
      .ct4-close-kicker {
        display: inline-block;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.16);
        border: 1px solid rgba(52, 211, 153, 0.4);
        color: #6ee7b7;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ct4-close-title {
        margin: 18px 0 10px;
        font-size: ${vertical ? '38px' : '42px'};
        font-weight: 900;
        line-height: 1.1;
        letter-spacing: -0.02em;
      }
      .ct4-close-price {
        margin: 14px 0 8px;
        font-size: ${vertical ? '44px' : '48px'};
        font-weight: 900;
        color: #34d399;
      }
      .ct4-close-sub {
        margin: 0 0 22px;
        font-size: ${vertical ? '18px' : '19px'};
        color: #cbd5e1;
      }
      .ct4-close-link {
        display: inline-block;
        padding: 12px 24px;
        border-radius: 12px;
        background: #10b981;
        color: #020617;
        font-family: "JetBrains Mono", monospace;
        font-size: ${vertical ? '20px' : '22px'};
        font-weight: 800;
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'ct4-video-overlay-root';
    root.innerHTML = `
      <div id="ct4-video-subtitle"></div>
      <div id="ct4-video-closing">
        <div class="ct4-close-card">
          <div class="ct4-close-kicker">Control 4 Sistemas</div>
          <div class="ct4-close-title">Vitrine Express</div>
          <div class="ct4-close-price">R$ 397 único</div>
          <div class="ct4-close-sub">Sem mensalidade • Sem comissão por venda • No ar em 24h</div>
          <div class="ct4-close-link">control4sistemas.com.br/testar</div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    window.setCt4Subtitle = (html) => {
      const el = document.getElementById('ct4-video-subtitle');
      if (el) el.innerHTML = html;
    };
    window.showCt4Closing = () => {
      const sub = document.getElementById('ct4-video-subtitle');
      if (sub) sub.style.opacity = '0';
      const cl = document.getElementById('ct4-video-closing');
      if (cl) cl.classList.add('visible');
    };
  }, isVertical);
}

async function recordScenario({ baseUrl, browser, name, width, height, isVertical, posterPath }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    recordVideo: { dir: tmpVideoDir, size: { width, height } },
  });

  const page = await context.newPage();

  // Bloquear scripts externos pesados/analytics para gravação determinística e limpa
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (
      url.includes('googletagmanager.com') ||
      url.includes('clarity.ms') ||
      url.includes('_vercel/speed-insights')
    ) {
      return route.abort();
    }
    return route.continue();
  });

  // Cena 1: /testar (tela real)
  await page.goto(`${baseUrl}/testar`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await installOverlay(page, isVertical);

  await page.evaluate(() => {
    window.setCt4Subtitle('Pare de mandar PDF solto ou perder pedido no <strong>WhatsApp</strong>.');
  });
  await page.waitForTimeout(2200);

  await page.evaluate(() => {
    window.setCt4Subtitle('Crie sua loja com <strong>dados de teste</strong> em segundos.');
  });
  await page.fill('#preview-store-name', 'Pizzaria Bella Massa');
  await page.waitForTimeout(700);
  await page.click('#preview-next-step1-btn');
  await page.waitForTimeout(700);

  await page.selectOption('#preview-store-segment', 'pizzaria');
  await page.fill('#preview-store-whats', '12999990000');
  await page.waitForTimeout(700);
  await page.click('#preview-submit-btn');
  await page.waitForTimeout(1500);

  // Abre a prévia real gerada
  const liveHref = await page.getAttribute('#preview-open-live-btn', 'href');
  const targetUrl = liveHref && liveHref !== '#' ? `${baseUrl}${liveHref}` : `${baseUrl}/loja/demo-pizzaria?preview=1`;

  await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#product-grid .product-card, #product-grid article, #product-grid > div', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await installOverlay(page, isVertical);

  await page.evaluate(() => {
    window.setCt4Subtitle('Catálogo digital pronto: <strong>fotos, preços, categorias e busca</strong>.');
  });
  await page.waitForTimeout(2200);

  // Rola suavemente e adiciona 2 itens fictícios à sacola
  await page.evaluate(() => {
    window.scrollBy({ top: 260, behavior: 'smooth' });
  });
  await page.waitForTimeout(1200);

  const addButtons = page.locator('#product-grid button:has-text("Adicionar"), #product-grid button:has-text("+")');
  const btnCount = await addButtons.count();
  if (btnCount >= 1) {
    await addButtons.nth(0).click();
    await page.waitForTimeout(700);
  }
  if (btnCount >= 2) {
    await addButtons.nth(1).click();
    await page.waitForTimeout(700);
  }

  await page.evaluate(() => {
    window.setCt4Subtitle('O cliente monta a sacola e escolhe <strong>Pix ou entrega</strong>.');
  });
  await page.waitForTimeout(1500);

  // Abre a sacola
  const cartBtn = isVertical
    ? page.locator('#mobile-open-cart-btn, #open-cart-btn').first()
    : page.locator('#open-cart-btn, #mobile-open-cart-btn').first();
  if (await cartBtn.isVisible().catch(() => false)) {
    await cartBtn.click();
    await page.waitForTimeout(1300);
  }

  if (posterPath) {
    await page.screenshot({ path: posterPath });
  }

  // Preenche dados fictícios no checkout da sacola se visíveis
  const nameInput = page.locator('#customer-name, input[name="customerName"]').first();
  if (await nameInput.isVisible().catch(() => false)) {
    await nameInput.fill('Cliente Exemplo');
    await page.waitForTimeout(500);
  }
  const addrInput = page.locator('#customer-address, input[name="address"]').first();
  if (await addrInput.isVisible().catch(() => false)) {
    await addrInput.fill('Rua das Flores, 120 - Centro');
    await page.waitForTimeout(600);
  }

  await page.evaluate(() => {
    window.setCt4Subtitle('Pedido organizado direto no seu <strong>WhatsApp</strong>, sem taxa por venda.');
  });
  await page.waitForTimeout(2600);

  // Cena final: preço + link
  await page.evaluate(() => {
    window.showCt4Closing();
  });
  await page.waitForTimeout(4500);

  const videoPath = await page.video().path();
  await context.close();

  const outMp4 = path.join(outDir, name);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      videoPath,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '21',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-an',
      outMp4,
    ],
    { stdio: 'inherit' }
  );

  fs.unlinkSync(videoPath);
  const st = fs.statSync(outMp4);
  console.log(`${name}: ${(st.size / (1024 * 1024)).toFixed(2)} MB`);
  return outMp4;
}

const { server, baseUrl } = await startLocalServer();
const browser = await chromium.launch({ headless: true });

try {
  const posterPath = path.join(publicDir, 'vitrine-express-video-poster.png');
  const horizMp4 = await recordScenario({
    baseUrl,
    browser,
    name: 'vitrine-express-demo-horizontal.mp4',
    width: 1280,
    height: 720,
    isVertical: false,
    posterPath,
  });

  // Copia o horizontal para public/ para servir na página /testar
  fs.copyFileSync(horizMp4, path.join(publicDir, 'vitrine-express-demo.mp4'));

  await recordScenario({
    baseUrl,
    browser,
    name: 'vitrine-express-demo-vertical.mp4',
    width: 720,
    height: 1280,
    isVertical: true,
    posterPath: null,
  });
} finally {
  await browser.close();
  server.close();
  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
}
