# L'étal du marché noir (27/12/2026) : une trappe sous le comptoir de la boutique, d'où sort un tiroir de contrebande.
# Mécanique (règle 5) : le tiroir coulisse sur deux glissières de laiton ; sorti, son plateau de velours est incliné vers le client.
# Reprend les outils, les matières et le comptoir de boutique.py (mêmes axes, mêmes cotes) ; lumière précalculée, tiroir ouvert.
# Lancer : blender.exe -b -P outils/blender/etal.py -- <dossier de sortie> [apercu|cuire] [échantillons]
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); A0 = sys.argv[sys.argv.index('--') + 1:]
src = open(os.path.join(ICI, 'boutique.py'), encoding='utf8').read().replace('\r\n', '\n')
debut = src[:src.index("# ---------------------------------------------------------------- la pièce")]
comptoir = src[src.index("# ---------------------------------------------------------------- comptoir"):src.index("# la caisse : une coupelle")]
sys.argv = [sys.argv[0], '--', '.', *A0]
exec(compile(debut, 'boutique-outils', 'exec'))
SOL, neon = -.44, (lambda n, c, e: mat(n, c, e))
exec(compile(comptoir, 'boutique-comptoir', 'exec'))
CONTEXTE = MAT + VERNIS + NEONS; MAT, VERNIS, NEONS = [], [], []
FIXE, TIROIR = [], []
rnd = random.Random(4)
VELOURS = lambda: mat('velours', '12503c'); RIDEAU = lambda: mat('rideau', '8a1636'); NOIR = lambda: mat('noir', '0b0610'); FER = lambda: mat('fer', '4b4458')
def planche(k): return mat(f'planche{k % 4}', bois=(('a8743f', '5c3a1c'), ('94612f', '4d2f16'), ('b5834c', '6b4522'), ('8a5a30', '45290f'))[k % 4] + (0,))

def bloc(x, y, z, l, p, h, *r): return boite(x, y, z + h / 2, l, p, h, *r)   # z = dessous de la planche

