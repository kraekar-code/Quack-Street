'use strict';
// Moteur de Couac Street : règles pures, sans réseau ni affichage.
// Tous les montants sont en couacs, multiples de 10.

const SHOPS = ['moulin', 'boulangerie', 'glacier'];
const ASSETS = [...SHOPS, 'panier'];
// La durée se choisit avant la partie, par tranches de dix ans.
const YEARS = [10, 20, 30];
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
  // Les nouveautés, au choix avant la partie. Chacune tient en une phrase.
  patronFrom: 2,
  patronMin: 2, // il faut au moins deux parts pour diriger un commerce
  goldenEgg: 30,
  // Le patron peut déposer un brevet dans son commerce, un par an. Chaque hiver, le brevet rapporte à lui seul un montant
  // par part qu'il a dans ce commerce, même s'il n'est plus patron.
  brevetFrom: 4,
  brevetCost: 150,
  brevetStep: 150, // le deuxième et le troisième coûtent de plus en plus cher
  brevetGain: 10,
  brevetParts: 5, // au-delà, les parts ne comptent plus : sinon le plus riche s'envole
  brevetMax: 3,
  schoolFrom: 2,
  schoolCost: 100,
  raise: 20, // ce que le métier ajoute au salaire, chaque année ensuite
  farmEvery: 5, // le fermier ramasse un œuf de plus par commerce, puis un autre toutes les cinq parts
  deal: 20, // le négociant paie sa première part de l'année moins cher, en plus de vendre sans frais
  sure: 5, // le météorologue a raison 5 fois sur 6
  becsFrom: 3,
  hand: 2,
  steal: 30,
  gift: 30,
  rumour: 20,
  // Les coups durs : chacun reçoit le même nombre de factures, sans savoir quand.
  blowFrom: 3,
  blows: 2,
  rush: 20, // vendre en urgence coûte 20 de plus par part
  // L'emprunt : de l'argent tout de suite, à rendre plus cher quelques années après.
  loanFrom: 4,
  loan: 200,
  owed: 260,
  loanYears: 3,
  // Les grands événements, jamais l'année du renard.
  grandFrom: 6,
  // La folie : un prix s'envole, on vend ou on garde, puis le dé dit si la bulle éclate.
  surge: 60,
  burst: -90,
  climb: 40,
  burstDie: 4, // de 1 à 4 : elle éclate
  // L'entrée en bourse : une entreprise vend ses premières parts. Son prix bouge pendant trois jours, cachés dans trois
  // enveloppes. Chacun en lit une en secret, puis mise. À zéro, c'est la faillite.
  stake: 100,
  stakeMax: 3,
  days: [-50, 10, 50], // une mauvaise, une moyenne et une bonne journée, aussi probables, pour une part à 100
  firms: 6, // le nombre d'entreprises qui ont un nom
  // Le prêt à la ville : une obligation. L'intérêt tombe chaque hiver, quoi qu'il arrive, mais la mise est bloquée trois hivers.
  bondFrom: 6,
  bond: 100,
  coupon: 10,
  bondYears: 3,
  // Les longues parties. Tous les dix ans, la vie augmente : ces montants doublent, pour compter encore face aux fortunes.
  growing: ['salary', 'schoolCost', 'raise', 'goldenEgg', 'steal', 'gift', 'loan', 'owed', 'deal', 'brevetCost', 'brevetStep', 'brevetGain', 'stake', 'bond', 'coupon'],
  // Et une part devenue trop chère est coupée en deux, pour rester facile à acheter.
  splitAt: 400,
};
const EXTRAS = ['patron', 'becs', 'metiers', 'durs', 'emprunt', 'grands', 'pret'];
// Un métier par joueur, et un joueur par métier.
const TRADES = ['journaliste', 'meteo', 'negociant', 'fermier'];
const BLOWS = [['toit', 80], ['barque', 90], ['docteur', 60], ['vitre', 70]];
// Les coups de bec : une carte chaque printemps, à jouer ou à garder. [carte, nombre]
const BECS = { vol: 4, longuevue: 3, rachat: 3, rumeur: 3, cadeau: 3, parapluie: 3 };
const AIMED = ['vol', 'longuevue', 'rachat']; // celles qui visent un joueur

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

const noPatrons = () => ({ moulin: null, boulangerie: null, glacier: null });
const noShares = () => ({ moulin: 0, boulangerie: 0, glacier: 0, panier: 0 });
const newPlayer = (name, color) => ({
  name, color, cash: 0, shares: noShares(), order: null, ready: false,
  vote: null, net: 0, fees: 0, flights: 0, history: [], book: null,
  paid: noShares(), school: null, sky: null, loan: null, hand: [], play: null, golds: [], goldTotal: 0, pecks: 0,
  bonds: [], town: null, bet: 0, tip: null,
});

function newGame(seed) {
  return {
    v: 7, phase: 'lobby', year: 0, years: R.years, stops: [], cut: { moulin: 1, boulangerie: 1, glacier: 1, panier: 1 }, rng: seed | 0, players: [], mamie: null,
    guide: true, reading: false, lessons: [], seen: [], foxYears: [],
    prices: { ...R.startPrices }, priceLog: [], board: [], fox: false, deck: [], cards: [],
    log: [], foxRoll: null, flights: null, weather: null, stand: null, carts: 0,
    extras: Object.fromEntries(EXTRAS.map((k) => [k, false])), blowPlan: {}, bills: [], patrons: noPatrons(), crowned: [], brevets: { moulin: [], boulangerie: [], glacier: [] }, grandPlan: {}, grand: null, firms: [], becDeck: [], becs: [], spies: [],
  };
}

