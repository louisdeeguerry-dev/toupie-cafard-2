# SOCLE DES AUGMENTES v2 (18/12, Louis : « refaire le socle… pendant l'animation, les pieds du socle passent à travers les
# plaques… le rendre plus esthétique, changer sa forme, l'articuler mieux pour éviter que les pièces passent les unes à travers
# les autres »). Arbre en laiton à 3 bras courbes ; au bout de chaque bras, une ARTICULATION À CARDAN :
#   etrier<i> : fourche en demi-anneau, tourne autour de l'axe vertical (origine = pivot sur le téton du bras)
#   cadre<i>  : lunette du médaillon, bascule entre les deux pivots de la fourche (origine = axe des pivots, axe X)
# Le médaillon (rayon 0,27 + lunette) tient dans une sphère de 0,31 ; la fourche est un demi-anneau de rayon 0,40 autour du même
# centre : AUCUNE orientation ne peut le faire traverser la fourche ni le bras. Le jeu (src/socle-augmentes.js) pose la couleur de
# rareté et l'icône dans la lunette. Échelle : ×10 (le jeu réduit à 0,17). Sortie : assets/modeles/socle-augmentes.glb
# Lancer : "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/socle.py [-- --apercu]
import bpy, math, os, sys
from mathutils import Vector
SORTIE = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'modeles')
bpy.ops.wm.read_factory_settings(use_empty=True)
MATS = {}
def mat(nom, c, metal, rough, emis=None, force=0):
    if nom in MATS: return MATS[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*[(int(c[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1)
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if emis: b.inputs['Emission Color'].default_value = (*[(int(emis[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1); b.inputs['Emission Strength'].default_value = force
    MATS[nom] = m; return m
LAITON = lambda: mat('laiton', '#c9a14a', 0.9, 0.28)
SOMBRE = lambda: mat('sombre', '#23272e', 0.5, 0.45)
OR = lambda: mat('or', '#ffcf5a', 1.0, 0.18)
LUEUR = lambda: mat('lueur', '#ffb54a', 0.0, 0.3, '#ffa52a', 3.0)

def fin(o, m, biseau=0.0, lisse=True):
    o.data.materials.append(m)
    if biseau: b = o.modifiers.new('b', 'BEVEL'); b.width = biseau; b.segments = 2; b.limit_method = 'ANGLE'
    if lisse:
        for p in o.data.polygons: p.use_smooth = True
    return o
def cyl(nom, m, r, h, loc, rot=(0, 0, 0), v=40, biseau=0.01, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=v)
    o = bpy.context.object; o.name = nom; return fin(o, m, biseau)
def tore(nom, m, R, r, loc, rot=(0, 0, 0), arc=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=48, minor_segments=10)
    o = bpy.context.object; o.name = nom
    if arc:  # garde seulement la moitié basse (y local > 0 devient le haut après la rotation de 90° autour de X) : demi-anneau de la fourche
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > 0.0005], context='VERTS'); bm.to_mesh(o.data); bm.free()
    return fin(o, m)
def sphere(nom, m, r, loc):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=12); o = bpy.context.object; o.name = nom; return fin(o, m)
def joindre(nom, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
        for md in list(o.modifiers): bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = nom; return o

# ---------------------------------------------------------------- pied, colonne, moyeu (immobiles)
fixes = [cyl('pied', SOMBRE(), 0.62, 0.1, (0, 0, 0.05), biseau=0.03),
         cyl('marche', LAITON(), 0.5, 0.1, (0, 0, 0.15), biseau=0.03, r2=0.44),
         tore('jonc', OR(), 0.47, 0.022, (0, 0, 0.2)),
         cyl('lueur', LUEUR(), 0.6, 0.02, (0, 0, 0.1), biseau=0)]
fixes.append(cyl('colonne', LAITON(), 0.075, 0.95, (0, 0, 0.67), r2=0.05, biseau=0))
for z in (0.25, 0.72): fixes.append(tore('bague%d' % int(z * 100), OR(), 0.075, 0.025, (0, 0, z)))
fixes.append(sphere('moyeu', LAITON(), 0.13, (0, 0, 1.18)))
fixes.append(sphere('bouton', OR(), 0.06, (0, 0, 1.33)))

# ---------------------------------------------------------------- 3 bras courbes vers l'extérieur, chacun finit par un téton vertical
N, RB, ZP0 = 3, 0.95, 1.42  # rayon des bouts de bras, hauteur du haut des tétons (= pivot vertical de la fourche)
bouts = []
for i in range(N):
    a = i / N * 2 * math.pi + math.pi / 2; d = Vector((math.cos(a), math.sin(a), 0))
    cu = bpy.data.curves.new('bras%d' % i, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.028; cu.bevel_resolution = 2
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1)
    p0, p1 = Vector((0, 0, 1.18)) + d * 0.08, d * RB + Vector((0, 0, ZP0 - 0.2))
    sp.bezier_points[0].co = p0; sp.bezier_points[0].handle_left = p0 - d * 0.1; sp.bezier_points[0].handle_right = p0 + d * 0.35 - Vector((0, 0, 0.08))
    sp.bezier_points[1].co = p1; sp.bezier_points[1].handle_left = p1 - Vector((0, 0, 0.3)); sp.bezier_points[1].handle_right = p1 + Vector((0, 0, 0.1))
    o = bpy.data.objects.new('bras%d' % i, cu); bpy.context.collection.objects.link(o); cu.materials.append(LAITON())
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    for p in o.data.polygons: p.use_smooth = True
    fixes += [o, cyl('teton%d' % i, OR(), 0.04, 0.2, tuple(d * RB + Vector((0, 0, ZP0 - 0.1)))),
              tore('collier%d' % i, OR(), 0.045, 0.018, tuple(d * RB + Vector((0, 0, ZP0 - 0.16))))]
    bouts.append((d, Vector(d * RB + Vector((0, 0, ZP0)))))
socle = joindre('socle', fixes)

# ---------------------------------------------------------------- v3 (18/12, Louis : « cette barre en métal en plein milieu gêne ») :
# la fourche en demi-anneau barrait le médaillon vu de la caméra. Remplacée par une CHARNIÈRE au bas du médaillon (comme un miroir
# sur pied) : etrier<i> = chape à 2 oreilles rondes sur le téton (tourne autour de la verticale) ; cadre<i> = lunette dont
# l'origine est l'axe de la charnière (bascule autour de X). Les oreilles sont des cylindres de rayon 0,03 autour de l'axe ; tout
# point de la lunette est à plus de 0,045 de l'axe : aucune inclinaison ne peut les faire se traverser. Rien ne passe devant.
# Ancienne fourche : FOURCHE = True.
FOURCHE = '--fourche' in sys.argv
RF, RM = 0.40, 0.27
HP = 0.43 if FOURCHE else 0.13         # hauteur de l'axe de bascule au-dessus du téton
HC = 0.0 if FOURCHE else RM + 0.075    # centre du médaillon au-dessus de l'axe
for i, (d, pv) in enumerate(bouts):
    if FOURCHE:
        e = [cyl('patin', OR(), 0.06, 0.05, (0, 0, 0.025), biseau=0.01),
             tore('fourche', LAITON(), RF, 0.03, (0, 0, HP), rot=(math.pi / 2, 0, 0), arc=True)]
        for s_ in (-1, 1): e += [sphere('rotule', OR(), 0.05, (s_ * RF, 0, HP))]
    else:
        e = [cyl('patin', OR(), 0.06, 0.05, (0, 0, 0.025), biseau=0.01),
             cyl('chape', LAITON(), 0.03, 0.2, (0, 0, 0.035), rot=(0, math.pi / 2, 0), v=24, biseau=0),
             cyl('pied_chape', LAITON(), 0.035, 0.03, (0, 0, 0.02), v=24, biseau=0)]
        for s_ in (-1, 1): e += [cyl('oreille', OR(), 0.03, 0.045, (s_ * 0.085, 0, HP), rot=(0, math.pi / 2, 0), v=24, biseau=0.005),
                                 cyl('montant', LAITON(), 0.018, HP - 0.035, (s_ * 0.085, 0, (HP + 0.035) / 2), v=12, biseau=0)]
    et = joindre('etrier%d' % i, e)
    et.location = pv
    c = [tore('lunette', LAITON(), RM, 0.035, (0, 0, HC), rot=(math.pi / 2, 0, 0)),
         tore('filet', OR(), RM - 0.035, 0.012, (0, 0, HC), rot=(math.pi / 2, 0, 0))]
    if FOURCHE:
        for s_ in (-1, 1): c.append(cyl('axe', OR(), 0.022, RF - RM - 0.02, (s_ * (RM + RF) / 2, 0, 0), rot=(0, math.pi / 2, 0), v=16, biseau=0))
    else:
        c += [cyl('noeud', OR(), 0.028, 0.11, (0, 0, 0), rot=(0, math.pi / 2, 0), v=24, biseau=0.004),
              cyl('patte', LAITON(), 0.022, HC - RM - 0.01, (0, 0, (HC - RM) / 2 + 0.005), v=12, biseau=0)]
    ca = joindre('cadre%d' % i, c)
    ca.parent = et; ca.location = (0, 0, HP)
# chaque fourche regarde vers l'extérieur au repos (le jeu la tourne vers la caméra)
for i, (d, pv) in enumerate(bouts): bpy.data.objects['etrier%d' % i].rotation_euler.z = math.atan2(d.y, d.x) - math.pi / 2

if '--apercu' in sys.argv:  # image de contrôle (Cycles), médaillons tournés de biais
    for i in range(N): bpy.data.objects['cadre%d' % i].rotation_euler.x = math.radians([-60, -20, -85][i])  # (bascule vers l'arrière)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.render.resolution_x = sc.render.resolution_y = 640; sc.render.film_transparent = True
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.45, 0.4, 1)
    hd = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'hdri', 'studio_small_09_1k.hdr')
    if os.path.exists(hd):
        env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(hd); w.node_tree.links.new(env.outputs[0], w.node_tree.nodes['Background'].inputs[0])
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = (2.6, -3.4, 2.4); cam.rotation_euler = (Vector((0, 0, 0.85)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
    sc.render.filepath = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'outils', 'socle-apercu.png')); bpy.ops.render.render(write_still=True)
    for i in range(N): bpy.data.objects['cadre%d' % i].rotation_euler.x = 0
os.makedirs(SORTIE, exist_ok=True)
ch = os.path.abspath(os.path.join(SORTIE, 'socle-augmentes.glb'))
bpy.ops.export_scene.gltf(filepath=ch, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT')
print('écrit', ch, os.path.getsize(ch), 'octets')
