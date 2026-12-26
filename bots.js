'use strict';
// Les canards fictifs : des adversaires qui jouent avec les mêmes règles que tout le monde.
// Un canard ne décide que d'après G.view(partie, [lui]), l'écran qu'aurait un joueur à sa place.
// Il ne connaît donc ni les lettres, ni les votes, ni la mise des autres.
const G = require('./engine');

const { SHOPS, ASSETS } = G;
// L'étourderie : 0 pour un canard qui calcule tout, 1 pour un canard qui rêvasse.
const DAZE = { tranquille: 0.8, malin: 0.3, coriace: 0 };
// La plus grosse mise dans un même commerce, en part de sa fortune.
const CAP = { tranquille: 0.35, malin: 0.35, coriace: 0.7 };
const LEVELS = Object.keys(DAZE);
// Le caractère de chacun, le même que sur sa carte. Entre 0 et 1, sauf la réserve, en Couacs.
//   goût      ce qu'il ajoute au rendement espéré d'un commerce (0,05 = 5 %)
//   mélange   à quel point il évite de tout mettre au même endroit
//   réserve   l'argent qu'il garde de côté quand les coups durs existent
//   chef      son envie de devenir patron
//   bec       sa chance de jouer une carte plutôt que de la garder
//   fuite     sa chance de tout vendre devant le renard
//   mise      son goût du risque quand une entreprise entre en bourse
//   prêt      sa chance de prêter à la ville
//   vérité    sa chance de dire vrai quand il parle de sa lettre
const STYLES = {
  bivouac: { gout: { moulin: 0.05, boulangerie: 0.02, glacier: -0.12, panier: 0.05 }, melange: 0.16, reserve: 90, chef: 0.5, bec: 0.45, fuite: 0.3, mise: 0.15, pret: 0.6, verite: 0.9, emprunt: 0, metiers: ['fermier', 'meteo', 'negociant', 'journaliste'] },
  rafale: { gout: { moulin: -0.02, boulangerie: 0, glacier: 0.06, panier: -0.04 }, melange: 0.04, reserve: 30, chef: 0.6, bec: 0.85, fuite: 0.35, mise: 0.7, pret: 0.15, verite: 0.55, emprunt: 0.5, metiers: ['meteo', 'journaliste', 'negociant', 'fermier'] },
  cire: { gout: { moulin: 0, boulangerie: 0.03, glacier: 0, panier: 0.03 }, melange: 0.1, reserve: 60, chef: 1, bec: 0.6, fuite: 0, mise: 0.4, pret: 0.4, verite: 0.75, emprunt: 0.25, metiers: ['fermier', 'journaliste', 'meteo', 'negociant'] },
  volt: { gout: { moulin: -0.05, boulangerie: 0.05, glacier: 0.02, panier: -0.08 }, melange: 0.02, reserve: 0, chef: 0.9, bec: 1, fuite: 0.7, mise: 1, pret: 0.05, verite: 0.3, emprunt: 0.6, metiers: ['negociant', 'journaliste', 'meteo', 'fermier'] },
};

// Ce que rapporte en moyenne une nouvelle inconnue, commerce par commerce.
const DRAW = (() => {
  const deck = G.buildDeck();
  return Object.fromEntries(SHOPS.map((a) => [a, deck.reduce((t, c) => t + (c.kind === a || c.kind === 'soleil' ? c.value : 0), 0) / deck.length]));
})();
const styleOf = (p) => STYLES[p.color] || STYLES.cire;

// Les chances d'un été chaud : la météo de tous, corrigée par l'avis du météorologue.
function heatOdds(v, me) {
  const p = v.weather.suns / 6;
  if (!me.sky) return p;
  const right = v.rules.sure / 6;
  const [hot, wet] = me.sky === 'chaud' ? [p * right, (1 - p) * (1 - right)] : [p * (1 - right), (1 - p) * right];
  return hot / (hot + wet);
}

