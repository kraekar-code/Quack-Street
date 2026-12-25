'use strict';
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const code = (params.get('code') || '').toUpperCase();
const KEY = 'couac:' + code;
let tokens = [];
try { tokens = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* stockage indisponible */ }
if (params.get('t')) {
  tokens = [params.get('t')];
  history.replaceState(null, '', `/j?code=${code}`);
}
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(tokens)); } catch { /* idem */ } };
remember();

let S = null;
let source = null;
let tab = 0; // position dans S.me : plusieurs joueurs peuvent partager un iPad
let peek = false;
let orders = {};
let adding = false;
let form = { name: '', color: null };
let gift = { to: null, amount: 10, open: false };
let sending = false;
let stamp = '';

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
    if (now !== stamp) { stamp = now; peek = false; orders = {}; }
    // Sur un appareil partagé, on affiche le joueur dont c'est le tour.
    const active = S.phase === 'market' ? S.order[S.turn] : S.nextCard && S.nextCard.owner;
    if (S.me.length > 1 && S.me.includes(active) && S.me[tab] !== active) { tab = S.me.indexOf(active); peek = false; }
    render();
  };
  source.onerror = () => {
    if (source.readyState === EventSource.CLOSED) $('app').innerHTML = '<h1>Partie introuvable</h1><p class="big">Scanne de nouveau le QR code affiché sur la TV.</p>';
  };
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && code) connect(); });

function toast(t) {
  $('toast').textContent = t;
  $('toast').classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $('toast').classList.remove('on'), 2600);
}
async function act(body) {
  if (sending) return null;
  sending = true;
  try {
    const r = await fetch(`/api/act?code=${code}`, { method: 'POST', body: JSON.stringify({ token: tokenOf(), ...body }) });
    const j = await r.json();
    if (!r.ok) { toast(j.error); return null; }
    return j;
  } catch { toast('La TV ne répond pas. Vérifie le Wi-Fi.'); return null; } finally { sending = false; }
}
// S.me est rangé dans le même ordre que les jetons.
const tokenOf = () => tokens[tab];

const pid = () => S.me[tab];
const me = () => S.players[pid()];
const btn = (label, a, cls = '', off = false) => `<button class="go ${cls}" data-a="${a}" ${off ? 'disabled' : ''}>${label}</button>`;

