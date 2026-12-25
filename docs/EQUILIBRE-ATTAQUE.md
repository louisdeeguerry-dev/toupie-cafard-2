# Stats d'attaque égalisées (25/12, branche `equilibre-attaque`, pas en ligne)

**Conclusion : cinq stats réglées dans la table POINT. Laser, Lames, Feu, Critique, Bobine Tesla et Toile finissent maintenant entre la place 3,4 et 4,3 (avant : de 1,0 à 5,9), avec le nouveau mélange de gobelins. Deux restent en retrait : Tourbillon (POINT ne peut rien) et Rotation (POINT casserait des pièces) : décision à prendre.**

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
| Rotation (« Puissance ») | 0,2 | 0,2 | | 6,2 | 7,0 | ± 0,2 |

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

## Les deux stats non réglées

- **Tourbillon** : 27 % de duels à toutes les doses, mais le plus d'argent. En × 2,7 il atteignait la même place que les autres (ancien mélange), avec 60 % d'argent de gobelins en plus (973 contre ~600 par partie) : l'argent s'emballe. Solutions : 1) lui donner un effet en duel (constante `CHOC.tornadeToupie`), 2) le garder comme stat d'argent, hors comparaison.
- **Rotation** : il faudrait × 3,7. Or des pièces la portent en malus : le pire assemblage, niveau 5, passe de 313 à environ −460 tours (toupie morte au lancer). Solutions : 1) recalculer aussi la recette des pièces avec le nouveau POINT (38 pièces sur 95 changent, essai fait puis retiré), 2) une hausse limitée (× 1,5 : pire cas ~170 tours, non mesuré).

## Conséquences à connaître

- **Pièces** : elles gardent leurs points, donc leur effet suit la table. Celles qui ont un malus de Lames le paient 3 fois plus (pire assemblage niveau 5 : dégâts × 0,22 au lieu de × 0,75) ; la Couronne bobinée (Tesla) perd les trois quarts de son éclair.
- **Bots** : POIDS_DUEL entièrement recalé sur 720 duels entre stratégies complètes (2 850 essais chacun). Écart avec la physique : 48 points avant, 6 après ; 7 sur des achats jamais vus par le réglage (mais mêmes pièces). Le modèle des gobelins ignore toujours Laser, Feu, Tesla et Toile.
- **Déséquilibre découvert, non corrigé** : en vraie physique (nouveaux POINT), la stratégie Hydre gagne 87 à 93 % de ses duels et Marathonien 83 à 84 %. L'ancien modèle donnait 3 % à l'Hydre et le cachait. Avec les anciens POINT : non mesuré.
- **STATS.xlsx** : refait, 175 cas vérifiés contre stats.js, 0 écart, nouvel onglet « Attaque 25-12 ». Structure du fichier contrôlée, mais pas ouvert dans Excel (absent du PC).

## Refaire, revenir en arrière

`tests/equilibrage/phys-attaque.js` (mesures), `places-attaque.mjs` (places), `recaler-duel-bots.mjs` (bots), données dans `donnees/*-25-12.json` (`attaque-apres-melange` = la dernière, Tesla mesurée à 0,16 : lancer places-attaque avec `MULT='{"arc":1.125}'`). Ancien réglage complet : `globalThis.__ATTAQUE_AVANT_25_12 = true`.
