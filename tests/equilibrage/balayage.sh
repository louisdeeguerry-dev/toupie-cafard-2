#!/bin/bash
# Balayage de réglages CHOC sur la matrice des styles (3/12) : node matrice.js N '<json>' ; synthèse dans sorties/balayage.txt
N=${N:-24}
declare -a CONF=(
 '{"murVitesse":1.5,"frictionRotation":1,"projection":0.03}'
 '{"murVitesse":1.5,"frictionRotation":1,"projection":0.04,"recul":0.04,"renvoiDefense":0.06}'
 '{"murVitesse":2,"frictionRotation":1,"projection":0.04,"recul":0.04}'
 '{"murVitesse":1.5,"frictionRotation":0.8,"projection":0.04,"recul":0.04}'
)
echo "== série $(date +%H:%M)" >> sorties/balayage.txt
for c in "${CONF[@]}"; do
  rm -f sorties/bal.json; node matrice.js $N "$c" sorties/bal.json > sorties/bal.log 2>&1 || node matrice.js $N "$c" sorties/bal.json > sorties/bal.log 2>&1
  [ -f sorties/bal.json ] || { echo "$c | ÉCHEC" >> sorties/balayage.txt; continue; }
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
