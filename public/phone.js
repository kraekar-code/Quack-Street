'use strict';
const $ = (id) => document.getElementById(id);
// Sur la page /solo, il n'y a pas de TV : solo.js montre ici tout ce qu'elle aurait montré.
const solo = typeof Solo === 'undefined' ? null : Solo;
const params = new URLSearchParams(location.search);
const code = (params.get('code') || '').toUpperCase();
const KEY = 'couac:' + code;
let tokens = [];
try { tokens = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* stockage indisponible */ }
if (params.get('t')) {
  tokens = [params.get('t')];
  history.replaceState(null, '', `${solo ? '/solo' : '/j'}?code=${code}&lang=${LANG}`);
}
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(tokens)); } catch { /* idem */ } };
remember();
document.title = T.game;

let S = null;
let source = null;
// Les sons du téléphone sont les mêmes quoi que l'on choisisse : ils ne trahissent ni la nouvelle ni le vote.
Son.prepare(['toc', 'oeuf', 'tic', 'tour', 'valide', 'erreur', 'des']);
let turnKey = null; // le dernier « à toi » annoncé
let tab = 0; // position dans S.me : plusieurs joueurs peuvent partager un iPad
let orders = {};
let ballot = null; // choix du vote, tant qu'il n'est pas validé
let adding = false;
let form = { name: '', color: null };
let gift = { to: null, amount: 10, open: false };
let help = false; // le petit lexique est déplié
let sending = false;
let stamp = '';
let suspense = 0; // le temps que la TV montre d'abord le ciel de l'été, ou l'arrivée de l'hiver
let bec = null; // le coup de bec en préparation : { k, card, to, shop }
let trades = false; // la liste des métiers est dépliée
let nests = {}; // les œufs que ce joueur a déjà ramassés, commerce par commerce

const message = (title, text) => `<img class="logo" src="art/logos/couac-street.svg" alt="${T.game}"><h1>${title}</h1><p class="mot">${text}</p>`;
function forget() { orders = {}; bec = null; nests = {}; ballot = null; hide(); }

function connect() {
  if (source) source.close();
  source = Lien.open(`code=${code}&tokens=${tokens.join(',')}`);
  source.onmessage = (e) => {
    const before = S;
    S = JSON.parse(e.data);
    if (S.me.includes(-1)) { // ce canard a été confié à un autre téléphone
      tokens = tokens.filter((_, i) => S.me[i] >= 0);
      S.me = S.me.filter((i) => i >= 0);
      remember();
      connect();
    }
    if (tab >= S.me.length) tab = 0;
    const days = S.grand && S.grand.path ? S.grand.path.length : 0;
    const now = `${S.year}/${S.phase}/${S.lesson}/${S.stop ? S.stop.kind + S.stop.shop : ''}/${days}`;
    if (now !== stamp) {
      const pause = { weather: 5000, winter: 2700, grandfin: days > 1 ? 3200 : 0, closing: S.year === S.years ? 6000 : 11000 }[S.phase]; // la TV raconte d'abord
      if (pause && stamp && !solo) { suspense = Date.now() + pause; setTimeout(render, pause + 50); }
      stamp = now;
      forget();
    }
    // Sur un appareil partagé, on affiche le joueur qui a encore quelque chose à faire.
    const mine = S.me[tab];
    const busy = (i) => !S.lesson && ((S.phase === 'spring' && S.extras.becs && !S.players[i].ready) || (S.phase === 'market' && !S.players[i].ordered) || (['foxvote', 'grand'].includes(S.phase) && !S.players[i].voted) || (S.phase === 'winter' && !S.players[i].ready) || (S.phase === 'bills' && S.bills.some((b) => b.who === i && b.paid === null)));
    const active = S.nextCard ? S.nextCard.owner : S.me.length > 1 && !busy(mine) && S.me.some(busy) ? S.me.find(busy) : null;
    if (S.me.length > 1 && S.me.includes(active) && S.me[tab] !== active) { tab = S.me.indexOf(active); forget(); }
    if (solo) { solo.receive(before); return; }
    render();
    callMe(active);
  };
  source.onerror = () => {
    if (solo && source.readyState === EventSource.CLOSED) { solo.lost(); return; }
    if (source.readyState === EventSource.CLOSED) show(message(T.gone, T.goneP));
  };
}

// « Toc, toc » quand la partie attend ce joueur, et une vibration si l'appareil sait le faire.
function callMe(active) {
  const key = `${S.year}/${S.phase}/${S.lesson}/${S.cards.filter((c) => c.shown).length}`;
  if (key === turnKey) return;
  const first = turnKey === null;
  turnKey = key;
  if (first || S.lesson || !(S.me.includes(active) || ['market', 'foxvote', 'grand', 'winter'].includes(S.phase) || S.bills.some((b) => b.who === pid() && b.paid === null))) return;
  Son.joue('tour');
  try { if (Son.reglages.bruits) navigator.vibrate?.([40, 70, 60]); } catch { /* sans vibreur */ }
}

// --- La nouvelle secrète, toujours muette : on la voit tant que le doigt reste posé, jamais autrement.
let holding = null;
function hide() {
  holding = null;
  document.querySelectorAll('.secret.vue').forEach((el) => el.classList.remove('vue'));
}
function reveal(el) { holding = el; el.classList.add('vue'); }
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.secret');
  if (el) { e.preventDefault(); reveal(el); }
});
for (const type of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'pagehide']) addEventListener(type, hide);
addEventListener('blur', hide);
document.addEventListener('visibilitychange', () => { hide(); if (!document.hidden && code) connect(); });
document.addEventListener('contextmenu', (e) => { if (e.target.closest('.secret')) e.preventDefault(); });
document.addEventListener('keydown', (e) => { if ([' ', 'Enter'].includes(e.key) && e.target.classList.contains('secret')) { e.preventDefault(); reveal(e.target); } });
document.addEventListener('keyup', hide);

function toast(t, good) {
  $('toast').textContent = t;
  $('toast').className = good ? 'on bon' : 'on';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $('toast').classList.remove('on'), 2800);
}
async function act(body) {
  if (sending) return null;
  sending = true;
  try {
    const r = await fetch(`/api/act?code=${code}`, { method: 'POST', body: JSON.stringify({ token: tokens[tab], ...body }) });
    const j = await r.json();
    if (!r.ok) { toast(errorText(j.error)); Son.joue('erreur'); return null; }
    if (['join', 'trade', 'undo', 'vote', 'choose', 'give', 'ready', 'start', 'settle'].includes(body.type)) Son.joue('valide');
    return j;
  } catch { toast(T.noTv); Son.joue('erreur'); return null; } finally { sending = false; }
}

const pid = () => S.me[tab];
const me = () => S.players[pid()];
const name = (i) => esc(S.players[i].name);
const btn = (label, a, cls = '', off = false) => `<button class="btn ${cls}" data-a="${a}" ${off ? 'disabled' : ''}>${label}</button>`;
const foot = (...parts) => `<div class="bas">${parts.join('')}</div>`;
// La barre du haut : ce que la partie attend de moi, toujours au même endroit, sous mon canard.
let bar = '';
const top0 = (html, cls = '') => { bar = `<div class="haut ${cls}">${html}</div>`; return ''; };
const todo = (...parts) => top0(parts.join(''));
// Un joueur que la partie attend encore.
const awaited = (p, i) => (S.canReady ? !p.ready : S.phase === 'market' ? !p.ordered : ['foxvote', 'grand'].includes(S.phase) ? !p.voted : S.phase === 'bills' ? S.bills.some((b) => b.who === i && b.paid === null) : false);
const waitText = () => { const late = S.players.filter(awaited); return `<p>${late.length && late.length < 4 ? T.waitFor(late.map((p) => esc(p.name)).join(', ')) : T.waiting}</p>`; };
const wait = (extra = '') => top0(waitText() + extra, 'calme');
const worth = (p) => ASSETS.reduce((t, a) => t + p.shares[a] * S.prices[a], 0);
// Ce que la ville me doit, et ma mise en bourse au prix du moment.
const lentTo = (p) => p.bonds.reduce((t, b) => t + b.amount, 0);
const placed = (p) => worth(p) + lentTo(p) + (S.phase === 'grandfin' && p.bet ? p.bet * ipoNow(S.grand) : 0);

