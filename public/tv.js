'use strict';
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SEASON = {
  lobby: 'printemps', spring: 'printemps', becs: 'printemps', bills: 'automne', market: 'ete', bought: 'ete', weather: 'ete',
  reveal: 'automne', foxvote: 'automne', foxroll: 'automne', winter: 'hiver', closing: 'hiver', etape: 'hiver', end: 'hiver',
};
const YEAR = ['printemps', 'ete', 'automne', 'hiver'];
// La folie arrive à l'automne, après les nouvelles ; l'entrée en bourse au printemps, avant les achats.
const crazy = () => S.grand.kind === 'folie';
const seasonOf = (st) => (st.grand ? { folie: 'automne', bourse: 'printemps' }[st.grand.kind] : SEASON[st.phase]);
// Où chaque pion flotte : point de contact avec l'eau, et s'il regarde vers la gauche.
const SPOTS = {
  lobby: [[250, 655], [610, 800], [1070, 655, 1], [1400, 800, 1]],
  2: [[600, 742], [1180, 742, 1]],
  3: [[470, 742], [890, 742], [1310, 742, 1]],
  4: [[390, 742], [720, 742], [1050, 742, 1], [1380, 742, 1]],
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
$('saisons').innerHTML = YEAR.map((s) => img(`mare/${s}`, `s-${s}`)).join('');
$('commerces').innerHTML = ASSETS.map((a) =>
  `<div class="commerce" id="c-${a}"><span class="art ${a}">${img(`lieux/${a}`)}${img(`lieux/${a}-hiver`, 'neige')}${a === 'moulin' ? '<img src="art/lieux/ailes.webp" class="ailes" alt="">' : ''}</span>${a === 'boulangerie' ? '<span class="fumee"><i></i><i></i><i></i></span>' : ''}</div>`).join('');
// Un prix est toujours une ardoise ; un œuf est toujours un œuf ; un joueur est toujours un canard et sa pastille.
$('prix').innerHTML = ASSETS.map((a) =>
  `<div class="ardoise" id="p-${a}"><h3>${T.shop[a]}</h3><small>${T.sharePrice}</small><p><span class="valeur"></span>${COIN}</p><em class="trait-de">${a === 'panier' ? `<span class="trio">${['moulin', 'boulangerie', 'glacier'].map((k) => shopArt(k)).join('')}</span>${T.mixOf}` : T.risk[a]}</em><div class="ciel-ardoise"></div><div class="graphe"></div><span class="ponte">${thing('oeuf')}<b></b><small>${T.perYear}</small></span></div>`).join('');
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
    .concat(Object.keys(T.news).map((n) => `art/nouvelles/${n}.webp`), ['billets', 'oeuf', 'soleil', 'pluie', 'couronne', 'podium'].map((o) => `art/objets/${o}.webp`));
  for (const src of paths) { const i = new Image(); i.src = src; kept.push(i); }
}
addEventListener('load', preload);

// Chaque saison s'ouvre en grand, le même temps pour toutes : son nom, et ce qui va s'y passer.
let opened = null;
function openSeason() {
  if (S.lesson || !YEAR.includes(seasonOf(S)) || ['lobby', 'end'].includes(S.phase)) return false;
  const name = seasonOf(S);
  const key = `${S.year}/${name}`;
  if (opened === key) return false;
  opened = key;
  const el = $('passage');
  el.className = name;
  set(el, `${img(`mare/${name}`)}<div class="planche"><small>${T.newYear(S.year)}</small><b>${T.season[name]}</b><span>${T.seasonDo[name]}</span></div>`);
  replay(el, 'passe');
  return true;
}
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
    const here = S.onSale.includes(a);
    el.hidden = $(`c-${a}`).hidden = !here;
    set(el.querySelector('.ponte b'), e || '');
    el.querySelector('.ponte').hidden = !e;
    // Le Glacier n'a pas d'œuf : à la place, la météo de cet été, tant qu'elle est à venir.
    set(el.querySelector('.ciel-ardoise'), a === 'glacier' && S.phase === 'market' && !S.lesson ? sky(S.weather.suns) : '');
    // Les courbes ne se déroulent qu'au moment de choisir.
    const chart = S.phase === 'market' && S.year > 1 && !S.lesson;
    el.classList.toggle('deroule', chart);
    set(el.querySelector('.graphe'), chart ? curve(S.priceLog, a, 252, 104) : '');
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
    // Pendant une nouvelle, seul le commerce concerné reste en pleine lumière.
    const c = newsPages() && S.cards.filter((x) => x.shown)[pageNow()];
    if (page !== null) el.querySelector('.var')?.remove();
    // Juste après les achats, on regarde qui possède quoi : les prix s'effacent, les commerces choisis restent éclairés.
    const owners = S.phase === 'bought';
    const craze = S.grand && S.grand.kind === 'folie' && S.grand.shop;
    const lit = craze ? a === craze : owners ? S.players.some((p) => p.shares[a]) : !c || a === 'panier' || c.kind === a || ['soleil', 'rien'].includes(c.kind);
    el.classList.toggle('range', owners);
    el.classList.toggle('ombre', !lit);
    $(`c-${a}`).classList.toggle('ombre', !lit);
  }
}

// Ce que le Glacier réinvestit se voit : après une bonne année, son œuf devient un chariot de plus, qui reste.
function drawCarts() {
  const n = Math.min(S.carts, 9); // dans les longues parties, la file s'arrête à neuf
  const grew = S.phase === 'winter' && S.stand.growth > 0;
  const born = grew && !calm.matches;
  $('chariots').classList.toggle('ouvre', born);
  set($('chariots'), Array.from({ length: n }, (_, i) => `<span class="${born && i === n - 1 ? 'neuf' : ''}">${born && i === n - 1 ? thing('oeuf') : ''}${shopArt('glacier')}</span>`).join('') + (S.phase === 'winter' ? `<b>${grew ? T.newCart : T.noCart}</b>` : ''));
}

// --- Les expressions : uniquement d'après ce que tout le monde peut voir.
const shownCount = (st) => st.cards.filter((c) => c.shown).length;
const lastCard = () => S.cards[shownCount(S) - 1];
// Revenir en arrière dans les nouvelles de l'automne.
let page = null;
const newsPages = () => (S.phase === 'reveal' && !S.lesson ? shownCount(S) : 0);
const pageNow = () => (page === null ? newsPages() - 1 : page);
function turnPage(d) {
  const n = pageNow() + d;
  if (n < 0 || n >= newsPages()) return;
  page = n === newsPages() - 1 ? null : n;
  drawPrices();
  drawNews();
}
let panicUntil = 0;
function mood(p) {
  if (S.phase === 'lobby') return p.name ? 'content' : 'malin';
  if (S.phase === 'spring') return 'content';
  if (S.phase === 'foxroll') {
    if (S.foxRoll === null) return p.vote === 'flee' ? 'panique' : 'malin';
    return p.vote === 'flee' ? 'malin' : S.foxGone ? 'content' : 'inquiet';
  }
  if (S.phase === 'grand') return 'inquiet';
  if (S.phase === 'grandfin') return S.grand.ok !== false ? 'content' : 'inquiet';
  if (S.phase === 'foxvote') return Date.now() < panicUntil ? 'panique' : 'inquiet';
  if (S.phase === 'weather') return !p.shares.glacier ? 'malin' : S.weather.value > 0 ? 'content' : 'inquiet';
  if (['winter', 'closing'].includes(S.phase)) return p.net ? 'content' : 'malin';
  return 'malin';
}

