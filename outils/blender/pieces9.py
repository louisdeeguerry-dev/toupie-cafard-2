# Les 24 pièces du 28/12 (docs/NOUVELLES-PIECES-28-12.md), modélisées à la main (Blender 5.3, aucun service extérieur).
# La colonne « Pourquoi cette forme » de la liste est la consigne : on voit ce qui donne le bonus et ce qui coûte le malus.
# Mêmes conventions et gabarits que pieces8.py. Tout est en millimètres. Lancer : blender.exe -b -P outils/blender/pieces9.py -- base_tambour …
import math
import os
import sys
import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, cylindre, tore, courbe, secteur  # noqa: E402
from pieces5 import boule, boite  # noqa: E402
from pieces6 import mm, anneau, maille, nappe, TAU  # noqa: E402
from pieces8 import exporter, teinte, peindre, balayage  # noqa: E402

cos, sin = math.cos, math.sin


def pol(r, a, z=0.0):  # mm → mètres
    return (r * cos(a) / 1000, r * sin(a) / 1000, z / 1000)


def uni(ob, c, ombre=0.0, z0=0.0, z1=1.0):  # une teinte ; ombre : assombrie vers z0 (creux)
    k = teinte(c)
    return peindre(ob, lambda p, no, i: k * (1 - ombre * (1 - min(1, max(0, (p.z - z0) / (z1 - z0))))))


def fil(nom, pts, r, n=6, ferme=False):  # cordon ou tige ronde le long de points en mm
    return courbe(nom, [tuple(c / 1000 for c in p) for p in pts], r / 1000, ferme)


def ressort_x(nom, x0, x1, y, z, r, f, tours):  # petit ressort couché le long de x
    n = int(tours * 12)
    return fil(nom, [(x0 + (x1 - x0) * i / n, y + r * cos(i / 12 * TAU), z + r * sin(i / 12 * TAU)) for i in range(n + 1)], f)


def prisme(nom, contour, z0, z1, angle=40):  # contour plan (mm) extrudé
    n = len(contour); s = [(x, y, z0) for x, y in contour] + [(x, y, z1) for x, y in contour]
    return maille(nom, s, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], angle)


def chanfrein(ob, l=0.35, seg=2):
    b = ob.modifiers.new('biseau', 'BEVEL'); b.width = l / 1000; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = 0.6
    return ob


