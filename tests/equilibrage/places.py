# Place en fin de partie par pièce et par style (3/12, Louis : on juge sur le CLASSEMENT, pas sur les duels gagnés).
# Pour chaque pièce : place moyenne (4,5 = neutre), % de 1res places, % de 8es places, écart-type des places.
# Une pièce « toujours 3e » (écart-type faible, moyenne basse) est trop forte ; une pièce « 1re ou 8e » (écart-type fort) est un pari.
# Usage : python3 tests/equilibrage/places.py sortie.json
import json, sys, statistics as st
d = json.load(open(sys.argv[1]))
par = {}
for g in d:
    n = len(g['joueurs'])
    for j in g['joueurs']:
        for slot, pid in j['equipe'].items(): par.setdefault(pid, []).append((j['place'], n))
print(f"{len(d)} parties · étapes moyennes {st.mean(g['etapes'] for g in d):.1f} · durée moyenne des duels {st.mean(x for g in d for x in g['durees']):.1f} s")
print(f"{'pièce':24s} {'moy':>5s} {'1er%':>5s} {'8e%':>5s} {'σ':>5s}   n")
lignes = []
for pid, l in par.items():
    p = [a for a, _ in l]
    lignes.append((st.mean(p), pid, 100 * sum(a == 1 for a in p) / len(p), 100 * sum(a == n for a, n in l) / len(p), st.pstdev(p), len(p)))
for m, pid, u, h, s, n in sorted(lignes):
    print(f"{pid:24s} {m:5.2f} {u:5.1f} {h:5.1f} {s:5.2f} {n:4d}")
print('écart-type des moyennes :', round(st.pstdev([x[0] for x in lignes]), 3))
