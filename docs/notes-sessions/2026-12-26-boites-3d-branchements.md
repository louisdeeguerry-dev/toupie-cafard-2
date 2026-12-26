# Boutique 3D et nouvelles boîtes : branchements pour le Développeur (26/12/2026, Artiste)

Tout est déjà fait ainsi dans `boutique-essai.html`, sans toucher aux fichiers du jeu. Dans l'ordre :

1. **`src/topMesh.js`**, fonction `dessiner()` : remplacer `const cellules = …` par le texte de `outils/cellules-rapides.txt`. Même résultat au bit près, 13 à 17 fois plus vite. Utile même sans la boutique 3D. Ajouter aussi `outils/motifs-prets.txt` (deux endroits, indiqués en tête) : les textures des pièces se dessinent dans un Worker pendant l'accueil.
2. **`src/main.js` ligne 34 et `src/atelier3d.js` ligne 9** : importer depuis `./ouverture-niche.js` au lieu de `./ouverture3d.js`. Garder `ouverture3d.js` : il sert de secours si le magasin 3D n'est pas prêt.
3. **`allerA()`** : `boutique3d(ecran === 'boutiqueMeta')`. Une fois l'accueil affiché : `preparerBoutique3d()`. Dans la boucle, entre `majAtelier` et `rendre()` : `majBoutique3d(dt, t)`.
4. **Gestes** : `pointer`, `appuyer`, `relacher`, `survoler`, et `choisir(id ou null)` à l'ouverture et à la fermeture de la fenêtre d'achat. Le clic sur le comptoir doit viser les nouvelles boîtes (`etatBoutique3d().produits`) dans `produitSous()`.
5. **`boite()`** : appeler `atelier.rendre()` après `sauver(save)`, pour que le nombre de boîtes baisse tout de suite.
6. **`cliquerBoites()`** : si `ouverture.etape >= 4`, appeler `accelerer()` avant de sortir (le lot suivant part aussitôt).
7. **« Tout ouvrir »** : `definirPasser(() => { while (ouverture?.etape < 4) cliquerBoites(); })`.
8. **`src/tirage-boites.js`** est une copie du tirage. Mieux : que `ouverture3d.js` appelle `tirerLots()`, pour n'avoir qu'un seul exemplaire.
9. Quitter la boutique en pleine ouverture : le menu est bloqué jusqu'à « Continuer » par la classe `en-ouverture`. Si un autre chemin appelle `allerA()`, fermer d'abord l'ouverture (`finirOuverture(); ouverture = null; UI.montrer('ouverture', false)`).
10. `node outils/versionner.mjs`, comme d'habitude.

Sons : `ouverture-niche.js` joue déjà papier, métal léger et bois. Manquent : un crissement de vis, un ressort qui se détend, un petit tintement par lot.