# ---------------------------------------------------------------- la trappe (fixe) : trou noir, cadre de noyer, tringle et rideaux
F0, ZH, ZB, LX = -.1405, -.062, -.188, .272        # face avant des cannelures, haut, bas, demi-largeur
bloc(0, F0 - .001, ZB, 2 * LX, .002, ZH - ZB, NOIR(), FIXE)
for s in (-1, 1): bloc(s * (LX + .005), F0 - .006, ZB - .010, .012, .014, ZH - ZB + .014, NOYER_Z(), FIXE, .002)
bloc(0, F0 - .006, ZB - .010, 2 * LX + .022, .014, .010, NOYER_X(), FIXE, .002)
tube([(-LX - .006, F0 - .014, ZH - .002), (LX + .006, F0 - .014, ZH - .002)], .0028, LAITON(), FIXE, n=10)
for s in (-1, 1): tour([(0, -.0058), (.004, -.0045), (.0056, 0), (.004, .0045), (0, .0058)], LAITON(), FIXE, 0, 0, 12).data.transform(Matrix.Translation((s * (LX + .009), F0 - .014, ZH - .002)))
def rideau(x0, x1, serre):   # tissu à plis, resserré par une embrasse au milieu
    nx, nz = 40, 22; bm = bmesh.new(); g = []
    for j in range(nz + 1):
        v = j / nz; z = ZH - .001 - v * (ZH - ZB - .004); k = 1 - .52 * math.exp(-((v - .60) / .20) ** 2); bord = x0; L = (x1 - x0) * k; r = []
        for i in range(nx + 1):
            u = i / nx; r.append(bm.verts.new((bord + L * u, F0 - .0125 - .0048 * k * math.sin(u * math.pi * 2 * 4.5 + .6 * math.sin(v * 3)) - .002 * v, z)))
        g.append(r)
    for j in range(nz):
        for i in range(nx): bm.faces.new((g[j][i], g[j + 1][i], g[j + 1][i + 1], g[j][i + 1]) if x1 > x0 else (g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    o = obj('rideau', bm, RIDEAU(), FIXE, True); z = ZH - .001 - .60 * (ZH - ZB - .004); m = x0 + (x1 - x0) * .24
    tube([(m + math.cos(a) * abs(x1 - x0) * .27, F0 - .0135 + math.sin(a) * .0085, z + .002 * math.cos(a)) for a in [2 * math.pi * k / 16 for k in range(16)]], .0017, LAITON(), FIXE, True, 6)
rideau(-LX, -LX + .072, 0); rideau(LX, LX - .072, 0)

# ---------------------------------------------------------------- le tiroir (mobile) : caisse de contrebande, velours incliné, quatre cases
D = .218; Y0, Y1 = -.146, -.262; ZF = -.184; HB = .034       # demi-largeur, fond, avant, dessous, hauteur du bord avant
pente = lambda t: ((Y1 + .012) + t * (Y0 - .004 - Y1 - .012), ZF + .027 + t * (.092))  # plateau : t = 0 devant, 1 au fond
for q in range(2): bloc(0, Y1 + .003, ZF + q * (HB / 2 + .0004), 2 * D, .007, HB / 2 - .0006, planche(q), TIROIR, .0012)
for s in (-1, 1):  # joues taillées en biais
    bm = bmesh.new(); p = [(Y1, ZF), (Y0, ZF), (Y0, ZF + .124), (Y0 - .014, ZF + .124), (Y1, ZF + HB)]
    a = [bm.verts.new((s * D - .0035, y, z)) for y, z in p]; b = [bm.verts.new((s * D + .0035, y, z)) for y, z in p]; bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(5): bm.faces.new((a[i], b[i], b[(i + 1) % 5], a[(i + 1) % 5]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.0009, segments=1, affect='EDGES'); obj('joue', bm, planche(2 + s), TIROIR)
bloc(0, Y0 - .003, ZF, 2 * D, .005, .124, planche(3), TIROIR, .001)
bloc(0, (Y0 + Y1) / 2, ZF, 2 * D - .004, Y0 - Y1 - .006, .003, planche(0), TIROIR)
# velours : légèrement bombé dans chaque case
bm = bmesh.new(); NX, NT = 64, 12; g = []
for i in range(NX + 1):
    x = (-1 + 2 * i / NX) * (D - .0035); c = abs(math.sin((x + D) / (2 * D) * math.pi * 4)); r = []
    for j in range(NT + 1): y, z = pente(j / NT); k = -.0035 * c ** .5 * math.sin(math.pi * j / NT) ** .5; r.append(bm.verts.new((x, y - k * .62, z + k * .78)))
    g.append(r)
for i in range(NX):
    for j in range(NT): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
obj('velours', bm, VELOURS(), TIROIR, True)
for i in (-1, 0, 1):  # séparations de laiton
    a, b = pente(-.02), pente(1); tube([(i * D / 2, a[0], a[1] + .002), (i * D / 2, b[0], b[1] + .002)], .0022, LAITON(), TIROIR, n=8)
INCL = math.atan2(pente(1)[1] - pente(0)[1], pente(1)[0] - pente(0)[0])
for q in (-3, -1, 1, 3):  # présentoirs ivoire cerclés de laiton : toute pièce s'en détache, claire ou sombre
    y, z = pente(.5); T = Matrix.Translation((q * D / 4, y, z)) @ Matrix.Rotation(INCL, 4, 'X')
    tour([(.0478, 0), (.0478, .0024), (0, .0024)], mat('ivoire', 'd9c9a4'), TIROIR, n=48).data.transform(T)
    tour([(.0478, .0005), (.0496, .0010), (.0500, .0024), (.0490, .0034), (.0478, .0026)], LAITON(), TIROIR, n=48).data.transform(T)
for s in (-1, 1):   # cornières de fer, clous, poignées
    bloc(s * (D - .010), Y1 - .0012, ZF - .0006, .028, .002, HB + .001, FER(), TIROIR, .0006)
    for z in (.007, HB - .007): bloc(s * (D - .010), Y1 - .0026, ZF + z - .0015, .003, .002, .003, LAITON(), TIROIR, .0008)
    x = s * .125; tube([(x - .017, Y1 - .001, ZF + .021), (x - .017, Y1 - .008, ZF + .018), (x - .010, Y1 - .0105, ZF + .013), (x + .010, Y1 - .0105, ZF + .013), (x + .017, Y1 - .008, ZF + .018), (x + .017, Y1 - .001, ZF + .021)], .0017, LAITON(), TIROIR, n=8)
    for a in (-.017, .017): bloc(x + a, Y1 - .001, ZF + .017, .008, .002, .008, LAITON(), TIROIR, .0006)
    bloc(s * (D - .022), (Y0 + Y1) / 2 + .010, ZF - .0068, .012, Y0 - Y1 - .010, .006, LAITON(), TIROIR, .001)  # glissières
# la marque du marché : des lunettes noires peintes au pochoir (la même que sur la carte)
def plaque(c, m, dz=0):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, Y1 - .0009 - dz, ZF + HB / 2 + z)) for x, z in c]); bm.normal_update()
    if f.normal.y > 0: f.normal_flip()
    obj('pochoir', bm, m, TIROIR)
