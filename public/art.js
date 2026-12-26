'use strict';
// Images et petits dessins partagés par la TV et les téléphones.
// Les sculptures viennent de la direction artistique « La Mare en boîte » (voir art/LICENCES.md).
const ASSETS = ['moulin', 'boulangerie', 'glacier', 'panier'];
const TINT = { bivouac: '#6f7d35', rafale: '#d8432f', cire: '#2f80c4', volt: '#c98a0c', mamie: '#8a3350' };
const NEWS = {
  'moulin:10': 'bon-vent', 'moulin:20': 'grosse-commande', 'moulin:-10': 'pas-de-vent', 'moulin:-20': 'meule-cassee',
  'boulangerie:20': 'file-attente', 'boulangerie:30': 'baguette-or', 'boulangerie:-20': 'four-panne', 'boulangerie:-30': 'pain-brule',
  'glacier:30': 'parfum-vedette', 'glacier:-40': 'tout-fondu',
};
// Le temps de l'été se raconte comme une nouvelle, mais il ne sort pas du paquet.
const summerNews = (w) => ({ kind: 'glacier', id: w.value > 0 ? 'canicule' : 'ete-pluvieux', value: w.value, from: w.from, to: w.to });
const newsId = (c) => c.id || ({ soleil: 'grand-soleil', renard: 'renard', rien: 'coin-coin' })[c.kind] || NEWS[`${c.kind}:${c.value}`];

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const img = (path, cls = '', alt = '') => `<img src="art/${path}.webp" class="${cls}" alt="${esc(alt)}" draggable="false">`;
const pawnSrc = (id, mood = 'malin') => `art/personnages/${id}-${mood}.webp`;
const pawn = (id, mood = 'malin', cls = '') => img(`personnages/${id}-${mood}`, `pion ${cls}`);
const thing = (name, cls = '') => img(`objets/${name}`, `objet ${cls}`);
// Le moulin garde ses ailes à part, pour qu'elles puissent tourner.
const shopArt = (id, winter = false) => (id === 'moulin'
  ? `<span class="art moulin">${img(`lieux/moulin${winter ? '-hiver' : ''}`)}<img src="art/lieux/ailes.webp" class="ailes" alt="" draggable="false"></span>`
  : `<span class="art ${id}">${img(`lieux/${id}${winter ? '-hiver' : ''}`)}</span>`);

// La météo : six cases, autant de soleils que de chances. `on` marque la case tirée.
const sky = (suns, on = -1) => `<span class="ciels" role="img" aria-label="${T.odds(suns)}">${Array.from({ length: 6 }, (_, i) => `<i class="${i < suns ? 'beau' : 'gris'}${i === on ? ' tire' : ''}">${thing(i < suns ? 'soleil' : 'pluie')}</i>`).join('')}</span>`;

// Toute variation se lit de trois façons : triangle, signe et couleur.
const delta = (n, cls = '') => (n
  ? `<span class="var ${n > 0 ? 'up' : 'down'} ${cls}"><i>${n > 0 ? '▲' : '▼'}</i>${change(n)}</span>`
  : `<span class="var ${cls}">=</span>`);

const DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = (n) => `<span class="die" role="img" aria-label="${T.die(n)}">${Array.from({ length: 9 }, (_, i) => `<i class="${DOTS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;

// La courbe d'un prix, à la craie, depuis le début de la partie. Le dernier mouvement est en couleur.
function curve(log, a, w, h, { last = false } = {}) {
  const v = log.map((p) => p[a]);
  if (v.length < 2) return '';
  const low = Math.min(...v);
  const high = Math.max(...v, low + 40);
  const m = h * 0.12;
  const x = (i) => m + ((w - 2 * m) * i) / (v.length - 1);
  const y = (n) => h - m - ((h - 2 * m) * (n - low)) / (high - low);
  const pts = (from, to) => v.slice(from, to).map((n, i) => `${x(from + i).toFixed(1)},${y(n).toFixed(1)}`).join(' ');
  const way = Math.sign(v[v.length - 1] - (last ? v[v.length - 2] : v[0]));
  const tint = way > 0 ? 'up' : way < 0 ? 'down' : '';
  const grid = [0.25, 0.5, 0.75].map((k) => `<path d="M0 ${h * k}H${w}"/>`).join('');
  return `<svg class="cours ${tint}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g class="lignes">${grid}</g><polyline class="${last ? 'avant' : 'trait'}" points="${pts(0, v.length)}"/>${last ? `<polyline class="trait" pathLength="1" points="${pts(v.length - 2, v.length)}"/>` : ''}<circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="${h * 0.07}"/></svg>`;
}

