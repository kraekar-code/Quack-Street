'use strict';
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SEASON = {
  lobby: 'printemps', spring: 'printemps', talk: 'ete', market: 'ete',
  foxroll: 'automne', reveal: 'automne', foxvote: 'automne', winter: 'hiver', end: 'hiver',
};
// Où chaque pion flotte : point de contact avec l'eau, et s'il regarde vers la gauche.
const SPOTS = {
  lobby: [[250, 655], [610, 800], [1070, 655, 1], [1400, 800, 1]],
  2: [[300, 628], [1520, 628, 1], [890, 803]],
  3: [[300, 628], [1520, 628, 1], [600, 803], [1220, 803, 1]],
  4: [[300, 628], [1520, 628, 1], [540, 803], [1240, 803, 1], [890, 803]],
};
let room = null;
let S = null;
let prev = null;
let base = location.origin;
let skew = 0;
let source = null;

function fit() {
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `scale(${k}) translate(-50%,-50%)`;
}
addEventListener('resize', fit);
fit();
document.title = T.game;

// --- Décor : posé une fois pour toutes, pour que rien ne redémarre quand un prix change.
$('saisons').innerHTML = ['printemps', 'ete', 'automne', 'hiver'].map((s) => img(`mare/${s}`, `s-${s}`)).join('');
$('commerces').innerHTML = ASSETS.map((a) =>
  `<div class="commerce" id="c-${a}"><span class="art ${a}">${img(`lieux/${a}`)}${img(`lieux/${a}-hiver`, 'neige')}${a === 'moulin' ? '<img src="art/lieux/ailes.webp" class="ailes" alt="">' : ''}</span>${a === 'boulangerie' ? '<span class="fumee"><i></i><i></i><i></i></span>' : ''}</div>`).join('');
$('prix').innerHTML = ASSETS.map((a) =>
  `<div class="etiquette planche" id="p-${a}"><h3>${T.shop[a]}</h3><small></small><span class="valeur"></span></div>`).join('');
$('renard').innerHTML = pawn('renard');

// Les ailes : un tour lent, plus vite par bon vent, à l'arrêt quand le vent tombe.
const sails = document.querySelector('#c-moulin .ailes');
const turning = sails.animate ? sails.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 26000, iterations: Infinity }) : null;
let windTimer;
function wind(speed, ms) {
  if (!turning) return;
  clearTimeout(windTimer);
  if (calm.matches) { turning.pause(); return; }
  turning.playbackRate = speed;
  if (ms) windTimer = setTimeout(() => wind(1), ms);
}
wind(1);

// Images préparées à l'avance : les changements d'expression ne clignotent pas.
const kept = [];
function preload() {
  const paths = Object.keys(T.pawn).concat('renard').flatMap((p) => ['malin', 'content', 'inquiet', 'panique'].map((m) => pawnSrc(p, m)))
    .concat(Object.keys(T.news).map((n) => `art/nouvelles/${n}.webp`), ['billets', 'oeuf', 'sac', 'couronne', 'podium'].map((o) => `art/objets/${o}.webp`));
  for (const src of paths) { const i = new Image(); i.src = src; kept.push(i); }
}
addEventListener('load', preload);

function setSeason(name) {
  if (stage.dataset.saison === name) return;
  stage.dataset.saison = name;
  $('saisons').querySelectorAll('img').forEach((i) => i.classList.toggle('la', i.classList.contains(`s-${name}`)));
  const n = { printemps: 12, ete: 0, automne: 14, hiver: 22 }[name];
  $('ciel').className = name;
  $('ciel').innerHTML = calm.matches ? '' : Array.from({ length: n }, (_, i) =>
    `<i style="left:${40 + (i * 397) % 1840}px;animation-duration:${7 + (i % 5)}s;animation-delay:${((i * 1.7) % 6).toFixed(1)}s"></i>`).join('');
}

const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const set = (el, html) => { if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; } };

function countTo(el, from, to) {
  clearInterval(el.timer);
  if (from === to || calm.matches) { el.textContent = money(to); return; }
  const step = to > from ? 10 : -10;
  let v = from;
  el.timer = setInterval(() => {
    v += step;
    el.textContent = money(v);
    if (v === to) clearInterval(el.timer);
  }, Math.max(60, 480 / Math.abs((to - from) / 10)));
  replay(el, to > from ? 'monte' : 'descend');
}
function drawPrices() {
  for (const a of ASSETS) {
    const el = $(`p-${a}`);
    const now = S.prices[a];
    const e = S.rules.eggs[a];
    set(el.querySelector('small'), `${T.risk[a]}<br>${T.eggs(e)}`);
    const was = prev && prev.phase !== 'lobby' ? prev.prices[a] : now;
    if (el.dataset.now !== String(now)) {
      el.dataset.now = now;
      countTo(el.querySelector('.valeur'), was, now);
      const shop = $(`c-${a}`);
      shop.classList.remove('hausse', 'baisse');
      if (was !== now) replay(shop, now > was ? 'hausse' : 'baisse');
    }
    if (was !== now) {
      el.querySelector('.var')?.remove();
      el.insertAdjacentHTML('beforeend', delta(now - was));
    } else if (!prev || prev.phase !== S.phase || (S.phase === 'reveal' && shownCount(S) !== shownCount(prev))) el.querySelector('.var')?.remove();
  }
}

