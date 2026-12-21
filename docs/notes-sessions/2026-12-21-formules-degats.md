# Dégâts : vitesse, Poids et Lames ensemble (Équilibreur, 21/12) — PROPOSITION, rien d'appliqué

Aujourd'hui (`degatsCoup`, src/combat.js:34) : dégâts en duel = K_TOUPIE × v × masse ÷ 100 g × lames, avec v la vitesse de l'attaquant **avant** le choc (physics.js:525). C'est un produit : une vitesse nulle donne 0 dégât. Contre un cafard, le coup dépend de la **rotation** (`degatsCafardRotation`) : la vitesse n'y compte pas.

## Mesure en vraie physique (onglet, arène de 0,6 m, 100 duels par ligne)
Toupie évoluée A (20 points de Lames, 20 de Poids, 10 d'Endurance, 6 d'Inertie : 188 g, lames ×1,38) contre la toupie de base lancée sur elle.

| A | 1er coup de A | Total A → B | Total B → A |
|---|---|---|---|
| posée au centre (puissance 0,02) | **4,4 %** | 3,9 % | 3,8 % |
| lancée à fond | 8,1 % | 4,6 % | 2,3 % |

Le « 1 % » de Louis se confirme dans son principe, mais pas dans sa valeur. Posée au centre, A frappe encore avec ce qui lui reste de vitesse (la danse, environ 0,25 m/s d'après la formule, non mesuré directement), et une toupie vraiment immobile ferait 0. Le 1 % correspond à environ 0,06 m/s : une toupie presque arrêtée. **Non vérifié :** la vitesse exacte de A au moment du choc.

## Formules proposées (calcul, normalisées pour que la toupie de base lancée garde 6,3 %)
Notations : v̂ = v ÷ 0,95 m/s, m̂ = masse ÷ 100 g, l = lames, ω̂ = rotation ÷ rotation de lancer.
- **F1, plancher par facteur** (comme l'argent, chaque facteur en (1 + bonus)) : D₀ × g(v̂) × g(m̂) × g(l), avec g(x) = 0,4 + 0,6·x. Aucun facteur ne tombe sous 40 %.
- **F2, somme de paires** : D₀ × (v̂·m̂ + v̂·l + m̂·l) ÷ 3. Chaque paire compte : l'élan, la coupe en mouvement, et le poids de la lame au contact.
- **F3, vitesse de contact** = déplacement + bord qui tourne : D₀ × (v̂ + 0,5·ω̂) ÷ 1,5 × m̂ × l. C'est le plus mécanique (même idée que le coup sur un cafard), mais le Poids et les Lames restent des multiplicateurs purs.

| Cas (duel = % de vie de la cible ; cafard = PV) | v̂ / m̂ / l | Actuel | F1 | F2 | F3 | Cafard actuel | Cafard F3 |
|---|---|---|---|---|---|---|---|
| Toupie de base lancée | 1 / 1 / 1 | 6,3 % | 6,3 % | 6,3 % | 6,3 % | 5,7 | 5,7 |
| Louis 1 : très légère + lames + vitesse | 1,5 / 0,5 / 1,5 | 7,1 % | 7,5 % | 7,9 % | 6,3 % | 4,2 | 5,7 |
| Louis 2 : très lourde + très rapide + sans lames | 1,5 / 2 / 0,6 | 11,4 % | 10,0 % | 10,8 % | 10,1 % | 6,8 | 9,0 |
| Louis 3 : lames + poids, **à l'arrêt** | 0 / 1,8 / 1,4 | **0 %** | 4,6 % | 5,3 % | 5,3 % | 14,3 | 4,8 |
| Toupie de base à l'arrêt | 0 / 1 / 1 | 0 % | 2,5 % | 2,1 % | 2,1 % | 5,7 | 1,9 |
| Vitesse seule ×3 | 3 / 1 / 1 | 19,0 % | 13,9 % | 14,8 % | 14,8 % | 5,7 | 13,2 |
| Poids seul ×3 | 1 / 3 / 1 | 19,0 % | 13,9 % | 14,8 % | 19,0 % | 17,0 | 17,0 |
| Lames seules ×3 | 1 / 1 / 3 | 19,0 % | 13,9 % | 14,8 % | 19,0 % | 17,0 | 17,0 |
| Très rapide, très légère, sans lames | 3 / 0,5 / 0,6 | 5,7 % | 7,4 % | 7,6 % | 4,4 % | 1,7 | 4,0 |

Les trois cas de Louis font mal avec F1, F2 et F3 (4,6 à 10,8 %), alors qu'aujourd'hui le cas 3 donne 0.
« Aucun facteur seul ne domine » : avec F1 et F2, tripler un seul facteur donne ×2,2 à ×2,3, et les trois facteurs pèsent pareil. Avec F3, le Poids et les Lames triplés donnent toujours ×3.

## Recommandation : F2 (somme de paires)
- C'est la formule qui suit le mieux la demande : « ils fonctionnent ensemble, qu'il en manque un ne fait pas 0 ». Les trois facteurs sont symétriques.
- Elle reste lisible : à l'arrêt, seul m̂·l compte, soit 1/3 du coup de base avec poids et lames de base, et 5,3 % pour le cas 3 de Louis.
- Contre les cafards, on garde la règle actuelle (rotation), qui donne déjà des dégâts à l'arrêt.
- Variante si Louis tient à la mécanique : F2 avec v̂ remplacé par la vitesse de contact (v̂ + 0,5·ω̂) ÷ 1,5. Les dégâts baissent alors quand la toupie ralentit de rotation.

## Ce qui changerait
- `degatsCoup(K, v, masse, lames)` → K × (v̂·m̂ + v̂·l + m̂·l) ÷ 3, avec v̂ = v ÷ 0,95 (nouvelle constante V_REF). K_TOUPIE reste à 40/6 : la toupie de base lancée garde 6,3 %.
- Repères de tests/regles-combat.mjs :
  - la ligne 43 change : « K 1, vitesse 2, masse 3, lames 1,5 » vaut 9 aujourd'hui ; avec F2 et v̂ = 2, cela donne (6 + 3 + 4,5) ÷ 3 = **4,5** ;
  - repères à ajouter : « à l'arrêt, masse 1, lames 1 → K ÷ 3 » et « base lancée → K » ;
  - les lignes 46-47 (cafards) ne changent pas.
- docs/REGLES-COMBAT.md, règle 4, à réécrire. Tout l'équilibrage de duel (POINT de Lames, Poids, Élan) est à remesurer ensuite, par tournoi et en vraie physique.
