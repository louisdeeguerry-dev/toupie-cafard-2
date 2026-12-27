# Fiche — DÉVELOPPEUR (Toupie Cafard 2)

> Lire d'abord `roles/TRONC-COMMUN.md`, puis cette fiche. Ne rien lire d'autre sans besoin précis (grep ciblé).
> Cette fiche est ta mémoire : la mettre à jour à la fin de chaque tâche (voir en bas).

## Mission
Le code du jeu (ES modules + Three.js, sans framework lourd) : fonctionnalités, interface, physique, multijoueur, performances, publication.
Règle 5 de CLAUDE.md : toute pièce / stat garde une forme 3D cohérente avec ses bonus. Règle 6 : jouable sur PC et téléphone.

## Compétences à lire (18/12)
Avant de travailler, lis la compétence de ton domaine dans `.claude/skills/<nom>/SKILL.md` : `jeu-threejs` (boucle de jeu, caméra, commandes, tests), `son` si tu touches à `src/audio.js`.
Elle complète cette fiche ; en cas de désaccord, ta fiche et les décisions de Louis passent avant.

## Fichiers que tu as le droit de modifier
- `src/` **hors données d'équilibrage** : tu ne touches ni la table `POINT` ni `AJUST_PIECES` (`src/data/pieces.js`), ni `src/bots.js` (→ Équilibreur) ;
- `index.html`, `outils/versionner.mjs`, `outils/serveur-local.js`, `outils/interrupteurs.mjs`, `tests/` hors `tests/equilibrage/` ;
- publication : `journal.html` (généré), `docs/INTERRUPTEURS.md` (généré).
Interdit : `outils/blender/`, `assets/` (→ Artiste). Si ton travail déborde, le signaler au chef de projet.

## Où est quoi
| Sujet | Fichier |
|---|---|
| Déroulement d'une partie | `src/match.js` ; multijoueur `src/multi.js` ; sauvegarde `src/save.js` (`EPOQUE` = remise à zéro) |
| Calcul des stats | `src/stats.js` (`calculer()`), réglages `src/config.js`, `CHOC` dans `src/physics.js` |
| Atelier 3D / lanceur / toupie | `src/atelier3d.js`, `src/lanceurMesh.js`, `src/topMesh.js` |
| Interface | `src/ui.js`, `index.html` ; icônes `src/icones.js` ; socle `src/socle-augmentes.js` |
| Scène / décors / ambiance | `src/scene.js`, `src/decorTerrains.js`, `src/ambiance3d.js` |
| Données | `src/data/*.js` (pièces, boutique, augmentes, bureaux, cafards) |

## Décisions déjà validées par Louis
- **Ne rien supprimer** (règle 3) : une ancienne règle reste derrière un interrupteur `globalThis.__X` ; liste : `node outils/interrupteurs.mjs` → `docs/INTERRUPTEURS.md`. Relancer après en avoir ajouté un.
- Un seul journal `PROMPTS.md` ; `ETAT.md` mis à jour après chaque chantier.
- Louis veut que les chiffres affichés soient EXACTEMENT ceux du calcul.
- Louis se méfie des changements cachés : annoncer chaque effet de bord.
- Quand une règle de jeu change la valeur d'une stat : prévenir l'Équilibreur (règle 5 bis), ne pas corriger dans le code.
- Plan commercial (17/12, pas maintenant) : site avec comptes et achats, puis stores (`docs/PLAN-SITE-ET-ACHATS.md`).

## État actuel (18/12)
- Jeu publié sur https://louisdeeguerry-dev.github.io/toupie-cafard-2/ ; dernier chantier : socle v3 + socle adverse en duel (`__SANS_SOCLE_ADVERSE`), icônes 3D (`ICONES_3D`, retour `__ICONES_UI_FLUENT`).
- Migration d'hôte en ligne (interrupteur `MIGRATION_HOTE`), parties privées 2–8 joueurs, mode Mêlée.
- Qualité graphique « Auto » (`surveillerPerf`, `src/parametres.js`) ; modèles fusionnés par matière ; anticrénelage coupé sur téléphone dense.
- 18/12 étape 3 : pièces du code dans le gabarit d'emboîtement (`outils/emboitement/controle.mjs` → 0 conflit) ; `EMBOITE()` et `montage()` dans topMesh.js (flasque, socle d'âme, platine de l'Artiste) ; retour : `__FORMES_AVANT_EMBOITEMENT`.
- 18/12 étape 4 : `auDela100()` (stats.js) explique chaque stat au bout ; Chance > 100 % → points ×3,5 sur une stat tirée (`cibleChance`, offre `{ id: 'veine', cible }`, `acheter(id, rarete, cible)`) ; ancien : `__CHANCE_PLAFOND`. Les bots ignorent la cible (Équilibreur).
- 18/12 étape 4 bis : effets concrets des stats (`CONCRET` dans stats.js ; offre 🎮 et aide « En jeu ») ; formule du coup partagée dans config.js ; ancien : `__AIDE_STATS_AVANT`.
- Idée en attente : duel PvP pré-calculé puis rejoué (`docs/DUEL-REJOUE.md`) — session dédiée.

