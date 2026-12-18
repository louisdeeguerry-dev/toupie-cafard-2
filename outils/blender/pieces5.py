# Pièces spécialisées du 10/12 (une seule stat positive) et ressort spirale, modélisées le 10/12 sur le PC de Louis (Blender 5.3).
# Elles avaient des formes génériques provisoires (ETAT.md, « À FAIRE quand le PC de Louis est allumé »).
# Mêmes conventions que toupies.py : mètres, axe vertical Z (exporté en Y), chaque pièce part de z = 0, rôle = suffixe du nom
# (corps = couleur + lueur de la pièce, acier, sombre, or, blanc, oeil = lueur orange, rubis/saphir/emeraude/perle = pierres).
# Gabarits (doivent correspondre à src/topMesh.js) :
#   pointes : h = 22 mm (pivot, chercheuse : forme « clou ») ou 20 mm (rubis : forme « diamant »), Ø ≤ 22 mm en haut ;
#   couronnes : centrées sur z = 0, intérieur ≥ 29 mm de rayon (la base passe dedans), ± 8 mm de haut au plus ;
#   âmes : socle sombre de 3,4 mm (socle()), symbole au-dessus, rayon ≤ 12 mm (le jeu l'agrandit ×1,3) ;
#   ressort spirale : coordonnées du LANCEUR (axe du manche = z, de 0 à 75 mm), basculé comme lanceur_manche.
# Lancer :
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/pieces5.py -- couronne_amulettes ...
#   (sans argument : toutes)
import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, objet_actif, cylindre, tore, exporter, socle, courbe, piece_moletee  # noqa: E402
from ames2 import tube, pique  # noqa: E402


def boite(nom, loc, dims, rot=(0.0, 0.0, 0.0), biseau=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = objet_actif(nom)
    ob.scale = dims
    ob.rotation_euler = rot
    if biseau:
        bv = ob.modifiers.new('biseau', 'BEVEL'); bv.width = biseau; bv.segments = 2
    return ob


def boule(nom, r, loc, ech=(1, 1, 1), seg=16, anneaux=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=anneaux, radius=r, location=loc)
    ob = objet_actif(nom)
    ob.scale = ech
    lisser(ob, 80)
    return ob


def joindre(objs, nom):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    ob = bpy.context.object
    ob.name = nom
    return ob


def appliquer_modifs(ob):
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


# ================================================================ COURONNES
# ---------------------------------------------------------------- Couronne à amulettes (Veine + ; Équilibre −, Endurance −)
# Un jonc de cuivre vert-de-gris (corps) tout autour, d'où pendent 12 breloques porte-bonheur au bout de petits anneaux dorés :
# trèfles à quatre feuilles (émeraude), fers à cheval (or), œils bleus « nazar » (saphir + blanc), cœurs (rubis), pièces trouées.
# Elles ballottent (Équilibre −) et brassent l'air (Endurance −) : on les voit pendre en dehors de la couronne.
def trefle(nom, x, y, z, a):
    """Trèfle à 4 feuilles en cœur (chaque feuille = 2 lobes), tige courbe ; à plat dans le plan tangent (normale = rayon a)."""
    objs = []
    t = Vector((-math.sin(a), math.cos(a), 0.0))  # tangente : « horizontale » de la breloque
    up = Vector((0.0, 0.0, 1.0))
    c = Vector((x, y, z))
    for k in range(4):
        d = (math.pi / 4) + k * math.pi / 2
        u = t * math.cos(d) + up * math.sin(d)
        for s in (-1, 1):
            w = t * math.cos(d + s * 0.55) + up * math.sin(d + s * 0.55)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=0.00062, location=c + u * 0.0007 + w * 0.00045)
            f = bpy.context.object; f.scale = (1, 1, 1)
            objs.append(f)
    ob = joindre(objs, nom)
    bpy.context.view_layer.update()
    # aplatit dans l'épaisseur (direction radiale)
    n = Vector((math.cos(a), math.sin(a), 0.0))
    for v in ob.data.vertices:
        p = ob.matrix_world @ v.co
        dp = (p - c).dot(n)
        v.co = ob.matrix_world.inverted() @ (p - n * dp * 0.7)
    lisser(ob, 80)
    tube(nom.replace('_emeraude', 'tige_emeraude'), [c - up * 0.0004, c - up * 0.0012 + t * 0.0003, c - up * 0.0018 + t * 0.0009], [0.00018, 0.00016, 0.00012], 2)
    return ob


def fer_mini(nom, x, y, z, a):
    """Fer à cheval en U ouvert vers le bas, branches droites, bouts évasés, 6 trous ; monté sur un repère vide (plan tangent)."""
    racine = bpy.data.objects.new(nom.replace('_or', '_repere'), None)
    bpy.context.collection.objects.link(racine)
    racine.location = (x, y, z); racine.rotation_euler = (0, 0, a + math.pi / 2)
    pts = [(0.0013, 0.0, -0.0012)] + [(0.0013 * math.cos(math.pi * i / 24), 0.0, 0.0004 + 0.0013 * math.sin(math.pi * i / 24)) for i in range(25)] + [(-0.0013, 0.0, -0.0012)]
    ob = courbe(nom, pts, 0.00042)
    ob.scale = (1, 1.6, 1)
    enfants = [ob]
    for s_ in (-1, 1):
        enfants.append(boite(f'crampon{nom}{s_}_or', (s_ * 0.0014, 0, -0.0013), (0.0009, 0.0009, 0.0004)))
    for k, (u, v) in enumerate(((0.0013, -0.0006), (0.00125, 0.0002), (0.0009, 0.0011), (-0.0013, -0.0006), (-0.00125, 0.0002), (-0.0009, 0.0011))):
        enfants.append(boule(f'trou{nom}{k}_sombre', 0.00018, (u * 1.03, -0.00045, v + 0.0004), seg=6, anneaux=4))
    for o in enfants:
        o.parent = racine
    return ob


