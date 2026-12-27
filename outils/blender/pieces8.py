# Pièces embellies (27/12, Louis : « revoir les pièces que tu trouves pas assez belles »), modélisées à la main (Blender 5.3, aucun service extérieur).
# Mêmes ids, mêmes hauteurs et mêmes rayons au plus que les anciennes (gardées dans assets/modeles/archive-2026-12-27/ et dans le code).
# Nouveau rôle « peint » : couleurs par sommet (une seule matière pour toutes les teintes d'une pièce, un seul dessin).
# Lancer : blender.exe -b -P outils/blender/pieces8.py -- ame_flamme …   (sans argument : toutes)
import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, cylindre, tore, socle, socle_corps, courbe, secteur, SORTIE  # noqa: E402
from pieces5 import boule, boite, pepite, appliquer_modifs, joindre  # noqa: E402
from pieces6 import mm, anneau, maille, nappe, TAU  # noqa: E402


def exporter(nom, a_part=(), garder_uv=()):
    """Les objets d'un même rôle sont réunis (fichier plus léger) ; a_part : préfixes gardés séparés (partie mobile, autre matière)."""
    lots = {}
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        pre = next((q for q in a_part if o.name.startswith(q)), 'lot'); role = o.name.rsplit('_', 1)[1].split('.')[0]
        lots.setdefault((pre, role), []).append(o)
    for (pre, role), l in lots.items():
        for o in l:
            if o.data.users > 1:
                o.data = o.data.copy()
            appliquer_modifs(o)
            if (pre, role) not in garder_uv:  # sans coordonnées, le jeu projette ses motifs tout seul
                while o.data.uv_layers:
                    o.data.uv_layers.remove(o.data.uv_layers[0])
        joindre(l, f'{pre}_{role}') if len(l) > 1 else setattr(l[0], 'name', f'{pre}_{role}')
    chemin = os.path.abspath(os.path.join(SORTIE, nom + '.glb'))
    bpy.ops.export_scene.gltf(filepath=chemin, export_format='GLB', export_apply=True, export_yup=True, export_materials='NONE', export_normals=True, export_vertex_color='ACTIVE', export_animations=False)
    print('écrit', chemin, os.path.getsize(chemin), 'octets')


def teinte(h):  # '#rrggbb' → linéaire
    return Vector([(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))])


def degrade(t, *arrets):  # arrets : (position, couleur)
    t = min(1, max(0, t))
    for (a, ca), (b, cb) in zip(arrets, arrets[1:]):
        if t <= b:
            return teinte(ca).lerp(teinte(cb), 0 if b == a else max(0, (t - a) / (b - a)))
    return teinte(arrets[-1][1])


def peindre(ob, f):
    """f(position en mm, normale, indice) → couleur linéaire. Les modificateurs sont appliqués d'abord."""
    appliquer_modifs(ob)
    me, M = ob.data, ob.matrix_world
    bpy.context.view_layer.update(); M = ob.matrix_world.copy(); N = M.to_3x3().inverted().transposed()
    at = me.color_attributes.new(name='Teinte', type='FLOAT_COLOR', domain='POINT')
    for i, v in enumerate(me.vertices):
        c = f((M @ v.co) * 1000, (N @ v.normal).normalized(), i)
        at.data[i].color = (*c, 1)
    me.color_attributes.active_color = at
    return ob


def balayage(nom, pts, n, section, angle=70, haut=Vector((0, 0, 1))):
    """Surface le long d'une suite de points (mm). section(i, t, a) → (latéral, vertical). Repère : latéral horizontal, vertical vers le haut."""
    P, s, m = [Vector(p) for p in pts], [], len(pts)
    for i, p in enumerate(P):
        d = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        lat = d.cross(haut)
        lat = lat.normalized() if lat.length > 1e-3 else Vector((1, 0, 0))
        ver = lat.cross(d).normalized()
        for k in range(n):
            x, y = section(i, i / (m - 1), k / n * TAU)
            s.append(tuple(p + lat * x + ver * y))
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    f += [tuple(range(n)), tuple((m - 1) * n + i for i in range(n))]
    return maille(nom, s, f, angle)


