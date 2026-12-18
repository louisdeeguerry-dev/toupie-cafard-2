# Versions web des icônes maison : 128 px (nettes jusqu'à 64 px affichés, écrans haute définition compris).
# Lancer : blender -b --python outils/blender/icones/reduire.py  → assets/icones-maison/128/<nom>.png
import bpy, os, glob
D = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'assets', 'icones-maison')
os.makedirs(os.path.join(D, '128'), exist_ok=True)
for f in glob.glob(os.path.join(D, '*.png')) + glob.glob(os.path.join(D, 'stats', '*.png')) + glob.glob(os.path.join(D, 'ui', '*.png')):
    dos = os.path.basename(os.path.dirname(f)); sous = os.path.join(D, dos, '128') if dos in ('stats', 'ui') else os.path.join(D, '128'); os.makedirs(sous, exist_ok=True)
    im = bpy.data.images.load(f); im.scale(128, 128)
    im.filepath_raw = os.path.join(sous, os.path.basename(f)); im.file_format = 'PNG'; im.save()
    print('ok', os.path.basename(f))
