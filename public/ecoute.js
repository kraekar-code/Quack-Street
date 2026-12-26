'use strict';
{
  const canards = [['bivouac', 'Bivouac'], ['rafale', 'Rafale'], ['mamie', 'Mamie'], ['cire', 'Ciré'], ['volt', 'Volt']];
  // [son, titre, ce que c'est, image]
  const nouvelle = (id, titre, texte) => [`n-${id}`, titre, texte, `nouvelles/${id}`];
  const rubriques = [
    ['Les musiques', 'Le même petit air change de costume à chaque moment clé.', '', [
      ['m-accueil', 'L’accueil', 'Le kiosque à musique, pendant que chacun scanne le QR code', 'mare/printemps'],
      ['m-printemps', 'Printemps, jour de paie', 'Flûte et tambourin', 'nouvelles/grand-soleil'],
      ['m-ete', 'Été, on bluffe', 'À pas de loup, avec des claquements de doigts', 'mare/ete'],
      ['m-marche', 'Le marché', 'Une bossa calme pour réfléchir', 'nouvelles/file-attente'],
      ['m-automne', 'Automne, les nouvelles', 'Le suspense', 'mare/automne'],
      ['m-renard', 'Le tango du renard', 'Tant qu’il rôde et pendant le vote', 'nouvelles/renard'],
      ['m-hiver', 'Hiver', 'La boîte à musique sous la neige', 'mare/hiver'],
      ['m-victoire', 'Grand Couac !', 'Si un joueur bat Mamie Colvert', 'nouvelles/baguette-or'],
      ['m-mamie', 'La valse de Mamie', 'Si elle reste la plus riche', 'personnages/mamie-content']]],
    ['Les moments clés', 'Un signal court ouvre chaque étape de l’année.', '', [
      ['depart', 'La partie commence'], ['s-printemps', 'Le printemps arrive'], ['s-ete', 'L’été arrive'], ['s-automne', 'L’automne arrive'], ['s-hiver', 'L’hiver arrive'],
      ['derniere', 'Dernière année', 'Les timbales, puis tout joue un peu plus vite'], ['fanfare-couac', 'Grand Couac', 'Victoire contre Mamie'], ['fanfare-gagne', 'Gagné, mais...', 'Mamie a le dernier mot']]],
    ['Le renard', 'On doit le reconnaître avant de le voir.', '', [
      ['renard-arrive', 'Il arrive', 'Suivi du vote'], ['renard-rode', 'Il rôde encore'], ['bulletin', 'Un vote tombe', 'Le même son pour rester ou partir'], ['envol', 'Des canards s’envolent'], ['courage', 'Personne n’a paniqué'], ['renard-part', 'Il s’en va'], ['renard-reste', 'Il reste']]],
    ['Les nouvelles', 'Une petite scène, puis son effet : le marimba monte, le basson descend, et plus la phrase est longue, plus le prix bouge.', 'nouv', [
      nouvelle('bon-vent', 'Bon vent', 'Moulin +10'), nouvelle('grosse-commande', 'Grosse commande', 'Moulin +20'), nouvelle('pas-de-vent', 'Pas de vent', 'Moulin −10'), nouvelle('meule-cassee', 'Meule cassée', 'Moulin −20'),
      nouvelle('file-attente', 'File d’attente', 'Boulangerie +20'), nouvelle('baguette-or', 'Baguette d’or', 'Boulangerie +30'), nouvelle('four-panne', 'Four en panne', 'Boulangerie −20'), nouvelle('pain-brule', 'Pain brûlé', 'Boulangerie −30'),
      nouvelle('canicule', 'Canicule', 'Glacier +40'), nouvelle('parfum-vedette', 'Parfum vedette', 'Glacier +30'), nouvelle('ete-pluvieux', 'Été pluvieux', 'Glacier −30'), nouvelle('tout-fondu', 'Tout a fondu', 'Glacier −40'),
      nouvelle('grand-soleil', 'Grand soleil', 'Les trois +20'), nouvelle('coin-coin', 'Coin-coin inutile', 'Aucun effet')]],
    ['L’argent, l’hiver et les petits gestes', 'Très courts, parce qu’on les entendra souvent.', 'nouv', [
      ['paie', 'La paie'], ['achat', 'Un achat'], ['vente', 'Une vente'], ['passe', 'Je passe'], ['de', 'Le dé'], ['oeuf', 'Un œuf', 'De plus en plus aigu quand il y en a plusieurs'], ['croque', 'La nourriture'], ['tuile', 'La tuile !'],
      ['plouf', 'Un joueur plonge'], ['pret', 'Un joueur est prêt'], ['tic', 'Dernières secondes'], ['gong', 'Temps écoulé']]],
    ['Sur les téléphones', 'Discrets, et identiques quel que soit le choix : rien ne trahit une nouvelle ou un vote.', 'nouv', [
      ['tour', 'C’est à toi'], ['toc', 'Un bouton'], ['valide', 'C’est validé'], ['erreur', 'Impossible'], ['des', 'Je lance le dé']]],
  ];
  const $ = (id) => document.getElementById(id);
  $('canards').innerHTML = canards.map(([id, nom]) => `<button data-s="couac-${id}"><img src="art/personnages/${id}-content.webp" alt=""><b class="planche">${nom}</b></button>`).join('');
  $('liste').innerHTML = rubriques.map(([titre, texte, cls, sons]) => `<section><h2>${titre}</h2><p>${texte}</p><div class="grille ${cls}">${sons.map(([s, t, d = '', i]) => `<button class="planche ${i && i.startsWith('perso') ? 'pionne' : ''}" data-s="${s}" ${s.startsWith('m-') ? 'aria-pressed="false"' : ''}>${i ? `<img src="art/${i}.webp" alt="" loading="lazy">` : ''}<span><b>${t}</b>${d && `<small>${d}</small>`}</span></button>`).join('')}</div></section>`).join('');
  let joue = null;
  const montre = () => {
    document.querySelectorAll('[aria-pressed]').forEach((b) => { const on = b.dataset.s === joue; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('stop').hidden = !joue;
  };
  const musique = (s) => { joue = s; Son.musique(s && s.slice(2)); montre(); };
  $('stop').addEventListener('click', () => musique(null));
  let attend = null; // premier geste : le navigateur met un instant à ouvrir le son
  Son.surChangement(() => { if (Son.actif() && attend) { const s = attend; attend = null; Son.joue(s); } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]');
    if (!b) return;
    const s = b.dataset.s;
    if (Son.muet() || !Son.reglages.bruits || !Son.reglages.musique) { Son.regle('bruits', 2); Son.regle('musique', 2); }
    if (s.startsWith('m-')) musique(joue === s ? null : s);
    else if (Son.actif()) Son.joue(s, { creux: joue ? 2 : 0 });
    else attend = s;
  });
  Son.prepare([...document.querySelectorAll('[data-s]')].map((b) => b.dataset.s).filter((s) => !s.startsWith('m-')));
}
