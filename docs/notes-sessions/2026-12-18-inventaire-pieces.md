# Inventaire des pièces de toupie et emboîtement (Artiste, 18/12, étape 3)

80 pièces de toupie (17 pointes, 17 bases, 21 couronnes, 25 âmes). Une pièce vient soit d'un **modèle Blender** (`.glb`, domaine de l'Artiste),
soit de **géométrie construite par le code** (`src/topMesh.js` : formes simples, signatures `SIG`, rivets, disque de liaison ; `src/piecesUniques.js`) :
ce second groupe est au Développeur.

## Méthode de mesure (script, pas à l'œil)
- `outils/emboitement/controle.mjs` (dans l'onglet du jeu) : chaque pièce est posée à sa vraie place par `creerToupie`, puis voxelisée en
  colonnes de 0,4 mm ; chevauchement = volume commun (mm³), contacts < 0,3 mm ignorés. Toutes les paires voisines sont testées :
  pointe×base, base×couronne, base×âme, couronne×âme (1 304 paires, 13 s). Chaque conflit est attribué : `.glb` ou code.
  `C.gabarits()` donne ce qui dépasse de sa place, pièce par pièce.
- `outils/emboitement/planche.mjs` : planche de vignettes (toutes les pièces d'un emplacement, ou des assemblages) en une capture.
- Le disque de liaison de la couronne (cylindre r 34 mm, 3 mm) traverse toujours la base : c'est le montage actuel, compté à part.

## Gabarit d'emboîtement proposé (mm, base posée sur le haut de la pointe)
| Emplacement | Règle |
|---|---|
| Pointe | rien au-dessus de son haut `h` (la base s'y pose) |
| Base | rayon ≤ 25,5 sur toute sa hauteur (alésage des couronnes : 26,2) ; rien au-dessus de son haut pour r < 16,5 (l'âme s'y pose) ; décor du dessus sur la couronne r 16,5–25,5 (c'est la seule partie visible : le flanc est caché par la couronne) |
| Couronne | alésage ≥ 26,2 (hors disque de liaison) |
| Âme | rien sous le haut de la base (déjà respecté par les 25) |

## Résultat
- **Avant** : 322 paires en conflit (pointe×base 48, base×couronne 74, base×âme 200).
- **Lot 1 (modèles Blender refaits)** : 239 paires. **0 conflit `.glb`×`.glb`**, pointe×base : 0. Les 239 restantes viennent toutes de géométrie du code.

### Lot 1 — refait (anciens modèles : `assets/modeles/archive-2026-12-18/`, revenir = recopier le fichier)
| Pièce | Défaut | Correction |
|---|---|---|
| base-plomb (`base-lourde.glb`) | Ø 58 mm : coupée par la couronne roulement et les lames | Ø 51, flanc droit plein (toujours la plus massive), jonc d'acier, 6 masselottes de tungstène sur le dessus à r 19 |
| base-tirelire | pièce de la fente 6,8 mm dans l'âme (fente au centre, cachée) ; hublots derrière la couronne ; Ø 52,6 | fente et pièce déplacées sur la couronne du dessus (r 18), hublots sur le dessus, Ø 50,6 |
| base-trésor | Ø 52,4 (collier de perles à 26,1) | Ø 50,4, collier rentré |
| base-noyau | roche 1,6 mm dans l'âme | roche aplatie (dessus à 17 mm) |
| couronne-lames | alésage 24 mm : coupait 9 bases | alésage 26,4 |
| pointe-bille | cage 1 mm dans la base | cage arrêtée à 18 mm |
| pointe-pivot | flèche dorée sur le dessus (sous la base) | flèche sur la tranche de la platine |
| pointe-rubis | paliers, vis, côtes de Genève en relief sous la base | sertis et gravés à fleur |

### Reste à faire : géométrie du CODE (Développeur, via le chef de projet)
| Pièce (conflits) | Cause mesurée | Correction proposée |
|---|---|---|
| base-lestée (45, jusqu'à 5 188 mm³) | masselottes jusqu'à r 32 | les rentrer sous r 25,5 (ou sur le dessus, r 17–24) |
| base-cœur (32) | 4 hublots-cœurs sur le flanc à r 26, mi-hauteur : **coupés par la couronne** (plainte de Louis) ; cœur `SIG` sur le dessus à r 10 : coupé par l'âme (6 mm) | hublots sur le dessus à r ≈ 21 ; cœur `SIG` à r ≈ 21 (`d.r * 0.8`) |
| base-noyau (25, 2 695) | roche `SIG` (icosaèdre) 11,7 mm au-dessus du haut, en double du modèle | la retirer (le `.glb` a déjà sa roche) ou la poser sur la couronne du dessus |
| base-coffre, écailles, braise, gyro (27–31 chacune) | décor 0,6–2,7 mm au-dessus du haut, sous l'âme ; écailles r 27,6, braise r 27,8, coffre r 27,2 | rien au-dessus du haut pour r < 16,5 ; rayon ≤ 25,5 ; tore du gyro (r 17, incliné) : moins incliné ou plus bas |
| base-aimantée (4), cotte (2), ressorts, pendule | r 28 (aimantée) ; petits débords | rayon ≤ 25,5 |
| couronne-roulement (17, 5 188) | bague intérieure (tore à R − 13,5 mm) : alésage 17,5 | bague à ≥ 26,5 |
| couronne-tisseuse (15) | toile tendue à l'intérieur de l'anneau, jusqu'à r 11 | toile au-dessus du haut de la base, ou dans l'anneau seulement |
| couronne-chaîne (5, 3 989), lames (lames ajoutées par le code), ailettes, broyeuse, prisme, crocs, galet, inertie, bobinée | maillons à r 25 ; débords vers l'intérieur | alésage ≥ 26,2 |
| âmes du code (cœur, filière, avare, meute, tesla, miel, trèfle, épouvantail) | elles ne heurtent que les bases ci-dessus | rien à faire si les bases sont corrigées |

## Finition et texture (planches du 18/12, à l'œil, à traiter dans un lot suivant)
- **Couronnes** : le disque de liaison du code est un aplat gris sombre sans détail, identique sur les 21 couronnes ; il se voit entre la base et l'anneau
  (aspect « pas fini »). Piste : rayons ou flasque ajourée, vissée (code `couronneBrut`, Développeur) — à confirmer par Louis.
- **Âmes** : les 17 modèles partagent un socle noir lisse (`socle()` de `toupies.py`) ; les âmes du code (cœur, tesla, trèfle…) sont des primitives
  simples (cœur plat extrudé). Lot Artiste possible : socle tourné, moleté et vissé ; symboles refaits en modèles.
- **Pointes du code** (friction, patin, caoutchouc, crayon, silex, ressort, cristal, bille folle) : même platine grise ; formes simples.
- **Bases** : plutôt réussies ; plume (vignette confuse) et noyau à revoir.

## Lot 2 — finition (18/12, fait)
- **16 âmes en modèle** : le socle noir commun est remplacé par un socle propre à chacune, qui raconte sa stat (`socle()` de `toupies.py`, style choisi d'après le nom de l'âme ; ancien : `-- --socle-v1`). Même encombrement (r ≤ 12,2 mm, puits à 3,4 mm). Tous ont une gorge sur la tranche avec un filet à la couleur (et la lueur) de l'âme. vide : acier poli ; œil : iris de rayons d'or ; aimant : rebord en deux pôles ; ressort : ressort tout autour ; flamme : fentes de braises ; sangsue : ventouses ; cyclone : rainures en spirale ; fer : clous de maréchal ; carapace : écailles hexagonales ; gland (écureuil) : cupule à écailles ; phénix : plumes d'or et braises ; boussole : cadran gradué, nord en rubis ; ruche : alvéoles ; pépite : pépites dans la roche ; enclume : acier forgé à facettes, rivets ; araignée : toile. Le dragon garde son socle de pierre runique.
- **Bases et couronnes** : alu (chanfrein, vis des rayons, bague), gyro (cadre de fenêtre, cadran gradué), couronne large (bande d'usure, gorges), dents (lèvres d'acier, vis, gorge), lames (bague de roulement, 12 boulons).
- Anciens : `assets/modeles/archive-2026-12-18-lot2/`. Contrôle relancé : 239 paires (inchangé), 0 entre modèles Blender, aucun nouveau conflit. Planche avant/après : `2026-12-18-planche-lot2.jpg`.

### Prêt à brancher (code, Développeur) — `.glb` faits, NON branchés, non vus en jeu
| Fichier | Remplace | Pose |
|---|---|---|
| `couronne-flasque.glb` | le disque gris plein (`CylinderGeometry(R, R, 0.003)` de `couronneBrut`), qui traverse la base | même place (`y` de la couronne) ; flasque ajourée r 26,4–33, 12 bras, 12 vis : ne touche plus la base |
| `ame-socle-code.glb` | la pastille noire des âmes construites par le code (cœur, tesla, filière, avare, miel, trèfle, meute, épouvantail) | même place que la pastille (`y`), symbole inchangé ; rôle `corps` = filet à la couleur de l'âme |
| `pointe-platine.glb` | le cylindre gris r 9/6 mm × 4 mm des pointes du code (friction, patin, caoutchouc, crayon, silex, ressort, cristal, bille folle) | dessus du modèle en y = 0 : le poser en `y = h` ; rien au-dessus |
Il faut les ajouter à `MODELES_DISPO` (src/topMesh.js).

## Hors étape, signalé
- Son : crête à −7 dB au choc sur le mannequin d'entraînement (chocs existants, au-dessus de la limite de −12 dB) — non corrigé.
