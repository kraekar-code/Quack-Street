'use strict';
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const SEASON = {
  spring: ['spring', 'Printemps'], talk: ['summer', 'Été'], market: ['summer', 'Été'],
  foxroll: ['autumn', 'Automne'], reveal: ['autumn', 'Automne'], foxvote: ['autumn', 'Automne'],
  winter: ['winter', 'Hiver'],
};
let room = null;
let S = null;
let prev = null;
let base = location.origin;
let skew = 0;
let sound = true;
let source = null;

function fit() {
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `scale(${k}) translate(-50%,-50%)`;
}
addEventListener('resize', fit);
fit();

// --- Son : quelques couacs synthétiques, aucun fichier.
let audio;
function quack(freq = 330, times = 1) {
  if (!sound) return;
  try {
    audio = audio || new AudioContext();
    if (audio.state !== 'running') { audio.resume(); return; }
    for (let i = 0; i < times; i++) {
      const t = audio.currentTime + i * 0.19;
      const o = audio.createOscillator();
      const f = audio.createBiquadFilter();
      const g = audio.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.15);
      f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      o.connect(f).connect(g).connect(audio.destination);
      o.start(t); o.stop(t + 0.18);
    }
  } catch { sound = false; }
}

// --- Décor
$('scene').innerHTML = `<svg viewBox="0 0 1920 1080" preserveAspectRatio="none">
<defs><linearGradient id="sky" x2="0" y2="1"><stop style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
<linearGradient id="wat" x2="0" y2="1"><stop style="stop-color:var(--water)"/><stop offset="1" style="stop-color:var(--water2)"/></linearGradient></defs>
<rect width="1920" height="600" fill="url(#sky)"/>
<g fill="#fff" opacity=".75"><path d="M560 150q8-44 58-36 22-44 74-22 50-8 52 42 40 2 38 34H540q-10-16 20-18z"/><path d="M1290 120q6-32 44-28 18-32 56-16 38-4 40 32 30 2 28 24h-186q-6-10 18-12z"/></g>
<path d="M0 380q240-150 520-40t560-40 480 20 360-70v350H0z" style="fill:var(--hill1)"/>
<path d="M0 440q300-90 640-10t700-30 580 10v220H0z" style="fill:var(--hill2)"/>
${[[26, 420, 1], [488, 398, 0.8], [948, 410, 0.75], [1410, 392, 0.8], [1880, 430, 1.05]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-9" y="0" width="18" height="90" fill="#6b4a2c"/><g style="fill:var(--leaf)"><circle cx="-34" cy="-6" r="40"/><circle cx="34" cy="-6" r="40"/><circle cy="-46" r="50"/></g><g style="fill:var(--blossom)"><circle cx="-30" cy="-24" r="9"/><circle cx="22" cy="-60" r="10"/><circle cx="36" cy="0" r="9"/><circle cx="-6" cy="-16" r="9"/></g></g>`).join('')}
<path d="M0 480q480-34 960-6t960-6v150H0z" style="fill:var(--grass)"/>
<path d="M0 596q200-26 480-12t520-4 480 8 440-14v506H0z" fill="url(#wat)"/>
<path d="M0 596q200-26 480-12t520-4 480 8 440-14v12q-160 6-440 12t-480-6-520 6T0 610z" fill="#fff" opacity=".35"/>
<g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3" fill="none"><path d="M90 700q30-12 60 0t60 0M560 780q30-12 60 0t60 0M900 660q30-12 60 0t60 0M1330 770q30-12 60 0t60 0M1720 690q30-12 60 0t60 0"/></g>
<g stroke="#3d7a35" stroke-width="7" stroke-linecap="round"><path d="M20 640v-84M44 646v-104M66 640v-70M1896 640v-90M1872 646v-110"/></g><g fill="#7a4a24"><rect x="36" y="520" width="16" height="42" rx="8"/><rect x="1864" y="514" width="16" height="42" rx="8"/></g>
</svg><div id="weather"></div>`;

function weather(season) {
  const n = season === 'winter' ? 26 : season === 'autumn' ? 12 : 0;
  $('weather').className = season;
  $('weather').innerHTML = Array.from({ length: n }, (_, i) =>
    `<i class="flake" style="left:${(i * 379) % 1900}px;animation-duration:${6 + (i % 5)}s;animation-delay:-${(i * 1.7) % 9}s"></i>`).join('');
}

const spark = (id) => {
  const v = S.priceLog.map((p) => p[id]).concat(S.phase === 'end' ? [] : S.prices[id]);
  const max = Math.max(...v);
  const min = Math.min(...v);
  const pts = v.map((y, i) => `${4 + (142 * i) / Math.max(1, v.length - 1)},${22 - (18 * (y - min)) / Math.max(10, max - min)}`);
  return `<svg viewBox="0 0 150 26" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="${SHOP[id].color}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
};

