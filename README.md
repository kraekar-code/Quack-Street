<p align="center"><img src="docs/images/banniere-fr.webp" alt="Couac Street : la mare et ses commerces sur la TV, les achats sur un téléphone" width="100%"></p>

<p align="center"><b>Français</b> · <a href="README.en.md">English</a></p>

# Couac Street

**Trois commerces, une mare, un renard. Et une grand-mère qui devient riche en ne faisant presque rien.**

Couac Street est un jeu de société pour le salon. La mare s’affiche sur la TV, chacun joue en secret sur son téléphone, et tout le monde se parle, se vante ou bluffe à voix haute. Vous achetez des parts du Moulin, de la Boulangerie et du Glacier. Les prix montent, les prix tombent. À la fin, le canard le plus riche gagne.

Et sans avoir ouvert un manuel, vous savez ce qu’est une action, un dividende, un fonds indiciel ou un krach.

- **De 2 à 4 joueurs**, ou **seul** contre des canards joués par l’ordinateur, dès 10 ans.
- **De 10 à 45 minutes** environ, selon la durée choisie : 10, 20 ou 30 ans de vie à la mare.
- **Aucune règle à lire avant** : une seule idée nouvelle à la fois, racontée par Mamie Colvert.
- **Gratuit**, sans publicité, sans compte à créer, en français et en anglais.

