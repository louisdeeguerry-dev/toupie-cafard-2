# Décor du bureau, version 2 (17/12, Louis : « revois sur Blender les décorations… qu'elles soient animées lorsqu'on clique dessus ;
# bien faire attention à ce que les boulons soient sur le bureau ; régler les ombres »).
# Chaque objet est exporté SÉPARÉMENT, centré sur son origine, posé sur z = 0 (le dessous de l'objet touche la table) : le jeu
# (src/ambiance3d.js) les place sur le bureau avec une table de positions et anime chacun quand on clique dessus.
# Les objets qui bougent à part ont leur propre nœud : chaque crayon, la couverture du cahier (charnière sur son origine), le post-it du dessus.
# Le décor v1 (toupies.py, decor_bureau → decor-bureau.glb) reste en place, masqué (règle 3).
# Lancer :
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/decor2.py
# → écrit assets/modeles/decor-objets.glb
import math
import os
import random
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, objet_actif, exporter  # noqa: E402

random.seed(17)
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


def tore_(nom, R, r, loc, m, rot=(0.0, 0.0, 0.0), arc=None, n=32):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=n, minor_segments=10, location=loc, rotation=rot)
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


# ================================================================ BUREAU EN BOIS (bureau d'écolier)
def tasse():
    ceram = mat('ceramique_rouge', (0.72, 0.16, 0.10), 0.22)
    blanc = mat('ceramique_blanche', (0.92, 0.90, 0.86), 0.25)
    cafe = mat('cafe', (0.09, 0.045, 0.02), 0.05)
    s = rev('soucoupe', [(0.0, 0.0), (0.050, 0.0), (0.070, 0.006), (0.072, 0.010), (0.066, 0.009), (0.045, 0.005), (0.0, 0.005)], blanc, 64)
    t = rev('tasse', [(0.0, 0.006), (0.034, 0.006), (0.040, 0.012), (0.045, 0.085), (0.047, 0.092), (0.043, 0.093), (0.040, 0.016), (0.0, 0.016)], ceram, 64)
    a = tore_('anse', 0.022, 0.0055, (0.052, 0.0, 0.052), ceram, rot=(math.pi / 2, 0, 0))
    c = rev('cafe', [(0.0, 0.074), (0.0405, 0.074), (0.0, 0.0741)], cafe, 64)
    return objet('tasse', [t, s, a, c])


def pot_a_crayons():
    metal = mat('pot_metal', (0.22, 0.42, 0.70), 0.4, 0.2)  # 17/12 : métal 0,6 → 0,2 (sans reflet d'environnement, il paraissait noir)
    fond = mat('pot_fond', (0.12, 0.22, 0.36), 0.6)
    pot = rev('pot', [(0.0, 0.0), (0.046, 0.0), (0.048, 0.004), (0.048, 0.112), (0.050, 0.116), (0.046, 0.117), (0.044, 0.008), (0.0, 0.008)], metal, 48)
    bandes = [tore_(f'cerclage{i}', 0.0485, 0.0022, (0, 0, z), fond, n=48) for i, z in enumerate((0.02, 0.098))]
    return objet('pot', [pot] + bandes)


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
    couv = mat('cahier_couv', (0.08, 0.42, 0.38), 0.65)
    page = mat('papier', (0.96, 0.94, 0.88), 0.9)
    ligne = mat('ligne_bleue', (0.45, 0.62, 0.85), 0.9)
    spi = mat('spirale', (0.75, 0.76, 0.78), 0.25, 1.0)
    W, P = 0.21, 0.28  # largeur (x), profondeur (y)
    dessous = cube('dessous', (W / 2, 0, 0.0008), (W, P, 0.0016), couv, biseau=0.0006)
    pages = cube('pages', (W / 2 + 0.002, 0, 0.0016 + 0.006), (W - 0.006, P - 0.006, 0.012), page, biseau=0.001)
    traits = [cube(f'trait{k}', (W / 2 + 0.006, -P / 2 + 0.03 + k * 0.022, 0.0137), (W - 0.03, 0.0008, 0.0002), ligne) for k in range(11)]
    spirale = [tore_(f'anneau{k}', 0.0085, 0.0011, (-0.001, -P / 2 + 0.012 + k * 0.0128, 0.0085), spi, rot=(math.pi / 2, 0, 0), n=16) for k in range(21)]
    base = objet('cahier', [dessous, pages] + traits + spirale)
    # couverture du dessus : charnière en x = 0 (le long de la spirale), un peu au-dessus des pages
    c = cube('couv', (W / 2, 0, 0.0008), (W, P, 0.0016), couv, biseau=0.0006)
    etiquette = cube('etiquette', (W * 0.55, 0.05, 0.0018), (0.09, 0.05, 0.0004), page)
    traitE = cube('traitE', (W * 0.55, 0.05, 0.00205), (0.07, 0.0012, 0.0002), ligne)
    return base, objet('cahier_couv', [c, etiquette, traitE])


