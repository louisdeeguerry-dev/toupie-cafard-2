# Stats d'attaque égalisées (25/12, branche `equilibre-attaque`, pas en ligne)

**Conclusion : cinq stats réglées dans la table POINT. Laser, Lames, Feu, Critique, Bobine Tesla et Toile finissent maintenant entre la place 3,4 et 4,3 (avant : de 1,0 à 5,9), avec le nouveau mélange de gobelins. La Rotation, réglée ensuite (section plus bas), les rejoint : place 4,1. Reste en retrait : Tourbillon (POINT ne peut rien), décision à prendre.**

Le Laser n'était pas « faible contre les gobelins et fort en duel » : il était faible aux deux. Les 77 % de duels écrits dans bots.js venaient du modèle des bots, faux depuis les règles de combat du 19/12.

## Ce qui bouge

| Stat | POINT avant | POINT après | | place avant | place après | incertitude |
|---|---|---|---|---|---|---|
| Laser | 0,0685 | **0,18** | × 2,6 | 5,8 | 3,6 | ± 0,4 |
| Lames | 0,668 | **2,1** | × 3,1 | 5,9 | 4,0 | ± 0,4 |
| Feu | 0,27 | **1,1** | × 4,1 | 5,9 | 3,4 | ± 0,5 |
| Bobine Tesla | 0,618 | **0,18** | ÷ 3,4 | 1,0 | 3,9 | ± 0,5 |
| Toile | 1,59 | **0,9** | ÷ 1,8 | 2,4 | 4,3 | ± 0,5 |
| Critique (référence) | 0,945 | 0,945 | | 3,6 | 3,7 | ± 0,4 |
| Tourbillon | 0,07 | 0,07 | | 5,2 | 6,0 | ± 0,3 |
| Rotation (« Puissance »), avant son réglage | 0,2 | 0,2 | | 6,2 | 7,0 | ± 0,2 |

Place moyenne sur 8 (plus petit = mieux) quand 8 joueurs prennent chacun UNE stat. La moitié de leur argent va dans cette stat, l'autre dans des stats de tenue (**hypothèse** : ces points valent pareil pour tous). Parties simulées à partir des mesures de physique. Incertitude = 2 écarts-types sur 20 séries où chaque mesure est retirée dans sa marge. « Avant » : ancien mélange de gobelins ; « après » : le nouveau. Toile (4,3) contre Feu (3,4) : à la limite de l'incertitude, donc pas retouché.

## Gobelins et argent par lancer, nouveau mélange (POINT après)

Refait le 25/12 aux étapes 3 et 5 (~580 essais par case, erreur type : écrasés ± 0,06, argent ± 0,18). L'étape 1 n'a pas changé. Avec ce mélange, la Tesla à 0,16 finissait 0,7 place derrière le Critique : passée à 0,18. Ses lignes sont interpolées à 0,18 (— : au-delà des mesures).

