# Augmentes (15/12, Louis : « comme dans TFT »)

Avant chacun des **3 premiers duels**, chaque joueur choisit **1 augmente parmi 3**. Une augmente change sa partie à lui seul
(argent, toupie, PV, boutique, missions…). **La rareté est la même pour tous les joueurs** à chaque choix ; seules les 3 propositions
changent d'un joueur à l'autre. 1 relance gratuite par choix, 20 s pour choisir (puis la boutique). En multijoueur, l'hôte tire la
rareté et l'envoie à tous ; entre amis, les deux jeux la calculent pareil (à partir des deux profils et du jour).

## Pourquoi 3, aux duels 1, 2 et 3 (mesuré)
Tournoi des bots, dégâts de duel réalistes (20-70 % de vie restante au gagnant) : joueurs encore en vie au début du duel n°…

| Duel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| En vie (sur 8) | 8,0 | 8,0 | 7,3 | 6,1 | 4,9 | 3,7 | 2,3 | 0,8 | 0,1 |

Une partie dure ~8 duels. Une augmente avant CHAQUE duel en ferait 8 : la partie serait décidée par les augmentes plus que par la
toupie, et les dernières ne serviraient qu'aux 2-3 survivants. Aux duels 1-2-3, tout le monde (ou presque) a ses 3 augmentes ;
au duel 5, 4 joueurs sur 10 seraient déjà éliminés. → **3 augmentes, avant les duels 1, 2 et 3** (`NB_AUGMENTES`, src/data/augmentes.js).

## Les 3 raretés
| Rareté | Chance à chaque choix | Valeur visée |
|---|---|---|
| 🥈 **Argent** (commune) | 50 % | ≈ 35 💰 ≈ 3 points |
| 🥇 **Or** (rare) | 35 % | ≈ 70 💰 ≈ 6 points |
| 💎 **Prisme** (très rare) | 15 % | ≈ 150 💰 ≈ 12 points |

## Les 27 scénarios de partie (toutes les suites possibles)
| Partie | Augmente 1 | Augmente 2 | Augmente 3 | Probabilité |
|---|---|---|---|---|
| **A** | 🥈 Argent | 🥈 Argent | 🥈 Argent | 12,5 % |
| **B** | 🥈 Argent | 🥈 Argent | 🥇 Or | 8,75 % |
| **C** | 🥈 Argent | 🥇 Or | 🥈 Argent | 8,75 % |
| **D** | 🥇 Or | 🥈 Argent | 🥈 Argent | 8,75 % |
| **E** | 🥈 Argent | 🥇 Or | 🥇 Or | 6,12 % |
| **F** | 🥇 Or | 🥈 Argent | 🥇 Or | 6,12 % |
| **G** | 🥇 Or | 🥇 Or | 🥈 Argent | 6,12 % |
| **H** | 🥇 Or | 🥇 Or | 🥇 Or | 4,29 % |
| **I** | 🥈 Argent | 🥈 Argent | 💎 Prisme | 3,75 % |
| **J** | 🥈 Argent | 💎 Prisme | 🥈 Argent | 3,75 % |
| **K** | 💎 Prisme | 🥈 Argent | 🥈 Argent | 3,75 % |
| **L** | 🥈 Argent | 🥇 Or | 💎 Prisme | 2,63 % |
| **M** | 🥈 Argent | 💎 Prisme | 🥇 Or | 2,63 % |
| **N** | 🥇 Or | 🥈 Argent | 💎 Prisme | 2,63 % |
| **O** | 🥇 Or | 💎 Prisme | 🥈 Argent | 2,63 % |
| **P** | 💎 Prisme | 🥈 Argent | 🥇 Or | 2,63 % |
| **Q** | 💎 Prisme | 🥇 Or | 🥈 Argent | 2,63 % |
| **R** | 🥇 Or | 💎 Prisme | 🥇 Or | 1,84 % |
| **S** | 💎 Prisme | 🥇 Or | 🥇 Or | 1,84 % |
| **T** | 🥇 Or | 🥇 Or | 💎 Prisme | 1,84 % |
| **U** | 🥈 Argent | 💎 Prisme | 💎 Prisme | 1,13 % |
| **V** | 💎 Prisme | 🥈 Argent | 💎 Prisme | 1,13 % |
| **W** | 💎 Prisme | 💎 Prisme | 🥈 Argent | 1,13 % |
| **X** | 🥇 Or | 💎 Prisme | 💎 Prisme | 0,79 % |
| **Y** | 💎 Prisme | 🥇 Or | 💎 Prisme | 0,79 % |
| **Z** | 💎 Prisme | 💎 Prisme | 🥇 Or | 0,79 % |
| **Ω** | 💎 Prisme | 💎 Prisme | 💎 Prisme | 0,34 % |

