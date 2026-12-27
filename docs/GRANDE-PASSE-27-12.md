# Grande passe d'équilibrage (27/12, Équilibreur)

Louis : « Refaire une grande passe d'équilibrage ». Table `POINT` seulement ; prix et points des pièces inchangés (0 pièce modifiée sur 111).
Ancien réglage : `globalThis.__PASSE_AVANT_27_12 = true` ; ancien modèle de duel des bots : `globalThis.__DUEL_BOTS_AVANT_27_12 = true`.

## Méthode
- Vraie physique, toupie de départ + 5, 10, 20 ou 30 points dans UNE stat, contre une toupie **équilibrée au même nombre de points** (Poids, Lames, Élan, Perte de vitesse, Équilibre, Rotation).
  50 % = aussi forte. 400 essais par case avant, 500 après : ± 2 points de %. Les réglages de l'adversaire changent aussi : une stat non touchée peut monter.
- Gobelins : étapes 2 et 6, joueur « humain » avec son Coup de pouce (hypothèse de `pouce.mjs`).
- Place en partie entière à 8 (4,5 = moyenne) : `passe-places.mjs`, simulation nourrie par ces mesures ; moitié des achats dans sa stat. Les effets s'y additionnent (hypothèse).

## Avant → après
| Stat | `POINT` | Duels à 5 / 10 / 20 / 30 points, avant | après | Place |
|---|---|---|---|---|
| **Équilibre** | 0,913 → **0,32** | 67 / 83 / 94 / 98 | 51 / 44 / 55 / 47 | 1,1 → 3,9 |
| **Inertie** | 0,0465 → **0,0235** | 58 / 63 / 71 / 76 | 45 / 49 / 47 / 47 | 2,1 → 3,5 |
| **Feu** | 0,19 → **0,12** (puis 0,16, voir « Feu doux ») | 41 / 67 / 76 / 80 | 38 / 39 / 75 / 75 | 1,8 → 4,8 |
| **Laser** | 0,18 → **0,12** | 52 / 56 / 60 / 69 | 50 / 52 / 56 / 58 | 2,4 → 3,1 |
| **Critique** | 0,945 → **0,65** | 40 / 55 / 59 / 72 | 43 / 43 / 56 / 68 | 2,6 → 3,7 |
| **Second souffle** | 0,0136 → **0,009** | 54 / 55 / 66 / 74 | 53 / 52 / 55 / 69 | 2,9 → 3,0 |
| **Rebond** | 0,293 → **0,4** | 37 / 32 / 31 / 23 | 43 / 49 / 45 / 48 | 5,5 → 3,7 |
| **Blocage** | 0,662 → **0,9** | 31 / 35 / 38 / 32 | 39 / 39 / 50 / 61 | 5,4 → 5,0 |
| **Éclairs** | 0,18 → **0,15** | 46 / 41 / 46 / 48 | 47 / 51 / 49 / 56 | 4,2 → 3,4 |
| **Lames** | 2,1 → **1,9** | 44 / 45 / 48 / 44 | 53 / 48 / 53 / 58 | 3,8 → 3,2 |
| **Toile** | 0,9 → **0,75** | 44 / 46 / 47 / 50 | 46 / 47 / 46 / 53 | 4,0 → 3,9 |
| **Diamètre** | 1,5 → **1,2** | 21 / 13 / 3 / 0 | 34 / 19 / 8 / 4 | 7,1 → 6,8 |
| Perte de vitesse | 0,043 | 50 / 44 / 46 / 43 | 53 / 54 / 56 / 52 | 4,0 → 2,6 |
| Poids | 0,515 | 50 / 41 / 48 / 41 | 51 / 53 / 62 / 74 | 4,2 → 2,8 |
| Rotation | 0,8 | 39 / 36 / 26 / 20 | 52 / 44 / 42 / 43 | 5,0 → 3,8 |
| Élan | 1,93 | 34 / 29 / 18 / 11 | 39 / 32 / 23 / 16 | 5,2 → 5,3 |
| Coup de pouce | 1,75 | 31 / 21 / 14 / 9 | 37 / 26 / 19 / 14 | 6,5 → 6,3 |
| Tourbillon | 0,07 | 27 / 19 / 12 / 5 | 32 / 23 / 18 / 15 | 6,3 → 6,2 |
| Glisse | 0,585 | 24 / 11 / 1 / 0 | 33 / 13 / 3 / 0 | 7,5 → 7,5 |
| Nid / Prime / Trèfle doré / Combo | inchangés | (aucun effet en duel) | | 5,3 / 5,5 / 5,5 / 5,7 → 5,1 / 5,3 / 5,4 / 5,5 |

