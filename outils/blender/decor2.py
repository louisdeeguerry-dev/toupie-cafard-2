# Décor du bureau, version 2 (17/12, Louis : « revois sur Blender les décorations… qu'elles soient animées lorsqu'on clique dessus ;
# bien faire attention à ce que les boulons soient sur le bureau ; régler les ombres »).
# Chaque objet est exporté SÉPARÉMENT, centré sur son origine, posé sur z = 0 (le dessous de l'objet touche la table) : le jeu
# (src/ambiance3d.js) les place sur le bureau avec une table de positions et anime chacun quand on clique dessus.
# Les objets qui bougent à part ont leur propre nœud : chaque crayon, la couverture du cahier (charnière sur son origine), le post-it du dessus.
# Le décor v1 (toupies.py, decor_bureau → decor-bureau.glb) reste en place, masqué (règle 3).
# Lancer :
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/decor2.py
# → écrit assets/modeles/decor-objets.glb (ou le chemin passé après --)
# Export précédent : assets/modeles/archive-2026-12-19/decor-objets.glb
import math
import os
import sys
import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, objet_actif, SORTIE  # noqa: E402

MATS = {}


def mat(nom, couleur, rugosite=0.5, metal=0.0):
    """Matériau partagé (un seul par couleur : moins d'appels de dessin dans le jeu)."""
    cle = (nom, couleur, rugosite, metal)
    if cle in MATS:
        return MATS[cle]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*couleur, 1)
    b.inputs['Roughness'].default_value = rugosite
    b.inputs['Metallic'].default_value = metal
    MATS[cle] = m
    return m


def peindre(ob, m):
    ob.data.materials.clear()
    ob.data.materials.append(m)
    return ob


def cube(nom, loc, dims, m, rot=(0.0, 0.0, 0.0), biseau=0.0, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = objet_actif(nom)
    ob.scale = dims
    ob.rotation_euler = rot
    if biseau:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        b = ob.modifiers.new('biseau', 'BEVEL')
        b.width = biseau
        b.segments = seg
        lisser(ob, 40)
    return peindre(ob, m)


def cyl(nom, r, h, loc, m, n=24, rot=(0.0, 0.0, 0.0), lisse=50):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=loc, rotation=rot)
    ob = objet_actif(nom)
    lisser(ob, lisse)
    return peindre(ob, m)


