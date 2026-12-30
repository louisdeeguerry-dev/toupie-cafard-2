#!/bin/bash
# essai.sh <nom> '<GLOBALES json>' : duels à argent égal (60, 130, 300 💰), 6 stats de combat, 3 pages (≈ 45 s). PW = dossier playwright-core, SORTIE = dossier des mesures
: "${PW:?donner PW}" "${SORTIE:?donner SORTIE}"; T="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"; g="${2:-{\}}"; mkdir -p "$SORTIE"
for a in 60 130 300; do (GLOBALES="$g" node "$T/taches-duels.mjs" "$SORTIE/d-$1-$a.t.json" $a; GLOBALES="$g" GRAINE=${GR:-5} LOGICIEL=1 node "$T/../pouce.mjs" "$PW" "$SORTIE/d-$1-$a.t.json" "$SORTIE/d-$1-$a.json" ${N:-80} 1 >"$SORTIE/d-$1-$a.log" 2>&1) & done; wait
echo "== $1 $g"; node "$T/lire-duels.mjs" "$SORTIE/d-$1-60.json" "$SORTIE/d-$1-130.json" "$SORTIE/d-$1-300.json"
