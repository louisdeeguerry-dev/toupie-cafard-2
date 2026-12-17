# Décor des TERRAINS (thèmes de bureau), version 3 (17/12, Louis : « refais les terrains sur Blender, de vrais modèles beaux et
# très détaillés qui donnent une ambiance, avec un peu de mouvement ; la poêle d'où sort de la fumée, c'est moche »).
# Un fichier par thème (chargé seulement quand on joue sur ce thème) : decor-cuisine / espace / marin / gateau / volcan.glb.
# Chaque ENSEMBLE est un objet racine (origine en (0, 0, 0), posé sur z = 0) ; ses pièces mobiles sont des ENFANTS dont l'origine
# est le pivot (couvercle → charnière, lune → centre de la planète, queue du poisson → attache…). Les points d'émission de
# particules (fumée, vapeur, bulles, braises) sont des nœuds vides « emet_* » ; le jeu (src/decorTerrains.js) les retrouve par leur nom.
# Les formes simples d'avant (scene.js DECORS, ambiance3d.js BUREAUX) restent en place, masquées (règle 3 ; __DECOR_TERRAINS_V1).
# Lancer :
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/decor3.py            (tous les thèmes)
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/decor3.py -- cuisine (un seul)
import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Vector, noise

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, revolution, lisser, objet_actif, SORTIE  # noqa: E402
import decor2  # noqa: E402
from decor2 import cube, cyl, sphere, rev, tore_, objet  # noqa: E402

MATS = {}


def lin(c):
    """sRGB → linéaire : Blender (et le glTF) attendent des couleurs linéaires ; sans ça, tout paraît délavé."""
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def mat(nom, couleur, rugosite=0.5, metal=0.0, emission=None, force=1.0, alpha=None):
    cle = (nom, couleur, rugosite, metal, emission, force)
    if cle in MATS:
        return MATS[cle]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(couleur), 1)  # couleurs écrites en sRGB (comme dans un logiciel de dessin)
    b.inputs['Roughness'].default_value = rugosite
    b.inputs['Metallic'].default_value = metal
    if emission:
        b.inputs['Emission Color'].default_value = (*emission, 1)
        b.inputs['Emission Strength'].default_value = force
    MATS[cle] = m
    return m


def mat_vc(nom, rugosite=0.5, metal=0.0):
    """Matériau qui prend la couleur des sommets (bandes d'une planète, carreaux d'un torchon, rayures d'une bougie)."""
    cle = ('vc', nom, rugosite, metal)
    if cle in MATS:
        return MATS[cle]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rugosite
    b.inputs['Metallic'].default_value = metal
    ca = nt.nodes.new('ShaderNodeVertexColor')
    ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], b.inputs['Base Color'])
    MATS[cle] = m
    return m


def peindre(ob, m):
    ob.data.materials.clear()
    ob.data.materials.append(m)
    return ob


def couleurs(ob, f):
    """Couleur de chaque coin de face : f(position du sommet, normale de la face) → (r, g, b)."""
    me = ob.data
    if 'Col' not in me.color_attributes:
        me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    at = me.color_attributes['Col']
    for p in me.polygons:
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            c = f(v, p.normal, p)
            at.data[li].color_srgb = (*c, 1)
    return ob


def bosseler(ob, amp, freq, graine=0.0, axe=None):
    """Relief naturel : chaque sommet bouge le long de sa normale selon un bruit doux (pierres, rochers, glaçage)."""
    me = ob.data
    me.update()
    dec = Vector((graine, graine * 1.7, graine * 2.3))
    for v in me.vertices:
        n = noise.noise(v.co * freq + dec)
        d = v.normal if axe is None else Vector(axe)
        v.co += d * amp * n
    me.update()
    return ob


