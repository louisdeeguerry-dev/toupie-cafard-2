# 18/12 (Louis : « toutes les émoticônes du jeu… avec de la personnalité ») : lot 3 = accueil + monnaies, style 3D néon.
# Même gabarit que icones_stats.py. Sortie : assets/icones-maison/ui/<code emoji>.png (le code est celui de src/data/icones.js :
# l'icône remplace donc cet emoji PARTOUT dans le jeu). Lancer : blender -b --python outils/blender/icones/icones_ui.py [-- nom …]
import sys, os, math, bpy, shutil
_nom = __name__
import importlib.util
spec = importlib.util.spec_from_file_location('stats', os.path.join(os.path.dirname(__file__), 'icones_stats.py'))
S = importlib.util.module_from_spec(spec); S.__name__ = 'stats'
spec.loader.exec_module(S)
G = S.G
obj, mat, hexa, toupie, scene_rendu, vider, vif = G.obj, G.mat, G.hexa, G.toupie, G.scene_rendu, G.vider, S.vif
CYAN, VIOLET, MAGENTA, ORANGE = G.CYAN, G.VIOLET, G.MAGENTA, G.ORANGE
GRAPHITE, CHROME, OR = G.GRAPHITE, G.CHROME, S.OR
os.makedirs(os.path.join(G.SORTIE, 'ui'), exist_ok=True)

def biseau(o, l=0.04):
    b = o.modifiers.new('biseau', 'BEVEL'); b.width = l; b.segments = 3
    return o

def prisme(points, ep, m, y=0.0):
    """Forme plate (points dans le plan XZ) épaissie vers l'arrière, face avant tournée vers la caméra (-Y)."""
    n = len(points)
    v = [(x, y - ep / 2, z) for x, z in points] + [(x, y + ep / 2, z) for x, z in points]
    f = [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    me = bpy.data.meshes.new('prisme'); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new('prisme', me); bpy.context.collection.objects.link(o); me.materials.append(m)
    return biseau(o)

def texte(t, m, loc, taille=0.8, ep=0.06):
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90), 0, 0))
    o = bpy.context.object; o.data.body = t; o.data.size = taille; o.data.extrude = ep; o.data.bevel_depth = 0.015
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.materials.append(m)
    return o

def etoile_pts(R, r, cz, n=5):
    return [((R if k % 2 == 0 else r) * math.cos(math.pi / 2 + k * math.pi / n), cz + (R if k % 2 == 0 else r) * math.sin(math.pi / 2 + k * math.pi / n)) for k in range(2 * n)]

def manette():  # 🎮 partie pour s'entraîner : manette violette vernie, croix cyan, 4 boutons néon
    corps = mat('manette', hexa('#3a2f6a'), 0.3)
    for x in (-0.55, 0.55): obj('uv_sphere', corps, (x, 0, 0.6), ech=(0.38, 0.3, 0.45))
    obj('cube', corps, (0, 0, 0.78), ech=(0.62, 0.28, 0.3))
    obj('cube', vif(CYAN, 2), (-0.48, -0.3, 0.8), ech=(0.2, 0.05, 0.065), lisse=False)
    obj('cube', vif(CYAN, 2), (-0.48, -0.3, 0.8), ech=(0.065, 0.05, 0.2), lisse=False)
    for (dx, dz, c) in ((0, 0.14, '#ffd21a'), (0.14, 0, MAGENTA), (0, -0.14, '#2aff7a'), (-0.14, 0, ORANGE)):
        obj('uv_sphere', vif(c, 2), (0.48 + dx, -0.29, 0.8 + dz), ech=(0.075, 0.05, 0.075))
    scene_rendu('ui/1f3ae')

