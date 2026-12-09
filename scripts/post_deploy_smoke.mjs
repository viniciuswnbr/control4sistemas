import { chromium } from 'playwright';

const BASE_URL = (process.env.SMOKE_BASE_URL || 'https://www.control4sistemas.com.br').replace(/\/+$/, '');

const CORE_ROUTES = [
  '/',
  '/testar',
  '/ativar',
  '/loja-ativa',
  '/sistema-por-audio',
  '/demo-crm-estamparia',
  '/demo-controle-revendas',
  '/calculadora-preco-venda',
  '/gerador-link-whatsapp',
  '/placa-pix',
  '/orcamento-express',
  '/calc-pro',
  '/cofre-whatsapp',
  '/crm-express',
  '/estoque-express',
  '/contratos-express',
  '/financas-casal',
  '/vitrine-express',
  '/pagina-vendas-express',
  '/proposta-express',
  '/captura-leads-express',
  '/kit-posts-express',
  '/legendas-express',
  '/carrosseis-express',
  '/link-bio-express',
  '/cupons-express',
  '/oficina-express',
  '/petshop-express',
  '/advocacia-express',
  '/curriculo-express',
  '/certificado-express',
  '/sorteio-express',
  '/quiz-leads-express',
  '/chatbot-express',
  '/metricas-express',
  '/clube-templates',
  '/kit-ebook-express',
  '/prompts-express',
  '/planilha-financeira-express',
  '/template-notion-express',
  '/planner-express',
  '/scripts-whatsapp-express',
  '/desafio-habitos-express',
  '/tracker-habitos-express',
  '/treino-casa-express',
  '/diario-sono-express',
  '/meditacao-express',
  '/auditoria',
  '/comecar',
  '/para-gestores',
  '/duvidas',
  '/sitemap.xml',
];

async function checkRoutes() {
  console.log(`\n🔎 Validando ${CORE_ROUTES.length} rotas principais em ${BASE_URL}...`);
  const failures = [];

  for (const route of CORE_ROUTES) {
    const url = `${BASE_URL}${route}`;
    try {
      const resp = await fetch(url, { redirect: 'follow' });
      if (resp.status !== 200) {
        failures.push(`${route} -> HTTP ${resp.status}`);
        console.error(`  [FAIL] ${route} -> HTTP ${resp.status}`);
      } else {
        console.log(`  [PASS] ${route} -> 200 OK`);
      }
    } catch (err) {
      failures.push(`${route} -> ${err?.message || String(err)}`);
      console.error(`  [FAIL] ${route} -> ${err?.message || String(err)}`);
    }
  }

  return failures;
}

async function runE2EFlow() {
  console.log('\n🧪 Validando fluxo E2E /testar -> /loja/demo-* -> /ativar...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(`${BASE_URL}/testar`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.locator('[data-testid="preview-store-name-input"]').fill('Padaria Sentinela Smoke');
    await page.click('#preview-next-step1-btn');

    const nicheSelect = page.locator('[data-testid="preview-niche-select"]');
    await nicheSelect.waitFor({ state: 'visible', timeout: 15000 });
    await nicheSelect.selectOption('confeitaria');

    const whatsInput = page.locator('[data-testid="preview-whatsapp-input"]');
    await whatsInput.waitFor({ state: 'visible', timeout: 15000 });
    await whatsInput.fill('12999999999');

    await page.locator('[data-testid="preview-submit-btn"]').click();
    await page.waitForSelector('#preview-open-live-btn', { state: 'visible', timeout: 15000 });

    await Promise.all([
      page.waitForURL(/\/loja\/demo-/, { timeout: 20000 }),
      page.click('#preview-open-live-btn'),
    ]);

    const activateCta = page.locator('[data-testid="activate-store-cta"]');
    await activateCta.waitFor({ state: 'visible', timeout: 15000 });

    await Promise.all([
      page.waitForURL(/\/ativar/, { timeout: 20000 }),
      activateCta.click(),
    ]);

    const finalUrl = page.url();
    const prefilledWhats = await page.locator('[data-testid="preview-whatsapp-input"]').inputValue();
    if (!finalUrl.includes('produto=vitrine-express') || !prefilledWhats.replace(/\D/g, '').includes('12999999999')) {
      throw new Error(`Pré-preenchimento inválido em /ativar: url=${finalUrl}, whats=${prefilledWhats}`);
    }

    console.log(`  [PASS] Fluxo E2E completo OK (${finalUrl})`);
    return [];
  } catch (err) {
    const msg = err?.message || String(err);
    console.error(`  [FAIL] Fluxo E2E /testar -> /ativar: ${msg}`);
    return [`E2E /testar -> /ativar: ${msg}`];
  } finally {
    await context.close();
    await browser.close();
  }
}

async function main() {
  const routeFailures = await checkRoutes();
  const e2eFailures = await runE2EFlow();
  const allFailures = [...routeFailures, ...e2eFailures];

  if (allFailures.length > 0) {
    console.error(`\n❌ Smoke test pós-deploy falhou (${allFailures.length} erro(s)). IndexNow NÃO será disparado.`);
    process.exit(1);
  }

  console.log('\n✅ Smoke test pós-deploy 100% aprovado!');
}

main().catch((err) => {
  console.error('Erro fatal no smoke test:', err);
  process.exit(1);
});
