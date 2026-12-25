'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine');

const { R } = G;
const game = (n = 4, seed = 1, guide = false) => {
  const s = G.newGame(seed);
  s.guide = guide;
  ['Ana', 'Bob', 'Cleo', 'Dan'].slice(0, n).forEach((x, i) => G.addPlayer(s, x, 'c' + i));
  G.start(s);
  return s;
};
const everyoneReady = (s) => s.players.forEach((_, i) => G.ready(s, i));
const toMarket = (s) => { while (s.phase !== 'market' || s.lessons.length) G.force(s); };
const toYear = (s, y) => { while (s.year < y) G.force(s); };
const allTrade = (s, f = () => ({})) => s.players.forEach((_, i) => G.trade(s, i, f(i)));

function playOut(s, strategy) {
  let guard = 0;
  while (s.phase !== 'end') {
    assert.ok(guard++ < 1000, 'la partie ne se termine pas');
    if (G.canReady(s)) everyoneReady(s);
    else if (s.phase === 'market') allTrade(s, (i) => strategy(s, i));
    else if (s.phase === 'foxroll') G.rollFox(s);
    else if (s.phase === 'reveal') G.reveal(s, s.cards.find((c) => !c.shown).owner);
    else if (s.phase === 'foxvote') s.players.forEach((_, i) => G.vote(s, i, i === 1));
    for (const p of [...s.players, s.mamie]) {
      assert.ok(p.cash >= 0 && p.cash % 10 === 0, 'argent impossible : ' + p.cash);
      assert.ok(Object.values(p.shares).every((n) => n >= 0));
    }
    assert.ok(Object.values(s.prices).every((v) => v >= R.minPrice && v % 10 === 0));
  }
}
const spread = (s, i) => {
  const a = s.year >= R.basketFrom ? 'panier' : ['moulin', 'boulangerie'][s.year % 2];
  return { [a]: Math.floor(s.players[i].cash / G.price(s, a)) };
};

test('le paquet suffit pour la plus longue partie', () => assert.ok(G.buildDeck().length >= 10 * 2));

test('300 au départ, puis 100 par an', () => {
  const s = game();
  assert.equal(s.players[0].cash, 300);
  toYear(s, 2);
  assert.equal(s.players[0].cash, 400);
});

test('tout le monde choisit en même temps, et peut changer d’avis avant le dernier', () => {
  const s = game(2);
  toMarket(s);
  assert.throws(() => G.trade(s, 0, { moulin: 4 }), /argent/);
  assert.throws(() => G.trade(s, 0, { moulin: 1.5 }), /illisible/);
  assert.throws(() => G.trade(s, 0, { moulin: -1 }), /parts/);
  assert.throws(() => G.trade(s, 0, { panier: 1 }), /arrivé/);
  G.trade(s, 0, { moulin: 2 });
  assert.equal(s.players[0].cash, 300, 'rien ne bouge avant la fin');
  assert.equal(G.view(s, [1]).players[0].order, undefined, 'mon choix reste caché');
  G.undo(s, 0);
  G.trade(s, 0, { moulin: 1 });
  G.trade(s, 1, {});
  assert.equal(s.phase, 'reveal');
  assert.equal(s.players[0].cash, 200);
  assert.equal(s.players[0].shares.moulin, 1);
});

test('vendre coûte 10 par part', () => {
  const s = game(2);
  toMarket(s);
  s.players[0].shares.moulin = 2;
  G.trade(s, 0, { moulin: -2 });
  G.trade(s, 1, {});
  assert.equal(s.players[0].cash, 300 + 2 * 90);
  assert.equal(s.players[0].fees, 20);
});

test('les idées arrivent une par une', () => {
  for (let seed = 0; seed < 60; seed++) {
    const s = game(2 + (seed % 3), seed);
    while (s.phase !== 'end') {
      const secrets = s.cards.filter((c) => c.owner !== null).length;
      const early = s.year < R.secretFrom;
      assert.equal(s.cards.length, 2, 'deux nouvelles par an');
      assert.equal(s.cards.filter((c) => c.open).length, early ? 1 : 0, 'publique au début seulement');
      assert.equal(secrets, early ? 0 : 2);
      if (!early) assert.notEqual(s.cards[0].owner, s.cards[1].owner);
      assert.equal(G.view(s, []).onSale.includes('panier'), s.year >= R.basketFrom);
      if (s.year < R.basketFrom) assert.equal(G.view(s, []).mamie, null);
      if (s.cards.some((c) => c.kind === 'renard')) assert.ok(s.year >= R.foxFrom && !s.cards.find((c) => c.kind === 'renard').open);
      G.force(s);
    }
    assert.ok(s.seen.includes('renard'), 'chaque partie a son renard');
  }
});

test('le didacticiel précède la première année, puis chaque nouveauté est expliquée une seule fois', () => {
  const s = game(2, 3, true);
  const told = [];
  while (s.phase !== 'end') {
    if (s.lessons.length && s.lessons[0] !== told.at(-1)) {
      told.push(s.lessons[0]);
      assert.ok(G.canReady(s));
      assert.throws(() => G.trade(s, 0, {}), /fermé/);
    }
    if (told.length < 5) assert.equal(s.phase, 'spring');
    G.force(s);
  }
  assert.deepEqual(told, ['bienvenue', 'part', 'nouvelles', 'oeufs', 'annee', 'secret', 'panier', 'mamie', 'renard']);
});

test('passer le didacticiel garde les explications suivantes', () => {
  const s = game(2, 3, true);
  G.skipLessons(s);
  assert.equal(s.lessons.length, 0);
  toYear(s, R.secretFrom);
  G.force(s);
  assert.deepEqual(s.lessons, ['secret']);
});

