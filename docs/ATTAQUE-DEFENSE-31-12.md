# Attaque contre défense (31/12)

Demande de Louis : à investissement égal, l'Inertie et les Lames doivent faire à peu près égalité. **Rien n'a été changé dans le jeu.**

## Conclusion
1. **La défense perd par ses duels, pas par manque d'argent.** Même base, l'un ajoute les Lames, l'autre l'Inertie : 535 contre 515 💰 gagnés à l'étape 10 (−4 %), mais 86 % de leurs duels vont aux Lames.
2. **Aucun réglage de valeur ne donne l'égalité** (prix des Lames, prix de l'Inertie, ECARTS.defense).
3. **Cause** : à 550 💰, le panier attaque frappe 2,8 fois plus fort au lancer ; tout en Inertie, on reçoit seulement 11 % de dégâts en moins. Et la formule actuelle descend jusqu'à 0 % reçu : la pousser assez pour l'égalité rend intouchable avec les bonnes pièces.

## Duels directs, argent égal (100 / 290 / 550 💰 dépensés, soit à peu près les étapes 3 / 6 / 10)
Victoires du premier, en %. Pièces de départ, joueurs forts, argent partagé à parts égales entre les stats du panier. Graine 301 (200 duels, ± 3 à 6) ; lignes « même base » : graine 303 (1 000 duels, ± 2) ; « défense avec Rotation » : graine 304 (400 duels).

| Duel | 100 | 290 | 550 |
|---|---|---|---|
| Attaque (Lames, Poids, Élan, Rotation) contre ancienne défense (Inertie, Endurance, Équilibre, Poids) | 94 | 95 | 93 |
| Attaque contre Inertie + Poids + Blocage | 89 | 89 | 86 |
| Attaque contre défense avec Rotation (Inertie, Poids, Endurance, Rotation) | 85 | 91 | 91 |
| Lames seules contre Inertie seule | 96 | 99 | 100 |
| Lames seules contre défense avec Rotation | 53 | 40 | 29 |
| Même base + Lames contre même base + Inertie | 76 | 89 | 90 |

Inertie + Poids + Blocage fait un peu mieux que l'ancien panier contre l'attaque, mais perd quand même.

## Parties entières (réglage actuel, graines 171 à 174, 400 parties)

| Joueur | Place | 💰 ét. 3 / 6 / 10 / 15 | Vie ét. 3 / 6 / 10 / 15 |
|---|---|---|---|
| Attaque | 1,04 | 104 / 310 / 549 / 832 | 95 / 92 / 87 / 80 |
| Base + Lames | 2,18 | 103 / 301 / 535 / 816 | 92 / 86 / 76 / 54 |
| Base + Inertie | 3,72 | 102 / 296 / 515 / 784 | 92 / 82 / 57 / 18 |
| Base (Poids, Élan, Endurance, Équilibre, Rotation) | 3,93 | 101 / 294 / 516 / 787 | 92 / 82 / 54 / 12 |
| Défense avec Rotation | 4,75 | 101 / 287 / 497 / 762 | 91 / 77 / 41 / 3 |
| Inertie + Poids + Blocage | 6,17 | 100 / 271 / 464 / 717 | 90 / 67 / 16 / 0 |
| Ancienne défense | 6,30 | 99 / 267 / 450 / 675 | 90 / 67 / 14 / 0 |
| Tout en argent | 7,91 | 115 / 301 / 530 / – | 84 / 40 / 0 / 0 |

À partir de l'étape 10, l'argent n'est compté que pour les joueurs encore en vie. Le panier défense gagne aussi 18 % de moins que l'attaque à l'étape 10, en plus de perdre ses duels.
Attaque contre ancienne défense dans ces parties : 71 % (ét. 1-2), 88 % (3-4), 92 % (5-6), 95 % (7-8), 91 % (9-10).
Les places dépendent des sept adversaires : ne pas les comparer au grand tableau ni aux séries 151 à 154.

## Réglages essayés (même base + Lames contre même base + Inertie, 100 / 290 / 550 💰)

| Essai | Victoires des Lames | Attaque contre Inertie + Poids + Blocage | Problème |
|---|---|---|---|
| Actuel | 79 / 89 / 90 | 93 / 93 / 87 | |
| Prix des Lames 2,6 → 4 | 69 / 81 / 85 | 91 / 92 / 86 | ne suffit pas |
| Prix des Lames → 6 | 55 / 72 / 79 | 91 / 91 / 85 | Lames seules écrasées (8 % contre la défense avec Rotation à 290 💰) |
| Prix des Lames → 9 | 52 / 54 / 68 | 90 / 90 / 85 | idem, 3 % |
| Prix de l'Inertie 3,4 → 1 | 69 / 84 / 83 | 91 / 91 / 85 | ne suffit pas ; déjà trop forte dans le tableau à × 2 |
| ECARTS.defense 8 → 12 | 75 / 88 / 86 | – | 42 % des coups reçus avec les meilleures pièces et 9 points |
| ECARTS.defense → 16 | 74 / 86 / 83 | – | idem, 22 % |

Graine 304 (400 duels), sauf ECARTS : graine 303 (1 000 duels ; l'actuel y fait 76 / 89 / 90).
Parties entières, ECARTS 8 / 12 / 16 : base + Inertie 3,72 / 3,61 / 3,46 ; base + Lames 2,18 / 2,20 / 2,25 ; Inertie + Poids + Blocage 6,17 / 6,15 / 6,10. L'attaque garde 1,04 / 1,04 / 1,05.
ECARTS × 40 (graine 302) : Lames seules contre Inertie seule 73 / 44 / 21, mais 0 % de coups reçus avec les meilleures pièces.

## Piste à faire décider par Louis (nouvelle formule, pas appliquée)
Diviser le coup reçu au lieu de lui retirer un pourcentage : `coup ÷ (1 + k × Inertie)`. Chaque achat ajoute le même pas au diviseur, et personne ne devient intouchable. Duels directs, graine 305, 400 duels :

| k | Même base, Lames contre Inertie | Attaque contre Inertie + Poids + Blocage | Reçu avec 3 points / 9 points / meilleures pièces + 15 points |
|---|---|---|---|
| actuel | 79 / 89 / 90 (graine 304) | 93 / 93 / 87 (graine 304) | 96 / 88 / 53 % |
| 24 | 69 / 80 / 76 | 92 / 90 / 82 | 90 / 74 / 42 % |
| **48** | **55 / 58 / 31** | 88 / 86 / 79 | 81 / 59 / 26 % |
| 80 | 40 / 25 / 5 | 73 / 64 / 56 | 72 / 46 / 18 % |

L'égalité Lames / Inertie tombe près de 48, mais l'Inertie passe devant à 550 💰. **Pas mesuré en parties entières** : l'Inertie, ajoutée à un joueur complet, monterait sûrement dans le grand tableau et son prix serait à refaire.

## Piège de mesure
Les parts d'argent demandées à un joueur (« moitié en Lames ») ne sont pas suivies : il achète ce qui sort. « Mix-lames », « mix-rotation » et « équilibré » achetaient la même chose (9 % en Lames, les trois). Pour comparer deux stats, donner la même base SANS elles et en ajouter une seule.

Bancs : `tests/equilibrage/tableau/taches-paniers.mjs`, `taches-attaque-defense.mjs`, `lire-face-a-face.mjs`.