const li = (label, value, icon = '') => `<li>${icon && thing(icon)}<span>${label}</span><b>${value}</b></li>`;
function portfolio(p) {
  const mine = ASSETS.filter((a) => p.shares[a]);
  const rows = mine.map((a) => `<div class="${a}">${shopArt(a)}<span><b>${p.shares[a]} ${T.shop[a]}</b><small>${T.paidNow(amount(cost(p, a)), amount(p.shares[a] * S.prices[a]))}</small></span>${gainOf(p.shares[a] * S.prices[a] - cost(p, a))}</div>`).join('');
  const all = mine.reduce((t, a) => t + p.shares[a] * S.prices[a] - cost(p, a), 0);
  const town = p.bonds.length ? `<div class="pret">${TOWN}<span><b>${T.lent(amount(lentTo(p)))}</b><small>${backWhen(p)}</small></span><strong class="gagne up">${change(p.bonds.reduce((t, b) => t + b.coupon, 0))}<small>${T.lendWinter}</small></strong></div>` : '';
  return `<section class="panneau planche parts"><h2>${T.myShares}</h2>${rows ? `${rows}<div class="somme-parts"><span><b>${T.gainAll}</b><small>${T.gainNote}</small></span>${gainOf(all, false)}</div>` : town ? '' : `<p>${T.noShareYet}</p>`}${town}</section>`;
}
// Quand la ville rend, et combien : une ligne par année.
const backWhen = (p) => { const by = {}; for (const b of p.bonds) by[b.due] = (by[b.due] || 0) + b.amount; return T.lentBack(Object.entries(by).map(([y, n]) => T.lentYear(amount(n), y)).join(', ')); };
// Ce que mes parts m'ont coûté, et ce que j'y gagne aujourd'hui.
const cost = (p, a) => Math.round(p.paid[a] / 10) * 10; // tout va de dix en dix, à l'écran aussi
const gainOf = (n, label = true) => `<strong class="gagne ${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${n ? change(n) : '0'}${label ? `<small>${n > 0 ? T.gainL : n < 0 ? T.lossL : T.evenL}</small>` : ''}</strong>`;
function secret() {
  const c = S.cards.find((x) => x.owner === pid());
  const read = S.spies.filter((x) => x.by === pid()).map((x) => [S.cards.find((y) => y.owner === x.to), T.spied(name(x.to))]).filter(([y]) => y && y.kind && !y.shown).map(([y, t]) => envelope(y, t)).join('');
  if (!S.holders.includes(pid())) return read || (S.holders.length ? `<p class="mot">${T.noSecret(S.holders.map(name).join(', '))}</p>` : '');
  return (c && c.kind ? envelope(c, T.secret) : '') + read;
}
function envelope(c, title) {
  return `<div class="secret" role="button" tabindex="0" aria-label="${T.secretAria}"><div class="dos">${LETTER}<b>${title}</b><span>${T.hold}</span><small>${T.holdS}</small></div>${newsCard(c)}</div>`;
}
const readyBtn = (label) => (me().ready ? wait() : todo(btn(label, 'ready')));
// Un gros chiffre, et une phrase.
// D'où vient l'argent de l'année, ligne par ligne.
function closing(p) {
  const a = p.account;
  const row = (label, n, note = '') => `<li><span>${label}${note && `<small>${note}</small>`}</span><b class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${n ? change(n) : '0'}</b></li>`;
  return `<div class="panneau planche"><ul class="liste seule compte"><li><span>${T.accStart}</span><b>${amount(a.start)}</b></li>${row(S.year === 1 ? T.stake : T.salary, a.salary)}${row(T.accPrices, a.prices)}${a.weather ? row(T.accWeather, a.weather) : ''}${row(T.accEggs, a.eggs, T.eggsP(a.eggs / S.rules.egg))}${a.gold ? row(T.accGold, a.gold) : ''}${a.school ? row(T.accSchool, a.school) : ''}${a.becs ? row(T.accBecs, a.becs) : ''}${a.blow ? row(T.accBlow, a.blow) : ''}${a.works ? row(T.accWorks, a.works) : ''}${a.town ? row(T.accTown, a.town) : ''}${a.interest ? row(T.accInterest, a.interest) : ''}${a.growth ? row(T.accGrowth, a.growth) : ''}${a.fees ? row(T.accFees, a.fees) : ''}${a.gifts ? row(T.accGifts, a.gifts) : ''}<li class="total"><span>${T.accEnd}</span><b>${amount(a.end)}</b></li></ul></div>`;
}
const big = (n, text, art = '') => `<div class="panneau planche gros">${art}<strong class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${n ? change(n) : '0'}</strong><p>${text}</p></div>`;

// --- Coups de bec : une carte au plus, choisie en secret au printemps.
const AIMED = ['vol', 'longuevue', 'rachat'];
const SHOPS = ASSETS.filter((a) => a !== 'panier');
// Pourquoi ce joueur, ou cette part, ne peut pas être visé. Vide : c'est possible.
function noAim(card, i) {
  const p = S.players[i];
  if (p.safe) return T.safe;
  if (card === 'longuevue' && !S.cards.some((c) => c.owner === i && !c.open)) return T.noSecretToRead;
  if (card === 'rachat' && !ASSETS.some((a) => p.shares[a])) return T.noShares;
  return '';
}
const becOk = () => bec && (!AIMED.includes(bec.card) || bec.to !== null) && (!['rachat', 'rumeur'].includes(bec.card) || bec.shop);
function hand(p) {
  const pickOne = (list) => `<div class="cibles">${list.join('')}</div>`;
  const more = () => {
    let html = '';
    if (AIMED.includes(bec.card)) {
      html += `<p>${T.aim}</p>${pickOne(S.players.map((x, i) => [x, i]).filter(([, i]) => i !== pid()).map(([x, i]) => { const no = noAim(bec.card, i); return `<button data-a="aim" data-i="${i}" aria-pressed="${bec.to === i}" class="${bec.to === i ? 'on' : ''}" ${no ? 'disabled' : ''}>${pawn(x.color)}<b>${esc(x.name)}</b>${no ? `<small>${no}</small>` : ''}</button>`; }))}`;
    }
    const shops = bec.card === 'rumeur' ? SHOPS : bec.card === 'rachat' && bec.to !== null ? ASSETS.filter((a) => S.players[bec.to].shares[a]) : [];
    if (shops.length) html += `<p>${T.whichShop}</p>${pickOne(shops.map((a) => { const no = bec.card === 'rachat' && p.cash < S.prices[a]; return `<button data-a="becShop" data-k="${a}" aria-pressed="${bec.shop === a}" class="${bec.shop === a ? 'on' : ''}" ${no ? 'disabled' : ''}>${shopArt(a)}<b>${T.shop[a]}</b><small>${no ? T.tooDear : amount(S.prices[a])}</small></button>`; }))}`;
    return html;
  };
  return `<h2 class="titre-becs">${T.myBecs}</h2><p class="mot">${p.hand.length < S.rules.hand ? T.becHand(p.hand.length, S.rules.hand) : T.becFull}</p>${p.hand.map((k, n) => {
    const on = bec && bec.k === n;
    const auto = k === 'parapluie';
    return `<div class="bec planche ${on ? 'on' : ''}"><button data-a="bec" data-i="${n}" aria-pressed="${Boolean(on)}" ${auto ? 'disabled' : ''}><span class="quoi">${becArt(k)}</span><span><b>${T.becs[k][0]}</b><small>${fill(T.becs[k][1])}</small><em>${T.becWhen[k]}</em></span>${auto ? '' : '<i></i>'}</button>${on ? more() : ''}</div>`;
  }).join('')}`;
}
function spring(p) {
  const cards = S.extras.becs && p.hand.length;
  const pay = `<h1>${T.newYear(S.year)}</h1>${big(p.net, `<b>${S.year === 1 ? T.stake : T.salary}</b><br>${T.payP}`, thing('billets'))}`;
  if (!cards || p.ready) return `${pay}${forecast()}${readyBtn(T.next)}`;
  return `${pay}${hand(p)}${todo(bec ? btn(T.playBec, 'peck', '', !becOk()) : btn(p.hand.every((k) => k === 'parapluie') ? T.next : T.keepBecs, 'peck'))}${forecast()}`;
}

