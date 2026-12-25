'use strict';
// Dessins SVG partagés par la TV et les téléphones.
const TINT = {
  bleu: ['#3f9bf0', '#2374c2', '#8fc7fb'], rouge: ['#f0533f', '#bd3324', '#ff9384'],
  jaune: ['#ffc928', '#dd9a08', '#ffe48a'], violet: ['#a071ea', '#7547c0', '#cbb0f7'],
  mamie: ['#c9b59d', '#9b866d', '#e6d8c5'], gris: ['#b8c2c4', '#8f9b9e', '#dbe2e3'],
};
const HATS = {
  bleu: '<path d="M118 34q2-26 28-27 27 1 29 28z" fill="#e2432f"/><path d="M112 32h68q5 0 5 6t-5 6h-68q-5 0-5-6t5-6z" fill="#fff"/><circle cx="146" cy="7" r="8" fill="#fff"/>',
  rouge: '<path d="M124 104l-20-13v28zM124 104l20-13v28z" fill="#1f5f8b"/><circle cx="124" cy="104" r="7" fill="#123f5e"/>',
  jaune: '<ellipse cx="146" cy="32" rx="46" ry="9" fill="#a9713a"/><path d="M120 31q3-25 26-25t26 25z" fill="#c88a4c"/><path d="M119 26h54l1 6h-56z" fill="#d83a2b"/>',
  violet: '<g fill="none" stroke="#1b2430" stroke-width="5"><circle cx="160" cy="52" r="13"/><path d="M147 50l-28-5"/></g>',
  mamie: '<path d="M106 62q-6-52 40-54 34 1 36 32-20-17-40-9-20 8-22 40-3 8-14-9z" fill="#3f8f5b"/><path d="M118 82l-22 16 26 5z" fill="#2f7547"/><g fill="#d9f0c7"><circle cx="128" cy="30" r="4"/><circle cx="148" cy="19" r="4"/><circle cx="117" cy="50" r="4"/><circle cx="165" cy="22" r="3.5"/></g><g fill="none" stroke="#5a4632" stroke-width="3.5"><circle cx="161" cy="52" r="12"/></g>',
};
function duck(color, hat = true) {
  const [c, dark, light] = TINT[color];
  return `<svg viewBox="0 0 220 180" class="duck" aria-hidden="true">
<path d="M8 82q-4 82 78 88 92 2 94-54 1-22-12-34 14-14 12-36-4-34-38-34-36 1-38 38 1 18 8 28-26 14-54 14-32 0-50-10z" fill="${c}"/>
<path d="M12 112q14 54 74 58 80 2 92-42-20 24-72 24-60 0-94-40z" fill="${dark}" opacity=".55"/>
<path d="M44 108q30 14 74 0-4 40-42 40-30-2-32-40z" fill="${light}"/>
<path d="M58 122q18 8 42 2M66 134q12 4 24 1" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M174 48q18 6 38 3 7 1 5 8-6 17-30 16-14-1-16-8z" fill="#ff9a1f"/><path d="M174 62q20 5 41-2-6 16-28 15-14-1-15-9z" fill="#dc7407"/>
<circle cx="160" cy="51" r="10" fill="#fff"/><circle cx="163" cy="52" r="5.5" fill="#14242a"/><circle cx="165" cy="50" r="1.8" fill="#fff"/>
${hat && HATS[color] ? HATS[color] : ''}</svg>`;
}

