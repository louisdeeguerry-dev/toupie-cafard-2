# Étape 1 (18/12) — Tirelire vs toupie forte vs Endurance sans achat (Équilibreur)

Mesure seule. Tournoi Node (modèle des bots ; **vraie physique non vérifiée**), 2 000 parties par ligne. A = pièces de l'Increvable, tout dépensé en combat ·
B = pièces Tirelire, n'achète que Tirelire · C = pièces Endurance, **zéro achat** (augmentes gratuites ≈ 2 points). « Jeu » = duels à 2-10 % de PV (~22 étapes) ; « réel » = 20-70 % (~6 étapes).
Script et sorties : `D:\Projets\toupie-cafard-2-etudes\2026-12-18-tirelire-vs-forte\`.

| | place jeu (top 1) | place réel (top 4) | points achetés é3 / é6 | 💰 en poche é6 → é10 → é15 (jeu) |
|---|---|---|---|---|
| A forte | 4,64 (6 %) | 3,64 (68 %) | 4,1 / 6,8 | 9 → 6 → 8 |
| B Tirelire | **3,55 (41 %)** | 5,97 (22 %) | 3,0 / 4,7 | **577 → 2 060 → 10 626** |
| C Endurance 0 achat | 6,90 (0 %) | **4,56 (50 %)** | 1,9 / 2,0 | 309 → 795 → 2 379 |
| Increvable (réf.) | 2,90 (20 %) | 3,09 (75 %) | 4,6 / 10,1 | 52 → 85 → 109 |

Vie d'un cafard (config.js) : **é1 4,0 · é2 3,6 · é3 3,1** · é4 3,3 · é6 3,9 : l'étape 1 est plus dure que l'étape 5 (renfort du 9/12).

## Réponses
- **B gagne grâce à l'argent ?** Oui dans les parties longues : intérêts linéaires sans plafond = **exponentiel** (argent ×3,5 à ×5 toutes les 4-5 étapes ; 60 % de victoires sans augmentes). En réel, B meurt avant (dernier). Faible : le Banquier (stratégie), **pas la stat Tirelire**.
- **C gagne sans rien acheter ?** Pas de victoire (0-4 %), mais **top 4 une fois sur deux** en réel, devant B et la Ferme.
- **Les achats pèsent-ils ?** Peu : à l'é6, A a 5 points et 123 💰 de plus que C pour ~1 place d'écart.
- **Argent non exponentiel ?** **Non** dès qu'une partie dure (é10+).

## Pistes (mesurées, NON appliquées)
- **(a)** Combat ×1,3 + Tirelire ×1,15 : A 4,64 → 4,87 (jeu), **C 4,56 → 4,16 (réel, plus fort)**, B 41 → 54 % de victoires. À éviter : POINT agit aussi sur les **pièces**,
  l'écart acheteur / économe ne bouge pas ; il dépend des **points par 💰 en boutique** (paquets, hors POINT) → Louis / Développeur.
- **(b)** Vie ×0,7 / 0,8 / 0,9 aux étapes 1-3 (≈ 2,8 partout, puis ça monte) : **aucun effet mesurable** chez les bots (±0,1 place) ;
  à mesurer en vraie physique (`phys-cafards.js`).
- **(c) Recommandée** : couper l'exponentielle des intérêts. Interrupteur existant `__INTERETS_LOG` (courbe log, retirée par Louis le 17/12) :
  B 3,55 → 6,36, intérêts cumulés é10 2 639 → 413, A 4,64 → 4,24 ; rien ne bouge en réel. Variante : plafond ou paliers. Décision de Louis.