def tube(nom, pts, r, m, res=3, cap=True, effile=None):
    """Tube le long d'une polyligne (tige de cerise, anse, bec, maillons, glaçage en spirale)."""
    cu = bpy.data.curves.new(nom, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
        if effile:
            sp.points[i].radius = effile(i / max(1, len(pts) - 1))
    cu.bevel_depth = r
    cu.bevel_resolution = res
    cu.use_fill_caps = cap
    ob = bpy.data.objects.new(nom, cu)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(m)
    return objet(nom, [ob])


def ico(nom, r, loc, m, subdiv=2, echelle=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=r, location=loc)
    ob = objet_actif(nom)
    ob.scale = echelle
    for p in ob.data.polygons:
        p.use_smooth = True
    return peindre(ob, m)


def cone(nom, r1, r2, h, loc, m, n=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    ob = objet_actif(nom)
    lisser(ob, 50)
    return peindre(ob, m)


def racine(ob):
    """Ensemble posé : origine en (0, 0, 0)."""
    ob.location = (0, 0, 0)
    return ob


def enfant(ob, parent, pivot=(0, 0, 0)):
    """Rattache une pièce mobile à son ensemble ; son origine devient `pivot` (coordonnées du monde, parent non tourné)."""
    pv = Vector(pivot)
    for v in ob.data.vertices:
        v.co -= pv
    ob.location = pv - parent.matrix_world.translation
    ob.parent = parent
    bpy.context.view_layer.update()
    return ob


def emetteur(nom, parent, pos):
    e = bpy.data.objects.new(nom, None)
    bpy.context.collection.objects.link(e)
    e.location = Vector(pos) - parent.matrix_world.translation
    e.parent = parent
    return e


def poser_sur_zero(ob):
    zmin = min(v.co.z for v in ob.data.vertices)
    for v in ob.data.vertices:
        v.co.z -= zmin
    return ob


def flamme_forme(nom, m, h=0.03, r=0.008, loc=(0, 0, 0), echelle=(1, 1, 1)):
    """Goutte de flamme (base ronde, pointe en haut)."""
    prof = [(0.0, 0.0), (r * 0.55, h * 0.04), (r * 0.95, h * 0.2), (r, h * 0.33), (r * 0.8, h * 0.55), (r * 0.42, h * 0.8), (0.0, h)]
    ob = rev(nom, prof, m, 10, loc=loc)
    ob.scale = echelle
    return ob


def exporter3(nom):
    os.makedirs(SORTIE, exist_ok=True)
    chemin = os.path.abspath(os.path.join(SORTIE, nom + '.glb'))
    for ob in bpy.data.objects:  # bilan : sommets par objet (taille du fichier)
        if ob.type == 'MESH':
            print('  ', ob.name, len(ob.data.vertices), 'sommets', len(ob.data.polygons), 'faces')
        if '.0' in ob.name:
            print('NOM EN DOUBLE', ob.name)
    opts = dict(filepath=chemin, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT', export_normals=True)
    try:
        bpy.ops.export_scene.gltf(**opts, export_vertex_color='MATERIAL')
    except TypeError:
        bpy.ops.export_scene.gltf(**opts, export_colors=True)
    print('écrit', chemin, os.path.getsize(chemin), 'octets')


# ======================================================================================= CUISINE (plan de travail)
def rechaud_et_poele():
    """Réchaud à gaz (socle émaillé, brûleur en laiton, 4 bras de support, bouton) + poêle en fonte posée dessus,
    avec deux œufs au plat et deux tranches de lard. Enfants : « flammes » (couronne de flammes bleues, vacillent),
    « poele » (tremble au clic), points « emet_fumee » (fumée de cuisson) et « emet_lueur » (lumière des flammes)."""
    email = mat('email_noir', (0.05, 0.05, 0.055), 0.25, 0.1)
    inox = mat('inox', (0.78, 0.79, 0.80), 0.22, 1.0)
    laiton = mat('laiton', (0.80, 0.60, 0.28), 0.3, 1.0)
    fonte_m = mat('fonte', (0.07, 0.07, 0.075), 0.55, 0.65)
    rouge = mat('bouton_rouge', (0.75, 0.08, 0.06), 0.35)
    socle = rev('socle', [(0.0, 0.0), (0.125, 0.0), (0.13, 0.006), (0.13, 0.034), (0.122, 0.042), (0.05, 0.046), (0.0, 0.046)], email, 64)
    collerette = tore_('collerette', 0.126, 0.003, (0, 0, 0.034), inox, n=64)
    bruleur = rev('bruleur', [(0.0, 0.046), (0.062, 0.046), (0.062, 0.054), (0.058, 0.058), (0.0, 0.058)], laiton, 48)  # gros brûleur : les flammes dépassent de la poêle
    trous = [tore_('fente_bruleur', 0.0615, 0.0018, (0, 0, 0.052), mat('trou_noir', (0.02, 0.02, 0.02), 0.9), n=48)]  # fente des flammes
    chapeau = rev('chapeau', [(0.0, 0.058), (0.052, 0.058), (0.054, 0.061), (0.046, 0.064), (0.0, 0.065)], email, 48)
    bras = []
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        b = cube(f'bras{k}', (0.085 * math.cos(a), 0.085 * math.sin(a), 0.058), (0.085, 0.008, 0.024), fonte_m, rot=(0, 0, a), biseau=0.002)
        bras.append(b)
    support = tore_('support', 0.112, 0.005, (0, 0, 0.052), fonte_m, n=48)
    bouton = cyl('bouton', 0.016, 0.014, (0.0, -0.137, 0.022), rouge, n=24, rot=(math.pi / 2, 0, 0))
    ailette = cube('ailette', (0.0, -0.146, 0.022), (0.026, 0.006, 0.008), rouge, biseau=0.002)
    racine_ob = racine(objet('rechaud', [socle, collerette, bruleur, chapeau, support, bouton, ailette] + bras + trous))

    # Couronne de 16 flammes bleues autour du brûleur, penchées vers l'extérieur (une seule pièce, qui vacille)
    bleu = mat('flamme_bleue', (0.1, 0.25, 1.0), 0.5, 0.0, emission=(0.25, 0.5, 1.0), force=1.0)
    fl = []
    for k in range(22):
        a = k * 2 * math.pi / 22
        f = flamme_forme(f'fl{k}', bleu, h=0.028 + 0.005 * (k % 3), r=0.005)
        f.rotation_euler = (0, 0.95, a)
        f.location = (0.063 * math.cos(a), 0.063 * math.sin(a), 0.051)
        fl.append(f)
    flammes = objet('flammes', fl)
    enfant(flammes, racine_ob, (0, 0, 0.051))

    # Poêle en fonte (assise sur les bras à z = 0,07) : fond épais, bord évasé, manche en bois avec virole et rivets
    Z = 0.070
    corps = rev('poele_corps', [(0.0, Z), (0.095, Z), (0.104, Z + 0.004), (0.136, Z + 0.044), (0.140, Z + 0.047), (0.136, Z + 0.048),
                                (0.100, Z + 0.011), (0.0, Z + 0.011)], fonte_m, 72)
    fond = rev('poele_fond', [(0.0, Z + 0.0112), (0.098, Z + 0.0112), (0.0, Z + 0.0113)], mat('fonte_huilee', (0.035, 0.03, 0.028), 0.18, 0.4), 72)
    attache = cube('attache', (0.15, 0, Z + 0.036), (0.04, 0.026, 0.014), fonte_m, rot=(0, -0.35, 0), biseau=0.003)
    rivets = [sphere(f'rivet{k}', 0.004, (0.134, s * 0.008, Z + 0.033), inox, seg=10) for k, s in enumerate((-1, 1))]
    bois = mat('manche_bois', (0.42, 0.22, 0.10), 0.55)
    manche = rev('manche', [(0.0, 0.0), (0.011, 0.0), (0.013, 0.03), (0.013, 0.13), (0.011, 0.15), (0.0, 0.152)], bois, 20, rot=(0, math.pi / 2 - 0.35, 0))
    manche.location = (0.165, 0, Z + 0.043)
    virole = rev('virole_m', [(0.0, 0.0), (0.0135, 0.0), (0.0135, 0.022), (0.0, 0.022)], inox, 20, rot=(0, math.pi / 2 - 0.35, 0))
    virole.location = (0.163, 0, Z + 0.042)
    trou = tore_('trou_manche', 0.0055, 0.002, (0.165 + 0.14 * math.cos(0.35), 0, Z + 0.043 + 0.14 * math.sin(0.35) + 0.0125), inox, rot=(0, -0.35, 0), n=16)
    # Œufs au plat : blanc qui s'étale en ondulant (bruit), jaune bombé et brillant
    blanc_m = mat('blanc_oeuf', (0.97, 0.95, 0.90), 0.25)
    jaune_m = mat('jaune_oeuf', (1.0, 0.55, 0.05), 0.12)
    oeufs = []
    for k, (x, y) in enumerate(((-0.035, 0.03), (0.035, -0.03))):
        bpy.ops.mesh.primitive_circle_add(vertices=48, radius=0.045, fill_type='TRIFAN', location=(x, y, Z + 0.0125))
        b = objet_actif(f'blanc{k}')
        bm = bmesh.new()
        bm.from_mesh(b.data)
        for v in bm.verts:
            d = Vector((v.co.x, v.co.y)).length
            if d > 1e-6:
                a = math.atan2(v.co.y, v.co.x)
                s = 1 + 0.18 * math.sin(3 * a + k) + 0.1 * math.sin(7 * a + 2 * k)
                v.co.x *= s
                v.co.y *= s
            v.co.z += 0.006 * max(0.0, 1 - (d / 0.045) ** 2)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
        bm.to_mesh(b.data)
        bm.free()
        mod = b.modifiers.new('ep', 'SOLIDIFY')
        mod.thickness = 0.003
        for p in b.data.polygons:
            p.use_smooth = True
        peindre(b, blanc_m)
        j = sphere(f'jaune{k}', 0.017, (x + 0.004, y - 0.002, Z + 0.016), jaune_m, echelle=(1, 1, 0.6), seg=24)
        oeufs += [b, j]
    # Lard : tranches ondulées (gras clair et maigre rose)
    lard = []
    gras = mat('lard_gras', (0.95, 0.82, 0.72), 0.4)
    maigre = mat('lard_maigre', (0.72, 0.22, 0.16), 0.35)
    for k in range(2):
        for c, (dy, coul) in enumerate(((0.0, maigre), (0.009, gras), (-0.009, gras))):
            pts = [(-0.07 + i * 0.0117, -0.06 + k * 0.11 + dy * 0.6, Z + 0.016 + 0.005 * math.sin(i * 1.3 + k)) for i in range(13)]
            t = tube(f'lard{k}_{c}', pts, 0.0035 if c == 0 else 0.0026, coul, res=2)
            lard.append(t)
    poele = objet('poele', [corps, fond, attache, manche, virole, trou] + rivets + oeufs + lard)
    enfant(poele, racine_ob, (0, 0, Z))
    poele.location.x += 0.055  # poêle un peu décalée vers l'arrière : on voit les flammes devant
    emetteur('emet_fumee', racine_ob, (0.055, 0.0, Z + 0.03))
    emetteur('emet_lueur', racine_ob, (0.0, 0.0, 0.09))
    emetteur('emet_gresille', racine_ob, (-0.035, 0.03, Z + 0.02))
    return racine_ob


def bouilloire():
    """Bouilloire en inox brossé : corps galbé, bec courbe avec sifflet, anse noire, couvercle (enfant « couvercle », pivot au
    centre, qui tressaute quand la vapeur sort) ; « emet_vapeur » au bout du bec."""
    inox = mat('email_rouge', (0.72, 0.07, 0.05), 0.18, 0.0)  # bouilloire émaillée rouge (l'inox reflétait le fond sombre : une boule noire)
    acier = mat('inox_brillant', (0.86, 0.87, 0.89), 0.12, 1.0)
    noir = mat('bakelite', (0.04, 0.04, 0.045), 0.35)
    rouge = mat('bakelite_rouge', (0.75, 0.1, 0.08), 0.3)
    corps = rev('b_corps', [(0.0, 0.0), (0.07, 0.0), (0.083, 0.006), (0.093, 0.03), (0.095, 0.06), (0.087, 0.105), (0.065, 0.135),
                            (0.045, 0.145), (0.044, 0.148), (0.0, 0.148)], inox, 72)
    fond = tore_('b_fond', 0.075, 0.004, (0, 0, 0.004), mat('inox_sombre', (0.45, 0.46, 0.48), 0.4, 1.0), n=64)
    pts = [(0.075 + 0.07 * u, 0.0, 0.05 + 0.075 * u + 0.03 * u * u) for u in [i / 10 for i in range(11)]]
    bec = tube('b_bec', pts, 0.016, inox, res=4, effile=lambda u: 1.0 - 0.6 * u)
    sifflet = rev('sifflet', [(0.0, 0.0), (0.009, 0.0), (0.01, 0.012), (0.006, 0.02), (0.0, 0.021)], noir, 16, rot=(0, 1.0, 0))
    sifflet.location = (0.146, 0, 0.155)
    piv = [cyl(f'pied_anse{k}', 0.009, 0.03, (x, 0, z), noir, n=12) for k, (x, z) in enumerate(((-0.045, 0.142), (0.04, 0.142)))]
    anse = tube('anse', [(-0.045 + 0.09 * u, 0.0, 0.155 + 0.07 * math.sin(math.pi * u)) for u in [i / 16 for i in range(17)]], 0.009, noir, res=3)
    corps_ob = racine(objet('bouilloire', [corps, fond, bec, sifflet, anse] + piv))
    couv = rev('couv', [(0.0, 0.147), (0.047, 0.147), (0.047, 0.151), (0.03, 0.158), (0.0, 0.16)], acier, 48)
    bouton = sphere('couv_bouton', 0.012, (0, 0, 0.168), rouge, echelle=(1, 1, 0.75), seg=16)
    tige = cyl('couv_tige', 0.004, 0.01, (0, 0, 0.161), noir, n=10)
    couvercle = objet('couvercle', [couv, bouton, tige])
    enfant(couvercle, corps_ob, (0, 0, 0.147))
    emetteur('emet_vapeur', corps_ob, (0.152, 0.0, 0.166))
    return corps_ob


def planche():
    """Planche à découper (bois de bout, rainure à jus, trou d'accroche), couteau de chef, tomate coupée, carotte et rondelles."""
    bois = mat('planche_bois', (0.62, 0.42, 0.24), 0.6)
    bois2 = mat('planche_fonce', (0.50, 0.32, 0.17), 0.6)
    p = cube('planche', (0, 0, 0.011), (0.40, 0.26, 0.022), bois, biseau=0.006, seg=3)
    lattes = [cube(f'latte{k}', (0, -0.11 + k * 0.044, 0.0222), (0.385, 0.002, 0.0004), bois2) for k in range(6)]
    rainure = [cube(f'rain{k}', loc, dims, bois2) for k, (loc, dims) in enumerate((((0, 0.112, 0.0222), (0.36, 0.006, 0.0005)),
                                                                                  ((0, -0.112, 0.0222), (0.36, 0.006, 0.0005)),
                                                                                  ((0.182, 0, 0.0222), (0.006, 0.22, 0.0005)),
                                                                                  ((-0.182, 0, 0.0222), (0.006, 0.22, 0.0005))))]
    trou = cyl('accroche', 0.012, 0.0225, (-0.17, 0.09, 0.011), mat('trou_noir', (0.02, 0.02, 0.02), 0.9), n=20)
    # Couteau : lame effilée (sommets pincés vers la pointe), manche noir à 3 rivets
    acier = mat('lame_acier', (0.82, 0.84, 0.87), 0.15, 1.0)
    lame = cube('lame', (0.02, -0.06, 0.0245), (0.17, 0.038, 0.0016), acier)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for v in lame.data.vertices:
        u = min(1.0, max(0.0, (v.co.x + 0.085) / 0.17))
        if v.co.y > 0:
            v.co.y -= 0.03 * u ** 2.2
        else:
            v.co.y += 0.006 * u
    lame.location = (0.02, -0.06, 0.0245)
    manche = cube('manche_c', (-0.115, -0.06, 0.0275), (0.10, 0.024, 0.016), mat('bakelite', (0.04, 0.04, 0.045), 0.35), biseau=0.006, seg=3)
    rivets = [cyl(f'rc{k}', 0.0035, 0.0165, (-0.145 + k * 0.03, -0.06, 0.0275), mat('inox', (0.78, 0.79, 0.80), 0.22, 1.0), n=12) for k in range(3)]
    # Tomate coupée en deux : peau rouge, chair claire, loges de graines
    rouge = mat('tomate', (0.82, 0.08, 0.04), 0.2)
    chair = mat('tomate_chair', (0.95, 0.35, 0.22), 0.35)
    graines = mat('tomate_graines', (0.95, 0.75, 0.35), 0.3)
    t1 = sphere('tomate', 0.04, (0.11, 0.05, 0.022), rouge, echelle=(1, 1, 0.8), seg=24)
    bm = bmesh.new()
    bm.from_mesh(t1.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.0], context='VERTS')
    bm.to_mesh(t1.data)
    bm.free()
    t1.rotation_euler = (math.pi, 0, 0)
    t1.location = (0.11, 0.05, 0.054)
    face = cyl('tomate_face', 0.039, 0.002, (0.11, 0.05, 0.055), chair, n=32)
    loges = [sphere(f'loge{k}', 0.009, (0.11 + 0.019 * math.cos(k * 2.09), 0.05 + 0.019 * math.sin(k * 2.09), 0.0558), graines, echelle=(1.2, 0.8, 0.15), seg=10) for k in range(3)]
    queue = [cube(f'sepale{k}', (-0.05, 0.07, 0.03), (0.02, 0.004, 0.002), mat('tige_verte', (0.18, 0.45, 0.12), 0.6), rot=(0, 0, k * 1.26)) for k in range(5)]
    t2 = sphere('tomate2', 0.04, (-0.05, 0.07, 0.054), rouge, echelle=(1, 1, 0.8), seg=24)
    # Carotte entière (fanes) + 5 rondelles
    orange = mat('carotte', (0.95, 0.45, 0.06), 0.45)
    car = rev('carotte', [(0.0, 0.0), (0.006, 0.01), (0.014, 0.09), (0.017, 0.13), (0.015, 0.14), (0.0, 0.142)], orange, 20, rot=(0, math.pi / 2, 0.15))
    car.location = (-0.03, -0.005, 0.04)
    bosseler(car, 0.0, 1)
    fanes = [cone(f'fane{k}', 0.002, 0.0006, 0.06, (-0.03 + 0.16, -0.005 + 0.02 + 0.006 * k, 0.04), mat('fane', (0.2, 0.55, 0.15), 0.6), n=6,
                  rot=(0.4 * (k - 1), math.pi / 2, 0.3 * (k - 1))) for k in range(3)]
    rondelles = [cyl(f'rondelle{k}', 0.013 - 0.0008 * k, 0.005, (0.03 + 0.024 * k, 0.095 - 0.004 * k, 0.025 + 0.0006 * k), orange, n=20,
                     rot=(0.06 * k, 0.05, 0)) for k in range(5)]
    coeur = [cyl(f'coeur{k}', 0.006, 0.0052, (0.03 + 0.024 * k, 0.095 - 0.004 * k, 0.025 + 0.0006 * k), mat('carotte_coeur', (1.0, 0.62, 0.2), 0.5), n=12) for k in range(5)]
    return racine(objet('planche', [p, trou, lame, manche, t1, face, t2, car] + lattes + rainure + rivets + loges + queue + fanes + rondelles + coeur))


def ustensiles():
    """Pot en grès avec spatule en bois, louche et fouet en inox."""
    gres = mat('gres', (0.86, 0.80, 0.68), 0.6)
    emaille = mat('gres_bleu', (0.18, 0.32, 0.52), 0.3)
    pot = rev('pot_u', [(0.0, 0.0), (0.05, 0.0), (0.055, 0.01), (0.058, 0.12), (0.062, 0.13), (0.056, 0.132), (0.052, 0.012), (0.0, 0.012)], gres, 48)
    bande = tore_('bande_u', 0.0585, 0.004, (0, 0, 0.1), emaille, n=48)
    bande2 = tore_('bande_u2', 0.0565, 0.003, (0, 0, 0.03), emaille, n=48)
    bois = mat('spatule_bois', (0.78, 0.6, 0.38), 0.6)
    inox = mat('inox', (0.78, 0.79, 0.80), 0.22, 1.0)
    sp_m = cyl('spat_manche', 0.006, 0.2, (0.0, 0.0, 0.1), bois, n=10)
    sp_t = cube('spat_tete', (0, 0, 0.215), (0.05, 0.006, 0.07), bois, biseau=0.003)
    spatule = objet('spatule', [sp_m, sp_t])
    spatule.rotation_euler = (0.2, -0.18, 0.3)
    spatule.location = (0.015, 0.01, 0.0)
    lo_m = cyl('lou_manche', 0.0045, 0.22, (0, 0, 0.11), inox, n=10)
    lo_c = sphere('lou_cuillere', 0.035, (0, 0, 0.235), inox, echelle=(1, 1, 0.55), seg=20)
    louche = objet('louche', [lo_m, lo_c])
    louche.rotation_euler = (-0.22, 0.12, 0.8)
    louche.location = (-0.012, -0.01, 0.0)
    fo_m = cyl('fouet_manche', 0.007, 0.1, (0, 0, 0.05), inox, n=12)
    fils = [tore_(f'fil{k}', 0.05, 0.0012, (0, 0, 0.15), inox, rot=(math.pi / 2, 0, k * math.pi / 6), n=20) for k in range(6)]
    for f in fils:
        f.scale = (0.45, 1, 1)
    fouet = objet('fouet', [fo_m] + fils)
    fouet.rotation_euler = (0.1, 0.25, 0)
    fouet.location = (0.0, -0.012, 0.0)
    return racine(objet('ustensiles', [pot, bande, bande2, spatule, louche, fouet]))


def fruits():
    """Coupe en céramique avec citrons et pommes."""
    ceram = mat('coupe_blanche', (0.94, 0.93, 0.9), 0.2)
    bord = mat('coupe_bord', (0.75, 0.25, 0.15), 0.3)
    coupe = rev('coupe', [(0.0, 0.0), (0.05, 0.0), (0.052, 0.008), (0.06, 0.012), (0.115, 0.05), (0.12, 0.056), (0.115, 0.057), (0.058, 0.02), (0.0, 0.02)], ceram, 64)
    liseré = tore_('lisere', 0.119, 0.002, (0, 0, 0.0565), bord, n=64)
    citron = mat('citron', (0.98, 0.82, 0.12), 0.35)
    pomme = mat('pomme', (0.75, 0.1, 0.08), 0.3)
    pomme2 = mat('pomme_verte', (0.55, 0.75, 0.2), 0.3)
    tige = mat('tige_bois', (0.3, 0.18, 0.08), 0.7)
    parts = [coupe, liseré]
    for k, (x, y, z, rz) in enumerate(((-0.04, 0.03, 0.055, 0.4), (0.045, -0.02, 0.058, -0.6), (0.0, -0.05, 0.085, 1.4))):
        c = sphere(f'citron{k}', 0.032, (x, y, z), citron, echelle=(1.35, 1, 1), seg=20)
        c.rotation_euler = (0, 0.2, rz)
        bosseler(c, 0.0, 1)
        b1 = cone(f'bout{k}a', 0.008, 0.0, 0.014, (x + 0.047 * math.cos(rz), y + 0.047 * math.sin(rz), z), citron, n=10, rot=(0, math.pi / 2, rz))
        parts += [c, b1]
    for k, (x, y, z, m) in enumerate(((0.035, 0.05, 0.075, pomme), (-0.05, -0.04, 0.07, pomme2))):
        p = rev(f'pomme{k}', [(0.0, -0.028), (0.02, -0.03), (0.034, -0.015), (0.037, 0.005), (0.03, 0.024), (0.012, 0.03), (0.0, 0.022)], m, 32)
        p.location = (x, y, z)
        t = tube(f'queue{k}', [(x, y, z + 0.02), (x + 0.002, y, z + 0.035), (x + 0.007, y, z + 0.045)], 0.0018, tige, res=1)
        parts += [p, t]
    return racine(objet('fruits', parts))


def torchon():
    """Torchon à carreaux rouges et blancs, plié en deux et froissé (couleurs des sommets, plis par bruit)."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=36, y_subdivisions=26, size=1, location=(0, 0, 0))
    t = objet_actif('torchon')
    t.scale = (0.26, 0.18, 1)
    bpy.ops.object.transform_apply(scale=True)
    for v in t.data.vertices:
        x, y = v.co.x, v.co.y
        v.co.z = 0.004 + 0.006 * (0.5 + 0.5 * noise.noise(Vector((x * 9, y * 9, 1.3)))) + 0.004 * math.sin(x * 40 + y * 8) ** 2
        if x > 0.09:  # rabat replié par-dessus
            v.co.z += 0.008 * (1 - math.cos(min(1, (x - 0.09) * 20) * math.pi)) / 2
    mod = t.modifiers.new('ep', 'SOLIDIFY')
    mod.thickness = 0.002
    for p in t.data.polygons:
        p.use_smooth = True
    peindre(t, mat_vc('torchon_tissu', 0.95))

    def carreau(v, n, p):
        c = p.center
        i, j = math.floor((c.x + 0.13) / 0.026), math.floor((c.y + 0.09) / 0.026)
        bord = abs(c.x) > 0.122 or abs(c.y) > 0.082
        if bord:
            return (0.70, 0.08, 0.07)
        if (i + j) % 2 == 0:
            return (0.80, 0.12, 0.10)
        return (0.95, 0.93, 0.88) if i % 2 == 0 else (0.88, 0.55, 0.52)
    couleurs(t, carreau)
    return racine(objet('torchon', [t]))


def moulins():
    """Moulin à sel (hêtre clair) et à poivre (noyer), hauts et tournés."""
    clair = mat('hetre', (0.82, 0.66, 0.45), 0.45)
    fonce = mat('noyer', (0.32, 0.18, 0.09), 0.4)
    inox = mat('inox', (0.78, 0.79, 0.80), 0.22, 1.0)
    prof = [(0.0, 0.0), (0.022, 0.0), (0.024, 0.006), (0.018, 0.04), (0.016, 0.07), (0.02, 0.1), (0.022, 0.11), (0.012, 0.125), (0.0, 0.128)]
    a = rev('sel', prof, clair, 32)
    a.location = (-0.03, 0, 0)
    b = rev('poivre', prof, fonce, 32)
    b.location = (0.03, 0.01, 0)
    ba = [sphere(f'bouton_m{k}', 0.006, (x, y, 0.13), inox, seg=12) for k, (x, y) in enumerate(((-0.03, 0), (0.03, 0.01)))]
    return racine(objet('moulins', [a, b] + ba))


def cuisine():
    vider()
    MATS.clear()
    decor2.MATS.clear()
    rechaud_et_poele()
    bouilloire()
    planche()
    ustensiles()
    fruits()
    torchon()
    moulins()
    exporter3('decor-cuisine')


# ======================================================================================= ESPACE (station spatiale)
def planete():
    """Géante gazeuse à bandes (couleurs des sommets), anneaux en plusieurs bandes, lune en orbite (enfant « lune », pivot au
    centre de la planète) ; le globe tourne sur lui-même (enfant « globe »)."""
    R = 0.3
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=R, location=(0, 0, 0))
    g = objet_actif('globe')
    for p in g.data.polygons:
        p.use_smooth = True
    peindre(g, mat_vc('planete_gaz', 0.75))
    tons = [(0.86, 0.62, 0.38), (0.95, 0.85, 0.68), (0.72, 0.42, 0.25), (0.92, 0.75, 0.52), (0.6, 0.34, 0.22), (0.97, 0.9, 0.78)]

    def bandes(v, n, p):
        z = v.z / R + 0.08 * noise.noise(v * 6) + 0.04 * math.sin(math.atan2(v.y, v.x) * 3 + v.z * 20)
        k = (z + 1) * 7.5
        c0 = tons[int(k) % len(tons)]
        c1 = tons[(int(k) + 1) % len(tons)]
        u = k - int(k)
        c = [a * (1 - u) + b * u for a, b in zip(c0, c1)]
        # grande tache ovale (tempête)
        d = (Vector((v.x, v.y, v.z)).normalized() - Vector((0.8, -0.55, -0.22)).normalized()).length
        if d < 0.17:
            w = 1 - d / 0.17
            c = [a * (1 - w) + b * w for a, b in zip(c, (0.78, 0.3, 0.18))]
        return c
    couleurs(g, bandes)
    globe = objet('globe', [g])
    # Anneaux : 3 couronnes plates de teintes différentes (pleines : pas de transparence à trier)
    an = []
    for k, (r0, r1, c) in enumerate(((0.40, 0.47, (0.85, 0.75, 0.6)), (0.48, 0.56, (0.72, 0.62, 0.5)), (0.575, 0.6, (0.9, 0.84, 0.72)))):
        bm = bmesh.new()
        n = 96
        vi = [bm.verts.new((r0 * math.cos(2 * math.pi * i / n), r0 * math.sin(2 * math.pi * i / n), 0)) for i in range(n)]
        vo = [bm.verts.new((r1 * math.cos(2 * math.pi * i / n), r1 * math.sin(2 * math.pi * i / n), 0)) for i in range(n)]
        for i in range(n):
            bm.faces.new((vi[i], vi[(i + 1) % n], vo[(i + 1) % n], vo[i]))
        me = bpy.data.meshes.new(f'anneau{k}')
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(f'anneau{k}', me)
        bpy.context.collection.objects.link(ob)
        s = ob.modifiers.new('ep', 'SOLIDIFY')
        s.thickness = 0.003
        peindre(ob, mat(f'anneau{k}', c, 0.8))
        an.append(ob)
    anneaux = objet('anneaux', an)
    anneaux.rotation_euler = (0.42, 0.18, 0)
    bpy.ops.object.transform_apply(rotation=True)
    base = racine(objet('planete', [anneaux]))
    enfant(globe, base, (0, 0, 0))
    lune = ico('lune', 0.045, (0.78, 0, 0.12), mat('lune', (0.62, 0.6, 0.58), 0.95), subdiv=3)
    lune = objet('lune', [lune])
    bosseler(lune, 0.006, 40, 3.1)
    enfant(lune, base, (0, 0, 0))
    return base


def satellite():
    """Satellite : corps en feuille d'or froissée, deux panneaux solaires (enfants « panneau0/1 », tournent sur leur bras),
    antenne parabolique, mât et feu clignotant (enfant « feu »)."""
    or_ = mat('feuille_or', (0.95, 0.68, 0.22), 0.28, 1.0)
    alu = mat('alu', (0.78, 0.80, 0.84), 0.28, 1.0)
    cellule = mat('cellule', (0.06, 0.12, 0.38), 0.18, 0.6)
    trait = mat('trait_cell', (0.75, 0.78, 0.82), 0.3, 1.0)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    c = objet_actif('corps_sat')
    c.scale = (0.12, 0.12, 0.16)
    bpy.ops.object.transform_apply(scale=True)
    m = c.modifiers.new('sub', 'SUBSURF')
    m.levels = 2
    m.subdivision_type = 'SIMPLE'
    peindre(c, or_)
    c = objet('corps_sat', [c])
    bosseler(c, 0.004, 60, 1.7)
    for p in c.data.polygons:
        p.use_smooth = False
    haut = cube('sat_haut', (0, 0, 0.085), (0.13, 0.13, 0.012), alu, biseau=0.003)
    bas = cube('sat_bas', (0, 0, -0.085), (0.13, 0.13, 0.012), alu, biseau=0.003)
    bras = cyl('sat_bras', 0.006, 0.42, (0, 0, 0), alu, n=12, rot=(0, math.pi / 2, 0))
    disque = rev('parabole', [(0.0, 0.0), (0.02, 0.002), (0.05, 0.012), (0.075, 0.03), (0.073, 0.032), (0.0, 0.003)], alu, 40)
    disque.location = (0, 0, 0.095)
    disque.rotation_euler = (0.5, 0, 0)
    pied = cyl('par_pied', 0.004, 0.06, (0, 0.012, 0.12), alu, n=8, rot=(0.5, 0, 0))
    mat_ = cyl('mat', 0.002, 0.1, (0.04, -0.04, -0.14), alu, n=8)
    base = racine(objet('satellite', [c, haut, bas, bras, disque, pied, mat_]))
    for k, s in enumerate((-1, 1)):
        cadre = cube(f'cadre{k}', (s * 0.24, 0, 0), (0.2, 0.002, 0.11), trait)
        cells = cube(f'cells{k}', (s * 0.24, 0, 0), (0.196, 0.004, 0.106), cellule)
        lignes = [cube(f'lg{k}_{i}', (s * (0.145 + i * 0.0385), 0, 0), (0.0015, 0.0045, 0.106), trait) for i in range(6)]
        lignes += [cube(f'lh{k}_{i}', (s * 0.24, 0, -0.035 + i * 0.035), (0.196, 0.0045, 0.0015), trait) for i in range(3)]
        pan = objet(f'panneau{k}', [cadre, cells] + lignes)
        enfant(pan, base, (s * 0.15, 0, 0))
    feu = sphere('feu', 0.008, (0.04, -0.04, -0.19), mat('feu_rouge', (1, 0.1, 0.1), 0.3, emission=(1, 0.1, 0.08), force=2.0), seg=12)
    feu = objet('feu', [feu])
    enfant(feu, base, (0.04, -0.04, -0.19))
    return base


def asteroide(k):
    random.seed(40 + k)
    r = 0.05 + 0.03 * (k % 3)
    a = ico(f'ast{k}', r, (0, 0, 0), mat('roche_spatiale', (0.42, 0.39, 0.36), 0.95), subdiv=3,
            echelle=(1.0 + 0.3 * random.random(), 0.8 + 0.2 * random.random(), 0.7 + 0.3 * random.random()))
    a = objet(f'ast{k}', [a])
    bosseler(a, r * 0.35, 6 / r * 0.12, k * 3.3)
    bosseler(a, r * 0.08, 30 / r * 0.12, k * 7.1)
    # cratères : creux ronds
    for _ in range(4):
        cdir = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))).normalized()
        for v in a.data.vertices:
            d = (v.co.normalized() - cdir).length
            if d < 0.35:
                v.co *= 1 - 0.12 * (1 - (d / 0.35) ** 2)
    a.data.update()
    return racine(a)


def fusee():
    """Petite fusée rétro : fuselage blanc, ailerons rouges, hublot, tuyère ; « flamme » (enfant) et « emet_reacteur »."""
    blanc = mat('fusee_blanc', (0.92, 0.92, 0.9), 0.3, 0.1)
    rouge = mat('fusee_rouge', (0.85, 0.1, 0.08), 0.35)
    verre = mat('hublot', (0.2, 0.5, 0.8), 0.05, 0.3, emission=(0.1, 0.35, 0.6), force=0.6)
    sombre = mat('tuyere', (0.22, 0.22, 0.24), 0.4, 1.0)
    corps = rev('fuselage', [(0.0, 0.0), (0.025, 0.0), (0.035, 0.03), (0.04, 0.08), (0.036, 0.13), (0.022, 0.17), (0.0, 0.2)], blanc, 40)
    nez = rev('nez', [(0.0225, 0.168), (0.0, 0.2005)], rouge, 40)
    nez2 = rev('nez_b', [(0.0, 0.169), (0.0226, 0.169), (0.0, 0.2008)], rouge, 40)
    tuy = rev('tuyere_r', [(0.014, -0.02), (0.022, -0.02), (0.024, 0.002), (0.016, 0.004), (0.01, -0.016)], sombre, 24)
    ail = []
    for k in range(3):
        a = k * 2 * math.pi / 3
        f = cube(f'aileron{k}', (0.045 * math.cos(a), 0.045 * math.sin(a), 0.03), (0.04, 0.004, 0.06), rouge, rot=(0, 0, a), biseau=0.0015)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        for v in f.data.vertices:
            if v.co.z > 0 and v.co.x > 0:
                v.co.z -= 0.035
        ail.append(f)
    hub = cyl('hublot', 0.012, 0.004, (0.039, 0, 0.1), verre, n=24, rot=(0, math.pi / 2, 0))
    cercle = tore_('cerclage_hub', 0.013, 0.002, (0.04, 0, 0.1), sombre, rot=(0, math.pi / 2, 0), n=24)
    base = racine(objet('fusee', [corps, nez, nez2, tuy, hub, cercle] + ail))
    fl = flamme_forme('flamme_f', mat('reacteur', (1, 0.55, 0.15), 0.5, emission=(1.0, 0.55, 0.15), force=1.6), h=0.07, r=0.014)
    fl.rotation_euler = (math.pi, 0, 0)
    fl.location = (0, 0, -0.016)
    flamme = objet('flamme', [fl])
    enfant(flamme, base, (0, 0, -0.016))
    emetteur('emet_reacteur', base, (0, 0, -0.06))
    return base


def espace():
    vider()
    MATS.clear()
    decor2.MATS.clear()
    planete()
    satellite()
    for k in range(5):
        asteroide(k)
    fusee()
    exporter3('decor-espace')


# ======================================================================================= FOND MARIN
def ancre():
    """Ancre de marine rouillée couchée sur le sable, avec sa chaîne."""
    rouille = mat('fer_rouille', (0.30, 0.17, 0.10), 0.9, 0.4)
    fer = mat('fer_sombre', (0.2, 0.19, 0.18), 0.7, 0.7)
    verge = cyl('verge', 0.012, 0.36, (0, 0, 0.18), rouille, n=16)
    pts = [(0.15 * math.sin(a), 0.0, 0.03 + 0.15 * (1 - math.cos(a)) * 0.0 + 0.15 - 0.15 * math.cos(a) - 0.12) for a in [(-1.25 + 2.5 * i / 20) for i in range(21)]]
    pts = [(0.16 * math.sin(a), 0.0, 0.16 - 0.16 * math.cos(a) * 1.0 - 0.0) for a in [(-1.3 + 2.6 * i / 24) for i in range(25)]]
    pts = [(x, y, z - 0.16 + 0.03) for x, y, z in pts]
    bras = tube('bras_ancre', [(x, y, -z + 0.06) for x, y, z in pts], 0.011, rouille, res=3)
    pattes = []
    for k, s in enumerate((-1, 1)):
        x = s * 0.16 * math.sin(1.3)
        z = -(0.16 - 0.16 * math.cos(1.3) - 0.13) + 0.06
        p = cone(f'patte{k}', 0.032, 0.0, 0.06, (x, 0, z + 0.02), rouille, n=4, rot=(0, -s * 0.35, math.pi / 4))
        p.scale = (1, 0.35, 1)
        pattes.append(p)
    jas = cyl('jas', 0.009, 0.26, (0, 0, 0.33), fer, n=12, rot=(math.pi / 2, 0, 0))
    boules = [sphere(f'jas_b{k}', 0.014, (0, s * 0.13, 0.33), fer, seg=12) for k, s in enumerate((-1, 1))]
    anneau = tore_('organeau', 0.03, 0.007, (0, 0, 0.385), fer, rot=(math.pi / 2, 0, 0), n=24)
    an = objet('ancre', [verge, bras, jas, anneau] + pattes + boules)
    bosseler(an, 0.0015, 120, 2.0)
    an.rotation_euler = (math.pi / 2 - 0.12, 0, 0.0)
    bpy.ops.object.transform_apply(rotation=True)
    poser_sur_zero(an)
    maillons = []
    for k in range(9):
        t = tore_(f'maillon{k}', 0.02, 0.0055, (0, -0.42 - k * 0.032, 0.012 + 0.006 * math.sin(k)), fer,
                  rot=(0 if k % 2 else math.pi / 2, math.pi / 2, 0.15 * math.sin(k * 0.8)), n=16)
        t.scale = (1, 1.6, 1)
        maillons.append(t)
    return racine(objet('ancre', [an] + maillons))


def coffre():
    """Coffre au trésor en planches cerclées de fer, rempli de pièces d'or et de perles ; couvercle bombé (enfant « couvercle »,
    charnière à l'arrière) ; « emet_bulles » dans le coffre."""
    bois = mat('bois_mouille', (0.30, 0.18, 0.09), 0.75)
    bois2 = mat('bois_mouille2', (0.24, 0.14, 0.07), 0.8)
    fer = mat('fer_sombre', (0.2, 0.19, 0.18), 0.7, 0.7)
    or_ = mat('or_massif', (1.0, 0.72, 0.2), 0.2, 1.0)
    perle = mat('perle', (0.95, 0.93, 0.98), 0.08, 0.2)
    L, P, H = 0.22, 0.14, 0.1
    pl = []
    for k in range(4):
        pl.append(cube(f'pl_av{k}', (0, -P / 2, 0.0125 + k * 0.025), (L, 0.012, 0.023), bois if k % 2 else bois2, biseau=0.002))
        pl.append(cube(f'pl_ar{k}', (0, P / 2, 0.0125 + k * 0.025), (L, 0.012, 0.023), bois2 if k % 2 else bois, biseau=0.002))
        pl.append(cube(f'pl_g{k}', (-L / 2, 0, 0.0125 + k * 0.025), (0.012, P, 0.023), bois, biseau=0.002))
        pl.append(cube(f'pl_d{k}', (L / 2, 0, 0.0125 + k * 0.025), (0.012, P, 0.023), bois2, biseau=0.002))
    fond = cube('fond_coffre', (0, 0, 0.004), (L, P, 0.008), bois2)
    cercles = [cube(f'cercle{k}', (x, 0, H / 2), (0.014, P + 0.006, H + 0.002), fer, biseau=0.002) for k, x in enumerate((-0.075, 0.075))]
    coins = [cube(f'coin{k}', (sx * (L / 2), sy * (P / 2), H / 2), (0.016, 0.016, H + 0.003), fer, biseau=0.002) for k, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1)))]
    serrure = cube('serrure', (0, -P / 2 - 0.007, H - 0.02), (0.03, 0.004, 0.035), or_, biseau=0.002)
    random.seed(5)
    pieces = []
    for k in range(34):
        x, y = random.uniform(-L / 2 + 0.02, L / 2 - 0.02), random.uniform(-P / 2 + 0.02, P / 2 - 0.02)
        z = H - 0.008 + 0.025 * math.exp(-((x / 0.08) ** 2 + (y / 0.06) ** 2)) + random.uniform(-0.004, 0.004)
        pieces.append(cyl(f'piece{k}', 0.011, 0.0025, (x, y, z), or_, n=16, rot=(random.uniform(-0.6, 0.6), random.uniform(-0.6, 0.6), 0)))
    tas = sphere('tas_or', 0.09, (0, 0, H - 0.04), or_, echelle=(1.15, 0.7, 0.45), seg=20)
    perles = [sphere(f'perle{k}', 0.007, (-0.06 + 0.012 * k, -0.02 + 0.01 * math.sin(k), H + 0.008 + 0.006 * math.sin(k * 0.7)), perle, seg=10) for k in range(9)]
    base = racine(objet('coffre', pl + [fond, serrure, tas] + cercles + coins + pieces + perles))
    # Couvercle bombé : demi-cylindre (charnière en y = +P/2, z = H)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=P / 2 + 0.006, depth=L + 0.012, location=(0, 0, H), rotation=(0, math.pi / 2, 0))
    c = objet_actif('couv_coffre')
    bm = bmesh.new()
    bm.from_mesh(c.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x > 0.001], context='VERTS')  # en coordonnées locales (cylindre tourné) : x local = −z monde
    bm.to_mesh(c.data)
    bm.free()
    s = c.modifiers.new('ep', 'SOLIDIFY')
    s.thickness = 0.01
    lisser(c, 40)
    peindre(c, bois)
    c_cercles = [tore_(f'ccercle{k}', P / 2 + 0.008, 0.004, (x, 0, H), fer, rot=(0, math.pi / 2, 0), n=32) for k, x in enumerate((-0.075, 0.075))]
    for cc in c_cercles:
        bm = bmesh.new()
        bm.from_mesh(cc.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x > 0.002], context='VERTS')
        bm.to_mesh(cc.data)
        bm.free()
    fermoir = cube('fermoir', (0, -P / 2 - 0.008, H + 0.005), (0.02, 0.004, 0.03), or_)
    couv = objet('couvercle', [c, fermoir] + c_cercles)
    couv.rotation_euler = (-0.0, 0, 0)
    enfant(couv, base, (0, P / 2, H))
    couv.rotation_euler = (-0.45, 0, 0)  # entrouvert : on voit le trésor
    emetteur('emet_bulles', base, (0, 0, H + 0.01))
    return base