Les stats de duel vont de 2,6 à 5,0 (avant : 1,1 à 5,5).

## Contre les gobelins (étape 6, fois la toupie de départ, 10 / 20 / 30 points)
| Stat | écrasés avant | écrasés après | argent après |
|---|---|---|---|
| Diamètre | 1,44 / 2,17 / 2,60 | 1,35 / 1,97 / 2,37 | 1,38 / 2,15 / 2,61 |
| Feu | 1,16 / 1,54 / 1,85 | 1,05 / 1,28 / 1,55 | 1,05 / 1,34 / 1,69 |
| Critique | 1,15 / 1,32 / 1,46 | 1,13 / 1,20 / 1,29 | 1,15 / 1,25 / 1,38 |
| Éclairs | 1,05 / 1,32 / 1,46 | 0,99 / 1,07 / 1,45 | 0,97 / 1,10 / 1,48 |
| Tourbillon (inchangé) | 1,41 / 1,64 / 1,95 | | 1,49 / 1,76 / 2,18 |
| Élan (inchangé) | 1,33 / 1,57 / 1,79 | | 1,34 / 1,65 / 1,91 |
| Nid (inchangé ; un achat = un demi-point) | 1,74 / 2,33 / 2,82 | | 1,90 / 2,53 / 3,17 |
| Prime / Trèfle doré / Combo (inchangés) | | | 1,33 / 1,74 / 2,02 · 1,27 / 1,75 / 2,07 · 1,23 / 1,64 / 2,02 |

## Combinaisons : 20 points de la stat + 10 Poids + 10 Lames + 10 Rotation, contre 50 points équilibrés
| | duels avant → après | gobelins écrasés à l'étape 6 | argent par lancer |
|---|---|---|---|
| Éclairs | 94 → 95 % | 6,1 → 5,4 | 42 → 36 |
| Feu | 93 → 93 % | 4,9 → 4,1 | 35 → 29 |
| Toile | 85 → 88 % | 3,3 → 3,2 | 22 → 22 |
| Équilibre | 90 → 64 % | | |
| Laser / Critique / Second souffle | 71 / 75 / 68 → 74 / 73 / 77 % | | |
| Rebond / Blocage / Inertie | 27 / 44 / 71 → 76 / 58 / 64 % | | |
| Diamètre | 4 → 16 % | 6,5 → 6,0 | 47 → 43 |
| Toile 40 + Lames 30 (contre 70 points) | 66 → 64 % | | |

**Non résolu par la table** : Éclairs, Feu et Toile restent très forts AVEC Poids, Lames et Rotation, car leurs règles les multiplient. Baisser encore leur point les rendrait inutiles seuls.

## Argent d'une partie entière (étapes 1 à 12, joueur qui vise)
`argent-parties.mjs`, qui fait maintenant le Coup de pouce. 120 parties par case sans le réglage des gros gobelins, 40 avec.
| | avant la passe | après | après + gros gobelins payés moitié moins en supplément (PAS appliqué) |
|---|---|---|---|
| achats équilibrés | 950 | 935 | 629 |
| argent + pièces d'argent | 1 934 | 1 596 | 1 110 |

- La meilleure partie d'argent passe de 4 561 à 2 377 💰 (2 446 avec le réglage des gros gobelins : une partie chanceuse).
- **Le Coup de pouce de base rapporte bien plus que 14 à 18 %** sur une partie entière : +46 % (641 → 935) et +47 % (1 083 → 1 596). L'argent en plus achète des points, qui en rapportent encore.
- Le réglage des gros gobelins ramène l'argent au niveau d'une partie sans geste.

