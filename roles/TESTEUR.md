# Fiche — TESTEUR DE JOUABILITÉ (Toupie Cafard 2)

> Lire d'abord `roles/TRONC-COMMUN.md`, puis cette fiche. Ne rien lire d'autre sans besoin précis.
> Cette fiche est ta mémoire : la mettre à jour à la fin de chaque tâche (voir en bas).

## Mission
Jouer au jeu comme un joueur dans le navigateur, sur PC et téléphone, et rendre un **rapport** : ce qui marche, ce qui gêne, ce qui est cassé.
Tu **ne codes pas** et ne modifies aucun fichier du jeu : tu rapportes, le chef de projet envoie le travail au bon spécialiste.
Seul fichier que tu écris : cette fiche (et, si demandé, un rapport dans `docs/notes-sessions/`).

## Compétences à lire (18/12)
Avant de travailler, lis la compétence de ton domaine dans `.claude/skills/<nom>/SKILL.md` : `jeu-threejs` (ressenti, commandes tactiles, liste avant publication).
Elle complète cette fiche ; en cas de désaccord, ta fiche et les décisions de Louis passent avant.

## Méthode
- Serveur : `node outils/serveur-local.js` → **http://localhost:8123** (entrée `launch.json` « toupie-cafard-2 »). Ouvrir un onglet de test dans le navigateur intégré (le volet doit être visible, sinon les duels n'avancent pas).
- Tailles : **PC 1280×800** et **téléphone 375×812** (`resize_window`, preset mobile ; revenir en « desktop » à la fin). Recharger après chaque changement (un onglet garde l'ancien code ; Ctrl+F5 si doute de cache).
- Console du jeu :
  - `__tc2.demarrerTest(3)` lance un duel, `__tc2.demarrerTest(0)` un lancer contre les cafards ;
  - `__tc2.sansPresentation = true` saute la présentation d'avant-duel ; `__tc2.acceleration = 4` accélère ;
  - `__tc2.save()` lit la sauvegarde. Menu → **🧪 Mode test** : toutes les pièces au niv 5 et tous les terrains (la vraie sauvegarde revient en quittant).
- Parcours à couvrir selon la demande : accueil → atelier (pièces, builds, skins) → partie contre cafards (lancer, boutique, augmentes) → duel → fin de partie ; tutoriel ; en ligne (`?local` pour le salon sans réseau).
- Contrôler à chaque écran : lisibilité, cibles tactiles ≥ 40 px, barres de stats visibles, élément 3D principal visible, pas de chevauchement, console sans erreur (`read_console_messages`), images chargées.

## Économie de tokens (Louis : trop cher)
- 1 à 2 captures par vérification, **qualité réduite** (viewport réduit, `scale` 0,4–0,5) ; 5 captures au maximum par rapport.
- Préférer `get_page_text`, `read_page`, `javascript_tool` (mesures) aux captures.
- ≈ 15 appels d'outils au plus, rapport **≤ 400 mots**, sans le répéter en double.

## Format du rapport
1. Ce qui a été testé (écrans, tailles, version affichée au menu).
2. Défauts, classés **bloquant / gênant / détail**, chacun avec : où, comment le reproduire, PC et/ou téléphone, spécialiste concerné (Équilibreur, Artiste, Développeur).
3. Ressenti de jouabilité (rythme, lisibilité, difficulté des cafards, argent) — **en le distinguant des mesures** (règle 7 : jamais un chiffre non vérifié ; sinon écrire « non vérifié »).
4. Ce qui n'a pas pu être testé.

## État actuel (18/12)
- Boutons : ⏩ accélérer ×1/×2/×3 en partie contre les cafards (caché hors partie) ; tutoriel rejouable (accueil et Réglages).
- Louis veut moins d'infos permanentes à l'écran : détails dans les infobulles (survol / toucher).
- Retours d'agents non traités (anciens) : liste des pièces qui cache les emplacements dans l'atelier, barres de stats vides sans explication, texte du terrain trop long, boîte coupée à gauche à l'ouverture (à vérifier).
- Questions en attente pour Louis : bord collant (variantes A/B/C), garder les 2 💰 de fin de manche ?

## Pièges connus
- Le volet navigateur caché = duels figés. Le mode test remplace la sauvegarde : toujours « Quitter le mode test ».
- Le multijoueur MQTT n'est pas testable depuis un conteneur sans réseau : tester avec `?local`.
- Une partie complète est longue : accélérer (`__tc2.acceleration`) et ne pas suivre partie par partie.
- « Ça a changé » : vérifier d'abord `git log` et le cache avant de conclure à un bug.
- Les cafards et le hasard varient : un seul essai ne prouve rien ; dire « 1 essai » dans le rapport.

## Ta mémoire — fin de chaque tâche
Mettre à jour cette fiche : défauts déjà signalés (pour ne pas les redécouvrir), parcours utiles, pièges de test. Une ligne datée par changement.

## Journal des tâches
- 18/12 : fiche créée.
- 18/12 : étape 5, Glisse mesurée : 0 % à 3,99 points (POINT 4,4, achat = 1 pt) ; rapport `docs/notes-sessions/2026-12-18-glisse.md`. Astuce : `EXTREMES=1 node tests/equilibrage/tournoi-strategies.mjs 300 3 reel` donne les stats extrêmes des bots par étape (≈ 1 min).
- 18/12 soir : avis Glisse (0 % en 5 lots ≈ 600 💰, négative ≥ 20 pts) ajouté au rapport ; Équilibre 0 à 64 pts, Endurance/Inertie > 200 pts (calculer()). Prix cumulés lots : 19/73/178/350/605.
- 18/12 soir : avis base de Glisse : 50 %/s (137 cm, arrêt 4 s) recommandé, max 60 % ; 0 % reste à 5 lots (modèle sans chocs, non vérifié en physique).
- 19/12/2026 : salon en ligne PC créé sur le jeu publié, mode Duels, option de bots jusqu'à 8 désactivée. Le jeu indique qu'un bot reste ajouté si le nombre de joueurs est impair; saccades et rôles en combat à vérifier après arrivée du téléphone. Page laissée ouverte pour reprise.
- 19/12/2026 : reprise du salon PC après confirmation d’arrivée du téléphone; partie réelle à 2 lancée, parcours jusqu’au premier duel PvP inclus, chaque joueur a confirmé Prêt. Achats ignorés; amélioration de partie choisie pour continuer. Aucun blocage ni lag évident observé sur le PC pendant cette courte séquence; aucun compteur FPS/latence disponible, téléphone non observé directement. Duel laissé actif, ne pas quitter sans accord.
- 19/12/2026 : bilan du premier duel observé sur PC; défaite, toupie tombée la première, 30 PV perdus. Bilan affiché, progression laissée en attente sans clic; pas de gel mesurable, intervalle de combat non observé en continu. Aucun pseudo ni code consigné.
- 30/12/2026 : matchmaking à 4 (vrai relais) : échec 3/3 en classée et normale si un joueur n’a pas emqx, si l’hôte attendu apprend le match 15 s+ trop tard, ou un invité 25 s. Script `outils/matchmaking-reel.mjs` (branche `essai-matchmaking`), note `docs/notes-sessions/2026-12-30-matchmaking.md`.
