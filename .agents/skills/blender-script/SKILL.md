---
name: blender-script
description: Modéliser, texturer, optimiser et exporter en GLB des modèles de jeu par script Python bpy lancé en ligne de commande (Blender 5.3, `blender.exe -b -P script.py`) pour Three.js. À utiliser pour créer ou corriger un modèle 3D, un matériau, une version légère (LOD) ou un export.
---

# Blender en script pour modèles de jeu (Three.js)

Contexte : Blender 5.3 sans interface, scripts `bpy` versionnés avec le projet, export GLB lu par Three.js.

## Lancer un script

```
blender.exe -b -P script.py            (scène vide de départ : bpy.ops.wm.read_factory_settings(use_empty=True) au début du script)
blender.exe -b fichier.blend -P script.py
blender.exe -b -P script.py -- --option valeur     (les arguments du script viennent après « -- »)
```

- Un script = un travail. Le processus s'arrête à la fin. Sauvegarder explicitement : `bpy.ops.wm.save_as_mainfile(filepath=chemin_absolu)`.
- Lire la sortie et le code de retour. Un chemin en trop après `-P script.py` est lu par Blender comme un autre fichier projet.
- Chemins Windows : chemins absolus ou construits depuis `os.path.dirname(__file__)`.
- Préférer l'API de données (`bpy.data`, `bmesh`) aux opérateurs `bpy.ops`. Pour un opérateur : vérifier `poll()`, le contexte et le retour `{'FINISHED'}`. Après une évaluation ou une suppression, retrouver les références.
- Vérifier l'échelle des unités de la scène avant de croire qu'on est en mètres.
- Avant de toucher à un fichier existant : le copier. Garder la source modifiable séparée de la version exportée.

## Axes et échelle (piège principal)