// --- Marché
// Ce que rapporte une part vendue : le négociant ne paie pas de frais.
const sellAt = (a) => Math.max(0, S.prices[a] - (me().school === 'negociant' ? 0 : S.rules.sellFee));
// Le rabais du négociant, sur ses premiers achats de l'année.
const deal = () => (me().school === 'negociant' ? S.rules.deal : 0);
const buying = (o) => ASSETS.some((a) => o[a] > 0);
function order() {
  let net = (orders.loan ? S.rules.loan : 0) - (orders.school ? S.rules.schoolCost : 0) - (orders.brevet ? me().patents[orders.brevet] : 0) + (buying(orders) ? deal() : 0) - (orders.lend || 0) * S.rules.bond;
  let fees = 0;
  for (const a of ASSETS) {
    const n = orders[a] || 0;
    if (n > 0) net -= n * S.prices[a];
    else { net -= n * sellAt(a); fees -= n * (S.prices[a] - sellAt(a)); }
  }
  return { net, fees, any: Boolean(orders.school || orders.loan || orders.brevet || orders.lend) || ASSETS.some((a) => orders[a]) };
}
// Ce que tout le monde sait déjà, en une ligne.
const newsLine = (c, label) => {
  const mine = ['weather', 'reveal'].includes(S.phase) && c.to ? ASSETS.reduce((t, a) => t + me().shares[a] * (c.to[a] - c.from[a]), 0) : 0;
  return `<article>${img(`nouvelles/${newsId(c)}`)}<div><h2>${T.news[newsId(c)][0]}</h2><p>${label}</p>${mine ? `<b class="${mine > 0 ? 'up' : 'down'}">${T.yours(change(mine))}</b>` : ''}</div><div class="effet">${T.shop[c.kind] ? shopArt(c.kind) : ''}${delta(c.value)}${c.value ? `<small>${T.perShare}</small>` : ''}</div></article>`;
};
const gazette = (articles) => (articles ? `<section class="gazette papier"><header>${T.gazette}</header>${articles}</section>` : '');
const mySky = () => (me().sky ? `<div class="avis">${thing(me().sky === 'chaud' ? 'soleil' : 'pluie')}<b>${T.mySky[me().sky]}</b><small>${T.mySkyS(S.rules.sure)}</small></div>` : '');
// La météo de l'été, telle que la TV l'annonce : les chances, et ce qu'on y gagne ou perd.
const forecast = () => `<div class="prevision planche"><h2>${T.forecastT} <small>${T.outlook[S.weather.suns]}</small></h2>${sky(S.weather.suns)}${mySky()}<p><span>${thing('soleil')}${shopArt('glacier')}${delta(S.rules.heat)}</span><span>${thing('pluie')}${shopArt('glacier')}${delta(S.rules.rain)}</span></p></div>`;
function known() {
  const c = S.cards.find((x) => x.open);
  return c ? gazette(newsLine(c, T.newsWhen)) : '';
}
// Les nouvelles déjà montrées cette année, la dernière en premier : chacun relit à son rythme.
const told = () => gazette(S.cards.filter((c) => c.shown).reverse().concat(S.weather.to ? summerNews(S.weather) : []).map((c) => newsLine(c, T.news[newsId(c)][1])).join(''));
// Être patron, ou ce qu'il manque pour le devenir.
function bossLine(a) {
  if (!S.seen.includes('patron') || a === 'panier') return '';
  const n = me().shares[a] + (orders[a] || 0);
  const boss = S.patrons[a];
  const rivals = S.players.filter((_, i) => i !== pid()).map((p) => p.shares[a]);
  const top = Math.max(0, ...rivals);
  const goal = Math.max(S.rules.patronMin, boss === pid() ? top : top + 1);
  const rival = boss === null || boss === pid() ? null : boss;
  const crown = thing('couronne');
  if (n >= goal) return `<div class="chefferie oui">${crown}${boss === pid() ? T.boss : T.bossSoon} <b class="up">+${S.rules.goldenEgg}</b></div>`;
  return `<div class="chefferie">${crown}<span>${T.bossNeed(goal - n, rival === null ? '' : name(rival), rival === null ? 0 : S.players[rival].shares[a])}</span></div>`;
}
// Vendre, c'est toucher de l'argent, mais surtout un gain ou une perte par rapport à ce qu'on avait payé.
function soldLine(a, n) {
  const got = n * sellAt(a);
  const won = Math.round((got - (me().paid[a] * n) / me().shares[a]) / 10) * 10;
  return li(`${T.sellL(n, T.shop[a])}${won ? `<small class="${won > 0 ? 'up' : 'down'}">${won > 0 ? T.saleGain(amount(won)) : T.saleLoss(amount(-won))}</small>` : ''}`, change(got));
}
const orderLines = (o) => (o.school ? li(T.trade[o.school][0], change(-S.rules.schoolCost)) : '') + (o.loan ? li(T.loanT, change(S.rules.loan)) : '') + (o.brevet ? li(T.brevetT(T.brevet[o.brevet][S.brevets[o.brevet].length]), change(-me().patents[o.brevet])) : '') + ASSETS.filter((a) => o[a]).map((a) => (o[a] > 0 ? li(T.buyL(o[a], T.shop[a]), change(-o[a] * S.prices[a])) : soldLine(a, -o[a]))).join('') + (o.lend ? li(T.lendL(o.lend), change(-o.lend * S.rules.bond)) : '') + (deal() && buying(o) ? li(T.trade.negociant[0], change(deal())) : '');
// Les brevets : ce que rapportent les miens ici, et celui que je peux déposer si je suis patron.
function patent(a, left) {
  const p = me();
  if (!S.brevets[a]) return '';
  const { brevetGain: each, brevetParts: max } = S.rules;
  const n = p.shares[a] + (orders[a] || 0);
  const mine = S.brevets[a].filter((i) => i === pid()).length;
  const old = mine ? `<div class="chefferie oui">${INVENTIONS[a][S.brevets[a].indexOf(pid())]}<span>${n ? T.brevetMine(change(mine * Math.min(n, max) * each), mine) : T.brevetNone}</span></div>` : '';
  const price = p.patents[a];
  if (!price) return old;
  const k = S.brevets[a].length;
  const on = orders.brevet === a;
  return `${old}<div class="brevet ${on ? 'on' : ''}">${INVENTIONS[a][k]}<div><b>${T.brevetT(T.brevet[a][k])}</b><small>${T.brevetS(amount(each), max)}</small><em>${T.brevetNow(n, change(Math.min(n, max) * each))}</em></div><button data-a="${on ? 'zero' : 'patent'}" data-k="${on ? 'brevet' : a}" ${on || (!orders.brevet && left >= price) ? '' : 'disabled'}><b>${on ? T.undoOne : T.brevetGo}</b><span>${on ? T.brevetOn : orders.brevet || left >= price ? change(-price) : T.missing(amount(price - left))}</span></button></div>`;
}
// Ce que le métier ajoutera d'ici la fin : l'augmentation double tous les dix ans.
const raises = () => Array.from({ length: S.years - S.year }, (_, i) => S.rules.raise * 2 ** (Math.floor((S.year + i) / 10) - Math.floor((S.year - 1) / 10))).reduce((a, b) => a + b, 0);
// Apprendre un métier : un investissement dans son propre salaire, et un pouvoir que personne d'autre n'aura.
function training(left) {
  const { schoolCost, raise } = S.rules;
  const mine = orders.school;
  const row = (k) => {
    const free = S.trades.includes(k);
    return `<button data-a="learn" data-k="${k}" class="${mine === k ? 'on' : ''}" aria-pressed="${mine === k}" ${mine === k || (free && (mine || left >= schoolCost)) ? '' : 'disabled'}><span class="quoi">${tradeArt(k)}</span><span><b>${T.trade[k][0]}</b><small>${free ? fill(T.trade[k][1]) : T.taken}</small></span><i></i></button>`;
  };
  return `<details id="trades" class="planche ecole-boite ${mine ? 'bouge' : ''}" ${trades || mine ? 'open' : ''}><summary><div class="rangee ecole">${thing('sac')}<div class="quoi"><h3>${T.schoolT}</h3><small>${T.schoolS(raise)}</small></div><b class="cout down">${change(-schoolCost)}</b></div></summary><div class="rangee ecole"><p>${!mine && left < schoolCost ? T.missing(amount(schoolCost - left)) : T.schoolP(raises())}</p><div class="metiers">${Object.keys(T.trade).map(row).join('')}</div></div></details>`;
}
function loan() {
  const { loan: n, owed, loanYears } = S.rules;
  return `<div class="rangee planche ecole ${orders.loan ? 'bouge' : ''}">${BILL}<div class="quoi"><h3>${T.loanT}</h3><small>${T.loanS(n)}</small></div><b class="cout up">${change(n)}</b><p>${T.loanP(owed, S.year + loanYears)}</p><div class="agir">${orders.loan
    ? `<button data-a="zero" data-k="loan"><b>${T.undoOne}</b><span>${T.borrowed}</span></button>`
    : `<button data-a="borrow"><b>${T.borrow}</b><span>${change(n)}</span></button>`}</div></div>`;
}
// Ce que l'on doit, on le paie. Sans assez d'argent, on choisit quoi vendre.
const rushed = (a) => Math.max(Math.floor(S.prices[a] / 20) * 10, sellAt(a) - S.rules.rush);
function bills(p) {
  const mine = S.bills.filter((b) => b.who === pid());
  const list = mine.length ? `<div class="panneau planche"><ul class="liste seule">${mine.map((b) => `<li>${BILL}<span>${T.bill[b.kind]}${b.forced ? `<small>${T.billSold(soldText(b.sells))}</small>` : ''}</span><b class="down">${change(-b.amount)}</b></li>`).join('')}</ul></div>` : '';
  const due = mine.reduce((t, b) => t + (b.paid === null ? b.amount : 0), 0);
  if (!due) {
    const slow = S.bills.find((b) => b.paid === null);
    return `<h1>${mine.length ? T.billsT : T.noBill}</h1>${list}${slow ? `<p class="mot">${T.someoneSells(name(slow.who))}</p>` : readyBtn(T.next)}${slow ? wait() : ''}`;
  }
  const got = ASSETS.reduce((t, a) => t + (orders[a] || 0) * rushed(a), 0) + p.rescue[orders.pret || 0];
  const short = due - p.cash - got;
  const has = (a) => (a === 'pret' ? p.bonds.length : p.shares[a]);
  const all = [...ASSETS, 'pret'].every((a) => (orders[a] || 0) === has(a));
  const rows = [...ASSETS, 'pret'].filter(has).map((a) => {
    const n = orders[a] || 0;
    const each = a === 'pret' ? p.rescue[Math.min(n + 1, has(a))] - p.rescue[Math.min(n, has(a) - 1)] : rushed(a);
    return `<div class="vente planche ${n ? 'bouge' : ''}">${a === 'pret' ? TOWN : shopArt(a)}<div><b>${T.shop[a]}</b><small>${change(each)}</small></div><div class="pas"><button data-a="less" data-k="${a}" aria-label="${T.less}" ${n ? '' : 'disabled'}>−</button><output>${n} / ${has(a)}</output><button data-a="more" data-k="${a}" aria-label="${T.more}" ${n < has(a) && short > 0 ? '' : 'disabled'}>+</button></div></div>`;
  }).join('');
  return `<h1>${T.mustSell(couacs(due - p.cash))}</h1>${list}<p class="mot">${T.mustSellP(S.rules.rush + (p.school === 'negociant' ? 0 : S.rules.sellFee))}</p>${rows}${todo(btn(short > 0 && !all ? T.stillMissing(amount(short)) : T.payNow, 'settle', '', short > 0 && !all))}`;
}
// Quand on peut en prendre beaucoup d'un coup, deux raccourcis évitent de toucher vingt fois le même bouton.
function bulk(a, o, left) {
  const can = o < 0 ? 0 : Math.max(0, Math.floor((left + (buying(orders) ? 0 : deal())) / S.prices[a]));
  const has = o > 0 ? 0 : me().shares[a] + o;
  const chip = (n, label, cls = '') => `<button data-a="lot" data-k="${a}" data-n="${n}" class="${cls}">${label}</button>`;
  const buys = can >= 5 ? chip(5, T.five) + chip(can, T.buyMax(can)) : '';
  const sells = has >= 5 ? chip(-5, T.five0) + chip(-has, T.sellAll(has)) : '';
  return buys || sells ? `<div class="lots"><span>${buys}</span><span>${sells}</span></div>` : '';
}
// Le prêt à la ville, en face du Grand Panier : rien à surveiller, mais l'argent est bloqué.
function town(p, left) {
  if (!p.canLend && !p.bonds.length) return '';
  const { bond, coupon, bondYears } = S.rules;
  const n = orders.lend || 0;
  return `<div class="rangee planche ville ${n ? 'bouge' : ''}">${TOWN}<div class="quoi"><h3>${T.shop.pret}</h3><small>${T.lendS}</small></div>${p.canLend ? `<div class="ardoisine"><span>${T.price}</span><b>${amount(bond)}</b><small>${T.lendFix}</small></div><div class="oeufine rente"><b class="up">${change(coupon)}</b><small>${T.lendWinter}</small></div><p class="contrat">${T.lendP(amount(coupon), S.year + bondYears - 1)}</p>` : ''}<div class="mien">${n ? `<b>${T.lending(n)}</b><button data-a="zero" data-k="lend">${T.undoOne}</button>` : p.bonds.length ? `<span>${T.lent(amount(lentTo(p)))}. ${backWhen(p)}</span>` : T.lentNone}</div>${p.canLend ? `<div class="agir"><button data-a="more" data-k="lend" ${left >= bond ? '' : 'disabled'}><b>${T.lendGo}</b><span>${left >= bond ? change(-bond) : T.missing(amount(bond - left))}</span></button>${n ? `<button data-a="less" data-k="lend" aria-label="${T.less}"><b>−</b></button>` : ''}</div>${left >= bond * 5 ? `<div class="lots"><span><button data-a="lot" data-k="lend" data-n="5">${T.five}</button></span><span></span></div>` : ''}` : ''}</div>`;
}
function market() {
  const p = me();
  if (p.ordered) return `<h1>${T.noted}</h1><div class="panneau planche"><ul class="liste seule">${orderLines(p.order) || `<li>${T.nothing}</li>`}</ul></div><p class="mot">${T.notedP}</p>${wait(btn(T.change, 'undo', 'doux'))}`;
  const { net, any } = order();
  const left = p.cash + net;
  const owns = ASSETS.some((a) => p.shares[a]);
  const rows = S.onSale.map((a) => {
    const o = orders[a] || 0;
    const egg = S.rules.eggs[a];
    const purse = left + (buying(orders) ? 0 : deal()); // le premier achat du négociant est moins cher
    const now = p.shares[a] * S.prices[a];
    return `<div class="rangee planche ${a} ${o ? 'bouge' : ''}">${shopArt(a)}<div class="quoi"><h3>${T.shop[a]}</h3>${a === 'panier' ? `<span class="trio" title="${T.risk[a]}">${SHOPS.map((k) => shopArt(k)).join('')}</span><small>${T.mixOf}</small>` : `<small>${T.risk[a]}</small>`}</div><div class="ardoisine"><span>${T.price}</span><b>${amount(S.prices[a])}</b>${curve(S.priceLog, a, 90, 34)}</div><div class="oeufine ${egg ? '' : 'sans'}">${egg ? `${thing('oeuf')}<b>${egg}</b><small>${T.eggEach}</small>` : `<b class="up">+${S.rules.growth}</b><small>${T.growEach}</small>`}</div>${a === 'glacier' ? `<div class="meteo-ligne">${sky(S.weather.suns)}<span>${delta(S.rules.heat)}<i>${T.kOr}</i>${delta(S.rules.rain)}</span></div>${mySky()}` : ''}${bossLine(a)}<div class="mien">${o ? `<b>${o > 0 ? T.buying(o) : T.selling(-o)}</b><button data-a="zero" data-k="${a}">${T.undoOne}</button>` : T.own(p.shares[a])}</div>${p.shares[a] ? `<div class="bilan-parts"><span>${T.paidNow(amount(cost(p, a)), amount(now))}</span>${gainOf(now - cost(p, a))}</div>` : ''}${patent(a, left)}<div class="agir"><button data-a="more" data-k="${a}" aria-label="${T.buy} : ${T.shop[a]}" ${o >= 0 && purse >= S.prices[a] ? '' : 'disabled'}><b>${T.buy}</b><span>${o < 0 ? T.undoFirst : purse < S.prices[a] ? T.missing(amount(S.prices[a] - purse)) : change(-S.prices[a])}</span></button>${p.shares[a] ? `<button data-a="less" data-k="${a}" aria-label="${T.sell} : ${T.shop[a]}" ${o <= 0 && p.shares[a] + o > 0 ? '' : 'disabled'}><b>${T.sell}</b><span>${o > 0 ? T.undoFirst : p.shares[a] + o > 0 ? change(sellAt(a)) : T.soldAll}</span></button>` : ''}</div>${bulk(a, o, left)}</div>`;
  }).join('');
  // L'argent qui reste ne quitte jamais l'écran, même en faisant défiler la page.
  const purse = `<div class="bourse planche ${left < 0 ? 'vide' : ''}"><span>${T.left}</span><strong>${amount(left)}</strong><small>${net ? T.before0(amount(p.cash)) : T.allLeft}</small></div>`;
  todo(purse, btn(left < 0 ? T.tooMuch : any ? T.okTrade : T.okNothing, 'trade', any ? '' : 'doux', left < 0));
  return `${known()}${secret()}${solo ? solo.table() : ''}<h1>${owns ? T.investSell : T.invest}</h1>${rows}${town(p, left)}${p.canStudy ? training(left) : ''}${p.canBorrow ? loan() : ''}${p.school !== 'negociant' && ASSETS.some((a) => orders[a] < 0) ? `<p class="mot">${T.feeNote(S.rules.sellFee)}</p>` : ''}`;
}

