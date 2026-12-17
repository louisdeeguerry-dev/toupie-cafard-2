# Équilibrage mathématique (sans combat) — table POINT après les changements du 17/12

Aucun fichier du projet n'a été modifié. Aucune partie ni aucun combat n'a été simulé. Il y a seulement des calculs sur les formules du code et sur les données mesurées du 16/12. Les scripts sont dans ce dossier : `econ.mjs`, `facteur.mjs`, `argent.mjs`, `veine.mjs`, `veine-mc.mjs` (ce dernier fait seulement des tirages de rareté de lots), et `verif.mjs`, qui vérifie les formules contre le vrai code.

## 0. Références mesurées utilisées
- **S0 = 16/12, 19 h** (`valeur-points-16-12.json`, commit e245d0c) : valeur de +2 points de chaque stat, mesurée en tournoi de stratégies. Visée (médiane) : 0,641 place. C'est le critère de Louis.
- **S1 = 16/12, 23 h 36** (`etude-augmentes-16-12.json`, 5e étude, commit acc5ba8) : effet d'interdire une stat, sur 110 000 parties de bots qui achètent au hasard. Une stat « juste » vaut à peu près autant qu'une stat de duel moyenne (+0,08).
- Historique des tours de `regler-point-argent-16-12.json` et `sorties/regler-point-argent.json` : 4 + 2 mesures de chaque stat d'argent à des valeurs POINT différentes. Elles servent à caler la courbe « valeur = f(argent gagné) ».

## 1. Ce qui a changé entre les mesures et maintenant (vérifié dans `git diff acc5ba8 HEAD` et `git show e245d0c`)

| Quoi | S0 (16/12, 19 h) | S1 (16/12, nuit) | Maintenant | Effet sur l'équilibrage |
|---|---|---|---|---|
| POINT.prime | 4,91 | 3,64 | **1,8** | 1 point : +33,6 % → +24,9 % → **+12,3 %** d'argent par cafard |
| POINT.chance (dorés) | 16 | 3,2 | **1,6** | 1 point : 21,5 % → 4,3 % → **2,15 %** de dorés |
| POINT.combo | 16 | 16 | **8** | moitié moins |
| POINT.nid | 4 | 1 | 1 | — |
| POINT.veine | 7,33 (poids qui grossissent) | 7,33 | **4,62 (paliers)** | modèle de rareté différent (voir §5) |
| POINT.tornade | 0,601 | 0,2 | 0,2 | — |
| POINT.diametre | 6 | 6 | **2,7** (Louis : à garder) | +27 % → +12 % de rayon par point |
| POINT.glisse | 3,2 (÷(1+aL)) | 3,2 | 4,4 (linéaire, mesuré en physique) | les bots ne s'en servent pas |
| POINT lames / critique / tirelire / stats de duel | 0,668 / 0,945 / 1,1 / … | idem | idem | — |
| Argent d'un cafard | prime × (1 + doré + combo) × **(1 + 0,2·(étape−1))** | idem | prime × (1+doré) × (1+combo), **sans hausse par étape** | argent des cafards ÷ 2 à l'étape 9 (§2) |
| Espèces | mélange dès l'étape 2 | idem | **décalé de 2 étapes** | moins de gros cafards qui rapportent plus, aux étapes 2-5 |
| Vie des cafards | ×1,06 par étape, creux à l'étape 4 | idem | ×1,08 par étape dès l'étape 3, sans creux | ×1,48 à l'étape 4, ×1,65 à l'étape 10 |
| Intérêts | argent × taux, **avant** achats, sans plafond | min(argent, 100) × taux | argent × taux, **après** achats (Prêt), sans plafond | un bot qui dépense tout ne touche presque rien |
| Augmentes d'argent | fortes | nerf (~40 %) | **÷ 2 de plus** ; Banque centrale 12 → 5 | part de l'argent des cafards un peu plus grande |
| Multiplicateur du critique | max(2, 1 + 0,0342·P) | idem | **toujours ×2** | aucun effet sous 100 % de critique (≈ 31 points) |
| Stats qui baissent | 1/(1+aL) | idem | max(0, 1−aL) | identique à 10⁻⁴ près pour +2 points (u ≤ 0,016 par point) |
| Rareté | poids × (1 + B·L) | idem | paliers décalés de 0,1·veine | §5 |
| Mythique (Multi) | 0,5 % × (1 + 0,25·veine) | idem | 0,5 % × (1 + 0,08·veine) | la Chance aide beaucoup moins à avoir le Multi |
| Planchers (stat ≥ 1 %, Nid ≥ −9) | oui | oui | non | négligeable (malus extrêmes seulement) |
| Prix, lot = 3 achats, inflation | PRIX_POINT, lot = 3, pas d'inflation | idem | idem (l'inflation de 2 % du 17/12 est retirée) | **aucun changement** par rapport à S0 |
| Poids de base 20 → 100 g | | | | neutre (tout est en poids ÷ MASSE_BASE) |

