# Équilibrage du Coup de pouce (26/12/2026)

**Retenu** : BASE_POUCE 0,5 → **0,2** ; POINT.pouce 1 → **1,3** ; PENTE_POUCE inchangée (0,05). 1 point = +3,7 % de la vitesse du lancer (avant : +2,85 %).
Part : 0,20 sans point, 0,35 à 4 points, 0,50 à 8 points, 1 (maximum) vers 22 points.

**Pourquoi** : le gain en gobelins plafonne vers une part de 0,5. En partant de 0,5, les points n'ajoutaient presque rien.

Banc : `tests/equilibrage/pouce.mjs`, vraie physique, 2000 lancers ou duels par case, visée « humaine » (HYPOTHÈSE, voir l'en-tête du banc).
Étape 1 = toupie de départ ; étapes 4 et 7 = 20 toupies de stratégies chacune.

## Gobelins par lancer / argent par lancer (± 0,035 gobelin)
| | étape 1 | étape 4 | étape 7 |
|---|---|---|---|
| sans geste | 3,61 / 5,57 | 2,81 / 14,8 | 2,81 / 22,0 |
| AVANT geste de base | 4,54 / 7,00 | 3,37 / 18,0 | 3,36 / 27,1 |
| AVANT +4 Pouce ; +4 Élan | 4,59 ; 4,89 | 3,35 ; 3,72 | 3,48 ; 3,76 |
| AVANT +8 Pouce ; +8 Élan | 4,59 ; 5,17 | 3,37 ; 4,07 | 3,53 ; 4,12 |
| APRÈS geste de base | 3,94 / 6,08 | 3,04 / 16,3 | 3,05 / 24,5 |
| APRÈS +4 Pouce ; +4 Élan | 4,16 ; 4,31 | 3,17 ; 3,35 | 3,19 ; 3,47 |
| APRÈS +8 Pouce ; +8 Élan | 4,52 ; 4,75 | 3,30 ; 3,80 | 3,34 ; 3,77 |
| APRÈS +16 Pouce ; +16 Élan | 4,58 ; 5,36 | 3,40 ; 4,42 | 3,53 ; 4,51 |

La série AVANT a eu son propre témoin sans geste (étape 4 : 2,70 ; étape 7 : 2,86), même hasard.
Visée du robot (gobelin le plus proche, ± 9°), geste de base : 4,12 / 3,06 / 3,13. À l'ancien réglage, une direction au hasard donnait déjà environ +15 % à l'étape 1 :
les +26 % ne venaient donc pas de la visée parfaite. Au-delà de 8 points, le gain est faible.

## Mélanges (gobelins, étape 1 ; étape 4)
| mélange | résultat | à comparer à |
|---|---|---|
| 8 Pouce + 8 Élan | 5,15 ; 4,07 | 16 Élan : 5,36 ; 4,42 |
| 8 Pouce + 8 Glisse | 5,06 ; 3,69 | 16 Glisse : 6,27 ; 4,12 |
| 2 toupies + 8 Pouce | 6,81 ; 5,43 | 2 toupies + 8 Élan : 7,05 ; 6,07 |

Aucun de ces mélanges ne dépasse la stat seule. Étape 7 non mesurée.

## Duels, victoires du Pouce à points égaux (± 1 %)
| contre | 4 points, avant → après | 8 points, avant → après |
|---|---|---|
| rien (geste de base seul) | non mesuré → 42 % | non mesuré → 46 % |
| Élan | 46 → 44 % | 52 → 49 % |
| Lames | 35 → 29 % | 27 → 17 % |
| Glisse | non mesuré → 49 % | non mesuré → 67 % |
| Critique | non mesuré → 36 % | non mesuré → 27 % |
| Endurance | non mesuré → 18 % | non mesuré → 9 % |

Les points de Pouce font donc un peu PERDRE en duel (2 toupies + 8 Pouce contre 2 toupies : 37 %). L'Élan aussi (8 points contre rien : 47 %). Cause non cherchée.

## Bots
- Le commentaire « déjà dans les mesures du modèle » était faux : POIDS_CAFARDS date des 16 et 25/12, le geste du 26/12. POUCE_VITESSE est remplacé par
  GAIN_POUCE : gobelins × 1,09 au geste de base, 1,14 à 4 points, 1,22 à 8, jusqu'à 1,29. Mesuré : 1,09 ; 1,14 ; 1,21.
- Tournoi (4000 parties, niveau 3) : l'ordre des stratégies bouge de 0,07 place au plus. Revenu médian par manche, sans geste → après : étape 1, 7 → 8 ; étape 4, 15 → 17 ; étape 7, 23 → 25.
- 8 points OFFERTS au départ (8800 parties, ± 0,035 place) : Pouce +0,13 ; Élan +0,08 ; Glisse +0,02 ; Prime +0,23 ; Tourbillon +0,29 ; Lames +0,60 ; Endurance +1,50.
  Ce modèle donne à l'Élan environ +6 % de gobelins à 8 points, contre +21 à +25 % en physique : il ne permet PAS de classer Pouce et Élan. Les poids n'ont pas été touchés.
- 8 bots sur 8 ont fait le geste : hasard. La chance est 0,35 + 0,6 × habileté (68 % en moyenne sur 100 000 bots), donc 8 sur 8 arrive dans 4,6 % des cas. L'habileté est bien lue.

## Non vérifié
Visée de vrais joueurs ; une stratégie spécialisée Pouce qui achète ses points en partie ; le ressenti en jeu.
