# Banc d'équilibrage (27/12/2026)

Une commande mesure toutes les stats en vraie physique et sort un seul tableau (`rapport.md` et `resultat.json` dans le dossier choisi). Rien n'est ajouté au jeu : tout est dans `tests/equilibrage/`.

```
node tests/equilibrage/banc.mjs <playwright-core> <dossier> --complet               # tout, en arrière-plan
node tests/equilibrage/banc.mjs <playwright-core> <dossier> --complet --reference   # et l'enregistrer comme référence
GLOBALES='{"__POINT":{"pouce":3}}' node tests/equilibrage/banc.mjs <playwright-core> <dossier> --stats=pouce   # essai rapide d'un réglage
```
Options : `--vite` (4 fois moins d'essais, pour contrôler le banc), `--pages=6`, `PRIX='{"arc":1.5}'`.

## Ce qui est mesuré
1. **Duels** à 5, 10, 20 et 30 points contre autant de points équilibrés (Poids, Lames, Élan, Perte de vitesse, Équilibre, Rotation à parts égales).
2. **Gobelins** aux étapes 2, 6 et 10. À l'étape 10, la toupie a déjà 20 points équilibrés.
3. **Trois joueurs** (visée, moment et direction du geste, jauge, parfaits) : débutant, moyen, fort. Leurs valeurs sont **supposées**, pas relevées sur de vrais joueurs.
4. **Paires** : tri grossier de toutes les paires, puis nouvelle mesure des plus suspectes avec d'autres tirages.
5. **Montages** : 400 toupies avec pièces au hasard et même nombre de points achetés ; les meilleures et les pièces extrêmes sont remesurées.
6. **Contrôle** du modèle des bots contre la physique.

## Comment lire
- **Place** : place moyenne sur 8 joueurs d'un spécialiste de la stat, simulée sur une partie à partir des mesures. Milieu 4,5 ; juste entre 3,9 et 5,1.
- **Valeur proposée** : trop forte → prix ; trop faible → `POINT` (règle de Louis du 27/12).
- Le banc écrit lui-même quand un contrôle est trop mauvais pour conclure.

## Pourquoi on peut comparer deux passages
- Tirages fixes : l'essai n° i a le même hasard avant et après un réglage. Les effets visuels ont un hasard à part.
- Chaque duel est rejoué camps échangés.
- L'animation des gobelins est coupée dans le banc seulement (80 % du temps de calcul) : résultats identiques à l'octet près sur les tâches de contrôle.
- Une mesure n'est reprise d'un passage interrompu que si le code du jeu n'a pas changé.

## Limites
- Les places additionnent les effets des stats ; les paires montrent où c'est faux.
- Multi-lancer est mesuré à part, à argent égal : il écrase toute autre stat à points égaux.
- Précision, Tirelire, Veine et Vitalité ne se voient pas en physique : seule la place de la Précision est calculée.

## Le banc est-il juste ? (27/12)
- **Déséquilibres connus** (`__PASSE_AVANT_27_12`) retrouvés : Équilibre 1,3 et Inertie 2,8 trop forts, Diamètre 6,6 trop faible.
- **Deux passages identiques** : mêmes résultats à l'octet près. Sans changement, le passage rapide trouve 61 cases sur 61 identiques à la référence.
- Passage rapide : environ 45 s. Complet : 28 min avec 6 processus.
- Marge d'une place : ± 0,3. Échelle des points équilibrés : jusqu'à 8 points d'écart avec la mesure.

## Résultat sur le jeu du 27/12 (POINT.pouce 4,5), rien d'appliqué
| stat | place | proposition | place obtenue |
|---|---|---|---|
| Poids | 3,1 | prix × 2,46 **(faux, voir docs/REGLAGES-27-12.md)** | 4,1 |
| Lames | 3,5 | prix × 2,27 **(faux, voir docs/REGLAGES-27-12.md)** | 4,1 |
| Tourbillon | 5,7 | aucune : `POINT` × 3,4 donne 5,1 mais +122 % d'argent à l'étape 6, et 12 % de duels gagnés à 30 points | |
| Diamètre | 6,4 | aucune : plus de points l'empirent (6,8 à 3 ; 7,1 à 4), avec +117 à +146 % d'argent | |
| Glisse | 6,9 | aucune : 0 % de duels à 30 points, plus de points l'empirent | |

- Second souffle 3,3 : trop fort, mais Louis garde son réglage.
- Pas assez sûr pour proposer : Coup critique 3,4, Traînée de feu 3,5, Perte de vitesse 3,6, Arc 3,6, Rotation, Laser et Équilibre 3,8, Élan 5,2.
- Stats d'argent (Nid, Prime, Trèfle, Combo) : 5,8 à 6,1 avec l'échelle mesurée, 5,0 à 5,3 avec celle des bots. **Le banc ne peut pas conclure.**
- **Coup de pouce : 4,2, au milieu.** Débutant 5,3, fort 2,7 : il récompense l'adresse.
- Multi-lancer : une toupie de plus gagne 95 % des duels contre le même argent en points équilibrés.

### Paires et pièces qui dépassent
- Paires (contre 30 points équilibrés) : Feu + Rotation 83 %, Lames + Feu 78 %, Poids + Arc 78 %. Plus gros surplus sur l'addition : Laser + Élan +20, Feu + Élan +17, Lames + Arc +16.
- Pièces niveau 3 seules : Âme de phénix 65 %, Couronne broyeuse et Âme épouvantail 63 %. Un montage Feu + Lames + Arc avec pièces atteint 90 % (72 % sans pièces).

### Les 4 pièces qui glissent (niveau 3, avec contre sans, 20 points équilibrés)
Aujourd'hui 49 à 51 % en duel et −1 à −2 % d'argent : elles ne servent plus à rien (bonus 0,19 point au niveau 1 au lieu de 1,6). Correction mesurée : bonus entier (1,6 au niveau 1), malus −0,19 en Coup de pouce et **−1,41 dans une deuxième stat** :
| pièce | deuxième malus | duel | argent étape 2 / 6 |
|---|---|---|---|
| Pointe à crampons (Équilibre) | Perte de vitesse | 50 % | −3 / −2 % |
| Base savonnette (Glisse) | Élan | 48 % | −2 / −8 % |
| Couronne miroir (Perte de vitesse) | Lames | 50 % | −2 / −5 % |
| Engrenage graissé (Rotation) | Perte de vitesse | 52 % | −3 / +2 % |

Données : `donnees/banc-reference.json`, `donnees/pieces-glissantes-27-12.json`.

## 27/12 : prêt pour les valeurs fixes (branche `banc-valeurs-fixes`)
- L'argent d'un gobelin est calculé par la fonction du jeu (`gainGobelin`). L'ancienne formule ne sert qu'avec `__MULTIPLICATIONS_27_12`.
- Contrôle : 15 cases, 200 essais, ancien jeu et valeurs fixes avec `__MULTIPLICATIONS_27_12` : résultats identiques.
- L'étape 10 compte dans les places : un gain fixe pèse de moins en moins quand les gobelins paient plus.
- Premier aperçu allégé (4 fois moins d'essais, places à ± 0,5, à refaire en complet) :
  Prime à 10 points +10 % d'argent aux étapes 6 et 10 (avant +34 %), Combo +7 et +8 % (avant +21 et +23 %), Trèfle doré +10 et +9 % (avant +34 et +33 %).
  Traînée de feu 2,8 et Poids 3,0 sont les plus fortes ; Rotation 3,5.
