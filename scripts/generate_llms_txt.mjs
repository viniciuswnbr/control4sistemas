import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'config', 'products-registry.js');
const SOLUCOES_DIR = path.join(ROOT, 'solucoes');
const LLMS_PATH = path.join(ROOT, 'llms.txt');
const LLMS_FULL_PATH = path.join(ROOT, 'llms-full.txt');
const BASE_URL = 'https://control4sistemas.com.br';

function loadProductsRegistry() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    throw new Error(`Registry não encontrado: ${REGISTRY_PATH}`);
  }
  const code = fs.readFileSync(REGISTRY_PATH, 'utf8');
  const sandbox = { window: {}, URL };
  vm.runInNewContext(code, sandbox, { filename: 'products-registry.js' });
  const registry = sandbox.window.CT4_PRODUCTS_REGISTRY;
  if (!registry || typeof registry.list !== 'function') {
    throw new Error('CT4_PRODUCTS_REGISTRY inválido em config/products-registry.js');
  }
  return registry.list();
}

function decodeHtmlEntities(text) {
  return String(text || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadSolutionPages() {
  if (!fs.existsSync(SOLUCOES_DIR)) return [];
  const files = fs
    .readdirSync(SOLUCOES_DIR)
    .filter((name) => name.endsWith('.html'))
    .sort();

  return files.map((file) => {
    const slug = file.replace(/\.html$/, '');
    const html = fs.readFileSync(path.join(SOLUCOES_DIR, file), 'utf8');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);

    const rawTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]) : slug;
    const cleanTitle = rawTitle.replace(/\s*\|\s*Control 4 Sistemas\s*$/i, '').trim();
    const description = descMatch ? decodeHtmlEntities(descMatch[1]) : '';
    const url = canonMatch ? canonMatch[1].trim() : `${BASE_URL}/solucoes/${slug}`;

    return { slug, title: cleanTitle, description, url };
  });
}

function inferTargetAudience(product) {
  const map = {
    'vitrine-express': 'Comércios locais, lojas de Instagram, confeitarias, pizzarias, pet shops, boutiques e negócios que vendem pelo WhatsApp.',
    'sistema-por-audio': 'Empreendedores, autônomos e pequenas empresas que controlam tudo no caderno, áudio ou planilhas e querem um sistema sob medida sem saber programar.',
    'crm-estamparia': 'Estamparias, confecções DTF/serigrafia, gráficas rápidas e ateliês de personalizados.',
    'controle-revendas': 'Lojas e distribuidoras que trabalham com revendedoras e sacolas consignadas.',
    'orcamento-express': 'Prestadores de serviço, técnicos, eletricistas, instaladores, marcenarias e autônomos.',
    'cardapio-qr': 'Bares, lanchonetes, cafés, restaurantes e balcões de atendimento presencial.',
    'agenda-express': 'Profissionais de serviços agendados, assistências, estúdios e atendimentos com hora marcada.',
    'encomendas-express': 'Confeitarias, ateliês, marcenarias e negócios de produção sob encomenda com sinal e prazo.',
    'consignado-express': 'Marcas de moda, semijoias e cosméticos que operam com consignação e comissão.',
    'contratos-express': 'Autônomos, prestadores de serviço e pequenas empresas que emitem recibos, contratos e termos de garantia.',
    'calc-pro': 'Lojistas de e-commerce, vendedores de Mercado Livre, Shopee, iFood e loja própria.',
    'marmita-express': 'Marmitarias, cozinhas comerciais, restaurantes de almoço e delivery recorrente.',
    'mensalidade-express': 'Academias, estúdios, escolas livres, clubes e serviços com cobrança mensal.',
    'os-express': 'Assistências técnicas de celulares/informática, oficinas e manutenção de equipamentos.',
    'kit-balcao': 'Pequenos comércios, lojas de bairro e balcões de atendimento rápido.',
    'cofre-whatsapp': 'Empreendedores e equipes pequenas que precisam salvar links, chaves Pix, textos e anotações rápidas.',
    'imob-express': 'Corretores de imóveis autônomos e pequenas imobiliárias.',
    'auto-vitrine': 'Lojas de seminovos, revendas de veículos e consultores automotivos.',
    'estetica-agenda': 'Clínicas de estética, manicures, nail designers, barbearias e salões.',
    'obra-express': 'Empreiteiros, engenheiros, arquitetos e prestadores de reforma e construção.',
    'locacao-express': 'Locadoras de equipamentos, vestidos, mesas/cadeiras, ferramentas e itens para eventos.',
    'financas-casal': 'Casais e famílias que organizam despesas compartilhadas e metas mensais.'
  };
  if (map[product.code]) return map[product.code];
  return product.category === 'vendas'
    ? 'Pequenos negócios e vendedores que atendem pelo WhatsApp.'
    : 'Pequenas empresas, autônomos e equipes operacionais.';
}

