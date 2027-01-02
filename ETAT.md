# État du projet — Toupie Cafard 2

## 25/12/2026 — File d'attente (chef de projet)
**TOPO DU MATIN (29/12)** : donner à Louis le lien de sa partie d'essai `?essai=forte-argent` (toupie forte tôt, peu d'argent, contre 8 toupies « argent »), l'avis de l'équipe et les chiffres. **Le nouvel équilibrage (Précision, dégâts par achat, force des coups, pièces plus fortes) va sur le lien d'essai seulement ; toupieroyale.fr après ses retours.**

**EN COURS (29/12, 0 h 40)** : branche `reunion-29-12` (worktree `D:/Projets/tc2-reunion`) = parfait +10 %, pièces sous 0, chocs élastiques, jauge (rotation comme la vitesse, trait bleu), +1 % d'argent par étape après la 6 : à tester ensemble puis publier. Développeur : `notifs-tuto` puis `essai-forte-argent`. Équilibreur : premier réglage complet, méthode libre ; buts : plus d'écart en début de partie, moins de duels à 0-1 % et d'égalités, parties plus courtes, sans qu'une lame d'avance écrase.

**EN COURS (28/12, 23 h 25)** : dégâts par achat d'Élan et de Rotation un peu sous le Poids en moyenne (environ −10 %), Lames un peu plus (Équilibreur, règle de Louis de 23 h 35) ; chocs élastiques entre toupies (`chocs-elastiques`, Développeur) ; pièces sous 0 (Développeur, `pieces-sous-zero`), coups plus forts (Équilibreur, choix de Louis : « La force des coups »), puis pièces encore plus fortes (+25 % ou +50 %, à mesurer), fin de la vérification, pièce mythique. `compteur-debuts` attend le oui de Louis pour son SQL.

**EN LIGNE (30/12), les deux sites** : `0b6e85f`, étiquettes `7a8ec648` / `9e88c36e` (`regles-soir`). DÉGÂTS AFFICHÉS SUR LES GOBELINS (Louis) : chaque coup, éclair, laser ou paquet de feu montre son chiffre ; ancien : `__SANS_DEGATS_GOBELINS` ; essai : outils/degats-gobelins-ecran.mjs.

**EN LIGNE (2/01, 15 h 05), les deux sites : `4b16950`** = « Mes cartons » : bouton avec pastille à l'accueil, stock en haut de la boutique, rangées écrous et euros séparées (src/mesCartons.js, `__MES_CARTONS_AVANT_02_01`, essai outils/mes-cartons-ecran.mjs). Retour en arrière : `ece86e1`. Défauts anciens, non corrigés : ✕ de la fenêtre d'achat recouvert par l'icône ; « Communauté » caché sous « Garder ma progression » à 375×812 sans compte ; boutons qui se chevauchent à 360×640 en classé. PRÊT, PAS EN LIGNE : 4 animations de fin de duel (boulets, laser, foudre, marteau) et onglet Cosmétiques, branche `cosmetiques-pv` `89b6508`, onglet caché (`COSMETIQUES_OUVERTS = false`) ; attend l'accord de Louis sur les prix (proposé : 300 et 450 écrous, pas d'euros), puis bouton d'achat à faire. Avant : `ece86e1` = Chance divisée par deux dans la table (`POINT.veine` 0,7 → 0,35, lot commun 3,5 % à 19 💰, malus inchangés, `__CHANCE_AVANT_01_01`, docs/CHANCE-NID-01-01.md, STATS.xlsx à jour) + sauvegarde : une copie locale abîmée est remplacée par la bonne copie en ligne avant le démarrage (src/comptes.js, `__COPIE_ABIMEE_AVANT_01_01`). Retour en arrière : `437944b`. À surveiller : Couronne moletée niv. 5 (53 % de victoires), Fer à cheval niv. 5 (34 %). Avant : `437944b` = `36d2e85` + ombre du lanceur entière dans l'atelier (src/scene.js, `__OMBRE_ATELIER_AVANT_01_01`), lui-même = `5b0f793` + ancienne boutique supprimée pour de bon (vieux comptoir de src/magasin3d.js, sa caméra, l'interrupteur `__BOUTIQUE_AVANT_26_12` ; src/magasin3d.js ne garde que les produits, les prix et l'emballage), lui-même = `04dff7b` + demi-achats des six stats chères (1,5 point pour la moitié du prix, liste déduite de `SEUIL_DEMI_ACHAT` 45 dans src/data/boutique.js, `__ACHATS_ENTIERS_AVANT_31_12`) et Lames × 2,6 → × 4 (`__LAMES_PRIX_AVANT_31_12`), docs/LAMES-31-12.md ; reste à mesurer après le 1/01 17 h : Chance tôt puis arrêt à 50-60 %, Nid avec un joueur qui nettoie tout, lui-même = `d22b9db` + réglage de Louis : Nid × 2 (premier achat rare 4 → 8 💰, `PRIX_PROPRE.nid`), Chance 10 → 7 % par achat commun (`POINT.veine` 0,7), `__NID_CHANCE_AVANT_31_12` ; ne pas les remonter sur la foi des simulations, lui-même = `1315206` + petit bouton Discord rond au téléphone (`__DISCORD_LARGE_AVANT_31_12`), lui-même = `81dde73` + conversations de groupe entre amis (`src/groupes.js`, 8 au plus, SQL `docs/supabase/groupes-amis.sql` INSTALLÉ et OUVERT ; fermer : `ouvert_groupes` = 0 par `commu_admin_regler` ; `__SANS_GROUPES_31_12` ; rejouer ce SQL si communaute.sql l'est), lui-même = `260a247` + duels en ligne fluides (`src/lecture-duel.js`, état 20 fois/s par les deux relais, `__DUEL_FLUIDE_AVANT_31_12`), lui-même = `b227a6d` + Inertie × 3,4, Lames déployables × 1,6 (prix), Tourbillon 0,105 à portée égale (docs/STATS-31-12.md, `__CORRECTIONS_AVANT_31_12`, `__TOURBILLON_AVANT_31_12`), lui-même = `eb43210` + choix du build (`src/choixBuild.js`, `__SANS_CHOIX_BUILD_31_12`), lui-même = `966b444` + changement de fenêtre (`src/horlogeFond.js`, `__SANS_FOND_31_12`) (branche `regles-soir`, copie `D:/Projets/tc2-achats-ouverts`). Arène 1 m (`__ARENE_110_30_12`), Tirelire à 0,35 le point (`__TIRELIRE_AVANT_31_12`, docs/TIRELIRE-31-12.md), toile sans effet sur la rotation (`__TOILE_ROTATION_30_12`), affichage plus fluide (Artiste), matchmaking sur deux relais à la fois (`__UN_SEUL_RELAIS_30_12`, essais `outils/partie-retard-ecran.mjs`). Retour : `74ac57c`, `a508784`, `12e1f5c`. À essayer sur de vrais téléphones. **En cours** : écart attaque 1,57 contre défense 5,73 (Équilibreur), `groupes-amis` (Développeur ; SQL : accord de Louis avant installation).

