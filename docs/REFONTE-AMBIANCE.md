# Refonte ambiance (demande de Louis, 14/12)
> « Une grosse refonte graphique de tous les éléments de décor, le bureau, les petits objets à côté… un jeu joli, avec une ambiance,
> des musiques d'ambiance, des bruitages selon les pièces (selon la couronne, des bruitages différents). Je veux que les gens se sentent bien sur le jeu. »

## Objectif
Un jeu « cosy » : on doit avoir envie d'y rester. Critère de réussite : chaque écran (accueil, atelier, boutique, partie, duel) a une
lumière, une matière et un fond sonore cohérents ; chaque pièce SONNE comme sa matière (règle 5 : ce qu'on voit explique ce qu'on entend).

## Existant (à reprendre, pas à jeter — règle 3)
- Décors : `src/scene.js` (bureau, table, décor bois), `src/data/bureaux.js` (8 bureaux : bois, plan de travail, établi, station spatiale,
  fond marin, gâteau, volcan…), `atelier3d.js` (vitrine, poussières, projecteurs), HDRI `assets/hdri/studio_small_09_1k.hdr`.
- Son : `src/audio.js` (musique lo-fi générée à la volée, ~83 bpm ; jingles ; `ronron` de la toupie ; `sfx.metal`, `sfx.skin` par famille),
  `sons/` (30 bruitages Kenney CC0).

## Phases proposées (une session par phase, règle 4)
1. **Direction artistique** (1 planche) : palette par bureau, heure de la journée (lampe de bureau chaude, lumière de fenêtre),
   post-traitement doux (bloom léger, vignette, grain fin), 3 captures « avant / cible ».
2. **Bureaux et petits objets** — sur le PC de Louis avec Blender : modèles .glb (tasse, pot à crayons, cahier, lampe, plante, gomme,
   règle, figurines…) par bureau ; sources CC0 : Kenney, Quaternius, Poly Haven (textures/HDRI) ; objets posés hors de l'arène, animés
   discrètement (vapeur de la tasse, feuille de plante, lampe qui grésille).
3. **Musique** : plusieurs ambiances (menu calme, atelier « bricolage », partie rythmée, duel tendu) qui se fondent l'une dans l'autre ;
   soit générées (Tone.js, MIT), soit morceaux CC0 / CC-BY (OpenGameArt, à noter dans LICENCES-TIERS.md) ; volume séparé déjà en place.
4. **Bruitages selon les pièces** : le son d'un choc dépend de la MATIÈRE de la couronne (métal, bois, céramique, cristal, caoutchouc,
   pierre, or…) ; la pointe donne le « chant » de la rotation (bille = roulement doux, diamant = sifflement aigu, foreuse = grattement) ;
   l'âme ajoute une signature (Tesla = grésillement, feu = crépitement, ruche = bourdonnement). Table `SONS_PIECES` dans les données,
   synthèse WebAudio (aucun fichier lourd) + quelques échantillons CC0.
5. **Ambiance sonore du bureau** : fond de pièce par bureau (horloge, pluie à la fenêtre, bulles du fond marin, grondement du volcan,
   bips de la station spatiale), très bas.
6. **Vérification** : PC + Pixel 7, performances (qualité auto), test par un agent « joueur » (ressenti, ≤ 400 mots).
