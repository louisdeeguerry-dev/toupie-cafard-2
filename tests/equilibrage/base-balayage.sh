#!/bin/bash
# Balayage des VALEURS DE BASE (Louis, 4/12) : chaque réglage CHOC (et COEF) est joué en parties complètes à toupies aléatoires,
# jugé sur la durée des duels (cible : moyenne 12-18 s, peu de duels < 5 s ou > 30 s) et sur l'écart-type des places des pièces.
# Usage : N=300 tests/equilibrage/base-balayage.sh '{}' '{"K":30}' '{"COEF":{"perte":0.025}}' …
N=${N:-300}; cd "$(dirname "$0")/../.."; S=tests/equilibrage/sorties
serveur() { curl -s -o /dev/null localhost:8123/ || { python3 -m http.server 8123 >/dev/null 2>&1 & SRV=$!; sleep 2; }; }
trap '[ -n "$SRV" ] && kill $SRV' EXIT
for c in "$@"; do
  serveur; rm -f $S/bb.json
  CHOC="$c" VISER=1 PREC=0.7 DEG_MIN=5 PV=100 node tests/monte-carlo.js $N 4 $S/bb.json > /dev/null 2>&1
  [ -f $S/bb.json ] || { echo "$c | ÉCHEC" >> $S/base-balayage.txt; continue; }
  python3 - "$c" $S/bb.json >> $S/base-balayage.txt <<'PY'
import json,sys,statistics as st
c,f=sys.argv[1],sys.argv[2]; d=json.load(open(f)); D=[x for g in d for x in g['durees']]
par={}
for g in d:
  for j in g['joueurs']:
    for pid in j['equipe'].values(): par.setdefault(pid,[]).append(j['place'])
sig=st.pstdev([st.mean(v) for v in par.values() if len(v)>=20])
print(f"{c:40s} duels {st.mean(D):5.1f} s · médiane {st.median(D):5.1f} · <5 s {100*sum(x<5 for x in D)/len(D):4.1f} % · >30 s {100*sum(x>30 for x in D)/len(D):4.1f} % · étapes {st.mean(g['etapes'] for g in d):4.1f} · σ pièces {sig:.3f}")
PY
done
echo fini >> $S/base-balayage.txt
