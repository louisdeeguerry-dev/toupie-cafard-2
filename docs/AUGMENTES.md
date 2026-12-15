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

## Le catalogue (70 augmentes)
Place moyenne = place finale moyenne des bots qui l'ont prise (tournoi de 2 500 parties, 8 bots ; 4,5 = équilibrée ; hasard ± 0,06 à 0,1).

### 🥈 Argent (commune)
| | Augmente | Effet | Thème | Place moyenne |
|---|---|---|---|---|
| 🧴 | **Insecticide** | Tes toupies font +120 % de dégâts aux cafards. Rien de plus contre les toupies. | cafards | 4,5 |
| 💰 | **Petit pécule** | +25 💰 tout de suite. | argent | 4,33 |
| 🧦 | **Mission : bas de laine** | Finis une manche avec 60 💰 ou plus : +50 💰. | argent, mission | 4,36 |
| 🔪 | **Affûtage** | +1 point de Lames. | combat | 4,24 |
| 🐢 | **Carapace** | +1 point d'Inertie. | survie | 4,31 |
| ⚙️ | **Petit moteur** | +0,5 point de Rotation. | combat | 4,33 |
| 🩹 | **Pansement** | +7 PV tout de suite (et PV max). | survie | 4,34 |
| 🎲 | **Dé pipé** | 6 relances gratuites à chaque boutique. | argent | 4,42 |
| 🏷️ | **Soldes** | −15 % sur tous les prix de la boutique. | argent | 4,37 |
| 🥇 | **Prime de victoire** | +16 💰 à chaque duel gagné. | combat, argent | 4,45 |
| 😤 | **Mauvais perdant** | +21 💰 à chaque duel perdu. | argent | 4,36 |
| 🪺 | **Nid douillet** | +4 cafards sur ton bureau. | cafards | 4,42 |
| 🐷 | **Livret d'épargne** | +10 points de Tirelire (intérêts). | argent | 4,53 |
| 🪳 | **Mission : exterminateur** | Écrase 40 cafards (à partir de maintenant) : +140 💰. | cafards, mission | 4,46 |
| ⏳ | **Sursis** | Ton prochain duel perdu ne te coûte aucun PV. Mais le duel perdu d'après t'en coûte 2 fois plus. | survie | 4,32 |
| 🛟 | **Bouée** | Ton prochain duel perdu te coûte 15 % de PV en moins. | survie | 4,39 |
| 🍷 | **Canon de verre** | +1 points de Lames et +1 de Rotation, mais −2,5 d'Inertie. | combat | 4,49 |
| 🪙 | **Chasseur de primes** | +1 💰 par cafard écrasé (à partir de maintenant). | cafards, argent | 4,34 |
| 💊 | **Régénération** | +1 PV à chaque fin de manche (jusqu'à tes PV max). | survie | 4,4 |
| 😠 | **Revanche** | Après un duel perdu, ton prochain duel gagné fait perdre 115 % de PV en plus. | combat | 4,44 |
| 🎟️ | **Ticket de loterie** | À chaque fin de manche : 15 % de chance de gagner 30 💰. | argent | 4,35 |
| 🛒 | **Mission : client fidèle** | Fais 8 achats en boutique (à partir de maintenant) : +130 💰. | argent, mission | 4,48 |
| 🐌 | **Escargot blindé** | +1 points d'Inertie et +1 d'Endurance, mais −1 d'Élan. | survie | 4,36 |
| 🃏 | **Parieur** | +40 💰 à chaque duel gagné, mais tes duels perdus te coûtent 10 % de PV en plus. | combat, argent | 4,43 |

### 🥇 Or (rare)
| | Augmente | Effet | Thème | Place moyenne |
|---|---|---|---|---|
| 🪙 | **Prêteur sur gages** | +6 💰 à chaque fin de manche. | argent | 4,36 |
| 👛 | **Bourse** | +45 💰 tout de suite. | argent | 4,36 |
| 🔐 | **Mission : coffre-fort** | Finis une manche avec 100 💰 ou plus : +130 💰. | argent, mission | 4,38 |
| 🛢️ | **Insecticide industriel** | Tes toupies font +260 % de dégâts aux cafards. Rien de plus contre les toupies. | cafards | 4,59 |
| 🧛 | **Vampire** | Chaque duel gagné te rend 45 % des PV que tu as infligés. | survie, combat | 4,4 |
| 📈 | **Investisseur** | −8 PV, +90 💰 tout de suite. | argent | 4,38 |
| 🔨 | **Polissage** | Les malus de tes pièces sont réduits de 10 % pour la partie. | combat, survie | 4,34 |
| 🏟️ | **Mission : gladiateur** | Gagne 3 duels (à partir de maintenant) : +220 💰. | combat, mission | 4,5 |
| 🧰 | **Atelier de poche** | +0,5 point de Lames, d'Inertie et de Rotation. | combat | 4,23 |
| 🏦 | **Rentier** | +17 points de Tirelire (intérêts). | argent | 4,38 |
| 🍀 | **Trèfle à quatre feuilles** | +3 points de Trèfle doré et +3 de Veine (offres rares). | argent, cafards | 4,39 |
| 🛍️ | **Grandes soldes** | −25 % sur tous les prix de la boutique. | argent | 4,37 |
| 🌱 | **Placement** | Dans 5 manches : +95 💰. | argent | 4,37 |
| ❤️ | **Cœur robuste** | +12 PV tout de suite (et PV max). | survie | 4,34 |
| 🔥 | **Mission : série** | Gagne 2 duels d'affilée : +3 points de Rotation. | combat, mission | 4,44 |
| 🌱 | **Croissance** | +0,5 point de Rotation après chaque duel, gagné ou perdu. | combat | 4,42 |
| 📊 | **Économie en hausse** | Chaque fin de manche rapporte 1 💰 de plus que la précédente (+1, +4, +6…). | argent | 4,39 |
| 🧊 | **Sang-froid** | Un duel perdu ne peut jamais te coûter plus de 55 PV. | survie | 4,38 |
| 🆘 | **Outsider** | +14 💰 à chaque fin de manche tant que tu as moins de la moitié de tes PV max. | argent, survie | 4,35 |
| 💸 | **Mise** | Si tu gagnes ton prochain duel : +150 💰. Si tu le perds : 8 PV de plus. | combat, argent | 4,41 |
| 🪲 | **Éleveur de cafards** | +11 cafards sur ton bureau et +7 points de Prime, mais −1,5 de Lames. | cafards, argent | 4,42 |
| 🍯 | **Pot de miel** | +2 💰 par cafard écrasé (à partir de maintenant). | cafards, argent | 4,4 |
| 💉 | **Adrénaline** | +1,5 points de Rotation et +1,5 d'Élan, mais −1,5 d'Endurance. | combat | 4,45 |

### 💎 Prisme (très rare)
| | Augmente | Effet | Thème | Place moyenne |
|---|---|---|---|---|
| 👯 | **Jumelle** | Une toupie de plus à chaque lancer (avec 92 % des malus de l'Engrenage double). | combat, cafards | 3,92 |
| 🐦‍🔥 | **Phénix** | Une fois : quand tu tombes à 0 PV, tu reviens avec 5 PV. | survie | 3,88 |
| 💎 | **Trésor** | +135 💰 tout de suite. | argent | 4,35 |
| 🏆 | **Mission : légende** | Finis une manche avec 120 💰 ou plus : +500 💰. | argent, mission | 4,56 |
| 👑 | **Midas** | +16 points de Trèfle doré et +10 de Prime. | argent, cafards | 4,48 |
| 🎯 | **Tout ou rien** | Tes duels gagnés font perdre 5 fois plus de PV à l'adversaire. | combat | 4,6 |
| ⚒️ | **Pièces parfaites** | Les malus de tes pièces sont réduits de 25 % pour la partie. | combat, survie | 4,39 |
| ☢️ | **Exterminateur total** | Tes toupies font +240 % de dégâts aux cafards, +6 cafards sur ton bureau et +7 points de Prime. | cafards | 4,47 |
| 🌧️ | **Pluie d'or** | +15 💰 à chaque fin de manche. | argent | 4,44 |
| 🗿 | **Presque immortel** | Tes 2 prochains duels perdus te coûtent 35 % de PV en moins. | survie | 4,47 |
| 💥 | **Surpuissance** | +1 points de Rotation et +1 de Lames. | combat | 4,46 |
| 🎟️ | **Tout gratuit** | Tes 3 prochains achats en boutique sont gratuits. | argent | 4,43 |
| 🧬 | **Mutation** | +4 points dans une stat de toupie tirée au hasard. | combat | 4,22 |
| 🏛️ | **Banque centrale** | +26 points de Tirelire (intérêts). | argent | 4,51 |
| 🕶️ | **Marché noir** | 4 relances gratuites à chaque boutique et −40 % sur tous les prix. | argent | 4,39 |
| 🤴 | **Roi des cafards** | +6 💰 par cafard écrasé (à partir de maintenant). | cafards, argent | 4,43 |
| 🌳 | **Croissance folle** | +0,8 point de Rotation et de Lames après chaque duel, gagné ou perdu. | combat | 4,32 |
| 🏰 | **Rempart** | Un duel perdu ne peut jamais te coûter plus de 45 PV. | survie | 4,32 |
| 🚀 | **Boom économique** | Chaque fin de manche rapporte 4 💰 de plus que la précédente (+4, +14, +21…). | argent | 4,18 |
| ✨ | **Régénération divine** | +4 PV à chaque fin de manche (jusqu'à tes PV max). | survie | 4,47 |
| 🎰 | **Jackpot** | À chaque fin de manche : 25 % de chance de gagner 75 💰. | argent | 4,43 |
| 💣 | **Kamikaze** | +4 points de Lames et +4 de Rotation, mais −2,5 d'Inertie et −2,5 d'Endurance. | combat | 4,2 |
| ⚡ | **Vengeance** | Après un duel perdu, ton prochain duel gagné fait perdre 7 fois plus de PV. | combat | 4,82 |

## Équilibrage
- **16/12 — grande phase d'équilibrage** : réglage AUTOMATIQUE (tests/equilibrage/reglage-augmentes.mjs : 8 tours × 16 500 parties sur tous les cœurs, bots qui prennent une augmente AU HASARD parmi les 3 pour mesurer sans biais, chaque augmente reçoit une « force » ×0,5 à ×2 sur ses bonus), avec le modèle de duel recalé sur la vraie physique et la nouvelle table POINT. Contrôle (16 500 parties) : **Argent 4,24 → 4,53 ; Or 4,23 → 4,59 ; Prisme 3,88 (Phénix, rare exprès) → 4,82**. Places du tableau ci-dessus = ce contrôle.
- **Faibles par nature : Vengeance (4,82), Tout-ou-rien (4,60), Revanche** : faire perdre plus de PV à UN adversaire aide surtout les 6 autres (à 8 joueurs) ; même ×2 ne suffit pas. À repenser (ex. PV regagnés au lieu de PV infligés).
- **Insecticides, Gladiateur, Légende** : ne répondent presque pas au réglage dans le modèle des bots (phase cafards / argent pas encore validée contre la vraie physique).
- Ancien réglage (15/12, ancien modèle de duel) :
- 4 passes de réglage au tournoi des bots (`AUG=1` par défaut ; `AUG=0` pour comparer sans) : Argent 4,06 → 4,65 ; Or 3,96 → 4,64 ; Prisme 3,72 (Phénix, très rarement proposé) → 4,97 (3 500 parties, 70 augmentes ; ensuite Kamikaze Lames 5 → 4 et Roi des cafards 6 → 8 💰, non remesurés).
- 15/12 (Louis) : **Sursis devient une augmente commune** : le prochain duel perdu ne coûte aucun PV, mais le duel perdu d'après coûte double (place 4,40). **Phénix** (5 PV) reste en Prisme et devient la plus rare : poids 0,2, proposé 5 fois moins que les autres Prismes (128 fois sur 2 500 parties, contre ~600) ; place 3,91.
- **Un peu faibles : Légende (4,94), Exterminateur total (4,71)** : le modèle rapide des bots transforme mal l'argent en force (à revérifier en vraie physique).
- Les Forges (+1 / +2 niveaux de pièces) ont été retirées dès le 1er essai : avec les points fixes, elles montent les malus autant que
  les bonus (place 4,76 et 5,11). Remplacées par **Polissage** / **Pièces parfaites** (malus des pièces réduits).
- Les bots choisissent au hasard parmi leurs 3 propositions, 2 fois plus souvent ce qui va avec leur stratégie (argent, cafards, combat, survie).

- 15/12 (Louis : « encore plus variées ») : +24 augmentes de nouveaux types : **compromis** (Canon de verre, Escargot blindé, Adrénaline, Kamikaze, Éleveur), **prime par cafard** (Chasseur de primes, Pot de miel, Roi des cafards), **régénération**, **revanche / vengeance** (la victoire après une défaite fait plus mal), **loterie / jackpot**, **mise** sur le prochain duel, **parieur**, **croissance** après chaque duel, **revenus qui grandissent** (Économie en hausse, Boom), **plafond de dégâts** (Sang-froid, Rempart), **outsider** (argent quand on a moins de la moitié de ses PV), mission **client fidèle** (8 achats). Plafonner les dégâts vaut très cher : Rempart 12 PV → 38 PV, Sang-froid 25 → 45.

## Idées pour la suite
Augmentes « héros » liées à une pièce (ex. Couronne de lames → coups critiques), augmentes de terrain (le prochain duel se joue chez toi),
augmentes à choix différé (« dans 3 manches, choisis 1 pièce gratuite niveau 5 »), augmentes négatives à gros gain (« −30 PV, +3 augmentes Argent »).