def sphere(nom, r, loc, m, echelle=(1, 1, 1), rot=(0.0, 0.0, 0.0), seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(6, seg // 2), radius=r, location=loc, rotation=rot)
    ob = objet_actif(nom)
    ob.scale = echelle
    for p in ob.data.polygons:
        p.use_smooth = True
    return peindre(ob, m)


def rev(nom, profil, m, pas=48, loc=(0, 0, 0), rot=(0, 0, 0)):
    ob = revolution(nom, profil, pas)
    ob.location = loc
    ob.rotation_euler = rot
    return peindre(ob, m)


def tore_(nom, R, r, loc, m, rot=(0.0, 0.0, 0.0), n=24, section=6):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=n, minor_segments=section, location=loc, rotation=rot)
    ob = objet_actif(nom)
    lisser(ob, 80)
    return peindre(ob, m)


def objet(nom, parts):
    """Fusionne les parties en UN objet (modificateurs et transformations appliqués), origine en (0, 0, 0)."""
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(parts) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = nom
    ob.data.name = nom
    return ob


def maillage(nom, sommets, faces, matiere):
    mesh = bpy.data.meshes.new(nom)
    mesh.from_pydata(sommets, [], faces)
    mesh.update()
    ob = bpy.data.objects.new(nom, mesh)
    bpy.context.collection.objects.link(ob)
    return peindre(ob, matiere)


def trait_plat(nom, points, z, largeur, matiere):
    """Un tracé continu sur une surface : deux sommets par point, sans épaisseur."""
    points = [Vector(p) for p in points]
    segments = [b - a for a, b in zip(points, points[1:])]
    normales = [Vector((-d.y, d.x)).normalized() for d in segments]
    normales = [normales[0], *normales, normales[-1]]
    sommets = []
    for p, avant, apres in zip(points, normales, normales[1:]):
        bissectrice = (avant + apres).normalized()
        decalage = bissectrice * (largeur / (2 * bissectrice.dot(apres)))
        sommets.extend(((*a, z) for a in (p + decalage, p - decalage)))
    faces = [(i, i + 1, i + 3, i + 2) for i in range(0, len(sommets) - 2, 2)]
    return maillage(nom, sommets, faces, matiere)


def dessin_toupie(nom, x, y, z, taille, encre):
    """Profil d'une toupie de course : lanceur, couronne, base et pointe."""
    contour = [(-0.15, 0.43), (-0.15, 0.22), (-0.48, 0.14), (-0.46, -0.02),
               (-0.19, -0.25), (0, -0.47), (0.19, -0.25), (0.46, -0.02),
               (0.48, 0.14), (0.15, 0.22), (0.15, 0.43), (-0.15, 0.43)]
    return [
        trait_plat(nom, [(x + a * taille, y + b * taille) for a, b in points], z, taille * 0.047, encre)
        for points in (contour, [(-0.38, 0.015), (0.38, 0.015)])
    ]


def palette_export():
    """Teintes par sommet et quatre finitions PBR partagées entre tous les objets."""
    finitions = {
        'mat': mat('mat', (1, 1, 1), 0.82),
        'satine': mat('satine', (1, 1, 1), 0.43),
        'email': mat('email', (1, 1, 1), 0.20),
        'metal': mat('metal', (1, 1, 1), 0.31, 0.82),
    }
    for ob in bpy.context.scene.objects:
        mesh = ob.data
        couleurs = mesh.color_attributes.new(name='Teinte', type='BYTE_COLOR', domain='CORNER')
        mesh.color_attributes.active_color = couleurs
        mesh.color_attributes.render_color_index = 0
        styles = []
        teintes = []
        for m in mesh.materials:
            bsdf = m.node_tree.nodes['Principled BSDF']
            rugosite = bsdf.inputs['Roughness'].default_value
            metal = bsdf.inputs['Metallic'].default_value
            style = 'metal' if metal >= 0.6 else 'mat' if rugosite >= 0.65 else 'email' if rugosite < 0.27 else 'satine'
            styles.append(finitions[style])
            teintes.append(tuple(bsdf.inputs['Base Color'].default_value))
        matieres = list(dict.fromkeys(styles))
        indices = [matieres.index(style) for style in styles]
        faces = [(indices[p.material_index], teintes[p.material_index]) for p in mesh.polygons]
        mesh.materials.clear()
        for m in matieres:
            mesh.materials.append(m)
        for p, (indice, couleur) in zip(mesh.polygons, faces):
            p.material_index = indice
            for i in p.loop_indices:
                couleurs.data[i].color = couleur


# ================================================================ BUREAU EN BOIS (bureau d'écolier)
def tasse():
    ceram = mat('ceramique_petrole', (0.038, 0.29, 0.28), 0.22)
    blanc = mat('email_creme', (0.92, 0.80, 0.61), 0.25)
    argile = mat('gres_brut', (0.48, 0.24, 0.13), 0.72)
    cafe = mat('cafe', (0.09, 0.045, 0.02), 0.05)
    s = rev('soucoupe', [(0, 0), (0.050, 0), (0.070, 0.006), (0.072, 0.011),
                         (0.066, 0.010), (0.045, 0.005), (0, 0.005)], blanc, 32)
    t = rev('tasse', [(0, 0.005), (0.032, 0.005), (0.037, 0.012), (0.043, 0.023),
                     (0.047, 0.048), (0.045, 0.089), (0.046, 0.092), (0.042, 0.093),
                     (0.040, 0.089), (0.039, 0.020), (0, 0.016)], ceram, 32)
    t.data.materials.append(argile)
    t.data.materials.append(blanc)
    for face in t.data.polygons:
        if face.center.z < 0.013:
            face.material_index = 1
        elif face.center.z > 0.089:
            face.material_index = 2
    a = tore_('anse', 0.022, 0.0055, (0.052, 0, 0.052), ceram, rot=(math.pi / 2, 0, 0))
    a.scale.y = 1.22
    c = cyl('cafe', 0.041, 0.001, (0, 0, 0.074), cafe, n=32)
    creme = dessin_toupie('creme_toupie', 0, 0, 0.0746, 0.051, blanc)
    return objet('tasse', [t, s, a, c] + creme)


def pot_a_crayons():
    peint = mat('pot_sauge', (0.16, 0.36, 0.29), 0.43)
    nervure = mat('pot_sauge_ombre', (0.10, 0.25, 0.19), 0.43)
    bord = mat('pot_bord_laiton', (0.65, 0.39, 0.16), 0.43)
    pot = rev('pot', [(0, 0), (0.042, 0), (0.046, 0.007), (0.049, 0.110),
                     (0.050, 0.115), (0.046, 0.117), (0.041, 0.010), (0, 0.008)], peint, 36)
    pot.data.materials.append(bord)
    for face in pot.data.polygons:
        if face.center.z > 0.109 or face.center.z < 0.006:
            face.material_index = 1
    cotes = []
    for k in range(12):
        a = k * math.tau / 12
        cotes.append(cube(f'nervure{k}', (0.047 * math.cos(a), 0.047 * math.sin(a), 0.057),
                          (0.003, 0.0036, 0.079), nervure, rot=(0, 0, a), biseau=0.0007, seg=1))
    return objet('pot', [pot] + cotes)


def crayon(i, couleur):
    """Crayon hexagonal debout (origine au bas du crayon) : corps peint, bois taillé, mine ; certains ont une gomme et sa virole."""
    peint = mat(f'crayon_{i}', couleur, 0.45)
    bois = mat('bois_crayon', (0.86, 0.68, 0.46), 0.7)
    mine = mat('mine', (0.12, 0.12, 0.13), 0.4, 0.3)
    L = 0.17 + 0.012 * (i % 3)
    parts = [rev(f'corps{i}', [(0.0, 0.0), (0.0048, 0.0), (0.0048, L), (0.0, L)], peint, 6)]
    parts.append(rev(f'taille{i}', [(0.0048, L), (0.0016, L + 0.019), (0.0, L + 0.019)], bois, 6))
    parts.append(rev(f'pointe{i}', [(0.0016, L + 0.019), (0.0, L + 0.025)], mine, 12))
    if i % 2 == 0:
        virole = mat('virole', (0.78, 0.74, 0.62), 0.3, 0.9)
        gomme = mat('gomme_rose', (0.95, 0.55, 0.62), 0.9)
        parts.append(rev(f'virole{i}', [(0.0, -0.010), (0.0051, -0.010), (0.0051, 0.002), (0.0, 0.002)], virole, 16))
        parts.append(rev(f'gommebout{i}', [(0.0, -0.018), (0.0042, -0.018), (0.0047, -0.016), (0.0047, -0.010), (0.0, -0.010)], gomme, 16))
        for p in parts:
            p.location.z += 0.018
    return objet(f'crayon{i}', parts)


def cahier():
    """Cahier à spirale : bloc de pages + couverture du dessous (objet « cahier ») ; couverture du dessus à part (« cahier_couv »),
    origine sur la spirale (charnière) pour s'ouvrir quand on clique."""
    couv = mat('toile_petrole', (0.038, 0.22, 0.21), 0.82)
    page = mat('papier', (0.96, 0.94, 0.88), 0.9)
    ligne = mat('encre_plan', (0.13, 0.37, 0.48), 0.9)
    bord = mat('tranche_papier', (0.62, 0.49, 0.35), 0.9)
    spi = mat('spirale', (0.75, 0.76, 0.78), 0.25, 1.0)
    W, P = 0.21, 0.28  # largeur (x), profondeur (y)
    dessous = cube('dessous', (W / 2, 0, 0.0008), (W, P, 0.0016), couv, biseau=0.0006)
    pages = cube('pages', (W / 2 + 0.002, 0, 0.0016 + 0.006), (W - 0.006, P - 0.006, 0.012), page, biseau=0.001)
    traits = [trait_plat(f'trait{k}', [(0.131, y), (0.19, y)], 0.01365, 0.0013, ligne)
              for k, y in enumerate((-0.079, -0.089, -0.099, -0.109))]
    plan = dessin_toupie('plan', 0.091, 0.02, 0.01365, 0.111, ligne)
    plan.append(trait_plat('cote_couronne', [(0.036, 0.054), (0.036, 0.061),
                                           (0.145, 0.061), (0.145, 0.054)], 0.01365, 0.0018, ligne))
    tranches = [cube(f'feuillets{k}', (W / 2 + 0.002, 0, z), (W - 0.0058, P - 0.0058, 0.00025), bord)
                for k, z in enumerate((0.004, 0.006, 0.008, 0.010))]
    spirale = [tore_(f'anneau{k}', 0.0085, 0.0011, (-0.001, -P / 2 + 0.012 + k * 0.0128, 0.0085),
                    spi, rot=(math.pi / 2, 0, 0), n=14, section=4) for k in range(21)]
    base = objet('cahier', [dessous, pages] + traits + plan + tranches + spirale)
    # couverture du dessus : charnière en x = 0 (le long de la spirale), un peu au-dessus des pages
    c = cube('couv', (W / 2, 0, 0.0008), (W, P, 0.0016), couv, biseau=0.0006)
    etiquette = cube('etiquette', (W * 0.55, 0.038, 0.0018), (0.112, 0.092, 0.0004), page, biseau=0.00015, seg=1)
    badge = dessin_toupie('etiquette_toupie', W * 0.55, 0.038, 0.00205, 0.072, ligne)
    return base, objet('cahier_couv', [c, etiquette] + badge)


def regle():
    bois = mat('hetre', (0.71, 0.45, 0.23), 0.6)
    veinage = mat('hetre_veines', (0.55, 0.31, 0.14), 0.6)
    trait = mat('graduation', (0.11, 0.062, 0.032), 0.6)
    L = 0.30
    r = cube('regle_corps', (0, 0, 0.0015), (0.032, L, 0.003), bois, biseau=0.0008)
    marques = []
    for k in range(31):
        lg = 0.010 if k % 10 == 0 else 0.007 if k % 5 == 0 else 0.004
        y = -L / 2 + 0.005 + k * (L - 0.01) / 30
        marques.append(trait_plat(f'mq{k}', [(-0.0149, y), (-0.0149 + lg, y)], 0.00304, 0.00075, trait))
    veines = [
        trait_plat('veine', [(x + dx, y) for dx, y in ((0, -0.144), (-0.001, -0.072), (0.001, 0.008),
                   (0.0003, 0.074), (0.0012, 0.141))], 0.00303, largeur, veinage)
        for x, largeur in ((0.003, 0.00075), (0.008, 0.0011), (0.013, 0.0006))
    ]
    return objet('regle', [r] + marques + veines)


def gomme():
    rose = mat('gomme_corps', (0.97, 0.56, 0.62), 0.95)
    bleu = mat('gomme_bleue', (0.25, 0.52, 0.86), 0.95)
    papier = mat('gomme_papier', (0.95, 0.93, 0.80), 0.8)
    a = cube('g_rose', (-0.012, 0, 0.0105), (0.036, 0.024, 0.021), rose, biseau=0.003, seg=3)
    b = cube('g_bleu', (0.018, 0, 0.0105), (0.024, 0.024, 0.021), bleu, biseau=0.003, seg=3)
    p = cube('g_papier', (0.004, 0, 0.0105), (0.03, 0.0255, 0.0222), papier, biseau=0.001)
    return objet('gomme', [a, b, p])


def postits():
    jaune = mat('postit_jaune', (1.0, 0.92, 0.35), 0.9)
    jaune2 = mat('postit_jaune2', (0.95, 0.84, 0.25), 0.9)
    bloc = cube('bloc', (0, 0, 0.004), (0.076, 0.076, 0.008), jaune2, biseau=0.0004)
    pile = objet('postit_bloc', [bloc])
    # feuille du dessus, légèrement décollée (elle s'envole un peu quand on clique) : origine sur son bord collant
    f = cube('feuille', (0, -0.038, 0.0003), (0.076, 0.076, 0.0006), jaune)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=True)
    me = f.data
    for v in me.vertices:  # coin libre un peu relevé (papier qui gondole)
        d = max(0.0, -v.co.y - 0.02)
        v.co.z += 0.18 * d * d
    return pile, objet('postit', [f])


