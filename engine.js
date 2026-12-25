'use strict';
// Moteur de Couac Street : règles pures, sans réseau ni affichage.
// Tous les montants sont en couacs, multiples de 10.

const SHOPS = ['moulin', 'boulangerie', 'glacier'];
const ASSETS = [...SHOPS, 'panier'];
const R = {
  years: 10,
  start: 300,
  salary: 100,
  egg: 10,
  sellFee: 10,
  minPrice: 30,
  foxDrop: 30,
  foxDie: 4, // de 1 à 4 : le renard s'en va
  rebound: 40,
  foxBite: 40,
  growth: 20, // le Glacier réinvestit ce qu'il a gagné : après une bonne année, un chariot de plus et un prix plus haut
  // Mais il dépend de l'été. Au printemps, la météo annonce les chances de chaleur, sur 6.
  heat: 50,
  rain: -50,
  forecasts: [1, 2, 4, 5], // jamais une chance sur deux : la météo doit aider à décider
  startPrices: { moulin: 100, boulangerie: 100, glacier: 100 },
  eggs: { moulin: 10, boulangerie: 10, glacier: 0, panier: 10 },
  // Une seule idée à la fois, puis une année au moins pour s'y habituer.
  secretFrom: 3,
  basketFrom: 5,
  foxFrom: 7,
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
  ['glacier', 30, 3, 'Parfum vedette', 'Vase-vanille fait un carton.'],
  ['glacier', -40, 3, 'Glace fondue', 'Le congélateur est en panne.'],
  ['soleil', 20, 4, 'Bel automne', 'Du monde dans les trois commerces.'],
  ['rien', 0, 2, 'Coin-coin inutile', 'Beaucoup de bruit, aucun effet.'],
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
  name, color, cash: 0, shares: noShares(), order: null, ready: false,
  vote: null, net: 0, fees: 0, flights: 0, history: [], book: null,
});

function newGame(seed) {
  return {
    v: 3, phase: 'lobby', year: 0, rng: seed | 0, players: [], mamie: null,
    guide: true, reading: false, lessons: [], seen: [], foxYears: [],
    prices: { ...R.startPrices }, priceLog: [], board: [], fox: false, deck: [], cards: [],
    log: [], foxRoll: null, flights: null, weather: null, stand: null, carts: 0,
  };
}

const price = (s, a) => a === 'panier'
  ? Math.floor((s.prices.moulin + s.prices.boulangerie + s.prices.glacier) / 30) * 10
  : s.prices[a];
const allPrices = (s) => Object.fromEntries(ASSETS.map((a) => [a, price(s, a)]));
const wealth = (s, p) => p.cash + ASSETS.reduce((t, a) => t + p.shares[a] * price(s, a), 0);
const resale = (s, a) => Math.max(0, price(s, a) - R.sellFee);
const everyone = (s) => [...s.players, s.mamie];
const move = (s, a, v) => { s.prices[a] = Math.max(R.minPrice, s.prices[a] + v); };
const moveAll = (s, v) => SHOPS.forEach((a) => move(s, a, v));
// Chaque mouvement de prix est noté, pour dessiner les courbes.
const note = (s) => s.priceLog.push({ year: s.year, ...allPrices(s) });
// Ce que l'on peut acheter cette année : le Grand Panier arrive plus tard.
const onSale = (s) => (s.year >= R.basketFrom ? ASSETS : SHOPS);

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
  s.turn = Math.floor(random(s) * s.players.length); // qui reçoit le premier secret
  // Un renard est certain, sans que l'on sache quand ; un second est possible.
  const first = R.foxFrom + Math.floor(random(s) * 2);
  s.foxYears = [first, first + 2 + Math.floor(random(s) * 2)];
  note(s);
  everyone(s).forEach((p) => p.history.push(R.start));
  startYear(s);
}

// Le classement public. Il ne bouge qu'avec la partie, jamais au milieu des choix.
const rank = (s) => { s.board = everyone(s).map((p) => wealth(s, p)); };

function setPhase(s, phase) {
  s.phase = phase;
  if (s.mamie) rank(s);
  s.players.forEach((p) => { p.ready = false; });
}

// Une leçon met la partie en pause, une seule fois, jusqu'à ce que chacun ait compris.
const OPENING = ['bienvenue', 'part', 'nouvelles', 'oeufs', 'glacier', 'annee']; // le didacticiel, avant la première année
function teach(s, ...keys) {
  const fresh = keys.filter((k) => !s.seen.includes(k));
  s.seen.push(...fresh);
  if (s.guide) s.lessons.push(...fresh);
}

