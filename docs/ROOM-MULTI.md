# Parties privées multijoueurs (salon de 2 à 8 joueurs)

> **État (29/11)** : réalisé (src/multi.js). Testé en `?local` à 3 joueurs + 1 bot. Reste à tester sur de vrais appareils, par le relais MQTT.

Demande de Louis (29/11) : créer une partie, les autres entrent un **code** et arrivent dans un **salon d'attente**
(jusqu'à 8 joueurs). L'hôte lance quand il veut. Option : **compléter avec des bots** (jusqu'à 8) ou non ;
si le nombre de joueurs est **impair**, au moins **1 bot** est ajouté d'office pour que tous les duels soient en paires.

## Existant à réutiliser
- `src/enligne.js` : relais MQTT public (sujets `toupiecafard2/<code>/<rôle>`), avec repli sur PeerJS (`?p2p`), et onglets locaux (`?local`) pour les tests.
  Aujourd'hui, il n'y a que 2 rôles (`hote` / `invite`).
- `src/match.js` (`demarrerAmi`, `messageAmi`, `majInvite`, `finDuelAmi`) : partie à 2 en temps réel. L'hôte calcule la physique
  du duel et envoie l'état 20 fois par seconde ; l'invité affiche des « fantômes ». Les lancers contre les cafards et la boutique restent locaux.
- Bots : `creerBot` (bots.js), `duelSimule(a, b)` pour les duels entre bots (match.js l. 355 et 403).

## Règle des bots (insistance de Louis, 29/11) : personne ne reste sans adversaire
- **Au lancement** : si le nombre de joueurs humains est impair, **1 bot est ajouté d'office**, même si l'option
  « Compléter avec des bots » est décochée. Exemple : 3 joueurs donnent 3 humains + 1 bot, donc 2 duels par manche.
- **En cours de partie** : si les éliminations laissent un nombre impair de survivants, le joueur sans adversaire
  affronte un **bot fantôme** (le build et les niveaux du dernier joueur éliminé, comme dans TFT), ou un bot
  si personne n'a encore été éliminé. Le fantôme ne perd pas de vies et ne compte pas dans le classement.
- Le salon l'annonce : « 3 joueurs + 1 bot (pour que chacun ait un adversaire) ».

## Conception proposée
1. **Transport** : un sujet par joueur, `toupiecafard2/<code>/<idJoueur>`, plus un sujet `salon` où l'hôte diffuse.
   Les messages sont `{ de, a?, d }` ; l'hôte relaie. Pour les tests, garder `?local` avec un BroadcastChannel à N onglets.
2. **Salon** (nouvel écran, onglet Défi → « Créer une partie / Rejoindre ») :
   - liste des joueurs (pseudo, aperçu du build), code bien visible, bouton Copier ;
   - case « Compléter avec des bots » ; affichage « N joueurs + B bots » ;
   - l'hôte voit « Lancer » (actif dès 2 joueurs) ; les autres voient « En attente de l'hôte… » ;
   - les arrivées et les départs se mettent à jour en direct ;
   - 8 places au maximum.
3. **Le maître de la partie = l'hôte du salon**. Il tient le classement :
   - vies et éliminations de chacun ;
   - progression des bots (achats de boutique simulés comme en solo) ;
   - **appariements** de chaque manche de duel ;
   - duels bot contre bot via `duelSimule`.
   Après chaque manche, il diffuse le classement.
4. **Manches contre les cafards et boutique** : locales chez chacun, comme aujourd'hui. Chaque joueur envoie « prêt » avec ses niveaux achetés.
5. **Duels** :
   - **humain contre bot** : joué en local ; l'hôte envoie au joueur l'équipe, les niveaux et le terrain du bot ;
   - **humain contre humain** : on réutilise le code de la partie à 2. Le joueur au plus petit identifiant calcule la physique,
     sur un canal propre à la paire ;
   - chacun renvoie le verdict à l'hôte, qui retire les vies (égalité : les deux perdent) et diffuse.
6. **Déconnexion** : un joueur qui ne répond plus pendant 12 s est remplacé par un bot qui garde son build et ses vies.
   Si c'est l'hôte qui part, la partie s'arrête avec un message (pas de migration d'hôte au départ).
7. **Interface** :
   - le classement de 8 joueurs existe déjà ;
   - marquer « 👤 » les humains et « 🤖 » les bots ;
   - pendant la boutique : « 3/5 joueurs prêts ».
8. **Tests** : 3 onglets en `?local` (Playwright), avec une partie complète à 3 humains + 1 bot ; captures PC et Pixel 7.

## Ordre de travail conseillé
1. Transport multi (`creerSalon`, `rejoindreSalon`, diffusion) + écran du salon, testé à 3 onglets.
2. Démarrage synchronisé, manches contre les cafards locales, « prêt » collectif, puis classement diffusé.
3. Appariements et duels (bot local, puis humain contre humain), puis vies et éliminations.
4. Déconnexions, puis fin de partie (places, récompenses comme en partie normale).
