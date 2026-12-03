#!/bin/bash
# Balayage jugé sur le CLASSEMENT en fin de partie (Louis, 3/12) : monte-carlo.js avec CHOC=<json>, synthèse dans sorties/balayage-parties.txt
N=${N:-300}
cd "$(dirname "$0")/../.."
for c in "$@"; do
  rm -f tests/equilibrage/sorties/bp.json
  CHOC="$c" VISER=1 PREC=0.7 DEG_MIN=5 PV=100 node tests/monte-carlo.js $N 8 tests/equilibrage/sorties/bp.json > /dev/null 2>&1
  [ -f tests/equilibrage/sorties/bp.json ] || { echo "$c | ÉCHEC" >> tests/equilibrage/sorties/balayage-parties.txt; continue; }
  { echo "== $c"; python3 tests/equilibrage/places.py tests/equilibrage/sorties/bp.json | grep -E "parties|écart-type|ame-tesla|base-ecailles|couronne-bouclier|couronne-roulement|pointe-ventouse|base-ressorts|pointe-patin"; } >> tests/equilibrage/sorties/balayage-parties.txt
done
echo fini >> tests/equilibrage/sorties/balayage-parties.txt