$('shops').innerHTML = ASSETS.map((id) =>
  `<div class="shop" style="--c:${SHOP[id].color}">${shopArt(id)}<div class="sign" id="sign-${id}"><h3>${SHOP[id].name}</h3><div class="price"></div><div class="eggs"></div><div class="line"></div></div></div>`).join('');

function drawShops() {
  for (const id of ASSETS) {
    const el = $('sign-' + id);
    const p = S.prices[id];
    el.querySelector('.price').textContent = p;
    const e = S.rules.eggs[id];
    el.querySelector('.eggs').innerHTML = e ? `œufs : ${e} par an` : 'pas d’œufs';
    el.querySelector('.line').innerHTML = spark(id);
    const d = prev && prev.year ? p - prev.prices[id] : 0;
    if (d) {
      el.querySelector('.delta')?.remove();
      el.insertAdjacentHTML('beforeend', `<div class="delta ${d < 0 ? 'neg' : ''}">${signed(d)}</div>`);
    } else if (!prev || prev.phase !== S.phase) el.querySelector('.delta')?.remove();
  }
}

const held = (shares) => {
  const h = ASSETS.filter((a) => shares[a]).map((a) => `<span>${shopArt(a)}${shares[a]}</span>`).join('');
  return `<div class="held">${h || '<em>aucune part</em>'}</div>`;
};
function bubble(p, i) {
  const s = S;
  const money = p.net ? `<div class="say ${p.net > 0 ? 'up' : 'down'}">${signed(p.net)}</div>` : '';
  if (s.phase === 'spring') return money;
  if (s.phase === 'winter') return p.die === null ? '' : `<div class="say ${p.net >= 0 ? 'up' : 'down'}">${die(p.die)} ${p.net ? signed(p.net) : '0'}</div>`;
  if (s.phase === 'market') {
    const l = s.log.find((x) => x.who === i);
    if (!l) return '';
    const n = Object.values(l.buys).reduce((a, b) => a + b, 0);
    const m = Object.values(l.sells).reduce((a, b) => a + b, 0);
    return `<div class="say">${[n && `achète ${n}`, m && `vend ${m}`].filter(Boolean).join(', ') || 'passe'}</div>`;
  }
  if (s.phase === 'foxvote') {
    if (s.flights) return i === 'mamie' || p.vote === 'stay' ? '<div class="say up">Je reste</div>' : '<div class="say down">Je m’envole !</div>';
    return p.voted ? '<div class="say">A voté</div>' : '';
  }
  return '';
}
function drawPond() {
  const active = S.phase === 'market' ? S.order[S.turn] : S.phase === 'reveal' && S.nextCard ? S.nextCard.owner : null;
  const one = (p, i) => `<div class="swim ${active === i ? 'turn' : ''} ${i !== 'mamie' && !p.online ? 'away' : ''}" style="--p:var(--${p.color})">${bubble(p, i)}${duck(p.color)}<div class="plate"><b>${esc(p.name)}${S.canReady && p.ready ? ' <i>prêt</i>' : ''}</b>${held(p.shares)}</div></div>`;
  $('pond').innerHTML = S.players.map(one).join('') + (S.mamie ? one({ ...S.mamie, online: true }, 'mamie') : '');
}

const who = (i) => esc(S.players[i].name);
function describe(l) {
  const part = (o) => Object.entries(o).filter(([, n]) => n).map(([a, n]) => `${n} ${SHOP[a].name}`).join(', ');
  const b = part(l.buys);
  const v = part(l.sells);
  return [b && `achète ${b}`, v && `vend ${v}`].filter(Boolean).join(' et ') || 'ne bouge pas';
}
function lesson() {
  if (S.flights && S.flights.length) return 'Ceux qui s’envolent sont tranquilles, mais ils ont vendu après la baisse et rateront le rebond.';
  if (S.flights) return 'Personne n’a paniqué : une baisse ne devient une perte que si l’on vend.';
  if (S.foxRoll && S.foxRoll <= 4) return 'Le renard est parti et les prix ont remonté. Seuls ceux qui avaient des parts en profitent.';
  return [
    'Un œuf d’aujourd’hui peut acheter une part, qui pondra à son tour : ce sont les intérêts composés.',
    'Le Grand Panier contient un peu de tout : si un commerce chute, les autres l’amortissent.',
    `La nourriture est passée de 30 à ${S.food} : c’est l’inflation. L’argent qui dort achète de moins en moins.`,
    'Garder quelques billets évite de vendre au mauvais moment quand une tuile arrive.',
    'Chaque vente coûte 20 de frais par part. Bouger sans arrêt finit par coûter cher.',
    'Le Glacier peut doubler ou fondre : plus on espère gagner, plus on risque de perdre.',
    'Beaucoup de nouvelles font du bruit et ne changent rien.',
    'Le temps est le meilleur ami de l’investisseur : plus on commence tôt, plus ça pousse.',
  ][S.year - 1];
}

