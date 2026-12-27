# Glisse deux fois moins forte (26/12, Équilibreur)

Louis : « beaucoup nerfé l'évolution de la glisse. En fait, dès qu'on prend un petit peu de glisse, on écrase tous les cafards. »

**Appliqué** : `POINT.glisse` 1,17 → 0,585. Base (33 %/s) et prix inchangés, Glisse négative gardée. Ancien : `globalThis.__GLISSE_AVANT_26_12 = true`.

| Vitesse perdue par seconde | 0 point | 5 | 10 | 15 | 20 | 30 | 40 |
|---|---|---|---|---|---|---|---|
| avant | 33 % | 23,4 | 12,5 | 0 | −14 | −49 | −95 |
| après | 33 % | 28,4 | 23,4 | 18,1 | 12,5 | 0 | −14 |

## Gobelins écrasés sur 10, étape 6, pièges adoucis compris
`tests/equilibrage/glisse.mjs`, vraie physique. Marge ± 0,05 à 0,09.

| Points ajoutés | 5 | 10 | 20 | 30 |
|---|---|---|---|---|
| **Toupie de départ (2,0)** : Glisse avant | 2,1 | 2,5 | 3,8 | 5,3 |
| Glisse après | 2,1 | 2,2 | 2,4 | 3,0 |
| Élan | 2,2 | 2,8 | 3,2 | 3,5 |
| Diamètre | 2,5 | 2,9 | 4,5 | 5,3 |
| Rotation | 2,1 | 2,2 | 2,6 | 3,1 |
| **Toupie forte (3,2)** : Glisse avant | 3,3 | 3,6 | 5,2 | 6,7 |
| Glisse après | 3,3 | 3,4 | 3,7 | 4,3 |
| Élan | 3,7 | 3,8 | 4,2 | 4,6 |
| Diamètre | 3,7 | 4,8 | 5,6 | 6,4 |

Toupie forte = Lames 15, Élan 5, Diamètre 5, Prime 5. Même ordre à l'étape 9.
À l'étape 1, 30 points de Glisse écrasent encore plus que 30 d'Élan (5,7 contre 4,8), moins que le Diamètre (6,8) ; personne n'a 30 points à l'étape 1.

- Divisée par 3 : 30 points ne donneraient que 2,4 (3,7 sur la toupie forte). Écarté, la stat ne servirait presque plus.
- À partir de 30 points la toupie ne ralentit plus : à 40 points on retrouve les 20 d'avant (3,8, et 5,2 sur la toupie forte).
- Duels : la Glisse y fait perdre, avant comme après (20 points : 8 % → 12 % de victoires, 28 % sans).
- Les 18 pièces qui touchent à la Glisse, au niveau 3 : aucun écart hors du bruit, avec les gobelins comme en duel. Leurs points ne changent pas (−1,3 à +3,2).
- Le Diamètre est maintenant la stat qui écrase le plus de gobelins. Constaté, pas touché.
