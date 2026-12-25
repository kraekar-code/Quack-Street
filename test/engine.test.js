'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine');

const game = (n = 4, seed = 1) => {
  const s = G.newGame(seed);
  ['Ana', 'Bob', 'Cleo', 'Dan'].slice(0, n).forEach((x, i) => G.addPlayer(s, x, 'c' + i));
  G.start(s);
  return s;
};
const everyoneReady = (s) => { const ph = s.phase; const y = s.year; for (let i = 0; i < s.players.length && s.phase === ph && s.year === y; i++) G.ready(s, i, 0); };
const toMarket = (s) => { everyoneReady(s); everyoneReady(s); };
const card = (kind, value, owner = null) => ({ kind, value, owner, title: '', text: '', shown: false });

function playOut(s, strategy) {
  let guard = 0;
  while (s.phase !== 'end') {
    assert.ok(guard++ < 1000, 'la partie ne se termine pas');
    if (G.canReady(s)) everyoneReady(s);
    else if (s.phase === 'market') { const p = s.order[s.turn]; G.trade(s, p, strategy(s, p)); }
    else if (s.phase === 'foxroll') G.rollFox(s);
    else if (s.phase === 'reveal') G.reveal(s, s.cards.find((c) => !c.shown).owner);
    else if (s.phase === 'foxvote') s.players.forEach((_, i) => { if (s.phase === 'foxvote' && s.players[i].vote === null) G.vote(s, i, i === 1); });
    else if (s.phase === 'winter') s.players.forEach((_, i) => G.rollWinter(s, i));
    for (const p of [...s.players, s.mamie]) {
      assert.ok(p.cash >= 0 && p.cash % 10 === 0, 'billets impossibles : ' + p.cash);
      assert.ok(Object.values(p.shares).every((n) => n >= 0));
    }
    assert.ok(Object.values(s.prices).every((v) => v >= 10 && v % 10 === 0));
  }
}
const buyIndex = (s, i) => (s.players[i].blocked ? {} : { panier: Math.max(0, Math.floor((s.players[i].cash - 60) / G.price(s, 'panier'))) });

test('le paquet compte 60 cartes', () => assert.equal(G.buildDeck().length, 60));

test('printemps : 200 de départ, 20 d’intérêt et 100 de salaire', () => {
  const s = game();
  assert.equal(s.players[0].cash, 320);
  assert.equal(s.players[0].net, 320);
});

test('le Grand Panier vaut la moyenne arrondie à la dizaine en dessous', () => {
  const s = game();
  assert.equal(G.price(s, 'panier'), 80);
  s.prices.glacier = 80;
  assert.equal(G.price(s, 'panier'), 90);
});

test('achats gratuits, ventes avec 20 de frais par part, chacun son tour', () => {
  const s = game(2);
  toMarket(s);
  assert.throws(() => G.trade(s, 1, {}), /tour/);
  assert.throws(() => G.trade(s, 0, { moulin: 4 }), /billets/);
  assert.throws(() => G.trade(s, 0, { moulin: 1.5 }), /illisible/);
  assert.throws(() => G.trade(s, 0, { moulin: -1 }), /parts/);
  G.trade(s, 0, { moulin: 2 });
  assert.equal(s.players[0].cash, 120);
  s.turn = 0; s.phase = 'market';
  G.trade(s, 0, { moulin: -1 });
  assert.equal(s.players[0].cash, 200);
  assert.equal(s.players[0].fees, 20);
});

test('Mamie achète du Grand Panier et garde sa nourriture', () => {
  const s = game();
  toMarket(s);
  assert.equal(s.mamie.shares.panier, 3); // (320 - 30) / 80
  assert.equal(s.mamie.cash, 80);
});