let shownCards = 0;
function bandContent() {
  const s = S;
  const t = (h, p) => `<div class="txt"><h2>${h}</h2><p>${p}</p></div>`;
  if (s.phase === 'spring') return t(`Année ${s.year} : c’est jour de paie !`, `Prenez vos billets à la banque : ${s.year === 1 ? `${s.rules.start} pour démarrer, ` : ''}100 de salaire, plus 10 d’intérêt par centaine que vous avez déjà. Puis touchez « J’ai mes billets ».`);
  if (s.phase === 'talk') return `<div class="clock" id="clock"></div>` + t('Regardez votre nouvelle en secret', 'Racontez-la, cachez-la, vendez-la ou mentez ! Cinq nouvelles tomberont à l’automne : une par joueur, le reste est un mystère.');
  if (s.phase === 'market') {
    const last = s.log[s.log.length - 1];
    const name = last.who === 'mamie' ? 'Mamie Colvert' : who(last.who);
    return t(`À ${who(s.order[s.turn])} d’investir`, `${name} ${describe(last)}. Gardez de quoi payer la nourriture cet hiver : ${s.food}.`);
  }
  if (s.phase === 'foxroll') {
    if (s.foxRoll === null) return t('Le renard rôde toujours...', 'Lancez le dé sur un téléphone. De 1 à 4, il s’en va et les commerces remontent de 40.');
    return `<div style="width:170px">${die(s.foxRoll)}</div>` + (s.foxRoll <= 4 ? t('Le renard s’en va !', 'Les trois commerces remontent de 40.') : t('Il reste encore un an', 'Les prix ne remontent pas pour l’instant.'));
  }
  if (s.phase === 'reveal') {
    const done = !s.nextCard;
    const cards = s.cards.map((c, i) => c.shown
      ? `<div class="flip ${i >= shownCards ? 'new' : ''}">${cardFace(c)}</div>`
      : `<div class="flip ${i === s.cards.findIndex((x) => !x.shown) ? 'next' : ''}"><div class="back">${duck(c.owner === null ? 'gris' : s.players[c.owner].color, c.owner !== null)}${c.owner === null ? 'Mystère' : who(c.owner)}</div></div>`).join('');
    shownCards = s.cards.filter((c) => c.shown).length;
    const o = s.nextCard && s.nextCard.owner;
    return `<div class="deal">${cards}</div>` + (done ? t('Les nouvelles sont tombées', 'Tout le monde est prêt pour l’hiver ?') : t(o === null ? 'Une nouvelle mystère' : `${who(o)}, montre ta nouvelle !`, 'Touche « Révéler » sur ton téléphone.'));
  }
  if (s.phase === 'foxvote') {
    if (!s.flights) return t('Le renard ! Rester ou s’envoler ?', 'Votez en secret. S’envoler : tout vendre maintenant, sans rien acheter l’été prochain. Chaque départ fait encore baisser les prix de 10.');
    return t(s.flights.length ? `${s.flights.length} canard${s.flights.length > 1 ? 's' : ''} dans les airs !` : 'Personne n’a paniqué !', s.flights.length ? `La panique fait perdre ${s.flights.length * 10} de plus à chaque commerce. Ceux qui sont partis prennent leurs billets.` : 'Les prix ne baissent pas plus. Reste à attendre que le renard parte.');
  }
  if (s.phase === 'winter') {
    if (!s.canReady) return t('L’hiver est là, lancez votre dé', `Les œufs rapportent, la nourriture coûte ${s.food}. Sur un 1, c’est la tuile : 50 de plus à payer.`);
    return t('Réglez vos comptes avec la banque', lesson());
  }
  return '';
}

