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
    """Dragon gardien de trésor (Tirelire +, Nid −), v3 (3/12, après critique) : enroulé sur sa pile de pièces d'or,
    pattes avant posées dessus, cou en S, crâne en coin tourné vers le bas (il guette les cafards), mâchoire entrouverte.
    Rôles : corps = écailles (couleur de l'âme), or = pièces, cornes, griffes, yeux, plaques ventrales ; sombre = crête, doigts d'ailes ; blanc = crocs."""
    vider(); socle()
    for i in range(6):  # le trésor
        a = i * 2.3
        c = cylindre(f'piece{i}_or', 0.0033 - i * 0.0002, 0.0009, 0.0006 * math.cos(a), 0.0006 * math.sin(a), 0.0040 + i * 0.0010, 24)
        c.rotation_euler = (0.08 * math.sin(a), 0.08 * math.cos(a), 0)
    # corps enroulé : 1,3 tour autour du trésor, de la queue fine au cou épais
    pts, ray = [], []
    for i in range(26):
        t = i / 25
        a = math.pi * 0.2 + t * 2.6 * math.pi
        r = 0.0068 - 0.0012 * t
        pts.append((r * math.cos(a), r * math.sin(a), 0.0046 + 0.0026 * t))
        ray.append(0.0004 + 0.0014 * min(1, t * 1.5))
    a = math.pi * 0.2 + 2.6 * math.pi
    h = a + 1.0  # cap du regard : vers l'extérieur
    f, sd = (math.cos(h), math.sin(h)), (-math.sin(h), math.cos(h))
    B = pts[-1]
    L = lambda fw, sw, z, o=B: (o[0] + fw * f[0] + sw * sd[0], o[1] + fw * f[1] + sw * sd[1], o[2] + z)
    # cou en S (col de cygne) : recule, monte, puis plonge vers l'avant
    cou = [(-0.0004, 0.0016), (-0.0007, 0.0033), (-0.0002, 0.0049), (0.0011, 0.0058)]
    for k, (fw, z) in enumerate(cou):
        pts.append(L(fw, 0, z)); ray.append(0.0019 - 0.0002 * (k + 1))
    tube('corps_corps', pts, ray, 3)
    H = pts[-1]
    # crâne en coin : large derrière (2,2 mm), museau fin (0,9 mm), 4 mm de long, incliné de 25° vers le bas
    tilt = math.radians(25)
    def oriente(ob, t):
        ob.rotation_euler = (0, math.pi / 2 + t, h)
    def sculpte(nom, centre, longueur, largeur, hauteur, t_incl, machoire=False):
        """Crâne (ou mâchoire) SCULPTÉ à partir d'une sphère : arrière large, museau effilé, front plat,
        arcades sourcilières en relief, pommettes saillantes, bosse du nez. x = vers l'avant."""
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1.0, location=(0, 0, 0))
        ob = objet_actif(nom)
        for v in ob.data.vertices:
            x, y, z = v.co
            t = (x + 1) / 2  # 0 = nuque, 1 = bout du museau
            w = 1.0 - 0.45 * t
            hh = (0.95 - 0.5 * t) * (0.75 if z > 0 else 1.0)
            yy, zz = y * w, z * hh
            if not machoire:
                if z > 0.15 and 0.28 < t < 0.56:  # arcades sourcilières : deux bourrelets au-dessus des yeux
                    zz += 0.2 * (1 - abs(t - 0.42) / 0.14) * (0.4 + 0.6 * min(1, abs(y) * 1.6))
                if abs(y) > 0.55 and -0.25 < z < 0.25 and 0.22 < t < 0.5:  # pommettes
                    yy *= 1.12
                if t > 0.82 and z > 0:  # bosse du nez
                    zz += 0.06
            else:
                zz = z * (0.45 - 0.2 * t)  # mâchoire : plus plate et fine
            v.co = (x * longueur / 2, yy * largeur / 2, zz * hauteur / 2)
        ob.location = centre
        ob.rotation_euler = (0, t_incl, h)
        ob.modifiers.new('lisse', 'SUBSURF').levels = 1
        lisser(ob, 80)
        return ob
    # tête nettement plus grande et sculptée (5,8 mm), inclinée vers le bas, gueule grande ouverte
    sculpte('crane_corps', L(0.0026, 0, 0.0004, H), 0.0058, 0.0037, 0.0030, tilt - math.radians(8))
    sculpte('machoire_corps', L(0.0021, 0, -0.0015, H), 0.0043, 0.0027, 0.0017, tilt + math.radians(42), machoire=True)
    # intérieur de la gueule rouge sombre et langue
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1.0, location=L(0.0024, 0, -0.0009, H))
    gu = objet_actif('gueule_rubis'); gu.scale = (0.0018, 0.0011, 0.0005); gu.rotation_euler = (0, tilt + math.radians(20), h)
    tube('langue_rubis', [L(0.0016, 0, -0.0010, H), L(0.0032, 0, -0.0016, H), L(0.0042, 0.0003, -0.0013, H)], [0.00035, 0.00025, 0.00008], 2)
    for s_ in (-1, 1):
        for j, fw in enumerate((0.0026, 0.0032, 0.0038, 0.0044)):  # crocs du haut (vers le bas) et du bas (vers le haut)
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00018, radius2=0, depth=0.0009, location=L(fw, s_ * 0.00055, -0.0009 - 0.0005 * (fw - 0.0030) / 0.001, H), rotation=(math.pi, 0, 0))
            objet_actif(f'crocH{s_}{j}_blanc')
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00015, radius2=0, depth=0.0007, location=L(fw - 0.0004, s_ * 0.00050, -0.0021 - 0.0011 * (fw - 0.0026) / 0.001, H))
            objet_actif(f'croc{s_}{j}_blanc')
        # yeux en amande, dorés, enfoncés sous une arcade sourcilière
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.00036, location=L(0.0013, s_ * 0.00105, 0.00045, H))
        oe = objet_actif(f'oeil{s_}_oeil'); oe.scale = (1.6, 1, 0.5); oe.rotation_euler = (0, 0.2, h)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1.0, location=L(0.0012, s_ * 0.00100, 0.00092, H))
        ar = objet_actif(f'arcade{s_}_corps'); ar.scale = (0.0014, 0.00050, 0.00036); ar.rotation_euler = (0, 0.35, h + s_ * 0.25); lisser(ar, 80)
        # naseaux creusés sur le dessus du museau
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.00020, location=L(0.0046, s_ * 0.00030, -0.00068, H))
        objet_actif(f'naseau{s_}_sombre')
        # cornes : partent de l'arrière du crâne, rabattues vers l'arrière, fines
        tube(f'corne{s_}_or', [L(0.0004, s_ * 0.0008, 0.0010, H), L(-0.0012, s_ * 0.0011, 0.0019, H), L(-0.0026, s_ * 0.0013, 0.0023, H), L(-0.0036, s_ * 0.0011, 0.0019, H)],
             [0.00062, 0.00046, 0.00026, 0.00006], 3)
        # couronne de pics derrière le crâne (comme la référence de Louis) : 3 pics par côté, en éventail vers l'arrière
        for q_, (sw, z, ln) in enumerate(((0.0003, 0.0014, 0.0024), (0.0008, 0.0011, 0.0030), (0.0012, 0.0006, 0.0022), (0.0015, 0.0001, 0.0026), (0.0016, -0.0004, 0.0016), (0.0014, -0.0009, 0.0012))):
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00026, radius2=0, depth=ln, location=L(-0.0006 - ln * 0.4, s_ * sw, z, H), rotation=(0, -math.pi / 2 - 0.25 + 0.08 * q_, h + s_ * (0.2 + 0.16 * q_)))
            objet_actif(f'pic{s_}{q_}_acier')
        # petites cornes de joue
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00014, radius2=0, depth=0.0011, location=L(0.0006, s_ * 0.0014, -0.0004, H), rotation=(0, -math.pi / 2 - 0.3, h + s_ * 0.6))
        objet_actif(f'jouecorne{s_}_or')
    # plaques ventrales dorées sous le cou
    for k in range(1, len(cou) + 1):
        x, y, z = pts[-k - 1] if k < len(cou) else pts[-len(cou) - 1]
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=1.0, location=(x + 0.0009 * f[0], y + 0.0009 * f[1], z))
        pv = objet_actif(f'ventre{k}_or'); pv.scale = (0.0006, 0.0012, 0.00045); pv.rotation_euler = (0, 0, h)
    # crête continue de la nuque au dard : plaques fines, serrées, décroissantes vers la queue
    for i in range(len(pts) - 2):
        x0, y0, z0 = pts[i]; x1, y1, z1 = pts[i + 1]
        n = max(1, int(math.dist(pts[i], pts[i + 1]) / 0.0009))
        for j in range(n):
            u = j / n
            x, y, z = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u
            rr = ray[i] + (ray[i + 1] - ray[i]) * u
            hh = 0.0003 + 0.0006 * (i + u) / (len(pts) - 2)
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=hh * 0.9, radius2=0, depth=hh * 1.6, location=(x, y, z + rr * 0.95 + hh * 0.5), rotation=(0, 0, math.atan2(y1 - y0, x1 - x0)))
            pl = objet_actif(f'crete{i}_{j}_sombre'); pl.scale = (1.0, 0.25, 1.0)
    x, y, z = pts[0]
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.0008, radius2=0, depth=0.0022, location=(x + 0.0009, y - 0.0011, z), rotation=(math.pi / 2, 0, math.pi * 0.2))
    d = objet_actif('dard_sombre'); d.scale = (1, 0.3, 1)
    # ailes repliées : épaule à la base du cou, bras avec coude, 3 doigts, membrane légèrement creusée
    import bmesh
    S = L(-0.0004, 0, 0.0012)
    for s_ in (-1, 1):
        E = L(-0.0010, s_ * 0.0022, 0.0040)
        T = [L(-0.0032, s_ * 0.0040, 0.0030), L(-0.0046, s_ * 0.0034, 0.0012), L(-0.0040, s_ * 0.0016, 0.0002)]
        tube(f'bras{s_}_sombre', [S, L(-0.0006, s_ * 0.0012, 0.0028), E], [0.00035, 0.0003, 0.00025], 2)
        for k, t_ in enumerate(T):
            mid = ((E[0] + t_[0]) / 2, (E[1] + t_[1]) / 2, (E[2] + t_[2]) / 2 + 0.0004)
            tube(f'doigt{s_}{k}_sombre', [E, mid, t_], [0.0002, 0.00015, 0.00005], 2)
        me = bpy.data.meshes.new(f'aile{s_}'); bm = bmesh.new()
        vE, vS = bm.verts.new(E), bm.verts.new(S); vT = [bm.verts.new(t_) for t_ in T]
        # membrane creusée : un point milieu enfoncé entre chaque paire de doigts
        for A_, B_ in ((vT[0], vT[1]), (vT[1], vT[2]), (vT[2], vS)):
            m = bm.verts.new(((A_.co.x + B_.co.x + vE.co.x) / 3 - 0.0003 * f[0], (A_.co.y + B_.co.y + vE.co.y) / 3 - 0.0003 * f[1], (A_.co.z + B_.co.z + vE.co.z) / 3 - 0.0003))
            for tri in ((vE, A_, m), (A_, B_, m), (B_, vE, m)):
                bm.faces.new(tri if s_ > 0 else tri[::-1])
        bm.to_mesh(me); ob = bpy.data.objects.new(f'membrane{s_}_corps', me); bpy.context.collection.objects.link(ob)
        ob.modifiers.new('epaisseur', 'SOLIDIFY').thickness = 0.0003
    # pattes avant posées sur le trésor, griffes dorées
    for s_ in (-1, 1):
        hanche = L(-0.0002, s_ * 0.0008, -0.0001)
        cx, cy = 0.0, 0.0
        dx, dy = cx - hanche[0], cy - hanche[1]; dn = math.hypot(dx, dy)
        patte = (hanche[0] + dx / dn * (dn - 0.0019), hanche[1] + dy / dn * (dn - 0.0019), 0.0096)
        genou = ((hanche[0] + patte[0]) / 2, (hanche[1] + patte[1]) / 2, max(hanche[2], patte[2]) + 0.0009)
        tube(f'patte{s_}_corps', [hanche, genou, patte], [0.00055, 0.0004, 0.0003], 2)
        for g in range(3):
            ang = math.atan2(dy, dx) + (g - 1) * 0.5
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.00012, radius2=0, depth=0.0006, location=(patte[0] + 0.0003 * math.cos(ang), patte[1] + 0.0003 * math.sin(ang), patte[2] - 0.0001), rotation=(0, math.pi / 2 + 0.6, ang))
            objet_actif(f'griffe{s_}{g}_or')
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
