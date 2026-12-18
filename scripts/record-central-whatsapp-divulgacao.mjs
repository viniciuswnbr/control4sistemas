import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('C:/Users/shev/Documents/_orchestrator/package.json');
const { chromium } = require('playwright');

const ct4Dir = 'C:/Users/shev/Documents/ct4';
const cwDir = 'C:/Users/shev/Documents/central-whatsapp';
const stylesCss = fs.readFileSync(path.join(cwDir, 'renderer', 'styles.css'), 'utf8');
const factoryDir = path.join(ct4Dir, 'preview', 'factory');
const tmpVideoDir = path.join(factoryDir, '_tmp_cw_divulgacao');
fs.mkdirSync(factoryDir, { recursive: true });
fs.mkdirSync(tmpVideoDir, { recursive: true });

// Base presenter image is rendered via generate_presenter_tracks.py (same woman talking the entire video)

const SESSIONS = [
  { id: 's1', name: 'Vendas', color: '#25d366', unread: 3, ram: 168, pinned: true, sleeping: false },
  { id: 's2', name: 'Suporte', color: '#38bdf8', unread: 2, ram: 154, pinned: false, sleeping: false },
  { id: 's3', name: 'Financeiro', color: '#f59e0b', unread: 1, ram: 142, pinned: false, sleeping: false },
  { id: 's4', name: 'Loja 1', color: '#a855f7', unread: 5, ram: 176, pinned: false, sleeping: false },
  { id: 's5', name: 'Loja 2', color: '#ec4899', unread: 1, ram: 138, pinned: false, sleeping: false },
];

const CHATS = {
  s1: {
    label: 'Vendas',
    selectedName: 'Mariana Costa',
    selectedInitials: 'MC',
    selectedColor: '#059669',
    messages: [
      { dir: 'in', text: 'Olá! Qual o valor do kit com 10 unidades e o prazo?', time: '10:14' },
      { dir: 'out', text: 'Olá, Mariana! Sai por R$ 490,00 com entrega em 3 dias úteis.', time: '10:15' },
      { dir: 'in', text: 'Perfeito! Pode mandar o Pix para fechar hoje?', time: '10:16' },
    ],
  },
  s2: {
    label: 'Suporte',
    selectedName: 'Lucas Oliveira',
    selectedInitials: 'LO',
    selectedColor: '#0284c7',
    messages: [
      { dir: 'in', text: 'Oi! Preciso atualizar o CNPJ da nota fiscal antes do envio.', time: '10:20' },
      { dir: 'out', text: 'Claro, Lucas! Já alterei no cadastro e emiti a nova guia.', time: '10:21' },
      { dir: 'in', text: 'Show, atendimento muito rápido! Obrigado!', time: '10:22' },
    ],
  },
  s4: {
    label: 'Loja 1',
    selectedName: 'Rafael Almeida',
    selectedInitials: 'RA',
    selectedColor: '#9333ea',
    messages: [
      { dir: 'in', text: 'Bom dia! Meu pedido da Loja 1 já está pronto para retirada?', time: '10:19' },
      { dir: 'out', text: 'Já está separado no balcão! Pode retirar até as 18h.', time: '10:20' },
      { dir: 'in', text: 'Maravilha, estou indo buscar agora!', time: '10:21' },
    ],
  },
};