// Deux nouvelles de la même année ne se contredisent jamais : pas deux fois le même commerce,
// et rien qui baisse quand tout monte (ou l'inverse).
const everywhere = (c) => ['soleil', 'renard'].includes(c.kind);
const agree = (a, b) => a.kind !== b.kind && !((everywhere(a) || everywhere(b)) && a.value * b.value < 0);

// Deux nouvelles par an, jamais plus. D'abord publiques, puis secrètes : jamais les deux sortes à la fois.
function deal(s) {
  const draw = (ok) => s.deck.splice(s.deck.findIndex(ok), 1)[0];
  if (s.year < R.secretFrom) {
    // Une bonne nouvelle annoncée à tous, puis une surprise sur un autre commerce.
    const first = draw((c) => SHOPS.includes(c.kind) && c.value > 0);
    const second = draw((c) => SHOPS.includes(c.kind) && c.kind !== first.kind);
    s.cards = [first, second].map((c, i) => ({ ...c, owner: null, open: i === 0, shown: false }));
    return;
  }
  // Deux joueurs reçoivent chacun un secret, à tour de rôle. Tout le monde sait qui.
  const n = s.players.length;
  const turn = s.turn + 2 * (s.year - R.secretFrom);
  const first = s.foxYears.includes(s.year)
    ? { kind: 'renard', value: -R.foxDrop, title: 'Le renard !', text: 'Tous les prix plongent.' } : draw(() => true);
  const pair = [first, draw((c) => agree(first, c))];
  if (random(s) < 0.5) pair.reverse(); // le renard ne va pas toujours au même joueur
  s.cards = pair.map((c, k) => ({ ...c, owner: (turn + k) % n, open: false, shown: false }));
}

function startYear(s) {
  s.year++;
  s.log = [];
  s.fox = false;
  s.foxRoll = null;
  s.flights = null;
  const income = s.year === 1 ? R.start : R.salary;
  for (const p of everyone(s)) {
    p.cash += income;
    p.net = income;
    p.book = { start: wealth(s, p), fees: p.fees, gifts: 0, weather: 0, growth: 0 };
    p.vote = null;
    p.order = null;
  }
  // Des soleils parmi six cases : la case tirée cet été est déjà choisie, mais personne ne la connaît.
  const suns = R.forecasts[Math.floor(random(s) * R.forecasts.length)];
  s.stand = { start: s.prices.glacier };
  s.weather = { suns, pick: d6(s) - 1, value: null };
  deal(s);
  setPhase(s, 'spring');
  if (s.year === 1) teach(s, ...OPENING);
}

function startMarket(s) {
  setPhase(s, 'market');
  if (s.year === R.secretFrom) teach(s, 'secret');
  if (s.year === R.basketFrom) teach(s, 'panier', 'mamie');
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
      need(onSale(s).includes(a), 'Le Grand Panier n’est pas encore arrivé.');
      net -= n * price(s, a);
      buys[a] = n;
    } else if (n < 0) {
      need(p.shares[a] >= -n, 'Tu n’as pas autant de parts.');
      net += -n * resale(s, a);
      fees += -n * (price(s, a) - resale(s, a));
      sells[a] = -n;
    }
  }
  need(p.cash + net >= 0, 'Pas assez d’argent.');
  return { net, fees, buys, sells };
}

// Tout le monde choisit en même temps ; rien ne bouge avant le dernier choix.
function trade(s, pid, orders) {
  need(s.phase === 'market' && !s.lessons.length, 'Le marché est fermé.');
  quote(s, pid, orders);
  s.players[pid].order = Object.fromEntries(ASSETS.map((a) => [a, (orders && orders[a]) || 0]));
  if (s.players.every((p) => p.order)) closeMarket(s);
}
function undo(s, pid) {
  need(s.phase === 'market', 'Le marché est fermé.');
  s.players[pid].order = null;
}
function closeMarket(s) {
  s.players.forEach((p, i) => {
    const q = quote(s, i, p.order);
    p.cash += q.net;
    p.net = q.net;
    p.fees += q.fees;
    ASSETS.forEach((a) => { p.shares[a] += p.order[a]; });
    p.order = null;
    s.log.push({ who: i, buys: q.buys, sells: q.sells });
  });
  // Mamie met tout dans le Grand Panier, chaque année depuis la première, quoi qu'il arrive.
  const m = s.mamie;
  const n = Math.floor(m.cash / price(s, 'panier'));
  m.cash -= n * price(s, 'panier');
  m.shares.panier += n;
  if (s.year >= R.basketFrom) s.log.push({ who: 'mamie', buys: { panier: n }, sells: {} });
  setPhase(s, 'bought');
  // Le renard est toujours révélé en dernier.
  s.cards.sort((a, b) => (a.kind === 'renard') - (b.kind === 'renard'));
}

