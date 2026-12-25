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
- **Points donnés par des augmentes** (moteur, canon de verre, série, adrénaline, surpuissance, kamikaze, croissance…) : même nombre de points, donc effet × 4. Mesuré ensuite : aucune trop forte (section « Augmentes de Rotation »). La Mise ne donne que de l'argent, pas de Rotation.
- **Stats de tenue** : très inégales entre elles (12 spécialistes, places de 1,2 pour Équilibre à 11,3 pour Glisse). La Rotation est donc calée sur les stats d'attaque.

## Augmentes de Rotation : mesure avant / après (25/12, rien changé)

**Aucune ne devient trop forte.** Canon de verre, Adrénaline et Kamikaze étaient nuisibles, elles deviennent à peu près neutres.

Même toupie avec l'augmente contre la même sans, vraie physique, étape 8, environ 1 240 duels par case (± 3 points), % gagnés avant → après :

| Rareté | Augmente | Artilleur | Forteresse | Marathonien | Hydre |
|---|---|---|---|---|---|
| Argent | Moteur | 50 → 53 | 50 → 53 | 49 → 52 | 44 → 45 |
| Argent | Canon de verre | 43 → 52 | 25 → 37 | 39 → 49 | 34 → 38 |
| Argent | *Escargot (repère, sans Rotation)* | 57 → 56 | 66 → 75 | 63 → 58 | 55 → 59 |
| Or | Atelier | 53 → 57 | 53 → 56 | 55 → 58 | 46 → 48 |
| Or | Série (une fois obtenue) | 51 → 60 | 50 → 57 | 53 → 61 | 45 → 46 |
| Or | Croissance (après 4 duels) | 49 → 57 | 50 → 54 | 49 → 56 | 44 → 46 |
| Or | Adrénaline | 42 → 51 | 29 → 39 | 42 → 54 | 36 → 39 |
| Prisme | Surpuissance | 57 → 65 | 55 → 61 | 57 → 61 | 46 → 45 |
| Prisme | Croissance folle (après 4 duels) | 58 → 66 | 54 → 63 | 59 → 64 | 45 → 49 |
| Prisme | Kamikaze | 45 → 58 | 29 → 42 | 42 → 53 | 34 → 41 |
| Prisme | *Pièces parfaites (repère, sans Rotation)* | 68 → 66 | 80 → 69 | 66 → 62 | 54 → 54 |

- **Tournoi, augmentes tirées au hasard** (48 000 parties avant, 48 000 après ; moyenne 4,39) : Surpuissance 4,36 → 4,31, Atelier 4,34 → 4,35, Moteur 4,41 → 4,37, Série 4,38 → 4,39, Croissance 4,40 → 4,39, Croissance folle 4,39 → 4,42, Adrénaline 4,56 → 4,49, Kamikaze 4,57 → 4,50, Canon de verre 4,54 → 4,50 (± 0,03 à 0,05). Les meilleures restent sans Rotation : Phénix 3,64, Immortel 4,21.
- **Hydre** : en physique, ces augmentes lui apportent 0 à 7 points. En tournoi, sa place moyenne passe de 1,61 à 1,44 toutes augmentes confondues ; avec la Mise, de 1,38 à 1,21, soit le même écart qu'avant (0,23 place). Le problème est l'Hydre elle-même, pas ces augmentes.

## Tourbillon : propositions avec frein (REFUSÉES par Louis le 25/12 : jamais de frein)

**La table POINT seule ne peut pas le régler** : en duel il gagne 27 à 29 % à toutes les doses, et attirer plus fort l'adversaire le fait perdre davantage (attraction × 10 : 26 % ; × 30 : 22 %). Il lui faut un effet de duel : **le vent freine la rotation de la toupie adverse** quand elle est dans la portée, plus fort de près. C'est une nouvelle règle de physique, **hors table POINT**. Elle ne touche pas les gobelins.

- **Proposition 1** : frein de 0,35, POINT inchangé (0,07).
- **Proposition 2** : frein de 1,2, et POINT.tornade divisé par 2 (0,07 → 0,035).

| Spécialiste Tourbillon | Aujourd'hui | Proposition 1 | Proposition 2 |
|---|---|---|---|
| Place moyenne sur 8 (les autres : 4,2 à 5,1 après) | 6,4 ± 0,3 | 4,0 ± 0,3 | 4,1 ± 0,7 |
| Duels gagnés dans la partie | 38 % | 53 % | 53 % |
| Argent des gobelins par partie (les autres : 560 à 690) | 682 ± 37 | 845 ± 41 | 728 ± 69 |
| Duels gagnés, stat seule, 5 / 10 / 20 points | 27 / 27 / 27 % | 34 / 43 / 55 % | 40 / 52 / 68 % |
| Durée d'un duel, 10 points | 19,67 s | 19,63 s | 19,51 s |

Repères à 5 / 10 / 20 points : Critique 42 / 52 / 66 %, Rotation 44 / 55,5 / 67 %.

