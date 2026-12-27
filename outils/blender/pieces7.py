# Les 7 pièces des Lames déployables (27/12), modélisées à la main (Blender 5.3, aucun service extérieur).
# Chaque pièce porte le LOGEMENT ou le MÉCANISME des lames. Les lames elles-mêmes sont faites par le jeu (src/lamesFormes.js) : une seule
# source, donc la lame rangée de l'atelier est celle qui s'ouvre en jeu. Mêmes conventions et gabarits que pieces6.py.
# Les pivots du jeu sont tous les 90° (couronne faucheuse : 120°), le premier sur l'axe x, à 33,6 mm de l'axe.
# Lancer : blender.exe -b -P outils/blender/pieces7.py -- couronne_canif …   (sans argument : toutes)
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, cylindre, tore, exporter, socle, courbe, secteur  # noqa: E402
from pieces5 import boule, boite  # noqa: E402
from pieces6 import mm, anneau, maille, nappe, moletage, TAU  # noqa: E402

PIVOT = 33.6


def au_pivot(a, r=PIVOT):
    return r / 1000 * math.cos(a), r / 1000 * math.sin(a)


# ================================================================ COURONNES
def couronne_canif():  # manche de canif en anneau : deux plaquettes et une fente entre elles, où les lames se replient
    vider()

    def plaque(nom, z0, z1, creux):  # bord interrompu : plein au pivot, échancré entre deux (on y voit la lame rangée)
        def pt(i, j):
            a = i / 192 * TAU
            d = abs((a * 4 / TAU + 0.5) % 1 - 0.5) * TAU / 4  # écart au pivot le plus proche
            t = min(1, max(0, (d - 0.30) / 0.16)); t = t * t * (3 - 2 * t)
            R = 40.6 - creux * t
            r, z = [(28.3, z0), (R - 0.7, z0), (R, z0 + 0.7), (R, z1 - 0.7), (R - 0.7, z1), (28.3, z1), (28.3, z0)][j]
            return (r * math.cos(a), r * math.sin(a), z)
        return nappe(nom, 192, 7, pt, 40)
    plaque('haut_corps', 3.0, 5.4, 9.6)
    plaque('bas_corps', -5.6, -3.0, 7.2)
    anneau('moyeu_acier', [(26.4, -2.8), (28.3, -2.8), (28.3, 5.0), (28.0, 5.4), (27.4, 5.4), (27.4, 3.6), (26.4, 2.8)])
    tore('filet_or', 0.0297, 0.00035, z=0.0054, n=96, m=6)
    for k in range(4):
        x, y = au_pivot(k * TAU / 4)
        c = revolution(f'vis{k}_or', mm([(0, 5.2), (2.9, 5.2), (2.9, 5.9), (2.3, 6.5), (0, 6.5)]), pas=24); c.location = (x, y, 0)
        boite(f'fendue{k}_sombre', (x, y, 0.00652), (0.0040, 0.0007, 0.0003), (0, 0, k * TAU / 4 + 0.6))
        c = revolution(f'dessous{k}_or', mm([(0, -6.2), (2.3, -6.2), (2.9, -5.6), (0, -5.6)]), pas=20); c.location = (x, y, 0)
    exporter('couronne-canif')


def couronne_eventail():  # un éventail ouvert sur tout le tour : plis en accordéon, brins de laque, deux joncs dorés
    vider()
    n = 128

    def pt(i, j):
        a = i / n * TAU
        r, z, q = [(30.4, -0.9, 0.25), (42.6, -0.9, 1), (42.6, 0.9, 1), (30.4, 0.9, 0.25), (30.4, -0.9, 0.25)][j]
        return (r * math.cos(a), r * math.sin(a), z + q * (1.5 if i % 2 else -1.5))
    nappe('plis_corps', n, 5, pt, 12)
    anneau('jonc_or', [(29.4, -1.6), (31.6, -1.6), (31.6, 1.7), (30.8, 2.3), (29.4, 2.3)])
    tore('lisere_or', 0.0365, 0.0003, z=0.0025, n=96, m=6)
    for i in range(32):  # brins de laque sous les plis, un sur deux plis
        a = (i + 0.5) / 32 * TAU
        boite(f'brin{i}_sombre', (0.0360 * math.cos(a), 0.0360 * math.sin(a), -0.0024), (0.0125, 0.0010, 0.0010), (0, 0, a))
    anneau('bord_sombre', [(41.4, -3.0), (43.0, -3.0), (43.4, -2.4), (43.0, -1.8), (41.4, -1.8)])
    exporter('couronne-eventail')