const eggMoney = (p) => (count(p.picked) - p.picked.gold) * S.rules.egg + p.golds.slice(0, p.picked.gold).reduce((a, b) => a + b, 0);
const count = (o) => Object.values(o).reduce((a, b) => a + b, 0);
// Le pouvoir du métier, écrit dans la bulle au moment où il rapporte.
const skill = (p, i) => { const does = power(p, i); return does ? `<span class="atout">${tradeArt(p.school)}<span><b>${T.trade[p.school][0]}</b><em>${does}</em></span></span>` : ''; };
// Au-dessus de chaque canard : une seule information, celle du moment.
function above(p, i) {
  if (S.lesson) return '';
  const say = (t, cls = '') => `<div class="bulle ${cls}">${t}</div>`;
  const ok = '<span class="ok">✓</span>';
  switch (S.phase) {
    case 'spring': return say(`<small>${S.year === 1 ? T.stake : T.salary}</small><strong class="up">${change(p.net)}</strong>${skill(p, i)}`, 'pile');
    // Le Glacier a bougé : ce que cela change pour chacun.
    case 'weather': { const n = p.shares.glacier * (S.weather.to.glacier - S.weather.from.glacier); return n ? say(`<small>${T.standShares(p.shares.glacier)}</small><strong class="${n > 0 ? 'up' : 'down'}">${change(n)}</strong>`, 'pile') : ''; }
    case 'winter': { const n = count(p.picked); const all = p.net / S.rules.egg + p.golds.length; const won = eggMoney(p); return say(`${all || !p.growth ? `<span>${thing('oeuf')}${all ? `<i>${n}/${all}</i>` : ''}<strong class="${n ? 'up' : ''}">${n ? change(won) : '0'}</strong></span>` : ''}${p.growth ? `<span>${shopArt('glacier')}<i>×${p.shares.glacier}</i><strong class="up">${change(p.growth)}</strong></span>` : ''}${p.town && p.town.interest ? `<span>${TOWN}<strong class="up">${change(p.town.interest)}</strong></span>` : ''}${skill(p, i)}`, 'recolte'); }
    case 'bought': {
      const l = S.log.find((x) => x.who === i) || { buys: {}, sells: {} };
      const own = ASSETS.filter((a) => p.shares[a] || l.sells[a]).map((a) => {
        const d = (l.buys[a] || 0) - (l.sells[a] || 0);
        return `<span class="part">${shopArt(a)}<span><i>${T.shop[a]}</i><b>${T.shares(p.shares[a])}</b>${d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? T.bought(d, p.shares[a]) : T.sold(-d)}</em>` : ''}</span></span>`;
      });
      if (l.school) own.push(`<span class="part">${tradeArt(l.school)}<span><i>${T.trade[l.school][0]}</i><em class="up">${T.schoolS(S.rules.raise)}</em></span></span>`);
      if (l.brevet) { const k = S.brevets[l.brevet].lastIndexOf(i); own.push(`<span class="part">${INVENTIONS[l.brevet][k]}<span><i>${T.brevet[l.brevet][k]}</i><em class="up">${T.brevetOn}</em></span></span>`); }
      if (p.school === 'negociant' && !l.school && count(l.buys)) own.push(`<span class="part">${tradeArt('negociant')}<span><i>${T.trade.negociant[0]}</i><em class="up">${T.powerDeal(change(-S.rules.deal))}</em></span></span>`);
      if (l.lend) own.push(`<span class="part">${TOWN}<span><i>${T.shop.pret}</i><em class="up">${T.lends(amount(p.bonds.reduce((t, b) => t + b.amount, 0)))}</em></span></span>`);
      if (l.loan) own.push(`<span class="part">${BILL}<span><i>${T.loanT}</i><em class="up">${change(S.rules.loan)}</em></span></span>`);
      return say(own.join('') || T.noShare, 'avoirs');
    }
    case 'foxvote': return p.voted ? say(ok) : say('<i></i><i></i><i></i>', 'pense');
    case 'foxroll': return p.vote === 'flee' ? say(T.flees, 'down') : say(T.stays, 'up');
    default: return '';
  }
}
function drawPond() {
  const lobby = S.phase === 'lobby';
  const list = lobby
    ? S.colors.map((c) => { const i = S.players.findIndex((p) => p.color === c); return { p: i < 0 ? { color: c } : S.players[i], i, key: c }; })
    : S.players.map((p, i) => ({ p, i, key: p.color }));
  const spots = SPOTS[lobby ? 'lobby' : S.players.length];
  const pond = $('mare');
  pond.querySelectorAll('.canard').forEach((el) => { if (!list.some((x) => x.key === el.dataset.key)) el.remove(); });
  list.forEach(({ p, i, key }, n) => {
    let el = pond.querySelector(`[data-key="${key}"]`);
    const m = mood(p);
    if (!el) {
      pond.insertAdjacentHTML('beforeend', `<div class="canard ${key}" data-key="${key}" style="--p:var(--${key})"><span class="onde"></span><span class="onde"></span><div class="corps">${thing(`socle-${key}`, 'socle')}<div class="figure">${pawn(key, m)}</div></div><div class="pastilles"></div><div class="nom"></div><div class="dit"></div></div>`);
      el = pond.lastElementChild;
      el.dataset.mood = m;
    }
    const [x, y, left] = spots[n];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.zIndex = Math.round(y / 10);
    el.classList.toggle('gauche', Boolean(left));
    el.classList.toggle('libre', lobby && !p.name);
    el.classList.toggle('absent', !lobby && !p.online);
    el.classList.toggle('vole', S.phase === 'foxroll' && p.vote === 'flee');
    if (el.dataset.mood !== m) {
      el.dataset.mood = m;
      el.querySelector('.figure img').src = pawnSrc(key, m);
      replay(el.querySelector('.figure'), 'change');
    }
    set(el.querySelector('.nom'), `${lobby ? '' : tradeTag(p, i, false)}<b>${esc(p.name || T.pawn[key])}</b>${lobby ? `<small>${p.name ? T.pawn[key] : T.free}</small>` : S.phase === 'market' && !S.lesson ? `<span class="bourse">${amount(p.purse)}<small>${T.cashS}</small></span>` : ''}`);
    // Sa dette, en pastille à côté de lui.
    set(el.querySelector('.pastilles'), lobby ? '' : `${p.loan ? `<span class="doit">${BILL}<b>−${p.loan.owed}</b><small>${T.yearShort(p.loan.due)}</small></span>` : ''}`);
    set(el.querySelector('.dit'), lobby ? '' : above(p, i));
  });
}

// La récolte : chaque œuf ramassé sur un téléphone vole du commerce jusqu'au canard.
function landEggs() {
  if (S.phase !== 'winter' || !prev || prev.phase !== 'winter') return;
  let k = 0;
  S.players.forEach((p, i) => [...ASSETS, 'gold'].forEach((a) => {
    const duck = $('mare').querySelector(`[data-key="${p.color}"]`);
    const was = prev.players.find((o) => o.color === p.color).picked[a];
    for (let n = Math.min(5, p.picked[a] - was); n > 0; n--, k++) {
      if (k < 4) Son.joue('oeuf', { dans: k * 0.09, cote: cote(p.color), vitesse: 1 + (count(p.picked) % 6) * 0.08 });
      if (calm.matches) continue;
      const from = $(`p-${a === 'gold' ? ASSETS.find((x) => S.patrons[x] === i) || ASSETS.find((x) => S.brevets[x]?.includes(i)) : a}`);
      const x = from.offsetLeft - 40;
      const y = from.offsetTop + 20;
      const dx = parseFloat(duck.style.left) - 34 - x;
      const dy = parseFloat(duck.style.top) - 250 - y;
      $('mare').insertAdjacentHTML('beforeend', `<span class="vole-oeuf" style="left:${x}px;top:${y}px">${thing('oeuf', a === 'gold' ? 'dor' : '')}</span>`);
      const el = $('mare').lastElementChild;
      el.animate([{ transform: 'none' }, { transform: `translate(${dx / 2}px,${dy / 2 - 130}px) rotate(200deg) scale(1.25)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.8)` }], { duration: 750, delay: n * 60, easing: 'ease-in-out', fill: 'both' }).onfinish = () => el.remove();
    }
  }));
}
// Un joueur se fait attendre : la récolte se termine toute seule, et ses œufs sont comptés.
let hurry = null;
let secondsLeft = 0;
function hurryUp() {
  const wait = S.phase === 'winter' && S.players.some((p) => p.ready);
  if (!wait) { clearInterval(hurry); hurry = null; return; }
  if (hurry) return;
  secondsLeft = 20;
  hurry = setInterval(() => {
    secondsLeft--;
    if (secondsLeft > 0) { drawBand(); return; }
    clearInterval(hurry);
    act({ type: 'harvested' });
  }, 1000);
}

// Les brevets déposés restent accrochés au commerce, à la couleur de leur inventeur.
function drawPatents() {
  for (const a in S.brevets) {
    const shop = $(`c-${a}`);
    let el = shop.querySelector('.depots');
    if (!el) { shop.insertAdjacentHTML('beforeend', '<span class="depots"></span>'); el = shop.lastElementChild; }
    set(el, S.phase === 'end' ? '' : S.brevets[a].map((i, k) => `<span style="--p:var(--${S.players[i].color})" title="${T.brevet[a][k]}">${INVENTIONS[a][k]}</span>`).join(''));
  }
}
// Le patron s'installe devant son commerce, couronne sur la tête.
function drawPatrons() {
  for (const a of ASSETS) {
    const i = S.phase === 'end' ? null : S.patrons[a];
    let el = $(`c-${a}`).querySelector('.chef');
    if (!el) { $(`c-${a}`).insertAdjacentHTML('beforeend', '<span class="chef"></span>'); el = $(`c-${a}`).lastElementChild; }
    const was = el.dataset.html;
    set(el, i === null || i === undefined ? '' : `${thing('couronne')}${pawn(S.players[i].color, 'content')}`);
    if (prev && el.dataset.html && was !== el.dataset.html) replay(el, 'sacre');
  }
}
// Les coups de bec du printemps, l'un après l'autre.
function drawBecs() {
  const el = $('becs');
  el.hidden = !['becs', 'bills'].includes(S.phase);
  stage.classList.toggle('duel', !el.hidden);
  if (el.hidden) { delete el.dataset.html; return; }
  if (S.phase === 'bills') {
    const color = (b) => (b.who === 'mamie' ? 'mamie' : S.players[b.who].color);
    const end = (b) => (b.paid === null ? T.billWait : b.paid < b.amount ? T.billShort(amount(b.paid)) : b.forced ? T.billSold(soldText(b.sells)) : T.billPaid);
    set(el, `<h1>${T.billsT}</h1>${S.bills.map((b) => `<div class="coup note">${pawn(color(b), b.paid === null ? 'panique' : b.forced && b.who !== 'mamie' ? 'inquiet' : 'content')}<span class="quoi">${BILL}</span><b>${who(b.who)} : ${T.bill[b.kind]}<small class="${b.forced || b.paid === null ? 'down' : ''}">${end(b)}</small></b><strong class="down">${change(-b.amount)}</strong></div>`).join('')}`);
    return;
  }
  set(el, `<h1>${T.becsT}</h1>${S.becs.map((e, k) => `<div class="coup ${e.ok ? '' : 'rate'}" style="animation-delay:${0.3 + k * 1.3}s">${pawn(S.players[e.by].color, e.ok ? 'content' : 'inquiet')}<span class="quoi">${e.shell ? UMBRELLA : e.shop && e.card !== 'vol' ? shopArt(e.shop) : becArt(e.card)}</span><b>${becLine(e, who)}</b>${e.to === null ? '' : pawn(S.players[e.to].color, e.shell || !e.ok ? 'malin' : 'panique')}</div>`).join('')}`);
}

// La folie et l'entrée en bourse : l'événement en grand, puis qui a fait quoi.
function drawGrand() {
  const el = $('grand');
  const g = S.grand;
  el.hidden = !g || Boolean(S.lesson);
  if (el.hidden) { delete el.dataset.html; return; }
  stage.classList.add('duel');
  el.className = `planche ${g.kind}`;
  const done = S.phase === 'grandfin';
  if (g.kind === 'folie') {
    const from = done && g.roll !== null ? g.crest : g.from[g.shop];
    const now = S.prices[g.shop];
    const says = { yes: T.sells, no: T.keeps, none: T.noPart };
    set(el, `<div class="vue">${bubble(shopArt(g.shop), done && g.roll !== null && !g.ok ? 'pop' : '')}</div><div class="recit"><h1>${done && g.roll !== null ? (g.ok ? T.crazeUp : T.crazePop) : T.grandT.folie(T.shop[g.shop])}</h1><div class="effet"><s>${money(from)}</s><i class="vers"></i><b>${amount(now)}</b>${delta(now - from)}</div>${done ? `<div class="camps">${S.players.map((p) => `<span class="${p.vote}">${pawn(p.color, p.vote === 'none' ? 'malin' : (p.vote === 'yes') === (g.ok === false) ? 'content' : 'malin')}<b>${says[p.vote]}</b></span>`).join('')}</div>` : `<p>${T.crazeP(amount(now))}</p>`}</div>`);
    return;
  }
  const up = ipoNow(g) - g.path[0];
  if (!done) {
    set(el, `<div class="vue firme">${FIRMS[g.firm]}<b>${T.firm[g.firm]}</b></div><div class="recit"><h1>${T.grandT.bourse()}</h1><p>${T.ipoP(T.firm[g.firm], amount(g.path[0]))}</p>${ipoDays(g)}</div>`);
    return;
  }
  const over = ipoOver(g);
  const says = over ? ipoTitle(g) : T.firm[g.firm];
  const duck = (p, i) => {
    const n = g.bets[i];
    const won = n * up;
    const how = !n ? 'malin' : !ipoNow(g) ? 'panique' : up > 0 ? 'content' : up < 0 ? 'inquiet' : 'malin';
    return `<span class="${n ? '' : 'none'}">${pawn(p.color, how)}<b>${T.ipoBet(n)}</b>${n && g.path.length > 1 ? `<strong class="${won > 0 ? 'up' : won < 0 ? 'down' : ''}">${won ? change(won) : '0'}</strong>` : ''}</span>`;
  };
  set(el, `<div class="vue">${ipoChart(g)}</div><div class="recit"><h1 class="${over ? (up > 0 ? 'up' : 'down') : ''}">${over ? '' : FIRMS[g.firm]}${says}</h1>${ipoDays(g)}<div class="camps">${S.players.map(duck).join('')}</div></div>`);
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
    foxTimer = setTimeout(() => { $('ombre').classList.remove('la'); if (S.phase === 'foxvote') { drawPond(); drawLesson(); } }, 2700);
  }
  if (S.phase !== 'foxvote') $('ombre').classList.remove('la');
  const startled = S.phase === 'foxroll' && S.foxGone;
  const src = pawnSrc('renard', startled ? 'panique' : S.phase === 'foxroll' && S.foxRoll ? 'content' : 'malin');
  const pic = el.querySelector('img');
  if (pic.getAttribute('src') !== src) {
    pic.src = src;
    if (startled) { el.classList.remove('entre'); replay(el, 'peur'); }
  }
}

// --- Haut de l'écran : où l'on en est, et rien d'autre.
const EXPAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
function drawTop() {
  const wide = document.fullscreenElement || document.webkitFullscreenElement;
  set($('ecran'), wide || !canFill() ? '' : `<button class="btn doux" data-m="screen" aria-label="${T.full}">${EXPAND}${S.phase === 'lobby' ? `${T.full}<small>${T.fullKey}</small>` : ''}</button>`);
  if (S.phase === 'lobby') return;
  // La nouvelle annoncée attend sur l'étape de l'automne : on voit quand elle tombera.
  const now = YEAR.indexOf(seasonOf(S));
  const ahead = S.phase === 'market' && !S.lesson && S.cards.find((c) => c.open);
  set($('annee'), `<strong>${T.year(S.year, S.years).replace(' ', NB)}</strong><ol>${T.steps.map((t, i) => `<li class="${YEAR[i]} ${i === now ? 'ici' : i < now ? 'passee' : ''}"><b>${T.season[YEAR[i]]}</b><small>${t}</small>${i === 2 && ahead ? img(`nouvelles/${newsId(ahead)}`) : i === 2 && S.phase === 'market' && !S.lesson && S.holders.length ? '<em>?</em>' : ''}</li>`).join('')}</ol>`);
  set($('enseigne'), `<img src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}">`);
  drawBoard();
  set($('outils'), `<button class="btn doux" id="menuBtn">${T.menu}</button>`);
}
// Le classement, toujours là : rang, canard, total, et ce qu'il a gagné depuis le début de l'année.
// Pourquoi une fortune vient de bouger : une seule cause à la fois, montrée avant tout changement de place.
function cause() {
  if (prev && !prev.fox && S.fox) return T.fox;
  if (S.lesson || !prev || prev.phase === 'lobby') return '';
  if (S.phase === 'spring') return S.year > 1 ? T.salary : '';
  if (S.phase === 'winter') return T.season.hiver;
  if (S.phase === 'foxroll') return S.foxRoll === null ? T.accFees : T.fox;
  if (S.grand) return S.grand.kind === 'folie' ? T.shop[S.grand.shop] : T.ipoShort;
  if (S.phase === 'becs' || (S.phase === 'market' && prev.phase === 'becs')) return T.becsT;
  if (S.phase === 'bills') return T.billsT;
  if (S.phase === 'bought') return T.accFees; // précisé joueur par joueur
  if (S.phase === 'weather') return T.weather;
  if (S.phase !== 'reveal') return '';
  const c = lastCard();
  if (!c) return ''; // la TV a sauté une étape : aucune nouvelle n'est encore montrée
  return T.shop[c.kind] || T.news[newsId(c)][0];
}
// Après les achats, chacun a sa propre raison d'avoir gagné ou perdu un peu.
function causeOf(b, d, why) {
  if (S.phase !== 'bought') return why;
  const l = S.log.find((x) => x.who === b.who) || {};
  return l.brevet ? T.brevetShort : l.school ? T.school : l.loan ? T.loanT : d > 0 ? T.trade.negociant[0] : T.accFees;
}
let atWinter = null; // les fortunes en entrant dans l'hiver : la récolte s'y ajoute sous les yeux de tous
// De l'automne au bilan, les totaux sont cachés : on voit ce qui tombe, pas encore qui passe devant.
const veiled = () => ['reveal', 'foxvote', 'foxroll', 'bills', 'winter', 'closing'].includes(S.phase) || Boolean(S.grand && S.grand.kind === 'folie');
let order = []; // l'ordre d'avant l'automne, qui ne trahit rien
let settle = null; // le moment où les places changent, une fois la cause lue
function drawBoard() {
  const el = $('rangs');
  el.hidden = S.phase === 'end';
  if (S.phase !== 'winter') atWinter = null;
  else if (!atWinter && prev) atWinter = prev.phase === 'winter' ? S.board : prev.board;
  if (S.phase === 'winter' && prev && prev.phase === 'winter') { harvestRows(); return; }
  const old = new Map(prev ? prev.board.map((b) => [b.color, b.total]) : []);
  const moved = S.board.filter((b) => old.has(b.color) && old.get(b.color) !== b.total);
  const why = moved.length ? cause() : '';
  if (why) {
    clearTimeout(settle);
    for (const b of S.board) {
      const d = b.total - (old.get(b.color) ?? b.total);
      const row = el.querySelector(`[data-c="${b.color}"]`);
      if (row) set(row.querySelector('span'), !d ? '' : `<em class="${d > 0 ? 'up' : 'down'}"><small>${causeOf(b, d, why)}</small>${change(d)}</em>`);
    }
    settle = setTimeout(() => { settle = null; rankRows(true); }, calm.matches ? 0 : 1500);
  } else if (settle === null) rankRows();
}
function harvestRows() {
  clearTimeout(settle);
  settle = null;
  for (const b of S.board) {
    const d = b.total - (atWinter.find((o) => o.color === b.color) || b).total;
    const row = $('rangs').querySelector(`[data-c="${b.color}"]`);
    if (row && d) set(row.querySelector('span'), `<em class="up"><small>${T.season.hiver}</small>${change(d)}</em>`);
  }
  rankRows(true);
}
// L'explication reste à côté du score tant que rien d'autre ne se passe.
let rowFor = '';
const boardKey = () => `${S.year}/${S.phase}/${S.foxRoll}/${S.grand && (S.grand.path || [S.grand.roll]).join()}/${shownCount(S)}`;
function rankRows(keep) {
  const el = $('rangs');
  if (!el.querySelector('h3')) el.insertAdjacentHTML('afterbegin', `<h3>${T.fortune}<small>${T.fortuneIs}</small></h3>`);
  for (const old of el.querySelectorAll('.place')) if (!S.board.some((b) => b.color === old.dataset.c)) old.remove();
  const veil = veiled();
  set(el.querySelector('h3 small'), veil ? T.veiled : T.fortuneIs);
  el.classList.toggle('voile', veil);
  if (!veil) order = S.board.map((b) => b.color);
  else if (!order.length) order = S.players.map((p) => p.color).concat('mamie'); // page rouverte en plein automne
  el.style.height = `${S.board.length * 56 + 60}px`;
  (veil ? [...S.board].sort((a, b) => order.indexOf(a.color) - order.indexOf(b.color)) : S.board).forEach((b, i) => {
    let row = el.querySelector(`[data-c="${b.color}"]`);
    if (!row) {
      el.insertAdjacentHTML('beforeend', `<div class="place" data-c="${b.color}" style="--p:var(--${b.color})"></div>`);
      row = el.lastElementChild;
    }
    const place = 1 + S.board.filter((o) => o.total > b.total).length;
    row.style.transform = `translateY(${i * 56 + 42}px)`;
    row.classList.toggle('tete', !veil && place === 1);
    const note = keep || rowFor === boardKey() ? row.querySelector('span')?.innerHTML || '' : '';
    delete row.dataset.html;
    set(row, `<i>${veil ? '' : place}</i>${pawn(b.color)}<b>${veil ? '?' : amount(b.total)}</b><span>${note}</span>`);
  });
  rowFor = boardKey();
}
const canFill = () => Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function fullScreen() {
  const d = document;
  if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  else {
    const go = d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen;
    try { go?.call(d.documentElement)?.catch?.(() => {}); } catch { /* refusé par le navigateur */ }
  }
}
for (const type of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(type, () => { fit(); if (S) drawTop(); });

// --- Mamie explique. `cue` dit quelle phrase du guide correspond au moment présent.
const who = (i) => (i === 'mamie' ? T.pawn.mamie : esc(S.players[i].name));
const grannyLog = () => S.log.find((l) => l.who === 'mamie');
function cue() {
  if (S.lesson) return { id: `lecon-${S.lesson}`, t: T.understoodT, p: T.understoodP, skip: S.opening };
  const say = (id, plus = '') => ({ id, t: GUIDE.steps[id][0], p: `${GUIDE.steps[id][1]}${plus && ` ${plus}`}` });
  switch (S.phase) {
    case 'spring': return say(S.year === 1 ? 'paie-depart' : S.year === S.years ? 'paie-derniere' : S.players.some((p) => p.school) ? 'paie-metier' : 'paie');
    case 'market': return say(S.seen.includes('secret') ? 'achats' : 'achats-debut');
    case 'bought': { const g = grannyLog(); return say('achats-faits', g && g.buys.panier ? T.mamieBuys(g.buys.panier) : ''); }
    case 'becs': return say('becs');
    case 'bills': return say('factures');
    case 'weather': return say(S.weather.value > 0 ? 'ete-chaud' : 'ete-pluie');
    case 'closing': return say(finale && finale.act === 2 ? 'classement' : 'compte');
    case 'etape': return say(S.stop.kind);
    case 'reveal': {
      if (!S.nextCard) return { id: null, t: T.readT, p: T.readP };
      const o = S.nextCard.owner;
      const next = o !== null ? T.showT(who(o)) : S.seen.includes('secret') ? T.mysteryT : T.nextNewsT;
      return { id: null, t: next, p: T.showP };
    }
    case 'grand': return say(`${S.grand.kind}-choix`);
    case 'grandfin': {
      const { kind, ok, roll: n } = S.grand;
      if (kind === 'bourse') return say(!ipoOver(S.grand) ? 'bourse-jours' : ok ? 'bourse-envol' : ipoNow(S.grand) ? 'bourse-baisse' : 'bourse-faillite');
      return n === null ? say('folie-de') : { ...say(ok ? 'folie-monte' : 'folie-eclate'), die: n };
    }
    case 'foxvote': return say('vote');
    case 'foxroll': return S.foxRoll === null ? say('de') : { ...say(S.foxGone ? 'renard-part' : 'renard-reste'), die: S.foxRoll };
    case 'winter': {
      const tip = GUIDE.steps[`oeufs-${S.year}`];
      const c = tip ? say(`oeufs-${S.year}`, T.pickThem) : say('oeufs');
      return hurry ? { ...c, p: T.harvestEnds(secondsLeft) } : c;
    }
    default: return null;
  }
}
// La voix : chaque identifiant est un fichier de public/son/voix/<langue>/. Une phrase pas encore enregistrée est muette.
let said = null;
let foxYear = 0; // l'année où la leçon a déjà annoncé le renard
function speak(wait) {
  if (hasFilm() && !film) return Son.tais(); // le renard entre en scène, sa vidéo suit
  let ids = [];
  const c = S.phase === 'reveal' && lastCard();
  if (toldByFilm()) ids = []; // Mamie parle déjà dans la vidéo
  else if (S.lesson) ids = [...GUIDE.lessons[S.lesson][1].map((_, i) => `lecon-${S.lesson}-${i + 1}`), ...(GUIDE.real[S.lesson] ? [`lecon-${S.lesson}-vrai`] : [])];
  else if (S.phase === 'end') ids = [winner().grand ? 'fin-couac' : 'fin-mamie'];
  else {
    if (S.phase === 'foxvote' && foxYear !== S.year) ids.push('nouvelle-renard');
    if (c) ids.push(`nouvelle-${newsId(c)}`);
    const q = S.phase === 'lobby' ? null : cue();
    if (q && q.id) ids.push(q.id);
    if (S.phase === 'winter') ids.push(S.stand.growth ? 'glacier-grandit' : 'glacier-attend');
  }
  if (S.lesson === 'renard') foxYear = S.year;
  const key = `${S.year}/${S.phase}/${S.lesson}/${ids}/${c ? shownCount(S) : ''}`;
  if (key === said) return;
  const fresh = said === null;
  said = key;
  if (!fresh || S.phase !== 'lobby') Son.dit(ids.map((id) => `voix/${LANG}/${id}`), { dans: Math.max(wait, c ? 1.6 : 0.5) });
}
// Qui a fini, qui on attend : une pastille par joueur.
const waitsFor = (p) => (S.canReady ? !p.ready : S.phase === 'market' ? !p.ordered : ['foxvote', 'grand'].includes(S.phase) ? !p.voted : false);
function drawBand() {
  const c = cue();
  $('bandeau').hidden = !c;
  if (!c) return;
  const listed = S.canReady || ['market', 'foxvote', 'grand'].includes(S.phase);
  const crowd = listed ? `<div class="attente">${S.players.map((p) => `<span class="${waitsFor(p) ? '' : 'fait'}" style="--p:var(--${p.color})">${pawn(p.color)}</span>`).join('')}</div>` : '';
  set($('bandeau'), `<div class="mamie">${pawn('mamie', S.phase === 'foxvote' ? 'malin' : 'content')}</div><div class="parole planche">${c.die ? die(c.die) : ''}<div class="txt"><h2>${c.t}</h2><p>${c.p}</p></div>${crowd}${c.skip ? `<button class="btn doux tout" data-m="skip">${T.skipAll}</button>` : ''}<button class="btn doux" id="force">${T.force}<small>${T.space}</small></button></div>`);
}
// --- Les vidéos : une par notion, jouée en grand quand la leçon s'ouvre. Ensuite, la leçon écrite reste affichée.
const FILMS = ['bienvenue', 'secret', 'glacier', 'panier', 'mamie', 'renard', 'patron', 'becs', 'metiers', 'durs', 'emprunt'];
let film = null; // { lesson, on, failed }
const hasFilm = () => Boolean(S.lesson) && LANG === 'fr' && FILMS.includes(S.lesson);
const filmOn = () => Boolean(film && film.on);
const toldByFilm = () => Boolean(film && film.lesson === S.lesson && !film.failed);
function playFilm() {
  const f = { lesson: S.lesson, on: true, failed: false };
  film = f;
  const v = $('film').querySelector('video');
  const lost = (e) => { if (film !== f || !f.on || (e && e.name === 'AbortError')) return; f.failed = true; closeFilm(); };
  v.onended = () => { if (film === f) closeFilm(); };
  v.onerror = () => lost();
  document.activeElement?.blur(); // la barre d'espace doit passer la vidéo, pas la relancer
  Son.tais();
  Son.musique(null);
  set($('film').querySelector('button'), `${T.filmStop}<small>${T.space}</small>`);
  v.volume = [0, 0.4, 1][Son.reglages.voix];
  v.muted = !Son.reglages.voix;
  v.src = `video/${LANG}/${S.lesson}.mp4`;
  $('film').hidden = false;
  // Sans geste préalable, le navigateur refuse le son : la leçon écrite prend le relais.
  const p = v.play();
  if (p) p.catch(lost);
}
function closeFilm() {
  if (!filmOn()) return;
  film.on = false;
  const v = $('film').querySelector('video');
  v.pause();
  v.removeAttribute('src');
  v.load();
  $('film').hidden = true;
  if (S) { music(); drawLesson(); speak(0); }
}
function drawFilm(lessonOpen) {
  if (film && film.lesson !== S.lesson) { closeFilm(); film = null; }
  if (!lessonOpen || film || !hasFilm()) return;
  if (calm.matches) film = { lesson: S.lesson, on: false, failed: true }; // animations réduites : à la demande
  else playFilm();
}
function drawLesson() {
  const el = $('lecon');
  // Le renard fait d'abord son entrée ; l'explication vient après.
  const on = S.lesson && !(S.lesson === 'renard' && Date.now() < panicUntil);
  el.hidden = !on;
  stage.classList.toggle('explique', Boolean(on));
  drawFilm(on);
  if (!on) { delete el.dataset.html; return; }
  const [title, lines] = GUIDE.lessons[S.lesson];
  set(el, `${S.opening ? `<span class="page">${T.opening(S.opening, S.openings)}</span>` : ''}${hasFilm() ? `<button class="btn doux revoir" data-m="film"><i>▶</i>${toldByFilm() ? T.filmAgain : T.filmSee}</button>` : ''}<h1>${title}</h1><div class="schema ${S.lesson}">${sketch(S.lesson, S.rules)}</div><ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>${GUIDE.real[S.lesson] ? `<p class="vrai">${GUIDE.real[S.lesson]}</p>` : ''}`);
}

// --- Les nouvelles : une seule à la fois, en grand.
function drawNews() {
  const el = $('nouvelles');
  const soon = S.phase === 'market' && !S.lesson && S.cards.find((c) => c.open);
  const shown = S.cards.filter((x) => x.shown);
  const c = soon || (newsPages() && shown[pageNow()]);
  // Le renard se passe de carte : il entre en scène lui-même.
  const hush = S.phase === 'market' && !S.lesson && S.holders.length > 0;
  el.hidden = !c && !hush;
  stage.classList.toggle('nouvelle', Boolean(c) && !soon);
  const turn = (d, label) => `<button class="btn doux" data-m="page" data-d="${d}" aria-label="${label}" ${pageNow() + d < 0 || pageNow() + d >= newsPages() ? 'disabled' : ''}>${d < 0 ? '◀' : '▶'}</button>`;
  const pager = newsPages() > 1 ? `<nav>${turn(-1, T.before)}${turn(1, T.after)}</nav>` : '';
  if (hush) {
    el.className = 'planche annonce';
    set(el, `<h1>${T.holdersT}</h1><div class="gardiens">${S.holders.map((i) => `<div>${pawn(S.players[i].color)}${LETTER}<b>${who(i)}</b></div>`).join('')}</div><span class="qui">${T.holders}</span>`);
    return;
  }
  if (!c) { delete el.dataset.html; return; }
  el.className = `papier ${soon ? 'annonce' : ''}`;
  const id = newsId(c);
  const n = pageNow() + 1;
  const { from, to } = c;
  const single = Boolean(T.shop[c.kind]);
  let effect = `<div class="effet">${T.noEffect}</div>`;
  if (soon) effect = `<div class="effet">${shopArt(c.kind)}${delta(c.value)}</div>`;
  else if (single) effect = `<div class="effet">${shopArt(c.kind)}<s>${from[c.kind]}</s>${delta(to[c.kind] - from[c.kind])}</div>`;
  else if (c.value) effect = `<div class="effet trois">${['moulin', 'boulangerie', 'glacier'].map(shopArt).join('')}${delta(c.value)}</div>`;
  const label = soon ? `<b>${T.publicT}</b><br>${T.announced}` : `${c.owner !== null ? T.newsOf(who(c.owner)) : c.open ? T.asSaid : T.surprise} <small>${n}/${S.cards.length}</small>`;
  const now = S.phase === 'reveal' && page === null ? `<em class="tampon">${T.now}</em>` : '';
  set(el, `<header>${T.gazette}</header><div class="scene ${c.value > 0 ? '' : c.value < 0 ? 'mauvaise' : 'neutre'}">${img(`nouvelles/${id}`)}${now}</div><div class="recit"><span class="qui">${label}${soon ? '' : pager}</span><h1>${T.news[id][0]}</h1><p>${T.news[id][1]}</p>${effect}</div>${soon || !single ? '' : `<div class="tableau">${curve(S.priceLog.slice(0, c.at), c.kind, 330, 330, { last: true })}</div>`}`);
}

// --- La fin de l'année, en deux temps : la récolte de chacun, ligne par ligne, puis le classement, du dernier au premier.
let finale = null; // { year, act, timer }
const LINE = 850; // une ligne de la récolte
const PLACE = 1000; // une place du classement
const lastYear = () => S.year === S.years; // la dernière année, le classement est gardé pour la fin
function drawClosing() {
  const on = S.phase === 'closing';
  stage.classList.toggle('bouclee', on);
  if (!on) {
    if (finale) clearTimeout(finale.timer);
    finale = null;
    $('compte').hidden = $('classement').hidden = true;
    return;
  }
  if (finale && finale.year === S.year) return;
  finale = { year: S.year, act: 1, timer: 0, over: false };
  $('compte').classList.remove('fini');
  $('classement').classList.remove('fini');
  layHarvest();
  layRanks();
  showAct(1);
  if (calm.matches || !prev) { // sans animation, ou page rouverte : tout est déjà là
    endHarvestShow();
    if (!lastYear()) { if (prev) finale.timer = setTimeout(ranksNow, 6000); else ranksNow(); }
  } else finale.timer = setTimeout(() => playHarvest(0), 1000);
}
function showAct(n) {
  finale.act = n;
  $('compte').hidden = n !== 1;
  $('classement').hidden = n !== 2;
}
const lines = () => [...$('compte').querySelectorAll('tbody tr:not(.total)')];
// Les petits montants entre joueurs, et toutes les dépenses, tiennent chacun sur une ligne : le détail est sur le téléphone.
function layHarvest() {
  const all = S.players.concat(S.mamie || []);
  const get = {
    salary: (a) => a.salary, eggs: (a) => a.eggs, gold: (a) => a.gold, stand: (a) => a.weather + a.growth, prices: (a) => a.prices,
    costs: (a) => a.fees + a.school + a.blow + a.interest + Math.min(0, a.works), town: (a) => a.town, works: (a) => Math.max(0, a.works), between: (a) => a.gifts + a.becs,
  };
  const row = (key, label, icon, art) => (['stand', 'gold', 'town', 'works', 'costs', 'between'].includes(key) && !all.some((p) => get[key](p.account)) ? ''
    : `<tr data-art="${art}"><th scope="row">${icon}${label}</th>${all.map((p) => { const n = get[key](p.account); return `<td data-n="${n}" class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}"><b>${n ? change(n) : '0'}</b></td>`; }).join('')}</tr>`);
  $('compte').innerHTML = `<table><thead><tr><th><h1>${T.harvestYear(S.year)}</h1></th>${all.map((p) => `<th scope="col" style="--p:var(--${p.color})">${pawn(p.color, 'content')}<span>${esc(p.color === 'mamie' ? T.pawn.mamie.split(' ')[0] : p.name)}</span></th>`).join('')}</tr></thead><tbody>${row('salary', S.year === 1 ? T.stake : T.salary, thing('billets'), 'billets')}${row('eggs', T.accEggsAll, thing('oeuf'), 'oeuf')}${row('gold', T.accGoldAll, thing('oeuf', 'dor'), 'dor')}${row('works', T.accWorks, FIRMS[0], '')}${row('town', T.accTown, TOWN, '')}${row('stand', T.accStand, shopArt('glacier'), '')}${row('prices', T.accPricesAll, shopArt('moulin'), '')}${row('between', T.accBetween, becArt('rumeur'), '')}${row('costs', T.accCosts, BILL, '')}<tr class="total"><th scope="row">${T.accYear}</th>${all.map(() => '<td data-now="0">0</td>').join('')}</tr></tbody></table>${lastYear() ? '' : `<button class="btn doux acte" data-m="acte">${T.seeRanks}</button>`}`;
  $('compte').classList.toggle('dense', lines().length > 7);
  $('compte').style.setProperty('--ligne', `${Math.min(78, Math.floor((lines().length > 7 ? 515 : 560) / (lines().length + 1)))}px`); // tout tient au-dessus de Mamie
}
// Un nombre qui défile, toujours dans le même temps, qu'il soit petit ou grand.
function roll(el, to, html, ms = 500) {
  const from = Number(el.dataset.now) || 0;
  el.dataset.now = to;
  const t0 = performance.now();
  const id = (el.roll = (el.roll || 0) + 1);
  const tick = (t) => {
    if (el.roll !== id) return;
    const k = calm.matches ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
    el.innerHTML = html(Math.round((from + (to - from) * k) / 10) * 10);
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const total = (n) => (n ? `<b class="${n > 0 ? 'up' : 'down'}">${change(n)}</b>` : '0');
function addLine(tr) {
  tr.classList.add('vue');
  const sums = $('compte').querySelectorAll('.total td');
  [...tr.querySelectorAll('td')].forEach((td, i) => roll(sums[i], (Number(sums[i].dataset.now) || 0) + Number(td.dataset.n), total));
}
function playHarvest(k) {
  const all = lines();
  if (k >= all.length) { endHarvestShow(); if (!lastYear()) finale.timer = setTimeout(ranksNow, 2200); return; }
  const tr = all[k];
  addLine(tr);
  const cells = [...tr.querySelectorAll('td')];
  const gains = cells.some((c) => Number(c.dataset.n) > 0);
  const coins = tr.dataset.art === 'billets';
  if (coins) Son.joue('paie'); else if (tr.dataset.art) Son.joue('oeuf'); else Son.joue(gains ? 'pret' : 'vente');
  if (tr.dataset.art) cells.forEach((c, i) => drop(c, tr.dataset.art, i));
  finale.timer = setTimeout(() => playHarvest(k + 1), LINE);
}
// Les billets et les œufs tombent du canard jusque dans sa case.
function drop(cell, art, i) {
  const n = Number(cell.dataset.n);
  if (n <= 0) return;
  const many = Math.min(5, art === 'oeuf' ? Math.ceil(n / S.rules.egg) : art === 'dor' ? Math.ceil(n / S.rules.goldenEgg) : 2);
  const x = cell.offsetLeft + cell.offsetWidth / 2;
  const top = 120;
  const y = cell.offsetParent === null ? 300 : cell.closest('tr').offsetTop;
  for (let k = 0; k < many; k++) {
    $('compte').insertAdjacentHTML('beforeend', `<span class="tombe" style="left:${x + (k - (many - 1) / 2) * 34}px;top:${top}px">${thing(art === 'dor' ? 'oeuf' : art, art === 'dor' ? 'dor' : '')}</span>`);
    const el = $('compte').lastElementChild;
    el.animate([{ transform: 'translateY(-30px) scale(.5)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translateY(${y - top}px) rotate(${k % 2 ? 160 : -160}deg)`, opacity: 1, offset: 0.85 }, { transform: `translateY(${y - top + 20}px) scale(.3)`, opacity: 0 }], { duration: 620, delay: k * 45 + i * 35, easing: 'ease-in', fill: 'both' }).onfinish = () => el.remove();
  }
}
function endHarvestShow() {
  lines().filter((tr) => !tr.classList.contains('vue')).forEach(addLine);
  $('compte').classList.add('fini');
}
// Le classement : caché depuis l'automne. Chaque place se découvre, et le premier se fait attendre.
function layRanks() {
  const now = S.board;
  const was = new Map(now.map((b) => [b.who, b.total - b.trend]));
  const place = (who, of) => 1 + now.filter((o) => of(o.who) > of(who)).length;
  const today = (w) => now.find((b) => b.who === w).total;
  const h = Math.min(132, Math.floor(610 / now.length));
  $('classement').innerHTML = `<h1>${T.ranksT(S.year)}</h1><div class="echelle" style="--h:${h}px">${now.map((b) => {
    const p = place(b.who, today);
    const o = place(b.who, (w) => was.get(w));
    const beaten = now.filter((x) => x.who !== b.who && was.get(x.who) > was.get(b.who) && x.total < b.total).map((x) => who(x.who).split(' ')[0]);
    const lead = p === 1 ? (o === 1 ? T.keepsLead : T.newLead) : '';
    const say = [lead, beaten.length && T.passes(beaten.join(', '))].filter(Boolean).join(' · ');
    return `<div class="marche ${p === 1 ? 'premier' : ''}" data-c="${b.color}" data-to="${b.total}" data-from="${was.get(b.who)}" data-d="${o - p}" style="--p:var(--${b.color})"><i>${p}</i><span class="cache">?</span><div class="devoile">${p === 1 ? thing('couronne', 'tiare') : ''}${pawn(b.color, p === 1 || o > p ? 'content' : o < p ? 'inquiet' : 'malin')}<div><b>${who(b.who)}</b>${say ? `<small>${say}</small>` : ''}</div><em class="${o > p ? 'up' : o < p ? 'down' : ''}">${o > p ? `▲ ${o - p}` : o < p ? `▼ ${p - o}` : '='}</em><strong data-now="${was.get(b.who)}">${amount(was.get(b.who))}</strong><u class="${b.trend > 0 ? 'up' : b.trend < 0 ? 'down' : ''}">${b.trend ? change(b.trend) : '0'}</u></div></div>`;
  }).join('')}</div><button class="btn doux acte" data-m="acte">${T.seeHarvest}</button>`;
}
function unveil(row) {
  row.classList.remove('tremble');
  row.classList.add('vue');
  roll(row.querySelector('strong'), Number(row.dataset.to), amount, 700);
}
function ranksNow() {
  if (!finale) return;
  clearTimeout(finale.timer);
  showAct(2);
  if (finale.over) return;
  drawBand();
  speak(0);
  const rows = [...$('classement').querySelectorAll('.marche')].reverse();
  if (calm.matches || !prev) { rows.forEach(unveil); $('classement').classList.add('fini'); finale.over = true; return; }
  const next = (k) => {
    if (!finale) return;
    const row = rows[k];
    const lead = row.classList.contains('premier');
    const show = () => {
      unveil(row);
      const up = Number(row.dataset.d);
      if (lead) { Son.joue('s-ete'); if (row.dataset.c !== 'mamie') parle(row.dataset.c, { dans: 0.4 }); } else Son.joue(up > 0 ? 'pret' : up < 0 ? 'passe' : 'toc');
      if (k + 1 < rows.length) finale.timer = setTimeout(() => next(k + 1), PLACE);
      else { finale.over = true; $('classement').classList.add('fini'); }
    };
    if (lead && !rows[k - 1]?.classList.contains('premier')) { row.classList.add('tremble'); Son.joue('de'); finale.timer = setTimeout(show, 1500); } else show();
  };
  finale.timer = setTimeout(() => next(0), 900);
}
// L'hiver, l'année du Glacier tient en cinq lignes : on voit pourquoi il s'offre un chariot, ou pas.
function drawStand() {
  const el = $('glace');
  el.hidden = S.phase !== 'winter';
  if (!el.hidden) set(el, standYear(S.stand));
}
// Entre deux années : le cap des dix ans avec la course des fortunes, ou une part coupée en deux.
function drawStop() {
  const el = $('etape');
  el.hidden = S.phase !== 'etape';
  if (el.hidden) { delete el.dataset.html; return; }
  stage.classList.add('bouclee');
  el.className = `planche ${S.stop.kind}`;
  set(el, `<h1>${S.stop.kind === 'dixans' ? T.stop.dixans(S.year) : `${T.stop.division()} : ${T.shop[S.stop.shop]}`}</h1>${S.stop.kind === 'dixans' ? `<div class="bilan">${chart()}<div><h2>${T.doubles}</h2>${doubling(S.stop)}</div></div>` : halves(S.stop)}`);
}
// La météo : les chances au printemps, puis le temps qu'il a vraiment fait à la fin de l'été.
function drawWeather() {
  const el = $('meteo');
  const w = S.weather;
  el.hidden = !['spring', 'weather'].includes(S.phase) || Boolean(S.lesson);
  if (el.hidden) return;
  const bet = (art, n, label) => `<span>${thing(art)}<i>${label}</i>${shopArt('glacier')}${delta(n)}</span>`;
  if (S.phase === 'spring') set(el, `<h1>${T.forecastT}<small>${T.outlook[w.suns]}</small></h1>${sky(w.suns)}<p>${T.odds(w.suns)}</p><div class="paris">${bet('soleil', S.rules.heat, T.ifHot)}${bet('pluie', S.rules.rain, T.ifRain)}</div>`);
  else if (held) set(el, `<h1>${T.whatWeather}</h1>${sky(w.suns)}<p>${T.odds(w.suns)}</p>`);
  else set(el, `<h1>${w.value > 0 ? T.hotT : T.rainT}</h1>${sky(w.suns, w.pick)}<div class="effet">${shopArt('glacier')}<s>${w.from.glacier}</s><i class="vers"></i><b>${amount(w.to.glacier)}</b>${delta(w.to.glacier - w.from.glacier)}</div>`);
}
// Le suspense : une lumière court sur les six cases, ralentit, puis s'arrête. Le reste de l'écran attend.
let held = false;
function runWeather(done) {
  held = true;
  stage.dataset.phase = 'weather';
  $('mare').querySelectorAll('.dit').forEach((d) => set(d, ''));
  drawWeather();
  const boxes = [...$('meteo').querySelectorAll('.ciels i')];
  const steps = 12 + S.weather.pick + 1;
  let k = 0;
  const hop = () => {
    boxes.forEach((b, i) => b.classList.toggle('tire', i === k % 6));
    k++;
    if (k < steps) setTimeout(hop, 70 + 330 * (k / steps) ** 3);
    else setTimeout(() => { held = false; done(); }, 650);
  };
  setTimeout(hop, 500);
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
  set($('accueil'), `<img class="logo" src="art/logos/${LANG === 'en' ? 'quack' : 'couac'}-street.webp" alt="${T.game}"><div class="devise"><h1>${T.tagline}</h1></div>${modes('famille')}<div class="entree planche"><h2>${T.scan}</h2><p>${T.wifi}</p>${qr(joinUrl())}<div class="code">${S.code}</div><p class="url">${esc(joinUrl().replace(/^https?:\/\//, ''))}</p><div class="reglages"><button class="btn doux" data-m="guide">${T.guideOn(S.guide)}</button><button class="btn doux" data-m="lang">${T.other}</button><button class="btn doux large" data-m="extras">${T.extras} : ${EXTRAS.filter((k) => S.extras[k]).map((k) => T.extra[k][0]).join(', ') || '0'}</button></div><div class="duree" role="group" aria-label="${T.lengthT}">${[10, 20, 30].map((n) => `<button class="btn doux ${S.years === n ? 'mise' : ''}" data-m="years" data-n="${n}" aria-pressed="${S.years === n}"><b>${T.length(n)}</b><small>${T.lengthS[n]}</small></button>`).join('')}</div>${S.players.length >= 2 ? `<button class="btn" id="start">${T.start}</button>` : `<p class="attend">${T.players}</p>`}</div>`);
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
  const best = (k) => { const m = Math.max(...S.players.map((p) => p[k])); return m > 1 ? S.players.findIndex((p) => p[k] === m) : -1; };
  const titles = (i) => [best('goldTotal') === i && T.titleGold(S.players[i].goldTotal), best('pecks') === i && T.titleBec(S.players[i].pecks)].filter(Boolean).join(' · ').replace(/.+/, '<em>$&</em>');
  const info = (r) => (r.who === 'mamie' ? T.mamieHow : titles(r.who) || T.splitInfo(money(S.players[r.who].cash), money(r.wealth - S.players[r.who].cash)));
  const h = S.ranking.length > 4 ? 90 : 102;
  const confetti = calm.matches ? '' : Array.from({ length: 34 }, (_, i) =>
    `<i class="confetti" style="left:${(i * 211) % 1900}px;background:var(--${Object.keys(TINT)[i % 5]});animation-duration:${4 + (i % 4)}s;animation-delay:${((i * 0.37) % 3).toFixed(2)}s"></i>`).join('');
  // Pendant la course, le graphique occupe l'écran ; il se range ensuite à sa place.
  requestAnimationFrame(() => {
    const c = f.querySelector('.courbe');
    if (!c) return;
    const k = Math.min(2, 940 / c.offsetHeight, 1700 / c.offsetWidth);
    c.style.setProperty('--k', k.toFixed(3));
    c.style.setProperty('--dx', `${Math.round((c.offsetWidth * k) / 2 - (960 - 54))}px`);
    c.style.setProperty('--dy', `${Math.round((c.offsetHeight * k) / 2 - (540 - 40))}px`);
  });
  set(f, `${confetti}<div class="gagnant"><h1>${beat ? T.grand : T.wins(names, many)}</h1>${beat ? `<h2>${T.wins(names, many)}</h2>` : ''}<p>${beat ? T.beatsMamie(names, couacs(gap), many) : T.mamieWins(names, gap && couacs(gap))}</p><div class="pourquoi planche">${pawn('mamie')}<div><h3>${T.mamieIs}</h3><p>${T.mamieDid}</p>${beat ? '' : `<p>${whyMamie(first.who)}</p>`}</div></div>${thing('podium', 'podium')}<div class="heros-tous n${winners.length}">${winners.map((w) => `<div class="heros ${w.color}"><div style="position:relative">${beat ? thing('couronne', 'couronne') : ''}${pawn(w.color, 'content')}</div></div>`).join('')}</div></div><div class="droite"><div class="rangs planche" style="--h:${h}px">${S.ranking.map((r) => `<div class="rang"><span class="no">${place(r)}</span>${pawn(r.color, place(r) === 1 || winners.includes(r) ? 'content' : 'malin')}<div><b>${r.who === 'mamie' ? T.pawn.mamie.split(" ")[0] : esc(r.name)}</b><small>${info(r)}</small></div><strong>${amount(r.wealth)}</strong></div>`).join('')}</div>${chart()}</div><button class="btn" id="again">${T.again}</button>`);
}
// Pourquoi Mamie gagne : ce que le meilleur joueur a fait autrement qu'elle.
function whyMamie(i) {
  const p = S.players[i];
  if (p.flights) return T.whyFled(esc(p.name));
  if (p.fees >= 50) return T.whyFees(esc(p.name), couacs(p.fees));
  return T.whyMix;
}
const RACE = 6; // la course des fortunes se déroule avant l'annonce du gagnant, en secondes
function chart() {
  const W = 960;
  const H = 440;
  const L = 100;
  const R = 236; // un nom de douze lettres tient à droite
  const top0 = 14;
  const B = 40;
  const all = [...S.players, { ...S.mamie, name: T.pawn.mamie.split(' ')[0] }];
  const max = Math.max(...all.flatMap((p) => p.history));
  const step = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].find((x) => max / x <= 5) || 100000;
  const top = Math.ceil(max / step) * step;
  const span = S.phase === 'end' ? S.years : S.year; // en cours de route, la course remplit tout le graphique
  const x = (i) => L + ((W - L - R) * i) / span;
  const y = (v) => H - B - ((H - top0 - B) * v) / top;
  let grid = '';
  for (let v = 0; v <= top; v += step) grid += `<path d="M${L} ${y(v)}H${W - R}" stroke="#d9b57a" stroke-width="2"/><text x="${L - 12}" y="${y(v) + 9}" text-anchor="end">${money(v)}</text>`;
  const every = { 10: 1, 20: 2, 30: 5 }[span];
  for (let i = every; i <= span; i += every) grid += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${i}</text>`;
  // Étiquettes écartées pour ne jamais se chevaucher.
  const labels = all.map((p) => ({ p, y: y(p.history[p.history.length - 1]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 32);
  const over = labels[labels.length - 1].y - (H - B);
  if (over > 0) labels.forEach((l) => { l.y -= over; });
  for (let i = labels.length - 2; i >= 0; i--) labels[i].y = Math.min(labels[i].y, labels[i + 1].y - 32);
  const line = (p, stroke, w, dash = '') => `<polyline points="${p.history.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${dash}/>`;
  return `<div class="courbe planche"><h2>${T.chart}</h2><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.chartAlt}">${grid}<g class="course">${all.map((p) => line(p, '#fffaf0', 13) + line(p, TINT[p.color], 7, p.color === 'mamie' ? ' stroke-dasharray="3 14"' : '')).join('')}</g>${labels.map((l) => `<text class="qui" x="${W - R + 16}" y="${l.y + 9}" style="fill:${TINT[l.p.color]}">${esc(l.p.name)}</text>`).join('')}</svg></div>`;
}

function atmosphere() {
  stage.dataset.temps = S.phase === 'weather' ? (S.weather.value > 0 ? 'chaud' : 'pluie') : '';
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
  if (!prev || prev.phase !== S.phase || shownCount(prev) !== shownCount(S)) page = null;
  stage.dataset.phase = S.phase;
  setSeason(seasonOf(S));
  const opening = openSeason();
  drawTop();
  if (S.phase !== 'lobby') drawPrices();
  drawCarts();
  drawPatrons();
  drawPatents();
  drawBecs();
  drawGrand();
  drawFox();
  if (S.phase !== 'end') drawPond();
  landEggs();
  drawNews();
  drawClosing();
  drawStop();
  drawStand();
  drawWeather();
  drawLesson();
  hurryUp();
  drawBand();
  drawHome();
  drawEnd();
  if (S.phase === 'end' && prev && prev.phase !== 'end') nextExtra();
  atmosphere();
  noises();
  speak(opening ? 2.4 : S.phase === 'end' && prev && !calm.matches ? RACE : 0);
}
// --- Le son. La TV ne joue que ce que tout le monde peut voir : elle ne connaît aucun secret.
const NOUVELLES = Object.keys(T.news).filter((n) => n !== 'renard').map((n) => `n-${n}`);
const VOIX = Object.keys(T.pawn).map((p) => `couac-${p}`);
Son.prepare([...VOIX, ...NOUVELLES, 'plouf', 'toc', 'pret', 'de', 'oeuf', 'paie', 'achat', 'vente', 'passe', 'bulletin',
  'renard-arrive', 'renard-part', 'renard-reste', 'envol', 'courage', 's-printemps', 's-ete', 's-automne', 's-hiver',
  'depart', 'derniere', 'fanfare-couac', 'fanfare-gagne']);
const cote = (i) => { const el = $('mare').querySelector(`[data-key="${i}"]`); return el ? (parseFloat(el.style.left) / 960 - 1) * 0.6 : 0; };
const parle = (key, options) => Son.joue(`couac-${key}`, { cote: cote(key), ...options });
function winner() {
  const first = S.ranking.find((x) => x.who !== 'mamie');
  return { key: first.color, grand: first.wealth > S.ranking.find((x) => x.who === 'mamie').wealth };
}
// Une musique par moment clé. `dans` laisse finir le petit signal qui ouvre la phase.
function music() {
  if (filmOn()) return Son.musique(null); // la vidéo a sa propre musique
  const last = S.year === S.years ? 1.05 : 1; // la dernière année presse un peu le pas
  const fresh = prev && prev.phase !== S.phase;
  const play = (name, dans, volume = 1, vitesse = last) => Son.musique(name, { dans: fresh ? dans : 0, volume, vitesse });
  switch (S.phase) {
    case 'lobby': return play('accueil', 0);
    case 'becs': return play('printemps', 0);
    case 'spring': return play('printemps', S.year === 1 ? 3.8 : S.year === S.years ? 4.6 : 2.2);
    case 'market': return S.lesson || !S.players.some((p) => p.ordered) ? play('ete', 2.2, 0.6) : play('marche', 0.6, 0.6); // on se parle : la musique chuchote
    case 'bought': case 'weather': return play('ete', 1, 0.6);
    case 'reveal': return play('automne', 2, 0.85);
    case 'bills': return play('automne', 0, 0.85);
    case 'grand': case 'grandfin': return play('marche', 1.2);
    case 'foxvote': return play('renard', 4.3);
    case 'foxroll': return S.foxGone ? Son.musique(null) : play('renard', 0);
    case 'winter': case 'closing': case 'etape': return play('hiver', 2.4);
    default: return play(winner().grand ? 'victoire' : 'mamie', 5 + (calm.matches ? 0 : RACE), 1, 1);
  }
}
function noises() {
  music();
  if (!prev || filmOn()) return;
  if (S.phase !== prev.phase || S.year !== prev.year) return opening();
  switch (S.phase) {
    case 'lobby':
      if (S.players.length > prev.players.length) {
        Son.joue('plouf');
        parle(S.players[S.players.length - 1].color, { dans: 0.3, creux: 1 });
      }
      return;
    case 'market':
      if (S.players.filter((p) => p.ordered).length > prev.players.filter((p) => p.ordered).length) Son.joue('pret'); else ticks();
      return;
    case 'reveal':
      if (shownCount(S) > shownCount(prev)) news(0); else ticks();
      return;
    case 'foxvote':
      if (S.players.filter((p) => p.voted).length > prev.players.filter((p) => p.voted).length) Son.joue('bulletin'); else ticks();
      return;
    case 'grand':
      if (S.players.filter((p) => p.voted).length > prev.players.filter((p) => p.voted).length) Son.joue('bulletin'); else ticks();
      return;
    case 'grandfin':
      if (S.grand.path) {
        if (S.grand.path.length === prev.grand.path.length) return ticks();
        const { path } = S.grand;
        if (!ipoNow(S.grand)) { Son.joue('n-tout-fondu', { creux: 2.6 }); return; }
        Son.joue(ipoNow(S.grand) > path[path.length - 2] ? 'paie' : 'passe');
        if (ipoOver(S.grand)) S.grand.bets.forEach((n, i) => { if (n && S.grand.ok) parle(S.players[i].color, { dans: 0.8 + i * 0.5 }); });
        return;
      }
      if (S.grand.roll !== null && prev.grand && prev.grand.roll === null) {
        Son.joue('de');
        Son.joue(S.grand.ok ? 'paie' : 'passe', { dans: 0.45 });
      } else ticks();
      return;
    case 'foxroll':
      if (S.foxRoll !== null && prev.foxRoll === null) {
        Son.joue('de');
        Son.joue(S.foxGone ? 'renard-part' : 'renard-reste', { dans: 0.45, creux: S.foxGone ? 0 : 2.4 });
      } else ticks();
      return;
    default: ticks();
  }
}
// Chaque nouvelle a sa petite scène, qui finit par une montée au marimba ou une descente au basson.
function news(dans) {
  const id = newsId(S.cards[shownCount(S) - 1]);
  Son.joue(`n-${id}`, { dans, creux: 2.6 });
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
    case 'becs': S.becs.forEach((e, k) => Son.joue(e.ok ? { vol: 'vente', cadeau: 'paie', rachat: 'achat', longuevue: 'bulletin', rumeur: 'passe' }[e.card] : 'toc', { dans: 0.4 + k * 1.3 })); return;
    case 'bills': S.bills.forEach((b, k) => Son.joue('vente', { dans: 0.2 + k * 0.5 })); return;
    case 'market': Son.joue('s-ete'); return;
    case 'reveal': Son.joue('s-automne'); if (shownCount(S)) news(1.1); return;
    case 'weather': Son.joue(`n-${newsId(summerNews(S.weather))}`, { creux: 2.6 }); return;
    case 'bought': {
      const did = [S.log.some((l) => count(l.buys)) && 'achat', S.log.some((l) => count(l.sells)) && 'vente'].filter(Boolean);
      (did.length ? did : ['passe']).forEach((n, k) => Son.joue(n, { dans: k * 0.5 }));
      return;
    }
    case 'foxvote': Son.joue('renard-arrive'); return;
    case 'grand': Son.joue(crazy() ? 'achat' : 'toc'); return;
    case 'grandfin': Son.joue('bulletin'); return;
    case 'foxroll': Son.joue(S.flights.length ? 'envol' : 'courage', { creux: 2 }); return;
    case 'winter': {
      Son.joue('s-hiver');
      return;
    }
    case 'end': {
      const w = winner();
      const race = calm.matches ? 0 : RACE;
      Son.joue(w.grand ? 'fanfare-couac' : 'fanfare-gagne', { dans: race });
      parle(w.key, { dans: race + 5, cote: 0 });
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
  if (filmOn()) return closeFilm(); // la vidéo d'abord, la leçon ensuite
  if (busy || held || !S || ['lobby', 'end'].includes(S.phase)) return;
  if (finale && finale.act === 1 && !finale.over && !lastYear()) { endHarvestShow(); ranksNow(); return; }
  busy = true;
  try { await act({ type: 'force' }); } finally { setTimeout(() => { busy = false; }, 400); }
}

let late = null; // ce qui arrive pendant le suspense de l'été attend qu'il soit fini
// Une fois le suspense passé, tout l'écran se met à jour, puis on rattrape ce qui est arrivé entre-temps.
function shownNow() { draw(); if (late) { const n = late; late = null; receive(n); } }
// L'enveloppe du jour tremble de plus en plus, puis s'ouvre. La troisième se fait attendre davantage.
function openEnvelope(done) {
  held = true;
  const env = $('grand').querySelector('.prochaine');
  if (env) env.classList.add('tremble');
  const last = S.grand.path.length > 3;
  Son.joue('de');
  if (last) Son.joue('de', { dans: 0.9 });
  setTimeout(() => { held = false; done(); }, last ? 2400 : 1500);
}
function receive(next) {
  prev = S;
  S = next;
  skew = S.now - Date.now();
  if (S.phase === 'weather' && prev && prev.phase === 'bought' && !calm.matches) {
    runWeather(shownNow);
  } else if (S.phase === 'grandfin' && S.grand.path && S.grand.path.length > 1 && prev && prev.grand && prev.grand.path.length < S.grand.path.length && !calm.matches) {
    openEnvelope(shownNow);
  } else draw();
}
function lostSign(text) {
  $('perdu')?.remove();
  stage.insertAdjacentHTML('beforeend', `<div id="perdu" class="planche">${text}</div>`);
}
async function openRoom(fresh) {
  if (source) source.close();
  let r = null;
  try { r = fresh ? null : JSON.parse(localStorage.getItem('couac:tv')); } catch { /* stockage indisponible */ }
  if (!r) {
    try { r = await post('/api/room'); } catch { r = { ok: false }; }
    if (!r.ok) { // trop de monde, ou plus de réseau : on réessaie tout seul
      lostSign(T.busy);
      setTimeout(() => openRoom(true), 30000);
      return;
    }
    room = r;
    await sendExtras(savedExtras().on);
    let years = 10;
    try { years = Number(localStorage.getItem('couac:duree')) || 10; } catch { /* idem */ }
    await act({ type: 'years', years });
    try { localStorage.setItem('couac:tv', JSON.stringify({ code: r.code, host: r.host })); } catch { /* idem */ }
  }
  room = r;
  prev = S = null;
  said = opened = late = null;
  held = false;
  $('mare').innerHTML = '';
  source = Lien.open(`code=${room.code}`);
  source.onmessage = (e) => {
    $('perdu')?.remove();
    const next = JSON.parse(e.data);
    if (held) { late = next; return; }
    receive(next);
  };
  source.onerror = () => {
    // Fermé pour de bon : la partie n'existe plus sur le serveur.
    if (source.readyState === EventSource.CLOSED) { openRoom(true); return; }
    lostSign(T.lost);
  };
}

function menu(html) {
  const m = $('menu');
  m.hidden = !html;
  if (html) { m.innerHTML = `<div class="planche">${html}<button class="btn" data-m="close">${T.close}</button></div>`; m.querySelector('button').focus(); }
}
// Les nouveautés : au choix avant la partie. Une de plus se propose après chaque partie finie.
const EXTRAS = ['patron', 'becs', 'metiers', 'durs', 'emprunt', 'grands', 'pret'];
function savedExtras() {
  let x = null;
  try { x = JSON.parse(localStorage.getItem('couac:nouveautes')); } catch { /* stockage indisponible */ }
  if (!x) return { on: ['patron'], fresh: 'patron' };
  // Une famille qui jouait déjà avec tout reçoit les dernières nouveautés, une seule fois.
  const all = { undefined: 5, 2: 6 }[x.v];
  return all && x.on.length === all ? { on: EXTRAS, fresh: 'pret' } : x;
}
const keepExtras = (x) => { try { localStorage.setItem('couac:nouveautes', JSON.stringify({ ...x, v: 3 })); } catch { /* stockage indisponible */ } };
const sendExtras = (on) => act({ type: 'extras', on: Object.fromEntries(EXTRAS.map((k) => [k, on.includes(k)])) });
function nextExtra() {
  const on = EXTRAS.filter((k) => S.extras[k]);
  const fresh = EXTRAS.find((k) => !on.includes(k));
  keepExtras({ on: fresh ? [...on, fresh] : on, fresh: fresh || null });
}
function extrasMenu() {
  const { fresh } = savedExtras();
  menu(`<h2>${T.extrasT}</h2><p>${T.extrasP}</p><div class="nouveautes">${EXTRAS.map((k) => `<button class="btn doux nouveaute ${S.extras[k] ? 'mise' : ''}" data-m="extra" data-k="${k}" aria-pressed="${S.extras[k]}"><i>${S.extras[k] ? '✓' : ''}</i><span><b>${T.extra[k][0]}${k === fresh ? `<em>${T.fresh}</em>` : ''}</b><small>${T.extra[k][1]}</small></span></button>`).join('')}</div>`);
}
function mainMenu() {
  menu(`<h2>${T.menu}</h2>${S.phase === 'lobby' ? '' : S.players.map((p, i) => `<button class="btn doux" data-m="phone" data-i="${i}">${T.changePhone(esc(p.name))}</button>`).join('')}<div class="deux"><button class="btn doux" data-m="musique">${T.musicLevel(Son.reglages.musique)}</button><button class="btn doux" data-m="bruits">${T.noiseLevel(Son.reglages.bruits)}</button></div><div class="deux"><button class="btn doux" data-m="guide">${T.guideOn(S.guide)}</button><button class="btn doux" data-m="screen">${T.full} (F)</button></div><div class="deux"><button class="btn doux" data-m="voix">${T.voiceLevel(Son.reglages.voix)}</button><button class="btn doux" data-m="lang">${T.other}</button></div><div class="deux"><button class="btn doux" data-m="new">${T.quit}</button><a class="btn doux" href="${modeUrl('solo')}">${T.aloneMenu}</a></div>`);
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
  if (m === 'screen') { menu(''); fullScreen(); }
  if (m === 'page') turnPage(Number(b.dataset.d));
  if (m === 'years') { const years = Number(b.dataset.n); await act({ type: 'years', years }); try { localStorage.setItem('couac:duree', years); } catch { /* idem */ } }
  if (m === 'acte' && finale) { if (finale.act === 1) ranksNow(); else showAct(1); }
  if (m === 'extras') extrasMenu();
  if (m === 'extra') {
    const on = EXTRAS.filter((k) => S.extras[k] !== (k === b.dataset.k));
    await sendExtras(on);
    keepExtras({ on, fresh: savedExtras().fresh });
    setTimeout(extrasMenu, 80);
  }
  if (m === 'skip') act({ type: 'skip' });
  if (m === 'film' && hasFilm()) playFilm();
  if (m === 'filmStop') closeFilm();
  if (m === 'guide') { await act({ type: 'guide', on: !S.guide }); if (!$('menu').hidden) setTimeout(mainMenu, 80); }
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
  if (S && (e.code === 'ArrowLeft' || e.code === 'ArrowRight') && $('menu').hidden) turnPage(e.code === 'ArrowLeft' ? -1 : 1);
  if (e.key.toLowerCase() === 'f' && !e.repeat && !e.metaKey && !e.ctrlKey) fullScreen();
  if (e.key === 'm' && !e.repeat) { const on = Son.muet() ? 2 : 0; Son.regle('musique', on); Son.regle('bruits', on); Son.regle('voix', on); if (!$('menu').hidden) menu(''); }
  if (e.code === 'Space' && !e.repeat && e.target === document.body) { e.preventDefault(); force(); }
});

(async () => {
  try {
    const w = await Lien.where();
    if (w.online) {
      // Un lien ouvert sur un téléphone : il n'y a pas de TV, on propose de jouer seul.
      if (matchMedia('(max-width:700px)').matches) { location.replace(modeUrl('solo')); return; }
      T.wifi = T.anywhere;
    } else if (w.lan && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) base = `http://${w.lan}:${w.port}`;
  } catch { /* openRoom dira que le jeu ne répond pas */ }
  openRoom(false);
})();
