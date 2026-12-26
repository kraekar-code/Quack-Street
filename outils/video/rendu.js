// Filme notion.html image par image, avec Playwright. LANGUE vaut fr (par défaut) ou en.
//   CLE=secret node rendu.js planche 2 5.5 …     des images fixes dans vues-fr-secret/
//   CLE=secret node rendu.js sons                 la liste des bruitages, dans temps/fr/
//   CLE=secret node rendu.js film 0 600 dossier   les images 0 à 599, à 60 par seconde
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const { CLE, LANGUE = 'fr' } = process.env;
  const [mode, ...a] = process.argv.slice(2);
  const nav = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await nav.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => { console.error('ERREUR', e.message); process.exitCode = 1; });
  page.on('console', (m) => { if (m.type() === 'error') console.error(LANGUE, CLE, m.text()); });
  await page.goto(`file://${path.join(__dirname, 'notion.html')}?lang=${LANGUE}#${CLE}`);
  await page.evaluate(() => pretFilm);
  const image = async (t, file, quality) => { await page.evaluate((s) => aller(s), t); await page.screenshot({ path: file, type: 'jpeg', quality }); };
  if (mode === 'sons') fs.writeFileSync(`temps/${LANGUE}/${CLE}.sons.json`, JSON.stringify({ s: await page.evaluate(() => SONS), fr: await page.evaluate(() => window.FINRENARD) }));
  if (mode === 'planche') {
    const dossier = `vues-${LANGUE}-${CLE}`;
    fs.rmSync(dossier, { recursive: true, force: true });
    fs.mkdirSync(dossier);
    for (const t of a) await image(Number(t), `${dossier}/${Number(t).toFixed(2).padStart(6, '0')}.jpg`, 85);
  }
  if (mode === 'film') for (let i = Number(a[0]); i < Number(a[1]); i++) await image(i / 60, `${a[2]}/${String(i).padStart(5, '0')}.jpg`, 94);
  await nav.close();
})().catch((e) => { console.error(e); process.exit(1); });