test('renard : −30, vote simultané, fuite avec frais, puis le dé', () => {
  const s = game(2);
  toMarket(s);
  s.cards = [{ kind: 'renard', value: -30, owner: null, shown: false }];
  allTrade(s, () => ({ moulin: 1 }));
  everyoneReady(s);
  assert.equal(s.phase, 'foxvote');
  assert.equal(s.prices.moulin, 70);
  G.vote(s, 0, true);
  assert.equal(G.view(s, [1]).players[0].vote, null, 'vote secret tant que tout le monde n’a pas voté');
  G.vote(s, 1, false);
  assert.equal(s.players[0].cash, 200 + 60);
  G.rollFox(s);
  assert.equal(s.prices.moulin, s.foxRoll <= 4 ? 110 : 30);
  everyoneReady(s);
  assert.equal(s.phase, 'bilan');
  everyoneReady(s);
  assert.equal(s.phase, 'winter');
  assert.equal(s.players[1].net, 10, 'la part gardée a pondu');
});

test('une nouvelle attend que tout le monde ait lu, puis le bilan garde les prix avant et après', () => {
  const s = game(2);
  toYear(s, R.secretFrom);
  toMarket(s);
  allTrade(s);
  assert.throws(() => G.reveal(s, s.cards[0].owner), /instant/);
  let shown = 0;
  while (s.phase === 'reveal') {
    if (!s.reading) G.reveal(s, s.cards.find((c) => !c.shown).owner);
    const before = s.cards.filter((c) => c.shown).length;
    assert.ok(before - shown <= 1);
    shown = before;
    G.ready(s, 0);
    assert.equal(s.cards.filter((c) => c.shown).length, shown, 'un seul joueur ne fait pas avancer');
    G.ready(s, 1);
  }
  assert.equal(s.phase, 'bilan');
  s.cards.forEach((c, i) => { if (i) assert.deepEqual(c.from, s.cards[i - 1].to); });
});

test('la vue ne révèle ni les nouvelles, ni l’argent, ni les choix des autres', () => {
  const s = game(4);
  toYear(s, R.secretFrom);
  s.cards[0].owner = 2;
  s.cards[1].owner = 0;
  const tv = G.view(s, []);
  assert.deepEqual(tv.cards.map((c) => c.kind !== undefined), [false, false]);
  assert.ok(tv.players.every((p) => p.cash === undefined && p.order === undefined));
  const ph = G.view(s, [2]);
  assert.deepEqual(ph.cards.map((c) => c.kind !== undefined), [true, false]);
  assert.deepEqual(ph.players.map((p) => p.cash !== undefined), [false, false, true, false]);
});

test('le classement ne trahit ni un don ni un choix pendant les achats', () => {
  const s = game(3);
  toMarket(s);
  const before = JSON.stringify(G.view(s, []).board);
  G.give(s, 0, 1, 50);
  G.trade(s, 0, { moulin: 2 });
  assert.equal(JSON.stringify(G.view(s, []).board), before);
});

test('le Glacier ne pond pas : son prix monte chaque hiver, et le compte de l’année tombe juste', () => {
  const s = game(3);
  toMarket(s);
  allTrade(s, () => ({ glacier: 2 }));
  while (s.phase !== 'bilan') G.force(s);
  const before = s.prices.glacier;
  G.force(s);
  assert.equal(s.prices.glacier, before + R.growth.glacier);
  const { account, cash } = G.view(s, [0]).players[0];
  assert.equal(account.eggs, 0);
  assert.equal(account.growth, 40);
  assert.equal(account.start + account.prices + account.growth + account.eggs + account.fees + account.gifts, account.end);
  assert.equal(account.end, cash + 2 * s.prices.glacier);
});

test('chacun reçoit son tour de secret', () => {
  for (let n = 2; n <= 4; n++) {
    const s = game(n, n);
    const got = Array(n).fill(0);
    for (let y = R.secretFrom; y <= R.years; y++) { toYear(s, y); s.cards.forEach((c) => { got[c.owner]++; }); }
    assert.ok(Math.max(...got) - Math.min(...got) <= 1, String(got));
  }
});

test('donner de l’argent n’en crée pas', () => {
  const s = game(2);
  G.give(s, 0, 1, 50);
  assert.deepEqual(s.players.map((p) => p.cash), [250, 350]);
  for (const [to, n] of [[1, 5], [1, -50], [0, 50], [1, 5000]]) assert.throws(() => G.give(s, 0, to, n));
});

test('les courbes suivent les prix', () => {
  const s = game(3);
  toYear(s, 4);
  const last = s.priceLog.at(-1);
  G.ASSETS.forEach((a) => assert.equal(last[a], G.price(s, a)));
});

test('« Passer » sur la TV mène toujours à la fin', () => {
  for (let seed = 0; seed < 30; seed++) {
    const s = game(3, seed, true);
    let n = 0;
    while (s.phase !== 'end') { G.force(s); assert.ok(n++ < 500); }
    assert.equal(s.year, R.years);
  }
});

test('1000 parties : montants toujours valides, et l’équilibre tient', () => {
  let patient = 0; let scared = 0; let idle = 0;
  for (let seed = 0; seed < 1000; seed++) {
    const s = game(2 + (seed % 3), seed);
    // Joueur 0 : investit et reste. Joueur 1 : pareil, mais fuit chaque renard. Joueur 2 : ne fait rien.
    playOut(s, (g, i) => (i === 2 ? {} : spread(g, i)));
    assert.equal(s.players[0].history.length, R.years + 1);
    if (s.players.length < 3) continue;
    const w = s.players.map((p) => G.wealth(s, p));
    patient += w[0]; scared += w[1]; idle += w[2];
  }
  assert.ok(patient > scared && scared > idle, `${patient} > ${scared} > ${idle}`);
});