// Les montants doublent à chaque nouvelle dizaine d'années.
const decade = (y) => Math.max(0, Math.floor((y - 1) / 10));
const scale = (s) => 2 ** decade(s.year);
const sum = (s, k) => R[k] * scale(s);
// Le Grand Panier suit les trois commerces, même quand leurs parts ont été coupées en deux.
const price = (s, a) => a === 'panier'
  ? Math.floor(SHOPS.reduce((t, x) => t + s.prices[x] * s.cut[x], 0) / (30 * s.cut.panier)) * 10
  : s.prices[a];
const allPrices = (s) => Object.fromEntries(ASSETS.map((a) => [a, price(s, a)]));
// La fortune : l'argent, les parts, ce que la ville rendra et la mise en bourse, moins ce que l'on doit encore.
const lent = (p) => p.bonds.reduce((t, b) => t + b.amount, 0);
const staked = (s, p) => (p.bet && s.phase === 'grandfin' ? p.bet * s.grand.path[s.grand.path.length - 1] : 0);
const wealth = (s, p) => p.cash - (p.loan ? p.loan.owed : 0) + lent(p) + staked(s, p) + ASSETS.reduce((t, a) => t + p.shares[a] * price(s, a), 0);
const resale = (s, a, p) => Math.max(0, price(s, a) - (p && p.school === 'negociant' ? 0 : R.sellFee));
// Le rabais du négociant, une fois par an, sur ses achats.
const rebate = (s, p) => (p.school === 'negociant' ? sum(s, 'deal') : 0);
// Ce que les parts ont coûté, pour savoir ce qu'on y gagne. En vendre une partie emporte la même partie du coût.
function put(p, a, n, amount) { p.shares[a] += n; p.paid[a] += amount; }
function take(p, a, n) { p.paid[a] = n >= p.shares[a] ? 0 : p.paid[a] * (1 - n / p.shares[a]); p.shares[a] -= n; }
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
  name = (typeof name === 'string' ? name : '').trim().slice(0, 12);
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
  for (let y = s.foxYears[1]; s.years > 10 && y < s.years;) { y += 4 + Math.floor(random(s) * 3); s.foxYears.push(y); }
  if (s.extras.durs) planBlows(s);
  if (s.extras.grands) planGrands(s);
  note(s);
  everyone(s).forEach((p) => p.history.push(R.start));
  startYear(s);
}

// Les grands événements alternent, avec trois ou quatre ans entre deux.
function planGrands(s) {
  const kinds = shuffle(s, ['folie', 'bourse']);
  for (let y = R.grandFrom, k = 0; y <= s.years; y += 3 + Math.floor(random(s) * 2)) {
    while (s.foxYears.includes(y)) y++;
    if (y <= s.years) s.grandPlan[y] = kinds[k++ % 2];
  }
}

// Qui reçoit une facture, et quand : autant pour chacun, jamais deux la même année tant que c'est possible.
function planBlows(s) {
  for (let y = 1; y < s.years; y += 10) planDecade(s, Array.from({ length: 10 }, (_, i) => y + i).filter((x) => x >= R.blowFrom));
}
function planDecade(s, years) {
  const who = shuffle(s, s.players.flatMap((_, i) => Array(R.blows).fill(i)));
  const plan = (y, w) => { (s.blowPlan[y] ||= []).push({ who: w, what: Math.floor(random(s) * BLOWS.length) }); };
  shuffle(s, years).slice(0, who.length).forEach((y, k) => plan(y, who[k]));
  // Mamie en reçoit autant que les autres, une fois qu'on la connaît.
  shuffle(s, years.filter((y) => y >= R.basketFrom)).slice(0, R.blows).forEach((y) => plan(y, 'mamie'));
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
  const draw = (ok) => {
    if (!s.deck.some(ok)) s.deck = shuffle(s, buildDeck()); // paquet épuisé : on remélange
    return s.deck.splice(s.deck.findIndex(ok), 1)[0];
  };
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
  const income = s.year === 1 ? R.start : sum(s, 'salary');
  for (const p of everyone(s)) {
    p.net = income + (p.school ? sum(s, 'raise') : 0);
    p.cash += p.net;
    p.book = { start: wealth(s, p) - p.net, salary: p.net, fees: p.fees, gifts: 0, weather: 0, growth: 0, gold: 0, becs: 0, school: 0, blow: 0, interest: 0, works: 0, town: 0 };
    p.play = null;
    p.vote = null;
    p.order = null;
  }
  // Des soleils parmi six cases : la case tirée cet été est déjà choisie, mais personne ne la connaît.
  const suns = R.forecasts[Math.floor(random(s) * R.forecasts.length)];
  s.stand = { start: s.prices.glacier };
  s.becs = [];
  s.spies = [];
  s.bills = [];
  s.crowned = [];
  s.grand = null;
  s.weather = { suns, pick: d6(s) - 1, value: null };
  deal(s);
  s.players.forEach((p, i) => {
    // Le journaliste lit une lettre de plus ; le météorologue sait quel temps il fera.
    const letter = p.school === 'journaliste' ? s.cards.find((c) => c.owner !== null && c.owner !== i) : null;
    if (letter) s.spies.push({ by: i, to: letter.owner });
    p.sky = p.school === 'meteo' ? ((s.weather.pick < suns) === (d6(s) <= R.sure) ? 'chaud' : 'pluie') : null;
  });
  setPhase(s, 'spring');
  if (s.year === 1) teach(s, ...OPENING);
  if (s.extras.becs && s.year >= R.becsFrom) {
    teach(s, 'becs');
    s.players.forEach((p) => { if (p.hand.length < R.hand) p.hand.push(drawBec(s)); });
  }
}

