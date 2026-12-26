# Installer, mettre en ligne, comprendre le code

[Retour à la présentation](../README.md) · [Les règles](regles.md)

## Installer et jouer

Il faut un ordinateur relié à la TV, un téléphone ou une tablette par joueur sur le même Wi-Fi, et [Node.js](https://nodejs.org) 18 ou plus. Rien d'autre à installer.

- **Sur Mac :** double-clic sur `Lancer Couac Street.command`.
- **Ailleurs :** `node server.js`, puis ouvrir `http://localhost:4242`.

Mettez la page en plein écran sur la TV (le bouton, ou la touche F), puis scannez le QR code. Si macOS demande d'autoriser les connexions entrantes, acceptez : c'est ce qui laisse entrer les téléphones. Un seul appareil peut accueillir plusieurs joueurs.

Le navigateur attend un geste avant de jouer du son : touchez « Activer le son » sur la TV (ou la barre d'espace à l'accueil). Le menu règle la musique, les bruitages et la voix du guide séparément, et la touche M coupe tout. Chaque téléphone a son propre bouton, en bas de page.

Une partie en cours est gardée même si l'ordinateur ou un téléphone redémarre. La barre d'espace fait avancer la partie sans attendre un joueur absent.

### Jouer seul

Sur l'écran d'accueil, choisissez « Jouer seul » ; « À plusieurs » ramène à la partie sur la TV. Quitter un mode ne perd pas la partie en cours. L'adresse directe est `http://localhost:4242/solo`, ou la même adresse Wi-Fi depuis un téléphone. Pas besoin de TV : tout tient sur un seul écran. Vous jouez contre deux canards fictifs et Mamie Colvert, avec les mêmes règles qu'à plusieurs.

Chaque canard a son caractère. Il ne voit que ce qu'un vrai joueur verrait à sa place, et il attend toujours que vous ayez choisi. Quand il reçoit une nouvelle secrète, il en parle : vrai, ou bluff ? Trois niveaux de rivaux : Tranquilles, Malins, Coriaces. Une partie quittée se reprend depuis l'accueil.

### Mettre en ligne

Le jeu peut aussi tourner sur Internet, sur l'offre gratuite de [Cloudflare](https://workers.cloudflare.com) : chacun ouvre un lien, sans rien installer, et les téléphones n'ont plus besoin d'être sur le même Wi-Fi. Dans le dossier du jeu, avec Node.js 22.19 ou plus :

```
npx wrangler deploy
```

La première fois, la commande ouvre le navigateur pour créer un compte ou s'y connecter, puis donne l'adresse du jeu. L'offre gratuite ne demande pas de carte bancaire. Relancer la commande met le jeu à jour.

Une partie de 10 ans à quatre fait environ 550 requêtes au plus, et Cloudflare en offre 100 000 par jour : à peu près 180 parties de ce genre par jour, bien plus en solo. Au-delà, sur l'offre gratuite, rien n'est facturé : le jeu ne répond plus jusqu'à minuit, heure universelle. Les images et les sons ne comptent pas. Une partie s'efface un jour après le dernier geste.

Pour l'essayer sur son ordinateur : `npx wrangler dev`.

## Le code

- `engine.js` : les règles, sans réseau ni affichage. Tous les réglages sont en haut du fichier.
- `bots.js` : les canards fictifs, leurs caractères et leurs trois niveaux. Ils décident uniquement d'après l'écran d'un joueur.
- `salle.js` : une partie et ses joueurs, qui a le droit de faire quoi, ce que chaque écran voit.
- `server.js` : la version maison. Synchronise la TV et les téléphones, sans dépendance.
- `en-ligne.mjs` et `wrangler.jsonc` : la version Internet, chez Cloudflare. `public/_redirects` et `public/_headers` ne servent qu'à elle. Les protections de `_headers` (scripts du jeu seulement, aucun script écrit dans une page) sont répétées dans `server.js` : un test vérifie qu'elles restent identiques. Après un changement de vidéo : `node outils/video/tailles.js`.
- `public/lien.js` : relie chaque écran au jeu, à la maison comme en ligne.
- `public/` : l'écran TV (`tv.*`), les téléphones (`phone.*`), ce que le mode solo y ajoute (`solo.*`), les images communes (`art.js`), tout ce que le guide explique (`guide.js`) et les autres textes (`i18n.js`), en français et en anglais.
- `public/son/voix/fr/` et `en/` : la voix du guide, un fichier par phrase, nommé d'après son identifiant dans `guide.js`. Une phrase absente reste muette.
- `public/art/` : les sculptures, les quatre saisons, les quinze nouvelles et les logos.
- `public/video/fr/` et `en/` : une courte vidéo par notion, nommée comme la leçon de `guide.js`. La TV la joue quand la leçon s'ouvre, on peut la passer ou la revoir. Si la vidéo ne part pas, la leçon écrite suffit. `outils/video/` les fabrique, à partir des images, des voix et des musiques du jeu.
- `public/son.js` et `public/son/` : le lecteur, les 9 musiques et les 51 bruitages. `outils/son/` les fabrique, à partir de partitions et de calculs écrits en Python.
- `public/ecoute.html` : tous les sons à essayer un par un, sur `http://localhost:4242/ecoute.html`.
- `npm test` : les tests, dont 1000 parties complètes.

Pour jouer en anglais, touchez « English version » sur l'écran d'accueil ou dans le menu de la TV ; les téléphones suivent. Les animations se calment d'elles-mêmes si l'appareil est réglé sur « réduire les animations ». Tout fonctionne sans Internet, il suffit que les appareils partagent le même Wi-Fi.
