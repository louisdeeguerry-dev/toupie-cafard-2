# Lames × 4 et demi-achats (31/12)

**Avis : à publier.** Lames × 2,6 → × 4 (valeur du point inchangée) et demi-achats pour les six stats chères. Premier achat de Lames : 48 → 37 💰 pour 1,5 point (75 💰 les 3 points).
Avant : `__LAMES_PRIX_AVANT_31_12` et `__ACHATS_ENTIERS_AVANT_31_12`. Test : `tests/demi-achats.mjs` ; à l'écran : `outils/demi-achats-ecran.mjs`.

## La règle
- Une stat dont le 1er achat commun entier dépasse 45 💰 (`SEUIL_DEMI_ACHAT`, src/data/boutique.js) s'achète par moitié : 1,5 point × rareté, moitié du prix. La liste se déduit des prix.
- Deux moitiés de suite = un achat entier, au 💰 près (la 1re est arrondie en dessous). Le compteur monte de 1,5 : le prix suit les points, pas les clics.
- Un demi-achat commun de Lames ajoute + 1 dégât (+ 2 pour deux).
- Inchangés : Chance au-delà de 100 % (lot entier vers la stat tirée), Nid, Multi-lancer, lots offerts des parties d'essai.
- Un clic = un achat pour les missions et pour « Tout gratuit » (qui offre donc une moitié sur ces six stats).

| 💰 | 3 premiers achats entiers | six premières moitiés |
|---|---|---|
| Lames (avant : 48 / 142 / 274) | 75 / 218 / 422 | 37 / 38 / 109 / 109 / 211 / 211 |
| Inertie | 64 / 184 / 359 | 32 / 32 / 92 / 92 / 179 / 180 |
| Feu | 48 / 142 / 274 | 24 / 24 / 71 / 71 / 137 / 137 |
| Blocage | 48 / 137 / 264 | 24 / 24 / 68 / 69 / 132 / 132 |
| Laser, Amplification | 56 / 163 / 316 | 28 / 28 / 81 / 82 / 158 / 158 |

## Pourquoi l'ancien tableau disait « juste »
Il donnait 3,97 aux Lames, la méthode « une stat à la fois » 1,03. Les deux se trompaient, en sens contraire :
- ancien : tout le monde avait déjà des Lames, et 10 % seulement de l'argent y allait vraiment. Il ne voyait presque rien ;
- nouvelle : les Lames étaient seules hors de la base commune, donc avec leurs premiers lots, les moins chers. Elle exagérait.
Mesure équitable (toutes les stats comparées dans la base, ou aucune) : 2,38 et 1,06, loin devant Poids, Élan et Rotation. Les Lames étaient bien trop fortes.

## Prix cherché, à départ égal (place sur 8, plus bas = mieux)
| base Endurance + Équilibre | Lames × 2,6 | × 4 | × 5,2 | Poids | Élan | Rotation |
|---|---|---|---|---|---|---|
| un quart de l'argent (320 à 400 parties) | 1,06 | **2,12 ± 0,13** | 4,63 | 2,40 | 2,60 | — |
| la moitié | — | **1,58 ± 0,09** | 5,60 | 2,27 | 3,10 | — |

× 4 confirmé sur des tirages neufs (graines 551 à 564). Les chiffres d'une colonne à l'autre viennent de séries différentes : ne comparer finement qu'à l'intérieur d'une série.

## Les six stats chères contre Poids, Rotation, Élan (quart de l'argent, 2 × 160 parties)
| Lames | Poids | Élan | Rotation | Inertie | Amplification | Feu | Blocage | Laser |
|---|---|---|---|---|---|---|---|---|
| 1,66 et 1,52 | 2,00 et 2,08 | 2,37 | 2,42 | 5,38 et 5,54 | 5,39 et 5,22 | 6,23 et 6,43 | 6,29 et 6,38 | 6,68 et 6,41 |

Dans ce banc, les fractions de lot sont permises : les demi-achats n'y changent rien. Les cinq autres stats chères restent loin derrière les quatre stats de frappe, comme avant (rien changé : pas demandé).

## Achats libres, joueurs forts (3 × 480 parties, mêmes graines)
| | actuel | × 4, achats entiers | × 4, demi-achats |
|---|---|---|---|
| place des Lames visées | 3,28 ± 0,30 | 3,19 ± 0,27 | 3,36 ± 0,29 |
| part de l'argent (Lames / Poids / Rotation / Élan) | 7,6 / 10,1 / 10,2 / 14,7 % | 5,7 / 10,2 / 10,4 / 15,1 % | 13,3 / 9,2 / 9,3 / 13,4 % |
| victoires de ceux qui en prévoient (Lames / Poids / Rotation / Élan) | 15,5 / 15,1 / 14,6 / 15,2 % | 15,2 / 15,5 / 14,9 / 15,4 % | 15,5 / 14,9 / 14,5 / 15,3 % |
| durée (étapes) | 22,5 | 22,6 | 22,8 |