// --- Les coups de bec : choisis en secret au printemps, puis montrés à tous avant les achats.
function drawBec(s) {
  if (!s.becDeck.length) s.becDeck = shuffle(s, Object.entries(BECS).flatMap(([k, n]) => Array(n).fill(k)));
  return s.becDeck.pop();
}
// On ne vise jamais le dernier du classement : personne ne se fait écraser.
function shielded(s, i) {
  const w = s.players.map((p) => wealth(s, p));
  return w[i] === Math.min(...w) && w.some((x) => x > w[i]);
}
function canAim(s, pid, card, to, shop) {
  if (to === pid || !s.players[to] || shielded(s, to)) return false;
  if (card === 'longuevue') return s.cards.some((c) => c.owner === to && !c.open);
  if (card === 'rachat') return shop === undefined ? ASSETS.some((a) => s.players[to].shares[a]) : s.players[to].shares[shop] > 0;
  return true;
}
function peck(s, pid, play) {
  need(s.phase === 'spring' && !s.lessons.length, 'Ce n’est pas le moment.');
  const p = s.players[pid];
  need(!p.ready, 'Ton choix est déjà validé.');
  if (!play) { p.play = null; return; }
  const { card, to, shop } = play;
  need(p.hand.includes(card) && card !== 'parapluie', 'Tu n’as pas cette carte.');
  if (card === 'rumeur') need(SHOPS.includes(shop), 'Choisis un commerce.');
  if (AIMED.includes(card)) need(Number.isInteger(to) && canAim(s, pid, card, to, card === 'rachat' ? shop || '' : undefined), 'À qui ?');
  if (card === 'rachat') need(p.cash >= price(s, shop), 'Pas assez d’argent.');
  p.play = { card, to: AIMED.includes(card) ? to : null, shop: ['rachat', 'rumeur'].includes(card) ? shop : null };
}
function playBecs(s) {
  const n = s.players.length;
  const hit = new Set(); // un joueur n'est visé qu'une fois par an
  for (let k = 0; k < n; k++) {
    const by = (s.year + k) % n;
    const p = s.players[by];
    if (!p.play) continue;
    const { card, to, shop } = p.play;
    const target = s.players[to];
    const e = { by, card, to, shop, n: 0, ok: true };
    p.play = null;
    s.becs.push(e);
    if (target && (hit.has(to) || (card === 'rachat' && (!target.shares[shop] || p.cash < price(s, shop))))) {
      e.ok = false; // trop tard : la carte revient dans sa main
      continue;
    }
    p.hand.splice(p.hand.indexOf(card), 1);
    p.pecks++;
    if (target) {
      hit.add(to);
      const shell = target.hand.indexOf('parapluie');
      if (shell >= 0) { target.hand.splice(shell, 1); e.ok = false; e.shell = true; continue; }
    }
    if (card === 'vol') {
      e.n = Math.min(sum(s, 'steal'), target.cash);
      target.cash -= e.n; target.book.becs -= e.n;
      p.cash += e.n; p.book.becs += e.n;
    } else if (card === 'cadeau') {
      e.n = sum(s, 'gift');
      p.cash += e.n; p.book.becs += e.n;
    } else if (card === 'longuevue') s.spies.push({ by, to });
    else if (card === 'rachat') {
      e.n = price(s, shop);
      p.cash -= e.n; put(p, shop, 1, e.n);
      target.cash += e.n; take(target, shop, 1);
    } else {
      const was = price(s, shop);
      move(s, shop, -R.rumour);
      e.n = price(s, shop) - was;
    }
  }
  if (!s.becs.length) return false;
  note(s);
  s.stand.start = s.prices.glacier;
  updatePatrons(s);
  setPhase(s, 'becs');
  return true;
}

// Le patron d'un commerce : celui qui a le plus de parts. À égalité, celui qui dirige déjà garde sa place.
function updatePatrons(s) {
  if (!s.extras.patron || s.year < R.patronFrom) return;
  for (const a of SHOPS) {
    const most = Math.max(...s.players.map((p) => p.shares[a]));
    const top = most < R.patronMin ? [] : s.players.map((p, i) => i).filter((i) => s.players[i].shares[a] === most);
    const was = s.patrons[a];
    const now = top.includes(was) ? was : top.length === 1 ? top[0] : null;
    if (now !== was) { s.patrons[a] = now; s.crowned.push({ shop: a, from: was, to: now }); }
  }
}
// Ce que rapporte un brevet à son inventeur : un montant par part qu'il a dans ce commerce.
const royalty = (s, i, a) => Math.min(R.brevetParts, s.players[i].shares[a]) * sum(s, 'brevetGain');
// Les œufs d'or d'un joueur : un par commerce qu'il dirige, puis un par brevet qui rapporte.
const golds = (s, i) => [...SHOPS.filter((a) => s.patrons[a] === i).map(() => sum(s, 'goldenEgg')), ...SHOPS.flatMap((a) => s.brevets[a].filter((o) => o === i).map(() => royalty(s, i, a)).filter(Boolean))];
const patentCost = (s, a) => sum(s, 'brevetCost') + s.brevets[a].length * sum(s, 'brevetStep');
const canPatent = (s, i, a) => s.extras.patron && s.year >= R.brevetFrom && s.year < s.years && SHOPS.includes(a) && s.patrons[a] === i && s.brevets[a].length < R.brevetMax;
const canStudy = (s, p) => s.extras.metiers && s.year >= R.schoolFrom && s.year < s.years && !p.school;
// Un métier choisi par un autre n'est plus libre, même pendant les achats.
const openTrades = (s, p) => TRADES.filter((t) => !s.players.some((q) => q !== p && (q.school === t || (q.order && q.order.school === t))));
const canBorrow = (s, p) => s.extras.emprunt && !p.loan && s.year >= R.loanFrom && s.year + R.loanYears <= s.years;