// --- La récolte : un œuf par part, à toucher un par un ou en glissant le doigt.
const eggsIn = (p, a) => (a === 'gold' ? (p.golds || []).length : p.eggs ? p.eggs[a] : p.shares[a]); // « gold » : les œufs d'or, du patron et des brevets
const eggWorth = (p, a, n) => (a === 'gold' ? p.golds.slice(0, n).reduce((t, x) => t + x, 0) : n * S.rules.egg); // les n premiers œufs
const laying = (p) => ['gold', ...ASSETS].filter((a) => (a === 'gold' || S.rules.eggs[a]) && eggsIn(p, a));
function nest(a) {
  const done = nests[a] ||= new Set();
  for (let i = 0; done.size < me().picked[a]; i++) done.add(i); // page rouverte en pleine récolte
  return done;
}
// Au-delà de douze œufs par commerce, chaque œuf à toucher en vaut plusieurs.
const lot = (p, a) => Math.ceil(eggsIn(p, a) / 12);
const gathered = (p) => laying(p).reduce((t, a) => t + nest(a).size, 0);
const allEggs = (p) => laying(p).reduce((t, a) => t + eggsIn(p, a), 0);
const gain = (p) => laying(p).reduce((t, a) => t + eggWorth(p, a, nest(a).size), 0);
// Ce que je viens de ramasser et que la TV n'a pas encore compté.
const inHand = (p) => (S.phase === 'winter' && p.picked ? gain(p) - laying(p).reduce((t, a) => t + eggWorth(p, a, p.picked[a]), 0) : 0);
// Ce que rapportent mes places de patron, puis mes brevets.
const golden = (p) => { const n = SHOPS.filter((a) => S.patrons[a] === pid()).length; const boss = eggWorth(p, 'gold', n); return [boss && change(boss), p.golds.length > n && change(eggWorth(p, 'gold', p.golds.length) - boss)]; };
function harvest(p) {
  if (Date.now() < suspense) return `<h1>${T.lookTv}</h1>`;
  const n = gathered(p);
  const all = allEggs(p);
  const rows = laying(p).map((a) => `<div class="nid planche ${a === 'gold' ? 'or' : ''}">${a === 'gold' ? thing('couronne') : shopArt(a, true)}<div><h3>${a === 'gold' ? T.goldEgg : T.shop[a]}</h3>${a === 'gold' ? `<small>${T.goldWhy(...golden(p))}</small>` : ''}<div class="oeufs">${Array.from({ length: Math.ceil(eggsIn(p, a) / lot(p, a)) }, (_, k) => k * lot(p, a)).map((i) => `<button class="oeuf ${nest(a).has(i) ? 'pris' : ''}" data-egg="${a}" data-i="${i}" aria-label="${T.eggAria(a === 'gold' ? T.accGold : T.shop[a])}" ${nest(a).has(i) ? 'disabled' : ''}>${thing('oeuf', a === 'gold' ? 'dor' : '')}<b>${change(a === 'gold' ? p.golds[i] : S.rules.egg * Math.min(lot(p, a), eggsIn(p, a) - i))}</b></button>`).join('')}</div></div></div>`).join('');
  const paid = p.town && p.town.interest ? `<div class="panneau planche"><ul class="liste seule ville-paie">${`<li>${TOWN}<span>${T.townGain}</span><b class="up">${change(p.town.interest)}</b></li>`}${p.town.back ? `<li>${TOWN}<span>${T.townBack}</span><b class="up">${change(p.town.back)}</b></li>` : ''}</ul></div>` : '';
  const cart = `<div class="panneau planche glace">${standYear(S.stand)}${p.growth ? `<p>${T.standShares(p.shares.glacier)} : <b class="up">${change(p.growth)}</b></p>` : ''}</div>`;
  const count = all ? `<div class="bourse planche"><span>${T.picked}</span><strong class="up">${n ? change(gain(p)) : '0'}</strong><small>${T.pickedOf(n, all)}</small></div>` : '';
  return `<h1>${!all ? T.noEggs : n < all ? T.harvestT : T.harvestDone}</h1>${n < all ? `<p class="mot">${T.harvestP}</p>` : ''}${rows}${n < all ? todo(count, btn(T.pickAll, 'rafle', 'doux')) : p.ready ? wait(count) : todo(count, btn(T.next, 'ready'))}${paid}${cart}`;
}
// Le premier œuf part tout de suite, les suivants ensemble : ramasser vite n'envoie pas un message par œuf.
const eggsDue = new Map(); // jeton -> le dernier total ramassé, pas encore envoyé
let eggTimer = null;
function sendEggs() {
  eggTimer = eggsDue.size ? setTimeout(sendEggs, 250) : null;
  for (const [token, picked] of eggsDue) {
    fetch(`/api/act?code=${code}`, { method: 'POST', body: JSON.stringify({ token, type: 'pick', picked }) }).catch(() => toast(T.noTv));
  }
  eggsDue.clear();
}
function gather(el) {
  const { egg: a, i } = el.dataset;
  if (S.phase !== 'winter' || nest(a).has(Number(i))) return;
  for (let n = Number(i); n < Math.min(Number(i) + lot(me(), a), eggsIn(me(), a)); n++) nest(a).add(n);
  el.classList.add('pris', 'saute');
  Son.joue('oeuf', { vitesse: 1 + Math.min(12, document.querySelectorAll('.oeuf.pris').length) * 0.04 });
  try { if (Son.reglages.bruits) navigator.vibrate?.(14); } catch { /* sans vibreur */ }
  // Le total ramassé, et non un œuf de plus : un message perdu ou en double ne change rien.
  eggsDue.set(tokens[tab], Object.fromEntries(laying(me()).map((k) => [k, nest(k).size])));
  if (!eggTimer) sendEggs();
  setTimeout(render, 380);
}
const eggAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('.oeuf');
let sliding = false;
document.addEventListener('pointerdown', (e) => { const el = e.target.closest('.oeuf'); sliding = Boolean(el); if (el) gather(el); });
document.addEventListener('pointermove', (e) => { const el = sliding && eggAt(e); if (el) gather(el); });
for (const type of ['pointerup', 'pointercancel', 'blur']) addEventListener(type, () => { sliding = false; });
document.addEventListener('click', (e) => { const el = e.target.closest('.oeuf'); if (el) gather(el); }); // clavier

