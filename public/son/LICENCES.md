# Crédits et licences des sons

**Couac Street, projet [kraekar-code/Quack-Street](https://github.com/kraekar-code/Quack-Street), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.fr).**

Copie, partage et adaptation libres, avec ce crédit, mais sans usage commercial. L'auteur du projet garde le droit de vendre le jeu.
Jusqu'au 26 décembre 2026, ces fichiers étaient sous CC BY 4.0 : les copies obtenues avant cette date gardent cette licence. Les tiers cités plus bas gardent leur propre licence.

Tout est original, sauf les couacs : ce sont de vrais canards. Aucune musique existante, aucun générateur de musique.

| Fichiers | Origine |
| --- | --- |
| `m-*.mp3` | Musiques écrites note par note dans `outils/son/musiques.py`, jouées par FluidSynth avec la banque d'instruments MuseScore_General |
| `couac-*.mp3`, et les couacs entendus dans `envol`, `tuile`, `fanfare-couac`, `fanfare-gagne`, `n-file-attente`, `n-coin-coin` | Extraits de [« Ducks »](https://bigsoundbank.com/ducks-s0276.html), enregistré par Denis Chardonnet, BigSoundBank (Joseph Sardin), licence CC0. Découpés, filtrés, hauteur légèrement ajustée |
| `voix/fr/*.mp3`, `voix/en/*.mp3` | Voix de synthèse de Mamie Colvert, et de Granny Mallard en anglais, enregistrées par `outils/son/voix.py` avec [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Alibaba, licence Apache 2.0). Les deux timbres ont été inventés à partir de descriptions écrites : ils n'imitent personne |
| les autres | Bruitages calculés par `outils/son/bruitages.py` (sinus et bruit filtrés), certains accompagnés de quelques notes de la même banque |

## La banque d'instruments

[MuseScore_General](https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/) n'est pas distribuée avec le jeu, seulement les morceaux qu'elle a joués.
Elle est sous licence MIT, avec des parties dans le domaine public ou CC0 :
adaptation © 2018-2021 S. Christian Collins ; Fluid (R3) Mono © 2014-2017 Michael Cowgill ; Fluid (R3) GM © 2000-2002, 2008 Frank Wen ;
Temple Blocks © 2002 Ethan Winer ; Drumline Cymbals © 2016 Michael Schorsch ; échantillons CC0 de Sam Gossner et de MuseScore Drumline.

## Refaire ou modifier un son

```
sudo apt install fluidsynth musescore-general-soundfont ffmpeg
pip install numpy scipy mido
python3 outils/son/musiques.py renard      # une musique
python3 outils/son/bruitages.py couac-volt # un bruitage
```

La voix se refait avec `python3 outils/son/voix.py fr paie` ; ses textes sont dans `outils/son/voix/fr.json`, et `en.json` pour l'anglais.
Sans nom, tout est refait. Si la longueur d'une musique change, recopier la durée affichée dans `BOUCLES`, en haut de `public/son.js`.
Une autre banque s'utilise avec la variable `BANQUE_SON`.
