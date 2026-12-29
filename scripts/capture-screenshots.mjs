import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const APP = 'http://127.0.0.1:1420/';
const SITE = 'http://127.0.0.1:4173/';
const OUT = '/workspace/site/assets';
const ART = '/opt/cursor/artifacts';

await mkdir(OUT, { recursive: true });
await mkdir(ART, { recursive: true });

const browser = await chromium.launch({ headless: true });

async function shot(page, path) {
  await page.screenshot({ path, fullPage: false });
}

const app = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const appErrors = [];
app.on('pageerror', (err) => appErrors.push(String(err)));
app.on('console', (msg) => {
  if (msg.type() === 'error') appErrors.push(msg.text());
});

await app.goto(APP, { waitUntil: 'networkidle' });
await app.waitForTimeout(600);
await shot(app, `${OUT}/shot-home.png`);
await shot(app, `${ART}/dex_home_launcher.png`);
await app.locator('[data-search-input="home"]').fill('12*8');
await app.waitForTimeout(300);
await shot(app, `${OUT}/shot-calc.png`);
await shot(app, `${ART}/dex_home_calculator.png`);

await app.getByRole('button', { name: /Imagens/ }).click();
await app.locator('[data-search-input="images"]').fill('Lisboa');
await app.getByRole('button', { name: 'Pesquisar' }).click();
await app.waitForTimeout(8000);
await shot(app, `${OUT}/shot-images.png`);
await shot(app, `${ART}/dex_image_search.png`);

await app.getByRole('button', { name: /^IA/ }).click();
await app.locator('[data-search-input="ai"]').fill('O projecto Dex está pronto para uso diário.');
await app.waitForTimeout(400);
await shot(app, `${OUT}/shot-ai.png`);
await shot(app, `${ART}/dex_ai_translate.png`);

await app.getByRole('button', { name: /Definições/ }).click();
await app.waitForTimeout(400);
await shot(app, `${OUT}/shot-settings.png`);
await shot(app, `${ART}/dex_settings.png`);

const site = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const siteErrors = [];
site.on('pageerror', (err) => siteErrors.push(String(err)));
site.on('console', (msg) => {
  if (msg.type() === 'error') siteErrors.push(msg.text());
});

async function visitSite(theme, lang, viewport, name) {
  await site.setViewportSize(viewport);
  await site.addInitScript(
    ({ theme, lang }) => {
      localStorage.setItem('dex-site-theme', theme);
      localStorage.setItem('dex-site-lang', lang);
    },
    { theme, lang },
  );
  await site.goto(SITE, { waitUntil: 'networkidle' });
  await site.waitForTimeout(700);
  await shot(site, `${ART}/${name}.png`);
}

await visitSite('dark', 'pt', { width: 1440, height: 900 }, 'site_home_dark_desktop');
await visitSite('light', 'pt', { width: 1440, height: 900 }, 'site_home_light_desktop');
await visitSite('dark', 'en', { width: 390, height: 844 }, 'site_home_dark_mobile');
await visitSite('light', 'en', { width: 390, height: 844 }, 'site_home_light_mobile');

await site.setViewportSize({ width: 1440, height: 900 });
await site.goto(`${SITE}funcionalidades/`, { waitUntil: 'networkidle' });
await shot(site, `${ART}/site_features_desktop.png`);
await site.goto(`${SITE}codigo/`, { waitUntil: 'networkidle' });
await shot(site, `${ART}/site_mit_desktop.png`);

await browser.close();

console.log(JSON.stringify({ appErrors, siteErrors }, null, 2));
if (siteErrors.length) process.exitCode = 1;
