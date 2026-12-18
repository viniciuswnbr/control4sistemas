import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('C:/Users/shev/Documents/_orchestrator/package.json');
const { chromium } = require('playwright');

const ct4Dir = 'C:/Users/shev/Documents/ct4';
const cwDir = 'C:/Users/shev/Documents/central-whatsapp';
const stylesCss = fs.readFileSync(path.join(cwDir, 'renderer', 'styles.css'), 'utf8');
const factoryDir = path.join(ct4Dir, 'preview', 'factory');
const timingPath = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-timing.json');
const timing = JSON.parse(fs.readFileSync(timingPath, 'utf8'));

const FPS = 25;
const TOTAL_DURATION = timing.total_duration;
const TOTAL_FRAMES = Math.round(TOTAL_DURATION * FPS);

const SESSIONS = [
  { id: 's1', name: 'Vendas', initials: 'VE', color: '#25d366', unread: 3, ram: 168, pinned: true, sleeping: false },
  { id: 's2', name: 'Suporte', initials: 'SU', color: '#38bdf8', unread: 2, ram: 154, pinned: false, sleeping: false },
  { id: 's3', name: 'Financeiro', initials: 'FI', color: '#f59e0b', unread: 1, ram: 142, pinned: false, sleeping: false },
  { id: 's4', name: 'Loja 1', initials: 'L1', color: '#a855f7', unread: 2, ram: 176, pinned: false, sleeping: false },
  { id: 's5', name: 'Loja 2', initials: 'L2', color: '#ec4899', unread: 1, ram: 138, pinned: false, sleeping: false },
];

const CHATS = {
  s1: {
    label: 'Vendas',
    selectedName: 'Mariana Costa',
    selectedInitials: 'MC',
    selectedColor: '#059669',
    messages: [
      { dir: 'in', text: 'Olá! Qual o valor do kit com 10 unidades?', time: '10:14' },
      { dir: 'out', text: 'Oi, Mariana! Sai por R$ 490 com entrega em 3 dias.', time: '10:15' },
      { dir: 'in', text: 'Perfeito! Pode mandar o Pix para fechar hoje?', time: '10:16' },
    ],
  },
  s2: {
    label: 'Suporte',
    selectedName: 'Lucas Oliveira',
    selectedInitials: 'LO',
    selectedColor: '#0284c7',
    messages: [
      { dir: 'in', text: 'Oi! Preciso atualizar o CNPJ da nota fiscal.', time: '10:20' },
      { dir: 'out', text: 'Claro, Lucas! Já alterei e emiti a nova guia.', time: '10:21' },
      { dir: 'in', text: 'Show, atendimento muito rápido! Obrigado!', time: '10:22' },
    ],
  },
  s4: {
    label: 'Loja 1',
    selectedName: 'Rafael Almeida',
    selectedInitials: 'RA',
    selectedColor: '#9333ea',
    messages: [
      { dir: 'in', text: 'Bom dia! Meu pedido da Loja 1 já está pronto?', time: '10:19' },
      { dir: 'out', text: 'Já está separado no balcão! Pode retirar até as 18h.', time: '10:20' },
    ],
  },
};

