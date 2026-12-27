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
from toupies import vider, revolution, lisser, cylindre, tore, socle, courbe, secteur, SORTIE  # noqa: E402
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


# ================================================================ BASES (r ≤ 25,5 mm ; rien au-dessus du haut pour r < 16,5)
def base_coffre():  # porte de coffre-fort ronde : blindage en quatre plaques, pênes d'acier, cadran gradué ; l'or se voit par les meurtrières
    vider()
    anneau('noyau_sombre', [(0, 0), (19.0, 0), (19.0, 14.0), (0, 14.0)], pas=48)
    anneau('semelle_corps', [(0, 0), (22.6, 0), (24.6, 0.9), (25.0, 1.6), (25.0, 2.6), (24.4, 3.1), (18.5, 3.1), (18.5, 0.2)], pas=96)
    anneau('cadre_corps', [(18.5, 12.9), (24.6, 12.9), (25.3, 13.5), (25.3, 15.3), (24.5, 16.2), (22.6, 16.2), (22.3, 15.4), (18.5, 15.4)], pas=96)
    for k in range(4):  # plaques de blindage et leurs rivets
        a = k * TAU / 4
        ob = secteur(f'plaque{k}_corps', 0.0185, 0.0246, 0.0031, 0.0129, a - 0.56, 1.12, 16)
        bv = ob.modifiers.new('b', 'BEVEL'); bv.width = 0.0006; bv.segments = 2; bv.limit_method = 'ANGLE'
        for da in (-0.47, 0.47):
            for z in (5.0, 11.0):
                boule(f'rivet{k}{da}{z}_acier', 0.00085, (0.0246 * math.cos(a + da), 0.0246 * math.sin(a + da), z / 1000), seg=10, anneaux=6)
        # meurtrière : piles de pièces d'or derrière deux barreaux
        b = a + TAU / 8
        for j, (db, n) in enumerate(((-0.13, 6), (0.04, 7), (0.19, 5))):
            pr = [(0, 3.1)]
            for i in range(n):  # la pile est tournée d'un bloc, une gorge entre deux pièces
                z = 3.2 + i * 1.2; pr += [(1.75, z), (2.15, z + 0.25), (2.15, z + 0.95)]
            o = revolution(f'pile{k}{j}_or', mm(pr + [(0, 3.2 + n * 1.2)]), pas=12); o.location = (0.0216 * math.cos(b + db), 0.0216 * math.sin(b + db), 0)
        for db in (-0.085, 0.085):
            cylindre(f'barreau{k}{db}_acier', 0.0006, 0.0100, 0.0241 * math.cos(b + db), 0.0241 * math.sin(b + db), 0.0080, 10)
        # poignée-volant sur une plaque sur deux, serrure à combinaison sur les autres
        x, y = math.cos(a), math.sin(a)
        R = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0.0243, 0, 0.0080)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        if k % 2 == 0:
            for r_, f_ in ((0.0033, 0.00042),):
                bpy.ops.mesh.primitive_torus_add(major_radius=r_, minor_radius=f_, major_segments=28, minor_segments=8); o = bpy.context.object; o.name = f'volant{k}_or'; o.matrix_world = R @ Matrix.Translation((0, 0, 0.0004)); lisser(o, 80)
            for i in range(5):
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.00032, depth=0.0040); o = bpy.context.object; o.name = f'rayon{k}{i}_or'
                o.matrix_world = R @ Matrix.Rotation(i * TAU / 5, 4, 'Z') @ Matrix.Translation((0.0020, 0, 0.0004)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'); lisser(o, 60)
            boule(f'moyeu{k}_or', 0.0009, R @ Vector((0, 0, 0.0002)), seg=12, anneaux=8)
        else:
            c = revolution(f'cadranplat{k}_sombre', mm([(0, 0.5), (3.2, 0.5), (3.6, 0.1), (3.6, -0.6), (0, -0.6)]), pas=32); c.matrix_world = R
            c = revolution(f'bouton{k}_acier', mm([(0, 0.8), (1.2, 0.8), (1.5, 0.5), (1.5, 0), (0, 0)]), pas=20); c.matrix_world = R
            for i in range(12):
                o = boite(f'cran{k}{i}_blanc', (0, 0, 0), (0.0008, 0.00025, 0.0002)); o.matrix_world = R @ Matrix.Rotation(i * TAU / 12, 4, 'Z') @ Matrix.Translation((0.0025, 0, 0.0005)) @ Matrix.Diagonal((0.0008, 0.00025, 0.0002, 1))
    # le dessus : la porte, son cadran gradué et huit pênes qui la verrouillent dans le cadre
    anneau('porte_corps', [(0, 14.0), (21.4, 14.0), (21.4, 15.9), (20.7, 16.6), (20.2, 16.6), (19.9, 16.3), (16.9, 16.3), (16.6, 17.0), (0, 17.0)], pas=96)
    tore('jonc_or', 0.0167, 0.00032, z=0.0166, n=80, m=6); tore('lisere_or', 0.0203, 0.00028, z=0.0165, n=80, m=6)
    for i in range(40):  # graduations
        a = i / 40 * TAU; g = i % 5 == 0
        boite(f'trait{i}_blanc', (0.0185 * math.cos(a), 0.0185 * math.sin(a), 0.0163), (0.0022 if g else 0.0012, 0.00045 if g else 0.00026, 0.0003), (0, 0, a))
    for i in range(8):
        a = (i + 0.5) * TAU / 8; c, s = math.cos(a), math.sin(a)
        boite(f'gache{i}_sombre', (0.0229 * c, 0.0229 * s, 0.0158), (0.0036, 0.0036, 0.0012), (0, 0, a), 0.0003)
        o = cylindre(f'pene{i}_acier', 0.00105, 0.0044, 0.0227 * c, 0.0227 * s, 0.0163, 12); o.rotation_euler = (0, math.pi / 2, a)
    exporter('base-coffre')


def contour_coeur(s, n=40):  # cœur dans le plan (x, y), en mm
    return [(s * 16 * math.sin(t) ** 3, s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in (i / n * TAU for i in range(n))]


def base_coeur():  # chambre forte : une paroi épaisse laquée grenat, quatre fenêtres en cœur cerclées d'or, et derrière chacune le cœur qui bat
    vider()
    Z = 9.3
    paroi = anneau('paroi_corps', [(19.4, 0.6), (23.4, 0.6), (24.6, 1.3), (24.6, 1.6), (24.6, 13.9), (24.6, 14.0), (24.9, 15.2), (24.4, 16.4), (23.4, 17.0), (19.4, 17.0)], pas=96)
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
    tore('filet_or', 0.0168, 0.0003, z=0.0170, n=80, m=6); tore('bas_or', 0.0240, 0.0005, z=0.0008, n=96, m=6)
    exporter('base-coeur', ('battant',))


TOUTES = ['ame_flamme', 'ame_sangsue', 'base_coffre', 'base_coeur']
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
