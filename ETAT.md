# État du projet — Toupie Cafard 2

> À lire au début de chaque session, **à la place** des longs documents. À mettre à jour à la fin de chaque session.
> Dernière mise à jour : 2026-12-17 (session sur le PC de Louis).

## ✅ 17/12 — Décor des TERRAINS refait dans Blender : cuisine, espace, fond marin, gâteau, volcan (animés)
- Louis : « refais les terrains sur Blender, de vrais modèles beaux et très détaillés, qui donnent une ambiance, avec un peu de mouvement ; la poêle d'où sort de la fumée, c'est moche ». `outils/blender/decor3.py` → `assets/modeles/decor-cuisine / espace / marin / gateau / volcan.glb` (0,4 à 1,3 Mo, chargés SEULEMENT quand on joue sur ce thème). Jeu : `src/decorTerrains.js` (branché par ambiance3d.js). Ancien décor (scene.js DECORS, ambiance3d.js BUREAUX) en place, masqué : `globalThis.__DECOR_TERRAINS_V1 = true`.
- **Cuisine** : réchaud à gaz (couronne de flammes bleues qui vacillent, lueur bleue), poêle en fonte avec œufs au plat et lard, fumée de cuisson douce (vraies bouffées, plus des points blancs) ; bouilloire émaillée rouge qui lâche un jet de vapeur toutes les 5 à 8 s (couvercle qui tressaute) ; planche (couteau, tomates, carotte), pot à ustensiles, coupe de fruits, torchon à carreaux, moulins.
- **Espace** : géante gazeuse à bandes, anneaux, lune en orbite ; satellite (panneaux qui pivotent, feu qui clignote) ; astéroïdes qui tournoient ; fusée qui fait le tour de l'arène (flamme + gaz).
- **Fond marin** : coffre au trésor qui s'entrouvre en lâchant des bulles, ancre et chaîne, coraux, algues qui ondulent, coquillages, palourde qui s'ouvre sur sa perle, 2 poissons qui nagent autour, rayons de lumière ; table couleur sable (avant 0x7a6a48).
- **Gâteau** : 4 bougies torsadées (flammes + halo, lumière chaude), cupcake, macarons, fraise, cerises, sucette, chocolat.
- **Volcan** : volcan qui fume et entre en éruption toutes les 9 à 15 s (braises, éclair de lumière), mare de lave à croûte qui dérive, rochers fendus au cœur de braise qui pulse, obsidienne, fumerolles.
- **Au clic** (comme le bureau) : vapeur, fumée, éruption, coffre/palourde qui s'ouvrent, bougie soufflée, poissons qui filent, satellite qui pirouette… L'animation de clic garde maintenant l'échelle de l'objet (avant : remise à 1).
- **Deux places par objet** (`tel:` dans decorTerrains.js) : sur PC on voit les côtés de l'arène, sur téléphone (portrait) seulement les coins et deux bandes étroites (la table s'arrête à z = ±0,9) ; quelques objets sont masqués en portrait. Vérifié par mesure de la part visible de chaque objet + captures PC 1000×650 et téléphone 375×812.
- Coût : +25 à 30 appels de dessin et ~+15 000 triangles par rapport au bureau en bois ; une seule lumière ponctuelle (aucune en mode sûr).
- ⚠️ Les couleurs de decor3.py sont écrites en sRGB et converties (`lin()`) ; decor2.py (bureau) ne le fait pas.
- À faire avec Louis : regarder chaque thème en vraie partie (PC et téléphone) ; fichiers .glb compressibles (Draco/meshopt) si le chargement est lent sur téléphone.

## ✅ 17/12 soir — Poids de base 100 g, cafards un peu adoucis, diamètre vérifié
- Poids : la toupie de base pèse 100 g (avant 20 g) pour que les chiffres de l'atelier parlent. `MASSE_BASE` (src/config.js) ; tous les calculs font poids ÷ MASSE_BASE (physics.js, bots.js, aide) : équilibrage identique (1er coup d'un lancer parfait : médiane 5,4 avant comme après). Ancien : `globalThis.__MASSE_20 = true`.
- Vie des cafards adoucie un tout petit peu : 4,3 × (1 + 5,5 % par manche) (avant 4,5 et 6 %) : −4 % au début, −9 % à la manche 30. Lancer parfait de la toupie de base : manches 1-3 tuées d'un coup à 97-100 %, manche 5 : 57 % (+2 Lames : 97 %).
- Diamètre de la toupie de base : PAS changé (9,2 cm, rayon 0,046 depuis fin novembre ; modèle 3D à la même échelle). Ce qui a changé le 17/12 : un point de Diamètre donne +12 % au lieu de +27 %.

## ✅ 17/12 — Vrais sons enregistrés et vraie musique de fond (CC0)
- Téléchargés avec l'accord de Louis : 4 packs Kenney (Impact Sounds, Interface Sounds, Casino Audio, Music Jingles, CC0) et l'album « Winter Lofi » de HoliznaCC0 (CC0, freemusicarchive.org). Bruts dans le scratchpad, pas dans le dépôt.
- Conversion SANS ffmpeg : Blender (module `aud`) écrit WAV mono 22 kHz et MP3 96 kb/s (script : `aud.Sound(f).rechannel(1).resample(22050).write(...)`). Blender a aussi servi à mesurer la hauteur des jingles (montant/descendant) et le RMS des morceaux.
- src/audio.js : `son()` accepte `delai` et renvoie true/false ; `ech()` joue l'échantillon s'il est chargé, sinon le son synthétisé reste. Achat → jetons ; victoire/défaite → jingles pizzicato PIZZI10/11 ; fin de partie → steel-drum STEEL02/01 ; offre légendaire + cloche ; chocs de toupies + vrai choc métal sous la synthèse ; objets du décor → bois, métal, plastique, verre, papier, caoutchouc enregistrés (la plante reste synthétisée). Ancien : `globalThis.__SONS_SYNTH = true`.
- Musique v3 : 5 morceaux lo-fi (sons/musique/, ~10 Mo, lus en continu par un <audio> branché sur musGain), ordre au hasard, volume égalisé par morceau (RMS_LOFI). Niveau mesuré ≈ −30 à −33 dB RMS, comme la v2. Musique synthétisée : `globalThis.__MUSIQUE_SYNTH = true`. Les 4 thèmes (menu/atelier/partie/duel) ne changent plus la musique en v3.
- Pas encore écouté par Louis.

## ✅ 17/12 — Vie des cafards LINÉAIRE par manche, calée sur « un lancer parfait tue d'un coup »
- Louis : « la toupie de base, avec un lancer parfait, tue les cafards du début ; puis il faut un peu d'amélioration en dégâts pour tuer en un coup ceux du round 2, etc. »
- Mesuré : le 1er coup d'un lancer parfait de la toupie de base fait 4,9 à 5,9 (médiane 5,5). Un point de Lames ne donnait que +1,9 % de dégâts : impossible de « rattraper » une manche avec un achat.
- Maintenant (src/config.js, `REGLAGE_17_12.vieDepart` 4,5 et `vieManche` 0,06) : vie = 4,5 × (1 + 0,06 × (manche − 1)), sans facteur d'étape (les espèces gros/blindé/araignée gardent leur multiplicateur). Lames : `POINT.lames` 0,668 → 2,0 (+5,7 % de dégâts par point, src/data/pieces.js). Ancien calcul : `globalThis.__VIE_ETAPES = true`.
- Lancer parfait, % de cafards normaux tués d'un coup : base m1 100 / m2 93 / m3 88 / m4 68 / m5 30 % ; +1 Lames → m4 89 %, m5 74 % ; +2 → m5 82 % ; +4 → m7 82 % ; +6 → m10 76 % ; +10 → m15 63 %.
- Duels (vraie physique, 500+ duels) : +2 Lames gagnent 69 % (Puissance +2 : 68 %). 1er essai à +8 %/point : 74 %, trop fort. Le modèle rapide des bots surestime Lames (78 %).
- % de cafards tués par lancer (étapes 1→11) : base équilibrée 34/27/20/21/23/28 % ; dégâts 37→23 % ; argent pur 28→5 % (gagne moins que la base : il faut un peu de dégâts) ; mixte argent+Lames+Endurance 30→9 % mais autant d'argent que la base en fin de partie.