def breloque_disque(nom, x, y, z, a, couches):
    """Disques concentriques en relief, à plat dans le plan tangent (œil nazar, pièce)."""
    for k, (r, e, dy, role) in enumerate(couches):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=e, location=(x + dy * math.cos(a), y + dy * math.sin(a), z),
                                            rotation=(math.pi / 2, 0, a + math.pi / 2))
        lisser(objet_actif(f'{nom}{k}_{role}'), 50)


def couronne_amulettes():
    vider()
    # jonc torsadé : 2 brins enroulés (on voit la torsade) + flasque sombre qui le visse à la base
    revolution('flasque_sombre', [(0.0292, -0.0018), (0.0318, -0.0018), (0.0318, 0.0018), (0.0292, 0.0018)], pas=96)
    for b in range(2):
        pts = []
        for i in range(241):
            t = i / 240 * 2 * math.pi
            ph = t * 18 + b * math.pi
            r = 0.0345 + 0.0012 * math.cos(ph)
            pts.append((r * math.cos(t), r * math.sin(t), 0.0012 * math.sin(ph)))
        courbe(f'brin{b}_corps', pts, 0.0013, ferme=True)
    tore('filet_or', 0.0345, 0.0005, -0.0020, 128, 6)
    # v3 (critique) : 6 breloques seulement, régulières, 2× plus grandes, attache courte, posées EN DEHORS du jonc (visibles du dessus)
    K = 2.0
    for i in range(6):
        a = i * math.pi / 3 + math.pi / 6
        R = 0.0365
        x, y = R * math.cos(a), R * math.sin(a)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.0010, minor_radius=0.00032, major_segments=16, minor_segments=6,
                                         location=(x, y, -0.0021), rotation=(math.pi / 2, 0, a + math.pi / 2))
        objet_actif(f'attache{i}_or')
        R2 = 0.0405
        bx, by, bz = R2 * math.cos(a), R2 * math.sin(a), -0.0050
        avant = set(bpy.data.objects)
        typ = i
        if typ == 0:
            trefle(f'trefle{i}_emeraude', bx, by, bz, a)
        elif typ == 1:
            fer_mini(f'fer{i}_or', bx, by, bz, a)
        elif typ == 2:  # œil nazar : bleu foncé, blanc, bleu clair, pupille — en relief
            breloque_disque(f'nazar{i}_', bx, by, bz, a, ((0.0019, 0.0005, 0.0, 'saphir'), (0.00135, 0.0005, 0.00025, 'blanc'), (0.0009, 0.0005, 0.0005, 'corps'), (0.00045, 0.0005, 0.00075, 'sombre')))
        elif typ == 3:  # cœur lisse et plat : 2 sphères + cône écrasé
            objs = []
            t = Vector((-math.sin(a), math.cos(a), 0.0))
            for s in (-1, 1):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=0.0009, location=Vector((bx, by, bz + 0.0004)) + t * s * 0.0007)
                objs.append(bpy.context.object)
            bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.00145, radius2=0, depth=0.0020, location=(bx, by, bz - 0.0005), rotation=(math.pi, 0, 0))
            objs.append(bpy.context.object)
            c = joindre(objs, f'coeur{i}_rubis')
            bpy.context.view_layer.update()
            n = Vector((math.cos(a), math.sin(a), 0.0))
            for v in c.data.vertices:
                p = c.matrix_world @ v.co
                dp = (p - Vector((bx, by, bz))).dot(n)
                v.co = c.matrix_world.inverted() @ (p - n * dp * 0.55)
            lisser(c, 80)
        elif typ == 4:  # pièce trouée (sapèque) avec listel
            breloque_disque(f'sapeque{i}_', bx, by, bz, a, ((0.0018, 0.0005, 0.0, 'or'),))
            boite(f'trou{i}_sombre', (bx + 0.0002 * math.cos(a), by + 0.0002 * math.sin(a), bz), (0.0007, 0.0007, 0.0007), (0, 0, a))
        else:  # dé porte-bonheur
            boite(f'de{i}_blanc', (bx, by, bz), (0.0024, 0.0024, 0.0024), (0.35, 0.25, a), biseau=0.0005)
            for k, (u, v) in enumerate(((0, 0), (0.0007, 0.0007), (-0.0007, -0.0007))):
                boule(f'point{i}_{k}_sombre', 0.00028, (bx + 0.00125 * math.cos(a) + u * -math.sin(a), by + 0.00125 * math.sin(a) + u * math.cos(a), bz + v), seg=8, anneaux=4)
        c = Vector((bx, by, bz))
        for o in [o for o in set(bpy.data.objects) - avant if o.parent is None]:
            o.location = c + (o.location - c) * K
            o.scale = tuple(v * K for v in o.scale)
        tube(f'maillon{i}_or', [(x, y, -0.0024), ((x + bx) / 2, (y + by) / 2, -0.0026), (bx, by, bz + 0.0020 * K)], [0.00030, 0.00030, 0.00030], 2)
    exporter('couronne-amulettes')


