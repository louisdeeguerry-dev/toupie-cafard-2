# Tirelire : un point rapporte moins (31/12, arène de 1 m)

Louis : « on arrive trop vite à 40 %, 50 % » d'intérêts, vécu **sans aucune pièce à Tirelire** : l'abus vient aussi des achats. « Tout doit être lié par la table POINT. »

**Retenu : `POINT.tirelire` 1,35 → 0,35**, un seul levier pour les achats, les augmentes et les pièces. 5 % de base, prix, points des pièces et formule inchangés. Avant : `globalThis.__TIRELIRE_AVANT_31_12 = true`.
La première version (pièces seules × 0,26) est abandonnée : refusée par Louis, aucun facteur propre aux pièces.

## Taux affichés
| | 1,35 (avant) | 0,7 | 0,5 | **0,35** |
|---|---|---|---|---|
| Un lot commun (3 points) | +2,89 | +1,50 | +1,07 | **+0,75** |
| 30 points achetés, pièces de départ | 33,9 % | 20,0 % | 15,7 % | **12,5 %** |
| Meilleures pièces, niveau 5, sans achat | 62,7 % | 34,9 % | 26,4 % | **19,9 %** |
| Meilleures pièces, niveau 5, + 30 points achetés | 91,5 % | | | 27,4 % |
| Livret et Banque centrale (5 points) / Rentier (7) | +4,8 / +6,7 | | | +1,2 / +1,7 |

Meilleures pièces : Âme de dragon, Pointe pièce, Couronne tirelire, Base coffre.

## Le joueur (corrigé d'après deux vraies parties)
L'ancien joueur plafonnait à 18,7 % : il ne relançait jamais la boutique, et comme il n'achetait aucun combat il devait investir dès l'étape 8. Il n'achetait que 2,9 lots.
Le nouveau (`plan.epargne = { seuil: 42, relance: 6, vise: 12, avant: 0 ou 5 }` dans pouce.mjs) relance jusqu'à 6 fois par boutique (5 % de son argent au plus par relance), prend toute rareté de Tirelire si elle se rembourse en 12 boutiques, garde le reste, et n'investit tout qu'à 42 PV ou moins. Deux façons de jouer : empiler tout de suite, ou acheter du combat jusqu'à l'étape 5 puis empiler.
Contrôle : à 1,35, sans pièce à Tirelire (pièces Combo niveau 5), il atteint 39 % à l'étape 15, comme Louis.

## Mesure (vraies parties à 8, 96 par case, graines 61 et 62)
Place moyenne ; entre parenthèses : taux maximum atteint, part des intérêts dans l'argent gagné (médiane), PV perdus par duel.

| Joueur Tirelire | 1,35 | 0,7 | 0,5 | **0,35** |
|---|---|---|---|---|
| Départ, tout de suite | 3,42 (22 %, 61 %, 7,9) | 3,96 (12 %, 48 %, 8,5) | 3,48 (9 %, 42 %, 8,1) | 4,36 (7 %, 39 %, 9,2) |
| Départ, combat puis empile | 3,43 (20 %, 38 %, 7,6) | 3,32 (11 %, 29 %, 7,6) | 3,64 (9 %, 26 %, 7,8) | **3,50** (7 %, 22 %, 7,7) |
| Niv. 5 Combo, tout de suite | 2,63 (31 %, 62 %, 7,4) | 3,26 (15 %, 46 %, 8,1) | 2,97 (11 %, 35 %, 8,0) | 3,11 (9 %, 33 %, 7,9) |
| Niv. 5 Combo, combat puis empile | 1,81 (37 %, 57 %, 5,4) | 1,87 (17 %, 41 %, 5,8) | 1,77 (13 %, 37 %, 5,6) | **2,08** (10 %, 33 %, 5,9) |
| Niv. 5 Tirelire, tout de suite | 1,83 (116 %, 100 %, 7,2) | 2,36 (52 %, 99 %, 7,6) | 2,29 (35 %, 95 %, 7,2) | **3,06** (24 %, 87 %, 7,4) |
| Niv. 5 Tirelire, combat puis empile | 1,98 (91 %, 98 %, 6,3) | 3,14 (42 %, 73 %, 7,4) | 3,98 (30 %, 61 %, 8,3) | 4,54 (22 %, 49 %, 9,3) |

Argent total gagné (médiane), même ordre de lignes :

| | 1,35 | 0,7 | 0,5 | **0,35** |
|---|---|---|---|---|
| Départ, tout de suite | 1 855 | 1 209 | 1 232 | 1 047 |
| Départ, combat puis empile | 1 414 | 1 224 | 1 109 | 1 058 |
| Niv. 5 Combo, tout de suite | 5 775 | 4 251 | 3 660 | 3 733 |
| Niv. 5 Combo, combat puis empile | 7 037 | 5 204 | 4 879 | 4 828 |
| Niv. 5 Tirelire, tout de suite | 1,99 milliard | 38 620 | 7 969 | 3 037 |
| Niv. 5 Tirelire, combat puis empile | 24 633 | 2 050 | 1 298 | 880 |

Marges : ± 0,23 à 0,51 par case.
Autres stratégies, mêmes graines, Tirelire à 1,35 (elles n'en achètent pas) : départ : équilibré 2,85, prime 2,95, combo 2,99, chance 3,39 ; niveau 5 : combo 1,80, poids 1,85, équilibré 2,36, chance 2,98, prime 4,02, diamètre 5,13.

## Pourquoi 0,35
- Seule des quatre valeurs où les meilleures pièces restent dans la cible de Louis (15 à 20 % au niveau 5). Les achats peuvent la dépasser : 24 % en moyenne au maximum.
- Meilleures pièces : au niveau de la Chance, devant la Prime, derrière le Combo. À 0,5 et 0,7, il gagnait encore 69 à 75 % des parties.
- Pièces de départ : environ une demi-place derrière Prime et Combo, à égalité avec la Chance. 0,5 et 0,7 ne font pas mieux au-delà de la marge.
- À savoir : avec les pièces de départ, empiler dès le début devient un mauvais choix (4,36) ; il faut d'abord du combat. Les trois augmentes de Tirelire ne donnent plus que +1,2 à +1,7 %.
