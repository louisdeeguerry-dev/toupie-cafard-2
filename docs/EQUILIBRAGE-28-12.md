# Équilibrage du 28 décembre 2026

**Méthode (Louis, 27/12)** : parties entières en vraie physique, tous avec les pièces de départ, 3 stats bannies par joueur, 4 autres stats tirées au hasard avec la même part d'argent, joueurs forts. Avant : 2 400 parties. Après : 1 200 parties, nouveaux tirages (graine 6). Place moyenne sur 8 : milieu 4,5, plus petit = plus fort. Marge à 95 % : ± 0,06 à 0,09 avant, ± 0,09 à 0,13 après.
Pour affaiblir : le prix monte OU la valeur du point baisse, jamais les deux. Banc : `tests/equilibrage/parties-bannies.mjs` (branche `banc-valeurs-fixes`).

**Ancien réglage complet** : `globalThis.__EQUILIBRAGE_AVANT_28_12 = true` (POINT, PRIX_PROPRE et points des pièces vérifiés identiques à l'ancien jeu).

## Stats changées

| Stat | POINT | PRIX_PROPRE | Place | Sens |
|---|---|---|---|---|
| Rotation | 0,8 | 1 → 3 | 3,51 → 4,25 | affaiblie |
| Poids | 0,515 → 0,34 | 1 | 3,60 → 3,90 | affaiblie |
| Lames | 1,9 → 1,1 | 1 | 3,68 → 4,14 | affaiblie |
| Amplification | 0,226 | 2 → 3 | 3,77 → 3,90 | affaiblie |
| Coup critique | 0,65 → 0,42 | 1 | 3,78 → 4,19 | affaiblie |
| Précision | 1,1 | 2 → 2,5 | 4,01 → 4,04 | affaiblie |
| Éclairs | 0,15 → 0,135 | 1 | 4,13 → 4,11 | affaiblie |
| Blocage | 0,9 → 0,83 | 1 | 4,14 → 3,96 | affaiblie |
| Feu | 0,16 | 1 → 2 | 4,28 → 4,62 | affaiblie |
| Second souffle | 0,009 → 0,0054 | 3 → 1 | 4,49 → 4,10 | renforcé à argent égal (0,6 de l'effet pour le tiers du prix) |

Une stat affaiblie peut garder sa place, ou en gagner : les places sont relatives, et les plus fortes ont baissé davantage.
Le Coup de pouce, non touché, passe de 4,29 à 3,84 ± 0,12 pour cette raison : c'est la stat la plus haute après le réglage.

## Stats non touchées, encore loin du milieu

| Stat | Place avant | Place après |
|---|---|---|
| Nid | 6,09 | 6,04 |
| Glisse | 5,42 | 5,47 |
| Diamètre | 5,21 | 5,25 |
| Combo | 5,20 | 5,13 |
| Tirelire | 5,12 | 5,09 |
| Chance | 5,14 | 5,08 |
| Prime | 5,13 | 5,06 |
| Trèfle doré | 5,08 | 5,05 |
| Tourbillon | 5,00 | 5,05 |

Augmenter leur valeur (jusqu'à × 8 pour la Prime) n'a presque pas changé leur place, et Combo + Nid + Tourbillon très hauts ont fait exploser l'argent (deux joueurs vers 4 millions de 💰). Glisse et Nid : aucune valeur ni aucun prix essayé ne les règle. Limite : dans le banc, le Nid prend 38 à 41 % de l'argent de ses acheteurs au lieu de 25 % (offres rares), ce qui le pénalise en partie.

## Pièces

46 pièces sur 118 changent de points : 43 par le seul effet des prix, et les 3 pièces de Feu, dont le malus devient le Poids seul. Règle : 1,6 de bonus et 1,6 de malus au niveau 1, comptés en points × prix de la stat (moins pour les pièces rabotées, qui gardent bonus = malus). L'Engrenage double ne change pas.

- Âme de flamme : réservoir creux, donc plus légère. Base à braises : foyer creusé, donc base plus légère ; elle perd son bonus de Poids. Pointe en silex : la pierre pèse moins que l'acier.
- Quatre montages avec les trois pièces de Feu au niveau maximum, place après réglage (100 parties ; seuil d'abus 3,29) : Équilibré 4,92 ± 0,42, Poids 5,08 ± 0,41, Rotation 6,45 ± 0,39, Lames 6,67 ± 0,30. Avant : 1,2 à 2,4.

## Argent par joueur et par partie

| | Avant (2 400 parties) | Après (1 200 parties) |
|---|---|---|
| Moyenne | 669 💰 | 679 💰 |
| Médiane | 656 💰 | 665 💰 |
| Maximum | 1 590 💰 | 1 463 💰 |

Le maximum dépend du nombre de parties : les deux ne se comparent qu'à peu près.

## Pas fait

Banc complet final et recherche d'abus de 2 h avec ce réglage.

## Ajout du même jour : Laser

Prix du Laser 1 → 3, valeur inchangée (docs/ABUS-28-12.md). 48 pièces changent en tout : les 46 ci-dessus, plus Prisme miroir et Pointe de cristal. `__EQUILIBRAGE_AVANT_28_12` rend aussi l'ancien prix du Laser ; `__LASER_PRIX_AVANT_28_12` le rend seul.
