import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'deploy-info.json');

function resolveGitSha() {
  const envSha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GITHUB_SHA ||
    process.env.COMMIT_REF ||
    '';
  if (envSha) return envSha.trim();

  try {
    return execSync('git rev-parse HEAD', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

function resolveGitBranch() {
  const envBranch =
    process.env.VERCEL_GIT_COMMIT_REF ||
    process.env.GITHUB_REF_NAME ||
    '';
  if (envBranch) return envBranch.trim();

  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
  } catch {
    return 'main';
  }
}

const sha = resolveGitSha();
const payload = {
  sha,
  shortSha: sha === 'unknown' ? 'unknown' : sha.slice(0, 7),
  branch: resolveGitBranch(),
  builtAt: new Date().toISOString(),
  source: process.env.VERCEL ? 'vercel' : process.env.GITHUB_ACTIONS ? 'github-actions' : 'local',
};

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`📦 deploy-info.json gerado: ${payload.shortSha} (${payload.builtAt})`);