def plante():
    terre_cuite = mat('terre_cuite', (0.75, 0.38, 0.20), 0.9)
    terre = mat('terreau', (0.20, 0.13, 0.08), 1.0)
    vert = mat('feuille', (0.26, 0.58, 0.30), 0.55)
    vert2 = mat('feuille_claire', (0.40, 0.70, 0.38), 0.55)
    pot = rev('pot_plante', [(0.0, 0.0), (0.040, 0.0), (0.050, 0.060), (0.057, 0.062), (0.058, 0.078), (0.052, 0.080), (0.048, 0.064), (0.0, 0.064)], terre_cuite, 40)
    sol = rev('terreau', [(0.0, 0.070), (0.049, 0.070), (0.0, 0.0705)], terre, 40)
    feuilles = []
    n = 0
    for etage, (nb, r0, inc, taille) in enumerate([(8, 0.030, 1.05, 1.0), (7, 0.020, 0.75, 0.85), (5, 0.010, 0.45, 0.7), (3, 0.003, 0.2, 0.55)]):
        for k in range(nb):
            a = k * 2 * math.pi / nb + etage * 0.4
            # feuille charnue (sphère étirée), basculée vers l'extérieur
            f = sphere(f'f{n}', 0.012 * taille, (r0 * math.cos(a), r0 * math.sin(a), 0.075 + 0.008 * etage), vert if (k + etage) % 2 else vert2,
                       echelle=(0.85, 0.55, 2.6), rot=(0, 0, 0), seg=10)
            f.rotation_euler = (0.0, inc, a)
            f.location.x += math.cos(a) * 0.016 * taille
            f.location.y += math.sin(a) * 0.016 * taille
            feuilles.append(f)
            n += 1
    return objet('plante', [pot, sol] + feuilles)


