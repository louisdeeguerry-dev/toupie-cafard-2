# Gobelins de Toupie Royale (24/12, Louis : « les cafards vont être transformés par des gobelins… certains poseront des pièges »).
# Unité : 1 = rayon de choc du personnage dans le jeu (src/bugs.js multiplie par c.r). Pieds sur z = 0, visage vers −Y (= +Z dans Three.js).
# Nœuds exportés (origine = pivot) : corps, corps_piegeur (tête, oreilles, tunique…), jambe, bras, bras_gourdin, piege_socle, piege_machoire.
# Couleurs par sommet : une seule matière pour tout le gobelin, une pour le piège (peu d'envois à la carte graphique).
# Lancer : "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/gobelins.py [-- chemin.glb]
import math
import os
import sys
import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(__file__))
from toupies import vider, objet_actif, SORTIE  # noqa: E402
from decor2 import objet, maillage  # noqa: E402


def lin(h):
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(((h >> d) & 255) / 255) for d in (16, 8, 0))


MATS = {}


def teinte(h):
    if h not in MATS:
        m = bpy.data.materials.new(f'c{h:06x}')
        m['rvb'] = lin(h)
        MATS[h] = m
    return MATS[h]


def peint(ob, h, lisse=True):
    ob.data.materials.clear()
    ob.data.materials.append(teinte(h))
    for p in ob.data.polygons:
        p.use_smooth = lisse
    return ob


def boule(loc, ech, h, seg=10, anneaux=6, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=anneaux, radius=1, location=loc, rotation=rot)
    ob = objet_actif('p'); ob.scale = ech
    return peint(ob, h)


def cone(loc, r1, r2, haut, h, n=8, rot=(0, 0, 0), lisse=True):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=haut, location=loc, rotation=rot)
    return peint(objet_actif('p'), h, lisse)


