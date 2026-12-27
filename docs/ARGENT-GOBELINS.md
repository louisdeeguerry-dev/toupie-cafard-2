# D'où vient l'argent ? (26/12, Équilibreur)

Louis : « L'argent exponentiel existe toujours. […] à partir du moment où on est à l'étape 6, […] les cafards ne gagnent plus de pourcent d'argent donné. »

**Appliqué** : cinq paliers au lieu de huit, ×2,55 gelé à partir de l'étape 6 (avant : ×2,81 à l'étape 9). Ancien : `globalThis.__PALIERS_AVANT_26_12 = true`.

## Mesure
`tests/equilibrage/argent-parties.mjs` : parties entières (étapes 1 à 12), vraie physique, vraie boutique, tout l'argent dépensé, 60 parties par profil.
Sans duel ni augmente. Joueur qui vise les groupes de gobelins (option `vise`).

| 💰 par lancer | étape 1 | étape 6 | étapes 11-12 avant | étapes 11-12 gelé |
|---|---|---|---|---|
| équilibrée | 6,6 | 23 | 50 | 39 |
| argent + pièces d'argent (niveau 3) | 7,8 | 40 | 74 | 71 |
| argent, visée au hasard | 5,5 | 28 | 49 | 41 |
| Glisse, visée au hasard | 5,8 | 21 | 25 | 22 |

Argent d'une partie : équilibrée 795 ± 24 → 702 ± 20. Argent + pièces : 1 236 ± 43 → 1 254 ± 38, l'écart est dans le bruit (au hasard : 1 073 → 989).

## La source
| Ce qui multiplie l'argent (argent + pièces) | étape 1 | étape 6 | étape 12 |
|---|---|---|---|
| paliers d'étape | 1 | 2,55 | 2,55 |
| espèces (gros, blindés, coureurs, piégeurs) | 1 | 1,75 | 1,76 |
| Prime × dorés × Combo | 1,20 | 1,71 | 2,59 |
| gobelins écrasés par lancer | 4,4 | 3,4 | 4,2 |

- **Jusqu'à l'étape 6**, la hausse est automatique : paliers × espèces = ×4,5, pour tout le monde, même sans une stat d'argent.
- **Après**, seuls montent Prime × dorés × Combo (+51 %) et les gobelins écrasés (+24 %) : la part du joueur.
- Intérêts : 2 à 12 % de l'argent. Le Nid ajoute 1 à 3 gobelins sur 10. Ce ne sont pas eux.

La règle ne suffit pas à elle seule : elle n'agit qu'après l'étape 6, quand l'argent par lancer a déjà été multiplié par 3,5 à 5.

## Réglage proposé, NON appliqué : moitié moins de supplément pour les espèces
Gros, blindé, coureur : 2 → 1,5 fois un gobelin de base ; piégeur : 3 → 2. (`TYPES[…].prime`, src/data/cafards.js)

| Avec le gel, joueur qui vise | étape 6 | étapes 11-12 | partie |
|---|---|---|---|
| équilibrée, gel seul | 23 | 39 | 702 |
| équilibrée, + espèces | 18 | 23 | 497 |
| argent + pièces, gel seul | 40 | 71 | 1 254 |
| argent + pièces, + espèces | 28 | 44 | 835 |

Autre piste mesurée et écartée : additionner Prime, dorés et Combo. Elle ne change rien pour l'équilibrée (712) et revient sur une décision de Louis (17/12 soir).
