'use strict';
// Le son, commun à la TV et aux téléphones : les fichiers de son/, joués par Web Audio.
// Safari et Chrome se taisent tant que personne n'a touché l'écran : `reveille` est appelé à chaque geste.
const Son = (() => {
  // Durée exacte de chaque boucle, en secondes (écrite par outils/son/musiques.py). Le fichier est
  // un peu plus long : sa résonance recouvre la reprise, qui ne s'entend donc pas.
  const BOUCLES = { accueil: 65.0847, printemps: 29.0909, ete: 38.4, marche: 71.1111, automne: 41.7391, renard: 32, hiver: 51.4286, victoire: 45.7143, mamie: 38.4 };
  const FORCE = [0, 0.4, 1]; // coupé, doux, fort
  const reglages = { musique: 2, bruits: 2, voix: 2 };
  try { Object.assign(reglages, JSON.parse(localStorage.getItem('couac:son'))); } catch { /* stockage indisponible */ }

  let ctx = null;
  let bus; // { musique, parole, creux, bruits, voix }
  let onChange = () => {};
  const sons = new Map(); // nom -> promesse de son décodé
  const pret = new Map(); // nom -> son décodé, pour partir sans attendre
  let voulue = { nom: null };
  let enCours = null; // { nom, gain, sources, suivante, duree, vitesse }

  function ouvre() {
    if (ctx) return true;
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (!Contexte) return false;
    try {
      // Sur iPhone : le bouton silencieux coupe le jeu, et la musique de quelqu'un d'autre continue.
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    } catch { /* réglage absent */ }
    try { ctx = new Contexte(); } catch { return false; }
    const limite = ctx.createDynamicsCompressor();
    Object.entries({ threshold: -10, knee: 8, ratio: 8, attack: 0.004, release: 0.2 }).forEach(([k, v]) => { limite[k].value = v; });
    limite.connect(ctx.destination);
    const noeud = (vers) => { const g = ctx.createGain(); g.connect(vers); return g; };
    const musique = noeud(limite);
    const parole = noeud(musique); // baisse tant que le guide parle
    bus = { musique, parole, creux: noeud(parole), bruits: noeud(limite), voix: noeud(limite) };
    bus.musique.gain.value = 0.8 * FORCE[reglages.musique];
    bus.bruits.gain.value = FORCE[reglages.bruits];
    bus.voix.gain.value = FORCE[reglages.voix];
    ctx.addEventListener('statechange', () => { if (actif()) rejoins(); onChange(); });
    return true;
  }
  const actif = () => Boolean(ctx) && ctx.state === 'running';
  const muet = () => !reglages.musique && !reglages.bruits && !reglages.voix;
  function reveille() {
    if (ouvre() && !actif()) ctx.resume().catch(() => {});
  }

  function charge(nom) {
    if (!sons.has(nom)) {
      sons.set(nom, fetch(`son/${nom}.mp3`)
        .then((r) => { if (!r.ok) throw new Error(nom); return r.arrayBuffer(); })
        .then((b) => ctx.decodeAudioData(b))
        .then((b) => { pret.set(nom, b); return b; })
        .catch(() => { sons.delete(nom); return null; })); // on réessaiera la prochaine fois
    }
    return sons.get(nom);
  }

  // Joue un bruitage. `dans` : délai en secondes ; `creux` : la musique s'efface pendant ce temps.
  function joue(nom, { dans = 0, volume = 1, vitesse = 1, cote = 0, creux = 0 } = {}) {
    if (!actif() || !reglages.bruits) return;
    const t = ctx.currentTime + dans;
    const pars = (son) => {
      // Arrivé trop tard, un son n'a plus de sens : mieux vaut le silence.
      if (!son || !actif() || ctx.currentTime > t + 0.4) return;
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      s.buffer = son;
      s.playbackRate.value = vitesse;
      g.gain.value = volume;
      s.connect(g);
      let sortie = g;
      if (cote && ctx.createStereoPanner) { sortie = ctx.createStereoPanner(); sortie.pan.value = cote; g.connect(sortie); }
      sortie.connect(bus.bruits);
      s.start(Math.max(t, ctx.currentTime));
    };
    if (pret.has(nom)) pars(pret.get(nom)); else charge(nom).then(pars);
    if (creux) efface(t, creux);
  }
  function efface(t, duree) {
    const g = bus.creux.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setTargetAtTime(0.25, t, 0.08);
    g.setTargetAtTime(1, t + duree, 0.5);
  }

  // --- La voix du guide : une phrase après l'autre, la musique baisse dessous.
  let phrase = null; // celle qu'on entend, ou qu'on attend
  function dit(noms, { dans = 0 } = {}) {
    tais();
    const [nom, ...suite] = [].concat(noms);
    if (!nom || !actif() || !reglages.voix) return;
    const p = { debut: ctx.currentTime + dans };
    phrase = p;
    charge(nom).then((son) => {
      sons.delete(nom); pret.delete(nom); // on ne garde pas des minutes de parole en mémoire
      if (phrase !== p) return;
      if (!son || !actif()) { phrase = null; if (suite.length) dit(suite); else onChange(); return; }
      const t = Math.max(p.debut, ctx.currentTime);
      p.source = ctx.createBufferSource();
      p.gain = ctx.createGain();
      p.source.buffer = son;
      p.source.connect(p.gain).connect(bus.voix);
      p.source.onended = () => { if (phrase !== p) return; if (suite.length) dit(suite, { dans: 0.35 }); else tais(); };
      p.source.start(t);
      bus.parole.gain.setTargetAtTime(0.22, Math.max(ctx.currentTime, t - 0.25), 0.1);
      onChange();
    });
  }
  function tais() {
    const p = phrase;
    phrase = null;
    if (!p || !p.source) return;
    p.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    try { p.source.stop(ctx.currentTime + 0.2); } catch { /* déjà finie */ }
    bus.parole.gain.cancelScheduledValues(ctx.currentTime);
    bus.parole.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
    onChange();
  }

  // --- Musique : une seule à la fois, en fondu.
  function musique(nom, { dans = 0, volume = 1, vitesse = 1 } = {}) {
    if (voulue.nom === nom && voulue.vitesse === vitesse) return;
    voulue = { nom, volume, vitesse, des: Date.now() + dans * 1000 };
    if (actif()) rejoins();
  }
  function eteins(m, duree = 0.9) {
    m.gain.gain.setTargetAtTime(0, ctx.currentTime, duree / 4);
    m.sources.forEach((s) => { try { s.stop(ctx.currentTime + duree * 2); } catch { /* déjà finie */ } });
  }
  async function rejoins() {
    const v = voulue;
    if (enCours && enCours.voulue === v) return;
    if (enCours) { eteins(enCours); enCours = null; }
    if (!v.nom || !reglages.musique) return;
    const son = await charge(`m-${v.nom}`);
    if (!son || v !== voulue || !actif() || !reglages.musique || (enCours && enCours.voulue === v)) return;
    const gain = ctx.createGain();
    gain.gain.value = v.volume;
    gain.connect(bus.creux);
    enCours = { voulue: v, gain, son, sources: [], duree: BOUCLES[v.nom] / v.vitesse, suivante: ctx.currentTime + 0.05 + Math.max(0, (v.des - Date.now()) / 1000) };
    // Une musique décodée pèse lourd : on ne garde que celle qui joue, le reste se relit sur place.
    for (const n of sons.keys()) if (n.startsWith('m-') && n !== `m-${v.nom}`) { sons.delete(n); pret.delete(n); }
    enchaine();
  }
  // Le tour suivant est programmé d'avance, à l'instant exact où la boucle se termine.
  function enchaine() {
    const m = enCours;
    if (!m || !actif()) return;
    while (m.suivante < ctx.currentTime + 4) {
      const s = ctx.createBufferSource();
      s.buffer = m.son;
      s.playbackRate.value = m.voulue.vitesse;
      s.connect(m.gain);
      s.start(m.suivante);
      s.onended = () => { m.sources = m.sources.filter((x) => x !== s); };
      m.sources.push(s);
      m.suivante += m.duree;
    }
  }
  setInterval(enchaine, 1000);

  function regle(quoi, valeur) {
    reglages[quoi] = valeur;
    try { localStorage.setItem('couac:son', JSON.stringify(reglages)); } catch { /* idem */ }
    if (ctx) {
      const niveau = FORCE[valeur] * (quoi === 'musique' ? 0.8 : 1);
      bus[quoi].gain.setTargetAtTime(niveau, ctx.currentTime, 0.05);
      if (quoi === 'musique') {
        if (!valeur && enCours) { eteins(enCours, 0.3); enCours = null; } else if (actif()) rejoins();
      }
    }
    if (quoi === 'voix' && !valeur) tais();
    onChange();
  }

  for (const geste of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(geste, reveille, true);
  // Un appel ou un passage en arrière-plan suspend le son : on le reprend au retour.
  document.addEventListener('visibilitychange', () => { if (ctx && !document.hidden && !actif()) reveille(); });

  return {
    joue, dit, tais, musique, regle, reglages, actif, muet, reveille,
    // Prépare des bruitages d'avance. Tente aussi de démarrer sans geste, si le navigateur le permet.
    prepare(noms) { if (ouvre()) noms.forEach(charge); },
    surChangement(f) { onChange = f; },
    // Pour les tests : ce qui sort vraiment.
    get etat() { return { musique: enCours && enCours.voulue.nom, parle: Boolean(phrase), ctx, sortie: bus }; },
  };
})();
