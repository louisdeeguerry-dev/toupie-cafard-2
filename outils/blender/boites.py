# Boîtes à ouvrir (petit paquet et gros carton), en pièces mécaniques séparées. 26/12/2026, étape 2 de la boutique.
# blender -b --factory-startup -P boites.py -- <dossier de sortie>     puis : node boites-finition.mjs <dossier>
# Mètres ; x = droite, y = vers le fond, z = haut ; chaque pièce a son origine sur son axe réel (charnière, pivot, vis).
# 1. le sceau (bande dorée, faite dans src/boites3d.js) ferme le joint ; 2. deux grenouillères plaquent le couvercle ;
# 3. la toupie du couvercle est une vis : pas de 5 mm ; 4. le ressort pousse le plateau, le couvercle saute, la porte tombe.
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
LAQUE, LAITON, OMBRE, ACIER, ROUGE, VELOURS, SOMBRE, CYAN = [lin(h) for h in ('4a16b8', 'e0a63c', '9a6a1e', 'c4cbe0', 'e8005a', '2a1050', '1c1230', '18c8ff')]
ECAR = [lin(h) for h in ('ffd23f', 'ff7b00', 'e8005a', '7209b7', '00c8ff')]
class Piece:
    def __init__(s): s.bm = bmesh.new(); s.c = s.bm.loops.layers.float_color.new('COLOR_0')
    def fin(s, avant, coul, lisse=False, m=None):
        neuf = [f for f in s.bm.faces if f not in avant]
        if m: bmesh.ops.transform(s.bm, matrix=m, verts=list({v for f in neuf for v in f.verts}))
        for f in neuf:
            f.smooth = lisse
            for l in f.loops: l[s.c] = coul(f) if callable(coul) else coul
    def bloc(s, x, y, z, l, p, h, coul, bi=.0008, m=None):
        av = set(s.bm.faces); r = bmesh.ops.create_cube(s.bm, size=1); vs = r['verts']; bmesh.ops.scale(s.bm, vec=(l, p, h), verts=vs)
        if bi: vs = list({v for f in bmesh.ops.bevel(s.bm, geom=list({e for v in vs for e in v.link_edges}), offset=bi, segments=1, affect='EDGES')['faces'] for v in f.verts} | {v for f in s.bm.faces if f not in av for v in f.verts})
        bmesh.ops.translate(s.bm, vec=(x, y, z), verts=vs); s.fin(av, coul, False, m)
    def tour(s, pts, coul, n=24, m=None, lisse=True):
        av = set(s.bm.faces); an = [[s.bm.verts.new((r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z)) for k in range(n)] if r > 1e-6 else [s.bm.verts.new((0, 0, z))] for r, z in pts]
        for a, b in zip(an, an[1:]):
            for k in range(n):
                q = list(dict.fromkeys([a[k % len(a)], a[(k + 1) % len(a)], b[(k + 1) % len(b)], b[k % len(b)]]))
                if len(q) > 2: s.bm.faces.new(q)
        s.fin(av, coul, lisse, m)
    def tube(s, P, r, coul, n=6):
        P = [Vector(p) for p in P]; av = set(s.bm.faces); an = []; ref = None
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); ref = t.orthogonal() if ref is None else ref; u = (ref - t * ref.dot(t)).normalized(); ref = u; v = t.cross(u)
            an.append([s.bm.verts.new(p + r * (math.cos(2 * math.pi * k / n) * u + math.sin(2 * math.pi * k / n) * v)) for k in range(n)])
        for a, b in zip(an, an[1:]): [s.bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])) for k in range(n)]
        s.bm.faces.new(an[0][::-1]); s.bm.faces.new(an[-1]); s.fin(av, coul, True)
    def poser(s, nom):
        bmesh.ops.triangulate(s.bm, faces=s.bm.faces[:]); me = bpy.data.meshes.new(nom); s.bm.to_mesh(me); s.bm.free(); me.color_attributes.active_color_index = 0
        o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o); print(nom, len(me.polygons), 'triangles')
