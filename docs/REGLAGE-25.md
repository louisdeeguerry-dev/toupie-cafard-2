# Essai : un achat commun = le même pourcentage pour toutes les stats (28/12, branche `reglage-25`)

> **ABANDONNÉ PAR LOUIS LE 28/12** (« Oui, abandonne ») pour toutes les stats : gardé comme trace, ne plus y travailler. Seul le Coup de pouce change (POINT 1,5, prix × 0,39, branche `pouce-elan`).
Calcul seulement : aucune partie jouée. Éteint par défaut : sans `globalThis.__REGLAGE_25`, le jeu ne change pas. Base : `9689702` (142 pièces, budget 2,452272).
Refaire : `node tests/equilibrage/reglage-25.mjs [true | proche]`. `true` = 25 % partout, prix de départ ; `proche` = le pourcentage le plus proche qui tient.

## 25 % par achat commun
Prix de départ = même valeur par 💰 au même nombre d'achats. « À 180 💰 » = gain total pour 180 💰 mis dans la stat (3 lots aujourd'hui, la dépense moyenne par stat au banc).

| Stat | Gain actuel | POINT actuel → 25 % | Prix propre actuel → 25 % | 1er lot actuel → 25 % | Toupie de base → 1 achat | À 180 💰, actuel → 25 % |
|---|---|---|---|---|---|---|
| Élan | 43 % | 2,5 → 1,462 | 1 → 0,58 | 19 → 10 | 95 → 118,8 cm/s | 129 → 94 % |
| Coup de pouce | 108 % | 3,8 → 0,877 | 1 → 0,23 | 19 → 5 | 28,5 → 35,6 cm/s | 326 → 137 % |
| Précision | 75 % | 1,1 → 0,365 | 2,5 → 0,83 | 48 → 15 | zone 5 → 6,25 % | 149 → 81 % |
| Rotation | 26 % | 0,8 → 0,769 | 3 → 2,88 | 56 → 54 | 600 → 750 tr/min | 46 → 45 % |
| Tirelire | 26,5 % | 0,62 → 0,585 | 1 → 0,94 | 19 → 18 | intérêts 5 → 6,25 % | 80 → 77 % |
| Diamètre | 16 % | 1,2 → 1,827 | 1 → 1,52 | 19 → 29 | 10,6 → 13,2 cm | 49 → 61 % |
| Prime | 10 % | 0,5 → 1,218 | 1 → 2,44 | 19 → 46 | 1,50 → 1,88 💰 | 31 → 50 % |
| Lames | 9,4 % | 1,1 → 2,924 | 1 → 2,66 | 19 → 50 | × 1 → × 1,25 | 28 → 48 % |
| Poids | 8,7 % | 0,34 → 0,975 | 1 → 2,87 | 19 → 54 | 100 → 125 g | 26 → 45 % |
| Glisse | 8,2 % | 0,585 → 1,762 | 1 → 3,05 | 19 → 57 | perte 33 → 24,8 %/s | 25 → 44 % |
| Rebond | 2,7 % | 0,4 → 3,655 | 1 → 9,12 | 19 → 170 | 75 → 93,8 % gardés | 8 → 25 % |
| Équilibre | 1,6 % | 0,32 → 4,873 | 1 → 15,24 | 19 → 286 | chute à 25 → 18,8 %, + 1,9 s | 5 → 16 % |
| Perte de vitesse | 0,7 % | 0,043 → 1,462 | 1 → 34 | 19 → 636 | 22,5 → 30 s | 2 → 7 % |
| Inertie | 0,5 % | 0,0235 → 1,218 | 1 → 51,9 | 19 → 971 | 25 % de dégâts reçus en moins, + 7,5 s | 1 → 5 % |

