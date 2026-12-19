---
name: jeu-threejs
description: Construire, régler et vérifier un jeu web Three.js (boucle de jeu, caméra, commandes tactiles, ressenti, interface, tests PC 1280×800 et téléphone 375×812, liste avant publication). À utiliser pour ajouter ou corriger une mécanique, régler la jouabilité, ou avant de publier.
---

# Jeu Three.js : boucle, ressenti, tests, publication

Pour les jeux web de Louis (Toupie Cafard 2, etc.). Un jeu jouable d'abord, le décor ensuite. Appliquer exactement ce que Louis demande : une retouche ciblée reste une retouche ciblée.

## 1. Concevoir avant de coder (jeu entier ou grosse mécanique)

Trois notes courtes :
- **Fiche de conception** : la promesse au joueur en une phrase ; le ressenti visé ; le verbe principal ; ce que le joueur répète toutes les 5 à 30 s ; ce qui change sur 1 à 5 min ; comment on perd, on apprend, on rejoue ; ce qui est récompensé, ce qui est risqué ; ce que fait un meilleur joueur ; comment la prochaine décision est montrée ; ce qui est hors sujet pour cette version.
- **Contrat de boucle** : « Le joueur fait [verbe] pour [objectif] pendant que [pression] crée un risque ; la réussite donne [récompense], l'échec coûte [coût/rejouer]. » Chaque partie de la phrase doit être prouvée dans le code : le verbe est relié à une vraie commande, l'objectif est visible, la pression existe dans la première minute, la récompense change l'état du jeu (pas seulement l'image), l'échec explique ce qui s'est passé, le redémarrage est rapide.
- **Plan de niveau ou de rencontre** : ce que la caméra voit et ne voit pas ; départ, première décision, première menace, première récompense ; repères ; comment la difficulté monte toutes les 20 à 60 s ; temps de repos ; comment les dangers sont annoncés.

« Explorer une belle scène » n'est pas une conception.

## 2. Construire

1. Lire l'existant : scripts, boucle, commandes, caméra, entités, état, interface, diagnostics.
2. Petites responsabilités bien séparées (noyau, jeu, entités, systèmes, ressources, interface, tests).
3. Avancer par morceaux jouables : commande, état, entité, collision, retour visuel/sonore, affichage. Une rencontre représentative à l'échelle de caméra réelle avant de multiplier le contenu.
4. Boucle : ordre de mise à jour explicite ; pas d'allocation dans le code chaud (réutiliser vecteurs et objets) ; pas à pas de physique fixe si on simule vraiment ; tout le hasard de gameplay passe par un générateur à graine (pour que simulations et tests soient reproductibles).
5. L'état du jeu est la seule vérité : l'interface, le son et les effets lisent des événements du jeu (lancer, choc, ramassage, coup, échec), ils ne recalculent pas les règles.
6. Pièges : une démo statique au lieu d'une boucle ; une mécanique qu'aucune commande ne déclenche ; une caméra qui cache la prochaine décision ; des changements d'état qui n'arrivent jamais à l'interface ou au son ; des abstractions avant qu'une mécanique en ait besoin.

## 3. Caméra et commandes

- Caméra : suivi avec retard réglable, champ de vision (FOV) fixé par test ; elle ne doit jamais cacher le joueur, les menaces ni la prochaine décision.
- Commandes : le geste principal répond en moins de ~100 ms (sinon rien d'autre n'y change rien). Courbes d'accélération et amortissement sur le mouvement du joueur.
- Tactile : zones de 44 px minimum ; marges de sécurité (encoches, barre du bas) ; pas de défilement ni de zoom de page pendant le jeu (`touch-action: none`) ; chaque contrôle visible émet une vraie intention de jeu (sinon il est faux) ; tester au pouce, une main.
- Clavier/souris : les mêmes intentions que le tactile, un seul chemin de code.

## 4. Ressenti de jeu (game feel)

Ordre d'application, chaque couche dépend de la précédente : 1) latence des commandes ; 2) courbes de réponse du mouvement ; 3) retour au contact (flash, écrasement-étirement, arrêt sur image) ; 4) caméra (secousse, coup de FOV) ; 5) son synchronisé avec l'image, avec variation de hauteur/volume pour que les répétitions restent vivantes.

Règle de lisibilité : le retour d'effet clarifie l'état du jeu, il ne cache jamais la prochaine décision. Les plus gros événements (mort, explosion) sont évidents ; les plus petits (ramassage) restent discrets.