## Le catalogue (46 augmentes)
Place moyenne = place finale moyenne des bots qui l'ont prise (tournoi de 2 500 parties, 8 bots ; 4,5 = équilibrée ; hasard ± 0,06 à 0,1).

### 🥈 Argent (commune)
| | Augmente | Effet | Thème | Place moyenne |
|---|---|---|---|---|
| 🧴 | **Insecticide** | Tes toupies font +60 % de dégâts aux cafards. Rien de plus contre les toupies. | cafards | 4,4 |
| 💰 | **Petit pécule** | +45 💰 tout de suite. | argent | 4,43 |
| 🧦 | **Mission : bas de laine** | Finis une manche avec 60 💰 ou plus : +55 💰. | argent, mission | 4,41 |
| 🔪 | **Affûtage** | +1,8 point de Lames. | combat | 4,19 |
| 🐢 | **Carapace** | +2,5 points d'Inertie. | survie | 4,35 |
| ⚙️ | **Petit moteur** | +1,2 point de Rotation. | combat | 4,23 |
| 🩹 | **Pansement** | +8 PV tout de suite (et PV max). | survie | 4,36 |
| 🎲 | **Dé pipé** | 3 relances gratuites à chaque boutique. | argent | 4,49 |
| 🏷️ | **Soldes** | −15 % sur tous les prix de la boutique. | argent | 4,55 |
| 🥇 | **Prime de victoire** | +8 💰 à chaque duel gagné. | combat, argent | 4,62 |
| 😤 | **Mauvais perdant** | +12 💰 à chaque duel perdu. | argent | 4,55 |
| 🪺 | **Nid douillet** | +4 cafards sur ton bureau. | cafards | 4,4 |
| 🐷 | **Livret d'épargne** | +5 points de Tirelire (intérêts). | argent | 4,49 |
| 🪳 | **Mission : exterminateur** | Écrase 40 cafards (à partir de maintenant) : +70 💰. | cafards, mission | 4,49 |
| ⏳ | **Sursis** | Ton prochain duel perdu ne te coûte aucun PV. Mais le duel perdu d'après t'en coûte 2 fois plus. | survie | 4,4 |
| 🛟 | **Bouée** | Ton prochain duel perdu te coûte 30 % de PV en moins. | survie | 4,12 |

### 🥇 Or (rare)
| | Augmente | Effet | Thème | Place moyenne |
|---|---|---|---|---|
| 🪙 | **Prêteur sur gages** | +6 💰 à chaque fin de manche. | argent | 4,51 |
| 👛 | **Bourse** | +70 💰 tout de suite. | argent | 4,37 |
| 🔐 | **Mission : coffre-fort** | Finis une manche avec 100 💰 ou plus : +90 💰. | argent, mission | 4,47 |
| 🛢️ | **Insecticide industriel** | Tes toupies font +130 % de dégâts aux cafards. Rien de plus contre les toupies. | cafards | 4,48 |
| 🧛 | **Vampire** | Chaque duel gagné te rend 35 % des PV que tu as infligés. | survie, combat | 4,4 |
| 📈 | **Investisseur** | −8 PV, +110 💰 tout de suite. | argent | 4,61 |
| 🔨 | **Polissage** | Les malus de tes pièces sont réduits d'un quart pour la partie. | combat, survie | 4,24 |
| 🏟️ | **Mission : gladiateur** | Gagne 3 duels (à partir de maintenant) : +110 💰. | combat, mission | 4,42 |
| 🧰 | **Atelier de poche** | +0,8 point de Lames, d'Inertie et de Rotation. | combat | 4,07 |
| 🏦 | **Rentier** | +10 points de Tirelire (intérêts). | argent | 4,55 |
| 🍀 | **Trèfle à quatre feuilles** | +5 points de Trèfle doré et +5 de Veine (offres rares). | argent, cafards | 4,35 |
| 🛍️ | **Grandes soldes** | −25 % sur tous les prix de la boutique. | argent | 4,47 |
| 🌱 | **Placement** | Dans 5 manches : +160 💰. | argent | 4,41 |
| ❤️ | **Cœur robuste** | +12 PV tout de suite (et PV max). | survie | 4,36 |
| 🔥 | **Mission : série** | Gagne 2 duels d'affilée : +3 points de Rotation. | combat, mission | 4,3 |

