# Âmes modélisées le 3/12 (demande de Louis : refaire l'Âme dragon, ajouter des pièces).
# Même conventions que toupies.py (rôles : corps = couleur + lueur de l'âme, or, acier, sombre, blanc).
# Lancer : env/bin/python outils/blender/ames2.py   → écrit assets/modeles/ame-*.glb
import math
import os
import sys
import bpy

sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, socle, revolution, objet_actif, exporter, lisser, cylindre  # noqa: E402


def tube(nom, pts, rayons, res=3):
    """Tube lisse le long de `pts`, d'épaisseur variable (`rayons`, un par point) : corps, queue, cou."""
    cu = bpy.data.curves.new(nom, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for i, ((x, y, z), r) in enumerate(zip(pts, rayons)):
        sp.points[i].co = (x, y, z, 1)
        sp.points[i].radius = r
    sp.order_u = 4
    sp.use_endpoint_u = True
    cu.resolution_u = 4
    cu.bevel_depth = 1.0
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    ob = bpy.data.objects.new(nom, cu)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    ob = bpy.context.object
    lisser(ob, 80)
    return ob


def cone(nom, r, h, loc, rot):
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r, radius2=0, depth=h, location=loc, rotation=rot)
    ob = objet_actif(nom)
    lisser(ob, 60)
    return ob


def aile(nom, sx, T):
    """Aile membraneuse repliée : 3 doigts osseux (sombre) et une membrane (corps) tendue entre eux. T : repère du dos."""
    import bmesh
    base = T((0.0, 0.0010 * sx, 0.0))
    bouts = [T((-0.0010, 0.0058 * sx, 0.0050)), T((-0.0040, 0.0068 * sx, 0.0026)), T((-0.0052, 0.0042 * sx, 0.0004))]
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    vb = bm.verts.new(base)
    vs = [bm.verts.new(b) for b in bouts]
    for a, b in zip(vs, vs[1:]):
        bm.faces.new((vb, a, b) if sx > 0 else (vb, b, a))
    bm.to_mesh(me)
    ob = bpy.data.objects.new(nom, me)
    bpy.context.collection.objects.link(ob)
    mod = ob.modifiers.new('epaisseur', 'SOLIDIFY')
    mod.thickness = 0.0004
    for i, b in enumerate(bouts):
        tube(f'{nom}_doigt{i}_sombre', [base, ((base[0] + b[0]) / 2, (base[1] + b[1]) / 2, (base[2] + b[2]) / 2 + 0.0006), b], [0.00045, 0.00035, 0.0002], 2)
    return ob


