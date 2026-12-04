#!/bin/bash
# Passes d'équilibrage par la VALEUR DES STATS (Louis, 4/12) : test « une seule pièce changée » → recalage d'IMPACT → recommence.
# Usage : tests/equilibrage/passes-impact.sh <première passe> <dernière passe> [parties = 1600]
cd "$(dirname "$0")/../.."
S=tests/equilibrage/sorties; N=${3:-1600}
serveur() { curl -s -o /dev/null localhost:8123/ || { python3 -m http.server 8123 >/dev/null 2>&1 & SRV=$!; sleep 2; }; }
trap '[ -n "$SRV" ] && kill $SRV' EXIT
for i in $(seq $1 $2); do
  serveur
  UNE=1 VISER=1 PREC=0.7 DEG_MIN=5 PV=100 node tests/monte-carlo.js $N 4 $S/i$i.json > $S/i$i.log 2>&1
  python3 tests/equilibrage/une-piece.py $S/i$i.json > $S/i$i.txt
  echo "passe $i : $(tail -1 $S/i$i.txt) · miel : $(grep '^ame-miel ' $S/i$i.txt | awk '{print $2}') (témoin $(grep TOUT $S/i$i.txt | awk '{print $2}'))" >> $S/passes.txt
  node tests/equilibrage/impact-par-pieces.mjs $S/i$i.txt 0.3 --ecrire > $S/impact-i$i.txt
done
