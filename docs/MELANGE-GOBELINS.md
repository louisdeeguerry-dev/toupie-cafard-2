# Mélange des gobelins par étape (Équilibreur, 25/12) : MESURE et PROPOSITION, rien d'appliqué

**Conseil : variante A.** Coureurs dès l'étape 2, un piégeur dès l'étape 3, primes inchangées, table POINT inchangée.

## Cause
Depuis le 17/12, `compositionEtape` décale le mélange de 2 étapes : gobelins de base seuls aux étapes 1 à 3, gros à la 4, blindé et coureur à la 5, piégeur à la 6 (après 5 duels).

## 1. Qui atteint chaque étape (parties simulées, 1 joueur + 7 bots, mélange actuel)
| Joueur | étape 2 | 3 | 4 (gros) | 5 (blindé, coureur) | 6 (piégeur) |
|---|---|---|---|---|---|
| Débutant | 100 % | 89 % | 65 % | 39 % | 21 % |
| Moyen | 100 % | 95 % | 87 % | 75 % | 63 % |
| Bon | 100 % | 97 % | 91 % | 85 % | 76 % |

⚠️ Hypothèse BASSE : le gagnant d'un vrai duel garde 20 à 70 % de sa vie (1 500 parties par type). Avec le reste mesuré en physique le 24/12 (3,4 % en moyenne), 100 % des joueurs simulés atteignent l'étape 6. La réalité n'est pas mesurée : la simulation ignore aussi les parties quittées. Dans les deux cas, le piégeur n'arrive qu'après 5 duels.

