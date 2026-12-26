# Consigne : combats entre joueurs plus fluides, préchargement plus poussé (26/12, Développeur, APRÈS le retour en partie)

**Louis, mot pour mot** : « Une fois que c'est fait, il faudra Rendre les combats, plus fluides en joueur contre joueur, donc faire un préchargement du combat, plus intensif. »

## Ce qui existe (lu dans `5d8d6ec`)
- `prechargerDuel()` (match.js:219) : crée les toupies des deux joueurs pendant l'écran VS, dessinées sous le plateau. Compte à rebours 3-2-1 contre un humain (presentation.js).
- `prechaufferScene()` (scene.js:96, `compileAsync` par lots de 16) : appelée pour les manches de gobelins (main.js:458-463) ; à vérifier : l'est-elle pour un duel ?
- Mesure : `node outils/mesure-fluidite.mjs pc|tel solo,vrille,duel,jouer`.

## 1. Mesurer d'abord
Duel humain contre humain, 2 navigateurs, chez l'HÔTE et chez l'INVITÉ, PC et téléphone simulé (processeur ralenti) : images longues (> 33 ms et > 50 ms), leur moment exact (arrivée du terrain, lâcher, 1er choc, 1er pouvoir de chaque type, fin) et ce qui les cause : shaders compilés, textures envoyées, modèles lus, objets créés, sons décodés.
Séparer deux choses : les saccades d'affichage, et chez l'invité les à-coups dus au réseau (l'hôte envoie l'état environ 20 fois/s, lecture dans lecture-duel.js). Un préchargement ne corrige que les premières.

## 2. Précharger tout ce que la mesure accuse
À vérifier un par un : terrain du duel (Cuve comprise) et son décor, toupies et skins des deux joueurs, effets de choc et étincelles, flammes, laser, éclairs, toiles, tourbillon, aura de set complet, panneaux de vie et textes, sons du duel.
Commencer dès que l'adversaire est connu (pendant la boutique ou la fin de la manche), par petits morceaux, sans faire saccader ce qui est à l'écran ; finir pendant l'écran VS et le 3-2-1. Réutiliser les objets d'un duel à l'autre au lieu de les recréer.
En partie : mêlée comprise (pas d'écran VS).

## Limites
- Rien ne change dans le combat : règles, vitesse, image, durée de l'attente. Contre un bot, pas de délai ajouté.
- Mémoire du téléphone : mesurer textures et géométries avant / après (`window.__infoGpu()`), libérer après le duel ; pas de contexte 3D perdu.
- Si les à-coups viennent du réseau chez l'invité : le dire avec les chiffres et proposer, ne pas changer la méthode sans l'accord du chef de projet.
- Interrupteur `globalThis.__DUEL_PRECHARGE_AVANT`.

## Livraison
Tableau avant / après (PC, téléphone simulé, hôte, invité), captures identiques, ce qui n'est pas vérifié. Un vrai téléphone ne peut être testé que par Louis.
