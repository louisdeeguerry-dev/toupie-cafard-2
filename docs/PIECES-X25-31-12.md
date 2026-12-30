# Pièces environ 2,5 fois plus fortes (branche `pieces-x25`)

Demande de Louis (30/12) : l'Âme enclume doit donner + 20 g au niveau 5, « pour te donner une idée de la valeur des pièces que j'aimerais ». La progression des niveaux ne change pas (× 1 ; 1,5 ; 2 ; 2,5 ; 3). Avant : `globalThis.__PIECES_AVANT_31_12 = true`.

## Le réglage
- Budget des pièces (`BUDGET_POINTS`) × 2,47, en bonus ET en malus : 3,065 → 7,571. Âme enclume : + 6,7 g au niveau 1, + 20,0 g au niveau 5.
- Facteurs (`REGLAGE_30_12.pieces`, un facteur plus haut = moins de points), deuxième passe : Lames 6,9 · Élan 4,18 · Rotation 5,85 · Inertie 1,2 · Endurance 2,7 · Nid 4,6 · Diamètre 2,3 · Arc 1,6 · Coup de pouce 1,8 · Glisse 1,6 · Chance 1,8 · Combo 1,6 · Lames déployables 1,4 · Vitalité 1,5 · Précision 1,8 · Équilibre 1,3 · Rebond 1,25 · Critique 1,8 · Feu 0,5 · Tourbillon 0,55. Poids (2,2) et Blocage (0,6) inchangés.
- Non touchés : prix, valeur d'un point en boutique, ECARTS, vie des gobelins, perte minimum, Engrenage double, Couronne à deux réacteurs.

## Règle de la deuxième passe : aucun bonus principal ne baisse
Vérifié sur les 135 pièces réglées par le budget, aux 5 niveaux (minimum × 1,00). Médiane × 1,65 ; 105 pièces entre × 1,3 et × 2,5 ; 6 au-dessus (Feu × 3,6 à 4,9, Tourbillon × 4,2 à 4,5).

Les 24 pièces sous × 1,3 (niveau 5) :
- × 1,00 à 1,07 : Âme de miel (Nid) ; Ressort en titane, Ressort renforcé, Ressort catapulte, Base alu ajourée, Pointe clou (Élan) ; Couronne d'épines, Couronne à lames, Couronne dentée (Lames) ; Ressort à double détente, Engrenage rouillé, Grand engrenage, Engrenage turbo, Ressort souple, Engrenage graissé (Rotation) ; Couronne cerceau (Diamètre).
- × 1,13 à 1,29 : Âme ruche, Âme écureuil (Nid) ; Engrenage hélicoïdal (Précision) ; Ressort à air (Élan) ; Couronne faucheuse (Lames) ; Base soucoupe (Diamètre).
- × 1,297 et 1,298 (× 1,3 arrondi) : Engrenage en bois (Élan), Couronne broyeuse (Lames).

Pourquoi pas plus : ces stats font aussi les malus des autres pièces. Avec l'Élan à × 1,3, 12 à 15 % des assemblages au hasard feraient 0 dégât. Le Nid ne peut pas retirer plus de 5 gobelins.

## Pièces connues, niveau 5
| Pièce | Avant | Après |
|---|---|---|
| Âme enclume | 108,1 g | 120,0 g |
| Ressort renforcé | 125,1 cm/s | 125,3 cm/s |
| Couronne d'épines (Lames) | + 0,06 | + 0,06 |
| Bobine Tesla (Arc) | 0,84 | 1,30 |
| Couronne rempart (Blocage) | 8,7 % | 21,5 % |
| Base tirelire (Prime) | + 0,75 | + 1,86 |

## Mesures
- 3 000 assemblages au hasard, 0 dégât : niveau 5, 4,4 → 7,4 % (accepté par le chef de projet : environ 7 %) ; niveau 3, 0,7 → 1,1 % ; niveau 1, 0 %.
- Duels, 4 graines, 20 800 de chaque côté : 13 → 16 morts en un coup (écart dans le hasard).
- Extrêmes, niveau 5 : coup maximum 25,1 ; vitesse maximum 2,2 m/s ; rotation minimum 347 tr/min ; masse 33-165 g ; rayon 26-103 mm (hors pièces fixes).

