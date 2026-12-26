# Consigne : actualiser la version du jeu (26/12, Développeur, APRÈS le retour en partie, AVANT les duels fluides)

**Louis, mot pour mot** : « ajouter un bouton pour actualiser aussi la version du jeu et faire une actualisation automatique a la fin de chaque partie »

## Aujourd'hui (lu dans `5d8d6ec`)
- Rien ne détecte une nouvelle version : un joueur qui garde le jeu ouvert reste sur l'ancienne.
- La version en cours = l'empreinte `?v=` de la balise `<script type="module" src="src/main.js?v=…">` d'index.html.
- `index.html` : toupieroyale.fr le fait revalider (`max-age=0`), le lien d'essai peut le garder 10 minutes (`max-age=600`).

## 1. Le bouton
- « 🔄 Actualiser le jeu » dans les Réglages. Il relit `index.html` sans cache, puis recharge la page si l'empreinte a changé ; sinon « ✅ Tu as déjà la dernière version ». Sans réseau : un message clair, pas de page blanche.
- Pendant une partie : le bouton est absent ou inactif.

## 2. L'automatique, à la fin de chaque partie
- À la fin de chaque partie, tous modes : même vérification, puis rechargement s'il y a une nouvelle version. S'il n'y en a pas : pas de rechargement (le joueur a déjà la dernière).
- Le moment : quand le joueur quitte l'écran de résultat et revient à l'accueil, jamais pendant qu'il lit son classement ou ouvre une boîte.
- Avant de recharger, tout est à l'abri : `save` écrite, sauvegarde en ligne envoyée (comptes.js), résultat de la « Classée » reçu, récompenses et boîtes gagnées. Si l'envoi échoue : ne pas recharger, réessayer à la partie suivante.
- Jamais de rechargement : partie en cours, recherche de joueurs, salon entre amis encore ouvert, fenêtre de paiement, tutoriel. On attend la prochaine occasion.
- Anti-boucle : un seul rechargement automatique par empreinte (sessionStorage).
- Compatible avec le retour en partie : ce rechargement ne doit pas être pris pour une coupure, ni proposer « Revenir dans la partie ».
- Le joueur reste connecté, garde sa langue et ses réglages. Petit mot après coup : « ✨ Jeu mis à jour ».

## Limites et preuves
- Interrupteur `globalThis.__SANS_ACTUALISATION` ; textes FR et EN ; branche `actualisation` à partir de `retour-en-partie`.
- Essais avec un serveur local qui change d'empreinte : nouvelle version / même version / hors ligne / envoi qui échoue ; fin de partie Bots, Normale, Classée, Entre amis ; sauvegarde identique avant et après ; 1 seul rechargement.
- Captures PC et téléphone du bouton. Non vérifiable ici : le jeu installé sur un vrai iPhone (le dire).
