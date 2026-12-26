# Consigne : argent des gobelins arrêté à l'étape 6, Glisse beaucoup moins forte (26/12, soir)

**Louis, après quelques parties, mot pour mot** : « L'argent exponentiel existe toujours. Donc peut-être, au bout d'une certaine étape, arrêter d'augmenter l'argent des cafards de X% à chaque étape. Je pense qu'à partir du moment où on est à l'étape 6, donc que les dégâts x2 sont lancés, les cafards ne gagnent plus de pourcent d'argent donné. Et beaucoup nerfé l'évolution de la glisse. En fait, dès qu'on prend un petit peu de glisse, on écrase tous les cafards. Et ça va être encore pire maintenant que les pièges des gobelins sont nerfés. »

Équilibreur, AVANT de finir la Traînée de feu : range ton travail en cours dans un commit sur `feu-proportionnel`, puis branche `argent-glisse` à partir de `1fe8485` (la version en ligne). Deux étapes, deux commits.

## Étape 1 : l'argent
- `PALIERS_PRIME` (`src/config.js:101`) : garder les cinq premiers paliers ; plus aucune hausse après l'étape 6. Valeur gelée à ×2,55. Interrupteur pour l'ancienne liste. Bots, aides et textes FR/EN suivent.
- Mesuré par le chef de projet : ×1 à l'étape 1, ×1,35, ×1,76, ×2,11, ×2,36, **×2,55 à l'étape 6**, puis ×2,67, ×2,76 et ×2,81 à l'étape 9. La règle de Louis n'enlève donc que **9 %** à partir de l'étape 9 : elle ne suffira sans doute pas à arrêter l'emballement.
- Donc MESURER d'où il vient : argent gagné par étape (1 à 12) dans des parties entières, réparti entre paliers, espèces (×1,8 dès l'étape 5), nombre de gobelins écrasés, Prime, Combo, dorés, Nid, intérêts. Toupies : équilibrée, argent, Glisse.
- Ne rien changer d'autre. Si la règle de Louis ne suffit pas, me proposer UN réglage, chiffré : c'est Louis qui décide.

## Étape 2 : la Glisse
- « Beaucoup » moins forte, seulement par `POINT.glisse` ; le prix ne bouge pas. Base 33 %/s inchangée (décision de Louis), Glisse négative gardée.
- Aujourd'hui (`POINT.glisse` 1,17) : 33 %/s sans point, 23,4 à 5, 12,5 à 10, **0 à 15**, puis la toupie accélère (−14 à 20, −49 à 30).
- Gobelins écrasés sur 10 par lancer, étape 6, vraie physique (35 à 130 lancers par case, donc à ±0,3 près) :
  - toupie de départ : 2,0 ; Glisse 5 / 10 / 15 / 20 : 2,3 / 2,6 / 3,0 / 3,8 ; à 10 points, Lames 2,1, Élan 2,9, Diamètre 2,7, Poids 2,1, Endurance 2,2, Rotation 2,8 ;
  - toupie forte (Lames 15, Élan 5, Diamètre 5, Prime 5) : 3,1 ; + Glisse 5 / 10 / 15 / 20 : 3,4 / 3,8 / 4,2 / 5,2 ; + 10 Lames 3,4 ; + 10 Élan 3,8.
- Point de départ : diviser `POINT.glisse` par 2 (0 %/s à 30 points), puis mesurer. Visée : à points égaux, la Glisse ne dépasse plus les autres stats de déplacement, à 5 comme à 20 et 30 points, seule ou ajoutée à une toupie forte, avec les pièges adoucis.
- Les malus de Glisse des pièces baissent aussi : vérifier que ces pièces ne deviennent pas trop avantageuses.
- Outils : `docs/notes-sessions/outils/glisse-phys.mjs` et `glisse-phys2.mjs` (environ 1 minute chacun).

## Livraison
Tableau avant → après, ce qui n'est pas mesuré, puis je contrôle et je publie. Ensuite, reprise de la Traînée de feu.