def boite(loc, dims, h, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = objet_actif('p'); ob.scale = dims
    return peint(ob, h, False)


def tore(loc, R, r, h, n=20, m=6, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=n, minor_segments=m, location=loc, rotation=rot)
    return peint(objet_actif('p'), h)


PEAU, PEAU_S, ROSE = 0x6fae2e, 0x4f8a22, 0xc9705a
CUIR, CUIR_S, TOILE, OS, OR = 0x7a4a26, 0x45280f, 0xa8462c, 0xf3e6c0, 0xe0a52a
ACIER, ACIER_S, ROUILLE = 0x9aa3ad, 0x4a5058, 0x9c4a22


def oreille(s, k, h, recul=0.0):
    """Longue oreille pointue : boule étirée vers la pointe, plate, relevée et rejetée en arrière."""
    ob = boule((0, 0, 0), (1, 1, 1), h, 10, 8, (0, math.pi / 2, 0))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    for v in ob.data.vertices:
        t = (v.co.x + 1) / 2                             # 0 = attache, 1 = pointe
        l = k * (0.30 * (1 - t) ** 0.7 + 0.02)           # large à l'attache, fine au bout
        u = k * t                                        # même courbe pour l'intérieur rose, plus court
        v.co = (s * (0.46 + 1.0 * u), 0.05 + 0.30 * u * u - recul + v.co.y * 0.07 * k, 1.62 + 0.34 * u + v.co.z * l)
    if s < 0:
        ob.data.flip_normals()
    return ob


def tete():
    P = [boule((0, 0, 1.58), (0.62, 0.56, 0.52), PEAU, 16, 10),
         boule((0, -0.30, 1.34), (0.42, 0.32, 0.24), PEAU, 12, 6),       # mâchoire
         boule((0, -0.66, 1.52), (0.12, 0.30, 0.13), PEAU_S, 8, 6, (0.35, 0, 0)),  # long nez tombant
         boule((0, -0.575, 1.29), (0.25, 0.07, 0.055), 0x2a0f0c, 10, 6)]  # bouche
    for s in (-1, 1):
        P += [oreille(s, 1.0, PEAU), oreille(s, 0.74, ROSE, 0.05),
              boule((s * 0.25, -0.46, 1.70), (0.17, 0.13, 0.17), 0xffd83a, 10, 6),
              boule((s * 0.235, -0.575, 1.69), (0.07, 0.045, 0.09), 0x140a05, 8, 4),
              boule((s * 0.27, -0.48, 1.875), (0.22, 0.13, 0.055), PEAU_S, 8, 4, (0, s * -0.42, 0)),  # sourcil méchant
              cone((s * 0.14, -0.63, 1.355), 0.045, 0.0, 0.14, OS, 5)]     # crocs
    return P


def tronc(tunique):
    return [cone((0, 0, 0.80), 0.50, 0.33, 0.62, tunique, 12), boule((0, 0, 0.55), (0.46, 0.40, 0.18), CUIR_S, 12, 4),
            tore((0, 0, 0.68), 0.45, 0.06, CUIR_S, 14, 5), boite((0, -0.49, 0.68), (0.18, 0.06, 0.15), OR),
            boule((0, 0, 1.10), (0.36, 0.30, 0.14), PEAU_S, 10, 4)]


def corps():
    P = tete() + tronc(CUIR)
    for a, h in ((-0.35, 0.36), (0, 0.46), (0.35, 0.36)):  # houppe
        P.append(cone((a * 0.35, 0.12, 2.10 + h * 0.3), 0.09, 0.0, h, 0x2b1a10, 5, (-0.5, a, 0)))
    P.append(boule((0.40, -0.06, 1.06), (0.22, 0.24, 0.13), ACIER_S, 8, 4))  # épaulière
    return objet('corps', P)


def arceau(P, R, ep, larg, h, dents, sens=1, n=14):
    """Demi-cercle à plat dans le plan XY (y ≥ 0), dents dressées vers +Z : une mâchoire ouverte."""
    som, fac = [], []
    for i in range(n + 1):
        a = math.pi * i / n
        for r, z in ((R - larg, -ep), (R, -ep), (R, ep), (R - larg, ep)):
            som.append((r * math.cos(a), sens * r * math.sin(a), z))
    for i in range(n):
        for k in range(4):
            a, b = i * 4 + k, i * 4 + (k + 1) % 4
            fac.append((a, b, b + 4, a + 4) if sens < 0 else (a, a + 4, b + 4, b))
    fac += [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)]
    ob = maillage('p', som, fac, teinte(h)); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    P.append(ob)
    for i in range(dents):
        a = math.pi * (i + 0.5) / dents
        x, y = (R - larg / 2) * math.cos(a), sens * (R - larg / 2) * math.sin(a)
        P.append(cone((x, y, ep + 0.11), 0.075, 0.0, 0.24, 0xd9dee3, 4, (0, 0, a), False))
    return P


def corps_piegeur():
    P = tete() + tronc(0x3f5a4a)
    P += [boule((0, 0.14, 1.84), (0.655, 0.56, 0.42), TOILE, 14, 8, (0.35, 0, 0)), cone((0, 0.52, 2.12), 0.30, 0.0, 0.75, TOILE, 8, (-1.0, 0, 0)),  # capuche pointue
          tore((0, 0.06, 1.87), 0.60, 0.055, CUIR_S, 16, 5, (-0.42, 0, 0))]
    for s in (-1, 1):  # lunettes d'artificier relevées sur la capuche
        P.append(cone((s * 0.19, -0.40, 2.14), 0.15, 0.13, 0.12, OR, 10, (math.pi / 2 - 0.5, 0, 0)))
        P.append(cone((s * 0.19, -0.44, 2.17), 0.10, 0.10, 0.10, 0x6fe0ff, 8, (math.pi / 2 - 0.5, 0, 0)))
    dos = arceau(arceau([], 0.62, 0.05, 0.12, ACIER_S, 5), 0.62, 0.05, 0.12, ACIER_S, 5, -1)  # le prochain piège, porté sur le dos
    o = objet('dos', dos)
    o.rotation_euler = (-math.pi / 2, 0, 0); o.location = (0, 0.52, 0.95)
    P += [o, boule((0, 0.44, 0.95), (0.30, 0.14, 0.30), CUIR, 8, 6)]
    return objet('corps_piegeur', P)