def corail_branches(nom, couleur, graine):
    random.seed(graine)
    m = mat(nom, couleur, 0.7)
    parts = []

    def branche(p, d, L, r, niv):
        q = p + d * L
        pts = [p.lerp(q, u) + Vector((0.004 * math.sin(u * 7 + niv), 0.004 * math.cos(u * 5), 0)) for u in [i / 4 for i in range(5)]]
        parts.append(tube(f'{nom}_{len(parts)}', [tuple(v) for v in pts], r, m, res=2, effile=lambda u: 1 - 0.35 * u))
        if niv >= 3:
            parts.append(sphere(f'{nom}_b{len(parts)}', r * 0.85, tuple(q), m, seg=8))
            return
        for k in range(2 + (niv < 1)):
            nd = (d + Vector((random.uniform(-0.8, 0.8), random.uniform(-0.8, 0.8), 0.3))).normalized()
            branche(q, nd, L * 0.72, r * 0.72, niv + 1)
    branche(Vector((0, 0, 0)), Vector((0, 0, 1)), 0.08, 0.012, 0)
    return racine(objet(nom, parts))


def corail_cerveau():
    m = mat('corail_cerveau', (0.82, 0.72, 0.45), 0.8)
    s = sphere('cerveau', 0.07, (0, 0, 0.02), m, echelle=(1, 1, 0.7), seg=48)
    s = objet('corail_cerveau', [s])
    for v in s.data.vertices:
        n = v.co.normalized()
        v.co += n * 0.004 * math.sin(60 * (n.x + 0.6 * noise.noise(n * 3)) + 30 * n.y)
    poser_sur_zero(s)
    return racine(s)


