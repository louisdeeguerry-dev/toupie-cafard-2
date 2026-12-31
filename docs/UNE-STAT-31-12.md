# Une stat à la fois, à argent égal (31/12)

Contre-mesure demandée après [ATTAQUE-DEFENSE-31-12.md](ATTAQUE-DEFENSE-31-12.md) : dans le tableau du matin, la part d'argent demandée pour une stat n'était pas suivie.

## Conclusion
1. **Inertie à × 3,4 : juste, on garde.** 8e des 28 stats. À l'ancien prix (× 2), elle gagne 0,58 à 0,80 place et passe devant presque toutes les autres.
2. **Lames déployables à × 1,6 : juste, on garde.** 10e des 28 stats. À l'ancien prix (× 1), elles gagnent 0,57 à 0,74 place.
3. **Les Lames sont la vraie anomalie** : premières dans 99 % des parties où elles sont ajoutées (place 1,03, la suivante hors base est à 3,85).
4. **La formule qui divise n'est pas une solution à elle seule.** À k = 36, l'Inertie devient à peu près l'égale des Lames, donc aussi hors norme qu'elles.

## Méthode
Tous les joueurs achètent la même base (Poids, Élan, Perte de vitesse, Équilibre, Rotation). Un quart de TOUT l'argent touché va à une seule stat, au vrai prix commun. Une fraction de lot donne la même fraction de points : l'argent mis est donc exactement égal (30 / 80 / 140 💰 environ aux étapes 3 / 6 / 10 ; un peu plus pour les stats d'argent, qui gagnent plus). « Base » est le témoin : le même quart, remis dans la base.
Pièces de départ, joueurs forts, 8 par partie, adversaires tirés au hasard, vraie physique. Sans rareté ni chance de tirage pour ce quart.
Une stat hors de la base profite de ses premiers lots, moins chers ; Poids, Rotation, Élan, Perte de vitesse et Équilibre sont déjà entamés. Les comparer entre elles, pas aux autres.

## Les 28 stats (760 parties, graines 401 à 404, valeurs en ligne)

| Stat ajoutée | Place | ± | 1re |
|---|---|---|---|
| Lames | 1,03 | 0,04 | 99 % |
| Base seule (témoin) | 1,48 | 0,14 | 70 % |
| Poids | 2,64 | 0,23 | 29 % |
| Rotation | 2,84 | 0,23 | 23 % |
| Élan | 3,25 | 0,23 | 13 % |
| Coup de pouce | 3,85 | 0,31 | 17 % |
| Amplification | 3,86 | 0,28 | 10 % |
| Arc électrique | 4,02 | 0,27 | 9 % |
| **Inertie** | 4,02 | 0,28 | 12 % |
| Nid | 4,24 | 0,27 | 9 % |
| **Lames déployables** | 4,25 | 0,29 | 10 % |
| Coup critique | 4,28 | 0,29 | 11 % |
| Perte de vitesse | 4,32 | 0,26 | 5 % |
| Équilibre | 4,70 | 0,26 | 4 % |
| Traînée de feu | 4,71 | 0,28 | 6 % |
| Blocage | 4,89 | 0,28 | 6 % |
| Tourbillon | 5,15 | 0,27 | 3 % |
| Second souffle | 5,15 | 0,26 | 1 % |
| Précision | 5,31 | 0,24 | 1 % |
| Rebond | 5,32 | 0,25 | 1 % |
| Trèfle doré | 5,32 | 0,28 | 5 % |
| Diamètre | 5,37 | 0,27 | 4 % |
| Combo | 5,49 | 0,26 | 2 % |
| Prime | 5,51 | 0,27 | 1 % |
| Laser | 5,52 | 0,27 | 1 % |
| Glisse | 5,68 | 0,26 | 2 % |
| Chance | 5,93 | 0,26 | 4 % |
| Tirelire | 6,12 | 0,24 | 1 % |
| Lance-toile | 6,21 | 0,23 | 0 % |

Médiane des 28 stats : 4,80 ; moyenne : 4,61. Toutes les stats, sauf les Lames, font moins bien que de répartir le même argent dans la base : ce n'est pas propre à l'Inertie.

## Prix d'avant et d'après, dans les mêmes parties
Quatre joueurs fixes (Inertie et Lames déployables, deux prix chacune), la base et trois autres stats tirées au hasard. 760 parties par ligne.

| | Un quart de l'argent (graines 411 à 414) | La moitié (graines 421 à 424) |
|---|---|---|
| Inertie × 3,4 (en ligne) | 4,88 ± 0,14 | 4,86 ± 0,12 |
| Inertie × 2 (avant) | 4,31 ± 0,14 | 4,06 ± 0,12 |
| Écart, partie par partie | 0,58 ± 0,22 | 0,80 ± 0,18 |
| Lames déployables × 1,6 (en ligne) | 4,97 ± 0,14 | 5,33 ± 0,14 |
| Lames déployables × 1 (avant) | 4,23 ± 0,14 | 4,76 ± 0,14 |
| Écart, partie par partie | 0,74 ± 0,22 | 0,57 ± 0,21 |
| Médiane des 26 autres stats | 5,53 | 5,76 |

Même au nouveau prix, les deux restent un peu au-dessus de la médiane. Revenir en arrière les en éloignerait encore. Réserve : à la moitié de l'argent, Poids, Rotation et Élan (2,1 à 3,1) restent devant l'Inertie aux deux prix.

## Formule à l'essai, éteinte : coup ÷ (1 + k × Inertie)
`globalThis.__INERTIE_DIVISE = k` (src/combat.js). Sans lui, rien ne change. Un malus d'Inertie garde la formule actuelle. **Louis a demandé que la forme des formules ne change pas : mesure seulement.**

Coups reçus pour 3 / 9 points : actuel 96 / 88 % ; k = 24 : 90 / 74 % ; k = 36 : 85 / 66 % ; k = 48 : 81 / 59 %.

**Dans les mêmes parties** (760, graines 441 à 444, un quart de l'argent, chaque joueur Inertie avec son propre k) :

| Joueur | Place | 1re | Duels gagnés ét. 1-3 / 4-6 / 7-10 / 11+ | Vie ét. 3 / 6 / 10 | Égalités | Durée d'un duel | Duels gagnés par les Lames contre lui |
|---|---|---|---|---|---|---|---|
| Inertie, k = 48 | 1,36 ± 0,06 | 79 % | 54 / 68 / 78 / 75 | 92 / 85 / 76 | 9 % | 13,9 s | 59 / 60 / 51 / 28 % |
| Lames | 2,29 ± 0,06 | 11 % | 66 / 78 / 79 / 52 | 94 / 89 / 80 | 9 % | 12,3 s | |
| Inertie, k = 36 | 2,96 ± 0,09 | 9 % | 51 / 58 / 64 / 51 | 91 / 82 / 66 | 10 % | 14,1 s | 64 / 69 / 69 / 53 % |
| Base | 4,52 ± 0,08 | 0 % | 58 / 56 / 56 / 36 | 92 / 81 / 60 | 10 % | 13,3 s | |
| Inertie, k = 24 | 4,62 ± 0,09 | 0 % | 46 / 47 / 49 / 36 | 90 / 78 / 54 | 10 % | 14,3 s | 68 / 78 / 84 / 77 % |
| Inertie actuelle | 6,60 ± 0,08 | 0 % | 40 / 32 / 26 / 22 | 89 / 71 / 32 | 9 % | 14,4 s | 74 / 88 / 92 / 94 % |

Les 26 autres stats finissent entre 5,58 et 7,45 : au prix actuel, l'Inertie passe devant elles toutes dès k = 24.

**Appliquée à tous** (400 parties chacune, graines 171 à 174, joueurs de ATTAQUE-DEFENSE-31-12) :

| | actuel | k = 24 | k = 36 | k = 48 |
|---|---|---|---|---|
| Attaque | 1,04 | 1,06 | 1,11 | 1,35 |
| Base + Lames | 2,18 | 2,36 | 2,76 | 3,15 |
| Base + Inertie | 3,72 | 3,33 | 2,83 | 2,45 |
| Défense avec Rotation | 4,75 | 4,29 | 4,07 | 3,65 |
| Inertie + Poids + Blocage | 6,17 | 6,05 | 6,03 | 5,78 |
| Ancienne défense | 6,30 | 6,36 | 6,32 | 6,14 |
| Tout en argent | 7,91 | 7,96 | 7,98 | 7,99 |
| Vie à l'étape 10, base + Inertie | 57 | 60 | 65 | 67 |
| Vie à l'étape 10, Inertie + Poids + Blocage | 16 | 25 | 28 | 35 |
| Égalités, tous les duels | 7,1 % | 7,7 % | 8,0 % | 8,4 % |
| Durée d'un duel | 13,4 s | 13,6 s | 13,8 s | 14,0 s |
| Durée d'une partie (étapes) | 20,9 | 21,9 | 22,9 | 24,4 |

Les paniers tout en défense restent en bas : ils mettent peu d'argent en Inertie et n'ont presque pas de dégâts.

**Pire cas** : meilleures pièces d'Inertie niveau 5, argent en Inertie, Perte de vitesse, Rotation et Poids, contre l'attaque avec les meilleures pièces de Lames (400 duels, graine 306). Victoires de l'attaque à 290 / 1 000 💰 : actuel 70 / 65 % ; k = 24 : 46 / 27 % ; k = 36 : 21 / 6 % ; k = 48 : 8 / 3 %. Les pièces d'Inertie seraient donc à refaire avec le prix.

Contraintes : perte minimum 5 PV et vie des gobelins inchangées ; l'Inertie ne fait que réduire un coup, elle n'en crée pas de plus fort ; tout en argent reste dernier.

## Pièges de mesure
- Un réglage par joueur doit passer par les points achetés : la physique recalcule les stats de la toupie. Une première série (graines 431 à 434) donnait quatre « Inertie » identiques à cause de cela ; elle est jetée, pas versée. Contrôle fait ensuite : le réglage par joueur et le réglage pour tous donnent le même résultat (14,6 % de victoires des Lames, contre 90,4 % sans).
- Les places dépendent des adversaires : ne comparer qu'à l'intérieur d'une série.

## Refaire
`une-stat.sh <nom> <parties par graine> '{}' <part> '<joueurs fixes>' <graines>` puis `une-stat.mjs verser …` (registre-3.json) ; `une-stat.mjs registre` relit tout. `inertie@0.588` = son prix × 0,588 ; `DIVISE=1` et `inertie/36` = k 36.

Suite : le prix des Lames et le défaut de cette base pour une stat laissée dehors sont dans [LAMES-31-12.md](LAMES-31-12.md).
