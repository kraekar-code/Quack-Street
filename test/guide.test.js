'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const G = require('../engine');

const code = fs.readFileSync(path.join(__dirname, '../public/guide.js'), 'utf8');
const guide = (lang) => new Function('LANG', `${code}; return GUIDE;`)(lang);

test('le guide dit la même chose en français et en anglais, et couvre chaque leçon', () => {
  const [fr, en] = [guide('fr'), guide('en')];
  for (const k of ['lessons', 'real', 'steps', 'news']) assert.deepEqual(Object.keys(fr[k]).sort(), Object.keys(en[k]).sort());
  for (const k of Object.keys(fr.lessons)) assert.equal(fr.lessons[k][1].length, en.lessons[k][1].length, k);
  const s = G.newGame(3);
  G.addPlayer(s, 'Ana', 'a');
  G.addPlayer(s, 'Bob', 'b');
  G.setExtras(s, Object.fromEntries(G.EXTRAS.map((k) => [k, true])));
  G.start(s);
  while (s.phase !== 'end') G.force(s);
  assert.deepEqual([...s.seen].sort(), Object.keys(fr.lessons).sort());
});

test('les montants dits par le guide sont ceux des règles', () => {
  const { lessons, steps } = guide('fr');
  const { R } = G;
  assert.ok(lessons.bienvenue[1][1].includes(`${R.start}`) && steps['paie-depart'][0].includes(`${R.start}`));
  assert.ok(!/\d/.test(steps.paie[1] + steps['paie-derniere'][1]), 'le salaire double tous les dix ans : aucun montant dans la phrase');
  assert.ok(lessons.oeufs[1][0].includes(` ${R.egg} `));
  assert.ok(lessons.oeufs[1][1].includes(` ${R.growth} `) && lessons.glacier[1][1].includes(` ${R.heat} `) && lessons.glacier[1][1].includes(` ${-R.rain}`));
  assert.ok(steps['glacier-grandit'][1].includes(` ${R.growth} `));
  assert.ok(lessons.renard[1][0].includes(` ${R.foxDrop}`) && lessons.renard[1][1].includes(` ${R.sellFee} `));
  assert.ok(lessons.emprunt[1][0].includes(` ${R.loan} `) && lessons.emprunt[1][1].includes(` ${R.owed}.`));
  assert.ok(lessons.metiers[1][0].includes(` ${R.schoolCost} `) && lessons.metiers[1][1].includes(` ${R.raise} `) && lessons.patron[1][1].includes(` ${R.goldenEgg} `));
  assert.ok(lessons.brevet[1][0].includes(` ${R.brevetCost} `) && lessons.brevet[1][1].includes(` ${R.brevetGain} `));
  assert.ok(lessons.folie[1][0].includes(` ${R.surge} `) && steps['folie-eclate'][1].includes(` ${-R.burst} `) && steps['folie-monte'][1].includes(` ${R.climb} `));
  assert.ok(lessons.pret[1][0].includes(` ${R.bond} `) && lessons.pret[1][1].includes(` ${R.coupon} `) && lessons.pret[1][1].includes(` ${R.bond} `));
  assert.ok(steps['renard-part'][1].includes(`${R.rebound}`) && steps['renard-reste'][1].includes(`${R.foxBite}`) && steps['oeufs-4'][1].includes(`${R.sellFee}`));
});

for (const lang of ['fr', 'en']) test(`chaque phrase du guide a sa voix (${lang})`, () => {
  const { lessons, real, steps, news } = guide(lang);
  const ids = [...Object.entries(lessons).flatMap(([k, [, lignes]]) => lignes.map((_, i) => `lecon-${k}-${i + 1}`)),
    ...Object.keys(real).map((k) => `lecon-${k}-vrai`), ...Object.keys(steps), ...Object.keys(news).map((k) => `nouvelle-${k}`)];
  for (const id of ids) assert.ok(fs.existsSync(path.join(__dirname, `../public/son/voix/${lang}/${id}.mp3`)), id);
});

test('chaque vidéo annoncée existe dans les deux langues, et explique une vraie leçon', () => {
  const tv = fs.readFileSync(path.join(__dirname, '../public/tv.js'), 'utf8');
  const films = [...tv.match(/const FILMS = \[(.*?)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.ok(films.length > 0);
  for (const k of films) {
    assert.ok(guide('fr').lessons[k], k);
    for (const lang of ['fr', 'en']) assert.ok(fs.existsSync(path.join(__dirname, `../public/video/${lang}/${k}.mp4`)), `${lang} ${k}`);
  }
});
