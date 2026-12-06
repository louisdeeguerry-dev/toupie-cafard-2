# Pièces refaites le 6/12 sur le PC de Louis (Blender 5.3) — liste « À FAIRE PLUS TARD » d'ETAT.md :
#   base_plume        → assets/modeles/base-plume.glb        (avant : base légère + 8 cônes translucides)
#   couronne_tirelire → assets/modeles/couronne-tirelire.glb (avant : tore + boîtes calculés par le jeu)
#   pointe_piece      → assets/modeles/pointe-piece.glb      (avant : cylindre + collier calculés par le jeu)
# (l'Âme dragon v4 est dans ames2.py)
# Mêmes conventions que toupies.py : mètres, axe vertical Z (exporté en Y), rôle = suffixe du nom (corps, acier, sombre, or, blanc, rubis…).
# Lancer :
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/pieces4.py -- base_plume couronne_tirelire pointe_piece
#   (ou, avec bpy en module Python : python outils/blender/pieces4.py base_plume …)
import math
import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, objet_actif, cylindre, tore, exporter, piece_moletee  # noqa: E402


# ---------------------------------------------------------------- Base plume (Élan +, Endurance +, Poids −)
# Ultra-légère, construite comme un volant de badminton : un moyeu d'alu creux, un axe, une jante fine tenue par 5 rayons de
# carbone, et une jupe de 14 vraies plumes qui se chevauchent (on voit qu'elle ne pèse rien et qu'elle « s'envole au moindre choc »).
# Chaque plume a son rachis (tuyau blanc), un étendard bombé aux barbes séparées par endroits, et des coordonnées de texture
# (u = le long de la plume, v = en travers : le motif « plume » du jeu dessine les barbes en chevrons).
def plume(nom, i, a, n):
    import random
    rnd = random.Random(100 + i)
    r0, z0, r1, z1 = 0.0080, 0.0022, 0.0242, 0.0126
    W = 0.0042                       # demi-largeur maximale de l'étendard
    NS, NW = 16, 4                   # subdivisions : le long / en travers
    da = 2 * math.pi / n * 0.18      # la plume « tourne » un peu (bardage en tuiles, comme une turbine)
    P0 = (r0 * math.cos(a), r0 * math.sin(a), z0)
    P1 = (r1 * math.cos(a + da), r1 * math.sin(a + da), z1)
    ax = [P1[k] - P0[k] for k in range(3)]
    Lg = math.sqrt(sum(c * c for c in ax)); ax = [c / Lg for c in ax]
    tg = (-math.sin(a + da / 2), math.cos(a + da / 2), 0.0)                    # largeur : tangente au cercle
    nr = (ax[1] * tg[2] - ax[2] * tg[1], ax[2] * tg[0] - ax[0] * tg[2], ax[0] * tg[1] - ax[1] * tg[0])  # normale (vers l'extérieur)
    if nr[0] * math.cos(a) + nr[1] * math.sin(a) < 0:
        nr = tuple(-c for c in nr)
    roul = math.radians(22)          # roulis : un bord passe sous la plume voisine
    tgr = tuple(tg[k] * math.cos(roul) + nr[k] * math.sin(roul) for k in range(3))
    nrr = tuple(nr[k] * math.cos(roul) - tg[k] * math.sin(roul) for k in range(3))
    # encoches : par endroits, les barbes se séparent (le bord se creuse en V)
    encoches = [(rnd.choice((-1, 1)), 0.4 + rnd.random() * 0.4, 0.03 + rnd.random() * 0.02) for _ in range(2)]

    def demi(s, cote):
        h = W * (0.22 + 0.78 * min(1.0, s / 0.6) ** 0.7)
        if s > 0.6:
            h *= max(0.0, 1 - ((s - 0.6) / 0.4) ** 2.2) ** 0.6  # bout en ogive
        for c, sc, lg in encoches:
            if c == cote and abs(s - sc) < lg:
                h *= 0.75 + 0.25 * abs(s - sc) / lg
        return h

    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    grille = []
    for js in range(NS + 1):
        s = js / NS
        rang = []
        for jw in range(NW + 1):
            w = -1 + 2 * jw / NW
            cote = 1 if w > 0 else -1
            hw = demi(s, cote) * abs(w)
            bomb = -0.0009 * (w * w) + 0.0006 * math.sin(math.pi * s)   # étendard creusé + plume légèrement cambrée
            x = [P0[k] + ax[k] * s * Lg + tgr[k] * hw * cote + nrr[k] * bomb for k in range(3)]
            rang.append((bm.verts.new(x), s, (w + 1) / 2))
        grille.append(rang)
    for js in range(NS):
        for jw in range(NW):
            q = (grille[js][jw], grille[js][jw + 1], grille[js + 1][jw + 1], grille[js + 1][jw])
            f = bm.faces.new([v for v, _, _ in q])
            for lp, (_, s, t) in zip(f.loops, q):
                lp[uv].uv = (s, t)
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(f'{nom}_corps', me)
    bpy.context.collection.objects.link(ob)
    ob.modifiers.new('epaisseur', 'SOLIDIFY').thickness = 0.00025
    lisser(ob, 80)
    # rachis : du calamus planté dans le moyeu jusqu'aux 9/10 de la plume
    from ames2 import tube
    pts = [tuple(P0[k] - ax[k] * 0.0016 for k in range(3))] + [tuple(P0[k] + ax[k] * s * Lg + nrr[k] * (0.0006 * math.sin(math.pi * s) + 0.0001) for k in range(3)) for s in (0.3, 0.6, 0.9)]
    tube(f'{nom}_rachis_blanc', pts, [0.00042, 0.00034, 0.00022, 0.00008], 2)
    return P0, P1


