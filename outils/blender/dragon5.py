# Âme dragon v5 (7/12, demande de Louis : « passe beaucoup de temps sur la tête du dragon, fais-la jolie, retravaille le
# visuel, la texture, et pas de creux entre les formes ; avec un agent critique qui dit si ça ressemble »).
# Différence avec la v4 (ames2.py) : toute la CHAIR (corps enroulé, cou, crâne, museau, arcades, pommettes, mâchoire,
# bras, pattes) est FONDUE en une seule surface (remaillage voxel puis lissage) : plus aucun creux ni jointure entre les
# volumes. Les éléments durs (cornes, crocs, pics, griffes, yeux, pièces) sont plantés DANS la chair (base enfoncée).
# Les UV de la chair sont recalculés le long de la colonne (u = longueur, v = tour du corps, en miroir : pas de couture)
# pour les écailles du jeu (topMesh.js : ECAILLES_DRAGON = répétition [24, 3]).
# Rôles (suffixe du nom) : corps = écailles ; or = trésor, cornes, griffes, plaques ; sombre = pics, crête, gueule, pupilles ;
# blanc = crocs ; oeil = yeux qui brillent ; rubis = langue.
# Lancer : "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/dragon5.py -- ame_dragon
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector
from mathutils.kdtree import KDTree

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, objet_actif, exporter, lisser, cylindre, revolution  # noqa: E402
from ames2 import tube, pique  # noqa: E402

VOXEL = float(os.environ.get('DRAGON_VOXEL', '0.00008'))  # finesse de la fusion (m)
TRIS = int(os.environ.get('DRAGON_TRIS', '26000'))  # triangles de la chair après simplification