def lisse(P, n):  # Catmull-Rom
    P = [Vector(p) for p in P]; Q = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; r = []
    for i in range(n):
        t = i / (n - 1) * (len(P) - 1); k = min(int(t), len(P) - 2); u = t - k
        a, b, c, d = Q[k:k + 4]
        r.append(0.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return r


def lisse2(P, n):
    return [(p.x, p.y) for p in lisse([(a, b, 0) for a, b in P], n)]


def contour_coeur(s, n=40):  # cœur dans le plan (x, y), en mm
    return [(s * 16 * math.sin(t) ** 3, s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in (i / n * TAU for i in range(n))]


# ================================================================ ÂMES
def ame_flamme():  # un vrai feu : langues qui montent en se tordant, sur des braises, dans une corbeille de fonte
    vider(); socle()

    def langue(nom, a, r0, h, R, dehors, tors, ph, v0, v1, z0=5.0):
        """Une langue de feu : ventrue en bas, effilée et recourbée en haut. UV : v = place dans le dégradé (jaune → rouge)."""
        n, m, s, uv = 12, 22, [], []
        for j in range(m):
            t = j / (m - 1)
            r = R * 1.62 * (t + 0.10) ** 0.55 * (1 - t) ** 0.85 + 0.03
            rad = r0 + dehors * math.sin(t * math.pi * 0.85) - r0 * 0.55 * t
            cote = 0.17 * h * t * math.sin(t * 4.4 + ph)
            cx, cy = rad * math.cos(a) - cote * math.sin(a), rad * math.sin(a) + cote * math.cos(a)
            tw = a + math.pi / 2 + tors * t
            for i in range(n):
                b = i / n * TAU
                x, y = r * math.cos(b), r * 0.58 * math.sin(b)
                s.append((cx + x * math.cos(tw) - y * math.sin(tw), cy + x * math.sin(tw) + y * math.cos(tw), z0 + h * t))
                uv.append((i / n, v0 + (v1 - v0) * t))
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
        f += [tuple(range(n)), tuple((m - 1) * n + i for i in range(n))]
        ob = maille(nom, s, f, 80)
        lay = ob.data.uv_layers.new(name='UV')
        for lp in ob.data.loops:
            lay.data[lp.index].uv = uv[lp.vertex_index]
        return ob
    langue('coeur_corps', 0.4, 0.3, 13.2, 3.5, 0.5, 1.5, 0.3, 0.02, 0.78)
    for k, (a, h) in enumerate(((0.2, 9.6), (1.35, 11.6), (2.35, 8.4), (3.45, 11.0), (4.5, 8.8), (5.45, 10.4))):
        langue(f'langue{k}_corps', a, 3.5, h, 2.25, 1.0, 1.1 if k % 2 else -0.8, 0.5 + k * 1.3, 0.22, 1.0)
    for k in range(5):  # petites flammèches au ras des braises
        langue(f'fl{k}_corps', 0.8 + k * TAU / 5, 5.7, 3.6 + (k % 2), 1.05, 0.5, 0.6, k * 1.7, 0.1, 0.85, 5.4)
    rnd = random.Random(4)
    for k in range(17):  # braises : noires dessus, rouges dessous et dans les creux
        a, r = k * 2.4, 6.6 * math.sqrt((k + 0.6) / 17)
        b = pepite(f'charbon{k}_peint', 0.0015 + rnd.random() * 0.0006, (r / 1000 * math.cos(a), r / 1000 * math.sin(a), 0.0050 + 0.0006 * (1 - r / 7)), k)
        b.modifiers.clear(); d = b.modifiers.new('d', 'DECIMATE'); d.ratio = 0.22; lisser(b, 25)
        peindre(b, lambda p, n, i: degrade(n.z * 0.5 + 0.5 + rnd.uniform(-0.2, 0.2), (0, '#ff7a10'), (0.45, '#c8300a'), (0.72, '#3a1712'), (1, '#1d1a1c')))
    anneau('lit_oeil', [(0.0, 4.0), (6.9, 4.0), (6.9, 4.5), (0.0, 4.5)], pas=32)
    anneau('corbeille_sombre', [(6.9, 3.6), (8.0, 3.6), (8.7, 5.6), (8.4, 6.0), (7.9, 5.8), (7.2, 4.4)], pas=48)
    for k in range(8):  # griffes de fonte qui retiennent les braises
        a = (k + 0.5) * TAU / 8; c, s = math.cos(a), math.sin(a)
        courbe(f'griffe{k}_acier', [(r / 1000 * c, r / 1000 * s, z / 1000) for r, z in lisse2(((8.6, 4.0), (9.1, 5.4), (8.8, 7.0), (8.9, 7.9), (9.6, 8.3)), 14)], 0.0004)
        boule(f'bout{k}_acier', 0.00062, (0.0096 * c, 0.0096 * s, 0.0083), seg=8, anneaux=6)
    exporter('ame-flamme', ('filet',), (('lot', 'corps'),))


def ame_sangsue():  # une vraie sangsue : corps mou annelé, dos rayé, ventouse arrière collée au socle, bouche dentée relevée
    vider(); socle()
    axe = lisse([(-8.8, 0.2, 4.9), (-7.9, 3.8, 5.6), (-4.8, 6.0, 6.0), (-1.6, 4.2, 6.0), (-0.6, 0.2, 5.9), (0.6, -3.9, 6.0), (4.0, -6.2, 6.1), (7.0, -3.8, 6.2), (7.0, -0.2, 6.7), (4.9, 2.2, 7.5)], 120)

    def section(i, t, a):
        g = 0.36 + 0.64 * math.sin(math.pi * min(1, (t * 0.92 + 0.08))) ** 0.9  # ventrue au milieu, effilée vers la bouche
        if t > 0.93:
            g *= 1 + (t - 0.93) * 3.2
        pli = 1 + 0.032 * math.cos(i / 119 * TAU * 30)  # 30 anneaux
        return 2.45 * g * pli * math.cos(a), 2.15 * g * pli * math.sin(a) * (1 if math.sin(a) > 0 else 0.8)
    n = 26
    corps = balayage('corps_peint', axe, n, section)

    def robe(p, no, i):
        if i >= 120 * n:
            return teinte('#1c6b3a')
        t, k = (i // n) / 119, (i % n)
        h = min(abs(k - 6.5), n - abs(k - 6.5))  # 0,5 = milieu du dos, 12,5 = milieu du ventre
        anneau_ = math.cos(t * TAU * 30)
        if h >= 10:
            c = teinte('#e8a04a')
        elif h >= 8:
            c = teinte('#f0c860')
        elif h in (2.5, 3.5):
            c = teinte('#073a22')
        elif h < 1 and int(t * 30 + 0.5) % 3 == 0 and 0.06 < t < 0.9:
            c = teinte('#e6f58a')
        else:
            c = teinte('#35d67c') if h > 4 else teinte('#178a48')
        return c * (0.72 + 0.28 * (anneau_ * 0.5 + 0.5))
    peindre(corps, robe)
    q = revolution('queue_peint', mm([(0, 4.1), (2.5, 4.1), (2.8, 4.35), (2.5, 4.7), (1.4, 5.3), (0, 5.6)]), pas=28)  # ventouse arrière
    q.location = (-0.0089, -0.0007, 0); peindre(q, lambda p, no, i: degrade((p.z - 4.1) / 1.5, (0, '#f0c860'), (0.3, '#8fdc9a'), (1, '#1f9a52')))
    for o in [o for o in bpy.data.objects if o.name.startswith('ventouse')]:  # les ventouses du socle : caoutchouc, plus de néon
        o.name = o.name.replace('_corps', '_peint'); peindre(o, lambda p, no, i: teinte('#3fae74'))
    # la bouche : un entonnoir tourné vers le haut et l'avant
    d = (axe[-1] - axe[-4]).normalized(); d = (d + Vector((-0.1, 0.25, 0.1))).normalized()
    M = Matrix.Translation((axe[-1] + d * 0.2) / 1000) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    b = revolution('bouche_peint', mm([(0, 0.15), (0.75, 0.2), (1.35, 0.8), (1.75, 1.25), (2.05, 1.2), (2.1, 0.85), (1.75, 0.1), (1.35, -0.7), (0, -0.7)]), pas=28); b.matrix_world = M
    Mi = M.inverted()
    peindre(b, lambda p, no, i: (lambda r, z: teinte('#7a0f1e') if r < 1.0 and z > 0 else teinte('#d8475a') if r < 1.6 and z > 0.5 else teinte('#f0c860') if z > 0.5 else teinte('#2ecc71'))(math.hypot(*(Mi @ (p / 1000)).xy) * 1000, (Mi @ (p / 1000)).z * 1000))
    for k in range(9):  # petites dents en couronne
        a = k * TAU / 9
        t_ = bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00022, radius2=0, depth=0.0009); o = bpy.context.object; o.name = f'dent{k}_blanc'
        o.matrix_world = M @ Matrix.Translation((0.00118 * math.cos(a), 0.00118 * math.sin(a), 0.00085)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-1.0, 4, 'Y')
    h_ = axe[-9]; dv = (axe[-8] - axe[-10]).normalized(); lat = dv.cross(Vector((0, 0, 1))).normalized()
    for s in (-1, 1):  # deux yeux ronds : on voit que c'est une bête
        c = (h_ + lat * s * 1.05 + Vector((0, 0, 1.15))) / 1000
        boule(f'oeil{s}_blanc', 0.00062, c, seg=12, anneaux=8)
        boule(f'pupille{s}_sombre', 0.00036, c + (dv * 0.35 + lat * s * 0.18 + Vector((0, 0, 0.22))) / 1000, seg=8, anneaux=6)
    exporter('ame-sangsue')


def autour_mm(n, r, dec=0.0):  # (indice, angle, x, y) en mètres
    return [(i, dec + i * TAU / n, r / 1000 * math.cos(dec + i * TAU / n), r / 1000 * math.sin(dec + i * TAU / n)) for i in range(n)]


def piece_or(nom, x, y, z, r=2.0, e=0.6, rot=(0, 0, 0)):  # pièce d'or à bord relevé (mm)
    o = revolution(nom + '_or', mm([(0, 0.12), (r * 0.72, 0.12), (r * 0.8, e / 2), (r * 0.94, e / 2), (r, e / 2 - 0.12), (r, -e / 2 + 0.12), (r * 0.94, -e / 2), (0, -e / 2)]), pas=18)
    o.location = (x / 1000, y / 1000, z / 1000); o.rotation_euler = rot
    return o


def ame_avare():  # une bourse de cuir trop pleine, fermée par une chaîne et un cadenas : rien n'en sort (Prime, Tirelire) ; tout ce poids mou encaisse mal (Inertie −)
    vider(); socle_corps()
    n, prof = 60, [(3.4, 3.5), (5.6, 3.7), (6.9, 4.9), (7.3, 6.7), (6.7, 8.7), (5.2, 10.5), (3.5, 11.7), (2.35, 12.4), (2.2, 12.9), (2.9, 13.7), (4.0, 14.8), (4.5, 15.5), (4.1, 15.5), (2.6, 14.0), (1.6, 13.2), (0.4, 13.0)]
    pr = lisse2(prof[:12], 34) + prof[12:]

    def pt(i, j):
        a, (r, z) = i / n * TAU, pr[j]
        t = min(1, max(0, (z - 5.0) / 7.0))
        p = 0.13 * t ** 1.5 * math.cos(a * 12) + 0.03 * math.cos(a * 5 + z * 0.5)  # les plis naissent au milieu du sac et se serrent au col
        return (r * (1 + p) * math.cos(a), r * (1 + p) * 0.96 * math.sin(a), z + (0.45 * math.cos(a * 6 + 1) if j in range(31, 36) else 0))
    sac = nappe('sac_peint', n, len(pr), pt, 80, bouts=True)

    def cuir(p, no, i):
        a, r = math.atan2(p.y, p.x), math.hypot(p.x, p.y)
        c = teinte('#6a3614').lerp(teinte('#96551f'), min(1, max(0, (p.z - 3.5) / 6)))
        t = min(1, max(0, (p.z - 5.0) / 7.0))
        c = c * (1 - 0.55 * t * (0.5 - 0.5 * math.cos(a * 12)))
        return teinte('#3a1c0c') if p.z > 12.9 and r < 3.6 and no.z > 0.1 else c
    peindre(sac, cuir)
    courbe('lien_or', [(2.55e-3 * math.cos(t * TAU / 40), 2.5e-3 * math.sin(t * TAU / 40), 0.01255 + 0.0001 * math.sin(t * TAU / 8)) for t in range(40)], 0.00042, ferme=True)
    # le cadenas pend devant
    boite('cadenas_acier', (0.0056, 0, 0.0108), (0.0013, 0.0030, 0.0026), (0, -0.62, 0), 0.0004)
    courbe('anse_acier', [(0.0048 - 0.0022 * math.sin(t) * 0.7, 0.00095 * math.cos(t), 0.0118 + 0.0021 * math.sin(t)) for t in [i * math.pi / 10 for i in range(11)]], 0.0003)
    boule('serrure_sombre', 0.00045, (0.0063, 0, 0.0111), (0.5, 1, 1), 10, 6)
    # écusson cousu : une pièce frappée sur le cuir
    piece_or('ecusson', -7.2, 0, 6.9, 2.1, 0.7, (0, math.pi / 2 - 0.05, 0))
    rnd = random.Random(8)
    for i, a, x, y in autour_mm(11, 9.3, 0.25):  # le trop-plein : des pièces tombées tout autour, à plat ou appuyées au sac
        if i % 3 == 0:
            piece_or(f'debout{i}', 8.1 * math.cos(a), 8.1 * math.sin(a), 5.7, 1.9, 0.6, (0, math.pi / 2 - 0.5, a))
        else:
            piece_or(f'plate{i}', x * 1000, y * 1000, 4.5, 1.85, 0.6, (rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1), 0))
            if i % 3 == 1:
                piece_or(f'sur{i}', x * 960, y * 960, 5.15, 1.8, 0.6, (0.16, 0.1, 0))
    for k, (x, y, rx, ry) in enumerate(((1.1, 0.6, 0.7, 0.3), (-1.2, 0.5, -0.4, 0.8), (0.1, -1.3, 0.9, -0.5))):  # celles qui dépassent du col
        piece_or(f'col{k}', x, y, 14.9, 1.75, 0.55, (rx + 0.6, ry + 0.4, k))
    exporter('ame-avare', ('filet',))


def ame_miel():  # pot de miel en grès, le miel déborde et coule (il attire les gobelins : Nid) ; la cuillère à miel est restée dedans ; miel collant : Élan −
    vider(); socle_corps()
    pot = revolution('pot_peint', mm([(0, 3.4), (4.3, 3.4), (4.9, 3.8), (6.3, 6.0), (6.6, 7.7), (6.2, 9.6), (5.0, 11.2), (4.8, 11.7), (5.4, 12.1), (5.6, 12.6), (5.3, 13.0), (4.7, 13.0), (4.4, 12.2), (0, 12.2)]), pas=48)

    def gres(p, no, i):
        c = teinte('#b9774a').lerp(teinte('#e2b184'), min(1, max(0, (p.z - 3.4) / 8)))
        if 5.6 < p.z < 6.3 or p.z > 11.4:
            c = teinte('#f4e2c0')
        return c
    peindre(pot, gres)
    # miel : une nappe bombée à la surface et des coulées de longueurs différentes, renflées au bout
    N, M_, som = 120, 20, []
    coulees = ((0.3, 4.6, 0.30), (1.25, 2.4, 0.22), (2.0, 3.7, 0.26), (3.05, 5.4, 0.30), (3.9, 2.0, 0.2), (4.55, 4.2, 0.27), (5.5, 2.9, 0.23))

    def long(a):  # des langues larges au bout rond, pas des pointes
        v = 0.7
        for c, h, l in coulees:
            d = abs((a - c + math.pi) % TAU - math.pi) / l
            v = max(v, 0.7 + h * math.sqrt(1 - d * d) if d < 0.98 else 0.7)
        return v
    prof = [(4.7, 11.7), (5.5, 12.2), (5.75, 12.75)]
    for j in range(M_):
        for i in range(N):
            a = i / N * TAU
            if j < 7:  # dessus
                r = 5.75 * (j + 0.3) / 7; z = 13.75 - 0.7 * (r / 5.75) ** 2.5
            else:
                t = (j - 7) / (M_ - 8); L = long(a); z = 12.9 - L * t
                r = 5.72 if z > 12.0 else (5.15 + 0.5 * abs(z - 11.6) if z > 11.1 else 5.35 + 1.62 * math.sin((11.1 - z) / 3.6 * math.pi / 2))
                r += 0.42 * min(1, (1 - t) * 6) + (0.38 * math.exp(-((t - 0.80) / 0.14) ** 2) if L > 1.6 else 0) - (0.35 if j == M_ - 1 else 0)
            som.append((r * math.cos(a), r * math.sin(a), z))
    f = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(M_ - 1) for i in range(N)] + [tuple(range(N))]
    maille('miel_corps', som, f, 80)
    # cuillère à miel : tête rainurée plongée dans le pot, manche de bois
    d = Vector((0.42, 0.18, 1)).normalized(); R = Matrix.Translation((-0.0006, -0.0003, 0.0137)) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    pr = [(0, -0.4)]
    for k in range(3):
        z = -0.2 + k * 0.72; q = 1.9 - 0.25 * abs(k - 1); pr += [(1.0, z), (q, z + 0.12), (q, z + 0.42), (1.0, z + 0.54)]
    c = revolution('cuillere_peint', mm(pr + [(0.55, 2.1), (0.5, 3.0), (0.62, 3.2), (0.4, 3.4), (0, 3.45)]), pas=20); c.matrix_world = R
    peindre(c, lambda p, no, i: teinte('#8a5226').lerp(teinte('#d29a5c'), 0.5 + 0.5 * no.z))
    # alvéoles de cire sur le socle
    for i, a, x, y in autour_mm(12, 9.7):
        cylindre(f'cire{i}_peint', 0.0017, 0.0007, x, y, 0.0043, 6, 20).rotation_euler = (0, 0, a); peindre(bpy.data.objects[f'cire{i}_peint'], lambda p, no, i: teinte('#d98e1c'))
        o = cylindre(f'puits{i}_corps', 0.00125, 0.0002, x, y, 0.00472, 6, 20); o.rotation_euler = (0, 0, a)
    # une abeille posée sur la panse
    B = Matrix.Translation((-0.0066, -0.0018, 0.0095)) @ Matrix.Rotation(-0.35, 4, 'Y') @ Matrix.Rotation(0.5, 4, 'Z')
    ab = boule('abeille_peint', 0.0011, (0, 0, 0), (0.8, 1.5, 0.85), 16, 14); ab.matrix_world = B @ Matrix.Diagonal((0.85, 1.55, 0.9, 1))
    peindre(ab, lambda p, no, i: teinte('#1d1712') if int((B.inverted() @ (p / 1000)).y * 1700 + 10) % 2 else teinte('#f7c31f'))
    for s in (-1, 1):
        w = boule(f'aile{s}_blanc', 0.0009, (0, 0, 0), (1, 1, 1), 12, 6); w.matrix_world = B @ Matrix.Translation((s * 0.0010, 0.0001, 0.0010)) @ Matrix.Rotation(s * 0.5, 4, 'Z') @ Matrix.Rotation(-s * 0.35, 4, 'Y') @ Matrix.Diagonal((1.35, 0.6, 0.12, 1))
    exporter('ame-miel', ('filet',))