Valeurs de départ (à régler par test) :
- **Secousse par traumatisme** : on ajoute du « trauma » par événement (ramassage 0,15 ; coup 0,4 ; explosion 0,7), plafonné à 1, qui décroît d'environ 1,4 par seconde ; l'amplitude est trauma² (les petits événements bougent à peine, les gros claquent). Bruit déterministe lié au temps de jeu. Décalage max ≈ 0,55 unité, roulis ≈ 0,1 rad.
- **Arrêt sur image (hitstop)** : seulement sur les gros coups, 60 à 90 ms avec le temps de jeu à 0,05. On ralentit le delta du gameplay, **jamais** la boucle de rendu : caméra, secousse, animations d'interface et effets lisent le vrai delta.
- **Écrasement-étirement** : déformer à l'impact ou au saut, puis revenir avec dépassement (courbe « easeOutBack »), en gardant le volume.
- Petit gestionnaire d'animations maison (durée, courbe, fin) suffit ; pas besoin de bibliothèque.

## 5. Interface de jeu

- Hiérarchie : survie et état, puis objectif, puis retour d'action, puis décor.
- États à prévoir : jeu, pause, réglages, échec/rejouer, victoire/étape, chargement, commandes tactiles.
- Dimensions stables, marges de sécurité, textes qui rentrent avec les valeurs les plus longues (grands nombres, noms longs), états survol/appui/focus/désactivé.
- Éviter : un tableau de bord de cartes de stats ; une interface qui couvre le joueur ou la menace ; des textes qui bougent ou se coupent sur mobile.

## 6. Tests

Toujours tester **en jouant**, pas seulement en regardant le titre.
1. Installer, construire, vérifier les types, lancer le serveur local.
2. Ouvrir le jeu dans un navigateur, relever les erreurs console, réseau et page.
3. Vérifier que le canevas n'est pas vide (pixels variés).
4. Captures en jeu actif sur deux formats : **PC 1280×800** et **téléphone 375×812** (qualité réduite pour les captures).
5. Exercer : commande principale, progression, échec et rejouer, ce qui vient de changer.
6. Interface : texte qui rentre, marges de sécurité, cibles tactiles, mise en page.
7. Son si changé : déblocage par un geste du joueur, déclenchement, boucles d'ambiance (démarrage/arrêt), pause et redémarrage nettoyés, coupure/volume, erreurs de décodage.
8. Test automatique par robot (partie jouée par script) pour les promesses de difficulté et d'équité ; voir la compétence `equilibrage-incremental`.
9. Animation ou effets en plusieurs phases : capturer une courte séquence non en pause (anticipation, impact, suite).
Les captures seules ne prouvent pas un changement de gameplay. Un test réussi ne prouve pas que c'est agréable à jouer.

## 7. Liste avant publication

1. Construire en mode production et l'essayer sur un serveur statique (pas seulement le serveur de développement).
2. Chemin de base (`base`) correct pour l'hébergement visé ; ressources publiques présentes.
3. Retirer ou masquer : interface de debug, journaux, outils de test, triche.
4. Poids : examiner la taille du paquet et des gros fichiers (textures, modèles, sons) ; viser un chargement raisonnable sur téléphone.
5. Performance mesurée sur le téléphone le plus faible visé (images par seconde), pas seulement sur le PC.
6. Revérifier PC et téléphone sur le build final ; sons ; sauvegarde ; erreurs console.
7. Écrire : commande de déploiement, hypothèses d'hébergement, risques restants.

## Rapport final

Commencer par le résultat : ce qui marche, comment lancer, les commandes, les limites. Dire ce qui a été exécuté et vu ; si quelque chose n'a pas pu être lancé, le dire.

## Source

Adapté et traduit de [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) (compétences threejs-game-director, threejs-gameplay-systems, threejs-game-ui-designer, threejs-qa-release, et sa référence game-feel). Auteur : Majid Manzarpour. Licence MIT (« Copyright (c) 2026 Majid Manzarpour », fichier LICENSE lu le 18/12/2026). Retiré : les compétences et scripts de génération d'images, de modèles 3D et de sons par API payantes (Tripo, Gemini, ElevenLabs, etc.), le script de sondage des clés (`probe_asset_credentials.sh`), les grilles de notation « AAA », la délégation à des sous-agents, les scripts d'échafaudage et d'inspection (non repris, non lus en entier). Date d'adaptation : 18/12/2026.
