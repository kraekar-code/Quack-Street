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
let ballot = null; // choix du vote, tant qu'il n'est pas validé
let adding = false;
let form = { name: '', color: null };
let gift = { to: null, amount: 10, open: false };
let help = false; // le petit lexique est déplié
let sending = false;
let stamp = '';

const message = (title, text) => `<img class="logo" src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}"><h1>${title}</h1><p class="mot">${text}</p>`;
function forget() { orders = {}; ballot = null; hide(); }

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
    const now = `${S.year}/${S.phase}/${S.lesson}`;
    if (now !== stamp) { stamp = now; forget(); }
    // Sur un appareil partagé, on affiche le joueur qui a encore quelque chose à faire.
    const mine = S.me[tab];
    const busy = (i) => !S.lesson && ((S.phase === 'market' && !S.players[i].ordered) || (S.phase === 'foxvote' && !S.players[i].voted));
    const active = S.nextCard ? S.nextCard.owner : S.me.length > 1 && !busy(mine) && S.me.some(busy) ? S.me.find(busy) : null;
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
  const key = `${S.year}/${S.phase}/${S.lesson}/${S.cards.filter((c) => c.shown).length}`;
  if (key === turnKey) return;
  const first = turnKey === null;
  turnKey = key;
  if (first || S.lesson || !(S.me.includes(active) || ['market', 'foxvote'].includes(S.phase))) return;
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
    if (['join', 'trade', 'undo', 'vote', 'give', 'ready', 'start'].includes(body.type)) Son.joue('valide');
    return j;
  } catch { toast(T.noTv); Son.joue('erreur'); return null; } finally { sending = false; }
}

const pid = () => S.me[tab];
const me = () => S.players[pid()];
const name = (i) => esc(S.players[i].name);
const btn = (label, a, cls = '', off = false) => `<button class="btn ${cls}" data-a="${a}" ${off ? 'disabled' : ''}>${label}</button>`;
const foot = (...parts) => `<div class="bas">${parts.join('')}</div>`;
const worth = (p) => ASSETS.reduce((t, a) => t + p.shares[a] * S.prices[a], 0);