## Stratégies des bots (300 parties, modèle sans physique, pièces niveau 3), place avant → après
Hydre 1,8 → **1,1** · Artilleur 2,3 → 3,6 · Forteresse 2,7 → 4,7 · Marathonien 3,2 → 4,2 · Increvable 3,8 → 3,7 · Ferme à gobelins 5,1 → 3,7 · Assaut 5,7 → 5,7 · Bolide 6,2 → 5,3 · Orpailleur 7,2 → 6,2 · Banquier 7,1 → 6,8.
Sans l'Hydre, l'écart passe de 2,3-7,2 à 3,6-6,8. **L'Hydre (deux toupies) domine encore plus** : 1re dans 90 % des parties (57 % avant). Déjà relevé le 25/12. `POINT` n'y peut rien : une toupie en plus est une unité entière.

## Outils
- Bots : le Coup de pouce compte en duel (racine de la part, poids 0,1). Modèle 52 / 54 / 56 %, physique 54-56 / 54-56 / 57 % à 5 / 10 / 20 points. Tous les poids recalés : écart avec la physique 9,5 → 6,5 points sur les spécialistes, 6,2 → 6,0 sur les stratégies complètes.
- `tests/monte-carlo.js` : nouveau geste, sans attente, visée des bots du jeu.
- Données : `donnees/passe-27-12-{avant,apres,combinaisons}.json`, `duels-specialistes-27-12.json`.

## Non vérifié
Partie jouée à la main, duel en ligne, `monte-carlo.js` relancé en entier, stratégies complètes des bots rejouées en physique, augmentes, Précision, Multi-lancer, Tirelire et Chance de la boutique.
Le modèle des bots contre les gobelins ne compte toujours pas Feu, Laser et Éclairs.

# Suite du 27/12 : l'Hydre et le Feu

## L'Hydre domine vraiment (vraie physique, 400 duels par case, ± 2)
Toupies complètes des bots (pièces niveau 3 + achats, sans augmente) juste avant le duel. % de duels gagnés par l'Hydre, avant → après la passe :
| Contre | étape 3 | étape 6 | étape 9 |
|---|---|---|---|
| Artilleur | 93 → 96 | 86 → 95 | 78 → 93 |
| Forteresse | 91 → 97 | 76 → 88 | 79 → 88 |
| Marathonien | 97 → 96 | 86 → 94 | 85 → 94 |
| Increvable | 95 → 96 | 86 → 90 | 87 → 86 |
| Ferme à gobelins | 100 → 99 | 98 → 98 | 95 → 97 |

- Mêmes achats avec UNE toupie : 12 à 35 %. C'est donc la deuxième toupie qui gagne. Une toupie tombée ne suffit pas : l'adversaire doit faire tomber les deux.
- Le modèle des bots a raison : écart moyen avec ces duels 2,9 points (réglage actuel), 5,0 (ancien).
- Gobelins à l'étape 6 : 3,85 écrasés par lancer, contre 2,6 à 2,8 pour les stratégies de combat et 4,6 pour la Ferme.

## Quand un vrai joueur a sa deuxième toupie
| Façon | Quand | Coût | Chance |
|---|---|---|---|
| Engrenage double (seule pièce mythique) | dès l'étape 1, à chaque partie | 0 💰, mais rotation et élan très baissés | 1 boîte sur 500 |
| Multi-lancer en boutique | vers l'étape 6 ou 7 en gardant tout son argent | 400 💰, puis 1 000 | 0,5 % par offre sans Chance, soit environ 2 % par boutique de 4 offres |
| Jumelle (augmente) | duels 1 à 3 | 0 💰, toutes les stats divisées par 1,07 | proposée dans 6 % des parties |

Argent gagné en tout (joueur simulé qui vise) : 331 à l'étape 6 et 441 à l'étape 7 avec des achats équilibrés ; 337 à l'étape 5 et 486 à l'étape 6 en misant sur l'argent.
Contre la même toupie de départ : Engrenage double 99 %, Multi-lancer 99 %, Jumelle 63 %. La Jumelle est la seule déjà équilibrée.