const canLend = (s) => s.extras.pret && s.year >= R.bondFrom && s.year + R.bondYears - 1 <= s.years;

// L'entrée en bourse a lieu au printemps, quand la paie vient de tomber.
function openMarket(s) { if (s.grandPlan[s.year] !== 'bourse' || !startGrand(s)) startMarket(s); }
function startMarket(s) {
  setPhase(s, 'market');
  s.crowned = [];
  if (s.extras.metiers && s.year === R.schoolFrom) teach(s, 'metiers');
  if (s.extras.durs && s.year === R.blowFrom) teach(s, 'durs');
  if (s.extras.emprunt && s.year === R.loanFrom) teach(s, 'emprunt');
  if (s.extras.patron && s.year === R.patronFrom) teach(s, 'patron');
  if (s.extras.patron && s.year === R.brevetFrom) teach(s, 'brevet');
  if (s.extras.pret && s.year === R.bondFrom) teach(s, 'pret');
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
      net += -n * resale(s, a, p);
      fees += -n * (price(s, a) - resale(s, a, p));
      sells[a] = -n;
    }
  }
  if (Object.keys(buys).length) net += rebate(s, p);
  if (orders && orders.school) {
    need(canStudy(s, p), 'Pas de formation en ce moment.');
    need(openTrades(s, p).includes(orders.school), 'Ce métier est déjà pris.');
    net -= sum(s, 'schoolCost');
  }
  if (orders && orders.loan) {
    need(orders.loan === true && canBorrow(s, p), 'Pas d’emprunt en ce moment.');
    net += sum(s, 'loan');
  }
  if (orders && orders.brevet) {
    need(canPatent(s, pid, orders.brevet), 'Seul le patron peut déposer un brevet.');
    net -= patentCost(s, orders.brevet);
  }
  if (orders && orders.lend) {
    need(Number.isInteger(orders.lend) && orders.lend > 0 && canLend(s), 'La ville n’emprunte pas en ce moment.');
    net -= orders.lend * sum(s, 'bond');
  }
  need(p.cash + net >= 0, 'Pas assez d’argent.');
  return { net, fees, buys, sells };
}

// Tout le monde choisit en même temps ; rien ne bouge avant le dernier choix.
function trade(s, pid, orders) {
  need(s.phase === 'market' && !s.lessons.length, 'Le marché est fermé.');
  quote(s, pid, orders);
  s.players[pid].order = Object.fromEntries(ASSETS.map((a) => [a, (orders && orders[a]) || 0]));
  if (orders && orders.school) s.players[pid].order.school = orders.school;
  if (orders && orders.loan) s.players[pid].order.loan = true;
  if (orders && orders.brevet) s.players[pid].order.brevet = orders.brevet;
  if (orders && orders.lend) s.players[pid].order.lend = orders.lend;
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
    for (const a in q.sells) take(p, a, q.sells[a]);
    for (const a in q.buys) put(p, a, q.buys[a], q.buys[a] * price(s, a));
    const [first] = Object.keys(q.buys);
    if (first) p.paid[first] -= rebate(s, p);
    const { school = null, loan = false, brevet = null, lend = 0 } = p.order;
    for (let k = 0; k < lend; k++) p.bonds.push({ amount: sum(s, 'bond'), coupon: sum(s, 'coupon'), due: s.year + R.bondYears - 1 });
    if (brevet) { p.book.works -= patentCost(s, brevet); s.brevets[brevet].push(i); }
    if (school) { p.school = school; p.book.school = -sum(s, 'schoolCost'); }
    if (loan) { p.loan = { owed: sum(s, 'owed'), due: s.year + R.loanYears }; p.book.interest = sum(s, 'loan') - sum(s, 'owed'); }
    p.order = null;
    s.log.push({ who: i, buys: q.buys, sells: q.sells, school, loan, brevet, lend });
  });
  // Mamie met tout dans le Grand Panier, chaque année depuis la première, quoi qu'il arrive.
  const m = s.mamie;
  if (s.extras.metiers && s.year === R.schoolFrom) { // elle investit d'abord en elle-même
    m.cash -= R.schoolCost;
    m.school = 'mamie';
    m.book.school = -R.schoolCost;
  }
  // Avec les coups durs, elle garde de quoi payer une facture : elle n'a jamais à vendre.
  const aside = s.extras.durs && s.year >= R.blowFrom ? 100 * scale(s) : 0;
  const n = Math.max(0, Math.floor((m.cash - aside) / price(s, 'panier')));
  m.cash -= n * price(s, 'panier');
  put(m, 'panier', n, n * price(s, 'panier'));
  if (s.year >= R.basketFrom) s.log.push({ who: 'mamie', buys: { panier: n }, sells: {} });
  updatePatrons(s);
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
    p.net = ASSETS.reduce((t, a) => t + p.shares[a] * resale(s, a, p), 0);
    p.fees += ASSETS.reduce((t, a) => t + p.shares[a] * (price(s, a) - resale(s, a, p)), 0);
    p.cash += p.net;
    p.shares = noShares();
    p.paid = noShares();
    p.flights++;
    s.flights.push(i);
  });
  updatePatrons(s);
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