[**Essayer le jeu**](#essayer-le-jeu) · [Une année à la mare](#une-année-à-la-mare) · [Ce qu’on apprend](#ce-quon-apprend) · [Toutes les règles](docs/regles.md)

## Pourquoi ce jeu

L’argent accompagne toute une vie, mais l’investissement s’apprend rarement à l’école, et encore plus rarement en s’amusant. On en entend parler tard, avec des mots compliqués, souvent quand il y a déjà quelque chose à perdre.

Couac Street est né de cette envie : découvrir les bases de l’investissement autour d’une vraie partie, avec de la chance, des retournements et de la mauvaise foi. Ici, on peut se tromper sans rien perdre. On vend trop tôt, on panique devant le renard, on met tout dans le Glacier, et on recommence.

## Une année à la mare

Chacun démarre avec 300 Couacs, la monnaie de la mare. Chaque année a quatre saisons.

**Printemps.** La paie tombe, et la météo de l’été s’affiche.

**Été.** Tout le monde achète et vend en même temps, sur son écran. Puis le soleil ou la pluie décide du sort du Glacier.

<img src="docs/images/ete-fr.webp" alt="L’été : le prix d’une part de chaque commerce, et la fortune de chacun" width="100%">

**Automne.** Les nouvelles font bouger les prix. Certains les ont reçues en avance, dans une lettre secrète. L’ont-ils dit ? Ont-ils menti ?

<img src="docs/images/automne-fr.webp" alt="L’automne : la Gazette de la mare annonce un four en panne, la Boulangerie perd 20" width="100%">

**Hiver.** Les parts pondent des œufs, que chacun ramasse du bout du doigt. Puis le classement se dévoile, du dernier au premier.

<img src="docs/images/hiver-fr.webp" alt="L’hiver : le classement de l’année 7" width="100%">

### Tout se joue sur votre téléphone

Acheter, lire une lettre secrète, ramasser ses œufs, et en solo, écouter ce que racontent les rivaux.

<img src="docs/images/telephones-fr.webp" alt="Quatre écrans de téléphone : les achats, une lettre secrète, la récolte des œufs, le mode solo" width="100%">

### Et parfois, tout s’emballe

| Le renard | L’entrée en bourse |
| --- | --- |
| <img src="docs/images/renard-fr.webp" alt="Le renard est sur le ponton : rester ou s’envoler ?"> | <img src="docs/images/bourse-fr.webp" alt="Le Coq à piles entre en bourse à 100 la part"> |
| Tous les prix plongent. Rester, ou s’envoler en vendant tout ? Chacun vote en secret, puis le dé décide. | Le Coq à piles vaut 100 la part. Et dans trois jours ? Chacun lit une seule enveloppe, puis mise. |

Patrons, brevets, coups de bec, métiers, factures, emprunt, bulles : ces nouveautés s’ajoutent une par une, au fil des parties. [Toutes les règles sont ici.](docs/regles.md)

## Battre Mamie Colvert

Mamie joue contre vous à chaque partie. Elle n’a aucune information, ne devine rien et ne vend jamais. Elle achète juste, tous les ans, un petit morceau des trois commerces. Et elle est redoutable.

<img src="docs/images/fin-fr.webp" alt="Fin de partie : Léa bat Mamie Colvert de 230 Couacs" width="100%">

Finir premier des joueurs, c’est gagner. Battre aussi Mamie, c’est le **Grand Couac**.

## Ce qu’on apprend

Le jeu montre d’abord, puis donne le vrai mot.

| À la mare | Dans la vraie vie |
| --- | --- |
| La part d’un commerce | Une action |
| L’œuf pondu chaque hiver | Un dividende |
| Le Glacier, qui s’envole ou s’effondre selon la météo | La volatilité |
| Le Grand Panier, un morceau des trois commerces | Un fonds indiciel |
| Le renard | Un krach |
| La folie autour d’un commerce | Une bulle spéculative |
| Le prêt à la ville | Une obligation |
| L’emprunt | L’effet de levier |
| La lettre secrète | Une information privilégiée. L’utiliser en vrai s’appelle un délit d’initié |

Les gains sont volontairement bien plus rapides que dans la réalité. Couac Street est un jeu, pas un conseil financier.

## Essayer le jeu

Il faut un ordinateur, relié à la TV si vous jouez à plusieurs, un téléphone ou une tablette par joueur sur le même Wi-Fi, et [Node.js](https://nodejs.org) 18 ou plus. Rien d’autre à installer.

```
git clone https://github.com/kraekar-code/Quack-Street.git
cd Quack-Street
node server.js
```

Ouvrez ensuite `http://localhost:4242`, choisissez « À plusieurs » ou « Jouer seul », et scannez le QR code avec les téléphones. En solo, un seul écran suffit. Le bouton de langue est sur chaque accueil et en bas de chaque téléphone.

Sans la commande `git` : bouton vert **Code**, puis **Download ZIP**. Sur Mac, un double-clic sur `Lancer Couac Street.command` remplace les commandes.

Le détail, la mise en ligne et l’organisation du code sont dans [le guide technique](docs/technique.md).

## Participer

Le jeu est jeune et change vite. Un avis après une partie, un bug, une idée : [ouvrez une « issue »](https://github.com/kraekar-code/Quack-Street/issues). Racontez surtout où vous avez hésité et à quel moment vous avez ri.

## Licence

Le code est ouvert, sans usage commercial : chacun peut le récupérer, jouer, le modifier et le partager gratuitement, mais pas le vendre. L'auteur du projet garde ce droit. Pour un usage commercial, demandez-lui l'autorisation en ouvrant une « issue ».

| Quoi | Licence |
| --- | --- |
| Le code, y compris `outils/` et `test/` | [PolyForm Noncommercial 1.0.0](LICENSE.md) |
| Les images, les logos, les musiques, les bruitages, les voix, les vidéos et les textes du jeu | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.fr), crédit : « Couac Street, projet kraekar-code/Quack-Street » |
| Les vrais canards, les polices, les QR codes | La licence de leurs auteurs, voir les crédits |

Proposer une modification, c'est accepter qu'elle soit publiée sous ces licences et que l'auteur du projet puisse aussi l'utiliser commercialement.

## Crédits

Direction artistique « La Mare en boîte », projet kraekar-code/Quack-Street : origine et adaptations dans [`public/art/LICENCES.md`](public/art/LICENCES.md). Musiques et bruitages originaux, et vrais canards enregistrés par Denis Chardonnet (BigSoundBank, CC0) : fabrication et instruments dans [`public/son/LICENCES.md`](public/son/LICENCES.md). Polices Londrina Solid et Overlock (SIL Open Font License 1.1, textes dans `public/fonts/`). QR codes par qrcode-generator de Kazuhiko Arase ([licence MIT](public/vendor/qrcode-LICENCE.txt)).