## 2. Variantes (nombres réels sur 10 gobelins, `especesVague`)
| Étape | Actuel | **A (conseillée)** | B (varié tout de suite) | C (d'avant le 17/12) |
|---|---|---|---|---|
| 1 | 10 base | 10 base | 10 base | 10 base |
| 2 | 10 base | 8 base, 2 coureurs | 7 base, 1 gros, 2 coureurs | 7 base, 3 gros |
| 3 | 10 base | 8 base, 1 coureur, **1 piégeur** | 6 base, 1 gros, 1 coureur, **2 piégeurs** | 5 base, 2 gros, 2 blindés, 1 coureur |
| 4 | 7 base, 3 gros | 6 base, 2 gros, 1 coureur, 1 piégeur | 4 base, 2 gros, 1 blindé, 1 coureur, 2 piégeurs | 3 base, 2 gros, 2 blindés, 2 coureurs, **1 piégeur** |
| 5 | 5 base, 2 gros, 2 blindés, 1 coureur | 4 base, 2 gros, 2 blindés, 1 coureur, 1 piégeur | comme l'étape 6 | comme l'étape 6 |
| 6 et + | 3 base, 2 gros, 2 blindés, 2 coureurs, 1 piégeur | pareil | pareil | pareil |

Avec A, le piégeur est vu par tous ceux qui atteignent l'étape 3 : au moins 89 % des débutants, 95 % des moyens, 97 % des bons (hypothèse basse), au lieu de 21, 63 et 76 %.

La table finale demande 20 % de piégeurs, mais les arrondis donnent 11 gobelins pour 10 places : le dernier, un piégeur, saute. Il n'y en a donc qu'un sur 10 aux étapes 6 et suivantes (existant, non modifié).

## 3. Argent et gobelins écrasés (vraie physique, 110 à 114 étapes de 3 lancers par case)
Écart avec le mélange actuel, par lancer. Les cases valent à quelques % près (marge non calculée).

| | Écrasés, étapes 2 / 3 / 4 / 5 | Or, étapes 2 / 3 / 4 / 5 | Or, somme des étapes 2 à 5 |
|---|---|---|---|
| **A** débutant | −15 / −13 / −10 / −5 % | −8 / 0 / −2 / +3 % | −1 % |
| **A** moyen | −15 / −12 / −11 / −5 % | −5 / +2 / −4 / +5 % | 0 % |
| **A** bon | −15 / −20 / −7 / −8 % | −6 / −8 / +1 / +2 % | −2 % |
| B débutant | −19 / −30 / −25 / −15 % | −8 / −3 / 0 / +3 % | −1 % |
| B moyen | −23 / −31 / −28 / −19 % | −12 / −2 / −3 / −3 % | −4 % |
| B bon | −18 / −28 / −28 / −13 % | −4 / +4 / −3 / +2 % | 0 % |
| C débutant | −20 / −30 / −32 / −17 % | −4 / −4 / −9 / 0 % | −4 % |
| C moyen | −22 / −32 / −26 / −17 % | −6 / −8 / −1 / −1 % | −3 % |
| C bon | −18 / −27 / −30 / −14 % | −3 / −1 / −6 / +2 % | −2 % |

- L'argent ne s'emballe pas : les espèces paient plus, mais elles s'écrasent moins et les pièges freinent la toupie. **Aucune prime à corriger.**
- Difficulté : A enlève environ un demi-gobelin par lancer aux étapes 2 et 3 (moyen : 4,0 → 3,4 et 3,9 → 3,4) ; B et C en enlèvent plus d'un à l'étape 3.
- Partie entière simulée, joueur et bots au même mélange (700 parties) : A donne −4 % d'or des gobelins au débutant, −2 % au moyen, −2 % au bon ; places 6,27 → 6,43, 3,64 → 3,67, 2,73 → 2,70.

## 4. Les bots
Ils lisent le même `compositionEtape` (src/bots.js) : ils suivent le mélange sans rien ajouter. **Mais leur calcul d'argent ne connaît ni la fuite, ni l'armure, ni les pièges.** Sans recalage, avec A, un joueur calculé par ce modèle gagne trop : environ +15 à +22 % à l'étape 2, +25 à +33 % à la 3, +15 à +22 % à la 4, +6 à +14 % à la 5 (600 parties), alors que la physique donne à peu près 0. À corriger en même temps que la table, dans `jouerLancerBot` : écrasés et or multipliés par le rapport des mélanges (poids `FACILITE` de `melange-gobelins-tables.js`, exemple dans la fonction `lancer` de `melange-gobelins.mjs`).

## 5. À écrire dans src/data/cafards.js (pas fait)
```js
export const COMPOSITION_25_12 = [
  { cafard: 1 },
  { cafard: 0.8, coureur: 0.2 },
  { cafard: 0.8, coureur: 0.1, araignee: 0.1 },
  { cafard: 0.6, gros: 0.2, coureur: 0.1, araignee: 0.1 },
  { cafard: 0.4, gros: 0.2, blinde: 0.2, coureur: 0.1, araignee: 0.1 },
  { cafard: 0.3, gros: 0.15, blinde: 0.2, coureur: 0.15, araignee: 0.2 },
];
// Ancien mélange (décalé de 2 étapes) : globalThis.__COMPOSITION_17_12 = true ; d'avant le 17/12 : __COMPOSITION_V1 (inchangé)
export const compositionEtape = etape => {
  const v1 = globalThis.__ANCIEN_17_12 || globalThis.__COMPOSITION_V1, t = v1 || globalThis.__COMPOSITION_17_12 ? COMPOSITION : COMPOSITION_25_12;
  return t[Math.min(t.length, Math.max(1, v1 || t !== COMPOSITION ? etape : etape - 2)) - 1];
};
```
`nouveauxTypes` suit la table : coureur annoncé à l'étape 2, piégeur à la 3, gros à la 4, blindé à la 5 (vérifié en exécutant ce code hors du jeu).

## Limites
Visée au hasard autour du centre (le tireur n'évite pas les pièges ni ne vise les gros) ; 15 s d'attente entre deux lancers (hypothèse) ; pas de 1/60 s ; joueurs grandis comme des bots ; délais du piège actuels. Pas d'essai par un vrai joueur.

## Refaire les mesures
`node tests/equilibrage/melange-gobelins.mjs 700` (`PESSIMISTE=1` : tableau 1 ; `SANS_RECALAGE=1` : modèle des bots brut) ; physique : `tests/equilibrage/melange-gobelins-phys.js` dans un onglet ; données : `tests/equilibrage/donnees/melange-gobelins-25-12.json` (par joueur, étape, variante, espèce : [écrasés, écrasés × prime du joueur et combo] par lancer).