## Règle proposée, ÉTEINTE : `globalThis.__USURE_PLUSIEURS = true`
**« À plusieurs toupies, chaque toupie en plus fait perdre la vitesse de rotation 10 % plus vite à toutes. »** En ligne droite : 2 toupies +10 %, 3 toupies +20 %. Vaut pour l'Engrenage double et le Multi-lancer, pas pour la Jumelle.
| | sans | +8 % | **+10 %** | +12 % | +20 % |
|---|---|---|---|---|---|
| Hydre contre les 4 stratégies de combat, étapes 3 / 6 / 9 | 96 / 92 / 90 % | 63 / 59 / 63 % | **51 / 49 / 53 %** | 40 / 41 / 45 % | 10 / 15 / 18 % |
| Engrenage double seul contre toupie de départ | 99 % | 65 % | **52 %** | 40 % | 9 % |
| Multi-lancer seul contre toupie de départ | 99 % | 89 % | **82 %** | 73 % | 46 % |
| Gobelins écrasés par l'Hydre, étape 6 | 3,85 | 3,74 | **3,66** | 3,63 | 3,62 |
| Place de l'Hydre (600 parties de bots) | 1,1 | 3,2 | **4,5** | | |

Autre règle essayée : diviser toutes les stats, comme la Jumelle. Par 1,05 : 44 à 50 % de duels ; par 1,07 : 26 à 33 %. Même effet, mais moins lisible pour l'Engrenage double, qui a déjà ses malus.
Le réglage est sensible : 2 points d'usure de plus ou de moins déplacent l'Hydre d'environ 10 points de %.
Bots : avec la règle allumée, le modèle est corrigé (3,55 × ln de l'usure dans `forceDuel`) ; écart moyen avec la physique 7,8 points à +10 %, plutôt en défaveur de l'Hydre.

## Le Feu : pas une marche, mais une pente raide entre 10 et 16 points
| Points | 5 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 30 |
|---|---|---|---|---|---|---|---|---|---|
| Réglage actuel (0,12) | 38 | 39 | 38 | 53 | 64 | 69 | 72 | 74 | 75 |
| **Feu doux (essai éteint)** | 39 | 45 | **49** | 59 | 64 | 66 | 67 | **66** | 71 |

(1 000 duels par case, ± 1,6.)
- **D'où vient la pente** : la toupie s'éloigne de ses flammes, et l'adversaire n'y arrive qu'après un moment. Sur les flammes qui brûlent l'adversaire, 1 % ont moins de 0,5 s, 14 % moins de 1 s, 42 % moins de 1,5 s. À 10 points elles durent 1,2 s et s'éteignent trop tôt (0,14 s de brûlure par duel) ; à 14 points, 1,7 s (0,50 s de brûlure). Ensuite l'effet plafonne.
- **`POINT.feu` seul ne suffit pas** : 0,14 donne 46 % à 10 points et 73 % à 20 ; 0,16 donne 57 et 76. On relève le début, jamais on ne baisse la fin. Je garde donc 0,12.
- **Mieux, mais ce n'est plus la table seule** : `globalThis.__FEU_DOUX = true` = 0,16 s par point, et 0,06 de rotation perdue par seconde au lieu de 0,11 contre une toupie. Le Feu sert dès 10 points et monte moins haut à 20.
- Gobelins à l'étape 6, à 10 / 20 / 30 points : 2,5 / 3,2 / 3,7 écrasés aujourd'hui, 2,7 / 3,5 / 4,3 avec l'essai. Argent : 16 / 21 / 25 → 17 / 23 / 30 💰 par lancer. Contrepartie à accepter ou à compenser.
- Avec 10 Poids + 10 Lames + 10 Rotation, l'essai ne règle rien : 91 → 95 % à 20 points de Feu.

Refaire : `charges-etapes.mjs` puis `pouce.mjs` avec `CHARGES=` ; `REMPLACER=` essaie une règle sans toucher au jeu. Données : `donnees/hydre-feu-27-12.json`, `charges-etapes-27-12.json`.
Non vérifié : trois toupies ou plus, Hydre avec augmentes en physique, partie à la main, duel en ligne avec les deux essais allumés.

## Après la fusion de `achats-ouverts` (gobelins plus jamais traversés)
Remesuré sur la version fusionnée, 500 essais par case : 38 cases contre les gobelins et 14 duels, dont l'Hydre à l'étape 6 (88 à 95 %). Tous les écarts avec les tableaux ci-dessus restent dans le hasard des mesures.

## Feu doux : ALLUMÉ (accord du chef de projet, 27/12)
Par défaut : `POINT.feu` 0,16 et 6 % de rotation perdue par seconde contre une toupie. Réglage précédent (0,12 et 11 %) : `globalThis.__FEU_FORT_27_12 = true` (il remplace l'essai `__FEU_DOUX`). L'usure à plusieurs toupies reste éteinte.