PEINT = lambda: mat('pochoir', 'f0c05a')
for s in (-1, 1): plaque([(s * (.0035 + .0205 * u), .0075 - 0 * u) for u in (0, 1)] + [(s * (.024 * (1 - .10 * (1 - math.cos(a)) / 2) - .0102 * (1 - math.cos(a)) * .92), .0075 - .0135 * math.sin(a) ** .8) for a in [math.pi * k / 14 for k in range(1, 14)]], PEINT(), .0002)
plaque([(-.030, .0082), (.030, .0082), (.030, .0058), (-.030, .0058)], PEINT(), .0004)
# la lanterne, posée sur une console de fer à gauche de la trappe
LXA, LY, LZ = -.243, -.212, -.150
tube([(LXA, F0 - .006, LZ - .020), (LXA, LY, LZ - .004)], .0022, FER(), FIXE); bloc(LXA, (LY + F0) / 2, LZ - .004, .010, F0 - LY + .012, .003, FER(), FIXE, .0008)
tour([(.0165, LZ), (.0165, LZ + .004), (.013, LZ + .007), (0, LZ + .007)], FER(), FIXE, LXA, LY, 20)
tour([(.0155, LZ + .046), (.013, LZ + .051), (.006, LZ + .058), (.004, LZ + .062), (0, LZ + .062)], FER(), FIXE, LXA, LY, 20); tour([(.0155, LZ + .046), (0, LZ + .046)], FER(), FIXE, LXA, LY, 20)
for k in range(4): a = math.pi / 4 + k * math.pi / 2; tube([(LXA + .0135 * math.cos(a), LY + .0135 * math.sin(a), LZ + .004), (LXA + .0135 * math.cos(a), LY + .0135 * math.sin(a), LZ + .047)], .0011, FER(), FIXE, n=5)
tube([(LXA + .009 * math.cos(a), LY, LZ + .060 + .013 * math.sin(a)) for a in [math.pi * k / 12 for k in range(13)]], .0011, FER(), FIXE, n=6)
flamme = tour([(0, LZ + .008), (.0065, LZ + .014), (.0088, LZ + .023), (.0062, LZ + .032), (.0025, LZ + .040), (0, LZ + .043)], mat('flamme', 'ffb347', 30), None, LXA, LY, 14, 'flamme')