function pay(p, extra = '') {
  const n = p.net;
  if (!n) return `<div class="pay"><strong>Rien à payer</strong>${extra}</div>`;
  return `<div class="pay"><p>${n > 0 ? 'Prends à la banque' : 'Donne à la banque'}</p><strong class="${n > 0 ? 'up' : 'down'}">${Math.abs(n)}</strong><p>${notes(Math.abs(n))}</p>${extra}</div>`;
}
const li = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`;
function shares(p) {
  const h = ASSETS.filter((a) => p.shares[a]).map((a) => `<span>${shopArt(a)}${p.shares[a]} ${SHOP[a].name}</span>`).join('');
  return h ? `<div class="shares">${h}</div>` : '';
}
function secret() {
  const c = S.cards.find((x) => x.owner === pid());
  if (!c || !c.kind) return '';
  return `<button class="secret" data-a="peek" aria-label="Voir ou cacher ma nouvelle">${peek ? cardFace(c) : `<div class="hide">${duck(me().color)}Touche pour voir<br>ta nouvelle</div>`}</button>`;
}
const readyBtn = (label) => (me().ready ? btn('On attend les autres...', '', '', true) : btn(label, 'ready'));

function net() {
  let t = 0;
  for (const a of ASSETS) {
    const n = orders[a] || 0;
    t += n > 0 ? -n * S.prices[a] : -n * Math.max(0, S.prices[a] - S.rules.sellFee);
  }
  return t;
}
function market() {
  const p = me();
  const mine = S.order[S.turn] === pid();
  const played = S.log.some((l) => l.who === pid());
  if (!mine) {
    return `<h1>${played ? 'C’est noté !' : `${esc(S.players[S.order[S.turn]].name)} réfléchit...`}</h1>${played ? pay(p) : '<p class="big">Regarde bien ses achats : ils en disent long sur sa nouvelle.</p>'}${secret()}`;
  }
  const n = net();
  const left = p.cash + n;
  const rows = ASSETS.map((a) => {
    const o = orders[a] || 0;
    const canBuy = o < 0 || (!p.blocked && left >= S.prices[a]);
    const e = S.rules.eggs[a];
    return `<div class="row" style="--c:${SHOP[a].color}">${shopArt(a)}<div><b>${SHOP[a].name}</b><small>prix ${S.prices[a]}${e ? `, œufs ${e}` : ''}</small><small>tu en as ${p.shares[a]}</small></div><div class="step"><button data-a="less" data-k="${a}" aria-label="Moins" ${p.shares[a] + o <= 0 ? 'disabled' : ''}>−</button><output>${signed(o)}</output><button data-a="more" data-k="${a}" aria-label="Plus" ${canBuy ? '' : 'disabled'}>+</button></div></div>`;
  }).join('');
  const busyOrder = ASSETS.some((a) => orders[a]);
  return `<h1>À toi d’investir</h1>${p.blocked ? '<p class="big warn">Tu t’es envolé : pas d’achat cet été.</p>' : ''}${rows}<p class="sum">${n === 0 ? 'Aucun billet à échanger' : n < 0 ? `Tu donnes ${-n} à la banque` : `Tu prends ${n} à la banque`}<small class="${left < S.food ? 'warn' : ''}">Il te restera ${left}. Nourriture cet hiver : ${S.food}.${ASSETS.some((a) => orders[a] < 0) ? ` Vendre coûte ${S.rules.sellFee} par part.` : ''}</small></p>${btn(busyOrder ? 'Valider' : 'Ne rien faire', 'trade')}<details><summary>Revoir ma nouvelle</summary><div style="display:grid;justify-items:center;padding-top:10px">${secret()}</div></details>`;
}
function giveBox() {
  if (['lobby', 'end'].includes(S.phase)) return '';
  const others = S.players.map((p, i) => [p, i]).filter(([, i]) => i !== pid());
  return `<details id="gift" ${gift.open ? 'open' : ''}><summary>Donner des billets à un joueur</summary><div class="give"><div class="to">${others.map(([p, i]) => `<button data-a="to" data-i="${i}" class="${gift.to === i ? 'on' : ''}" style="--p:var(--${p.color})">${esc(p.name)}</button>`).join('')}</div><div class="step"><button data-a="giveLess" aria-label="Moins">−</button><output>${gift.amount}</output><button data-a="giveMore" aria-label="Plus">+</button></div>${btn('Donner', 'give', 'soft', gift.to === null)}</div></details>`;
}

function phase() {
  const p = me();
  switch (S.phase) {
    case 'spring': return `<h1>Jour de paie !</h1>${pay(p, `<ul>${p.detail.first ? li('Pour démarrer', '+' + p.detail.first) : ''}${li('Salaire', '+' + p.detail.salary)}${li('Intérêts de tes billets', '+' + p.detail.interest)}</ul>`)}${readyBtn('J’ai mes billets')}`;
    case 'talk': return `<h1>Ta nouvelle secrète</h1>${secret()}<p class="big">Elle arrivera à l’automne. Dis la vérité, bluffe ou vends-la.</p>${readyBtn('Fini de parler')}`;
    case 'market': return market();
    case 'foxroll': return S.foxRoll === null
      ? `<h1>Le renard est encore là</h1><p class="big">De 1 à 4, il s’en va et les commerces remontent de ${S.rules.rebound}.</p>${btn('Lancer le dé', 'foxroll')}`
      : `<h1>${S.foxRoll <= 4 ? 'Il est parti !' : 'Il reste...'}</h1><div class="dieBox">${die(S.foxRoll)}</div>${readyBtn('Continuer')}`;
    case 'reveal': {
      const paid = p.detail && p.detail.trade && p.net ? pay(p) : '';
      if (!S.nextCard) return `<h1>L’hiver approche</h1>${paid}${readyBtn('Continuer')}`;
      const o = S.nextCard.owner;
      if (o === pid()) return `<h1>À toi de révéler !</h1>${secret()}${btn('Révéler', 'reveal')}`;
      if (o === null) return `<h1>Une nouvelle mystère</h1><p class="big">Personne ne l’a vue. Qui la retourne ?</p>${paid}${btn('Révéler', 'reveal')}`;
      return `<h1>Regarde la TV</h1><p class="big">${esc(S.players[o].name)} va montrer sa nouvelle.</p>${paid}`;
    }
    case 'foxvote': {
      if (S.flights) return `<h1>${p.vote === 'flee' ? 'Tu t’es envolé' : 'Tu es resté'}</h1>${p.vote === 'flee' ? pay(p) : '<p class="big">Tu gardes tes parts. Reste à attendre que le renard parte.</p>'}${readyBtn('Continuer')}`;
      if (p.voted) return '<h1>A voté !</h1><p class="big">Garde ton choix pour toi...</p>';
      const v = ASSETS.reduce((t, a) => t + p.shares[a] * S.prices[a], 0);
      return `<h1>Le renard est là !</h1><p class="big">Personne ne verra ton choix avant la fin du vote.</p>${btn('Je reste<br><small style="font-size:16px;font-weight:600">je garde toutes mes parts</small>', 'stay', 'green')}${btn(`Je m’envole<br><small style="font-size:16px;font-weight:600">je vends tout pour ${v}, sans achat l’été prochain</small>`, 'flee', 'red')}`;
    }
    case 'winter': {
      if (p.die === null) return `<h1>Lance ton dé d’hiver</h1><p class="big">Sur un 1, c’est la tuile : 50 à payer en plus de la nourriture.</p>${btn('Lancer le dé', 'roll')}`;
      const d = p.detail;
      const forced = Object.entries(d.forced).map(([a, n]) => li(`Vente forcée : ${n} ${SHOP[a].name}`, '')).join('');
      return `<h1>${p.die === 1 ? 'Aïe, une tuile !' : 'Ouf, hiver tranquille'}</h1><div class="dieBox">${die(p.die)}</div>${pay(p, `<ul>${li('Œufs', '+' + d.eggs)}${li('Nourriture', '−' + d.food)}${d.mishap ? li('Tuile', '−' + d.mishap) : ''}${forced}${d.waived ? li('Dette effacée', d.waived) : ''}</ul>`)}${S.canReady ? readyBtn('C’est réglé') : btn('On attend les autres dés...', '', '', true)}`;
    }
    case 'end': {
      const r = S.ranking.findIndex((x) => x.who === pid());
      return `<h1>${r === 0 ? 'Grand Couac, c’est toi !' : `Tu finis ${r + 1}e sur ${S.ranking.length}, Mamie comprise`}</h1><div class="pay"><p>Ta fortune</p><strong>${S.ranking[r].wealth}</strong><p>dont ${p.cash} en billets</p></div><p class="big">Quel a été ton meilleur choix ? Et lequel était juste de la chance ?</p>`;
    }
    default: return '';
  }
}

function joinForm() {
  const free = S.colors.filter((c) => !S.players.some((p) => p.color === c));
  if (!free.length) return '<h1>La mare est pleine</h1><p class="big">Quatre joueurs sont déjà installés.</p>';
  if (!free.includes(form.color)) form.color = free[0];
  return `<h1>Choisis ton canard</h1><input id="name" maxlength="12" placeholder="Ton prénom" aria-label="Ton prénom" autocomplete="off" value="${esc(form.name)}"><div class="colors">${S.colors.map((c) => `<button data-a="color" data-k="${c}" class="${form.color === c ? 'on' : ''}" aria-label="${c}" ${free.includes(c) ? '' : 'disabled'}>${duck(c)}</button>`).join('')}</div>${btn('Plouf, j’entre dans la mare', 'join')}${adding ? btn('Annuler', 'cancel', 'soft') : ''}`;
}

function render() {
  const app = $('app');
  const typing = document.activeElement && document.activeElement.id === 'name';
  const caret = typing ? document.activeElement.selectionStart : 0;
  $('tabs').innerHTML = S.me.length > 1 ? S.me.map((i, k) => `<button data-a="tab" data-i="${k}" class="${k === tab ? 'on' : ''}" style="--p:var(--${S.players[i].color})">${esc(S.players[i].name)}</button>`).join('') : '';
  if (!S.me.length || adding) {
    app.innerHTML = S.phase === 'lobby' ? joinForm() : '<h1>La partie a commencé</h1><p class="big">Pour reprendre un canard, ouvre le menu sur la TV et choisis « Changer le téléphone ».</p>';
  } else {
    const p = me();
    const head = `<div class="me" style="--p:var(--${p.color})">${duck(p.color)}<div><b>${esc(p.name)}</b><span>${S.year ? `Année ${S.year} sur ${S.years}` : 'Prêt à plonger'}</span></div>${S.year ? `<div class="cash"><strong>${p.cash}</strong><span>en billets</span></div>` : ''}</div>`;
    if (S.phase === 'lobby') {
      const n = S.players.length;
      app.innerHTML = `${head}<h1>${n < 2 ? 'On attend un autre canard' : `${n} canards dans la mare`}</h1><p class="big">Sortez les billets de Monopoly (10, 20, 50, 100 et 500) et posez la banque au milieu.</p>${btn('Commencer la partie', 'start', '', n < 2)}${n < 4 ? btn('Ajouter un joueur sur cet appareil', 'add', 'soft') : ''}`;
    } else app.innerHTML = `${head}${phase()}${S.phase === 'end' || S.phase === 'market' ? '' : shares(p)}${giveBox()}`;
  }
  if (typing && $('name')) { $('name').focus(); $('name').setSelectionRange(caret, caret); }
}

document.addEventListener('input', (e) => { if (e.target.id === 'name') form.name = e.target.value; });
document.addEventListener('toggle', (e) => { if (e.target.id === 'gift') gift.open = e.target.open; }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'name') join(); });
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
  if (a === 'color') { form.color = k; render(); }
  else if (a === 'join') join();
  else if (a === 'add') { adding = true; render(); }
  else if (a === 'cancel') { adding = false; render(); }
  else if (a === 'tab') { tab = Number(i); peek = false; orders = {}; gift.to = null; render(); }
  else if (a === 'peek') { peek = !peek; const d = b.closest('details'); render(); if (d) $('app').querySelector('details').open = true; }
  else if (a === 'more' || a === 'less') { orders[k] = (orders[k] || 0) + (a === 'more' ? 1 : -1); render(); }
  else if (a === 'trade') act({ type: 'trade', orders });
  else if (a === 'stay' || a === 'flee') act({ type: 'vote', flee: a === 'flee' });
  else if (a === 'to') { gift.to = Number(i); render(); }
  else if (a === 'giveMore') { gift.amount = Math.min(me().cash, gift.amount + 10); render(); }
  else if (a === 'giveLess') { gift.amount = Math.max(10, gift.amount - 10); render(); }
  else if (a === 'give') {
    const to = S.players[gift.to].name;
    const n = gift.amount;
    if (await act({ type: 'give', to: gift.to, amount: n })) { gift = { to: null, amount: 10, open: false }; toast(`Donne ${n} à ${to}, en vrai !`); render(); }
  } else act({ type: a });
});

if (code) connect();
else $('app').innerHTML = '<h1>Couac Street</h1><p class="big">Scanne le QR code affiché sur la TV pour rejoindre la partie.</p>';