# ================================================================ BASES (centre de la couronne à 45 % de la hauteur)
def base_tambour():  # une grande caisse claire vide, ouverte dessous, et sa petite sœur dessus : peaux tendues par des cordes (Amplification) ; rien dedans (Poids −) ; h = 14 mm
    vider()
    laque, corde, R, B = '#a81f28', '#f6ead2', 33.6, -12.4

    def peau(p, no, i):  # parchemin : sombre au bord tendu, usé là où on frappe
        r = math.hypot(p.x, p.y); c, s = teinte('#ecd6a6'), teinte('#a8743a')
        return c.lerp(s, 0.75 if 17.0 < r < 18.3 else max(0, (r - 21) / 4) * 0.6 if r < 25 else 0.25 + max(0, (r - 29) / 5) * 0.6)
    uni(revolution('fut_peint', mm([(23.4, -2.9), (24.0, -2.0), (24.1, 11.5), (23.6, 12.4)]), pas=64), laque, 0.35, -3, 4)
    peindre(revolution('peau1_peint', mm([(0, 14), (16.9, 14), (17.0, 13.97), (18.3, 13.85), (18.4, 13.8), (23.2, 13.7), (24.6, 13.2), (24.6, 12)]), pas=56), peau)
    peindre(revolution('peau2_peint', mm([(23.4, -2.95), (29, -3.1), (R - 1.4, -3.0), (R - 0.2, -3.4), (R - 0.1, -4.4)]), pas=64), peau)
    uni(revolution('caisse_peint', mm([(R - 1.6, -3.4), (R - 1.6, B), (R - 1.2, B - 0.4), (R - 0.5, B - 0.4), (R - 0.2, B), (R - 0.2, -3.6)]), pas=64), laque, 0.4, B, -7)
    uni(revolution('dessous_peint', mm([(0, 0), (17.4, -0.05), (22.6, -2.9), (R - 1.5, -3.6)]), pas=48), '#6a3b1c')
    for nom, r, z in (('c1', 24.7, 12.6), ('c2', R + 0.2, -4.4), ('c3', R + 0.2, B + 0.6)):  # cercles qui tendent les peaux
        anneau(nom + '_or', [(r - 0.5, z - 0.8), (r + 0.5, z - 0.8), (r + 0.85, z - 0.35), (r + 0.85, z + 0.5), (r + 0.4, z + 0.95), (r - 0.5, z + 0.95)], pas=64)
    anneau('pied_or', [(23.8, -2.9), (24.8, -2.9), (24.9, -2.0), (24.3, -1.4), (23.8, -1.4)], pas=64)
    # cordes en zigzag, d'un cercle à l'autre, et la boucle de cuir qui serre chaque paire
    for nom, r, z0, z1, n in (('z1', 24.35, -1.6, 12.0, 12), ('z2', R + 0.1, B + 1.2, -5.0, 14)):
        P = []
        for i in range(2 * n):
            for k, z in ((0, z1 if i % 2 else z0), (0.5, (z0 + z1) / 2)):
                a = (i + k) / (2 * n) * TAU; P.append((r * cos(a), r * sin(a), z))
        uni(fil(nom + '_peint', P, 0.42, 5, True), corde)
        for i in range(n):
            a = (2 * i + 1) / (2 * n) * TAU
            uni(boite(f'cuir{nom}{i}_peint', pol(r + 0.25, a, z1 - (z1 - z0) * 0.30), (0.0010, 0.0022 if n == 12 else 0.0026, 0.0017), (0, 0, a)), '#4a2412')
    for i in range(8):  # tendeurs du dessus
        a = (i + 0.5) / 8 * TAU
        boite(f'tend{i}_acier', pol(24.9, a, 13.0), (0.0022, 0.0020, 0.0024), (0, 0, a))
    exporter('base-tambour')


def base_contrecoup():  # une masse de plomb d'un seul bloc coulisse sur deux rails, entre quatre ressorts ; h = 14 mm
    vider()
    L, X = 11.4, 23.6  # demi-largeur du couloir, bout des rails
    revolution('plateau_corps', mm([(0, 0), (22.8, 0), (25.0, 1.4), (25.3, 2.0), (25.3, 3.0), (24.8, 3.5), (0, 3.5)]), pas=72)
    for s in (-1, 1):  # les deux joues du couloir
        a0 = math.asin(L / 25.0)
        C = [(25.0 * cos(a0 + (math.pi - 2 * a0) * i / 20), s * 25.0 * sin(a0 + (math.pi - 2 * a0) * i / 20)) for i in range(21)]
        chanfrein(prisme(f'joue{s + 1}_corps', C, 3.5, 13.0), 0.7)
        for i in range(9):  # bandes de danger sur le bord : la masse passe là
            a = a0 + 0.10 + (math.pi - 2 * a0 - 0.2) * i / 8
            P = [((r) * cos(a + d), s * r * sin(a + d)) for r, d in ((18.3, -0.05), (18.3, 0.05), (24.0, 0.13), (24.0, 0.03))]
            if min(abs(y) for x, y in P) > L + 0.8:
                prisme(f'bande{s}{i}_sombre', P, 12.9, 13.12)
    revolution('pont_acier', mm([(0, 12.2), (16.2, 12.2), (16.6, 12.5), (16.6, 13.7), (16.2, 14.0), (0, 14.0)]), pas=56)
    dx = 1.1  # reculée par le dernier bord
    plomb = lambda p, no, i: teinte('#3f4854').lerp(teinte('#8a949f'), min(1, max(0, 0.35 + 0.65 * no.z))) * (0.84 + 0.16 * sin(p.x * 2.3 + p.y * 1.7) * sin(p.y * 2.9))
    for y in (-6.4, 6.4):
        fil(f'rail{y}_acier', [(-X, y, 7.0), (X, y, 7.0)], 0.9)
        for s in (-1, 1):
            ressort_x(f'res{s}{y}_or', s * 20.6 + dx, s * (X - 0.7), y, 7.0, 1.9, 0.42, 3 if s < 0 else 2.5)
            uni(cylindre(f'but{s}{y}_peint', 0.0024, 0.0010, 0, 0, 0, 14), '#c4231a'); o = bpy.context.object
            o.rotation_euler = (0, math.pi / 2, 0); o.location = (s * (X - 0.2) / 1000, y / 1000, 0.007)
            chanfrein(boite(f'pal{s}{y}_corps', (s * 0.0221, y / 1000, 0.0043), (0.0014, 0.0036, 0.0030)), 0.2)
    for s in (-1, 1):
        o = chanfrein(boite(f'tete{s}_peint', ((s * 17.8 + dx) / 1000, 0, 0.0084), (0.0058, 0.0208, 0.0086)), 0.9)
        bpy.context.view_layer.update(); peindre(o, plomb)
        for y in (-3.4, 3.4):  # deux grosses vis plombées par tête
            cylindre(f'vm{s}{y}_sombre', 0.0011, 0.0005, (s * 17.8 + dx) / 1000, y / 1000, 0.0129, 6)
    o = boite('barre_peint', (dx / 1000, 0, 0.0078), (0.0310, 0.0120, 0.0060)); bpy.context.view_layer.update(); peindre(o, plomb)
    tore('jonc_or', 0.0253, 0.00035, 0.0025, 72, 6)
    exporter('base-contrecoup')