// Ce qu'une part devrait rapporter d'ici la fin de l'année, œuf compris.
function hopes(v, pid, blind = false) {
  const me = v.players[pid];
  const gain = Object.fromEntries(SHOPS.map((a) => [a, 0]));
  for (const c of v.cards) {
    if (c.shown) continue;
    if (!c.kind || (blind && !c.open)) SHOPS.forEach((a) => { gain[a] += DRAW[a]; });
    else if (c.kind === 'renard') SHOPS.forEach((a) => { gain[a] -= v.rules.foxDrop - (v.rules.foxDie * v.rules.rebound - (6 - v.rules.foxDie) * v.rules.foxBite) / 6; });
    else if (c.kind === 'soleil') SHOPS.forEach((a) => { gain[a] += c.value; });
    else if (gain[c.kind] !== undefined) gain[c.kind] += c.value;
  }
  const hot = heatOdds(v, me);
  gain.glacier += hot * (v.rules.heat + v.rules.growth) + (1 - hot) * v.rules.rain;
  gain.panier = SHOPS.reduce((t, a) => t + (gain[a] / v.prices[a]), 0) / 3 * v.prices.panier;
  for (const a of ASSETS) gain[a] += v.rules.eggs[a];
  // Mes brevets paient chaque part, jusqu'à un certain nombre : autant les garder.
  for (const a of SHOPS) if (me.shares[a] <= v.rules.brevetParts) gain[a] += v.rules.brevetGain * v.brevets[a].filter((i) => i === pid).length;
  return gain;
}

// L'écran d'un canard, et le hasard de son humeur du jour.
function mind(s, pid, { level = 'coriace', rand = Math.random, cap = CAP[level] } = {}) {
  const v = G.view(s, [pid]);
  const me = v.players[pid];
  const daze = DAZE[level];
  return { v, me, pid, daze, cap, rand, style: styleOf(me), left: v.years - v.year };
}