def base_plume():
    vider()
    n = 16
    # moyeu d'alu creux (cloche percée) : la pointe se visse dessous
    revolution('moyeu_acier', [(0.0, 0.0), (0.0060, 0.0), (0.0084, 0.0010), (0.0092, 0.0030), (0.0088, 0.0046), (0.0070, 0.0050), (0.0, 0.0050)])
    for i in range(7):  # trous d'allègement sur le flanc
        a = i * 2 * math.pi / 7
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.0011, depth=0.0004, location=(0.0090 * math.cos(a), 0.0090 * math.sin(a), 0.0026), rotation=(0, math.pi / 2, a))
        objet_actif(f'trou{i}_sombre')
    cylindre('axe_acier', 0.0015, 0.0080, 0, 0, 0.0088, 20)
    revolution('chapeau_acier', [(0.0, 0.0124), (0.0030, 0.0124), (0.0062, 0.0130), (0.0066, 0.0136), (0.0060, 0.0140), (0.0, 0.0140)])
    # jupe de plumes
    bouts = [plume(f'plume{i}', i, i * 2 * math.pi / n, n) for i in range(n)]
    # jante d'alu très fine qui tient le bout des plumes, et 5 rayons de carbone qui la relient au chapeau
    tore('jante_acier', 0.0244, 0.0006, 0.0132, 96, 8)
    from ames2 import tube
    for i in range(5):
        a = i * 2 * math.pi / 5 + 0.2
        tube(f'rayon{i}_sombre', [(0.0060 * math.cos(a), 0.0060 * math.sin(a), 0.0134), (0.0160 * math.cos(a), 0.0160 * math.sin(a), 0.0134), (0.0238 * math.cos(a), 0.0238 * math.sin(a), 0.0133)],
             [0.00042, 0.00036, 0.00034], 2)
    # ligatures : deux tours de fil qui serrent la jupe (rouge près du moyeu, sombre au milieu), et une goutte de colle au bout de chaque plume
    for s, nom, rf in ((0.22, 'fil_rubis', 0.00045), (0.55, 'fil2_sombre', 0.0004)):
        r = 0.0080 + (0.0242 - 0.0080) * s + 0.0006
        z = 0.0022 + (0.0126 - 0.0022) * s + 0.0003
        tore(nom, r, rf, z, 96, 6)
    for i, (P0, P1) in enumerate(bouts):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=0.0006, location=(P1[0] * 0.995, P1[1] * 0.995, 0.0128))
        lisser(objet_actif(f'colle{i}_sombre'), 80)
    exporter('base-plume')


