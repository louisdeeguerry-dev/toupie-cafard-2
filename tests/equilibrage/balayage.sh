#!/bin/bash
# Balayage de réglages CHOC sur la matrice des styles (3/12) : node matrice.js N '<json>' ; synthèse dans sorties/balayage.txt
N=${N:-24}
declare -a CONF=(
 '{"recul":0.02,"renvoiDefense":0.03,"COEF":{"equilibre":0.04,"endurance":0.12}}'
 '{"recul":0.02,"renvoiDefense":0.03,"COEF":{"equilibre":0.04,"endurance":0.12},"feuToupie":0.012,"laserToupie":0.025}'
 '{"recul":0.02,"renvoiDefense":0.03,"COEF":{"equilibre":0.03,"endurance":0.1},"feuToupie":0.012,"laserToupie":0.025}'
 '{"COEF":{"equilibre":0.04,"endurance":0.12},"feuToupie":0.012,"laserToupie":0.025}'
)
echo "== série $(date +%H:%M)" >> sorties/balayage.txt
for c in "${CONF[@]}"; do
  node matrice.js $N "$c" sorties/bal.json > sorties/bal.log 2>&1
  python3 - "$c" >> sorties/balayage.txt <<'PY'
import json,sys,statistics as st
d=json.load(open('sorties/bal.json'))['M']
sc={A:sum(v['v']+v['eg']/2 for v in r.values())/len(r) for A,r in d.items()}
du=st.mean(v['duree'] for r in d.values() for v in r.values())
print(sys.argv[1], '| écart-type', round(st.pstdev(sc.values()),3), '| durée', round(du,1), 's |', ' '.join(f"{A.split()[0]}:{round(100*x)}" for A,x in sc.items()))
PY
done
echo fini >> sorties/balayage.txt
