# Le magasin de toupies (maquette du 26/12/2026) : décor fixe à lumière précalculée (Cycles) et pièces mobiles.
# Unités : mètres ; x = droite, y = vers le fond, z = haut ; z = 0 est le dessus du comptoir.
# Lancer : blender.exe -b -P outils/blender/boutique.py -- <dossier des sources> <dossier de sortie> [apercu|cuire] [échantillons]
#   sources : top0.json … top7.json (vraies toupies du jeu) et face1/face5/cote1/cote5/dessus.png (emballages du jeu)
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT, MODE = A[0], A[1], (A[2] if len(A) > 2 else 'apercu')
ECH = int(A[3]) if len(A) > 3 else 64
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(7)
sc = bpy.context.scene
MAT, VERNIS, NEONS, MOBILES = [], [], [], []

# ---------------------------------------------------------------- matières
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]
M = {}
def mat(nom, coul=None, emis=0, image=None, attribut=False, bois=None, papier=None):
    if nom in M: return M[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .6; b.inputs['Specular IOR Level'].default_value = 0
    if coul: b.inputs['Base Color'].default_value = srgb(coul); m.diffuse_color = srgb(coul)
    if emis: b.inputs['Emission Color'].default_value = srgb(coul); b.inputs['Emission Strength'].default_value = emis
    if image:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(SRC, image)); u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'art'
        nt.links.new(u.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if attribut:
        t = nt.nodes.new('ShaderNodeAttribute'); t.attribute_name = 'coul'; nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if bois:  # veines étirées ; bois = (clair, foncé, axe du fil)
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = [(3 if i == bois[2] else 38) for i in range(3)]
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = 5; n.inputs['Distortion'].default_value = .7
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68
        r.color_ramp.elements[0].color = srgb(bois[1]); r.color_ramp.elements[1].color = srgb(bois[0])
        nt.links.new(co.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    if papier:  # rayures verticales
        co = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction = papier[2]; wv.inputs['Scale'].default_value = 5.2
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; r.color_ramp.elements[1].position = .5
        r.color_ramp.elements[0].color = srgb(papier[0]); r.color_ramp.elements[1].color = srgb(papier[1])
        nt.links.new(co.outputs['Object'], wv.inputs[0]); nt.links.new(wv.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    M[nom] = m; return m
NOYER_X = lambda: mat('noyerX', bois=('9a5f38', '5a3019', 0)); NOYER_Z = lambda: mat('noyerZ', bois=('8f5733', '532c17', 2)); NOYER_Y = lambda: mat('noyerY', bois=('9a5f38', '5a3019', 1))
LAITON = lambda: mat('laiton', 'd9a24a'); SOMBRE = lambda: mat('sombre', '2a1738'); PRUNE = lambda: mat('prune', '5b2f86')

# ---------------------------------------------------------------- formes
def obj(nom, bm, m, liste, lisse=False):
    me = bpy.data.meshes.new(nom); bm.normal_update(); bm.to_mesh(me); bm.free()
    if m: me.materials.append(m)
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o)
    if lisse:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(40))
    if liste is not None: liste.append(o)
    return o
def boite(x, y, z, l, p, h, m, liste, bi=0, rot=0, nom='boite'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(l, p, h), verts=bm.verts)
    if bi: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bi, segments=2, affect='EDGES', profile=.5)
    if rot: bmesh.ops.rotate(bm, matrix=Matrix.Rotation(rot, 3, 'Z'), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
    return obj(nom, bm, m, liste, bool(bi))
def tour(pts, m, liste, x=0, y=0, n=40, nom='tour'):  # profil (r, z)
    bm = bmesh.new(); an = [[bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in [2 * math.pi * k / n for k in range(n)]] if r > 1e-6 else [bm.verts.new((0, 0, z))] for r, z in pts]
    for a, b in zip(an, an[1:]):
        for k in range(n):
            q = [a[k % len(a)], a[(k + 1) % len(a)], b[(k + 1) % len(b)], b[k % len(b)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.translate(bm, vec=(x, y, 0), verts=bm.verts)
    return obj(nom, bm, m, liste, True)
def tube(pts, r, m, liste, ferme=False, n=8, nom='tube'):
    P = [Vector(p) for p in pts]; bm = bmesh.new(); an = []; N = len(P); ref = None
    for i, p in enumerate(P):
        a = P[(i - 1) % N] if ferme or i else p; b = P[(i + 1) % N] if ferme or i < N - 1 else p; t = (b - a).normalized()
        if ref is None: ref = t.orthogonal().normalized()
        u = (ref - t * ref.dot(t)).normalized(); ref = u; v = t.cross(u)
        an.append([bm.verts.new(p + (u * math.cos(k * 2 * math.pi / n) + v * math.sin(k * 2 * math.pi / n)) * r) for k in range(n)])
    for i in range(N if ferme else N - 1):
        a, b = an[i], an[(i + 1) % N]
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    if not ferme: bm.faces.new(an[0][::-1]); bm.faces.new(an[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(nom, bm, m, liste, True)
def prisme(contour, z0, z1, m, liste, bi=0, nom='prisme'):  # contour (x, y) extrudé en z
    bm = bmesh.new(); b = [bm.verts.new((x, y, z0)) for x, y in contour]; h = [bm.verts.new((x, y, z1)) for x, y in contour]; n = len(b)
    bm.faces.new(b[::-1]); haut = bm.faces.new(h)
    for k in range(n): bm.faces.new((b[k], b[(k + 1) % n], h[(k + 1) % n], h[k]))
    if bi: bmesh.ops.bevel(bm, geom=list(haut.edges), offset=bi, segments=2, affect='EDGES', profile=.5)
    return obj(nom, bm, m, liste, True)
def arrondi(x0, x1, y0, y1, r, n=8):
    c = []
    for cx, cy, a in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        c += [(cx + r * math.cos(math.radians(a + 90 * k / n)), cy + r * math.sin(math.radians(a + 90 * k / n))) for k in range(n + 1)]
    return c
def emballage(x, y, z, l, p, h, sorte, liste, rot=0):  # vraie boîte du jeu, imprimée sur ses six faces
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('art')
    V = lambda a, b, c: bm.verts.new((a * l / 2, b * p / 2, c * h))
    v = {(a, b, c): V(a, b, c) for a in (-1, 1) for b in (-1, 1) for c in (0, 1)}
    F = [([(-1, -1, 0), (1, -1, 0), (1, -1, 1), (-1, -1, 1)], 0), ([(1, 1, 0), (-1, 1, 0), (-1, 1, 1), (1, 1, 1)], 0), ([(1, -1, 0), (1, 1, 0), (1, 1, 1), (1, -1, 1)], 1), ([(-1, 1, 0), (-1, -1, 0), (-1, -1, 1), (-1, 1, 1)], 1), ([(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], 2)]
    for s, i in F:
        f = bm.faces.new([v[k] for k in s]); f.material_index = i
        for lo, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): lo[uv].uv = c
    bmesh.ops.rotate(bm, matrix=Matrix.Rotation(rot, 3, 'Z'), verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
    o = obj('emballage', bm, None, liste)
    for n in (f'face{sorte}', f'cote{sorte}', 'dessus'): o.data.materials.append(mat(n, image=n + '.png'))
    return o
CACHE = {}
def toupie(i, cible, liste, loc, ech=1, incl=0, rot=0, nom='toupie'):
    if (i, cible) not in CACHE:
        d = json.load(open(os.path.join(SRC, f'top{i}.json'))); P, C, I = d['P'], d['C'], d['I']; n = len(P) // 3
        me = bpy.data.meshes.new('t'); me.from_pydata([(P[3 * k], -P[3 * k + 2], P[3 * k + 1]) for k in range(n)], [], [I[k:k + 3] for k in range(0, len(I), 3)])
        at = me.color_attributes.new('coul', 'FLOAT_COLOR', 'POINT')
        for k in range(n): at.data[k].color = (C[3 * k], C[3 * k + 1], C[3 * k + 2], 1)
        o = bpy.data.objects.new('t', me); sc.collection.objects.link(o)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
        dc = o.modifiers.new('d', 'DECIMATE'); dc.ratio = min(1, cible / len(me.polygons)); bpy.context.view_layer.update()
        me2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        for p in me2.polygons: p.use_smooth = True
        me2.set_sharp_from_angle(angle=math.radians(35)); me2.materials.clear(); me2.materials.append(mat('toupies', attribut=True)); CACHE[(i, cible)] = me2
    me = CACHE[(i, cible)].copy(); me.transform(Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(incl, 4, 'X') @ Matrix.Scale(ech, 4))
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o)
    if liste is not None: liste.append(o)
    return o

# ---------------------------------------------------------------- la pièce
X, FOND, AV, SOL, HAUT = .80, .62, -.62, -.44, .76
RA, HA, BA = .17, .26, -.06  # niche : demi-largeur, naissance de l'arc, bas
arc = lambda r, y, dz=0, n=28: [(-r, y, BA + dz)] + [(-r * math.cos(math.pi * k / n), y, HA + r * math.sin(math.pi * k / n)) for k in range(n + 1)] + [(r, y, BA + dz)]
# plancher à lames, une par une
k = 0; x = -X
while x < X:
    l = .1; m = mat(f'lame{k % 4}', bois=(('8a5232', '4c2814'), ('7a452a', '43220f'), ('965c39', '573018'), ('6f3f28', '3d1f10'))[k % 4] + (1,)); boite(x + l / 2, (AV + FOND) / 2, SOL - .01, l - .002, FOND - AV, .02, m, VERNIS); x += l; k += 1
# mur du fond percé d'une niche en arc
bm = bmesh.new(); quad = lambda *c: bm.faces.new([bm.verts.new((x, FOND, z)) for x, z in c])
quad((-X, SOL), (-RA, SOL), (-RA, HAUT), (-X, HAUT)); quad((RA, SOL), (X, SOL), (X, HAUT), (RA, HAUT)); quad((-RA, SOL), (RA, SOL), (RA, BA), (-RA, BA))
A1 = [(p[0], p[2]) for p in arc(RA, FOND)][1:-1]
for (xa, za), (xb, zb) in zip(A1, A1[1:]): quad((xa, za), (xb, zb), (xb, HAUT), (xa, HAUT))
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); obj('mur', bm, mat('papierX', papier=('4a2570', '3d1c60', 'X')), MAT)
PF = .24  # profondeur de la niche
bm = bmesh.new(); a = [bm.verts.new(p) for p in arc(RA, FOND)]; b = [bm.verts.new(p) for p in arc(RA, FOND + PF)]
for i in range(len(a) - 1): bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
bm.faces.new((a[-1], b[-1], b[0], a[0])); bm.faces.new(b)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.reverse_faces(bm, faces=bm.faces) if sum(f.calc_center_median().z * 0 + f.normal.dot(f.calc_center_median() - Vector((0, FOND + PF / 2, .15))) for f in bm.faces) > 0 else None
obj('niche', bm, mat('niche', '6b38a0'), MAT)
# rayons dorés au fond de la niche, socle de laiton : c'est là que les boîtes s'ouvriront (étape 2)
for i in range(13):
    an = math.pi * (i + .5) / 13; r = .125
    boite(-math.cos(an) * r * .72, FOND + PF - .004, HA - .02 + math.sin(an) * r * .72, .006, .006, .09, LAITON(), MAT).data.transform(Matrix.Translation((-math.cos(an) * r * .72, 0, HA - .02 + math.sin(an) * r * .72)) @ Matrix.Rotation(an - math.pi / 2, 4, 'Y') @ Matrix.Translation((math.cos(an) * r * .72, 0, -(HA - .02 + math.sin(an) * r * .72))))
tour([(.125, BA), (.125, BA + .012), (.118, BA + .018), (.105, BA + .018), (.105, BA + .03), (.098, BA + .036), (.078, BA + .036)], LAITON(), VERNIS, 0, FOND + .105, 48)
tour([(.078, BA + .036), (.074, BA + .038), (.069, BA + .036), (.05, BA + .0295), (.025, BA + .026), (0, BA + .025)], mat('acier', '9aa0b8'), VERNIS, 0, FOND + .105, 40)  # creux d'acier
for s in (-1, 1):  # murs de côté
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new(p) for p in ((s * X, AV, SOL), (s * X, FOND, SOL), (s * X, FOND, HAUT), (s * X, AV, HAUT))]); bm.normal_update()
    if f.normal.x * s > 0: f.normal_flip()
    obj('cote', bm, mat('papierY', papier=('4a2570', '3d1c60', 'Y')), MAT)
bm = bmesh.new(); f = bm.faces.new([bm.verts.new(p) for p in ((-X, AV, HAUT), (-X, FOND, HAUT), (X, FOND, HAUT), (X, AV, HAUT))]); bm.normal_update()
if f.normal.z > 0: f.normal_flip()
obj('plafond', bm, SOMBRE(), MAT)
for y in (-.3, .02, .34): boite(0, y, HAUT - .025, 2 * X, .045, .05, NOYER_X(), MAT, .004)
# soubassement de noyer
for s in (-1, 1):
    boite(s * (X + RA + .03) / 2, FOND - .012, (SOL - .06) / 2, X - RA - .03, .024, -.06 - SOL, NOYER_Z(), MAT); boite(s * (X - .012), (AV + FOND) / 2, (SOL - .06) / 2, .024, FOND - AV, -.06 - SOL, NOYER_Z(), MAT)
boite(0, FOND - .012, (SOL + BA) / 2, 2 * RA + .06, .024, BA - SOL, NOYER_Z(), MAT)
# encadrement de la niche : jonc de noyer entre deux tubes au néon
tube([(x, FOND - .006, z) for x, _, z in arc(RA + .035, 0)], .012, NOYER_X(), MAT)
neon = lambda n, c, e: mat(n, c, e)
tube([(x, FOND - .012, z) for x, _, z in arc(RA + .010, 0)], .0045, neon('neonCyan', '18c8ff', 13), NEONS, nom='cyan')
tube([(x, FOND - .012, z) for x, _, z in arc(RA + .062, 0)], .0055, neon('neonRose', 'ff1fb4', 13), NEONS, nom='rose')
# enseigne : vrais tubes qui suivent le contour des lettres, sur un panneau sombre à deux pattes de laiton
boite(0, FOND - .03, .605, .54, .02, .12, SOMBRE(), MAT, .006)
tube([(x, FOND - .042, z) for x, z in [(p[0], p[1]) for p in arrondi(-.258, .258, .555, .655, .02, 5)]], .0025, neon('neonCyan', '18c8ff', 13), NEONS, True, 6, 'cyan')
cu = bpy.data.curves.new('enseigne', 'FONT'); cu.body = 'BOUTIQUE'; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = .098; cu.space_character = 1.12; cu.fill_mode = 'NONE'; cu.bevel_depth = .0026; cu.bevel_resolution = 1; cu.resolution_u = 4
to = bpy.data.objects.new('enseigne', cu); sc.collection.objects.link(to); to.location = (0, FOND - .046, .605); to.rotation_euler = (math.pi / 2, 0, 0); bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(to.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(to.matrix_world); bpy.data.objects.remove(to); me.materials.clear(); me.materials.append(neon('neonRose', 'ff1fb4', 13))
eo = bpy.data.objects.new('enseigne', me); sc.collection.objects.link(eo); NEONS.append(eo)

# ---------------------------------------------------------------- rayons
CHAUD = lambda: mat('led', 'ffb45e', 14)
def rayon(x0, x1, y0, y1, niveaux, cote=False):  # meuble contre le mur du fond (cote=False) ; sinon contre un mur de côté
    for a in ((x0, x1) if not cote else (y0, y1)):
        boite(*((a, (y0 + y1) / 2) if not cote else ((x0 + x1) / 2, a)), (niveaux[0] + niveaux[-1]) / 2, *((.014, y1 - y0) if not cote else (x1 - x0, .014)), niveaux[-1] - niveaux[0] + .014, NOYER_Z(), MAT, .002)
    for i, z in enumerate(niveaux):
        boite((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, .014, NOYER_Y() if cote else NOYER_X(), MAT, .002)
        if i:
            if not cote: boite((x0 + x1) / 2, y0 + .012, z - .0095, x1 - x0 - .03, .006, .004, CHAUD(), NEONS, nom='led')
            else: boite((x0 + .012) if x0 < 0 and False else (x1 - .012 if x1 < 0 else x0 + .012), (y0 + y1) / 2, z - .0095, .006, y1 - y0 - .03, .004, CHAUD(), NEONS, nom='led')
NIV = [-.05, .11, .27, .43]
for s in (-1, 1):
    x0, x1 = sorted((s * .275, s * .765)); rayon(x0, x1, .475, .61, NIV)
    n = 0
    for iz, z in enumerate(NIV[:-1]):
        for ix in range(3):
            x = x0 + .245 + (ix - 1) * .152; i = (iz * 3 + ix + (4 if s > 0 else 0)); zz = z + .007
            if (ix + iz + (s > 0)) % 2 == 0:  # toupie penchée vers le client, sur un petit chevalet de laiton
                boite(x, .553, zz + .012, .05, .012, .024, LAITON(), MAT, .001); toupie(i % 8, 1500, MAT, (x, .52, zz + .026), 1.02, math.radians(38), random.random())
            else:
                for q in range(3 if iz == 1 else 2): emballage(x + (q - (1 if iz == 1 else .5)) * .05, .545 + .01 * (q % 2), zz, .046, .03, .1 + .012 * (q % 2), 1 if (q + ix) % 2 else 5, MAT, random.uniform(-.12, .12))
    for q in range(4): emballage(x0 + .07 + q * .115, .54, NIV[-1] + .007, .085, .06, .1, 5, MAT, random.uniform(-.2, .2))  # réserve sur le dessus
    # mur de côté : rayon de cartons
    xa, xb = sorted((s * .665, s * .785)); rayon(xa, xb, -.2, .36, NIV, True)
    for iz, z in enumerate(NIV[:-1]):
        y = -.13; q = 0
        while y < .33:
            if (q + iz) % 4 == 3: toupie((q + iz * 2) % 8, 1300, MAT, (s * .715, y + .02, z + .03), 1, math.radians(34), -s * math.pi / 2); y += .11
            else: emballage(s * .722, y, z + .007, .07, .05, .115, 1 if (q + iz) % 2 else 5, MAT, -s * math.pi / 2 + random.uniform(-.12, .12)); y += .082
            q += 1
    for x, y, h in ((s * .60, .36, 0), (s * .56, .27, 0), (s * .59, .33, .17)): emballage(x, y, SOL + h, .15, .12, .17, 5, MAT, s * -.3 + h)  # cartons livrés, au sol
    # guéridon de démonstration : fût de noyer, plateau cerclé de laiton et de néon, creux d'acier où tourne une vraie toupie
    tour([(.075, SOL), (.075, SOL + .015), (.035, SOL + .03), (.028, -.13), (.06, -.10), (.088, -.092), (.092, -.088), (.092, -.074), (.088, -.070), (.080, -.070)], NOYER_Z(), VERNIS, s * .52, .10, 40)
    tour([(.080, -.070), (.076, -.068), (.071, -.070), (.05, -.0765), (.025, -.080), (0, -.081)], mat('acier', '9aa0b8'), VERNIS, s * .52, .10, 40)
    tour([(.0925, -.088), (.095, -.086), (.095, -.076), (.0925, -.074)], neon('neonRose', 'ff1fb4', 13) if s > 0 else neon('neonCyan', '18c8ff', 13), NEONS, s * .52, .10, 40, 'rose' if s > 0 else 'cyan')
    # suspension : cône de laiton, ampoule
    x, y, z = s * .30, -.06, .47
    tour([(.012, z + .075), (.016, z + .07), (.022, z + .055), (.075, z), (.0735, z), (.02, z + .053), (0, z + .055)], mat('laque', '7a2fc0'), MAT, x, y, 32); tour([(.0755, z - .002), (.0775, z), (.0755, z + .003)], LAITON(), MAT, x, y, 32)
    tube([(x, y, z + .07), (x, y, HAUT)], .0018, SOMBRE(), MAT, n=5); tour([(0, z + .012), (.012, z + .017), (.016, z + .027), (.012, z + .04), (0, z + .05)], neon('ampoule', 'ffd9a0', 30), NEONS, x, y, 16, 'ampoule')
    d = bpy.data.lights.new('spot', 'POINT'); d.energy = 5.5; d.color = (1, .80, .58); d.shadow_soft_size = .02; lo = bpy.data.objects.new('spot', d); lo.location = (x, y, z - .024); sc.collection.objects.link(lo)

# ---------------------------------------------------------------- comptoir
prisme(arrondi(-.385, .385, -.17, .15, .07), -.028, 0, mat('laqueNoire', '3a1d57'), VERNIS, .004)
tube([(x, y, -.014) for x, y in arrondi(-.388, .388, -.173, .153, .073)], .0055, LAITON(), VERNIS, True)
tube([(x, y, -.034) for x, y in arrondi(-.368, .368, -.153, .133, .06)], .004, neon('neonCyan', '18c8ff', 13), NEONS, True, 6, 'cyan')
corps = arrondi(-.345, .345, -.13, .11, .05); prisme(corps, SOL + .03, -.028, NOYER_Z(), VERNIS)
prisme(arrondi(-.355, .355, -.14, .12, .055), SOL, SOL + .03, LAITON(), VERNIS)
for i in range(33): x = -.288 + i * .018; tube([(x, -.13, SOL + .05), (x, -.13, -.06)], .0072, NOYER_Z(), VERNIS, n=8)  # cannelures
for z in (SOL + .045, -.055): boite(0, -.132, z, .60, .016, .010, LAITON(), VERNIS, .002)
tube([(x, y, .0004) for x, y in arrondi(-.355, .355, -.145, .125, .05)], .0014, LAITON(), VERNIS, True, 6)  # filet de laiton incrusté
# la caisse : une coupelle d'écrous, la monnaie du jeu
tour([(.030, 0), (.036, .002), (.043, .012), (.041, .0125), (.034, .004), (0, .003)], LAITON(), VERNIS, .335, .075, 32)
for i in range(16):
    a, r, z = random.random() * 6.28, .026 * math.sqrt(random.random()), .006 + .0045 * (i // 6); h = [(.0085 * math.cos(math.pi * k / 3), .0085 * math.sin(math.pi * k / 3)) for k in range(6)]
    bm = bmesh.new(); e = [[bm.verts.new((x * q, y * q, zz)) for x, y in h] for q, zz in ((.5, 0), (1, 0), (1, .005), (.5, .005))]
    for u, v in ((0, 1), (1, 2), (2, 3), (3, 0)):
        for k in range(6): bm.faces.new((e[u][k], e[u][(k + 1) % 6], e[v][(k + 1) % 6], e[v][k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.transform(bm, matrix=Matrix.Translation((.335 + r * math.cos(a), .075 + r * math.sin(a), z)) @ Matrix.Rotation(random.uniform(-.5, .5), 4, 'X') @ Matrix.Rotation(a, 4, 'Z'), verts=bm.verts); obj('ecrou', bm, mat('ecrou', 'c9d2e6'), VERNIS)
# rail du convoyeur : tôle en U et ses quatre tirants jusqu'au plafond
LR, RR, YR, ZR = .4477, .10, .30, .50
ov = lambda r, z, n=16: [(LR + r * math.cos(a), YR + r * math.sin(a), z) for a in [math.pi * (k / n - .5) for k in range(n + 1)]] + [(-LR - r * math.cos(a), YR - r * math.sin(a), z) for a in [math.pi * (k / n - .5) for k in range(n + 1)]]
for s in (-1, 1):
    tube([(s * LR, YR, ZR + .012), (s * LR, YR, HAUT)], .006, LAITON(), MAT, n=8)
boite(0, YR, ZR + .022, 2 * LR + .03, .016, .010, NOYER_X(), MAT, .002)  # poutre qui porte les deux roues

# ---------------------------------------------------------------- pièces mobiles (exportées à part, une matière, couleurs par sommet)
def teinter(o, coul):
    at = o.data.color_attributes.new('COLOR_0', 'FLOAT_COLOR', 'CORNER'); c = srgb(coul)
    for d in at.data: d.color = c
def unir(nom, parts):
    for o, c in parts:
        if c: teinter(o, c)
    bpy.ops.object.select_all(action='DESELECT')
    for o, _ in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0][0]
    if len(parts) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nom; o.data.name = nom; o.data.materials.clear(); MOBILES.append(o); return o
def roue(N, m, ep, trou=0, ajours=0, z=0):  # denture trapézoïdale au module m
    r = N * m / 2; c = []
    for k in range(N):
        for f, rr in ((-.27, r - 1.1 * m), (-.135, r + .85 * m), (.135, r + .85 * m), (.27, r - 1.1 * m)): a = 2 * math.pi * (k + f) / N; c.append((rr * math.cos(a), rr * math.sin(a)))
    return prisme(c, z, z + ep, None, None, .0006)
mod = .005
for nom, N in (('plateau-paquet', 34), ('plateau-carton', 50)):
    r = N * mod / 2
    unir(nom, [(roue(N, mod, .009, z=.002), 'e0a94e'), (tour([(r - .009, .011), (r - .009, .0155), (r - .0115, .018), (r - .017, .018), (r - .0185, .0168), (0, .0168)], None, None, n=56), '3b1f5c'), (tour([(r - .0085, .011), (r - .0075, .0125), (r - .0085, .015)], None, None, n=56), 'f2c66e')])
unir('pignon', [(roue(19, mod, .009, z=.002), 'f0bd62'), (tour([(.032, .011), (.030, .0135), (0, .0135)], None, None, n=32), '8a5a24'), (tour([(.0045, .0135), (.0045, .021), (.003, .0225), (0, .0225)], None, None, .030, 0, 14), 'dfe5f2')])
unir('manivelle', [(tour([(.030, .002), (.030, .010), (.028, .012), (0, .012)], None, None, n=36), 'b9c2d8'), (tour([(.0045, .012), (.0045, .021), (.003, .0225), (0, .0225)], None, None, .020, 0, 14), 'e0a94e'), (tour([(.006, .012), (.006, .016), (0, .0165)], None, None, n=16), '3b1f5c')])
unir('bielle', [(boite(.05, 0, .0178, .1, .0065, .0036, None, None, .0008), 'dfe5f2'), (tour([(.0082, .0158), (.0082, .0198), (0, .0198)], None, None, n=20), 'dfe5f2'), (tour([(.0082, .0158), (.0082, .0198), (0, .0198)], None, None, .1, 0, 20), 'dfe5f2')])
unir('roue-chaine', [(roue(20, .01, .006, z=-.003), 'e0a94e'), (tour([(.07, .003), (.066, .006), (.03, .006), (.022, .012), (0, .012)], None, None, n=40), '6a34a8'), (tour([(0, -.008), (.03, -.006), (.066, -.006), (.07, -.003)], None, None, n=40), '6a34a8')])
unir('maillon', [(boite(0, 0, 0, .024, .0045, .0045, None, None), 'b8863c')])
unir('crochet', [(tube([(0, 0, 0), (0, 0, -.022), (.006, 0, -.027), (.006, 0, -.033), (0, 0, -.037), (-.005, 0, -.033)], .0014, None, None, n=6), 'e0a94e')])
def demo(i, nom):
    o = toupie(i, 4200, None, (0, 0, 0), nom=nom); at = o.data.color_attributes['coul']; at.name = 'COLOR_0'; unir(nom, [(o, None)])
demo(3, 'toupie-demo-1'); demo(5, 'toupie-demo-2')
for o in MOBILES: o.hide_render = True

# ---------------------------------------------------------------- réunir, dépliage, lumière précalculée
def reunir(nom, liste):
    bpy.ops.object.select_all(action='DESELECT')
    for o in liste: o.select_set(True)
    bpy.context.view_layer.objects.active = liste[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = nom; o.data.name = nom; return o
murs, vernis = reunir('decor-mat', MAT), reunir('decor-vernis', VERNIS)
gn = {}
for o in NEONS: gn.setdefault(o.name.split('.')[0], []).append(o)
NE = [reunir('neon-' + k, v) for k, v in gn.items()]
for o in (murs, vernis): print(o.name, 'triangles', sum(len(p.vertices) - 2 for p in o.data.polygons))
for o in NE + MOBILES: print(o.name, 'triangles', sum(len(p.vertices) - 2 for p in o.data.polygons))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .16, .50, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
d = bpy.data.lights.new('face', 'AREA'); d.energy = 5; d.size = .9; d.color = (1, .86, .95); lo = bpy.data.objects.new('face', d); lo.location = (0, -1.3, .75); lo.rotation_euler = (math.radians(62), 0, 0); sc.collection.objects.link(lo)
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'HIP'; pr.get_devices()
for q in pr.devices: q.use = q.type == 'HIP'
sc.cycles.device = 'GPU'; sc.cycles.samples = ECH; sc.cycles.max_bounces = 6; sc.cycles.sample_clamp_indirect = 3
if MODE == 'apercu':
    sc.view_settings.view_transform = 'Standard'; sc.cycles.use_denoising = True
    cam = bpy.data.cameras.new('c'); cam.angle_y = math.radians(35); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(35); co = bpy.data.objects.new('c', cam); co.location = (0, -1.25, .50); co.rotation_euler = ((Vector((0, .1, .13)) - co.location).to_track_quat('-Z', 'Y')).to_euler(); sc.collection.objects.link(co); sc.camera = co
    for o in MOBILES: o.hide_render = True
    sc.render.resolution_x, sc.render.resolution_y = 900, 760; sc.render.filepath = os.path.join(OUT, 'apercu.png'); bpy.ops.render.render(write_still=True)
else:
    for o, nom in ((murs, 'magasin-mat'), (vernis, 'magasin-vernis')):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        uv = o.data.uv_layers.new(name='atlas'); o.data.uv_layers.active = uv
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0015, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
        img = bpy.data.images.new(nom, 2048, 2048, float_buffer=True); img.colorspace_settings.name = 'Linear Rec.709'
        for s in o.material_slots:
            nt = s.material.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t; t.select = True
        b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_color = b.use_pass_diffuse = b.use_pass_emit = True; b.use_pass_glossy = b.use_pass_transmission = False; b.margin = 6
        bpy.ops.object.bake(type='COMBINED', margin=6, use_clear=True)
        img.filepath_raw = os.path.join(OUT, nom + '.exr'); img.file_format = 'OPEN_EXR'; img.save(); print('cuit', nom)
        for s in o.material_slots:
            nt = s.material.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes) if n.type == 'TEX_IMAGE' and n.image == img]
    for o in (murs, vernis):
        for l in [l.name for l in o.data.uv_layers if l.name != 'atlas']: o.data.uv_layers.remove(o.data.uv_layers[l])
        for a in [a.name for a in o.data.color_attributes]: o.data.color_attributes.remove(o.data.color_attributes[a])
        o.data.materials.clear()
        for p in o.data.polygons: p.material_index = 0
    for o in NE:
        o.data.materials.clear()
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    bpy.ops.object.select_all(action='DESELECT')
    for o in [murs, vernis] + NE + MOBILES: o.hide_render = False; o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'boutique.glb'), export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True)
print('FIN')