function chooseOrders({ v, me, pid, daze, cap, rand, style, left }) {
  const { prices, rules } = v;
  const gain = hopes(v, pid, rand() < daze / 2);
  const mood = 0.05 + daze * 0.45;
  if (rand() < daze / 2) { // l'erreur la plus courante : courir après ce qui vient de monter, fuir ce qui vient de baisser
    const old = v.priceLog.filter((l) => l.year < v.year).pop() || v.priceLog[0];
    const older = v.priceLog.filter((l) => l.year < old.year).pop() || v.priceLog[0];
    for (const a of ASSETS) gain[a] = (old[a] - older[a]) / 2;
  }
  const rate = Object.fromEntries(ASSETS.map((a) => [a, gain[a] / prices[a] + style.gout[a] * (0.6 + daze * 0.9) + (rand() - 0.5) * mood]));
  const fee = me.school === 'negociant' ? 0 : rules.sellFee;
  const orders = {};
  let cash = me.cash;
  const have = (a) => me.shares[a] + (orders[a] || 0);
  const rivals = (a) => Math.max(0, ...v.players.map((p, i) => (i === pid ? 0 : p.shares[a])));
  // Combien de parts en tout pour diriger ce commerce l'hiver venu.
  const throne = (a) => Math.max(rules.patronMin, rivals(a) + (v.patrons[a] === pid ? 0 : 1));

  if (me.canStudy && left >= 4 && rules.raise * left > rules.schoolCost * 1.2 && cash >= rules.schoolCost + (v.year > 2 ? 0 : 60)) {
    const trade = style.metiers.find((t) => v.trades.includes(t));
    if (trade && rand() < 0.75) { orders.school = trade; cash -= rules.schoolCost; }
  }
  if (me.canBorrow && rand() < style.emprunt * (1 - daze / 2)) { orders.loan = true; cash += rules.loan; }

  // Un brevet, si les hivers qui restent le remboursent largement.
  for (const [a, cost] of Object.entries(me.patents || {})) {
    if (orders.brevet || cash < cost) continue;
    const income = Math.min(rules.brevetParts, me.shares[a]) * rules.brevetGain * (left + 1);
    if (income > cost * (1.3 + daze * 0.5) && rand() < 1 - daze / 2) { orders.brevet = a; cash -= cost; }
  }

  // Vendre ce qui va mal tourner, si l'argent travaille mieux ailleurs malgré les frais.
  const best = Math.max(0, ...v.onSale.map((a) => rate[a]));
  for (const a of ASSETS) {
    if (!me.shares[a] || prices[a] <= fee || a === orders.brevet) continue;
    const throneLost = v.extras.patron && v.patrons[a] === pid ? (rules.goldenEgg * style.chef) / (me.shares[a] * prices[a]) : 0;
    if (best * (1 - fee / prices[a]) - fee / prices[a] > rate[a] + throneLost + 0.03 + daze * 0.07) {
      orders[a] = -me.shares[a];
      cash += me.shares[a] * (prices[a] - fee);
    }
  }
  // L'argent mis de côté pour les coups durs, et pour l'emprunt qui arrive à terme.
  const scale = rules.goldenEgg / G.R.goldenEgg;
  let aside = v.extras.durs && v.year >= G.R.blowFrom ? style.reserve * scale : 0;
  if (me.loan && me.loan.due <= v.year) aside += me.loan.owed;
  aside += Math.floor(daze * (0.2 + rand() * 0.6) * cash); // de l'argent qui dort

  // Prêter à la ville : peu, mais sûr. Pour un prudent, ou quand rien d'autre ne promet mieux.
  if (me.canLend && rand() < style.pret * (best < 0.15 ? 1.5 : 0.7)) {
    const lend = Math.min(3, Math.floor((cash - aside) / 2 / rules.bond));
    if (lend > 0) { orders.lend = lend; cash -= lend * rules.bond; }
  }

  let deal = me.school === 'negociant' ? rules.deal : 0; // le rabais ne sert qu'à celui qui achète
  for (let guard = 0; guard < 400; guard++) {
    const worth = ASSETS.reduce((t, a) => t + have(a) * prices[a], 0) || 1;
    let pick = null;
    for (const a of v.onSale) {
      if ((orders[a] || 0) < 0) continue; // jamais acheter et vendre la même chose
      const crowd = (style.melange * have(a) * prices[a]) / worth;
      const need = v.extras.patron && a !== 'panier' && v.year >= G.R.patronFrom ? throne(a) - have(a) : 0;
      // Jamais tout au même endroit : une seule bonne année sur un commerce bradé suffirait à tuer la partie.
      const limit = Math.max(2, Math.floor((cap * (worth + cash)) / prices[a])) - have(a);
      const room = Math.min(limit, Math.floor((cash + deal - aside) / prices[a]));
      if (room < 1) continue;
      const crown = need > 0 && need <= room ? (rules.goldenEgg * style.chef * (1 - daze * 0.7)) / (need * prices[a]) : 0;
      const score = rate[a] + crown - crowd;
      if (score > 0 && (!pick || score > pick.score)) pick = { a, score, n: crown ? need : 1 };
    }
    if (!pick) break;
    orders[pick.a] = (orders[pick.a] || 0) + pick.n;
    cash += deal - pick.n * prices[pick.a];
    deal = 0;
  }
  return orders;
}

