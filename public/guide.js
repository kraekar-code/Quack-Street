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
      'At the end of the game, the richest duck wins.',
    ]],
    part: ['Buying a share', [
      'Here are three shops. Buying a share means owning a small piece of a shop.',
      'The slate shows the price of one share. If the price goes up, your share is worth more. If it goes down, it is worth less.',
    ]],
    nouvelles: ['The autumn news', [
      'Good news raises the price of a shop.',
      'Bad news lowers it. Watch the slates!',
      'There are two every autumn, right after you buy. The first is announced in advance, the second is a surprise.',
    ]],
    oeufs: ['The winter eggs', [
      'Every winter, a share in the Windmill or the Bakery lays an egg: that is 10 Quacks for you, and you keep the share.',
      'The Ice cream stand lays none: it reinvests what it earns. After a good year, it buys one more cart, and its price goes up by 20 Quacks.',
      'With it, you get nothing right away. You earn on the day you sell your share for more.',
    ]],
    glacier: ['Three characters', [
      'The Windmill is careful, the Bakery is balanced. The Ice cream stand is ambitious: it can win big, or lose big.',
      'It all depends on summer. If it is hot, its price gains 50 Quacks. If it rains, it loses 50.',
      'Every spring, the forecast gives the odds. Buy before the heat, sell before the rain. But nothing is ever certain!',
    ]],
    annee: ['One year, four seasons', [
      'In spring, you get your pay and the forecast. In summer, you buy shares.',
      'In autumn, the news moves the prices. And in winter, you collect your eggs.',
      'There, you know how to play! I will explain each new thing when it comes.',
    ]],
    secret: ['Secret news', [
      'No more public news! From now on, both pieces of news are secret.',
      'Every year, two players each get one on their screen, taking turns. The TV shows who has it, but not what it says.',
      'Keep it to yourself, or say whatever you like to trick the others. Nothing forces you to talk about it.',
    ]],
    panier: ['The Big Basket', [
      'Here is something new to buy: the Big Basket. It holds a small piece of all three shops.',
      'If one shop falls, the other two soften the blow. It is less risky.',
    ]],
    mamie: ['Granny plays too!', [
      'I have been playing since the first year, with the same salary as you.',
      'I only buy the Big Basket, so a little of the whole market, and I never sell.',
      'From now on, you will see me in the ranking. Try to beat me!',
    ]],
    metiers: ['Learn a trade', [
      'Here is something new to buy: a trade. It costs 100 Quacks, once, and you can only learn one.',
      'After that, your salary goes up by 20 Quacks every year, and your trade gives you a little power.',
      'There are four trades, and each one can only be taken once. First come, first served!',
    ]],
    durs: ['Hard knocks', [
      'A leaking roof, a sunken boat... At the end of autumn, a surprise bill can land on you.',
      'If you do not have enough money, you must sell shares in a rush, and that is expensive.',
      'Everyone will get two every ten years, me included. Keep a little money aside!',
    ]],
    emprunt: ['The loan', [
      'You can borrow 200 Quacks, right away, to buy more shares.',
      'Three years later, you pay back 260. If you do not have them, you must sell.',
      'If your shares climb, you earn more. If they fall, you lose more.',
    ]],
    patron: ['Become the boss', [
      'Whoever owns the most shares of a shop becomes its boss. You need at least two.',
      'Every winter, the boss collects a golden egg: 30 Quacks.',
      'Someone buys more than the boss? They take over. If it is a tie, the boss stays.',
    ]],
    becs: ['Pecks', [
      'Every spring, you get a peck card. Play it or keep it: two cards at most.',
      'Pinch some money, read a secret, buy a share off someone... Choose in secret, then everything happens at once.',
      'A duck can only be targeted once a year, and never the last one in the ranking.',
    ]],
    brevet: ['Patents', [
      'Bosses can now file a patent: an invention for their shop. The first one costs 150 Quacks, the next ones cost more.',
      'Every winter, the patent earns you 10 Quacks for each share you own in that shop, up to five shares. Nobody else gets that money.',
      'You are no longer the boss? The patent stays yours. But if you sell all your shares there, it earns nothing.',
    ]],
    folie: ['The craze!', [
      'Everybody rushes to the same shop: its price has just jumped by 60 Quacks!',
      'You can sell now, or keep your shares and hope for more.',
      'Then we roll the die. Two times out of three, the bubble bursts, and the price tumbles.',
    ]],
    bourse: ['Going public', [
      'A brand new company is selling its first shares. Three at most for each player.',
      'Its price will move for three days, hidden in three envelopes. You read one of them in secret: then stake, or bluff.',
      'Next, the three days are opened one by one. The price can take off, or fall to zero and go bankrupt. At the end, everyone sells.',
    ]],
    pret: ['The town loan', [
      'The town wants to repair the jetty. You can lend it money, 100 Quacks at a time.',
      'Every winter, it pays you 10 Quacks for each loan. In the third winter, it also gives you back your 100 Quacks.',
      'The fox and bad news cannot touch it. But your money is locked away, and a loan never goes up in price, unlike the Big Basket.',
    ]],
    renard: ['The fox!', [
      'Everybody is scared: every price has just lost 30 Quacks.',
      'You can stay and keep your shares, or fly away and sell everything right now, losing 10 Quacks per share.',
      'Then we roll the die. Two times out of three, the fox leaves and prices go back up.',
    ]],
  },
  real: {
    part: 'In real life, this is a share too, and its price is quoted on the stock market.',
    oeufs: 'In real life, these eggs are dividends. Young companies rarely pay them.',
    glacier: 'In real life, a price that moves a lot is called volatile.',
    secret: 'In real life, using secret news is forbidden: it is called insider trading.',
    panier: 'In real life, this basket is called an index fund.',
    metiers: 'In real life too, learning a trade is an investment, often the best one.',
    durs: 'In real life, this is why people keep an emergency fund before they invest.',
    emprunt: 'In real life, this is called leverage. It has ruined people who were very sure of themselves.',
    patron: 'In real life, whoever owns the most shares has the most say in decisions.',
    becs: 'In real life, spreading a false rumour to move a price is forbidden.',
    brevet: 'In real life too, a patent protects an invention: whoever wants to use it has to pay.',
    folie: 'In real life, this is called a speculative bubble. Nobody knows when it will burst.',
    bourse: 'In real life, this is called an IPO. A new company sells shares to everyone, and nobody knows if it will become huge or disappear.',
    pret: 'In real life, this is called a bond. It is calmer than shares, and it often earns less.',
    renard: 'In real life, this big scare is called a stock market crash.',
  },
  steps: {
    'paie-depart': ['Here are 300 Quacks each', 'This is your money. You will use it to buy shares.'],
    paie: ['It is payday!', 'Here is your salary. And here is the summer forecast.'],
    'paie-derniere': ['Last year!', 'Here is your last salary. This is your last chance to invest.'],
    'achats-debut': ['What would you like to buy?', 'Choose your shares on your screen. You can also keep your money.'],
    achats: ['Time to choose', 'If you have secret news, look at it. Then buy or sell on your screen.'],
    'achats-faits': ['This is what everyone owns', 'Now, what was the weather like this summer?'],
    becs: ['Pecks!', 'This is what just happened.'],
    factures: ['Time to pay!', 'What you owe, you pay. If you are short of money, you sell shares.'],
    'paie-metier': ['It is payday!', 'A trade pays off: some of you earn more. And here is the summer forecast.'],
    'ete-chaud': ['What a hot summer!', 'The Ice cream stand sold plenty: its price soars.'],
    'ete-pluie': ['It rained all summer!', 'The Ice cream stand sold almost nothing.'],
    dixans: ['Ten more years!', 'Life gets more expensive: your salary doubles, and so do the costs. Money that sleeps is worth less than before.'],
    division: ['One share becomes two', 'It had become too expensive, so we cut it in half. Your fortune does not change.'],
    compte: ['What did you harvest?', 'Salary, eggs, share prices... This is everything the year brought you.'],
    classement: ['And now, the ranking!', 'Who climbs? Who drops? Let us start from the bottom.'],
    vote: ['Stay or fly away?', 'Vote in secret on your screen.'],
    de: ['Will the fox leave?', 'Roll the die on a screen. From 1 to 4, it goes.'],
    'folie-choix': ['Sell or keep?', 'Choose in secret on your screen.'],
    'folie-de': ['Will the bubble burst?', 'Roll the die on a screen. From 1 to 4, it bursts.'],
    'folie-eclate': ['Pop, the bubble has burst!', 'Those who sold in time are smiling. The others lose 90 Quacks per share.'],
    'folie-monte': ['Incredible, it keeps climbing!', 'Those who kept their shares gain another 40 Quacks each. They were lucky.'],
    'bourse-choix': ['Who wants to stake?', 'Read your envelope in secret, then choose how many shares to take.'],
    'bourse-jours': ['The price is about to move!', 'Open the three days one by one, on a screen.'],
    'bourse-envol': ['It ends higher!', 'Everyone sells. Those who staked pocket the gain.'],
    'bourse-baisse': ['It ends lower!', 'Everyone sells. Those who staked get back less than they put in.'],
    'bourse-faillite': ['Bankrupt!', 'The company closes its doors. All the money staked is lost.'],
    'renard-part': ['It is leaving!', 'Prices go back up by 40 Quacks. Those who kept their shares benefit.'],
    'renard-reste': ['Ouch, it bites again!', 'Prices lose another 40 Quacks. Patience does not win every time.'],
    oeufs: ['The eggs are here!', 'Each share has laid one, except at the Ice cream stand. Collect them on your screen!'],
    'glacier-grandit': ['A good year at the Ice cream stand', 'It reinvests what it earned: one more cart, and its price goes up by 20 Quacks.'],
    'glacier-attend': ['A tough year at the Ice cream stand', 'It earned nothing to reinvest: no new cart this winter, and its price stays put.'],
    'oeufs-2': ['The eggs are here!', 'With the egg money, you can buy more shares, which will lay eggs too.'],
    'oeufs-4': ['The eggs are here!', 'Selling costs 10 Quacks per share. Changing your mind all the time gets expensive.'],
    'oeufs-6': ['The eggs are here!', 'Look at the Big Basket: it climbs more slowly, but it falls less far.'],
    'oeufs-8': ['The eggs are here!', 'A falling price is only a loss if you sell.'],
    'oeufs-9': ['The eggs are here!', 'The earlier you start, the more eggs pile up.'],
    'fin-couac': ['The Grand Quack!', 'You did better than the whole market. Well done, truly!'],
    'fin-mamie': ['The game is over', 'I guessed nothing: I bought a little of everything, every year, and never sold.'],
  },
  news: {
    'bon-vent': 'Fair wind! The Windmill goes up.', 'grosse-commande': 'Big order of flour! The Windmill goes up.',
    'pas-de-vent': 'Not a breath of wind. The Windmill goes down.', 'meule-cassee': 'The millstone is broken. The Windmill goes down.',
    'file-attente': 'What a queue for bread! The Bakery goes up.', 'baguette-or': 'First prize in the contest! The Bakery goes up.',
    'four-panne': 'The oven is down. The Bakery goes down.', 'pain-brule': 'The bread is burnt. The Bakery goes down.',
    canicule: 'What a heatwave! The Ice cream stand soars.', 'parfum-vedette': 'A new star flavour! The Ice cream stand soars.',
    'ete-pluvieux': 'It rained all summer. The Ice cream stand tumbles.', 'tout-fondu': 'The freezer broke down! The Ice cream stand tumbles.',
    'grand-soleil': 'What a lovely autumn! All three shops go up.', renard: 'The fox! Every price plunges.', 'coin-coin': 'Pointless quacking. Nothing changes.',
  },
} : {
  lessons: {
    bienvenue: ['Bienvenue sur la mare !', [
      'Moi, c’est Mamie Colvert. Je vais tout vous expliquer, pas à pas.',
      'Vous recevez chacun 300 Couacs, la monnaie de la mare. À vous de bien les dépenser.',
      'À la fin de la partie, le canard le plus riche gagne.',
    ]],
    part: ['Acheter une part', [
      'Voici trois commerces. Acheter une part, c’est posséder un petit morceau d’un commerce.',
      'L’ardoise montre le prix d’une part. Si le prix monte, votre part vaut plus. S’il baisse, elle vaut moins.',
    ]],
    nouvelles: ['Les nouvelles de l’automne', [
      'Une bonne nouvelle fait monter le prix d’un commerce.',
      'Une mauvaise nouvelle le fait baisser. Regardez bien les ardoises !',
      'Il y en a deux chaque automne, juste après vos achats. La première est annoncée d’avance, la seconde est une surprise.',
    ]],
    oeufs: ['Les œufs de l’hiver', [
      'Chaque hiver, une part du Moulin ou de la Boulangerie pond un œuf : c’est 10 Couacs pour vous, et vous gardez la part.',
      'Le Glacier ne pond pas : il réinvestit ce qu’il gagne. Après une bonne année, il s’offre un chariot de plus, et son prix monte de 20 Couacs.',
      'Avec lui, vous ne touchez rien tout de suite. Vous gagnez le jour où vous revendez votre part plus cher.',
    ]],
    glacier: ['Trois caractères', [
      'Le Moulin est prudent, la Boulangerie est équilibrée. Le Glacier est ambitieux : il peut gagner gros, ou perdre gros.',
      'Tout dépend de l’été. S’il fait chaud, son prix gagne 50 Couacs. S’il pleut, il en perd 50.',
      'Chaque printemps, la météo annonce les chances. Achetez avant la chaleur, vendez avant la pluie. Mais rien n’est jamais sûr !',
    ]],
    annee: ['Une année, quatre saisons', [
      'Au printemps, vous recevez votre paie, et la météo. En été, vous achetez des parts.',
      'À l’automne, les nouvelles font bouger les prix. Et l’hiver, vous ramassez vos œufs.',
      'Voilà, vous savez jouer ! J’expliquerai chaque nouveauté quand elle arrivera.',
    ]],
    secret: ['Les nouvelles secrètes', [
      'Fini les nouvelles publiques ! Maintenant, les deux nouvelles de l’année sont secrètes.',
      'Chaque année, deux joueurs en reçoivent une sur leur écran, à tour de rôle. La TV montre qui, mais pas quoi.',
      'Gardez-la pour vous, ou racontez ce que vous voulez pour piéger les autres. Rien ne vous oblige à en parler.',
    ]],
    panier: ['Le Grand Panier', [
      'Voici une nouvelle chose à acheter : le Grand Panier. Il contient un petit morceau des trois commerces.',
      'Si un commerce chute, les deux autres amortissent. C’est moins risqué.',
    ]],
    mamie: ['Moi aussi, je joue !', [
      'Je joue depuis la première année, avec le même salaire que vous.',
      'Je n’achète que le Grand Panier, donc un peu de tout le marché, et je ne vends jamais.',
      'À partir de maintenant, vous me verrez dans le classement. Essayez donc de me battre !',
    ]],
    metiers: ['Apprendre un métier', [
      'Voici une nouvelle chose à acheter : un métier. Il coûte 100 Couacs, une seule fois, et on n’en apprend qu’un.',
      'Ensuite, votre salaire augmente de 20 Couacs chaque année, et votre métier vous donne un petit pouvoir.',
      'Il y a quatre métiers, et chacun ne peut être pris qu’une fois. Premier arrivé, premier servi !',
    ]],
    durs: ['Les coups durs', [
      'Un toit qui fuit, une barque qui coule... À la fin de l’automne, une facture surprise peut vous tomber dessus.',
      'Si vous n’avez pas assez d’argent, il faut vendre des parts en urgence, et ça coûte cher.',
      'Chacun en recevra deux tous les dix ans, moi aussi. Gardez un petit bas de laine !',
    ]],
    emprunt: ['L’emprunt', [
      'Vous pouvez emprunter 200 Couacs, tout de suite, pour acheter plus de parts.',
      'Trois ans après, vous en rendez 260. Si vous ne les avez pas, il faut vendre.',
      'Si vos parts montent, vous gagnez plus. Si elles baissent, vous perdez plus.',
    ]],
    patron: ['Devenir le patron', [
      'Celui qui a le plus de parts d’un commerce en devient le patron. Il en faut au moins deux.',
      'Chaque hiver, le patron ramasse un œuf d’or : 30 Couacs.',
      'Quelqu’un achète plus de parts que lui ? Il prend sa place. À égalité, le patron reste.',
    ]],
    becs: ['Les coups de bec', [
      'Chaque printemps, vous recevez une carte coup de bec. Jouez-la ou gardez-la : deux cartes au plus.',
      'Chiper de l’argent, lire un secret, racheter une part... Choisissez en secret, puis tout se joue d’un coup.',
      'Un canard n’est visé qu’une fois par an, et jamais le dernier du classement.',
    ]],
    brevet: ['Les brevets', [
      'Les patrons peuvent maintenant déposer un brevet : une invention pour leur commerce. Le premier coûte 150 Couacs, les suivants coûtent plus cher.',
      'Chaque hiver, le brevet vous rapporte 10 Couacs pour chaque part que vous avez dans ce commerce, jusqu’à cinq parts. Et cet argent est pour vous seul.',
      'Vous n’êtes plus patron ? Le brevet reste à vous. Mais si vous vendez toutes vos parts de ce commerce, il ne rapporte plus rien.',
    ]],
    folie: ['La folie !', [
      'Tout le monde se rue sur le même commerce : son prix vient de bondir de 60 Couacs !',
      'Vous pouvez vendre maintenant, ou garder vos parts et espérer encore mieux.',
      'Ensuite, on lance le dé. Deux fois sur trois, la bulle éclate, et le prix dégringole.',
    ]],
    bourse: ['L’entrée en bourse', [
      'Une toute nouvelle entreprise vend ses premières parts. Trois au maximum par joueur.',
      'Son prix va bouger pendant trois jours, cachés dans trois enveloppes. Vous en lisez une, en secret : à vous de miser, ou de bluffer.',
      'Ensuite, on ouvre les trois jours, un par un. Le prix peut s’envoler, ou tomber à zéro : c’est la faillite. À la fin, tout le monde revend.',
    ]],
    pret: ['Le prêt à la ville', [
      'La ville veut réparer le ponton. Vous pouvez lui prêter de l’argent, 100 Couacs à la fois.',
      'Chaque hiver, elle vous verse 10 Couacs par prêt. Au troisième hiver, elle vous rend aussi vos 100 Couacs.',
      'Le renard et les mauvaises nouvelles n’y peuvent rien. Mais votre argent est bloqué, et un prêt ne prend jamais de valeur, contrairement au Grand Panier.',
    ]],
    renard: ['Le renard !', [
      'Tout le monde a peur : tous les prix viennent de perdre 30 Couacs.',
      'Vous pouvez rester et garder vos parts, ou vous envoler : tout vendre maintenant, en perdant 10 Couacs par part.',
      'Ensuite, on lance le dé. Deux fois sur trois, le renard s’en va et les prix remontent.',
    ]],
  },
  // Lu en dernier : « lecon-<clé>-vrai »
  real: {
    part: 'Dans la vraie vie, une part s’appelle une action, et son prix est un cours de bourse.',
    oeufs: 'Dans la vraie vie, ces œufs sont des dividendes. Les jeunes entreprises en versent rarement.',
    glacier: 'Dans la vraie vie, un prix qui bouge beaucoup est dit volatil.',
    secret: 'Dans la vraie vie, utiliser une nouvelle secrète est interdit : c’est un délit d’initié.',
    panier: 'Dans la vraie vie, ce panier s’appelle un fonds indiciel.',
    metiers: 'Dans la vraie vie aussi, apprendre un métier est un investissement, souvent le meilleur.',
    durs: 'Dans la vraie vie, c’est pour ça qu’on garde une épargne de précaution avant d’investir.',
    emprunt: 'Dans la vraie vie, on appelle ça l’effet de levier. Il a ruiné des gens très sûrs d’eux.',
    patron: 'Dans la vraie vie, celui qui a le plus d’actions pèse le plus dans les décisions.',
    becs: 'Dans la vraie vie, lancer une fausse rumeur pour faire bouger un prix est interdit.',
    brevet: 'Dans la vraie vie aussi, un brevet protège une invention : pour s’en servir, il faut payer.',
    folie: 'Dans la vraie vie, cela s’appelle une bulle spéculative. Personne ne sait quand elle va éclater.',
    bourse: 'Dans la vraie vie aussi, une jeune entreprise vend ses parts à tout le monde. Personne ne sait si elle deviendra géante, ou si elle disparaîtra.',
    pret: 'Dans la vraie vie, cela s’appelle une obligation. C’est plus calme qu’une action, et souvent, cela rapporte moins.',
    renard: 'Dans la vraie vie, cette grande frayeur s’appelle un krach.',
  },
  steps: {
    'paie-depart': ['Voici 300 Couacs pour chacun', 'C’est votre argent. Il va vous servir à acheter des parts.'],
    paie: ['C’est jour de paie !', 'Votre salaire tombe. Et voici la météo de l’été.'],
    'paie-derniere': ['Dernière année !', 'Voici votre dernier salaire. C’est votre dernière chance d’investir.'],
    'achats-debut': ['Que voulez-vous acheter ?', 'Choisissez vos parts sur votre écran. Vous pouvez aussi garder votre argent.'],
    achats: ['À vous de choisir', 'Si vous avez une nouvelle secrète, regardez-la. Puis achetez ou vendez sur votre écran.'],
    'achats-faits': ['Voici ce que chacun possède', 'Et maintenant, quel temps a-t-il fait cet été ?'],
    becs: ['Coups de bec !', 'Voici ce qui vient de se jouer.'],
    factures: ['Il faut payer !', 'Ce que l’on doit, on le paie. Si l’argent manque, on vend des parts.'],
    'paie-metier': ['C’est jour de paie !', 'Un métier, ça rapporte : certains gagnent plus. Et voici la météo de l’été.'],
    'ete-chaud': ['Quelle chaleur !', 'Le Glacier a tout vendu : son prix s’envole.'],
    'ete-pluie': ['Il a plu tout l’été !', 'Le Glacier n’a presque rien vendu.'],
    dixans: ['Dix ans de plus !', 'La vie augmente : votre salaire double, et les dépenses aussi. L’argent qui dort vaut donc moins qu’avant.'],
    division: ['Une part en devient deux', 'Elle était devenue trop chère, alors on la coupe en deux. Votre fortune ne change pas.'],
    compte: ['Qu’avez-vous récolté ?', 'Le salaire, les œufs, le prix des parts... Voici tout ce que l’année vous a apporté.'],
    classement: ['Et maintenant, le classement !', 'Qui monte ? Qui descend ? On commence par le dernier.'],
    vote: ['Rester ou s’envoler ?', 'Votez en secret sur votre écran.'],
    de: ['Le renard va-t-il partir ?', 'Lancez le dé sur un écran. De 1 à 4, il s’en va.'],
    'folie-choix': ['Vendre ou garder ?', 'Choisissez en secret sur votre écran.'],
    'folie-de': ['La bulle va-t-elle éclater ?', 'Lancez le dé sur un écran. De 1 à 4, elle éclate.'],
    'folie-eclate': ['Et pof, la bulle éclate !', 'Ceux qui ont vendu à temps sourient. Les autres perdent 90 Couacs par part.'],
    'folie-monte': ['Incroyable, ça monte encore !', 'Ceux qui ont gardé gagnent encore 40 Couacs par part. Ils ont eu de la chance.'],
    'bourse-choix': ['Qui veut miser ?', 'Lisez votre enveloppe en secret, puis choisissez combien de parts prendre.'],
    'bourse-jours': ['Le prix va bouger !', 'Ouvrez les trois jours, un par un, sur un écran.'],
    'bourse-envol': ['Ça finit plus haut !', 'Tout le monde revend. Ceux qui ont misé empochent le gain.'],
    'bourse-baisse': ['Ça finit plus bas !', 'Tout le monde revend. Ceux qui ont misé récupèrent moins que leur mise.'],
    'bourse-faillite': ['Faillite !', 'L’entreprise ferme ses portes. Tout l’argent misé est perdu.'],
    'renard-part': ['Il s’en va !', 'Les prix remontent de 40 Couacs. Ceux qui ont gardé leurs parts en profitent.'],
    'renard-reste': ['Aïe, il mord encore !', 'Les prix perdent encore 40 Couacs. La patience ne gagne pas à tous les coups.'],
    oeufs: ['Les œufs sont là !', 'Chaque part en a pondu un, sauf au Glacier. Ramassez-les sur votre écran !'],
    'glacier-grandit': ['Bonne année au Glacier', 'Il réinvestit ce qu’il a gagné : un chariot de plus, et son prix monte de 20 Couacs.'],
    'glacier-attend': ['Mauvaise année au Glacier', 'Il n’a rien gagné à réinvestir : pas de nouveau chariot cet hiver, et son prix ne bouge pas.'],
    'oeufs-2': ['Les œufs sont là !', 'Avec l’argent des œufs, vous pouvez acheter d’autres parts, qui pondront à leur tour.'],
    'oeufs-4': ['Les œufs sont là !', 'Vendre coûte 10 Couacs par part. Changer d’avis sans arrêt finit par coûter cher.'],
    'oeufs-6': ['Les œufs sont là !', 'Regardez le Grand Panier : il grimpe moins vite, mais il tombe moins bas.'],
    'oeufs-8': ['Les œufs sont là !', 'Un prix qui baisse n’est une perte que si l’on vend.'],
    'oeufs-9': ['Les œufs sont là !', 'Plus on commence tôt, plus les œufs s’accumulent.'],
    'fin-couac': ['Grand Couac !', 'Vous avez fait mieux que tout le marché. Bravo, vraiment !'],
    'fin-mamie': ['La partie est finie', 'Je n’ai rien deviné : j’ai acheté un peu de tout, chaque année, sans jamais vendre.'],
  },
  news: {
    'bon-vent': 'Bon vent ! Le Moulin monte.', 'grosse-commande': 'Grosse commande de farine ! Le Moulin monte.',
    'pas-de-vent': 'Pas un souffle de vent. Le Moulin baisse.', 'meule-cassee': 'La meule est cassée. Le Moulin baisse.',
    'file-attente': 'Quelle file d’attente pour le pain ! La Boulangerie monte.', 'baguette-or': 'Premier prix du concours ! La Boulangerie monte.',
    'four-panne': 'Le four est en panne. La Boulangerie baisse.', 'pain-brule': 'Le pain a brûlé. La Boulangerie baisse.',
    canicule: 'Quelle canicule ! Le Glacier s’envole.', 'parfum-vedette': 'Un nouveau parfum vedette ! Le Glacier s’envole.',
    'ete-pluvieux': 'Il a plu tout l’été. Le Glacier dégringole.', 'tout-fondu': 'Le congélateur est en panne ! Le Glacier dégringole.',
    'grand-soleil': 'Quel bel automne ! Les trois commerces montent.', renard: 'Le renard ! Tous les prix plongent.', 'coin-coin': 'Un coin-coin inutile. Rien ne change.',
  },
});

