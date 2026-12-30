# Écart de stats visible en duel (30/12)

Louis : « Je veux que la différence de stats se ressente dans les combats. » Le réglage du 29/12 (coups × 1,15 pour tous, écart × 2) ne suffisait pas.

| Réglage | Avant (29/12) | Maintenant |
|---|---|---|
| Force de tous les coups (FORCE_COUPS) | × 1,15 | × 1 |
| Écart d'attaque (ECARTS.attaque) | × 2 | × 4 |
| Effet de l'Inertie dans les chocs (ECARTS.defense) | × 5 | × 7 |
| Vie de départ d'un gobelin | 3,54 | 3,08 |
| Arc électrique, 1 point (POINT.arc) | 0,135 | 0,22 |
| Prix du Blocage | × 2,5 | × 2,8 (sinon place 1,6 à 1,8 au lieu de 2,3) |
| Autres prix | | inchangés |

Interrupteur unique : `globalThis.__ECARTS_AVANT_30_12 = true` (bots compris). Bots seuls : `__DUEL_BOTS_AVANT_30_12`.

## Essayé et écarté
- × 3 (reste trop peu), × 6 et × 8 : 1 achat gagne 81 à 85 % des duels, l'Inertie avec ses pièces devient presque imbattable.
- Défense × 4 : l'Inertie ne sert plus ; × 10 : l'attaque ne gagne plus que 18 % des duels contre elle.
- Changer les prix de Lames, Élan, Rotation, Poids, Blocage (7 jeux) : les pièces changent avec, et l'équilibre en parties entières est moins bon qu'avec les prix en ligne.

## Pourquoi le reste ne monte pas à 15 ou 20 % avec 2 fois l'argent
Environ 2 contacts par duel. Diviser l'usure par deux n'y change rien (le duel dure deux fois plus, même reste). Arène de duel creusée (CHOC.cuvette 0,5, NON appliqué) : 3,4 à 4 contacts, reste 5 à 7 %.

Bots : bon favori 69,2 → 78,0 % sur 500 paires jamais vues par le calage. Outil : tests/equilibrage/caler-duel-bots-29-12.mjs.
