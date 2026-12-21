# Formule de dégâts unique (431f35c) et taille d'arène (Équilibreur, 21/12) — MESURE, rien d'appliqué

Vraie physique, dans un onglet (banc `degats-onglet.js`, archivé dans ../toupie-cafard-2-etudes/2026-12-21-degats-arene/), sans Flair, avec 80 % de lancers parfaits.
« Avant » = `__DEGATS_AVANT_21_12` ; la taille de l'arène passe par `rayonArene(R)` (bureau et duel), sans changer le code.

## 1. Cafards tués par lancer (+4 points par étape ; 150 lancers par case ; arène 0,6 m)
| | é1 | é5 | é10 |
|---|---|---|---|
| uniforme, avant → après | 3,38 → 3,67 | 2,77 → 3,01 | 2,71 → 3,04 |
| 50 % de Nid, avant → après | 3,86 → 4,03 | 3,77 → 4,47 | 4,87 → 4,89 |
La nouvelle formule tue **+8 à +12 %** de cafards (uniforme) : la vitesse et le poids comptent maintenant contre les cafards.

## 2. Duels (0,6 m ; 200 duels entre stratégies prises au hasard, pièces niveau 3)
| | avant | après |
|---|---|---|
| dégâts moyens par coup (% de la rotation de lancer de la cible) | 4,3 % | 5,9 % (+37 %) |
| contacts par duel | 2,08 | 2,52 |
| durée d'un duel | 20,5 s | 19,5 s |
| duels sans contact | 37,5 % | 35 % |
| lourde + lames (123 g, lames ×1,05) contre rapide (1,48 m/s, 98 g), 200 duels | 44 % – 36 % (21 % nuls) | **54 % – 28 %** (18 % nuls) |
Les toupies « lourde » et « rapide » sont la meilleure pièce niveau 3 de chaque emplacement pour Poids + Lames, ou pour Puissance + Élan. Avec la nouvelle formule, la lourde prend nettement l'avantage.

## 3. Taille de l'arène (bureau = duel ; nouvelle formule ; 150 lancers, 200 duels)
| R | duels sans contact | contacts par duel | durée | tués é1 / é5 / é10 (uniforme) |
|---|---|---|---|---|
| 0,6 m (actuel) | 35 % | 2,52 | 19,5 s | 3,67 / 3,01 / 3,04 |
| 0,55 m | 24 % | 2,85 | 18,9 s | 3,91 / 3,37 / 3,13 |
| 0,5 m | 23,5 % | 3,20 | 18,6 s | 4,53 / 3,70 / 3,71 |

**Recommandation : 0,55 m.** Elle enlève presque tous les duels sans contact que 0,5 m enlèverait (24 % contre 23,5 %), pour seulement +3 à +12 % de cafards tués, contre +22 % à 0,5 m.

## 4. Le tournoi des bots ne voit pas la nouvelle formule
Le modèle des bots ignore la formule de dégâts, sur les deux plans :
- **Contre les cafards** : le nombre de coups est vie ÷ (2,6 × Lames × critique) (bots.js:113). Ni le poids, ni la vitesse, ni la rotation n'y entrent.
- **En duel** : le résultat sort d'une force calée sur l'ancienne vraie physique (POIDS_DUEL, bots.js:251).

Il faudrait recaler POIDS_DUEL (tests/equilibrage/caler-duel.mjs) en vraie physique, et ajouter le poids et la vitesse au modèle des cafards.

## À rééquilibrer ensuite (propositions, non appliquées, non mesurées)
- **Contre les cafards** : avec 0,55 m et la nouvelle formule, on tue +15 à +20 % de cafards par rapport à avant. Pour revenir au rythme d'avant, baisser K_CAFARD_ROTATION d'environ 15 % (ou monter la vie des cafards d'autant), puis remesurer.
- **En duel** : les coups font +37 %. Si Louis veut garder la durée des duels, baisser K_TOUPIE d'environ 25 %. Sinon, ne rien changer : les duels raccourcissent seulement d'environ 1 s.
- **Lourde + lames contre rapide** (54 – 28 %) : c'est à surveiller par stat, après le recalage du modèle des bots. Pistes : POINT de Puissance et d'Élan, ou V_REF.
