'use strict';
// Serveur de Couac Street : la TV et les téléphones se synchronisent ici.
// Aucune dépendance : `node server.js` suffit.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const G = require('./engine');
const Bots = require('./bots');

const PUBLIC = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.mp4': 'video/mp4',
};
// Les quatre canards à choisir.
const PAWNS = ['bivouac', 'rafale', 'cire', 'volt'];
// Les canards fictifs portent leur nom de canard, dans la langue du joueur.
const NAMES = {
  fr: { bivouac: 'Bivouac', rafale: 'Rafale', cire: 'Ciré', volt: 'Volt' },
  en: { bivouac: 'Bivouac', rafale: 'Gust', cire: 'Drizzle', volt: 'Volt' },
};
const ROOM_TTL = 24 * 3600 * 1000;
const MAX_ROOMS = 200;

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
        if (Date.now() - r.touched >= ROOM_TTL) continue;
        if (r.game.v !== 7) continue; // partie commencée avec d'anciennes règles
        rooms.set(r.code, r);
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

  const pidsOf = (room, tokens) => tokens.map((t) => room.tokens.indexOf(t)).filter((i) => i >= 0);

  function snapshot(room, tokens) {
    const pids = pidsOf(room, tokens);
    const live = [...(streams.get(room.code) || [])].flatMap((c) => pidsOf(room, c.tokens));
    const v = G.view(room.game, pids);
    const bots = room.bots || [];
    v.players.forEach((p, i) => { p.online = bots.includes(i) || live.includes(i); p.bot = bots.includes(i); });
    // Ce que les canards fictifs disent de leur lettre. Vrai ou faux ne se sait qu'une fois la lettre ouverte.
    const talk = (room.talk && room.talk.year === v.year ? room.talk.lines : []).map(({ honest, ...said }) =>
      (v.cards.some((c) => c.owner === said.who && c.shown) ? { ...said, honest } : said));
    // À l'entrée en bourse, même règle : la vérité apparaît quand la journée s'ouvre.
    const pitch = v.grand && v.grand.kind === 'bourse' ? (room.pitch || []).map(({ honest, ...said }) => (said.day < v.grand.path.length - 1 ? { ...said, honest } : said)) : [];
    const honesty = v.phase === 'end' ? room.honesty || {} : null;
    // -1 : jeton périmé, que le téléphone doit oublier.
    return { code: room.code, me: tokens.map((t) => room.tokens.indexOf(t)), now: Date.now(), colors: PAWNS, solo: Boolean(room.solo), talk, pitch, honesty, ...v };
  }
  function broadcast(room) {
    for (const c of streams.get(room.code) || []) {
      c.res.write(`data: ${JSON.stringify(snapshot(room, c.tokens))}\n\n`);
    }
  }

  function newRoom() {
    for (const [code, r] of rooms) if (Date.now() - r.touched > ROOM_TTL) rooms.delete(code);
    if (rooms.size >= MAX_ROOMS) throw new G.RuleError('Trop de parties en cours.');
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code;
    do code = Array.from({ length: 4 }, () => letters[crypto.randomInt(letters.length)]).join('');
    while (rooms.has(code));
    const room = {
      code, host: crypto.randomUUID(), tokens: [], game: G.newGame(crypto.randomInt(2 ** 31)), touched: Date.now(),
    };
    rooms.set(code, room);
    return room;
  }

  // Un canard fictif prend une couleur libre. Son jeton existe mais n'est donné à personne.
  function seatBot(room, lang) {
    const taken = room.game.players.map((p) => p.color);
    const free = PAWNS.filter((c) => !taken.includes(c));
    if (!free.length) throw new G.RuleError('La mare est pleine : 4 joueurs maximum.');
    const color = free[crypto.randomInt(free.length)];
    let name = (NAMES[lang] || NAMES.fr)[color];
    if (room.game.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) name += ' 2';
    const pid = G.addPlayer(room.game, name, color);
    room.tokens[pid] = crypto.randomUUID();
    (room.bots ||= []).push(pid);
  }
  // Qui a dit vrai, et qui a bluffé : le bilan sort à la fin.
  function count(room, lines) {
    for (const { who, honest } of lines) {
      const h = ((room.honesty ||= {})[who] ||= { said: 0, bluffs: 0 });
      h.said++;
      if (!honest) h.bluffs++;
    }
  }
  // Après chaque geste d'un vrai joueur, les canards fictifs font les leurs.
  function playBots(room) {
    if (!room.bots) return;
    const g = room.game;
    if (g.phase === 'grand' && g.grand.kind === 'bourse' && room.pitchYear !== g.year) {
      room.pitchYear = g.year;
      room.pitch = Bots.pitch(g, room.bots, { level: room.level });
      count(room, room.pitch);
    }
    Bots.play(g, room.bots, { level: room.level });
    if (g.phase !== 'market' || (room.talk && room.talk.year === g.year)) return;
    room.talk = { year: g.year, lines: Bots.talk(g, room.bots, { level: room.level }) };
    count(room, room.talk.lines);
  }
  // Une partie en solo : un vrai joueur, deux canards fictifs, et Mamie.
  function newSolo(body) {
    if (!PAWNS.includes(body.color)) throw new G.RuleError('Choisis ton canard.');
    const g = G.newGame(crypto.randomInt(2 ** 31));
    G.addPlayer(g, body.name, body.color);
    G.setYears(g, body.years);
    G.setExtras(g, body.extras);
    if (!Bots.LEVELS.includes(body.level)) throw new G.RuleError('Action inconnue.');
    const room = newRoom();
    Object.assign(room, { game: g, solo: true, level: body.level, tokens: [crypto.randomUUID()] });
    seatBot(room, body.lang);
    seatBot(room, body.lang);
    G.start(g);
    playBots(room);
    return room;
  }

  function act(room, body) {
    const g = room.game;
    if (body.type === 'join') {
      const { color } = body;
      if (!PAWNS.includes(color)) throw new G.RuleError('Choisis ton canard.');
      const token = crypto.randomUUID();
      room.tokens[G.addPlayer(g, body.name, color)] = token;
      return { token };
    }
    const isHost = body.host === room.host;
    if (body.type === 'start') {
      if (!isHost && !room.tokens.includes(body.token)) throw new G.RuleError('Rejoins d’abord la partie.');
      G.start(g);
      return {};
    }
    if (isHost && body.type === 'force') { G.force(g); return {}; }
    if (isHost && body.type === 'harvested') { G.endHarvest(g); return {}; }
    if (isHost && body.type === 'skip') { G.skipLessons(g); return {}; }
    if (isHost && body.type === 'extras') { G.setExtras(g, body.on); return {}; }
    if (isHost && body.type === 'years') { G.setYears(g, body.years); return {}; }
    if (isHost && body.type === 'guide') { G.setGuide(g, body.on); return {}; }
    if (isHost && body.type === 'bot') { seatBot(room, body.lang); return {}; }
    if (isHost && body.type === 'handover') {
      // Un téléphone est tombé en panne : un nouveau lien pour reprendre ce canard.
      if (!room.tokens[body.pid] || (room.bots || []).includes(body.pid)) throw new G.RuleError('Joueur inconnu.');
      room.tokens[body.pid] = crypto.randomUUID();
      return { token: room.tokens[body.pid] };
    }
    const pid = room.tokens.indexOf(body.token);
    if (!body.token || pid < 0) throw new G.RuleError('Rejoins d’abord la partie.');
    switch (body.type) {
      case 'ready': G.ready(g, pid); break;
      case 'pick': G.pick(g, pid, body.picked); break;
      case 'settle': G.settle(g, pid, body.sells); break;
      case 'peck': G.peck(g, pid, body.play); break;
      case 'trade': G.trade(g, pid, body.orders); break;
      case 'undo': G.undo(g, pid); break;
      case 'foxroll': if (g.phase === 'grandfin') G.rollGrand(g); else G.rollFox(g); break;
      case 'choose': G.choose(g, pid, g.grand && g.grand.kind === 'bourse' ? body.n : body.yes === true); break;
      case 'reveal': G.reveal(g, pid); break;
      case 'vote': G.vote(g, pid, body.flee === true); break;
      case 'give': G.give(g, pid, body.to, body.amount); break;
      default: throw new G.RuleError('Action inconnue.');
    }
    return {};
  }

  const json = (res, status, obj) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };
  function readBody(req) {
    return new Promise((resolve, reject) => {
      let s = '';
      req.on('data', (d) => {
        s += d;
        if (s.length > 10000) { reject(new G.RuleError('Message trop long.')); req.destroy(); }
      });
      req.on('end', () => {
        try {
          const o = JSON.parse(s || '{}');
          if (!o || typeof o !== 'object') throw new Error();
          resolve(o);
        } catch { reject(new G.RuleError('Message illisible.')); }
      });
      req.on('error', reject);
    });
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const room = rooms.get((url.searchParams.get('code') || '').toUpperCase());
    try {
      if (req.method === 'POST' && url.pathname === '/api/room') {
        const r = newRoom();
        save();
        return json(res, 200, { code: r.code, host: r.host });
      }
      if (req.method === 'POST' && url.pathname === '/api/solo') {
        const r = newSolo(await readBody(req));
        save();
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
        const out = act(room, await readBody(req));
        playBots(room);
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
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': /^\/(art|son)\//.test(name) ? 'max-age=3600' : 'no-cache' });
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