def regle():
    plast = mat('regle', (0.78, 0.86, 0.95), 0.12, 0.0)
    trait = mat('graduation', (0.10, 0.12, 0.16), 0.6)
    L = 0.30
    r = cube('regle_corps', (0, 0, 0.0015), (0.032, L, 0.003), plast, biseau=0.0008)
    marques = []
    for k in range(31):
        lg = 0.010 if k % 10 == 0 else 0.007 if k % 5 == 0 else 0.004
        marques.append(cube(f'mq{k}', (-0.016 + lg / 2 + 0.001, -L / 2 + 0.005 + k * (L - 0.01) / 30, 0.00305), (lg, 0.0007, 0.0002), trait))
    return objet('regle', [r] + marques)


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
                       echelle=(0.85, 0.55, 2.6), rot=(0, 0, 0), seg=12)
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
    filets = [tore_(f'{nom}_f{k}', r, 0.00075, (0, 0, 0.022 + k * 0.0024), sombre, n=20) for k in range(int((L - 0.022) / 0.0024))]
    ob = objet(nom, [tete, tige] + filets)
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
    bleu = mat('etau_bleu', (0.16, 0.33, 0.62), 0.4, 0.5)
    acier = mat('acier_brosse', (0.70, 0.72, 0.75), 0.32, 1.0)
    sombre = mat('acier_sombre', (0.35, 0.36, 0.38), 0.4, 1.0)
    socle = cube('etau_socle', (0, 0, 0.012), (0.16, 0.10, 0.024), bleu, biseau=0.004)
    fixe = cube('mors_fixe', (-0.05, 0, 0.06), (0.05, 0.09, 0.075), bleu, biseau=0.004)
    mobile = cube('mors_mobile', (0.04, 0, 0.055), (0.05, 0.09, 0.065), bleu, biseau=0.004)
    plaques = [cube(f'plaque{k}', (x, 0, 0.075), (0.006, 0.085, 0.03), sombre) for k, x in enumerate((-0.022, 0.012))]
    vis = cyl('vis_etau', 0.008, 0.16, (0.08, 0, 0.045), acier, n=20, rot=(0, math.pi / 2, 0))
    manche = cyl('manche_etau', 0.004, 0.11, (0.16, 0, 0.045), acier, n=12, rot=(math.pi / 2, 0, 0))
    boules = [sphere(f'boule{k}', 0.007, (0.16, y, 0.045), acier) for k, y in enumerate((-0.055, 0.055))]
    return objet('etau', [socle, fixe, mobile, vis, manche] + plaques + boules)


def cle_plate():
    acier = mat('chrome', (0.82, 0.84, 0.88), 0.18, 1.0)
    manche = cube('cle_manche', (0, 0, 0.003), (0.16, 0.018, 0.006), acier, biseau=0.0015)
    t1 = cyl('cle_t1', 0.017, 0.006, (0.09, 0, 0.003), acier, n=6)
    t2 = cyl('cle_t2', 0.015, 0.006, (-0.088, 0, 0.003), acier, n=32)
    return objet('cle', [manche, t1, t2])


def metre():
    jaune = mat('metre_jaune', (0.98, 0.78, 0.10), 0.45)
    noir = mat('metre_noir', (0.08, 0.08, 0.08), 0.6)
    ruban = mat('ruban', (0.95, 0.86, 0.30), 0.3, 0.6)
    c = cyl('metre_corps', 0.032, 0.03, (0, 0, 0.032), jaune, n=32, rot=(math.pi / 2, 0, 0))
    b = cube('metre_bas', (0, 0, 0.007), (0.064, 0.03, 0.014), jaune, biseau=0.004)
    f = cyl('metre_frein', 0.012, 0.031, (0, 0, 0.032), noir, n=24, rot=(math.pi / 2, 0, 0))
    r = cube('metre_ruban', (0.05, 0, 0.0006), (0.04, 0.019, 0.0012), ruban)
    crochet = cube('metre_crochet', (0.07, 0, 0.004), (0.002, 0.02, 0.008), mat('chrome', (0.82, 0.84, 0.88), 0.18, 1.0))
    return objet('metre', [c, b, f, r, crochet])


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
    exporter('decor-objets', materiaux=True)


if __name__ == '__main__':
    decor_objets()