// La fin de l'été : il a fait chaud, ou il a plu. Seul le Glacier bouge.
function summerWeather(s) {
  const w = s.weather;
  w.value = w.pick < w.suns ? R.heat : R.rain;
  const before = s.prices.glacier;
  w.from = allPrices(s);
  move(s, 'glacier', w.value);
  w.to = allPrices(s);
  everyone(s).forEach((p) => { p.book.weather = p.shares.glacier * (s.prices.glacier - before); });
  note(s);
  setPhase(s, 'weather');
}

// L'automne : une nouvelle publique tombe toute seule, une nouvelle secrète attend celui qui la connaît.
function startAutumn(s) {
  setPhase(s, 'reveal');
  s.reading = false;
  if (s.cards[0].owner === null) reveal(s, null);
}

const nextCard = (s) => s.cards.findIndex((c) => !c.shown);

// Une nouvelle reste affichée tant que tout le monde n'a pas fini de la lire.
function reveal(s, pid) {
  need(s.phase === 'reveal' && !s.lessons.length, 'Rien à révéler.');
  need(!s.reading, 'Attends un instant.');
  const i = nextCard(s);
  need(i >= 0, 'Tout est déjà révélé.');
  const c = s.cards[i];
  need(pid === null || c.owner === null || c.owner === pid, 'Ce n’est pas ta carte.');
  c.shown = true;
  c.from = allPrices(s);
  s.reading = true;
  s.players.forEach((p) => { p.ready = false; });
  if (SHOPS.includes(c.kind)) move(s, c.kind, c.value);
  else if (c.kind === 'soleil') moveAll(s, c.value);
  else if (c.kind === 'renard') {
    moveAll(s, -R.foxDrop);
    s.fox = true;
    setPhase(s, 'foxvote');
    teach(s, 'renard');
  }
  c.to = allPrices(s);
  note(s);
  c.at = s.priceLog.length;
  rank(s);
}

function vote(s, pid, flee) {
  need(s.phase === 'foxvote' && !s.lessons.length, 'Pas de vote en ce moment.');
  need(s.players[pid].vote === null, 'Tu as déjà voté.');
  s.players[pid].vote = flee ? 'flee' : 'stay';
  if (s.players.some((p) => p.vote === null)) return;
  s.flights = [];
  s.players.forEach((p, i) => {
    p.net = 0;
    if (p.vote !== 'flee') return;
    p.net = ASSETS.reduce((t, a) => t + p.shares[a] * resale(s, a), 0);
    p.fees += ASSETS.reduce((t, a) => t + p.shares[a] * (price(s, a) - resale(s, a)), 0);
    p.cash += p.net;
    p.shares = noShares();
    p.flights++;
    s.flights.push(i);
  });
  setPhase(s, 'foxroll');
}

function rollFox(s) {
  need(s.phase === 'foxroll' && s.foxRoll === null, 'Le dé est déjà lancé.');
  s.foxRoll = d6(s);
  const gone = s.foxRoll <= R.foxDie;
  if (gone) s.fox = false;
  moveAll(s, gone ? R.rebound : -R.foxBite);
  note(s);
  rank(s);
}

// L'hiver, chaque part pond son œuf.
function startWinter(s) {
  setPhase(s, 'winter');
  for (const p of everyone(s)) {
    p.net = ASSETS.reduce((t, a) => t + p.shares[a] * R.eggs[a], 0);
    p.cash += p.net;
    p.picked = p === s.mamie ? { ...p.shares } : noShares();
  }
  // On ne réinvestit que ce que l'on a gagné : après une mauvaise année, pas de nouveau chariot.
  const { start } = s.stand;
  const summer = s.weather.to.glacier - s.weather.from.glacier;
  const news = s.prices.glacier - start - summer;
  const growth = summer + news > 0 ? R.growth : 0;
  if (growth) s.carts++;
  move(s, 'glacier', growth);
  everyone(s).forEach((p) => { p.book.growth = p.shares.glacier * growth; });
  s.stand = { start, summer, news, growth, end: s.prices.glacier };
  note(s);
  rank(s);
}