| Stat | points | écrasés ét. 1 | ét. 3 | ét. 5 | argent ét. 1 | ét. 3 | ét. 5 |
|---|---|---|---|---|---|---|---|
| Aucun point | 0 | 3,6 | 2,9 | 2,1 | 5,5 | 5,1 | 5,1 |
| Laser | 5 | 3,5 | 3,0 | 2,2 | 5,3 | 5,2 | 5,4 |
|  | 10 | 4,1 | 3,0 | 2,4 | 6,2 | 5,4 | 6,0 |
|  | 20 | 4,5 | 3,5 | 2,6 | 6,9 | 6,1 | 6,4 |
| Lames | 5 | 3,5 | 2,9 | 2,0 | 5,5 | 5,2 | 5,0 |
|  | 10 | 3,6 | 2,9 | 2,2 | 5,5 | 5,2 | 5,5 |
|  | 20 | 3,8 | 3,1 | 2,6 | 5,8 | 5,7 | 6,8 |
| Critique | 5 | 3,7 | 2,9 | 2,2 | 5,7 | 5,3 | 5,6 |
|  | 10 | 3,7 | 3,2 | 2,4 | 5,7 | 5,8 | 6,1 |
|  | 20 | 3,7 | 3,3 | 2,8 | 5,7 | 6,3 | 7,5 |
| Feu | 5 | 3,8 | 3,1 | 2,2 | 5,9 | 5,4 | 5,4 |
|  | 10 | 3,9 | 3,1 | 2,4 | 6,1 | 5,6 | 6,3 |
|  | 20 | 4,2 | 3,4 | 2,8 | 6,5 | 6,1 | 7,2 |
| Bobine Tesla | 5 | 3,6 | 2,9 | 2,1 | 5,6 | 5,1 | 5,2 |
|  | 10 | 3,7 | 3,0 | 2,2 | 5,7 | 5,3 | 5,5 |
|  | 20 | — | — | — | — | — | — |
| Toile | 5 | 3,7 | 2,9 | 2,1 | 5,6 | 5,1 | 5,2 |
|  | 10 | 3,6 | 2,9 | 2,0 | 5,6 | 5,2 | 5,0 |
|  | 20 | 3,5 | 2,8 | 2,0 | 5,4 | 4,9 | 5,0 |
| Tourbillon | 5 | 4,1 | 3,5 | 2,5 | 6,4 | 6,3 | 6,4 |
|  | 10 | 4,5 | 3,7 | 2,9 | 6,9 | 6,9 | 7,5 |
|  | 20 | 4,7 | 4,1 | 3,3 | 7,3 | 7,8 | 8,8 |
| Rotation | 5 | 3,6 | 2,8 | 2,1 | 5,5 | 5,0 | 5,0 |
|  | 10 | 3,6 | 3,0 | 2,1 | 5,6 | 5,3 | 5,0 |
|  | 20 | 3,6 | 2,9 | 2,2 | 5,5 | 5,1 | 5,3 |

## Vraie physique, à 5, 10 et 20 points (avant → après), ANCIEN mélange, Tesla à 0,16

Les duels ne dépendent pas des gobelins : toujours valables. Tesla à 0,18 et 10 points : environ 57 % (interpolé).

Toupie de départ + points d'une seule stat. Duels : moyenne contre 4 adversaires fixes. ~400 à 550 essais par case, erreur type : duels ± 1,3 point, écrasés ± 0,08, argent ± 0,16. Sans aucun point : 3,6 / 2,3 écrasés, 5,5 / 4,7 d'argent par lancer (étapes 1 / 5).