// --- Les grands événements : chacun choisit en secret, puis tout se découvre.
// La folie touche le commerce que le plus de joueurs possèdent ; l'entrée en bourse a lieu avant les achats.
function startGrand(s) {
  const kind = s.grandPlan[s.year];
  const g = { kind, shop: null, payers: [], ok: null, roll: null, from: allPrices(s), to: null };
  s.players.forEach((p) => { p.vote = null; p.net = 0; });
  if (kind === 'folie') {
    const fans = (a) => s.players.filter((p) => p.shares[a]).length * 100 + s.players.reduce((t, p) => t + p.shares[a], 0);
    g.shop = shuffle(s, [...SHOPS]).sort((a, b) => fans(b) - fans(a))[0];
    move(s, g.shop, R.surge);
    g.crest = price(s, g.shop); // le prix au moment du choix
    note(s);
    s.players.forEach((p) => { if (!p.shares[g.shop]) p.vote = 'none'; });
  } else {
    if (s.players.filter((p) => p.cash >= sum(s, 'stake')).length < 2) return false; // trop de poches vides cette fois
    s.firms = s.firms.length ? s.firms : shuffle(s, Array.from({ length: R.firms }, (_, i) => i));
    g.firm = s.firms.pop();
    g.path = [sum(s, 'stake')];
    g.days = Array.from({ length: 3 }, () => R.days[Math.floor(random(s) * 3)] * scale(s));
    // Chacun lit une des trois enveloppes. À quatre, deux joueurs lisent la même.
    const from = Math.floor(random(s) * 3);
    s.players.forEach((p, i) => { p.bet = 0; p.tip = (from + i) % 3; if (p.cash < sum(s, 'stake')) p.vote = 'none'; });
  }
  s.grand = g;
  setPhase(s, s.players.every((p) => p.vote) ? 'grandfin' : 'grand');
  teach(s, kind);
  return true;
}
// Pour la folie, vendre ou non ; pour l'entrée en bourse, combien de parts, de zéro à trois.
function choose(s, pid, choice) {
  need(s.phase === 'grand' && !s.lessons.length, 'Pas de vote en ce moment.');
  need(s.players[pid].vote === null, 'Tu as déjà voté.');
  const market = s.grand.kind === 'bourse';
  const n = market ? choice : 0;
  need(!market || (Number.isInteger(n) && n >= 0 && n <= R.stakeMax), 'Mise illisible.');
  need(s.players[pid].cash >= n * sum(s, 'stake'), 'Pas assez d’argent.');
  s.players[pid].vote = (market ? n > 0 : choice === true) ? 'yes' : 'no';
  s.players[pid].bet = n;
  if (s.players.some((p) => p.vote === null)) return;
  const g = s.grand;
  s.players.forEach((p, i) => {
    // Un don fait après la mise peut avoir vidé la poche : on ne mise que ce que l'on a.
    p.bet = Math.min(p.bet, Math.floor(p.cash / sum(s, 'stake')));
    if (g.kind === 'bourse' && p.vote === 'yes' && !p.bet) p.vote = 'no';
    if (p.vote !== 'yes') return;
    g.payers.push(i);
    if (g.kind === 'folie') {
      const n = p.shares[g.shop];
      p.net = n * resale(s, g.shop, p);
      p.fees += n * price(s, g.shop) - p.net;
      take(p, g.shop, n);
    } else p.net = -p.bet * sum(s, 'stake');
    p.cash += p.net;
  });
  if (g.kind === 'bourse') g.bets = s.players.map((p) => p.bet);
  updatePatrons(s);
  setPhase(s, 'grandfin');
}
// Une enveloppe s'ouvre, le prix bouge. À la troisième, ou à la faillite, tout le monde revend et récupère son argent.
const opened = (g) => g.path.length > 3 || g.path[g.path.length - 1] === 0;
function openDay(s) {
  const g = s.grand;
  need(s.phase === 'grandfin' && !s.lessons.length && !opened(g), 'Tout est déjà ouvert.');
  const now = Math.max(0, g.path[g.path.length - 1] + g.days[g.path.length - 1]);
  g.path.push(now);
  if (opened(g)) {
    g.ok = now > g.path[0];
    s.players.forEach((p) => {
      const back = p.bet * now;
      p.net += back;
      p.book.works += p.net;
      p.cash += back;
      p.bet = 0;
    });
  }
  rank(s);
}
function rollGrand(s) {
  const g = s.grand;
  if (g && g.kind === 'bourse') { openDay(s); return; }
  need(s.phase === 'grandfin' && !s.lessons.length && g.kind === 'folie' && g.roll === null, 'Le dé est déjà lancé.');
  g.roll = d6(s);
  g.ok = g.roll > R.burstDie;
  move(s, g.shop, g.ok ? R.climb : R.burst);
  g.to = allPrices(s);
  note(s);
  rank(s);
}

