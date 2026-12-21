# Diamètre sur l'arène de 0,55 m (Équilibreur, 21/12) — MESURE et PROPOSITION, rien d'appliqué

Option B en place : rayon de base 0,0529 m, POINT.diametre 2,11. Vraie physique dans un onglet, sans Flair, 80 % de lancers parfaits.
Bancs archivés dans ../toupie-cafard-2-etudes/2026-12-21-diametre-055/ : `diam2-onglet.js` (onglet) et `tournoi-diam.mjs` (copie du tournoi qui relève les points de Diamètre).

## 1. Taille et part de l'arène
| Points de Diamètre | 0 | 6 | 12 | 18 | 24 |
|---|---|---|---|---|---|
| diamètre de la toupie | 10,6 cm | 16,7 | 22,8 | 28,9 | 35,0 |
| ÷ arène de 1,2 m (0,6 m de rayon) | 8,8 % | 13,9 % | 19,0 % | 24,1 % | 29,2 % |
| ÷ arène de 1,1 m (0,55 m de rayon) | 9,6 % | 15,2 % | 20,7 % | 26,3 % | 31,8 % |

## 2. Points atteints en partie (tournoi 1 000 parties × 2 modes, pièces niveau 3, après les pièces ×2)
- Bots en fin de partie : **médiane 0**, 90 % ≤ 3, 99 % ≤ 4,5, maximum 7,5. Les gros acheteurs sont la Forteresse et le Marathonien.
- Les pièces des bots apportent au plus 0,6 point. La meilleure pièce de Diamètre (une Couronne) donne 4,8 points au niveau 5, et c'est la seule place qui en offre autant.
- Les bots ne voient pas le Diamètre contre les cafards : leur modèle compte les coups par vie ÷ (2,6 × Lames × critique), bots.js:113. Ils l'achètent donc peu. Un joueur qui repère sa force peut atteindre 12 points (≈ 7 achats + la Couronne niveau 5) ; 24 points est un cas extrême.

## 3. Vraie physique (étape 5 : 20 points répartis + les points de Diamètre ; 150 lancers, 200 duels contre des stratégies au hasard)
| Arène | Diamètre | cafards tués | duels sans contact | contacts par duel | victoires en duel | chocs au mur par lancer / par duel | chute avant la fin |
|---|---|---|---|---|---|---|---|
| 0,6 m | 0 pt | 3,02 | 31 % | 2,4 | 41 % | 1,1 / 2,3 | 100 % |
| 0,6 m | 12 pts | 5,35 (+77 %) | 15 % | 4,1 | 41 % | 0,9 / 2,8 | 100 % |
| 0,6 m | 24 pts | 6,36 | 4 % | 5,8 | 38 % | 1,0 / 3,5 | 100 % |
| 0,55 m | 0 pt | 3,27 | 30 % | 2,6 | 41 % | 1,1 / 2,4 | 100 % |
| 0,55 m | 12 pts | 5,68 (+74 %) | 8 % | 4,8 | 36 % | 1,0 / 3,2 | 99 % |
| 0,55 m | 24 pts | 7,08 | 0 % | 7,4 | 38 % | 1,0 / 4,5 | 100 % |
Les toupies ne sortent jamais de l'arène : il y a un mur, et un lancer se termine toujours par une chute.

**À prix égal, 0,55 m, +12 points sur une seule stat (cafards tués) :**

| Stat | cafards tués |
|---|---|
| Lames | 3,37 |
| Poids | 3,43 |
| Endurance | 3,45 |
| Puissance | 3,50 |
| **Diamètre** | **5,68** |

### Ce que ça veut dire
- **La petite arène ne rend pas le Diamètre plus fort en proportion** : +74 % de cafards tués à 0,55 m, contre +77 % à 0,6 m.
- **Mais contre les cafards, le Diamètre est déjà de loin la stat la plus forte** : +74 % pour 12 points, contre +3 à +7 % pour les autres stats de combat.
- **En duel, il n'apporte rien** : 36 à 41 % de victoires, comme sans Diamètre. Il supprime seulement les duels sans contact.

## 4. Proposition (règle 5 bis : seule la stat Diamètre change)
| POINT.diametre | Diamètre à 12 / 24 pts | Cafards tués à 12 / 24 pts | Duels sans contact à 12 / 24 pts |
|---|---|---|---|
| 2,11 (actuel) | 22,8 / 35,0 cm | 5,68 / 7,08 | 8 % / 0 % |
| 1,5 | 19,3 / 27,9 cm | 5,47 / 6,39 | 19 % / 7 % |
| 1,2 | 17,5 / 24,5 cm | 4,40 / 5,83 | 19 % / 11 % |

Le bruit est d'environ ±0,2 cafard (150 lancers par case).

**Recommandation : 1,2.** C'est la seule valeur essayée qui ramène nettement le gain à 12 points (+35 % au lieu de +74 %). À 24 points, la toupie mesure encore 24,5 cm, soit 22 % de l'arène. Elle reste la meilleure stat contre les cafards, ce qui peut se justifier puisqu'elle ne vaut rien en duel. Il faudra vérifier au tournoi, à prix égal avec les stats d'argent, une fois que le modèle des bots comptera le Diamètre.