const EXTRA_CSS = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    overflow: hidden;
    width: 720px;
    height: 1280px;
    background: radial-gradient(circle at 50% 18%, rgba(20, 184, 166, 0.22), transparent 55%),
                linear-gradient(165deg, #041e2b 0%, #07273b 55%, #041e2b 100%);
    color: #f8fafc;
    font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
  }

  .top-brand-bar {
    position: fixed;
    top: 28px;
    left: 20px;
    right: 20px;
    z-index: 70;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .hook-pill {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #041e2b;
    background: #2dd4bf;
    padding: 6px 14px;
    border-radius: 999px;
  }
  .live-chip {
    font-size: 12.5px;
    font-weight: 700;
    color: #f8fafc;
    background: rgba(4, 30, 43, 0.92);
    border: 1.5px solid #2dd4bf;
    padding: 6px 14px;
    border-radius: 999px;
  }

  /* Faithful desktop window container */
  .stage-wrap {
    position: fixed;
    top: 96px;
    left: 14px;
    width: 692px;
    height: 520px;
    border-radius: 16px;
    overflow: hidden;
    border: 2px solid rgba(45, 212, 191, 0.55);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
    background: #0b141a;
    z-index: 20;
  }
  .desktop-titlebar {
    height: 30px;
    background: #111b21;
    border-bottom: 1px solid #26313a;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    font-size: 11.5px;
    color: #8696a0;
  }
  .win-dots { display: flex; gap: 6px; }
  .win-dot { width: 10px; height: 10px; border-radius: 50%; }
  .desktop-viewport {
    width: 692px;
    height: 490px;
    overflow: hidden;
    position: relative;
  }
  .desktop-canvas {
    width: 900px;
    height: 636px;
    transform-origin: 0 0;
    transform: scale(0.7688);
  }
  .desktop-canvas #app {
    height: 636px !important;
    width: 900px !important;
  }
  /* Make sure real styles.css rules apply cleanly inside desktop-canvas */
  .desktop-canvas #sidebar {
    min-width: 170px;
    max-width: 440px;
  }

  /* WhatsApp Web mock inside #main-pane */
  .wa-shell {
    display: flex;
    height: 100%;
    width: 100%;
    background: #111b21;
    color: #e9edef;
  }
  .wa-chatlist {
    width: 225px;
    flex: 0 0 225px;
    background: #111b21;
    border-right: 1px solid #222e35;
    display: flex;
    flex-direction: column;
  }
  .wa-chatlist-head {
    height: 52px;
    padding: 0 12px;
    background: #202c33;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 700;
    font-size: 14px;
    border-bottom: 1px solid #222e35;
  }
  .wa-search {
    margin: 8px 10px;
    padding: 6px 10px;
    border-radius: 8px;
    background: #202c33;
    color: #8696a0;
    font-size: 12px;
  }
  .wa-chat-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-bottom: 1px solid rgba(34, 46, 53, 0.6);
  }
  .wa-chat-item.selected { background: #2a3942; }
  .wa-thread {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: #0b141a;
    background-image: radial-gradient(rgba(134, 150, 160, 0.08) 1px, transparent 1px);
    background-size: 18px 18px;
  }
  .wa-thread-header {
    height: 52px;
    padding: 0 14px;
    background: #202c33;
    border-bottom: 1px solid #222e35;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .wa-avatar {
    width: 34px;
    height: 34px;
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
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow: hidden;
  }
  .wa-day {
    align-self: center;
    background: #182229;
    color: #8696a0;
    font-size: 11px;
    padding: 3px 10px;
    border-radius: 8px;
  }
  .wa-msg {
    max-width: 82%;
    padding: 9px 12px 6px;
    border-radius: 10px;
    font-size: 13.5px;
    line-height: 1.35;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }
  .wa-msg.in { align-self: flex-start; background: #202c33; color: #e9edef; border-top-left-radius: 2px; }
  .wa-msg.out { align-self: flex-end; background: #005c4b; color: #e9edef; border-top-right-radius: 2px; }
  .wa-msg-meta {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 4px;
    font-size: 10.5px;
    color: rgba(233, 237, 239, 0.7);
    margin-top: 3px;
  }
  .wa-ticks { color: #53bdeb; font-weight: 700; }
  .wa-composer {
    height: 46px;
    padding: 6px 12px;
    background: #202c33;
    border-top: 1px solid #222e35;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .wa-input {
    flex: 1;
    background: #2a3942;
    color: #94a3b8;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 12.5px;
  }
  .wa-send {
    background: #00a884;
    color: #062e26;
    font-weight: 700;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 12.5px;
  }

  /* Visual callouts below the app window (clear of PiP at bottom-right!) */
  .hud-area {
    position: fixed;
    top: 636px;
    left: 20px;
    right: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    z-index: 30;
  }
  .hud-pill {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: rgba(4, 30, 43, 0.96);
    border: 1.5px solid rgba(45, 212, 191, 0.8);
    color: #f8fafc;
    padding: 10px 16px;
    border-radius: 14px;
    font-size: 16px;
    font-weight: 700;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    opacity: 0;
  }
  .hud-pill.visible { opacity: 1; }
  .kbd-chip {
    background: #082f49;
    border: 1.5px solid #2dd4bf;
    border-radius: 6px;
    padding: 2px 9px;
    font-family: ui-monospace, monospace;
    font-size: 14px;
    color: #2dd4bf;
    font-weight: 800;
  }
  .feature-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 430px;
  }
  .feature-card {
    background: rgba(17, 27, 33, 0.88);
    border: 1px solid rgba(45, 212, 191, 0.25);
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 14px;
    color: #cbd5e1;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .feature-card.active {
    border-color: #2dd4bf;
    background: rgba(20, 184, 166, 0.14);
    color: #ffffff;
    font-weight: 700;
  }

  .highlight-ring {
    box-shadow: 0 0 0 2px #2dd4bf, 0 0 16px rgba(45, 212, 191, 0.55) !important;
  }

  .subtitle-wrap {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 22px;
    z-index: 80;
    display: flex;
    justify-content: center;
    padding: 0 20px;
    pointer-events: none;
  }
  .subtitle-box {
    background: rgba(4, 30, 43, 0.96);
    border: 1.5px solid #2dd4bf;
    color: #f8fafc;
    padding: 10px 18px;
    border-radius: 14px;
    font-size: 18px;
    font-weight: 700;
    text-align: center;
    max-width: 96%;
    line-height: 1.3;
  }
  .subtitle-box strong { color: #2dd4bf; }

  /* Chroma-keyed fullscreen presenter scenes */
  .photo-scene {
    position: fixed;
    inset: 0;
    z-index: 55;
    background: #ff00ff;
    display: none;
  }
  .photo-scene.visible { display: block; }

  /* Closing overlay */
  .closing-overlay {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: radial-gradient(circle at top center, rgba(20, 184, 166, 0.25), transparent 55%),
                linear-gradient(155deg, #041e2b 0%, #082f49 65%, #0c4a6e 100%);
    display: none;
    align-items: flex-start;
    justify-content: center;
    padding: 392px 24px 96px;
  }
  .closing-overlay.visible { display: flex; }
  .closing-card {
    width: 100%;
    max-width: 650px;
    border-radius: 24px;
    border: 2px solid rgba(45, 212, 191, 0.65);
    background: rgba(4, 30, 43, 0.94);
    padding: 28px 24px;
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
    margin-bottom: 12px;
  }
  .closing-title { margin: 0; font-size: 26px; font-weight: 800; color: #f8fafc; line-height: 1.18; }
  .closing-price-row {
    margin: 18px auto 12px;
    display: inline-flex;
    align-items: center;
    gap: 14px;
    justify-content: center;
    background: rgba(20, 184, 166, 0.12);
    border: 1px solid rgba(45, 212, 191, 0.45);
    border-radius: 16px;
    padding: 14px 22px;
  }
  .closing-price-item { display: flex; flex-direction: column; align-items: center; }
  .closing-price-val { font-size: 34px; font-weight: 900; color: #2dd4bf; line-height: 1; }
  .closing-price-lbl { font-size: 12px; color: #cbd5e1; margin-top: 4px; }
  .closing-plus { font-size: 24px; font-weight: 700; color: #94a3b8; }
  .closing-bullets { margin: 8px 0 16px; font-size: 14px; color: #cbd5e1; }
  .closing-cta-box {
    margin-top: 8px;
    padding: 16px 18px;
    border-radius: 16px;
    background: rgba(37, 211, 102, 0.12);
    border: 1.5px solid rgba(37, 211, 102, 0.55);
    opacity: 0.55;
  }
  .closing-cta-box.highlight {
    opacity: 1;
    box-shadow: 0 0 32px rgba(37, 211, 102, 0.4);
    border-color: #25d366;
  }
  .closing-cta-label {
    font-size: 13px;
    font-weight: 700;
    color: #86efac;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 6px;
  }
  .closing-cta-phone { font-size: 27px; font-weight: 900; color: #ffffff; letter-spacing: 0.02em; }
  .closing-link {
    display: inline-block;
    margin-top: 14px;
    background: #14b8a6;
    color: #041e2b;
    font-family: ui-monospace, monospace;
    font-size: 14px;
    font-weight: 800;
    padding: 10px 18px;
    border-radius: 10px;
  }
`;

function buildHtml() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <style>${stylesCss}\n${EXTRA_CSS}</style>
</head>
<body>
  <div class="top-brand-bar">
    <span class="hook-pill">CONTROL 4 SISTEMAS</span>
    <span class="live-chip" id="live-chip">Central WhatsApp v0.3.0</span>
  </div>

  <div class="stage-wrap">
    <div class="desktop-titlebar">
      <div class="win-dots">
        <span class="win-dot" style="background:#ef4444"></span>
        <span class="win-dot" style="background:#f59e0b"></span>
        <span class="win-dot" style="background:#22c55e"></span>
      </div>
      <span>Central WhatsApp — Control4 Sistemas</span>
      <span style="width:42px"></span>
    </div>
    <div class="desktop-viewport">
      <div id="desktop-canvas" class="desktop-canvas">
        <div id="app">
          <aside id="sidebar">
            <header class="brand">
              <div class="brand-top">
                <h1>Central WhatsApp</h1>
                <span id="app-version" class="version-pill">v0.3.0</span>
                <span id="total-badge" class="badge">9</span>
              </div>
              <p>Control4 Sistemas · Ctrl+1..9 alterna</p>
            </header>

            <form id="add-form">
              <label for="session-name">Nome do número</label>
              <div class="row">
                <input id="session-name" type="text" value="Atendimento" readonly />
                <input id="session-color" type="color" value="#25d366" />
              </div>
              <button id="add-button" type="button">+ Adicionar número</button>
            </form>

            <nav id="session-nav">
              <ul id="session-list"></ul>
            </nav>

            <section class="controls-box">
              <label class="toggle-row">
                <input type="checkbox" checked />
                <span>Som ao chegar mensagem</span>
              </label>
              <div class="cache-row">
                <label>Teto cache/sessão (MB)</label>
                <input id="cache-limit" type="number" value="50" readonly />
                <button id="trim-cache-button" type="button">Limpar</button>
              </div>
              <div class="ram-row">
                <span>RAM total (app):</span>
                <strong id="ram-total">938 MB</strong>
              </div>
            </section>

            <footer class="sidebar-footer">
              <div class="footer-actions">
                <button id="reload-button" type="button">Recarregar ativa</button>
                <button id="about-button" type="button">Sobre</button>
              </div>
              <p class="hint">5 sessões · 5 ativas</p>
            </footer>
          </aside>

          <div id="sidebar-splitter" class="splitter">
            <span id="splitter-badge" class="splitter-badge" hidden>0</span>
            <button id="sidebar-toggle" class="splitter-toggle" type="button">‹</button>
          </div>

          <main id="main-pane">
            <div class="wa-shell">
              <div class="wa-chatlist">
                <div class="wa-chatlist-head">
                  <span id="wa-account-title">Vendas</span>
                  <span style="font-size:11px;color:#00a884;">WhatsApp Web</span>
                </div>
                <div class="wa-search">Pesquisar ou começar conversa</div>
                <div id="wa-chat-items"></div>
              </div>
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
      </div>
    </div>
  </div>

  <div class="hud-area">
    <div id="hud-pill" class="hud-pill visible"></div>
    <div class="feature-cards">
      <div id="fc-1" class="feature-card">💬 Todos os números oficiais em 1 janela</div>
      <div id="fc-2" class="feature-card">🔔 Nome, cor própria e badge em tempo real</div>
      <div id="fc-3" class="feature-card">⚡ Ctrl+1..9, divisória ajustável e barra recolhível</div>
    </div>
  </div>

  <div id="photo-1" class="photo-scene visible"></div>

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
        WhatsApp Web oficial · Badge em tempo real · Ctrl+1..9 · Divisória recolhível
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
    const TIMING = ${JSON.stringify(timing)};
    const BASE_SESSIONS = ${JSON.stringify(SESSIONS)};
    const BASE_CHATS = ${JSON.stringify(CHATS)};

    function renderApp({ activeId, sessions, extraMsg, collapsed, sidebarWidth, highlightSplitter, highlightSessionId, zoomSidebar }) {
      const appEl = document.getElementById('app');
      appEl.classList.toggle('sidebar-collapsed', !!collapsed);
      document.documentElement.style.setProperty('--sidebar-width', sidebarWidth + 'px');

      const splitterEl = document.getElementById('sidebar-splitter');
      splitterEl.classList.toggle('dragging', !!highlightSplitter);
      document.getElementById('sidebar-toggle').textContent = collapsed ? '›' : '‹';

      const canvas = document.getElementById('desktop-canvas');
      if (zoomSidebar) {
        canvas.style.transform = 'scale(0.95)';
      } else {
        canvas.style.transform = 'scale(0.7688)';
      }

      const totalUnread = sessions.reduce((acc, s) => acc + (s.sleeping ? 0 : s.unread), 0);
      const totalEl = document.getElementById('total-badge');
      totalEl.textContent = String(totalUnread);
      totalEl.hidden = totalUnread <= 0;

      const splitterBadge = document.getElementById('splitter-badge');
      if (collapsed && totalUnread > 0) {
        splitterBadge.hidden = false;
        splitterBadge.textContent = String(totalUnread);
      } else {
        splitterBadge.hidden = true;
      }

      const listEl = document.getElementById('session-list');
      listEl.innerHTML = sessions.map((s, idx) => {
        const shortcut = 'Ctrl+' + (idx + 1);
        const meta = shortcut + ' · ' + s.ram + ' MB';
        const isActive = s.id === activeId;
        const isHi = s.id === highlightSessionId;
        const cls = 'session-item' + (isActive ? ' active' : '') + (isHi ? ' highlight-ring' : '');
        const badge = s.unread > 0
          ? '<span class="badge session-badge">' + s.unread + '</span>'
          : '';
        return '<li class="' + cls + '">'
          + '<button type="button" class="session-main">'
          + '<span class="session-dot" style="background-color:' + s.color + '">'
          + '<span class="session-initials">' + s.initials + '</span>'
          + '</span>'
          + '<span class="session-label">' + s.name + '</span>'
          + badge
          + '</button>'
          + '<div class="session-meta-row">'
          + '<span class="session-meta">' + meta + '</span>'
          + '<span class="session-actions">'
          + '<button type="button" class="icon-btn ' + (s.pinned ? 'pinned' : '') + '">📌</button>'
          + '<button type="button" class="icon-btn">☾</button>'
          + '<button type="button" class="icon-btn">✎</button>'
          + '<button type="button" class="icon-btn session-remove">×</button>'
          + '</span></div></li>';
      }).join('');

      const chat = BASE_CHATS[activeId] || BASE_CHATS.s1;
      document.getElementById('wa-account-title').textContent = chat.label;
      const av = document.getElementById('wa-active-avatar');
      av.style.background = chat.selectedColor;
      av.textContent = chat.selectedInitials;
      document.getElementById('wa-active-name').textContent = chat.selectedName;
      document.getElementById('wa-active-sub').textContent = 'online · ' + chat.label.toLowerCase();

      const msgs = [...chat.messages];
      if (extraMsg && activeId === extraMsg.sessionId) {
        msgs.push(extraMsg.msg);
      }

      document.getElementById('wa-chat-items').innerHTML = [
        { name: chat.selectedName, init: chat.selectedInitials, col: chat.selectedColor, sub: msgs[msgs.length - 1].text, sel: true },
        { name: 'Ana Paula', init: 'AP', col: '#0284c7', sub: 'Combinado, fico aguardando!', sel: false },
        { name: 'Carlos Mendes', init: 'CM', col: '#9333ea', sub: 'Obrigado pelo retorno.', sel: false },
      ].map((c) => (
        '<div class="wa-chat-item' + (c.sel ? ' selected' : '') + '">'
        + '<div class="wa-avatar" style="background:' + c.col + ';width:30px;height:30px;font-size:11px;">' + c.init + '</div>'
        + '<div style="min-width:0;flex:1;">'
        + '<div style="font-weight:600;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + c.name + '</div>'
        + '<div style="font-size:11px;color:#8696a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + c.sub + '</div>'
        + '</div></div>'
      )).join('');

      document.getElementById('wa-messages').innerHTML = '<div class="wa-day">Hoje</div>' + msgs.map((m) =>
        '<div class="wa-msg ' + m.dir + '"><div>' + m.text + '</div><div class="wa-msg-meta"><span>' + m.time + '</span>'
        + (m.dir === 'out' ? '<span class="wa-ticks">✓✓</span>' : '') + '</div></div>'
      ).join('');
    }

    window.setTime = (t) => {
      const beats = TIMING.beats;
      let beat = beats[beats.length - 1];
      for (let i = 0; i < beats.length; i++) {
        const b = beats[i];
        const nextStart = i + 1 < beats.length ? beats[i + 1].start : TIMING.total_duration + 1;
        if (t >= b.start && t < nextStart) {
          beat = b;
          break;
        }
      }

      document.getElementById('subtitle-box').innerHTML = beat.subtitle;

      const isPresenterFull = beat.mode === 'fullscreen_presenter';
      const isClosing = beat.mode === 'closing';
      document.getElementById('photo-1').classList.toggle('visible', isPresenterFull);
      document.getElementById('closing-overlay').classList.toggle('visible', isClosing);

      if (beat.id === 'hook_15_abas') {
        document.getElementById('live-chip').textContent = 'Chega de 15 abas';
      } else if (beat.id === 'solucao_central') {
        document.getElementById('live-chip').textContent = 'Central WhatsApp v0.3.0';
      } else if (beat.id === 'badge_nome_cor') {
        document.getElementById('live-chip').textContent = 'Badge ao vivo · Cor própria';
      } else if (beat.id === 'ctrl_divisorias_recolher') {
        document.getElementById('live-chip').textContent = 'Ctrl+1..9 · Divisória recolhível';
      } else if (beat.id === 'uso_feliz') {
        document.getElementById('live-chip').textContent = 'Atendimento organizado';
      } else {
        document.getElementById('live-chip').textContent = 'Fale com a Juliana';
      }

      // Feature cards
      document.getElementById('fc-1').classList.toggle('active', beat.id === 'solucao_central');
      document.getElementById('fc-2').classList.toggle('active', beat.id === 'badge_nome_cor');
      document.getElementById('fc-3').classList.toggle('active', beat.id === 'ctrl_divisorias_recolher');

      // Closing CTA highlight right when Juliana is spoken
      const ctaStart = beat.start + (beat.dur * 0.45);
      document.getElementById('closing-cta-box').classList.toggle('highlight', isClosing && t >= ctaStart);

      // Deterministic app state based on exact time t
      const sessions = BASE_SESSIONS.map((s) => ({ ...s }));
      let activeId = 's1';
      let collapsed = false;
      let sidebarWidth = 240;
      let highlightSplitter = false;
      let highlightSessionId = null;
      let zoomSidebar = false;
      let hudHtml = '✨ <strong>5 números oficiais</strong> em 1 janela';
      let extraMsg = null;

      if (beat.id === 'badge_nome_cor') {
        const local = t - beat.start;
        zoomSidebar = true;
        if (local < 2.3) {
          highlightSessionId = 's4';
          hudHtml = '🎨 <strong>Nome e cor própria</strong> por conta';
        } else {
          sessions[3].unread = 4; // Loja 1 badge jumps from 2 -> 4!
          highlightSessionId = 's4';
          hudHtml = '🔔 <strong>+2 mensagens</strong> em <strong>Loja 1</strong>';
          extraMsg = { sessionId: 's4', msg: { dir: 'in', text: 'Estou chegando agora para retirar!', time: '10:23' } };
        }
      } else if (beat.id === 'ctrl_divisorias_recolher') {
        const local = t - beat.start;
        sessions[3].unread = 4;
        extraMsg = { sessionId: 's4', msg: { dir: 'in', text: 'Estou chegando agora para retirar!', time: '10:23' } };
        if (local < 1.5) {
          activeId = 's4';
          hudHtml = '<span class="kbd-chip">Ctrl + 4</span> Abriu <strong>Loja 1</strong>';
        } else if (local < 2.9) {
          activeId = 's2';
          hudHtml = '<span class="kbd-chip">Ctrl + 2</span> Abriu <strong>Suporte</strong>';
        } else if (local < 4.8) {
          // Drag splitter wider smoothly
          activeId = 's2';
          const p = (local - 2.9) / 1.9;
          sidebarWidth = Math.round(240 + 70 * Math.sin(p * Math.PI));
          highlightSplitter = true;
          hudHtml = '↔ <strong>Divisória arrastável</strong> salva seu tamanho';
        } else {
          // Collapse sidebar showing icons + initials + badges!
          activeId = 's1';
          collapsed = true;
          highlightSplitter = true;
          hudHtml = '‹ <strong>Barra recolhida</strong> com ícones e badges';
        }
      }

      document.getElementById('hud-pill').innerHTML = hudHtml;

      renderApp({
        activeId,
        sessions,
        extraMsg,
        collapsed,
        sidebarWidth,
        highlightSplitter,
        highlightSessionId,
        zoomSidebar,
      });
    };

    window.setTime(0);
  </script>
</body>
</html>`;
}

async function run() {
  const width = 720;
  const height = 1280;
  const outRaw = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-vertical-raw.mp4');

  const ffmpegRaw = spawn('ffmpeg', [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-r', String(FPS),
    '-i', '-',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-an',
    outRaw,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });

  let ffmpegErr = '';
  ffmpegRaw.stderr.on('data', (d) => { ffmpegErr += d.toString(); });

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.setContent(buildHtml());

    for (let f = 0; f < TOTAL_FRAMES; f++) {
      const t = f / FPS;
      await page.evaluate((time) => window.setTime(time), t);
      const pngBuf = await page.screenshot({ type: 'png' });
      if (!ffmpegRaw.stdin.write(pngBuf)) {
        await new Promise((r) => ffmpegRaw.stdin.once('drain', r));
      }
    }
    await context.close();
  } finally {
    await browser.close();
  }

  ffmpegRaw.stdin.end();
  const exitCode = await new Promise((resolve) => ffmpegRaw.on('close', resolve));
  if (exitCode !== 0) {
    throw new Error(`ffmpeg raw failed (${exitCode}): ${ffmpegErr}`);
  }

  const outFinal = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-vertical-final.mp4');
  const presenterFull = path.join(factoryDir, '_tmp_presenter_full.mp4');
  const presenterPip = path.join(factoryDir, '_tmp_presenter_pip.mp4');
  const pipMask = path.join(factoryDir, '_tmp_pip_mask.png');
  const pipBorder = path.join(factoryDir, '_tmp_pip_border.png');
  const narrationMp3 = path.join(factoryDir, 'cw-divulgacao-central-whatsapp-narration.mp3');

  const tAppStart = timing.beats[1].start.toFixed(3);
  const tAppEnd = timing.beats[4].start.toFixed(3);
  const tCloseStart = timing.beats[5].start.toFixed(3);
  const tEnd = TOTAL_DURATION.toFixed(3);

  const filterComplex = [
    '[1:v]colorkey=0xFF00FF:0.18:0.04[ui]',
    '[0:v][ui]overlay=0:0:shortest=1[with_ui]',
    '[2:v][3:v]alphamerge[pip_alpha]',
    '[pip_alpha][4:v]overlay=0:0[pip_card]',
    '[pip_card]split=2[pip_a][pip_b]',
    `[with_ui][pip_a]overlay=478:840:enable='between(t,${tAppStart},${tAppEnd})'[with_pip1]`,
    `[with_pip1][pip_b]overlay=248:76:enable='between(t,${tCloseStart},${tEnd})'[vout]`,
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

  const durRaw = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outRaw], { encoding: 'utf8' }).trim();
  const durFinal = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outFinal], { encoding: 'utf8' }).trim();
  const durAudio = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', narrationMp3], { encoding: 'utf8' }).trim();

  console.log(JSON.stringify({ ok: true, raw: outRaw, final: outFinal, durRaw, durAudio, durFinal, totalFrames: TOTAL_FRAMES }));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
