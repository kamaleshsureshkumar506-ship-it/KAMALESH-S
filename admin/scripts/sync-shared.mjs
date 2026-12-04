import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const adminDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(adminDir, '..');

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return false;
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
  return true;
}

const backendApi = path.join(rootDir, 'backend', 'api');
const adminApi = path.join(adminDir, 'api');
if (fs.existsSync(backendApi)) {
  copyDirSync(backendApi, adminApi);
  console.log('[sync-shared] Synced backend/api -> admin/api');
}

const dbPoems = path.join(rootDir, 'database', 'kavithaigal');
const adminPoems = path.join(adminDir, 'src', 'data', 'kavithaigal');
if (fs.existsSync(dbPoems)) {
  copyDirSync(dbPoems, adminPoems);
  console.log('[sync-shared] Synced database/kavithaigal -> admin/src/data/kavithaigal');
}