- **Argent** : la proposition 1 ne change pas ce que rapporte un lancer, mais le total par partie monte de 24 %, au-dessus de toutes les autres stats. La proposition 2 baisse le gain par lancer (étape 5, 10 points : 7,5 → 6,4) et le total reste à + 7 %, dans la marge d'erreur.
- **Conseil : proposition 2.** Même place, mais l'argent ne s'emballe pas.
- **Ferme à gobelins** (stratégie complète, 3 et 4,5 points de Tourbillon, étape 8, environ 150 duels par adversaire) : duels 51,8 et 62,6 % aujourd'hui, 55,5 et 63,4 % avec la proposition 2 ; or par lancer 18,7 → 17,5 et 25,6 → 21,8.
- **Limites** : places calculées par un modèle nourri de vrais duels, ± = 2 écarts-types entre séries de 1 000 parties. Les valeurs de la proposition 2 viennent de la même force obtenue avec moitié moins de points ; la division du POINT elle-même n'a été jouée que sur la Ferme. Tournoi des bots non fait. Appliquer demanderait de recaler les bots et de changer l'aide et STATS.xlsx.
- **Refaire** : dans la branche duel de `physics.js`, après l'attraction : `o.rotation -= o.rotationMax * FREIN * s.tornade * ratio * (1 - Math.max(0, bord) / portee) * dt`.

## Tourbillon : l'élan volé (idée de Louis, 25/12, mesurée, RIEN appliqué)

**Principe** : la vitesse que l'aspiration donne à l'adversaire ne renforce plus son coup ; elle renforce celui de la toupie qui attire. Hors table POINT (physique du duel), gobelins non touchés.

- **Constat** : un coup dépend bien de la vitesse du frappeur, mais pour un quart environ (vitesse, rotation, poids, Lames). Aujourd'hui l'adversaire ne gagne que 0,002 m/s sur 0,46 avant un choc : l'aspiration est presque nulle en duel (10 points : 27,8 % ; 0 point : 28,3 %).
- **Le transfert seul ne suffit pas** : à la force actuelle 27,4 %, aspiration × 30 : 26,6 %. Il faut aussi que l'élan volé compte plusieurs fois dans le coup.
- **Réglage A** : aspiration en duel × 30 (0,4 → 12), élan volé compté 5 fois, POINT inchangé.
- **Réglage B** : aspiration × 60 (24), élan volé compté 8 fois, POINT.tornade ÷ 2 (0,035). À points égaux, l'attraction visible est la même que dans A.

| Spécialiste Tourbillon | Aujourd'hui | A | B |
|---|---|---|---|
| Place sur 8 | 6,4 | 4,1 | 3,9 |
| Duels gagnés dans la partie | 38 % | 52 % | 53 % |
| Argent des gobelins par partie (les autres : 560 à 690) | 682 | 837 | 738 |
| Stat seule, 5 / 10 / 20 points | 27 / 27 / 27 % | 33 / 42 / 58 % | 39 / 52 / 71 % |

- **Durée des duels** : 19,7 s aujourd'hui, 19,3 à 19,4 s avec A ou B à 10 points.
- **Limites** : places issues du modèle, une seule série de 4 000 parties par réglage ; POINT ÷ 2 déduit de la même force avec moitié moins de points ; aspect de l'attraction non regardé dans le jeu ; bots, aide et STATS.xlsx à recaler si on applique.
- **Refaire** : au moment d'attirer, cumuler sur la toupie attirée la hausse de sa vitesse (`asp`, jamais négative) ; au choc, elle frappe avec `v − asp`, l'autre avec `v + N × asp`, puis `asp = 0`.

## Conséquences à connaître

- **Pièces** : elles gardent leurs points, donc leur effet suit la table. Celles qui ont un malus de Lames le paient 3 fois plus (pire assemblage niveau 5 : dégâts × 0,22 au lieu de × 0,75) ; la Couronne bobinée (Tesla) perd les trois quarts de son éclair.
- **Bots** : POIDS_DUEL entièrement recalé sur 720 duels entre stratégies complètes (2 850 essais chacun). Écart avec la physique : 48 points avant, 6 après ; 7 sur des achats jamais vus par le réglage (mais mêmes pièces). Le modèle des gobelins ignore toujours Laser, Feu, Tesla et Toile.
- **Déséquilibre découvert, non corrigé** : en vraie physique (nouveaux POINT), la stratégie Hydre gagne 87 à 93 % de ses duels et Marathonien 83 à 84 %. L'ancien modèle donnait 3 % à l'Hydre et le cachait. Avec les anciens POINT : non mesuré.
- **STATS.xlsx** : refait, 175 cas vérifiés contre stats.js, 0 écart, nouvel onglet « Attaque 25-12 ». Structure du fichier contrôlée, mais pas ouvert dans Excel (absent du PC).

## Refaire, revenir en arrière

`tests/equilibrage/phys-attaque.js` (mesures), `places-attaque.mjs` (places), `recaler-duel-bots.mjs` (bots), données dans `donnees/*-25-12.json` (`attaque-apres-melange` = la dernière, Tesla mesurée à 0,16 : lancer places-attaque avec `MULT='{"arc":1.125}'`). Ancien réglage complet : `globalThis.__ATTAQUE_AVANT_25_12 = true`. Rotation seule : `globalThis.__ROTATION_AVANT_25_12 = true` (POINT, pièces et bots) ; données `rotation-25-12.json` et `attaque-rotation-25-12.json`, celles-ci avec `MULT='{"arc":1.125,"puissance":4}'`.
