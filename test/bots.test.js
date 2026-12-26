'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine');
const Bots = require('../bots');
const { createServer } = require('../server');

const EXTRAS = Object.fromEntries(G.EXTRAS.map((k) => [k, true]));
function dice(seed) {
  let x = seed;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}
function table(seed, years, extras = EXTRAS) {
  const s = G.newGame(seed);
  ['bivouac', 'rafale', 'volt'].forEach((c) => G.addPlayer(s, c, c));
  G.setYears(s, years);
  G.setExtras(s, extras);
  G.start(s);
  return s;
}

for (const years of [10, 20, 30]) {
  test(`trois canards fictifs finissent seuls ${years} ans, avec toutes les nouveautés`, () => {
    for (const level of Bots.LEVELS) {
      for (let seed = 1; seed <= 4; seed++) {
        const s = table(seed, years);
        const options = { level, rand: dice(seed) };
        for (let i = 0; i < 40 * years && s.phase !== 'end'; i++) Bots.play(s, [0, 1, 2], options);
        assert.equal(s.phase, 'end', `${level}, graine ${seed}`);
        assert.ok(s.players.every((p) => p.cash >= 0), 'personne ne finit avec de l’argent négatif');
      }
    }
  });
}

test('les canards fictifs attendent les achats du vrai joueur', () => {
  const s = table(5, 10);
  const options = { rand: dice(5) };
  for (let i = 0; i < 40 && s.phase !== 'market'; i++) { G.ready(s, 0); Bots.play(s, [1, 2], options); }
  assert.equal(s.phase, 'market');
  while (s.lessons.length) { G.ready(s, 0); Bots.play(s, [1, 2], options); }
  Bots.play(s, [1, 2], options);
  assert.ok(!s.players[1].order && !s.players[2].order);
  G.trade(s, 0, {});
  Bots.play(s, [1, 2], options);
  assert.notEqual(s.phase, 'market');
});

test('les canards fictifs déposent des brevets et vivent les grands événements', () => {
  const met = new Set();
  let patents = 0;
  let staked = 0;
  let loans = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = table(seed, 20);
    const options = { rand: dice(seed) };
    while (s.phase !== 'end' && Bots.step(s, [0, 1, 2], options)) {
      if (s.phase === 'grandfin') { met.add(s.grand.kind); if (s.grand.kind === 'bourse') staked += s.grand.payers.length; }
      if (s.phase === 'bought') loans += s.log.filter((l) => l.lend).length;
    }
    patents += Object.values(s.brevets).flat().length;
  }
  assert.deepEqual([...met].sort(), ['bourse', 'folie']);
  assert.ok(patents > 0 && staked > 0 && loans > 0);
});

test('au grand événement, les canards fictifs attendent le vrai joueur', () => {
  const s = table(3, 20);
  const options = { rand: dice(3) };
  while (s.phase !== 'grand' || s.lessons.length || s.players[0].vote !== null) {
    assert.notEqual(s.phase, 'end');
    Bots.step(s, [0, 1, 2], options);
  }
  s.players[1].vote = null;
  assert.equal(Bots.step(s, [1, 2], options), false);
  G.choose(s, 0, s.grand.kind === 'bourse' ? 0 : false);
  Bots.play(s, [1, 2], options);
  assert.equal(s.phase, 'grandfin');
});

test('un canard fictif ne décide pas d’après la lettre d’un autre', () => {
  const s = table(9, 10, { patron: true }); // sans longue-vue ni journaliste, qui ouvrent honnêtement une lettre
  for (let i = 0; i < 4000 && !(s.phase === 'market' && s.cards.some((c) => c.owner === 0 && !c.open && !c.shown)) && s.phase !== 'end'; i++) {
    const before = JSON.stringify(s);
    Bots.step(s, [0, 1, 2], { rand: dice(9) });
    assert.notEqual(JSON.stringify(s), before);
  }
  const mine = s.cards.find((c) => c.owner === 0 && !c.open && !c.shown);
  assert.ok(mine, 'une lettre secrète est arrivée');
  const decide = () => Bots.chooseOrders(Bots.mind(s, 1, { rand: dice(3) }));
  const first = decide();
  Object.assign(mine, { kind: 'moulin', value: 999 });
  assert.deepEqual(decide(), first);
});

test('le serveur ouvre une partie en solo et la mène au bout sans TV', async (t) => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://localhost:${server.address().port}`;
  const post = async (url, body) => {
    const r = await fetch(base + url, { method: 'POST', body: JSON.stringify(body) });
    return { status: r.status, ...(await r.json()) };
  };
  const ask = { name: 'Ana', color: 'cire', level: 'malin', years: 10, extras: EXTRAS, lang: 'fr' };
  assert.equal((await post('/api/solo', { ...ask, level: 'triche' })).status, 400);
  assert.equal((await post('/api/solo', { ...ask, color: 'rose' })).status, 400);
  const { code, host, token } = await post('/api/solo', ask);
  const see = async () => {
    const ctl = new AbortController();
    const r = await fetch(`${base}/api/events?code=${code}&tokens=${token}`, { signal: ctl.signal });
    const reader = r.body.getReader();
    let text = '';
    while (!/data: .*\n\n/.test(text)) text += Buffer.from((await reader.read()).value).toString();
    ctl.abort();
    return JSON.parse(text.split('data: ')[1]);
  };
  const act = (body) => post(`/api/act?code=${code}`, { token, ...body });
  let v = await see();
  assert.equal(v.players.length, 3);
  assert.deepEqual(v.players.map((p) => p.bot), [false, true, true]);
  assert.equal(v.players[1].cash, undefined, 'l’argent des rivaux reste caché');
  assert.equal((await act({ type: 'handover', host, pid: 1 })).status, 400, 'personne ne prend la place d’un canard fictif');

  let talked = 0;
  for (let i = 0; i < 400 && v.phase !== 'end'; i++) {
    for (const said of v.talk) {
      talked++;
      if (!v.cards.some((c) => c.owner === said.who && c.shown)) assert.equal(said.honest, undefined, 'le bluff reste secret avant l’ouverture');
    }
    assert.equal(v.honesty, null);
    if (v.lesson) await act({ type: 'ready' });
    else if (v.phase === 'market') await act({ type: 'trade', orders: {} });
    else if (v.phase === 'foxvote') await act({ type: 'vote', flee: false });
    else if (v.phase === 'foxroll' && v.foxRoll === null) await act({ type: 'foxroll' });
    else if (v.phase === 'reveal') { if ((await act({ type: 'reveal' })).status !== 200) await act({ type: 'ready' }); }
    else if (v.phase === 'spring') { await act({ type: 'peck', play: null }); await act({ type: 'ready' }); }
    else if ((await act({ type: 'ready' })).status !== 200) await act({ type: 'force', host });
    v = await see();
  }
  assert.equal(v.phase, 'end');
  assert.ok(talked > 0, 'les rivaux parlent de leurs lettres');
  assert.ok(v.honesty);
});