| Stat | points | duels gagnés | gobelins écrasés ét. 1 | ét. 5 | argent ét. 1 | ét. 5 |
|---|---|---|---|---|---|---|
| Laser | 5 | 32 → 41 % | 3,5 → 3,5 | 2,4 → 2,5 | 5,4 → 5,3 | 4,8 → 4,8 |
|  | 10 | 40 → 55 % | 3,7 → 4,1 | 2,4 → 2,7 | 5,7 → 6,2 | 4,7 → 5,5 |
|  | 20 | 50 → 65 % | 3,7 → 4,5 | 2,5 → 2,9 | 5,7 → 6,9 | 5,0 → 6,0 |
| Lames | 5 | 32 → 42 % | 3,6 → 3,5 | 2,5 → 2,4 | 5,6 → 5,5 | 4,9 → 4,9 |
|  | 10 | 37 → 57 % | 3,7 → 3,6 | 2,3 → 2,7 | 5,7 → 5,5 | 4,6 → 5,4 |
|  | 20 | 47 → 68 % | 3,6 → 3,8 | 2,4 → 2,8 | 5,6 → 5,8 | 4,8 → 5,8 |
| Critique | 5 | 42 % | 3,7 | 2,6 | 5,7 | 5,2 |
|  | 10 | 52 % | 3,7 | 2,6 | 5,7 | 5,4 |
|  | 20 | 66 % | 3,7 | 3,0 | 5,7 | 6,6 |
| Feu | 5 | 33 → 42 % | 3,7 → 3,8 | 2,4 → 2,5 | 5,7 → 5,9 | 4,6 → 5,0 |
|  | 10 | 36 → 46 % | 3,7 → 3,9 | 2,5 → 2,8 | 5,7 → 6,1 | 5,0 → 5,8 |
|  | 20 | 40 → 56 % | 3,7 → 4,2 | 2,5 → 3,0 | 5,8 → 6,5 | 5,1 → 6,2 |
| Bobine Tesla | 5 | 75 → 41 % | 3,6 → 3,6 | 2,8 → 2,4 | 5,6 → 5,6 | 6,1 → 4,7 |
|  | 10 | 94 → 54 % | 5,1 → 3,7 | 3,5 → 2,5 | 7,9 → 5,7 | 7,2 → 5,0 |
|  | 20 | 100 → 75 % | 5,3 → 3,7 | 4,1 → 2,9 | 8,1 → 5,7 | 8,9 → 6,2 |
| Toile | 5 | 56 → 44 % | 3,6 → 3,7 | 2,4 → 2,4 | 5,6 → 5,6 | 4,7 → 4,9 |
|  | 10 | 70 → 56 % | 3,5 → 3,6 | 2,4 → 2,5 | 5,4 → 5,6 | 4,8 → 5,1 |
|  | 20 | 80 → 72 % | 3,6 → 3,5 | 2,4 → 2,4 | 5,6 → 5,4 | 4,7 → 4,8 |
| Tourbillon | 5 | 27 % | 4,1 | 3,1 | 6,4 | 6,3 |
|  | 10 | 27 % | 4,5 | 3,3 | 6,9 | 6,9 |
|  | 20 | 27 % | 4,7 | 3,7 | 7,3 | 8,0 |
| Rotation | 5 | 32 % | 3,6 | 2,4 | 5,5 | 4,8 |
|  | 10 | 35 % | 3,6 | 2,5 | 5,6 | 5,0 |
|  | 20 | 43 % | 3,6 | 2,5 | 5,5 | 4,9 |

## La stat non réglée : Tourbillon

- **Tourbillon** : 27 % de duels à toutes les doses, mais le plus d'argent. En × 2,7 il atteignait la même place que les autres (ancien mélange), avec 60 % d'argent de gobelins en plus (973 contre ~600 par partie) : l'argent s'emballe. Solutions : 1) lui donner un effet en duel (constante `CHOC.tornadeToupie`), 2) le garder comme stat d'argent, hors comparaison.
## Rotation réglée ensuite (25/12, branche `equilibre-rotation`)

**POINT.puissance 0,2 → 0,8** : 1 point = +52 tr/min (avant : +13). Le nouveau POINT est posé avant le budget des pièces : 21 pièces sont recalculées, aucune de départ, et leurs malus de Rotation gardent le même effet (environ −19 tr/min).

| 8 spécialistes, place moyenne | Avant | Après (± 0,5) |
|---|---|---|
| Laser | 3,7 | 4,1 |
| Lames | 4,1 | 4,3 |
| Critique | 3,7 | 4,1 |
| Feu | 3,4 | 4,0 |
| Tesla | 3,9 | 4,3 |
| Toile | 4,3 | 4,7 |
| Tourbillon | 6,1 | 6,4 |
| **Rotation** | **7,0** | **4,1** |

