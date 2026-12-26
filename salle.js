'use strict';
// Une partie et ses joueurs : qui a le droit de faire quoi, et ce que chaque écran voit.
// Sans réseau ni stockage : server.js (à la maison) et en-ligne.mjs (sur Internet) s'en servent tous les deux.
const crypto = require('crypto');
const G = require('./engine');
const Bots = require('./bots');

// Les quatre canards à choisir.
const PAWNS = ['bivouac', 'rafale', 'cire', 'volt'];
// Les canards fictifs portent leur nom de canard, dans la langue du joueur.
const NAMES = {
  fr: { bivouac: 'Bivouac', rafale: 'Rafale', cire: 'Ciré', volt: 'Volt' },
  en: { bivouac: 'Bivouac', rafale: 'Gust', cire: 'Drizzle', volt: 'Volt' },
};
// Une partie est oubliée un jour après le dernier geste.
const ROOM_TTL = 24 * 3600 * 1000;
const MAX_BODY = 10000;

const newCode = () => {
  const letters = 'BCDFGHJKLMNPQRSTVWXZ'; // sans voyelle : aucun vilain mot au hasard
  return Array.from({ length: 4 }, () => letters[crypto.randomInt(letters.length)]).join('');
};
const newRoom = (code) => ({
  code, host: crypto.randomUUID(), tokens: [], game: G.newGame(crypto.randomInt(2 ** 31)), touched: Date.now(),
});
// Encore jouable : ni trop vieille, ni commencée avec d'anciennes règles.
const alive = (room) => Date.now() - room.touched < ROOM_TTL && room.game.v === 7;

function parse(text) {
  if (text.length > MAX_BODY) throw new G.RuleError('Message trop long.');
  let o = null;
  try { o = JSON.parse(text || '{}'); } catch { /* illisible */ }
  if (!o || typeof o !== 'object') throw new G.RuleError('Message illisible.');
  return o;
}

const pidsOf = (room, tokens) => tokens.map((t) => room.tokens.indexOf(t)).filter((i) => i >= 0);

// L'écran d'un appareil. `online` : les jetons de tous les appareils connectés.
function snapshot(room, tokens, online) {
  const pids = pidsOf(room, tokens);
  const live = pidsOf(room, online);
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
function newSolo(code, body) {
  if (!PAWNS.includes(body.color)) throw new G.RuleError('Choisis ton canard.');
  const g = G.newGame(crypto.randomInt(2 ** 31));
  G.addPlayer(g, body.name, body.color);
  G.setYears(g, body.years);
  G.setExtras(g, body.extras);
  if (!Bots.LEVELS.includes(body.level)) throw new G.RuleError('Action inconnue.');
  const room = newRoom(code);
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
    if (!Number.isInteger(body.pid) || !room.tokens[body.pid] || (room.bots || []).includes(body.pid)) throw new G.RuleError('Joueur inconnu.');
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

module.exports = { ROOM_TTL, MAX_BODY, newCode, newRoom, newSolo, alive, parse, snapshot, act, playBots };