## 2. Économie : combien vaut maintenant +1 % d'argent des cafards
J'ai utilisé le modèle des bots recalé sur la physique (POIDS_CAFARDS, src/bots.js) pour une toupie de base.

Les cafards tués changent à peine : 62,8 → 62,3 sur 9 étapes. La vie ne pèse que par ln(coups) × −0,0635.

L'argent des cafards, lui, tombe :

| étape | 1 | 3 | 5 | 7 | 10 | total jusqu'à l'étape 6 / 9 / 12 |
|---|---|---|---|---|---|---|
| 💰 par lancer, S0 | 5,4 | 8,6 | 11,1 | 11,0 | 11,4 | 163 / 239 / 312 |
| 💰 par lancer, maintenant | 5,4 | 4,0 | 5,0 | 4,9 | 4,0 | 87 / 119 / 142 (**×0,53 / 0,50 / 0,46**) |

Contrôle : la physique du 16/12 donnait 8,6 💰 par lancer (moyenne des étapes 1, 3, 5, 7). Le modèle donne 9,0.

Une stat d'argent vaut les points EN PLUS qu'elle fait acheter. Une stat de duel vaut 2 points. La « place par point » s'annule donc dans la comparaison.

Points achetés en plus = ε × P × part × x, où :
- P = points achetés dans la partie (prix réels, lots de 3) ;
- ε = d ln P / d ln(argent) ≈ 0,5 ;
- part = part de l'argent qui vient des cafards, pondérée par le moment où il arrive ;
- x = hausse de l'argent des cafards.