function giveBox() {
  if (solo || S.phase !== 'market' || S.lesson || me().ordered || !S.seen.includes('secret')) return '';
  const others = S.players.map((p, i) => [p, i]).filter(([, i]) => i !== pid());
  return `<details id="gift" ${gift.open ? 'open' : ''}><summary>${T.giveBox}</summary><div class="don"><div class="a">${others.map(([p, i]) => `<button data-a="to" data-i="${i}" class="${gift.to === i ? 'on' : ''}">${pawn(p.color)}${esc(p.name)}</button>`).join('')}</div><div class="pas"><button data-a="giveLess" aria-label="${T.less}">−</button><output>${gift.amount}</output><button data-a="giveMore" aria-label="${T.more}">+</button></div>${btn(T.giveBtn(gift.amount, gift.to === null ? '' : name(gift.to)), 'give', 'doux', gift.to === null)}</div></details>`;
}

// Le petit lexique : seulement ce que Mamie a déjà expliqué.
function glossary() {
  if (S.lesson || S.phase === 'end') return '';
  return `<details id="help" ${help ? 'open' : ''}><summary>${T.help}</summary><dl>${['total', ...S.seen].filter((k) => T.glossary[k]).map((k) => `<dt>${T.glossary[k][0]}</dt><dd>${fill(T.glossary[k][1])}${GUIDE.real[k] ? ` <em>${GUIDE.real[k]}</em>` : ''}</dd>`).join('')}</dl></details>`;
}

