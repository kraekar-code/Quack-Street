# Couac Street

Un jeu de société familial pour apprendre à investir, au bord d'une mare aux canards. La mare, les prix et les événements s'affichent sur la TV. Chaque joueur tient sa nouvelle secrète et ses choix sur son téléphone, et de vrais billets de Monopoly dans la main.

2 à 4 joueurs, dès 10 ans, environ 45 minutes visées.

## Jouer

Il faut un ordinateur relié à la TV, un téléphone ou une tablette par joueur sur le même Wi-Fi, et [Node.js](https://nodejs.org) 18 ou plus. Rien d'autre à installer.

- **Sur Mac :** double-clic sur `Lancer Couac Street.command`.
- **Ailleurs :** `node server.js`, puis ouvrir `http://localhost:4242`.

Mettez la page en plein écran sur la TV (Menu, puis Plein écran), puis scannez le QR code. Si macOS demande d'autoriser les connexions entrantes, acceptez : c'est ce qui laisse entrer les téléphones. Un seul appareil peut accueillir plusieurs joueurs.

Le navigateur attend un geste avant de jouer du son : touchez « Activer le son » sur la TV (ou la barre d'espace à l'accueil). Le menu règle la musique et les bruitages séparément, et la touche M coupe tout. Chaque téléphone a son propre bouton, en bas de page.

Une partie en cours est gardée même si l'ordinateur ou un téléphone redémarre. La barre d'espace fait avancer la partie sans attendre un joueur absent.

## Les règles en bref

Une partie dure 8 années de 4 saisons. Billets utiles : 10, 20, 50, 100 et 500.

1. **Printemps.** 100 de salaire, plus 10 d'intérêt par centaine en billets (200 de plus pour démarrer la première année).
2. **Été.** Chacun lit en secret une des cinq nouvelles de l'année, puis on discute, on bluffe, on négocie. À tour de rôle, on achète (sans frais) ou on vend (20 de frais par part).
3. **Automne.** Les nouvelles sont révélées et les prix bougent.
4. **Hiver.** Les parts pondent des œufs (10 par an, sauf le Glacier), on paie sa nourriture, de plus en plus chère, et un dé peut coûter une tuile de 50.

**Le renard** fait perdre 30 à chaque commerce. Chacun vote en secret : rester, ou s'envoler en vendant tout, sans pouvoir acheter l'été suivant. Chaque départ fait baisser les prix de 10 de plus. Les années suivantes, un dé décide s'il repart ; les prix remontent alors de 40.

**Mamie Colvert** joue toute seule. Elle achète du Grand Panier (la moyenne des trois commerces) et ne vend que si elle y est forcée. Le plus riche des joueurs gagne ; s'il la bat aussi, c'est le Grand Couac.

Les gains sont volontairement bien plus rapides que dans la vraie vie, où personne ne reçoit non plus de nouvelle fiable en avance.

## Le code

- `engine.js` : les règles, sans réseau ni affichage. Tous les réglages sont en haut du fichier.
- `server.js` : synchronise la TV et les téléphones, sans dépendance.
- `public/` : l'écran TV (`tv.*`), les téléphones (`phone.*`), les images communes (`art.js`) et tous les textes en français et en anglais (`i18n.js`).
- `public/art/` : les sculptures, les quatre saisons, les quinze nouvelles et les logos.
- `public/son.js` et `public/son/` : le lecteur, les 9 musiques et les 51 bruitages. `outils/son/` les fabrique, à partir de partitions et de calculs écrits en Python.
- `public/ecoute.html` : tous les sons à essayer un par un, sur `http://localhost:4242/ecoute.html`.
- `npm test` : les tests, dont 1000 parties complètes.

Pour jouer en anglais (Quack Street), touchez « English version » sur l'écran d'accueil ou dans le menu de la TV ; les téléphones suivent. Les animations se calment d'elles-mêmes si l'appareil est réglé sur « réduire les animations ». Tout fonctionne sans Internet, il suffit que les appareils partagent le même Wi-Fi.

## Crédits

Direction artistique « La Mare en boîte », projet kraekar-code/Quack-Street, CC BY 4.0 : origine et adaptations dans [`public/art/LICENCES.md`](public/art/LICENCES.md). Musiques et bruitages originaux, CC BY 4.0, et vrais canards enregistrés par Denis Chardonnet (BigSoundBank, CC0) : fabrication et instruments dans [`public/son/LICENCES.md`](public/son/LICENCES.md). Polices Bree Serif et Nunito Sans (SIL Open Font License 1.1, textes dans `public/fonts/`). QR codes par qrcode-generator de Kazuhiko Arase (licence MIT).
