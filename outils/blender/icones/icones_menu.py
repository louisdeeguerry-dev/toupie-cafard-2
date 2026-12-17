# 17/12 soir (Louis : « que nos icônes aient de la personnalité, pas des emojis de téléphone ») : icônes maison du menu,
# modelées et rendues dans Blender, style « jouet » commun : formes rondes et épaisses, contour sombre, palette du jeu
# (orange toupie, laiton, bois, crème), chaque icône a un clin d'œil au jeu (toupie, cafard).
# Lancer : blender -b --python outils/blender/icones/icones_menu.py  → assets/icones-maison/<nom>.png (512 px, fond transparent)
import bpy, math, os
from mathutils import Vector
SORTIE = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'assets', 'icones-maison')
os.makedirs(SORTIE, exist_ok=True)

def vider():
    bpy.ops.wm.read_factory_settings(use_empty=True)

MATS = {}
# 17/12 soir (Louis : « 3D brillante premium ») : plus de contour noir, matières vernies et métalliques, reflets d'un studio (HDRI),
# lumière dorée. Ancien style « jouet à contour » : STYLE = 'jouet' (ou argument --jouet).
import sys as _s
STYLE = 'jouet' if '--jouet' in _s.argv else 'premium'
HDRI = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'assets', 'hdri', 'studio_small_09_1k.hdr')
def mat(nom, couleur, rough=0.45, metal=0.0, emis=None):
    if nom in MATS: return MATS[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*couleur, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emis: b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = 2.0
    if STYLE == 'premium':  # vernis brillant : rugosité basse, couche de laque (coat), métal plus poli
        b.inputs['Roughness'].default_value = rough * (0.35 if metal > 0.5 else 0.5)
        if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = 0.0 if metal > 0.5 else 1.0; b.inputs['Coat Roughness'].default_value = 0.03
    MATS[nom] = m; return m

def hexa(h):
    h = h.lstrip('#'); return tuple((int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4))

def contour(o, ep=0.07):
    if STYLE == 'premium': return o
    """Contour sombre façon dessin animé : coque inversée (Solidify, normales retournées, faces arrière seules)."""
    noir = MATS.get('contour')
    if not noir:
        noir = mat('contour', hexa('#2a160a'), 1.0); noir.use_backface_culling = True
    o.data.materials.append(noir)
    s = o.modifiers.new('contour', 'SOLIDIFY'); s.thickness = ep; s.offset = 1; s.use_flip_normals = True; s.material_offset = len(o.data.materials) - 1
    return o

def doux(o, n=2):
    b = o.modifiers.new('biseau', 'BEVEL'); b.width = 0.06 if STYLE == 'premium' else 0.04; b.segments = 4
    sub = o.modifiers.new('lisse', 'SUBSURF'); sub.levels = n; sub.render_levels = n
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth()
    return o

def obj(prim, m, loc=(0, 0, 0), rot=(0, 0, 0), ech=(1, 1, 1), lisse=True, **kw):
    getattr(bpy.ops.mesh, 'primitive_' + prim + '_add')(location=loc, rotation=[math.radians(a) for a in rot], **kw)
    o = bpy.context.object; o.scale = ech; o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True)
    if lisse: doux(o, 1)
    contour(o)
    return o

def toupie(loc=(0, 0, 0), echelle=1.0, couleur='#ff8a2a', incl=(0, 0, 0)):
    """La toupie du jeu : longue pointe d'acier, disque épais coloré, couronne sombre, bille chromée (v2 : plus haute)."""
    e = echelle
    corps = mat('toupie' + couleur, hexa(couleur), 0.3); acier = mat('acier', hexa('#dfe3ec'), 0.18, 0.95); sombre = mat('sombre', hexa('#2b1d18'), 0.45)
    parts = [obj('cone', acier, (0, 0, 0.3 * e), (180, 0, 0), (0.26 * e, 0.26 * e, 0.36 * e), vertices=32),
             obj('cylinder', corps, (0, 0, 0.62 * e), ech=(0.8 * e, 0.8 * e, 0.17 * e), vertices=48),
             obj('cylinder', sombre, (0, 0, 0.84 * e), ech=(0.5 * e, 0.5 * e, 0.08 * e), vertices=48),
             obj('uv_sphere', acier, (0, 0, 0.98 * e), ech=(0.19 * e, 0.19 * e, 0.19 * e))]
    vide = bpy.data.objects.new('toupie', None); bpy.context.collection.objects.link(vide)
    for p in parts: p.parent = vide
    vide.location = loc; vide.rotation_euler = [math.radians(a) for a in incl]
    return vide

def cafard(loc, rot=0, e=1.0):
    """Petit cafard autocollant (corps brun luisant, tête, antennes)."""
    brun = mat('cafard', hexa('#5a2e14'), 0.25); tete = mat('cafardTete', hexa('#2e170a'), 0.3)
    c = obj('uv_sphere', brun, loc, (0, 0, rot), (0.32 * e, 0.2 * e, 0.09 * e))
    t = obj('uv_sphere', tete, (loc[0] + 0.3 * e * math.cos(math.radians(rot)), loc[1] + 0.3 * e * math.sin(math.radians(rot)), loc[2]), ech=(0.11 * e, 0.11 * e, 0.07 * e))
    return c

