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
const tmpVideoDir = path.join(factoryDir, '_tmp_cw_shorts');
fs.mkdirSync(factoryDir, { recursive: true });
fs.mkdirSync(tmpVideoDir, { recursive: true });

const EXTRA_CSS = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: #041e2b;
    color: #f8fafc;
    font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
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

  .badge-pulse { animation: pulsePop 0.6s ease; }
  @keyframes pulsePop {
    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(20, 184, 166, 0.85); }
    50% { transform: scale(1.32); box-shadow: 0 0 0 8px rgba(20, 184, 166, 0); }
    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(20, 184, 166, 0); }
  }
  .session-item.dragging-sim {
    border-color: #2dd4bf !important;
    box-shadow: 0 0 0 2px rgba(45, 212, 191, 0.45), 0 10px 24px rgba(0, 0, 0, 0.45);
    transform: scale(1.03);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }

  .hook-banner {
    position: fixed;
    top: 14px;
    left: 16px;
    right: 16px;
    z-index: 45;
    background: linear-gradient(135deg, rgba(4, 30, 43, 0.96), rgba(8, 47, 73, 0.96));
    border: 1.5px solid rgba(45, 212, 191, 0.65);
    border-radius: 14px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5);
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
    font-size: 15px;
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
    z-index: 50;
    display: flex;
    justify-content: center;
    padding: 0 22px;
    pointer-events: none;
  }
  .subtitle-box {
    background: rgba(4, 30, 43, 0.94);
    border: 1px solid rgba(45, 212, 191, 0.55);
    color: #f8fafc;
    padding: 12px 18px;
    border-radius: 14px;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
    max-width: 94%;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
    line-height: 1.35;
  }
  .subtitle-box strong { color: #2dd4bf; }

  .closing-overlay {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: radial-gradient(circle at top right, rgba(20, 184, 166, 0.25), transparent 55%),
                linear-gradient(145deg, #041e2b 0%, #082f49 65%, #0c4a6e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.4s ease;
  }
  .closing-overlay.visible { opacity: 1; }
  .closing-card {
    width: 100%;
    max-width: 640px;
    border-radius: 22px;
    border: 2px solid rgba(45, 212, 191, 0.55);
    background: rgba(4, 30, 43, 0.92);
    padding: 34px 26px;
    text-align: center;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  }
  .closing-eyebrow {
    display: inline-block;
    font-family: ui-monospace, monospace;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #2dd4bf;
    background: rgba(20, 184, 166, 0.16);
    border: 1px solid rgba(45, 212, 191, 0.4);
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
    border: 1px solid rgba(45, 212, 191, 0.42);
    border-radius: 16px;
    padding: 14px 22px;
  }
  .closing-price-item { display: flex; flex-direction: column; align-items: center; }
  .closing-price-val { font-size: 30px; font-weight: 800; color: #2dd4bf; line-height: 1; }
  .closing-price-lbl { font-size: 12px; color: #cbd5e1; margin-top: 4px; }
  .closing-plus { font-size: 24px; font-weight: 700; color: #94a3b8; }
  .closing-bullets { margin: 12px 0 20px; font-size: 14px; color: #cbd5e1; }
  .closing-link {
    display: inline-block;
    background: #14b8a6;
    color: #041e2b;
    font-family: ui-monospace, monospace;
    font-size: 14.5px;
    font-weight: 800;
    padding: 12px 20px;
    border-radius: 12px;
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

const DEFAULT_SESSIONS = [
  { id: 's1', name: 'Vendas', color: '#25d366', unread: 4, ram: 168, pinned: true, sleeping: false },
  { id: 's2', name: 'Suporte', color: '#38bdf8', unread: 2, ram: 154, pinned: false, sleeping: false },
  { id: 's3', name: 'Financeiro', color: '#f59e0b', unread: 0, ram: 142, pinned: false, sleeping: false },
  { id: 's4', name: 'Loja 1', color: '#a855f7', unread: 7, ram: 176, pinned: false, sleeping: false },
  { id: 's5', name: 'Loja 2', color: '#ec4899', unread: 1, ram: 138, pinned: false, sleeping: false },
];

const DEFAULT_CHATS = {
  s1: {
    label: 'Vendas',
    selectedName: 'Mariana Costa',
    selectedInitials: 'MC',
    selectedColor: '#059669',
    messages: [
      { dir: 'in', text: 'Olá! Qual o valor do kit com 10 unidades e o prazo?', time: '10:14' },
      { dir: 'out', text: 'Olá, Mariana! O kit sai por R$ 490,00 com entrega em 3 dias úteis.', time: '10:15' },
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
    ],
  },
};

const SCENARIOS = {
  'cw-short-01-varias-abas': {
    pill: 'Control 4 Sistemas',
    hook: 'Chega de 10 abas de WhatsApp',
    sub1: 'Abrir vários navegadores trava o PC e mistura conversas.',
    sub2: 'Na <strong>Central Multi-WhatsApp</strong>, todos os números ficam em <strong>1 janela</strong>.',
    sub3: 'Cada setor com sessão isolada, cor própria e resposta rápida.',
    sub4: 'Ative hoje: <strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br',
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.showHud('✨ 5 números em <strong>1 janela</strong> no Windows');
        window.bumpUnread('s2', 1);
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.showHud('<span class="kbd-chip">Ctrl + 4</span> Abrindo <strong>Loja 1</strong>');
        window.switchSession('s4');
      });
      await page.waitForTimeout(4300);
    },
  },
  'cw-short-02-mensagem-perdida': {
    pill: 'Zero Cliente Esperando',
    hook: 'Nunca mais perca mensagem',
    sub1: 'Cliente mandou mensagem em outro número e ninguém viu?',
    sub2: 'A Central alerta com <strong>badge vermelho</strong> e som em tempo real.',
    sub3: 'Veja todas as pendências no topo sem trocar de janela.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    action: async (page) => {
      await page.waitForTimeout(3200);
      await page.evaluate(() => {
        window.bumpUnread('s4', 2);
        window.showHud('🔔 +2 mensagens em <strong>Loja 1</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s4');
        window.showHud('✅ Respondendo <strong>Loja 1</strong> na hora');
      });
      await page.waitForTimeout(4500);
    },
  },
  'cw-short-03-badge-tempo-real': {
    pill: 'Alertas ao Vivo',
    hook: 'Badge em tempo real por número',
    sub1: 'Saiba exatamente quantos clientes aguardam em cada setor.',
    sub2: 'Contador individual e <strong>soma total no topo</strong> em tempo real.',
    sub3: 'Atenda primeiro quem tem mais urgência sem procurar abas.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    action: async (page) => {
      await page.waitForTimeout(3000);
      await page.evaluate(() => {
        window.bumpUnread('s2', 2);
        window.showHud('🔴 <strong>Suporte</strong> +2 · Total atualizado');
      });
      await page.waitForTimeout(3800);
      await page.evaluate(() => {
        window.bumpUnread('s5', 3);
        window.showHud('🔴 <strong>Loja 2</strong> +3 · Soma ao vivo no topo');
      });
      await page.waitForTimeout(4800);
    },
  },
  'cw-short-04-nome-cor-numero': {
    pill: 'Organização Visual',
    hook: 'Nome e cor para cada número',
    sub1: 'Confundiu o WhatsApp pessoal com o da loja ou financeiro?',
    sub2: 'Defina <strong>nome e cor exclusiva</strong> para cada chip conectado.',
    sub3: 'Identifique Vendas, Suporte e Filiais só de bater o olho.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    action: async (page) => {
      await page.waitForTimeout(3200);
      await page.evaluate(() => {
        window.showHud('🎨 Verde: <strong>Vendas</strong> · Azul: <strong>Suporte</strong>');
        window.switchSession('s2');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.showHud('🎨 Roxo: <strong>Loja 1</strong> · Âmbar: <strong>Financeiro</strong>');
        window.switchSession('s4');
      });
      await page.waitForTimeout(4500);
    },
  },
  'cw-short-05-ctrl-1-a-9': {
    pill: 'Atalhos Rápidos',
    hook: 'Troque com Ctrl+1 até Ctrl+9',
    sub1: 'Pare de caçar conversa com o mouse no meio do atendimento.',
    sub2: 'Use <strong>Ctrl+1 a Ctrl+9</strong> para alternar números em milissegundos.',
    sub3: 'Produtividade máxima para quem atende vários chips por dia.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    action: async (page) => {
      await page.waitForTimeout(3000);
      await page.evaluate(() => {
        window.showHud('<span class="kbd-chip">Ctrl + 4</span> Abrindo <strong>Loja 1</strong>');
        window.switchSession('s4');
      });
      await page.waitForTimeout(3000);
      await page.evaluate(() => {
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Abrindo <strong>Suporte</strong>');
        window.switchSession('s2');
      });
      await page.waitForTimeout(3000);
      await page.evaluate(() => {
        window.showHud('<span class="kbd-chip">Ctrl + 1</span> Voltando para <strong>Vendas</strong>');
        window.switchSession('s1');
      });
      await page.waitForTimeout(3000);
    },
  },
  'cw-short-06-reordenar-arrastando': {
    pill: 'Sua Ordem',
    hook: 'Fixe e reordene arrastando',
    sub1: 'Quer deixar os números principais sempre no topo da lista?',
    sub2: 'Fixe com 1 clique ou <strong>reordene arrastando</strong> na barra lateral.',
    sub3: 'Os atalhos Ctrl+1..9 acompanham sua nova ordem na hora.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    action: async (page) => {
      await page.waitForTimeout(3200);
      await page.evaluate(() => {
        window.highlightDrag('s4', true);
        window.showHud('↕️ Arrastando <strong>Loja 1</strong> para o topo...');
      });
      await page.waitForTimeout(3200);
      await page.evaluate(() => {
        window.moveSessionToTop('s4');
        window.showHud('📌 <strong>Loja 1</strong> agora é Ctrl+1');
      });
      await page.waitForTimeout(5400);
    },
  },
  'cw-short-07-oficial-sem-ban': {
    pill: 'WhatsApp Oficial',
    hook: 'Sem risco de banimento',
    sub1: 'Medo de ferramentas piratas bloquearem o número da sua empresa?',
    sub2: 'A Central roda o <strong>WhatsApp Web oficial</strong> em sessões isoladas.',
    sub3: 'Zero automação invasiva. Tudo salvo localmente no seu Windows.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    action: async (page) => {
      await page.waitForTimeout(3400);
      await page.evaluate(() => {
        window.showHud('🛡️ WhatsApp Web <strong>oficial</strong> · Sessões isoladas');
        window.switchSession('s2');
      });
      await page.waitForTimeout(4400);
      await page.evaluate(() => {
        window.showHud('🔒 Dados e logins salvos <strong>localmente</strong>');
        window.switchSession('s1');
      });
      await page.waitForTimeout(4200);
    },
  },
  'cw-short-08-preco-transparente': {
    pill: 'Preço Transparente',
    hook: 'R$ 147 + R$ 47/mês sem surpresa',
    sub1: 'Chega de pagar caro por atendente ou taxa por mensagem.',
    sub2: 'Ativação única de <strong>R$ 147 + R$ 47/mês</strong> (ou R$ 697 por 12 meses).',
    sub3: 'Vários números no mesmo Windows com suporte e atualizações.',
    sub4: 'Acesse agora: <strong>control4sistemas.com.br/central-whatsapp</strong>',
    action: async (page) => {
      await page.waitForTimeout(3400);
      await page.evaluate(() => {
        window.showHud('💎 <strong>R$ 147</strong> ativação + <strong>R$ 47/mês</strong>');
        window.switchSession('s4');
      });
      await page.waitForTimeout(4400);
      await page.evaluate(() => {
        window.showHud('📅 Ou plano anual <strong>R$ 697</strong> (12 meses)');
        window.switchSession('s1');
      });
      await page.waitForTimeout(4200);
    },
  },
  'cw-short-09-teste-pratico': {
    pill: 'Leve no Windows',
    hook: 'Economize RAM com 1 clique',
    sub1: 'Computador lento com vários WhatsApps abertos ao mesmo tempo?',
    sub2: 'Coloque números ociosos em <strong>modo espera</strong> e economize RAM.',
    sub3: 'Quando precisar, acorde a sessão em 1 clique sem perder login.',
    sub4: 'Teste na prática: <strong>control4sistemas.com.br/central-whatsapp</strong>',
    action: async (page) => {
      await page.waitForTimeout(3400);
      await page.evaluate(() => {
        window.toggleSleep('s3', true);
        window.toggleSleep('s5', true);
        window.showHud('☾ <strong>Financeiro</strong> e <strong>Loja 2</strong> em espera · RAM livre');
      });
      await page.waitForTimeout(4500);
      await page.evaluate(() => {
        window.toggleSleep('s3', false);
        window.showHud('☀ <strong>Financeiro</strong> acordado sem perder login');
      });
      await page.waitForTimeout(4200);
    },
  },
  'cw-short-10-nicho-loja': {
    pill: 'Para Lojas',
    hook: 'Várias lojas em 1 tela',
    sub1: 'Tem loja física, e-commerce ou filiais com vários números?',
    sub2: 'Centralize <strong>Loja Centro, Shopping, SAC e Caixa</strong> em 1 janela.',
    sub3: 'Responda clientes mais rápido sem misturar estoque ou pedidos.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    sessions: [
      { id: 's1', name: 'Loja Centro', color: '#25d366', unread: 5, ram: 172, pinned: true, sleeping: false },
      { id: 's2', name: 'Loja Shopping', color: '#a855f7', unread: 3, ram: 160, pinned: false, sleeping: false },
      { id: 's3', name: 'Trocas & SAC', color: '#38bdf8', unread: 2, ram: 145, pinned: false, sleeping: false },
      { id: 's4', name: 'Caixa Pix', color: '#f59e0b', unread: 1, ram: 138, pinned: false, sleeping: false },
    ],
    chats: {
      s1: {
        label: 'Loja Centro',
        selectedName: 'Camila Duarte',
        selectedInitials: 'CD',
        selectedColor: '#059669',
        messages: [
          { dir: 'in', text: 'Oi! Tem a jaqueta preta tamanho M na Loja Centro?', time: '14:12' },
          { dir: 'out', text: 'Temos sim, Camila! Separei 1 unidade no balcão para você.', time: '14:13' },
        ],
      },
      s2: {
        label: 'Loja Shopping',
        selectedName: 'Thiago Rocha',
        selectedInitials: 'TR',
        selectedColor: '#9333ea',
        messages: [
          { dir: 'in', text: 'Consigo trocar o presente hoje até as 21h no Shopping?', time: '14:18' },
          { dir: 'out', text: 'Sim! Nossa loja do Shopping funciona até as 22h hoje.', time: '14:19' },
        ],
      },
    },
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.bumpUnread('s2', 1);
        window.showHud('🛍️ Nova mensagem em <strong>Loja Shopping</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s2');
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Atendendo <strong>Loja Shopping</strong>');
      });
      await page.waitForTimeout(4300);
    },
  },
  'cw-short-11-nicho-delivery': {
    pill: 'Para Delivery',
    hook: 'Delivery sem perder pedido',
    sub1: 'Horário de pico no delivery e mensagem ficando sem resposta?',
    sub2: 'Separe <strong>Pedidos, Balcão, Retirada e Entregas</strong> em 1 tela.',
    sub3: 'Badges ao vivo mostram cada pedido novo na hora certa.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    sessions: [
      { id: 's1', name: 'Pedidos Whats', color: '#25d366', unread: 6, ram: 174, pinned: true, sleeping: false },
      { id: 's2', name: 'Balcão', color: '#f59e0b', unread: 2, ram: 152, pinned: false, sleeping: false },
      { id: 's3', name: 'Retirada', color: '#38bdf8', unread: 1, ram: 140, pinned: false, sleeping: false },
      { id: 's4', name: 'Entregadores', color: '#ec4899', unread: 3, ram: 148, pinned: false, sleeping: false },
    ],
    chats: {
      s1: {
        label: 'Pedidos Whats',
        selectedName: 'Gabriel Martins',
        selectedInitials: 'GM',
        selectedColor: '#059669',
        messages: [
          { dir: 'in', text: 'Boa noite! Quero 2 combos artesanais com entrega na Rua das Flores.', time: '19:42' },
          { dir: 'out', text: 'Pedido anotado, Gabriel! Sai em 25 min. Chave Pix enviada!', time: '19:43' },
        ],
      },
      s2: {
        label: 'Balcão',
        selectedName: 'Patrícia Alves',
        selectedInitials: 'PA',
        selectedColor: '#d97706',
        messages: [
          { dir: 'in', text: 'Já posso passar para retirar a pizza meio a meio?', time: '19:45' },
          { dir: 'out', text: 'Acabou de sair do forno, Patrícia! Pode vir retirar.', time: '19:46' },
        ],
      },
    },
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.bumpUnread('s1', 2);
        window.showHud('🍔 +2 pedidos novos em <strong>Pedidos Whats</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s2');
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Conferindo <strong>Balcão</strong>');
      });
      await page.waitForTimeout(4300);
    },
  },
  'cw-short-12-nicho-clinica': {
    pill: 'Para Clínicas',
    hook: 'Clínica organizada no WhatsApp',
    sub1: 'Recepção, agendamentos e convênios em celulares separados?',
    sub2: 'Reúna <strong>Recepção, Agenda, Convênios e Exames</strong> em 1 janela.',
    sub3: 'Atendimento ágil para pacientes com total privacidade local.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    sessions: [
      { id: 's1', name: 'Recepção', color: '#25d366', unread: 4, ram: 165, pinned: true, sleeping: false },
      { id: 's2', name: 'Agendamentos', color: '#38bdf8', unread: 5, ram: 158, pinned: false, sleeping: false },
      { id: 's3', name: 'Convênios', color: '#a855f7', unread: 1, ram: 144, pinned: false, sleeping: false },
      { id: 's4', name: 'Exames', color: '#f59e0b', unread: 2, ram: 139, pinned: false, sleeping: false },
    ],
    chats: {
      s1: {
        label: 'Recepção',
        selectedName: 'Helena Souza',
        selectedInitials: 'HS',
        selectedColor: '#059669',
        messages: [
          { dir: 'in', text: 'Bom dia! Gostaria de confirmar meu retorno amanhã às 9h.', time: '08:30' },
          { dir: 'out', text: 'Confirmado, Helena! Chegue 10 minutinhos antes com documento.', time: '08:31' },
        ],
      },
      s2: {
        label: 'Agendamentos',
        selectedName: 'Dr. Marcos · Triagem',
        selectedInitials: 'DM',
        selectedColor: '#0284c7',
        messages: [
          { dir: 'in', text: 'Tem horário disponível na sexta de manhã para avaliação?', time: '08:35' },
          { dir: 'out', text: 'Temos às 10h30! Posso reservar para você?', time: '08:36' },
        ],
      },
    },
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.bumpUnread('s2', 1);
        window.showHud('🩺 Novo paciente em <strong>Agendamentos</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s2');
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Abrindo <strong>Agendamentos</strong>');
      });
      await page.waitForTimeout(4300);
    },
  },
  'cw-short-13-nicho-salao': {
    pill: 'Salão & Barbearia',
    hook: 'Salão com agenda sem furo',
    sub1: 'Clientes chamando no WhatsApp do salão e da estética ao mesmo tempo?',
    sub2: 'Organize <strong>Cabelo, Manicure, Noivas e Financeiro</strong> por cor.',
    sub3: 'Confirme horários em segundos sem perder nenhuma cliente.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    sessions: [
      { id: 's1', name: 'Agenda Cabelo', color: '#ec4899', unread: 4, ram: 162, pinned: true, sleeping: false },
      { id: 's2', name: 'Manicure & Spa', color: '#a855f7', unread: 3, ram: 150, pinned: false, sleeping: false },
      { id: 's3', name: 'Noivas', color: '#f59e0b', unread: 1, ram: 141, pinned: false, sleeping: false },
      { id: 's4', name: 'Financeiro', color: '#25d366', unread: 0, ram: 135, pinned: false, sleeping: false },
    ],
    chats: {
      s1: {
        label: 'Agenda Cabelo',
        selectedName: 'Beatriz Nogueira',
        selectedInitials: 'BN',
        selectedColor: '#db2777',
        messages: [
          { dir: 'in', text: 'Oi! Tem vaga para escova e hidratação sábado às 14h?', time: '11:10' },
          { dir: 'out', text: 'Temos sim, Beatriz! Reservei às 14h com a Carla.', time: '11:11' },
        ],
      },
      s2: {
        label: 'Manicure & Spa',
        selectedName: 'Larissa Gomes',
        selectedInitials: 'LG',
        selectedColor: '#9333ea',
        messages: [
          { dir: 'in', text: 'Quero agendar pé e mão para quinta à tarde!', time: '11:14' },
          { dir: 'out', text: 'Perfeito, Larissa! Tenho às 15h ou 16h30, qual prefere?', time: '11:15' },
        ],
      },
    },
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.bumpUnread('s2', 1);
        window.showHud('💇‍♀️ Nova cliente em <strong>Manicure &amp; Spa</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s2');
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Respondendo <strong>Manicure &amp; Spa</strong>');
      });
      await page.waitForTimeout(4300);
    },
  },
  'cw-short-14-nicho-oficina': {
    pill: 'Para Oficinas',
    hook: 'Oficina sem orçamento perdido',
    sub1: 'Orçamento de peças, pátio e entrega misturados num só WhatsApp?',
    sub2: 'Separe <strong>Orçamentos, Peças, Pátio e Entrega</strong> em 1 janela.',
    sub3: 'Aprove serviços mais rápido e avise o cliente quando o carro ficar pronto.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    sessions: [
      { id: 's1', name: 'Orçamentos', color: '#25d366', unread: 5, ram: 169, pinned: true, sleeping: false },
      { id: 's2', name: 'Peças', color: '#f59e0b', unread: 2, ram: 151, pinned: false, sleeping: false },
      { id: 's3', name: 'Pátio & Box', color: '#38bdf8', unread: 1, ram: 144, pinned: false, sleeping: false },
      { id: 's4', name: 'Entrega Carro', color: '#a855f7', unread: 2, ram: 139, pinned: false, sleeping: false },
    ],
    chats: {
      s1: {
        label: 'Orçamentos',
        selectedName: 'Rodrigo Ribeiro',
        selectedInitials: 'RR',
        selectedColor: '#059669',
        messages: [
          { dir: 'in', text: 'Bom dia! Ficou pronto o orçamento da revisão do Onix?', time: '09:40' },
          { dir: 'out', text: 'Sim, Rodrigo! Troca de óleo + pastilhas: R$ 580. Posso liberar?', time: '09:41' },
        ],
      },
      s2: {
        label: 'Peças',
        selectedName: 'Auto Peças Central',
        selectedInitials: 'AP',
        selectedColor: '#d97706',
        messages: [
          { dir: 'in', text: 'O kit embreagem saiu para entrega agora às 9h45.', time: '09:46' },
          { dir: 'out', text: 'Show! Assim que chegar já colocamos no Box 2.', time: '09:47' },
        ],
      },
    },
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.bumpUnread('s2', 1);
        window.showHud('🔧 Retorno de fornecedor em <strong>Peças</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s2');
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Conferindo <strong>Peças</strong>');
      });
      await page.waitForTimeout(4300);
    },
  },
  'cw-short-15-nicho-vendas': {
    pill: 'Time Comercial',
    hook: 'Vendas rápidas no WhatsApp',
    sub1: 'Sua equipe comercial perde vendas por demora ao trocar de conta?',
    sub2: 'Centralize <strong>Pré-Venda, Fechamento, VIP e Pós-Venda</strong>.',
    sub3: 'Atalhos Ctrl+1..9 e badges ao vivo para fechar muito mais.',
    sub4: '<strong>R$ 147 + R$ 47/mês</strong> · control4sistemas.com.br/central-whatsapp',
    sessions: [
      { id: 's1', name: 'Pré-Venda', color: '#38bdf8', unread: 6, ram: 171, pinned: true, sleeping: false },
      { id: 's2', name: 'Fechamento', color: '#25d366', unread: 4, ram: 164, pinned: false, sleeping: false },
      { id: 's3', name: 'Carteira VIP', color: '#f59e0b', unread: 2, ram: 149, pinned: false, sleeping: false },
      { id: 's4', name: 'Pós-Venda', color: '#a855f7', unread: 1, ram: 141, pinned: false, sleeping: false },
    ],
    chats: {
      s1: {
        label: 'Pré-Venda',
        selectedName: 'Eduardo Lima',
        selectedInitials: 'EL',
        selectedColor: '#0284c7',
        messages: [
          { dir: 'in', text: 'Quero cotar 25 licenças para minha equipe ainda este mês.', time: '15:02' },
          { dir: 'out', text: 'Excelente, Eduardo! Vou te passar para o Fechamento com condição especial.', time: '15:03' },
        ],
      },
      s2: {
        label: 'Fechamento',
        selectedName: 'Vanessa Prado',
        selectedInitials: 'VP',
        selectedColor: '#059669',
        messages: [
          { dir: 'in', text: 'Recebi a proposta! Pode mandar o link para ativarmos hoje?', time: '15:05' },
          { dir: 'out', text: 'Enviado, Vanessa! Assim que ativar já liberamos seu acesso.', time: '15:06' },
        ],
      },
    },
    action: async (page) => {
      await page.waitForTimeout(3500);
      await page.evaluate(() => {
        window.bumpUnread('s2', 1);
        window.showHud('🚀 Lead quente em <strong>Fechamento</strong>');
      });
      await page.waitForTimeout(4200);
      await page.evaluate(() => {
        window.switchSession('s2');
        window.showHud('<span class="kbd-chip">Ctrl + 2</span> Fechando venda agora');
      });
      await page.waitForTimeout(4300);
    },
  },
};