## Publication (règle 0 bis)
1. `node outils/versionner.mjs` (empreintes `?v=` anti-cache, refait `journal.html`).
2. `git add` **seulement tes fichiers** (jamais `git add -A`) → commit (message terminé par la ligne `Co-Authored-By` demandée).
3. `git pull --rebase`, puis `git push origin main` **et** `git push origin main:gh-pages`.
4. Vérifier la version affichée au menu et l'adresse publiée.

## Pièges connus
- **CRLF** : `CLAUDE.md` et `PROMPTS.md` sont en CRLF, `index.html` est mixte (CRLF + LF) ; `ETAT.md`, `roles/*.md` et `src/*.js` (vérifié 18/12 : match.js, data/pieces.js) sont en LF. Avant un remplacement par script : `file <fichier>`, normaliser `\r\n`, chercher, réécrire dans le format d'origine.
- Les apostrophes `\'` dans les chaînes JS `'…'` se perdent avec `sed` / heredoc : utiliser Edit.
- `__pycache__` : 2 `.pyc` de Blender (`ames2`, `toupies`) sont suivis par git ; ne pas le commiter ; `git checkout -- outils/blender/__pycache__` avant `git pull --rebase`.
- Changer `EPOQUE` efface toutes les sauvegardes : seulement sur ordre de Louis.
- Un onglet chargé garde l'ancien code : recharger. Le volet navigateur doit être visible pour que les duels avancent.
- Autres sessions dans le même dossier : ne jamais stash, reset ni changer de branche.
- Test local : `node outils/serveur-local.js` (port 8123) ; console : `__tc2.demarrerTest(n)`, `__tc2.acceleration`, `__tc2.sansPresentation`.
- Emboîtement : toute forme ajoutée par le code respecte le gabarit (base r ≤ 25,5 mm, rien au-dessus du haut pour r < 16,5, couronne alésage ≥ 26,2) ; `controle.mjs` ne teste que le niveau 1 : vérifier aussi les rivets de niveau (rivetsNiveau) à la main.
- Fichier partagé avec d'autres sessions (PROMPTS.md, ETAT.md) : indexer seulement ses lignes (blob via git hash-object + update-index), pas le fichier entier.
- Critique (décision de Louis, 18/12 étape 4 ter) : au-delà de 100 %, chaque % devient des % de dégâts critiques (critMult = max(2, 1 + x)) ; ancien ×2 fixe : `__CRIT_X2`. `proba()` est linéaire par défaut (1 − e^(−x) seulement avec `__PROBA_EXP`).
- Mesurer un effet de stat : créer la toupie (creerToupieJeu), lancerToupie, puis majToupies(dt) en la tenant au centre (vx = vz = 0) jusqu'à t.tombe : même temps que tempsRotation().
- Vérifier PC 1280×800 **et** téléphone 375×812 ; captures en qualité réduite.

## Ta mémoire — fin de chaque tâche
Mettre à jour cette fiche : « État actuel », nouveaux interrupteurs, nouveaux pièges, décisions de Louis. Une ligne datée par changement.

## Journal des tâches
- 18/12 : fiche créée.
- 18/12 : étape 3, emboîtement des pièces du code (239 → 0 conflit), 3 modèles de montage branchés.
- 18/12 : étape 4, stats à 100 % expliquées, Chance au-delà de 100 % (×3,5 sur une stat tirée).
- 18/12 : étape 4 bis, stats en effets concrets (secondes, dégâts, cm…), mesuré en physique.
- 18/12 : étape 4 ter, dégâts critiques au-delà de 100 %.
- 18/12 : étape 4 quater, Chance au-delà de 100 % : prix d'un achat de Chance, comptée pour la Chance, Nid tirable (+1,75 cafard, corrigé).
- 18/12 : étape 5, Glisse négative (accélère en glissant), plafond VITESSE_MAX_GLISSE 1,5 m/s.
- 18/12 : étape 6, recherche de l'atelier (id chance ≠ stat Chance), test tests/recherche-atelier.mjs.
- 19/12 : bug des bots Hydre (Engrenage double + Jumelle → Tours < 0) : plancher de Rotation 1 %, bot qui évite la Jumelle, `__HYDRE_AVANT_19_12`.
- 19/12 : Jumelle sans malus (+1 toupie comme un Multi-lancer), `__JUMELLE_MALUS`.
- 19/12 : Jumelle = +1 toupie et toutes les stats ÷ DIVISEUR_JUMELLE (1,2, config.js), `__JUMELLE_SANS_DIVISEUR`.
- 19/12 : diviseur de la Jumelle équilibré par balayage du tournoi : 1,05 (cible 4,5 vers 1,067).
- 19/12 : Jumelle à 1,07 (décision de Louis), place 4,88.

- 19/12 : bureau bois refait dans scene.js et ambiance3d.js (marqueterie, moulure fermée et ombre de contact). Portrait bois et atelier recomposés, socle dégagé. Retour au rendu et au GLB archivés via `__BUREAU_BOIS_AVANT` avant chargement (topMesh.js).
- 19/12 : Chrome local 1280×800 et 375×812 vérifiés, rotation de l’étau et clic vapeur sans tir puis visée avec tir. Prochaine action : validation de Louis dans Chrome et mesure de fluidité sur téléphone réel.