def trophee():  # 🏆 partie classée : coupe dorée, bord néon cyan, socle graphite à bande magenta
    obj('cone', OR(), (0, 0, 1.15), lisse=True, radius1=0.3, radius2=0.62, depth=0.75, vertices=48)
    obj('cylinder', GRAPHITE(), (0, 0, 1.52), ech=(0.56, 0.56, 0.02), lisse=False, vertices=48)
    obj('torus', G.neon(CYAN, 5), (0, 0, 1.53), lisse=False, major_radius=0.61, minor_radius=0.045, major_segments=64)
    for s in (-1, 1): obj('torus', OR(), (s * 0.58, 0, 1.2), (90, 0, 0), lisse=False, major_radius=0.2, minor_radius=0.06)
    obj('cylinder', OR(), (0, 0, 0.6), ech=(0.09, 0.09, 0.25), vertices=24)
    obj('cube', GRAPHITE(), (0, 0, 0.2), ech=(0.45, 0.45, 0.18))
    obj('cube', G.neon(MAGENTA, 5), (0, 0, 0.22), ech=(0.46, 0.46, 0.045), lisse=False)
    scene_rendu('ui/1f3c6')

def jouer():  # ▶ jouer : gros bouton rond violet, anneau néon cyan, triangle orange verni
    obj('cylinder', mat('bouton', hexa('#3a2f6a'), 0.3), (0, 0.15, 0.8), (90, 0, 0), (0.85, 0.85, 0.14), vertices=64)
    obj('torus', G.neon(CYAN, 5), (0, -0.02, 0.8), (90, 0, 0), lisse=False, major_radius=0.84, minor_radius=0.05, major_segments=64)
    prisme([(-0.28, 0.4), (0.48, 0.8), (-0.28, 1.2)], 0.3, vif(ORANGE, 0.8), -0.12)
    scene_rendu('ui/25b6')

def entrainement():  # 🎯 entraînement : cible cyan/violet sur chevalet graphite, grosse fléchette plantée au centre en biais
    for k, (r, c) in enumerate(((0.75, CYAN), (0.52, VIOLET), (0.3, CYAN), (0.1, '#ffffff'))):
        obj('cylinder', vif(c, 0.8), (0, -0.04 * k, 1.0), (90, 0, 0), (r, r, 0.05), vertices=48)
    for s in (-1, 1): obj('cylinder', GRAPHITE(), (s * 0.42, 0.15, 0.4), (0, s * -15, 0), (0.07, 0.07, 0.46))
    from mathutils import Vector
    ax = Vector((0.75, -0.45, 0.5)).normalized(); p0 = Vector((0, -0.24, 1.0))
    def axe(o, k, sens=1): o.rotation_euler = (ax * sens).to_track_quat('Z', 'Y').to_euler(); o.location = p0 + ax * k; return o  # pièce créée à l'origine, tournée puis placée
    axe(obj('cone', CHROME(), (0, 0, 0), ech=(0.08, 0.08, 0.14), lisse=False, vertices=24), 0.08, -1)
    axe(obj('cylinder', CHROME(), (0, 0, 0), ech=(0.06, 0.06, 0.34), lisse=False, vertices=24), 0.5)
    axe(obj('cone', vif(MAGENTA, 1.5), (0, 0, 0), ech=(0.24, 0.24, 0.2), lisse=False, vertices=4), 0.92, -1)
    scene_rendu('ui/1f3af')

def missions():  # 📋 missions : bloc-notes graphite, pince chromée, 3 lignes cochées en vert néon
    obj('cube', mat('bloc', hexa('#3a2f6a'), 0.3), (0, 0, 0.85), ech=(0.6, 0.07, 0.8))
    obj('cube', mat('papier', hexa('#eef2ff'), 0.5), (0, -0.08, 0.8), ech=(0.5, 0.02, 0.66), lisse=False)
    obj('cube', CHROME(), (0, -0.1, 1.62), ech=(0.25, 0.06, 0.09))
    for z in (1.2, 0.82, 0.44):
        obj('cube', vif('#2aff7a', 2), (-0.33, -0.12, z - 0.03), (0, 45, 0), (0.08, 0.03, 0.035), lisse=False)
        obj('cube', vif('#2aff7a', 2), (-0.22, -0.12, z + 0.04), (0, -50, 0), (0.15, 0.03, 0.035), lisse=False)
        obj('cube', GRAPHITE(), (0.12, -0.11, z), ech=(0.22, 0.015, 0.035), lisse=False)
    scene_rendu('ui/1f4cb')

