# Journal des prompts optimisés

Chaque échange sur le projet est consigné ici : prompt optimisé + ce qui a été réalisé.

---

## 2026-11-24 — Création du projet et des règles

**Prompt optimisé**
> Rôle : assistant de pilotage de projet de jeu vidéo.
> Objectif : initialiser un nouveau projet et y inscrire des règles permanentes.
> 1. Règle permanente : à chaque échange sur ce projet, reformuler ma demande en prompt
>    optimisé (affiché + archivé dans un journal), puis traiter la demande.
> 2. Règle permanente : s'appuyer sur des dépôts GitHub et des assets externes pour le
>    développement de jeux vidéo, la modélisation 3D et la communication ; en rechercher
>    de nouveaux pertinents et les cataloguer.
> 3. Conserver tous mes dépôts GitHub existants et leur contenu, sans rien supprimer.
> Livrables : fichier de règles lu automatiquement (`CLAUDE.md`), journal des prompts,
> catalogue de ressources vérifiées et classées.
> Critère de réussite : les règles s'appliquent automatiquement aux prochaines sessions.

**Réalisé**
- Création de `CLAUDE.md` (règles), `PROMPTS.md` (ce journal), `RESSOURCES.md` (catalogue).
- Analyse des dépôts existants (Toupie contre Cafards, Voxel Sword…) pour adapter les ressources
  à la stack Three.js / Capacitor / Electron-Steam.
- ~85 dépôts GitHub vérifiés (existence contrôlée le 2026-11-24) + sites d'assets.

---

## 2026-11-24 — Nom du projet et création du dépôt GitHub

**Prompt optimisé**
> Rôle : assistant de pilotage de projet.
> Objectif : nommer le projet « Toupie Cafard 2 » (suite de « Toupie contre Cafards ») et créer
> moi-même son dépôt GitHub, sans intervention de l'utilisateur, puis y pousser le projet.
> Livrables : projet renommé (README, règles), dépôt GitHub `toupie-cafard-2` contenant tout le projet.
> Critère de réussite : le projet est sauvegardé sur GitHub et les règles se rechargent aux prochaines sessions.

**Réalisé**
- Projet renommé « Toupie Cafard 2 » dans `README.md` et `CLAUDE.md` (lien vers le jeu d'origine).
- Création automatique du dépôt impossible : la session cloud n'a pas le droit de créer un
  dépôt GitHub (accès limité aux dépôts déjà rattachés). L'utilisateur doit créer le dépôt vide,
  Claude le rattache ensuite et pousse le projet.

---

## 2026-11-24 — Vérification du formulaire GitHub dans Chrome

**Prompt optimisé**
> Rôle : assistant avec accès au navigateur Chrome de l'utilisateur.
> Objectif : contrôler dans Chrome le formulaire de création du dépôt `toupie-cafard-2`
> (propriétaire, nom, visibilité, dépôt vide) puis cliquer sur « Create repository » si tout est correct.
> Critère de réussite : dépôt vide créé avec les bons réglages, prêt à recevoir le projet.

**Réalisé**
- Impossible : aucune extension Claude in Chrome ni ordinateur de l'utilisateur relié à cette session cloud.
- Vérifié que `louisdeeguerry-dev/toupie-cafard-2` n'existe pas encore.
- Checklist de vérification fournie à l'utilisateur pour valider lui-même.

---

## 2026-11-24 — Reconnexion et autonomie

**Prompt optimisé**
> Rôle : assistant autonome de pilotage de projet.
> Objectif : utiliser la connexion rétablie pour finaliser seul la mise en ligne du projet
> (vérifier/créer le dépôt `toupie-cafard-2`, y pousser le projet) sans redemander de validation.
> Critère de réussite : le projet est sauvegardé sur GitHub.

**Réalisé**
- Contrôles : dépôt `toupie-cafard-2` introuvable (ni `louisdeeguerry-dev`, ni `toupie-cafards`),
  extension Chrome et ordinateur toujours non reliés à cette session cloud.
- Tentative de sauvegarde sur une branche séparée de `louisdeeguerry-dev/toupie-cafards` :
  refusée par les permissions de la session (rien n'a été modifié sur GitHub).
- Sauvegarde de secours fournie en téléchargement : archive `toupie-cafard-2.zip`.

---

## 2026-11-24 — Dépôt créé : envoi du projet

**Prompt optimisé**
> Rôle : assistant de pilotage de projet.
> Objectif : le dépôt GitHub `toupie-cafard-2` vient d'être créé par l'utilisateur ; le rattacher
> à la session et y pousser tout l'historique du projet.
> Critère de réussite : la branche `main` est en ligne et identique au projet local.

**Réalisé**
- Dépôt `louisdeeguerry-dev/toupie-cafard-2` (public) rattaché et vide au départ.
- Historique complet poussé sur `main`.

---

## 2026-11-24 — Contrôle des ressources et de la règle du prompt optimisé

**Prompt optimisé**
> Rôle : assistant de pilotage de projet, en mode vérification.
> Objectif : avant d'attaquer le concept du jeu, confirmer avec précision :
> 1. que tous mes dépôts et assets existants ont bien été récupérés / pris en compte ;
> 2. que de nouveaux dépôts et assets liés à la création de jeux, à la 3D et à la communication
>    ont bien été recherchés et ajoutés ;
> 3. que la règle « reformuler chaque échange en prompt optimisé » est bien active.
> Livrable : un état des lieux honnête (fait / pas fait) et la correction des manques.

**Réalisé**
- Constat : les dépôts existants étaient listés, mais leurs assets n'étaient pas inventoriés.
- Ajout dans `RESSOURCES.md` de l'inventaire détaillé des assets de Toupie contre Cafards et Voxel Sword
  (sons Kenney CC0, mains glb MIT, icônes, kit presse, outils capsules Steam / vidéo, scripts de build).
- 2 nouveaux dépôts vérifiés ajoutés : webxr-input-profiles, simplex-noise.js.
- Limite : dépôt privé `github-dashboard` et étoiles GitHub de l'utilisateur non lisibles depuis la session.

---

## 2026-11-24 — Accès au dépôt privé github-dashboard

**Prompt optimisé**
> Rôle : assistant de pilotage de projet.
> Objectif : m'expliquer comment redonner à Claude l'accès au dépôt privé
> `louisdeeguerry-dev/github-dashboard`, et l'intégrer au catalogue une fois accessible.
> Critère de réussite : contenu du dépôt lu et décrit dans `RESSOURCES.md`, sans le modifier.

**Réalisé**
- Accès obtenu directement (rattachement en lecture à la session) : aucune action requise de l'utilisateur.
- Dépôt lu (dernier commit `2127b1a`) et décrit dans `RESSOURCES.md`. Dépôt non modifié.

---

## 2026-11-24 — Rattachement automatique et analyse du jeu 1

**Prompt optimisé**
> Rôle : directeur technique / game designer qui prépare une suite.
> Contexte : Toupie Cafard 2 sera nettement plus complexe que Toupie contre Cafards, mais lié à lui.
> Objectifs :
> 1. Rendre automatique, à chaque session, l'accès à tous mes dépôts (dont `github-dashboard`) et à leurs
>    assets, pour travailler vite avec le maximum d'informations.
> 2. Étudier en profondeur le jeu 1 : son code, ses systèmes, son historique, comment on a progressé.
> Livrables : mécanisme de récupération automatique testé ; document d'analyse du jeu 1 (systèmes,
> chronologie, architecture, réutilisable, à faire autrement).
> Contrainte : ne rien modifier dans les dépôts existants ; ne pas inventer le concept du jeu 2.

**Réalisé**
- Hook de démarrage `.claude/hooks/recuperer-depots.sh` + `.claude/settings.json` : clone/mise à jour des
  4 dépôts liés à chaque session (testé : 4/4 récupérés). Règle 0 ajoutée dans `CLAUDE.md`
  (rattachement `add_repo` automatique si un dépôt privé manque).
- `docs/ANALYSE-TOUPIE-1.md` : jeu, chiffres clés, chronologie des 128 commits, architecture, carte du
  code, éléments réutilisables et pistes pour le jeu 2.
- `RESSOURCES.md` : ajout de vitejs/vite (vérifié).

---

## 2026-11-24 — Concept du jeu et premier prototype

**Prompt optimisé**
> Rôle : game designer + développeur gameplay Three.js.
> Contexte : Toupie Cafard 2, suite de Toupie contre Cafards, même univers (bureau, cafards, toupie, lanceur).
> Concept décrit par l'utilisateur :
> - Jeu en joueur contre joueur façon Teamfight Tactics (auto-battler), avec un côté deck-builder
>   (référence citée : « Spam, le jeu de cartes », à identifier : Slay the Spire ? Marvel Snap ?).
> - Partie courte, 5 vies. Cycle : 3 vagues contre les cafards, puis 1 manche contre un joueur, et on recommence.
> - Avant la partie, on fabrique sa toupie à partir de 4 pièces : base (centre), couronne (le tour, qui fait
>   les dégâts), pointe (qui touche le plateau), âme (signe sur le dessus, qui donne un passif).
>   Chaque pièce a des avantages et des inconvénients (ex. pointe clou : vitesse ↑↑ / équilibre ↓↓ ;
>   pointe foreuse : stabilité ↑↑ / vitesse et endurance ↓).
> - Au départ : toupie basique + une boîte mystère offerte (style carton de jouet de supermarché) contenant une pièce.
> - Matchmaking complété par des bots pendant toute la phase de test.
> - En partie : choisir entre investir dans le bureau et les cafards (capitaliser de l'argent) ou dans la
>   toupie (être assez fort pour tuer les cafards).
> - Lanceur : suit la souris le long du bord bas du bureau ; clic = lanceur figé ; tant qu'on reste appuyé,
>   on oriente la direction ; relâcher = lancer.
> Livrables : document de concept (règles, propositions marquées, questions ouvertes) ; prototype jouable de
> cette boucle, testé sur ordinateur et téléphone.
> Contraintes : réutiliser ce qui existe (Three.js, sons Kenney du jeu 1) ; code découpé en modules ;
> données d'équilibrage séparées du moteur ; ne pas copier de jeu existant (noms et visuels originaux).

**Réalisé**
- Prototype jouable (`index.html` + `src/`, 14 modules) : atelier à 4 emplacements (21 pièces), boîte mystère,
  matchmaking simulé (8 joueurs), cycle 3 vagues + 1 duel, 5 vies, dégâts croissants par étape, boutique
  bureau/toupie avec intérêts, lanceur souris/doigt avec jauge PARFAIT, duels physiques contre des bots,
  classement final et boîtes gagnées.
- Tests automatiques (Playwright) : parcours complet, partie entière jouée par un robot jusqu'à la fin,
  21 pièces construites sans erreur, tirage des raretés conforme, affichage téléphone. 0 erreur JavaScript.
- `docs/CONCEPT.md` (game design v0.1 + 8 questions ouvertes), `LICENCES-TIERS.md`, README.

---

## 2026-11-24 — Stats du jeu 1, toupie verrouillée, progression et modes de partie

**Prompt optimisé**
> Rôle : game designer + développeur gameplay.
> Contexte : la référence « Spam » est **SPAM** (Ticroco Entreprise, Steam, 7 oct. 2026), un deck-builder
> en 1 contre 1 au tour par tour. On ne garde de SPAM que le côté **gacha** (ouvertures aléatoires) et le **deck-building**.
> Décisions de l'utilisateur :
> 1. Reprendre **toutes les stats de toupie de Toupie contre Cafards** dans Toupie Cafard 2, et les **afficher toutes**.
> 2. **Interdiction de changer de pièce pendant une partie** : la toupie est choisie avant et verrouillée jusqu'à la fin.
> 3. Fin de partie : gagner de la **monnaie**, de l'**expérience** et un **rang** selon sa place ; il y aura des
>    **parties normales** et des **parties classées**.
> 4. Les propositions du prototype v0.1 sont validées.
> Livrables : système de stats du jeu 1 (mêmes noms et formules, valeurs réelles affichées partout) ; pièces
> réexprimées dans ces stats ; pouvoirs du jeu 1 fonctionnels ; progression hors partie (monnaie, XP, niveaux,
> rangs, modes) ; concept mis à jour ; tests.

**Réalisé**
- `src/stats.js` : les 18 stats de toupie et de lanceur du jeu 1 (Endurance, Diamètre, Poids, Glisse, Lames, Inertie, Équilibre,
  Rebond, Agressivité, Coup critique, Traînée de feu, Second souffle, Éclairs en chaîne, Tourbillon, Puissance,
  Élan, Précision, Multi-lancer), avec les formules et les unités du jeu 1.
- Pièces (25) réexprimées en niveaux de stats ; les âmes donnent les pouvoirs du jeu 1 (3 nouvelles : Orage, Cyclone, Œil de lynx).
- Physique : critique, feu, souffle, éclairs, tourbillon, agressivité, multi-lancer, trampolines ; bureau : Nid, Prime,
  Trèfle doré, Combo, Appât, Tirelire.
- Affichage de toutes les stats : panneau de l'atelier (avec aperçu), bouton 📊 en partie, boutique avant → après.
- `src/progression.js` : parties normales et classées, Écrous 🔩, XP et niveaux (1 boîte par niveau), 8 rangs, achat de boîtes.
- Toupie verrouillée en partie (gelée au lancement de la partie, aucun changement de pièce possible).
- Tests : partie complète par le robot sans erreur, 25 pièces construites, tirages conformes, téléphone OK.

---

## 2026-11-24 — Niveaux de pièces, lanceur personnalisable, terrains de duel

**Prompt optimisé**
> Rôle : game designer (équilibrage) + développeur gameplay.
> Objectifs, tous réglés **à l'atelier, avant la partie** (puis verrouillés) :
> 1. **Doublons = niveaux de pièce** : avec 2 pointes clou, on peut jouer la pointe clou niveau 1 ou 2. Le niveau
>    supérieur amplifie TOUT (plus de vitesse ET encore moins d'équilibre) : plus extrême, pas forcément meilleur.
> 2. **Lanceur personnalisable** : engrenage (vitesse de rotation) et ressort (élan), interchangeables.
>    Un ressort plus fort prend plus de place et enlève de la rotation, et inversement.
> 3. **Terrains de duel** (bureau neutre contre les cafards), si débloqués : bords rebondissants, bords collants,
>    cuve / arène. Choisir un terrain coûte l'argent de départ (ex. 50 $ sans terrain, 0 avec, à équilibrer).
>    Si les deux joueurs ont un terrain : **priorité de terrain**, achetable en partie après 3 manches ;
>    le plus de points impose son terrain ; points **cachés** à l'adversaire, mais règle **expliquée**.
> Contrainte permanente : **tout doit toujours être équilibré** et permettre de construire un « deck ».

**Réalisé**
- Catalogue rééquilibré (34 pièces) : chaque pièce a une somme de niveaux nulle (test automatique `tests/equilibre.mjs`).
- Formules de stats rendues symétriques (un malus ne pèse pas plus que le bonus équivalent) — corrigé après un test
  qui montrait une pointe clou niv 2 tombant en 1,5 s.
- Niveaux de pièce 1 à 5 selon le nombre d'exemplaires (×1,5 par niveau sur bonus ET malus), choix à l'atelier.
- Lanceur : emplacements Engrenage (5 pièces) et Ressort (4 pièces), dont l'engrenage double (2 toupies).
- Terrains : rebondissant, collant, cuve (physique + décor), débloqués aux niveaux 2/3/4 ; argent de départ 8 💰 sans
  terrain / 0 💰 avec ; priorité de terrain secrète (boutique, dès la manche 3) ; bots avec terrains et priorités.
- Alerte à l'atelier si une combinaison rend la toupie trop instable (< 4 s de rotation).
- Tests navigateur : parties complètes (dont classée avec terrain Cuve et engrenage double), 34 pièces, téléphone : 0 erreur.

---

## 2026-11-24 — Égalité de priorité et terrains dans les boîtes mystère

**Prompt optimisé**
> Rôle : game designer + développeur gameplay.
> Décisions :
> 1. En duel, si les deux joueurs ont la même priorité de terrain : **bureau neutre** (plus de tirage au sort).
> 2. Les terrains ne se débloquent plus par le niveau de joueur : ils se trouvent dans les **boîtes mystère**,
>    comme récompenses **rares à légendaires**, et **sans doublon** (pas de niveaux de terrain).
> Livrables : règle de priorité modifiée et testée ; tirage des boîtes incluant les terrains non possédés ;
> atelier (terrains verrouillés « à trouver »), révélation d'un terrain dans la boîte ; documents à jour.

**Réalisé**
- `terrainDuel` : égalité → bureau neutre ; même terrain des deux côtés → pas de conflit. Bandeau de duel adapté.
- Terrains : Bords rebondissants (rare), Bords collants (épique), Cuve (légendaire) ; tirés dans les boîtes avec les
  pièces de même rareté, jamais en double (≈ 2,4 %, 1,2 % et 0,6 % par boîte avant de les avoir).
- Sauvegarde : liste des terrains possédés ; un terrain non possédé ne peut pas être choisi.
- Tests : `tests/equilibre.mjs` (égalité neutre, terrains sans doublon), atelier et partie complète dans le navigateur : 0 erreur.

---

## 2026-11-24 — Garantie toutes les 30 boîtes, lots légendaires variés, terrains à chance égale

**Prompt optimisé**
> Rôle : game designer (économie du gacha) + développeur.
> Objectifs :
> 1. Ajouter une **garantie** : un lot légendaire assuré toutes les 30 boîtes.
> 2. Les lots légendaires ne doivent **pas être uniquement des terrains** : prévoir d'autres récompenses légendaires.
> 3. **Tous les terrains ont la même chance** de sortir (plus de terrain rare / épique / légendaire).
> Contraintes : terrains toujours sans doublon ; nouvelles pièces équilibrées (somme des niveaux nulle).

**Réalisé**
- Terrains : tous légendaires, chance égale entre eux (vérifiée par test), jamais en double.
- Lot légendaire : 50 % terrain (s'il en reste), sinon pièce légendaire ou **Coffre d'écrous** (+300 🔩).
- 2 nouvelles pièces légendaires équilibrées : **Pointe diamant** et **Ressort à double détente** (36 pièces au total).
- **Garantie** : la 30e boîte d'affilée sans légendaire est légendaire ; compteur sauvegardé et affiché à l'atelier.
- Tests : équilibrage, égalité des terrains, garantie toujours légendaire avec des lots variés ; 6 boîtes garanties
  ouvertes dans le navigateur (pièces, terrains, doublon) ; 0 erreur. Médiane : 1er terrain en ~30 boîtes, les 3 en ~110.

---

## 2026-11-24 — Grand équilibrage : pièces pour toutes les stats et évolution des cafards

**Prompt optimisé**
> Rôle : game designer (équilibrage, économie) + développeur gameplay.
> Objectifs :
> 1. **Beaucoup plus de pièces**, dont des pièces d'**économie** (moins de stats de combat, mais plus d'argent par
>    cafard tué). **Toutes les stats exploitables** (coups critiques, etc.), mais **toujours équilibré**.
> 2. **Équilibrage des cafards** : **10 cafards** au début. Entre les manches, on améliore le bureau (cafards),
>    le lanceur ou la toupie. **Après chaque combat contre un joueur, les cafards évoluent** et deviennent de plus en plus
>    durs, pour empêcher la stratégie « farmer l'argent au début, sacrifier ses premières vies, puis tout améliorer ».
>    Les choix doivent être difficiles et stratégiques.
> Livrables : catalogue étendu et testé ; économie intégrée aux pièces ; espèces de cafards et évolution par étape ;
> simulation de stratégies pour vérifier que l'abus ne marche pas.

**Réalisé**
- Le bureau (Nid, Prime, Trèfle doré, Combo, Appât, Bords trampolines, Tirelire) devient un groupe de stats : les pièces
  peuvent en donner ou en retirer ; affiché à l'atelier, en partie et dans la boutique.
- 20 nouvelles pièces (56 au total), dont des pièces d'économie ; test : chaque stat est le bonus d'au moins une pièce.
- Cafards : 10 au départ ; 6 espèces (gros, blindé, coureur qui fuit, araignée et ses toiles, pondeuse et ses larves),
  chacune contrée par des stats ; évolution à chaque étape (vie, nouvelles espèces), primes croissantes ;
  aperçu de la prochaine vague et annonce de l'évolution dans la boutique.
- Robot de simulation (visée « bon joueur ») comparant 3 stratégies d'achat : « tout économie » s'effondre après
  l'évolution (7e), « puissance » gagne. Difficulté recalibrée en 3 passes d'après ces mesures.
- 2e passe d'équilibrage (mesurée) : la stratégie économie accumulait 500 💰 et gagnait → multiplicateurs d'argent
  réduits (Prime, Trèfle, Combo, primes d'évolution), prix en n², bots qui achètent 1 + étape/2 niveaux de combat par manche.
  Résultat : « sacrifice » (économie + duels perdus exprès) 7e, mixte 4e, puissance 3e. Outil : `tests/strategies.js`.

---

## 2026-11-25 — Confirmer l'équilibrage sur plusieurs parties, publier le jeu et envoyer le lien par mail

**Prompt optimisé**
> Rôle : testeur d'équilibrage + responsable de publication.
> Objectifs :
> 1. Jouer **plusieurs parties par stratégie** d'achat (sacrifice, économie, mixte, puissance) pour confirmer
>    l'équilibrage, et me **donner les résultats** une fois fini.
> 2. **Publier le jeu en public** (comme Toupie contre Cafards) pour que je puisse y jouer au travail.
> 3. M'**envoyer le lien par e-mail**, à moi-même (louisdeeguerry@gmail.com).

**Réalisé**
- `tests/strategies.js` produit un résultat structuré ; `tests/lancer-strategies.sh N P` joue N parties par
  stratégie en parallèle ; `tests/synthese-strategies.mjs` fait le tableau de synthèse. 20 parties lancées (5 × 4).
- Jeu publié sur GitHub Pages via la branche `gh-pages` (l'API des réglages Pages est bloquée depuis la session) :
  https://louisdeeguerry-dev.github.io/toupie-cafard-2/ — déploiement GitHub réussi.
- E-mail envoyé avec le lien et un mode d'emploi ; règle ajoutée dans `CLAUDE.md` pour garder `gh-pages` à jour.
- Résultats des 20 parties (5 par stratégie) : sacrifice 3,4 de place moyenne (top 4 : 3/5), économie 3,4 (4/5),
  mixte 2,8 (4/5), puissance 2,8 (5/5). L'abus ne gagne plus mais n'est que modérément puni ; vagues quasi impossibles
  dès l'étape 3 pour tous ; bots trop faibles en duel. Résultats envoyés par e-mail, corrections proposées.

---

## 2026-11-25 — Retours de Louis après avoir joué : bots, duels, 3 lancers, multi, cafards, agents testeurs

**Prompt optimisé**
> Rôle : game designer + développeur gameplay + responsable des tests.
> Retours de Louis après avoir essayé le jeu :
> 1. **Bots** trop simples : ils doivent simuler une vraie partie (toupies et pièces aléatoires, jeu un peu aléatoire,
>    forts ou faibles).
> 2. **Duels** : pas de « vie » pour les toupies ; elles s'entrechoquent, chaque choc ralentit l'autre (plus de dégâts =
>    plus de ralentissement) ; la première arrêtée perd. Calculer des coefficients pour **plusieurs contacts par duel**
>    et des combats satisfaisants.
> 3. Créer des **agents testeurs critiques** qui jouent et disent à quel point c'est satisfaisant.
> 4. **Multi-toupie** : bonne idée, mais **beaucoup plus cher** (trop fort).
> 5. **Évolution des cafards plus douce** (trop forts) ; éventuellement des **barres de vie**.
> 6. Correction de règle : une étape = **3 LANCERS** (pas 3 manches de 3 lancers) puis un duel ; **à chaque lancer, le
>    bureau revient au maximum du Nid** (d'où l'intérêt du Nid).
> 7. Un duel perdu **ne coûte pas** d'argent, et un duel gagné **n'en rapporte pas**.

**Réalisé**
- Étapes de 3 lancers ; bureau rempli jusqu'à 10 + Nid avant chaque lancer (survivants gardés) ; plus d'objectif.
- Duels : réglages `CHOC` (attraction, rebond amorti, perte par choc, usure ralentie) → 9 contacts / 11 s en moyenne
  (1,5 contact avant) ; barres de rotation des toupies et barres de vie des cafards.
- Bots (`src/bots.js`) : pièces au hasard avec niveaux, habileté, 4 styles d'achat, économie simulée et vrais achats.
- Multi-lancer : 35 puis 70 💰, engrenage double plus pénalisant, −20 % de rotation par toupie en plus.
- Cafards adoucis (vie par étape ×1,12, par lancer +3 %, armure et vies d'espèces réduites).
- Duel sans argent ; 3 agents testeurs critiques lancés (joueur occasionnel, joueur compétitif, game feel).
- **Retours des 3 agents testeurs** :
  - **Game feel** : duels 4/10, cafards 4/10. Les chocs ne décidaient que 2 duels sur 12 (78 % de la chute venait de
    l'usure), aucun impact visible, toupies minuscules.
  - **Joueur occasionnel** : bilan ouvert défilé, boutique trop chargée, téléphone mal cadré, duel indépendant du joueur.
  - **Joueur compétitif** : **l'ordre de lancer décidait le duel** (3 victoires sur 40 à toupies égales), Puissance
    inutile, Multi dominant, Prime inutile (arrondi), pièces d'économie pièges, bots incohérents.
  → Tout a été corrigé (voir le commit « Retours des 3 testeurs »). Mesures : duels miroirs 7/12, 12,8 contacts, 13 s,
    3,6 cafards par lancer.

---

## 2026-11-25 — Plateau rond, boutique épurée, relance croissante, paquets d'améliorations

**Prompt optimisé**
> Rôle : game designer + développeur gameplay/UI.
> Demandes :
> 1. **Plateau rond** pour tous les terrains (contre les cafards comme en duel).
> 2. **Retirer les Bords trampolines** de la boutique (c'est un choix de terrain, pas une amélioration), et **retirer l'Appât**.
> 3. Le choix aléatoire entre les manches est validé, mais la boutique est trop chargée : **épurer** → juste
>    **6 améliorations en grandes cartes** avec leurs stats, et à côté l'argent, le prix de la relance, etc.
> 4. **La relance doit devenir de plus en plus chère** (pas toujours 2 💰).
> 5. **Expliquer la Tirelire et les intérêts.**
> 6. (Message suivant) Des **améliorations plus chères mais avec plus d'impact** (le Diamètre ne se voit pas assez),
>    et **moins de clics** quand on a beaucoup d'argent.

**Réalisé**
- Plateau rond (bois, rebord, rails en arc), collisions et cafards dans un cercle ; caméra recadrée (PC et téléphone).
- Stats Bords trampolines et Appât supprimées (pièces concernées réexprimées, toujours équilibrées).
- Boutique : 6 grandes cartes, panneau latéral (argent, intérêts prévus, relance, Prêt), une ligne de contexte ;
  barre collante sur téléphone ; l'offre achetée disparaît.
- Relance : 2, 3, 5, 7, 10 💰… dans une même boutique, remise à 2 à la manche suivante.
- Achats par paquets de +3 niveaux (−15 %), Diamètre plus visible (9,2 → 11,4 cm en un achat), bots alignés.
- Explication des intérêts / Tirelire donnée à Louis et affichée dans la boutique.

---

## 2026-11-25 — Refonte de l'atelier : onglets, vue éclatée, zooms, nouveau lanceur

**Prompt optimisé**
> Rôle : développeur 3D / interface (Three.js) + sound design léger.
> Objectifs pour l'atelier (hors partie) :
> 1. **Séquencer** l'atelier en **Toupie / Lanceur / Terrain de duel** (le terrain peut servir de fond).
> 2. Quand on clique sur une pièce (ex. Pointe), la **toupie s'éclate en 3D** et la caméra **zoome sur cette pièce**,
>    tout en laissant voir toute la vue éclatée ; quand on change de pièce, on **voit le changement** ; quand on passe
>    à la Couronne, la pointe se remet et c'est la couronne qui sort. Gros zooms, très visuel, **petits bruitages** aux clics.
> 3. **Refaire le lanceur** (trop moche), en s'inspirant de celui de Toupie contre Cafards ; même logique d'éclaté :
>    changer l'**engrenage** ou le **ressort** se voit immédiatement.

**Réalisé**
- Atelier en 3 onglets (🌀 Toupie, 🚀 Lanceur, 🏟️ Terrain) ; une mini-arène ronde en fond prend la couleur du terrain choisi.
- `src/atelier3d.js` : vue éclatée animée (toutes les pièces s'écartent, la pièce choisie sort et grossit), caméra qui
  zoome sur la pièce en gardant l'éclaté visible ; la pièce changée « saute » ; re-cliquer referme la vue.
- `src/lanceurMesh.js` : nouveau lanceur inspiré du jeu 1 (plot gradué, boîtier à spirale, couronne crantée = engrenage,
  ressort hélicoïdal autour du manche, voyants, poignée en T) ; 5 engrenages et 5 formes de ressort différents.
  En partie : l'engrenage tourne et le ressort se comprime avec la jauge, les voyants s'allument.
- Bruitages aux clics (onglets, pièces, équipement, terrain) ; jauge de puissance déplacée en haut.

---

## 2026-11-25 — Question : qu'est-ce qui consomme autant de tokens ?

**Prompt optimisé**
> Rôle : assistant transparent sur son fonctionnement. Objectif : expliquer ce qui consomme le plus de tokens dans
> cette session et comment réduire la consommation.

**Réalisé** : explication (historique très long relu à chaque étape, captures d'écran, 3 agents testeurs ≈ 500 k tokens,
notifications de parties) et conseils (nouvelle session par gros chantier, moins de captures et d'agents).

---

## 2026-11-25 — Bilan des agents testeurs et réduction de la consommation

**Prompt optimisé**
> Rôle : assistant transparent. Objectifs : 1) dire concrètement ce que les 3 agents testeurs ont apporté, pour décider
> si on les garde ; 2) proposer des moyens de réduire la consommation liée à la longueur de la conversation.

**Réalisé** : bilan chiffré des apports des agents et recommandations (sessions courtes par chantier, fichier d'état
du projet, règles d'économie dans CLAUDE.md, agents ponctuels et moins chers).

---

## 2026-11-25 — Créer ETAT.md et des règles d'économie de tokens

**Prompt optimisé** : créer un fichier d'état court lu au démarrage à la place des longs documents, et ajouter dans
CLAUDE.md des règles pour réduire la consommation de tokens.
**Réalisé** : `ETAT.md` (1 page) ; CLAUDE.md : démarrage = ETAT.md seulement, règle 4 « Économiser les tokens ».

---

## 2026-11-25 — Menu principal, vue éclatée corrigée, stats en barres

**Prompt optimisé** : (1) quand on passe d'une pièce à l'autre, la précédente revient et seule la nouvelle s'éclate ;
éclatement plus mécanique ; (2) stats moins encombrantes, en barres qui se remplissent (valeur au survol) ;
(3) un menu principal Jouer / Boutique / Atelier / Collection (plus de Jouer dans l'atelier) ; (4) dans l'atelier,
cliquer sur une pièce ouvre ses choix, et seul « Retour » ramène aux autres emplacements.
**Réalisé** : sortie d'une seule pièce (mouvement à ressort, elle se dévisse, toupie arrêtée face caméra) ; barres de
stats compactes ; écrans Menu, Boutique (boîtes), Collection (pièces et terrains, manquants en « ??? ») ; liste des pièces
avec bouton Retour. Testé (3 captures, 0 erreur).

---

## 2026-11-25 — Ambiance des menus, atelier pivotable, pièces adoucies, inspection des pièces

**Prompt optimisé** : menus agréables (fond, lumières vives, musique d'ambiance) ; atelier avec zoom plus serré, pivot et
zoom libres ; pièces moins radicales au niveau 1 ; effets en unités réelles (%, g…) ; collection : une pièce cliquée grandit
au centre (pivot, zoom), fond flou, panneau d'effets avec onglets de niveau, retour par ← ou clic sur le fond ; même
panneau dans l'atelier.
**Réalisé** : décor animé (ciel, projecteurs, poussières) + musique lo-fi générée (🔊) ; contrôles glisser/molette/pincement ;
`FORCE_PIECES` 0,6 ; `effet()` en unités réelles ; `src/inspecteur.js` (collection + 🔍 dans l'atelier, bouton Équiper).
Testé : 0 erreur.

---

## 2026-11-26 — Vue éclatée dans l'axe de la toupie

**Prompt optimisé** : dans l'atelier, toutes les pièces s'éclatent en restant dans l'axe de la toupie ; l'écart est plus
grand autour de la pièce choisie ; en changeant de pièce, les autres restent éclatées mais se resserrent, et les voisines de
la nouvelle pièce s'éloignent ; la caméra zoome sur la pièce concernée.
**Réalisé** : `eclatementAxe()` (écart 1,8 cm entre voisines, 5 cm autour de la pièce choisie, animation à ressort) ; caméra
visant le vrai centre de la pièce. Testé (2 captures, 0 erreur).

---

## 2026-11-26 — Lanceur éclaté dans l'axe

**Prompt optimisé** : même principe que la toupie pour le lanceur : toutes ses pièces s'éclatent dans son axe, avec un écart
plus grand autour de la pièce choisie, et la caméra zoome dessus.
**Réalisé** : `eclatementAxeL()` le long de l'axe de lancer (plot → engrenage → corps → ressort → poignée ; 2 cm entre
voisines, 5,5 cm autour de la pièce choisie), lanceur tourné de profil pendant l'éclaté, engrenage qui reste dans l'axe.
Testé (0 erreur).

---

## 2026-11-26 — Lanceur : chaque pièce éclatée dans son propre axe

**Prompt optimisé** : éclater chaque pièce du lanceur dans son axe : le ressort le long de l'axe du lanceur, l'engrenage
selon son axe sans pivoter ; surélever le lanceur pour mieux voir.
**Réalisé** : axe vertical (corps → engrenage → plot) et axe du lanceur (corps → ressort → poignée), écarts agrandis autour
de la pièce choisie ; engrenage à plat et immobile ; lanceur surélevé de 15 cm ; cadrage montrant d'où sort la pièce. Testé.

---

## 2026-11-26 — Lanceur : le ressort sort du manche (schéma de Louis) + agent de contrôle

**Prompt optimisé** : (rôle : dev 3D Three.js) refaire l'éclaté du lanceur selon le schéma : le ressort glisse le long
du manche horizontal jusqu'à en sortir, dans le sens de la flèche ; l'engrenage descend sans pivoter ; faire contrôler
le résultat par un agent.
**Réalisé** : correction du bug de fond, l'éclaté écrasait la position de montage de l'engrenage et de la poignée
(engrenage au sol, poignée au pied). Les décalages s'ajoutent maintenant à cette position. Le ressort sort entièrement
du manche, avec la poignée juste derrière. La caméra cadre tout le lanceur éclaté et la 3D est centrée dans la zone libre
entre les deux panneaux. L'agent de contrôle (Sonnet) a signalé la poignée hors écran et le cadrage trop serré : corrigé.

---

## 2026-11-26 — Lanceur mécanique (pignon central sur le pied) + gros travail visuel

**Prompt optimisé** : (rôle : dev 3D / artiste technique Three.js)
- éloigner un peu plus le ressort dans l'éclaté ;
- retirer la poignée en T ;
- rendre le lanceur mécaniquement logique : l'engrenage choisi engrène sur un pignon central monté sur le pied ;
- puis améliorer nettement les visuels et les graphismes.

L'agent de contrôle n'est plus utilisé.
**Réalisé** :
- vraies roues dentées extrudées (dents, ajours, moyeu), avec un pas par modèle d'engrenage ;
- pignon central sur la colonne du pied, à l'entraxe exact ; il tourne avec le bon rapport de denture, comme les satellites du « double » ;
- poignée supprimée ;
- manche rond avec butée, boîtier tourné avec rivets ;
- ressort sorti à 4 cm du manche ;
- carte de reflets « studio » pour tous les métaux ;
- halo lumineux (bloom, Three.js r160 MIT, dans `vendor/jsm`) et vignettage ;
- vue d'ensemble du lanceur élargie.

---

## 2026-11-26 — Atelier : changer de pièce ne relance plus le démontage

**Prompt optimisé** : (rôle : dev Three.js) dans l'atelier, une fois une partie ouverte (engrenage, pointe…), équiper une autre
pièce doit remplacer uniquement cette pièce dans la vue éclatée, sans rejouer toute l'animation de démontage. Valable pour la
toupie comme pour le lanceur.
**Réalisé** : `majModeles` ne reconstruit plus que le modèle concerné (toupie ou lanceur), et le nouveau modèle reprend
exactement l'état de l'ancien : pose, hauteur, rotation, décalages de l'éclaté, vitesses. Seule la pièce changée fait un
petit rebond. Vérifié avec l'engrenage et la pointe, aucune erreur.

---

## 2026-11-26 — Onglet terrain, plot retiré, règle « logique mécanique », mode test

**Prompt optimisé** : (rôle : dev Three.js / game designer)
- dans l'onglet Terrain, changer de terrain ne doit pas rejouer l'animation ;
- retirer le plot gradué au sol sous le lanceur, inutile ;
- inscrire dans les règles du projet qu'on garde toujours une logique mécanique (ex. un engrenage plus petit donne moins de rotation) ;
- préparer une partie test avec toutes les pièces débloquées au maximum.

**Réalisé** :
- un changement de terrain ne reconstruit plus aucun modèle ;
- plot retiré (modèle 3D et vue éclatée) ;
- règle 5 ajoutée à `CLAUDE.md` ;
- bouton « 🧪 Mode test » dans le menu : les 56 pièces au niv 5 et les 3 terrains ; la sauvegarde est mise de côté puis restaurée.

Testé : passage en mode test et partie lancée, aucune erreur.

---

## 2026-11-26 — Lien du test

**Prompt optimisé** : envoyer à Louis le lien de la version en ligne pour jouer la partie test (mode test).
**Réalisé** : lien de GitHub Pages et marche à suivre envoyés.

---

## 2026-11-26 — Ressort en titane illogique, barre d'élan

**Prompt optimisé** : (rôle : game designer, règle 5 « logique mécanique ») une pièce de lanceur ne doit modifier que le lancer :
le ressort en titane ne peut pas alléger la toupie. Corriger aussi la barre d'élan, qui ne réagit pas.
**Réalisé** :
- ressort en titane : élan +7, puissance −4, précision −3 (plus de poids ni d'endurance) ;
- règle appliquée aux autres pièces : ressort de matelas sans rebond, engrenage horloger sans critique ;
- barre d'élan : les barres saturaient au-delà de ±10 niveaux, fréquent avec les pièces niv 5 du mode test, et tous les gros
  ressorts affichaient une barre pleine ; l'échelle est maintenant douce et ne sature jamais.

La jauge de lancer en partie a été vérifiée : elle fonctionne.

---

## 2026-11-26 — Barres de stats de 1 % (pire assortiment) à 100 % (meilleur au niveau max)

**Prompt optimisé** : (rôle : dev UI / game designer) une barre de stat ne doit jamais paraître négative ou vide.
- Le pire assortiment de pièces possible pour cette stat donne environ 1 %.
- Le meilleur assortiment, avec les pièces au niveau max, donne 100 %.
- Les bornes sont calculées sur toutes les combinaisons de pièces, pour que remplir une barre soit un vrai objectif pour le joueur.

**Réalisé** :
- `BORNES` dans `src/stats.js` : minimum et maximum de chaque stat sur tous les assortiments (une pièce par emplacement, niveaux 1 à 5). C'est exact, car les niveaux s'additionnent emplacement par emplacement.
- Les barres vont de 1 % à 100 % ; les pouvoirs vont de 0 au maximum.
- Les achats en partie peuvent faire déborder la barre, qui reste alors pleine.

---

## 2026-11-26 — Stat Chance, rareté des améliorations, boutique à 4 offres, priorité toujours achetable

**Prompt optimisé** : (rôle : game designer / dev gameplay)
- Ajouter une stat **Chance** (🎲), achetable en partie.
- Les améliorations de la boutique ont une **rareté**, à prix égal : commune, rare (effet ×1,5), épique (×2), légendaire (×3). La Chance augmente la probabilité des raretés hautes.
- Afficher la rareté sur chaque carte par un code couleur et une étiquette.
- La boutique passe à **4 offres complètement aléatoires** (toupie, lanceur ou bureau, dans n'importe quelle proportion). Chaque achat relance les offres.
- Rendre la **priorité de terrain achetable à tout moment**, avec un petit bouton sous Relancer et Prêt.
- Surveiller l'équilibrage.

**Réalisé** :
- Raretés et Chance dans `config.js` (`RARETES_OFFRE`, `tirerRarete`).
- Stat `veine` affichée « Chance », sur 5 achats maximum. L'id `chance` reste le Trèfle doré.
- Prix et plafond comptés en achats (`achats`), et effet en niveaux multipliés par la rareté.
- Les bots tirent les mêmes raretés selon leur propre Chance.
- Nouvelle âme « Fer à cheval » (Chance +5, endurance et lames en baisse), pour que chaque stat soit le bonus d'au moins une pièce.
- Intérêts max arrondis à l'entier inférieur.
- Repères mesurés : multiplicateur moyen ×1,16 sans Chance, ×1,29 après un achat, ×1,54 vers 10 niveaux.

---

## 2026-11-26 — Résultats d'équilibrage (raretés + Chance)

**Prompt optimisé** : envoyer la synthèse des 12 parties robot (3 par stratégie) quand elles sont finies.
**Réalisé** : places moyennes : sacrifice 5,3, économie 5,7, mixte 5,7, puissance 4,0. Elles sont en baisse par rapport à
l'ancienne boutique. Cause probable : le joueur est limité à 4 offres au hasard, alors que les bots achètent encore librement
n'importe quelle stat. Proposition : soumettre les bots aux mêmes 4 offres.

---

## 2026-11-26 — Bots à la même boutique, 20 parties ×100, retour des robots

**Prompt optimisé** : faire acheter les bots avec les mêmes règles de boutique que le joueur, rejouer 5 parties par stratégie
en vitesse ×100 et envoyer les résultats, puis faire rédiger par un agent léger un retour des robots sur ce qui pourrait être
amélioré.
**Réalisé** :
- `tirerOffresPour` est partagé par le joueur et les bots ; les bots prennent la meilleure affaire et relancent 4 fois au maximum.
- Places moyennes : sacrifice 5,8, économie 4,6, mixte 4,6, puissance 4,2, aucune erreur.
- Retour de l'agent :
  - parties courtes, et le robot ne dépasse jamais la 3e place ;
  - l'argent dort ;
  - les relances sont peu rentables ;
  - les cafards rapportent peu aux étapes tardives.

Des pistes chiffrées ont été proposées à Louis, sans être appliquées.

---

## 2026-11-26 — Points 1 et 3 appliqués (duel perdu au plus 3 vies, relances 1, 2, 3, 5, 8…) et nouveaux tests

**Prompt optimisé** : appliquer les pistes 1 et 3 du retour des robots, rejouer 5 parties par stratégie (×100) et envoyer les résultats.
**Réalisé** :
- Les deux réglages sont dans `src/config.js`.
- Places moyennes : sacrifice 5,6, économie 6,0, mixte 4,2 (4/5 dans le top 4), puissance 4,2 ; aucune erreur.
- Les parties durent plus longtemps : 17 à 18 manches pour mixte et puissance.

---

## 2026-11-26 — Duel perdu = 1 vie ; parties en stratégie économie

**Prompt optimisé** : un duel perdu coûte toujours 1 vie (5 vies = 5 défaites possibles) ; rejouer des parties en stratégie
économie.
**Réalisé** :
- `degatsDuel = 1`.
- 1re série de 10 parties : 6,1 de place moyenne, mais le robot gardait 116 💰 sans s'en servir, faute de relancer.
- Le robot de test relance maintenant quand aucune offre ne lui convient.
- 2e série de 10 parties : 5,8 de place moyenne, 21 duels gagnés sur 61, environ 27 manches par partie, et l'argent est bien dépensé.

---

## 2026-11-26 — Comparaison mixte et puissance (duel perdu = 1 vie)

**Prompt optimisé** : jouer 5 parties de mixte et 5 de puissance avec la règle « 1 vie par duel perdu », pour les comparer à l'économie (5,8).
**Réalisé** : mixte 6,6 (0 top 4 sur 5), puissance 5,2 (2 sur 5), économie 5,8. Toutes les stratégies du robot reculent
sur les parties longues, et les cafards tués par lancer tombent à environ 2 à partir de l'étape 4. Cause probable : la vie des cafards
(+12 % par étape) devient trop forte quand les parties durent 7 étapes.

---

## 2026-11-26 — Temps limités : lancer, accélération, boutique

**Prompt optimisé** : (rôle : dev gameplay, jeu en ligne à venir) rendre le jeu dynamique pour que personne n'attende.
- Un temps limité pour lancer, 15 s par exemple ; à la fin du temps, la toupie part toute seule.
- Après le lancer, on attend que la dernière toupie s'arrête ; si c'est trop long, le temps accélère.
- Un temps limité pour la boutique ; quand tout le monde est prêt, on passe directement à la suite.

Durées au choix de Claude.
**Réalisé** :
- Réglages dans `PARTIE` (`src/config.js`) :
  - 15 s pour lancer ; au bout du temps, la toupie part avec la jauge du moment, ou à 55 % ;
  - accélération progressive à partir de 10 s après le lancer, jusqu'à ×5 ;
  - 25 s de boutique, avec un compte à rebours sur « Prêt » et une barre de temps ; au bout du temps, on passe à la suite.
- Minuteur affiché sous l'aide ; il clignote en rouge sous 5 s.
- Les minuteurs suivent l'horloge réelle.

Testé : lancer automatique, accélération ×2 puis ×5, boutique chronométrée ; aucune erreur.

---

## 2026-11-26 — Résultats après cafards adoucis et bots recalibrés

**Réalisé** (5 parties par stratégie) : sacrifice 6,8, économie 5,2, mixte 5,8, puissance 6,0 ; parties d'environ 26 à 29 manches.
Le robot écrase 2 à 4,6 cafards par lancer, les bots simulés 4 à 6 : ils restent un peu plus riches. Proposition : caler leur
plafond sur la mesure réelle, environ 3,5 par lancer.

---

## 2026-11-26 — Calage des bots sur environ 3,5 cafards par lancer

**Prompt optimisé** : caler le plafond des cafards écrasés par les bots sur la mesure réelle du robot (environ 3,5 par lancer) et rejouer 5 parties par stratégie.
**Réalisé** : plafond 3,4 × couverture (couverture plafonnée à 1,3) ; les bots passent de 3,4 cafards par lancer à l'étape 1 à 4,2 à l'étape 7. Tests relancés.
Résultats (5 parties par stratégie) : sacrifice 6,6, économie 4,8, mixte 5,8, puissance 4,8 ; aucune erreur.

---

## 2026-11-27 — Agents critiques : graphismes, sons, ressenti de jeu

**Prompt optimisé** : (rôle : directeur artistique, sound designer, game designer) lancer des agents critiques pour lister ce qui peut encore être amélioré, surtout les graphismes, les bruitages et les visuels. 3 agents ciblés (Sonnet), 5 captures maximum chacun, rapport de 400 mots maximum, aucune modification de fichier.

---

## 2026-11-27 — Textures des toupies

**Prompt optimisé** : (rôle : artiste 3D technique) ajouter de la texture sur les pièces des toupies (couronnes, bases, pointes…), en restant cohérent avec la fabrication de chaque pièce (règle 5).
**Réalisé** : textures d'usinage procédurales partagées dans `src/topMesh.js`, utilisées en relief, en rugosité et en teinte :
- moletage (losanges d'accroche) sur les couronnes ;
- stries de tour sur les bases et le disque ;
- métal martelé sur la base lourde ;
- métal brossé sur les pointes, les lames et le bouclier.
**Synthèse des 3 agents** (environ 230 000 jetons au total), priorités retenues :
1. Fin de duel plus rapide, avec un verdict plein écran.
2. Lisibilité sur téléphone.
3. Récompense visible des gains et des achats ; boutique plus claire (prix manquant, « 0 % → 18 % »).
4. Sons : mixage, lancer, jauge PARFAIT, minuteur, vrais chocs de métal, jingles.
5. Toupie plus lisible en partie.
6. Cafards plus détaillés et animés.
7. Stats de l'atelier allégées.

---

## 2026-11-27 — Points 1 à 7 des agents critiques, un par un

**Prompt optimisé** : appliquer un par un les 7 points du plan des agents critiques.
- 1 : fin de duel ;
- 2 : téléphone ;
- 3 : gains, achats et boutique ;
- 4 : sons ;
- 5 : toupie lisible ;
- 6 : cafards ;
- 7 : stats de l'atelier.

Un commit et une publication par point.
**Réalisé** :
- Point 1 : verdict plein écran (VICTOIRE ou DÉFAITE) et passage à la boutique 2,5 s après, en temps réel ; durée maximale d'un duel 25 s.
- Point 2 : vue plongeante sur téléphone (plateau sur toute la largeur), aide sur une ligne et masquée après 2 lancers.
- Point 3 : pièces qui volent vers le compteur, compteur qui défile, confirmation d'achat, « il manque X 💰 », « pas encore ».
- Point 4 : sons :
  - compresseur de sortie et panoramique ;
  - sons procéduraux : ressort au lancer, ding PARFAIT, choc de métal, tic-tac du minuteur, achat, carillon légendaire ;
  - jingles victoire, défaite et fin de partie, avec la musique baissée pendant le jingle.
- Point 5 : halo au sol par camp (vert pour toi, rouge pour l'adversaire), toupies un peu plus hautes, % affiché seulement sous 50 %.
- Point 6 : cafards à carapace texturée et vernie, avec pronotum et antennes courbes.
- Point 7 : atelier, les pouvoirs qu'on ne possède pas sont masqués et le panneau tient en entier.

---

## 2026-11-27 — Lames sculptées, visuels par niveau, dégâts selon poids et vitesse

**Prompt optimisé** : (rôle : artiste 3D technique et dev gameplay)
- Donner plus de personnalité aux pièces de la toupie, et rendre esthétiques les lames de la couronne à lames (de simples rectangles jusqu'ici).
- Faire évoluer le visuel d'une pièce avec son niveau (par exemple : 2 lames au niveau 1, puis de plus en plus).
- Vérifier, puis garantir, que les dégâts d'un impact dépendent du poids, des lames, du critique et de la vitesse réelle de la toupie.

**Réalisé** :
- Lames de faucille extrudées, avec fil brillant et rivet, au nombre de 1 + niveau.
- Dents de couronne : 6 + 3 × niveau.
- Rivets dorés de niveau sur les bases et les autres couronnes ; lueur de l'âme selon le niveau.
- L'atelier, la partie et l'écran d'inspection (onglets de niveau) suivent le niveau.
- Dégâts sur les cafards : lames × élan absolu × poids × critique ; la toupie standard lancée à fond fait les mêmes dégâts qu'avant.
- En duel, c'était déjà le cas : lames, vitesse d'approche, rapport des masses, critique.

---

## 2026-11-27 — Pondeuse et éclairs retirés, améliorations sans plafond, prix selon la rareté, Paramètres

**Prompt optimisé** : (rôle : game designer et dev gameplay)
- Retirer la pondeuse : elle pousse à attendre pour farmer les œufs, ce qui donnait un argent démesuré (68 000 💰 à l'étape 9).
- Supprimer le plafond des améliorations : plus jamais de boutique vide.
- Retirer les Éclairs en chaîne, trop forts.
- Dégâts : une toupie à 0 d'élan fait au minimum ×1 ; la rotation compte aussi.
- Une amélioration plus rare coûte plus cher, mais pas au prorata (effet ×2 → prix ×1,5).
- Ajouter un menu Paramètres pour régler l'image et le son.

**Réalisé** :
- Pondeuse, larves, stat et âme d'orage supprimées (56 pièces).
- Plus de plafond, sauf pour le Multi-lancer (2 toupies en plus, la place du lanceur) ; Trèfle doré et Tourbillon bornés à 60 %.
- Surcoût de rareté 1 + (effet − 1) × 0,5 : rare ×1,25, épique ×1,5, légendaire ×2.
- Dégâts sur les cafards : élan de ×1 à ×2,1, rotation de ×0,6 à ×1.
- Écran Paramètres : qualité d'image, ombres, halo, secousses, plein écran, volume des effets et de la musique (sauvegardés).

---

## 2026-11-27 — Tests après la nouvelle économie

**Prompt optimisé** : jouer 5 parties robot par stratégie (×100) après le retrait de la pondeuse, la fin des plafonds et le surcoût de rareté.
**Réalisé** : sacrifice 6,2, économie 5,6, mixte 5,4, puissance 6,0 ; argent max moyen 10 à 18 💰 (plus d'argent démesuré) ; parties de 25 à 30 manches ; aucune erreur.

---

## 2026-11-27 — Défier un ami en temps réel

**Prompt optimisé** : (rôle : dev réseau temps réel, jeu web statique sur GitHub Pages sans serveur à soi) permettre de
défier un ami en duel en temps réel : créer un défi (code ou lien), l'ami le rejoint, chacun joue avec la toupie de son
atelier.
**Réalisé** :
- Connexion directe WebRTC via PeerJS (MIT), dont le serveur public ne sert qu'à la mise en relation.
- L'hôte fait foi : il calcule la physique et envoie l'état 20 fois par seconde.
- L'invité envoie son lancer et voit des toupies fantômes lissées, en miroir, chacun ayant son lanceur en bas.
- Chocs relayés (étincelles, sons, %) ; 3 vies chacun ; score dans le HUD ; gestion de la déconnexion ; lien `?ami=CODE`.
- Testé entre deux onglets avec `?local` : connexion, lancers, fantômes, fin de duel et duel suivant, aucune erreur.
- Le serveur public PeerJS n'est pas joignable depuis l'environnement de test.

---

## 2026-11-27 — Le défi entre amis ne se connecte pas : test sur deux navigateurs séparés

**Prompt optimisé** : (rôle : dev réseau, testeur) « Défier un ami » ne fonctionne pas chez Louis. Faire se connecter deux
navigateurs différents, trouver la cause et corriger.
**Réalisé** :
- Les agents ne peuvent pas joindre 0.peerjs.com depuis l'environnement (nom de domaine introuvable).
- Test fait sur deux processus Chromium séparés, avec un vrai serveur PeerJS local (`?serveur=127.0.0.1:9000`).
- Bug corrigé : chacun écoutait les messages de l'autre seulement après l'ouverture. Le « bonjour » envoyé trop tôt se
  perdait, et la partie ne démarrait jamais. Maintenant, on écoute dès la création de la connexion et on répond au « bonjour ».
- Ajouts :
  - délais de 15 s avec des messages clairs ;
  - reconnexion au serveur s'il coupe ;
  - paramètre `?serveur=` pour un autre serveur de mise en relation.
- Résultat : connexion, lancers, fantômes, fin de duel et vies cohérentes des deux côtés, aucune erreur.

---

## 2026-11-27 — Défi entre amis : ça ne marche pas sur téléphone

**Prompt optimisé** : (rôle : dev réseau mobile) le défi entre amis échoue sur téléphone ; trouver la cause probable et la corriger.
**Réalisé** :
- L'interface sur téléphone a été vérifiée (émulation iPhone 13) : elle fonctionne.
- Cause probable : un réseau mobile (4G/5G) qui bloque la connexion directe. Ajout de relais TURN gratuits (PeerJS,
  Open Relay) et de serveurs STUN Google et Cloudflare.
- Diagnostic affiché à l'écran : connexion en cours, échec à cause du réseau, connexion perdue.
- Bouton « Envoyer le lien » avec la feuille de partage du téléphone.
- Le test sur deux navigateurs séparés passe toujours.

---

## 2026-11-27 — « Erreur de connexion » : pouvoir se connecter à tout moment

**Prompt optimisé** : (rôle : dev réseau) le défi entre amis affiche « erreur de connexion » ; il doit fonctionner à tout moment,
quel que soit le réseau.
**Réalisé** :
- Le transport par défaut devient un relais MQTT public sur WebSocket sécurisé (port HTTPS standard, qui passe partout).
- Trois relais gratuits essayés à la suite.
- Canal de jeu avec poignée de main, battement de cœur toutes les secondes et détection de coupure au-delà de 12 s.
- La connexion directe PeerJS reste disponible avec `?p2p`.
- Testé avec deux navigateurs séparés via un relais local (aedes) : partie lancée, duel joué, vies cohérentes, aucune erreur.

---

## 2026-11-27 — Duels : lancers gardés en mémoire, départ simultané, 7 s pour lancer

**Prompt optimisé** : (rôle : dev gameplay) en duel, contre un bot comme contre un ami, le lancer (angle et puissance) est
gardé en mémoire : la toupie ne part pas tant que l'adversaire n'a pas lancé. Les deux toupies partent ensemble quand les
deux joueurs ont lancé. On a 7 s pour lancer, sinon le lancer part tout seul.
**Réalisé** :
- `monLancer`, `sonLancer` et `tenterLacher()` dans `src/match.js` ; `tempsLancerDuel = 7`.
- Le bot choisit son lancer entre 1 et 5 s, sans voir le tien.
- Message « ⏳ Lancer prêt — en attente de … ».
- Contre un ami, l'hôte lâche les deux toupies ; si le lancer de l'invité n'arrive pas, lancer par défaut au bout de 10 s.

Testé : contre un bot (départ ensemble, lancer automatique à 7 s) et entre deux navigateurs (relais local) ; aucune erreur.

---

## 2026-11-27 — Sons en fin de partie, barres au menu, mode Entraînement, vérification du diamètre

**Prompt optimisé** : (rôle : dev gameplay)
- Corriger les problèmes de sons en fin de partie.
- Corriger les barres de vie qui restent affichées au menu.
- Créer un mode Entraînement : on tire sur un mannequin immobile à vie infinie.
- Vérifier si le diamètre augmente l'inertie et les dégâts.

**Réalisé** :
- Au retour au menu : le ronronnement de la toupie est coupé (il pouvait continuer sans fin), les barres et l'aide sont effacées.
- Le jingle de fin de partie est décalé après celui du duel (ils se superposaient).
- Mode 🎯 Entraînement depuis le menu :
  - mannequin poteau-cible au centre, immobile (la toupie rebondit dessus) et à vie infinie ;
  - dégâts de chaque coup affichés, avec le total du lancer, le meilleur coup et le meilleur lancer ;
  - lancers illimités, sans chrono ni boutique.
- Diamètre vérifié dans le code : il ne change que la taille (zone de contact), ni l'inertie ni les dégâts d'un coup ; une toupie plus large touche simplement plus souvent.

---

## 2026-11-27 — Défi entre amis avec les vagues de cafards ; Nid et combo rééquilibrés ; engrenage double = 2 toupies

**Prompt optimisé** : (rôle : game designer et dev réseau)
- En 1 contre 1, garder les vagues de cafards : chacun joue ses 3 lancers et sa boutique, puis duel contre l'ami.
- Rendre le Nid bien moins efficace : environ +1 cafard en commune, +2 en rare et +3 au maximum en légendaire ; rentable en fin de partie, sans abus (on générait près d'un million par manche).
- L'engrenage double doit lancer 2 toupies, pas 3.

**Réalisé** :
- Défi = vraie partie à 2, 5 vies, 1 vie par duel perdu.
- Avant chaque duel, attente mutuelle (`pret-duel` puis `go-duel`), avec échange des améliorations achetées. Pas de récompense de fin.
- Nid : 1 cafard par niveau (plafond +15), acheté cafard par cafard (commune +1, rare +1,5, épique +2, légendaire +3), prix 5, 10, 17, 26, 37…
- Combo : multiplicateur plafonné à ×3, la vraie cause des sommes énormes.
- Calcul : +1 cafard rapporte environ 1,6 💰 par étape au début et 3,5 💰 vers l'étape 7 ; le 1er Nid est remboursé en 2 à 3 étapes, le 5e n'est plus rentable.
- Engrenage double : son effet est plafonné à exactement +1 toupie (bonus et malus ensemble) ; nombre de toupies arrondi.
- Code d'entraînement effacé par erreur pendant ce chantier, restauré.

Testé : défi complet entre deux navigateurs (3 lancers et boutique chacun, puis duel synchronisé, vies cohérentes), aucune erreur.

---

## 2026-11-27 — Nid : pas de rareté commune

**Prompt optimisé** : le Nid n'existe qu'en rare (+1 cafard), épique (+2) et légendaire (+3) ; pas de Nid commun.
**Réalisé** : une offre de Nid tire sa rareté sans commune ; +1, +2 ou +3 cafards ; prix ×1, ×1,5 ou ×2 ; étiquette « Rare · +1 cafard ».

---

## 2026-11-27 — Améliorations dégressives au lieu de plafonds

**Prompt optimisé** : ne pas plafonner les améliorations, mais les rendre dégressives : au-delà d'un palier, chaque niveau
apporte de moins en moins.
**Réalisé** :
- `degressif()` dans `src/stats.js` : linéaire jusqu'à 10 niveaux, logarithmique au-delà (15 → 14,1 ; 20 → 16,9 ; 50 → 26,1 ; 100 → 33), appliqué à toutes les stats.
- Plafonds retirés :
  - Nid : plus de +15 ;
  - Multi-lancer : sans maximum, chaque toupie en plus tourne 30 % moins fort ;
  - Tourbillon : plus de 60 % ;
  - combo : dégressif au-delà de ×2 ;
  - critique et Trèfle doré : se rapprochent de 100 % sans l'atteindre.

---

## 2026-11-27 — Coup critique jusqu'à 100 %, surplus en dégâts critiques

**Prompt optimisé** : le coup critique doit pouvoir atteindre 100 % ; tout ce qui dépasse 100 % augmente les dégâts critiques.
**Réalisé** : 4 % par niveau (niveaux dégressifs au-delà de 10) jusqu'à 100 % ; le surplus multiplie le coup critique (×3 de base, 125 % → ×3,75).

---

## 2026-11-27 — Boîte mystère façon boîte de jouet, ouverture en plusieurs clics

**Prompt optimisé** : (rôle : designer UI et motion) refaire la boîte mystère comme une boîte de toupie du commerce, sans
aucune marque, très colorée. Elle s'ouvre un peu plus à chaque clic ; une fois ouverte, la pièce sort de la boîte et brille.
**Réalisé** :
- Boîte en CSS : carte de présentation trouée, couvercle « OUVRIR ICI », façade dégradée avec lignes de vitesse, toupie
  arc-en-ciel qui tourne, titre en relief, pastille « NOUVEAU ! », scellé rouge.
- 4 clics, qui se cumulent :
  1. le scellé se déchire ;
  2. le couvercle s'entrouvre ;
  3. il s'ouvre et laisse passer des rayons de la couleur de la rareté (indice) ;
  4. la pièce sort en brillant, puis la carte du lot apparaît.

---

## 2026-11-27 — Boutique 3D : petit paquet (1 pièce, 100) et gros carton (5 pièces, 450)

**Prompt optimisé** : (rôle : dev 3D et designer UI) quand on va dans la boutique, la caméra se déplace jusqu'à un comptoir.
On y voit deux produits : un petit paquet d'1 pièce pour 100 écrous et un gros carton de 5 pièces pour 450. Cliquer sur un
produit propose l'achat.
**Réalisé** :
- `src/magasin3d.js` : comptoir en bois, mur violet, enseigne néon « BOUTIQUE », deux emballages texturés dans le style de la
  boîte mystère (×5, prix sur pastille).
- La caméra glisse vers le comptoir ; au survol, le produit se soulève et pivote ; un clic ouvre la confirmation (prix,
  solde, « il manque X »).
- Après l'achat, les boîtes s'ouvrent à la suite : 1 ou 5 révélations.
- `acheterProduit` dans `progression.js`.

---

## 2026-11-27 — Boutons de retour visibles et en surbrillance ; mode test avec beaucoup d'écrous

**Prompt optimisé** : (rôle : designer UI)
- Rendre les boutons de retour (menu, atelier, boutique…) bien plus visibles en couleur, avec une surbrillance au survol.
- Préparer une partie test avec beaucoup d'écrous pour acheter des boîtes.

**Réalisé** :
- `.retour-menu` en cyan vif avec bordure claire, et un halo au survol (atelier, boutique, collection, paramètres, défi, inspection).
- Surbrillance au survol sur tous les boutons, les cartes d'offre, les onglets et les emplacements ; ✖ Quitter en rouge.
- Mode test : 100 000 écrous, rechargés à chaque chargement tant que le mode test est actif.

---

## 2026-11-27 — Écrous du mode test, visuels des boîtes de la boutique refaits

**Prompt optimisé** : les écrous du mode test ne fonctionnent pas ; les boîtes de la boutique sont mal cadrées ; refaire leurs visuels.
**Réalisé** :
- Bouton « 🧪 +10 000 🔩 (test) » dans la boutique ; en mode test, les écrous sont rechargés et le solde est rafraîchi au chargement.
- Emballages redessinés : une texture par face aux bonnes proportions, marges et liseré blanc, texte ajusté à la largeur
  (« TOUPIE » / « CAFARD 2 » sur deux lignes), pastille « 100 / ÉCROUS », côtés illustrés, carte de présentation trouée au-dessus.

---

## 2026-11-27 — Boîtes toujours mal centrées, bouton d'écrous qui ne marche pas : version en cache

**Prompt optimisé** : les boîtes sont toujours mal centrées et le bouton d'écrous de test ne marche pas ; Louis se demande
s'il s'exprime mal.
**Réalisé** :
- Diagnostic : la capture de Louis montre l'ANCIENNE version. Son navigateur gardait les anciens modules JS en cache ; Ctrl+F5
  ne recharge que la page, pas les modules importés.
- Correctif durable : `outils/versionner.mjs` ajoute une empreinte `?v=` à chaque module via la carte d'imports, et un numéro de version s'affiche au menu.
- La règle de publication est ajoutée à CLAUDE.md.
- Testé : tous les modules sont versionnés ; le bouton +10 000 🔩 fonctionne (0 → 10 000).

---

## 2026-11-27 — Ouverture des boîtes en 3D, par 5, avec la vraie pièce qui sort

**Prompt optimisé** : (rôle : dev 3D Three.js, motion design) refaire l'ouverture des boîtes en vraie 3D, avec une vue
plongeante inclinée. Les boîtes s'ouvrent toutes ensemble (5 d'un coup). C'est le vrai modèle 3D de la pièce qui sort de sa
boîte, pas un émoji au milieu de l'écran.
**Réalisé** :
- `src/ouverture3d.js` : table ronde éclairée dans la vitrine, 1 à 5 boîtes 3D en arc de cercle (corps ouvert, couvercle à
  charnière, scellé, lumière intérieure et halo de la couleur de la rareté).
- 4 clics, sur toutes les boîtes à la fois :
  1. le scellé saute ;
  2. le couvercle s'entrouvre ;
  3. il s'ouvre et la lumière jaillit ;
  4. le vrai modèle de la pièce (topMesh ou lanceurMesh) monte hors de la boîte en tournant.
- Puis récapitulatif des lots, avec « Équiper » ou « Choisir » ; « Ouvrir » ouvre jusqu'à 5 boîtes ; un gros carton ouvre ses 5 boîtes ensemble.

---

## 2026-11-27 — Faire pivoter les pièces sorties des boîtes ; question sur les nouvelles sessions

**Prompt optimisé** : permettre de faire pivoter (glisser) les pièces une fois sorties de leurs boîtes. Expliquer si une nouvelle
session garde l'historique et ce qu'elle apporte.
**Réalisé** : glisser fait pivoter toutes les pièces sorties (la rotation automatique se met en pause) ; consigne « ↔ Glisse
pour faire pivoter les pièces ». Explication des sessions donnée à Louis.

---

## 2026-11-27 — Ouverture d'une nouvelle session

**Prompt optimisé** : ouvrir une nouvelle session sur le dépôt, configurée avec les règles du projet (CLAUDE.md, ETAT.md).
**Réalisé** : session « Toupie Cafard 2 — suite » créée. Elle doit appliquer la règle 0, lire CLAUDE.md et ETAT.md, résumer l'état du jeu et demander à Louis la suite.
## 2026-11-27 — Quitter la partie, Âme de miel, agressivité, bannir, plateau hexagonal
**Prompt optimisé** (dev gameplay Three.js) : 1) bouton clair et toujours visible pour abandonner une partie, quitter
l'entraînement ou un défi ; 2) Âme de miel limitée à +1 cafard par niveau (niv 1 = 1, niv 5 = 5) ; 3) expliquer les formules
rareté → effet et rareté → prix ; 4) en duel, seules les toupies avec Agressivité cherchent l'adversaire ; 5) bannir une
amélioration pour toute la partie (1 seule fois) ; 6) trouver une forme de terrain rebondissant qui favorise les contacts.
**Réalisé** : bouton 🏳️ Abandonner / 🚪 Quitter (bas gauche, au-dessus de la boutique, confirmation, Échap) ; Âme de miel
nid 2,8 (= 1 à 5 cafards) ; attraction de duel = Agressivité × 1,2 (0 sans Agressivité) ; 🚫 Bannir sur les offres
(2 clics, 1 par partie) ; simulation des formes → terrain rebondissant hexagonal (27 % de duels sans contact en rond, 6 %).

## 2026-11-27 — Terrain carré, élan sur les bandes, lancer au doigt
**Prompt optimisé** (dev gameplay) : terrain rebondissant carré (duel + atelier) ; ses bandes doivent vraiment booster
l'élan ; sur téléphone, pouvoir placer le lanceur d'abord, puis tirer.
**Réalisé** : losange simulé (5 %) puis carré retenu (2 % de duels sans contact) ; arène carrée en duel et dans l'atelier ;
chaque bande : +35 % de vitesse, plafond 1,9 × vitesse de lancer (Élan) ; au doigt : glisser sur la bande du bas = placer
(sans tirer), toucher le plateau = viser + jauge, lever = tir.

## 2026-11-27 — Agents testeurs critiques et équilibrage des builds
**Prompt optimisé** (directeur QA + game designer) : lancer plusieurs agents critiques qui explorent tous les menus et jouent
à tous les modes ; faire jouer toutes les stratégies de toupie (Élan, Puissance, Lames…) en ×100 ; appliquer les retours,
équilibrer, et dire s'il faut retirer la Combo ; faire un topo de tous les retours.
**Réalisé** : 3 agents (menus, parties, duels) ; robot par build (`tests/builds.js`) et simulateur de duels (`tests/duels-sim.js`) ;
bug de la charge corrigé, flair limité aux cafards, arène creusée, défense tassée, malus pondérés par impact (écart 3-93 % → 25-76 %) ;
corrections d'interface. Combo : le build Combo finit dernier, elle n'est pas trop forte. Décisions laissées à Louis (durée de partie…).

## 2026-11-27 — Décisions : 2 vies dès l'étape 6, Combo gardée
**Prompt optimisé** (dev gameplay) : un duel perdu coûte 2 vies à partir de l'étape 6 (au lieu de 1) pour raccourcir les
parties ; garder la stat Combo telle quelle ; mettre à jour textes, état et publication.
**Réalisé** : `degatsDuel` = 1 vie, puis 2 dès l'étape 6 ; la boutique annonce « défaite : −N ❤️ » avant chaque duel ; textes du
défi ami mis à jour ; 6 parties robot sans erreur ; Combo inchangée.

## 2026-11-27 — Défi entre amis : fin de duel bloquée
**Prompt optimisé** (dev réseau/gameplay) : en défi entre amis, après une victoire la toupie continue de tourner, sans
verdict ni suite. Trouver la cause, corriger, vérifier à deux onglets, publier.
**Réalisé** : l'invité dépendait d'un seul message « fin » de l'hôte (perdu sur le relais = blocage). Le résultat voyage
aussi dans l'état envoyé 20×/s, l'hôte renvoie « fin » 3 fois, l'invité conclut seul après 3 s. Testé à deux onglets avec
messages « fin » supprimés : verdicts, vies et manche suivante OK. Mode `?local` réparé (plantait à la création).

## 2026-11-27 — Améliorer l'Élan sans terrain et l'Endurance
**Prompt optimisé** (game designer) : remonter l'Élan sur le bureau rond (10 %) et l'Endurance pure (7 %) au-dessus de
25 % de duels gagnés, sans qu'aucun build dépasse 70 %, avec des mécanismes crédibles (règle 5).
**Réalisé** : poids d'impact Élan 0,35 / Rebond 0,3 / Glisse 0,5 (mesurés) ; « recul » : frapper une toupie plus stable que
soi fait perdre de la rotation (`CHOC.recul` 0,2) ; lames un peu plus tranchantes (`parLames` 0,04). Simulateur : 29 à 69 %
pour tous les builds (Endurance 29 %, Élan bureau rond 19 %, 27 % avec Endurance achetée). Coup glissant testé, sans effet.

## 2026-11-28 — Tableau des raretés, builds spécialisés malins, fluidité
**Prompt optimisé** (game designer + optimisation) : redonner le tableau rareté → niveaux/prix ; faire jouer des builds
très spécialisés (Nid, Élan…) avec un robot qui compense ses faiblesses (dégâts, survie) ; rendre le jeu plus fluide.
**Réalisé** : tableau redonné ; `tests/builds-malins.js` (10 builds × 3 parties) ; fluidité : taille du canvas en cache
pour les barres de vie, étincelles réutilisées, shaders précompilés, vérification synchrone des shaders coupée.

## 2026-11-28 — Passe d'équilibrage après les builds malins
**Prompt optimisé** (game designer) : corriger Lames dominantes, Puissance inutile contre les cafards, builds d'économie et
Feu faibles ; vérifier au simulateur puis en parties avec le robot malin ; publier.
**Réalisé** : pièces : si les bonus pèsent plus que les malus, on réduit les bonus (au lieu de tripler des malus d'Élan) ;
`parLames` 0,0375 ; robot malin : la compensation passe avant la spécialité. Simulateur : builds spécialisés de 31 à 60 %.

## 2026-11-28 — Économie, rythme, Multi-lancer mythique, pistes 3D
**Prompt optimisé** (game designer + DA technique) : trèfle doré moins rentable ; Nid nettement dégressif (≈ +0,5 cafard
pour un légendaire à haut niveau) ; 3 vies par duel perdu en fin de partie et 2 lancers au lieu de 3 à partir de l'étape 8 ;
Multi-lancer limité à 1 achat, rareté mythique très rare (Chance), très cher ; recherche pour une 3D plus détaillée.
**Réalisé** : doré ×4 → ×2 ; Nid = n jusqu'à 5 puis 5 + 5·ln(1+(n−5)/5) ; 2 vies dès l'étape 6, 3 dès l'étape 10 ; étapes
courtes (2 lancers) dès l'étape 8 ; Multi-lancer mythique 220 💰, 1 achat, ~6 % des boutiques (17 % avec Chance 8) ;
recommandation 3D : Blender (module Python dans le cloud) + glTF + HDRI Poly Haven, pas Unity (installation bloquée, à autoriser).

## 2026-11-28 — Installer Blender et commencer la 3D des toupies
**Prompt optimisé** (artiste technique 3D + dev Three.js) : installer Blender (`bpy`) dans le cloud, créer une chaîne
reproductible (script Blender → `.glb` → chargement dans le jeu avec repli), commencer par les pièces standard.
**Réalisé** : `bpy` 5.3 installé ; `outils/blender/toupies.py` (pièces par révolution de profils mécaniques : bille d'acier,
gorges, jonc serti, vis de fixation, crans de prise) ; `assets/modeles/` (3 modèles, 60-100 Ko) ; GLTFLoader (MIT) ;
matériaux du jeu appliqués par rôle ; anti-cache ; licences notées.

## 2026-11-28 — 3D : toutes les pièces et le lanceur
**Prompt optimisé** (artiste technique 3D + dev Three.js) : étendre la chaîne Blender à toutes les formes de pièces de toupie
et au lanceur, en gardant dimensions, logique mécanique, détails de niveau et repli.
**Réalisé** : 15 nouvelles fonctions Blender (pointes clou/foreuse à filet hélicoïdal/diamant serti/bille en cage/ventouse ;
bases lourde à masselottes/légère à rayons/gyro à pivots/noyau de météorite cerclé ; couronnes large vissée/dents/bouclier
nervuré/lames/volant d'inertie ; boîtier de lanceur cranté) ; branchement générique par forme ; ressorts à spires jointives.

## 2026-11-28 — 3D : âmes et rendu
**Prompt optimisé** (artiste technique 3D + rendu Three.js) : modéliser les 9 âmes (symbole lisible, lueur de niveau gardée)
et améliorer le rendu (halo moins envahissant, reflets de studio, matériaux plus fins) sans perdre en fluidité.
**Réalisé** : 9 âmes Blender (socle vissé ; œil à pupille fendue, aimant à pôles, ressort, flamme torsadée, sangsue annelée,
cyclone, fer à clous, carapace à écailles) ; matériaux vernis ; bandes de lumière de studio ; halo et éclairage de l'atelier adoucis.

## 2026-11-28 — Barre retirée, textures, base au trésor
**Prompt optimisé** (artiste 3D) : retirer la barre blanche (repère de rotation) ; faire apparaître les textures sur les pièces ;
redessiner le noyau de météorite et créer une vraie base au trésor (pièces de monnaie, bijoux, joyaux), symétriques et jolies.
**Réalisé** : repère supprimé ; coordonnées de texture cylindriques générées au chargement (motifs tourné, moleté… visibles) ;
noyau : roche facettée sertie de 4 griffes dans une coupelle ; trésor (forme `tresor`) : 8 piles de pièces, rubis, saphirs,
émeraudes, collier de 24 perles (symétrie d'ordre 8), matériaux de pierres et de perle.

## 2026-11-28 — Base au trésor : Équilibre au lieu de Poids
**Prompt optimisé** (game designer) : remplacer le malus de Poids de la Base au trésor par un malus d'Équilibre (même valeur),
cohérent avec son modèle chargé d'or et de joyaux (règle 5).
**Réalisé** : `poids: -4` → `equilibre: -4`, description mise à jour ; test d'équilibrage OK.

## 2026-11-28 — 3D : lanceur et cafards
**Prompt optimisé** (artiste technique 3D + dev Three.js) : modéliser le pied et le manche du lanceur (roues dentées calculées
gardées) et des cafards détaillés (espèces, marche et dorés conservés), sans perdre en fluidité.
**Réalisé** : modèles `lanceur-pied` (socle, jonc doré, colonne, collier) et `lanceur-manche` (75 mm, 6 bagues, butée) ;
`cafard` en pièces unité (abdomen annelé, tête à mandibules, pronotum à rebord, patte articulée épineuse en miroir).

## 2026-11-28 — 3D : décor et terrains
**Prompt optimisé** (artiste 3D + level designer) : habiller le bureau d'objets modélisés et rendre chaque terrain lisible et
mécaniquement crédible (ressorts du rebondissant, colle du collant, pente de la cuve), sans perdre en fluidité.
**Réalisé** : décor (tasse, pot à crayons, cahier, règle, écrous) et table en bois ; bandes rebondissantes à ressorts ;
coulures de colle ; pente de cuve au bois continu ; bug corrigé : le rôle « or » était trouvé dans « corps » (tout était doré).

## 2026-11-28 — 3D : boîtes mystère et éclairage HDRI
**Prompt optimisé** (artiste 3D + rendu) : détailler la boîte mystère (sans perdre ses faces illustrées ni son animation) et
passer à un vrai éclairage HDRI de studio (Poly Haven, CC0), avec repli et sans perte de fluidité.
**Réalisé** : quincaillerie Blender (coins rivetés, charnières sur l'axe du couvercle, fermoir) ; HDRI « Studio Small 09 » 1k
+ RGBELoader (MIT) ; exposition ajustée ; hôte dl.polyhaven.org autorisé dans l'environnement cloud ; licences notées.

## 2026-11-28 — Éclairage de la vitrine adouci
**Prompt optimisé** (éclairagiste) : adoucir la vitrine de l'atelier (plateau saturé, reflet rose) sans perdre la lisibilité des pièces.
**Réalisé** : lumière ambiante 0,55, projecteur 2,6 plus diffus, projecteurs colorés 0,4, bois du plateau mat (reflets du studio ×0,35).

## 2026-11-28 — Équilibrage (5 parties par build), puis ergonomie PC et téléphone
**Prompt optimisé** (game designer + directeur UX multiplateforme) : appliquer les ajustements tirés de la série de référence
(5 parties par build) ; puis agents testeurs PC et téléphone et réorganisation des écrans (atelier sur téléphone : voir la
toupie changer, barres de stats visibles) ; retenir que le jeu est multiplateforme.
**Réalisé (en cours)** : règle 6 « multiplateforme » ajoutée à CLAUDE.md ; série de 50 parties lancée.

## 2026-11-28 — Tourbillon (portée depuis le bord, gravité sur les toupies) et silence après les combats
**Prompt optimisé** (dev gameplay + audio) : portée du Tourbillon mesurée depuis le bord (même marge qu'une toupie standard) ;
en duel, attraction des toupies adverses comme une gravité (accélération ÷ masse, qui faiblit avec la distance) ; couper le
ronronnement des toupies dès la fin d'un lancer ou d'un duel (boutique, bilan, défi).
**Réalisé** : physics.js (`portee`, `CHOC.tornadeToupie` 0,5, réglé au simulateur : build Tourbillon 63 → 66 %) ; affichage
« X cm autour du bord » ; ronronnement limité à la phase de jeu ; série de référence relancée sur cette version.

## 2026-11-28 — Tutoriel obligatoire, pièces de départ sans niveaux, ergonomie PC et téléphone (1re partie)
**Prompt optimisé** (UX + game design) : tutoriel guidé obligatoire et rapide (6 lancers, 2 duels, acheter/relancer/bannir,
3 pièces offertes) ; pièces de départ sans niveaux ; appliquer les retours des agents PC et téléphone ; refonte totale des menus.
**Réalisé** : `src/tutoriel.js` (10 étapes guidées, bots maladroits qui n'achètent rien, pas de chrono, fin après 2 duels,
3 pièces communes/rares offertes, défi entre amis réservé après, « Refaire le tutoriel » dans les paramètres) ; pièces de
départ : « Pièce de départ », sans onglets de niveaux ; téléphone : barres de stats toujours visibles en haut de l'atelier,
toupie au milieu, un seul retour, boutons ≥ 40 px, aide sur 2 lignes ; PC : menu en grille, raccourcis clavier (Échap,
Entrée, 1-4, R), offres numérotées, panneaux élargis sur grand écran, Abandonner discret. Robots de test : tutoriel sauté.

## 2026-11-28 — Refonte des menus + tutoriel obligatoire
**Prompt optimisé** : (rôle : dev UI/UX Three.js) Réorganiser totalement les menus : bandeau de navigation en haut sur PC (barre d'onglets en bas sur téléphone), accueil exploitant l'espace avec un maximum d'infos lisibles. Créer un tutoriel guidé obligatoire (6 lancers contre les cafards, 2 duels contre des bots, apprendre acheter/relancer/bannir), récompensé par 3 pièces de toupie, qui débloque les vraies parties. Retirer les niveaux sur les pièces de départ. Vérifier PC 1000×650 et Pixel 7.
**Fait** : #nav (onglets + profil + JOUER), accueil en 2 colonnes avec toupie à gauche (PC) / remontée au-dessus de la carte (téléphone), src/tutoriel.js (10 étapes), récompense, bouton « Refaire le tutoriel », niveaux masqués pour estDepart. Tutoriel testé de bout en bout.

## 2026-11-28 — Collection, boutique et défi refaits
**Prompt optimisé** : (rôle : dev UI/UX) Refondre la collection, la boutique de boîtes et l'écran Défi dans le style du nouveau bandeau, lisibles sur PC et téléphone (Règle 6).
**Fait** : collection avec onglets par emplacement (compteurs), filtres Toutes/Possédées/À trouver, barres de progression, cartes colorées par rareté avec étoiles de niveau et pastilles bonus/malus ; boutique : panneau sous le bandeau, boutons d'achat des paquets, caméra recadrée (PC et téléphone) ; défi : 3 étapes expliquées, colonnes Inviter / Rejoindre.

## 2026-11-28 — Duels : endurance, styles de jeu, tirelire, fluidité
**Prompt optimisé** : (rôle : game designer duels + artiste 3D + optimisation mobile) Vérifier si l'Endurance compte moins en duel ; créer des styles de jeu (tanks très endurants, canons de verre qui frappent fort et s'usent seuls) qui obligent à s'adapter à l'adversaire ; bonus d'endurance pour l'Élan ; appliquer l'équilibrage de la série 5×build ; détailler la base tirelire (texture, détails) ; rendre le jeu fluide sur téléphones modestes.
**Fait** : confirmé (usure « tassée » + endurance sans effet sur les coups). Nouveau modèle de choc : l'Endurance protège et renvoie les coups, les lames percent et multiplient les dégâts mais freinent, l'Agressivité use la toupie, l'Élan use moins ; triangle mesuré Endurance > Puissance > Lames > Endurance. Critique 5 %/niv, Feu renforcé. Base tirelire modélisée (fente + pièce, hublots, médailles moletées, cerclage). Qualité « Auto » adaptative, anticrénelage coupé sur téléphone dense, modèles fusionnés par matière (moins d'appels de dessin).

- 28/11 suite : série de vérification 2×build (nouveaux duels), écart resserré 3,0 à 6,5 sauf Puissance 8,0 → rotation par niveau de Puissance 0,18 → 0,22.

## 2026-11-28 — Textures des pièces
**Prompt optimisé** : (rôle : artiste 3D / intégrateur) Plus de texture sur toutes les pièces, cohérente avec leur fabrication (règle 5).
**Fait** : motifs plus contrastés et relief par motif ; nouveaux motifs roche, craquelure (tirelire émaillée), grené (pièces sombres), anodisé (alu) ; acier des modèles brossé, or martelé. Roche du noyau encore peu visible.

## 2026-11-28 — Emplacements de build
**Prompt optimisé** : (rôle : dev UI/gameplay) En cliquant sur Atelier, afficher 4 builds renommables (Build 1 à 4), chacun avec sa toupie, son lanceur et son terrain, pour changer de configuration rapidement. Consigne : si les crédits manquent, tout mettre en pause et reprendre plus tard.
**Fait** : save.builds (4) + buildActif, changerBuild (recopie en place), page « Mes builds » à l'entrée de l'atelier, renommage direct, bouton « changer de build » dans l'atelier. Testé PC + Pixel 7.

## 2026-11-28 — Builds : visuel simplifié
**Prompt optimisé** : (rôle : dev UI) Atelier en 2 temps : colonne de gauche avec seulement les noms des builds (créer, supprimer, renommer), aperçu 3D (toupie, lanceur, bureau) à droite ; à l'ouverture, toupie à gauche et colonne à droite avec une ligne par emplacement (toupie, puis lanceur, puis terrain).
**Fait** : colonne des builds, vue « ensemble », création/suppression (1 à 12), renommage, ouverture par bouton ou double clic ; emplacements en lignes, stats sous la colonne. Testé PC + Pixel 7.

## 2026-11-28 — Skins mythiques, bureaux, duels chez l'hôte
**Prompt optimisé** : (rôle : game designer + artiste 3D + dev Three.js) Un skin mythique purement visuel pour chaque pièce ; bureau personnalisable (fond, table, décors délirants comme l'espace) ; en duel, au hasard chez soi ou chez l'adversaire comme dans TFT (on voit le bureau de l'hôte, l'arène reste celle de la priorité de terrain) ; agents critiques et créatifs.
**Fait** : 2 agents (rapports dans docs/IDEES-SKINS-BUREAUX.md) ; 56 skins en 8 familles (boîtes 4 %, collection porter/retirer, visibles par l'adversaire) ; 7 bureaux ; duels domicile/extérieur.

## 2026-11-28 — Traînées et effet de set des skins
**Prompt optimisé** : (rôle : dev effets visuels) Traînée et gerbe d'impact aux couleurs de la famille du skin, aura + effet de victoire pour un set complet (4 pièces, même famille), sans stat, léger sur téléphone.
**Fait** : pool de particules par forme (étoile, braise, point, carré glitch), gerbes sur cafards et chocs, aura pulsante, feu d'artifice + « ✨ Set X ! » à la victoire en duel ; allégé selon la qualité.

## 2026-11-28 — Sons des skins et set dans l'atelier
**Prompt optimisé** : (rôle : dev audio/UI) Son d'impact propre à chaque famille de skin, discret ; repère du set (progression /4, complet) dans l'atelier.
**Fait** : 8 sons WebAudio (étoiles, grésillement, bzzip, cristal, glissando, tintement, toc, bips) sur cafards écrasés et chocs ; repère « ✨ Set X n/4 » ou « complet ». Testé PC + Pixel 7.

## 2026-11-28 — Atelier : stats visibles sur PC, liste cliquable sur téléphone
**Prompt optimisé** : (rôle : dev UI, règle 6) Sur PC, garder les barres de stats visibles en permanence dans l'atelier ; sur téléphone, la fin de la liste des pièces ne doit plus passer sous la barre d'onglets.
**Fait** : stats compactes (2 colonnes) fixées en haut de la colonne de droite ; marge basse rétablie sur téléphone (une règle CSS l'écrasait). Vérifié PC + Pixel 7.

## 2026-11-28 — Égalités, stats des bords, Feu contre les toupies
**Prompt optimisé** : (rôle : game designer / dev gameplay) Recadrer la vue éclatée ; afficher les stats des bords de chaque terrain ; égalité si les deux toupies tombent ensemble (les deux perdent leurs vies) ; la traînée de flammes doit aussi brûler les toupies adverses (toutes les stats doivent marcher en duel) et être plus forte contre les cafards en début de partie.
**Fait** : cadrage de la pile éclatée ; pastilles chiffrées des bords (valeurs lues dans physics.js, BORDS) ; égalité à 0,3 s (vies des deux, aussi contre un ami) ; flammes 40 % plus larges, base du Feu 0,3 → 0,5, brûlure des toupies adverses (feuToupie 0,008, Endurance protège) avec braises visibles.

## 2026-11-28 — Couleurs de l'atelier
**Prompt optimisé** : (rôle : designer UI) Rendre l'atelier plus coloré et agréable sans perdre d'information : code couleur par famille (Toupie orange, Lanceur bleu, Terrain/Bureau vert), bandes de rareté, panneau en dégradé.
**Fait** : barres et titres de stats colorés par groupe, onglet actif et liseré du panneau à la couleur de l'onglet, bande + reflet de rareté sur emplacements et cartes, lueur sur la pièce équipée. Vérifié PC + Pixel 7.

## 2026-11-28 — Question : relier les éclairs à une stat ?
**Prompt optimisé** : (rôle : game designer) Expliquer simplement ce que signifie « relier les éclairs à une stat » et les options possibles.
**Fait** : explication (pouvoir « Éclairs en chaîne » du jeu 1 présent dans physics.js mais jamais déclenché) ; 3 options proposées (amélioration en boutique recommandée, nouvelle pièce, laisser de côté), en attente du choix de Louis.

## 2026-11-28 — Anti one-shot (lames + vitesse)
**Prompt optimisé** : (rôle : équilibrage des duels) Laisser les éclairs de côté ; une toupie lames + très grosse vitesse sur terrain rebondissant tue en un coup sans amélioration : reproduire au simulateur et équilibrer pour que le duel reste un échange.
**Fait** : cas reproduit (coups jusqu'à 439 %, 31/40 one-shots) ; plafond progressif par coup (60 %), vitesse d'impact plafonnée et moins pesante, bonus d'usure de l'Élan réduit, fougue réduite ; 0 one-shot ; Feu contre les cafards ramené (série robots : place 2,0 → réglage intermédiaire).

## 2026-11-28 — Passe Élan / Endurance
**Prompt optimisé** : (rôle : équilibrage des duels) Remonter l'Élan pur (6 %) et calmer l'Endurance (79 %) sans faire revenir le one-shot ni casser le triangle.
**Fait** : Endurance 65 % (usure moins tranchée, frein des lames réduit), coups glissants ; essais coups glissants à seuil bas et charge d'élan (rejetés) ; Élan pur toujours ~5 %, Puissance tombée à 24 % : tension structurelle signalée à Louis.

## 2026-11-28 — Styles de duel comme en compétition
**Prompt optimisé** : (rôle : game designer des duels) Se renseigner sur la compétition de toupies (Beyblade) : styles attaque, défense, endurance, équilibre et leurs contres, les deux toupies touchées à l'impact ; recréer cette stratégie, adaptable en cours de partie par les achats ; Puissance = rotation + coups lourds, donc modérée.
**Fait** : recherche web (pas d'accès au Chrome de Louis depuis le cloud) ; Endurance = endurance seule, défense = Poids/Inertie (recul de l'attaquant, usure du poids), Attaque = vitesse + lames, Puissance = coups lourds (gain par niveau 0,15) ; triangle mesuré ; style de l'adversaire suivant au bilan ; docs/DUELS-STYLES.md.

## 2026-11-28 — Équilibrage des styles et Laser
**Prompt optimisé** : (rôle : game designer + agent d'idées) Équilibrer toutes les toupies (chaque plan de jeu peut gagner) ; agent pour imaginer de nouvelles stats, dont le laser de Louis (rayon depuis le lanceur qui suit la toupie, terrain miné) sans qu'il tue tous les cafards ; nouvelles pièces liées.
**Fait** : contres adoucis (renvoiDefense 0,12, usurePoids 0,4, lourd 0,2) ; agent → docs/IDEES-STATS.md (laser + 6 idées + 4 pièces) ; stat Laser (lignes éphémères, une touche par cible et par ligne, consomme de la rotation) + couronne épique « Prisme miroir » + skin ; build laser 63 % en duel ; série robots lancée.

## 2026-11-28 — Arc électrique (bobine Tesla) et laser aux rebonds
**Prompt optimisé** : (rôle : game designer / dev gameplay) Retirer Aimant à pièces, Onde sismique, Riposte, Colle ; garder l'Arc électrique façon bobine Tesla (la rotation charge, éclair à distance sur l'ennemi) ; refaire le laser : une ligne par rebond sur un mur, cassée par la première chose qui la traverse (qui prend les dégâts).
**Fait** : stat Arc électrique + âme épique Bobine Tesla (skin Tempête Néon) ; laser posé aux murs, une victime par ligne ; duel : laser 66 %, arc ~68 % ; vérifié en entraînement (ligne départ → mur).

## 2026-11-28 — Laser sans limite de lignes
**Prompt optimisé** : (rôle : équilibrage) Supprimer la limite du nombre de lignes de laser ; petits dégâts par ligne, car une toupie élan + terrain rebondissant en pose énormément.
**Fait** : limite retirée, dégâts par ligne 0,35 + 0,05/niv, duel 0,02 ; laser 50 % (neutre 21 %, rebond 79 %), laser+élan+rebond 58 % (rebond 84 %).

## 2026-11-28 — Skins par build, skins très rares, équilibrage, remise à zéro
**Prompt optimisé** : (rôle : dev UI/gameplay + équilibrage) Bobine Tesla = âme (déjà le cas) ; choisir les skins portés dans chaque build depuis l'atelier ; skins très rares dans les boîtes ; grosse phase d'équilibrage ; puis remettre le jeu à zéro pour tous (jeu vierge, tutoriel).
**Fait** : skins portés propres à chaque build (pastille ✨ sur chaque emplacement de l'atelier) ; 0,6 % par boîte ; série robots lancée.
- Suite : série 2×12 builds (Feu 4,0 … Puissance et Chance 8,0) → ajustements ; remise à zéro générale par EPOQUE (testée : ancienne sauvegarde effacée, tutoriel, réglages gardés ; tutoriel rejoué de bout en bout).

## 2026-11-28 — Simulation massive (Monte-Carlo)
**Prompt optimisé** : (rôle : équilibrage) Des centaines/milliers de joueurs simulés, très peu coûteux, aux toupies et lanceurs totalement aléatoires (pièces niveau 5), achats aléatoires tant qu'ils peuvent payer (sans relance, priorité, bannissement), parties accélérées en parallèle ; relever pièces, place, durée des duels (objectif 10-15 s) ; nerfer les trop forts, booster les trop faibles.
**Fait** : tests/monte-carlo.js (vraie physique, sans affichage, 8 joueurs/partie) + tests/monte-carlo-analyse.js ; 1000 parties lancées.
- Fait : 4 passes de 1000 parties (32 000 joueurs) : budget des pièces recalé (IMPACT), usure en duel et plafond par coup ; pièces 3,19-5,78 → 3,62-5,29 ; duels médiane 11 s.

## 2026-11-28 — Tutoriel v2, Tesla selon la rotation, laser selon la longueur
**Prompt optimisé** : (rôle : dev gameplay + UX) Tutoriel : récompense = 3 petits paquets, suite dans la boutique pour apprendre à les ouvrir, moins de texte et un indicateur qui montre où cliquer ; Tesla : cadence selon la vitesse de rotation (base, lancer parfait = 1 éclair / 3 s), dégâts = un coup de la toupie, sans propagation ; laser : dégâts proportionnels à la longueur ; pièces dédiées (déjà faites : Prisme miroir, Bobine Tesla).
**Fait** : tout, testé de bout en bout (tutoriel) et au simulateur (arc 41 %, laser 60 %).

## 2026-11-28 — Remise à zéro, tutoriel rejouable, niveaux grisés
**Prompt optimisé** : (rôle : dev) Remettre le jeu à zéro pour tester le tutoriel ; pouvoir relancer le tutoriel quand on veut, récompense une seule fois ; afficher les niveaux 1 à 5 sur chaque pièce, grisés tant qu'ils ne sont pas débloqués.
**Fait** : EPOQUE 2026-11-28b ; bouton 🎓 Tutoriel (accueil + Réglages) ; save.tutoRecompense ; cases de niveau 🔒. Testés (tutoriel 1re fois : 3 paquets ; rejoué : 0).

## 2026-11-28 — Duel sans attraction, bulle du tutoriel, aide des stats
**Prompt optimisé** : (rôle : dev gameplay/UX) Retirer le doigt du tutoriel pendant le duel ; aucune attraction entre toupies sauf Tourbillon/Agressivité ; la bulle du tutoriel ne doit plus bloquer l'Atelier ; un onglet des Réglages qui explique chaque stat sans ambiguïté.
**Fait** : pente du duel supprimée (attraction ressentie) + usure en duel relevée pour garder 10-15 s ; bulle sous le bandeau et traversable ; section d'aide des 25 stats. Vérifié PC + Pixel 7.
- 28/11 : 3e remise à zéro (EPOQUE 2026-11-28c) pour retester le tutoriel.

## 2026-11-29 — Bulle du tutoriel sur téléphone
**Prompt optimisé** : (rôle : dev UX mobile + agent testeur) Sur téléphone, les bulles du tutoriel cachent les boutons : les déplacer ou les rendre réductibles au toucher ; agent pour un avis et des captures.
**Fait** : agent (Pixel 7) → bulle forcée en bas cachait Relancer, Prêt (×2) et Ouvrir ; bulle désormais placée à l'opposé de la cible, réductible en pastille au toucher ; tutoriel complet revérifié sur PC et téléphone.

## 2026-11-29 — Remise à zéro (4e)
**Prompt optimisé** : remettre toutes les sauvegardes à zéro (EPOQUE) pour que Louis reteste le tutoriel complet, avec récompense et bulle corrigée sur téléphone ; publier.
**Fait** : EPOQUE → 2026-11-29a, versionné, publié.

## 2026-11-29 — Question : Glisse vs Élan
**Prompt optimisé** : expliquer simplement la différence entre les stats Glisse et Élan (d'après stats.js / aide-stats.js), sans modifier le jeu.
**Fait** : réponse explicative, aucun changement de code.

## 2026-11-29 — Explications des stats + critique, souffle, Tesla, prix des raretés
**Prompt optimisé** : (dev gameplay + rédaction) 1) lien « 📖 Explication des stats » dans l'atelier (PC + téléphone) ; 2) réécrire clairement Rebond (vitesse de DÉPLACEMENT vs rotation), Agressivité (pourquoi elle use), Arc (chiffre : tours par éclair) ; 3) Critique identique contre cafards et toupies, dégâts baissés ; 4) Second souffle dégressif (÷2 à chaque cafard / coup) ; 5) offres rares plus chères (Chance trop forte).
**Fait** : fenêtre d'aide ouverte depuis l'atelier ; critique ×2 partout, même chance ; souffle 6 %+2,5 %/niv au 1er cafard puis ÷2 (max 2×) ; Tesla = 1 éclair / 1800 tours ; prix rare ×1,3, épique ×1,6, légendaire ×2,2 ; textes Réglages/atelier réécrits ; Monte-Carlo 400 parties.

## 2026-11-29 — Équilibrage des pièces trop fortes / trop faibles
**Prompt optimisé** : (game designer équilibrage) ramener les pièces hors norme vers le neutre (place moyenne 4,5 sur 8), mesuré par Monte-Carlo (tests/monte-carlo.js, 800 parties par passe), sans casser la durée des duels (10-15 s).
**Fait** : IMPACT revu (endurance 1,8, lames 1,6, poids 1, équilibre 1, prime 1,4, chance 0,8) + `AJUST_PIECES` (facteur par pièce : bonus ×k, et malus ÷k si k > 1). 4 passes : écart 3,08–6,45 → 3,71–5,44 ; 13 pièces hors norme → 5.

## 2026-11-29 — Physique des pièces restées déséquilibrées
**Prompt optimisé** : (dev gameplay physique) corriger les règles physiques qui avantagent la base plume et la pointe diamant, et qui pénalisent la base en plomb, l'âme aimant et la couronne chaîne ; vérifier par Monte-Carlo (800 parties).
**Fait** : une toupie légère ne s'use plus moins vite en duel (`usureLeger` 0) ; usure des lourdes 0,4 → 0,25 ; usure due à l'Agressivité (`fougue`) 0,4 → 0,2 ; correctifs de pièces recalés. Résultat : de 3,66 à 5,22, 4 pièces légèrement hors norme (petite retouche finale), duels en 12,1 s.

## 2026-11-29 — Question : « usure » d'une toupie
**Prompt optimisé** : expliquer ce que signifie « usure » (perte de rotation spontanée en duel) et l'effet chiffré du poids avant / après la correction.
**Fait** : réponse explicative, aucun changement de code.

## 2026-11-29 — Question : sens de « s'user »
**Prompt optimisé** : clarifier en mots simples que « s'user » = ralentir sa rotation (pas abîmer la pièce).
**Fait** : réponse explicative.

## 2026-11-29 — Le poids ne joue plus sur le ralentissement + rééquilibrage
**Prompt optimisé** : (dev gameplay physique) supprimer tout effet du poids sur la perte de rotation spontanée en duel (plus lourde = plus de frottement mais plus d'inertie : ça s'égalise), corriger les textes, puis refaire l'équilibrage des pièces par Monte-Carlo.
**Fait** : usurePoids et usureLeger à 0, textes Poids corrigés ; 2 passes de 800 parties : pièces de 3,76 à 5,26, duels en 12,9 s ; petite retouche finale (noyau, crocs, cyclone).

## 2026-11-29 — Question : projections au choc, taille du terrain neutre, builds polyvalents
**Prompt optimisé** : (game designer physique) vérifier dans physics.js ce qui détermine la projection lors d'un choc (masse, vitesse, rotation) ; proposer une formule où la rotation compte aussi ; donner un avis sur un terrain neutre plus petit (plus de contacts) et sur des builds adaptés à chaque style. Pas de code tant que Louis teste.
**Fait** : constat (masse et vitesse : oui ; rotation : non) + proposition de formule et de réglages, en attente de son accord.

## 2026-11-29 — Question : la rotation et les dents doivent projeter plus loin
**Prompt optimisé** : confirmer que, physiquement, une toupie à dents qui tourne vite projette plus loin ce qu'elle frappe ; préciser que le jeu actuel ne le fait pas et compléter la formule proposée (rotation + lames/dents).
**Fait** : explication et formule complétée, en attente de son accord.

## 2026-11-29 — Projection liée aux dégâts, poids attaque + défense
**Prompt optimisé** : (dev gameplay physique) en duel, la projection d'une toupie frappée = dégâts du coup ÷ son poids (plafonnée). Le Poids n'est pas « défense contre la projection » : il sert en attaque (frappe plus fort, donc projette plus loin) ET en défense (se fait moins projeter). Textes corrigés, puis équilibrage par Monte-Carlo.
**Fait** : `CHOC.projection` 0,008, `projectionMax` 1,2 ; textes Poids (stats.js, aide-stats.js) ; simulation de 800 parties en cours.

## 2026-11-29 — Question : pourquoi « ÷ 20 g »
**Prompt optimisé** : expliquer le rôle du 20 g dans la formule de projection.
**Fait** : explication (simple unité de référence, sans effet sur le jeu).

## 2026-11-29 — Plateau 50 cm : annulé
**Prompt optimisé** : ne pas réduire le plateau des manches contre les cafards ; une réduction ne concernerait que les duels, et Louis doute de l’intérêt (ça déséquilibrerait le plateau neutre face aux autres terrains).
**Fait** : retour à 60 cm partout, simulation arrêtée, options proposées.

## 2026-11-29 — Bords rebondissants : conserver sans accélérer
**Prompt optimisé** : (dev gameplay) vérifier si les bords rebondissants accélèrent la toupie ; ils doivent conserver 100 % de la vitesse de déplacement et de la rotation, sans jamais accélérer (sinon vitesse sans limite). Textes à corriger.
**Fait** : confirmé (+35 % par bande jusqu’\à 1,9× la vitesse de lancer) → rebondBoost 1 ; textes du terrain, fiche atelier et aide Rebond corrigés.

## 2026-11-29 — Skins : niveau 5 + onglet Skins + bureaux à gagner
**Prompt optimisé** : (dev gameplay + UI) les skins ne doivent pas être disponibles dès le début : un skin se gagne seulement quand on obtient dans une boîte un DOUBLON d’\une pièce déjà au niveau 5, et c’st alors un skin aléatoire de cette pièce. Les bureaux aussi se gagnent (très rares). Ajouter un onglet Skins dans l’telier pour choisir le skin de chaque pièce (couronne, pointe…). Vérifier sur PC et téléphone.
**Fait** : chaque pièce a 8 skins, un par famille ; doublon au niveau 5 = skin aléatoire non possédé ; bureaux mythiques à 1 % par boîte (seul le bois au départ) ; onglet ✨ Skins (familles gagnées, 🔒 sinon, « niveau 5 requis ») ; collection : x/8 skins par pièce ; skins des bots 15 → 3 %. Testé sur PC et Pixel 7 sans erreur.

## 2026-11-29 — Parties privées multijoueurs (salon 2 à 8)
**Prompt optimisé** : (dev réseau + gameplay) créer une partie privée : un code, un salon d’attente où les joueurs arrivent (8 max), l’hôte lance ; option « compléter avec des bots » ; nombre impair → au moins 1 bot.
**Fait** : étude de l’existant (enligne.js, mode ami à 2) + cahier des charges docs/ROOM-MULTI.md ; réalisation proposée dans une nouvelle session (gros chantier).

## 2026-11-29 — Plateau neutre de duel un peu plus petit + salon du défi entre amis
**Prompt optimisé** : (dev gameplay + réseau) 1) réduire un peu le terrain neutre, en DUEL seulement (les cafards gardent 60 cm), après mesure des contacts ; 2) défi entre amis : quand l'ami entre le code, il rejoint le salon, et c'est l'hôte qui décide de lancer la partie (plus de démarrage automatique).
**Fait** : 300 duels simulés par taille : sans aucun contact 30 % (60 cm), 21 % (55 cm), 16 % (50 cm) → 55 cm pour le duel neutre (`ARENE_R_DUEL_NEUTRE`, plateau, rebord et rails mis à l'échelle ; `rayonArene()` dans config.js) ; bouton « ▶ Lancer la partie » pour l'hôte, message d'attente pour l'invité ; testé avec 2 onglets.

## 2026-11-29 — Vrai salon d'attente + Lance-toile
**Prompt optimisé** : (dev réseau + gameplay) 1) « Créer un défi » ouvre un SALON visible : liste des joueurs, code ; ceux qui entrent le code arrivent dans le salon ; seul l'hôte lance. 2) Nouvelle stat Lance-toile pour les toupies d'endurance qui tiennent le centre : comme la Tesla (la rotation fait la cadence), mais elle lance de petites toiles d'araignée posées au sol, des pièges qui ralentissent les toupies adverses qui passent dessus.
**Fait** : panneau salon (👑 hôte, 👤 joueurs, ⏳ attente, ▶ Lancer actif seulement quand quelqu'un est là, ✕ Quitter) ; bug corrigé : l'identifiant « salon » était déjà pris par le classement en partie. Lance-toile : 1 toile tous les 2400 tours, lancée vers l'ennemi le plus proche (25 cm), piège à usage unique (freine de 50 %, moins sur une toupie lourde, et coûte 3 % de rotation), englue les cafards ; nouvelle âme « Filière d'araignée » (bobine de soie + buse). Monte-Carlo : Filière 4,45, stat Toile 4,47 (neutre).

## 2026-11-29 — Nombre impair : un bot pour que personne ne soit sans adversaire
**Prompt optimisé** : dans les parties multijoueurs, à 3 joueurs (et tout nombre impair), ajouter un bot pour que chacun ait toujours un adversaire.
**Fait** : règle précisée dans docs/ROOM-MULTI.md (bot ajouté d’office si impair au lancement ; bot fantôme si les éliminations laissent un nombre impair).

## 2026-11-29 — Chantier : parties multijoueurs (salon de 2 à 8)
**Prompt optimisé** : (dev réseau + gameplay) réaliser docs/ROOM-MULTI.md : salon par code jusqu'à 8 joueurs, l'hôte lance ; option « compléter avec des bots » ; nombre impair → 1 bot d'office ; en partie, l'hôte arbitre (vies, éliminations, bots, paires de duels) ; fantôme si nombre impair de survivants ; déconnecté → bot.
**Fait** : src/multi.js (salon, arbitrage par l'hôte, paires, fantôme, bots, déconnexions, battements de cœur) ; enligne.js `ouvrirReseau` (une boîte aux lettres MQTT par joueur, et ?local) ; accroches dans match.js (attente avant duel, verdict envoyé à l'hôte, classement reçu) ; salon dans l'écran Défi (liste, composition, case bots, Lancer). Test à 3 onglets : 3 humains + 1 bot, 4 duels synchronisés, vies identiques partout, aucune erreur. Bug corrigé : les doublons de messages (envoyés 3 fois) d'un tour passé déclenchaient le tour suivant.

## 2026-11-29 — Multijoueur : joueur « déconnecté » après le 1er duel entre joueurs
**Prompt optimisé** : (dev réseau) en vraie partie (téléphones dans la même pièce), un joueur est déclaré déconnecté dès la fin du 1er duel entre joueurs, alors que personne n'a quitté. Trouver la cause et corriger.
**Fait** : cause = pendant un duel entre joueurs, 20 messages/s passaient par le relais public ; les battements de cœur vers l'hôte (qos 0) arrivaient en retard ou se perdaient, et l'hôte excluait le joueur au bout de 12 s. Correctifs : contrôle en qos 1 (livraison garantie), état du duel à 10/s, délais 25 s (45 s pendant les duels, 45 s côté invité), et un joueur cru parti qui donne signe de vie reprend sa toupie ; sécurité si le classement arrive avant la fin de son duel. Re-testé à 3 joueurs sans erreur.

## 2026-11-29 — Fin de partie multijoueur bloquée + retrait de l'Agressivité
**Prompt optimisé** : (dev gameplay) 1) à la fin d'une partie multijoueur, on doit pouvoir quitter ; 2) retirer complètement la stat Agressivité (impossible à équilibrer : la toupie poursuit et détruit tous les cafards).
**Fait** : écran de fin : le mode « ami » n'existait pas dans MODES, d'où le plantage (écran absent, bouton Quitter caché) → récompenses et écran d'une partie normale. Agressivité retirée des stats, de la boutique, des bots et des conseils ; pièces revues avec une logique mécanique : âme aimant (gros aimant en fer : Poids et Inertie), base aimantée (collée au plateau : Équilibre), âme de meute (Combo et Critique). Monte-Carlo de 800 parties puis recalage (âme aimant, pointes diamant, bille et foreuse, anneau d'inertie).

## 2026-11-29 — Trèfle doré nerfé, tirelire boostée, 3 toupies avec le Multi-lancer
**Prompt optimisé** : (game designer) affaiblir l'âme trèfle (trèfle doré), renforcer la base tirelire ; avec l'engrenage double + l'offre Multi-lancer, il faut bien 3 toupies (le jeu plafonnait à 2).
**Fait** : AJUST_PIECES : âme trèfle ×0,65, base tirelire ×1,5 ; plafond de toupies passé de 2 à 3 (stats.js) ; aide Multi-lancer mise à jour ; testé en jeu : 3 toupies lancées.

## 2026-11-29 — Engrenage double mythique + le gagnant ne peut pas quitter
**Prompt optimisé** : (dev gameplay) 1) engrenage double : rareté mythique, un seul niveau, non modifiable ; 2) en partie entre amis, le gagnant doit pouvoir quitter la partie.
**Fait** : pièces mythiques (`niveauMax`, `nivMaxPiece`, tirage à part à 1 % par boîte) ; niveaux et skins suivent le niveau max de la pièce. Gagnant : reproduit à 2 joueurs, les deux ont l'écran de fin et le bouton « Retour » (le blocage venait de l'ancienne version) ; filet de sécurité ajouté : bouton Quitter rendu si l'écran de fin échoue.

## 2026-11-29 — Cafards dorés : beaucoup trop d'argent
**Prompt optimisé** : (game designer économie) les cafards dorés (stat Trèfle 🍀) font gagner trop d'argent ; rééquilibrer la stat elle-même, pas seulement l'âme trèfle.
**Fait** : un doré rapporte ×1,5 au lieu de ×2 (le bonus se multipliait avec Prime, Combo et étape) ; proportion de dorés divisée par deux (10 niveaux : 13 % au lieu de 24 %) ; aide mise à jour.

## 2026-11-29 — Rotation du téléphone : boutons décalés
**Prompt optimisé** : (dev UI mobile) sur téléphone, passer de paysage à portrait (et inversement) décale les boutons et on ne peut plus appuyer ; l'interface doit se replacer après chaque rotation.
**Fait** : pas reproductible en émulation (le problème vient des navigateurs mobiles, qui annoncent la rotation avant d'avoir la nouvelle taille) → page clouée à l'écran (body fixed, 100dvh, plus de défilement ni de zoom résiduel) ; après une rotation, la page est remise en haut et les recadrages sont relancés à 80, 300, 700 et 1300 ms ; vérifié au menu, à l'atelier et en partie (portrait → paysage → portrait).

## 2026-11-29 — Plus aucune limite de stat
**Prompt optimisé** : (game designer) aucune stat ne doit avoir de limite ; en particulier, plus la toupie arrive vite, plus elle fait mal, sans plafond.
**Fait** : supprimés : vitesse d'impact max (0,9 m/s), coup max (50 % de la rotation adverse), projection max, seuil de chute max en duel, priorité de terrain max 10 ; Rebond, Précision et Équilibre passent en courbes sans plafond (elles se rapprochent de 100 % ou 95 %). Monte-Carlo de 800 parties : duels en 11,9 s, mais 30 % durent moins de 5 s (14 % avant) ; recalage de l'âme carapace, de la base trésor, de la couronne d'or et du ressort détente.

## 2026-11-29 — Bug : plus de boutique après la 1re manche (mode défi)
**Prompt optimisé** : (dev) en mode défi, après la première manche contre les cafards, la boutique n'apparaît plus ; trouver et corriger.
**Fait** : régression de ma modification précédente : un commentaire « sans limite » collé au milieu de la ligne de la Priorité de terrain avait désactivé son prix → plantage de la boutique pour tout joueur ayant un terrain de duel. Corrigé, puis testé : boutique, 4 offres et bouton Priorité affichés.

## 2026-11-29 — Recalage des pièces après le rééquilibrage des stats + blocage du solo
**Prompt optimisé** : (game designer) 1) les parties solo s'arrêtent après la 1re manche : vérifier ; 2) les stats ayant été rééquilibrées (dorés, plafonds, Agressivité), recaler les pièces qui donnaient ces bonus.
**Fait** : solo testé avec et sans terrain : la partie s'enchaîne (même cause que le bug de la boutique, déjà corrigé en ligne). Pièces recalées en 2 passes de 800 parties (pièces à argent, rebond, précision, critique renforcées ; base gyro et âme carapace affaiblies) : écart de 3,57 à 5,23, puis petite retouche finale.

## 2026-11-29 — Mode Mêlée (multijoueur, tous dans la même arène)
**Prompt optimisé** : (dev réseau + gameplay) nouveau mode de partie privée, « Mêlée » : même salon par code, mais JAMAIS de bots ; à chaque combat, tous les joueurs encore en vie lancent en même temps dans la même arène, chacun depuis sa part du bord (360° / nombre de joueurs : 120° à 3, 90° à 4…).
**Fait** : choix du mode dans le salon (⚔️ Duels / 🌪️ Mêlée, réservé à l'hôte) ; arbitre de la physique = l'hôte, ou le 1er survivant ; chacun se voit en bas (repère tourné), rail = sa part du bord ; la moitié qui tombe la première perd ses vies (comme en duel) ; lanceurs en retard lancés d'office ; filet de sécurité de 70 s. Correctif du salon : panneau défilant (le bouton Lancer sortait de l'écran). Test à 3 onglets : 2 mêlées, vies synchronisées, aucune erreur.

## 2026-11-29 — Dégressivité par achat + vérification de la fin des mêlées à 3
**Prompt optimisé** : (game designer + dev) 1) la dégressivité doit être PAR ACHAT (le 3e niveau d'Inertie acheté compte un peu moins que les 2 premiers), pas sur le total ; 2) vérifier qu'une mêlée à 3 ne se termine que quand il ne reste plus qu'un survivant.
**Fait** : achatsDegressifs (effet = ln(1 + 0,06 n) / 0,06 : 1er niveau 0,97, 3e 0,87, 10e 0,64…) ; plus de dégressivité sur le total ; pièces non concernées ; explication ajoutée. Mêlée : trace de l'arbitre sur 2 mêlées → les chutes à 12,5 s puis 15,5 s, fin à 15,8 s avec 1 survivant : la règle est respectée. Cause probable du ressenti : 2 toupies qui se percutent tombent presque ensemble (plus de plafond de dégâts), il ne reste alors que la 3e.

## 2026-11-29 — Cafards dorés et Combo : additionner, ne plus multiplier
**Prompt optimisé** : (game designer économie) vérifier si les bonus du Combo et des cafards dorés se multiplient ; si oui, les additionner, puis renforcer un peu les deux stats (le jeu est équilibré, environ 2000 💰 en fin de partie est jouable, mais ceux qui ne prennent ni Doré ni Combo au début n'arrivent pas à suivre).
**Fait** : confirmé : multiplication (doré ×1,5 × combo) → addition : gain = base × (1 + bonus doré + bonus combo) ; doré +50 % → +80 % ; dorés un peu plus fréquents (10 niveaux : 16 %) ; bonus de combo par cafard +5 %/+3 % par niveau → +6 %/+3,5 % ; même règle pour les bots ; aides mises à jour.

## 2026-11-29 — Combats plus épiques (fin de partie : one-shot mutuels → égalités)
**Prompt optimisé** : (game designer combat + agent critique) en fin de partie, deux toupies très chargées en attaque et en poids s'éliminent en un contact (égalité, pas de jeu) ; rendre les combats épiques, que les toupies encaissent plusieurs coups, sans plafond ; agent critique : faut-il une stat Défense ?
**Fait** : avis de l'agent : pas de stat Défense (doublon de l'Inertie) ; le vrai problème est l'asymétrie (attaque multiplicative : Lames au carré, vitesse linéaire ; défense : Inertie en racine). Appliqué sans plafond : Inertie à plein effet, Lames ^0,5, vitesse d'impact en racine au-delà de 1 m/s, blindage (une toupie lourde encaisse mieux : ×(20 g / masse)^0,7), coups énormes adoucis en logarithme au-delà de 15 % de rotation. Mesures en fin de partie (toupies d'attaque) : coups fatals au 1er contact 63 % → ~40 %, égalités 13 % → 5 % ; Monte-Carlo de 800 parties : duels de moins de 5 s 30 % → 17 %, moyenne 13,7 s ; pièces Lames et trèfle renforcées, base gyro affaiblie. Piste restante : légère cuvette (pente vers le centre) = plus d'échanges, à valider par Louis.

## 2026-11-29 — Fin de partie : des coups à 300 % (précision de Louis)
**Prompt optimisé** : pas de cuvette (on laisse l'arène comme avant) ; le problème : en fin de partie, chaque coup retire environ 300 % de rotation, donc mort instantanée ; il faut que les toupies encaissent plusieurs coups.
**Fait** : mesure sur des toupies d'attaque de fin de partie : avant, plus gros coup 484 % (1 coup sur 10 au-delà de 99 %) ; avec les correctifs publiés + coupDoux 0,1 : plus gros coup 46 % (1 sur 10 au-delà de 24 %) → il faut toujours au moins 2 coups pour faire tomber une toupie pleine. Pas de cuvette.

## 2026-11-29 — Engrenage double + ressort à double détente : trop fort ?
**Prompt optimisé** : (game designer) tester le combo engrenage double + ressort à double détente (niveau max) ; une toupie à argent tue quand même grâce à l'Élan, avec 2 toupies : nerfer l'un ou l'autre selon les mesures.
**Fait** : 200 duels et 200 lancers par build : combo 71 % de victoires et 3,6 cafards par lancer ; engrenage double seul 67 % et 3,0 ; ressort à double détente seul 40 % et 1,9 (pas de nerf) ; standard 44 % et 1,9. Bug trouvé : au chrono, la rotation des toupies d'un camp s'additionnait (2 toupies = victoire) → on compare la meilleure toupie (duel et mêlée). Nerf de l'engrenage double : chaque toupie frappe ×0,45 (la force du lanceur se partage) → 57-62 % de victoires et 1,8-2,0 cafards par lancer.

## 2026-11-30 — Explication des calculs (dégâts, projection, chute, argent…)
**Prompt optimisé** : (game designer + rédaction) ajouter dans « 📖 Explication des stats » comment le jeu calcule les dégâts (cafards, toupies), la projection, la chute, le verdict d'un duel, l'argent et les achats, à partir du vrai code, lisible sur téléphone.
**Fait** : section « 🧮 Comment le jeu calcule tout » (AIDE_CALCULS, aide-stats.js) visible dans Réglages et dans la fenêtre de l'atelier, avec formules et exemples chiffrés. Deux plafonds oubliés supprimés au passage (dégâts contre les cafards : Élan ×2,1 max et Poids ×1,5 max).

## 2026-11-30 — Toupies tank + force d'impact = vitesse × poids
**Prompt optimisé** : (game designer combat) 1) permettre de vraies toupies TANK (lancées doucement, immobiles, lourdes, endurantes) qui encaissent sans faire beaucoup de dégâts ; moins de poids dans les dégâts infligés ; 2) formule : force d'impact = (vitesse de DÉPLACEMENT × poids), puis × Lames × le reste ; une toupie lourde mais lente ne fait pas plus mal qu'une légère lente ; la vitesse de ROTATION ne change pas les dégâts.
**Fait** : duel : perte = rotation de la cible × (1 % + 26 % × vitesse × poids ÷ 20 g) × Lames × Inertie × blindage (20 g ÷ masse de la cible) × Endurance de la cible (amortit, percée par les Lames) × critique ; plus de facteur de rotation ni de rapport des masses. Cafards : 2,6 × Lames × (1 + 0,45 × vitesse × poids). Tests : tank contre attaque 73-83 % de victoires ; Monte-Carlo de 800 parties → recalage (dégâts d'impact 0,26, protection par l'Endurance 0,3, 7 pièces). Explications mises à jour (Poids, Élan, Puissance, Endurance, calculs).

## 2026-11-30 — Question : blindage, 1 % et 26 % de la formule
**Prompt optimisé** : expliquer simplement le « blindage de la cible » et les nombres 1 % et 26 % de la formule de dégâts.
**Fait** : explication avec exemples chiffrés.

## 2026-11-30 — Grand équilibrage par styles + tableau Excel
**Prompt optimisé** : (game designer + analyste) construire un tableau Excel des affrontements : 10 styles de toupie très différents (attaque lourde, rapide légère, tank, endurance, Tesla, toile, feu, laser, critique, équilibrée), stats de COMBAT seulement (pas d'argent ni de lancer parfait) ; calculer les dégâts et le nombre de coups selon toutes les stats ; vérifier que chaque style peut gagner et que les contacts dépendent du style (2 attaques se touchent peu, un tank encaisse plusieurs coups) ; rééquilibrer en conséquence.
**Fait** : matrice de duels (tests de matrice, vraie physique) : départ très déséquilibré (3 % à 75 % de victoires). Bugs trouvés et corrigés : recul calculé sur le coup brut (les attaquants se tuaient au premier contact) ; critique annulé par l'adoucissement ; Inertie et Endurance écrasées par l'adoucissement (appliquées maintenant sur le coup réel) ; malus d'Équilibre trop punitif. Réglages : recul 0,1, renvoi 0,06, Inertie ^0,8, Endurance 0,25, frein des lames 0,02, Tesla 0,018, Laser 0,017. Résultat : tous les styles entre 32 et 51 % avec de vrais contres ; un tank encaisse 4 ou 5 coups d'attaque, deux attaques se règlent en 1 ou 2 coups. Livré : docs/equilibrage-combats.xlsx (Réglages modifiables, Calculateur coup par coup, Styles, Coups (calcul) en formules, Victoires, Coups reçus et Durée simulés).

## 2026-11-30 — Zone PARFAIT aléatoire, +25 % de Puissance et d'Élan
**Prompt optimisé** : (dev gameplay lanceur) la zone PARFAIT de la jauge est placée au hasard à chaque lancer ; un lancer dedans donne +25 % de Puissance (rotation) et +25 % d'Élan (vitesse) ; plus on est loin de la zone, moins le lancer est puissant ; attention à l'équilibrage.
**Fait** : launcher.js : `nouvelleZone()` à chaque début de visée, `puissanceJauge()` (dans la zone : ×1,25 ; dehors : 1 − 1,3 × distance au bord, au moins 35 %) ; physique : un PARFAIT donne +25 % de vitesse et de rotation ; bots : PARFAIT ×1,25 ; Précision réévaluée dans l'équilibrage des pièces (IMPACT 0,3 → 0,6) ; zone dessinée au-dessus du remplissage ; aide de la Précision mise à jour. Testé sur PC et téléphone.

## 2026-11-30 — Boîtes en stock + missions journalières, hebdomadaires, mensuelles
**Prompt optimisé** : (dev méta-progression) 1) pouvoir acheter des boîtes mystère sans les ouvrir tout de suite (les accumuler) ; 2) missions du jour, de la semaine et du mois, avec des récompenses intéressantes et proportionnelles à l'effort ; lisible sur PC et téléphone.
**Fait** : boutique : bouton « 📥 Acheter et garder » (les boîtes vont au stock ; « 📦 Ouvrir » pour les ouvrir quand on veut). src/missions.js : 3 missions par période, les mêmes pour tout le monde (tirées depuis la date), renouvelées seules ; 10 types d'objectifs (parties, top 4, victoires, duels, cafards, dorés, PARFAIT, achats, boîtes, parties entre amis) ; récompenses : jour 40-100 🔩, semaine 200-400 🔩 + 1-2 📦, mois 1000-1500 🔩 + 4-6 📦. Écran « 📋 Missions » (bouton du menu, pastille rouge = récompenses à réclamer). Testé sur PC et Pixel 7.

## 2026-11-30 — Missions du jour fixes
**Prompt optimisé** : missions journalières fixes : 1) se connecter ; 2) finir dans le top 3 d'une partie → récompense : une pièce de toupie ; 3) gagner 1000 d'or en partie.
**Fait** : FIXES.jour dans src/missions.js (connexion 50 🔩, top 3 → une pièce de toupie tirée comme dans une boîte parmi base/couronne/pointe/âme, 1000 d'or → 100 🔩) ; l'or compte les 💰 des cafards et les revenus de fin de manche ; semaine et mois restent tirés au sort. Testé : la pièce arrive dans la collection.

## 2026-11-30 — Points de vie en % (remplacent les vies)
**Prompt optimisé** : (dev gameplay) Remplacer les vies par des PV. Un duel perdu coûte le % de rotation qui reste aux toupies du gagnant (les % s'additionnent s'il a plusieurs toupies), ×2 dès l'étape 6, égalité = 5 PV chacun. Calculer le total de PV d'après le % moyen restant (simulation), pour des parties de durée proche de l'ancienne et plus courtes pour qui surinvestit dans l'économie de cafards.
**Fait** : simulation 240 parties × 4 totaux (% restant moyen au gagnant 41 %, médiane 39 %). 150 PV donnent 9,8 étapes par partie (ancien système 10,1, 200 PV 11,6, 300 PV 15,4) et la place moyenne des joueurs « économie » passe de 6,3 à 7,0. Total retenu : 150 PV, minimum 5 PV par défaite. Solo, bots, ami, salon et mêlée ; HUD, aide et tutoriel. Idée notée : pièces qui donnent des PV de départ.

## 2026-11-30 — Pièces de PV de départ + question sur les intérêts
**Prompt optimisé** : (dev gameplay et artiste 3D) Ajouter des pièces de toupie qui donnent plus de PV au départ de la partie, avec une forme 3D cohérente (règle 5) et un malus. Expliquer aussi le fonctionnement de la Tirelire (intérêts).
**Fait** :
- Nouvelle stat « Vitalité » : 3 PV par niveau ; pas en boutique, seulement par des pièces.
- Âme cœur (rare) : +6 à +17 PV, malus Lames.
- Base cœur de réserve (épique) : 4 hublots en cœur, +11 à +32 PV, malus Élan et Glisse.
- PV de départ calculés par `pvDepart` en solo, avec les bots, entre amis et en salon ; le HUD affiche le maximum du joueur.
- Simulation de 400 parties : place moyenne de l'âme 4,42 (moyenne 4,50) ; base trop faible (4,99), d'où l'ajustement ×1,3.
- Intérêts expliqués à Louis.

## 2026-11-30 — Tirelire plus forte, sans plafond
**Prompt optimisé** : (game designer et équilibrage) La Tirelire est trop faible. Supprimer le plafond d'intérêts et augmenter ce que rapporte chaque tranche de 5 💰, sans rendre la stat trop forte.
**Fait** :
- Sans Tirelire : rien ne change (1 💰 par tranche de 5, 3 💰 max).
- Dès le niveau 1 : plus de plafond, et ×(1 + 0,25·niveau) par tranche.
- Au-delà de 3 tranches, chaque tranche rapporte un peu moins (3 + 3·ln(1 + (T−3)/3)) pour éviter l'emballement des intérêts composés.
- Exemple : 50 💰 gardés au niveau 3 donnent 11 💰 (6 avant) ; 100 💰 donnent 15.
- Fonction commune `interets()` (stats.js), utilisée par le joueur, les bots et la simulation ; textes de la boutique et de l'aide mis à jour.

## 2026-11-30 — Bug des dégâts en PV, mort subite, Rebond sur trampoline
**Prompts optimisés** :
1. (débogage) À ma défaite, il restait 3 % à la toupie adverse mais j'ai perdu 24 PV : corriger le calcul.
2. (débogage) L'écran de victoire s'affiche alors que les toupies tournent encore : corriger.
3. (question) Avoir du Rebond est-il utile sur un terrain à bords trampoline ?

**Fait** :
1. Cause : la jauge affiche le % au-dessus du seuil de chute, alors que les dégâts utilisaient la rotation brute (≈ 27 % pour 3 % affichés). Les dégâts utilisent maintenant le % affiché (`restePct`). Le % moyen restant au gagnant passe à 20 %. Nouvelle simulation de 240 parties pour chaque total testé : 50 PV donnent 10,1 étapes par partie, comme l'ancien système (la place des joueurs « économie » est de 7,2). Total ramené de 150 à 50 PV ; Vitalité à 1 PV par niveau.
2. Cause : 21 % des duels finissaient au chrono de 25 s avec les deux toupies debout, avec un message faux. Ajout d'une mort subite : après 25 s, la rotation chute de plus en plus vite jusqu'à une vraie chute, avec un filet de sécurité de 10 s (duel et mêlée). Message de verdict corrigé.
3. Non : sur le trampoline (et sur les bords collants), la stat Rebond est ignorée. Pistes proposées à Louis.

## 2026-11-30 — Rôle de la stat Rebond selon les bords
**Prompt optimisé** : (dev gameplay et physique) Redéfinir les bords :
- la stat Rebond conserve la vitesse de rotation au contact des bords ;
- les bords trampoline ne conservent que la vitesse de déplacement ;
- les bords collants font tout perdre fortement, mais le Rebond limite cette perte.

**Fait** (physics.js `mur()`) :
- Trampoline : vitesse gardée à 100 %, rotation −1,5 % par contact (−0,25 % avec Rebond niveau 15).
- Collant : vitesse gardée 15 % → 50 %, rotation −4 % → −1 % selon le Rebond.
- Bord normal : inchangé.
- Textes des terrains, de la stat et de la fiche des bords mis à jour.

## 2026-11-30 — PV = points de % au-dessus du seuil, animation de fin de duel
**Prompts optimisés** :
1. (gameplay) Un % de rotation restant = 1 PV : une toupie qui tombe à 24 % et en a 30 % affiche 6 % et inflige 6 PV.
2. (UI et animation) En fin de duel, zoomer sur le % de la (des) toupie(s) gagnante(s), puis montrer ce % retiré des PV du perdant.

**Fait** :
1. La jauge et les dégâts sont en points de % (`restePct`). Recalibrage sur 240 parties : 40 PV donnent 9,9 étapes par partie. Vitalité ramenée à 0,8 PV par niveau.
2. `animerPV` (main.js) : la caméra fait un gros plan sur le gagnant, le % grossit au-dessus de la toupie, devient « 💔 −X PV » et vole vers tes cœurs (ou vers la ligne de l'adversaire dans le classement), qui tremblent. Verdict prolongé à 3,2 s. Testé sur PC et Pixel 7, sans erreur.

## 2026-11-30 — Pause à la fin du duel
**Prompt optimisé** : (dev gameplay) Dès qu'une toupie tombe et que le duel est tranché, figer l'écran (plus de physique), puis zoomer sur la toupie gagnante, transformer son % restant en dégâts et les infliger au perdant. Le % ne doit plus descendre pendant l'animation.

**Fait** : `majPartie` ne fait plus avancer la physique d'un duel tranché (`partie.resultat`). Test : % du gagnant 1,96 au verdict, 1,96 une seconde après, dégâts calculés sur 1,96.

## 2026-11-30 — Fin de duel : la perdante finit sa chute, le gagnant reste figé
**Prompt optimisé** : (dev gameplay) Laisser la toupie perdante finir sa chute, mais le % de la toupie gagnante ne doit plus descendre après le verdict.
**Fait** : la physique continue, mais la rotation des toupies encore debout est figée au verdict (`rotFigee`), aussi pendant le bilan. Test : chute complète de la perdante, % du gagnant identique 1 s après (34,56 → 34,56), dégâts au même %.

## 2026-11-30 — Fin de duel revue par des agents critiques
**Prompt optimisé** : (dev gameplay et direction d'animation) L'image ne se figeait pas. Faire relire la fin de duel par des agents critiques à qui l'on explique l'intention (figer, zoomer sur le gagnant, son % devient des PV infligés au perdant), puis appliquer leurs retours pour une animation la plus claire et satisfaisante possible.

**Fait** :
- Deux agents (Sonnet) : un relecteur de code (7 bugs) et un directeur d'animation (captures et 9 priorités).
- Gel réel : drapeau `t.fige` dans physics.js. Plus de déplacement, de rotation ni de perte de % (feu, laser, chocs) ; la perdante finit sa chute.
- % arrondi à l'entier : somme des barres = total = PV.
- Invité ami et mêlée : bon %, bon gel.
- Bandeau de verdict en haut, plus petit, retiré à 1 s ; plus de ralenti.
- Une seule grande étiquette au centre : compteur 0 → X %, détail « 6 % + 5 % », « ×2 », « minimum 5 ».
- Conversion en « 💔 −X PV » avec flash à 1 s, vol de 0,45 s vers les cœurs (ou la ligne de l'adversaire, sinon un badge à droite), impact avec secousse, son et cœurs agrandis.
- Égalité : deux « −5 PV » vers les deux joueurs. Zoom rapide et centré.
- Timers annulés si l'on quitte la partie. Vérifié sur PC et Pixel 7.

## 2026-11-30 — Dégâts appliqués dans le tableau, animation plus longue, 100 PV
**Prompt optimisé** : (dev UI et gameplay)
- Bug : le badge de l'adversaire restait affiché toute la partie.
- Les dégâts doivent s'appliquer directement dans le tableau des joueurs et de leurs PV.
- Rallonger l'animation (addition des % de 2 toupies, puis dégâts) pour qu'on comprenne.
- Commencer à 100 PV.

**Fait** :
- Badge supprimé ; le tableau s'affiche pendant l'animation, aussi sur téléphone, au centre.
- « −X PV » vole vers la ligne du perdant, dont les PV descendent.
- Nouvelle chronologie (≈ 4,8 s, `PARTIE.dureeFinDuel` 5,6 s) : compteur du %, ou « 6 % + 5 % » puis « = 11 % » ; conversion avec le calcul (×2, minimum) ; vol ; impact.
- 100 PV ; Vitalité à 2 PV par niveau.
- Simulation : 14,7 étapes par partie (9,9 avec 40 PV), signalé à Louis.

## 2026-11-30 — La stat Rebond conserve la ROTATION aux bords
**Prompt optimisé** : (dev gameplay) La stat Rebond doit conserver la vitesse de rotation contre les murs (elle affichait encore « % de vitesse de déplacement gardée »).
**Fait** :
- Rebond = moins de rotation perdue par choc contre un bord : −1,5 % sans Rebond, −0,82 % au niveau 5, −0,25 % au niveau 15.
- Vitesse de déplacement au bord normal fixée à 60 % pour tous (`BORDS.neutreVitesse`).
- Trampoline et collant inchangés.
- Textes de la boutique, de l'aide et des bords mis à jour.

## 2026-11-30 — Grande phase d'équilibrage (A à Z)
**Prompt optimisé** : (game designer et équilibrage) Rééquilibrer toutes les stats modifiées :
- PV en % (100 PV) ;
- Rebond = rotation protégée aux bords, avec des chocs plus coûteux (3 %) ;
- Tirelire sans plafond, Vitalité, mort subite.

Méthode : matrice des styles, milliers de parties simulées, corrections pièce par pièce et stat par stat, puis tableau Excel régénéré.

**Fait** (4 passes : 1000 + 800 + 600 + 800 parties, plus 4 matrices de 11 styles × 40 duels par case) :
- Bords : 3 % de rotation perdue par choc, protection du Rebond au carré (−0,9 % au niveau 5).
- Duels : toile (frein 0,35, rotation 0,016), feu 0,005, laser 0,021, arc 0,015.
- Prix : Tornade ×1,8, Feu/Souffle/Arc ×1,4, Endurance ×1,25 ; bug corrigé : prix Prime/Chance commentés.
- Pièces : lames 1,5, rouille 0,75, plume 0,5, cyclone 0,5, prisme 1,3, chaîne 1,55, crayon 1,7, plomb 1,45, cœur 1,5, matelas 2,7, souple 1,45.
- Résultat : toutes les pièces entre 3,8 et 5,3 de place moyenne (contre 2,9 → 5,3 avant) ; styles entre 33 et 60 % de victoires.
- 16,6 étapes par partie avec 100 PV.
- docs/equilibrage-combats.xlsx régénéré (11 styles, dont Rebond).

## 2026-11-30 — Missions : récompenses beaucoup plus lentes
**Prompt optimisé** : (game designer et monétisation) Réduire fortement les récompenses des missions : à terme, le jeu vend des boîtes (achat intégré), donc la progression gratuite doit être lente mais agréable.
- Jour : top 3 → 20 🔩, 1000 d'or → 20 🔩 ; toutes les missions du jour → 1 pièce de toupie.
- Semaine : 60 🔩 par mission.
- Mois : tout le mois → une boîte de 5 pièces, au maximum.

**Fait** (missions.js et main.js) :
- Jour : connexion 10 / top 3 20 / or 20 🔩, plus le bonus « toutes les missions du jour » (1 pièce).
- Semaine : 60 🔩 par mission, plus de boîtes.
- Mois : missions sans récompense propre (« compte pour le bonus ») ; bonus « tout le mois » = 5 pièces.
- Carte de bonus avec barre et bouton Réclamer ; badge mis à jour. Vérifié sur PC et Pixel 7.
- Joueur très assidu : environ 1 500 🔩 + 30 pièces par mois via le jour, 720 🔩 via la semaine, 5 pièces via le mois (avant : plus de 10 000 🔩 et des dizaines de boîtes).

## 2026-11-30 — Fin de partie : 80 🔩 au maximum
**Prompt optimisé** : (économie) Limiter le gain de fin de partie à 80 🔩 au maximum.
**Fait** (progression.js) :
- Écrous par place : 80/60/45/35/25/20/15/10 (avant : 100 → 20).
- Plus de boîte pour la 1re place.
- XP par niveau ×2 : la boîte offerte à chaque niveau arrive deux fois moins souvent.

## 2026-11-30 — Bobine Tesla : éclair = force de la toupie à l'instant T ; calcul rareté / prix
**Prompt optimisé** :
1. (dev gameplay) Les dégâts de l'éclair doivent dépendre de la force de la toupie au moment du tir. Une toupie lourde génère plus d'électricité, une toupie rapide aussi (plus de frottement). Recalibrer pour qu'en moyenne les dégâts restent les mêmes, toutes stats comprises.
2. (question) Ressortir le calcul de l'efficacité des bonus selon leur rareté, comparé à leur prix.

**Fait** :
1. `forceElectrique` (physics.js) = (base + parImpact × vitesse^0,5 × poids/20) × partage, ÷ force moyenne au tir. Moyennes mesurées sur 120 parties (4 800 éclairs en duel : 0,109 ; 26 600 sur cafards : 0,073). Matrice : la Bobine Tesla (style lent, au centre) passe de 51 à 40 % de victoires. Aide mise à jour.
2. Tableau rareté / prix / efficacité donné à Louis (réponse).

## 2026-11-30 — Rebond : aussi de la vitesse de déplacement, léger gain au trampoline
**Prompt optimisé** : (dev gameplay) Le Rebond doit aussi réduire la perte de vitesse de DÉPLACEMENT contre un mur normal (en plus de la rotation), donner un très léger gain de vitesse sur les bords trampoline, et réduire encore la perte sur les bords collants.

**Fait** :
- Bord normal : vitesse gardée = stat Rebond (60 % → vers 100 %).
- Trampoline : jusqu'à +5 % de vitesse par bande, jamais plus vite que le lancer.
- Collant : 15 % → jusqu'à 75 % de vitesse gardée, perte de rotation jusqu'à ÷6,7.
- Bug corrigé : un malus de Rebond, mis au carré, faisait exploser la perte au bord ; il est maintenant linéaire.
- Choc contre un bord ramené à 2 % (3 % écrasait les styles mobiles) ; toile un peu affaiblie.
- Matrice : styles entre 29 et 61 %. Les styles d'attaque et Rebond restent faibles en duel ; chantier à reprendre.

## 2026-11-30 — Toile, laser, Tesla : visuels et logique ; Tirelire ; équilibrage
**Prompts optimisés** :
1. (dev gameplay et artiste FX) Distinguer visuellement mes toiles de celles de l'adversaire (les miennes ne me ralentissent pas). La taille de la toile suit la force de la toupie, comme la Tesla. Améliorer fortement les visuels du laser, de la Tesla et de la toile (jet de toile, effet quand on roule dessus). Puis gros équilibrage, Tirelire encore un peu faible.
2. (correction) Chaque stat ne compte qu'une fois : vitesse de rotation et de déplacement → CADENCE des éclairs et des toiles ; poids, Lames, Arc → FORCE et taille. Confirmer que les éclairs ralentissent avec la toupie.

**Fait** :
- Nouveau module `src/pouvoirsFx.js` :
  - toile en texture (rayons + spirale, contour sombre), bleue (moi), rouge (adversaire), grise (araignée) ;
  - jet de soie en cloche, déploiement, frémissement, capture animée ;
  - laser en faisceau qui se tend, pulse et éclate ;
  - éclair en zigzag avec ramifications, scintillant, avec lueurs.
- Cadence = rotation × frottement (0,5 + 0,5·v/0,244, plafond ×2) ; force = poids/1,72 (mesuré sur 24 800 éclairs) ; taille de la toile = √(poids).
- Tirelire : +35 % par niveau et par tranche, rendement décroissant au-delà de 20 💰.
- Équilibrage (800 + 600 parties, 3 matrices à 50-60 duels par case) :
  - Tornade (prix ×2,2, duel 0,4), Chance ×1,2 ;
  - recul 0,04, crit en duel ×2,4, laser 0,018 ;
  - couronne dentée 1,4, ressort matelas 3,2.
- Résultat : pièces entre 3,78 et 5,32, styles entre 31 et 56 %. Excel régénéré.

## 2026-11-30 — Rééquilibrage des duels : Attaque lourde, Critique, Rebond
**Prompt optimisé** : (équilibrage) Remonter l'Attaque lourde (31 %), le Critique (34 %) et le Rebond (32 %) en duel, sans casser les autres styles.
**Fait** :
- Cause trouvée : les toupies d'attaque s'usaient toutes seules (usure 0,32 contre 0,06 pour l'Endurance, à cause des malus d'Endurance des pièces d'attaque). L'Attaque lourde gagnait 0 % contre la Défense.
- Réglages : `usureTassee` 0,25 → 0,55 (en duel, les usures extrêmes se rapprochent de la moyenne) ; crit en duel ×3 ; laser 0,012, arc 0,013.
- Pièces : foreuse 1,2, couronne à lames 1,35, ressort matelas 3,8.
- Essais écartés : vitesse d'impact 0,65, rebond élastique entre toupies (`rebondStat`, laissé à 0).
- Matrice (50 duels par case) : tous les styles entre 37 et 55 % (avant : 31 à 56). Contrôle sur 600 parties : 16,1 étapes. Excel régénéré.

## 2026-12-01 — Bug d'affichage des toiles (vidéo de Louis)
**Prompt optimisé** : (dev graphismes Three.js) Analyser la vidéo de Louis et corriger les erreurs d'affichage des toiles.
**Fait** : sur la vidéo, les toiles étaient coupées en arc par les taches et ombres du sol, qui étaient dessinées après elles (transparence sans écriture de profondeur). Correctif : toiles en `renderOrder` 5, jet, laser et éclairs en 6. Le jet de soie part en cloche plus basse avec une boule plus petite (avant, de grosses boules blanches flottaient loin de leur trajectoire). Vérifié sur Pixel 7 avec des taches sous les toiles.

## 2026-12-01 — Question : « 🛡️ Bloqué » sur un choc
**Prompt optimisé** : (game designer) Expliquer le message « 🛡️ Bloqué » apparu sur un contact entre toupies.
**Fait** : réponse donnée : il s'agit du pouvoir passif de l'Âme carapace (légendaire). Le 1er gros choc reçu en duel (plus de 4 % de rotation) est annulé, une fois par duel.

## 2026-12-01 — Stat Blocage (en %)
**Prompt optimisé** : (game designer et équilibrage) Le blocage de l'Âme carapace (1er gros choc annulé) est une bonne idée mais trop fort. Le transformer en stat « Blocage » en % de coups bloqués, l'ajouter à des pièces de toupie et aux améliorations achetables en partie, et garder l'équilibre.

**Fait** :
- Stat Blocage 🛡️ : chance d'annuler un choc reçu en duel, 0,6·(1 − e^(−0,12·niv)) : 13 % au niveau 2, 27 % au niveau 5, 42 % au niveau 10, maximum 60 %. Elle ne bloque pas les pouvoirs.
- Achetable en boutique (prix des pouvoirs spéciaux) ; les bots peuvent la prendre.
- Pièces : Âme carapace (blocage 5, remplace le passif), Couronne bouclier (+2), nouvelle Base à écailles (épique, lourde : blocage 4, poids 2, élan −3, glisse −2).
- Matrice (12 styles) : le style Blocage est un contre (bat l'Attaque lourde à 82 %, le Critique à 88 %) mais perd contre les pouvoirs et l'Endurance (25 % au total).
- Ajustements : Tornade ×2,6, laser 0,01, arc 0,011, Base à écailles 1,4, Âme meute 1,3.
- Excel régénéré.

## 2026-12-01 — Question : la Couronne bouclier a-t-elle remplacé quelque chose ?
**Prompt optimisé** : (équilibrage) Dire si une pièce a été remplacée par la Couronne bouclier.
**Fait** : réponse donnée. Rien n'a été remplacé : la pièce existait déjà et a reçu +2 Blocage. La compensation automatique bonus/malus a réduit Inertie et Diamètre d'environ 10 % et augmenté ses malus (Lames −7,2 → −9, Élan −4,3 → −5,4 au niveau 5).

## 2026-12-01 — Couronne galet (ancienne Couronne bouclier)
**Prompt optimisé** : (game designer) Recréer, sous un autre nom, une pièce avec les stats d'avant de la Couronne bouclier. Faire de même pour la base si la Base à écailles en avait remplacé une.
**Fait** : nouvelle Couronne galet (rare, forme lisse et épaisse) : Inertie 6, Diamètre 2, Lames −5, Élan −3, soit exactement l'ancien profil. Aucune base n'avait été remplacée (la Base à écailles est une pièce en plus) : rien à recréer.

## 2026-12-01 — Pièces à malus d'économie ; recherche netcode pour le JcJ
**Prompts optimisés** :
1. (cofondateur et game designer) Créer des pièces de toupie avec des malus d'économie (prime, intérêts, nombre de cafards) contre des stats plus fortes ailleurs, dont une pièce « tout pour les intérêts », de façon équilibrée.
2. (cofondateur et architecte réseau) Le JcJ est saccadé et n'affiche aucun effet. L'idée de Louis (pré-calcul puis rejeu) est une PROPOSITION : faire de vraies recherches sur la meilleure méthode, puis recommander.

**Fait** :
1. Cinq pièces :
   - Couronne broyeuse (lames + poids, prime −) ;
   - Base lestée (poids, inertie, équilibre ; intérêts −) ;
   - Pointe à friction (endurance, glisse ; prime −) ;
   - Âme épouvantail (critique, endurance ; 5 cafards de moins ou plus) ;
   - Âme dragon (beaucoup d'intérêts, moins de cafards).
   Le nombre de cafards peut descendre jusqu'à −6. IMPACT nid 1,5, tirelire 0,9. Simulation de 800 parties : épouvantail 3,60 et dragon 3,71, trop forts, donc ajustés (0,6 et 0,7) ; clou 1,0 ; matelas 4,5.
2. docs/DUEL-REJOUE.md : comparaison interpolation / rejeu / lockstep / rollback. Recommandation : rejeu en flux, même film pour les deux joueurs, WebRTC plus tard. À faire dans une session dédiée.

## 2026-12-01 — Combats JcJ fluides ; dégâts du Multi-lancer ; test du double lanceur
**Prompt optimisé** : (cofondateur, dev réseau et équilibrage) Les combats entre joueurs sont encore saccadés et sans effets. Prendre des décisions et les mettre en place, en vérifiant avec des agents testeurs économes (captures basse qualité).
- Dégâts en PV avec plusieurs toupies : somme des % ÷ √n.
- Tester beaucoup de duels avec le double lanceur et dire s'il gagne trop souvent.

**Fait** :
- PV : `resteCamp` = somme ÷ √n ; animation « (6 + 5) ÷ √2 ».
- Double lanceur testé (scratchpad double.js, 480 à 600 duels, builds aléatoires de même base) : il gagnait 47 % contre 23 % pour le simple, beaucoup trop fort. Baisser la rotation ne changeait rien (tout est en % de la rotation de chaque toupie). Correctif mécanique : énergie partagée, chaque toupie ×0,96 et tombe sous la même vitesse réelle (seuil ÷ 0,96) → 37 % contre 40 % (`PARTIE.multiRotation`).
- JcJ, chez l'invité :
  - lecture tamponnée et interpolée (140 ms, 220 ms en salon) au lieu de courir après le dernier état ;
  - fantômes créés avant le lancer (plus d'à-coup) ;
  - effets relayés par l'hôte (`relaisFx` : éclairs, lasers, jets et captures de toile).
- Agent testeur (Sonnet) : aucun saut de position, aucune erreur.
- Émission des effets vérifiée (3 lasers, 2 toiles, 1 éclair en 10 s).
- Reste à mesurer la fluidité sur un vrai téléphone : le rendu logiciel du test tourne à 5 images/s.

## 2026-12-02 — Question : bonus de bureau doublés avec le lanceur double ?
**Prompt optimisé** : (game designer) Avec des pièces à bonus de bureau (prime, intérêts, chance) et un lanceur double, les bonus sont-ils doublés ?
**Fait** : réponse donnée. Non : les stats de bureau sont calculées une seule fois par joueur (`mesStats()`), et chaque cafard ne paie qu'une prime. Effets indirects : deux toupies écrasent plus de cafards (mais chacune frappe à ×0,45), et elles alimentent le même combo.

## 2026-12-02 — JcJ : encore plus de fluidité
**Prompt optimisé** : (cofondateur, dev réseau) Les combats entre joueurs sont mieux, mais il faut encore améliorer la fluidité.
**Fait** (match.js) :
- l'hôte horodate chaque état (horloge `h` et temps de jeu `j`) et envoie les vitesses ;
- l'invité recale l'horloge sur le message le moins retardé et range les états par heure d'ENVOI (la gigue du réseau ne déforme plus le mouvement) ;
- interpolation de Hermite avec les vitesses (trajectoires courbes) ;
- extrapolation de 0,12 s au plus si un état arrive en retard (plus de « fige puis saute ») ;
- délai d'affichage ramené à 110 ms (200 ms en salon).

Test 2 onglets : 0 saut, 0 erreur, écart maximal par image = 3× la médiane (4× avant).

## 2026-12-02 — Question : calcul de la stat Blocage
**Prompt optimisé** : (game designer) Expliquer comment est calculée la stat Blocage dans le jeu.
**Fait** : réponse donnée (formule, application dans frapperToupie, valeurs des pièces et des achats).

## 2026-12-02 — Mieux expliquer le Blocage
**Prompt optimisé** : (game designer et UX) On croit que 26 % + 23 % + 19 % = 68 % de blocage alors que c'est moins : le calcul doit être expliqué clairement dans le jeu.
**Fait** :
- Les pièces affichent des NIVEAUX : « +4,7 niv. de Blocage (≈ 26 % à lui seul) ».
- La fiche de la stat affiche le total réel, avec le niveau.
- La description et l'aide expliquent que ce sont les niveaux qui s'additionnent, avec la formule et l'exemple des 3 pièces au niveau 5 (12 niveaux = 46 %, pas 68 %).

## 2026-12-02 — Accueil allégé ; « Bois à 100 » expliqué
**Prompt optimisé** : (UX/UI) Expliquer le « 🪵 Bois à 100 » de l'accueil et alléger l'écran d'accueil (moins d'informations ; les boîtes visibles seulement dans la Boutique). Le Blocage reste tel quel (46 % avec 3 pièces, c'est déjà beaucoup).
**Fait** :
- « Bois à 100 » = prochain rang classé (100 points).
- Accueil : niveau, barre d'XP et écrous seulement ; le rang n'apparaît qu'en Partie classée, avec « prochain rang : 🪵 Bois (100 pts) ».
- Boîtes à ouvrir : pastille sur l'onglet Boutique.
- Retirés de l'accueil : collection, parties et victoires, bouton Tutoriel en double (caché), Mode test, Musique et version (déplacés dans ⚙️ Réglages).
- Boîtes : « acheter et garder » existait déjà dans la Boutique.

## 2026-12-02 — Lanceur double : toupies entières, lanceur affaibli
**Prompt optimisé** : (équilibrage) Avec le lanceur double, les deux toupies sont trop faibles. Elles doivent partir comme si on en lançait une, avec toutes leurs stats ; seul le lanceur (Élan et Puissance) doit être beaucoup moins puissant.
**Fait** :
- Plus de dégâts partagés (×0,45 → ×1), plus de rotation ni de seuil de chute réduits (`multiRotation` 1).
- Malus du lanceur bien plus fort (`POIDS_EQUILIBRAGE.multi` 9 → 60) : Puissance −22, Élan −16, vitesse de lancer ×0,38.
- 360 duels : double 37 % / simple 33 % (les toupies entières à 0 % de malus donnaient 55-60 %). PV infligés ÷ √n inchangés.

## 2026-12-02 — La Précision perdue ne doit presque rien rapporter
**Prompt optimisé** : (équilibrage) Un joueur expérimenté atteint la zone PARFAIT même petite : un malus de Précision ne le gêne presque pas. Les pièces qui perdent de la Précision (ex. Engrenage rouillé) gagnent donc trop de stats en échange. Réduire ce gain, et le vérifier avec des joueurs simulés précis.
**Fait** :
- Poids d'un malus de Précision dans le budget des pièces : 0,6 → 0,15.
- Bonus réduits, au niveau 5 : Ressort à double détente Élan et Puissance 6,6 (environ −30 %) ; Engrenage rouillé +0,45 seulement.
- Simulation de 600 parties : les joueurs simulés ne subissent aucun effet de la jauge, comme un joueur parfait. Double détente 4,89, turbo 4,60, titane et catapulte 3,87, rouillé 3,79.
- L'engrenage double (6,13) n'est pas mesurable ici : la simulation ne lance qu'une toupie.

## 2026-12-02 — Aucune stat cachée : toutes les formules dans l'explication des stats
**Prompt optimisé** : (game designer et transparence) Il ne doit rester aucune stat cachée (comme l'ancien ×0,45 du lanceur double), et toutes les formules doivent être expliquées dans « Explication des stats ».
**Fait** :
- Audit de physics.js, stats.js et config.js.
- Nouvelle section « 🧮 Toutes les formules du jeu » (`aideCalculs` dans aide-stats.js), générée à partir des VRAIS réglages (CHOC, BORDS, PARTIE…), donc toujours à jour. Elle couvre :
  - chaque stat, coups sur cafards et entre toupies (8 étapes), usure en duel (usure tassée, traînée des lames, Élan), mort subite ;
  - PV, plusieurs toupies, pouvoirs (cadence et force), bords, argent et intérêts.
- Corrections trouvées :
  - le Blocage était vérifié APRÈS le recul de l'attaquant : un coup bloqué faisait quand même reculer l'attaquant. Il est maintenant vérifié avant, et un coup bloqué ne fait plus rien ;
  - le texte du Multi-lancer parlait encore de ×0,7 et ×0,45 : corrigé ;
  - `critDuel` (« crit ×3 en duel », réglé le 30/11) n'était branché nulle part : le critique vaut ×2 partout, comme affiché.
- Ancien texte AIDE_CALCULS gardé mais plus affiché (obsolète).

## 2026-12-02 — Équilibrage des lanceurs (Ressort à double détente trop fort)
**Prompt optimisé** : (équilibrage) Le Ressort à double détente est trop fort (énormément de Puissance et de rotation pour un petit malus). Tester toutes les combinaisons de lanceurs, avec la toupie de base pour tous, des améliorations aléatoires et des joueurs précis à 70 %, puis équilibrer.
**Fait** :
- Nouveaux modes de simulation : `LANCEUR=1` (toupie standard, engrenage et ressort aléatoires, sans l'engrenage double) et `PREC=0.7` (zone PARFAIT touchée avec 0,7 × √(zone ÷ 10 %)). Analyse : scratchpad lanceur-analyse.js.
- Test 1 (800 parties) : de 3,04 (titane) à 6,22 (souple). L'Élan était sous-coté, la Puissance sur-cotée : poids 0,6 → 1,3 et 1,2 → 0,7. Ajustements catapulte, titane, détente et souple remis à 1.
- Test 2 : de 3,55 à 5,62. Ajustements catapulte 0,75, renforcé 0,85, détente 1,1, souple 1,4, turbo 1,4, grand 1,15, titane 0,9.
- Test 3 : toutes les pièces de lanceur entre 3,73 et 5,12. Double détente 4,91 : au niveau 5, +4,9 Élan et Puissance au lieu de +6,6, et un plus gros malus d'Équilibre.

## 2026-12-02 — Multijoueur : synchro des lancers, éliminés remplacés, appariements ; bouton ⏩ ; Abandonner
**Prompt optimisé** : (dev gameplay et réseau)
1. Ajouter un bouton pour accélérer les manches contre les cafards.
2. Le bouton Abandonner est au même endroit que « Relancer » : à corriger.
3. En multijoueur, tout le monde s'attend à chaque lancer contre les cafards : personne ne passe au lancer suivant tant que quelqu'un n'a pas fini ses achats (minuteur à chaque étape).
4. Quand un joueur meurt dans une partie à 4, le joueur resté seul ne peut plus lancer de combat et ça bugue. Un bot doit remplacer tout de suite le joueur éliminé ; les joueurs vivants s'affrontent en priorité, et ceux qui ne se sont pas rencontrés doivent se rencontrer (rotation).

**Fait** :
- Bug reproduit (test à 4 onglets avec un joueur éliminé) : le joueur apparié au fantôme figeait. Une valeur invalide (NaN) envoyée au son arrêtait la boucle du jeu. Garde-fous ajoutés dans audio.js et physics.js (une toupie aux valeurs invalides est remise à zéro, la cause est notée dans `__nanInfo`).
- Le fantôme (dernier éliminé) remplace l'éliminé dans les paires.
- Appariements : meilleur de 60 tirages, le moins de rencontres passées d'abord (`M.rencontres`), sans refaire le duel précédent.
- Synchro : chaque lancer contre les cafards attend que tous les humains en vie soient prêts (`pc`/`pcgo`, filet de 40 s).
- Bouton ⏩ ×1/×2/×3 pendant les manches contre les cafards (en bas à droite) ; Abandonner caché pendant la boutique.
- Test à 4 joueurs avec une élimination : 29 manches enchaînées, synchronisées, sans erreur.

## 2026-12-02 — Menu « ⋯ » en partie
**Prompt optimisé** : (UI) Remplacer le bouton Abandonner (en bas) par un bouton « ⋯ » en haut, qui ouvre un menu : Paramètres, Quitter la partie, Reprendre.
**Fait** :
- « ⋯ » en haut à droite, à côté de 📊 (cible tactile ≥ 40 px).
- Le menu propose ▶ Reprendre, ⚙️ Paramètres et 🏳️ Quitter la partie, avec la conséquence de l'abandon indiquée.
- Les paramètres s'ouvrent dans le menu, sans quitter la partie (le panneau est prêté puis rendu).
- Échap ouvre et ferme le menu sur PC. Testé sur Pixel 7.

## 2026-12-03 — Toiles dessinées sur les cafards (vidéo) ; calcul des dégâts et de la défense
**Prompt optimisé** : (dev graphismes et game designer) Regarder la vidéo : défaut d'affichage des toiles d'araignée. Donner aussi le calcul des dégâts et de la défense au moment des contacts entre toupies.
**Fait** :
- Défaut : depuis le correctif du 1/12 (toiles dessinées en dernier), les fils passaient par-dessus le corps des cafards. Cafards et toupies ont maintenant `renderOrder` 7 (après les toiles, 5) ; les halos et auras du sol restent dessous. Vérifié en capture.
- Calcul des dégâts et de la défense expliqué avec 2 exemples chiffrés (réponse).

## 2026-12-03 — Toiles géantes ; « taille de la cible » dans le calcul des dégâts
**Prompt optimisé** : (équilibrage et explication) La toile était démesurée (vidéo, mode test). Expliquer aussi pourquoi la « taille de la cible » compte dans le calcul des dégâts.
**Fait** :
- Rayon de la toile : 3,5 cm + 3 cm × (1 − e^(−0,12·niv)), soit 6,5 cm au plus (avant : +0,3 cm par niveau sans limite) ; facteur de poids ×0,7 à ×1,4 (avant ×0,5 à ×2).
- Réponse : la « taille » est en fait la ROTATION DE DÉPART de la cible (le mot était trompeur), pas son diamètre. Le texte de l'aide a été corrigé.

## 2026-12-03 — Correctif : toile géante au lancer (affichage) ; le feu ne détruit plus les toiles
**Prompt optimisé** : (dev graphismes et gameplay) Ce n'était pas la formule de taille mais un bug d'affichage : au lancer, la toile apparaît énorme puis reprend sa taille normale sur le plateau. Retirer aussi la règle « la Traînée de feu détruit les toiles ».
**Fait** :
- Cause : la toile naissait à l'échelle 1 (1 m de large) jusqu'à sa première animation ; pendant un arrêt sur image (choc), elle restait géante. Elle naît maintenant minuscule et se déploie.
- Formule de taille remise comme avant (+0,3 cm par niveau, poids ×0,5 à ×2) : je l'avais changée à tort.
- La Traînée de feu ne détruit plus les toiles (physics.js et texte de l'aide).

## 2026-12-03 — Toupie identique contre les cafards et en duel ; travailler le plus efficacement possible
**Prompts optimisés** :
1. (équilibrage) La toupie se comporte autrement en duel (une toupie à 2 s d'endurance tenait 10 à 20 s contre des joueurs) : elle doit être exactement la même contre les cafards et contre les joueurs.
2. (cofondateur) Tout faire pour réfléchir et répondre le plus efficacement et le plus justement possible : nouveau dossier, nouvel environnement, autres dépôts…

**Fait** :
1. Suppression de tous les réglages propres au duel : usure ×0,55, usure tassée, usure réduite par l'Élan, traînée des Lames, dérive ×0,2, Second souffle ÷2. L'aide est mise à jour. Rééquilibrage en cours.
2. Outils de simulation rapatriés du dossier temporaire vers tests/equilibrage/ (README, chemins relatifs). Section « Reprise rapide » ajoutée en tête d'ETAT.md. Recommandation : nouvelle session.

## 2026-12-03 — Question : qu'est-ce qu'un coup glissant ?
**Prompt optimisé** : (game designer) Expliquer le « coup glissant » du calcul des dégâts.
**Fait** : réponse donnée. Une cible qui se déplace vite n'est qu'effleurée : dégâts ÷ (1 + 0,8 × sa vitesse en m/s), sans seuil depuis le 3/12.

## 2026-12-03 — Coup glissant retiré ; angle et direction de l'impact
**Prompt optimisé** : (dev physique) Retirer le coup glissant. À chaque contact, estimer la force de l'impact à partir de l'angle et de la direction des deux toupies, de leur vitesse, de leur poids, de leur vitesse de rotation et de leurs Lames : deux toupies qui vont dans le même sens se tapent moins fort que deux toupies face à face.
**Fait** :
- Vitesse d'impact = vitesse de rapprochement le long de la ligne des centres (angle et direction), plus 0,15 m/s × rotation moyenne des deux ÷ 600 (frottement des bords).
- Chaque toupie reçoit le choc avec le poids et les Lames de l'autre.
- Coup glissant supprimé ; aide mise à jour.
- Test (même vitesse 0,5 m/s) : face à face 22,9 %, de côté 17,3 %, même sens 11,2 %.

## 2026-12-03 — Le poids en défense ne joue que sur la projection
**Prompt optimisé** : (dev physique) Se renseigner sur la physique des chocs et refaire le calcul des dégâts. Le poids de la toupie qui reçoit le coup ne doit pas changer sa perte de rotation, seulement la vitesse à laquelle elle est projetée.
**Fait** :
- Recherche (impulsion, masse réduite, coefficient de restitution) : la masse décide de la VITESSE donnée à chaque toupie (Δv = impulsion ÷ masse).
- Audit : seul le renvoi subi par l'attaquant utilisait le poids de la cible. Retiré.
- Dégâts : force du coup = vitesse d'impact × poids de l'ATTAQUANT. Projection : ÷ poids de la cible, plus le rebond élastique pondéré par les masses.
- Aide mise à jour.

## 2026-12-03 — Grand test (1 000 agents × 10 parties) et rééquilibrage ; stats en direct
**Prompts optimisés** :
1. (équilibrage) La toupie identique en duel déséquilibre les pièces. Faire un très grand test, l'équivalent de 1 000 agents qui jouent 10 parties chacun, tous avec des pièces différentes et qui jouent bien (viser les cafards, dépenser tout leur argent). Relever la place moyenne obtenue par chaque pièce.
2. (UI) Dans le panneau 📊 en partie : voir les données en temps réel, et la valeur d'une stat en survolant sa barre.

**Fait** :
1. Simulation : `VISER=1` (le joueur vise le plus gros paquet de cafards) et `PREC=0,7`.
   - Test 1 (10 048 résultats) : défense et endurance dominaient (couronne inertie 3,13), l'attaque s'effondrait (pointe clou 6,97). Poids Endurance 2,6, Équilibre 2, Inertie 1,4, Lames 1,2.
   - Test 2 (8 000 résultats) : le poids est devenu décisif (base noyau 2,91, alu 6,01). Poids 1,6, Lames 1,4, et 9 pièces ajustées.
   - Duels de 7,6 s en moyenne (avant 16 s), parce que l'usure est maintenant la même partout.
2. Infobulle instantanée sur chaque barre (survol à la souris, appui sur téléphone). Valeur réelle écrite sous chaque barre. Bloc « ⏱️ En direct » (PV, argent, rotation en tours/s et % avant la chute, vitesse) rafraîchi 5 fois par seconde.

## 2026-12-03 — Présentation avant duel + stats des deux joueurs ; Âme dragon
**Prompt optimisé** : *Rôle* : dev UI Three.js. Avant chaque duel, afficher un écran « VS » d'environ 3 s, coupé en deux comme une affiche de combat (côté feu / côté acier). Chaque moitié montre la toupie et le lanceur d'un joueur, avec son pseudo, et on peut les faire pivoter. Pendant le duel, on voit nos stats et celles de l'adversaire. Le tout doit marcher sur PC et téléphone. Correction en plus : l'Âme dragon et l'Âme de flamme avaient le même visuel ; il faut une forme propre au dragon, cohérente avec ses stats (Tirelire +, Nid −).
**Fait** : `src/presentation.js`, écran VS de 3,2 s (rotation au doigt ou à la souris, bouton Passer ; moitiés en haut et en bas en portrait). `#duelHud` avec la barre de chaque camp. Section adversaire dans 📊. Âme dragon : un dragon vert enroulé sur une pile de pièces d'or (forme `dragon`).

## 2026-12-03 — Onglet 📊 en deux colonnes ; présentation VS v2
**Prompt optimisé 1** : *Rôle* : dev UI. En duel, le panneau 📊 affiche deux colonnes (ma toupie / celle de l'adversaire). Les barres sont rapprochées, avec le chiffre à droite de chaque barre. Plus de couleurs, un fond moins sombre, et des barres vides d'une couleur différente du fond. À vérifier sur PC et téléphone.
**Fait** : `tableauDuel` dans ui.js : en-tête 🔥 Toi / ⚙️ Adversaire, valeur courte à droite (`valCourte`), meilleure valeur en vert, phrase complète dans l'infobulle. Groupes encadrés à leur couleur, fond brun clair, barres vides `#5a4a40` bordées.
**Prompt optimisé 2** : *Rôle* : dev UI Three.js. Présentation VS : le lanceur reste posé à côté de la toupie, sans tourner autour. On fait pivoter chaque objet à la souris ou au doigt si on le souhaite. Bouton PRÊT : le duel part quand les deux joueurs sont prêts, 6 s au maximum. Ajouter des animations épiques.
**Fait** : presentation.js v2 :
- rien ne tourne seul ; glisser horizontal = tourner, glisser vertical = incliner ;
- PRÊT avec barre de compte à rebours de 6 s ; état ⏳ / ✅ de chaque joueur ;
- message réseau `vs-pret` (envoi triple) en duel humain ; un bot se décide en 1,3 à 3,8 s ;
- animations : moitiés qui entrent, toupies qui tombent et rebondissent, lanceurs qui glissent ; VS qui claque avec flash, secousse et éclair ; braises et étincelles ; « COMBAT ! » au départ.

## 2026-12-03 — Règle du budget des pièces : aucun gain gratuit
**Prompt optimisé** : *Rôle* : game designer et équilibrage. Garantir par des tests que, quelle que soit la combinaison de pièces de l'atelier, on ne gagne jamais de stats. Chaque stat vaut un nombre de points par unité (1 niveau de Poids = x points, 1 niveau d'Inertie = y points…). Chaque pièce vaut autant de points en gain qu'en perte : il y a toujours un compromis, et aucune toupie n'est meilleure que la toupie de base sur toutes les stats. *Livrables* : un test automatique sur toutes les combinaisons, des corrections des pièces fautives, et une vérification en simulation.
**Fait** :
- `tests/equilibrage/budget-pieces.mjs` vérifie :
  - le bilan de chaque pièce aux niveaux 1 à 5 ;
  - les malus sur des stats à 0 par défaut ;
  - les planchers ;
  - 1 490 580 combinaisons au niveau 1, plus 200 000 combinaisons à niveaux au hasard.
- Avant : 262 problèmes, dont une combinaison à +58 points et 6 combinaisons qui battent la toupie de base (engrenage rouillé + ressort matelas).
- Corrections :
  - `AJUST_PIECES` devient symétrique : il règle seulement l'intensité d'une pièce ;
  - plus d'arrondi dans le budget ;
  - Bobine Tesla : son malus de Critique (gratuit quand on n'a pas de critique) devient un malus d'Équilibre ;
  - Nid : le plancher passe de −6 à −9 ;
  - Tirelire : le malus devient continu (avant, il était gratuit au-delà de −3).
- Après : 0 problème.
- Suite : AJUST_PIECES abandonné. IMPACT recalé par régression en 2 passes sur 3 × 600 parties : écart-type des places 0,59 → 0,47 → 0,38.

## 2026-12-03 — Grande session de test après la règle du budget
**Prompt optimisé** : *Rôle* : responsable de l'équilibrage. Les pièces sont maintenant à l'équilibre en points. Lancer une grande série de tests pour mesurer l'équilibre en jeu. *Tests* : 1000 parties à 8 joueurs avec des joueurs qui visent les cafards et sont précis à 70 %, puis la matrice des styles de combat (50 duels par case). *Livrables* : un classement des pièces, des stats, des lanceurs et des styles, avec les points hors norme à corriger.
**Fait** :
- 1000 parties : écart-type des pièces 0,385, duels de 9 s en moyenne.
- Matrice des styles : l'attaque s'effondre (3 à 19 %, morte en 1 à 3 s) et la stabilité domine (52 à 69 %). C'est un problème de physique des duels, pas de budget. Chantier proposé pour une session dédiée.

## 2026-12-03 — Équilibrage de la physique des duels, puis duels de 10 à 20 s
**Prompt optimisé** : *Rôle* : responsable de l'équilibrage des duels. Rééquilibrer la physique des duels pour rapprocher les styles de combat (objectif 35-65 %), puis allonger les duels à 10-20 s, sans règle propre au duel (la toupie est identique contre les cafards et en duel). Chaque réglage est vérifié en parties simulées.
**Fait** : bug ×20 000 des Lames émoussées corrigé ; recul ÷2 ; Feu et Laser plus forts contre les toupies ; Endurance, Équilibre et usure réglables, et baissés ; dégâts par choc ÷3 ; 1,2 💰 par cafard. Duels : 7,8 → 14,4 s. Pièces : écart-type 0,337. Les styles purs d'endurance restent dominants dans la matrice (problème de triangle, à traiter).

## 2026-12-03 — Tableau Excel du budget des pièces
**Prompt optimisé** : *Rôle* : responsable de l'équilibrage. Produire un tableau Excel avec toutes les pièces, la valeur en points de chaque stat, et la preuve, par des formules vérifiables, que chaque pièce est à l'équilibre (points gagnés = points perdus).
**Fait** : `docs/budget-pieces.xlsx`, en 3 feuilles :
- *Résumé* : 68/68 pièces à l'équilibre, plus gros écart 0, et les totaux gagnés/perdus ;
- *Valeur des stats* : points par niveau, modifiables ;
- *Pièces* : les niveaux de chaque pièce, avec des formules SUMPRODUCT pour les points gagnés, les points perdus et le bilan, et une case ✅/❌.
- Ajout (demande de Louis) : feuille *Détail par pièce*, une ligne par bonus ou malus (niveaux × points par niveau = coût du bonus ou rapport du malus), puis le total et le bilan de chaque pièce.

## 2026-12-03 — Tableau « que vaut 1 point » (unité commune)
**Prompt optimisé** : *Rôle* : responsable de l'équilibrage, en pédagogue. Expliquer l'unité commune du budget : pour chaque stat, ce que vaut 1 point en unité réelle (g, % de dégâts, cafards, tr/min…), et inversement combien de points vaut une unité, avec la méthode de calcul. Exemple de Louis : 10 % de dégâts de Lames = 1 point, donc on retire 1 g pour compenser. *Contrainte* : ne rien modifier dans le jeu, seulement expliquer l'existant.
**Fait** : nouvelle feuille *Que vaut 1 point* en tête de `docs/budget-pieces.xlsx`.
- Colonnes : effet mesuré de +5 et de −1 niveau sur la toupie de base, points par niveau, 1 point de bonus ou de malus en unité réelle, prix d'une unité en points, exemple.
- Exemples : 1 g = 0,60 point ; 10 % de dégâts de Lames = 2,20 points ; 1 s de rotation = 4,31 points ; 1 cafard = 1,93 point.

## 2026-12-03 — Détail pièce par pièce en unités réelles
**Prompt optimisé** : refaire le détail pièce par pièce avec l'unité commune. Pour chaque bonus et malus : l'effet réel sur la toupie (g, % de dégâts, s, cafards…), les niveaux, les points par niveau, le coût ou le rapport en points, puis le total et le bilan par pièce.
**Fait** : la feuille *Détail par pièce* gagne les colonnes « Effet réel » et « Unité ». Exemple, Couronne à lames : +72 % de dégâts = 15,84 points, −2,4 s de rotation = 11,86 points rapportés… bilan 0 ✅.

## 2026-12-03 — Question : le triangle Attaque / Défense / Endurance
**Prompt optimisé** : *Rôle* : game designer. Expliquer simplement le « triangle » de styles (Attaque > Endurance > Défense > Attaque) proposé pour les duels : principe, pourquoi le jeu ne l'a pas aujourd'hui, et comment on pourrait l'obtenir en restant mécaniquement crédible. Explication seulement, aucune modification.
**Fait** : explication donnée, rien modifié.

## 2026-12-03 — Triangle des styles : pistes 1 et 2
**Prompt optimisé** : *Rôle* : dev gameplay et équilibrage. Créer les deux flèches manquantes du triangle Attaque > Endurance > Défense > Attaque, sans règle propre au duel ni plafond.
- (1) Un choc contre le bord coûte d'autant plus de rotation que la toupie y arrive vite : une toupie légère projetée fort perd beaucoup.
- (2) Une pointe qui accroche (malus de Glisse) freine aussi la rotation, une pointe fine l'use moins.
*Validation* : matrice des styles ; objectif : chaque style bat celui qu'il doit battre, et tous les styles entre 35 et 65 %.

## 2026-12-03 — Triangle : garder la toupie équilibrée, renforcer Tesla et Blocage
**Prompt optimisé** : *Rôle* : responsable de l'équilibrage. Garder la toupie « Équilibrée » forte : c'est voulu de pouvoir jouer sur plusieurs plans. Renforcer la Bobine Tesla (21 %) et le Blocage (28 %) dans la matrice des styles, sans casser le triangle, en gardant une logique mécanique et sans plafond.

## 2026-12-03 — Couronne à roulement ; recherche de pièces par stat ; demande « plein de pièces »
**Prompt optimisé** :
- (1) Évaluer l'équilibrage sur la PLACE MOYENNE en fin de partie, pas sur les duels gagnés : une toupie qui finit soit 1re, soit 8e est intéressante ; une toupie toujours 3e est trop forte.
- (2) Ajouter une couronne à roulement à billes : la toupie tourne dedans, l'anneau reste immobile. C'est la plus forte Inertie des couronnes, contre de l'Endurance et des Lames, sans chiffres abusés.
- (3) Proposer de nouvelles pièces, sans les ajouter.
- (4) Dans l'atelier, cliquer sur une stat ou taper son nom liste les pièces qui la modifient.
- (5) Plus tard : beaucoup de nouvelles pièces modélisées avec Blender, chaque stat montée ou baissée par plusieurs pièces, refaire l'Âme dragon, revoir l'esthétique.
**Fait** : (2) et (4) ; (5) noté dans ETAT.md pour une session dédiée.

## 2026-12-03 — Question : la Glisse freine la rotation ?
**Prompt optimisé** : expliquer pourquoi la Glisse influe maintenant sur la rotation (piste 2 du triangle), avec des chiffres. Explication seulement.
**Fait** : explication donnée.

## 2026-12-03 — Question : une toupie lourde freine-t-elle plus ?
**Prompt optimisé** : clarifier si le poids augmente l usure de rotation avec la nouvelle règle de la Glisse. Explication seulement.
**Fait** : non, seul le malus de Glisse compte ; liste des pièces lourdes avec ou sans malus de Glisse.

## 2026-12-03 — La Glisse ne doit pas influer sur l endurance
**Prompt optimisé** : retirer tout effet de la Glisse sur l usure de la rotation (piste 2 annulée). À la place, les pièces qui accrochent le plateau portent aussi un petit malus d Endurance, écrit dans leurs stats.
**Fait** : frictionRotation mis à 0, Endurance −0,5 sur 11 pièces à gros malus de Glisse, aide mise à jour.

## 2026-12-03 — Question : l Âme dragon est-elle publiée ?
**Prompt optimisé** : vérifier si la nouvelle Âme dragon (Blender) est en ligne, puisque Louis voit encore l ancienne sur la version 85D 17.253 ; montrer le nouveau modèle.
**Fait** : pas encore publiée (elle est sur main) ; capture envoyée ; publication après la simulation en cours.

## 2026-12-03 — Question : lancers contre les cafards plus longs, bord presque sans effet
**Prompt optimisé** : expliquer pourquoi les lancers contre les cafards durent plus longtemps et pourquoi rester collé au bord ne coûte presque plus rien, puis proposer des corrections.
**Fait** : explication (usure 12 → 6,5 %/s ; perte au bord proportionnelle à la vitesse, presque nulle à basse vitesse) et deux propositions.

## 2026-12-03 — Projection trop forte, bords trampoline ; question sur la fatigue
**Prompt optimisé** : remettre la projection comme avant (les toupies partaient trop vite au moindre contact) ; retirer la perte au bord liée à la vitesse, qui punissait les toupies faites pour taper fort les bords trampoline ; expliquer la « fatigue ».
**Fait** : projection 0,05 → 0,008 et murVitesse 1,5 → 0 (2 % par contact comme avant), publiés ; fatigue expliquée.

## 2026-12-03 — Plus de fatigue, plus de mort subite, plus de plafonds
**Prompt optimisé** : retirer tout ce qui bride les toupies ou fixe un maximum artificiel (fatigue après 25 s, mort subite, planchers et plafonds), sauf les limites naturelles (Blocage 60 %…). Garder des combats et des lancers agréables, épiques et pas trop longs grâce à l accélération du temps, pas en affaiblissant les toupies.
**Fait** : fatigue et mort subite supprimées (filet à 120 s de jeu) ; le temps accélère après 8 s, jusqu à ×8 ; malus de Combo dégressif sans plancher ; perte au bord sans plancher ; trampoline sans plafond de vitesse (gain dégressif).

## 2026-12-03 — Âme dragon v3 (critique + référence de Louis)
**Prompt optimisé** : rendre le dragon plus écaillé, plus sombre et plus épique, sans rien de détaché (naseaux). Faire critiquer le modèle par un agent qui le compare à des dragons de référence, puis suivre la référence envoyée par Louis : gueule ouverte, crocs, couronne de pics, arcades lourdes, cou en S, plaques sous la gorge.
**Fait** : critique de l agent (4/10, tête = galet) ; modèle refait : crâne en coin agrandi, mâchoire ouverte à 24°, crocs, yeux dorés sous arcades, cornes rabattues, couronne de pics, cornes de joue, cou en S, plaques ventrales dorées, crête continue, ailes avec bras, pattes avant à griffes dorées sur le trésor. Écailles 4× plus grandes (UV le long du corps), vert sombre avec reflet doré.
- Fin : 7e passe sur les points publiée, Excel régénéré, ETAT à jour ; topo envoyé à Louis.

## 2026-12-04 — Bonus dégressifs, identité des pièces, agents critiques
**Prompt optimisé** : *Rôle* : game designer, artiste 3D et responsable de l équilibrage.
- (1) Rendre les bonus des pièces dégressifs comme les malus : plus on monte une stat, moins chaque niveau ajoute. L annoter dans « Explication des stats ».
- (2) Donner à chaque pièce sa propre identité (forme, texture, effet) : plus de pièces jumelles comme le noyau de météorite et la base à braises.
- (3) Faire relire le jeu par des agents critiques (plaisir de jeu, envie d y revenir, identité visuelle), appliquer les retours utiles.
- (4) Recaler, vérifier, publier, faire le topo.
- Agents critiques (visuel + plaisir de jeu) : corrections visuelles appliquées ; récap « moments forts » en fin de partie ajouté ; propositions d économie et de durée laissées à Louis.
- Vérification finale : duels 15,7 s, écart-type 0,43 ; topo envoyé.

## 2026-12-04 — Âme dragon v5 ; Tirelire sur pointe et couronne
**Prompt optimisé** : retravailler encore l esthétique de l Âme dragon ; ajouter une pointe et une couronne qui augmentent la Tirelire, avec une logique mécanique et sans casser le budget.
**Fait** : crâne sculpté massif, gueule ouverte à 42°, intérieur rouge et langue, 4 crocs par côté, yeux ambre lumineux, couronne de 6 pics d acier par côté, cou plus puissant, crête en pointes (2 critiques d agent, 5,5/10 puis corrections) ; Couronne tirelire (céramique à fentes) et Pointe pièce d or (tourne sur la tranche) ajoutées : 87 pièces.

## 2026-12-04 — Retour à l Âme dragon v3, à refaire plus tard
**Prompt optimisé** : remettre l Âme dragon comme avant (v3) ; elle sera refaite sur le PC de Louis, avec Blender. Noter dans ETAT.md qu il faudra aussi refaire le physique de la Couronne tirelire et de la Pointe pièce d or.
**Fait** : modèle et script du dragon remis en v3, publiés ; rappel ajouté dans ETAT.md.

## 2026-12-04 — Recherche par stat rangée par type de pièce
**Prompt optimisé** : dans l atelier, le clic sur une stat (ex. Tirelire) doit respecter l emplacement ouvert (dans Couronne : seulement les couronnes) ; sans emplacement ouvert, les résultats sont groupés par type de pièce.
**Fait** : filtre par emplacement ouvert, groupes par emplacement de l onglet en cours ; vérifié sur PC et téléphone.

## 2026-12-04 — La Pointe pièce d or s enfonçait dans le sol
**Prompt optimisé** : corriger la Pointe pièce d or, dont la moitié passait sous le plateau.
**Fait** : pièce posée sur sa tranche (le bord touche le sol), cône retiré et remplacé par un collier qui tient la pièce ; vérifié dans l atelier et publié.

## 2026-12-04 — ETAT.md à jour avant nouvelle session ; question sur la perte de % en duel
**Prompt optimisé** : mettre ETAT.md à jour pour repartir dans une nouvelle session (règles en vigueur, état, rappels) ; expliquer le calcul de la perte de % lors d un choc entre deux toupies.
**Fait** : « Reprise rapide » réécrite (l ancien bloc est archivé dans docs/HISTORIQUE-ETAT.md) ; calcul expliqué avec les valeurs actuelles.

## 2026-12-04 — Question : le « frottement des rotations »
**Prompt optimisé** : expliquer ce qu est le frottement des rotations dans la vitesse d impact des duels. Explication seulement.
**Fait** : explication donnée.

## 2026-12-04 — Questions : toupies qui se frôlent, vitesse en racine carrée
**Prompt optimisé** : expliquer pourquoi deux toupies qui se frôlent sans se rapprocher ne se feraient aucun dégât sans le frottement des rotations, et pourquoi la vitesse d impact compte en racine carrée au-delà de 1 m/s. Explication seulement.
**Fait** : explication donnée.

## 2026-12-04 — Confirmation : dégâts au contact sans rapprochement
**Prompt optimisé** : vérifier qu une toupie à l arrêt inflige des dégâts selon son poids et ses lames, et que deux toupies qui vont dans le même sens et se touchent s infligent des dégâts.
**Fait** : vérifié par le calcul (frottement des rotations × poids × lames) ; rien à changer.

## 2026-12-04 — Plus d adoucissement des gros coups
**Prompt optimisé** : supprimer l adoucissement des gros coups (au-delà de 6 % de la rotation de la cible, le surplus comptait en logarithme) : un coup 2× plus fort doit faire 2× plus mal. Mettre à jour l aide, publier, mesurer l effet sur la durée des duels.
**Fait** : coupDoux 0, aide conditionnelle, publié ; mesure lancée.
- Suite : dégâts par choc 0,08 → 0,06 (duels 15,4 s, 8 % < 5 s) ; ETAT à jour.

## 2026-12-04 — Vision de Louis : dégâts naturels et simples
**Prompt optimisé** : *Rôle* : game designer et dev gameplay. Refondre le calcul des dégâts entre toupies pour qu il soit simple et naturel : aucun adoucissement, aucune fatigue, aucune règle d équilibrage superflue ; usure linéaire selon la durée de rotation ; dégâts au choc selon la vitesse de rapprochement (rattrapage compris), la rotation, le poids et les lames de celui qui frappe ; Lames moins fortes ; équilibre par les stats seulement. Les builds extrêmes doivent être possibles (one-shot si très amélioré).
**Fait** : constat vérifié (Lames ×2,65 en attaque contre ×0,25 en défense, soit ~×10) ; modèle proposé dans docs/DEGATS-SIMPLES.md ; ETAT.md pointe vers ce prochain chantier.

## 2026-12-04 — Modèle de combat en tours par minute (validé)
**Prompt optimisé** : *Rôle* : game designer. Lier la vitesse de rotation et l'Endurance. La vie devient les tr/min. L'Endurance est une perte de tr/min par seconde sans contact. Chaque contact retire des tr/min selon les Lames, le poids, la rotation et l'Inertie. On tombe sous Équilibre × vitesse de départ.
**Fait** : modèle consigné dans docs/DEGATS-SIMPLES.md (section « MODÈLE VALIDÉ ») ; ETAT.md mis à jour ; à coder dans une nouvelle session.

## 2026-12-04 — Endurance = valeur calculée (RPM, perte/s, équilibre)
**Prompt optimisé** : *Rôle* : game designer. Formaliser la rotation. Trois stats de base : RPM de départ, perte de RPM par seconde, seuil d'équilibre en % du départ. L'Endurance devient le temps restant calculé, contacts compris. Au contact, la perte dépend des Lames, du poids, de la vitesse de déplacement, de la rotation et de l'Inertie des deux toupies.
**Fait** : précision ajoutée dans docs/DEGATS-SIMPLES.md ; à coder dans une nouvelle session.

## 2026-12-04 — Implémentation du modèle « tours par minute »
**Prompt optimisé** : *Rôle* : dev gameplay Three.js + équilibrage. *Objectif* : coder le modèle validé (docs/DEGATS-SIMPLES.md) : vie = tr/min ; perte de vitesse linéaire (tr/min/s, baissée par l'Endurance des pièces) ; seuil = Équilibre × départ ; Endurance affichée = (tr/min − seuil) ÷ perte ; contact réciproque Δω = K × vitesse d'impact (rapprochement + frottement des rotations) × poids × Lames (~+5 %/niv) × tr/min de l'attaquant ÷ Inertie de la cible ; Blocage, Critique, pouvoirs gardés ; retirer adoucissement, garde, perçage, recul, renvoi. *Livrables* : physics.js, stats.js, HUD, atelier, aide-stats.js ; recalage K et IMPACT (places.py, budget-pieces.mjs ; duels 10-20 s, σ places ≲ 0,45) ; smoke test PC + Pixel 7 ; publication ; ETAT.md.
**Fait** : modèle codé (physics.js, stats.js, HUD, atelier, aide) ; correction de Louis appliquée (perte en % du départ, Endurance + Inertie) ; libellés Perte de vitesse / Rotation ; K = 40, IMPACT 9e à 14e passes (duels 16,3 s, σ places 0,46 sur 400 parties) ; outil regression-impact.mjs ; smoke test PC + Pixel 7 sans erreur ; publié.

## 2026-12-04 — Niveaux absents dans la recherche par stat + Base plume
**Prompt optimisé** : *Rôle* : dev UI. Réafficher les niveaux des pièces (puces 1 à 5) dans les résultats de la recherche par stat de l'atelier. Noter qu'il faudra refaire la Base plume (détails et texture).
**Fait** : puces de niveau dans la recherche (fonction `chipsNiveaux` partagée) ; le seuil d'Équilibre s'affiche avec une décimale quand l'écart est petit ; Base plume ajoutée à « À faire plus tard » dans ETAT.md.

## 2026-12-04 — Test « une seule pièce changée »
**Prompt optimisé** : *Rôle* : game designer et équilibrage. Tester chaque pièce isolément : toupie et lanceur entièrement de départ, sauf UNE pièce changée (une âme au hasard, ou une base au hasard, etc.). Comparer chaque pièce à la toupie toute de base, au classement final, puis rééquilibrer en conséquence.
**Fait** : option `UNE=1` dans tests/monte-carlo.js et analyse tests/equilibrage/une-piece.py ; 1600 parties lancées (résultats et ajustements : voir l'entrée suivante ou ETAT).

## 2026-12-04 — Anneau d'inertie sans Inertie + agent testeur téléphone
**Prompt optimisé** : *Rôle* : game designer puis QA mobile. L'Anneau d'inertie ne donne pas d'Inertie : corriger sa composition pour qu'elle soit mécaniquement logique. Ensuite, un agent parcourt tous les menus sur téléphone (Pixel 7) et liste ce qui est mal cadré.
**Fait** : Anneau d'inertie = Inertie +5, Perte de vitesse −3, Poids +3 (la Rotation + est retirée : un anneau lourd ne tourne pas plus vite) ; budget OK. Agent testeur lancé (Sonnet, 5 captures max).

## 2026-12-04 — Équilibrer par la valeur des stats, pas pièce par pièce
**Prompt optimisé** : *Rôle* : équilibrage. Quand un type de pièce est trop fort (par exemple toutes celles qui ont des Lames), ne pas baisser les pièces une à une : rendre la STAT plus chère en points (IMPACT), pour que toutes ces pièces reçoivent moins de bonus. Les stats elles-mêmes peuvent être mal équilibrées.
**Fait** : correctif pièce par pièce abandonné (table gardée pour l'historique) ; nouvel outil tests/equilibrage/impact-par-pieces.mjs (chaque pièce trop forte rend ses stats bonus plus chères et ses stats malus moins chères, et inversement) ; passe 1 écrite (Tornade, Arc, Rotation plus chères ; Toile, Vitalité, Souffle, Blocage moins chères) ; test « une pièce changée » relancé.

## 2026-12-04 — Corriger les problèmes de cadrage téléphone (rapport de l'agent) et publier
**Prompt optimisé** : *Rôle* : intégrateur mobile. Corriger tout ce que l'agent testeur a trouvé sur Pixel 7, vérifier sur PC et sur téléphone, puis publier.
**Fait** :
- vue éclatée cadrée dans la bande libre entre le bandeau de stats et le panneau (la pièce du haut ne passe plus sous les stats) ;
- marge basse du panneau de l'atelier élargie (112 px) ;
- texte « Clique pour ouvrir la boîte » au-dessus de la barre de navigation ;
- onglets de l'atelier à 44 px et champ pseudo à 40 px ;
- filtres de la collection sur plusieurs lignes ;
- bouton Fermer de l'aide collé en haut pendant le défilement ;
- placeholder de la recherche raccourci ;
- texte d'aide de la rotation passé en tr/min.

## 2026-12-04 — Cadence des éclairs et des toiles : linéaire avec la vitesse de déplacement
**Prompt optimisé** : *Rôle* : dev gameplay. La fréquence des éclairs (Bobine Tesla) et des toiles (Filière d'araignée) doit croître linéairement avec la vitesse de déplacement de la toupie, sans plafond : plus elle se déplace vite, plus elle tire.
**Fait** : le facteur de déplacement vaut 0,5 + 0,5 × v ÷ 24,4 cm/s (le plafond ×2 est retiré) ; textes alignés sur les tr/min (stats.js, aide-stats.js).

## 2026-12-04 — Afficher la cadence linéaire dans l'aide et dans les âmes
**Prompt optimisé** : *Rôle* : rédaction de l'interface. Afficher la nouvelle cadence des éclairs et des toiles (linéaire avec la vitesse de déplacement, sans plafond) dans « Explication des stats » et dans la description de la Bobine Tesla et de la Filière d'araignée. Continuer l'équilibrage.
**Fait** : textes d'aide mis à jour (vérifiés dans la page) ; descriptions des deux âmes mises à jour avec des exemples chiffrés.

## 2026-12-04 — Blocage sans plafond, comme l'Inertie, mais en grind très dur
**Prompt optimisé** : *Rôle* : game designer. Supprimer le plafond de 60 % du Blocage : le % doit s'approcher de 100 % sans l'atteindre, comme l'Inertie, mais avec une progression bien plus lente.
**Fait** : blocage = 1 − 1 ÷ (1 + ln(1 + 0,03 × niveaux)), soit 12 % au niveau 5, 24 % à 12, 48 % à 50, 58 % à 100 et 77 % à 1000. Textes de l'atelier et de l'aide mis à jour ; la valeur en points du Blocage se recale dans les passes d'équilibrage en cours.

## 2026-12-04 — Glisse en % de vitesse de déplacement perdue par seconde
**Prompt optimisé** : *Rôle* : game designer. Exprimer la Glisse en % de vitesse de DÉPLACEMENT perdue par seconde : une toupie qui glisse mal perd par exemple 50 %/s, une qui glisse très bien garde sa vitesse. La vitesse se regagne par les chocs, les trampolines, etc.
**Fait** : la physique faisait déjà ça (traînée exponentielle) ; c'est désormais affiché en %/s (−27 %/s de base, −47 %/s à −10, −17 %/s à +10, −13 %/s à +30, sans jamais 0) dans l'atelier, les pièces et l'Explication des stats.

## 2026-12-04 — Valeurs de la Glisse à fixer par l'équilibrage
**Prompt optimisé** : *Rôle* : équilibrage. Les 50 %/s n'étaient qu'un exemple : la perte de vitesse de déplacement de base et l'effet de chaque niveau de Glisse doivent être fixés par l'équilibrage.
**Fait** : Glisse rendue réglable (COEF.frottement = perte de base, COEF.glisse = effet par niveau) ; un balayage est prévu après les passes en cours.

## 2026-12-04 — Équilibrage le plus complet et le plus juste (avant la présentation de ce soir)
**Prompt optimisé** : *Rôle* : responsable équilibrage. Trouver et appliquer la méthode la plus complète et la plus juste. On ne change pas les formules : on revoit les valeurs de base et la valeur de chaque stat par rapport aux autres. Les étapes s'enchaînent sans attendre, puis topo.
**Méthode** :
1. Valeurs de base : balayage de 7 réglages (dégâts, usure, glisse) jugés sur la durée des duels et l'écart entre pièces. Résultat : seule la perte de vitesse de déplacement change (0,32 → 0,5, soit −39 %/s), avec moins de duels éclair (8,4 → 5,9 %).
2. Courbe de valeur mesurée de chaque stat (mode GRILLE : toupie de départ + une seule stat à ±3, ±6 ou +12 niveaux).
3. Budget des pièces en places au niveau 5 (VALEUR_STATS).
4. Validation « une pièce changée » ; puis grosse simulation aléatoire.
## 2026-12-04 — Question : « simulation à deux toupies » ?
**Prompt optimisé** : *Rôle* : dev équilibrage. Expliquer simplement ce que veut dire « simulation à 2 toupies réelles pour l'engrenage double », en vérifiant dans tests/monte-carlo.js comment les duels sont simulés.
**Fait** : vérifié : le simulateur ne lance qu'une toupie par joueur, même avec l'engrenage double ; explication et correctif proposé.

## 2026-12-04 — « J'ai bien deux toupies en jeu, revérifie »
**Prompt optimisé** : *Rôle* : dev équilibrage. Revérifier, sur la dernière version de main, si le simulateur de classement (tests/monte-carlo.js) lance 2 toupies avec l'engrenage double, et distinguer le jeu du simulateur.
**Fait** : revérifié : le jeu lance bien 2 toupies (lancerGroupe, match.js) ; monte-carlo.js n'en crée qu'une par joueur (lignes 42, 55, 56) ; seul tests/equilibrage/double.js simule les 2 toupies, en duel uniquement.
**Fait** (suite) :
- versions mesurées : IMPACT linéaire 0,94 → 0,82 ; courbes mesurées 0,58, mais 11 combinaisons battaient la base ; courbes symétriques 0,79 → 0,69 ; A = B = max, puis 1 correction, retenue (budget OK) ;
- publié ; grosse simulation aléatoire de 2000 parties lancée pour le topo.

## 2026-12-05 — Valeurs de base, parties exceptionnelles, Âme ressort, Base en plomb, Glisse, QA téléphone, pincement
**Prompt optimisé** : *Rôle* : responsable équilibrage et intégrateur mobile.
- Remettre la valeur de base (perte de vitesse de déplacement à 27 %/s).
- Tester les « parties exceptionnelles » : un joueur qui gagne beaucoup d'argent écrase-t-il les autres, et s'amuse-t-il ?
- Rééquilibrer l'Âme ressort et la Base en plomb sans changer les formules ; régler la Glisse, qui fait perdre des places en bonus.
- Faire vérifier par l'agent téléphone ce qui est RÉELLEMENT visible (panneaux par-dessus, défilement).
- Inverser le zoom au pincement dans l'atelier.
**Fait** :
- 0,32 remis ;
- analyse : les 2 % les plus riches finissent 1,4e de moyenne, mais seuls 5 % des gagnants ne perdent aucun duel ;
- Âme ressort : Rebond, avec Lames − et Équilibre − (ressort qui amortit et fait vaciller) ;
- Base en plomb : Poids et Inertie, avec Rebond −, Glisse − et Élan − ;
- test de la Glisse lancé ;
- agent lancé ;
- pincement corrigé dans l'atelier (la loupe était déjà dans le bon sens).
**Suite (5/12)** :
- Glisse découplée de la danse (test : −0,6 place à +12 avant, +0,4 après) ;
- 2 passes de correction (0,757 → 0,676 → 0,692), la meilleure est gardée et publiée ;
- QA téléphone corrigée : bannière du tutoriel sous le HUD, réglages ≥ 40 px, lanceur éclaté cadré.

## 2026-12-05 — Recomposer les 5 pièces hors norme ; dégâts proportionnels à l'écart de stats
**Prompt optimisé** : *Rôle* : responsable équilibrage. Recomposer l'Âme cyclone, la Base en plomb, l'Âme ressort, le Ressort spirale et la Couronne à ailettes, de façon mécaniquement logique. Garder la dégressivité des achats. Confirmer qu'un très gros écart de stats donne des dégâts proportionnels (80 % ou plus en un coup).
**Fait** :
- confirmé par le calcul : à 1 m/s contre une toupie de base, un attaquant à +20 niveaux en Lames, Poids et Rotation retire 92 % de la vie de la cible en un coup (184 % sur un critique), sans plafond ;
- `normaliserNiveaux` exportée et mode VARIANTES dans monte-carlo.js ;
- 20 compositions testées (3 nouvelles par pièce + l'actuelle).
**Résultat** :
- écarts à la toupie de base : Base en plomb +0,03, ailettes −0,15, spirale +0,2, Âme ressort +0,5 (au lieu de +1,8) ;
- Âme cyclone interpolée (Perte de vitesse +1,6) ;
- publié.

## 2026-12-05 — Tutoriel : bulles qui se ferment, lancer en 2 étapes, écran VS
**Prompt optimisé** : *Rôle* : dev UI/gameplay. Dans le tutoriel (src/tutoriel.js) : 1) une bulle violette disparaît quand on la touche ; 2) expliquer le lancer en 2 étapes : toucher le lanceur pour le placer, puis toucher le plateau pour diriger (garder appuyé = jauge, relâcher = lancer), texte adapté PC/tactile, doigt 👆 sur le lanceur ; 3) ajouter la préparation de combat (écran VS, bouton PRÊT) aux duels du tutoriel, avec une bulle qui l'explique. Vérifier PC + Pixel 7.
**Fait** : bulle fermée au toucher (le doigt reste) ; étapes « place » (événement émis par launcher.js) et « lance », avec saut si on lance directement ; écran VS dans le tutoriel (30 s max au lieu de 6) + bulle « Préparation du combat » ; bulle et doigt au-dessus de l'écran VS ; testé PC + Pixel 7 sans erreur ; publié.

## 2026-12-05 — Jauge du tutoriel, rebond des bords, écran noir sur Pixel, lag des duels
**Prompt optimisé** : *Rôle* : dev gameplay/perf web. 1) La jauge de puissance n'apparaît pas dans le tutoriel : la rendre visible. 2) Bord de base plus rebondissant (on finit souvent collé au mur). 3) Un ami sur Google Pixel a un écran noir sans navigation : chercher un bug probable et rendre la panne diagnosticable. 4) Encore du lag en duel : accepter un petit délai avant le combat pour pré-charger et obtenir un combat fluide. Vérifier PC + Pixel 7.
**Fait** : 1) la bulle du tutoriel (z-index relevé) recouvrait la jauge : elle s'efface pendant la visée ; 2) Rebond de base 60 → 75 % (REBOND_BASE, perte de rotation au bord inchangée) ; 3) écran de panne au démarrage (erreurs, WebGL, appareil, boutons Recharger / Effacer les données), message si le contexte 3D est perdu, contexte WebGL de l'écran VS libéré (forceContextLoss) ; cause exacte sur le Pixel non reproduite ; 4) toupies du duel pré-créées pendant l'écran VS et dessinées sous le plateau ; arrêt sur image réservé aux gros coups, particules plafonnées. Mesure (rendu logiciel) : pire image au lâcher ~550 ms → ~95 ms. Publié.

## 2026-12-05 — Écran noir du Pixel : capture de l'écran de panne
**Prompt optimisé** : *Rôle* : dev perf web mobile. D'après la capture (Android 10, Chrome 158, « contexte graphique perdu », puis « AUCUN WebGL », 17 onglets), corriger la cause : mémoire graphique épuisée, et rendre la reprise possible.
**Fait** : écran VS : un seul contexte 3D réutilisé (avant : un par duel), allégé sur téléphone ; inspecteur : contexte créé à la 1re ouverture ; téléphone à ≤ 4 Go de mémoire : qualité « basse » d'office ; après une perte de contexte : redémarrage en qualité minimale + message adapté (fermer des onglets, fermer complètement Chrome) ; boutons de l'écran de panne lisibles. Testé (Pixel 7 simulé) ; publié.

## 2026-12-05 — Question : « alléger tout ça » ?
**Prompt optimisé** : *Rôle* : dev perf web mobile. Expliquer simplement, sans jargon, ce que veut dire « alléger » la 3D pour les téléphones dans la correction précédente.
**Fait** : explication donnée (moteurs 3D en double, qualité d'image, rien de supprimé du jeu).

## 2026-12-05 — Écran noir : c'est un Google Pixel 10 Pro
**Prompt optimisé** : *Rôle* : dev graphismes web mobile. Le téléphone de l'ami est un Pixel 10 Pro (puce graphique Imagination PowerVR, pas un vieux Pixel : « Android 10 » est la version masquée de Chrome). Trouver quel effet 3D fait planter son pilote, et le faire jouer quand même.
**Fait** : page diag.html (teste un à un : rendu simple, ombres, PMREM, HDRI, vernis, irisation, velours, bloom, vraie toupie, 2e contexte ; retient l'étape du plantage même après un crash) ; mode sûr (src/compat.js) automatique sur PowerVR/Imagination, après une perte de contexte ou avec ?sur : sans ombres, halo, reflets calculés, vernis/irisation/velours ni anticrénelage ; ?complet le désactive. Testé ; publié.

## 2026-12-05 — Diagnostic du Pixel 10 Pro : tout passe
**Prompt optimisé** : *Rôle* : dev graphismes web mobile. La page diag.html passe entièrement sur le Pixel 10 Pro (PowerVR D-Series DXT-48-1536, 8 Go) : aucun effet isolé ne plante. Localiser le plantage dans le vrai jeu.
**Fait** : fil d'Ariane (dernières étapes : écrans, manches, écran VS, ouverture de boîtes, perte de contexte) et état de la carte graphique (shaders, textures, géométries, dessins, résolution, mode sûr) affichés sur l'écran de panne ; testé ; publié.

## 2026-12-05 — Double lancer de la boutique : plus cher, 2 toupies au plus, rotation entière
**Prompt optimisé** : *Rôle* : game designer / dev. L'offre mythique « Double lancer » (Multi-lancer) de la boutique : la rendre plus chère, sans réduire la rotation des toupies, et garder 2 toupies au maximum.
**Fait** : prix 220 → 320 💰 ; 2 toupies au plus (avant 3 avec l'engrenage double) ; l'offre ne sort plus si l'engrenage double donne déjà 2 toupies (joueur et bots) ; rotation entière vérifiée (multiRotation et multiPartage à 1) et textes corrigés (la stat affichait « −30 % de rotation chacune », périmé). Publié.

## 2026-12-05 — Multi-lancer sans limite, prix exponentiel
**Prompt optimisé** : *Rôle* : game designer / dev. Annuler la limite de 2 toupies : l'engrenage double et l'offre mythique Multi-lancer s'additionnent, l'offre se rachète sans fin (3, 4… toupies), aucune rotation retirée ; prix exponentiel : environ 400 💰 pour la 2e toupie, beaucoup plus pour la 3e.
**Fait** : prix 400 × 2,5^achats (400, 1000, 2500, 6250…), achats illimités, plus de plafond de toupies ; 1 achat = exactement 1 toupie (pas de dégressivité) ; rotation entière vérifiée en jeu (3 toupies à pleine rotation) ; textes mis à jour. Publié.

## 2026-12-05 — La danse seulement en fin de course
**Prompt optimisé** : *Rôle* : dev gameplay. La « danse » (dérive aléatoire) ne doit s'activer qu'à l'approche de la chute (environ 20 % avant le seuil), pour qu'une toupie très endurante et lourde puisse rester immobile au centre.
**Fait** : danse nulle tant que la marge avant la chute dépasse CHOC.danseSeuil (20 %), puis croissante jusqu'à la chute, × 20 g ÷ poids (une lourde vacille moins) ; avant, elle dansait d'autant plus qu'elle tournait vite. Mesuré : immobile jusqu'à 20 %, fin de course 0,135 m/s (standard) contre 0,04 m/s (lourde). Le flair vers les cafards (contre les cafards) est inchangé. Aide mise à jour ; publié.

## 2026-12-05 — Lanceur double : vérification et équilibrage (simulation)
**Prompt optimisé** : *Rôle* : équilibrage. Vérifier si le lanceur double (engrenage double) est équilibré : dégâts liés à la vitesse de rotation, lancer beaucoup moins fort. Simulation d'agents (50 % avec le lanceur double, 80 % de lancers parfaits, bonne visée, achats jusqu'à épuisement de l'argent), puis équilibrage.
**Fait** : dégâts sur les cafards × rotation (comme en duel) ; simulateur corrigé (il ne lançait qu'une toupie par joueur) + options DOUBLE et PARFAIT + tests/equilibrage/double-analyse.py ; référence 252 parties / 2016 agents : double 3,70 contre 5,35 (trop fort) ; balayage de IMPACT.multi (0,3 → 2,2) : 0,5 équilibre (4,53 contre 4,48, 50 % de duels) ; le lanceur double part à 231 tr/min et 0,58 m/s (avant 307 et 0,69). Publié.

## 2026-12-05 — Erreur d'affichage des PV en fin de duel
**Prompt optimisé** : *Rôle* : dev UI. En fin de duel, la barre de la toupie gagnante montrait plus de 50 %, la fin annonçait 42 % et retirait 53 PV : rendre les trois chiffres cohérents.
**Fait** : cause 1 : la barre comptait la vie entre le seuil de chute et le départ ((rotation ÷ départ − seuil) ÷ (1 − seuil)), la fin comptait la rotation au-dessus du seuil (sans ÷ (1 − seuil)) ; cause 2 : l'étiquette affichait « ×2 (étape 6+) » alors que le multiplicateur était ×1,25. Désormais un seul % (celui de la barre) partout ; multiplicateur ×1 avant l'étape 6, ×2 ensuite (mêmes PV en moyenne) ; étiquette « X % de vie restante » ou « X % × 2 (étape N) » ; duels simulés entre bots et simulateur alignés. Vérifié sur 4 duels (écart ≤ 1,5 point, dû au ralentissement pendant le calcul) ; publié.

## 2026-12-05 — Game design des dégâts max, stats 100 % linéaires, nettoyage complet, rééquilibrage
**Prompt optimisé** : *Rôle* : game designer + dev. 1) Décider de combien doit être le pire 1er coup (attaque max contre la toupie qui encaisse le moins) pour offrir un maximum de choix, avec des toupies « cheatées » possibles en y mettant beaucoup d'argent. 2) Toutes les stats linéaires, sans maximum ni adoucissement, une seule formule partout. 3) Reprendre le code de A à Z, retirer le superflu et les mécaniques abandonnées. 4) Refaire l'équilibrage et publier.
**Fait** : cibles (docs/DESIGN-STATS.md) : base 23 %, pièces seules ~60 %, one-shot garanti pour ~2 700 💰 d'achats en attaque ; PENTE_GLOBALE 0,19, niveau acheté = 0,5 niveau de pièce ; probabilités linéaires (critique plus fort au-delà de 100 %) ; bords linéaires ; nettoyage : mort subite, paramètres neutres (cuvette, glissement, Agressivité, rebondStat, souffleDuel, multiPartage…), historiques IMPACT, AJUST_PIECES, CORRECTIF_MESURE, ancien texte d'aide ; rééquilibrage : VALEUR_STATS remesurées (1000 parties), niveau acheté 0,6 ; duels serrés → PV d'un duel ×4/×8 (parties 26 → 13 étapes) ; engrenage double 264 tr/min / 0,57 m/s ; contrôle 300 parties : écart-type des places 0,448, duels 20,9 s, aucun sous 10 s ; pire 1er coup 52 % (16 achats/stat : 97 %). Publié.

## 2026-12-05 — Question : calcul de l'endurance sans contact
**Prompt optimisé** : *Rôle* : game designer. Expliquer simplement comment est calculée l'Endurance (durée de rotation) d'une toupie sans contact, d'après le code actuel, avec des exemples chiffrés.
**Fait** : explication avec la formule et des exemples calculés par le jeu (stats.js).

## 2026-12-05 — Dégâts de fin de duel : 11 % restants doivent faire 11 PV
**Prompt optimisé** : *Rôle* : dev gameplay. Une défaite a retiré ~100 PV alors que la toupie gagnante n'avait plus que 11 % de vie : appliquer la règle « X % de vie restante au gagnant = X PV perdus », sans multiplicateur.
**Fait** : cause = multiplicateur ×4 / ×8 (étape 6+) ajouté au rééquilibrage pour raccourcir les parties ; retiré (multDegats = 1), aide mise à jour ; vérifié sur 4 duels (−4, −2, égalité 5, −4 PV). Conséquence : duels serrés → parties plus longues (~26 étapes en simulation). Publié.

## 2026-12-05 — 100 PV perdus à l'étape 2 avec 11 % ; dégâts reçus par le lanceur double
**Prompt optimisé** : *Rôle* : dev gameplay. Trouver pourquoi une défaite à l'étape 2 a retiré ~100 PV avec 11 % de vie affichée, et vérifier si le lanceur double modifie les dégâts reçus.
**Fait** : incohérence trouvée avec plusieurs toupies : la barre affichait la MOYENNE des toupies, les PV comptaient la SOMME ÷ √n (×1,41 avec 2 toupies), en plus du ×4 de l'étape 2 (retiré juste avant) ; PV = moyenne (= la barre) partout ; le HUD du duel affiche maintenant le % de vie (puis tr/min et Endurance en s). Lanceur double : aucune formule spéciale ; ses toupies tournent moins vite (264 tr/min), donc un même coup (en tr/min) leur retire plus de % de vie (41 % contre 23 % au 1er coup). Vérifié en jeu ; publié.

## 2026-12-05 — Multiplicateur de dégâts : seulement ×2 à partir de l'étape 6
**Prompt optimisé** : *Rôle* : dev gameplay. Les PV perdus en fin de duel = % de vie restant au gagnant, multiplié uniquement par 2 à partir de l'étape (manche) 6, aucun autre multiplicateur.
**Fait** : multDegats = ×1 puis ×2 dès l'étape 6 ; ancienne règle en vies (multijoueur) alignée (le ×3 de l'étape 10 retiré) ; texte « défaite : −1 ❤️ » périmé remplacé ; aide mise à jour ; publié.

## 2026-12-05 — Améliorations trop faibles : ×3, et mise en ligne
**Prompt optimisé** : *Rôle* : équilibrage. Les améliorations (pièces de l'atelier et achats en partie) sont presque invisibles : les rendre 3 fois plus fortes et publier tout de suite.
**Fait** : pente globale 0,19 → 0,57 (×3), niveau acheté 0,6 : 1 niveau de Rotation +10,8 %, lot de boutique +19,5 % ; toupie de base inchangée (23 % au 1er coup) ; pire 1er coup avec les pièces seules 151 % ; publié tout de suite, coût des pièces encore celui mesuré à 0,19 (rééquilibrage en cours, republication ensuite).

## 2026-12-06 — Améliorations ×2,5, arène de duel plus petite (plus de contacts)
**Prompt optimisé** : *Rôle* : équilibrage. Améliorations ×2,5 (au lieu de ×3) ; plus de contacts dès le début des duels (les joueurs « investissement » évitaient le combat) : d'abord réduire la taille des arènes de duel plutôt que les creuser ; rééquilibrer et publier.
**Fait** : pente globale 0,475 ; arène de duel 0,55 → 0,4 pour tous les terrains (2 → 3,5 contacts par duel, 18 → 5 % sans contact) ; caméra et décors des terrains à l'échelle ; simulateur : duels dans l'arène de duel + comptage des contacts ; creux d'arène réglable mais à 0 (pente 1 testée : 6,6 contacts) ; VALEUR_STATS remesurées ; engrenage double 241 tr/min / 0,55 m/s ; contrôle : écart-type 0,444 (300 parties), duels 17,9 s, 15,9 étapes, lanceur double 4,34 contre 4,57. Publié.

## 2026-12-06 — Recadrer la boutique ; effets invisibles en duel entre joueurs (iPhone)
**Prompt optimisé** : *Rôle* : dev 3D/réseau. 1) Recadrer la boutique 3D sur téléphone et PC. 2) En duel entre joueurs, le laser, la bobine Tesla, etc. ne s'affichent pas (signalé sur iPhone) : trouver et corriger.
**Fait** : 1) caméra de la boutique calculée : comptoir, produits et enseigne au centre de la zone libre (à droite du panneau sur PC, au-dessus sur téléphone), à la bonne distance ; vérifié PC + Pixel 7. 2) bug reproduit en duel multijoueur à 2 onglets (pas propre à l'iPhone) : l'hôte envoyait les lasers, mais la liste des lasers reçus n'était pas créée en partie multijoueur → aucun laser chez l'autre ; corrigé (0 → 4 lasers affichés) ; la traînée de feu, jamais envoyée, est redessinée chez l'invité le long du trajet de la toupie (visuel seulement). Publié.
## 2026-12-06 — Refonte graphique : pièces toutes uniques, boîtes, animation de sortie, effets en duel sur téléphone
**Prompt optimisé** : *Rôle* : artiste 3D et dev Three.js.
- Rendre toutes les pièces uniques : 19 groupes partagent aujourd'hui une forme et ne diffèrent que par la couleur.
- Refaire le visuel des boîtes de la boutique (couleurs flashy).
- Rendre la sortie de la pièce plus épique (suspense, puis révélation).
- Vérifier que les lasers, éclairs et toiles se voient en duel joueur contre joueur sur téléphone, iPhone compris.
**Fait** : chantier confié à une nouvelle session dédiée (règle 4 : une session par chantier), avec la liste exacte des formes partagées et la piste des éclairs en lignes de 1 px.

## 2026-12-06 (soir, PC de Louis) — Refaire dans Blender les pièces listées dans ETAT.md
**Prompt optimisé** : *Rôle* : artiste 3D (Blender 5.3, scripts bpy) et dev Three.js. Cloner toupie-cafard-2 sur le PC de Louis, lire ETAT.md, et refaire dans Blender les pièces de la liste « À FAIRE PLUS TARD » : Âme dragon (tête plus massive, gueule ouverte à 40°, couronne de 5 à 7 pics, cou plus épais en S, arcades lourdes — d'après la photo de référence de Louis), Base plume (détails et texture), Couronne tirelire (anneau de céramique rose à fentes) et Pointe pièce d'or (pièce sur sa tranche + collier). Règle 5 : chaque forme explique ses stats. Livrables : scripts Blender, .glb, branchement dans topMesh.js, vérification en jeu, publication, puis topo dans ETAT.md pour la session Cloud.
**Fait** : `outils/blender/pieces4.py` (base plume en volant de badminton à 16 plumes texturées, couronne tirelire en céramique, pointe pièce d'or frappée et pincée) + Âme dragon v4 dans `ames2.py` ; `topMesh.js` : modèles par id (`nomModele`), texture `plume`, matériaux céramique / or ; vérifié dans le jeu local (inspection des 4 pièces + toupie montée, aucune erreur) ; `outils/serveur-local.js` ; topo dans ETAT.md. Publié.

## 2026-12-06 — Refonte graphique : pièces toutes uniques, boîtes mystère, ouverture épique, effets en duel sur téléphone
**Prompt optimisé** : *Rôle* : artiste 3D + dev Three.js. 1) Plus aucune pièce ne partage la forme d'une autre (19 groupes listés) : silhouette propre, textures, cohérente avec ses stats (règle 5) ; revoir couronne tirelire, pointe pièce d'or, base plume. 2) Refaire le visuel des boîtes mystère (couleurs flashy). 3) Ouverture épique : tremblement, lumière de la rareté qui filtre, suspense croissant, éclat + particules. 4) Vérifier côté invité, sur téléphone, lasers / éclairs Tesla / toiles. Aucune valeur d'équilibrage modifiée ; tests PC + Pixel 7 ; publier.
**Fait** : `src/piecesUniques.js` (24 pièces dessinées en procédural, remplacent forme partagée + signature ; fusion avec les modèles Blender de Louis pour plume, tirelire et pièce d'or) ; lanceur : engrenages rouillé (dents ébréchées, rouille) et horloger (dents fines, rubis), ressorts matelas (fil méplat ovale), spirale (volute), titane (24 spires fines) ; matières `plume` et `rouille` ; galerie de contrôle `tests/galerie.html`. Boîtes : bandeau holographique, arêtes néon, ruban noué, « ? » lumineux, décor des emballages (soleil, étincelles, damier). Ouverture : ruban qui saute, tremblement, fuites de lumière, suspense de 0,35 à 2,15 s selon la rareté (les meilleures en dernier), éclat (flash, onde, 26 à 180 particules, colonne de lumière dès épique), récap déclenché à la fin réelle de l'animation ; caméra reculée en portrait. Duel : effets bien relayés (testé à 2 onglets Pixel 7) ; éclairs déjà en bandes, élargis (cœur 6 mm, halo 2,6 cm) et allongés à 0,55 s. Âme dragon non refaite (Blender sur le PC de Louis).

## 2026-12-06 — Le ruban doit se dénouer, pas sauter
**Prompt optimisé** : *Rôle* : animateur 3D Three.js. Au 1er clic, le ruban de la boîte mystère se dénoue (on tire un pan, les boucles se défont, les 4 bras glissent et retombent sur la table) au lieu de sauter d'un bloc ; vérifier PC + Pixel 7, publier.
**Fait** : ruban en 4 bras articulés (charnière au pied + charnière sur l'arête du couvercle) et nœud animé (`denouer`, ouverture3d.js) : pan tiré 0–0,45 s, bras qui se déplient et tombent 0,35–1,25 s, puis effacement (sinon ils traversaient les boîtes voisines).

## 2026-12-06 — Cadrage de la vue éclatée (âme sous les stats sur iPhone)
**Prompt optimisé** : *Rôle* : dev Three.js (caméra de l'atelier). Sur téléphone, quand on choisit un emplacement (âme…), toute la toupie éclatée doit tenir dans la zone libre entre le bandeau des stats et le panneau des pièces ; idem lanceur et PC ; publier.
**Fait** : `cadrerBoite` (atelier3d.js) : projection des 8 coins de la vue éclatée avec la vraie caméra, recul trouvé par dichotomie et visée recentrée dans la zone libre mesurée (remplace les coefficients approximatifs) ; vérifié Pixel 7 (6 emplacements), iPhone SE, PC 1000×650.

## 2026-12-07 — Refaire l'écran Boutique (boutons, ergonomie)
**Prompt optimisé** : *Rôle* : designer UI/UX + dev front. Refaire le panneau Boutique et la fenêtre d'achat : boutons clairs et hiérarchisés, prix lisibles, plus de fenêtre posée sur le comptoir ; PC + Pixel 7 ; aucune règle de jeu changée.
**Fait** : cartes produits colorées (icône, contenu, pastille de prix, « Il manque X » si trop cher, badge « 1 offerte ») ; solde en pastille ; stock et bouton Ouvrir regroupés (masqué sans boîte) ; jauge de la garantie légendaire ; bouton de test discret ; confirmation en fenêtre centrée sur un voile (prix, solde après achat, « Acheter et ouvrir » en grand, « Acheter et garder » en second, ✕ / Échap / clic à côté, Entrée).

## 2026-12-07 — Barre noire qui scintille sur les boîtes
**Prompt optimisé** : *Rôle* : dev Three.js. Retirer la bande noire scintillante au bas des boîtes de la boutique ; vérifier ; publier.
**Fait** : bandeau holographique (métal irisé, rendu noir et clignotant) retiré des emballages de la boutique et des boîtes de l'écran d'ouverture ; la ligne « 5 pièces mystère » qu'il masquait réapparaît ; vérifié PC + Pixel 7.

## 2026-12-07 — Taux de drop mythique à 1/500
**Prompt optimisé** : *Rôle* : game design / économie. Baisser le tirage du rang mythique à 1 chance sur 500 par boîte (pièce mythique et bureau mythique) ; skins (doublons au niveau 5) inchangés ; publier.
**Fait** : `CHANCE_PIECE_MYTHIQUE` et `CHANCE_BUREAU` 0,01 → 0,002 (src/data/pieces.js).

## 2026-12-07 — Roue du skin mythique ; plus de nœud sur le paquet de la boutique
**Prompt optimisé** : *Rôle* : dev gameplay/UI. Quand une pièce déjà au niveau 5 ressort d'une boîte, ce doublon devient un skin tiré au hasard parmi les familles pas encore possédées : le montrer par une roue qui tourne et s'arrête sur le skin obtenu (familles possédées grisées), avant le récapitulatif ; une roue par skin. Retirer aussi le ruban/nœud du petit paquet en boutique (garder le ruban qui se dénoue à l'ouverture). PC + Pixel 7 ; publier.
**Fait** : `roueSkin` (main.js) : roue des 8 familles dessinée sur un canevas, 5 tours puis arrêt sur la famille déjà tirée (`lot.deja` = familles grisées, ouverture3d.js), cliquetis à chaque secteur, son du skin à l'arrêt, bouton « Super ! » ; règles inchangées. Petit paquet de la boutique : ruban adhésif au lieu du ruban noué.

## 2026-12-07 — Retirer le bandeau « MODE TEST » omniprésent
**Prompt optimisé** : *Rôle* : dev interface. En mode test, le bandeau violet « 🧪 MODE TEST — sauvegarde mise de côté », fixé en haut de l'écran, est affiché partout (PC et téléphone) et gêne : le retirer, sans toucher au fonctionnement du mode test.
**Fait** : règle CSS `body.mode-test::after` supprimée (index.html) ; la classe `mode-test` reste (repère pour les tests) ; le mode test se voit dans ⚙️ Réglages (« 🧪 Quitter le mode test ») et aux 100 000 écrous. Vérifié PC + téléphone ; publié.

## 2026-12-07 — Dégâts : minimum de PV disparu, stats redevenues faibles, lignes manquantes
**Prompt optimisé** : *Rôle* : dev gameplay / équilibrage. Louis a l'impression que des lignes ont disparu dans les dégâts, que les stats sont redevenues faibles et qu'il n'y a plus de dégât minimum. Vérifier l'historique ; puis, selon ses réponses : remettre 5 PV minimum par défaite (×2 dès l'étape 6), revenir aux améliorations ×3, remettre la ligne manquante de l'écran de fin de duel.
**Fait** : historique vérifié (aucun commit depuis le 6/12 1 h ne touchait dégâts ni stats : le minimum avait été retiré le 3/12, le ×2,5 décidé le 6/12, et la ligne « minimum 5 PV » de fin de duel était partie avec le minimum) ; `degatsPV` = max(5, % restant) × 2 dès l'étape 6, ligne « X % → minimum 5 PV » remise, textes de l'aide et du prochain duel ; `PENTE_GLOBALE` 0,57 (pire 1er coup 163 %) ; VALEUR_STATS à remesurer par la session Cloud. Vérifié en jeu ; publié.

## 2026-12-07 — Nerf de la Tirelire, équilibrage des toupies à argent
**Prompt optimisé** : *Rôle* : game design / économie. On gagne beaucoup trop d'argent sans jouer avec la Tirelire : mesurer l'argent passif (sans écraser de cafard, sans acheter), supprimer la croissance exponentielle des intérêts pour que le revenu sans jouer reste linéaire, puis comparer les stats d'argent (Prime, Tirelire, Nid) par niveau et préparer la grosse passe Monte-Carlo pour la session Cloud ; mettre à jour textes et aide, publier.
**Fait** : intérêts toujours plafonnés, la Tirelire monte le plafond (3 × (1 + 0,35 × PENTE × niveau), arrondi) au lieu de le supprimer ; `tauxInteret` retiré ; textes (stat, impact, panneau des stats, bilan de manche, aide, config) à jour. Outils `tests/equilibrage/argent-passif.mjs` et `argent-actif.mjs`. Âme dragon niv 1 sans jouer en 45 manches : 406 000 → 272 💰. Remesure des VALEUR_STATS (tirelire, prime, nid) confiée à la session Cloud (ETAT.md).

## 2026-12-07 — Tirelire : tester avec un joueur qui thésaurise
**Prompt optimisé** : *Rôle* : équilibrage / outils de test. Pour mesurer la vraie force de la Tirelire, le robot ne doit pas acheter : il garde son argent et ne dépense qu'à partir de 1000 💰, et alors seulement 50 % ; sa toupie prend toutes les meilleures pièces Tirelire. Comparer l'ancienne et la nouvelle règle, et ajouter ce joueur au Monte-Carlo.
**Fait** : `tests/equilibrage/argent-thesaurise.mjs` : ancienne règle, 6 831 💰 dépensés à la manche 20 contre 237 (×29) ; règle actuelle (plafond), 1000 💰 jamais atteints. Option `THESAURISE=1` dans `tests/monte-carlo.js` (joueur 0), à lancer en Cloud.

## 2026-12-07 — PV retirés plus élevés que le % affiché sur la jauge
**Prompt optimisé** : *Rôle* : dev gameplay / débogage. En duel, ma toupie gagnante avait environ 30 % de durabilité affichée et l'adversaire a perdu 43 PV au lieu d'une trentaine : trouver l'écart entre le % affiché et le calcul des dégâts, corriger pour que % affiché = PV retirés, vérifier, publier.
**Fait** : le texte de la jauge (fx.js) montrait (rotation − seuil) au lieu de (rotation − seuil) ÷ (1 − seuil) ; corrigé, jauge = barre = PV (vérifié : seuil 30 %, rotation 60 % → « 43 % » et 43 PV).

## 2026-12-07 — Lasers et toile figés pendant l'attente des autres joueurs
**Prompt optimisé** : *Rôle* : dev multijoueur / affichage. Capture : pendant « En attente des autres joueurs (1/2 prêts) », les lasers et une toile du lancer précédent restent figés sur le plateau. Vider le plateau (sauf les cafards) à chaque attente, vérifier, publier.
**Fait** : `plateauVide()` (match.js) appelée dans les 3 attentes ; `viderToilesToupies()` (bugs.js) ; les lasers de l'ami sont aussi vidés.

## 2026-12-07 — Grosse passe : code resimplifié, stratégies de bots par build, lisibilité, fin de duel épique
**Prompt optimisé** : *Rôle* : lead dev + game designer + stratège de bots. 1) Reprendre tout le code et le simplifier sans rien enlever. 2) Imaginer une stratégie par build (ex. Banquier : n'achète que de la Tirelire, garde son argent, dépense quand ses PV sont en danger sans casser ses intérêts ; Assaut : agressif tôt pour tenir un top 4/6), la faire jouer aux bots, et s'en servir pour équilibrer les toupies entre elles ; l'argent (Tirelire…) reste trop fort, Nid et Combo un peu forts. 3) Pièces : montrer les décimales (1,2 g → 1,4 g) et un maximum d'infos ; carte = stats seules, description derrière une petite icône ; menus plus simples et rapides à lire. 4) Duel : à la 1re chute tout se fige, % affiché = PV retirés (2, 3, 4 toupies), trouver pourquoi 21 % affichés ont fait 29 PV ; animation épique (zoom sur la toupie qui tombe, « toupie gagnante », puis dégâts). 5) Plus de délai au lancement entre deux joueurs (téléphones lents). PC + téléphone ; publier.
**Fait** : `src/outils.js` ($, esc, melanger), code mort retiré ; 10 stratégies (`docs/STRATEGIES-BOTS.md`, `src/data/strategies.js`, moteur `src/strategies.js`, 75 % des bots) et tournoi `tests/equilibrage/tournoi-strategies.mjs` ; nerfs Tirelire 0,35 → 0,25, Nid ×0,85, Combo 0,035 → 0,03 ; `nb()` (décimales) dans toutes les stats, cartes avec ℹ️, offres « avant → après » ; duel figé à la chute, zoom puis bandeau gagnant puis PV ; 3-2-1 « COMBAT ! » entre humains. Le 21 %/29 % venait de la jauge, déjà corrigée.

## 2026-12-07 — Âme du dragon refaite proprement (tête), avec un agent critique
**Prompt optimisé** : *Rôle* : artiste 3D Blender. Rouvrir l'âme du dragon et passer beaucoup de temps sur la tête : la rendre jolie, retravailler visuel et texture, AUCUN creux entre les formes ; un agent critique juge à chaque passe si ça ressemble à un dragon.
**Fait** : `outils/blender/dragon5.py` : chair fondue en une seule surface (remaillage voxel + lissage), UV le long de la colonne pour les écailles du jeu ; 3 passes avec l'agent critique (ressemblance 5 → 6 → 7/10, beauté de la tête 4 → 6/10) : arcades en V, grands yeux en amande à pupille fendue, museau plus court et épais, mâchoire raccordée par la joue, crocs plantés dans les lèvres, langue plate, 5 pics en couronne, ailes plus grandes, queue effilée.

## 2026-12-07 — Les pièces changent plus les stats (force 0,6)
**Prompt optimisé** : *Rôle* : game design / équilibrage. Remonter la force des pièces de 0,45 à 0,6 pour que chaque pièce change nettement les stats ; vérifier le budget des pièces, le pire 1er coup et le tournoi des stratégies ; vérifier en jeu ; publier.
**Fait** : `FORCE_PIECES` 0,6 (src/data/pieces.js) ; budget des pièces OK ; pire 1er coup 163 % → 231 % ; classement du tournoi inchangé ; carte Base au trésor : Prime +9,2 % → +12,3 %.

## 2026-12-08 — Grande passe d'équilibrage : valeur des stats et prix des améliorations, avec des bots stratèges
**Prompt optimisé** : *Rôle* : game designer / équilibrage. Relancer une grande passe Monte-Carlo en vraie physique où chaque bot joue sa stratégie de build ; en déduire la valeur de chaque stat (1 g = x points, +10 % de dégâts = y points…) et ne changer QUE le prix des améliorations, les unes par rapport aux autres (aucune formule de stat ne bouge), pour un jeu agréable et assez linéaire. Puis, sans rien modifier, faire réfléchir des agents critiques (game designer, joueur compétitif) sur comment mieux récompenser les toupies « early » contre les cafards en partie à 8 (en 1 contre 1 elles gagnent, à 8 elles se font rattraper par les égalités), et rendre un topo très bref.
**Fait** : Monte-Carlo dans les onglets du navigateur (pas de Python sur le PC) : 1 067 parties à 8 bots stratèges + grille de stats ; nouveaux outils `valeurs-depuis-agregat.mjs`, `melanger-valeurs.mjs`, `prix-depuis-valeurs.mjs`. Endurance, Inertie, Puissance, Poids valaient bien plus que leur prix (Marathonien 1er à 63 %) → prix ×2 ; Précision ×1,7, Souffle ×1,4 ; argent (Prime, Tirelire, Veine, Chance, Combo) et Blocage, Arc, Toile ×0,6-0,7 (`PRIX_VALEUR`, boutique.js). VALEUR_STATS mélangées à moitié (ancienne × nouvelle). Idées early-game : proposées seulement (topo), rien de codé.

## 2026-12-08 — Âme du dragon : aile dans le trésor, plus belles pièces, socle fantasy
**Prompt optimisé** : *Rôle* : artiste 3D Blender. L'aile du dragon traverse les pièces : la sortir du trésor ; rendre les pièces plus jolies ; refaire le socle plus fantasy (ou animé).
**Fait** : `dragon5.py` : socle de pierre taillée à anneau d'or, 12 runes lumineuses qui pulsent en jeu, 12 cristaux ; trésor en dôme de 56 pièces inclinées, 5 gemmes et une coupe ; bouts d'ailes relevés (contrôle : 0 sommet d'aile dans le trésor). GLB 1,27 Mo.

## 2026-12-08 — Âme du dragon : décimales des intérêts, pièces au niveau max dans l'atelier
**Prompt optimisé** : *Rôle* : dev UI. La carte de l'Âme du dragon affiche « +1 d'intérêts » aux niveaux 1 et 2 alors que le tableau des stats montre la différence : remettre la virgule. Dans l'atelier, chaque pièce doit s'afficher d'office à son niveau max possédé (je clique si je veux voir un niveau plus bas).
**Fait** : plafond d'intérêts décimal (`interetMax` à 0,1 près, le reste des intérêts se cumule d'une manche à l'autre : `interetsManche`) ; cartes +0,8 / +1,3 / +1,7 / +2,1 / +2,5 ; `niveauxAuMax` (save.js) à chaque ouverture de l'atelier ; inspecteur ouvert au niveau max.

## 2026-12-08 — Contre les cafards : vitesse ×2 puis ×3 automatique très tôt
**Prompt optimisé** : *Rôle* : dev gameplay. Beaucoup de joueurs attendent les autres contre les cafards : passer tout seul en ×2 puis ×3 très tôt dans le lancer, même si le joueur n'a rien touché.
**Fait** : `PARTIE.accelCafards` = ×2 à 1,5 s, ×3 à 4 s (config.js, match.js) ; le choix manuel plus rapide est gardé. Vérifié en jeu.

## 2026-12-08 — Fin de duel épique : ralenti sur la chute, % drainés vers les PV adverses
**Prompt optimisé** : *Rôle* : dev gameplay / mise en scène. À la chute (contact qui fait passer à 0 ou toupie qui tombe) : ralenti et zoom sur la toupie qui tombe ; puis retour sur MA toupie, le % restant affiché clairement, drainé en gouttes qui vont frapper les PV de l'adversaire, avec un texte qui explique.
**Fait** : ralenti ×0,25 pendant 1,5 s et zoom serré sur la toupie qui tombe (`ralentiChute`, `chuteVue`) ; le % apparaît au-dessus de la toupie gagnante (« Ta toupie tourne encore à X % → Untel perd Y PV », ligne de calcul si ×2 ou minimum) ; 14 gouttes rouges volent vers la ligne de l'adversaire, ses PV descendent goutte à goutte, fin « 💔 −Y PV ». Corrigé après essai : retour à la vitesse ×1 dès la chute (le ralenti passait en ×8) et % qui suit la toupie sans sortir de l'écran. Vérifié PC et téléphone.

## 2026-12-08 — Bug : 1 Nid acheté ne donnait aucun cafard
**Prompt optimisé** : *Rôle* : dev gameplay. (Trouvé en préparant les prix.) Le ×0,85 du Nid (7/12) faisait 1 niveau → 0,85 → 0 cafard : le retirer, le Nid s'équilibre par son prix.
**Fait** : `nid` = niveaux arrondis vers 0, sans ×0,85 (stats.js) ; prix du Nid ×1,2.

## 2026-12-08 — Topo du dernier gros chantier
**Prompt optimisé** : *Rôle* : chef de projet. Résumer à Louis, en clair et court, ce qui a changé dans le dernier gros chantier (refonte graphique du 6–7/12 et ses retouches), et signaler ce que d'autres sessions ont poussé depuis.
**Fait** : topo donné dans la conversation (aucun changement de code).

## 2026-12-08 — Pourquoi les stats ont un maximum ?
**Prompt optimisé** : *Rôle* : game designer / dev. Expliquer pourquoi les barres de stats semblent plafonnées (règle de Louis : aucun plafond artificiel), dire si le plafond est dans le calcul ou seulement à l'affichage, et proposer une correction.
**Fait** : diagnostic — barres à l'échelle du meilleur assortiment de pièces au niveau 5 (`BORNES`, `pctStat` coupe à 100 %) ; calcul sans plafond sauf Rebond ≤ 100 % (`Math.min(1, …)` dans stats.js) ; propositions envoyées à Louis, rien modifié.

## 2026-12-08 — Aucune stat ne doit avoir de maximum ; Tirelire oubliée dans le topo
**Prompt optimisé** : *Rôle* : game designer / dev. Appliquer la règle de Louis : aucune stat n'a de maximum (affichage et calcul). Retirer tous les plafonds de stats, faire déborder les barres au-delà du meilleur assortiment ; signaler clairement le changement de la Tirelire du 7/12 oublié dans le topo (plafond d'intérêts) et demander à Louis comment l'adapter.
**Fait** : Rebond sans plafond (au-delà de 100 %, le bord relance la toupie) ; taille des toiles et projection des cafards selon le poids sans maximum ; barres : échelle qui s'agrandit au-delà du meilleur assortiment, trait blanc = ancien maximum, barre dorée (`echelle`, `repere`, ui.js) ; textes d'aide mis à jour. Tirelire (intérêts plafonnés depuis le 7/12) : question posée à Louis, rien changé.

## 2026-12-08 — Plus aucun maximum (rappel de Louis)
**Prompt optimisé** : *Rôle* : dev gameplay. Aucune stat ne doit être bloquée à 100 % ni avoir de maximum : Rebond et toutes les autres ; vérifier tout le code, publier.
**Fait** : Rebond, barres, toiles, projection déjà déplafonnés (828208e) ; Second souffle : la rotation rendue peut maintenant dépasser la rotation de départ (plus de `Math.min(rotationMax)`). Restent à trancher avec Louis : intérêts de la Tirelire (le revenu est borné par la stat, qui elle n'a pas de maximum) et souffle ÷2 à chaque fois (total borné à 2 × la stat).

## 2026-12-08 — Précision négative = plus de lancer parfait
**Prompt optimisé** : *Rôle* : dev gameplay/UI. Une stat peut devenir négative : une Précision négative supprime le lancer PARFAIT jusqu'à ce que le joueur rachète assez de Précision en boutique pour repasser au-dessus de zéro ; l'appliquer et l'afficher ; publier.
**Fait** : `parfait` peut être négatif (stats.js) ; lanceur : zone = max(0, …), aucune zone si ≤ 0, et plus de largeur maximale à 90 % (au-delà de la jauge = toujours parfait) ; affichage « −X % ⛔ », barre hachurée rouge, texte « aucun lancer PARFAIT… », aide à jour. Testé : Précision −15 niveaux → zone −7,1 %, 0 lancer parfait sur la jauge. Note : avec les pièces actuelles, la protection « au moins 25 % de chaque stat » (normaliserNiveaux) empêche encore d'atteindre une Précision négative.

## 2026-12-08 — Second souffle linéaire ; Tirelire en option A (intérêts sans plafond)
**Prompt optimisé** : *Rôle* : game designer / dev gameplay. 1) Second souffle linéaire : même gain à chaque cafard écrasé ou coup porté, sans ÷2 ni total maximum. 2) Tirelire option A : intérêts = argent gardé × taux bas, sans plafond, la Tirelire monte le taux linéairement. Textes, bots, tests à jour ; publier.
**Fait** : souffle = souffle × rotation de départ à chaque fois (physics.js), `souffleMax` retiré ; `TAUX_INTERET` 5 %/manche × (1 + 0,25 × pente × Tirelire), `tauxInteret` remplace `interetMax` (stats, ui, bilan, aide, config, stratégies : garde = part de l'argent selon le taux, bots, monte-carlo). Argent sans jouer en 30 manches (argent-passif.mjs) : 167 💰 sans Tirelire, 460 Âme dragon niv 5, 5 231 toupie 100 % Tirelire niv 5 (ancien bug : 406 000). Équilibrage complet (Monte-Carlo) à refaire avec ces deux règles. « 384 erreurs » de tests/equilibre.mjs : déjà présentes avant.

## 2026-12-08 — Les bords peuvent faire accélérer la toupie
**Prompt optimisé** : *Rôle* : game designer / dev physique. Supprimer la règle « une toupie ne peut pas accélérer sur un bord » : un bord rebondissant (trampoline) la fait toujours accélérer, davantage avec du Rebond ; un bord normal la ralentit, sauf avec énormément de Rebond (accélération possible en théorie mais très dure à atteindre). Textes et ETAT à jour ; publier.
**Fait** : nouvelle stat interne `vitesseBord` = 75 % × (1 + 0,01 × pente × L) pour les bords normaux (100 % vers 58 niveaux de Rebond) ; trampoline : vitesse × (1 + 5 % × (2 − q)) (+5 % de base, +10 % à q = 0, sans maximum) ; `rebond` garde la protection de rotation. Textes (stat, aide, terrain Rebond, DESIGN-STATS, ETAT) : règle « jamais plus vite que son lancer / un bord ne relance pas » retirée. Vérifié : 0 → 75 % / +5 %, 60 niveaux → 101 % / +25,5 % ; duel lancé sans erreur.

## 2026-12-08 — Équilibrage rapide estimé après la levée des plafonds (sans bots)
**Prompt optimisé** : *Rôle* : équilibreur. Sans simulation de bots, estimer à partir des mesures précédentes les nouvelles valeurs des stats touchées par la levée des plafonds (Souffle linéaire, Tirelire option A, Rebond/bords, zone PARFAIT, poids) : `VALEUR_STATS` (budget des pièces) et `PRIX_VALEUR` (boutique) ; vérifier avec les tests de calcul ; publier.
**Fait** : Souffle ×1,8 (gain total d'un lancer ≈ 5 cafards au lieu de 1,94 g ; duel 3,5 coups au lieu de 1,82 g) : valeur 0,557 → 1,0, prix 1,4 → 2,5. Tirelire : modèle argent-actif (ancien vs nouveau : +3 niv 29 → 15 💰, +12 niv 65 → 58 💰) mais intérêts sans plafond pour qui garde (5 231 💰 sans jouer en 30 manches, toupie 100 % Tirelire niv 5) : valeur 0,191 → 0,23, prix 0,6 → 0,7. Rebond : la vitesse sur bord normal ne vaut plus que ¼ (pente 0,04 → 0,01), rotation et trampoline inchangés par niveau : valeur 0,136 → 0,09, prix 0,85 → 0,6. Précision, poids : effet négligeable, inchangés. Pièces rééquilibrées automatiquement (normaliserNiveaux). budget-pieces OK, pire 1er coup 238 %. Revenu de base −10 % (intérêts de base 5 % au lieu de 3 💰 fixes). À confirmer par une vraie passe Monte-Carlo.

## 2026-12-08 — Second souffle : retour du ÷2 (erreur corrigée)
**Prompt optimisé** : *Rôle* : game designer / dev gameplay. Le souffle linéaire faisait tourner la toupie à l'infini : remettre la division par 2 à chaque cafard ou coup ; seul le gain du 1er coup monte sans maximum (ex. 120 %, 60 %, 30 %…) et la rotation peut dépasser celle du départ ; valeur et prix d'avant ; publier.
**Fait** : ÷2 remis (physics.js, 2 endroits), textes (stat, aide) ; `VALEUR_STATS.souffle` 1,0 → 0,557, `PRIX_VALEUR.souffle` 2,5 → 1,4 (valeurs mesurées avant) ; rotation toujours sans plafond au-delà du départ ; budget-pieces OK.

## 2026-12-08 — Critique et Blocage au-delà de 100 % ; audit des maximums et minimums
**Prompt optimisé** : *Rôle* : game designer / dev gameplay. Confirmer qu'aucune stat n'a de maximum ni de minimum (lister ce qui reste) ; critique au-delà de 100 % = dégâts critiques ; Blocage au-delà de 100 % = surplus converti en Second souffle, équilibré ; publier.
**Fait** : critique : déjà en place (×(1 + chance) dès 100 %, même valeur par niveau avant et après), texte de l'aide corrigé (125 % → ×2,25). Blocage : 100 % au plus de coups bloqués (tout est bloqué), surplus → Souffle à valeur égale (`CONVERSION_BLOCAGE_SOUFFLE` = valeur Blocage ÷ valeur Souffle × 0,025/0,03 ≈ 0,17 ; 70 niveaux → surplus 19,7 % → +3,4 % de souffle), texte de la stat refait (l'ancien parlait d'un Blocage dégressif). Toile : plus de taille minimale. Restent des planchers listés à Louis (PV mini 5, critique ×2 mini, ≥ 1 cafard, lancer raté ≥ 35 %, pouvoirs ≥ 0, protection des pièces ≥ 20 %).

## 2026-12-08 — Protection des 20 % retirée
**Prompt optimisé** : *Rôle* : équilibreur / dev. Retirer la protection qui réduisait les malus des pièces pour qu'aucune stat ne tombe sous 20-25 % ; vérifier que le jeu supporte les valeurs négatives ; tests et textes à jour ; publier.
**Fait** : `FACTEUR_MIN` retiré (pieces.js). Sans elle, le pire assortiment donnait masse −19 g, −493 tr/min, vitesse et perte négatives → stats PHYSIQUES en malus « en division » `g()` (÷ (1 + a·|L|), stats.js) : même effet pour un petit malus, baisse sans limite mais jamais sous zéro (pire : 6,7 g, 213 tr/min, 0,31 m/s). Précision, Prime, Combo, Tirelire restent linéaires et peuvent devenir négatives (pire : zone PARFAIT −30,7 %, prime ×−0,28, intérêts −2,7 %). budget-pieces OK (test 3 bis réécrit) ; pire 1er coup 238 % → 439 % (la pire défense est bien plus fragile). Aide à jour. Duel testé sans erreur.

## 2026-12-08 — Retour en arrière : aucune stat négative, minimum 1 %
**Prompt optimisé** : *Rôle* : équilibreur / dev. Annuler les stats négatives et les malus « en division » : remettre la protection des pièces avec un plancher de 1 % (au lieu de 20-25 %) pour toutes les stats ; le pire assortiment amène une stat à 1 % au plus bas, jamais négative ; publier.
**Fait** : `g()` retiré (stats.js, retour au linéaire × (1 + a·L)) ; protection remise (pieces.js) avec `STAT_MINI` 0,01 pour toutes les stats, Précision ajoutée à `PENTES` ; test budget « aucune stat sous 1 % » ; aide à jour (minimum 1 %, plus de Précision négative). Pire assortiment : combo 1 %, tirelire 1 %, élan 4,1 %, précision 5,7 %, lames 7,7 %, poids 11 % ; pire 1er coup 214 %. budget-pieces OK, duel testé.

## 2026-12-08 — Recalcul des pièces avec le minimum 1 % : rabot ciblé et ampleur minimale
**Prompt optimisé** : *Rôle* : équilibreur (sans bots). Recalculer toutes les combinaisons de pièces avec le plancher de 1 % : le pire assortiment doit tomber à 1 % sans écraser la valeur des pièces ; renforcer les pièces qui changent trop peu (garder la règle du budget) ; tests de calcul ; publier.
**Fait** : protection réécrite (pieces.js) : RABOT ciblé (seuls les malus extrêmes sont rabotés, plafond commun à tous les emplacements ; avant, tous les malus d'une stat étaient réduits) et correction d'un double comptage de l'Engrenage double ; AMPLEUR MINIMALE 0,55 place au niveau 5 (bonus et malus agrandis ensemble, jusqu'à ×6, 8 passes) ; 2e malus cohérent ajouté à 8 pièces bloquées par un malus déjà au plancher (Plomb, Lestée, Ventouse, Aimant : Rebond − ; Grand engrenage, Ressort souple : Précision − ; Matelas : Rotation − au lieu d'une partie de l'Élan ; Spirale : Rotation −), descriptions à jour. Effet médian 0,70 → 0,78 place, minimum 0,11 → 0,30 (engrenage rouillé) ; pire assortiment : Élan, Précision, Rotation, Combo, Tirelire à 1 % exactement. budget-pieces OK ; pire 1er coup 214 % → 317 %.

## 2026-12-08 — Bots au choix dans le mode Mêlée
**Prompt optimisé** : *Rôle* : dev gameplay/UI. Dans le salon, mode Mêlée : option pour jouer avec ou sans bots (jusqu'à 8 toupies dans l'arène) ; l'arbitre lance pour les bots ; test local à 2 onglets ; publier.
**Fait** : `compo()` (multi.js) : en Mêlée, bots jusqu'à 8 si la case est cochée ; case « Ajouter des bots jusqu'à 8 dans l'arène » visible en Mêlée (texte selon le mode), composition affichée ; l'arbitre choisit le lancer de chaque bot au début de la mêlée (`debutMelee`, match.js : depuis sa part du bord, vers le centre, `lancerDuelBot`). Test 2 onglets Pixel 7 : 2 joueurs + 6 bots, mêlée à 8 jouée jusqu'au classement (bots compris), aucune erreur.

## 2026-12-09 — Affichage des stats revu (Arc, Toile buggés) + relecture par un agent critique
**Prompt optimisé** : *Rôle* : dev UI / game designer. Sur les cartes d'offres « avant → après », l'Arc électrique affichait « 1 → 1 », la Toile et l'Inertie étaient fausses ; revoir l'affichage de toutes les stats (valeurs courtes, phrases, effets), faire relire par un agent au regard critique (≤ 400 mots), corriger, vérifier sur téléphone, publier.
**Fait** : bug : un commentaire (ajout du Rebond, 8/12) avait avalé les valeurs courtes d'Inertie, Arc et Toile (ui.js). Agent Sonnet (21 remarques) : une valeur qui baisse en bien se lisait comme une perte → valeurs courtes avec un mot (« perd 3 %/s », « choc 89 % », « chute à 24,3 % », « garde 76 % », « +5 % dégâts », « 70 % dégâts », « force ×0,58 », « 11 cafards », « 3 toupies », « 6,3 %/manche », « 24 % rares », « 4 % dorés ») ; phrases réécrites (Glisse, Inertie, Équilibre, Feu, Arc, Toile — « 7.026 s » corrigé —, Laser, Souffle, Tourbillon, Multi, Prime, Combo, Perte de vitesse) ; effets : pluriels (Nid, Multi), Blocage en %, Glisse/Inertie en « de moins / de plus ». Remarque écartée : les lignes d'effet des pièces montrent l'apport de la pièce seule (voulu). Vérifié Pixel 7 (cartes d'offres).

## 2026-12-09 — Signaler qu'un terrain coûte l'argent de départ
**Prompt optimisé** : *Rôle* : dev UI. Dans l'onglet Terrain (et partout où l'on choisit un terrain), bien signaler qu'équiper un terrain fait perdre l'argent de départ de la partie ; règle inchangée ; PC + téléphone ; publier.
**Fait** : pastille rouge « 💸 coûte 8 💰 de départ à chaque partie » sur chaque terrain, verte « 💰 tu gardes tes 8 💰 de départ » sur le bureau neutre ; encadré en tête des explications (rouge avec terrain, vert sans) ; bandeau à l'équipement (« Tu commenceras tes parties avec 0 💰 au lieu de 8 ») et au retrait ; même pastille sur la carte « Terrain de duel · NOUVEAU » après une boîte. Étiquette du trampoline mise à jour (accélère à chaque bande). Vérifié Pixel 7 + PC.

## 2026-12-09 — Argent de départ 8 → 15 (coût réel du terrain)
**Prompt optimisé** : *Rôle* : équilibreur / économie. Remonter l'argent de départ (8 💰, 0 avec un terrain) pour que le terrain coûte vraiment : comparer 15 à 20 💰 aux modèles d'argent (sans bots) — poids avant le 1er duel, effet sur la Tirelire (joueur normal et thésauriseur) —, choisir, appliquer, publier.
**Fait** : outil `tests/equilibrage/argent-depart.mjs`. Résultats (30 manches) : part de l'argent avant le 1er duel 25 % (8) → 38 % (15) → 45 % (20) ; joueur normal : effet de D presque nul (+2 à +9 💰 sur la partie, même avec la Tirelire) ; thésauriseur 100 % Tirelire niv 5 sans jouer : 2 797 💰 (8) → 3 829 (15, +37 %) → 4 566 (20, +63 %). Choix : **15 💰** (`argentSansTerrain`), terrain toujours 0 💰 : un terrain coûte ~5 achats de base. Textes : générés depuis la config.

## 2026-12-09 — Nid trop fort : demi-cafards, boutique équitable, cafards du début plus solides
**Prompt optimisé** : *Rôle* : équilibreur / game designer. Le Nid est trop fort (toupie à argent + Engrenage double ≈ 70 💰 au 1er tour). 1) Nid au demi-cafard (0,5 / 1 / 1,5…, jamais 0,8) : boutique rare +0,5, épique +1, légendaire +1,5 ; sur les pièces, les malus suivent exactement les cafards affichés ; Âme écureuil utile. 2) À rareté égale, même taux d'apparition pour toutes les stats ; mythique rare. 3) 5 cafards de plus doivent coûter plus de stats. 4) Cafards du début moins souvent tués en un coup, sans empêcher une toupie à argent de gagner un peu. Vérifier ; publier.
**Fait** : Nid au demi-cafard partout (stats.js : arrondi vers 0 ; match.js : la moitié arrive un lancer sur deux ; niveauxPiece : Nid arrondi au demi, côté opposé recalculé EXACTEMENT par dichotomie) ; boutique : poids égaux (avant : pouvoirs ×0,6, Nid jamais commun retiré en rare+ → ~4× trop fréquent), Nid commun = il passe son tour ; Multi-lancer mythique 1,5 % → 0,5 % par offre (il sortait plus souvent que tous les légendaires réunis) ; `VALEUR_STATS.nid` 0,186 → 0,45 (Ruche niv 5 : +7,2 → +2,5 cafards ; Miel 5 cafards contre de gros malus) ; Âme écureuil 1 → 3 cafards (niv 1 → 5), malus Poids − ajouté ; vie des cafards ×2,35 étape 1, ×1,9 étape 2, ×1,45 étape 3 (config.js). Mesuré en partie (étape 1) : toupie de base 2-6 cafards par lancer ; toupie à argent + double 3-5 cafards, 6-9 💰 par lancer. budget-pieces OK ; textes du Nid (« 10,5 cafards : 10 et 11, un lancer sur deux »).

## 2026-12-09 — Inertie : retour en arrière ; toupies rapides ; grande passe d'équilibrage
**Prompt optimisé** : *Rôle* : équilibreur / dev physique. 1) Annuler entièrement « Inertie = inverse des Lames » (le Poids deviendrait trop fort) ; l'Inertie reste un % de réduction des dégâts infligés par la toupie adverse, affiché comme tel. 2) Vérifier que les toupies rapides ne prennent pas trop de dégâts avant de mettre leur jeu en place ; corriger. 3) Garder toutes les modifications et lancer une grande passe d'équilibrage (tous les styles, valeur et coût des stats).
**Fait** : revert de b931d69 ; Inertie affichée « réduit de X % les dégâts reçus de la toupie adverse » (« −17 % reçus »). Toupies rapides (duels-sim DIAG, 200 duels) : Élan 0 % contre la toupie de base, Bolide 7 % ; cause : la vitesse de rapprochement COMMUNE amplifiait autant les coups reçus que donnés → `CHOC.vitessePropre` 0,8 : chaque toupie frappe surtout avec SA vitesse vers l'autre (Élan : 14 % reçus / 9 % infligés → 9 % / 16 % à 1,0) ; l'Élan perd encore surtout par son endurance (sujet de la grande passe). Monte-Carlo réparé (demi-cafards : longueur de tableau décimale). Grande passe lancée : `tests/equilibrage/grande-passe.sh` (2 400 parties stratèges + grille → valeurs et prix, puis 800 parties de validation).
**Résultat passe 1 (9/12)** : valeurs (VALEUR_STATS) : Inertie 0,95 → 1,01, Endurance 0,77, Puissance 0,75, Souffle 0,74, Poids 0,43, Tornade 0,36, Nid 0,45 → 0,27 ; prix (PRIX_VALEUR) : Endurance, Poids, Inertie, Puissance, Nid ×2, Souffle ×1,6, Précision ×1,45. Validation (800 parties) : Bolide 2,60 (42 % de top 1), Increvable 2,91, Marathonien 3,97, Artilleur 4,01, Assaut 4,10, Banquier 4,68 (avant 7,13), Hydre 5,00, Ferme 5,32, Orpailleur 5,93, Forteresse 6,48. Passe 2 lancée.
**Passe 2** : Increvable 2,51, Bolide 3,24, Marathonien 3,29, Assaut 4,11, Hydre 4,61, Artilleur 4,70, Banquier 4,83, Ferme 5,44, Forteresse 6,01, Orpailleur 6,25 ; publiée.

## 2026-12-10 — Pièces des styles faibles ; ressort spirale (plus tard)
**Prompt optimisé** : *Rôle* : game designer / équilibreur. Revoir les pièces de l'Orpailleur, de la Forteresse et de la Ferme à cafards (les 3 styles derniers de la passe 2), en gardant la logique mécanique (règle 5). Noter pour la session Blender : refaire le look du ressort spirale et supprimer toute interpénétration une fois monté sur le lanceur.
**Fait** : leurs malus coûtaient des stats chères (Inertie, Endurance, Rotation) contre des gains d'argent qui pèsent peu en duel → malus déplacés vers l'Élan (pièces lourdes = lancer plus lent) et gains « métal lourd » cohérents : couronne or (était « légère » !) Poids +2 ; base trésor Poids +2, Élan −3 au lieu d'Inertie −3/Endurance −2 ; fer à cheval Poids +2, Élan −2 au lieu de Lames −2 ; bille folle Endurance +2 (roule au lieu de frotter) ; chaîne Poids +1, Endurance −4 → −2 et Élan −2 ; foreuse Inertie 2 → 3, Endurance −4 → −2, Élan −6 ; écailles Rotation −2 → Inertie +1, Élan −2. budget-pieces OK. Ressort spirale noté dans ETAT.md (« À FAIRE quand le PC de Louis est allumé »). Validation 800 parties en cours.

## 2026-12-10 — Problèmes d'affichage des bureaux ; lasers
**Prompt optimisé** : *Rôle* : dev rendu Three.js + gameplay. D'après la vidéo de Louis (atelier, bureau), un agent (Sonnet) cherche et corrige les problèmes d'affichage sur les bureaux en jeu et à l'atelier avec les effets traînée de feu, éclair, toile d'araignée et laser. En plus : les lasers d'une toupie disparaissent dès qu'elle tombe ; dégâts des lasers légèrement augmentés.
**Fait** : physics.js : segments de laser retirés dès que leur toupie tombe (relayé en multijoueur) ; dégâts laser +20 % (toupies : `CHOC.laserToupie` 0,025 → 0,03 ; cafards ×1,2).
Agent rendu : flammes d'invité vidées avec les toupies ; flammes/taches/anneaux de terrain : polygonOffset + renderOrder (plus de z-fighting) ; taches non empilées en y ; biais d'ombre du spot de l'atelier (acné d'ombre). Taches rosées de la vidéo non reproduites (piste : poussière flottante de l'atelier).
**Validation pièces revues** : Forteresse 6,01 → 5,67 ; Ferme 5,44 → 5,81 ; Orpailleur 6,25 → 6,54 (les malus sur l'Élan, peu chers, réduisent aussi les gains). Piste : stratégies d'argent.

## 2026-12-10 — « Je ne trouve pas la Ferme et l'Orpailleur dans le jeu »
**Prompt optimisé** : *Rôle* : game designer. Expliquer où se trouvent les styles « Ferme à cafards » et « Orpailleur » cités dans l'équilibrage.
**Fait** : explication — ce sont des stratégies de bots (src/data/strategies.js, 75 % des bots en tirent une), jamais affichées au joueur ; le joueur peut reproduire le build avec les mêmes pièces.

## 2026-12-10 — Affichage du bureau toujours pas réglé (version f1c43c15)
**Prompt optimisé** : *Rôle* : dev rendu Three.js. Le défaut de la vidéo persiste ; trouver la vraie cause sur le bureau de l'atelier et la corriger.
**Fait** : causes vues dans la vidéo : les poussières lumineuses de l'atelier traversaient le plateau (points sur et sous le bureau) et 3 lampes colorées tournantes (orange, bleu, rose) faisaient des taches mouvantes sur le bureau. atelier3d.js : poussières tenues hors du volume du bureau (au-dessus : dès 18 cm), lampes 0,4 → 0,25, portée 1,6 → 0,9 m, montées de 25 à 45 cm. Capture atelier propre.

## 2026-12-10 — Avis : que faire pour la Ferme et l'Orpailleur ?
**Prompt optimisé** : *Rôle* : game designer. Donner un avis argumenté sur les styles Ferme à cafards et Orpailleur, affaiblis par l'évolution des cafards ; Louis trouve sain que l'argent pur oblige à miser d'abord sur les dégâts.
**Fait** : avis donné (pas de modification) : ne pas renforcer l'argent ; viser un style « risqué mais gagnable » (profil du Banquier : 4,9 de moyenne, 24 % de victoires) ; d'abord faire jouer ces bots comme un bon joueur (dégâts d'abord, argent ensuite), ne retoucher leurs pièces que s'ils ne gagnent toujours jamais.

## 2026-12-10 — Ombres du lanceur ; stratégies Ferme et Orpailleur
**Prompt optimisé** : *Rôle* : dev rendu + game designer. 1) Vérifier les ombres du lanceur sur le bureau (atelier et jeu). 2) Louis : « c'est une question de stratégie » → réécrire les stratégies de bots Ferme à cafards et Orpailleur (dégâts d'abord, argent ensuite, viser la victoire), puis valider.
**Fait** : lanceurMesh.js : boîtier, pied, manche (modèles détaillés) et ressort ne projetaient aucune ombre (seul l'engrenage) → toutes les pièces opaques en projettent. strategies.js : Orpailleur (objectif top 1) et Ferme : étapes 1-3 Rotation/Lames/Inertie sans garder d'argent ; puis argent (Nid/Prime/Combo/Veine) jusqu'à l'étape 7-8 ; ensuite dégâts. Validation 800 parties lancée.
**Validation stratégies** : Ferme 5,44 (11 % derniers, 1,7 % victoires), Orpailleur 6,39 (0 victoire).

## 2026-12-10 — Pièces spécialisées (une seule stat) ; même budget pour toutes les pièces au niveau 5
**Prompt optimisé** : *Rôle* : game designer / équilibreur. 1) Fer à cheval : une seule stat positive (Veine). 2) Créer, EN PLUS des pièces existantes, une pièce spécialisée (une seule stat positive) pour chaque stat qui n'en a pas, dont une pièce 100 % Chance ; formes 3D provisoires, à recréer sur Blender (noter dans ETAT.md). 3) Règle de Louis : au niveau 5, TOUTES les pièces donnent autant de points de bonus (la taille d'une pièce se règle par ses niveaux, pas par ses malus ; inutile de baisser le malus de l'âme ruche). Les bots perdent par leur stratégie ou par trop de spécialisation, pas à cause des pièces.
**Fait** : Fer à cheval {Veine | Élan, Glisse, Endurance −}. 8 pièces : ame-pepite (Chance), couronne-rempart (Blocage), pointe-pivot (Combo), couronne-cerceau (Diamètre), pointe-rubis (Endurance), ame-enclume (Poids), ame-araignee (Toile), pointe-chercheuse (Agressivité). pieces.js : `BUDGET_NIV5` = 0,5 place gagnée (et perdue) par TOUTE pièce au niveau 5 (avant : de 0,55 à 3,06 ; la Couronne à roulement était 6× au-dessus) ; 6 pièces restent un peu sous ce budget (engrenages grand/turbo/rouille, ressort souple : malus bridés par le minimum 1 % ; âme ruche 0,47). budget-pieces OK. Noté dans ETAT.md (Blender). Validation 800 parties lancée.

## 2026-12-10 — Fer à cheval multi-stats rétabli ; pièce 100 % Veine
**Prompt optimisé** : *Rôle* : game designer. Remettre le Fer à cheval à plusieurs stats (Veine + Poids) et créer à la place une NOUVELLE pièce spécialisée uniquement en Veine.
**Fait** : Fer à cheval {Veine, Poids | Endurance, Élan −} (budget commun 0,5) ; nouvelle Couronne à amulettes (rare) {Veine | Équilibre, Endurance −}, à recréer sur Blender (ETAT.md).
**Validation budget commun** : Marathonien 2,28 (56 % de victoires), Increvable 1,92 ; Ferme 6,17, Orpailleur 6,62 ; parties 14,3 étapes. Grande passe n°3 lancée.
**Passe 3** : Marathonien 2,19 (61 % de victoires), Increvable 1,86 ; Endurance/Inertie/Rotation bloquées au prix maximal ×2 → plafond relevé à ×3,5 (--kmax) : Endurance ×2,55, Rotation ×2,75, Inertie ×3,2. Validation lancée.
**Validation prix ×3,5** : Increvable 1,74 (50 % de victoires), Marathonien 2,51 (52 %) ; les prix ne suffisent pas : Endurance, Souffle, Toile dominent (duels 18 s). Essai K = 48 (dégâts +20 %) lancé.
**Essai K 48** (non publié) : Increvable 1,82 (56 %), Marathonien 3,13. Piste : Vitalité sous-évaluée.

## 2026-12-10 — Test réel d'un build argent (Combo, Nid, Prime, Tourbillon, Second souffle) et retouche très légère des prix
**Prompt optimisé** : *Rôle* : game designer / équilibrage. Louis pense que les bots jouent mal l'argent alors qu'avec du Combo, du Nid et de la Prime on gagne beaucoup. Tester en vraie physique une toupie qui écrase un cafard d'un coup, 20 cafards sur le bureau, un peu de Prime, Tourbillon 2, Second souffle 1 et beaucoup de Combo ; mesurer l'argent gagné, comparer à la toupie de base, puis ne retoucher les prix d'argent que TRÈS légèrement.
**Fait** : ~48 💰 par lancer à l'étape 2 (Combo 8), ~60 avec Combo 14, contre ~15 avec les mêmes dégâts sans stats d'argent et ~8 avec la toupie de base ; coût de la partie argent ≈ 1 900 💰 (Combo 14 seul : 2 673). PRIX_VALEUR nid 1,7 → 1,6, combo 0,6 → 0,55, prime 1 → 0,95. Les stratégies des bots sont à revoir pour jouer l'argent (signalé dans ETAT.md).

## 2026-12-10 — Blender sur le PC : refaire les 9 pièces spécialisées et le ressort spirale
**Prompt optimisé** : *Rôle* : artiste 3D / intégrateur. Le PC de Louis est allumé : suivre la note « 📌 À FAIRE » d'ETAT.md. Modéliser dans Blender (script) les 9 pièces spécialisées (pépite, amulettes, rempart, pivot, cerceau, rubis, enclume, araignée, chercheuse) avec une forme qui dit leur stat, et redessiner le ressort spirale pour qu'une fois monté il ne traverse AUCUNE pièce du lanceur, quel que soit l'engrenage. Faire juger les rendus par un agent critique, corriger, vérifier en jeu (galerie, lanceur, test de collisions automatique), puis publier.
**Fait** : outils/blender/pieces5.py → 10 .glb (3 passes, dont une après notes de l'agent critique) ; ressort en volute logé dans la place libre du manche ; tests/ressort-collisions.html : 0 collision sur les 7 engrenages, au repos et comprimé.

## 2026-12-10 — Bots : stratégie qui joue vraiment l'argent
**Prompt optimisé** : *Rôle* : game designer / IA des bots. Revoir les stratégies des bots pour qu'ils jouent l'argent : une stratégie qui achète ensemble Nid, Combo, Prime, Tourbillon et Second souffle, avec assez de dégâts pour écraser un cafard d'un coup, en privilégiant les premiers paquets (sans pousser le Combo au-delà de ce qui se rembourse), qui vise les cafards ; vérifier au tournoi rapide qu'elle gagne nettement plus d'argent sans devenir dominante en victoires.
**Fait** : modèle des lancers de bots calé sur le test réel (Nid, Tourbillon, Second souffle, visée, Combo en série) ; plafonds de niveaux par phase (`max`) ; Ferme à cafards réécrite. Tournoi : 22 → 29 💰 par lancer, 4,1 → 5,0 cafards, victoires inchangées (~22 %). Signalé : en parties longues, les intérêts sans plafond rendent le Banquier dominant.

## 2026-12-11 — Vitalité corrigée, validation
**Prompt optimisé** : *Rôle* : équilibreur. Corriger à la main la valeur de la Vitalité (mesurée 0,086, trop basse : Base cœur +13 niveaux, Increvable 50 % de victoires), puis relancer une validation de 800 parties.
**Fait** : `VALEUR_STATS.vitalite` 0,086 → 0,3 : Base cœur et Âme cœur +13 → +2,1 niveaux au niveau 5 (≈ +2,4 PV), Âme phénix +0,5. budget-pieces OK. Validation lancée.

## 2026-12-11 — Bug pointe chercheuse, atelier sans pointes ; agent de vérification ; fluidité ; rubis vs bille
**Prompt optimisé** : *Rôle* : dev/QA. 1) Corriger le plantage au clic sur certaines pièces (Pointe chercheuse) et la liste des pointes vide à l'atelier. 2) Un agent vérifie les fonctionnalités du jeu et nettoie le code à risque ; rendre le jeu plus fluide. 3) Expliquer pourquoi la Pointe rubis a moins de gain et plus de malus affichés que la Pointe bille.
**Fait** : cause : la Pointe chercheuse donnait de l'Agressivité, stat RETIRÉE du jeu le 29/11 → `STAT.agressivite` indéfini → la carte plantait et toute la liste des pointes avec. Pièce retirée (sauvegardes déjà nettoyées des pièces inconnues au chargement), cartes protégées contre une stat inconnue. Agent QA (Sonnet) lancé.
**Validation Vitalité 0,3** : Increvable 2,19 (34 %), Marathonien 2,63 (42 %), Ferme 4,53 (29 %), Orpailleur 6,38 ; écart-type 0,94.
**Agent QA** : 0 erreur sur tout le parcours (95 pièces, partie complète de 27 manches) ; corrigé : boucles d'animation empilées dans l'inspecteur, gardes sur les stats inconnues (ui.js, stats.js, inspecteur.js), HUD de duel réécrit seulement quand il change. FPS non mesurables sans vrai GPU.

## 2026-12-11 — Pourquoi le Marathonien gagne-t-il ?
**Prompt optimisé** : *Rôle* : game designer / analyste. Expliquer, chiffres de simulation à l'appui, comment le Marathonien gagne alors qu'il est censé générer moins d'argent que les autres.
**Fait** : analyse des 800 parties (Vitalité 0,3) : le Marathonien n'est PAS pauvre : 2e plus gros dépensier hors argent (872 💰 contre ~550 pour Bolide/Assaut), 136 cafards tués (contre ~100) : l'Endurance le garde plus longtemps sur le plateau, donc il écrase plus de cafards de chaque vague → plus d'argent ; en duel il gagne 7,8 duels pour 3,9 perdus (Endurance + Souffle + Toile). L'Endurance sert donc deux fois : argent ET duel. Pistes proposées à Louis.

## 2026-12-11 — Marathonien : on laisse tel quel
**Prompt optimisé** : *Rôle* : game designer. Ne jamais proposer l'option « les cafards s'enfuient au bout d'un temps » ; pour l'instant, ne rien changer au Marathonien.
**Fait** : règle notée en tête d'ETAT.md (« Décisions de Louis à respecter ») ; aucune modification du jeu.

## 2026-12-11 — Les toupies se dirigent-elles vers les cafards ?
**Prompt optimisé** : *Rôle* : dev gameplay. Vérifier si un guidage des toupies vers les cafards a été ajouté pendant la danse.
**Fait** : oui, un « flair » existe (physics.js, hors duel) : attraction 0,06 × rotation restante vers le cafard (ou la toupie adverse) le plus proche à moins de 50 cm, ajoutée à la danse. Pas ajouté récemment : reste de l'ancien système (avant le 5/12 : Agressivité + 0,06 de base) ; conservé au retrait de l'Agressivité. Rien modifié, question posée à Louis.

## 2026-12-11 — La toupie ne danse qu'à basse vitesse
**Prompt optimisé** : *Rôle* : dev gameplay / physique. Une toupie qui tourne encore vite est stabilisée par son inertie : elle ne doit ni dériver ni pencher ; la danse (dérive + inclinaison qui tourne en rond) ne commence que quand elle n'a plus beaucoup de vitesse. Vérifier en jeu, publier. (Blender : vérifier ce qui reste à faire.)
**Fait** : dérive limitée aux 10 derniers % de la marge avant la chute (20 % avant), un peu plus forte au bout ; inclinaison nulle tant qu'il reste plus de 20 % de marge, puis au carré. En jeu : droite jusqu'à 38 % de rotation, 4-6° à la fin. Blender : déjà fait le 10/12 (9 pièces + ressort spirale).

## 2026-12-11 — Audit des calculs (aucun min/max ajouté ?) + équilibrage par de vrais joueurs, en PDF ; session PC ↔ téléphone
**Prompt optimisé** : *Rôle* : auditeur du code d'équilibrage. Vérifier dans tout le code que les calculs validés par Louis n'ont pas changé : aucun minimum, maximum ou adoucissement caché, stats toutes rapportées à un seul référentiel (1 point = un effet fixe), pièces avec autant de + que de −. Lister ce qui est conforme, les limites qu'il a demandées, et les écarts. Proposer une méthode d'équilibrage par de vrais joueurs en ligne (JcJ). Livrer un topo en PDF. En plus : rendre le PC pilotable depuis le téléphone (session dédiée + Remote Control, Blender compris).
**Fait** : docs/AUDIT-CALCULS-11-12.pdf (+ .html). Formules validées intactes ; 7 limites demandées par Louis à reconfirmer ; 2 écarts oubliés (Chance 🎲 plafonnée à 25 niveaux, minimum de 4 cafards) et 2 textes faux (Lames « +5 % », Précision « +8 % »), non corrigés en attendant son accord. Session « PC de Louis ↔ téléphone » créée, Remote Control activé ; le PC ne se met jamais en veille.

## 2026-12-13 — Langue du jeu ; point rouge de l'atelier ; fin des duels
**Prompt optimisé** : *Rôle* : dev front + UX. 1) Pouvoir changer la langue du jeu. 2) Quand on obtient une pièce (ouverture de boîte), un petit point rouge dans l'atelier tant qu'on ne l'a pas vue. 3) Revoir la fin des duels (zoom, dégâts, victoire / défaite / égalité) en gardant les petites boules de dégâts.
**Fait** : 1) anglais complet de l'interface (≈ 670 textes, traduction au vol, sélecteur dans les Réglages ; formules détaillées restées en français). 2) point rouge (menu Atelier, onglet, emplacement) + étiquette NOUVEAU, éteints une fois la liste vue. 3) bannière qui ne chevauche plus le %, textes sur fond sombre, « tu perds », égalité avec les boules vers les deux joueurs ; vérifié victoire/défaite/égalité sur PC et téléphone.

## 2026-12-14 — Fin de match : mieux séquencer
**Prompt optimisé** : *Rôle* : game feel / UX. La fin de duel va trop vite et montre trop de choses à la fois. Séquencer : d'abord bien montrer la toupie qui tombe en premier et POURQUOI (coup fatal au ralenti, ou chute par épuisement avec gros plan), puis la gagnante et ses %, puis les % infligés en dégâts (la partie dégâts actuelle est bien, à garder).
**Fait** : 3 temps qui ne se chevauchent plus : cause (gros plan + ralenti ; « 💥 Coup fatal ! » avec ralenti dès l'impact qui fait tomber, ou « 🔋 À bout de souffle ») → verdict seul → % drainé en PV (inchangé). Bandeau lisible sur fond sombre ; vérifié PC et téléphone, traduit en anglais.

## 2026-12-14 — Zooms de fin de duel pas centrés
**Prompt optimisé** : *Rôle* : dev caméra Three.js. Centrer correctement les gros plans de fin de duel (chute, gagnante, %).
**Fait** : scene.js : visée à mi-hauteur de la toupie (et non à sa pointe), visée qui suit la toupie sans retard en gros plan, et image recentrée (setViewOffset) sur la zone LIBRE de l'écran (sous la barre du duel, à gauche du tableau des joueurs sur grand écran) ; vérifié sur les 3 temps.

## 2026-12-14 — Toupie au centre ; demande de refonte ambiance
**Prompt optimisé** : *Rôle* : dev caméra + directeur artistique / sound designer. 1) Garder la toupie au centre exact de l'écran (en largeur) dans les gros plans. 2) Préparer une grosse refonte de l'ambiance : décors (bureaux, petits objets), musiques d'ambiance, bruitages selon les pièces (selon la couronne), pour que les joueurs se sentent bien dans le jeu.
**Fait** : 1) décalage horizontal retiré (vertical sous la barre du duel gardé). 2) plan en 6 phases dans docs/REFONTE-AMBIANCE.md, chantier noté en tête d'ETAT.md ; proposé de l'ouvrir dans une nouvelle session.

## 2026-12-15 — Corriger les écarts de l'audit (après avoir revérifié le code)
**Prompt optimisé** : *Rôle* : développeur. Revérifier d'abord le code (Louis a travaillé depuis son téléphone), puis corriger ce que l'audit du 11/12 a trouvé : plafond de la Chance 🎲, minimum de 4 cafards, textes faux des Lames et de la Précision. Ne changer aucune formule validée, garder les mêmes valeurs là où rien n'était plafonné, vérifier dans le jeu et publier.
**Fait** : 5 fichiers remplis de zéros (écriture coupée le 11/12) restaurés depuis git ; Chance sans plafond (identique jusqu'à 14 niveaux) ; 1 cafard minimum ; textes Lames (+2,85 %) et Précision (+25 %) corrigés, traduction anglaise comprise.

## 2026-12-15 — Passer aux points fixes
**Prompt optimisé** : *Rôle* : game designer / développeur. Appliquer le modèle de Louis : un seul référentiel, le point (1 point de Poids = 1 g), chaque stat avec un effet fixe par point ; chaque pièce avec exactement autant de points en + qu'en − ; en boutique, le même prix par point pour toutes les stats. Remplir la table de départ depuis les mesures actuelles, garder les exceptions qu'il a voulues, vérifier (test du budget, tournoi, jeu PC et téléphone), documenter et publier.
**Fait** : table `POINT` + conversion unique dans `calculer()` ; pièces à 0,8 point de chaque côté au niveau 1 ; achat = 0,5 point au même prix pour toutes les stats ; docs/POINTS-FIXES.md ; budget-pieces ✅ ; tournoi sans casse (Forteresse un peu forte, Banquier un peu faible).

## 2026-12-15 — Ajuster la table POINT (Forteresse, Banquier)
**Prompt optimisé** : *Rôle* : équilibreur. Trouver quelles stats font la force de Forteresse et la faiblesse du Banquier, essayer quelques valeurs de la table POINT dans le tournoi des bots (sans toucher au jeu), garder le réglage le plus simple qui ramène les deux vers la moyenne sans renforcer une autre stratégie, puis confirmer sur un long tournoi et publier.
**Fait** : Inertie 0,23 → 0,15 seule ; tournoi 1 000 parties : Forteresse 3,35 → 3,74, Banquier 5,33 → 4,95 ; test du budget ✅.

## 2026-12-15 — Rééquilibrer l'Hydre
**Prompt optimisé** : *Rôle* : équilibreur. Trouver pourquoi la stratégie Hydre (Engrenage double, 2 toupies) finit dernière du tournoi rapide : comparer le modèle rapide des duels à la vraie physique (duels dans le navigateur), recaler le modèle si c'est lui qui se trompe, puis ajuster les malus fixes de l'Engrenage double au plus juste et vérifier tournoi + vraie physique + budget.
**Fait** : `DUEL_MULTI` 2,1 (bots.js, calé sur la vraie physique) ; Engrenage double Rotation −3,15 → −2,8 ; Hydre 7,31 → 4,63.

## 2026-12-15 — Augmentes (comme dans TFT)
**Prompt optimisé** : *Rôle* : game designer + développeur. Ajouter des AUGMENTES : avant les combats contre les joueurs, chaque joueur choisit 1 augmente sur 3 qui modifie SA partie. Raretés (commune → très rare) identiques pour tous les joueurs à chaque choix, scénarios de partie couvrant toutes les suites possibles. Mesurer combien d'augmentes et à quels duels (proposition : 3, aux 3 premiers duels). Imaginer beaucoup d'augmentes variées (argent, missions comme « 100 💰 → +50 💰 », survie comme « annuler les derniers dégâts à 0 PV », Insecticide = dégâts sur les cafards seulement…), les équilibrer au tournoi des bots, les brancher pour le joueur, les bots, le multijoueur et les amis, vérifier PC et téléphone, documenter et publier.
**Fait** : 46 augmentes en 3 raretés, 27 scénarios A → Ω, choix avant les duels 1-3 (mesuré), équilibrage en 4 passes (Sursis/Phénix encore forts), docs/AUGMENTES.md.

## 2026-12-15 — Phénix à 5 PV
**Prompt optimisé** : *Rôle* : équilibreur. Passer l'augmente Phénix de 10 à 5 PV, mesurer l'effet au tournoi des bots, publier.
**Fait** : Phénix 5 PV ; place moyenne 3,69 → 3,82.

## 2026-12-15 — Sursis commune, Phénix le plus rare
**Prompt optimisé** : *Rôle* : game designer. Garder le Phénix mais en faire l'augmente la plus rare possible ; transformer Sursis en augmente commune : on esquive les dégâts du prochain duel perdu, mais le duel perdu suivant coûte double. Vérifier au tournoi, publier.
**Fait** : Sursis en Argent (esquive puis ×2, place 4,40) ; Phénix en Prisme avec 5 fois moins de chances d'être proposé (place 3,91).

## 2026-12-15 — Augmentes encore plus variées
**Prompt optimisé** : *Rôle* : game designer. Ajouter beaucoup d'augmentes avec des MÉCANIQUES nouvelles (pas seulement des chiffres plus gros) : compromis, revenus qui grandissent, loterie, mise, revanche, régénération, plafond de dégâts, prime par cafard, croissance après chaque duel, bonus quand on est en difficulté, nouvelles missions. Les faire marcher pour le joueur et les bots, les équilibrer au tournoi, traduire, publier.
**Fait** : +24 augmentes (70 en tout), 10 nouveaux types d'effets, 3 passes d'équilibrage, traduction anglaise.

## 2026-12-15 — Grande phase d'équilibrage
**Prompt optimisé** : *Rôle* : game designer / analyste. Lancer une grande phase d'équilibrage : utiliser tous les cœurs du PC, vérifier le modèle rapide des bots contre la VRAIE physique, le recaler si besoin, mesurer la valeur réelle d'un point de chaque stat en parties complètes et corriger la table POINT, puis régler automatiquement les 70 augmentes, contrôler les stratégies et publier un rapport.
**Fait** : modèle de duel recalé sur 78 mesures de vraie physique ; pouvoirs proportionnels aux points ; table POINT des stats de duel réglée (4 passes) ; Hydre ; 70 augmentes réglées automatiquement ; rapport docs/EQUILIBRAGE-16-12.md. Physique : meilleure stratégie 95 % → 71 % de duels gagnés.

## 2026-12-15 — Moins d'informations à l'écran
**Prompt optimisé** : *Rôle* : UX designer. Alléger l'écran de fin de manche / boutique : garder les cartes numérotées 1-2-3-4, mais retirer ce qui est répété ou secondaire ; les intérêts ne s'affichent qu'au survol (souris) ou au toucher (doigt) de l'argent ; les détails restent accessibles (infobulles) sans être omniprésents. Vérifier PC et téléphone.
**Fait** : plus d'étiquette « commune » ni de bandeau « lot de points » ni de « il manque » sur les cartes (infobulle) ; intérêts dans une bulle sur l'argent ; notes d'augmentes sur une ligne d'icônes ; « Prochain » réduit ; plus de phrase « bannir » ; écran d'augmente sans la parenthèse ; bandeau de lancer sans « N cafards sur le bureau ».

## 2026-12-16 — Phase cafards en vraie physique, stats d'argent
**Prompt optimisé** : *Rôle* : game designer / analyste. Vérifier en vraie physique la phase cafards du modèle des bots (cafards tués, argent, combo), le recaler si besoin, puis régler les stats d'argent (Prime, Chance, Combo, Tirelire, Nid…) pour que les stratégies d'argent (Banquier) soient viables ; contrôler par tournoi et publier un rapport.
**Fait** : 14 400 vrais lancers ; modèle des cafards recalé (erreur 1,28 → 0,39) ; Chance proportionnelle aux points ; corrections des outils de mesure ; réglage des stats d'argent mesuré mais non appliqué (valeurs absurdes nécessaires) → décision demandée à Louis. Rapport docs/EQUILIBRAGE-CAFARDS-16-12.md.

## 2026-12-16 — Argent plus fort par point, tableau Excel des stats
**Prompt optimisé** : *Rôle* : game designer / analyste. Vérifier si la génération d'argent est devenue trop faible (avec les augmentes) ; sans baisser les prix, augmenter ce que donne 1 point de chaque stat d'argent (ex. Prime 15 → 25 %) ; envoyer un tableau Excel de toutes les stats et de leurs formules.
**Fait** : argent −25 à 30 % avec le nouveau modèle des cafards ; Prime +27 %/point, Nid 4 cafards, Chance et Combo ×2 (prix inchangés) ; augmentes d'argent remises à l'échelle ; plancher 1 % (bug NaN) ; docs/STATS.xlsx.

## 2026-12-16 — Stratégie d'achat du Banquier
**Prompt optimisé** : *Rôle* : concepteur de bots. Revoir l'ordre et le moment des achats du Banquier pour qu'il joue bien l'argent sans mourir ; comparer des variantes au tournoi.
**Fait** : 4 variantes ; retenue : survie d'abord, Tirelire/Prime aux étapes 1-3, puis duel (6,28 → 5,76 ; top 4 16 → 26 %).

## 2026-12-16 — Passe d'équilibrage complète + taille des arènes
**Prompt optimisé** : *Rôle* : équilibreur. Une fois les bots corrects : mesurer chaque stat et chaque pièce en parties complètes ; régler la stat si une stat est trop forte, retoucher un peu la pièce si c'est une pièce ; vérifier qu'un build spécialisé (Élan/vitesse + bonne pointe + Laser ou Feu) se classe bien ; proposer et tester une arène plus petite ou d'une autre forme pour rendre un peu plus rares les duels sans contact (sans les supprimer).
**Fait** : arène 40 → 35 cm (cuvette rejetée : plus aucun duel sans contact) ; modèle de duel recalé (Élan fidèle à la physique) ; table POINT réglée pour toutes les stats ; augmentes réglées ; 2 pièces retouchées ; build Élan + Feu 2e/10 ; rapport docs/EQUILIBRAGE-PASSE-16-12.md.


## 2026-12-16 — En ligne : la partie continue quand un joueur (même l'hôte) perd et quitte
**Prompt optimisé** : *Rôle* : dev réseau du mode en ligne (src/multi.js, relais MQTT / onglets locaux). Aujourd'hui, quand un joueur perd et quitte la partie — surtout l'hôte —, tous les autres sont éjectés. Faire que la partie continue pour les autres : un éliminé qui ferme ne casse rien ; si l'hôte part, un autre joueur encore en vie reprend son rôle avec tout l'état de la partie (PV, argent, étape, appariements des duels). Tester avec 3 onglets du navigateur, hôte compris. Ne rien supprimer (ancien comportement derrière un interrupteur).
**Fait** : **migration d'hôte** (`MIGRATION_HOTE` dans src/multi.js ; false = ancien comportement). L'hôte diffuse une archive de la partie à chaque étape ; s'il part (bouton, onglet fermé → passation immédiate, ou 45 s sans nouvelles), le joueur en vie au plus petit identifiant devient l'hôte, reprend l'archive, et chacun lui renvoie son dernier message (prêt, résultat). Un joueur qui part en plein duel contre un humain : victoire par forfait tout de suite. Bandeau « 👑 L'hôte est parti : X arbitre la partie ». Testé à 3 onglets (?local) : hôte qui ferme l'onglet, hôte éliminé qui quitte, hôte qui part pendant l'écran VS, invité éliminé qui quitte.

## 2026-12-16 — Nerf des augmentes, Nid comme avant, cafards dorés
**Prompt optimisé** : *Rôle* : game designer. Les augmentes cassent le jeu (ex. Tout ou rien ×9 dégâts : un duel perdu = fin de partie) : les réduire énormément, pour qu'elles restent de petits bonus. Remettre le Nid comme avant (rare +0,5 cafard, épique +1, légendaire +1,5). Baisser le pourcentage de cafards dorés (on atteint 100 % trop vite) et, au-delà de 100 %, convertir le surplus en Prime. Quand un joueur en ligne perd et quitte (même l'hôte), la partie doit continuer pour les autres.
**Fait** : 56 augmentes réduites (~40 %), Tout ou rien +50 %/+30 %, garde-fou du réglage auto ; Nid 1 point = 1 cafard ; Chance 4,3 %/point et surplus → Prime ; migration d'hôte (session séparée, commit 7454ffa).

## 2026-12-16 — Grande étude des augmentes (toupies de base, achats au hasard)
**Prompt optimisé** : *Rôle* : analyste d'équilibrage. Jouer un très grand nombre de parties de bots, uniquement avec des toupies de base : 300 💰 au départ, tout l'argent dépensé au hasard à chaque manche, pas d'intérêts ni de Tirelire, augmentes choisies au hasard, et chaque toupie privée au hasard de certaines augmentes (et de certaines stats). Relever toutes les actions (achats, augmentes, duels) et en déduire précisément ce qui est trop fort ou trop faible (augmentes et stats de boutique, Nid compris). Ranger les données lourdes sur le disque D.
**Fait** : banc etude-augmentes.mjs, 110 000 parties ; rapport docs/ETUDE-AUGMENTES-16-12.md ; relevés sur D:\toupie-cafard-2-etudes. Réglages proposés, non appliqués.

## 2026-12-16 — Bots qui jouent leurs missions d'argent
**Prompt optimisé** : *Rôle* : concepteur de bots. Quand un bot obtient une augmente-mission « finis une manche avec X 💰 », son but devient de la valider (il garde l'argent nécessaire), dans les études comme dans le jeu ; refaire l'étude des augmentes et comparer.
**Fait** : `reserveMission` (jeu et études) ; 2e étude de 110 000 parties ; Légende −0,41, Coffre-fort +0,07.

## 2026-12-16 — Jouabilité de l'argent, Blocage au-delà de 100 %
**Prompt optimisé** : *Rôle* : game designer. En partie, certains génèrent 200 000 💰 par manche : impossible de tout dépenser, plus de jouabilité. Trouver la cause et rendre la génération d'argent jouable. Vérifier aussi pourquoi un joueur à 100 % de Blocage prenait des coups, et faire passer le surplus de Blocage au-delà de 100 % en Endurance (moins de perte de vitesse) plutôt qu'en Inertie (expliquer si ce n'est pas une bonne idée).
**Fait** : intérêts plafonnés à 100 💰 gardés (taux sans maximum) ; surplus de Blocage → Endurance ; le Blocage n'arrête pas les pouvoirs (description) ; affichage 100 % corrigé.

## 2026-12-16 — Refonte ambiance : sons et musiques
**Prompt optimisé** : *Rôle* : sound designer / dev WebAudio. Commencer la refonte ambiance par le son : musiques d'ambiance (selon l'écran et la phase), bruitages selon les pièces (la couronne change le son des chocs), ambiance sonore des bureaux ; le tout léger (téléphone), cohérent avec la matière des pièces (règle 5).
**Fait** : audio.js : 4 ambiances musicales fondues (menu, atelier, partie, duel) + réverbération + nappe + vinyle ; 17 matières de couronne pour les chocs ; chant de rotation selon la pointe ; signature de l'âme au lancer ; fond sonore propre à chacun des 7 bureaux. Tout synthétisé (aucun fichier). Partie complète testée sans erreur ; à écouter et régler avec Louis.

## 2026-12-16 — Refonte ambiance : décors
**Prompt optimisé** : *Rôle* : artiste 3D / dev Three.js. Embellir les décors des bureaux (petits objets autour de l'arène, ambiance vivante) sans gêner la lecture du jeu, sur PC et téléphone.
**Fait** : src/ambiance3d.js : objets procéduraux dans la zone visible (bois, cuisine, établi) + particules animées par bureau (poussière, vapeur, étoiles, bulles, sucre, braises, fumée), points ronds en shader à taille réelle (PC = téléphone). Vrais modèles Blender à faire.

## 2026-12-16 — Appliquer les réglages de l'étude des augmentes
**Prompt optimisé** : *Rôle* : équilibreur. Appliquer les réglages proposés par la 2e étude : baisser les augmentes trop fortes, remonter les trop faibles, faire payer plus cher le Tourbillon et la Prime en boutique, moins cher le Nid et la Chance. Puis refaire l'étude pour vérifier.
**Fait** : 13 augmentes et 4 prix ; 3e étude : presque tout dans ±0,15 place.

## 2026-12-16 — Tout doit pouvoir se convertir (effet ↔ point ↔ 💰)
**Prompt optimisé** : *Rôle* : équilibreur. Ne pas rendre une stat plus chère en boutique. Un point a un effet fixe (ex. 1 point = x % de dégâts) et un prix fixe, le même pour toutes les stats. On équilibre en changeant ce que vaut un point dans la table, pour que tout reste convertible. Économie en hausse : utiliser des décimales (ex. +0,7 💰 par manche).
**Fait** : PRIX_STAT retiré (toggle) ; table POINT : Tourbillon 0,445, Prime 3,64 ; Économie en hausse +0,7 avec fraction cumulée ; 4e étude.


## 2026-12-16 — Test de la migration d'hôte entre le téléphone et le PC, par le vrai relais
**Prompt optimisé** : *Rôle* : testeur du mode en ligne. Vérifier la migration d'hôte sur le jeu publié, par le vrai relais MQTT : salon ouvert sur le PC (hôte + 2e joueur), Louis rejoint avec son téléphone, partie lancée, puis l'hôte PC quitte en pleine partie ; la partie doit continuer sur le téléphone et sur l'autre PC.
**Fait** : réussi (salon R9G4F, 3 joueurs + 1 bot). Après le 1er duel, l'hôte PC quitte la page : le téléphone devient l'hôte, remplace l'hôte par un bot, et arbitre le 2e duel (PV à jour partout). Défauts vus : reprise en ~40 s (la passation envoyée à la fermeture de la page n'est pas passée par le relais : c'est le délai de 45 s qui a joué) ; les autres joueurs n'ont pas de bandeau « X arbitre » ; dans le salon d'attente, un joueur dont la connexion au relais saute n'est pas réadmis (bug d'avant).

## 2026-12-16 — Passe de plus : Tourbillon, Économie en hausse, Chasseur de primes
**Prompt optimisé** : *Rôle* : équilibreur. Faire une passe sur le Tourbillon (valeur du point), Économie en hausse et Chasseur de primes, sans toucher au Nid ni à la Chance ; vérifier par étude et tournoi.
**Fait** : Tourbillon 0,2 par point (essais 0,25 et 0,15), Économie en hausse 0,5, Chasseur de primes 0,7 ; 5e étude.


## 2026-12-16 — En ligne : les 3 défauts vus au test téléphone + PC
**Prompt optimisé** : *Rôle* : dev réseau du mode en ligne (src/multi.js). Corriger : (1) reprise ~40 s après le départ de l'hôte → plus rapide, sans créer deux hôtes si l'hôte n'était que figé (téléphone en veille) ; (2) bandeau « 👑 X arbitre la partie » chez tous ; (3) salon d'attente : un joueur dont la connexion saute doit être réadmis. Tester à 3 onglets, publier.
**Fait** : hôte muet remplacé après 20 s hors duels (45 s pendant les duels) ; génération d'hôte (`S.gen`) : un hôte figé qui revient rend la main et récupère sa toupie ; bandeau chez tous ; réadmission automatique au salon (`RETOUR_SALON`). Rattrapage d'un joueur revenu d'une coupure : dernier classement renvoyé, départ de manche renvoyé, « prêt » en retard accepté, duel raté conclu. Testé à 3 onglets avec de vraies coupures de 30-35 s (salon, cafards, attente du duel, plein duel) : la partie repart à chaque fois, sans erreur.

## 2026-12-17 — Refonte de l'équilibrage : stats sans plafond mais extrêmes rares, cafards, Tirelire au Prêt
**Prompt optimisé** : *Rôle* : équilibreur, avec trois agents critiques (recherche web sur l'équilibrage des roguelites, maths des formules, game design du plaisir de jeu). *Contexte* : vidéo de Louis à l'étape 9 (5 toupies de 22 cm, critique 56 %, Prime +730 %, Combo +600 %, ~6 000 💰 par partie, cafards trop faciles). *Règles* : aucun maximum ni minimum dur mais extrêmes très rares (1 partie sur 5 000) ; ce qui baisse = multiplicatif (3 % → 2,7 % → 2,43 %) ; dégâts linéaires par rapport à la base ; cafards plus durs ; intérêts de la Tirelire au bouton Prêt, après les achats. *Livrable* : nouvelles formules derrière un interrupteur, mesurées par simulation, publiées.
**Fait** : stats qui baissent en multiplicatif, probabilités en 1 − e^(−x), diamètre en surface, Prime + doré + Combo additionnés, inflation des prix (2 % par achat), Chance 🎲 ÷3,7, cafards +20 %/étape, Tirelire au Prêt et sans plafond (logarithmique). Mesure `EXTREMES=1` (1 000 parties) : extrêmes de l'étape 9 divisés par ~1,5 à 2 ; Ferme à cafards ramenée de 88 % de victoires à la moyenne. Ancien calcul : `__ANCIEN_17_12`.

## 2026-12-17 — Décors animés au clic, ombres, bouton Prêt, refonte des sons
**Prompt optimisé** : *Rôle* : artiste 3D (Blender) et sound designer.
1. Refaire dans Blender les petits objets du bureau ; chacun s'anime quand on clique dessus (crayons, gomme…), et les boulons sont bien posés sur le bureau.
2. Corriger les ombres bizarres (tout le décor flottait au-dessus du bureau).
3. Corriger le bouton PRÊT des duels, qui s'enfuit au survol.
4. Supprimer les bruits (pas de cafards) qui restent après la partie.
5. Refaire les sons avec de meilleures méthodes (acquérir la compétence) : ronron moins désagréable, musique de fond, ambiances.
**Fait** : decor2.py (26 objets), animations et bruits au clic, décor posé sur la table, bouton PRÊT centré par translate, tic-tac retiré, ambiance coupée hors partie, ronron v2, musique v2, compétence « son ».

## 2026-12-17 — Perte de vitesse : même baisse à chaque point, 0 % possible mais très rare
**Prompt optimisé** : *Rôle* : équilibreur. Revenir sur le multiplicatif : les stats qui baissent (perte de vitesse et sa famille) baissent de la MÊME quantité à chaque point, comme toutes les autres stats, jusqu'à 0 ; 0 % doit rester très très rare. Vérifier qu'une toupie à 0 % ne casse rien.
**Fait** : baisse linéaire jusqu'à 0 (multiplicatif gardé derrière `__BAISSE_MULT`), Glisse 0,29 par point (sinon 0 en 5 points), garde-fous perte 0 (durée affichée, lancer borné à 300 s de jeu). Tournoi : 0 % jamais approché (203 points d'Endurance nécessaires).

## 2026-12-17 — Après la vraie partie : tout linéaire, argent ÷ 2, cafards un peu moins durs, Glisse équilibrée
**Prompt optimisé** : *Rôle* : équilibreur. Après le test en vraie partie de Louis : baisser un peu la progression de vie des cafards ; baisser TOUT ce qui rapporte de l'argent (Prime, Trèfle doré — +10 % en épique, c'est trop —, Combo, augmentes d'argent, Banque centrale) ; vérifier que toutes les stats évoluent linéairement ; Glisse simplement équilibrée ; expliquer le lien rareté ↔ prix sur la Prime légendaire (310 💰).
**Fait** : probabilités et diamètre redevenus linéaires, POINT prime 1,8 / chance 1,6 / combo 8 / diamètre 2,7 / glisse 4,4, 24 augmentes d'argent ÷ 2, Banque centrale +5, cafards +12 %/étape. Mesures : tournoi 1 000 parties et vraie physique pour la Glisse.

## 2026-12-17 — Sortir d'une partie, c'est en sortir pour de bon (sons)
**Prompt optimisé** : *Rôle* : dev audio. En revenant au menu (abandon ou fin de partie), couper net la musique de la partie et tous les bruits de la partie (cafards, fond du bureau) ; seule la musique du menu doit rester.
**Fait** : `sortieDePartie()` dans src/audio.js (fondu court, thème du menu immédiat, fond du bureau coupé), jingle de fin annulé si on part tout de suite ; mesuré dans le jeu.

## 2026-12-17 — Revoir la vie des cafards avec la toupie de base
**Prompt optimisé** : *Rôle* : équilibreur. Refaire des tests (vraie physique) avec la toupie de base, une toupie argent et une toupie dégâts, pour 1,00 / 1,03 / 1,06 / 1,12 / 1,20 de vie par étape ; un agent calculs et un agent critique ; choisir le réglage où la toupie de base garde un taux de cafards tués stable.
**Fait** : mesures + 2 agents ; vieEtape 1,12 → 1,03.

## 2026-12-17 — Un lancer parfait tue d'un coup, un peu de dégâts pour la manche suivante
**Prompt optimisé** : *Rôle* : équilibreur. Caler la vie des cafards sur la règle de Louis : la toupie de base tue d'un coup les cafards des premières manches avec un lancer parfait ; chaque manche demande un peu plus de dégâts (progression linéaire). Vérifier aussi que les Lames ne deviennent pas trop fortes en duel.
**Fait** : vie 4,5 × (1 + 6 % par manche) ; Lames +1,9 % → +5,7 % par point ; mesuré (lancer parfait, duels, 5 toupies).

## 2026-12-17 — Télécharger de vrais sons et une vraie musique (CC0)
**Prompt optimisé** : *Rôle* : sound designer. Télécharger les 4 packs Kenney (chocs, interface, casino, jingles) et l'album Winter Lofi de HoliznaCC0 (CC0), garder seulement les sons utiles, les convertir, les brancher à la place des sons synthétisés (anciens derrière un interrupteur), égaliser les volumes et vérifier dans le jeu.
**Fait** : 21 bruitages + 5 morceaux convertis avec Blender ; achat, jingles, décor, chocs ; musique lo-fi en continu, volumes mesurés.

## 2026-12-17 — Poids de base 100 g, diamètre de base, cafards un peu plus doux
**Prompt optimisé** : *Rôle* : équilibreur. Vérifier si le diamètre de la toupie de base a baissé (si oui, le remettre et réduire la progression du diamètre) ; adoucir très légèrement la vie des cafards ; afficher un poids de base de 100 g au lieu de 20 g sans changer l'équilibrage.
**Fait** : diamètre inchangé (9,2 cm) ; vie 4,3 × (1 + 5,5 %/manche) ; MASSE_BASE = 100, calculs en poids relatif.

## 2026-12-17 — Décor des terrains refait dans Blender (cuisine, espace, fond marin, gâteau, volcan)
**Prompt optimisé** : *Rôle* : artiste 3D et dev Three.js. Refaire le décor des 5 thèmes de bureau (terrains) avec de vrais modèles Blender beaux et détaillés, qui donnent une ambiance et bougent un peu (animations, fumée, lumières) ; en priorité la poêle qui fume (cuisine), jugée moche. Suivre la méthode du bureau du 17/12 (decor2.py), garder l'ancien décor derrière un interrupteur, vérifier sur PC et téléphone (taille des fichiers, fluidité), publier.
**Fait** : outils/blender/decor3.py → 5 fichiers decor-<thème>.glb (chargés seulement sur leur thème) ; src/decorTerrains.js : pose PC / téléphone, flammes, fumée douce, vapeur, bulles, braises, éruption, poissons, algues, lumière vacillante, clics ; ancien décor : __DECOR_TERRAINS_V1.

## 2026-12-17 — Centraliser les prompts et les notes du PC et du téléphone (PC)
**Prompt optimisé** : *Rôle* : organisateur du projet. Louis ne retrouve pas sur le PC les prompts faits sur le téléphone, ni l'inverse. Rassembler tous les prompts et toutes les notes en un seul endroit lisible sur les deux, ranger la documentation, et mettre le code au propre sans rien supprimer.
**Fait** : vérifié que les prompts des sessions du PC sont bien dans PROMPTS.md (seuls ceux du projet Shopify n'y sont pas) ; page journal.html (recherche, filtres téléphone/PC/mois, refaite à chaque publication) ; notes des sessions dans docs/notes-sessions/ ; ETAT.md allégé (238 lignes archivées) avec une Reprise rapide à jour ; docs/README.md (index) ; docs/INTERRUPTEURS.md (32 interrupteurs) ; .gitignore pour les caches Python.

## 2026-12-17 — Règle du journal unique dans CLAUDE.md (PC)
**Prompt optimisé** : *Rôle* : organisateur. Ajouter à CLAUDE.md la règle : un seul journal PROMPTS.md pour toutes les sessions (PC, téléphone), appareil dans le titre, toujours pousser, notes dans docs/notes-sessions/.
**Fait** : règle 1 de CLAUDE.md complétée.

## 2026-12-17 — Comment sont calculés la valeur et le prix des améliorations (PC)
**Prompt optimisé** : *Rôle* : game designer. Expliquer clairement comment le jeu calcule l'effet et le prix d'une amélioration achetée, selon sa rareté, et si le prix dépend des étapes.
**Fait** : explication (src/data/boutique.js : PRIX_POINT, paquet, inflation ; src/augmentes.js : prixAug) ; le prix ne dépend pas de l'étape, seulement du nombre d'achats.

## 2026-12-17 — Supprimer l'inflation des prix (PC)
**Prompt optimisé** : *Rôle* : équilibreur. Retirer tout de suite l'inflation (+2 % sur tous les prix à chaque achat).
**Fait** : INFLATION = 0 (src/data/boutique.js), ancienne valeur gardée derrière globalThis.__INFLATION.

## 2026-12-17 — Un lot = 3 achats, Chance rééquilibrée par la table, légendaires seulement si énorme Chance (PC)
**Prompt optimisé** : *Rôle* : équilibreur. Tout lot compte pour 3 achats quelle que soit sa rareté ; comme ça renforce la Chance, la rééquilibrer par sa valeur dans la table POINT (les pièces suivent) ; pas de plafond à 100 % à l'affichage ; énormément de Chance = que des légendaires, mais très très improbable ; règle : tout équilibrage passe par la table et se répercute partout.
**Fait** : lot = 3 achats ; Chance par paliers, POINT.veine 2 → 1,26 ; affichage de la répartition complète ; tournoi ancien/nouveau identique ; règle 5 bis dans CLAUDE.md ; STATS.xlsx refait.

## 2026-12-17 — Annuler le changement des Lames (PC)
**Prompt optimisé** : *Rôle* : équilibreur. Remettre les Lames à +1,9 % de dégâts par point (changement non demandé) ; ne toucher qu'à ce que Louis demande ; revenir sur la vie des cafards au point de départ de ses demandes.
**Fait** : POINT.lames 2,0 → 0,668 (essai gardé derrière __LAMES_57). Vie des cafards : question posée à Louis sur l'état exact à retrouver.

## 2026-12-17 — Vie des cafards un peu plus douce que hier soir, rien d'autre (PC)
**Prompt optimisé** : *Rôle* : équilibreur. Par rapport à l'état d'hier soir, rendre la hausse de vie des cafards d'une manche à l'autre un petit peu plus douce. Ne toucher à AUCUN autre paramètre.
**Fait** : formule d'hier soir remise, vieEtape 1,12 → 1,08 ; essais du jour annulés (gardés derrière __VIE_LINEAIRE).

## 2026-12-17 — Liste de tout ce que Claude a changé sans demande (PC)
**Prompt optimisé** : *Rôle* : auditeur. Relire les demandes de Louis et le jeu actuel ; lister tout ce que Claude a ajouté ou modifié de lui-même, sans son accord (comme les Lames ou l'ancien adoucissement des gros dégâts). Ne rien modifier, seulement lister.
**Fait** : liste dans la réponse (session du 17/12 en entier ; formules non linéaires encore actives dans le code) ; rien modifié.

## 2026-12-17 — Retours sur la liste « fait sans demande » (PC)
**Prompt optimisé** : *Rôle* : équilibreur, sans aucune initiative. Intérêts linéaires ; argent = cafard × Prime × doré × Combo ; annuler la Chance ÷ 3,7 ; plus de hausse de l'argent par étape, étapes 1-3 cafards de base puis espèces plus grosses ; supprimer l'arrêt à 300 s et accélérer le temps ×5/×10/×100 ; critique toujours ×2 ; retirer les planchers Nid −9 et 1 %. Garder Multi-lancer 0,08, perte à 2 décimales, diamètre, décors.
**Fait** : tout appliqué derrière des interrupteurs (anciens calculs gardés) ; Prime, doré et Combo non baissés (question à Louis).

## 2026-12-17 — Règle : vérifier tout ce qu'on affirme (PC)
**Prompt optimisé** : *Rôle* : gardien des règles du projet. Ajouter une règle : Claude vérifie (code lu, calcul mesuré dans le jeu) chaque chiffre ou explication avant de l'affirmer, et dit clairement ce qui n'a pas été vérifié.
**Fait** : Règle 7 dans CLAUDE.md. Diamètre : gardé tel quel (pire cas réel 7,7 cm).

## 2026-12-17 — Chance : 100 % = 100 % de légendaires (PC)
**Prompt optimisé** : *Rôle* : dev gameplay. Afficher la Chance en % de façon qu'à 100 % de Chance la boutique ne propose que des légendaires. Ne pas toucher à la valeur des points.
**Fait** : « X % de Chance » = veine × 0,1 ÷ 3 ; 100 % = veine 30 (vérifié dans le jeu) ; POINT.veine inchangé (4,62 : 6,5 points pour 100 %).

## 2026-12-17 — Gros message : 9 demandes (cercle, son, émoticônes, emojis, socle d'augmentes, boutique, bord collant, Tirelire, skins) + règle « une à la fois » (PC)
**Prompt optimisé** : *Rôle* : dev gameplay + DA. D'abord ajouter une règle : découper les gros messages en étapes et les traiter une par une, dans l'ordre. Puis : 1) cercle de couleur sous les toupies tout petit ; 2) couper musique et sons quand on quitte la fenêtre (PC et téléphone) ; 3) chat d'émoticônes de toupie dessinées (style Clash Royale, anti-spam) ; 4) redessiner tous les emojis du jeu avec un style propre ; 5) socle à 3 branches sur le bureau qui tient les augmentes, page détail (description + apport depuis le début de la partie) ; 6) quitter la partie pendant la boutique ferme la boutique ; 7) bord collant = inverse du rebondissant (plus on arrive fort, plus c'est dur d'en sortir) ; 8) Tirelire : intérêts après les achats (Prêt), bien calculés ; 9) skins pour toutes les pièces qui n'en ont pas.
**Fait** : règle 8 dans CLAUDE.md ; demandes traitées une par une (voir les entrées suivantes).

## 2026-12-17 — Demande 1/9 : cercle de couleur sous les toupies plus petit (PC)
**Prompt optimisé** : *Rôle* : dev 3D. Le cercle de couleur sous la toupie gêne la vue : le réduire à un fin liseré au pied de la toupie, en gardant la couleur du camp.
**Fait** : anneau 0,040–0,046 (avant 0,043–0,058, 3× plus large), vérifié en jeu ; ancien derrière __HALO_LARGE.

## 2026-12-17 — Demande 2/9 : couper le son quand on quitte la fenêtre (PC)
**Prompt optimisé** : *Rôle* : dev audio web. Quand la fenêtre est fermée, cachée ou n'a plus le focus (téléphone et PC), couper musique et sons ; les remettre au retour.
**Fait** : visibilitychange / blur / focus / pagehide / pageshow → pause de la musique + suspension du son ; vérifié dans le navigateur (onglet caché, perte de focus, clic pendant la coupure, retour).

## 2026-12-17 — 1er équilibrage par le calcul, agent mathématicien (PC)
**Prompt optimisé** : *Rôle* : mathématicien d'équilibrage. Sans lancer de combat, à partir des mesures du dernier équilibrage (16/12) corrigées de TOUS les changements depuis, estimer la meilleure valeur POINT de chaque stat ; 100 % de Chance = 100 % de légendaires, très improbable.
**Fait** : rapport docs/EQUILIBRAGE-MATHS-17-12.md ; appliqué Prime 3,7 et Chance 2 (vérifié dans le jeu) ; Trèfle doré, Combo, Nid : questions à Louis.

## 2026-12-17 — Demande 3/9 : émoticônes de toupie en partie (PC)
**Prompt optimisé** : *Rôle* : illustrateur + dev UI. Installer un logiciel de dessin (Inkscape), dessiner des émoticônes liées à la toupie avec une personnalité, et ajouter en partie un « chat » d'émoticônes seulement, comme Clash Royale, avec un anti-spam.
**Fait** : Inkscape 1.4.4 installé (winget) ; 8 émoticônes de la mascotte Pivot (SVG Inkscape → PNG) ; bouton + grille + bulles, anti-spam, envoi en ligne (salon et défi à 2) ; vérifié PC et téléphone en solo.

## 2026-12-17 — Demande 4/9 : redessiner tous les emojis du jeu (PC)
**Prompt optimisé** : *Rôle* : illustrateur d'interface. Remplacer tous les emojis du jeu par des icônes dessinées soi-même, avec une personnalité et un style propres au jeu.
**Fait** : 164 icônes SVG (style Pivot), remplacement automatique à l'affichage (src/icones.js), aucun emoji oublié (script de contrôle) ; vérifié PC et téléphone.

## 2026-12-17 — Émoticônes animées, 6 seulement, banque façon Clash Royale (PC)
**Prompt optimisé** : *Rôle* : illustrateur + dev UI. Refaire les émoticônes en ANIMÉ, 6 simples (salut, rire, pleurs, colère, bravo, surprise) avec des toupies personnifiées ; banque de 6 choisie dans l'atelier parmi celles débloquées, comme le deck d'émoticônes de Clash Royale.
**Fait** : 9 émoticônes animées (6 de départ en partie, 3 à débloquer), vérifié en jeu. Reste : choix de la banque dans l'atelier, bouton Muet, déblocage.

## 2026-12-17 — Plan site + achats, émoticônes à gagner ; sous-agents moins chers (PC)
**Prompt optimisé** : *Rôle* : chef de projet. 1) Noter pour plus tard : sortie sur un site avec comptes et achats intégrés (serveur, matchmaking à voir ensemble), puis les stores ; émoticônes : 1-2 de base, d'autres par niveaux, d'autres seulement en boutique à prix démesurés. 2) Trouver comment faire coûter beaucoup moins de tokens aux sous-agents pour un résultat proche.
**Fait** : docs/PLAN-SITE-ET-ACHATS.md + mémoire ; règle « sous-agents économes » proposée (CLAUDE.md, en attente d'accord).

## 2026-12-17 — Banque de 6 émoticônes dans l'atelier + Muet (PC)
**Prompt optimisé** : *Rôle* : dev UI. Comme le deck d'émoticônes de Clash Royale : choisir 6 émoticônes dans l'atelier parmi celles débloquées ; en partie, ces 6 + un bouton Muet.
**Fait** : onglet Émoticônes de l'atelier, sauvegarde, grille en partie + Muet ; vérifié PC et téléphone.

## 2026-12-17 — Socle des augmentes sur le bureau + page de leur apport (PC)
**Prompt optimisé** : *Rôle* : dev 3D + UI. Un socle à 3 branches sur le bureau qui tient les augmentes ; clic dessus → page avec chaque augmente, son descriptif et ce qu'elle a apporté dans la partie (ex. dégâts bonus sur les cafards).
**Fait** : socle 3D cliquable, page Mes augmentes, suivi de l'apport de chaque augmente ; vérifié PC et téléphone.

## 2026-12-17 — Quitter pendant la boutique : la fermer (PC)
**Prompt optimisé** : *Rôle* : dev UI. Si on quitte la partie pendant la boutique, la boutique ne doit pas rester affichée au menu.
**Fait** : boutique fermée en quittant, et jamais rouverte après ; vérifié sur PC.

## 2026-12-17 — Bord collant : l'inverse du rebondissant (PC)
**Prompt optimisé** : *Rôle* : dev physique. Bord collant : plus la toupie arrive vite, plus elle a du mal à repartir (inverse du bord rebondissant, où elle repart plus fort).
**Fait** : vitesse gardée qui baisse avec la vitesse d'arrivée ; rotation inchangée.

## 2026-12-17 — Tirelire : intérêts au Prêt et bien calculés (PC)
**Prompt optimisé** : *Rôle* : testeur. Vérifier que la Tirelire verse ses intérêts après les achats (au Prêt) et que le montant est juste (172 💰 à 12 % doit donner 192).
**Fait** : mesuré en jeu 172 → 192 ; les 184 venaient de l'ancienne formule logarithmique, déjà retirée. Aucun code changé.

## 2026-12-17 — Skins pour toutes les pièces (PC)
**Prompt optimisé** : *Rôle* : directeur artistique. Donner des skins à toutes les pièces de toupie qui n'en ont pas.
**Fait** : 36 pièces sans skin reçoivent leur skin signature et les 8 familles ; vérifié en jeu.

## 2026-12-17 — Une musique pour le menu, une contre les cafards, une en duel (PC)
**Prompt optimisé** : *Rôle* : sound designer. Garder la musique du menu ; au lancement de la partie elle se baisse et une nouvelle démarre contre les cafards ; au duel, elle se baisse et une autre démarre, avec des rythmes différents.
**Fait** : lo-fi au menu, musique synthétisée « cafards » puis « duel » en partie, fondus mesurés.

## 2026-12-17 — Atelier : espace vide, bouton ×3 inutile (PC)
**Prompt optimisé** : *Rôle* : dev UI. Enlever le bouton ×1/×2/×3 en bas à droite de l'atelier ; mieux utiliser l'espace vide de l'atelier.
**Fait** : bouton caché hors partie (bug d'affichage). Espace vide : en attente de précision.

## 2026-12-17 — Équilibrage par stat : les 4 stats d'argent à égalité (PC)
**Prompt optimisé** : *Rôle* : équilibreur. Comparer les stats entre elles (table POINT, monter ET baisser) pour qu'un spécialiste d'une stat soit aussi fort qu'un autre ; Prime, Combo, Trèfle doré, Tirelire doivent chacune suffire seule.
**Fait** : POINT prime 1,0, combo 5,11, chance 6,41, tirelire 1,24 → ×2,2 d'argent chacune à 20 points.

## 2026-12-17 — Bord collant A+B, suppression des 2 💰 de fin de manche (PC)
**Prompt optimisé** : *Rôle* : dev gameplay. Bord collant : l'Inertie réduit la rotation perdue, le Rebond fait coller moins longtemps (pas l'Inertie pour la vitesse). Supprimer le revenu fixe de 2 💰 par manche.
**Fait** : A + B dans physics.js ; revenuManche à 0. Vérifié : chargement sans erreur, revenu 0.

## 2026-12-17 — Atelier : combler l'espace vide (PC)
**Prompt optimisé** : *Rôle* : designer UI. Rendre l'atelier plus rempli et agréable sans surcharger d'informations ; onglet émoticônes plus ergonomique.
**Fait** : plaque du build sous la toupie (nom, style, 3 chiffres) ; 5 onglets sur une ligne.

## 2026-12-17 — Icônes nettes et professionnelles (PC)
**Prompt optimisé** : *Rôle* : directeur artistique. Remplacer les icônes pixelisées par un jeu d'icônes vectoriel professionnel (recherche d'assets libres), sans perdre les codes existants.
**Fait** : Microsoft Fluent Emoji (MIT) pour les 164 icônes ; anciens dessins derrière __ICONES_MAISON.

## 2026-12-17 — Icônes maison 3D néon (PC)
**Prompt optimisé** : *Rôle* : directeur artistique + agent critique. Icônes avec de la personnalité et du sens, style 3D brillante premium, palette moderne/futuriste ; boutique = carton cohérent ; les mettre dans le jeu puis faire les autres.
**Fait** : 6 icônes de menu dans la barre (PC + téléphone).

## 2026-12-17 — Icônes 3D néon : boutique refaite, barre de menu, lot 1 des stats (PC)
**Prompt optimisé** : *Rôle* : directeur artistique + critique. Boutique = carton cohérent ; mettre les icônes dans le jeu ; lancer les autres par lots.
**Fait** : carton ouvert ; 6 icônes de menu ; 10 icônes de stats dans l'atelier.

## 2026-12-17 — Icônes 3D néon : lot 2, les 17 autres stats (PC)
**Prompt optimisé** : *Rôle* : directeur artistique + critique. Enchaîner le lot 2 des icônes de stats.
**Fait** : 27/27 stats en 3D néon dans l'atelier.

## 2026-12-18 — Icônes 3D néon : lot 3, accueil + monnaies (PC)
**Prompt optimisé** : *Rôle* : directeur artistique + critique. Lot 3 (accueil, monnaies, boîte mystère), vérifié PC et téléphone.
**Fait** : 10 emojis remplacés partout par des icônes 3D néon.

## 2026-12-18 — Retirer l'ombre sous les icônes 3D (PC)
**Prompt optimisé** : retirer l'ombre portée de toutes les icônes 3D, re-rendre, vérifier PC + téléphone.
**Fait** : 43 icônes sans ombre.

## 2026-12-18 — Refaire le socle des augmentes dans Blender, articulé sans interpénétration (PC)
**Prompt optimisé** : refaire le socle (forme plus esthétique) et son animation : les pièces ne doivent plus se traverser.
**Fait** : socle v2 à cardans (fourche + lunette), vérifié PC + téléphone.

## 2026-12-18 — Socle : retirer la barre, voir le socle adverse en duel (2 couleurs), l'écarter de l'arène (PC)
**Prompt optimisé** : retirer la barre de métal qui gêne, afficher en duel le socle adverse et ses augmentes dans une autre couleur, écarter un peu le socle de l'arène.
**Fait** : charnière au lieu de la fourche, socle rouge adverse, places selon l'arène ; vérifié PC + téléphone.

## 2026-12-18 — Organisation en spécialistes : fiches de rôle et règle 9 (PC)
**Prompt optimisé** : *Rôle* : chef de projet technique. Créer roles/EQUILIBREUR, ARTISTE, TESTEUR, DEVELOPPEUR et TRONC-COMMUN (domaine, fichiers autorisés, état, décisions, pièges, mémoire), puis ajouter la règle 9 à CLAUDE.md. Aucun code du jeu modifié.
**Fait** : 5 fiches dans roles/ + règle 9 (chef de projet, une session fresh par spécialiste, vérification avant annonce, agent critique sur demande).

## 2026-12-18 — Étape 1 : Tirelire vs toupie forte (PC)
**Prompt optimisé** : rôle Équilibreur ; mesurer (tournoi Node, sans rien modifier) A toupie la plus forte qui achète, B toupie extrême Tirelire, C toupie Endurance sans aucun achat ; dire si B gagne par l'argent du début, si C gagne sans acheter, si les achats pèsent assez, si l'argent reste non exponentiel ; pistes chiffrées (a) achats plus forts + Tirelire, (b) vie des cafards du début, (c) autre, sans les appliquer.
**Fait** : rapport docs/notes-sessions/2026-12-18-tirelire-vs-forte.md. B gagne dans les parties longues (intérêts linéaires = exponentiels), C fait top 4 une fois sur deux sans rien acheter, achats peu impactants, vie é1 (4,0) > é3 (3,1). Piste recommandée : couper l'exponentielle des intérêts. Rien de modifié dans le jeu.

## 2026-12-18 — Installer les compétences du jeu (PC)
**Prompt optimisé** : *Rôle* : organisateur. Rendre actives pour toutes les sessions du jeu (chef de projet, spécialistes, Cloud) les compétences trouvées par le veilleur : blender-script, jeu-threejs, equilibrage-incremental (+ son).
**Fait** : copiées dans .claude/skills/, citées dans chaque fiche de roles/ et dans le tronc commun (règle 13).

## 2026-12-18 — Étape 2 : sons moins électroniques (PC)
**Prompt optimisé** : rôle Artiste son (WebAudio). Rendre la musique et les sons moins électroniques, plus organiques : chill au menu, à l'atelier et à la boutique, épiques en combat (partie, duel), dans src/audio.js seulement ; ancien son derrière __SONS_ELECTRO ; vérifier PC et téléphone (déclenchement, console, niveaux).
**Fait** : musique v4 par modèles physiques (guitare et contrebasse Karplus-Strong, piano feutré, balais ; en combat cordes spiccato, taïkos, chœur, cor) à la place du lo-fi et de la v2 ; carrés et dents de scie des bruitages filtrés ; tic d'horloge en bois ; ressort du lanceur. Mesuré : menu −35,6, partie −33,4, duel −32,6 dB RMS, crêtes ≤ −17,6 dB. Logiciel : aucun nouveau, Blender (aud) n'a pas servi.

## 2026-12-18 — Étape 1 bis : vie des cafards et poids des améliorations (PC)
**Prompt optimisé** : rôle Équilibreur ; Louis garde des intérêts linéaires ; trouver comment (1) baisser un peu la vie des cafards, surtout aux étapes 1-3, et (2) rendre une toupie qui achète nettement plus forte que la même sans achat (nul presque impossible), sans plus d'argent et en gardant les styles équilibrés ; mesurer en tournoi et en vraie physique ; appliquer seulement dans mes fichiers, sinon donner les valeurs.
**Fait** : rapport docs/notes-sessions/2026-12-18-etape1bis-vie-et-achats.md. Solution k = 2 : POINTS_ACHAT 0,5 → 1 (boutique.js, Développeur) + stats d'argent ÷2 dans POINT, vie renfort 0,45 → 0,2 et ×1,025 par lancer (config.js). Physique é6 : victoires de l'acheteur 48 → 65 %, nuls 33 → 19 % ; nuls surtout dus à la fenêtre d'égalité de 0,3 s (décision de Louis). Rien appliqué (hors de mes fichiers).

## 2026-12-18 — Étape 1 bis (suite) : application de k = 2 (PC)
**Prompt optimisé** : rôle Équilibreur (autorisation exceptionnelle du chef de projet pour boutique.js et config.js) ; appliquer en un seul commit la solution k = 2 : POINTS_ACHAT 0,5 → 1 (prix du Nid inchangé), stats d'argent ÷2 dans POINT, vie des cafards renfort 0,45 → 0,2 et ×1,025 par lancer ; un seul interrupteur __AVANT_K2 ; ne pas toucher fenetreEgalite ; vérifier tournoi + duel physique é6 + boutique PC/téléphone.
**Fait** : appliqué derrière globalThis.__AVANT_K2. Pièces inchangées (le ÷2 vient après le budget des pièces). Tournoi : acheteur contre même toupie sans achat 60/73 → 71/87 % (é3/é6) ; physique é6 48/33/19 → 65/20/16 % (victoire/nul/défaite). Boutique : lot de 3 = +3 points au même prix (PC et téléphone). STATS.xlsx non régénéré : l'outil refuse (13 écarts de formules, déjà présents avant ce changement).

## 2026-12-18 — Étape 3 : pièces refaites et emboîtement (PC)
**Prompt optimisé** : rôle Artiste 3D. Inventorier les 80 pièces de toupie (finition, texture, chevauchements mesurés par script), refaire les modèles fautifs des pires aux moins graves (règle 5 : forme cohérente, montage sur l'axe ; règle 3 : anciens .glb archivés), contrôler tous les assemblages par script, captures PC et téléphone ; signaler ce qui relève du code (topMesh.js, piecesUniques.js).
**Fait** : outils/emboitement/controle.mjs (voxels, 1 304 paires) et planche.mjs ; inventaire docs/notes-sessions/2026-12-18-inventaire-pieces.md ; lot 1 : 8 modèles refaits (bases plomb, tirelire, trésor, noyau ; couronne lames ; pointes bille, pivot, rubis). Conflits 322 → 239, 0 entre modèles Blender ; les 239 restants viennent de la géométrie du code (liste pour le Développeur).

## 2026-12-18 — Étape 3, lot 2 : finition des modèles (PC)
**Prompt optimisé** : rôle Artiste 3D. Donner à chacune des âmes en modèle un socle propre, texturé et cohérent avec sa stat ; finir les bases et couronnes en modèle les plus pauvres ; proposer (ou livrer en .glb) la forme du disque de liaison et des pointes du code pour le Développeur ; gabarit respecté (controle.mjs), anciens .glb archivés, planche avant/après.
**Fait** : 16 socles d'âme propres (le dragon a déjà le sien), finition de 5 modèles (alu, gyro, couronnes large, dents, lames) ; 3 .glb prêts à brancher (couronne-flasque, ame-socle-code, pointe-platine). Contrôle : 239 paires inchangées, 0 entre modèles Blender. Planche docs/notes-sessions/2026-12-18-planche-lot2.jpg.

## 2026-12-18 — Fenêtre d'égalité 0,3 → 0,1 s (PC)
**Prompt optimisé** : rôle Équilibreur (autorisation exceptionnelle : ligne `fenetreEgalite` de src/config.js seulement). Appliquer la décision de Louis (0,3 → 0,1 s), ancien réglage derrière `__EGALITE_03` ; mesurer en vraie physique acheteur contre non-acheteur (étape 6) et 2 toupies identiques, avant/après.
**Fait** : 300 duels physiques par cas. Acheteur/non-acheteur : 68/22/10 → 73/7/20 (V/N/D). Toupies identiques : 37/31/32 → 37/21/42 (nuls encore fréquents : chutes quasi simultanées).

## 2026-12-18 — Étape 3 : emboîtement des pièces du code (PC)
**Prompt optimisé** : rôle Développeur (Three.js). Faire tenir les pièces construites par le code (src/topMesh.js, src/piecesUniques.js) dans le gabarit d'emboîtement de l'Artiste (base r ≤ 25,5 mm, rien au-dessus de son haut sous l'âme, alésage des couronnes ≥ 26,2 mm), sans changer aucune stat ; base cœur : cœurs sur le dessus. Brancher les 3 modèles de montage de l'Artiste (flasque, socle d'âme, platine). Anciennes formes derrière `__FORMES_AVANT_EMBOITEMENT`. Critères : `controle.mjs` = 0 conflit, captures PC + téléphone de la base cœur, console sans erreur.
**Fait** : 239 → **0 conflit** (avec l'interrupteur : 239, retour vérifié). Corrigés : bases lestée, cœur, noyau, coffre, écailles, braise, gyro, aimantée ; couronnes roulement, tisseuse, chaîne, lames ; rivets de niveau (7 bases : ils entraient de 1,5 à 1,9 mm dans l'âme ; couronnes : hors alésage). Branchés : flasque ajourée (le disque ne traverse plus les bases), socle d'âme et platine des pointes du code. Captures base cœur PC et téléphone, console sans erreur.

## 2026-12-18 — Étape 4 : stats à 100 % et Chance au-delà (PC)
**Prompt optimisé** : rôle Développeur (Three.js, interface). 1) Pour chaque stat qui peut arriver au bout (100 % de chance ou plus aucune perte), expliquer dans le jeu ce que devient un point de plus, d'après le code d'aujourd'hui (aide de la stat + ligne sur l'offre de boutique). 2) Chance 🎲 à 100 % : un achat de Chance donne ses points ×3,5 (au lieu de la rareté) à une AUTRE stat tirée au hasard, au prix de cette stat, montrée sur l'offre ; ancien comportement derrière `__CHANCE_PLAFOND`. Sans toucher la table POINT ni les bots. Critères : test d'achat réel, captures PC + téléphone, console propre.
**Fait** : `auDela100()` (stats.js) pour Critique, Blocage, Cafards dorés, Chance, Endurance, Glisse, Inertie, Équilibre ; ligne « 🔝 100 % » sur les offres et « À 100 % » dans l'aide. Textes faux corrigés (Critique : toujours ×2, au-delà plus d'effet ; Blocage : surplus → Endurance). Chance au-delà : cible tirée à l'affichage de l'offre (badge ×3,5, « → ×3,5 sur Lames »), hors Nid, Multi-lancer et Priorité. Test : Lames +10,5 points (3 × 3,5 ; légendaire : 9), Chance inchangée, 47 💰 (légendaire : 41), 3 achats comptés sur Lames.

## 2026-12-18 — Étape 4 (bots) : la Chance au-delà de 100 % (PC)
**Prompt optimisé** : rôle Équilibreur. Apprendre aux bots (src/bots.js, tests/equilibrage/) la règle du Développeur (c7e802b) : au-delà de 100 % de Chance, l'offre de Chance vise une stat tirée (points ×3,5, prix ×2,5) ; les bots l'évaluent selon cette stat. Tournoi court avant/après, signaler sans corriger.
**Fait** : `offreBot()` dans bots.js (achats normaux et stratèges, étude des augmentes). Contrôle : une offre au-delà donne bien 10,5 points d'Élan pour 47 💰 (commune : 3 points, 19 💰). Tournoi 800 parties (jeu / réel) : places inchangées au bruit près (Orpailleur 6,80 → 6,82 ; 4,92 → 5,08) : sur 600 parties, aucun bot n'atteint 100 % de Chance (il faut ~30 points de Chance achetés).

## 2026-12-18 — Étape 4 bis : stats en effets concrets (PC)
**Prompt optimisé** : rôle Développeur (interface). Pour chaque stat affichée en % ou en coefficient, montrer ce qu'elle change EN JEU pour la toupie du joueur (secondes de rotation, dégâts d'un coup, distance de glisse…), calculé avec les vraies formules (calculer, tempsRotation, physics.js), dans l'aide de la stat et sur l'offre (avant → après). Aucune valeur changée ; ancien affichage derrière `__AIDE_STATS_AVANT`. Critères : un exemple mesuré dans le jeu, PC + téléphone, console propre.
**Fait** : `CONCRET` / `concret()` / `concretAvantApres()` (stats.js) pour Perte de vitesse et Équilibre (s sans choc), Inertie (tr/min perdus), Glisse (cm glissés), Rebond (tr/min par bord), Lames (dégâts du 1er coup), Critique (dégâts moyens), Blocage et dorés (sur 100), Prime (💰 par cafard), Second souffle (tr/min), Feu (dégâts/s). Ligne 🎮 sur les offres, « En jeu, ta toupie » dans l'aide. Mesuré (vraie boucle physique, toupie de base au centre) : 3,2 % → 23,44 s, 3,1 % → 24,20 s ; l'offre annonce 23,4 s → 24,2 s. Formule du coup partagée (config.js : DEGATS_BASE, ROTATION_CAFARD, elanCoup ; valeurs inchangées).

## 2026-12-18 — Étape 4 ter : dégâts critiques au-delà de 100 % (PC)
**Prompt optimisé** : rôle Développeur. Décision de Louis : « chaque % de crit au-dessus de 100 devient des % de dégâts critiques » (120 % → ×2,2, 150 % → ×2,5), un point valant autant avant et après 100 % ; ancien (toujours ×2) derrière `__CRIT_X2`. Mettre à jour auDela100, l'aide et l'offre ; sans toucher la table POINT. Vérifier au seuil et au seuil + 5 points.
**Fait** : x = 0,06 × pente × points (la chance linéaire ; `proba()` = min(1, x) par défaut, donc 100 % affiché = x = 1) ; critMult = max(2, 1 + x). Textes mis à jour (aide, offre, valeur courte « crit ×2,16 »). Vérifié : 1 point = 3,23 % ; seuil ×2, +5 points ×2,16 ; mesuré en physique sur 400 coups : dégâts ×1,086 (annoncé ×1,081).

## 2026-12-18 — Étape 4 quater : corrections de la Chance au-delà de 100 % (PC)
**Prompt** : rôle dev gameplay. Corriger l'offre de Chance au-delà de 100 % : pas de surcoût ×2,5, elle coûte un achat de Chance (même courbe) ; elle booste la stat tirée (×3,5) mais l'achat est compté pour la Chance (le prix de la stat tirée ne monte pas) ; le Nid peut être tiré (valeur cohérente avec ×3,5) ; Multi-lancer et Priorité restent exclus. Textes mis à jour, ancien derrière `__CHANCE_PLAFOND`, sans toucher bots.js. Vérifier par un vrai achat en jeu.
**Fait** : paquetChance = prix d'un lot commun de Chance, achats comptés pour la Chance, points = k × 3,5 (Nid : k × 0,5 × 3,5 = 5,25 cafards pour 3 achats). Vérifié en jeu : offre Lames 105 💰 = prix normal de la Chance, Lames +10,5, prix des Lames 19 → 19, achats de Chance 6 → 9 ; Nid : +5,25, prix du Nid 9 → 9.

## 2026-12-18 — Étape 4 quater (bots) : Chance au-delà de 100 %, nouvelle règle (PC)
**Prompt optimisé** : rôle Équilibreur. Adapter `offreBot()` (src/bots.js) à la règle corrigée par Louis (846c457) : prix d'un lot commun de Chance, 3 achats comptés pour la Chance, rien pour la stat tirée (Nid tirable). Contrôle d'une offre, commit, push.
**Fait** : offreBot marque le lot `idAchats: 'veine'` ; les achats des bots (et de l'étude des augmentes) sont comptés pour la Chance. Contrôle : offre Équilibre 10,5 points pour 105 💰 = prix d'un lot commun de Chance, « 3 → veine ».

## 2026-12-18 — Étape 4 quinquies : Nid tiré par la Chance = +1,75 cafard (PC)
**Prompt** : rôle dev gameplay. Le Nid tiré par la Chance au-delà de 100 % suit le rapport du légendaire (×3 → +1,5 cafard) : ×3,5 → +1,75 cafard (et non 5,25). Mettre à jour le texte de l'offre, vérifier par un vrai achat, sans toucher bots.js.
**Fait** : paquetChance donne au Nid 0,5 × 3,5 = 1,75 cafard pour un lot de 3 ; l'offre affiche « (+1,75 cafard) ». Vérifié en jeu : Nid 0 → 1,75 (bureau 10 → 11,5 cafards, au demi-cafard), payé 19 💰 = prix de la Chance, prix du Nid 9 → 9.

## 2026-12-18 — Étape 5 : mesure de la Glisse (PC)
**Prompt optimisé** : rôle Testeur ; mesurer (sans rien modifier) si la Glisse atteint 0 % trop vite.
**Fait** : 0 % à 3,99 points (POINT 4,4, achat = 1 point) = 2 lots ; bots jamais sous 22 % ; rapport docs/notes-sessions/2026-12-18-glisse.md.

## 2026-12-18 — Étape 5 : Glisse négative (PC)
**Prompt** : rôle dev gameplay Three.js. Louis : la Glisse peut passer sous 0 % (plus la toupie glisse, plus elle accélère). Laisser la baisse linéaire continuer sous 0 pour la Glisse seule (frottement négatif → vitesse ajoutée en proportion dans physics.js), avec un garde-fou de vitesse maximale (ni traversée des bords, ni chocs cassés) ; affichage clair (« −5 %/s : la toupie accélère ») dans l'aide et les offres, effet concret compris. Sans toucher POINT ni COEF.glisse ; ancien derrière `__GLISSE_PLANCHER_0`.
**Fait** : baisseGlisse() sans plancher, VITESSE_MAX_GLISSE = 1,5 m/s (config.js, 1,2 cm par sous-pas de 8 ms) ; textes de la stat, de l'aide, de l'offre et de l'effet concret (« accélère : 150 cm/s en 2,8 s »). Vérifié : 6 points → −17,5 %/s, la toupie accélère entre les bords, reste dans l'arène ; 30 points → vitesse max 152 cm/s (pente de l'arène comprise), physique stable ; interrupteur → 0 %.

## 2026-12-18 — Étape 6 : recherche de l'atelier corrigée (PC)
**Prompt** : rôle dev interface. Louis : cliquer sur Chance dans l'atelier propose des pièces sans Chance. Trouver la cause, corriger ce filtre et tous les filtres de stat qui ont le même défaut, écrire un test (tests/) qui vérifie sur tout le catalogue que chaque pièce proposée a la stat et qu'aucune n'est oubliée ; décider pour les malus. Sans changer les pièces.
**Fait** : cause = la recherche comparait aussi les identifiants (« chance » = id du Trèfle doré, la stat « Chance » est veine) et gardait les pièces dont le nom contient le mot. statsRecherche/piecesRecherche (stats.js) : nom exact d'abord ; malus proposés (après les bonus), jamais une stat à 0. tests/recherche-atelier.mjs : 27 filtres × 95 pièces, vert. En jeu : Chance 8 → 3 pièces. Ancien : `__RECHERCHE_AVANT`.

## 2026-12-18 — Étape 6 (fin) : textes Chance / Trèfle doré (PC)
**Prompt** : corriger le texte de la Pépite (« Chance » alors qu'elle donne du Trèfle doré) et les autres textes qui confondent Chance (veine) et Trèfle doré (chance), textes seulement ; ancien derrière `__RECHERCHE_AVANT`.
**Fait** : Pépite → « Trèfle doré, et seulement lui » ; Couronne à amulettes, Âme boussole et augmente Trèfle à quatre feuilles : « Veine » → « Chance » (nom affiché de la stat) ; traductions anglaises ajoutées (Golden clover / Luck). Vérifié en jeu (FR + EN), console propre.

## 2026-12-18 — Étape 7 : parties exceptionnelles (PC)
**Prompt optimisé** : rôle Équilibreur. Mesurer sur la version actuelle (tournoi de bots, 1 500 parties × 2 modes) la distribution des parties et le % de parties « exceptionnelles » (meneur ≥ 2× la force médiane), leurs causes ; proposer 2-4 mécanismes chiffrés pour 5-10 %, sans emballer l'argent. Rien appliqué.
**Fait** : aujourd'hui 4,6 % (jeu é10) / 0,8 % (réel é6), dues aux offres rares. Jackpot 2 % (offre de combat ×6 au prix ×1,6) → 7,5 % / 2,2 %, argent inchangé ; paliers 6,9 % ; raretés seules sans effet. Défaut signalé : forceDuel NaN pour ~0,6 % des Hydre. Rapport docs/notes-sessions/2026-12-18-parties-exceptionnelles.md.

## 2026-12-18 — Glisse : base très faible, 0 % en 5 lots (PC)
**Prompt optimisé** : rôle Équilibreur (autorisation : COEF.frottement de stats.js seulement). Perte de base 27,4 → 50 %/s, 0 % de perte en 5 lots communs (POINT.glisse recalculé), ancien derrière `__GLISSE_AVANT_18_12` ; vérifier en vraie physique cafards et bords, tournoi, Endurance/Équilibre/Inertie, tableau lots → perte.
**Fait** : COEF.frottement 0,32 → 0,6931, POINT.glisse 4,4 → 1,17 (après le budget des pièces). Perte par lots 0→7 : 50 / 43 / 34 / 24 / 13 / 0 / −15 / −32 % (avant 27 / 8 / −18…). Physique, toupie de base : 3,55 cafards tués par lancer (4,16 avant), bord du bureau atteint 59 % (89 %), duel 35 cm 100 %. Tournoi : places inchangées au bruit près. Endurance, Équilibre, Inertie : pas dans le même cas. STATS.xlsx : outil toujours cassé.

## 2026-12-19 — Parties exceptionnelles : pas de Jackpot (PC)
**Prompt optimisé** : rôle chef de projet. Louis refuse le Jackpot 2 % (et toute offre spéciale). « Partie exceptionnelle » = rare (≈ 1 sur 1 000) où les augmentes s'accordent très bien avec les améliorations dorées reçues, sans avoir beaucoup de Chance : un peu de RNG, pas de stratégie qui gagne toujours.
**Fait** : rien appliqué ; étape 7 close (le boost actuel des améliorations dorées suffit selon Louis). Jackpot non codé.

## 2026-12-19 — Bug bots Hydre (PC)
**Prompt optimisé** : rôle Développeur. ~0,6 % des bots Hydre finissent avec des Tours ≤ 0 (forceDuel NaN). Trouver la cause, corriger à la source (choix du bot ou formule bornée, même règle que le joueur ; pas la table POINT), ancien derrière `__HYDRE_AVANT_19_12`, dire si un joueur humain peut y tomber ; mesure avant/après sur beaucoup de bots + tournoi court.
**Fait** : cause = Engrenage double (Rotation −61 %) + augmente Jumelle (100 % de ses malus une 2e fois) : 1 − 2 × 0,61 → −130 tr/min (plus de plancher depuis le 17/12). Le joueur aussi (coups négatifs sur les cafards). Correctif : Rotation jamais sous 1 % (6 tr/min, stats.js) et un bot ne prend plus une augmente qui ferait tomber sa rotation au plancher (augmentes.js). Bug annexe vu : avec NaN, duelSimule donnait la victoire au 2e bot (le bot NaN gagnait ~1 duel sur 2). Tournoi 3 000 parties : 79 et 64 bots sur 24 000 → 0 ; Hydre 6,50 → 6,57-6,66 de place, autres styles au bruit près.

## 2026-12-19 — Jumelle sans malus (PC)
**Prompt optimisé** : rôle Développeur. Décision de Louis : « retire le malus de la Jumelle » : +1 toupie sans aucun malus, comme un achat de Multi-lancer (avec l'Engrenage double : 3 toupies, malus de la pièce une seule fois). Textes FR/EN, ancien derrière `__JUMELLE_MALUS`, bots qui n'évitent plus la Jumelle ; mesure en tournoi court sans rééquilibrer ; vérif PC + téléphone.
**Fait** : fx double 1 → 0 (augmentes.js : `f.double != null` garde le +1 toupie). Engrenage double + Jumelle : 3 toupies à 235 tr/min (avant 6 tr/min, au plancher) ; sans l'engrenage : 2 toupies à 600 tr/min. Bot Hydre : Jumelle prise 494 fois sur 1000 (offre de 3, avant 0). Tournoi 3 000 parties ×2 : place moyenne de ceux qui prennent la Jumelle 4,22-4,33 → 1,31 (moyenne des Prismes 4,48) ; prises 479-515 → 568-578 ; Hydre 6,57 → 6,50. Textes FR/EN vérifiés en jeu, PC et téléphone. Rien rééquilibré.

## 2026-12-19 — Jumelle : stats ÷ 1,2 (PC)
**Prompt optimisé** : rôle Développeur. Louis : « on a 2 toupies, mais toutes les stats sont divisées par 1,2 » : Jumelle = +1 toupie ET toutes les stats 1,2× moins bonnes (probas : la proba finale), constante DIVISEUR_JUMELLE, même calcul joueur et bots ; textes FR/EN ; sans diviseur derrière `__JUMELLE_SANS_DIVISEUR` ; mesurer 1,2 / 1,3 / 1,5 (n'appliquer que 1,2) ; vérif PC + téléphone.
**Fait** : DIVISEUR_JUMELLE = 1,2 (config.js), diviserJumelle() à la fin de calculer() (stats.js) : ÷ 1,2 pour rayon, masse, lames, rebond, tours, vitesse, zone parfaite, prime, combo, taux d'intérêts, pouvoirs, Chance, et les probas critique/blocage/dorés ; × 1,2 pour dégâts reçus, perte de vitesse, seuil de chute, frottement (÷ s'il est négatif) ; Nid et PV de Vitalité : bonus ÷, malus ×. Jumelle une seule fois (jamais reproposée). En jeu : 1 → 2 toupies, 600 → 500 tr/min. Tournoi 3 000 parties (place moyenne de ceux qui prennent la Jumelle ; Prismes 4,48) : sans diviseur 1,31 ; 1,02 → 1,37 ; 1,05 → 2,29 ; 1,1 → 7,44 ; 1,2 → 7,56-7,60 ; 1,3 → 7,60 ; 1,5 → 7,62. Non vérifié en vraie physique.

## 2026-12-19 — Jumelle : diviseur équilibré 1,05 (PC)
**Prompt optimisé** : rôle Développeur. Complément de Louis : stats d'argent divisées comme les autres ; le 1,2 n'était qu'un exemple : calculer le diviseur qui équilibre au mieux (place des bots qui prennent la Jumelle ≈ moyenne des Prismes 4,5), balayage + affinage au-delà du bruit, arrondi à 0,05 ; taux de prise et place de Hydre ; textes FR/EN.
**Fait** : tournoi 3 000 parties par valeur (bruit ≈ ±0,1 sur ~550 prises ; Prismes 4,48) : 1,05 → 2,29/2,40 · 1,06 → 3,33 · 1,07 → 4,93 · 1,08 → 6,40 · 1,09 → 7,20 · 1,1 → 7,44/7,49 · 1,2 → 7,56-7,60 · 1,3 → 7,60 · 1,5 → 7,62. Cible atteinte vers 1,067 ; au pas de 0,05, 1,05 est le plus proche (1,10 = piège) → DIVISEUR_JUMELLE = 1,05. Prises : 541 Jumelles pour 3 000 parties ; Hydre 6,62 (6,50-6,57 avant). Textes FR/EN vérifiés (« divisées par 1,05 »). En jeu : 600 → 571 tr/min, 1 → 2 toupies.

## 2026-12-19 — Jumelle : diviseur 1,07 (PC)
**Prompt optimisé** : rôle Développeur. Décision de Louis : DIVISEUR_JUMELLE 1,05 → 1,07 (historique en commentaire), textes FR/EN « divisées par 1,07 », contrôle par 1 tournoi de 3 000 parties (attendu ≈ 4,9), captures PC + téléphone.
**Fait** : DIVISEUR_JUMELLE = 1,07 (config.js). Tournoi 3 000 parties : place de ceux qui prennent la Jumelle 4,88 (537 prises ; Prismes 4,48) ; Hydre 6,59. Texte « divisées par 1,07 » vérifié en jeu, PC et téléphone (anglais par le même modèle {n}).

## 2026-12-18 — Migration Codex (PC)
**Prompt optimisé** — Chef de projet, reprendre les règles de Claude et isoler la mémoire de chaque spécialiste pour limiter les relectures. **Fait** — Codex sur le PC de Louis — Quatre fiches historiques conservées dans roles/. Son et critique visuelle ont leurs propres mémoires locales. Une mission à la fois, sans transmission du fil. Voir AGENTS.md.

## 2026-12-18 — Outils graphiques (PC)
Recommander des outils pour améliorer le rendu web et mobile sans sacrifier la fluidité. Conseil graphique uniquement — 94 GLB recensés sous assets/modeles (archives comprises), aucune image intégrée. Pistes à évaluer sur téléphone : Spector.js et glTF Transform. Aucune installation ni mesure de fluidité.


## 2026-12-19 — Documents à jour et passation vers ChatGPT / Codex (PC)
**Prompt optimisé** : rôle chef de projet. Mettre à jour ETAT.md et les documents, et préparer tout ce qu'il faut pour que Louis continue avec ChatGPT / Codex quand il n'a plus de crédit Claude.
**Fait** : section « REPRISE RAPIDE » en tête d'ETAT.md (bilan 18-19/12, points ouverts) ; docs/notes-sessions/2026-12-19-passation.md (démarrage, fichiers partagés, commandes, pièges, questions en attente) ; installation Codex de Louis (AGENTS.md, .agents/skills, .codex) commitée ; entrée « Étape 5 : mesure de la Glisse » restaurée dans PROMPTS.md (effacée par erreur le 18/12).

## 2026-12-19 — Compétence d'équilibrage Codex recopiée (PC)
**Prompt optimisé** : rôle chef de projet. Recopier .claude/skills/equilibrage-incremental/SKILL.md sur la copie Codex (.agents/skills/) pour corriger le nom faussé du dépôt d'origine (Claude-Code-Game-Studios).
**Fait** : copie identique, attribution MIT correcte.

## 2026-12-19 — 1 · Bureau et ambiance visuelle (PC)
Artiste puis Développeur — retravailler les accessoires dans Blender et le rendu du bureau dans le navigateur. Soigner les matières, la lumière et la composition sans masquer le jeu. Comparer PC et téléphone avant publication. Chef — prompts internes par étape, un spécialiste actif à la fois.
Résultat — Plateau en marqueterie, éclairage, accessoires Blender et cadrage portrait bois et atelier. GLB vérifié sans erreur, 38 678 → 16 396 triangles. Chrome PC et format mobile, clics vérifiés. Ancien rendu via __BUREAU_BOIS_AVANT. Suite son.

## 2026-12-19 — 2 · Ambiance sonore (PC)
Son — enrichir le bureau et les interactions, adoucir les chocs sans masquer les repères de jeu. Mesurer les niveaux et vérifier le silence en sortie.
Résultat — Bois et établi spatialisés dans src/audio.js. Chrome PC et mobile émulé, choc isolé au plus −14,4 dBFS mesuré, mix complet −10,4 dBFS. Silence vérifié après fondu sans musique, écoute réelle à valider. Ancien mix __MIX_BUREAUX_AVANT. Suite fluidité.

## 2026-12-19 — 3 · Fluidité générale (PC)
Développeur — réduire le coût du rendu en combat, conserver la qualité choisie, la physique et les commandes. Mesurer les images lentes sur deux formats avant et après.
Résultat — Halo calculé à 75 % par axe, redimensionnements évités (scene.js). Chrome CPU ralenti ×4, médiane PC 13,7 → 14 ms et portrait 8,8 → 8 ms sur la dernière comparaison, gain global non établi. Instanciation des pattes expérimentale désactivée après régression. Suite duels hébergés.

## 2026-12-19 — 4 · Duels hébergés (PC)
Développeur — examiner le travail réseau existant et atténuer les blocages côté invité sous gigue, pertes et retards. Préserver la décision de l’hôte et le protocole. Mesurer avant et après.
Résultat — Lecture adaptative et envoi par image au plus, ancien via __DUEL_RESEAU_AVANT. tests/lecture-duel.mjs passe. Deux pages Chrome via ouvrirReseau local, perturbations simulées sur 9 s, immobilité invité 146 → 13 ms avec verdict cohérent. Test synthétique salon perturbé p95 229 → 243 ms, 9 → 10 images figées. À valider sur relais Internet et téléphone réel.

## 2026-12-19 — 5 · Test en ligne PC et téléphone (PC)
Testeur — jouer sur le vrai relais entre PC et téléphone physique, d’abord PC hôte puis téléphone hôte. Mesurer les saccades PvP et comparer les rôles sans modifier le jeu.
Retour de Louis — petites saccades et chargements sur téléphone contre les cafards et en PvP. Comparer après inversion des rôles et observer le lanceur avant le premier appui.
Résultat — Duel réel terminé, défaite PC de 30 PV, observation partielle. Second test annulé par Louis, poursuivre sur la musique puis les pièces et la fluidité en solo.

## 2026-12-19 — 6 · Musique acoustique (PC)
Son — remplacer le caractère électronique et répétitif des musiques par des instruments acoustiques enregistrés ou échantillonnés. Conserver les réglages, tester les transitions et le coût mobile.
Résultat — Quatre enregistrements CC0 de Bach, une seule piste chargée à la fois (src/audio.js, sons/musique). Lecture, coupure, reprise et transitions testées Chrome PC et mobile émulé. Écoute à valider. Ancien moteur __MUSIQUE_AVANT. Suite assemblages.

## 2026-12-19 — 7 · Assemblages améliorés (PC)
Artiste puis Développeur — reproduire les chevauchements au-delà des modèles de niveau 1, contrôler les niveaux, décors et pièces mobiles, corriger les géométries concernées et comparer.
Résultat — Base gyro Blender ajourée, animation rétablie, bagues et doublon corrigés dans src/topMesh.js. Contrôle Chrome de 306 poses aux niveaux 1, 3 et 5 sans recouvrement entre emplacements au seuil de 1 mm³. Contacts internes fixes encore présents, pas de garantie sur toutes les animations. Ancien __MONTAGE_7_AVANT. Suite fluidité solo.

## 2026-12-19 — 8 · Saccades en solo (PC)
Développeur — réduire les pauses au chargement, au premier lancer et pendant le jeu en solo sur téléphone et PC. Profiler le travail répété et comparer à réglages identiques sans toucher à la physique.
Résultat — Chrome CPU ×4, Jouer en portrait émulé, pause maximale avant lancer 1119 → 272 ms puis 182 → 72 ms après. PC 322 → 196 puis 66 → 67 ms. GLB prioritaires, shaders anticipés, réemploi des taches, barres optimisées. Pics menu encore variables, téléphone physique non remesuré. Ancien __PERF_SOLO_AVANT. Suite lanceur.

## 2026-12-19 — 9 · Orientation du lanceur (PC)
Développeur — reproduire la visée à 90° au début du duel mobile et synchroniser le lanceur affiché avec le tir au premier appui central. Contrôler tactile, souris et lancer automatique.
Résultat — Après un tir oblique, 89° résiduels → 0° avant le duel et tir central vérifié dans Chrome PC et portrait. Placement, annulation et expiration testés. Ancien __LANCEUR_ORIENTATION_AVANT. Suite appui long sur argent puis lisibilité du duel.

## 2026-12-19 — 10 · Intérêts par appui long (PC)
Développeur — afficher sur le solde de partie les intérêts estimés au prochain Prêt et les stats utiles. Tenir compte du reliquat et de la somme réellement gardée sans déclencher le lanceur.
Résultat — Bulle du solde en jeu et en boutique avec reliquat, taux et prochain versement. Chrome PC et mobile émulé, 19 pièces avec reliquat 0,96 → +1 et 10 500 → +525. Menu visible à 375 px. Suite avis artistique et lisibilité du duel.

## 2026-12-19 — 11 · Direction artistique et lisibilité des combats (PC)
Artiste puis Développeur — évaluer les vues PC et téléphone, embellir les combats et corriger les chevauchements de la visée sans alourdir le rendu.
Résultat — En-tête ambre et acier, terrain et propriété temporairement affichés, cadrage adapté. Contrôle Chrome PC et mobile émulé en visée et au tir sans chevauchement des jauges et consignes. Ancien __DUEL_HUD_AVANT. Étapes 5 à 11 terminées, ressenti sur appareil réel à confirmer.

## 2026-12-19 — Relecture des modifications de ChatGPT / Codex (PC)
**Prompt optimisé** : rôle chef de projet. Relire les 11 commits faits par ChatGPT / Codex le 19/12 (2dcaee3 → 582dd44), vérifier qu'il n'a rien supprimé ni cassé, et enregistrer.
**Fait** : tout était déjà commité et publié (main = gh-pages = 582dd44). Aucun fichier supprimé, aucune ligne retirée des documents ; anciens modèles archivés (assets/modeles/archive-2026-12-19/) ; 16 nouveaux interrupteurs ; musiques Bach CC0 notées dans LICENCES-TIERS.md et sons/LICENCE.txt. Tests lecture-duel et recherche-atelier OK, jeu chargé sans erreur de console. docs/INTERRUPTEURS.md refait (94, aucun disparu).

## 2026-12-19 — Règles de combat de Louis (PC)
**Prompt optimisé** : rôle Développeur gameplay. Appliquer les 5 règles de combat de Louis (docs/REGLES-COMBAT.md : lancer ×1,25 au parfait et références fixes, pertes passives fixes, seuil = base × équilibre vérifié après impact, dégâts = K × vitesse avant choc × masse × (1 + lames) appliqués ensemble, mur à perte fixe + rebond, un choc par contact) pour cafards et duels, sans rééquilibrer ; K / mur / rebond réglables au plus près de l'actuel ; conflits signalés ; ancien derrière `__COMBAT_AVANT_19_12` ; tests repères + contrôle en vraie physique + mesure avant/après ; PC + téléphone.
**Fait** : src/combat.js (formules) branché dans physics.js ; COMBAT dans config.js (K_CAFARD 5,95, K_TOUPIE 6,67, TAUX_MUR 0,02 × Rebond ; rebond = vitesseBord 0,75), choisis pour égaler l'ancien au 1er choc d'une toupie de base lancée à fond. tests/regles-combat.mjs : 14/14 repères OK. Vraie physique (40 lancers, 100 duels) : 0 chute ratée, 0 double choc de mur. Avant → après : cafards tués par lancer 4,35 → 1,0 (glisse linéaire 50 %/s : arrêt en 2 s, coup nul à l'arrêt) ; acheteur/non-acheteur 76/4/20 → 81/4/15 ; contacts par duel 3,6 → 1,7. Gardé (conflits) : jauge du lanceur, Glisse négative, critiques, bords collant/rebondissant, plancher 1 %.

## 2026-12-19 — Règles de combat : Glisse négative gardée, plancher de Rotation retiré (PC)
**Prompt optimisé** : rôle Développeur. Décisions de Louis : la Glisse négative reste (accélère jusqu'à 1,5 m/s ; le max(0, …) de la règle 2 empêche seulement une vitesse négative) ; retirer le plancher de Rotation à 1 % (remis par `__PLANCHER_ROTATION`) ; vérifier qu'une rotation de base ≤ 0 tombe tout de suite, et dire quel montage y arrive.
**Fait** : Glisse négative déjà gardée (vitesseApresGlisse). Plancher retiré. Bug trouvé et corrigé : une base ≤ 0 (seuil ≤ 0) ne tombait jamais, le max(0, …) de l'usure remontant la rotation à 0 au-dessus du seuil ; le seuil est maintenant vérifié avant l'usure (chute au 1er pas, vérifié à −0,4, −1 et −180 tr/min ; une toupie normale ne bouge pas). Pire montage de pièces : −37,15 points de Rotation → 117 tr/min (zéro à −46,2 points) ; aucune augmente ne retire de Rotation ; Engrenage double + Jumelle : 220 tr/min. Seul l'ancien interrupteur `__JUMELLE_MALUS` redonne −130 tr/min. Tests repères 14/14, physique : 0 chute ratée, 0 double choc de mur.

## 2026-12-19 — Terrain réglé pour les règles de combat (PC)
**Prompt optimisé** : rôle Équilibreur. Retrouver ~4 cafards tués par lancer (toupie de base) en réglant le TERRAIN seulement (pas la Glisse ni POINT), mesuré en vraie physique, ancien derrière `__TERRAIN_AVANT_19_12`, duel préservé.
**Fait** : mesuré, RIEN appliqué (100 lancers par réglage, étape 1). Ancien combat 4,03 ; actuel 1,10. Bureau 50 / 45 / 40 cm : 1,33 / 1,72 / 1,70 ; cuvette 2 / 4 / 7 / 12 m/s² par m : 1,39 / 1,99 / 2,10 / 2,61 ; rail plus proche 1,19 ; cafards au centre 1,57 ; 14 cafards 1,25 ; cafards ×3 plus rapides 1,03. Aucun réglage crédible n'approche 4 : la toupie ne bouge que 1,5 s sur 19 s (Glisse 50 %/s fixe), et ses coups valent K × vitesse de déplacement. Signalé au chef de projet.

## 2026-12-19 — Argent des cafards ×1,1 par round (PC)
**Prompt optimisé** : rôle Développeur. Louis : « augmenter l'argent que rapportent les cafards de 10 % à chaque round » : CAFARDS.primeEtape = 1,1^(étape − 1), cumulé, joueur et bots (round = étape affichée), constante réglable, ancien (1 partout) derrière `__PRIME_FIXE_17_12`, textes FR/EN ; mesurer sans rééquilibrer (argent étapes 3/6/10, 99e centile, Banquier) ; peur n° 1 de Louis : l'argent qui s'emballe.
**Fait** : HAUSSE_PRIME_ROUND = 1,1 (config.js) ; ×1,21 à l'étape 3, ×2,36 à l'étape 10, ×6,1 à l'étape 20. Aide de la Prime et valeur concrète (FR/EN). Tournoi 3 000 parties, argent total par bot (médiane / 1 sur 100) : étape 3 65 / 133 → 70 / 141 ; étape 6 151 / 359 → 191 / 412 ; étape 10 252 / 618 → 356 / 806. Revenu médian d'une manche : étape 10 9 → 17. 💰 dépensés sur la partie : Ferme à cafards 932 → 3 230, Marathonien 631 → 1 742. Places : Ferme à cafards 3,66 → 2,46 (57 % de victoires), Banquier 5,81 → 6,30, Orpailleur 6,88 → 7,13. Aucun style Tirelire dans les stratégies des bots. Rien rééquilibré.

## 2026-12-19 — Argent des cafards en logarithme (PC)
**Prompt optimisé** : rôle Développeur. Louis : l'argent des cafards évolue en logarithme, dégressif, au lieu de ×1,1 cumulé : primeEtape = 1 + A × ln(étape), A = 0,1/ln 2 (étape 2 = ×1,10), constante réglable, joueur et bots ; ×1,1 cumulé derrière `__PRIME_EXPONENTIELLE`, `__PRIME_FIXE_17_12` gardé ; aide FR/EN ; même tableau de mesures + A = 0,3 pour info ; captures.
**Fait** : PRIME_LOG_A = 0,1443 (config.js) : ×1,10 / 1,158 / 1,232 / 1,332 / 1,432 / 1,464 aux étapes 2 / 3 / 5 / 10 / 20 / 25. Aide de la Prime et valeur en jeu FR/EN. Tournoi 3 000 parties (fixe → ×1,1 cumulé → log → log A = 0,3) : argent étape 3 (médiane / 1 sur 100) 65/133 → 70/141 → 69/142 → 73/147 ; étape 6 151/359 → 191/412 → 174/387 → 196/425 ; étape 10 252/618 → 356/806 → 296/683 → 339/780 ; revenu médian d'une manche à l'étape 10 : 9 → 17 → 11 → 13 ; Ferme à cafards 3,66 → 2,46 → 3,18 → 2,84 (💰 dépensés 932 → 3 230 → 1 183 → 1 515) ; Banquier 5,81 → 6,30 → 6,05 → 6,22. Rien rééquilibré.

## 2026-12-19 — Coup sur un cafard selon la rotation (PC)
**Prompt optimisé** : rôle Développeur gameplay. Décision de Louis (piste 1) : contre un cafard seulement, coup = K_CAFARD × (rotation ÷ rotation de lancer) × masse × (1 + lames) (« le bord qui tourne frappe ») ; règles 1, 2, 3, 5 et règle 4 entre toupies inchangées ; K réglé sur l'ancien 1er coup (5,66 PV) ; pas de bonus parfait en plus ; un coup par contact avec une cadence raisonnable ; section ajoutée à docs/REGLES-COMBAT.md ; test repère « mi-rotation = 50 % » ; ancien derrière `__COUP_CAFARD_VITESSE` ; mesure en vraie physique (≥ 100 lancers, base + Endurance, Élan, Glisse), sans rééquilibrer.
**Fait** : degatsCafardRotation (src/combat.js), COMBAT.K_CAFARD_ROTATION = 5,66 (config.js), branché dans physics.js. Cadence gardée : 1 coup par cafard au contact puis toutes les 0,12 s (c.coup). Doc + 2 repères (16/16 OK). Vraie physique, 120 lancers par cas, étape 3 (vitesse → rotation) : base 1,25 → 2,55 ; +6 Endurance 1,19 → 2,51 ; +6 Élan 1,44 → 2,57 ; +6 Glisse 1,63 → 2,53. Le but ≈ 4 n'est pas atteint ; rien forcé. Console propre.

## 2026-12-20 — Vie des cafards : 3 PV puis +8 % par round (PC)
**Prompt optimisé** : rôle Équilibreur. Vie des cafards = 3 PV × (1 + p)^(étape − 1), même vie pendant tout un round (plus de renfort, de 1,12, de vieEtape ni de hausse par lancer), p = 8 % réglable ; espèces inchangées ; ancienne courbe derrière `__VIE_AVANT_19_12`. Tableaux 6/8/10 %, vraie physique étapes 1/3/6, tournoi 3 000 parties.
**Fait** : `VIE_20_12` { depart 3, hausse 0,08 } (config.js). Ancienne vie de base au round 1 : 2,72 PV (2,72 / 2,79 / 2,86 aux 3 lancers). Rounds 1/3/6/10/15, avant → 8 % : 2,79 / 3,04 / 4,79 / 8,23 / 15,5 → 3,0 / 3,5 / 4,41 / 6,0 / 8,8 (6 % : 3,0 / 3,37 / 4,01 / 5,07 / 6,78 ; 10 % : 3,0 / 3,63 / 4,83 / 7,07 / 11,4). Vraie physique, toupie de base, 120 lancers : é1 2,41 → 2,67, é3 2,75 → 2,57, é6 1,32 → 1,41 (bruit ±0,15). Tournoi : places à ±0,1, acheteur/non-acheteur é3/é6/é10 73/93/98 → 76/93/97 %.

## 2026-12-20 — Vie des cafards : hausse par round choisie par l'Équilibreur, 3 % (PC)
**Prompt optimisé** : rôle Équilibreur (Louis : « fais choisir par l'Équilibreur » ; 8 % « beaucoup trop »). Choisir p dans 3 PV × (1 + p)^(étape − 1) : acheteur de Lames capable de tuer, non-acheteur en difficulté sur la durée, partie de ~6 rounds agréable ; mesures en vraie physique.
**Fait** : p = 3 % (VIE_20_12.hausse). Vie r1/3/6/10/15 : 2 % 3,00/3,12/3,31/3,59/3,96 · 3 % 3,00/3,18/3,48/3,91/4,54 · 4 % 3,00/3,24/3,65/4,27/5,20 · 5 % 3,00/3,31/3,83/4,65/5,94. Vraie physique (Glisse dégressive du Développeur, non commitée, 100 lancers), cafards/lancer base → acheteur de Lames (3 points par round) : é6 2 % 2,47→3,11 · 3 % 2,62→2,97 · 4 % 2,50→2,74 · 5 % 2,51→2,34 ; é10 2 % 2,46→3,20 · 3 % 2,55→3,07 · 4 % 2,31→2,77 · 5 % 2,28→2,47 ; é1 ≈ 3,8-4,0.

## 2026-12-20 — Glisse dégressive, ne s'arrête jamais (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis : « chaque seconde on perd de la vitesse par rapport à la vitesse qu'on avait, dégressif, et ça n'arrête jamais ». Règle 2 changée pour la VITESSE seulement (rotation toujours linéaire) : la Glisse retire un % de la vitesse actuelle ; Glisse négative gardée (hausse en proportion jusqu'à 1,5 m/s) ; même taux, rien rééquilibré ; section ajoutée à docs/REGLES-COMBAT.md ; repère 100 → 90 → 81 ; aide FR/EN ; ancien derrière `__GLISSE_LINEAIRE_19_12` ; mesure en vraie physique (cafards par lancer, contacts par duel) ; captures.
**Fait** : vitesseApresGlisse (src/combat.js) = v × (1 − taux)^dt, forme exacte quel que soit le pas. Toupie de base (95 cm/s, 50 %/s), avant → après : 1 s 47,5 → 47,5 ; 2 s 0 → 23,7 ; 3 s 0 → 11,9 ; 5 s 0 → 3,0 ; 10 s 0 → 0,1 cm/s ; distance 95 → 137 cm. Repères 22/22 (perte fixe vérifiée aussi). Vraie physique, 120 lancers, vie des cafards du 20/12 : cafards par lancer base 2,33 → 4,20 ; +6 Endurance 2,54 → 4,30 ; +6 Élan 2,83 → 4,49 ; +6 Glisse 2,82 → 4,69. Duels (120) : contacts par duel 1,8 → 3,2 ; acheteur contre non-acheteur 77/5/18 → 67/8/25. Aide de la Glisse et formule FR/EN ; captures PC et téléphone.

## 2026-12-20 — Glisse de base à 33 %/s (PC)
**Prompt optimisé** : rôle Développeur gameplay. Complément de Louis à la Glisse dégressive : « 50 % de vitesse par seconde, c'est trop, il faut 33 % » : la toupie de base perd 33 % de sa vitesse du moment par seconde (×0,67 après 1 s) → COEF.frottement = −ln 0,67 ; ancienne base derrière `__GLISSE_BASE_50` ; POINT.glisse non touché (Équilibreur) : donner seulement le nombre de lots pour 0 % de perte et la perte par lot de 0 à 7 ; repères, aide, effets, mesures en vraie physique.
**Fait** : COEF.frottement 0,6931 → 0,4005 (stats.js). Lots de 3 points, perte par seconde : 0 → 33,0 % ; 1 → 27,4 ; 2 → 21,4 ; 3 → 14,8 ; 4 → 7,7 ; 5 → 0 ; 6 → −8,3 ; 7 → −17,4 : toujours 5 lots pour 0 % (chaque point retire la même part du frottement). Distance de la base sans bord ni choc 137 → 237 cm. 2 repères ajoutés (perte 0,33, vitesse 100 → 67 en 1 s), 24/24 OK. Aide FR/EN (−33 %/s ; 95, 64, 43, 29 cm/s ; Glisse −2 / +3 / +10 : 36,5 / 27,4 / 12,5 %/s). Vraie physique, 240 lancers par cas, base 50 → 33 % : cafards par lancer base 4,14 → 4,50 ; +6 Endurance 4,05 → 4,53 ; +6 Élan 4,35 → 4,94 ; +6 Glisse 4,41 → 4,65. 240 duels : contacts par duel 3,2 → 4,3 ; acheteur 67/8/25 → 68/9/24.

## 2026-12-20 — POINT.glisse : 0 % en 5-6 lots (PC)
**Prompt optimisé** : rôle Équilibreur (table POINT). Après la Glisse dégressive et la base à 33 %/s (Développeur), régler POINT.glisse pour 0 % de perte entre 5 et 6 lots communs, pente inchangée ensuite ; tableau lots 0-8, vraie physique (base, +3, +6 lots), tournoi court ; régénérer journal.html.
**Fait** : RIEN à changer. Le 0 % ne dépend pas de la base (la Glisse multiplie le frottement de base par 1 − 0,057 × points × POINT) : avec POINT.glisse 1,17 il tombe toujours pile à 5 lots. Perte lots 0→8 (base 33 %) : 33,0 / 27,4 / 21,4 / 14,8 / 7,7 / 0 / −8,3 / −17,4 / −27,2 %. Vraie physique (120 lancers) : é1 base 4,19 · +3 lots 4,69 · +6 lots 5,16 cafards/lancer ; é6 2,73 / 2,67 / 2,71. Pas de tournoi (aucun changement). journal.html régénéré.

## 2026-12-20 — Bilan : règles de combat, cafards, Glisse (PC)
**Prompt optimisé** : rôle chef de projet. Vérifier les derniers travaux (Glisse dégressive 33 %/s, POINT.glisse 0 % en 5 lots, vie des cafards +3 %/round) et mettre ETAT.md à jour.
**Fait** : commits 1d6bd4e, 080366c, 02bdd9d, 6d6aa77 vérifiés (main = gh-pages) ; ETAT « REPRISE RAPIDE » complété (règles de combat, cafards, argent en logarithme, Glisse).

## 2026-12-20 — Argent des cafards : paliers après les duels (PC)
**Prompt optimisé** : rôle Équilibreur. Argent des cafards ×1 avant le 1er duel joueur, puis multiplié d'un coup après chaque duel par un facteur décroissant (liste réglable), plafond « pas trop loin » ; joueur type ≈ 300 💰/round à ×1 → 800-1 000 au plafond ; ancien logarithme derrière `__PRIME_LOG_20_12` ; tableau, tournoi 3 000 parties.
**Fait** : un duel joueur clôt CHAQUE étape (PARTIE.cycle : 3 lancers puis duel ; 2 lancers dès l'étape 8), pas un toutes les 3 étapes → paliers calés sur ces duels : PALIERS_PRIME = 1,35 / 1,30 / 1,20 / 1,12 / 1,08 / 1,05 / 1,03 / 1,02 (×2,81 à l'étape 9, puis stable). Multiplicateur é1-9 : 1 / 1,35 / 1,76 / 2,11 / 2,36 / 2,55 / 2,67 / 2,76 / 2,81 ; joueur type (2 lancers) 300 → 843 💰/round, base 21 → 59. Tournoi : revenu par manche médian é10 11 → 22, 90 % 21 → 40, max inchangé (~160) ; ⚠️ parties longues : Ferme à cafards 3,19 → 2,00 (65 % de victoires), signalé ; parties réelles inchangées. Aide de la Prime (aide-stats.js, stats.js, i18n-en.js) à réécrire par le Développeur.

## 2026-12-20 — Aide de la Prime : paliers après les duels (PC)
**Prompt optimisé** : rôle Développeur (interface et textes). L'argent des cafards suit maintenant PALIERS_PRIME (ed4be6c, Équilibreur) : un facteur après chaque duel contre un joueur, ×2,81 cumulé à partir de l'étape 9. Réécrire en FR et EN le texte d'aide de la Prime et sa valeur en jeu (aide-stats.js, stats.js, i18n-en.js), nombres calculés depuis PALIERS_PRIME ; vérifier les autres affichages du gain par cafard ; 1 capture PC + 1 téléphone.
**Fait** : textePaliersPrime() (aide-stats.js) écrit « L'argent des cafards monte après chaque duel contre un joueur : ×1,35, puis ×1,3, ×1,2… ×1,02 (cumulé : ×2,81 à partir de l'étape 9) » depuis PALIERS_PRIME ; valeur en jeu « ×2,81 à partir de l'étape 9 » via CAFARDS.primeEtape (stats.js) ; textes du logarithme derrière `__PRIME_LOG_20_12`. EN ajouté (clé pour 8 paliers : à refaire si la liste change de longueur). Seul match.js calcule l'argent gagné, déjà par primeEtape : cohérent. Captures PC et téléphone, console propre. Remarque : « En jeu, ta toupie » n'est pas traduit en anglais (déjà avant, toutes les stats).

## 2026-12-20 — Rééquilibrage de la Ferme à cafards (PC)
**Prompt optimisé** : rôle Équilibreur. Ramener la Ferme à cafards (1re des parties longues depuis les paliers d'argent : 2,00, 65 % de victoires) dans le peloton, uniquement par la table POINT, en comparant les stats entre elles ; paliers et vie des cafards intouchés ; joueur type ≈ 800-1 000 💰 ; tournois 3 000 parties avant/après.
**Fait** : valeur de +3 points par stat (parties longues) : Tourbillon +1,28 place (Puissance 0,93, Lames 0,71, stats d'argent 0,18 à 0,45) → seul écart net. POINT.tornade 0,2 → 0,07 (placé après le budget des pièces ; ancien : `__TORNADE_AVANT_20_12`) : Tourbillon 0,86 en parties longues, 0,41 en réelles. Tournoi 3 000 parties longues : Ferme 2,00 → 3,05 (65 → 39 %), Marathonien 1er à 2,57 (35 %) ; réelles inchangées. Revenu par manche é10 : médiane 22, 90 % 40 → 37, max 159 → 121. Joueur type (sans Tourbillon) inchangé ≈ 843 💰. Combo laissé (2,555 → 3,5 ne fait que 0,18 → 0,20 place : faiblesse de forme, pas de point) ; Banquier et Orpailleur restent au fond (leurs stats valent déjà la médiane par point) : signalés. STATS.xlsx non régénéré (outil cassé).

## 2026-12-20 — Cafards tués par lancer en vraie physique (PC)
**Prompt optimisé** : rôle Équilibreur. Mesurer en vraie physique (banc dans l'onglet, centaines de lancers, 80 % parfaits) les cafards tués par lancer, étapes 1 à 10, avec une toupie qui gagne autant de points à chaque étape sur toutes ses stats (Nid et Combo compris) ; séries de Combo ; écart avec le modèle des bots.
**Fait** : 3 000 lancers, rythme mesuré de 4 points par étape (bots), profils uniforme / Nid 25 % / Nid 50 %. Tués : 3,2 à 5 (uniforme), jusqu'à 6,5 (Nid 50 %, 31 cafards au bureau à l'étape 10) ; séries de Combo 1,2 à 1,6 en moyenne, 7 au plus. Le modèle des bots sous-estime de 20 à 55 % et voit trop peu l'effet du Nid. Note : docs/notes-sessions/2026-12-20-cafards-tues-physique.md. Aucun changement de jeu.

## 2026-12-20 — Combo, Prime et Trèfle avec les tués réels (PC)
**Prompt optimisé** : rôle Équilibreur. Refaire le calcul Combo / Prime / Trèfle avec les morts mesurées en vraie physique ; s'il faut équilibrer le Combo, le faire par la table POINT (monter et baisser, interrupteur, tournoi + physique), sans argent qui s'emballe avec un petit Nid.
**Fait** : argent recalculé sur les instants de mort réels avec la vraie règle des chaînes (match.js). +6 points : Combo ×1,13 à ×1,35, Prime et Trèfle ×1,20 ; +12 : Combo ×1,37 à ×1,87, Prime et Trèfle ×1,40. Le Combo n'est pas trop faible (égal à petit Nid, plus fort Nid rempli) → aucun changement de POINT. Petit Nid : +12 points d'argent ×1,38 à ×1,49, pas d'emballement. La faiblesse venait du modèle des bots (peu de morts, Combo linéaire) : signalé.

## 2026-12-20 — Le Nid est-il trop bon marché ? (PC)
**Prompt optimisé** : rôle Équilibreur. Regarder en vraie physique si le Nid rapporte trop pour son prix ; proposer, sans changer le prix du Nid.
**Fait** : 1 600 lancers (étapes 5 et 10, +3 / +6 / +12 points de Nid). +3 Nid = ×1,26 d'argent par lancer contre ×1,10 pour +3 Prime, au même prix : 2 à 2,6 fois plus rentable sur les premiers points, ×1,75 contre ×1,39 à 12 points. Propositions non appliquées : POINT.nid 1 → 0,4, ou prix du Nid ×2 à ×2,5 ; recaler d'abord le modèle des bots. Note : docs/notes-sessions/2026-12-20-cafards-tues-physique.md.

## 2026-12-20 — Flair retiré : seulement des déplacements aléatoires (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis ne veut que des déplacements aléatoires (la danse existante) : retirer le « Flair » (attraction hors duel vers le cafard ou la toupie adverse la plus proche, att 0,06, rayon 0,5 m, src/physics.js). Bloc derrière `__FLAIR`, désactivé par défaut ; aucun autre paramètre touché ; interrupteurs, 24 repères, publication, vérification dans le jeu publié.
**Fait** : `if (!duel && globalThis.__FLAIR)` (physics.js:313), rien d'autre. 24/24 repères OK. Vérifié sur le jeu publié (physics.js?v=b6747f4d) : toupie arrêtée à 30 cm d'un cafard immobile, 1 s, 20 essais : 0 cm vers le cafard (avec __FLAIR = true : 2,62 cm). Console propre.

## 2026-12-20 — Cafards tués sans le Flair (PC)
**Prompt optimisé** : rôle Équilibreur, mesure seulement. Refaire en vraie physique, sans le Flair (0f6ea39), la mesure des tués par lancer (3 000 lancers, 80 % parfaits, +4 points par étape, uniforme et Nid 50 %, étapes 1 / 5 / 10) ; avant / après, séries de Combo ; le Combo est-il toujours au niveau de la Prime et du Trèfle ?
**Fait** : tués −30 % environ : uniforme 4,75 / 3,93 / 3,89 → 3,26 / 2,45 / 2,68 ; Nid 50 % 5,66 / 5,78 / 5,47 → 3,60 / 3,60 / 4,49. Séries 1,3 à 1,5 (7 au plus). Combo toujours au niveau (+6 : ×1,12 à ×1,26 contre ×1,20) ; rien changé. Note : docs/notes-sessions/2026-12-20-cafards-tues-physique.md.

## 2026-12-20 — Nid réglé par la table POINT (PC)
**Prompt optimisé** : rôle Équilibreur. Décision de Louis : corriger le Nid par la table POINT, pas par le prix. Sans Flair, mesurer l'argent de +3 / +6 / +12 points de Nid et de Prime ; régler POINT.nid pour un écart d'au plus ~10 % ; ne changer que POINT.nid (interrupteur, INTERRUPTEURS.md) ; vérifier qu'aucun autre chiffre ne bouge ; publier ; tournoi de contrôle 3 000 parties.
**Fait** : 1 cafard de plus ≈ +6,5 % d'argent par lancer → POINT.nid 1 → 0,5 (ancien : `__NID_AVANT_20_12`). Contrôle physique (400 lancers par case) : Nid / Prime ×1,12 / 1,10, ×1,20 / 1,20, ×1,49 / 1,40 (é5) ; ×1,03 / 1,10, ×1,30 / 1,20, ×1,38 / 1,39 (é10) : écart −6 à +9 % (avant : Nid 1,5 à 2,4 fois plus de gain). Seul nid change dans calculer() ; budget des pièces identique.

## 2026-12-20 — Nid : retour à POINT.nid 1 (PC)
**Prompt optimisé** : rôle Équilibreur. Annuler 80582bb (POINT.nid 0,5) : un achat de Nid donne 0,5 point (MULT_NID), donc à prix égal le Nid valait déjà la Prime, et l'offre rare affichait +0 cafard. POINT.nid revient à 1, le 0,5 derrière `__NID_05_20_12` ; rien d'autre ; INTERRUPTEURS.md, publication, vérification dans le jeu publié (offres +0,5 / +1 / +1,5 cafard), note corrigée, piège noté dans la fiche.
**Fait** : POINT.nid = 1 (calculer : 0,5 / 1 / 1,5 point → 0,5 / 1 / 1,5 cafard) ; note corrigée (à prix égal : 3 achats de Nid ≈ +10 %, 3 achats de Prime ×1,10) ; piège « comparer à prix égal, jamais à points égaux » dans roles/EQUILIBREUR.md.

## 2026-12-20 — PV de plusieurs toupies : somme ÷ √n (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis : « quand on a plusieurs toupies, le total des PV des toupies est divisé par la racine du nombre de toupies (√2 pour 2, pas 2) ». resteCamp (match.js) = somme des % des toupies debout ÷ √(toupies lancées), tombée = 0 % ; moyenne du 5/12 derrière `__PV_MOYENNE` ; le chiffre affiché (barre du camp, animation « (6 + 5) ÷ √2 ») doit être EXACTEMENT les PV retirés ; vérifier bots, tournois et aide FR/EN ; aucun autre paramètre ; vérification dans le jeu publié avec 2 toupies.
**Fait** : resteCamp et diviseurCamp exportés (match.js) ; la barre du camp en duel (main.js) appelle resteCamp (largeur plafonnée à 100 %, texte exact, peut dépasser 100 %) ; l'animation des PV affiche « 2 toupies lancées : total ÷ √2 » puis « = X % (a + b) ÷ √2 » dès 2 toupies lancées, même si une est tombée (campGagnant) ; aide « Points de vie » mise à jour (FR ; ce bloc n'était déjà pas traduit en EN). Bots et tournois : les duels non joués utilisent resteSimule (2 à 10 % tirés au hasard, sans compter les toupies), jamais resteCamp : rien à changer. 24 repères OK. Duel local avec Engrenage double : une toupie debout à 10 %, l'autre tombée → 10 ÷ √2 = 7,07 → « = 7 % », « perd 7 PV », PV 100 → 93.

## 2026-12-20 — Valeur des pièces depuis k = 2 (PC)
**Prompt optimisé** : rôle Équilibreur, mesure et propositions seulement. Dire ce que vaut une pièce aujourd'hui (points, achats équivalents, par niveau) comparé à avant k = 2 (8ac6906) ; propositions chiffrées pour que les pièces comptent de nouveau (BUDGET_POINTS 1,6, division des stats d'argent avant le budget), mesurées par tournoi ; informations manquantes sur les fiches des pièces.
**Fait** : une pièce = 0,79 point au niveau 1, 2,38 au niveau 5 (+ autant de malus) : 1,6 / 4,8 achats avant k = 2, 0,8 / 2,4 aujourd'hui ; pièces d'argent ÷ 2 en plus. Tournois : BUDGET 1,6 → Increvable 3,28 → 2,77 en réelles, Banquier 6,17 → 6,73 ; + argent avant le budget → Marathonien 2,31 (43 %) en longues. Rien appliqué ; liste de 6 informations manquantes sur les fiches. Note : docs/notes-sessions/2026-12-20-cafards-tues-physique.md.

## 2026-12-20 — Arène de duel à la taille du bureau (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis : « la taille du terrain contre les cafards doit être la même qu'en défi (la taille contre les cafards est pas mal) ». ARENE_R_DUEL_NEUTRE (config.js) = ARENE_R_BASE (0,6 m) au lieu de 0,35 m ; 0,35 derrière `__ARENE_DUEL_035` ; vérifier décor, rails, cuvette, cercles, caméra du duel (PC + téléphone) ; rien d'autre (diamètre des toupies, CHOC.cuvette, physique) ; captures sur le jeu publié.
**Fait** : une ligne dans config.js. scene.js met tout à l'échelle k = ARENE_R ÷ ARENE_R_BASE (plateau, rebord, ombre, rails, cercles du creux) et la caméra de duel se règle sur ce même rapport : k = 1, le duel a donc exactement le cadre du bureau. 24 repères OK. Captures PC et téléphone du duel sur le jeu publié.

## 2026-12-21 — Diamètre : base plus large, évolution un peu plus lente (PC)
**Prompt optimisé** : rôle Équilibreur, proposition seulement. Louis : améliorer un peu le diamètre de base et diminuer un tout petit peu son évolution. 2 ou 3 options (base +10 à +20 %, évolution −10 à −15 % par POINT) avec diamètre à 0 / 6 / 12 points, cafards tués (vraie physique, sans Flair), duels sur l'arène de 0,6 m (sans contact, contacts par duel), et l'état actuel en référence ; recommandation.
**Fait** : 4 options mesurées (1 800 lancers, 800 duels). Aujourd'hui 9,2 / 16 / 22,8 cm, 3,20 / 4,37 / 5,10 tués, 40 % de duels sans contact. Recommandé B : base ×1,15 (10,6 cm), POINT.diametre 2,7 → 2,11 : 3,53 tués au départ (+10 %), inchangé à 12 points, 33,5 % sans contact (écart dans le bruit). Rien d'appliqué ; note docs/notes-sessions/2026-12-21-diametre.md.

## 2026-12-21 — Fiches des pièces complètes (PC)
**Prompt optimisé** : rôle Développeur (interface). Louis : « bien mettre les informations dans le jeu ». Compléter la fiche d'une pièce (inspection depuis l'atelier et la collection), sans changer aucune valeur de jeu : 1) valeur en achats de boutique (calculée) ; 2) plus d'effets arrondis à rien ; 3) effet concret en jeu (code des offres, 4ddea8d) ; 4) aperçu du niveau suivant et du niveau 5 ; 5) « +0,5 cafard » = un lancer sur deux ; 6) effet des pouvoirs contre les cafards. Interrupteur `__BUDGET_POINTS` (désactivé, 0,8 par défaut ; ligne de pieces.js accordée par l'Équilibreur). FR + EN.
**Fait** : 1) « Valeur : 0,8 achat de boutique (niv 1) · 1,2 (niv 2) · 2,4 (niv 5) » = points de bonus ÷ POINTS_ACHAT (âmes spéciales : 0,5 → 2,0) ; 2) Équilibre avec assez de décimales (25,04 % au lieu de 25,00 %), effets nuls masqués (effetVisible, aussi sur les cartes) ; 3) « En jeu (toupie de base) » via concretAvantApres ; 4) lignes Niveau suivant et Niveau 5 ; 5) Nid : « +1 cafard sur le bureau un lancer sur deux » (capacite, match.js) ; 6) « Contre les cafards » : feu, éclair, laser, toile, tourbillon, second souffle (POUVOIR_CAFARDS, stats.js). EN : 58 clés (l'inspecteur n'était pas traduit du tout avant). Ancien : `__FICHE_PIECE_AVANT`. calculer() et budgets identiques sur les 471 pièce × niveau ; `__BUDGET_POINTS = 1.6` donne 1,6 point de bonus au niveau 1. 24 repères OK.

## 2026-12-21 — Formules de dégâts : vitesse, Poids et Lames ensemble (PC)
**Prompt optimisé** : rôle Équilibreur, proposition seulement. Louis : l'Élan ne doit pas être la stat principale des dégâts ; vitesse, Lames et Poids fonctionnent ensemble, qu'il en manque un ne doit pas faire 0. 2 ou 3 formules ; tableau (3 cas de Louis, base, base à l'arrêt ; duel et cafard) ; aucun facteur seul ne domine ; mesure en vraie physique d'une toupie évoluée à l'arrêt ; recommandation et repères de tests/regles-combat.mjs.
**Fait** : mesure physique, toupie évoluée posée au centre : 1er coup 4,4 % (lancée 8,1 %), car il lui reste la vitesse de la danse ; immobile, elle ferait 0. Formules F1 (plancher 40 % par facteur), F2 (somme de paires), F3 (vitesse de contact avec le bord qui tourne) : les 3 cas de Louis font 4,6 à 10,8 %. Recommandé F2 (facteurs symétriques, ×3 d'un seul facteur = ×2,3). Repère regles-combat.mjs:43 : 9 → 4,5. Rien d'appliqué ; note docs/notes-sessions/2026-12-21-formules-degats.md.

## 2026-12-21 — Diamètre : option B appliquée (PC)
**Prompt optimisé** : rôle Équilibreur. Appliquer exactement l'option B choisie par Louis : rayon de base ×1,15 (0,046 → 0,0529 m, constante dans stats.js:201) et POINT.diametre 2,7 → 2,11 après le budget des pièces, derrière `__DIAMETRE_AVANT_21_12` ; rien d'autre ; vérifier le dessin 3D et les diamètres 10,6 / 16,7 cm ; interrupteurs, tests/regles-combat.mjs, publication, capture du jeu publié.
**Fait** : diamètre 10,58 / 16,69 / 22,8 cm à 0 / 6 / 12 points (avant 9,2 / 16 / 22,8) ; seule la stat rayon change, budget des pièces identique ; le dessin suit le rayon (physics.js:61, échelle = rayon ÷ 0,042).

## 2026-12-21 — Combo linéaire (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis : « Oui, rends-le linéaire » : multCombo(x) = x (match.js), linéaire et sans plafond, au lieu du ralentissement en logarithme au-delà de ×2 ; ancien derrière `__COMBO_LOG` ; même règle pour le modèle des bots (bots.js:132) ; ni comboBonus ni POINT.combo touchés ; aide si elle parle du ralentissement ; vérification chiffrée dans le jeu publié (séries de 10 et 20).
**Fait** : match.js (multCombo, exporté) et bots.js derrière `__COMBO_LOG`. L'aide du Combo ne parlait pas du ralentissement : inchangée. 24 repères OK. Exemple chiffré dans le compte rendu au chef de projet.

## 2026-12-21 — Combo linéaire : tournoi de contrôle (PC)
**Prompt optimisé** : rôle Équilibreur, mesure seulement. Après fc5c00e (Combo linéaire, ancien : __COMBO_LOG) : tournoi de 3 000 parties avant / après, parties longues et réelles (revenu médian et max par manche au round 10, places de la Ferme, du style Combo et du 1er, styles qui s'effondrent ou dominent) ; calcul à tués imposés (3, 5, 8) avec +10 Combo.
**Fait** : le modèle des bots compte déjà le Combo en linéaire (bots.js:102) ; __COMBO_LOG ne touche que l'ancien modèle, donc le tournoi ne bouge pas (écarts dans le bruit). Parties longues : Marathonien 2,64 → 2,61, Ferme 2,83 → 2,92 (42-45 %), Orpailleur 7,3 ; revenu médian au round 10 : 24. Calcul : +10 Combo à 8 tués dans une série : ×2,05 → ×2,26 ; à séries de 2 (réalistes), aucun changement. Note : docs/notes-sessions/2026-12-21-combo-lineaire.md.

## 2026-12-21 — Pièces ×2 : BUDGET_POINTS 1,6 (PC)
**Prompt optimisé** : rôle Équilibreur. Louis : « ouais, double leur force » (P1). BUDGET_POINTS 0,8 → 1,6 (ancien : `__PIECES_AVANT_21_12`, mesure `__BUDGET_POINTS` prioritaire) ; rien d'autre ; vérifier 1,6 achat au niveau 1 et 4,8 au niveau 5, et la fiche de la pièce ; interrupteurs, tests, publication, capture d'une fiche ; tournoi de contrôle 3 000 parties.
**Fait** : 61 pièces sur 88 valent exactement 1,6 / 4,8 achats ; 27 sont rabotées par la protection des malus (moyenne 1,53 / 4,59, contre 5 rabotées avant).

## 2026-12-21 — Formule de dégâts unique (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis : « dégâts = poids + vitesse de rotation + vitesse de déplacement », + les Lames en 4e terme ; la même formule contre les toupies et contre les cafards, sans vitesse du bord (le diamètre ne joue pas). degats(K, v, rotation, masse, lames) = K × (v ÷ 0,95 + rotation ÷ 600 + masse + lames) ÷ 4, ROT_REF = rotation de lancer d'une toupie de BASE ; K inchangés ; anciennes règles derrière `__DEGATS_AVANT_21_12` ; ni crit, ni blocage, ni mur touchés ; doc (ajout), repères, aide FR/EN ; pas de rééquilibrage.
**Fait** : combat.js `degats` + config V_REF/ROT_REF ; physics.js en duel (rotation de l'attaquant avant le choc) et contre les cafards (K_CAFARD_ROTATION 5,66, celui qui servait). REGLES-COMBAT.md : ajout du 21/12. 5 nouveaux repères (29 OK). Aide Poids, Rotation, Élan et formules de dégâts en FR et EN.

## 2026-12-21 — Formule de dégâts unique et taille d'arène : mesure (PC)
**Prompt optimisé** : rôle Équilibreur, mesure seulement, en vraie physique (sans Flair, 80 % de parfaits). Cafards tués é1/é5/é10 avant/après 431f35c (uniforme, 50 % Nid) ; duels (dégâts par coup, contacts, durée, lourde + lames contre rapide) ; arène bureau = duel à 0,6 / 0,55 / 0,5 m ; le tournoi voit-il la formule ? Propositions, rien d'appliqué.
**Fait** : tués +8 à +12 % ; dégâts par coup en duel 4,3 → 5,9 % ; lourde contre rapide 44-36 → 54-28 % ; 0,55 m : sans contact 35 → 24 %, tués +3 à +12 % (0,5 m : +22 %) → recommandé 0,55 m. Le tournoi ne voit pas la formule (modèle des bots). Proposé : K_CAFARD_ROTATION −15 %, K_TOUPIE −25 % au choix, recaler POIDS_DUEL. Note docs/notes-sessions/2026-12-21-degats-unique-arene.md.

## 2026-12-21 — Arène 0,55 m (PC)
**Prompt optimisé** : rôle Développeur gameplay. Louis : « Oui, 0,55 m » : bureau contre les cafards et arène de duel ensemble de 0,6 à 0,55 m (ARENE_R_BASE, config.js) ; ancien derrière `__ARENE_06_21_12` ; `__ARENE_DUEL_035` et `__ARENE_DUEL` inchangés ; rien d'autre ; vérifier décor, rails, caméra, apparition des cafards ; signaler les 0,6 en dur sans les changer.
**Fait** : ARENE_R_BASE = 0,55. Plateau, rebord, rails (RAIL_R), caméra (DESK_X) et apparition des cafards (ARENE_R) suivent. Signalé sans changement : RAIL_R initial = ARENE_R − 0,07 mais rayonArene() prend 0,53/0,6 du rayon ; décors des terrains et des thèmes placés en mètres fixes (hors du plateau). 29 repères OK.

## 2026-12-21 — Diamètre sur l'arène de 0,55 m : mesure (PC)
**Prompt optimisé** : rôle Équilibreur, mesure et proposition seulement. Diamètre à 0/6/12/18/24 points et part de l'arène (0,6 et 0,55 m) ; points réellement atteints (achats des bots, pièces ×2) ; vraie physique à 0,55 m, 0/12/24 points (cafards tués, duels sans contact, chutes, murs) ; trop fort ? si oui, 1 ou 2 valeurs de POINT.diametre.
**Fait** : la petite arène ne renforce pas le Diamètre en proportion (+74 % de tués à 12 pts contre +77 % à 0,6 m), mais il est déjà la stat la plus forte contre les cafards à prix égal (+74 % contre +3 à +7 % pour Lames/Poids/Endurance/Puissance) et n'apporte rien en duel. Bots : médiane 0 point, max 7,5 (leur modèle ignore le Diamètre). Proposé POINT.diametre 1,2 (12 pts : +35 %). Note docs/notes-sessions/2026-12-21-diametre-arene-055.md.

## 2026-12-21 — Diamètre : POINT 1,5 (option « moyenne ») (PC)
**Prompt optimisé** : rôle Équilibreur. Appliquer exactement le choix de Louis : POINT.diametre 2,11 → 1,5 après le budget des pièces, ancien derrière `__DIAMETRE_211_21_12` (garder __DIAMETRE_AVANT_21_12) ; rien d'autre ; vérifier 10,6 / 14,9 / 19,3 cm à 0 / 6 / 12 points ; interrupteurs, tests, publication, vérification en ligne.
**Fait** : calculer() donne 10,6 / 14,9 / 19,3 / 27,9 cm à 0 / 6 / 12 / 24 points ; repères de regles-combat.mjs retrouvés ; publié.

## 2026-12-23 — Mise en ligne du jeu : contrôle et choix de l'hébergeur (PC)
**Prompt optimisé** : rôle chargé de déploiement. Mettre Toupie Cafard 2 sur un site public ce soir : contrôler la version publiée (PC, téléphone, duel en ligne), dire ce que les duels exigent de l'hébergeur, comparer hébergements et noms de domaine aux prix du jour, en recommander un. Aucun achat, aucune modification du jeu.
**Fait** : déjà en ligne et identique à main (https://louisdeeguerry-dev.github.io/toupie-cafard-2/). Salon à deux ouvert par lien et partie lancée via le relais public (deux onglets, même PC). Premier chargement mesuré 6,2 Mo. Recommandé : garder GitHub Pages (gratuit) + un .fr chez OVH (5,99 € puis 9,35 €/an TTC, relevé le 23/12) ; Cloudflare Pages si vente ou fort trafic. En attente de Louis : achat du domaine, titre « prototype » et aperçu de partage, boutons de test visibles.

## 2026-12-23 — Retouches avant promotion (PC, proposées par Claude, pas encore validées par Louis)
**Prompt optimisé** : rôle développeur web. Retirer « prototype » du titre, ajouter un aperçu quand on partage le lien, cacher aux joueurs « Mode test » et « +10 000 écrous » en laissant à Louis un accès discret ; rien d'autre ; ne pas publier sans son accord.
**Fait** : titre, balises og: et assets/partage.jpg (1200×630, capture du jeu) ; 5 appuis sur le numéro de version (Paramètres) montrent ou cachent les outils de test sur l'appareil. Sur la branche claude/project-thread-36aeo5, NON publié.

## 2026-12-23 — Mode test et « +10 000 🔩 » retirés du jeu en ligne (PC)
**Prompt optimisé** : rôle Développeur. Louis prépare la sortie publique : « le mode test et le fait qu'on puisse ajouter des boulons, ça dégage ». En ligne, #btnTest et #ecrousTest n'existent plus et rien ne les rallume (ni paramètre d'adresse, ni interrupteur) ; le code reste actif en local (localhost, 127.0.0.1). Un joueur resté en mode test retrouve sa vraie sauvegarde au chargement en ligne (clé effacée ensuite ; illisible : rien d'effacé), avant le contrôle d'époque. Lister les autres raccourcis de triche sans les retirer. Aucune valeur de jeu, EPOQUE inchangée.
**Fait** : save.js `estLocal`, `CLE_AVANT_TEST`, `sortirDuModeTest()` au début de charger() ; main.js retire les deux boutons hors local et ignore le mode test. Vérifié en local (boutons OK) et en ligne (absents, restauration avec une fausse clé).

## 2026-12-23 — Comptes joueurs Supabase, préparés et désactivés (PC)
**Prompt optimisé** : rôle Développeur (web, comptes). Louis : « une fois arrivé sur le site, il faut qu'on crée un compte pour pouvoir, quand on revient, rester connecté et garder notre progression » ; il a choisi Supabase, le projet n'existe pas encore. Tout préparer SANS clé, écran de compte désactivé tant que la configuration est vide (jeu publié inchangé) : config vide, client supabase-js dans vendor/ (licence), écran à l'arrivée (pseudo, e-mail, mot de passe ; connexion), déconnexion et suppression du compte dans Réglages, sauvegarde en ligne regroupée avec version (jamais d'écrasement silencieux), reprise de la progression du navigateur si le compte est vide, aucun mélange entre deux comptes, jeu hors ligne ; schema.sql (profil, sauvegarde, achats en lecture seule, RLS, taille limitée). FR + EN, PC + téléphone. Aucune valeur de jeu, EPOQUE inchangée.
**Fait** : src/comptes-config.js (vide), src/comptes.js (services Supabase et factice, synchronisation, écrans), vendor/supabase.min.js 2.121.0 (MIT), docs/supabase/schema.sql + LISEZ-MOI.md, index.html (écran, conflit, Réglages), save.js (surSauvegarde), i18n (démarrage unique, 33 clés EN). Testé en local avec le service factice : création + reprise, envoi regroupé, retour connecté, panne réseau, conflit (au démarrage et en jeu, deux choix), changement de compte, mauvais mot de passe, pseudo pris, suppression. Non vérifié : le SQL et la vraie connexion Supabase.

## 2026-12-23 — schema.sql : droits explicites (PC)
**Prompt optimisé** : rôle Développeur. Le projet Supabase n'ouvre pas les nouvelles tables à l'API et active la RLS d'office : schema.sql doit donner lui-même les GRANT au rôle authenticated, rien à anon sauf besoin prouvé ; achats en SELECT seulement.
**Fait** : GRANT/REVOKE explicites (profil : select ; sauvegarde : select, insert, update ; achats : select ; fonctions : execute à authenticated) ; anon garde seulement usage du schéma et pseudo_libre (vérifié avant l'inscription). Non vérifié sur le vrai projet.

## 2026-12-23 — Nom affiché : Toupie Royale (PC)
**Prompt optimisé** : rôle Développeur. Louis : le nom public devient « Toupie Royale ». Changer le nom partout où un joueur le voit (FR/EN) : titre de page, accueil, logo, partage, écran de compte, aide, tutoriel, diag.html. Ne pas changer dépôt, adresse, clés localStorage, salons en ligne, EPOQUE, mentions du jeu 1, nom des cafards. Lister les noms dessinés dans des images.
**Fait** : index.html (titre, accueil, logo, menu, écran de compte), diag.html, partage (main.js, texte traduit en EN). Aucun nom dans l'aide, le tutoriel, les images ni les modèles ; pas de balises d'aperçu de partage dans la page. Salons (toupiecafard2…) et clés gardés.

## 2026-12-23 — Jeu plus fluide dans le navigateur (PC)
**Prompt optimisé** : rôle Développeur Three.js, performance. Louis voit des saccades dans les shorts et veut un jeu beaucoup plus fluide dans le navigateur, quitte à changer de moteur, sans perdre en qualité. Mesurer ce qui vient du jeu et ce qui vient de la capture, traiter les vraies causes, prouver que l'image reste la même, sur PC et téléphone ; ne pas mélanger avec les retouches en attente des autres fils.
**Fait** : moteur gardé. Dessins regroupés (`src/regroupement.js` : cafards, toupies, lanceur, décor ; ancien rendu `__SANS_REGROUPEMENT`), interface de duel et barres de vie sur leur propre calque (index.html), cafards préparés avant la manche. Mesures (Chrome, RX 9070) : duel PC 81 → 223 images/s ; téléphone simulé (processeur ÷4) fin de partie chargée 31 → 68, duel 66 → 106. Envois à la carte par image : solo 340 → 106, partie chargée 538 → 184. Image comparée pixel par pixel : 7 bureaux, toutes les pièces, skins. Outils : `outils/mesure-fluidite.mjs`, `outils/comparer-rendu.mjs`. Pas encore mesuré sur un vrai téléphone. Branche à part, non publié.

## 2026-12-23 — Le jeu s'appelle « Toupie Royale » : une seule version à publier (PC)
**Prompt optimisé** : rôle développeur web. Louis : le jeu ne s'appelle pas Toupie Cafard mais « Toupie Royale ». Remplacer l'ancien nom partout où les joueurs le voient, réunir avec la branche fluidité (claude/project-thread-3qyvft), ne rien publier, garder l'adresse actuelle, chercher des adresses libres sans le nom de Louis.
**Fait** : titre, accueil, barre, écran de compte, partage, diag.html et assets/partage.jpg. Noms internes gardés exprès (sauvegardes, relais des duels, dépôt) : les changer effacerait les progressions. Ma cachette à outils de test abandonnée, remplacée par le retrait déjà publié. NON publié. Libres le 23/12 (registres) : toupieroyale.fr, toupie-royale.fr, toupieroyale.com ; compte GitHub toupieroyale libre.

## 2026-12-23 — Aperçu de partage sans cafards (PC)
**Prompt optimisé** : rôle développeur web. Louis : les cafards vont devenir des gobelins, dont certains poseront des pièges. Retirer les cafards de l'image et du texte de partage ; ne pas commencer la transformation, traitée à part ; ne rien publier.
**Fait** : assets/partage.jpg montre la toupie seule, texte « Monte ta toupie, améliore-la et défie tes amis en duel ». Aucun travail sur les gobelins trouvé dans les branches et copies de travail du PC. NON publié.

## 2026-12-23 — Préparer le passage à Cloudflare Pages (PC)
**Prompt optimisé** : rôle chargé de déploiement. Louis : pas de GitHub, car le jeu aura des achats intégrés. Vérifier que Cloudflare l'autorise, préparer le site pour toupieroyale.fr (toupieroyale.pages.dev en attendant), sans créer de compte ni rien publier, et réduire au minimum ce que Louis doit faire.
**Fait** : conditions lues, aucune interdiction de site commercial trouvée. outils/preparer-site.mjs (site-public/ : 654 fichiers, 51 Mo, sans docs ni journal), testé en local PC et téléphone. Étapes dans docs/CLOUDFLARE.md. Fusion avec le renommage arrivé sur main (texte de partage traduit gardé). NON publié.

## 2026-12-24 — Comptes joueurs branchés sur le vrai Supabase (PC)

### 🎯 Prompt optimisé
Rôle : développeur web (Three.js, Supabase). Objectif : remplir src/comptes-config.js (URL + clé publishable du projet Supabase), tester en local avec le vrai service (création, reconnexion, mauvais mot de passe, pseudo pris en FR/EN ; reprise de la progression ; deux appareils et conflit ; deux comptes sur le même navigateur ; sécurité A contre B et achats ; réseau coupé ; lien de défi ; suppression ; PC et téléphone, regles-combat), puis publier si tout passe et refaire création, reprise et suppression en ligne. Comptes de test @example.com supprimés à la fin, jamais écrits dans le dépôt. Ne pas toucher ETAT.md.
**Fait** : configuration remplie ; les 9 points passent en local. Deux corrections : la lecture de la sauvegarde au démarrage ne relance plus 3 fois (service injoignable : 8 s → 0,9 s ; ancien : __COMPTES_RELANCES_AUTO) ; le garde-fou « Le jeu n'a pas pu démarrer » (index.html, 12 s) patiente pendant que l'écran de compte attend le joueur (ancien : __PANNE_SANS_PATIENCE). Test local de panne : localStorage tc2-test-hors-ligne = 1 (localhost seulement).

## 2026-12-24 — Gobelin voleur en essai (?gobelins=1) (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js. Objectif : mettre en essai le gobelin voleur au sac d'or (gobelin-voleur-256.glb, 2 282 triangles, 22 os, 8 animations) à la place du DESSIN de tous les cafards, derrière un réglage éteint par défaut (?gobelins=1 mémorisé, ?gobelins=0 pour revenir), modèle téléchargé seulement si le réglage est allumé, cafards si le chargement échoue. Aucune stat, vitesse, rayon, collision, texte, icône ni toile ne change. Un squelette cloné par gobelin, libéré à sa disparition. Mesurer avec et sans (PC, Pixel 7 émulé), fuites, regles-combat. Ne pas toucher ETAT.md.
**Fait** : src/bugs.js (réglage, chargement, clonage des os, animations marche/course/chute/atterrissage/coup/mort/pose-piege, teinte par espèce, doré), assets/modeles/gobelin-voleur.glb. Mesures : 30 gobelins = ~115 appels de dessin contre ~425 pour 30 cafards, triangles équivalents, 0,15 ms d'animation par image (PC) ; aucune fuite sur 10 manches. Test sans le réglage : jeu inchangé, modèle non téléchargé.

## 2026-12-24 — Plus de cafards : gobelins partout, textes et icônes (étape 1) (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js et i18n. Objectif : gobelins allumés par défaut pour tous (?gobelins=0 et un interrupteur rendent le dessin des cafards ; un ancien « 0 » d'essai ne bloque personne ; modèle préchargé avant la 1re manche, cafards en secours). Tous les textes affichés FR et EN : cafard → gobelin, roach/cockroach → goblin, phrases relues ; espèces Gobelin, Gros gobelin, Gobelin blindé, Gobelin coureur, Gobelin piégeur ; une icône tête de gobelin à la place de 🪳 et 🕷️ d'espèce. Aucun chiffre ne change. Ne pas toucher ETAT.md ni anticiper les étapes suivantes.
**Fait** : bugs.js (clé tc2-cafards-dessin, __CAFARDS_DESSIN, gobelinPret attendu par main.js) ; 237 lignes de textes FR/EN changées par un script qui ne touche que les chaînes (jamais commentaires, identifiants, clés, salons) ; retouches : Gobelin piégeur (« pose des pièges »), « Armure », « Répulsif à gobelins / industriel » (ex-Insecticide), « un coup de son sac » (ex-morsure), bot « Gobelin Runner » (ex-Blatte Runner), boîte mystère « TOUPIE ROYALE » ; icône 🧌 dessinée (assets/icones*/1f9cc.svg).

## 2026-12-24 — Gobelin v3 : plus lisible de haut (étape 2) (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js. Objectif (Louis : « de haut on voit pas trop que c'est des gobelins », « le sac d'or est un peu trop gros ») : remplacer le modèle par gobelin-voleur-v3.glb (peau verte, longues oreilles, sac plus petit), ancien gardé derrière un interrupteur ; décalage du dessin 0,16 au lieu de 0,36 ; vérifier les trous de la capuche ; lisibilité à la vraie caméra sur tous les bureaux et terrains, teinte d'espèce adoucie si elle ternit le vert ; proposer une taille de dessin sans la publier. Aucune stat ni collision ne change.
**Fait** : v3 en jeu (__GOBELIN_V1 rend l'ancien) ; capuche sans trou visible (le modèle est déjà en deux faces, coût non mesurable avec 30 gobelins) ; teinte d'espèce adoucie de moitié vers le blanc, doré inchangé (__GOBELIN_TEINTE_FORTE pour l'ancienne) ; taille ×1,15 proposée au chef, non publiée.

## 2026-12-24 — Gobelins un peu plus grands, icône du gros gobelin (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js. Dessin des gobelins ×1,15 (Louis : « un tout petit peu plus visuel »), collision inchangée, interrupteur pour l'ancienne taille ; « Gros gobelin » prend la tête de gobelin à la place de 🐛 (cafards.js, i18n-en), les espèces restent distinctes par leur nom.
**Fait** : GOB_ECHELLE ×1,15 (__GOBELIN_TAILLE_1 pour l'ancienne), dessin toujours centré sur la collision ; icône 🧌 pour le gros gobelin.

## 2026-12-24 — Panier toupieroyale.fr et version en attente avec les gobelins (PC)
**Prompt optimisé** : rôle chargé de déploiement. Louis : « fais-moi les étapes pour acheter toupieroyale.fr et je ferai le paiement ». Préparer le panier OVH (1 an, sans hébergement ni option payante) jusqu'à la connexion, vérifier l'accès Cloudflare, remettre la version en attente à jour avec main. Rien payer, rien publier.
**Fait** : panier à 5,99 € TTC (OVH propose 3 ans et DNSSEC par défaut : retirés, DNSSEC gênerait le passage à Cloudflare). Compte Cloudflare pas connecté dans le navigateur intégré. Fusion de main (gobelins, comptes) ; src/bugs.js : gobelins exclus du regroupement des dessins, sinon leur squelette animé serait figé. Partie lancée en local, PC et téléphone. NON publié.

## 2026-12-24 — Trèfle doré : gobelin tout en or (étape 4) (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js. Objectif (Louis : « soit c'est le gobelin qui devient en or ») : gobelin doré reconnaissable au premier coup d'œil, vu de haut, sur téléphone, parmi 30, sur les 7 bureaux ; vrai matériau doré (pas une teinte qui vire au kaki), pour toutes les espèces et les futurs modèles ; éclat léger s'il ne coûte rien ; texte du trèfle doré clair en FR et EN. Aucun chiffre ne change.
**Fait** : texture passée en niveaux de gris puis or métallique avec léger éclat propre, halo doré au sol (disque additif partagé) ; cache par texture, donc valable pour tout futur modèle ; ancien doré : __GOBELIN_DORE_TEINTE ; sac non grossi (inutile) ; rendu identique avec ou sans dorés (≈ 1,3 ms) ; description du Trèfle doré traduite en anglais (elle restait en français).

## 2026-12-24 — Un gobelin par espèce (étape 3) (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js. Objectif : un modèle par espèce (gros, blindé, coureur, piégeur ; le voleur reste pour le gobelin de base), couleurs d'origine sans teinte ; chargement du voleur d'abord, les autres en arrière-plan, voleur teinté en secours (jamais de cafard) ; doré sur les cinq ; tailles cohérentes avec les rayons de collision (inchangés) ; icônes de tête par espèce si c'est simple ; LICENCES-TIERS. Modèles créés par la session « Pièces » avec Meshy (96 crédits, accord de Louis). piege-sol.glb pas intégré (étape du piège).
**Fait** : GOB_ESPECES (fichier + décalage du dessin), chargés 2 s après que le jeu est prêt (les espèces n'arrivent qu'à l'étape 4), secours voleur teinté ; ancien rendu : __GOBELIN_UN_MODELE ; doré sur les cinq ; pas de fuite sur 10 cycles ; icônes par espèce non faites (emojis porteurs et clés anglaises à refaire : signalé).

## 2026-12-24 — Rester connecté (PC)

### 🎯 Prompt optimisé
Rôle : développeur web (comptes Supabase). Objectif (Louis : « on rentre une seule fois les codes et une fois qu'on est connecté, on reste connecté ») : seule une session refusée par le serveur ou une déconnexion voulue montre l'écran de connexion ; serveur injoignable = jeu sur la copie locale, session reprise en fond ; session perdue = « Se connecter » avec l'e-mail rempli (jamais le mot de passe) ; formulaire rempli par le trousseau / gestionnaire (name, autocomplete, vrai envoi) ; navigator.storage.persist() ; ligne « Une seule connexion par navigateur » FR/EN.
**Fait** : session() distingue réseau, refus et renouvellement par un autre onglet (vérifié dans supabase-js 2.121.0 : la session reste stockée sur erreur réseau) ; délai de 4 s au lieu de ~20 s hors ligne ; ancien comportement : __COMPTES_SESSION_STRICTE ; tests faits avec le compte d'essai 849adadc (essai@example.com, créé par erreur le 23/12 en croyant le service factice actif).

## 2026-12-24 — Bruits des gobelins (PC, Artiste)

**Prompt optimisé** : Artiste son. Remplacer dans `src/audio.js` les bruits des cafards par des voix de gobelins organiques et drôles : touché, écrasé avec pièces d'or, arrivée, atterrissage, ricanements rares ; une voix par espèce (gros grave, coureur aigu, blindé métallique, piégeur avec claquement, doré tintant) ; variantes au hasard, volume modéré, limite de sons simultanés ; synthèse maison ou CC0 ; anciens bruits derrière un interrupteur. Pas de musique.
**Fait** : 55 répliques et 12 petits bruits synthétisés, 5 cris et 5 petits bruits à la fois au plus. Crête à 1 / 10 / 30 gobelins : −17 / −16 / −14 dB (avant : −11 / −8 / −6). Ancien : `__BRUITS_CAFARDS`. Reste une ligne à brancher dans match.js (Développeur) pour les espèces, les ricanements, les pièges et l'atterrissage. Non vérifié : une vraie manche en format téléphone, et l'écoute.

## 2026-12-24 — Bruits des gobelins en bruit de fond (PC, Artiste)

**Prompt optimisé** : Artiste son. Louis : « faut pas non plus qu'il soit trop fort… un peu un bruit de fond ». Tenir tout le groupe de gobelins 6 à 10 dB sous la musique (réglages par défaut), sans que le total monte avec le nombre ; ricanements plus rares et plus discrets, attaques douces, pas d'aigus perçants ; doré un peu au-dessus, sous la musique ; pas de gobelins qui ressortent si la musique est baissée ; un réglage unique. Ne pas toucher à la musique.
**Fait** : groupe unique avec limiteur et filtre d'aigus, réglage `NIVEAU_GOB`, outil `mesurerFond()`. Écart avec la musique (0,4 s la plus forte, volume perçu) : 10 / 9 / 10 dB à 1 / 10 / 30 gobelins, doré 6 dB. Ricanements toutes les 14 à 28 s. Musique coupée : environ 6 dB de moins. Non vérifié : l'écoute.


## 2026-12-24 — Le piège du gobelin piégeur (PC)

### 🎯 Prompt optimisé
Rôle : développeur Three.js. Objectif (Louis : « une petite animation qui montre quand est-ce que les gobelins posent un piège », « que les pièges restent plus longtemps », « que les gobelins posent moins souvent des pièges ») : délais de l'Équilibreur (1er piège 3 à 6 s après l'arrivée, puis toutes les 9 à 12 s, durée 14 s ; anciennes valeurs derrière un interrupteur) ; rayon, freinage et perte de rotation inchangés ; dessin piege-sol.glb (rayon 0,05 m) sur un disque sombre ; le piégeur joue pose-piege, le piège quitte son dos (os Sac) et s'ouvre au sol avec un petit effet, il n'agit qu'ouvert ; il clignote sa dernière seconde ; mâchoires qui claquent au contact, sans effet de plus. Toiles des toupies inchangées.
**Fait** : poserPiege / tisser / animerPiege dans bugs.js, attente d'ouverture lue par physics.js ; le piégeur ne s'arrête pas (déplacement réel inchangé) ; ancien : __PIEGE_ANCIEN.

## 2026-12-24 — Voix des gobelins branchées (PC)

### 🎯 Prompt optimisé
Rôle : développeur. Brancher les voix des gobelins préparées par l'Artiste (sfx.gobelins dans audio.js) : un appel dans src/match.js juste après majCafards, valable dans tous les modes ; contrôler voix par espèce, piège, doré, rien en pause ou partie finie.
**Fait** : appel ajouté (seul endroit où les gobelins sont mis à jour) ; voix vérifiées en partie réelle ; ricanement et piège seulement en phase « jeu ».

## 2026-12-24 — Musiques calmes et page d'écoute (PC, Artiste)

**Prompt optimisé** : Artiste son. Louis : « la musique du jeu, elle est un peu insupportable. Faut créer quelque chose de très lisse, de très chill, détente », avec une ambiance différente en combat, à l'atelier, etc. Mesurer ce qui fatigue ; créer quatre ambiances de la même famille (accueil, atelier, manche, duel), plusieurs minutes sans répétition reconnaissable, sans aigus perçants, fondus doux ; synthèse ou morceaux libres vérifiés ; anciennes musiques derrière un interrupteur ; gobelins recalés dessous ; page d'écoute pour comparer.
**Fait** : quatre morceaux maison d'environ 5 min (2,4 Mo chacun), `outils/musique/composer.mjs`, `ecoute-musique.html`, reprise de position, `__MUSIQUE_BACH`. Morceaux CC0 repérés sur OpenGameArt mais non téléchargés (accord de Louis nécessaire). Non vérifié : l'écoute, et une vraie partie (écran de compte sur le navigateur de test).


## 2026-12-24 — Musique atelier dans la boutique, gobelins muets en pause (PC)

### 🎯 Prompt optimisé
Rôle : développeur. 1) Pendant la boutique entre les manches (phase « bilan »), jouer l'ambiance « atelier », en solo et en multijoueur, sans saut de musique pour un passage de quelques secondes (attendre ~3 s). 2) Menu de pause affiché : les voix des gobelins se taisent. 3) Tester en local les musiques de l'Artiste : manche, boutique, duel, fondus, retour à l'accueil, volume 0, arrière-plan ; PC et téléphone.
**Fait** : choisirMusique() dans main.js (atelier après 3 s de bilan, reprise du jeu immédiate ; ancien : __MUSIQUE_SANS_BOUTIQUE) ; sfx.gobelins sauté quand #pause est affiché (ancien : __GOBELINS_EN_PAUSE).

## 2026-12-24 — Mise en ligne sur Cloudflare (PC)
**Prompt optimisé** : dès que Cloudflare est connecté, publier la dernière version validée du jeu (gobelins, fluidité, comptes), et ouvrir dans le vrai Chrome de Louis le panier OVH et Cloudflare.
**Fait** : panier toupieroyale.fr (1 an, 5,99 € TTC) ouvert dans Chrome, Cloudflare déjà connecté, dernière version de main reprise, contrôlée et publiée sur https://toupieroyale.pages.dev/ (664 fichiers comparés, identiques).

## 2026-12-24 — Classé, étape 1 : le SQL (PC)

### 🎯 Prompt optimisé
Rôle : développeur back-end Supabase. Écrire docs/supabase/classe.sql (sans l'exécuter : le chef le relit et l'applique) : file d'attente, appariement 3 à 8 vrais joueurs, compte à rebours 20 s, code de salon secret, résultat par vote, rang serveur, abandons, 45 min, suppression de compte, barème 3 à 8 joueurs ; identité par auth.uid() seulement, RLS partout, aucune écriture directe, fonctions security definer, internes non appelables ; rejouable sans rien effacer. Et docs/supabase/classe-tests.sql (transaction annulée) couvrant ces points.
**Fait** : 5 tables classe_*, 4 fonctions joueur (rejoindre, battre, quitter, rendre_resultat) + barème, 7 internes ; 67 contrôles. Non exécuté (pas de Postgres sur le PC).

## 2026-12-24 — Retirer la monnaie illimitée des anciens comptes (PC)

### 🎯 Prompt optimisé
Rôle : développeur. Louis : « il faut enlever la monnaie illimitée que les précédents comptes aient pu se donner. » Corriger UNE fois chaque sauvegarde d'avant la fin du mode test : écrous remis à 0 s'ils dépassent ce qu'un joueur pouvait gagner (seuil tiré des gains réels du code, joueur honnête intact), sur la copie locale ET en ligne quel que soit l'ordre (nouveau compte, autre appareil, conflit, copie mise de côté). Ne toucher ni pièces, ni skins, ni bureaux, ni niveaux. Ancien montant gardé, interrupteur de retour. Ajouter sauvegarde_archive à schema.sql. Dire, sans coder, comment empêcher un joueur de modifier ses écrous.
**Fait** : corrigerMonnaie() (save.js), seuil 5 000 + 500 par partie, marqueur monnaieVerifiee, ecrousAvantCorrection ; appliquée au chargement, à l'envoi, à la réception et sur l'écran de choix ; ancien : __MONNAIE_SANS_CORRECTION.

## 2026-12-24 — Jouer sans compte (PC)
**Prompt optimisé** : on joue tout de suite, sans écran de compte à l'arrivée ; la progression reste dans le navigateur ; le compte est proposé après la première partie et reprend cette progression.
**Fait** : `src/comptes.js` (`ouvrirCompte`, `proposerCompte`), bouton « 👤 Garder ma progression » à l'accueil, « Continuer sans compte », choix entre les deux progressions si le compte en a déjà une, textes anglais. Ancien écran obligatoire : `__COMPTE_OBLIGATOIRE`. Vérifié avec le service simulé ; à valider par Louis avant la mise en ligne.

## 2026-12-24 — toupieroyale.fr et contact@toupieroyale.fr (PC)
**Prompt optimisé** : relier le domaine acheté au jeu, puis créer contact@toupieroyale.fr, redirigé gratuitement vers le Gmail de Louis, sans effet sur le site.
**Fait** : https://toupieroyale.fr ouvre le jeu (www et http redirigés) ; redirection e-mail active et enregistrements DNS posés ; mail test à faire.

## 2026-12-24 — La beauté du jeu, étape 1 : maquette des menus et salons (PC, Artiste)
**Prompt optimisé** — Rôle : directeur artistique d'interface. Objectif : rendre les menus, les salons et l'interface en partie plus beaux et mieux rangés, sans toucher au jeu. Livrables : audit court (PC et téléphone), une seule famille visuelle, une page `maquettes/menus.html` avant / après (accueil en deux variantes, salon à 8 places, recherche classée, partie), un plan de pose par étapes. Critères : bouton principal unique et sous le pouce, cibles d'au moins 44 px, aucun symbole de bot, rien de lourd pour un téléphone, aucun achat.
**Fait** : maquette autonome et `maquettes/PLAN-DE-POSE.md` (audit, règles, interrupteur, six étapes). Contrôlée à 375, 412, 1000 et 1500 px. Rien n'est posé dans le jeu ; Louis doit choisir l'accueil A ou B.

## 2026-12-24 — Classé : corrections de classe.sql après relecture (PC, Développeur)
**Prompt optimisé** — Rôle : développeur serveur Supabase. Objectif : rendre classe.sql installable et juste : réparer les $$ mangés ; un éliminé qui sort garde sa vraie place, un joueur qui part avant son élimination finit à la dernière place libre ; le dernier votant ne peut pas changer les places rendues par les éliminés ; sortie propre quand tous les humains sont éliminés avant les bots ; un joueur absent (jeu fermé) compte comme parti ; règle des ex æquo. Un test par point. Rien à exécuter, jeu non publié.
**Fait** : envoi de places (8 cases, vides = encore en jeu, un seul par joueur, heure réelle) ; place établie aux 2/3 et contrôlée contre les envois des éliminés (sinon contesté) ; parti = dernière place libre à son départ ; absent après 90 s = parti ; ex æquo acceptés (même place, mêmes points) ; tests 5 et 6 réécrits. Non exécuté (pas de Postgres).

## 2026-12-24 — Adversaires incognito : plus de 🤖 ni de mot « bot », pseudos plausibles (PC, Développeur)
**Prompt optimisé** — Rôle : développeur gameplay. Objectif (Louis : « ça serait bien qu'on ne sache pas que c'est des bots ») : retirer le symbole 🤖 et le mot « bot » de tout ce que voit le joueur, remplacer la liste fixe de noms par un générateur de pseudos inventés et plausibles (styles mélangés, 3 à 16 caractères, filtre anti-vulgarité, politique, religion, haine, imitation de l'équipe ou de vrais joueurs, au moins 10 000 combinaisons, jamais deux fois le même dans une partie ni le pseudo d'un joueur présent, même pseudo pour tous via une graine). Sans jamais prétendre que ce sont de vrais joueurs. L'hôte d'un salon garde le réglage des places remplies. Ancien comportement derrière un interrupteur.
**Fait** : src/data/pseudos.js (environ 78 000 pseudos distincts sur 300 000 tirages, graine reproductible) ; branché en solo (match.js) et dans les salons (multi.js : l'hôte invente les pseudos et les envoie avec la liste) ; 🤖 retiré de l'écran VS, de la recherche et du nom provisoire ; textes du salon : « 1 joueur · 8 toupies en piste », « Remplir les places libres jusqu'à 8 » ; bandeau « sa toupie continue seule » ; mention « phase de test » masquée. Ancien : __BOTS_VISIBLES. Contrôlé sur PC et téléphone.

## 2026-12-24 — La beauté du jeu, étape 2 : le bureau (PC, Artiste)
**Prompt optimisé** — Rôle : artiste 3D Three.js. Objectif : un bureau bois plus beau (essence, vernis, rebord, lumière, objets), sans rien ajouter dans la zone de jeu. Critères : gobelins, piège, toupie et viseur au moins aussi visibles qu'avant, coût de rendu à 10 % près, physique inchangée, ancien bureau gardé, nouveau visible seulement avec `?bureau2=1`.
**Fait** : `src/bureau2.js`, textures calculées par `outils/bureau2/textures.mjs` (aucune licence), accroches dans `scene.js` et `ambiance3d.js`. Contraste et rendu mesurés sur la même image de jeu. Le bureau actuel reste le choix par défaut ; Louis choisira.

## 2026-12-24 — Classé : bots plus forts selon le rang (PC, Équilibreur)
**Prompt optimisé** — Rôle : équilibreur. Objectif : en classé, des bots de plus en plus forts avec le rang (habileté, pièces, stratégies), sans bonus caché, sans toucher POINT, prix ni vie des gobelins. Critères : sans rang, comportement strictement identique ; un débutant finit au milieu au premier rang ; un expert gagne encore un peu au dernier ; mesurer avant et après.
**Fait** : `creerBot(nom, pointsRang)` et table REGLAGES_RANG dans `src/bots.js` ; simulation `tests/equilibrage/bots-rang.mjs`. Débutant à Carton : place 4,39 (6,79 avant) ; expert à Maître : 4,23, +3,1 points par partie. Pas encore branché dans `multi.js` (Développeur), non publié.

## 2026-12-24 — La beauté du jeu, étape 2 bis : la vitrine de l'accueil (PC, Artiste)
**Prompt optimisé** — Rôle : artiste 3D et directeur artistique. Contexte : Louis a choisi l'accueil B. Objectif : construire le vrai décor 3D (présentoir, deux anneaux néon, fond violet, lumière du métal) et accorder les écrans entre eux. Critères : toutes les toupies, téléphone moyen, la toupie tient par sa pointe, fichiers de l'Artiste seulement, lignes d'appel exactes pour le Développeur.
**Fait** : `src/vitrineNeon.js` (coupelle d'acier à hauteur réglable, précession autour de la pointe), pas encore branché. Maquette et plan de pose mis à jour : B choisi, menus violets, partie en noyer, toupie toujours sur du bois.

## 2026-12-24 — Mettre en ligne « Jouer sans compte » et la mise à jour du chef de projet (téléphone)
**Prompt optimisé** : publier la version validée sur toupieroyale.fr, puis la mise à jour du chef de projet une fois terminée et testée.
**Fait** : les deux sont en ligne ; manche, duel et salon essayés sur PC, accueil et manche au format téléphone ; nouveau bureau visible seulement avec ?bureau2=1.

## 2026-12-24 — Classé : classe.sql testé en local (PGlite), matchs au hasard, menteurs (PC, Développeur)
**Prompt optimisé** — Rôle : développeur serveur. Objectif : faire passer tous les contrôles de classe-tests.sql dans un Postgres embarqué (PGlite, installé hors du dépôt), reprendre le script dans outils/, corriger le test 3i sans l'affaiblir, ajouter 200 matchs simulés au hasard (3 à 8 humains, éliminations, ex æquo, départs avant ou après élimination, absents) et des cas de menteur seul parmi 3 puis 5. Rapport : nombre de contrôles et réponse sur le menteur. Jeu non publié.
**Fait** : outils/classe-pglite.mjs + docs/supabase/classe-hasard.sql ; 120 contrôles passent (environ 30 à 50 s). Corrections trouvées par les tests : départ et envoi dans la même milliseconde (numéro d'ordre par séquence), complément d'envoi à la fin pour les éliminés restés, attente de ces compléments (sortie notée), place attestée par le seul joueur = 0 point. Reste : un contre un, un menteur peut faire contester.

## 2026-12-24 — Beauté du jeu, étape 1 du plan de pose : socle .ui2 (PC, Développeur)
**Prompt optimisé** — Rôle : intégrateur d'interface. Objectif : poser le socle commun de la nouvelle famille (maquettes/PLAN-DE-POSE.md, étape 1) : classe ui2 sur la page sauf si __INTERFACE_AVANT, variables et classes .plaque .b1 .b2 .jeton .jauge2 (et variante .menus violette) copiées de la maquette, .btn et .btn.second qui en prennent le style ; plus aucun 🤖 (déjà fait, 45b992f). Pas de refonte des écrans.
**Fait** : socle CSS en fin de feuille de style d'index.html, préfixé .ui2 ; boutons orange et noyer avec filet laiton ; .btn.discret, l'écran VS et le bouton JOUER du haut gardent leur style. Contrôlé PC et téléphone. Ancien : __INTERFACE_AVANT.

## 2026-12-24 — La beauté du jeu, étape 3 : la Cuve, un vrai bol (PC, Artiste)
**Prompt optimisé** — Rôle : artiste 3D. Objectif : que le terrain creusé se voie du premier coup d'œil. Contexte : la physique tire déjà les toupies vers le centre, mais l'image montrait un disque plat. Critères : physique inchangée, toupies posées sur la pente, lisible sur PC et téléphone, ancien terrain gardé.
**Fait** : `src/cuve2.js` et `assets/bureau2/cuve.webp` (calculée, sans licence tierce). Bol de 3,4 cm de creux, 16 quartiers de bois, filets de laiton en courbes de niveau. En essai avec `?cuve2=1`.

## 2026-12-24 — Classé : vainqueur resté seul, pire place compatible ; compteur de contestés (PC, Développeur)
**Prompt optimisé** — Rôle : développeur serveur. Objectif : une place attestée par son seul joueur ne vaut plus 0 point mais les points de la PLUS MAUVAISE place compatible avec les envois des autres (ex æquo et partis compris) ; 0 seulement sans aucun témoin ; ajouter un compteur de matchs contestés par joueur, sans sanction. Tests : vainqueur honnête seul, menteur seul, ex æquo, parti juste avant la fin ; 200 matchs toujours verts, avec la part des vainqueurs qui reçoivent moins que leurs vrais points.
**Fait** : borne = juste devant le mieux classé de ceux qui l'ont vu encore en jeu (témoins éliminés avant lui, partis sortis pendant qu'il jouait) ; classe_rang.contestes ; tests B1 à B4, M3 et M4 mis à jour ; 127 contrôles passent. Sur les 200 matchs : 103 vainqueurs humains, 6 reçoivent moins que +40 (30 points de moins en moyenne), aucun à 0.

## 2026-12-24 — Maquette : 8 places dans la recherche classée (PC, Artiste)
**Prompt optimisé** — Dans la maquette et le plan de pose, afficher « X / 8 joueurs trouvés » avec 8 emplacements lisibles à 375 px, le temps écoulé et « Recherche d'adversaires… ». Ne montrer aucun minimum et ne jamais affirmer que les 8 sont de vrais joueurs.
**Fait** : écran de recherche et étape 4 du plan de pose mis à jour.

## 2026-12-24 — Nouveau bureau, terrain creusé et versions réunies (téléphone)
**Prompt optimisé** : Louis valide le bureau en bois 2, la Cuve 2 et les musiques ; en faire les versions normales, réunir la version du site et main, tester, publier.
**Fait** : `__BUREAU2` et `__CUVE2` allumés par défaut (retour : `?bureau2=0`, `?cuve2=0`) ; main fusionné ; manche, duel et duel dans la Cuve essayés sur PC, accueil et duel dans la Cuve au format téléphone.

## 2026-12-24 — Le jeu comme une application : installation, tutoriel, plein écran (PC, Développeur)
**Prompt optimisé** — Rôle : intégrateur web mobile. Objectif : rendre Toupie Royale installable sur iPhone, Android et PC (manifest « Toupie Royale », plein écran puis standalone, chemins relatifs ; icônes 180/192/512/masquable tirées d'un rendu de toupie ; balises Apple ; pas de service worker), ajouter dans Réglages un tutoriel « 📲 Installer le jeu » (appareil détecté, autres consultables, un petit dessin par étape, vrai bouton Installer sur Android, alerte navigateurs intégrés, caché si déjà installé, FR et EN), fiabiliser le bouton plein écran (webkit, ouvre le tutoriel si impossible, état réel) et corriger les défauts de hauteur sur téléphone. Tester Pixel 7, iPhone, paysage, standalone simulé, PC.
**Fait** : manifest.webmanifest, assets/app/ (icônes faites depuis la toupie de l'accueil sur fond violet), balises Apple (barre d'état « black » : le jeu commence sous l'encoche) ; src/installer.js (détection, tutoriel, beforeinstallprompt, plein écran) ; 54vh → 54dvh, marges d'encoche du menu en paysage, page remise en place après le clavier iPhone, zoom à deux doigts bloqué sur iPhone. Ancien : __INSTALLER_AVANT.

## 2026-12-24 — Réunir le jeu installable et la version du site (téléphone)
**Prompt optimisé** : fusionner « Installer le jeu » (main à 6f23228) avec la version en ligne, vérifier que le site sert le manifest et les icônes, tester, publier, puis ramener le tout dans main.
**Fait** : fusion ; `outils/preparer-site.mjs` copie `manifest.webmanifest` ; essais PC et format téléphone. Installation réelle à essayer par Louis sur iPhone.

## 2026-12-24 — Classé : vainqueur jamais puni, départs à 8 / 30 s / 60 s, solo contre bots compté (PC, Développeur)
**Prompt optimisé** — Rôle : développeur serveur. Objectif (règles de Louis, 24/12 vers 18 h) : dans classe.sql, (1) un joueur seul à attester sa place, ramené à une borne moins bonne que son annonce, reçoit max(0, barème de la borne) ; (2) recherche : départ tout de suite à 8 vrais joueurs (sans bot), dès 30 s à 3 et plus, à 60 s quel que soit le nombre (tous les rangs réunis) ; plus de compte à rebours de 20 s ni d'offre non classée ; la réponse ne montre que « X / 8 joueurs trouvés » ; (3) une partie avec un seul vrai joueur compte (place annoncée, barème normal, abandon = dernière place), réglage unique classe_min_humains() = 1, pas de plafond par paire en solo ; (4) traces : vrais joueurs au départ et durée par match, points_solo cumulés ; résultat solo refusé s'il arrive trop vite (durée minimale mesurée dans le jeu, marge large). Tests demandés pour chaque règle.
**Fait** : tout cela ; durée mesurée : le 1er duel (avant lequel personne n'est éliminé) finit au plus tôt ~81 s après le départ → refus avant 45 s ; tests mis à jour (section 3 réécrite, 3 bis remet les matchs des sections suivantes) ; 139 contrôles passent, aucun vainqueur ne perd de points sur les 200 matchs.

## 2026-12-24 — Tutoriel iPhone : créer son compte avant d'installer (PC, Développeur)
**Prompt optimisé** — Rôle : intégrateur. Objectif : sur iPhone, l'application installée a un stockage séparé de Safari (WebKit, bug 181849) : un joueur sans compte y retrouve un jeu vierge. Dans le tutoriel iPhone (src/installer.js), avant l'étape 1 : non connecté → « Crée d'abord ton compte… » avec un bouton vers ouvrirCompte() ; connecté → « Connecte-toi avec le même compte dans l'application ». FR et EN.
**Fait** : message et bouton, affichés seulement si les comptes sont actifs ; vérifié sans compte, connecté, en anglais, bouton qui ouvre l'écran de compte.

## 2026-12-24 — Classé : des bots aussi forts que les vrais joueurs (PC, Équilibreur)
**Prompt optimisé** — Rôle : équilibreur. Objectif : à chaque rang, 7 bots équivalent à 7 joueurs de ce rang, même avec un seul vrai joueur ; trouver d'abord la cause de l'écart débutant / moyen. Critères : pas de bonus caché, rien dans POINT, sans rang bots identiques, mesures en solo et à 3 joueurs.
**Fait** : simulation corrigée (le gagnant d'un duel garde 3,4 % de sa vie, mesuré en physique, pas 20 à 70 %), table REGLAGES_RANG relevée, bots variés dans une même partie (ECART_RANG 800). Pas encore branché dans `multi.js`, non publié.

## 2026-12-24 — Accueil « la vitrine » et navigation (PC, Développeur)
### 🎯 Prompt optimisé
Rôle : développeur interface Three.js. Objectif : poser l'accueil B « la vitrine » (maquettes/menus.html, PLAN-DE-POSE étape 2) : fond violet, toupie en grand sur son présentoir (src/vitrineNeon.js), un seul bouton orange « Jouer », cartes Normale / Classée / Entre amis, étagère en bas (téléphone) ou colonne à gauche (PC) ; boutique, collection, missions, réglages au fond et aux panneaux violets. Classé inchangé, pas de Discord. Ancienne interface : `__INTERFACE_AVANT`. Critères : 375×812, 390×844, 1000×650, 1500 ; tutoriel, anglais, build et pièces, retour de partie, proposition de compte, coût de rendu, regroupement.js.
### Fait
index.html (bloc CSS `.ui2`, cartes, plaque du build, jeton Entraînement, Missions dans la barre, Réglages en jeton), main.js (3 lignes vitrineNeon + `body[data-ecran]`), ui.js (cartes, plaque), i18n (Normal, Ranked, With friends, PLAY). Rendu de l'accueil : 10 appels / 8 500 triangles (avant 19 / 18 000).


## 2026-12-24 — Correctif bloquant de l'accueil : le menu restait par-dessus la partie (PC, Développeur)
### 🎯 Prompt optimisé
Rôle : développeur. Défaut bloquant de 8adfdaf : `body[data-ecran]` faisait remonter chaque clic jusqu'au body, l'écouteur `[data-ecran]` rappelait allerA() et réaffichait le menu en pleine partie. Renommer l'attribut, puis tout revérifier avec de vrais clics ; en passant : bande noire de la boutique (téléphone) et cartes de Missions violettes.
### Fait
`body[data-page]` (main.js + 3 sélecteurs CSS). Vrais clics : tutoriel, Normale, Classée, Entraînement, Entre amis (salon créé, rejoint d'un 2e onglet, lancé), duel, boutique de manche, retours à l'accueil, PC et téléphone, ancienne interface. Boutique téléphone : fondu violet sous le comptoir ; Missions : cartes violettes.


## 2026-12-24 — Classé A : écran de recherche (PC, Développeur)
### 🎯 Prompt optimisé
Rôle : développeur. « Classée » puis Jouer ouvre la recherche (maquette 3a22a4f) : compte exigé (écran de compte qui dit pourquoi), classe_rejoindre puis classe_battre toutes les 3 s, « X / 8 joueurs trouvés », temps écoulé, Annuler (classe_quitter). Ne jamais montrer le minimum ni dire « bots » ; gérer coupure réseau, arrière-plan, fermeture, partie en cours, double onglet. Essais sur un faux serveur local seulement (pas la vraie base).
### Fait
src/classe.js (recherche), src/classeFactice.js (faux serveur, mêmes réponses que classe.sql), comptes.js : rpc() + appelServeur/connecte + ouvrirCompte(raison). Vrais clics PC et téléphone : sans compte, recherche 3 / 8 et 5 / 8, coupure puis reprise, Annuler, 2e onglet refusé, partie trouvée à 60 s, reprise après rechargement, anglais. Ancien classé : __CLASSE_AVANT.

## 2026-12-24 — Classé B : la partie classée (PC, Développeur)
### 🎯 Prompt optimisé
Rôle : développeur. Le code reçu ouvre le salon multijoueur (hôte = place 1, puis la suivante si absente ; hôte qui part : migration). Bots creerBot(nom, points de rang), mêmes pseudos chez tous (graine = identifiant du match). Battement 10 s, envoi des places à l'élimination, complément à la fin en arrière-plan. Bilan : place et points du SERVEUR, avec attente. Ancien rang = « meilleur rang solo ». Proposer une règle pour le joueur resté seul (sans toucher la base). Essais sur faux serveur local.
### Fait
classe.js (jouerMatch, envois, battement, bilan), multi.js (salon du match : code donné, liste par places, solo permis, éliminé spectateur pour le complément), main.js (bilan classé, abandon = classe_quitter), ui.js (rang du serveur, meilleur rang solo). Essais : match à 2 (Alice + Bob + 6 bots, mêmes pseudos), envois partiel + complément, décision (+40 / −40), bilan ; hôte absent (place 2 accueille) ; abandon par vrais clics ; Entre amis intact. Une partie entière n'a pas pu être jouée (panneau caché : le jeu n'avance pas).

## 2026-12-25 — Classé : classe.sql (points des bots, file d'abord, joueur resté seul) (PC, Développeur)
### 🎯 Prompt optimisé
Rôle : développeur SQL. Dans classe.sql (écrit et testé en local, installé par le chef) : a) « points » de chaque bot = moyenne des points des humains, fixée au départ dans classe_match, plus de mes_points côté client ; b) « file » avant une partie déjà rendue ; c) humains « effectifs » (partis dans les 60 premières s non comptés) : un seul effectif = match solo (45 s, partis punis, vainqueur jamais puni). Tests demandés + passage depuis la base installée (78c2da3) sans perte.
### Fait
classe_match.points_bots, classe_seul(), etat_de (points, points_bots, file d'abord), trancher/appliquer/clore/rendre (seul effectif) ; en plus : une nouvelle recherche marque « sorti » des parties déjà rendues (sinon le match l'attendait 45 min). classe-tests-seul.sql (S1 à S6) et outils/classe-passage.mjs : 162 contrôles + passage OK. Client et faux serveur alignés.

## 2026-12-25 — Succès du début de jeu : proposition (PC, Équilibreur)
**Prompt optimisé** — Rôle : équilibreur. Objectif : des succès gagnés une seule fois pour qu'un nouveau joueur remplace ses 6 pièces de départ en 3 à 5 parties, sans accélérer la suite. Critères : faisable en finissant 5e à 8e, pas d'ami, pas de légendaire, comparaison avec des boîtes simples, effet sur les joueurs actuels.
**Fait** : `docs/SUCCES.md` (16 succès, 4 paliers, pièce au choix) et `tests/equilibrage/succes.mjs`. Débutant après 3 parties : 6 emplacements sur 6 (3 aujourd'hui). Aucun code du jeu.

## 2026-12-25 — Succès : seulement des boîtes (PC, Équilibreur)
**Prompt optimisé** — Rôle : équilibreur. Objectif : chaque succès donne des boîtes mystère ordinaires (Louis : « on gagne que des boîtes »), sans tirage truqué ni garantie ; régler le nombre de boîtes pour environ 5 emplacements sur 6 vers la 5e partie. Critères : 3 dosages mesurés, part par emplacement, long terme lent, rétroactivité.
**Fait** : `docs/SUCCES.md` et `SUCCES` mis à jour. Conseillé : 1 boîte par succès (16) : débutant à 5,4 emplacements sur 6 après 5 parties (3,3 aujourd'hui). Aucun code du jeu.

## 2026-12-25 — Classé : parties entières jouées (Playwright), correctif « sorti », classé éteint par défaut (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur gameplay/réseau. Jouer de vraies parties classées entières (Playwright sans fenêtre, faux serveur local,
deux joueurs) : seul contre 7 bots, à deux jusqu'au bilan (les envois concordent-ils ?), hôte qui ferme, invité qui ferme après
son élimination ; vérifier __CLASSE_AVANT. Puis (chef) : nouveau classé éteint par défaut, allumé par ?classe=1 (gardé pour la
session), aucun appel classe_* sans lui. Main seulement, rien sur gh-pages, aucune écriture dans la vraie base.

### Fait
- Défaut trouvé en jouant : quand tous les humains sont éliminés, personne ne connaît la fin (que des bots) : aucun complément,
  et le serveur attendait jusqu'à l'annulation (45 min). Correctif : l'éliminé qui ne complètera plus se déclare « sorti »
  (classe_quitter, place gardée), redemandé au battement suivant si la demande s'est perdue ; « aucun » sans dernier n'est plus
  pris pour une annulation (attente, 50 min au plus). Faux serveur fidèle : il attend le complément d'un éliminé non sorti.
- match.js : en multijoueur, l'éliminé ne met plus les survivants 1ers (interrupteur __PLACES_FIN_AVANT).
- Classé éteint par défaut (?classe=1, sessionStorage tc2-classe-1) ; contrôle : sans lui, ni recherche ni faux serveur créé.
- outils/classe-partie-auto.mjs (pilote Playwright, traces [classe] avec __CLASSE_TRACES).

## 2026-12-25 — Tutoriel déjà fait jamais redemandé (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur comptes/sauvegarde. Louis se voit redemander le tutoriel déjà fait (« ça va très vite saouler les joueurs »).
Quand une copie en remplace une autre, garder tutoFait d'un côté ou de l'autre (jamais entre deux comptes) ; récompense une fois
par compte ; tutoriel fermé après le 1er duel = fait ; jeu vierge : « Déjà joué ? Se connecter ». Commit à part sur la version du site.

### Fait
57aee7b puis d2e5509 (corrections du chef : double encodage dans garderIci, tutoDuel1 ; garde-fou d'envoi) ; tests/comptes-tutoriel.mjs
7/7 et 14 essais joués. Publié par le chef (ec4d3b9).

## 2026-12-25 — Entre amis : plus de pseudo à saisir (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur interface/réseau. Retirer le champ « Ton pseudo » d'Entre amis : connecté, le pseudo du compte ; sans compte,
« Joueur » + 4 chiffres gardés sur l'appareil, lien « Créer un compte » ; nom reçu limité à 20 caractères. FR/EN, 375×812.

### Fait
bf9f199 (publié par le chef, e296a6a) ; vrais clics à deux onglets FR 12/12, EN 10/10.

## 2026-12-25 — Succès du début de jeu (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur gameplay/interface. Coder les 16 succès de docs/SUCCES.md (dosage A : 1 boîte chacun) : mêmes événements que
les missions (tutoriel exclu), compteurs à vie, réclamés une seule fois, suivis à la connexion d'un joueur sans compte sans
jamais donner deux fois la même boîte ; rétroactifs calmes ; onglet Succès, ligne au bilan, plaque de l'accueil, « Ouvrir ».
Branche « succes » sur la version du site, sans le classé.

### Fait
871145e (branche succes) : src/data/succes.js, src/succes.js, tests/succes.mjs 13/13 ; partie complète jouée PC et téléphone.

## 2026-12-25 — Classé : un humain qui gagne (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur réseau. Jouer, avec le pilote et le faux serveur, les cas où un humain gagne : seul (8 places, +40) ;
à deux avec Bob éliminé tôt puis parti ; à deux avec Bob qui regarde jusqu'au bout (envois complets concordants).
Réglage dans le pilote seulement, aucun classement injecté, rien dans le jeu.

### Fait
outils/classe-partie-auto.mjs : scénarios gagne-seul, gagne-parti, gagne-regarde (vies réglées sur la page de l'hôte).
Les 3 passent : 8 places envoyées, 1re +40 « VICTOIRE », envois identiques. Un essai bloqué (deux écritures au même
instant dans le faux serveur), le suivant tranché en 9 s.

## 2026-12-25 — Mot de passe : afficher / masquer (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur interface. Bouton afficher / masquer dans #compteMdp (inscription et connexion) : 44 px, FR/EN,
étiquette lecteur d'écran, remis en masqué à la fermeture et à l'envoi, enregistrement par le navigateur intact, pas
d'envoi du formulaire ni de perte du curseur. Branche voir-mdp sur la version du site.

### Fait
6e0819f (branche voir-mdp) ; tests/voir-mdp.mjs 28/28 (souris PC, doigt téléphone, anglais).

## 2026-12-25 — Classé : cause de la partie non tranchée, listes réelles contre classe.sql (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur réseau. Trouver pourquoi deux envois complets identiques n'ont pas tranché la partie (faux serveur) ;
rejouer les listes de places des parties jouées contre le vrai classe.sql (PGlite), dans l'ordre réel des appels, et les
ajouter aux contrôles. Corriger le faux serveur s'il ment ; prévenir avant de toucher classe.sql.

### Fait
Cause : faux serveur seulement (deux onglets écrivaient localStorage en même temps : 20 joueurs perdus sur 80 dans un essai
fait exprès). Corrigé : verrou du navigateur + base dans IndexedDB (80/80), __FACTICE_CLASSE_SANS_VERROU. classe-tests.sql
section 7 (5 listes réelles) : tout tranché tout de suite ; 169 contrôles. classe.sql inchangé.

## 2026-12-25 — Mot aux développeurs (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur comptes/interface. docs/supabase/messages.sql (table message_dev, fonction envoyer_message : connectés,
5 à 1 000 caractères, 3 par jour, search_path fixé, illisible depuis le jeu) + tests PGlite ; bouton dans les Réglages
(compteur, Envoyer, merci, texte gardé, sans compte → créer un compte, 44 px, FR/EN, clavier du téléphone), caché par une
constante éteinte ; service factice. Branche mot-dev sur la version du site ; correction du test « bannière » à part.

### Fait
c32359f et 74e0e0a (branche mot-dev) : messages-tests 27/27, tests/mot-dev.mjs 23/23, succes 13/13.

## 2026-12-25 — Classé : le joueur resté seul garde sa place annoncée (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur base de données. Dans classe_trancher, quand un humain resté est seul à attester sa place, appliquer sa
place annoncée au barème normal (comme en solo) tant qu'elle ne contredit aucun envoi ; retirer la borne et le 0 point
sans témoin ; garder contesté, partis, 3 min, plafond. Adapter les contrôles (avant / après), ajouter 3 humains (gagne / 3e),
faux serveur, passage depuis 78c2da3. Écrire la conséquence (tricheur resté seul) et dire ce que la base garde pour vérifier.

### Fait
classe.sql (dernière boucle de classe_trancher, commentaires) ; contrôles 6h, 6i, M4, B1 à B4, S1e, 7c, P4, P5 adaptés ;
7f, 7g, 7h ajoutés ; 172 contrôles et le passage passent.

## 2026-12-25 — Classé : colonnes points_seul et parties_seul (PC, Développeur)

### 🎯 Prompt optimisé
Rôle : développeur base de données. Ajouter à classe_rang points_seul (points réellement appliqués, plancher et plafond
compris) et parties_seul, mis à jour par classe_appliquer quand la place ne repose que sur l'envoi du joueur (solo compris) ;
rejouable, compatible avec 78c2da3 (0 au départ), lisible par le joueur seul. Contrôles : solo, 7c, 7f, à plusieurs, passage.

### Fait
classe.sql (2 colonnes, classe_appliquer, marque posée par classe_trancher) ; contrôles 7a bis, 7b bis, 7c bis, 7f bis, 7i
(plancher), 7j (plafond), 7k (illisible), passage P1 bis et P6 ; 179 contrôles et le passage passent.

## 2026-12-25 — mélange des gobelins par étape (PC)

**Prompt optimisé** : Rôle : équilibreur. Louis ne voit jamais le piégeur et trouve les gobelins toujours pareils. Mesurer qui atteint les étapes 2 à 6, comparer 2 ou 3 mélanges (nouveauté dès l'étape 2, piégeur à la 3 ou 4), argent et gobelins écrasés avant et après, sans toucher à la table POINT ; en conseiller un, avec interrupteur ; aucun code du jeu.

**Fait** : `docs/MELANGE-GOBELINS.md` (3 variantes, vraie physique + parties simulées). Conseil : variante A (coureurs à l'étape 2, un piégeur à la 3), or des étapes 2 à 5 stable (0 à −2 %), primes inchangées. Le modèle d'argent des bots est à recaler en même temps. Rien d'appliqué.

## 2026-12-25 — le Laser est-il trop faible ? (PC)

**Prompt optimisé** : Rôle : équilibreur. Louis croit que le Laser ne marche plus. Mesurer en vraie physique, à points égaux (5, 10, 20), Laser, Feu, Arc, Lames et Toile : gobelins écrasés et duels gagnés ; dire si POINT.laser est juste ; proposer un changement par la table POINT en regardant les autres stats. Ne rien changer au jeu.

**Fait** : `docs/LASER.md`. Le Laser marche, mais n'écrase aucun gobelin de plus jusqu'à 20 points et gagne 63 % des duels à 10 points. Proposition : POINT.laser 0,0685 → 0,274, avec le modèle de duel des bots recalé. Arc bien trop fort (signalé). Rien d'appliqué.

## 2026-12-25 — gobelins : deux petits décalages (PC)

**Prompt optimisé** : Rôle : équilibreur. Louis veut les espèces « peut-être un tout petit peu plus tôt. À voir ». Comparer avec aujourd'hui : A, tout une étape plus tôt ; B, pareil avec quelques piégeurs dès l'étape 4. Qui voit quoi, argent, difficulté, plus petite correction de prime si besoin ; une recommandation simple ; rien d'appliqué.

**Fait** : 2e partie de `docs/MELANGE-GOBELINS.md`. Conseil : B (piégeur vu par 66 / 85 / 91 % au lieu de 21 / 63 / 75 %), or −1 à −3 %, aucune prime à corriger. Rien d'appliqué.

## 2026-12-25 — Classé : quitter = place parmi les toupies encore en vie, côté jeu (PC)
**Prompt optimisé** — Rôle : développeur (Supabase + JS). Objectif : finir la règle décidée par Louis : celui qui quitte une partie classée finit à la place du nombre de toupies encore en vie (bots compris), barème normal ; le jeu envoie sa liste d'éliminés à chaque battement et prévient avant de quitter (« Si tu quittes maintenant, tu finis 3e (+20 points). »). Faux serveur aligné, cas nommés contrôlés dans PGlite, passage depuis 78c2da3. Masqué (?classe=1), rien dans la vraie base.
**Fait** — src/classe.js (listes envoyées, siJePars, majDepart, interrupteur __CLASSE_DEPART_AVANT), src/main.js (avertissement), faux serveur (src/classeFactice.js, tests/classe-depart-factice.mjs 17/17), docs/supabase/classe-tests-depart.sql (D1 à D12) : 216 contrôles PGlite ok, passage depuis 78c2da3 ok. Tableau : il reste N toupies → Ne, points −40 −30 −20 −10 +10 +20 +30 (N = 8 → 2).

## 2026-12-25 — Classé : une boîte mystère par rang atteint, une seule fois (PC)
**Prompt optimisé** — Rôle : développeur (Supabase + JS). Objectif : en classé en ligne, donner une boîte mystère à chaque rang atteint (Bois à Maître de la Toupie, 7 au plus), une seule fois par rang : le serveur garde le meilleur total (classe_rang.meilleur, ne redescend jamais) ; la sauvegarde garde la liste des rangs récompensés, fusionnée entre deux sauvegardes ; bilan : changement de rang animé puis la boîte ; tableau des rangs (seuils, rang actuel, boîtes reçues ou à venir). Match joué en entier avec le faux serveur (PC et téléphone), avertissement de départ vérifié. Masqué (?classe=1), rien dans la vraie base.
**Fait** — classe.sql (colonne meilleur + reprise des points actuels, mon_meilleur rendu), classe-tests-depart.sql D13, passage P1 ter ; faux serveur (meilleur) ; progression.js boitesDeRang / fusionBoitesRang (interrupteur __BOITES_RANG_AVANT) ; classe.js, main.js, ui.js (panneauRangs), comptes.js (fusion au choix d'une sauvegarde) ; tests/boites-rang.mjs 14/14 ; scénario boites-depart du pilote de parties.

## 2026-12-25 — Classé : une boîte de rang jamais perdue au rechargement (PC)
**Prompt optimisé** — Rôle : développeur. Trouver pourquoi une boîte de rang a disparu après rechargement (faux compte seul ou aussi vrai compte), corriger, et contrôler : rechargement immédiat, deuxième appareil plus ancien, coupure de réseau, boîte ouverte puis rechargement (jamais redonnée). Masqué, rien dans la vraie base.
**Fait** — Écart de l'essai : deux faux comptes dans un même navigateur (artefact du test). Vraie perte trouvée (vrai compte aussi) : en conflit, « garder cet appareil » notait le rang sans la boîte. fusionBoitesRang ajoute la boîte (interrupteur __FUSION_RANG_SANS_BOITE). tests/boites-rang-recharge.mjs 17/17 (14/17 avec l'ancien code).

## 2026-12-25 — Classé : classement (ladder) dans l'onglet classé (PC)
**Prompt optimisé** — Rôle : développeur (Supabase + interface). Objectif : les 100 meilleurs joueurs du classé en ligne par points (place, pseudo, rang et icône, points), ma ligne en évidence, ma place en bas hors des 100 ; seuls les vrais comptes avec au moins un match compté ; ex aequo à la même place, ordre stable ; fonction serveur pour connectés seulement, sans identifiant ni e-mail, index et limite 100 ; cas vide, pas classé, hors ligne, pseudo long ; français et anglais ; contrôles PGlite, faux serveur, images téléphone et PC. Toujours masqué (?classe=1), rien dans la vraie base.
**Fait** : classe_ladder + index dans classe.sql, 19 contrôles PGlite (classe-tests-ladder.sql, aussi sur la base migrée depuis 78c2da3), faux serveur (compteur de matchs + classe_ladder), bouton 🏅 sur l'accueil en classée et lien « Classement ▸ », panneau du classement, textes anglais (+ noms des rangs), pseudos jamais traduits ; tests/ladder.mjs 21/21.

## 2026-12-25 — Classé : retouches du classement (PC)
**Prompt optimisé** — Rôle : développeur interface. Objectif (chef de projet) : sur PC, nom du rang en entier (« Maître de la Toupie » était coupé) ; titre « Meilleurs joueurs » (anglais « Top players »). Rien d'autre.
**Fait** : colonne du rang élargie, panneau 540 px au plus, titre changé ; tests/ladder.mjs 23/23 (contrôle « rang en entier sur PC » ajouté).

## 2026-12-25 — Classé : version finale installée dans la vraie base (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, installe ». Objectif : installer la version finale de `docs/supabase/classe.sql` dans la base Supabase du jeu, sans toucher aux comptes, sauvegardes ni achats ; comparer la base avant et après ; le classé reste masqué.
**Fait** — Mise à jour répétée d'abord sur une base locale (ancienne version + mise à jour = version finale), puis installée (`classe_depart_ladder_25_12`). Contrôlé dans la vraie base : 23 fonctions, colonnes, index et droits conformes, 4 comptes, 0 match, 6 fonctions hors classé inchangées. Pas encore joué sur la vraie base.

## 2026-12-25 — Caméra des duels B : validée par Louis (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, oui, pour la caméra, tu peux lancer, c'est parfait ». Objectif : faire mettre sur toupieroyale.fr la version essayée (`59bacb4`), sans rien y ajouter, puis contrôler le site.
**Fait** — Demande transmise à la session de mise en ligne ; contrôle du site à faire à son retour.

## 2026-12-25 — Caméra des duels B : suspendue, images de la Cuve (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : « stop… j'ai pas vu pour la cuve, peux-tu m'envoyer un screen écran d'un combat dans la cuve ». Objectif : arrêter la mise en ligne et lui montrer un duel dans la Cuve avec la caméra B, sur PC et téléphone.
**Fait** — Mise en ligne arrêtée avant publication (toupieroyale.fr est resté à `a03da34`, contrôlé). Un duel joué sur PC et un en format téléphone avec le code de `59bacb4`, 8 images envoyées. En attente de son oui.

## 2026-12-25 — Caméra des duels : retour à la version fixe (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : « je préfère la caméra fixe que la caméra qui tourne… on retourne sur la caméra fixe, donc l'option A » ; il ne comprend pas les réglages A et B du Tourbillon. Objectif : remettre la version A (sans rotation) par défaut, lui montrer la Cuve avec elle, et réexpliquer le Tourbillon simplement.
**Fait** — Changement confié à l'Artiste ; 8 images de la Cuve en caméra fixe envoyées (orientation mesurée : 0° pendant tout le duel) ; Tourbillon réexpliqué. Rien de publié.

## 2026-12-25 — Caméra fixe : accord de mise en ligne ; Tourbillon : A et B refusés (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : « oui caméra fixe tu peux mettre en ligne » ; pour les deux réglages du Tourbillon : « ni l'un ni l'autre, ». Objectif : publier la caméra fixe, et elle seule, une fois contrôlée ; ne rien changer au Tourbillon.
**Fait** — Accord et refus notés. Caméra : derniers contrôles en cours, rien de publié. Tourbillon : inchangé, raison de Louis attendue.

## 2026-12-25 — Tourbillon plus fort sur les gobelins ; caméra fixe en ligne ; achats à venir (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : 1. Tourbillon : « qu'il attire un tout petit peu plus fort, mais pas plus loin », rien ne change en duel. 2. Caméra fixe : « c'est parfait, tu peux le mettre en ligne ». 3. Quand tout est fini : calculer le prix et le contenu d'un pass de combat de 30 jours (boosts sur les missions journalières, saisonnières et mensuelles), un lot de 1 pièce à 1 € et un lot de 5 pièces à 4 €.
**Fait** — 1. confié à l'Équilibreur, mesures en cours. 2. `55324d3` contrôlé (82 duels, aucune toupie hors écran), publication demandée. 3. noté dans ETAT, à traiter après.

## 2026-12-25 — Compteur anonyme de joueurs : accord de mise en ligne (PC)
**Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, tu peux mettre le compteur en ligne. » Compter chaque jour les joueurs et les parties, même sans compte, en totaux anonymes, sans rien changer à l'écran ni à la sauvegarde du jeu.
**Fait** — confié au Développeur (branche `compteur-joueurs`), à contrôler puis à publier après la caméra fixe.

## 2026-12-26 — Bouton Discord dans le jeu (relayé par la session en ligne)
**Prompt optimisé** — Rôle : chef de projet. Louis : « Le lien, il faut qu'il soit accessible aussi sur le site. Qu'il y ait un petit bouton « Rejoins-nous sur Discord », etc. » Petit bouton à l'accueil et dans les Réglages, français et anglais, nouvel onglet, sans cacher la toupie, PC et téléphone.
**Fait** — invitation vérifiée (notre serveur, sans expiration) ; bouton confié à l'Artiste (`bouton-discord`) ; docs/DISCORD.md mis à jour.

## 2026-12-26 — Caméra fixe des duels en ligne (PC)
**Prompt optimisé** — Rôle : chef de projet. Contrôler le site officiel après la publication de la caméra fixe demandée par Louis.
**Fait** — `1667237` en ligne : fichiers du site identiques au commit, un duel dans la Cuve joué sur le vrai site en format PC et téléphone, aucune image hors écran, aucune erreur. Pas essayé sur un vrai téléphone.

## 2026-12-26 — Tourbillon, compteur et bouton Discord : mise en ligne (PC)
**Prompt optimisé** — Rôle : chef de projet. Mettre en ligne le Tourbillon qui attire les gobelins 20 % plus fort (Louis : « Oui, en ligne »), avec le compteur et le bouton Discord déjà autorisés.
**Fait** — Code relu, fusions simulées, publication confiée à la session en ligne. Site à recontrôler ensuite. Mesures de l’Équilibreur : argent du spécialiste 671 → 729 💰, place 6,4 → 6,2, duels identiques.

## 2026-12-26 — Achats intégrés : pass de combat et lots (PC)
**Prompt optimisé** : chef de projet ; calculer, à partir des vraies récompenses des missions, le prix d'un pass de combat de 30 jours qui les booste et ce qu'il donne au joueur ; ajouter un lot de 1 pièce à 1,00 € et un lot de 5 pièces à 4,00 €. Rien à coder avant l'accord de Louis.
**Fait** : calcul dans docs/ACHATS-INTEGRES.md. Proposé : récompenses doublées à 4,99 € (≈ 58 pièces de plus pour qui finit tout, ≈ 33 pour un joueur régulier). En attente de Louis.

## 2026-12-26 — Pass de combat validé (PC)
**Prompt optimisé** : chef de projet ; noter l'accord de Louis (« Oui, 4,99 € et doublé ») et faire préparer le pass de 30 jours dans le jeu, caché et sans paiement, par le Développeur.
**Fait** : décision notée dans docs/ACHATS-INTEGRES.md ; pass confié au Développeur. Aucune vente ouverte.

## 2026-12-26 — Lots de pièces : au hasard (PC)
**Prompt optimisé** : chef de projet ; noter le choix de Louis (« Au hasard ») pour les lots de 1 pièce (1,00 €) et 5 pièces (4,00 €), regarder les règles des boîtes payantes et faire préparer les lots, cachés et sans paiement.
**Fait** : choix et précautions notés dans docs/ACHATS-INTEGRES.md ; lots confiés au Développeur, à la suite du pass. Aucune vente ouverte.

## 2026-12-26 — Compteur et Tourbillon en ligne, pass contrôlé (PC)
**Prompt optimisé** : chef de projet ; vérifier sur toupieroyale.fr le compteur anonyme et le Tourbillon approuvés par Louis, et relire le pass de combat avant de le lui montrer.
**Fait** : `b7b92cd` en ligne et contrôlé aux tailles PC et téléphone, rien envoyé à la vraie base pendant les essais ; table du compteur encore vide. Pass relu, trois retouches d’affichage demandées.

## 2026-12-26 — Boutique 3D, boîtes épiques, nouvelles pièces (PC)
**Prompt optimisé** : après le pass et les boîtes en euros, une étape à la fois : 1. l’Artiste refait la boutique en vraie 3D animée, beaucoup plus jolie (Blender, Meshy si utile) ; 2. il refait les boîtes et leur ouverture, plus épique et vivante, toujours en plusieurs clics ; 3. recherche de nouvelles pièces avec leurs effets (propositions). PC et téléphone fluides, prix et chances inchangés.
**Fait** : demande notée ; maquette de la boutique confiée à l’Artiste, sans toucher aux fichiers du jeu tant que le Développeur y travaille.

## 2026-12-26 — Boutique : tout reprendre de zéro, très fluide (PC)
**Prompt optimisé** : chef de projet ; la boutique est refaite de zéro, avec la fluidité au même rang que la beauté : images par seconde stables, ouverture sans à-coup, caméra et clics doux et immédiats, enchaînement sans coupure avec l’ouverture des boîtes ; mesures avant/après sur PC et au format téléphone ; ancienne boutique gardée derrière un interrupteur.
**Fait** : précision transmise à l’Artiste, qui prépare la maquette.

## 2026-12-26 — Boîtes en euros contrôlées (PC)
**Prompt optimisé** : chef de projet ; relire et rejouer les boîtes à 1,00 € et 4,00 € du Développeur, vérifier les chances affichées et une ouverture complète, puis montrer le résultat à Louis.
**Fait** : `1179f62` bon, 0 erreur ; caché et sans paiement ; retouches et fusion demandées ; trois défauts d’affichage de l’ouverture notés pour l’étape des boîtes.

## 2026-12-26 — Pass de combat : version finale contrôlée (PC)
**Prompt optimisé** : chef de projet ; relire les retouches du pass et la fusion avec la version en ligne, rejouer les tests, signaler ce qui peut tromper un joueur.
**Fait** : `8c84b25` bon (tests des boîtes et ouverture complète au format téléphone rejoués, 0 erreur) ; badge « ×2 » trompeur à remplacer ; rien de publié.

## 2026-12-26 — Gobelin piégeur : piège vraiment attaché au dos (PC)
**Prompt optimisé** : artiste 3D ; refaire le gobelin piégeur pour que son piège soit posé contre son dos, avec des attaches visibles qui expliquent comment il tient ; quand il tombe en arrière, le piège touche le sol sans espace. Rien d'autre ne change (rose, taille, réglages).
**Fait** : cause trouvée (anneau ouvert placé derrière lui sans attache, dès le dessin de départ) ; confié à l'Artiste, juste après la maquette de la boutique ; dans Blender, sans crédits.

## 2026-12-26 — Missions : plus de « parties entre amis » (PC)
**Prompt optimisé** : développeur ; retirer la mission « Joue N parties entre amis » (semaine et mois), car on ne doit pas imposer d'avoir des amis pour finir ses missions ; ne changer aucune autre mission en cours. Expliquer à Louis « compte pour le bonus » et l'icône à côté.
**Fait** : confié au Développeur (branche `missions-sans-amis`) ; explication donnée ; nouveau texte proposé à Louis, en attente de son avis.

## 2026-12-26 — Boutique 3D et gobelin montrés, nouvelles boîtes lancées (PC)
**Prompt optimisé** : chef de projet ; contrôler et montrer à Louis la boutique 3D et le gobelin piégeur, puis faire refaire les boîtes et leur ouverture : plus épique, plus vivante, toujours en plusieurs clics, fluide.
**Fait** : images et vidéos vues puis envoyées à Louis ; boîtes et ouverture confiées à l’Artiste (maquette, sans crédits, tirage inchangé). Rien de publié.

## 2026-12-26 — Gobelin piégeur en ligne (PC)
**Prompt optimisé** : chef de projet ; publier le nouveau gobelin piégeur (« Oui, en ligne »), sans la boutique ni le pass, après une vraie manche de contrôle.
**Fait** : `7d44ca9` sur le lien d’essai, essai PC et format téléphone sans erreur ; puis en ligne sur toupieroyale.fr.

## 2026-12-26 — Bouton de vue en jeu, vie des gobelins (PC)
**Prompt optimisé** : Développeur : ajouter en jeu un petit bouton qui passe de la vue du dessus à la vue suivie à tout moment, contre les joueurs et contre les gobelins. Confirmer si la vie des gobelins monte de façon linéaire.
**Fait** : bouton confié au Développeur (en cours). Vie des gobelins : +3 % par étape, donc pas linéaire ; Louis : « Laisse comme c'est actuellement. »

## 2026-12-26 — Récompenses trop généreuses (PC)
**Prompt optimisé** : Équilibreur : les succès et autres récompenses donnent trop de monnaie et de boîtes pour un jeu qui doit aussi vendre. Vérifier si les 4 500 écrous de Louis après une seule partie gagnée viennent d'un bug, recenser tous les cadeaux, proposer des cadeaux plus petits.
**Trouvé** : pas un bug du jeu. Notre essai du 23/12 (sortie du mode test) avait écrit 4 242 écrous dans la sauvegarde du navigateur de Claude, passée ensuite au compte de Louis. 4 242 + 80 (victoire) = 4 322, dont 4 050 dépensés en 45 boîtes. Les quatre autres comptes en ligne ont de 40 à 600 écrous. En revanche, 12 boîtes gratuites dès la première partie (départ 1, tutoriel 3, succès 8), c'est réel.
**Proposé, en attente de l'accord de Louis** : succès 10/20/30/40 écrous selon le palier (400 au total au lieu de 16 boîtes), tutoriel 1 boîte au lieu de 3, toutes les missions du jour 30 écrous au lieu d'une pièce. Rien n'est modifié.

## 2026-12-26 — récompenses selon l'effort (PC, chef de projet)
**Prompt optimisé** : *Rôle* : chef de projet, économie de jeu. Regarder comment d'autres jeux gratuits récompensent et vendent, puis ajuster les récompenses à l'effort fourni : peu pour ce qui est facile, plus pour ce qui est long ou difficile. Donner envie d'acheter sans dégoûter ni devenir « pay to win » ; un gros joueur gratuit doit pouvoir monter une belle toupie. Chiffres délégués par Louis. Aussi : finir tout ce qui est en cours et terminer chaque message par un topo ligne par ligne.
**Fait** : recherche, simulation des boîtes et des profils, chiffres fixés (docs/RECOMPENSES.md), Développeur chargé du code (branche `recompenses-effort`). Bouton de vue contrôlé, publié avec les récompenses.

## 2026-12-26 — tutoriel : garder les 3 boîtes (PC, chef de projet)
**Prompt optimisé** : dans le changement des récompenses, laisser le tutoriel à 3 boîtes comme aujourd'hui ; tout le reste des nouveaux chiffres est maintenu.
**Fait** : consigne transmise au Développeur avant publication, docs/RECOMPENSES.md corrigé. Publié avec les récompenses et le bouton de vue (`e8d5416`), lien d’essai et toupieroyale.fr contrôlés.

## 2026-12-26 — intégrer les achats dans le jeu (PC, chef de projet)
**Prompt optimisé** : *Rôle* : chef de projet. Après les récompenses et les nouvelles boîtes, préparer les vrais achats dans le jeu : pass de combat 30 jours à 4,99 €, boîte d'une pièce à 1 €, grosse boîte de 5 pièces à 4 €. Lister ce qui manque pour encaisser proprement (paiement, livraison sûre, règles des boîtes au hasard, statut), sans rien ouvrir à la vente sans l'accord de Louis.
**Fait** : ajouté à la suite des tâches ; statut d'entreprise demandé à Louis.

## 2026-12-26 — mettre la nouvelle boutique en ligne (PC, chef de projet)
**Prompt optimisé** : *Rôle* : chef de projet. Mettre la boutique 3D, ses boîtes et leur ouverture en plusieurs clics dans le vrai jeu, puis en ligne. Fluide sur PC et téléphone, tirages et prix inchangés, tutoriel intact, ancienne boutique derrière un interrupteur, achats en euros toujours cachés. Contrôle avant et après publication.
**Fait** : accord de Louis (« Oui, en ligne ») ; Développeur chargé du branchement (`boutique-en-jeu`), Artiste chargé des trois sons manquants. Publié le 26/12 : `b8ce8e0`, sons compris (« C'est bon, je vois les vidéos, continue et publie »).

## 2026-12-26 — fichiers envoyés toujours depuis D: (PC, chef de projet)
**Prompt optimisé** : tout ce que Louis doit ouvrir (vidéos, images) est rangé et envoyé depuis D:, jamais C:.
**Fait** : fichiers à montrer dans `apercus/<sujet>/` du projet ; consigne passée au Développeur et à l'Artiste.

## 2026-12-26 — quels papiers d'entreprise pour vendre dans le jeu (PC, chef de projet)
**Prompt optimisé** : *Rôle* : chef de projet. Louis a une micro-entreprise (vente en ligne, création de site) : dire ce qu'il faut vérifier avant d'encaisser dans le jeu, sans demander de document sensible.
**Fait** : trois renseignements demandés (code APE, libellé de l'activité, TVA) ; aucun numéro à envoyer. Rien n'est en vente.

## 2026-12-26 — préparer le paiement en mode test (PC, chef de projet)
**Prompt optimisé** : *Rôle* : chef de projet. Préparer les achats en euros (pass 4,99 €, boîtes 1 € et 4 €) avec de l'argent fictif : paiement, livraison et remboursement décidés par le serveur. Rien d'installé, rien en vente sans accord de Louis.
**Fait** : pass et boîtes adaptés à la boutique 3D (`pass-combat` `37d611f`), relus et testés, toujours cachés. Développeur chargé de préparer le code du paiement en local.

## 2026-12-26 — paiement d'essai relu et corrigé (PC, chef de projet)
**Prompt optimisé** : *Rôle* : chef de projet. Relire le paiement en mode test, faire corriger les défauts, rejouer les essais avant d'en parler comme prêt.
**Fait** : six défauts corrigés par le Développeur (`1ce9be3`), relus ; 98/98 et 74/74 rejoués. Rien d'installé ni en vente.

## 2026-12-26 — recherche de nouvelles pièces (PC, chef de projet)
**Prompt optimisé** : *Rôle* : équilibreur et concepteur. Proposer de nouvelles pièces de toupie et leurs effets, mécaniquement crédibles, sans rien coder ni changer.
**Fait** : confié à l'Équilibreur ; propositions à montrer à Louis.

## 2026-12-26 — Idées de nouvelles pièces (PC)
**Prompt optimisé** : Équilibreur, relever les manques parmi les 95 pièces, chercher de l'inspiration, proposer 8 pièces au plus (bonus, malus, forme, risque, travail), sans rien coder.
**Fait** : `docs/IDEES-PIECES.md`, 8 idées sans stat nouvelle. Préférées : Ressort dynamo, Base soucoupe, Pointe retournable. Force non mesurée.

## 2026-12-26 — créer les 8 pièces, puis de nouvelles stats (PC)

**Prompt optimisé** : Chef de projet : faire créer les 8 pièces de `docs/IDEES-PIECES.md` (données, mesure, dessin 3D), les contrôler et les mettre en ligne sans changer les pièces existantes ; puis chercher de nouvelles stats et de nouveaux fonctionnements de jeu, à proposer à Louis avant de coder.

**Fait** : dossiers et branches créés depuis b8ce8e0, travail réparti entre l'Équilibreur et l'Artiste. Rien de publié à ce stade.

## 2026-12-26 — paiement d'essai : compte Stripe et installation (PC)

**Prompt optimisé** : Chef de projet : guider Louis écran par écran, en mots simples, pour créer son compte Stripe en mode test ; avec son accord, installer les tableaux et les deux programmes de paiement sur Supabase ; puis faire un faux achat et un faux remboursement, sans argent réel ni rien de visible pour les joueurs.

**Fait** : compte créé par Louis, tableaux et programmes installés, droits et refus vérifiés. Restent les deux codes secrets (collés par Louis), le webhook et le faux achat.

## 2026-12-26 — 8 pièces en ligne, deuxième code Stripe (PC)

**Prompt optimisé** : Chef de projet : vérifier que le deuxième code secret est enregistré ; publier les 8 nouvelles pièces et la correction du démarrage, puis les contrôler en ligne ; préparer le faux achat.

**Fait** : deuxième code enregistré ; `b5bab1f` publié et contrôlé ; copie d'essai du paiement prête sur le PC, non publique. Reste le faux achat, qui demande un compte joueur d'essai.

## 2026-12-26 — achats en euros : pas de remboursement (PC)

**Prompt optimisé** : Chef de projet : aucun remboursement des achats en euros ; le joueur doit être clairement prévenu avant de payer qu'il n'y a pas de retour en arrière, d'une façon valable selon la loi.

**Fait** : règle vérifiée (accord coché par le joueur + confirmation écrite) ; fenêtre d'avertissement confiée au Développeur, rien de publié ni d'installé.

## 2026-12-26 — faux achats en mode test (PC)

**Prompt optimisé** : Chef de projet : avec un compte joueur d'essai (mot de passe tapé par Louis), faire un faux achat complet en mode test Stripe et vérifier la livraison dans le jeu et dans la base.

**Fait** : boîte à 1 € et pass à 4,99 € payés avec la fausse carte, livrés et enregistrés ; pas de double livraison au rechargement. Avertissement « achat définitif » relu (`0e1ea21`), pas encore installé.

## 2026-12-26 — idées de nouvelles stats et de nouveaux fonctionnements (PC)

**Prompt optimisé** : Équilibreur : proposer par écrit 4 à 5 nouvelles stats et 3 à 4 nouveaux fonctionnements (règle, utilité, pièce, risque, travail), les classer et en recommander un ; rien à coder.

**Fait** : `docs/IDEES-STATS.md` complété (idées du 28/11 gardées) : 4 stats, 4 fonctionnements ; conseil : le Fléau d'abord. Chiffres non vérifiés.

## 2026-12-26 — accord « achat définitif » installé et essayé (PC)

**Prompt optimisé** : Chef de projet : installer dans la base du jeu, en mode test, l'accord « achat définitif » ; puis essayer une carte refusée et le gros carton à 4 €.

**Fait** : installé et contrôlé ; carte refusée = rien livré ; gros carton = 5 boîtes livrées une seule fois, accord daté enregistré. Rien n'est visible pour les joueurs.

## 2026-12-26 — deux nouvelles stats : Coup de pouce et Fléau (PC)

**Prompt optimisé** : Chef de projet : ajouter deux stats, une par une. 1) Coup de pouce : un geste relance la toupie, contre les gobelins et en duel ; plus de points = plus d'élan redonné, mais toujours moins fort que l'Élan. 2) Fléau : plus la toupie tourne vite, plus elle touche loin, sans être trop forte. 3) Ensuite, créer de nombreuses pièces qui portent ces stats.

**Fait** : règle du Coup de pouce écrite (`docs/notes-sessions/2026-12-26-coup-de-pouce.md`) et envoyée au Développeur ; Fléau puis pièces à suivre.

## 2026-12-26 — le Fléau devient les Lames déployables (PC)

**Prompt optimisé** : Chef de projet : remplacer l'idée du Fléau (boule et chaîne) par des lames qui se déploient d'autant plus que la toupie tourne vite.

**Fait** : décision notée dans `docs/IDEES-STATS.md` ; à coder après le Coup de pouce.

## 2026-12-26 — Lames déployables : portée seule, sans dégâts (PC)

**Prompt optimisé** : Chef de projet : la stat déplie seulement les lames, sans ajouter de dégâts ; trouver ensuite le bon prix pour l'équilibrer.

**Fait** : règle précisée dans `docs/IDEES-STATS.md` ; prix à mesurer par l'Équilibreur après le code.

## 2026-12-26 — e-mail de confirmation des achats (PC)

**Prompt optimisé** : Chef de projet : prévoir l'e-mail de confirmation de Stripe après chaque achat (accord de Louis, environ 2 centimes par pass).

**Fait** : décision notée dans `ETAT.md` ; réglage `PAIEMENT_FACTURE` = `oui` posé dans Supabase (mode test) ; achat d'essai et réception de l'e-mail non vérifiés.

## 2026-12-26 — neuf étapes demandées par Louis : découpage (PC)

**Prompt optimisé** : Chef de projet : traiter une par une, dans l'ordre : 1) Stripe fini et achats ouverts en ligne ; 2) Atelier plus clair (pièces équipées en évidence, petit panneau du montage toujours visible, bouton des stats toujours disponible en partie) ; 3) étincelles aux contacts entre toupies ; 4) vraie recherche de joueurs de 30 s en partie normale et classée ; 5) mode séparé « Entraînement contre des bots » ; 6) rang, victoires, défaites et place moyenne affichés en classé ; 7) Second souffle entre toupies, affiché dans la stat ; 8) toile d'araignée proportionnelle aux dégâts adverses et à notre poids, notre inertie, etc., tout linéaire, sans nouvelle stat ; 9) pièges des gobelins qui ralentissent sans arrêter net. Dire à Louis quand c'est fini.

**Fait** : liste posée ; chaque étape aura sa propre entrée.

## 2026-12-26 — étape 1 : finir Stripe et ouvrir les achats (PC)

**Prompt optimisé** : Développeur : préparer l'ouverture réelle des achats sur la branche `achats-ouverture` : boutique visible sans adresse spéciale quand la vente est ouverte, chances affichées, Belgique bloquée, carte seulement, pages légales à compléter ; un garde-fou empêche d'ouvrir tant qu'il manque une information. Chef de projet : guider Louis pour ce qu'il est seul à pouvoir faire (activation du compte Stripe, clés réelles).

**Fait** : version `b699611` publiée sur le lien d'essai, achats prêts mais FERMÉS (`PAIEMENT_ACTIF = false`) ; aucun prix en euros visible des joueurs (contrôlé). Serveur 136/136, base 80/80, jeu PC et téléphone 0 erreur. `paiement-creer` version 7 installée sur Supabase en mode essai : page Stripe d'essai ouverte (carte seulement, rappel « achat définitif »). Ouverture réelle : attend l'activation du compte Stripe par Louis, les clés réelles et les 17 informations légales.

## 2026-12-26 — étape 7 : Second souffle, ne rien toucher (PC)
**Prompt optimisé** : Second souffle marche déjà entre toupies et sa description le dit : Louis demande de ne RIEN y changer (ni calcul, ni affichage).
**Fait** : étape retirée de la liste, aucun code modifié.

## 2026-12-26 — étape 2 : Atelier plus clair et stats toujours disponibles (PC)

**Prompt optimisé** : Développeur : dans l'Atelier, mettre en évidence les pièces équipées, ajouter un petit panneau « Montage » toujours visible avec toutes les pièces équipées, montrer plus de pièces sans défiler ; en partie, rendre le bouton des stats touchable dans toutes les phases (boutique, choix, duel, pause). PC et téléphone, sans toucher aux stats ni aux prix.

**Fait** : pièce équipée marquée, panneau « Montage » toujours visible, bouton 📊 touchable pendant toute la partie. Commit `e885e3a` (balise `cde717f7`), EN LIGNE sur le lien d’essai, contrôlé PC et format téléphone : 7 pièces au montage, 0 nom coupé, 0 prix en euros, 0 erreur. Envoyé à la session en ligne pour toupieroyale.fr. Non vérifié : le bouton 📊 en mêlée.

## 2026-12-26 — Stripe : dossier réel envoyé (PC)

**Prompt optimisé** : Chef de projet : guider Louis page par page dans l’activation de son compte Stripe, remplir seulement ce qui n’est pas personnel, refuser les options payantes, puis contrôler l’état du compte et le site officiel.

**Fait** : dossier envoyé par Louis, compte réel ACTIF (paiements et virements, aucune tâche en attente). toupieroyale.fr contrôlé : version `b699611`, aucun prix en euros visible. Restent : clés réelles, pages légales, e-mail de contact, médiateur.

## 2026-12-26 — adresse de contact et pages légales (PC)

**Prompt optimisé** : Chef de projet : créer contact@toupieroyale.fr (renvoi gratuit vers le Gmail de Louis), la mettre dans les pages légales, puis remplir ce qui peut l’être avec des sources officielles.

**Fait** : l’adresse existait déjà et est active, rien créé. `439b1b1` (`achats-ouverture`) : adresse, lieu des serveurs, durée de conservation et téléphone de l’hébergeur remplis ; 9 trous restants. Tarif du médiateur CM2C lu sur son site.

## 2026-12-26 — adhésion au médiateur CM2C (PC)

**Prompt optimisé** : Chef de projet : ouvrir le formulaire d’adhésion de CM2C dans le Chrome de Louis, régler les deux listes (effectif, secteur), donner d’avance la liste complète de ce qu’il doit taper ; les données, le mot de passe, l’acceptation et le paiement restent à lui.

**Fait** : formulaire ouvert, « jusqu’à 10 salariés » et « B01 Vente en ligne » choisis, prix lu : 48 € HT pour 3 ans. En attente : Louis remplit, accepte et paie.

## 2026-12-26 — étape 3 : étincelles entre toupies (PC)

**Prompt optimisé** : Développeur : à chaque contact entre deux toupies, donné ou reçu, montrer de vraies petites étincelles qui partent du point de contact, plus fortes selon le choc, sans cacher le combat. Duel, duel entre amis et mêlée ; léger ; dégâts et synchronisation inchangés ; ancien rendu gardé.

**Fait** : cause trouvée : aucune étincelle quand c’est notre toupie qui prend le coup (src/match.js, `choc`). Brief envoyé au Développeur (branche `etincelles-toupies`) ; en cours.

## 2026-12-26 — Coup de pouce : réglage rendu (PC)

**Prompt optimisé** : Équilibreur : régler le Coup de pouce pour que chaque point compte, tout en restant moins fort que l’Élan.

**Fait** : `e0c3588` (branche `coup-de-pouce-equilibre`, non publié) : base 0,2, POINT 1,3. Contre les gobelins, le Pouce reste sous l’Élan à points égaux (4, 8 et 16 points, étapes 1, 4 et 7). À revoir avant publication : en duel, 4 à 8 points font un peu perdre contre une toupie sans points (42 et 46 % de victoires).

## 2026-12-26 — étape 4 : vraie recherche de joueurs (PC)

**Prompt optimisé** : Développeur : en classée ET en normale, « Jouer » cherche de vrais joueurs pendant 30 secondes et les réunit dans la même partie ; des bots complètent ensuite, sans jamais être présentés comme de vrais joueurs. Files séparées, SQL prouvé hors ligne, rien d’installé sur la vraie base sans l’accord de Louis.

**Fait** : cause trouvée : la recherche classée existe (`classe-site`) mais n’est pas dans la version en ligne ; la normale n’a pas de file. Brief écrit : docs/notes-sessions/2026-12-26-recherche-joueurs.md. Codage après l’étape 3. Aussi : CM2C payé (48,00 €), médiateur inscrit dans les pages légales ; Atelier contrôlé sur toupieroyale.fr.

## 2026-12-26 — notifications et marché noir, à faire après les étapes en cours (PC)

**Prompt optimisé** : Chef de projet : une fois les étapes en cours finies, (1) vérifier si le jeu installé sur téléphone peut envoyer des notifications et, si oui, les ajouter ; (2) créer un marché noir dans la boutique : pièces précises tirées au hasard chaque jour, communes à tous, achetables seulement en euros, prix calculés d’après la boîte à 1 € et la rareté (commune 0,65 à 0,80 €, légendaire 2,40 €).

**Fait** : faisabilité des notifications vérifiée (possible sur iPhone depuis iOS 16.4, jeu ajouté à l’écran d’accueil) ; grille de prix calculée : 0,70 / 1,10 / 1,60 / 2,40 €. Rien de codé. Aussi : contexte de Claude passé de 200 000 à 300 000.

## 2026-12-26 — étape 3 : étincelles entre toupies, publiées (PC)

**Prompt optimisé** : Chef de projet : contrôler la retouche des étincelles du Développeur (code, images, vrai duel PC et téléphone), la publier, puis lancer l’étape 4 (recherche de joueurs, 30 s).

**Fait** : `74e73b4` publié sur gh-pages (balise `45d6c503`). Duel d’essai PC et téléphone : chocs réels, 0 erreur. Non vu en image : couleurs du coup critique et du bouclier, plateau rose. Étape 4 envoyée au Développeur.

## 2026-12-26 — étape 4 : recherche de joueurs, contrôle avant installation (PC)

**Prompt optimisé** : Chef de projet : contrôler la vraie recherche de joueurs (30 s d’attente, normale et classée) livrée par le Développeur : code, SQL, tests, images ; puis demander à Louis l’accord d’installer la partie serveur sur la base du jeu avant de publier.

**Fait** : SQL et code relus ; tests serveur 140 ok, tests de recherche 27 + 17 ok ; serveur coupé rejoué (normale : partie contre des bots après 30 s ; classée : message clair). Deux parties complètes à deux navigateurs (normale et classée) : résultats et points de rang corrects, 0 erreur (vies abaissées par le banc pour finir plus vite ; serveur et relais simulés). Rien installé, rien publié. Étincelles contrôlées sur toupieroyale.fr (PC et taille téléphone, 0 erreur).

## 2026-12-26 — étape 4 : recherche de joueurs, installée et publiée (PC)

**Prompt optimisé** : Chef de projet : après le « Oui, installe » de Louis, installer la recherche de joueurs sur la base du jeu, contrôler, publier sur le lien d’essai, puis essayer avec deux navigateurs sur le vrai serveur.

**Fait** : base installée et contrôlée (10 fonctions identiques au fichier, tables fermées) ; `57b6405` sur gh-pages. Essai réel en partie normale : deux navigateurs se trouvent (2 / 8), attendent 30 s et entrent dans la même partie, complétée par 6 bots ; suivie 9 minutes : manches ensemble, deux duels l’un contre l’autre, 0 erreur (arrêtée avant l’écran des résultats, vu seulement avec un serveur simulé). En ligne sur toupieroyale.fr, contrôlée PC et téléphone. Non essayé pour de vrai : la partie classée (il faut deux comptes).

## 2026-12-26 — règles du Coup de pouce et des Lames déployables (PC)

**Prompt optimisé** : Chef de projet : préciser deux stats à venir. (1) Coup de pouce : utilisable quand on veut après le lancer ; direction du premier point (appui) au dernier point (relâchement), le dessin entre les deux ne compte pas ; son élan s’additionne à celui de la toupie (100 vers le haut + 100 vers la droite = départ à 45°). (2) Lames déployables : un diamètre proportionnel à la rotation restante, 100 % au lancer, plus avec un lancer parfait ; en tenir compte dans l’équilibrage et voir s’il faut réduire un peu le parfait.

**Fait** : règles écrites dans la consigne du Coup de pouce et la fiche des Lames, écarts avec le code actuel relevés (geste déclenché trop tôt, direction remplacée au lieu d’être additionnée). Codage à leur tour, après les pièges des gobelins ; réglages du Coup de pouce à refaire.

## 2026-12-26 — Mode « Contre des bots » (PC)
**Prompt optimisé** : développeur ; ajouter un mode à part « Contre des bots » (départ immédiat, sans file ni réseau) ; normale et classée restent en ligne.
**Fait** : branche `mode-bots` `556a7df`, contrôlée (27/27 et 17/17, captures PC et téléphone), publiée sur le lien d'essai et transmise pour toupieroyale.fr.

## 2026-12-26 — Finir les achats en euros (PC)
**Prompt optimisé** : chef de projet ; terminer l'ouverture des achats avec Louis, guidé en détail, liste complète et sans étape surprise ; ses informations ne vont jamais dans le dépôt public.
**Fait** : règles officielles vérifiées (bouton de commande, mentions obligatoires, objets non revendables), consigne `docs/notes-sessions/2026-12-26-ouverture-des-achats.md`, fichier d'informations local à remplir par Louis. Achats encore fermés.

## 2026-12-26 — Liaison réelle Stripe ↔ jeu (PC)
**Prompt optimisé** : chef de projet ; créer, avec l'accord de Louis (« Oui, crée-la »), la liaison entre le vrai compte Stripe et le jeu, sans jamais voir une clé.
**Fait** : liaison « toupie-royale » créée et active (6 événements, même version que l'essai). Branche `achats-prets` `60e8f92` relue et tests rejoués (136/136, 80/80, 27/27), captures vues. Vente toujours fermée.

## 2026-12-26 — Le bouton Discord cache un autre bouton (PC)
**Prompt optimisé** : développeur interface ; trouver le bouton caché par Discord à l'accueil et supprimer tout recouvrement, PC et téléphone, FR et EN.
**Fait** : mesuré sur 10 tailles d'écran : c'est 🏅 Classement, caché à 56 % sur téléphone en mode Classée. Correction confiée au Développeur (branche `accueil-croix`).

## 2026-12-26 — Une petite croix pour revenir à l'accueil (PC)
**Prompt optimisé** : développeur interface ; ajouter une petite croix de retour sur Missions et sur tous les écrans ouverts depuis l'accueil qui n'ont pas de sortie visible.
**Fait** : cause probable trouvée (le bouton « ← Menu » est masqué par un style, index.html:578). Confié au Développeur, même branche, après Discord.

## 2026-12-26 — Musique de l'accueil plus douce (PC)
**Prompt optimisé** : compositeur ; refaire un peu la musique de l'accueil, plus agréable et plus douce, sans changer les autres musiques.
**Fait** : confié à l'Artiste (branche `musique-accueil`), extraits avant / après à faire écouter à Louis.

## 2026-12-26 — Ouverture de la vente en euros (PC)
**Prompt optimisé** : chef de projet ; contrôler les informations légales de Louis, le guider pour coller les 2 vraies clés, régler le serveur, puis ouvrir la vente sur toupieroyale.fr.
**Fait** : informations complètes (jamais affichées), clés collées par Louis (accès Stripe sans opérations sensibles), `PAIEMENT_MODE_REEL` et adresse de retour réglés, branche `achats-ouverts` `c9e1030` contrôlée et envoyée à la session en ligne. Reste : un vrai achat de 1 €.

## 2026-12-26 — Revenir dans sa partie après une déconnexion (PC)
**Prompt optimisé** : chef de projet, puis Développeur ; chercher pourquoi l'ami de Louis a été coupé, puis permettre à un joueur déconnecté de revenir dans sa partie tant qu'elle n'est pas finie, avec sa toupie, ses pièces et son argent.
**Fait** : journaux du serveur lus (son téléphone a envoyé lui-même le départ ; cause exacte non prouvée), consigne `docs/notes-sessions/2026-12-26-retour-en-partie.md` envoyée au Développeur, après les croix.

## 2026-12-26 — Déconnexion : l'ami avait changé d'application (PC)
**Prompt optimisé** : chef de projet ; transmettre au Développeur le cas exact : jeu mis en arrière-plan quelques secondes sur Android, joueur sorti de la partie au retour.
**Fait** : consigne `retour-en-partie` complétée, ce cas devient le premier à reproduire et à corriger.

## 2026-12-26 — Contrôle des croix et du bouton Discord (PC)
**Prompt optimisé** : chef de projet ; vérifier que chaque écran a une croix qui ramène à l'accueil et que Discord ne cache plus aucun bouton, puis réunir avec la version de vente.
**Fait** : testé à 3 tailles (16 croix sur 16, 44 px, rien de recouvert, cachée en partie), Discord sans chevauchement à 10 tailles ; réuni dans `achats-ouverts` `5d8d6ec`, publié sur le lien d'essai. Atelier au téléphone : pas de croix (place insuffisante), retour par la barre du bas.

## 2026-12-26 — Traînée de feu à dégâts fixes, PRIORITAIRE (PC)
**Prompt optimisé** : Équilibreur ; dégâts de la Traînée de feu fixes (aucune amélioration ne les augmente), les améliorations allongent seulement la durée du feu au sol, deux passages au même endroit = deux fois les dégâts et rien de plus ; mesurer, corriger les textes, publier.
**Fait** : code lu (les dégâts montaient avec le Feu et les Lames, et un seul passage brûlait déjà plusieurs fois), consigne `docs/notes-sessions/2026-12-26-trainee-de-feu.md` envoyée à l'Équilibreur.

## 2026-12-26 — Combats entre joueurs plus fluides (PC)
**Prompt optimisé** : après la Traînée de feu, Développeur ; rendre les duels entre joueurs plus fluides avec un préchargement plus poussé (terrain, toupies, effets, sons) dès que l'adversaire est connu ; mesurer avant et après, sans changer le combat ni allonger l'attente.
**Fait** : préchargement actuel relu, consigne `docs/notes-sessions/2026-12-26-duels-fluides.md` ; à faire après le retour en partie. Correction du changement d'application (`be1fdd3`) relue.

## 2026-12-26 — Actualiser la version du jeu (PC)
**Prompt optimisé** : Développeur ; un bouton « Actualiser le jeu » et une actualisation automatique à la fin de chaque partie, sans rien perdre (récompenses, rang, sauvegarde, connexion) et jamais en pleine partie, aussi sur le jeu installé.
**Fait** : vérifié que rien ne détecte aujourd'hui une nouvelle version ; consigne `docs/notes-sessions/2026-12-26-actualisation-du-jeu.md` envoyée au Développeur, après le retour en partie et avant les duels fluides.

## 2026-12-26 — Coup de pouce en ligne, tutoriel et pièces (PC)
**Prompt optimisé** : mettre le Coup de pouce en ligne avec la règle précisée (premier → dernier point, élans additionnés) ; l'apprendre dans le tutoriel en le faisant faire ; créer de nouvelles pièces avec bonus ou malus de Coup de pouce.
**Fait** : vérifié qu'il n'est pas en ligne (ancienne règle, sur une branche à part) ; consigne `docs/notes-sessions/2026-12-26-coup-de-pouce-en-ligne.md` ; modèles 3D confiés à l'Artiste, règle et tutoriel au Développeur, équilibre à l'Équilibreur ensuite.

## 2026-12-26 — Ouverture de la vente (PC)
**Prompt optimisé** : ouvrir les achats en euros sur toupieroyale.fr et publier les pages légales, avec l'accord écrit de Louis ; contrôler le vrai site sans acheter ; prévenir Louis dès que c'est ouvert.
**Fait** : `5d8d6ec` publié par la session de mise en ligne ; contrôlé sur le vrai site (vente ouverte, prix 1,00 €, bouton « Commander avec obligation de paiement », 3 pages légales sans trou, PC et téléphone, 0 erreur). Reste : un achat réel.

## 2026-12-26 — Toile d'araignée et pièges moins forts (PC)
**Prompt optimisé** : Équilibreur ; toile proportionnelle aux dégâts de l'adversaire et réduite par notre poids et notre inertie, pièges qui ralentissent sans stopper, tout linéaire, sans nouvelle stat ; mesurer avant et après.
**Fait** : Traînée de feu contrôlée (`f1cf0bb`, mesures rejouées) et publiée sur le lien d'essai ; consigne `docs/notes-sessions/2026-12-26-toile-et-pieges.md` envoyée.

## 2026-12-26 — Feu proportionnel, Perte de vitesse, Coup de pouce en %, grande passe (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Reprendre les demandes envoyées par Louis dans la session de mise en ligne : la Traînée de feu brûle selon le poids, la rotation et les Lames de la toupie, et s'étale selon sa vitesse ; la Perte de vitesse atteint 0 % moins vite, au même prix ; le Coup de pouce est un % de l'élan, avec une valeur moyenne pour toute toupie ; puis une grande passe d'équilibrage. *Critères* : linéaire, réglé par la table POINT, mesuré en vraie physique, une étape à la fois.
**Fait** : consigne `docs/notes-sessions/2026-12-26-feu-perte-et-grande-passe.md`, envoyée à l'Équilibreur et au Développeur. Vente contrôlée : achat réel de 1 € enregistré et livré une fois. Musique d'accueil envoyée à Louis pour avis.

## 2026-12-26 — Musique d'accueil en ligne, toile et pièges moins forts (PC)
**Prompt optimisé** : *Rôle* : chef de projet. « Oui, mets-la en ligne » : publier la nouvelle musique d'accueil ; contrôler et publier la toile et les pièges livrés par l'Équilibreur. *Critères* : jeu lancé sur PC et téléphone, mesures rejouées, vente toujours ouverte.
**Fait** : `1fe8485` sur le lien d'essai (balise `355e4078`), demandé pour toupieroyale.fr ; mesures en vraie physique rejouées, 0 erreur. Duel en ligne non essayé.

## 2026-12-26 — Argent des gobelins arrêté à l'étape 6, Glisse beaucoup moins forte (PC)
**Prompt optimisé** : *Rôle* : chef de projet puis Équilibreur. Après des parties de Louis : l'argent s'emballe encore, donc l'argent donné par les gobelins n'augmente plus à partir de l'étape 6 (quand les dégâts passent à ×2) ; la Glisse écrase tous les gobelins, donc réduire fortement ce que vaut un point. *Critères* : prix inchangés, table POINT, mesures en vraie physique, dire si la règle suffit.
**Fait** : formule vérifiée et mesures faites (paliers ×2,55 à l'étape 6, ×2,81 à l'étape 9 ; Glisse : 0 % de perte dès 15 points) ; consigne `docs/notes-sessions/2026-12-26-argent-et-glisse.md`, prioritaire chez l'Équilibreur.

## 2026-12-27 — Feu, Perte de vitesse, argent, Glisse, retour en partie, actualisation : publiés (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Contrôler chaque étape livrée et la publier sans redemander (« met en ligne quand c'est bon »).
**Fait** : quatre fusions contrôlées et publiées. Réglage des gros gobelins proposé à Louis, non appliqué.

## 2026-12-27 — Combats entre joueurs plus fluides : publiés (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Contrôler le préchargement plus poussé des combats joueur contre joueur (gel à l'ouverture mesuré avant et après, PC et téléphone), puis publier si le gain est réel.
**Fait** : gain confirmé par une mesure rejouée, 0 erreur, publié. Le Coup de pouce attend la correction des gobelins traversés.

## 2026-12-27 — Coup de pouce et ses 8 pièces : publiés (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Contrôler le Coup de pouce (geste réel PC et téléphone, gobelins, duel, en ligne, mêlée, tutoriel, gobelins traversés), puis le publier.
**Fait** : élan ajouté mesuré à 30 % sans point et 130 % avec 20 points, un seul geste par lancer, 0 erreur ; publié.

## 2026-12-27 — Rang et statistiques en « Classée » : publiés (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Contrôler la zone affichée quand on choisit « Classée » (rang, points, % de victoires et de défaites, place moyenne, parties), PC et téléphone, avec et sans compte, puis publier.
**Fait** : 8 contrôles sur 8, un résultat arrivé page fermée compté une seule fois, 0 erreur ; publié.

## 2026-12-27 — Grande passe d'équilibrage : publiée (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Contrôler la grande passe demandée par Louis (stats comparées à points égaux, table `POINT` seulement, Feu ni inutile à 10 points ni trop fort à 20), puis publier.
**Fait** : 8 duels témoins refaits avant / après (Équilibre 10 points 88 → 55 %, Rebond 23 → 49 %, Inertie 20 points 77 → 44 %, Feu 59 → 46 % à 10 et 65 → 60 % à 20), jeu PC et téléphone sans erreur, 111 pièces ; publié.

## 2026-12-27 — Lames déployables : publiées (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Faire créer, régler et contrôler la stat « Lames déployables » de Louis : une portée proportionnelle à la rotation (100 % au lancer normal, 125 % au parfait, 50 % à mi-rotation), sans dégâts ajoutés, contre les gobelins et en duel.
**Fait** : règle, allure (sabres courbes) et force (0,25 cm par point) ; défaut de riposte trouvé et corrigé ; la pointe vue est à la vraie portée, PC et téléphone, 0 erreur ; publié.

## 2026-12-27 — 7 pièces des Lames déployables : publiées (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Faire créer des pièces qui portent la stat « Lames déployables » (demande de Louis : « plein de pièces qui auront ces stats à l'intérieur »), avec une forme qui explique le bonus et le malus, sans crédit Meshy ni changement des pièces existantes.
**Fait** : 7 pièces modélisées, branchées (boîtes, collection, atelier, français et anglais) ; portée vue = portée réelle, PC et format téléphone, 0 erreur ; 111 pièces d'avant inchangées ; publié.

## 2026-12-27 — Notifications sur téléphone : prêtes, à installer (PC)
**Prompt optimisé** : *Rôle* : chef de projet. Vérifier si le jeu installé sur un téléphone peut envoyer des notifications et, si oui, les préparer : sobres, au choix du joueur, sans casser l'actualisation du jeu.
**Fait** : possible sur Android et iPhone (iOS 16.4, jeu installé) ; un rappel par jour au plus, vers 18 h, si le joueur n'a pas ouvert le jeu ; défaut d'envoi trouvé à la relecture et corrigé ; essais simulés réussis. Rien d'installé : attend le oui de Louis et un essai sur un vrai téléphone.

## 2026-12-27 — Marché noir : contrôle, décor et réunion avec les notifications (PC)

**Prompt optimisé** : *Rôle* : chef de projet. Créer dans la boutique un marché noir : 4 pièces précises par jour, communes à tous les joueurs, vendues en euros selon leur rareté (0,70 / 1,10 / 1,60 / 2,40 €). Critères : prix et tirage décidés par le serveur, une pièce payée livrée une seule fois, fiche lisible sur PC et téléphone, boutique fluide.

**Fait** : relecture du SQL, du paiement et du jeu ; corrections (pièce contestée reprise, nom anglais, bonus et malus visibles, à-coup d'entrée 474 → 65 ms sur PC simulé) ; étal 3D de l'Artiste ; réunion avec les notifications (`3b115ee`), sept essais rejoués sans échec. Rien d'installé ni publié : attend le oui de Louis. Non vérifié : vrai Supabase, vrai paiement, vrai téléphone.

## 2026-12-27 — Installation du marché noir et des notifications, réponses sur l'équilibrage (PC)

**Prompt optimisé** : *Rôle* : chef de projet. Installer sur le serveur puis publier les notifications et le marché noir. Équilibrage : garder le lancer parfait à +25 % mais avec une zone verte plus fine et une Précision plus chère (on équilibre par le coût, pas en baissant l'effet) ; baisser l'argent des gros gobelins, qui doivent toujours donner plus que les normaux ; ne pas toucher à l'Engrenage double ni au Multi-lancer. Critères : achats existants intacts, droits du serveur fermés, jeu contrôlé sur PC et téléphone.

**Fait** : SQL, fonctions et envoi horaire installés, code déployé comparé au dépôt ; achat simulé puis annulé ; jeu publié (`677d8fd`, `fc85532e`). Engrenage double et Multi-lancer inchangés. Lancer parfait en cours chez l'Équilibreur, gros gobelins ensuite. Non vérifié : vrai achat d'une pièce, notification sur un vrai téléphone.

## 2026-12-27 — Lancer parfait : barre plus fine, Précision plus chère (PC)

**Prompt optimisé** : *Rôle* : chef de projet. *Objectif* : garder le lancer parfait à +25 %, affiner la zone verte et augmenter le prix de la Précision, sans affaiblir la stat. *Réussite* : à argent égal, miser sur la Précision gagne environ un duel sur deux ; tutoriel jouable ; publié sur les deux adresses.

**Fait** : zone 5 %, prix ×2, malus de pièces à moitié, bots alignés (Équilibreur, `022fcd6`). Relu, fusionné, testé (tutoriel complet PC 12/12 et téléphone 14/14, pièces, règles, aide), publié `9b4b8ae` / `d8ad35cf`. Non vérifié : partie jouée à la main, vraie adresse des joueurs. Gros gobelins en cours.

## 2026-12-27 — Gros gobelins moins payés, missions de parfaits, question sur le Coup de pouce (PC)

**Prompt optimisé** : *Rôle* : chef de projet. *Objectifs* : (1) publier la baisse d'argent des gros gobelins, toujours mieux payés qu'un normal ; (2) missions de lancers parfaits de 20 à 15 par semaine et de 80 à 60 par mois ; (3) vérifier que le Coup de pouce est un % de l'élan de base, sans profiter des améliorations d'Élan, et corriger sinon.

**Fait** : (1) et (2) relus, testés, publiés (`e93d0f6`, `e0a54a2e`) ; une récompense déjà prise ne se reprend pas. (3) Mesuré : le Coup de pouce suivait l'Élan (28 → 60 cm/s avec 10 points) ; correction confiée à l'Équilibreur (`pouce-elan-de-base`). Non vérifié : partie jouée à la main.

## 2026-12-27 — Beaucoup de nouvelles pièces, revoir les moins belles (PC)

**Prompt optimisé** : *Rôle* : chef de projet. *Objectif* : enrichir le jeu de nombreuses pièces, comme pour le Coup de pouce et les Lames déployables, et refaire les pièces pas assez belles. *Livrables* : état des lieux, pièces refaites, nouvelles pièces équilibrées et mécaniquement crédibles, publiées dès qu'elles sont prêtes.

**Fait** : 118 pièces photographiées et jugées ; 17 à revoir confiées à l'Artiste (surtout des âmes plates). Nouvelles pièces : après la correction du Coup de pouce, chez l'Équilibreur. Nouvelles stats Ricochet et Quilles proposées à Louis.

## 2026-12-27 — Nouvelle stat Amplification, Quilles refusée (PC)

**Prompt optimisé** : *Rôle* : chef de projet. *Objectif* : créer la stat Amplification : chaque bord touché charge un bonus de dégâts pour le coup suivant. *Contrainte* : l'équilibrer sur le pire cas, une toupie rapide qui garde sa vitesse et rebondit beaucoup. *Refus* : pas de Quilles, le Poids projette déjà et certaines toupies légères veulent être projetées.

**Fait** : décisions notées (docs/IDEES-STATS.md, ETAT.md). Réalisation chez l'Équilibreur, juste après la correction du Coup de pouce.

## 2026-12-27 — Topo d'hier, Diamètre et Lames déployables comparés, Second souffle (PC)

**Prompt optimisé** : Chef de projet : (1) vérifier que toutes les demandes du 26/12 sont faites ; comparer en centimètres 1 point de Diamètre et 1 point de Lames déployables ; confirmer que la Glisse a été réduite ; (2) faire le topo du Second souffle (règle, valeurs, avant et après la grande passe). Louis confirme des parties en ligne réussies à 3 téléphones.

**Fait** : mesuré dans la version en ligne. Diamètre +0,29 cm de chaque côté par point ; Lames déployables +0,25 cm au lancer, moins quand la toupie ralentit ; Glisse deux fois moins forte (0 % de perte à 30 points au lieu de 15). Second souffle : 10 points = +1,5 % de rotation au 1er gobelin, 3 % au total (avant : 2,3 % et 4,6 %). Coup de pouce sur l'élan de base fusionné (`c1f26bd`) ; stat Amplification confiée à l'Équilibreur.

## 2026-12-27 — Équilibrage : suivre l'Équilibreur, renforcer le Coup de pouce (PC)

**Prompt optimisé** : Chef de projet : garder le Second souffle à sa force actuelle, puisqu'il est mesuré équilibré ; renforcer le Coup de pouce comme l'Équilibreur le conseille. À l'avenir, appliquer ses réglages mesurés sans demander à Louis.

**Fait** : règle retenue ; renforcement confié à l'Équilibreur (`pouce-renforce`, à mesurer puis publier). Style des 4 premières pièces refaites validé par le chef de projet, planche montrée à Louis, 12 autres pièces lancées.

## 2026-12-27 — Rendre l'Équilibreur plus juste et plus puissant (PC)

**Prompt optimisé** : Chef de projet : chercher et mettre en place de meilleures méthodes de mesure pour l'Équilibreur, pour un jeu plus agréable. Contrainte : ne pas ajouter de lignes de calcul au jeu ; seuls les outils de mesure changent.

**Fait** : points faibles relevés (combinaisons de stats, pièces, fin de partie, niveau des joueurs, effets d'un réglage sur les autres stats) ; consigne d'un banc de mesure unique envoyée à l'Équilibreur (`banc-equilibre`), à vérifier sur des déséquilibres connus.

## 2026-12-27 — Marché noir : cases grisées à découvrir (PC)

**Prompt optimisé** : Développeur : dans le marché noir, cacher entièrement les 4 pièces du jour (aucun nom, rareté ni prix) derrière une case grise marquée « Découvrir », lisible sans survol et attirante. Au clic, une animation dévoile la pièce ; l'achat reste une étape à part. PC et téléphone.

**Fait** : consigne envoyée au Développeur (`marche-decouverte`), avec l'étal 3D à cacher aussi et la « pièce invisible » signalée par Louis à vérifier sur iPhone.

## 2026-12-27 — Pièce invisible au marché noir, boutique sur téléphone (PC)

**Prompt optimisé** : Développeur : (1) d'après la vidéo de l'iPhone de Louis, corriger les images du marché noir qui n'apparaissent qu'au toucher ; (2) sur téléphone, garder la boutique telle qu'elle est mais élargir l'angle de vue pour tout voir, et améliorer la qualité de l'image si possible, sans perdre en fluidité.

**Fait** : vidéo relue image par image : les images existent, l'iPhone ne les dessine pas avant le toucher (cause précise à confirmer). Deux étapes confiées au Développeur : `marche-decouverte`, puis `boutique-telephone`.

## 2026-12-27 — Tutoriel réduit à un seul combat (PC)

**Prompt optimisé** : Développeur : raccourcir le tutoriel, jugé trop long et démotivant : 3 manches contre les gobelins, un seul combat contre une toupie, puis un message « tu es prêt à jouer ». Garder les 3 boîtes offertes (décision du 26/12).

**Fait** : consigne envoyée au Développeur (`tuto-un-combat`), à faire entre le marché noir et la boutique sur téléphone. Le pouvoir et l'augmente, montrés après le 1er combat, sortent du tutoriel.

## 2026-12-27 — Heure de l'équilibrage, publication de cinq nouveautés (PC)

**Prompt optimisé** : Chef de projet : dire à quelle heure la grande passe d'équilibrage a été mise en ligne ; puis contrôler, réunir et publier les livraisons terminées.

**Fait** : grande passe envoyée le 27/12 à 5 h 03. Réunis dans `a17076a` (étiquette `699eb3b7`) : Coup de pouce renforcé (1 point = +12,8 %), tutoriel à un seul combat (1,5 min au lieu de 2,7), marché noir à découvrir, boutique plus large et plus nette sur téléphone, 16 pièces refaites. Non vérifié : vrai iPhone.

## 2026-12-27 — Tableau avant / après de l'équilibrage de la nuit (PC)

**Prompt optimisé** : Chef de projet : tableau avant / après de tout ce que l'Équilibreur a changé dans la nuit du 26 au 27/12, avec un code couleur vert (renforcé) et rouge (affaibli).

**Fait** : valeurs calculées avec `calculer()` à 10 points sur les versions `1fe8485` (26/12 23 h) et `a17076a` ; places tirées de docs/GRANDE-PASSE-27-12.md. 10 stats affaiblies, 2 renforcées, plus 2 stats affaiblies avant la passe (Perte de vitesse, Glisse).

## 2026-12-27 — Tableau en image et effet d'un point d'Élan (PC)

**Prompt optimisé** : Chef de projet : redonner le tableau avant / après de l'équilibrage, bien visible et en couleur ; dire de combien de % l'Élan monte par point ; vérifier les messages « non remis ».

**Fait** : image `apercus/equilibrage-nuit/tableau.png`. Élan mesuré avec `calculer()` : +11 % de la vitesse de base au lancer par point, en ligne droite (0,95 m/s de base).

## 2026-12-27 — L'Élan doit donner plus d'élan que le Coup de pouce (PC)

**Prompt optimisé** : Chef de projet : Louis trouve anormal qu'un point de Coup de pouce donne plus d'élan qu'un point d'Élan. Dire si c'est justifié, sinon le faire corriger.

**Fait** : pas justifié. Aujourd'hui +11 % par point pour l'Élan, +12,8 % pour le Coup de pouce, mieux placé chez les trois joueurs mesurés. Demandé à l'Équilibreur (branche `reglages-27-12`) : un point d'Élan donne nettement plus qu'un point de Coup de pouce, puis prix du Poids et des Lames. Pas encore appliqué.

## 2026-12-27 — Améliorations en valeurs fixes, plus aucune multiplication (PC)

**Prompt optimisé** : Chef de projet : dans tout le jeu, chaque amélioration ajoute une valeur fixe (Lames +X dégâts, Prime +X 💰 par gobelin, Diamètre +X cm, Rotation +50 tr/min à 1 000 comme à 10 000), jamais un % ni une multiplication. Relever ce qui multiplie, convertir, rééquilibrer, vérifier, publier.

**Fait** : relevé dans le code. Déjà fixes : Rotation, Élan, Diamètre, Poids, Lames, Coup de pouce. À convertir : argent, pertes en % de la rotation ou de la vitesse, feu, pouvoirs × Lames, critique, parfait, augmentes, Jumelle. Confié au Développeur (branche `valeurs-fixes`) ; prix du Poids et des Lames suspendus. Question posée à Louis sur la Tirelire.

## 2026-12-27 — Précision : c'est l'augmentation qui est fixe (PC)

**Prompt optimisé** : Chef de projet : une stat peut rester en %, mais chaque achat ajoute toujours le même pas (Tirelire 5, 7, 9, 11 et jamais 5, 7, 10, 14). Tout doit être linéaire. Vérifier chaque stat achat par achat et corriger celles qui ne le sont pas.

**Fait** : mesure de toutes les stats de 0 à 31 points (branche `valeurs-fixes`) : toutes droites sauf la Glisse. Consigne corrigée : Glisse en ligne droite, Endurance et Inertie additionnées, augmentes de prix et de PV remises en %. Argent, Feu, Arc, Laser et Toile restent en additions. Duel, critique ×2, lancer parfait 25 %, Jumelle et Tirelire inchangés.

## 2026-12-27 — Équilibrer avec des joueurs forts (PC)

**Prompt optimisé** : Chef de projet : juger tout l'équilibrage avec des joueurs forts, car ce sont eux qui exploitent les failles. Changer la règle de l'Équilibreur, ajouter à l'outil un joueur fort qui cherche les abus, refaire les réglages avec ce critère.

**Fait** : l'outil jugeait avec un joueur moyen ; consigne changée (référence = joueur fort, recherche automatique des 10 pires abus). `valeurs-fixes` `bc78534` contrôlée : 7 tests bons. `reglages-27-12` partira avec le rééquilibrage complet, pas avant.

## 2026-12-27 — Laser : les Lames comptent aussi en duel (PC)

**Prompt optimisé** : Chef de projet : en duel, les Lames renforcent le laser comme contre les gobelins. Changer la règle, la tester, mettre l'aide à jour, puis régler la force du laser avec le rééquilibrage.

**Fait** : écart trouvé dans le code (les éclairs comptaient les Lames dans les deux modes, le laser seulement contre les gobelins), accord de Louis. Confié au Développeur sur `valeurs-fixes` (ancien jeu : `__LASER_SANS_LAMES_DUEL`), Équilibreur prévenu.

## 2026-12-27 — Le Diamètre est une stat d'argent (PC)

**Prompt optimisé** : Chef de projet : juger le Diamètre comme Prime ou les gobelins dorés (plus de portée, donc plus d'argent), et comme un moyen de faire plus de contacts en duel avec une toupie offensive. Ne plus compter ses duels perdus comme un défaut.

**Fait** : règle transmise à l'Équilibreur. Mesures existantes (joueur fort, argent des gobelins à 10 / 20 / 30 points) : étape 6, Diamètre 15,4 / 26,9 / 30,2 contre Prime 16,5 / 20,6 / 24,8 ; étape 2, 11,2 / 13,5 / 15,1 contre 11,9 / 15,0 / 18,0. Contacts en duel : à mesurer.

## 2026-12-27 — Lien cadeau Instagram : Âme de flamme (PC, transmis par la session visibilité)

**Prompt optimisé** : Développeur : `toupieroyale.fr/?cadeau=insta` offre l'Âme de flamme une seule fois par joueur, avec ou sans compte, sans gêner le tutoriel, en français et en anglais. Branche à part, rien en ligne avant l'accord de Louis.

**Fait** : confié au Développeur, branche `cadeau-instagram` depuis la version en ligne.

## 2026-12-27 — Correction : cadeau Instagram au hasard (PC, transmis par la session visibilité)

**Prompt optimisé** : Développeur : le lien cadeau donne une pièce tirée au hasard, avec les chances des boîtes mystère, au lieu de l'Âme de flamme. Toujours une pièce, jamais retirée une seconde fois, sans compter comme une boîte ouverte.

**Fait** : consigne corrigée chez le Développeur.

## 2026-12-27 — Version finale : le cadeau Instagram est une boîte mystère (PC, transmis par la session visibilité)

**Prompt optimisé** : Développeur : le lien cadeau ajoute 1 boîte mystère normale, que le joueur ouvre lui-même (Louis : « On lui offre un carton, quoi. »). Annule l'Âme de flamme et la pièce au hasard.

**Fait** : consigne finale envoyée au Développeur ; même méthode que les boîtes de rang pour ne jamais perdre ni doubler la boîte.

## 2026-12-27 — Cadeau Instagram : usage unique et annonce dès l'arrivée (PC, transmis par la session visibilité)

**Prompt optimisé** : Développeur : un compte ne reçoit la boîte qu'une seule fois, même sur un autre appareil ou en se connectant après coup ; « Cadeau déjà reçu » sinon. Un nouveau joueur voit un court bandeau dès l'ouverture du lien.

**Fait** : précisions envoyées au Développeur. Choix de Louis (« Oui, boîte mystère ») : boîte normale, annoncée comme « une boîte mystère gratuite ».

## 2026-12-27 — Mettre en ligne le cadeau Instagram (PC)

**Prompt optimisé** : Chef de projet : vérifie le lien `?cadeau=insta` (une boîte mystère, une seule fois par compte), puis publie-le sur le site d'essai et sur toupieroyale.fr sans attendre l'équilibrage (Louis : « Oui, en ligne »).

**Fait** : essais rejoués (cadeau 46/46, comptes 7/7, rangs 4/4, tutoriel complet 62/62), commit `38f19a5` fusionné dans `gh-pages`. Équilibrage raccourci : d'abord ce qui est trop fort, le reste ensuite.

## 2026-12-27 — Engrenage double : les chiffres avant de décider (PC)

**Prompt optimisé** : Chef de projet : montre avec des chiffres si l'Engrenage double est vraiment trop fort, gobelins compris (Louis pense qu'on a vite du mal à les tuer). Ne change rien avant sa réponse ; au plus, un tout petit peu plus de malus.

**Fait** : mesuré sur le jeu en ligne, à points égaux, joueurs forts simulés : 93 à 100 % des duels gagnés, place 1,1 contre 4,6 ; gobelins tués par lancer 4,2 → 5,7 à l'étape 1 et 3,2 → 4,7 à l'étape 12. Malus plus forts en cours d'essai, rien d'appliqué.

## 2026-12-27 — Amplification : une aura qui grandit avec les charges (PC)

**Prompt optimisé** : Développeur : chaque mur touché à la suite, sans toucher personne, ajoute une charge. 1 : petit halo jaune ; 2 : halo renforcé ; 3 : aura avec petits éclairs ; 4 : toupie surchargée, et ainsi de suite. Le coup suivant dépense tout.

**Fait** : règle et animation envoyées au Développeur (dégâts additionnés : 2 murs = 2 fois le bonus). Remplace « une seule charge à la fois ».

## 2026-12-27 — Suivre l'origine des boîtes : plan (PC)

**Prompt optimisé** : Chef de projet : écris un plan court pour retrouver d'où vient chaque boîte ouverte (et les écrous qui l'ont payée), afin de repérer les abus. Repérage seulement, rien en ligne ni dans la base réelle avant l'accord de Louis.

**Fait** : plan écrit hors du dépôt public, à valider par Louis. Rien n'est codé. Aura d'Amplification à 4 niveaux montrée à Louis (`dc8fe83`, pas en ligne).

## 2026-12-27 — Suivre l'origine des boîtes : étape A lancée (PC)

**Prompt optimisé** : Développeur : prépare l'étape A du plan (le serveur compare chaque sauvegarde à la précédente et note les écarts), puis l'étape B (journal des origines). Repérage seulement ; base réelle inchangée avant un nouvel accord de Louis.

**Fait** : Louis a dit « Oui, A puis B ». Étape A confiée au Développeur, hors du dépôt public. Amplification à charges cumulées (`dc8fe83`) relue, essais bons.

## 2026-12-27 — Engrenage double : pourquoi le calcul contredit Louis (PC)

**Prompt optimisé** : Équilibreur / chef de projet : Louis n'est pas gêné par l'Engrenage double quand il tombe contre ; vérifier si la mesure est fausse, avec les vrais robots du jeu et d'anciennes versions.

**Fait** : 4,3 % des adversaires le portent en partie normale (26 % des parties en ont au moins un). Même toupie avec contre sans, vraie physique : 56 % de duels gagnés le 15/12, 42 % le 17/12, 80 à 99 % juste avant la formule du 21/12, 97 à 100 % depuis (bascule entre le 17 et le 21/12, avec les règles de combat du 19/12). Joueur fort contre vrais robots : 84 à 95 % de duels gagnés sans la pièce en face, 15 à 21 % avec. Pièce inchangée. Aura d'Amplification validée par Louis (« On garde comme ça »). Suivi des boîtes : étape A écrite et rejouée (22 essais bons), pas installée ; étape B confiée au Développeur.

## 2026-12-27 — Suivi des boîtes, étape A : installé (PC)

**Prompt optimisé** : Chef de projet : installer sur la base des joueurs le contrôle des sauvegardes (repérage seulement), vérifier que les enregistrements passent toujours, publier le texte de confidentialité.

**Fait** : Louis a dit « Oui, installe ». Migration `suivi_boites_etape_a` posée, fonctions identiques au fichier essayé, aucun accès pour les joueurs. Essai annulé sur le compte d'essai : enregistrement normal accepté en 7 ms, gros ajout repéré, aucune erreur. Paragraphe « Contrôle anti-triche » ajouté à `confidentialite.html` (`a7e9dc3`).

## 2026-12-27 — Équilibrage vague 1 et Amplification publiés (PC)

**Prompt optimisé** : Chef de projet : relire le nouveau prix du Second souffle, le réunir avec les valeurs linéaires, l'Élan, le Laser et Amplification, refaire tous les tests, publier, puis lancer la vague 2.

**Fait** : `5613bfc` (étiquette `22d957ed`) sur gh-pages, envoyé à la session en ligne. Second souffle à prix × 3 (lot de 3 : 19 → 56 💰 ; place du joueur fort 2,3 → 4,1). 16 tests bons. Image avant/après dans `apercus/equilibrage/`. Vague 2 lancée : pièces de Feu, six stats trop fortes par leur coût, puis les stats trop faibles et la valeur d'Amplification.

## 2026-12-27 — Pièces liées au prix des stats (PC)

**Prompt optimisé** : Chef de projet : les pièces doivent toujours être à l'équilibre et liées au tableau des stats. Depuis que le Second souffle coûte 3 fois plus cher, ses pièces ne le sont plus : trouver toutes les pièces concernées et faire suivre le prix automatiquement. Dire aussi combien d'argent vaut 1 point.

**Fait** : mesuré sur `5613bfc` : 32 pièces ne sont plus justes au vrai prix (10 trop fortes, 22 trop faibles), à cause du Second souffle (× 3) et de la Précision (× 2). Prix des points : 4, 7, 11, 16, 21, 27 💰 (Second souffle : 12, 21, 33, 48, 63, 81). Correction confiée au Développeur (branche `pieces-prix`), Équilibreur prévenu. Pas encore corrigé dans le jeu.

## 2026-12-27 — Équilibrage rapide et relevé des vraies parties (PC)

**Prompt optimisé** : Chef de projet : (1) confirmer le lien entre la valeur des stats et leur prix ; (2) une fois les pièces corrigées, lancer une phase d'équilibrage rapide : parties très accélérées, toupies de base, 3 stats bannies par joueur, grand nombre d'essais, puis revoir le tableau. Affaiblir une stat = augmenter son prix OU baisser sa valeur, jamais baisser les deux ; (3) relever les parties des vrais joueurs : achats, argent gagné par manche, place finale.

**Fait** : vitesse mesurée : 48 parties entières à 8 joueurs en 137 s (vraie physique). Phase rapide préparée par l'Équilibreur. Relevé des vraies parties : rien n'est gardé aujourd'hui sauf le nombre de parties (13 le 26/12, 8 le 27/12) ; à développer, l'installation dans la base demandera l'accord de Louis. `5613bfc` contrôlé en ligne sur toupieroyale.fr à 21 h 53.

## 2026-12-27 — Notes de mise à jour dans le jeu (PC)

**Prompt optimisé** : Développeur : ajouter dans le jeu un petit onglet « notes de mise à jour » qui montre ce qui a changé à la dernière mise à jour : stats et pièces renforcées, affaiblies ou modifiées, nouveautés. Lisible sur PC et téléphone, en français et en anglais.

**Fait** : demande notée, à développer après le lien entre les pièces et les prix. Contenu de départ : l'équilibrage du 27/12 (`5613bfc`).

## 2026-12-27 — Pièces liées au prix des stats : publication (PC)

**Prompt optimisé** : Développeur puis chef de projet : lier la valeur de chaque stat à son prix dans le tableau, pour que toutes les pièces restent à l’équilibre dès qu’un prix change ; corriger les pièces touchées, tester, publier.

**Fait** : 32 pièces corrigées et justes au vrai prix, publiées sur le lien d’essai (`1063e6c`). Mesure : les pièces à Second souffle deviennent faibles en duel (Âme sangsue 39 %), à régler dans l’équilibrage rapide. Journal d’origine des boîtes (étape B) relu et testé, en attente de l’accord de Louis.

## 2026-12-27 — Cadeau au premier acheteur (PC)

**Prompt optimisé** : Chef de projet : offrir 10 boîtes au premier joueur (hors Louis) qui a fait un achat dans le jeu, avec le message « Merci d’être le premier joueur à avoir fait un achat sur notre jeu. Voici 10 boîtes, rien que pour toi. » Une seule fois, sans rien changer d’autre à sa progression, et sans que quelqu’un d’autre puisse réclamer ce cadeau.

**Fait** : achat vérifié sur le serveur (lecture seule) ; fenêtre de remerciement et cadeau réservé demandés au Développeur, livraison dès que la version est en ligne.

## 2026-12-27 — Concours des 100 € : fonctionnement (PC)

**Prompt optimisé** : Développeur : le 28 février 2027, la saison se termine : le serveur enregistre qui est premier du classement, puis le classement repart à 0. Le mieux classé gagne 100 €, il est contacté par e-mail. Dans l’écran Classée, un petit bouton annonce la date et les 100 €. Rien de plus.

**Fait** : fonctionnement transmis au Développeur, à faire après les notes de mise à jour. Précision de Louis : les pièces ne rendent pas plus fort, chacun garde les siennes pendant le concours.

## 2026-12-28 — Classement : baisse de moitié à chaque fin de mois (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet. À chaque fin de mois, le classement redescend sans retomber à 0 : chaque joueur redescend au prorata de ses points (le premier revient au moins Or ou Platine, un petit rang redevient Carton). Les 100 € restent pour le premier au 28 février.

**Fait** : écart signalé (la branche `concours-100` remettait tout à 0, une seule fois) ; règle proposée : chacun garde la moitié de ses points, première fois le 31 janvier 2027 ; consigne donnée au Développeur. Rien d'installé sur la base.

## 2026-12-28 — Installer le suivi de l'origine des boîtes, étape B (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, installe aussi le suivi des boîtes. » Installer la partie serveur, ajouter le suivi au jeu, mettre à jour la page de confidentialité, publier. Aucun changement visible pour le joueur.

**Fait** : serveur installé et vérifié le 28/12 (purge chaque nuit) ; jeu et page de confidentialité réunis avec le cadeau du premier achat et les notes de mise à jour ; essais en cours avant publication.

## 2026-12-28 — Installer la baisse mensuelle du classement et le concours (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, installe » (chacun garde la moitié de ses points à chaque fin de mois ; 100 € au premier du classement le 28 février 2027). Relire le travail du Développeur, installer au serveur, puis publier.

**Fait** : branche `concours-100` (ef70b12) relue ; `docs/supabase/concours.sql` installé le 28/12 (migration `concours_saisons_mensuelles`), première baisse le 31/01/2027. Reste : accord de Louis sur les délais du règlement (7 et 14 jours), puis publication du bouton et du règlement.

## 2026-12-28 — Délais du règlement du concours (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, ces délais » (7 jours pour prévenir le gagnant, 14 jours pour qu'il réponde). Compléter le règlement et publier le concours avec le reste.

**Fait** : règlement daté du 28/12/2026, concours réuni au suivi des boîtes, au cadeau et aux nouveautés (`achats-ouverts` 001f75f, version 46da8aaa) ; essais en cours, puis publication.

## 2026-12-28 — Relevé des vraies parties (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet. Louis : « Oui, installe », puis « le relevé des vraies parties doit pas être visible par les joueurs ». Installer le relevé (place, achats, argent par manche, pièces, sans pseudo ni compte), vérifier qu'aucun joueur ne peut le lire, le réunir au jeu.

**Fait** : migration `releve_parties` installée et vérifiée (lecture, comptage et effacement refusés avec la clé publique du jeu) ; rien ne s'affiche dans le jeu ; un paragraphe dans la page de confidentialité ; `achats-ouverts` ede21e6, publication prévue avec l'équilibrage.

## 2026-12-28 — Équilibrage rapide appliqué (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet et Équilibreur. Demande de Louis du 27/12 : parties entières accélérées, 3 stats bannies par joueur, joueurs forts ; affaiblir par le prix OU par la valeur, jamais les deux ; pièces toujours à l'équilibre ; note dans « Nouveautés » ; tableau avant/après.

**Fait** : dix stats réglées et 46 pièces ajustées (1 200 parties de vérification, argent moyen 669 → 679 💰) ; tableau `apercus/equilibrage-28-12/avant-apres.png` ; publié avec le relevé des vraies parties (abfe2f5, version 9cf6377f).

## 2026-12-28 — Laser trois fois plus cher, contre un montage abusif (PC)

**🎯 Prompt optimisé** — Rôle : chef de projet et Équilibreur. Chercher les montages trop forts du réglage du 28/12 avec des joueurs forts, corriger un abus confirmé d'une seule façon (prix ou valeur), pièces à l'équilibre, note « Nouveautés ».

**Fait** : Laser prix × 3 (4, 7, 11 → 12, 21, 33 💰), Prisme miroir et Pointe de cristal ajustées ; texte de l'Amplification corrigé (prix triple, pas double) ; publié (f43d1cb, version 4abbc019).

## 2026-12-28 — Amplification et Lames : dégâts par point (question)

**🎯 Prompt optimisé** — Rôle : Équilibreur. Donner à Louis les dégâts ajoutés par 1 point d'Amplification et par 1 point de Lames, contre un gobelin et en duel, mesurés dans le jeu publié. Ne rien changer.

**Fait** (`calculer()`, version 4abbc019) : Lames +0,044 (gobelin) et +0,052 (duel) à chaque coup ; Amplification +0,226 et +0,266 par bord touché, au coup suivant seulement. Rapport 5,1 par point ; Amplification coûte 3 fois plus cher.

## 2026-12-28 — Pourquoi les Lames font plus en duel (question)

**🎯 Prompt optimisé** — Rôle : Équilibreur. Expliquer à Louis pourquoi 1 point de Lames donne +0,044 contre un gobelin et +0,052 en duel.

**Fait** : même formule, deux coefficients (5,655 gobelin, 6,667 duel, config.js) posés le 19/12 pour garder la force des coups d'avant ; tout le coup est 18 % plus fort en duel, pas seulement les Lames. Rien changé.

## 2026-12-28 — Même force de coup en duel et contre les gobelins (PC)

**🎯 Prompt optimisé** — Rôle : Équilibreur. Supprimer l'écart de 18 % entre un coup en duel et un coup sur un gobelin, et augmenter d'autant la vie des gobelins, sans changer la difficulté : toutes les sources de dégâts suivent, parties identiques avant et après.

**Fait** : un seul coup de 6,667 partout, vie des gobelins × 1,179 (3 → 3,54), laser, arc, feu, Amplification et augmentes suivent ; 135 cas et 800 parties identiques ; les 3 écarts sur 400 viennent du banc (éclairs de l'Amplification réglés sur l'horloge). Publié (74a7674, version 1f60e870).

## 2026-12-28 — Contrôle après le plantage et 24 nouvelles pièces (PC)

**Prompt optimisé** — Chef de projet : après l'écran bleu, vérifier que le travail de toute l'équipe est intact, puis poursuivre les étapes en cours sans surcharger le PC.

**Fait** : aucun fichier abîmé trouvé, 84 fichiers en ligne identiques ; seule la grande mesure est à refaire. Liste de 24 pièces relue et recalculée (948a7f2), confiée à l'Artiste. Tout est en pause pour le redémarrage du PC.

## 2026-12-28 — Récompenses de fin de mois selon le rang, et publication reprise (PC)

**Prompt optimisé** — Développeur : à la fin de décembre et de janvier, chaque joueur classé reçoit une récompense selon son rang final (Carton 30 écrous, Bois 50, Bronze 70, Argent 1 boîte, Or 2, Platine 3, Diamant 450 écrous, Maître 600), avec un onglet « Récompenses » à côté du rang.

**En cours** : demandé par Louis le 27/12, reçu par le chef de projet le 28/12 ; codé, relu (2 défauts corrigés : message jamais affiché, recherche bloquée si le serveur ne répond pas), 58/58 essais à l'écran, version de65410 (`42e3f624`), en ligne sur les deux sites à 13 h 43 le 28/12, fichiers contrôlés un par un. Il faut au moins une partie classée. Janvier demandera une petite fonction dans la base. Le chef de projet reprend aussi la publication de toupieroyale.fr : outils réunis (ca0263f), site refait à l'identique.

## 2026-12-28 — Sortir les 24 pièces, marché noir, toupie la plus lourde (PC)

**Prompt optimisé** — Chef de projet : ajouter les nouvelles pièces au marché noir ; les sortir toutes sans mesurer avant, puis faire une seule vérification d'équilibrage. Calculer aussi la toupie la plus lourde possible et le poids ajouté par un achat commun en boutique.

**Fait** : calcul avec le code en ligne : départ 100 g ; pièces les plus lourdes (Base au trésor, Couronne à chaîne, Âme enclume) 109,2 g au niveau 1 et 127,6 g au niveau 5 ; achat commun (lot de 3 points) +8,7 g, soit 2,9 g par point. **En cours** : dessin des 19 pièces et ajout au jeu.

## 2026-12-28 — Pièces un peu plus fortes, bonus et malus (PC)

**Prompt optimisé** — Développeur : augmenter un peu les bonus et, d'autant, les malus de toutes les pièces, sans autre changement ni rééquilibrage, parce que trois pièces au maximum ne valent qu'environ 3 achats communs.

**En cours** : `BUDGET_POINTS` 1,6 → 2,0 (+25 %). Calcul avec le code du jeu : toupie la plus lourde 127,6 → 134,3 g (9,5 → 11,8 points, environ 4 achats communs) ; aucune pièce déséquilibrée, 20 000 montages tirés au hasard sans valeur impossible. Sortie avec les 24 pièces.

## 2026-12-28 — Pièces à +53,267 % (PC)

**Prompt optimisé** — Développeur : porter la hausse des bonus et des malus des pièces à 53,267 %, pour que toutes les pièces au maximum multiplient par environ 1,5 les stats de base de la toupie.

**En cours** : calcul avec le code du jeu : toupie la plus lourde 152,6 g au lieu de 100 (nouvelle Pointe en tungstène comprise), 905 tours au lieu de 600. Le plancher de 1 % des malus aurait fait baisser 7 pièces : correction demandée au Développeur avant la mise en ligne. Dessins des 24 pièces terminés.

## 2026-12-28 — Même amélioration pour toutes les stats, 25 % par achat (PC)

**Prompt optimisé** — Équilibreur : chaque achat commun ajoute une part fixe de la stat de la toupie de base, la même pour toutes (25 % proposé), et c'est le prix qui équilibre. Le Coup de pouce doit évoluer du même pourcentage que l'Élan, sans jamais dépendre de l'Élan de la toupie.

**En cours** : mesuré avec le code du jeu, un achat commun donne aujourd'hui +108 % de Coup de pouce, +43 % d'Élan, +26 % de Rotation, +8,7 % de Poids, +0,7 % de Perte de vitesse. Tableau avant et après, prix compris, à montrer à Louis avant toute mise en ligne.

## 2026-12-28 — La Perte de vitesse et les dégâts (PC)

**Prompt optimisé** — Chef de projet : dire de combien de secondes change la durée de rotation avec la pire Perte de vitesse, et si cette stat entre dans le calcul des dégâts. Dire aussi si des coups plus forts raccourciraient les combats.

**Fait** : base 22,5 s, pire assemblage 20,7 s, un achat commun +0,2 s. Elle n'est pas dans la formule des dégâts ; elle est forte parce que le dernier qui tourne gagne le duel (poids de la durée 10,155 contre 0,459 pour les Lames dans les duels entre bots). Coups deux fois plus forts : environ 16,5 s par duel au lieu de 19,5 (estimation, non mesurée). Rien n'est changé ; l'Équilibreur chiffre l'idée, Louis décidera.

## 2026-12-28 — Mise en ligne des 24 pièces et marché noir (PC)

**Prompt optimisé** — Chef de projet : publier les 24 nouvelles pièces et les bonus et malus à +53,267 %, contrôler les deux sites, puis ajouter ces pièces à la liste du marché noir.

**Fait** : 9689702 (étiquette `3784648f`) en ligne sur toupieroyale.fr et sur le lien d'essai, 13 essais à l'écran sur 13, fichiers en ligne identiques. Marché noir : 24 lignes ajoutées, 135 pièces en vente (20 communes, 58 rares, 44 épiques, 13 légendaires) ; elles peuvent sortir au prochain étal. Une seule vérification d'équilibrage suivra.

## 2026-12-28 — Des coups plus forts sans tuer en un coup (PC)

**Prompt optimisé** — Chef de projet : si les coups deviennent plus forts, vérifier qu'une toupie ne peut pas tomber en un seul coup.

**Fait** : calcul avec le code du jeu, sans Amplification, sur 75 points à perdre : coup de base 6,7 ; plus gros coup calculé (parfait et critique, meilleures pièces de coup et 40 points) 39,9 aujourd'hui, 79,8 si on double, environ 60 à ×1,5. Doubler est donc écarté, l'Équilibreur part de ×1,5. Rien n'est appliqué.

## 2026-12-28 — On garde les coups de base (PC)

**Prompt optimisé** — Chef de projet : ne rien changer à la force des coups ; tant que l'équilibrage est juste, continuer comme aujourd'hui.

**Fait** : option des coups plus forts abandonnée (force du coup, usure et vie des gobelins inchangées). Reste à préparer : le Coup de pouce au même pourcentage par achat que l'Élan. Passage de toutes les stats à 25 % : en pause, question posée à Louis.

## 2026-12-28 — Abandon des 25 % par achat, Coup de pouce comme l'Élan (PC)

**Prompt optimisé** — Chef de projet : abandonner l'idée d'une même hausse de 25 % par achat pour toutes les stats ; changer seulement le Coup de pouce, au même pourcentage que l'Élan.

**En cours** : Coup de pouce +12,2 cm/s par achat commun (avant +30,9), premier lot 8 💰 (avant 19), version définitive chez le Développeur (branche `pouce-elan`). Les autres stats ne bougent pas. Ensuite une seule vérification d'équilibrage.

## 2026-12-28 — Un Coup de pouce qui a un sens pour les bots (PC)

**Prompt optimisé** — Équilibreur : les bots doivent utiliser leur Coup de pouce avec un but. Contre les gobelins, aller vers d'autres gobelins ; en duel, comparer leurs stats à celles de l'adversaire, puis forcer le contact ou l'éviter, surtout s'ils sont en train de perdre.

**En cours** : aujourd'hui, en duel, les bots du jeu et les joueurs simulés poussent toujours vers l'adversaire (lu dans `match.js` et `pouce.mjs`). Une fonction de décision commune est demandée à l'Équilibreur, le Développeur la branchera dans le jeu. La grande vérification attend cette étape.

## 2026-12-28 — Pièces à +53 % : confirmées (PC)

**Prompt optimisé** — Chef de projet : garder l'amélioration des pièces (+53 % de bonus et de malus) ; vérifier ce que donnent les 6 pièces de départ.

**Fait** : rien à changer, Louis confirme qu'il parlait des +53 %, déjà en ligne. Les 6 pièces de départ n'ont aucun effet, même au niveau 5 : elles restent la référence neutre des calculs.

## 2026-12-28 — Règles de l'Amplification (PC)

**Prompt optimisé** — Chef de projet : confirmer dans le code que l'Amplification ne renforce que le prochain coup (ni éclairs, ni toile, ni feu) et que ses charges se cumulent sans maximum.

**Fait** : les deux points sont vrais (`frapperCafard`, `frapperToupie` et `prendreCharge` dans `physics.js`). Le critique ne multiplie pas les charges ; un coup bloqué les perd ; une toupie collée au bord n'en gagne pas. Rien de changé.

## 2026-12-28 — Coup de pouce trop fort : nouveau réglage en ligne (PC)

**Prompt optimisé** — Chef de projet : Louis vient d'essayer, le Coup de pouce est beaucoup trop fort ; contrôler et publier le nouveau réglage tout de suite.

**Fait** : un achat commun donne +12,2 cm/s au lieu de +30,9 (même pourcentage que l'Élan), premier lot 8 💰 au lieu de 19. En ligne sur les deux sites à 15 h 34, `fe42d98`, étiquette `788dbc25`, 13 essais à l'écran et 4 tests en vraie physique réussis. Place au tournoi non mesurée.

## 2026-12-28 — Critiques sur les pouvoirs et l'Amplification (PC)

**Prompt optimisé** — Développeur : les éclairs, la toile, la traînée de feu et le laser peuvent faire des coups critiques ; un critique double aussi l'Amplification (coup + charges, puis × 2), contre les gobelins et en duel.

**En cours** : jusqu'ici seul le coup de contact pouvait être critique. Branche `critique-partout` (Développeur), interrupteur `__CRIT_CONTACT_SEUL_28_12`. Le critique devient plus fort : mesure et abus dans la grande vérification (Équilibreur).

## 2026-12-28 — Missions, installation sur PC, Amplification, pièce mythique (PC)

**Prompt optimisé** — Chef de projet, étapes menées en parallèle, le plus vite possible (Louis : tout le PC est disponible) :
1. Prix du Coup de pouce : revoir à l'équilibrage si le baisser était nécessaire (Équilibreur).
2. Missions du mois : enlever le « 1 » qui reste après une mission réussie.
3. Animation de l'Amplification : des éclairs qui touchent la toupie, bougent et changent de forme, plus détaillés (Artiste, branche `ampli-animation`).
4. Pouvoir installer le jeu sur ordinateur.
5. SEULEMENT quand tout le reste est fini : une pièce de toupie de rang mythique, sur le principe du Lanceur double, qui permet 2 Coups de pouce par lancer. Très forte, donc d'énormes malus.

**Fait** (2 et 4, `3a19701`) : la pastille ne compte plus que ce qu'on peut réclamer ; bouton « Installer le jeu » à l'accueil sur ordinateur (demande de Chrome ou Edge, sinon les étapes). Critique : son réglage est mesuré AVANT la mise en ligne de `critique-partout` (Louis : il devient beaucoup plus fort avec les pouvoirs).

## 2026-12-28 — critiques des pouvoirs et décision des bots en ligne (PC)
**Prompt optimisé** : chef de projet ; Louis veut que les éclairs, la toile, la traînée de feu, le laser et l’Amplification fassent des critiques, que le Coup de pouce des bots ait un sens, et que ce soit en ligne au plus vite.
**Fait** : fusion de critique-partout, decision-branchee et critique-reglage (prix du Critique × 1,5) ; 14 essais complets et 5 contrôles à l’écran bons ; en ligne sur les deux sites à 18 h 38 (2b06694). Grande vérification d’équilibrage lancée (ramenée de 3 h 45 à 1 h 30 environ).
**Suite (19 h 28)** : la vérification a trouvé que les bots poussaient trop tôt en duel ; corrigé et en ligne sur les deux sites (187e142). Louis : la pièce mythique attend la fin de la vérification.

## 2026-12-28 — Lames déployables à 0 % à la chute, pause du tutoriel (PC)
**Prompt optimisé (lames)** : développeur gameplay ; l'ouverture des Lames déployables doit être de 0 % au seuil de chute (Équilibre) et de 100 % au lancer normal à fond, linéaire entre les deux ; puis remesurer leur force.
**Prompt optimisé (tutoriel)** : développeur d'interface ; au premier lancer du tutoriel, figer vraiment la partie et montrer par un dessin animé (main, trait, déplacement de la toupie) comment marche le Coup de pouce ; la partie repart quand le joueur fait son trait.
**Fait** : règle des lames codée et testée, réunie avec le prix du Feu × 2,6 et l'esquive des bots (branche `regles-soir`), pas encore en ligne. Tutoriel en cours (branche `tuto-pause`). Trois chiffres du compteur anonyme prêts (`compteur-debuts`), rien d'installé : attend le oui de Louis.

## 2026-12-28 — pseudos uniques et amis par pseudo (PC)
**Prompt optimisé** : développeur jeu et base de données ; garantir qu'un pseudo n'appartient qu'à un seul joueur, et permettre d'ajouter un joueur en ami en tapant son pseudo (demande, accord, liste, invitation dans le salon), sans montrer d'e-mail ni d'identifiant.
**Fait** : vérifié que la base refuse déjà deux comptes au même pseudo (majuscules comprises, 0 doublon). Reste à protéger les noms des joueurs sans compte et à créer les amis : confié au Développeur après la pause du tutoriel (branche `amis-pseudo`). Rien d'installé : le SQL attendra le oui de Louis.

## 2026-12-28 — 20 pièces offertes à un joueur (PC)
**Prompt optimisé** : chef de projet ; offrir rapidement 20 pièces de toupie (pas d'argent) au compte désigné par Louis, sans abîmer sa progression.
**Fait** : 20 boîtes mystère (1 pièce au hasard chacune) ajoutées à sa sauvegarde en ligne, code cadeau noté au registre. Pas de message affiché dans le jeu.

## 2026-12-28 — « envoie le cadeau » (PC)
**Prompt optimisé** : chef de projet ; vérifier que les 20 pièces offertes sont arrivées, sinon trouver pourquoi et les renvoyer sans risque de perte.
**Fait** : 1er envoi perdu (jeu ouvert chez le joueur, code cadeau inconnu du jeu). Code `cadeau-20` ajouté au jeu (bba12a8, fenêtre « Un cadeau pour toi »), tests 32/32, publié sur les deux sites, 20 boîtes renvoyées à 22 h 17.

## 2026-12-28 — « Oui, installe » : amis par pseudo (téléphone)

**Prompt optimisé :** publier le jeu avec les amis par pseudo, puis installer `docs/supabase/amis.sql` dans la base (accord de Louis) et la phrase de confidentialité ; vérifier.
**Fait :** voir l'entrée de publication qui suit.

## 2026-12-28 — Pièces sous 0, pièces plus fortes, enjeu des duels du début (téléphone)

**Prompt optimisé :** (1) le total des points des pièces peut passer sous 0 dans une stat (plus de malus bloqué) ; (2) augmenter un peu les dégâts des toupies pour que les duels du début de partie aient un enjeu ; (3) augmenter encore la valeur des pièces, bonus et malus.
**Lancé :** (1) Développeur, branche `pieces-sous-zero` ; (2) mesures de l'Équilibreur sur deux pistes (vie perdue, force des coups), choix de Louis demandé ; (3) mesuré à +25 % et +50 % après (1).

## 2026-12-28 — Enjeu des premiers duels : « La force des coups » (téléphone)

**Prompt optimisé :** Équilibreur : pour que les duels aient un enjeu dès l'étape 1, augmenter un peu la force des coups (gobelins et duels ensemble), sans duel fini en un seul coup et sans que l'argent s'emballe.
**Lancé :** mesure de ×1,15, ×1,3 et ×1,5 ; rien de réglé pour l'instant.

## 2026-12-28 — Publication de 23 h 13 et amis dans la base (téléphone)

**Prompt optimisé :** publier la version testée sur les deux sites, installer le SQL des amis, vérifier.
**Fait :** `433bd59` (étiquette `27bf314c`) en ligne sur les deux sites ; SQL installé et comparé au fichier ; accès sans compte refusé. Pas essayé avec deux vrais comptes.

## 2026-12-28 — À quel point le poids change le recul dans un contact (téléphone)

**Prompt optimisé :** donner le calcul du recul selon le poids, d'après le code, avec un exemple chiffré.
**Répondu :** choc = 1,5 × rapprochement × poids adverse ÷ somme des poids, plus 0,8 cm/s par tour perdu × 100 g ÷ son poids ; exemple de 50 à 200 g. Rien changé.

## 2026-12-28 — Chocs entre toupies comme dans la vidéo des blocs (téléphone)

**Prompt optimisé :** au contact de deux toupies adverses, utiliser le choc parfaitement élastique de la vidéo (vitesses et poids, sans perte), en gardant la perte de vitesse entre les contacts.
**Lancé :** Développeur, branche `chocs-elastiques` (après `pieces-sous-zero`) : rebond 0,5 → 1, plus de projection par les dégâts ; mesuré par l'Équilibreur avec les coups plus forts.

## 2026-12-28 — Dégâts ajoutés par un achat commun (téléphone)

**Prompt optimisé :** donner en chiffres les dégâts ajoutés par un achat commun de Poids, Lames, Élan et Puissance.
**Répondu (calculé avec le jeu en ligne) :** au lancer +0,15 / +0,16 / +0,71 / +0,43 pour un coup de base de 6,67 ; en milieu de combat (moitié de la vitesse, 60 % de la rotation) +0,15 / +0,16 / +0,36 / +0,26. Rien changé.

## 2026-12-28 — Élan et Rotation au niveau de dégâts du Poids (téléphone)

**Prompt optimisé :** régler la table POINT pour qu'un achat commun d'Élan et un de Rotation ajoutent en moyenne autant de dégâts par coup qu'un achat de Poids ; les Lames un peu plus que le Poids, et un peu plus qu'aujourd'hui.
**Lancé :** Équilibreur : moyenne mesurée sur de vrais contacts, puis POINT (Poids = référence), puis prix. Rien changé en ligne.

## 2026-12-28 — Élan et Rotation un peu sous le Poids (téléphone)

**Prompt optimisé :** viser pour Élan et Rotation une moyenne de dégâts légèrement inférieure au Poids, car Glisse, Perte de vitesse et Second souffle les prolongent.
**Lancé :** Équilibreur : environ 10 % sous le Poids, contrôlé avec ces trois stats. Rien changé en ligne.

## 2026-12-28 — Lancer parfait à +10 % (téléphone)

**Prompt optimisé :** passer le bonus du lancer parfait de +25 % à +10 % (vitesse et rotation), pour les joueurs et les bots, textes et notes de mise à jour compris.
**Fait :** codé sur `regles-soir` (`COMBAT.FACTEUR_PARFAIT` = 1,1 ; ancien jeu : `__PARFAIT_25_AVANT_29_12`), essais en cours avant publication. Prix de la Précision à remesurer par l'Équilibreur.

## 2026-12-28 — La jauge de lancer : seule la distance à la zone verte compte (téléphone)

**Prompt optimisé :** vérifier que la puissance perdue dépend seulement de la distance entre le lâcher et la zone verte, pareil à gauche et à droite, où que soit la zone (schéma de Louis) ; Précision négative acceptée.
**Vérifié dans le code :** c'est déjà le cas (src/launcher.js, `puissanceJauge`). À 10 % de la barre du bord vert : 91,5 % de la vitesse, 94,8 % de la rotation ; plus de perte au-delà de la moitié de la barre (57,7 % et 74 %). Rien changé ; question posée : même perte pour la rotation que pour la vitesse ?

## 2026-12-29 — Jauge : la rotation baisse comme la vitesse, trait quand le parfait est négatif (téléphone)

**Prompt optimisé :** un lancer hors de la zone verte perd autant de rotation que de vitesse, selon la distance ; quand la zone est à 0 (Précision négative), montrer par un trait où est le point de parfait, pour que le joueur sache où viser.
**Fait :** confié au Développeur (branche `jauge-rotation`, interrupteur `__ROTATION_JAUGE_AVANT_29_12`) ; l'Équilibreur compte la nouvelle rotation dans le prix de la Précision. Pas encore en ligne.

## 2026-12-29 — Les 20 boîtes créditées directement sur le compte (téléphone)

**Prompt optimisé :** mettre les 20 boîtes directement sur le compte du joueur, avec un petit message ; tant pis si le message n'est pas lu, les boîtes doivent être créditées.
**Fait :** 20 boîtes et message enregistrés dans sa sauvegarde en ligne (vérifié dans la base : 20 boîtes). Elles s'affichent quand il rouvre le jeu.

## 2026-12-29 — Garde-fou : les gobelins ne doivent pas devenir plus durs à tuer (téléphone)

**Prompt optimisé :** en baissant les dégâts apportés par l'Élan et la Rotation, vérifier que les gobelins ne deviennent pas plus difficiles à tuer.
**Calculé :** avec 10 achats, au milieu du lancer, un coup passerait d'environ 8,7 à 6,5 (Élan) et de 7,8 à 6,5 (Rotation). **Fait :** l'Équilibreur mesure les gobelins tués avant/après et règle en même temps la force générale des coups ; la baisse ne sortira jamais seule.

## 2026-12-29 — Question : quand l'argent des gobelins arrête de monter (téléphone)

**Prompt optimisé :** dire à partir de quelle étape l'argent rapporté par un gobelin n'augmente plus, et de combien il monte à chaque étape.
**Vérifié dans le code :** hausses de 35, 30, 20, 12 puis 8 % ; le gobelin normal passe de 1,50 à 3,82 💰 à l'étape 6, puis plus rien. Rien changé.

## 2026-12-29 — Question : +2 % d'argent par étape après l'étape 6 (téléphone)

**Prompt optimisé :** calculer ce que rapporterait un gobelin normal à l'étape 20 si son argent montait de 2 % par étape après l'étape 6.
**Calculé :** 3,82 💰 à l'étape 6 → 4,89 💰 à l'étape 20 en linéaire (5,04 en cumulé). Rien changé ; question posée à Louis.

## 2026-12-29 — Argent des gobelins : +1 % par étape après l'étape 6 (téléphone)

**Prompt optimisé :** après l'étape 6, l'argent rapporté par un gobelin monte encore de 1 % par étape (pas 2 %), en ligne droite.
**Fait :** codé dans `reunion-29-12` (interrupteur `__ARGENT_FIXE_ETAPE_6`), aide, boutique, anglais et note de mise à jour ; gobelin normal 3,82 💰 à l'étape 6, 4,36 💰 à l'étape 20. Pas encore en ligne.

## 2026-12-29 — Force des coups : que la différence de stats se ressente (téléphone)

**Prompt optimisé :** en tant qu'équilibreur, faire que l'écart de stats entre deux toupies se ressente plus dans les chocs. Constat de Louis : on peut tout mettre dans l'argent ou les gobelins en début de partie et s'en sortir en duel ; il veut que ce soit punitif. Le but n'est pas que deux toupies sans attaque se fassent plus de dégâts (ça lui est égal).
**Fait :** critère transmis à l'Équilibreur, qui mesure « tout argent » contre « investi dans la toupie » en début de partie. Rien de changé dans le jeu.

## 2026-12-29 — Proposer les notifications à tous après le tutoriel (téléphone)

**Prompt optimisé :** en tant que développeur, faire que les notifications soient actives de base si c'est permis ; sinon, demander à la fin du tutoriel (ou de la première partie) si le joueur les accepte, et les activer dès qu'il touche « Oui ».
**Constat :** les navigateurs imposent l'accord du joueur, impossible de les activer sans demander. Aujourd'hui, le jeu ne le demande qu'aux joueurs qui l'ont installé. Confié au Développeur (branche `notifs-tuto`).

## 2026-12-29 — Plus d'écart en début de partie, sans abus ; pièces encore plus puissantes (téléphone)

**Prompt optimisé :** en tant qu'équilibreur, creuser l'écart entre toupies en début de partie : moins d'égalités et de duels finis à 0 ou 1 %, des parties qui ne durent plus jusqu'à la vague 20, une méta qui ne soit pas seulement l'argent. Garde-fou : une seule lame d'avance ne doit pas écraser l'adversaire. Rendre aussi les pièces plus puissantes que les +53 % actuels.
**Fait :** transmis à l'Équilibreur avec les mesures à fournir ; pièces à +25 % et +50 % de plus à comparer. Rien de changé dans le jeu.

## 2026-12-29 — L'Équilibreur choisit sa stratégie ; à essayer demain (téléphone)

**Prompt optimisé :** laisser l'Équilibreur choisir sa méthode pour atteindre les buts fixés, et livrer un premier réglage complet que Louis puisse essayer dans la journée du 29/12.
**Fait :** transmis ; un premier réglage jouable passe avant la vérification longue.

## 2026-12-29 — Partie d'essai : toupie forte contre 8 toupies « argent » (téléphone)

**Prompt optimisé :** en tant que développeur et équilibreur, créer un lien qui lance directement une partie d'essai : Louis a une toupie forte dès le début, qui rapporte très peu ; en face, 8 toupies faibles qui génèrent beaucoup d'argent. Jouer ce test, donner un avis, et rappeler le lien à Louis dans le topo du matin. Le nouvel équilibrage part sur le site officiel après ses retours.
**Fait :** confié au Développeur (lien) et à l'Équilibreur (valeurs, mesure) ; rappel du matin programmé.

## 2026-12-29 — Mise en ligne du parfait à +10 % (PC)

**Prompt optimisé :** publier le lancer parfait à +10 % sur les deux sites, sans retirer de contrôle.
**Fait :** en ligne à 0 h 50, 93 contrôles bons. Quatre envois avaient échoué à cause du PC chargé : deux essais corrigés, publication rendue résistante aux délais.

## 2026-12-29 — Mise en ligne de la jauge, des chocs, des pièces sous 0 et du +1 % d'argent (PC)

**Prompt optimisé :** tester ensemble les quatre changements déjà décidés, puis les publier sur les deux sites.
**Fait :** en ligne à 1 h 27, 93 contrôles bons. Pause du tutoriel et marché noir échouent aussi sur la version d'avant (essais sensibles à la lenteur du PC) ; bouton « Continuer » trop tardif sur appareil lent : confié au Développeur.

## 2026-12-29 — Partie d'essai et nouveau réglage réunis (PC)

**Prompt optimisé :** réunir les notifications, la partie d'essai et le premier réglage, sans changer l'équilibrage des vraies parties avant les retours de Louis.
**Fait :** réunis (33062fa), essais en cours. Le réglage n'agit que dans la partie d'essai ; un second lien essaiera une perte minimum de 10 PV par duel. Mesure : le réglage seul ne punit pas assez le tout-argent.

## 2026-12-29 — Partie d'essai en ligne, perte minimum mesurée (PC)

**Prompt optimisé :** tester puis publier la partie d'essai (toupie forte contre 8 toupies argent), mesurer la perte minimum par duel de 6 à 10 PV, sans toucher à l'équilibrage des vraies parties.
**Fait :** en ligne à 7 h 34 sur les deux sites, liens à 5, 9 et 10 PV vérifiés. L'Équilibreur conseille 9 PV ; décision de Louis attendue. Carte graphique du PC bloquée : essais faits en rendu logiciel, cinq séries à rejouer après redémarrage.

## 2026-12-29 — Moins d'égalités et de duels à 1-2 % (PC)
**Prompt optimisé** : Équilibreur : garder 5 PV de perte minimum. Réduire les égalités et les duels gagnés à 1 ou 2 %, pour que la différence de stats se voie, sans qu'un achat d'avance écrase l'autre. Comprendre la cause, comparer les leviers en vraie physique, mettre le meilleur dans la partie d'essai seulement.
**Fait** : décision des 5 PV notée, travail envoyé à l'Équilibreur (part de l'usure et des coups, puis force des coups, usure, contraste, fenêtre d'égalité). Résultat à venir. **Précision de Louis** : « il faut juste que lors des contacts, la différence de stats soit un petit peu plus marquante, c'est tout » : seul ce levier est gardé, transmis à l'Équilibreur. Puis : Inertie contre Lames à budget égal doit faire égalité (défense contre attaque), c'est normal. Enfin : celui qui a moins de stats de combat au total perd un peu plus au contact, mais bien jouer et esquiver permet toujours l'égalité.

## 2026-12-29 — Vraie toupie forte dans la partie d'essai (PC)
**Prompt optimisé** : Développeur : la partie d'essai donne une toupie de base au lieu d'une toupie forte. Donner à Louis une toupie nettement plus forte (pièces niveau 5, achats de combat), qui gagne très peu d'argent, contre 8 toupies faibles qui en génèrent beaucoup. Tester PC et téléphone, publier.
**Fait** : 4 pièces niveau 5 et 11 achats de combat, même argent en poche pour tous. Partie complète jouée par un robot sur PC et téléphone (1re place les deux fois), en ligne à 11 h 03. Constat : l'Inertie ne pèse presque rien au contact, transmis à l'Équilibreur.

## 2026-12-29 — 8 % contre 6 % avec une toupie bien plus forte (PC)
**Prompt optimisé** : Équilibreur : dans la partie d'essai, une toupie nettement plus forte met 8 % et en reçoit 6 %. Expliquer pourquoi, et rendre l'écart de stats évident à chaque contact.
**Fait** : coup recalculé avec la formule du jeu (7,7 mis, 5,7 reçus à mi-duel) : le socle commun écrase l'écart. Cas transmis à l'Équilibreur comme repère, avec un dosage plus fort et une Inertie qui pèse autant que les Lames. Défaut d'affichage noté : dans « Ta toupie », les valeurs débordent et une barre de défilement apparaît en bas.

## 2026-12-29 — La toupie la plus forte, pièces seules, contre la toupie de base (PC)
**Prompt optimisé** : Équilibreur et développeur : à partir de la vidéo du duel, mesurer les dégâts des 3 contacts et dire s'ils sont à la hauteur des stats. Refaire la partie d'essai : toupie la plus forte avec ses pièces seulement, contre la toupie de base, sans aucune amélioration.
**Fait** : contacts mesurés (25 % mis, 16 % reçus), repère transmis à l'Équilibreur, achats de départ retirés. Montage le plus fort choisi par la mesure, second essai `?essai=attaque`, en ligne (`397757e`).

## 2026-12-29 — Différence de stats plus marquée au contact (PC)
**Prompt optimisé** : Équilibreur : sans toucher aux 5 PV minimum, rendre la différence de stats (attaque et défense) un peu plus marquée lors des contacts, et seulement là.
**Fait** : Lames, Poids, Élan et Rotation ×2, Inertie ×5 au-dessus ou au-dessous de la toupie de base (toupie de base inchangée). 400 duels : montage d'attaque 63 → 83 % de victoires. En ligne dans l'essai.

## 2026-12-29 — Aucune stat différente entre gobelins et toupies (PC)
**Prompt optimisé** : Développeur et Équilibreur : comparer chaque stat contre un gobelin et en duel ; toute différence non voulue par Louis doit disparaître, l'Inertie d'abord (×5 partout).
**Fait** : Inertie ×5 contre les gobelins aussi (`b41ab0e`, en ligne dans l'essai). Éclairs, Laser et Feu étaient 1,2 à 1,6 fois plus forts contre les gobelins : confiés à l'Équilibreur. Tourbillon et Second souffle laissés tels quels.

## 2026-12-29 — Le Blocage marche aussi contre les gobelins (PC)
**Prompt optimisé** : Développeur : un contact bloqué avec un gobelin ne fait plus perdre de vitesse de rotation, avec la même chance qu'en duel.
**Fait** : codé et mesuré (7,2 tr/min par contact → 0 si bloqué), test `tests/blocage-gobelins.mjs`. **Reste** : publier dans l'essai avec les trois pouvoirs.

## 2026-12-29 — Nid revalorisé, au moins 5 gobelins, et un essai qui tape très fort (PC)
**Prompt optimisé** : Développeur gameplay : un gobelin de Nid en moins doit être un gros désavantage. Garder les bonus des pièces, retirer moins de gobelins pour le même bonus, rendre le Nid plus cher en boutique, garder au moins 5 gobelins sur le terrain, sans passer par l'équilibrage. Les dégâts restent comme ils sont. Puis préparer une partie d'essai avec une toupie qui tape très fort.
**Fait** (essai seulement) : un gobelin vaut 2 points au lieu d'1 (`PRIX_PROPRE.nid` = 2) : prix doublé, Épouvantail et Dragon niveau 5 −9 → −4,5 gobelins à bonus identiques, Miel, Écureuil et Ruche donnent environ moitié moins de Nid ; minimum 5 gobelins ; `tests/nid.mjs`. Essai `?essai=tape-fort` : pièces d'attaque niveau 5, 5 achats de Lames, 3 de Poids, 97 % des duels gagnés (200).

## 2026-12-29 — Éclairs, Laser, Feu et Blocage pareils partout ; panneau « Ta toupie » (PC)
**Prompt optimisé** : Équilibreur et Développeur : même force contre un gobelin et une toupie pour chaque pouvoir ; plus aucune valeur coupée dans le panneau « Ta toupie ».
**Fait** : `docs/MEMES-STATS-29-12.md` ; Blocage × 2,5 plus cher (il finissait premier 67 % du temps avec ses pièces) ; panneau corrigé sur PC et téléphone. **Reste** : même règle pour la Toile, prix de l'Inertie (Équilibreur).

## 2026-12-29 — Nouvel équilibrage dans les vraies parties (PC)
**Prompt optimisé** : Chef de projet : Louis valide les dégâts essayés dans `?essai=tape-fort`. Dès que l'Équilibreur a fini, mettre le nouvel équilibrage en ligne dans les vraies parties, puis lui envoyer un court message.
**Fait** : Toile (même règle partout), Inertie 1,8 fois plus chère, duels des bots recalés ; réglage du 29/12 actif partout ; 22 séries d'essais bonnes ; publié sur les deux sites (`2bf20d0`, `808baafb`) et contrôlé en ligne. **Reste** : jauge, concours et amis à rejouer avec la carte graphique ; Endurance et Équilibre faibles en duel.

## 2026-12-29 — Multi-lancer toujours en vente à 600 💰 (PC)
**Prompt optimisé** : Développeur. Entre les manches, ajouter à gauche des 4 offres une case toujours présente pour le Multi-lancer (« double lancer ») ; prix de 400 à 600 💰 (Louis a corrigé son premier chiffre, 1000) ; aucune réduction de boutique ne s'y applique ; PC et téléphone ; en ligne dès que vérifié.
**Fait** : case à part (à gauche sur PC, sous les 4 offres sur téléphone), 600 puis ×2,5 (1500, 3750…), plein tarif même avec Soldes, Grandes soldes, Marché noir ou Tout gratuit, plus jamais tiré au hasard, absent du tutoriel. Ancien : `__MULTI_AVANT_29_12`. Essai : tests/multi-permanent.mjs.

## 2026-12-30 — Dégâts affichés sur les gobelins, écarts de stats visibles, éclair (PC)
**Prompt optimisé** : Développeur et Équilibreur. 1) Contre les gobelins, afficher les dégâts de chaque coup, comme à l'entraînement. 2) En duel, une différence de stats (attaque ou défense, au total) doit se sentir nettement : un achat commun de Lames ajoute au moins 2 % de dégâts sur la toupie adverse. 3) Expliquer pourquoi l'éclair fait moins de dégâts et le corriger s'il est trop faible.
**Fait** : 1) en ligne sur les deux sites (`0b6e85f`), PC et format téléphone. 3) expliqué : 166 % de la vie d'un gobelin le 24/12, 43 % le 25/12, 36 % depuis le 28/12 (offre légendaire, étape 1). **En cours** : 2) et la valeur de l'éclair, chez l'Équilibreur.

## 2026-12-30 — Pièce mythique, Communauté, bord trampoline (PC)
**Prompt optimisé** : 1) Pièce mythique : seul bonus, 2 Coups de pouce par lancer ; malus énormes de Diamètre et de temps de rotation, pour pousser à aller vers les autres. 2) Onglet Communauté dès l'accueil : amis, messagerie entre amis, chat général. 3) Terrain à bords trampoline : même surface que le terrain de base.
**En cours** : 1) et 3) codés et essayés à l'écran, pas en ligne (malus à doser) ; 2) chez le Développeur.

## 2026-12-30 — grand tableau d'équilibrage (PC)
**Prompt optimisé** : *Rôle : chef de projet et équilibreur.* Construire un grand tableau de calcul avec toutes les mesures existantes et des simulations, pour prédire un jeu équilibré : à argent égal, chaque stat vaut les autres ; ce qu'un point de Lames ajoute, un point d'Inertie doit pouvoir le retirer ; une toupie qui fait de l'argent perd au début puis se rattrape, une toupie d'attaque l'inverse. Louis donne la ligne directrice, le chef de projet choisit les valeurs et les met en place.
**Fait** : 280 parties entières avec le réglage en ligne, puis 8 réglages essayés (duels à argent égal, 108 parties pour les 28 stats, 40 parties argent contre attaque). Réglage retenu : écarts attaque 2 → 7, défense 5 → 8, un achat de Lames +0,44 → +2,01 point de dégâts, stats d'argent remontées. 27 stats sur 28 entre 2,6 et 5,8 de place moyenne. Pose dans le jeu confiée à l'Équilibreur (branche `equilibre-30-12`), pas encore en ligne. Image : `apercus/tableau-equilibrage/`.

## 2026-12-30 — ouverture de la Communauté (PC)
**Prompt optimisé** : *Rôle : développeur web.* Ouvrir la page Communauté avec les messages entre amis ET le chat général (oui de Louis, installation dans la base et texte de confidentialité compris).
**Fait** : script installé dans la base et comparé au fichier relu (23 fonctions identiques), réglages posés, les deux chats ouverts, règle pour les moins de 15 ans, confidentialité, note « Nouveautés » ; tests 289/289, 56/56, 39/39, 65/65.

## 2026-12-30 — pièce mythique « Couronne à deux réacteurs » et bord trampoline (PC)
**Prompt optimisé** : *Rôle : développeur gameplay et équilibreur.* Créer une pièce de toupie mythique dont le seul bonus est un second Coup de pouce par lancer, avec d'énormes malus : diamètre très réduit et temps de rotation bien plus court, pour pousser les joueurs au contact. Réduire l'arène à bord trampoline à la même surface que le terrain de base.
**Fait** : malus réglés après le grand équilibrage (rayon 5,3 → 2,75 cm ; −8 points de Perte de vitesse) ; foncer gagne 43 % des duels, fuir 29 % (toupie de départ). docs/COURONNE-REACTEURS.md, `a368e0e`.

## 2026-12-30 — le Nid est-il réparable par son prix ? (PC)
**Prompt optimisé** : *Rôle : équilibreur.* Trouver le prix ou la valeur qui ramène le Nid (7e sur 8) au niveau des autres stats, dans des parties entières.
**Fait** : prix ÷ 2 et ÷ 4 (24 parties chacun) : toujours dernier. Un gobelin, 3 ou 5 par point (16 parties différentes chacun, mêmes toupies avec et sans 20 % de Nid) : le Nid coûte environ 4 places et ne rapporte presque rien, car la toupie ne tue pas déjà tous les gobelins présents. Il faut une nouvelle règle : décision de Louis. Rien de changé dans le jeu.

## 2026-12-30 — le Nid reste tel quel (PC)
**Prompt optimisé** : *Rôle : chef de projet.* Louis refuse la nouvelle règle proposée pour le Nid : garder la stat exactement comme elle est.
**Fait** : décision notée dans ETAT.md, rien de changé dans le jeu.

## 2026-12-30 — chat à onglets, dégâts par point, tableau permanent (PC)
**Prompt optimisé 1** : *Rôle : développeur d'interface.* Fenêtre de chat transparente à onglets (Général, puis un onglet par ami avec une croix), utilisable aussi en partie. **En cours** (branche `chat-onglets`).
**Prompt optimisé 2** : *Rôle : équilibreur.* Comparer les dégâts ajoutés par un point et par un achat de chaque stat. **Fait** : un achat commun = Lames +2,01, Élan +1,65 (0,99 à 60 % de vitesse), Rotation +1,35 (0,81), Poids +1,17, Critique +0,33, Inertie −0,30 reçu.
**Prompt optimisé 3** : *Rôle : équilibreur.* Se servir du grand tableau à chaque équilibrage et y ajouter chaque mesure. **En cours** (branche `tableau-permanent`).

## 2026-12-30 — force des pièces par niveau (PC)
**Prompt optimisé** : *Rôle : équilibreur.* Dire si les bonus et malus des pièces sont assez élevés, puis ce que pèse l'Âme enclume au niveau 5.
**Fait** : bonus médian d'une pièce = 19 💰 de boutique au niveau 1, 57 💰 au niveau 5. Proposition de doubler le niveau 1 REFUSÉE par Louis : la force des pièces reste telle quelle (×1 ; 1,5 ; 2 ; 2,5 ; 3). Âme enclume niveau 5 : +8,1 g, soit +1,09 dégât. Rien de changé.

## 2026-12-30 — pièces environ 2,5 fois plus fortes (PC)
**Prompt optimisé** : *Rôle : équilibreur.* L'Âme enclume doit donner +20 g au niveau 5 (8,1 g aujourd'hui) ; toutes les pièces suivent le même ordre de grandeur, bonus et malus, sans toucher à la progression des niveaux.
**En cours** (branche `pieces-x25`) : ×2,47 brut mesuré = 29 % des toupies au hasard à 0 dégât (4 % aujourd'hui), donc réglage stat par stat.

## 2026-12-30 — chat à onglets en ligne, puis déplaçable (PC)
**Prompt optimisé** : *Rôle : développeur d'interface.* Rendre la fenêtre de chat déplaçable (souris et doigt) et modulable (taille, transparence, texte), réglages gardés.
**Fait** : chat à onglets publié (`d8f383b`), ouvert sur le vrai site en format PC et téléphone. **En cours** : version déplaçable (branche `chat-deplacable`).

## 2026-12-30 — statut des amis, puis « Partie trouvée » (PC)
**Prompts optimisés** : 1) *Développeur* : afficher « En ligne / Hors ligne » pour chaque ami accepté, avec une case pour rester caché. 2) *Développeur et artiste*, **une fois tout le reste fini** : en partie normale et classée, chronomètre de recherche, durée un peu aléatoire, belle animation d'une toupie qui traverse l'écran (flammes facultatives), « Partie trouvée », Accepter / Refuser en 10 s, départ quand tous ont accepté, petit numéro de partie pour vérifier entre amis.
**État** : 1 en cours (branche `amis-presence`) ; 2 en attente de son tour.

## 2026-12-30 — pièces plus fortes en ligne (PC)
**Prompt optimisé** : *Équilibreur.* Pièces à la mesure d'une Âme enclume à + 20 g au niveau 5, bonus et malus égaux, sans casser le jeu.
**Fait** : publié (`a22fece`). Aucun bonus principal ne baisse, gain médian × 1,65 ; Élan, Rotation et Lames presque inchangés (sinon trop de toupies à 0 dégât). Seules, Feu, Tourbillon, Amplification et Diamètre deviennent moins fortes : à surveiller. **Lancé** : « Partie trouvée » (Développeur + Artiste). **En attente de Louis** : installer le statut des amis.

## 2026-12-30 — statut des amis en ligne (PC)
**Prompt optimisé** : *Chef de projet.* Installer le statut « En ligne / Hors ligne » des amis dans la base et le publier (accord de Louis : « Oui, installe »).
**Fait** : base installée et contrôlée, phrase de confidentialité, publié (`f132c3f`).

## 2026-12-30 — « Partie trouvée » dans tous les menus (PC)
**Prompt optimisé** : *Développeur.* La recherche continue dans tous les menus (petite barre avec chronomètre et Annuler) ; l'animation puis Accepter / Refuser passent devant l'écran, où que soit le joueur.
**État** : animation validée par Louis (`partie-trouvee-anim`, `991fd78`) ; ajout transmis au Développeur (`partie-trouvee`).

## 2026-12-30 — toutes les pièces renforcées ? (PC)
**Prompt optimisé** : *Chef de projet.* Confirmer que toutes les pièces sont plus fortes, et expliquer pourquoi certaines toupies ne feraient plus de dégâts.
**Fait** : 111 pièces sur 135 nettement renforcées, 8 un peu, 16 presque pas (Élan, Rotation, Lames) ; choix de Louis attendu pour ces 16.

## 2026-12-30 — « Partie trouvée » en ligne, taille de l'arène (PC)
**Prompt optimisé** : *Chef de projet.* Installer « Partie trouvée » sur le serveur et la publier ; donner la taille de l'arène contre les gobelins et en défi.
**Fait** : installée (23 fonctions identiques au fichier), 643 contrôles serveur et 193 contrôles d'écran bons, publiée (`f51cf18`). Arène : rond de 1,10 m de diamètre partout ; bord trampoline : carré de 97,5 cm.

## 2026-12-30 — son et effet à l'arrivée d'un message (PC)
**Prompt optimisé** : *Développeur.* Petit son et effet visuel quand un ami écrit ; simple point, sans son, pour le chat général ; discret pendant un lancer ou un duel.
**État** : lancé (`message-recu`).

## 2026-12-30 — Tirelire trop forte (PC)
**Prompt optimisé** : *Équilibreur.* Baisser les intérêts de la Tirelire (achats et pièces) : garder les 5 % de base, mais ne plus atteindre 40 à 50 % aussi vite.
**Mesuré** : 1 point = +0,96 %, un achat commun = +2,9 % ; 13 achats = 42,5 % ; meilleures pièces au niveau 5, sans achat = 62,7 %. **État** : lancé (`tirelire-31-12`).

## 2026-12-30 — comment joue le joueur Tirelire des mesures (PC)
**Prompt optimisé** : *Équilibreur.* Le joueur Tirelire prend les augmentations de Tirelire, n'achète que de la Tirelire, empile le plus possible, esquive ou va au contact selon les stats adverses pour perdre le moins de PV, et investit dès que ses PV deviennent dangereux.
**État** : transmis (`tirelire-31-12`) ; ce joueur reste dans le banc pour les prochains réglages.

## 2026-12-30 — Tirelire : seuil de 42 PV et pièces jugées sur la partie entière (PC)
**Prompt optimisé** : *Équilibreur.* Le joueur Tirelire investit à partir de 42 PV. Juger les pièces d'intérêts sur le résultat complet (PV perdus, argent vraiment touché, place finale), pas sur leur taux seul ; la Tirelire doit rester intéressante.
**État** : transmis (`tirelire-31-12`).

## 2026-12-30 — Tirelire : 15 % au maximum avec les pièces (PC)
**Prompt optimisé** : *Équilibreur.* Régler les pièces d'intérêts pour que le meilleur montage, tout au niveau 5 et sans achat, donne 15 % d'intérêts (5 % de base compris), au lieu de 62,7 %. Malus baissés dans la même proportion.
**État** : transmis (`tirelire-31-12`).

## 2026-12-30 — Tirelire : plutôt 15 à 20 % (PC)
**Prompt optimisé** : *Équilibreur.* La cible n'est pas fixe : 15 à 20 % d'intérêts pour le meilleur montage au niveau 5, en partant de 20 % puisque ces pièces gardent de lourds malus.
**État** : transmis (`tirelire-31-12`).

## 2026-12-30 — arène de 1,10 m à 1 m (PC)
**Prompt optimisé** : *Développeur.* Passer l'arène de 110 à 100 cm (gobelins et duels) et baisser du même ratio (0,909) le Diamètre et les Lames déployables. *Équilibreur* : vérifier ensuite toutes les stats sur la nouvelle taille.
**Prévu** : toupie de base 10,6 → 9,6 cm ; achat commun de Diamètre +1,74 → +1,58 cm ; de Lames déployables +0,52 → +0,47 cm. **État** : transmis (`arene-1m`), après le son des messages.

## 2026-12-30 — l'arène avant la Tirelire, et groupes de discussion (PC)
**Prompt optimisé** : 1) *Équilibreur.* Passer l'arène à 1 m d'abord, puis mesurer la Tirelire dessus : plus de contacts, donc plus de dégâts, donc une Tirelire déjà un peu moins forte. 2) *Développeur.* Permettre des conversations de groupe entre amis, où tout le monde se parle en même temps.
**État** : transmis (`arene-1m`, puis `tirelire-31-12` ; `groupes-amis`). Le SQL des groupes demandera l'accord de Louis.

## 2026-12-30 — choix du build après « Partie trouvée » (PC)
**Prompt optimisé** : *Développeur.* Une fois que tous les joueurs ont accepté et sont dans la partie, ouvrir chez tous un écran de choix du build pendant 20 s ; chacun valide, puis la partie se lance (tout de suite si tous ont validé).
**État** : transmis (`choix-build`, après l'arène).

## 2026-12-30 — duels en ligne fluides (PC)
**Prompt optimisé** : *Testeur* puis *Développeur.* Supprimer les saccades et les sauts des combats en ligne : mesurer si le réseau ou l'affichage est en cause, trouver la solution et l'appliquer.
**Constat dans le code** : le joueur qui calcule le duel envoie les positions 10 fois par seconde par un relais public gratuit. **État** : mesure lancée (`mesure-duel-ligne`), correction ensuite (`duel-fluide`).

## 2026-12-30 — arène à 1 m : la toupie de base garde sa taille (PC)
**Prompt optimisé** : *Équilibreur.* Réduire seulement l'arène, pour avoir plus de rebonds sur les bords et plus de contacts. La toupie de base reste à 10,6 cm ; seuls les points de Diamètre et de Lames déployables baissent de 9 %.
**État** : correction transmise (`arene-1m`), elle annule la réduction de la toupie de base.

## 2026-12-30 — tout le jeu plus fluide (PC)
**Prompt optimisé** : *Artiste* (affichage) et *Développeur* (réseau des duels). Rendre le jeu nettement plus fluide, en exploitant mieux la carte graphique et le processeur du joueur, sans perdre en beauté ni changer les règles. Mesurer d'abord, corriger les plus gros coûts ensuite.
**Constat** : le rendu principal demande déjà la carte graphique puissante. **État** : lancé (`jeu-fluide`) ; `duel-fluide` passe avant le choix du build.

## 2026-12-30 — régler le matchmaking (PC)
**Prompt optimisé** : *Développeur*. Corriger la recherche de partie : tous ceux qui acceptent entrent dans la même partie, avec un seul hôte, même sur un appareil lent ; ensuite seulement, 20 s pour choisir et valider son build.
**État** : `partie-trouvee-lent` à finir en premier et à publier seul ; `choix-build` avancé, juste après le décor de l'arène. Son des messages publié (version c694f96d).
**Précision de Louis** : « on lance tous en même temps, on a tous la même partie, mais à chaque fois il y en a un qui reste bloqué […] ou alors on n'est pas réellement dans la même partie ». **Défaut trouvé** : chaque joueur garde le premier relais qui répond ; sur deux relais différents, deux joueurs ne se voient jamais (vérifié). Correction demandée au Développeur (tous les relais à la fois, un seul hôte), essai à 4 joueurs par le Testeur (`essai-matchmaking`).

## 2026-12-30 — le chat sur l'écran « Défier un ami » (PC)
**Prompt optimisé** : *Développeur interface*. Rendre les messages accessibles sur l'écran « Défier un ami », salon ouvert compris, sur PC et téléphone, sans couvrir un bouton ni quitter le salon.
**Fait** : le chat n'était prévu que sur l'accueil et en partie ; il s'affiche aussi ici, sur fond presque opaque. Essai `outils/chat-defi-ecran.mjs` : 21/21. Publication après les essais complets du chat.

## 2026-12-30 — Alt+Tab et changement d'application (PC)
**Prompt optimisé** : *Développeur gameplay et réseau*. Quitter la fenêtre (Alt+Tab) ou l'application puis revenir ne doit plus bloquer ni dérégler le jeu : menu, recherche, « Partie trouvée », gobelins, boutique, duel, en ligne (hôte ou invité), PC et téléphone.
**Fait** : cause lue dans le code (tout avance avec les images, arrêtées quand la fenêtre est cachée). Confié au Développeur, branche `alt-tab`, juste après le matchmaking. Seul contre les bots : la partie continue d'attendre le joueur.

## 2026-12-30 — les stats de base ont-elles la même chance d'apparaître ? (PC)
**Prompt optimisé** : *Équilibrage de la boutique*. Vérifier que les stats de base sortent toutes aussi souvent en boutique, surtout les lames.
**Fait** : oui, déjà le cas. 400 000 boutiques tirées avec le vrai code : 14,6 à 14,8 % par boutique pour chaque stat, lames 14,7 % (seul le Nid, jamais commun, sort moins). Rien de changé : les lames sont plus chères depuis le 30/12, pas plus rares.

## 2026-12-30 — la rareté du 1er achat change-t-elle le prix du 2e ? (PC)
**Prompt optimisé** : *Économie de la boutique*. Confirmer que la rareté d'un achat n'influe pas sur le prix du suivant.
**Fait** : confirmé avec le vrai calcul : après un 1er achat de lames commun, rare, épique ou légendaire, le 2e coûte toujours 142 / 185 / 227 / 312 selon SA rareté. Rien de changé.

## 2026-12-30 — toutes les stats ont-elles la même évolution de prix ? (PC)
**Prompt optimisé** : *Économie de la boutique*. Dire si le prix de chaque stat monte de la même façon d'achat en achat.
**Fait** : oui, même courbe pour toutes (2e achat ≈ ×2,8 ; 5e ≈ ×13 ; 10e ≈ ×47), seul le prix de départ change (de 8 💰 Coup de pouce à 56 💰 Laser) ; exceptions : Nid et Multi-lancer. **Erreur corrigée** : les coûts cumulés de Tirelire donnés plus tôt (5 achats 213 💰, 10 achats 851 💰) étaient faux ; vrais : 605 et 3 687 💰. Les taux étaient justes.

## 2026-12-30 — grande page d'équilibrage de la nuit (PC)
**Prompt optimisé** : *Équilibreur*. Lancer beaucoup de parties avec huit toupies de base et des achats variés, relever la place finale selon les achats, classer toutes les stats ; vérifier surtout Nid et Coup de pouce (pas assez chers ?), Chance et Trèfle doré (trop forts ?).
**Fait** : tableau existant relu (683 parties, arène de 1,10 m, moitié de l'argent dans une stat) : Coup de pouce 4,04, Trèfle doré 4,80, Chance 5,11, Nid 7,60 de place moyenne (1 = meilleur). Il ne voit pas les petites doses ni les mélanges : nouveau protocole « achats libres » confié à l'Équilibreur, sur l'arène de 1 m, après la Tirelire. Aucune valeur changée.

## 2026-12-30 — la toile d'araignée ne freine plus que le déplacement (PC)
**Prompt optimisé** : *Développeur*. La toile d'araignée ralentit seulement la vitesse de déplacement de la toupie touchée, plus sa vitesse de rotation ; textes et aide à jour, puis force remesurée.
**Fait** : règle changée (branche `toile-deplacement`, interrupteur `__TOILE_ROTATION_30_12`). Avant : − 1,3 % de rotation × la force à chaque toile. Frein du déplacement et pièges des gobelins inchangés. Essai en vraie physique `tests/toile-deplacement.mjs`. Textes français et anglais, note de version. Force de la Toile à remesurer dans la page d'équilibrage de la nuit. Publiée avec la première partie du matchmaking (joueur en retard).

## 2026-12-31 — Tirelire : ce sont les achats qui rapportent trop (PC)
**Prompt optimisé** : *Équilibrage*. Louis jouait une toupie sans aucune Tirelire : ce sont ses achats en partie qui rapportaient beaucoup trop. Les achats et les pièces doivent baisser ensemble, par la table POINT.
**Fait** : la baisse des seules pièces (× 0,26) est retirée avant publication. Une vraie partie retrouvée dans le relevé : aucune pièce à Tirelire, 5 achats, 33,9 % d'intérêts, 5 259 💰 d'intérêts contre 4 874 💰 de gobelins. Quatre valeurs du point à mesurer (1,35 / 0,7 / 0,5 / 0,35) avec un joueur qui garde vraiment son argent. L'arène de 1 m sort sans attendre.

## 2026-12-31 — Arène de 1 m et jeu plus fluide en ligne (PC)
**Prompt optimisé** : *Publication*. Mettre en ligne l'arène de 1 m (toupies de base inchangées, Diamètre et Lames déployables réduits du même rapport par la table) et la fluidité de l'affichage, sans changer les règles.
**Fait** : en ligne et vérifié sur les deux sites (`a508784`, 0 h 50). Tirelire inchangée en attendant sa nouvelle valeur. Contrôle des critiques corrigé : les identifiants tirés au hasard par three.js sont mis à part ; à hasard égal, la partie est identique. Duel simple au téléphone : aucun gain prouvé, à essayer sur un vrai appareil.

## 2026-12-31 — Matchmaking : tous dans la même partie (PC)
**Prompt optimisé** : *Réseau*. Après « Partie trouvée », tous ceux qui acceptent doivent arriver dans la même partie, même avec un relais lent, coupé, ou un ami sur l'ancienne version.
**Fait** : le jeu se connecte à deux relais à la fois et ignore les doubles ; un relais perdu ne coupe plus la partie ; un ordre perdu est redemandé ; l'attente dit combien de joueurs manquent. Essais avec les vrais relais. Pas encore essayé avec de vrais téléphones.

## 2026-12-31 — Tirelire : un point vaut 0,35, en ligne (PC)
**Prompt optimisé** : *Équilibrage*. Baisser la Tirelire par la table POINT, achats, augmentes et pièces ensemble ; cible de Louis : 15 à 20 % avec les meilleures pièces au niveau 5, sans la rendre inutile.
**Fait** : 1,35 → 0,35, en ligne (`966b444`). Achat commun +2,9 → +0,75 % ; meilleures pièces niveau 5 : 62,7 → 20 %. Mesures dans docs/TIRELIRE-31-12.md. Empiler dès le début avec les pièces de départ devient un mauvais choix ; les trois augmentes de Tirelire ne donnent plus que +1,2 à +1,7 %.

## 2026-12-31 — Changer de fenêtre ou d'application sans casser la partie (PC)
**Prompt optimisé** : *Développeur réseau*. Un Alt+Tab sur PC, ou un changement d'application sur téléphone, ne doit plus figer, désynchroniser ni bloquer une partie en ligne.
**Fait** : sur PC, la partie en ligne continue page cachée (`src/horlogeFond.js`) ; sur téléphone, reconnexion dès le retour ; plus de lancer coincé, de rafale de sons ni d'image noire. Seul contre les bots, la partie attend. Retour en arrière : `__SANS_FOND_31_12`. Pas essayé sur un vrai téléphone.

## 2026-12-31 — Choix du build après « Partie trouvée » (PC)
**Prompt optimisé** : *Développeur*. Accepter une partie ne demande plus de build : une fois tous les joueurs arrivés, chacun a 20 s pour choisir et valider le sien, puis la partie se lance.
**Fait** : écran « Choisis ton build » (`src/choixBuild.js`), même compte à rebours chez tous, départ dès que tous ont validé, build équipé gardé à la fin du temps ; retard, rechargement, départ et ancienne version couverts. Retour en arrière : `__SANS_CHOIX_BUILD_31_12`.

## 2026-12-31 — Classement de toutes les stats et trois réglages (PC)
**Prompt optimisé** : *Équilibreur*. Lancer une grande page d'équilibrage avec des toupies de base, classer chaque stat selon la place finale des joueurs, vérifier Nid, Coup de pouce, Chance et Trèfle doré, corriger par la table ou le prix.
**Fait** : 28 stats classées ; Inertie 37 → 64 💰, Lames déployables 19 → 30 💰, Tourbillon 1,5 fois plus fort à portée égale ; 41 pièces suivent. Nid, Chance et Trèfle doré plutôt faibles : inchangés, choix de Louis. docs/STATS-31-12.md.

## 2026-12-31 — Duels en ligne plus fluides (PC)
**Prompt optimisé** : *Développeur réseau*. Supprimer les sauts et le ralenti des duels entre joueurs, sans service payant ni connexion directe entre inconnus, en mesurant avant et après.
**Fait** : positions envoyées 20 fois par seconde par les deux relais, avec les positions intermédiaires ; affichage qui absorbe pertes et pics ; duel à vitesse normale même si un appareil rame. Téléphone simulé : plus grand saut 27 → 2 cm. Pas essayé sur un vrai téléphone. Retour en arrière : `__DUEL_FLUIDE_AVANT_31_12`.

## 2026-12-31 — Conversations de groupe entre amis (PC)
**Prompt optimisé** : *Développeur*. Permettre de réunir plusieurs amis dans une même conversation du chat, 8 personnes au plus, avec les mêmes protections que les messages privés.
**Fait** : groupes installés dans la base, publiés sur les deux sites et ouverts à 13 h 37 ; phrase de confidentialité ajoutée. Pas encore essayé avec de vrais comptes. Retour en arrière : `__SANS_GROUPES_31_12` ou réglage `ouvert_groupes` = 0.

## 2026-12-31 — Petit bouton Discord au téléphone (PC)
**Prompt optimisé** : *Développeur interface*. Au téléphone, « Rejoins-nous sur Discord » recouvre « Build 1 » : en faire un petit bouton à part, sans aucun chevauchement.
**Fait** : bouton rond dans la colonne de droite (en haut à gauche sur petit écran en classé), nom du build dégagé des modes ; 11 tailles d'écran simulées sans chevauchement, PC inchangé. Retour en arrière : `__DISCORD_LARGE_AVANT_31_12`.

## 2026-12-31 — Nid plus cher, Chance plus faible (PC)
**Prompt optimisé** : *Équilibreur*. Le Nid est trop fort quand on nettoie tous les gobelins, la Chance est forte si on la prend tôt : premier achat du Nid à 8 💰, achat commun de Chance à 7 %, en ligne directement.
**Fait** : Nid deux fois plus cher à toutes les raretés (pièces divisées par deux), Chance 10 → 7 % au même prix ; publié sur les deux sites, une partie démarre sans erreur. Retour en arrière : `__NID_CHANCE_AVANT_31_12`.

## 2026-12-31 — Demi-achats des stats chères (PC)
**Prompt optimisé** : *Équilibreur et développeur*. 75 💰 pour un premier achat de Lames, c'est trop au début : vendre par moitié toutes les stats chères, prix et équilibrage décidés par le chef de projet, mesurés avant publication.
**Fait** : Lames, Inertie, Feu, Blocage, Laser et Amplification par moitié (24 à 37 💰 le premier) ; Lames à 75 💰 les 3 points au lieu de 48, pièces à Lames ajustées ; publié sur les deux sites. Partie en ligne entre deux versions non jouée. Retour en arrière : `__ACHATS_ENTIERS_AVANT_31_12`, `__LAMES_PRIX_AVANT_31_12`.

## 2026-12-31 — Ancienne boutique supprimée (téléphone)
**Prompt optimisé** : *Développeur Three.js*. Supprimer définitivement, du décor et du code, l'ancienne boutique visible derrière la toupie dans l'atelier ; ne toucher ni à l'onglet Boutique, ni aux prix, ni aux données des joueurs.
**Fait** : vieux comptoir (mur violet, enseigne, étagère, deux boîtes, deux lumières), sa caméra et son interrupteur retirés. Atelier, achat, ouverture et retour essayés en 375×812 et 1280×800, sans erreur, y compris quand le magasin 3D ne se charge pas (le panneau suffit pour acheter). Publié sur les deux sites. Non essayé sur un vrai téléphone. Retour en arrière : version `5b0f793`.

## 2027-01-01 — Ombre du lanceur trouée dans l'atelier (téléphone)
**Prompt optimisé** : *Développeur Three.js*. Trouver pourquoi l'ombre du lanceur a un trou et un bord coupé net dans l'atelier (vidéo iPhone), corriger seulement cela, sans changer lumière, couleurs, caméra ni équilibrage.
**Fait** : la caméra d'ombre de la lampe ignorait tout ce qui est à moins de 50 cm d'elle, or le haut du lanceur est à 41 cm (32 cm en vue éclatée). Limite à 5 cm, biais ajusté, carte d'ombre de 512 à 1024. Distance mesurée avec les 13 engrenages et 12 ressorts ; images comparées sur 12 angles et 3 zooms pour 3 lanceurs et la toupie. La vue éclatée a maintenant une ombre aussi. Lampe des parties non touchée. Fluidité non mesurée sur un vrai téléphone. Retour en arrière : `__OMBRE_ATELIER_AVANT_01_01`.

## 2027-01-01 — Chance prise tôt et Nid d'un joueur qui nettoie tout (PC)
**Prompt optimisé** : *Équilibreur*. Mesurer, sans rien changer, la Chance achetée tôt puis arrêtée à 50-60 % et le Nid avec un joueur qui tue tous les gobelins.
**Fait** : par les achats, 50 % de Chance n'est jamais atteint à temps et fait perdre ; la Couronne à amulettes niveau 5 donne 53 % à elle seule et ses trois porteurs gagnent 93 % des parties (4 couronnes comparées sur 35). Nid : 40 % de victoires si tout est tué (cas idéal, 3,8 lancers de plus par manche), dans la marge pour un joueur normal. Branche `chance-nid-joueurs-01-01` (e4c1988), docs/CHANCE-NID-01-01.md, pas fusionnée. Récompenses de rang de décembre vérifiées : données aux 3 joueurs classés revenus. Décision attendue de Louis : doubler le prix de la Chance (non mesuré).

## 2027-01-01 — Chance divisée par deux dans la table (téléphone)
**Prompt optimisé** : *Équilibreur*. Diviser la Chance en revoyant sa valeur dans le tableau des points, sans diminuer aucun malus ; mesurer que la Couronne à amulettes n'écrase plus les parties, puis publier.
**Fait** : un point de Chance vaut 0,35 au lieu de 0,7 (remplace l'idée du prix doublé, qui aurait touché d'autres bonus). Lot commun 7 → 3,5 % au même prix ; Couronne à amulettes niveau 5 : 53 → 26,5 % de Chance, 54,5 → 16,7 % de victoires ; 1 370 malus identiques. Acheter de la Chance n'aide plus à gagner. Publié sur les deux sites (`ece86e1`). Retour en arrière : `__CHANCE_AVANT_01_01`.
**Trouvé en publiant** : une sauvegarde abîmée sur l'appareil pouvait faire remplacer la bonne copie en ligne par une vide ; corrigé, essai rendu fiable (tests/comptes-tutoriel.mjs, cas 7).

## 2027-01-02 — Mes cartons (téléphone)
**Prompt optimisé** : *Développeur interface*. Rendre l'ouverture des cartons évidente : bouton avec le nombre à ouvrir, toujours visible au menu et en haut de la boutique ; séparer les cartons en écrous et en euros ; prix, chances et paiement inchangés.
**Fait** : bouton « 📦 Mes cartons » avec pastille à l'accueil (un appui les ouvre), stock en haut de la boutique, deux rangées. Essai 88/88 (PC, téléphones simulés, 0, 1 et 37 cartons), tutoriel complet, publié sur les deux sites (`4b16950`). Non essayé sur un vrai téléphone. Retour en arrière : `__MES_CARTONS_AVANT_02_01`.

## 2027-01-02 — Animations de dégâts et onglet Cosmétiques (téléphone)
**Prompt optimisé** : *Développeur interface*. À la fin des duels, pouvoir choisir une autre animation de dégâts (petites boules, laser, et d'autres), dans un onglet « Cosmétiques » de la boutique, avec aperçu et bouton « Équiper » ; purement visuel, mêmes points de vie, même durée ; prix à proposer, rien en vente avant l'accord de Louis.
**Fait** : boulets d'acier, laser, foudre et marteau ; « Gouttes » reste gratuite et par défaut ; l'adversaire voit l'animation de celui qui frappe. Branche `cosmetiques-pv` (`89b6508`), onglet caché en ligne. Prix proposés : 300 et 450 écrous. Non essayé : vrai téléphone, mêlée, partie classée.
