# Valeurs fixes (27/12)

Demande de Louis (27/12) : une amélioration **ajoute** une valeur fixe (+X), elle ne multiplie jamais rien.
Pour revenir à l'ancien jeu : `globalThis.__MULTIPLICATIONS_27_12 = true`.

Le test `node tests/valeurs-fixes.mjs` vérifie qu'un point de chaque stat convertie ajoute exactement la même valeur
à 0 point, à 30 points, et quand les autres stats sont montées (puissance 12, poids 8, lames 10, prime 15, combo 9, chance 20, élan 6).

Les valeurs se règlent dans `ARGENT_FIXE`, `LAMES_POUVOIR` (src/stats.js) et `AUG_REF` (src/augmentes.js). Elles sont à l'Équilibreur.
Les valeurs de départ ont été choisies pour qu'une toupie de base et une toupie à 10 points gardent à peu près leur effet d'avant.

| Stat | Avant | Après | Valeur d'un point (mesurée) |
|---|---|---|---|
| Prime | gain × (1 + points) | gain + `primePlus` | +0,0513 💰 par gobelin |
| Trèfle doré | gobelin doré × multiplicateur | gobelin doré +1,2 💰 (`dorePlus`) ; le surplus au-delà de 100 % ajoute +1,2 💰 × surplus à chaque gobelin | chance en % (non convertie, c'est une chance) |
| Combo | gain × (1 + bonus × série) | gain + `comboPlus` × (rang dans la série − 1) | +0,0655 💰 par gobelin enchaîné |
| Feu | masse × rotation × lames (produit) | masse ÷ base + rotation ÷ 600 + lames − 2 (somme des parts) | +0,0440 par point de poids ; +0,0541 par point de Lames |
| Arc, Laser, Toile | pouvoir × Lames (× poids pour l'Arc) | pouvoir + part fixe × (Lames − 1) ; Arc : + part fixe × écart de poids à la toupie de base | Arc + Laser + Toile : +0,0894 par point de Lames |
| Augmente « dégâts aux gobelins » | dégâts × f | dégâts + (f − 1) × 5,66 | `AUG_REF.coup` |
| Augmente « prix » | prix × f | prix + (f − 1) × 52 (médiane mesurée de 174 prix) | `AUG_REF.prix` |
| Augmentes « PV infligés / reçus », revanche | PV × f | PV + (f − 1) × 10 | `AUG_REF.pv` (**10 non mesuré**) |

Contrôle : à 3 points d'Arc et de Laser sans Lames, l'Arc vaut 0,155 et le Laser 0,115, comme avant. À 10 points de Lames,
l'Arc passe de 0,239 (avant) à 0,515 et le Laser de 0,178 à 0,323 : la part fixe des Lames donne plus qu'avant aux petits pouvoirs.
C'est à régler par l'Équilibreur (`LAMES_POUVOIR`).

Les bots (`src/bots.js`) et le jeu (`src/match.js`, `src/physics.js`) utilisent les mêmes formules (`gainGobelin`, `pouvoirAvecLames`, `plusAug`).
L'affichage fr et en dit « +X 💰 » et « X dégâts », jamais un pourcentage, sauf pour une chance.

## Non converti

- **En attente de la réponse du chef de projet** (ces conversions contredisent des règles déjà décidées par Louis) :
  Glisse ; perte de vitesse et Équilibre ; duel, mur et Inertie ; Critique ×2 ; Jumelle ÷ 1,2 ; Lancer parfait ×1,25 ; Rebond.
- **Laissé tel quel à la demande** : vie des gobelins, argent de base par étape, prix qui montent, chances en %, Tirelire et intérêts.
- Toile : la force de freinage s'affiche encore « ×0,77 » (c'est la force du frein, pas une amélioration).
- Le banc `tests/equilibrage/phys-cafards.js` n'est pas encore adapté.