// --- Les expressions : uniquement d'après ce que tout le monde peut voir.
const shownCount = (st) => st.cards.filter((c) => c.shown).length;
let swing = {}; // ce que la dernière nouvelle a fait aux parts (publiques) de chacun
let panicUntil = 0;
function mood(p, i) {
  const calmOne = i === 'mamie';
  if (S.phase === 'lobby') return p.name ? 'content' : 'malin';
  if (S.phase === 'spring') return 'content';
  if (S.phase === 'foxroll') return S.foxRoll === null || calmOne ? 'malin' : S.foxRoll <= 4 ? 'content' : 'inquiet';
  if (S.phase === 'reveal') return calmOne || !swing[i] ? 'malin' : swing[i] > 0 ? 'content' : 'inquiet';
  if (S.phase === 'foxvote') {
    if (calmOne) return 'malin';
    if (S.flights) return p.vote === 'flee' ? 'panique' : 'malin';
    return Date.now() < panicUntil ? 'panique' : 'inquiet';
  }
  if (S.phase === 'winter' && p.die !== null) {
    if (calmOne) return 'content';
    return p.detail.mishap || Object.keys(p.detail.forced).length ? 'inquiet' : p.net >= 0 ? 'content' : 'malin';
  }
  return 'malin';
}

const count = (o) => Object.values(o).reduce((a, b) => a + b, 0);
function bubble(p, i) {
  const say = (t, cls = '') => `<div class="bulle mot"><strong class="${cls}">${t}</strong></div>`;
  if (S.phase === 'market') {
    const l = S.log.find((x) => x.who === i);
    if (!l) return '';
    const b = count(l.buys);
    const v = count(l.sells);
    return say([b && T.buys(b), v && T.sells(v)].filter(Boolean).join(', ') || T.pass);
  }
  if (S.phase === 'foxvote') {
    if (S.flights) return i === 'mamie' || p.vote === 'stay' ? say(T.stays, 'up') : say(T.flees, 'down');
    return p.voted ? say(T.voted) : '';
  }
  return '';
}
const held = (shares) => {
  const h = ASSETS.filter((a) => shares[a]).map((a) => `<span class="part">${shopArt(a)}${shares[a]}</span>`).join('');
  return h || `<em>${T.noShare}</em>`;
};
// Beaucoup de parts différentes : on serre un peu pour que tout tienne sur la plaque.
const tight = (shares) => { const n = ASSETS.filter((a) => shares[a]).map((a) => String(shares[a]).length + 2); return n.reduce((a, b) => a + b, 0) > 12; };
// Ce que la banque annonce à voix haute, gravé sur la plaque du joueur.
function account(p) {
  const d = p.detail;
  if (S.phase === 'spring') {
    return `<strong class="up">${thing('billets')}${signed(p.net)}</strong><small>${[d.first && T.first(d.first), T.salary(d.salary), T.interest(d.interest)].filter(Boolean).join('<br>')}</small>`;
  }
  if (S.phase === 'winter' && p.die !== null) {
    return `<strong class="${p.net >= 0 ? 'up' : 'down'}">${die(p.die)}${p.net ? signed(p.net) : '0'}</strong><small>${[d.eggs && `<span>${thing('oeuf')}+${d.eggs}</span>`, `<span>${thing('sac')}−${d.food}</span>`, ].filter(Boolean).join(' ')}${d.mishap || count(d.forced) ? `<br>${[d.mishap && `<span class="down">${T.mishap} −${d.mishap}</span>`, count(d.forced) && `<span>${T.mustSell(count(d.forced))}</span>`].filter(Boolean).join('<br>')}` : ''}</small>`;
  }
  return '';
}
function drawPond() {
  const lobby = S.phase === 'lobby';
  const active = S.phase === 'market' ? S.order[S.turn] : S.phase === 'reveal' && S.nextCard ? S.nextCard.owner : null;
  const list = lobby
    ? S.colors.map((c) => { const i = S.players.findIndex((p) => p.color === c); return { p: i < 0 ? { color: c } : S.players[i], i, key: c }; })
    : [...S.players.map((p, i) => ({ p, i, key: p.color })), { p: { ...S.mamie, online: true }, i: 'mamie', key: 'mamie' }];
  const spots = SPOTS[lobby ? 'lobby' : S.players.length];
  const pond = $('mare');
  pond.querySelectorAll('.canard').forEach((el) => { if (!list.some((x) => x.key === el.dataset.key)) el.remove(); });
  list.forEach(({ p, i, key }, n) => {
    let el = pond.querySelector(`[data-key="${key}"]`);
    const m = mood(p, i);
    if (!el) {
      pond.insertAdjacentHTML('beforeend', `<div class="canard ${key}" data-key="${key}" style="--p:var(--${key})"><span class="onde"></span><span class="onde"></span><div class="corps">${thing(`socle-${key}`, 'socle')}<div class="figure">${pawn(key, m)}</div></div><div class="oeufs"></div><div class="nom planche"></div><div class="dit"></div></div>`);
      el = pond.lastElementChild;
      el.dataset.mood = m;
    }
    const [x0, y, left] = spots[n];
    // Pendant les nouvelles, les canards du fond s'écartent pour laisser lire le panneau.
    const x = S.phase === 'reveal' && y === 628 ? (left ? 1732 : 188) : x0;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.zIndex = Math.round(y / 10);
    el.classList.toggle('gauche', Boolean(left));
    el.classList.toggle('fond', y === 628);
    el.classList.toggle('libre', lobby && !p.name);
    el.classList.toggle('tour', active !== null && active === i);
    el.classList.toggle('absent', !lobby && !p.online);
    el.classList.toggle('vole', Boolean(S.flights && S.phase === 'foxvote' && p.vote === 'flee'));
    if (el.dataset.mood !== m) {
      el.dataset.mood = m;
      el.querySelector('.figure img').src = pawnSrc(key, m);
      replay(el.querySelector('.figure'), 'change');
    }
    const name = i === 'mamie' ? T.pawn.mamie : p.name || T.pawn[key];
    set(el.querySelector('.nom'), lobby
      ? `<b>${esc(name)}</b><div class="parts">${p.name ? T.pawn[key] : T.free}</div>`
      : `<b>${esc(name)}${S.canReady && p.ready ? ` <i>${T.ready}</i>` : ''}</b>${account(p) || `<div class="parts ${tight(p.shares) ? 'serre' : ''}">${held(p.shares)}</div>`}`);
    el.classList.toggle('compte', !lobby && Boolean(account(p)));
    set(el.querySelector('.dit'), lobby ? '' : bubble(p, i) || (active === i ? '<div class="fleche"></div>' : ''));
    // Un œuf pour 10 couacs de dividendes, cinq à l'écran au maximum.
    const eggs = S.phase === 'winter' && p.die !== null ? Math.min(5, p.detail.eggs / 10) : 0;
    set(el.querySelector('.oeufs'), Array.from({ length: eggs }, (_, k) => `<img src="art/objets/oeuf.webp" alt="" style="animation-delay:${(0.35 + k * 0.16).toFixed(2)}s">`).join(''));
  });
}