def ecrou(nom='ecrou', r=0.016, h=0.010, trou=0.0075):
    acier = mat('acier_brosse', (0.70, 0.72, 0.75), 0.32, 1.0)
    e = rev(nom + '_corps', [(trou, 0.0), (r * 0.92, 0.0), (r, 0.0012), (r, h - 0.0012), (r * 0.92, h), (trou, h), (trou, 0.0)], acier, 6)
    filet = tore_(nom + '_filet', trou, 0.0007, (0, 0, h / 2), mat('acier_sombre', (0.35, 0.36, 0.38), 0.4, 1.0), n=24)
    return objet(nom, [e, filet])


def boulon(nom='boulon', L=0.055, r=0.0065):
    """Boulon COUCHÉ sur le bureau (Louis : « que les boulons soient sur le bureau ») : tête hexagonale + tige filetée,
    l'axe le long de x ; le point le plus bas (les arêtes de la tête) touche z = 0."""
    acier = mat('acier_brosse', (0.70, 0.72, 0.75), 0.32, 1.0)
    sombre = mat('acier_sombre', (0.35, 0.36, 0.38), 0.4, 1.0)
    R = 0.0115  # demi-diagonale de la tête
    tete = rev(nom + '_tete', [(0.0, 0.0), (R * 0.93, 0.0), (R, 0.0015), (R, 0.0075), (R * 0.9, 0.009), (0.0, 0.009)], acier, 6)
    tige = rev(nom + '_tige', [(0.0, 0.009), (r, 0.009), (r, L), (r * 0.8, L + 0.0012), (0.0, L + 0.0012)], acier, 24)
    pas = 0.0024
    pas_angulaires = int((L - 0.023) / pas * 12)
    sommets = []
    for k in range(pas_angulaires + 1):
        a = k * math.tau / 12
        z = 0.022 + k * pas / 12
        hauteur = 0.00085 * min(1, k / 8, (pas_angulaires - k) / 8)
        for rayon, dz in ((r - 0.00015, -0.00075), (r + hauteur, 0), (r - 0.00015, 0.00075)):
            sommets.append((rayon * math.cos(a), rayon * math.sin(a), z + dz))
    faces = [(i, i + 3, i + 4, i + 1) for i in range(len(sommets) - 3) if i % 3 != 2]
    filet = maillage(nom + '_filet', sommets, faces, sombre)
    for p in filet.data.polygons:
        p.use_smooth = True
    ob = objet(nom, [tete, tige, filet])
    ob.rotation_euler = (0, math.pi / 2, math.pi / 6)  # couché ; une arête de la tête vers le bas
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    zmin = min((ob.matrix_world @ v.co).z for v in ob.data.vertices)
    for v in ob.data.vertices:
        v.co.z -= zmin
    return ob