function buildLlmsTxt(products, solutions) {
  const prices = products.map((p) => Number(p.price)).filter((n) => Number.isFinite(n) && n > 0);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const lines = [
    '# Control 4 Sistemas',
    '',
    '> Sistemas web prontos e sob medida construídos até por áudio ou foto de caderno no WhatsApp, com pagamento único (sem mensalidade obrigatória), taxa zero sobre vendas e ativação em até 24h.',
    '',
    '## Resumo Executivo',
    '- **Marca:** Control 4 Sistemas',
    `- **Site:** ${BASE_URL}`,
    '- **Modelo Comercial:** Pagamento único (R$ ' + minPrice + ' a R$ ' + maxPrice + ' BRL) sem cobrança por usuário e sem comissão sobre vendas.',
    '- **Sistema Sob Medida por Áudio/Foto:** O cliente envia áudios no WhatsApp, fotos de caderno, fichas de pedido ou prints de tabela e recebe seu sistema web/PWA pronto no celular em até 24h.',
    '- **Atendimento:** Taubaté / Vale do Paraíba - SP e todo o Brasil (100% online).',
    '- **Contato Comercial:** https://wa.me/5512988600746 | contato@control4sistemas.com.br',
    `- **Catálogo Completo para LLMs:** ${BASE_URL}/llms-full.txt`,
    '',
    '## Links Principais',
    `- [Testador Instantâneo (Prévia em 10s)](${BASE_URL}/testar): Crie uma prévia funcional da Vitrine Express com seu nome e WhatsApp sem cadastro.`,
    `- [Sistema Sob Medida por Áudio e Foto](${BASE_URL}/sistema-por-audio): Envie áudios ou fotos de caderno no WhatsApp e receba seu painel pronto no celular em 24h (R$ 247 pagamento único).`,
    `- [Ecossistema & Labs (22 Produtos)](${BASE_URL}/ecossistema): Catálogo completo de sistemas prontos com filtro por categoria e pagamento único.`,
    `- [Ativação Self-Service 24h](${BASE_URL}/ativar): Escolha o produto, defina seu PIN admin e ative sua loja/painel automaticamente.`,
    `- [Dúvidas Frequentes](${BASE_URL}/duvidas): Perguntas sobre pagamento único, taxa zero, domínio próprio e suporte.`,
    `- [Para Gestores de Tráfego & Agências](${BASE_URL}/para-gestores): Parceria e entrega expressa de páginas e vitrines.`,
    '',
    '## Ferramentas Gratuitas',
    `- [Placa Pix + QR Code](${BASE_URL}/placa-pix): Gerador gratuito de placa Pix com payload EMV CRC16 válido e download PNG/PDF.`,
    `- [Link de Cobrança Pix com Valor Fixo](${BASE_URL}/pagar): Gere links de pagamento Pix travados no valor exato.`,
    `- [Calculadora de Preço de Venda](${BASE_URL}/calculadora-preco-venda): Calcule preço ideal, taxas e lucro líquido real.`,
    `- [Gerador de Link WhatsApp + QR Code](${BASE_URL}/gerador-link-whatsapp): Crie links wa.me com mensagem pronta e QR Code.`,
    `- [Auditoria Gratuita PageSpeed](${BASE_URL}/auditoria): Diagnóstico rápido de presença digital e velocidade mobile.`,
    `- [Onboarding Guiado](${BASE_URL}/comecar): Fluxo rápido para escolher a melhor solução para o seu negócio.`,
    '',
    `## Catálogo dos ${products.length} Produtos (Pagamento Único)`,
    ...products.map(
      (p) =>
        `- **${p.name}** (\`${p.code}\`) — ${p.priceFormatted} (${p.billing}): ${p.tagline} [Testar/Ver](${BASE_URL}${p.testUrl})`
    ),
    '',
    `## Páginas de Solução por Nicho (${solutions.length} páginas)`,
    `- Índice completo de fichas e páginas de solução em ${BASE_URL}/llms-full.txt e ${BASE_URL}/sitemap.xml.`
  ];

  return lines.join('\n') + '\n';
}