// Un choix secret : on en touche un, puis on valide en haut.
const choice = (id, mood, title, text, off = false) => `<button class="choix planche ${ballot === id ? 'on' : ''}" data-a="ballot" data-k="${id}" aria-pressed="${ballot === id}" ${off ? 'disabled' : ''}>${pawn(me().color, mood)}<div><b>${title}</b><span>${text}</span></div><i></i></button>`;
// Les grands événements : la folie, et l'entrée en bourse.
const crazeArt = (cls) => `<div class="centre">${bubble(shopArt(S.grand.shop), cls)}</div>`;
const firmArt = () => `<div class="centre firme">${FIRMS[S.grand.firm]}</div>`;
// L'enveloppe de la bourse : un seul des trois jours, vu tant que le doigt reste posé.
function ipoTip({ day, move }) {
  const mood = ipoMood(S.grand, move);
  return `<div class="secret" role="button" tabindex="0" aria-label="${T.secretAria}"><div class="dos">${LETTER}<b>${T.ipoTip(day + 1)}</b><span>${T.hold}</span><small>${T.ipoHold}</small></div><div class="carte ${mood === 'down' ? 'mauvaise' : 'bonne'} jour"><header>${T.ipoDay(day + 1)}</header>${FIRMS[S.grand.firm]}<h3>${T.ipoMood[mood]}</h3>${delta(move, 'grand')}<p>${T.perShare}</p></div></div>`;
}
function ipo(p) {
  const { firm, path } = S.grand;
  const { stake, stakeMax } = S.rules;
  const intro = `<h1>${T.grandT.bourse()}</h1>${firmArt()}<p class="mot">${T.ipoP(T.firm[firm], amount(stake))}</p>`;
  const tip = p.tip ? ipoTip(p.tip) : '';
  if (p.voted) return `${intro}${!p.bet && p.cash < path[0] ? `<p class="mot">${T.ipoNone}</p>` : `${tip}<p class="mot">${T.votedP}</p>`}${wait()}`;
  const picks = Array.from({ length: stakeMax + 1 }, (_, n) => `<button class="planche ${ballot === String(n) ? 'on' : ''}" data-a="ballot" data-k="${n}" aria-pressed="${ballot === String(n)}" ${p.cash < n * stake ? 'disabled' : ''}><b>${n}</b><small>${n ? change(-n * stake) : T.ipoZero}</small></button>`).join('');
  return `${intro}${tip}<h2 class="titre-becs">${T.ipoAsk}</h2><div class="mises">${picks}</div>${todo(btn(ballot ? T.okTrade : T.pick, 'choose', '', !ballot))}`;
}
function ipoEnd() {
  const g = S.grand;
  const n = g.bets[pid()];
  const now = ipoNow(g);
  if (Date.now() < suspense) return `<h1>${T.lookTv}</h1>${firmArt()}`;
  const over = ipoOver(g);
  const title = over ? ipoTitle(g) : T.firm[g.firm];
  const mine = !n ? `<p class="mot">${T.ipoOut}</p>` : over ? big(n * (now - g.path[0]), now < g.path[0] ? T.ipoLost : T.ipoWon) : `<p class="mot">${T.ipoYou(n, amount(n * g.path[0]))}</p>`;
  return `<h1>${title}</h1><div class="panneau planche cotation">${ipoChart(g)}${ipoDays(g)}</div>${mine}${over ? readyBtn(T.next) : todo(btn(T.ipoOpen(g.path.length), 'foxroll'))}`;
}
function grand(p) {
  if (S.grand.kind === 'bourse') return ipo(p);
  const { shop } = S.grand;
  const price = S.prices[shop];
  const n = p.shares[shop];
  const intro = `<h1>${T.grandT.folie(T.shop[shop])}</h1>${crazeArt()}<p class="mot">${T.crazeP(amount(price))}</p>`;
  if (p.voted) return `${intro}<p class="mot">${n ? T.votedP : T.crazeNone}</p>${wait()}`;
  return `${intro}${choice('yes', 'malin', T.crazeSell, T.crazeSellS(n, amount(n * sellAt(shop))))}${choice('no', 'content', T.crazeKeep, T.crazeKeepS(amount(price + S.rules.climb), amount(Math.max(10, price + S.rules.burst))))}${todo(btn(ballot ? T.okTrade : T.pick, 'choose', '', !ballot))}`;
}
function grandEnd(p) {
  const { kind, shop, ok, roll } = S.grand;
  if (kind === 'bourse') return ipoEnd();
  const sold = p.vote === 'yes' ? `<div class="panneau planche"><ul class="liste seule">${li(T.soldL, change(p.net))}</ul></div>` : '';
  if (roll === null) return `<h1>${T.crazeRollT}</h1>${crazeArt()}<p class="mot">${T.crazeRollP}</p>${sold}${todo(btn(T.roll, 'foxroll'))}`;
  const effect = p.vote === 'no' ? big(p.shares[shop] * (S.prices[shop] - S.grand.crest), T.keptL) : sold;
  return `<h1>${ok ? T.crazeUp : T.crazePop}</h1><div class="le-de">${die(roll)}</div>${effect}${readyBtn(T.next)}`;
}