Y90 = Matrix.Rotation(math.pi / 2, 4, 'Y'); X90 = Matrix.Rotation(math.pi / 2, 4, 'X')
def coffret(n, W, H, D, k):  # k : grosseur des ferrures
    e, P = .0035, .0065 * k; ch = H - .004
    b = Piece(); b.bloc(0, 0, .004, W + .004, D + .004, .008, LAITON, .0014)
    b.bloc(0, D / 2 - e / 2, H / 2, W - .002, e, ch - .008, VELOURS, 0)
    for s in (-1, 1):
        b.bloc(s * (W / 2 - e / 2), 0, H / 2, e, D - .002, ch - .008, VELOURS, 0)
        for t in (-1, 1): b.bloc(s * (W / 2 - P / 2 + .0012), t * (D / 2 - P / 2 + .0012), H / 2 + .002, P, P, H - .008, LAITON, .001)
        b.bloc(s * (W / 2 + .0022), 0, H - .034 * k, .0044, .020 * k, .012 * k, OMBRE, .0008)          # chape de la grenouillère
        for t in (-1, 1): b.tour([(0, .0), (.0085 * k, 0), (.0085 * k, .004), (.006 * k, .005), (0, .005)], LAITON, 12, Matrix.Translation((s * (W / 2 - .010 * k), t * (D / 2 - .010 * k), -.004)))
    b.poser(n + '-base')
    p = Piece(); lw, lh = W - 2 * P + .001, H - .016                                                    # porte : charnière en bas, devant
    p.bloc(0, .0022, lh / 2 + .001, lw, .0034, lh, LAQUE, .0008); p.tube([(-lw / 2, 0, 0), (lw / 2, 0, 0)], .0024 * k, LAITON, 8)
    for s in (-1, 1): p.bloc(s * lw * .32, .0016, .008 * k, .012 * k, .005, .014 * k, LAITON, .0006)
    p.poser(n + '-porte')
    c = Piece(); c.bloc(0, 0, .0055, W + .008, D + .008, .011, LAQUE, .0022); c.bloc(0, 0, -.003, W - .010, D - .010, .006, SOMBRE, 0)  # couvercle et sa feuillure
    for s in (-1, 1):
        for t in (-1, 1): c.bloc(s * (W / 2 - .004 * k), t * (D / 2 - .004 * k), .0055, .0185 * k, .0185 * k, .0125, LAITON, .0022)
        c.bloc(s * (W / 2 + .0058), 0, .0050, .0050, .016 * k, .0060, OMBRE, .0008)                       # gâche où tire la grenouillère
    c.tour([(.0135 * k, .0105), (.0135 * k, .0135), (.011 * k, .0150), (.0068 * k, .0150), (.0068 * k, .0110)], LAITON, 28)               # douille filetée
    c.poser(n + '-couvercle')
    v = Piece(); r = .0055 * k                                                                          # la vis-toupie ; z = 0 : dessus de la douille
    fil = [(r * (.82 if i % 2 else 1), -.022 + i * .0025) for i in range(10)]; v.tour([(0, -.0235)] + fil + [(r * .8, .002)], ACIER, 14, None, False)
    T = lambda f: ECAR[int(((math.atan2(f.calc_center_median().y, f.calc_center_median().x) / (2 * math.pi)) % 1) * 5) % 5]
    v.tour([(r * .8, .002), (.012 * k, .0050), (.0225 * k, .0090), (.0235 * k, .0115)], LAITON, 30); v.tour([(.0235 * k, .0115), (.0225 * k, .0135), (.009 * k, .0170)], T, 30, None, False)
    v.tour([(.009 * k, .0170), (.0062 * k, .0185), (.0042 * k, .0240), (.0052 * k, .0275), (.0042 * k, .0300), (0, .0308)], LAITON, 16)
    v.poser(n + '-vis')
    l = Piece()                                                                                          # grenouillère droite ; pivot en 0, vers +x
    l.tube([(.0025, -.009 * k, 0), (.0025, .009 * k, 0)], .0022 * k, ACIER, 8); l.bloc(.0040, 0, -.013 * k, .0030, .015 * k, .026 * k, ACIER, .0010); l.bloc(.0058, 0, -.0235 * k, .0040, .015 * k, .0050 * k, ROUGE, .0010)
    l.poser(n + '-loquet'); l = Piece(); e = .0094 * k                                                   # son anse, tenue par le levier : elle tire le couvercle vers le bas
    z = .034 * k + .0090
    for t in (-1, 1): l.tube([(.0036, t * e, -.004 * k), (.0062, t * e, z * .5), (.0082, t * e, z)], .0011 * k, ACIER, 5)
    l.tube([(.0082, -e, z), (.0082, e, z)], .0013 * k, ACIER, 5); l.poser(n + '-anse')
    q = Piece(); q.bloc(0, 0, .002, W - .014, D - .014, .004, LAITON, .0010); q.tour([(0, .0042), (.020 * k, .0042), (.024 * k, .0070), (.026 * k, .0040)], ACIER, 24); q.poser(n + '-plateau')
    s_ = Piece(); R = min(W, D) * .30; N = 6; s_.tube([(R * math.cos(a), R * math.sin(a), .05 * a / (2 * math.pi * N)) for a in [2 * math.pi * N * i / 96 for i in range(97)]], .0017 * k, ACIER, 5); s_.poser(n + '-ressort')  # 5 cm au repos