def trombone():
    acier = mat('trombone', (0.80, 0.82, 0.86), 0.2, 1.0)
    pts = [(0, 0), (0.030, 0), (0.030, 0.010), (0.004, 0.010), (0.004, 0.002), (0.026, 0.002), (0.026, 0.007), (0.008, 0.007)]
    cu = bpy.data.curves.new('trombone', 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x - 0.015, y - 0.005, 0.0008, 1)
    cu.bevel_depth = 0.0008
    cu.bevel_resolution = 2
    ob = bpy.data.objects.new('trombone', cu)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(acier)
    return objet('trombone', [ob])


def taille_crayon():
    alu = mat('alu', (0.78, 0.80, 0.84), 0.28, 1.0)
    lame = mat('lame', (0.55, 0.57, 0.60), 0.2, 1.0)
    c = cube('tc_corps', (0, 0, 0.0085), (0.026, 0.016, 0.017), alu, biseau=0.0015)
    t = cyl('tc_trou', 0.0045, 0.006, (0.0135, 0, 0.009), mat('trou', (0.05, 0.05, 0.05), 0.8), n=16, rot=(0, math.pi / 2, 0))
    l = cube('tc_lame', (0, 0.0081, 0.012), (0.018, 0.0004, 0.006), lame)
    v = cyl('tc_vis', 0.0016, 0.0008, (0, 0.0085, 0.012), lame, n=10, rot=(math.pi / 2, 0, 0))
    return objet('taille_crayon', [c, t, l, v])


