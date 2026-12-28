# Les 24 pièces du 28/12 (docs/NOUVELLES-PIECES-28-12.md), modélisées à la main (Blender 5.3, aucun service extérieur).
# La colonne « Pourquoi cette forme » de la liste est la consigne : on voit ce qui donne le bonus et ce qui coûte le malus.
# Mêmes conventions et gabarits que pieces8.py. Tout est en millimètres. Lancer : blender.exe -b -P outils/blender/pieces9.py -- base_tambour …
import math
import os
import sys
import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, cylindre, tore, courbe, secteur, socle_corps  # noqa: E402
from pieces5 import boule, boite, appliquer_modifs  # noqa: E402
from pieces6 import mm, anneau, maille, nappe, TAU  # noqa: E402
from pieces8 import exporter, teinte, peindre, balayage, lisse, piece_or  # noqa: E402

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
def base_tambour():  # une grande caisse claire vide, ouverte dessous, et sa petite sœur dessus : peaux tendues par des cordes (Amplification) ; rien dedans (Poids −) ; h = 17 mm : le bord ne touche le sol qu'à plus de 16° d'inclinaison
    vider()
    laque, corde, R, B = '#a81f28', '#f6ead2', 30.8, -8.2

    def peau(p, no, i):  # parchemin : sombre au bord tendu, usé là où on frappe
        r = math.hypot(p.x, p.y); c, s = teinte('#ecd6a6'), teinte('#a8743a')
        return c.lerp(s, 0.75 if 17.0 < r < 18.3 else max(0, (r - 21) / 4) * 0.6 if r < 25 else 0.25 + max(0, (r - 29) / 5) * 0.6)
    uni(revolution('fut_peint', mm([(23.4, -1.2), (24.0, -0.3), (24.1, 14.5), (23.6, 15.4)]), pas=64), laque, 0.35, -1, 6)
    peindre(revolution('peau1_peint', mm([(0, 17), (16.9, 17), (17.0, 16.97), (18.3, 16.85), (18.4, 16.8), (23.2, 16.7), (24.6, 16.2), (24.6, 15)]), pas=56), peau)
    peindre(revolution('peau2_peint', mm([(23.4, -1.2), (27, -1.25), (R - 1.4, -1.3), (R - 0.2, -1.7), (R - 0.1, -2.7)]), pas=64), lambda p, no, i: teinte('#7d141c'))
    uni(revolution('caisse_peint', mm([(R - 1.6, -1.7), (R - 1.6, B), (R - 1.2, B - 0.4), (R - 0.5, B - 0.4), (R - 0.2, B), (R - 0.2, -1.9)]), pas=64), laque, 0.4, B, -3)
    uni(revolution('dessous_peint', mm([(0, 0), (17.4, -0.05), (22.6, -1.3), (R - 1.5, -1.8)]), pas=48), '#6a3b1c')
    for nom, r, z in (('c1', 24.7, 15.6), ('c2', R + 0.2, -2.7), ('c3', R + 0.2, B + 0.6)):  # cercles qui tendent les peaux
        anneau(nom + '_or', [(r - 0.5, z - 0.8), (r + 0.5, z - 0.8), (r + 0.85, z - 0.35), (r + 0.85, z + 0.5), (r + 0.4, z + 0.95), (r - 0.5, z + 0.95)], pas=64)
    anneau('pied_or', [(23.8, -1.2), (24.8, -1.2), (24.9, -0.3), (24.3, 0.3), (23.8, 0.3)], pas=64)
    # cordes en zigzag, d'un cercle à l'autre, et la boucle de cuir qui serre chaque paire
    for nom, r, z0, z1, n in (('z1', 24.35, 0.1, 15.0, 12), ('z2', R + 0.1, B + 1.4, -3.4, 14)):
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
        boite(f'tend{i}_acier', pol(24.9, a, 16.0), (0.0022, 0.0020, 0.0024), (0, 0, a))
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
        s = [((30.6 + 5.0 * cos(j / mm_ * TAU)) * cos(a0 + da * i / nn), (30.6 + 5.0 * cos(j / mm_ * TAU)) * sin(a0 + da * i / nn), -4.5 + 3.0 * sin(j / mm_ * TAU)) for i in range(nn + 1) for j in range(mm_)]
        f = [(i * mm_ + j, i * mm_ + (j + 1) % mm_, (i + 1) * mm_ + (j + 1) % mm_, (i + 1) * mm_ + j) for i in range(nn) for j in range(mm_)]
        k = or_ if q % 2 else bl
        peindre(maille(f'quart{q}_peint', s, f, 180), lambda p, no, i, k=k: k * (0.72 + 0.28 * min(1, max(0, 0.6 + 0.6 * no.z))))
    for q in range(SEG):  # sangles sur les joints, et la corde qui passe dedans
        a = q / SEG * TAU
        P = [((30.6 + 5.2 * cos(t)) * cos(a), (30.6 + 5.2 * cos(t)) * sin(a), -4.5 + 3.15 * sin(t)) for t in (i / 20 * TAU for i in range(20))]
        S = [tuple(Vector(p) + Vector((-sin(a), cos(a), 0)) * d) for p in P for d in (-0.75, 0.75)]
        o = maille(f'sangle{q}_peint', S, [(2 * i, 2 * i + 1, (2 * i + 3) % 40, (2 * i + 2) % 40) for i in range(20)], 180)
        so = o.modifiers.new('ep', 'SOLIDIFY'); so.thickness = 0.0003; so.offset = 1; uni(o, '#2a3550')
    P = []
    for i in range(SEG * 8):
        u = (i / 8) % 1; a = i / (SEG * 8) * TAU
        P.append(((36.1 + 0.3 * sin(math.pi * u)) * cos(a), (36.1 + 0.3 * sin(math.pi * u)) * sin(a), -4.0 - 1.5 * sin(math.pi * u)))
    uni(fil('corde_peint', P, 0.5, ferme=True), '#e9d9b0')
    # toile qui relie le boudin au moyeu, puis les deux boudins du haut
    uni(revolution('toile_peint', mm([(17.0, 0), (21, -1.2), (27.0, -3.0), (27.0, -4.0), (21, -2.2), (17.0, -0.9)]), pas=56), '#2a3550')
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


