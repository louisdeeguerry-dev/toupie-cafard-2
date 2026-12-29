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

## Perte minimum par duel (décision de Louis, rien dans le jeu)
96 parties par ligne (144 pour l'essai à 5 et 10), nouveau réglage, joueurs forts. Essai = partie d'essai ; les autres colonnes = pièces au hasard.

| Minimum | PV perdus argent / toupie forte, fin ét. 5 (essai) | Fin médiane essai | Fin médiane | Atteignent l'ét. 20 | 1er éliminé | Place argent / toupie |
|---|---|---|---|---|---|---|
| 5 | 18 / 5 | 27 | 24 | 81 % | 11 | 6,39 / 3,35 |
| 6 | 21 / 6 | 23 | 22 | 74 % | 10 | 6,22 / 3,24 |
| 7 | 25 / 7 | 21 | 21 | 70 % | 10 | 6,24 / 3,26 |
| 8 | 28 / 7 | 19 | 19 | 42 % | 9 | 6,12 / 3,27 |
| 9 (conseillé) | 32 / 8 | 17 | 18 | 27 % | 9 | 6,02 / 3,34 |
| 10 | 35 / 10 | 15 | 16 | 6 % | 8 | 5,92 / 3,31 |
| 10, étapes 1-5 seulement | 35 / 9 | 23 | 23 | 76 % | 10 | 6,22 / 3,24 |
| 15, étapes 1-5 seulement | 53 / 14 | 20 | 20 | 54 % | 8 | 5,96 / 3,32 |

## Longue vérification (prix finals)
- Ligue, 4 stats par joueur, 3 stats bannies : Rotation à 1,3 : + 0,07 ± 0,15 place (288 parties) ; Poids à 1,5 : − 0,12 ± 0,22 (144 parties) contre la moyenne des stats de combat. Justes. Dans les mêmes parties : Lames − 0,16 et − 0,20 ; Élan + 0,13 et + 0,40.
- 136 pièces niveau 5, une par une contre la pièce de départ : 48 % des duels en moyenne. Les 24 nouvelles : 32 à 65 % des duels, argent × 0,87 à 1,22.
- 40 montages, meilleures places : Critique 2,56, Blocage 2,64, Ampli + Rebond 2,84. Cinq des plus forts rejoués avec l'ancien réglage : meilleur 2,42. Pas de nouvel abus.
- Argent des parties longues (pièces au hasard, toupies), gagné au total depuis le début : 219 / 487 / 732 / 975 / 1272 💰 aux étapes 5 / 10 / 15 / 20 / 25, soit environ 50 à 60 💰 par étape. Pas d’emballement.
- Modèle rapide des duels entre bots (`POIDS_DUEL`) contre vraie physique, 99 duels de toupies complètes au hasard : bon favori 61 % (72 % avec l'ancien réglage), écart 20 points (16 avant). Recalé sur ces duels : 64 % sur des duels jamais vus. Trop peu de duels pour recopier ces poids. À recaler une fois le réglage choisi.