// --- Ce que l'on doit, on le paie : un coup dur, ou un emprunt à rendre. Sans assez d'argent, on vend.
function startBills(s) {
  for (const { who, what } of s.blowPlan[s.year] || []) s.bills.push({ who, kind: BLOWS[what][0], amount: BLOWS[what][1] * scale(s) });
  s.players.forEach((p, who) => { if (p.loan && p.loan.due === s.year) s.bills.push({ who, kind: 'emprunt', amount: p.loan.owed }); });
  if (!s.bills.length) { startWinter(s); return; }
  s.bills.forEach((b) => Object.assign(b, { paid: null, sells: {}, forced: false }));
  setPhase(s, 'bills');
  s.players.forEach((p, i) => { p.net = 0; if (owes(s, i) && owes(s, i) <= p.cash) settle(s, i, {}); });
  if (owes(s, 'mamie')) settle(s, 'mamie', {});
}
const whoIs = (s, i) => (i === 'mamie' ? s.mamie : s.players[i]);
// Vendre dans l'urgence coûte plus cher que vendre au marché, mais jamais plus de la moitié du prix.
const rushed = (s, a, p) => Math.max(Math.floor(price(s, a) / 20) * 10, resale(s, a, p) - R.rush);
// Casser un prêt avant la fin coûte la même chose, sur chaque prêt. On commence par les plus petits.
const broken = (p, n) => [...p.bonds].sort((a, b) => a.amount - b.amount || b.due - a.due).slice(0, n);
const rescue = (p, n) => broken(p, n).reduce((t, b) => t + b.amount - R.sellFee - R.rush, 0);
const owes = (s, i) => s.bills.reduce((t, b) => t + (b.who === i && b.paid === null ? b.amount : 0), 0);
// Vendre juste ce qu'il faut. Celui qui n'a plus rien paie ce qu'il peut : personne ne descend sous zéro.
function settle(s, pid, sells) {
  const mine = s.bills.filter((b) => b.who === pid && b.paid === null);
  need(s.phase === 'bills' && mine.length, 'Rien à payer.');
  const p = whoIs(s, pid);
  let cash = p.cash;
  let fees = 0;
  const sold = {};
  for (const a of ASSETS) {
    const n = (sells && sells[a]) || 0;
    need(Number.isInteger(n) && n >= 0 && n <= p.shares[a], 'Tu n’as pas autant de parts.');
    if (n) sold[a] = n;
    cash += n * rushed(s, a, p);
    fees += n * (price(s, a) - rushed(s, a, p));
  }
  const bonds = (sells && sells.pret) || 0;
  need(Number.isInteger(bonds) && bonds >= 0 && bonds <= p.bonds.length, 'Tu n’as pas autant de prêts.');
  cash += rescue(p, bonds);
  fees += bonds * (R.sellFee + R.rush);
  const due = owes(s, pid);
  need(cash >= due || (bonds === p.bonds.length && ASSETS.every((a) => p.shares[a] === (sold[a] || 0))), 'Il faut vendre encore un peu.');
  for (const a in sold) take(p, a, sold[a]);
  if (bonds) { const gone = broken(p, bonds); p.bonds = p.bonds.filter((b) => !gone.includes(b)); sold.pret = bonds; }
  p.fees += fees;
  for (const b of mine) {
    b.paid = Math.min(cash, b.amount);
    b.sells = sold;
    b.forced = Object.keys(sold).length > 0;
    cash -= b.paid;
    if (b.kind === 'emprunt') { p.book.interest += b.amount - b.paid; p.loan = null; } else p.book.blow -= b.paid;
  }
  p.cash = cash;
  updatePatrons(s);
  rank(s);
}
// Joueur absent : la TV vend pour lui les parts les moins chères, jusqu'à avoir assez.
function cheapest(s, pid) {
  const p = whoIs(s, pid);
  const sold = {};
  let cash = p.cash;
  for (const a of [...ASSETS].sort((x, y) => price(s, x) - price(s, y))) {
    for (; cash < owes(s, pid) && (sold[a] || 0) < p.shares[a]; cash += rushed(s, a, p)) sold[a] = (sold[a] || 0) + 1;
  }
  for (let n = 1; cash + rescue(p, n - 1) < owes(s, pid) && n <= p.bonds.length; n++) sold.pret = n;
  return sold;
}

