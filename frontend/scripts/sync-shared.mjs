import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(frontendDir, '..');

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

const dbPoems = path.join(rootDir, 'database', 'kavithaigal');
const frontendPoems = path.join(frontendDir, 'src', 'data', 'kavithaigal');
if (fs.existsSync(dbPoems)) {
  copyDirSync(dbPoems, frontendPoems);
  console.log('[sync-shared] Synced database/kavithaigal -> frontend/src/data/kavithaigal');
}