def ecusson(nom, x, y, z, a, l=0.0030, h=0.0036, ep=0.0006):
    """Blason (dessus plat, pointe en bas) posé à plat sur la face extérieure, tourné vers l'angle a."""
    prof = [(-l / 2, h / 2), (l / 2, h / 2), (l / 2, 0.0)] + [(l / 2 * math.cos(t), -h / 2 * math.sin(t) * 1.0) for t in [i * math.pi / 2 / 6 for i in range(1, 6)]] + [(0.0, -h / 2)]
    prof += [(-u, v) for u, v in reversed(prof[2:-1])]
    bm = bmesh.new()
    av = [bm.verts.new((0.0, u, v)) for u, v in prof]
    ar = [bm.verts.new((ep, u, v)) for u, v in prof]
    bm.faces.new(av); bm.faces.new(list(reversed(ar)))
    for i in range(len(prof)):
        j = (i + 1) % len(prof)
        bm.faces.new((av[i], av[j], ar[j], ar[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(ob)
    ob.location = (x, y, z); ob.rotation_euler = (0, -0.12, a)
    bv = ob.modifiers.new('biseau', 'BEVEL'); bv.width = 0.00025; bv.segments = 2
    return ob


def couronne_rempart():
    vider()
    revolution('anneau_sombre', [(0.0292, -0.0060), (0.0332, -0.0060), (0.0332, 0.0060), (0.0292, 0.0060)], pas=96)
    n = 16
    R = 0.0355
    for i in range(n):
        a = i * 2 * math.pi / n
        # plaque légèrement inclinée vers l'extérieur (talus), biseautée, jointives (joint sombre derrière : l'anneau)
        boite(f'plaque{i}_corps', (R * math.cos(a), R * math.sin(a), 0.0005), (0.0040, 0.0142, 0.0130), (0, -0.12, a), biseau=0.0005)
        for k, dz in enumerate((-0.0045, 0.0045)):  # rivets
            for s in (-1, 1):
                rx = (R + 0.0024) * math.cos(a) - s * 0.0052 * math.sin(a)
                ry = (R + 0.0024) * math.sin(a) + s * 0.0052 * math.cos(a)
                boule(f'rivet{i}_{k}_{s}_acier', 0.00065, (rx, ry, dz + 0.0005), seg=10, anneaux=5)
        if i % 2 == 0:  # v3 : écusson 2× plus grand, une plaque sur deux
            ecusson(f'ecusson{i}_or', (R + 0.0026) * math.cos(a), (R + 0.0026) * math.sin(a), 0.0004, a, l=0.0058, h=0.0068, ep=0.0007)
        else:  # merlon régulier : un sur deux plaques, tous à la même hauteur
            boite(f'merlon{i}_corps', ((R - 0.0006) * math.cos(a), (R - 0.0006) * math.sin(a), 0.0094), (0.0040, 0.0120, 0.0050), (0, -0.12, a), biseau=0.0004)
    # corniche fine sous les créneaux, chemin de ronde sombre
    revolution('corniche_sombre', [(0.0292, 0.0064), (0.0386, 0.0064), (0.0390, 0.0068), (0.0386, 0.0072), (0.0292, 0.0072)], pas=96)
    tore('liseré_or', 0.0378, 0.0006, -0.0062, 128, 6)
    exporter('couronne-rempart')


def couronne_cerceau():
    vider()
    # v3 : moyeu plus haut que le cerceau → les rayons descendent en cône (on voit qu'ils sont tendus)
    revolution('moyeu_corps', [(0.0292, -0.0010), (0.0330, -0.0010), (0.0338, 0.0002), (0.0338, 0.0030), (0.0330, 0.0042), (0.0292, 0.0042)], pas=96)
    Rh = 0.0540
    prof = [(Rh + 0.0012 * math.cos(k / 24 * 2 * math.pi), -0.0016 + 0.0016 * math.sin(k / 24 * 2 * math.pi)) for k in range(24)]
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0.0, z)) for r, z in prof]
    for a_, b_ in zip(vs, vs[1:] + vs[:1]):
        bm.edges.new((a_, b_))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=160, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    me = bpy.data.meshes.new('cerceau_corps'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('cerceau_corps', me); bpy.context.collection.objects.link(ob); lisser(ob, 80)
    for i in range(8):
        a = i * math.pi / 4
        for s in (-1, 1):  # rayons doubles croisés, 2,5× plus épais qu'en v1
            p0 = Vector((0.0338 * math.cos(a + s * 0.06), 0.0338 * math.sin(a + s * 0.06), 0.0016 + s * 0.0010))
            p1 = Vector(((Rh - 0.0011) * math.cos(a - s * 0.03), (Rh - 0.0011) * math.sin(a - s * 0.03), -0.0016))
            tube(f'rayon{i}{s}_acier', [p0, (p0 + p1) / 2, p1], [0.0007, 0.0007, 0.0007], 2)
            # tendeur doré au milieu de chaque rayon
            m = (p0 + p1) / 2
            d = (p1 - p0).normalized()
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.0011, depth=0.0034, location=m)
            t = objet_actif(f'tendeur{i}{s}_or'); t.rotation_mode = 'QUATERNION'; t.rotation_quaternion = d.to_track_quat('Z', 'Y'); lisser(t, 50)
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.0019, depth=0.0040, location=(Rh * math.cos(a), Rh * math.sin(a), -0.0016),
                                            rotation=(math.pi / 2, 0, a + math.pi / 2))
        lisser(objet_actif(f'manchon{i}_or'), 50)
    exporter('couronne-cerceau')