Le rapport maintenant / S0 donne **F = 0,75** (0,64 à 0,84 selon la longueur de la partie, le nombre de stats achetées et l'argent des augmentes). En résumé, avec deux fois moins d'argent, on achète environ √2 fois moins de points, et chaque % d'argent en plus rapporte 25 % de points de moins qu'au 16/12.

## 3. Valeur d'une stat d'argent = κ × x (calage sur les données)
x = ln(argent des cafards après +2 points ÷ avant). Les formules sont vérifiées contre `calculer()`.

| stat | x pour +2 points |
|---|---|
| Prime | ln(1 + 0,1368 p) |
| Dorés | ln(1 + 0,8 d), avec d = 0,0269 p, plafonné à 100 % (le surplus devient de la Prime) |
| Combo | ln(1 + 0,00879 p / 1,015), pour 3 tués par lancer |
| Nid | 0,2495 · ln((10 + 2p) / 10) |
| Diamètre | 0,4661 · ln(1 + 0,0912 p) |
| Tourbillon | 0,4236 · √(1,828 p) |

Les 22 mesures S0 (tous les tours) donnent une valeur relative à la visée R = κ·x. Le κ est presque le même pour toutes ces stats :

| stat | κ |
|---|---|
| Prime | 1,75 |
| Dorés | 1,7 |
| Nid | 1,85 |
| Diamètre | 1,75 |
| Tourbillon | 2,0 |
| Combo | 2,3 |

**Contexte A (S0, tournoi de stratégies)** : la stat est juste quand κ·F·x = 1.

**Contexte B (5e étude, S1)** : la pente « effet de l'interdiction / x » vaut 1,75. Elle est calée sur les 4 réglages du Tourbillon : 0,15 / 0,2 / 0,25 / 0,445 → +0,03 / +0,08 / +0,15 / +0,31. La stat est juste quand x vaut :

| stat | x juste (S1) |
|---|---|
| Prime | 0,31 |
| Dorés | 0,32 |
| Nid | 0,29 |
| Combo | 0,20 |
| Tourbillon | 0,26 |
| Diamètre | 0,25 |

On divise ensuite par F. **Les deux contextes ne sont pas d'accord, d'un facteur ~2** : les bots qui achètent au hasard valorisent l'argent deux fois plus que les stratégies. La vérité est dans la fourchette [B, A].

## 4. Résultats (F = 0,75 ; entre parenthèses, F = 0,65 → 0,85)

| Stat | POINT actuel | +2 points maintenant | valeur actuelle (part de la visée, B – A) | POINT juste : B / central / A | Proposition | Confiance |
|---|---|---|---|---|---|---|
| 💰 Prime | 1,8 | +25 % d'argent | 0,54 – 0,29 | **3,7** (3,2-4,4) / 5,5 / 8,4 | **3,7** (+25 % par point ; = la valeur de la nuit du 16/12, ce qui compense l'argent ÷ 2) | moyenne |
| 🍀 Trèfle doré | 1,6 | +3,4 % | 0,08 – 0,04 | 25 / 36 / 55 | **impossible à rendre juste sans casser l'effet** (25 = 34 % de dorés par point, Louis trouvait 21 % trop rapide). Garder 1,6 ou décider avec Louis | élevée sur le constat |
| 🔗 Combo | 8 | +7 % | 0,25 – 0,12 | 35 / 56 / 91 | même constat : juste seulement avec +60 % par cafard en série pour 1 point. À décider avec Louis | élevée sur le constat |
| 🪺 Nid | 1 | +4,6 % | 0,12 – 0,06 | 18 / 36 / 85 | même constat : tués ∝ capacité^0,25. Louis : « on garde le Nid » | élevée sur le constat |
| 🌪️ Tourbillon | 0,2 | +29 % | 0,75 – 0,38 | 0,36 (0,28-0,48) / 0,70 / 1,35 | calcul : **0,36** ; mais la seule mesure après le 17/12 (Ferme à cafards 1re, 2,1) va dans l'autre sens et date d'avant l'argent ÷ 2 → garder 0,2 jusqu'à une mesure | faible |
| 📏 Diamètre | 2,7 | +11 % | 0,31 – 0,13 | 11 / 21 / 45 | **ne pas toucher** (Louis l'a fixé) ; c'est une stat d'argent faible | — |
| 🐷 Tirelire | 1,1 | ~0 pour un bot qui dépense tout | ~0 (S0 : 0,04) | non estimable | **garder 1,1** (voir §6) | faible sur la valeur, moyenne sur « ne pas monter » |
| 🎲 Chance (veine) | 4,62 | voir §5 | 0,52 du juste à 4,62 | — | **2,0** (100 % = 15 points) | moyenne (rareté) / faible (valeur) |
| 💥 Critique | 0,945 | 6,5 % de critique | inchangée | 0,945 | **garder** : ×2 fixe ne change rien sous 100 % (≈ 31 points) | élevée |
| ⚔️ Lames | 0,668 | — | inchangée | 0,668 | **garder** (vie des cafards : effet ≈ 0 dans le modèle, élasticité −0,064 ; Louis : ne pas toucher) | moyenne |
| Endurance, Inertie, Équilibre (baisses linéaires) | — | — | inchangées (écart < 0,01 %) | idem | garder | élevée |

Ce que donne Prime 3,7 : +2 points = +51 % d'argent par cafard. C'est l'équivalent, en argent réel, de +25 % au 16/12 soir (avec la hausse par étape).

## 5. Chance 🎲 (veine) : 100 % de Chance = 100 % de légendaires
Affichage : Chance % = veine × 0,1 ÷ 3. 100 % = veine 30, donc il faut 30 / POINT points. C'est vérifié dans le code :
- veine 30 → 100 % de légendaires ;
- veine 29,9 → 99,2 % de légendaires.

Le modèle par paliers s'auto-accélère : plus on a de Chance, plus les lots de Chance sont rares, donc plus ils donnent de points. J'ai fait 200 000 tirages de rareté par cas (pas de combat) pour compter les lots de 3 achats de Chance qu'il faut pour atteindre 100 %. « Pièce » = départ avec la Couronne à amulettes niveau 5 (2,4 points).

| POINT.veine | 100 % à… | lots (sans pièce, médiane) | lots (avec pièce) | 1 point = |
|---|---|---|---|---|
| 4,62 (actuel) | 6,5 points | **3** (73 %) | **2** (92 %) | 15,4 % |
| 3 | 10 | 5 | 3 | 10 % |
| 2,5 | 12 | 5 | 4 | 8,3 % |
| **2** | **15** | **6** (53 %), 5 : 10 % | **5** (69 %), 4 : 17 % | **6,7 %** |

Prix des lots de Chance, au tarif commun : 19, 54, 105, 170, 238, 300… 💰. Le cumul est donc de 178 pour 3 lots, 348 pour 4 lots, 586 pour 5 lots, et ~890 pour 6 lots, plus ×1,3 à ×2,2 pour les lots rares.

Une partie complète rapporte environ 320-400 💰 à l'étape 9 dans l'économie actuelle. Il faut aussi voir la Chance en offre (1 boutique sur ~6).

Comparaison avec les bots : sur 1 000 parties à 1,26, le maximum observé a été 7,4 points, soit ≈ 4 lots.

- **À 4,62** : 2-3 lots (~180 💰) suffisent. Un joueur qui mise sur la Chance a 100 % de légendaires **dans une partie normale**. C'est contraire à la demande de Louis.
- **À 2,0** : il faut ~6 lots sans pièce (~900 💰, tout l'argent d'une longue partie et 6 offres de Chance), ou 5 lots avec la pièce niveau 5. Estimation : **de l'ordre d'1 partie sur 5 000 à 10 000 au niveau des bots**. Pour un humain qui fait tout pour, il faut une partie longue et riche, quelques milliers de parties.
- **À 2,5** : 4 lots avec la pièce (~350 💰). Plutôt 1 partie sur 500 à 2 000.

Le tableau ne prend pas tout en compte : relances, augmentes de Chance, Atelier, chance de voir l'offre. L'ordre de grandeur est donc la seule chose sûre.

Prix en valeur : à 2,0, +2 points (Chance 13 %) donnent communes/rares/épiques/légendaires = 46/41/10/3 %. La hausse des points achetés est de Δln P = 0,11. C'est environ 0,25 de la visée, contre 0,52 à 4,62. Calage sur S0 : 0,522 place pour Δln P = 0,256 (ce chiffre incluait un gros bonus du mythique, ×4,7, qui n'existe plus : la vraie valeur est sans doute encore plus basse).

