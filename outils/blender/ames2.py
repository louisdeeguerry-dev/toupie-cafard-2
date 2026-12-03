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
        cone(f'corne{s}_or', 0.00065, 0.0040, (hx - 0.0012 * dirx + 0.0011 * px, hy - 0.0012 * diry + 0.0011 * py, hz + 0.0034), (0.0, 0.75, a + 1.0 + math.pi))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.00055, location=(hx + 0.0024 * dirx + 0.0011 * px, hy + 0.0024 * diry + 0.0011 * py, hz + 0.0016))
        objet_actif(f'oeil{s}_blanc')
        # Naseaux
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=4, radius=0.0003, location=(hx + 0.0060 * dirx + 0.0005 * px, hy + 0.0060 * diry + 0.0005 * py, hz + 0.0010))
        objet_actif(f'naseau{s}_sombre')
    # Pics le long de l'échine (sombre), de plus en plus petits vers la queue
    for i in range(4, 26, 3):
        x, y, z = pts[i]
        h = 0.0008 + 0.0012 * (i / 25)
        cone(f'pic{i}_sombre', 0.00045 + 0.0003 * (i / 25), h, (x, y, z + ray[i] + h * 0.35), (0, 0, 0))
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


if __name__ == '__main__':
    for f in sys.argv[1:] or ['ame_dragon']:
        globals()[f]()
