# 17/12 soir (Louis : « toutes les icônes du jeu dans le style néon ») : lot 1 = 10 stats les plus visibles de l'atelier.
# Même gabarit que icones_menu.py (caméra, lumières, matières, palette néon). Sortie : assets/icones-maison/stats/<id>.png
# Lancer : blender -b --python outils/blender/icones/icones_stats.py [-- id1 id2 …]
import sys, os, math, bpy
sys.path.insert(0, os.path.dirname(__file__))
sys.argv_sauve = sys.argv; _nom = __name__
import importlib.util
spec = importlib.util.spec_from_file_location('gabarit', os.path.join(os.path.dirname(__file__), 'icones_menu.py'))
G = importlib.util.module_from_spec(spec)
try: spec.loader.exec_module(G)
except SystemExit: pass
from mathutils import Vector
obj, mat, hexa, neon, toupie, scene_rendu, vider = G.obj, G.mat, G.hexa, G.neon, G.toupie, G.scene_rendu, G.vider
CYAN, VIOLET, MAGENTA, ORANGE = G.CYAN, G.VIOLET, G.MAGENTA, G.ORANGE
GRAPHITE, CHROME = G.GRAPHITE, G.CHROME
OR = lambda: mat('or', hexa('#ffc93a'), 0.2, 1.0)
os.makedirs(os.path.join(G.SORTIE, 'stats'), exist_ok=True)

def endurance():  # batterie d'énergie : 3 barres cyan (lisibles à 16 px)
    obj('cylinder', GRAPHITE(), (0, 0, 0.75), ech=(0.42, 0.42, 0.75), vertices=48)
    obj('cylinder', CHROME(), (0, 0, 1.58), ech=(0.2, 0.2, 0.1), vertices=32)
    for k in range(3): obj('cylinder', G.neon(CYAN, 8), (0, 0, 0.35 + k * 0.42), ech=(0.44, 0.44, 0.14), lisse=False, vertices=48)
    obj('cylinder', CHROME(), (0, 0, 0.04), ech=(0.45, 0.45, 0.05), vertices=48)
    scene_rendu('stats/endurance')

def diametre():  # toupie large + flèche de mesure épaisse, près du disque
    toupie((0, 0, 0), 1.1, ORANGE, (0, 0, 0), CYAN)
    obj('cube', G.neon(MAGENTA, 6), (0, -0.2, 1.25), ech=(0.85, 0.06, 0.06), lisse=False)
    for sx in (-1, 1): obj('cone', G.neon(MAGENTA, 6), (sx * 0.95, -0.2, 1.25), (0, sx * 90, 0), (0.18, 0.18, 0.2), lisse=False, vertices=16)
    scene_rendu('stats/diametre')

def poids():  # kettlebell acier clair, anneau magenta épais
    acier = mat('acierClair', hexa('#aab4c8'), 0.15, 1.0)
    obj('uv_sphere', acier, (0, 0, 0.6), ech=(0.62, 0.62, 0.58))
    obj('torus', acier, (0, 0, 1.18), (90, 0, 0), lisse=True, major_radius=0.38, minor_radius=0.11)
    obj('torus', G.neon(MAGENTA, 6), (0, 0, 0.6), lisse=False, major_radius=0.62, minor_radius=0.06, major_segments=64)
    scene_rendu('stats/poids')

def lames():  # toupie à 6 vraies lames triangulaires chromées, inclinées en tangente, tranchant magenta
    toupie((0, 0, 0), 0.9, VIOLET)
    for k in range(6):
        a = k * math.pi / 3
        obj('cone', CHROME(), (0.95 * math.cos(a), 0.95 * math.sin(a), 0.56), (90, 0, math.degrees(a) + 120), (0.3, 0.08, 0.55), vertices=3)
    obj('torus', G.neon(MAGENTA, 5), (0, 0, 0.56), lisse=False, major_radius=0.74, minor_radius=0.04, major_segments=64)
    scene_rendu('stats/lames')

def equilibre():  # toupie tenue dans un gyroscope (2 anneaux néon épais croisés)
    toupie((0, 0, 0.1), 0.9, ORANGE)
    obj('torus', G.neon(CYAN, 5), (0, 0, 0.62), (90, 0, 0), lisse=False, major_radius=0.95, minor_radius=0.075, major_segments=64)
    obj('torus', G.neon(MAGENTA, 5), (0, 0, 0.62), (90, 0, 90), lisse=False, major_radius=0.95, minor_radius=0.075, major_segments=64)
    obj('cone', CHROME(), (0, 0, -0.45), ech=(0.3, 0.3, 0.2), vertices=32)
    scene_rendu('stats/equilibre')