def algue(k, h):
    """Grande algue (laminaire) : tige souple et frondes ondulées le long ; le jeu la fait onduler (plus fort en haut)."""
    random.seed(70 + k)
    vert = mat('algue', (0.18, 0.45, 0.16), 0.6)
    vert2 = mat('algue_claire', (0.35, 0.58, 0.2), 0.6)
    tige = tube(f'tige{k}', [(0.01 * math.sin(u * 5 + k), 0.008 * math.cos(u * 4), u * h) for u in [i / 12 for i in range(13)]], 0.004, vert, res=2, effile=lambda u: 1 - 0.5 * u)
    frondes = []
    for i in range(9):
        z = h * (0.12 + 0.09 * i)
        a = i * 2.4 + k
        f = sphere(f'fronde{k}_{i}', 0.03, (0.02 * math.cos(a), 0.02 * math.sin(a), z), vert2 if i % 2 else vert, echelle=(1.6, 0.25, 0.42), seg=12)
        f.rotation_euler = (0, -0.5, a)
        bosseler(f, 0.0, 1)
        frondes.append(f)
    return racine(objet(f'algue{k}', [tige] + frondes))


def coquille_st_jacques():
    """Coquille Saint-Jacques : éventail à côtes rayonnantes, oreillettes."""
    m = mat_vc('st_jacques', 0.5)
    bm = bmesh.new()
    nA, nR = 48, 14
    rows = []
    for j in range(nR + 1):
        r = 0.07 * j / nR
        row = []
        for i in range(nA + 1):
            a = -1.25 + 2.5 * i / nA
            ride = 0.0035 * abs(math.sin(i * math.pi * 16 / nA)) * (j / nR)
            z = 0.025 * (1 - (r / 0.07) ** 2) ** 0.5 + ride
            row.append(bm.verts.new((r * math.sin(a), r * math.cos(a) - 0.03, z)))
        rows.append(row)
    for j in range(nR):
        for i in range(nA):
            bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    me = bpy.data.meshes.new('st_jacques')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('st_jacques', me)
    bpy.context.collection.objects.link(ob)
    s = ob.modifiers.new('ep', 'SOLIDIFY')
    s.thickness = 0.003
    for p in ob.data.polygons:
        p.use_smooth = True
    peindre(ob, m)
    couleurs(ob, lambda v, n, p: (0.98, 0.62, 0.42) if (int((v.y + 0.03) * 160) % 3 == 0) else (1.0, 0.85, 0.72))
    oreilles = [cube(f'oreille{k}', (s_ * 0.012, -0.033, 0.004), (0.02, 0.012, 0.006), mat('st_j_or', (0.95, 0.7, 0.55), 0.5), biseau=0.002) for k, s_ in enumerate((-1, 1))]
    return racine(objet('st_jacques', [ob] + oreilles))