function buildLlmsFullTxt(products, solutions) {
  const lines = [
    '# Control 4 Sistemas — Catálogo Técnico Completo (llms-full.txt)',
    '',
    '> Documentação estruturada de todos os 22 produtos ativos da Control 4 Sistemas e das páginas de solução por segmento. Todos os sistemas operam no navegador e como PWA no celular, com pagamento único em BRL e zero comissão sobre vendas.',
    '',
    '## Informações Gerais da Empresa',
    '- **Nome:** Control 4 Sistemas',
    `- **URL Canônica:** ${BASE_URL}`,
    '- **Proposta de Valor:** Sistemas web prontos e sistemas sob medida criados a partir de áudios e fotos de caderno/ficha no WhatsApp, entregues em até 24h com pagamento único.',
    '- **Checkout & Garantia:** Hotmart (produto mestre 9146140, garantia de 7 dias, ativação automática via webhook).',
    '- **Contato / WhatsApp:** https://wa.me/5512988600746 | contato@control4sistemas.com.br',
    '',
    `## Ficha Completa dos ${products.length} Produtos`,
    ''
  ];

  for (const p of products) {
    const deliverables = Array.isArray(p.deliverables) ? p.deliverables : [];
    lines.push(`### ${p.name} (\`${p.code}\`)`);
    lines.push(`- **Código:** \`${p.code}\``);
    lines.push(`- **Preço Único (BRL):** ${p.priceFormatted} (${p.billing})`);
    lines.push(`- **Categoria:** ${p.category} | **Selo:** ${p.badge}`);
    lines.push(`- **Público-alvo:** ${inferTargetAudience(p)}`);
    lines.push(`- **Problema que resolve:** ${p.tagline}`);
    lines.push('- **Diferenciais e Entregáveis:**');
    for (const item of deliverables) {
      lines.push(`  - ${item}`);
    }
    lines.push(`- **URL Direta (Demo/Página):** ${BASE_URL}${p.testUrl}`);
    lines.push(`- **URL de Ativação:** ${BASE_URL}${p.activateUrl}`);
    lines.push('');
  }

  lines.push(`## Resumo das ${solutions.length} Páginas de Solução (solucoes/*.html)`);
  lines.push('');
  for (const s of solutions) {
    lines.push(`- **[${s.title}](${s.url})**: ${s.description}`);
  }
  lines.push('');

  return lines.join('\n');
}

function main() {
  const products = loadProductsRegistry();
  const solutions = loadSolutionPages();

  fs.writeFileSync(LLMS_PATH, buildLlmsTxt(products, solutions), 'utf8');
  fs.writeFileSync(LLMS_FULL_PATH, buildLlmsFullTxt(products, solutions), 'utf8');

  console.log(
    `[OK] Gerados llms.txt e llms-full.txt com ${products.length} produtos e ${solutions.length} páginas de solução.`
  );
}

main();