def deforme(nom, fn, seg=32, rings=18):
    """Sphère unité déformée point par point par fn(x, y, z) → (X, Y, Z)."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1.0, location=(0, 0, 0))
    ob = objet_actif(nom)
    for v in ob.data.vertices:
        v.co = fn(v.co.x, v.co.y, v.co.z)
    return ob


def tube_chair(nom, pts, rayons, res=4):
    """Comme tube(), mais sans modificateur (pour la fusion)."""
    ob = tube(nom, pts, rayons, res)
    for m in list(ob.modifiers):
        ob.modifiers.remove(m)
    return ob


def fondre(objets, nom):
    """Fusionne des volumes en UNE surface fermée : union, remaillage voxel, lissage, simplification."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objets:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objets[0]
    bpy.ops.object.join()
    ob = bpy.context.object
    ob.name = nom
    r = ob.modifiers.new('fusion', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = VOXEL; r.adaptivity = 0
    bpy.ops.object.modifier_apply(modifier=r.name)
    s = ob.modifiers.new('congés', 'SMOOTH'); s.factor = 0.5; s.iterations = 4  # les jonctions deviennent des congés doux
    bpy.ops.object.modifier_apply(modifier=s.name)
    n = len(ob.data.polygons) * 2
    if n > TRIS:
        d = ob.modifiers.new('allège', 'DECIMATE'); d.ratio = TRIS / n
        bpy.ops.object.modifier_apply(modifier=d.name)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def uv_colonne(ob, colonne):
    """UV le long de la colonne : u = abscisse curviligne (0 → 1), v = angle autour (miroir, sans couture)."""
    longs = [0.0]
    for a, b in zip(colonne, colonne[1:]):
        longs.append(longs[-1] + (Vector(b) - Vector(a)).length)
    total = longs[-1]
    kd = KDTree(len(colonne))
    for i, p in enumerate(colonne):
        kd.insert(p, i)
    kd.balance()
    reperes = []
    for i, p in enumerate(colonne):
        a, b = Vector(colonne[max(0, i - 1)]), Vector(colonne[min(len(colonne) - 1, i + 1)])
        t = (b - a).normalized()
        n = (Vector((0, 0, 1)) - t * t.z)
        n = n.normalized() if n.length > 1e-6 else Vector((1, 0, 0))
        reperes.append((Vector(p), t, n, t.cross(n)))
    me = ob.data
    uvl = me.uv_layers.new(name='UVMap')
    par_sommet = {}
    for v in me.vertices:
        co, i, _ = kd.find(v.co)
        p, t, n, b = reperes[i]
        d = v.co - p
        d -= t * d.dot(t)
        ang = math.atan2(d.dot(b), d.dot(n))
        par_sommet[v.index] = (longs[i] / total, abs(ang) / math.pi)
    for loop in me.loops:
        uvl.data[loop.index].uv = par_sommet[loop.vertex_index]


def socle_fantasy():
    """Socle de pierre runique (8/12, Louis : « plus fantasy, ou animé ») : même encombrement que socle() (rayon 12 mm,
    creux à 3,4 mm), anneau d'or sur le bord, 12 runes qui BRILLENT et palpitent en jeu (rôle oeil : topMesh.js les fait
    pulser), 6 cristaux d'émeraude à la place des vis."""
    revolution('socle_sombre', [(0.0, 0.0), (0.0119, 0.0), (0.0123, 0.0005), (0.0121, 0.0010), (0.0115, 0.0039), (0.0108, 0.0043),
                                (0.0084, 0.0043), (0.0079, 0.0035), (0.0, 0.0035)])
    bpy.ops.mesh.primitive_torus_add(major_radius=0.0096, minor_radius=0.00034, major_segments=72, minor_segments=8, location=(0, 0, 0.0043))
    lisser(objet_actif('anneau_or'), 80)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.0121, minor_radius=0.00022, major_segments=72, minor_segments=6, location=(0, 0, 0.0006))
    lisser(objet_actif('liseré_or'), 80)
    # runes : petits traits lumineux gravés sur la paroi inclinée (un trait vertical + un ou deux obliques, motifs variés)
    pente = math.atan2(0.0121 - 0.0115, 0.0039 - 0.0010)
    for k in range(12):
        a = k * math.tau / 12 + math.tau / 24
        R, z0 = 0.01186, 0.0024
        traits = [(0, 0, 0.0021, 0)] + list([((0, 0.0004, 0.0011, 0.7), (0, -0.0003, 0.0011, -0.7)), ((0, 0.0003, 0.0010, 0.9),),
                                         ((0, 0.0002, 0.0009, -0.8), (0, -0.0004, 0.0009, 0.8)), ((0, 0.00045, 0.0008, 0.0),)][k % 4])
        for j, (_, dz, lg, inc) in enumerate(traits):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(R * math.cos(a), R * math.sin(a), z0 + dz))
            r = objet_actif(f'rune{k}_{j}_oeil'); r.scale = (0.00022, 0.00028, lg)
            r.rotation_euler = (0, pente, a); r.rotation_mode = 'ZYX'; r.rotation_euler = (inc, pente, a)
    for k in range(6):  # cristaux d'émeraude plantés dans le bord
        a = k * math.tau / 6
        x, y = 0.0101 * math.cos(a), 0.0101 * math.sin(a)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00055, radius2=0, depth=0.0026, location=(x, y, 0.0050))
        c = objet_actif(f'cristal{k}_emeraude'); c.rotation_euler = (0.25 * math.sin(a), -0.25 * math.cos(a), a)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00038, radius2=0, depth=0.0016, location=(x + 0.0005 * math.cos(a + 1.2), y + 0.0005 * math.sin(a + 1.2), 0.0047))
        c = objet_actif(f'cristalb{k}_emeraude'); c.rotation_euler = (0.5 * math.sin(a + 1.2), -0.5 * math.cos(a + 1.2), a)


