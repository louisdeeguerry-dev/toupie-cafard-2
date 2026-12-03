#!/bin/bash
# Balayage de réglages CHOC sur la matrice des styles (3/12) : node matrice.js N '<json>' ; synthèse dans sorties/balayage.txt
N=${N:-24}
declare -a CONF=(
 '{}'
 '{"murVitesse":1,"frictionRotation":0.5}'
 '{"murVitesse":1,"frictionRotation":1,"projection":0.02}'
 '{"murVitesse":1.5,"frictionRotation":1,"projection":0.03}'
 '{"murVitesse":1,"frictionRotation":1.5,"projection":0.02}'
)
echo "== série $(date +%H:%M)" >> sorties/balayage.txt
for c in "${CONF[@]}"; do
  node matrice.js $N "$c" sorties/bal.json > sorties/bal.log 2>&1
  python3 - "$c" >> sorties/balayage.txt <<'PY'
import json,sys,statistics as st
d=json.load(open('sorties/bal.json'))['M']
sc={A:sum(v['v']+v['eg']/2 for v in r.values())/len(r) for A,r in d.items()}
du=st.mean(v['duree'] for r in d.values() for v in r.values())
tri=lambda a,b: round(100*(d[a][b]['v']+d[a][b]['eg']/2))
print('   triangle : Attaque>Endurance', tri('Attaque lourde','Endurance'), '% | Endurance>Tank', tri('Endurance','Défense (tank)'), '% | Tank>Attaque', tri('Défense (tank)','Attaque lourde'), '%')
print(sys.argv[1], '| écart-type', round(st.pstdev(sc.values()),3), '| durée', round(du,1), 's |', ' '.join(f"{A.split()[0]}:{round(100*x)}" for A,x in sc.items()))
PY
done
echo fini >> sorties/balayage.txt
