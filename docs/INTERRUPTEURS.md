# Interrupteurs du jeu (fabriqué par `node outils/interrupteurs.mjs`)

Règle du projet : on ne supprime jamais l'ancien code, on le garde derrière un interrupteur. Pour essayer une ancienne règle,
poser `globalThis.__NOM = true` AVANT que les modules du jeu soient chargés (dans un test Node : avant les imports).
Les plus importants : `__ANCIEN_17_12` (tout l'équilibrage d'avant le 17/12), `__VIE_ETAPES` (ancienne vie des cafards),
`__MASSE_20` (poids de base 20 g), `__DECOR_TERRAINS_V1` (ancien décor des terrains).

| Interrupteur | Où | Commentaire sur la ligne |
|---|---|---|
| `__ACHATS_ENTIERS_AVANT_31_12` | src/data/boutique.js:96, src/data/boutique.js:97, src/data/notes.js:37 | (au 31/12 : Lames, Inertie, Feu, Blocage, Laser, Amplification). Joueur et bots. Avant : globalThis.__ACHATS_ENTIERS_AVANT_31_12 = true (docs/LAMES-31-12.md) |
| `__AIDE_STATS_AVANT` | src/stats.js:530, src/stats.js:574, src/stats.js:575 | Ancien affichage (sans ces lignes) : globalThis.__AIDE_STATS_AVANT = true |
| `__ALLEGE_AVANT` | src/decorTerrains.js:105, src/fx.js:236, src/main.js:1005, src/main.js:1027 (+2) | 30/12 : la page est mesurée quatre fois par seconde, plus à chaque image |
| `__AMBIANCE_MENUS` | src/main.js:1044 | 17/12 (Louis : des bruits qui restent à la fin des parties) : le fond sonore du bureau s'arrête (en fondu) en quittant la partie ; avant : il continuait dans le |
| `__AMPLI_FX_AVANT_28_12` | src/amplificationFx.js:5, src/amplificationFx.js:101 | Appelé par majCharge (physics.js), chez l'hôte comme chez l'invité, avec le seul nombre de charges. Avant : globalThis.__AMPLI_FX_AVANT_28_12 = true |
| `__AMPLI_UNE_CHARGE` | src/amplificationFx.js:101, src/bots.js:321, src/data/aide-stats.js:38, src/data/aide-stats.js:79 (+7) | 27/12 : valeurs fixes (dégâts ajoutés) ; ancienne règle, une seule charge |
| `__ANCIEN_17_12` | src/bots.js:115, src/config.js:126, src/config.js:141, src/config.js:142 (+22) | 8/12 (Louis : beaucoup de joueurs attendent les autres) : contre les cafards, ×2 dès 1,5 s après le lancer, ×3 dès 4 s (puis la rampe jusqu'à ×8) |
| `__arcMesures` | src/physics.js:331 |  |
| `__ARENE_06_21_12` | src/config.js:86 | rayon de TOUTES les arènes de duel (6/12, Louis : plus petite = plus de contacts : 0,55 → 0,4, 2 → 3 contacts par duel) // 300 duels simulés : sans contact 30 % |
| `__ARENE_110_30_12` | src/config.js:85, src/config.js:86, src/data/notes.js:106, src/data/notes.js:107 (+2) | 30/12 (Louis : arène de 1,10 m → 1,00 m de diamètre, gobelins et duels) ; la toupie de base garde sa taille (Louis : plus de contacts et de rebonds) ; chaque po |
| `__ARENE_DUEL` | src/config.js:86 | rayon de TOUTES les arènes de duel (6/12, Louis : plus petite = plus de contacts : 0,55 → 0,4, 2 → 3 contacts par duel) // 300 duels simulés : sans contact 30 % |
| `__ARENE_DUEL_035` | src/config.js:86 | rayon de TOUTES les arènes de duel (6/12, Louis : plus petite = plus de contacts : 0,55 → 0,4, 2 → 3 contacts par duel) // 300 duels simulés : sans contact 30 % |
| `__ARGENT_ADDITIF` | src/bots.js:147, src/match.js:347, src/match.js:350 | 17/12 : additifs (comme match.js) |
| `__ARGENT_EGAL_NON` | src/data/pieces.js:435, src/data/pieces.js:436, src/data/pieces.js:679 | Mesure : modèle des bots, 1 500 parties de 8 étapes. Anciennes valeurs (prime 3,7, combo 8, chance 1,6, tirelire 1,1) : globalThis.__ARGENT_EGAL_NON |
| `__ARGENT_FIXE_ETAPE_6` | src/config.js:152, src/config.js:153, src/data/notes.js:232 | gobelin normal 3,82 💰 à l'étape 6, 4,36 à l'étape 20. Avant (plus aucune hausse) : globalThis.__ARGENT_FIXE_ETAPE_6 = true |
| `__ARRET_300S` | src/config.js:126, src/match.js:485 | 8/12 (Louis : beaucoup de joueurs attendent les autres) : contre les cafards, ×2 dès 1,5 s après le lancer, ×3 dès 4 s (puis la rampe jusqu'à ×8) |
| `__ATELIER_AVANT` | src/ui.js:275, src/ui.js:276 | stats plus compactes. Ancien atelier : globalThis.__ATELIER_AVANT |
| `__ATTAQUE_AVANT_25_12` | src/bots.js:302, src/bots.js:303, src/data/pieces.js:707, src/data/pieces.js:708 | Refaire : tests/equilibrage/recaler-duel-bots.mjs. Ancien (16/12) : globalThis.__ATTAQUE_AVANT_25_12 = true |
| `__AUG_FX` | src/data/augmentes.js:105 | tests seulement (réglage automatique), comme __POINT |
| `__AVANT_K2` | src/config.js:144, src/config.js:145, src/data/boutique.js:91, src/data/boutique.js:92 (+2) | (vie é1 4,1 → 2,8 · é3 3,8 → 3,0 · é10 11,4 → 8,3). Ancien : globalThis.__AVANT_K2 = true |
| `__BADGE_X2_AVANT_26_12` | src/main.js:1278, src/main.js:1279 | 26/12 (chef de projet) : badge « 🎟️ Pass » au lieu de « ×2 » (les montants sont déjà doublés). Ancien badge : globalThis.__BADGE_X2_AVANT_26_12 = true |
| `__BAISSE_MULT` | src/data/pieces.js:415, src/data/pieces.js:683, src/stats.js:160, src/stats.js:172 (+2) | Même effet qu'avant pour le 1er point. (1er essai du 17/12, multiplicatif : base × e^(−a·L), globalThis.__BAISSE_MULT = true) |
| `__BLOCAGE_DUEL_SEUL` | src/config.js:26, src/config.js:31 | perdue au contact est annulée (la toupie rebondit et frappe normalement). Seulement avec les réglages du 29/12. Avant : globalThis.__BLOCAGE_DUEL_SEUL = true |
| `__BLOCAGE_PRIX_AVANT_29_12` | src/data/pieces.js:466, src/data/pieces.js:468 | 29/12 (docs/MEMES-STATS-29-12.md) : Blocage × 1 → × 2,5, valeur inchangée, pièces suivies par le budget : avec ses pièces il finissait 1,8e en moyenne. Avant :  |
| `__BLOCAGE_SOUFFLE` | src/data/aide-stats.js:29, src/stats.js:261, src/stats.js:263, src/stats.js:264 (+1) | point (1 point de Blocage en trop = 1 point d'Endurance). Avant (8/12) : du Second souffle (globalThis.__BLOCAGE_SOUFFLE = true). |
| `__BOITE_CAFARD_2` | src/magasin3d.js:73 | 24/12 : nom public Toupie Royale (ancien : globalThis.__BOITE_CAFARD_2) |
| `__BOITES_RANG_AVANT` | src/progression.js:62 |  |
| `__BOTS_VISIBLES` | src/data/pseudos.js:6, src/data/pseudos.js:7, src/main.js:1420, src/main.js:1462 (+4) | Ancien comportement (liste fixe NOMS_BOTS + symbole 🤖) : globalThis.__BOTS_VISIBLES = true. |
| `__BOUTIQUE_3D` | src/boutique3d.js:23 |  |
| `__BOUTIQUE_APRES_QUITTER` | src/main.js:752, src/ui.js:864 | 17/12 soir (Louis) : quitter pendant la boutique la ferme |
| `__BOUTIQUE_TEL_AVANT` | src/boutique3d.js:29 | 27/12 : boutique sur téléphone. globalThis.__BOUTIQUE_TEL_AVANT = true : ancien cadrage, ancien panneau, ancienne résolution |
| `__BRUITS_CAFARDS` | src/audio.js:788, src/audio.js:903 | Anciens bruits de cafards : globalThis.__BRUITS_CAFARDS = true (et toujours quand les cafards sont dessinés : ?gobelins=0). |
| `__BUDGET_POINTS` | src/data/pieces.js:512 |  |
| `__BUREAU_BOIS_AVANT` | src/ambiance3d.js:17, src/topMesh.js:67 |  |
| `__BUREAU2` | src/bureau2.js:1, src/bureau2.js:7, src/bureau2.js:8 | Bureau en bois, version 2 (24/12, Louis : « quelque chose de plus esthétique pour le bureau »). Choisi par Louis le 24/12 : bureau normal. Ancien : ?bureau2=0 o |
| `__CAFARDS_ANCIEN` | src/bots.js:109, src/bots.js:135 | (jouerLancerBotAncien, comparaison : globalThis.__CAFARDS_ANCIEN = true). |
| `__CAFARDS_DESSIN` | src/audio.js:903, src/bugs.js:20, src/bugs.js:23 | interrupteur : globalThis.__CAFARDS_DESSIN = true. Ancien réglage d'essai (éteint par défaut) : globalThis.__GOBELINS_ESSAI = true |
| `__CAMERA_DUEL_AVANT` | src/camSuivi.js:61, src/main.js:1034, src/parametres.js:23, src/parametres.js:89 | Ancien (vue de dessus) : globalThis.__CAMERA_DUEL_AVANT = true ; défaut : version A, sans rotation (Louis, 25/12) ; version B, qui tourne : globalThis.__CAMERA_ |
| `__CAMERA_DUEL_TOURNE` | src/camSuivi.js:61, src/camSuivi.js:68 | Ancien (vue de dessus) : globalThis.__CAMERA_DUEL_AVANT = true ; défaut : version A, sans rotation (Louis, 25/12) ; version B, qui tourne : globalThis.__CAMERA_ |
| `__CAMERA_GOBELINS_AVANT` | src/camSuivi.js:4, src/main.js:1033, src/parametres.js:22, src/parametres.js:89 | Ancien (vue de dessus tout le temps) : globalThis.__CAMERA_GOBELINS_AVANT = true |
| `__CARRE_AVANT_30_12` | src/config.js:94, src/config.js:95, src/data/notes.js:147 | donc 27 % de surface en plus. Demi-côté = rayon × √π ÷ 2 (0,886) : même surface ; les lanceurs avancent d'autant. Avant : globalThis.__CARRE_AVANT_30_12 = true |
| `__CHANCE_AVANT_01_01` | src/data/notes.js:29, src/data/pieces.js:497, src/data/pieces.js:498 | avant : globalThis.__CHANCE_AVANT_01_01 |
| `__CHANCE_DIV37` | src/data/pieces.js:427, src/data/pieces.js:428 | 17/12 soir (Louis) : « on ne comprend pas pourquoi la Chance est divisée par 3,7 » : division annulée, 1 point de Chance a la même force qu'avant le 17/12 (7,33 |
| `__CHANCE_PLAFOND` | src/bots.js:10, src/bots.js:11, src/config.js:214, src/config.js:217 (+4) | prix ×2,5 de cette stat), comme le joueur (match.js acheter). Ancien comportement : globalThis.__CHANCE_PLAFOND = true (l'offre n'a pas de cible). |
| `__CHAT_AVANT_30_12` | src/chatOnglets.js:4, src/chatOnglets.js:5, src/data/notes.js:176 | Ancien affichage (chat dans la page Communauté seulement) : globalThis.__CHAT_AVANT_30_12 = true |
| `__CHAT_FIXE_30_12` | src/chatPlace.js:3, src/chatPlace.js:5, src/data/notes.js:181 | Ancien comportement (place automatique seulement) : globalThis.__CHAT_FIXE_30_12 = true |
| `__CHOCS_AVANT_29_12` | src/data/aide-stats.js:17, src/physics.js:63, src/physics.js:64, src/stats.js:74 | 29/12 : chocs élastiques entre toupies adverses (physics.js) ; anciens textes : __CHOCS_AVANT_29_12 |
| `__CLASSE_AVANT` | src/classe.js:7, src/classe.js:25 | Ancien classé (partie locale contre des bots, rang dans la sauvegarde) : globalThis.__CLASSE_AVANT = true |
| `__CLASSE_DEPART_AVANT` | src/classe.js:290, src/classeFactice.js:43, src/classeFactice.js:52, src/classeFactice.js:60 (+1) | Ancien (partis aux dernières places) : globalThis.__CLASSE_DEPART_AVANT. |
| `__CLASSE_TRACES` | src/classe.js:441 | essais (outils/classe-partie-auto.mjs) |
| `__CLE_REPRISE` | src/multi.js:48 | __CLE_REPRISE : essais (deux joueurs dans un même navigateur) |
| `__COLLANT_FIXE` | src/data/terrains.js:14, src/physics.js:565, src/physics.js:567 | plus vite fait REPARTIR moins vite. Ancien bord (perte fixe) : globalThis.__COLLANT_FIXE |
| `__COLLANT_SANS_INERTIE` | src/physics.js:568 | 17/12 soir (Louis, A) : l'Inertie réduit la ROTATION perdue (pas la vitesse) ; ancien : __COLLANT_SANS_INERTIE |
| `__COLLANT_SANS_REBOND` | src/physics.js:567 |  |
| `__COMBAT_AVANT_19_12` | src/combat.js:3, src/combat.js:6, src/config.js:61 | Ancien comportement (avant le 19/12) : globalThis.__COMBAT_AVANT_19_12 = true (physics.js garde l'ancien code). |
| `__COMBO_LOG` | src/bots.js:176, src/match.js:333, src/match.js:334 | 21/12 : linéaire comme multCombo (match.js) ; ancien : __COMBO_LOG |
| `__COMMUNAUTE_AVANT_30_12` | src/communaute.js:17, src/data/notes.js:176 | avant l'ouverture : globalThis.__COMMUNAUTE_AVANT_30_12 = true |
| `__COMPOSITION_17_12` | src/data/cafards.js:49, src/data/cafards.js:57 | Parts multiples de 0,1 ou mélange final : 10 gobelins → 3 gros à l'étape 3 ; 2 gros, 2 blindés, 1 coureur, 1 piégeur à la 4. Ancien : globalThis.__COMPOSITION_1 |
| `__COMPOSITION_V1` | src/data/cafards.js:44, src/data/cafards.js:45, src/data/cafards.js:57 | 17/12 soir (Louis) : étapes 1 à 3 = cafards de base seulement, les espèces plus grosses (qui rapportent plus) arrivent ensuite : le mélange est décalé de 2 étap |
| `__COMPTE_OBLIGATOIRE` | src/comptes.js:6, src/comptes.js:505 | reprend la progression locale. Ancien écran obligatoire à l'arrivée : globalThis.__COMPTE_OBLIGATOIRE = true. |
| `__COMPTES_RELANCES_AUTO` | src/comptes.js:82, src/comptes.js:83 | 24/12 : sans les relances automatiques de supabase-js (service injoignable au démarrage : le jeu attendait ~8 s au lieu de ~1 s ; on relance déjà nous-mêmes). A |
| `__COMPTES_SESSION_STRICTE` | src/comptes.js:57, src/comptes.js:59, src/comptes.js:361, src/comptes.js:520 | Ancien comportement (toute erreur = écran de connexion) : globalThis.__COMPTES_SESSION_STRICTE = true |
| `__COPIE_ABIMEE_AVANT_01_01` | src/comptes.js:280, src/comptes.js:282 | suivant devient un conflit, le joueur choisit. L'abîmée est gardée de côté. Ancien : globalThis.__COPIE_ABIMEE_AVANT_01_01 = true |
| `__CORRECTIONS_AVANT_31_12` | src/data/notes.js:64, src/data/pieces.js:486, src/data/pieces.js:487 | docs/STATS-31-12.md ; avant : globalThis.__CORRECTIONS_AVANT_31_12 et globalThis.__TOURBILLON_AVANT_31_12 |
| `__COSMETIQUES_AVANT_02_01` | src/cosmetiques.js:3, src/cosmetiques.js:7 | Comme avant : globalThis.__COSMETIQUES_AVANT_02_01 = true. L'animation d'origine (« gouttes ») est gratuite et toujours possédée. |
| `__COUP_CAFARD_VITESSE` | src/config.js:67, src/physics.js:669 | au lancer le rapport vaut 1, donc K = l'ancien 1er coup de la toupie de base (2,6 × 1,45 × 1,5 = 5,66 PV). Coup selon la vitesse (K_CAFARD) : globalThis.__COUP_ |
| `__COUP_DIFFERENT_AVANT_28_12` | src/config.js:14, src/config.js:33 | Preuve : tests/meme-coup.mjs ; docs/MEME-COUP-28-12.md. Ancien jeu exact : globalThis.__COUP_DIFFERENT_AVANT_28_12 = true |
| `__COUPS_AVANT_29_12` | src/config.js:17, src/config.js:24, src/config.js:29, src/config.js:32 (+3) | Va avec les dégâts par achat (POINT, pieces.js) : ils baissaient seuls les gobelins tués. docs/REGLAGE-29-12.md. Avant : globalThis.__COUPS_AVANT_29_12 = true |
| `__CRIT_CONTACT_SEUL_28_12` | src/bots.js:287, src/data/aide-stats.js:31, src/data/aide-stats.js:38, src/data/aide-stats.js:39 (+9) | Ancien (version en ligne fe42d98, critique sur le seul coup de contact) : globalThis.__CRIT_CONTACT_SEUL_28_12 = true |
| `__CRIT_MULT` | src/stats.js:297 | 17/12 soir (Louis) : un coup critique fait TOUJOURS ×2 (ancien : globalThis.__CRIT_MULT = true) |
| `__CRIT_X2` | src/data/aide-stats.js:30, src/data/aide-stats.js:78, src/data/aide-stats.js:87, src/stats.js:187 (+3) | 18/12 (étape 4) : l'ancien texte (surplus → ×2,2) n'était plus vrai depuis le 17/12 soir |
| `__CRITIQUE_PRIX_AVANT_28_12` | src/data/pieces.js:461, src/data/pieces.js:462 | Ancien prix : globalThis.__CRITIQUE_PRIX_AVANT_28_12 (ou l'ancienne règle, __CRIT_CONTACT_SEUL_28_12) |
| `__CROIX_ACCUEIL_AVANT` | src/main.js:45 | 26/12 : sans la ✕ de retour à l'accueil (Missions, Réglages, Entre amis, Boutique, Collection, Classement, compte) ni Échap sur Classement et compte |
| `__CUVE2` | src/cuve2.js:1, src/cuve2.js:9, src/cuve2.js:10 | La Cuve, version 2 (24/12, Louis : « rendre plus visuel le terrain en forme de bol »). Choisie par Louis le 24/12 : Cuve normale. Ancienne : ?cuve2=0 ou globalT |
| `__DECISION_POUCE_AVANT_28_12` | src/match.js:1257 | Ancien geste (vers la toupie la plus proche, au bout de 1 à 3 s) : globalThis.__DECISION_POUCE_AVANT_28_12 = true |
| `__DECOR_FLOTTANT` | src/ambiance3d.js:16 |  |
| `__DECOR_TERRAINS_V1` | src/decorTerrains.js:6, src/decorTerrains.js:19, src/decorTerrains.js:313, src/decorTerrains.js:314 | Ancien décor (formes simples de scene.js DECORS et ambiance3d.js BUREAUX) : en place, masqué ; globalThis.__DECOR_TERRAINS_V1 = true |
| `__DECOR_V1` | src/scene.js:409, src/scene.js:410, src/scene.js:758 | 17/12 : avec les objets Blender v2, le décor v1 (bois) et les formes de l'établi sont masqués |
| `__DEGATS_ACHAT_AVANT_29_12` | src/data/pieces.js:464, src/data/pieces.js:465, src/data/pieces.js:718 | 29/12 (docs/REGLAGE-29-12.md) : prix justes des nouvelles valeurs de Poids, Lames, Élan et Rotation (DEGATS_29_12, plus bas). Avant (1, 1, 1 et 3) : globalThis. |
| `__DEGATS_AVANT_21_12` | src/combat.js:41, src/combat.js:42, src/data/aide-stats.js:9, src/stats.js:532 | masse = masse ÷ MASSE_BASE, lames = lames du jeu (1 + bonus). Anciennes règles (degatsCoup, degatsCafardRotation) : globalThis.__DEGATS_AVANT_21_12 = true |
| `__DELAI_RECOMPENSE_RANG` | src/recompensesRang.js:114 |  |
| `__DIAMETRE_211_21_12` | src/data/pieces.js:698 | 21/12 (Louis, « moyenne », arène 0,55 m) : 2,11 → 1,5 (+0,7 cm par point) ; ancien : __DIAMETRE_211_21_12 |
| `__DIAMETRE_AVANT_21_12` | src/data/pieces.js:697, src/data/pieces.js:698, src/stats.js:281 | Placé APRÈS le budget des pièces : elles gardent leurs points. Ancien : globalThis.__DIAMETRE_AVANT_21_12 = true |
| `__DIAMETRE_SURFACE` | src/data/pieces.js:419, src/stats.js:199, src/stats.js:280, src/stats.js:281 | le même effet que la version « en surface » à 2 points (mesurée équilibrée contre les cafards). Essai en surface : globalThis.__DIAMETRE_SURFACE = true. |
| `__DISCORD_ACCUEIL_AVANT` | src/main.js:55 | 26/12 : ancien placement du bouton Discord de l'accueil (sur 🏅 au téléphone, 6 px sous JOUER sur PC) |
| `__DISCORD_LARGE_AVANT_31_12` | src/main.js:56 | 31/12 : ancien bouton Discord large au téléphone, par-dessus le nom du build |
| `__DIVISEUR_JUMELLE` | src/config.js:81 |  |
| `__DOUBLE_PASSE_AVANT` | src/physics.js:109, src/pouvoirsFx.js:58 |  |
| `__DUEL_ANCIEN` | src/bots.js:326, src/bots.js:339 | tests seulement : comparer avec l'ancien modèle |
| `__DUEL_BOTS_AVANT_27_12` | src/bots.js:304 | 27/12 : Coup de pouce 0,13 (mesuré : 5 / 10 / 20 points gagnent 55 / 55 / 57 % contre la toupie de départ, docs/EQUILIBRE-COUP-DE-POUCE.md) |
| `__DUEL_BOTS_AVANT_29_12` | src/bots.js:307, src/bots.js:308 |  |
| `__DUEL_BOTS_AVANT_30_12` | src/bots.js:307 |  |
| `__DUEL_FLUIDE_AVANT_31_12` | src/data/notes.js:73, src/lecture-duel.js:5, src/lecture-duel.js:7 | Ancienne lecture : globalThis.__DUEL_FLUIDE_AVANT_31_12 = true (l'hôte reprend aussi l'ancien envoi). |
| `__DUEL_HUD_AVANT` | src/main.js:147 |  |
| `__DUEL_PRECHARGE_AVANT` | src/topMesh.js:73 | 27/12 : true = ancien chargement du duel (shaders de l'écran VS et des toupies compilés d'un coup à l'ouverture, image figée) |
| `__DUEL_RESEAU_AVANT` | src/match.js:41 |  |
| `__ECART_RANG` | src/bots.js:68, src/bots.js:75 | essai : globalThis.__ECART_RANG (0 = bots tous au niveau du rang) |
| `__ECARTS` | src/config.js:24 |  |
| `__ECARTS_AVANT_29_12` | src/config.js:20, src/config.js:24 | defense : l'effet de l'Inertie sur les chocs, contre un gobelin comme contre une toupie, × defense (combat.js, partRecue) ; ni l'usure ni les murs. Avant : glob |
| `__ECARTS_AVANT_30_12` | src/config.js:22, src/data/notes.js:151, src/data/pieces.js:469 | de 17 stats recalés autour (REGLAGE_30_12, data/pieces.js). docs/GRAND-TABLEAU-30-12.md. TOUT le réglage d'avant, bots compris : globalThis.__ECARTS_AVANT_30_12 |
| `__EFFACER_PIECES_INCONNUES` | src/save.js:102, src/save.js:103 | (avant, elle était effacée, et la copie renvoyée en ligne la perdait). Ancien : globalThis.__EFFACER_PIECES_INCONNUES = true |
| `__EFFETS_UN_PAR_UN_AVANT` | src/data/notes.js:122, src/effetsGroupes.js:4, src/effetsGroupes.js:9 | Ancien rendu : globalThis.__EFFETS_UN_PAR_UN_AVANT = true avant le chargement. |
| `__EGALITE_03` | src/config.js:134 | s : deux toupies qui tombent à moins de 0,1 s d'écart = égalité (les deux joueurs perdent leurs vies). 18/12, décision de Louis : 0,3 → 0,1 (nul presque impossi |
| `__ELAN_AVANT_27_12` | src/data/pieces.js:77 | 27/12 (Louis : un point d'Élan doit donner plus d'élan qu'un point de Coup de pouce) : docs/REGLAGES-27-12.md. Ancien : globalThis.__ELAN_AVANT_27_12 = true |
| `__EMOJIS_SYSTEME` | src/icones.js:5, src/icones.js:54, src/socle-augmentes.js:51 | (option) ne peuvent pas afficher d'image : elles gardent l'emoji. Ancien affichage : globalThis.__EMOJIS_SYSTEME = true. |
| `__EMOTES_V1` | src/emotes.js:11, src/emotes.js:12, src/emotes.js:20, src/emotes.js:31 | 17/12 soir (Louis : 5 ou 6, ANIMÉES, simples) : les 6 de départ (dessins animés : outils/emotes/dessiner-emotes-animees.mjs). Ancienne liste fixe : globalThis._ |
| `__ENDURANCE_AVANT_26_12` | src/data/pieces.js:701, src/data/pieces.js:702 | les pièces gardent leurs points. docs/EQUILIBRE-ENDURANCE.md. Avant (0,0865) : globalThis.__ENDURANCE_AVANT_26_12 = true |
| `__EQUILIBRAGE_AVANT_28_12` | src/data/aide-stats.js:16, src/data/aide-stats.js:24, src/data/pieces.js:78, src/data/pieces.js:79 (+1) | 28/12 : prix × 3 (PRIX_PROPRE.amplification) |
| `__ESQUIVE_AVANT_28_12` | src/decisionPouce.js:14, src/decisionPouce.js:94 | Le second à jouer gagne aussi en esquivant : tant que l'autre a son geste, il garde le sien (sinon il se retrouve sans réponse). Avant : globalThis.__ESQUIVE_AV |
| `__ESSAI` | src/essais.js:29 |  |
| `__ESSAI_ACHATS_29_12` | src/essais.js:16, src/essais.js:17, src/essais.js:19 | puissance = Rotation ; 29/12 (Louis : « sans amélioration, juste avec les pièces ») : aucun achat, ni lui ni eux. Ancien : globalThis.__ESSAI_ACHATS_29_12 = tru |
| `__ESSAI_EGAL_29_12` | src/essais.js:12, src/essais.js:16, src/essais.js:17, src/essais.js:19 | plus égaux, tout le monde part avec le même argent en poche. Ancien essai à budget égal, pièces de départ : globalThis.__ESSAI_EGAL_29_12 = true |
| `__etatMusique` | src/audio.js:307 |  |
| `__ETINCELLES_AVANT` | src/match.js:387, src/match.js:396, src/match.js:858, src/match.js:1171 |  |
| `__FACTICE_CLASSE_SANS_VERROU` | src/classeFactice.js:14, src/classeFactice.js:165 | au même instant pouvaient perdre un envoi (partie jamais tranchée). Ancien : globalThis.__FACTICE_CLASSE_SANS_VERROU. |
| `__FEU_AVANT_26_12` | src/bots.js:291, src/data/aide-stats.js:32, src/data/aide-stats.js:107, src/data/pieces.js:708 (+11) | qui se suivent = un passage. Ancienne règle (force × Feu × Lames, additionnée flamme par flamme) : globalThis.__FEU_AVANT_26_12 = true |
| `__FEU_FIXE_26_12` | src/data/aide-stats.js:33, src/data/aide-stats.js:107, src/data/pieces.js:708, src/physics.js:393 (+6) | que la durée ; 1 passage = 1 × les dégâts (2 passages au même endroit = 2 ×). Dégâts fixes : globalThis.__FEU_FIXE_26_12 = true |
| `__FEU_FORT_27_12` | src/data/pieces.js:712, src/stats.js:224, src/stats.js:226 | 27/12, FEU DOUX (docs/GRANDE-PASSE-27-12.md) : 0,06 contre une toupie (avant : 0,11), et 1 point = 0,16 s (0,12, pieces.js) : 49 % de duels à 10 points (38), 66 |
| `__FEU_PRIX_AVANT_28_12` | src/data/notes.js:270, src/data/pieces.js:463, src/data/pieces.js:468 | 28/12 : PRIX_PROPRE.feu 2 → 2,6 (docs/FEU-PRIX.md), valeur du point inchangée ; globalThis.__FEU_PRIX_AVANT_28_12 = ancien prix |
| `__FICHE_PIECE_AVANT` | src/inspecteur.js:73, src/stats.js:459, src/stats.js:460, src/stats.js:476 (+4) | 21/12 (Louis : « bien mettre les informations dans le jeu ») : fiche d'une pièce (inspection). Ancien affichage : globalThis.__FICHE_PIECE_AVANT |
| `__fil` | src/ouverture-niche.js:100 |  |
| `__FLAIR` | src/physics.js:529, src/physics.js:530 | 20/12 (Louis : seulement des déplacements aléatoires, la danse) : Flair retiré ; il revient avec globalThis.__FLAIR = true |
| `__FORMES_AVANT_EMBOITEMENT` | src/piecesUniques.js:8, src/piecesUniques.js:9, src/topMesh.js:15, src/topMesh.js:16 | 18/12 (étape 3) : formes ramenées dans leur gabarit d'emboîtement ; anciennes formes : globalThis.__FORMES_AVANT_EMBOITEMENT = true |
| `__FUSION_RANG_SANS_BOITE` | src/progression.js:76 |  |
| `__fusionEnJeu` | src/comptes.js:275 | 27/12 : cadeaux gardés aussi dans le jeu ouvert (main.js) |
| `__fxRecus` | src/match.js:954 | compteur pour les tests (effets vus par l'invité) |
| `__GESTE_DUEL_AVANT_28_12` | src/decisionPouce.js:14, src/decisionPouce.js:85 | Avant (surprise 0,35 s, sans patience) : globalThis.__GESTE_DUEL_AVANT_28_12. Mesures : docs/DECISION-POUCE.md. |
| `__GLISSANTES_AVANT_27_12` | src/data/pieces.js:80, src/data/pieces.js:329 | deuxième stat paie le reste (−1,41). Savonnette : Diamètre et pas Élan, dont les malus sont déjà au plafond commun. Ancien : globalThis.__GLISSANTES_AVANT_27_12 |
| `__GLISSE_AVANT_18_12` | src/data/pieces.js:682, src/data/pieces.js:683, src/stats.js:206 | pièces : elles gardent leurs points (leur effet de Glisse est ÷ 3,8). Ancien (base et POINT) : globalThis.__GLISSE_AVANT_18_12 = true |
| `__GLISSE_AVANT_26_12` | src/data/pieces.js:683, src/data/pieces.js:685 | 0 % de perte à 30 points au lieu de 15. Base (33 %/s) et prix inchangés. Mesure : docs/EQUILIBRE-GLISSE.md. Ancien : globalThis.__GLISSE_AVANT_26_12 = true |
| `__GLISSE_BASE_50` | src/data/aide-stats.js:23, src/stats.js:206 | 20/12 (Louis) : % de la vitesse ACTUELLE, ne s'arrête jamais ; chiffres de la base 50 %/s (18/12) |
| `__GLISSE_LINEAIRE_19_12` | src/combat.js:20, src/combat.js:22, src/data/aide-stats.js:23 | Taux 10 %/s : 100 → 90 → 81. Négatif : la vitesse monte en proportion, jusqu'au plafond. Perte fixe du 19/12 : globalThis.__GLISSE_LINEAIRE_19_12 |
| `__GLISSE_PLANCHER_0` | src/config.js:53, src/config.js:83, src/data/aide-stats.js:23, src/data/aide-stats.js:75 (+1) | Ancien comportement (Glisse bloquée à 0 % de perte) : globalThis.__GLISSE_PLANCHER_0 = true |
| `__GOBELIN_DORE_TEINTE` | src/bugs.js:69, src/bugs.js:111, src/bugs.js:150 | Ancien doré (texture teintée en or) : globalThis.__GOBELIN_DORE_TEINTE |
| `__GOBELIN_TAILLE_1` | src/bugs.js:39, src/bugs.js:40 | 24/12 : dessin ×1,15 (Louis : « un tout petit peu plus visuel ») ; collision inchangée ; ancienne taille : globalThis.__GOBELIN_TAILLE_1 |
| `__GOBELIN_TEINTE_FORTE` | src/bugs.js:108, src/bugs.js:110 | 24/12 soir : teinte d'espèce adoucie de moitié vers le blanc (elle multiplie la texture et ternissait la peau verte) ; ancienne : globalThis.__GOBELIN_TEINTE_FO |
| `__GOBELIN_UN_MODELE` | src/bugs.js:53, src/bugs.js:58 | Ancien rendu (le voleur teinté pour toutes les espèces) : globalThis.__GOBELIN_UN_MODELE = true |
| `__GOBELIN_V1` | src/bugs.js:37, src/bugs.js:38 | Ancien modèle : globalThis.__GOBELIN_V1 = true (gobelin-voleur.glb, décalage 0,36) |
| `__GOBELINS_EN_PAUSE` | src/match.js:454 |  |
| `__GOBELINS_ESSAI` | src/bugs.js:20, src/bugs.js:24 | interrupteur : globalThis.__CAFARDS_DESSIN = true. Ancien réglage d'essai (éteint par défaut) : globalThis.__GOBELINS_ESSAI = true |
| `__GROS_GOBELINS_AVANT_27_12` | src/data/cafards.js:7, src/data/cafards.js:8 | espèces est divisé par deux : gros, blindé, coureur ×2 → ×1,5 ; piégeur ×3 → ×2 (docs/ARGENT-GOBELINS.md). Ancien : globalThis.__GROS_GOBELINS_AVANT_27_12 = tru |
| `__HALO_LARGE` | src/physics.js:100, src/physics.js:101 | (0,040 → 0,046, avant 0,043 → 0,058). Ancien : globalThis.__HALO_LARGE = true |
| `__HAUSSE_PRIME_ROUND` | src/config.js:62 | 19/12 : argent des cafards × 1,1 à chaque étape (CAFARDS.primeEtape) — remplacé le soir même par le logarithme, ci-dessous |
| `__HYDRE_AVANT_19_12` | src/augmentes.js:76, src/augmentes.js:77, src/stats.js:167, src/stats.js:170 | 1 − 2 × 0,61 de tr/min). Ancien : globalThis.__HYDRE_AVANT_19_12 = true |
| `__ICONES_MAISON` | src/icones.js:8, src/icones.js:9, src/socle-augmentes.js:52 | (licence MIT, SVG en dégradés), mêmes codes que nos dessins → assets/icones-fluent. Nos dessins : globalThis.__ICONES_MAISON = true. |
| `__ICONES_MENU_EMOJI` | src/main.js:312, src/main.js:313 | de menu, à la place des emojis. Anciens emojis : globalThis.__ICONES_MENU_EMOJI = true |
| `__ICONES_STATS_EMOJI` | src/ui.js:205, src/ui.js:208 | Seulement dans la liste des stats (ailleurs, ces emojis ont d'autres sens). Anciens emojis : globalThis.__ICONES_STATS_EMOJI = true |
| `__ICONES_UI_FLUENT` | src/icones.js:12, src/icones.js:13 | pour ces emojis-là, partout dans le jeu. Anciennes (Fluent) : globalThis.__ICONES_UI_FLUENT = true. |
| `__INERTIE_DIVISE` | src/combat.js:51, src/combat.js:52 | 31/12, ESSAI ÉTEINT, à décider par Louis (docs/UNE-STAT-31-12.md) : globalThis.__INERTIE_DIVISE = k → coup ÷ (1 + k × Inertie), chaque achat ajoute le même pas  |
| `__INERTIE_PRIX_AVANT_29_12` | src/data/pieces.js:467, src/data/pieces.js:468 | 29/12 (docs/MEMES-STATS-29-12.md) : Inertie × 1 → × 1,8, même remède : avec ses pièces elle finissait première 79 % du temps. Avant : globalThis.__INERTIE_PRIX_ |
| `__INFLATION` | src/data/boutique.js:38, src/data/boutique.js:39 | 17/12 soir (Louis : « enlève tout de suite l'inflation, c'est nul ») : 0 (avant : 0,02, chaque achat rendait tout 2 % plus cher). Pour la remettre : globalThis. |
| `__INFO_INTERETS_AVANT` | src/ui.js:37 |  |
| `__INSTALLER_AVANT` | src/installer.js:5, src/installer.js:8 | Ancien comportement (bouton plein écran simple, pas de tutoriel) : globalThis.__INSTALLER_AVANT |
| `__INTERETS_LOG` | src/stats.js:59, src/stats.js:60 | 17/12 soir (Louis) : « intérêts linéaires, aucun adoucissement caché » : argent gardé × taux. Ancienne courbe logarithmique : globalThis.__INTERETS_LOG = true. |
| `__INTERETS_SANS_PLAFOND` | src/stats.js:54, src/stats.js:61, src/stats.js:62 | globalThis.__INTERETS_SANS_PLAFOND = true : ancien calcul (8/12, option A). |
| `__JUMELLE_MALUS` | src/config.js:82, src/data/augmentes.js:81 | 19/12 (Louis) : + toutes les stats ÷ DIVISEUR_JUMELLE (config.js) ; sans diviseur : globalThis.__JUMELLE_SANS_DIVISEUR // 19/12 (Louis : « retire le malus de la |
| `__JUMELLE_SANS_DIVISEUR` | src/config.js:77, src/config.js:82, src/data/augmentes.js:81 | Comportement d'avant (Jumelle sans aucun malus) : globalThis.__JUMELLE_SANS_DIVISEUR = true |
| `__LAMES_57` | src/data/pieces.js:422, src/data/pieces.js:423 | 17/12 soir (Louis : « je ne t'ai pas parlé des Lames, remets-les à 1,9 % ») : ANNULÉ, Lames revient à 0,668 (+1,9 % par point). L'essai à 2,0 : globalThis.__LAM |
| `__LAMES_PRIX_AVANT_31_12` | src/data/notes.js:37, src/data/pieces.js:490, src/data/pieces.js:491 | docs/LAMES-31-12.md ; avant : globalThis.__LAMES_PRIX_AVANT_31_12 et globalThis.__ACHATS_ENTIERS_AVANT_31_12 |
| `__LAMES_ZERO_AVANT_28_12` | src/data/aide-stats.js:36, src/data/notes.js:277, src/physics.js:490, src/stats.js:550 (+1) | 28/12 (Louis) : src/physics.js, ouvertureLames ; globalThis.__LAMES_ZERO_AVANT_28_12 = ancien jeu |
| `__LANCEUR_ORIENTATION_AVANT` | src/launcher.js:13 |  |
| `__LASER_AVANT` | src/physics.js:391, src/physics.js:411, src/pouvoirsFx.js:52 |  |
| `__LASER_PRIX_AVANT_28_12` | src/data/pieces.js:457, src/data/pieces.js:468 | 28/12 (docs/ABUS-28-12.md) : Laser × 3, contre l'abus Prisme miroir + Pointe de cristal (place 1,15 → 2,94). Ancien prix : globalThis.__LASER_PRIX_AVANT_28_12 = |
| `__LASER_SANS_LAMES_DUEL` | src/bots.js:291, src/data/aide-stats.js:106, src/physics.js:383 | 27/12 (Louis : « comme les gobelins ») : en duel aussi, + part fixe des Lames ; ancien : globalThis.__LASER_SANS_LAMES_DUEL = true |
| `__LOT_RARE_ACHATS` | src/data/boutique.js:125, src/data/boutique.js:126 | (avant, depuis le matin : ×1,5 / ×2 / ×3 achats). Ancien : globalThis.__LOT_RARE_ACHATS = true. |
| `__MARCHE_SANS_DECOUVERTE` | src/marcheNoir.js:25, src/marcheNoir.js:34 | Une pièce déjà achetée aujourd'hui est découverte d'office. globalThis.__MARCHE_SANS_DECOUVERTE : tout est découvert (comme avant). |
| `__MASSE_20` | src/config.js:9, src/config.js:10 | toupie de base. Tous les calculs utilisent poids ÷ MASSE_BASE : l'équilibrage ne change pas. Ancien : globalThis.__MASSE_20 = true (20 g). |
| `__MATHS_17_12_NON` | src/data/pieces.js:431, src/data/pieces.js:432 | Chance de la boutique 4,62 → 2 (100 % de Chance = 15 points au lieu de 6,5 : très improbable). Ancien : globalThis.__MATHS_17_12_NON = true |
| `__MDP_SANS_VOIR` | src/comptes.js:341, src/comptes.js:352 | (le navigateur ne propose d'enregistrer qu'un champ de type password). Ancien : globalThis.__MDP_SANS_VOIR = true. |
| `__MES_CARTONS_AVANT_02_01` | src/data/notes.js:20, src/mesCartons.js:4, src/mesCartons.js:6 | src/mesCartons.js |
| `__MISSION_AMI_AVANT_26_12` | src/missions.js:77, src/missions.js:78 | le mélange ne change pas (seule cette mission est remplacée par la suivante du tirage). Avec elle : globalThis.__MISSION_AMI_AVANT_26_12 = true |
| `__MISSIONS_PARFAIT_AVANT_27_12` | src/missions.js:41, src/missions.js:42 | (AVANT_PARFAIT). Ancien : globalThis.__MISSIONS_PARFAIT_AVANT_27_12 = true |
| `__MIX_BUREAUX_AVANT` | src/audio.js:779, src/audio.js:1068 |  |
| `__MODE_BOTS_AVANT` | src/progression.js:5, src/progression.js:7 | Récompenses, missions et succès : ceux de la partie normale ; jamais de points de rang. Ancien accueil : globalThis.__MODE_BOTS_AVANT. |
| `__MONNAIE_SANS_CORRECTION` | src/save.js:25, src/save.js:26 | Retour en arrière : globalThis.__MONNAIE_SANS_CORRECTION = true (plus de correction, l'ancien montant est rendu, marqueur retiré). |
| `__MONTAGE_7_AVANT` | src/topMesh.js:63 |  |
| `__MOT_DEV_AVANT` | src/comptes.js:537, src/comptes.js:560 | essais (service factice). Ancien comportement (pas de bouton) : globalThis.__MOT_DEV_AVANT = true. |
| `__MULTI_AVANT_29_12` | src/data/augmentes.js:26, src/data/augmentes.js:92, src/data/boutique.js:11, src/data/boutique.js:12 (+1) | 29/12 (Louis) : le Multi-lancer se paie toujours plein tarif |
| `__MULTIPLICATIONS_27_12` | src/augmentes.js:15, src/bots.js:322, src/data/aide-stats.js:38, src/data/aide-stats.js:39 (+17) | globalThis.__MULTIPLICATIONS_27_12 = true // ancien jeu : améliorations en × et ÷ au lieu de valeurs fixes (+X), voir docs/VALEURS-FIXES.md |
| `__MUSIQUE_ACCUEIL_AVANT` | src/audio.js:635, src/audio.js:636 | 26/12 (Louis : « refaire un peu la musique de l'accueil […] un peu plus agréable, un peu plus douce ») : nouveau morceau d'accueil. Ancien : globalThis.__MUSIQU |
| `__MUSIQUE_AVANT` | src/audio.js:624 |  |
| `__MUSIQUE_BACH` | src/audio.js:633, src/audio.js:637, src/audio.js:662, src/audio.js:677 (+1) | 5 minutes, composées par outils/musique/composer.mjs (page d'écoute : ecoute-musique.html). Anciennes (Bach) : globalThis.__MUSIQUE_BACH = true. |
| `__MUSIQUE_SANS_BOUTIQUE` | src/main.js:893, src/main.js:894 | la reprise du jeu, l'entrée dans une partie et la sortie restent immédiates. Ancien : globalThis.__MUSIQUE_SANS_BOUTIQUE = true. |
| `__MUSIQUE_SYNTH` | src/audio.js:590, src/audio.js:598 | Paramètres, bouton musique et baisse pendant les jingles marchent pareil. Musique synthétisée v2 : globalThis.__MUSIQUE_SYNTH = true. |
| `__MUSIQUE_UNIQUE` | src/audio.js:289, src/audio.js:290 | globalThis.__MUSIQUE_UNIQUE = true. |
| `__MUSIQUE_V1` | src/audio.js:309, src/audio.js:383, src/audio.js:585, src/audio.js:598 | petites variations (avant : notes tirées au hasard à chaque temps). Ancienne musique : globalThis.__MUSIQUE_V1 = true. |
| `__nanInfo` | src/physics.js:775 |  |
| `__NID_05_20_12` | src/data/pieces.js:694, src/data/pieces.js:695 | affichait +0 cafard). POINT.nid reste à 1. Le 0,5 revient avec globalThis.__NID_05_20_12 = true |
| `__NID_AVANT_29_12` | src/config.js:28, src/config.js:29 | (PRIX_PROPRE.nid = 2, data/pieces.js) : le malus de Nid d'une pièce retire deux fois moins de gobelins pour les mêmes bonus. Avant : globalThis.__NID_AVANT_29_1 |
| `__NID_CHANCE_AVANT_31_12` | src/data/notes.js:55, src/data/pieces.js:494, src/data/pieces.js:495 | avant : globalThis.__NID_CHANCE_AVANT_31_12 |
| `__NID_PLANCHER` | src/stats.js:324 | 17/12 soir (Louis) : plus de plancher à −9 (ancien : globalThis.__NID_PLANCHER = true) // 9/12 : au DEMI-cafard près (vers 0) : 0,5 = +1 cafard un lancer sur de |
| `__NOTIF_ADRESSE` | src/notifications.js:25 |  |
| `__NOTIFS_INSTALLE_SEULEMENT` | src/data/notes.js:225, src/notifications.js:15, src/notifications.js:16, src/notifications.js:195 | 29/12 (Louis) : src/notifications.js ; globalThis.__NOTIFS_INSTALLE_SEULEMENT = ancien bandeau |
| `__OMBRE_ATELIER_AVANT_01_01` | src/scene.js:575 |  |
| `__OMBRES_CHAQUE_IMAGE_AVANT` | src/scene.js:108, src/scene.js:111 | Ancien fonctionnement : globalThis.__OMBRES_CHAQUE_IMAGE_AVANT = true |
| `__ouvrirSocle` | src/socle-augmentes.js:189 | tests |
| `__PALIERS_AVANT_26_12` | src/config.js:148, src/config.js:150, src/config.js:153 | cinq paliers seulement, ×2,55 à partir de l'étape 6. Avant (huit paliers, ×2,81 à l'étape 9) : globalThis.__PALIERS_AVANT_26_12 = true |
| `__PALIERS_PRIME` | src/config.js:148 |  |
| `__PARFAIT_25_AVANT_29_12` | src/config.js:75, src/data/aide-stats.js:37, src/data/aide-stats.js:49, src/data/aide-stats.js:80 (+3) | 29/12 (Louis) : COMBAT.FACTEUR_PARFAIT 1,25 → 1,1 ; globalThis.__PARFAIT_25_AVANT_29_12 = ancien jeu |
| `__PARFAIT_AVANT_27_12` | src/config.js:72, src/config.js:73, src/data/boutique.js:53 | Ancien (10 %, malus entiers, prix commun, bots) : globalThis.__PARFAIT_AVANT_27_12 = true |
| `__partieTrouveeSons` | src/partieTrouvee.js:26 | compteur lu par l'essai d'écran |
| `__PASSE_AVANT_27_12` | src/data/pieces.js:711, src/stats.js:226 | et Blocage (0,662), et on baisse le Diamètre contre les gobelins (1,5). Posé après le budget : les pièces gardent leurs points. Avant : globalThis.__PASSE_AVANT |
| `__PASTILLE_MISSIONS_AVANT_28_12` | src/missions.js:136, src/missions.js:137 | prendre elle-même (elle compte pour la boîte du mois) : pas de pastille. Ancien compte : globalThis.__PASTILLE_MISSIONS_AVANT_28_12 = true |
| `__PATTES_CAFARDS_INSTANCIEES` | src/bugs.js:182 |  |
| `__PENTE_GLOBALE` | src/data/pieces.js:43 | 7/12 (Louis : retour à ×3 par rapport à 0,19 ; le ×2,5 = 0,475 du 6/12 était trop faible). VALEUR_STATS encore mesurées à 0,475 : à remesurer (session Cloud) |
| `__PERF_SOLO_AVANT` | src/fx.js:48, src/fx.js:93, src/scene.js:500, src/scene.js:501 (+2) |  |
| `__PERTE_MIN_ESSAI` | src/config.js:109, src/essais.js:80 | 5/12 (Louis) : X % de vie restante au gagnant = X PV, × 2 à partir de l'étape 6 ; 7/12 (Louis) : minimum 5 PV remis |
| `__PIECES_AVANT_21_12` | src/data/pieces.js:512 |  |
| `__PIECES_AVANT_27_12` | src/lanceurMesh.js:64, src/topMesh.js:24 | 27/12 : l'ancien engrenage conique (dents droites) |
| `__PIECES_AVANT_31_12` | src/data/notes.js:132, src/data/pieces.js:481, src/data/pieces.js:482 | docs/PIECES-X25-31-12.md ; avant : globalThis.__PIECES_AVANT_31_12 |
| `__PIECES_FORCE_AVANT_28_12` | src/data/pieces.js:507, src/data/pieces.js:512 | 28/12 (Louis : « peut-être ajouter un peu de bonus et un peu de malus sur chaque pièce ») : 1,6 → 2 (+25 % de bonus et de malus, toutes les pièces). Ancien : gl |
| `__PIECES_FORCE_AVANT_29_12` | src/data/pieces.js:509, src/data/pieces.js:510 | 29/12 (Louis : « je pense qu'on peut les rendre encore plus puissantes ») : + 25 % de bonus ET de malus (2,452 → 3,065). Avant : globalThis.__PIECES_FORCE_AVANT |
| `__PIECES_PLANCHER_AVANT_29_12` | src/data/pieces.js:515, src/data/pieces.js:516, src/stats.js:403 | bornées (bornerPhysique, src/stats.js), jamais les points. Rabot d'avant (le pire assemblage garde 1 % de chaque stat) : globalThis.__PIECES_PLANCHER_AVANT_29_1 |
| `__PIECES_SANS_PRIX_27_12` | src/data/pieces.js:522, src/data/pieces.js:523 | Ancien (15/12 : un point vaut un point pour toutes les stats) : globalThis.__PIECES_SANS_PRIX_27_12 = true |
| `__PIEGE_ANCIEN` | src/bugs.js:384, src/bugs.js:385 | Anciennes valeurs et ancien dessin (toile grise, posée tout de suite) : globalThis.__PIEGE_ANCIEN = true |
| `__PIEGES_AVANT_26_12` | src/data/aide-stats.js:105, src/data/cafards.js:24, src/physics.js:298, src/physics.js:299 | Pièges des gobelins : même formule, force 1. Avant (frein continu, la toupie s'arrêtait dedans) : globalThis.__PIEGES_AVANT_26_12 = true |
| `__PIEGEUR_ANNEAU_AVANT` | src/bugs.js:54 | 26/12 (Louis) : piège replié accroché à sa dossière ; ancien anneau ouvert : globalThis.__PIEGEUR_ANNEAU_AVANT = true |
| `__PIEGEUR_VERT_AVANT` | src/bugs.js:62, src/bugs.js:84, src/bugs.js:116 | préparée ici : pas d'à-coup au premier piégeur |
| `__PLACES_FIN_AVANT` | src/match.js:623 |  |
| `__PLANCHER_1PC` | src/stats.js:154 | 17/12 soir (Louis) : plus de plancher à 1 % (ancien : globalThis.__PLANCHER_1PC = true) |
| `__PLANCHER_ROTATION` | src/stats.js:169, src/stats.js:170 | Remettre le plancher de 1 % : globalThis.__PLANCHER_ROTATION = true |
| `__POINT` | src/data/pieces.js:504, src/data/pieces.js:708, src/data/pieces.js:713, src/data/pieces.js:716 (+5) | tests seulement (tournoi : POINT='{"inertie":0.2}'), comme __PENTE_GLOBALE |
| `__POUCE_AVANT_27_12` | src/bots.js:121, src/bots.js:292, src/coupDePouce.js:14, src/coupDePouce.js:38 (+15) | 27/12 nuit : prolongée (POINT.pouce 4,5), étapes 2 et 6 |
| `__POUCE_AVANT_ELAN_28_12` | src/data/pieces.js:459, src/data/pieces.js:587 | Ancien (version en ligne 9689702) : globalThis.__POUCE_AVANT_ELAN_28_12 = true |
| `__POUCE_AVANT_RENFORT` | src/bots.js:121, src/data/pieces.js:442, src/data/pieces.js:445 | 27/12 nuit : prolongée (POINT.pouce 4,5), étapes 2 et 6 |
| `__POUCE_ELAN_LANCER_27_12` | src/data/aide-stats.js:47, src/data/aide-stats.js:80, src/stats.js:18, src/stats.js:19 (+1) | Coup de pouce calculé sur l'élan du LANCER, donc renforcé par l'Élan et le parfait (avant le 27/12 au soir) : globalThis.__POUCE_ELAN_LANCER_27_12 = true |
| `__POUVOIRS_ANCIENS` | src/stats.js:251 | (ancien : base dès > 0) |
| `__POUVOIRS_AVANT_29_12` | src/config.js:38, src/config.js:39 | Seulement avec les réglages du 29/12. Avant : globalThis.__POUVOIRS_AVANT_29_12 = true |
| `__PRIME_ETAPE` | src/config.js:174, src/config.js:179 | 17/12 soir (Louis) : « un cafard de base qui donne 1 gold en donne 1 à la vague 30 » : plus de hausse de l'argent par étape (l'argent monte avec les espèces plu |
| `__PRIME_EXPONENTIELLE` | src/config.js:64, src/config.js:179, src/data/aide-stats.js:52, src/stats.js:546 (+1) | ×1,1 cumulé : globalThis.__PRIME_EXPONENTIELLE = true ; 1 partout : globalThis.__PRIME_FIXE_17_12 = true |
| `__PRIME_FIXE_17_12` | src/config.js:64, src/config.js:176, src/config.js:179, src/data/aide-stats.js:52 (+2) | ×1,1 cumulé : globalThis.__PRIME_EXPONENTIELLE = true ; 1 partout : globalThis.__PRIME_FIXE_17_12 = true |
| `__PRIME_LOG_20_12` | src/config.js:178, src/config.js:179, src/data/aide-stats.js:52, src/stats.js:546 | le k-ième duel. Un duel clôt chaque étape (PARTIE.cycle) : avant l'étape e, e − 1 duels ont été joués (joueur et bots). Ancien (logarithme) : globalThis.__PRIME |
| `__PRIME_LOG_A` | src/config.js:65 |  |
| `__PRIX_PROPRE` | src/data/pieces.js:501 | essais seulement, comme __POINT |
| `__PRIX_STAT` | src/data/boutique.js:51, src/data/boutique.js:58 | on règle la valeur du point dans la table POINT (src/data/pieces.js), pas le prix. PRIX_STAT ne sert plus (essai : globalThis.__PRIX_STAT = true). |
| `__PRIX_STAT_UNIQUE` | src/data/boutique.js:48 | (le point garde le même effet partout, pièces comprises). Avant : 1 pour toutes. Ancien comportement : globalThis.__PRIX_STAT_UNIQUE = true. |
| `__PROBA_EXP` | src/stats.js:177, src/stats.js:178 | extrêmes vient du prix (inflation) et de la valeur d'un point, pas de la formule. Essai 1 − e^(−x) : globalThis.__PROBA_EXP = true. |
| `__PSEUDO_LIBRE_AVANT` | src/main.js:1396, src/main.js:1397 | Ancien (champ libre, save.pseudo) : globalThis.__PSEUDO_LIBRE_AVANT = true. |
| `__PV_MOYENNE` | src/data/aide-stats.js:98, src/main.js:1022, src/main.js:1088, src/main.js:1089 (+3) | 20/12 : ÷ √(toupies lancées), tombées = 0 % |
| `__QUALITE_AVANT` | src/parametres.js:48, src/parametres.js:53, src/parametres.js:63 | Ancien fonctionnement (elle ne faisait que baisser) : globalThis.__QUALITE_AVANT = true |
| `__RANG_ACCUEIL_AVANT` | src/ui.js:1047, src/ui.js:1048 | Remplace la ligne du rang (ancienne interface) et le rang sous le nom du build (vitrine). Ancien affichage : globalThis.__RANG_ACCUEIL_AVANT |
| `__RARETE_POIDS` | src/config.js:209, src/config.js:210, src/data/pieces.js:428 | src/data/pieces.js), qui s'applique aussi aux pièces. Ancien modèle (poids qui grossissent) : globalThis.__RARETE_POIDS = true. |
| `__REACTEURS` | src/data/pieces.js:199 |  |
| `__RECHERCHE_AVANT` | src/classe.js:13, src/classe.js:24, src/classeFactice.js:94, src/classeFactice.js:95 (+6) | pas de file normale) : globalThis.__RECHERCHE_AVANT = true. |
| `__RECOMPENSES_AVANT_26_12` | src/data/succes.js:27, src/missions.js:35, src/progression.js:22 | 26/12 récompenses selon l'effort ; ancien dosage (fin de partie 80…10, 1 boîte par succès, missions 10/20/20 + 1 pièce) : globalThis.__RECOMPENSES_AVANT_26_12 = |
| `__REGLAGE_17_12` | src/config.js:154 | réglables par les tests |
| `__REGLAGE_POUCE` | src/decisionPouce.js:14 |  |
| `__RENDU_AVANT_FLUIDITE` | src/scene.js:19 |  |
| `__REVENU_MANCHE` | src/config.js:244 | 💰 donnés à chaque fin de manche ; 17/12 soir (Louis) : supprimé (avant : 2 → globalThis.__REVENU_MANCHE = true) |
| `__RONRON_V1` | src/audio.js:237, src/audio.js:1042 |  |
| `__ROTATION_AVANT_25_12` | src/bots.js:115, src/data/pieces.js:440, src/data/pieces.js:441 | Ancien réglage (POINT, pièces et poids des tours dans le modèle de gobelins des bots) : globalThis.__ROTATION_AVANT_25_12 = true |
| `__ROTATION_JAUGE_AVANT_29_12` | src/data/aide-stats.js:45, src/data/aide-stats.js:49, src/data/aide-stats.js:80, src/data/notes.js:247 (+2) | 29/12 (Louis) : src/physics.js, partJauge ; src/launcher.js, trait ; globalThis.__ROTATION_JAUGE_AVANT_29_12 = ancienne rotation |
| `__SANS_ACCEPTER_30_12` | src/classe.js:31, src/classe.js:32, src/data/notes.js:187 | Avant : globalThis.__SANS_ACCEPTER_30_12 = true |
| `__SANS_ACTUALISATION` | src/actualisation.js:4 |  |
| `__SANS_AMIS_28_12` | src/amis.js:9, src/classe.js:129, src/classe.js:133, src/data/pseudos.js:65 (+2) | globalThis.__SANS_AMIS_28_12 = true : pas d'amis (ni écran, ni invitation), noms en double et pseudos comme avant |
| `__SANS_AMPLIFICATION` | src/physics.js:171, src/stats.js:112, src/stats.js:113, src/stats.js:312 | + s.amplification de dégâts, puis la charge est vidée. Rend le bonus du coup. Sans la stat : globalThis.__SANS_AMPLIFICATION (stats.js) |
| `__SANS_ANTI_TRAVERSEE` | src/physics.js:793, src/physics.js:971 | 27/12 : sans l'anti-traversée (ancien) : globalThis.__SANS_ANTI_TRAVERSEE = true |
| `__SANS_ANTI_TRAVERSEE_GOBELINS` | src/physics.js:485, src/physics.js:676 | un contact : on la ramène au point de contact, le long de son trajet du pas. Ancien : globalThis.__SANS_ANTI_TRAVERSEE_GOBELINS = true |
| `__SANS_AVIS_CARTE` | src/carte-graphique.js:2, src/carte-graphique.js:11 | le jeu le dit UNE fois, avec la marche à suivre. Rien ne s'affiche sur un appareil normal. Coupé : globalThis.__SANS_AVIS_CARTE = true |
| `__SANS_BOUTON_VUE` | src/main.js:1032 |  |
| `__SANS_CADEAU_LIEN` | src/cadeaux.js:4, src/cadeaux.js:38, src/cadeaux.js:52, src/comptes.js:192 (+2) | Ancien comportement (lien ignoré) : globalThis.__SANS_CADEAU_LIEN = true |
| `__SANS_CHAT_DEFI_30_12` | src/communaute.js:384, src/data/notes.js:191 |  |
| `__SANS_CHOIX_BUILD_31_12` | src/choixBuild.js:3, src/data/notes.js:81, src/multi.js:353, src/multi.js:354 | Tant que tous n'ont pas validé, on peut changer d'avis. Temps écoulé : le build équipé part. Ancien fonctionnement : globalThis.__SANS_CHOIX_BUILD_31_12 = true |
| `__SANS_COMPTEUR_26_12` | src/main.js:9, src/main.js:569, src/main.js:704, src/match.js:778 (+1) | 26/12 (Louis : « Oui, tu peux mettre le compteur en ligne », 25/12) : compteur anonyme de joueurs, src/compteur.js. Sans compteur : globalThis.__SANS_COMPTEUR_2 |
| `__SANS_CONCOURS` | src/concours.js:8, src/concours.js:18, src/concours.js:38, src/concours.js:49 | Sans le bouton, la fenêtre, la date ni la phrase : globalThis.__SANS_CONCOURS |
| `__SANS_COUP_DE_POUCE` | src/coupDePouce.js:5, src/match.js:1214, src/match.js:1223, src/match.js:1230 (+6) | 26/12 : sans le Coup de pouce (ni geste, ni stat, ni bots, ni modèle des simulations) : globalThis.__SANS_COUP_DE_POUCE = true. |
| `__SANS_DEGATS_GOBELINS` | src/data/notes.js:195, src/match.js:928, src/match.js:931 | affiche ses dégâts sous le gobelin (l'argent du gobelin écrasé reste au-dessus). Avant (« 💥 CRITIQUE » seul) : globalThis.__SANS_DEGATS_GOBELINS = true |
| `__SANS_DOUBLE_POUCE` | src/data/notes.js:142, src/data/pieces.js:196, src/data/pieces.js:198, src/stats.js:323 | les pousser à aller vers les autres ») : effets FIXES (pieceFixe), réglés en vraie physique, docs/COURONNE-REACTEURS.md. Sans : globalThis.__SANS_DOUBLE_POUCE = |
| `__SANS_ESSAIS_29_12` | src/essais.js:3 | limité aux fichiers du jeu. Ici : les préparations, la partie et le bilan. Interrupteur : globalThis.__SANS_ESSAIS_29_12 = true |
| `__SANS_FOND_31_12` | src/audio.js:1214, src/data/notes.js:89, src/horlogeFond.js:4, src/horlogeFond.js:7 | reprise : le son met un instant à repartir |
| `__SANS_GOBELINS` | src/bugs.js:276 |  |
| `__SANS_GROUPES_31_12` | src/data/notes.js:18, src/groupes.js:4, src/groupes.js:10 | Serveur sans ce SQL : un seul essai refusé par visite, puis tout comme avant, rien à l'écran. Tout couper : globalThis.__SANS_GROUPES_31_12 = true. |
| `__SANS_INSTALLER_ACCUEIL` | src/installer.js:126, src/installer.js:128 | Un clic ouvre la demande d'installation de Chrome / Edge ; sinon les étapes, dans les Paramètres. Sans lui : globalThis.__SANS_INSTALLER_ACCUEIL = true |
| `__SANS_LAMES_DEPLOYABLES` | src/physics.js:497, src/physics.js:664, src/physics.js:895, src/stats.js:108 (+1) | Ancien jeu sans elles : globalThis.__SANS_LAMES_DEPLOYABLES = true |
| `__SANS_LOTS_EUROS_26_12` | src/pass.js:25, src/pass.js:26 | UN interrupteur les masque sans toucher au pass (vente interdite dans certains pays, ou aux mineurs) : globalThis.__SANS_LOTS_EUROS_26_12 = true |
| `__SANS_MARCHE_NOIR` | src/marcheNoir.js:4, src/marcheNoir.js:20 | Caché tant que le serveur ne répond pas, que le paiement n'est pas prêt (src/paiement.js) ou avec globalThis.__SANS_MARCHE_NOIR. |
| `__SANS_MESSAGE_RECU_30_12` | src/data/notes.js:192, src/messageRecu.js:2, src/messageRecu.js:5 | Quand et pour qui : src/communaute.js. Ici, seulement ce qu'on voit et ce qu'on entend. Avant : globalThis.__SANS_MESSAGE_RECU_30_12 = true |
| `__SANS_NOTES_MAJ` | src/notes-maj.js:4, src/notes-maj.js:9 | Données : src/data/notes.js (fr et en). Tout couper : globalThis.__SANS_NOTES_MAJ = true. |
| `__SANS_NOTIFICATIONS` | src/notifications.js:9, src/notifications.js:17 | Interrupteur : globalThis.__SANS_NOTIFICATIONS = true → aucun bouton, aucun appel, aucun service worker. |
| `__SANS_PAIEMENT_26_12` | src/paiement.js:20 |  |
| `__SANS_PASS_26_12` | src/pass.js:33 | sans pass du tout : globalThis.__SANS_PASS_26_12 = true |
| `__SANS_PIECES_28_12` | src/data/pieces.js:552, src/data/pieces.js:553 | Les retirer du tirage (boîtes, bots, collection à trouver) sans toucher à celles déjà possédées : globalThis.__SANS_PIECES_28_12 = true |
| `__SANS_PLAQUE` | src/ui.js:431, src/ui.js:433 | style et 3 chiffres clés). Ancien : globalThis.__SANS_PLAQUE |
| `__SANS_PRESENCE_30_12` | src/amis.js:10, src/data/notes.js:188 | globalThis.__SANS_PRESENCE_30_12 = true : ni statut des amis, ni case, ni appel de plus |
| `__SANS_RECOMPENSES_RANG` | src/recompensesRang.js:21, src/recompensesRang.js:34 | Tout couper (ni onglet, ni remise) : globalThis.__SANS_RECOMPENSES_RANG = true |
| `__SANS_REGROUPEMENT` | src/regroupement.js:7, src/regroupement.js:10 | Ancien rendu : globalThis.__SANS_REGROUPEMENT = true avant le chargement. |
| `__SANS_RELEVE_PARTIES` | src/main.js:11, src/releve.js:4, src/releve.js:9 | 28/12 : relevé anonyme des vraies parties, interrupteur à lui seul : globalThis.__SANS_RELEVE_PARTIES |
| `__SANS_REPRISE_SEULE` | src/multi.js:40, src/multi.js:41 | globalThis.__SANS_REPRISE_SEULE = true : ancien comportement (« La partie est terminée (plus personne ne répond) »). |
| `__SANS_RETARD_30_12` | src/classe.js:311, src/classe.js:332, src/classe.js:350, src/classe.js:361 (+4) | 30/12 : jamais bloqué sans fin sur la connexion (secondes comptées, page figée exclue) |
| `__SANS_RETOUR_PARTIE` | src/classe.js:314, src/classe.js:331, src/classe.js:358, src/classe.js:449 (+3) | 26/12 : page rechargée : je rentre d'abord dans MA partie (même hôte ou non) |
| `__SANS_SOCLE` | src/socle-augmentes.js:5, src/socle-augmentes.js:138 | rareté avec l'icône de l'augmente (vide et gris tant qu'elle n'est pas choisie). Interrupteur : globalThis.__SANS_SOCLE. |
| `__SANS_SOCLE_ADVERSE` | src/socle-augmentes.js:33, src/socle-augmentes.js:113 | De l'autre côté de l'arène, seulement en duel. Interrupteur : globalThis.__SANS_SOCLE_ADVERSE. |
| `__SANS_SUIVI_BOITES` | src/comptes.js:196, src/origines.js:10 | coupe le journal de progression envoyé au serveur |
| `__SHADERS_BLOQUANTS_AVANT` | src/scene.js:116, src/scene.js:117 | Ancien fonctionnement : globalThis.__SHADERS_BLOQUANTS_AVANT = true avant le chargement. |
| `__socle` | src/socle-augmentes.js:189 | tests |
| `__SOCLE_PRES` | src/socle-augmentes.js:19, src/socle-augmentes.js:20, src/socle-augmentes.js:39 | Anciennes places : [0.66, 0.2] et [-0.26, 0.68] (globalThis.__SOCLE_PRES). |
| `__SOCLE_V1` | src/socle-augmentes.js:25, src/socle-augmentes.js:141, src/socle-augmentes.js:142, src/socle-augmentes.js:184 (+2) | (il tient dans une sphère plus petite que le demi-anneau de la fourche). Ancien arbre (médaillons qui flottent) : globalThis.__SOCLE_V1. |
| `__SON_HORS_FENETRE` | src/audio.js:1210, src/audio.js:1217 | Ancien comportement (le son continuait) : globalThis.__SON_HORS_FENETRE = true |
| `__SONS_ELECTRO` | src/audio.js:87, src/audio.js:471, src/audio.js:473 | ce qui donne un son plus boisé ou cuivré. Ancien : globalThis.__SONS_ELECTRO = true. |
| `__SONS_SYNTH` | src/audio.js:15, src/audio.js:22 | Ils REMPLACENT les sons synthétisés équivalents ; ancienne version : globalThis.__SONS_SYNTH = true. |
| `__SOUFFLE_PRIX_AVANT_27_12` | src/data/boutique.js:55, src/data/pieces.js:468 | 27/12, vague 1 (équilibrer avec des joueurs forts) : le Second souffle coûte 3 fois le prix (place 2,3 → 4,1 au banc, à effet égal ; × 2 : 3,4, encore trop fort |
| `__STATS_HUD_AVANT` | src/main.js:792, src/main.js:793 | et flotte par-dessus tous les écrans de partie, à la même place ; le panneau des stats s'ouvre au-dessus. Ancien : globalThis.__STATS_HUD_AVANT |
| `__SUCCES_AVANT` | src/succes.js:6, src/succes.js:11 | Ancien jeu (aucun succès) : globalThis.__SUCCES_AVANT = true. |
| `__SUCCES_BARRE_AVANT` | src/main.js:1248 |  |
| `__tc2Etincelles` | src/fx.js:214, src/fx.js:252 | (pour les tests) |
| `__tc2Perf` | src/boutique3d.js:132 |  |
| `__TICTAC` | src/audio.js:1069, src/audio.js:1105 | oiseau (avant : tic-tac + oiseau) |
| `__TIRELIRE_31_12` | src/data/pieces.js:723 | (__TIRELIRE_31_12 = { point } : essais seulement) |
| `__TIRELIRE_AVANT_31_12` | src/data/notes.js:115, src/data/pieces.js:722, src/data/pieces.js:723 | docs/TIRELIRE-31-12.md ; avant : globalThis.__TIRELIRE_AVANT_31_12 |
| `__TOILE_AVANT_26_12` | src/bots.js:291, src/config.js:43, src/config.js:47, src/data/aide-stats.js:42 (+7) | pouvoirs contre les toupies |
| `__TOILE_AVANT_29_12` | src/config.js:42, src/config.js:43 | 4 fois moins vite, comme avant. Avant (gobelin toujours ÷ 4, toupie 0,03) : globalThis.__TOILE_AVANT_29_12 = true. Seulement avec les réglages du 29/12. docs/ME |
| `__TOILE_ROTATION_30_12` | src/config.js:46, src/config.js:47 | Avant (− 1,3 % de la rotation de départ × la force) : globalThis.__TOILE_ROTATION_30_12 = true. Les pièges des gobelins ne changent pas. |
| `__toileMesures` | src/physics.js:619 | (tests : vitesse pendant la charge) |
| `__TORNADE_AVANT_20_12` | src/data/pieces.js:688, src/data/pieces.js:689, src/data/pieces.js:728 | elles gardent leurs points (leur effet de Tourbillon est ÷ 2,9). Ancien : globalThis.__TORNADE_AVANT_20_12 = true |
| `__TORNADE_CAFARD_AVANT_25_12` | src/physics.js:74 |  |
| `__TOUPIES_UNE_A_UNE_AVANT` | src/toupiesGroupees.js:3, src/toupiesGroupees.js:8 | pièce n'entre dans un lot que lorsque le programme du lot est prêt : rien ne disparaît. Ancien dessin : globalThis.__TOUPIES_UNE_A_UNE_AVANT = true |
| `__TOURBILLON_AVANT_31_12` | src/data/notes.js:64, src/data/pieces.js:727, src/data/pieces.js:728 | docs/STATS-31-12.md ; avant : globalThis.__CORRECTIONS_AVANT_31_12 et globalThis.__TOURBILLON_AVANT_31_12 |
| `__TUTO_DEUX_COMBATS` | src/main.js:685, src/main.js:686, src/tutoriel.js:32, src/tutoriel.js:39 (+1) | de fin (pas de boutique d'après-duel, pas de manche de plus). Ancien déroulé à deux duels : globalThis.__TUTO_DEUX_COMBATS = true |
| `__TUTO_FUSION_AVANT` | src/comptes.js:168, src/comptes.js:509, src/main.js:102, src/main.js:683 | 25/12 : fermé après ce duel = fait |
| `__TUTO_POUCE_SANS_PAUSE` | src/tutoPouce.js:5, src/tutoriel.js:45 | Une seule fois par tutoriel (tutoriel.js, pauseVue). Ancien tutoriel, une bulle pendant que la toupie file : globalThis.__TUTO_POUCE_SANS_PAUSE = true |
| `__TUTO_SANS_POUCE` | src/tutoriel.js:22, src/ui.js:1143 | 27/12 : tutoriel sans l'étape du Coup de pouce (ancien) : globalThis.__TUTO_SANS_POUCE = true |
| `__TUTO_SOBRE_AVANT` | src/match.js:39, src/match.js:40, src/match.js:63, src/match.js:72 (+5) | qui n'achètent rien, terrain neutre, rien de compté). Ancien tutoriel « sobre » : globalThis.__TUTO_SOBRE_AVANT = true |
| `__tutoActif` | src/mesCartons.js:27, src/mesCartons.js:34 |  |
| `__UN_SEUL_RELAIS_30_12` | src/data/notes.js:98, src/data/notes.js:99, src/enligne.js:71, src/enligne.js:121 | avant : globalThis.__UN_SEUL_RELAIS_30_12 |
| `__USURE_PLUSIEURS` | src/bots.js:329, src/stats.js:228, src/stats.js:229 | Engrenage double et Multi-lancer ; pas la Jumelle, qui divise déjà les stats. Mesures : docs/GRANDE-PASSE-27-12.md. Allumer : globalThis.__USURE_PLUSIEURS = tru |
| `__VERIF_SHADERS` | src/partieTrouvee3d.js:170 |  |
| `__VIE_AVANT_19_12` | src/config.js:170, src/config.js:171 | sans palier ni hausse par lancer (la vie est la même pendant tout un round). Ancienne courbe : globalThis.__VIE_AVANT_19_12 = true |
| `__VIE_ETAPES` | src/config.js:168 | Ancien calcul (étapes ×1,03 puis ×1,12, et ×1,03 par lancer) : globalThis.__VIE_ETAPES = true. |
| `__VIE_HAUSSE` | src/config.js:146 | 20/12 : vie des cafards (voir CAFARDS.vieCafard) ; hausse = % par round (Louis : 8 % « beaucoup trop » → 3 % en attendant sa valeur) |
| `__VIE_LINEAIRE` | src/config.js:171 |  |
| `__VS_LOURD_AVANT` | src/presentation.js:23, src/presentation.js:24 | qu'une image sur six (main.js). Ancien fonctionnement : globalThis.__VS_LOURD_AVANT = true |
