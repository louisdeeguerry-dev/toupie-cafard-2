# Les 8 pièces du Coup de pouce (26/12), modélisées à la main (Blender 5.3, aucun service extérieur).
# Bonus : le doigt accroche (couronne moletée, base roue libre, âme dé à coudre, ressort poussoir).
# Malus : le doigt glisse ou la toupie résiste (pointe à crampons, base savonnette, couronne miroir, engrenage graissé).
# Mêmes conventions que toupies.py et pieces5.py : mètres (ici écrits en mm par mm()), axe Z, rôle = suffixe du nom. Gabarits :
#   pointe h = 18 ; bases h = 14, rayon ≤ 25,5, rien au-dessus à moins de 16,5 de l'axe ; couronnes centrées sur 0, alésage ≥ 26,3 ;
#   âme : socle puis symbole, rayon ≤ 12 ; ressort : axe du manche = z, place libre de 43 à 75 ; engrenage : axe de la roue, sa face basse à −1,75.
# Lancer : blender.exe -b -P outils/blender/pieces6.py -- couronne_moletee …   (sans argument : toutes)
import math
import os
import sys
import bpy
import bmesh
from mathutils import Matrix

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, cylindre, tore, exporter, socle, courbe  # noqa: E402
from pieces5 import boule, joindre, appliquer_modifs  # noqa: E402

TAU = 2 * math.pi
A0 = -0.3  # angle (Blender) du premier rivet de niveau posé par le jeu : les reliefs lui laissent la place


def mm(profil):
    return [(r / 1000, z / 1000) for r, z in profil]


def anneau(nom, profil, pas=96):  # profil fermé, en mm
    return revolution(nom, mm(profil + profil[:1]), pas=pas)


def maille(nom, sommets, faces, angle=None):
    bm = bmesh.new()
    v = [bm.verts.new(tuple(c / 1000 for c in s)) for s in sommets]
    for f in faces:
        bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(ob)
    if angle:
        lisser(ob, angle)
    return ob