let foxTimer;
function drawFox() {
  const el = $('renard');
  const here = S.fox || S.phase === 'lobby';
  const arrives = prev && !prev.fox && S.fox;
  el.classList.toggle('la', here);
  if (!here) el.classList.remove('entre', 'peur');
  if (arrives && !calm.matches) {
    replay(el, 'entre');
    $('ombre').classList.add('la');
    panicUntil = Date.now() + 2600;
    clearTimeout(foxTimer);
    foxTimer = setTimeout(() => { $('ombre').classList.remove('la'); if (S.phase === 'foxvote') drawPond(); }, 2700);
  }
  if (S.phase !== 'foxvote') $('ombre').classList.remove('la');
  const startled = S.phase === 'foxvote' && S.flights && S.flights.length > 0;
  const src = pawnSrc('renard', startled ? 'panique' : S.phase === 'foxroll' && S.foxRoll > 4 ? 'content' : 'malin');
  const pic = el.querySelector('img');
  if (pic.getAttribute('src') !== src) {
    pic.src = src;
    if (startled) { el.classList.remove('entre'); replay(el, 'peur'); }
  }
}

// --- Haut de l'écran
function drawTop() {
  if (S.phase === 'lobby') return;
  set($('annee'), `<h2>${T.season[SEASON[S.phase]]}</h2><small>${T.year(S.year, S.years)}</small><div class="points" role="img" aria-label="${T.year(S.year, S.years)}">${Array.from({ length: S.years }, (_, i) => img('objets/oeuf', i + 1 === S.year ? 'ici' : i + 1 < S.year ? 'vu' : '')).join('')}</div>`);
  $('annee').className = 'planche';
  set($('outils'), `<div class="repas planche">${thing('sac')}<div><small>${T.food}</small><b>${S.food}</b></div></div><button class="btn doux" id="menuBtn">${T.menu}</button>`);
}

