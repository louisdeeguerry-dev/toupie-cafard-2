# Grand tableau du 30/12

Demande de Louis : un achat de Lames doit ajouter environ 2 points de dégâts ; l'argent doit perdre au début puis se rattraper. Valeurs trouvées par le chef de projet avec le tableau des 28 stats, posées et contrôlées par l'Équilibreur.
Tout l'ancien réglage : `globalThis.__ECARTS_AVANT_30_12 = true` (vérifié : identique à la version en ligne 0b6e85f, bots compris).

## Au contact
Écart de stats × 7 en attaque (avant × 2), Inertie × 8 (avant × 5). Coups × 1,15 et vie des gobelins inchangés.

| 1 achat commun, au lancer (coup de base 7,67) | avant | après | prix |
|---|---|---|---|
| Lames | + 0,44 | + 2,01 | 6 → 10 |
| Élan | + 0,84 | + 1,65 | 2 → 3 |
| Rotation | + 0,39 | + 1,35 | 5 → 6 |
| Poids | + 0,33 | + 1,17 | 6 |
| Inertie : part du coup reçue | 0,976 | 0,961 | 7 → 8 |

## Valeurs d'un point (`REGLAGE_30_12`, src/data/pieces.js)
Lames 1,33 → 1,75 ; Élan 1,28 → 0,72 ; Perte de vitesse 0,043 → 0,075 ; Prime 0,5 → 0,8 ; Trèfle 3,205 → 5,4 ; Combo 2,555 → 4,6 ; Tirelire 0,62 → 1,35 ; Arc 0,135 → 0,155 ; Laser 0,12 → 0,19 ; Feu 0,16 → 0,23 ; Toile 0,75 → 1,15 ; Lames déployables 0,25 → 0,175 ; Second souffle 0,0054 → 0,0068 ; **Coup de pouce 1,5 → 1,14**.
Prix : Inertie 2 ; Élan 0,7 ; Lames 2,6 ; Perte de vitesse 0,5 ; Rotation 1,5 ; Nid 1 ; Précision 2,1.

## Trois corrections ajoutées aux valeurs du chef
1. **Pièces.** L'écart × 7 grossissait aussi les bonus et les malus des pièces. Au niveau 5, la toupie d'attaque gagnait 96 % des parties, et celles de Feu, d'Arc ou de Précision tombaient à 0 dégât. Dans le budget des pièces SEULEMENT, un point compte maintenant pour son poids réel au contact : Lames × 2,81, Poids × 3,5, Élan × 1,27, Rotation × 3,03, Inertie × 1,44. Nid × 2 : garde les malus de gobelins divisés par deux (Louis, 29/12). La boutique et la toupie de départ ne changent pas.
2. **Coup de pouce.** L'Élan à 0,72 cassait la règle de Louis (un point d'Élan donne au moins 1,25 fois un point de Coup de pouce : 0,96) et le Coup de pouce finissait 2,95e. À 1,14 : rapport 1,26, place 3,87.

3. **Engrenage double.** Ses malus fixes (Élan, Rotation) comptaient × 7 : 3,71 → 0 dégât. Eux seuls comptent toujours × 2 (combat.js, `ecartMulti`) : 3,71 comme en ligne.

## Mesures
**Tableau des 28 stats** (pièces de départ, graines 31 à 36, 108 parties, marge ± 0,7 environ) : 27 stats entre 3,20 (Arc) et 5,36 (Tirelire) ; Lames 4,15, Inertie 3,97, Lames déployables 3,40, Coup de pouce 3,87 ; Nid 7,21 (déjà vrai en ligne).

**Argent contre attaque** (graines 31 à 34, 40 parties, mesuré avant la baisse du Coup de pouce) : « argent 3 étapes puis attaque » gagne 32 % de ses duels aux étapes 1 à 3, puis 65, 76, 75 et 69 % ; place 1,59 contre 1,76 pour l'attaque pure. Tout-argent jusqu'au bout : 7,67.

**Duels à argent égal** (60 / 130 / 300 💰, victoires ; même remarque) : Lames 73 / 76 / 80 ; Élan 63 / 63 / 59 ; Poids 55 / 59 / 64 ; Rotation 51 / 55 / 60 ; Inertie 22 / 14 / 10.

**Montages avec les pièces niveau 5** (48 parties chacun, graine 9), place en ligne → maintenant, même choix de pièces :

| Élan | Attaque | Rotation | Lames | Inertie | Arc | Départ | Laser | Poids | Blocage | Feu | Perte de vitesse | Prime |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1,20 → 1,48 | 1,55 → 2,81 | 2,06 → 5,17 | 2,97 → 3,86 | 3,60 → 7,01 | 4,02 → 3,50 | 4,10 → 3,90 | 4,58 → 5,46 | 4,64 → 6,53 | 5,07 → 6,88 | 5,40 → 3,86 | 6,11 → 2,22 | 6,44 → 3,99 |

**Abus.** 5 200 duels : aucune toupie neuve tuée en un coup, sauf 0 à 4 cas par série de 150 à 300, comme en ligne. Coup le plus fort (pièces niveau 5, 600 💰) : 43 ; avec un achat légendaire de Lames dès l'étape 1 : 34 (pièces niveau 5), 20,5 (niveau 1). Un critique double ces nombres. Part minimale reçue avec tout en Inertie : 0,70 à 600 💰 (jamais invulnérable).

**Bots.** Estimation des duels recalée sur 9 000 duels : bon favori 53,7 → 73,2 % (500 paires jamais vues).

## Reste connu
- Engrenage double : 1re place dans 100 % des parties, avant comme après.
- Élan avec ses pièces reste le montage le plus fort (déjà vrai en ligne, un peu moins maintenant).
- Inertie, Blocage et Poids AVEC leurs pièces finissent bas (6,5 à 7,0) ; Inertie perd ses duels à argent égal.
- Le pire assemblage de pièces possible (niveau 1) fait 0 dégât au lancer (0,6 en ligne). Sur 4 000 toupies au hasard : aucune sous 2.

Outils : `tests/equilibrage/tableau/` (lots.sh, essai.sh).
