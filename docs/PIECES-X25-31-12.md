# Pièces environ 2,5 fois plus fortes (branche `pieces-x25`)

Demande de Louis (30/12) : l'Âme enclume doit donner + 20 g au niveau 5, « pour te donner une idée de la valeur des pièces que j'aimerais ». La progression des niveaux ne change pas (× 1 ; 1,5 ; 2 ; 2,5 ; 3). Avant : `globalThis.__PIECES_AVANT_31_12 = true`.

## Le réglage
- Budget des pièces (`BUDGET_POINTS`) × 2,47, en bonus ET en malus : 3,065 → 7,571. Âme enclume : + 6,7 g au niveau 1, + 20,0 g au niveau 5.
- Facteurs (`REGLAGE_30_12.pieces`, un facteur plus haut = moins de points) : Lames 5,6 · Élan 6,8 · Rotation 4,2 · Inertie 1,2 · Endurance 2,4 · Nid 4,6 · Diamètre 2,5 · Arc 1,7 · Coup de pouce 2 · Glisse 1,6 · Chance 1,9 · Combo 1,6 · Lames déployables 1,4 · Vitalité 1,5. Poids (2,2) et Blocage (0,6) inchangés.
- Non touchés : prix, valeur d'un point en boutique, ECARTS, vie des gobelins, perte minimum, Engrenage double, Couronne à deux réacteurs.

## Multiplicateur réel de chaque stat (médiane des pièces, niveau 5)
| × 2,47 | un peu moins | nettement moins |
|---|---|---|
| Précision, Équilibre, Critique, Prime, Tirelire, Feu, Second souffle, Veine, Laser, Amplification | Tourbillon 2,41 · Toile 2,32 · Blocage 2,17 · Poids 2,13 (2,47 quand il est seul) · Chance 2,05 · Rebond 1,92 · Inertie 1,90 · Vitalité 1,84 · Combo 1,80 | Lames déployables 1,76 · Diamètre 1,68 · Glisse 1,65 · Endurance 1,65 · Arc 1,45 · Lames 1,41 · Rotation 1,41 · Coup de pouce 1,23 · Nid 1,13 · **Élan 1,00** |

Pourquoi : Élan, Lames, Rotation, Diamètre = coups à 0 dégât ; Endurance, Inertie, Arc = famille qui dominerait ; Nid = pas plus de 5 gobelins retirés, sinon malus gratuit ; Glisse, Chance, Combo, Coup de pouce, Vitalité, Lames déployables = effets hors bornes ou dominants.
Dans une pièce à plusieurs bonus, la part de chacun bouge : 8 pièces sur 135 voient leur bonus principal BAISSER, jusqu'à − 38 % (Ressort renforcé, en titane et catapulte ; Base alu ajourée, Pointe clou : − 35 %).

## Pièces connues, niveau 5
| Pièce | Avant | Après |
|---|---|---|
| Âme enclume | 108,1 g | 120,0 g |
| Ressort renforcé | 125 cm/s, 549 tr/min | 114 cm/s, 527 tr/min |
| Couronne d'épines (Lames) | + 0,06 | + 0,08 |
| Bobine Tesla (Arc) | 0,84 | 1,23 |
| Couronne rempart (Blocage) | 8,7 % | 21,5 % |
| Base tirelire (Prime) | + 0,75 | + 1,86 |

## Mesures
- 3 000 assemblages au hasard, 0 dégât : niveau 5, 4,4 → 4,3 % (28,7 % avec × 2,47 partout) ; niveau 3, 0,7 → 0,6 % ; niveau 1, 0 %. Coup médian au niveau 5 : 6,2 → 5,5.
- Pires et meilleurs assemblages, niveau 5 : coup maximum 23,8 → 20,2 ; vitesse maximum 2,1 → 1,8 m/s ; rotation minimum 355 → 250 tr/min ; masse 71-127 → 32-166 g ; rayon 28-96 → 27-100 mm (plancher de 20 mm atteint avant comme après, avec la Couronne à deux réacteurs).
- Gobelins des étapes 1 à 3, pièces de niveau 1 au hasard : 1 coup au milieu, 2 coups pour les 1 % les plus faibles, comme avant.
- Duels, 4 graines, 20 800 de chaque côté : 13 → 12 morts en un coup.

