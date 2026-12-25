'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');

test('une TV et deux téléphones jouent ensemble', async (t) => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://localhost:${server.address().port}`;
  const post = async (url, body) => {
    const r = await fetch(base + url, { method: 'POST', body: JSON.stringify(body || {}) });
    return { status: r.status, ...(await r.json()) };
  };
  const { code, host } = await post('/api/room');
  const act = (body) => post(`/api/act?code=${code}`, body);
  const a = await act({ type: 'join', name: 'Ana', color: 'cire' });
  const b = await act({ type: 'join', name: 'Bob', color: 'rafale' });
  assert.equal((await act({ type: 'join', name: 'Eve', color: 'rafale' })).status, 400);

  const listen = async (tokens) => {
    const ctl = new AbortController();
    const r = await fetch(`${base}/api/events?code=${code}&tokens=${tokens}`, { signal: ctl.signal });
    const { value } = await r.body.getReader().read();
    ctl.abort();
    return JSON.parse(Buffer.from(value).toString().split('data: ')[1]);
  };
  await act({ type: 'start', token: a.token });
  const tv = await listen('');
  assert.equal(tv.phase, 'spring');
  assert.ok(!JSON.stringify(tv).includes(a.token), 'aucun jeton ne fuit');
  assert.deepEqual(tv.cards.map((c) => Boolean(c.kind)), [true, false, false], 'seule l’annonce publique est visible');
  assert.equal(tv.lesson, 'bienvenue');
  const phone = await listen(b.token);
  assert.deepEqual(phone.me, [1]);
  assert.equal(phone.players[1].cash, 300);
  assert.equal(phone.players[0].cash, undefined);

  assert.equal((await act({ type: 'force' })).status, 400, 'seule la TV peut forcer');
  assert.equal((await act({ type: 'force', host })).status, 200);
  assert.equal((await act({ type: 'skip' })).status, 400, 'seule la TV peut passer le didacticiel');
  assert.equal((await act({ type: 'skip', host })).status, 200);
  const nb = await act({ type: 'handover', host, pid: 1 });
  assert.equal((await act({ type: 'ready', token: b.token })).status, 400, 'l’ancien téléphone est débranché');
  assert.equal((await act({ type: 'ready', token: nb.token })).status, 200);

  assert.equal((await fetch(`${base}/..%2fserver.js`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e/engine.js`)).status, 404);
  assert.equal((await fetch(`${base}/api/events?code=ZZZZ`)).status, 404);
});