def jambe():  # pivot à la hanche ; servie telle quelle à gauche et à droite
    return objet('jambe', [cone((0, 0, -0.18), 0.12, 0.15, 0.36, PEAU_S, 8), boule((0, -0.09, -0.42), (0.17, 0.27, 0.13), CUIR_S, 8, 6)])


def bras(gourdin):  # pivot à l'épaule, main vers l'avant
    P = [cone((0, -0.10, -0.17), 0.10, 0.12, 0.42, PEAU, 8, (-0.5, 0, 0)), tore((0, -0.17, -0.29), 0.105, 0.035, CUIR_S, 8, 4, (-0.5, 0, 0)),
         boule((0, -0.24, -0.38), (0.14, 0.14, 0.13), PEAU, 8, 6)]
    if gourdin:  # bois clouté, tenu en main
        a = (1.15, 0, 0)
        P += [cone((0, -0.58, -0.23), 0.07, 0.17, 0.85, CUIR, 8, a), tore((0, -0.80, -0.13), 0.155, 0.03, ACIER_S, 8, 4, a)]
        for k in range(5):
            t = k * 2 * math.pi / 5
            P.append(cone((0.17 * math.cos(t), -0.88 + 0.07 * math.sin(t), -0.10 + 0.16 * math.sin(t)), 0.04, 0.0, 0.14, OS, 4, (0, math.pi / 2 - t, 0)))
    return objet('bras_gourdin' if gourdin else 'bras', P)


def piege():  # unité : 1 = rayon de la zone d'effet
    S = [cone((0, 0, 0.06), 0.33, 0.29, 0.06, 0xd8402a, 16, lisse=False), tore((0, 0, 0.055), 0.33, 0.025, ACIER_S, 16, 5),  # plaque de déclenchement
         boite((0, 0, 0.022), (1.86, 0.16, 0.04), ACIER_S), boite((0, 0, 0.022), (0.12, 1.45, 0.035), ROUILLE)]
    for s in (-1, 1):  # charnières et ressorts qui referment les mâchoires
        S += [cone((s * 0.88, 0, 0.07), 0.075, 0.075, 0.26, ACIER, 10, (math.pi / 2, 0, 0))]
        S += [tore((s * 0.88, k * 0.055, 0.07), 0.085, 0.022, ROUILLE, 10, 4, (math.pi / 2, 0, 0)) for k in (-1, 0, 1)]
    for k in range(3):  # bout de chaîne
        S.append(tore((1.03 + 0.13 * k, 0.03 * k, 0.035), 0.075, 0.022, ACIER_S, 10, 4, (math.pi / 2 if k % 2 else 0, 0, 0)))
    return [objet('piege_socle', S), objet('piege_machoire', arceau([], 0.86, 0.035, 0.12, ACIER, 7))]


def colorer(ob):
    me = ob.data
    at = me.color_attributes.new(name='Teinte', type='BYTE_COLOR', domain='CORNER')
    me.color_attributes.active_color = at
    piege_ = ob.name.startswith('piege')
    normales = me.corner_normals
    for p in me.polygons:
        c = me.materials[p.material_index]['rvb']
        for i in p.loop_indices:  # ombre douce peinte : dessous et creux plus sombres
            k = 0.80 + 0.20 * normales[i].vector.z if not piege_ else 1.0
            at.data[i].color = (*[max(0.0, min(1.0, x * k)) for x in c], 1)
    me.materials.clear()
    m = bpy.data.materials.get('peint') or bpy.data.materials.new('peint')
    me.materials.append(m)


def exporter_gobelins():
    vider()
    obs = [corps(), corps_piegeur(), jambe(), bras(False), bras(True), *piege()]
    for ob in obs:
        colorer(ob)
        ob.data.calc_loop_triangles()
        print('TRI', ob.name, len(ob.data.loop_triangles))
    for ob in list(bpy.data.objects):
        if ob not in obs:
            bpy.data.objects.remove(ob)
    chemin = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(SORTIE, 'gobelin.glb')
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(chemin), export_format='GLB', export_yup=True, export_texcoords=False, export_animations=False, export_vertex_color='ACTIVE')


if __name__ == '__main__':
    exporter_gobelins()