# ================================================================ POINTES (z = 0 touche le bureau)
# ---------------------------------------------------------------- Pointe pivot (Combo + ; Équilibre −, Précision −) — h 22 mm
# Une pointe montée sur ROTULE : la tige d'acier (et sa bille de bout) pivote dans une cardan à deux anneaux dorés, sous une
# platine corail (corps). Elle « vire sec » d'un cafard à l'autre… et tangue (Équilibre −).
def pointe_pivot():
    """v3 (critique : cardan illisible, tige en quille) : tige droite effilée, rotule bien dégagée, DEUX anneaux complets
    orthogonaux nettement séparés (axes-pivots visibles), fourche fine, flèche courbe sur le DESSUS de la platine."""
    vider()
    revolution('tige_acier', [(0.0, 0.0), (0.0004, 0.0003), (0.0016, 0.0040), (0.0019, 0.0080), (0.0019, 0.0118), (0.0, 0.0120)], pas=32)
    zc = 0.0130
    boule('rotule_acier', 0.0026, (0, 0, zc), seg=24, anneaux=12)
    tore('cardan1_or', 0.0046, 0.00055, zc, 48, 8).rotation_euler = (math.pi / 2, 0, 0)      # anneau intérieur (axe X)
    tore('cardan2_or', 0.0062, 0.00055, zc, 48, 8).rotation_euler = (0, math.pi / 2, 0)      # anneau extérieur (axe Y)
    for s in (-1, 1):  # axes : rotule → anneau intérieur (sur X), anneau intérieur → extérieur (sur Y)
        cylindre(f'axeA{s}_sombre', 0.00045, 0.0022, s * 0.0036, 0, zc, 10).rotation_euler = (0, math.pi / 2, 0)
        cylindre(f'axeB{s}_sombre', 0.00045, 0.0020, 0, s * 0.0054, zc, 10).rotation_euler = (math.pi / 2, 0, 0)
        boule(f'pivotB{s}_acier', 0.0007, (0, s * 0.0062, zc), seg=10, anneaux=6)
    # fourche fine : deux bras qui tiennent l'anneau extérieur par ses pivots
    for s in (-1, 1):
        tube(f'fourche{s}_sombre', [(0, s * 0.0068, zc), (0, s * 0.0072, zc + 0.0040), (0, s * 0.0060, 0.0194)], [0.00055, 0.00055, 0.0007], 2)
    revolution('platine_corps', [(0.0, 0.0192), (0.0060, 0.0192), (0.0090, 0.0198), (0.0098, 0.0206), (0.0098, 0.0214), (0.0090, 0.0220), (0.0, 0.0220)], pas=48)
    # flèche courbe dorée sur le dessus (« vire sec »)
    # 18/12 (emboîtement) : la flèche passe sur la TRANCHE de la platine (avant : sur le dessus, sous la base qui s'y pose)
    pts = [(0.0102 * math.cos(t), 0.0102 * math.sin(t), 0.0210) for t in [0.2 + i * 1.35 * math.pi / 30 for i in range(31)]]
    courbe('fleche_or', pts, 0.00045)
    t1 = 0.2 + 1.35 * math.pi
    pique('pointefleche_or', (0.0102 * math.cos(t1), 0.0102 * math.sin(t1), 0.0210), (0.0102 * math.cos(t1 + 0.35), 0.0102 * math.sin(t1 + 0.35), 0.0210), 0.0012, 3)
    bpy.data.objects['pointefleche_or'].scale = (1, 1, 1)
    exporter('pointe-pivot')