const EXTRA_CSS = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: #041e2b;
    color: #f8fafc;
    font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
    width: 720px;
    height: 1280px;
  }

  .wa-shell {
    display: flex;
    height: 100%;
    width: 100%;
    background: #111b21;
    color: #e9edef;
  }
  .wa-thread {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #0b141a;
    background-image: radial-gradient(rgba(134, 150, 160, 0.08) 1px, transparent 1px);
    background-size: 18px 18px;
    position: relative;
  }
  .wa-thread-header {
    height: 54px;
    padding: 0 16px;
    background: #202c33;
    border-bottom: 1px solid #222e35;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .wa-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 12px;
    color: #fff;
    flex: 0 0 auto;
  }
  .wa-thread-sub { font-size: 11px; color: #8696a0; }
  .wa-messages {
    flex: 1;
    padding: 14px 18px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    overflow: hidden;
  }
  .wa-day {
    align-self: center;
    background: #182229;
    color: #8696a0;
    font-size: 10.5px;
    padding: 3px 10px;
    border-radius: 7px;
    margin-bottom: 2px;
  }
  .wa-msg {
    max-width: 82%;
    padding: 9px 12px 7px;
    border-radius: 10px;
    font-size: 13.5px;
    line-height: 1.4;
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.25);
    animation: msgIn 0.35s ease;
  }
  @keyframes msgIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .wa-msg.in { align-self: flex-start; background: #202c33; color: #e9edef; border-top-left-radius: 2px; }
  .wa-msg.out { align-self: flex-end; background: #005c4b; color: #e9edef; border-top-right-radius: 2px; }
  .wa-msg-meta {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    color: rgba(233, 237, 239, 0.68);
    margin-top: 3px;
  }
  .wa-ticks { color: #53bdeb; font-weight: 700; }
  .wa-composer {
    height: 48px;
    padding: 6px 14px;
    background: #202c33;
    border-top: 1px solid #222e35;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .wa-input {
    flex: 1;
    background: #2a3942;
    color: #8696a0;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 12.5px;
  }
  .wa-send {
    background: #14b8a6;
    color: #041e2b;
    font-weight: 700;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 12px;
  }

  .badge-pulse { animation: pulsePop 0.65s ease; }
  @keyframes pulsePop {
    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(20, 184, 166, 0.85); }
    50% { transform: scale(1.35); box-shadow: 0 0 0 10px rgba(20, 184, 166, 0); }
    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(20, 184, 166, 0); }
  }

  .hook-banner {
    position: fixed;
    top: 14px;
    left: 16px;
    right: 16px;
    z-index: 70;
    background: #041e2b;
    border: 1.5px solid rgba(45, 212, 191, 0.75);
    border-radius: 14px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .hook-pill {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #041e2b;
    background: #2dd4bf;
    padding: 3px 9px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .hook-text {
    font-size: 14.5px;
    font-weight: 800;
    color: #f8fafc;
    flex: 1;
    text-align: right;
  }

  .hud-pill {
    position: fixed;
    top: 486px;
    right: 16px;
    z-index: 40;
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(4, 30, 43, 0.95);
    border: 1px solid rgba(45, 212, 191, 0.6);
    color: #f8fafc;
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    opacity: 0;
    transform: translateY(-8px);
    transition: opacity 0.25s ease, transform 0.25s ease;
    pointer-events: none;
  }
  .hud-pill.visible { opacity: 1; transform: translateY(0); }
  .kbd-chip {
    background: #082f49;
    border: 1px solid #14b8a6;
    border-radius: 6px;
    padding: 2px 8px;
    font-family: ui-monospace, monospace;
    font-size: 12px;
    color: #2dd4bf;
    font-weight: 700;
  }

  .subtitle-wrap {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 24px;
    z-index: 80;
    display: flex;
    justify-content: center;
    padding: 0 22px;
    pointer-events: none;
  }
  .subtitle-box {
    background: #041e2b;
    border: 1.5px solid rgba(45, 212, 191, 0.75);
    color: #f8fafc;
    padding: 12px 18px;
    border-radius: 14px;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
    max-width: 94%;
    line-height: 1.35;
  }
  .subtitle-box strong { color: #2dd4bf; }

  /* Chroma-keyed fullscreen presenter scenes (composited with talking woman track) */
  .photo-scene {
    position: fixed;
    inset: 0;
    z-index: 55;
    overflow: hidden;
    background: #ff00ff;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease;
  }
  .photo-scene.visible { opacity: 1; }
  .photo-float-badge {
    position: absolute;
    top: 86px;
    left: 20px;
    background: #041e2b;
    border: 1.5px solid #2dd4bf;
    color: #f8fafc;
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 700;
  }
  .photo-float-badge span { color: #2dd4bf; }

  /* Closing overlay (Offer + Contact, leaving top space for presenter PiP) */
  .closing-overlay {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: radial-gradient(circle at top right, rgba(20, 184, 166, 0.28), transparent 55%),
                linear-gradient(145deg, #041e2b 0%, #082f49 65%, #0c4a6e 100%);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 24px 24px 170px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.35s ease;
  }
  .closing-overlay.visible { opacity: 1; }
  .closing-card {
    width: 100%;
    max-width: 640px;
    border-radius: 24px;
    border: 2px solid rgba(45, 212, 191, 0.6);
    background: rgba(4, 30, 43, 0.94);
    padding: 32px 26px;
    text-align: center;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  }
  .closing-eyebrow {
    display: inline-block;
    font-family: ui-monospace, monospace;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #2dd4bf;
    background: rgba(20, 184, 166, 0.16);
    border: 1px solid rgba(45, 212, 191, 0.45);
    padding: 5px 14px;
    border-radius: 999px;
    margin-bottom: 14px;
  }
  .closing-title {
    margin: 0;
    font-size: 28px;
    font-weight: 800;
    color: #f8fafc;
    line-height: 1.18;
  }
  .closing-price-row {
    margin: 20px auto 14px;
    display: inline-flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    justify-content: center;
    background: rgba(20, 184, 166, 0.12);
    border: 1px solid rgba(45, 212, 191, 0.45);
    border-radius: 16px;
    padding: 14px 22px;
  }
  .closing-price-item { display: flex; flex-direction: column; align-items: center; }
  .closing-price-val { font-size: 32px; font-weight: 800; color: #2dd4bf; line-height: 1; }
  .closing-price-lbl { font-size: 12px; color: #cbd5e1; margin-top: 4px; }
  .closing-plus { font-size: 24px; font-weight: 700; color: #94a3b8; }
  .closing-bullets { margin: 10px 0 18px; font-size: 14px; color: #cbd5e1; }
  .closing-cta-box {
    margin-top: 8px;
    padding: 16px 18px;
    border-radius: 16px;
    background: rgba(37, 211, 102, 0.12);
    border: 1.5px solid rgba(37, 211, 102, 0.55);
    opacity: 0.35;
    transform: scale(0.97);
    transition: opacity 0.4s ease, transform 0.4s ease, box-shadow 0.4s ease;
  }
  .closing-cta-box.highlight {
    opacity: 1;
    transform: scale(1.02);
    box-shadow: 0 0 28px rgba(37, 211, 102, 0.28);
  }
  .closing-cta-label {
    font-size: 13px;
    font-weight: 700;
    color: #86efac;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 6px;
  }
  .closing-cta-phone {
    font-size: 26px;
    font-weight: 900;
    color: #ffffff;
    letter-spacing: 0.02em;
  }
  .closing-link {
    display: inline-block;
    margin-top: 16px;
    background: #14b8a6;
    color: #041e2b;
    font-family: ui-monospace, monospace;
    font-size: 14px;
    font-weight: 800;
    padding: 10px 18px;
    border-radius: 10px;
  }

  /* Vertical layout overrides */
  body.vertical #app {
    flex-direction: column;
    height: 100vh;
    padding-top: 60px;
  }
  body.vertical #sidebar {
    width: 100%;
    flex: 0 0 auto;
    height: 410px;
    border-right: none;
    border-bottom: 2px solid #26313a;
    padding: 10px 14px;
    gap: 8px;
  }
  body.vertical #add-form,
  body.vertical .cache-row,
  body.vertical .sidebar-footer { display: none; }
  body.vertical #session-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 7px;
  }
  body.vertical .session-item { margin: 0; }
  body.vertical .controls-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 10px;
  }
  body.vertical #main-pane { flex: 1; min-height: 0; }
`;

function buildHtml() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <style>${stylesCss}\n${EXTRA_CSS}</style>
</head>
<body class="vertical">
  <div class="hook-banner">
    <span class="hook-pill">CONTROL 4 SISTEMAS</span>
    <span class="hook-text" id="hook-text">Atendimento leve e organizado</span>
  </div>

  <div id="app">
    <aside id="sidebar">
      <header class="brand">
        <div class="brand-top">
          <h1>Central WhatsApp</h1>
          <span class="version-pill">v0.3.0</span>
          <span id="total-badge" class="badge">12</span>
        </div>
        <p>CONTROL 4 SISTEMAS · Ctrl+1..9 alterna</p>
      </header>

      <nav id="session-nav">
        <ul id="session-list"></ul>
      </nav>

      <section class="controls-box">
        <label class="toggle-row">
          <input type="checkbox" checked />
          <span>Som ao chegar mensagem</span>
        </label>
        <div class="ram-row">
          <span>RAM total (app):</span>
          <strong id="ram-total">938 MB</strong>
        </div>
      </section>
    </aside>

    <main id="main-pane">
      <div class="wa-shell">
        <div class="wa-thread">
          <div class="wa-thread-header">
            <div id="wa-active-avatar" class="wa-avatar" style="background:#059669">MC</div>
            <div>
              <div id="wa-active-name" style="font-weight:700;font-size:14px;">Mariana Costa</div>
              <div id="wa-active-sub" class="wa-thread-sub">online · vendas</div>
            </div>
          </div>
          <div id="wa-messages" class="wa-messages"></div>
          <div class="wa-composer">
            <div class="wa-input">Digite uma mensagem...</div>
            <div class="wa-send">Enviar</div>
          </div>
        </div>
      </div>
    </main>
  </div>

  <!-- Scene 1: Talking presenter opening -->
  <div id="photo-1" class="photo-scene visible">
    <div class="photo-float-badge">✨ <span>Zero estresse</span> no atendimento</div>
  </div>

  <!-- Scene 4: Same talking presenter relief (no man) -->
  <div id="photo-2" class="photo-scene">
    <div class="photo-float-badge">✅ <span>5 números</span> · 1 janela · Tranquilidade</div>
  </div>

  <div id="hud-pill" class="hud-pill"></div>

  <div id="closing-overlay" class="closing-overlay">
    <div class="closing-card">
      <div class="closing-eyebrow">CONTROL 4 SISTEMAS · Central Multi-WhatsApp</div>
      <h2 class="closing-title">Todos os seus números em uma janela oficial</h2>
      <div class="closing-price-row">
        <div class="closing-price-item">
          <span class="closing-price-val">R$ 147</span>
          <span class="closing-price-lbl">Ativação única</span>
        </div>
        <span class="closing-plus">+</span>
        <div class="closing-price-item">
          <span class="closing-price-val">R$ 47/mês</span>
          <span class="closing-price-lbl">ou R$ 697 (12 meses)</span>
        </div>
      </div>
      <div class="closing-bullets">
        WhatsApp Web oficial · Badge em tempo real · Ctrl+1..9
      </div>
      <div id="closing-cta-box" class="closing-cta-box">
        <div class="closing-cta-label">Fale com a Juliana no WhatsApp</div>
        <div class="closing-cta-phone">+55 12 98860-0746</div>
      </div>
      <div class="closing-link">control4sistemas.com.br/central-whatsapp</div>
    </div>
  </div>

  <div class="subtitle-wrap">
    <div id="subtitle-box" class="subtitle-box"></div>
  </div>

  <script>
    const state = {
      activeId: 's1',
      sessions: ${JSON.stringify(SESSIONS)},
      chatsBySession: ${JSON.stringify(CHATS)},
    };

    function renderAll(pulseId = null) {
      const totalUnread = state.sessions.reduce((acc, s) => acc + (s.sleeping ? 0 : s.unread), 0);
      const totalEl = document.getElementById('total-badge');
      totalEl.textContent = String(totalUnread);
      totalEl.hidden = totalUnread <= 0;
      if (pulseId) {
        totalEl.classList.remove('badge-pulse');
        void totalEl.offsetWidth;
        totalEl.classList.add('badge-pulse');
      }

      const ramTotal = 160 + state.sessions.reduce((acc, s) => acc + (s.sleeping ? 0 : s.ram), 0);
      document.getElementById('ram-total').textContent = ramTotal + ' MB';

      const listEl = document.getElementById('session-list');
      listEl.innerHTML = state.sessions.map((s, idx) => {
        const shortcut = 'Ctrl+' + (idx + 1);
        const meta = shortcut + ' · ' + s.ram + ' MB';
        const cls = 'session-item' + (s.id === state.activeId ? ' active' : '');
        const badge = s.unread > 0
          ? '<span class="badge session-badge' + (s.id === pulseId ? ' badge-pulse' : '') + '">' + s.unread + '</span>'
          : '';
        return '<li class="' + cls + '">'
          + '<button type="button" class="session-main">'
          + '<span class="session-dot" style="background-color:' + s.color + '"></span>'
          + '<span class="session-label">' + s.name + '</span>'
          + badge
          + '</button>'
          + '<div class="session-meta-row">'
          + '<span class="session-meta">' + meta + '</span>'
          + '<span class="session-actions">'
          + '<button type="button" class="icon-btn ' + (s.pinned ? 'pinned' : '') + '">📌</button>'
          + '<button type="button" class="icon-btn">☾</button>'
          + '</span></div></li>';
      }).join('');

      const chat = state.chatsBySession[state.activeId] || Object.values(state.chatsBySession)[0];
      const av = document.getElementById('wa-active-avatar');
      av.style.background = chat.selectedColor;
      av.textContent = chat.selectedInitials;
      document.getElementById('wa-active-name').textContent = chat.selectedName;
      document.getElementById('wa-active-sub').textContent = 'online · ' + chat.label.toLowerCase();

      document.getElementById('wa-messages').innerHTML = '<div class="wa-day">Hoje</div>' + chat.messages.map((m) =>
        '<div class="wa-msg ' + m.dir + '"><div>' + m.text + '</div><div class="wa-msg-meta"><span>' + m.time + '</span>'
        + (m.dir === 'out' ? '<span class="wa-ticks">✓✓</span>' : '') + '</div></div>'
      ).join('');
    }

    window.setSubtitle = (html) => {
      document.getElementById('subtitle-box').innerHTML = html;
    };
    window.setHook = (text) => {
      document.getElementById('hook-text').textContent = text;
    };
    window.showHud = (html) => {
      const el = document.getElementById('hud-pill');
      el.innerHTML = html;
      el.classList.add('visible');
    };
    window.hideHud = () => {
      document.getElementById('hud-pill').classList.remove('visible');
    };
    window.bumpUnread = (id, delta) => {
      const s = state.sessions.find((x) => x.id === id);
      if (s) s.unread += delta;
      renderAll(id);
    };
    window.switchSession = (id) => {
      state.activeId = id;
      renderAll();
    };
    window.showPhoto1 = (on) => {
      const el = document.getElementById('photo-1');
      el.classList.toggle('visible', on);
      if (on) setTimeout(() => el.classList.add('zooming'), 50);
    };
    window.showPhoto2 = (on) => {
      const el = document.getElementById('photo-2');
      el.classList.toggle('visible', on);
      if (on) setTimeout(() => el.classList.add('zooming'), 50);
    };
    window.showClosing = (highlightCta = false) => {
      document.getElementById('closing-overlay').classList.add('visible');
      document.getElementById('closing-cta-box').classList.toggle('highlight', highlightCta);
    };

    renderAll();
  </script>
</body>
</html>`;
}

async function run() {
  const width = 720;
  const height = 1280;
  const browser = await chromium.launch({ headless: true });
  let videoPath = null;

  try {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      recordVideo: { dir: tmpVideoDir, size: { width, height } },
    });
    const page = await context.newPage();
    await page.setContent(buildHtml());

    // Segment 1 (0.0s -> 5.2s): Happy user opening
    await page.evaluate(() => {
      window.showPhoto1(true);
      window.setHook('Atendimento leve e sem estresse');
      window.setSubtitle('Atender vários números de WhatsApp ao mesmo tempo pode ser <strong>leve e sem estresse!</strong>');
    });
    await page.waitForTimeout(5200);

    // Segment 2 (5.2s -> 13.7s): Real Central Multi-WhatsApp UI
    await page.evaluate(() => {
      window.showPhoto1(false);
      window.setHook('Todos os números em 1 aplicativo');
      window.setSubtitle('Com a <strong>Central Multi-WhatsApp</strong> da <strong>CONTROL 4 SISTEMAS</strong>, você reúne contas oficiais em 1 app.');
    });
    await page.waitForTimeout(3500);
    await page.evaluate(() => {
      window.showHud('✨ 5 números oficiais em <strong>1 janela</strong> no PC');
    });
    await page.waitForTimeout(5000);

    // Segment 3 (13.7s -> 21.0s): Name/Color + Real-time Badge + Ctrl+1..9
    await page.evaluate(() => {
      window.setHook('Nome, cor, badge ao vivo e Ctrl+1..9');
      window.setSubtitle('Cada número tem <strong>nome e cor própria</strong>, badge em tempo real e troca com <strong>Ctrl+1 a 9</strong>.');
      window.showHud('🎨 Vendas · Suporte · Financeiro · Loja 1 · Loja 2');
    });
    await page.waitForTimeout(2100);
    await page.evaluate(() => {
      window.bumpUnread('s4', 2);
      window.showHud('🔔 +2 mensagens em <strong>Loja 1</strong> · Badge ao vivo');
    });
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.switchSession('s4');
      window.showHud('<span class="kbd-chip">Ctrl + 4</span> Abrindo <strong>Loja 1</strong>');
    });
    await page.waitForTimeout(1600);
    await page.evaluate(() => {
      window.switchSession('s2');
      window.showHud('<span class="kbd-chip">Ctrl + 2</span> Abrindo <strong>Suporte</strong>');
    });
    await page.waitForTimeout(1600);

    // Segment 4 (21.0s -> 26.1s): Happy attendant / relief
    await page.evaluate(() => {
      window.hideHud();
      window.showPhoto2(true);
      window.setHook('Organização e tranquilidade no dia a dia');
      window.setSubtitle('Mais <strong>organização</strong>, atendimento rápido e <strong>tranquilidade</strong> no seu dia a dia.');
    });
    await page.waitForTimeout(5100);

    // Segment 5 (26.1s -> 31.2s): Pricing on screen
    await page.evaluate(() => {
      window.showPhoto2(false);
      window.setHook('Preço transparente · Sem complicação');
      window.showClosing(false);
      window.setSubtitle('Ativação por apenas <strong>R$ 147</strong> mais <strong>R$ 47/mês</strong>.');
    });
    await page.waitForTimeout(5100);

    // Segment 6 (31.2s -> 39.0s): Final Contact WhatsApp Juliana
    await page.evaluate(() => {
      window.setHook('Fale agora pelo WhatsApp');
      window.showClosing(true);
      window.setSubtitle('Fale agora com a <strong>Juliana</strong> no WhatsApp <strong>+55 12 98860-0746</strong>!');
    });
    await page.waitForTimeout(7800);

    videoPath = await page.video().path();
    await context.close();
  } finally {
    await browser.close();
  }

  const outRaw = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-vertical-raw.mp4');
  const narrationMp3 = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-narration.mp3');
  const outFinal = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-vertical-final.mp4');
  const presenterFull = path.join(factoryDir, '_tmp_presenter_full.mp4');
  const presenterPip = path.join(factoryDir, '_tmp_presenter_pip.mp4');
  const pipMask = path.join(factoryDir, '_tmp_pip_mask.png');
  const pipBorder = path.join(factoryDir, '_tmp_pip_border.png');

  if (!fs.existsSync(presenterFull) || !fs.existsSync(presenterPip)) {
    execFileSync('python', [path.join(ct4Dir, 'scripts', 'generate_presenter_tracks.py'), '39.08'], { stdio: 'inherit' });
  }

  // Normalize Playwright UI recording to 25fps (matching Wav2Lip native fps)
  execFileSync('ffmpeg', [
    '-y',
    '-i', videoPath,
    '-vf', 'fps=25,scale=720:1280',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-an',
    outRaw,
  ], { stdio: 'pipe' });

  // Composite:
  // - Base: fullscreen talking woman (Segments 1 & 4 show through #FF00FF colorkey)
  // - UI layer: Central Multi-WhatsApp UI, hook banner, closing offer, subtitles
  // - PiP layer: same talking woman in rounded teal-bordered frame (Segments 2-3 bottom-right, Segments 5-6 top-center)
  // - Audio: Portuguese narration synced to mouth movement
  const filterComplex = [
    '[1:v]colorkey=0xFF00FF:0.12:0.04[ui]',
    '[0:v][ui]overlay=0:0:shortest=1[with_ui]',
    '[2:v][3:v]alphamerge[pip_alpha]',
    '[pip_alpha][4:v]overlay=0:0[pip_card]',
    '[pip_card]split=2[pip_a][pip_b]',
    "[with_ui][pip_a]overlay=478:790:enable='between(t,5.20,21.00)'[with_pip1]",
    "[with_pip1][pip_b]overlay=248:82:enable='between(t,26.10,40.00)'[vout]",
    '[5:a]apad[aout]',
  ].join(';');

  execFileSync('ffmpeg', [
    '-y',
    '-i', presenterFull,
    '-i', outRaw,
    '-i', presenterPip,
    '-i', pipMask,
    '-i', pipBorder,
    '-i', narrationMp3,
    '-filter_complex', filterComplex,
    '-map', '[vout]',
    '-map', '[aout]',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '19',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    '-movflags', '+faststart',
    outFinal,
  ], { stdio: 'pipe' });

  fs.rmSync(tmpVideoDir, { recursive: true, force: true });

  const durRaw = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outRaw], { encoding: 'utf8' }).trim();
  const durFinal = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outFinal], { encoding: 'utf8' }).trim();
  const durAudio = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', narrationMp3], { encoding: 'utf8' }).trim();

  console.log(JSON.stringify({
    ok: true,
    raw: outRaw,
    final: outFinal,
    audio: narrationMp3,
    durRaw,
    durAudio,
    durFinal,
  }, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