// --- Bandeau
const who = (i) => esc(S.players[i].name);
function describe(l) {
  const part = (o) => Object.entries(o).filter(([, n]) => n).map(([a, n]) => `${n} ${T.shop[a]}`).join(', ');
  const b = part(l.buys);
  const v = part(l.sells);
  return [b && T.buys(b), v && T.sells(v)].filter(Boolean).join(T.and) || T.still;
}
function lesson() {
  if (S.flights) return S.flights.length ? T.lessonFled : T.lessonStayed;
  if (S.foxRoll && S.foxRoll <= 4) return T.lessonRebound;
  return T.lessons(S.food)[S.year - 1];
}
function bandContent() {
  const t = (h, p) => `<div class="txt"><h2>${h}</h2><p>${p}</p></div>`;
  switch (S.phase) {
    case 'spring': return t(T.payT(S.year), T.payP(S.year, S.rules));
    case 'talk': return '<div id="sablier"></div>' + t(T.talkT, T.talkP);
    case 'market': {
      const last = S.log[S.log.length - 1];
      return t(T.marketT(who(S.order[S.turn])), T.marketP(last.who === 'mamie' ? T.pawn.mamie : who(last.who), describe(last), S.food));
    }
    case 'foxroll':
      if (S.foxRoll === null) return t(T.foxStillT, T.foxStillP(S.rules.rebound));
      return die(S.foxRoll) + (S.foxRoll <= 4 ? t(T.foxGoneT, T.foxGoneP(S.rules.rebound)) : t(T.foxStaysT, T.foxStaysP));
    case 'reveal': {
      if (!S.nextCard) return t(T.revealDoneT, T.revealDoneP);
      const o = S.nextCard.owner;
      return t(o === null ? T.mysteryT : T.revealT(who(o)), T.revealP);
    }
    case 'foxvote':
      return S.flights ? t(T.flownT(S.flights.length), T.flownP(S.flights.length, S.rules.panicDrop)) : t(T.voteT, T.voteP(S.rules.panicDrop));
    case 'winter': return S.canReady ? t(T.winterDoneT, lesson()) : t(T.winterT, T.winterP(S.food));
    default: return '';
  }
}
function drawBand() {
  const html = bandContent();
  $('bandeau').className = html ? 'planche' : '';
  set($('bandeau'), html && `${html}<button class="btn doux" id="force">${T.force}<small>${T.space}</small></button>`);
}
setInterval(() => {
  const c = $('sablier');
  if (!c || !S || !S.talkEnds) return;
  const left = String(Math.max(0, Math.ceil((S.talkEnds - Date.now() - skew) / 1000)));
  if (c.textContent === left) return;
  // Les dix dernières secondes s'entendent, puis le gong. Rien si la page vient d'être rouverte.
  if (c.textContent && Number(left) <= 10) Son.joue(left === '0' ? 'gong' : 'tic', { creux: left === '0' ? 1.5 : 0 });
  c.textContent = left;
}, 200);

// --- Les nouvelles
let steps = []; // prix avant et après chaque nouvelle retournée
function trackCards() {
  if (S.phase !== 'reveal' && S.phase !== 'foxvote') { steps = []; swing = {}; return; }
  const from = prev && prev.year === S.year && ['market', 'foxroll', 'reveal'].includes(prev.phase) ? prev : null;
  const n = shownCount(S);
  if (!from || n === 0 || n !== shownCount(from) + 1) return;
  steps[n - 1] = { from: from.prices, to: S.prices };
  const gain = (p) => ASSETS.reduce((t, a) => t + p.shares[a] * (S.prices[a] - from.prices[a]), 0);
  swing = Object.fromEntries(S.players.map((p, i) => [i, gain(p)]));
}
function drawNews() {
  const el = $('nouvelles');
  // Le renard se passe de carte : il entre en scène lui-même.
  el.hidden = S.phase !== 'reveal';
  if (el.hidden) { delete el.dataset.html; return; }
  el.className = 'planche';
  const n = shownCount(S);
  const owner = (c) => (c.owner === null ? T.newsMystery : T.newsOf(who(c.owner)));
  const face = (c) => (c.owner === null ? '<span class="pq">?</span>' : pawn(S.players[c.owner].color));
  let top;
  if (!n) {
    const c = S.cards[0];
    top = `<div class="dos">${c.owner === null ? '' : pawn(S.players[c.owner].color)}<div class="cartedos">?</div><h1>${T.newsHead}</h1></div>`;
  } else {
    const c = S.cards[n - 1];
    const id = newsId(c);
    const st = steps[n - 1];
    const basket = Boolean(st && st.to.panier !== st.from.panier);
    const hit = c.kind === 'rien' ? [] : T.shop[c.kind] ? [c.kind] : ASSETS.slice(0, basket ? 4 : 3);
    const line = (a) => {
      const change = st ? st.to[a] - st.from[a] : c.value;
      return `<div>${shopArt(a)}${st ? `<s>${st.from[a]}</s>` : ''}${delta(change)}</div>`;
    };
    top = `<div class="scene ${c.value > 0 ? '' : c.value < 0 ? 'mauvaise' : 'neutre'}">${img(`nouvelles/${id}`)}</div><div class="recit"><span class="qui">${owner(c)}</span><h1>${T.news[id][0]}</h1><p>${T.news[id][1]}</p><div class="effets ${hit.length === 1 ? 'un' : ''}">${hit.map(line).join('') || `<div style="font-size:38px">= ${T.noEffect}</div>`}</div>${basket && hit.length === 1 ? `<div class="effets suite">${line('panier')}</div>` : ''}</div>`;
  }
  const tokens = S.cards.map((c, i) => (c.shown
    ? `<div class="jeton vu">${img(`nouvelles/${newsId(c)}`, 'illu')}${delta(c.value)}</div>`
    : `<div class="jeton ${i === n ? 'suivant' : ''}">${face(c)}<b>${c.owner === null ? T.mystery : who(c.owner)}</b></div>`)).join('');
  set(el, `${top}<div class="jetons">${tokens}</div>`);
}

