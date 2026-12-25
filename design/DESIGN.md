# Couac Street / Quack Street
## La Mare en boîte

La table du salon continue dans la TV. Les billets passent de main en main, les pions en bois peint posent leurs pattes au bord de l’eau et le téléphone garde les secrets. Le renard croit que personne n’a vu sa queue dépasser du ponton.

[Voir les planches](README.md) · [Essayer les maquettes après téléchargement](index.html) · [Licences et provenance](SOURCES.md)

### Lire la mare

L’œil doit d’abord trouver le lieu, puis le prix, puis la décision à prendre. Les emplacements restent stables. Sur le Grand Panier, l’épi, la baguette et la glace expliquent la diversification sans définition supplémentaire. Le risque se lit aussi dans la silhouette. Le moulin a une base large, la boulangerie un auvent en mouvement, le glacier des roues.

La direction retenue associe le bois des véritables jeux de table à des silhouettes dessinées pour une lecture de loin. Les concepts en volume de [la distribution](personnages/distribution.png) et [la mare](etape-1/boite.png) servent de références. Pour le navigateur, superposer les pions SVG aux décors fixes en PNG. Ne pas charger les planches de recherche dans la partie.

### Couleurs

| Jeton CSS | Hex | Rôle |
| --- | --- | --- |
| --felt | #163C34 | Feutre vert, encre des titres, prix, ruban de consigne, choix actif |
| --deep | #0C2925 | Ombre et fond extérieur de la présentation |
| --butter | #FFF3CF | Ivoire mat des plaques et texte sur le feutre |
| --paper | #FFFAF0 | Fond uni des écrans privés |
| --honey | #FFCA54 | Action principale, repère de saison, sceau du secret |
| --gold | #E8AA38 | Miel des becs, détails du bois et des épis |
| --wood | #CC8542 | Tranche des plaques et boutons, lumière du bois |
| --bark | #673A20 | Gravure, chanfrein dans l’ombre |
| --lake | #3684B6 | Bleu de référence de l’eau en été, chapeau de Ciré |
| --clay | #D86031 | Fourrure du renard et terre cuite des toitures |
| --up | #126044 | Hausse, triangle haut et signe plus |
| --down | #9E301F | Baisse, triangle bas et signe moins |
| Blanc | #FFFFFF | Texte des pastilles de variation |

Les valeurs de peinture sont les couleurs de référence. Les faces exposées au soleil et les facettes dans l’ombre utilisent des nuances locales. Réserver les aplats aux textes. Pas de prix directement sur l’eau, même en hiver.

Contrastes calculés sur les aplats sRGB. Ivoire sur feutre ≈ 10,97:1, feutre sur miel ≈ 7,99:1, blanc sur hausse ≈ 7,55:1 et blanc sur baisse ≈ 7,25:1. Associer **▲ +** à une hausse, **▼ −** à une baisse et **= Stable** à un résultat neutre. Prévoir pour le lecteur d’écran une phrase comme « Moulin en hausse de … ». Ne jamais demander de trouver uniquement « le vert ».

### Lettres et enseigne

- **Bree Serif Regular** pour les titres et les noms des lieux. **Nunito Sans ExtraBold** pour les consignes, prix, quantités et boutons. Utiliser les fichiers locaux de [polices](polices/), avec repli sur Georgia et sans-serif. Éviter les capitales prolongées.
- À 1920 × 1080, viser 108 px pour le cours principal, 75 px pour une annonce, 50 px pour les noms des lieux, 40 px pour les consignes et au moins 35 px pour les indications secondaires. Utiliser des chiffres tabulaires et une espace insécable pour les milliers. Ne pas ajouter de devise réelle.
- Sur téléphone, titres de 31 à 35 px, texte de 16 à 20 px, explications secondaires de 15 px et plus. Les boutons principaux font au moins 56 px de haut. Les commandes de quantité font au moins 46 × 50 px.
- Les deux logos [Couac Street](logos/couac-street.svg) et [Quack Street](logos/quack-street.svg) ont le même cadre et des lettres converties en tracés. La patte palmée sépare les deux mots. Conserver autour du logo une marge d’au moins la hauteur de cette patte. L’inclinaison de l’enseigne est facultative, jamais celle des prix.
- Français par défaut. Prévoir environ 30 % de marge sur les consignes et accepter deux lignes. Les images de jeu ne portent ni intitulé ni chiffre de règle. Remplacer les chaînes au rendu et le fichier du logo au changement de langue. Pour « Glacier », le sens anglais est « Ice cream stand ». Pour « Grand Panier », préférer « Big Basket ». La traduction complète des écrans reste à faire.