Avec les moitiés, l'argent mis dans les Lames double presque (13,3 %), au niveau de l'Élan : elles deviennent accessibles. Les victoires ne bougent pas : pas dominantes.

## Première fois et cases de la boutique (8 façons de dépenser, 160 parties de chaque)
| manche médiane du 1er achat | Lames | Inertie | Feu | Blocage | Laser | Amplification |
|---|---|---|---|---|---|---|
| achats entiers | 24 | 24 | 11 | 15 | 16 | 15 |
| demi-achats | **15** | 16 | 7 | 8 | 10 | 11 |

(Vraies parties, prix actuel : Lames manche 23.)
**Cases : pas de manque.** Chaque achat relance gratuitement la boutique. Argent non dépensé après l'étape 18 : tout en Lames 36 → 22 %, attaque chère 17 → 8 %, six chères 16 → 8 %. Les points obtenus par 💰 sont les mêmes. Aucune règle à ajouter.
Non mesuré : le temps de clic d'un vrai joueur (deux fois plus de clics sur ces stats, 25 s par boutique), et des parties beaucoup plus riches que celles du banc (environ 1 250 💰).

| place sur 8 | attaque | équilibré | base | Lames seules | attaque chère | six chères | défense chère | tout argent |
|---|---|---|---|---|---|---|---|---|
| achats entiers | 1,03 | 2,13 | 3,14 | 4,67 | 5,61 | 5,38 | 6,29 | 7,75 |
| demi-achats | 1,09 | 2,01 | 3,24 | 4,56 | 5,54 | 5,58 | 6,30 | **7,67** |

Tout-argent toujours puni. Durée : 21,0 → 21,6 étapes.

## 28 stats, prix des Lames avant → après (760 parties chacune, base de cinq, un quart de l'argent)
lames 1,00 → 1,08 · poids 2,55 → 2,46 · puissance 2,81 → 2,75 · elan 3,00 → 3,00 · pouce 3,98 → 4,07 · amplification 4,07 → 4,09 · nid 4,09 → 4,23 · deploie 4,18 → 4,02 · endurance 4,20 → 4,32 · inertie 4,24 → 4,16 · feu 4,32 → 4,33 · arc 4,43 → 4,21 · critique 4,68 → 4,56 · equilibre 4,71 → 4,69 · blocage 4,71 → 4,77 · souffle 4,76 → 4,78 · tornade 4,81 → 4,76 · combo 5,07 → 5,12 · precision 5,09 → 5,26 · rebond 5,31 → 5,11 · diametre 5,48 → 5,49 · laser 5,60 → 5,72 · chance (Trèfle doré) 5,66 → 5,62 · glisse 5,73 → 5,72 · prime 5,74 → 5,89 · veine (Chance) 6,11 → 6,23 · tirelire 6,15 → 6,15 · toile 6,30 → 6,34. Durée 23,3 → 23,8.
Cette base met les Lames à part : elle les avantage à tout prix (voir plus haut), elle sert ici à vérifier que les 27 autres ne bougent pas.

## Pièces (niveau 5), 35 sur 143 changent
| | avant | après |
|---|---|---|
| Couronne canif | Lames −0,82, Poids −2,44, Lames déployables 10,14 | Lames −0,61, Poids −1,81, Lames déployables 10,14 |
| Couronne à lames | Lames 1,11, Critique 1,03 | Lames 0,75, Critique 0,70 |
| Âme enclume | Poids 6,88 (+ 20 g) | inchangée |

## Parties en cours, en ligne, relevés
- Partie commencée avant : le compteur (3, 6…) tombe au début d'un lot, on achète la moitié du suivant. Testé.
- En ligne entre deux versions : chacun calcule ses achats et n'envoie que ses points (déjà à virgule avec les lots rares). Lu dans src/multi.js, pas joué à deux versions.
- Relevé des parties : 1,5 point et le prix payé, format inchangé. Une partie de 100 manches et 200 achats dépasse la taille permise et n'est pas envoyée ; les demi-achats rapprochent de cette limite.

## Limites
Toutes ces séries datent d'avant le Nid à 8 💰 et la Chance à 7 % (04dff7b, fusionnés ensuite). Louis doute que nos joueurs simulés jouent bien la Chance et le Nid : essai à faire.
Séries : registre-2.json (achats libres) et registre-3.json (`pl-…`). Refaire : `une-stat.sh`, `libres.mjs`, `taches-lames.mjs`, `taches-demi.mjs` + `lire-demi.mjs`.
