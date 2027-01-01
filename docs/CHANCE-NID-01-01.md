# Chance tôt et Nid avec un joueur qui nettoie tout (01/01/2027)

Mesure seule : aucune valeur du jeu changée. Version 437944b (Nid 8 💰, Chance 7 %, demi-achats). Joueurs forts, pièces de départ sauf mention.

**Conclusion : Louis a raison sur l'essentiel.**
- **Nid** : oui, trop fort dès qu'on nettoie tout. Avec un joueur normal, l'avantage tient dans la marge.
- **Chance à 50 %** : oui, énorme, mais seulement si elle vient des PIÈCES. Par les achats elle n'est jamais atteinte à temps et fait perdre.

## Le joueur du banc
- `acheterTot` (pouce.mjs), le même pour les 8 joueurs : une part de tout l'argent touché gardée pour UNE stat, le reste dans les six stats de combat à l'offre qui donne le plus de points par 💰 (raretés comprises). L'ancien joueur ne regardait pas la rareté.
- Joueur normal : 122 💰 gagnés à la manche 10 (vraies parties : 127).
- Nettoyeur : il relance dans la même manche tant qu'il reste des gobelins (3,8 lancers de plus en moyenne, 8 au plus). 99,3 % tués par la toupie, 0,7 % achevés d'office. C'est un cas idéal : en vrai il n'y a qu'un lancer par manche.
- Corrigé pour ce joueur : un demi-gobelin de Nid compte un lancer sur deux, comme dans le jeu. Le banc en donnait un à chaque lancer : les anciennes mesures flattaient un peu le Nid (autres façons de jouer du banc : pas corrigées).

## Chance (480 parties, pièces de départ)
| joueur | place | victoires | 💰 manche 3 / 5 / 7 / 10 | Chance manche 10 / 20 / fin |
|---|---|---|---|---|
| 50 % offerts au départ (témoin) | 1,00 | 99,8 ± 0,4 % | 24,4 / 46,7 / 72,6 / 121,9 | 50 / 50 / 50 |
| sans Chance | 2,19 ± 0,05 | 0,2 ± 0,4 % | 24,1 / 46,4 / 72,3 / 122,1 | 0 |
| tout pour la Chance, arrêt à 20 % | 4,45 ± 0,16 | 0 | 23,6 / 45,4 / 69,6 / 112,8 | 14 / 22 / 22 |
| moitié de l'argent, arrêt à 50 % | 4,69 ± 0,12 | 0 | 23,9 / 46,2 / 71,2 / 117,2 | 8 / 16 / 24 |
| moitié, arrêt à 60 % | 4,77 ± 0,12 | 0 | 23,9 / 45,7 / 70,5 / 116,5 | 8 / 16 / 24 |
| moitié, sans arrêt | 4,82 ± 0,12 | 0 | 23,8 / 46,1 / 70,4 / 115,5 | 8 / 16 / 24 |
| tout, arrêt à 50 % | 7,03 ± 0,08 | 0 | 24,0 / 45,8 / 69,8 / 112,5 | 14 / 22 / 25 |
| tout, arrêt à 60 % | 7,05 ± 0,08 | 0 | 24,0 / 45,4 / 69,1 / 112,4 | 14 / 23 / 25 |

Marge sur l'argent : ± 0,4 à ± 1,2. Personne n'arrive à 50 % : 7 lots communs (49 %) coûtent 1 428 💰. Les lignes « 50 », « 60 » et « sans arrêt » sont donc le même jeu. « Tout » ne dépense rien d'autre en attendant : mauvais jeu, gardé comme borne.
Joueur qui nettoie tout (120 parties) : 50 % offerts 1,00 ; arrêt à 20 % 2,50 ± 0,12 ; sans Chance 2,63 ± 0,10 ; moitié 5,0 ; tout 7,4. Arrivés à 50 % : 1 % des joueurs, manche 23 au plus tôt en médiane.

