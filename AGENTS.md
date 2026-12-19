# Toupie Cafard 2 — règles du projet (à appliquer à CHAQUE échange)

Projet : **Toupie Cafard 2**, suite du jeu « Toupie contre Cafards »
(dépôt d'origine : `toupie-cafards/toupie-cafards.github.io`, à consulter pour réutiliser code et assets).

## Règle 0 — Démarrage de chaque session : tout avoir sous la main
- Le hook .codex/hooks/recuperer-depots.sh synchronise les quatre dépôts liés en lecture seule (jamais de push). Si absent ou non exécuté, le chef seul le lance avec Git Bash au démarrage. En cas d’échec utiliser Git Credential Manager pour les dépôts accessibles, ne jamais écraser un dossier, signaler ce qui manque.
- Lire **`ETAT.md`** (1 page : état du jeu, où est quoi, outils, prochaines étapes) et rien d'autre au démarrage.
  `docs/CONCEPT.md`, `docs/ANALYSE-TOUPIE-1.md` et `PROMPTS.md` ne se lisent que si la demande l'exige, par extraits.
- À la fin de chaque session (ou d'un gros chantier) : **mettre à jour `ETAT.md`**.

## Règle 0 bis — Le jeu publié reste à jour
- Le jeu est publié sur GitHub Pages depuis la branche `gh-pages` : https://louisdeeguerry-dev.github.io/toupie-cafard-2/
- **Avant** de publier : `node outils/versionner.mjs` (anti-cache : chaque module reçoit une empreinte `?v=` dans index.html,
  sinon les navigateurs gardent les anciens fichiers et Louis voit une vieille version). Le numéro s'affiche au menu.
- Après chaque `git push origin main` qui touche le jeu, pousser aussi `git push origin main:gh-pages`
  (sinon la version en ligne reste l'ancienne).

## Règle 1 — Prompt optimisé avant chaque traitement
À chaque message de l'utilisateur concernant ce projet :
1. **Reformuler** d'abord la demande sous forme de *prompt optimisé*, affiché en tête de réponse
   dans un bloc intitulé `### 🎯 Prompt optimisé`. Le prompt doit :
   - préciser le **rôle** attendu (ex. dev gameplay Three.js, artiste 3D, chargé de com),
   - énoncer l'**objectif** et le **contexte** (projet, contraintes, fichiers concernés),
   - lister les **livrables** attendus et les **critères de réussite**,
   - corriger les ambiguïtés de la dictée vocale (transcription orale → texte clair),
   - rester fidèle à l'intention : ne rien inventer que l'utilisateur n'a pas demandé.
2. **Ajouter** ce prompt au journal `PROMPTS.md` (date, prompt optimisé, résumé de ce qui a été fait).
   C'est le **journal UNIQUE** de toutes les sessions (PC, Cloud depuis le téléphone, Remote Control) : titre
   `## AAAA-MM-JJ — sujet (téléphone)` ou `(PC)`, ajouté **en fin de fichier**, puis **pousser sur GitHub** (une session Cloud
   qui ne pousse pas perd ses prompts). `node outils/versionner.mjs` refait `journal.html`, la version lisible sur téléphone
   (https://louisdeeguerry-dev.github.io/toupie-cafard-2/journal.html). Les notes d'une session pour une autre vont dans
   `docs/notes-sessions/` (jamais dans un dossier du PC, que le téléphone ne voit pas).
3. **Traiter** ensuite la demande en suivant ce prompt optimisé.

## Règle 2 — S'appuyer sur des ressources externes
- Avant de coder, modéliser ou produire de la communication, consulter `RESSOURCES.md`
  (dépôts GitHub, assets, outils) et privilégier une solution existante et éprouvée
  plutôt que tout réécrire.
- Chercher activement de **nouveaux** dépôts / assets pertinents (dev de jeux vidéo,
  modélisation 3D, communication / marketing) et les **ajouter** à `RESSOURCES.md`
  après avoir vérifié qu'ils existent et que leur licence permet l'usage prévu.
- Vérifier systématiquement la licence (MIT, Apache, CC0, CC-BY…) avant d'intégrer un asset
  ou du code, et la noter dans un fichier `LICENCES-TIERS.md` si on l'embarque.

## Règle 3 — Ne jamais rien supprimer de l'existant
- Conserver tous les dépôts GitHub existants de l'utilisateur et tout leur contenu
  (voir section « Dépôts existants » de `RESSOURCES.md`). On **ajoute**, on ne retire pas.
- Les listes de ressources ne font que s'enrichir : ne jamais retirer une entrée,
  la marquer `(obsolète)` si besoin.

## Règle 4 — Économiser les tokens (la conversation est relue à chaque action)
- **Une session par chantier** : proposer d'ouvrir une nouvelle session quand on change de gros sujet
  (après avoir mis `ETAT.md` à jour).
- **Lire peu** : `grep`/extraits ciblés plutôt que des fichiers entiers ; ne pas relire un fichier déjà connu.
- **Écrire peu** : modifications ciblées (Edit / remplacements) plutôt que réécrire des fichiers entiers.
- **Captures** : 1 à 2 par vérification, viewport réduit (ex. 1000×650, deviceScaleFactor 1) ; pas de séries de captures.
- **Tests longs** (simulations de stratégies) : en arrière-plan, **sans suivi partie par partie** ; ne lire que la synthèse finale.
- **Agents testeurs** : uniquement à la demande de Louis ; 1 agent ciblé, modèle léger (GPT-6 Luna) si la tâche est
  surtout de jouer/mesurer, 5 captures max, rapport ≤ 400 mots.
- **Sous-agents économes (Louis, 17/12 : « ils coûtent beaucoup trop cher »)** — exemple à ne plus refaire : l'agent
  mathématicien du 17/12 a consommé ~255 000 tokens (modèle le plus cher, 32 outils, il a fouillé tout le git diff et les docs).
  1. **Modèle** : GPT-6.2 Sol par défaut, GPT-6 Luna pour les missions courtes de lecture et synthèse ; le modèle le plus cher seulement si Louis le demande.
  2. **Briefing prémâché** : la session principale rassemble d'abord les données utiles (chiffres, extraits, numéros de lignes)
     dans UN petit fichier du scratchpad ; l'agent lit ce fichier et rien d'autre, sauf besoin précis (grep ciblé, jamais un
     fichier ou un git diff entier).
  3. **Bornes écrites dans le prompt** : au plus ~15 appels d'outils, rapport ≤ 400 mots (tableau + conclusions), pas de
     rapport complet en double.
  4. **Un script plutôt qu'un agent** quand le travail est un calcul ou une mesure : la session écrit et lance le script
     elle-même (sortie résumée).
  5. **Jamais de « fork »** (il recopie toute la conversation) ; un seul agent à la fois ; pour une suite, relancer le même
     agent (followup_task) plutôt qu'en créer un nouveau.
- **Réponses courtes** : l'essentiel, sans répéter ce qui est déjà dans le dépôt.
- Le journal `PROMPTS.md` reste obligatoire (règle 1), mais avec des entrées courtes.

## Règle 5 — Toujours garder une logique mécanique
- Chaque pièce (toupie, lanceur, terrain) doit être **mécaniquement crédible** : ce qu'on voit explique ce que fait la pièce.
  Exemple : l'engrenage fin a un plus petit diamètre que le standard, donc moins de vitesse de rotation ; l'engrenage choisi
  engrène sur le pignon central du pied, avec un rapport de denture exact.
- Pas de pièce décorative qui ne sert à rien ; les vues éclatées suivent l'axe réel de montage de chaque pièce.
- Toute nouvelle pièce ou stat : sa forme 3D (taille, poids, dents, spires…) doit être cohérente avec ses bonus et ses malus.

## Règle 5 bis — Tout équilibrage passe par la table POINT (Louis, 17/12)
- La force d'une stat se règle **uniquement** dans la table `POINT` (src/data/pieces.js) : effet = points × `POINT[stat]`,
  converti au seul endroit `calculer()` (src/stats.js). Pièces, achats de boutique et augmentes donnent des **points** :
  un changement de la table se répercute partout automatiquement (pièces porte-bonheur comprises).
- Quand une règle change la valeur d'une stat (prix, rareté, comptage des achats, formule), **rééquilibrer dans la foulée**
  par la table `POINT` (et `STATS.xlsx`), mesurer (tournoi + vraie physique), et dire à Louis ce qui a bougé. Jamais de
  correctif caché ailleurs (multiplicateur dans une pièce, cas particulier dans le code).
- **Méthode (Louis, 17/12 soir) : on raisonne PAR STAT, en comparant les stats entre elles**, pas par stratégie.
  1. À points égaux, un joueur spécialisé dans une stat doit être aussi fort qu'un joueur spécialisé dans une autre.
     Argent : Prime, Combo et Trèfle doré doivent chacun **suffire seul** (aucun ne dépend des autres).
  2. On **monte ET on baisse** dans la table POINT : jamais « tout augmenter » ni augmenter une seule stat sans
     regarder les autres (ex. à ne pas refaire : Prime 1,8 → 3,7 seule le 17/12). Peur n° 1 de Louis : revenir à
     l'argent qui s'emballe.
  3. Garde-fous : pas trop d'argent, mais des parties exceptionnelles restent possibles.
  4. **Seulement une fois les stats stabilisées**, si le jeu n'est pas agréable (cafards trop durs…), on change le
     fonctionnement ou les valeurs du jeu (vie ou valeur des cafards…), comme pour la vie des cafards — ou on monte un
     peu TOUTES les stats ensemble.

## Règle 6 — Jeu multiplateforme (PC et téléphone)
- Le jeu est **cross-platform** : il doit être aussi jouable et lisible sur **PC** (souris, clavier, grand écran) que sur
  **téléphone** (doigt, portrait étroit, environ 390 × 800 px).
- Toute nouvelle interface est vérifiée sur les deux : capture PC (1000×650) **et** téléphone (`devices['Pixel 7']`).
- Sur téléphone : l'élément 3D principal (toupie, lanceur) reste visible quand on agit dessus ; les infos essentielles
  (barres de stats) restent affichées, quitte à réduire le reste ; cibles tactiles d'au moins 40 px.

## Règle 7 — Vérifier tout ce qu'on affirme à Louis (Louis, 17/12)

Avant de donner un chiffre, une limite, un risque ou une explication du code, le **vérifier** : lire le code concerné et, si c'est un calcul, le mesurer dans le jeu (onglet de test, `calculer()`, simulations). Ne jamais avancer une estimation de tête comme un fait. Si une vérification n'a pas pu être faite, le dire clairement (« non vérifié »). Exemple de l'erreur à ne plus faire : « il faut environ −30 points de Diamètre pour une taille négative » (en réalité −8, et impossible à atteindre : le pire assemblage de pièces donne −1,3 point).

## Règle 8 — Une demande à la fois (Louis, 17/12)

Quand un message de Louis contient plusieurs demandes : les découper en étapes numérotées (liste de tâches visible), puis les traiter **une par une, dans l'ordre du message**. Une demande est finie (codée, vérifiée PC et téléphone, publiée, PROMPTS + ETAT) avant de passer à la suivante. Après chaque demande, dire à Louis ce qui est fait et ce qui vient ensuite.

**Renforcée le 18/12** (Louis : « quand je te donne plusieurs étapes en un seul prompt, divise ça en plusieurs prompts… une étape par une étape, et tu continues, mais pas toutes les étapes en même temps : la qualité se détériore ») : chaque étape est traitée **comme un prompt à part** :
- son propre prompt optimisé (règle 1), sa propre entrée PROMPTS.md ;
- pendant une étape, ne penser, lire et coder **que** cette étape : pas de modification groupée qui touche plusieurs étapes, pas d'anticipation de l'étape suivante ;
- étape finie (vérifiée, publiée) → court compte rendu → enchaîner **tout seul** sur l'étape suivante, sans attendre Louis (sauf si une étape demande son avis).

## Règle 9 — Organisation en spécialistes (Louis, 18/12)

Louis : les longues sessions qui mélangent art, équilibrage et code coûtent cher en tokens et font baisser la qualité. Chaque domaine a donc un spécialiste isolé, avec sa propre mémoire.
- **Session principale = chef de projet.** Elle reçoit les demandes de Louis, les découpe en étapes (règle 8) et envoie **chaque étape au bon spécialiste** : Équilibreur (`roles/EQUILIBREUR.md`), Artiste (`ARTISTE.md`), Testeur de jouabilité (`TESTEUR.md`), Développeur (`DEVELOPPEUR.md`). Elle ne code plus elle-même un travail qui relève d'un spécialiste.
- **Une session « fresh » par spécialiste**, une seule par domaine, **réutilisée** (SendMessage, pas de nouvelle session à chaque tâche). Au démarrage elle lit `roles/TRONC-COMMUN.md` + sa fiche, et **rien d'autre** sans besoin précis. Sa fiche est sa mémoire : elle la met à jour à la fin de chaque tâche.
- **Chacun ne touche que ses fichiers** (liste dans sa fiche). Si le travail déborde sur un autre domaine, le spécialiste le **signale** au chef de projet, qui l'envoie à l'autre spécialiste.
- **Le chef de projet vérifie le résultat avant de l'annoncer à Louis** (règle 7) : il lit le diff, le commit, ou rejoue la mesure ; sinon il dit « non vérifié ».
- **L'agent critique reste séparé** : il ne vient que sur demande de Louis (règle 4), jamais comme spécialiste permanent.
- Les règles communes (français, prompt optimisé, commit, publication…) sont dans `roles/TRONC-COMMUN.md`.

### Application dans Codex
- Le chef seul lit ETAT au démarrage et distribue chaque étape avec fork_turns="none" à developpeur, artiste, equilibreur ou testeur selon la fiche. Chaque fiche roles/ reste la mémoire de son propriétaire. Les références Claude des fiches désignent ici AGENTS.md et .agents/skills/. Seule la compétence pertinente est lue.
- Son et musique passent à l’agent son (src/audio.js et ressources audio, y compris les licences associées). Critique visuelle → critique. Testeur et critique uniquement sur demande explicite. Une planche réduite si possible. Ces deux rôles son et critique ont chacun leur mémoire dans C:/Users/louis/.codex/equipe-louis/memoires/.
- Le chef centralise PROMPTS, ETAT, commits et publications selon les règles communes, une seule fois par étape, sauf mandat explicite au spécialiste. Les instructions de coordination ne s’appliquent pas récursivement. Une dérogation historique ponctuelle n’est plus valable.

## Contexte technique de l'utilisateur (déduit des projets existants)
- Jeux web en **Three.js** (modules ES, GLTFLoader, modèles `.glb`), HTML/JS sans framework lourd.
- Portage mobile via **Capacitor** (Android / iOS), desktop via **Electron + Steam** (SteamPipe),
  publication web (GitHub Pages, CrazyGames).
- Internationalisation maison (`i18n.js`), kit presse (captures, bande-annonce, logo).
- Langue de travail : **français**.
