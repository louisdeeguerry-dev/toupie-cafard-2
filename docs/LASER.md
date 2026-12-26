# Le Laser est-il trop faible ? (Équilibreur, 25/12) : MESURE et PROPOSITION, rien d'appliqué

**Conclusion : le Laser marche, mais `POINT.laser` (0,0685) est trop bas.** En duel il aide un peu, et presque pas à petite dose ; contre les gobelins il n'apporte rien, même à 20 points. **Proposition : `POINT.laser` × 4, soit 0,274**, avec le modèle de duel des bots recalé en même temps.

## Banc
`tests/equilibrage/phys-pouvoirs.js` : vraie physique dans un onglet, toupie de départ + points d'UNE stat (un achat commun coûte le même prix pour toutes ces stats). Gobelins : un lancer sur 10 gobelins neufs, étapes 1 et 5. Duels : contre la toupie de départ sans point, égalité = une demi-victoire. 497 à 1 917 essais par case ; ± = 1 écart type de la moyenne : environ 0,05 gobelin, 1 à 2 points de % en duel.

Chiffres reçus, vérifiés : `calculer({laser:10})` donne 0,219 ; dégâts au plus 2,6 × 0,219 × 2 × 1,2 = 1,4 pour une ligne d'un bord à l'autre ; 3 points de vie à l'étape 1.

## Duels gagnés (sans point : 51 %)
| Stat | 2,5 points | 5 | 10 | 20 |
|---|---|---|---|---|
| **Laser** | **52 %** | **59 %** | **63 %** | **68 %** |
| Feu | 52 % | 53 % | 59 % | 60 % |
| Lames | 54 % | 55 % | 63 % | 69 % |
| Toile | 59 % | 70 % | 78 % | 84 % |
| Arc | 78 % | 90 % | 98 % | 100 % |

Laser contre l'autre stat, à points égaux (5 / 10 / 20) : Feu 51 / 51 / 55 %, Lames 52 / 47 / 49 %, Toile 35 / 23 / 17 %, Arc 14 / 4 / 0 %.

## Gobelins écrasés par lancer (sans point : 3,66 à l'étape 1, 2,45 à l'étape 5)
| Stat | étape 1 : 5 / 10 / 20 points | étape 5 : 5 / 10 / 20 points |
|---|---|---|
| **Laser** | 3,68 / 3,62 / 3,58 | 2,53 / 2,43 / 2,44 |
| Feu | 3,56 / 3,71 / 3,76 | 2,40 / 2,52 / 2,43 |
| Lames | 3,57 / 3,69 / 3,64 | 2,34 / 2,42 / 2,56 |
| Toile | 3,55 / 3,61 / 3,48 | 2,49 / 2,31 / 2,31 |
| Arc | 3,72 / **5,00 / 5,24** | **2,94 / 3,52 / 4,09** |

## Les autres stats à 10 points
| Stat | Duel | Gobelins étape 1 | étape 5 |
|---|---|---|---|
| Arc | 98 % | 5,00 | 3,52 |
| Équilibre | 97 % | 3,70 | 2,52 |
| Endurance | 97 % | 3,77 | 2,40 |
| Inertie | 94 % | 3,82 | 2,47 |
| Toile | 78 % | 3,61 | 2,31 |
| Poids | 76 % | 3,58 | 2,60 |
| Second souffle | 76 % | 3,67 | 2,46 |
| Rebond | 69 % | 3,65 | 2,41 |
| Critique | 64 % | 3,66 | 2,76 |
| **Laser** | **63 %** | **3,62** | **2,43** |
| Lames | 63 % | 3,69 | 2,42 |
| Rotation | 61 % | 3,64 | 2,43 |
| Feu | 59 % | 3,71 | 2,52 |
| Blocage | 57 % | sans effet attendu, non mesuré | |
| Tourbillon | 50 % | 4,48 | 3,19 |
| Diamètre | 47 % | 4,88 | 3,22 |
| Élan | 43 % | 4,35 | 3,11 |
| Glisse | 30 % | 4,53 | 2,94 |