// --- Accueil
function qr(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  return `<div class="qr">${q.createSvgTag({ cellSize: 8, margin: 8, scalable: true })}</div>`;
}
const joinUrl = () => `${base}/j?code=${room.code}${LANG === 'en' ? '&lang=en' : ''}`;
function drawHome() {
  $('accueil').hidden = S.phase !== 'lobby';
  if (S.phase !== 'lobby') return;
  set($('accueil'), `<img class="logo" src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}"><button class="btn doux langue" data-m="lang">${T.other}</button><div class="devise"><h1>${T.tagline}</h1><p>${T.pitch}</p></div><div class="entree planche"><h2>${T.scan}</h2><p>${T.wifi}</p>${qr(joinUrl())}<div class="code">${S.code}</div><p class="url">${esc(joinUrl().replace(/^https?:\/\//, ''))}</p>${S.players.length >= 2 ? `<button class="btn" id="start">${T.start}</button>` : `<p class="attend">${T.players}</p>`}</div>`);
}

// --- Fin de partie
function drawEnd() {
  const f = $('fin');
  f.hidden = S.phase !== 'end';
  if (f.hidden) return;
  const first = S.ranking.find((r) => r.who !== 'mamie');
  const granny = S.ranking.find((r) => r.who === 'mamie');
  const beat = first.wealth > granny.wealth;
  // Les montants vont de 10 en 10 : une égalité arrive, et chacun doit être fêté.
  const winners = S.ranking.filter((r) => r.who !== 'mamie' && r.wealth === first.wealth);
  const many = winners.length > 1;
  const all = winners.map((r) => esc(r.name));
  const names = many ? all.slice(0, -1).join(', ') + T.and + all[all.length - 1] : all[0];
  const place = (r) => 1 + S.ranking.filter((o) => o.wealth > r.wealth).length;
  const gap = Math.abs(first.wealth - granny.wealth);
  const info = (r) => (r.who === 'mamie' ? T.mamieHow : T.feesInfo(money(S.players[r.who].fees), S.players[r.who].flights));
  const h = S.ranking.length > 4 ? 90 : 102;
  const confetti = calm.matches ? '' : Array.from({ length: 34 }, (_, i) =>
    `<i class="confetti" style="left:${(i * 211) % 1900}px;background:var(--${Object.keys(TINT)[i % 5]});animation-duration:${4 + (i % 4)}s;animation-delay:${((i * 0.37) % 3).toFixed(2)}s"></i>`).join('');
  set(f, `${confetti}<div class="gagnant"><h1>${beat ? T.grand : T.wins(names, many)}</h1>${beat ? `<h2>${T.wins(names, many)}</h2>` : ''}<p>${beat ? T.beatsMamie(names, money(gap), many) : T.mamieWins(names, gap && money(gap))}</p>${thing('podium', 'podium')}<div class="heros-tous n${winners.length}">${winners.map((w) => `<div class="heros ${w.color}"><div style="position:relative">${beat ? thing('couronne', 'couronne') : ''}${pawn(w.color, 'content')}</div></div>`).join('')}</div></div><div class="droite"><div class="rangs planche" style="--h:${h}px">${S.ranking.map((r) => `<div class="rang"><span class="no">${place(r)}</span>${pawn(r.color, place(r) === 1 || winners.includes(r) ? 'content' : 'malin')}<div><b>${r.who === 'mamie' ? T.pawn.mamie : esc(r.name)}</b><small>${info(r)}</small></div><strong>${money(r.wealth)}</strong></div>`).join('')}</div>${chart()}</div><button class="btn" id="again">${T.again}</button>`);
}
function chart() {
  const W = 960;
  const H = 440;
  const L = 86;
  const R = 200;
  const top0 = 14;
  const B = 40;
  const all = [...S.players, { ...S.mamie, name: T.pawn.mamie.split(' ')[0] }];
  const max = Math.max(...all.flatMap((p) => p.history));
  const step = [100, 200, 500, 1000, 2000, 5000].find((x) => max / x <= 5) || 10000;
  const top = Math.ceil(max / step) * step;
  const x = (i) => L + ((W - L - R) * i) / S.years;
  const y = (v) => H - B - ((H - top0 - B) * v) / top;
  let grid = '';
  for (let v = 0; v <= top; v += step) grid += `<path d="M${L} ${y(v)}H${W - R}" stroke="#d9b57a" stroke-width="2"/><text x="${L - 12}" y="${y(v) + 9}" text-anchor="end">${money(v)}</text>`;
  for (let i = 1; i <= S.years; i++) grid += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${i}</text>`;
  // Étiquettes écartées pour ne jamais se chevaucher.
  const labels = all.map((p) => ({ p, y: y(p.history[p.history.length - 1]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 32);
  const over = labels[labels.length - 1].y - (H - B);
  if (over > 0) labels.forEach((l) => { l.y -= over; });
  for (let i = labels.length - 2; i >= 0; i--) labels[i].y = Math.min(labels[i].y, labels[i + 1].y - 32);
  const line = (p, stroke, w, dash = '') => `<polyline points="${p.history.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${dash}/>`;
  return `<div class="courbe planche"><h2>${T.chart}</h2><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.chartAlt}">${grid}${all.map((p) => line(p, '#fffaf0', 13) + line(p, TINT[p.color], 7, p.color === 'mamie' ? ' stroke-dasharray="3 14"' : '')).join('')}${labels.map((l) => `<text class="qui" x="${W - R + 16}" y="${l.y + 9}" style="fill:${TINT[l.p.color]}">${esc(l.p.name)}</text>`).join('')}</svg></div>`;
}