# ================================================================ COURONNES (axe en z = 0, alésage ≥ 26,2 mm, z ≥ -8,7 pour les bases larges)
def tube(nom, pts, r, n=6, bout=None):  # fil léger : n côtés ; bout = rayon à la fin
    return balayage(nom, pts, n, lambda i, t, a: tuple((r + ((bout if bout is not None else r) - r) * t) * v for v in (cos(a), sin(a))), 80)


def lamelle(nom, pts, l, e, l1=None):  # bande plate le long de pts
    return balayage(nom, pts, 4, lambda i, t, a: ((l + ((l1 or l) - l) * t) / 2 * (1 if cos(a + 0.785) > 0 else -1), e / 2 * (1 if sin(a + 0.785) > 0 else -1)), 35)


def couronne_cloche():  # une cloche de bronze sans fond : jupe mince, creuse, à 8 ouïes où pendent les battants (Amplification) ; lèvre ronde, elle ne coupe pas (Lames −)
    vider()
    N, P = 96, [(27.2, 4.3), (29.2, 4.5), (31.0, 4.1), (32.6, 3.1), (34.0, 1.9), (35.4, 0.4), (36.8, -1.3), (38.4, -3.0), (40.2, -4.3), (42.0, -4.9)]
    s = [(R * cos(i / N * TAU), R * sin(i / N * TAU), z) for R, z in P for i in range(N)]
    f = []
    for j in range(len(P) - 1):
        for i in range(N):
            k = i % 12
            if (j in (4, 5, 6) and 3 <= k <= 8) or (j == 3 and 4 <= k <= 7):
                continue
            f.append((j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i))
    o = maille('jupe_corps', s, f, 50); m = o.modifiers.new('ep', 'SOLIDIFY'); m.thickness = 0.0013; m.offset = -1; appliquer_modifs(o)
    anneau('levre_corps', [(40.6, -5.4), (42.4, -5.7), (43.4, -5.0), (43.4, -4.1), (42.5, -3.6), (41.0, -4.0)], pas=96)
    anneau('col_corps', [(26.5, -1.8), (28.2, -1.8), (28.4, 3.6), (27.6, 4.6), (26.7, 4.4)], pas=80)
    for nom, r_, z in (('f1', 28.9, 4.7), ('f2', 31.4, 4.15), ('f3', 40.4, -4.0)):
        tore(nom + '_or', r_ / 1000, 0.00036, z / 1000, 96, 6)
    for q in range(8):  # battants : une boule d'acier au bout d'une tige, sur son pivot
        a = (q * 12 + 6) / N * TAU
        tube(f'tige{q}_sombre', [(29.0 * cos(a), 29.0 * sin(a), 1.4), (32.5 * cos(a), 32.5 * sin(a), 0.2), (35.0 * cos(a), 35.0 * sin(a), -1.2)], 0.55)
        boule(f'bat{q}_acier', 0.0021, pol(35.6, a, -1.6), (1, 1, 1), 14, 8)
        cylindre(f'piv{q}_or', 0.0011, 0.0010, *pol(30.2, a, 4.6), 8)
    exporter('couronne-cloche')