### 💎 Prisme (très rare)
| | Augmente | Effet | Thème | Place moyenne |
|---|---|---|---|---|
| 👯 | **Jumelle** | Une toupie de plus à chaque lancer (avec 95 % des malus de l'Engrenage double). | combat, cafards | 4,25 |
| 🐦‍🔥 | **Phénix** | Une fois : quand tu tombes à 0 PV, tu reviens avec 5 PV. | survie | 3,91 |
| 💎 | **Trésor** | +220 💰 tout de suite. | argent | 4,53 |
| 🏆 | **Mission : légende** | Finis une manche avec 120 💰 ou plus : +250 💰. | argent, mission | 4,94 |
| 👑 | **Midas** | +16 points de Trèfle doré et +12 de Prime. | argent, cafards | 4,6 |
| 🎯 | **Tout ou rien** | Tes duels gagnés font perdre 3 fois plus de PV à l'adversaire. | combat | 4,44 |
| ⚒️ | **Pièces parfaites** | Les malus de tes pièces sont réduits de 70 % pour la partie. | combat, survie | 4,25 |
| ☢️ | **Exterminateur total** | Tes toupies font +200 % de dégâts aux cafards, +5 cafards sur ton bureau et +6 points de Prime. | cafards | 4,71 |
| 🌧️ | **Pluie d'or** | +26 💰 à chaque fin de manche. | argent | 4,54 |
| 🗿 | **Presque immortel** | Tes 2 prochains duels perdus te coûtent 2 fois moins de PV. | survie | 4,01 |
| 💥 | **Surpuissance** | +2 points de Rotation et +2 de Lames. | combat | 4,15 |
| 🎟️ | **Tout gratuit** | Tes 6 prochains achats en boutique sont gratuits. | argent | 4,27 |
| 🧬 | **Mutation** | +11 points dans une stat de toupie tirée au hasard. | combat | 4,28 |
| 🏛️ | **Banque centrale** | +26 points de Tirelire (intérêts). | argent | 4,58 |
| 🕶️ | **Marché noir** | 5 relances gratuites à chaque boutique et −45 % sur tous les prix. | argent | 4,43 |

## Équilibrage
- 4 passes de réglage au tournoi des bots (`AUG=1` par défaut ; `AUG=0` pour comparer sans) : Argent 4,12 → 4,62 ; Or 4,07 → 4,61 ; Prisme 3,91 → 4,94 (après les changements de Louis du 15/12).
- 15/12 (Louis) : **Sursis devient une augmente commune** : le prochain duel perdu ne coûte aucun PV, mais le duel perdu d'après coûte double (place 4,40). **Phénix** (5 PV) reste en Prisme et devient la plus rare : poids 0,2, proposé 5 fois moins que les autres Prismes (128 fois sur 2 500 parties, contre ~600) ; place 3,91.
- **Un peu faibles : Légende (4,94), Exterminateur total (4,71)** : le modèle rapide des bots transforme mal l'argent en force (à revérifier en vraie physique).
- Les Forges (+1 / +2 niveaux de pièces) ont été retirées dès le 1er essai : avec les points fixes, elles montent les malus autant que
  les bonus (place 4,76 et 5,11). Remplacées par **Polissage** / **Pièces parfaites** (malus des pièces réduits).
- Les bots choisissent au hasard parmi leurs 3 propositions, 2 fois plus souvent ce qui va avec leur stratégie (argent, cafards, combat, survie).

## Idées pour la suite
Augmentes « héros » liées à une pièce (ex. Couronne de lames → coups critiques), augmentes de terrain (le prochain duel se joue chez toi),
augmentes à choix différé (« dans 3 manches, choisis 1 pièce gratuite niveau 5 »), augmentes négatives à gros gain (« −30 PV, +3 augmentes Argent »).