def pointe_rubis():
    vider()
    # v3 : rubis plus gros et plus pointu, chaton fin, 4 grosses griffes ; platine plus petite, côtes de Genève en arcs, biseau
    gemme = revolution('pierre_corps', [(0.0, 0.0), (0.0036, 0.0040), (0.0044, 0.0052), (0.0044, 0.0057), (0.0030, 0.0072), (0.0, 0.0073)], pas=10)
    for p in gemme.data.polygons:
        p.use_smooth = False
    gemme.modifiers.clear()
    revolution('chaton_or', [(0.0028, 0.0070), (0.0042, 0.0062), (0.0047, 0.0068), (0.0040, 0.0082), (0.0014, 0.0088), (0.0, 0.0088), (0.0, 0.0072)], pas=32)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        pique(f'griffe{k}_or', (0.0046 * math.cos(a), 0.0046 * math.sin(a), 0.0068), (0.0042 * math.cos(a), 0.0042 * math.sin(a), 0.0050), 0.0009, 6)
    revolution('tige_acier', [(0.0, 0.0086), (0.0011, 0.0088), (0.0009, 0.0115), (0.0011, 0.0140), (0.0018, 0.0160), (0.0, 0.0162)], pas=32)
    revolution('rubisperce_rubis', [(0.0005, 0.0118), (0.0017, 0.0120), (0.0019, 0.0125), (0.0013, 0.0131), (0.0005, 0.0131)], pas=24)  # rubis percé
    revolution('platine_acier', [(0.0, 0.0158), (0.0040, 0.0158), (0.0080, 0.0170), (0.0088, 0.0178), (0.0090, 0.0192), (0.0086, 0.0200), (0.0, 0.0200)], pas=64)
    for k in range(4):  # côtes de Genève : arcs gravés concentriques décalés
        rr = 0.0030 + k * 0.0014
        pts = [(rr * math.cos(t) - 0.0030, rr * math.sin(t), 0.01985) for t in [-0.9 + i * 1.8 / 20 for i in range(21)]]  # 18/12 : gravées (à fleur), plus en relief sous la base
        courbe(f'cote{k}_sombre', pts, 0.00014)
    for k in range(3):
        a = k * 2 * math.pi / 3 + 0.3
        revolution(f'palier{k}_or', [(0.0, 0.0194), (0.0011, 0.0194), (0.0011, 0.0199), (0.0, 0.0199)], pas=16).location = (0.0070 * math.cos(a), 0.0070 * math.sin(a), 0)  # 18/12 : serti à fleur
        boule(f'rubispalier{k}_rubis', 0.0006, (0.0070 * math.cos(a), 0.0070 * math.sin(a), 0.0196), seg=10, anneaux=6)
        bpy.data.objects[f'rubispalier{k}_rubis'].scale = (1, 1, 0.5)
        cylindre(f'vis{k}_saphir', 0.0008, 0.0005, 0.0070 * math.cos(a + 1.05), 0.0070 * math.sin(a + 1.05), 0.0197, 12)
    exporter('pointe-rubis')


def pointe_chercheuse():
    """v3 (critique : « ballon / radis ») : torpille tournée lisse qui s'effile vers UN bec d'aigle recourbé vers l'avant,
    4 ailettes identiques à 90° soudées à fleur, une grande lentille chercheuse lumineuse + 2 petites."""
    vider()
    revolution('fuseau_corps', [(0.0, 0.0030), (0.0012, 0.0034), (0.0030, 0.0058), (0.0044, 0.0095), (0.0050, 0.0140), (0.0048, 0.0175), (0.0, 0.0177)], pas=48)
    tore('bague_or', 0.0047, 0.00045, 0.0160, 48, 6)
    # bec d'aigle : massif, recourbé vers l'avant (+x), pointe qui touche le sol
    tube('bec_sombre', [(0.0, 0.0, 0.0050), (0.0010, 0.0, 0.0036), (0.0022, 0.0, 0.0018), (0.0018, 0.0, 0.0004), (0.0008, 0.0, 0.0)],
         [0.0024, 0.0018, 0.0012, 0.0006, 0.0001], 3)
    bpy.data.objects['bec_sombre'].scale = (1, 0.75, 1)
    boule('narine_acier', 0.0004, (0.0016, 0.0013, 0.0040), seg=8, anneaux=4)
    for k in range(4):  # ailettes identiques, en flèche, posées sur le fuseau (bord d'attaque incliné)
        a = k * math.pi / 2 + math.pi / 4
        me = bpy.data.meshes.new(f'ailette{k}')
        bm = bmesh.new()
        P = [(0.0044, 0.0102), (0.0088, 0.0142), (0.0088, 0.0160), (0.0048, 0.0166)]
        v = [bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in P]
        bm.faces.new(v)
        bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new(f'ailette{k}_sombre', me); bpy.context.collection.objects.link(ob)
        so = ob.modifiers.new('ep', 'SOLIDIFY'); so.thickness = 0.0008; so.offset = 0
    # lentille chercheuse (grande, côté bec) + 2 petites
    for k, (a, z, r) in enumerate(((0.0, 0.0105, 0.0019), (0.75, 0.0118, 0.0009), (-0.75, 0.0118, 0.0009))):
        rr = 0.0047 if k == 0 else 0.0049
        boule(f'lentille{k}_oeil', r, (rr * math.cos(a), rr * math.sin(a), z), (0.55, 1, 1), seg=16, anneaux=8).rotation_euler = (0, 0, a)
        tore(f'serti{k}_or', r * 1.05, 0.00028, z, 20, 5).location = ((rr - 0.0002) * math.cos(a), (rr - 0.0002) * math.sin(a), z)
        bpy.data.objects[f'serti{k}_or'].rotation_euler = (0, math.pi / 2, a)
    revolution('collier_sombre', [(0.0, 0.0174), (0.0048, 0.0174), (0.0058, 0.0182), (0.0090, 0.0200), (0.0092, 0.0212), (0.0086, 0.0220), (0.0, 0.0220)], pas=48)
    tore('jonc_or', 0.0091, 0.0005, 0.0206, 64, 6)
    exporter('pointe-chercheuse')


