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
    S.extras.metiers && [thing('sac'), T.schoolT, r.schoolCost], S.extras.durs && [BILL, T.blowT, 80 * from], S.extras.emprunt && [BILL, T.loanT, r.loan]].filter(Boolean);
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