# ---------------------------------------------------------------- Couronne tirelire (Tirelire +, Prime +, Lames −, Inertie −)
# Anneau de céramique émaillée rose, CREUX et dodu comme une tirelire : 6 fentes cerclées d'or sur le dessus (3 pièces à moitié
# glissées dedans), filet doré à l'équateur, fleurs d'émail peintes entre les fentes, 2 bouchons de caoutchouc dessous pour
# récupérer l'épargne. Aucun tranchant (Lames −) ; la céramique fine se fêle (Inertie −, texture « craquelure » du jeu).
def couronne_tirelire():
    vider()
    Rc, a_, b_ = 0.0346, 0.0060, 0.0068   # centre de la section, demi-largeur, demi-hauteur
    prof = [(0.0286, -0.0040)]
    for i in range(17):
        t = -math.pi / 2 + i * math.pi / 16
        prof.append((Rc + a_ * math.cos(t) ** 0.8 * (1 if math.cos(t) >= 0 else -1), b_ * math.sin(t)))
    prof.append((0.0286, 0.0040))
    revolution('anneau_corps', prof, pas=96)
    revolution('flasque_sombre', [(0.0262, -0.0016), (0.0292, -0.0016), (0.0292, 0.0016), (0.0262, 0.0016)])
    tore('filet_or', Rc + a_ + 0.0001, 0.00055, 0.0, 128, 8)
    for i in range(6):
        a = i * math.pi / 3
        x, y = Rc * math.cos(a), Rc * math.sin(a)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, b_ - 0.0001))
        c = objet_actif(f'cerclage{i}_or'); c.scale = (0.0088, 0.0030, 0.0010); c.rotation_euler = (0, 0, a + math.pi / 2)
        bv = c.modifiers.new('biseau', 'BEVEL'); bv.width = 0.0004; bv.segments = 1
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, b_ + 0.0002))
        f = objet_actif(f'fente{i}_sombre'); f.scale = (0.0070, 0.0013, 0.0008); f.rotation_euler = (0, 0, a + math.pi / 2)
        if i % 2 == 0:  # une pièce à moitié glissée dans la fente
            piece_moletee(f'piece{i}_or', 0.0034, 0.0010, x, y, b_ + 0.0012, rot=(math.pi / 2, 0, a + math.pi / 2), n=28)
        # fleur d'émail peinte entre deux fentes, sur l'épaule extérieure
        b = a + math.pi / 6
        t = math.radians(40)
        r, z = Rc + a_ * math.cos(t) + 0.0001, b_ * math.sin(t) + 0.0001
        cx, cy = r * math.cos(b), r * math.sin(b)
        nx, nz = math.cos(t) / a_, math.sin(t) / b_  # normale de l'ellipse (dans le plan radial)
        nn = math.hypot(nx, nz); nx, nz = nx / nn, nz / nn
        ex, ez = -nz, nx                          # direction « vers le haut » sur la surface
        for k in range(5):
            p = k * 2 * math.pi / 5
            du, dv = 0.0011 * math.cos(p), 0.0011 * math.sin(p)
            px = cx + (ex * dv) * math.cos(b) - du * math.sin(b)
            py = cy + (ex * dv) * math.sin(b) + du * math.cos(b)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=0.00075, location=(px, py, z + ez * dv))
            pe = objet_actif(f'petale{i}_{k}_blanc'); pe.scale = (1, 1, 0.45)
            pe.rotation_euler = (0, math.atan2(nx, nz), b)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=0.00055, location=(cx + nx * 0.0002 * math.cos(b), cy + nx * 0.0002 * math.sin(b), z + nz * 0.0002))
        objet_actif(f'coeurfleur{i}_or')
    for i in range(2):  # bouchons dessous
        a = i * math.pi + math.pi / 2
        x, y = Rc * math.cos(a), Rc * math.sin(a)
        cylindre(f'bouchon{i}_sombre', 0.0030, 0.0014, x, y, -b_ + 0.0001, 24)
        tore(f'levre{i}_sombre', 0.0030, 0.0005, -b_ - 0.0005, 24, 6).location = (x, y, -b_ - 0.0005)
    exporter('couronne-tirelire')


