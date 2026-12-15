# Points fixes (15/12, Louis : « comme je l'avais dit au départ »)

Un seul référentiel : **le point**. 1 point de Poids = 1 g. Chaque autre stat a un effet **fixe** par point, toujours le même,
bonus comme malus (un malus = des points négatifs). Tout se compte en points : les pièces, les achats en boutique, l'affichage.

- **Pièces** : chaque pièce donne exactement autant de points en plus qu'en moins : **0,8 point** de chaque côté au niveau 1, ×1,5 par niveau (**2,4 points** au niveau 5).
  Exceptions décidées par Louis : l'Engrenage double (+1 toupie, malus fixés, 5/12) ; le Nid arrondi au demi-cafard (9/12) et le rabot
  des malus extrêmes (minimum 1 % de chaque stat, 8/12) : une pièce concernée perd alors autant de points de bonus (elle reste à égalité).
- **Boutique** : un achat commun = **0,5 point** (lot de 3 = 1,5 point), **même prix pour toutes les stats** :
  4, 7, 11, 16, 21, 27, 34, 41, 49, 58 💰… pour le 1er, 2e, 3e… achat de la stat (lot de 3 : −15 %). Offre rare / épique / légendaire : ×1,5 / ×2 / ×3 points pour un prix ×1,3 / ×1,6 / ×2,2.
  Nid : 0,5 / 1 / 1,5 cafard (= point) au prix de 1, 2 ou 3 achats communs. Multi-lancer : prix à part (400 💰, puis ×2,5).
- **Équilibrer** = changer ce que vaut 1 point d'une stat (table `POINT` dans `src/data/pieces.js`), jamais ajouter une règle.
  La table de départ vient des valeurs mesurées au 11/12, pour que 1 point de chaque stat vaille à peu près autant que 1 g de Poids.

## Réglages faits

