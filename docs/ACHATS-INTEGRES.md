# Achats intégrés — pass de combat : ce qu'il faudra côté serveur (26/12)

> Branche `pass-combat`, partie de gh-pages. main a déjà un fichier du même nom (calcul du pass et des lots) : à fusionner en ajoutant cette section.

## Ce qui est fait dans le jeu (src/pass.js)
- Le pass coûte 4,99 € et dure 30 jours. Toutes les récompenses des missions sont doublées : écrous du jour et de la semaine, 2 pièces par jour au lieu d'1, boîte du mois de 10 pièces au lieu de 5.
- C'est la date de la réclamation qui compte. Rien n'est rétroactif.
- Pour l'instant tout est caché : il faut `?achats=1` dans l'adresse. Le bouton d'achat est inactif (« Bientôt »).
- L'essai ne s'active qu'en local (localhost), avec la clé `tc2-pass-essai`, jamais par la sauvegarde.
- **Un seul point d'entrée** : `finPass()` renvoie la date de fin du pass, ou 0 sans pass. Sur le site public, elle ne regarde que `finServeur`, que seule la réponse du serveur remplira.

## Ce qu'il faudra côté serveur
1. **Paiement** : un vrai prestataire (Stripe, ou la boutique des stores sur téléphone). La confirmation arrive par un webhook signé, jamais par le navigateur.
2. **Table `pass`** : `(compte, fin)`. Le webhook fait `fin = max(fin, maintenant) + 30 jours`, ce qui permet de racheter pour prolonger.
   - L'écriture se fait seulement avec la clé secrète, côté serveur.
   - En RLS, le joueur ne peut que lire sa propre ligne.
3. **Lecture** : une fonction `ma_fin_de_pass()` est appelée à la connexion. Sa réponse est mise dans `finServeur`, et nulle part ailleurs.
4. **Empêcher de modifier ses écrous** : aujourd'hui les écrous, les boîtes et les pièces sont dans la sauvegarde du navigateur, qu'on peut modifier.
   - Pour que le pass (et les achats) aient une valeur, il faut que les réclamations de missions passent par le serveur.
   - Une fonction `reclamer(mission)` vérifierait que la mission est finie et pas déjà reçue pour cette période, puis appliquerait le ×2 si `fin > now()`.
   - Le solde serait gardé dans une table que seul le serveur écrit. Le jeu afficherait ce solde et ne le calculerait plus lui-même.
   - Tant que ce n'est pas fait, un joueur peut toujours tricher sur ses écrous, mais pas activer le pass.
5. **Remboursement ou litige** : le webhook remet `fin` à maintenant.
