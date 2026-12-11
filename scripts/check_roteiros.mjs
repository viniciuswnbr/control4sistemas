import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DEMOS_DIR = path.join(ROOT, 'demos');

if (!fs.existsSync(DEMOS_DIR)) {
  console.log('No demos/ directory found; skipping roteiro check.');
  process.exit(0);
}

const dirs = fs.readdirSync(DEMOS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
let failed = false;

for (const d of dirs) {
  const roteiroPath = path.join(DEMOS_DIR, d.name, 'roteiro.json');
  if (!fs.existsSync(roteiroPath)) continue;

  let roteiro;
  try {
    roteiro = JSON.parse(fs.readFileSync(roteiroPath, 'utf8'));
  } catch (err) {
    console.error(`FAIL: Invalid JSON in ${roteiroPath}: ${err.message}`);
    failed = true;
    continue;
  }

  const slug = String(roteiro.slug || d.name).replace(/^\/+/, '');
  const htmlPath = path.join(ROOT, `${slug}.html`);
  if (!fs.existsSync(htmlPath)) {
    console.error(`FAIL: Target HTML ${slug}.html not found for ${roteiroPath}`);
    failed = true;
    continue;
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  const scenes = Array.isArray(roteiro.scenes) ? roteiro.scenes : [];
  if (!scenes.length) {
    console.error(`FAIL: No scenes in ${roteiroPath}`);
    failed = true;
    continue;
  }

  for (const scene of scenes) {
    const selectors = [];
    if (scene.highlight) selectors.push(scene.highlight);
    if (scene.action && scene.action.selector) selectors.push(scene.action.selector);
    for (const sel of selectors) {
      const m = sel.match(/data-testid=['"]([^'"]+)['"]/);
      if (m && !html.includes(`data-testid="${m[1]}"`) && !html.includes(`data-testid='${m[1]}'`)) {
        console.error(`FAIL: Missing data-testid="${m[1]}" in ${slug}.html (required by scene "${scene.id}")`);
        failed = true;
      }
    }
  }
  if (!failed) {
    console.log(`OK: ${roteiroPath} (${scenes.length} scenes verified against ${slug}.html)`);
  }
}

if (failed) process.exit(1);
