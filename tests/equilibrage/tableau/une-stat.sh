#!/bin/bash
# une-stat.sh <nom> <parties par graine> '<GLOBALES>' <part> '<joueurs fixes>' <4 graines au plus…>
: "${PW:?donner PW}" "${SORTIE:?donner SORTIE}"; T="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"; # DIVISE=1 : joueurs « stat/k » (coup ÷ (1 + k × Inertie)), chacun avec son k
[ -n "$DIVISE" ] && export REMPLACER='[["src/combat.js","=> globalThis.__INERTIE_DIVISE;","=> s.divise ?? globalThis.__INERTIE_DIVISE;"],["src/physics.js","  const s = statsToupie(equipe, achats, nivPieces);","  const s = statsToupie(equipe, achats, nivPieces); if (achats?.divise) { s.divise = achats.divise; (globalThis.__vuDivise ||= new Set()).add(achats.divise); }"]]'
n=$1; k=$2; g="$3"; p=$4; x="$5"; shift 5; f=()
for s in "$@"; do t="$SORTIE/$n-$s.t.json"; node "$T/une-stat.mjs" taches "$t" $k $s $p "$x"; f+=("$SORTIE/$n-$s.json"); GLOBALES="$g" GRAINE=$s LOGICIEL=1 node "$T/../pouce.mjs" "$PW" "$t" "$SORTIE/$n-$s.json" 1 1 >"$SORTIE/$n-$s.log" 2>&1 & done; wait
echo "=== $n $g part $p"; node "$T/une-stat.mjs" lire "${f[@]}"