# ================================================================ ÉTABLI
def etau():
    bleu = mat('fonte_peinte', (0.045, 0.28, 0.26), 0.43)
    acier = mat('acier_brosse', (0.70, 0.72, 0.75), 0.32, 1.0)
    sombre = mat('acier_sombre', (0.35, 0.36, 0.38), 0.4, 1.0)
    socle = cube('etau_socle', (-0.012, 0, 0.009), (0.171, 0.114, 0.018), bleu, biseau=0.005)
    pivot = cyl('pivot_etau', 0.043, 0.013, (-0.033, 0, 0.021), sombre)
    fixe = cube('mors_fixe', (-0.055, 0, 0.061), (0.050, 0.074, 0.074), bleu, biseau=0.007)
    mobile = cube('mors_mobile', (0.048, 0, 0.065), (0.039, 0.074, 0.066), bleu, biseau=0.006)
    guide = cube('glissiere', (0.024, 0, 0.046), (0.176, 0.040, 0.025), sombre, biseau=0.002, seg=1)
    plaques = [cube(f'plaque{k}', (x, 0, 0.091), (0.008, 0.097, 0.016), acier, biseau=0.0015, seg=1)
               for k, x in enumerate((-0.027, 0.026))]
    stries = [cube('strie_mors', (x, y, 0.091), (0.0014, 0.0016, 0.011), sombre)
              for x in (-0.0228, 0.0218) for y in (-0.033, -0.022, -0.011, 0, 0.011, 0.022, 0.033)]
    fixations = [cyl('fixation_socle', 0.007, 0.004, (x, y, 0.019), acier, n=6)
                 for x in (-0.076, 0.057) for y in (-0.042, 0.042)]
    nez = cyl('nez_vis', 0.0125, 0.025, (0.125, 0, 0.046), acier, n=16, rot=(0, math.pi / 2, 0))
    manche = cyl('manche_etau', 0.004, 0.11, (0.125, 0, 0.046), acier, n=12, rot=(math.pi / 2, 0, 0))
    boules = [sphere(f'boule{k}', 0.0065, (0.125, y, 0.046), acier, seg=10) for k, y in enumerate((-0.055, 0.055))]
    return objet('etau', [socle, pivot, fixe, mobile, guide, nez, manche] + plaques + stries + fixations + boules)


def cle_plate():
    acier = mat('chrome', (0.82, 0.84, 0.88), 0.18, 1.0)
    contour = [(-0.104, 0), (-0.101, -0.009), (-0.094, -0.015), (-0.084, -0.016),
               (-0.074, -0.012), (-0.061, -0.007), (0.065, -0.007), (0.079, -0.015),
               (0.093, -0.018), (0.106, -0.015), (0.106, -0.009), (0.086, -0.008),
               (0.082, -0.004), (0.082, 0.004), (0.086, 0.008), (0.106, 0.009),
               (0.106, 0.015), (0.093, 0.018), (0.079, 0.015), (0.065, 0.007),
               (-0.061, 0.007), (-0.074, 0.012), (-0.084, 0.016), (-0.094, 0.015), (-0.101, 0.009)]
    n = len(contour)
    faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    faces.extend((i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n))
    cle = maillage('cle_corps', [(x, y, z) for z in (0, 0.006) for x, y in contour], faces, acier)
    calibre = cyl('calibre_oeil', 0.0098, 0.016, (-0.088, 0, 0.003), acier, n=12)
    bpy.context.view_layer.objects.active = cle
    percage = cle.modifiers.new('oeil_douze_pans', 'BOOLEAN')
    percage.object = calibre
    bpy.ops.object.modifier_apply(modifier=percage.name)
    bpy.data.objects.remove(calibre, do_unlink=True)
    biseau = cle.modifiers.new('chanfrein', 'BEVEL')
    biseau.width = 0.0008
    biseau.segments = 2
    lisser(cle, 35)
    marquage = dessin_toupie('estampille', 0, 0, 0.00605, 0.010, mat('estampille', (0.27, 0.26, 0.22), 0.31, 0.82))
    return objet('cle', [cle] + marquage)