coffret('p', .115, .150, .070, 1.0); coffret('c', .182, .200, .104, 1.35)
# Coffre d'écrous (lot « coffre »)
c = Piece(); c.bloc(0, 0, .016, .060, .038, .028, lin('8a4a22'), .002)
for x in (-.022, .022): c.bloc(x, 0, .016, .007, .040, .030, LAITON, .001)
c.bloc(0, -.0195, .024, .011, .004, .012, LAITON, .001)
import random; random.seed(4)
for i in range(26):
    m = Matrix.Translation((random.uniform(-.024, .024), random.uniform(-.013, .013), .030 + random.random() * .010)) @ Matrix.Rotation(random.random() * 3, 4, 'Z') @ Matrix.Rotation(random.uniform(-.8, .8), 4, 'X')
    c.tour([(.0028, 0), (.0062, 0), (.0062, .0038), (.0028, .0038), (.0028, 0)], ACIER if i % 3 else LAITON, 6, m, False)
c.bloc(0, .024, .046, .060, .005, .032, lin('8a4a22'), .002, Matrix.Rotation(-.25, 4, 'X'))
for x in (-.022, .022): c.bloc(x, .024, .046, .007, .0065, .033, LAITON, .001, Matrix.Rotation(-.25, 4, 'X'))
c.poser('coffre')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'boites.glb'), export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True)
# Aperçu fermé / ouvert
if '--apercu' in sys.argv:
    m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'COLOR_0'; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = .6; b.inputs['Roughness'].default_value = .3; m.node_tree.links.new(n.outputs[0], b.inputs['Base Color'])
    O = bpy.data.objects
    for o in O: o.data.materials.append(m)
    def place(n, H, D, W, x, k, ouvert):
        for q, l in (('base', (0, 0, 0)), ('porte', (0, -D / 2, .009)), ('couvercle', (0, 0, H + (.09 if ouvert else 0))), ('vis', (0, 0, H + .015 + (.12 if ouvert else 0))), ('loquet', (W / 2 + .001, 0, H - .034 * k)), ('anse', (W / 2 + .001, 0, H - .034 * k)), ('plateau', (0, 0, .06)), ('ressort', (0, 0, .009))):
            o = O[n + '-' + q].copy(); sc.collection.objects.link(o); o.location = Vector(l) + Vector((x, 0, 0))
            if ouvert and q == 'porte': o.rotation_euler[0] = 1.7
            if ouvert and q == 'loquet': o.rotation_euler[1] = -1.5
            if ouvert and q == 'anse': o.rotation_euler[1] = 2.5
    for o in list(O): o.hide_render = True
    place('p', .150, .070, .115, -.32, 1, False); place('p', .150, .070, .115, -.13, 1, True); place('c', .200, .104, .182, .08, 1.35, False); place('c', .200, .104, .182, .34, 1.35, True)
    for o in O:
        if '.' in o.name: o.hide_render = False
    O['coffre'].hide_render = False; O['coffre'].location = (-.42, -.05, 0)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .45, .7, 1)
    s = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); s.data.energy = 3; s.rotation_euler = (.7, .2, .4); sc.collection.objects.link(s)
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); c.data.lens = 60; c.location = (-.35, -1.25, .55); c.rotation_euler = (Vector((0, 0, .12)) - c.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(c); sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.render.resolution_x, sc.render.resolution_y = 1100, 560; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = os.path.join(OUT, 'boites.png'); bpy.ops.render.render(write_still=True)
print('FIN')