// La récolte : chacun ramasse ses œufs, commerce par commerce. Ils sont déjà à lui : ce qu'il oublie
// l'attend quand même, donc un joueur lent ou absent ne perd rien et ne bloque personne.
const laid = (p, a) => (R.eggs[a] ? p.shares[a] : 0);
const waitingEggs = (s, p) => (s.phase === 'winter' ? ASSETS.reduce((t, a) => t + (laid(p, a) - Math.min(laid(p, a), p.picked[a])) * R.eggs[a], 0) : 0);
function pick(s, pid, picked) {
  if (s.phase !== 'winter') return; // un œuf ramassé juste après la fin de la récolte : il est déjà compté
  const p = s.players[pid];
  for (const a of ASSETS) {
    const n = picked && picked[a] !== undefined ? picked[a] : 0;
    need(Number.isInteger(n) && n >= 0, 'Ordre illisible.');
    p.picked[a] = Math.max(p.picked[a], Math.min(n, laid(p, a)));
  }
}
// La TV arrête la récolte quand un joueur se fait attendre.
function endHarvest(s) {
  if (s.phase === 'winter' && s.players.some((p) => p.ready)) advance(s);
}

// Le compte de l'année : d'où vient chaque Couac entre le salaire et l'hiver.
function account(s, p) {
  const { start, gifts, weather, growth } = p.book;
  const end = wealth(s, p);
  const fees = p.book.fees - p.fees;
  return { start, prices: end - start - p.net - weather - growth - fees - gifts, weather, growth, eggs: p.net, fees, gifts, end };
}

function endYear(s) {
  everyone(s).forEach((p) => p.history.push(wealth(s, p)));
  if (s.year >= R.years) setPhase(s, 'end');
  else startYear(s);
}

// Argent donné à un autre joueur : acheter une information, sceller un accord...
function give(s, pid, to, amount) {
  need(!['lobby', 'end'].includes(s.phase), 'Pas d’échange en ce moment.');
  need(Number.isInteger(to) && s.players[to] && to !== pid, 'À qui ?');
  need(Number.isInteger(amount) && amount > 0 && amount % 10 === 0, 'Montant invalide.');
  need(!s.players[pid].order, 'Ton choix est déjà validé.');
  need(s.players[pid].cash >= amount, 'Pas assez d’argent.');
  s.players[pid].cash -= amount;
  s.players[to].cash += amount;
  s.players[pid].book.gifts -= amount;
  s.players[to].book.gifts += amount;
}

// « Prêt » : la partie avance quand tout le monde a suivi.
function canReady(s) {
  if (s.lessons.length || ['spring', 'bought', 'weather', 'winter', 'closing'].includes(s.phase)) return true;
  if (s.phase === 'reveal') return s.reading;
  if (s.phase === 'foxroll') return s.foxRoll !== null;
  return false;
}
function ready(s, pid) {
  need(canReady(s), 'Attends un instant.');
  s.players[pid].ready = true;
  if (s.phase === 'winter') s.players[pid].picked = { ...s.players[pid].shares };
  if (s.players.every((p) => p.ready)) advance(s);
}
function advance(s) {
  if (s.lessons.length) {
    s.lessons.shift();
    s.players.forEach((p) => { p.ready = false; });
  } else if (s.phase === 'spring') startMarket(s);
  else if (s.phase === 'bought') summerWeather(s);
  else if (s.phase === 'weather') startAutumn(s);
  else if (s.phase === 'reveal') {
    s.reading = false;
    s.players.forEach((p) => { p.ready = false; });
    const i = nextCard(s);
    if (i < 0) startWinter(s);
    else if (s.cards[i].owner === null) reveal(s, null);
  } else if (s.phase === 'foxroll') startWinter(s);
  else if (s.phase === 'winter') setPhase(s, 'closing');
  else if (s.phase === 'closing') endYear(s);
}

// Bouton « Continuer » de la TV : débloque la partie si un téléphone est absent.
function force(s) {
  if (canReady(s)) advance(s);
  else if (s.phase === 'market') s.players.forEach((p, i) => { if (s.phase === 'market' && !p.order) trade(s, i, {}); });
  else if (s.phase === 'reveal') reveal(s, null);
  else if (s.phase === 'foxvote') s.players.forEach((p, i) => { if (p.vote === null) vote(s, i, false); });
  else if (s.phase === 'foxroll') rollFox(s);
}

