'use strict';
// Serveur de Couac Street : la TV et les téléphones se synchronisent ici.
// Aucune dépendance : `node server.js` suffit.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const G = require('./engine');
const Salle = require('./salle');

const PUBLIC = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.mp4': 'video/mp4',
};
const MAX_ROOMS = 200;
// Les mêmes protections que public/_headers, pour la version Internet : seuls les scripts du jeu s'exécutent,
// et l'adresse d'une page, qui peut porter le lien d'un joueur, n'est jamais transmise à un autre site.
const SAFE = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

function lanAddress() {
  const all = Object.entries(os.networkInterfaces()).flatMap(([name, list]) =>
    list.filter((i) => i.family === 'IPv4' && !i.internal).map((i) => ({ name, address: i.address })));
  const wifi = all.find((i) => /^(en|eth|wl)/.test(i.name)) || all[0];
  return wifi ? wifi.address : null;
}

function createServer({ saveFile = null } = {}) {
  const rooms = new Map(); // code -> { code, host, tokens: [pid -> jeton], game, touched }
  const streams = new Map(); // code -> Set<{ res, tokens }>

  if (saveFile && fs.existsSync(saveFile)) {
    try {
      for (const r of JSON.parse(fs.readFileSync(saveFile, 'utf8'))) {
        if (Salle.alive(r)) rooms.set(r.code, r);
      }
    } catch (e) {
      console.warn('Sauvegarde illisible, on repart à zéro :', e.message);
    }
  }
  const save = () => {
    if (!saveFile) return;
    fs.writeFileSync(saveFile + '.tmp', JSON.stringify([...rooms.values()]));
    fs.renameSync(saveFile + '.tmp', saveFile);
  };

  function broadcast(room) {
    const clients = [...(streams.get(room.code) || [])];
    const online = clients.flatMap((c) => c.tokens);
    for (const c of clients) {
      c.res.write(`data: ${JSON.stringify(Salle.snapshot(room, c.tokens, online))}\n\n`);
    }
  }

  function freeCode() {
    for (const [code, r] of rooms) if (!Salle.alive(r)) rooms.delete(code);
    if (rooms.size >= MAX_ROOMS) throw new G.RuleError('Trop de parties en cours.');
    let code;
    do code = Salle.newCode(); while (rooms.has(code));
    return code;
  }
  function open(room) {
    rooms.set(room.code, room);
    save();
    return room;
  }

  const json = (res, status, obj) => {
    if (res.headersSent) { res.end(); return; }
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };
  function readBody(req) {
    return new Promise((resolve, reject) => {
      let s = '';
      req.on('data', (d) => {
        s += d;
        if (s.length > Salle.MAX_BODY) { reject(new G.RuleError('Message trop long.')); req.destroy(); }
      });
      req.on('end', () => { try { resolve(Salle.parse(s)); } catch (e) { reject(e); } });
      req.on('error', reject);
    });
  }

  const server = http.createServer(async (req, res) => {
    for (const k in SAFE) res.setHeader(k, SAFE[k]);
    // Une adresse mal formée ne doit pas arrêter le serveur, donc la partie de tout le monde.
    let url;
    try { url = new URL(req.url, 'http://x'); } catch { return json(res, 400, { error: 'Introuvable.' }); }
    const room = rooms.get((url.searchParams.get('code') || '').toUpperCase());
    try {
      if (req.method === 'POST' && url.pathname === '/api/room') {
        const r = open(Salle.newRoom(freeCode()));
        return json(res, 200, { code: r.code, host: r.host });
      }
      if (req.method === 'POST' && url.pathname === '/api/solo') {
        const body = await readBody(req);
        const r = open(Salle.newSolo(freeCode(), body));
        return json(res, 200, { code: r.code, host: r.host, token: r.tokens[0] });
      }
      if (url.pathname === '/api/where') {
        // Sur le Mac, la page est ouverte en « localhost » : les téléphones ont besoin de l'adresse Wi-Fi.
        return json(res, 200, { lan: lanAddress(), port: server.address().port });
      }
      if (url.pathname.startsWith('/api/') && !room) return json(res, 404, { error: 'Partie introuvable.' });
      if (url.pathname === '/api/events') {
        const client = { res, tokens: (url.searchParams.get('tokens') || '').split(',').filter(Boolean) };
        res.writeHead(200, {
          'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no',
        });
        if (!streams.has(room.code)) streams.set(room.code, new Set());
        streams.get(room.code).add(client);
        const beat = setInterval(() => res.write(': coin\n\n'), 15000);
        req.on('close', () => {
          clearInterval(beat);
          streams.get(room.code).delete(client);
          broadcast(room);
        });
        return broadcast(room);
      }
      if (req.method === 'POST' && url.pathname === '/api/act') {
        const out = Salle.act(room, await readBody(req));
        Salle.playBots(room);
        room.touched = Date.now();
        save();
        json(res, 200, out);
        return broadcast(room);
      }
      return serveFile(url.pathname, res, req.headers.range);
    } catch (e) {
      if (e instanceof G.RuleError) return json(res, 400, { error: e.message });
      console.error(e);
      return json(res, 500, { error: 'Couac interne, réessaie.' });
    }
  });

  function serveFile(name, res, range) {
    if (name === '/') name = '/tv.html';
    if (name === '/j') name = '/phone.html';
    if (name === '/solo') name = '/solo.html';
    const file = path.join(PUBLIC, path.normalize(name));
    if (!file.startsWith(PUBLIC + path.sep) || !TYPES[path.extname(file)]) return json(res, 404, { error: 'Introuvable.' });
    if (path.extname(file) === '.mp4') return serveVideo(file, res, range);
    fs.readFile(file, (err, data) => {
      if (err) return json(res, 404, { error: 'Introuvable.' });
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': /^\/(art|son|fonts)\//.test(name) ? 'max-age=3600' : 'no-cache' });
      res.end(data);
    });
  }
  // Safari ne lit une vidéo que si le serveur sait en donner un morceau.
  function serveVideo(file, res, range) {
    fs.stat(file, (err, info) => {
      if (err || !info.isFile()) return json(res, 404, { error: 'Introuvable.' });
      const size = info.size;
      const head = { 'Content-Type': TYPES['.mp4'], 'Accept-Ranges': 'bytes', 'Cache-Control': 'max-age=3600' };
      const m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
      let start = 0;
      let end = size - 1;
      if (m && (m[1] || m[2])) {
        if (m[1]) { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); } else start = Math.max(0, size - Number(m[2]));
        if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
        res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      } else res.writeHead(200, { ...head, 'Content-Length': size });
      const flow = fs.createReadStream(file, { start, end });
      flow.on('error', () => res.destroy());
      res.on('close', () => flow.destroy());
      flow.pipe(res);
    });
  }
  return server;
}

module.exports = { createServer };

if (require.main === module) {
  const port = Number(process.env.PORT) || 4242;
  const server = createServer({ saveFile: path.join(__dirname, '.parties.json') });
  server.on('error', (e) => {
    console.error(e.code === 'EADDRINUSE'
      ? `Le port ${port} est déjà pris. Le jeu tourne peut-être déjà : ouvre http://localhost:${port}`
      : e.message);
    process.exit(1);
  });
  server.listen(port, () => {
    console.log(`\n  Couac Street est prêt !\n\n  Sur la TV : http://localhost:${port}\n  Les téléphones scannent le QR code affiché à l'écran (même Wi-Fi).\n`);
  });
}