def scene_rendu(nom, cadre=None):
    # v2 (critique DA) : même angle 3/4 pour toutes, lumière haut-gauche, liseré clair, icône cadrée à ~80 % du carré
    sc = bpy.context.scene
    ids = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in ids else 'BLENDER_EEVEE'
    sc.render.resolution_x = sc.render.resolution_y = 512; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast' if False else 'None'
    w = bpy.data.worlds.new('m'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.6, 0.55, 0.5, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    if STYLE == 'premium' and os.path.exists(HDRI):
        nt = w.node_tree; env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDRI)
        nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color']); nt.nodes['Background'].inputs[1].default_value = 1.1
        try: sc.eevee.use_raytracing = True
        except Exception: pass
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in sc.objects if o.type == 'MESH' for c in o.bound_box]
    dirc = Vector((0.35, -1, 0.34)).normalized()
    centre = sum(pts, Vector()) / len(pts)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.location = centre + dirc * 12
    cam.rotation_euler = (centre - cam.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.view_layer.update()
    m = cam.matrix_world.to_3x3(); dr, up = m.col[0], m.col[1]
    xs = [(p - centre).dot(dr) for p in pts]; ys = [(p - centre).dot(up) for p in pts]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    cam.location += dr * cx + up * cy
    cam.data.ortho_scale = cadre or max(max(xs) - min(xs), max(ys) - min(ys)) / 0.8
    for nomL, pos, puis, coul in ([('cle', (-4, -4, 7), 1300, (1, 0.86, 0.62)), ('liseré', (3, 5, 3), 1800, (1, 0.9, 0.7)), ('face', (0, -6, 2), 200, (1, 1, 1))] if STYLE == 'premium' else [('cle', (-4, -4, 7), 1100, (1, 0.94, 0.84)), ('liseré', (3, 5, 3), 1400, (0.7, 0.85, 1)), ('face', (0, -6, 2), 220, (1, 1, 1))]):
        L = bpy.data.objects.new(nomL, bpy.data.lights.new(nomL, 'AREA')); L.data.energy = puis; L.data.size = 4; L.data.color = coul
        sc.collection.objects.link(L); L.location = centre + Vector(pos); L.rotation_euler = (centre - L.location).to_track_quat('-Z', 'Y').to_euler()
    if STYLE == 'premium':
        sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.use_denoising = True
        try: sc.cycles.device = 'GPU'
        except Exception: pass
        sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.15  # AgX délavait les couleurs
        sc.objects['cle'].location = centre + Vector((-1.5, -1.5, 8))  # lumière principale plus haute : ombre courte sous l'objet
        try: w.node_tree.nodes['Background'].inputs[1].default_value = 0.5
        except Exception: pass
        zmin = min(p.z for p in pts)
        bpy.ops.mesh.primitive_plane_add(size=30, location=(centre.x, centre.y, zmin)); sol = bpy.context.object; sol.is_shadow_catcher = True
        for L in [o for o in sc.objects if o.type == 'LIGHT']: L.data.size = 1.5
        sc.objects['cle'].data.color = (1, 0.82, 0.58); sc.objects['cle'].data.energy = 1700
        sc.objects['liseré'].data.color = (0.55, 0.72, 1); sc.objects['liseré'].data.energy = 2200
    sc.render.filepath = os.path.join(SORTIE, nom + '.png'); bpy.ops.render.render(write_still=True)

# ------------------------------------------------------------------ les 6 icônes du menu (v2, après la critique DA)
def etincelle(loc, e=1.0, coul='#ffe14a'):
    """Étoile d'étincelle : 4 pointes en cônes, jaune lumineux."""
    m = mat('eclat' + coul, hexa(coul), 0.3, 0, hexa('#ffc21a'))
    obj('uv_sphere', m, loc, ech=(0.14 * e, 0.14 * e, 0.14 * e))
    for a in (0, 90, 180, 270):
        r = math.radians(a)
        obj('cone', m, (loc[0] + 0.24 * e * math.cos(r), loc[1], loc[2] + 0.24 * e * math.sin(r)), (0, 90 - a, 0), (0.09 * e, 0.09 * e, 0.22 * e), lisse=False, vertices=4)

def accueil():
    obj('cube', mat('mur', hexa('#ffb347')), (0, 0, 0.55), ech=(0.75, 0.6, 0.55))
    obj('cone', mat('tuile', hexa('#e0392a'), 0.4), (0, 0, 1.52), (0, 0, 45), (1.25, 1.05, 0.46), vertices=4)
    obj('cube', mat('bois', hexa('#8a4a22')), (0.0, -0.6, 0.38), ech=(0.2, 0.04, 0.36))
    for x in (-0.45, 0.45): obj('cube', mat('vitre', hexa('#7fd2ff'), 0.1), (x, -0.6, 0.68), ech=(0.15, 0.04, 0.15))
    obj('cube', mat('brique', hexa('#b5402c')), (0.45, 0.1, 1.7), ech=(0.14, 0.14, 0.3))
    toupie((0.45, 0.1, 1.93), 0.88, incl=(0, 30, 0))  # la toupie plantée dans la cheminée, inclinée
    scene_rendu('accueil')

def atelier():
    toupie((-0.25, 0.1, 0.0), 1.15, incl=(0, -10, 0))
    or_ = mat('or', hexa('#ffc93a'), 0.25, 0.9); manche = mat('manche', hexa('#e0392a'), 0.4)
    # grosse clé à molette plantée en diagonale : manche rouge épais, tête dorée à deux mâchoires
    import mathutils
    obj('cylinder', manche, (0.1, -0.75, 0.75), (0, 45, 0), (0.2, 0.2, 0.85), vertices=24)
    obj('cylinder', or_, (0.1, -0.75, 0.75), (0, 45, 0), (0.22, 0.22, 0.2), vertices=24)  # bague dorée
    obj('cube', or_, (0.72, -0.75, 1.37), (0, 45, 0), (0.36, 0.17, 0.14))  # tête
    for d in (-1, 1): obj('cube', or_, (0.72 + 0.27 * d * 0.707 + 0.2, -0.75, 1.37 - 0.27 * d * 0.707 + 0.2), (0, 45, 0), (0.1, 0.17, 0.24))  # mâchoires du U
    scene_rendu('atelier')

def boutique():
    carton = mat('carton', hexa('#f09a3e'), 0.6)
    obj('cube', carton, (0, 0, 0.38), ech=(0.6, 0.5, 0.38))
    rouge, blanc = mat('rayeR', hexa('#e0392a'), 0.4), mat('rayeB', hexa('#fff3e0'), 0.4)
    obj('cube', blanc, (0, -0.62, 0.86), (-25, 0, 0), (0.72, 0.34, 0.05))  # auvent : une planche blanche accrochée au carton
    for k in range(4): obj('cube', rouge, (-0.54 + k * 0.36, -0.64, 0.9), (-25, 0, 0), (0.09, 0.345, 0.055))  # bandes rouges
    toupie((-0.05, 0.1, 0.72), 0.7, '#2f8dff', incl=(-10, 14, 0))  # une toupie neuve dépasse du carton
    obj('cylinder', mat('piece', hexa('#ffd23a'), 0.25, 0.9), (0.62, -0.6, 0.25), (80, 0, 20), (0.24, 0.24, 0.06), vertices=40)
    scene_rendu('boutique')

def collection():
    bois = mat('etagere', hexa('#ffc93a'), 0.3, 0.7)
    obj('cube', bois, (0, 0.35, 0.55), ech=(1.1, 0.35, 0.08)); obj('cube', bois, (0, -0.25, 0.05), ech=(1.25, 0.35, 0.08))
    toupie((0, 0.35, 0.62), 0.8, '#ff8a2a')
    or_ = mat('or', hexa('#ffc93a'), 0.25, 0.9)
    obj('cylinder', or_, (0, 0.35, 1.58), ech=(0.31, 0.31, 0.1), vertices=24)
    for k in range(5):
        a = k * 2 * math.pi / 5
        obj('cone', or_, (0.26 * math.cos(a), 0.35 + 0.26 * math.sin(a), 1.8), ech=(0.1, 0.1, 0.18), lisse=False, vertices=8)
    toupie((-0.62, -0.25, 0.12), 0.75, '#2f8dff'); toupie((0.62, -0.25, 0.12), 0.75, '#c06bff')
    scene_rendu('collection')

def defi():
    toupie((-0.95, 0.3, 0.2), 1.0, '#2f8dff', (30, 28, 0))
    toupie((0.95, 0.3, 0.2), 1.0, '#ff3a2a', (30, -28, 0))
    etincelle((0, -0.5, 0.8), 1.5)
    scene_rendu('defi')

def reglages():
    or_ = mat('or', hexa('#ffc93a'), 0.25, 0.9)
    obj('cylinder', or_, (0, 0, 0.5), (90, 0, 0), (0.7, 0.7, 0.18), vertices=48)
    for k in range(8):
        a = k * math.pi / 4
        obj('cube', or_, (0.8 * math.cos(a), 0, 0.5 + 0.8 * math.sin(a)), (0, -math.degrees(a), 0), (0.17, 0.17, 0.15))
    toupie((0, -0.2, 0.5), 0.75, '#ff8a2a', (90, 0, 0))  # le cœur de l'engrenage est une toupie, pointe vers nous
    scene_rendu('reglages')

import sys
quoi = [a for a in sys.argv[sys.argv.index('--') + 1:] if not a.startswith('--')] if '--' in sys.argv else []
quoi = quoi or ['accueil', 'atelier', 'boutique', 'collection', 'defi', 'reglages']
for q in quoi:
    vider(); MATS.clear(); globals()[q]()
