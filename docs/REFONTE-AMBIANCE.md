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

## ✅ Fait le 16/12 (phases 3, 4, 5 — tout synthétisé en WebAudio, `src/audio.js`, aucun fichier ni licence tierce)
- **Musique** : 4 ambiances `THEMES` (menu lo-fi + vinyle, atelier « bricolage » claves + marimba, partie rythmée, duel tendu en ostinato
  avec tom) choisies chaque image par `themeMusique()` (main.js) et fondues à la mesure suivante ; réverbération de pièce (convolution
  synthétique 2,4 s) et nappe désaccordée. Réglages : tempo, swing, densité de mélodie, volume de nappe et de vinyle par thème.
- **Chocs** : `sfx.choc(force, pan, couronneA, couronneB)` : chaque couronne sonne selon sa matière (`MATIERE_COURONNE` → 17 `MATIERES` :
  acier, blindé, fonte, pierre, roulement + billes, lame « shing », laiton, breloques, alu, bois, os, chaîne, verre, or, cuivre + grésil, soie, céramique).
- **Rotation** : `chantPointe(forme)` + `ronronPointe()` : bille = roulement doux, diamant = sifflement, foreuse = grattement, ventouse = feutré, pièce = chant métallique.
- **Lancer** : `sfx.ame(forme)` : signature de l'âme (Tesla grésille, flamme/phénix « fwoosh », ruche bourdonne, cœur bat, trèfle scintille…).
- **Bureaux** : `ambianceBureau(id)` : nappe + événements (horloge et oiseaux, goutte du robinet, outils au loin, bips du vaisseau, bulles, boîte à musique, crépitements du volcan).
- Reste : écouter et régler les volumes avec Louis ; phases 1, 2 (décors, Blender) et 6.

## ✅ Fait le 16/12 (phase 2, version cloud) — `src/ambiance3d.js`
- Petits objets procéduraux dans la bande VISIBLE autour de l'arène (x ≈ ±0,8, z −0,4 à +0,3 ; plus loin, ils sortent de l'image ou passent sous l'interface) :
  bois (pot à crayons, carnet à élastique, gomme bicolore, post-it, plante grasse qui ondule), cuisine (bouilloire, torchon), établi (clé plate, mètre ruban).
- Particules d'ambiance (points ronds en shader, taille réelle identique PC/téléphone) : poussière dorée (bois, établi), vapeur de la poêle (cuisine),
  étoiles qui scintillent (espace), bulles (fond marin), sucre glace (gâteau), braises et fumée (volcan).
- À faire sur le PC de Louis (Blender) : remplacer ces formes par de vrais modèles .glb (même placement) ; décors des menus / de l'atelier (vitrine, atelier3d.js).

## ✅ Fait le 17/12 (phase 2 dans Blender, sons v2)
- Décor v2 : `outils/blender/decor2.py`, avec un objet par nœud, une animation au clic et un bruit de matière. Le décor est posé sur la table (avant : 4 cm au-dessus). Détails dans ETAT.md.
- Sons v2 : ronron doux, musique à instruments (FM, batterie lo-fi, motifs), fond sonore seulement en partie, plus de tic-tac. Règles dans `.claude/skills/son/SKILL.md`.
- Reste : décors des autres bureaux en Blender (cuisine, espace, fond marin, gâteau, volcan : formes simples, cliquables) ; écoute et réglage avec Louis.