def base_mercure():  # une gouttière ronde où coule un métal liquide lourd, sous un verre ; h = 14 mm
    vider()
    revolution('cuve_corps', mm([(0, 0), (20, 0), (22.8, 0.6), (24.8, 2.2), (25.4, 4.6), (25.4, 12.4), (25.0, 13.1), (24.2, 13.1), (24.0, 12.6), (24.0, 7.6), (23.2, 6.6), (18.4, 6.6), (17.6, 7.6), (17.6, 13.2), (16.8, 14.0), (0, 14.0)]), pas=80)
    for nom, r, z in (('l1', 24.6, 13.15), ('l2', 17.3, 13.6), ('l3', 25.4, 3.6), ('l4', 25.45, 10.8)):
        tore(nom + '_or', r / 1000, 0.00036, z / 1000, 72, 6)
    n, prof = 72, 11

    def onde(a, r):  # plus haut d'un côté : le métal est allé là où la toupie penchait
        return 10.0 + 1.35 * cos(a) + 0.35 * sin(3 * a + 0.6) + 0.22 * sin(7 * a + r * 0.5)

    def pt(i, j):
        a = i / n * TAU; t = j / (prof - 1); r = 17.65 + (23.95 - 17.65) * t; b = 1 - (2 * t - 1) ** 6
        return (r * cos(a), r * sin(a), onde(a, r) - 0.55 * (1 - b) + 0.35 * sin(math.pi * t))  # bombé, il ne mouille pas les bords
    nappe('liquide_corps', n, prof, pt, 180)
    for a, r, e in ((2.5, 20.2, 0.75), (2.75, 21.9, 0.5), (3.6, 19.4, 0.6), (4.0, 21.6, 0.85), (3.25, 22.3, 0.4)):  # gouttes séparées
        boule(f'liquide{a}_corps', e / 1000, pol(r, a, onde(a, r) + 0.55 + e * 0.55), (1, 1, 0.8), 14, 8)
    revolution('verre_corps', mm([(17.5, 13.35), (19, 13.6), (20.8, 13.68), (22.6, 13.6), (24.3, 13.2)]), pas=64)
    for i in range(3):  # brides du verre
        a = i / 3 * TAU + 0.5
        chanfrein(boite(f'bride{i}_or', pol(20.9, a, 13.95), (0.0088, 0.0022, 0.0007), (0, 0, a)), 0.2)
        for r in (17.6, 24.2):
            cylindre(f'v{i}{r}_acier', 0.0008, 0.0006, *pol(r, a, 14.45), 8)
    for i in range(36):  # graduations, comme un niveau
        a = i / 36 * TAU
        boite(f'g{i}_or', pol(25.42, a, 8.6 if i % 3 else 8.2), (0.0003, 0.00035, 0.0016 if i % 3 else 0.0030), (0, 0, a))
    exporter('base-mercure', ('liquide', 'verre'))


