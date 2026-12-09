#!/bin/bash
# GRANDE PASSE D'ÉQUILIBRAGE (9/12, Louis : « tous les styles de toupie, le coût des stats et la valeur des stats »).
# 1. Monte-Carlo en vraie physique : bots STRATÈGES (10 styles, src/data/strategies.js) + GRILLE (une stat modifiée de ±3/6/12 niveaux)
#    → courbes de valeur (courbes-stats.py) → VALEUR_STATS mélangé à moitié avec l'ancien (melanger-valeurs.mjs, prudence : bruit)
#    → PRIX_VALEUR (prix-depuis-valeurs.mjs : même rapport valeur / prix pour toutes les stats).
# 2. Tests de calcul : budget des pièces, pire 1er coup.
# 3. Validation : Monte-Carlo stratèges seuls (place moyenne par style et par pièce).
# Usage : tests/equilibrage/grande-passe.sh [parties grille = 2400] [parties validation = 800]   (≈ 2 s par partie)
cd "$(dirname "$0")/../.."; S=tests/equilibrage/sorties; J=$S/grande-passe.txt; mkdir -p $S
curl -s -o /dev/null localhost:8123/ || { python3 -m http.server 8123 --bind 127.0.0.1 >/dev/null 2>&1 & SRV=$!; sleep 2; }
trap '[ -n "$SRV" ] && kill $SRV' EXIT
MC() { VISER=1 PREC=0.7 DEG_MIN=5 PV=100 node tests/monte-carlo.js "$@" > /dev/null 2>&1; }
echo "== grande passe $(date +%F' '%T)" > $J
STRATEGIES=1 GRILLE="$(cat tests/equilibrage/grille.json)" MC ${1:-2400} 4 $S/gp-grille.json || { echo "ÉCHEC Monte-Carlo grille" >> $J; exit 1; }
python3 tests/equilibrage/courbes-stats.py $S/gp-grille.json $S/gp-courbes.json > $S/gp-courbes.txt
node tests/equilibrage/melanger-valeurs.mjs $S/gp-courbes.json $S/gp-mix.json > $S/gp-mix.txt
node tests/equilibrage/ecrire-valeurs.mjs $S/gp-mix.json >> $J
node tests/equilibrage/prix-depuis-valeurs.mjs $S/gp-mix.json --ecrire > $S/gp-prix.txt; tail -40 $S/gp-prix.txt >> $J
echo "== valeurs et prix écrits $(date +%T)" >> $J
node tests/equilibrage/budget-pieces.mjs 2>&1 | grep -v "pires malus" | tail -3 >> $J
node tests/equilibrage/premier-coup.mjs 2>&1 | tail -1 >> $J
STRATEGIES=1 MC ${2:-800} 4 $S/gp-valid.json || { echo "ÉCHEC Monte-Carlo validation" >> $J; exit 1; }
python3 tests/equilibrage/places.py $S/gp-valid.json > $S/gp-valid.txt
node tests/monte-carlo-analyse.js $S/gp-valid.json > $S/gp-valid-analyse.txt 2>&1
echo "== validation $(date +%T) : $(head -1 $S/gp-valid.txt) · $(tail -1 $S/gp-valid.txt)" >> $J
echo "== FIN $(date +%T)" >> $J
