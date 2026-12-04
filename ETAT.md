# État du projet — Toupie Cafard 2

> À lire au début de chaque session, **à la place** des longs documents. À mettre à jour à la fin de chaque session.
> Dernière mise à jour : 2026-12-03.


## ⚡ Reprise rapide (3/12) — à lire en premier dans une nouvelle session
- **Règles de jeu récentes** :
  - toupie IDENTIQUE contre les cafards et en duel (plus aucun réglage propre au duel) ;
  - plus aucun min ni max dans les dégâts ;
  - PV = % au-dessus du seuil ÷ √(nombre de toupies), ×2 dès l'étape 6, égalité 5 PV, 100 PV ;
  - Blocage en % ;
  - lanceur double = toupies entières et lanceur très affaibli ;
  - Tesla et toile : cadence = rotation × déplacement, force = poids.
- **Transparence** : toutes les formules sont générées depuis les vrais réglages (`aideCalculs` dans src/data/aide-stats.js). Toute nouvelle règle doit y être ajoutée.
- **Outils d'équilibrage** : tests/equilibrage/README.md (simulations, matrice des styles, lanceurs, double, Excel, test multijoueur).
- **En cours au 3/12** : rééquilibrage après les deux changements « toupie identique en duel » et « aucun min/max ». Les duels sont plus courts ; les styles d'attaque et d'endurance sont à vérifier avec la matrice et 800 parties.
- **Fait le 3/12** :
  - **écran VS avant chaque duel** (`src/presentation.js`, appelé par `commencerManche` dans match.js, phase `'presentation'`, puis `ui.presentation` dans main.js) :
    - 3,2 s, moitiés feu et acier, toupie, lanceur et pseudo ;
    - rotation au doigt, bouton Passer ;
    - portrait : moitiés en haut et en bas ;
    - désactivable dans les tests avec `__tc2.sansPresentation` ;
  - `#duelHud` : barre de % de chaque camp en duel ;
  - panneau 📊 : infobulle instantanée, valeurs sous les barres, bloc « ⏱️ En direct » et section Adversaire ;
  - menu ⋯ (Reprendre, Paramètres, Quitter) et bouton ⏩ accélérer ;
  - Âme dragon : son propre visuel (forme `dragon` dans topMesh.js, dragon enroulé sur des pièces d'or) ;
  - plus de coup glissant ; l'angle d'impact compte (face à face > même sens) ;
  - le poids en défense ne change que la projection, pas la rotation perdue.
- **Règle du budget des pièces (3/12, Louis)** : chaque pièce fait perdre exactement autant de POINTS qu'elle en fait gagner (points = niveaux × `IMPACT` dans pieces.js).
  - `AJUST_PIECES` n'est plus appliqué (obsolète) : on équilibre uniquement par la valeur en points des stats.
  - Test : `node tests/equilibrage/budget-pieces.mjs` (1,5 million de combinaisons, à relancer après chaque nouvelle pièce).
  - `IMPACT` a été recalé en 2 passes de régression sur 600 parties. Écart-type des places entre pièces : 0,59 → 0,47 → 0,38.
  - Restent hors norme : âme cyclone 3,39 et âme avare 3,52 (trop fortes) ; base noyau 5,32 et pointe foreuse 5,68 (trop faibles).
- **Grande série du 3/12 (après la règle du budget)** :
  - 1000 parties (`sorties/grand3-*.txt`) : pièces de 3,23 à 5,56, écart-type 0,385 ; duels de 9 s en moyenne (31 % durent moins de 5 s) ; 16 étapes par partie ; lanceurs de 4,23 à 5,03 (ressort double détente le plus faible).
  - Matrice des styles (`sorties/matrice-budget.log`) : très déséquilibrée.
    - Styles d'attaque battus et morts en 1 à 3 s : Laser 3 %, Feu 8 %, Rebond 13 %, Critique 14 %, Rapide 16 %, Attaque lourde 19 %.
    - Styles stables dominants : Équilibrée 69 %, Endurance 57 %, Tank 56 %, Blocage 52 %.
    - Les styles de la matrice n'utilisent pas les pièces : c'est la PHYSIQUE DES DUELS qui avantage la stabilité.
  - Les pièces les plus faibles (pointe foreuse, base noyau, base alu, pointe clou) sont aussi des pièces d'attaque : même cause.
  - **Fait le 3/12, même session** : physique des duels.
    - Bug corrigé : les Lames émoussées multipliaient les dégâts jusqu'à ×20 000.
    - Recul et renvoi divisés par 2 ; Feu (0,009) et Laser (0,025) plus forts contre les toupies.
    - `COEF` dans stats.js : Endurance 0,1/niv, Équilibre 0,03/niv, usure de base 8 %/s (avant 12 %).
    - Dégâts par choc `parImpact` 0,08, `coupDoux` 0,06 ; 1,2 💰 par cafard (avant 1,5).
    - `IMPACT` recalé 4 fois.
  - **Bilan (grand7, 800 parties)** :
    - duels de 14,4 s en moyenne (11 % < 5 s, 5 % au chrono) ;
    - pièces de 3,33 à 5,52, écart-type 0,337 ; lanceur double 4,75 ;
    - 3,6 cafards par lancer.
  - **Reste (matrice-final)** : les styles PURS d'endurance et de défense dominent (Endurance 80 %, Lance-toile 76 %, Tank 74 %) ; l'attaque pure est entre 26 et 34 %.
    - Cause : le Tank paie avec des Lames et de l'Élan, qui ne lui servent pas en duel ; l'attaque paie avec de l'Endurance et de l'Équilibre et tombe seule.
    - En partie complète, c'est compensé (pièces de tank faibles contre les cafards).
    - Piste : un vrai triangle Attaque > Endurance > Défense > Attaque (par ex. les dégâts de l'attaquant croissent avec la légèreté de la cible).
- **Fait le 3/12 (fin de session)** :
  - **85 pièces** (16 nouvelles) : chaque stat rare (Feu, Souffle, Tourbillon, Arc, Toile, Laser, Veine, Tirelire, Nid, Vitalité…) est donnée par 2 à 4 pièces. S'y ajoutent la Couronne à roulement et 19 pièces aux malus remélangés : une pièce lourde ne perd plus d'office de l'Élan ou de la Glisse.
  - **Blender** (`env/bin/python outils/blender/ames2.py`, bpy dans `env/`, à réinstaller dans chaque nouvelle session : `python3 -m venv env && env/bin/pip install bpy`) : Âme dragon, gland, phénix, boussole, ruche.
  - **Textures** (topMesh.js) : 512 px, 8 nouvelles matières (écailles, carbone, mailles, gravure, cuivre, cristal, caoutchouc, bois), une matière par pièce (`MOTIF_PIECE`), finition selon la rareté (`finition`).
  - **Atelier** : recherche de pièces par stat (champ 🔎 ou clic sur une barre de stat).
  - **Physique** :
    - pas de triangle de styles (décision de Louis) ; la Glisse n'influe pas sur l'endurance (`frictionRotation` 0) ;
    - projection revenue à 0,008 et 2 % de rotation par contact au bord, comme avant (Louis : trop de projection, toupies trampoline) ;
    - PLUS DE FATIGUE ni de MORT SUBITE (Louis : on ne nerfe pas les toupies) : le temps accélère après 8 s, jusqu'à ×8 ; filet de sécurité à 120 s de jeu ;
    - aucun plancher ni plafond artificiel (Combo, bords, trampoline) ;
    - renvoi du blocage 0,5, Tesla 0,02 contre les toupies, usure de base 6,5 %/s.
  - **Équilibrage jugé au classement** (`tests/equilibrage/places.py`) : 7 passes sur `IMPACT`. Écart-type des places entre pièces : 0,42 avant la 7e passe ; duels de 13,6 s en moyenne (14 % < 5 s).
  - **Âme dragon v3** (critique d'un agent + référence de Louis) : crâne en coin, gueule ouverte, couronne de pics, pattes sur le trésor.
- **4/12** :
  - **toutes les stats sont dégressives** (bonus : 1 + ln(1 + a·L) ; pouvoirs, Vitalité, Veine, Tirelire, Combo, Nid : D(L) = ln(1 + 0,06·L) ÷ 0,06), annoté dans « Explication des stats » ;
  - **identité visuelle** : `SIG` dans topMesh.js, une signature par pièce qui partageait une forme. Plus 4 âmes à forme propre (trèfle, bourse, patte, pot), des effets animés (`userData.pulse`, `balancier`, `ondule`, `bat`), des âmes ×1,3 et des corrections tirées de la critique d'un agent ;
  - **récap « moments forts »** en fin de partie (`partie.forts`) ;
  - **dégâts en PV** ×1,25 avant l'étape 6, ×2,5 ensuite ; 1,5 💰 par cafard ; 8e passe sur `IMPACT`.
  - Vérification (800 parties) : duels de 15,7 s (5 % < 5 s) ; écart-type des places entre pièces 0,43 ; 3,6 cafards par lancer.
    ⚠️ La simulation n'applique pas le multiplicateur d'étape des PV (`MULT_ETAPE` n'est pas utilisé dans tests/monte-carlo.js) : ses 18,4 étapes par partie surestiment la vraie durée. À corriger dans l'outil.
  - Propositions de l'agent game design laissées à la décision de Louis : parties plus courtes (cycle, PV), récompense minimale, série quotidienne, pitié visible, défi de build, pièce du jour.
  - Dégressivité : les malus et les achats sont dégressifs ; les bonus des pièces sont linéaires pour 18 stats (réponse donnée à Louis).
  - Page d'aperçu 3D locale : `_ames.html?t=pièce+pièce,…` (ignorée par git).
- **📌 À FAIRE PLUS TARD (Louis, 4/12)** :
  - Refaire l'**Âme dragon** sur le PC de Louis, avec Blender. La version en ligne est la v3 (« crâne en coin, gueule ouverte… ») ; la v5 a été annulée à sa demande. Retours déjà recueillis : agents critiques (tête trop fine en lame, gueule à ouvrir à 40°, couronne de 5 à 7 pics, cou plus épais) et photo de référence de Louis (buste de dragon : gueule ouverte, couronne de pics, arcades lourdes, cou en S).
  - Refaire le **physique de la Couronne tirelire** (aujourd'hui un simple anneau de céramique rose à fentes) et de la **Pointe pièce d'or** (aujourd'hui un cône beige et une pièce sur la tranche), qui sont provisoires.
- **À vérifier ensuite** :
  - un 3e grand test (`VISER=1 PREC=0.7`, 1000 parties) après les derniers IMPACT et AJUST ;
  - la matrice des styles : avant ces changements, Endurance/Tesla étaient vers 80 % et Feu/Rapide vers 10 %.
- **Chantiers ouverts** :
  - duel JcJ pré-calculé puis rejoué (docs/DUEL-REJOUE.md) ;
  - cause exacte du NaN avec le fantôme en multijoueur (`globalThis.__nanInfo`) ;
  - vérifier les pièces de toupie après la refonte Élan/Puissance ;
  - simulation à 2 toupies réelles pour l'engrenage double.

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
- Menu → **🧪 Mode test** : toutes les pièces au niv 5 et tous les terrains ; la vraie sauvegarde est mise de côté et revient avec « Quitter le mode test ».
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