function atmosphere() {
  if (S.phase !== 'reveal') { stage.dataset.fumee = 'oui'; if (prev && prev.phase === 'reveal') wind(1); return; }
  const n = shownCount(S);
  if (!n || (prev && prev.phase === 'reveal' && shownCount(prev) === n)) return;
  const id = newsId(S.cards[n - 1]);
  if (id === 'bon-vent' || id === 'grosse-commande') wind(id === 'bon-vent' ? 9 : 4, 5000);
  if (id === 'pas-de-vent' || id === 'meule-cassee') wind(0);
  if (id === 'four-panne') stage.dataset.fumee = 'non';
  if (id === 'pain-brule') stage.dataset.fumee = 'noire';
}

function draw() {
  stage.dataset.phase = S.phase;
  setSeason(SEASON[S.phase]);
  trackCards();
  drawTop();
  if (S.phase !== 'lobby') drawPrices();
  drawFox();
  if (S.phase !== 'end') drawPond();
  drawNews();
  drawBand();
  drawHome();
  drawEnd();
  atmosphere();
  noises();
}
// --- Le son. La TV ne joue que ce que tout le monde peut voir : elle ne connaît aucun secret.
const NOUVELLES = Object.keys(T.news).filter((n) => n !== 'renard').map((n) => `n-${n}`);
const VOIX = Object.keys(T.pawn).map((p) => `couac-${p}`);
Son.prepare([...VOIX, ...NOUVELLES, 'plouf', 'toc', 'tic', 'gong', 'pret', 'de', 'oeuf', 'croque', 'tuile', 'paie', 'achat', 'vente', 'passe', 'bulletin',
  'renard-arrive', 'renard-rode', 'renard-part', 'renard-reste', 'envol', 'courage', 's-printemps', 's-ete', 's-automne', 's-hiver',
  'depart', 'derniere', 'fanfare-couac', 'fanfare-gagne']);