# ---------------------------------------------------------------- lumière précalculée
def reunir(nom, liste):
    bpy.ops.object.select_all(action='DESELECT')
    for o in liste: o.select_set(True)
    bpy.context.view_layer.objects.active = liste[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = nom; o.data.name = nom; return o
fixe, tiroir = reunir('etal-trappe', FIXE), reunir('etal-tiroir', TIROIR); flamme.name = flamme.data.name = 'etal-flamme'
for o in (fixe, tiroir, flamme): print(o.name, 'triangles', sum(len(p.vertices) - 2 for p in o.data.polygons))
def lampe(nom, t, e, c, lieu, taille, rot=None):
    d = bpy.data.lights.new(nom, t); d.energy = e; d.color = c
    if t == 'AREA': d.size = taille
    else: d.shadow_soft_size = taille
    o = bpy.data.objects.new(nom, d); o.location = lieu; sc.collection.objects.link(o)
    if rot: o.rotation_euler = rot
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .16, .50, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
lampe('face', 'AREA', 5, (1, .86, .95), (0, -1.3, .75), .9, (math.radians(62), 0, 0))
lampe('lanterne', 'POINT', .75, (1, .62, .24), (LXA, LY - .018, LZ + .036), .03)
lampe('rampe', 'AREA', .40, (1, .66, .32), (0, -.36, -.03), .34, (math.radians(68), 0, 0))   # la chaleur de la lanterne renvoyée par le laiton du comptoir
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'HIP'; pr.get_devices()
for q in pr.devices: q.use = q.type == 'HIP'
sc.cycles.device = 'GPU'; sc.cycles.samples = int(A0[2]) if len(A0) > 2 else 64; sc.cycles.max_bounces = 6; sc.cycles.sample_clamp_indirect = 3
SORTIE, MODE = A0[0], A0[1] if len(A0) > 1 else 'apercu'
if MODE == 'apercu':
    sc.view_settings.view_transform = 'Standard'; sc.cycles.use_denoising = True
    cam = bpy.data.cameras.new('c'); cam.angle = math.radians(26); co = bpy.data.objects.new('c', cam); co.location = (0, -1.45, .26); co.rotation_euler = ((Vector((0, -.15, -.10)) - co.location).to_track_quat('-Z', 'Y')).to_euler(); sc.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 1200, 640; sc.render.filepath = os.path.join(SORTIE, 'apercu.png'); bpy.ops.render.render(write_still=True)
else:
    flamme.hide_render = True
    bpy.ops.object.select_all(action='DESELECT')
    for o in (fixe, tiroir): o.select_set(True); o.data.uv_layers.active = o.data.uv_layers.new(name='atlas')
    bpy.context.view_layer.objects.active = fixe
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.003, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('etal', 1024, 1024, float_buffer=True); img.colorspace_settings.name = 'Linear Rec.709'
    for m in {s.material for o in (fixe, tiroir) for s in o.material_slots}: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t; t.select = True
    b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_color = b.use_pass_diffuse = b.use_pass_emit = True; b.use_pass_glossy = b.use_pass_transmission = False
    bpy.ops.object.bake(type='COMBINED', margin=6, use_clear=True)
    img.filepath_raw = os.path.join(SORTIE, 'etal.exr'); img.file_format = 'OPEN_EXR'; img.save()
    for o in (fixe, tiroir, flamme):
        for l in [l.name for l in o.data.uv_layers if l.name != 'atlas']: o.data.uv_layers.remove(o.data.uv_layers[l])
        o.data.materials.clear(); o.hide_render = False; o.select_set(True)
        for p in o.data.polygons: p.material_index = 0
    bpy.ops.export_scene.gltf(filepath=os.path.join(SORTIE, 'etal.glb'), export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_materials='NONE')
print('CASES', [(round(x * D / 4, 4), *map(lambda v: round(v, 4), pente(.5))) for x in (-3, -1, 1, 3)], 'incl', math.degrees(math.atan2(pente(1)[1] - pente(0)[1], pente(1)[0] - pente(0)[0])))
print('FIN')