test('renard : −30, vote simultané, fuite sans frais, panique, puis interdiction d’achat', () => {
  const s = game(2);
  toMarket(s);
  G.trade(s, 0, { moulin: 1 });
  s.cards = [card('renard', -30), card('rien', 0), card('rien', 0), card('rien', 0), card('renard', -30)];
  G.trade(s, 1, { moulin: 1 });
  for (let i = 0; i < 5; i++) G.reveal(s, 0);
  assert.equal(s.phase, 'foxvote');
  assert.equal(s.prices.moulin, 70, 'le second renard ne compte pas');
  G.vote(s, 0, true);
  assert.equal(G.view(s, [1]).players[0].vote, null, 'vote secret tant que tout le monde n’a pas voté');
  G.vote(s, 1, false);
  assert.equal(s.players[0].cash, 220 + 70);
  assert.equal(s.prices.moulin, 60);
  everyoneReady(s);
  s.players.forEach((_, i) => G.rollWinter(s, i));
  everyoneReady(s);
  toMarket(s);
  assert.equal(s.year, 2);
  while (s.order[s.turn] !== 0) G.trade(s, s.order[s.turn], {});
  assert.throws(() => G.trade(s, 0, { moulin: 1 }), /envolé/);
  G.trade(s, 0, {});
  assert.equal(s.phase, 'foxroll');
  assert.equal(s.players[0].blocked, false);
});

test('hiver sans billets : ventes forcées, puis dette effacée', () => {
  const s = game(2);
  s.phase = 'winter';
  Object.assign(s.players[0], { cash: 0, shares: { moulin: 0, boulangerie: 0, glacier: 1, panier: 0 } });
  s.prices.glacier = 60;
  G.rollWinter(s, 0);
  assert.equal(s.players[0].shares.glacier, 0);
  Object.assign(s.players[1], { cash: 0 });
  G.rollWinter(s, 1);
  assert.equal(s.players[1].cash, 0);
  assert.ok(s.players[1].detail.waived >= 30);
});

test('la vue ne révèle ni les nouvelles ni les billets des autres', () => {
  const s = game(4);
  const tv = G.view(s, []);
  assert.ok(tv.cards.every((c) => c.kind === undefined));
  assert.ok(tv.players.every((p) => p.cash === undefined));
  const ph = G.view(s, [2]);
  assert.deepEqual(ph.cards.map((c) => c.kind !== undefined), [false, false, true, false, false]);
  assert.deepEqual(ph.players.map((p) => p.cash !== undefined), [false, false, true, false]);
});

test('donner des billets ne crée pas d’argent', () => {
  const s = game(2);
  G.give(s, 0, 1, 50);
  assert.deepEqual(s.players.map((p) => p.cash), [270, 370]);
  assert.throws(() => G.give(s, 0, 1, 5));
  assert.throws(() => G.give(s, 0, 1, -50));
  assert.throws(() => G.give(s, 0, 0, 50));
  assert.throws(() => G.give(s, 0, 1, 5000));
});

test('« Continuer » de la TV mène toujours à la fin', () => {
  for (let seed = 0; seed < 30; seed++) {
    const s = game(3, seed);
    let n = 0;
    while (s.phase !== 'end') { G.force(s, 0); assert.ok(n++ < 500); }
    assert.equal(s.year, 8);
  }
});

test('1000 parties : montants toujours valides, et l’équilibre tient', () => {
  let index = 0; let idle = 0; let panic = 0;
  for (let seed = 0; seed < 1000; seed++) {
    const s = game(2 + (seed % 3), seed);
    // Joueur 0 : Grand Panier. Joueur 1 : Grand Panier, mais fuit chaque renard. Joueur 2 : ne fait rien.
    playOut(s, (g, i) => (i === 2 ? {} : buyIndex(g, i)));
    assert.equal(s.players[0].history.length, 9);
    if (s.players.length < 3) continue;
    const w = s.players.map((p) => G.wealth(s, p));
    index += w[0]; panic += w[1]; idle += w[2];
  }
  assert.ok(index > panic && panic > idle, `${index} > ${panic} > ${idle}`);
});