### Places des familles (joueurs forts, pièces de niveau 5, 96 parties, même graine, ± 0,2 à 0,45)
| Famille | Avant | Après | | Famille | Avant | Après |
|---|---|---|---|---|---|---|
| Élan | 1,84 | 5,40 | | Laser | 4,32 | 5,36 |
| Attaque | 2,19 | 4,36 | | Laser, assemblage lourd | 4,55 | 3,29 |
| Lames | 3,31 | 4,22 | | Pièces de départ | 4,55 | 3,88 |
| Inertie | 3,70 | 2,69 | | Rotation | 4,77 | 3,27 |
| Arc | 3,95 | 3,28 | | Prime | 4,78 | 4,99 |
| Endurance | 4,02 | 3,04 | | Feu, assemblage lourd | 4,86 | 3,32 |
| Poids | 4,09 | **1,84** | | Feu | 5,02 | **6,76** |
| | | | | Blocage | 5,45 | 3,04 |

Le Poids prend la tête (1,84 à 2,25 selon la graine et le réglage voisin) à la place de l'Élan : c'est la conséquence directe des 20 g, on ne peut pas le baisser sans y toucher. Le Feu à 6,76 est un assemblage de pièces toutes très légères (45 g) ; avec des pièces lourdes il finit à 3,32.

### Autres familles (avant : 48 parties, graine 15 ; après : 96 parties, graine 17 ; donc à comparer à ± 0,7 près)
| Famille | Avant | Après | | Famille | Avant | Après |
|---|---|---|---|---|---|---|
| Combo | 1,58 | 2,17 | | Équilibre | 5,00 | 5,02 |
| Lames déployables | 2,52 | 3,15 | | Chance | 5,11 | 3,70 |
| Diamètre | 2,85 | 4,31 | | Critique | 5,22 | 2,91 |
| Vitalité | 3,06 | 2,52 | | Tourbillon | 5,45 | **6,88** (lourd : 4,45) |
| Rebond | 3,44 | 5,25 | | Nid | 5,48 | 5,77 |
| Toile | 3,96 | 3,07 | | Tirelire | 5,48 | 5,76 |
| Second souffle | 4,40 | 3,64 | | Glisse | 7,01 | **7,50** (lourd : 2,88) |
| Veine | 4,65 | 5,68 | | Coup de pouce | 7,39 | **6,47** (lourd : 2,66) |
| Amplification | 4,75 | **6,15** | | Précision | 7,45 | **7,34** (lourd : 3,89) |
| Couronne à deux réacteurs, attaque | 4,93 | 4,46 | | | | |

« Lourd » : la même famille avec des pièces lourdes choisies à la main (pas mesuré avant le changement). Au-dessus de 6 sans l'être avant : Feu, Tourbillon, Amplification ; pour l'Amplification, aucun assemblage lourd n'a été essayé.

## Pièges
- La liste de pièces du banc (`piecesPour`) empile des pièces qui ont le même malus : ajouter à la main un assemblage lourd avant de dire qu'une famille est faible.
- L'Endurance bascule vite : facteur 1,8 → place 1,67 ; facteur 2,4 → 3,04. Comparer deux réglages avec la MÊME graine.
- Couronne à deux réacteurs : son malus de Diamètre reste le plus gros du jeu ; celui de Perte de vitesse (− 8,2) était déjà dépassé par la Couronne moletée.
- Le Nid est arrondi au demi-gobelin : `tests/equilibre.mjs` voit un petit écart bonus / malus (déjà avant, plus de lignes maintenant).