def puissance():  # grosse toupie au centre, 2 gros anneaux de vitesse et des éclairs cyan
    toupie((0, 0, 0), 1.6, CYAN, (6, -4, 0), MAGENTA)
    for r, z, c in ((1.45, 0.5, MAGENTA), (1.6, 1.0, VIOLET)):
        bpy.ops.mesh.primitive_torus_add(location=(0, 0, z), major_radius=r, minor_radius=0.08, major_segments=96)
        t = bpy.context.object; t.data.materials.append(G.neon(c, 6))
        cut = obj('cube', GRAPHITE(), (0, r, z), ech=(r * 1.2, r * 0.9, 0.2), lisse=False); cut.hide_render = True
        bo = t.modifiers.new('arc', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = cut
    for x, z in ((-1.5, 1.6), (1.55, 1.75)):  # éclairs : deux pointes en zigzag
        obj('cone', G.neon(CYAN, 9), (x, -0.4, z), (0, 25, 0), (0.12, 0.05, 0.35), lisse=False, vertices=3)
        obj('cone', G.neon(CYAN, 9), (x + 0.12, -0.4, z - 0.45), (180, -25, 0), (0.12, 0.05, 0.35), lisse=False, vertices=3)
    scene_rendu('stats/puissance')

def prime():  # 3 pièces d'or + une pièce debout frappée d'une étoile néon
    for k in range(3): obj('cylinder', OR(), (0.04 * (k % 2), 0, 0.1 + k * 0.17), ech=(0.6, 0.6, 0.08), vertices=48)
    obj('cylinder', OR(), (0.55, -0.35, 0.62), (70, 0, -15), (0.55, 0.55, 0.08), vertices=48)  # pièce debout, face vers la lumière
    obj('torus', G.neon(CYAN, 5), (0.53, -0.43, 0.64), (70, 0, -15), lisse=False, major_radius=0.4, minor_radius=0.035, major_segments=64)
    obj('uv_sphere', G.neon(CYAN, 5), (0.52, -0.45, 0.64), (70, 0, -15), (0.14, 0.14, 0.03))
    scene_rendu('stats/prime')

def combo():  # 3 gros maillons saturés qui s'emboîtent vraiment, éclair au centre
    for k, c in enumerate([CYAN, VIOLET, MAGENTA]):
        obj('torus', mat('maillon' + c, hexa(c), 0.15, 0.6), (-0.62 + k * 0.62, 0, 0.6), (90 if k % 2 else 0, 0, 0), lisse=False, major_radius=0.42, minor_radius=0.15, major_segments=48)
    obj('cone', G.neon('#ffe14a', 9), (0, -0.55, 0.85), (0, 20, 0), (0.12, 0.05, 0.3), lisse=False, vertices=3)
    obj('cone', G.neon('#ffe14a', 9), (0.1, -0.55, 0.45), (180, -20, 0), (0.12, 0.05, 0.3), lisse=False, vertices=3)
    scene_rendu('stats/combo')

def chance():  # trèfle à 4 feuilles en coeur (2 lobes chacune), or poli, tige dorée
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        for d in (-0.35, 0.35):  # deux lobes côte à côte = une feuille en coeur
            b = a + d
            obj('uv_sphere', OR(), (0.5 * math.cos(b), 0, 0.85 + 0.5 * math.sin(b)), (0, -math.degrees(a), 0), (0.28, 0.1, 0.22))
    obj('uv_sphere', G.neon(CYAN, 6), (0, -0.08, 0.85), ech=(0.12, 0.06, 0.12))
    obj('cylinder', OR(), (0.18, 0, 0.2), (0, 20, 0), (0.07, 0.07, 0.45), vertices=16)
    scene_rendu('stats/chance')

def tirelire():  # cochon violet, oreilles rondes, fente néon, pièce qui tombe et flèche montante (intérêts)
    cochon = mat('cochon', hexa(VIOLET), 0.2, 0.7)
    obj('uv_sphere', cochon, (0, 0, 0.7), ech=(0.8, 0.6, 0.58))
    obj('cylinder', cochon, (-0.85, 0, 0.72), (0, 90, 0), (0.22, 0.22, 0.1), vertices=32)
    for x in (-0.4, 0.4):
        for y in (-0.3, 0.3): obj('cylinder', cochon, (x, y, 0.15), ech=(0.12, 0.12, 0.15), vertices=24)
    for y in (-0.25, 0.25): obj('uv_sphere', cochon, (-0.45, y, 1.2), ech=(0.13, 0.06, 0.13))
    obj('cube', G.neon(CYAN, 8), (0.1, 0, 1.28), ech=(0.25, 0.04, 0.02), lisse=False)
    obj('cylinder', OR(), (0.1, 0, 1.62), (90, 0, 0), (0.26, 0.26, 0.05), vertices=40)
    obj('cube', G.neon('#4cff9a', 7), (0.85, -0.3, 1.25), ech=(0.06, 0.06, 0.3), lisse=False)
    obj('cone', G.neon('#4cff9a', 7), (0.85, -0.3, 1.65), ech=(0.17, 0.17, 0.16), lisse=False, vertices=4)
    scene_rendu('stats/tirelire')

if _nom == '__main__':
    quoi = [a for a in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else []
    quoi = quoi or ['endurance', 'diametre', 'poids', 'lames', 'equilibre', 'puissance', 'prime', 'combo', 'chance', 'tirelire']
    for q in quoi:
        vider(); G.MATS.clear(); globals()[q]()
