# Comptes joueurs avec Supabase (23/12/2026)

Le code est prêt mais **désactivé** : `src/comptes-config.js` est vide, donc le jeu publié marche comme avant (sauvegarde dans le navigateur seulement). Rien n'a encore été testé avec un vrai projet Supabase.

## Ce que Louis doit faire (une fois)
1. Sur supabase.com, créer un projet (offre gratuite), région **Paris (eu-west-3)**. Le mot de passe de la base reste chez Louis, jamais dans le dépôt.
2. **Authentication → Sign In / Providers → Email** : laisser « Enable Email provider » et **couper « Confirm email »**. Les e-mails intégrés sont limités (2 par heure, seulement vers l'équipe) : sans un service d'e-mail à nous, pas de confirmation ni de « mot de passe oublié ».
3. **Authentication → URL Configuration** : Site URL = `https://louisdeeguerry-dev.github.io/toupie-cafard-2/`.
4. **SQL Editor → New query** : coller tout `docs/supabase/schema.sql`, puis **Run**.
5. **Project Settings → API Keys** : copier l'adresse du projet et la clé **publishable** (`sb_publishable_…`) dans `src/comptes-config.js`. **Jamais la clé secret** (`sb_secret_…`), ni dans ce fichier ni ailleurs dans le dépôt.
6. Demander à une session Claude de tester la vraie connexion (création, retour, deux appareils, suppression), puis de publier.

## Comment ça marche dans le jeu
- `src/comptes.js` : écran de compte à l'arrivée (créer un compte : pseudo, e-mail, mot de passe ; ou se connecter), avant l'accueil. On reste connecté au retour (session gardée par supabase-js dans le navigateur).
- La sauvegarde (`src/save.js`) reste dans localStorage ; elle est envoyée en ligne 4 s après un changement (envois regroupés), à la fermeture de l'onglet, au retour du réseau, et toutes les 30 s s'il reste un envoi en attente.
- Deux appareils : chaque sauvegarde en ligne a un numéro de version. Si les deux appareils ont changé chacun de leur côté, le joueur choisit laquelle garder (jamais d'écrasement silencieux).
- Première connexion : la progression déjà présente dans le navigateur est reprise si le compte est vide ; sinon elle est gardée de côté (`toupie-cafard-2-v1-sans-compte`).
- Deux comptes sur le même navigateur : la copie locale est marquée du compte (`toupie-cafard-2-compte`) et effacée à la déconnexion : jamais reprise par un autre compte.
- Panne réseau : on joue sur la copie locale ; l'envoi repart ensuite.
- Réglages : pseudo affiché, « Se déconnecter », « Supprimer mon compte » (confirmation ; efface e-mail, pseudo, progression, achats).
- Place réservée pour un bouton Google (`#compteGoogle`, masqué).

## Tests en local (sans Supabase)
Sur `http://localhost:8123` seulement : `localStorage.setItem('tc2-comptes-factices', '1')` puis recharger. Un service factice remplace Supabase (base simulée dans `tc2-factice-base`). `localStorage.setItem('tc2-factice-hors-ligne', '1')` simule une panne réseau. Ces deux réglages n'ont aucun effet en ligne.

## Notifications sur téléphone (27/12, pas installé)
`notifications.sql` et la fonction `supabase/functions/notifications` : ordre d'installation, coût et limites dans `docs/NOTIFICATIONS.md`.