const cote = (i) => { const el = $('mare').querySelector(`[data-key="${i}"]`); return el ? (parseFloat(el.style.left) / 960 - 1) * 0.6 : 0; };
const parle = (key, options) => Son.joue(`couac-${key}`, { cote: cote(key), ...options });
function winner() {
  const first = S.ranking.find((x) => x.who !== 'mamie');
  return { key: first.color, grand: first.wealth > S.ranking.find((x) => x.who === 'mamie').wealth };
}
// Une musique par moment clé. `dans` laisse finir le petit signal qui ouvre la phase.
function music() {
  const last = S.year === S.years ? 1.05 : 1; // la dernière année presse un peu le pas
  const fresh = prev && prev.phase !== S.phase;
  const play = (name, dans, volume = 1, vitesse = last) => Son.musique(name, { dans: fresh ? dans : 0, volume, vitesse });
  switch (S.phase) {
    case 'lobby': return play('accueil', 0);
    case 'spring': return play('printemps', S.year === 1 ? 3.8 : S.year === S.years ? 4.6 : 2.2);
    case 'talk': return play('ete', 2.2, 0.6); // on se parle : la musique chuchote
    case 'market': return play('marche', 0.6, 0.85);
    case 'foxroll': return S.foxRoll !== null && S.foxRoll <= 4 ? Son.musique(null) : play('renard', 2);
    case 'reveal': return play('automne', 2, 0.85);
    case 'foxvote': return play('renard', 4.3);
    case 'winter': return play('hiver', 2.4);
    default: return play(winner().grand ? 'victoire' : 'mamie', 5, 1, 1);
  }
}
function winterDice() {
  const rolled = S.players.filter((p, i) => p.die !== null && prev.players[i] && prev.players[i].die === null);
  if (!rolled.length) return;
  Son.joue('de', { cote: rolled.length > 1 ? 0 : cote(rolled[0].color) });
  // Un « pop » par œuf affiché, de plus en plus aigu, puis ce que coûte l'hiver.
  const eggs = Math.min(5, Math.max(...rolled.map((p) => p.detail.eggs)) / 10);
  for (let k = 0; k < eggs; k++) Son.joue('oeuf', { dans: 0.35 + k * 0.16, vitesse: 1 + k * 0.12 });
  Son.joue(rolled.some((p) => p.detail.mishap) ? 'tuile' : 'croque', { dans: 0.55 + eggs * 0.16 });
}
function noises() {
  music();
  if (!prev) return;
  if (S.phase !== prev.phase || S.year !== prev.year) return opening();
  switch (S.phase) {
    case 'lobby':
      if (S.players.length > prev.players.length) {
        Son.joue('plouf');
        parle(S.players[S.players.length - 1].color, { dans: 0.3, creux: 1 });
      }
      return;
    case 'market': {
      if (S.log.length === prev.log.length) return;
      const l = S.log[S.log.length - 1];
      const did = [count(l.buys) && 'achat', count(l.sells) && 'vente'].filter(Boolean);
      (did.length ? did : ['passe']).forEach((n, k) => Son.joue(n, { dans: k * 0.5 }));
      parle(S.players[S.order[S.turn]].color, { dans: 0.6 + did.length * 0.4, creux: 1 });
      return;
    }
    case 'foxroll':
      if (S.foxRoll !== null && prev.foxRoll === null) {
        const gone = S.foxRoll <= 4;
        Son.joue('de');
        Son.joue(gone ? 'renard-part' : 'renard-reste', { dans: 0.45, creux: gone ? 0 : 2.4 });
      } else ticks();
      return;
    case 'reveal':
      if (shownCount(S) > shownCount(prev)) news(); else ticks();
      return;
    case 'foxvote':
      if (S.flights && !prev.flights) Son.joue(S.flights.length ? 'envol' : 'courage', { creux: 2 });
      else if (!S.flights && S.players.filter((p) => p.voted).length > prev.players.filter((p) => p.voted).length) Son.joue('bulletin');
      else ticks();
      return;
    case 'winter':
      winterDice();
      ticks();
      return;
    default: ticks();
  }
}
// Chaque nouvelle a sa petite scène, qui finit par une montée au marimba ou une descente au basson.
function news() {
  const id = newsId(S.cards[shownCount(S) - 1]);
  if (id === 'renard') Son.joue('renard-rode', { creux: 2 }); else Son.joue(`n-${id}`, { creux: 2.6 });
}
function ticks() {
  if (S.players.some((p, i) => p.ready && prev.players[i] && !prev.players[i].ready)) Son.joue('pret');
}
function opening() {
  switch (S.phase) {
    case 'spring': {
      const [name, wait] = S.year === 1 ? ['depart', 2.9] : S.year === S.years ? ['derniere', 3.6] : ['s-printemps', 1.3];
      Son.joue(name);
      Son.joue('paie', { dans: wait });
      return;
    }
    case 'talk': Son.joue('s-ete'); return;
    case 'market': // Mamie est déjà passée à la caisse
      parle('mamie');
      if (count(S.log[0].buys)) Son.joue('achat', { dans: 0.9 });
      parle(S.players[S.order[S.turn]].color, { dans: 1.6, creux: 1 });
      return;
    case 'foxroll': Son.joue('renard-rode'); return;
    case 'reveal': Son.joue('s-automne'); return;
    case 'foxvote': Son.joue('renard-arrive'); return;
    case 'winter': Son.joue('s-hiver'); return;
    case 'end': {
      const w = winner();
      Son.joue(w.grand ? 'fanfare-couac' : 'fanfare-gagne');
      parle(w.key, { dans: 5, cote: 0 });
      return;
    }
    default:
  }
}
// Tant que le navigateur attend un geste, un bouton le demande.
function soundButton() {
  const b = $('sonner');
  b.hidden = Son.actif() || Son.muet();
  set(b, T.soundOn);
}
Son.surChangement(soundButton);
soundButton();

