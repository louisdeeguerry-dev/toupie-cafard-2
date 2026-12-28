# Lames déployables : la valeur (27/12/2026, branche `lames-valeurs`)

Vraie physique (`tests/equilibrage/pouce.mjs`), données : `tests/equilibrage/donnees/lames-deployables-27-12.json`.

## 1. À corriger d'abord dans `physics.js` (Développeur) : la riposte est annulée
Un coup de lame remet à zéro le délai de choc (`dernierChoc`) des DEUX toupies. Le contact qui suit dans les 0,2 s est donc sauté en entier, y compris le coup de l'adversaire :
0,8 à 1,1 contact annulé par duel. La lame donne un coup sans retour, quelle que soit sa longueur : 0,05 cm par point gagne déjà 83 % des duels (10 points contre la même toupie sans points).
**Aucune valeur de `POINT.deploie` ne peut équilibrer ça.**

Correction mesurée : le coup de lame a sa propre horloge (`derniereLame`). Au contact qui suit, le porteur des lames ne frappe pas une 2e fois avant 0,2 s, l'adversaire frappe normalement.
Les remplacements exacts sont dans `donnees/lames-riposte-gardee-27-12.json` (à passer en `REMPLACER=`, sans les compteurs `__mes`). À garder en plus : `dernierChoc` sert aussi à reconnaître un « coup fatal » (match.js), il faudra y regarder `derniereLame`.
**Ne pas publier la stat sans cette correction.** Toutes les valeurs ci-dessous la supposent faite.

## 2. La valeur : `POINT.deploie` = 0,25 cm par point (provisoire avant : 0,7)
| Points | 5 | 10 | 20 | 30 |
|---|---|---|---|---|
| Portée (lancer normal à fond) | 1,3 cm | 2,5 cm | 5 cm | 7,5 cm |
| Duels contre une toupie équilibrée | 36 % | 36 % | 45 % | 48 % |
| Gobelins écrasés, étape 2 | × 1,19 | × 1,27 | × 1,46 | × 1,62 |
| Gobelins écrasés, étape 6 | × 1,18 | × 1,31 | × 1,60 | × 2,09 |
| Argent des gobelins, étape 6 | × 1,24 | × 1,38 | × 1,72 | × 2,35 |
| Diamètre : duels | 30 % | 18 % | 10 % | 4 % |
| Diamètre : gobelins, étape 6 | × 1,16 | × 1,27 | × 1,88 | × 2,24 |
| Lames + Rotation : duels | 52 % | 42 % | 49 % | 46 % |
| Lames + Rotation : gobelins, étape 6 | × 0,96 | × 1,05 | × 1,14 | × 1,39 |

Partie entière simulée (`passe-places.mjs`, 8 joueurs, 4,5 = milieu) : 0,2 → place 4,5 ; **0,25 → 4,1** ; 0,3 → 3,1 ; 0,35 → 2,6. À 0,35 le duel seul est équilibré (42 / 43 / 54 / 63 %), mais les gobelins rapportent 1 275 💰 par partie contre environ 800 : trop fort.

Associations, 10 + 10 points contre une toupie équilibrée à 20 : avec Rotation 38 %, Lames 42 %, Inertie 42 %, Endurance 47 %, Poids 48 %, Diamètre 28 %. Rien ne s'emballe, surtout pas avec la Rotation.

## 3. Modèle des bots (`src/bots.js`)
`LAMES_DUEL` (duel) et `gainLames` (gobelins). Écart en duel : jusqu'à 7 points de % contre une toupie sans points, jusqu'à 15 contre une toupie équilibrée (mesuré à 0,35 cm par point). Aucune stratégie de bot n'achète encore la stat.

## 4. Lancer parfait
- Un parfait contre un lancer normal, même toupie : **99 % de duels gagnés**. Il vaut environ 30 points d'achats (10 points + parfait contre 40 points : 66 %).
- Les lames à 125 % n'y ajoutent rien de mesurable : mêmes résultats avec les lames plafonnées à 100 %.
- Part de parfaits, HYPOTHÈSE (aucune donnée de vrais joueurs) : erreur de geste de 50 ms → 34 % sans Précision, environ 63 % avec 10 points (zone de 10 % puis 22,5 %). À 30 ms : 53 % ; à 80 ms : 22 %. Entre deux joueurs à 34 %, 45 % des duels opposent un parfait à un lancer normal.

| Bonus du parfait | +25 % | +20 % | +15 % | +10 % | +5 % |
|---|---|---|---|---|---|
| Parfait contre normal, même toupie de base | 99 % | 98 % | 96 % | 88 % | 76 % |
| 10 points + parfait contre 20 points | 99 % | 92 % | 88 % | 73 % | 54 % |
| 10 points + parfait contre 30 points | 91 % | 79 % | 63 % | 41 % | 23 % |
| Gobelins écrasés, étape 6, base | 2,77 | 2,63 | 2,59 | 2,61 | 2,54 |
| 10 points de Précision contre aucun (calculé) | 64 % | 64 % | 63 % | 61 % | 57 % |