## Chance par les pièces (320 parties, niveau maximum)
| joueur | place | victoires | 💰 manche 3 / 5 / 7 / 10 | Chance |
|---|---|---|---|---|
| Couronne à amulettes + Âme boussole | 2,50 ± 0,20 | 39,7 ± 5,4 % | 23,0 / 44,0 / 69,0 / 117,4 | 67 % |
| Amulettes seule | 2,70 ± 0,18 | 25,6 ± 4,8 % | 23,9 / 45,6 / 70,8 / 119,3 | 53 % |
| Amulettes + achats jusqu'à 60 % (1 lot, manche 6) | 3,20 ± 0,24 | 27,5 ± 4,9 % | 23,6 / 45,2 / 69,1 / 115,0 | 65 % |
| Couronne large | 3,89 ± 0,15 | 2,8 ± 1,8 % | 27,0 / 51,4 / 80,4 / 137,6 | 0 |
| Anneau d'inertie | 4,64 ± 0,15 | 0,6 ± 0,9 % | 24,3 / 46,6 / 72,1 / 120,7 | 0 |
| Couronne miroir | 5,40 ± 0,14 | 0,3 ± 0,6 % | 24,3 / 46,8 / 72,2 / 120,3 | 0 |
| pièces de départ | 5,73 ± 0,14 | 0 | 23,9 / 46,2 / 71,0 / 120,7 | 0 |
| pièces de départ + Chance achetée (moitié) | 7,94 ± 0,02 | 0 | 23,9 / 46,3 / 71,0 / 116,1 | 8 à 21 % |

Les trois joueurs à Amulettes gagnent 93 % des parties. Chance de la Couronne à amulettes du niveau 1 au 5 : 7,6 / 11,4 / 15,1 / 18,9 / 22,7 points, soit environ 18 à 53 %. Seules trois autres couronnes ont été comparées, sur 35.

## Nid : tout est nettoyé (320 parties ; moitié de l'argent dans la stat jusqu'à l'étape 3, soit 124 à 128 💰)
| joueur | place | victoires | 💰 manche 3 / 5 / 7 / 10 | manche 30, mise déduite |
|---|---|---|---|---|
| Nid (+2,5) | **2,50 ± 0,19** | **40,3 ± 5,4 %** | 47,2 / 92,9 / 152,9 / 276,9 | 1 496 |
| Combo | 4,02 ± 0,23 | 13,8 ± 3,8 % | 50,7 / 99,2 / 160,4 / 284,0 | 1 370 |
| Trèfle doré | 4,23 ± 0,22 | 9,1 ± 3,1 % | 51,5 / 100,1 / 161,1 / 283,4 | 1 349 |
| sans | 4,31 ± 0,14 | 7,2 ± 2,0 % | 45,5 / 86,8 / 138,1 / 242,4 | 1 302 |
| Prime | 4,47 ± 0,22 | 6,9 ± 2,8 % | 51,3 / 99,3 / 159,6 / 281,0 | 1 339 |
| Nid jusqu'à l'étape 6 (+4,5) | 5,00 ± 0,26 | 10,0 ± 3,3 % | 47,2 / 92,8 / 152,8 / 276,8 | 1 396 |
| Prime jusqu'à l'étape 6 | 7,15 ± 0,16 | 0,6 ± 0,9 % | 51,3 / 99,4 / 159,7 / 281,0 | 1 143 |

Marge sur l'argent : ± 0,1 à ± 1,1. Le Nid rapporte moins que les autres au début et les dépasse vers la manche 15 : il paie surtout tard.

## Nid : joueur normal (320 parties, 64 à 69 💰 dans la stat)
| joueur | place | victoires | 💰 manche 3 / 5 / 7 / 10 | tués |
|---|---|---|---|---|
| Nid (+1,5) | 3,40 ± 0,23 | 25,3 ± 4,8 % | 24,7 / 48,0 / 75,4 / 127,4 | 67,1 % |
| sans | 3,66 ± 0,14 | 11,4 ± 2,5 % | 24,1 / 46,4 / 72,0 / 121,6 | 68,7 % |
| Combo | 3,68 ± 0,23 | 20,9 ± 4,5 % | 27,2 / 53,2 / 82,7 / 138,2 | 68,4 % |
| Prime | 4,33 ± 0,22 | 10,6 ± 3,4 % | 26,3 / 50,5 / 79,1 / 131,5 | 68,6 % |
| Trèfle doré | 4,34 ± 0,23 | 11,6 ± 3,5 % | 26,8 / 52,3 / 80,7 / 133,7 | 68,5 % |
| Nid jusqu'à l'étape 6 | 6,01 ± 0,23 | 6,6 ± 2,7 % | 24,7 / 48,2 / 74,7 / 125,9 | 66,9 % |
| Prime jusqu'à l'étape 6 | 6,93 ± 0,16 | 1,9 ± 1,5 % | 26,1 / 50,8 / 79,0 / 132,4 | 68,7 % |