### Pions et jeu d’acteur

| Pion | Silhouette et accessoire | Intention |
| --- | --- | --- |
| Bivouac | Crème, corps trapu, sac olive et tapis roulé | Calcule si sa réserve suffira pour l’hiver |
| Rafale | Cou droit, tête vert sapin et longue écharpe rouge | Prend le vent avant de miser |
| Ciré | Corps brun arrondi, immense chapeau de pluie bleu | Trouve toujours une raison de sourire sous la pluie |
| Volt | Dos horizontal, ailes pointues, lunettes d’aviateur | Déjà prêt à bondir avant la fin de la phrase |
| Mamie Colvert | Chignon argenté, lunettes rondes et châle prune | Achète le Grand Panier et le conserve avec un petit sourire |
| Renard | Museau bas, oreilles droites, queue arquée au bout crème | Se croit discret, sursaute quand les canards s’envolent |

Les noms des quatre joueurs sont proposés pour les maquettes. Laisser le prénom choisi par le joueur visible à côté de son pion dans le jeu. Lier l’identifiant du pion au joueur au début de la partie, indépendamment de la couleur. Mamie est un repère public, sans vote humain.

Dans `personnages/`, composer le chemin avec **identifiant-expression.svg**. Les identifiants sont `bivouac`, `rafale`, `cire`, `volt`, `mamie`, `renard`. Les fichiers partagent un cadre 300 × 260 transparent.

| Suffixe | Lecture immédiate | Usage |
| --- | --- | --- |
| content | Œil en arc, sourire et éclat | Réception des œufs ou victoire |
| inquiet | Sourcil relevé, goutte et bec tendu | Dépense ou mauvaise nouvelle publique |
| malin | Paupière basse, sourire en coin | Pose de repos, bluff et entrée du renard |
| panique | Œil rond, bouche ouverte et traits d’alerte | Surprise très brève après un choc collectif |

Ne jamais changer l’expression d’un pion public selon la carte secrète du joueur, son ordre en préparation ou son vote non révélé. Pendant la négociation, conserver les mêmes poses pour tous. Garder Mamie calme pendant le krach. Réserver sa pose paniquée à un gag hors décision. Le renard ne montre ni crocs ni griffes.

### Illustration

1. Dessiner d’abord la masse découpée comme dans du tilleul. Donner à chaque pièce un détail identifiable sans couleur. Contrôler à taille réduite et en niveaux de gris.
2. Éclairer depuis le haut gauche. Ajouter un chanfrein clair, une face médiane et une tranche dans l’ombre. Quelques courbes fines suffisent pour le veinage. L’ombre ovale reste sous les pattes.
3. Réutiliser le même épi, le même pain et le même cornet sur le panier et les nouvelles. Éviter les textures sur les zones de texte. Ne pas intégrer les vraies coupures de billets au dessin.
4. Conserver le décor en arrière-plan avec un cadrage fixe 16:9. Les quatre PNG d’origine mesurent 1672 × 941 et sont ajustés au cadre TV. Les cerisiers fleurissent au printemps, la rive verdit en été, les feuillages roussissent en automne et le lac gèle en hiver. Le nom de la saison reste écrit en haut.
5. Les SVG sont autonomes. Les charger comme images afin d’isoler les identifiants des dégradés. Pour les rendre directement dans le DOM, préfixer les identifiants internes de chaque instance. Les dessins ne nécessitent aucune police réseau.

### Les quinze nouvelles

| Destination | Images de gauche à droite dans le catalogue | Sens visuel |
| --- | --- | --- |
| Moulin | Bon vent, Grosse commande, Pas de vent, Meule cassée | Rafales, sacs de farine, manche à air molle, pierre fendue |
| Boulangerie | File d’attente, Baguette d’or, Four en panne, Pain brûlé | Canards alignés, trophée doré, four barré, fumée |
| Glacier | Canicule, Parfum vedette, Été pluvieux, Tout a fondu | Soleil et cornet, étoiles, pluie, flaque rose |
| Toute la mare | Grand soleil, Le renard !, Coin-coin inutile | Ciel dégagé, intrus roux, bruit sans effet |