def couronne_faucheuse():  # anneau fin comme une lame, trois douilles de faux, rayons courbes
    vider()
    anneau('fil_corps', [(35.6, -1.5), (38.2, -1.5), (41.0, 0), (38.2, 1.5), (35.6, 1.5), (34.8, 0)], pas=128)
    tore('grave_or', 0.0369, 0.00028, z=0.0015, n=128, m=6)
    for i in range(9):  # rayons couchés dans le sens de la rotation
        a = (i + 0.5) / 9 * TAU
        courbe(f'rayon{i}_acier', [((28.0 + 7.6 * t) / 1000 * math.cos(a - 0.34 * t * t), (28.0 + 7.6 * t) / 1000 * math.sin(a - 0.34 * t * t), 0) for t in [q / 8 for q in range(9)]], 0.00085)
    for k in range(3):  # douille : le collier qui tient une faux sur son manche
        a = k * TAU / 3
        x, y = au_pivot(a, 34.6)
        boite(f'douille{k}_sombre', (x, y, 0), (0.0088, 0.0072, 0.0050), (0, 0, a), 0.0009)
        for s in (-1, 1):
            boite(f'bride{k}{s + 1}_or', (x - s * 0.0026 * math.sin(a), y + s * 0.0026 * math.cos(a), 0), (0.0094, 0.0011, 0.0056), (0, 0, a), 0.0002)
        g = revolution(f'rubis{k}_oeil', mm([(0, 2.3), (1.5, 2.3), (1.5, 2.9), (0.8, 3.4), (0, 3.4)]), pas=8)
        g.location = (*au_pivot(a + TAU / 6, 36.9), -0.0012)
    exporter('couronne-faucheuse')


# ================================================================ ÂMES
def ame_parapluie():  # un parapluie ouvert en haut d'un long manche : tout le poids est en l'air
    vider(); socle('vide')
    G, S = 8, 8

    def point(a, v, dz):
        u = (a * G / TAU) % 1
        f = 1 - 4 * u * (1 - u) * 0.13 * v  # toile en creux entre deux baleines
        r = 11.6 * v * f
        return (r * math.cos(a), r * math.sin(a), 19.4 - 6.6 * v ** 1.9 + dz)
    for g in range(G):
        s, f, M = [], [], 7
        for dz in (0, -0.45):
            for j in range(M):
                for i in range(S + 1):
                    a = (g + min(i / S, 0.9999)) * TAU / G
                    s.append(point(a, 0.06 + 0.94 * j / (M - 1), dz))
        N, W = M * (S + 1), S + 1
        for j in range(M - 1):
            for i in range(S):
                q = (j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i)
                f += [q, tuple(N + c for c in reversed(q))]
        f += [((M - 1) * W + i, (M - 1) * W + i + 1, N + (M - 1) * W + i + 1, N + (M - 1) * W + i) for i in range(S)]
        maille(f"toile{g}_{'blanc' if g % 2 else 'corps'}", s, f, 40)
    for g in range(G):
        a = g * TAU / G
        P = [point(a, v, 0.12) for v in (0.08, 0.3, 0.5, 0.7, 0.85, 1.0)]
        courbe(f'baleine{g}_acier', [tuple(c / 1000 for c in p) for p in P], 0.00028)
        boule(f'bout{g}_or', 0.0006, tuple(c / 1000 for c in point(a, 1.02, 0)), seg=8, anneaux=6)
        courbe(f'tendeur{g}_acier', [(0.0011 * math.cos(a), 0.0011 * math.sin(a), 0.0100), tuple(c / 1000 for c in point(a, 0.6, -0.5))], 0.00022)
    cylindre('manche_sombre', 0.0008, 0.0150, z=0.0112, n=12)
    revolution('coulant_or', mm([(0.8, 9), (1.7, 9), (1.7, 10.6), (0.8, 10.6)]), pas=20)
    revolution('embout_or', mm([(0, 18.8), (1.5, 18.8), (1.1, 19.8), (0.5, 20.2), (0.4, 22), (0, 22.4)]), pas=20)
    revolution('pied_or', mm([(0, 3.4), (2.8, 3.4), (2.2, 4.4), (0.9, 5), (0, 5)]), pas=24)
    exporter('ame-parapluie')


