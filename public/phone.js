'use strict';
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const code = (params.get('code') || '').toUpperCase();
const KEY = 'couac:' + code;
let tokens = [];
try { tokens = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* stockage indisponible */ }
if (params.get('t')) {
  tokens = [params.get('t')];
  history.replaceState(null, '', `/j?code=${code}${LANG === 'en' ? '&lang=en' : ''}`);
}
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(tokens)); } catch { /* idem */ } };
remember();
document.title = T.game;

let S = null;
let source = null;
// Les sons du téléphone sont les mêmes quoi que l'on choisisse : ils ne trahissent ni la nouvelle ni le vote.
Son.prepare(['toc', 'tic', 'tour', 'valide', 'erreur', 'des']);
let turnKey = null; // le dernier « à toi » annoncé
let tab = 0; // position dans S.me : plusieurs joueurs peuvent partager un iPad
let orders = {};
let checking = false; // l'ordre est relu avant d'être envoyé
let ballot = null; // choix du vote, tant qu'il n'est pas validé
let adding = false;
let form = { name: '', color: null };
let gift = { to: null, amount: 10, open: false };
let again = false; // « Revoir ma nouvelle » est déplié
let sending = false;
let stamp = '';

const message = (title, text) => `<img class="logo" src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}"><h1>${title}</h1><p class="mot">${text}</p>`;
function forget() { orders = {}; checking = false; ballot = null; again = false; hide(); }

function connect() {
  if (source) source.close();
  source = new EventSource(`/api/events?code=${code}&tokens=${tokens.join(',')}`);
  source.onmessage = (e) => {
    S = JSON.parse(e.data);
    if (S.me.includes(-1)) { // ce canard a été confié à un autre téléphone
      tokens = tokens.filter((_, i) => S.me[i] >= 0);
      S.me = S.me.filter((i) => i >= 0);
      remember();
      connect();
    }
    if (tab >= S.me.length) tab = 0;
    const now = `${S.year}/${S.phase}/${S.turn}`;
    if (now !== stamp) { stamp = now; forget(); }
    // Sur un appareil partagé, on affiche le joueur dont c'est le tour.
    const active = S.phase === 'market' ? S.order[S.turn] : S.nextCard && S.nextCard.owner;
    if (S.me.length > 1 && S.me.includes(active) && S.me[tab] !== active) { tab = S.me.indexOf(active); forget(); }
    render();
    callMe(active);
  };
  source.onerror = () => {
    if (source.readyState === EventSource.CLOSED) show(message(T.gone, T.goneP));
  };
}

// « Toc, toc » quand la partie attend ce joueur, et une vibration si l'appareil sait le faire.
function callMe(active) {
  const key = `${S.year}/${S.phase}/${S.turn}/${S.cards.filter((c) => c.shown).length}`;
  if (key === turnKey) return;
  const first = turnKey === null;
  turnKey = key;
  if (first || active === null || !S.me.includes(active)) return;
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
    if (['join', 'trade', 'vote', 'give', 'ready', 'start'].includes(body.type)) Son.joue('valide');
    return j;
  } catch { toast(T.noTv); Son.joue('erreur'); return null; } finally { sending = false; }
}

const pid = () => S.me[tab];
const me = () => S.players[pid()];
const name = (i) => esc(S.players[i].name);
const btn = (label, a, cls = '', off = false) => `<button class="btn ${cls}" data-a="${a}" ${off ? 'disabled' : ''}>${label}</button>`;
const foot = (...parts) => `<div class="bas">${parts.join('')}</div>`;
const worth = (p) => ASSETS.reduce((t, a) => t + p.shares[a] * S.prices[a], 0);

function till(n, extra = '') {
  if (!n) return `<div class="panneau planche caisse"><strong>${T.nothing}</strong>${extra}</div>`;
  return `<div class="panneau planche caisse"><p>${n > 0 ? T.take : T.give}</p><strong class="${n > 0 ? 'up' : 'down'}">${money(n)}</strong>${noteRow(Math.abs(n))}${extra}</div>`;
}
const li = (label, value, icon = '') => `<li>${icon && thing(icon)}<span>${label}</span><b>${value}</b></li>`;
function portfolio(p) {
  const rows = ASSETS.filter((a) => p.shares[a]).map((a) => `<div>${shopArt(a)}<span><b>${p.shares[a]} ${T.shop[a]}</b> <small>${money(S.prices[a])} ${T.each}</small></span><b>${money(p.shares[a] * S.prices[a])}</b></div>`).join('');
  return `<section class="panneau planche parts"><h2>${T.myShares}</h2>${rows || `<p>${T.noShareYet}</p>`}</section>`;
}
function secret() {
  const c = S.cards.find((x) => x.owner === pid());
  if (!c || !c.kind) return '';
  return `<div class="secret" role="button" tabindex="0" aria-label="${T.secretAria}"><div class="dos">${pawn(me().color)}${T.hold}<small>${T.holdS}</small></div>${newsCard(c)}</div>`;
}
const secretBox = () => { const s = secret(); return s && `<details id="again" ${again ? 'open' : ''}><summary>${T.again2}</summary>${s}</details>`; };
const readyBtn = (label) => foot(me().ready ? btn(T.waiting, '', '', true) : btn(label, 'ready'));

