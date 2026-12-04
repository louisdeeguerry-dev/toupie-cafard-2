# Test « une seule pièce changée » (Louis, 4/12) : toutes les pièces de départ, sauf UNE changée au hasard (UNE=1 dans monte-carlo.js).
# Pour chaque pièce : place moyenne de la toupie qui la porte seule (4,5 = neutre), comparée à la toupie TOUT-DE-BASE (témoin).
# Usage : python3 tests/equilibrage/une-piece.py sortie.json
import json, sys, statistics as st
d = json.load(open(sys.argv[1])); par = {}
for g in d:
    n = len(g['joueurs'])
    for j in g['joueurs']:
        if j.get('change'): par.setdefault(j['change'], []).append((j['place'], n))
print(f"{len(d)} parties · durée moyenne des duels {st.mean(x for g in d for x in g['durees']):.1f} s")
print(f"{'pièce changée':24s} {'moy':>5s} {'±':>4s} {'1er%':>5s} {'8e%':>5s} {'σ':>5s}   n")
L = []
for pid, l in par.items():
    p = [a for a, _ in l]
    L.append((st.mean(p), pid, st.pstdev(p) / len(p) ** .5, 100 * sum(a == 1 for a in p) / len(p), 100 * sum(a == n for a, n in l) / len(p), st.pstdev(p), len(p)))
for m, pid, e, u, h, s, n in sorted(L):
    print(f"{pid:24s} {m:5.2f} {e:4.2f} {u:5.1f} {h:5.1f} {s:5.2f} {n:4d}")
print('écart-type des moyennes (hors témoin) :', round(st.pstdev([x[0] for x in L if x[1] != 'TOUT-DE-BASE']), 3))
