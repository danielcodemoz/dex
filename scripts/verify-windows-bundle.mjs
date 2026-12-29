import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const confPath = path.join(root, 'src-tauri', 'tauri.conf.json');
const requiredIcons = [
  'src-tauri/icons/icon.ico',
  'src-tauri/icons/32x32.png',
  'src-tauri/icons/128x128.png',
  'src-tauri/icons/128x128@2x.png',
];

const errors = [];

for (const relative of requiredIcons) {
  const full = path.join(root, relative);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`missing or empty icon: ${relative}`);
  }
}

const conf = JSON.parse(fs.readFileSync(confPath, 'utf8'));
const targets = conf.bundle?.targets;
const targetList = Array.isArray(targets) ? targets : [targets];
const icons = conf.bundle?.icon ?? [];

if (conf.productName !== 'Dex') errors.push('productName must be Dex');
if (conf.identifier !== 'com.danielcodemoz.dex') {
  errors.push('identifier must be com.danielcodemoz.dex');
}
if (!conf.version) errors.push('tauri.conf.json is missing version');
if (!conf.bundle?.active) errors.push('bundle.active must be true');
if (!targetList.includes('nsis') && targets !== 'all') {
  errors.push('bundle.targets must include nsis');
}
if (!icons.includes('icons/icon.ico')) {
  errors.push('bundle.icon must include icons/icon.ico');
}
if (conf.bundle?.windows?.nsis?.installerIcon !== 'icons/icon.ico') {
  errors.push('bundle.windows.nsis.installerIcon must be icons/icon.ico');
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Tauri NSIS config OK');
console.log('identifier:', conf.identifier);
console.log('version:', conf.version);
console.log('targets:', targetList.join(', '));