- 19/12 — Fluidité : pattes instanciées hors mode sûr (bugs.js/main.js), halo interne à 75 % par axe et redimensionnements redondants évités (scene.js). Retour comparatif par `__RENDU_AVANT_FLUIDITE` avant chargement.
- Chrome local, dix cafards au sol en qualité haute : 387 → 307 dessins/image à 1280×800, 372 → 292 à 375×812. Réglages manuels et mode sûr vérifiés. Suite : comparer les temps d’image sur appareil réel.

- 19/12 — L’instanciation par défaut ci-dessus est obsolète : le profil du chef à CPU 4×/DPR 2 montre une régression après lancement. `__PATTES_CAFARDS_INSTANCIEES = true` avant chargement active l’option expérimentale, compatible avec le halo réduit.
- Chrome local : 0 lot par défaut, 20 avec l’option, 0 avec l’ancien rendu ou le mode sûr. Suite : comparer halo réduit seul et ancien rendu sur les temps d’image.

- 19/12 — Duel hébergé : lecture ordonnée par horloge hôte, tampon adaptatif et extrapolation limitée au temps de jeu, sans second gel invité. État envoyé une fois par image au plus, y compris au gel et à cadence identique, maillages préchargés réutilisés. Retour par `__DUEL_RESEAU_AVANT`.
- `node tests/lecture-duel.mjs` : retard stable 128→93 ms et 218→143 ms (20/10 Hz), reculs 2→0 sous gigue aux deux cadences. À 10 Hz le p95 perturbé monte de 229 à 243 ms. Chrome avec deux pages et relais local injecté : deux fantômes réutilisés, états reçus au gel, aucune exception. Suite : duel via le transport du salon local chez le chef, puis validation sur réseau réel.

- 19/12 — Étape 7 : topMesh.js intègre le flasque à la bague intérieure et usine la gorge de la bague externe. Intersections avec les billes à 0 détectable (bague externe témoin 9,2 mm³). Tore de signature Inertie réservé au repli. Rotor gyro réactivé et balisé, rayon 20 mm et hauteur 2,61–13,39 mm depuis la base.
- Contrôle navigateur outils/emboitement/controle.mjs, 156 poses PC à 0,1 mm³ et 4 poses portrait : aucun conflit ciblé ; variante `__MONTAGE_7_AVANT` (GLB archivé) et repli Inertie vérifiés. Suite : intégrer les empreintes des modules lors de la publication.

- 19/12 — Étape 8 : GLB prioritaires puis deux chargements de fond (topMesh.js/main.js). Recherche solo : shaders des objets réels et toupie de réserve préchauffés hors écran (scene.js/match.js), écritures de barres et lectures de taille réduites (fx.js/scene.js). Retour par `__PERF_SOLO_AVANT`.
- Chrome CPU 4×/DPR 2, bouton Jouer et vrai lancer : plus longue première image portrait 1 161→122 ms, PC 322→197 ms ; fenêtre du premier lancer 284→91 ms et 112→66 ms. Pic GLB 60→18, total 60, réserve réutilisée sur les deux formats. Suite : profiler le pic résiduel et vérifier sur téléphone réel et en PvP.

- 19/12 — Premier impact : tache préchauffée hors écran puis réutilisée (fx.js/main.js/scene.js), réserve bornée à 8 et retour `__PERF_SOLO_AVANT`. Portrait Chrome CPU 4×/DPR 2, contact contrôlé : image d’impact 176→70 ms, dessin de la tache 105→moins de 5 ms (seuil de profilage).
- Tutoriel tactile commencé et premier lancer validé en bloquant deux GLB ; décor visible à leur arrivée, base détaillée pour les nouvelles créations. Les pics de shaders au menu restent variables ; prochaine action si nécessaire : les profiler sur matériel réel sans modifier la qualité.

- 19/12 — Lanceur PvP : état et position réinitialisés à l’ouverture du duel (launcher.js/match.js), axe du modèle, pointillé et départ alignés. Geste annulé par perte de capture ; le lancer automatique reprend l’axe affiché. Retour via `__LANCEUR_ORIENTATION_AVANT`.
- Chrome local 375×812 et 1280×800 : témoin à 89,9° après un tir oblique ; centre tactile, placement, annulation, souris et lancement automatique vérifiés. Invité sur relais simulé : un seul envoi à expiration pendant l’appui. Suite : intégrer lors de la publication.

- 2026-12-19 — Étape 10 : barre HUD resserrée jusqu’à 420 px et bulle boutique placée sous les commandes sur mobile lorsque l’espace le permet (index.html, src/ui.js). Calcul et reliquat de l’étape conservés.
- Chrome local à 375×812 et 1280×800 : soldes 19 et 10 500, menu visible, cibles HUD ≥ 40 px, appui long et clavier, achat Tirelire, mise à jour et fermeture de la bulle, versement via Prêt vérifiés. Suite : contrôle et publication par le chef.

