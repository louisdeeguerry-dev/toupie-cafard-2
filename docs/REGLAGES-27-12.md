# Réglages du 27/12 : Élan devant Coup de pouce, malus d'Élan, 4 pièces qui glissent

Mesures en vraie physique (`tests/equilibrage/banc.mjs --complet`, 32 min). Place : 1 = le plus fort, 8 = le plus faible, milieu 4,5.

## 1. Élan et Coup de pouce
Louis : un point d'Élan doit donner plus d'élan qu'un point de Coup de pouce.

| | avant | après |
|---|---|---|
| `POINT.elan` ; un point | 1,93 ; +11,0 % de l'élan de base | **2,5 ; +14,3 %** |
| `POINT.pouce` ; un point | 4,5 ; +12,8 % | **3,8 ; +10,8 %** |
| place de l'Élan, débutant / moyen / fort | 6,3 / 5,2 / 4,4 | 6,3 / **4,3** / 3,6 |
| place du Coup de pouce | 5,3 / 4,2 / 2,7 | 5,5 / **4,5** / 3,2 |
| argent de l'Élan, 10 points, étapes 2 / 6 / 10 | +14 / +23 / +30 % | +20 / +32 / +35 % (± 14) |
| Laser + Élan ; Feu + Élan (duel) | 65 % ; 76 % | 70 % ; 80 % (± 3) |

- Rapport 1,32 (demandé : au moins 1,25). Les deux stats sont dans la bande 3,9 à 5,1 pour le joueur moyen, l'Élan devant.
- Débutant : l'Élan reste derrière le Coup de pouce. Aucun des 9 couples essayés (Élan 1,93 à 3,2 ; Coup de pouce 3,5 à 4,5) ne l'inverse : `tests/equilibrage/couple-elan-pouce.mjs`.
- Ancien réglage : `globalThis.__ELAN_AVANT_27_12 = true`.

## 2. Pièces et Élan
- **Malus** : moins de points, posés avant le calcul du budget. La plupart passent de −0,57 à −0,33 point.
- **Réserve de 1 point** pour l'augmente Escargot blindé (−1 point d'Élan). Avant, le pire assemblage avec elle partait déjà en marche arrière.

| pire assemblage, niveaux au maximum | avant | après |
|---|---|---|
| pièces seules | 1,0 cm/s | 14,5 cm/s |
| avec l'Escargot blindé | −9,5 cm/s | +1,0 cm/s (1 % de l'élan de base) |

- **Coût** : une pièce dont le malus baisse perd autant de bonus (une quinzaine de pièces). Grand engrenage, Engrenage turbo, Ressort souple : Rotation 1,40 → 1,16. Ressort poussoir : Coup de pouce 0,57 → 0,33, mais il reste neutre en duel (53,0 → 50,6 %, ± 1,6).
- **Bonus** : points gardés, donc effet +30 %. Niveau 3, avec la pièce contre sans, 20 points équilibrés :

| pièce | bonus d'Élan | duel avant → après (± 1,6) | argent étapes 2 / 6 après |
|---|---|---|---|
| Base alu ajourée | +26,5 → +34,3 % | 42,1 → 46,7 % | +6 / +6 % |
| Pointe clou | +25,8 → +33,4 % | 38,6 → 41,9 % | +3 / +5 % |
| Ressort en titane | +19,0 → +24,6 % | 48,2 → 50,6 % | +5 / +5 % |
| Ressort catapulte | +15,0 → +19,4 % | 47,8 → 49,5 % | +6 / +4 % |

Aucune ne dépasse les autres : pas de correction.

## 3. Les 4 pièces qui glissent
Bonus entier (1,6 point au niveau 1), malus −0,19 en Coup de pouce et −1,41 dans une deuxième stat.

| pièce | bonus | deuxième malus | duel (± 1,6) | argent étapes 2 / 6 |
|---|---|---|---|---|
| Pointe à crampons | Équilibre | Perte de vitesse | 50,6 % | 0 / −1 % |
| Base savonnette | Glisse | **Diamètre** | 48,5 % | −6 / −10 % |
| Couronne miroir | Perte de vitesse | Lames | 50,5 % | 0 / −4 % |
| Engrenage graissé | Rotation | Perte de vitesse | 51,7 % | 0 / +3 % |

Savonnette : l'Élan prévu est impossible, ses malus sont déjà au plafond qui garde le pire assemblage positif. Essayés à la place (duel) : Poids 34 %, Inertie 40 %, Rebond 33 %, Équilibre 38 %, Perte de vitesse 34 %, **Diamètre 48,5 %**. Le savon a fondu, la toupie est plus petite.
Anciennes pièces : `globalThis.__GLISSANTES_AVANT_27_12 = true`.

## 4. Erreur corrigée dans le banc
La moitié équilibrée d'un joueur payait les prix du Poids pour ses 6 stats au lieu du prix de chacune. Les prix × 2,46 (Poids) et × 2,27 (Lames) annoncés avec le banc étaient donc faux. Ils ne sont pas remesurés : les formules passent aux valeurs fixes.

Test : `node tests/elan-devant-pouce.mjs`.
