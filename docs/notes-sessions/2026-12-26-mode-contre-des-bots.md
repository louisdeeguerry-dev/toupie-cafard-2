# Étape 5 : un mode à part « Entraînement contre des bots » (pour le Développeur)

**Louis (26/12)** : « Là, quand on joue contre des bots. Ce mode-là, ça devrait être disponible, mais du coup rajouté, et ça soit typiquement entraînement contre des bots. Au moins c'est clair. Par contre, quand on joue en partie normale ou classée, on est censé jouer avec d'autres joueurs. »

**Départ** : une NOUVELLE branche `mode-bots` depuis `57b6405` (`recherche-joueurs`), dans son propre dossier. Ne pas publier, ne rien écrire sur la vraie base.

## À faire
1. À l'accueil, un 3e mode à côté de Normale et Classée : **« Contre des bots »**, sous-titre ou infobulle « Entraînement contre des bots, sans attente ». Il lance tout de suite la partie d'avant (`demarrer({ direct: true })`), sans file, sans réseau.
2. Partout où le mode s'affiche (lancement, écran de fin, historique s'il existe) : « Contre des bots », jamais « Partie normale ».
3. Récompenses, missions et succès de ce mode : **exactement ceux de la partie normale d'aujourd'hui** (rien à rééquilibrer). Jamais de points de rang.
4. Partie normale : la recherche de 30 s ne change pas. Serveur injoignable → la partie contre des bots se lance encore, mais un court message le dit (« Serveur injoignable : partie contre des bots »).
5. Le bouton 🎯 « Entraînement » (mannequin immobile) existe déjà : le renommer « Essayer ma toupie » pour ne pas confondre les deux. Même fonction.
6. Tutoriel et « Entre amis » inchangés. Ancien accueil derrière `globalThis.__MODE_BOTS_AVANT`.

## Points du code repérés
`MODES` src/progression.js:4 · `#modes` src/ui.js:385 et clic l.494 · `onJouer` src/main.js:125 · `demarrer` l.411 · fin de partie main.js:551-558 et ui.js:1067-1070 · `recompenser` progression.js:67 · `save.mode` save.js:56 (une sauvegarde ancienne doit continuer à marcher) · `#entrainement` index.html:1379. Vérifier aussi le filtre des missions et des succès par mode, et les textes anglais.

## Réussi si
- Accueil lisible à 1000×650 et 412×915 (et 360×640) : 4 cartes de mode, rien de coupé, cibles ≥ 40 px.
- Contre des bots : départ sans attente, 0 appel réseau de recherche, une partie jusqu'aux résultats, bon nom à la fin, écrous et XP égaux à ceux d'une normale à la même place, rang inchangé.
- Normale et classée : `tests/recherche-factice.mjs` et `tests/classe-depart-factice.mjs` toujours verts.
- Une capture PC et une téléphone de l'accueil dans `D:/Projets/toupie-cafard-2/apercus/mode-bots/`.