def couronne_percuteurs():  # deux anneaux minces et du vide entre les deux : six marteaux sur ressort y sont logés (Critique) ; l'anneau évidé encaisse mal (Inertie −)
    vider()
    for nom, z0, z1 in (('haut', 2.7, 3.9), ('bas', -3.9, -2.7)):
        anneau(nom + '1_corps', [(26.6, z0), (30.6, z0), (30.9, (z0 + z1) / 2), (30.6, z1), (26.6, z1)], pas=80)
        anneau(nom + '2_corps', [(38.6, z0), (41.4, z0), (41.8, (z0 + z1) / 2), (41.4, z1), (38.6, z1)], pas=96)
        for q in range(6):
            chanfrein(boite(f'{nom}bras{q}_corps', pol(34.6, (q + 0.5) / 6 * TAU, (z0 + z1) / 2), (0.0092, 0.0064, 0.0011), (0, 0, (q + 0.5) / 6 * TAU)), 0.25)
    anneau('moyeu_sombre', [(26.6, -2.7), (28.4, -2.7), (28.4, 2.7), (26.6, 2.7)], pas=72)
    for q in range(12):
        a = (q // 2 + (0.36 if q % 2 else 0.64)) / 6 * TAU
        cylindre(f'pil{q}_acier', 0.0009, 0.0062, *pol(40.0, a, 0), 8); cylindre(f'ec{q}_or', 0.0015, 0.0007, *pol(40.0, a, 4.1), 6)
    for q in range(6):  # marteau : tige, ressort armé, tête ronde qui dépasse du bord
        a = q / 6 * TAU; M_ = (cos(a), sin(a)); B = (-sin(a), cos(a))
        P = lambda r_, u=0, z=0: (r_ * M_[0] + u * B[0], r_ * M_[1] + u * B[1], z)
        tube(f'axe{q}_acier', [P(28), P(38)], 0.95, 8)
        n = 60; tube(f'res{q}_or', [P(29.0 + 7.6 * i / n, 2.0 * cos(i / 12 * TAU), 2.0 * sin(i / 12 * TAU)) for i in range(n + 1)], 0.42, 5)
        o = balayage(f'tete{q}_peint', [P(x) for x in (36.8, 37.2, 38.0, 38.4, 41.6, 42.0, 43.4, 44.2, 44.6)], 14, lambda i, t, b: tuple((1.5, 2.3, 2.5, 2.1, 2.1, 2.6, 2.6, 2.2, 1.2)[i] * v for v in (cos(b), sin(b))), 40)
        peindre(o, lambda p, no, i: teinte('#ff7a1f') if math.hypot(p.x, p.y) > 41.8 else teinte('#8a2410'))
    exporter('couronne-percuteurs')


def couronne_emaillee():  # un gros anneau rond couvert d'émail blanc à décor bleu : tout glisse dessus (Blocage, Glisse), aucun tranchant (Lames −)
    vider()
    N, m_ = 128, 22

    def pt(i, j):
        a, t = i / N * TAU, j / m_ * TAU; q = abs(cos(t)) ** 0.8 * (1 if cos(t) > 0 else -1)
        return ((34.6 + 7.9 * q) * cos(a), (34.6 + 7.9 * q) * sin(a), 4.3 * sin(t))

    def email(p, no, i):
        r_ = math.hypot(p.x, p.y)
        return teinte('#1746b5') if r_ > 41.0 and p.z > -2 else teinte('#0b2566') if r_ < 28.4 else teinte('#f7f6f0') * (0.8 if p.z < -1.5 else 1)
    peindre(nappe('email_peint', N, m_ + 1, pt, 180), email)

    def dessus(r_, a, e=0.05):  # point de l'émail au rayon r_
        q = min(0.999, abs(r_ - 34.6) / 7.9) ** 1.25
        return (r_ * cos(a), r_ * sin(a), 4.3 * math.sqrt(1 - q * q) + e)
    for k in range(16):  # décor peint net : pétales, cœurs clairs et points
        a = k / 16 * TAU
        for nom, r0, r1, l, c, e in (('petale', 29.6, 38.6, 0.135, '#1746b5', 0.05), ('coeur', 31.6, 36.6, 0.05, '#9cc3f5', 0.09)):
            s, F = [], []
            for i in range(9):
                t = i / 8; w = l * math.sin(math.pi * t ** 0.75) ** 0.8 if 0 < t < 1 else 0.002
                s += [dessus(r0 + (r1 - r0) * t, a + w * d, e) for d in (-1, -0.5, 0, 0.5, 1)]
            F = [(5 * i + j, 5 * i + j + 1, 5 * i + j + 6, 5 * i + j + 5) for i in range(8) for j in range(4)]
            uni(maille(f'{nom}{k}_peint', s, F, 180), c)
        b = a + TAU / 32; x, y, z = dessus(38.4, b, 0)
        uni(boule(f'point{k}_peint', 0.0008, (x / 1000, y / 1000, z / 1000), (1, 1, 0.25), 10, 5), '#1746b5')
    for nom, r_, z in (('j1', 27.4, 2.3), ('j2', 41.7, 2.2)):
        tore(nom + '_or', r_ / 1000, 0.00042, z / 1000, 112, 6)
    anneau('fer_sombre', [(26.4, -1.6), (27.4, -1.6), (27.4, 1.6), (26.4, 1.6)], pas=80)
    exporter('couronne-emaillee')


def couronne_cerclee():  # un tonneau : des douves de chêne serrées par un cercle d'acier fermé, haut et lisse : il couvre les tranchants et ferme la sortie des lames
    vider()
    n = 22
    for q in range(n):
        a = q / n * TAU; k = 0.82 + 0.30 * ((q * 7) % 5) / 5
        o = secteur(f'douve{q}_peint', 0.0270, 0.0398, -0.0040, 0.0038 + 0.0003 * (q % 2), a + 0.006, TAU / n - 0.012, 4)
        o.modifiers.clear()
        peindre(o, lambda p, no, i, k=k: teinte('#a8692f') * k * (1.15 if no.z > 0.5 else 0.6))
        for w in (0.3, 0.62):  # veines du bois
            b = a + TAU / n * w
            uni(boite(f'veine{q}{w}_peint', pol(33.8, b, 3.84 + 0.3 * (q % 2)), (0.0098, 0.00028, 0.00012), (0, 0, b + 0.012 * ((q % 3) - 1))), '#6d3f18')
    anneau('cercle_corps', [(39.6, -4.8), (41.6, -4.8), (42.3, -4.2), (42.5, 0), (42.3, 4.2), (41.6, 4.8), (39.6, 4.8)], pas=96)
    anneau('petit_corps', [(26.5, -4.3), (27.4, -4.3), (27.4, 4.6), (26.5, 4.6)], pas=80)
    for nom, z in (('g1', 3.0), ('g2', -3.0)):
        tore(nom + '_sombre', 0.0424, 0.00022, z / 1000, 96, 5)
    for q in range(2):  # recouvrement riveté du cercle
        a = q * math.pi
        secteur(f'rec{q}_corps', 0.0422, 0.0430, -0.0040, 0.0040, a - 0.13, 0.26, 6)
        for d in (-0.08, 0.08):
            for z in (-1.9, 1.9):
                boule(f'riv{q}{d}{z}_or', 0.0009, pol(43.0, a + d, z), (1, 1, 1), 8, 6)
    exporter('couronne-cerclee')


def couronne_rateau():  # 16 longues dents d'acier recourbées autour d'un moyeu : elles raflent les pièces des gobelins (Prime) et balaient large (Diamètre) ; fines, elles plient (Inertie −)
    vider()
    anneau('moyeu_corps', [(26.6, -2.6), (31.0, -2.6), (32.2, -1.8), (32.2, 1.6), (31.2, 2.6), (26.6, 2.6)], pas=80)
    anneau('bride_acier', [(27.2, 2.6), (30.6, 2.6), (30.6, 3.2), (27.2, 3.2)], pas=72)
    anneau('lien_acier', [(37.6, -0.2), (38.6, -0.2), (38.6, 0.8), (37.6, 0.8)], pas=96)  # fil qui tient l'écartement des dents
    n = 16
    for q in range(n):
        a = q / n * TAU
        L = [(30.8, 0.6, 0), (35.0, 2.0, 0.01), (39.5, 2.3, 0.025), (43.6, 1.2, 0.045), (46.4, -1.4, 0.065), (47.2, -4.4, 0.08), (45.6, -6.2, 0.09), (43.6, -6.0, 0.095)]
        P = lisse([(r_ * cos(a + d), r_ * sin(a + d), z) for r_, z, d in L], 13)
        o = lamelle(f'dent{q}_peint', P, 3.0, 0.8, 1.3)
        peindre(o, lambda p, no, i: teinte('#8f9aa5').lerp(teinte('#e9eef2'), min(1, max(0, (math.hypot(p.x, p.y) - 34) / 11))))
        cylindre(f'vis{q}_or', 0.0009, 0.0007, *pol(29.0, a, 3.4), 6)
    for q, d, t in ((1, 0.5, 0.2), (4, 0.45, -0.3), (6, 0.55, 0.35), (9, 0.5, -0.2), (12, 0.42, 0.25), (14, 0.5, -0.35)):  # pièces ramassées, coincées entre deux dents
        a = (q + d) / n * TAU
        piece_or(f'p{q}', *(1000 * v for v in pol(41.0, a, 2.9)), 3.3, 0.9, (t * 0.5, t, 0))
    exporter('couronne-rateau')


# ================================================================ POINTES (contact en z = 0 ; rien ne touche avant ~15° d'inclinaison)
def platine(h=18.0):
    revolution('platine_acier', mm([(0, h - 4), (5.8, h - 4), (6.4, h - 3.5), (8.6, h - 1.3), (9.0, h - 0.9), (9.0, h - 0.3), (8.7, h), (0, h)]), pas=44)


def pointe_givre():  # un glaçon lisse, une goutte d'eau au bout : presque aucun frottement (Glisse) ; rien pour s'accrocher (Équilibre −)
    vider()

    def pt(i, j):
        t = j / 16; a = i / 40 * TAU + 0.5 * t; r_ = 0.7 + 7.4 * t ** 1.25; r_ *= 1 + (0.05 * sin(4 * a) + 0.035 * sin(9 * t * 3)) * min(1, 3 * t)
        return (r_ * cos(a), r_ * sin(a), 0.5 + 13.6 * t)
    nappe('glace_corps', 40, 17, pt, 180, True)
    boule('pied_corps', 0.0009, (0, 0, 0.0009), (1, 1, 1), 14, 8)
    for q in range(7):  # petits glaçons autour
        a = q / 7 * TAU + 0.2; l = 5.2 + 2.6 * ((q * 3) % 4) / 3; r_ = 7.3
        tube(f'stalac{q}_corps', [(r_ * cos(a), r_ * sin(a), 13.8), (r_ * cos(a), r_ * sin(a), 13.8 - l * 0.5), ((r_ - 0.4) * cos(a), (r_ - 0.4) * sin(a), 13.8 - l)], 1.25, 8, 0.12)
    for q in range(16):  # neige tassée sous la platine
        a = q / 16 * TAU; e = 1.7 + 0.5 * ((q * 5) % 4) / 3
        uni(boule(f'neige{q}_peint', e / 1000, pol(7.7, a, 14.1 - 0.4 * (q % 2)), (1, 1, 0.75), 10, 6), '#f4fbff')
    for q, (z, r_) in enumerate(((3.6, 1.6), (6.4, 3.3), (9.0, 5.0))):  # gouttes qui descendent
        boule(f'eau{q}_corps', 0.00055, pol(r_ + 0.25, 1.3 + 2.1 * q, z), (1, 1, 1.5), 8, 6)
    platine(); exporter('pointe-givre')


def pointe_champignon():  # un gros pied d'acier bombé, large et bas (Poids, Équilibre) : beaucoup de surface au sol (Glisse −) ; h = 16 mm, la toupie est plus basse (Lames −)
    vider()
    revolution('dome_corps', mm([(0, 0), (3, 0.08), (6, 0.5), (9, 1.35), (12, 2.75), (14.4, 4.5), (15.6, 5.8), (15.9, 6.8), (15.4, 7.6)]), pas=64)

    def chapeau(p, no, i):
        return teinte('#c8281e') * (0.72 + 0.28 * max(0, no.z))
    peindre(revolution('chapeau_peint', mm([(15.4, 7.6), (14.4, 8.3), (12.0, 9.2), (9.0, 10.0), (6.2, 10.6), (5.4, 11.2), (5.2, 12.2)]), pas=64), chapeau)
    for q, (r_, a, e) in enumerate([(13.0, i / 7 * TAU, 1.5) for i in range(7)] + [(9.4, (i + 0.5) / 7 * TAU, 1.0) for i in range(7)]):
        z = 8.85 if r_ > 11 else 9.9
        o = uni(boule(f'pois{q}_peint', e / 1000, (0, 0, 0), (1, 1, 0.28), 12, 6), '#fbf3df'); o.rotation_euler = (0, 0.32, a); o.location = pol(r_, a, z)
    tore('jonc_or', 0.0156, 0.0004, 0.0074, 64, 6)
    platine(16.0); exporter('pointe-champignon')


def pointe_brosse():  # un balai rond : trois rangs de poils raides autour d'un pivot d'acier : il balaie les gobelins (Combo, Tourbillon) ; les poils frottent (Glisse −) et plient (Équilibre −)
    vider()
    revolution('pivot_acier', mm([(0, 0), (0.8, 0.25), (1.5, 1.2), (1.7, 3.0), (1.7, 10.5)]), pas=20)
    revolution('bois_corps', mm([(0, 9.4), (8.6, 9.4), (10.0, 10.0), (10.4, 11.2), (10.0, 12.8), (8.6, 14.0), (0, 14.0)]), pas=56)
    tore('fil_or', 0.0104, 0.0004, 0.0113, 56, 6)
    for g_, (n, r0, r1, z1) in enumerate(((14, 4.0, 6.0, 1.9), (20, 6.6, 9.8, 2.7), (26, 9.0, 13.6, 3.4))):
        for q in range(n):
            for u in (-1, 1):  # chaque touffe : deux brins qui s'écartent
                a = (q + 0.5 * (g_ % 2)) / n * TAU; b = a + 0.05 + u * 0.05 * (1 + g_ * 0.3) + 0.12
                P = [(r0 * cos(a), r0 * sin(a), 9.6), ((r0 * 0.6 + r1 * 0.4) * cos(a), (r0 * 0.6 + r1 * 0.4) * sin(a), 5.6), (r1 * cos(b), r1 * sin(b), z1 + 0.35 * ((q + u) % 3))]
                peindre(tube(f'poil{g_}{q}{u}_peint', P, 0.62, 4, 0.34), lambda p, no, i: teinte('#3a2412').lerp(teinte('#f0c465'), min(1, max(0, (p.z - 1.6) / 4.5))))
    platine(); exporter('pointe-brosse')


def pointe_tungstene():  # un bloc de métal très lourd taillé à huit pans (Poids), qui finit en aiguille (Critique) : elle perce, donc elle creuse et freine
    vider()
    o = revolution('bloc_corps', mm([(0, 0), (0.35, 0.5), (0.7, 2.0), (1.2, 4.0), (2.3, 6.0), (4.4, 7.7), (8.4, 9.2), (10.4, 10.6), (10.8, 11.8), (10.8, 14.6), (9.6, 16.4), (9.0, 16.9), (9.0, 18.0), (0, 18.0)]), pas=8)
    o.modifiers.clear()
    for p in o.data.polygons:
        p.use_smooth = False
    tore('bague_or', 0.0088, 0.00055, 0.0173, 40, 6)
    for q in range(8):  # vis de lestage sur chaque pan
        a = (q + 0.5) / 8 * TAU
        o = cylindre(f'lest{q}_or', 0.0013, 0.0008, *pol(10.0, a, 13.2), 6); o.rotation_euler = (0, math.pi / 2, a)
    for q in range(8):  # arêtes affûtées, plus claires
        a = q / 8 * TAU
        tube(f'fil{q}_acier', [(r_ * cos(a), r_ * sin(a), z) for r_, z in ((0.75, 2.0), (1.25, 4.0), (2.35, 6.0), (4.45, 7.7), (8.45, 9.2))], 0.16, 4)
    exporter('pointe-tungstene')


# ================================================================ ÂMES (posées sur la base ; r ≤ 16 mm)
def rect(nom, pts, l, e, haut):  # barre à section carrée arrondie
    f = lambda v: abs(v) ** 0.45 * (1 if v > 0 else -1)
    return balayage(nom, pts, 12, lambda i, t, a: (l / 2 * f(cos(a)), e / 2 * f(sin(a))), 40, Vector(haut))


def ame_diapason():  # une fourche d'acier accordée, haute sur sa tige : le bord la fait vibrer (Amplification, Rebond) ; tout est en haut, elle fait pencher (Équilibre −)
    vider(); socle_corps()
    revolution('col_or', mm([(0, 3.4), (4.6, 3.4), (4.9, 4.0), (4.6, 4.8), (3.0, 5.6), (2.5, 6.6), (2.6, 7.6), (2.2, 8.2), (0, 8.2)]), pas=32)
    tube('tige_peint', [(0, 0, 7.8), (0, 0, 11.6)], 1.5, 12)
    R = 4.0; P = [(-R, 0, 33.0), (-R, 0, 26), (-R, 0, 19)] + [(-R * cos(t), 0, 17.0 - (R + 0.4) * sin(t)) for t in (i / 14 * math.pi for i in range(15))] + [(R, 0, 19), (R, 0, 26), (R, 0, 33.0)]
    rect('fourche_peint', P, 3.0, 2.6, (0, 1, 0))
    for o in ('fourche_peint', 'tige_peint'):
        peindre(bpy.data.objects[o], lambda p, no, i: teinte('#3d6fae').lerp(teinte('#dfeaf5'), min(1, max(0, (p.z - 10) / 17))))
    for s in (-1, 1):  # curseurs d'accord et leur vis
        chanfrein(boite(f'curseur{s}_or', (s * R / 1000, 0, 0.0262), (0.0040, 0.0044, 0.0034)), 0.4)
        o = cylindre(f'vis{s}_acier', 0.0011, 0.0016, s * (R + 2.5) / 1000, 0, 0.0262, 10); o.rotation_euler = (0, math.pi / 2, 0)
        boite(f'bout{s}_acier', (s * R / 1000, 0, 0.0331), (0.0026, 0.0030, 0.0005))
    for q in range(3):  # ondes gravées sur le socle
        tore(f'onde{q}_or', (6.0 + 1.3 * q) / 1000, 0.00022, 0.0040, 40, 5)
    exporter('ame-diapason', ('filet',))


def spirale(nom, r0, r1, tours, z0, z1, ep, n=150):  # ruban enroulé (ressort de montre)
    s, f = [], []
    for i in range(n + 1):
        t = i / n; a = t * tours * TAU; r_ = r0 + (r1 - r0) * t
        for d in (-ep / 2, ep / 2):
            for z in (z0, z1):
                s.append(((r_ + d) * cos(a), (r_ + d) * sin(a), z))
    for i in range(n):
        k = 4 * i
        f += [(k, k + 1, k + 5, k + 4), (k + 2, k + 6, k + 7, k + 3), (k + 1, k + 3, k + 7, k + 5), (k, k + 4, k + 6, k + 2)]
    f += [(0, 2, 3, 1), (4 * n, 4 * n + 1, 4 * n + 3, 4 * n + 2)]
    return maille(nom, s, f, 40)


def dents(n, r0, r1, biais=0.0, l0=0.30, l1=0.12):  # contour d'une roue ; biais : dents couchées
    d = TAU / n; return [(r_ * cos(a), r_ * sin(a)) for i in range(n) for r_, a in ((r0, (i - l0) * d), (r1, (i - l1 + biais) * d), (r1, (i + l1 + biais) * d), (r0, (i + l0) * d))]


def ame_barillet():  # un barillet de montre ouvert : on voit le ressort bleui enroulé (Amplification, Élan), et le cliquet qui le retient en frottant (Perte de vitesse −)
    vider(); socle_corps()
    prisme('denture_or', dents(36, 13.2, 14.6), 4.6, 7.0, 30)
    anneau('tambour_corps', [(12.0, 7.0), (13.0, 7.0), (13.2, 7.4), (13.2, 13.0), (12.8, 13.6), (12.0, 13.6)], pas=64)
    uni(revolution('fond_peint', mm([(0, 7.15), (12.1, 7.15)]), pas=48), '#2a2320')
    uni(spirale('ressort_peint', 3.0, 11.6, 6.4, 7.4, 12.4, 0.42), '#2f57e0')
    cylindre('arbre_acier', 0.0026, 0.0110, 0, 0, 0.0112, 24); boite('carre_acier', (0, 0, 0.0176), (0.0030, 0.0030, 0.0024), (0, 0, 0.4), 0.0003)
    for q in range(3):  # pont à trois bras, mince : on voit au travers
        a = q / 3 * TAU + 0.4
        chanfrein(boite(f'bras{q}_or', pol(7.6, a, 14.0), (0.0106, 0.0022, 0.0009), (0, 0, a)), 0.2)
        cylindre(f'vis{q}_acier', 0.0011, 0.0008, *pol(12.4, a, 14.5), 10)
    cylindre('noyau_or', 0.0040, 0.0010, 0, 0, 0.0141, 32); boule('rubis_rubis', 0.0012, (0, 0, 0.0189), (1, 1, 0.5), 12, 6)
    # cliquet : il mord la denture, poussé par sa lame
    C = [(15.9, -2.6), (15.9, 2.2), (14.4, 4.4), (13.5, 4.2), (14.3, 1.6), (14.3, -2.6)]
    b = -0.9; rot = lambda x, y: (x * cos(b) - y * sin(b), x * sin(b) + y * cos(b))
    uni(prisme('cliquet_peint', [rot(x, y) for x, y in C], 7.2, 8.8, 30), '#d23a2a')
    cylindre('pivot_acier', 0.0010, 0.0032, *(v / 1000 for v in rot(15.1, -1.3)), 0.0082, 10)
    exporter('ame-barillet', ('filet',))


def ame_filet():  # un filet de pêche enroulé serré sur sa bobine, flotteurs et crochet : il se déroule sur les gobelins (Lance-toile) et amortit (Inertie) ; grosse pelote qui freine
    vider(); socle_corps()
    prof = lambda t: 6.4 + 5.2 * sin(math.pi * min(1, max(0, 0.08 + 0.84 * t))) ** 0.7
    H0, H1 = 6.4, 19.0
    uni(revolution('coeur_peint', mm([(prof(j / 12) - 0.35, H0 + (H1 - H0) * j / 12) for j in range(13)]), pas=36), '#184a3c')
    for s in (-1, 1):  # mailles : cordes croisées dans les deux sens
        for q in range(11):
            P = []
            for i in range(15):
                t = i / 14; a = q / 11 * TAU + s * t * 2.6; r_ = prof(t) + 0.12 * s
                P.append((r_ * cos(a), r_ * sin(a), H0 + (H1 - H0) * t))
            uni(tube(f'maille{s}{q}_peint', P, 0.42, 5), '#e8dcb0' if s > 0 else '#cdbb84')
    for nom, z in (('jb', 5.2), ('jh', 19.9)):  # joues de bois
        uni(anneau(nom + '_peint', [(0.5, z - 0.9), (9.2, z - 0.9), (9.9, z - 0.4), (9.9, z + 0.4), (9.2, z + 0.9), (0.5, z + 0.9)], pas=44), '#8a5426')
        tore(nom + 'c_or', 0.0099, 0.0004, z / 1000, 44, 6)
    cylindre('axe_acier', 0.0018, 0.0030, 0, 0, 0.0220, 20); cylindre('ecrou_or', 0.0032, 0.0016, 0, 0, 0.0214, 6)
    for q in range(7):  # flotteurs de liège sur la ralingue
        a = q / 7 * TAU; z = 11.0 + 2.6 * sin(2 * a); r_ = 12.9
        uni(boule(f'flot{q}_peint', 0.0017, pol(r_, a, z), (1, 1, 1.35), 12, 8), '#f07f2a' if q % 2 else '#f7efe0')
    P = [(12.4 * cos(i / 56 * TAU), 12.4 * sin(i / 56 * TAU), 11.0 + 2.6 * sin(2 * i / 56 * TAU)) for i in range(57)]
    uni(tube('ralingue_peint', P, 0.45, 5), '#f7efe0')
    exporter('ame-filet', ('filet_c',))


def ame_soufflet():  # un soufflet de forge rond, en cuir plissé entre deux plateaux : pressé, il souffle (Second souffle, Glisse) ; un sac vide, léger et mou (Poids −, Inertie −)
    vider(); socle_corps()
    pr = [(8.6, 5.8)]
    for k in range(5):
        z = 5.8 + k * 2.5; e = 12.4 - 0.25 * abs(k - 2)
        pr += [(9.4, z + 0.35), (e, z + 1.0), (e + 0.15, z + 1.25), (e, z + 1.5), (9.4, z + 2.15), (8.6, z + 2.5)]
    n = 40

    def pt(i, j):
        a, (r_, z) = i / n * TAU, pr[j]; q = 1 + 0.018 * sin(9 * a + j) * (r_ > 10)  # cuir froissé
        return (r_ * q * cos(a), r_ * q * sin(a), z)
    peindre(nappe('cuir_peint', n, len(pr), pt, 40), lambda p, no, i: teinte('#4a2413').lerp(teinte('#c0703a'), min(1, max(0, (math.hypot(p.x, p.y) - 8.8) / 3.4))))
    for nom, z in (('bas', 5.0), ('haut', 19.1)):
        uni(revolution(nom + '_peint', mm([(0, z - 0.9), (10.8, z - 0.9), (11.4, z - 0.4), (11.4, z + 0.4), (10.8, z + 0.9), (0, z + 0.9)]), pas=44), '#a9682d')
        for q in range(12):
            boule(f'clou{nom}{q}_or', 0.00065, pol(11.4, q / 12 * TAU, z), (1, 1, 1), 8, 5)
    # soupape de cuivre au sommet : l'air sort par là ; poignée ronde
    revolution('buse_or', mm([(4.4, 20.0), (4.4, 20.8), (3.0, 21.4), (2.2, 23.0), (1.9, 25.4), (2.5, 26.0), (2.3, 26.4), (1.4, 26.4), (1.2, 24.0)]), pas=28)
    uni(cylindre('trou_peint', 0.0013, 0.0004, 0, 0, 0.0256, 16), '#1a1210')
    for q in range(3):
        a = q / 3 * TAU
        chanfrein(boite(f'patte{q}_sombre', pol(8.0, a, 20.2), (0.0056, 0.0018, 0.0006), (0, 0, a)), 0.15)
    exporter('ame-soufflet', ('filet',))


def ame_echappement():  # une horloge ouverte : roue d'échappement couchée tout en haut, ancre à rubis qui la lâche cran par cran (Perte de vitesse +, Précision) ; fin et haut perché (Équilibre −)
    vider(); socle_corps()
    zr = 20.0; n = 15; d = TAU / n; Rr = 10.8
    C = []
    for i in range(n):  # dents crochues
        a = i * d
        C += [(8.6 * cos(a), 8.6 * sin(a)), (Rr * cos(a + 0.62 * d), Rr * sin(a + 0.62 * d)), (Rr * cos(a + 0.74 * d), Rr * sin(a + 0.74 * d)), (8.8 * cos(a + 0.70 * d), 8.8 * sin(a + 0.70 * d))]
    anneau('jante_or', [(7.0, zr - 0.6), (8.7, zr - 0.6), (8.7, zr + 0.6), (7.0, zr + 0.6)], pas=60)
    for i in range(n):
        prisme(f'dent{i}_or', C[4 * i:4 * i + 4], zr - 0.55, zr + 0.55, 30)
    for q in range(5):
        a = q / 5 * TAU; chanfrein(boite(f'rayon{q}_or', pol(4.6, a, zr), (0.0056, 0.0012, 0.0009), (0, 0, a)), 0.15)
    cylindre('moyeu_or', 0.0024, 0.0018, 0, 0, zr / 1000, 24)
    cylindre('arbre_acier', 0.0009, 0.0200, 0, 0, 0.0138, 14)
    revolution('platine_corps', mm([(0, 4.2), (14.8, 4.2), (15.4, 4.7), (15.4, 5.5), (14.8, 6.0), (0, 6.0)]), pas=56)
    # train visible sous la roue : une roue moyenne et son pignon
    prisme('moyenne_or', dents(40, 8.4, 9.4), 9.0, 10.0, 30); cylindre('pignon_acier', 0.0024, 0.0040, 0, 0, 0.0125, 10)
    cylindre('p2_acier', 0.0010, 0.0060, -0.0118, 0, 0.0088, 10); prisme('petite_or', [(x - 11.8, y) for x, y in dents(10, 1.9, 2.9)], 8.9, 10.1, 30)
    # piliers et pont
    for q, a in enumerate((0.0, 2.2, -2.2)):
        revolution(f'pil{q}_acier', mm([(1.3, 6.0), (1.5, 6.6), (0.95, 7.6), (0.85, 14), (0.95, 21.6), (1.5, 22.6), (1.3, 23.2)]), pas=14).location = pol(14.0, a, 0)
        boule(f'cab{q}_rubis', 0.0010, pol(14.0, a, 23.9), (1, 1, 0.6), 10, 6)
    for a in (0.0, 2.2, -2.2):
        chanfrein(boite(f'pont{a}_corps', pol(7.0, a, 22.6), (0.0150, 0.0026, 0.0012), (0, 0, a)), 0.25)
    cylindre('cpont_corps', 0.0034, 0.0014, 0, 0, 0.0226, 28); boule('coeur_rubis', 0.0016, (0, 0, 0.0234), (1, 1, 0.5), 12, 6)
    # ancre bleuie, pivotant sur le pilier de devant, deux levées de rubis dans la denture
    for s in (-1, 1):
        P = [(14.0, 0, zr + 1.2), (13.6, s * 3.4, zr + 1.2), (11.9, s * 6.0, zr + 1.2), (9.9, s * 6.6, zr + 1.2)]
        uni(lamelle(f'ancre{s}_peint', P, 1.7, 0.9, 1.1), '#2b55d8')
        boite(f'levee{s}_rubis', (0.0096, s * 0.0065, (zr + 0.5) / 1000), (0.0013, 0.0010, 0.0022), (0, 0, s * 0.5))
    cylindre('axeancre_or', 0.0021, 0.0013, 0.0140, 0, (zr + 1.2) / 1000, 18)
    exporter('ame-echappement', ('filet',))


TOUTES = ['base_tambour', 'base_contrecoup', 'base_mercure', 'base_bouee', 'base_turbine', 'couronne_cloche', 'couronne_percuteurs', 'couronne_emaillee', 'couronne_cerclee', 'couronne_rateau', 'pointe_givre', 'pointe_champignon', 'pointe_brosse', 'pointe_tungstene', 'ame_diapason', 'ame_barillet', 'ame_filet', 'ame_soufflet', 'ame_echappement']
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
