'use strict';
// Le mode solo : une partie entière sur un seul écran, contre deux canards fictifs et Mamie.
// phone.js garde les achats, les votes et la récolte ; ce fichier ajoute ce que la TV aurait montré.
const Solo = (() => {
  const X = LANG === 'en' ? {
    title: 'Play alone', intro: 'You, two rival ducks, and Granny Mallard.', level: 'Your rivals', levels: { tranquille: ['Easy-going', 'They chase whatever just went up.'], malin: ['Clever', 'They think, but slip up.'], coriace: ['Tough', 'They count, plot and strike.'] },
    go: 'Let’s play', resume: 'Resume my game', resumeP: (n) => `${n}, your pond is waiting.`, fresh: 'New game', again: 'Play again', replay: 'Explain everything again', replayed: 'Granny will explain everything again.',
    rivals: 'Facing you', ownT: 'Who owns what', nobody: 'No shares yet', me: 'You', says: (n) => `${n} says`,
    talk: { up: (a) => `“I have good news about the ${a}.”`, down: (a) => `“Bad days ahead for the ${a}...”`, allUp: '“All three shops are going to climb!”', allDown: '“Everything is about to fall. Sell while you can!”', none: '“My letter? Nothing interesting.”' },
    pitch: { up: (n) => `“Day ${n}? It goes crazy. Stake everything!”`, mid: (n) => `“Day ${n}? A small rise, nothing more.”`, down: (n) => `“Day ${n}? A disaster. Do not touch it!”` },
    truth: 'That was true', bluff: 'That was a bluff!', trust: 'True, or a bluff? You decide.', newsOf: (n) => `${n}’s news`, mine: 'Your news', forYou: 'For you',
    boughtT: 'The purchases are in', nothing: 'changes nothing', fled: 'flew away', stayed: 'stayed', granny: 'Granny',
    honest: (b, n) => (b ? `bluffed ${b} time${b > 1 ? 's' : ''} out of ${n}` : `never bluffed (${n} time${n > 1 ? 's' : ''})`), unlock: (n) => `New for the next game: ${n}`, sound: { bruits: 'Sounds', musique: 'Music', voix: 'Voice' },
    gone: 'This game is over', goneP: 'It is no longer on the server. Start a new one!', offline: 'The game is not answering. Check your connection.', quit: 'Leave this game', skipped: 'Skip the tutorial', effect0: 'No effect on you', order: 'Ranking', name: 'Your name',
    secret: ['Every year, two ducks each get one, taking turns. You will see who, but not what it says.', 'Whoever has a letter always talks about it a little. It may be true, or a bluff: you decide!'],
  } : {
    title: 'Jouer seul', intro: 'Toi, deux canards rivaux, et Mamie Colvert.', level: 'Tes rivaux', levels: { tranquille: ['Tranquilles', 'Ils courent après ce qui vient de monter.'], malin: ['Malins', 'Ils réfléchissent, mais se trompent parfois.'], coriace: ['Coriaces', 'Ils calculent tout. Accroche-toi !'] },
    go: 'C’est parti', resume: 'Reprendre ma partie', resumeP: (n) => `${n}, ta mare t’attend.`, fresh: 'Nouvelle partie', again: 'Rejouer', replay: 'Tout réexpliquer', replayed: 'Mamie va tout réexpliquer.',
    rivals: 'Face à toi', ownT: 'Qui possède quoi', nobody: 'Aucune part', me: 'Toi', says: (n) => `${n} raconte`,
    talk: { up: (a) => `« J’ai une bonne nouvelle : ${a} ! »`, down: (a) => `« Mauvais temps en vue : ${a}... »`, allUp: '« Les trois commerces vont grimper ! »', allDown: '« Tout va baisser. Vendez, tant qu’il est temps ! »', none: '« Ma lettre ? Rien d’intéressant. »' },
    pitch: { up: (n) => `« Le jour ${n} ? Une folie. Misez tout ! »`, mid: (n) => `« Le jour ${n} ? Une petite hausse, sans plus. »`, down: (n) => `« Le jour ${n} ? Une catastrophe. N’y touchez pas ! »` },
    truth: 'C’était vrai', bluff: 'C’était du bluff !', trust: 'Vrai, ou bluff ? À toi de juger.', newsOf: (n) => `La nouvelle de ${n}`, mine: 'Ta nouvelle', forYou: 'Pour toi',
    boughtT: 'Les achats sont faits', nothing: 'ne change rien', fled: 's’est envolé', stayed: 'est resté', granny: 'Mamie',
    honest: (b, n) => (b ? `a bluffé ${b} fois sur ${n}` : `n’a jamais bluffé (${n} fois)`), unlock: (n) => `Nouveauté pour la prochaine partie : ${n}`, sound: { bruits: 'Bruitages', musique: 'Musique', voix: 'Voix' },
    gone: 'Cette partie est finie', goneP: 'Elle n’est plus sur le serveur. Lances-en une nouvelle !', offline: 'Le jeu ne répond pas. Vérifie ta connexion.', quit: 'Quitter cette partie', skipped: 'Passer le didacticiel', effect0: 'Aucun effet pour toi', order: 'Classement', name: 'Ton prénom',
    secret: ['Chaque année, deux canards en reçoivent une, à tour de rôle. Vous verrez qui, mais pas quoi.', 'Celui qui a une lettre en parle toujours un peu. Il dit vrai, ou il bluffe : à vous de juger !'],
  };
  // Ce que chaque canard dit de ses choix, selon son caractère.
  const VOICE = LANG === 'en' ? {
    bivouac: { buy: ['One more for the winter stash.', 'I checked twice. I am buying.'], sell: ['Better safe than sorry.', 'I am putting that away.'], rest: ['I will wait and see.', 'My stash is fine as it is.'], flee: 'My stash first!', stay: 'I have enough to hold on.' },
    rafale: { buy: ['The wind is right, I am in!', 'I can feel a gust coming.'], sell: ['The wind is turning, I am out.', 'Bad breeze. Goodbye!'], rest: ['No wind today.', 'I am watching the clouds.'], flee: 'Too much wind for me!', stay: 'I will ride out the storm.' },
    cire: { buy: ['On sale? How lovely!', 'It always clears up in the end.'], sell: ['A change will do me good.', 'I will find something nicer.'], rest: ['I am happy with what I have.', 'Patience, patience.'], flee: 'Off I go, with a smile!', stay: 'A little rain never hurt a duck.' },
    volt: { buy: ['Quick, quick, buy!', 'Already bought. What was the question?'], sell: ['Sold! Next!', 'I am bored of that one.'], rest: ['Doing nothing is hard!', 'Fine. But only this year.'], flee: 'Ruuun!', stay: 'Me, scared? Never!' },
  } : {
    bivouac: { buy: ['Encore un peu pour l’hiver.', 'J’ai vérifié deux fois. J’achète.'], sell: ['Mieux vaut être prudent.', 'Je mets ça à l’abri.'], rest: ['J’attends de voir.', 'Ma réserve est bien comme ça.'], flee: 'Ma réserve d’abord !', stay: 'J’ai de quoi tenir.' },
    rafale: { buy: ['Le vent est bon, je fonce !', 'Je sens venir une rafale.'], sell: ['Le vent tourne, je sors.', 'Mauvaise brise. Adieu !'], rest: ['Pas de vent aujourd’hui.', 'Je regarde les nuages.'], flee: 'Trop de vent pour moi !', stay: 'Je traverse la tempête.' },
    cire: { buy: ['Chouette, une bonne affaire !', 'Après la pluie, le beau temps.'], sell: ['Un peu de changement fait du bien.', 'Je trouverai plus joli.'], rest: ['Je suis content de ce que j’ai.', 'Patience, patience.'], flee: 'Je file, avec le sourire !', stay: 'Un canard ne craint pas la pluie.' },
    volt: { buy: ['Vite, vite, j’achète !', 'Déjà acheté. C’était quoi, la question ?'], sell: ['Vendu ! Au suivant !', 'Celle-là m’ennuyait.'], rest: ['Ne rien faire, c’est dur !', 'Bon. Mais juste cette année.'], flee: 'Sauve qui peut !', stay: 'Moi, peur ? Jamais !' },
  };
  const EXTRAS = ['patron', 'becs', 'metiers', 'durs', 'emprunt', 'grands', 'pret'];
  const FILMS = ['bienvenue', 'glacier', 'panier', 'mamie', 'renard', 'patron', 'becs', 'metiers', 'durs', 'emprunt'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const load = (k, or) => { try { return JSON.parse(localStorage.getItem(`couac:solo-${k}`)) || or; } catch { return or; } };
  const keep = (k, v) => { try { localStorage.setItem(`couac:solo-${k}`, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

  // Sans TV, quelques phrases changent. Leur voix d'origine ne convient plus : elles ont la leur.
  const OWN = { 'lecon-secret-2': 'solo-secret-1', 'lecon-secret-3': 'solo-secret-2' };
  GUIDE.lessons.secret[1].splice(1, 2, ...X.secret);
  Object.assign(T, { noTv: X.offline, readBtn: T.next, kBluff: LANG === 'en' ? 'true, or a bluff?' : 'vrai, ou bluff ?' });

  const choice = { color: null, name: '', level: 'tranquille', years: 10, extras: ['patron'], fresh: null, ...load('choix', {}) };
  let known = load('appris', []); // les leçons déjà comprises, qu'on ne répète pas d'une partie à l'autre
  let game = load('partie', null);
  let reel = 0; // fin du suspense de l'été
  let starting = false;

  const label = (i) => (i === 'mamie' ? X.granny : i === pid() ? X.me : name(i));
  const colorOf = (i) => (i === 'mamie' ? 'mamie' : S.players[i].color);
  const rivals = () => S.players.map((p, i) => [p, i]).filter(([, i]) => i !== pid());
  const pickLine = (list, i) => list[(S.year + i) % list.length];
  const panel = (title, body, cls = '') => `<section class="panneau planche ${cls}">${title ? `<h2>${title}</h2>` : ''}${body}</section>`;
  const tone = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : '');
  const post = (body) => fetch(`/api/act?code=${code}`, { method: 'POST', body: JSON.stringify({ token: tokens[0], ...body }) }).catch(() => toast(X.offline));

  // --- L'accueil
  function home() {
    const line = (a, k, on, title, text) => `<button class="planche option ${on ? 'on' : ''}" data-a="${a}" data-k="${k}" aria-pressed="${on}"><b>${title}</b><small>${text}</small></button>`;
    form.color = choice.color;
    if (!form.name) form.name = choice.name;
    show(`${langButton('coin')}<img class="logo" src="art/logos/couac-street.svg" alt="${T.game}">${modes('solo')}<h1>${X.title}</h1><p class="mot">${X.intro}</p>`
      + (game ? `<a class="btn reprise" href="/solo?code=${game.code}&t=${game.token}&lang=${LANG}">${X.resume}</a><p class="mot petit">${X.resumeP(esc(choice.name))}</p>` : '')
      + `<div class="pions">${['bivouac', 'rafale', 'cire', 'volt'].map((c) => `<button data-a="color" data-k="${c}" class="planche ${choice.color === c ? 'on' : ''}" style="--p:var(--${c})" aria-pressed="${choice.color === c}">${pawn(c, choice.color === c ? 'content' : 'malin')}<b>${T.pawn[c]}</b><span>${T.trait[c]}</span></button>`).join('')}</div>`
      + `<label class="champ">${X.name}<input id="name" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(form.name)}"></label>`
      + `<h2 class="rubrique">${X.level}</h2><div class="options niveaux">${Object.entries(X.levels).map(([k, [t, p]]) => line('level', k, choice.level === k, t, p)).join('')}</div>`
      + `<h2 class="rubrique">${T.lengthT}</h2><div class="options">${[10, 20, 30].map((n) => line('years', n, choice.years === n, T.length(n), T.lengthS[n])).join('')}</div>`
      + `<details id="extras"><summary>${T.extras} : ${EXTRAS.filter((k) => choice.extras.includes(k)).length} / ${EXTRAS.length}${choice.fresh ? `<em class="neuf">${T.fresh}</em>` : ''}</summary><p class="mot petit">${T.extrasP}</p><div class="options un">${EXTRAS.map((k) => line('extra', k, choice.extras.includes(k), T.extra[k][0] + (choice.fresh === k ? ` <em class="neuf">${T.fresh}</em>` : ''), T.extra[k][1])).join('')}</div></details>`
      + (known.length ? `<button class="son" data-a="relearn">${X.replay}</button>` : '')
      + foot(btn(X.go, 'solo', '', !choice.color)));
    const d = $('extras');
    if (d) { d.open = home.open; d.ontoggle = () => { home.open = d.open; }; }
  }
  async function start() {
    choice.name = form.name.trim() || T.pawn[choice.color];
    keep('choix', choice);
    if (starting) return;
    starting = true;
    try {
      const r = await fetch('/api/solo', { method: 'POST', body: JSON.stringify({ name: choice.name, color: choice.color, level: choice.level, years: choice.years, lang: LANG, extras: Object.fromEntries(EXTRAS.map((k) => [k, choice.extras.includes(k)])) }) });
      const j = await r.json();
      if (!r.ok) { toast(errorText(j.error)); return; }
      keep('partie', j);
      location.href = `/solo?code=${j.code}&t=${j.token}&lang=${LANG}`;
    } catch { toast(X.offline); } finally { starting = false; }
  }
  // La connexion s'est fermée. Quitter la page suffit à la fermer : avant d'oublier la partie, on demande au serveur.
  async function lost() {
    try {
      const ask = new AbortController();
      const r = await fetch(`/api/events?code=${code}&tokens=${tokens}`, { signal: ask.signal });
      ask.abort();
      if (r.status !== 404) { setTimeout(connect, 1500); return; }
    } catch { setTimeout(lost, 3000); return; }
    keep('partie', null);
    show(`${message(X.gone, X.goneP)}${foot(`<a class="btn" href="${modeUrl('solo')}">${X.fresh}</a>`)}`);
  }

  // --- Chaque message du serveur : ce qui change, ce qu'on entend, puis l'écran.
  let moment = '';
  function receive(before) {
    if (S.lesson && known.includes(S.lesson)) { post({ type: 'ready' }); return; }
    const now = `${S.year}/${S.phase}/${S.lesson}/${S.stop ? S.stop.kind + S.stop.shop : ''}/${S.foxRoll}/${S.grand && (S.grand.path ? S.grand.path.length : S.grand.roll)}/${S.cards.filter((c) => c.shown).length}`;
    const fresh = now !== moment;
    const first = !moment;
    moment = now;
    if (fresh && !first && S.phase === 'weather' && !S.lesson && !calm.matches) spin();
    if (fresh && S.phase === 'end' && !first) finish();
    render();
    if (!fresh) return;
    if (!first) scrollTo(0, 0);
    closeFilm();
    music();
    if (!first) noises(before);
    if (!reel) speak();
  }
  // Une lumière court sur les six cases de la météo, puis s'arrête sur le temps qu'il a fait.
  function spin() {
    reel = Date.now() + 2900;
    const steps = 12 + S.weather.pick + 1;
    let k = 0;
    const hop = () => {
      document.querySelectorAll('.tirage .ciels i').forEach((b, i) => b.classList.toggle('tire', i === k % 6));
      k++;
      if (k < steps) setTimeout(hop, 60 + 230 * (k / steps) ** 3);
      else setTimeout(() => { reel = 0; render(); Son.joue(`n-${newsId(summerNews(S.weather))}`, { creux: 2.6 }); speak(); }, 500);
    };
    setTimeout(hop, 300);
  }
  function finish() {
    keep('partie', null);
    const on = EXTRAS.filter((k) => S.extras[k]);
    choice.fresh = EXTRAS.find((k) => !on.includes(k)) || null;
    choice.extras = choice.fresh ? [...on, choice.fresh] : on;
    keep('choix', choice);
  }

  // --- Le son : la musique et la voix de Mamie, que la TV jouerait.
  const wins = () => { const mine = S.ranking.find((x) => x.who === pid()).wealth; return S.ranking.every((x) => x.who === pid() || x.wealth < mine); };
  const crazy = () => S.grand && S.grand.kind === 'folie';
  const event = () => 'marche';
  function music() {
    const speed = S.year === S.years ? 1.05 : 1;
    const name = { spring: 'printemps', becs: 'printemps', market: 'ete', bought: 'ete', weather: 'ete', reveal: 'automne', bills: 'automne', foxvote: 'renard', foxroll: S.foxGone ? null : 'renard', winter: 'hiver', closing: 'hiver', etape: 'hiver', grand: event(), grandfin: event() }[S.phase];
    if (S.phase === 'end') Son.musique(wins() ? 'victoire' : 'mamie', { dans: 4 });
    else Son.musique(name === undefined ? 'automne' : name, { volume: 0.6, vitesse: speed, dans: 0.8 });
  }
  function noises(before) {
    const shownNow = S.cards.filter((c) => c.shown);
    if (S.lesson) return;
    if (S.phase === 'foxroll' && S.foxRoll !== null) { Son.joue(S.foxGone ? 'renard-part' : 'renard-reste', { dans: 0.4 }); return; }
    if (S.phase === 'grandfin' && S.grand.kind === 'bourse') {
      const { path } = S.grand;
      if (path.length > 1) Son.joue(!ipoNow(S.grand) ? 'n-tout-fondu' : ipoNow(S.grand) > path[path.length - 2] ? 'paie' : 'passe', { dans: 0.3 });
      else Son.joue('bulletin');
      return;
    }
    if (S.phase === 'grandfin' && S.grand.ok !== null) { Son.joue(S.grand.ok ? 'paie' : 'passe', { dans: 0.4 }); return; }
    if (S.phase === 'reveal' && shownNow.length && (!before || before.phase !== 'reveal' || before.cards.filter((c) => c.shown).length < shownNow.length)) { Son.joue(`n-${newsId(shownNow[shownNow.length - 1])}`, { dans: 0.2, creux: 2.6 }); return; }
    if (before && before.phase === S.phase && before.year === S.year) return;
    const sound = { spring: 'paie', market: 's-ete', becs: 'passe', bought: 'achat', bills: 'vente', foxvote: 'renard-arrive', foxroll: 'courage', winter: 's-hiver', end: 'fanfare-gagne', grand: crazy() ? 'achat' : 'toc', grandfin: 'bulletin' }[S.phase];
    if (S.phase === 'end' && wins()) Son.joue('fanfare-couac');
    else if (sound) Son.joue(sound);
    if (S.phase === 'closing') {
      const n = S.board.length;
      S.board.forEach((_, k) => Son.joue(k === n - 1 ? 's-ete' : 'toc', { dans: 0.5 + k * 0.6 }));
    }
  }
  const grandStep = () => { const { kind, ok, roll } = S.grand; return kind === 'bourse' ? (!ipoOver(S.grand) ? (S.grand.path.length > 1 ? null : 'bourse-jours') : ok ? 'bourse-envol' : ipoNow(S.grand) ? 'bourse-baisse' : 'bourse-faillite') : roll === null ? 'folie-de' : ok ? 'folie-monte' : 'folie-eclate'; };
  function step() {
    switch (S.phase) {
      case 'spring': return S.year === 1 ? 'paie-depart' : S.year === S.years ? 'paie-derniere' : S.players.some((p) => p.school) ? 'paie-metier' : 'paie';
      case 'market': return S.seen.includes('secret') ? 'achats' : 'achats-debut';
      case 'becs': return 'becs';
      case 'bills': return 'factures';
      case 'weather': return S.weather.value > 0 ? 'ete-chaud' : 'ete-pluie';
      case 'etape': return S.stop.kind;
      case 'foxvote': return 'vote';
      case 'foxroll': return S.foxRoll === null ? 'de' : S.foxGone ? 'renard-part' : 'renard-reste';
      case 'grand': return `${S.grand.kind}-choix`;
      case 'grandfin': return grandStep();
      case 'winter': return GUIDE.steps[`oeufs-${S.year}`] ? `oeufs-${S.year}` : 'oeufs';
      case 'end': return S.ranking.find((x) => x.who === pid()).wealth > S.ranking.find((x) => x.who === 'mamie').wealth ? 'fin-couac' : 'fin-mamie';
      default: return null;
    }
  }
  function speak() {
    const last = S.phase === 'reveal' && [...S.cards].reverse().find((c) => c.shown);
    const ids = S.lesson
      ? [...GUIDE.lessons[S.lesson][1].map((_, i) => `lecon-${S.lesson}-${i + 1}`), ...(GUIDE.real[S.lesson] ? [`lecon-${S.lesson}-vrai`] : [])]
      : last ? [`nouvelle-${newsId(last)}`] : [step()].filter(Boolean);
    Son.dit(ids.map((id) => `voix/${LANG}/${OWN[id] || id}`), { dans: S.lesson ? 0.4 : 1.2 });
  }

  // --- Les vidéos, à la demande.
  function playFilm() {
    const v = $('film').querySelector('video');
    $('film').querySelector('button').textContent = T.filmStop;
    $('film').hidden = false;
    Son.tais();
    Son.musique(null);
    v.onended = v.onerror = closeFilm;
    v.src = `video/${LANG}/${S.lesson}.mp4`;
    v.play().catch(() => {});
  }
  function closeFilm() {
    if ($('film').hidden) return;
    const v = $('film').querySelector('video');
    v.onended = v.onerror = null;
    v.pause();
    v.removeAttribute('src');
    v.load();
    $('film').hidden = true;
    music();
  }

  // --- Ce que la TV aurait montré, étape par étape.
  // Le classement, caché de l'automne à l'hiver pour garder le suspense, comme sur la TV.
  function board() {
    if (S.lesson || crazy() || !['spring', 'grand', 'grandfin', 'becs', 'market', 'bought', 'weather'].includes(S.phase) || S.year < 2) return '';
    return `<ol class="rangs" aria-label="${X.order}">${S.board.map((b) => `<li class="${b.who === pid() ? 'moi-meme' : ''}" style="--p:var(--${b.color})"><i>${1 + S.board.filter((o) => o.total > b.total).length}</i>${pawn(b.color)}<b>${money(b.total)}</b></li>`).join('')}</ol>`;
  }
  const holdings = (p) => ASSETS.filter((a) => p.shares[a]).map((a) => `<span class="lotine">${shopArt(a)}<b>${p.shares[a]}</b>${S.patrons[a] !== undefined && S.players[S.patrons[a]] === p ? thing('couronne') : ''}${(S.brevets[a] || []).map((i, k) => (S.players[i] === p ? INVENTIONS[a][k] : '')).join('')}</span>`).join('') + (p.bonds && p.bonds.length ? `<span class="lotine">${TOWN}<b>${p.bonds.length}</b></span>` : '') || `<small>${X.nobody}</small>`;
  const job = (p) => (T.trade[p.school] ? `<small>${T.trade[p.school][0]}</small>` : '');
  const sayings = () => S.talk.map((t) => {
    const said = t.shop === 'tous' ? X.talk[t.way > 0 ? 'allUp' : t.way < 0 ? 'allDown' : 'none'] : X.talk[t.way > 0 ? 'up' : 'down'](T.shop[t.shop]);
    return { ...t, said };
  });
  // Au marché : ce que racontent les canards qui ont une lettre, puis ce que chacun possède.
  function table() {
    const words = sayings().map((t) => `<div class="dire" style="--p:var(--${colorOf(t.who)})">${pawn(colorOf(t.who), 'malin')}<p><small>${X.says(label(t.who))}</small>${t.said}</p></div>`).join('');
    const own = S.year > 1 ? `<details id="table" class="planche table"><summary>${X.ownT}</summary>${rivals().concat(S.mamie ? [[S.mamie, 'mamie']] : []).map(([p, i]) => `<div class="avoir">${pawn(colorOf(i))}<b>${label(i)}${job(p)}</b><span>${holdings(p)}</span></div>`).join('')}</details>` : '';
    return (words ? `<div class="dires">${words}<small class="mot petit">${X.trust}</small></div>` : '') + own;
  }
  function lesson() {
    const [title, lines] = GUIDE.lessons[S.lesson];
    const film = FILMS.includes(S.lesson) ? `<button class="btn doux film" data-a="film"><i>▶</i>${T.filmSee}</button>` : '';
    return `${S.opening ? `<p class="mot petit">${T.opening(S.opening, S.openings)}</p>` : ''}<h1>${title}</h1><div class="schema l-${S.lesson}">${sketch(S.lesson, S.rules)}</div>${film}<div class="panneau planche rappel">${lines.map((l) => `<p>${l}</p>`).join('')}${GUIDE.real[S.lesson] ? `<p class="vrai">${GUIDE.real[S.lesson]}</p>` : ''}</div>${todo(btn(T.understood, 'ready'), S.opening ? btn(X.skipped, 'skipAll', 'doux') : '')}`;
  }
  function meet() {
    return panel(X.rivals, rivals().map(([p]) => `<div class="rival">${pawn(p.color, 'content')}<p><b>${esc(p.name)}</b>${T.trait[p.color]}</p></div>`).join('') + `<div class="rival">${pawn('mamie')}<p><b>${T.pawn.mamie}</b>${T.mamieIs}.</p></div>`);
  }
  function bought() {
    const what = (l) => [...Object.entries(l.buys).map(([a, n]) => `<span class="lotine">${shopArt(a)}<b class="up">+${n}</b></span>`), ...Object.entries(l.sells).map(([a, n]) => `<span class="lotine">${shopArt(a)}<b class="down">−${n}</b></span>`),
      l.school ? `<span class="lotine large">${tradeArt(l.school)}<b>${T.trade[l.school][0]}</b></span>` : '', l.brevet ? `<span class="lotine large">${INVENTIONS[l.brevet][S.brevets[l.brevet].lastIndexOf(l.who)]}<b>${T.brevet[l.brevet][S.brevets[l.brevet].lastIndexOf(l.who)]}</b></span>` : '', l.lend ? `<span class="lotine large">${TOWN}<b>${T.lentMine(l.lend)}</b></span>` : '', l.loan ? `<span class="lotine large">${BILL}<b>${T.loanT}</b></span>` : ''].join('');
    const crowns = S.crowned.filter((c) => c.to !== null).map((c) => `<div class="sacre">${thing('couronne')}${pawn(colorOf(c.to), 'content')}<b>${label(c.to)}</b>${shopArt(c.shop)}</div>`).join('');
    return `<h1>${X.boughtT}</h1>${panel('', S.log.map((l) => {
      const c = colorOf(l.who);
      const did = what(l);
      const words = VOICE[c] && l.who !== pid() ? `<q>${pickLine(VOICE[c][Object.keys(l.sells).length ? 'sell' : did ? 'buy' : 'rest'], l.who)}</q>` : '';
      return `<div class="achat">${pawn(c, 'content')}<div><b>${label(l.who)}</b><span>${did || `<small>${X.nothing}</small>`}</span>${words}</div></div>`;
    }).join(''))}${crowns ? panel(T.extra.patron[0], crowns) : ''}${todo(btn(T.next, 'ready'))}`;
  }
  function weather(p) {
    const w = S.weather;
    if (Date.now() < reel) return `<h1>${T.whatWeather}</h1><div class="panneau planche tirage">${sky(w.suns)}</div>`;
    const mine = p.shares.glacier * (w.to.glacier - w.from.glacier);
    return `<h1>${w.value > 0 ? T.hotT : T.rainT}</h1><div class="panneau planche tirage">${sky(w.suns, w.pick)}<div class="effet">${shopArt('glacier')}<s>${money(w.from.glacier)}</s><i class="vers"></i><b>${amount(w.to.glacier)}</b></div><p class="pour">${mine ? `${X.forYou} : <b class="${tone(mine)}">${change(mine)}</b>` : X.effect0}</p></div>${todo(btn(T.next, 'ready'))}`;
  }
  function news(p) {
    if (S.nextCard) return null; // à moi d'ouvrir ma lettre : phone.js s'en charge
    const seen = S.cards.filter((c) => c.shown);
    const c = seen[seen.length - 1];
    if (!c) return null;
    const mine = ASSETS.reduce((t, a) => t + p.shares[a] * (c.to[a] - c.from[a]), 0);
    const word = sayings().find((t) => t.who === c.owner);
    const from = c.owner === null ? (c.open ? T.asSaid : T.surprise) : c.owner === pid() ? X.mine : X.newsOf(label(c.owner));
    return `<h1>${from}</h1>${newsCard(c, `<p class="pour">${mine ? `${X.forYou} : <b class="${tone(mine)}">${change(mine)}</b>` : X.effect0}</p>`)}`
      + (word ? `<div class="dire verdict ${word.honest ? 'vrai' : 'faux'}" style="--p:var(--${colorOf(word.who)})">${pawn(colorOf(word.who), word.honest ? 'content' : 'malin')}<p><small>${word.honest ? X.truth : X.bluff}</small>${word.said}</p></div>` : '')
      + todo(btn(T.next, 'ready'));
  }
  function foxDie() {
    const said = rivals().map(([p, i]) => { const gone = p.vote === 'flee'; return `<div class="achat">${pawn(p.color, gone ? 'panique' : 'malin')}<div><b>${name(i)} ${gone ? X.fled : X.stayed}</b><q>${VOICE[p.color][gone ? 'flee' : 'stay']}</q></div></div>`; }).join('');
    if (S.foxRoll === null) return `<h1>${T.foxRollT}</h1>${pawn('renard', 'malin', 'vedette')}<p class="mot">${T.foxRollP}</p>${panel('', said)}${todo(btn(T.roll, 'foxroll'))}`;
    const id = S.foxGone ? 'renard-part' : 'renard-reste';
    return `<h1>${GUIDE.steps[id][0]}</h1><div class="le-de">${die(S.foxRoll)}</div>${pawn('renard', S.foxGone ? 'panique' : 'content', 'vedette')}<p class="mot">${GUIDE.steps[id][1]}</p>${todo(btn(T.next, 'ready'))}`;
  }
  // Ce que chacun raconte de la journée qu'il a lue, puis la vérité quand elle s'ouvre.
  const pitches = () => {
    const rows = S.pitch.map((t) => {
      const known = t.honest !== undefined;
      return `<div class="dire ${known ? `verdict ${t.honest ? 'vrai' : 'faux'}` : ''}" style="--p:var(--${colorOf(t.who)})">${pawn(colorOf(t.who), 'malin')}<p><small>${known ? `${label(t.who)} : ${t.honest ? X.truth : X.bluff}` : X.says(label(t.who))}</small>${X.pitch[t.mood](t.day + 1)}</p></div>`;
    }).join('');
    return rows && `<div class="dires">${rows}${S.phase === 'grand' ? `<small class="mot petit">${X.trust}</small>` : ''}</div>`;
  };
  // La folie et l'entrée en bourse : qui a fait quoi, puis ce que ça change pour moi.
  const doings = (did) => panel('', S.players.map((q, i) => `<div class="achat">${pawn(q.color, q.vote === 'yes' ? 'content' : 'malin')}<div><b>${label(i)} : ${did(q, i)}</b></div></div>`).join(''));
  function grandEnd(p) {
    const { kind, shop, crest, roll, to } = S.grand;
    if (kind === 'bourse') return ipoEnd() + doings((q, i) => T.ipoBet(S.grand.bets[i])) + pitches();
    const who = doings((q) => ({ yes: T.sells, no: T.keeps, none: T.noPart })[q.vote]);
    if (roll === null) return `<h1>${T.crazeRollT}</h1><div class="centre">${bubble(shopArt(shop))}</div><p class="mot">${T.crazeRollP}</p>${who}${todo(btn(T.roll, 'foxroll'))}`;
    const id = grandStep();
    const mine = p.vote === 'no' ? p.shares[shop] * (to[shop] - crest) : 0;
    const effect = p.vote === 'yes' ? `${T.soldL} : <b class="up">${change(p.net)}</b>` : mine ? `${X.forYou} : <b class="${tone(mine)}">${change(mine)}</b>` : X.effect0;
    return `<h1>${GUIDE.steps[id][0]}</h1><div class="le-de">${die(roll)}</div><div class="panneau planche tirage"><div class="effet">${shopArt(shop)}<s>${money(crest)}</s><i class="vers"></i><b>${amount(to[shop])}</b></div><p class="pour">${effect}</p></div><p class="mot">${GUIDE.steps[id][1]}</p>${who}${todo(btn(T.next, 'ready'))}`;
  }
  const pecks = () => `<h1>${T.becsT}</h1>${panel('', S.becs.map((e, k) => `<div class="achat coup" style="animation-delay:${0.2 + k * 0.7}s">${pawn(colorOf(e.by), e.ok ? 'content' : 'inquiet')}<div><b>${becLine(e, (i) => name(i))}</b></div>${e.shell ? UMBRELLA : e.to === null ? '' : pawn(colorOf(e.to), e.ok ? 'panique' : 'malin')}</div>`).join(''))}${todo(btn(T.next, 'ready'))}`;
  // Les factures des autres : personne n'est épargné, et on voit qui a dû vendre.
  const otherBills = () => {
    const rows = S.bills.filter((b) => b.who !== pid()).map((b) => `<div class="achat">${pawn(colorOf(b.who), b.forced ? 'inquiet' : 'malin')}<div><b>${label(b.who)} : ${T.bill[b.kind]} <span class="down">${change(-b.amount)}</span></b>${b.forced ? `<q>${T.billSold(soldText(b.sells))}</q>` : ''}</div></div>`).join('');
    return rows && panel('', rows);
  };
  // La fin de l'année : le classement se découvre du dernier au premier, puis mon compte.
  function yearEnd(p) {
    const n = S.board.length;
    const was = (b) => b.total - b.trend;
    const place = (b, of) => 1 + S.board.filter((o) => of(o) > of(b)).length;
    const rows = S.board.map((b, k) => {
      const now = place(b, (o) => o.total);
      const d = S.year === 1 ? 0 : place(b, was) - now; // la première année, personne n'avait encore de place
      return `<li class="marche ${now === 1 ? 'premier' : ''} ${b.who === pid() ? 'moi-meme' : ''}" style="--p:var(--${b.color});animation-delay:${0.5 + (n - 1 - k) * 0.6}s"><i>${now}</i>${pawn(b.color, d > 0 || now === 1 ? 'content' : d < 0 ? 'inquiet' : 'malin')}<b>${label(b.who)}<small class="${tone(d)}">${d > 0 ? `▲ ${d}` : d < 0 ? `▼ ${-d}` : ''}</small></b><span><strong>${amount(b.total)}</strong><small class="${tone(b.trend)}">${b.trend ? change(b.trend) : '0'}</small></span></li>`;
    }).join('');
    return `<h1>${T.ranksT(S.year)}</h1><ol class="echelle">${rows}</ol>${closing(p)}${todo(btn(S.year === S.years ? T.toEnd : S.year % 10 ? T.toYear(S.year + 1) : T.next, 'ready'))}`;
  }
  function race() {
    const all = [...S.players, { ...S.mamie, color: 'mamie' }];
    const top = Math.max(...all.flatMap((p) => p.history));
    const [W, H] = [340, 190];
    const x = (i) => 6 + ((W - 12) * i) / S.years;
    const y = (v) => H - 8 - ((H - 16) * v) / top;
    return `<svg class="course" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.chartAlt}">${[0, 0.5, 1].map((k) => `<path d="M0 ${y(top * k)}H${W}" stroke="#d9b57a"/>`).join('')}${all.map((p) => `<polyline points="${p.history.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${TINT[p.color]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"${p.color === 'mamie' ? ' stroke-dasharray="2 8"' : ''}/>`).join('')}</svg>`;
  }
  function end(p) {
    const mine = S.ranking.find((x) => x.who === pid()).wealth;
    const granny = S.ranking.find((x) => x.who === 'mamie').wealth;
    const place = 1 + S.ranking.filter((x) => x.wealth > mine).length;
    const people = S.ranking.filter((x) => x.who !== 'mamie');
    const first = people.every((x) => x.wealth <= mine);
    const tie = first && people.some((x) => x.who !== pid() && x.wealth === mine);
    const grand = first && !tie && mine > granny;
    const h1 = grand ? T.endWin : tie ? T.endTie : first ? T.endFirst : T.endRank(place, S.ranking.length);
    const why = mine > granny ? '' : p.flights ? T.whyFled(esc(p.name)) : p.fees >= 50 ? T.whyFees(esc(p.name), couacs(p.fees)) : T.whyMix;
    const rows = S.ranking.map((r) => {
      const h = S.honesty && S.honesty[r.who];
      return `<li class="marche pose ${r.who === pid() ? 'moi-meme' : ''}" style="--p:var(--${r.color})"><i>${1 + S.ranking.filter((o) => o.wealth > r.wealth).length}</i>${pawn(r.color, r.who === S.ranking[0].who ? 'content' : 'malin')}<b>${label(r.who)}${h ? `<small>${X.honest(h.bluffs, h.said)}</small>` : ''}</b><span><strong>${amount(r.wealth)}</strong></span></li>`;
    }).join('');
    return `<h1>${h1}</h1><div class="panneau planche resultat">${grand ? thing('couronne', 'couronne') : ''}${pawn(p.color, first ? 'content' : 'malin')}<p>${T.myWealth}</p><strong>${amount(mine)}</strong><p>${T.vsMamie(mine - granny)}</p></div><ol class="echelle">${rows}</ol>${panel(T.chart.replace('Votre', 'Ta'), race())}${why ? panel(T.mamieIs, `<p>${why}</p>`) : ''}<p class="mot">${T.endAsk}</p>${choice.fresh ? `<p class="mot petit neuve">${X.unlock(T.extra[choice.fresh][0])}</p>` : ''}${foot(`<a class="btn" href="/solo">${X.again}</a>`)}`;
  }

  function screen(p) {
    if (S.lesson) return lesson();
    switch (S.phase) {
      case 'spring': return S.year === 1 && !p.ready ? spring(p).replace('<div class="prevision', `${meet()}<div class="prevision`) : null;
      case 'becs': return pecks();
      case 'bought': return bought();
      case 'weather': return weather(p);
      case 'reveal': return news(p);
      case 'foxroll': return foxDie();
      case 'grand': return S.grand.kind === 'bourse' ? grand(p).replace('<h2 class="titre-becs">', `${pitches()}<h2 class="titre-becs">`) : null;
      case 'grandfin': return grandEnd(p);
      case 'bills': return bills(p) + otherBills();
      case 'closing': return yearEnd(p);
      case 'end': return end(p);
      default: return null;
    }
  }
  const tools = () => `<div class="sons">${['bruits', 'musique', 'voix'].map((k) => `<button class="son" data-a="regle" data-k="${k}" aria-pressed="${Son.reglages[k] > 0}">${SPEAKER}${X.sound[k]}</button>`).join('')}</div>${S.phase === 'end' ? '' : `<a class="son" href="${modeUrl('solo')}">${X.quit}</a>`}<div class="enbas">${langButton()}</div>`;

  // Les boutons propres au solo. Répond vrai quand le geste est traité ici.
  function click(a, k) {
    if (a === 'regle') { Son.regle(k, Son.reglages[k] ? 0 : 2); Son.joue('toc'); render(); return true; }
    if (a === 'film') { playFilm(); return true; }
    if (a === 'filmStop') { closeFilm(); return true; }
    if (a === 'skipAll') { act({ type: 'skip', host: game && game.host }); return true; }
    if (a === 'ready' && S && S.lesson && !known.includes(S.lesson)) { known.push(S.lesson); keep('appris', known); return false; }
    if (code) return false;
    if (a === 'lang') { keep('choix', { ...choice, name: form.name }); return false; }
    Son.joue('toc');
    if (a === 'color') choice.color = k;
    else if (a === 'level') choice.level = k;
    else if (a === 'years') choice.years = Number(k);
    else if (a === 'extra') { choice.extras = EXTRAS.filter((e) => choice.extras.includes(e) !== (e === k)); choice.fresh = choice.fresh === k ? null : choice.fresh; }
    else if (a === 'relearn') { known = []; keep('appris', known); toast(X.replayed, true); }
    else if (a === 'solo') { start(); return true; }
    keep('choix', choice);
    home();
    return true;
  }

  return { home, lost, receive, screen, board, table, tools, click };
})();
