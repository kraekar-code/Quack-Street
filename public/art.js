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
// La folie : le commerce flotte dans une bulle de savon. Le pont : une travée par canard, un trou pour chaque absent.
const bubble = (art, cls = '') => `<span class="bulle-savon ${cls}">${art}<i></i></span>`;
const bridge = (planks, over = []) => `<span class="passerelle" style="--n:${planks.length}">${planks.map((on, i) => `<span class="${on ? 'pose' : 'trou'}" style="--i:${i}">${over[i] || ''}</span>`).join('')}</span>`;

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
    S.extras.metiers && [thing('sac'), T.schoolT, r.schoolCost], S.extras.durs && [BILL, T.blowT, 80 * from], S.extras.emprunt && [BILL, T.loanT, r.loan], S.extras.patron && [INVENTIONS.moulin[0], T.brevetsT, r.brevetCost]].filter(Boolean);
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