def niveau():  # ⭐ niveau : étoile dorée épaisse, auréole néon cyan derrière
    prisme(etoile_pts(1.0, 0.46, 0.85), 0.06, G.neon(CYAN, 4), 0.2)
    prisme(etoile_pts(0.85, 0.38, 0.85), 0.32, OR())
    scene_rendu('ui/2b50')

def ecrous():  # 🔩 écrous : écrou hexagonal en acier foncé vu de 3/4, trou sombre, gros anneau néon cyan autour
    acier = mat('acierFonce', hexa('#5a6280'), 0.2, 1.0)
    e = obj('cylinder', acier, (0, 0, 0.8), (90, 0, 30), (0.7, 0.7, 0.26), lisse=False, vertices=6); biseau(e, 0.04)
    trou = obj('cylinder', acier, (0, 0, 0.8), (90, 0, 30), (0.3, 0.3, 0.6), lisse=False, vertices=48); trou.hide_render = True
    b = e.modifiers.new('trou', 'BOOLEAN'); b.object = trou; b.operation = 'DIFFERENCE'
    e.modifiers.move(1, 0)
    obj('cylinder', mat('fond', hexa('#0c0e18'), 0.6), (0, 0, 0.8), (90, 0, 30), (0.3, 0.3, 0.2), lisse=False, vertices=48)
    obj('torus', G.neon(CYAN, 4), (0, 0, 0.8), (90, 0, 30), lisse=False, major_radius=0.86, minor_radius=0.07, major_segments=64)
    scene_rendu('ui/1f529')

def argent():  # 💰 argent : sac violet verni noué d'or, « $ » doré lumineux, 2 pièces
    sac = mat('sac', hexa('#7b5cff'), 0.35)
    obj('uv_sphere', sac, (0, 0, 0.62), ech=(0.62, 0.55, 0.6))
    obj('cone', sac, (0, 0, 1.33), lisse=True, radius1=0.16, radius2=0.36, depth=0.32, vertices=32)
    obj('torus', OR(), (0, 0, 1.16), lisse=False, major_radius=0.19, minor_radius=0.06)
    texte('$', vif('#ffc93a', 1.5), (0, -0.56, 0.6), 0.8, 0.06)
    for (x, z, r) in ((0.62, 0.08, 0), (0.78, 0.2, 70)):
        obj('cylinder', OR(), (x, -0.35, z), (r, 0, 0), (0.22, 0.22, 0.05), vertices=32)
    scene_rendu('ui/1f4b0')

def cadeau():  # 🎁 boîte mystère : boîte violette, couvercle magenta, ruban et nœud cyan, étincelle
    obj('cube', mat('boite', hexa(VIOLET), 0.3), (0, 0, 0.5), ech=(0.55, 0.55, 0.45))
    obj('cube', mat('couvercle', hexa(MAGENTA), 0.3), (0, 0, 1.0), ech=(0.6, 0.6, 0.12))
    for e in ((0.09, 0.63, 0.55), (0.63, 0.09, 0.55)): obj('cube', vif(CYAN, 1.5), (0, 0, 0.6), ech=e, lisse=False)
    for s in (-1, 1): obj('torus', vif(CYAN, 1.5), (s * 0.2, 0, 1.25), (0, s * 55, 0), lisse=False, major_radius=0.18, minor_radius=0.06)
    G.etincelle((0.62, -0.45, 1.4), 0.7)
    scene_rendu('ui/1f381')

LOT3 = ['manette', 'trophee', 'jouer', 'entrainement', 'missions', 'niveau', 'ecrous', 'argent', 'cadeau']

if _nom == '__main__':
    quoi = [a for a in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else []
    for q in quoi or LOT3:
        vider(); G.MATS.clear(); globals()[q]()
    # 🤝 « Défier un ami » = même sens que l'onglet Défi : on reprend son icône (cohérence)
    shutil.copy(os.path.join(G.SORTIE, 'defi.png'), os.path.join(G.SORTIE, 'ui', '1f91d.png'))