def ame_dragon():
    """Dragon couché sur son trésor (Tirelire +, Nid −) : il s'enroule autour d'une pile de pièces d'or,
    tête dressée pour chasser les cafards. Écailles = corps (couleur + lueur de l'âme), trésor = or, griffes/pics = sombre."""
    vider(); socle()
    # Le trésor : 6 pièces empilées un peu de travers
    for i in range(6):
        a = i * 2.3
        c = cylindre(f'piece{i}_or', 0.0033 - i * 0.0002, 0.0009, 0.0006 * math.cos(a), 0.0006 * math.sin(a), 0.0040 + i * 0.0010, 24)
        c.rotation_euler = (0.08 * math.sin(a), 0.08 * math.cos(a), 0)
    # Le corps : de la queue (fine) au cou (épais), 1,3 tour autour du trésor en montant, puis le cou se dresse
    pts, ray = [], []
    for i in range(26):
        t = i / 25
        a = math.pi * 0.2 + t * 2.6 * math.pi
        r = 0.0068 - 0.0012 * t
        pts.append((r * math.cos(a), r * math.sin(a), 0.0046 + 0.0026 * t))
        ray.append(0.0004 + 0.0013 * min(1, t * 1.6))
    a = math.pi * 0.2 + 2.6 * math.pi
    for j, (dr, dz) in enumerate([(0.0004, 0.0030), (0.0010, 0.0058), (0.0018, 0.0080)]):
        pts.append(((0.0056 - dr) * math.cos(a + 0.25 * (j + 1)), (0.0056 - dr) * math.sin(a + 0.25 * (j + 1)), 0.0072 + dz))
        ray.append(0.0015 - 0.0002 * j)
    tube('corps_corps', pts, ray, 3)
    # La tête, au bout du cou, regarde vers l'extérieur (vers les cafards)
    hx, hy, hz = pts[-1]
    dirx, diry = math.cos(a + 1.0), math.sin(a + 1.0)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1.0, location=(hx + 0.0010 * dirx, hy + 0.0010 * diry, hz + 0.0008))
    tete = objet_actif('tete_corps'); tete.scale = (0.0030, 0.0021, 0.0020); tete.rotation_euler = (0, 0, a + 1.0); lisser(tete, 80)
    # Museau allongé et mâchoire
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1.0, location=(hx + 0.0037 * dirx, hy + 0.0037 * diry, hz + 0.0004))
    mus = objet_actif('museau_corps'); mus.scale = (0.0024, 0.0013, 0.0011); mus.rotation_euler = (0, 0.15, a + 1.0); lisser(mus, 80)
    # Deux cornes recourbées vers l'arrière (or) et deux yeux (blanc lumineux)
    for s in (-1, 1):
        px, py = -diry * s, dirx * s
        # corne recourbée vers l'arrière, épaisse à la base, effilée au bout
        P = lambda f, l, z: (hx + f * dirx + l * px, hy + f * diry + l * py, hz + z)
        tube(f'corne{s}_or', [P(-0.0004, 0.0009, 0.0020), P(-0.0016, 0.0013, 0.0036), P(-0.0034, 0.0017, 0.0045), P(-0.0050, 0.0018, 0.0042)], [0.00062, 0.00045, 0.00028, 0.00008], 3)
        # arcade sourcilière : un bourrelet au-dessus de l'œil (regard sévère)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=1.0, location=P(0.0022, 0.0010, 0.0021))
        ar = objet_actif(f'arcade{s}_corps'); ar.scale = (0.0011, 0.0005, 0.0004); ar.rotation_euler = (0, -0.3, a + 1.0); lisser(ar, 80)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.00055, location=(hx + 0.0024 * dirx + 0.0011 * px, hy + 0.0024 * diry + 0.0011 * py, hz + 0.0016))
        objet_actif(f'oeil{s}_blanc')
        # Naseaux
        # naseaux ENFONCÉS dans le dessus du museau (et non plus devant)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.00028, location=(hx + 0.0054 * dirx + 0.00045 * px, hy + 0.0054 * diry + 0.00045 * py, hz + 0.00095))
        n = objet_actif(f'naseau{s}_sombre'); n.scale = (1.3, 1, 0.7)
    # Pics le long de l'échine (sombre), de plus en plus petits vers la queue
    # Crête dorsale : plaques triangulaires minces, alignées sur l'échine, de plus en plus grandes vers le cou
    for i in range(3, 27, 2):
        x, y, z = pts[i]
        nx, ny, _ = pts[i + 1]
        th = math.atan2(ny - y, nx - x)
        h = 0.0007 + 0.0013 * (i / 26)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.0006 + 0.0004 * (i / 26), radius2=0, depth=h, location=(x, y, z + ray[i] * 0.9 + h * 0.4), rotation=(0, 0, th))
        pl = objet_actif(f'plaque{i}_sombre'); pl.scale = (1.0, 0.22, 1.0)
    # Pointe de queue en fer de lance
    x, y, z = pts[0]
    cone('dard_sombre', 0.0009, 0.0024, (x + 0.0010, y - 0.0012, z), (math.pi / 2, 0, math.pi * 0.2))
    # Deux petites ailes repliées sur le dos (membrane = corps, doigts = sombre)
    # repère du dos : au début du cou, x = vers la tête, y = sur le côté
    bx, by, bz = pts[24]
    ux, uy = math.cos(a + 1.0), math.sin(a + 1.0)
    T = lambda p: (bx + p[0] * ux - p[1] * uy, by + p[0] * uy + p[1] * ux, bz + ray[24] * 0.8 + p[2])
    for s in (-1, 1):
        aile(f'aile{s}_corps', s, T)
    exporter('ame-dragon')


def ame_ecureuil():
    """Âme écureuil (Tirelire) : un gland bien rond, sa cupule écailleuse (sombre) et sa petite queue."""
    vider(); socle()
    revolution('gland_corps', [(0.0, 0.0036), (0.0026, 0.0040), (0.0040, 0.0056), (0.0044, 0.0076), (0.0040, 0.0094), (0.0, 0.0098)])
    revolution('cupule_sombre', [(0.0, 0.0090), (0.0046, 0.0088), (0.0050, 0.0098), (0.0044, 0.0110), (0.0020, 0.0116), (0.0, 0.0117)])
    for i in range(14):  # écailles de la cupule
        a = i * 2 * math.pi / 14
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=4, radius=0.0009, location=(0.0044 * math.cos(a), 0.0044 * math.sin(a), 0.0100))
        objet_actif(f'ecaille{i}_sombre')
    tube('queue_sombre', [(0, 0, 0.0115), (0.0005, 0, 0.0128), (0.0014, 0, 0.0136)], [0.0006, 0.0005, 0.0004], 2)
    exporter('ame-gland')