- Blender : Z en haut, Y en profondeur. Three.js : Y en haut. L'exporteur glTF convertit tout seul (`export_yup=True`, valeur par défaut) : ne pas tourner le modèle à la main.
- 1 unité Blender = 1 m = 1 unité Three.js. Dire dès le début quelle taille réelle fait l'objet (ex. arène de 35 cm = 0,35) et garder la même convention dans le jeu.
- Appliquer l'échelle (Ctrl+A équivalent : `bpy.ops.object.transform_apply(scale=True)`) sur la copie d'export, jamais sur une hiérarchie animée.
- Pivot (origine de l'objet) : le placer là où le jeu fera tourner ou poser l'objet (pied, centre de la toupie).

## Modélisation « surfaces dures » (objets mécaniques, toupies, décors)

1. Poser d'abord les grandes formes vues de face, de côté et de trois-quarts, à la distance où le joueur les verra. Une dimension connue au moins.
2. Pile de modificateurs, dans cet ordre : Mirror/Array, Boolean (pour les découpes), Bevel, Weighted Normal.
3. Bevel : largeur environ 1 % de la plus grande dimension, 2 à 4 segments, limite par angle (`limit_method='ANGLE'`) ou par poids (`'WEIGHT'`). Un biseau attrape la lumière : c'est ce qui rend un objet « fini » en 3D temps réel.
4. Normales : lissage par angle + Weighted Normal. Un aplat qui montre un dégradé = normales mal réglées ou diagonale de triangulation.
5. Problèmes courants :

| Symptôme | Piste |
|---|---|
| Découpe qui disparaît ou laisse des éclats | La couper franchement, éviter les faces tangentes, solveur `EXACT` (ou `MANIFOLD` sur objets fermés) |
| Biseau qui disparaît près d'une encoche | Arête voisine trop courte : déplacer la découpe ou réduire le rayon |
| Pincement en subdivision | Éloigner les pôles des reflets, répartir les boucles de support |
| Rondeurs en facettes | Plus de segments là où la silhouette est visible |

6. Sur la copie d'export : appliquer les modificateurs, puis trianguler.
7. Arêtes en attributs : `bevel_weight_edge`, `sharp_edge`, `crease_edge` (via `mesh.attributes`).

## Matériaux PBR (compatibles glTF)

- Utiliser le nœud Principled BSDF et rester dans ce que glTF sait exporter : couleur de base, métallique, rugosité, normale, émission, alpha. Le reste (nœuds procéduraux complexes) n'est pas exporté : le « cuire » en image ou le refaire dans Three.js.
- Espaces colorimétriques : couleur de base et émission = sRGB ; métallique, rugosité, occlusion, hauteur, normale = Non-Color.
- Carte ORM (glTF) : rouge = occlusion, vert = rugosité, bleu = métallique.
- Normale : Blender et glTF attendent +Y (OpenGL). Si une carte vient d'un outil −Y (DirectX), inverser le vert.
- Peinture propre = diélectrique (métallique 0). Métal nu = métallique 1. Valeurs intermédiaires seulement pour les mélanges. Rugosité réaliste : ne pas laisser 0 ou 1 partout.
- Usure, saleté, rouille : seulement là où la manipulation ou la météo l'explique (arêtes, creux). Garder des zones propres. Le masque d'usure se fait avec la courbure (couleur d'attribut ou texture cuite).
- Détail fin : si 100 mm tiennent sur 500 pixels, un grain de 0,4 mm ne fait que 2 pixels et devient du bruit.
- Transparence : `blend_method` Eevee ne s'exporte pas ; régler le mode alpha glTF (OPAQUE/MASK/BLEND) et tester sur fond clair et sombre. Préférer MASK (découpe) à BLEND pour éviter les problèmes de tri dans Three.js.
- Couleurs avec Vertex Colors : pratique et très léger pour un style « low poly peint » (pas de texture) ; vérifier que Three.js les lit (`vertexColors: true`).

## Optimisation pour le web et le mobile

Mesurer avant de changer : triangles, nombre de matériaux, taille des textures.

| Cible | Triangles par objet | Matériaux | Texture max |
|---|---:|---:|---:|
| mobile | ~3 000 | 2 | 1024 |
| web (PC) | ~10 000 | 2 | 2048 |

(Valeurs de planification du dépôt source, à ajuster par test sur le téléphone le plus faible.)

- Le coût réel vient souvent des **appels de dessin** (matériaux et objets distincts) et des textures, pas seulement des triangles. Fusionner les pièces statiques qui partagent un matériau ; utiliser l'instanciation (`InstancedMesh`) pour les répétitions (les cafards, les décors).
- Mémoire texture : RGBA8 + mipmaps ≈ 5,3 Mo à 1024², 21,3 Mo à 2048², 85,3 Mo à 4096² (non compressé).
- Réduire : dissoudre les arêtes intérieures inutiles, garder la silhouette, cuire le petit relief en normale. Décimation : mode `COLLAPSE` (organique) ou `DISSOLVE` (planaire, panneaux plats).
- LODs : copies `_LOD0`, `_LOD1`… ; vérifier chaque niveau à la taille d'écran prévue (saut de silhouette ou d'éclairage).
- Collision : géométrie séparée simple (primitives, coques convexes), jamais le maillage visible.
- Texture de palette (une petite image de couleurs) : un seul matériau pour tout un modèle low poly.

## Export GLB pour Three.js

```python
bpy.ops.export_scene.gltf(
    filepath=chemin_absolu_glb,
    export_format='GLB',
    use_selection=True,        # seulement les objets voulus
    export_apply=True,         # applique les modificateurs
    export_yup=True,           # Z haut Blender -> Y haut Three.js
    export_animations=True,    # False pour un objet statique
)
```

- Choisir exactement quoi exporter (sélection ou collection). Ne pas exporter les gabarits de découpe, caméras, lampes de travail.
- Animations : cuire les contraintes, nommer les actions (« idle », « attaque »), définir la plage d'images. Le rig : poids normalisés, 4 influences par sommet au plus pour le temps réel.
- Compression (Draco, meshopt, WebP) : n'activer que si le chargeur du jeu a les décodeurs ; en cas de modèle absent, réessayer sans compression.
- Les options exactes d'export changent d'une version à l'autre : si Blender refuse un paramètre, lire `bpy.ops.export_scene.gltf.get_rna_type().properties.keys()` plutôt que deviner.

## Contrôle qualité avant livraison

1. Ré-importer le GLB dans une scène vide (ou le charger dans Three.js) et comparer : dimensions, orientation, matériaux, UV, animations.
2. Chercher : faces inversées, trous, arêtes non-manifold, sommets en double, géométrie isolée, z-fighting (plans coplanaires superposés), pièces flottantes, UV de surface nulle ou qui se chevauchent, matériau vide ou image manquante, échelle non appliquée ou négative, sommets sans poids.
3. Une arête « ouverte » n'est pas toujours un défaut (feuille volontairement ouverte) : vérifier avant de corriger.
4. Regarder le modèle sous plusieurs angles et sous lumière rasante (une normale inversée se voit en tournant la lumière) à la taille réelle d'affichage.
5. Dire ce qui a été mesuré, les chemins des fichiers et ce qui reste à vérifier. Garder la source.

## Source

Adapté et traduit de [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) (compétences blender-core, blender-hardsurface-modeling, blender-pbr-materials, blender-game-optimization, blender-export-pipelines, blender-asset-qa, version 2.1.1). Auteur : EL4CTEO. Licence MIT (« Copyright (c) 2026 EL4CTEO », fichier LICENSE du dépôt lu le 18/12/2026). Retiré : tout l'outillage propre au dépôt (`run_in_blender.py`, outils `apply_stack`, `qa_check`, `make_lods`, etc., que nous n'avons pas), les cibles Unity/Unreal/Roblox/Godot, le rendu, la simulation. Cette version est réécrite et adaptée aux projets de Louis. Date d'adaptation : 18/12/2026.