- **Duels** (vraie physique, Rotation seule, 5 / 10 / 20 points) : 31,5 / 35 / 43 % → 44 / 55,5 / 67 % (Critique : 42 / 52 / 66 %). Durée des duels de stratégies : 18,96 → 18,45 s.
- **Gobelins** (étape 5, 20 points) : 2,2 → 3,0 écrasés par lancer ; presque rien à l'étape 1.
- **Stratégies, duels gagnés** : Hydre 90,3 → 90,7 %, Marathonien 83,1 → 80,8 % (relevé, non corrigé).
- **Bots** : leur modèle de gobelins croyait que les tours rapportent beaucoup plus de gobelins qu'en vrai (l'argent du tournoi montait à tort de 19 à 48 %). Poids des tours recalé au-delà de 600 tr/min : 1,27 → 0,34, erreur 1,29 → 0,28 gobelin par lancer (0,27 avant le réglage). Poids de duel inchangés : écart avec la physique 6,3 → 6,5 points.
- **Limites** : sous 600 tr/min le modèle n'est pas recalé ; il sous-estime l'Hydre (2,1 gobelins par lancer contre 4,4 en vrai), et ses dépenses passent de 190 à 273 en tournoi alors que la physique ne bouge pas (4,37 → 4,42). À l'étape 1, il surestime une Rotation seule de 20 points (5,4 contre 3,7).
- **Points donnés par des augmentes et mises** (moteur, canon de verre, série, adrénaline, surpuissance, kamikaze, croissance…) : même nombre de points, donc effet × 4. Non corrigé.
- **Stats de tenue** : très inégales entre elles (12 spécialistes, places de 1,2 pour Équilibre à 11,3 pour Glisse). La Rotation est donc calée sur les stats d'attaque.

## Tourbillon : un peu plus fort sur les gobelins (25/12, branche `equilibre-tourbillon-gobelins`)
Louis : « un tout petit peu plus fort, mais pas plus loin ». `CHOC.tornadeCafard` = 1,2 (physics.js), hors table POINT : POINT.tornade aurait aussi changé la portée et le duel. Ancien : `__TORNADE_CAFARD_AVANT_25_12`.

Gobelin déjà dans le tourbillon qui marche pile à l'opposé, part touchée par la toupie (vraie physique, `tests/equilibrage/fuite.js`, environ 2 550 essais par case au début du lancer, 670 à la fin) :

| | force 1 (avant) | 1,2 (retenu) | 1,35 | 1,5 |
|---|---|---|---|---|
| normal, 5 points, début / fin | 38 / 16 % | 38 / 16 % | 41 / 17 % | 42 / 16 % |
| normal, 10 points | 53 / 26 % | 63 / 37 % | 68 / 44 % | 71 / 53 % |
| normal, 20 points | 82 / 65 % | 87 / 67 % | 92 / 69 % | 96 / 70 % |
| coureur, 10 points | 16 / 1 % | 21 / 1 % | 24 / 1 % | 25 / 2 % |
| coureur, 20 points | 34 / 2 % | 46 / 2 % | 58 / 6 % | 67 / 11 % |

« Début » et « fin » = du lancer (rotation à 75-95 % puis 35-55 %) : la marche des gobelins ne dépend pas de l'étape.
Lancers complets (1 550 par case, 11 cas) : 3,82 → 3,89 gobelins tués en moyenne. Spécialiste : 671 ± 26 → 729 ± 24 💰 par partie, place 6,4 → 6,2 sur 8, duels 38 → 40 % (marges qui se recouvrent). Avec 1,35 et 1,5, sur moins de lancers : 767 et 847 💰.
Portée au bord inchangée : 5,64 / 5,88 / 6,36 cm à 5 / 10 / 20 points. Duel à toupies identiques : 200 duels sur 200 strictement pareils. Le petit gain en duel du spécialiste vient des points achetés avec l'argent en plus.

## Conséquences à connaître