def ame_phenix():
    """Âme de phénix (Souffle, Vitalité) : oiseau de feu aux ailes déployées, qui renaît d'un nid de cendres (sombre)."""
    vider(); socle()
    revolution('cendres_sombre', [(0.0, 0.0034), (0.0060, 0.0036), (0.0064, 0.0046), (0.0040, 0.0050), (0.0, 0.0048)])
    tube('corps_corps', [(0, -0.0030, 0.0050), (0, -0.0010, 0.0070), (0, 0.0006, 0.0094), (0, 0.0016, 0.0112)], [0.0004, 0.0018, 0.0016, 0.0010], 3)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=0.0014, location=(0, 0.0020, 0.0122))
    lisser(objet_actif('tete_corps'), 80)
    cone('bec_or', 0.0005, 0.0018, (0, 0.0034, 0.0122), (-math.pi / 2, 0, 0))
    for s in (-1, 1):  # ailes : 4 grandes plumes en éventail, chacune une flamme effilée
        for j in range(4):
            a = 0.35 + j * 0.28
            pts = [(s * 0.0010, 0.0, 0.0090), (s * (0.0010 + 0.0040 * math.cos(a)), -0.0006 * j, 0.0090 + 0.0040 * math.sin(a)),
                   (s * (0.0010 + 0.0072 * math.cos(a)), -0.0012 * j, 0.0090 + 0.0068 * math.sin(a) - 0.0010)]
            tube(f'plume{s}{j}_corps', pts, [0.0010, 0.0008, 0.0002], 2)
    for j in range(3):  # queue de feu
        a = -0.4 + j * 0.4
        tube(f'queue{j}_corps', [(0, -0.0028, 0.0052), (0.0020 * math.sin(a), -0.0050, 0.0046), (0.0036 * math.sin(a), -0.0070, 0.0056)], [0.0007, 0.0005, 0.0001], 2)
    exporter('ame-phenix')


def ame_boussole():
    """Âme boussole (Veine, Précision) : boîtier doré, cadran gradué (blanc), rose des vents et aiguille aimantée (corps)."""
    vider(); socle()
    revolution('boitier_or', [(0.0, 0.0034), (0.0070, 0.0034), (0.0074, 0.0040), (0.0074, 0.0056), (0.0068, 0.0058), (0.0064, 0.0050), (0.0, 0.0050)])
    revolution('cadran_blanc', [(0.0, 0.0050), (0.0064, 0.0050), (0.0064, 0.0052), (0.0, 0.0052)])
    for i in range(16):  # graduations
        a = i * math.pi / 8
        L = 0.0014 if i % 4 == 0 else 0.0008
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0055 * math.cos(a), 0.0055 * math.sin(a), 0.0053))
        t = objet_actif(f'grad{i}_sombre'); t.scale = (L, 0.0003, 0.0002); t.rotation_euler = (0, 0, a)
    for j, (L, l) in enumerate([(0.0050, 0.0012), (0.0050, 0.0012)]):  # aiguille : deux pointes losanges (nord = corps, sud = acier)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=l, radius2=0, depth=L, location=(0, (L / 2) * (1 if j == 0 else -1), 0.0058), rotation=(-math.pi / 2 if j == 0 else math.pi / 2, 0, 0))
        n = objet_actif('nord_corps' if j == 0 else 'sud_acier'); n.scale = (1, 1, 0.35)
    cylindre('pivot_or', 0.0007, 0.0012, 0, 0, 0.0060, 12)
    revolution('verre_blanc', [(0.0, 0.0066), (0.0064, 0.0058), (0.0064, 0.0059), (0.0, 0.0067)])
    exporter('ame-boussole')


def ame_ruche():
    """Âme ruche (Nid, Combo) : ruche de paille tressée en boudins (corps), entrée sombre, deux abeilles (or/sombre)."""
    vider(); socle()
    for i in range(5):
        r = 0.0058 - i * 0.0009 - (0.0006 if i == 4 else 0)
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.0012, major_segments=40, minor_segments=10, location=(0, 0, 0.0046 + i * 0.0019))
        lisser(objet_actif(f'boudin{i}_corps'), 80)
    revolution('sommet_corps', [(0.0, 0.0120), (0.0022, 0.0118), (0.0012, 0.0128), (0.0, 0.0130)])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.0012, location=(0, 0.0058, 0.0050))
    e = objet_actif('entree_sombre'); e.scale = (1, 0.5, 0.8)
    for k, (x, y, z) in enumerate([(0.0052, 0.0040, 0.0110), (-0.0060, 0.0020, 0.0090)]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.0009, location=(x, y, z))
        b = objet_actif(f'abeille{k}_or'); b.scale = (1.4, 1, 1)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + 0.0008))
        a = objet_actif(f'ailes{k}_blanc'); a.scale = (0.0006, 0.0018, 0.0002)
    exporter('ame-ruche')


if __name__ == '__main__':
    for f in sys.argv[1:] or ['ame_dragon']:
        globals()[f]()