// --- Marché
function order() {
  let net = 0;
  let fees = 0;
  for (const a of ASSETS) {
    const n = orders[a] || 0;
    if (n > 0) net -= n * S.prices[a];
    else { net -= n * Math.max(0, S.prices[a] - S.rules.sellFee); fees -= n * Math.min(S.rules.sellFee, S.prices[a]); }
  }
  return { net, fees, any: ASSETS.some((a) => orders[a]) };
}
function market() {
  const p = me();
  if (S.order[S.turn] !== pid()) {
    const played = S.log.some((l) => l.who === pid());
    return played ? `<h1>${T.noted}</h1>${till(p.net)}${secretBox()}` : `<h1>${T.thinks(name(S.order[S.turn]))}</h1><p class="mot">${T.watch}</p>${secret()}`;
  }
  const { net, fees, any } = order();
  const left = p.cash + net;
  const reserve = `<span>${T.left}</span><b class="${left < S.food ? 'peu' : ''}">${money(left)}</b><span>${T.foodW}</span><b>${S.food}</b>`;
  if (checking) {
    const lines = ASSETS.filter((a) => orders[a]).map((a) => li(orders[a] > 0 ? T.buyL(orders[a], T.shop[a]) : T.sellL(-orders[a], T.shop[a]), signed(orders[a] > 0 ? -orders[a] * S.prices[a] : -orders[a] * Math.max(0, S.prices[a] - S.rules.sellFee))));
    return `<h1>${any ? T.confirmT : T.passT}</h1>${any ? till(net, `<ul class="liste">${lines.join('')}${fees ? li(T.fees, money(fees)) : ''}</ul>`) : `<p class="mot">${T.passP}</p>`}<div class="panneau planche bilan">${reserve}</div>${foot(btn(T.confirm, 'trade'), btn(T.edit, 'edit', 'doux'))}`;
  }
  const rows = ASSETS.map((a) => {
    const o = orders[a] || 0;
    const canBuy = o < 0 || (!p.blocked && left >= S.prices[a]);
    return `<div class="rangee planche ${o ? 'bouge' : ''}">${shopArt(a)}<div><h3>${T.shop[a]}</h3><div class="info"><b>${money(S.prices[a])}</b> ${T.eggs(S.rules.eggs[a])}<br>${T.own(p.shares[a])}</div></div><div class="pas"><button data-a="less" data-k="${a}" aria-label="${T.less} : ${T.shop[a]}" ${p.shares[a] + o <= 0 ? 'disabled' : ''}>−</button><output>${signed(o)}</output><button data-a="more" data-k="${a}" aria-label="${T.more} : ${T.shop[a]}" ${canBuy ? '' : 'disabled'}>+</button></div></div>`;
  }).join('');
  return `<h1>${T.invest}</h1>${p.blocked ? `<p class="mot alerte">${T.blocked}</p>` : ''}${rows}<div class="panneau planche bilan">${net ? `<span>${net < 0 ? T.youGive : T.youTake}</span><b>${money(net)}</b>` : ''}${reserve}${ASSETS.some((a) => orders[a] < 0) ? `<small>${T.feeNote(S.rules.sellFee)}</small>` : ''}</div>${foot(btn(any ? T.check : T.nothingToDo, 'check', any ? '' : 'doux'), secretBox())}`;
}

function giveBox() {
  if (['lobby', 'end'].includes(S.phase) || checking) return '';
  const others = S.players.map((p, i) => [p, i]).filter(([, i]) => i !== pid());
  return `<details id="gift" ${gift.open ? 'open' : ''}><summary>${T.giveBox}</summary><div class="don"><div class="a">${others.map(([p, i]) => `<button data-a="to" data-i="${i}" class="${gift.to === i ? 'on' : ''}">${pawn(p.color)}${esc(p.name)}</button>`).join('')}</div><div class="pas"><button data-a="giveLess" aria-label="${T.less}">−</button><output>${gift.amount}</output><button data-a="giveMore" aria-label="${T.more}">+</button></div>${btn(T.giveBtn(gift.amount, gift.to === null ? '' : name(gift.to)), 'give', 'doux', gift.to === null)}</div></details>`;
}