def base_bouee():  # bouée de sauvetage : un gros boudin gonflé sous la couronne, deux autres empilés dessus ; h = 17 mm
    vider()

    def boudin(nom, R, rh, rv, z, n, m, f):
        o = nappe(nom, n, m + 1, lambda i, j: ((R + rh * cos(j / m * TAU)) * cos(i / n * TAU), (R + rh * cos(j / m * TAU)) * sin(i / n * TAU), z + rv * sin(j / m * TAU)), 180)
        return peindre(o, f)
    or_, bl = teinte('#f2571a'), teinte('#fbf4e6')
    SEG = 8

    # grand boudin : quartiers orange et blancs, taillés exactement sur la limite
    for q in range(SEG):
        a0, da, nn, mm_ = q / SEG * TAU, TAU / SEG, 9, 18
        s = [((31.6 + 5.7 * cos(j / mm_ * TAU)) * cos(a0 + da * i / nn), (31.6 + 5.7 * cos(j / mm_ * TAU)) * sin(a0 + da * i / nn), -5.9 + 4.4 * sin(j / mm_ * TAU)) for i in range(nn + 1) for j in range(mm_)]
        f = [(i * mm_ + j, i * mm_ + (j + 1) % mm_, (i + 1) * mm_ + (j + 1) % mm_, (i + 1) * mm_ + j) for i in range(nn) for j in range(mm_)]
        k = or_ if q % 2 else bl
        peindre(maille(f'quart{q}_peint', s, f, 180), lambda p, no, i, k=k: k * (0.72 + 0.28 * min(1, max(0, 0.6 + 0.6 * no.z))))
    for q in range(SEG):  # sangles sur les joints, et la corde qui passe dedans
        a = q / SEG * TAU
        P = [((31.6 + 5.95 * cos(t)) * cos(a), (31.6 + 5.95 * cos(t)) * sin(a), -5.9 + 4.65 * sin(t)) for t in (i / 20 * TAU for i in range(20))]
        S = [tuple(Vector(p) + Vector((-sin(a), cos(a), 0)) * d) for p in P for d in (-0.75, 0.75)]
        o = maille(f'sangle{q}_peint', S, [(2 * i, 2 * i + 1, (2 * i + 3) % 40, (2 * i + 2) % 40) for i in range(20)], 180)
        so = o.modifiers.new('ep', 'SOLIDIFY'); so.thickness = 0.0003; so.offset = 1; uni(o, '#2a3550')
    P = []
    for i in range(SEG * 8):
        u = (i / 8) % 1; a = i / (SEG * 8) * TAU
        P.append(((38.0 + 0.55 * sin(math.pi * u)) * cos(a), (38.0 + 0.55 * sin(math.pi * u)) * sin(a), -5.6 - 2.5 * sin(math.pi * u)))
    uni(fil('corde_peint', P, 0.5, ferme=True), '#e9d9b0')
    # toile qui relie le boudin au moyeu, puis les deux boudins du haut
    uni(revolution('toile_peint', mm([(17.0, 0), (21, -1.6), (27.2, -3.4), (27.2, -4.4), (21, -2.6), (17.0, -0.9)]), pas=56), '#2a3550')
    gomme = lambda p, no, i: teinte('#f2571a') * (0.62 + 0.38 * min(1, max(0, 0.55 + 0.65 * no.z)))
    creme = lambda p, no, i: teinte('#fbf4e6') * (0.62 + 0.38 * min(1, max(0, 0.55 + 0.65 * no.z)))
    boudin('b1_peint', 20.7, 4.7, 4.4, 3.4, 56, 14, gomme); boudin('b2_peint', 20.7, 4.7, 4.3, 12.4, 56, 14, creme)
    revolution('moyeu_corps', mm([(0, 0), (17.0, 0), (17.4, 0.6), (17.4, 16.2), (16.6, 17.0), (0, 17.0)]), pas=56)
    a = 0.6  # valve de gonflage et son capuchon
    cylindre('valve_sombre', 0.0014, 0.0016, *pol(20.7, a, 17.1), 16); cylindre('bouchon_or', 0.0009, 0.0012, *pol(20.7, a, 18.3), 12)
    for i in range(4):  # rustines : c'est du caoutchouc plein d'air
        b = a + 1.2 + i * 1.35
        o = cylindre(f'rustine{i}_peint', 0.0017, 0.0004, *pol(20.7, b, 16.65), 14); uni(o, '#2a3550')
    exporter('base-bouee')


