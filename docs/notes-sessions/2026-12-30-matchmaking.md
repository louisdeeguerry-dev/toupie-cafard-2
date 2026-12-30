# Matchmaking à 4 joueurs, vrai relais (Testeur, 30/12)

Version d965b96, base locale PGlite, relais MQTT publics réels, aucun appel à Supabase. Charge du PC : 82 à 100 %.
Réussi = 4 entrés, même liste à l'entrée, 4 humains chez chacun, un seul hôte. 3 passages par cas et par mode.

| cas | classée | normale | ce qui se passe |
|---|---|---|---|
| tous normaux | 3/3 | 3/3 | |
| un joueur très lent (processeur ×8) | 3/3 | 3/3 | |
| un invité apprend le match 8 ou 15 s plus tard | 6/6 | 6/6 | |
| un joueur sans emqx | 0/3 | 0/3 | il passe sur hivemq, finit hôte seul avec des bots ; les 3 autres jouent sans lui |
| un invité apprend le match 25 s plus tard | 0/3 | 0/3 | « La partie a commencé sans toi. », il reste sur l'écran de recherche |
| l'hôte attendu apprend le match 15 ou 25 s plus tard | 0/6 | 0/6 | les autres abandonnent au bout de 12 s et prennent un autre hôte ; le retardataire crée ensuite son salon, seul |

- Dans chaque échec « emqx » et « hôte en retard », les deux parties portent le même code de salon.
- Le texte « En attente des autres joueurs » n'a pas été observé. Non testé : hôte retardé de 8 s, joueurs sur des réseaux différents.
- La cause du soir de Louis n'est pas établie : ces trois scénarios donnent le symptôme, aucun journal de ce soir-là n'a été vu.
- « emqx bloqué » est simulé (adresse injoignable). Un « retard » retient l'annonce du match au joueur, le serveur répond vite.
- Banc : sous charge, un joueur voit parfois « Serveur injoignable » avant d'entrer dans la file (appel coupé à 8 s) : passage rejoué, non compté.

## Rejouer sur une autre branche
Depuis la branche à tester : `git show essai-matchmaking:outils/matchmaking-reel.mjs > outils/matchmaking-reel.mjs`, puis
`node outils/matchmaking-reel.mjs D:/Outils/pglite "" "D:/Projets/power clash/Sources/node_modules/playwright-core"`
(options `--cas=^emqx$`, `--modes=classee`, `--passages=1`). Compter plus d'une heure pour les 48 passages sur PC chargé.