def metre():
    jaune = mat('metre_ocre', (0.89, 0.46, 0.095), 0.45)
    noir = mat('metre_noir', (0.08, 0.08, 0.08), 0.6)
    ruban = mat('ruban', (0.95, 0.86, 0.30), 0.3, 0.6)
    c = cyl('metre_corps', 0.032, 0.03, (0, 0, 0.032), jaune, n=32, rot=(math.pi / 2, 0, 0))
    b = cube('metre_bas', (0, 0, 0.007), (0.064, 0.03, 0.014), jaune, biseau=0.004)
    f = cube('metre_frein', (0.018, 0, 0.055), (0.015, 0.023, 0.018), noir, biseau=0.002)
    r = cube('metre_ruban', (0.05, 0, 0.0006), (0.04, 0.019, 0.0012), ruban)
    crochet = cube('metre_crochet', (0.07, 0, 0.004), (0.002, 0.02, 0.008), mat('chrome', (0.82, 0.84, 0.88), 0.18, 1.0))
    marques = [trait_plat(f'ruban{k}', [(x, -0.008), (x, 0.003 if k % 5 == 0 else -0.002)],
                         0.00125, 0.00075, noir) for k, x in enumerate(0.032 + i * 0.0035 for i in range(11))]
    return objet('metre', [c, b, f, r, crochet] + marques)


def tournevis():
    rouge = mat('tournevis_manche', (0.85, 0.15, 0.12), 0.35)
    noir = mat('metre_noir', (0.08, 0.08, 0.08), 0.6)
    acier = mat('chrome', (0.82, 0.84, 0.88), 0.18, 1.0)
    m = rev('tv_manche', [(0.0, 0.0), (0.009, 0.0), (0.011, 0.01), (0.011, 0.07), (0.008, 0.085), (0.0, 0.085)], rouge, 8)
    bague = rev('tv_bague', [(0.0, 0.03), (0.0115, 0.03), (0.0115, 0.04), (0.0, 0.04)], noir, 8)
    tige = rev('tv_tige', [(0.0, 0.085), (0.003, 0.085), (0.003, 0.17), (0.0035, 0.175), (0.0006, 0.182), (0.0, 0.182)], acier, 16)
    ob = objet('tournevis', [m, bague, tige])
    ob.rotation_euler = (0, math.pi / 2, 0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    zmin = min(v.co.z for v in ob.data.vertices)
    for v in ob.data.vertices:
        v.co.z -= zmin
    return ob


def decor_objets():
    vider()
    tasse()
    pot_a_crayons()
    for i, c in enumerate([(0.90, 0.18, 0.15), (0.98, 0.78, 0.12), (0.18, 0.62, 0.30), (0.18, 0.45, 0.85), (0.55, 0.28, 0.70)]):
        crayon(i, c)
    cahier()
    regle()
    gomme()
    postits()
    plante()
    for k in range(4):
        ecrou(f'ecrou{k}')
    for k in range(3):
        boulon(f'boulon{k}', L=0.045 + 0.012 * k)
    trombone()
    taille_crayon()
    etau()
    cle_plate()
    metre()
    tournevis()
    # toutes les origines en (0, 0, 0) : le jeu place chaque objet par son nom
    for ob in bpy.data.objects:
        ob.location = (0, 0, 0)
    palette_export()
    chemin = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(SORTIE, 'decor-objets.glb')
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(chemin), export_format='GLB', export_yup=True,
        export_texcoords=False, export_animations=False, export_vertex_color='ACTIVE',
    )


if __name__ == '__main__':
    decor_objets()