function phase() {
  const p = me();
  switch (S.phase) {
    case 'spring': return `<h1>${T.payday}</h1>${till(p.net, `<ul class="liste">${p.detail.first ? li(T.starting, '+' + p.detail.first) : ''}${li(T.salaryL, '+' + p.detail.salary)}${li(T.interestL, '+' + p.detail.interest)}</ul>`)}${readyBtn(T.gotCash)}`;
    case 'talk': return `<h1>${T.secret}</h1>${secret()}<p class="mot">${T.secretP}</p>${readyBtn(T.talked)}`;
    case 'market': return market();
    case 'foxroll': return S.foxRoll === null
      ? `<h1>${T.foxHere}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.foxHereP(S.rules.rebound)}</p>${foot(btn(T.roll, 'foxroll'))}`
      : `<h1>${S.foxRoll <= 4 ? T.left1 : T.stay1}</h1><div class="le-de">${die(S.foxRoll)}</div>${readyBtn(T.next)}`;
    case 'reveal': {
      const paid = p.detail && p.detail.trade && p.net ? till(p.net) : '';
      if (!S.nextCard) return `<h1>${T.winterNear}</h1>${paid}${readyBtn(T.next)}`;
      const o = S.nextCard.owner;
      if (o === pid()) return `<h1>${T.revealMe}</h1>${secret()}${foot(btn(T.reveal, 'reveal'))}`;
      if (o === null) return `<h1>${T.mysteryQ}</h1><p class="mot">${T.mysteryP}</p>${paid}${foot(btn(T.reveal, 'reveal'))}`;
      return `<h1>${T.lookTv}</h1><p class="mot">${T.willShow(name(o))}</p>${paid}`;
    }
    case 'foxvote': {
      if (S.flights) return `<h1>${p.vote === 'flee' ? T.youFled : T.youStayed}</h1>${p.vote === 'flee' ? till(p.net) : `${pawn(p.color, 'malin', 'vedette')}<p class="mot">${T.keepShares}</p>`}${readyBtn(T.next)}`;
      if (p.voted) return `<h1>${T.votedT}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.votedP}</p>`;
      const choice = (id, mood, title, text) => `<button class="choix planche ${ballot === id ? 'on' : ''}" data-a="ballot" data-k="${id}" aria-pressed="${ballot === id}">${pawn(p.color, mood)}<div><b>${title}</b><span>${text}</span></div><i></i></button>`;
      return `<h1>${T.foxT}</h1><p class="mot">${T.foxP}</p>${choice('stay', 'malin', T.stay, T.stayS)}${choice('flee', 'panique', T.flee, T.fleeS(money(worth(p))))}${foot(btn(ballot ? T.vote : T.pick, 'vote', '', !ballot))}`;
    }
    case 'winter': {
      if (p.die === null) return `<h1>${T.rollWinter}</h1>${thing('sac', 'vedette')}<p class="mot">${T.rollWinterP}</p>${foot(btn(T.roll, 'roll'))}`;
      const d = p.detail;
      const forced = Object.entries(d.forced).map(([a, n]) => li(T.forced(n, T.shop[a]), '')).join('');
      return `<h1>${p.die === 1 ? T.ouch : T.phew}</h1><div class="le-de">${die(p.die)}</div>${till(p.net, `<ul class="liste">${li(T.eggsL, '+' + d.eggs, 'oeuf')}${li(T.food, '−' + d.food, 'sac')}${d.mishap ? li(T.mishapL, '−' + d.mishap) : ''}${forced}${d.waived ? li(T.waived, d.waived) : ''}</ul>`)}${S.canReady ? readyBtn(T.settled) : foot(btn(T.waitDice, '', '', true))}`;
    }
    case 'end': {
      const granny = S.ranking.find((x) => x.who === 'mamie').wealth;
      const mine = S.ranking.find((x) => x.who === pid()).wealth;
      const rank = 1 + S.ranking.filter((x) => x.wealth > mine).length;
      const rivals = S.ranking.filter((x) => x.who !== 'mamie' && x.who !== pid());
      const first = rivals.every((x) => x.wealth <= mine);
      const tie = first && rivals.some((x) => x.wealth === mine);
      const grand = first && mine > granny;
      return `<h1>${tie ? T.endTie : grand ? T.endWin : first ? T.endFirst : T.endRank(rank, S.ranking.length)}</h1><div class="panneau planche resultat">${grand ? thing('couronne', 'couronne') : ''}${pawn(p.color, first ? 'content' : 'malin')}<p>${T.myWealth}</p><strong>${money(mine)}</strong><p>${T.inCash(money(p.cash))}</p><ul class="liste">${li(T.vsMamie(mine - granny), '')}${li(T.endFees, money(p.fees))}${li(T.endFlights, p.flights)}</ul></div>${portfolio(p)}<p class="mot">${T.endAsk}</p>`;
    }
    default: return '';
  }
}