def nappe(nom, n, m, point, angle=60, bouts=False):
    """Surface fermée sur le tour : point(i, j) en mm, i = tour (n), j = profil (m)."""
    s = [point(i, j) for j in range(m) for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    if bouts:
        f += [tuple(range(n)), tuple((m - 1) * n + i for i in range(n))]
    return maille(nom, s, f, angle)


def moletage(nom, r, z0, z1, n, rangs, relief):
    """Pointes de diamant : chaque losange est une petite pyramide (le doigt accroche)."""
    N, s, f = 2 * n, [], []
    for j in range(rangs + 1):
        for i in range(N):
            a, h = i / N * TAU, relief if (i + j) % 2 and 0 < j < rangs else 0
            s.append(((r + h) * math.cos(a), (r + h) * math.sin(a), z0 + (z1 - z0) * j / rangs))
    for j in range(rangs):
        for i in range(N):
            a, b, c, d = j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i
            f += [(a, b, d), (b, c, d)] if (i + j) % 2 else [(a, b, c), (a, c, d)]
    return maille(nom, s, f)


def tourner(ob, x, y, z, a):
    ob.location = (x / 1000, y / 1000, z / 1000); ob.rotation_euler = (0, 0, a)
    return ob


# ================================================================ BONUS
def couronne_moletee():  # large bande à pointes de diamant entre deux joncs d'acier : la prise d'une molette d'outil
    vider()
    anneau('jante_corps', [(30.5, -3), (33, -5.6), (38.6, -5.6), (38.6, 5.6), (33, 5.6), (30.5, 3)])
    moletage('molette_corps', 38.5, -5.2, 5.2, 46, 6, 1.5)
    for s in (-1, 1):
        anneau(f'jonc{s + 1}_acier', [(37.2, s * 5), (40.2, s * 5), (40.6, s * 5.6), (40.2, s * 6.3), (37.2, s * 6.3)])
    for i in range(24):  # stries de prise sur le dessus, comme le bord d'un bouton de réglage
        a = A0 + (i + 0.5) / 24 * TAU
        c = cylindre(f'strie{i}_sombre', 0.0006, 0.0034, n=8)
        c.location = (0.0348 * math.cos(a), 0.0348 * math.sin(a), 0.0056); c.rotation_euler = (0, math.pi / 2, a)
    exporter('couronne-moletee')


def base_roue_libre():  # roue libre de vélo : une bague crantée posée sur des billes ; poussée du doigt, ses cliquets entraînent la toupie
    vider()
    revolution('moyeu_corps', mm([(0, 0), (17.5, 0), (19.5, 1), (24.5, 4.6), (25.2, 5.4), (25.2, 7.2), (24.6, 7.8), (19.4, 7.8), (19.4, 10.4), (17.3, 11.4), (17.3, 13.5), (16.8, 14), (0, 14)]), pas=80)
    for i in range(22):  # billes visibles entre le moyeu et la bague
        a = i / 22 * TAU
        boule(f'bille{i}_acier', 0.00125, (0.0187 * math.cos(a), 0.0187 * math.sin(a), 0.0122), seg=10, anneaux=6)
    # bague : 12 creux pour le doigt, 12 bosses ; anneau fermé, dessus arrondi
    P = [(20.1, 8.4), (24.9, 8.4), (25.4, 9), (25.4, 14.6), (24.6, 16), (22.8, 16.6), (21, 16), (20.1, 14.6)]

    def pt(i, j):
        r, z = P[j % len(P)]
        a = i / 192 * TAU
        creux = min(1, max(0, 0.62 - 0.95 * math.cos(12 * (a - A0))))  # 0 sur une bosse (place des rivets de niveau), 1 au creux
        if z > 12:
            z -= 3.2 * creux * (1 if z > 15 else 0.75)
        if r > 25:
            r -= 1.5 * creux
        return (r * math.cos(a), r * math.sin(a), z)
    nappe('bague_corps', 192, len(P) + 1, pt, 50)
    tore('baguefilet_or', 0.02025, 0.00045, z=0.0112, n=80, m=6)
    exporter('base-roue-libre')


def ame_de():  # dé à coudre : ses creux tiennent le bout du doigt
    vider(); socle('vide')
    n, m, z0, H = 130, 44, 4.0, 11.4

    def pt(i, j):
        a = i / n * TAU
        t = j / (m - 1)
        if t < 0.72:
            u = t / 0.72; r, z = 8.2 - 1.5 * u, z0 + (H - 3.2) * u
        else:
            u = (t - 0.72) / 0.28 * math.pi / 2; r, z = 6.7 * math.cos(u * 0.97), z0 + H - 3.2 + 3.2 * math.sin(u)
        creux = 0
        for k in range(5):  # 5 rangs de creux en quinconce sur le flanc et l'épaule
            zc, nb = z0 + 2.9 + k * 1.75, 13
            da = ((a * nb / TAU + 0.5 * (k % 2)) % 1 - 0.5) * TAU / nb * r
            creux = max(creux, 1 - (da * da + (z - zc) ** 2) / 0.62)
        q = 0.75 * max(0, creux) ** 0.6
        return ((r - q) * math.cos(a), (r - q) * math.sin(a), z)
    nappe('de_corps', n, m, pt, 80, bouts=True)
    anneau('ourlet_or', [(7.6, 3.6), (8.9, 3.6), (9.2, 4.2), (8.9, 4.8), (7.6, 4.8)], pas=64)
    tore('filet_or', 0.0080, 0.00022, z=0.0058, n=64, m=6)
    exporter('ame-de')


def ressort_poussoir():  # gros bouton creusé pour le pouce, au bout du manche ; le ressort est derrière
    vider()
    pts, tours, z0, z1 = [], 6.5, 45.0, 67.0
    for k in range(int(tours * 28) + 1):
        s = k / 28; a = s * TAU
        z = z0 + (s * 2.6 if s < 1 else z1 - z0 - (tours - s) * 2.6 if s > tours - 1 else 2.6 + (s - 1) / (tours - 2) * (z1 - z0 - 5.2))
        pts.append((0.0112 * math.cos(a), 0.0112 * math.sin(a), z / 1000))
    courbe('spires_acier', pts, 0.00125)
    anneau('coupelle_or', [(8.2, 68.4), (13.2, 68.4), (13.8, 69), (13.2, 69.8), (8.2, 69.8)], pas=64)
    anneau('manchon_acier', [(8.3, 69.8), (10.2, 69.8), (10.2, 77), (8.3, 77)], pas=48)
    revolution('bouton_corps', mm([(0, 76), (13.4, 76), (14.6, 77), (14.6, 82), (13.6, 83.4), (12.2, 83.4), (9, 82.2), (4.5, 81.2), (0, 80.9)]), pas=72)
    moletage('prise_corps', 14.5, 77.2, 81.8, 28, 4, 0.8)
    for i, r in enumerate((3.2, 5.8, 8.4, 11)):  # stries de caoutchouc dans le creux, sous le pouce
        tore(f'strie{i}_sombre', r / 1000, 0.00055, z=(80.95 + 0.0125 * r * r + 0.15) / 1000, n=48, m=6)
    for ob in list(bpy.context.scene.objects):  # couché comme le manche : axe Z d'ici → axe z du jeu
        ob.matrix_world = Matrix.Rotation(math.pi / 2, 4, 'X') @ ob.matrix_world
    exporter('ressort-poussoir')


# ================================================================ MALUS
def pointe_crampons():  # semelle de chaussure à crampons : elle mord le plateau, il faut forcer pour la déplacer
    vider()
    revolution('fut_corps', mm([(0, 5.2), (10.2, 5.2), (11, 6), (11, 8), (10.2, 8.8), (6.4, 9.8), (5.4, 11.5), (5.8, 13.6), (9.6, 15.4), (11, 16), (11, 17.4), (10.4, 18), (0, 18)]), pas=48)
    revolution('pic_acier', mm([(0, 0), (0.7, 0.5), (2.6, 4.6), (3.4, 5.4), (0, 5.4)]), pas=24)
    tore('jonc_or', 0.0056, 0.0007, z=0.0122, n=40, m=8)
    for i in range(6):
        a = i / 6 * TAU
        c = revolution(f'crampon{i}_acier', mm([(0, 1.3), (1.0, 1.3), (1.35, 1.7), (2.1, 5.3), (0, 5.3)]), pas=12)
        c.location = (0.0082 * math.cos(a), 0.0082 * math.sin(a), 0)
        e = cylindre(f'embase{i}_sombre', 0.0026, 0.0009, x=0.0082 * math.cos(a), y=0.0082 * math.sin(a), z=0.0050, n=6)
        e.rotation_euler = (0, 0, a)
    exporter('pointe-crampons')


def base_savonnette():  # savon rond, bombé, tout en rondeur, avec sa mousse : le doigt dérape
    vider()
    revolution('savon_corps', mm([(0, 0), (15, 0), (19.5, 0.7), (23, 2.6), (24.9, 5), (25.4, 7.2), (25, 9.6), (23.8, 11.8), (22, 13.2), (20, 13.9), (18.6, 14), (17.9, 13.5), (17.2, 13.5), (16.5, 14), (0, 14)]), pas=96)
    import random
    h = random.Random(6)
    for k, da in enumerate((45, 150, 208, 316)):  # paquets de mousse, hors des places des rivets de niveau
        a0 = A0 - math.radians(da)
        for i in range(9):
            a, r = a0 + h.uniform(-0.27, 0.27), h.uniform(18.6, 23.4)
            t = h.uniform(1.0, 2.7) * (0.65 if i > 4 else 1)
            z = 14 if r < 20 else 13.9 - (r - 20) ** 1.45 * 0.4
            boule(f'bulle{k}{i}_perle', t / 1000, (r / 1000 * math.cos(a), r / 1000 * math.sin(a), (z + t * 0.35) / 1000), seg=12, anneaux=8)
    exporter('base-savonnette')


def couronne_miroir():  # lentille basse, polie, en pente vers le bord : rien à attraper
    vider()
    P = [(30, -1.6), (31.5, -2.8), (35, -3.8), (39, -3.4), (42, -2.3), (43.6, -1.2), (44, -0.4), (43.7, 0.4), (42, 1.8), (39, 3.3), (35.5, 4.3), (32.6, 4.2), (30.8, 3.2), (30, 1.6)]
    anneau('lentille_corps', P, pas=128)
    tore('filet_or', 0.0393, 0.00032, z=0.00315, n=128, m=6)  # incrusté, à fleur
    exporter('couronne-miroir')


def engrenage_graisse():  # graisseur sur l'axe : la roue tourne, la graisse file par les 5 tubes jusqu'aux dents
    vider()
    # repère du moyeu : z = 0 au milieu de la roue ; tout est sous la roue (le boîtier est au-dessus)
    revolution('pot_or', mm([(0, -20), (4.4, -20), (5.2, -19.2), (5.2, -16.6), (6.6, -16), (6.6, -11.4), (5.4, -10.4), (0, -10.4)]), pas=40)
    moletage('bouton_or', 5.1, -19.2, -16.8, 16, 2, 0.5)
    import random
    h = random.Random(3)
    for i in range(5):
        a = i / 5 * TAU
        c, s = math.cos(a), math.sin(a)
        courbe(f'tube{i}_acier', [(r / 1000 * c, r / 1000 * s, z / 1000) for r, z in ((6, -13), (10, -12.6), (14, -10), (18, -6.6), (23, -5), (27.6, -4.6))], 0.0011)
        boule(f'bec{i}_or', 0.0018, (0.0276 * c, 0.0276 * s, -0.0046), seg=9, anneaux=6)
        for k in range(7):  # paquets de graisse au bout du tube, sur la face basse, avec leurs coulures
            b, r, t = a + h.uniform(-0.3, 0.3), h.uniform(27.5, 33.5), h.uniform(1.3, 2.7)
            boule(f'graisse{i}{k}_corps', t / 1000, (r / 1000 * math.cos(b), r / 1000 * math.sin(b), -0.0019), ech=(1.25, 1.25, 0.6), seg=9, anneaux=6)
            if k < 3:
                revolution(f'goutte{i}{k}_corps', mm([(0, -7.6 + k), (0.7, -7.2 + k), (0.95, -6.4 + k), (0.6, -5 + k), (0.55, -3.4), (1.2, -2)]), pas=8).location = (r / 1000 * math.cos(b), r / 1000 * math.sin(b), 0)
    exporter('engrenage-graisse')


TOUTES = ['couronne_moletee', 'base_roue_libre', 'ame_de', 'ressort_poussoir', 'pointe_crampons', 'base_savonnette', 'couronne_miroir', 'engrenage_graisse']
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
