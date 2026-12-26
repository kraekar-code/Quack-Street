// Note le poids de chaque vidéo : le jeu en ligne en a besoin pour les servir à Safari (voir en-ligne.mjs).
// À relancer après avoir ajouté ou refait une vidéo : node outils/video/tailles.js
const fs = require('node:fs');
const path = require('node:path');
const DIR = path.join(__dirname, '../../public/video');
const FILE = path.join(__dirname, '../../video-tailles.json');
function sizes() {
  const out = {};
  for (const lang of fs.readdirSync(DIR).sort()) {
    if (!fs.statSync(path.join(DIR, lang)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(DIR, lang)).sort()) if (f.endsWith('.mp4')) out[`/video/${lang}/${f}`] = fs.statSync(path.join(DIR, lang, f)).size;
  }
  return out;
}
module.exports = { sizes, FILE };
if (require.main === module) fs.writeFileSync(FILE, `${JSON.stringify(sizes(), null, 2)}\n`);