function buildHtml(scenario) {
  const sessions = scenario.sessions || DEFAULT_SESSIONS;
  const chats = scenario.chats || DEFAULT_CHATS;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <style>${stylesCss}\n${EXTRA_CSS}</style>
</head>
<body class="vertical">
  <div class="hook-banner">
    <span class="hook-pill">${scenario.pill}</span>
    <span class="hook-text">${scenario.hook}</span>
  </div>

  <div id="app">
    <aside id="sidebar">
      <header class="brand">
        <div class="brand-top">
          <h1>Central WhatsApp</h1>
          <span id="app-version" class="version-pill">v0.3.0</span>
          <span id="total-badge" class="badge">14</span>
        </div>
        <p>Control 4 Sistemas · Ctrl+1..9 alterna</p>
      </header>

      <nav id="session-nav">
        <ul id="session-list"></ul>
      </nav>

      <section class="controls-box">
        <label class="toggle-row">
          <input id="sound-toggle" type="checkbox" checked />
          <span>Som ao chegar mensagem</span>
        </label>
        <div class="ram-row">
          <span>RAM total (app):</span>
          <strong id="ram-total">780 MB</strong>
        </div>
      </section>
    </aside>

    <main id="main-pane">
      <div class="wa-shell">
        <div class="wa-thread">
          <div class="wa-thread-header">
            <div id="wa-active-avatar" class="wa-avatar" style="background:#059669">MC</div>
            <div>
              <div id="wa-active-name" style="font-weight:600;font-size:13.5px">Mariana Costa</div>
              <div id="wa-active-sub" class="wa-thread-sub">online · atendimento</div>
            </div>
          </div>
          <div id="wa-messages" class="wa-messages"></div>
          <div class="wa-composer">
            <div class="wa-input">Digite uma mensagem</div>
            <div class="wa-send">Enviar</div>
          </div>
        </div>
      </div>
    </main>
  </div>

  <div id="hud-pill" class="hud-pill"></div>

  <div class="subtitle-wrap">
    <div id="subtitle-box" class="subtitle-box"></div>
  </div>

  <div id="closing-overlay" class="closing-overlay">
    <div class="closing-card">
      <div class="closing-eyebrow">Central Multi-WhatsApp · Control 4 Sistemas</div>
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
        WhatsApp Web oficial · Zero banimento · Dados locais no Windows
      </div>
      <div class="closing-link">control4sistemas.com.br/central-whatsapp</div>
    </div>
  </div>

  <script>
    const state = {
      activeId: 's1',
      dragId: null,
      sessions: ${JSON.stringify(sessions)},
      chatsBySession: ${JSON.stringify(chats)},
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
        const meta = s.sleeping ? shortcut + ' · em espera' : shortcut + ' · ' + s.ram + ' MB';
        const cls = 'session-item'
          + (s.id === state.activeId ? ' active' : '')
          + (s.sleeping ? ' sleeping' : '')
          + (s.id === state.dragId ? ' dragging-sim' : '');
        const badge = !s.sleeping && s.unread > 0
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
          + '<button type="button" class="icon-btn">' + (s.sleeping ? '☀' : '☾') + '</button>'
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
    window.toggleSleep = (id, sleeping) => {
      const s = state.sessions.find((x) => x.id === id);
      if (s) s.sleeping = sleeping;
      renderAll();
    };
    window.highlightDrag = (id, on) => {
      state.dragId = on ? id : null;
      renderAll();
    };
    window.moveSessionToTop = (id) => {
      const idx = state.sessions.findIndex((x) => x.id === id);
      if (idx > 0) {
        const [item] = state.sessions.splice(idx, 1);
        item.pinned = true;
        state.sessions.unshift(item);
      }
      state.dragId = null;
      state.activeId = id;
      renderAll();
    };
    window.showClosing = () => {
      document.getElementById('closing-overlay').classList.add('visible');
    };

    renderAll();
  </script>
</body>
</html>`;
}

function parseArgs(argv) {
  const args = { all: false, slug: null };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--slug' && argv[i + 1]) args.slug = argv[++i];
    if (argv[i] === '--all') args.all = true;
  }
  return args;
}

async function recordSlug(browser, slug) {
  const scenario = SCENARIOS[slug];
  if (!scenario) throw new Error(`Slug desconhecido: ${slug}`);

  const width = 720;
  const height = 1280;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    recordVideo: { dir: tmpVideoDir, size: { width, height } },
  });
  const page = await context.newPage();
  await page.setContent(buildHtml(scenario));

  await page.evaluate((h) => window.setSubtitle(h), scenario.sub1);
  await page.waitForTimeout(3500);

  await page.evaluate((h) => window.setSubtitle(h), scenario.sub2);
  await scenario.action(page);

  await page.evaluate((h) => window.setSubtitle(h), scenario.sub3);
  await page.waitForTimeout(4200);

  await page.evaluate((h) => {
    window.hideHud();
    window.setSubtitle(h);
    window.showClosing();
  }, scenario.sub4);
  await page.waitForTimeout(5000);

  const videoPath = await page.video().path();
  await context.close();

  const outMp4 = path.join(factoryDir, `${slug}-vertical-raw.mp4`);
  execFileSync('ffmpeg', [
    '-y',
    '-i', videoPath,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '21',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    '-an',
    outMp4,
  ], { stdio: 'pipe' });
  fs.unlinkSync(videoPath);

  return {
    slug,
    vertical_raw: `preview/factory/${slug}-vertical-raw.mp4`,
  };
}

const args = parseArgs(process.argv);
const targets = args.all ? Object.keys(SCENARIOS) : (args.slug ? [args.slug] : []);
if (!targets.length) {
  console.error('Uso: node scripts/record-central-whatsapp-shorts.mjs --slug <id> | --all');
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
try {
  const results = [];
  for (const slug of targets) {
    const info = await recordSlug(browser, slug);
    results.push(info);
    console.log(JSON.stringify(info));
  }
} finally {
  await browser.close();
  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
}