def etoile_de_mer():
    m = mat('etoile', (0.95, 0.42, 0.18), 0.75)
    bm = bmesh.new()
    n = 80
    centre = bm.verts.new((0, 0, 0.014))
    bord = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 0.022 + 0.055 * abs(math.cos(2.5 * a)) ** 2.2
        bord.append(bm.verts.new((r * math.cos(a), r * math.sin(a), 0.002)))
    mid = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = (0.022 + 0.055 * abs(math.cos(2.5 * a)) ** 2.2) * 0.55
        mid.append(bm.verts.new((r * math.cos(a), r * math.sin(a), 0.011 - 0.004 * r / 0.04)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((centre, mid[i], mid[j]))
        bm.faces.new((mid[i], bord[i], bord[j], mid[j]))
    bm.faces.new(list(reversed(bord)))
    me = bpy.data.meshes.new('etoile')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('etoile', me)
    bpy.context.collection.objects.link(ob)
    for p in ob.data.polygons:
        p.use_smooth = True
    peindre(ob, m)
    bosses = []
    for k in range(5):
        a = 2 * math.pi * k / 5
        for t in range(4):
            r = 0.012 + t * 0.012
            bosses.append(sphere(f'bosse{k}_{t}', 0.0032 - 0.0004 * t, (r * math.cos(a), r * math.sin(a), 0.012 - 0.0022 * t), mat('etoile_bosse', (1.0, 0.75, 0.45), 0.7), seg=8))
    return racine(objet('etoile', [ob] + bosses))


def conque():
    """Conque en spirale : suite de sphères qui grossissent le long d'une spirale conique."""
    m = mat('conque', (0.98, 0.86, 0.72), 0.35)
    m2 = mat('conque_rose', (0.97, 0.6, 0.55), 0.25)
    parts = []
    for i in range(22):
        u = i / 21
        a = u * 4.2 * math.pi
        r = 0.004 + 0.03 * u
        x = 0.07 * (1 - u) - 0.03
        parts.append(sphere(f'spire{i}', r, (x, r * 0.8 * math.cos(a), r * 0.8 * math.sin(a) + 0.035), m, seg=14))
    levre = sphere('levre', 0.03, (-0.05, 0.0, 0.03), m2, echelle=(0.9, 0.7, 1.0), seg=20)
    ob = objet('conque', parts + [levre])
    bosseler(ob, 0.002, 90, 1.2)
    poser_sur_zero(ob)
    return racine(ob)


def palourde():
    """Palourde géante : valve du bas posée, valve du haut (enfant « valve », charnière à l'arrière) qui s'ouvre sur une perle."""
    m = mat_vc('palourde', 0.5)

    def valve(nom, haut):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=16, radius=0.06, location=(0, 0, 0))
        v = objet_actif(nom)
        bm = bmesh.new()
        bm.from_mesh(v.data)
        bmesh.ops.delete(bm, geom=[x for x in bm.verts if x.co.z < -0.0001], context='VERTS')
        for x in bm.verts:
            a = math.atan2(x.co.y, x.co.x)
            x.co.z *= 0.42
            x.co += Vector((math.cos(a), math.sin(a), 0)) * 0.0025 * max(0.0, math.sin(a * 14)) * (1 - x.co.z / 0.025)
        bm.to_mesh(v.data)
        bm.free()
        s = v.modifiers.new('ep', 'SOLIDIFY')
        s.thickness = 0.003
        for p in v.data.polygons:
            p.use_smooth = True
        peindre(v, m)
        couleurs(v, lambda co, n, p: (0.55, 0.62, 0.78) if co.length > 0.05 else (0.82, 0.86, 0.94))
        if not haut:
            v.rotation_euler = (math.pi, 0, 0)
            v.location = (0, 0, 0.026)
        return v
    bas = valve('valve_bas', False)
    perle = sphere('grosse_perle', 0.016, (0, -0.01, 0.034), mat('perle_brille', (0.97, 0.95, 1.0), 0.05, 0.3, emission=(0.3, 0.3, 0.35), force=0.5), seg=20)
    chair = sphere('chair', 0.045, (0, 0, 0.025), mat('chair_palourde', (0.98, 0.72, 0.68), 0.3), echelle=(1, 1, 0.2), seg=20)
    base = racine(objet('palourde', [bas, perle, chair]))
    h = valve('valve_haut', True)
    h.location = (0, 0, 0.026)
    hv = objet('valve', [h])
    enfant(hv, base, (0, 0.058, 0.026))
    return base


def poisson(nom, coul, rayures):
    """Poisson (vue latérale arrondie) : corps à rayures (couleurs des sommets), nageoires ; queue (enfant « queue ») qui bat."""
    m = mat_vc(nom + '_peau', 0.35)
    corps = sphere(nom + '_corps', 0.05, (0, 0, 0), m, echelle=(1.0, 0.38, 0.62), seg=32)
    corps = objet(nom + '_c', [corps])

    def peau(v, n, p):
        if rayures:
            x = v.x
            for c in (0.025, -0.012, -0.04):
                if abs(x - c) < 0.006:
                    return (0.05, 0.05, 0.05) if abs(x - c) > 0.0045 else (0.98, 0.98, 0.98)
        return coul if v.z > -0.018 or rayures else (0.95, 0.85, 0.3)
    couleurs(corps, peau)
    noir = mat('oeil_noir', (0.02, 0.02, 0.02), 0.1)
    yeux = [sphere(f'{nom}_oeil{k}', 0.0075, (0.032, s * 0.016, 0.008), mat('oeil_blanc', (0.95, 0.95, 0.95), 0.1), seg=12) for k, s in enumerate((-1, 1))]
    pup = [sphere(f'{nom}_pup{k}', 0.0045, (0.036, s * 0.021, 0.009), noir, seg=10) for k, s in enumerate((-1, 1))]
    nm = mat(nom + '_nageoire', tuple(c * 0.8 for c in coul), 0.4)
    dors = sphere(nom + '_dors', 0.025, (-0.005, 0, 0.03), nm, echelle=(1.3, 0.12, 0.6), seg=12)
    pect = [sphere(f'{nom}_pect{k}', 0.012, (0.012, s * 0.02, -0.01), nm, echelle=(1.2, 0.2, 0.7), rot=(s * 0.5, 0, 0.3), seg=10) for k, s in enumerate((-1, 1))]
    base = racine(objet(nom, [corps, dors] + yeux + pup + pect))
    q = sphere(nom + '_q', 0.024, (-0.068, 0, 0), nm, echelle=(1.0, 0.12, 1.0), seg=14)
    queue = objet(nom + '_queue', [q])
    enfant(queue, base, (-0.048, 0, 0))
    return base


def marin():
    vider()
    MATS.clear()
    decor2.MATS.clear()
    ancre()
    coffre()
    corail_branches('corail_rouge', (0.85, 0.22, 0.2), 3)
    corail_branches('corail_orange', (0.98, 0.55, 0.2), 9)
    corail_branches('corail_violet', (0.55, 0.3, 0.7), 14)
    corail_cerveau()
    for k, h in enumerate((0.42, 0.34, 0.5)):
        algue(k, h)
    coquille_st_jacques()
    etoile_de_mer()
    conque()
    palourde()
    poisson('clown', (0.98, 0.45, 0.08), True)
    poisson('chirurgien', (0.12, 0.35, 0.9), False)
    exporter3('decor-marin')


# ======================================================================================= GÂTEAU GÉANT
def bougie(k, coul):
    """Bougie torsadée à rayures, coulures de cire, mèche ; « flamme » (enfant) et « emet_lueur »."""
    m = mat_vc(f'bougie{k}', 0.4)
    H = 0.2
    corps = rev(f'b{k}', [(0.0, 0.0), (0.016, 0.0), (0.016, H), (0.012, H + 0.004), (0.0, H + 0.004)], m, 48)
    corps = objet(f'bougie_corps{k}', [corps])
    bm = bmesh.new()
    bm.from_mesh(corps.data)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 0.05], cuts=24)
    for v in bm.verts:
        a = v.co.z * 30
        x, y = v.co.x, v.co.y
        v.co.x, v.co.y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        rr = Vector((v.co.x, v.co.y)).length
        if rr > 0.01 and v.co.z < H:
            ang = math.atan2(v.co.y, v.co.x)
            f = 1 + 0.08 * math.cos(4 * (ang - a))
            v.co.x *= f
            v.co.y *= f
    bm.to_mesh(corps.data)
    bm.free()

    def rayures(v, n, p):
        ang = math.atan2(v.y, v.x) - v.z * 30
        return coul if math.sin(2 * ang) > 0 else (0.98, 0.97, 0.95)
    couleurs(corps, rayures)
    cire = mat('cire', (0.98, 0.95, 0.9), 0.3)
    coulures = [sphere(f'coul{k}_{i}', 0.005, (0.016 * math.cos(i * 2.1), 0.016 * math.sin(i * 2.1), H - 0.012 - 0.008 * i), cire, echelle=(1, 1, 2.6 + i), seg=10) for i in range(3)]
    meche = cyl(f'meche{k}', 0.0012, 0.014, (0, 0, H + 0.01), mat('meche', (0.05, 0.04, 0.03), 0.9), n=6)
    base = racine(objet(f'bougie{k}', [corps, meche] + coulures))
    fl_c = flamme_forme(f'flc{k}', mat('flamme_coeur', (1, 0.9, 0.6), 0.5, emission=(1.0, 0.85, 0.5), force=1.6), h=0.042, r=0.0085)
    fl_c.location = (0, 0, H + 0.012)
    fl_b = flamme_forme(f'flb{k}', mat('flamme_bleue_b', (0.2, 0.3, 1.0), 0.5, emission=(0.2, 0.35, 1.0), force=2.0), h=0.008, r=0.0035)
    fl_b.location = (0, 0, H + 0.011)
    flamme = objet(f'flamme{k}', [fl_c, fl_b])
    enfant(flamme, base, (0, 0, H + 0.012))
    emetteur(f'emet_lueur{k}', base, (0, 0, H + 0.03))
    return base


