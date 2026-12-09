import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'apps/web/out');
const idDir = path.join(outDir, 'id');

if (!fs.existsSync(outDir)) {
  console.error('Output directory apps/web/out not found. Run GITHUB_PAGES=true npm run build first.');
  process.exit(1);
}

// Salin hasil locale default (id) ke root out/ agar https://<user>.github.io/aqiqah/ langsung membuka beranda Indonesia
if (fs.existsSync(idDir)) {
  fs.cpSync(idDir, outDir, { recursive: true, force: true });
}

// Wajib agar GitHub Pages tidak mengabaikan folder _next/
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

console.log('GitHub Pages static export prepared in apps/web/out (with root index.html and .nojekyll).');