Les illustrations sont dans `nouvelles/`. Le tableau `catalogue.n` de [maquettes.js](maquettes.js) associe chaque titre français à son nom de fichier. Le moteur fournit le bénéficiaire, la variation réelle et les conséquences sur le panier. Un titre traduit ne doit jamais servir de clé de calcul.

### Télévision et téléphone

La TV conserve une marge de sécurité de 5 % sur chaque côté, soit 96 px horizontalement et 54 px verticalement à 1920 × 1080. Seul le décor peut déborder. Pour un autre ratio, conserver le cadre et ajouter des bandes. Vérifier depuis le canapé qu’un joueur peut annoncer le lieu, le cours et la prochaine action sans s’avancer.

| Vue TV | Lecture et donnée à relier |
| --- | --- |
| Accueil | Logo, objectif face à Mamie, pions et attente. Réserver l’espace de l’invitation au code ou au QR de connexion fourni par l’hôte. |
| Marché | Moulin, Boulangerie, Glacier et Grand Panier, dans cet ordre. Un prix dominant et une ligne de risque par lieu. Les ordres restent privés. |
| Révélation | Une nouvelle à la fois. Indiquer le lieu, l’ancienne et la nouvelle valeur, puis le sens de variation. Distinguer la distribution d’œufs du changement de cours. |
| Renard | Baisse collective, effet de chaque départ et appel au vote simultané. Aucun vote individuel visible. |
| Classement | Montrer les fortunes triées, Mamie comprise. Nommer le meilleur joueur humain. Réserver « Grand Couac » au cas où il bat aussi Mamie. |

Sur mobile, garder le format portrait et limiter la largeur du contenu sur iPad. Placer l’action principale sous le pouce, en tenant compte des marges système. Pour la nouvelle, maintenir le bouton ou la touche Espace puis relâcher. Masquer aussi lors d’une annulation tactile, de la perte de focus ou du changement d’onglet. La maquette simule la discrétion visuelle. En production, seul le téléphone concerné doit recevoir le secret.

À l’achat ou à la vente, distinguer quantité, prix unitaire et total physique à remettre ou recevoir. Pour le vote, les deux options partent sans présélection. Le joueur peut changer d’avis avant validation. Effacer le choix après validation et n’afficher sur la TV que l’avancement collectif jusqu’à la clôture.

### Mouvement

| Moment | Geste conseillé |
| --- | --- |
| Changement de saison | Fondu de 350 ms sur le décor seul. Ne pas déplacer la rive. |
| Nouvelle | Poser la carte en 320 ms avec un seul petit rebond. Les chiffres restent stables. |
| Cours | Déplacement de 8 px vers le haut ou le bas en 180 ms puis arrêt. Maintenir le signe visible. |
| Œufs | Faire arriver un œuf en 250 ms, puis afficher le total en texte. Éviter une animation par unité. |
| Renard | Entrée basse en 420 ms, arrêt soudain, queue en retard de 90 ms. Aucun flash ni tremblement d’écran. |
| Validation privée | Remplacer immédiatement le contenu secret, sans transition révélatrice. |

Animer en priorité `transform` et `opacity`. Pas de boucle décorative pendant les calculs. Avec `prefers-reduced-motion: reduce`, présenter directement l’état final. Les maquettes montrent la pose des cartes et les transitions d’écran. Les autres mouvements sont des indications pour l’intégration.

### Livraison et contrôle

- [index.html](index.html), [maquettes.css](maquettes.css) et [maquettes.js](maquettes.js) forment une présentation locale. Le catalogue, les données d’exemple et les événements de démonstration sont isolés du jeu. Aucun accès au serveur ou aux sauvegardes. Les validations ne persistent pas.
- Les captures de [la galerie](README.md) remplacent les nombres variables par des repères. Les prix, salaires, années, dividendes, votes et scores réels doivent venir du moteur, sans recopier les exemples de la présentation.
- Les scènes TV, le sélecteur des nouvelles, les commandes privées et les ressources ont été vérifiés dans Chromium. Avant intégration, refaire un essai sur la TV à trois mètres et dans Safari sur iPhone et iPad, avec un prénom long, un prix à plusieurs chiffres, du texte anglais et une partie sans victoire sur Mamie.
