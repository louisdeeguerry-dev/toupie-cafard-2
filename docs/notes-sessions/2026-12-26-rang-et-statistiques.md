# Étape 6 : rang et statistiques quand on choisit « Classée » (pour le Développeur, après l'étape 5)

**Louis (26/12)** : « Notre rang, quand on clique sur classé, doit être affiché. Donc ça doit faire apparaître une petite zone où on a notre rang actuel, notre taux de victoire, notre taux de défaite, notre rang moyen en partie, etc. Donc que ce soit fer, bronze, je veux que ça s'affiche. »

**Départ** : la branche de l'étape 5 (`mode-bots`) une fois contrôlée. Aucun changement sur la base Supabase.

## À faire
1. À l'accueil, quand « Classée » est choisie : une petite zone visible sans rien ouvrir, avec
   - l'icône et le nom du rang, les points, une barre vers le rang suivant (« encore 60 pts pour Argent ») ;
   - % de victoires, % de défaites, place moyenne (« 3,4 sur 8 »), nombre de parties classées ;
   - les boutons « Rangs » et « Classement » déjà existants.
   Elle remplace la ligne `ligneRangServeur` (src/ui.js:1018). Cachée dans les autres modes.
2. **Victoire = 1re place** (règle déjà utilisée par le jeu, src/progression.js:74). Défaite = toute autre place. Une partie quittée compte avec la place donnée par le serveur.
3. Comptage dans la sauvegarde (elle suit le compte) : parties, victoires, somme des places. On ajoute au moment où le résultat du serveur arrive (`resultat(r.dernier)`, src/classe.js:276), **une seule fois par match** (retenir l'identifiant du match). Match annulé : rien. Résultat arrivé après la fermeture de la page : le compter au retour si le serveur le redonne ; sinon le dire dans le compte rendu.
4. Le serveur ne garde ni victoires ni places passées : le comptage part de zéro. Sans partie comptée, afficher « Joue ta première partie classée », jamais « 0 % » ni « NaN ». Si le serveur connaît déjà des points, le rang s'affiche quand même.
5. Non connecté : la zone le dit et propose de se connecter.
6. Anciennes sauvegardes acceptées sans erreur ; textes anglais ; ancien affichage derrière `globalThis.__RANG_ACCUEIL_AVANT`.

## Réussi si
- Lisible à 1000×650, 412×915 et 360×640, rien de coupé ni caché sous JOUER.
- Essai avec serveur simulé : places 1, 3, 8 → 33 % de victoires, 67 % de défaites, place moyenne 4 ; le même résultat reçu deux fois ne compte qu'une fois ; match annulé non compté.
- Captures PC et téléphone dans `D:/Projets/toupie-cafard-2/apercus/rang/`.