def cupcake():
    """Cupcake : caissette plissée, glaçage en spirale, vermicelles colorés, cerise avec sa queue."""
    caissette = mat_vc('caissette', 0.6)
    bm = bmesh.new()
    n = 72
    for j, (r, z) in enumerate(((0.04, 0.0), (0.052, 0.055))):
        pass
    bot = [bm.verts.new((0.04 * math.cos(2 * math.pi * i / n), 0.04 * math.sin(2 * math.pi * i / n), 0)) for i in range(n)]
    top = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 0.052 + 0.003 * (1 if i % 2 else -1)
        top.append(bm.verts.new((r * math.cos(a), r * math.sin(a), 0.055)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bm.faces.new(list(reversed(bot)))
    me = bpy.data.meshes.new('caissette')
    bm.to_mesh(me)
    bm.free()
    c = bpy.data.objects.new('caissette', me)
    bpy.context.collection.objects.link(c)
    peindre(c, caissette)
    couleurs(c, lambda v, nn, p: (0.35, 0.75, 0.95) if int((math.atan2(v.y, v.x) + 4) * 12) % 2 else (0.98, 0.98, 0.98))
    gateau = rev('gateau_cc', [(0.0, 0.05), (0.05, 0.05), (0.054, 0.065), (0.0, 0.07)], mat('genoise', (0.62, 0.38, 0.18), 0.8), 48)
    creme = mat('creme_rose', (1.0, 0.72, 0.82), 0.35)
    pts = []
    for i in range(140):
        u = i / 139
        a = u * 3.6 * 2 * math.pi
        r = 0.045 * (1 - u) + 0.004
        pts.append((r * math.cos(a), r * math.sin(a), 0.07 + 0.065 * u))
    spirale = tube('creme', pts, 0.016, creme, res=4, effile=lambda u: 1 - 0.55 * u)
    random.seed(11)
    vermicelles = []
    cols = [(1, 0.25, 0.45), (1, 0.85, 0.2), (0.3, 0.75, 1), (0.45, 0.9, 0.45), (0.7, 0.5, 1)]
    for k in range(46):
        u = random.random()
        a = random.random() * 2 * math.pi
        r = 0.045 * (1 - u) + 0.02
        vermicelles.append(cyl(f'verm{k}', 0.0018, 0.008, (r * math.cos(a), r * math.sin(a), 0.08 + 0.05 * u), mat(f'verm{k % 5}', cols[k % 5], 0.3), n=6,
                               rot=(random.uniform(0, 3), random.uniform(0, 3), 0)))
    cerise = sphere('cerise_cc', 0.017, (0, 0, 0.148), mat('cerise', (0.7, 0.02, 0.06), 0.12), seg=20)
    queue = tube('queue_cc', [(0, 0, 0.16), (0.004, 0, 0.175), (0.012, 0.002, 0.19)], 0.0016, mat('queue_cerise', (0.3, 0.45, 0.12), 0.6), res=1)
    return racine(objet('cupcake', [c, gateau, spirale, cerise, queue] + vermicelles))


def macarons():
    """Pile de 3 macarons (coques à collerette, ganache) + un macaron posé à côté."""
    parts = []
    for k, (coul, gan) in enumerate((((0.6, 0.85, 0.6), (0.95, 0.95, 0.85)), ((1.0, 0.65, 0.75), (0.75, 0.15, 0.3)), ((0.75, 0.6, 0.95), (0.98, 0.9, 0.5)), ((0.98, 0.85, 0.45), (0.55, 0.32, 0.15)))):
        z0 = 0.036 * k if k < 3 else 0.0
        dx = 0.0 if k < 3 else 0.075
        m = mat(f'coque{k}', coul, 0.55)
        for s in (0, 1):
            zz = z0 + (0.0 if s == 0 else 0.019)
            coque = rev(f'coque{k}_{s}', [(0.0, 0.0), (0.03, 0.0), (0.033, 0.004), (0.032, 0.009), (0.024, 0.013), (0.0, 0.015)] if s else
                        [(0.0, 0.0), (0.024, 0.002), (0.032, 0.006), (0.033, 0.011), (0.03, 0.015), (0.0, 0.015)], m, 40)
            coque.location = (dx, 0, zz)
            bosseler(coque, 0.0, 1)
            collerette = tore_(f'pied{k}_{s}', 0.0315, 0.0022, (dx, 0, zz + (0.003 if s else 0.012)), m, n=40)
            bosseler(collerette, 0.0012, 400, k + s)
            parts += [coque, collerette]
        parts.append(cyl(f'ganache{k}', 0.029, 0.006, (dx, 0, z0 + 0.017), mat(f'ganache{k}', gan, 0.4), n=32))
    return racine(objet('macarons', parts))


def fraise():
    rouge = mat('fraise', (0.88, 0.07, 0.1), 0.25)
    graine = mat('akene', (0.98, 0.85, 0.35), 0.4)
    vert = mat('collerette_verte', (0.2, 0.55, 0.15), 0.5)
    f = rev('fraise_c', [(0.0, 0.0), (0.012, 0.006), (0.026, 0.025), (0.03, 0.045), (0.026, 0.056), (0.012, 0.06), (0.0, 0.06)], rouge, 32)
    graines = []
    for i in range(7):
        z = 0.008 + i * 0.0068
        rr = 0.012 + 0.018 * math.sin(min(math.pi / 2, z / 0.045 * math.pi / 2))
        for j in range(8):
            a = j * 2 * math.pi / 8 + i * 0.4
            graines.append(sphere(f'ak{i}_{j}', 0.0018, (rr * math.cos(a), rr * math.sin(a), z), graine, echelle=(1, 1, 1.6), seg=6))
    feuilles = [cone(f'sep{k}', 0.008, 0.0, 0.03, (0.012 * math.cos(k * 1.26), 0.012 * math.sin(k * 1.26), 0.061), vert, n=4,
                     rot=(0, math.pi / 2 - 0.25, k * 1.26)) for k in range(5)]
    for fe in feuilles:
        fe.scale = (1, 1, 0.3)
    ob = objet('fraise', [f] + graines + feuilles)
    ob.rotation_euler = (0, math.pi / 2 - 0.15, 0)
    bpy.ops.object.transform_apply(rotation=True)
    poser_sur_zero(ob)
    return racine(ob)


def cerises():
    m = mat('cerise', (0.7, 0.02, 0.06), 0.12)
    q = mat('queue_cerise', (0.3, 0.45, 0.12), 0.6)
    parts = []
    for k, (x, y) in enumerate(((-0.025, 0.0), (0.025, 0.008))):
        c = rev(f'cer{k}', [(0.0, 0.0), (0.012, 0.002), (0.022, 0.014), (0.023, 0.026), (0.016, 0.042), (0.004, 0.044), (0.0, 0.04)], m, 32)
        c.location = (x, y, 0)
        parts.append(c)
        parts.append(tube(f'qc{k}', [(x + (0 - x) * u, y + (0 - y) * u, 0.04 + 0.06 * math.sin(u * math.pi * 0.5)) for u in [i / 8 for i in range(9)]], 0.0017, q, res=1))
    feuille = sphere('feuille_cer', 0.02, (0.012, 0.0, 0.1), mat('feuille_cerise', (0.25, 0.6, 0.18), 0.5), echelle=(1.6, 0.7, 0.1), rot=(0, -0.3, 0.4), seg=12)
    return racine(objet('cerises', parts + [feuille]))


def sucette():
    """Sucette en spirale (deux couleurs) sur son bâton, couchée."""
    a1 = mat('sucre_rouge', (0.95, 0.15, 0.35), 0.15)
    a2 = mat('sucre_blanc', (0.98, 0.95, 0.95), 0.15)
    parts = []
    for s, m in ((0.0, a1), (math.pi, a2)):
        pts = []
        for i in range(120):
            u = i / 119
            a = u * 4 * 2 * math.pi + s
            r = 0.004 + 0.052 * u
            pts.append((r * math.cos(a), r * math.sin(a), 0.0))
        parts.append(tube(f'spirale{int(s)}', pts, 0.0075, m, res=3))
    disque = cyl('disque_suc', 0.054, 0.011, (0, 0, 0), a2, n=48)
    baton = cyl('baton', 0.0045, 0.16, (0, -0.135, 0), mat('baton', (0.97, 0.96, 0.92), 0.7), n=12, rot=(math.pi / 2, 0, 0))
    ob = objet('sucette', parts + [disque, baton])
    poser_sur_zero(ob)
    return racine(ob)


def chocolat():
    """Tablette de chocolat dans son papier doré (un carré cassé posé à côté)."""
    choco = mat('chocolat', (0.24, 0.12, 0.06), 0.35)
    papier = mat('papier_dore', (0.95, 0.72, 0.25), 0.25, 1.0)
    parts = [cube('papier', (0, -0.03, 0.002), (0.13, 0.12, 0.004), papier)]
    for i in range(4):
        for j in range(3):
            if (i, j) == (3, 2):
                continue
            parts.append(cube(f'carre{i}{j}', (-0.045 + i * 0.03, 0.02 - j * 0.03, 0.009), (0.027, 0.027, 0.01), choco, biseau=0.003, seg=2))
    parts.append(cube('dalle', (0, -0.01, 0.005), (0.12, 0.09, 0.005), choco))
    parts.append(cube('carre_casse', (0.09, 0.05, 0.007), (0.027, 0.027, 0.01), choco, rot=(0.15, 0.1, 0.5), biseau=0.003))
    return racine(objet('chocolat', parts))


def gateau():
    vider()
    MATS.clear()
    decor2.MATS.clear()
    for k, c in enumerate(((0.95, 0.25, 0.5), (0.3, 0.7, 0.98), (1.0, 0.8, 0.2), (0.5, 0.85, 0.45))):
        bougie(k, c)
    cupcake()
    macarons()
    fraise()
    cerises()
    sucette()
    chocolat()
    exporter3('decor-gateau')


# ======================================================================================= VOLCAN
def volcan():
    """Volcan : cône de basalte bosselé, cratère avec lave (enfant « lave »), coulées de lave sur les flancs (enfant « coulees »),
    « emet_panache » au sommet."""
    basalte = mat('basalte', (0.2, 0.18, 0.165), 0.9)
    prof = [(0.0, 0.0), (0.42, 0.0), (0.36, 0.04), (0.26, 0.13), (0.16, 0.23), (0.09, 0.28), (0.075, 0.29), (0.06, 0.27), (0.0, 0.25)]
    c = rev('cone_v', prof, basalte, 64)
    c = objet('volcan_cone', [c])
    bm = bmesh.new()
    bm.from_mesh(c.data)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)
    bm.to_mesh(c.data)
    bm.free()
    bosseler(c, 0.018, 12, 1.4)
    bosseler(c, 0.005, 45, 7.7)
    for v in c.data.vertices:
        if v.co.z < 0.002:
            v.co.z = 0.0
    lave_m = mat('lave', (0.9, 0.12, 0.01), 0.4, emission=(1.0, 0.16, 0.01), force=1.3)
    base = racine(objet('volcan', [c]))
    lave = rev('lave_cratere', [(0.0, 0.258), (0.07, 0.258), (0.0, 0.262)], lave_m, 32)
    lave = objet('lave', [lave])
    bosseler(lave, 0.004, 80, 2.2)
    enfant(lave, base, (0, 0, 0.258))
    coul = []
    for k, a in enumerate((0.4, 2.3, 4.4)):
        pts = []
        for i in range(16):
            u = i / 15
            r = 0.075 + 0.33 * u
            ext = [(0.42, 0.0), (0.36, 0.04), (0.26, 0.13), (0.16, 0.23), (0.09, 0.28), (0.075, 0.29)][::-1]  # flanc extérieur du cône
            z = next(z0 + (z1 - z0) * (r - r0) / (r1 - r0) for (r0, z0), (r1, z1) in zip(ext, ext[1:]) if r0 <= r <= r1) + 0.014
            aa = a + 0.25 * math.sin(u * 5 + k)
            pts.append((r * math.cos(aa), r * math.sin(aa), z))
        coul.append(tube(f'coulee{k}', pts, 0.008, lave_m, res=2, effile=lambda u: 1 - 0.5 * u))
    coulees = objet('coulees', coul)
    enfant(coulees, base, (0, 0, 0))
    emetteur('emet_panache', base, (0, 0, 0.29))
    emetteur('emet_lueur', base, (0, 0, 0.35))
    return base


def rocher_braise(k, r):
    """Rocher de lave fendu : 4 éclats de basalte écartés autour d'un cœur incandescent (enfant « braise »)."""
    random.seed(90 + k)
    basalte = mat('basalte', (0.2, 0.18, 0.165), 0.9)
    eclats = []
    for i in range(4):
        a = i * math.pi / 2 + 0.3 * k
        e = ico(f'eclat{k}_{i}', r * 0.62, (r * 0.44 * math.cos(a), r * 0.44 * math.sin(a), r * 0.5), basalte, subdiv=2,
                echelle=(1.0, 0.85, 0.9))
        e = objet(f'eclat{k}_{i}', [e])
        bosseler(e, r * 0.12, 25 / r * 0.05, k * 3 + i)
        for p in e.data.polygons:
            p.use_smooth = False
        eclats.append(e)
    ob = objet(f'rocher{k}', eclats)
    poser_sur_zero(ob)
    base = racine(ob)
    coeur = ico(f'coeur{k}', r * 0.5, (0, 0, r * 0.5), mat('braise', (1.0, 0.3, 0.02), 0.5, emission=(1.0, 0.2, 0.01), force=1.6), subdiv=2)
    coeur = objet(f'braise{k}', [coeur])
    enfant(coeur, base, (0, 0, r * 0.5))
    return base


def mare_de_lave():
    """Mare de lave (enfant « lave ») bordée de basalte, avec des plaques de croûte qui dérivent (enfant « croute »)."""
    basalte = mat('basalte', (0.2, 0.18, 0.165), 0.9)
    random.seed(3)
    bord = []
    for i in range(14):
        a = i * 2 * math.pi / 14
        b = ico(f'bord{i}', 0.03 + 0.012 * random.random(), (0.16 * math.cos(a) * 1.25, 0.16 * math.sin(a), 0.008), basalte, subdiv=1, echelle=(1.3, 1, 0.55))
        bosseler(b, 0.006, 40, i)
        bord.append(b)
    socle = cyl('socle_mare', 0.17, 0.006, (0, 0, 0.003), basalte, n=40)
    socle.scale = (1.25, 1, 1)
    base = racine(objet('mare', bord + [socle]))
    lave = cyl('lave_mare', 0.16, 0.004, (0, 0, 0.008), mat('lave', (0.9, 0.12, 0.01), 0.4, emission=(1.0, 0.16, 0.01), force=1.3), n=48)
    lave.scale = (1.25, 1, 1)
    lave = objet('lave_flaque', [lave])
    enfant(lave, base, (0, 0, 0.008))
    croutes = []
    for i in range(7):
        a = random.random() * 6.28
        d = random.random() * 0.1
        cr = cyl(f'croute{i}', 0.022 + 0.015 * random.random(), 0.004, (d * math.cos(a) * 1.2, d * math.sin(a), 0.011), mat('croute', (0.14, 0.11, 0.1), 0.95), n=7)
        bosseler(cr, 0.004, 60, i)
        croutes.append(cr)
    croute = objet('croute', croutes)
    enfant(croute, base, (0, 0, 0.011))
    emetteur('emet_bulles_lave', base, (0, 0, 0.012))
    emetteur('emet_lueur_mare', base, (0, 0, 0.08))
    return base


def obsidienne():
    """Amas de cristaux d'obsidienne (prismes hexagonaux pointus, noir vitreux aux reflets violets)."""
    m = mat('obsidienne', (0.05, 0.03, 0.07), 0.05, 0.2)
    random.seed(8)
    parts = []
    for i in range(7):
        h = 0.06 + 0.08 * random.random()
        r = 0.012 + 0.008 * random.random()
        c = rev(f'cristal{i}', [(0.0, 0.0), (r, 0.0), (r, h), (0.0, h + r * 1.8)], m, 6)
        c.rotation_euler = (random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5), random.random())
        c.location = (random.uniform(-0.03, 0.03), random.uniform(-0.03, 0.03), 0)
        for p in c.data.polygons:
            p.use_smooth = False
        parts.append(c)
    ob = objet('obsidienne', parts)
    for v in ob.data.vertices:
        if v.co.z < 0:
            v.co.z = 0
    return racine(ob)


