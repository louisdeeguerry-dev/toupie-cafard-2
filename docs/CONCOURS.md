# Concours : 100 € au premier du classement (24/12/2026)

Louis : la personne première du classement le 28 février (2027) gagne 100 €. **Rien n'est publié ni installé** : `ouvert: false` dans `src/concours.js`.

## Ce qui est prêt
- `src/concours.js` + écran `#concours` (index.html) : bouton sur l'accueil, compte à rebours, 10 premiers, ma place, lien du règlement. Aperçu local : `?concours=1`.
- `docs/supabase/concours.sql` : journal des points et des matchs, classement calculé à l'heure de fin, exclusions, `concours_verifier()`. `concours-tests.sql` : contrôles passés sur un Postgres 16 local, pas sur Supabase.
- `reglement-concours.html` : à compléter aux endroits surlignés en jaune.

## Pour ouvrir, dans l'ordre
1. Le classé en ligne marche dans le jeu. Le 24/12 à 17 h 45 (main fb6bae6) : `classe.sql` s'installe (essai local), mais aucun fichier de `src/` n'appelle encore ses fonctions, et rien n'est installé dans Supabase. Le `rangPoints` de la sauvegarde ne doit jamais servir au concours : le joueur peut le modifier.
2. Installer `classe.sql` puis `concours.sql` dans Supabase.
3. Compléter le règlement (organisateur : Louis en son nom, choisi le 24/12 ; contact : contact@toupieroyale.fr, dont il faut d'abord vérifier qu'elle reçoit les messages ; restent la date d'ouverture et la version).
4. `ouvert: true`, puis publication habituelle après l'accord de Louis. `preparer-site.mjs` envoie déjà le règlement.
5. Après le 28 février : `select * from public.concours_verifier();`, écarter les tricheurs (`concours_exclu`), puis payer.

## Triche : ce qui a été mesuré
- `classe.sql` empêche d'envoyer ses propres points, mais le résultat vient du vote des joueurs. Avec deux comptes neufs à chaque match, un tricheur gagne 40 points par match sans limite : 25 matchs, 1 000 points (essai local). Le plafond de 3 matchs par paire et par jour ne l'arrête pas, car les comptes changent.
- Le concours ne bloque pas cette triche, il la rend visible (comptes de moins de 48 h, adversaire le plus fréquent, match le plus court). La vérification avant paiement est donc obligatoire. Remettre la confirmation par e-mail rendrait les faux comptes plus longs à créer.

## `classe.sql` : pour la session qui fait le classé
- `concours.sql` marche avec la version révisée de `classe.sql` (places rendues par chacun, ex æquo) : contrôles repassés le 24/12.
- La triche aux faux comptes marche toujours avec cette version (25 matchs, 1 000 points).
- Le contrôle 3i de `classe-tests.sql` échoue sur Postgres 16 : le 9e joueur, en attente, prend la place libérée, donc 8 joueurs au lieu de 7. C'est l'attente du contrôle qui est à revoir ; il arrête les contrôles suivants.
- Des adversaires joués par l'ordinateur ont des pseudos de joueurs (choix de Louis) : le règlement le dit, car il y a un prix.

## Règles retenues
- Participation gratuite : sans « sacrifice financier », pas de jeu d'argent interdit (art. L. 320-1 du code de la sécurité intérieure). L'interdiction vise aussi les jeux d'adresse si la participation est payante.
- Donc aucun achat qui aide en partie classée avant la fin du concours (la pièce de toupie à 0,99 €, par exemple). Un achat décoratif ne donne pas d'avantage.
- 18 ans et plus : les moins de 12 ans sont exclus des compétitions avec prix en argent et les mineurs ont besoin d'une autorisation écrite (R. 321-43 à R. 321-45).
- Compte obligatoire pour participer (Louis, 24/12 : on peut jouer sans compte). `compteConnecte()` (comptes.js) doit rester faux pour un joueur sans compte.
- Règlement accessible en ligne avec l'organisateur identifié ; pas de dépôt chez un commissaire de justice.
- Sources : articles d'avocats (victorisavocat.com, kohenavocats.com). Légifrance et la DGCCRF n'ont pas pu être lus d'ici : non vérifié sur les textes officiels.