# ================================================================ ÂMES (socle sombre de 3,4 mm, symbole au-dessus)
# ---------------------------------------------------------------- Pépite d'or (Chance +) : une grosse pépite brute (corps) et deux éclats
def pepite(nom, r, loc, graine, ech=(1, 1, 1)):
    rnd = random.Random(graine)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=loc)
    ob = objet_actif(nom)
    ob.scale = ech
    from mathutils import noise
    o = Vector((rnd.uniform(0, 50), rnd.uniform(0, 50), rnd.uniform(0, 50)))
    for v in ob.data.vertices:
        d = v.co.normalized()
        k = 1.0 + 0.38 * noise.noise(d * 1.1 + o) + 0.16 * noise.noise(d * 4.2 + o * 2) + 0.05 * noise.noise(d * 11 + o * 3)
        v.co = v.co * max(0.55, k)
    lisser(ob, 38)  # arêtes vives : une pépite brute, pas un galet
    return ob


def ame_pepite():
    vider(); socle()
    # v3 : 20 % plus petite, plus plate et anguleuse ; quartz en prismes hexagonaux saillants ; éclat posé À CÔTÉ
    pepite('pepite_corps', 0.0046, (0, 0, 0.0070), 3, (1.3, 1.0, 0.62))
    for ob in [bpy.data.objects['pepite_corps']]:
        for p in ob.data.polygons:
            p.use_smooth = False
        ob.modifiers.clear()
    pepite('eclat1_corps', 0.0015, (0.0072, 0.0034, 0.0044), 8, (1.2, 1, 0.7))
    pepite('eclat2_corps', 0.0011, (-0.0066, -0.0046, 0.0042), 11, (1.2, 1, 0.7))
    for k, (x, y, z, ry, rz) in enumerate(((0.0018, -0.0030, 0.0090, 0.5, 0.3), (-0.0034, 0.0016, 0.0094, -0.6, 2.0), (0.0040, 0.0020, 0.0084, 0.3, -1.0))):
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0007, depth=0.0034, location=(x, y, z))
        q = objet_actif(f'quartz{k}_blanc'); q.rotation_euler = (ry, 0.4, rz)
        pique(f'quartzbout{k}_blanc', (0, 0, 0), (0, 0, 0.0009), 0.0007, 6).parent = q
        bpy.data.objects[f'quartzbout{k}_blanc'].location = (0, 0, 0.00215)
    for k in range(10):
        a = k * 0.62
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0005, location=(0.0070 * math.cos(a + 3), 0.0070 * math.sin(a + 3), 0.0037))
        objet_actif(f'grain{k}_or')
    exporter('ame-pepite')