def fumerolle(k):
    """Petite cheminée de soufre (dépôts jaunes) qui fume : « emet_fumerolle »."""
    basalte = mat('basalte', (0.2, 0.18, 0.165), 0.9)
    soufre = mat('soufre', (0.92, 0.82, 0.2), 0.8)
    c = rev(f'chem{k}', [(0.0, 0.0), (0.06, 0.0), (0.045, 0.03), (0.028, 0.06), (0.02, 0.065), (0.012, 0.055), (0.0, 0.05)], basalte, 32)
    c = objet(f'chem_{k}', [c])
    bosseler(c, 0.006, 40, k + 0.5)
    depots = [sphere(f'depot{k}_{i}', 0.008, (0.024 * math.cos(i * 1.3), 0.024 * math.sin(i * 1.3), 0.055 - 0.004 * (i % 3)), soufre, echelle=(1.4, 1, 0.6), seg=8) for i in range(6)]
    base = racine(objet(f'fumerolle{k}', [c] + depots))
    emetteur(f'emet_fumerolle{k}', base, (0, 0, 0.065))
    return base


def volcan_theme():
    vider()
    MATS.clear()
    decor2.MATS.clear()
    volcan()
    for k, r in enumerate((0.07, 0.05, 0.09, 0.045)):
        rocher_braise(k, r)
    mare_de_lave()
    obsidienne()
    for k in range(2):
        fumerolle(k)
    exporter3('decor-volcan')


THEMES = {'cuisine': cuisine, 'espace': espace, 'marin': marin, 'gateau': gateau, 'volcan': volcan_theme}

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else list(THEMES)
    for t in args:
        THEMES[t]()