def tresor():
    """Le trésor : un tas d'or en dôme couvert de pièces éparpillées et inclinées, des gemmes et une coupe (8/12)."""
    import random
    rnd = random.Random(7)
    Rt, z0, H = 0.0038, 0.0037, 0.0042  # rayon du tas, base, hauteur
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=1.0, location=(0, 0, 0))
    tas = objet_actif('tas_or')
    for v in tas.data.vertices:
        x, y, z = v.co
        bosse = 1 + 0.08 * math.sin(5 * math.atan2(y, x)) * (1 - abs(z))
        v.co = (x * Rt * bosse, y * Rt * bosse, z0 + max(-0.1, z) * H)
    lisser(tas, 80)
    dome = lambda r: z0 + H * math.sqrt(max(0.0, 1 - (r / Rt) ** 2))
    for i in range(46):  # pièces posées sur le dôme, suivant la pente (+ un peu de désordre)
        r = Rt * math.sqrt(rnd.random()) * 0.97
        a = rnd.random() * math.tau
        x, y = r * math.cos(a), r * math.sin(a)
        z = dome(r) + 0.00005
        pente = math.atan2(r / Rt, math.sqrt(max(1e-6, 1 - (r / Rt) ** 2)))
        c = cylindre(f'piece{i}_or', 0.00058 + 0.0001 * rnd.random(), 0.00016, x, y, z, 18)
        c.rotation_mode = 'ZYX'
        c.rotation_euler = (rnd.uniform(-0.35, 0.35), pente * 0.85 + rnd.uniform(-0.3, 0.3), a)
    for i in range(10):  # quelques pièces glissées au pied du tas
        a = rnd.random() * math.tau
        r = Rt + rnd.uniform(0.0, 0.0008)
        c = cylindre(f'pied{i}_or', 0.0006, 0.00016, r * math.cos(a), r * math.sin(a), z0 + 0.0001, 18)
        c.rotation_euler = (rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), 0)
    for i, (role, r, a, t) in enumerate((('rubis', 0.0, 0.0, 0.00078), ('saphir', 0.0021, 1.1, 0.00058), ('emeraude', 0.0024, 3.3, 0.00055),
                                         ('rubis', 0.0026, 4.9, 0.00042), ('saphir', 0.0015, 2.4, 0.00040))):
        x, y = r * math.cos(a), r * math.sin(a)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=t, location=(x, y, dome(r) + t * 0.35))
        g = objet_actif(f'gemme{i}_{role}'); g.scale = (1, 1, 1.25); g.rotation_euler = (0.3 * i, 0.5 * i, 0.7 * i)
    # coupe d'or penchée, à moitié enfouie dans le tas
    revolution('coupe_or', [(0.0, 0.0), (0.0007, 0.0), (0.0006, 0.00015), (0.00018, 0.0003), (0.00016, 0.0011), (0.0004, 0.0013),
                            (0.0009, 0.0021), (0.00085, 0.0022), (0.0, 0.0016)])
    cp = bpy.context.object
    cp.location = (0.0025 * math.cos(5.6), 0.0025 * math.sin(5.6), dome(0.0025) - 0.0006)
    cp.rotation_euler = (0.35, -0.3, 0)


