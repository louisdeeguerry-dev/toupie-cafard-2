# Engrenage double (lanceur double) contre le reste (5/12, Louis) : place finale, 1res / 8es places, duels gagnés, cafards par lancer,
# et selon le nombre de toupies achetées en boutique (Multi-lancer).
# Usage : python3 tests/equilibrage/double-analyse.py sortie.json
import json, sys, statistics as st
d = json.load(open(sys.argv[1]))
grp = {}
for g in d:
    n = len(g['joueurs'])
    for j in g['joueurs']:
        dbl = j['equipe'].get('engrenage') == 'engrenage-double'
        achats = int(round((j.get('achats') or j.get('niveaux') or {}).get('multi', 0)))
        for cle in (('lanceur double' if dbl else 'autres lanceurs'), f"{'double' if dbl else 'simple'} + {achats} achat(s) Multi"):
            grp.setdefault(cle, []).append((j['place'], n, j.get('duelsG', 0), j.get('duelsP', 0), j.get('tues', 0), max(1, j.get('lancers', 1))))
print(f"{len(d)} parties · {sum(len(g['joueurs']) for g in d)} joueurs · duels {st.mean(x for g in d for x in g['durees']):.1f} s en moyenne")
print(f"{'groupe':28s} {'n':>5s} {'place':>6s} {'1er%':>5s} {'8e%':>5s} {'duels%':>7s} {'cafards/lancer':>15s}")
for cle in sorted(grp, key=lambda k: (not k.endswith('lanceurs') and not k.startswith('lanceur'), k)):
    l = grp[cle]
    p = [a for a, *_ in l]
    g_, pp = sum(x[2] for x in l), sum(x[3] for x in l)
    print(f"{cle:28s} {len(l):5d} {st.mean(p):6.2f} {100*sum(a == 1 for a in p)/len(p):5.1f} {100*sum(a == n for a, n, *_ in l)/len(p):5.1f} {100*g_/max(1, g_+pp):7.1f} {st.mean(x[4]/x[5] for x in l):15.2f}")