def ame_trefle():  # un trèfle à quatre feuilles qui pousse dans sa motte ; une coccinelle dessus (Chance, Critique) ; tout est fin et léger (Poids −)
    vider(); socle_corps()
    m = revolution('motte_peint', mm([(0, 5.6), (1.2, 5.58), (2.4, 5.45), (3.6, 5.2), (4.8, 4.95), (5.9, 4.6), (6.9, 4.2), (7.8, 3.6), (0, 3.5)]), pas=40)
    from mathutils import noise
    for v in m.data.vertices:
        v.co.z += 0.0009 * noise.noise(v.co * 700) * (v.co.z > 0.0038)
    m.modifiers.clear(); lisser(m, 20)
    peindre(m, lambda p, no, i: teinte('#2e1c0f').lerp(teinte('#5c3a1e'), 0.5 + noise.noise(p * 1.3)))
    rnd = random.Random(3)
    for i, a, x, y in autour_mm(22, 9.5):  # brins d'herbe sur le rebord
        for s in range(2):
            b, h, r = a + rnd.uniform(-0.12, 0.12), rnd.uniform(1.6, 3.2), rnd.uniform(8.6, 10.3) / 1000
            o = maille(f'brin{i}{s}_peint', [(-0.35, 0, 0), (0.35, 0, 0), (0.24, 0.3, h * 0.6), (-0.24, 0.3, h * 0.6), (rnd.uniform(-0.5, 0.5), 0.9, h), (0, -0.25, 0), (0, 0.08, h * 0.6)], [(0, 5, 6, 3), (5, 1, 2, 6), (3, 6, 4), (6, 2, 4), (0, 3, 2, 1), (3, 4, 2), (0, 1, 5)], 70)
            o.location = (r * math.cos(b), r * math.sin(b), 0.0040); o.rotation_euler = (0, 0, rnd.uniform(0, 6))
            peindre(o, lambda p, no, i: degrade((p.z - 4) / 3, (0, '#145c2c'), (1, '#7ede5a')))
    # tige courbe, quatre folioles en cœur, creusées le long de la nervure
    balai = balayage('tige_peint', lisse([(1.2, -0.8, 5.0), (0.6, -0.5, 7.0), (0.1, -0.1, 9.0), (0, 0, 10.7)], 14), 8, lambda i, t, a: ((0.62 - 0.2 * t) * math.cos(a), (0.62 - 0.2 * t) * math.sin(a)))
    peindre(balai, lambda p, no, i: teinte('#2c7a34'))
    n_, k_ = 44, 9
    for q in range(4):
        som, inf = [], []
        a0 = q * TAU / 4 + 0.35
        for face in (0, 1):
            for j in range(k_):
                e = j / (k_ - 1)
                for x, y in contour_coeur(0.275, n_):
                    x, y = x * e, (y + 4.7) * e if e else 0  # la pointe du cœur touche la tige (y = 0)
                    x, y = x, y
                    larg = abs(x) / 4.4
                    z = 10.6 + 0.42 * y - 0.045 * y * y + 1.0 * larg ** 1.3 - 0.35 * math.exp(-(x / 0.35) ** 2) 
                    z -= 0.5 * face * (1 - 0.6 * e)
                    som.append((x, y + 0.35, z))
        f = []
        for face in (0, 1):
            o = face * k_ * n_
            f += [(o + j * n_ + i, o + j * n_ + (i + 1) % n_, o + (j + 1) * n_ + (i + 1) % n_, o + (j + 1) * n_ + i)[::1 if not face else -1] for j in range(1, k_ - 1) for i in range(n_)]
            f += [((o + n_ + i, o + n_ + (i + 1) % n_, o))[::1 if not face else -1] for i in range(n_)]
        b = (k_ - 1) * n_; f += [(b + i, b + (i + 1) % n_, b + k_ * n_ + (i + 1) % n_, b + k_ * n_ + i) for i in range(n_)]
        fe = maille(f'feuille{q}_peint', som, f, 75); fe.rotation_euler = (0.16 * math.cos(a0 * 2 + 1), 0.10, a0)
        bm = bmesh.new(); bm.from_mesh(fe.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(fe.data); bm.free()

        def vert(p, no, i, fe=fe):
            l = (fe.matrix_world.inverted() @ (p / 1000)) * 1000
            r = math.hypot(l.x, l.y)
            c = teinte('#1e9c4c').lerp(teinte('#4fe08a'), min(1, r / 8))
            chevron = l.y - 0.55 * abs(l.x)  # la marque claire en V du trèfle
            if 2.2 < chevron < 3.3 and abs(l.x) < 3.3:
                c = teinte('#d8ffd0')
            if abs(l.x) < 0.22:
                c = teinte('#0f6a34')
            return c * (1 if no.z > 0 else 0.6)
        peindre(fe, vert)
    # la coccinelle
    C = Matrix.Translation((0.0031, 0.0029, 0.0131)) @ Matrix.Rotation(0.8, 4, 'Z') @ Matrix.Rotation(-0.12, 4, 'X')
    o = boule('elytres_rubis', 0.00125, (0, 0, 0), (1, 1, 1), 18, 10); o.matrix_world = C @ Matrix.Diagonal((1, 1.15, 0.8, 1))
    o = boule('tete_sombre', 0.0007, (0, 0, 0), (1, 1, 1), 12, 8); o.matrix_world = C @ Matrix.Translation((0, 0.0014, 0))
    boite('raie_sombre', (0, 0, 0), (0.00018, 0.0024, 0.0006)).matrix_world = C @ Matrix.Translation((0, -0.0001, 0.00075)) @ Matrix.Diagonal((0.00018, 0.0024, 0.0006, 1))
    for k, (x, y) in enumerate(((0.6, 0.5), (-0.6, 0.5), (0.65, -0.5), (-0.65, -0.5))):
        o = boule(f'point{k}_sombre', 0.00028, (0, 0, 0), (1, 1, 1), 8, 6); o.matrix_world = C @ Matrix.Translation((x / 1000, y / 1000, 0.00074))
    exporter('ame-trefle', ('filet',))


def ame_cyclone():  # une vraie trombe : entonnoir de vent en rubans torsadés, étroit au sol, large en haut, qui penche (Équilibre −) et arrache tout ce qui traîne (Tornade)
    vider(); socle()
    N, M_ = 48, 76

    def axe(z):
        t = (z - 3.6) / 9.6
        return 1.5 * t * t * math.cos(t * 2.4), 1.5 * t * t * math.sin(t * 2.4)

    def pt(i, j):
        t = j / (M_ - 1); z = 3.6 + 9.4 * t; a = i / N * TAU
        r = 1.05 + 0.8 * math.exp(-t * 14) + 5.2 * t ** 1.4
        u = 0.5 + 0.5 * math.cos(TAU * t * 5.5 - 3 * a)  # trois bourrelets de vent torsadés autour de l'axe
        r *= 1 + 0.24 * u ** 1.5 + 0.05 * math.cos(2 * a + t * 7)
        cx, cy = axe(z)
        return (cx + r * math.cos(a), cy + r * math.sin(a), z)
    v = nappe('vent_peint', N, M_, pt, 70)

    def air(p, no, i):
        t, a = (i // N) / (M_ - 1), (i % N) / N * TAU
        u = 0.5 + 0.5 * math.cos(TAU * t * 5.5 - 3 * a)
        return teinte('#3d4a54').lerp(teinte('#dfeaf0'), u ** 1.2) * (0.6 + 0.4 * t)
    if len(v.data.vertices) == N * M_:
        peindre(v, air)
    # l'intérieur de l'entonnoir : un second tourbillon plus sombre, qui ferme le haut
    s = nappe('oeil_peint', 40, 14, lambda i, j: (lambda t, a: (axe(13.0)[0] * (1 - 0.1 * t) + (6.7 - 6.2 * t) * (1 + 0.10 * math.cos(a * 3 - 1.7 + t * 5)) * math.cos(a), axe(13.0)[1] + (6.7 - 6.2 * t) * (1 + 0.10 * math.cos(a * 3 - 1.7 + t * 5)) * math.sin(a), 12.75 - 3.6 * t ** 1.4))(j / 13, i / 40 * TAU), 80)
    peindre(s, lambda p, no, i: teinte('#a9bac4').lerp(teinte('#10161b'), min(1, (i // 40) / 9)) * (0.65 + 0.35 * math.cos((i % 40) / 40 * TAU * 3 + (i // 40) * 0.8)))
    # poussière soulevée au pied
    rnd = random.Random(5)
    for k in range(16):
        a, r = k * 2.4, 1.9 + (k % 4) * 0.75
        o = boule(f'poussiere{k}_peint', (0.9 + rnd.random() * 0.6) / 1000, (r / 1000 * math.cos(a), r / 1000 * math.sin(a), 0.0040), (1, 1, 0.8), 10, 6); peindre(o, lambda p, no, i: teinte('#4d4438').lerp(teinte('#b3a48c'), 0.5 + 0.5 * no.z))
    # ce qu'elle a arraché : une vis, un écrou, une planche, deux feuilles
    o = cylindre('tige_acier', 0.00035, 0.0024, 0.0062, 0.0010, 0.0080, 8); o.rotation_euler = (1.0, 0.4, 0); T = o.matrix_basis
    o = cylindre('tetevis_acier', 0.0009, 0.0006, 0, 0, 0, 6); o.matrix_world = Matrix.Translation((0.0062, 0.0010, 0.0080)) @ Matrix.Rotation(0.4, 4, 'Y') @ Matrix.Rotation(1.0, 4, 'X') @ Matrix.Translation((0, 0, 0.0014))
    o = revolution('ecrou_or', mm([(0.6, -0.35), (1.2, -0.35), (1.2, 0.35), (0.6, 0.35), (0.6, -0.35)]), pas=6); o.location = (-0.0048, 0.0032, 0.0072); o.rotation_euler = (0.9, 0.5, 0)
    o = boite('planche_peint', (-0.0030, -0.0062, 0.0088), (0.0034, 0.0011, 0.0004), (0.5, 0.4, 0.5), 0.0001); peindre(o, lambda p, no, i: teinte('#a8703c'))
    for k, (x, y, z) in enumerate(((0.0040, -0.0056, 0.0066), (0.0010, 0.0066, 0.0096))):
        o = boule(f'feuille{k}_peint', 0.0011, (x, y, z), (1.4, 0.7, 0.16), 10, 6); o.rotation_euler = (0.7 + k, 0.5, k * 2); peindre(o, lambda p, no, i: teinte('#6fbf4a'))
    exporter('ame-cyclone', ('filet',))


def ame_coeur():  # un cœur de laque rouge, cerclé de laiton et relié au socle par ses deux artères : il pompe (Vitalité) ; tout en rondeur, rien ne coupe (Lames −)
    vider(); socle_corps()
    N, M_ = 56, 11; som = []
    for s in (1, -1):
        for j in range(M_ if s > 0 else M_ - 1):
            u = (j if s > 0 else M_ - 2 - j) / (M_ - 1) * math.pi / 2
            som.append((s, u))
    prof = [(1, k / 10 * math.pi / 2) for k in range(10, -1, -1)] + [(-1, k / 10 * math.pi / 2) for k in range(1, 11)]
    S = []
    for s, u in prof:
        e = max(0.03, math.cos(u) ** 0.7)
        for x, y in contour_coeur(0.372, N):
            S.append((s * 3.5 * math.sin(u) * (0.82 + 0.18 * min(1, max(0, (y + 6) / 8))), x * e, (y + 0.4) * e - 0.4 + 11.1))
    m = len(prof)
    f = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(m - 1) for i in range(N)] + [tuple(range(N)), tuple((m - 1) * N + i for i in range(N))]
    maille('battant_corps', S, f, 85)
    courbe('cercle_or', [(0, x / 1000, (y + 11.1) / 1000) for x, y in contour_coeur(0.386, 64)], 0.00048, ferme=True)
    for k, (a, t) in enumerate(((0.35, 1), (math.pi + 0.35, -1))):  # artères de laiton : du socle au flanc du cœur
        c, s = math.cos(a), math.sin(a)
        P = lisse([(7.4 * c, 7.4 * s, 3.8), (7.6 * c, 7.6 * s, 6.4), (6.2 * c, 6.2 * s, 8.8), (3.2 * c, 3.2 * s, 9.9)], 20)
        courbe(f'artere{k}_or', [tuple(p / 1000) for p in P], 0.00085)
        for h, r in ((0, 1.7), (9, 1.25), (17, 1.3)):
            d = (P[min(19, h + 1)] - P[max(0, h - 1)]).normalized()
            o = revolution(f'bague{k}{h}_acier', mm([(0, -0.5), (r, -0.5), (r, 0.5), (0, 0.5)]), pas=16); o.matrix_world = Matrix.Translation(P[h] / 1000) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    revolution('coupe_or', mm([(0, 3.4), (4.2, 3.4), (4.4, 3.9), (3.0, 4.4), (1.7, 5.0), (1.5, 5.4), (0, 5.4)]), pas=36)
    # le tracé du pouls court en relief sur le rebord du socle
    pts = []
    for i in range(160):
        a = i / 160 * TAU; u = (a / TAU * 5) % 1
        h = 1.5 * math.exp(-((u - 0.45) / 0.035) ** 2) - 0.9 * math.exp(-((u - 0.54) / 0.03) ** 2) + 0.35 * math.exp(-((u - 0.75) / 0.06) ** 2)
        pts.append(((9.6 + h) / 1000 * math.cos(a), (9.6 + h) / 1000 * math.sin(a), 0.0043))
    courbe('pouls_rubis', pts, 0.00028, ferme=True)
    exporter('ame-coeur', ('filet', 'battant'))


def ame_meute():  # le chef de meute hurle : tête de loup levée, collerette hérissée ; les traces de la meute font le tour du socle (Combo)
    vider(); socle_corps()

    def os_(nom, a, b, ra, rb, plat=1.0, n=14):  # volume effilé entre deux points (mm)
        P = [Vector(a).lerp(Vector(b), i / 7) for i in range(8)]
        return balayage(nom, P, n, lambda i, t, an: ((ra + (rb - ra) * t) * math.cos(an) * (0.35 if t in (0, 1) else 1), (ra + (rb - ra) * t) * plat * math.sin(an) * (0.35 if t in (0, 1) else 1)), None)
    L = [os_('cou', (-2.6, 0, 3.6), (-0.6, 0, 9.0), 3.7, 2.5), boule('crane', 0.0028, (-0.0008, 0, 0.0104), (1.2, 0.95, 0.9), 20, 12),
         os_('museau', (0.6, 0, 10.9), (4.7, 0, 14.6), 1.6, 0.85, 0.85), os_('machoire', (0.9, 0, 9.4), (4.6, 0, 11.4), 1.35, 0.62, 0.7), boule('truffe0', 0.0010, (0.0047, 0, 0.0148), (1, 1, 0.9), 12, 8)]
    for s in (-1, 1):
        L += [boule(f'joue{s}', 0.0019, (0.0000, s * 0.0019, 0.0094), (1.1, 0.8, 1.1), 14, 8), boule(f'arcade{s}', 0.0010, (0.0011, s * 0.0013, 0.0123), (1.5, 0.8, 0.7), 12, 6)]
    ob = joindre(L, 'loup_peint')
    ob.modifiers.clear()
    r = ob.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = 0.00028
    s = ob.modifiers.new('s', 'SMOOTH'); s.factor = 0.5; s.iterations = 5
    d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = 0.16
    appliquer_modifs(ob); lisser(ob, 24)

    def poil(p, no, i):
        c = teinte('#4a2065').lerp(teinte('#8a4ab4'), 0.5 + 0.5 * no.z)
        ventre = no.dot(Vector((0.75, 0, -0.66)))
        if p.x > 0.2 and p.z < 11.8 and ventre > 0.15 or p.x < 0.2 and no.x > 0.55 and p.z < 9:
            c = teinte('#e3cdf0')
        if p.x > 4.2 and p.z > 13.4:
            c = teinte('#17121c')
        return c
    peindre(ob, poil)

    def meche(nom, base, bout, r, c0, c1):  # touffe de poil : pointe à quatre pans
        a, b = Vector(base), Vector(bout); d = (b - a).normalized(); u = d.cross(Vector((0, 0, 1))); u = u.normalized() if u.length > 0.01 else Vector((0, 1, 0)); w = u.cross(d)
        m_ = a.lerp(b, 0.4)
        o = maille(nom + '_peint', [a + u * r, a + w * r * 0.55, a - u * r, a - w * r * 0.55, m_ + u * r * 0.8, m_ + w * r * 0.6, m_ - u * r * 0.8, m_ - w * r * 0.4, b],
                   [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8), (3, 2, 1, 0)])
        L_ = (b - a).length
        peindre(o, lambda p, no, i: teinte(c0).lerp(teinte(c1), (p - a).length / L_))
    rnd = random.Random(11)
    for rang, (z, R, n, l) in enumerate(((4.9, 3.9, 13, 4.0), (6.3, 3.6, 13, 3.8), (7.7, 3.1, 12, 3.5), (9.0, 2.7, 10, 3.1), (10.3, 2.3, 9, 2.6))):  # collerette
        cx = -2.4 + (z - 3.6) * 0.36
        for k in range(n):
            a = (k + 0.5 * (rang % 2)) / n * TAU; c, s_ = math.cos(a), math.sin(a)
            if rang >= 3 and c > (0.45 if rang == 3 else -0.1):
                continue
            q = l * rnd.uniform(0.85, 1.15); clair = c > 0.45
            meche(f'm{rang}{k}', (cx + R * 0.8 * c, R * 0.8 * s_, z), (cx + (R + q * 0.55) * c - 0.4, (R + q * 0.55) * s_, max(3.8, z - q * 0.62)), 1.15, *(('#b795cc', '#f3e8fa') if clair else ('#4a2065', '#a868d2')))
    for k, (x, z) in enumerate(((-1.6, 12.6), (-2.6, 11.7), (-3.2, 10.6))):  # crête sur la nuque
        meche(f'crete{k}', (x + 0.7, 0, z), (x - 2.0, 0, z + 1.0 - k * 0.5), 0.8, '#4a2065', '#b57ade')
    for s in (-1, 1):  # oreilles couchées en arrière, crocs, yeux clos par le hurlement (un trait clair)
        meche(f'oreille{s}', (-1.3, s * 1.7, 12.4), (-3.6, s * 2.9, 16.2), 1.5, '#8a48b0', '#4a2065')
        meche(f'pavillon{s}', (-1.0, s * 1.85, 12.6), (-3.0, s * 3.0, 15.4), 0.9, '#e0a8c8', '#8d4a86')
        o = boule(f'oeil{s}_oeil', 0.00052, (0.00155, s * 0.00175, 0.01175), (1.3, 0.7, 0.75), 10, 8); o.rotation_euler = (0, -0.7, 0)
        for k, (x, z, h, sens) in enumerate(((4.05, 13.35, 0.9, -1), (4.15, 11.75, 0.8, 1), (3.0, 12.35, 0.5, -1), (3.0, 11.05, 0.5, 1))):
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00024, radius2=0, depth=h / 1000, location=(x / 1000, s * 0.00052, z / 1000), rotation=(0, (math.pi if sens < 0 else 0) + 0.6 * -1, 0)); bpy.context.object.name = f'croc{s}{k}_blanc'
    meche('langue', (1.4, 0, 10.9), (4.3, 0, 12.1), 0.6, '#a02848', '#e8648a')
    for i, a, x, y in autour_mm(6, 9.7, 0.3):  # empreintes : un coussinet et quatre doigts
        M = Matrix.Translation((x, y, 0.0043)) @ Matrix.Rotation(a, 4, 'Z')
        for k, (u, w, q) in enumerate(((0, -0.35, 0.85), (-1.0, 0.45, 0.4), (-0.38, 0.95, 0.42), (0.38, 0.95, 0.42), (1.0, 0.45, 0.4))):
            o = boule(f'trace{i}{k}_or', q / 1000, (0, 0, 0), (1, 1, 1), 10, 6); o.matrix_world = M @ Matrix.Translation((u / 1000, w / 1000, 0)) @ Matrix.Diagonal((1, 1, 0.35, 1))
    exporter('ame-meute', ('filet',))


# ================================================================ BASES (r ≤ 25,5 mm ; rien au-dessus du haut pour r < 16,5)
def base_coffre():  # porte de coffre-fort ronde : blindage en quatre plaques, pênes d'acier, cadran gradué ; l'or se voit par les meurtrières
    vider()
    anneau('noyau_sombre', [(0, 0), (19.0, 0), (19.0, 14.0), (0, 14.0)], pas=24)
    anneau('semelle_corps', [(0, 0), (22.6, 0), (24.6, 0.9), (25.0, 1.6), (25.0, 2.6), (24.4, 3.1), (18.5, 3.1), (18.5, 0.2)], pas=60)
    anneau('cadre_corps', [(18.5, 12.9), (24.6, 12.9), (25.3, 13.5), (25.3, 15.3), (24.5, 16.2), (22.6, 16.2), (22.3, 15.4), (18.5, 15.4)], pas=60)
    for k in range(4):  # plaques de blindage et leurs rivets
        a = k * TAU / 4
        ob = secteur(f'plaque{k}_corps', 0.0185, 0.0246, 0.0031, 0.0129, a - 0.56, 1.12, 12)
        bv = ob.modifiers.new('b', 'BEVEL'); bv.width = 0.0006; bv.segments = 1; bv.limit_method = 'ANGLE'
        for da in (-0.47, 0.47):
            for z in (5.0, 11.0):
                boule(f'rivet{k}{da}{z}_acier', 0.00085, (0.0246 * math.cos(a + da), 0.0246 * math.sin(a + da), z / 1000), seg=8, anneaux=4)
        # meurtrière : piles de pièces d'or derrière deux barreaux
        b = a + TAU / 8
        for j, (db, n) in enumerate(((-0.13, 6), (0.04, 7), (0.19, 5))):
            pr = [(0, 3.1)]
            for i in range(n):  # la pile est tournée d'un bloc, une gorge entre deux pièces
                z = 3.2 + i * 1.2; pr += [(1.75, z), (2.15, z + 0.3), (2.15, z + 0.9)]
            o = revolution(f'pile{k}{j}_or', mm(pr + [(0, 3.2 + n * 1.2)]), pas=7); o.location = (0.0216 * math.cos(b + db), 0.0216 * math.sin(b + db), 0)
        for db in (-0.085, 0.085):
            cylindre(f'barreau{k}{db}_acier', 0.0006, 0.0100, 0.0241 * math.cos(b + db), 0.0241 * math.sin(b + db), 0.0080, 8)
        # poignée-volant sur une plaque sur deux, serrure à combinaison sur les autres
        x, y = math.cos(a), math.sin(a)
        R = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0.0243, 0, 0.0080)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        if k % 2 == 0:
            for r_, f_ in ((0.0033, 0.00042),):
                bpy.ops.mesh.primitive_torus_add(major_radius=r_, minor_radius=f_, major_segments=18, minor_segments=5); o = bpy.context.object; o.name = f'volant{k}_or'; o.matrix_world = R @ Matrix.Translation((0, 0, 0.0004)); lisser(o, 80)
            for i in range(5):
                bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.00032, depth=0.0040); o = bpy.context.object; o.name = f'rayon{k}{i}_or'
                o.matrix_world = R @ Matrix.Rotation(i * TAU / 5, 4, 'Z') @ Matrix.Translation((0.0020, 0, 0.0004)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'); lisser(o, 60)
            boule(f'moyeu{k}_or', 0.0009, R @ Vector((0, 0, 0.0002)), seg=8, anneaux=5)
        else:
            c = revolution(f'cadranplat{k}_sombre', mm([(0, 0.5), (3.2, 0.5), (3.6, 0.1), (3.6, -0.6), (0, -0.6)]), pas=24); c.matrix_world = R
            c = revolution(f'bouton{k}_acier', mm([(0, 0.8), (1.2, 0.8), (1.5, 0.5), (1.5, 0), (0, 0)]), pas=20); c.matrix_world = R
            for i in range(12):
                o = boite(f'cran{k}{i}_blanc', (0, 0, 0), (0.0008, 0.00025, 0.0002)); o.matrix_world = R @ Matrix.Rotation(i * TAU / 12, 4, 'Z') @ Matrix.Translation((0.0025, 0, 0.0005)) @ Matrix.Diagonal((0.0008, 0.00025, 0.0002, 1))
    # le dessus : la porte, son cadran gradué et huit pênes qui la verrouillent dans le cadre
    anneau('porte_corps', [(0, 14.0), (21.4, 14.0), (21.4, 15.9), (20.7, 16.6), (20.2, 16.6), (19.9, 16.3), (16.9, 16.3), (16.6, 17.0), (0, 17.0)], pas=60)
    tore('jonc_or', 0.0167, 0.00032, z=0.0166, n=56, m=4); tore('lisere_or', 0.0203, 0.00028, z=0.0165, n=56, m=4)
    for i in range(32):  # graduations
        a = i / 32 * TAU; g = i % 4 == 0
        boite(f'trait{i}_blanc', (0.0185 * math.cos(a), 0.0185 * math.sin(a), 0.0163), (0.0022 if g else 0.0012, 0.00045 if g else 0.00026, 0.0003), (0, 0, a))
    for i in range(8):
        a = (i + 0.5) * TAU / 8; c, s = math.cos(a), math.sin(a)
        boite(f'gache{i}_sombre', (0.0229 * c, 0.0229 * s, 0.0158), (0.0036, 0.0036, 0.0012), (0, 0, a))
        o = cylindre(f'pene{i}_acier', 0.00105, 0.0044, 0.0227 * c, 0.0227 * s, 0.0163, 8); o.rotation_euler = (0, math.pi / 2, a)
    exporter('base-coffre')


def base_coeur():  # chambre forte : une paroi épaisse laquée grenat, quatre fenêtres en cœur cerclées d'or, et derrière chacune le cœur qui bat
    vider()
    Z = 9.3
    paroi = anneau('paroi_corps', [(19.4, 0.6), (23.4, 0.6), (24.6, 1.3), (24.6, 1.6), (24.6, 13.9), (24.6, 14.0), (24.9, 15.2), (24.4, 16.4), (23.4, 17.0), (19.4, 17.0)], pas=80)
    paroi.modifiers.clear()  # découpe sur la forme fermée ; arêtes vives après
    for k in range(4):
        a = k * TAU / 4
        c, m = contour_coeur(0.43), 40
        s = [(16.0, x, y + Z) for x, y in c] + [(30.0, x, y + Z) for x, y in c]
        f = [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, m + i, m + (i + 1) % m, (i + 1) % m) for i in range(m)]
        cut = maille(f'coupe{k}', s, f); cut.rotation_euler = (0, 0, a)
        b = paroi.modifiers.new('coupe', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.object = cut
        appliquer_modifs(paroi); bpy.data.objects.remove(cut)
        pts = []
        for x, y in contour_coeur(0.440, 48):
            q = x / 24.7; pts.append((0.0247 * math.cos(a + q), 0.0247 * math.sin(a + q), (y + Z) / 1000))
        courbe(f'cercle{k}_or', pts, 0.00042, ferme=True)
        # le cœur bombé, dans l'épaisseur de la paroi (il bat : le jeu le fait grandir de 12 %, il reste sous 25,4 mm)
        N, M_ = 40, 9; som = []
        for j in range(M_):
            u = j / (M_ - 1) * math.pi / 2
            e = math.cos(u) ** 0.75 if j < M_ - 1 else 0.02
            for x, y in contour_coeur(0.372, N):
                som.append((19.3 + 3.3 * math.sin(u), x * e, (y + 1.0) * e - 1.0 + Z))
        ff = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(M_ - 1) for i in range(N)] + [tuple((M_ - 1) * N + i for i in range(N))]
        h = maille(f'battant{k}_corps', som, ff, 80); h.rotation_euler = (0, 0, a)
        # colonne ouvragée entre deux fenêtres : deux joncs et trois rivets
        b_ = a + TAU / 8
        for db in (-0.13, 0.13):
            courbe(f'jonc{k}{db}_or', [(0.02475 * math.cos(b_ + db), 0.02475 * math.sin(b_ + db), z / 1000) for z in (2.9, 8, 14.2)], 0.00036)
        for z in (4.6, 8.6, 12.6):
            boule(f'clou{k}{z}_or', 0.0011, (0.0243 * math.cos(b_), 0.0243 * math.sin(b_), z / 1000), seg=12, anneaux=8)
        # dessus : un cœur de rubis serti, entre l'âme et la couronne
        o = maille(f'gemme{k}_rubis', [(x * e, y * e, z) for e, z in ((1, 0), (0.86, 0.45), (0.5, 0.75), (0.02, 0.85)) for x, y in contour_coeur(0.155, 28)],
                   [(j * 28 + i, j * 28 + (i + 1) % 28, (j + 1) * 28 + (i + 1) % 28, (j + 1) * 28 + i) for j in range(3) for i in range(28)], 60)
        o.location = (0.0205 * math.cos(b_), 0.0205 * math.sin(b_), 0.0169); o.rotation_euler = (0, 0, b_ - math.pi / 2)
        o = courbe(f'serti{k}_or', [(x / 1000, y / 1000, 0) for x, y in contour_coeur(0.168, 32)], 0.00032, ferme=True)
        o.location = (0.0205 * math.cos(b_), 0.0205 * math.sin(b_), 0.0170); o.rotation_euler = (0, 0, b_ - math.pi / 2)
    lisser(paroi, 40)
    anneau('fond_sombre', [(0, 0), (22.6, 0), (22.8, 0.7), (18.9, 0.7), (18.9, 16.2), (0, 16.2)], pas=64)
    anneau('platine_corps', [(0, 16.0), (19.5, 16.0), (19.5, 17.0), (0, 17.0)], pas=64)
    tore('filet_or', 0.0168, 0.0003, z=0.0170, n=64, m=6); tore('bas_or', 0.0240, 0.0005, z=0.0008, n=72, m=6)
    exporter('base-coeur', ('battant',))


def pendant(o, M):  # place un objet construit à l'origine
    o.matrix_world = M
    return o


def base_pendule():  # une horloge ouverte : quatre colonnettes, une roue d'échappement et un gros balancier de laiton (Second souffle, Équilibre) ; h = 18 mm
    vider()
    anneau('socle_corps', [(0, 0), (24.6, 0), (25.4, 0.7), (25.4, 1.6), (24.2, 2.3), (23.2, 2.6), (22.6, 3.3), (0, 3.3)], pas=80)
    tore('lisere_or', 0.0238, 0.00032, z=0.0026, n=72, m=6); tore('piste_or', 0.0135, 0.0003, z=0.0034, n=56, m=6)
    anneau('dessus_corps', [(0, 15.2), (21.6, 15.2), (23.0, 15.7), (23.6, 16.4), (23.4, 17.0), (22.8, 17.3), (16.6, 17.3), (16.4, 18.0), (0, 18.0)], pas=80)
    anneau('cadran_blanc', [(16.8, 17.2), (22.3, 17.2), (22.3, 17.5), (16.8, 17.5)], pas=80)  # cadran émaillé autour de l'âme
    tore('lunette_or', 0.0226, 0.0005, z=0.0174, n=80, m=8); tore('jonc_or', 0.0166, 0.0003, z=0.0178, n=64, m=6)
    for i in range(60):
        a = i / 60 * TAU
        if i % 5 == 0:
            boite(f'heure{i}_sombre', (0.0194 * math.cos(a), 0.0194 * math.sin(a), 0.01755), (0.0028, 0.0009 if i % 15 == 0 else 0.0005, 0.0002), (0, 0, a))
        elif i % 5 in (1, 2, 3, 4):
            boite(f'minute{i}_sombre', (0.0214 * math.cos(a), 0.0214 * math.sin(a), 0.01755), (0.0007, 0.00022, 0.0002), (0, 0, a))
    for i in range(4):  # colonnettes tournées
        a = (i + 0.5) * TAU / 4
        o = revolution(f'colonne{i}_or', mm([(0, 3.2), (1.9, 3.2), (1.9, 4.0), (1.1, 4.6), (0.95, 6.0), (1.35, 9.2), (0.95, 12.4), (1.1, 13.8), (1.9, 14.5), (1.9, 15.3), (0, 15.3)]), pas=16)
        o.location = (0.0205 * math.cos(a), 0.0205 * math.sin(a), 0)
    # la roue d'échappement, debout derrière le balancier, et son ancre
    n = 20; s = []
    for x in (-0.45, 0.45):
        for i in range(n):
            for da, r in ((0, 4.3), (0.30, 5.5), (0.42, 5.3), (0.55, 4.3)):  # dents penchées : elles poussent toujours du même côté
                a = (i + da) / n * TAU; s.append((r * math.cos(a), x, r * math.sin(a)))
            s.append((3.3 * math.cos(i / n * TAU), x, 3.3 * math.sin(i / n * TAU)))
    f = []
    for i in range(n):
        for face in (0, 1):
            b, c = face * n * 5 + i * 5, face * n * 5 + (i + 1) % n * 5
            f += [q if face else q[::-1] for q in ((b, b + 1, b + 2, b + 3), (b, b + 3, c, c + 4, b + 4))]
        b, c, D = i * 5, (i + 1) % n * 5, n * 5
        f += [(p, q, q + D, p + D) for p, q in ((b, b + 1), (b + 1, b + 2), (b + 2, b + 3), (b + 3, c), (c + 4, b + 4))]
    o = maille('echappement_or', s, f, 30); o.location = (0, 0.0062, 0.0092)
    for i in range(3):
        o = boite(f'bras{i}_or', (0, 0.0062, 0.0092), (0.0068, 0.0007, 0.0008), (0, i * math.pi / 3, 0))
    o = cylindre('axe_acier', 0.0006, 0.0150, 0, 0.0060, 0.0092, 10); o.rotation_euler = (math.pi / 2, 0, 0)
    for s_ in (-1, 1):  # deux ponts qui portent l'axe
        boite(f'pont{s_}_corps', (0, 0.0060 + s_ * 0.0066, 0.0066), (0.0030, 0.0012, 0.0068), (0, 0, 0), 0.0003)
        boule(f'rubis{s_}_rubis', 0.0008, (0, 0.0060 + s_ * 0.0073, 0.0092), (1, 0.5, 1), 12, 8)
    boite('potence_or', (0, -0.0050, 0.0149), (0.0030, 0.0180, 0.0010), (0, 0, 0), 0.0002)
    # le balancier (partie mobile : pivot à 14,6 mm)
    P = -0.0130  # en façade : on le voit battre entre les colonnettes
    cylindre('balancier_tige_acier', 0.00035, 0.0066, 0, P, 0.0113, 8)
    o = revolution('balancier_lentille_or', mm([(0, -0.95), (2.2, -0.75), (3.6, -0.3), (3.75, 0), (3.6, 0.3), (2.2, 0.75), (0, 0.95)]), pas=32); pendant(o, Matrix.Translation((0, P, 0.0079)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    for s_ in (-1, 1):
        o = revolution(f'balancier_emaille{s_}_corps', mm([(0, 1.0), (1.5, 0.95), (1.7, 0.7), (0, 0.6)]), pas=24); pendant(o, Matrix.Translation((0, P, 0.0079)) @ Matrix.Rotation(-s_ * math.pi / 2, 4, 'X'))
    cylindre('balancier_ecrou_acier', 0.0006, 0.0007, 0, P, 0.0039, 6)
    exporter('base-pendule', ('balancier',))


def base_gyro():  # un vrai gyroscope : un volant de laiton lancé sur son axe, dans un cardan d'acier, au milieu d'une cage ouverte (Équilibre, Inertie) ; h = 14 mm
    vider()
    anneau('bas_corps', [(17.6, 0.2), (20.8, 0), (22.8, 0.7), (23.2, 1.5), (22.4, 2.2), (18.0, 2.0)], pas=80)
    anneau('plot_corps', [(0, 0), (6.2, 0), (6.6, 0.5), (6.2, 1.6), (0, 1.8)], pas=32)
    for i in range(3):
        a = i * TAU / 3 + 0.3
        boite(f'rayonbas{i}_corps', (0.0122 * math.cos(a), 0.0122 * math.sin(a), 0.0009), (0.0125, 0.0034, 0.0015), (0, 0, a), 0.0004)
        boite(f'rayonhaut{i}_corps', (0.0185 * math.cos(a), 0.0185 * math.sin(a), 0.0131), (0.0070, 0.0040, 0.0017), (0, 0, a), 0.0004)
        o = revolution(f'colonne{i}_acier', mm([(0, 1.6), (1.5, 1.6), (1.5, 2.6), (0.95, 3.2), (0.95, 10.8), (1.5, 11.4), (1.5, 12.4), (0, 12.4)]), pas=14); o.location = (0.0219 * math.cos(a), 0.0219 * math.sin(a), 0)
    anneau('haut_corps', [(20.9, 12.2), (24.6, 12.2), (25.5, 12.8), (25.5, 13.5), (24.8, 14.0), (20.9, 14.0)], pas=80)  # cadran d'instrument
    anneau('moyeu_corps', [(0, 12.4), (16.2, 12.4), (16.6, 12.8), (16.6, 13.6), (16.2, 14.0), (0, 14.0)], pas=64)
    tore('cercle_or', 0.0211, 0.00032, z=0.0139, n=80, m=6); tore('jonc_or', 0.0164, 0.0003, z=0.0139, n=64, m=6)
    for i in range(36):
        a = i / 36 * TAU; g = i % 9 == 0
        boite(f'trait{i}_blanc', (0.0229 * math.cos(a), 0.0229 * math.sin(a), 0.01405), (0.0026 if g else 0.0014, 0.0005 if g else 0.00028, 0.0002), (0, 0, a))
    # cardan : anneau d'acier penché, tenu par deux pivots ; dedans, le volant (partie mobile, axe z, centrée à l'origine)
    def cardan(nom, prof, role):
        o = revolution(nom + '_' + role, mm(prof + prof[:1]), pas=72); o.name = 'cardan_' + nom + '_' + role
        return o
    cardan('anneau', [(17.4, -0.8), (19.0, -0.8), (19.3, -0.4), (19.3, 0.4), (19.0, 0.8), (17.4, 0.8)], 'acier')
    for s in (-1, 1):
        o = cylindre(f'cardan_pivot{s}_or', 0.0009, 0.0030, s * 0.0205, 0, 0, 12); o.rotation_euler = (0, math.pi / 2, 0)
        o = cylindre(f'cardan_vis{s}_or', 0.0014, 0.0010, 0, s * 0.0193, 0, 6); o.rotation_euler = (math.pi / 2, 0, 0)
    boite('cardan_traverse_acier', (0, 0, -0.0029), (0.0030, 0.0352, 0.0009), (0, 0, 0), 0.0002)
    for s in (-1, 1):
        boite(f'cardan_coude{s}_acier', (0, s * 0.0174, -0.0018), (0.0030, 0.0010, 0.0026), (0, 0, 0), 0.0002)
    o = revolution('volant_jante_or', mm([(12.6, -1.9), (15.6, -1.9), (16.2, -1.3), (16.2, 1.3), (15.6, 1.9), (12.6, 1.9), (12.0, 0.9), (12.0, -0.9), (12.6, -1.9)]), pas=72)
    revolution('volant_moyeu_or', mm([(0, -2.3), (2.4, -2.3), (2.9, -1.7), (2.9, 1.7), (2.4, 2.3), (1.2, 2.3), (0.9, 3.0), (0, 3.2)]), pas=24)
    for i in range(5):  # rayons plats, ajourés
        a = i * TAU / 5
        boite(f'volant_rayon{i}_or', (0.0075 * math.cos(a), 0.0075 * math.sin(a), 0), (0.0100, 0.0026, 0.0012), (0, 0, a), 0.0003)
    for i in range(10):  # repères peints : on voit qu'il tourne
        a = i / 10 * TAU
        secteur(f'volant_repere{i}_corps', 0.0128, 0.0154, 0.0018, 0.0021, a, TAU / 20, 8)
    exporter('base-gyro', ('cardan', 'volant'))


def couronne_ailettes():  # roue de turbine : des pales vrillées entre un moyeu et une ceinture ; le jeu pose les pales (deux de plus par niveau) ; r ≤ 42,7 mm
    vider()
    anneau('moyeu_corps', [(27.6, -3.0), (30.6, -3.0), (31.6, -2.0), (31.6, 1.8), (30.8, 2.8), (29.4, 3.2), (28.2, 3.2), (27.6, 2.6)], pas=112)
    anneau('ceinture_corps', [(41.4, -2.6), (42.3, -2.6), (42.7, -2.0), (42.7, 2.0), (42.3, 2.6), (41.4, 2.6)], pas=112)
    tore('filet_or', 0.0306, 0.0004, z=0.0031, n=112, m=6)
    for i in range(16):
        a = i / 16 * TAU
        boule(f'rivet{i}_acier', 0.00062, (0.0292 * math.cos(a), 0.0292 * math.sin(a), 0.0032), (1, 1, 0.6), 8, 5)
    # une pale : profil d'aile, vrillée du pied au bout
    m, n = 9, 14; s = []
    for j in range(m):
        t = j / (m - 1); r = 31.2 + 10.6 * t; corde = 8.2 + 2.6 * t; ang = math.radians(48 - 20 * t)
        for i in range(n):
            u = i / n * TAU; x = corde / 2 * math.cos(u); y = 0.62 * math.sin(u) * (1 + 0.55 * math.cos(u)) + 0.75 * (1 - (2 * x / corde) ** 2)  # épais devant, fin derrière, cambré
            lat, h = x * math.cos(ang) - y * math.sin(ang), x * math.sin(ang) + y * math.cos(ang)
            b = (lat - 1.8 * t * t) / r
            s.append((r * math.cos(b), r * math.sin(b), min(2.9, max(-2.9, h * 0.86 - 0.25))))
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    o = maille('pale_peint', s, f, 60)
    peindre(o, lambda p, no, i: teinte('#2f7fd6').lerp(teinte('#e4f4ff'), ((i // n) / (m - 1)) ** 2.2))
    exporter('couronne-ailettes', ('pale',))


def pointe_patin():  # un petit patin à glace : chaussure de cuir lacée, lame d'acier courbe à dents d'arrêt (Glisse) ; haut et étroit, il tangue (Équilibre −)
    vider()
    # lame : profil dans le plan xz, point le plus bas à l'aplomb de l'axe
    dessous = [(-9.6, 1.5), (-7.5, 0.75), (-4.5, 0.22), (0, 0.0), (4.0, 0.2), (7.4, 0.95), (8.6, 1.6)]
    dents = [(8.9, 1.5), (9.3, 2.3), (9.7, 2.1), (10.0, 3.0), (10.4, 2.9), (10.5, 3.9)]
    haut = [(9.6, 4.2), (7.2, 3.2), (3.0, 2.4), (-3.0, 2.35), (-8.2, 2.9), (-10.0, 3.1)]
    c = lisse2(dessous, 26) + dents + lisse2(haut, 14); n = len(c)
    lame = maille('lame_peint', [(x, y, z) for y in (-0.55, 0.55) for x, z in c], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], 30)
    acier = lambda p, no, i: teinte('#8fa3b0').lerp(teinte('#f4fbff'), min(1, max(0, 1 - p.z / 2.2)))  # l'arête affûtée brille
    peindre(lame, acier)
    for k, (x, l) in enumerate(((-5.4, 1.5), (5.2, 1.3))):  # deux montants évasés jusqu'à la semelle
        s = [(x + dx * (l * (1 + 0.9 * t * t)), dy * (0.7 + 0.9 * t * t), 2.3 + 3.3 * t) for t in (0, 0.35, 0.7, 1) for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        o = maille(f'montant{k}_peint', s, [(j * 4 + i, j * 4 + (i + 1) % 4, j * 4 + 4 + (i + 1) % 4, j * 4 + 4 + i) for j in range(3) for i in range(4)] + [(3, 2, 1, 0), (12, 13, 14, 15)], 50); peindre(o, acier)

    def pied(z):  # contour de la chaussure à la hauteur z : (centre, demi-longueur, demi-largeur)
        t = (z - 5.6) / 8.6
        av = 9.2 - 8.6 * min(1, max(0, (t - 0.12) / 0.45)) ** 0.75 + 2.2 * max(0, t - 0.57)
        ar = -8.6 + 1.7 * math.sin(min(1, t * 1.5) * math.pi) * 0.6 + 1.6 * t
        return av, ar
    N, M_ = 32, 18; s = []
    for j in range(M_):
        z = 6.2 + 8.0 * j / (M_ - 1); av, ar = pied(z); L_, cx = (av - ar) / 2, (av + ar) / 2
        for i in range(N):
            a = i / N * TAU; x, y = math.cos(a), math.sin(a)
            larg = (3.5 - 0.35 * math.sin((z - 6) / 8 * math.pi)) * (1 + 0.12 * x * (z < 9))
            s.append((cx + L_ * math.copysign(abs(x) ** 0.85, x), larg * math.copysign(abs(y) ** 0.85, y), z))
    f = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(M_ - 1) for i in range(N)] + [tuple(range(N)), tuple((M_ - 1) * N + i for i in range(N))]
    b = maille('chaussure_corps', s, f, 60)
    s = []
    for z, e in ((5.4, 0.0), (6.4, 0.25)):  # semelle à talon
        for i in range(N):
            a = i / N * TAU; x, y = math.cos(a), math.sin(a); s.append((0.3 + (9.2 + e) * math.copysign(abs(x) ** 0.85, x), (3.5 + e) * math.copysign(abs(y) ** 0.85, y), z))
    maille('semelle_sombre', s, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)] + [tuple(range(N)), tuple(N + i for i in range(N))], 40)
    # laçage sur le cou-de-pied, revers et bouton
    for k in range(5):
        z = 8.0 + k * 1.25; av, _ = pied(z); w = 1.7
        for q in (-1, 1):
            courbe(f'lacet{k}{q}_blanc', [tuple(v / 1000 for v in (av - 0.25 * abs(u) ** 2 * 1.2 + 0.18, u * w, z + q * u * 0.45)) for u in (-1, -0.5, 0, 0.5, 1)], 0.00024)
            boule(f'oeillet{k}{q}_or', 0.00036, ((av - 0.25) / 1000, q * w / 1000, (z + 0.4 * q) / 1000), seg=8, anneaux=5)
    av, ar = pied(13.7); L_, cx = (av - ar) / 2, (av + ar) / 2
    courbe('revers_blanc', [tuple(v / 1000 for v in (cx + (L_ + 0.1) * math.copysign(abs(math.cos(a)) ** 0.85, math.cos(a)), 3.55 * math.copysign(abs(math.sin(a)) ** 0.85, math.sin(a)), 13.7)) for a in [i / 40 * TAU for i in range(40)]], 0.00065, ferme=True)
    platine_peinte()
    exporter('pointe-patin')


def platine_peinte():  # la platine commune des pointes : dessus à 18 mm
    revolution('platine_corps', mm([(0, 13.8), (5.8, 13.8), (6.4, 14.3), (8.6, 16.7), (9.0, 17.1), (9.0, 17.7), (8.7, 18.0), (0, 18.0)]), pas=44)
    tore('chanfrein_acier', 0.0076, 0.0004, 0.0156, 44, 6)


def pointe_ventouse():  # grosse ventouse de caoutchouc à soufflet, serrée par un collier à vis : elle pompe et elle colle (Équilibre +, Glisse −)
    vider()
    n = 56
    pr = [(0, 1.9), (5.0, 1.5), (9.0, 0.5), (11.4, 0.0), (12.0, 0.25), (12.2, 0.8), (11.7, 1.35), (10.6, 1.9), (9.6, 2.7), (9.0, 3.6), (8.2, 4.5), (6.9, 5.4), (5.6, 5.9), (5.1, 6.3), (5.6, 6.8), (7.3, 7.5), (7.7, 7.9), (7.3, 8.3), (5.5, 8.9), (5.1, 9.3), (5.5, 9.7), (7.0, 10.3), (7.3, 10.7), (7.0, 11.1), (5.3, 11.6), (4.8, 12.0), (4.8, 14.2), (0, 14.2)]

    def pt(i, j):
        a, (r, z) = i / n * TAU, pr[j]
        q = 0.28 * (0.5 + 0.5 * math.cos(a * 14)) if 7 <= j <= 11 else 0  # nervures de prise sur la cloche
        return ((r + q) * math.cos(a), (r + q) * math.sin(a), z)
    o = nappe('ventouse_peint', n, len(pr) - 2, lambda i, j: pt(i, j + 1), 50)

    def gomme(p, no, i):
        r = math.hypot(p.x, p.y)
        creux = r < 5.5 and 5.7 < p.z < 12
        return teinte('#0f4d2a') if creux else teinte('#1c8a4a').lerp(teinte('#52d98a'), min(1, max(0, 0.5 + 0.5 * no.z)) * (0.6 if p.z > 1.6 else 1)) if p.z > 0.3 else teinte('#17693a')
    peindre(o, gomme)
    peindre(revolution('creux_peint', mm([(0, 1.9), (5.0, 1.5)]), pas=n), lambda p, no, i: teinte('#0f4d2a'))
    anneau('collier_acier', [(4.7, 12.2), (5.6, 12.2), (5.9, 12.5), (5.9, 13.5), (5.6, 13.8), (4.7, 13.8)], pas=48)
    boite('bloc_acier', (0.0066, 0, 0.0130), (0.0024, 0.0034, 0.0021), (0, 0, 0), 0.0003)
    o = cylindre('vis_or', 0.00085, 0.0064, 0.0068, 0.0006, 0.0130, 12); o.rotation_euler = (math.pi / 2, 0, 0)
    o = cylindre('tete_or', 0.0013, 0.0011, 0.0068, -0.0027, 0.0130, 6); o.rotation_euler = (math.pi / 2, 0, 0)
    for i in range(18):  # crans du collier
        a = 0.6 + i / 18 * (TAU - 1.2)
        boite(f'cran{i}_sombre', (0.00588 * math.cos(a), 0.00588 * math.sin(a), 0.0130), (0.0002, 0.0004, 0.0009), (0, 0, a))
    platine_peinte()
    exporter('pointe-ventouse')


TOUTES = ['ame_flamme', 'ame_sangsue', 'ame_avare', 'ame_miel', 'ame_trefle', 'ame_cyclone', 'ame_coeur', 'ame_meute', 'base_coffre', 'base_coeur', 'base_pendule', 'base_gyro', 'couronne_ailettes', 'pointe_patin', 'pointe_ventouse']
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
