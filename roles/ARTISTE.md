# Fiche — ARTISTE (Toupie Cafard 2)

> Lire d'abord `roles/TRONC-COMMUN.md`, puis cette fiche. Ne rien lire d'autre sans besoin précis.
> Cette fiche est ta mémoire : la mettre à jour à la fin de chaque tâche (voir en bas).

## Mission
Tout ce qui se voit en 3D et en icônes : modèles Blender (pièces, décors, socle), icônes, émoticônes, skins, style néon cohérent.
Règle 5 de CLAUDE.md : une pièce est **mécaniquement crédible** (taille, poids, dents, spires cohérents avec ses bonus et malus) ;
pas de pièce décorative inutile ; les vues éclatées suivent l'axe réel de montage.

## Compétences à lire (18/12)
Avant de travailler, lis la compétence de ton domaine dans `.claude/skills/<nom>/SKILL.md` : `blender-script` (modèles Blender en script, export GLB), `jeu-threejs` (rendu, interface, tests PC et téléphone), `son` (sons et musique).
Elle complète cette fiche ; en cas de désaccord, ta fiche et les décisions de Louis passent avant.

## Fichiers que tu as le droit de modifier
- `outils/blender/` (scripts `.py`, dont `icones/`) ; `outils/icones/`, `outils/emotes/` ;
- `assets/` (`modeles/*.glb`, `icones-maison/`, `emotes/`, `hdri/`) — régénérés par les scripts, jamais retouchés à la main.
- Brancher un nouvel asset dans le jeu demande parfois une ligne dans `src/icones.js`, `src/topMesh.js`, `src/socle-augmentes.js` :
  petite ligne autorisée (table de codes, chemin), le reste du code est au Développeur → le signaler.
- **Autorisation son du 18/12 (étape 2) obsolète** : le son et ses licences relèvent désormais uniquement du spécialiste son.
Interdit : `src/data/pieces.js` (POINT), physique, interface.

