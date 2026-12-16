# Grande étude des augmentes et de la boutique (16/12, nuit)

Demande de Louis : uniquement des toupies de base, 300 💰 au départ, tout l'argent dépensé au hasard à chaque manche, pas d'intérêts. Chaque toupie n'a pas accès à certaines augmentes. Toutes les actions sont relevées.

- Banc : `tests/equilibrage/etude-augmentes.mjs`.
- Résumé chiffré : `tests/equilibrage/donnees/etude-augmentes-16-12.json`.
- Relevés bruts (470 Mo) : `D:\toupie-cafard-2-etudes\`, avec le journal complet des actions des 30 premières parties de chaque cœur (`etude-journal-*.jsonl`).

**110 000 parties, 880 000 toupies, 6,5 min.** Place moyenne 4,5. Ci-dessous, **négatif = meilleure place**.

## Comment lire

- **Augmente « prise »** : place de ceux qui l'ont prise, moins celle de ceux qui ont pris une AUTRE augmente de la même rareté. Le choix se fait au hasard parmi 3, donc la mesure est propre. L'erreur est de ±0,01 (Argent, Or) et de ±0,02 (Prisme).
- **Stat « interdite »** : place des toupies qui n'avaient pas accès à la stat, moins celle des autres. Leur argent est allé aux autres stats.
  - Positif : la stat vaut **plus** qu'un achat moyen.
  - Négatif : la stat vaut **moins** qu'un achat moyen (c'est de l'argent gâché).
- ⚠️ **Il ne faut PAS lire « points achetés → place »**, ni la colonne « régression » du fichier, ni le tableau du Nid par points. Les toupies qui survivent longtemps passent plus souvent en boutique : elles ont plus de points DE TOUT parce qu'elles gagnent, et non l'inverse. Exemple : « 4 points de Nid → place 1,95 ».
- Ce qui fonde les conclusions sur les stats, ce sont les **interdictions tirées au hasard**.

## Stats de boutique : accès interdit (écart de place)

| Vaut plus qu'un achat moyen | | Vaut moins (argent gâché pour un bot) | |
|---|---|---|---|
| Tourbillon | +0,44 | Glisse | −0,44 (les bots ne visent pas) |
| Prime | +0,41 | Précision | −0,43 (idem) |
| Élan | +0,08 | Chance (dorés) | −0,31 |
| Blocage, Lames, Toile | +0,06 à +0,07 | **Nid** | **−0,30** |
| Endurance, Équilibre, Rotation | +0,06 | Multi-lancer | −0,11 |
| autres stats de duel | 0 à +0,05 | | |

- **Nid** : depuis qu'il est revenu à 1 point = 1 cafard (+0,5 cafard en rare), il est **plus faible** qu'un achat moyen. Le Nid trop fort que Louis a vu en partie, c'était la version de la passe du soir (4 cafards par point), retirée depuis.
- **Tourbillon et Prime** sont nettement les meilleurs achats.
- **Chance** : les cafards dorés ne valent pas leur prix (4,3 % par point).

## Augmentes : prise (écart à sa rareté)

| Rareté | Trop fortes | Trop faibles |
|---|---|---|
| 🥈 Argent | Sursis −0,23, Carapace −0,23, Chasseur de primes −0,19, Régénération −0,15 | Escargot +0,20, Parieur +0,06 |
| 🥇 Or | Économie en hausse −0,26, Atelier −0,24, Éleveur −0,19, Pot de miel −0,13, Adrénaline −0,12 | Polissage +0,08*, Sang-froid +0,05, Insecticide industriel +0,05 |
| 💎 Prisme | **Phénix −0,84**, Roi des cafards −0,31, Exterminateur total −0,26, Jackpot −0,21, Surpuissance −0,19 | **Tout ou rien +0,69**, Kamikaze +0,26, Pièces parfaites +0,25*, Vengeance +0,20, Légende +0,12**, Rempart +0,10 |

\* Le Polissage et les Pièces parfaites réduisent les malus des pièces. Or les toupies de base n'en ont aucun : dans cette étude, ces deux augmentes ne font rien. Elles sont à revoir avec de vraies pièces.

\*\* Les missions « finir une manche avec X 💰 » (Légende, Coffre-fort, Bas de laine) sont pénalisées ici, parce que les bots dépensent tout à chaque manche.

**Ordre de grandeur.** Après le nerf de la nuit, une augmente fait gagner ou perdre au plus 0,3 place sur 8. Il y a deux exceptions :
- le **Phénix**, rare exprès (0,84 place) ;
- **Tout ou rien**, que le malus de +30 % de dégâts reçus rend mauvais (+0,69).

Les augmentes qui rapportent de l'argent par cafard (Roi des cafards, Chasseur de primes, Pot de miel, Exterminateur total, Éleveur) ressortent parmi les plus fortes.

## 2e étude : les bots jouent leurs missions d'argent (Louis)

Quand un bot prend « Finis une manche avec X 💰 » (Bas de laine 60, Coffre-fort 100, Légende 120), il garde X 💰 après ses achats jusqu'à réussir la mission. La fonction `reserveMission` (src/augmentes.js) sert aussi aux bots du vrai jeu. Il y a 110 000 parties de plus ; la 1re étude est rangée dans `D:\toupie-cafard-2-etudes\1-sans-missions\`, et son résumé dans `donnees/etude-augmentes-16-12-sans-missions.json`.

| Mission | Bots qui dépensent tout | Bots qui jouent la mission |
|---|---|---|
| Légende (120 💰 → +400 💰) | +0,12 | **−0,41** (2e plus forte du jeu) |
| Bas de laine (60 → +20) | 0,00 | −0,05 |
| Coffre-fort (100 → +65) | +0,02 | +0,07 (garder 100 💰 coûte plus que ça ne rapporte) |

Le reste ne bouge pas (à ±0,02 près) :
- Prisme : Phénix −0,79, Roi des cafards −0,29, Exterminateur total −0,23 ; Tout ou rien +0,67, Kamikaze +0,28, Pièces parfaites +0,28, Vengeance +0,23 ;
- Or : Atelier −0,26, Économie en hausse −0,24 ;
- Argent : Carapace et Sursis −0,22, Escargot +0,19 ;
- stats : Tourbillon +0,42, Prime +0,40, Nid −0,29, Chance −0,32.

## 3e étude : après les réglages (Louis : « Oui, applique »)

Les nouvelles valeurs sont dans src/data/augmentes.js ; l'ancienne valeur est en commentaire sur chaque ligne. La boutique a maintenant un prix par stat (`PRIX_STAT`, src/data/boutique.js) : Tourbillon et Prime ×1,35, Nid ×0,75, Chance ×0,8. L'effet d'un point ne change pas, pièces comprises. Mêmes 110 000 parties ; les relevés sont dans `D:\toupie-cafard-2-etudes\3-apres-reglage\`.

| Augmente | Changement | Avant | Après |
|---|---|---|---|
| Légende | +400 → +220 💰 | −0,41 | −0,04 |
| Roi des cafards | 3 → 2 💰 par cafard | −0,29 | −0,13 |
| Atelier | 0,5 → 0,35 point ×3 | −0,26 | −0,15 |
| Exterminateur total | +100 → +60 %, Prime 1,5 → 1 | −0,23 | −0,11 |
| Carapace | 1 → 0,7 point d'Inertie | −0,22 | −0,14 |
| Sursis | ×2 → ×2,5 ensuite | −0,22 | +0,04 |
| Phénix | 5 → 3 PV | −0,79 | −0,80 (pas d'effet : revenir compte plus que les PV) |
| Coffre-fort | +65 → +90 💰 | +0,07 | +0,01 |
| Tout ou rien | +30 → +15 % de PV reçus | +0,67 | +0,44 |
| Kamikaze | malus −1,5 → −1 | +0,28 | +0,05 |
| Escargot | Élan −2 → −1 | +0,19 | −0,08 |
| Vengeance | +60 → +80 % | +0,23 | +0,21 |
| Pièces parfaites | 10 → 20 % | +0,28 | +0,29 (les toupies de base n'ont presque pas de malus) |

Boutique, effet d'un ban (positif = la stat était plus rentable qu'un achat moyen) : Tourbillon +0,42 → +0,31, Prime +0,40 → +0,29, Nid −0,29 → −0,27, Chance −0,32 → −0,28.

Restent hors de la fourchette ±0,15 : Phénix (rare exprès), Économie en hausse −0,26 (non touchée : le revenu est +1 💰 par manche, sans demi-valeur possible), Chasseur de primes −0,22, Tout ou rien +0,44 et Vengeance +0,21. Pièces parfaites et Polissage ne se mesurent pas avec les toupies de base.

Tournoi des stratégies (2 000 parties, augmentes au hasard), place moyenne : de 4,00 à 4,48 pour les 8 stratégies de combat (avant : de 3,92 à 4,53). Ferme à cafards passe de 3,94 à 4,27 (Tourbillon et Prime plus chers). Orpailleur 5,16, Banquier 5,99.

## 4e étude : un point = un prix, partout (Louis : « il faut que tout puisse être converti de l'un à l'autre »)

Le prix par stat de la 3e étude (`PRIX_STAT`) cassait la règle des points fixes : un point de Tourbillon coûtait plus cher qu'un point de Lames. Il est retiré ; on peut le remettre pour un essai avec `__PRIX_STAT`. À la place, on règle ce que vaut UN point dans la table POINT : Tourbillon 0,601 → 0,445 et Prime 4,91 → 3,64 (÷1,35). Ça vaut aussi pour les pièces.

Économie en hausse : +1 → **+0,7 💰** de plus à chaque manche ; la fraction s'accumule.

| | 3e étude | 4e étude |
|---|---|---|
| Économie en hausse | −0,26 | −0,20 |
| Exterminateur total | −0,11 | −0,01 |
| Chasseur de primes | −0,22 | −0,22 |
| ban Tourbillon | +0,31 | +0,31 |
| ban Prime | +0,29 | +0,24 |
| ban Nid | −0,27 | −0,30 |
| ban Chance | −0,28 | −0,31 |

Tournoi (2 000 parties) : de 3,84 à 4,46 pour les 8 stratégies de combat, Orpailleur 5,07, Banquier 6,16.

## 5e étude : Tourbillon, Économie en hausse, Chasseur de primes

- **Tourbillon** : un point vaut maintenant 0,2 (avant 0,445). À 0,445, il restait le meilleur achat (+0,31 place), parce que dès le 1er point il aspire dans un rayon de base de 5,4 cm, et ce rayon pèse plus que la pente. Essais à 44 000 parties : 0,25 → +0,15 et 0,15 → +0,03.
- **Économie en hausse** : +0,7 → +0,5 💰 de plus à chaque manche.
- **Chasseur de primes** : +1 → +0,7 💰 par cafard.

| | 4e étude | 5e étude |
|---|---|---|
| ban Tourbillon | +0,31 | **+0,08** |
| Économie en hausse | −0,20 | −0,12 |
| Chasseur de primes | −0,22 | −0,16 |
| ban Prime | +0,24 | +0,23 |

Tournoi (2 000 parties) : de 3,89 à 4,60 pour les 8 stratégies de combat. Ferme à cafards est la plus basse (4,60), parce que ses pièces donnent du Tourbillon. Orpailleur 5,12, Banquier 6,00.

Restent : Prime +0,23, et par point Nid −0,31 et Chance −0,30, que Louis a réglés à la main et qui ne sont pas touchés.
