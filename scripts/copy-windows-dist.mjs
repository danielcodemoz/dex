import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");

mkdirSync(distDir, { recursive: true });

const portableSrc = join(root, "src-tauri", "target", "release", "dex.exe");
const portableDest = join(distDir, "Dex-0.1.0-portable.exe");

if (existsSync(portableSrc)) {
  copyFileSync(portableSrc, portableDest);
  console.log(`Copied ${portableDest}`);
} else {
  console.warn(
    "src-tauri/target/release/dex.exe not found. Run `npx tauri build` on Windows first."
  );
}

const nsisDir = join(root, "src-tauri", "target", "release", "bundle", "nsis");
if (existsSync(nsisDir)) {
  for (const name of readdirSync(nsisDir)) {
    if (name.endsWith(".exe")) {
      const dest = join(distDir, name);
      copyFileSync(join(nsisDir, name), dest);
      console.log(`Copied ${dest}`);
    }
  }
} else {
  console.warn(
    "NSIS bundle folder not found. Run `npx tauri build` on Windows to produce the setup exe."
  );
}