const li = (label, value, icon = '') => `<li>${icon && thing(icon)}<span>${label}</span><b>${value}</b></li>`;
function portfolio(p) {
  const rows = ASSETS.filter((a) => p.shares[a]).map((a) => `<div>${shopArt(a)}<span><b>${p.shares[a]} ${T.shop[a]}</b> <small>${money(S.prices[a])} ${T.each}</small></span><b>${amount(p.shares[a] * S.prices[a])}</b></div>`).join('');
  return `<section class="panneau planche parts"><h2>${T.myShares}</h2>${rows || `<p>${T.noShareYet}</p>`}</section>`;
}
function secret() {
  const c = S.cards.find((x) => x.owner === pid());
  if (!S.holders.includes(pid())) return S.holders.length ? `<p class="mot">${T.noSecret(S.holders.map(name).join(', '))}</p>` : '';
  if (!c || !c.kind) return '';
  return `<div class="secret" role="button" tabindex="0" aria-label="${T.secretAria}"><div class="dos">${pawn(me().color)}<span>${T.hold}</span><small>${T.holdS}</small></div>${newsCard(c)}</div>`;
}
const readyBtn = (label) => foot(me().ready ? btn(T.waiting, '', '', true) : btn(label, 'ready'));
// Un gros chiffre, et une phrase.
// D'où vient l'argent de l'année, ligne par ligne.
function closing(p) {
  const a = p.account;
  const row = (label, n, note = '') => `<li><span>${label}${note && `<small>${note}</small>`}</span><b class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${n ? change(n) : '0'}</b></li>`;
  return `<div class="panneau planche"><ul class="liste seule compte"><li><span>${T.accStart}</span><b>${amount(a.start)}</b></li>${row(T.accPrices, a.prices)}${row(T.accEggs, a.eggs, T.eggsP(a.eggs / S.rules.egg))}${a.growth ? row(T.accGrowth, a.growth) : ''}${a.fees ? row(T.accFees, a.fees) : ''}${a.gifts ? row(T.accGifts, a.gifts) : ''}<li class="total"><span>${T.accEnd}</span><b>${amount(a.end)}</b></li></ul></div>`;
}
const big = (n, text, art = '') => `<div class="panneau planche gros">${art}<strong class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${n ? change(n) : '0'}</strong><p>${text}</p></div>`;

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
// Ce que tout le monde sait déjà, en une ligne.
const newsLine = (c, label) => `<div class="connue planche">${img(`nouvelles/${newsId(c)}`)}<div><small>${label}</small><b>${T.news[newsId(c)][0]}</b></div>${T.shop[c.kind] ? shopArt(c.kind) : ''}${delta(c.value)}</div>`;
function known() {
  const c = S.cards.find((x) => x.open);
  return c ? newsLine(c, T.newsWhen) : '';
}
// Les nouvelles déjà montrées cette année, la dernière en premier : chacun relit à son rythme.
const told = () => S.cards.filter((c) => c.shown).reverse().map((c) => newsLine(c, T.news[newsId(c)][1])).join('');
const orderLines = (o) => ASSETS.filter((a) => o[a]).map((a) => li(o[a] > 0 ? T.buyL(o[a], T.shop[a]) : T.sellL(-o[a], T.shop[a]), change(o[a] > 0 ? -o[a] * S.prices[a] : -o[a] * Math.max(0, S.prices[a] - S.rules.sellFee)))).join('');
function market() {
  const p = me();
  if (p.ordered) return `<h1>${T.noted}</h1><div class="panneau planche"><ul class="liste seule">${orderLines(p.order) || `<li>${T.nothing}</li>`}</ul></div><p class="mot">${T.notedP}</p>${foot(btn(T.change, 'undo', 'doux'))}`;
  const { net, any } = order();
  const left = p.cash + net;
  const owns = ASSETS.some((a) => p.shares[a]);
  const rows = S.onSale.map((a) => {
    const o = orders[a] || 0;
    const egg = S.rules.eggs[a];
    return `<div class="rangee planche ${o ? 'bouge' : ''}">${shopArt(a)}<div class="quoi"><h3>${T.shop[a]}</h3><small>${T.risk[a]}</small></div><div class="ardoisine"><span>${T.price}</span><b>${amount(S.prices[a])}</b>${curve(S.priceLog, a, 90, 34)}</div><div class="oeufine ${egg ? '' : 'sans'}">${egg ? `${thing('oeuf')}<b>${egg}</b><small>${T.eggEach}</small>` : `<b class="up">+${S.rules.growth[a] || 0}</b><small>${T.grows}</small>`}</div><div class="mien">${o ? `<b>${o > 0 ? T.buying(o) : T.selling(-o)}</b><button data-a="zero" data-k="${a}">${T.undoOne}</button>` : T.own(p.shares[a])}</div><div class="agir"><button data-a="more" data-k="${a}" aria-label="${T.buy} : ${T.shop[a]}" ${o >= 0 && left >= S.prices[a] ? '' : 'disabled'}><b>${T.buy}</b><span>${change(-S.prices[a])}</span></button>${p.shares[a] ? `<button data-a="less" data-k="${a}" aria-label="${T.sell} : ${T.shop[a]}" ${o <= 0 && p.shares[a] + o > 0 ? '' : 'disabled'}><b>${T.sell}</b><span>${change(Math.max(0, S.prices[a] - S.rules.sellFee))}</span></button>` : ''}</div></div>`;
  }).join('');
  return `<h1>${owns ? T.investSell : T.invest}</h1>${known()}${secret()}${rows}<div class="panneau planche bilan">${net ? `<span>${net < 0 ? T.spend : T.receive}</span><b>${amount(net)}</b>` : ''}<span>${T.left}</span><b class="${left < 0 ? 'down' : ''}">${amount(left)}</b>${ASSETS.some((a) => orders[a] < 0) ? `<small>${T.feeNote(S.rules.sellFee)}</small>` : ''}</div>${foot(btn(left < 0 ? T.tooMuch : any ? T.okTrade : T.okNothing, 'trade', any ? '' : 'doux', left < 0))}`;
}

