# Consigne : revenir dans sa partie après une déconnexion (26/12, Développeur)

**Demande de Louis** : « Il faudrait donc rajouter une possibilité de se reconnecter en partie si on se reconnecte le temps que la partie n'est pas finie. J'ai un ami qui vient d'être déconnecté, on ne sait même pas pour quelle raison. Et il ne peut plus revenir dans la partie. »

## Ce qui est mesuré (journaux du serveur, partie classée du 26/12, 2 humains, téléphones Android, heure de Paris)
- L'invité (place 2) envoie `classe_battre` toutes les 10 s jusqu'à 21:30:00, rien vers 21:30:10, puis 21:30:16, puis **`classe_quitter` à 21:30:18**. L'hôte (place 1) continue normalement.
- `classe_quitter` vient donc du téléphone de l'invité, pas du délai de 90 s du serveur. En pleine partie, cet appel vient de `retourAtelier()` → `quitterMatch()`, ou de `horsMatch()` (recherche et entrée dans le match).
- Deux chemins possibles, **non départagés** : menu ⋯ (il appelle `majDepart()`, donc un battement hors rythme) puis « Quitter la partie » ; ou `hoteParti` → bandeau « L'hôte a quitté la partie » → `setTimeout(retourAtelier, 2500)` (src/main.js:1184).
- Une fois `abandon_le` posé, le serveur ne rend plus la partie à ce joueur (`classe_battre` : `abandon_le is null`), et `oublierMatch()` efface la trace locale.

## Témoignage (Louis, 26/12 au soir) : LE CAS À REPRODUIRE EN PREMIER
« En fait, il a changé d'application, il a basculé de volet, et puis quand il est revenu, ça l'avait quitté de la partie. »
Donc : pas de bouton « Quitter la partie » touché, Android, jeu en arrière-plan 16 s au plus d'après les battements, éjection au retour. Le chemin `hoteParti` → `retourAtelier` (2,5 s) devient le plus probable, à prouver. À regarder aussi : `pagehide` (multi.js:587) appelle `quitterPartie()` sans savoir si la page va revenir ; les minuteurs et le relais MQTT au réveil de la page ; `visibilitychange` n'est pas traité en partie.
Attendu : changer d'application puis revenir (5 s, 16 s, 30 s, 60 s) ne sort jamais de la partie, pour l'invité comme pour l'hôte.

## Pistes à confirmer ou écarter par un essai (hypothèses, pas des faits)
- `parti` est diffusé à « tous » : un invité cru parti le reçoit pour LUI-MÊME et se note dans `S.partisVus` (multi.js:178). Tant que `revenu` ne l'en a pas retiré, `successeur()` l'exclut : à 2 humains, `migrer()` rend false → `fermerSalon()` + `hoteParti` → éjecté.
- `battementInvite` compte le silence de l'hôte avec `performance.now()` : après un gel de la page (téléphone verrouillé, autre appli), le premier battement peut conclure à tort que l'hôte est muet, avant d'avoir traité ses messages.
- `client.on('reconnect')` (enligne.js) affiche seulement un statut, invisible en partie.

## À faire
**1. Ne plus être éjecté pour une coupure.** Si le réseau ou l'hôte ne répond plus : rester dans la partie, afficher « 🔌 Connexion perdue, on te reconnecte… » et réessayer. Après un gel, laisser quelques secondes aux messages avant de juger l'hôte muet. Une coupure subie n'appelle JAMAIS `classe_quitter` : seul le bouton « Quitter la partie » le fait.
**2. Revenir après une page fermée, rechargée ou plantée**, tant que la partie n'est pas finie et que ma toupie est en vie, dans les 3 cas : Classée, Normale, Entre amis. À l'ouverture du jeu, grand bouton « ↩️ Revenir dans la partie » (et « Laisser tomber »). Aujourd'hui l'hôte répond « La partie a déjà commencé » à tout `entrer` avec un nouvel identifiant : garder localement code + identifiant + état de ma toupie, et ajouter un message de retour auquel l'hôte répond avec l'état de la partie.
**3. Ce qu'on retrouve** : sa toupie, ses pièces, ses améliorations, ses vies, son argent, à l'étape en cours. Un duel ou un lancer déjà commencé se finit sans lui ; il reprend au suivant. Les autres voient « ✅ X est de retour ».
**4. L'hôte coupé** revient comme simple joueur, sans créer deux arbitres (`gen`).
**5. Quitter volontairement en Classée reste définitif** (règle de Louis : la place est donnée au départ).

## Limites
- Serveur : `classe_nettoyer` déclare parti un joueur muet depuis 90 s, de façon définitive. Ne RIEN installer sur Supabase. Si un retour après 90 s en Classée demande du SQL, l'écrire dans `docs/supabase/`, testé sur PGlite, et le signaler : il faudra l'accord de Louis.
- Interrupteur `globalThis.__SANS_RETOUR_PARTIE` (docs/INTERRUPTEURS.md). Rien d'autre ne change dans le jeu.
- Aucun essai sur la vraie base ni avec un compte de joueur.

## Essais attendus (script, environ 1 minute, parties en parallèle)
À 2 navigateurs, pour invité puis hôte : page gelée 15 s, 30 s et 60 s ; réseau coupé 30 s ; page rechargée ; page fermée puis rouverte. En boutique, contre les gobelins et en duel. Pour chaque cas : le joueur revient, avec la bonne toupie, le bon argent et les bonnes vies ; un seul hôte ; l'autre joueur n'est jamais bloqué. Reproduire d'abord l'éjection sur l'ancien code si possible.
Textes FR et EN, captures PC 1000×650 et téléphone dans `apercus/retour-en-partie/`.