- 15/12 : **Inertie 0,23 → 0,15** (1 point = −1 % de dégâts reçus au lieu de −1,5 %). Forteresse misait tout sur l'Inertie et le Banquier
  en perd beaucoup. Tournoi de 1 000 parties : Forteresse 3,35 → 3,74, Banquier 5,33 → 4,95 (place moyenne, 4,5 = équilibré). Essais écartés : Tirelire 1,4
  (rien de net) et Prime 1,15 (renforce surtout l'Orpailleur, déjà 1er). Hydre (7,3) est cassée depuis avant les points fixes : ce n'est pas un problème de table.
- Pour essayer une table sans toucher au jeu : `POINT='{"inertie":0.15}' node tests/equilibrage/tournoi-strategies.mjs 400 3 reel`.

## 1 point =

| Stat | Effet d'UN point (à partir de la toupie de base) | Niveaux d'effet des formules |
|---|---|---|
| 🔋 Perte de vitesse | −0,052 %/s de perte de vitesse (+0,36 s de rotation) | 0,28 |
| 📏 Diamètre | +1,1 cm de diamètre | 2,7 |
| 🪨 Poids | +1 g | 0,585 |
| ⛸️ Glisse | perd 3,7 % de moins de vitesse de déplacement par seconde | 3,2 |
| ⚔️ Lames | +4 % de dégâts | 1,4 |
| 🛞 Inertie | −1 % de dégâts reçus | 0,15 |
| ⚖️ Équilibre | tombe sous 24,3 % (au lieu de 25,0 %) | 1,7 |
| 🏓 Rebond | +0,16 % de rotation en moins perdue par bord, +0,51 % de vitesse gardée (bord normal) | 1,2 |
| 💥 Coup critique | +4,1 % de chance de critique | 1,2 |
| 🛡️ Blocage | +3,9 % de coups bloqués | 2,3 |
| 🔥 Traînée de feu | brûle de 38,2 % d'un coup par seconde, pendant 1 s | 0,91 |
| ⚡ Arc électrique | 1 éclair tous les 1 800 tours, 65,1 % des dégâts d'un coup, portée 22,8 cm | 0,89 |
| 🕸️ Lance-toile | 1 toile tous les 2 400 tours : freine avec une force ×0,58, 7,6 cm de large, dure 7 s | 1,8 |
| 🔴 Laser | 37,2 % des dégâts d'un coup par ligne traversée, lignes qui durent 12,4 s | 0,78 |
| 🌬️ Second souffle | +6,4 % de rotation au 1er cafard ou coup, puis moitié moins à chaque fois (12,8 % au total) | 0,27 |
| 🌪️ Tourbillon | aspire jusqu'à 5,9 cm autour de la toupie | 0,67 |
| 🚀 Rotation | +19,5 tr/min | 0,3 |
| 💨 Élan | +11,4 cm/s au lancer | 2,1 |
| 🎯 Précision | +1,3 % de zone PARFAIT | 1,1 |
| 🪺 Nid | +1 cafard sur le bureau | 1 |
| 💰 Prime | +6,8 % d'argent par cafard | 0,99 |
| 🍀 Trèfle doré | 5,2 % de cafards dorés | 3,2 |
| 🔗 Combo | +5,5 % par cafard en combo | 3,2 |
| ❤️ Vitalité | +1 PV au départ | 0,877 |
| 🐷 Tirelire | +0,78 % d'intérêts par manche | 1,1 |
| 🎲 Chance | +14,9 % d'offres rares ou mieux | 3,2 |

## Les pièces au niveau 1 (en points)

| Pièce | Bonus | Malus | Total de chaque côté |
|---|---|---|---|
| Base en plomb | 🪨 +0,22 🛞 +0,58 | 💨 −0,2 🎯 −0,25 🏓 −0,35 | 0,8 |
| Base alu ajourée | 💨 +0,54 ⛸️ +0,26 | 🪨 −0,2 🛞 −0,6 | 0,8 |
| Base gyroscope | ⚖️ +0,17 🛞 +0,63 | ⚔️ −0,18 🚀 −0,62 | 0,8 |
| Noyau de météorite | 🪨 +0,32 ⚔️ +0,11 🚀 +0,37 | ⚖️ −0,13 🔋 −0,58 🎯 −0,1 | 0,8 |
| Couronne large | 📏 +0,42 🪨 +0,38 | 🚀 −0,72 ⚖️ −0,08 | 0,8 |
| Couronne dentée | ⚔️ +0,47 💥 +0,33 | 🔋 −0,73 ⚖️ −0,07 | 0,8 |
| Couronne bouclier | 🛞 +0,77 📏 +0,01 🛡️ +0,02 | ⚔️ −0,53 🎯 −0,27 | 0,8 |
| Couronne broyeuse | ⚔️ +0,41 🪨 +0,39 | 💰 −0,8 | 0,8 |
| Base lestée | 🪨 +0,2 🛞 +0,57 ⚖️ +0,03 | 🐷 −0,55 🏓 −0,25 | 0,8 |
| Pointe à friction | 🔋 +0,77 ⛸️ +0,03 | 💰 −0,8 | 0,8 |
| Âme épouvantail | 💥 +0,09 🔋 +0,41 | 🪺 −0,5 | 0,5 |
| Âme dragon | 🐷 +0,5 | 🪺 −0,5 | 0,5 |
| Couronne galet | 🛞 +0,79 📏 +0,01 | ⚔️ −0,55 🏓 −0,25 | 0,8 |
| Couronne à roulement | 🛞 +0,8 | 🔋 −0,64 ⚔️ −0,16 | 0,8 |
| Base à écailles | 🛡️ +0,12 🪨 +0,23 🛞 +0,45 | 💨 −0,29 🏓 −0,51 | 0,8 |
| Couronne à lames | ⚔️ +0,51 💥 +0,29 | ⚖️ −0,09 🔋 −0,37 🛞 −0,34 | 0,8 |
| Anneau d'inertie | 🛞 +0,54 🔋 +0,17 🪨 +0,08 | ⚔️ −0,26 🎯 −0,33 🏓 −0,2 | 0,8 |
| Pointe ventouse | ⚖️ +0,21 🛞 +0,59 | ⛸️ −0,31 🏓 −0,49 | 0,8 |
| Pointe clou | 💨 +0,52 ⛸️ +0,28 | ⚖️ −0,24 🔋 −0,56 | 0,8 |
| Pointe foreuse | ⚖️ +0,14 🛞 +0,66 | 💨 −0,23 🔋 −0,57 | 0,8 |
| Pointe diamant | 🔋 +0,76 ⛸️ +0,04 | 🪨 −0,56 ⚔️ −0,24 | 0,8 |
| Pointe bille | 🔋 +0,76 ⛸️ +0,04 | ⚔️ −0,44 ⚖️ −0,36 | 0,8 |
| Œil de lynx | 🎯 +0,52 💥 +0,28 | 🪨 −0,56 ⚔️ −0,24 | 0,8 |
| Âme aimant | 🪨 +0,27 🛞 +0,53 | 🎯 −0,43 🔗 −0,1 🏓 −0,27 | 0,8 |
| Âme ressort | 🏓 +0,7 | 🎯 −0,47 ⚔️ −0,23 | 0,7 |
| Âme de flamme | 🔥 +0,8 | 🔋 −0,69 ⚖️ −0,11 | 0,8 |
| Âme sangsue | 🌬️ +0,8 | ⚔️ −0,45 🏓 −0,35 | 0,8 |
| Âme cyclone | 🌪️ +0,8 | 🔋 −0,44 ⚖️ −0,09 🪨 −0,27 | 0,8 |
| Fer à cheval | 🎲 +0,25 🪨 +0,55 | 🔋 −0,73 💨 −0,07 | 0,8 |
| Âme cœur | ❤️ +0,8 | ⚔️ −0,8 | 0,8 |
| Âme carapace | 🛡️ +0,2 🛞 +0,6 | ⚔️ −0,48 💨 −0,32 | 0,8 |
| Couronne à amulettes | 🎲 +0,8 | ⚖️ −0,2 🔋 −0,6 | 0,8 |
| Pépite d'or | 🍀 +0,77 | ⚖️ −0,44 💨 −0,32 | 0,77 |
| Couronne rempart | 🛡️ +0,8 | 💨 −0,09 🔋 −0,71 | 0,8 |
| Pointe pivot | 🔗 +0,78 | ⚖️ −0,31 🎯 −0,47 | 0,78 |
| Couronne cerceau | 📏 +0,8 | 🔋 −0,75 💨 −0,05 | 0,8 |
| Pointe rubis | 🔋 +0,8 | ⚖️ −0,52 💨 −0,28 | 0,8 |
| Âme enclume | 🪨 +0,8 | 💨 −0,2 ⛸️ −0,09 🔋 −0,51 | 0,8 |
| Âme araignée | 🕸️ +0,8 | 🔋 −0,67 ⚔️ −0,13 | 0,8 |
| Engrenage fin | 🎯 +0,8 | 🚀 −0,8 | 0,8 |
| Grand engrenage | 🚀 +0,67 | 💨 −0,32 🎯 −0,35 | 0,67 |
| Engrenage turbo | 🚀 +0,75 | 💨 −0,32 🎯 −0,43 | 0,75 |
| Ressort souple | 🚀 +0,77 | 💨 −0,32 🎯 −0,45 | 0,77 |
| Ressort renforcé | 💨 +0,8 | 🚀 −0,8 | 0,8 |
| Ressort catapulte | 💨 +0,8 | 🚀 −0,73 🎯 −0,07 | 0,8 |
| Ressort à double détente | 💨 +0,09 🚀 +0,62 | 🎯 −0,47 ⚖️ −0,24 | 0,71 |
| Base plume | 💨 +0,13 🔋 +0,67 | 🪨 −0,8 | 0,8 |
| Base cœur de réserve | ❤️ +0,8 | 💰 −0,25 🚀 −0,55 | 0,8 |
| Base tirelire | 💰 +0,8 | 🪨 −0,22 🛞 −0,58 | 0,8 |
| Base aimantée | ⚖️ +0,8 | 🏓 −0,38 🎯 −0,42 | 0,8 |
| Base à ressorts | 🏓 +0,8 | ⚖️ −0,25 🪨 −0,55 | 0,8 |
| Base au trésor | 🍀 +0,12 💰 +0,29 🔗 +0,06 🪨 +0,33 | ⚖️ −0,5 💨 −0,3 | 0,8 |
| Couronne d'épines | ⚔️ +0,8 | 🛞 −0,8 | 0,8 |
| Couronne à crocs | 💥 +0,8 | ⚔️ −0,07 🔋 −0,73 | 0,8 |
| Couronne à chaîne | 🔗 +0,31 📏 +0,15 🪨 +0,34 | ⚖️ −0,14 🔋 −0,58 💨 −0,08 | 0,8 |
| Bobine Tesla | ⚡ +0,8 | 🔋 −0,69 ⚖️ −0,11 | 0,8 |
| Filière d'araignée | 🕸️ +0,25 🔋 +0,55 | 🎯 −0,45 ⚔️ −0,35 | 0,8 |
| Prisme miroir | 🔴 +0,8 | 🔋 −0,65 🪨 −0,15 | 0,8 |
| Couronne de pièces d'or | 🍀 +0,17 💰 +0,22 🪨 +0,37 | 💨 −0,32 ⚖️ −0,44 | 0,77 |
| Pointe patin | ⛸️ +0,8 | ⚖️ −0,36 ⚔️ −0,44 | 0,8 |
| Pointe caoutchouc | 🏓 +0,16 🛞 +0,64 | ⛸️ −0,1 🚀 −0,7 | 0,8 |
| Pointe crayon | 🎯 +0,42 💥 +0,38 | 🔋 −0,74 ⛸️ −0,06 | 0,8 |
| Âme avare | 💰 +0,55 🐷 +0,25 | 🛞 −0,78 🔗 −0,02 | 0,8 |
| Âme de miel | 🪺 +0,5 | 🔋 −0,44 💨 −0,06 | 0,5 |
| Âme trèfle | 🍀 +0,39 💥 +0,41 | 🪨 −0,2 🛞 −0,6 | 0,8 |
| Âme de meute | 🔗 +0,39 💥 +0,41 | 🛞 −0,75 ⚖️ −0,05 | 0,8 |
| Engrenage rouillé | 🚀 +0,41 💨 +0,06 | 🎯 −0,47 | 0,47 |
| Engrenage horloger | 🎯 +0,8 | 🚀 −0,74 💨 −0,06 | 0,8 |
| Ressort de matelas | 🎯 +0,8 | 💨 −0,18 🚀 −0,62 | 0,8 |
| Ressort en titane | 💨 +0,8 | 🚀 −0,66 🎯 −0,14 | 0,8 |
| Base à braises | 🔥 +0,53 🪨 +0,27 | ⛸️ −0,29 🏓 −0,51 | 0,8 |
| Base cotte de mailles | 🛡️ +0,29 ❤️ +0,51 | ⛸️ −0,5 📏 −0,3 | 0,8 |
| Base à pendule | 🌬️ +0,72 ⚖️ +0,08 | 🚀 −0,75 🔗 −0,05 | 0,8 |
| Base coffre-fort | 🐷 +0,27 🛞 +0,49 | 💨 −0,32 🏓 −0,43 | 0,75 |
| Couronne bobinée | ⚡ +0,46 🚀 +0,34 | ⚔️ −0,59 📏 −0,21 | 0,8 |
| Couronne à ailettes | 🌪️ +0,66 ⛸️ +0,14 | 🪨 −0,35 🛞 −0,45 | 0,8 |
| Couronne tisseuse | 🕸️ +0,62 🔗 +0,18 | ⚔️ −0,45 🏓 −0,35 | 0,8 |
| Pointe en silex | 🔥 +0,53 💥 +0,27 | 🔋 −0,74 ⛸️ −0,06 | 0,8 |
| Pointe à ressort | 🏓 +0,65 💨 +0,15 | ⚖️ −0,39 🎯 −0,41 | 0,8 |
| Pointe de cristal | 🔴 +0,75 ⛸️ +0,05 | 🔋 −0,54 🪨 −0,26 | 0,8 |
| Pointe à bille folle | 🔗 +0,11 🍀 +0,06 🔋 +0,63 | ⚖️ −0,45 🎯 −0,35 | 0,8 |
| Âme écureuil | 🐷 +0,3 | 🔗 −0,05 ⚔️ −0,07 🪨 −0,18 | 0,3 |
| Âme de phénix | 🌬️ +0,61 ❤️ +0,19 | 💰 −0,5 🐷 −0,3 | 0,8 |
| Âme boussole | 🎲 +0,36 🎯 +0,42 | 🔗 −0,26 🏓 −0,51 | 0,78 |
| Âme ruche | 🪺 +0,5 🔗 +0,11 | 🐷 −0,29 💰 −0,32 | 0,61 |
| Ressort spirale | 💨 +0,37 🏓 +0,43 | 🎯 −0,36 🚀 −0,44 | 0,8 |
| Couronne tirelire | 🐷 +0,63 💰 +0,17 | ⚔️ −0,11 🛞 −0,69 | 0,8 |
| Pointe pièce d'or | 🐷 +0,74 ⛸️ +0,06 | ⚖️ −0,39 🎯 −0,41 | 0,8 |
