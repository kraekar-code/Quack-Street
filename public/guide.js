'use strict';
// Le guide : tout ce que Mamie Colvert explique, sur la TV et sur les téléphones.
// Chaque phrase a un identifiant fixe, pour qu'une voix enregistrée puisse la lire :
//   leçon      « lecon-<clé>-<numéro de ligne> », puis « lecon-<clé>-vrai »
//   étape      « <clé> » (le titre, puis le texte)
//   nouvelle   « nouvelle-<clé> »
// Aucun prénom ici : ce qui change d'une partie à l'autre s'affiche seulement.
const GUIDE = (LANG === 'en' ? {
  lessons: {
    bienvenue: ['Welcome to the pond!', [
      'I am Granny Mallard. I will explain everything, one step at a time.',
      'You each get 300 Quacks, the money of the pond. They are yours to spend.',
      'In ten years, the richest duck wins.',
    ]],
    part: ['Buying a share', [
      'Here are three shops. Buying a share means owning a small piece of a shop.',
      'The slate shows the price of one share. If the price goes up, your share is worth more. If it goes down, it is worth less.',
    ]],
    nouvelles: ['The autumn news', [
      'Good news raises the price of a shop.',
      'Bad news lowers it. Watch the slates!',
      'Every year, one piece of news is announced in advance. It comes true that same autumn, right after you buy. The others are surprises.',
    ]],
    oeufs: ['The winter eggs', [
      'Every winter, a share in the Windmill or the Bakery lays an egg: that is 10 Quacks for you, and you keep the share.',
      'The Ice cream stand lays none: it keeps its money to grow. Its price can jump very high, or fall very low.',
      'So a share can earn you money in two ways: its price, and its eggs.',
    ]],
    annee: ['One year, four steps', [
      'First you get your pay. Then you buy shares.',
      'Next, the news moves the prices. And in winter, you collect your eggs.',
      'There, you know how to play! I will explain each new thing when it comes.',
    ]],
    secret: ['Your secret news', [
      'So far, everyone read the same news. Now each of you also gets a secret one, on your own screen.',
      'It will land in autumn too. Use it to buy or sell before the others.',
      'Keep it to yourself, or say whatever you like to trick the others. Nothing forces you to talk about it.',
    ]],
    panier: ['The Big Basket', [
      'Here is something new to buy: the Big Basket. It holds a small piece of all three shops.',
      'If one shop falls, the other two soften the blow. It is less risky.',
    ]],
    mamie: ['Granny plays too!', [
      'I have been playing since the first year, with the same salary as you.',
      'I only buy the Big Basket, and I never sell.',
      'From now on, you will see me in the ranking. Try to beat me!',
    ]],
    renard: ['The fox!', [
      'Everybody is scared: every price has just lost 30 Quacks.',
      'You can stay and keep your shares, or fly away and sell everything right now, losing 30 Quacks per share.',
      'Then we roll the die. Two times out of three, the fox leaves and prices go back up.',
    ]],
  },
  real: {
    part: 'In real life, this is a share too, and its price is quoted on the stock market.',
    oeufs: 'In real life, these eggs are dividends. Young companies rarely pay them.',
    secret: 'In real life, using secret news is forbidden: it is called insider trading.',
    panier: 'In real life, this basket is called an index fund.',
    renard: 'In real life, this big scare is called a stock market crash.',
  },
  steps: {
    'paie-depart': ['Here are 300 Quacks each', 'This is your money. You will use it to buy shares.'],
    paie: ['It is payday!', 'You each get 100 Quacks.'],
    'paie-derniere': ['Last year!', 'You each get 100 Quacks. This is your last chance to invest.'],
    'achats-debut': ['What would you like to buy?', 'Choose your shares on your screen. You can also keep your money.'],
    achats: ['Time to choose', 'Look at your secret news, then buy or sell on your screen.'],
    'achats-faits': ['This is what everyone owns', 'Now let us see the autumn news.'],
    'nouvelles-fin': ['That is all for this autumn', 'Winter is coming, and the eggs with it.'],
    vote: ['Stay or fly away?', 'Vote in secret on your screen.'],
    de: ['Will the fox leave?', 'Roll the die on a screen. From 1 to 4, it goes.'],
    'renard-part': ['It is leaving!', 'Prices go back up by 40 Quacks. Those who kept their shares benefit.'],
    'renard-reste': ['Ouch, it bites again!', 'Prices lose another 40 Quacks. Patience does not win every time.'],
    oeufs: ['The eggs are here!', 'Each share has laid one, except at the Ice cream stand. One egg is 10 Quacks.'],
    'oeufs-2': ['The eggs are here!', 'With the egg money, you can buy more shares, which will lay eggs too.'],
    'oeufs-4': ['The eggs are here!', 'Selling costs 30 Quacks per share. Changing your mind all the time gets expensive.'],
    'oeufs-6': ['The eggs are here!', 'Look at the Big Basket: it climbs more slowly, but it falls less far.'],
    'oeufs-8': ['The eggs are here!', 'A falling price is only a loss if you sell.'],
    'oeufs-9': ['The eggs are here!', 'The earlier you start, the more eggs pile up.'],
    'fin-couac': ['The Grand Quack!', 'You beat me. Well done, truly!'],
    'fin-mamie': ['The game is over', 'I am still the richest on the pond. Ready for a rematch?'],
  },
  news: {
    'bon-vent': 'Fair wind! The Windmill goes up.', 'grosse-commande': 'Big order of flour! The Windmill goes up.',
    'pas-de-vent': 'Not a breath of wind. The Windmill goes down.', 'meule-cassee': 'The millstone is broken. The Windmill goes down.',
    'file-attente': 'What a queue for bread! The Bakery goes up.', 'baguette-or': 'First prize in the contest! The Bakery goes up.',
    'four-panne': 'The oven is down. The Bakery goes down.', 'pain-brule': 'The bread is burnt. The Bakery goes down.',
    canicule: 'What a heatwave! The Ice cream stand soars.', 'parfum-vedette': 'A new star flavour! The Ice cream stand soars.',
    'ete-pluvieux': 'It rained all summer. The Ice cream stand tumbles.', 'tout-fondu': 'It all melted! The Ice cream stand tumbles.',
    'grand-soleil': 'Bright sunshine! All three shops go up.', renard: 'The fox! Every price plunges.', 'coin-coin': 'Pointless quacking. Nothing changes.',
  },
} : {
  lessons: {
    bienvenue: ['Bienvenue sur la mare !', [
      'Moi, c’est Mamie Colvert. Je vais tout vous expliquer, pas à pas.',
      'Vous recevez chacun 300 Couacs, la monnaie de la mare. À vous de bien les dépenser.',
      'Dans dix ans, le canard le plus riche gagne.',
    ]],
    part: ['Acheter une part', [
      'Voici trois commerces. Acheter une part, c’est posséder un petit morceau d’un commerce.',
      'L’ardoise montre le prix d’une part. Si le prix monte, votre part vaut plus. S’il baisse, elle vaut moins.',
    ]],
    nouvelles: ['Les nouvelles de l’automne', [
      'Une bonne nouvelle fait monter le prix d’un commerce.',
      'Une mauvaise nouvelle le fait baisser. Regardez bien les ardoises !',
      'Chaque année, une nouvelle est annoncée d’avance. Elle se réalise le même automne, juste après vos achats. Les autres sont des surprises.',
    ]],
    oeufs: ['Les œufs de l’hiver', [
      'Chaque hiver, une part du Moulin ou de la Boulangerie pond un œuf : c’est 10 Couacs pour vous, et vous gardez la part.',
      'Le Glacier ne pond pas : il garde son argent pour grandir. Son prix peut grimper très haut, ou tomber très bas.',
      'Une part peut donc rapporter de deux façons : par son prix, et par ses œufs.',
    ]],
    annee: ['Une année, quatre étapes', [
      'D’abord vous recevez votre paie. Ensuite, vous achetez des parts.',
      'Puis les nouvelles font bouger les prix. Et l’hiver, vous ramassez vos œufs.',
      'Voilà, vous savez jouer ! J’expliquerai chaque nouveauté quand elle arrivera.',
    ]],
    secret: ['Votre nouvelle secrète', [
      'Jusqu’ici, tout le monde lisait la même nouvelle. Maintenant, chacun en reçoit aussi une secrète, sur son écran.',
      'Elle arrivera à l’automne, elle aussi. Servez-vous-en pour acheter ou vendre avant les autres.',
      'Gardez-la pour vous, ou racontez ce que vous voulez pour piéger les autres. Rien ne vous oblige à en parler.',
    ]],
    panier: ['Le Grand Panier', [
      'Voici une nouvelle chose à acheter : le Grand Panier. Il contient un petit morceau des trois commerces.',
      'Si un commerce chute, les deux autres amortissent. C’est moins risqué.',
    ]],
    mamie: ['Moi aussi, je joue !', [
      'Je joue depuis la première année, avec le même salaire que vous.',
      'Je n’achète que le Grand Panier, et je ne vends jamais.',
      'À partir de maintenant, vous me verrez dans le classement. Essayez donc de me battre !',
    ]],
    renard: ['Le renard !', [
      'Tout le monde a peur : tous les prix viennent de perdre 30 Couacs.',
      'Vous pouvez rester et garder vos parts, ou vous envoler : tout vendre maintenant, en perdant 30 Couacs par part.',
      'Ensuite, on lance le dé. Deux fois sur trois, le renard s’en va et les prix remontent.',
    ]],
  },
  // Lu en dernier : « lecon-<clé>-vrai »
  real: {
    part: 'Dans la vraie vie, une part s’appelle une action, et son prix est un cours de bourse.',
    oeufs: 'Dans la vraie vie, ces œufs sont des dividendes. Les jeunes entreprises en versent rarement.',
    secret: 'Dans la vraie vie, utiliser une nouvelle secrète est interdit : c’est un délit d’initié.',
    panier: 'Dans la vraie vie, ce panier s’appelle un fonds indiciel.',
    renard: 'Dans la vraie vie, cette grande frayeur s’appelle un krach.',
  },
  steps: {
    'paie-depart': ['Voici 300 Couacs pour chacun', 'C’est votre argent. Il va vous servir à acheter des parts.'],
    paie: ['C’est jour de paie !', 'Vous recevez 100 Couacs chacun.'],
    'paie-derniere': ['Dernière année !', 'Vous recevez 100 Couacs chacun. C’est votre dernière chance d’investir.'],
    'achats-debut': ['Que voulez-vous acheter ?', 'Choisissez vos parts sur votre écran. Vous pouvez aussi garder votre argent.'],
    achats: ['À vous de choisir', 'Regardez votre nouvelle secrète, puis achetez ou vendez sur votre écran.'],
    'achats-faits': ['Voilà ce que chacun possède', 'Voyons maintenant les nouvelles de l’automne.'],
    'nouvelles-fin': ['C’est tout pour cet automne', 'L’hiver arrive, et les œufs avec lui.'],
    vote: ['Rester ou s’envoler ?', 'Votez en secret sur votre écran.'],
    de: ['Le renard va-t-il partir ?', 'Lancez le dé sur un écran. De 1 à 4, il s’en va.'],
    'renard-part': ['Il s’en va !', 'Les prix remontent de 40 Couacs. Ceux qui ont gardé leurs parts en profitent.'],
    'renard-reste': ['Aïe, il mord encore !', 'Les prix perdent encore 40 Couacs. La patience ne gagne pas à tous les coups.'],
    oeufs: ['Les œufs sont là !', 'Chaque part en a pondu un, sauf au Glacier. Un œuf, c’est 10 Couacs.'],
    'oeufs-2': ['Les œufs sont là !', 'Avec l’argent des œufs, vous pouvez acheter d’autres parts, qui pondront à leur tour.'],
    'oeufs-4': ['Les œufs sont là !', 'Vendre coûte 30 Couacs par part. Changer d’avis sans arrêt finit par coûter cher.'],
    'oeufs-6': ['Les œufs sont là !', 'Regardez le Grand Panier : il grimpe moins vite, mais il tombe moins bas.'],
    'oeufs-8': ['Les œufs sont là !', 'Un prix qui baisse n’est une perte que si l’on vend.'],
    'oeufs-9': ['Les œufs sont là !', 'Plus on commence tôt, plus les œufs s’accumulent.'],
    'fin-couac': ['Grand Couac !', 'Vous m’avez battue. Bravo, vraiment !'],
    'fin-mamie': ['La partie est finie', 'Je reste la plus riche de la mare. On prend une revanche ?'],
  },
  news: {
    'bon-vent': 'Bon vent ! Le Moulin monte.', 'grosse-commande': 'Grosse commande de farine ! Le Moulin monte.',
    'pas-de-vent': 'Pas un souffle de vent. Le Moulin baisse.', 'meule-cassee': 'La meule est cassée. Le Moulin baisse.',
    'file-attente': 'Quelle file d’attente pour le pain ! La Boulangerie monte.', 'baguette-or': 'Premier prix du concours ! La Boulangerie monte.',
    'four-panne': 'Le four est en panne. La Boulangerie baisse.', 'pain-brule': 'Le pain a brûlé. La Boulangerie baisse.',
    canicule: 'Quelle canicule ! Le Glacier s’envole.', 'parfum-vedette': 'Un nouveau parfum vedette ! Le Glacier s’envole.',
    'ete-pluvieux': 'Il a plu tout l’été. Le Glacier dégringole.', 'tout-fondu': 'Tout a fondu ! Le Glacier dégringole.',
    'grand-soleil': 'Grand soleil ! Les trois commerces montent.', renard: 'Le renard ! Tous les prix plongent.', 'coin-coin': 'Un coin-coin inutile. Rien ne change.',
  },
});