**30/12 : GRAND ÉQUILIBRAGE (`355d452`), PIÈCE MYTHIQUE et BORD TRAMPOLINE (`a368e0e`, docs/COURONNE-REACTEURS.md), CHAT À ONGLETS DÉPLAÇABLE (`6dd03a9`, src/chatOnglets.js, src/chatPlace.js) EN LIGNE. STATUT EN LIGNE DES AMIS EN LIGNE (`f132c3f`, docs/supabase/amis-presence.sql installé). « PARTIE TROUVÉE » EN LIGNE (`f51cf18`, src/partieTrouvee.js, docs/supabase/partie-trouvee.sql installé ; à rejouer si classe.sql ou recherche.sql est rejoué ; retour : `__SANS_ACCEPTER_30_12`). En cours : son et effet à l’arrivée d’un message (`message-recu`), Tourbillon (`tourbillon-31-12`), joueur oublié sur appareil très lent (`partie-trouvee-lent`). PIÈCES PLUS FORTES et tableau permanent EN LIGNE (`a22fece`, docs/PIECES-X25-31-12.md, Âme enclume niveau 5 = 20 g, retour : `__PIECES_AVANT_31_12`), docs/GRAND-TABLEAU-30-12.md, retour : `__ECARTS_AVANT_30_12`. Reste : Engrenage double (1er dans 96 parties sur 96, avis de Louis demandé). Nid : ni prix ni valeur ne le corrigent (20 % de l'argent en Nid = environ 4 places perdues, argent inchangé ; même à 3 gobelins par point) ; petits gobelins faciles à tuer proposés, REFUSÉS par Louis le 30/12 : le Nid reste tel quel, ne plus le proposer.** **Historique : réglage choisi par le grand tableau (`apercus/tableau-equilibrage/`) : ECARTS 7 / 8, Lames +2,01 par achat ; posé par l'Équilibreur sur `equilibre-30-12` (`D:/Projets/tc2-equilibre`), PAS encore en ligne. Puis malus de la pièce mythique + bord trampoline (`activation-29-12`). Nid finit 7e sur 8 (déjà en ligne) : à traiter après. Communauté : base installée et ouverte (amis + général), EN LIGNE sur les deux sites (`8c5b4b0`, empreinte `1b1a8339`) ; signalements : `select * from public.commu_a_moderer;`, fermeture d'urgence `commu_admin_regler('ouvert_general', 0)`.
**EN COURS (30/12)** : 1) Louis : les écarts de stats doivent SE VOIR en duel ; un achat commun de Lames = au moins +2 dégâts par coup (aujourd'hui +0,44) ; le « tous les coups × 1,15 » n'est pas ce qu'il cherche. Équilibreur, branche `ecarts-30-12` ; avec l'éclair (36 % d'un gobelin pour une offre légendaire). 2) Couronne mythique à deux réacteurs (2 Coups de pouce par lancer) et arène carrée de même surface : `activation-29-12`, essai d'écran bon, malus à doser APRÈS le point 1 (Diamètre et Endurance seulement, énormes ; un joueur qui charge doit gagner plus qu'un joueur qui fuit). 3) Page Communauté : Développeur ; SQL, confidentialité et règles de conduite à faire valider par Louis.

**EN LIGNE (29/12, 23 h 36), les deux sites** : `b527b55`, étiquette `46c99436` (`regles-soir`). MULTI-LANCER TOUJOURS EN VENTE entre les manches (Louis) : case à part, à gauche des 4 offres sur PC, dessous sur téléphone ; 600 💰 puis ×2,5 ; aucune réduction ni « Tout gratuit » ; plus tiré au hasard ; absent du tutoriel. Les adversaires joués par le jeu ne l'achètent pas (ils ne l'achetaient déjà pas). Ancien : `__MULTI_AVANT_29_12` ; essai : `tests/multi-permanent.mjs`. Retour : `2bf20d0` (`808baafb`).

**EN LIGNE (29/12, 18 h 41), les deux sites : NOUVEL ÉQUILIBRAGE dans les VRAIES parties** (accord de Louis : « c'est parfait comme ça ») : `2bf20d0`, étiquette `808baafb` (`regles-soir`). Coups × 1,15, écarts au contact, pièces + 25 %, prix et points de Poids/Lames/Élan/Rotation, Nid, Blocage × 2,5, Inertie × 1,8, pouvoirs et Toile pareils contre gobelins et toupies, duels rapides des bots recalés (bon favori 42,5 → 70,1 %). Docs : `docs/REGLAGE-29-12.md`, `docs/MEMES-STATS-29-12.md`. Retour : `0b3b02a` (`618c481a`). Contrôlé en ligne hors essai. **À SURVEILLER** : Lames battent l'Inertie à même argent (59 à 66 %) ; Endurance et Équilibre faibles en duel (37 et 41 % de victoires), rien modifié. Carte graphique débloquée (redémarrage du 29/12, 20 h) : jauge, concours et amis rejoués, tout est bon. **ENSUITE** : pièce mythique à 2 Coups de pouce (Louis : seulement quand l'équilibrage est fini).

(avant) **EN LIGNE sur le lien d'essai (29/12, 16 h 10)** : `6f4db2f`, étiquette `618c481a` (`regles-soir` ; toupieroyale.fr : envoi de `0b3b02a`, même jeu, en cours, à contrôler). Essai seulement : Arc, Laser, Feu, Blocage et Inertie pareils contre gobelins et toupies (`docs/MEMES-STATS-29-12.md`), Blocage × 2,5 plus cher ; NID (Louis) : un gobelin vaut 2 points, prix doublé, malus de pièces deux fois moins nombreux à bonus identiques, minimum 5 gobelins (`__NID_AVANT_29_12`, `tests/nid.mjs`) ; panneau « Ta toupie » corrigé. Nouvelle partie `?essai=tape-fort`. Avis de Louis sur les dégâts : « c'est bien comme ça, j'ai l'impression » ; il essaie `tape-fort` avant l'accord pour les vraies parties. Retour : `b41ab0e` (`64717f1d`). **EN COURS** : Équilibreur, branche `inertie-toile` (Toile même règle partout, prix de l'Inertie). **Après l'accord** : le Blocage est aussi trop fort dans les vraies parties (premier 56 %), le nouveau réglage le corrige.

**EN LIGNE (29/12, après-midi), les deux sites** : `b41ab0e`, étiquette `64717f1d` (`regles-soir`). Partie d'essai (github.io seulement) : `?essai=forte-argent` (toupie la plus forte) et `?essai=attaque`, pièces niveau 5 sans achat, contre 8 toupies de base. ÉCARTS au contact (`docs/ECARTS-DUEL-29-12.md`, `ECARTS` dans config.js) : Lames, Poids, Élan, Rotation ×2, Inertie ×5, contre les toupies ET les gobelins ; essai seulement, vraies parties inchangées. Retour : `397757e` (`ee042de3`). **Décidé par Louis : perte minimum = 5 PV, ne plus proposer 9 ou 10** (remplace ce qui est écrit dessous). **EN COURS** : aucune stat différente entre gobelins et toupies : Blocage contre les gobelins prêt (`blocage-gobelins`, `59554b9`), Éclairs, Laser et Feu chez l'Équilibreur (une valeur unique par pouvoir) ; puis fusion et publication dans l'essai. **ENSUITE** : retour de Louis sur l'essai, puis vraies parties (retirer la ligne `__REGLAGE_29_12` d'index.html, recaler `POIDS_DUEL` dans bots.js) ; panneau « Ta toupie » qui déborde ; pièce mythique en tout dernier.

**EN LIGNE (29/12, 7 h 34), les deux sites** : `e321264`, étiquette `3125003e` (`regles-soir`) : question des notifications après le tutoriel, « Continuer » à 8 s réelles, partie d'essai `?essai=forte-argent` (+ `&perte=9` ou `10` : perte minimum par duel ; adresse github.io seulement). NOUVEL ÉQUILIBRAGE `docs/REGLAGE-29-12.md` ENDORMI hors de l'essai (index.html, ligne `__REGLAGE_29_12` à retirer après l'accord de Louis ; pièces, prix et stats des vraies parties comparés : identiques à `04b92fe`). Retour : `04b92fe` (`b2a731d9`). **ATTEND LOUIS** : perte minimum par duel, 5 aujourd'hui ; l'Équilibreur conseille 9 (fin médiane étape 18, 27 % atteignent l'étape 20 ; à 10 : étape 16, 6 % ; à 5 : étape 24, 81 %). **Partie d'essai refaite et EN LIGNE sur les deux sites (29/12, 11 h 03, `05fa37b`, étiquette 32777b62)** : vraie toupie forte (4 pièces niveau 5 + achats de combat, ancien : `__ESSAI_EGAL_29_12`). Robot : 1re sur 9, 18 duels gagnés sur 18 (PC) et 1 seul perdu (téléphone), mais la partie va encore à l'étape 19-20. Constat envoyé à l'Équilibreur : 1 achat d'Inertie = −0,5 % de dégâts reçus, 1 Lames ≈ +3 % ; 0 à 2 contacts par duel avec un robot. À PUBLIER avec le prochain réglage : `4b7bea6` (regles-soir), les achats offerts de la partie d'essai ne font plus monter ses prix (partie complète pas rejouée). À corriger aussi : valeurs qui débordent dans « Ta toupie ». **(Terminé) PAUSE n° 2 (29/12, 12 h 04, technicien fibre)** : ne rien publier avant la reprise. Prêt et poussé sur regles-soir : `e373323` (étiquette a14d242d), PAS en ligne. Contenu : `?essai=forte-argent` = montage le plus fort, pièces seules (93 % des duels contre la toupie de base) ; `?essai=attaque` = meilleur montage Poids + Lames (63 %) ; prix de l'essai corrigés ; erreur `isReady` de Three.js corrigée (reproduite puis vérifiée). Reste : rejouer tests/essai-forte-argent.mjs (CAS=pc et CAS=telephone en parallèle, environ 7 min), puis publier. L'Équilibreur code l'écart seul au contact (repère : le montage d'attaque). **LOUIS (29/12 matin) : la perte minimum RESTE à 5 PV (9 et 10 abandonnés) ; le problème = trop d'égalités et de duels à 1-2 %. Seul levier permis : au contact, la différence de stats compte « un petit peu plus », c'est tout (ni coups plus forts pour tous, ni usure, ni vie des gobelins) ; attaque et défense marquées autant : Lames contre Inertie à budget égal = égalité normale ; c'est le TOTAL attaque + défense qui compte, et seulement au contact (esquiver doit toujours permettre l'égalité). Équilibreur au travail, pour la partie d'essai.** Longue vérification FINIE (`reglage-29-12`, 76c888f, docs seulement) : prix, 136 pièces et 40 montages tiennent ; reste à recaler le calcul rapide des duels entre bots (bon favori 61 %, 72 % avant) une fois la perte choisie (Équilibreur, puis Développeur pour `bots.js`). **Carte graphique du PC bloquée depuis la nuit du 29/12** : essais passés en rendu logiciel ; jauge, concours, amis, récompenses et cadeau Instagram y échouent en partie (jauge, concours et Instagram : pareil sur `04b92fe`) → à rejouer après le redémarrage du PC.

**EN LIGNE (29/12, 1 h 27), les deux sites** : `04b92fe` (branches `regles-soir` = `reunion-29-12`), étiquette `b2a731d9` : chocs élastiques, total des pièces sous 0, rotation perdue comme la vitesse à la jauge + trait bleu sans zone, argent des gobelins +1 % par étape après la 6. Retour : `67620b5` / `b34d486` (étiquette `db389737`). Le NOUVEL ÉQUILIBRAGE n'y est pas : lien d'essai seulement, puis retours de Louis.

**EN LIGNE (29/12, 0 h 50), les deux sites** : jeu de `a8342ce`, étiquette `db389737` : lancer parfait +25 % → +10 % (`__PARFAIT_25_AVANT_29_12`). Retour : `433bd59`. Publication : `outils/publier.mjs` rejoue seul un contrôle coupé par un délai (PC chargé).

**EN LIGNE (28/12, 23 h 13), les deux sites** : `433bd59`, étiquette `27bf314c` : amis par pseudo, pause du tutoriel, Lames déployables à 0 % à la chute, prix du Feu × 2,6, esquive des bots, cadeau à la main `lot-<1 à 50>-<repère>`. SQL des amis INSTALLÉ (migration `amis_par_pseudo`, oui de Louis ; 19 fonctions identiques au fichier, sans compte tout est refusé ; retrait : `amis-retrait.sql`). Pas essayé avec deux vrais comptes. Retour : `bba12a8` (`3f900052`). Cadeau à la main : seulement si le navigateur du joueur a rechargé la version en ligne.

**EN LIGNE (28/12, 22 h 17), les deux sites** : `bba12a8`, étiquette `3f900052` : = 187e142 + cadeau à la main `cadeau-20` (src/cadeaux.js). Offrir des boîtes à un joueur : TOUJOURS un code connu du jeu en ligne dans `cadeaux` ET `cadeauxAAnnoncer` ; un code inconnu se perd si le jeu est ouvert (arrivé le 28/12).
**Avant (28/12, 19 h 28)** : `187e142`, étiquette `70ebe2ad` : correction des bots, qui poussaient trop tôt en duel (`__GESTE_DUEL_AVANT_28_12` ; retour `2b06694`). Publier pendant une mesure : baisser d’abord la priorité du banc, sinon les essais manquent de temps.

Avant, à 18 h 38 : `2b06694`, étiquette `d969e2c4` : critiques des éclairs, du laser, du feu, de la toile (duel) et de l’Amplification (`__CRIT_CONTACT_SEUL_28_12`), prix du Critique × 1,5 (`__CRITIQUE_PRIX_AVANT_28_12`, docs/CRITIQUE-REGLAGE.md), Coup de pouce des bots : forcer ou éviter (`src/decisionPouce.js`, `__DECISION_POUCE_AVANT_28_12`). Retour : `4155067`. **En cours** : grande vérification d’équilibrage sur b6cd0f5 (Coup de pouce, Lames déployables et Feu d’abord). **Dernier** : pièce mythique à 2 Coups de pouce. Publication : si publier.mjs s’arrête sur « index.html différent » juste après l’envoi, recomparer une minute plus tard (copie ancienne servie quelques secondes).

Avant, à 16 h 20 : `4155067`, étiquette `6db397b5` : animation de l’Amplification (`src/amplificationFx.js`, `__AMPLI_FX_AVANT_28_12`), pastille des missions du mois, bouton « Installer le jeu » sur PC (retour : `bf363bc`, puis `fe42d98`). Avant, à 15 h 34 : `fe42d98`, étiquette `788dbc25`, sur les deux sites : Coup de pouce au même % par achat que l'Élan (+12,2 cm/s, premier lot 8 💰), interrupteur `__POUCE_AVANT_ELAN_28_12`, retour `9689702`. 
**Actualisation du jeu (27/12)** : bouton dans Paramètres et mise à jour automatique en fin de partie, `5aac2f2`, étiquette `19382efe`, `src/actualisation.js`, interrupteur `__SANS_ACTUALISATION`.
**Retour en partie (27/12)** : publié sur la version d’essai depuis `achats-ouverts`, étiquette `0f830d90` ; interrupteurs `__SANS_RETOUR_PARTIE`, `__SANS_REPRISE_SEULE`. Reste connu : recharger pendant une manche de gobelins la recommence.
- **Marché noir + notifications (27/12)** : INSTALLÉS sur le serveur et publiés (oui de Louis), `677d8fd`, étiquette `fc85532e`. Migrations `notifications`, `notifications_planification` (chaque heure pile, Supabase Cron), `marche_noir` ; fonctions `notifications`, `paiement-creer` v10, `paiement-webhook` v9. Contrôlé : vrai étal affiché PC et téléphone, achat simulé dans la base puis annulé, droits fermés. Non vérifié : vrai achat d'une pièce, notification reçue sur un vrai téléphone. Retour : `__SANS_MARCHE_NOIR`, `__SANS_NOTIFICATIONS`, `docs/supabase/marche-noir-retrait.sql`.
- **Engrenage double et Multi-lancer (27/12)** : Louis dit non à l'usure plus rapide et les trouve plutôt équilibrés : on n'y touche pas (`__USURE_PLUSIEURS` reste éteint). S'il change d'avis, sa voie : Multi-lancer à 500 💰, plus de malus sur l'Engrenage double.
- **Lancer parfait (27/12)** : publié, `9b4b8ae`, étiquette `d8ad35cf` : bonus gardé à +25 %, zone verte 10 → 5 % de la jauge, Précision au double du prix, malus de Précision des pièces comptés pour moitié, bots soumis à leur propre zone. Interrupteur `__PARFAIT_AVANT_27_12` ; détails docs/PARFAIT-COUT.md (branche achats-ouverts).
- **Gros gobelins + missions (27/12)** : publiés, `e93d0f6`, étiquette `e0a54a2e` : gros, blindé, coureur ×1,5, piégeur ×2, toujours au moins 1 💰 de plus qu'un normal ; l'argent d'une partie baisse d'environ un tiers (simulé). Interrupteur `__GROS_GOBELINS_AVANT_27_12`, docs/ARGENT-GOBELINS.md. Missions de lancers parfaits : 15 par semaine, 60 par mois (`__MISSIONS_PARFAIT_AVANT_27_12`).
- **Coup de pouce sur l'élan de base (27/12)** : publié sur les deux sites (contrôlé à 11 h), `c1f26bd`, étiquette `a6a63658` : +28,5 cm/s sans point, quels que soient l'Élan, la jauge ou le parfait ; ancien calcul `__POUCE_ELAN_LANCER_27_12`. Renforcement accepté par Louis : `POINT.pouce` 1,75 → environ 2,9, en cours chez l'Équilibreur (`pouce-renforce`).
- **TOUT LINÉAIRE (Louis, 27/12) : chaque achat ajoute toujours le même pas ; une stat peut rester en % (5, 7, 9, 11).** Branche `valeurs-fixes` `bc78534` finie et contrôlée, pas publiée (ancien jeu : `__MULTIPLICATIONS_27_12`).
- **À VENIR (Louis, 27/12)** : phase d'équilibrage rapide (parties entières accélérées, toupies de base, 3 stats bannies par joueur ; Équilibreur) ; relevé des vraies parties (achats, argent par manche, place) : partie serveur INSTALLÉE le 28/12 (oui de Louis, invisible pour les joueurs, purge à 12 mois ; lire `releve_par_stat` et `releve_argent_manche` au tableau de bord), jeu EN LIGNE sur les deux sites le 28/12 à 2 h 44 (abfe2f5, version 9cf6377f, 84 fichiers identiques). **ÉQUILIBRAGE DU 28/12** (même version ; `docs/EQUILIBRAGE-28-12.md`, interrupteur `__EQUILIBRAGE_AVANT_28_12`) : Rotation prix × 3, Feu × 2, Amplification 3, Précision 2,5 ; valeurs en baisse pour Poids 0,34, Lames 1,1, Critique 0,42, Éclairs 0,135, Blocage 0,83 ; Second souffle prix normal et 0,0054 ; 46 pièces ajustées. **LASER prix × 3 le 28/12 au matin** (f43d1cb, version 4abbc019, `docs/ABUS-28-12.md`, interrupteur `__LASER_PRIX_AVANT_28_12`) : la recherche d'abus a trouvé Prisme miroir + Pointe de cristal au niveau maximum (place 1,15 → 2,94) ; Coup de pouce pas trop fort (3,94), argent sans emballement (1 543 💰 au plus). **MÊME FORCE DE COUP le 28/12 à midi** (Louis ; 74a7674, version 1f60e870, `docs/MEME-COUP-28-12.md`, interrupteur `__COUP_DIFFERENT_AVANT_28_12`) : coup sur un gobelin 5,655 → 6,667 comme en duel, vie des gobelins 3 → 3,537, tous les dégâts aux gobelins × 1,179, duels inchangés, même difficulté. **REPRISE du 28/12 à 12 h 33** (deux écrans bleus, planification GPU désactivée par Louis ; un seul travail lourd à la fois) : grande mesure par petits morceaux chez l'Équilibreur ; 24 pièces (`docs/NOUVELLES-PIECES-28-12.md`), lot 1 dessiné (branche `pieces-24`, a4a3253), 19 autres en dessin (Artiste, `pieces-24`), ajout au jeu et SQL du marché noir en préparation (Développeur, `pieces-jeu`). **Même sortie : toutes les pièces +53,267 % de bonus ET de malus (`BUDGET_POINTS` 1,6 → 2,452272, chiffre de Louis : pièces au maximum = stats de base × 1,5 ; sans rééquilibrer derrière ; aucune pièce ne doit baisser, celles dont tous les malus sont au plancher de 1 % restent comme avant).** **Louis, 28/12 : sortir les 24 pièces d'abord, UNE vérification d'équilibrage ensuite ; oui pour les ajouter au marché noir.** Banc en pause (14 lots sur 25 au plus, `banc/final28`). **PUBLICATION OFFICIELLE : c'est le chef de projet qui publie toupieroyale.fr depuis le 28/12** (`node outils/publier.mjs` dans `tc2-achats-ouverts`, ca0263f ; passation `D:/Projets/analyse-videos/passations/toupie-royale-site.md` ; ne pas reprendre ba53ecd seul). **Récompenses de fin de mois selon le rang** (Louis, 27/12) : EN LIGNE sur les deux sites (13 h 43 le 28/12), de65410, étiquette `42e3f624`, retour arrière 74a7674, `src/recompensesRang.js`, interrupteur `__SANS_RECOMPENSES_RANG` ; décembre sans changer la base ; **JANVIER : installer `docs/supabase/recompenses-rang.sql` avant le 31/01/2027 au soir (accord de Louis à demander)**, sinon rien n'est donné pour janvier. Plus tard : version itch.io sans achats, comptage par source (accord de Louis pour la base). Restent : banc complet final, Nid et Glisse trop faibles sans solution par prix ou valeur. Onglet « notes de mise à jour » dans le jeu (renforcé, affaibli, modifié ; Développeur). Affaiblir = prix en hausse OU valeur en baisse, jamais les deux en baisse.
- **CONCOURS 100 € (Louis, 27/12)** : fin de saison le 28/02/2027 : le serveur enregistre le premier, puis remet le classement à 0 ; bouton dans l’écran Classée ; gagnant contacté par e-mail. À développer (Développeur), installation à valider par Louis. Les pièces ne donnent aucun avantage : chacun garde les siennes.
- **FIN DE SAISON CHAQUE MOIS (28/12, Louis)** : chacun garde la moitié de ses points à chaque fin de mois, première fois le 31/01/2027 à 23 h 59 (Paris) ; 100 € au premier du classement le 28/02/2027. Partie serveur INSTALLÉE le 28/12 (`docs/supabase/concours.sql` de la branche `concours-100`, migration `concours_saisons_mensuelles`, fermeture `concours-fin` chaque heure ; retrait : `concours-retrait.sql`). Partie jeu relue (ef70b12), délais du règlement acceptés par Louis le 28/12 (7 jours pour prévenir le gagnant, 14 pour répondre) ; EN LIGNE sur les deux sites le 28/12 à 1 h 19 (ebf8c08, version 46da8aaa, 83 fichiers identiques) ; le site officiel doit aussi servir `reglement-concours.html`.
- **PIÈCES LIÉES AU PRIX DES STATS (27/12 soir), EN LIGNE sur les deux sites** (toupieroyale.fr le 27/12 à 22 h 38 ; `1063e6c`, étiquette `77f525a4`) : `valeurStat` compte chaque point à son prix (`PRIX_PROPRE`, src/data/pieces.js) ; 32 pièces rééquilibrées, 32 justes au vrai prix (docs/PIECES-PRIX-27-12.md, tests/pieces-prix.mjs, interrupteur `__PIECES_SANS_PRIX_27_12`). En duel (400 combats, pièce au maximum contre la même toupie sans elle) : Âme sangsue 54 → 39 %, Base à pendule 48 → 43 %, Âme de phénix 64 → 55 % : à reprendre dans l'équilibrage rapide (Second souffle : prix normal et valeur × 0,6 à comparer au prix × 3).
- **JOURNAL D'ORIGINE DES BOÎTES, étape B (oui de Louis le 28/12)** : partie serveur INSTALLÉE le 28/12 (migration `suivi_boites_etape_b`, purge chaque nuit) ; jeu : `src/origines.js`, coupé par `__SANS_SUIVI_BOITES` ; EN LIGNE sur le lien d'essai le 28/12 avec le cadeau du premier achat et les notes de mise à jour (ebf8c08), puis sur le site officiel à 1 h 19. Cadeau du premier acheteur posé le 28/12 (10 boîtes + message). Détails : dossier privé `D:\Projets\toupie-royale-prive\suivi-boites`.
- **ÉQUILIBRAGE VAGUE 1 + AMPLIFICATION (27/12 soir)** : `5613bfc`, étiquette `22d957ed`, en ligne sur toupieroyale.fr (contrôlé à 21 h 53). Valeurs linéaires, Élan +14,3 % et Coup de pouce +10,8 % par point, Second souffle à prix × 3. Retour : `a7e9dc3`. Vague 2 en cours : encore trop fortes Lames, Rotation, Coup de pouce, Élan, Poids, Critique.
- **LASER EN DUEL (Louis, 27/12) : les Lames le renforcent, comme contre les gobelins.** Publié dans `5613bfc`.
- **ABUS (27/12)** : l'Engrenage double reste tel quel (Louis : il ne le dérange pas). Les trois pièces de Feu portées ensemble restent un abus ouvert, vague 2 chez l'Équilibreur. Liste : `docs/ABUS-27-12.md`.
- **CADEAU INSTAGRAM VALIDÉ (27/12, Louis : « Oui, en ligne »)** : commit `38f19a5` sur `gh-pages`, étiquette `59d5da87`, EN LIGNE sur toupieroyale.fr depuis 18:46. Contournable : nouveau compte ou navigateur vierge sans compte. Pas essayé dans la vraie application Instagram.
- **LIEN CADEAU INSTAGRAM (27/12, demande de Louis transmise par la session visibilité)** : `?cadeau=insta` → 1 boîte mystère à ouvrir soi-même (version finale), une fois par joueur (un compte = un seul cadeau, tous appareils), bandeau dès l'arrivée ; boîte normale, annoncée « une boîte mystère gratuite » (choix de Louis).. En cours chez le Développeur, branche `cadeau-instagram`. **Accord de Louis à demander avant la mise en ligne**, puis prévenir la session visibilité (elle change le bot).
- **ÉQUILIBRER AVEC DES JOUEURS FORTS (Louis, 27/12) : ce sont eux qui trouvent les abus.** En cours chez l'Équilibreur, branche `banc-valeurs-fixes` : outil jugé sur le joueur fort, recherche des 10 pires abus, puis rééquilibrage complet (prix, Second souffle compris). `reglages-27-12` `ec4efe0` (Élan devant Coup de pouce, 4 pièces) partira avec. Amplification en +X dégâts fixes : code en cours chez le Développeur, branche `amplification-fixe`, valeurs réglées ensuite. Puis les nouvelles pièces.
- **DIAMÈTRE = STAT D'ARGENT (Louis, 27/12)** : le comparer à Prime, gobelins dorés, Combo ; perdre ses duels en stat seule est normal ; 2e rôle : plus de contacts en duel avec une toupie offensive.
- **Banc d'équilibrage livré (27/12)** : branche `banc-equilibre` `5ae7a4a` (tests et docs seulement, notice docs/BANC-EQUILIBRE.md). Trop forts : Poids 3,1 et Lames 3,5 (milieu 4,5) ; Tourbillon, Diamètre et Glisse faibles, aucune valeur ne les règle. En cours chez l'Équilibreur : branche `reglages-27-12` (prix du Poids et des Lames joués en parties entières, 4 pièces à malus de Coup de pouce), puis Amplification.
- **Cinq nouveautés réunies (27/12)** : `a17076a`, étiquette `699eb3b7`, sur gh-pages à 12 h 45, en ligne sur toupieroyale.fr à 13 h 41, 99 fichiers contrôlés : Coup de pouce renforcé (`POINT.pouce` 4,5 ; ancien `__POUCE_AVANT_RENFORT`), tutoriel à un seul duel (`__TUTO_DEUX_COMBATS`), marché noir à découvrir (`__MARCHE_SANS_DECOUVERTE`), boutique téléphone (`__BOUTIQUE_TEL_AVANT`), 16 pièces refaites (`__PIECES_AVANT_27_12`). À confirmer sur l'iPhone de Louis : images du marché noir, fluidité de la boutique.
- **Banc de mesure (27/12, demande de Louis)** : `banc-equilibre`, Équilibreur, après `pouce-renforce` et avant les mesures d'Amplification : toutes les stats, paires de stats, 3 niveaux de joueur, vrais montages ; rien d'ajouté au jeu.
- **Règle de Louis (27/12)** : les réglages mesurés par l'Équilibreur s'appliquent sans lui demander ; Second souffle gardé tel quel.
- **Pièces embellies** : 4 faites (`fb144f7`, style validé), 12 en cours, publication en une fois.
- **En cours (Équilibreur, `amplification`, depuis `c1f26bd`)** : stat Amplification, sans pièces pour l'instant.
- **Parties en ligne à 3 téléphones** : essayées par Louis le 26/12, ça marche.
- **Chantier pièces (27/12, demande de Louis)** : (1) l'Artiste refait les moins belles (branche `pieces-embellies`, depuis `e93d0f6`, planche de validation après 4 pièces ; photos des 118 dans apercus/pieces-revue) ; (2) ensuite environ 24 nouvelles pièces, surtout engrenages et ressorts (10 de chaque) et stats rares (laser, second souffle, tourbillon, trèfle, toile, éclairs) : liste et points par l'Équilibreur, puis formes par l'Artiste ; (3) nouvelle stat **Amplification** (ex-Ricochet) : OUI de Louis, à équilibrer sur la toupie rapide aux bords rebondissants, avec ses pièces (docs/IDEES-STATS.md) ; **Quilles refusée**. Oui de Louis pour publier dès que c'est prêt ; la liste du marché noir sur le serveur demandera son oui.
**Notifications (27/12)** : prêtes et contrôlées, branche `notifications` (`533f05d`), PAS installées ni publiées : attendent le oui de Louis. SQL `docs/supabase/notifications.sql` sha256 `ff58e744…4e31`. Mode d'emploi : `docs/NOTIFICATIONS.md` de la branche. **Marché noir** : en préparation, branche `marche-noir` (4 pièces par jour, 0,70 / 1,10 / 1,60 / 2,40 €).

**7 pièces des Lames déployables (27/12)** : publiées, `edf85ca`, étiquette `0983743f`. 118 pièces, les 111 d'avant inchangées. Couronnes canif, éventail, faucheuse ; âmes parapluie, libellule ; bases à masselottes, à tiroirs. Allure des lames : `src/lamesFormes.js`. Malus rabotés au niveau 1 : masselottes 1,09 point de bonus au lieu de 1,60. Aucun bot ne les vise. Ne plus revenir à une version plus ancienne (efface ces pièces chez les joueurs).

**Lames déployables (27/12)** : publiées, `23687d7`, étiquette `5d2afd0d`. Stat `deploie`, 0,25 cm de portée par point × rotation du moment, coup de contact normal, riposte de l'adversaire gardée ; achetable en boutique, 4 sabres faits en code. Valeurs : `docs/LAMES-DEPLOYABLES-VALEURS.md`. Sans elles : `__SANS_LAMES_DEPLOYABLES`. Ensuite : 7 pièces qui les portent (points dans ce document), sans Meshy.
**Grande passe d'équilibrage (27/12)** : publiée, `dd83e19`, étiquette `c3f8da9c`. 12 stats par la table `POINT`, Feu adouci (`docs/GRANDE-PASSE-27-12.md`). Avant : `__PASSE_AVANT_27_12` ; Feu d'avant : `__FEU_FORT_27_12`. Attendent Louis : usure à plusieurs toupies (`__USURE_PLUSIEURS`, éteinte), argent des gros gobelins, bonus du parfait.
**Rang et statistiques en Classée (27/12)** : publiés, `8efafca`, étiquette `c7f784a7`. Comptés dans la sauvegarde à partir de zéro (`compterClassee`, une fois par match), victoire = 1re place. Ancien affichage : `__RANG_ACCUEIL_AVANT`. Non vérifié sur le vrai serveur avec une vraie partie classée. En cours : `grande-passe` (Équilibreur : Hydre et Feu à mesurer avant publication).
**Coup de pouce (27/12)** : publié, `5d6f426`, étiquette `ab3961ca`. Base 30 % de l'élan du lancer, +5 % par point, 8 pièces (111 au total), étape du tutoriel, plus aucun gobelin traversé (0 % jusqu'à 8 m/s). Selon l'Équilibreur, le geste rapporte environ 46 % d'argent en plus sur une partie simulée. `docs/EQUILIBRE-COUP-DE-POUCE.md`. Ensuite : `rang-stats`, puis `grande-passe`.
**Combats entre joueurs plus fluides (27/12)** : publiés, `c2743cb`, étiquette `6359fec3`, ancien chargement derrière `__DUEL_PRECHARGE_AVANT`. Gel à l'ouverture (joueur invité, 2 essais) : PC 784 et 717 → 267 et 183 ms, téléphone simulé 1001 et 717 → 400 et 167 ms. Non vérifié : deux vrais appareils. En cours : `pouce-final` puis `rang-stats` (Développeur), `grande-passe` (Équilibreur).
**Feu et Perte de vitesse (27/12)** : publiés, `86dfb24`, étiquette `c156283a`. Feu = référence × poids × rotation à la pose × Lames (`FEU_REF`, `forceFeu`) ; `POINT.endurance` 0,0865 → 0,043. Ensuite : valeurs du Coup de pouce (Équilibreur, `pouce-valeurs`), `duels-fluides` (Développeur). Grande passe : Endurance à 20 points encore 90 % de duels gagnés, Diamètre fort contre les gobelins.
**Argent et Glisse (27/12)** : publiés, `47c1a3c`, étiquette `c4fb98ae`. Argent des gobelins gelé à ×2,55 dès l’étape 6 ; `POINT.glisse` divisé par 2 (0 % de perte à 30 points). Le gel ne suffit pas (l’argent monte surtout AVANT l’étape 6) : réglage des espèces proposé à Louis, NON appliqué, `docs/ARGENT-GOBELINS.md`. Constaté : le Diamètre écrase maintenant le plus de gobelins (grande passe).
**Musique d'accueil douce (validée par Louis) + toile et pièges moins forts** : `1fe8485` (`achats-ouverts` = gh-pages), balise `355e4078`, et sur toupieroyale.fr le même soir (vérifié). Un piège : −20 % de vitesse au lieu d'un arrêt ; une toile à 10 points : −7 % au lieu de −20 %. À revoir dans la grande passe : Toile et Lames se multiplient (40 + 30 points : −45 % de vitesse et −35 points de rotation par toile, plus fort qu'avant).
**VENTE OUVERTE sur toupieroyale.fr (26/12 soir)** : `5d8d6ec`, balise `d2945226`, pages légales en ligne, fenêtre de paiement contrôlée PC et téléphone ; achats réels vérifiés le soir même (1 € et 4 €, livrés une fois chacun ; le Pass à 4,99 € pas encore). Refermer vite : `achats-prets` `60e8f92`, jamais plus ancien que `b5bab1f`.
**Traînée de feu à dégâts fixes** : `f1cf0bb` (`feu-fixe` = `achats-ouverts`), publiée sur gh-pages le 26/12, balise `201e3c67`, et sur toupieroyale.fr le même soir (vérifié). Par passage : 8 %/s à une toupie, 6 PV/s à un gobelin ; 1 point = 0,2 s de flammes. **Équilibreur** : `docs/notes-sessions/2026-12-26-toile-et-pieges.md`, puis `docs/notes-sessions/2026-12-26-feu-perte-et-grande-passe.md` (feu selon poids, rotation et Lames ; Perte de vitesse ; Coup de pouce en % ; grande passe en dernier). **8 pièces du Coup de pouce** en 3D : `pieces-pouce` `8fb49c4`, sans points.
**File du Développeur** : `retour-en-partie` point 1 livré (`be1fdd3`, relu, pas publié), point 2 en cours (revenir après un rechargement), puis bouton et actualisation automatique (`docs/notes-sessions/2026-12-26-actualisation-du-jeu.md`), puis Coup de pouce en ligne avec tutoriel (`docs/notes-sessions/2026-12-26-coup-de-pouce-en-ligne.md`, pièces 3D chez l'Artiste), puis duels fluides (`docs/notes-sessions/2026-12-26-duels-fluides.md`), puis rang en « Classée ».
**Croix + Discord, 26/12 soir** : contrôlés et réunis avec la vente ouverte dans `achats-ouverts` `5d8d6ec` (balise `d2945226`), sur gh-pages ; remplace `c9e1030` pour toupieroyale.fr, en attente du oui de Louis dans la session en ligne. Musique `e96668d` pas incluse (avis de Louis attendu). `retour-en-partie` : en cours chez le Développeur.
**Retour en partie, 26/12 soir** : demandé par Louis, consigne `docs/notes-sessions/2026-12-26-retour-en-partie.md` confiée au Développeur après les croix. La mise en ligne de la vente attend le oui de Louis dans la session « Mettre Toupie Cafard 2 en ligne ».
**Vente en euros, 26/12 soir** : clés réelles et réglages en place dans Supabase ; `achats-ouverts` `c9e1030` (balise `5d63ed82`, sur gh-pages, où rien ne se vend) envoyé à la session en ligne pour toupieroyale.fr. À vérifier : un vrai achat de 1 €. Refermer vite : republier `60e8f92` (vente fermée), jamais plus ancien que `b5bab1f`. `accueil-croix` : étape Discord `3594e05` livrée, croix en cours ; `musique-accueil` `e96668d` livrée, à écouter par Louis.
**26/12 soir** : lien d'essai et toupieroyale.fr servent `556a7df` (mode « Contre des bots » ; balise de `<script type=module>` = `968259d7`). `achats-prets` `60e8f92` contrôlé, pas publié, vente fermée ; liaison réelle Stripe créée. Restent pour ouvrir : informations légales de Louis (fichier local), collage des 2 clés réelles dans Supabase, un achat réel de 1 €. En cours : `accueil-croix` (Discord sur 🏅, croix de retour, Développeur) et `musique-accueil` (Artiste), tous deux partis de `60e8f92`. Ensuite : étape 6 (rang), 8 (toile), 9 (pièges).
**Achats en euros (26/12) : prêts mais FERMÉS**, `b699611` (branche `achats-ouverture`, balise `1eb63164`) sur gh-pages ; envoyé à la session en ligne pour toupieroyale.fr. `paiement-creer` version 7 (mode essai) vérifiée jusqu'à la page Stripe. Pour ouvrir : liste dans `docs/ACHATS-INTEGRES.md` de cette branche (`node outils/achats-pret.mjs` dit ce qui manque).
**toupieroyale.fr sert `e885e3a` (contrôlé le 26/12 : balise `cde717f7`, 5 fichiers identiques, aucun prix en euros à l’adresse normale).** Avant d’ouvrir la vente : les 3 pages légales (mentions-legales, conditions-de-vente, confidentialite) ne sont PAS copiées sur toupieroyale.fr, la session en ligne devra les ajouter. Compte Stripe réel ACTIF le 26/12 (paiements et virements actifs, aucune tâche en attente, lu sur la page d’état) ; clés réelles pas encore posées.
**Médiateur CM2C payé par Louis le 26/12 (48,00 €) et inscrit dans les pages (`6b7663d`, `achats-ouverture`, pas encore publié) : 8 trous restants, tous des données de Louis sauf le téléphone de Supabase.**
**Pages légales (26/12)** : `d105252`, publié avec l’Atelier sur gh-pages (pages pas copiées sur toupieroyale.fr) : 10 trous restants = nom + EI, adresse, SIRET, téléphone du vendeur (obligatoire), directeur de la publication, téléphone de Supabase, médiateur. contact@toupieroyale.fr existait déjà (créée le 24/12, renvoi Cloudflare actif vers le Gmail de Louis). Médiateur choisi par Louis : CM2C, 48 € HT pour 3 ans + 36 € par dossier à distance (https://www.cm2c.net/tarifs.php ; contenus numériques non confirmés par eux, Louis adhère quand même) ; formulaire d’adhésion ouvert dans son Chrome le 26/12, il remplit et paie lui-même.
**Neuf étapes de Louis (26/12)** : 1 faite côté code ; 2 Atelier FAIT (`e885e3a`, balise `cde717f7`, gh-pages ET toupieroyale.fr, contrôlé aux tailles PC et téléphone) ; 3 étincelles FAIT (`74e73b4`, balise `45d6c503`, gh-pages ET toupieroyale.fr, contrôlé) ; 4 recherche de joueurs : base INSTALLÉE (« Oui, installe » de Louis, migration `recherche_joueurs`, contrôlée) et `57b6405` publié sur gh-pages le 26/12 (balise `749fdb5e`, retour `74e73b4`), sur toupieroyale.fr le 26/12 au soir (contrôlé PC + téléphone) ; essai réel à deux navigateurs en normale : 0 erreur ; classée à deux vrais comptes : non essayée ; 5 mode « Contre des bots » : consigne `docs/notes-sessions/2026-12-26-mode-contre-des-bots.md` ; 7 annulée par Louis ; suite dans PROMPTS.md.
**En ligne sur toupieroyale.fr : `a03da34`** (retour arrière : `5fea404`) (branche `claude/project-thread-36aeo5`, pas encore fusionnée dans main) : 5 espèces de gobelins, caméra qui suit la toupie, mot aux développeurs, attaques rééquilibrées, Rotation réglée (0,8). **Lien d'essai (gh-pages) : `59bacb4`** = la même chose + caméra des duels B.
**Base Supabase : version finale du classé installée le 25/12 au soir** (accord de Louis) = `docs/supabase/classe.sql` de d17e191, migration `classe_depart_ladder_25_12`. Contrôlé : 23 fonctions, colonnes, index et droits identiques à une base neuve ; 4 comptes et les fonctions hors classé inchangés. Toujours masqué (`?classe=1`) ; **aucun match joué sur la vraie base**. `messages.sql` déjà installé.
**EN LIGNE sur toupieroyale.fr le 26/12 (0 h 30) : `b7b92cd`** (Cloudflare `ed70d0dc-3046-4188-9a43-435865fe566b` ; retour `afbbbf6` = `cbb73c9a-e299-41b3-94d3-cb6ee7715dc5`) = bouton Discord + compteur anonyme + Tourbillon ×1,2 sur les gobelins. Contrôlé par le chef de projet : 63 fichiers sur 64 identiques (index.html ne change que l’adresse de partage), vague et duel sans erreur aux tailles PC et téléphone, un seul envoi du compteur par jour (`p_quoi`, `p_compte`). Pas encore vu : une première ligne dans `compteur_jour` (vide au contrôle). Retour arrière : `afbbbf6`, puis `1667237`.
Récompenses selon l’effort + bouton de vue (dessus / suivie) en partie, tutoriel à 3 boîtes gardées : `e8d5416` (branche `recompenses-effort`), EN LIGNE le 26/12 sur gh-pages et toupieroyale.fr (Cloudflare `674f7f4a-65d3-40ed-9158-d4bf0058084b` ; retour `d15f6662-83d2-4dfa-b3bf-3379dca23efb`). Contrôlé sur le site par le chef de projet : 63 fichiers de code identiques, montants et bouton bons, 0 erreur aux tailles PC et téléphone (pas sur un vrai téléphone). Chiffres : docs/RECOMPENSES.md. Anciens montants : `__RECOMPENSES_AVANT_26_12`. Retour arrière : `7d44ca9`.
Pass de combat + boîtes en euros (1,00 € / 4,00 €, chances réelles affichées) : prêts sur `pass-combat` (`37d611f`, boutique 3D et sons compris ; ne pas utiliser `6beff98`, index.html cassé), cachés (`?achats=1`), sans paiement, contrôlés par le chef de projet. Badge « Pass » à la place de « ×2 » dans les missions : fait et relu, badge allégé (ancien : `__BADGE_X2_AVANT_26_12`). Contrôlé le 26/12 PC et format téléphone : aucun prix en euros sans `?achats=1`, 0 erreur. Anglais : la fenêtre d’achat garde du français, à traiter avec `anglais-aides`.
**Texte des succès corrigé (26/12)** : « Tes écrous t'attendent » ; `8119180` sur gh-pages (balise `bcff798c`), EN LIGNE sur toupieroyale.fr (Cloudflare `0bb3d49d`, balise contrôlée) ; reporté dans `pass-combat` (`69280b2`).
**Faux achats réussis le 26/12 (mode test, copie locale de `1ce9be3`, compte joueur « EssaiAchat », vraie base)** : petite boîte 1 € et pass 4,99 € payés avec la carte d'essai Stripe, livrés dans le jeu et enregistrés dans la base ; recharger la page ne redonne pas la boîte. Non essayés pour de vrai : gros carton, carte refusée, remboursement / litige. La page Stripe propose aussi Klarna, Bancontact, WeChat Pay… : à limiter avant la vraie vente (Bancontact = Belgique, où les boîtes payantes sont à bloquer).
**E-mail de confirmation après achat : OUI de Louis (26/12)**, par la facture Stripe (0,4 % par vente, environ 2 centimes sur le pass). Le code installé (`paiement-creer` v5) le prévoit, et le secret Supabase `PAIEMENT_FACTURE` = `oui` est posé (26/12, mode test). Aucun achat d'essai fait depuis. Restent à vérifier avant une vraie vente : le réglage Stripe d'envoi des e-mails aux clients, la mention de TVA sur la facture, la réception réelle de l'e-mail.
**Nouvelles stats en cours (26/12)** : Coup de pouce codé et réglé (`coup-de-pouce-equilibre`, `e0c3588`, non publié ; en duel il fait un peu perdre, à revoir : docs/EQUILIBRE-COUP-DE-POUCE.md) ; **règle changée par Louis le 26/12 au soir : geste du premier au dernier point, élans additionnés → à recoder puis à re-régler** (docs/notes-sessions/2026-12-26-coup-de-pouce.md) ; ensuite Lames déployables, portée en % de la rotation du lancer (`docs/IDEES-STATS.md`), puis des pièces portant ces deux stats.
**Demandé par Louis le 26/12, à faire APRÈS toutes les étapes en cours** : (1) **notifications** quand le jeu est installé sur le téléphone : possible sur iPhone depuis iOS 16.4 si le jeu est ajouté à l'écran d'accueil et si le joueur accepte ; il faut un service worker (aucun aujourd'hui, attention à l'anti-cache) et un serveur d'envoi (SQL + secrets : accord de Louis) ; Android non vérifié. (2) **marché noir** dans la boutique : pièces précises tirées au hasard chaque jour, les mêmes pour tous les joueurs, payables seulement en argent réel ; prix décidé par le serveur. Prix à proposer : commune 0,70 €, rare 1,10 €, épique 1,60 €, légendaire 2,40 € (pondéré par les chances des boîtes 55/30/12/3 : 0,98 € en moyenne, soit le prix d'une boîte). Dépend de l'ouverture des achats ; les pièces restent aussi trouvables dans les boîtes.
**Accord « achat définitif » INSTALLÉ le 26/12 (accord de Louis, mode test)** : migration `achats_accord`, fonctions `paiement-creer` et `paiement-webhook` version 5 (code de `69280b2`, commentaires raccourcis). Essai réel avec `69280b2` en local : bouton Payer bloqué sans la case, texte rappelé sur la page Stripe, carte refusée = rien livré, gros carton 4 € = 5 boîtes livrées une seule fois, version et date de l'accord enregistrées. L'ancienne copie `1ce9be3` ne peut plus payer (accord_manquant). Non essayé : contestation, vrai téléphone. Pas faits : confirmation écrite par e-mail (facture Stripe, attend le oui de Louis), CGV, limitation des moyens de paiement. L'en-tête de `achats-accord.sql` dit encore « NON INSTALLÉ » : à corriger par le Développeur.
Paiement Stripe en mode test : `1ce9be3` sur `pass-combat` (contient `37d611f`), relu et rejoué par le chef de projet (serveur 98/98, base PGlite 74/74) ; parcours du jeu 11/11 PC et téléphone par le Développeur, non rejoué. Éteint (`PAIEMENT_ACTIF = false`), argent réel refusé tant que `PAIEMENT_MODE_REEL` ≠ « oui ». INSTALLÉ sur Supabase le 26/12 (accord de Louis) : achats.sql (migration achats_mode_test, sans une partie des commentaires), fonctions paiement-creer et paiement-webhook (même logique que 1ce9be3, commentaires retirés), PAIEMENT_RETOUR_URL = http://localhost:8198/ ; droits vérifiés, appels non autorisés refusés. Compte Stripe créé, mode test. Webhook Stripe créé et les deux codes secrets enregistrés par Louis (noms vus, validité pas encore prouvée). **Décision de Louis (26/12) : PAS DE REMBOURSEMENT**, expliqué avant de payer. Pour être valable (L221-28 13° du Code de la consommation) : case à cocher par le joueur (reçoit tout de suite, perd ses 14 jours) + confirmation écrite. Fait et recontrôlé sur `pass-combat` (`0e1ea21`, 117 + 80 contrôles, captures `apercus/achats/`) : fenêtre + case pour les 3 produits. À installer avec l'accord de Louis : `docs/supabase/achats-accord.sql` + `paiement-creer`. Confirmation écrite PAS encore active : solution conseillée = facture Stripe par e-mail (`PAIEMENT_FACTURE=oui`, 0,4 % par achat), accord de Louis requis avant la vraie vente ; prévoir la mention de TVA sur la facture. Sans elle, le joueur garde ses 14 jours. La reprise automatique reste pour les contestations bancaires. À confirmer : le pass de 30 jours est-il un « contenu » ou un « service » (règle différente). Reste : compte joueur d'essai (accord de Louis), faux achat. Rien publié. Non testé : vrai Stripe, livraison sur la vraie base, deux envois simultanés. Suite : `docs/ACHATS-INTEGRES.md`, « Ce que Louis devra faire ».
8 nouvelles pièces (données, 3D, sons, anglais) + correction d'un blocage au démarrage (succès validé à l'ouverture, déjà présent dans b8ce8e0) : `b5bab1f` (branche `nouvelles-pieces`), publié le 26/12 sur gh-pages, contrôlé (PC + format téléphone, 0 erreur) ; toupieroyale.fr : en ligne aussi le 26/12, 82 fichiers identiques, parties PC et format téléphone sans erreur (Cloudflare `f782d278-0d97-406c-96d0-e0e2dd2ba48f` ; repère de version, balise `<script>` : `3382e9de` ; `9ca8eddc` existait déjà avant, ne pas s'y fier). **RETOUR ARRIÈRE DANGEREUX : une version d'avant `b5bab1f` efface ces 8 pièces des collections (src/save.js:98) ; corriger en avant plutôt que revenir.** `pass-combat` doit encore recevoir `b5bab1f` (6 fichiers en conflit, à faire par le Développeur). Non vérifié : vrai téléphone, sons à l'oreille, match en ligne entre ancienne et nouvelle version. ENSUITE : proposer de NOUVELLES stats et mécaniques (ce que Louis voulait surtout). Constat : Grand engrenage, Engrenage turbo et Ressort souple ont les mêmes points.
Boutique 3D, boîtes et ouverture en plusieurs clics, avec leurs 3 sons : `b8ce8e0` (branche `boutique-en-jeu`), EN LIGNE le 26/12 sur gh-pages et toupieroyale.fr (67 fichiers de code et 10 fichiers 3D identiques ; Cloudflare `667d18e6-8dff-4c43-9de9-2260ff00aa86` ; retour `674f7f4a-65d3-40ed-9158-d4bf0058084b`). Contrôlé par le chef de projet (PC avec vraie carte graphique + format téléphone) : achats 100 et 450 écrous, 1 et 5 lots livrés, 3 sons appelés, partie de contrôle, 0 erreur. Retour : `e8d5416`. Ancienne boutique : `globalThis.__BOUTIQUE_AVANT_26_12 = true` ; reprise automatique de l’ancienne si la 3D ne charge pas. Non vérifié : vrai téléphone, sons à l’oreille.
Gobelin piégeur refait (piège replié accroché au dos) : validé par Louis, en ligne le 26/12 sur le lien d’essai et toupieroyale.fr (`7d44ca9`, branche `piegeur-en-ligne`, Cloudflare `d15f6662-83d2-4dfa-b3bf-3379dca23efb`). Écrasé par une toupie en vraie manche : 0 erreur. Ancien : `__PIEGEUR_ANNEAU_AVANT`. Retour : `082c741`.
Mission « entre amis » retirée (Louis, 26/12) : `082c741`, relue, sur gh-pages (lien d’essai) ; en ligne sur toupieroyale.fr (Cloudflare 1a75ac2c-4046-46d1-8f15-bcc57ec5e199 ; retour : b7b92cd / ed70d0dc), aussi dans `pass-combat` (`3ed3b0e`). Texte « compte pour le bonus » : attend l’avis de Louis. Cas limite laissé : qui avait fini les 3 missions du mois sans réclamer doit aussi finir les 80 PARFAIT.
**(fait, voir au-dessus) 26/12, publication demandée à la session en ligne (contrôlé par le chef de projet, à recontrôler sur le site)** : bouton Discord `afbbbf6`, compteur anonyme `7227ba7` (SQL déjà installé, ne pas le relancer), Tourbillon +20 % sur les gobelins seulement `7a00eb5` (`CHOC.tornadeCafard` 1,2 ; portée et duels inchangés ; « Oui, en ligne » de Louis). Anglais prêt sur `anglais-aides` `4b5719c`, pas encore validé par Louis.

À suivre : 1. caméra des duels : Louis choisit la version A, FIXE (25/12) ; l’Artiste la met par défaut sur `camera-duel`, puis lien d’essai et site : accord de Louis donné (25/12, « oui caméra fixe tu peux mettre en ligne »), une fois contrôlée ; EN LIGNE le 26/12 : `1667237` sur toupieroyale.fr (Cloudflare 1608572b), vérifié ; retour arrière `a03da34` (Cloudflare 0f03d1ec) · 2. classé : `classe-site` sur la branche du site (masqué), essai réel avec Louis et des amis, puis ouverture · 3. Tourbillon : idée de Louis (élan volé) mesurée (`3e07154`), réglages A et B REFUSÉS par Louis ; sa demande (25/12) : attirer les gobelins un tout petit peu plus fort, PAS plus loin, duel et fonctionnement inchangés (Équilibreur, à montrer à Louis avant publication) ; Hydre et Marathonien après · 4. traductions anglaises, bouton Discord à l’accueil et aux Réglages (`bouton-discord`, Artiste ; serveur ouvert, lien dans docs/DISCORD.md), salon et écran de partie en ui2 · 5. compteur anonyme de joueurs (`compteur-joueurs`, Développeur ; mise en ligne confirmée par Louis le 25/12, après la caméra) · 6. achats intégrés (demande du 25/12, après le reste) : calculer le prix d’un pass de combat de 30 jours (boosts sur les missions journalières, saisonnières et mensuelles) et ce qu’il donne, lot de 1 pièce à 1 €, lot de 5 pièces à 4 €.

## 24/12/2026 — Jouer sans compte (branche claude/project-thread-36aeo5, en ligne le 24/12 à 17 h 48, validé par Louis)
- Sans compte : `joueur` reste null, rien n'est envoyé. Le compte est proposé après la 1re partie et par le bouton de l'accueil ; il reprend la progression locale. Ancien écran à l'arrivée : `__COMPTE_OBLIGATOIRE`.

## 24/12/2026 — En ligne sur Cloudflare
- **https://toupieroyale.fr/** (adresse officielle, ou https://toupieroyale.pages.dev/) : version gobelins + fluidité + jouer sans compte + adversaires incognito + bureau 2 et Cuve 2 (24/12, main à 3a22a4f fusionné). Mettre en ligne une version validée : `node outils/publier.mjs` (détails : `docs/CLOUDFLARE.md`).

## 24/12/2026 — Beauté du jeu, étape 3 : la Cuve, un vrai bol (Artiste)
- **Cuve normale depuis le 24/12 (Louis), ancienne : `?cuve2=0`** (`src/cuve2.js`, interrupteur `__CUVE2`) ; visible quand un duel se joue sur la Cuve.
- La physique est inchangée et reste à plat. `rendre()` (scene.js) descend les objets sur la pente avec `avantRendu`, puis les remet en place avec `apresRendu`.
- Le creux dessiné (3,4 cm) est le double de celui que donnerait la pente de la physique (1,7 cm), pour se voir d'en haut.
- Lignes touchées dans `src/scene.js` : l'import, `rendre()` / `dessiner()`, et `poserCuve` dans `decorTerrain()`. Rebord partagé avec le bureau 2 (`rebordNoyer`, `src/bureau2.js`).

## 24/12/2026 — Beauté du jeu, étape 2 bis : la vitrine de l'accueil (Artiste)
- **Louis a choisi l'accueil B.** Décor 3D prêt dans `src/vitrineNeon.js`, **pas encore branché** : lignes à poser par le Développeur dans `maquettes/PLAN-DE-POSE.md`, étape 2.
- Règle d'accord : menus violets, partie en noyer, toupie toujours posée sur du bois, bouton principal toujours orange. Maquette à jour (`maquettes/menus.html`).
- À demander à Louis : l'atelier garde-t-il son fond orange ou passe-t-il au violet ?

## 24/12/2026 — Beauté du jeu, étape 2 : bureau bois en essai (Artiste)
- **Bureau normal depuis le 24/12 (Louis), ancien : `?bureau2=0`.** Interrupteur : `__BUREAU2` (`src/bureau2.js`).
- Plateau de merisier, rebord de noyer en 12 douelles tenues par des clés de laiton, table de noyer, lumière centrée sur l'arène, objets regroupés. Textures : `assets/bureau2` (environ 170 Ko), refaites par `node outils/bureau2/textures.mjs`.
- Écart de couleur avec le fond (ΔE, téléphone, avant → après) : gobelins 42 → 44, piège 26 → 27, toupie 41 → 51, viseur 33 → 35. Rendu : +1 dessin par image, +1,3 % de triangles, même temps.
- **Défaut du bureau actuel** : son rebord est resté à la taille de l'arène de 60 cm alors qu'elle fait 55 cm depuis le 21/12, d'où le fossé noir. Les toupies rebondissent avant le rebord visible. Corrigé dans le nouveau seulement.
- Lignes touchées dans `src/scene.js` : 5, 69, 254, 358, 359, 360, 361, 362, 363, 370, 371, 372, 374, 603, 604, 605, 606, 621, 622, 631.

## 24/12/2026 — Beauté du jeu, étape 1 : maquette des menus (Artiste)
- `maquettes/menus.html` : avant / après pour l'accueil (A l'établi, B la vitrine), le salon, la recherche classée et la partie. Maquette seulement, rien dans `src/`.
- `maquettes/PLAN-DE-POSE.md` : audit, règles visuelles, interrupteur prévu `__INTERFACE_AVANT`, six étapes pour le Développeur.
- **À décider par Louis : accueil A ou B.** Ensuite : étape 2 le bureau, étape 3 le terrain creusé.

## 24/12/2026 — Musiques calmes (Artiste)
- Quatre ambiances maison d'environ 5 min (`sons/musique/calme-*.mp3`, 2,4 Mo chacune, une seule chargée à la fois) : accueil, atelier, manche, duel. Composées par `outils/musique/composer.mjs` (à relancer pour les changer).
- **Page d'écoute** pour Louis : `ecoute-musique.html` (nouvelle / ancienne). À valider à l'oreille.
- Fondu d'environ 1 s entre deux ambiances (net en quittant une partie), reprise là où l'ambiance s'était arrêtée. Anciennes musiques (Bach) : `globalThis.__MUSIQUE_BACH = true`.
- `NIVEAU_GOB` recalé à 0,04 : gobelins 9 à 11 dB sous le niveau moyen de la manche.
- Option à brancher (Développeur, main.js, appel `themeMusique`) : musique de l'atelier pendant la boutique entre deux manches.

## 24/12/2026 — Voix des gobelins (Artiste)
- `src/audio.js`, bloc « Gobelins » : une voix synthétisée par espèce (touché, écrasé + pièces d'or, arrivée, atterrissage, ricanement, piège posé, doré), sans fichier ni licence. `sfx.gobelin(action, type, dore, pan)`.
- **Bruit de fond** (Louis, 24/12) : tout le groupe reste 9 à 10 dB sous la musique avec 1, 10 ou 30 gobelins (volume perçu, réglages par défaut) ; doré 6 dB dessous. Il baisse encore si la musique est baissée ou coupée. Réglage unique : `NIVEAU_GOB` ; à recaler avec `mesurerFond()` quand la musique sera refaite.
- **À brancher par le Développeur** dans `majPartie` (match.js), juste après `majCafards(…)` : `sfx.gobelins?.(cafards, ARENE_R, partie.phase === 'jeu');`. Sans cette ligne : arrivée, touché et écrasé marchent (espèce devinée), mais pas l'atterrissage, les ricanements, les pièges, ni les voix de blindé, coureur et piégeur.
- Anciens bruits : `globalThis.__BRUITS_CAFARDS = true` (et d'office avec ?gobelins=0).

## 23/12/2026 — Fluidité (fusionnée avec les gobelins sur claude/project-thread-36aeo5 ; publication sur Cloudflare acceptée par Louis le 24/12)
- `src/regroupement.js` : mêmes triangles et mêmes matières en 2 à 3 fois moins d'envois. `Essaim` (cafards), `fusionnerRigide` (toupies en jeu, lanceur, ombre commune), `DecorFusionne` (décor : un objet qui bouge ressort tout seul du bloc). Ancien : `__SANS_REGROUPEMENT`.
- À savoir : une nouvelle partie de toupie animée dans `majToupies` doit être ajoutée à `PARTIES_MOBILES` (physics.js), sinon elle est fusionnée et ne bouge plus. Les cafards d'origine sont sur le calque 30 (pas dessinés, toujours cliquables).
- Interface : ce qui change à chaque image a son propre calque (`will-change`, index.html) ; ne pas animer `width` dans le HUD, utiliser `transform`.
- Mesurer : `node outils/mesure-fluidite.mjs pc|tel solo,vrille,duel,jouer` (un seul à la fois). Vérifier l'image : `node outils/comparer-rendu.mjs bois,marin [--tel] [--pieces] [--skins]`.
- Reste : mesurer sur un vrai téléphone. Au tout premier affichage de la recherche et de la boutique, Chrome fige environ 0,2 s (textes et ombres de l'interface), hors action.

## ⏩ REPRISE RAPIDE — 19/12/2026 (lire ceci d'abord)
**Outils** : Claude Code (CLAUDE.md, `.claude/skills/`) et ChatGPT / Codex (AGENTS.md, `.agents/skills/`, `.codex/hooks.json`) partagent
ce dépôt et CES fichiers : ETAT.md (état), PROMPTS.md (journal unique, CRLF, en fin de fichier), `roles/*.md` (mémoire de chaque spécialiste),
`docs/notes-sessions/` (notes entre sessions). Passation détaillée : **`docs/notes-sessions/2026-12-19-passation.md`**.

**Fait les 18-19/12 (tout est publié, gh-pages = main)** :
- 19/12 : passation vérifiée au commit 13a82cc sur les deux branches. Les copies Claude et Codex de `equilibrage-incremental/SKILL.md` sont identiques, attribution Donchitos/Claude-Code-Game-Studios corrigée.
- Économie : un achat = 1 point, stats d'argent ÷2 dans POINT, cafards moins coriaces au début (`VIE_K2`), fenêtre d'égalité 0,1 s.
- Sons organiques (guitare, piano, taikos), ancien : `__SONS_ELECTRO`. Pièces 3D : 0 conflit d'emboîtement (1 304 paires).
- Stats à 100 % : Critique au-delà → dégâts critiques ; Chance au-delà → stat tirée ×3,5 (prix d'un lot de Chance, Nid +1,75, Multi-lancer et Priorité exclus).
- Glisse : peut devenir négative (accélère, plafond 1,5 m/s) ; base très faible (perte 50 %/s, 0 % en 5 lots ; POINT.glisse 1,17).
- Recherche de l'atelier corrigée (stat Chance = `veine`, Trèfle doré = `chance`). Bots : Chance au-delà de 100 % comprise.
- 19/12 : bug Hydre (Engrenage double + Jumelle = −130 tr/min) → Rotation jamais sous 1 % (`__HYDRE_AVANT_19_12`).
- 19/12 : **Jumelle** (augmente Prisme) = +1 toupie, toutes les stats ÷ `DIVISEUR_JUMELLE` = **1,07** (config.js ; place 4,88 au tournoi,
  moyenne des Prismes 4,48). Anciens : `__JUMELLE_MALUS`, `__JUMELLE_SANS_DIVISEUR`.
- Décisions de Louis : intérêts de la Tirelire restent linéaires ; **pas de Jackpot** ni d'offre spéciale (une partie exceptionnelle
  ≈ 1 sur 1 000, quand augmentes et améliorations dorées s'accordent : un peu de hasard, pas de stratégie qui gagne toujours).
- Aucune attraction des toupies vers les cafards (Flair retiré le 20/12, 0f6ea39, `__FLAIR` pour l'ancien) : seulement des déplacements aléatoires.
- Dégâts (21/12, 431f35c) : formule unique duel + cafards = K × (vitesse ÷ 0,95 + rotation ÷ 600 + poids + Lames) ÷ 4, sans diamètre. Règle de Louis : K ne se change que si TOUS les coups sont trop forts/faibles ; si une seule stat pose problème (ex. toutes les toupies à lames font trop mal), on règle CETTE stat (table POINT), pas K.
- Pièces ×2 (21/12, 4fe9e14, BUDGET_POINTS 1,6) : Increvable 1er en parties réelles (2,73), Banquier s'effondre.
- Bureau ET arène de duel = 0,55 m (21/12, b33d4ea ; `__ARENE_06_21_12` pour 0,6) : duels sans contact 35 → 24 %. Diamètre : stat la plus forte contre les cafards (+74 % de tués à 12 points) ; Louis a choisi l'option moyenne : POINT.diametre 2,11 → 1,5 (a6d7170, `__DIAMETRE_211_21_12`) = +0,7 cm par point (10,6 / 14,9 / 19,3 cm à 0 / 6 / 12 points).
- Argent : tout linéaire, Combo compris (21/12, fc5c00e ; `__COMBO_LOG` pour l'ancien logarithme).
- 21/12 : arène de duel = bureau 0,6 m (4999e6c, `__ARENE_DUEL_035`) — ⚠ 40 % de duels sans contact ; diamètre option B, base 10,6 cm, POINT.diametre 2,11 (392639f) ; fiches des pièces complétées (ddb8e12, `__BUDGET_POINTS`). En attente de Louis : pièces P1/P2 (b940009), formule de dégâts F2 « somme de paires » (7444594).
- PV avec plusieurs toupies = somme des % ÷ √n (jamais la moyenne) : cf77b5e, `__PV_MOYENNE` pour l'ancien. Les duels simulés des bots ne comptent pas les toupies.
- Pièces : depuis k = 2 (8ac6906) une pièce ne vaut que 0,8 achat au niveau 1 (2,4 au niveau 5), pièces d'argent ≈ ¼ ; propositions BUDGET_POINTS 1,6 mesurées (b940009), en attente de Louis.
- 20/12 : argent des cafards par paliers après chaque duel (PALIERS_PRIME, ×2,81 à l'étape 9 ; ed4be6c) ; POINT.tornade 0,2 → 0,07
  (a961d06) ; POINT.nid 0,5 (80582bb) ANNULÉ par 4b3bc82 : comparaison fausse à points égaux (un achat de Nid = 0,5 point ; à prix égal le Nid valait déjà la Prime ; l'offre rare affichait +0 cafard) → POINT.nid reste 1. Sans Flair : 2,5 à 4,5 cafards tués par lancer ;
  Combo au niveau de Prime/Trèfle (pas trop faible). Le modèle des bots (bots.js) sous-estime les tués et le Nid : à recaler.

### 23/12 — Sortie publique dans le navigateur (chantier en cours, une étape à la fois)
1. FAIT (359e10f) : mode test et « +10 000 🔩 » seulement en local (`estLocal`, save.js). Reste `window.__tc2` dans la console, à traiter avec les comptes.
2. FAIT (50c156c) : comptes joueurs OBLIGATOIRES et allumés en ligne avec Supabase (Paris, offre gratuite). Configuration vide dans src/comptes-config.js = comptes éteints. Confirmation par e-mail coupée avec l'accord de Louis : à remettre avant l'ouverture au public, avec un service d'e-mails (sans lui, pas de « mot de passe oublié »).
   ESSAI (c0984e4) : gobelin voleur à la place du dessin des cafards avec ?gobelins=1 (mémorisé ; ?gobelins=0 pour revenir), éteint par défaut. Louis sur son téléphone, 24/12 : « Fluide et joli ». Suite : quatre autres gobelins (session « Pièces », crédits Meshy à faire valider), puis le piège et les textes.
   Nom affiché : « Toupie Royale » (bd3c8f5) ; dépôt, adresse et clés de sauvegarde inchangés.
3. Boutique en argent réel : pass de combat et lots calculés le 26/12 dans docs/ACHATS-INTEGRES.md ; pass VALIDÉ (4,99 €, récompenses doublées), confié au Développeur, caché et sans paiement. Avant : Louis : une pièce de toupie à 0,99 €. Proposé, non validé : pièce au choix (jamais au hasard), 3 émoticônes 0,99 €, skin 1,99 €, bureau 2,99 €, pack de départ 4,99 €. À faire (Louis, 26/12 : « intégrer les achats dans le jeu ») : paiement Stripe en mode test, livraison et remboursement côté serveur, solde et réclamations côté serveur, plafond par semaine, règles des boîtes au hasard par pays ; rien en vente sans son accord.
Avant de vendre : entreprise déposée (dossier LDWorx en brouillon) et autre hébergeur (GitHub Pages interdit les boutiques).
**26/12** : entreprise en place, son activité déclarée couvre les achats intégrés (texte donné par Louis ; détails gardés hors du dépôt, qui est public). Reste avant la vraie vente : question aux impôts (clients d'autres pays de l'UE, commissions Stripe), mentions légales, conditions de vente, médiateur, règles des boîtes au hasard.

### 19/12 — Bureau et décors
Plateau en marqueterie, éclairage, accessoires Blender et cadrage portrait bois et atelier. GLB vérifié sans erreur, 38 678 → 16 396 triangles. Chrome PC et format mobile, clics vérifiés. Ancien rendu via __BUREAU_BOIS_AVANT. Suite son.

### 19/12 — Ambiance sonore
Bois et établi spatialisés dans src/audio.js. Chrome PC et mobile émulé, choc isolé au plus −14,4 dBFS mesuré, mix complet −10,4 dBFS. Silence vérifié après fondu sans musique, écoute réelle à valider. Ancien mix __MIX_BUREAUX_AVANT. Suite fluidité.

### 19/12 — Rendu navigateur
Halo calculé à 75 % par axe, redimensionnements évités (scene.js). Chrome CPU ralenti ×4, médiane PC 13,7 → 14 ms et portrait 8,8 → 8 ms sur la dernière comparaison, gain global non établi. Instanciation des pattes expérimentale désactivée après régression. Suite duels hébergés.

### 19/12 — Duels hébergés
Lecture adaptative et envoi par image au plus, ancien via __DUEL_RESEAU_AVANT. tests/lecture-duel.mjs passe. Deux pages Chrome via ouvrirReseau local, perturbations simulées sur 9 s, immobilité invité 146 → 13 ms avec verdict cohérent. Test synthétique salon perturbé p95 229 → 243 ms, 9 → 10 images figées. À valider sur relais Internet et téléphone réel.

### 19/12 — Test PC et téléphone terminé
Premier duel réel à deux, salon hébergé par le PC, défaite PC −30 PV. Observation PC partielle, sans mesure de latence. Louis rapporte de petites saccades et des chargements sur téléphone contre les cafards et en PvP. Louis annule le second test. Petits sauts aussi sur PC, mesurer en solo.
Suite dans l’ordre : musique moins électronique, chevauchements, fluidité et chargements mobiles, lanceur affiché à 90° au début du duel (appui direct au centre), appui long sur argent pour intérêts prévus et stats, avis artistique.

### 19/12 — Musique acoustique dans les quatre scènes
Quatre enregistrements CC0 de Bach, une seule piste chargée à la fois (src/audio.js, sons/musique). Lecture, coupure, reprise et transitions testées Chrome PC et mobile émulé. Écoute à valider. Ancien moteur __MUSIQUE_AVANT. Suite assemblages.

### 19/12 — Corriger le gyroscope et les couronnes à roulement et inertie
Base gyro Blender ajourée, animation rétablie, bagues et doublon corrigés dans src/topMesh.js. Contrôle Chrome de 306 poses aux niveaux 1, 3 et 5 sans recouvrement entre emplacements au seuil de 1 mm³. Contacts internes fixes encore présents, pas de garantie sur toutes les animations. Ancien __MONTAGE_7_AVANT. Suite fluidité solo.

### 19/12 — Préparer le plateau et les impacts pendant la recherche solo
Chrome CPU ×4, Jouer en portrait émulé, pause maximale avant lancer 1119 → 272 ms puis 182 → 72 ms après. PC 322 → 196 puis 66 → 67 ms. GLB prioritaires, shaders anticipés, réemploi des taches, barres optimisées. Pics menu encore variables, téléphone physique non remesuré. Ancien __PERF_SOLO_AVANT. Suite lanceur.

### 19/12 — Recentrer le lanceur et aligner la visée dès le début du duel
Après un tir oblique, 89° résiduels → 0° avant le duel et tir central vérifié dans Chrome PC et portrait. Placement, annulation et expiration testés. Ancien __LANCEUR_ORIENTATION_AVANT. Suite appui long sur argent puis lisibilité du duel.

### 19/12 — Afficher les intérêts prévus par appui long sur le solde
Bulle du solde en jeu et en boutique avec reliquat, taux et prochain versement. Chrome PC et mobile émulé, 19 pièces avec reliquat 0,96 → +1 et 10 500 → +525. Menu visible à 375 px. Suite avis artistique et lisibilité du duel.

### 19/12 — Dégager la visée et harmoniser les jauges de duel
En-tête ambre et acier, terrain et propriété temporairement affichés, cadrage adapté. Contrôle Chrome PC et mobile émulé en visée et au tir sans chevauchement des jauges et consignes. Ancien __DUEL_HUD_AVANT. Étapes 5 à 11 terminées, ressenti sur appareil réel à confirmer.

**19-20/12 (suite, tout publié)** :
- **Règles de combat de Louis** (docs/REGLES-COMBAT.md, src/combat.js, tests/regles-combat.mjs, 24 repères) : lancer parfait ×1,25,
  rotation perdue linéaire, seuil = base × équilibre, dégâts entre toupies = K × vitesse × masse × lames, mur à perte fixe + rebond.
  Ajouts de Louis : coup sur un CAFARD selon la rotation (K_CAFARD_ROTATION 5,66) ; Glisse DÉGRESSIVE (% de la vitesse du moment,
  ne s'arrête jamais), base **33 %/s** (COEF.frottement = −ln 0,67), 0 % en 5 lots (POINT.glisse 1,17 inchangé). Plancher de Rotation retiré.
  Anciens : `__COMBAT_AVANT_19_12`, `__COUP_CAFARD_VITESSE`, `__GLISSE_LINEAIRE_19_12`, `__GLISSE_BASE_50`, `__PLANCHER_ROTATION`.
- **Vie des cafards** : 3 PV au round 1 puis +3 %/round (VIE_20_12, choisi par l'Équilibreur ; 8 % jugé trop fort). Ancien : `__VIE_AVANT_19_12`.
- **Argent des cafards** : × (1 + 0,1443 × ln(round)) (PRIME_LOG_A ; ×1,33 au round 10). Anciens : `__PRIME_EXPONENTIELLE`, `__PRIME_FIXE_17_12`.
- Mesure (vraie physique) : toupie de base ≈ 4,2-4,5 cafards/lancer ; acheteur/non-acheteur 68/9/24.
- ChatGPT / Codex a fait 11 commits le 19/12 (décor marqueterie, musiques Bach CC0, duels réseau plus fluides, visée) : relus, rien supprimé.

**Ouvert / à faire** :
- 23/12, **hébergement : Cloudflare Pages + toupieroyale.fr** (achats intégrés, GitHub exclu par Louis) : tout est prêt, étapes dans docs/CLOUDFLARE.md ; attend le compte Cloudflare et le .fr de Louis.
- 23/12, **nom du jeu : « Toupie Royale »** (Louis). Version à publier : branche claude/project-thread-36aeo5 = main (gobelins et comptes, 24/12) + fluidité + nouveau nom + aperçu de partage ; attend l'accord de Louis. Ne PAS renommer les clés internes `toupie-cafard-2-…` (sauvegardes) ni les sujets du relais. Adresse conseillée : toupieroyale.fr (libre le 23/12, OVH 5,99 € puis 9,35 €/an) ou toupieroyale.github.io (gratuit, organisation à créer) ; changer d'adresse fait perdre les sauvegardes locales sans compte et oblige à corriger les balises og: et l'URL Supabase. Lien d'ami bloqué tant que le tutoriel n'est pas fait. GitHub Pages interdit un site surtout commercial : Cloudflare Pages avant les achats intégrés.
- Les Lames pèsent peu contre les cafards (15-27 points → +13-20 % de cafards tués) : à revoir dans la table POINT (Équilibreur).
- Louis doit écouter les nouveaux sons et regarder les pièces en ligne (avis non donné). Ancien pic du mannequin −7 dB corrigé le 19/12.
- `outils/excel-stats.mjs` cassé → STATS.xlsx pas à jour depuis le 18/12 (POINT a changé : argent ÷2, glisse 1,17).
- (réglé le 20/12) Cafards tués par lancer revenus à ≈ 4,2-4,5 avec la Glisse dégressive à 33 %/s ; Élan mesuré à 4,94 (+6 points).
- Jumelle 1,07 : mesurée au tournoi seulement, pas en vraie physique.

## 2026-12-18 — Coordination locale
Codex sur le PC de Louis — Quatre fiches historiques conservées dans roles/. Son et critique visuelle ont leurs propres mémoires locales. Une mission à la fois, sans transmission du fil. Voir AGENTS.md.

> À lire au début de chaque session, **à la place** des longs documents. À mettre à jour à la fin de chaque session.
> Dernière mise à jour : 2026-12-19 (chef de projet Claude, PC de Louis ; passage possible à ChatGPT / Codex).

## 🔧 18/12 — Étape 6 : recherche de l'atelier corrigée (Développeur)
- Cause : le clic sur une stat cherchait son nom ET les identifiants (« chance » = id du Trèfle doré ; la stat « Chance » est `veine`) → Chance montrait aussi les 5 pièces de Trèfle doré (8 au lieu de 3).
- `statsRecherche()` / `piecesRecherche()` (src/stats.js) : nom exact d'abord, puis identifiant exact, puis nom partiel ; pièces avec la stat en bonus ou en malus (après), jamais à 0 ; par leur nom seulement si le texte n'est pas une stat.
- Test : `node tests/recherche-atelier.mjs` (27 filtres × 95 pièces). Ancien : `__RECHERCHE_AVANT`. À corriger (Artiste/texte) : la Pépite (`ame-pepite`) dit « Chance » mais donne du Trèfle doré.

## 🔧 18/12 — Étape 5 : Glisse négative (Développeur)
- La Glisse continue sous 0 % (même pente) : vers 4 points la perte devient négative, la toupie accélère en glissant (6 points : −17,5 %/s).
- Garde-fou `VITESSE_MAX_GLISSE = 1,5 m/s` (src/config.js) : la Glisse n'accélère plus au-delà (mesuré : 152 cm/s max avec la pente de l'arène) ; bords et chocs intacts.
- Affichage : « −17,5 %/s : accélère », effet concret « accélère : 150 cm/s en 2,8 s ». Ancien : `__GLISSE_PLANCHER_0`. Les simulations des bots utilisent la même physique (non mesuré).

## 🔧 18/12 — Étape 4 quater : Chance au-delà de 100 % corrigée (Développeur)
- L'offre de Chance à 100 % coûte un lot commun de Chance (même courbe, plus de surcoût ×2,5) et compte pour la Chance : le prix de la stat tirée ne bouge pas.
- Points donnés : 3 achats × 3,5 = 10,5 points ; le Nid peut être tiré : 0,5 × 3,5 = 1,75 cafard (même rapport que le légendaire ×3 → 1,5 ; 1,5 effectif, le reste s'ajoute). Multi-lancer et Priorité exclus.
- `paquetChance()` (src/data/boutique.js), comptage dans `acheter()` (src/match.js) ; ancien lot : `paquetChanceAvant` ; tout l'ancien : `__CHANCE_PLAFOND`. `offreBot()` (bots.js, Équilibreur) suppose encore ×2,5.

## 🔧 18/12 — Étape 4 ter : dégâts critiques au-delà de 100 % (Développeur)
- Critique : au-delà de 100 % (x = 0,06 × pente × points > 1), coups × (1 + x) : 120 % → ×2,2, 150 % → ×2,5 (`critMult`, src/stats.js). Ancien (toujours ×2) : `globalThis.__CRIT_X2 = true`.
- Vérifié : seuil ×2, seuil + 5 points ×2,16 ; en physique (400 coups) dégâts ×1,086 pour ×1,081 annoncé.

## 🔧 18/12 — Étape 4 bis : stats en effets concrets (Développeur)
- Chaque stat en % ou coefficient dit ce qu'elle change en jeu, pour la toupie du joueur : `CONCRET`, `concret(id, stats)`, `concretAvantApres()` (src/stats.js). Ligne 🎮 sur les offres (avant → après), « 🎮 En jeu, ta toupie » dans l'aide des Réglages (refaite à l'ouverture).
- Exemple vérifié en physique : perte 3,2 % → 3,1 % = 23,44 s → 24,20 s de rotation sans choc (annoncé 23,4 → 24,2).
- Sans traduction ajoutée : Précision (dépend du joueur), Arc et Laser (dépendent de la vitesse et de la longueur), Combo, Tourbillon, Toile (déjà en s ou cm) ; stats déjà en unités (cm, g, tr/min, cm/s, PV, 💰).
- Formule du coup sur un cafard dans src/config.js (`DEGATS_BASE`, `ROTATION_CAFARD`, `elanCoup`), utilisée par physics.js et l'affichage. Ancien affichage : `__AIDE_STATS_AVANT`.

## 🔧 18/12 — Étape 4 : stats à 100 % et Chance au-delà (Développeur)
- Ce que devient une stat au bout : `auDela100(id, stats)` / `AU_DELA_100` (src/stats.js), affiché sur l'offre de boutique (« 🔝 100 % : … ») et dans l'aide des stats (« À 100 % »). Critique à 100 % : plus aucun effet (×2 fixe depuis le 17/12 soir) ; Blocage → Endurance ; dorés → Prime ; Endurance, Glisse, Inertie, Équilibre au plancher : plus d'effet.
- Chance 🎲 à 100 % (`chanceAuDela`, src/config.js) : l'offre de Chance porte une stat cible tirée à l'affichage (`cibleChance`, src/data/boutique.js ; ni Nid, ni Multi-lancer, ni Priorité) ; ses points × `MULT_CHANCE_AU_DELA` (3,5) au prix de cette stat (surcoût ×2,5). Ancien : `globalThis.__CHANCE_PLAFOND = true`.
- Vérifié en partie : achat → Lames +10,5 points, Chance inchangée. Les bots ne connaissent pas encore la règle (ils montent la Chance au-delà de 100 %) : à l'Équilibreur.

## 🔧 18/12 — Étape 3 : emboîtement des pièces du CODE (Développeur)
- `node outils/emboitement/controle.mjs` (dans l'onglet) : **0 conflit** sur 1 304 paires (avant : 239) ; disque de liaison : 0 traversée (flasque de l'Artiste).
- Formes du code ramenées au gabarit (src/topMesh.js, src/piecesUniques.js) : base cœur (cœurs sur le dessus r 20,5), noyau (plus de 2e roche, lave sur le dessus), lestée/coffre/braise/aimantée/écailles (r ≤ 25,5, rien sous l'âme), gyro (moins incliné), couronnes roulement/tisseuse/chaîne/lames (alésage ≥ 26,2), rivets de niveau hors de la place de l'âme.
- Branchés : `couronne-flasque.glb`, `ame-socle-code.glb`, `pointe-platine.glb` (fonction `montage()` de topMesh.js). Aucune stat changée.
- Retour aux anciennes formes : `globalThis.__FORMES_AVANT_EMBOITEMENT = true` (vérifié : 239 conflits).

## 🎨 18/12 — Étape 3, lot 2 : FINITION des modèles
- 16 âmes en modèle : socle propre à chacune, qui raconte sa stat (`socle()` de toupies.py ; ancien socle noir commun : `-- --socle-v1`) ; le dragon garde son socle runique. Finition : base alu, gyro, couronnes large, dents, lames. Anciens .glb : `assets/modeles/archive-2026-12-18-lot2/`.
- Prêts à brancher pour le Développeur (non branchés) : `couronne-flasque.glb` (remplace le disque gris), `ame-socle-code.glb` (âmes du code), `pointe-platine.glb` (pointes du code) — voir `docs/notes-sessions/2026-12-18-inventaire-pieces.md`.
- Vérifié : `controle.mjs` 239 paires (inchangé, toutes dues au code), 0 entre modèles ; planche avant/après `docs/notes-sessions/2026-12-18-planche-lot2.jpg`.

## 🔧 18/12 — Étape 3 (lot 1) : pièces de toupie et EMBOÎTEMENT
- Contrôle par script : `outils/emboitement/controle.mjs` (dans l'onglet du jeu : `(await import('/outils/emboitement/controle.mjs')).controler()`) voxelise chaque pièce à sa place et mesure les chevauchements des 1 304 paires voisines ; `planche.mjs` = vignettes. Gabarit : base r ≤ 25,5 mm et rien au-dessus de son haut sous l'âme (r < 16,5) ; couronne alésage ≥ 26,2 ; pointe rien au-dessus de h.
- Lot 1 refait dans Blender (toupies.py, pieces5.py ; anciens .glb dans `assets/modeles/archive-2026-12-18/`) : base plomb Ø 58 → 51, tirelire (fente et hublots sur le dessus visible, plus rien dans l'âme), trésor, noyau, couronne lames (alésage 26,4), pointes bille, pivot, rubis.
- Mesuré : 322 → 239 paires en conflit ; 0 entre modèles Blender ; pointe×base 0. Les 239 restantes = géométrie du code (base lestée, cœur, coffre, écailles, braise, gyro, noyau SIG ; couronnes roulement, tisseuse, chaîne…) : liste et corrections proposées dans `docs/notes-sessions/2026-12-18-inventaire-pieces.md`, pour le Développeur.
- Reste : lot finition (socle des âmes, disque de liaison des couronnes, pointes du code). Les .glb ne sont pas versionnés à part (empreinte de topMesh.js) : cache navigateur possible ~10 min sur GitHub Pages.

## ⛸️ 18/12 — Glisse de base très faible
Perte de base 50 %/s (`COEF.frottement` 0,6931), 0 % en 5 lots (`POINT.glisse` 1,17, après le budget des pièces) ; ancien : `__GLISSE_AVANT_18_12`. Toupie de base : 3,55 cafards/lancer (4,16 avant), bord du bureau atteint 59 % des lancers (89 %).

## 🎲 18/12 — Étape 4 (bots) : Chance au-delà de 100 %
Les bots évaluent l'offre de Chance au-delà de 100 % comme la stat tirée (`offreBot`, src/bots.js). En tournoi, aucun bot n'atteint 100 % (~30 points de Chance à acheter) : places inchangées, la règle ne touche que le joueur.

- 18/12, étape 4 quater : les bots suivent la règle corrigée (offre au prix d'un lot de Chance, achats comptés pour la Chance).

## ⚖️ 18/12 — Fenêtre d'égalité 0,1 s (décision de Louis)
`PARTIE.fenetreEgalite` 0,3 → 0,1 s (ancien : `globalThis.__EGALITE_03 = true`). Vraie physique, étape 6, 300 duels : acheteur contre même toupie sans achat 68/22/10 → 73/7/20 % (V/N/D) ; deux toupies identiques : nuls 31 → 21 %.

## ✅ 18/12 — Étape 1 bis appliquée (k = 2) : un achat = 1 point, argent ÷2 dans POINT, cafards moins coriaces au début
- Appliqué : `POINTS_ACHAT` 1 (boutique.js, le Nid garde son prix) ; POINT prime 0,5 · combo 2,555 · chance 3,205 · tirelire 0,62 · veine 1 (pieces.js, APRÈS le budget des pièces : pièces inchangées) ; vie des cafards renfort 0,2 et ×1,025 par lancer (config.js, `VIE_K2`). Ancien : `globalThis.__AVANT_K2 = true`.
- Vérifié : tournoi 1 500 parties (acheteur contre même toupie sans achat 60/73 → 71/87 % à l'é3/é6 ; argent de B à l'é10 1 915 → 685 ; revenu par manche médian inchangé) ; vraie physique é6 : 48/33/19 → 65/20/16 % (victoire/nul/défaite) ; boutique PC 1280×800 et téléphone 375×812 : « lot de +3 points » à 19 💰.
- Reste : `fenetreEgalite` (0,3 s, nuls) attend Louis ; `docs/STATS.xlsx` non régénéré (outils/excel-stats.mjs : 13 écarts de formules déjà présents avant).

## 📏 18/12 — Étape 1 bis : vie des cafards et poids des améliorations (mesure)
- Rapport : `docs/notes-sessions/2026-12-18-etape1bis-vie-et-achats.md`. Le jeu n'a pas changé.
- Constat : à l'étape 3, une toupie qui achète n'a que ~1,5 point de combat de plus (0,5 point par achat). En vraie physique, contre la même toupie sans achat : 40 % de victoires, 36 % de nuls, 24 % de défaites.
- Proposé (k = 2, à faire par le Développeur, avec un interrupteur) : `POINTS_ACHAT` 0,5 → 1 (boutique.js, Nid inchangé) + stats d'argent ÷2 dans POINT (prime 0,5 · combo 2,555 · chance 3,205 · tirelire 0,62 · veine 1). Vie des cafards : renfort 0,45 → 0,2 et ×1,025 par lancer (config.js). Mesuré : acheteur à l'é6 en physique 48 → 65 % de victoires, nuls 33 → 19 %, argent sans hausse.
- Les nuls viennent surtout de la fenêtre d'égalité de 0,3 s (config.js) : décision de Louis.

## ✅ 18/12 — Étape 2 : sons ORGANIQUES (moins électroniques), src/audio.js
- Musique v4 « organique » (`planifierV4`, thèmes `THEMES4`) : modèles physiques au lieu d'oscillateurs. Menu / boutique / atelier = guitare en arpèges + contrebasse pincée (Karplus-Strong), piano feutré, balais (chill). Partie = cordes graves en spiccato, taïkos (modes de membrane), chœur « ah » (formants), cor une phrase sur deux (épique) ; duel = même chose plus sombre et plus serré (Am F Dm E).
- Bruitages : dans `ton()`, carrés et dents de scie passent par un passe-bas (son boisé / cuivré au lieu du bip) ; tic du minuteur = horloge en bois ; lanceur = ressort d'acier qui vibre. Chocs, ronron, jingles et bruitages Kenney inchangés.
- Ancien son complet (lo-fi au menu, musique v2 en partie, sons durs) : `globalThis.__SONS_ELECTRO = true` avant le chargement.
- Vérifié au navigateur (PC 1024×768 et téléphone 375×812) : musique menu/boutique/partie/duel bien choisie (`__etatMusique()`), aucune erreur console. `mesurerNiveau` : menu −35,6, atelier −34,8, partie −33,4, duel −32,6 dB RMS, crêtes ≤ −17,6 dB ; lanceur −12,4 dB (ancien −11,1). Non écouté : Louis doit écouter (PC + téléphone).
- Remarque : crête à −7 dB à l'impact sur le mannequin d'entraînement (chocs existants, hors étape).

## ✅ 18/12 — Organisation en SPÉCIALISTES (règle 9 de CLAUDE.md)
- roles/ : TRONC-COMMUN.md (règles de tous) + EQUILIBREUR.md, ARTISTE.md, TESTEUR.md, DEVELOPPEUR.md (domaine, fichiers autorisés, état, décisions de Louis, pièges). La fiche est la mémoire du spécialiste, mise à jour à chaque fin de tâche.
- La session principale = chef de projet : elle découpe (règle 8), envoie chaque étape au bon spécialiste (une session fresh par domaine, réutilisée), vérifie avant d'annoncer. Agent critique : seulement sur demande de Louis.
- Aucun code du jeu modifié ; les 4 sessions de spécialistes ne sont pas encore lancées.

## ✅ 18/12 — Socle v3 : charnière (plus de barre), plus loin de l'arène, socle ADVERSE en duel
- outils/blender/socle.py : la fourche en demi-anneau (qui barrait le médaillon vu de la caméra) est remplacée par une charnière au bas du médaillon (chape à 2 oreilles + nœud) ; aucune pièce ne se traverse (oreilles à 0,03 de l'axe, lunette à plus de 0,045). Fourche : --fourche.
- src/socle-augmentes.js : place selon l'arène du moment (PC : ARENE_R + 0,13 sur le côté ; téléphone : sous l'arène) — en duel, la caméra s'approche et l'ancienne place fixe sortait de l'écran. Anciennes places : __SOCLE_PRES.
- Socle adverse en duel (même modèle, rouge carmin + chrome + lueur rouge), de l'autre côté ; clic → « Augmentes de <nom> ». Interrupteur __SANS_SOCLE_ADVERSE.
- Vérifié : duel PC 1280×800 (les deux visibles, NDC ±0,68) et téléphone 375×812 (les deux sous l'arène).

## ✅ 18/12 — Socle des augmentes v2 (Blender, bras à cardan)
- outils/blender/socle.py → assets/modeles/socle-augmentes.glb (550 Ko) : pied laiton/acier à jonc doré et lueur, colonne baguée, 3 bras courbes. Chaque médaillon est tenu par un cardan : fourche en demi-anneau (etrier<i>) qui tourne sur le téton du bras, lunette (cadre<i>) qui bascule entre deux pivots. Le médaillon tient dans une sphère plus petite que la fourche : aucune pièce ne peut en traverser une autre.
- src/socle-augmentes.js : construireV2 / orienterCardan (la face regarde la caméra, léger balancement). Ancien arbre : __SOCLE_V1. Aperçu : outils/socle-apercu.png.
- Vérifié : face vers la caméra (produit scalaire 0,997–1) PC 1280×800 et téléphone 375×812 ; pas de chevauchement avec le cahier sur PC.

## ✅ 18/12 — Icônes 3D : ombre portée retirée (43 icônes re-rendues)
- Gabarit (icones_menu.py, scene_rendu) : le sol reste mais invisible à la caméra (plus de tache sombre sous les icônes ; il garde le reflet clair des métaux plats, sinon l'or et l'acier viraient au noir). Ancienne ombre : option --ombre.
- Vérifié : accueil téléphone 375×812 sans tache ; atelier PC 122/122 images maison chargées.

## ✅ 18/12 — Icônes 3D néon, lot 3 : accueil + monnaies (10 emojis remplacés partout)
- outils/blender/icones/icones_ui.py → assets/icones-maison/ui/<code>.png (128/ pour le web). src/icones.js : ICONES_3D (ces codes prennent la PNG 3D au lieu du SVG Fluent ; retour : __ICONES_UI_FLUENT).
- 🎮 manette, 🏆 coupe, ▶ bouton rond, 🤝 = icône Défi, 🎯 cible + fléchette, 📋 bloc-notes coché, ⭐ étoile, 🔩 écrou, 💰 sac $, 🎁 cadeau. Écrou et cible refaits après le critique DA.
- Vérifié : 58 images du lot chargées, 0 cassée ; accueil PC 1280×800 et téléphone 375×812.

## ✅ 17/12 soir — Icônes 3D néon des stats, lot 2 : les 27 stats sont faites
- 17 de plus (icones_stats.py, LOT2 : lancer avec « -- lot2 ») : glace, volant d'inertie, mur + flèche, éclat, bouclier, flammes, bobine Tesla, toile + toupie suspendue, laser en V, spirales vertes, tornade, élan, cible + toupie, 3 toupies, nid d'œufs néon, cœur, dé. 8 refaites après le critique DA.
- Vérifié : 27/27 chargées dans l'atelier (PC).
- Suite : les autres icônes du jeu (boutons, monnaies, missions…), par lots.

## ✅ 17/12 soir — Icônes 3D néon des stats, lot 1 (10/27)
- outils/blender/icones/icones_stats.py (gabarit = icones_menu.py) : endurance (batterie), diamètre (flèche), poids (kettlebell), lames (lames triangulaires), équilibre (gyroscope), rotation (traînées + éclairs), prime (pièces), combo (chaîne), trèfle doré, tirelire (cochon + flèche montante). Relu 2 fois par le critique DA.
- Affichées seulement dans la liste des stats (ui.js iconeStat) ; anciens emojis : __ICONES_STATS_EMOJI. 128 px : assets/icones-maison/stats/128.
- Reste : 17 autres stats, puis les autres icônes du jeu (par lots de 10).

## ✅ 17/12 soir — Icônes maison 3D néon dans la barre de menu
- 6 icônes modelées dans Blender (outils/blender/icones/icones_menu.py, rendu Cycles, palette cyan/violet/magenta/graphite/chrome), validées par Louis après 6 passes avec un agent critique DA : accueil = l'arène, atelier = outils croisés, boutique = carton ouvert d'où sort une toupie, collection = vitrine en verre, défi = 2 toupies qui s'affrontent, réglages = engrenage-toupie.
- Masters 512 px dans assets/icones-maison, versions web 128 px dans assets/icones-maison/128 (reduire.py). Anciens emojis : __ICONES_MENU_EMOJI. Vérifié PC (1280×800) et téléphone (375×812).
- Suite (demande de Louis) : toutes les autres icônes du jeu dans ce style, par lots de 10 relus par le critique à 24 px.

## ✅ 17/12 soir — Icônes Microsoft Fluent Emoji (nettes, pro)
- 164 icônes remplacées par Fluent Emoji « Color » (MIT, SVG en dégradés, mêmes codes) dans assets/icones-fluent (+ LICENCE.txt). Nos dessins gardés : __ICONES_MAISON. Taille 1,2 → 1,3 em. Socle des augmentes aussi.
- Vérifié : 307 icônes de l'atelier chargées, aucune cassée. Comparaison : outils/icones/comparaison-fluent.html.
- Reste à faire (même demande) : carton de la boutique et outils de l'atelier (modèles 3D) plus beaux ; émotes animées.

## ✅ 17/12 soir — Atelier plus rempli
- Plaque sous la toupie (PC, > 720 px) : nom du build, style, tr/min, durée de rotation, diamètre ; suit la toupie (main.js placerPlaque, projection de la vitrine). Ancien : __SANS_PLAQUE.
- Onglets Toupie/Lanceur/Terrain/Skins/Émotes sur UNE ligne (Émoticônes → « Émotes »), PC et téléphone (375 px : tout tient).

## ✅ 17/12 soir — Bord collant A+B, plus de revenu fixe de manche
- Bord collant (physics.js) : A = l'Inertie réduit la rotation perdue (× s.inertie : 4 % → 3,6 % à 30 pts ; __COLLANT_SANS_INERTIE) ; B = le Rebond retarde le collage (v0 × max(0,5 ; 2 − q) ; à 30 pts, arrivée pleine vitesse → repart à 14,8 % au lieu de 7 % ; __COLLANT_SANS_REBOND). L'Inertie n'aide PAS la vitesse (Louis).
- ECONOMIE.revenuManche 2 → 0 (Louis : supprimer les 2 💰 de fin de manche ; ancien : __REVENU_MANCHE).
- Bouton ⏩ : caché dans menus/atelier, gardé en partie (validé par Louis).
- Suite : atelier plus rempli et agréable ; puis icônes/visuels nets et pro (recherche, assets) — carton de la boutique et outils de l'atelier compris.

## ✅ 17/12 soir — Stats d'argent à égalité (table POINT)
- POINT : prime 3,7 → 1,0 ; combo 8 → 5,11 ; chance (Trèfle doré) 1,6 → 6,41 ; tirelire 1,1 → 1,24. Ancien : __ARGENT_EGAL_NON.
- À 20 points dans UNE seule stat : chacune ×2,2 d'argent sur une partie de cafards de 8 étapes (avant : Prime ×5,45, Tirelire ×2,01, Combo ×1,56, Trèfle ×1,31) ; à 10 points ×1,6.
- Outils : tests/equilibrage/specialistes.mjs (toutes les stats, modèle des bots) et combo-reel.mjs (Combo avec la vraie formule de match.js, cafard par cafard). ⚠️ Le modèle des bots SOUS-ESTIME le Combo (COMBO_CAFARDS) : à recaler pour les tournois.
- Suite de la passe : stats contre les cafards (Tourbillon ×2,25, Diamètre ×1,8, Rotation ×1,58, Nid ×1,32, Lames ×1,02 à 20 pts) puis stats de duel.

## 🟡 17/12 soir — Atelier : bouton ⏩ ×3 caché hors partie ; demandes en file
- main.js retourAtelier cache #accelerer (il restait affiché dans l'atelier). En partie contre les cafards il existe toujours (accélère ×1/×2/×3) : question posée à Louis.
- FILE D'ATTENTE (Louis, dans l'ordre) : 1) atelier « utiliser l'espace vide » (message coupé, précision demandée) ; 2) émoticônes/icônes nettes en vectoriel (« très pixelisé ») ; 3) passe d'équilibrage ; 4) boutique : achat/ouverture des cartons fluide (60 i/s, 30 min), tout charger d'avance comme pour les combats.
- Questions en attente : bord collant (A Inertie rotation, B Rebond retarde le collage, C Inertie vitesse) ; garder les 2 💰 de fin de manche ?

## ✅ 17/12 soir — Une musique par moment : menu, cafards, duel
- audio.js (basculerMusique2, themeMusique) : menu/atelier = morceaux lo-fi ; en partie, le lo-fi se baisse et s'arrête, puis musique synthétisée « partie » (cafards, rythmée, swing léger, 0,27 s/croche) ; au duel, baisse presque au silence puis thème « duel » (tendu, sans swing, 0,25 s/croche) ; retour au menu = lo-fi. Ancien : __MUSIQUE_UNIQUE. Test : __etatMusique().
- Mesures : menu −34,7 dB RMS ; passage menu→partie −53 dB ; partie −33,7 ; passage cafards→duel jusqu'à −108 puis −35 ; retour menu lo-fi. Vérifié PC (navigateur) ; pas écouté sur le vrai téléphone.
- À FAIRE ENSUITE (Louis) : atelier (espace vide, bouton ×3 en bas à droite) ; puis émoticônes/icônes nettes (vectoriel, « très pixelisé ») ; puis une passe d'équilibrage.

## ✅ 17/12 soir — Skins pour les 36 pièces qui n'en avaient pas
- src/skins.js : 36 pièces ajoutées à la table T (nom signature + famille) → chacune peut porter les 8 familles comme les autres (95/95 pièces). Les skins changent la matière, pas la forme : pas besoin de Blender. Vérifié en jeu : base lestée Galaxie, âme dragon Néon, couronne broyeuse Lave dans la vitrine ; onglet Skins « 1/8 ».

## ✅ 17/12 soir — Tirelire vérifiée (aucun code changé)
- Mesuré en jeu : 172 💰, taux 12,05 %, bouton Prêt → 192 💰 (+20, reste 0,73 reporté). Intérêts versés au Prêt, sur l'argent gardé après achats (depuis 24907c8), linéaires.
- Les 184 vus par Louis = ancienne formule logarithmique : 100 × ln(1+172/100) × 12 % = 12,0 💰 (remplacée par le linéaire le 17/12).
- À la fin de la manche, il reste le revenu fixe de manche (ECONOMIE.revenuManche = 2 💰) et les gains d'augmentes : pas touchés, question posée à Louis.

## ✅ 17/12 soir — Bord collant = l'inverse du rebondissant
- physics.js : vitesse gardée au bord collant × 1/(1+(v/v0)²), v0 = 40 % de la vitesse de lancer (BORDS.collantRef). Rebond de base : arrivée 40 % → repart à 3 % ; arrivée 100 % → 2,1 % (avant : 15 %). Rotation inchangée. Ancien : __COLLANT_FIXE. Description du terrain mise à jour. Vérifié par calcul et chargement sans erreur ; PAS vu en duel sur ce terrain.

## ✅ 17/12 soir — Quitter pendant la boutique la ferme
- main.js retourAtelier cache le panneau #bilan (boutique) et la page du socle ; ui.js afficherBilan ne s'ouvre plus si la partie est déjà quittée. Ancien comportement : __BOUTIQUE_APRES_QUITTER. Vérifié sur PC (boutique ouverte → Quitter la partie → menu propre) ; même code sur téléphone, pas testé à part.

## ✅ 17/12 soir — Socle des augmentes sur le bureau + page « Mes augmentes »
- src/socle-augmentes.js : arbre en laiton à 3 branches posé sur le bureau pendant la partie (à droite de l'arène ; écran en hauteur : sous l'arène) ; médaillons couleur de rareté + icône. Clic/toucher → page : nom, rareté, descriptif, état, et « Apporté dans cette partie ». Interrupteur __SANS_SOCLE.
- Suivi de l'apport (src/augmentes.js, etat.apport[id]) : dégâts bonus sur les cafards (physics.js), 💰 gagnés, 💰 économisés (soldes, relances, gratuit), PV gagnés/évités/infligés en plus/perdus en plus, points de stats. Vérifié en jeu (PC + téléphone) : +3,9 dégâts bonus mesurés sur un vrai lancer.

## ✅ 17/12 soir — Banque de 6 émoticônes + bouton Muet (façon Clash Royale)
- Atelier → build → onglet « 💬 Émoticônes » : 6 cases (clic sur une case puis sur une émoticône), collection des 9 (save.banqueEmotes). En partie, la grille montre la banque + bouton Muet (ignore les émoticônes reçues). src/emotes.js (banque, rendreBanque, TOUTES).
- Déblocage (niveaux, boutique) pas fait : toutes débloquées pour l'instant (save.emotesDebloquees prévu) ; voir docs/PLAN-SITE-ET-ACHATS.md.

## 📌 17/12 soir — À garder en tête : site avec comptes et achats, émoticônes à débloquer
- docs/PLAN-SITE-ET-ACHATS.md : sortie d'abord sur un site (comptes, achats intégrés, serveur et matchmaking à étudier avec Louis), puis les stores ; émoticônes : 1-2 de base, d'autres par les niveaux, d'autres seulement en boutique à prix démesurés. Rien à faire maintenant.

## 🟡 17/12 soir — Émoticônes ANIMÉES (6 de départ) — banque à finir
- 9 émoticônes animées de Pivot (SVG animés, Inkscape) : outils/emotes/dessiner-emotes-animees.mjs → assets/emotes/*.svg ; planche : outils/emotes/planche.html. Les 6 de départ en partie : salut, haha, ouin, grrr, bravo, wow. À débloquer : ecrase, etourdie, feu. Ancienne version fixe : `__EMOTES_V1`.
- RESTE À FAIRE (demande de Louis, façon Clash Royale) : banque de 6 émoticônes choisie dans l'atelier parmi celles débloquées ; bouton Muet en partie pour couper celles de l'adversaire ; comment se débloquent les 3 autres (à demander à Louis).
- Puis demandes 5 à 9 : socle des augmentes, boutique à fermer en quittant, bord collant, Tirelire, skins des pièces.

## ✅ 17/12 soir — Les 164 emojis du jeu redessinés (icônes maison)
- 164 icônes dessinées dans le style de la mascotte Pivot (gros trait brun, couleurs chaudes) : outils/icones/icones-1..4.mjs → assets/icones/<code>.svg (ouvrables dans Inkscape), liste src/data/icones.js ; planche de contrôle : outils/icones/planche.html.
- src/icones.js : à l'affichage, chaque emoji du texte devient son dessin (le code continue d'écrire des emojis). Restent en emoji : bulles d'aide (title), listes déroulantes, dessins sur canvas (boîtes 3D). Ancien : `__EMOJIS_SYSTEME`.
- Vérifié PC (menu, atelier) et téléphone (panneau des stats en partie).

## ✅ 17/12 soir — Émoticônes en partie (style Clash Royale)
- 8 émoticônes de « Pivot », la mascotte toupie : GG, Haha, Wow, En feu, Écrasé !, Étourdie, Grrr, Ouin. Dessins vectoriels retouchables dans Inkscape (assets/emotes/src/*.svg, générés par outils/emotes/dessiner-emotes.mjs), exportés en PNG 192 px par Inkscape (outils/emotes/exporter.ps1).
- src/emotes.js : bouton en bas à gauche → grille de 8 ; bulle « nom + émoticône » 2,6 s en haut à gauche. Anti-spam : 2,5 s entre deux, 3 sur 12 s, sinon bloqué 8 s (et réception limitée à 4 sur 10 s par joueur). Envoi à tous en salon (multi.js, type emote) et en défi à 2 (match.js messageAmi).
- Vérifié PC + téléphone en solo ; pas encore testé à plusieurs en ligne. Les bots n'envoient pas d'émoticônes.

## ✅ 17/12 soir — 1er équilibrage par le calcul (agent mathématicien, sans combat)
- Rapport : docs/EQUILIBRAGE-MATHS-17-12.md (tableau 16/12 → maintenant de toutes les valeurs, estimations, confiance).
- Appliqué (table POINT, `__MATHS_17_12_NON` pour l'ancien) : Prime 1,8 → 3,7 (+25 % d'argent par point) ; Chance boutique 4,62 → 2 (100 % de Chance = 15 points).
- À décider avec Louis : Trèfle doré, Combo, Nid nettement trop faibles (la table seule ne suffit pas à les rendre justes) ; Tourbillon, Tirelire : gardés.

## ✅ 17/12 soir — Son coupé hors de la fenêtre
- src/audio.js (sonFenetre) : onglet caché, appli en arrière-plan ou fenêtre sans focus → musique en pause et sons suspendus ; tout revient au retour. Ancien : `__SON_HORS_FENETRE`. Testé au navigateur (événements simulés) ; pas encore sur un vrai téléphone.

## ✅ 17/12 soir — Cercle de couleur sous les toupies : fin liseré
- src/physics.js : le halo du camp (vert = toi, rouge = adversaire) passe de 0,043–0,058 à 0,040–0,046 (fin liseré au pied de la toupie). Ancien : `__HALO_LARGE`.

## ✅ 17/12 soir — Chance affichée en % : 100 % = que des légendaires
- La stat Chance 🎲 affiche « X % de Chance » = veine × 0,1 ÷ 3 × 100 (src/stats.js). À 100 % (veine 30), toutes les offres sont légendaires (vérifié). Avec POINT.veine 4,62 : 1 point = 15,4 %, 6,5 points = 100 %. Valeur de POINT.veine : en cours d'estimation (agent mathématicien).

## ✅ 17/12 soir — Retours de Louis sur la liste « fait sans demande »
- Intérêts de la Tirelire : LINÉAIRES (argent gardé × taux), plus de logarithme (`__INTERETS_LOG`).
- Argent d'un cafard : cafard × Prime × doré × Combo, tout MULTIPLIÉ (`__ARGENT_ADDITIF`). Valeurs de Prime, doré, Combo inchangées (à revoir avec Louis).
- Chance : la division par 3,7 est annulée, POINT.veine 1,26 → 4,62 (`__CHANCE_DIV37`) : ~8 points = 100 % légendaires.
- Plus de hausse de l'argent par étape (`__PRIME_ETAPE`) : un cafard de base rapporte pareil à l'étape 1 et 30.
- Étapes 1 à 3 : cafards de base seulement ; le mélange d'espèces est décalé de 2 étapes (`__COMPOSITION_V1`).
- Contre les cafards : plus d'arrêt au bout de 300 s (`__ARRET_300S`) ; le temps passe à ×10 dès 30 s puis ×100 dès 60 s après le lancer.
- Coup critique : toujours ×2 (`__CRIT_MULT`). Planchers retirés : Nid −9 (`__NID_PLANCHER`), stat ≥ 1 % (`__PLANCHER_1PC`).
- Gardés tels quels (Louis) : Multi-lancer 0,08 ; perte de vitesse à 2 décimales ; diamètre +12 % par point ; décors des terrains ; creux de vie supprimé.

## ✅ 17/12 soir — Vie des cafards : formule d'hier soir, adoucie (1,12 → 1,08 par étape)
- Louis : « par rapport à hier soir, les cafards gagnent trop de vie ; la hausse round par round un petit peu plus douce ; rien d'autre ». `REGLAGE_17_12.vieEtape` = 1,08 (src/config.js), même formule qu'hier soir (×1,03 par lancer en plus). Les essais du jour (1,03 par étape, puis vie linéaire par manche : `__VIE_LINEAIRE`) sont annulés.
- Vie de base d'un cafard (hier soir → maintenant) : étapes 1-3 inchangées (4,0 / 4,0 / 3,7) ; é5 5,5 → 5,1 ; é8 9,8 → 8,2 ; é10 13,9 → 10,8 ; é12 19,6 → 14,1.

## ↩️ 17/12 soir — Lames remises à +1,9 % par point (Louis : « je ne t'ai pas parlé des Lames »)
- `POINT.lames` revient à 0,668 (+1,9 % de dégâts par point), comme avant le 17/12. Le passage à 2,0 (+5,7 %) n'avait pas été demandé ; gardé derrière `globalThis.__LAMES_57`.
- Vie des cafards : en attente de la décision de Louis (revenir à l'état d'avant les essais du jour).

## ✅ 17/12 soir — Chance par PALIERS (légendaires seulement si énorme Chance), un lot = 3 achats, Excel à jour
- Louis : « tout lot compte pour 3 achats » ; « si quelqu'un investit énormément dans la Chance, il n'a que des légendaires, très très improbable ; pas de plafond à 100 % à l'affichage » ; « tout passe par le tableau ».
- Lot rare : compte pour 3 achats de sa stat comme un commun (`paquet`, src/data/boutique.js ; ancien : `__LOT_RARE_ACHATS`).
- Chance 🎲 : modèle par paliers (`poidsRaretes`, src/config.js) : chaque offre a un palier (commune 0-1, rare 1-2, épique 2-3, légendaire 3+) décalé de 0,1 × Chance. Force réglée dans la table : `POINT.veine` 2 → 1,26 (même valeur moyenne d'une offre par point qu'avant, −10 % pour le lot à 3 achats) ; les pièces porte-bonheur suivent toutes seules. 0 pt : 76/18/5/1 % · 5 pts : 28/55/13/4 · 8 pts : 0/75/19/6 · 16 pts : 0/0/75/25 · **24 pts : 100 % légendaires** (jamais vu : en 1000 parties, au plus 7,5 points). Mythique : même effet par point (0,08). Ancien modèle : `__RARETE_POIDS`.
- Affichage de la stat : toute la répartition (communes · rares · épiques · légendaires), plus de « % rares ou mieux ».
- Tournoi 1000 parties, ancien contre nouveau : mêmes places (±0,2). **À voir** : sans l'inflation (supprimée ce soir) et avec la nouvelle vie des cafards, la Ferme à cafards domine le modèle des bots (place 2,1, 61 % de victoires ; Banquier 5,7, Orpailleur 6,6).
- Règle 5 bis ajoutée à CLAUDE.md : tout équilibrage passe par la table POINT. docs/STATS.xlsx refait (formules linéaires, 100 g, critique ; 175 cas vérifiés contre le code, 0 écart).

## ✅ 17/12 soir — Inflation des prix supprimée (Louis : « c'est nul »)
- `INFLATION` = 0 dans src/data/boutique.js : le prix d'une amélioration ne dépend plus que du nombre d'achats de CETTE stat. Remettre : `globalThis.__INFLATION = 0.02`.
- Reste en place : un lot rare compte pour plus d'achats de sa stat (×1,5 / ×2 / ×3), donc le lot suivant de cette stat coûte plus cher.

## ⚡ Reprise rapide (17/12) — à lire en premier dans une nouvelle session (PC ou téléphone)
- **Prompts : UN SEUL journal, `PROMPTS.md`**, pour toutes les sessions (PC, Cloud depuis le téléphone, Remote Control). Chaque demande y a son entrée ; mettre **(téléphone)** ou **(PC)** dans le titre. Lisible partout, avec recherche : **https://louisdeeguerry-dev.github.io/toupie-cafard-2/journal.html** (refait par `node outils/versionner.mjs`, donc à chaque publication). Une session Cloud qui ne pousse pas sur GitHub perd ses prompts : toujours pousser.
- **Notes entre sessions** : `docs/notes-sessions/` (plus dans un dossier du PC que le téléphone ne voit pas). **Interrupteurs** (anciennes règles gardées) : `docs/INTERRUPTEURS.md` (`node outils/interrupteurs.mjs`). **Index des documents** : `docs/README.md`. Ancien contenu d'ETAT : `docs/HISTORIQUE-ETAT.md`.
- **Règles de jeu en vigueur (17/12)** :
  - POINTS FIXES : chaque stat = points × `POINT[stat]` (src/data/pieces.js) × 0,57 ; **tout est linéaire** : hausse `1 + a·L`, baisse `1 − a·L` jusqu'à 0 (une toupie qui ne ralentit plus est possible mais très rare) ; pas de min ni de max, seulement des extrêmes très durs à atteindre.
  - Cafards : vie = formule par étape d'hier soir avec ×1,08 par étape (et ×1,03 par lancer) ; Lames +1,9 % par point.
  - Toupie de base : 9,2 cm, **100 g** (`MASSE_BASE`, tous les calculs en poids ÷ MASSE_BASE).
  - Argent : divisé par 2 le 17/12 ; inflation des prix SUPPRIMÉE le 17/12 au soir (Louis) : `INFLATION` = 0 ; intérêts de la Tirelire touchés en appuyant sur Prêt, après les achats.
  - Tout l'équilibrage d'avant le 17/12 : `globalThis.__ANCIEN_17_12 = true`.
- **Publier** : `node outils/versionner.mjs` → `git add` (seulement ses fichiers) → commit → `git pull --rebase` → `git push origin main` et `git push origin main:gh-pages`.
- **Mesurer** : vraie physique dans un onglet du jeu (`tests/equilibrage/phys-augmentes.js`, `phys-cafards.js`) ; tournois rapides en Node (`tests/equilibrage/tournoi-strategies.mjs`).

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
- `tests/equilibrage/etude-augmentes.mjs` : 300 💰, tout dépensé au hasard, sans intérêts ni Tirelire, augmentes au hasard, 25 % des augmentes et 2 stats interdites au hasard par toupie. 110 000 parties. Relevés bruts sur **D:\Projets\toupie-cafard-2-etudes** (Louis : tout sur le disque D).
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

## 2026-12-18 — Outils graphiques
Conseil graphique uniquement — 94 GLB recensés sous assets/modeles (archives comprises), aucune image intégrée. Pistes à évaluer sur téléphone : Spector.js et glTF Transform. Aucune installation ni mesure de fluidité.