**Proposition à Louis : +10 %** au lieu de +25 %. Le parfait reste un gros avantage, mais ne bat plus 20 points d'achats d'avance. À +15 % et plus, presque rien ne change en duel. Le +25 % n'a pas été touché.

## 5. Pièces proposées (aucune créée)
1,5 point de bonus et 1,5 de malus au niveau 1, comme toutes les pièces (× 2 au niveau 3, × 3 au niveau 5). **Jamais en malus** : le budget l'interdit pour une stat à 0 au départ (on ne perd pas ce qu'on n'a pas).

| Pièce | Type, rareté | Bonus (niv. 1) | Malus (niv. 1) | Forme | Niveau 3 : duel / gobelins é6 |
|---|---|---|---|---|---|
| Couronne canif | couronne, rare | Lames dépl. 1,5 | Poids 0,8 · Lames 0,7 | Des fentes logent les lames repliées : anneau évidé, donc plus léger, au bord interrompu | 35 % / × 1,10 |
| Couronne éventail | couronne, épique | Lames dépl. 1,1 · Diamètre 0,4 | Équilibre 0,8 · Perte de vitesse 0,7 | Lames larges en éventail : elles brassent l'air et élargissent l'anneau | 35 % / × 1,13 |
| Couronne faucheuse | couronne, légendaire | Lames dépl. 0,85 · Lames 0,65 | Perte de vitesse 0,8 · Inertie 0,7 | Trois faux courbes et affûtées, anneau fin | 39 % / × 1,08 |
| Âme parapluie | âme, rare | Lames dépl. 1,5 | Équilibre 1 · Précision 0,5 | Baleines montées en haut de l'axe : centre de gravité haut | 41 % / × 1,12 |
| Âme libellule | âme, épique | Lames dépl. 0,9 · Glisse 0,6 | Inertie 0,8 · Poids 0,7 | Quatre ailes fines qui s'ouvrent et portent un peu la toupie | 35 % / × 1,06 |
| Base à masselottes | base, rare | Lames dépl. 0,9 · Poids 0,6 | Élan 0,8 · Perte de vitesse 0,7 | Des poids coulissants s'écartent et poussent les lames | 44 % / × 1,03 |
| Base à tiroirs | base, épique | Lames dépl. 1,1 · Inertie 0,4 | Rebond 0,8 · Glisse 0,7 | Lames plates dans des tiroirs au ras du plateau : base épaisse, qui frotte | 48 % / × 1,07 |

Repères, pièces actuelles au niveau 3 (duel) : Âme de flamme 38 %, Œil de lynx 42 %, Couronne dentée 48 %, Base en plomb 50 %, Couronne broyeuse 61 %.

## Non vérifié
Partie à la main, duel en ligne, plusieurs toupies avec lames, pièces proposées en jeu (mesurées comme des points, pas comme de vraies pièces), part réelle de lancers parfaits.

## 28/12 : ouverture à 0 % à la chute, valeur gardée, bots recalés

- Prix et `POINT.deploie` inchangés : meilleurs montages 1,63 à 2,01 (Blocage + Amplification 1,79), moitié Lames déployables 3,28 (± 0,2 à 0,4, 96 parties).
- Malus d'Équilibre : les six pires pièces donnent un seuil de chute de 30 % et 136 % au parfait (133 % normalement).
- Peu de points font PERDRE des duels : le coup de lame remplace le choc du corps mais ne repousse pas l'adversaire. Contre une toupie sans points, sans geste : 38 / 36 / 39 / 58 % à 2 / 5 / 10 / 20 points ; avec la poussée (essai) 66 / 78 / 92 % à 2 / 5 / 10. La stat vaut surtout contre les gobelins.
- Bots : `effetLamesDuel` et `gainLames`. Ancien calage : `__CALAGE_LAMES_AVANT_28_12`.

| Duels gagnés | physique | bots avant | bots après |
|---|---|---|---|
| 5 / 10 / 20 / 30 points contre rien | 34 / 42 / 51 / 71 | 56 / 62 / 73 / 83 | 30 / 39 / 57 / 74 |
| 5 / 10 / 20 / 30 contre autant de points mélangés | 21 / 23 / 30 / 35 | 48 / 47 / 44 / 42 | 24 / 25 / 28 / 31 |
| 15 contre rien (hors calage) | 46 | 68 | 48 |
| 10 + 10 Poids contre 20 mélangés (hors calage) | 25 | 48 | 26 |
| 15 contre 9 Lames (hors calage) | 30 | 57 | 36 |
| 25 contre 25 mélangés (hors calage) | 31 | 43 | 30 |

Gobelins écrasés (étapes 2, 4, 6) à 5 / 10 / 20 / 30 points : mesuré × 1,17 / 1,28 / 1,46 / 1,72 ; bots × 1,13 / 1,26 / 1,51 / 1,75.
