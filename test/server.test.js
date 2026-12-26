'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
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
  assert.equal((await act({ type: 'join', name: { toString: 1 }, color: 'volt' })).status, 400);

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
  assert.deepEqual(tv.cards.map((c) => Boolean(c.kind)), [true, false], 'seule l’annonce publique est visible');
  assert.equal(tv.lesson, 'bienvenue');
  const phone = await listen(b.token);
  assert.deepEqual(phone.me, [1]);
  assert.equal(phone.players[1].cash, 300);
  assert.equal(phone.players[0].cash, undefined);

  assert.equal((await act({ type: 'force' })).status, 400, 'seule la TV peut forcer');
  assert.equal((await act({ type: 'force', host })).status, 200);
  assert.equal((await act({ type: 'skip' })).status, 400, 'seule la TV peut passer le didacticiel');
  assert.equal((await act({ type: 'skip', host })).status, 200);
  assert.equal((await act({ type: 'handover', host, pid: 'length' })).status, 400);
  const nb = await act({ type: 'handover', host, pid: 1 });
  assert.equal((await act({ type: 'ready', token: b.token })).status, 400, 'l’ancien téléphone est débranché');
  assert.equal((await act({ type: 'ready', token: nb.token })).status, 200);

  assert.equal((await fetch(`${base}/..%2fserver.js`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e/engine.js`)).status, 404);
  assert.equal((await fetch(`${base}/api/events?code=ZZZZ`)).status, 404);
});

test('une adresse mal formée n’arrête pas le serveur, et chaque page est protégée', async (t) => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const { port } = server.address();
  const status = (path) => new Promise((ok, ko) => http.get({ port, path }, (r) => { r.resume(); ok(r.statusCode); }).on('error', ko));
  assert.equal(await status('//'), 400);
  assert.equal(await status('/'), 200, 'le serveur répond toujours');
  // Les mêmes protections à la maison et sur Internet.
  const file = fs.readFileSync(path.join(__dirname, '../public/_headers'), 'utf8');
  const rules = [...file.split(/^\/art/m)[0].matchAll(/^ {2}([\w-]+): (.+)$/gm)];
  assert.equal(rules.length, 3);
  const { headers } = await fetch(`http://localhost:${port}/`);
  for (const [, name, value] of rules) assert.equal(headers.get(name), value);
  // Elles interdisent les scripts écrits dans une page : aucun ne doit y rester.
  for (const f of fs.readdirSync(path.join(__dirname, '../public')).filter((x) => x.endsWith('.html'))) {
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '../public', f), 'utf8'), /<script>|\son\w+=/, f);
  }
});

test('une vidéo se lit par morceaux, comme Safari le demande', async (t) => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const url = `http://localhost:${server.address().port}/video/fr/secret.mp4`;
  const file = require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/video/fr/secret.mp4'));
  const get = async (range) => { const r = await fetch(url, range ? { headers: { Range: range } } : {}); return { r, data: Buffer.from(await r.arrayBuffer()) }; };
  const all = await get();
  assert.equal(all.r.status, 200);
  assert.equal(all.r.headers.get('content-type'), 'video/mp4');
  assert.ok(all.data.equals(file));
  const two = await get('bytes=0-1');
  assert.equal(two.r.status, 206);
  assert.equal(two.r.headers.get('content-range'), `bytes 0-1/${file.length}`);
  assert.ok(two.data.equals(file.subarray(0, 2)));
  assert.ok((await get('bytes=100-')).data.equals(file.subarray(100)));
  assert.ok((await get('bytes=-50')).data.equals(file.subarray(-50)));
  assert.equal((await get(`bytes=${file.length}-`)).r.status, 416);
  assert.equal((await fetch(url.replace('secret', 'absente'))).status, 404);
});
