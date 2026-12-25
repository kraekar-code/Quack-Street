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
  assert.equal(s.phase, 'bought');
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
    if (told.length < 6) assert.equal(s.phase, 'spring');
    G.force(s);
  }
  assert.deepEqual(told, ['bienvenue', 'part', 'nouvelles', 'oeufs', 'glacier', 'annee', 'secret', 'panier', 'mamie', 'renard']);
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
  assert.equal(s.phase, 'weather');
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
  assert.equal(s.phase, 'winter');
  assert.equal(s.players[1].net, 10, 'la part gardée a pondu');
});

test('une nouvelle attend que tout le monde ait lu, et garde les prix avant et après', () => {
  const s = game(2);
  toYear(s, R.secretFrom);
  toMarket(s);
  allTrade(s);
  assert.throws(() => G.reveal(s, s.cards[0].owner), /révéler/);
  while (s.phase !== 'reveal') G.force(s);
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
  assert.equal(s.phase, 'winter');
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

test('le Glacier réinvestit ses œufs, et le compte de l’année tombe juste', () => {
  const s = game(3);
  toMarket(s);
  allTrade(s, () => ({ glacier: 2 }));
  while (s.phase !== 'reveal') G.force(s);
  let before;
  while (s.phase !== 'winter') { G.force(s); if (s.phase !== 'winter') before = s.prices.glacier; }
  assert.equal(s.prices.glacier, before + s.stand.growth);
  assert.equal(s.stand.growth, before > s.stand.start ? R.growth : 0);
  assert.equal(s.stand.start + s.stand.summer + s.stand.news + s.stand.growth, s.stand.end);
  G.force(s);
  assert.equal(s.phase, 'closing');
  const { account: a, cash } = G.view(s, [0]).players[0];
  assert.equal(a.eggs, 0);
  assert.equal(a.growth, 2 * s.stand.growth);
  assert.equal(Math.abs(a.weather), 2 * R.heat);
  assert.equal(a.start + a.prices + a.weather + a.growth + a.eggs + a.fees + a.gifts, a.end);
  assert.equal(a.end, cash + 2 * s.prices.glacier);
});

test('la météo donne les vraies chances, et ne dit jamais d’avance le temps qu’il fera', () => {
  const seen = {};
  for (let seed = 0; seed < 400; seed++) {
    const s = game(2, seed);
    while (s.phase !== 'end') {
      if (['spring', 'market', 'bought'].includes(s.phase)) assert.deepEqual(Object.keys(G.view(s, [0]).weather), ['suns']);
      if (s.phase === 'weather') {
        const { suns, value, from, to } = G.view(s, []).weather;
        const x = seen[suns] ||= { hot: 0, all: 0 };
        x.all++;
        if (value > 0) x.hot++;
        assert.equal(from.moulin, to.moulin, 'seul le Glacier dépend de l’été');
      }
      G.force(s);
    }
  }
  for (const [suns, x] of Object.entries(seen)) assert.ok(Math.abs(x.hot / x.all - suns / 6) < 0.05, `${suns} soleils : ${x.hot}/${x.all}`);
});

test('le Glacier bouge nettement plus que les autres', () => {
  const swing = { moulin: 0, boulangerie: 0, glacier: 0 };
  for (let seed = 0; seed < 200; seed++) {
    const s = game(2, seed);
    let last = { ...s.prices };
    while (s.phase !== 'end') {
      const { year } = s;
      G.force(s);
      if (s.year !== year) { for (const a of G.SHOPS) swing[a] += Math.abs(s.prices[a] - last[a]); last = { ...s.prices }; }
    }
  }
  assert.ok(swing.glacier > 2 * swing.boulangerie && swing.boulangerie > swing.moulin, JSON.stringify(swing));
});

test('au marché, la TV montre l’argent de départ de chacun, jamais un don en cours', () => {
  const s = game(3);
  toYear(s, 2);
  toMarket(s);
  const purses = () => G.view(s, []).players.map((p) => p.purse);
  assert.deepEqual(purses(), s.players.map((p) => p.cash));
  const before = purses();
  G.give(s, 0, 1, 50);
  assert.deepEqual(purses(), before);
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

test('la récolte : chacun ramasse ses œufs, et un joueur absent ne perd rien ni ne bloque personne', () => {
  const s = game(2);
  toMarket(s);
  allTrade(s, () => ({ moulin: 1, boulangerie: 1 }));
  while (s.phase !== 'winter') G.force(s);
  const total = (i) => G.view(s, []).board.find((b) => b.who === i).total;
  const full = s.players.map((p) => G.wealth(s, p));
  assert.deepEqual([total(0), total(1)], full.map((n) => n - 2 * R.egg), 'rien n’est compté avant la récolte');
  G.endHarvest(s);
  assert.equal(s.phase, 'winter', 'personne n’a fini');
  G.pick(s, 0, { moulin: 1 });
  G.pick(s, 0, { moulin: 1 });
  assert.equal(total(0), full[0] - R.egg);
  G.pick(s, 0, { moulin: 99, glacier: 5 });
  assert.equal(total(0), full[0] - R.egg, 'jamais plus d’œufs que de parts');
  assert.throws(() => G.pick(s, 0, { moulin: -1 }));
  G.ready(s, 0);
  assert.equal(total(0), full[0]);
  G.endHarvest(s);
  assert.equal(s.phase, 'closing');
  assert.equal(total(1), full[1], 'les œufs oubliés sont comptés');
  assert.equal(G.view(s, [1]).players[1].cash, s.players[1].cash);
});

test('deux nouvelles de la même année ne se contredisent jamais', () => {
  let foxes = 0;
  const holders = new Set();
  for (let seed = 0; seed < 3000; seed++) {
    const s = game(2 + (seed % 3), seed);
    while (s.phase !== 'end') {
      if (s.phase === 'spring' && !s.lessons.length) {
        const [a, b] = s.cards;
        assert.ok(a.kind && b.kind && a.kind !== b.kind, `${a.kind} deux fois`);
        const all = [a, b].find((c) => ['soleil', 'renard'].includes(c.kind));
        if (all) assert.ok(a.value * b.value >= 0, `${a.title} et ${b.title}`);
        const fox = s.cards.findIndex((c) => c.kind === 'renard');
        if (fox >= 0) { foxes++; holders.add(fox); }
      }
      G.force(s);
    }
  }
  assert.ok(foxes >= 3000);
  assert.equal(holders.size, 2);
});

// --- Nouveautés au choix
const withExtras = (seed, on, n = 3) => {
  const s = G.newGame(seed);
  ['Ana', 'Bob', 'Cleo', 'Dan'].slice(0, n).forEach((x, i) => G.addPlayer(s, x, 'c' + i));
  G.setExtras(s, on);
  G.start(s);
  G.skipLessons(s);
  return s;
};
const goTo = (s, year, phase) => {
  for (let k = 0; k < 400 && !(s.year === year && s.phase === phase && !s.lessons.length); k++) G.force(s);
  assert.equal(`${s.year} ${s.phase}`, `${year} ${phase}`);
};
const sum = (s) => s.players.reduce((t, p) => t + p.cash, 0);

test('sans nouveauté, la partie reste celle d’avant', () => {
  const s = withExtras(5, {});
  while (s.phase !== 'end') { assert.notEqual(s.phase, 'becs'); assert.deepEqual(Object.values(s.patrons), [null, null, null]); G.force(s); }
  assert.ok(!['patron', 'becs', 'formation'].some((k) => s.seen.includes(k)));
  assert.throws(() => G.setExtras(s, { patron: true }), G.RuleError);
});

test('patron : le plus de parts, l’égalité ne détrône pas, un œuf d’or l’hiver', () => {
  const s = withExtras(5, { patron: true });
  goTo(s, 2, 'market');
  s.players.forEach((p) => { p.cash = 2000; p.shares.moulin = 0; });
  s.players[0].shares.moulin = 1;
  G.trade(s, 0, { moulin: 1 }); G.trade(s, 1, { moulin: 1 }); G.trade(s, 2, {});
  assert.equal(s.patrons.moulin, 0);
  goTo(s, 2, 'winter');
  assert.equal(s.players[0].golds, 1);
  const before = s.players[0].cash;
  assert.equal(G.view(s, [0]).players[0].cash, before - G.R.goldenEgg - 2 * G.R.egg);
  goTo(s, 3, 'market');
  assert.equal(s.players[0].cash - before, G.R.salary);
  G.trade(s, 0, {}); G.trade(s, 1, { moulin: 1 }); G.trade(s, 2, {});
  assert.equal(s.patrons.moulin, 0); // 2 contre 2
  goTo(s, 4, 'market');
  G.trade(s, 0, {}); G.trade(s, 1, { moulin: 1 }); G.trade(s, 2, {});
  assert.equal(s.patrons.moulin, 1);
});

test('formation : payée une fois, puis un meilleur salaire chaque année', () => {
  const s = withExtras(5, { formation: true });
  goTo(s, 2, 'market');
  G.trade(s, 0, { school: 1 }); G.trade(s, 1, {}); G.trade(s, 2, {});
  goTo(s, 3, 'market');
  assert.equal(s.players[1].cash - s.players[0].cash, G.R.schoolCost - G.R.raise);
  assert.throws(() => G.trade(s, 0, { school: 1 }), G.RuleError);
  assert.ok(!G.view(s, [0]).players[0].canStudy && G.view(s, [1]).players[1].canStudy);
});

test('coups de bec : secrets jusqu’à la fin du printemps, un seul par victime, jamais le dernier', () => {
  const s = withExtras(5, { becs: true });
  goTo(s, 3, 'spring');
  s.players.forEach((p, i) => { p.cash = 300 + 100 * i; p.hand = ['vol']; });
  assert.throws(() => G.peck(s, 1, { card: 'vol', to: 0 }), G.RuleError); // le dernier est à l'abri
  assert.throws(() => G.peck(s, 1, { card: 'longuevue', to: 2 }), G.RuleError);
  G.peck(s, 0, { card: 'vol', to: 2 });
  G.peck(s, 1, { card: 'vol', to: 2 });
  for (const v of [G.view(s, []), G.view(s, [2])]) {
    assert.ok(!JSON.stringify(v.players.slice(0, 2)).includes('vol'));
    assert.equal(v.becs.length, 0);
  }
  const total = sum(s);
  s.players.forEach((_, i) => G.ready(s, i));
  assert.equal(s.phase, 'becs');
  assert.equal(sum(s), total);
  assert.equal(s.players[2].cash, 500 - G.R.steal);
  assert.equal(s.becs.filter((e) => e.ok).length, 1);
  assert.equal(s.players[s.becs.find((e) => !e.ok).by].hand.length, 1); // la carte revient en main
});

test('la carapace bloque un coup, et la longue-vue ne montre le secret qu’à celui qui a regardé', () => {
  const s = withExtras(8, { becs: true });
  goTo(s, 3, 'spring');
  const owner = s.cards.find((c) => c.owner !== null).owner;
  const [spy, other] = [0, 1, 2].filter((i) => i !== owner);
  s.players[owner].cash += 500;
  s.players[spy].hand = ['longuevue'];
  s.players[owner].hand = [];
  s.players[other].hand = [];
  G.peck(s, spy, { card: 'longuevue', to: owner });
  s.players.forEach((_, i) => G.ready(s, i));
  const sees = (pids) => G.view(s, pids).cards.some((c) => c.owner === owner && c.kind);
  assert.ok(sees([spy]) && sees([owner]) && !sees([other]) && !sees([]));
  const t = withExtras(8, { becs: true });
  goTo(t, 3, 'spring');
  t.players.forEach((p, i) => { p.cash = 300 + 100 * i; p.hand = []; });
  t.players[0].hand = ['vol'];
  t.players[2].hand = ['carapace'];
  G.peck(t, 0, { card: 'vol', to: 2 });
  t.players.forEach((_, i) => G.ready(t, i));
  assert.equal(t.players[2].cash, 500);
  assert.deepEqual([t.players[0].hand, t.players[2].hand, t.becs[0].shell], [[], [], true]);
});

test('avec toutes les nouveautés, le compte de chaque année tombe juste', () => {
  for (let seed = 1; seed < 80; seed++) {
    const s = withExtras(seed, { patron: true, becs: true, formation: true }, 4);
    while (s.phase !== 'end') {
      if (s.phase === 'spring' && !s.lessons.length) s.players.forEach((p, i) => {
        for (const card of p.hand) for (const to of [0, 1, 2, 3]) for (const shop of G.SHOPS) {
          if (p.play) continue;
          try { G.peck(s, i, { card, to, shop }); } catch (e) { assert.ok(e instanceof G.RuleError); }
        }
      });
      if (s.phase === 'market' && !s.lessons.length) s.players.forEach((p, i) => {
        const a = G.SHOPS[(i + seed + s.year) % 3];
        if (p.order === null && s.phase === 'market') G.trade(s, i, p.cash >= G.price(s, a) ? { [a]: 1 } : {});
      });
      else G.force(s);
      if (s.phase === 'closing') for (const p of G.view(s, []).players) {
        const { start, end, ...rest } = p.account;
        assert.equal(start + Object.values(rest).reduce((x, y) => x + y, 0), end, `graine ${seed}, année ${s.year}`);
      }
      for (const p of s.players) assert.ok(p.cash >= 0 && p.hand.length <= 2);
    }
  }
});
