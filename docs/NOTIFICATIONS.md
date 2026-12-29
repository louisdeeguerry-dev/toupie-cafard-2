# Notifications sur téléphone (27/12/2026, branche `notifications`, RIEN d'installé ni de publié)

Demande de Louis : « regarder si on peut envoyer des notifications une fois que les gens installent le jeu sur leur téléphone. Si c'est le cas, mets des notifications. »

**Réponse : oui.** Android (Chrome, Edge, Samsung Internet…) et PC : oui, même sans installer. iPhone et iPad : seulement à partir d'iOS / iPadOS 16.4, et seulement dans le jeu **installé sur l'écran d'accueil**, avec une permission demandée juste après un toucher du joueur ([WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)). Il faut un service worker, un abonnement et un serveur qui envoie ([MDN, Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)).

Tant que la fonction serveur n'est pas installée, **le joueur ne voit rien** : pas de bouton, pas de proposition, pas de service worker.

## Ce que voit le joueur
- **Jamais au premier lancement.** Une fenêtre à l'accueil, une fois le tutoriel et ses 3 boîtes (ou une partie) finis, **jeu installé ou non** (29/12) : « Oui » / « Non merci ». Une réponse = on ne redemande plus. iPhone pas installé : « Oui » ouvre « Installer le jeu », et la question revient une fois dans le jeu installé. Ancien bandeau (jeu installé seulement) : `globalThis.__NOTIFS_INSTALLE_SEULEMENT = true`.
- **⚙️ Réglages** : bouton « 🔔 Rappel des missions : activé / désactivé ». Sur iPhone pas installé, il ouvre le tutoriel « Installer le jeu ». Si le navigateur bloque les notifications, une ligne explique où les autoriser. Appareil sans notifications : pas de bouton.
- **Le rappel** : « 🎯 Tes missions du jour sont prêtes ! » (ou en anglais, selon la langue du jeu). Au plus **un par jour**, **vers 18 h** dans le fuseau du joueur, **seulement s'il n'a pas ouvert le jeu ce jour-là**. Après **3 rappels sans retour**, on n'écrit plus (ça repart dès qu'il revient jouer). Le toucher ouvre le jeu (ou le remet au premier plan).
- C'est vrai : les missions changent à minuit, heure du téléphone (`src/missions.js`) ; à 18 h, un joueur qui n'a pas ouvert le jeu de la journée a donc des missions neuves qu'il n'a pas vues.
- Marche **sans compte**. Avec un compte, l'abonnement lui est lié et il est effacé avec le compte.
- Prévu, **pas activé** : « Le marché noir a changé » (texte prêt dans `TEXTES.marche`, il suffira de l'ajouter à `TYPES_ACTIFS` et d'écrire la règle d'envoi).

## Fichiers
| Fichier | Rôle |
|---|---|
| `sw-notifications.js` | Service worker **réservé aux notifications** : `push` et `notificationclick`, aucun `fetch`, aucun cache. Inscrit seulement si le joueur active, retiré s'il désactive. |
| `src/notifications.js` | Bouton, proposition, abonnement, « a joué aujourd'hui ». Interrupteur `__SANS_NOTIFICATIONS`. |
| `docs/supabase/notifications.sql` | Tables et fonctions (illisibles pour les joueurs), planification chaque heure. |
| `supabase/functions/notifications/` + `_partage/notifications.js` | Fonction serveur : clé publique, abonner, joue, désabonner, envoyer (chiffrement et signature faits main, sans dépendance). |
| `outils/notifications-pglite.mjs`, `notifications-test.mjs`, `notifications-navigateur.mjs` | Essais en local (voir plus bas). |

## Données gardées (le minimum)
Adresse d'abonnement donnée par le navigateur (et ses deux clés de chiffrement), langue, fuseau horaire, dernier jour joué, nombre de rappels sans retour, compte lié s'il y en a un. Ni pseudo, ni e-mail, ni adresse IP stockée (l'IP sert seulement à compter les abonnements par heure, effacée au bout de 2 heures).
- Illisible pour les joueurs (tables fermées, fonctions réservées au serveur).
- Effacé : à la désactivation, quand le service d'envoi dit que l'abonnement est mort, à la suppression du compte, et après 30 jours sans jouer.
- Contre les abonnements en masse : 10 par heure et par adresse IP, plafond total de 100 000, seules les adresses des vrais services d'envoi (Google, Mozilla, Apple, Microsoft) sont acceptées.
- Contre un envoi lancé par n'importe qui : l'envoi exige un secret de 64 caractères tiré au hasard **dans la base** à l'installation ; la planification le relit dans la base à chaque appel. Personne ne le copie.

## Clés d'envoi (VAPID)
La paire de clés est **créée par la fonction elle-même au premier appel** et gardée dans la base (table fermée). La clé privée ne passe ni par Claude, ni par le chef de projet, ni par le dépôt, ni par un journal, et Louis n'a rien à copier.
Limites :
- Quiconque a le mot de passe de la base ou la clé secrète Supabase peut la lire ; elle est aussi dans les sauvegardes de la base.
- Si elle est perdue ou recréée (ligne `vapid` effacée), **tous les abonnements meurent** : les joueurs devront réactiver dans les Réglages.
- Deux tout premiers appels en même temps : la première clé enregistrée gagne, l'autre est jetée (testé).

## À installer, dans cet ordre (après le oui de Louis)
1. **SQL Editor** de Supabase : coller `docs/supabase/notifications.sql` **parties 1 à 4**, Run (tables, fonctions, secret d'envoi tiré au hasard).
2. Déployer la fonction avec l'outil officiel : `supabase functions deploy notifications` (le réglage `verify_jwt = false` est déjà dans `supabase/config.toml` : joueurs sans compte). Aucun secret à poser : `SUPABASE_URL` et la clé de service sont fournis par Supabase à la fonction.
3. Vérifier qu'elle répond : un appel `{ "action": "cle" }` doit rendre une clé (c'est ce premier appel qui crée la paire de clés).
4. **SQL Editor** : coller la **partie 5** (active les extensions `pg_cron` et `pg_net`, planifie l'envoi chaque heure pile).
5. Fusionner la branche et publier le jeu (`versionner`, gh-pages, Cloudflare) : le bouton apparaît alors tout seul.
6. `confidentialite.html` est déjà modifiée dans la branche (paragraphe ci-dessous) : elle part avec la publication de l'étape 5.

## Ce que Louis devra faire lui-même
- Dire oui à l'installation. Les étapes 1 à 4 peuvent être faites par une session Claude si Louis lui ouvre l'accès à Supabase, sinon par Louis (copier-coller dans le SQL Editor et une commande). Rien à copier d'autre : ni clé, ni secret.
- Essayer sur **son vrai téléphone** (Android et, si possible, un iPhone en iOS 16.4 ou plus, jeu installé) : activer, attendre 18 h un jour sans jouer, toucher la notification.

## Coût (page officielle https://supabase.com/pricing, lue le 27/12/2026)
- **Offre gratuite** : 500 000 appels de fonctions par mois, base de 500 Mo ; projet mis en pause après 1 semaine sans activité ; 2 projets actifs au plus.
- **Pro** : à partir de 25 $ par mois, 2 millions d'appels inclus puis 2 $ le million, 8 Go de disque puis 0,125 $ le Go.
- Estimation (calcul, pas une mesure) : la planification fait 24 appels par jour, soit environ 720 par mois ; chaque joueur abonné ajoute au plus 1 appel « joue » par jour où il ouvre le jeu. 1 000 joueurs qui jouent tous les jours ≈ 30 700 appels par mois, loin des 500 000. Les notifications elles-mêmes sont des requêtes sortantes vers Google / Apple, gratuites chez eux. Une ligne d'abonnement fait quelques centaines d'octets.

## Envoi par groupes (27/12, après relecture)
- La fonction lit la liste par groupes de 500 (`GROUPE`, Supabase coupe une réponse à 1 000 lignes), triés par adresse, chaque groupe reprenant après la dernière adresse du précédent : jamais deux fois le même, jamais de boucle sur un échec. Dans un groupe, 20 envois à la fois (`PARALLELE`).
- Une erreur sur un joueur (service d'envoi ou base) compte comme un échec et n'arrête pas les autres. Si la liste ne se lit plus au milieu, ce qui est parti est gardé et la réponse dit `coupe: true`.
- Toutes les fonctions `notif_` renvoient une valeur (texte, booléen ou liste) : PostgREST répond 204 sans corps pour une fonction `void`, que `base().rpc` ne sait pas lire. L'essai de la fonction passe par le vrai `base()` avec un faux PostgREST (204 pour `void`, 1 000 lignes au plus).

## Essais faits en local (aucune vraie base, aucun vrai service d'envoi)
- `node outils/notifications-pglite.mjs <dossier de pglite>` (sur le PC : `D:/Outils/pglite/node_modules/@electric-sql/pglite`) : SQL dans PGlite (Postgres) — droits, limites, 18 h, un par jour, silences, purge, effacements.
- `node outils/notifications-test.mjs <dossier de pglite>` : fonction — vecteurs officiels du chiffrement (RFC 8291), signature VAPID vérifiée par un faux service d'envoi qui déchiffre chaque message, secret d'envoi, abonnements morts effacés.
- `node outils/notifications-navigateur.mjs [dossier-captures]` : vrai Chrome, PC 1000×650, Pixel 7 et iPhone 13 simulés — serveur absent (rien ne s'affiche), interrupteur, jamais à la 1re partie, proposition / oui / non, notification fictive remise au service worker par Chrome (Chrome sans écran n'affiche rien : l'essai vérifie ce que le service worker demande d'afficher — texte, tag, icône, adresse — et qu'aucune erreur ne revient), toucher (rejoué avec une fausse notification), désactivation, permission retirée, anglais, iPhone non installé (tutoriel), appareil sans notifications, et **nouvelle version vue tout de suite avec et sans le service worker** (empreinte `?v=` relue, `main.js` rechargé).

## Pas vérifiable sans un vrai téléphone (non vérifié)
- L'abonnement réel auprès de Google / Apple (simulé dans l'essai : il demande le réseau du service d'envoi).
- L'arrivée réelle d'une notification envoyée par le serveur, son apparence sur l'écran verrouillé, le vrai toucher.
- iPhone : la demande de permission dans le jeu installé, les exigences d'Apple sur la signature (champ `sub` = `https://toupieroyale.fr/`, durée de vie 6 h, urgence normale) — la page d'Apple n'a pas pu être lue.
- Que Supabase transmette bien l'adresse IP du joueur à la fonction (en-tête `x-forwarded-for`) ; sans elle, la limite par IP devient une limite commune plus large (200 par heure).
- La durée maximale d'un appel de fonction si des milliers de rappels partent à la même heure (en local, 2 500 abonnés avec un faux service qui répond en 1 ms : 3,2 s ; un vrai service répond plus lentement).

## Paragraphe ajouté à `confidentialite.html` (section « Sans compte », 27/12 : les notifications marchent avec ou sans compte)
```html
<li><b>Notifications</b> (seulement si tu les actives) : l'adresse d'abonnement donnée par ton navigateur, la langue du jeu, ton fuseau horaire et le dernier jour où tu as joué, pour t'envoyer au plus un rappel par jour quand tes missions du jour sont prêtes. Ni nom, ni e-mail. Effacé dès que tu les coupes (⚙️ Paramètres), quand ton navigateur annule l'abonnement, à la suppression de ton compte, ou après 30 jours sans jouer. Le message passe par le service de notifications de ton navigateur ou de ton téléphone (Google, Apple, Mozilla ou Microsoft).</li>
```
Et dans « Qui reçoit ces données », ajouter : « le service de notifications de ton navigateur (Google, Apple, Mozilla ou Microsoft), seulement si tu actives les notifications ».
