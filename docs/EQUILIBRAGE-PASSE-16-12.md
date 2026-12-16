# Passe d'équilibrage du 16/12 (soir) — argent, Banquier, arène, stats, pièces

Demandes de Louis :
- « 1 de stat, c'est pas 15 % d'argent en plus, mais peut-être 25 », sans baisser les prix ;
- revoir la stratégie d'achat du Banquier ;
- refaire une passe d'équilibrage : bouger la stat si une stat est trop forte, changer un peu la pièce si c'est une pièce ;
- vérifier qu'un build spécialisé (Élan + Laser ou Feu) se classe bien ;
- arènes un peu plus petites, pour que les duels sans contact soient un peu plus rares.

Tableau complet de toutes les stats, avec leurs formules : **docs/STATS.xlsx**, généré par `node outils/excel-stats.mjs`.

## Ce qui change dans le jeu

| Quoi | Avant | Maintenant | Pourquoi |
|---|---|---|---|
| Arène de duel (bureau neutre) | 40 cm | **35 cm** | Physique, 600 duels : duels sans contact 18,7 → 15,8 %, la toupie d'endurance qui fuit gagne 44 → 38 %. La cuvette supprimait TOUS les duels sans contact : rejetée. |
| Stats d'argent (1 point) | Prime +15 %, Nid 2,5 cafards | **Prime +27 %, Nid 4 cafards**, Chance et Combo ×2, Veine ≈ pareil | Prix de la boutique inchangés (les choix restent raisonnés). |
| Table POINT (toutes les stats) | voir commentaires de src/data/pieces.js | réglée automatiquement vers la médiane | Les 23 stats de duel ou d'argent mesurées valent maintenant 0,57 à 0,74 place pour +2 points (sauf Nid, Chance, Combo, Diamètre : plafonnés). |
| Plancher des stats | aucun (une stat pouvait devenir négative) | **1 %** | Bug : Hydre + Jumelle + Escargot donnait −90 tours et des intérêts NaN. |
| Banquier | achetait de l'argent dès le début | survie d'abord (PV < 30 puis < 70), Tirelire/Prime aux étapes 1-3, puis duel | top 4 : 16 → 26 % |
| Base cotte de mailles | Glisse −2 | Glisse −1, Élan −0,6 | +0,60 place → +0,32 |
| Âme de phénix | Tirelire −2 | Tirelire −1, Élan −0,6 | +0,35 → +0,27 |
| Augmentes | — | réglées automatiquement (70) + 6 à la main (Jumelle 100 % des malus, Vampire 35 %, Éleveur, Exterminateur total…) | Argent 4,20-4,51, Or 4,21-4,62, Prisme 3,91-4,89 (Phénix 3,70 : rare exprès) |
| Descriptions | 4 fausses (Canon de verre, Escargot, Adrénaline…) | corrigées | |
| Compteur « Lancer 4/3 » pendant le choix d'augmente | bug | borné à 3/3 | |

## Le modèle des bots

- **Duel recalé à 35 cm** : nouvelles mesures de physique (points et paires de stratégies), dans `tests/equilibrage/donnees/*-arene35.json`.
- Le calage libre ne voyait plus l'Élan (poids de vitesse −0,009). La physique, elle, donne 59 % de duels gagnés pour +2 points d'Élan.
- La vitesse est donc **imposée à 0,5** (option `FIXE` de caler-duel.mjs). La vraisemblance est la même (6 413 contre 6 410), et l'Élan vaut 61 % dans le modèle.
- Sans cette correction, le réglage aurait puni toutes les pièces d'Élan (Engrenage fin −1,03, Ressort souple +0,72…).

## Stratégies, état final (4 000 parties, augmentes au hasard)

| Stratégie | Place |
|---|---|
| Ferme à cafards | 3,90 |
| Increvable | 4,02 |
| Artilleur | 4,23 |
| Bolide | 4,26 |
| Hydre | 4,30 |
| Marathonien | 4,34 |
| Forteresse | 4,42 |
| Assaut | 4,53 |
| Orpailleur | 5,01 |
| Banquier | 5,99 |

- Avant cette passe, l'écart allait de 3,55 à 5,96. Hors stratégies d'argent, les huit autres tiennent maintenant entre 3,90 et 4,53. Deux autres tournois de contrôle donnent la même chose à ±0,1.
- Le Banquier reste dernier, et l'Orpailleur avant-dernier.
- Augmentes à l'état final : Argent 4,22-4,75, Or 4,02-4,67, Prisme 3,79-4,86. L'Adrénaline (Élan +) et l'Escargot (Élan −) ont bougé avec la correction de l'Élan.

### Build spécialisé : Élan + pouvoir (Bolide remplacée, 1 200 parties)

| Build | Place | Rang sur 10 |
|---|---|---|
| Élan + Aura de feu (Âme flamme, Pointe silex, Base braise) | 4,05 | 2e |
| Élan + Laser (Couronne prisme, Pointe cristal) | 4,28 | 3e |
| Élan pur | 4,42 | — |

→ Une toupie spécialisée se classe bien.

## Pièces (94 pièces, niveau 3, 3 850 parties chacune)

- Écart typique : 0,25 place.
- Les plus fortes, après retouche : Cotte 0,32, Phénix 0,27, Ressort souple 0,24, Pointe ressort 0,24.
- Les plus « faibles » ne le sont qu'en apparence. Leur bonus tombe sur une stat que les bots n'exploitent pas, ou sur une stat d'argent déjà au plafond :
  - Précision et Glisse : les bots ne visent pas. Ce sont les engrenages fin et horloger, le Ressort matelas et la Pointe patin.
  - Tirelire (Couronne tirelire, Âme avare) : inchangée.
  - Nid et Chance au plafond (Âme de miel, Âme pépite).
- L'Engrenage standard, à −0,55, est faussé : l'Hydre perd son Engrenage double quand on le lui retire.
- Aucune de ces pièces n'est retouchée.

## Ce qui reste (à décider)

- La **Tirelire** vaut ~0 pour les bots, et le Banquier reste dernier (5,85). L'augmenter a fait exploser les intérêts.
- **Nid, Chance et Combo** restent sous la visée malgré le plafond. Pour faire mieux, il faudrait repenser leurs effets, pas leurs chiffres.

## Outils

- `regler-point.mjs` : `REF=','` règle aussi les stats de référence ; bornes `MAXPOINT` / `MINPOINT` ; `GROUPE`.
- `caler-duel.mjs` : options `PTS`, `PAIRES`, `SIGMA`, `FIXE`.
- `tournoi-strategies.mjs` : options `STRAT`, `PIECE_J0`, `CAFARDS_ANCIEN`.
- Bancs de physique : `phys-arene.js`.
- `valeur-pieces.mjs` : valeur de chaque pièce.
- `outils/excel-stats.mjs` : l'Excel (exceljs, `EXCELJS=<dossier>`).
- Données de la passe : `donnees/valeur-points-16-12.json` et `donnees/valeur-pieces-16-12.json`.

## Correction de la nuit (Louis : « nerf énormément les augmentes »)

Voir ETAT.md (16/12 nuit). Le réglage automatique visait seulement la place MOYENNE de chaque augmente. Une augmente à très gros écart (Tout ou rien ×9) pouvait donc paraître « équilibrée » tout en décidant seule de la partie. Les augmentes sont réduites à ~40 % ; le Nid revient à 1 point = 1 cafard ; la Chance à 4,3 % par point, avec le surplus au-delà de 100 % converti en Prime. La feuille « Valeur des points » de STATS.xlsx date d'avant ce changement pour le Nid et la Chance.