// L'expression de mon canard ne dépend que de ce que la TV montre à tous.
function moodOf(p) {
  if (['lobby', 'spring'].includes(S.phase)) return 'content';
  if (S.phase === 'foxvote') return S.flights ? (p.vote === 'flee' ? 'panique' : 'malin') : 'inquiet';
  if (S.phase === 'winter' && p.die !== null) return p.detail.mishap || Object.keys(p.detail.forced).length ? 'inquiet' : p.net >= 0 ? 'content' : 'malin';
  return 'malin';
}

function joinForm() {
  const free = S.colors.filter((c) => !S.players.some((p) => p.color === c));
  if (!free.length) return message(T.pondFull, T.pondFullP);
  if (!free.includes(form.color)) form.color = null;
  return `${adding ? '' : `<img class="logo" src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}">`}<h1>${T.choose}</h1><div class="pions">${S.colors.map((c) => { const off = !free.includes(c); return `<button data-a="color" data-k="${c}" class="planche ${form.color === c ? 'on' : ''}" style="--p:var(--${c})" aria-pressed="${form.color === c}" ${off ? 'disabled' : ''}>${pawn(c, form.color === c ? 'content' : 'malin')}<b>${T.pawn[c]}</b><span>${off ? T.taken : T.trait[c]}</span></button>`; }).join('')}</div><label class="champ">${T.name}<input id="name" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="go" value="${esc(form.name)}"></label>${foot(btn(T.join, 'join', '', !form.color), adding ? btn(T.cancel, 'cancel', 'doux') : '')}`;
}

const soundLine = () => `<button class="son" data-a="son" aria-pressed="${Son.reglages.bruits > 0}">${SPEAKER}${T.phoneSound(Son.reglages.bruits > 0)}</button>`;

let shown = '';
function show(html) {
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
  const p = me();
  const head = `<header class="moi planche" style="--p:var(--${p.color})"><div class="portrait">${pawn(p.color, moodOf(p))}</div><div><b>${esc(p.name)}</b><em>${S.year ? T.year(S.year, S.years) : T.diving}</em></div>${S.year ? `<div class="avoir"><span><strong>${money(p.cash)}</strong>${T.cash}</span><span><strong>${money(p.cash + worth(p))}</strong>${T.wealth}</span></div>` : '<div></div>'}</header>`;
  if (S.phase === 'lobby') {
    const n = S.players.length;
    show(`${head}<h1>${n < 2 ? T.waitDuck : T.ducks(n)}</h1><div class="panneau planche" style="text-align:center">${thing('billets', 'liasse')}<p>${T.bank}</p></div>${foot(btn(T.start, 'start', '', n < 2), n < 4 ? btn(T.add, 'add', 'doux') : '')}${soundLine()}`);
  } else show(`${head}${phase()}${S.phase === 'end' || S.phase === 'market' ? '' : portfolio(p)}${giveBox()}${soundLine()}`);
}

document.addEventListener('input', (e) => { if (e.target.id === 'name') form.name = e.target.value; });
document.addEventListener('toggle', (e) => {
  if (e.target.id === 'gift') gift.open = e.target.open;
  if (e.target.id === 'again') again = e.target.open;
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'name') { if (form.color) join(); else e.target.blur(); } });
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
  if (a === 'son') { Son.regle('bruits', Son.reglages.bruits ? 0 : 2); Son.joue('toc'); render(); return; }
  if (/more|less/i.test(a)) Son.joue('tic'); else Son.joue(a === 'roll' || a === 'foxroll' ? 'des' : 'toc');
  if (a === 'color') { form.color = k; render(); }
  else if (a === 'join') join();
  else if (a === 'add') { adding = true; render(); }
  else if (a === 'cancel') { adding = false; render(); }
  else if (a === 'tab') { tab = Number(i); forget(); gift.to = null; render(); }
  else if (a === 'more' || a === 'less') { orders[k] = (orders[k] || 0) + (a === 'more' ? 1 : -1); render(); }
  else if (a === 'check' || a === 'edit') { checking = a === 'check'; render(); scrollTo(0, 0); }
  else if (a === 'trade') act({ type: 'trade', orders });
  else if (a === 'ballot') { ballot = k; render(); }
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

show(message(code ? T.connecting : T.game, code ? '' : T.noCode));
if (code) connect();