def ame_dragon():
    vider(); socle_fantasy()
    chair = []
    tresor()
    # ---- corps enroulé autour du trésor (épais au milieu, effilé vers la queue)
    pts, ray = [], []
    for i in range(30):
        t = i / 29
        a = math.pi * 0.2 + t * 2.6 * math.pi
        r = 0.0068 - 0.0012 * t
        pts.append((r * math.cos(a), r * math.sin(a), 0.0046 + 0.0026 * t))
        ray.append(0.00028 + 0.00150 * t ** 0.75)  # s'effile régulièrement jusqu'au dard (pas une bouée)
    a = math.pi * 0.2 + 2.6 * math.pi
    h = a + 1.0  # le regard part vers l'extérieur
    f, sd = (math.cos(h), math.sin(h)), (-math.sin(h), math.cos(h))
    B = pts[-1]
    L = lambda fw, sw, z, o=B: (o[0] + fw * f[0] + sw * sd[0], o[1] + fw * f[1] + sw * sd[1], o[2] + z)
    # cou en S, épais, qui se fond dans la tête
    cou = [(-0.0005, 0.0015), (-0.0009, 0.0031), (-0.0005, 0.0047), (0.0006, 0.0059), (0.0012, 0.0062)]
    for k, (fw, z) in enumerate(cou):
        pts.append(L(fw, 0, z)); ray.append(0.00175 - 0.00012 * (k + 1))
    chair.append(tube_chair('corps', pts, ray, 4))
    H = pts[-1]
    colonne = list(pts)

    # ---- tête : repère local (avant, côté, haut) autour de la nuque H, penchée de 10° ; mâchoire ouverte de 25°,
    # charnière derrière l'œil (cachée par la joue)
    tilt, gueule = math.radians(10), math.radians(25)
    charn = (-0.0008, -0.0004)

    def P(fw, sw, z, ouvre=False):
        if ouvre:
            dx, dz = fw - charn[0], z - charn[1]
            fw, z = charn[0] + dx * math.cos(gueule) + dz * math.sin(gueule), charn[1] - dx * math.sin(gueule) + dz * math.cos(gueule)
        return L(fw * math.cos(tilt) + z * math.sin(tilt), sw, -fw * math.sin(tilt) + z * math.cos(tilt), H)

    sgn = lambda x, e: math.copysign(abs(x) ** e, x)  # section « carrée » (superellipse) : tête anguleuse, pas une bulle
    # crâne + museau en coin : 5,6 mm (museau court et large, pas un gavial), large et haut derrière (4,4 × 3,6 mm),
    # bout du museau 2,4 × 1,7 mm ; dessus plat avec arête
    Lc, f0 = 0.0056, -0.0010
    lc = lambda u: 0.0020 * (1 - u) ** 1.25 + 0.00110 * u  # tempes affinées : le crâne se resserre en coin vers le museau
    hc = lambda u: 0.0018 * (1 - u) ** 1.2 + 0.00100 * u  # bout du museau épais, un peu retroussé

    def crane(x, y, z):
        u = min(1.0, max(0.0, (x + 1) / 2))
        yy, zz = sgn(y, 0.75), sgn(z, 0.8)
        arete = 0.00030 * max(0.0, 1 - abs(y) * 2.5) * (1 if z > 0 else 0) * (0.3 + u)  # arête au milieu du museau
        return P(f0 + u * Lc, yy * lc(u), (zz * hc(u) + arete) if z > 0 else zz * hc(u) * 0.5)
    chair.append(deforme('crane', crane, 40, 22))
    # arcades sourcilières : deux arêtes en V fondues dans le front, qui surplombent les yeux et convergent vers l'arête
    # du museau (pas deux boules) ; joues qui couvrent la charnière de la mâchoire
    for s_ in (-1, 1):
        chair.append(tube_chair(f'arcade{s_}', [P(-0.0003, s_ * 0.00150, 0.00118), P(0.0012, s_ * 0.00140, 0.00112),
                                                 P(0.0026, s_ * 0.00080, 0.00100), P(0.0038, s_ * 0.00020, 0.00088)],
                                [0.00034, 0.00032, 0.00020, 0.00012], 3))
        chair.append(deforme(f'joue{s_}', lambda x, y, z, s_=s_: P(-0.0002 + x * 0.0018, s_ * 0.00150 + y * 0.00030, -0.00040 + z * 0.00042), 18, 10))  # joue plate, le long de la mâchoire
        # renflements doux des naseaux, allongés dans le museau
        chair.append(deforme(f'nez{s_}', lambda x, y, z, s_=s_: P(f0 + 0.90 * Lc + x * 0.00060, s_ * 0.00055 + y * 0.00025, 0.00062 + z * 0.00018), 14, 8))
    # mâchoire inférieure ouverte : aussi large que le crâne à la charnière, effilée vers le menton
    Lm, m0, zm = 0.0050, -0.0011, -0.00080
    lm = lambda u: 0.0020 * (1 - u) ** 1.2 + 0.00090 * u
    hm = lambda u: 0.00110 * (1 - u) + 0.00068 * u  # menton épais

    def machoire(x, y, z):
        u = min(1.0, max(0.0, (x + 1) / 2))
        return P(m0 + u * Lm, sgn(y, 0.8) * lm(u), zm + z * hm(u) * (0.35 if z > 0 else 1.0), True)
    chair.append(deforme('machoire', machoire, 32, 16))
    # gorge : relie la mâchoire au cou (sinon un creux sous la tête)
    chair.append(deforme('gorge', lambda x, y, z: P(-0.0012 + x * 0.0016, y * 0.0016, -0.0013 + z * 0.0010), 20, 12))

    # ---- bras (ailes) et pattes : chair aussi, fondus dans le corps
    S = L(-0.0005, 0, 0.0012)
    coudes = {}
    for s_ in (-1, 1):
        E = L(-0.0014, s_ * 0.0030, 0.0047); coudes[s_] = E
        chair.append(tube_chair(f'bras{s_}', [L(-0.0004, s_ * 0.0006, 0.0018), L(-0.0008, s_ * 0.0017, 0.0032), E], [0.00055, 0.00042, 0.00030], 3))
        hanche = L(-0.0002, s_ * 0.0009, -0.0001)
        dx, dy = -hanche[0], -hanche[1]; dn = math.hypot(dx, dy)
        patte = (hanche[0] + dx / dn * (dn - 0.0019), hanche[1] + dy / dn * (dn - 0.0019), 0.0096)
        genou = ((hanche[0] + patte[0]) / 2, (hanche[1] + patte[1]) / 2, max(hanche[2], patte[2]) + 0.0009)
        chair.append(tube_chair(f'patte{s_}', [hanche, genou, patte], [0.00068, 0.00050, 0.00040], 3))
        for g in range(3):  # griffes dorées plantées dans la patte
            ang = math.atan2(dy, dx) + (g - 1) * 0.5
            pique(f'griffe{s_}{g}_or', (patte[0] + 0.0001 * math.cos(ang), patte[1] + 0.0001 * math.sin(ang), patte[2] + 0.0001),
                  (patte[0] + 0.0009 * math.cos(ang), patte[1] + 0.0009 * math.sin(ang), patte[2] - 0.0005), 0.00015)

    # colonne des UV : corps + cou + axe de la tête jusqu'au bout du museau
    for k in range(1, 13):
        colonne.append(P(f0 + 0.6 * Lc * k / 12 + 0.0016, 0, 0.0002))
    peau = fondre(chair, 'chair_corps')
    uv_colonne(peau, colonne)

    # ---- intérieur de la gueule (coin sombre qui remplit l'écart entre palais et mâchoire), langue, crocs
    def ouvert(fw, z):
        dx, dz = fw - charn[0], z - charn[1]
        return charn[0] + dx * math.cos(gueule) + dz * math.sin(gueule), charn[1] - dx * math.sin(gueule) + dz * math.cos(gueule)

    def gueule_pt(x, y, z):
        u = min(1.0, max(0.0, (x + 1) / 2))
        fw = charn[0] + 0.0003 + u * 0.0038
        uc, um = (fw - f0) / Lc, (fw - m0) / Lm
        zh = -0.40 * hc(uc)
        fb, zb = ouvert(fw, zm + 0.10 * hm(um))
        return P((fw + fb) / 2, y * 0.62 * min(lc(uc), lm(um)), (zh + zb) / 2 + z * (zh - zb) / 2)
    deforme('gueule_sombre', gueule_pt, 20, 10)
    # langue large et plate, posée au fond de la mâchoire
    lisser(deforme('langue_rubis', lambda x, y, z: P(m0 + 0.50 * Lm + x * 0.32 * Lm, y * 0.00085 * (1 - 0.35 * x), zm + 0.32 * hm(0.5) + z * 0.00016, True), 18, 8), 80)
    for s_ in (-1, 1):
        # crocs : 4 en haut, 4 en bas, dont un gros croc de chaque côté ; bases enfoncées dans la lèvre, pointes verticales
        for j, u in enumerate((0.42, 0.62, 0.78, 0.90)):
            croc = j == 1
            lg = 0.00105 if croc else 0.00042
            y0, z0 = s_ * 0.62 * lc(u), -0.36 * hc(u)
            pique(f'crocH{s_}{j}_blanc', P(f0 + u * Lc, y0, z0), P(f0 + u * Lc + 0.00008, y0 * 0.97, -0.5 * hc(u) - lg), 0.00022 if croc else 0.00015)
        for j, u in enumerate((0.55, 0.72, 0.88)):
            croc = j == 1
            lg = 0.00080 if croc else 0.00035
            y0 = s_ * 0.62 * lm(u)
            pique(f'crocB{s_}{j}_blanc', P(m0 + u * Lm, y0, zm + 0.12 * hm(u), True), P(m0 + u * Lm - 0.00008, y0 * 0.97, zm + 0.35 * hm(u) + lg, True), 0.00019 if croc else 0.00013)
        # grands yeux en amande, tournés de 25° vers l'avant (lisibles de face), qui brillent ; pupille fendue verticale
        ya = math.radians(25)

        def oeil(cx, cn, rx, rn, rz, zc, s_=s_):
            def fn(x, y, z):
                lx, ln, lz = x * rx, cn + y * rn, z * rz * (1 - 0.3 * x * x)
                return P(cx + lx * math.cos(ya) + ln * math.sin(ya), s_ * (0.00128 - lx * math.sin(ya) + ln * math.cos(ya)), zc + lz)
            return fn
        lisser(deforme(f'oeil{s_}_oeil', oeil(0.0008, 0.00012, 0.00056, 0.00024, 0.00028, 0.00066), 24, 14), 80)
        lisser(deforme(f'pupille{s_}_sombre', oeil(0.0008, 0.00028, 0.00007, 0.00010, 0.00024, 0.00066), 10, 8), 80)
        # naseaux : petites fentes sombres sur les renflements du museau
        lisser(deforme(f'naseau{s_}_sombre', lambda x, y, z, s_=s_: P(f0 + 0.93 * Lc + x * 0.00020, s_ * 0.00058 + y * 0.00009, 0.00076 + z * 0.00006), 10, 6), 80)
        # grandes cornes qui balaient vers l'arrière puis remontent (base dans le crâne)
        tube(f'corne{s_}_or', [P(0.0003, s_ * 0.0010, 0.0010), P(-0.0012, s_ * 0.0016, 0.0021), P(-0.0030, s_ * 0.0019, 0.0026),
                                P(-0.0046, s_ * 0.0017, 0.0023), P(-0.0055, s_ * 0.0013, 0.0029)], [0.00055, 0.00045, 0.00032, 0.00018, 0.00004], 4)
        # petite corne secondaire, rabattue vers l'arrière dans l'axe des grandes
        tube(f'corne2{s_}_or', [P(-0.0003, s_ * 0.0016, 0.0004), P(-0.0017, s_ * 0.0021, 0.0009), P(-0.0031, s_ * 0.0022, 0.0015)], [0.00028, 0.00018, 0.00003], 3)
    # couronne de 5 pics en éventail derrière le crâne (base dans le crâne), qui continue en crête dans le cou
    for j in range(5):
        ang = math.radians(-52 + j * 26)
        lg = 0.0024 - 0.00035 * abs(j - 2)
        b = (-0.0004, math.sin(ang) * 0.0011, 0.0004 + math.cos(ang) * 0.0010)
        pique(f'pic{j}_sombre', P(*b), P(b[0] - lg * 0.80, b[1] + math.sin(ang) * lg * 0.45, b[2] + math.cos(ang) * lg * 0.50), 0.00032)
    # plaques ventrales dorées le long du cou (posées sur la peau)
    for k in range(1, len(cou)):
        x, y, z = pts[-k - 1]
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1.0, location=(x + 0.0010 * f[0], y + 0.0010 * f[1], z))
        pv = objet_actif(f'ventre{k}_or'); pv.scale = (0.00048, 0.0009, 0.00036); pv.rotation_euler = (0, 0, h); lisser(pv, 80)
    # crête de la nuque au dard (plaques plantées dans le dos)
    for i in range(len(pts) - 2):
        x0, y0, z0 = pts[i]; x1, y1, z1 = pts[i + 1]
        n = max(1, int(math.dist(pts[i], pts[i + 1]) / 0.0006))
        for j in range(n):
            u = j / n
            x, y, z = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u
            rr = ray[i] + (ray[i + 1] - ray[i]) * u
            hh = 0.0002 + 0.0003 * (i + u) / (len(pts) - 2)
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=hh * 0.9, radius2=0, depth=hh * 1.8, location=(x, y, z + rr * 0.85 + hh * 0.5), rotation=(0, 0, math.atan2(y1 - y0, x1 - x0)))
            pl = objet_actif(f'crete{i}_{j}_sombre'); pl.scale = (1.0, 0.25, 1.0)
    x, y, z = pts[0]
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.0008, radius2=0, depth=0.0022, location=(x + 0.0008, y - 0.0010, z), rotation=(math.pi / 2, 0, math.pi * 0.2))
    d = objet_actif('dard_sombre'); d.scale = (1, 0.3, 1)
    # ailes repliées : doigts osseux et membrane tendue, attachés au coude (dans la chair du bras)
    for s_ in (-1, 1):
        E = coudes[s_]
        T = [L(-0.0037, s_ * 0.0054, 0.0044), L(-0.0058, s_ * 0.0046, 0.0018), L(-0.0047, s_ * 0.0020, 0.0002)]
        # 8/12 (Louis : l'aile passait à travers les pièces) : un bout d'aile au-dessus du trésor est relevé au-dessus du tas
        T = [t_ if math.hypot(t_[0], t_[1]) > 0.0050 else (t_[0], t_[1], max(t_[2], 0.0102)) for t_ in T]
        for k, t_ in enumerate(T):
            mid = ((E[0] + t_[0]) / 2, (E[1] + t_[1]) / 2, (E[2] + t_[2]) / 2 + 0.0004)
            tube(f'doigt{s_}{k}_sombre', [E, mid, t_], [0.00022, 0.00016, 0.00005], 2)
        pique(f'griffeaile{s_}_or', (E[0], E[1], E[2] - 0.0001), (E[0], E[1], E[2] + 0.0008), 0.00016)
        me = bpy.data.meshes.new(f'aile{s_}'); bm = bmesh.new()
        vE, vS = bm.verts.new(E), bm.verts.new(S); vT = [bm.verts.new(t_) for t_ in T]
        for A_, B_ in ((vT[0], vT[1]), (vT[1], vT[2]), (vT[2], vS)):
            m = bm.verts.new(((A_.co.x + B_.co.x + vE.co.x) / 3 - 0.0003 * f[0], (A_.co.y + B_.co.y + vE.co.y) / 3 - 0.0003 * f[1], (A_.co.z + B_.co.z + vE.co.z) / 3 - 0.0003))
            for tri in ((vE, A_, m), (A_, B_, m), (B_, vE, m)):
                bm.faces.new(tri if s_ > 0 else tri[::-1])
        bm.to_mesh(me); ob = bpy.data.objects.new(f'membrane{s_}_corps', me); bpy.context.collection.objects.link(ob)
        ob.modifiers.new('epaisseur', 'SOLIDIFY').thickness = 0.0002
    # contrôle : aucune partie d'aile dans le trésor (dôme de 3,6 mm de rayon, sommet à 6,8 mm + pièces)
    dedans = 0
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith(('membrane', 'doigt', 'griffeaile')):
            for v in o.data.vertices:
                w = o.matrix_world @ v.co
                r = math.hypot(w.x, w.y)
                if r < 0.0042 and w.z < 0.0037 + 0.0042 * math.sqrt(max(0.0, 1 - (r / 0.0042) ** 2)) + 0.0005:
                    dedans += 1
    print('sommets d aile dans le trésor :', dedans)
    exporter('ame-dragon')


if __name__ == '__main__':
    for fn in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]) or ['ame_dragon']:
        globals()[fn]()