// En français, un signe double ne commence jamais une ligne, et « a-t-il » ne se coupe pas.
if (LANG === 'fr') for (const group of [GUIDE.lessons, GUIDE.steps]) for (const lines of Object.values(group)) lines.forEach((l, i) => { lines[i] = Array.isArray(l) ? l.map(glue) : glue(l); });
function glue(t) { return t.replace(/ ([:;!?])/g, '\u00a0$1').replace(/-(t-)?(il|elle|tu|vous)\b/g, (m) => m.replace(/-/g, '\u2060-\u2060')); }

// Un petit schéma par leçon : on doit comprendre sans lire.
function sketch(key, rules) {
  const box = (art, label, cls = '') => `<div class="case ${cls}">${art}<b>${label}</b></div>`;
  const sign = (t) => `<span class="signe">${t === '→' ? '<i class="vers"></i>' : t}</span>`;
  const slate = (n, d) => `<span class="prixmini">${n && n + COIN}${d ? delta(d) : ''}</span>`;
  const egg = `<span class="oeufmini">${thing('oeuf')}+${rules.egg}</span>`;
  switch (key) {
    case 'bienvenue': return box(thing('billets'), T.k300(rules.start)) + sign('→') + box(shopArt('moulin') + shopArt('boulangerie'), T.kInvest) + sign('→') + box(thing('couronne'), T.kRichest);
    case 'part': return box(shopArt('boulangerie') + slate(100), T.kBuy) + sign('→') + box(shopArt('boulangerie') + slate(130, 30), T.kWorthMore, 'bien') + sign(T.kOr) + box(shopArt('boulangerie') + slate(80, -20), T.kWorthLess, 'mal');
    case 'nouvelles': return box(img('nouvelles/file-attente') + slate(100, 20), T.kGood, 'bien') + box(img('nouvelles/meule-cassee') + slate(100, -20), T.kBad, 'mal');
    case 'oeufs': return box(shopArt('moulin') + egg, T.kEgg, 'bien') + box(shopArt('boulangerie') + egg, T.kEgg, 'bien') + box(`${thing('oeuf')}<i class="vers"></i>${shopArt('glacier')}${shopArt('glacier')}${slate('', rules.growth)}`, T.kGrows, 'bien');
    case 'glacier': {
      const who = (a, art) => box(`${shopArt(a)}${art}`, `<small>${T.shop[a]}</small>${T.risk[a]}`);
      return who('moulin', slate('±10')) + who('boulangerie', slate('±20')) + who('glacier', `<span><span class="paire">${thing('soleil')}${slate('', rules.heat)}</span><span class="paire">${thing('pluie')}${slate('', rules.rain)}</span></span>`);
    }
    case 'annee': return box(thing('billets'), `<small>${Object.values(T.season)[0]}</small>${T.steps[0]}`) + sign('→') + box(shopArt('boulangerie'), `<small>${Object.values(T.season)[1]}</small>${T.steps[1]}`) + sign('→') + box(img('nouvelles/baguette-or'), `<small>${Object.values(T.season)[2]}</small>${T.steps[2]}`) + sign('→') + box(thing('oeuf'), `<small>${Object.values(T.season)[3]}</small>${T.steps[3]}`);
    case 'secret': return box(LETTER, T.kAlone) + sign('→') + box(pawn('volt', 'malin') + pawn('bivouac', 'inquiet'), T.kBluff) + sign('→') + box(shopArt('glacier'), T.kChoose);
    case 'metiers': return Object.keys(T.trade).map((k) => box(tradeArt(k), `${T.trade[k][0]}<small>${fill(T.trade[k][1])}</small>`)).join('');
    case 'durs': return box(BILL + slate('', -80), T.bill.toit) + sign('→') + box(thing('billets'), T.kPay, 'bien') + sign(T.kOr) + box(shopArt('moulin') + slate('', -rules.sellFee - rules.rush), T.kRush, 'mal');
    case 'emprunt': return box(thing('billets') + slate('', rules.loan), T.kNow) + sign('→') + box(shopArt('boulangerie'), T.kBuy) + sign('→') + box(BILL + slate('', -rules.owed), T.kLater(rules.loanYears), 'mal');
    case 'patron': return box(`${shopArt('boulangerie')}${pawn('rafale', 'content')}`, T.kMost) + sign('→') + box(`<span class="oeufmini">${thing('oeuf', 'dor')}+${rules.goldenEgg}</span>`, T.kEgg, 'bien');
    case 'becs': return ['vol', 'longuevue', 'rachat', 'parapluie'].map((k) => box(becArt(k), T.becs[k][0])).join('');
    case 'panier': return box(shopArt('moulin'), T.shop.moulin) + sign('+') + box(shopArt('boulangerie'), T.shop.boulangerie) + sign('+') + box(shopArt('glacier'), T.shop.glacier) + sign('=') + box(shopArt('panier'), T.shop.panier, 'bien');
    case 'mamie': return box(pawn('mamie') + thing('billets'), T.kSame) + sign('→') + box(shopArt('panier'), T.kNever) + sign('→') + box(thing('couronne'), T.kBeat, 'bien');
    case 'brevet': return box(`${pawn('rafale', 'content')}${slate('', -rules.brevetCost)}`, T.kFile) + sign('→') + box(`${shopArt('moulin')}<span class="brevetmini">${INVENTIONS.moulin[0]}</span>`, T.brevet.moulin[0]) + sign('→') + box(`<span class="oeufmini">${thing('oeuf', 'dor')}+${rules.brevetGain}</span>`, T.kForever, 'bien');
    case 'folie': return box(bubble(shopArt('boulangerie')) + slate('', rules.surge), T.kCraze) + sign('→') + box(thing('billets'), T.crazeSell, 'bien') + sign(T.kOr) + box(pawn('volt', 'malin'), T.crazeKeep) + sign('→') + box(die(4), T.kPop, 'mal');
    case 'bourse': return box(`${FIRMS[0]}${slate(rules.stake)}`, T.ipoShort) + sign('→') + box(LETTER, T.kAlone) + sign('→') + box(`${slate('', rules.stake * 1.5)}`, T.ipoUp, 'bien') + sign(T.kOr) + box(`<span class="prixmini">0${COIN}</span>`, T.ipoBust, 'mal');
    case 'pret': return box(TOWN + slate('', -rules.bond), T.kLend) + sign('→') + box(`<span class="prixmini">${delta(rules.coupon)}</span><span class="prixmini">${delta(rules.coupon)}</span><span class="prixmini">${delta(rules.coupon)}</span>`, T.kThree, 'bien') + sign('+') + box(thing('billets') + slate('', rules.bond), T.kBack, 'bien');
    case 'renard': return box(pawn('renard') + slate('', -rules.foxDrop), T.kAll) + sign('→') + box(pawn('cire', 'malin'), T.kStay) + sign(T.kOr) + box(pawn('rafale', 'panique'), T.kFlee) + sign('→') + box(die(4), T.kDie);
    default: return '';
  }
}