let bandHtml = '';
function drawBand() {
  let html = bandContent();
  if (S.phase !== 'end' && html) html += '<button class="force" id="force">Continuer sans attendre<small>barre d’espace</small></button>';
  if (html === bandHtml) return;
  bandHtml = html;
  $('band').innerHTML = html;
}
setInterval(() => {
  const c = $('clock');
  if (c && S && S.talkEnds) c.textContent = Math.max(0, Math.ceil((S.talkEnds - Date.now() - skew) / 1000));
}, 200);

function qr(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  return `<div class="qr">${q.createSvgTag({ cellSize: 8, margin: 8, scalable: true })}</div>`;
}
const joinUrl = () => `${base}/j?code=${room.code}`;

function drawFull() {
  const f = $('full');
  stage.classList.toggle('wait', S.phase === 'lobby');
  f.hidden = !['lobby', 'end'].includes(S.phase);
  if (S.phase === 'lobby') {
    f.innerHTML = `<div class="lobby"><div><h1>Couac Street</h1><p class="sub">Des canards, des commerces et un renard. Qui finira plus riche que Mamie Colvert ?</p><div class="seats">${S.colors.map((_, i) => {
      const p = S.players[i];
      return p ? `<div>${duck(p.color)}${esc(p.name)}</div>` : `<div class="free">${duck('gris', false)}libre</div>`;
    }).join('')}</div></div><div class="join"><p>Scannez avec votre téléphone, sur le même Wi-Fi</p>${qr(joinUrl())}<div class="code">${S.code}</div><p class="url">${esc(joinUrl().replace(/^https?:\/\//, ''))}</p>${S.players.length >= 2 ? '<button class="btn" id="start">Commencer la partie</button>' : `<p style="margin-top:14px">De 2 à 4 joueurs</p>`}</div></div>`;
  } else if (S.phase === 'end') {
    const first = S.ranking.find((r) => r.who !== 'mamie');
    const mamie = S.ranking.find((r) => r.who === 'mamie');
    const beat = first.wealth > mamie.wealth;
    const info = (r) => {
      if (r.who === 'mamie') return 'du Grand Panier, et de la patience';
      const p = S.players[r.who];
      return `${p.fees} de frais, ${p.flights ? `envolé ${p.flights} fois` : 'jamais envolé'}`;
    };
    f.innerHTML = `<div class="end"><div><h1>${esc(first.name)} gagne la partie</h1><p class="sub">${beat ? 'Et bat Mamie Colvert : voici le Grand Couac !' : 'Mais Mamie Colvert reste la plus riche de la mare...'}</p>${S.ranking.map((r) => `<div class="rank">${duck(r.color)}<div>${esc(r.name)}<small>${info(r)}</small></div>${r.wealth}</div>`).join('')}<button class="btn" id="again">Nouvelle partie</button></div>${chart()}</div>`;
  }
}
function chart() {
  const W = 960;
  const H = 700;
  const L = 80;
  const Rr = 190;
  const T = 20;
  const B = 50;
  const all = [...S.players, S.mamie];
  const max = Math.max(...all.flatMap((p) => p.history));
  const step = [100, 200, 500, 1000, 2000, 5000].find((x) => max / x <= 6) || 10000;
  const top = Math.ceil(max / step) * step;
  const x = (i) => L + ((W - L - Rr) * i) / S.years;
  const y = (v) => H - B - ((H - T - B) * v) / top;
  let grid = '';
  for (let v = 0; v <= top; v += step) grid += `<path d="M${L} ${y(v)}H${W - Rr}" stroke="#d7e2e3" stroke-width="2"/><text x="${L - 12}" y="${y(v) + 8}" text-anchor="end">${v}</text>`;
  for (let i = 1; i <= S.years; i++) grid += `<text x="${x(i)}" y="${H - 12}" text-anchor="middle">${i}</text>`;
  // Étiquettes écartées pour ne jamais se chevaucher.
  const labels = all.map((p) => ({ p, y: y(p.history[p.history.length - 1]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 30);
  const over = labels[labels.length - 1].y - (H - B);
  if (over > 0) labels.forEach((l) => { l.y -= over; });
  for (let i = labels.length - 2; i >= 0; i--) labels[i].y = Math.min(labels[i].y, labels[i + 1].y - 30);
  return `<div class="chart"><h2>Votre fortune, année après année</h2><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de fortune de chaque joueur">${grid}${all.map((p) => `<polyline points="${p.history.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${TINT[p.color][p.color === 'jaune' ? 1 : 0]}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"${p === S.mamie ? ' stroke-dasharray="4 14"' : ''}/>`).join('')}${labels.map((l) => `<text x="${W - Rr + 14}" y="${l.y + 8}" fill="${TINT[l.p.color][1]}">${esc(l.p.name)}</text>`).join('')}</svg></div>`;
}

function draw() {
  const [season, label] = SEASON[S.phase] || ['summer', ''];
  if (stage.dataset.season !== season || !prev) {
    stage.dataset.season = season;
    weather(season);
  }
  if (!prev || prev.year !== S.year || S.phase !== 'reveal') shownCards = S.phase === 'reveal' ? shownCards : 0;
  if (S.phase !== 'lobby') {
    $('years').innerHTML = Array.from({ length: S.years }, (_, i) => `<i class="${i + 1 === S.year ? 'now' : i + 1 < S.year ? 'on' : ''}">${i + 1}</i>`).join('');
    $('season').textContent = label;
    drawShops();
    drawPond();
    drawBand();
  }
  $('foxSlot').innerHTML = $('foxSlot').innerHTML || FOX;
  $('foxSlot').classList.toggle('here', S.fox);
  drawFull();
  noises();
}
function noises() {
  if (!prev) return;
  if (S.phase === 'lobby' && S.players.length > prev.players.length) quack(300 + 60 * S.players.length, 2);
  else if (S.fox && !prev.fox) quack(150, 5);
  else if (S.phase === 'end' && prev.phase !== 'end') quack(420, 6);
  else if (S.phase === 'reveal' && prev.phase === 'reveal' && JSON.stringify(S.prices) !== JSON.stringify(prev.prices)) quack(S.prices.panier >= prev.prices.panier ? 440 : 210);
  else if (S.phase !== prev.phase) quack(340);
}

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
  bandHtml = '';
  source = new EventSource(`/api/events?code=${room.code}`);
  source.onmessage = (e) => {
    document.getElementById('lost')?.remove();
    prev = S;
    S = JSON.parse(e.data);
    skew = S.now - Date.now();
    draw();
  };
  source.onerror = () => {
    // Fermé pour de bon : la partie n'existe plus sur le serveur.
    if (source.readyState === EventSource.CLOSED) { openRoom(true); return; }
    if (!$('lost')) stage.insertAdjacentHTML('beforeend', '<div id="lost">Le serveur du jeu ne répond plus...</div>');
  };
}

function menu(html) {
  const m = $('menu');
  m.hidden = !html;
  if (html) { m.innerHTML = `<div>${html}<button class="btn" data-m="close">Fermer</button></div>`; m.querySelector('button').focus(); }
}
function mainMenu() {
  menu(`<h2>Menu</h2>${S.phase === 'lobby' ? '' : S.players.map((p, i) => `<button class="btn soft" data-m="phone" data-i="${i}">Changer le téléphone de ${esc(p.name)}</button>`).join('')}<button class="btn soft" data-m="sound">Son : ${sound ? 'activé' : 'coupé'}</button><button class="btn soft" data-m="screen">Plein écran</button><button class="btn soft" data-m="new">Abandonner et recommencer</button>`);
}
document.addEventListener('click', async (e) => {
  quackUnlock();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'force') force();
  else if (b.id === 'start') act({ type: 'start' });
  else if (b.id === 'again') openRoom(true);
  else if (b.id === 'menuBtn') mainMenu();
  const m = b.dataset.m;
  if (m === 'close') menu('');
  if (m === 'sound') { sound = !sound; mainMenu(); }
  if (m === 'screen') { menu(''); document.documentElement.requestFullscreen?.().catch(() => {}); }
  if (m === 'new') menu('<h2>Abandonner la partie en cours ?</h2><button class="btn soft" data-m="yes">Oui, nouvelle partie</button>');
  if (m === 'yes') { menu(''); openRoom(true); }
  if (m === 'phone') {
    const i = Number(b.dataset.i);
    const r = await act({ type: 'handover', pid: i });
    if (r.ok) menu(`<h2>${who(i)} reprend avec ce téléphone</h2>${qr(`${joinUrl()}&t=${r.token}`)}`);
  }
});
function quackUnlock() {
  if (!audio && sound) { try { audio = new AudioContext(); } catch { sound = false; } }
}
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') menu('');
  if (e.code === 'Space' && !e.repeat && e.target === document.body) { e.preventDefault(); quackUnlock(); force(); }
});

(async () => {
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    const w = await (await fetch('/api/where')).json();
    if (w.lan) base = `http://${w.lan}:${w.port}`;
  }
  openRoom(false);
})();