function giveBox() {
  if (S.phase !== 'market' || S.lesson || me().ordered || !S.seen.includes('secret')) return '';
  const others = S.players.map((p, i) => [p, i]).filter(([, i]) => i !== pid());
  return `<details id="gift" ${gift.open ? 'open' : ''}><summary>${T.giveBox}</summary><div class="don"><div class="a">${others.map(([p, i]) => `<button data-a="to" data-i="${i}" class="${gift.to === i ? 'on' : ''}">${pawn(p.color)}${esc(p.name)}</button>`).join('')}</div><div class="pas"><button data-a="giveLess" aria-label="${T.less}">−</button><output>${gift.amount}</output><button data-a="giveMore" aria-label="${T.more}">+</button></div>${btn(T.giveBtn(gift.amount, gift.to === null ? '' : name(gift.to)), 'give', 'doux', gift.to === null)}</div></details>`;
}

// Le petit lexique : seulement ce que Mamie a déjà expliqué.
function glossary() {
  if (S.lesson || S.phase === 'end') return '';
  return `<details id="help" ${help ? 'open' : ''}><summary>${T.help}</summary><dl>${['total', ...S.seen].filter((k) => T.glossary[k]).map((k) => `<dt>${T.glossary[k][0]}</dt><dd>${T.glossary[k][1]}${GUIDE.real[k] ? ` <em>${GUIDE.real[k]}</em>` : ''}</dd>`).join('')}</dl></details>`;
}

function phase() {
  const p = me();
  if (S.lesson) {
    const [title, lines] = GUIDE.lessons[S.lesson];
    return `<h1>${title}</h1><div class="panneau planche rappel">${lines.map((l) => `<p>${l}</p>`).join('')}</div>${readyBtn(T.understood)}`;
  }
  switch (S.phase) {
    case 'spring': return `<h1>${T.newYear(S.year)}</h1>${big(p.net, `<b>${S.year === 1 ? T.stake : T.salary}</b><br>${T.payP}`, thing('billets'))}${readyBtn(T.next)}`;
    case 'market': return market();
    case 'reveal': {
      if (!S.nextCard) { const seen = told(); return `<h1>${T.lookTv}</h1>${seen}${readyBtn(seen ? T.readBtn : T.next)}`; }
      const o = S.nextCard.owner;
      if (o === pid()) return `<h1>${T.revealMe}</h1>${secret()}${foot(btn(T.reveal, 'reveal'))}`;
      if (o === null) return `<h1>${T.lookTv}</h1>${foot(btn(T.nextNews, 'reveal'))}`;
      return `<h1>${T.lookTv}</h1><p class="mot">${T.willShow(name(o))}</p>`;
    }
    case 'bilan': return `<h1>${T.recapT}</h1>${told()}${readyBtn(T.next)}`;
    case 'foxvote': {
      if (p.voted) return `<h1>${T.votedT}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.votedP}</p>`;
      const sale = ASSETS.reduce((t, a) => t + p.shares[a] * Math.max(0, S.prices[a] - S.rules.sellFee), 0);
      const choice = (id, mood, title, text) => `<button class="choix planche ${ballot === id ? 'on' : ''}" data-a="ballot" data-k="${id}" aria-pressed="${ballot === id}">${pawn(p.color, mood)}<div><b>${title}</b><span>${text}</span></div><i></i></button>`;
      return `<h1>${T.foxT}</h1><p class="mot">${T.foxP}</p>${choice('stay', 'malin', T.stay, T.stayS)}${choice('flee', 'panique', T.flee, T.fleeS(couacs(sale)))}${foot(btn(ballot ? T.vote : T.pick, 'vote', '', !ballot))}`;
    }
    case 'foxroll': return S.foxRoll === null
      ? `<h1>${T.foxRollT}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.foxRollP}</p>${foot(btn(T.roll, 'foxroll'))}`
      : `<h1>${S.foxGone ? T.left1 : T.stay1}</h1><div class="le-de">${die(S.foxRoll)}</div>${readyBtn(T.next)}`;
    case 'winter': return `<h1>${T.closeT(S.year)}</h1>${closing(p)}${readyBtn(S.year < S.years ? T.toYear(S.year + 1) : T.toEnd)}`;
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
  if (S.phase === 'foxvote') return 'inquiet';
  if (S.phase === 'foxroll' && S.foxRoll) return p.vote === 'flee' ? 'malin' : S.foxGone ? 'content' : 'inquiet';
  if (S.phase === 'winter') return p.net ? 'content' : 'malin';
  return 'malin';
}

function joinForm() {
  const free = S.colors.filter((c) => !S.players.some((p) => p.color === c));
  if (!free.length) return message(T.pondFull, T.pondFullP);
  if (!free.includes(form.color)) form.color = null;
  return `${adding ? '' : `<img class="logo" src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}">`}<h1>${T.choose}</h1><div class="pions">${S.colors.map((c) => { const off = !free.includes(c); return `<button data-a="color" data-k="${c}" class="planche ${form.color === c ? 'on' : ''}" style="--p:var(--${c})" aria-pressed="${form.color === c}" ${off ? 'disabled' : ''}>${pawn(c, form.color === c ? 'content' : 'malin')}<b>${T.pawn[c]}</b><span>${off ? T.taken : T.trait[c]}</span></button>`; }).join('')}</div><label class="champ">${T.name}<input id="name" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="go" value="${esc(form.name)}"></label>${foot(btn(T.join, 'join', '', !form.color), adding ? btn(T.cancel, 'cancel', 'doux') : '')}`;
}