def ame_libellule():  # une libellule posée sur l'axe, ses quatre ailes ouvertes
    vider(); socle('vide')
    z = 8.2
    cylindre('tige_acier', 0.0009, 0.0040, z=0.0052, n=12)
    boule('thorax_corps', 0.0027, (0.0012, 0, z / 1000), ech=(1.25, 0.9, 0.95), seg=20, anneaux=12)
    boule('tete_corps', 0.0018, (0.0058, 0, z / 1000 + 0.0002), ech=(0.85, 1.1, 0.9), seg=16, anneaux=10)
    for s in (-1, 1):
        boule(f'oeil{s + 1}_sombre', 0.00145, (0.0066, s * 0.00135, z / 1000 + 0.0006), seg=14, anneaux=10)
    for i in range(6):  # abdomen annelé
        x = -2.4 - i * 1.55
        boule(f'anneau{i}_{"or" if i % 2 else "corps"}', 0.0014 - 0.00011 * i, (x / 1000, 0, z / 1000 - 0.00006 * i * i), ech=(0.85, 1, 1), seg=14, anneaux=8)
    n = 0
    for s in (-1, 1):
        for (x0, ang, lg, la) in ((2.6, 1.22, 9.6, 1.5), (0.2, 1.92, 9.2, 1.9)):  # avant, arrière
            c, d = math.cos(ang), math.sin(ang)

            def pose(u, t, dz):  # u le long de l'aile, t en travers
                x, y = u * c - t * d, 1.0 + u * d + t * c
                return (x0 + x, s * y, z + 1.3 + 0.10 * u + dz)
            bord = [(lg * k / 14, la * (0.22 + 0.78 * math.sin(min(1, k / 9) * math.pi / 2)) * (1 if k < 10 else math.sqrt(max(0.02, 1 - ((k - 9.9) / 4.15) ** 2)))) for k in range(15)]
            S, F = [], []
            for dz in (0.14, -0.14):
                for u, l in bord:
                    S += [pose(u, -l, dz), pose(u, l, dz)]
            N = 30
            for k in range(14):
                q = (2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2)
                F += [q, tuple(N + v for v in reversed(q)), (2 * k, 2 * k + 2, N + 2 * k + 2, N + 2 * k), (2 * k + 1, 2 * k + 3, N + 2 * k + 3, N + 2 * k + 1)]
            F += [(28, 29, N + 29, N + 28), (0, 1, N + 1, N)]
            maille(f'aile{n}_corps', S, F, 30)
            m = lambda p: tuple(v / 1000 for v in p)
            courbe(f'nervure{n}a_sombre', [m(pose(u, -l, 0)) for u, l in bord], 0.00020)
            courbe(f'nervure{n}b_sombre', [m(pose(u, l, 0)) for u, l in bord], 0.00014)
            courbe(f'nervure{n}c_sombre', [m(pose(0, 0, 0)), m(pose(lg * 0.96, 0, 0))], 0.00014)
            for k in (4, 6, 8, 10):
                u, l = bord[k]; courbe(f'nervure{n}d{k}_sombre', [m(pose(u, -l, 0)), m(pose(u + 0.7, 0, 0)), m(pose(u, l, 0))], 0.00010)
            boule(f'pterostigma{n}_or', 0.00045, m(pose(lg * 0.80, -bord[11][1] * 0.8, 0)), ech=(1.3, 1.3, 0.8), seg=8, anneaux=6)
            n += 1
    exporter('ame-libellule')


