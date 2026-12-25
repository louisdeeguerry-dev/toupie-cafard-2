# Discord « Toupie Royale » — plan (24/12/2026)

Demande de Louis : créer le serveur, le relier à Claude par un bot, mettre le lien dans le jeu, s'inspirer des meilleurs serveurs.
État (26/12) : serveur « Toupie Royale » en ligne, mode Communauté actif, invitation permanente vérifiée : https://discord.gg/Wjb8jkzSrG (salon bienvenue). Ne pas relancer `installer.mjs` sans avoir regardé le serveur. Reste : le bouton dans le jeu (`bouton-discord`, Artiste).

## Inspirations
Guide Discord pour les jeux, et exemples cités par Discord : Fortnite (catégories nouvelles, recherche d'équipe, discussion, bugs, aide), Deep Rock Galactic (vocaux de 4 places pour jouer, salon de créations), Rainbow 6 (salons de lecture soignés). Conseil commun : commencer avec PEU de salons.

## Salons
- **ACCUEIL** (lecture seule) : #bienvenue-et-règles, #annonces, #notes-de-version
- **LE JEU** : #discussion, #builds-et-astuces, #captures-et-clips
- **JOUER ENSEMBLE** : #cherche-des-joueurs (parties classées à 3 et plus, codes de salon), 2 vocaux de 8 places
- **AIDER LE JEU** : #bugs (forum, avec modèle), #idées (forum, avec votes)
- **COMMUNAUTÉ** : #hors-sujet, #english
- **ÉQUIPE** (privé) : #équipe, #journal-modération

## Rôles
Créateur, Modérateur, Testeur, Joueur ; au choix à l'arrivée : « Préviens-moi pour les parties classées », « Préviens-moi des nouveautés », Français, English.

## Sécurité
Mode Communauté, règles à accepter, AutoMod (spam, liens suspects, insultes) avec journal privé, double authentification pour l'équipe, personne sauf l'équipe ne peut écrire @everyone.
Le bot n'a que les droits utiles (gérer salons, rôles et serveur, écrire). Activer le mode Communauté par l'API demande « Administrateur » : Louis l'active à la main plutôt que de donner ce droit au bot.
Accueil (Onboarding) : au moins 7 salons par défaut, dont 5 où tout le monde peut écrire.

## Jeton du bot
Dans un fichier du PC, hors de tout dépôt, collé par Louis lui-même. Jamais affiché ni publié.

## Dans le jeu
Bouton Discord à l'accueil, dans les réglages et sur l'écran d'attente du classé ; invitation permanente.

Sources : https://docs.discord.com/developers/game-development/how-to-create-a-community-for-your-game ; https://discord.com/blog/the-game-developer-playbook-part-one-getting-started-on-discord ; https://discord.com/blog/the-game-developer-playbook-three-incredible-game-focused-communities ; https://docs.discord.com/developers/resources/guild
