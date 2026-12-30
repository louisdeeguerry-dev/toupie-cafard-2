# 30/12 (Louis) : couronne à deux réacteurs, pièce mythique : 2 Coups de pouce par lancer, toupie minuscule, rotation qui s'use vite.
# Mêmes conventions et gabarits que pieces9.py (mm ; hauteurs autour du centre de la couronne). Lancer : blender.exe -b -P outils/blender/pieces10.py
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, cylindre, secteur  # noqa: E402
from pieces5 import boite  # noqa: E402
from pieces6 import anneau, maille, TAU  # noqa: E402
from pieces8 import exporter, teinte, peindre, degrade  # noqa: E402
from pieces9 import pol, tube, chanfrein, uni  # noqa: E402

cos, sin = math.cos, math.sin
RC, ZC, KU = 31.9, 2.0, 0.92  # rayon de l'axe des cartouches (la Couronne ronde fait 38,5 mm ; celle-ci tient dans 38, son anneau dans 30) ; ZC : cartouches relevées, on voit celle de derrière par-dessus la base ; KU : longueur


def couronne_reacteurs():
    vider()
    anneau('moyeu_sombre', [(26.4, -2.2), (27.5, -2.2), (27.5, 2.2), (26.4, 2.2)], pas=80)  # alésage habituel, sur la base
    for q in range(2):  # deux arcs émaillés entre les cartouches, liseré clair, vis
        a0, L = q * math.pi + 0.40, math.pi - 0.80
        chanfrein(secteur(f'arc{q}_corps', 0.0274, 0.0298, -0.0023, 0.0023, a0, L, 40), 0.6, 3)
        secteur(f'lis{q}_acier', 0.0295, 0.0301, -0.0005, 0.0005, a0 + 0.05, L - 0.1, 40)
        for i in range(4):
            cylindre(f'vis{q}{i}_acier', 0.0008, 0.0006, *pol(28.5, a0 + L * (i + 0.5) / 4, 2.4), 6)
        # arrivée de gaz : un tube de cuivre relie la tête d'une cartouche au culot de l'autre, les deux restent à la même pression
        n = 30; P = []
        for i in range(n + 1):
            t = i / n; a = q * math.pi + 0.22 + (math.pi - 0.44) * t; m = min(1, min(t, 1 - t) / 0.09); m = m * m * (3 - 2 * m)
            P.append(((31.0 - 2.5 * m) * cos(a), (31.0 - 2.5 * m) * sin(a), 5.4 - 2.3 * m))
        o = tube(f'gaz{q}_peint', P, 0.62, 8); uni(o, '#d9763a')
        for t in (0.25, 0.75):  # colliers du tube
            a = q * math.pi + 0.22 + (math.pi - 0.44) * t; boite(f'col{q}{t}_acier', pol(28.5, a, 2.9), (0.0022, 0.0012, 0.0019), (0, 0, a))
    for q in range(2):  # une cartouche = un Coup de pouce ; axe tangent, tuyère vers l'arrière de la rotation : le jet lance la toupie
        A = q * math.pi

        def tourne(nom, prof, n=28, angle=40, ferme=False):  # révolution autour de l'axe de la cartouche ; prof = [(u le long de l'axe, rayon)]
            s = []
            for u, r in prof:
                u *= KU
                for i in range(n):
                    b = i / n * TAU; x = RC + r * cos(b)
                    s.append((x * cos(A) - u * sin(A), x * sin(A) + u * cos(A), ZC + r * sin(b)))
            f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
            f += [tuple(range(n)), tuple(range((len(prof) - 1) * n, len(prof) * n))]
            return maille(nom, s, f, angle)
        axe = lambda p: (-p.x * sin(A) + p.y * cos(A)) / KU  # position u d'un sommet (mm)
        o = tourne(f'corps{q}_peint', [(11.6, 0.5), (11.4, 1.3), (10.7, 2.3), (9.6, 3.2), (8.4, 3.85), (8.3, 3.9), (7.0, 4.4), (5.6, 4.65), (-3.0, 4.65), (-3.1, 4.65), (-4.3, 4.2), (-5.1, 3.1), (-5.5, 2.2)])
        peindre(o, lambda p, no, i: teinte('#e8265c') if axe(p) > 8.35 else teinte('#f4f1ea') if axe(p) > -3.05 else teinte('#5b6170'))
        # tuyère creuse, bleuie par la chaleur (titane) : col étroit puis cloche ouverte
        o = tourne(f'tuyere{q}_peint', [(-5.3, 2.0), (-6.2, 2.1), (-7.4, 2.8), (-9.0, 3.6), (-11.2, 4.25), (-11.5, 4.1), (-11.2, 3.8), (-9.0, 3.1), (-7.8, 2.3), (-7.4, 1.4)], 28, 50)
        peindre(o, lambda p, no, i: degrade((-axe(p) - 5.3) / 6, (0, '#d9a24a'), (0.35, '#b0486a'), (0.65, '#4a2f9c'), (1, '#1f3fb8')))
        tourne(f'plasma{q}_corps', [(-7.9, 2.1), (-8.4, 2.3), (-10.2, 1.5), (-12.4, 0.3)], 18, 60)  # veilleuse au fond de la tuyère
        for u, r in ((4.4, 4.95), (-1.8, 4.95)):  # colliers d'acier qui serrent la cartouche sur le moyeu
            tourne(f'bride{q}{u}_acier', [(u + 0.7, 4.5), (u + 0.7, r), (u - 0.7, r), (u - 0.7, 4.5)], 28, 30)
            chanfrein(boite(f'patte{q}{u}_acier', (((28.6) * cos(A) - u * KU * sin(A)) / 1000, (28.6 * sin(A) + u * KU * cos(A)) / 1000, 0.0010), (0.0030, 0.0014, 0.0064), (0, 0, A)), 0.2)
            cylindre(f'ecrou{q}{u}_sombre', 0.0009, 0.0008, (RC * cos(A) - u * KU * sin(A)) / 1000, (RC * sin(A) + u * KU * cos(A)) / 1000, 0.0052 + ZC / 1000, 6)
    exporter('couronne-reacteurs', ('plasma',))


if __name__ == '__main__':
    couronne_reacteurs()