def pales(nom, n, r0, r1, z0, z1, tours, creux, ep, coul, nu=7, nv=7):
    """n pales courbes entre deux rayons : tours = vrille de bas en haut, creux = cambrure le long du rayon (radians)."""
    for q in range(n):
        s = []
        for d in (-0.5, 0.5):
            for j in range(nv):
                for i in range(nu):
                    u, v = i / (nu - 1), j / (nv - 1); r = r0 + (r1 - r0) * u
                    a = q / n * TAU + tours * v ** 1.4 + creux * (u * u) + d * ep * (1 - 0.6 * v) / r
                    s.append((r * cos(a), r * sin(a), z0 + (z1 - z0) * v))
        N = nu * nv; f = []
        for j in range(nv - 1):
            for i in range(nu - 1):
                c = (j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i); f += [c, tuple(N + k for k in reversed(c))]
        bord = [i for i in range(nu)] + [j * nu + nu - 1 for j in range(1, nv)] + [(nv - 1) * nu + i for i in range(nu - 2, -1, -1)] + [j * nu for j in range(nv - 2, 0, -1)]
        f += [(a, b, N + b, N + a) for a, b in zip(bord, bord[1:] + bord[:1])]
        peindre(maille(f'{nom}{q}_peint', s, f, 40), coul)


def base_turbine():  # turbine : l'air entre par le dessus, des pales courbes le chassent sous la base ; h = 17 mm
    vider()
    revolution('moyeu_corps', mm([(0, 0), (16.6, 0), (17.2, 1.0), (17.2, 14.6), (16.9, 16.4), (16.2, 17.0), (0, 17.0)]), pas=64)
    anneau('carene_corps', [(24.3, 3.2), (25.2, 2.6), (25.5, 4.2), (25.5, 14.6), (25.0, 16.0), (24.3, 16.3), (24.0, 15.4), (24.2, 9)], pas=80)
    tore('levre_or', 0.0247, 0.0004, 0.0162, 80, 6); tore('levre2_or', 0.0169, 0.0004, 0.0163, 64, 6)
    haut = lambda p, no, i: teinte('#0f5c66').lerp(teinte('#dff7f5'), min(1, max(0, (p.z - 8) / 7)))
    pales('entree', 16, 16.9, 24.5, 8.0, 15.4, 0.34, 0.12, 0.7, haut, 4, 4)
    bas = lambda p, no, i: teinte('#1b98a0').lerp(teinte('#f4ffff'), min(1, max(0, (2 - p.z) / 9)) ** 1.3)
    pales('sortie', 12, 17.4, 25.0, 3.6, -7.0, 0.62, 0.30, 0.9, bas, 5, 6)
    anneau('ceinture_acier', [(24.5, -7.6), (25.3, -7.6), (25.6, -7.0), (25.3, -6.2), (24.5, -6.2)], pas=80)
    anneau('bague_sombre', [(16.6, 0.2), (17.7, 0.2), (17.9, 0.9), (17.7, 1.6), (16.6, 1.6)], pas=64)
    uni(revolution('fond_peint', mm([(17.1, 6.6), (24.3, 6.6)]), pas=64), '#08333a')
    for i in range(8):
        cylindre(f'vis{i}_acier', 0.0008, 0.0006, *pol(24.6, i / 8 * TAU, 16.55), 8)
    exporter('base-turbine')


TOUTES = ['base_tambour', 'base_contrecoup', 'base_mercure', 'base_bouee', 'base_turbine']
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