- **La règle « même valeur par 💰 » ne garde pas l'équilibre.** Le prix monte à chaque achat de la même stat : de gros lots chers restent au début de la courbe et deviennent rentables (Prime, Lames, Poids, Glisse : + 60 à + 75 % pour la même dépense), de petits lots bon marché montent vite et rapportent moins (Élan − 27 %, Précision − 46 %, Coup de pouce − 58 %).
- Glisse, Équilibre, Perte de vitesse, Inertie : 4 achats communs à 25 % mènent à zéro (plus de frottement, plus de chute, plus d'usure, plus aucun dégât reçu). Aucun prix ne corrige cela.
- Le Nid (10 gobelins) n'a pas de lot commun : 1er lot rare = + 0,5 gobelin, soit + 5 %. Inchangé. Feu, Éclairs, Laser, Toile, Critique, Blocage, Second souffle, Tourbillon, Lames déployables, Amplification, Chance, Trèfle doré et Combo : inchangés.

## Le pourcentage le plus proche qui tient
Règle : même gain qu'aujourd'hui pour 180 💰, et 1er lot commun entre 8 et 60 💰 (le plus cher aujourd'hui : 56). Ces bornes sont mon choix.

| Stat | Prix juste à 25 % (1er lot) | Avis | % proche | POINT | Prix propre | 1er lot |
|---|---|---|---|---|---|---|
| Rotation | 2,82 (53 💰) | 25 % tient | 25 % | 0,769 | 2,82 | 53 |
| Tirelire | 0,85 (16 💰) | 25 % tient | 25 % | 0,585 | 0,85 | 15 |
| Diamètre | 2,51 (47 💰) | 25 % tient | 25 % | 1,827 | 2,51 | 48 |
| Élan | 0,27 (5 💰) | trop bas | 30 % | 1,754 | 0,43 | 9 |
| Précision | 0,19 (4 💰) | trop bas | 35 % | 0,512 | 0,43 | 9 |
| Coup de pouce | 0,02 (moins de 1 💰) | trop bas | 30 %, lié à l'Élan | 1,053 | 0,28 | 5 |
| Prime | 5,7 (107 💰) | trop haut | 18 % | 0,877 | 3,1 | 58 |
| Lames | 7,0 (130 💰) | trop haut | 16 % | 1,871 | 2,9 | 54 |
| Poids | 8,4 (157 💰) | trop haut | 15 % | 0,585 | 2,95 | 55 |
| Glisse | 9,8 (182 💰) | trop haut | 14 % | 0,995 | 2,9 | 54 |
| Rebond | 29 (546 💰) | absurde | 5 % | 0,731 | 3,2 | 60 |
| Équilibre | 49 (912 💰) | absurde | 3 % | 0,585 | 3,2 | 60 |
| Perte de vitesse | 109 (2 035 💰) | absurde | 1,4 % | 0,082 | 3,2 | 60 |
| Inertie | 166 (3 103 💰) | absurde | 0,9 % | 0,044 | 3,2 | 60 |

Coup de pouce : au même pourcentage que l'Élan, il perd de la force quoi qu'on fasse avec le prix (à 180 💰 : 326 % → environ 140 %). C'est le sens de la demande de Louis, mais la stat risque d'être peu achetée : à mesurer.

## Pourquoi la Perte de vitesse est à 4,05 avec 0,7 %
Le pourcentage affiché ne dit pas la force en duel.
- La toupie tombe après avoir perdu 75 points de rotation sur 100. L'usure en prend 3,33 par seconde, tout le temps ; un achat en retire 0,7 %, soit 0,37 point sur 15 s de duel.
- Un achat de Poids ajoute 8,7 % de poids, mais le poids n'est qu'un quart du coup : + 2,2 % de dégâts. Si les coups font les 25 autres points, cela fait 0,54 point. Lames : 0,59. **Même ordre de grandeur** (durée de 15 s supposée, non mesurée).
- Entre deux toupies proches, ces petites marges décident : 10 points d'Endurance gagnent 66 % des duels (300 duels en vraie physique, 26/12, docs/EQUILIBRE-ENDURANCE.md ; formule des dégâts identique ou non depuis : non vérifié).
- Contrôle au banc : une stat qui ne rapporte presque rien (Chance, 5,12 ± 0,1 le matin) finit une place plus bas que la Perte de vitesse (4,02). Elle sert donc vraiment.
Conclusion : son prix est juste pour ce qu'elle fait. À 25 %, un achat vaudrait 34 achats d'aujourd'hui.

## Les pièces
**Baisser POINT et prix ensemble ne change rien à l'effet des pièces** : la pièce reçoit plus de points, chacun vaut moins. Vérifié à 25 % sur les 14 stats, au pire comme au meilleur assemblage (écart sous 1 %) :

| Stat | Points des pièces au mieux, actuel → 25 % | Pire assemblage | Meilleur assemblage |
|---|---|---|---|
| Coup de pouce | 22,7 → 98,5 | × 0,01 | × 9,2 |
| Élan | 22,6 → 38,9 | × 0,15 | × 4,2 |
| Précision | 7,7 → 23,2 | × 0,01 | × 2,9 |
| Tirelire | 20,4 → 21,7 | × 0,65 | × 2,8 |
| Diamètre | 12 → 7,9 | × 0,58 | × 1,66 |
| Rotation | 6,5 → 6,8 | × 0,01 | × 1,57 |
| Prime | 16,7 → 6,9 | × 0,50 | × 1,57 |
| Poids | 18,7 → 6,5 | × 0,35 | × 1,54 |
| Rebond | 32,5 → 3,6 | × 0,77 | × 1,30 |
| Lames | 9 → 3,4 | × 0,28 | × 1,28 |
| Glisse (perte) | 23,9 → 7,8 | × 1,11 | × 0,35 |
| Équilibre (seuil de chute) | 22 → 1,4 | × 1,20 | × 0,88 |
| Perte de vitesse | 27,3 → 0,8 | × 1,08 | × 0,93 |
| Inertie (dégâts reçus) | 26,6 → 0,5 | × 1,05 | × 0,96 |

Avec `proche`, l'effet des pièces bouge, car prix et POINT ne varient plus du même rapport : Élan × 4,6, Précision × 4,9, Coup de pouce × 9, Tirelire × 2,8 ; Diamètre × 1,39, Poids × 1,35, Prime × 1,34, Lames × 1,17.

**× 1,5 au maximum demande donc une règle de plus** (à décider par Louis, non codée) : un plafond de bonus par pièce et par stat, la pièce perdant autant de malus pour rester équilibrée. À 25 % par achat, le plafond serait de 1,2 point (Élan), 1,5 (Coup de pouce, Précision, Glisse), 1,67 (Tirelire). Il toucherait 36 pièces sur 142 ; la plus forte garderait 13 % de son bonus d'Élan, 5 % de son Coup de pouce, 22 % de sa Précision et de sa Tirelire. Les pièces de ces quatre stats deviendraient presque neutres.

## Reste à faire si Louis valide
- Une vraie mesure (banc, 22 montages, nouvelles pièces) : aucun de ces prix n'est mesuré.
- Les augmentes gardent leur effet dans l'essai (vérifié sur Escargot blindé et Kamikaze), mais leurs textes « +1 point » ne sont pas adaptés, ni les textes d'aide, ni STATS.xlsx.

## 28/12, suite : décisions de Louis
- **Coups plus forts (× 1,5 ou × 2) avec une usure plus lente : refusé**, « on reste sur les coups de base ». Risque : faire tomber une toupie en un seul coup. Aucun duel mesuré.
- **25 % pour toutes les stats : en pause.** Rien de plus n'est fait.
- **Coup de pouce seul** : préparé, éteint (`globalThis.__REGLAGE_25 = 'pouce'`).

| Coup de pouce | avant | après |
|---|---|---|
| POINT | 3,8 | 1,5 |
| un achat commun | + 30,9 cm/s (+ 108 %) | + 12,2 cm/s (+ 42,8 %, comme l'Élan) |
| lots 1 / 2 / 3 / 4 | 19 / 54 / 105 / 172 💰 | 8 / 21 / 41 / 67 💰 |
| gain pour 180 💰 | + 93 cm/s | + 54 cm/s |
| place | 3,95 (mesurée, 1 872 parties) | 4,25 à 4,4 (ESTIMÉE) |

Estimation : ses acheteurs y mettent 26 % de leur argent, environ 177 💰. Il garde 58 % de son gain en cm/s, 66 % dans le modèle des duels, 72 % contre les gobelins ; la place est ramenée d'autant vers 5,06, celle de la Récolte dorée, qui sert de repère d'une stat presque inutile au combat (hypothèse). Élan : 4,31 dans les mêmes parties.
Pièces : même effet à 1,2 % près, bonus et malus toujours égaux en valeur (13 pièces) ; les effets des autres stats bougent de 0,2 % au plus.