- **Pièces** : elles gardent leurs points, donc leur effet suit la table. Celles qui ont un malus de Lames le paient 3 fois plus (pire assemblage niveau 5 : dégâts × 0,22 au lieu de × 0,75) ; la Couronne bobinée (Tesla) perd les trois quarts de son éclair.
- **Bots** : POIDS_DUEL entièrement recalé sur 720 duels entre stratégies complètes (2 850 essais chacun). Écart avec la physique : 48 points avant, 6 après ; 7 sur des achats jamais vus par le réglage (mais mêmes pièces). Le modèle des gobelins ignore toujours Laser, Feu, Tesla et Toile.
- **Déséquilibre découvert, non corrigé** : en vraie physique (nouveaux POINT), la stratégie Hydre gagne 87 à 93 % de ses duels et Marathonien 83 à 84 %. L'ancien modèle donnait 3 % à l'Hydre et le cachait. Avec les anciens POINT : non mesuré.
- **STATS.xlsx** : refait, 175 cas vérifiés contre stats.js, 0 écart, nouvel onglet « Attaque 25-12 ». Structure du fichier contrôlée, mais pas ouvert dans Excel (absent du PC).

## Refaire, revenir en arrière

`tests/equilibrage/phys-attaque.js` (mesures), `places-attaque.mjs` (places), `recaler-duel-bots.mjs` (bots), données dans `donnees/*-25-12.json` (`attaque-apres-melange` = la dernière, Tesla mesurée à 0,16 : lancer places-attaque avec `MULT='{"arc":1.125}'`). Ancien réglage complet : `globalThis.__ATTAQUE_AVANT_25_12 = true`. Rotation seule : `globalThis.__ROTATION_AVANT_25_12 = true` (POINT, pièces et bots) ; données `rotation-25-12.json` et `attaque-rotation-25-12.json`, celles-ci avec `MULT='{"arc":1.125,"puissance":4}'`.

## 26/12 : Traînée de feu à dégâts fixes (Louis, branche `feu-fixe`)

Règle : dégâts FIXES par seconde et par passage, **6 PV** à un gobelin et **8 % de la rotation de départ** à une toupie (`FEU_FIXE`, stats.js). Les points n'allongent que la durée :
`POINT.feu` 1,1 → **0,2**, soit 0,2 s par point (5 points : 1 s ; 10 : 2 s ; 20 : 4 s ; 0 : pas de flammes). Pas de durée de base : une fraction de point donnerait sinon tous les dégâts.
Un passage = une suite de flammes numérotées à la suite (physics.js, `passagesDeFeu`). Un aller-retour qui ne sort pas de la zone de la cible compte pour UN passage.

Preuves (cible immobile) : 1 / 2 / 3 passages = 8 / 16 / 24 % par seconde et 6 / 12 / 18 PV par seconde, que ce soit la même toupie ou plusieurs, avec 5 à 20 points de Feu, 10 de Lames, 20 de Critique, −1 à +10 de Diamètre.
Avant, 1 passage à 10 points faisait déjà plusieurs fois les dégâts d'une flamme, et montait avec Feu, Lames et Diamètre.

| points | duels gagnés, avant → après | Critique | écrasés ét. 1 / 3 / 5, après | Critique | argent ét. 1 / 3 / 5, après | Critique |
|---|---|---|---|---|---|---|
| 5 | 40 → 36 % | 41 % | 3,7 / 3,0 / 2,2 | 3,7 / 3,0 / 2,3 | 5,7 / 5,2 / 5,4 | 5,7 / 5,4 / 5,7 |
| 10 | 47 → 53 % | 51 % | 4,0 / 3,1 / 2,5 | 3,6 / 3,1 / 2,4 | 6,3 / 5,6 / 6,5 | 5,6 / 5,8 / 6,1 |
| 20 | 55 → 76 % | 66 % | 4,6 / 3,7 / 3,4 | 3,7 / 3,3 / 2,7 | 7,1 / 6,8 / 8,8 | 5,7 / 6,4 / 7,2 |