## Pas vérifié
- Part de gobelins réellement tués par les vrais joueurs : inconnue, c'est elle qui dit lequel des deux tableaux du Nid est le bon.
- Dans les séries du Nid, la stat est achetée au prix commun sans attendre qu'elle sorte. Le Nid ne sort jamais en commun : en vrai il est plus rare, donc un peu moins fort qu'ici.
- Toutes les couronnes, les pièces à niveaux bas, les augmentes.

Refaire : `tot.mjs taches … chance|nid|pieces|chance-net|nid-normal`, `pouce.mjs`, `tot.mjs lire`. Séries versées dans registre-4.json (`cn-…`, graines 611 à 654).

## POINT.veine 0,7 → 0,35 (réglage choisi par Louis, 01/01 soir)
Un lot commun = 3,5 % au lieu de 7 %, toujours 19 💰, sans demi-achat. Aucun point de pièce ni aucun prix ne change ; la Chance des trois pièces est divisée par deux. Mêmes parties en A (0,7) et en D (0,35) : pièces, adversaires et places identiques.
Repère d'un joueur moyen : 12,5 % de victoires, place 4,5.

| Porteur | Chance A → D | Victoires A | Victoires D | Place A → D |
|---|---|---|---|---|
| Couronne à amulettes niv. 5 (1 056 parties par cas) | 53,0 → 26,5 % | 54,5 ± 3,0 % | 16,7 ± 2,2 % | 2,40 → 4,29 (1re → 15e sur 32) |
| Couronne à amulettes niv. 1 (320) | 17,7 → 8,8 % | 24,7 ± 4,7 % | 9,7 ± 3,2 % | 3,83 → 4,81 (6e → 24e) |
| Fer à cheval niv. 5 (480) | 8,7 → 4,3 % | 43,1 ± 4,4 % | 34,4 ± 4,2 % | 2,38 → 2,60 (1er → 5e) |
| Âme boussole niv. 5 (480) | 14,1 → 7,1 % | 2,7 ± 1,5 % | 1,5 ± 1,1 % | 5,58 → 5,85 (23e → 25e) |

Achat de Chance, dans les mêmes parties (320 par cas), victoires puis place :

| Joueur | A | D |
|---|---|---|
| sans Chance | 15,9 ± 2,8 % · 3,02 ± 0,11 | 22,5 ± 3,2 % · 2,71 ± 0,10 |
| 1 lot puis arrêt | 27,0 ± 3,4 % · 2,83 ± 0,12 | 20,5 ± 3,1 % · 3,07 ± 0,12 |
| 2 lots puis arrêt | 12,5 ± 3,6 % · 4,04 ± 0,19 | 13,1 ± 3,7 % · 4,22 ± 0,20 |
| un quart de l'argent | 0,9 ± 1,1 % · 5,36 ± 0,11 | 0,6 ± 0,9 % · 5,33 ± 0,11 |
| moitié de l'argent | 0 % · 6,98 | 0 % · 6,96 |
| que de la Chance | 0 % · 7,91 | 0 % · 7,95 |

- La Couronne à amulettes n'écrase plus les parties. Le premier lot de Chance, qui payait en A, ne paie plus en D : même taux de victoires que sans, place un peu moins bonne.
- Signalé, rien corrigé : Couronne moletée niv. 5 première en D (53,4 ± 6,4 % ; déjà 36,2 ± 6,2 % en A) ; Fer à cheval encore fort ; Âme boussole faible avant comme après.
- Pas vérifié : plusieurs porteurs dans la même partie en D, Couronne à amulettes et Âme boussole ensemble en D, niveaux 2 à 4, âmes au niveau 1.
- La table des lancers parfaits était tirée au hasard à chaque préparation (écart de 0,019 au plus entre A et D, sans favoriser un cas) ; elle est désormais fixe dans tot.mjs.
- docs/STATS.xlsx est fait avec 0,35, alors que src/ de cette branche garde 0,7 : le code du jeu vient de la branche du chef de projet.

Refaire : `cas-chance.mjs remplacer A|D` → REMPLACER, `tot.mjs taches … couronnes5|couronnes1|ames5|achat`, graines 711 à 744. Séries `chance-A-…` et `chance-D-…` de registre-4.json. B (prix × 2) et C (couronne seule) arrêtés sur décision de Louis, essai court seulement, non versé.