function phase() {
  const p = me();
  const own = solo && solo.screen(p);
  if (own) return own;
  if (S.lesson) {
    const [title, lines] = GUIDE.lessons[S.lesson];
    return `<h1>${title}</h1><div class="panneau planche rappel">${lines.map((l) => `<p>${l}</p>`).join('')}</div>${readyBtn(T.understood)}`;
  }
  switch (S.phase) {
    case 'spring': return spring(p);
    case 'becs': return `<h1>${T.lookTv}</h1>${secret()}${readyBtn(T.next)}`;
    case 'market': return market();
    case 'bought': return `<h1>${T.lookTv}</h1>${readyBtn(T.next)}`;
    // Le temps de l'été se découvre d'abord ensemble, sur la TV.
    case 'weather': return Date.now() < suspense ? `<h1>${T.lookTv}</h1><p class="mot">${T.whatWeather}</p>` : `<h1>${S.weather.value > 0 ? T.hotT : T.rainT}</h1>${gazette(newsLine(summerNews(S.weather), T.news[newsId(summerNews(S.weather))][1]))}${readyBtn(T.next)}`;
    case 'reveal': {
      if (!S.nextCard) { const seen = told(); return `<h1>${T.lookTv}</h1>${seen}${readyBtn(seen ? T.readBtn : T.next)}`; }
      const o = S.nextCard.owner;
      if (o === pid()) return `<h1>${T.revealMe}</h1>${secret()}${todo(btn(T.reveal, 'reveal'))}`;
      if (o === null) return `<h1>${T.lookTv}</h1>${todo(btn(T.nextNews, 'reveal'))}`;
      top0(`<p>${T.waitFor(name(o))}</p>`, 'calme');
      return `<h1>${T.lookTv}</h1><p class="mot">${T.willShow(name(o))}</p>`;
    }
    case 'grand': return grand(p);
    case 'grandfin': return grandEnd(p);
    case 'foxvote': {
      if (p.voted) return `<h1>${T.votedT}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.votedP}</p>${wait()}`;
      const sale = ASSETS.reduce((t, a) => t + p.shares[a] * sellAt(a), 0);
      return `<h1>${T.foxT}</h1><p class="mot">${T.foxP}</p>${choice('stay', 'malin', T.stay, T.stayS)}${choice('flee', 'panique', T.flee, T.fleeS(couacs(sale)))}${todo(btn(ballot ? T.vote : T.pick, 'vote', '', !ballot))}`;
    }
    case 'foxroll': return S.foxRoll === null
      ? `<h1>${T.foxRollT}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.foxRollP}</p>${todo(btn(T.roll, 'foxroll'))}`
      : `<h1>${S.foxGone ? T.left1 : T.stay1}</h1><div class="le-de">${die(S.foxRoll)}</div>${readyBtn(T.next)}`;
    case 'etape': {
      const { kind, shop } = S.stop;
      if (kind === 'dixans') return `<h1>${T.stop.dixans(S.year)}</h1><div class="panneau planche"><h2>${T.doubles}</h2>${doubling(S.stop)}</div>${readyBtn(T.next)}`;
      return `<h1>${T.stop.division()}</h1><div class="panneau planche">${halves(S.stop)}<p class="centre">${p.shares[shop] ? T.splitYou(p.shares[shop], T.shop[shop]) : ''}<br>${T.splitP}</p></div>${readyBtn(T.next)}`;
    }
    case 'bills': return bills(p);
    case 'winter': return harvest(p);
    case 'closing': return Date.now() < suspense ? `<h1>${T.lookTv}</h1><p class="mot">${S.year === S.years ? T.tellHarvest : T.tellRanks}</p>` : `<h1>${T.closeT(S.year)}</h1>${closing(p)}${readyBtn(S.year === S.years ? T.toEnd : S.year % 10 ? T.toYear(S.year + 1) : T.next)}`;
    case 'end': {
      const granny = S.ranking.find((x) => x.who === 'mamie').wealth;
      const mine = S.ranking.find((x) => x.who === pid()).wealth;
      const rank = 1 + S.ranking.filter((x) => x.wealth > mine).length;
      const rivals = S.ranking.filter((x) => x.who !== 'mamie' && x.who !== pid());
      const first = rivals.every((x) => x.wealth <= mine);
      const tie = first && rivals.some((x) => x.wealth === mine);
      const grand = first && mine > granny;
      return `<h1>${tie ? T.endTie : grand ? T.endWin : first ? T.endFirst : T.endRank(rank, S.ranking.length)}</h1><div class="panneau planche resultat">${grand ? thing('couronne', 'couronne') : ''}${pawn(p.color, first ? 'content' : 'malin')}<p>${T.myWealth}</p><strong>${amount(mine)}</strong><ul class="liste">${li(T.vsMamie(mine - granny), '')}${p.fees ? li(T.endFees, amount(p.fees)) : ''}</ul></div>${portfolio(p)}<p class="mot">${T.endAsk}</p>`;
    }
    default: return '';
  }
}

// L'expression de mon canard ne dépend que de ce que la TV montre à tous.
function moodOf(p) {
  if (['lobby', 'spring'].includes(S.phase)) return 'content';
  if (['foxvote', 'grand'].includes(S.phase)) return 'inquiet';
  if (S.phase === 'foxroll' && S.foxRoll) return p.vote === 'flee' ? 'malin' : S.foxGone ? 'content' : 'inquiet';
  if (S.phase === 'winter') return p.net ? 'content' : 'malin';
  return 'malin';
}

function joinForm() {
  const free = S.colors.filter((c) => !S.players.some((p) => p.color === c));
  if (!free.length) return message(T.pondFull, T.pondFullP);
  if (!free.includes(form.color)) form.color = null;
  return `${adding ? '' : `${langButton('coin')}<img class="logo" src="art/logos/couac-street.svg" alt="${T.game}">`}<h1>${T.choose}</h1><div class="pions">${S.colors.map((c) => { const off = !free.includes(c); return `<button data-a="color" data-k="${c}" class="planche ${form.color === c ? 'on' : ''}" style="--p:var(--${c})" aria-pressed="${form.color === c}" ${off ? 'disabled' : ''}>${pawn(c, form.color === c ? 'content' : 'malin')}<b>${T.pawn[c]}</b><span>${off ? T.taken : T.trait[c]}</span></button>`; }).join('')}</div><label class="champ">${T.name}<input id="name" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="go" value="${esc(form.name)}"></label>${foot(btn(T.join, 'join', '', !form.color), adding ? btn(T.cancel, 'cancel', 'doux') : '')}`;
}

const soundLine = () => `<div class="enbas"><button class="son" data-a="son" aria-pressed="${Son.reglages.bruits > 0}">${SPEAKER}${T.phoneSound(Son.reglages.bruits > 0)}</button>${langButton()}</div>`;