function choosePeck({ v, me, pid, daze, rand, style }) {
  const cards = me.hand.filter((k) => k !== 'parapluie');
  if (!cards.length || (me.hand.length < G.R.hand && rand() > style.bec * (1 - daze * 0.4))) return null;
  const total = (i) => (v.board.find((b) => b.who === i) || { total: 0 }).total;
  const others = v.players.map((p, i) => i).filter((i) => i !== pid && !v.players[i].safe).sort((a, b) => total(b) - total(a));
  // Le plus riche attire les coups, mais pas toujours : personne n'est la cible de tous, toute la partie.
  const target = others.length ? others[rand() < 0.65 ? 0 : Math.floor(rand() * others.length)] : null;
  const plays = [];
  for (const card of cards) {
    if (card === 'cadeau') plays.push([3, { card }]);
    if (card === 'vol' && target !== null) plays.push([4, { card, to: target }]);
    if (card === 'longuevue') {
      const to = others.find((i) => v.cards.some((c) => c.owner === i && !c.open));
      if (to !== undefined) plays.push([2, { card, to }]);
    }
    if (card === 'rachat' && v.extras.patron) { // la part qui fait changer un commerce de patron
      const deal = others.flatMap((to) => SHOPS.map((shop) => ({ to, shop }))).find(({ to, shop }) => v.patrons[shop] === to && me.cash >= v.prices[shop]
        && me.shares[shop] + 1 >= v.players[to].shares[shop] - 1 && me.shares[shop] >= 1);
      if (deal) plays.push([5, { card, ...deal }]);
    }
    if (card === 'rumeur') {
      const hurt = SHOPS.map((shop) => ({ shop, n: others.reduce((t, i) => t + v.players[i].shares[shop], 0) - 2 * me.shares[shop] })).sort((a, b) => b.n - a.n)[0];
      if (hurt.n > 0) plays.push([1 + hurt.n / 3, { card, shop: hurt.shop }]);
    }
  }
  plays.sort((a, b) => b[0] - a[0]);
  return plays.length ? { to: null, shop: null, ...plays[0][1] } : null;
}

const flees = ({ daze, rand, style, me }) => ASSETS.some((a) => me.shares[a]) && rand() < style.fuite * (0.8 + daze * 0.4);

const dayMood = (move, rules) => (move < 0 ? 'down' : move > rules.stake / 5 ? 'up' : 'mid');
// La folie : vendre au sommet, ou garder et tenter le dé. L'entrée en bourse : miser d'après la seule journée qu'il a lue.
function chooseGrand({ v, me, pid, daze, rand, style }) {
  const { kind, shop } = v.grand;
  const { rules, prices } = v;
  if (kind === 'folie') {
    const burst = Math.max(10, prices[shop] + rules.burst) - prices[shop];
    const keep = (rules.burstDie * burst + (6 - rules.burstDie) * rules.climb) / 6;
    const fee = me.school === 'negociant' ? 0 : rules.sellFee;
    const throne = v.extras.patron && v.patrons[shop] === pid ? (rules.goldenEgg * style.chef) / me.shares[shop] : 0;
    return keep + throne < -fee && rand() < 1 - daze * 0.5 - (1 - style.fuite) * 0.2;
  }
  const max = Math.min(rules.stakeMax, Math.floor(me.cash / rules.stake));
  const mood = rand() < daze / 2 ? 'mid' : dayMood(me.tip.move, rules); // un canard distrait n'a pas bien lu
  const wish = mood === 'up' ? 2 + style.mise : mood === 'mid' ? 2 * style.mise : style.mise * 0.4;
  return Math.min(max, Math.floor(wish + rand()));
}

// Vendre d'abord ce qui a le moins d'avenir, juste assez pour payer.
const pay = (s, pid) => G.cheapest(s, pid);

// Avant les achats, celui qui a une lettre en parle à voix haute. Vrai ou faux : c'est à l'adversaire de juger.
function talk(s, bots, options) {
  return bots.map((pid) => {
    const m = mind(s, pid, options);
    const c = m.v.cards.find((x) => x.owner === pid && !x.shown);
    if (!c || !c.kind) return null;
    const true1 = c.kind === 'renard' ? { shop: 'tous', way: -1 } : c.kind === 'soleil' ? { shop: 'tous', way: 1 } : c.kind === 'rien' ? { shop: 'tous', way: 0 } : { shop: c.kind, way: Math.sign(c.value) };
    if (m.rand() < m.style.verite) return { who: pid, ...true1, honest: true };
    // Un bluff crédible : le même commerce à l'envers, ou un autre commerce.
    const shops = SHOPS.filter((a) => a !== c.kind);
    const lie = SHOPS.includes(c.kind) && m.rand() < 0.5 ? { shop: c.kind, way: -true1.way } : { shop: shops[Math.floor(m.rand() * shops.length)], way: m.rand() < 0.5 ? 1 : -1 };
    return { who: pid, ...lie, honest: false };
  }).filter(Boolean);
}