// L'année du Glacier, pour une seule part : ce que l'été et l'automne ont fait, puis le chariot, puis le prix.
const standYear = (y) => `<h2>${T.standT}<small>${T.standOne}</small></h2><ul>${[[T.season.printemps, amount(y.start)], [T.season.ete, y.summer ? change(y.summer) : '0', y.summer], [T.season.automne, y.news ? change(y.news) : '0', y.news], [y.growth ? T.newCart : T.noCart, y.growth ? change(y.growth) : '0', y.growth], [T.standEnd, amount(y.end)]].map(([l, v, n], i) => `<li class="${i === 4 ? 'total' : ''}"><span>${l}</span><b class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${v}</b></li>`).join('')}</ul>`;

// Les inventions brevetées de chaque commerce, de la première à la dernière.
const invention = (body) => `<svg class="objet outil" viewBox="0 0 60 60" aria-hidden="true"><g stroke="#5b3413" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const INVENTIONS = {
  moulin: [
    invention('<g fill="#fff3cf"><path d="M28 27 20 5h11l3 21z"/><path d="M33 28 55 20v11l-21 3z"/><path d="M32 33l8 22H29l-3-21z"/><path d="M27 32 5 40V29l21-3z"/></g><circle cx="30" cy="30" r="5" fill="#d86031"/>'),
    invention('<ellipse cx="30" cy="40" rx="24" ry="12" fill="#8c939a"/><path d="M6 28v12M54 28v12" /><path d="M6 28h48v12H6z" fill="#a9b1b8" stroke="none"/><ellipse cx="30" cy="28" rx="24" ry="12" fill="#cfd6db"/><ellipse cx="30" cy="28" rx="6" ry="3" fill="#5b3413"/><path d="M14 24l7 3M46 24l-7 3M30 37v-4"/>'),
    invention('<path d="M14 22h32v32H14z" fill="#cc8542"/><path d="M10 23 30 6l20 17z" fill="#d86031"/><path d="M14 32h32M14 43h32"/><path d="M25 54V43h10v11z" fill="#fff3cf"/>'),
  ],
  boulangerie: [
    invention('<path d="M6 54V30a24 24 0 0 1 48 0v24z" fill="#c4573a"/><path d="M17 54V38a13 13 0 0 1 26 0v16z" fill="#3a1f10"/><path d="M30 34q9 9 5 16-2 4-5 4t-5-4q-4-7 5-16z" fill="#ffca54"/>'),
    invention('<circle cx="14" cy="42" r="10" fill="#fff3cf"/><circle cx="46" cy="42" r="10" fill="#fff3cf"/><path d="M14 42l9-18h16l7 18M23 24l8 18h15M39 24l-3-7h6" fill="none"/><path d="M6 14h17v11H6z" fill="#cc8542"/><path d="M8 13q7-8 13 0" fill="#ffca54"/>'),
    invention('<path d="M7 24h46v30H7z" fill="#cfe6ee"/><path d="M4 24 9 9h42l5 15z" fill="#ffca54"/><path d="M18 9l-3 15M30 9v15M42 9l3 15"/><path d="M14 46q7-12 14 0zM32 46q7-12 14 0z" fill="#cc8542"/>'),
  ],
  glacier: [
    invention('<path d="M12 6h36v48H12z" fill="#e9eef0"/><path d="M12 22h36"/><circle cx="21" cy="14" r="3" fill="#d8432f"/><circle cx="31" cy="14" r="3" fill="#2f80c4"/><path d="M25 26h10v6H25z" fill="#8c939a"/><path d="M24 42h12l-6 11z" fill="#cc8542"/><circle cx="30" cy="39" r="6" fill="#ffb7c0"/>'),
    invention('<path d="M30 28v27" stroke-width="4"/><path d="M4 30Q8 7 30 6q22 1 26 24z" fill="#ffca54"/><path d="M20 30Q20 12 30 6q10 6 10 24z" fill="#d86031"/>'),
    invention('<path d="M5 24h26v20H5z" fill="#fff3cf"/><path d="M5 24q0-10 13-10t13 10z" fill="#ff9aa8"/><path d="M31 40h12l5-16h-6"/><circle cx="12" cy="48" r="7" fill="#8c939a"/><circle cx="26" cy="48" r="7" fill="#8c939a"/><circle cx="48" cy="46" r="9" fill="#8c939a"/>'),
  ],
};
// La folie : le commerce flotte dans une bulle de savon. 
const bubble = (art, cls = '') => `<span class="bulle-savon ${cls}">${art}<i></i></span>`;
// Les entreprises farfelues de la ferme qui entrent en bourse, dans l'ordre de T.firm.
const FIRMS = [
  invention('<path d="M17 43h-7l9 4h-9l9 4h-9l9 4M47 45h-7l8 3h-8l8 4h-8" fill="none"/><path d="M12 9h20v18H12z" fill="#cfe6ee"/><path d="M8 5h28v5H8z" fill="#d8432f"/><path d="M8 25h26l19 3v11H8z" fill="#d8432f"/><path d="M46 27V13h4v15" fill="#8c939a"/><circle cx="17" cy="35" r="10" fill="#5b3413"/><circle cx="17" cy="35" r="4" fill="#ffca54"/><circle cx="45" cy="38" r="7" fill="#5b3413"/><circle cx="45" cy="38" r="3" fill="#ffca54"/>'),
  invention('<path d="M28 13q-1-8 6-9l3 4q-4 1-4 6z" fill="#6aa84f"/><ellipse cx="30" cy="31" rx="25" ry="18" fill="#e8872b"/><path d="M30 13q-11 18 0 36M30 13q11 18 0 36" fill="none"/><path d="M9 24h12v10H7zM39 24h12l2 10H39z" fill="#cfe6ee"/><path d="M21 6h-10v7h12z" fill="#ffca54"/><circle cx="16" cy="49" r="7" fill="#5b3413"/><circle cx="16" cy="49" r="3" fill="#ffca54"/><circle cx="44" cy="49" r="7" fill="#5b3413"/><circle cx="44" cy="49" r="3" fill="#ffca54"/>'),
  invention('<path d="M44 34Q60 26 55 9q-10 2-14 14z" fill="#2f80c4"/><path d="M14 20q2-11 12-10 8 1 9 13l13 6q1 18-18 19-17-1-16-19z" fill="#fff3cf"/><path d="M15 12q-2-9 4-6 2-7 6-1 6-3 4 6z" fill="#d8432f"/><path d="M14 18 5 22l9 3z" fill="#ffca54"/><path d="M12 27q-2 7 3 6 2-4 0-7z" fill="#d8432f"/><circle cx="21" cy="18" r="1.5"/><path d="M26 32h15v9H26zM41 35h3v3h-3z" fill="#6aa84f"/><path d="M25 48v8h-5M36 48v8h-5" fill="none"/>'),
  invention('<path d="M20 6h16v24l14 7q5 3 4 9H20z" fill="#d86031"/><path d="M20 14h16M20 22h16"/><path d="M18 46h38v5H18z" fill="#5b3413"/><path d="M18 34Q4 34 5 44q-2 9 13 6-6-4-2-7-4-4 2-9z" fill="#ffca54"/>'),
  invention('<path d="M30 34 21 57M30 36l12 9-3 12" fill="none" stroke-width="4"/><path d="M4 18 26 27M34 27 55 14" fill="none" stroke-width="4"/><path d="M18 24q12 5 24 0l2 17H17z" fill="#2f80c4"/><path d="M24 31h7v7h-7z" fill="#d8432f"/><circle cx="30" cy="16" r="9" fill="#ffca54"/><path d="M14 11h32l-8-3-3-6H25l-3 6z" fill="#cc8542"/><path d="M27 16h.1M33 16h.1" stroke-width="3.6"/><path d="M26 20q4 3 8 0" fill="none"/>'),
  invention('<path d="M30 20V9" fill="none"/><path d="M30 9Q14 0 8 7q8 6 22 2zM30 9q16-9 22-2-8 6-22 2z" fill="#fff3cf"/><path d="M39 28q15-4 13 9-2 10-13 11" fill="none" stroke-width="4"/><path d="M19 38 6 26" fill="none" stroke-width="6"/><path d="M9 19 1 28l5 3 8-8z" fill="#8c939a"/><path d="M19 21h21l3 31H16z" fill="#6aa84f"/><path d="M4 36v3M8 41v4M2 46v3" stroke="#2f80c4" fill="none"/>'),
];
// La mairie de la mare, pour le prêt à la ville.
const TOWN = invention('<path d="M30 3v9M30 4h9l-3 3 3 3h-9" fill="#d8432f"/><path d="M4 26 30 12l26 14z" fill="#d86031"/><path d="M8 26h44v26H8z" fill="#fff3cf"/><path d="M4 52h52v5H4z" fill="#cc8542"/><path d="M15 31v17M23 31v17M37 31v17M45 31v17" stroke-width="4"/><path d="M27 52V41a3 3 0 0 1 6 0v11z" fill="#7a4a21"/>');

// Les coups de bec, en images.
const UMBRELLA = '<svg class="objet" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 26v24q0 6 6 6t6-6" fill="none" stroke="#7a4a21" stroke-width="4" stroke-linecap="round"/><path d="M4 30Q6 6 30 5q24 1 26 25-4-5-9 0-4-5-9 0-4-5-8 0-4-5-8 0-5-5-9 0-5-5-9 0z" fill="#d8432f"/><path d="M22 30Q22 12 30 5q8 7 8 25-4-5-8 0-4-5-8 0z" fill="#f06a4e"/></svg>';
// Une facture, pour les coups durs et l'emprunt.
const BILL = '<svg class="objet facture" viewBox="0 0 60 60" aria-hidden="true"><path d="M12 5h36v50l-6-4-6 4-6-4-6 4-6-4-6 4z" fill="#fffaf0" stroke="#b98647" stroke-width="2.5" stroke-linejoin="round"/><path d="M19 16h22M19 24h22M19 32h13" stroke="#8a6a4a" stroke-width="3.4" stroke-linecap="round"/><path d="M36 41h6" stroke="#b2291c" stroke-width="5" stroke-linecap="round"/></svg>';
const tradeArt = (k) => ({ journaliste: LETTER, meteo: thing('soleil'), negociant: thing('sac'), fermier: thing('oeuf') })[k];
const becArt = (k) => ({ vol: thing('sac'), longuevue: LETTER, rachat: shopArt('boulangerie'), rumeur: img('nouvelles/coin-coin', 'objet'), cadeau: thing('billets'), parapluie: UMBRELLA })[k];
// Ce qui double au cap des dix ans : seulement ce qui existe dans cette partie.
function doubling({ from, to }) {
  const r = S.rules; // les montants des dix années qui se terminent
  const rows = [[thing('billets'), T.salary, r.salary], S.extras.patron && [thing('oeuf', 'dor'), T.extra.patron[0], r.goldenEgg], S.extras.becs && [becArt('rumeur'), T.extra.becs[0], r.steal],
    S.extras.metiers && [thing('sac'), T.schoolT, r.schoolCost], S.extras.durs && [BILL, T.blowT, 80 * from], S.extras.emprunt && [BILL, T.loanT, r.loan], S.extras.patron && [INVENTIONS.moulin[0], T.brevetsT, r.brevetCost], S.extras.pret && [TOWN, T.shop.pret, r.bond]].filter(Boolean);
  return `<ul class="double">${rows.map(([art, label, n]) => `<li>${art}<span>${label}</span><s>${money(n)}</s><i class="vers"></i><b>${amount((n / from) * to)}</b></li>`).join('')}</ul>`;
}
// Une part coupée en deux : la même valeur, en deux morceaux.
const halves = ({ shop, from, to }) => `<div class="coupe"><span>${shopArt(shop)}<b>${amount(from)}</b><small>${T.oneShare}</small></span><i class="vers"></i><span>${shopArt(shop)}${shopArt(shop)}<b>${amount(to)} + ${amount(to)}</b><small>${T.twoShares}${S.rules.eggs[shop] ? `, ${T.splitEggs}` : ''}</small></span></div>`;
// Une phrase par coup joué, avec le montant exact.
function becLine(e, name) {
  const a = name(e.by);
  const b = e.to === null ? '' : name(e.to);
  if (e.shell) return T.becShell(a, b);
  if (!e.ok) return T.becLate(a);
  return `${T.becDid[e.card](a, b, amount(e.n), T.shop[e.shop])}${e.card === 'rumeur' ? ` ${e.n ? delta(e.n) : '0'}` : ''}`;
}

// Ce qui a été vendu pour payer : « 1 Moulin, 2 Glacier ».
const soldText = (sells) => Object.entries(sells).map(([a, n]) => `${n} ${T.shop[a]}`).join(', ');

// Une nouvelle secrète voyage dans une enveloppe cachetée ; une nouvelle publique s'imprime dans la Gazette.
const LETTER = '<span class="lettre"><i>?</i></span>';

function newsCard(c, extra = '') {
  const id = newsId(c);
  const [title, text] = T.news[id];
  const about = T.shop[c.kind] || (c.kind === 'rien' ? T.nobody : T.all3);
  return `<div class="carte ${c.value > 0 ? 'bonne' : c.value < 0 ? 'mauvaise' : ''}"><header>${about}</header>${img(`nouvelles/${id}`, 'illu')}<h3>${title}</h3><p>${text}</p>${delta(c.value, 'grand')}${extra}</div>`;
}

// --- L'entrée en bourse : trois jours, trois enveloppes, et une courbe qui grimpe ou qui plonge.
const ipoNow = (g) => g.path[g.path.length - 1];
const ipoTitle = (g) => (!ipoNow(g) ? T.ipoBust : ipoNow(g) < g.path[0] ? T.ipoDown : ipoNow(g) >= g.path[0] * 1.5 ? T.ipoUp : T.ipoRise);
const ipoOver = (g) => g.path.length > 3 || !ipoNow(g);
const ipoMood = (g, move) => (move < 0 ? 'down' : move > g.path[0] / 5 ? 'up' : 'mid');
function ipoChart(g) {
  const W = 560;
  const H = 300;
  const x = (i) => 40 + i * 145;
  const y = (n) => H - 34 - ((H - 88) * n) / (g.path[0] * 2.5);
  const last = g.path.length - 1;
  const way = ipoNow(g) > g.path[0] ? 'up' : ipoNow(g) < g.path[0] ? 'down' : '';
  const steps = g.path.slice(1).map((n, i) => `<path class="pas ${n < g.path[i] ? 'down' : 'up'} ${i === last - 1 ? 'neuf' : ''}" pathLength="1" d="M${x(i)} ${y(g.path[i])}L${x(i + 1)} ${y(n)}"/>`).join('');
  const later = [1, 2, 3].filter((i) => i > last && !ipoOver(g)).map((i) => `<text class="mystere" x="${x(i)}" y="${y(g.path[0]) + 16}" text-anchor="middle">?</text>`).join('');
  return `<svg class="seance ${way}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.ipoNow} ${amount(ipoNow(g)).replace(/<[^>]+>/g, '')}"><path class="zero" d="M16 ${y(0)}H${W - 16}"/><path class="depart" d="M16 ${y(g.path[0])}H${W - 16}"/>${later}${steps}${g.path.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="${i === last ? 13 : 8}"/>`).join('')}<text class="cote" x="${Math.max(70, Math.min(x(last), W - 70))}" y="${y(ipoNow(g)) - 24}" text-anchor="middle">${money(ipoNow(g))}</text></svg>`;
}
const ipoDays = (g) => `<div class="journees">${[1, 2, 3].map((n) => {
  const open = n < g.path.length;
  const next = n === g.path.length && !ipoOver(g);
  return `<span class="${open ? ipoMood(g, g.days[n - 1]) : next ? 'prochaine' : ''}"><small>${T.ipoDay(n)}</small>${open ? delta(g.days[n - 1]) : LETTER}</span>`;
}).join('')}</div>`;

// --- Les métiers : le nom à côté de l'icône, et ce que le pouvoir apporte au moment où il sert.
function power(p, i) {
  if (!T.trade[p.school] || S.lesson) return '';
  const say = T.power;
  if (S.phase === 'spring') return say.salaire(change(S.rules.raise));
  switch (p.school) {
    case 'journaliste': return S.phase === 'market' && S.spies.some((x) => x.by === i) ? say.journaliste : '';
    case 'meteo': return S.phase === 'market' ? say.meteo : '';
    case 'negociant': return S.phase === 'market' ? say.negociant(change(-S.rules.deal)) : '';
    default: {
      const more = S.phase === 'winter' && p.eggs ? ASSETS.reduce((t, a) => t + (S.rules.eggs[a] ? p.eggs[a] - p.shares[a] : 0), 0) : 0;
      return more > 0 ? say.fermier(more) : '';
    }
  }
}
const tradeTag = (p, i, full = true) => { const does = power(p, i); return T.trade[p.school] ? `<span class="metier ${does ? 'agit' : ''}">${tradeArt(p.school)}<span><b>${T.trade[p.school][0]}</b>${does && full ? `<em>${does}</em>` : ''}</span></span>` : ''; };