## Pourquoi
- **Peu de lignes** : une ligne se tend seulement à un rebond sur un bord. Mesuré : 1,1 ligne par lancer à l'étape 1 (0,9 touche un gobelin), 0,9 à l'étape 5 (0,7 touche), 1,8 par duel (0,6 touche).
- **Ligne trop faible** : à 10 points, 1,4 dégât au mieux n'épargne pas un coup de toupie. L'effet apparaît entre 20 et 30 points actuels.
- **Plafond** : même à 320 points, +0,9 gobelin à l'étape 1 et +0,6 à l'étape 5. Aucune valeur de POINT ne peut donc le faire exploser contre les gobelins ; pour plus, il faudrait changer la règle (plus de lignes), au choix de Louis.
- **Origine probable** : le 16/12, le réglage automatique a baissé POINT.laser de 0,78 à 0,0685 avec le modèle de duel des bots. Aujourd'hui ce modèle donne au Laser bien plus que la physique : 63 / 76 / 91 / 100 % à 2,5 / 5 / 10 / 20 points, contre 52 / 59 / 63 / 68 % mesurés.

## Proposition : POINT.laser 0,0685 → 0,274 (× 4)
L'effet est proportionnel : 10 points à × 4 = 40 points actuels, mesurés tels quels.

| Points | Duel, avant → après | Gobelins étape 1, après | étape 5, après |
|---|---|---|---|
| 0 | 51 % | 3,66 | 2,45 |
| 2,5 | 52 → 63 % | 3,62 (rien) | 2,43 (rien) |
| 5 | 59 → 68 % | 3,58 (rien) | 2,44 (rien) |
| 7,5 | non mesuré | 4,29 (+17 %) | 2,80 (+14 %) |
| 10 | 63 → 77 % | 4,42 (+21 %) | 2,91 (+19 %) |
| 20 | 68 → 75 % | 4,38 (+20 %) | 3,02 (+23 %) |

- Le Laser arrive au niveau de Toile, Poids et Second souffle en duel, et gagne un petit effet contre les gobelins ; il reste sous l'Arc partout.
- × 2 ne suffit pas (rien contre les gobelins à 10 points) ; × 8 n'apporte presque rien de plus.
- Une Couronne prisme de niveau 5 passe de 0,105 à 0,42 de Laser : à elle seule, comme 5 points d'après, elle n'aide toujours pas contre les gobelins.
- **À faire en même temps** : le poids du Laser dans le modèle de duel des bots (`POIDS_DUEL`, 2,291) est trop fort. Sans recalage, avec 0,274, il donnerait 91 % de victoires à 2,5 points et 99 % à 5, au lieu de 63 et 68 %.
- Ancienne valeur à garder derrière un interrupteur, par exemple `globalThis.__LASER_AVANT_25_12`.

## Vu dans le même tableau, hors de la demande
- **Arc bien trop fort** : 78 % des duels dès 2,5 points, et le meilleur contre les gobelins. **Feu** aussi faible que le Laser. Équilibre, Endurance et Inertie très fortes en duel.
- Un réglage complet de toutes les stats devrait partir de la physique, car le modèle de duel des bots date du 16/12, avant les règles de combat du 19/12.

## Limites
Toupie de départ seule (pas de mélange de stats, donc pas de Laser + Élan, qui fait plus de rebonds) ; visée vers le centre ± 20° (un joueur qui vise les bords poserait plus de lignes) ; pas de 1/60 s ; mélange de gobelins actuel. Points de Laser réellement atteints par les joueurs : non mesurés.

Données : `tests/equilibrage/donnees/pouvoirs-25-12.json` (clé `g|étape|stat|points` ou `d|stat|points|adversaire|points` : essais, somme, somme des carrés, durée, égalités, lignes posées, lignes touchées ; les deux derniers valent 0 dans les séries qui ne les comptaient pas).
