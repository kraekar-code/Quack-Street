'use strict';
// Tous les textes affichés, en français (par défaut) et en anglais.
// La langue vient de l'adresse (?lang=en) ou du dernier choix fait sur la TV.
const LANG = (() => {
  const asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'en' || asked === 'fr') return asked;
  try { return localStorage.getItem('couac:lang') === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
})();
document.documentElement.lang = LANG;

const NB = '\u00a0';
const money = (n) => String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, NB);
const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + money(n);
// La monnaie de la mare : la pièce à côté d'un chiffre, le mot dans une phrase.
const UNIT = LANG === 'en' ? 'Quacks' : 'Couacs';
const COIN = `<couac-or role="img" aria-label="${UNIT}"></couac-or>`;
const amount = (n) => money(n) + COIN;
const change = (n) => signed(n) + COIN;
const couacs = (n) => `${money(n)}${NB}${UNIT}`;
const s = (n) => (n > 1 ? 's' : '');
// Les montants qui doublent tous les dix ans : « {steal} » devient le montant du moment.
const fill = (t) => t.replace(/\{(\w+)\}/g, (_, k) => money(S.rules[k]));

const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';

const FR = {
  game: 'Couac Street', tagline: 'Qui battra Mamie Colvert ?',
  alone: 'Jouer seul', pitch: 'Des canards, des commerces et un renard.',
  shop: { moulin: 'Moulin', boulangerie: 'Boulangerie', glacier: 'Glacier', panier: 'Grand Panier' },
  becs: {
    vol: ['Pickpocket', 'Prends {steal} Couacs à un joueur.'], longuevue: ['Longue-vue', 'Lis la nouvelle secrète d’un joueur.'],
    rachat: ['Offre forcée', 'Achète une part à un joueur, au prix du jour.'], rumeur: ['Fausse rumeur', 'Fais baisser un commerce de 20.'],
    cadeau: ['Coup de chance', 'Reçois {gift} Couacs.'], parapluie: ['Parapluie', 'Bloque tout seul le prochain coup contre toi.'],
  },
  becDid: {
    vol: (a, b, n) => `${a} chipe ${n} à ${b}`, longuevue: (a, b) => `${a} lit le secret de ${b}`, rachat: (a, b, n, x) => `${a} rachète une part à ${b} (${x}) pour ${n}`,
    rumeur: (a, b, n, x) => `${a} lance une rumeur sur : ${x}`, cadeau: (a, b, n) => `${a} a de la chance et reçoit ${n}`,
  },
  becShell: (a, b) => `${a} vise ${b}, mais son parapluie bloque le coup !`, becLate: (a) => `${a} arrive trop tard et garde sa carte`,
  becsT: 'Coups de bec', myBecs: 'Tes coups de bec', keepBecs: 'Je garde mes cartes', noBec: 'Continuer', playBec: 'Je joue ce coup', aim: 'Qui veux-tu viser ?', whichShop: 'Quel commerce ?', auto: 'se joue tout seul',
  safe: 'dernier : intouchable', noSecretToRead: 'pas de secret', noShares: 'aucune part', tooDear: 'trop cher', spied: (n) => `Le secret de ${n}`,
  boss: 'Tu es le patron', bossSoon: 'De quoi passer patron !', bossNeed: (n, w, k) => `Encore ${n} part${s(n)} pour devenir patron${w ? ` (${w} en a ${k})` : ''}`, goldEgg: 'Un œuf d’or, parce que tu es le patron',
  school: 'Métier', schoolT: 'Apprendre un métier', schoolS: (n) => `Salaire +${n} chaque année`, schoolP: (n) => `Un seul métier par partie. D’ici la fin, ton salaire te rapportera ${n} de plus.`, enrolled: 'Tu apprends', taken: 'déjà pris',
  trade: {
    journaliste: ['Journaliste', 'Tu lis une lettre secrète de plus chaque année.'], meteo: ['Météorologue', 'Ta météo personnelle a raison 5 fois sur 6.'],
    negociant: ['Négociant', 'Tu vends tes parts sans frais.'], fermier: ['Fermier', 'Tu ramasses un œuf de plus par commerce.'],
  },
  mySky: { chaud: 'Ton avis : il fera chaud', pluie: 'Ton avis : il va pleuvoir' }, mySkyS: (n) => `juste ${n} fois sur 6`,
  loanT: 'Emprunter', loanS: (n) => `Tu reçois ${n} tout de suite`, loanP: (n, y) => `À rendre : ${n}, à la fin de l’automne de l’année ${y}.`, borrow: 'Emprunter', borrowed: 'Emprunt prévu', debt: (n, y) => `Tu dois ${n}, à rendre à la fin de l’automne de l’année ${y}`, yearShort: (y) => `année ${y}`,
  billsT: 'À payer !', bill: { toit: 'Le toit du nid fuit', barque: 'La barque a coulé', docteur: 'Visite chez le docteur Plume', vitre: 'Une vitre est cassée', emprunt: 'L’emprunt est à rendre' },
  billPaid: 'payé', billSold: (t) => `vend en urgence : ${t}`, billShort: (n) => `n’a plus rien : le reste est oublié, ${n} payés`, billWait: 'choisit quoi vendre…',
  mustSell: (n) => `Il te manque ${n}`, mustSellP: (n) => `Choisis des parts à vendre. Dans l’urgence, chaque part vendue coûte ${n} de frais, et jamais plus de la moitié de son prix.`, payNow: 'Vendre et payer', stillMissing: (n) => `Encore ${n} à trouver`, noBill: 'Rien à payer pour toi', someoneSells: (n) => `${n} choisit quoi vendre.`,
  accGold: 'Œufs d’or de patron', accBecs: 'Coups de bec', accSchool: 'Métier', accBlow: 'Coups durs', accInterest: 'Prix de l’emprunt', accBills: 'Coups durs et emprunt', accEggsAll: 'Œufs ramassés', accBetween: 'Entre joueurs',
  extras: 'Nouveautés', extrasT: 'Que voulez-vous ajouter ?', extrasP: 'Une nouveauté de plus à chaque partie, c’est le mieux pour apprendre.', fresh: 'Nouveau !',
  extra: { patron: ['Les patrons', 'Qui a le plus de parts dirige le commerce et gagne un œuf d’or.'], becs: ['Les coups de bec', 'Une carte chaque printemps, à jouer contre les autres.'], metiers: ['Les métiers', 'Un métier unique : un meilleur salaire et un petit pouvoir.'], durs: ['Les coups durs', 'Une facture surprise : sans assez d’argent, il faut vendre.'], emprunt: ['L’emprunt', 'De l’argent tout de suite, à rendre plus cher trois ans après.'] },
  tellRanks: 'La récolte de l’année, puis le classement...', tellHarvest: 'La récolte de l’année...', veiled: 'surprise cet hiver', harvestYear: (y) => `La récolte de l’année ${y}`, accStand: 'Le Glacier', accCosts: 'Dépenses', accGoldAll: 'Œufs d’or', accYear: 'En tout, cette année', ranksT: (y) => `Classement, année ${y}`, passes: (n) => `dépasse ${n}`, newLead: 'prend la tête !', keepsLead: 'reste en tête', seeHarvest: 'Revoir la récolte', seeRanks: 'Voir le classement', lead: 'Et en tête...',
  lengthT: 'Durée', length: (n) => `${n} ans`, lengthS: { 10: 'environ 10 à 15 min', 20: 'environ 20 à 30 min', 30: 'environ 30 à 45 min' },
  buyMax: (n) => `Max (${n})`, sellAll: (n) => `Tout (${n})`, five: '+ 5', five0: '− 5',
  stop: { dixans: (y) => `${y} ans déjà !`, division: () => 'Une part en devient deux' }, doubles: 'Tout ceci double', oneShare: '1 part', twoShares: '2 parts', splitP: 'Ta fortune ne change pas.', splitYou: (n, a) => `Tu as maintenant ${n} parts : ${a}`, blowT: 'Coups durs', splitEggs: 'et deux fois plus d’œufs',
  kPay: 'on paie', kRush: 'vente en urgence', kNow: 'tout de suite', kLater: (n) => `${n} ans après`, kMost: 'le plus de parts',
  titleGold: (n) => `Grand patron : ${n} œuf${s(n)} d’or`, titleBec: (n) => `Roi du coup de bec : ${n} coup${s(n)}`,
  risk: { moulin: 'Prudent', boulangerie: 'Équilibrée', glacier: 'Ambitieux', panier: 'Mélange des trois' },
  pawn: { bivouac: 'Bivouac', rafale: 'Rafale', cire: 'Ciré', volt: 'Volt', mamie: 'Mamie Colvert' },
  trait: {
    bivouac: 'Calcule si sa réserve suffira pour l’hiver.', rafale: 'Prend le vent avant de miser.',
    cire: 'Trouve toujours une raison de sourire sous la pluie.', volt: 'Déjà prêt à bondir avant la fin de la phrase.',
  },
  season: { printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver' },
  year: (y, n) => `Année ${y} sur ${n}`,
  menu: 'Menu', free: 'libre', noShare: 'aucune part', shares: (n) => `${n} part${s(n)}`, bought: (n, all) => (n === all ? `achetée${s(n)} cette année` : `dont ${n} cette année`), sold: (n) => `${n} vendue${s(n)} cette année`, perYear: 'par an', sharePrice: 'prix d’une part', force: 'Passer', space: 'espace',
  up: 'hausse', down: 'baisse',
  // Accueil
  scan: 'Scannez pour jouer', wifi: 'Avec chaque téléphone, sur le même Wi-Fi', start: 'Commencer la partie', players: 'De 2 à 4 joueurs',
  // Écran TV
  steps: ['Paie et météo', 'Achats', 'Nouvelles', 'Œufs et bilan'],
  seasonDo: { printemps: 'La paie tombe, et la météo de l’été', ete: 'On achète, puis le soleil ou la pluie', automne: 'Les nouvelles font bouger les prix', hiver: 'On ramasse les œufs, et on compte' },
  forecastT: 'La météo de l’été', outlook: { 1: 'Presque sûrement pluvieux', 2: 'Sans doute pluvieux', 4: 'Sans doute chaud', 5: 'Sans doute très chaud' }, odds: (n) => `${n} chance${s(n)} sur 6 qu’il fasse chaud`, ifHot: 's’il fait chaud', ifRain: 's’il pleut', whatWeather: 'Quel temps a-t-il fait cet été ?', hotT: 'Il a fait chaud !', rainT: 'Il a plu !', weather: 'Météo', announced: 'Pour cet automne, juste après vos achats', now: 'Ça arrive maintenant !', asSaid: 'Comme annoncé', surprise: 'Surprise !', newsWhen: 'Cet automne, après les achats', newsCount: (i, n) => `Nouvelle ${i} sur ${n}`,
  showT: (n) => `${n}, montre ta nouvelle !`, mysteryT: 'Une nouvelle mystère', nextNewsT: 'Nouvelle suivante', showP: 'Touchez « Révéler » sur votre écran.', readT: 'Prenez le temps de lire', readP: 'Touchez « C’est lu » sur votre écran.', readBtn: 'C’est lu', fortune: 'Fortune', fortuneIs: '= argent + parts', fox: 'Renard', closeT: (y) => `Fin de l’année ${y}`, newYear: (y) => `Année ${y}`, salary: 'Salaire', stake: 'Départ', accStart: 'Au début de l’année', accPrices: 'Mes parts ont changé de prix', accPricesAll: 'Prix des parts', accWeather: 'L’été au Glacier', accGrowth: 'Le Glacier s’agrandit', accAll: 'toutes les parts comptées', newCart: 'un chariot de plus', noCart: 'pas de nouveau chariot', standT: 'L’année du Glacier', standOne: 'pour une part', standEnd: 'Prix maintenant', standShares: (n) => `${n} part${s(n)} du Glacier`, gazette: 'La Gazette de la mare', perShare: 'par part', yours: (n) => `Pour toi : ${n}`, holdersT: 'Nouvelles secrètes', holders: 'À découvrir cet automne, juste après vos achats', publicT: 'Nouvelle publique', noSecret: (n) => `Cette année, ${n} : une nouvelle secrète chacun.`, mamieIs: 'Mamie, c’est tout le marché', mamieDid: 'Chaque année, elle a acheté un peu des trois commerces, sans jamais vendre. Dans la vraie vie, cela s’appelle un fonds indiciel.', whyFees: (n, v) => `${n} a payé ${v} de frais en vendant. Mamie, rien.`, whyFled: (n) => `${n} a tout vendu devant le renard. Mamie a attendu.`, whyMix: 'Personne ne devine toutes les nouvelles. Avoir un peu de tout protège des mauvaises surprises.', accEggs: 'Œufs pondus', accFees: 'Frais de vente', accGifts: 'Échanges entre joueurs', accEnd: 'Fortune à la fin de l’année', toYear: (y) => `Passer à l’année ${y}`, toEnd: 'Voir le résultat final', before: 'Nouvelle précédente', after: 'Suivante', newsOf: (n) => `La nouvelle de ${n}`, noEffect: 'Aucun effet',
  opening: (i, n) => `Didacticiel, ${i} sur ${n}`, skipAll: 'Passer le didacticiel', filmSee: 'Voir la vidéo', filmAgain: 'Revoir la vidéo', filmStop: 'Passer la vidéo', understoodT: 'Tout le monde a compris ?', understoodP: 'Touchez « J’ai compris » sur votre écran.', stays: 'Je reste', flees: 'Je m’envole !',
  mamieBuys: (n) => `Moi, je prends ${n} Grand${s(n)} Panier${s(n)}.`, pickThem: 'Ramassez-les sur votre écran !', harvestEnds: (n) => `Encore ${n} seconde${s(n)} pour ramasser. Les œufs oubliés sont comptés quand même.`,
  guideOn: (on) => `Explications : ${on ? 'oui' : 'non'}`,
  // Légendes des schémas
  k300: (n) => `${couacs(n)} chacun`, kInvest: 'on investit', kRichest: 'le plus riche gagne', kBuy: 'vous achetez 1 part', kWorthMore: 'elle vaut plus', kWorthLess: 'elle vaut moins', kOr: 'ou',
  kSame: 'même salaire que vous', kNever: 'elle ne vend jamais', kBeat: 'essayez de la battre', kGood: 'bonne nouvelle', kBad: 'mauvaise nouvelle', kEgg: 'chaque hiver', kGrows: 'après une bonne année', kAlone: 'toi seul la connais', kBluff: 'garde-la, ou bluffe', kChoose: 'achète ou vends', kAll: 'tous les prix', kStay: 'rester', kFlee: 'tout vendre', kDie: 'de 1 à 4, il part',
  // Fin de partie
  grand: 'Grand Couac !', and: ' et ', wins: (n, many) => (many ? `${n} gagnent ensemble` : `${n} gagne la partie`), beatsMamie: (n, d, many) => `${n} ${many ? 'battent' : 'bat'} Mamie Colvert de ${d}.`,
  mamieWins: (n, d) => (d ? `Mais Mamie Colvert reste la plus riche de la mare, avec ${d} de plus.` : 'Mais Mamie Colvert a fini avec exactement la même fortune.'),
  mamieHow: 'du Grand Panier, et de la patience', splitInfo: (c, p) => `${c} en argent + ${p} en parts`,
  again: 'Nouvelle partie', chart: 'Votre fortune, année après année', chartAlt: 'Courbe de fortune de chaque joueur', yearAxis: 'année',
  // Menu
  lost: 'Le serveur du jeu ne répond plus...', close: 'Fermer', changePhone: (n) => `Changer le téléphone de ${n}`,
  musicLevel: (n) => `Musique : ${['coupée', 'douce', 'forte'][n]}`, noiseLevel: (n) => `Bruitages : ${['coupés', 'doux', 'forts'][n]}`, voiceLevel: (n) => `Voix du guide : ${['coupée', 'douce', 'forte'][n]}`, soundOn: `${SPEAKER}Activer le son`, phoneSound: (on) => `Son de ce téléphone : ${on ? 'activé' : 'coupé'}`, full: 'Plein écran', fullKey: 'touche F', other: 'English version', quit: 'Abandonner et recommencer',
  quitAsk: 'Abandonner la partie en cours ?', quitYes: 'Oui, nouvelle partie', resume: (n) => `${n} reprend avec ce téléphone`,
  // Téléphones
  connecting: 'Connexion à la mare...', gone: 'Partie introuvable', goneP: 'Scanne de nouveau le QR code affiché sur la TV.',
  noTv: 'La TV ne répond pas. Vérifie le Wi-Fi.', noCode: 'Scanne le QR code affiché sur la TV pour rejoindre la partie.',
  started: 'La partie a commencé', startedP: 'Pour reprendre un canard, ouvre le menu sur la TV et choisis « Changer le téléphone ».',
  choose: 'Choisis ton canard', name: 'Ton prénom', join: 'Plouf, j’entre dans la mare', cancel: 'Annuler', pondFull: 'La mare est pleine', pondFullP: 'Quatre joueurs sont déjà installés.', taken: 'déjà pris',
  waitDuck: 'On attend un autre canard', ducks: (n) => `${n} canards dans la mare`, lobbyP: 'Regardez la TV : Mamie Colvert vous explique tout au fur et à mesure.', add: 'Ajouter un joueur sur cet appareil', diving: 'Prêt à plonger',
  cash: 'Mon argent', inShares: 'Mes parts', total: 'Au total', cashS: 'à dépenser', sharesS: 'valeur du jour', myShares: 'Mes parts', noShareYet: 'Tu n’as pas de part en ce moment.', each: 'l’une',
  understood: 'J’ai compris', waiting: 'On attend les autres...', lookTv: 'Regarde la TV', harvestT: 'Ramasse tes œufs !', harvestP: 'Touche-les, ou glisse le doigt dessus.', harvestDone: 'Tout est ramassé !', noEggs: 'Pas d’œuf cet hiver', picked: 'Tes œufs', pickedOf: (n, all) => `${n} sur ${all}`, pickAll: 'Tout ramasser d’un coup', eggAria: (a) => `Ramasser un œuf : ${a}`, next: 'Continuer', help: 'C’est quoi, déjà ?',
  payP: 'Des Couacs, la monnaie de la mare. Ils servent à acheter des parts.',
  secret: 'Ta nouvelle secrète', known: 'Tout le monde le sait', secretP: 'Elle arrivera à l’automne. Garde-la pour toi, ou bluffe si tu veux.', hold: 'Garde le doigt appuyé pour l’ouvrir', holdS: 'Pour cet automne, juste après les achats.', secretAria: 'Ma nouvelle secrète : maintenir pour voir',
  invest: 'Que veux-tu acheter ?', investSell: 'À toi de choisir', price: 'Prix', eggEach: 'chaque hiver', growEach: 'si bonne année', own: (n) => (n ? `Tu as ${n} part${s(n)}` : 'Tu n’en as pas encore'), buy: 'Acheter', sell: 'Vendre', buying: (n) => `Tu achètes ${n} part${s(n)}`, selling: (n) => `Tu vends ${n} part${s(n)}`, undoOne: 'Annuler', tooMuch: 'Il te manque de l’argent', missing: (n) => `Il te manque ${n}`, undoFirst: 'Annule d’abord', soldAll: 'Tu vends tout', before0: (n) => `sur ${n}`, allLeft: 'rien de dépensé', less: 'Moins', more: 'Plus',
  left: 'Il te reste', feeNote: (n) => `Vendre coûte ${couacs(n)} par part.`, okTrade: 'C’est mon choix', okNothing: 'Je garde tout comme ça', noted: 'C’est noté !', notedP: 'Quand tout le monde a choisi, on découvre les achats.', change: 'Changer d’avis',
  buyL: (n, a) => `Acheter ${n} ${a}`, sellL: (n, a) => `Vendre ${n} ${a}`, nothing: 'Aucun achat, aucune vente',
  giveBox: 'Donner de l’argent à un joueur', giveBtn: (n, w) => (w ? `Donner ${couacs(n)} à ${w}` : 'Choisis un joueur'), given: (n, w) => `${couacs(n)} donnés à ${w}`, 
  revealMe: 'À toi de révéler !', reveal: 'Révéler', nextNews: 'Nouvelle suivante', willShow: (n) => `${n} va montrer sa nouvelle.`,
  foxT: 'Le renard est là !', foxP: 'Personne ne verra ton choix avant la fin du vote.', stay: 'Je reste', stayS: 'Je garde mes parts et j’attends.', flee: 'Je m’envole', fleeS: (v) => `Je vends tout maintenant pour ${v}.`, pick: 'Choisis d’abord', vote: 'Valider mon vote',
  votedT: 'A voté !', votedP: 'Garde ton choix pour toi...', foxRollT: 'Va-t-il partir ?', foxRollP: 'De 1 à 4, il s’en va et les prix remontent.', roll: 'Lancer le dé', left1: 'Il est parti !', stay1: 'Il mord encore...',
  eggsP: (n) => (n ? `${n} œuf${s(n)} de ${couacs(10)}` : 'Aucune de tes parts n’a pondu cet hiver.'),
  endWin: 'Grand Couac, c’est toi !', endFirst: 'Premier des joueurs !', endTie: 'Premiers ex æquo !', endRank: (r, n) => `Tu finis ${r}${r === 1 ? 'er' : 'e'} sur ${n}`, withMamie: 'Mamie Colvert comprise', myWealth: 'Ta fortune', vsMamie: (d) => (d > 0 ? `${couacs(d)} de plus que Mamie Colvert` : d < 0 ? `${couacs(d)} de moins que Mamie Colvert` : 'autant que Mamie Colvert'), endFees: 'Perdu en frais de vente', endAsk: 'Quel a été ton meilleur choix ? Et lequel était juste de la chance ?',
  die: (n) => `Dé : ${n}`,
  // Petit lexique des téléphones : seulement ce qui a déjà été expliqué
  glossary: {
    part: ['Une part', 'Un petit morceau d’un commerce. Si son prix monte, elle vaut plus.'],
    oeufs: ['Un œuf', 'Ce qu’une part donne chaque hiver : 10 Couacs. Le Glacier n’en pond pas : après une bonne année, il réinvestit, et son prix monte de 20.'],
    glacier: ['La météo', 'Six cases : chaque soleil est une chance sur six qu’il fasse chaud. Chaud, le Glacier gagne 50 ; pluvieux, il perd 50.'],
    secret: ['Une nouvelle secrète', 'Ce qui va arriver cet automne. Deux joueurs en reçoivent une chaque année, à tour de rôle.'],
    panier: ['Le Grand Panier', 'Un petit morceau des trois commerces. Son prix est leur moyenne.'],
    patron: ['Le patron', 'Celui qui a le plus de parts d’un commerce, deux au moins. Il gagne un œuf d’or de {goldenEgg} chaque hiver.'],
    metiers: ['Le métier', 'Il coûte {schoolCost} une seule fois, ajoute {raise} à ton salaire chaque année et donne un pouvoir. Chaque métier est unique.'],
    durs: ['Un coup dur', 'Une facture en fin d’automne. Chacun en reçoit deux tous les dix ans, sans savoir quand.'],
    emprunt: ['L’emprunt', 'Tu reçois {loan}, tu rends {owed} trois ans après. Ta dette est retirée de ta fortune.'],
    becs: ['Un coup de bec', 'Une carte à jouer au printemps. On ne vise ni deux fois le même canard, ni le dernier.'],
    renard: ['Le renard', 'Il fait peur et tous les prix baissent. Souvent, ils remontent ensuite.'],
    total: ['Au total', 'Ton argent, plus ce que valent tes parts aujourd’hui. Le plus grand total gagne.'],
  },
  news: {
    'bon-vent': ['Bon vent', 'Les ailes tournent rond.'], 'grosse-commande': ['Grosse commande', 'Tout le village veut de la farine.'],
    'pas-de-vent': ['Pas de vent', 'Les ailes font la sieste.'], 'meule-cassee': ['Meule cassée', 'Il faut tout réparer.'],
    'file-attente': ['File d’attente', 'On fait la queue jusqu’au pont.'], 'baguette-or': ['Baguette d’or', 'Premier prix du concours !'],
    'four-panne': ['Four en panne', 'Pas de pain ce matin.'], 'pain-brule': ['Pain brûlé', 'Tout le quartier a senti.'],
    canicule: ['Canicule', 'Tout le monde veut une glace.'], 'parfum-vedette': ['Parfum vedette', 'Vase-vanille fait un carton.'],
    'ete-pluvieux': ['Été pluvieux', 'Personne au comptoir.'], 'tout-fondu': ['Glace fondue', 'Le congélateur est en panne.'],
    'grand-soleil': ['Bel automne', 'Du monde dans les trois commerces.'], renard: ['Le renard !', 'Les trois commerces plongent.'],
    'coin-coin': ['Coin-coin inutile', 'Beaucoup de bruit, aucun effet.'],
  },
  all3: 'Les trois commerces', nobody: 'Personne',
};

const EN = {
  game: 'Quack Street', tagline: 'Who will beat Granny Mallard?',
  alone: 'Play alone', pitch: 'Ducks, shops and one sly fox.',
  shop: { moulin: 'Windmill', boulangerie: 'Bakery', glacier: 'Ice cream stand', panier: 'Big Basket' },
  becs: {
    vol: ['Pickpocket', 'Take {steal} Quacks from a player.'], longuevue: ['Spyglass', 'Read a player’s secret news.'],
    rachat: ['Forced offer', 'Buy a share off a player, at today’s price.'], rumeur: ['False rumour', 'Make a shop drop by 20.'],
    cadeau: ['Lucky break', 'Get {gift} Quacks.'], parapluie: ['Umbrella', 'Blocks the next peck against you, all by itself.'],
  },
  becDid: {
    vol: (a, b, n) => `${a} pinches ${n} from ${b}`, longuevue: (a, b) => `${a} reads ${b}’s secret`, rachat: (a, b, n, x) => `${a} buys a share off ${b} (${x}) for ${n}`,
    rumeur: (a, b, n, x) => `${a} spreads a rumour about: ${x}`, cadeau: (a, b, n) => `${a} gets lucky and receives ${n}`,
  },
  becShell: (a, b) => `${a} targets ${b}, but an umbrella blocks it!`, becLate: (a) => `${a} is too late and keeps the card`,
  becsT: 'Pecks', myBecs: 'Your pecks', keepBecs: 'I keep my cards', noBec: 'Continue', playBec: 'I play this one', aim: 'Who is your target?', whichShop: 'Which shop?', auto: 'plays by itself',
  safe: 'last: untouchable', noSecretToRead: 'no secret', noShares: 'no shares', tooDear: 'too expensive', spied: (n) => `${n}’s secret`,
  boss: 'You are the boss', bossSoon: 'Enough to become the boss!', bossNeed: (n, w, k) => `${n} more share${s(n)} to become the boss${w ? ` (${w} has ${k})` : ''}`, goldEgg: 'A golden egg, because you are the boss',
  school: 'Trade', schoolT: 'Learn a trade', schoolS: (n) => `Salary +${n} every year`, schoolP: (n) => `Only one trade per game. By the end, your salary will bring you ${n} more.`, enrolled: 'You are learning', taken: 'taken',
  trade: {
    journaliste: ['Reporter', 'You read one more secret letter every year.'], meteo: ['Weather expert', 'Your own forecast is right 5 times out of 6.'],
    negociant: ['Dealer', 'You sell your shares for free.'], fermier: ['Farmer', 'You collect one more egg per shop.'],
  },
  mySky: { chaud: 'Your view: it will be hot', pluie: 'Your view: it will rain' }, mySkyS: (n) => `right ${n} times out of 6`,
  loanT: 'Borrow', loanS: (n) => `You get ${n} right away`, loanP: (n, y) => `To pay back: ${n}, at the end of autumn, year ${y}.`, borrow: 'Borrow', borrowed: 'Loan planned', debt: (n, y) => `You owe ${n}, due at the end of autumn, year ${y}`, yearShort: (y) => `year ${y}`,
  billsT: 'Time to pay!', bill: { toit: 'The nest roof is leaking', barque: 'The boat has sunk', docteur: 'A visit to Doctor Feather', vitre: 'A broken window', emprunt: 'The loan is due' },
  billPaid: 'paid', billSold: (t) => `rushed sale: ${t}`, billShort: (n) => `has nothing left: ${n} paid, the rest is forgiven`, billWait: 'is choosing what to sell…',
  mustSell: (n) => `You are ${n} short`, mustSellP: (n) => `Choose shares to sell. In a rush, each share sold costs ${n} in fees, and never more than half its price.`, payNow: 'Sell and pay', stillMissing: (n) => `${n} still to find`, noBill: 'Nothing to pay for you', someoneSells: (n) => `${n} is choosing what to sell.`,
  accGold: 'Boss’s golden eggs', accBecs: 'Pecks', accSchool: 'Trade', accBlow: 'Hard knocks', accInterest: 'Cost of the loan', accBills: 'Hard knocks and loan', accEggsAll: 'Eggs collected', accBetween: 'Between players',
  extras: 'Extras', extrasT: 'What would you like to add?', extrasP: 'One new thing per game is the best way to learn.', fresh: 'New!',
  extra: { patron: ['Bosses', 'Whoever has the most shares runs the shop and earns a golden egg.'], becs: ['Pecks', 'A card every spring, to play against the others.'], metiers: ['Trades', 'A trade of your own: a better salary and a little power.'], durs: ['Hard knocks', 'A surprise bill: without enough money, you must sell.'], emprunt: ['The loan', 'Money right away, to pay back with extra three years later.'] },
  tellRanks: 'The year’s harvest, then the ranking...', tellHarvest: 'The year’s harvest...', veiled: 'surprise this winter', harvestYear: (y) => `The harvest of year ${y}`, accStand: 'Ice cream stand', accCosts: 'Costs', accGoldAll: 'Golden eggs', accYear: 'In all, this year', ranksT: (y) => `Ranking, year ${y}`, passes: (n) => `overtakes ${n}`, newLead: 'takes the lead!', keepsLead: 'still in the lead', seeHarvest: 'See the harvest again', seeRanks: 'See the ranking', lead: 'And the leader is...',
  lengthT: 'Length', length: (n) => `${n} years`, lengthS: { 10: 'about 10 to 15 min', 20: 'about 20 to 30 min', 30: 'about 30 to 45 min' },
  buyMax: (n) => `Max (${n})`, sellAll: (n) => `All (${n})`, five: '+ 5', five0: '− 5',
  stop: { dixans: (y) => `${y} years already!`, division: () => 'One share becomes two' }, doubles: 'All of this doubles', oneShare: '1 share', twoShares: '2 shares', splitP: 'Your fortune does not change.', splitYou: (n, a) => `You now own ${n} shares: ${a}`, blowT: 'Hard knocks', splitEggs: 'and twice as many eggs',
  kPay: 'you pay', kRush: 'rushed sale', kNow: 'right away', kLater: (n) => `${n} years later`, kMost: 'the most shares',
  titleGold: (n) => `Big boss: ${n} golden egg${s(n)}`, titleBec: (n) => `Top pecker: ${n} peck${s(n)}`,
  risk: { moulin: 'Careful', boulangerie: 'Balanced', glacier: 'Ambitious', panier: 'Mix of all three' },
  pawn: { bivouac: 'Bivouac', rafale: 'Gust', cire: 'Drizzle', volt: 'Volt', mamie: 'Granny Mallard' },
  trait: {
    bivouac: 'Checks twice that the winter stash will do.', rafale: 'Feels the wind before placing a bet.',
    cire: 'Always finds a reason to smile in the rain.', volt: 'Ready to leap before you finish the sentence.',
  },
  season: { printemps: 'Spring', ete: 'Summer', automne: 'Autumn', hiver: 'Winter' },
  year: (y, n) => `Year ${y} of ${n}`,
  menu: 'Menu', free: 'free', noShare: 'no shares', shares: (n) => `${n} share${n === 1 ? '' : 's'}`, bought: (n, all) => (n === all ? 'bought this year' : `${n} of them this year`), sold: (n) => `${n} sold this year`, perYear: 'a year', sharePrice: 'price of one share', force: 'Skip', space: 'space',
  up: 'up', down: 'down',
  scan: 'Scan to play', wifi: 'With each phone, on the same Wi-Fi', start: 'Start the game', players: '2 to 4 players',
  steps: ['Pay and forecast', 'Shopping', 'News', 'Eggs and tally'],
  seasonDo: { printemps: 'Pay day, and the summer forecast', ete: 'You buy, then comes sun or rain', automne: 'The news moves the prices', hiver: 'You collect the eggs, and count' },
  forecastT: 'The summer forecast', outlook: { 1: 'Almost surely rainy', 2: 'Probably rainy', 4: 'Probably hot', 5: 'Probably very hot' }, odds: (n) => `${n} chance${s(n)} in 6 of a hot summer`, ifHot: 'if it is hot', ifRain: 'if it rains', whatWeather: 'What was the summer like?', hotT: 'It was hot!', rainT: 'It rained!', weather: 'Weather', announced: 'For this autumn, right after you buy', now: 'Happening now!', asSaid: 'As announced', surprise: 'Surprise!', newsWhen: 'This autumn, after shopping', newsCount: (i, n) => `News ${i} of ${n}`,
  showT: (n) => `${n}, show your news!`, mysteryT: 'Mystery news', nextNewsT: 'Next piece of news', showP: 'Tap “Reveal” on your screen.', readT: 'Take your time to read', readP: 'Tap “I’ve read it” on your screen.', readBtn: 'I’ve read it', fortune: 'Fortune', fortuneIs: '= money + shares', fox: 'Fox', closeT: (y) => `End of year ${y}`, newYear: (y) => `Year ${y}`, salary: 'Salary', stake: 'To start', accStart: 'At the start of the year', accPrices: 'My shares changed price', accPricesAll: 'Share prices', accWeather: 'Ice cream summer', accGrowth: 'Ice cream stand grows', accAll: 'all shares counted', newCart: 'one more cart', noCart: 'no new cart', standT: 'The Ice cream stand’s year', standOne: 'for one share', standEnd: 'Price now', standShares: (n) => `${n} ice cream share${s(n)}`, gazette: 'The Pond Gazette', perShare: 'per share', yours: (n) => `For you: ${n}`, holdersT: 'Secret news', holders: 'Revealed this autumn, right after you buy', publicT: 'Public news', noSecret: (n) => `This year, ${n}: one secret piece of news each.`, mamieIs: 'Granny is the whole market', mamieDid: 'Every year she bought a little of all three shops, and never sold. In real life, this is called an index fund.', whyFees: (n, v) => `${n} paid ${v} in selling fees. Granny paid none.`, whyFled: (n) => `${n} sold everything because of the fox. Granny waited.`, whyMix: 'Nobody guesses all the news. Owning a little of everything protects you from bad surprises.', accEggs: 'Eggs laid', accFees: 'Selling fees', accGifts: 'Deals between players', accEnd: 'Fortune at the end of the year', toYear: (y) => `Go to year ${y}`, toEnd: 'See the final result', before: 'Previous news', after: 'Next', newsOf: (n) => `${n}’s news`, noEffect: 'No effect',
  opening: (i, n) => `Tutorial, ${i} of ${n}`, skipAll: 'Skip the tutorial', filmSee: 'Watch the video', filmAgain: 'Watch again', filmStop: 'Skip the video', understoodT: 'Everybody got it?', understoodP: 'Tap “Got it” on your screen.', stays: 'I’m staying', flees: 'I’m off!',
  mamieBuys: (n) => `I will take ${n} Big Basket${s(n)}.`, pickThem: 'Collect them on your screen!', harvestEnds: (n) => `${n} more second${s(n)} to collect. Forgotten eggs still count.`,
  guideOn: (on) => `Explanations: ${on ? 'on' : 'off'}`,
  k300: (n) => `${couacs(n)} each`, kInvest: 'you invest', kRichest: 'the richest wins', kBuy: 'you buy 1 share', kWorthMore: 'worth more', kWorthLess: 'worth less', kOr: 'or',
  kSame: 'same salary as you', kNever: 'she never sells', kBeat: 'try to beat her', kGood: 'good news', kBad: 'bad news', kEgg: 'every winter', kGrows: 'after a good year', kAlone: 'only you know it', kBluff: 'keep it, or bluff', kChoose: 'buy or sell', kAll: 'every price', kStay: 'stay', kFlee: 'sell everything', kDie: '1 to 4, it leaves',
  grand: 'The Grand Quack!', and: ' and ', wins: (n, many) => (many ? `${n} win together` : `${n} wins the game`), beatsMamie: (n, d, many) => `${n} ${many ? 'beat' : 'beats'} Granny Mallard by ${d}.`,
  mamieWins: (n, d) => (d ? `But Granny Mallard is still the richest on the pond, by ${d}.` : 'But Granny Mallard ends with exactly the same fortune.'),
  mamieHow: 'the Big Basket, and patience', splitInfo: (c, p) => `${c} in cash + ${p} in shares`,
  again: 'New game', chart: 'Your fortune, year after year', chartAlt: 'Fortune of each player over time', yearAxis: 'year',
  lost: 'The game server is not responding...', close: 'Close', changePhone: (n) => `Change ${n}’s phone`,
  musicLevel: (n) => `Music: ${['off', 'soft', 'loud'][n]}`, noiseLevel: (n) => `Sound effects: ${['off', 'soft', 'loud'][n]}`, voiceLevel: (n) => `Guide voice: ${['off', 'soft', 'loud'][n]}`, soundOn: `${SPEAKER}Turn on sound`, phoneSound: (on) => `Sound on this phone: ${on ? 'on' : 'off'}`, full: 'Full screen', fullKey: 'F key', other: 'Version française', quit: 'Quit and start again',
  quitAsk: 'Quit the current game?', quitYes: 'Yes, new game', resume: (n) => `${n} carries on with this phone`,
  connecting: 'Connecting to the pond...', gone: 'Game not found', goneP: 'Scan the QR code on the TV again.',
  noTv: 'The TV is not responding. Check the Wi-Fi.', noCode: 'Scan the QR code on the TV to join the game.',
  started: 'The game has started', startedP: 'To take over a duck, open the menu on the TV and choose “Change phone”.',
  choose: 'Choose your duck', name: 'Your first name', join: 'Splash, I’m in', cancel: 'Cancel', pondFull: 'The pond is full', pondFullP: 'Four players are already in.', taken: 'taken',
  waitDuck: 'Waiting for another duck', ducks: (n) => `${n} ducks on the pond`, lobbyP: 'Watch the TV: Granny Mallard explains everything as you go.', add: 'Add a player on this device', diving: 'Ready to dive in',
  cash: 'My money', inShares: 'My shares', total: 'Total', cashS: 'to spend', sharesS: 'today’s value', myShares: 'My shares', noShareYet: 'You have no shares right now.', each: 'each',
  understood: 'Got it', waiting: 'Waiting for the others...', lookTv: 'Look at the TV', harvestT: 'Collect your eggs!', harvestP: 'Tap them, or slide your finger over them.', harvestDone: 'All collected!', noEggs: 'No eggs this winter', picked: 'Your eggs', pickedOf: (n, all) => `${n} of ${all}`, pickAll: 'Collect them all at once', eggAria: (a) => `Collect an egg: ${a}`, next: 'Continue', help: 'What was that again?',
  payP: 'Quacks, the money of the pond. Use them to buy shares.',
  secret: 'Your secret news', known: 'Everybody knows', secretP: 'It will land in autumn. Keep it to yourself, or bluff if you like.', hold: 'Keep your finger down to open it', holdS: 'For this autumn, right after shopping.', secretAria: 'My secret news: hold to see',
  invest: 'What would you like to buy?', investSell: 'Your move', price: 'Price', eggEach: 'every winter', growEach: 'if a good year', own: (n) => (n ? `You own ${n} share${n === 1 ? '' : 's'}` : 'You own none yet'), buy: 'Buy', sell: 'Sell', buying: (n) => `Buying ${n} share${n === 1 ? '' : 's'}`, selling: (n) => `Selling ${n} share${n === 1 ? '' : 's'}`, undoOne: 'Cancel', tooMuch: 'You are short of money', missing: (n) => `${n} short`, undoFirst: 'Cancel first', soldAll: 'Selling all', before0: (n) => `out of ${n}`, allLeft: 'nothing spent yet', less: 'Less', more: 'More',
  left: 'You have left', feeNote: (n) => `Selling costs ${couacs(n)} per share.`, okTrade: 'That is my choice', okNothing: 'I keep everything as it is', noted: 'Got it!', notedP: 'Once everyone has chosen, we will see who bought what.', change: 'Change my mind',
  buyL: (n, a) => `Buy ${n} ${a}`, sellL: (n, a) => `Sell ${n} ${a}`, nothing: 'No buying, no selling',
  giveBox: 'Give money to a player', giveBtn: (n, w) => (w ? `Give ${couacs(n)} to ${w}` : 'Choose a player'), given: (n, w) => `${couacs(n)} given to ${w}`,
  revealMe: 'Your turn to reveal!', reveal: 'Reveal', nextNews: 'Next piece of news', willShow: (n) => `${n} is about to show their news.`,
  foxT: 'The fox is here!', foxP: 'Nobody will see your choice until the vote is over.', stay: 'I stay', stayS: 'I keep my shares and wait.', flee: 'I fly away', fleeS: (v) => `I sell everything now for ${v}.`, pick: 'Choose first', vote: 'Confirm my vote',
  votedT: 'Vote cast!', votedP: 'Keep your choice to yourself...', foxRollT: 'Will it leave?', foxRollP: 'From 1 to 4, it goes and prices climb back.', roll: 'Roll the die', left1: 'It has gone!', stay1: 'It bites again...',
  eggsP: (n) => (n ? `${n} egg${s(n)} worth ${couacs(10)}` : 'None of your shares laid an egg this winter.'),
  endWin: 'The Grand Quack is yours!', endFirst: 'First among the players!', endTie: 'Tied for first!', endRank: (r, n) => `You finish ${r} out of ${n}`, withMamie: 'Granny Mallard included', myWealth: 'Your fortune', vsMamie: (d) => (d > 0 ? `${couacs(d)} more than Granny Mallard` : d < 0 ? `${couacs(d)} less than Granny Mallard` : 'the same as Granny Mallard'), endFees: 'Lost in selling fees', endAsk: 'What was your best move? And which one was just luck?',
  die: (n) => `Die: ${n}`,
  glossary: {
    part: ['A share', 'A small piece of a shop. If its price goes up, it is worth more.'],
    oeufs: ['An egg', 'What a share gives you every winter: 10 Quacks. The Ice cream stand lays none: after a good year it reinvests, and its price goes up by 20.'],
    glacier: ['The forecast', 'Six boxes: each sun is one chance in six of a hot summer. Hot, the Ice cream stand gains 50; rainy, it loses 50.'],
    secret: ['Secret news', 'What will happen this autumn. Two players get one each year, taking turns.'],
    panier: ['The Big Basket', 'A small piece of all three shops. Its price is their average.'],
    patron: ['The boss', 'Whoever has the most shares of a shop, two at least. They earn a golden egg of {goldenEgg} every winter.'],
    metiers: ['A trade', 'It costs {schoolCost} once, adds {raise} to your salary every year and gives you a power. Each trade is unique.'],
    durs: ['A hard knock', 'A bill at the end of autumn. Everyone gets two every ten years, without knowing when.'],
    emprunt: ['The loan', 'You get {loan} and pay back {owed} three years later. Your debt is taken off your wealth.'],
    becs: ['A peck', 'A card to play in spring. No duck is targeted twice, and never the last one.'],
    renard: ['The fox', 'It scares everyone and all prices fall. Often, they climb back afterwards.'],
    total: ['Total', 'Your money, plus what your shares are worth today. The biggest total wins.'],
  },
  news: {
    'bon-vent': ['Fair wind', 'The sails are spinning nicely.'], 'grosse-commande': ['Big order', 'The whole village wants flour.'],
    'pas-de-vent': ['No wind', 'The sails are having a nap.'], 'meule-cassee': ['Broken millstone', 'Everything needs fixing.'],
    'file-attente': ['Long queue', 'They are lining up to the bridge.'], 'baguette-or': ['Golden baguette', 'First prize in the contest!'],
    'four-panne': ['Oven down', 'No bread this morning.'], 'pain-brule': ['Burnt bread', 'The whole street smelled it.'],
    canicule: ['Heatwave', 'Everyone wants ice cream.'], 'parfum-vedette': ['Star flavour', 'Pond-vanilla is a hit.'],
    'ete-pluvieux': ['Rainy summer', 'Nobody at the counter.'], 'tout-fondu': ['Melted ice cream', 'The freezer broke down.'],
    'grand-soleil': ['Lovely autumn', 'All three shops are busy.'], renard: ['The fox!', 'All three shops plunge.'],
    'coin-coin': ['Pointless quacking', 'Plenty of noise, no effect.'],
  },
  all3: 'All three shops', nobody: 'Nobody',
  errors: {
    'La partie a déjà commencé.': 'The game has already started.', 'La mare est pleine : 4 joueurs maximum.': 'The pond is full: 4 players at most.',
    'Il faut un prénom.': 'You need a name.', 'Ce prénom est déjà pris.': 'That name is taken.', 'Cette couleur est déjà prise.': 'That duck is taken.',
    'Choisis ton canard.': 'Choose your duck.', 'Il faut au moins 2 joueurs.': 'You need at least 2 players.', 'Pas assez d’argent.': 'Not enough money.', 'Ton choix est déjà validé.': 'Your choice is already made.', 'Le Grand Panier n’est pas encore arrivé.': 'The Big Basket has not arrived yet.',
    'Tu n’as pas autant de parts.': 'You do not have that many shares.', 'Le marché est fermé.': 'The market is closed.',
    'Ce n’est pas le moment.': 'Not now.', 'Tu n’as pas cette carte.': 'You do not have that card.', 'Choisis un commerce.': 'Choose a shop.', 'À qui ?': 'Who?', 'Pas de formation en ce moment.': 'No training right now.', 'Ce métier est déjà pris.': 'That trade is taken.', 'Pas d’emprunt en ce moment.': 'No loan right now.', 'Il faut vendre encore un peu.': 'You need to sell a little more.', 'Rien à payer.': 'Nothing to pay.',
    'Tu as déjà voté.': 'You have already voted.',
    'Le dé est déjà lancé.': 'The die has already been rolled.', 'Rejoins d’abord la partie.': 'Join the game first.', 'Partie introuvable.': 'Game not found.', 'Attends un instant.': 'Wait a moment.',
  },
};
const T = LANG === 'en' ? EN : FR;
const errorText = (m) => (LANG === 'en' ? EN.errors[m] || 'That did not work, try again.' : m);