# ================================================================ BASES
def base_masselottes():  # régulateur : quatre gros poids de laiton enfilés sur des tiges, retenus par un ressort ; ils filent vers le bord
    vider()
    revolution('plateau_corps', mm([(0, 0), (16, 0), (20, 1), (24.6, 3.6), (25.5, 4.6), (25.5, 7.4), (25, 8), (24, 8), (23.6, 6.2), (16.3, 6.2), (16.3, 12.6), (16.8, 13), (16.8, 13.6), (16.4, 14), (0, 14)]), pas=96)
    for k in range(4):
        a = k * TAU / 4; c, s = math.cos(a), math.sin(a)
        t = cylindre(f'tige{k}_acier', 0.0009, 0.0092, x=0.0206 * c, y=0.0206 * s, z=0.0101, n=12); t.rotation_euler = (0, math.pi / 2, a)
        P = revolution(f'poids{k}_or', mm([(1, -2.3), (3.2, -2.3), (3.8, -1.7), (3.8, -0.4), (3.4, 0), (3.8, 0.4), (3.8, 1.7), (3.2, 2.3), (1, 2.3)]), pas=24)
        P.location = (0.0190 * c, 0.0190 * s, 0.0101); P.rotation_euler = (0, math.pi / 2, a)
        pts = []
        for q in range(49):
            u = q / 48; b = u * 4 * TAU
            r, y, z = 21.5 + 2.4 * u, 1.9 * math.cos(b), 10.1 + 1.9 * math.sin(b)
            pts.append(((r * c - y * s) / 1000, (r * s + y * c) / 1000, z / 1000))
        courbe(f'ressort{k}_acier', pts, 0.00032)
        boite(f'butee{k}_sombre', (0.0246 * c, 0.0246 * s, 0.0098), (0.0014, 0.0060, 0.0056), (0, 0, a), 0.0004)
    tore('filet_or', 0.02545, 0.0003, z=0.0060, n=96, m=6)
    exporter('base-masselottes')


def base_tiroirs():  # petit meuble rond et épais : quatre tiroirs à bouton, une lame plate à plat dans chacun
    vider()
    revolution('semelle_sombre', mm([(0, 0), (24.6, 0), (25.4, 0.6), (25.4, 2.0), (24.6, 2.6), (0, 2.6)]), pas=80)
    revolution('caisse_corps', mm([(0, 2.4), (23.9, 2.4), (23.9, 11.6), (25.0, 12.0), (25.4, 12.6), (25.4, 13.4), (24.8, 14), (0, 14)]), pas=80)
    for k in range(4):
        a = k * TAU / 4; c, s = math.cos(a), math.sin(a)
        secteur(f'ombre{k}_sombre', 0.0236, 0.0241, 0.0032, 0.0114, a - 0.56, 1.12, 16)
        secteur(f'facade{k}_corps', 0.0238, 0.0247, 0.0037, 0.0094, a - 0.52, 1.04, 16)
        secteur(f'lame{k}_acier', 0.0236, 0.0249, 0.0099, 0.0108, a - 0.50, 1.00, 16)
        boule(f'bouton{k}_or', 0.0011, (0.0247 * c, 0.0247 * s, 0.0065), ech=(0.8, 1, 1) if k % 2 == 0 else (1, 0.8, 1), seg=12, anneaux=8)
        # vu d'en haut : le dessus est entaillé, on voit la lame plate dans sa glissière
        boite(f'glissiere{k}_sombre', (0.0205 * c, 0.0205 * s, 0.0139), (0.0078, 0.0112, 0.0005), (0, 0, a))
        boite(f'plate{k}_acier', (0.0208 * c, 0.0208 * s, 0.0141), (0.0070, 0.0092, 0.0006), (0, 0, a), 0.0002)
    tore('filet_or', 0.0168, 0.0003, z=0.0140, n=80, m=6)
    exporter('base-tiroirs')


TOUTES = ['couronne_canif', 'couronne_eventail', 'couronne_faucheuse', 'ame_parapluie', 'ame_libellule', 'base_masselottes', 'base_tiroirs']
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
