#!/bin/bash
# Double-clic sur Mac : démarre le jeu et l'ouvre dans le navigateur.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null; then
  echo "Il manque Node.js. Installe-le depuis https://nodejs.org puis relance ce fichier."
  open "https://nodejs.org/fr/download"
  read -r -p "Appuie sur Entrée pour fermer."
  exit 1
fi
(sleep 1 && open "http://localhost:4242") &
node server.js
read -r -p "Appuie sur Entrée pour fermer."
