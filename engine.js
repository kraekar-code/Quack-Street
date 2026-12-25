'use strict';
// Moteur de Couac Street : règles pures, sans réseau ni affichage.
// Tous les montants sont en couacs, multiples de 10 (billets de Monopoly).

const SHOPS = ['moulin', 'boulangerie', 'glacier'];
const ASSETS = [...SHOPS, 'panier'];
const R = {
  years: 8,
  start: 200,
  salary: 100,
  food: [30, 30, 40, 40, 50, 50, 60, 60],
  mishap: 50,
  sellFee: 20,
  minPrice: 10,
  foxDrop: 30,
  panicDrop: 10,
  rebound: 40,
  startPrices: { moulin: 100, boulangerie: 100, glacier: 60 },
  eggs: { moulin: 10, boulangerie: 10, glacier: 0, panier: 10 },
  cardsPerYear: 5,
  talkMs: 60000,
};

// [commerce, effet, nombre de cartes, titre, texte]
const CARD_TYPES = [
  ['moulin', 10, 7, 'Bon vent', 'Les ailes tournent rond.'],
  ['moulin', 20, 3, 'Grosse commande', 'Tout le village veut de la farine.'],
  ['moulin', -10, 4, 'Pas de vent', 'Les ailes font la sieste.'],
  ['moulin', -20, 2, 'Meule cassée', 'Il faut tout réparer.'],
  ['boulangerie', 20, 6, 'File d’attente', 'On fait la queue jusqu’au pont.'],
  ['boulangerie', 30, 3, 'Baguette d’or', 'Premier prix du concours !'],
  ['boulangerie', -20, 4, 'Four en panne', 'Pas de pain ce matin.'],
  ['boulangerie', -30, 3, 'Pain brûlé', 'Tout le quartier a senti.'],
  ['glacier', 40, 6, 'Canicule', 'Tout le monde veut une glace.'],
  ['glacier', 30, 3, 'Parfum vedette', 'Vase-vanille fait un carton.'],
  ['glacier', -30, 4, 'Été pluvieux', 'Personne au comptoir.'],
  ['glacier', -40, 3, 'Tout a fondu', 'Le congélateur a lâché.'],
  ['soleil', 20, 4, 'Grand soleil', 'Les trois commerces montent.'],
  ['renard', -R.foxDrop, 4, 'Le renard !', 'Les trois commerces plongent.'],
  ['rien', 0, 4, 'Coin-coin inutile', 'Beaucoup de bruit, aucun effet.'],
];

class RuleError extends Error {}
const need = (ok, msg) => { if (!ok) throw new RuleError(msg); };