// L'hiver, chaque part pond son œuf.
function startWinter(s) {
  setPhase(s, 'winter');
  for (const p of everyone(s)) {
    p.net = ASSETS.reduce((t, a) => t + laid(p, a) * R.eggs[a], 0);
    p.picked = { ...(p === s.mamie ? p.shares : noShares()), gold: 0 };
    p.golds = golds(s, s.players.indexOf(p));
    p.goldTotal += p.golds.length;
    p.book.gold = p.golds.reduce((t, n) => t + n, 0);
    p.cash += p.net + p.book.gold;
    // La ville verse l'intérêt de chaque prêt, et rend la mise de ceux qui arrivent à leur fin.
    p.town = { interest: p.bonds.reduce((t, b) => t + b.coupon, 0), back: p.bonds.reduce((t, b) => t + (b.due === s.year ? b.amount : 0), 0) };
    p.book.town = p.town.interest;
    p.cash += p.town.interest + p.town.back;
    p.bonds = p.bonds.filter((b) => b.due > s.year);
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
const laid = (p, a) => (R.eggs[a] && p.shares[a] ? p.shares[a] + (p.school === 'fermier' ? Math.ceil(p.shares[a] / R.farmEvery) : 0) : 0);
const waitingEggs = (s, p) => (s.phase === 'winter' ? p.golds.slice(p.picked.gold).reduce((t, n) => t + n, 0) + ASSETS.reduce((t, a) => t + (laid(p, a) - Math.min(laid(p, a), p.picked[a])) * R.eggs[a], 0) : 0);
function pick(s, pid, picked) {
  if (s.phase !== 'winter') return; // un œuf ramassé juste après la fin de la récolte : il est déjà compté
  const p = s.players[pid];
  for (const a of ASSETS) {
    const n = picked && picked[a] !== undefined ? picked[a] : 0;
    need(Number.isInteger(n) && n >= 0, 'Ordre illisible.');
    p.picked[a] = Math.max(p.picked[a], Math.min(n, laid(p, a)));
  }
  if (Number.isInteger(picked && picked.gold)) p.picked.gold = Math.max(p.picked.gold, Math.min(picked.gold, p.golds.length));
}
// La TV arrête la récolte quand un joueur se fait attendre.
function endHarvest(s) {
  if (s.phase === 'winter' && s.players.some((p) => p.ready)) advance(s);
}

// Le compte de l'année : d'où vient chaque Couac, du salaire jusqu'à l'hiver.
function account(s, p) {
  const { start, salary, gifts, weather, growth, gold, becs, school, blow, interest, works, town } = p.book;
  const end = wealth(s, p);
  const fees = p.book.fees - p.fees;
  return { start, salary, prices: end - start - salary - p.net - weather - growth - fees - gifts - gold - becs - school - blow - interest - works - town, weather, growth, eggs: p.net, gold, becs, school, blow, interest, works, town, fees, gifts, end };
}

function endYear(s) {
  everyone(s).forEach((p) => p.history.push(wealth(s, p)));
  if (s.year >= s.years) { setPhase(s, 'end'); return; }
  s.stops = s.year % 10 ? [] : [{ kind: 'dixans', from: scale(s), to: scale(s) * 2 }];
  // Une part trop chère est coupée en deux : deux fois plus de parts, deux fois moins chères, et la même fortune.
  if (s.year >= 10) for (const a of ASSETS) if (price(s, a) >= R.splitAt && price(s, a) % 20 === 0) s.stops.push({ kind: 'division', shop: a, from: price(s, a), to: price(s, a) / 2 });
  if (s.stops.length) openStop(s);
  else startYear(s);
}
// Entre deux années, une étape à la fois : le cap des dix ans, ou une part coupée en deux.
function openStop(s) {
  const { kind, shop: a } = s.stops[0];
  if (kind === 'division') {
    s.cut[a] *= 2;
    if (a !== 'panier') s.prices[a] /= 2;
    everyone(s).forEach((p) => { p.shares[a] *= 2; });
    s.priceLog.forEach((l) => { l[a] /= 2; }); // la courbe garde sa forme
  }
  setPhase(s, 'etape');
}
function nextStop(s) {
  s.stops.shift();
  if (s.stops.length) openStop(s);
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
  if (s.lessons.length || ['spring', 'becs', 'bought', 'weather', 'winter', 'closing', 'etape'].includes(s.phase)) return true;
  if (s.phase === 'reveal') return s.reading;
  if (s.phase === 'foxroll') return s.foxRoll !== null;
  if (s.phase === 'grandfin') return s.grand.kind === 'bourse' ? opened(s.grand) : s.grand.roll !== null;
  if (s.phase === 'bills') return s.bills.every((b) => b.paid !== null);
  return false;
}
function ready(s, pid) {
  need(canReady(s), 'Attends un instant.');
  s.players[pid].ready = true;
  if (s.phase === 'winter') s.players[pid].picked = { ...s.players[pid].shares, gold: s.players[pid].golds.length };
  if (s.players.every((p) => p.ready)) advance(s);
}
function advance(s) {
  if (s.lessons.length) {
    s.lessons.shift();
    s.players.forEach((p) => { p.ready = false; });
  } else if (s.phase === 'spring') { if (!playBecs(s)) openMarket(s); }
  else if (s.phase === 'becs') openMarket(s);
  else if (s.phase === 'grandfin') { if (s.grand.kind === 'bourse') startMarket(s); else startBills(s); }
  else if (s.phase === 'bought') summerWeather(s);
  else if (s.phase === 'weather') startAutumn(s);
  else if (s.phase === 'reveal') {
    s.reading = false;
    s.players.forEach((p) => { p.ready = false; });
    const i = nextCard(s);
    if (i < 0) { if (s.grandPlan[s.year] !== 'folie' || !startGrand(s)) startBills(s); }
    else if (s.cards[i].owner === null) reveal(s, null);
  } else if (s.phase === 'foxroll') startBills(s);
  else if (s.phase === 'bills') startWinter(s);
  else if (s.phase === 'winter') setPhase(s, 'closing');
  else if (s.phase === 'closing') endYear(s);
  else if (s.phase === 'etape') nextStop(s);
}

// Bouton « Continuer » de la TV : débloque la partie si un téléphone est absent.
function force(s) {
  if (canReady(s)) advance(s);
  else if (s.phase === 'market') s.players.forEach((p, i) => { if (s.phase === 'market' && !p.order) trade(s, i, {}); });
  else if (s.phase === 'reveal') reveal(s, null);
  else if (s.phase === 'foxvote') s.players.forEach((p, i) => { if (p.vote === null) vote(s, i, false); });
  else if (s.phase === 'foxroll') rollFox(s);
  else if (s.phase === 'grand') s.players.forEach((p, i) => { if (s.phase === 'grand' && p.vote === null) choose(s, i, s.grand.kind === 'bourse' ? 0 : false); });
  else if (s.phase === 'grandfin') rollGrand(s);
  else if (s.phase === 'bills') s.players.forEach((p, i) => { if (owes(s, i)) settle(s, i, cheapest(s, i)); });
}

function setExtras(s, on) {
  need(s.phase === 'lobby', 'La partie a déjà commencé.');
  for (const k of EXTRAS) if (on && typeof on[k] === 'boolean') s.extras[k] = on[k];
}
function setYears(s, n) {
  need(s.phase === 'lobby', 'La partie a déjà commencé.');
  need(YEARS.includes(n), 'Durée inconnue.');
  s.years = n;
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
    const open = ['spring', 'winter', 'closing', 'foxroll', 'grandfin'].includes(s.phase);
    const v = {
      name: p.name, color: p.color, shares: p.shares, ready: p.ready, ordered: p.order !== null,
      voted: p.vote !== null, vote: s.flights || s.phase === 'grandfin' ? p.vote : null,
      // L'argent reste secret, sauf ce que tout le monde vient de voir passer.
      net: own || open ? p.net : null,
    };
    if (own || over) v.cash = p.cash - waitingEggs(s, p);
    if (own) Object.assign(v, { paid: p.paid, patents: Object.fromEntries(SHOPS.filter((a) => canPatent(s, i, a)).map((a) => [a, patentCost(s, a)])), order: p.order, hand: p.hand, play: p.play, canStudy: canStudy(s, p), canBorrow: canBorrow(s, p), canLend: canLend(s), sky: p.sky });
    v.school = p.school;
    v.loan = p.loan;
    v.bonds = p.bonds;
    if (s.grand && s.grand.kind === 'bourse') { v.bet = own || s.phase === 'grandfin' ? p.bet : null; if (own) v.tip = { day: p.tip, move: s.grand.days[p.tip] }; }
    if (own && s.phase === 'bills') v.rescue = Array.from({ length: p.bonds.length + 1 }, (_, n) => rescue(p, n));
    if (s.phase === 'spring' && s.extras.becs) v.safe = shielded(s, i);
    // Au marché, la TV rappelle combien chacun avait en arrivant ; un don fait ensuite reste discret.
    if (s.phase === 'market') v.purse = s.board[i] + (p.loan ? p.loan.owed : 0) - lent(p) - ASSETS.reduce((t, a) => t + p.shares[a] * price(s, a), 0);
    if (s.phase === 'winter') Object.assign(v, { growth: p.book.growth, town: p.town, golds: p.golds, eggs: Object.fromEntries(ASSETS.map((a) => [a, laid(p, a)])), picked: { ...Object.fromEntries(ASSETS.map((a) => [a, Math.min(laid(p, a), p.picked[a])])), gold: p.picked.gold } });
    if (s.phase === 'closing') v.account = account(s, p);
    if (over || s.phase === 'etape') v.history = p.history;
    if (over) Object.assign(v, { fees: p.fees, flights: p.flights, pecks: p.pecks, goldTotal: p.goldTotal });
    return v;
  };
  const next = s.phase === 'reveal' && !s.reading ? nextCard(s) : -1;
  return {
    phase: s.phase, year: s.year, years: s.years, stop: s.phase === 'etape' ? s.stops[0] : null, prices: allPrices(s), onSale: onSale(s), priceLog: s.priceLog,
    guide: s.guide, lesson: s.lessons[0] || null, opening: OPENING.indexOf(s.lessons[0]) + 1, openings: OPENING.length, seen: s.seen,
    fox: s.fox, foxRoll: s.foxRoll, foxGone: s.foxRoll !== null && s.foxRoll <= R.foxDie, flights: s.flights, log: s.log,
    canReady: canReady(s),
    stand: s.stand, carts: s.carts, extras: s.extras, brevets: s.brevets, grand: s.grand && ['grand', 'grandfin'].includes(s.phase) ? { ...s.grand, ...(s.grand.kind === 'bourse' ? { days: s.grand.days.slice(0, s.grand.path.length - 1) } : {}), payers: s.phase === 'grandfin' ? s.grand.payers : [] } : null, patrons: s.patrons, crowned: s.crowned, becs: s.becs, bills: s.bills, trades: s.phase === 'market' ? TRADES.filter((t) => !s.players.some((q) => q.school === t || (q.order && q.order.school === t))) : [], spies: s.spies.filter((x) => mine.has(x.by)),
    weather: s.weather && { suns: s.weather.suns, ...(s.weather.value === null ? {} : s.weather) },
    holders: s.cards.map((c) => c.owner).filter((o) => o !== null),
    nextCard: next < 0 ? null : { owner: s.cards[next].owner },
    players: s.players.map(pub),
    mamie: s.mamie && metMamie(s) ? pub(s.mamie, 'mamie') : null,
    cards: s.cards.map((c) => (c.shown || c.open || (c.owner !== null && (mine.has(c.owner) || s.spies.some((x) => x.to === c.owner && mine.has(x.by))))
      ? { ...c } : { owner: c.owner, shown: false })),
    board: s.year ? everyone(s).map((p, i) => ({ who: i < s.players.length ? i : 'mamie', color: p.color, total: s.board[i] - waitingEggs(s, p), trend: s.board[i] - p.history[p.history.length - 1] }))
      .filter((x) => x.who !== 'mamie' || metMamie(s)).sort((x, y) => y.total - x.total) : [],
    ranking: over ? ranking(s) : null,
    rules: { ...Object.fromEntries(R.growing.map((k) => [k, sum(s, k)])), start: R.start, egg: R.egg, sellFee: R.sellFee, eggs: R.eggs, growth: R.growth, heat: R.heat, rain: R.rain, foxDrop: R.foxDrop, foxDie: R.foxDie, rebound: R.rebound, foxBite: R.foxBite, patronMin: R.patronMin, hand: R.hand, farmEvery: R.farmEvery, brevetMax: R.brevetMax, brevetParts: R.brevetParts, surge: R.surge, burst: R.burst, climb: R.climb, burstDie: R.burstDie, stakeMax: R.stakeMax, bondYears: R.bondYears, sure: R.sure, blows: R.blows, rush: R.rush, loanYears: R.loanYears, rumour: R.rumour },
  };
}

module.exports = {
  R, YEARS, setYears, SHOPS, ASSETS, EXTRAS, BECS, TRADES, BLOWS, canStudy, openTrades, canBorrow, canLend, rescue, owes, settle, cheapest, RuleError, setExtras, peck, canAim, shielded, buildDeck, newGame, addPlayer, start, price, resale, wealth, quote, rebate, trade, undo,
  canPatent, patentCost, royalty, choose, rollGrand, rollFox, reveal, vote, give, ready, pick, endHarvest, force, setGuide, skipLessons, ranking, view, canReady,
};
