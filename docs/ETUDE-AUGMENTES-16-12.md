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
