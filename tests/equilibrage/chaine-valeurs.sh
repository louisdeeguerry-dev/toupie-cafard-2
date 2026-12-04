#!/bin/bash
# Chaîne complète de l'équilibrage par la VALEUR DES STATS (Louis, 4/12) : les étapes s'enchaînent sans attendre.
# 1. GRILLE : toupie de départ + une seule stat modifiée → courbes de valeur → VALEUR_STATS écrit dans src/data/pieces.js
# 2. test du budget ; 3. validation « une seule pièce changée » ; 4. grosse simulation aléatoire (tout au niveau 5)
# Usage : tests/equilibrage/chaine-valeurs.sh [parties grille = 2000] [parties validation = 1600] [parties grosse = 2500]
cd "$(dirname "$0")/../.."; S=tests/equilibrage/sorties; J=$S/chaine.txt
serveur() { curl -s -o /dev/null localhost:8123/ || { python3 -m http.server 8123 >/dev/null 2>&1 & SRV=$!; sleep 2; }; }
trap '[ -n "$SRV" ] && kill $SRV' EXIT
MC() { serveur; VISER=1 PREC=0.7 DEG_MIN=5 PV=100 node tests/monte-carlo.js "$@" > /dev/null 2>&1; }
echo "== début $(date +%T)" >> $J
GRILLE="$(cat tests/equilibrage/grille.json)" MC ${1:-2000} 4 $S/grille.json
python3 tests/equilibrage/courbes-stats.py $S/grille.json $S/courbes.json > $S/courbes.txt
node tests/equilibrage/ecrire-valeurs.mjs $S/courbes.json >> $J
node tests/equilibrage/budget-pieces.mjs | tail -2 >> $J
echo "== courbes écrites $(date +%T)" >> $J
UNE=1 MC ${2:-1600} 4 $S/valid.json
python3 tests/equilibrage/une-piece.py $S/valid.json > $S/valid.txt
echo "validation : $(tail -1 $S/valid.txt) · miel $(grep '^ame-miel ' $S/valid.txt | awk '{print $2}') · témoin $(grep TOUT $S/valid.txt | awk '{print $2}') $(date +%T)" >> $J
[ "${3:-2500}" = 0 ] && exit 0
MC ${3:-2500} 4 $S/gros.json
python3 tests/equilibrage/places.py $S/gros.json > $S/gros.txt
echo "grosse simulation : $(head -1 $S/gros.txt) · $(tail -1 $S/gros.txt) $(date +%T)" >> $J
