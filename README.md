# Couac Street

Un jeu de société familial pour apprendre à investir, au bord d'une mare aux canards. La mare, les prix et les événements s'affichent sur la TV. Chaque joueur a son argent, ses parts et ses nouvelles secrètes sur son téléphone. Tout s'explique pas à pas, sans lire de règles avant.

2 à 4 joueurs, dès 10 ans, 10, 20 ou 30 ans de jeu au choix (de 10 à 45 minutes environ).

## Jouer

Il faut un ordinateur relié à la TV, un téléphone ou une tablette par joueur sur le même Wi-Fi, et [Node.js](https://nodejs.org) 18 ou plus. Rien d'autre à installer.

- **Sur Mac :** double-clic sur `Lancer Couac Street.command`.
- **Ailleurs :** `node server.js`, puis ouvrir `http://localhost:4242`.

Mettez la page en plein écran sur la TV (le bouton, ou la touche F), puis scannez le QR code. Si macOS demande d'autoriser les connexions entrantes, acceptez : c'est ce qui laisse entrer les téléphones. Un seul appareil peut accueillir plusieurs joueurs.

Le navigateur attend un geste avant de jouer du son : touchez « Activer le son » sur la TV (ou la barre d'espace à l'accueil). Le menu règle la musique, les bruitages et la voix du guide séparément, et la touche M coupe tout. Chaque téléphone a son propre bouton, en bas de page.

Une partie en cours est gardée même si l'ordinateur ou un téléphone redémarre. La barre d'espace fait avancer la partie sans attendre un joueur absent.

### Jouer seul

Sur l'écran d'accueil, choisissez « Jouer seul » ; « À plusieurs » ramène à la partie sur la TV. Quitter un mode ne perd pas la partie en cours. L'adresse directe est `http://localhost:4242/solo`, ou la même adresse Wi-Fi depuis un téléphone. Pas besoin de TV : tout tient sur un seul écran. Vous jouez contre deux canards fictifs et Mamie Colvert, avec les mêmes règles qu'à plusieurs.

Chaque canard a son caractère. Il ne voit que ce qu'un vrai joueur verrait à sa place, et il attend toujours que vous ayez choisi. Quand il reçoit une nouvelle secrète, il en parle : vrai, ou bluff ? Trois niveaux de rivaux : Tranquilles, Malins, Coriaces. Une partie quittée se reprend depuis l'accueil.

### Mettre en ligne

Le jeu peut aussi tourner sur Internet, sur l'offre gratuite de [Cloudflare](https://workers.cloudflare.com) : chacun ouvre un lien, sans rien installer, et les téléphones n'ont plus besoin d'être sur le même Wi-Fi. Dans ce dossier, avec Node.js 22.19 ou plus :

```
npx wrangler deploy
```

La première fois, la commande ouvre le navigateur pour créer un compte ou s'y connecter, puis donne l'adresse du jeu. L'offre gratuite ne demande pas de carte bancaire. Relancer la commande met le jeu à jour.

Une partie de 10 ans à quatre fait environ 550 requêtes au plus, et Cloudflare en offre 100 000 par jour : à peu près 180 parties de ce genre par jour, bien plus en solo. Au-delà, sur l'offre gratuite, rien n'est facturé : le jeu ne répond plus jusqu'à minuit, heure universelle. Les images et les sons ne comptent pas. Une partie s'efface un jour après le dernier geste.

Pour l'essayer sur son ordinateur : `npx wrangler dev`.

## Les règles en bref

Une partie dure 10, 20 ou 30 années de quatre saisons, au choix sur l'écran d'accueil. Chacune a son moment, et son décor reste à l'écran jusqu'à la suivante. Chacun démarre avec 300 Couacs, la monnaie de la mare.

1. **Printemps, la paie et la météo.** 100 par an à partir de la deuxième année. La météo de l'été s'affiche sur six cases : chaque soleil est une chance sur six qu'il fasse chaud.
2. **Été, les achats.** Tout le monde choisit en même temps sur son écran. Acheter est gratuit, vendre coûte 10 par part. On peut changer d'avis tant que les autres n'ont pas fini. Pour chaque commerce, le téléphone montre ce que les parts ont coûté, ce qu'elles valent et le gain. Puis on découvre le temps qu'il a fait : chaud, le Glacier gagne 50 ; pluvieux, il perd 50.
3. **Automne, les nouvelles.** Il y en a deux par an : la première est annoncée avant les achats, la seconde est une surprise. Elles se réalisent tout de suite, une par une : elles ne se contredisent jamais, et on passe à la suivante quand tout le monde a lu, et les flèches de la TV (ou du clavier) permettent de revenir en arrière.
4. **Hiver, les œufs.** Chaque part pond un œuf de 10, que chacun ramasse sur son écran, commerce par commerce. Personne n'est bloqué par un joueur absent : la récolte se termine 20 secondes après le premier joueur prêt, et les œufs oubliés sont comptés. Le Glacier ne pond pas : il réinvestit ce qu'il gagne. Si son prix a monté dans l'année, il s'offre un chariot de plus et gagne encore 20 ; sinon, rien. Puis le compte de l'année montre d'où vient la fortune de chacun.

Chaque commerce a son caractère : le Moulin est prudent, la Boulangerie équilibrée, le Glacier ambitieux. Un didacticiel présente ces bases avant la première année. Ensuite, une seule idée nouvelle à la fois, expliquée quand elle arrive :

- **Année 3, la nouvelle secrète.** Il n'y a plus de nouvelle publique : les deux de l'année sont envoyées à deux joueurs, à tour de rôle. Tout le monde sait qui les a. En parler, se taire ou bluffer : au choix.
- **Année 5, le Grand Panier.** Un morceau des trois commerces, au prix de leur moyenne. Mamie Colvert, qui joue toute seule, en achète depuis le début : elle se présente et entre au classement.
- **Année 7 ou 8, le renard.** Tous les prix perdent 30. Chacun vote en secret : rester, ou s'envoler en vendant tout. Puis le dé décide : de 1 à 4, les prix remontent de 40, sinon ils perdent encore 40. Il peut revenir une fois.

### La fin de l'année, en deux temps

D'abord la récolte : le salaire, les œufs, les œufs d'or, puis le prix des parts et les dépenses s'ajoutent un par un devant chaque canard. Ensuite le classement, du dernier au premier, avec qui monte, qui descend et qui dépasse qui. Les totaux sont cachés depuis l'automne pour garder le suspense. La barre d'espace passe à la suite.

### Les parties de 20 et 30 ans

- **Tous les dix ans, la vie augmente.** Le salaire, l'œuf d'or, les coups de bec, les métiers, les factures, l'emprunt, les brevets, les mises en bourse et les prêts doublent.
- **Une part trop chère devient deux.** À partir de 400, elle est coupée en deux parts à moitié prix : la fortune ne change pas.
- Les factures et le renard reviennent tout au long de la partie.

### Les nouveautés, une par partie

Sur l'écran d'accueil, « Nouveautés » ajoute des règles au choix. La première partie commence avec les patrons, puis le jeu en propose une de plus après chaque partie finie.

- **Les patrons.** Qui a le plus de parts d'un commerce (deux au moins) le dirige et ramasse un œuf d'or de 30 chaque hiver. À égalité, le patron en place reste. Dès l'année 4, le patron peut déposer un brevet dans son commerce : un par an, trois par commerce, pour 150, puis 300, puis 450. Chaque hiver, le brevet rapporte à son inventeur, et à lui seul, 10 par part qu'il a dans ce commerce, jusqu'à 5 parts. Il garde son brevet même s'il n'est plus patron.
- **Les coups de bec.** Dès l'année 3, une carte chaque printemps, à jouer en secret ou à garder (deux au plus) : prendre 30 à un joueur, lire sa lettre, lui acheter une part de force, lancer une fausse rumeur, recevoir 30, se protéger. On ne vise ni deux fois le même canard dans l'année, ni le dernier du classement.
- **Les métiers.** Dès l'année 2, apprendre un métier coûte 100, ajoute 20 à chaque salaire suivant et donne un pouvoir. Un seul par joueur, et chacun est unique : journaliste (une lettre secrète de plus), météorologue (une météo juste 5 fois sur 6), négociant (vend sans frais, et 20 de rabais par an sur ses achats), fermier (un œuf de plus par tranche de cinq parts dans un commerce).
- **Les coups durs.** Dès l'année 3, chacun reçoit deux factures tous les dix ans, de 60 à 90, à la fin d'un automne. Si l'argent manque, il faut vendre en urgence : 30 de frais par part, jamais plus de la moitié du prix. Mamie en reçoit aussi. Personne ne descend sous zéro.
- **L'emprunt.** Dès l'année 4, recevoir 200 et rendre 260 trois ans après. La dette est retirée de la fortune.
- **Les grands événements.** Dès l'année 6, tous les trois ou quatre ans, jamais l'année du renard. La folie : le prix d'un commerce bondit de 60, chacun vend ou garde en secret, puis le dé décide (de 1 à 4, la bulle éclate et il perd 90 ; sinon il gagne encore 40). L'entrée en bourse, au printemps : une nouvelle entreprise vend ses parts 100 pièce, trois au plus par joueur. Son prix bouge pendant trois jours (−50, +10 ou +50, aussi probables), cachés dans trois enveloppes. Chacun en lit une en secret et mise. Puis on ouvre les jours un par un, et tout le monde revend. À zéro, c'est la faillite.
- **Le prêt à la ville.** Dès l'année 6, prêter 100 rapporte 10 chaque hiver pendant trois hivers, puis la ville rend les 100. Ni les nouvelles ni le renard n'y touchent, mais l'argent est bloqué : le reprendre pour payer une facture coûte 30. Le Grand Panier rapporte un peu plus en moyenne, mais il peut baisser.

Le plus riche des joueurs gagne ; s'il bat aussi Mamie, c'est le Grand Couac. Le guide donne à chaque fois le vrai mot : action, dividende, fonds indiciel, krach, délit d'initié.

Les gains sont volontairement bien plus rapides que dans la vraie vie, où personne ne reçoit non plus de nouvelle fiable en avance.

## Le code

- `engine.js` : les règles, sans réseau ni affichage. Tous les réglages sont en haut du fichier.
- `bots.js` : les canards fictifs, leurs caractères et leurs trois niveaux. Ils décident uniquement d'après l'écran d'un joueur.
- `salle.js` : une partie et ses joueurs, qui a le droit de faire quoi, ce que chaque écran voit.
- `server.js` : la version maison. Synchronise la TV et les téléphones, sans dépendance.
- `en-ligne.mjs` et `wrangler.jsonc` : la version Internet, chez Cloudflare. `public/_redirects` et `public/_headers` ne servent qu'à elle. Après un changement de vidéo : `node outils/video/tailles.js`.
- `public/lien.js` : relie chaque écran au jeu, à la maison comme en ligne.
- `public/` : l'écran TV (`tv.*`), les téléphones (`phone.*`), ce que le mode solo y ajoute (`solo.*`), les images communes (`art.js`), tout ce que le guide explique (`guide.js`) et les autres textes (`i18n.js`), en français et en anglais.
- `public/son/voix/fr/` et `en/` : la voix du guide, un fichier par phrase, nommé d'après son identifiant dans `guide.js`. Une phrase absente reste muette.
- `public/art/` : les sculptures, les quatre saisons, les quinze nouvelles et les logos.
- `public/video/fr/` : une courte vidéo par notion, nommée comme la leçon de `guide.js`. La TV la joue quand la leçon s'ouvre, on peut la passer ou la revoir. En anglais, ou si la vidéo ne part pas, la leçon écrite suffit. `outils/video/` les fabrique, à partir des images, des voix et des musiques du jeu.
- `public/son.js` et `public/son/` : le lecteur, les 9 musiques et les 51 bruitages. `outils/son/` les fabrique, à partir de partitions et de calculs écrits en Python.
- `public/ecoute.html` : tous les sons à essayer un par un, sur `http://localhost:4242/ecoute.html`.
- `npm test` : les tests, dont 1000 parties complètes.

Pour jouer en anglais (Quack Street), touchez « English version » sur l'écran d'accueil ou dans le menu de la TV ; les téléphones suivent. Les animations se calment d'elles-mêmes si l'appareil est réglé sur « réduire les animations ». Tout fonctionne sans Internet, il suffit que les appareils partagent le même Wi-Fi.

## Licence

Le code est ouvert, sans usage commercial : chacun peut le récupérer, jouer, le modifier et le partager gratuitement, mais pas le vendre. L'auteur du projet garde ce droit. Pour un usage commercial, demandez-lui l'autorisation en ouvrant une « issue ».

| Quoi | Licence |
| --- | --- |
| Le code, y compris `outils/` et `test/` | [PolyForm Noncommercial 1.0.0](LICENSE.md) |
| Les images, les logos, les musiques, les bruitages, les voix, les vidéos et les textes du jeu | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.fr), crédit : « Couac Street, projet kraekar-code/Quack-Street » |
| Les vrais canards, les polices, les QR codes | La licence de leurs auteurs, voir les crédits |

Proposer une modification, c'est accepter qu'elle soit publiée sous ces licences et que l'auteur du projet puisse aussi l'utiliser commercialement.

*In English: free to use, change and share for noncommercial purposes. Code: PolyForm Noncommercial 1.0.0. Art, sound, voices, videos and texts: CC BY-NC 4.0. Third-party parts keep their own licences. By contributing, you agree to these licences and also let the project owner use your contribution commercially.*

## Crédits

Direction artistique « La Mare en boîte », projet kraekar-code/Quack-Street : origine et adaptations dans [`public/art/LICENCES.md`](public/art/LICENCES.md). Musiques et bruitages originaux, et vrais canards enregistrés par Denis Chardonnet (BigSoundBank, CC0) : fabrication et instruments dans [`public/son/LICENCES.md`](public/son/LICENCES.md). Polices Londrina Solid et Overlock (SIL Open Font License 1.1, textes dans `public/fonts/`). QR codes par qrcode-generator de Kazuhiko Arase ([licence MIT](public/vendor/qrcode-LICENCE.txt)).
