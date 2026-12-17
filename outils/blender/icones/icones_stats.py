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


# ------------------------------------------------------------------ lot 2 : les 17 autres stats
VERRE = lambda: G.verre()
def arc_(r, z, c, force=6, ep=0.04, loc=(0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=(loc[0], loc[1], z), major_radius=r, minor_radius=ep, major_segments=96)
    t = bpy.context.object; t.data.materials.append(G.neon(c, force))
    cut = obj('cube', GRAPHITE(), (loc[0], loc[1] + r, z), ech=(r * 1.2, r * 0.9, 0.3), lisse=False); cut.hide_render = True
    bo = t.modifiers.new('arc', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = cut
    return t

def vif(c, e=1.2):
    nom = 'vif' + c + str(e)
    if nom in G.MATS: return G.MATS[nom]
    m = mat(nom, hexa(c), 0.15, 0.2, hexa(c)); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = e
    return m

def glisse():  # toupie qui glisse sur une plaque de glace, traînées cyan derrière
    obj('cube', VERRE(), (0, 0, 0.06), ech=(1.3, 0.7, 0.06), lisse=False)
    obj('cube', G.neon(CYAN, 4), (0, -0.7, 0.06), ech=(1.3, 0.01, 0.06), lisse=False)
    toupie((0.35, 0, 0.12), 0.8, VIOLET, (0, 12, 0))
    for k, z in enumerate((0.45, 0.65, 0.85)): obj('cube', G.neon(CYAN, 6), (-0.75 - 0.1 * k, -0.1, z), ech=(0.35 - 0.06 * k, 0.025, 0.025), lisse=False)
    scene_rendu('stats/glisse')

def inertie():  # volant d'inertie : jante chromée lourde, rayons, moyeu néon
    obj('torus', CHROME(), (0, 0, 0.8), (90, 0, 0), lisse=True, major_radius=0.75, minor_radius=0.16, major_segments=64)
    for k in range(6):
        a = k * math.pi / 3
        obj('cube', GRAPHITE(), (0.38 * math.cos(a), 0, 0.8 + 0.38 * math.sin(a)), (0, -math.degrees(a), 0), (0.36, 0.06, 0.05))
    obj('cylinder', G.neon(VIOLET, 6), (0, -0.05, 0.8), (90, 0, 0), (0.18, 0.18, 0.1), lisse=False, vertices=32)
    obj('torus', G.neon(CYAN, 5), (0, -0.17, 0.8), (90, 0, 0), lisse=False, major_radius=0.75, minor_radius=0.03, major_segments=64)
    scene_rendu('stats/inertie')

def rebond():  # toupie qui rebondit sur un mur, flèche courbe magenta
    obj('cube', GRAPHITE(), (1.0, 0.2, 0.7), ech=(0.12, 0.7, 0.7))
    obj('cube', G.neon(CYAN, 6), (0.87, 0.2, 0.7), ech=(0.01, 0.7, 0.7), lisse=False)
    toupie((0.25, 0, 0.1), 0.75, ORANGE, (0, -15, 0))
    t = arc_(0.55, 1.15, MAGENTA, 6, 0.06, (0.35, -0.3)); t.rotation_euler = (math.radians(90), 0, math.radians(180))
    obj('cone', G.neon(MAGENTA, 6), (-0.2, -0.3, 1.15), (0, -90, 0), (0.14, 0.14, 0.18), lisse=False, vertices=16)
    scene_rendu('stats/rebond')

def critique():  # éclat d'impact : noyau blanc brillant, 8 grosses pointes jaune/magenta saturées
    obj('ico_sphere', G.neon('#ffffff', 10), (0, -0.1, 0.8), ech=(0.26, 0.26, 0.26), subdivisions=2)
    for k in range(8):
        a = k * math.pi / 4; L = 0.85 if k % 2 == 0 else 0.6
        obj('cone', vif('#ffd21a' if k % 2 == 0 else MAGENTA), (L * 0.5 * math.cos(a), 0, 0.8 + L * 0.5 * math.sin(a)), (0, 90 - math.degrees(a), 0), (0.24, 0.12, L * 0.5), lisse=False, vertices=4)
    scene_rendu('stats/critique')

def blocage():  # bouclier héraldique : haut arrondi, pointe en bas, anneau cyan, toupie en relief
    b = mat('bouclier', hexa('#3a4a7a'), 0.2, 0.8)
    obj('cylinder', b, (0, 0, 1.0), (90, 0, 0), (0.7, 0.7, 0.12), vertices=48)
    obj('cone', b, (0, 0, 0.45), (90, 0, 180), (0.7, 0.7, 0.12), vertices=3)
    obj('cylinder', b, (0, 0, 0.62), (90, 0, 0), (0.62, 0.45, 0.12), lisse=False, vertices=4)
    obj('torus', G.neon(CYAN, 5), (0, -0.14, 0.95), (90, 0, 0), lisse=False, major_radius=0.52, minor_radius=0.045, major_segments=64)
    toupie((0, -0.15, 0.95), 0.42, VIOLET, (90, 0, 0))
    scene_rendu('stats/blocage')

def feu():  # 3 flammes orange → jaune, cœur blanc, petite toupie en bas
    for (x, e, c) in ((-0.35, 0.3, ORANGE), (0.35, 0.3, ORANGE), (0, 0.42, '#ff5a1a')):
        obj('uv_sphere', vif(c), (x, 0, 0.55 + e * 0.3), ech=(e, e * 0.7, e))
        obj('cone', vif(c), (x, 0, 0.55 + e * 1.55), ech=(e * 0.98, e * 0.68, e * 1.4), lisse=False, vertices=32)
    obj('uv_sphere', vif('#ffd21a', 2), (0, -0.2, 0.75), ech=(0.22, 0.15, 0.22))
    obj('cone', vif('#ffd21a', 2), (0, -0.2, 1.05), ech=(0.21, 0.15, 0.32), lisse=False, vertices=32)
    toupie((0, 0, 0.0), 0.4, VIOLET)
    scene_rendu('stats/feu')

def arc():  # bobine Tesla : spires chrome, boule, éclairs cyan
    obj('cylinder', GRAPHITE(), (0, 0, 0.1), ech=(0.5, 0.5, 0.1), vertices=48)
    for k in range(5): obj('torus', mat('cuivre', hexa('#ff9a5a'), 0.2, 1.0), (0, 0, 0.3 + k * 0.17), lisse=False, major_radius=0.28, minor_radius=0.06)
    obj('uv_sphere', CHROME(), (0, 0, 1.35), ech=(0.32, 0.32, 0.32))
    for x, s_ in ((-0.55, 1), (0.6, -1)):
        obj('cone', G.neon(CYAN, 9), (x, -0.2, 1.55), (0, 30 * s_, 0), (0.1, 0.05, 0.3), lisse=False, vertices=3)
        obj('cone', G.neon(CYAN, 9), (x - 0.1 * s_, -0.2, 1.15), (180, -30 * s_, 0), (0.1, 0.05, 0.3), lisse=False, vertices=3)
    scene_rendu('stats/arc')

def toile():  # toile cyan (8 rayons, 3 octogones) et une toupie suspendue à un fil
    for k in range(8):
        a = k * math.pi / 4
        obj('cube', G.neon(CYAN, 3), (0.5 * math.cos(a), 0, 1.0 + 0.5 * math.sin(a)), (0, -math.degrees(a), 0), (0.5, 0.025, 0.025), lisse=False)
    for r in (0.3, 0.6, 0.9): obj('torus', G.neon(CYAN, 3), (0, 0, 1.0), (90, 22.5, 0), lisse=False, major_radius=r, minor_radius=0.03, major_segments=8)
    obj('cylinder', mat('fil', hexa('#eaf6ff'), 0.2), (0.25, -0.1, 0.55), ech=(0.012, 0.012, 0.45), lisse=False)
    toupie((0.25, -0.1, -0.25), 0.4, MAGENTA)
    scene_rendu('stats/toile')

def laser():  # émetteur chrome, gros rayon rouge qui rebondit en V sur un mur chrome, impact blanc
    obj('cylinder', CHROME(), (-0.95, 0, 0.35), (0, 70, 0), (0.22, 0.22, 0.3), vertices=32)
    obj('cube', CHROME(), (0, 0.1, 1.45), ech=(0.7, 0.3, 0.06))
    obj('cylinder', vif('#ff2a4a', 3), (-0.45, 0, 0.9), (0, 42, 0), (0.1, 0.1, 0.72), lisse=False, vertices=16)
    obj('cylinder', vif('#ff2a4a', 3), (0.45, 0, 0.9), (0, -42, 0), (0.1, 0.1, 0.72), lisse=False, vertices=16)
    obj('uv_sphere', G.neon('#ffffff', 10), (0, -0.05, 1.38), ech=(0.16, 0.16, 0.12))
    scene_rendu('stats/laser')

def souffle():  # toupie saturée, 2 grosses spirales vertes et une flèche montante
    toupie((0, 0, 0), 0.9, ORANGE, (0, 0, 0), CYAN)
    for r, z in ((1.0, 0.45), (1.1, 0.9)): arc_(r, z, '#2aff7a', 4, 0.08)
    obj('cube', vif('#2aff7a', 2), (1.05, -0.3, 1.1), ech=(0.08, 0.08, 0.35), lisse=False)
    obj('cone', vif('#2aff7a', 2), (1.05, -0.3, 1.6), ech=(0.22, 0.22, 0.2), lisse=False, vertices=4)
    scene_rendu('stats/souffle')

def tornade():  # tornade de tores qui s'élargissent, violet → cyan
    for k in range(6):
        c = [VIOLET, VIOLET, MAGENTA, MAGENTA, CYAN, CYAN][k]
        obj('torus', G.neon(c, 4), (0.05 * math.sin(k), 0, 0.15 + k * 0.25), lisse=False, major_radius=0.15 + k * 0.13, minor_radius=0.05 + k * 0.01, major_segments=48)
    scene_rendu('stats/tornade')

def elan():  # toupie lancée vers l'avant, penchée, traînées derrière
    toupie((0.4, 0, 0.2), 0.85, MAGENTA, (0, 25, 0))
    for k, z in enumerate((0.5, 0.75, 1.0)): obj('cube', G.neon([CYAN, VIOLET, CYAN][k], 6), (-0.65, -0.1, z), ech=(0.5 - 0.1 * k, 0.03, 0.03), lisse=False)
    scene_rendu('stats/elan')

def precision():  # cible 3 anneaux magenta/cyan, toupie plantée en plein centre
    for k, (r, c) in enumerate(((0.9, MAGENTA), (0.62, CYAN), (0.34, MAGENTA))):
        obj('cylinder', vif(c, 0.8), (0, -0.04 * k, 0.9), (90, 0, 0), (r, r, 0.05), vertices=48)
    toupie((0, -0.55, 0.9), 0.5, ORANGE, (-90, 0, 0))
    scene_rendu('stats/precision')

def multi():  # trois toupies lancées ensemble, en triangle
    for (x, y, c) in ((-0.6, 0.3, CYAN), (0.6, 0.3, MAGENTA), (0, -0.35, VIOLET)): toupie((x, y, 0), 0.65, c, (0, 0, 0), '#ffffff')
    scene_rendu('stats/multi')

def nid():  # nid brun doré tressé, 3 œufs néon qui luisent
    paille = mat('paille', hexa('#c08a3a'), 0.35, 0.3)
    for k in range(3): obj('torus', paille, (0, 0, 0.18 + k * 0.12), (0, 0, k * 30), lisse=True, major_radius=0.62 - k * 0.02, minor_radius=0.12)
    obj('cylinder', paille, (0, 0, 0.1), ech=(0.6, 0.6, 0.1), vertices=32)
    for (x, y, c) in ((-0.22, 0.05, CYAN), (0.22, 0.1, MAGENTA), (0, -0.2, '#4cff9a')):
        obj('uv_sphere', vif(c, 1.5), (x, y, 0.45), ech=(0.18, 0.18, 0.25))
    scene_rendu('stats/nid')

def vitalite():  # cœur verni rouge-magenta, liseré néon
    coeur = mat('coeur', hexa('#ff2a5a'), 0.15)
    for x in (-0.3, 0.3): obj('uv_sphere', coeur, (x, 0, 1.0), ech=(0.42, 0.3, 0.42))
    obj('cone', coeur, (0, 0, 0.55), (180, 0, 0), (0.68, 0.3, 0.6), vertices=32)
    obj('uv_sphere', G.neon('#ffffff', 4), (-0.32, -0.28, 1.15), ech=(0.1, 0.03, 0.07))
    scene_rendu('stats/vitalite')

def veine():  # dé violet verni à points néon (chance dans la boutique)
    obj('cube', mat('de', hexa(VIOLET), 0.15, 0.3), (0, 0, 0.6), (0, 0, 25), (0.55, 0.55, 0.55))
    for (x, z) in ((-0.25, 0.85), (0, 0.6), (0.25, 0.35)):
        obj('uv_sphere', G.neon(CYAN, 6), (x * 0.9, -0.58, z), (0, 0, 25), (0.09, 0.03, 0.09))
    for (x, y) in ((-0.2, -0.2), (0.2, 0.2), (0.2, -0.2), (-0.2, 0.2)):
        obj('uv_sphere', G.neon(MAGENTA, 6), (x, y, 1.16), ech=(0.08, 0.08, 0.03))
    scene_rendu('stats/veine')
LOT2 = ['glisse', 'inertie', 'rebond', 'critique', 'blocage', 'feu', 'arc', 'toile', 'laser', 'souffle', 'tornade', 'elan', 'precision', 'multi', 'nid', 'vitalite', 'veine']

if _nom == '__main__':
    quoi = [a for a in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else []
    if quoi == ['lot2']: quoi = LOT2
    quoi = quoi or ['endurance', 'diametre', 'poids', 'lames', 'equilibre', 'puissance', 'prime', 'combo', 'chance', 'tirelire']
    for q in quoi:
        vider(); G.MATS.clear(); globals()[q]()