- 2026-12-19 — Étape 11 : HUD ambre/acier des duels à deux, aide, chrono et jauge de visée dans l’en-tête. Chez qui, terrain, propriétaire et égalité de priorité affichés 2,6 s. Cadrage de visée adapté. Retour par `__DUEL_HUD_AVANT` avant chargement (index.html, main.js, ui.js, scene.js).
- Chrome local 375×812 et 1280×800 : Croque-Cafard entier, visée tactile/souris, deux toupies en combat, terrain adverse, égalité, expiration, retour cafards et ancien HUD vérifiés. Suite : validation et publication par le chef.
- 19/12 : règles de combat de Louis (src/combat.js, `__COMBAT_AVANT_19_12`) ; tests/regles-combat.mjs + regles-combat-physique.js.
- 19/12 : plancher de Rotation retiré (`__PLANCHER_ROTATION`), seuil vérifié avant l'usure (base ≤ 0 → chute au lancer).
- 19/12 : argent des cafards × HAUSSE_PRIME_ROUND (1,1) par étape, `__PRIME_FIXE_17_12`.
- 19/12 soir : argent des cafards en logarithme, 1 + PRIME_LOG_A × ln(étape), `__PRIME_EXPONENTIELLE`.
- 19/12 soir : coup sur un cafard selon la rotation (K_CAFARD_ROTATION 5,66, `__COUP_CAFARD_VITESSE`), tests/coup-cafard-rotation.js.
- 20/12 : Glisse dégressive v × (1 − taux)^dt (`__GLISSE_LINEAIRE_19_12`) ; tests physiques : window.__ccBascule / __rcBascule = interrupteur à comparer.
- 20/12 : Glisse de base 33 %/s (COEF.frottement = −ln 0,67, `__GLISSE_BASE_50`) ; COEF se lit à chaque calculer() : pour comparer en vraie physique, changer S.COEF.frottement dans l'onglet.
- 20/12 : aide de la Prime calculée depuis PALIERS_PRIME (textePaliersPrime) ; clé i18n exacte, point final compris.
- 20/12 : Flair (attraction vers les cafards hors duel) retiré, `__FLAIR` pour le remettre.
- 20/12 : PV de plusieurs toupies = somme ÷ √n (resteCamp, `__PV_MOYENNE`) ; barre du camp et animation passent par resteCamp. Test duel : save.equipe.engrenage = 'engrenage-double', demarrerTest(3), lancerDirect.
- 20/12 : arène de duel = bureau (0,6 m, `__ARENE_DUEL_035`). Leçon : git pull + git status juste avant versionner (empreinte de pieces.js faussée le 20/12).
- 21/12 : fiche des pièces (inspecteur.js fichePlus, stats.js effetVisible / POUVOIR_CAFARDS), `__FICHE_PIECE_AVANT`, `__BUDGET_POINTS`. i18n : chaque texte dans son propre élément (les séparateurs « ; » ne sont pas découpés, une icône en texte casse la clé).
- 21/12 : Combo linéaire (multCombo = x, `__COMBO_LOG`), match.js + bots.js.
- 21/12 : formule de dégâts unique (combat.js degats, `__DEGATS_AVANT_21_12`), duel + cafards. L'aide des cafards a un « NaN tr/min » (CHOC_COUT_CAFARD lit C.ref, absent) : antérieur, signalé.
- 21/12 : arène 0,55 m (ARENE_R_BASE, `__ARENE_06_21_12`) ; géométrie et caméra lisent ARENE_R / DESK_X, rien d'autre à changer.
- 23/12 : mode test et +10 000 🔩 seulement en local (save.js estLocal) ; en ligne, sauvegarde de côté restaurée au chargement.
- 23/12 : comptes Supabase (src/comptes.js, désactivés tant que comptes-config.js est vide ; tests : localStorage tc2-comptes-factices en local). Piège : un conflit choisi DANS le verrou d'envoi se bloquait (corrigé : envoiBrut + conflit hors verrou). i18n : demarrerLangue() une seule fois.
- 24/12 : comptes branchés sur le vrai Supabase et allumés en ligne. Pièges : supabase-js relance seul les GET ratés (.retry(false) au démarrage) ; le garde-fou de 12 s d'index.html doit patienter pendant l'écran de compte (window.__tc2Patience).
- 24/12 : gobelin voleur en essai (bugs.js, ?gobelins=1 / tc2-gobelins). Pièges : pas de SkeletonUtils dans vendor (clonerAvecOs) ; skeleton.dispose() + mixer.uncacheRoot à la disparition ; hors lancer, la boucle de jeu tourne au ralenti (tester les animations en appelant majCafards soi-même).
- 24/12 : cafards → gobelins dans les textes (script à analyseur de chaînes, scratchpad) ; icône 🧌 = tête de gobelin (1f9cc.svg dans icones et icones-fluent) ; gobelins par défaut (tc2-cafards-dessin). Piège : le DICO anglais est indexé par le texte français, il faut transformer clés ET valeurs ensemble.
- 24/12 : gobelin v3 (gobelin-voleur-v3.glb, GOB_AVANT 0,16, __GOBELIN_V1) ; teinte d'espèce lerp 50 % vers blanc (__GOBELIN_TEINTE_FORTE). Mesure : dessin = 1,27× le diamètre de collision en largeur (oreilles), ≈ 1× en profondeur, centré à 0,3 cm près. Planche multi-bureaux : rendre S.camera dans un canvas et composer (1 seule capture).
- 24/12 : gobelin doré = texGrise(map) (cache par texture) × or métal + émissif, halo additif au sol partagé (haloDore) ; ancien : __GOBELIN_DORE_TEINTE. Piège : une clé tc2-cafards-dessin=1 laissée par un essai ?gobelins=0 sur localhost rend les cafards (voulu).
- 24/12 : un modèle par espèce (GOB_ESPECES dans bugs.js, chargés par chargerGobelinsEspeces() 2 s après sceneInitialePrete) ; matériau propre par modèle (clé propre:uuid) ; secours = voleur teinté ; __GOBELIN_UN_MODELE pour l'ancien rendu.
- 24/12 : rester connecté (comptes.js session(), reprendreSession, CLE_EMAIL). Pièges : supabase-js relance un renouvellement raté ~18 s, et toute requête PostgREST attend derrière (lireSauvegarde) → délai 4 s + pas de reconcilier hors ligne. Sur localhost le VRAI Supabase est branché depuis 50c156c (le service factice ne vaut que si la config est vide).
- 24/12 : piège du piégeur (bugs.js PIEGE, poserPiege → lacher 0,5 s → tisser, attente 0,3 s lue par physics.js, animerPiege : ouverture, poussière, mâchoires, clignotement) ; retirerToile() pour les deux sortes. Manche 20 = étape 6, première où le piégeur apparaît.
- 24/12 : choisirMusique() (main.js) : atelier en boutique après 3 s ; gobelins muets quand le menu #pause est affiché (match.js). Tests sans compte : petit serveur du scratchpad qui sert un comptes-config.js vide (port 8124).
- 24/12 : classé étape 1 : docs/supabase/classe.sql (file, appariement sous verrou global, vote 2/3, plafond 3 matchs/jour par paire) + classe-tests.sql (rollback). Non exécutés.
- 24/12 : corrigerMonnaie (save.js) appelée par charger, prendre, envoiBrut et resume (comptes.js) ; tests avec le service factice sur le serveur sans comptes du scratchpad (port 8124). Piège : node --check traite les .js en script ; vérifier avec node --input-type=module --check < fichier.
- 24/12 : classe.sql révisé : envois de places partiels (un par joueur, clock_timestamp), classe_places_partis = dernière place libre au départ, absents 90 s, ex æquo acceptés. Piège : un remplacement JS avec une chaîne change $$ en $ (prendre une fonction ou split/join). Non exécuté.
- 24/12 : adversaires incognito : src/data/pseudos.js (inventerPseudo, pseudoAcceptable, pseudosAdversaires(n, {exclus, graine})) ; interrupteur __BOTS_VISIBLES dans match, multi, presentation, ui et main (salon). Classé étape 2 : graine = id du match + place.
- 24/12 : classe.sql testé : node outils/classe-pglite.mjs <dossier PGlite> (paquet hors dépôt). Pièges : String.join(fonction) écrit le texte de la fonction ; RAISE de PL/pgSQL n'accepte pas une sous-requête en paramètre (passer par une variable) ; now() figé dans une transaction, utiliser clock_timestamp() ou une séquence pour l'ordre.
- 24/12 : socle .ui2 (index.html, fin du <style>) ; variables --texte2/--doux2 pour ne pas écraser --texte/--doux ; .ui2 .btn exclut .second, .discret, .vs-pret et .nav-jouer.
- 24/12 : classe_trancher : joueur seul à attester sa place → greatest(sa place, borne − 1), borne = min des places finales des témoins (v.places[h] null) et des partis sortis pendant qu'il jouait ; classe_rang.contestes compté dans classe_clore.
- 24/12 : installation (manifest.webmanifest, assets/app/, src/installer.js) ; src/icones.js change les emoji en <img> : jamais d'emoji dans un <text> SVG (le poser en HTML par-dessus).
- 24/12 : classé : classe_apparier lance directement les matchs (8 / 30 s à 3+ / 60 s) ; classe_appliquer(uuid, smallint[], integer[]) (points imposés) ; colonnes humains, duree_s, points_solo ; outils de test pg_temp.lancer (vieillit l'attente), vieillir, match_de.
- 24/12 : accueil « la vitrine » : tout en CSS `.ui2` + `body[data-ecran]` (posé par allerA) ; `#plaqueBuild` existe déjà (plaque de l'atelier), d'où `#accueilBuild` ; `renderer.info.autoReset` est faux : faire `info.reset()` avant de compter les appels.
- 24/12 : ne JAMAIS poser `data-ecran` sur un ancêtre (body…) : l'écouteur de clics de main.js prend le premier `[data-ecran]` trouvé en remontant. Tester les boutons de lancement par de VRAIS clics et vérifier que #menu reste caché.
- 25/12 mot-dev-2 : MOT_DEV_ACTIF = true ; base sans envoyer_message (PGRST202/42883) = message clair ; factice : 'tc2-factice-sans-messages'.

- 25/12 tutoriel complet (branche tuto-complet) : tutoSobre() dans match.js (__TUTO_SOBRE_AVANT) ; tests/tuto-complet.mjs joue le tutoriel entier (souris / toucher CDP) ; piège : un élément position:fixed a offsetParent null.
- 25/12 tutoriel (suite) : SCENARIO_TUTO (suite [null, 'prisme', null], tuto: true) dans match.js ; étapes « passer » sautées par l'événement d'une étape plus loin ; tests/tuto-anglais.mjs (morceaux de texte = nœuds texte de chaque bulle).
- 25/12 : succès de l'accueil dans la barre du haut (#barreHaut, __SUCCES_BARRE_AVANT, tests/succes-barre.mjs, marges iPhone émulées par le serveur de test).
- 25/12 : écran de recherche en anglais (tests/recherche-anglais.mjs).
- 26/12 : pass de combat caché (src/pass.js, finPass() seul point d'entrée, ?achats=1, essai en local seulement, branche pass-combat).
- 26/12 : boîtes en euros cachées (PRODUITS.euros, lotsEurosVisibles() dans pass.js, __SANS_LOTS_EUROS_26_12) et chances calculées depuis le tirage (src/chances.js, simulation de contrôle).
- 26/12 : retouches du pass (carte en blanc, #missionsAide selon multiplicateurPass(), compteur des missions en nowrap).
- 26/12 : prixLocal() (pass.js) pour les prix du pass et des boîtes selon la langue ; chances en en-US hors français.
- 26/12 : compteur anonyme (branche compteur-joueurs) : compterJoueur aux 3 lancements (main demarrer, match demarrerAmi, multi demarrer), compterPartie dans fin(r) avec verrou partie.moi ; test : domaine simulé par page.route, tout intercepté (scratchpad compteur-test.mjs).
- 26/12 : badge « 🎟️ Pass » des missions au lieu de « ×2 » (BADGE_PASS, __BADGE_X2_AVANT_26_12).
- 26/12 : mission « entre amis » sautée au tirage (SANS dans missions.js, __MISSION_AMI_AVANT_26_12), mélange inchangé.
- 26/12 : bouton de vue en partie (#vueCam, basculerVue dans parametres.js, __SANS_BOUTON_VUE) ; test scratchpad vue-test.mjs (FORMAT=pc|tel|petit, LANGUE=en ; choc provoqué en rapprochant les toupies).
- 26/12 : récompenses selon l’effort (__RECOMPENSES_AVANT_26_12 : progression ECROUS/BOITES_TUTO, data/succes ecrous, missions FIXES/BONUS.jour ecrous) ; tests scratchpad recomp-test.mjs (A–G) et tuto-recomp.mjs (AVANT=1 pour l’ancien) ; aide des missions écrite en JS (un seul nœud, traduit).
- 26/12 : tutoriel remis à 3 boîtes (Louis), BOITES_TUTO retiré ; tests/succes.mjs passé aux écrous (save.ecrous suivi dans etat()) ; scratchpad tuto-vue.mjs = tuto-recomp + relevés du bouton de vue (bulle, boutique).
- 26/12 : boutique 3D branchée (main.js : boutique3d()/majBoutique3d dans la boucle, gestes, secours boutique3dPanne, couche remise à 0) ; tirage unique tirerLots() ; bulle #guide sous l'enseigne (index.html) ; scratchpad bq-test.mjs (cas pc, tel, petit, en, quitter, avant, panne = 404 sur assets/boutique, aller-retour, tuto, saccade).
- 26/12 : boutique-en-jeu fusionnée dans pass-combat ; badge 🎟️ Pass allégé (.x2.pass). Fichiers générés en conflit : prendre un côté puis relancer interrupteurs.mjs + versionner.mjs.
- 26/12 : piège — ne jamais résoudre un conflit d'index.html par checkout --theirs (perd le reste du fichier) ; faire git merge-file à trois voies puis versionner.mjs.
- 26/12 Paiement Stripe test : logique dans supabase/functions/_partage/achats.js (fetch seul, signature HMAC faite main, testable sous Node) ; SQL docs/supabase/achats.sql non installé ; test node outils/paiement-test.mjs (faux Stripe). Pièges : noter l'événement APRÈS traitement (sinon une panne perd la livraison) ; Object.hasOwn pour le produit (__proto__) ; jeu éteint par PAIEMENT_ACTIF.
- 26/12 SQL paiements testé : node outils/achats-pglite.mjs D:/Outils/pglite (49 contrôles ; rôles simulés par set role + request.jwt.claim.sub). Supabase = PG 15/17, PGlite = PG 19.
- 26/12 : paiement corrigé après relecture (total cumulé mes_achats, remboursement avant livraison, session inconnue → 500 + trace, expiration 1 h, set null, verrou PAIEMENT_MODE_REEL) ; tests 98 + PGlite 74 + parcours jeu 11/11 PC/tél (script hors dépôt : interception de src/paiement.js).
- 26/12 : blocage au démarrage (succès « état » validé avant initMissions) corrigé dans src/missions.js (missions()/bonus() sans save → vide) ; test 10/10, ancien fichier reproduit le blocage.
- 26/12 : fenêtre « achat définitif » (src/paiement.js demanderAccord, même ACCORD_VERSION que le serveur) avant les 3 achats en euros ; serveur exige l'accord (achats.js + achats-accord.sql non installé) ; e-mail de confirmation encore à choisir (facture Stripe payante ou e-mail à nous).
- 26/12 : bannière « succès déjà réussis » : écrous au lieu de boîtes (ancien texte avec __RECOMPENSES_AVANT_26_12) ; branche texte-ecrous-succes.
- 26/12 : ouverture des achats préparée (branche achats-ouverture) ; garde-fou node outils/achats-pret.mjs ; Belgique = fuseau + PAYS_ENTETE facultatif ; carte seule non vérifiée contre le vrai Stripe.
- 26/12 soir : STRIPE_VERSION fixée (webhook : version du point d'entrée, à créer en 2026-12-16.endive) ; liens légaux cachés tant que fermé ; achats-pret vérifie le retrait du noindex.
- 26/12 soir : chances sans défilement interne (le voile .achat-voile défile, align-items: safe center).
- 26/12 : étape 2 atelier-clair — marque « ✓ Équipée » + tri, panneau #montage (rendreMontage dans ui.js, onAller → pageBuilds(false)), stats 3 colonnes, #btnStats flottant (main.js, place .place-stats suivie toutes les 200 ms). Interrupteurs __ATELIER_AVANT, __STATS_HUD_AVANT. Test : scratchpad/atelier-test.mjs (MODE=atelier|partie|duel|jeu|all ; sonde : getClientRects, pas offsetParent, pour un élément fixed).
- 26/12 soir : retouches atelier (noms Montage sur 2 lignes, étiquette Équipée décalée), contrôles avec scratchpad/controles.mjs (M2=toutes,interrupteurs,augmente) ; fusion achats-ouverture.
- 26/12 : étape 3 etincelles-toupies — etincellesChoc(x,z,nx,nz,pct,sorte) dans fx.js (pool 96 traits + 6 éclairs, hasardEtinc à part : Three.js tire Math.random à chaque objet neuf, donc meshes créés au chargement) ; appels dans choc() (match.js), handler 'choc' invité, etincellesMeleeInvite (invités de mêlée). Interrupteur __ETINCELLES_AVANT. Tests : scratchpad etinc-bot.mjs (MODE=hasard|fps|capture, GPU=1 carte graphique, VIDEO=1 screencast + ffmpeg D:/Outils/Jeux/ffmpeg), etinc-ami.mjs, etinc-melee.mjs.
- 26/12 : étape 3 bis — étincelles visibles : mélange normal, tête blanche (couleurs de sommets ×3), épaisseur mini ~2,6 px selon distance caméra, temps réel plafonné (vivent pendant gel/ralenti). Banc MODE=suite (etinc-bot.mjs) : 4 images après un choc avec horloge qui saute le gel.
- 24/12 : classé A : src/classe.js (recherche) + faux serveur src/classeFactice.js (localhost, 'tc2-comptes-factices', réglages 'tc2-factice-classe-autres' / '-decision') ; le panneau caché ne fait pas tourner les animations CSS (rAF arrêté) : une animation figée sur une capture n'est pas un bug.
- 24/12 : classé B : partie classée = salon multi.js avec S.classe (code 'C'+15 car. du code du match, places fixes champ pm, partie.moi sans pm → r.moi) ; l'invité éliminé reste « spectateur » pour le complément ; classe_etat_de renvoie « partie » (déjà rendue) avant « file » jusqu'à la décision : filtrer avec mon_envoi.
- 25/12 : SQL : en JS, s.replace(a, b) transforme « $$ » en « $ » dans b (motif spécial) : pour du SQL, split/join ; PGlite : D:/Claude/Temp/claude/s/249799872664/scratchpad/pg (hors dépôt) ; outils/classe-passage.mjs teste le passage depuis 78c2da3.
- 25/12 Classé parties entières (Playwright, 2 joueurs, faux serveur) : défaut « plus d'humain en jeu → pas de complément → attente 45 min » corrigé par « sorti » ; classé éteint sans ?classe=1. Piège : deux pages d'un même contexte écrivent le faux serveur localStorage en même temps (mise à jour perdue) → le client redemande sa sortie au battement.
- 25/12 Tutoriel déjà fait (fusionTuto, garde-fou d'envoi, tests/comptes-tutoriel.mjs) ; pseudo imposé entre amis (pseudoCompte, pseudoAppareil, nomRecu) ; succès (src/succes.js, fusionSucces dans fusionTuto, tests/succes.mjs). Pièges : ecrire() encode déjà (jamais une chaîne JSON) ; le bandeau du jeu est invisible sur les menus (annonceSucces) ; un double clic tombe sur le bouton qui remplace « Réclamer » (désactivé 0,7 s).
- 25/12 Classé « un humain gagne » (3 scénarios du pilote) ; bouton voir le mot de passe (voirMdp, __MDP_SANS_VOIR). Pièges : en multijoueur partie.mode n'est pas « classee » (tester partie.multi) ; l'hôte tient les vies de tous ; deux pages qui écrivent le faux serveur au même instant peuvent perdre un vote.
- 25/12 Faux serveur du classé : verrou navigator.locks + IndexedDB (localStorage partagé entre onglets perdait des écritures) ; classe-tests.sql section 7 ; « Mot aux développeurs » (MOT_DEV_ACTIF, envoyerMessage, messages.sql, outils/messages-pglite.mjs). Pièges : String.replace avec « $$ » dans le texte de remplacement donne « $ » (passer une fonction) ; après la création d'un compte le jeu se recharge (attendre la navigation dans les tests).
- 25/12 Classé : témoin de lui-même = sa place annoncée, barème normal (plus de borne). CONSÉQUENCE : un tricheur resté seul peut mentir sur sa place, comme en solo ; pour un concours, vérifier les parties du gagnant avant de payer (matchs et envois effacés après 7 jours). Piège : String.split().join(fonction) écrit le texte de la fonction (outil sûr : scratchpad ed.cjs).
- 25/12 classe_rang.points_seul / parties_seul (vérifier un gagnant de concours après les 7 jours) : p_points de classe_appliquer sert de marque « seul à attester » (signature gardée pour remplacer la fonction installée).
- 25/12 Classé : départ = place des vivants côté jeu (listes au battement, avertissement si_je_pars, faux serveur aligné, classe-tests-depart.sql). Piège : la liste la moins favorable vient souvent d'un joueur en retard (instantané = intersection des humains présents) ; classe-passage.mjs veut le dossier PGlite en argument ; SANS_HASARD=1 = essai PGlite en 2 s au lieu de 18 min.
- 25/12 Classé : boîtes de rang (classe_rang.meilleur, save.boitesRang, fusion dans comptes.js). Piège : la branche du site a fusionTuto (comptes.js) que main n'a pas : y appeler fusionBoitesRang à la fusion des branches.
- 25/12 : boîte de rang perdue en conflit « garder cet appareil » corrigée (fusionBoitesRang), contrôles navigateur tests/boites-rang-recharge.mjs 17/17.
- 25/12 : ladder du classé (classe_ladder, panneauLadder dans ui.js, tests/ladder.mjs 21/21). Piège : la dernière ligne de i18n-en.js avait sa virgule dans le commentaire ; translate="no" = texte jamais traduit (i18n.js).
- 25/12 : fusion de main dans le site (branche classe-site depuis 5fea404). Pièges : prendre()/garderIci() du site prennent un TABLEAU de sauvegardes remplacées ; ouvrirCompte(onglet, raison) ; tests/ladder et boites-rang-recharge : port par TC2_PORT.
- 25/12 : infobulle 🏅 « Meilleurs joueurs » sur classe-site. Piège : tests/succes.mjs cas 1 instable depuis la fusion (bannière de 5 s ratée sous charge), 13/13 seul la plupart du temps.
- 25/12 : tests/succes.mjs cas 1 : observateur posé avant le chargement (texte, durée, à l'écran, une seule fois). Pièges : la bannière a pointer-events: none (elementFromPoint tombe sur le canvas) ; document.documentElement n'existe pas encore dans un addInitScript (observer document).

- 26/12 : étape 4, recherche de joueurs (branche recherche-joueurs). Pièges :
  - le factice ne marche qu'avec un comptes-config VIDE ;
  - deux navigateurs séparés (contextes Playwright) ne partagent ni localStorage ni BroadcastChannel : le banc outils/recherche-deux-navigateurs.mjs fait tourner classeFactice dans Node et remplace window.mqtt par un relais en mémoire ;
  - classe-tests.sql (partie 3) vérifie l'ANCIENNE règle des 60 s : il échoue après recherche.sql, c'est normal.
- 26/12 : étape 5, mode « Contre des bots » (branche mode-bots). Pièges :
  - une sauvegarde de test doit avoir epoque, collection et equipe, sinon charger() la remplace par une neuve (tutoFait perdu) ;
  - un UI.bandeau juste avant demarrer() est effacé aussitôt par « Lancer 1/3 » : passer le message au 1er bandeau de la partie (avisDepart) ;
  - 4 cartes de mode : le lien Discord recouvrait JOUER à 1000×650, réglé en CSS avec :has([data-mode="bots"]).
- 26/12 soir Achats prêts (branche achats-prets) : VENTE_OUVERTE (src/paiement.js) est le seul interrupteur, PAIEMENT_ACTIF n'est vrai que sur toupieroyale.fr / www ;
  pages remplies par outils/pages-legales.mjs dans un dossier hors dépôt (fichier privé jamais lu ni affiché ; essais avec un faux fichier du scratchpad) ;
  simuler le vrai site : Playwright sur https://toupieroyale.fr avec ctx.route qui sert les fichiers locaux (scratchpad/verif-achats.mjs).
- 26/12 : Coup de pouce (geste + stat) sur la branche coup-de-pouce ; l'hôte / l'arbitre applique les gestes reçus ; valeurs PROVISOIRES pour l'Équilibreur.