// Les autres joueurs font bouger l'écran à tout moment : tant qu'un doigt touche un bouton, on ne le remplace pas.
let finger = false;
let waiting = null;
document.addEventListener('pointerdown', (e) => { finger = Boolean(e.target.closest('button')); }, true);
for (const type of ['pointerup', 'pointercancel', 'blur']) {
  addEventListener(type, () => setTimeout(() => {
    finger = false;
    if (waiting !== null) show(waiting);
  }, 40), true);
}

let shown = '';
function show(html) {
  waiting = finger ? html : null;
  if (finger) return;
  if (html === shown) return;
  shown = html;
  const app = $('app');
  const typing = document.activeElement && document.activeElement.id === 'name';
  const caret = typing ? document.activeElement.selectionStart : 0;
  const held = Boolean(holding);
  app.innerHTML = html;
  if (typing && $('name')) { $('name').focus(); $('name').setSelectionRange(caret, caret); }
  // Un autre joueur a bougé pendant que je regardais ma nouvelle : le doigt est toujours posé.
  const card = held && app.querySelector('.secret');
  if (card) reveal(card); else holding = null;
}
function render() {
  $('tabs').innerHTML = S.me.length > 1 ? S.me.map((i, k) => `<button data-a="tab" data-i="${k}" class="${k === tab ? 'on' : ''}" style="--p:var(--${S.players[i].color})">${pawn(S.players[i].color)}${name(i)}</button>`).join('') : '';
  if (!S.me.length || adding) { show(S.phase === 'lobby' ? joinForm() : message(T.started, T.startedP)); return; }
  const p = { ...me() };
  p.cash += inHand(p);
  // Argent + parts = total : la même addition, au même endroit, du début à la fin.
  const sum = `<div class="somme"><span class="argent"><small>${T.cash}</small><strong>${amount(p.cash)}</strong><em>${T.cashS}</em></span><i>+</i><span class="enparts"><small>${p.bonds.length || (S.phase === 'grandfin' && p.bet) ? T.inPlaced : T.inShares}</small><strong>${amount(placed(p))}</strong><em>${T.sharesS}</em></span><i>=</i><span class="total"><small>${T.total}</small><strong>${amount(p.cash + placed(p) - (p.loan ? p.loan.owed : 0))}</strong></span></div>${p.loan ? `<p class="dette">${T.debt(p.loan.owed, p.loan.due)}</p>` : ''}`;
  const head = `<header class="moi planche" style="--p:var(--${p.color})"><div class="portrait">${pawn(p.color, moodOf(p))}</div><div><b>${esc(p.name)}</b><em>${S.year ? T.year(S.year, S.years) : T.diving}</em></div>${S.year ? sum : ''}${tradeTag(p, pid())}</header>`;
  if (S.phase === 'lobby') {
    const n = S.players.length;
    show(`${head}<h1>${n < 2 ? T.waitDuck : T.ducks(n)}</h1><div class="panneau planche" style="text-align:center">${pawn('mamie', 'content', 'vedette')}<p>${T.lobbyP}</p></div>${foot(btn(T.start, 'start', '', n < 2), n < 4 ? btn(T.add, 'add', 'doux') : '')}${soundLine()}`);
  } else {
    bar = '';
    const body = phase();
    show(`${head}${bar}${solo ? solo.board() : ''}${body}${S.phase === 'end' || S.phase === 'market' || S.lesson || (S.phase === 'closing' && Date.now() < suspense) ? '' : portfolio(p)}${giveBox()}${glossary()}${solo ? solo.tools() : soundLine()}`);
  }
}

document.addEventListener('input', (e) => { if (e.target.id === 'name') form.name = e.target.value; });
document.addEventListener('toggle', (e) => {
  if (e.target.id === 'gift') gift.open = e.target.open;
  if (e.target.id === 'trades') trades = e.target.open;
  if (e.target.id === 'help') help = e.target.open;
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'name') { if (solo && !code) e.target.blur(); else if (form.color) join(); else e.target.blur(); } });
async function join() {
  const r = await act({ type: 'join', name: form.name, color: form.color });
  if (!r) return;
  tokens.push(r.token);
  remember();
  tab = tokens.length - 1;
  adding = false;
  form = { name: '', color: null };
  connect();
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled || !b.dataset.a) return;
  const { a, k, i } = b.dataset;
  if (solo && solo.click(a, k, i)) return;
  if (a === 'lang') { changeLang(); return; }
  if (a === 'son') { Son.regle('bruits', Son.reglages.bruits ? 0 : 2); Son.joue('toc'); render(); return; }
  if (/more|less|lot/i.test(a)) Son.joue('tic'); else Son.joue(a === 'foxroll' ? 'des' : 'toc');
  if (a === 'color') { form.color = k; render(); }
  else if (a === 'join') join();
  else if (a === 'add') { adding = true; render(); }
  else if (a === 'cancel') { adding = false; render(); }
  else if (a === 'tab') { tab = Number(i); forget(); gift.to = null; render(); }
  else if (a === 'more' || a === 'less') { orders[k] = (orders[k] || 0) + (a === 'more' ? 1 : -1); if (!orders[k]) delete orders[k]; render(); }
  else if (a === 'lot') { orders[k] = (orders[k] || 0) + Number(b.dataset.n); render(); }
  else if (a === 'learn') { if (orders.school === k) delete orders.school; else orders.school = k; render(); }
  else if (a === 'borrow') { orders.loan = true; render(); }
  else if (a === 'settle') act({ type: 'settle', sells: orders });
  else if (a === 'zero') { delete orders[k]; render(); }
  else if (a === 'trade') { if (await act({ type: 'trade', orders })) scrollTo(0, 0); }
  else if (a === 'rafle') [...document.querySelectorAll('.oeuf:not(.pris)')].forEach((el, n) => setTimeout(() => { const x = document.querySelector(`[data-egg=${el.dataset.egg}][data-i="${el.dataset.i}"]`); if (x) gather(x); }, n * 70));
  else if (a === 'undo') { orders = { ...me().order }; act({ type: 'undo' }); }
  else if (a === 'bec') { const n = Number(i); bec = bec && bec.k === n ? null : { k: n, card: me().hand[n], to: null, shop: null }; render(); }
  else if (a === 'aim') { bec.to = Number(i); bec.shop = null; render(); }
  else if (a === 'becShop') { bec.shop = k; render(); }
  else if (a === 'peck') { const play = bec && { card: bec.card, to: bec.to, shop: bec.shop }; if (await act({ type: 'peck', play })) act({ type: 'ready' }); }
  else if (a === 'ballot') { ballot = k; render(); }
  else if (a === 'patent') { orders.brevet = k; render(); }
  else if (a === 'choose') { const pick = S.grand.kind === 'bourse' ? { n: Number(ballot) } : { yes: ballot === 'yes' }; if (await act({ type: 'choose', ...pick })) { ballot = null; render(); } }
  else if (a === 'vote') { const flee = ballot === 'flee'; if (await act({ type: 'vote', flee })) { ballot = null; render(); } }
  else if (a === 'to') { gift.to = Number(i); render(); }
  else if (a === 'giveMore') { gift.amount = Math.max(10, Math.min(me().cash, gift.amount + 10)); render(); }
  else if (a === 'giveLess') { gift.amount = Math.max(10, gift.amount - 10); render(); }
  else if (a === 'give') {
    const to = S.players[gift.to].name;
    const n = gift.amount;
    if (await act({ type: 'give', to: gift.to, amount: n })) { gift = { to: null, amount: 10, open: false }; toast(T.given(n, to), true); render(); }
  } else act({ type: a });
});

if (solo && !code) solo.home();
else show(code ? message(T.connecting, '') : langButton('coin') + message(T.family, T.noCode).replace('<h1>', `${modes('famille')}<h1>`));
if (code) connect();