function setGuide(s, on) {
  s.guide = Boolean(on);
  if (!s.guide) skipLessons(s);
}
function skipLessons(s) { while (s.lessons.length) advance(s); }

function ranking(s) {
  return everyone(s)
    .map((p, i) => ({ who: i < s.players.length ? i : 'mamie', name: p.name, color: p.color, wealth: wealth(s, p) }))
    .sort((a, b) => b.wealth - a.wealth);
}

// Ce qu'un écran a le droit de voir. pids : joueurs tenus par l'appareil ([] pour la TV).
// Mamie joue depuis le début, mais n'entre au classement qu'après s'être présentée.
const metMamie = (s) => s.phase === 'end' || (s.seen.includes('mamie') && !s.lessons.includes('mamie'));

function view(s, pids) {
  const mine = new Set(pids);
  const over = s.phase === 'end';
  const pub = (p, i) => {
    const own = mine.has(i);
    const open = ['spring', 'winter', 'closing', 'foxroll'].includes(s.phase);
    const v = {
      name: p.name, color: p.color, shares: p.shares, ready: p.ready, ordered: p.order !== null,
      voted: p.vote !== null, vote: s.flights ? p.vote : null,
      // L'argent reste secret, sauf ce que tout le monde vient de voir passer.
      net: own || open ? p.net : null,
    };
    if (own || over) v.cash = p.cash - waitingEggs(s, p);
    if (own) v.order = p.order;
    // Au marché, la TV rappelle combien chacun avait en arrivant ; un don fait ensuite reste discret.
    if (s.phase === 'market') v.purse = s.board[i] - ASSETS.reduce((t, a) => t + p.shares[a] * price(s, a), 0);
    if (s.phase === 'winter') Object.assign(v, { growth: p.book.growth, picked: Object.fromEntries(ASSETS.map((a) => [a, Math.min(laid(p, a), p.picked[a])])) });
    if (s.phase === 'closing') v.account = account(s, p);
    if (over) Object.assign(v, { history: p.history, fees: p.fees, flights: p.flights });
    return v;
  };
  const next = s.phase === 'reveal' && !s.reading ? nextCard(s) : -1;
  return {
    phase: s.phase, year: s.year, years: R.years, prices: allPrices(s), onSale: onSale(s), priceLog: s.priceLog,
    guide: s.guide, lesson: s.lessons[0] || null, opening: OPENING.indexOf(s.lessons[0]) + 1, openings: OPENING.length, seen: s.seen,
    fox: s.fox, foxRoll: s.foxRoll, foxGone: s.foxRoll !== null && s.foxRoll <= R.foxDie, flights: s.flights, log: s.log,
    canReady: canReady(s),
    stand: s.stand, carts: s.carts,
    weather: s.weather && { suns: s.weather.suns, ...(s.weather.value === null ? {} : s.weather) },
    holders: s.cards.map((c) => c.owner).filter((o) => o !== null),
    nextCard: next < 0 ? null : { owner: s.cards[next].owner },
    players: s.players.map(pub),
    mamie: s.mamie && metMamie(s) ? pub(s.mamie, 'mamie') : null,
    cards: s.cards.map((c) => (c.shown || c.open || (c.owner !== null && mine.has(c.owner))
      ? { ...c } : { owner: c.owner, shown: false })),
    board: s.year ? everyone(s).map((p, i) => ({ who: i < s.players.length ? i : 'mamie', color: p.color, total: s.board[i] - waitingEggs(s, p), trend: s.board[i] - p.history[p.history.length - 1] }))
      .filter((x) => x.who !== 'mamie' || metMamie(s)).sort((x, y) => y.total - x.total) : [],
    ranking: over ? ranking(s) : null,
    rules: { start: R.start, salary: R.salary, egg: R.egg, sellFee: R.sellFee, eggs: R.eggs, growth: R.growth, heat: R.heat, rain: R.rain, foxDrop: R.foxDrop, foxDie: R.foxDie, rebound: R.rebound, foxBite: R.foxBite },
  };
}

module.exports = {
  R, SHOPS, ASSETS, RuleError, buildDeck, newGame, addPlayer, start, price, resale, wealth, quote, trade, undo,
  rollFox, reveal, vote, give, ready, pick, endHarvest, force, setGuide, skipLessons, ranking, view, canReady,
};