const BLADE = '<path d="M-5 0l-3-96q-1-6 5-6h20q6 0 5 6l-9 72-13 24z" fill="#fff6e3" stroke="#7a5534" stroke-width="4"/><path d="M-4-84h22M-4-66h20M-4-48h17M-4-30h14" stroke="#c9a77c" stroke-width="3"/>';
const cone = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 0h60L0 78z" fill="#e0a055"/><path d="M-20 8L8 58M0 4l15 36M20 8L-8 58M0 4l-15 36" stroke="#b87633" stroke-width="4"/><circle cx="-16" cy="-12" r="24" fill="#ff8fb0"/><circle cx="17" cy="-12" r="24" fill="#8fe0cf"/><circle cx="0" cy="-40" r="25" fill="#fff3d6"/><circle cx="6" cy="-66" r="8" fill="#d83a2b"/></g>`;
const loaf = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-54" y="-13" width="108" height="26" rx="13" fill="#d98f3f"/><path d="M-34-9l12 16M-12-9l12 16M10-9l12 16M32-9l10 14" stroke="#f7d28d" stroke-width="6" stroke-linecap="round"/></g>`;
const awning = (x, y, w, n, a) => `<g>${Array.from({ length: n }, (_, i) => { const s = w / n; const X = x + i * s; return `<path d="M${X} ${y}h${s}v34q0 ${s / 2} -${s / 2} ${s / 2}t-${s / 2} -${s / 2}z" fill="${i % 2 ? '#fff' : a}"/>`; }).join('')}</g>`;

const SHOP = {
  moulin: { name: 'Moulin', color: '#8a5a34', art: `<path d="M96 300l20-176h88l20 176z" fill="#f3e3c8"/><path d="M160 124h44l20 176h-64z" fill="#dcc39c"/><path d="M104 128q56-88 112 0z" fill="#a5402b"/><path d="M160 85q32 6 56 43h-56z" fill="#83301f"/><path d="M138 300v-46q22-26 44 0v46z" fill="#6b4226"/><rect x="146" y="176" width="28" height="32" rx="14" fill="#4d8ea6"/><g transform="translate(160 120)"><g class="blades">${[45, 135, 225, 315].map((r) => `<g transform="rotate(${r})">${BLADE}</g>`).join('')}</g><circle r="11" fill="#5a3a20"/></g>` },
  boulangerie: { name: 'Boulangerie', color: '#c4621d', art: `<rect x="236" y="52" width="28" height="70" fill="#8d4a35"/><path d="M26 138L160 44l134 94z" fill="#b5452f"/><path d="M160 44l134 94H160z" fill="#94341f"/><rect x="44" y="136" width="232" height="164" fill="#ffe7c2"/><rect x="60" y="196" width="120" height="76" rx="6" fill="#6fb3c2"/>${loaf(98, 256, -14)}${loaf(138, 250, 12)}<rect x="60" y="268" width="120" height="10" fill="#8a5a34"/><rect x="200" y="196" width="56" height="104" rx="6" fill="#8a4b22"/><circle cx="246" cy="252" r="4" fill="#ffd36b"/>${awning(44, 150, 232, 8, '#e0632c')}${loaf(160, 104, -8)}` },
  glacier: { name: 'Glacier', color: '#d23c70', art: `<rect x="56" y="150" width="10" height="110" fill="#fff"/><rect x="254" y="150" width="10" height="110" fill="#fff"/><rect x="50" y="222" width="220" height="78" rx="10" fill="#ffd3df"/><rect x="50" y="222" width="220" height="16" rx="8" fill="#fff"/><path d="M74 252h172v32H74z" fill="#fff" opacity=".6"/>${[0, 1, 2, 3].map((i) => `<circle cx="${98 + i * 42}" cy="222" r="17" fill="${['#ff8fb0', '#8fe0cf', '#fff3d6', '#a8703f'][i]}"/>`).join('')}<rect x="50" y="218" width="220" height="14" rx="7" fill="#fff"/>${awning(38, 128, 244, 8, '#e8537f')}${cone(160, 56, 0.86)}` },
  panier: { name: 'Grand Panier', color: '#2f8a4c', art: `<path d="M56 190q104-190 208 0" fill="none" stroke="#8a5a2b" stroke-width="16"/><g transform="translate(96 160) scale(.62)"><g class="blades slow">${[45, 135, 225, 315].map((r) => `<g transform="rotate(${r})">${BLADE}</g>`).join('')}</g><circle r="11" fill="#5a3a20"/></g>${loaf(164, 150, -66)}${loaf(190, 156, -52)}${cone(238, 146, 0.72)}<path d="M36 186h248l-26 104q-3 10-14 10H76q-11 0-14-10z" fill="#d49a4e"/><path d="M50 214h222M56 240h210M62 266h196" stroke="#a96f2c" stroke-width="9"/><path d="M84 190l14 108M124 190l8 108M160 190v108M196 190l-8 108M236 190l-14 108" stroke="#b97d36" stroke-width="7"/><rect x="26" y="176" width="268" height="26" rx="13" fill="#eab565"/>` },
};
const shopArt = (id) => `<svg viewBox="0 0 320 304" aria-hidden="true">${SHOP[id].art}</svg>`;

