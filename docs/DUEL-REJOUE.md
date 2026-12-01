# Duel joueur contre joueur « pré-calculé puis rejoué » (demande de Louis, 1/12)

## Le problème
En duel entre humains (partie entre amis, salon), l'hôte calcule la physique et envoie l'état ~10 fois par seconde
(positions, rotation). L'invité n'affiche que des « fantômes » interpolés :
- c'est saccadé (réseau public MQTT, latence variable) ;
- aucun effet n'est transmis : éclairs Tesla, lasers, toiles, feu, étincelles et chocs n'apparaissent pas chez l'invité.

## L'idée de Louis
Chacun fait son lancer. Ensuite le combat est entièrement **calculé d'avance**, puis **affiché** aux deux joueurs comme une vidéo.

## Conception proposée
1. **Lancers** : chaque joueur envoie seulement son lancer à l'hôte : `{ x, z, dx, dz, puissance, zoneParfait }`
   (plus son build, déjà connu).
2. **Simulation hors écran** (chez l'hôte) :
   - la physique (`majToupies`) tourne en boucle à pas fixe (1/60 s), sans affichage, comme `tests/monte-carlo.js` ;
   - un duel de 25 s, mort subite comprise, se calcule en quelques dizaines de millisecondes ;
   - le hasard (critiques, blocage, dérive, éclairs) utilise un **générateur à graine**, tiré une fois et partagé.
3. **Enregistrement** (« replay ») :
   - **images clés** toutes les 1/30 s : pour chaque toupie, x, z, angle, rotation (en %) et état de chute (quantifiés en entiers : quelques Ko) ;
   - **événements datés** : `choc {t, a, b, pct, crit, bloque, x, z}`, `eclair {t, de, vers}`, `laser {t, a, b}`,
     `laserCasse {t}`, `toile {t, x, z, r, camp}`, `toilePrise {t}`, `feu {t, x, z}`, `chute {t, camp}`, `verdict {t, gagne, reste}`.
4. **Envoi** : l'hôte envoie le replay en un message (compressé en JSON compact, envoyé 3 fois comme les autres messages importants).
5. **Lecture** chez les deux joueurs, à l'identique :
   - les toupies sont placées par interpolation des images clés (fluide à 60 im/s, plus de saccades) ;
   - les événements déclenchent les **vrais effets** (`pouvoirsFx.js`, étincelles, sons, popups « −X % », « 🛡️ Bloqué ») ;
   - puis l'animation de fin (gel, zoom, « −X PV »).
6. **Ce qu'on garde** : PV, appariements, salon, déconnexions (inchangés). Un invité qui reçoit le replay en retard voit
   « ⏳ Combat en préparation… » (≤ 1 s).
7. **Bonus** : le même replay permettrait de **revoir** un duel, ou de le partager.

## Ordre de travail conseillé (1 session dédiée)
1. Générateur à graine dans `physics.js` : remplacer `Math.random()` dans les duels par `rnd()`.
2. `simulerDuel(buildA, lancerA, buildB, lancerB, graine)` : retourne le replay. Le tester en Node, comme la matrice des styles.
3. `lireReplay(replay)` : affichage plus effets, d'abord en solo contre un bot pour comparer avec le direct.
4. Branchement en partie entre amis (`match.js`, fonctions `*Ami`), puis en salon (`multi.js`), puis en mêlée (N toupies).
5. Tests : 2 onglets `?local`, captures PC et Pixel 7.
