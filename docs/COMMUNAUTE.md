# Page Communauté (30/12/2026) : préparée, FERMÉE

Amis, messages entre amis acceptés, chat général. Rien n'est installé sur Supabase ; le jeu publié ne change pas tant que `COMMUNAUTE_OUVERTE` vaut `false` dans `src/communaute.js`.

## Mettre en service (après l'accord de Louis)
1. Supabase → SQL Editor : `docs/supabase/amis.sql` s'il n'y est pas, puis `docs/supabase/communaute.sql`, puis les réglages privés (`toupie-royale-prive/communaute/reglages.sql`). Tout reste fermé.
2. Publier la phrase de confidentialité (texte prêt dans le dossier privé).
3. Ouvrir avec les 2 lignes de la fin de `reglages.sql` : messages entre amis et chat général s'ouvrent séparément.
4. `COMMUNAUTE_OUVERTE = true`, puis publier le jeu.

Fermer en urgence : une ligne (dans `MODERATION.md`, dossier privé). Tout enlever : `communaute-retrait.sql`.
Si `amis.sql` est rejoué plus tard, rejouer `communaute.sql` ensuite.

## Fenêtre de chat à onglets (30/12 au soir)
Un seul chat (`src/communaute.js`, place et onglets dans `src/chatOnglets.js`), posé sur l'accueil, sur la partie ou dans la page Communauté. Ancien affichage : `globalThis.__CHAT_AVANT_30_12`.
- Général, un onglet par ami avec qui on a parlé, « + ». La croix retient sur l'appareil (`tc2-chat-fermes`, par compte et par ami) le dernier message vu : l'onglet revient au message suivant, le reste demeure caché ici, rien n'est effacé sur le serveur.
- Le brouillon appartient à son onglet : un texte tapé pour un ami ne part jamais dans le général.
- En partie, fenêtre repliée : `ami_nouvelles` toutes les 30 s pour la pastille ; ouverte : le rythme de la page, au plus un appel toutes les 5 s.
- Déplaçable (barre du haut, 💬), étirable (coin) et réglable (⚙️ : transparence, taille du texte) : `src/chatPlace.js`. Choix gardés sur l'appareil (`tc2-chat-place`), séparés accueil/partie et portrait/paysage, par rapport au bord le plus proche. La place automatique ne reprend jamais une fenêtre placée par le joueur. Ancien : `globalThis.__CHAT_FIXE_30_12`. Essai : `outils/chat-place-ecran.mjs`.
- `node outils/chat-onglets-ecran.mjs <pglite> [captures]` ; banc commun : `outils/communaute-banc.mjs`.

## Appels
Le jeu n'utilise pas le temps réel de Supabase (les salons passent par PeerJS et MQTT). La page garde ce principe : de petits appels, seulement page ouverte et onglet visible.
- Accueil : **aucun appel de plus**, le nombre de non lus est ajouté à `ami_nouvelles` (toutes les 20 s, comme avant).
- Page ouverte : un appel toutes les 5 s quand ça parle, 10 s après 1 min de calme, 30 s après 5 min ; liste des conversations : 20 s.
- Mesuré (PGlite) : 21 octets s'il n'y a rien de neuf, 5,1 Ko à l'ouverture (50 messages), 196 octets par message en base.
- Estimation, en comptant 1 Ko par appel avec les en-têtes (hypothèse, non mesurée) : 100 joueurs × 15 min de chat actif par jour = 18 000 appels par jour, 540 000 par mois, environ 0,5 Go sur les 5 Go de sortie de l'offre gratuite. 100 joueurs en même temps = 20 appels par seconde (tenue de la vraie base non mesurée).
- Le temps réel aurait été limité à 200 connexions simultanées sur l'offre gratuite.

## Contrôles
- `node outils/communaute-pglite.mjs <pglite> [dossier privé]` : SQL, droits, retrait, réinstallation.
- `node outils/communaute-ecran.mjs <pglite> [captures]` : le jeu, PC et téléphone, avec le vrai SQL dans une base locale.
- Non vérifié : vrai téléphone et son clavier, vraie base, appels simultanés.

## Amis en ligne / hors ligne (30/12)
- Serveur : `docs/supabase/amis-presence.sql`, après amis.sql et communaute.sql (à rejouer si l'un des deux l'est) ; retrait : `amis-presence-retrait.sql`, avant communaute-retrait.sql. Sans ce fichier, le jeu n'affiche aucun statut et ne fait aucun appel de plus.
- Une ligne par joueur (heure du dernier appel), écrasée une fois par minute au plus, effacée au bout d'un jour. « En ligne » = moins de 2 min. Le serveur rend les pseudos des amis acceptés en ligne (`en_ligne`), jamais l'heure.
- Les lectures existantes suffisent sur l'accueil et avec le chat. Ailleurs (atelier, boutique, salon…), le jeu refait `ami_nouvelles` si rien n'est arrivé depuis 45 s, sinon le joueur y paraîtrait hors ligne ; toutes les 20 s quand la liste d'amis est affichée.
- Case « Montrer à mes amis que je suis en ligne » : `ami_presence_regler`, réglage gardé avec le compte.
- Ancien affichage : `globalThis.__SANS_PRESENCE_30_12`. Essais : `outils/amis-presence-pglite.mjs` et `outils/amis-presence-ecran.mjs` (argument : dossier PGlite).
