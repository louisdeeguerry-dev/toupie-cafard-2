# Équilibrage 16/12 (suite) — la phase CAFARDS en vraie physique, et les stats d'argent

## 1. Le modèle des bots contre les cafards, vérifié en vraie physique
Banc : `tests/equilibrage/phys-cafards.js` (onglet du jeu). Vrais lancers (src/physics.js + src/bugs.js), mêmes cafards, même vie,
même composition que la partie, argent compté comme `rappels.tue` (prime, doré, combo selon le vrai moment de chaque cafard tué).
Lancer « humain » : depuis le rail, vers le centre ± 20°, puissance 0,75 à 1.
Données : `tests/equilibrage/donnees/cafards-physique-16-12.json` — 10 stratégies × 9 variantes × étapes 1, 3, 5, 7 × 40 lancers = 14 400 lancers.

| Variante (moyenne des 10 stratégies et 4 étapes) | tués physique | nouveau modèle | ancien modèle | 💰 physique | nouveau | ancien |
|---|---|---|---|---|---|---|
| base | 2,57 | 2,60 | 3,07 | 8,6 | 9,0 | 13,0 |
| +2 Tourbillon | 4,23 | 4,24 | 2,99 | 15,5 | 14,9 | 12,6 |
| +4 Tourbillon | 5,04 | 5,23 | 2,95 | 19,5 | 18,5 | 12,3 |
| +1 toupie (Multi) | 4,72 | 4,74 | 4,30 | 16,7 | 16,8 | 18,3 |
| +4 Nid | 2,85 | 2,77 | 4,15 | 9,6 | 9,6 | 17,8 |
| +4 Combo | 2,62 | 2,59 | 3,05 | 9,1 | 9,4 | 15,6 |
| +2 Lames | 2,69 | 2,59 | 3,17 | 8,8 | 9,0 | 13,4 |
| +2 Diamètre | 2,95 | 2,94 | 3,65 | 10,0 | 10,2 | 15,6 |
| +2 Prime | 2,61 | 2,67 | 2,97 | 9,8 | 10,5 | 14,4 |

Écart quadratique sur les cafards tués : ancien 1,28 → **nouveau 0,39** (≈ le hasard des mesures) ; sur l'argent par lancer : 7,0 → **1,7**.

Ce que l'ancien modèle ratait :
- **Tourbillon** : +2 points = +65 % de cafards tués en vrai ; l'ancien ne voyait rien.
- **Nid** : +4 cafards sur le bureau = +0,3 tué en vrai (la toupie ne passe que sur une partie du bureau) ; l'ancien disait +1,1.
- **Combo** : en vrai les cafards s'enchaînent rarement dans la fenêtre (1 s) : +4 points = +0,5 💰 par lancer ; l'ancien disait +2,6.
- **Étapes** : plus coriaces → −9 % de tués par étape ; l'ancien était plat (plafonné).
- **Hydre** : ses toupies tombent vite (Rotation 218 tours contre ~600) : 1,1 cafard tué, l'ancien disait 3.
- Les cafards tués rapportent ~10 % de moins que la moyenne de l'étape à partir de l'étape 3 (les gros résistent).

Nouveau modèle (`jouerLancerBot`, src/bots.js) : log(tués) = somme de 12 grandeurs × `POIDS_CAFARDS` (calage :
`node tests/equilibrage/caler-cafards.mjs`), × habileté, × hasard ; argent = même formule que le jeu avec la prime réelle et
`COMBO_CAFARDS`. L'ancien reste (`globalThis.__CAFARDS_ANCIEN = true`).

## 2. Autres corrections
- **Chance (cafards dorés) proportionnelle aux points**, comme les pouvoirs : avant, le moindre point donnait 2,5 % de dorés
  (une pièce à 0,06 point : 2,7 %). Même effet qu'avant pour l'Âme pépite niveau 3 (6,9 %) ; Base trésor 3,2 → 1,0 %, Couronne d'or 3,5 → 1,5 %,
  Âme trèfle 4,6 → 3,3 %, Pointe bille folle 2,7 → 0,3 %.
- Outils de test : la Vitalité ne donnait pas ses PV de départ dans les mesures de valeur (elle valait donc « 0 ») ; le tournoi donnait
  aux cafards la vie du 1er lancer de l'étape au lieu du compteur cumulé du jeu.

## 3. Tournoi (1 500 parties, nouveau modèle des cafards, table POINT inchangée)
Artilleur 3,10 · Marathonien 3,29 · Increvable 3,47 · Forteresse 3,80 · Bolide 4,58 · Ferme à cafards 4,72 (25 💰/lancer) · Orpailleur 5,00 ·
Assaut 5,32 · Hydre 5,38 · **Banquier 6,35**.

## 4. Stats d'argent : valeur de +2 points en parties complètes (visée ≈ 0,6 place, comme les stats de duel)
Réglage automatique essayé (`GROUPE=… node tests/equilibrage/regler-point.mjs`, 3 passes) — **NON appliqué** :

| stat | POINT actuel → valeur | POINT qu'il faudrait (≈) | ce que donneraient +2 points |
|---|---|---|---|
| Tourbillon | 0,67 → 0,55 | 0,67 (déjà juste) | — |
| Chance boutique (veine) | 3,2 → 0,12 | 8 à 10 | ≈ 3 × plus d'offres rares |
| Prime | 0,99 → 0,07 | ≈ 6 | +79 % d'argent par cafard |
| Critique | 1,2 → 0,06 | ≈ 10 | 65 % de coups critiques |
| Diamètre | 2,7 → 0,05 | ≈ 20 | rayon 4,6 → 13 cm |
| Vitalité | 1 PV/point → ~0 | ≈ 11 PV/point | +22 PV |
| Nid | 1 → 0,02 | ≈ 15 | +29 cafards sur le bureau |
| Chance (dorés) | 3,2 → 0,03 | ≈ 31 | 84 % de cafards dorés |
| Combo | 3,2 → −0,05 | ≈ 43 | fenêtre 8 s, +150 % par cafard |
| Tirelire | 1,1 → −0,05 | ≈ 17 | 30 % d'intérêts par manche → l'argent explose (tournoi : NaN) |
| Glisse, Précision | ~0 | (le modèle des bots ne les simule pas) | — |

Conclusion : en points fixes, les stats d'argent valent presque rien à petite dose ; les égaliser par la table POINT donne des
valeurs absurdes (et l'argent qui explose avec la Tirelire). C'est une décision de design (voir ETAT.md).