# ---------------------------------------------------------------- Pointe pièce d'or (Tirelire +, Glisse +, Équilibre −, Précision −)
# La toupie tourne sur la TRANCHE d'une pièce d'or debout (appui étroit : Équilibre −). La pièce est pincée entre deux mâchoires
# d'acier serrées par deux vis, sous un collier qui se monte sous la base. Pièce frappée : tranche moletée, listel, grènetis,
# et un cafard en relief sur chaque face (c'est le trésor gagné sur les cafards).
def cafard_relief(nom, cy, sens):
    """Cafard frappé en relief sur une face de la pièce (plan XZ, face tournée vers sens·Y)."""
    objs = []
    def ell(n, x, z, sx, sz, sy, rot=0.0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=1.0, location=(x, cy + sens * sy * 0.5, z))
        o = objet_actif(n); o.scale = (sx, sy, sz); o.rotation_euler = (0, rot, 0); objs.append(o)
    zc = 0.0082
    ell(f'{nom}abdo', 0, zc - 0.0007, 0.0017, 0.0027, 0.00045)
    ell(f'{nom}prono', 0, zc + 0.0022, 0.0015, 0.0009, 0.00040)
    ell(f'{nom}tete', 0, zc + 0.0033, 0.0006, 0.0005, 0.00035)
    for s in (-1, 1):
        for k, (dz, ang, ln) in enumerate(((0.0012, 0.6, 0.0024), (0.0, 0.0, 0.0026), (-0.0013, -0.6, 0.0026))):
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.00018, depth=ln, location=(s * (0.0016 + ln * 0.4), cy + sens * 0.0002, zc + dz - s * 0.0))
            o = objet_actif(f'{nom}patte{s}{k}'); o.rotation_euler = (0, math.pi / 2 - s * ang, 0); objs.append(o)
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.00012, depth=0.0026, location=(s * 0.0008, cy + sens * 0.0002, zc + 0.0045))
        o = objet_actif(f'{nom}antenne{s}'); o.rotation_euler = (0, s * 0.45, 0); objs.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    ob = bpy.context.object; ob.name = f'{nom}_corps'
    lisser(ob, 70)
    return ob


def pointe_piece():
    vider()
    r, e, zc = 0.0082, 0.0020, 0.0082
    # (piece_moletee crénèle la tranche comme un engrenage à cette taille : stries fines et peu profondes ici)
    bpy.ops.mesh.primitive_cylinder_add(vertices=180, radius=r, depth=e, location=(0, 0, 0))
    pc = objet_actif('piece_corps')
    for v in pc.data.vertices:  # 90 stries fines sur la tranche
        if round(math.atan2(v.co.y, v.co.x) / (2 * math.pi / 180)) % 2:
            v.co.x *= 0.985; v.co.y *= 0.985
    listels = []
    for sens in (1, -1):  # listel en relief au bord de chaque face
        bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.86, minor_radius=0.00028, major_segments=72, minor_segments=4, location=(0, 0, sens * e / 2))
        listels.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT')
    for o in listels + [pc]:
        o.select_set(True)
    bpy.context.view_layer.objects.active = pc
    bpy.ops.object.join()
    pc.location = (0, 0, zc); pc.rotation_euler = (math.pi / 2, 0, 0)
    lisser(pc, 40)
    for sens in (1, -1):
        cafard_relief(f'cafard{"A" if sens > 0 else "B"}', sens * e / 2, sens)
        for k in range(28):  # grènetis
            a = k * 2 * math.pi / 28
            bpy.ops.mesh.primitive_uv_sphere_add(segments=5, ring_count=3, radius=0.00026, location=(0.0058 * math.cos(a), sens * e / 2, zc + 0.0058 * math.sin(a)))
            objet_actif(f'grain{sens}_{k}_corps')
    # mâchoires d'acier de part et d'autre de la pièce, serrées par deux vis dorées
    for sens in (1, -1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, sens * (e / 2 + 0.0006), 0.0136))
        m = objet_actif(f'machoire{sens}_acier'); m.scale = (0.0090, 0.0012, 0.0048)
        bv = m.modifiers.new('biseau', 'BEVEL'); bv.width = 0.0003; bv.segments = 2
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.00055, depth=e + 0.0040, location=(s * 0.0030, 0, 0.0128), rotation=(math.pi / 2, 0, 0))
        objet_actif(f'tige{s}_acier')
        for sens in (1, -1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=6 if sens > 0 else 16, radius=0.0011, depth=0.0006, location=(s * 0.0030, sens * (e / 2 + 0.0015), 0.0128), rotation=(math.pi / 2, 0, 0))
            objet_actif(f'{"ecrou" if sens > 0 else "tete"}{s}_or')
    # collier : il tient les mâchoires et se monte sous la base
    revolution('collier_sombre', [(0.0, 0.0158), (0.0050, 0.0158), (0.0058, 0.0162), (0.0066, 0.0172), (0.0074, 0.0177), (0.0074, 0.0180), (0.0, 0.0180)])
    tore('bague_or', 0.0062, 0.00045, 0.0169, 48, 6)
    exporter('pointe-piece')