## ✅ 17/12 — Vie des cafards : 1,12 → 1,03 par étape (mesuré)
- Louis : « peut-être que c'était une mauvaise idée de baisser… la vie des cafards ; ma toupie était orientée argent ». Vraie physique (40 lancers par case, toupies avec 4 points par étape), % de cafards du bureau tués par lancer, étapes 1/3/5/7/9/11 :
  - base équilibrée : 1,12 → 32/33/30/18/15/16 % ; 1,06 → 32/34/26/25/24/24 % ; **1,03 → 32/33/26/27/27/28 %** ; 1,00 → monte (38 % à l'étape 11).
  - toupie argent (Prime/Trèfle/Combo, −1 Lames) à 1,03 : 36/31/18/12/12/8 % mais 💰 par lancer ≥ la base jusqu'à l'étape 9 (17 contre 16) : vrai compromis, pas dominée ; à 1,12 elle tombe à 1 % à l'étape 11.
  - Agent maths : la vie grimpe déjà de ×1,03 par LANCER (n cumulé ≈ +9 %/étape) alors que 10 points de dégâts ne donnent que ≈ +25 % : avec 1,12 en plus, même une toupie DÉGÂTS finit à 11 coups par cafard. Agent critique : la partie de Louis mêlait 3 freins (vie, argent ÷ 2, inflation).
- Choisi : `REGLAGE_17_12.vieEtape` = 1,03 (src/config.js ; le creux de l'étape 4 reste supprimé).
- À voir : la toupie DÉGÂTS (Lames/Critique/Puissance) tue MOINS que la base équilibrée (Endurance/Diamètre comptent plus) : un point de Lames ou de Critique vaut peu contre les cafards.

## ✅ 17/12 — Sortie de partie : plus aucun son de la partie au menu
- Louis : « quand on revient dans le menu, plus le bruit des cafards ni la musique de la partie ; quand on sort d'une partie, on en sort définitivement ». `sortieDePartie()` (src/audio.js), appelée par `retourAtelier` : fondu de 0,25 s de la musique (les notes déjà programmées se taisent), thème du menu tout de suite (avant : à la fin de la mesure, ~2 s de musique de partie), fond sonore du bureau coupé (avant : ~2 s de fondu). Le jingle de fin de partie en attente est annulé si on part tout de suite.
- Vérifié dans le jeu (mesurerNiveau) : −36 dB en partie, −45 dB juste après la sortie, la musique du menu revient en 2 s.

## ✅ 17/12 (3e passe, après la vraie partie de Louis) — Tout linéaire, argent ÷ 2, cafards un peu moins durs, Glisse équilibrée
- **Tout est linéaire** (Louis : « vérifie que toutes les stats sont bien linéaires ») : probabilités (critique, blocage, dorés) de nouveau linéaires, 100 % = limite naturelle et le surplus se convertit comme le 16/12 (essai 1 − e^(−x) : `__PROBA_EXP`) ; diamètre linéaire avec 1 point = 2,7 (avant 6 : +12 % de rayon par point ; essai en surface : `__DIAMETRE_SURFACE`). Seule chose non linéaire restante : les intérêts selon l'argent GARDÉ (logarithme, pas la stat Tirelire elle-même) et le Combo d'une longue série (`multCombo`, d'avant).
- **Glisse** (Louis : « il faut juste que la stat soit équilibrée ») : POINT 4,4 (−25 % de frottement par point, 0 vers 4 points). Vraie physique : +2 points = 57 % des duels gagnés (+2 Lames : 54 %). À 0,29, +30 points ne valaient que 53 %.
- **Argent ÷ 2** : POINT prime 3,64 → 1,8, chance (Trèfle doré) 3,2 → 1,6, combo 16 → 8 ; 24 augmentes d'argent ÷ 2 (pécule, missions, loterie, Pluie d'or, Roi des cafards…, ancienne valeur en commentaire) ; Banque centrale +12 → +5 points de Tirelire.
- **Cafards** : +12 % de vie par étape (au lieu de +20 %).
- Tournoi 1 000 parties, étape 9, 1 sur 5 000 : Prime +92 → +89 %, Combo +73 %, dorés 10 %, argent total 961 (avant cette passe : 1 254). Max d'une manche : 155 💰 (avant 310, missions). ⚠️ Stratégies d'argent faibles : Ferme 5,10, Orpailleur 6,99, Banquier 7,04 (combat 3,2 à 4,4).
- Prime légendaire (capture de Louis, 310 💰) : 3 achats de Prime déjà faits, 48 achats en tout (inflation ×2,59) ; en commune au même moment : 140 💰 pour +1,5 point (+37 %), en légendaire 310 💰 pour +4,5 points (+112 %).

## ✅ 17/12 (suite) — Stats qui baissent : LINÉAIRES jusqu'à 0 (2e avis de Louis)
- Louis : « tout le temps la même baisse ; je n'aime pas qu'une stat soit calculée différemment ; une toupie à 0 % de perte, ça ne me dérange pas si c'est très très rare ». Perte de vitesse, Glisse, seuil de chute, dégâts reçus : `base × max(0, 1 − a·L)` (1er essai multiplicatif : `__BAISSE_MULT`).
- 0 atteint à : Perte de vitesse 203 points, Équilibre 64, Inertie 314, Glisse 60 (POINT.glisse 3,2 → 0,29 ; sinon 5 points suffisaient).
- Perte 0 sans bug : `tempsRotation` borné (10 000 s), texte « ne ralentit plus du tout », lancer contre les cafards fini après `dureeMaxDuel` (300 s de jeu).
- Tournoi 1 000 parties : personne n'approche 0 (perte la plus basse 3,1 %/s, 1 sur 5 000). Stratégies de combat 3,2 à 5,0 ; Hydre 4,96 (4,34 avant), Bolide 4,15 : la Glisse a beaucoup perdu. ⚠️ Question à Louis : 0 % est hors d'atteinte tant qu'un point d'Endurance vaut 0,5 % (valeur du duel).

## ✅ 17/12 — Décor du bureau refait dans Blender et animé au clic ; ombres ; bouton PRÊT ; sons, musique et ambiance v2
- **Décor v2** : `outils/blender/decor2.py` → `assets/modeles/decor-objets.glb` (26 objets séparés). Bureau en bois : tasse et soucoupe, pot avec 5 crayons, cahier à spirale, règle graduée, gomme, post-its, plante grasse, taille-crayon, trombone, écrous, boulons COUCHÉS. Établi : étau, clé plate, mètre ruban, tournevis, boulons, écrous. Placement : `PLACEMENTS` (src/ambiance3d.js). L'ancien décor reste masqué (`__DECOR_V1`).
- **Au clic, chaque objet s'anime avec son bruit** (`activerClicsDecor`, `sfx.decor`) : les crayons jaillissent du pot, le cahier s'ouvre, le post-it se soulève, la tasse tremble et fume, la plante frémit, la règle pivote, la gomme saute, les boulons tournent comme des toupies. Les objets des autres bureaux sautent aussi. Un clic sur un objet ne déclenche pas le lanceur.
- **Ombres** : tout le décor était posé à y = 0 alors que la table est à −0,04 : il flottait 4 cm au-dessus et ses ombres tombaient à côté. Il est maintenant posé sur la table (`DESSUS_TABLE` ; ancien : `__DECOR_FLOTTANT`). Ombre de la lampe élargie à ±1,3 m, `normalBias`.
- **Bouton PRÊT du duel** : au survol, le `transform` des .btn écrasait son centrage, et il sautait d'une demi-largeur. Il est centré par `translate` (index.html).
- **Sons** :
  - le tic-tac d'horloge du bureau en bois (« des bruits de pas ») est retiré (`__TICTAC`) ;
  - le fond sonore du bureau s'arrête en quittant la partie (`__AMBIANCE_MENUS`) ;
  - ronron v2 : souffle filtré qui pulse avec la rotation (avant : dent de scie ; `__RONRON_V1`) ; mesuré, il couvre la musique de 0,8 dB au lieu de 6,5 dB ;
  - musique v2 : piano FM, basse, batterie lo-fi, motifs (`__MUSIQUE_V1`).
- **Compétence** `.claude/skills/son/SKILL.md` : règles de mixage, carte des sons, mesure `mesurerNiveau()`, méthode.
- **À faire avec Louis** : écouter sur le PC et sur le téléphone, puis régler les volumes ; décider s'il veut de vrais sons enregistrés (CC0, à télécharger avec son accord).

## ✅ 17/12 — Refonte de l'équilibrage : extrêmes très durs à atteindre, cafards plus durs, Tirelire au Prêt
Louis (vidéo, étape 9 d'une partie normale) : 5 toupies de 22 cm, critique 56 %, Prime +730 %, Combo +600 %, ~6 000 💰 par partie, cafards trop faciles. Règles : aucun maximum ni minimum dur, extrêmes très rares (1 partie sur 5 000), ce qui baisse = multiplicatif, dégâts = linéaires. Trois agents critiques (recherche web, maths, game design) : notes dans le dossier partagé des sessions (equilibrage-17-12-*.md).
- **Interrupteur unique** : `globalThis.__ANCIEN_17_12 = true` → tout comme avant (`EQUILIBRE_17_12` dans stats.js et config.js, `EQ17` dans boutique.js).
- **Stats qui baissent** (perte de vitesse, frottement, seuil de chute, dégâts reçus) : `base × e^(−a·L)` (multiplicatif, jamais 0, plus de plancher) ; même effet qu'avant au 1er point. La perte de vitesse s'affiche avec 2 décimales (« bloquée à 3 % » : 1 point ne retire que 0,5 %, réglé par le duel).
- **Probabilités** (critique, blocage, cafards dorés) : `1 − e^(−x)` (x = ancienne valeur) ; plus de surplus Blocage → Endurance ni dorés → Prime (100 % n'est jamais atteint). Le multiplicateur critique (×2, ×2,2…) continue de monter.
- **Diamètre** : chaque point ajoute la même SURFACE (rayon × √(1 + a·L)) : 5 / 10 / 20 points → 14 / 18 / 23 cm (avant 22 / 34 / 59).
- **Argent d'un cafard** : Prime, doré et Combo S'ADDITIONNENT (match.js `rappels.tue`, bots.js) : ×52 → ×13 aux valeurs de Louis.
- **Boutique** : inflation 2 % par achat, toutes stats (`INFLATION`, `inflation()`, appliquée dans `prixAug`) ; un lot rare compte pour ×1,5 / ×2 / ×3 achats ; Chance 🎲 : POINT.veine 7,33 → 2, la Commune baisse en × e^(−0,06 L) (il en reste toujours) ; Multi-lancer mythique : la Chance aide 5 fois moins.
- **Cafards** : +20 % de vie par étape dès l'étape 3 (avant +6 % après la 3 ; plus de creux à l'étape 4) ; prime par étape +15 % (avant +20 %). `REGLAGE_17_12` (config.js) pour les essais.
- **Tirelire** : les intérêts se touchent en appuyant sur **Prêt**, sur l'argent qui reste APRÈS les achats (`ECONOMIE.interetsAuPret`, `toucherInterets`, bandeau 🐷) ; plus de plafond à 100 💰 mais croissance logarithmique (100 💰 comptent pour 69, 1 000 pour 240). Bots : pareil.
- **Mesure** : `EXTREMES=1` dans le tournoi (médiane / 1 sur 100 / 1 sur 5 000 / max par étape). 1 000 parties, étape 9, 1 sur 5 000 : diamètre 20,5 → 12,4 cm, Prime +252 → +170 %, Combo +274 → +136 %, critique 25,6 → 20,7 %, argent par lancer 84 → 40. Ferme à cafards 1,29 (88 % de victoires) → 4,26 ; stratégies de combat 3,3 à 4,5. Toujours faibles (déjà avant) : Banquier 6,9, Orpailleur 7,0.
- ⚠️ Les bots restent loin d'un vrai joueur (Louis : ~6 000 💰, bots max ~1 500) : à vérifier en vraie partie. Non fait : l'Arc multiplie lames × rotation × poids (produit de stats, critique maths) ; augmentes conditionnelles ; Multi-lancer qui partage la surface.

## ✅ 16/12 (nuit, 5e passe) — Tourbillon 0,2 par point ; Économie en hausse +0,5 ; Chasseur de primes +0,7
- POINT.tornade 0,445 → 0,2 ; le rayon de base faisait toute sa force. Un achat de Tourbillon passe de +0,31 à +0,08 place.
- Économie en hausse 0,7 → 0,5 (−0,12) ; Chasseur de primes 1 → 0,7 💰 par cafard (−0,16).
- Ferme à cafards est devenue la stratégie de combat la plus faible (4,60) : à surveiller.
- `etude-augmentes.mjs` accepte `POINT='{"tornade":0.2}'` comme le tournoi.

## ✅ 16/12 (nuit, fin bis) — Un point = un prix partout ; Économie en hausse +0,7
- Le prix par stat (`PRIX_STAT`) est retiré : il cassait la conversion effet ↔ point ↔ 💰 (Louis). Tourbillon et Prime sont réglés dans la table POINT : 0,601 → 0,445 et 4,91 → 3,64.
- Économie en hausse : +0,7 💰 de plus à chaque manche ; la fraction s'accumule (`croissantReste`).
- 4e étude : voir docs/ETUDE-AUGMENTES-16-12.md. Encore faibles par point : Nid et Chance (−0,3), Glisse et Précision (−0,41).

## ✅ 16/12 (nuit, fin) — Réglage des augmentes et des prix de boutique d'après la 2e étude
- 13 augmentes réglées (nerfs : Légende, Roi des cafards, Atelier, Exterminateur total, Carapace, Sursis, Phénix ; buffs : Coffre-fort, Tout ou rien, Kamikaze, Escargot, Vengeance, Pièces parfaites). L'ancienne valeur est en commentaire sur chaque ligne.
- Boutique : `PRIX_STAT` (src/data/boutique.js) : Tourbillon et Prime ×1,35, Nid ×0,75, Chance ×0,8 ; l'effet d'un point ne change pas. Ancien comportement : `__PRIX_STAT_UNIQUE`.
- 3e étude : presque tout est dans ±0,15 place. Voir docs/ETUDE-AUGMENTES-16-12.md ; les restes y sont listés (Phénix, Économie en hausse, Chasseur de primes, Tout ou rien, Vengeance).

## ✅ 16/12 (nuit, suite) — Jouabilité : intérêts plafonnés, Blocage → Endurance, bots qui jouent leurs missions
- **Intérêts** (Louis : « 200 000 💰 par manche, on n'a même pas le temps de dépenser ») : seuls les **100 premiers 💰** gardés rapportent (`PLAFOND_INTERETS`, src/stats.js) ; le TAUX reste sans maximum. Avant : exponentiel (Banque centrale 18 % → 7 000 💰/manche à la manche 32, 104 000 à la 48). Ancien calcul : `__INTERETS_SANS_PLAFOND`. ⚠️ Revient sur le choix « option A » du 8/12 ; le Banquier (6,00) est encore plus faible : à revoir quand on reprendra les intérêts.
- **Blocage au-delà de 100 %** → le surplus devient de l'**Endurance**, point pour point (avant : Second souffle, `__BLOCAGE_SOUFFLE`). Le Blocage n'arrête que les COUPS : Feu, Laser, Arc, Toile passent toujours (dit dans la description). 99,96 % ne s'affiche plus « 100 % ».
- **Bots et missions d'argent** : avec « finir une manche avec X 💰 », ils gardent X 💰 jusqu'à réussir (`reserveMission`, jeu ET études). 2e étude (110 000 parties) : Légende −0,41 (2e plus forte), Coffre-fort +0,07.
- Tournoi : `REVENUS=1` affiche l'argent par manche (médiane / 90 % / max) par étape.

## 🔬 16/12 (nuit) — Grande étude des augmentes : toupies de base, achats au hasard — docs/ETUDE-AUGMENTES-16-12.md
- `tests/equilibrage/etude-augmentes.mjs` : 300 💰, tout dépensé au hasard, sans intérêts ni Tirelire, augmentes au hasard, 25 % des augmentes et 2 stats interdites au hasard par toupie. 110 000 parties. Relevés bruts sur **D:\toupie-cafard-2-etudes** (Louis : tout sur le disque D).
- Stats (interdites au hasard) : Tourbillon +0,44 et Prime +0,41 = meilleurs achats ; Nid (1 point = 1 cafard) −0,30, Chance −0,31 = argent gâché ; Glisse/Précision inutiles aux bots. ⚠️ « points achetés → place » est faussé (les survivants achètent plus).
- Augmentes : au plus ±0,3 place sauf Phénix −0,84 (rare) et Tout ou rien +0,69. Fortes : Roi des cafards, Économie en hausse, Exterminateur total, Atelier, Sursis, Carapace. Faibles : Tout ou rien, Kamikaze, Escargot, Vengeance. **Rien n'est appliqué** : proposition envoyée à Louis.

## ✅ 16/12 (nuit) — NERF des augmentes, Nid comme avant, cafards dorés plus lents (Louis : « là, il n'y a pas de jeu »)
- Le réglage auto avait gonflé des augmentes : **Tout ou rien ×9** (un duel perdu = fin de partie), Vengeance ×13, Légende +1 000 💰. **56 augmentes réduites à ~40 %** (ancienne valeur en commentaire sur chaque ligne). Tout ou rien : +50 % de PV infligés mais +30 % de PV reçus ; Vengeance +60 % ; Revanche +25 %. Garde-fou dans `reglage-augmentes-echelle.mjs` : multiplicateurs de dégâts ≤ ×1,6, plafond de dégâts ≥ 50 PV.
- **Nid comme avant** : 1 point = 1 cafard (boutique rare +0,5, épique +1, légendaire +1,5) ; Nid douillet +1 cafard.
- **Cafards dorés** : POINT chance 16 → 3,2 (1 point = 4,3 %, un lot ≈ 6,5 % ; avant 21 %/point). **Au-delà de 100 %, le surplus devient de la Prime** (`doreSurplus`, même argent qu'un doré de plus).
- Tournoi (augmentes au hasard) : stratégies 3,92-4,43 (Orpailleur 5,15, Banquier 5,98) ; augmentes 4,13-4,77, sauf Phénix 3,52, Jumelle 3,72 (une toupie de plus) et Tout ou rien 5,19 (risqué).
- En parallèle (autre session, commit 7454ffa) : **migration d'hôte en ligne**, la partie continue quand un joueur (même l'hôte) quitte.

## ✅ 16/12 (nuit) — En ligne : les 3 défauts du test téléphone + PC corrigés (src/multi.js)
- **Reprise plus rapide** : hôte muet remplacé après **20 s** hors duels (`DELAI_HOTE_MUET` ; 45 s pendant les duels). **Génération d'hôte** `S.gen` (+1 à chaque migration, dans les pings de l'hôte et `nouvel-hote`) : un hôte seulement figé (téléphone en veille) qui revient apprend qu'il a été remplacé, redevient invité et récupère sa toupie (`pingHote`, `plusFort`).
- **Bandeau « 👑 X arbitre la partie » chez tous** (`annoncerHote`), plus seulement chez le nouvel hôte.
- **Salon d'attente** (`RETOUR_SALON`) : un joueur retiré après une coupure rentre tout seul (l'hôte lui renvoie le salon à son premier ping, il redemande à entrer).
- **Rattrapage après une coupure** : l'hôte renvoie le dernier classement à un joueur qui revient ; départ de manche (`pcgo`) renvoyé si la manche est déjà partie ; « prêt » en retard accepté ; duel joué sans lui conclu au bilan.
- Testé à 3 onglets (?local) avec de vraies coupures réseau de 30-35 s (salon, cafards, attente du duel, plein duel, hôte puis invité) : la partie repart à chaque fois, sans erreur console. Pas refait par le vrai relais.

## ✅ 16/12 (soir) — En ligne : MIGRATION D'HÔTE, la partie continue quand quelqu'un (même l'hôte) quitte
- Avant : tout passait par l'hôte (identifiant fixe `h`) ; s'il fermait le jeu (souvent après avoir perdu), les autres étaient éjectés au bout de 45 s.
- `src/multi.js` (`MIGRATION_HOTE = true` ; false = ancien comportement, l'hôte éliminé arbitrait en arrière-plan) : l'hôte diffuse une **archive** (`archiver` : joueurs et bots complets, étape, rencontres, paires en cours) au départ, aux paires et au classement. **Successeur** = joueur humain en vie au plus petit identifiant (`successeur`). Départ de l'hôte : bouton / fin de partie / onglet fermé (`pagehide`) → message `cede` (passation immédiate) ; plantage → 45 s sans nouvelles (`migrer`). Le nouvel hôte (`devenirHote`) reprend l'archive, remplace l'ancien hôte par un bot, réarme le filet de 70 s ; chacun lui renvoie son dernier message de contrôle (`versHote` / `renvoyer`). `S.hoteId` remplace le `'h'` codé en dur.
- Joueur parti en plein duel contre un humain : **victoire par forfait immédiate** (`forfait`, `adversaireParti`) ; classement arrivé pendant l'écran VS : conclu juste après (corrige un plantage `partie.adversaire` null). Éliminé qui quitte : plus de bandeau « un bot le remplace ».
- **Testé par le vrai relais MQTT (16/12, 23 h 30)**, téléphone de Louis + 2 onglets PC sur le jeu publié : l'hôte PC quitte après le 1er duel → le téléphone devient l'hôte et arbitre le duel suivant, PV à jour partout ✅. **À corriger** : reprise en ~40 s (la passation `cede` envoyée à la fermeture de la page n'a pas traversé le relais ; c'est le délai de 45 s qui a joué : le raccourcir hors duels ?) ; les autres joueurs n'ont pas de bandeau « X arbitre » (`passation`/`migrer` ne préviennent que le nouvel hôte) ; salon d'attente : un joueur dont la connexion au relais saute n'est pas réadmis (l'hôte ignore ses pings, bug d'avant).
- Testé dans le navigateur à 3 onglets (`?local`) : hôte qui ferme l'onglet (reprise 45 s), hôte éliminé qui quitte (passation immédiate), hôte qui part pendant l'écran VS (passation + forfait en 1-2 s), invité éliminé qui quitte, et partie à 2. **Pas encore testé par le vrai relais MQTT entre deux appareils.**

## ✅ 16/12 (soir) — Passe d'équilibrage : argent, Banquier, arène 35 cm, toutes les stats, pièces — docs/EQUILIBRAGE-PASSE-16-12.md
- **Arène de duel 40 → 35 cm** (`ARENE_R_DUEL_NEUTRE`, `__ARENE_DUEL`) : sans-contact 18,7 → 15,8 %, la toupie d'endurance qui fuit gagne 44 → 38 % (physique, `phys-arene.js`). Modèle de duel recalé à 35 cm ; **vitesse imposée à 0,5** (le calage libre ignorait l'Élan).
- **Table POINT : TOUTES les stats réglées** (Rotation, Lames, Élan, Poids compris) : stats de duel 0,57-0,74 place pour +2 points (médiane 0,64). Argent plus fort, prix inchangés : Prime +27 %/point, Nid 4 cafards, Chance et Combo 16 (plafonds). Tirelire inchangée.
- Plancher des stats 1 % (bug Hydre + Jumelle + Escargot). Banquier : survie d'abord, argent aux étapes 1-3 (top 4 16 → 26 % ; toujours dernier). Base cotte et Âme de phénix retouchées (Élan −0,6). Augmentes réglées automatiquement + 6 à la main. 4 descriptions corrigées. « Lancer 4/3 » corrigé.
- Stratégies (état final) 3,90 (Ferme) → 4,53 (Assaut), Orpailleur 5,01, Banquier 5,99. Build Élan + Feu : 2e, Élan + Laser : 3e. Pièces : écart typique 0,25 ; les pièces « faibles » sont celles de Précision/Glisse (bots ne visent pas), de Tirelire, de Nid ou de Chance.
- **Excel de toutes les stats : docs/STATS.xlsx** (`EXCELJS=<dossier exceljs> node outils/excel-stats.mjs`) : réglages, formules, pièces (valeur estimée et mesurée), valeur des points, modèle des bots.
- **À décider (Louis)** : Tirelire ≈ 0 pour les bots et Banquier dernier ; Nid, Chance et Combo sous la visée malgré les plafonds (repenser les effets ?).

## ✅ 16/12 (suite) — Phase CAFARDS du modèle des bots recalée sur la vraie physique — docs/EQUILIBRAGE-CAFARDS-16-12.md
- Banc `tests/equilibrage/phys-cafards.js` (onglet du jeu, 14 400 vrais lancers) ; calage `tests/equilibrage/caler-cafards.mjs` ; `jouerLancerBot` = 12 grandeurs × `POIDS_CAFARDS` (ancien : `__CAFARDS_ANCIEN`). Erreur 1,28 → 0,39 cafard, argent 7,0 → 1,7 💰/lancer.
- En vrai : Tourbillon très fort (+65 % de tués pour 2 points), Nid et Combo presque inutiles, étapes plus coriaces (−9 %/étape), Hydre mauvaise contre les cafards.
- Chance (dorés) proportionnelle aux points (REF_POUVOIR.chance 5,1 = Âme pépite niv. 3). Outils : Vitalité donne ses PV dans BONUS_J0 ; tournoi : compteur de lancers cumulé ; regler-point.mjs accepte GROUPE=…
- **À DÉCIDER (Louis)** : les stats d'argent valent ~0 place pour 2 points (visée 0,6) ; les égaliser par POINT demanderait Nid ×15, Combo ×13, Chance ×10, Tirelire ×16 (l'argent explose). Table POINT NON changée. Pistes : prix boutique, effets d'argent repensés, ou accepter.

## 🆕 11/12 — Danse des toupies seulement à basse vitesse
- Louis : « à bonne vitesse, avec son inertie, une toupie ne danse pas ; c'est quand elle n'a plus trop de vitesse qu'elle se met à danser ». `src/physics.js` : dérive (`CHOC.danseSeuil`) 20 % → **10 %** de la marge avant la chute (≈ 40 % → 33 % de rotation pour un seuil de 25 %), un peu plus forte au bout (`danseForce` 1,5) ; inclinaison affichée : 0 tant qu'il reste plus de 20 % de marge (`penchSeuil`), puis au carré jusqu'au même maximum qu'avant (avant : elle penchait dès le lancer). Mesuré en jeu : droite jusqu'à 38 % de rotation, 4-6° dans les 2-3 dernières secondes. Le Monte-Carlo n'a pas été refait (la dérive est plus courte : un peu moins de contacts en fin de duel).
- Blender (demande « ouvre Blender et fais ce qu'on avait dit ») : déjà fait le 10/12 au soir (commit bfaa586, section ci-dessous).

## ✅ 16/12 — Grande phase d'équilibrage (Louis) — rapport : docs/EQUILIBRAGE-16-12.md
- **Modèle de duel des bots recalé sur la vraie physique** (`forceDuel` : 15 grandeurs dont les pouvoirs, `POIDS_DUEL`, 78 mesures, `tests/equilibrage/caler-duel.mjs`). L'ancien ignorait les pouvoirs et sous-estimait Endurance / Inertie (tous les tournois d'avant étaient faussés côté duels).
- **Pouvoirs proportionnels aux points** (plus de base offerte dès 0,01 point ; `REF_POUVOIR` dans src/stats.js, même effet qu'avant au niveau 3 d'une pièce typique).
- **Table POINT** des stats de duel réglée automatiquement (`regler-point.mjs`) : souffle 0,27→0,0406, laser 0,78→0,224, endurance 0,28→0,137, inertie 0,15→0,0905, arc, feu, toile, équilibre, blocage, rebond. Budget ✅.
- Engrenage double Rotation −2,8 → −3,2. Augmentes réglées automatiquement (`reglage-augmentes.mjs`, 16 500 parties/tour) : Argent 4,24-4,53, Or 4,23-4,59, Prisme 3,88-4,82.
- Physique : Increvable 95 % → meilleur 71 % de duels gagnés ; écart-type 27 → 16. **Reste** : stratégies d'argent faibles (Banquier 6,43) → valider la phase cafards du modèle contre la physique.
- **UI (Louis : moins d'infos)** : intérêts dans une bulle au survol / toucher de l'argent ; cartes sans « commune » ni « lot de points » ni « il manque » ; notes d'augmentes en icônes ; « Prochain » court ; bandeau de lancer sans « N cafards sur le bureau ».
- Doc des augmentes : `node outils/doc-augmentes.mjs` (données : tests/equilibrage/donnees/).

## ✅ 15/12 — +24 augmentes plus variées (Louis) → 70 en tout (24 Argent, 23 Or, 23 Prisme)
- Nouveaux effets dans `src/augmentes.js` (joueur ET bots) : `parCafard`, `regen`, `revanche` (armée par une défaite), `loterie`, `mise` (prochain duel), `croissance` (points après chaque duel), `croissant` (revenu qui grandit), `retard` (Outsider), `plafond` (dégâts max d'un duel perdu), mission `achats` ; compromis en points (bonus + malus). En multijoueur, l'argent des duels des bots de l'hôte compte aussi maintenant.
- Tournoi 3 500 parties : Argent 4,06-4,65, Or 3,96-4,64, Prisme 3,72 (Phénix, rare)-4,97. Détail : docs/AUGMENTES.md.

## ✅ 15/12 — Sursis commune + Phénix le plus rare (Louis)
- **Sursis** passe en 🥈 Argent : le prochain duel perdu ne coûte aucun PV, mais le duel perdu d'après coûte double (fx `esquive: [0, 2]`) ; place 4,40 (pile dans la moyenne).
- **Phénix** (5 PV) reste en 💎 Prisme avec `poids` 0,2 : proposé 5 fois moins que les autres Prismes (tirage pondéré dans `offresAugmente`) ; place 3,91.

## ✅ 15/12 — Phénix 10 → 5 PV (Louis) : tournoi 2 500 parties, Phénix 3,69 → 3,82, Sursis 3,60 (le duel de plus compte plus que les PV rendus).

## ✅ 15/12 — AUGMENTES (Louis : « comme dans TFT ») — docs/AUGMENTES.md
- Avant les duels 1, 2 et 3 : choix d'1 augmente sur 3, **même rareté pour tous** (scénario de partie : 27 suites Argent/Or/Prisme, lettres A → Ω, tirées 50/35/15 %), 1 relance gratuite, 20 s (le temps de boutique attend). 46 augmentes (15 Argent, 15 Or, 16 Prisme) : argent, missions (dont « 100 💰 → +90 💰 », l'exemple de Louis), stats en points, PV, boutique, Sursis (l'idée de Louis : annule les dégâts d'un duel qui ferait tomber à 0), Phénix, Insecticide (cafards seulement), Jumelle…
- Code : données `src/data/augmentes.js`, moteur commun joueur / bots / tournoi `src/augmentes.js` ; branché dans match.js (solo, amis), multi.js (l'hôte tire le scénario, envoie/reçoit l'état des augmentes avec « pret » / « classement »), bots.js, physics.js (frapperCafard), ui.js (écran de choix dans le bilan, mes augmentes dans la boutique), i18n EN.
- Mesure du moment : joueurs en vie aux duels 1-9 = 8 · 8 · 7,3 · 6,1 · 4,9 · 3,7 · 2,3 · 0,8 · 0,1 → 3 augmentes aux duels 1-3. Tournoi (`AUG=0` pour couper) : Argent 4,16-4,56, Or 4,16-4,60, Prisme 3,44-4,98 ; **Sursis et Phénix encore trop forts**. Forges retirées (inutiles avec les points fixes) → Polissage.
- Pas encore testé en VRAIE partie jouée (le volet navigateur était caché) : écran testé en direct (choix, relance, boutique, PC + téléphone), effets testés un par un. Aussi corrigé : `partie.nbDuels` remis à 0 à chaque partie.

## ✅ 15/12 — Hydre (Engrenage double) rééquilibrée (Louis : « oui, l'Hydre »)
- **Cause n° 1 = le modèle rapide des duels de bots** (`forceDuel`, bots.js — sert AUSSI aux duels bot contre bot dans le vrai jeu) : 2 toupies = force × 0,7 × 2 = ×1,4, ce qui donnait 2 à 11 % de victoires à la double contre la même toupie simple. Vraie physique (navigateur, builds au hasard niveau 3, égalités exclues) : 37-44 % (sans / avec achats) ; 2 toupies pleines contre 1 : 95-97 %. → `DUEL_MULTI = 2,1` par toupie en plus (le plus proche des deux cas). Hydre 7,31 → 6,08.
- **Cause n° 2 = malus un peu trop lourds** : Engrenage double Rotation −3,15 → **−2,8** (Élan −4,25 inchangé). Essais : −2,6 → 3,80 ; −2,2 → 2,36 (trop forte). Vraie physique avec −2,8 : la double gagne 52 % (sans achats) / 56 % (avec achats) de ses duels contre la même toupie simple.
- Tournoi 1 000 parties : Orpailleur 3,84 · Assaut 4,03 · Forteresse 4,08 · Ferme 4,26 · Bolide 4,56 · Marathonien 4,59 · **Hydre 4,63** · Increvable 4,80 · Artilleur 4,84 · Banquier 5,37 (un peu faible, à surveiller). Test du budget ✅.

## ✅ 15/12 — Table POINT ajustée : Inertie 0,23 → 0,15 (Louis : « équilibrer Forteresse et Banquier »)
- Tournoi 1 000 parties (reel) : Orpailleur 3,52 · Forteresse 3,74 (avant 3,35) · Assaut 3,89 · Ferme 3,90 · Bolide 4,25 · Marathonien 4,36 · Increvable 4,46 · Artilleur 4,63 · Banquier 4,95 (avant 5,33) · Hydre 7,31 (cassée depuis avant, à traiter à part).
- Nouveau : `POINT='{"stat":valeur}'` pour essayer une table dans le tournoi sans modifier le jeu (crochet de test `globalThis.__POINT`, comme `__PENTE_GLOBALE`).

## ✅ 15/12 — POINTS FIXES (Louis : « passe aux points fixes, comme je l'avais dit au départ ») — docs/POINTS-FIXES.md
- **Un seul référentiel : le point.** 1 point de Poids = 1 g ; chaque stat a un effet FIXE par point : table `POINT` (src/data/pieces.js, en niveaux d'effet des formules). Conversion à UN seul endroit : `calculer()` (src/stats.js) ; pièces, achats, affichage, bots : tout est en points.
- **Pièces** : exactement autant de points en + qu'en − : `BUDGET_POINTS` 0,8 au niveau 1 (2,4 au niveau 5) ; recettes converties en points (proportions de valeur gardées). Exceptions voulues par Louis : Engrenage double (fixe), Nid au demi-cafard, rabot 1 % (la pièce rabotée perd autant de bonus).
- **Boutique** : 1 achat commun = `POINTS_ACHAT` 0,5 point, MÊME prix pour toutes les stats (`PRIX_POINT` : 4, 7, 11, 16…) ; Nid = ses points au prix d'autant d'achats ; Multi à part. `PRIX_VALEUR`, `REGLES`, `VALEUR_STATS`, `IMPACT` gardés pour l'historique, plus utilisés.
- **Équilibrer = changer une valeur de `POINT`** (ce que vaut 1 point d'une stat), jamais une règle. Table de départ : valeurs mesurées du 11/12 (1 point ≈ autant qu'1 g de Poids).
- Tests : `budget-pieces.mjs` ✅ (8,5 M combinaisons, bilan 0, ≥ 1 % partout). Tournoi 400 parties (reel) avant → après : places 3,43-4,86 → 3,35-5,33 ; Forteresse plus forte (3,35, 29 % de top 1), Banquier plus faible (5,33) ; Hydre déjà cassée avant (7,1 → 7,3).
- Aide du jeu (formules, Lames, Glisse, Rebond, Trèfle, Arc, Toile, intro de l'atelier) en points ; traduction anglaise des phrases changées.

## ✅ 15/12 — Corrections de l'audit faites (Louis : « oui, corrige »)
- Chance 🎲 : plus de plafond à 25 niveaux ni de plancher à 15 % (`poidsRaretes`, `chanceMythique`, src/config.js). Valeurs IDENTIQUES jusqu'à 14 niveaux ; au-delà, la part d'offres communes continue de baisser jusqu'à 0 vers 17 niveaux (probabilité : au-delà de 100 % = toujours). `VALEUR_STATS.veine` avait été mesurée avec le plafond (effet seulement au-delà de 14 niveaux).
- Bureau : au moins 1 cafard (Nid ≥ −9) au lieu de 4 (`capacite()`, src/match.js, et tests/monte-carlo.js).
- Textes : Lames « +2,85 % par niveau » (calculé depuis PENTE_GLOBALE, aide : ×1,29 à +10, ×1,8 à +28) ; Précision « lancer PARFAIT : +25 % de Rotation et d'Élan » (+ traduction anglaise) ; commentaire obsolète des achats dégressifs corrigé.
- ⚠️ Le 11/12 à 22:31, 5 fichiers (bots, config, aide-stats, match, stats) avaient été remplis de zéros sur le PC (écriture coupée) : restaurés depuis git le 15/12, rien de publié n'était abîmé.
- Reste en attente de Louis : choix « valeur mesurée » ou « points fixes » (partie 4 du PDF), pistes JcJ (partie 5).

## 🔎 11/12 — Audit des calculs (docs/AUDIT-CALCULS-11-12.pdf)
- Formules validées intactes (linéaires, dégâts en tr/min, usure linéaire, pas de fatigue ni de mort subite).
- **Écarts trouvés, NON corrigés (attendre son feu vert)** : Chance 🎲 plafonnée à 25 niveaux + plancher 0,15 des raretés (`poidsRaretes`, `chanceMythique` dans src/config.js, depuis le 26/11) ; minimum de 4 cafards (`capacite()`, src/match.js) alors que le Nid descend à −9 ; textes faux : Lames « +5 %/niveau » (réel +2,85 % par niveau de pièce) et Précision « +8 % » (réel +25 %, `BONUS_PARFAIT`).
- **Question posée à Louis** : garder le budget des pièces en VALEUR mesurée (places, `VALEUR_STATS`) ou passer à SES points fixes (1 point = un effet fixe par stat, même nombre de points en + et en − par pièce, même prix par point) — recommandation : points fixes, avec une table de conversion remplie depuis les mesures actuelles.
- Piste JcJ : journal de partie anonyme (Supabase/Firebase), puis adversaires « fantômes » (toupies réelles des joueurs), saisons et seuils (> 55 % de top 4 = trop fort).
- Session locale « PC de Louis ↔ téléphone » (Remote Control) : Louis pilote ce PC (Blender compris) depuis l'appli Claude de son téléphone.

## ✅ 10/12 (soir, PC de Louis) — Blender : les 9 pièces spécialisées + le ressort spirale refaits
- Script : `outils/blender/pieces5.py` (Blender 5.3 en ligne de commande : `blender -b -P outils/blender/pieces5.py -- [fonctions]`, sans argument = les 10). Un .glb par id dans `assets/modeles/`, branchés par id dans `MODELES_DISPO` (src/topMesh.js). Forme = stat (règle 5) :
  - `couronne-amulettes` (Veine) : jonc torsadé + 6 grosses breloques porte-bonheur (trèfle, fer à cheval, œil nazar, cœur, sapèque, dé) ;
  - `couronne-rempart` (Blocage) : rempart de 16 plaques rivetées, merlons réguliers, écussons dorés, corniche ;
  - `couronne-cerceau` (Diamètre) : grand cerceau tenu par 16 rayons tendus en cône (tendeurs dorés) ;
  - `pointe-pivot` (Combo) : cardan à 2 anneaux orthogonaux autour d'une rotule, flèche courbe « vire sec » sur la platine ;
  - `pointe-rubis` (Endurance) : gros rubis taillé serti de 4 griffes, rubis percé d'horlogerie, côtes de Genève ;
  - `pointe-chercheuse` (Agressivité) : torpille à bec d'aigle, 4 ailettes, lentille chercheuse lumineuse ;
  - `ame-pepite` (Chance) : pépite d'or anguleuse, prismes de quartz, grains d'or ;
  - `ame-enclume` (Poids) : enclume classique (bigorne, taille pincée), marteau couché, fer chauffé au rouge ;
  - `ame-araignee` (Toile) : araignée mécanique sur sa toile (12 rayons + spirale), pattes posées sur la toile.
- 3 passes (v1 → critique → v2 → agent critique noté sur 10 → v3 sur les plus faibles : chercheuse, pivot, enclume, amulettes, pépite, rempart, cerceau, rubis, araignée, ressort).
- **Ressort spirale** : nouveau look = ressort en VOLUTE (ruban d'acier enroulé en cône, 6 spires qui rentrent les unes dans les autres, coupelle dorée côté butée, queue recourbée côté pied), logé dans la place libre du manche (z 34-74 mm, rayon intérieur ≥ 7,3 mm, au-dessus des voyants et du pignon du pied). **Vérifié sans AUCUNE collision** avec les 7 engrenages, au repos et ressort comprimé : `tests/ressort-collisions.html` (chaque sommet du ressort testé contre toutes les autres pièces du lanceur ; `?ressort=id1,id2` pour d'autres ressorts — l'ancien `ressort-standard` traverse le boîtier au repos, c'est son look d'origine).
- Repli sans modèle (src/lanceurMesh.js) : même volute en ruban procédural (`ruban(..., { avance, depart })`).

## 🆕 10/12 (suite) — Bots : la Ferme joue vraiment l'argent
- **Modèle des lancers de bots** (`jouerLancerBot`, bots.js), calé sur le test réel de Louis : le plafond de cafards écrasés suit maintenant la densité du bureau (√(capacité/10), Nid), l'aspiration du Tourbillon (1 + 0,5 √(tornade/0,15)), le Second souffle (+souffle, max +30 %) et la visée (`vise: true` dans la stratégie : ×1,1) ; le Combo compte en SÉRIE (chance d'enchaîner p = 1 − e^(−tués/10 × fenêtre), rang moyen 0,8 (L+1)/2, même formule dégressive que match.js), jamais moins que l'ancien bonus. Toupie sans ces stats : modèle inchangé. Avant, un bot plafonnait à ~3,4-4,4 cafards par lancer quel que soit son Nid, et son Combo valait une série de 2.
- **Moteur** (src/strategies.js) : `phase.max` = { stat: niveaux } au-delà desquels la phase n'achète plus la stat (les premiers paquets se remboursent, les derniers non) ; tests/monte-carlo.js passe aussi les niveaux.
- **Ferme à cafards réécrite** : étapes 1-2 Lames (≤ 3,6) + Nid (≤ 4) + Combo (≤ 3,6) + Tourbillon (≤ 1,8) + Prime (≤ 1,8) ; étapes 3-6 Nid ≤ 6, Combo ≤ 5,4, Tourbillon ≤ 3,6, Prime ≤ 3,6, Second souffle ≤ 1,8, Lames ≤ 7,2 ; puis combat (60 % du surplus) ; vise les cafards ; pièces Ruche (Nid) puis Cyclone (Tourbillon), pointe bille folle puis pivot.
- **Tournoi rapide** (`tournoi-strategies.mjs 600 3 reel`, nouvelles colonnes 💰/lancer et cafards/lancer) : Ferme 22,4 → **29 💰/lancer** (+29 %), 4,1 → 5,0 cafards/lancer, victoires 22 % → 21-23 %, place 3,55 → 3,9 (pas dominante). Essai écarté : pointe pivot (100 % Combo) en 1er choix → 40 💰/lancer mais 30 % de victoires.
- ⚠️ **Mode `jeu`** (parties longues, 25 étapes) : Banquier 1er à 74 % avec ~7 300 💰 d'intérêts : les intérêts de base à 5 % SANS plafond (8/12) se composent. À revoir (plafond, ou taux dégressif) — pas touché ici.

## 🆕 10/12 — Test réel « build argent » de Louis + retouche très légère des prix d'argent
- Test en vraie physique dans le jeu (`__tc2.demarrerTest(0)`, niveaux réglés dans `partie.moi.niveaux`, même lancer droit au centre, puissance 0,95). Build de Louis : Nid +10 (20 cafards), Tourbillon 2, Second souffle 1, Prime 3, Combo 8, + Lames 15 / Puissance 8 pour écraser un cafard d'un coup. 💰 par lancer (hors intérêts) :
  - toupie de base : 7, 6, 6 (étape 1) ; 13, 4 (étape 2) ;
  - dégâts seuls (Lames 15, Puissance 8) : 11, 5, 6 ; 16, 13 ;
  - **build de Louis, Combo 8** : 21 (10 cafards), 19, 45 ; 68, 38, 37 (étape 2) ; 44, 56 (étape 3) → **~48 💰/lancer à l'étape 2, ~145 par étape**, 10 à 16 cafards écrasés sur 20 (la toupie tourne ~10 s), combo max 4 à 10 ;
  - Combo 14 : 42, 41 (étape 1) ; 44, 79, 57 (étape 2) → ~60 💰/lancer.
- Coût en boutique (paquets communs) : partie argent du build ≈ 1 913 💰 (Nid +10 : 876, Combo 8 : 707, Tourbillon 165, Prime 105, Souffle 60) ; Combo 14 seul : 2 673 💰 (prix au carré : les derniers niveaux ne se remboursent jamais dans une partie de ~12 étapes). Les premiers paquets sont très rentables (Combo 13, Nid 9 puis 17, Prime 22).
- Constat : l'argent marche bien quand on JOUE pour (×3 par rapport aux dégâts seuls) ; les bots ne savent pas le faire (src/data/strategies.js : ils n'achètent pas Nid + Combo + Tourbillon ensemble et ne visent pas). À revoir côté stratégies, pas côté prix.
- Retouche (Louis : « très, très légèrement ») : PRIX_VALEUR nid 1,7 → 1,6, combo 0,6 → 0,55, prime 1 → 0,95 ; partie argent du build 1 913 → 1 800 💰. Tournoi rapide (300 parties, reel) : inchangé au bruit près.
- À noter : les intérêts de base sont maintenant 5 % de l'argent gardé SANS plafond (8/12) : avec ce build, +20 💰/manche vers 400 💰 gardés (intérêts composés) — à surveiller avec le thésauriseur.

## 🆕 9/12 — Inertie rétablie, toupies rapides, grande passe d'équilibrage
- Inertie = % de réduction des dégâts reçus de la toupie adverse (l'essai « inverse des Lames » est annulé).
- `CHOC.vitessePropre` 0,8 (physics.js) : chaque toupie frappe surtout avec SA vitesse d'approche (avant, foncer faisait autant mal à soi qu'à l'autre : Élan 0 % de victoires contre la base).
- `tests/equilibrage/grande-passe.sh N1 N2` : MC stratèges + grille → courbes → VALEUR_STATS (pieces.js) → PRIX_VALEUR (boutique.js) → budget, 1er coup → validation. ~1 h 15 pour 2 400 + 800 parties. Log : `tests/equilibrage/sorties/grande-passe.txt`.
- Passe 1 (validation, place moyenne) : Bolide 2,60, Increvable 2,91, Marathonien 3,97, Artilleur 4,01, Assaut 4,10, Banquier 4,68, Hydre 5,00, Ferme 5,32, Orpailleur 5,93, Forteresse 6,48 (avant : 2,59 → 7,13). Duels 15,1 s, 11,3 étapes. Passe 2.
- Passe 2 (1 600 + 800 parties) : Increvable 2,51, Bolide 3,24, Marathonien 3,29, Assaut 4,11, Hydre 4,61, Artilleur 4,70, Banquier 4,83, Ferme 5,44, Forteresse 6,01, Orpailleur 6,25. Duels 15,8 s. Restent faibles : Orpailleur, Forteresse, Ferme (à revoir côté stratégie/pièces : âme fer, pointe foreuse, base écailles, base trésor), pas par les prix.
- Pièces revues (10/12, 800 parties) : Increvable 2,66, Bolide 3,03, Marathonien 3,40, Assaut 3,98, Hydre 4,45, Artilleur 4,59, Banquier 4,87, Forteresse 5,67 (6,01), Ferme 5,81 (5,44), Orpailleur 6,54 (6,25). Les malus déplacés vers l'Élan (stat peu chère) réduisent aussi le budget des gains : Ferme et Orpailleur ne remontent pas. Piste suivante : leurs STRATÉGIES (Orpailleur vise top 6 et garde son argent pour le Multi-lancer ; parties de ~11 étapes trop courtes pour rentabiliser).
- Stratégies Ferme/Orpailleur réécrites (dégâts d'abord, 10/12, 800 parties) : Ferme 5,81 → 5,44 (derniers 23 % → 11 %, victoires 1,7 %), Orpailleur 6,54 → 6,39 (0 victoire, 28 % derniers) ; Banquier 5,42 (bruit ±0,3 entre deux validations). Ils survivent mieux mais ne gagnent jamais : leurs pièces (fer à cheval surtout) manquent de force en duel final.
- Budget commun 0,5 (10/12, 800 parties) : Increvable 1,92 (39 % de victoires), **Marathonien 2,28 (56 %)**, Artilleur 4,09, Assaut 4,61, Forteresse 4,67, Bolide 4,73, Hydre 4,85, Banquier 5,05, Ferme 6,17, Orpailleur 6,62 ; parties plus longues (14,3 étapes, duels 18,5 s). Pièces plus petites → les achats d'Endurance/Inertie dominent. Grande passe n°3 lancée pour recaler valeurs et prix.
- Essais (10/12, 800 parties chacun) : prix ×3,5 (Endurance 2,55, Rotation 2,75, Inertie 3,2, publiés) → Increvable 1,74 (50 %), Marathonien 2,51 ; + K 48 (non publié) → Increvable 1,82 (56 %), Marathonien 3,13, duels 16,3 s. Cause probable : Vitalité sous-évaluée (0,086) → Base cœur +13 niveaux (+15 PV) ; Increvable = Base cœur + Âme phénix. Piste : VALEUR_STATS.vitalite ~0,3.
- Vitalité 0,3 (11/12, 800 parties) : Increvable 2,19 (34 %, contre 50 %), Marathonien 2,63 (42 %), Artilleur 4,38, Foreuse/Forteresse 4,30, Ferme 4,53 (29 % de victoires !), Assaut 4,87, Bolide 4,95, Banquier 5,34, Hydre 5,43, Orpailleur 6,38. Écart-type 0,94 (1,17 avant). Reste : Marathonien/Increvable encore devant, Orpailleur dernier.

## 🆕 Topo pour la session Cloud (8/12) — grande passe d'équilibrage + fin de duel
> **Monte-Carlo en vraie physique SANS Python sur le PC** : la fonction de `tests/monte-carlo.js` est copiée dans `tests/equilibrage/sorties/mc-fn.js` (imports en `/src/...`), lancée en boucle dans 5-6 onglets du navigateur par `mc-boucle.js` (GRILLE + stratégies) ou `mc-boucle-strat.js` (stratégies seules), résultats compacts dans `window.__rows` puis agrégés (`{change:{k:[n,Σplace,Σplace²]}, strat:{k:[n,Σplace,top1,top4,étapes]}}`). ~1 000 parties ≈ 2 h. Ces fichiers sont ignorés par git (sorties/).
- **Mesure** (1 067 parties, 8 bots stratèges, grille de stats, prix du 7/12) : témoin 4,71. Valeur C (places par niveau, forme 4 ln(1+L/4)) : Inertie 0,55, Endurance 0,41, Puissance 0,32, Souffle 0,29, Poids 0,26, Tornade 0,20, Précision 0,16, Feu 0,15 ; tout l'argent (Prime, Tirelire, Veine, Chance, Combo, Nid) ≈ 0 à ce bruit (±0,25 place par point). Stratégies (8 premières seulement, bug de rotation corrigé depuis) : **Marathonien 1,87 (63 % de top 1)**, Artilleur 3,15, Forteresse 3,22, Bolide 3,87, Assaut 5,13, Orpailleur 5,65, Ferme 5,70, Banquier 7,41.
- **Appliqué (Louis : « on change uniquement le prix des améliorations, en valeur les unes par rapport aux autres »)** : `PRIX_VALEUR` (boutique.js, écrit par `tests/equilibrage/prix-depuis-valeurs.mjs courbes.json --ecrire`) = coefficient sur la courbe de prix de chaque stat, (valeur d'un paquet ÷ prix)^0,6, moyenne géométrique 1, borné 0,6-2. Endurance, Inertie, Puissance, Poids ×2 ; Précision ×1,7 ; Souffle ×1,4 ; Nid ×1,2 ; Équilibre ×1,15 ; Feu ×0,95 ; la plupart ×0,85 ; Tornade ×0,8 ; Arc, Toile ×0,7 ; Prime, Combo, Veine ×0,65 ; Blocage, Chance, Tirelire ×0,6. La fréquence des offres garde le prix de BASE (`a.base`).
- **VALEUR_STATS** (pièces) : moyenne géométrique ancienne × nouvelle remise à l'échelle (`melanger-valeurs.mjs`) : une passe ne fait que la moitié du chemin (bruit). `budget-pieces.mjs` OK ; pire 1er coup 235 %.
- **Contrôle après** (135 parties en vraie physique, stratégies seules, 10 stratégies, nouveaux prix + VALEUR_STATS) : Increvable 2,59, **Marathonien 2,96 (43 % de top 1, contre 63 %)**, Bolide 3,56, Hydre 3,67, Artilleur 3,92, Assaut 4,45, Forteresse 5,21, Ferme 5,79, Orpailleur 5,86, **Banquier 7,13**. Mieux mais encore très étalé : les stratégies d'argent restent faibles (≈ 12 étapes par partie, l'argent n'a pas le temps de rapporter). Prochaine passe : itérer `prix-depuis-valeurs.mjs` (EXPO 0,6 → 1) ou revoir les stratégies Banquier/Orpailleur/Ferme ; le bug de rotation (seules les 8 premières stratégies jouaient dans mc-fn.js, n=1) est corrigé dans la copie navigateur, à reporter dans `tests/monte-carlo.js` si besoin.
- **Fin de duel, corrigé après essai** : le duel pouvait être en accéléré ×8 au moment de la chute (ralenti invisible) → retour à ×1 dès la 1re chute (match.js) ; le % suit la toupie gagnante sans sortir de l'écran (il était coupé en haut).
- **Bug Nid** : le ×0,85 du 7/12 faisait 1 Nid acheté → 0 cafard ; retiré (le Nid s'équilibre par son prix).
- **Intérêts décimaux** : `interetMax` à 0,1 près, la fraction se cumule d'une manche à l'autre (`interetsManche`, stats.js ; `resteInterets` dans la partie et chez les bots).
- **Atelier** : chaque pièce s'affiche à son niveau max possédé (`niveauxAuMax`, save.js, à chaque ouverture).
- **Cafards** : vitesse ×2 automatique à 1,5 s, ×3 à 4 s (`PARTIE.accelCafards`).
- **Fin de duel** : ralenti ×0,25 pendant 1,5 s + zoom serré sur la toupie qui tombe (`ralentiChute`, `partie.chuteVue`) ; puis % au-dessus de la toupie gagnante, explication, 14 gouttes drainées vers la ligne de l'adversaire (`drainer`, main.js).
- **Âme du dragon v9** : socle fantasy (runes qui pulsent en jeu via `userData.pulse`, cristaux, anneau d'or), trésor refait, ailes hors du trésor.
- **Idées pour récompenser l'early-game à 8 (proposées à Louis, PAS codées)** — 2 agents critiques. Cause principale selon le joueur critique : entre bots, `resteSimule` = 2-10 % → parties de ~25 étapes où l'économie (Orpailleur, Ferme) rattrape tout. Pistes : dégâts réalistes entre bots (`0,15 + 0,5 × (1 − force perdant/force gagnant)`, borné 0,1-0,7) ; égalité = minimum × multiplicateur d'étape ; or de victoire + séries (`bonusSerie [0,1,1,2,3]`) ; pillage (10 % de l'argent gardé du perdant, max 5) ; minimum 4 + étape. Plus de PV aux cafards : effet faible au modèle. Le tournoi passe aussi le n° du lancer dans l'étape au lieu du compteur global (à vérifier).

## 🆕 8/12 — plafonds levés + équilibrage ESTIMÉ (sans simulation)
- Plus aucun maximum : barres qui débordent, Rebond, Second souffle ÷2 à chaque coup mais 1er gain sans maximum et rotation au-delà du départ, Tirelire option A (5 %/manche × Tirelire, sans plafond), zone PARFAIT, toiles et projection ;  trampoline = accélère toujours, bord normal = 100 % vers 58 niveaux de Rebond (`PENTE_VITESSE_BORD` 0,01).
- Valeurs estimées : `VALEUR_STATS` tirelire 0,191 → 0,23, rebond 0,136 → 0,09 ; `PRIX_VALEUR` tirelire 0,6 → 0,7, rebond 0,85 → 0,6. budget-pieces OK, pire 1er coup 238 %. Revenu de base −10 % (intérêts 5 % au lieu de 3 💰 fixes).
- Plancher des stats : 1 % (8/12, Louis) — protection des pièces avec `STAT_MINI` 0,01 (pieces.js) : le pire assortiment garde au moins 1 % de chaque stat, aucune stat négative ; pire 1er coup 214 %.
- Pièces (8/12) : rabot ciblé des malus extrêmes + ampleur minimale 0,55 place (`AMPLEUR_MINI`, `p.ampleur`, pieces.js) ; 8 pièces avec un 2e malus (Rebond, Précision ou Rotation) ; effet médian 0,78 place, minimum 0,30 (Engrenage rouillé, puis Grand engrenage, Turbo, Ressort souple 0,43 : malus déjà au plancher) ; pire 1er coup 317 %.
- Nid (9/12) : demi-cafards (boutique rare 0,5 / épique 1 / légendaire 1,5), valeur 0,45 ; boutique : même taux par rareté pour toutes les stats, Multi mythique 0,5 % ; vie des cafards ×2,35/×1,9/×1,45 aux étapes 1-3 ; argent de départ 15 💰.
- **À faire en priorité** : vraie passe Monte-Carlo (chaine-valeurs.sh + prix-depuis-valeurs.mjs) pour confirmer ces estimations, et thésauriseur (`THESAURISE=1`) avec la nouvelle Tirelire.

## 🆕 Topo pour la session Cloud (7/12) — tout ce que Louis a fait changer sur son PC
> Session PC du 7/12, commits c28fff8 → d1a3b15, tous publiés (main + gh-pages). Le PC n'a ni Python ni Playwright : **toutes les mesures Monte-Carlo sont pour toi.**

### 🆕 Suite du 7/12 (soir) — à lire d'abord
- **Stratégies de bots par build** (Louis : « une stratégie pour chaque toupie, puis équilibrer les toupies entre elles ») : 10 archétypes (Banquier, Ferme à cafards, Orpailleur, Assaut, Bolide, Forteresse, Marathonien, Artilleur, Hydre, Increvable) écrits par un agent game designer + stratège dans `docs/STRATEGIES-BOTS.md` (place visée, signes trop fort / trop faible, leviers, qui bat qui), données dans `src/data/strategies.js`, moteur pur `src/strategies.js` (phases : conditions PV / étape / argent → achats par priorité, argent gardé, part du surplus, relances). 75 % des bots du jeu en ont une (`PART_BOTS_STRATEGES`, bots.js).
- **Tournoi rapide** `node tests/equilibrage/tournoi-strategies.mjs [parties] [niveau pièces] [jeu|reel]` (modèle SANS physique de bots.js). Résultat (300 parties, pièces niv 3) : en parties longues (`jeu`, PV entre bots 2-10 %), **Orpailleur 1er à 88 %** (il thésaurise puis achète le Multi-lancer : 2,3 toupies en fin de partie), Ferme 2e (3,0) ; en parties courtes (`reel`, 20-70 %), Forteresse et Increvable devant, Banquier dernier (6,35). ⚠️ `forceDuel` ignore Critique, Blocage, Élan, Rebond, Précision et les pouvoirs : Artilleur, Bolide, Increvable paraissent faibles à tort.
- **Force des pièces** `FORCE_PIECES` 0,45 → **0,6** (Louis : « les pièces ne changent pas assez les stats »). `budget-pieces.mjs` OK (aucune combinaison ne gagne de stats, aucune stat sous 20 %) ; pire 1er coup 163 % → **231 %** (`premier-coup.mjs`) : duels plus tranchés, à surveiller dans la passe Monte-Carlo. Tournoi : classement inchangé.
- **Nerfs appliqués** : Tirelire `TIRELIRE_PAR_NIVEAU` 0,35 → **0,25** ; Nid ×0,85 (et arrondi vers 0 : un malus −5,4 fait −5, plus −6) ; Combo pente 0,035 → 0,03 (stats.js).
- **Fin de duel** : le duel se FIGE à la 1re chute (rotations gelées), zoom sur la toupie qui tombe (1,1 s), bandeau « TA TOUPIE GAGNE » (1,4 s), puis les PV ; compte à rebours 3-2-1 « COMBAT ! » entre deux humains (`COMPTE_A_REBOURS_HUMAIN`, presentation.js). Le 21 % / 29 % de Louis = bug de jauge déjà corrigé (01d792a).
- **Lisibilité** : décimales partout (`nb()` dans stats.js : 1,2 g → 1,4 g), cartes de pièce = stats seules + ℹ️ pour la description, offres de boutique en une ligne « avant → après ». Petits outils communs dans `src/outils.js`.
- **Âme du dragon v7** (`outils/blender/dragon5.py`) : toute la chair (corps, cou, crâne, mâchoire, joues, bras, pattes) fondue en UNE surface par remaillage voxel (plus aucun creux), UV recalculés le long de la colonne ; tête retravaillée en 3 passes avec un agent critique (ressemblance 5 → 7/10).

### ⚠️ À FAIRE en Cloud, par ordre de priorité
0. **Tournoi des stratégies en vraie physique** : `STRATEGIES=1 node tests/monte-carlo.js …` (chaque joueur reçoit une stratégie de `src/data/strategies.js`), comparer avec `tournoi-strategies.mjs`, puis équilibrer d'après `docs/STRATEGIES-BOTS.md` (constats de l'agent : Prime + Tirelire sur la même pièce trop forts, la boutique pousse tout le monde vers Rotation + Inertie car toutes les stats coûtent pareil, Chance faible, Multi-lancer décisif en fin de partie). Simplification connue : entre bots, `resteSimule` = 2-10 % (presque toujours le minimum de 5 PV).
1. **Remesurer `VALEUR_STATS` à PENTE 0,57** (elles datent de 0,475) : `tests/equilibrage/chaine-valeurs.sh` (Monte-Carlo), puis `budget-pieces.mjs`.
2. **Dans la même passe, la grosse passe d'équilibrage de l'argent** (demande de Louis) : **tirelire** (0,371, mesuré avec l'ANCIENNE Tirelire exponentielle → maintenant trop cher), **prime** (0,481), **nid** (0,326). Le Nid est la meilleure stat d'argent au modèle (estimation haute) : vérifier qu'il ne l'est pas en vrai.
3. **Test du thésauriseur** (Louis : « les bots gardent leur argent, ne dépensent qu'à partir de 1000 💰, et alors 50 % ; avec toutes les meilleures pièces Tirelire ») : `THESAURISE=1 node tests/monte-carlo.js …` (le joueur 0 prend pointe-piece, base-coffre, couronne-tirelire, ame-dragon et thésaurise ; sortie : `thes`, `interets`, `argentMax`). Relever sa place moyenne avec `SEUIL=1000`, puis `SEUIL=55` et `SEUIL=100` (`PART=0.5`) : la Tirelire actuelle ne doit plus jamais être la meilleure stratégie.
4. Vérifier que les **bots** (`bots.js`, même `interets()`) gardent un rythme de partie normal avec la nouvelle Tirelire.

### Règles changées (décisions de Louis)
- **Tirelire nerfée** : intérêts = +1 💰 par tranche de 5 💰 gardés, **toujours plafonnés** ; la Tirelire **monte le plafond** au lieu de le supprimer : `interetMax = round(3 × (1 + 0,25 × PENTE × Tirelire))` (0,35 jusqu au 7/12 soir) (3 sans Tirelire, 6 avec Âme dragon niv 5, 11 avec les 4 meilleures pièces niv 5). `tauxInteret` supprimé partout (stats.js, ui.js, aide-stats.js, config.js). Pourquoi : l'ancien « plus de plafond, × taux par tranche » faisait des intérêts composés. Sans écraser un cafard, en 45 manches : Âme dragon niv 1 = 406 000 💰 avant → 272 💰 maintenant (départ : 230). Thésauriseur (ancienne règle) : 6 831 💰 dépensés à la manche 20 contre 237 pour un joueur normal (×29) ; règle actuelle : n'atteint jamais 1000 💰.
- **Minimum de PV remis** (retiré le 3/12) : défaite = % de vie restant au gagnant, **au moins 5 PV**, puis × 2 dès l'étape 6 ; égalité 5 PV. `degatsPV` (match.js), textes de l'aide et du prochain duel, ligne « X % → minimum 5 PV » de fin de duel (`animerPV`, main.js) ; `tests/monte-carlo.js` aligné. La règle « aucun min ni max dans les dégâts » plus bas ne vaut plus pour les PV.
- **Améliorations ×3** (×2,5 trop faible) : `PENTE_GLOBALE` 0,475 → **0,57** (niveau acheté 0,6 inchangé). Pire 1er coup 131 % → 163 %, base contre base 23 % ; `budget-pieces.mjs` OK.

### Bugs corrigés
- **Jauge du duel** (Louis : « il restait ~30 %, j'ai enlevé 43 PV ») : le nombre écrit sur la jauge (sous 50 %) oubliait de diviser par (1 − seuil de chute). Seuil 30 % : « 30 % » affichés = 43 % réels = 43 PV. `src/fx.js` : nombre = largeur de la barre = PV retirés (`restePct`, match.js). Les dégâts étaient justes.
- **Plateau figé pendant les attentes multijoueur** (capture de Louis : lasers et toile sur « En attente des autres joueurs (1/2 prêts) ») : rien ne vieillit pendant une attente, et l'attente avant un lancer contre les cafards ne vidait pas le plateau. `plateauVide()` (match.js), appelée dans les 3 attentes (cafards multi, duel multi, duel ami) : toupies, lasers, flammes, effets, toiles des toupies (`viderToilesToupies`, bugs.js ; celles des araignées restent) et lasers reçus de l'ami (`A.lasers`, jamais vidés avant). Pas testé à deux vrais joueurs.
- **Bandeau « MODE TEST »** fixé à l'écran retiré (PC et téléphone) ; le mode test reste visible dans ⚙️ Réglages.

### Outils ajoutés (`tests/equilibrage/`, Node seul, sans physique)
- `argent-passif.mjs [manches]` : argent gagné sans jouer (aucun cafard, aucun achat), par build.
- `argent-actif.mjs [manches] [cafards/lancer] [réserve]` : +3/+6/+12 niveaux de Prime, Nid, Tirelire. Résultat (24 manches, 4 cafards/lancer, 30 💰 gardés), +3 niveaux : Prime +14 %, Nid +20 % (borne haute), Tirelire +12 % (avant : +36 %).
- `argent-thesaurise.mjs [manches] [seuil] [part] [cafards/lancer]` (`ANCIEN=1` = ancienne Tirelire).
- `tests/equilibre.mjs` : 392 erreurs avant comme après (ancien budget linéaire, remplacé par `budget-pieces.mjs`) : obsolète.

## Topo pour la session Cloud (6/12, soir) — fait sur le PC de Louis avec Blender 5.3
- **4 pièces refaites dans Blender** (la liste « À FAIRE PLUS TARD » ci-dessous est soldée) :
  - **Âme dragon v4** (`ame_dragon` dans `outils/blender/ames2.py` ; l'ancienne est gardée en `ame_dragon_v3`) : tête refaite en volumes déformés — crâne en coin massif (4,2 mm de large derrière), arcades lourdes qui débordent, mâchoire articulée ouverte à 40°, gorge sombre, langue (rôle `rubis`), 9 crocs du haut et 8 du bas (2 crocs géants), yeux rôle `oeil` (lumineux), couronne de 7 pics en éventail, cornes rabattues, éperons de joue, barbe ; cou en S plus épais (1,7 → 1,35 mm). Corps, trésor, ailes et pattes : ceux de la v3. Nouvel outil `pique(nom, a, b, r)`.
  - **Base plume** (`base_plume`, `outils/blender/pieces4.py` → `assets/modeles/base-plume.glb`) : construite comme un volant de badminton — moyeu d'alu percé, axe fin, 16 vraies plumes en tuiles (étendard bombé avec UV u = le long / v = en travers, rachis blanc, quelques barbes séparées), fil rouge + fil sombre, jante fine et 5 rayons de carbone. Nouvelle texture **`plume`** dans `topMesh.js` (barbes en chevrons) ; matériau mat, doux, double face.
  - **Couronne tirelire** (`couronne_tirelire` → `couronne-tirelire.glb`) : anneau de céramique rose dodu, 6 fentes cerclées d'or (3 pièces moletées à moitié glissées), filet doré à l'équateur, 6 fleurs d'émail peintes, 2 bouchons dessous ; matériau céramique vernie + `craquelure`.
  - **Pointe pièce d'or** (`pointe_piece` → `pointe-piece.glb`) : pièce debout sur sa tranche (90 stries fines, listel, grènetis, cafard frappé sur chaque face), pincée entre deux mâchoires d'acier serrées par 2 vis dorées, sous un collier sombre.
- **Code** (`src/topMesh.js`) : `MODELES_DISPO` + `pointe-piece`, `base-plume`, `couronne-tirelire` ; `nomModele(slot, p)` : une pièce dont l'**id** a son propre .glb le prend à la place du modèle de sa forme (base-plume ≠ base-legere) ; les signatures `SIG['base-plume']` et `SIG['pointe-piece']` ne servent plus que de repli si le modèle n'est pas chargé.
- **Outils ajoutés** : `outils/serveur-local.js` (serveur statique Node, port 8123 : le PC de Louis n'a pas Python) ; dans `pieces4.py`, mode **`apercu`** = rendu de contrôle EEVEE des .glb avec rôles colorés (`APERCU_FOCUS="crane,machoire"` pour un gros plan, `APERCU_VUES="90:15;0:10"`).
- **Commandes sur le PC de Louis** (Blender complet, pas le module bpy) :
  `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/pieces4.py -- base_plume couronne_tirelire pointe_piece`
  `… -b -P outils/blender/ames2.py -- ame_dragon` · aperçu : `… -b -P outils/blender/pieces4.py -- apercu <dossier> ame-dragon base-plume`
  (dans le cloud : `env/bin/python outils/blender/pieces4.py base_plume …` marche aussi, les deux scripts lisent les arguments après `--` ou directement).
- **`outils/versionner.mjs` corrigé** : il plantait sous Windows (chemin `/C:/…`, barres obliques inverses dans la carte d'imports) ; les empreintes ignorent maintenant les fins de ligne (CRLF/LF), donc PC et cloud donnent les mêmes `?v=`.
- Poids : base-plume 409 Ko, couronne-tirelire 326 Ko, pointe-piece 334 Ko, ame-dragon 463 Ko (de l'ordre de base-tirelire, 413 Ko).
- ⚠️ **Refonte graphique en cours dans une autre session** (pièces toutes uniques, boîtes, sortie de pièce) : ces 4 pièces sont déjà faites, ne pas les refaire ; si elle touche `topMesh.js`, garder `nomModele` et les 3 nouvelles entrées de `MODELES_DISPO`.


## ⚡ Reprise rapide (4/12) — à lire en premier dans une nouvelle session
- **✅ FAIT (6/12, refonte graphique)** : toutes les pièces ont une silhouette propre. Celles qui partageaient un modèle sont dessinées dans `src/piecesUniques.js` (24 pièces : elles remplacent la forme partagée ET la signature `SIG` ; plume, tirelire et pièce d'or restent les modèles Blender de Louis) ; engrenages rouillé/horloger et ressorts matelas/spirale/titane par id dans `src/lanceurMesh.js` (`ROUES[id]`, `ruban`). Contrôle visuel : `tests/galerie.html?ids=a,b` (serveur 8123). Boîtes mystère (`src/ouverture3d.js`, emballages `src/magasin3d.js`) : holo, néons, ruban ; ruban qui se dénoue et retombe (`denouer`), ouverture en suspense selon la rareté puis éclat (`definirEclat`, `definirFin` dans main.js). Effets en duel entre joueurs vérifiés chez l'invité (laser, Tesla, toile ; compteur `globalThis.__fxRecus`) ; éclairs élargis. Aucune stat n'a de maximum (8/12) : barres qui débordent (`echelle` dans ui.js), Rebond sans plafond ; Tirelire sans plafond (option A : 5 %/manche × Tirelire, `TAUX_INTERET`), Second souffle ÷2 à chaque coup (1er gain sans maximum) ; Monte-Carlo à refaire. Skin (doublon niveau 5) : roue des familles `roueSkin` (main.js). Test : `__tc2.ouvrirBoites(5)`, `__tc2.cliquerBoites()`. Atelier : vue éclatée cadrée par projection exacte dans la zone libre (`cadrerBoite`, atelier3d.js).
- **Règles décidées par Louis (toujours valables)** :
  - toupie IDENTIQUE contre les cafards et en duel ; aucune règle propre au duel ;
  - aucun min ni max dans les dégâts ; **aucune fatigue, aucune mort subite, aucun plafond artificiel** (seules limites naturelles : Blocage 60 %, au moins 1 cafard…) ; un lancer ou un duel long passe **en accéléré** (après 8 s, jusqu'à ×8) ;
  - **toutes les stats sont dégressives** : bonus 1 + ln(1 + a·L), malus ÷ (1 + a·|L|) ; pouvoirs, Vitalité, Veine, Tirelire, Combo, Nid : D(L) = ln(1 + 0,06·L) ÷ 0,06 ;
  - **pas de triangle de styles** : chaque style peut gagner contre tous s'il est bien joué ;
  - **la Glisse n'influe pas sur l'endurance** ; le poids ne change pas l'usure de rotation (seulement la projection) ;
  - projection 0,008 et 2 % de rotation par contact au bord, comme avant ; bords : un trampoline fait toujours ACCÉLÉRER la toupie (+5 % par bande de base, plus avec le Rebond) ; un bord normal la ralentit, sauf avec énormément de Rebond (vitesse gardée 75 % × (1 + 0,01 × pente × L), 100 % vers 58 niveaux) (8/12) ;
  - **MODÈLE « TOURS PAR MINUTE » (codé le 4/12)** : vie = tr/min ; perte de vitesse LINÉAIRE en % de la vitesse de départ par seconde (`COEF.perte` 3,33 %/s, ÷ Endurance ÷ Inertie), indépendante des tr/min ; chute sous Équilibre × départ ; Endurance AFFICHÉE = (tr/min ÷ départ − seuil) ÷ perte (`tempsRotation`, stats.js) ; contact réciproque : Δω = `CHOC.K` (40) × vitesse d'impact (rapprochement + 0,15 × frottement des rotations) × poids ÷ 20 g × Lames (+5 %/niv, dégressif) × tr/min de l'attaquant ÷ 600 × Inertie de la cible ; Critique, Blocage (sans renvoi), pouvoirs gardés ; plus aucun adoucissement, garde, perçage, recul ni renvoi (`frapperToupie`, physics.js). Libellés : « Endurance » → « Perte de vitesse », « Puissance » → « Rotation » (identifiants internes inchangés, pas de migration). Détail : docs/DEGATS-SIMPLES.md
  - **règle du budget** : chaque pièce perd autant de points qu'elle en gagne (`IMPACT` dans pieces.js ; test `node tests/equilibrage/budget-pieces.mjs`, ~5 millions de combinaisons) ; équilibrage **jugé au classement en fin de partie** (`tests/equilibrage/places.py`), pas sur les duels gagnés ;
  - PV : 100 ; perte = % au-dessus du seuil ÷ √(nombre de toupies) × 1,25 (× 2,5 dès l'étape 6) ; égalité 5 PV ; 1,5 💰 par cafard ; récompenses lentes (fin de partie ≤ 80 🔩).
- **Transparence** : toutes les formules sont générées depuis les vrais réglages (`aideCalculs` dans src/data/aide-stats.js). Toute nouvelle règle doit y être ajoutée.
- **État au 4/12** :
  - **87 pièces**, chacune avec une identité visuelle propre (`SIG` dans topMesh.js : signatures, effets animés `pulse`/`balancier`/`ondule`/`bat`) ; matières dessinées en 512 px (`MOTIF_PIECE`), finition selon la rareté ;
  - âmes modélisées dans Blender : `outils/blender/ames2.py` (bpy : `python3 -m venv env && env/bin/pip install bpy`, à réinstaller dans chaque nouvelle session cloud) ;
  - atelier : recherche par stat (champ 🔎 ou clic sur une barre), filtrée sur l'emplacement ouvert, sinon groupée par type de pièce ;
  - fin de partie : récap « moments forts » ; avant un duel : écran VS (bouton PRÊT, 6 s max) ; panneau 📊 en deux colonnes en duel ;
  - dernière vérification (4/12, modèle tr/min, K = 40) : duels de 16,3 s en moyenne (médiane 15,7 s, 9 % < 5 s, 6 % > 30 s), écart-type des places entre pièces 0,46 (400 parties) ; IMPACT : 14e passe (pieces.js) ; régression : `node tests/equilibrage/regression-impact.mjs sortie.json` ; engrenage double toujours dernier (5,85)
  - Excel du budget : `docs/budget-pieces.xlsx` (que vaut 1 point, détail pièce par pièce) ; le script qui le génère était dans le scratchpad : à recréer si besoin.
- **📊 Équilibrage du 6/12 (300 parties)** : pente globale 0,475 (améliorations ×2,5), niveau acheté 0,6, arène de duel 0,4 (`ARENE_R_DUEL_NEUTRE`, tous terrains), creux `CHOC.cuvette` = 0 (pente 1 testée : 6,6 contacts) ; écart-type des places 0,444 ; duels 17,9 s ; 3,5 contacts par duel, 5 % sans contact ; 15,9 étapes ; lanceur double 4,34e contre 4,57e (241 tr/min, 0,55 m/s) ; PV = % du gagnant, × 2 dès l'étape 6.
- **📊 Équilibrage du 5/12 (soir, 300 parties)** : écart-type des places 0,448 ; 13 étapes par partie ; duels 20,9 s (aucun sous 10 s) ; lanceur double 4,01e contre 4,71e ; PV d'un duel = % de vie du gagnant, sans multiplicateur (Louis, 5/12 ; le ×4/×8 testé est retiré) → parties ~26 étapes en simulation, à raccourcir autrement (PV de départ ?) ; pièces encore à part : âme phénix (2,95e), base pendule (3,04e), couronne tirelire (5,49e).
- **✅ FAIT (5/12, soir) — RÈGLES NETTOYÉES** : tout est LINÉAIRE et sans plafond (docs/DESIGN-STATS.md : règles + cibles de game design) ; `PENTE_GLOBALE` 0,19 et `NIVEAU_ACHAT` 0,5 ; pire 1er coup 60 % (test `tests/equilibrage/premier-coup.mjs`) ; code nettoyé (physics.js : bloc de règles unique ; stats.js : une ligne par stat ; pieces.js sans historique ni correctifs). L'ancienne règle « toutes les stats dégressives » (plus haut) est **obsolète**.
- **✅ FAIT (5/12, lanceur double)** : simulateur à vraies toupies multiples (`DOUBLE=0.5 PARFAIT=0.8`, `tests/equilibrage/double-analyse.py`) ; IMPACT.multi 0,3 → 0,5 : lanceur double 4,53e contre 4,48e (avant 3,70 contre 5,35) ; dégâts sur les cafards × tr/min ÷ 400 ; danse seulement dans les derniers 20 % (`CHOC.danseSeuil`) ; Multi-lancer sans limite (400 × 2,5^achats). **À faire** : écart-type des places 0,61 après ces changements → refaire une passe d'équilibrage des pièces.
- **✅ FAIT (5/12, suite)** : jauge visible dans le tutoriel ; Rebond de base 75 % (`REBOND_BASE`, stats.js) ; écran de panne au démarrage (`__ecranPanne`, index.html) + contexte 3D perdu ; écran VS libère son contexte WebGL ; toupies de duel pré-chargées pendant l'écran VS (`prechargerDuel`, match.js), arrêt sur image seulement pour les gros coups (pire image au lâcher ~550 → ~95 ms). **Pixel 10 Pro de l'ami (puce PowerVR)** : mode sûr automatique (`src/compat.js`, `?sur` / `?complet`) + page `diag.html` (attendre sa capture) ; avant :  : contexte 3D perdu par manque de mémoire graphique → un seul contexte pour l'écran VS, inspecteur créé à la demande, qualité basse d'office si ≤ 4 Go, qualité minimale après une perte de contexte (à confirmer par l'ami). **À suivre** ; l'équilibrage n'a pas été refait après le changement de Rebond.
- **✅ FAIT (5/12)** : tutoriel — bulles fermées au toucher, lancer expliqué en 2 étapes (placer le lanceur, puis viser sur le plateau ; doigt 👆 sur le lanceur via `window.__lanceurEcran`), écran VS « préparation du combat » ajouté aux duels du tutoriel (30 s max).
- **✅ FAIT (4/12)** : modèle « tours par minute » codé, équilibré et publié (voir plus haut). **Pistes** : engrenage double encore trop faible (simulation à 2 toupies réelles), plomb/écailles/âme ressort un peu faibles ; mettre `docs/budget-pieces.xlsx` à jour.
- **⚖️ ÉQUILIBRAGE (4/12, soir)** : la valeur de chaque stat est MESURÉE (`VALEUR_STATS` dans src/data/pieces.js), jamais corrigée pièce par pièce, et les formules ne changent plus.
  - **Mesure** : mode GRILLE de tests/monte-carlo.js (toupie de départ + une seule stat à ±3, ±6, +12 niveaux) → `tests/equilibrage/courbes-stats.py`.
  - **Budget des pièces** : chaque pièce gagne autant de places qu'elle en perd, au niveau 5 ; prix bonus = prix malus = le plus grand des deux (sinon deux pièces opposées battaient la base) ; plancher 0,05.
  - **Corrections** : `tests/equilibrage/impact-par-pieces.mjs` (signal des pièces trop fortes ou trop faibles → valeur des stats).
  - **Validation** : UNE=1 + `une-piece.py` ; écart-type des places des pièces 0,94 → ~0,6-0,7. Grosse simulation aléatoire (2000 parties, niveau 5) : écart-type 0,37 (avant ~0,45), duels 16,3 s, 6,6 % < 5 s ; Âme de miel neutre (4,50).
  - **Restent hors norme** : Âme ressort et Base en plomb (faibles), Âme cyclone (forte). La Glisse en bonus nuit (mesure), et le Blocage et l'Élan valent presque rien dans la simulation.
  - **Valeur de base** : perte de vitesse de déplacement 0,5 (−39 %/s). Blocage sans plafond (1 − 1/(1 + ln(1 + 0,03 L))). Cadence des éclairs et des toiles linéaire avec la vitesse de déplacement.
  - **5/12** :
    - perte de vitesse de déplacement revenue à 0,32 (27 %/s) ;
    - Glisse découplée de la danse aléatoire (`COEF.deriveGlisse` = 0) : elle faisait perdre des places, elle en fait maintenant gagner ;
    - Âme ressort (Rebond, avec Lames − et Équilibre −) et Base en plomb (Poids et Inertie, avec Rebond −, Glisse − et Élan −) repensées ;
    - 2 passes de correction de la valeur des stats : plateau à 0,68 en test « une pièce » (bruit ≈ 0,2).
    - 5 pièces RECOMPOSÉES (mode VARIANTES, 20 puis 6 compositions testées), écart à la toupie de base :
      - Base en plomb (Élan −, Précision −) : +0,03 ;
      - Couronne à ailettes (Inertie −1) : −0,15 ;
      - Ressort spirale (Précision −) : +0,2 ;
      - Âme ressort (Précision −, Lames −) : +0,5 ;
      - Âme cyclone (Perte de vitesse +1,6) : interpolée entre −1,0 et +0,6, à confirmer.
  - **Parties exceptionnelles (5/12)** : les 2 % de joueurs les plus riches finissent 1,4e de moyenne (68 % de victoires), mais perdent autant de duels que la moyenne (3,8) ; seuls 5 % des gagnants ne perdent aucun duel. Piste (à valider par Louis, c'est une valeur mathématique) : moins de dégressivité des achats (`DEGRESSIF_ACHAT` 0,06).
  - **Chaîne complète** : `tests/equilibrage/chaine-valeurs.sh`. ⚠️ monte-carlo.js ne simule qu'UNE toupie pour l'engrenage double.
- **📌 À FAIRE PLUS TARD (Louis, 4/12)** — ✅ **les 4 points sont FAITS le 6/12** (voir « Topo pour la session Cloud » en haut) :
  - refaire l'**Âme dragon** sur le PC de Louis avec Blender (version en ligne : v3 ; v5 annulée). Retours déjà recueillis : agents critiques (tête trop fine, gueule à ouvrir à 40°, couronne de 5 à 7 pics, cou plus épais) et photo de référence de Louis (buste de dragon : gueule ouverte, couronne de pics, arcades lourdes, cou en S) ;
  - ~~refaire la Base plume, la Couronne tirelire et la Pointe pièce d'or~~ (fait le 6/12 : volant de badminton ; tirelire à têtes de cochon ; pièce debout dans une fourche).
- **Propositions en attente de Louis** (agent game design) : parties plus courtes (cycle, PV), récompense minimale garantie, série quotidienne, pitié visible, mission « défi de build », pièce du jour.
- **Outils** : tests/equilibrage/README.md. ⚠️ `tests/monte-carlo.js` n'applique pas le multiplicateur d'étape des PV (`MULT_ETAPE` inutilisé) : sa durée de partie (18 étapes) est surestimée, à corriger.
- **Chantiers ouverts** :
  - duel JcJ pré-calculé puis rejoué (docs/DUEL-REJOUE.md) ;
  - cause exacte du NaN avec le fantôme en multijoueur (`globalThis.__nanInfo`) ;
  - simulation à 2 toupies réelles pour l'engrenage double.
- L'historique détaillé des réglages des 1er au 4/12 est archivé dans `docs/HISTORIQUE-ETAT.md` (ne pas le lire au démarrage).

## Le jeu en bref
- **Jeu de toupies en ligne façon auto-battler** (TFT) avec un côté **gacha / deck-building** (SPAM). Partie à **8 joueurs**
  (bots pour l'instant), **5 vies**, **plateau rond**.
- **Étape** = **3 lancers contre les cafards** (le bureau est rempli à 10 + Nid avant chaque lancer, les survivants restent),
  puis **1 duel**. La boutique est ouverte entre chaque manche. Un duel perdu coûte 1 vie, puis **2 vies à partir de l'étape 6** (décision du 27/11, pour raccourcir les parties ; `degatsDuel` dans `src/config.js`) ;
  un duel ne rapporte ni ne coûte d'argent.
- **Duels : lancers simultanés.** Chaque lancer (angle, puissance) est gardé en mémoire, et les deux toupies partent ensemble quand les deux ont lancé. On a 7 s pour lancer en duel (contre les bots comme contre un ami).
- **Temps limités** (jeu dynamique, en vue du jeu en ligne) : 15 s pour lancer contre les cafards, accélération jusqu'à ×5 si une toupie tourne encore 10 s après le lancer, 25 s de boutique ; réglages dans `PARTIE` (`src/config.js`).
- **Duel** : il n'y a pas de vie ; chaque choc fait perdre de la rotation, et **la première toupie arrêtée perd**.
  L'usure ne démarre qu'une fois les deux toupies lancées.
- **📦 Boutique 3D** (`src/magasin3d.js`) : la caméra va à un comptoir ; petit paquet (1 pièce, 100 🔩) et gros carton (5 pièces, 450 🔩) à cliquer ; les boîtes s'ouvrent **en 3D** (`src/ouverture3d.js`) : vue plongeante sur une table, jusqu'à 5 boîtes ensemble, 4 clics, la vraie pièce 3D sort et brille, puis récapitulatif.
- **🎯 Entraînement** (menu) : mannequin immobile à vie infinie ; dégâts de chaque coup, meilleur coup et meilleur lancer ; sans chrono ni boutique.
- **🤝 Défier un ami** (temps réel, `src/enligne.js` et la fin de `src/match.js`) :
  - code à 5 lettres ou lien `?ami=CODE` ;
  - par défaut, relais MQTT public (EMQX, puis HiveMQ, puis Mosquitto) : ça passe en 4G/5G et en Wi-Fi ; `?p2p` pour la connexion directe (PeerJS) ;
  - l'hôte calcule la physique, l'invité envoie son lancer et voit tout en miroir ;
  - vraie partie à 2 : chacun ses cafards et sa boutique, on s'attend avant chaque duel ; 5 vies, 1 vie par duel perdu ;
  - test local : `?local` (deux onglets).
- **Quitter** : bouton 🏳️ Abandonner (partie), 🚪 Quitter (entraînement, sans confirmation) ou 🚪 Quitter le défi, en bas à gauche, toujours visible (même sur la boutique) ; Échap l'ouvre aussi.
- **Bannir** : 🚫 sur une offre de la boutique (2 clics) : la stat ne sort plus de la partie ; 1 bannissement par partie (`BANNISSEMENTS_MAX`, `src/match.js`).
- **Duels (refonte 27/11, calée au simulateur)** : seule l'Agressivité attire vers l'adversaire (plafond `CHOC.attraction` 0,4) ; sans elle, la toupie part tout droit. L'arène de duel est légèrement creusée (`CHOC.cuvette`, cercles légers au sol) et la « danse » réduite : une toupie ralentie finit au centre, d'où des contacts. La charge compte la vitesse AVANT le rebond (bug corrigé : l'Élan ne frappait pas plus fort). Défense tassée en duel (`partRelative`, `usureTassee`, `inertieDuel`, `masseDuel`, `seuilMaxDuel` dans `CHOC`, `src/physics.js`). Un rebond élastique (stat Rebond) coûte moins de rotation.
- **Malus des pièces pondérés par impact** (`IMPACT` dans `src/data/pieces.js`) : un niveau d'Endurance, de Lames, de Poids, d'Inertie ou d'Équilibre pèse plus qu'un niveau d'Élan, de Glisse ou de Rebond ; les malus sont recalculés pour que bonus et malus pèsent autant (test `tests/equilibre.mjs`).
- **Terrain rebondissant = arène carrée** (duel et atelier ; côtés plats face aux lanceurs). Simulation de billard (2 toupies tout droit) : rond 24 % de duels sans contact, hexagone 7 %, losange 5 %, carré 2 %. Chaque bande accélère de 35 %, jusqu'à 1,9 × la vitesse de lancer (Élan) : `CHOC.rebondBoost` et `CHOC.rebondPlafond`.
- **Lancer au doigt** (téléphone) : glisser sur la bande du bas place le lanceur sans tirer ; toucher le plateau vise et charge la jauge ; lever le doigt tire (`src/launcher.js`).
- **Paramètres** (menu ⚙️) : qualité d'image, ombres, halo, secousses, plein écran, volumes ; `src/parametres.js`.
- **Aucun plafond, rendements dégressifs** : au-delà de 10 niveaux, chaque niveau compte de moins en moins (`degressif` dans `src/stats.js`). Le Nid (rare +1, épique +2, légendaire +3 cafards) et le combo (au-delà de ×2) sont dégressifs eux aussi.
- **Améliorations sans plafond** (sauf Multi-lancer) ; une offre rare coûte plus cher, mais pas au prorata (rare ×1,25, épique ×1,5, légendaire ×2). Pondeuse et Éclairs en chaîne supprimés. Âme de miel : +1 cafard par niveau de pièce (1 à 5).
- **Cafards** : ils **évoluent après chaque duel** (vie plus haute, nouvelles espèces contrées par des stats précises).
- **Toupie choisie avant la partie, verrouillée pendant** : 4 pièces (base, couronne, pointe, âme) et 2 pièces de lanceur
  (engrenage, ressort).
  - **56 pièces** (l'âme d'orage a été retirée et le Fer à cheval ajouté), chacune avec autant de bonus que de malus (vérifié par un test).
  - Les doublons débloquent des niveaux de pièce, qui amplifient bonus ET malus.
- **Stats** : celles du jeu 1 (toupie, lanceur) et le bureau (Nid, Prime, Trèfle, Combo, Tirelire).
- **Boutique** :
  - 6 offres au hasard, achetées par paquets de +3 niveaux ;
  - 4 offres au hasard, avec une rareté (commune, rare ×1,5, épique ×2, légendaire ×3, même prix) que la stat Chance 🎲 améliore ; un achat relance les offres ;
  - relance de plus en plus chère (1, 2, 3, 5, 8… 💰) ;
  - intérêts : +1 💰 par tranche de 5 💰 gardés, plafonné par la Tirelire.
- **Terrains de duel** :
  - rebondissant, collant ou cuve ; ce sont des lots légendaires des boîtes, sans doublon ;
  - en choisir un coûte l'argent de départ ;
  - si les deux joueurs en ont un, la priorité de terrain (points secrets) départage, et à égalité le bureau est neutre.
- **Méta** :
  - boîtes mystère, avec un légendaire garanti toutes les 30 boîtes ;
  - écrous, XP et niveaux ;
  - parties normales ou classées, avec 8 rangs.
- **Hors partie** : **menu principal** (Jouer + mode, Atelier, Boutique de boîtes, Collection).
- **Atelier** :
  - onglets Toupie / Lanceur / Terrain ;
  - quand on clique sur une pièce, **la toupie s'éclate dans son axe** (toutes les pièces s'écartent verticalement, avec un écart plus grand autour de la pièce choisie) et la caméra zoome sur cette pièce ;
  - lanceur : vu de profil et surélevé ; le ressort sort entièrement du manche, le long de son axe, et l'engrenage descend sans pivoter ; la 3D est centrée entre les deux panneaux ;
  - la liste des pièces remplace les emplacements jusqu'au bouton « Retour » ;
  - les stats s'affichent en **barres qui se remplissent**, avec la valeur au survol ;
  - lanceur 3D mécanique : l'engrenage choisi (vraie roue dentée) entraîne un pignon central monté sur le pied ; manche rond à voyants entouré du ressort ; plus de poignée en T ni de plot gradué au sol ; changer de pièce ou de terrain ne rejoue pas le démontage ; **règle 5 de CLAUDE.md : toujours une logique mécanique** ;
  - **glisser pour pivoter, molette ou pincement pour zoomer**, avec un zoom serré sur la pièce choisie ;
  - 🔍 sur chaque pièce ouvre l'**écran d'inspection**.
- **Écran d'inspection** (Collection et atelier) :
  - la pièce grandit au centre, le fond est flou, on peut la faire pivoter et zoomer ;
  - onglets Niv 1 à 5 avec les effets en unités réelles ; bouton « Équiper » dans l'atelier ;
  - on revient avec ← ou un clic sur le fond.
- **Ambiance des menus** : ciel dégradé, 3 projecteurs colorés qui tournent, poussières lumineuses,
  musique lo-fi générée à la volée (bouton 🔊 dans le menu).
- **Pièces adoucies** : niveaux ×0,6 (`FORCE_PIECES` dans `src/data/pieces.js`) ; les effets sont affichés en unités réelles
  (« +7 % de chance de critique », « −5 g »).

- **Retours** : verdict de duel plein écran, pièces qui volent vers le compteur, sons procéduraux (ressort, PARFAIT, métal, tic-tac, jingles) dans `sfx` (`src/audio.js`), halo au sol des toupies.
- **Rendu** : pièces modélisées dans Blender (`assets/modeles`), matériaux vernis, reflets « studio » sur tous les matériaux, halo lumineux (bloom, `vendor/jsm`) et vignettage ; réglages dans `src/scene.js` (`studio()`, `rendre()`).

## Où est quoi
| Sujet | Fichier |
|---|---|
| Réglages d'équilibrage | `src/config.js`, `CHOC` dans `src/physics.js`, `src/data/*.js` |
| Déroulement d'une partie | `src/match.js` ; bots : `src/bots.js` |
| Atelier 3D / lanceur | `src/atelier3d.js`, `src/lanceurMesh.js`, `src/topMesh.js` |
| Interface | `src/ui.js`, `index.html` |
| Règles détaillées | `docs/CONCEPT.md` (à lire seulement si besoin) |
| Jeu 1 | `docs/ANALYSE-TOUPIE-1.md` (à lire seulement si besoin) |

## Outils
- `node tests/equilibre.mjs` : équilibrage des pièces, terrains et boîtes (rapide).
- `tests/lancer-strategies.sh 5 2` : 5 parties par stratégie jouées par un robot, avec synthèse (environ 45 min, en arrière-plan).
- `node tests/duels-sim.js 100` (serveur `python3 -m http.server 8123` d'abord) : milliers de duels sans affichage, build contre build, en quelques secondes. `CHOC='{"cuvette":1.2}'` essaie un réglage sans toucher au code ; `MARGE=1` mesure la valeur de ±2 niveaux de chaque stat.
- Builds en partie complète : `STRATS="elan elanTerrain puissance lames endurance critique agressivite combo" SCRIPT=builds.js tests/lancer-strategies.sh 4 3 dossier` (environ 40 min).
- Dans la console du jeu : `__tc2.demarrerTest(3)` lance directement un duel, `__tc2.demarrerTest(0)` un lancer contre les cafards,
  `__tc2.acceleration = 4` accélère le jeu.
- Menu → **🧪 Mode test** : toutes les pièces au niv 5 et tous les terrains ; la vraie sauvegarde est mise de côté et revient avec « Quitter le mode test ». Plus de bandeau « MODE TEST » à l'écran depuis le 7/12 (Louis : il gênait partout, PC et téléphone) ; on le voit dans ⚙️ Réglages.
- Publication : `node outils/versionner.mjs` (anti-cache), puis `git push origin main` **et** `git push origin main:gh-pages`. Le numéro de version s'affiche au menu. Le jeu est sur https://louisdeeguerry-dev.github.io/toupie-cafard-2/

## Dernières mesures
- **Duels** : environ 13 contacts et 13 s ; à toupies identiques, 7 victoires sur 12 (équitable).
- **Cafards** : environ 3,6 écrasés par lancer (robot qui vise bien).
- **Équilibrage par stratégie** (25/11, 5 parties chacune, bots réalistes, plateau rond, boutique à offres) :

  | Stratégie | Places | Place moyenne | Top 4 | Cafards par lancer, étapes 1 / 2 / 3 / 4+ | Duels gagnés |
  |---|---|---|---|---|---|
  | Sacrifice (économie + duels perdus exprès) | 4, 5, 5, 6, 6 | 5,2 | 1/5 | 4,5 / 3,9 / 3,2 / 3,3 | 7/13 |
  | Économie d'abord | 4, 4, 4, 4, 7 | 4,6 | 4/5 | 4,1 / 2,6 / 3,1 / 3,3 | 8/14 |
  | Mixte | 2, 4, 4, 4, 5 | 3,8 | 4/5 | 4,3 / 4,0 / 3,9 / 4,3 | 14/18 |
  | Puissance | 3, 3, 3, 5, 6 | 4,0 | 3/5 | 4,8 / 4,0 / 3,9 / 3,8 | 13/17 |

  → **Le sacrifice est maintenant clairement puni**, et le mixte comme la puissance font mieux. Les bots sont plus coriaces
  (aucune 1re place pour le robot). Les cafards restent tuables à toutes les étapes (environ 4 par lancer).

- **26/11, boutique à 4 offres avec raretés et Chance** (3 parties par stratégie, échantillon faible) : places moyennes
  sacrifice 5,3, économie 5,7, mixte 5,7, puissance 4,0 ; aucune erreur. Le robot fait moins bien qu'avant : les bots
  achètent encore librement (hors des 4 offres), à corriger.
- **26/11, bots soumis aux mêmes 4 offres** (5 parties par stratégie, robot ×100) : sacrifice 5,8, économie 4,6, mixte 4,6,
  puissance 4,2. Les trois stratégies actives sont à égalité et le sacrifice est puni. Le robot ne dépasse jamais la 3e place.
  Pistes à décider : coût d'un duel perdu plafonné, intérêts par tranche de 10, relances moins chères, cafards en fin de partie.
- **26/11, duel perdu au plus 3 vies et relances 1, 2, 3, 5, 8…** (5 parties par stratégie) : sacrifice 5,6, économie 6,0, mixte 4,2
  (top 4 : 4/5), puissance 4,2. Les parties sont plus longues. L'économie pure est en retrait (2 duels gagnés sur 11) : à surveiller.
- **26/11, duel perdu = 1 vie** (10 parties en économie, robot qui relance) : 5,8 de moyenne, 1 top 4 sur 10, 34 % de duels gagnés,
  environ 27 manches par partie. L'économie pure reste faible ; il faut comparer avec mixte et puissance sous la même règle.
  Comparaison faite : mixte 6,6 et puissance 5,2. Tout le monde recule, car les cafards deviennent trop résistants
  quand la partie atteint 7 étapes (environ 2 tués par lancer).
- **26/11, cafards à +6 %/étape après l'étape 3 et bots plafonnés** : sacrifice 6,8, économie 5,2, mixte 5,8, puissance 6,0.
  Les bots écrasent encore plus de cafards que le robot (4 à 6 contre 2 à 4,6 par lancer) : plafond à caler sur environ 3,5.
- **26/11, bots calés sur environ 3,5 cafards par lancer** : sacrifice 6,6, économie 4,8, mixte 5,8, puissance 4,8 ; parties de 22 à 33 manches.
  Économie et puissance sont à égalité, le sacrifice est puni ; le robot plafonne vers la 4e place (sa visée reste simple).
- **27/11, nouvelle économie** (sans pondeuse ni plafonds, rareté plus chère) : sacrifice 6,2, économie 5,6, mixte 5,4, puissance 6,0.
  Les stratégies sont groupées (écart de 0,8), l'argent ne s'emballe plus (10 à 18 💰 au maximum) ; le robot reste un peu sous les bots.

- **27/11, duels au simulateur** (après refonte) : victoires Défaut 76 %, Puissance 74 %, Agressivité 67 %, Élan 37 % (8 % sur le bureau rond, 67 % sur le terrain rebondissant), Lames 36 %, Critique 35 %, Endurance 25 % ; 4 à 8 contacts par duel. Avant : de 3 % (Élan) à 93 % (Endurance), 1 contact.
- **27/11, parties complètes par build** (4 parties chacun, place moyenne sur 8) : Puissance 3,8, Agressivité 4,8, Élan + terrain rebondissant 5,0, Lames 5,5, Critique 6,3, Endurance 6,5, Élan sans terrain 7,0, Combo 7,8. Les duels décident presque tout ; le build Combo (économie) finit dernier : la Combo n'est pas trop forte.

- **27/11, 2e passe (Élan, Puissance)** : poids d'impact mesurés (`IMPACT`), usure de duel 0,22, guidage de l'Agressivité 0,1. Duels au simulateur : Élan 44 % (79 % sur terrain rebondissant), Puissance 69 %, Lames 50 %, Critique 47 %, Agressivité 65 %, Défaut 68 %, Endurance 7 %. Parties complètes (3 par build) : Élan + terrain 3,7, Puissance 4,3, Lames 4,7, Agressivité 4,7, Critique 5,7, Élan sans terrain 6,3, Endurance 6,7, Combo 7,3.

- **27/11, 3e passe (Élan sans terrain, Endurance)** : recul contre les toupies stables (`CHOC.recul` 0,2), `parLames` 0,04, poids Élan 0,35. Simulateur : tous les builds entre 29 et 69 % (Endurance 29 %, Élan bureau rond 19 %). Parties complètes (2 par build, échantillon faible) : Élan + terrain 4,0, Puissance 4,5, Élan 5,0, Critique 5,5, Endurance 6,0, Lames 6,5, Agressivité 6,5, Combo 8,0.

- **28/11, builds spécialisés avec robot malin** (`tests/builds-malins.js` : garde sa spécialité, achète des dégâts s'il écrase moins de 3 cafards par lancer, de la survie s'il perd ses duels ; 3 parties chacun) : Lames 2,0 (19/25 duels), Agressivité 4,0, Élan 5,3, Endurance 5,7, Critique 6,0, Puissance 6,0 (0,5 cafard par lancer), Nid 6,3, Combo 6,7, Feu 7,0, Chance 7,3. Les Lames dominent (les compensations achètent aussi des Lames) ; les builds d'économie (Nid, Combo, Chance) gagnent de l'argent mais perdent leurs duels.

- **28/11, après la passe d'équilibrage** (robot malin, 2 parties par build) : Lames 4,0, Agressivité 4,5, Endurance 4,5, Élan 5,0, Critique 5,5, Nid 6,0, Puissance 6,0, Combo 7,0, Feu 7,0, Chance 7,5.

- **28/11, nouvelles règles** (doré ×2, Nid dégressif, étapes courtes dès l'étape 8, 3 vies dès l'étape 10, Multi-lancer mythique ; robot malin, 2 parties) : Lames 4,0, Agressivité 4,0, Élan 4,5, Combo 5,5, Endurance 5,5, Critique 6,0, Puissance 6,0, Feu 6,5, Chance 7,0, Nid 7,5. Aucune erreur.

## Prochaines étapes possibles
- **Duel PvP pré-calculé puis rejoué (1/12, demande de Louis)** : plan complet dans docs/DUEL-REJOUE.md (simulation hors écran avec graine, replay avec images clés et événements, lecture avec tous les effets). À faire dans une session dédiée.
- **Équilibrage des DUELS (fait 30/11)** : matrice (scratchpad matrice.js, 11 styles, 50 duels/case) : tous entre 37 et 55 % (usureTassee 0,55, crit ×3). Pouvoirs : visuels dans src/pouvoirsFx.js ; Tesla/toile : cadence = rotation × frottement, force = poids (CHOC.masseRef, vRefPouvoir). Monter à 60-80 duels par case (le bruit est de ±6 points à 30). Pistes : recul de l attaquant, enduranceChoc, toile.
- **Vies → PV (30/11)** : 100 PV (16,6 étapes/partie après l'équilibrage du 30/11 ; 40 PV = 9,9) ; fin de duel : gel (`t.fige`, physics.js) + `animerPV` (main.js : zoom, compteur %, « −X PV » vers les cœurs) ; défaite = POINTS de % au-dessus du seuil de chute (30 % − seuil 24 % = 6 PV, `restePct` dans match.js) qui reste au gagnant, somme si plusieurs toupies, ×2 dès l'étape 6, min 5 ; égalité 5 PV. Mort subite après 25 s (`PARTIE.mortSubite`). Tirelire sans plafond (`interets()` dans stats.js). Calibrage : `DEG_MIN=5 PV=50 node tests/monte-carlo.js 240 8` + scratchpad pv-analyse.
- **PV de départ (fait 30/11)** : stat Vitalité (pièces seulement, 2 PV/niveau, `pvDepart` dans stats.js) ; Âme cœur, Base cœur de réserve (forme 'coeur', topMesh.js).
- **Menus refaits (28/11)** : bandeau `#nav` (PC en haut, onglets + profil ⭐🔩📦 + JOUER ; en dessous de 1180 px, logo masqué ; en dessous de 1060 px, icônes seules sauf l'onglet actif) ; sur téléphone, barre d'onglets en bas. Accueil PC en 2 colonnes. La toupie de la vitrine se décale (`placerVitrine` dans `src/scene.js`) : à gauche sur PC, plus haut sur téléphone. **Tutoriel obligatoire** (`src/tutoriel.js`, 10 étapes, événements `window.__tuto`) : 6 lancers et 2 duels contre des bots faciles, 3 pièces offertes à la fin, `save.tutoFait`, bouton « Refaire le tutoriel » dans Réglages. Les robots de test mettent `tutoFait = true`. Pièces de départ sans niveaux (`estDepart`). Collection (onglets, filtres, stats des pièces), boutique (boutons d'achat, cadrage) et défi (Inviter / Rejoindre) refaits aussi.
- **Duels refaits (28/11)** : `CHOC` dans `src/physics.js` (commentaire « Styles de jeu ») : Endurance protège + renvoie, lames percent/multiplient/freinent, fougue de l'Agressivité, élan = moins d'usure. Matrice des affrontements : `MATRICE=1 node tests/duels-sim.js 40`. Triangle mesuré Endurance > Puissance > Lames > Endurance ; Élan pur faible en duel (15 %), Agressivité forte (69 %). Série 5×build (ancien modèle) : Lames 3,8 · Agressivité 4,6 · Combo 4,8 · Endurance 5,2 · Critique 6,0 · Feu 6,4 · Chance 6,8 → Critique 5 %/niv et Feu renforcés. Vérification 2×build (nouveaux duels) : Lames 3,0 · Combo 4,0 · Élan 4,0 · Critique 4,5 · Nid 4,5 · Agressivité 5,0 · Chance 5,0 · Feu 5,5 · Endurance 6,5 · Puissance 8,0 → Puissance relevée (f 0,22). À surveiller : Endurance tue peu de cafards (1,3 par lancer).
- **Builds (28/11)** : 4 emplacements renommables (`save.builds`, `buildActif`, `changerBuild` et `verifierBuilds` dans `src/save.js`) ; l'équipement actif reste `save.equipe` / `niveauxPieces` / `terrain`, recopié dans son emplacement à chaque `sauver`. Atelier en 2 temps (`pageBuilds` dans `src/main.js`) : colonne de gauche avec les noms des builds (clic = équiper + aperçu 3D toupie + lanceur à droite, vue `ensemble` de `atelier3d.js` ; ✏️ renommer, 🗑️ supprimer, ＋ nouveau, 12 max ; « Ouvrir » ou double clic = édition : toupie à gauche, colonne à droite avec une ligne par emplacement et les stats dessous). Textures renforcées (motifs par matière dans `src/topMesh.js`) ; la roche du noyau reste peu visible.
- **Skins mythiques (28/11)** : `src/skins.js` (56 skins nommés, 8 familles : galaxie, lave, néon, cristal, holo, or, bois sculpté, glitch ; matière seulement, silhouette intacte). `save.skins` (obtenus) / `save.skinsOff` (non portés) ; 4 % par boîte (`CHANCE_SKIN`, pièce possédée, jamais en double) ; porter/retirer dans la Collection ; chaque joueur montre SES skins (`creerToupie(…, skins)`), les bots en ont parfois. Idées complètes des agents : `docs/IDEES-SKINS-BUREAUX.md` Traînées (`trainee`/`majTrainees` dans `src/fx.js`, une particule tous les ~2 cm, allégées en qualité basse) et gerbes d'impact par famille (`EFFETS` dans `src/skins.js`) ; set complet = 4 pièces de toupie de la même famille → aura au sol + feu d'artifice à la victoire (`victoireSet` dans `src/match.js`). Les 4 pièces de départ sont toutes Galaxie. Sons d'impact par famille (`sfx.skin` dans `src/audio.js`) ; repère « ✨ Set X n/4 / complet » dans l'atelier (`majSetSkin` dans `src/main.js`).
- **Bureaux (28/11)** : `src/data/bureaux.js` + `appliquerBureau` dans `src/scene.js` (bois, cuisine, établi, espace, fond marin, gâteau, volcan : fond, plateau, table, objets, lumière) ; choix dans l'atelier, onglet Terrain (aperçu sur la vitrine). Duel : au hasard chez soi ou chez l'adversaire (`partie.chezMoi`, contre un ami un duel sur deux chez l'hôte), bandeau « 🏠 Chez toi / ✈️ Chez X » ; l'arène reste décidée par la priorité de terrain.
- **Duel, 28/11 (suite)** : égalité si les deux toupies tombent à moins de 0,3 s (`PARTIE.fenetreEgalite`, `gagne = null`, les deux perdent leurs vies, aussi contre un ami). Feu : flammes plus larges, base 0,5 + 0,1/niv, brûlent les toupies adverses (`CHOC.feuToupie` 0,008, braises visibles). Second souffle en duel : chaque coup porté rend de la rotation (`CHOC.souffleDuel`, build souffle 35 → 59 %). Stats des bords affichées dans l'onglet Terrain (`BORDS` dans physics.js). Audit : toutes les stats de toupie et de lanceur agissent en duel ; les stats d'économie non (voulu). Les « éclairs » (code du jeu 1 dans physics.js) ne sont donnés par aucune stat : fonction morte.
- **Anti one-shot (28/11)** : lames + très grosse vitesse sur terrain rebondissant tuait en 1 coup (jusqu'à 439 % de la rotation adverse). Corrigé : `CHOC.coupMax` 0,6 (plafond progressif par coup), `approcheMax` 0,9 m/s, `parVitesse` 0,16 → 0,08, `elanEndurance` 0,7 → 0,3, `fougue` 1 → 0,4. Simulateur (build `bolide`, DIAG affiche « plus gros coup » et « tués en un coup ») : 0 one-shot, bolide 84 → 70 %. À surveiller : Élan pur 6 %, Endurance 79 %, build Feu 89 % en duel (hybride lames + endurance). Feu contre les cafards : base 0,38 + 0,1/niv, flammes ×0,9 du rayon (à 0,5 et ×1,05, le Feu finissait 1er, place 2,0). Éclairs : laissés de côté (un seul adversaire, pas de chaîne).
- **Passe Élan / Endurance (28/11)** : `usureTassee` 0,25, `glissant` 0,8 (coups glissants), `trainee` 0,05, `feuToupie` 0,004 ; réglages `glissantSeuil` et `charge` (charge d'élan, à 0 : profitait surtout au bolide). Simulateur (40/paire) : Endurance 79 → 65 %, Lames 59 % (battent l'Endurance 64 %), Critique 53 %, bolide 72 % sans one-shot. NON résolu : Élan pur 4 % (pas de dégâts propres, pièces fragiles), Puissance 24 % (elle battait les Lames quand elles s'usaient seules), Feu 88 % (variante lames + élan + âme Flamme). Tension structurelle : frein des lames haut = Puissance > Lames mais Endurance trop forte ; bas = l'inverse.
- **Styles de compétition (28/11, 2e version des duels)** : `docs/DUELS-STYLES.md`. Attaque (Lames, Élan, Agressivité, Critique) > Endurance (Endurance, Glisse, Souffle) > Défense (Poids, Inertie, Équilibre, Diamètre) > Attaque ; Puissance = plus de rotation + coups lourds (`lourd`), gain par niveau 0,15. CHOC : `enduranceChoc` 0 et `renvoi` 0 (l'Endurance ne protège plus), `renvoiDefense` 0,25, `usurePoids` 0,8, `masseDuel` 1, `parVitesse` 0,2, `lamesMult` 1. Mesures : Attaque > Endurance 73 %, Endurance > Défense 100 %, Défense > Attaque 100 % ; hybrides forts (défaut 77 %, endurance+inertie 83 %) ; bolide 34 % (13 % sur rebond contre la toupie de base). Bilan : style de l'adversaire suivant + ce qu'il craint (`styleToupie` dans stats.js). Les passes précédentes (Élan/Endurance, anti one-shot) restent valables pour coupMax, approcheMax, glissant, trainee, usureTassee.
- **Laser (28/11, version de Louis)** : stat `laser` + couronne épique `couronne-prisme`. À chaque rebond sur un mur, une ligne se tend (lanceur → mur, mur → mur ; `nouveauSegment` appelé dans `mur()`). La PREMIÈRE chose qui la traverse (cafard ou toupie adverse) la casse et prend des dégâts ; AUCUNE limite de lignes (Louis), donc petits dégâts par ligne (0,35 + 0,05/niv ; duel `laserToupie` 0,02). Simulateur : laser 50 % (neutre 21 %, rebond 79 %), laser+élan+rebond 58 % (rebond 84 %, à surveiller).
- **Arc électrique (28/11)** : stat `arc` + âme épique `ame-tesla` (bobine Tesla). Charge selon la rotation, éclair à distance sur l'ennemi le plus proche (toupie adverse en priorité), rebonds plafonnés (≤ 3, dégâts ÷2) ; `tirerArc` dans physics.js, `arcToupie` 0,022 → build arc ~66-70 %. Idées rejetées par Louis : Aimant à pièces, Onde sismique, Riposte, Colle (docs/IDEES-STATS.md). À faire : série robots pour laser et arc contre les cafards.
- **REMISE À ZÉRO (28/11)** : `EPOQUE` dans `src/save.js` : toute sauvegarde d'une autre époque est effacée au chargement (jeu vierge + tutoriel ; réglages image/son gardés). Changer la valeur pour une future remise à zéro. Grosse série 2×12 builds (avant ajustements) : Feu 4,0 · Endurance 4,5 · Lames 4,5 · Laser 5,5 · Agressivité 5,5 · Arc 6,0 · Combo 6,0 · Critique 6,0 · Élan 6,5 · Nid 6,5 · Puissance 8,0 · Chance 8,0 → Puissance 0,19/niv + lourd 0,3, Chance 0,03 + 0,025/niv, élanEndurance 0,45, Feu 0,33 + 0,1/niv. Skins par build (`skinsOff` dans chaque build), 0,6 % par boîte.
- **Simulation massive (28/11)** : `node tests/monte-carlo.js 1000 4 sortie.json` (≈ 7 min, 8 joueurs aléatoires par partie, pièces niveau 5, achats aléatoires sans relance/priorité/bannissement, vraie physique sans affichage) puis `node tests/monte-carlo-analyse.js sortie.json` (place moyenne par pièce et par stat la plus achetée, durée des duels). 4 passes × 1000 parties : budget des pièces recalé (`IMPACT` dans pieces.js : Lames 2,1, Tourbillon 2, Souffle 1,4, Élan 0,6, Glisse 0,7…, `POIDS_EQUILIBRAGE.multi` 9), `usureDuel` 0,32, `coupMax` 0,5. Pièces : 3,19-5,78 → 3,62-5,29 (neutre 4,5). Duels : moyenne 12,4 s, médiane 11 s, 25 % entre 10 et 15 s, 10 % au chrono, 10 % < 5 s. Restent un peu fortes : pointe ventouse, âmes Cyclone et Sangsue, couronnes épines et inertie ; un peu faibles : pointe patin, couronne crocs ; Nid (stat) faible.
- **Tutoriel v2 (28/11)** : `src/tutoriel.js` : textes courts + doigt 👆 avec halo sur l'élément à cliquer (`cible`, suit l'élément) ; récompense = 3 petits paquets (`save.boites += 3`), puis 2e partie dans la boutique (Ouvrir → cliquer les boîtes → Continuer → Atelier). Testé de bout en bout (tuto.js du scratchpad).
- **Tesla / Laser (28/11, règles de Louis)** : arc : cadence = rotation actuelle (600 tr = 1 éclair / 3 s, `CHOC.arcPeriode`), dégâts = un coup de la toupie (lames) × arc, pas de propagation (duel arc 41 %). Laser : dégâts × longueur de la ligne (`CHOC.laserLong` 2, rapporté au diamètre du plateau ; laser 60 %, laser+élan+rebond 68 %).
- **28/11, fin** : 3e remise à zéro (`EPOQUE` = '2026-11-29a'). Tutoriel rejouable à tout moment (bouton « 🎓 Tutoriel » à l'accueil et dans Réglages, `demarrer({ tuto: true })`), récompense de 3 paquets une seule fois (`save.tutoRecompense`). Atelier : les 5 niveaux toujours affichés sur chaque pièce (🔒 grisés tant qu'on n'a pas les exemplaires), sauf pièces de départ.
- **28/11, après test du tutoriel** : plus de pente « cuvette » en duel (`CHOC.cuvette` 0 : seules Agressivité et Tourbillon attirent), compensée par `usureDuel` 0,55 (duels : moyenne 12,5 s, médiane 11 s, 9 % au chrono). Bulle du tutoriel placée automatiquement à l'OPPOSÉ de l'élément visé (classe `en-bas`, calculée dans `placerDoigt`), toucher = réduire en pastille ; vérifié PC + Pixel 7 (agent testeur, puis tuto-tel.js : toutes les cibles dégagées) ; plus de doigt pendant le duel. Réglages : « 📖 Comment marche chaque stat » (`src/data/aide-stats.js`, 25 stats expliquées d'après le code).
- **Fluidité** : qualité « Auto » (`src/parametres.js`, `surveillerPerf`), modèles fusionnés par matière (`fusionner` dans `src/topMesh.js`), anticrénelage coupé sur téléphone dense. Base tirelire modélisée (`base_tirelire` dans `outils/blender/toupies.py`).
- **Équilibrage** : série de 5 parties par build en cours le 28/11 (`builds-malins.js`, dossier `scratchpad/malins7`, perdu si la session cloud est fermée) ; à relancer si besoin avec `STRATS=… SCRIPT=builds-malins.js tests/lancer-strategies.sh 5 3 <dossier>`.
- **3D (commencée le 28/11)** : Blender en module Python (`python3 -m venv env && env/bin/pip install bpy`, à refaire à chaque nouvelle session cloud). Le script `outils/blender/toupies.py` génère `assets/modeles/*.glb` ; `src/topMesh.js` les charge (`chargerModeles`, repli sur les formes simples) et leur applique les matériaux du jeu selon le rôle de chaque objet (`corps`, `acier`, `sombre`). Faits : **toutes les formes** de pointes, bases et couronnes (17 modèles) et le **boîtier du lanceur** (environ 1,1 Mo en tout) ; les dents et les lames (nombre selon le niveau), le gyroscope animé et les rivets de niveau restent calculés par le jeu ; les roues dentées du lanceur restent calculées (engrènement exact) ; ressorts à spires de bout jointives. Les **9 âmes** aussi (socle vissé + symbole qui garde la lueur de niveau ; 27 modèles, 1,7 Mo). **Rendu** : matériaux vernis (`MeshPhysicalMaterial`, clearcoat), studio avec 2 bandes de lumière pour les reflets des métaux, halo et éclairage de l'atelier adoucis. **Lanceur** : boîtier, pied et manche modélisés (roues dentées et voyants calculés par le jeu). **Cafards** : pièces de taille unité (abdomen annelé à fente d'élytres, tête à mandibules, pronotum à rebord, patte articulée épineuse) adoptées par `src/bugs.js` (`adopterModeleCafard`) ; espèces, animation et dorés conservés. **Décor** : tasse, pot à crayons, cahier, règle et écrous sur un bureau en bois (`decor-bureau`, couleurs exportées de Blender, `modeleBrut`). **Terrains** (`habiller` dans `src/scene.js`) : bandes rebondissantes à boudin + 5 ressorts, coulures de colle sur le bord collant, pente douce de la cuve (bois continu). Rôle d'un objet = SUFFIXE de son nom (bug corrigé : « c-or-ps » rendait tout doré). **Boîte mystère** : coins de métal rivetés, charnières sur l'axe du couvercle, fermoir doré (`boite-ferrures`). **Éclairage HDRI** : Poly Haven « Studio Small 09 » (CC0, `assets/hdri`, 1,6 Mo) chargé en arrière-plan, repli sur le studio généré ; exposition 0,85. L'hôte `dl.polyhaven.org` est autorisé dans l'environnement cloud. 36 modèles, environ 2,5 Mo.
- **Décidé le 27/11** : 2 vies par duel perdu dès l'étape 6 (fait) ; la Combo est gardée.
- **À reprendre** : Chance, Feu et Combo restent derniers (0 à 1 duel gagné sur 8-9) : ce sont des stats sans effet en duel ; piste : leur donner un petit effet de duel, ou rendre les duels des étapes 1-2 moins décisifs. Puissance : 0,9 cafard par lancer. Piste écartée : frottement de glissement (`CHOC.glissementDuel`), il fige les toupies lentes.
- Retours des agents non traités : liste des pièces qui cache les emplacements dans l'atelier (choix de Louis), argent qui s'emballe en fin de longue partie, barres de stats vides sans explication, texte du terrain trop long, boîte coupée à gauche à l'ouverture (à vérifier).
- **À mesurer** : durée et nombre de contacts des duels depuis la fin de l'attraction forcée (bureau rond neutre surtout) ; si trop peu de contacts, passer aussi le bureau neutre en hexagone.
- **Plan des agents critiques (27/11) : les 7 points sont faits** (fin de duel, téléphone, gains, sons, toupie lisible, cafards, atelier).
  Suite possible : vrais échantillons de chocs de métal (Kenney Impact, CC0) ; musique différente en partie ; décor autour du plateau.
- Faire jouer Louis à l'atelier refait, puis affiner la vitesse et les zooms.
- Relire l'équilibrage avec les résultats ci-dessus (sacrifice, économie, mixte, puissance).
- Questions ouvertes :
  - le lien avec le jeu 1 ;
  - le vrai multijoueur, en temps réel ou en asynchrone ;
  - les montants de la progression ;
  - les saisons de rang.

**29/11** : lien « 📖 Explication des stats » dans l'atelier ; critique ×2 et même chance contre cafards et toupies ; Second souffle dégressif (÷2) ; Tesla = 1 éclair / 1800 tours (`TOURS_ECLAIR`, stats.js) ; offres rares au prix ×1,3 / ×1,6 / ×2,2. Monte-Carlo de 400 parties : critique 4,07, souffle 4,09, Chance 3,95 (neutre = 4,5) ; duels en 12,5 s de moyenne. Pièces à revoir : base-noyau 6,45, pointe-foreuse 5,61 (trop faibles) ; pointe-diamant 3,08, base-plume 3,31 (trop fortes).
**29/11 (suite)** : équilibrage des pièces : IMPACT revu + `AJUST_PIECES` dans pieces.js (facteur par pièce, à affiner par Monte-Carlo). Résultat sur 800 parties : de 3,71 à 5,44 (avant : de 3,08 à 6,45), duels en 12,3 s. Encore un peu hors norme, à cause de la physique plus que des bonus : base-plume, pointe-diamant (fortes) ; base-plomb, âme-aimant, couronne-chaîne (faibles).
**29/11 (physique)** : `CHOC.usureLeger` 0 (une toupie légère ne s'use plus moins vite), `usurePoids` 0,25, `fougue` 0,2. Monte-Carlo : pièces de 3,66 à 5,22, duels en 12,1 s, 6 % des duels vont jusqu'au chrono. Retouche finale non resimulée (âme cyclone, pointe ventouse, couronne à épines, couronne à lames).
**29/11 (fin)** : le poids N'INFLUE PLUS sur le ralentissement (décision de Louis : `usurePoids` et `usureLeger` à 0). `AJUST_PIECES` recalé : pièces de 3,76 à 5,26 sur 800 parties, duels en 12,9 s.
**29/11 (projection)** : en duel, une toupie frappée est projetée selon les dégâts du coup, divisés par son poids ÷ 20 g (`CHOC.projection` 0,008, plafond `projectionMax` 1,2). Le Poids sert donc en attaque comme en défense. Monte-Carlo de 800 parties : pièces de 3,74 à 5,25, duels en 12,4 s (19 % durent moins de 5 s). Idée en attente : plateau neutre plus petit (`ARENE_R` 0,6 → 0,5) pour plus de contacts.
**29/11 (bords)** : les bords rebondissants n'accélèrent plus (`rebondBoost` 1) : ils gardent 100 % de la vitesse et de la rotation.
**29/11 (skins)** : un skin = doublon d'une pièce déjà au niveau 5, tiré parmi 8 familles par pièce (`save.skins` = { pièce: [familles] }, `skinsChoisis` propre à chaque build) ; onglet ✨ Skins dans l'atelier ; bureaux à gagner (`save.bureaux`, `CHANCE_BUREAU` 1 %).
**Prochain chantier** : parties privées multijoueurs (salon de 2 à 8 joueurs, avec ou sans bots) → voir docs/ROOM-MULTI.md (conception et ordre de travail).
**29/11 (duel et salon)** : duel neutre sur un plateau de 55 cm (les cafards et les autres terrains gardent 60 cm) ; défi entre amis avec salon : c'est l'hôte qui lance la partie.
**29/11 (toile et salon)** : stat Lance-toile (`TOURS_TOILE` 2400, `CHOC.toileFrein` et `toileRotation`) et âme Filière d'araignée ; salon d'attente visible dans Défi (`#salonAmi`). Relais MQTT non testable depuis le conteneur (réseau bloqué) : testé en `?local`.
**29/11 (multijoueur)** : parties privées de 2 à 8 joueurs réalisées (`src/multi.js`, voir docs/ROOM-MULTI.md). L'hôte arbitre la partie ; s'il quitte alors que d'autres jouent encore, sa toupie devient un bot et son jeu continue d'arbitrer en arrière-plan.
**29/11 (multijoueur, suite)** : fausses déconnexions corrigées (qos 1 pour les messages de contrôle, délais plus longs, retour d'un joueur cru parti).
**29/11 (fin)** : Agressivité retirée (`attraction` 0 ; seul le Tourbillon attire) ; fin de partie multijoueur corrigée. Duels simulés un peu plus longs (14,7 s en moyenne, sur un plateau de 60 cm dans le simulateur).
**29/11 (mythique)** : pièces mythiques (1 niveau, 1 % par boîte) : engrenage double.
**29/11 (plafonds)** : plus aucun plafond de stat (`coupMax` 0, `approcheMax` ∞). Duels plus brutaux : 30 % durent moins de 5 s.
**29/11 (mêlée)** : mode Mêlée dans les parties privées (match.js, section Mêlée, et multi.js, `lancerMelee`) : sans bots, tous dans la même arène, chacun sa part du bord ; la moitié qui tombe la première perd des vies.
**29/11 (combats épiques)** : `inertieDuel` 1, `lamesMult` 0,5, `vitesseExpo` 0,5, `blindage` 0,7, `coupDoux` 0,15 (aucun plafond, mais plus de one-shot systématique). Option en attente : `cuvette` 0,3, une pente vers le centre qui multiplie les échanges.
**30/11 (dégâts)** : force d'impact = vitesse × poids (`parImpact` 0,26) ; tank : `blindage` 1, `enduranceChoc` 0,3, `masseDuel` sans effet (il n'y a plus de rapport des masses).
**30/11 (styles)** : équilibrage par matrice de 10 styles (scratchpad matrice.js ; tableau docs/equilibrage-combats.xlsx). Inertie et Endurance de la cible appliquées sur le coup réel. Styles entre 32 et 51 % de victoires.
**30/11 (missions)** : src/missions.js (jour, semaine, mois ; événements signalés par `window.__missions`) ; boîtes achetables sans être ouvertes (bouton « Acheter et garder »).