async function post(url, body) {
  const r = await fetch(url, { method: 'POST', body: JSON.stringify(body || {}) });
  return { ok: r.ok, ...(await r.json()) };
}
const act = (body) => post(`/api/act?code=${room.code}`, { host: room.host, ...body });
let busy = false;
async function force() {
  if (busy || !S || ['lobby', 'end'].includes(S.phase)) return;
  busy = true;
  try { await act({ type: 'force' }); } finally { setTimeout(() => { busy = false; }, 400); }
}

async function openRoom(fresh) {
  if (source) source.close();
  let r = null;
  try { r = fresh ? null : JSON.parse(localStorage.getItem('couac:tv')); } catch { /* stockage indisponible */ }
  if (!r) {
    r = await post('/api/room');
    try { localStorage.setItem('couac:tv', JSON.stringify({ code: r.code, host: r.host })); } catch { /* idem */ }
  }
  room = r;
  prev = S = null;
  steps = [];
  $('mare').innerHTML = '';
  source = new EventSource(`/api/events?code=${room.code}`);
  source.onmessage = (e) => {
    $('perdu')?.remove();
    prev = S;
    S = JSON.parse(e.data);
    skew = S.now - Date.now();
    draw();
  };
  source.onerror = () => {
    // Fermé pour de bon : la partie n'existe plus sur le serveur.
    if (source.readyState === EventSource.CLOSED) { openRoom(true); return; }
    if (!$('perdu')) stage.insertAdjacentHTML('beforeend', `<div id="perdu" class="planche">${T.lost}</div>`);
  };
}

function menu(html) {
  const m = $('menu');
  m.hidden = !html;
  if (html) { m.innerHTML = `<div class="planche">${html}<button class="btn" data-m="close">${T.close}</button></div>`; m.querySelector('button').focus(); }
}
function mainMenu() {
  menu(`<h2>${T.menu}</h2>${S.phase === 'lobby' ? '' : S.players.map((p, i) => `<button class="btn doux" data-m="phone" data-i="${i}">${T.changePhone(esc(p.name))}</button>`).join('')}<div class="deux"><button class="btn doux" data-m="musique">${T.musicLevel(Son.reglages.musique)}</button><button class="btn doux" data-m="bruits">${T.noiseLevel(Son.reglages.bruits)}</button></div><button class="btn doux" data-m="voix">${T.voiceLevel(Son.reglages.voix)}</button><button class="btn doux" data-m="screen">${T.full}</button><button class="btn doux" data-m="lang">${T.other}</button><button class="btn doux" data-m="new">${T.quit}</button>`);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  Son.joue('toc');
  if (b.id === 'force') force();
  else if (b.id === 'start') act({ type: 'start' });
  else if (b.id === 'again') openRoom(true);
  else if (b.id === 'menuBtn') mainMenu();
  const m = b.dataset.m;
  if (m === 'close') menu('');
  if (m === 'musique' || m === 'bruits' || m === 'voix') { Son.regle(m, (Son.reglages[m] + 2) % 3); mainMenu(); if (m === 'bruits') Son.joue('toc'); }
  if (m === 'screen') { menu(''); document.documentElement.requestFullscreen?.().catch(() => {}); }
  if (m === 'lang') {
    const next = LANG === 'en' ? 'fr' : 'en';
    try { localStorage.setItem('couac:lang', next); } catch { /* idem */ }
    location.search = `?lang=${next}`;
  }
  if (m === 'new') menu(`<h2>${T.quitAsk}</h2><button class="btn doux" data-m="yes">${T.quitYes}</button>`);
  if (m === 'yes') { menu(''); openRoom(true); }
  if (m === 'phone') {
    const i = Number(b.dataset.i);
    const r = await act({ type: 'handover', pid: i });
    if (r.ok) menu(`<h2>${T.resume(who(i))}</h2>${qr(`${joinUrl()}&t=${r.token}`)}`);
  }
});
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') menu('');
  if (e.key === 'm' && !e.repeat) { const on = Son.muet() ? 2 : 0; Son.regle('musique', on); Son.regle('bruits', on); Son.regle('voix', on); if (!$('menu').hidden) menu(''); }
  if (e.code === 'Space' && !e.repeat && e.target === document.body) { e.preventDefault(); force(); }
});

(async () => {
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    const w = await (await fetch('/api/where')).json();
    if (w.lan) base = `http://${w.lan}:${w.port}`;
  }
  openRoom(false);
})();
