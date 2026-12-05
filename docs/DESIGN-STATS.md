# Règles des stats et cibles d'équilibrage (5/12, Louis + game design)

## Principes (Louis)
- **Une seule règle, partout, tout le temps** : contre les cafards comme en duel, aucun cas particulier.
- **Tout est linéaire, sans plafond** : stat = base × (1 + a × PENTE_GLOBALE × niveaux) (ou ÷ pour ce qui doit baisser).
  Pièces et achats s'additionnent ; un malus = niveaux négatifs. Aucune dégressivité, aucun adoucissement, aucun plafond.
- **Probabilités** (Critique, Blocage, Chance, Précision) : a × niveaux ; au-delà de 100 % c'est « toujours » (le critique devient plus fort).
- **Seules limites physiques** : un bord ne relance pas une toupie (Rebond ≤ 100 %), on ne peut pas avoir moins d'un cafard (Nid ≥ −9),
  une zone PARFAIT ne peut pas être négative.
- **Aucune stat ne tombe à 0** : ce sont les malus des pièces qui sont limités (le pire assemblage garde ≥ 25 % de chaque stat,
  ≥ 40 % pour les stats qui divisent), pas un plancher dans la formule. Vérifié par `tests/equilibrage/budget-pieces.mjs`.
- **La formule des dégâts est figée** (docs/DEGATS-SIMPLES.md) : on ne règle que la VALEUR des stats.

## Cibles de game design (premier coup, lancers parfaits, face à face : `tests/equilibrage/premier-coup.mjs`)
| Situation | Vie perdue au 1er coup | Pourquoi |
|---|---|---|
| Toupie de base contre toupie de base | ~23 % | 4 à 5 coups : un vrai combat, des duels de 10 à 20 s |
| Spécialisation maximale avec les pièces (attaque max contre la plus fragile) | ~60 % | un choix fort se sent, mais il faut 2 coups : pas de one-shot avec les pièces seules |
| Toupie « cheatée » : one-shot garanti d'une toupie fragile | 100 % pour ~2 700 💰 d'achats tout en attaque | possible, mais seulement en y mettant le budget d'un vainqueur (dépense moyenne d'un joueur : ~1 300 💰, du vainqueur : ~3 100 💰) |

Un critique double le coup : avec beaucoup de Critique, le one-shot arrive plus tôt. C'est un choix de build (de l'argent mis dans la Critique
plutôt qu'ailleurs), pas un hasard gratuit : la chance de critique d'une toupie sans Critique est 0.

## Réglages qui en découlent
- `PENTE_GLOBALE` = 0,19 (`src/data/pieces.js`) : valeur d'un niveau pour toutes les stats.
- `NIVEAU_ACHAT` = 0,6 (`src/data/boutique.js`) : un niveau acheté vaut 0,6 niveau de pièce (16 achats par stat d’attaque ≈ 2 700 💰 → 97 %).
- `FORCE_PIECES` = 0,45 : intensité de toutes les pièces.
- Engrenage double : effet fixé (2 toupies, 231 tr/min, ~0,55 m/s), équilibré par simulation à 2 vraies toupies.
- Coût de chaque pièce : budget en places mesuré (`VALEUR_STATS`, chaîne `tests/equilibrage/chaine-valeurs.sh`).