### Places (joueurs forts, pièces de niveau 5)
Première liste : 96 parties, graine 14, avant et après. Seconde : 48 parties, graine 15, avant et après. Marge ± 0,2 à 0,55.
| Famille | Avant | Après | | Famille | Avant | Après |
|---|---|---|---|---|---|---|
| Élan | 1,84 | 3,48 | | Combo | 1,58 | 1,97 |
| Attaque | 2,19 | 3,46 | | Lames déployables | 2,52 | 2,13 |
| Lames | 3,31 | 4,41 | | Diamètre | 2,85 | **6,55** (avec la Base soucoupe : 2,76) |
| Inertie | 3,70 | 3,10 | | Vitalité | 3,06 | 2,03 |
| Arc | 3,95 | 3,18 | | Rebond | 3,44 | 2,14 |
| Endurance | 4,02 | 2,65 | | Toile | 3,96 | 2,20 |
| Poids | 4,09 | 2,68 | | Second souffle | 4,40 | 3,03 |
| Laser | 4,32 | 5,10 | | Veine | 4,65 | **6,06** |
| Laser, lourd | 4,55 | 2,71 | | Amplification | 4,75 | **6,24** (lourd : 2,00) |
| Pièces de départ | 4,55 | 3,89 | | Couronne à deux réacteurs | 4,93 | 4,68 |
| Rotation | 4,77 | 4,45 | | Équilibre | 5,00 | 4,22 |
| Prime | 4,78 | 4,98 | | Chance | 5,11 | 4,57 |
| Feu | 5,02 | **6,03** (lourd : 1,90) | | Critique | 5,22 | 3,11 |
| Blocage | 5,45 | 4,11 | | Tourbillon | 5,45 | **6,44** (lourd : 3,89) |
| | | | | Nid | 5,48 | 5,61 |
| | | | | Tirelire | 5,48 | 4,97 |
| | | | | Glisse | 7,01 | **6,97** (lourd : 2,86) |
| | | | | Coup de pouce | 7,39 | **7,55** (lourd : 3,72) |
| | | | | Précision | 7,45 | **7,21** (lourd : 5,00) |

### D'où vient le retard de Feu, Tourbillon, Amplification
Des malus, pas des bonus. L'assemblage du banc empile des pièces au même malus (Feu : 45 g, 0 dégât au bas de la fourchette). Tourbillon : facteur 0,55 ou 0,45, même place (6,46 et 6,43). Amplification : facteur 0,6 ou 1, même place (6,06 et 6,07), donc laissé à 1. Avec des pièces lourdes, les trois passent sous 4. Contrepartie : le Feu lourd passe de 4,86 à 1,90 (l'Élan est à 1,84 en ligne). L'Amplification lourde (2,00) n'a pas été mesurée avant le changement.

## Feu, Tourbillon, Amplification, Veine, Diamètre : vérification du 30/12 au soir
Tableau permanent (683 parties, ± 0,30, pièces de départ) : Amplification 4,07 ; Feu 4,22 ; Diamètre 4,67 ; Tourbillon 5,00 ; Veine 5,11. La moyenne est 4,5.

Montages de niveau 5, MÊMES pièces avant et après, même graine (51), 96 parties, ± 0,15 à 0,46 :
| Stat | Montage léger, avant → après | Montage lourd, avant → après |
|---|---|---|
| Diamètre | 2,92 → 4,46 | 2,68 → 2,35 |
| Veine | 4,94 → 7,22 | 4,59 → 3,55 |
| Tourbillon | 5,51 → 6,91 | 5,52 → 4,81 |
| Amplification | 5,04 → 5,80 | 3,71 → 2,49 |
| Feu | 4,79 → 5,80 | 5,17 → 2,37 |

La baisse des montages légers est réelle (malus × 2,5), les meilleurs montages montent tous. Le 6,55 du Diamètre venait surtout des pièces choisies par le banc (Base tambour et Pointe rubis au lieu de la Base soucoupe). Seul le Tourbillon reste sous la moyenne partout.

**Correction proposée, PAS posée : point de Tourbillon 0,07 → 0,105** (table POINT, prix inchangé). Mêmes graines (42 à 46), 485 parties, ± 0,34 à 0,38 :
| Essai | Place du Tourbillon | Argent à l'étape 10 (moyenne = 100) |
|---|---|---|
| en ligne | 5,03 | 104 |
| prix × 0,7 | 4,91 | 108 |
| **point 0,105** | **4,26** | **109** |
| point 0,14 | 3,83 | 113 |

Avec 0,14, le montage lourd passe de 4,81 à 4,40 et le léger ne bouge pas (7,10). Avec 0,105, les montages de pièces ne sont pas mesurés.

## Pièges
- La liste de pièces du banc (`piecesPour`) empile des pièces qui ont le même malus : ajouter à la main un assemblage lourd avant de dire qu'une famille est faible.
- L'Endurance bascule vite : facteur 1,8 → place 1,67 ; facteur 2,4 → 3,04. Comparer deux réglages avec la MÊME graine.
- Baisser le facteur d'un bonus gonfle aussi les autres bonus de ses pièces : Feu 0,5 seul rendait le Critique × 4,5 dans la Pointe en silex et mettait la famille Critique à 1,33. Remède : Critique 1,8. Et Feu 0,45 rend le Feu lourd trop fort (1,59).
- Couronne à deux réacteurs : son malus de Diamètre reste le plus gros du jeu ; celui de Perte de vitesse (− 8,2) était déjà dépassé par la Couronne moletée.
- Le Nid est arrondi au demi-gobelin : `tests/equilibre.mjs` voit un petit écart bonus / malus (déjà avant, plus de lignes maintenant).