function random(s) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const d6 = (s) => 1 + Math.floor(random(s) * 6);
function shuffle(s, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function buildDeck() {
  return CARD_TYPES.flatMap(([kind, value, count, title, text]) =>
    Array.from({ length: count }, () => ({ kind, value, title, text })));
}

const noShares = () => ({ moulin: 0, boulangerie: 0, glacier: 0, panier: 0 });
const newPlayer = (name, color) => ({
  name, color, cash: R.start, shares: noShares(), blocked: false, ready: false,
  vote: null, die: null, net: 0, detail: null, fees: 0, flights: 0, history: [],
});

function newGame(seed) {
  return {
    phase: 'lobby', year: 0, rng: seed | 0, players: [], mamie: null,
    prices: { ...R.startPrices }, priceLog: [], fox: false, deck: [], cards: [],
    order: [], turn: 0, log: [], foxRoll: null, flights: null, talkEnds: null,
  };
}

const price = (s, a) => a === 'panier'
  ? Math.floor((s.prices.moulin + s.prices.boulangerie + s.prices.glacier) / 30) * 10
  : s.prices[a];
const allPrices = (s) => Object.fromEntries(ASSETS.map((a) => [a, price(s, a)]));
const wealth = (s, p) => p.cash + ASSETS.reduce((t, a) => t + p.shares[a] * price(s, a), 0);
const everyone = (s) => [...s.players, s.mamie];
const foodPrice = (s) => R.food[s.year - 1];
const move = (s, a, v) => { s.prices[a] = Math.max(R.minPrice, s.prices[a] + v); };
const moveAll = (s, v) => SHOPS.forEach((a) => move(s, a, v));

function addPlayer(s, name, color) {
  need(s.phase === 'lobby', 'La partie a déjà commencé.');
  need(s.players.length < 4, 'La mare est pleine : 4 joueurs maximum.');
  name = String(name || '').trim().slice(0, 12);
  need(name, 'Il faut un prénom.');
  need(!s.players.some((p) => p.name.toLowerCase() === name.toLowerCase()), 'Ce prénom est déjà pris.');
  need(!s.players.some((p) => p.color === color), 'Cette couleur est déjà prise.');
  s.players.push(newPlayer(name, color));
  return s.players.length - 1;
}

function start(s) {
  need(s.phase === 'lobby', 'La partie a déjà commencé.');
  need(s.players.length >= 2, 'Il faut au moins 2 joueurs.');
  s.mamie = newPlayer('Mamie Colvert', 'mamie');
  s.deck = shuffle(s, buildDeck());
  s.priceLog.push(allPrices(s));
  everyone(s).forEach((p) => p.history.push(wealth(s, p)));
  startYear(s);
}

function setPhase(s, phase) {
  s.phase = phase;
  s.players.forEach((p) => { p.ready = false; });
}

function startYear(s) {
  s.year++;
  s.log = [];
  s.foxRoll = null;
  s.flights = null;
  for (const p of everyone(s)) {
    const interest = Math.floor(p.cash / 100) * 10;
    p.cash += interest + R.salary;
    // La première année, les joueurs prennent aussi leur mise de départ.
    const first = s.year === 1 ? R.start : 0;
    p.net = first + interest + R.salary;
    p.detail = { first, interest, salary: R.salary };
    p.vote = null;
    p.die = null;
  }
  // Une carte par joueur ; les autres restent mystérieuses jusqu'à l'automne.
  s.cards = s.deck.splice(0, R.cardsPerYear)
    .map((c, i) => ({ ...c, owner: i < s.players.length ? i : null, shown: false }));
  s.order = s.players.map((_, i) => (s.year - 1 + i) % s.players.length);
  s.turn = 0;
  setPhase(s, 'spring');
}

function startMarket(s) {
  setPhase(s, 'market');
  s.talkEnds = null;
  const m = s.mamie;
  const n = Math.max(0, Math.floor((m.cash - foodPrice(s)) / price(s, 'panier')));
  m.cash -= n * price(s, 'panier');
  m.shares.panier += n;
  s.log.push({ who: 'mamie', buys: { panier: n }, sells: {} });
}

// Calcule un ordre sans l'appliquer. orders : { moulin: +2, glacier: -1, ... }
function quote(s, pid, orders) {
  const p = s.players[pid];
  let net = 0;
  let fees = 0;
  const buys = {};
  const sells = {};
  for (const a of ASSETS) {
    const n = orders && orders[a] !== undefined ? orders[a] : 0;
    need(Number.isInteger(n), 'Ordre illisible.');
    if (n > 0) {
      need(!p.blocked, 'Tu t’es envolé : pas d’achat cet été.');
      net -= n * price(s, a);
      buys[a] = n;
    } else if (n < 0) {
      need(p.shares[a] >= -n, 'Tu n’as pas autant de parts.');
      net += -n * Math.max(0, price(s, a) - R.sellFee);
      fees += -n * Math.min(R.sellFee, price(s, a));
      sells[a] = -n;
    }
  }
  need(p.cash + net >= 0, 'Pas assez de billets.');
  return { net, fees, buys, sells };
}

function trade(s, pid, orders) {
  need(s.phase === 'market', 'Le marché est fermé.');
  need(s.order[s.turn] === pid, 'Ce n’est pas ton tour.');
  const p = s.players[pid];
  const q = quote(s, pid, orders);
  p.cash += q.net;
  p.net = q.net;
  p.detail = { trade: true };
  p.fees += q.fees;
  ASSETS.forEach((a) => { p.shares[a] += (q.buys[a] || 0) - (q.sells[a] || 0); });
  s.log.push({ who: pid, buys: q.buys, sells: q.sells });
  s.turn++;
  if (s.turn >= s.order.length) startAutumn(s);
}

function startAutumn(s) {
  // L'interdiction d'acheter ne dure qu'un été.
  s.players.forEach((p) => { p.blocked = false; });
  if (s.fox) setPhase(s, 'foxroll');
  else startReveal(s);
}

function rollFox(s) {
  need(s.phase === 'foxroll' && s.foxRoll === null, 'Le dé est déjà lancé.');
  s.foxRoll = d6(s);
  if (s.foxRoll <= 4) {
    s.fox = false;
    moveAll(s, R.rebound);
  }
}

function startReveal(s) {
  setPhase(s, 'reveal');
  // Le renard est toujours révélé en dernier.
  s.cards.sort((a, b) => (a.kind === 'renard') - (b.kind === 'renard'));
}

const nextCard = (s) => s.cards.findIndex((c) => !c.shown);

function reveal(s, pid) {
  need(s.phase === 'reveal', 'Rien à révéler.');
  const i = nextCard(s);
  need(i >= 0, 'Tout est déjà révélé.');
  const c = s.cards[i];
  need(pid === null || c.owner === null || c.owner === pid, 'Ce n’est pas ta carte.');
  c.shown = true;
  if (SHOPS.includes(c.kind)) move(s, c.kind, c.value);
  else if (c.kind === 'soleil') moveAll(s, c.value);
  else if (c.kind === 'renard') {
    // Un seul renard compte par année.
    const first = s.cards.findIndex((x) => x.kind === 'renard') === i;
    if (first) moveAll(s, -R.foxDrop);
    else c.value = 0;
  }
  if (nextCard(s) < 0 && s.cards.some((x) => x.kind === 'renard')) {
    s.fox = true;
    setPhase(s, 'foxvote');
  }
}

function vote(s, pid, flee) {
  need(s.phase === 'foxvote' && s.flights === null, 'Pas de vote en ce moment.');
  need(s.players[pid].vote === null, 'Tu as déjà voté.');
  s.players[pid].vote = flee ? 'flee' : 'stay';
  if (s.players.some((p) => p.vote === null)) return;
  s.flights = [];
  s.players.forEach((p, i) => {
    p.net = 0;
    p.detail = null;
    if (p.vote !== 'flee') return;
    p.net = ASSETS.reduce((t, a) => t + p.shares[a] * price(s, a), 0);
    p.detail = { flight: true };
    p.cash += p.net;
    p.shares = noShares();
    p.blocked = true;
    p.flights++;
    s.flights.push(i);
  });
  moveAll(s, -R.panicDrop * s.flights.length);
}

function startWinter(s) {
  setPhase(s, 'winter');
  settleWinter(s, s.mamie);
}

// Œufs, nourriture, tuile et ventes forcées : un seul échange de billets.
function settleWinter(s, p) {
  p.die = d6(s);
  const before = p.cash;
  const eggs = ASSETS.reduce((t, a) => t + p.shares[a] * R.eggs[a], 0);
  const mishap = p.die === 1 ? R.mishap : 0;
  const due = foodPrice(s) + mishap;
  p.cash += eggs;
  const forced = {};
  while (p.cash < due) {
    const held = ASSETS.filter((a) => p.shares[a] > 0);
    if (!held.length) break;
    const a = held.reduce((x, y) => (price(s, y) > price(s, x) ? y : x));
    p.shares[a]--;
    p.cash += Math.max(0, price(s, a) - R.sellFee);
    p.fees += Math.min(R.sellFee, price(s, a));
    forced[a] = (forced[a] || 0) + 1;
  }
  const waived = Math.max(0, due - p.cash);
  p.cash = Math.max(0, p.cash - due);
  p.net = p.cash - before;
  p.detail = { eggs, food: foodPrice(s), mishap, forced, waived };
}

function rollWinter(s, pid) {
  need(s.phase === 'winter', 'Ce n’est pas l’hiver.');
  need(s.players[pid].die === null, 'Tu as déjà lancé le dé.');
  settleWinter(s, s.players[pid]);
}

function endYear(s) {
  s.priceLog.push(allPrices(s));
  everyone(s).forEach((p) => p.history.push(wealth(s, p)));
  if (s.year >= R.years) setPhase(s, 'end');
  else startYear(s);
}

// Billets donnés à un autre joueur (échange d'informations, accords...).
function give(s, pid, to, amount) {
  need(!['lobby', 'end'].includes(s.phase), 'Pas d’échange en ce moment.');
  need(Number.isInteger(to) && s.players[to] && to !== pid, 'À qui ?');
  need(Number.isInteger(amount) && amount > 0 && amount % 10 === 0, 'Montant invalide.');
  need(s.players[pid].cash >= amount, 'Pas assez de billets.');
  s.players[pid].cash -= amount;
  s.players[to].cash += amount;
}

// « Prêt » : la partie avance quand tout le monde a fini de manipuler ses billets.
function canReady(s) {
  if (s.phase === 'spring' || s.phase === 'talk') return true;
  if (s.phase === 'foxroll') return s.foxRoll !== null;
  if (s.phase === 'reveal') return nextCard(s) < 0;
  if (s.phase === 'foxvote') return s.flights !== null;
  if (s.phase === 'winter') return s.players.every((p) => p.die !== null);
  return false;
}
function ready(s, pid, now) {
  need(canReady(s), 'Attends un instant.');
  s.players[pid].ready = true;
  if (s.players.every((p) => p.ready)) advance(s, now);
}
function advance(s, now) {
  if (s.phase === 'spring') {
    setPhase(s, 'talk');
    s.talkEnds = now + R.talkMs;
  } else if (s.phase === 'talk') startMarket(s);
  else if (s.phase === 'foxroll') startReveal(s);
  else if (s.phase === 'reveal' || s.phase === 'foxvote') startWinter(s);
  else if (s.phase === 'winter') endYear(s);
}

// Bouton « Continuer » de la TV : débloque la partie si un téléphone est absent.
function force(s, now) {
  if (canReady(s)) advance(s, now);
  else if (s.phase === 'market') trade(s, s.order[s.turn], {});
  else if (s.phase === 'foxroll') rollFox(s);
  else if (s.phase === 'reveal') reveal(s, null);
  else if (s.phase === 'foxvote') s.players.forEach((p, i) => { if (p.vote === null) vote(s, i, false); });
  else if (s.phase === 'winter') s.players.forEach((p, i) => { if (p.die === null) rollWinter(s, i); });
}

function ranking(s) {
  return everyone(s)
    .map((p, i) => ({ who: i < s.players.length ? i : 'mamie', name: p.name, color: p.color, wealth: wealth(s, p) }))
    .sort((a, b) => b.wealth - a.wealth);
}

// Ce qu'un écran a le droit de voir. pids : joueurs tenus par l'appareil ([] pour la TV).
function view(s, pids) {
  const mine = new Set(pids);
  const over = s.phase === 'end';
  const pub = (p, i) => {
    const own = mine.has(i);
    const v = {
      name: p.name, color: p.color, shares: p.shares, blocked: p.blocked, ready: p.ready,
      voted: p.vote !== null, vote: s.flights ? p.vote : null, die: p.die,
      // Les billets restent secrets, sauf ce que la banque annonce à voix haute.
      net: own || ['spring', 'winter'].includes(s.phase) || s.flights ? p.net : null,
      detail: own || ['spring', 'winter'].includes(s.phase) ? p.detail : null,
    };
    if (own || over) v.cash = p.cash;
    if (over) Object.assign(v, { history: p.history, fees: p.fees, flights: p.flights });
    return v;
  };
  const next = s.phase === 'reveal' ? nextCard(s) : -1;
  return {
    phase: s.phase, year: s.year, years: R.years, prices: allPrices(s), priceLog: s.priceLog,
    fox: s.fox, foxRoll: s.foxRoll, flights: s.flights, order: s.order, turn: s.turn, log: s.log,
    talkEnds: s.talkEnds, food: s.year ? foodPrice(s) : null, canReady: canReady(s),
    nextCard: next < 0 ? null : { owner: s.cards[next].owner },
    players: s.players.map(pub),
    mamie: s.mamie && { ...pub(s.mamie, 'mamie') },
    cards: s.cards.map((c) => (c.shown || (c.owner !== null && mine.has(c.owner))
      ? { ...c } : { owner: c.owner, shown: false })),
    ranking: over ? ranking(s) : null,
    rules: { sellFee: R.sellFee, start: R.start, eggs: R.eggs, rebound: R.rebound, panicDrop: R.panicDrop },
  };
}

module.exports = {
  R, SHOPS, ASSETS, RuleError, buildDeck, newGame, addPlayer, start, price, wealth, quote, trade,
  rollFox, reveal, vote, rollWinter, give, ready, force, ranking, view, canReady,
};
