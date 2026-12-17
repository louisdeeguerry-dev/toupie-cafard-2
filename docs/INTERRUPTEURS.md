# Interrupteurs du jeu (fabriqué par `node outils/interrupteurs.mjs`)

Règle du projet : on ne supprime jamais l'ancien code, on le garde derrière un interrupteur. Pour essayer une ancienne règle,
poser `globalThis.__NOM = true` AVANT que les modules du jeu soient chargés (dans un test Node : avant les imports).
Les plus importants : `__ANCIEN_17_12` (tout l'équilibrage d'avant le 17/12), `__VIE_ETAPES` (ancienne vie des cafards),
`__MASSE_20` (poids de base 20 g), `__DECOR_TERRAINS_V1` (ancien décor des terrains).

| Interrupteur | Où | Commentaire sur la ligne |
|---|---|---|
| `__AMBIANCE_MENUS` | src/main.js:594 | 17/12 (Louis : des bruits qui restent à la fin des parties) : le fond sonore du bureau s'arrête (en fondu) en quittant la partie ; avant : il continuait dans le |
| `__ANCIEN_17_12` | src/config.js:62, src/config.js:63, src/data/boutique.js:32, src/data/boutique.js:33 (+7) | globalThis.__ANCIEN_17_12 = true → cafards, Chance et Multi-lancer d'avant. |
| `__arcMesures` | src/physics.js:152 |  |
| `__ARENE_DUEL` | src/config.js:11 | rayon de TOUTES les arènes de duel (6/12, Louis : plus petite = plus de contacts : 0,55 → 0,4, 2 → 3 contacts par duel) // 300 duels simulés : sans contact 30 % |
| `__AUG_FX` | src/data/augmentes.js:103 | tests seulement (réglage automatique), comme __POINT |
| `__BAISSE_MULT` | src/data/pieces.js:343, src/stats.js:126, src/stats.js:131 | Même effet qu'avant pour le 1er point. (1er essai du 17/12, multiplicatif : base × e^(−a·L), globalThis.__BAISSE_MULT = true) |
| `__BLOCAGE_SOUFFLE` | src/stats.js:173, src/stats.js:175, src/stats.js:176 | point (1 point de Blocage en trop = 1 point d'Endurance). Avant (8/12) : du Second souffle (globalThis.__BLOCAGE_SOUFFLE = true). |
| `__CAFARDS_ANCIEN` | src/bots.js:77, src/bots.js:91 | (jouerLancerBotAncien, comparaison : globalThis.__CAFARDS_ANCIEN = true). |
| `__DECOR_FLOTTANT` | src/ambiance3d.js:12 |  |
| `__DECOR_TERRAINS_V1` | src/decorTerrains.js:6, src/decorTerrains.js:18, src/decorTerrains.js:310, src/decorTerrains.js:311 | Ancien décor (formes simples de scene.js DECORS et ambiance3d.js BUREAUX) : en place, masqué ; globalThis.__DECOR_TERRAINS_V1 = true |
| `__DECOR_V1` | src/scene.js:206, src/scene.js:207, src/scene.js:470 | 17/12 : avec les objets Blender v2, le décor v1 (bois) et les formes de l'établi sont masqués |
| `__DIAMETRE_SURFACE` | src/data/pieces.js:347, src/stats.js:148, src/stats.js:185, src/stats.js:186 | le même effet que la version « en surface » à 2 points (mesurée équilibrée contre les cafards). Essai en surface : globalThis.__DIAMETRE_SURFACE = true. |
| `__DUEL_ANCIEN` | src/bots.js:246, src/bots.js:256 | tests seulement : comparer avec l'ancien modèle |
| `__fxRecus` | src/match.js:785 | compteur pour les tests (effets vus par l'invité) |
| `__INFLATION` | src/data/boutique.js:34, src/data/boutique.js:35 | 17/12 soir (Louis : « enlève tout de suite l'inflation, c'est nul ») : 0 (avant : 0,02, chaque achat rendait tout 2 % plus cher). Pour la remettre : globalThis. |
| `__INTERETS_SANS_PLAFOND` | src/stats.js:36, src/stats.js:41, src/stats.js:42 | globalThis.__INTERETS_SANS_PLAFOND = true : ancien calcul (8/12, option A). |
| `__LAMES_57` | src/data/pieces.js:350, src/data/pieces.js:351 | 17/12 soir (Louis : « je ne t'ai pas parlé des Lames, remets-les à 1,9 % ») : ANNULÉ, Lames revient à 0,668 (+1,9 % par point). L'essai à 2,0 : globalThis.__LAM |
| `__LOT_RARE_ACHATS` | src/data/boutique.js:96, src/data/boutique.js:97 | (avant, depuis le matin : ×1,5 / ×2 / ×3 achats). Ancien : globalThis.__LOT_RARE_ACHATS = true. |
| `__MASSE_20` | src/config.js:9, src/config.js:10 | toupie de base. Tous les calculs utilisent poids ÷ MASSE_BASE : l'équilibrage ne change pas. Ancien : globalThis.__MASSE_20 = true (20 g). |
| `__MUSIQUE_SYNTH` | src/audio.js:365, src/audio.js:373 | Paramètres, bouton musique et baisse pendant les jingles marchent pareil. Musique synthétisée v2 : globalThis.__MUSIQUE_SYNTH = true. |
| `__MUSIQUE_V1` | src/audio.js:279, src/audio.js:360, src/audio.js:373 | petites variations (avant : notes tirées au hasard à chaque temps). Ancienne musique : globalThis.__MUSIQUE_V1 = true. |
| `__nanInfo` | src/physics.js:469 |  |
| `__PENTE_GLOBALE` | src/data/pieces.js:42 | 7/12 (Louis : retour à ×3 par rapport à 0,19 ; le ×2,5 = 0,475 du 6/12 était trop faible). VALEUR_STATS encore mesurées à 0,475 : à remesurer (session Cloud) |
| `__POINT` | src/data/pieces.js:356 | tests seulement (tournoi : POINT='{"inertie":0.2}'), comme __PENTE_GLOBALE |
| `__POUVOIRS_ANCIENS` | src/stats.js:169 | (ancien : base dès > 0) |
| `__PRIX_STAT` | src/data/boutique.js:47, src/data/boutique.js:48 | on règle la valeur du point dans la table POINT (src/data/pieces.js), pas le prix. PRIX_STAT ne sert plus (essai : globalThis.__PRIX_STAT = true). |
| `__PRIX_STAT_UNIQUE` | src/data/boutique.js:44 | (le point garde le même effet partout, pièces comprises). Avant : 1 pour toutes. Ancien comportement : globalThis.__PRIX_STAT_UNIQUE = true. |
| `__PROBA_EXP` | src/stats.js:134, src/stats.js:135 | extrêmes vient du prix (inflation) et de la valeur d'un point, pas de la formule. Essai 1 − e^(−x) : globalThis.__PROBA_EXP = true. |
| `__RARETE_POIDS` | src/config.js:112, src/config.js:113, src/data/pieces.js:355 | src/data/pieces.js), qui s'applique aussi aux pièces. Ancien modèle (poids qui grossissent) : globalThis.__RARETE_POIDS = true. |
| `__REGLAGE_17_12` | src/config.js:64 | réglables par les tests |
| `__RONRON_V1` | src/audio.js:171, src/audio.js:524 |  |
| `__SONS_SYNTH` | src/audio.js:15, src/audio.js:22 | Ils REMPLACENT les sons synthétisés équivalents ; ancienne version : globalThis.__SONS_SYNTH = true. |
| `__TICTAC` | src/audio.js:555 | oiseau (avant : tic-tac + oiseau) |
| `__toileMesures` | src/physics.js:359 | (tests : vitesse pendant la charge) |
| `__VIE_ETAPES` | src/config.js:78 | Ancien calcul (étapes ×1,03 puis ×1,12, et ×1,03 par lancer) : globalThis.__VIE_ETAPES = true. |
| `__VIE_LINEAIRE` | src/config.js:79 |  |