**La contrainte « 100 % très improbable » et la contrainte « stat aussi rentable que les autres » ne sont pas compatibles avec une seule valeur POINT dans ce modèle par paliers.** J'ai fait passer la rareté en premier, puisque c'est une demande explicite de Louis.

## 6. Tirelire
- S0 : 0,037 place à 1,1, avec des intérêts AVANT achats sur tout l'argent.
- Maintenant : intérêts APRÈS achats. Un bot qui dépense tout touche ~0. La valeur dépend seulement de l'argent qu'un joueur GARDE, et les données ne mesurent pas ça (la 5e étude excluait la Tirelire). **Valeur non estimable.**
- Limite de sécurité : un joueur à Y points a un taux de 5 % × (1 + 0,1425 × POINT × Y) par manche, sans plafond, composé. Les emballements passés sont venus à 15-30 % par manche. Avec ~7 points (1 sur 5 000) + Banque centrale (5) = 12 points, il faut POINT ≤ 1,17 pour rester ≤ 15 %. **1,1 est déjà à la limite : ne pas monter.**

## 7. Ce que les données ne permettent pas d'estimer
- Le **niveau absolu** des stats d'argent : les contextes A et B sont en désaccord d'un facteur 2. La proposition Prime 3,7 prend le bas de la fourchette (étude la plus récente, plus proche de l'impression de Louis en partie).
- **Tirelire** et **joueurs qui épargnent** : rien de mesuré avec les intérêts après achats.
- La **synergie** Prime × doré × Combo (formule multipliée) : environ +5 % pour une Ferme à 30 % de dorés et +30 % de Combo, sans plus.
- Le **mythique** (Multi-lancer via la Chance) : sa part dans la valeur de la Chance au 16/12 est inconnue.
- **Lames** en vraie physique : un coup qui tue d'un coup ou non compte plus que dans le modèle des bots, qui ne voit presque pas la vie des cafards.
- La part du Second souffle et du Multi-lancer qui sert contre les cafards baisse aussi de ~25 % (F). C'est non chiffré, et probablement faible.