900 essais par case (avant : 400). Place des spécialistes (places-attaque.mjs, 8 joueurs) : Feu 3,6 → **3,5** ; Critique 4,0, Laser 4,1, Rotation 4,1, Tesla 4,3, Lames 4,5, Toile 4,8, Tourbillon 6,7. Incertitude ± 0,5.
Forme nouvelle : plus faible au début, plus fort à 20 points, car des flammes qui durent se cumulent. À surveiller : l'argent d'un gros investissement (étape 5, 20 points : 8,8 contre 7,2 au Critique).
Bots : la force en duel suit la durée (`FEU_DUREE_DUEL`, bots.js), aucun poids de POIDS_DUEL ne bouge. Leur modèle des gobelins ignore toujours le Feu (comme Laser, Tesla et Toile).
Refaire : `tests/equilibrage/feu.mjs` ; données `donnees/feu-fixe-26-12.json`. Ancienne règle : `globalThis.__FEU_AVANT_26_12 = true`.

## 26/12 : toile proportionnelle aux dégâts, réduite par le poids et l'Inertie (Louis, branche `toile-pieges`)

Règle (`freiner`, physics.js) : F = force de Toile × Lames du lanceur × part reçue (Inertie) ÷ (poids ÷ 100 g). La vitesse est divisée par (1 + 0,03 × F) et la rotation baisse de 1,3 % × F.
Deux fois plus de force = deux fois plus de ralentissement ; la vitesse ne peut pas atteindre zéro, sans plafond. Une perte en ligne droite « vitesse × (1 − c × F) » a été écartée : elle arrête net une toupie dès que c × F atteint 1.
`POINT.toile` reste à 0,9 : le niveau en duel n'a pas bougé.

Une toile prise, en vraie physique, vitesse / rotation (points de % de la rotation de départ), avant → après :

| lanceur | cible légère (−5 Poids) | normale | lourde (+10 Poids) |
|---|---|---|---|
| Toile 5 | −17 / −1,6 → −4 / −2,0 | −15 / −1,6 → −3 / −1,6 | −13 / −1,6 → −2 / −1,1 |
| Toile 10 | −21 / −3,1 → −8 / −4,0 | −20 / −3,1 → −7 / −3,1 | −18 / −3,1 → −5 / −2,2 |
| Toile 20 + Lames 10 | −24 / −6,3 → −23 / −12,8 | −23 / −6,3 → −19 / −10 | −22 / −6,3 → −14 / −7,0 |
| Toile 40 + Lames 30 (extrême) | −26 / −12,5 → −51 / −44,9 | −25 / −12,5 → −45 / −35 | −24 / −12,5 → −36 / −24,3 |

Duels gagnés contre le panel (240 essais avant, 900 après) à 5 / 10 / 20 points : 42 / 57 / 70 → 42 / 58 / 72 % (Critique 41 / 51 / 66). Place du spécialiste : 4,8 → 4,85 (Critique 4,1).
Une toupie lance environ 2 toiles par duel et en place 0,6 : l'ancienne toile n'arrêtait donc jamais (−26 % au pire). L'arrêt net que Louis a vu vient des pièges des gobelins.
À surveiller : Toile et Lames se multiplient ; à l'extrême, trois toiles prises font tomber la toupie.
Bots : grandeur `toile` × Lames, poids inchangés ; modèle contre mesure à 5 / 10 / 20 points : 0,11 / 0,23 / 0,45 contre 0,10 / 0,26 / 0,41 ; Toile 10 + Lames 10 : 0,57 contre 0,55.
Refaire : `tests/equilibrage/feu.mjs … toile` ; données `donnees/toile-26-12.json`. Ancienne règle : `globalThis.__TOILE_AVANT_26_12 = true`.

## 26/12 : pièges des gobelins, un coup de frein par entrée (Louis, branche `toile-pieges`)

Avant, le frein agissait tant que la toupie était dedans : elle s'arrêtait dans le piège et perdait 12 % de sa rotation par seconde, jusqu'à ce que le piège disparaisse.
Maintenant, même formule que la toile avec une force de 1, une seule fois à chaque entrée : vitesse ÷ (1 + 0,25 × f), rotation −2 % × f, f = part reçue (Inertie) ÷ (poids ÷ 100 g).