# ---------------------------------------------------------------- Aperçu (rendu de contrôle, pas pour le jeu)
COULEURS = {'corps': (0.85, 0.35, 0.55, 1), 'acier': (0.78, 0.8, 0.84, 1), 'sombre': (0.1, 0.11, 0.13, 1), 'or': (1.0, 0.72, 0.15, 1),
            'blanc': (0.97, 0.97, 0.95, 1), 'oeil': (1.0, 0.55, 0.0, 1), 'rubis': (0.8, 0.05, 0.1, 1)}


def apercu(nom, sortie, couleur_corps=None, vues=((35, 30), (210, 20), (90, -35))):
    """Importe assets/modeles/<nom>.glb et rend quelques vues PNG (rôles colorés) dans le dossier `sortie`."""
    import re
    from mathutils import Vector
    vider()
    chemin = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'modeles', nom + '.glb'))
    bpy.ops.import_scene.gltf(filepath=chemin)
    mats = {}
    for ob in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        m = re.search(r'_(acier|sombre|or|blanc|oeil|rubis|saphir|emeraude|perle)(?:[._]\d+)*$', ob.name)
        role = m.group(1) if m else 'corps'
        if role not in mats:
            mt = bpy.data.materials.new(role); mt.use_nodes = True
            bsdf = mt.node_tree.nodes.get('Principled BSDF')
            col = couleur_corps if (role == 'corps' and couleur_corps) else COULEURS.get(role, (0.5, 0.5, 0.5, 1))
            bsdf.inputs['Base Color'].default_value = col
            bsdf.inputs['Metallic'].default_value = 0.9 if role in ('acier', 'or') else 0.1
            bsdf.inputs['Roughness'].default_value = 0.3
            if role == 'oeil':
                bsdf.inputs['Emission Color'].default_value = col; bsdf.inputs['Emission Strength'].default_value = 3
            mats[role] = mt
        ob.data.materials.clear(); ob.data.materials.append(mats[role])
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    focus = os.environ.get('APERCU_FOCUS')  # ex. « crane,machoire » : cadrer seulement ces objets (gros plan)
    if focus:
        obs = [o for o in obs if o.name.startswith(tuple(focus.split(',')))] or obs
    if os.environ.get('APERCU_VUES'):  # ex. « 0:10;90:20 » (azimut:élévation)
        vues = [tuple(float(x) for x in v.split(':')) for v in os.environ['APERCU_VUES'].split(';')]
    pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    centre, taille = (mn + mx) / 2, (mx - mn).length
    sc = bpy.context.scene
    for moteur in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT', 'BLENDER_WORKBENCH'):
        try:
            sc.render.engine = moteur; break
        except TypeError:
            pass
    sc.render.resolution_x = sc.render.resolution_y = 640
    sc.render.film_transparent = False
    monde = bpy.data.worlds.new('m'); sc.world = monde; monde.use_nodes = True
    monde.node_tree.nodes['Background'].inputs[0].default_value = (0.32, 0.34, 0.38, 1)
    monde.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    for k, (az, el, en) in enumerate(((40, 50, 4), (220, 30, 2), (130, -20, 1))):
        ld = bpy.data.lights.new(f'l{k}', 'SUN'); ld.energy = en
        lo = bpy.data.objects.new(f'l{k}', ld); sc.collection.objects.link(lo)
        lo.rotation_euler = (math.radians(90 - el), 0, math.radians(az + 90))
    cd = bpy.data.cameras.new('cam'); cd.lens = 60; cd.clip_start = taille * 0.01; cd.clip_end = taille * 50
    cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
    os.makedirs(sortie, exist_ok=True)
    for k, (az, el) in enumerate(vues):
        d = taille * 1.55
        az_, el_ = math.radians(az), math.radians(el)
        cam.location = centre + Vector((d * math.cos(el_) * math.cos(az_), d * math.cos(el_) * math.sin(az_), d * math.sin(el_)))
        cam.rotation_euler = (centre - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(sortie, f'{nom}-{k}.png')
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    if args and args[0] == 'apercu':
        sortie = args[1]
        corps = {'base-plume': (0.92, 0.88, 0.8, 1), 'pointe-piece': (0.95, 0.7, 0.1, 1), 'couronne-tirelire': (0.92, 0.55, 0.7, 1), 'ame-dragon': (0.08, 0.22, 0.15, 1)}
        for nom in args[2:]:
            apercu(nom, sortie, corps.get(nom))
    else:
        for f in args or ['base_plume', 'couronne_tirelire', 'pointe_piece']:
            globals()[f]()
