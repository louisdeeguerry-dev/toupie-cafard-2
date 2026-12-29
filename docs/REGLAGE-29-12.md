# Premier réglage du 29/12 : dégâts par achat, force des coups, pièces

Pour la partie d'essai de Louis. Joueurs forts, vraie physique, graines fixes. Outils : `tests/equilibrage/pouce.mjs` (tâches « d », « g », « p » avec `plans`).

## Valeurs
| | Avant | Après | Interrupteur |
|---|---|---|---|
| Force des coups (gobelins et toupies ; vie des gobelins inchangée) | × 1 | × 1,15 | `__COUPS_AVANT_29_12` |
| POINT Poids / Lames / Élan / Rotation | 0,34 / 1,1 / 2,5 / 0,8 | 0,34 / 1,33 / 1,28 / 0,31 | `__DEGATS_ACHAT_AVANT_29_12` |
| Prix propre Poids / Lames / Élan / Rotation | 1 / 1 / 1 / 3 | 1,5 / 1,6 / 0,45 / 1,3 | le même |
| Budget des pièces (bonus et malus) | 2,452 | 3,065 (+ 25 %) | `__PIECES_FORCE_AVANT_29_12` |
| Prix de la Précision | 2,5 | 2,5 (mesuré juste avec le parfait à + 10 %) | — |

## Dégâts moyens par coup d'un achat commun (gobelins et duels ensemble, coups × 1)
Poids 0,145 · Lames 0,190 (+ 30 %) · Élan 0,131 et Rotation 0,131 (− 10 %). Avant : 0,145 / 0,157 / 0,255 / 0,337.

## Ce qui est mesuré
- Prix : ligue de 192 parties, prix 1,25 / 1,6 / 0,45 / 1,4 : Poids − 0,34, Lames + 0,05, Élan + 0,25 (± 0,27), Rotation + 0,15 (± 0,19) place. Prix finals ajustés ensuite (Poids 1,5, Rotation 1,3), PAS rejoués en ligue.
- Un achat d'avance : 55 à 61 % des duels gagnés, 1,1 à 1,6 % de rotation restante.
- Gobelins, étapes 5 à 20 : argent par manche de − 2 à + 11 % ; aux étapes 1 à 3 sans achat ou avec un achat, inchangé (Élan : − 4 % aux étapes 1 et 2).
- Pièces de niveau 5 au hasard contre pièces de départ : 47 % des duels (46 % avant). Montages extrêmes : jusqu'à 97 % (92 % avant), avec 10 fois moins d'argent.
- Parties entières avec pièces au hasard, 96 par réglage : gagnant à 0-2 % aux étapes 4-6 : 45 → 37 % ; fin médiane étape 26 → 24 ; égalités inchangées ; points de vie perdus par le tout-argent inchangés (16 à l'étape 5).

## Ce que ces réglages ne peuvent pas faire
Le perdant perd au moins 5 PV (`PARTIE.degatsMin`) et le gagnant a presque toujours moins de 5 % de rotation : la perte reste à 5 PV, même avec des points × 2,5 et des coups × 1,3 (essai extrême : 22 PV perdus à l'étape 5 au lieu de 18).
Minimum à 10 PV, mesuré sur la partie d'essai (144 parties) : toupies argent à − 35 PV à la fin de l'étape 5 (− 18 sinon), fin médiane étape 15 (27 sinon). C'est une décision de Louis, pas dans ce réglage.
En parties entières avec pièces au hasard (96 parties) : fin médiane étape 16 au lieu de 24, 6 % des parties atteignent l'étape 20 au lieu de 81 %, premier éliminé étape 8 au lieu de 11.

## Pièges
- Monter ensemble les points ET les prix ne creuse pas l'écart (même effet par 💰) et rend le premier achat trop cher : 48 💰 le premier Poids au dosage × 1,5, abandonné.
- Le prix d'une stat règle aussi ses points dans les pièces : un Élan très bon marché donne des malus d'Élan énormes.
- Quand un rendu Blender occupe la carte graphique, le banc se bloque au chargement : `LOGICIEL=1` (mêmes chiffres, vérifié).
