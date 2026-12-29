import fs from 'node:fs';

const version = process.env.VERSION?.trim();
if (!version || !/^\d+\.\d+\.\d+([.-][0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`Invalid VERSION: ${version ?? ''}`);
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.version = version;
fs.writeFileSync('package.json', `${JSON.stringify(pkg, null, 2)}\n`);

const conf = JSON.parse(fs.readFileSync('src-tauri/tauri.conf.json', 'utf8'));
conf.version = version;
fs.writeFileSync('src-tauri/tauri.conf.json', `${JSON.stringify(conf, null, 2)}\n`);

const cargo = fs.readFileSync('src-tauri/Cargo.toml', 'utf8');
const nextCargo = cargo.replace(/^version = ".*"$/m, `version = "${version}"`);
if (nextCargo === cargo && !cargo.includes(`version = "${version}"`)) {
  console.error('Could not update src-tauri/Cargo.toml version');
  process.exit(1);
}
fs.writeFileSync('src-tauri/Cargo.toml', nextCargo);

console.log(`Aligned package, Tauri and Cargo versions to ${version}`);
