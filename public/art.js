'use strict';
// Images et petits dessins partagés par la TV et les téléphones.
// Les sculptures viennent de la direction artistique « La Mare en boîte » (voir art/LICENCES.md).
const ASSETS = ['moulin', 'boulangerie', 'glacier', 'panier'];
const TINT = { bivouac: '#6f7d35', rafale: '#d8432f', cire: '#2f80c4', volt: '#c98a0c', mamie: '#8a3350' };
const NEWS = {
  'moulin:10': 'bon-vent', 'moulin:20': 'grosse-commande', 'moulin:-10': 'pas-de-vent', 'moulin:-20': 'meule-cassee',
  'boulangerie:20': 'file-attente', 'boulangerie:30': 'baguette-or', 'boulangerie:-20': 'four-panne', 'boulangerie:-30': 'pain-brule',
  'glacier:40': 'canicule', 'glacier:30': 'parfum-vedette', 'glacier:-30': 'ete-pluvieux', 'glacier:-40': 'tout-fondu',
};
const newsId = (c) => ({ soleil: 'grand-soleil', renard: 'renard', rien: 'coin-coin' })[c.kind] || NEWS[`${c.kind}:${c.value}`];

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const img = (path, cls = '', alt = '') => `<img src="art/${path}.webp" class="${cls}" alt="${esc(alt)}" draggable="false">`;
const pawnSrc = (id, mood = 'malin') => `art/personnages/${id}-${mood}.webp`;
const pawn = (id, mood = 'malin', cls = '') => img(`personnages/${id}-${mood}`, `pion ${cls}`);
const thing = (name, cls = '') => img(`objets/${name}`, `objet ${cls}`);
// Le moulin garde ses ailes à part, pour qu'elles puissent tourner.
const shopArt = (id, winter = false) => (id === 'moulin'
  ? `<span class="art moulin">${img(`lieux/moulin${winter ? '-hiver' : ''}`)}<img src="art/lieux/ailes.webp" class="ailes" alt="" draggable="false"></span>`
  : `<span class="art ${id}">${img(`lieux/${id}${winter ? '-hiver' : ''}`)}</span>`);

// Toute variation se lit de trois façons : triangle, signe et couleur.
const delta = (n, cls = '') => (n
  ? `<span class="var ${n > 0 ? 'up' : 'down'} ${cls}"><i>${n > 0 ? '▲' : '▼'}</i>${signed(n)}</span>`
  : `<span class="var ${cls}">=</span>`);

const DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = (n) => `<span class="die" role="img" aria-label="${T.die(n)}">${Array.from({ length: 9 }, (_, i) => `<i class="${DOTS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;

// Quels billets prendre : 120 -> [[1, 100], [1, 20]]
function notes(n) {
  const out = [];
  for (const b of [500, 100, 50, 20, 10]) {
    const k = Math.floor(n / b);
    n -= k * b;
    if (k) out.push([k, b]);
  }
  return out;
}
const noteRow = (n) => `<span class="coupures">${notes(n).map(([k, b]) => `<span class="coupure n${b}">${k > 1 ? `<small>${k} ×</small>` : ''}<b>${b}</b></span>`).join('')}</span>`;

function newsCard(c, extra = '') {
  const id = newsId(c);
  const [title, text] = T.news[id];
  const about = T.shop[c.kind] || (c.kind === 'rien' ? T.nobody : T.all3);
  return `<div class="carte ${c.value > 0 ? 'bonne' : c.value < 0 ? 'mauvaise' : ''}"><header>${about}</header>${img(`nouvelles/${id}`, 'illu')}<h3>${title}</h3><p>${text}</p>${delta(c.value, 'grand')}${extra}</div>`;
}