const FOX = `<svg viewBox="0 0 340 260" class="foxart" aria-hidden="true"><path class="tail" d="M70 214q-86-30-58-126 14 36 48 46 50 16 46 78z" fill="#e2611f"/><path d="M12 88q2 30 32 44-24 8-36-2-2-24 4-42z" fill="#fff3e2"/><path d="M62 236q-14-96 70-104h84q44 40 30 104z" fill="#e2611f"/><path d="M178 148h54q18 46 0 88h-46q-20-48-8-88z" fill="#fff3e2"/><path d="M146 24l44 34h56l44-34q12 66-14 104-24 38-58 44-34-6-58-44-26-38-14-104z" fill="#f0742c"/><path d="M157 44l22 20-20 18zM279 44l-22 20 20 18z" fill="#7a2c0b"/><path d="M150 112q44-2 68 34 24-36 68-34-10 46-68 60-58-14-68-60z" fill="#fff3e2"/><path d="M176 92q12-12 26 2M234 94q14-14 26-2" stroke="#3b1505" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M206 150h24l-12 14z" fill="#3b1505"/><path d="M202 166q16 14 32 0" stroke="#3b1505" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M96 236v-22M126 236v-22" stroke="#a83f0c" stroke-width="6" stroke-linecap="round"/></svg>`;
const SUN = '<svg viewBox="0 0 200 160" aria-hidden="true"><g stroke="#ffb400" stroke-width="12" stroke-linecap="round">' + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${100 + 54 * Math.cos(a)} ${80 + 54 * Math.sin(a)}L${100 + 70 * Math.cos(a)} ${80 + 70 * Math.sin(a)}"/>`; }).join('') + '</g><circle cx="100" cy="80" r="42" fill="#ffd23c"/><path d="M82 88q18 18 36 0" stroke="#a86400" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="86" cy="72" r="5" fill="#a86400"/><circle cx="114" cy="72" r="5" fill="#a86400"/></svg>';

const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function cardFace(c) {
  const shop = SHOP[c.kind];
  const all = c.kind === 'soleil' || c.kind === 'renard';
  const color = shop ? shop.color : c.kind === 'soleil' ? '#b77900' : c.kind === 'renard' ? '#b8430f' : '#66757a';
  const art = shop ? shopArt(c.kind) : c.kind === 'soleil' ? SUN : c.kind === 'renard' ? FOX : duck('gris', false);
  return `<div class="card" style="--c:${color}"><header>${shop ? shop.name : all ? 'Toute la mare' : 'Rien'}</header>${art}<div class="fx">${signed(c.value)}</div><b>${c.title}</b><p>${c.text}</p></div>`;
}
const DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = (n) => `<svg viewBox="0 0 100 100" class="die" role="img" aria-label="Dé : ${n}"><rect x="4" y="4" width="92" height="92" rx="20" fill="#fff" stroke="#10292c" stroke-width="5"/>${DOTS[n].map((i) => `<circle cx="${26 + 24 * (i % 3)}" cy="${26 + 24 * Math.floor(i / 3)}" r="9" fill="${n === 1 ? '#d83a2b' : '#10292c'}"/>`).join('')}</svg>`;
// Quels billets prendre : 120 -> « 100 + 20 »
function notes(n) {
  const out = [];
  for (const b of [500, 100, 50, 20, 10]) {
    const k = Math.floor(n / b);
    n -= k * b;
    if (k) out.push(k > 1 ? `${k} × ${b}` : `${b}`);
  }
  return out.join(' + ');
}
const ASSETS = ['moulin', 'boulangerie', 'glacier', 'panier'];
