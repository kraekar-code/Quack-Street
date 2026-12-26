#!/bin/bash
# Refait des vidéos de bout en bout : ./faire.sh secret glacier …
# Il faut node avec Playwright, ffmpeg, python3 avec numpy, et gsap.min.js (paquet npm gsap) dans ce dossier.
set -e
cd "$(dirname "$0")"
mkdir -p temps ../../public/video/fr
for k in "$@"; do
  python3 temps.py "$k"
  export CLE=$k
  n=$(python3 -c "import json;print(int(json.load(open('temps/$k.json'))['duree']*60))")
  d=$(mktemp -d)
  node rendu.js sons
  python3 mix.py "$k"
  for w in 0 1 2 3; do node rendu.js film $((n * w / 4)) $((n * (w + 1) / 4)) "$d" & done; wait
  [ "$(ls "$d" | wc -l)" = "$n" ] || { echo "Il manque des images : $k"; exit 1; }
  ffmpeg -v error -y -framerate 60 -i "$d/%05d.jpg" -i "temps/$k.wav" -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p \
    -c:v libx264 -crf 25 -preset medium -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -movflags +faststart -shortest "../../public/video/fr/$k.mp4"
  rm -r "$d"
done
node tailles.js