// Un petit schéma par leçon : on doit comprendre sans lire.
function sketch(key, rules) {
  const box = (art, label, cls = '') => `<div class="case ${cls}">${art}<b>${label}</b></div>`;
  const sign = (t) => `<span class="signe">${t === '→' ? '<i class="vers"></i>' : t}</span>`;
  const slate = (n, d) => `<span class="prixmini">${n && n + COIN}${d ? delta(d) : ''}</span>`;
  const egg = `<span class="oeufmini">${thing('oeuf')}+${rules.egg}</span>`;
  switch (key) {
    case 'bienvenue': return box(thing('billets'), T.k300(rules.start)) + sign('→') + box(shopArt('moulin') + shopArt('boulangerie'), T.kInvest) + sign('→') + box(thing('couronne'), T.kRichest);
    case 'part': return box(shopArt('boulangerie') + slate(100), T.kBuy) + sign('→') + box(shopArt('boulangerie') + slate(130, 30), T.kWorthMore, 'bien') + sign(T.kOr) + box(shopArt('boulangerie') + slate(80, -20), T.kWorthLess, 'mal');
    case 'nouvelles': return box(img('nouvelles/canicule') + slate(100, 40), T.kGood, 'bien') + box(img('nouvelles/ete-pluvieux') + slate(30, -30), T.kBad, 'mal');
    case 'oeufs': return box(shopArt('moulin') + egg, T.kEgg, 'bien') + box(shopArt('boulangerie') + egg, T.kEgg, 'bien') + box(shopArt('glacier'), T.kGrows);
    case 'annee': return box(thing('billets'), `<small>${Object.values(T.season)[0]}</small>${T.steps[0]}`) + sign('→') + box(shopArt('boulangerie'), `<small>${Object.values(T.season)[1]}</small>${T.steps[1]}`) + sign('→') + box(img('nouvelles/canicule'), `<small>${Object.values(T.season)[2]}</small>${T.steps[2]}`) + sign('→') + box(thing('oeuf'), `<small>${Object.values(T.season)[3]}</small>${T.steps[3]}`);
    case 'secret': return box('<span class="cartemini">?</span>', T.kAlone) + sign('→') + box(pawn('volt', 'malin') + pawn('bivouac', 'inquiet'), T.kBluff) + sign('→') + box(shopArt('glacier'), T.kChoose);
    case 'panier': return box(shopArt('moulin'), T.shop.moulin) + sign('+') + box(shopArt('boulangerie'), T.shop.boulangerie) + sign('+') + box(shopArt('glacier'), T.shop.glacier) + sign('=') + box(shopArt('panier'), T.shop.panier, 'bien');
    case 'mamie': return box(pawn('mamie') + thing('billets'), T.kSame) + sign('→') + box(shopArt('panier'), T.kNever) + sign('→') + box(thing('couronne'), T.kBeat, 'bien');
    case 'renard': return box(pawn('renard') + slate('', -rules.foxDrop), T.kAll) + sign('→') + box(pawn('cire', 'malin'), T.kStay) + sign(T.kOr) + box(pawn('rafale', 'panique'), T.kFlee) + sign('→') + box(die(4), T.kDie);
    default: return '';
  }
}