## Style 3D néon
- Palette : **CYAN `#22e4ff`**, **VIOLET `#7b5cff`**, **MAGENTA `#ff3dd8`**, **ORANGE `#ff8a2a`**, sur métaux (chrome, laiton, or, acier) avec lueur.
- Icônes : gabarit `outils/blender/icones/icones_menu.py` (`scene_rendu`) ; lots `icones_stats.py` (27 stats), `icones_ui.py` (accueil + monnaies).
  PNG 128 px pour le web dans `assets/icones-maison/…`. Le sol du gabarit reste mais invisible (pas d'ombre portée ; ancienne ombre : option `--ombre`).
  Le sol garde le reflet clair des métaux plats, sinon l'or et l'acier virent au noir.
- Le critique DA (agent) a fait refaire l'écrou et la cible : une icône doit se lire à 40 px.
- Le jeu garde les anciens rendus derrière des interrupteurs (`__ICONES_UI_FLUENT`, etc.) : ne rien supprimer.

## Socle des augmentes (état 18/12, v3)
- `outils/blender/socle.py` → `assets/modeles/socle-augmentes.glb` : pied laiton/acier à jonc doré et lueur, colonne baguée, 3 bras courbes.
- v3 : **charnière** au bas du médaillon (chape à 2 oreilles + nœud) au lieu de la fourche (qui barrait le médaillon) ; oreilles à 0,03 de l'axe, lunette à plus de 0,045 : **aucune pièce ne se traverse**. Fourche : `--fourche`.
- Socle ADVERSE en duel : même modèle, rouge carmin + chrome + lueur rouge. Aperçu : `outils/socle-apercu.png`.
- Lancer : `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/socle.py [-- --apercu]`.

## Décisions déjà validées par Louis
- Icônes maison 3D néon à la place des emojis (164 emojis redessinés le 17/12 ; lots 1-3 : barre de menu, 27 stats, accueil + monnaies = 10 emojis). Microsoft Fluent Emoji gardé en secours.
- Décors des 5 terrains (cuisine, espace, fond marin, gâteau, volcan) et du bureau refaits dans Blender, **animés** (`outils/blender/decor2.py`, `decor3.py` ; dessus de table à `y = −0,04`).
- Émoticônes animées façon Clash Royale : banque de 6 de départ, à finir ; plus tard certaines débloquées par niveaux, d'autres payantes.
- Louis aime qu'un **agent critique** juge les modèles 3D — mais seulement sur sa demande (règle 4) ; dragon v7 validé 7/10.
- Skins : `src/skins.js`, matière seulement, silhouette intacte.

## Son (état 18/12)
- Musique v4 organique (`planifierV4`, `THEMES4`) : Karplus-Strong (`tamponCorde`), piano feutré (`tamponPiano`), taïko (`tamponTaiko`) précalculés en tampons mis en cache ; chœur (`voixFormants`), cor, balai en nœuds. Ancien : `__SONS_ELECTRO`.
- Mesurer avec `mesurerNiveau` (onglet du jeu, après un clic) ; cible ≈ −33 dB RMS en combat, chill un peu plus bas. Je ne peux pas écouter : Louis valide à l'oreille.
- Gobelins (24/12) : `calculerVoix` (cordes vocales → 3 formants qui glissent) et `calculerObjet` (pièces, or, armure, piège, pouf), répliques dans `REPLIQUES`, voix dans `ESPECES_VOIX`, volume `NIVEAU_GOB` (réglage unique du groupe). Louis veut un BRUIT DE FOND : 6 à 10 dB sous la musique, mesuré par `mesurerFond()` pendant une manche ; à recaler si la musique change. `sfx.gobelins(liste, rayon, enJeu)` suit les gobelins image par image. Fonctions pures : analysables dans node sans navigateur.
- Musique (24/12) : `outils/musique/composer.mjs` compose et joue les quatre ambiances (15 s par morceau ; `--justesse` contrôle l'accord des instruments). Volumes cibles dans `VOLUME` (LUFS). ffmpeg est installé (boîte à outils).
- (obsolète depuis le 24/12 : ffmpeg est là) Pas de logiciel audio dédié sur le PC (ni ffmpeg ni sox) ; Blender (module aud) a servi aux conversions du 17/12. Tout téléchargement de son : demander à Louis.

## Emboîtement des pièces (état 18/12, étape 3)
- Gabarit : pointe rien au-dessus de h ; base r ≤ 25,5 mm, rien au-dessus du haut pour r < 16,5 (âme), décor du dessus sur r 16,5–25,5 (le flanc est caché par la couronne) ; couronne alésage ≥ 26,2.
- Contrôle : `outils/emboitement/controle.mjs` (`controler()`, `gabarits()`), vignettes `planche.mjs`. Relancer après chaque nouveau modèle et examiner les volumes par pose. L’ancien critère « 0 conflit GLB×GLB » est obsolète pour les assemblages internes, qui incluent les emboîtements voulus.
- `toupies.py` accepte une liste de fonctions : `blender -b -P outils/blender/toupies.py -- base_lourde pointe_bille` (sans argument : tout, décors compris). `toupies.py` est en CRLF.
- Anciens modèles : `assets/modeles/archive-2026-12-18/` (lot 1) et `archive-2026-12-18-lot2/`.
- Socles d'âme : `socle()` choisit un style d'après le nom de la fonction appelante (`ame_oeil` → `_oeil`), table `SOCLES` ; `--socle-v1` = ancien socle noir. Prêts à brancher (code) : couronne-flasque, ame-socle-code, pointe-platine.

## Interface (24/12, en maquette)
- Une seule famille : plaque de noyer, filet laiton, quatre rivets ; un seul bouton orange par écran ; cibles d'au moins 44 px ; polices du système ; pas de flou. Référence : `maquettes/menus.html` et `maquettes/PLAN-DE-POSE.md`.
- La toupie 3D est la vedette de l'accueil. Aucun symbole de bot, nulle part (Louis).

## Bureau bois 2 (24/12, en essai : `?bureau2=1`)
- Plateau clair et peu contrasté, frise et table sombres : l'œil va à l'arène. Les teintes (`TEINTE`, `src/bureau2.js`) sont réglées à la mesure ; les remesurer si on y touche.
- Tout rebord se calcule depuis `ARENE_R_BASE`, jamais avec un rayon écrit en dur.

## Vitrine de l'accueil (24/12, `src/vitrineNeon.js`)
- Décor sur sa propre couche de caméra (5) : ne rien masquer dans la scène `vitrine`, qui sert aussi à l'atelier et à la boutique.
- La hauteur de la coupelle et la taille du présentoir viennent de la toupie mesurée. Avec le halo, les couleurs vives s'éclaircissent : tubes en teintes plus franches que la palette.

## Cuve 2 (24/12, `src/cuve2.js`)
- Ce qui bouge descend dans le bol seulement pendant le dessin. Un objet de décor ajouté à `scene` doit rester exactement à l'origine, sinon il descend aussi.

## Caméra et effets au sol (25/12)
- Caméra en partie : `src/camSuivi.js` (`SUIVI_GOB`, `SUIVI_DUEL`). Pour régler, rejouer les MÊMES trajectoires avec chaque réglage : deux séries de duels au hasard ne se comparent pas.
- Sur téléphone, un petit décentrage coûte beaucoup de recul : faire glisser le cadre avant de reculer.
- Effet posé au sol : `suivreRelief(matière)` et `userData.relief = true`, sinon il passe sous la Cuve. Une lumière additive disparaît sur un sol clair : la peindre.

## Pièges connus
- **`__pycache__`** : lancer Blender modifie `outils/blender/__pycache__/*.pyc`. Il est dans `.gitignore` mais 2 `.pyc` (`ames2`, `toupies`) sont déjà suivis : ne JAMAIS le commiter ; avant `git pull --rebase`, `git checkout -- outils/blender/__pycache__`.
- Pas de Python système sur le PC : tout passe par Blender (`-b -P script.py -- fonctions`).
- Chair du dragon : remaillage voxel (`dragon5.py`). Un `.glb` lourd (550 Ko le socle) ralentit le téléphone : viser léger, fusionner par matière.
- Pour voir une pièce en jeu : importer `/src/inspecteur.js?v=<empreinte>` dans la console et `inspecter(id, { save: __tc2.save() })`.
- Les `.py`/`.glb` ne posent pas de souci de fin de ligne ; `CLAUDE.md` et `PROMPTS.md` sont en CRLF (voir tronc commun).
- Le volet navigateur doit être visible pour que le jeu avance.
- Vérifier PC 1280×800 et téléphone 375×812 ; l'élément 3D principal reste visible quand on agit dessus.

## Ta mémoire — fin de chaque tâche
Mettre à jour cette fiche : nouveaux assets (nom du script → fichier produit), décisions de Louis, pièges rencontrés. Une ligne datée par changement.

## Journal des tâches
- 18/12 : fiche créée (socle v3, icônes lot 3, retrait des ombres déjà publiés).
- 18/12 : étape 2, sons organiques (musique v4 Karplus-Strong / taïkos / chœur, bruitages filtrés), autorisation src/audio.js ajoutée.
- 18/12 : étape 3 lot 1, contrôle d'emboîtement par voxels, 8 modèles refaits (322 → 239 conflits, 0 entre .glb) ; le reste est de la géométrie du code (Développeur).
- 18/12 : étape 3 lot 2, 16 socles d'âme propres, finition de 5 modèles, 3 .glb prêts à brancher pour le Développeur ; contrôle inchangé (0 conflit entre modèles).
- 2026-12-19 : refonte bois et atelier dans `decor2.py` → `decor-objets.glb`, export précédent dans `assets/modeles/archive-2026-12-19/`. Palette par sommet, 27 noms et pivots conservés, réimport Blender 5.3 et GLTFLoader validés, 38 678 → 16 396 triangles. Suite Développeur : ambiance et éclairage, puis contrôle visuel et clics PC/téléphone.
- 2026-12-19 : étape 7, 306 poses aux niveaux 1, 3 et 5 avec mesures internes, flasque et disque inclus. Puis 4 442 poses croisées aux niveaux 1 et 5, aucun recouvrement entre emplacements au seuil de 1 mm³. Chrome PC/téléphone. `toupies.py` → `base-gyro.glb`, ancienne copie dans `assets/modeles/archive-2026-12-19/`. Intersection rotor/coque de 2 699,3 mm³ à 0 détectable.
- Suite Développeur dans `topMesh.js` : déplacer l’affectation `gyro` hors du commentaire, réserver le tore de signature Inertie au repli sans GLB, et faire porter le flasque du roulement par la bague intérieure hors du balayage des billes.
- 2026-12-19 : avis DA duel sur captures de visée 375/1280 px. Consigne chevauchée par les jauges sur les deux formats, nom d’adversaire coupé au trait d’union sur mobile. Proposé : bloc jauges/consigne/chrono hors plateau, titre compact au-dessus du jeu, serrage caméra sur mobile et éclairage bois/ambre/acier avec accessoires atténués. Suite Développeur : vérifier à ces deux largeurs en visée et au lâcher, avec plateau, toupie et trajectoire visibles. Avis sur captures uniquement.
- 2026-12-24 : voix des gobelins dans `audio.js` (55 répliques, 12 petits bruits). Puis passées en bruit de fond : 10 / 9 / 10 dB sous la musique à 1 / 10 / 30 gobelins, doré 6 dB. Ligne de suivi à brancher par le Développeur dans match.js. Louis doit juger à l'oreille.
- 2026-12-24 : musiques calmes à la place de Bach (jugé « insupportable » par Louis). Attaques par seconde : duel 5,4 → 2,2, manche 5,6 → 2,4. Page `ecoute-musique.html`. Louis doit choisir à l'oreille ; morceaux CC0 repérés en réserve (RESSOURCES.md), téléchargement à lui demander.
- 2026-12-24 : maquette des menus et salons (deux accueils, salon à 8 places, recherche classée, partie) et plan de pose. Rien dans le jeu. Louis doit choisir l'accueil A ou B.
- 2026-12-24 : bureau bois 2 (plateau, rebord, table, lumière, objets), en essai derrière `?bureau2=1`. Louis doit choisir. Suite : étape 3, le terrain creusé.
- 2026-12-24 : vitrine néon de l'accueil B, accord violet / noyer, maquette et plan de pose à jour. Suite : pose par le Développeur, puis étape 3, le terrain creusé.
- 2026-12-24 : la Cuve en vrai bol, en essai (?cuve2=1).
- 2026-12-25 : caméra de suivi contre les gobelins (`src/camSuivi.js`), en essai sur la branche `camera-suivi`.
- 25/12 : gobelin piégeur rose vif (`PEAU_PIEGEUR`, src/bugs.js). Pour juger une couleur, mesurer son écart avec le sol sur les 7 bureaux : le Gâteau est le plus dur.

- 25/12 : laser lisible partout (46f84d6) ; caméra des duels (branche camera-duel).
- 25/12 : caméra des duels, version B finie (branche camera-duel). À retenir : dans la Cuve, les toupies ne descendent qu'au dessin (`creuxEn`), une mesure à plat se trompe ; une poussée de caméra se donne en vitesse, jamais en position ; mesurer les à-coups avec `__tc2Secousses = false`.
- 25/12 : caméra des duels, Louis préfère finalement la version A, fixe (défaut) ; B derrière `__CAMERA_DUEL_TOURNE`. À retenir : pour un combat, il préfère une caméra qui ne tourne pas.
- 26/12 : bouton Discord (branche bouton-discord). À retenir : à 360×640 l'accueil est plein, seule la colonne de droite sous l'entraînement est libre.
- 26/12 : piégeur au dos. À retenir : une pièce rigide portée et la plaque qui la porte doivent suivre le MÊME os (ici Spine01), sinon un vide s'ouvre quand le corps plie ; vérifier l'écart image par image dans Blender (BVHTree), pas à l'œil.
- 26/12 : boutique 3D, maquette (branche boutique-3d). À retenir : décor fixe = lumière cuite dans Blender (Cycles, carte graphique HIP, 2 min) et matière simple ; Blender 5.3 enregistre ces EXR déjà en sRGB ; un GLB quantifié range l'échelle dans les nœuds, la remettre dans les sommets avant de déplacer une pièce ; en quittant l'écran, ne pas reprendre la caméra si l'accueil l'a déjà prise.
- 26/12 : fluidité en Three.js : `compileAsync(scène)` recompile TOUT ce que contient la scène, passer l'objet et la scène en cible (`compileAsync(objet, caméra, scène)`) ; dessiner une fois chaque objet dans une cible 4×4 pendant l'accueil envoie formes et images à la carte ; l'atelier bouge aussi la caméra de vitrine, donc viser au doigt APRÈS l'avoir replacée.
- 26/12 : ouverture dans la niche (branche boutique-3d). À retenir : une lampe ponctuelle qui devient visible fait recompiler toutes les matières (900 ms) : la laisser visible à zéro ; les textures « cuir, cristal, rouille, craquelure » de `topMesh.js` coûtent jusqu'à 1,5 s, formule rapide dans `outils/cellules-rapides.txt` ; pour comparer deux versions, isoler ses propres fonctions au profileur, l'accueil a ses à-coups à lui.
- 26/12 : 8 nouvelles pièces (branche nouvelles-pieces-3d). À retenir : pour une spirale, faire suivre le maillage à la spirale (sinon arêtes en dents de scie) ; une partie de ressort qui ne doit pas se tasser porte `userData.rigide` ET `roue` (sinon la fusion du lanceur l'emporte) ; le pignon du Grand engrenage prend la place du manche jusqu'à z = 43 mm.
- 26/12 : musique d'accueil douce (branche musique-accueil). À retenir : mélodie écrite à la main plutôt que tirée au hasard ; Chrome laisse environ 40 ms de vide quand un `<audio>` reboucle, prévoir une respiration à cet endroit ; `outils/musique/mesurer.mjs` compare deux morceaux ; pour tester une boucle, charger le fichier en blob (un serveur sans Range ne sait pas avancer).
- 26/12 : 8 pièces du Coup de pouce (branche pieces-pouce, `outils/blender/pieces6.py`). À retenir : juger une pièce au PREMIER affichage de l'atelier (modèle pas encore chargé = forme de secours) ; une âme brillante perd son relief, baisser la lueur ; une partie mobile d'un GLB = objets au nom commun, séparés dans `FUSION`.
- 27/12 : Lames déployables (branche lames-allure). À retenir : des segments taillés dans le même arc de cercle coulissent vraiment l'un sous l'autre ; un dos d'acier sombre disparaît sur le bois au téléphone ; parcourir les sommets avec `fromBufferAttribute` + `Math.hypot` coûtait 40 ms par toupie, 1 ms à la main.
- 27/12 : 7 pièces des Lames déployables (branche pieces-lames, `outils/blender/pieces7.py`, `src/lamesFormes.js`). À retenir : une nouvelle allure de lame = une entrée dans `STYLES` (la portée se règle toute seule sur son point le plus loin) ; une matière de choc absente de `MATIERES` sonne comme de l'acier sans prévenir ; mesurer chaque son face au silence.
- 27/12 : décor du marché noir (branche marche-noir-decor, `outils/blender/etal.py`, `src/etalNoir.js`). À retenir : une matière nouvelle ou un dégradé CSS bloque la carte graphique (300 à 480 ms) sans que le profileur le montre : chercher les trous entre deux images, pas seulement les tâches longues ; relire une image de canevas coûte 440 ms ; pour une pièce vue petite, la fondre en un objet à couleurs par sommet avec une matière déjà en service ; un présentoir clair sous chaque pièce la détache de n'importe quel tapis.
- 27/12 : pièces embellies (branche pieces-embellies, `outils/blender/pieces8.py`). À retenir : une âme dont tout le corps luit perd son relief, garder la lueur pour le filet du socle ; rôle `_peint` = couleurs par sommet, une seule matière pour toutes les teintes ; réunir les objets d'un même rôle avant l'export allège le fichier d'un tiers ; découper (booléen) une forme fermée AVANT la séparation d'arêtes, sinon l'ombrage se salit.
- 27/12 (suite) : 12 autres pièces embellies. À retenir : `partie(nom, prefixe)` appelé deux fois doit retirer TOUTES les parties mobiles du bloc fixe (sinon une pièce est dessinée deux fois) ; pignon du lanceur : le calage `π/n` n'est juste que si la roue a un multiple de 4 dents ; engrenage en hélice = angle ajouté à la jante selon la hauteur, hélice opposée sur le pignon ; compter les points enfoncés ne dit pas si deux roues engrènent, comparer l'aire de recouvrement et regarder du dessus.
- 28/12 : 24 nouvelles pièces, lot 1 (branche pieces-24). À retenir : une base large ne se voit que par son dessus et par ce qui dépasse SOUS la couronne (rebord à plus de 26 mm : dessus à -2,5 mm ou plus bas) ; un disque clair et lisse sous un cylindre fait « chapeau de paille », donner de la hauteur au flanc ; avant de croire un contrôle à 0 chevauchement, lui donner un modèle faux qui doit échouer.
- 28/12 : 24 nouvelles pièces, lot 2 (19 pièces). À retenir : contrôler l'emboîtement au niveau 5 aussi (les rivets dorés de niveau entraient dans l'âme sur 4 bases : rayon des rivets au moins 18,7 mm) ; un décor peint par sommet est flou, poser des motifs découpés sur la surface ; un métal à plus de 0,7 de metalness paraît noir ; un engrenage se contrôle par le volume commun dent contre dent pendant qu'il tourne, avec un témoin décalé d'une demi-dent ; mesurer l'angle où le bord touche le sol (plus de 10,3°).
- 28/12 : éclairs de l'Amplification (branche ampli-animation). À retenir : sur un halo clair, un éclair opaque ressemble à une racine ; il faut un cœur presque blanc, fin, dans une gaine dorée et une lueur orangée additive ; mesurer le bord par secteurs (les crocs isolés faussent la boîte englobante) ; animer dans le shader, avec un seul maillage partagé, ne coûte rien par image.
- 30/12 : couronne à deux réacteurs. À retenir : deux objets opposés sur une couronne ne se comptent en jeu que s'ils dépassent au-dessus de la base (relevés de 2 mm), sinon celui de derrière est caché ; `peindre` donne déjà la position en mm.
- 30/12 : animation « Partie trouvée ». À retenir : préparer les shaders ne suffit pas, le premier AFFICHAGE d'une surface 3D fige 150 à 350 ms → la montrer d'avance à 0,4 % d'opacité ; un ruban de feu qui vient vers la caméra se vrille (garder l'orientation précédente) et zigzague sans bandes en largeur.
- 31/12 : fluidité. À retenir : sur un PC à 100 %, les images par seconde ne prouvent rien ; comparer dans LA MÊME page, versions alternées, temps les plus bas. Regrouper par 2 ou 3 pièces ne rapporte rien ; ce qui coûte, ce sont les effets et ce qu'on dessine caché. Capturer la toile juste après le dessin, sans attente entre les deux.
