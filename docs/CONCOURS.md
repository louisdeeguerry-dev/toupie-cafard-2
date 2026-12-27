# Concours : 100 € au premier du classement (saison qui finit le 28/02/2027)

Louis : le mieux classé du jeu le 28 février 2027 à 23 h 59 (heure de Paris) gagne 100 €. Louis le contacte par e-mail, à l'adresse de son compte. **Rien n'est installé ni publié sans l'accord de Louis.**

Conditions validées par Louis le 25/12 : 18 ans et plus, France, égalité = premier arrivé au score, virement sous 30 jours. Les 100 € vont au premier en points de rang (`classe_rang.points`). Certains adversaires sont joués par l'ordinateur : le règlement le dit.

## Dans le jeu
- `src/concours.js` : date de fin (1er mars 2027 à 0 h, heure de Paris), prix, bouton « 28 février : 100 € à gagner » dans la zone du rang de l'écran **Classée** (pas sur l'accueil), et sa petite fenêtre : jours restants, « le premier du classement gagne 100 € », ma place (lue au classement existant, sans montrer la liste), lien vers le règlement. Le bouton disparaît après la fin. Interrupteur : `__SANS_CONCOURS`.
- Essai : `node tests/concours.mjs` (PC, téléphone, sans compte, anglais, mode normal, interrupteur).
- `reglement-concours.html` : à compléter aux endroits surlignés en jaune (date de publication, date d'ouverture). L'organisateur est désigné par les mentions légales (aucune donnée personnelle dans la page).

## Au serveur (`docs/supabase/concours.sql`, retrait : `concours-retrait.sql`)
- À l'heure de fin, le classement est enregistré pour toujours dans `concours_classement` (place, pseudo, points, parties, heure du score), puis les points de tous repartent à 0 (le meilleur rang atteint et le nombre de parties restent : les boîtes de rang ne sont données qu'une fois par rang).
- Fermeture automatique au premier appel du classé après la fin ; pg_cron facultatif (voir les commentaires du SQL).
- Une partie commencée avant la fin et finie après ne donne aucun point.
- Le détail des matchs classés de la saison est gardé jusqu'à la vérification du gagnant (`concours_saison.verifie_le`).
- Compte supprimé : son pseudo est effacé du classement enregistré.
- Contrôles : `node outils/concours-pglite.mjs D:/Outils/pglite` (PGlite, jamais la vraie base).

## Pour ouvrir, dans l'ordre (avec l'accord de Louis)
1. Installer `concours.sql` après `classe.sql`, puis repasser `concours-tests.sql` sur une copie.
2. Vérifier que contact@toupieroyale.fr reçoit les messages, remplir les deux dates du règlement.
3. Publier le jeu et le règlement.
4. Après le 28 février : lire `concours_classement`, vérifier le premier (notes privées de vérification), remplir `verifie_le`, contacter le gagnant, payer.

## Règles retenues
- Participation gratuite : sans « sacrifice financier », pas de jeu d'argent interdit (art. L. 320-1 du code de la sécurité intérieure).
- 18 ans et plus (R. 321-43 à R. 321-45 sur les compétitions avec prix en argent).
- Compte obligatoire pour participer ; on peut jouer sans compte.
- Règlement accessible en ligne avec l'organisateur identifié ; pas de dépôt chez un commissaire de justice.
- Sources : articles d'avocats (victorisavocat.com, kohenavocats.com). Non vérifié sur les textes officiels.
