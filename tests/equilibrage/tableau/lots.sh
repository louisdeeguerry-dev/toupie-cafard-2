#!/bin/bash
# lots.sh <nom> tableau|argent <parties par graine> '<GLOBALES json>' <graines…> : parties entières, une page par graine (6 au plus), puis le tableau
# Exemple : PW=… SORTIE=D:/Claude/Travail/tableau bash lots.sh final tableau 20 '{}' 31 32 33 34 35 36
: "${PW:?donner PW}" "${SORTIE:?donner SORTIE}"; T="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"; n=$1; quoi=$2; k=$3; g="$4"; shift 4; mkdir -p "$SORTIE"; f=()
for s in "$@"; do t="$SORTIE/$n-$s.t.json"; if [ "$quoi" = argent ]; then node "$T/taches-argent-attaque.mjs" "$t" $k; else node "$T/taches-tableau.mjs" "$t" $k $s >/dev/null; fi; f+=("$SORTIE/$n-$s.json")
 GLOBALES="$g" GRAINE=$s LOGICIEL=1 node "$T/../pouce.mjs" "$PW" "$t" "$SORTIE/$n-$s.json" 1 1 >"$SORTIE/$n-$s.log" 2>&1 & done; wait
node -e "const fs=require('fs'),[,o,...f]=process.argv,ok=f.filter(x=>fs.existsSync(x)),r=ok.flatMap(x=>JSON.parse(fs.readFileSync(x)));fs.writeFileSync(o,JSON.stringify(r));console.log('lots',ok.length+'/'+f.length,'parties',r.flatMap(x=>x.parties).length)" "$SORTIE/$n.json" "${f[@]}"
[ "$quoi" = argent ] && node "$T/lire-argent-attaque.mjs" "$SORTIE/$n.json" || node "$T/lire-tableau.mjs" "$SORTIE/$n.json"
