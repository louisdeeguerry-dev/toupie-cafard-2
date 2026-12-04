# Courbe de VALEUR de chaque stat (Louis, 4/12 : équilibrage le plus juste) d'après le test GRILLE de monte-carlo.js :
# toupie de départ + une seule stat à +3, +6, +12 (ou −3, −6) niveaux. Valeur = places gagnées par rapport au témoin.
# Ajustement : bonus V(L) = A × ln(1 + L/4) × 4 (dégressif comme le jeu) ; malus V(L) = B × L (linéaire).
# Sortie : tableau lisible + JSON { stat: { A, B } } pour src/data/pieces.js (VALEUR_STATS).
# Usage : python3 tests/equilibrage/courbes-stats.py sortie.json [courbes.json]
import json, sys, math, statistics as st
d = json.load(open(sys.argv[1])); par = {}
for g in d:
    for j in g['joueurs']:
        if j.get('change'): par.setdefault(j['change'], []).append(j['place'])
tem = st.mean(par.pop('TOUT-DE-BASE'))
pts = {}
for k, l in par.items():
    s, L = k.split(); pts.setdefault(s, []).append((float(L), tem - st.mean(l), len(l), st.pstdev(l) / len(l) ** .5))
print(f"{len(d)} parties · témoin {tem:.2f}")
out = {}
for s, l in sorted(pts.items()):
    pos = [(L, v, n) for L, v, n, e in l if L > 0]; neg = [(L, v, n) for L, v, n, e in l if L < 0]
    g = lambda L: 4 * math.log(1 + L / 4)
    A = sum(n * v * g(L) for L, v, n in pos) / max(1e-9, sum(n * g(L) ** 2 for L, v, n in pos)) if pos else 0
    B = sum(n * v * L for L, v, n in neg) / max(1e-9, sum(n * L * L for L, v, n in neg)) if neg else None
    # Valeur SYMÉTRIQUE (4/12) : un bonus et un malus de même taille valent autant → aucune paire de pièces ne bat la toupie de base
    G = lambda L: math.copysign(4 * math.log(1 + abs(L) / 4), L)
    C = sum(n * v * G(L) for L, v, n, e in l) / max(1e-9, sum(n * G(L) ** 2 for L, v, n, e in l))
    out[s] = {'C': round(C, 4)}
    print(f"{s:12s} " + '  '.join(f"{int(L):+d}:{v:+.2f}±{e:.2f}" for L, v, n, e in sorted(l)) + f"   → A {A:+.3f}" + (f"  B {B:+.3f}" if B is not None else '') + f"  C {out[s]['C']:+.3f}")
if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], 'w'), indent=0)