// Avant les mises, chacun parle aussi de la journée qu'il a lue. Un bluffeur annonce l'inverse.
function pitch(s, bots, options) {
  return bots.map((pid) => {
    const { v, me, rand, style } = mind(s, pid, options);
    const mood = dayMood(me.tip.move, v.rules);
    const honest = rand() < style.verite;
    return { who: pid, day: me.tip.day, mood: honest ? mood : mood === 'down' ? 'up' : 'down', honest };
  });
}

// Un refus des règles ne doit jamais bloquer la partie : le canard passe son tour.
function safely(act, otherwise) {
  try { act(); } catch (e) {
    if (!(e instanceof G.RuleError)) throw e;
    otherwise();
  }
}

// Un seul geste d'un seul canard, s'il en a un à faire. Le vrai joueur choisit toujours en premier :
// personne ne lui prend un métier sous le bec, et rien n'avance avant qu'il ait fini.
function step(s, bots, options) {
  const humans = s.players.map((_, i) => i).filter((i) => !bots.includes(i));
  const free = (test) => bots.find((i) => test(s.players[i], i));
  if (s.phase === 'lobby' || s.phase === 'end') return false;
  if (s.phase === 'spring' && !s.lessons.length) {
    const i = free((p) => !p.ready);
    if (i === undefined) return false;
    if (s.players[i].hand.length) safely(() => G.peck(s, i, choosePeck(mind(s, i, options))), () => G.peck(s, i, null));
    G.ready(s, i);
    return true;
  }
  if (G.canReady(s)) {
    const i = free((p) => !p.ready);
    if (i === undefined) return false;
    G.ready(s, i);
    return true;
  }
  if (s.phase === 'market') {
    const i = free((p) => !p.order);
    if (i === undefined || humans.some((h) => !s.players[h].order)) return false;
    safely(() => G.trade(s, i, chooseOrders(mind(s, i, options))), () => G.trade(s, i, {}));
    return true;
  }
  if (s.phase === 'reveal') {
    const next = s.cards.find((c) => !c.shown);
    if (!next || !bots.includes(next.owner)) return false;
    G.reveal(s, next.owner);
    return true;
  }
  if (s.phase === 'foxvote') {
    const i = free((p) => p.vote === null);
    if (i === undefined || humans.some((h) => s.players[h].vote === null)) return false;
    G.vote(s, i, flees(mind(s, i, options)));
    return true;
  }
  if (s.phase === 'grand') {
    const i = free((p) => p.vote === null);
    if (i === undefined || humans.some((h) => s.players[h].vote === null)) return false;
    G.choose(s, i, chooseGrand(mind(s, i, options)));
    return true;
  }
  if (s.phase === 'grandfin') { // ce dé aussi
    if (humans.length) return false;
    G.rollGrand(s);
    return true;
  }
  if (s.phase === 'foxroll') { // le dé revient au vrai joueur
    if (humans.length) return false;
    G.rollFox(s);
    return true;
  }
  if (s.phase === 'bills') {
    const i = free((p, k) => G.owes(s, k) > 0);
    if (i === undefined) return false;
    G.settle(s, i, pay(s, i));
    return true;
  }
  return false;
}
function play(s, bots, options) {
  if (!bots.length) return;
  for (let guard = 0; step(s, bots, options); guard++) if (guard > 5000) throw new Error('Un canard fictif tourne en rond.');
}

module.exports = { STYLES, LEVELS, play, step, talk, pitch, mind, hopes, chooseOrders, choosePeck, chooseGrand, flees };