const soundLine = () => `<button class="son" data-a="son" aria-pressed="${Son.reglages.bruits > 0}">${SPEAKER}${T.phoneSound(Son.reglages.bruits > 0)}</button>`;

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
  const p = me();
  // Argent + parts = total : la même addition, au même endroit, du début à la fin.
  const sum = `<div class="somme"><span class="argent"><small>${T.cash}</small><strong>${amount(p.cash)}</strong><em>${T.cashS}</em></span><i>+</i><span class="enparts"><small>${T.inShares}</small><strong>${amount(worth(p))}</strong><em>${T.sharesS}</em></span><i>=</i><span class="total"><small>${T.total}</small><strong>${amount(p.cash + worth(p))}</strong></span></div>`;
  const head = `<header class="moi planche" style="--p:var(--${p.color})"><div class="portrait">${pawn(p.color, moodOf(p))}</div><div><b>${esc(p.name)}</b><em>${S.year ? T.year(S.year, S.years) : T.diving}</em></div>${S.year ? sum : ''}</header>`;
  if (S.phase === 'lobby') {
    const n = S.players.length;
    show(`${head}<h1>${n < 2 ? T.waitDuck : T.ducks(n)}</h1><div class="panneau planche" style="text-align:center">${pawn('mamie', 'content', 'vedette')}<p>${T.lobbyP}</p></div>${foot(btn(T.start, 'start', '', n < 2), n < 4 ? btn(T.add, 'add', 'doux') : '')}${soundLine()}`);
  } else show(`${head}${phase()}${S.phase === 'end' || S.phase === 'market' || S.lesson ? '' : portfolio(p)}${giveBox()}${glossary()}${soundLine()}`);
}

document.addEventListener('input', (e) => { if (e.target.id === 'name') form.name = e.target.value; });
document.addEventListener('toggle', (e) => {
  if (e.target.id === 'gift') gift.open = e.target.open;
  if (e.target.id === 'help') help = e.target.open;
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
  if (/more|less/i.test(a)) Son.joue('tic'); else Son.joue(a === 'foxroll' ? 'des' : 'toc');
  if (a === 'color') { form.color = k; render(); }
  else if (a === 'join') join();
  else if (a === 'add') { adding = true; render(); }
  else if (a === 'cancel') { adding = false; render(); }
  else if (a === 'tab') { tab = Number(i); forget(); gift.to = null; render(); }
  else if (a === 'more' || a === 'less') { orders[k] = (orders[k] || 0) + (a === 'more' ? 1 : -1); render(); }
  else if (a === 'zero') { delete orders[k]; render(); }
  else if (a === 'trade') { if (await act({ type: 'trade', orders })) scrollTo(0, 0); }
  else if (a === 'undo') { orders = { ...me().order }; act({ type: 'undo' }); }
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
