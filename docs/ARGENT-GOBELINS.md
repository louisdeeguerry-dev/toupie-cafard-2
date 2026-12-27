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

## Réglage proposé le 26/12 (appliqué le 27/12, voir plus bas) : moitié moins de supplément pour les espèces
Gros, blindé, coureur : 2 → 1,5 fois un gobelin de base ; piégeur : 3 → 2. (`TYPES[…].prime`, src/data/cafards.js)

| Avec le gel, joueur qui vise | étape 6 | étapes 11-12 | partie |
|---|---|---|---|
| équilibrée, gel seul | 23 | 39 | 702 |
| équilibrée, + espèces | 18 | 23 | 497 |
| argent + pièces, gel seul | 40 | 71 | 1 254 |
| argent + pièces, + espèces | 28 | 44 | 835 |

Autre piste mesurée et écartée : additionner Prime, dorés et Combo. Elle ne change rien pour l'équilibrée (712) et revient sur une décision de Louis (17/12 soir).

## 27/12 : gros gobelins moins payés, APPLIQUÉ
Louis : « c'est bien de baisser l'argent des gros gobelins. Attention, faut quand même qu'ils donnent plus que les gobelins normaux. »
Gros, blindé, coureur : ×2 → **×1,5** ; piégeur : ×3 → **×2**. Doré inchangé. Ancien : `globalThis.__GROS_GOBELINS_AVANT_27_12 = true`.

**Argent payé, sans Prime** (test : `node tests/paie-gobelins.mjs`, étapes 1 à 20 ; étapes 3, 4 et 6 rejouées dans le vrai jeu)

| 💰 par gobelin | normal | gros, blindé, coureur : avant → après | piégeur : avant → après |
|---|---|---|---|
| étape 3 | 2 ou 3 | 5-6 → 4 | absent |
| étape 4 | 3 ou 4 (parfois moins, voir plus bas) | 6-7 → 5 | 9-10 → 5 à 7 |
| étapes 5 et 6 à 20 | 3 ou 4 | 7-8 → 5-6 | 10 à 12 → 7-8 |

**Arrondi corrigé.** À ×1,5, l'arrondi pouvait payer pareil un gros gobelin et un normal aux étapes 3 (+3) et 4 (+4), et plus tard avec certaines valeurs de Prime. Un gros gobelin paie maintenant toujours au moins 1 💰 de plus que le maximum d'un normal (même Prime, même doré, même Combo). Ce 💰 est une avance, reprise sur les gobelins suivants : à l'étape 4, un gobelin normal peut donc payer 1 ou 2 au lieu de 3. Le total versé ne change pas (fonction `payer`, src/data/cafards.js).
Exception : un gobelin normal DORÉ (×1,8) paie maintenant plus qu'un gros gobelin non doré (×1,5) ; avant, ×1,8 contre ×2.

**Argent d'une partie de 12 étapes** (vraie physique, 21 parties par case en équilibrée, 15 en argent)

| | avant | après | écart |
|---|---|---|---|
| joueur moyen, toupie équilibrée | 836 ± 36 | 575 ± 38 | −31 % |
| joueur moyen, stats d'argent | 1 033 ± 53 | 665 ± 26 | −36 % |
| joueur fort, toupie équilibrée | 1 059 ± 63 | 682 ± 31 | −36 % |
| joueur fort, stats d'argent | 1 339 ± 50 | 843 ± 42 | −37 % |

« Moyen » vise au hasard, « fort » vise les groupes. À toupie égale, étape 6 : −20 % par lancer (14,4 → 11,6). Le reste vient des achats en moins : aux étapes 6 à 12, la toupie équilibrée écrase 10 à 13 % de gobelins en moins.

**Stats d'argent** : ni plus fortes ni plus faibles. Place moyenne simulée (4,5 = milieu) : Prime 5,16 → 5,13 ; Combo 5,38 → 5,31 ; Trèfle doré 5,14 → 5,10 ; Nid 4,91 → 4,90. Aucune autre stat ne bouge de plus de 0,2.

**Bots** : leur modèle suit la même baisse (−21 % par lancer à l'étape 6), `PART_SUPPLEMENT` et `PRIME_CALEE`.
Non vérifié : partie jouée à la main, partie en ligne.