Lancer fort, vitesse / rotation (points de %) après 1,2 s, avant → après :

| course | légère (−5 Poids) | normale | lourde (+10 Poids) | pire (−6 Poids, −8 Inertie) |
|---|---|---|---|---|
| 1 piège | −100 / −12,5 → −24 / −2,6 | −100 / −12,5 → −20 / −2,0 | −75 / −3,9 → −15 / −1,4 | −100 / −12,5 → −26 / −2,8 |
| 2 pièges | −100 / −12,5 → −43 / −5,1 | −100 / −12,5 → −36 / −4,0 | −99 / −12,1 → −27 / −2,8 | −100 / −12,5 → −45 / −5,6 |

Avec un lancer mou (40 %), les pertes d'après sont les mêmes. Contre 10 gobelins (1 000 lancers par case), rien ne bouge au-delà du hasard : toupie sans points à l'étape 5, 2,14 → 2,10 écrasés et 5,3 → 5,2 d'argent ; avec 10 Poids, 2,12 → 2,22.
Le modèle des bots contre les gobelins reste donc inchangé. Refaire : `tests/equilibrage/feu.mjs … pieges`. Ancienne règle : `globalThis.__PIEGES_AVANT_26_12 = true`.

## 26/12 : Traînée de feu proportionnelle (Louis, branche `feu-proportionnel`)
Règle : dégâts d'une flamme = référence × (poids ÷ 100 g) × (rotation au moment de la pose ÷ 600 tr/min) × Lames, linéaire dans chacun, pour la toupie qui POSE.
Un passage compte la force de ses flammes ; deux passages = la somme. Les points de Feu n'allongent que la durée. Une flamme tous les 3 cm (inchangé).
Réglage : référence 8 PV/s et 11 %/s (`FEU_REF`, stats.js), `POINT.feu` 0,2 → 0,19. En jeu, la toupie de départ pose des flammes à 0,94 de force en moyenne.
Vraie physique, 900 essais par mesure (toupie de départ) :

| Points de Feu | Duels gagnés avant → après | Gobelins écrasés étape 1 / 3 / 5, avant → après |
|---|---|---|
| 5 | 36 → 37 % | 3,72 / 2,95 / 2,17 → 3,72 / 2,96 / 2,16 |
| 10 | 53 → 52 % | 4,04 / 3,10 / 2,53 → 3,98 / 3,29 / 2,53 |
| 20 | 76 → 75 % | 4,55 / 3,71 / 3,36 → 4,48 / 3,81 / 3,27 |

Duels gagnés à 5 / 10 / 20 points (300 essais ; ligne « moyenne » : 900 pour Feu et Critique, 300 pour Laser) :

| Toupie | Feu | Critique | Laser |
|---|---|---|---|
| légère (Poids −5) | 26 / 45 / 72 | 31 / 44 / 59 | 29 / 51 / 63 |
| moyenne | 37 / 52 / 75 | 41 / 51 / 66 | 41 / 58 / 66 |
| lourde (Poids +10) | 72 / 80 / 94 | 66 / 68 / 73 | 76 / 86 / 88 |
| Poids, Lames et Rotation +10 (10 points de la stat) | 87 | 75 | 95 |

Place moyenne du spécialiste : Feu 3,93, Critique 4,03, Laser 4,02 (avant : Feu 3,50, Critique 4,04). Très sensible : 0,17 s par point donne 5,40 (à 12 %/s).
Terrain en 5 s : Élan −5 = 28 flammes, 0 = 51, +10 = 83, +20 = 102. Dégâts fixes : `globalThis.__FEU_FIXE_26_12 = true`.
Refaire : `node tests/equilibrage/feu.mjs <playwright-core> preuves | terrain | mesures …`. Données : `donnees/feu-proportionnel-26-12.json`.
