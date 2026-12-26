'use strict';
// La version Internet, essayée pour de vrai dans l'émulateur de Cloudflare.
// Il n'est pas livré avec le jeu : npm i --prefix /tmp/wr wrangler, puis WRANGLER=/tmp/wr/node_modules/.bin/wrangler npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { sizes, FILE } = require('../outils/video/tailles');

const ROOT = path.join(__dirname, '..');

test('chaque fichier tient dans la limite gratuite de Cloudflare, et le poids des vidéos est à jour', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'public'), { recursive: true })) {
    assert.ok(fs.statSync(path.join(ROOT, 'public', f)).size <= 25 * 1024 * 1024, `${f} dépasse 25 Mo`);
  }
  assert.deepEqual(JSON.parse(fs.readFileSync(FILE, 'utf8')), sizes(), 'à refaire : node outils/video/tailles.js');
});

test('en ligne, une TV et deux téléphones jouent ensemble', { skip: !process.env.WRANGLER && 'sans WRANGLER' }, async (t) => {
  const port = 8791;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'couac-'));
  const dev = spawn(process.env.WRANGLER, ['dev', '--port', port, '--persist-to', dir], { cwd: ROOT, detached: true, stdio: 'ignore' });
  t.after(() => process.kill(-dev.pid));
  const base = `http://localhost:${port}`;
  for (let i = 0; ; i++) {
    try { if ((await (await fetch(`${base}/api/where`)).json()).online) break; } catch { assert.ok(i < 60, 'l’émulateur ne démarre pas'); }
    await new Promise((r) => setTimeout(r, 500));
  }
  const post = async (url, body) => {
    const r = await fetch(base + url, { method: 'POST', body: JSON.stringify(body || {}) });
    return { status: r.status, ...(await r.json()) };
  };
  // Un appareil : ce qu'il voit en dernier, et comment sa ligne s'est fermée.
  const device = (code, tokens = '') => {
    const d = { ws: new WebSocket(`${base.replace('http', 'ws')}/api/events?code=${code}&tokens=${tokens}`), seen: [] };
    d.ws.onmessage = (e) => d.seen.push(e.data === 'pong' ? 'pong' : JSON.parse(e.data));
    d.ws.onclose = (e) => { d.closed = e.code; };
    t.after(() => d.ws.close());
    return d;
  };
  const until = async (ok, what) => {
    for (let i = 0; !ok(); i++) { assert.ok(i < 100, what); await new Promise((r) => setTimeout(r, 50)); }
  };
  const last = (d) => d.seen.filter((s) => s !== 'pong').at(-1);

  for (const page of ['/', '/j', '/solo', '/son.js']) assert.equal((await fetch(base + page)).status, 200, page);
  for (const page of ['/engine.js', '/..%2fengine.js', '/video/fr/absente.mp4']) assert.equal((await fetch(base + page)).status, 404, page);

  const { code, host } = await post('/api/room');
  const act = (body) => post(`/api/act?code=${code}`, body);
  const tv = device(code);
  const a = await act({ type: 'join', name: 'Ana', color: 'cire' });
  const b = await act({ type: 'join', name: 'Bob', color: 'rafale' });
  assert.equal((await act({ type: 'join', name: 'Eve', color: 'rafale' })).status, 400);
  await act({ type: 'start', token: a.token });
  const phone = device(code, b.token);
  await until(() => last(phone) && last(tv)?.players[1]?.online, 'la TV voit arriver le téléphone');
  assert.equal(last(tv).phase, 'spring');
  assert.equal(last(tv).players[0].online, false);
  assert.ok(!JSON.stringify(tv.seen).includes(a.token), 'aucun jeton ne fuit');
  assert.deepEqual(last(phone).me, [1]);
  assert.equal(last(phone).players[1].cash, 300);
  assert.equal(last(phone).players[0].cash, undefined);
  phone.ws.send('ping');
  await until(() => phone.seen.includes('pong'), 'un signe de vie');
  phone.ws.close();
  await until(() => last(tv).players[1].online === false, 'la TV voit partir le téléphone');
  assert.equal((await act({ type: 'force' })).status, 400, 'seule la TV peut forcer');
  assert.equal((await act({ type: 'force', host })).status, 200);

  const gone = device('ZZZZ');
  await until(() => gone.closed, 'une partie inconnue se ferme');
  assert.equal(gone.closed, 4404);
  assert.equal((await fetch(`${base}/api/events?code=ZZZZ`)).status, 404);
  assert.equal((await fetch(`${base}/api/events?code=${code}`)).status, 204);
  assert.equal((await post('/api/act?code=ZZZZ', {})).status, 404);
  assert.equal((await post('/api/solo', { color: 'mauve' })).status, 400);
  for (const url of ['/api/room', `/api/act?code=${code}`]) assert.equal((await post(url, { name: 'x'.repeat(20000) })).error, 'Message trop long.');
  assert.match((await fetch(`${base}/`)).headers.get('content-security-policy'), /default-src 'self'/);

  const file = fs.readFileSync(path.join(ROOT, 'public/video/fr/secret.mp4'));
  const get = async (range) => { const r = await fetch(`${base}/video/fr/secret.mp4`, range ? { headers: { Range: range } } : {}); return { r, data: Buffer.from(await r.arrayBuffer()) }; };
  assert.ok((await get()).data.equals(file));
  for (const [range, from, to] of [['0-1', 0, 2], ['0-', 0], ['3000000-', 3000000], ['100000-3000000', 100000, 3000001], ['-50', file.length - 50]]) {
    const { r, data } = await get(`bytes=${range}`);
    assert.equal(r.status, 206, range);
    assert.equal(r.headers.get('content-range'), `bytes ${from}-${(to || file.length) - 1}/${file.length}`);
    assert.ok(data.equals(file.subarray(from, to)), range);
  }
  assert.equal((await get(`bytes=${file.length}-`)).r.status, 416);
});