def ame_enclume():
    """v3 (critique) : silhouette classique (table plate, taille pincée, 4 pieds évasés, bigorne longue et pointue) ;
    marteau à panne couché sur le socle, appuyé contre un pied ; fer chauffé au rouge plié sur la bigorne."""
    vider(); socle()
    E = 0.0030
    prof = [(-0.0058, 0.0034), (0.0058, 0.0034), (0.0052, 0.0040), (0.0024, 0.0050), (0.0018, 0.0068), (0.0040, 0.0080),
            (0.0058, 0.0086), (0.0064, 0.0094), (0.0064, 0.0104), (-0.0044, 0.0104), (-0.0048, 0.0086), (-0.0030, 0.0078),
            (-0.0018, 0.0068), (-0.0024, 0.0050), (-0.0052, 0.0040)]
    bm = bmesh.new()
    bas = [bm.verts.new((x, -E, z)) for x, z in prof]
    haut = [bm.verts.new((x, E, z)) for x, z in prof]
    bm.faces.new(bas); bm.faces.new(list(reversed(haut)))
    for i in range(len(prof)):
        j = (i + 1) % len(prof)
        bm.faces.new((bas[i], bas[j], haut[j], haut[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('enclume_corps'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('enclume_corps', me); bpy.context.collection.objects.link(ob)
    for v in ob.data.vertices:
        if 0.0045 < v.co.z < 0.0078:  # taille pincée
            v.co.y *= 0.62
        if v.co.z < 0.0038:  # pieds évasés
            v.co.y *= 1.35
    bv = ob.modifiers.new('biseau', 'BEVEL'); bv.width = 0.0004; bv.segments = 2
    appliquer_modifs(ob)
    lisser(ob, 40)
    tube('bigorne_corps', [(-0.0040, 0, 0.0094), (-0.0072, 0, 0.0095), (-0.0100, 0, 0.0091), (-0.0124, 0, 0.0084)], [0.0026, 0.0019, 0.0010, 0.0001], 3)
    boite('table_acier', (0.0010, 0, 0.0105), (0.0106, 0.0060, 0.0004), biseau=0.0001)
    boite('trou_sombre', (0.0046, 0, 0.0107), (0.0011, 0.0011, 0.0002))
    # fer chauffé au rouge plié sur la bigorne (lumineux)
    tube('fer_oeil', [(-0.0090, -0.0030, 0.0070), (-0.0088, -0.0012, 0.0112), (-0.0088, 0.0012, 0.0112), (-0.0090, 0.0030, 0.0072)], [0.0006] * 4, 2)
    # marteau couché sur le socle, manche appuyé contre un pied
    tube('manche_sombre', [(0.0030, 0.0090, 0.0040), (0.0045, 0.0060, 0.0042), (0.0060, 0.0030, 0.0046)], [0.00045] * 3, 2)
    boite('tete_acier', (0.0026, 0.0094, 0.0046), (0.0036, 0.0016, 0.0016), (0, 0, -0.75), biseau=0.0002)
    pique('panne_acier', (0.0012, 0.0104, 0.0046), (0.0004, 0.0112, 0.0046), 0.0008, 4)
    exporter('ame-enclume')


def ame_araignee():
    vider(); socle()
    # toile tendue au-dessus du creux du socle, amarrée sur son rebord (v3 : 12 rayons, vraie spirale, rien ne traverse le rebord)
    zt, RT = 0.0040, 0.0098
    zr = lambda r: zt + 0.0006 * r / RT  # la toile remonte doucement vers le rebord (dessus du rebord : 4,2 mm)
    for k in range(12):
        a = k * math.pi / 6
        tube(f'fil{k}_blanc', [(0, 0, zt), (0.0050 * math.cos(a), 0.0050 * math.sin(a), zr(0.0050)), (RT * math.cos(a), RT * math.sin(a), zr(RT))], [0.00014] * 3, 1)
    pts = []
    for i in range(int(3.3 * 48) + 1):
        t = i / 48
        a = t * 2 * math.pi
        r = 0.0018 + 0.0018 * t
        pts.append((r * math.cos(a), r * math.sin(a), zr(r) + 0.00005))
    courbe('spirale_blanc', pts, 0.00011)
    # corps : abdomen (corps, plaques rivetées) + céphalothorax, 8 yeux lumineux
    zc = 0.0068
    boule('abdomen_corps', 0.0040, (-0.0036, 0, zc + 0.0008), (1.2, 1.0, 0.85), seg=24, anneaux=12)
    for k in range(3):  # bandes de l'abdomen (segments d'acier)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.0040 * (0.95 - 0.12 * abs(k - 1)), minor_radius=0.00028, major_segments=32, minor_segments=6,
                                         location=(-0.0036 - 0.0018 + k * 0.0018, 0, zc + 0.0008), rotation=(0, math.pi / 2, 0))
        t = objet_actif(f'bande{k}_acier'); t.scale = (0.85, 1.0, 1.2)
    boule('thorax_sombre', 0.0026, (0.0012, 0, zc), (1.1, 1.0, 0.75), seg=20, anneaux=10)
    for k, (dy, dz, r) in enumerate(((-0.0008, 0.0008, 0.00045), (0.0008, 0.0008, 0.00045), (-0.0013, 0.0004, 0.0003), (0.0013, 0.0004, 0.0003),
                                     (-0.0004, 0.0012, 0.00028), (0.0004, 0.0012, 0.00028), (-0.0016, -0.0001, 0.00022), (0.0016, -0.0001, 0.00022))):
        boule(f'oeil{k}_oeil', r, (0.0036, dy, zc + dz), seg=8, anneaux=6)
    for s in (-1, 1):  # chélicères
        pique(f'croc{s}_acier', (0.0036, s * 0.0006, zc - 0.0006), (0.0044, s * 0.0003, zc - 0.0020), 0.00045, 6)
    # 8 pattes articulées (acier), genoux dorés
    for s in (-1, 1):
        for k in range(4):
            a = (-0.9 + k * 0.6)  # orientation dans le plan
            h0 = Vector((0.0012 + 0.0008 * (1.5 - k) * 0.6, s * 0.0016, zc))
            dirp = Vector((math.sin(a) * 0.8, s * math.cos(a) * 1.0, 0)).normalized()
            genou = h0 + dirp * 0.0040 + Vector((0, 0, 0.0036))
            pied = h0 + dirp * 0.0088
            if pied.xy.length > 0.0094:
                pied = h0 + dirp * 0.0088 * (0.0094 / pied.xy.length)
            pied.z = zr(pied.xy.length) + 0.0001  # posé SUR la toile
            tube(f'cuisse{s}{k}_acier', [h0, (h0 + genou) / 2 + Vector((0, 0, 0.0008)), genou], [0.00048, 0.00042, 0.00036], 2)
            tube(f'tibia{s}{k}_acier', [genou, (genou + pied) / 2 + dirp * 0.0008, pied], [0.00034, 0.00026, 0.00012], 2)
            boule(f'genou{s}{k}_or', 0.00048, tuple(genou), seg=10, anneaux=6)
    # fil de soie qui monte de la filière (on voit qu'elle tisse)
    # fil d'amarrage qui sort des filières (bout de l'abdomen) et rejoint la toile, avec une goutte de soie
    tube('soie_blanc', [(-0.0083, 0, zc + 0.0004), (-0.0090, 0.0004, zc - 0.0010), (-0.0094, 0.0006, zr(0.0094) + 0.0002)], [0.00013, 0.00011, 0.0001], 1)
    boule('goutte_blanc', 0.00035, (-0.0086, 0.0002, zc - 0.0002), seg=10, anneaux=6)
    exporter('ame-araignee')


# ================================================================ RESSORT SPIRALE (lanceur)
# 10/12 (Louis) : changer son look ET qu'une fois monté il ne traverse AUCUNE autre pièce, avec tous les engrenages.
# Place libre mesurée (src/lanceurMesh.js, repère du lanceur, axe du manche = z, manche Ø 11 mm à y = HY) :
#   - le pied (colonne Ø 8,4-12 mm, collier Ø 14 mm) est à z = 14…28 mm selon l'engrenage (+ 7 mm), son pignon (r 11 mm,
#     dessus à 9,8 mm sous l'axe) jusqu'à z = 40 mm avec le grand engrenage → le ressort commence APRÈS (z ≥ 41 mm) au ras de
#     l'axe, ou reste assez petit (rayon + fil < 9,6 mm) au-dessus du pignon ;
#   - les voyants dépassent jusqu'à 6,5 mm au-dessus de l'axe, les bagues de prise à 6,2 mm → rayon intérieur ≥ 7,3 mm ;
#   - la butée dorée (Ø 15,2 mm) est à z = 71…75 mm ; la charge comprime le ressort VERS la butée (scale.z, lanceurMesh.js).
# Forme : un vrai ressort en VOLUTE (ruban d'acier enroulé en spirale conique, les spires rentrent les unes dans les autres),
# grand bout contre la butée, petit bout vers le pied, terminé par une coupelle dorée côté butée et un crochet côté pied.
def ressort_spirale():
    vider()
    z0, z1 = 0.0365, 0.0700        # de la pointe (petit bout) à la grande spire
    r0, r1 = 0.0076, 0.0125        # rayon du ruban : petit bout (au-dessus des voyants), grand bout
    tours, larg, ep = 6.0, 0.0047, 0.00055  # v3 : les spires se chevauchent un peu (volute), sans faire un cône plein
    n = int(tours * 48)
    bm = bmesh.new()
    rang = []
    for k in range(n + 1):
        s = k / n
        a = s * tours * 2 * math.pi
        r = r0 + (r1 - r0) * s
        zc = z0 + (z1 - z0) * s
        # le ruban suit la pente du cône (chaque spire chevauche la précédente) : bord avant plus petit que le bord arrière
        pente = (r1 - r0) / (z1 - z0) * 1.1
        pts = []
        for (dz, dr) in ((-larg / 2, -larg / 2 * pente), (larg / 2, larg / 2 * pente)):
            for e in (-ep / 2, ep / 2):
                rr = r + dr + e
                pts.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), zc + dz)))
        rang.append(pts)  # [avant-int, avant-ext, arrière-int, arrière-ext]
    for k in range(n):
        A, B = rang[k], rang[k + 1]
        for i, j in ((0, 1), (1, 3), (3, 2), (2, 0)):
            bm.faces.new((A[i], A[j], B[j], B[i]))
    bm.faces.new((rang[0][0], rang[0][2], rang[0][3], rang[0][1]))
    bm.faces.new((rang[-1][0], rang[-1][1], rang[-1][3], rang[-1][2]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('volute_corps'); bm.to_mesh(me); bm.free()
    vol = bpy.data.objects.new('volute_corps', me); bpy.context.collection.objects.link(vol)
    lisser(vol, 50)
    # liseré d'acier poli sur le bord de chaque spire (l'arête qu'on voit briller)
    pts = []
    for k in range(n + 1):
        s = k / n
        a = s * tours * 2 * math.pi
        r = r0 + (r1 - r0) * s + (larg / 2) * (r1 - r0) / (z1 - z0) * 1.1
        pts.append((r * math.cos(a), r * math.sin(a), z0 + (z1 - z0) * s + larg / 2))
    courbe('arete_acier', pts, 0.00028)
    # coupelle dorée contre la butée (anneau creux : il glisse autour de la butée Ø 15,2 mm sans la traverser)
    revolution('coupelle_or', [(0.0082, 0.0727), (0.0136, 0.0727), (0.0142, 0.0733), (0.0136, 0.0741), (0.0082, 0.0741)], pas=64)  # v3 : décollée de la dernière spire (plus de z-fighting)
    for k in range(4):  # rivets de la coupelle
        a = k * math.pi / 2 + math.pi / 4
        boule(f'rivet{k}_acier', 0.00055, (0.0112 * math.cos(a), 0.0112 * math.sin(a), 0.0742), seg=10, anneaux=5)
    # crochet de bout, côté pied : le ruban se replie vers l'avant (sombre)
    a = 0.0
    # v3 : queue de ruban libre, longue et recourbée vers l'extérieur (on voit qu'il vrille), dans le plan du petit bout
    zq = z0 - larg / 2 + 0.0003
    tube('crochet_sombre', [(r0 * math.cos(a), r0 * math.sin(a), zq), ((r0 + 0.0018) * math.cos(a - 0.35), (r0 + 0.0018) * math.sin(a - 0.35), zq),
                            ((r0 + 0.0034) * math.cos(a - 0.15), (r0 + 0.0034) * math.sin(a - 0.15), zq), ((r0 + 0.0036) * math.cos(a + 0.2), (r0 + 0.0036) * math.sin(a + 0.2), zq)],
         [0.00045, 0.0004, 0.00035, 0.0003], 2)
    # couché le long de l'axe de tir (comme lanceur_manche) : axe vertical de Blender → axe « avant » du jeu
    for ob in bpy.data.objects:
        ob.rotation_euler = (math.radians(90), 0, 0)
        ob.location = Vector((ob.location.x, -ob.location.z, ob.location.y)) if ob.location.length else ob.location
    exporter('ressort-spirale')


TOUTES = ['couronne_amulettes', 'couronne_rempart', 'couronne_cerceau', 'pointe_pivot', 'pointe_rubis', 'pointe_chercheuse',
          'ame_pepite', 'ame_enclume', 'ame_araignee', 'ressort_spirale']

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for f in args or TOUTES:
        globals()[f]()
