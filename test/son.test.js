'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildDeck } = require('../engine');

const lis = (f) => fs.readFileSync(path.join(__dirname, '../public', f), 'utf8');
const fichier = (n) => path.join(__dirname, '../public/son', `${n}.mp3`);
const cites = (code) => [...code.matchAll(/Son\.(?:joue|prepare)\(([^;]*)/g)].flatMap((m) => [...m[1].matchAll(/'([a-z][a-z-]+)'/g)].map((x) => x[1]));

test('chaque son demandé par la TV et les téléphones existe', () => {
  const noms = new Set([...cites(lis('tv.js')), ...cites(lis('phone.js'))].filter((n) => n !== 'roll' && n !== 'foxroll'));
  assert.ok(noms.size > 30, 'la recherche trouve bien les sons');
  for (const n of noms) assert.ok(fs.existsSync(fichier(n)), `son manquant : ${n}`);
  for (const c of ['bivouac', 'rafale', 'cire', 'volt', 'mamie']) assert.ok(fs.existsSync(fichier(`couac-${c}`)));
});

test('chaque nouvelle a son bruitage', () => {
  const ids = new Set([...lis('art.js').matchAll(/'[a-z]+:-?\d+': '([a-z-]+)'/g)].map((m) => m[1]).concat('grand-soleil', 'coin-coin'));
  assert.equal(ids.size, new Set(buildDeck().map((c) => c.title)).size - 1, 'toutes les cartes sauf le renard, qui a son entrée');
  for (const id of ids) assert.ok(fs.existsSync(fichier(`n-${id}`)), id);
});

test('la résonance de chaque musique dépasse la reprise de la boucle', () => {
  const boucles = [...lis('son.js').match(/BOUCLES = \{([^}]*)\}/)[1].matchAll(/([a-z]+): ([\d.]+)/g)];
  assert.equal(boucles.length, 9);
  for (const [, nom, duree] of boucles) {
    const secondes = fs.statSync(fichier(`m-${nom}`)).size / (112000 / 8);
    assert.ok(secondes > Number(duree) + 1 && secondes < Number(duree) + 3.5, `${nom} : ${secondes}`);
  }
});

test('les sons du téléphone ne dépendent ni de la nouvelle ni du vote', () => {
  const code = lis('phone.js');
  for (const ligne of code.split('\n').filter((l) => l.includes('Son.joue'))) assert.doesNotMatch(ligne, /kind|flee|stay|value|ballot/);
});
