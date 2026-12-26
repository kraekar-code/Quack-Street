#!/bin/bash
# Refait des vidéos de bout en bout : ./faire.sh fr secret glacier …   (ou en ; « bienvenue » est la vidéo d'ouverture)
# Il faut node avec Playwright, ffmpeg, python3 avec numpy, et gsap.min.js (paquet npm gsap) dans ce dossier.
# Si une phrase a été réenregistrée, lancer d'abord mots.py : les animations suivent les mots.
set -e
cd "$(dirname "$0")"
export LANGUE=$1; shift
PY=${PYTHON:-python3}
t=temps/$LANGUE; sortie=../../public/video/$LANGUE
mkdir -p "$t" "$sortie"
for k in "$@"; do
  export CLE=$k
  $PY temps.py "$LANGUE" "$k"
  n=$($PY -c "import json;print(int(json.load(open('$t/$k.json'))['duree']*60))")
  d=$(mktemp -d)
  node rendu.js sons
  $PY mix.py "$LANGUE" "$k"
  for w in 0 1 2 3; do node rendu.js film $((n * w / 4)) $((n * (w + 1) / 4)) "$d" & done; wait
  [ "$(ls "$d" | wc -l)" = "$n" ] || { echo "Il manque des images : $k"; exit 1; }
  ffmpeg -v error -y -framerate 60 -i "$d/%05d.jpg" -i "$t/$k.wav" -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p \
    -c:v libx264 -crf 25 -preset medium -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -movflags +faststart -shortest "$sortie/$k.mp4"
  rm -r "$d"
  echo "fait $LANGUE $k $(stat -c %s "$sortie/$k.mp4")"
done
node tailles.js
