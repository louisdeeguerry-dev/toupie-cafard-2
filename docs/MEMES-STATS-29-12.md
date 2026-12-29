# Mêmes stats contre un gobelin et contre une toupie (29/12)

Demande de Louis : « Est-ce que tu peux vérifier qu'aucune stat n'est différente entre les gobelins et les toupies ? […] Si c'est pas le cas, il faut que ça soit le cas. »
Repère : 1 PV de gobelin = 1 % de la rotation de départ d'une toupie (un coup de contact fait 7,667 des deux côtés). Actif seulement avec le réglage du 29/12. Avant : `globalThis.__POUVOIRS_AVANT_29_12 = true`.

| Pouvoir | Gobelin (inchangé) | Duel avant | Duel maintenant |
|---|---|---|---|
| Arc, par éclair, pour une force de 1 | 3,07 PV | 2 % | 3,07 % |
| Laser, par ligne longue comme le rayon de l'arène, pour une force de 1 | 3,68 PV | 3 % | 3,68 % |
| Feu, par seconde et par passage, pour une force de 1 | 9,43 PV | 6 % | 9,43 % |

Pourquoi le nombre des gobelins : le baisser aurait rendu les gobelins plus durs à tuer. Code : `DEGATS_BASE`, `LASER_BASE`, `POUVOIRS_UNIQUES` (src/config.js), `FEU_REF` (src/stats.js). Test : `tests/memes-stats.mjs`.

## Mesures (joueurs forts)
Duels à argent égal : moitié de l'argent dans le pouvoir, reste équilibré, ses pièces, contre 10 montages (120 / 400 pièces d'or, 60 duels par case, marge environ ± 13).

| | Avant | Maintenant |
|---|---|---|
| Arc | 19 / 38 % | 44 / 50 % |
| Laser | 51 / 41 % | 54 / 48 % |
| Feu | 16 / 36 % | 27 / 45 % |

Parties entières à 8, vraie boutique, 96 parties par case (place moyenne ; 4,5 = joueur moyen, plus petit = plus fort).

| | Avant | Maintenant |
|---|---|---|
| Arc, moitié de l'argent | 5,89 ± 0,26 | 5,09 ± 0,33 |
| Arc, pièces seules | 6,04 ± 0,25 | 5,29 ± 0,30 |
| Laser, moitié de l'argent | 3,46 ± 0,36 | 3,18 ± 0,36 |
| Laser, pièces seules | 3,84 ± 0,32 | 3,89 ± 0,34 |
| Feu, moitié de l'argent | 5,81 ± 0,35 | 5,03 ± 0,44 |
| Feu, pièces seules | 6,09 ± 0,33 | 5,31 ± 0,37 |

Aucun prix ni POINT changé : les trois pouvoirs se rapprochent du milieu, aucun ne le dépasse à cause du changement.

## Autres différences trouvées (signalées, non modifiées)
Lues dans le code (src/physics.js, src/match.js, src/data/).
- **Toile** : un gobelin est toujours ralenti autant, quelle que soit la force de la Toile ; une toupie est ralentie selon cette force.
- **Contact** : toucher un gobelin coûte un nombre fixe de tours (7,2, divisé par la protection d'Inertie) ; un coup de duel enlève un pourcentage de la rotation de départ. Une toupie qui tourne plus vite sent donc moins les gobelins, mais pas les coups de duel.
- **Cadence** : un même gobelin peut être touché toutes les 0,12 s, une toupie toutes les 0,2 s.
- **Zone de touche** : Feu, 0,5 rayon du gobelin contre 0,6 rayon de la toupie ; Laser, 0,6 contre 0,7.
- **Inertie** : ne protège pas des pouvoirs (Arc, Laser, Feu) en duel. Le × 5 ne vaut ni pour les pièges ni pour les murs ni pour l'usure, dans les deux cas.
- Blocage : marche maintenant aussi contre les gobelins (voir plus bas).
- Voulu, par nature : Tourbillon × 1,2, Second souffle, armure des gobelins blindés, améliorations qui ne visent que les gobelins (Éclairs en chaîne, Insecticide).

## Alerte : l'Inertie avec ses pièces gagne trop (non modifié)
Vient de l'Inertie × 5 (docs/ECARTS-DUEL-29-12.md), pas des pouvoirs. Parties entières, 48 par ligne, moitié de l'argent en Inertie.

| Réglage | Place moyenne | Finit premier |
|---|---|---|
| Inertie × 5 (partie d'essai actuelle), ses pièces | 1,56 ± 0,30 | 69 % |
| Inertie × 2,5, ses pièces | 5,02 ± 0,41 | 2 % |
| Inertie × 1, ses pièces | 6,11 ± 0,36 | 0 % |
| Inertie × 5, pièces de départ | 6,76 ± 0,30 | 0 % |
| Vraies parties d'aujourd'hui, ses pièces | 2,84 ± 0,50 | 23 % |

L'excès demande donc le × 5 ET les pièces d'Inertie. Celles-ci, au niveau 5, enlèvent à elles seules 26 % des dégâts reçus ; 9 points achetés, 7 % de plus. Mélanger un pouvoir et l'Inertie (moitié-moitié) ne donne pas d'abus : places 4,32 à 7,41, jamais premier.

## Blocage contre les gobelins, et son prix (29/12, après fusion de `blocage-gobelins`)
Bloquer aussi les gobelins ne change rien de mesurable : place 1,88 ± 0,26 → 1,81 ± 0,30 (96 parties). Mais le Blocage était déjà trop fort avec ses pièces, et ce n'est pas l'Inertie × 5 (1,71 sans elle) ni ses autres pièces (4,21 sans pièce de Blocage).
Prix propre 1 → **2,5**, valeur d'un point inchangée ; ses pièces donnent moins de Blocage (budget en valeur). Partie d'essai seulement. Avant : `globalThis.__BLOCAGE_PRIX_AVANT_29_12 = true`.

| Prix propre | Moitié de l'argent en Blocage | Pièces seules |
|---|---|---|
| 1 | 1,81 ± 0,30 (premier 67 %) | 2,39 ± 0,35 |
| 1,5 | 2,47 ± 0,49 | 3,20 ± 0,53 |
| 2 | 2,91 ± 0,49 | 3,57 ± 0,40 |
| **2,5** | 3,79 ± 0,56 | 3,95 ± 0,46 |
| 2,5, autres parties | 3,53 ± 0,36 (premier 17 %) | 3,84 ± 0,35 |
| 3 | 4,67 ± 0,51 | 4,21 ± 0,53 |

48 parties par case, 96 pour les lignes 1 et « autres parties ». Duels à 120 / 400 pièces d'or : 72 / 78 → 56 / 60 %. Repère : Lames 3,89.
Vraies parties d'aujourd'hui (prix 1, non modifiées) : 1,92 ± 0,39, premier 56 % ; pièces seules 2,18 ± 0,43, premier 48 %.
Laser revérifié avec ce prix : 2,93 ± 0,36 sur 48 parties (3,18 ± 0,36 sur 96 avant) : à surveiller, au bord du seuil d'abus (3,17).
