# À quoi sert le Coup de pouce d'un bot (28/12)

Fonction : `src/decisionPouce.js` (pure, aucun tirage caché). Mesures : `tests/equilibrage/pouce.mjs` (vraie physique, POINT.pouce 1,5). Contrôle : `node tests/decision-pouce.mjs`.

## La règle
- **En duel**, il compare les secondes de rotation que le choc coûterait à chacun (vraie formule des dégâts ; critique, Blocage, Amplification et Second souffle en moyenne), pour ce choc et deux suivants. Avantage pour lui : il **force** le contact. Désavantage : il **évite**.
- **Coup fatal possible** : il ne le tente que si l'autre tomberait après lui sans choc.
- **Forcer** : tant que l'adversaire a encore son geste, seulement de près (choc en moins de 0,35 s). De loin, l'autre a le temps de répondre et gagne.
- **Éviter** : seulement si le choc est prévu dans moins de 0,8 s (0,3 s pour un débutant), du côté qui l'éloigne le plus, bords compris. Choc inévitable ou rien qui vient : il garde son geste.
- **Gobelins** : la direction qui passe sur le plus de gobelins ; dès qu'elle en apporte 4 de plus, sinon à 6 s.
- **Niveau** : oubli 65 % − 60 % × habileté (inchangé), erreur de jugement 40 % × (1 − habileté), angle moins précis, réaction plus lente.

## Duels, joueurs forts, adversaire qui décide aussi (% gagnés, 1 000 duels par case, ± 3,1)
| Toupie > adversaire (points de Coup de pouce) | rien | ancien geste | forcer | éviter | décider |
|---|---|---|---|---|---|
| lourd > léger (0) | 61,7 | 70,9 | 77,0 | 70,1 | **77,1** |
| lourd > léger (15) | 61,7 | 71,6 | 77,3 | 60,0 | **77,3** |
| léger > lourd (0) | 9,9 | 7,6 | 8,1 | 22,9 | **22,9** |
| léger > lourd (15) | 9,9 | 7,7 | 3,5 | 29,5 | **29,5** |
| endurant > frappeur (0) | 50,2 | 53,1 | 51,3 | 63,0 | **63,4** |
| endurant > frappeur (15) | 50,2 | 58,3 | 54,2 | 63,4 | **63,9** |
| frappeur > endurant (0) | 32,5 | 35,1 | 36,6 | 29,5 | **36,6** |
| frappeur > endurant (15) | 32,5 | 41,3 | 43,1 | 29,6 | **43,1** |
| égales (0) | 27,3 | 42,1 | 47,5 | 36,5 | **50,0** |
| égales (15) | 27,3 | 68,6 | 66,9 | 50,4 | **68,1** |
| lourd > endurant (0) | 21,1 | 38,6 | 34,8 | 10,4 | 34,8 |
| lourd > endurant (15) | 21,1 | 36,4 | 41,5 | 7,2 | **41,5** |
| endurant > lourd (0) | 29,8 | 46,0 | 41,6 | 65,1 | **65,1** |
| endurant > lourd (15) | 29,8 | 51,7 | 36,0 | 47,8 | 47,8 |
| **moyenne** | 33,2 | 44,9 | 44,2 | 41,8 | **51,5** |

Contre un adversaire sans geste (500 duels par case) : 50,0 / 59,6 / 65,9 / 49,7 / **71,0**.

## Ancien geste → décider, moyennes par niveau
| Niveau | Duels gagnés | Gobelins écrasés par lancer |
|---|---|---|
| débutant | 47,0 → 50,4 % | 3,41 → 3,61 |
| moyen | 46,0 → 51,0 % | 3,87 → 4,17 |
| fort | 44,9 → 51,5 % | 3,81 → 4,34 (sans geste : 3,30) |

## Modèle des bots (bots.js, pas touché)
- `GAIN_POUCE` : habileté 0,5 : × 1,16 / 1,25 / 1,28 / 1,37 pour une part de 0,30 / 0,51 / 0,94 / 2,01 (table actuelle : 1,11 / 1,19 / 1,28 / 1,44). Habileté 1 : × 1,25 / 1,38 / 1,44 / 1,57.
- `POIDS_DUEL`, Coup de pouce (0,1 aujourd'hui) : les duels mesurés à forces égales demandent 0,07 à 0,22 au niveau moyen, 0,39 à 0,89 pour un joueur fort. Il devrait dépendre de l'habileté.

## Limites
Pas pris en compte : portée des Lames déployables, Feu, Laser, Éclairs, Toile, Tourbillon ; rebonds du terrain carré approchés. Pas mesuré : la mêlée. Réglages d'essai : `globalThis.__REGLAGE_POUCE` ; banc : `__POUCE_HASARD` rend l'ancien geste.

## Correction du geste en duel (28/12 au soir)

Défaut mesuré dans 2b06694 : le bot forçait le choc trop tôt (0,35 s avant), l'adversaire répondait et gagnait. Plus il avait de Coup de pouce, plus il perdait.

Règle : tant que l'autre a son geste, attendre 4 s, puis ne pousser que si le choc est à moins de 0,12 s ; avec une poussée au moins 1,8 fois plus forte, ne pas attendre et l'ajouter même à un choc qui vient seul. Ancienne règle : `__GESTE_DUEL_AVANT_28_12` (identique à 2b06694 au duel près).

| Points de Coup de pouce | duels gagnés avant | après |
|---|---|---|
| 3 contre 0 | 37,6 % | 53,5 % |
| 9 contre 0 | 24,3 % | 67,0 % |
| 18 contre 0 | 36,7 % | 79,1 % |
| 11 points d'Élan contre 0 (même argent que 18 de Coup de pouce) | 49,0 % | 53,2 % |

1 200 duels par case, joueurs forts, même règle des deux côtés, marge ± 1,4 à 2,7. À égalité, les bots gardent plus souvent leur geste : environ un duel sur quatre par bot (presque toujours avant).

## Esquiver après l'autre (28/12)

Tant que l'autre a son geste, le bot n'esquive plus : il garde le sien. Ancienne règle : `__ESQUIVE_AVANT_28_12`.
Pourquoi : en esquivant le premier, il restait sans réponse, et les toupies qui durent longtemps esquivaient le plus. 15 points de Perte de vitesse gagnaient donc moins souvent que 9.

% de duels gagnés contre un bot à l'ancienne règle (1 200 duels par case, ± 0,8 à 2,7). Adversaire sans points pour les lignes 1, 2, 3 et 9 ; 12 Poids pour le mélange ; 3 Lames + 3 Poids + 3 Élan pour les autres.

| Points | avant | après |
|---|---|---|
| aucun | 50 | 51 |
| 9 Perte de vitesse | 76 | 90 |
| 15 Perte de vitesse | 66 | 97 |
| mélange (12) | 56 | 67 |
| 9 Équilibre | 30 | 39 |
| 9 Élan | 37 | 44 |
| 9 Poids | 45 | 46 |
| 9 Lames | 41 | 41 |
| 9 Coup de pouce | 67 | 67 |
| 9 Souffle | 43 | 44 |
