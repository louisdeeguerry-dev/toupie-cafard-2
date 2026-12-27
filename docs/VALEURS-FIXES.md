# Valeurs fixes (27/12)

Demande de Louis (27/12) : une amélioration **ajoute** une valeur fixe (+X), elle ne multiplie jamais rien.
Précision de Louis (27/12) : « c'est l'augmentation qui est fixe […] c'est 5, 7, 9, 11. Je veux pas que ça soit 5, 7, 10, 14. Tout doit être linéaire. »
Une stat peut donc rester en %, si chaque point ajoute toujours le même pas.
Pour revenir à l'ancien jeu : `globalThis.__MULTIPLICATIONS_27_12 = true`.

Le test `node tests/valeurs-fixes.mjs` vérifie qu'un point de chaque stat convertie ajoute exactement la même valeur
à 0 point, à 30 points, et quand les autres stats sont montées (puissance 12, poids 8, lames 10, prime 15, combo 9, chance 20, élan 6).
Il vérifie aussi **toutes les stats de STATS** : chaque valeur de `calculer()` qu'une stat change a le même pas de 0 à 1, de 10 à 11 et de 30 à 31 points
(37 valeurs de 29 stats). Exceptions écrites dans le test : `frottement` (tiré de `perteDepl`, elle en ligne droite), `feu` (interrupteur 0/1),
`pvBonus` (arrondi à l'entier), et la chance plafonnée à 100 % des gobelins dorés avec son surplus (`chanceDore`, `doreSurplus`, `prime`, `primePlus`).

Les valeurs se règlent dans `ARGENT_FIXE`, `LAMES_POUVOIR`, `PAS_GLISSE` (src/stats.js, tiré de `POINT.glisse`) et `AUG_REF` (src/augmentes.js). Elles sont à l'Équilibreur.
Les valeurs de départ ont été choisies pour qu'une toupie de base et une toupie à 10 points gardent à peu près leur effet d'avant.

| Stat | Avant | Après | Valeur d'un point (mesurée) |
|---|---|---|---|
| Prime | gain × (1 + points) | gain + `primePlus` | +0,0513 💰 par gobelin |
| Trèfle doré | gobelin doré × multiplicateur | gobelin doré +1,2 💰 (`dorePlus`) ; le surplus au-delà de 100 % ajoute +1,2 💰 × surplus à chaque gobelin | chance en % (non convertie, c'est une chance) |
| Combo | gain × (1 + bonus × série) | gain + `comboPlus` × (rang dans la série − 1) | +0,0655 💰 par gobelin enchaîné |
| Feu | masse × rotation × lames (produit) | masse ÷ base + rotation ÷ 600 + lames − 2 (somme des parts) | +0,0440 par point de poids ; +0,0541 par point de Lames |
| Arc, Laser, Toile | pouvoir × Lames (× poids pour l'Arc) | pouvoir + part fixe × (Lames − 1) ; Arc : + part fixe × écart de poids à la toupie de base | Arc + Laser + Toile : +0,0894 par point de Lames |
| Glisse | perte de déplacement = 1 − e^(−frottement × (1 − pente × points)), en courbe | `perteDepl` = 33 % − `PAS_GLISSE` × points, en ligne droite ; Glisse négative conservée | −0,900 point de % par point ; 0 % atteint à 37 points (30,5 avant) |
| Endurance et Inertie (perte de vitesse) | perte × (1 − a × Endurance) × (1 − b × Inertie), produit | perte × (1 − a × Endurance − b × Inertie), somme, jamais sous 0 | −0,0082 %/s par point d'Endurance, à 0 comme à 30 points d'Inertie |
| Lames (affichage) | « +5,4 % de dégâts » | le vrai gain d'un coup, qui est une somme (combat.js, `degats`) : K × (Lames − 1) ÷ 4 (`plusCoupLames`) | +0,077 dégâts par coup et par point sur un gobelin, +0,09 en duel |
| Augmente « dégâts aux gobelins » | dégâts × f | dégâts + (f − 1) × 5,66 | `AUG_REF.coup` |
| Augmentes « prix » et « PV » | — | **gardent leurs %** (un −X 💰 fixe ferait tomber un achat à 7 💰 à 1 💰) | inchangé |

Contrôle : à 3 points d'Arc et de Laser sans Lames, l'Arc vaut 0,155 et le Laser 0,115, comme avant. À 10 points de Lames,
l'Arc passe de 0,239 (avant) à 0,515 et le Laser de 0,178 à 0,323 : la part fixe des Lames donne plus qu'avant aux petits pouvoirs.
C'est à régler par l'Équilibreur (`LAMES_POUVOIR`).

Les bots (`src/bots.js`) et le jeu (`src/match.js`, `src/physics.js`) utilisent les mêmes formules (`gainGobelin`, `pouvoirAvecLames`, `plusAug`).
L'affichage fr et en dit « +X 💰 » et « X dégâts », jamais un pourcentage, sauf pour une chance, la Glisse et la perte de vitesse (restées en %, mais en ligne droite).
Le banc `tests/equilibrage/phys-cafards.js` compte le gain avec `gainGobelin`, comme le jeu.

## Non converti

- **Ne pas changer** (réponse du chef de projet, 27/12) : Équilibre, duel, mur, Inertie en duel, Critique ×2, Jumelle ÷ 1,2,
  lancer parfait 25 %, Rebond, Tirelire.
- **Laissé tel quel à la demande** : vie des gobelins, argent de base par étape, prix qui montent, chances en %, Tirelire et intérêts.
- Toile : la force de freinage s'affiche encore « ×0,77 » (c'est la force du frein, pas une amélioration).
