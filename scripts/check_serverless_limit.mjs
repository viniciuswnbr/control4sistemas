import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const API_DIR = path.join(ROOT_DIR, 'api');

const VERCEL_HOBBY_HARD_LIMIT = 12;
const SAFE_OPERATIONAL_LIMIT = 10;

function collectActiveServerlessFunctions(dir, relativeBase = '') {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    // Vercel ignores files and directories prefixed with '_'
    if (entry.name.startsWith('_')) continue;

    const fullPath = path.join(dir, entry.name);
    const relPath = relativeBase ? `${relativeBase}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      files.push(...collectActiveServerlessFunctions(fullPath, relPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(`api/${relPath}`);
    }
  }

  return files.sort();
}

const activeFunctions = collectActiveServerlessFunctions(API_DIR);
const count = activeFunctions.length;
const remainingToVercelLimit = Math.max(0, VERCEL_HOBBY_HARD_LIMIT - count);
const remainingToSafeLimit = Math.max(0, SAFE_OPERATIONAL_LIMIT - count);

console.log(`🔍 Auditoria Serverless Vercel (ct4/api): ${count} função(ões) ativa(s)`);
console.log(`   Limite operacional: ${SAFE_OPERATIONAL_LIMIT} | Teto rígido Vercel Hobby: ${VERCEL_HOBBY_HARD_LIMIT}`);
console.log(`   Vagas restantes até o limite da Vercel (12): ${remainingToVercelLimit}`);
console.log('   Arquivos encontrados:');
for (const fn of activeFunctions) {
  console.log(`   - ${fn}`);
}

if (count > SAFE_OPERATIONAL_LIMIT) {
  console.error(
    `\n❌ ABORTADO: ${count} funções serverless excedem o limite operacional de segurança (${SAFE_OPERATIONAL_LIMIT}). ` +
      `Restam apenas ${remainingToVercelLimit} vaga(s) até o teto rígido de ${VERCEL_HOBBY_HARD_LIMIT} da Vercel Hobby.`
  );
  console.error('   Consolide endpoints em api/ops.js ou mova módulos compartilhados para api/_*.js.');
  process.exit(1);
}

console.log(
  `\n✅ OK: ${count}/${SAFE_OPERATIONAL_LIMIT} funções dentro do limite operacional ` +
    `(${remainingToSafeLimit} vaga(s) segura(s), ${remainingToVercelLimit} até o teto Vercel).`
);
