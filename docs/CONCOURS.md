# Concours : 100 € au premier du classement (fin de saison du 28/02/2027)

Louis : le mieux classé du jeu le 28 février 2027 à 23 h 59 (heure de Paris) gagne 100 €. Louis le contacte par e-mail, à l'adresse de son compte. **Rien n'est installé ni publié sans l'accord de Louis.**

Conditions validées par Louis le 25/12 : 18 ans et plus, France, égalité = premier arrivé au score, virement sous 30 jours. Les 100 € vont au premier en points de rang (`classe_rang.points`). Certains adversaires sont joués par l'ordinateur : le règlement le dit.

Saisons (Louis, 28/12) : **chaque fin de mois** (dernier jour, 23 h 59, heure de Paris ; première le 31 janvier 2027), le classement est enregistré, puis chacun garde **la moitié** de ses points (`floor(points / 2)` : 1900 → 950, 1400 → 700, 250 → 125, 100 → 50). Les 100 € : seulement à la fin du **28 février 2027**, donc après la baisse du 31 janvier.

**Non validés par Louis** : les délais de 7 jours (prévenir le gagnant, réponse d'un tricheur) et de 14 jours (réponse du gagnant) du règlement.

## Dans le jeu
- `src/concours.js` : date de la prochaine fin de saison dans la zone du rang (« Fin de saison : 31 janvier », heure d'été comprise) ; au premier passage dans Classée après une fin de mois, « Nouvelle saison : tu étais Diamant, tu repars Or » (une fois), et les points gardés dans le jeu sont remplacés par ceux du serveur (`classe_ladder`), pour que les anciens ne remontent pas.
- `src/concours.js` : date de fin du concours (1er mars 2027 à 0 h, heure de Paris), prix, bouton « 28 février : 100 € à gagner » dans la zone du rang de l'écran **Classée** (pas sur l'accueil), et sa petite fenêtre : jours restants, « le premier du classement gagne 100 € », ma place (lue au classement existant, sans montrer la liste), lien vers le règlement. Le bouton disparaît après la fin. Interrupteur : `__SANS_CONCOURS`.
- Essai : `node tests/concours.mjs` (PC, téléphone, sans compte, anglais, mode normal, interrupteur, dates des saisons, nouvelle saison, baisse pas encore faite).
- `reglement-concours.html` : à compléter aux endroits surlignés en jaune (date de publication, date d'ouverture). L'organisateur est désigné par les mentions légales (aucune donnée personnelle dans la page).

## Au serveur (`docs/supabase/concours.sql`, retrait : `concours-retrait.sql`)
- `concours_saison` : une ligne par mois (`'AAAA-MM'`, fin, `prix_euros` : 100 pour `2027-02`, 0 sinon). La saison suivante se crée à la fermeture ; un mois sans partie est fermé quand même.
- À chaque fin, le classement est enregistré pour toujours dans `concours_classement` (place, pseudo, points, parties, heure du score), puis chacun garde la moitié de ses points (`concours_apres_baisse`, seul endroit où le facteur est écrit). Le meilleur rang atteint et le nombre de parties restent : les boîtes de rang ne sont données qu'une fois par rang. Si l'enregistrement échoue, rien n'est divisé.
- Fermeture à l'heure par pg_cron (`concours-fin`, chaque heure pile, si l'extension existe) ; en secours, au premier appel du classé après la fin. Une relance ne refait rien.
- Une partie commencée avant la fin et finie après compte pour la saison suivante, après la baisse. Pendant une fermeture ratée (pas encore faite), une partie finie ne donne aucun point.
- Le détail des matchs classés n'est gardé plus de 7 jours que pour la saison à 100 €, jusqu'à la vérification du gagnant (`concours_saison.verifie_le`).
- Compte supprimé : son pseudo est effacé du classement enregistré.
- Contrôles : `node outils/concours-pglite.mjs D:/Outils/pglite` (PGlite, jamais la vraie base).

## Pour ouvrir, dans l'ordre (avec l'accord de Louis)
1. Installer `concours.sql` après `classe.sql`, puis repasser `concours-tests.sql` sur une copie.
2. Vérifier que contact@toupieroyale.fr reçoit les messages, remplir les deux dates du règlement.
3. Publier le jeu et le règlement.
4. Après le 28 février : lire `concours_classement` (saison `2027-02`), vérifier le premier (notes privées de vérification), remplir `verifie_le`, contacter le gagnant, payer.

## Règles retenues
- Participation gratuite : sans « sacrifice financier », pas de jeu d'argent interdit (art. L. 320-1 du code de la sécurité intérieure).
- 18 ans et plus (R. 321-43 à R. 321-45 sur les compétitions avec prix en argent).
- Compte obligatoire pour participer ; on peut jouer sans compte.
- Règlement accessible en ligne avec l'organisateur identifié ; pas de dépôt chez un commissaire de justice.
- Sources : articles d'avocats (victorisavocat.com, kohenavocats.com). Non vérifié sur les textes officiels.
