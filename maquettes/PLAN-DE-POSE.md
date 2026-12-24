# Plan de pose des menus (étape 1 de « la beauté du jeu »)

Maquette : `maquettes/menus.html` (24/12/2026, Artiste). À lire par le Développeur. Rien n'est posé dans le jeu.
**Louis a choisi l'accueil B, la vitrine (24/12).** L'accueil A reste dans la maquette, marqué « non retenu ».

## Audit (jeu local, PC 1000×650 et téléphone 412×839)
1. **Connexion** : formulaire web nu, aucune toupie. Cibles correctes (toutes ≥ 44 px).
2. **Accueil** : deux boutons JOUER sur PC (barre et carte), carte à moitié vide, « Défier un ami » sur trois lignes ; sur téléphone la carte prend la moitié basse et la toupie reste petite.
3. **Atelier** : Renommer et Supprimer à 40×40 px, côte à côte.
4. **Collection** : 11 à 12 cibles de 40 px, deux rangées de filtres, mur de cartes « ??? ».
5. **Boutique de boîtes** : la plus belle, mais violette quand tout le reste est brun : deux familles.
6. **Missions** : onglets de 40 px, pied très bavard.
7. **Réglages** : cases de 24 px, liste de langue de 19 px de haut, contrôles bruts du navigateur.
8. **Salon** : code affiché deux fois, case « bots » de 13 px, aucune toupie visible, « Lancer » hors de l'écran sur PC.
9. **Recherche et écran VS** : 🤖 à côté des noms, contraire au souhait de Louis ; PRÊT à mi-hauteur sur téléphone.
10. **Partie et bilan** : boutons de 40 px en haut, loin du pouce ; pastilles éparpillées ; au bilan, Relancer et Prêt font 40 px de haut et sont calés à gauche.

## Règle d'accord des écrans
- **Menus = violet** : accueil, salon, recherche, missions, réglages, collection, boutique. On est devant la vitrine.
- **Partie = noyer et laiton** : manches, duel, boutique entre deux manches, bilan. On est à la table.
- **Ce qui relie les deux** : la toupie est toujours posée sur du noyer, même dans les menus ; le bouton principal est toujours orange ; mêmes formes, tailles et icônes partout.
- L'écran VS fait la bascule entre les deux.
- Dans le CSS : une classe `.menus` change `--noyer1`, `--noyer2`, `--laiton` et `--doux` (valeurs dans la maquette, ligne « Règle d'accord »). Le reste du style est commun.
- L'atelier garde son décor orange aujourd'hui ; son passage au violet est à demander à Louis.

## Règles de la nouvelle famille
- **Plaque** : en partie, noyer dégradé, filet laiton, quatre rivets ; dans les menus, violet dégradé, filet lilas, sans rivets. Classe `.plaque`, CSS pur, sans image ni flou.
- **Un seul bouton orange par écran** (`.b1`, 68 px). Le reste en noyer (`.b2`, 52 px ; `.jeton` rond, 48 à 56 px).
- **Choix entre deux ou trois** : `.jauge2` ; bord cyan sur le choix actif dans les menus, orange en partie.
- Cibles d'au moins 44 px ; marges de 14 px ; tenir compte de `env(safe-area-inset-*)`.
- Polices du système. Pas de `backdrop-filter`, pas d'ombre animée ; seules `transform` et `opacity` bougent.
- Icônes : `assets/icones-maison`. Discord et Stats sont de simples tracés SVG écrits dans la page.

## Interrupteur
Au tout début de `index.html` : `if (!globalThis.__INTERFACE_AVANT) document.documentElement.classList.add('ui2')`.
Tout le CSS nouveau est préfixé `.ui2`. Côté JS, un seul test : `const UI2 = document.documentElement.classList.contains('ui2')`.
Les identifiants existants sont gardés, donc les écouteurs aussi. À ajouter à `docs/INTERRUPTEURS.md` par `node outils/interrupteurs.mjs`.

## Étapes, à livrer une par une

### 1. Socle et bots invisibles (petite)
- `index.html` : variables et classes `.plaque .b1 .b2 .jeton .jauge2` copiées de la maquette ; `.ui2 .btn` et `.ui2 .btn.second` prennent ce style.
- (Fait par le Développeur, `45b992f`.) Retirer le 🤖 : `rechercher()` (`src/ui.js`, vers 672), `presenterDuel()` (`src/presentation.js`, 46), nom de secours « 🤖 » (`src/multi.js`, 371 et 372). Retirer aussi la phrase « le salon est complété par des bots » de `#recherche`.
- Fini quand : aucun 🤖 ni « bot » lisible du menu au bilan.

### 2. Accueil et navigation
- `index.html` : `#nav`, `#menu`, `#modes`, `#jouer`, `[data-ecran=ami]`, `#entrainement`, `#raccourcisMenu`, `#profil`.
- Barre du bas sur téléphone, colonne à gauche sur PC : Boutique, Atelier, Accueil, Collection, Missions. Réglages passe en haut à droite ; Défi devient « Entre amis » sur l'accueil.
- `#navJouer` masqué sur l'accueil. `#refaireTutoMenu` va dans les Réglages. `majJouer()` (`src/main.js`, 366) : garder le cas « Tutoriel ».
- Niveau et écrous en haut : `#navProfil`, rempli dans `src/ui.js` (358).
- **Décor 3D prêt** : `src/vitrineNeon.js`. Trois lignes à poser dans `src/main.js` :
  1. en tête : `import { vitrineNeon, majVitrineNeon, prechaufferVitrineNeon } from './vitrineNeon.js';`
  2. dans `allerA()`, juste après `placerVitrine(…)` : `if (UI2) vitrineNeon(ecran === 'menu');`
  3. dans `boucle()`, entre `majAtelier(dt, t);` et `rendre(vitrine, vitrineCam);` : `majVitrineNeon(dt, t);`
- Conseillé, pendant l'écran de chargement et après `majModeles` : `await prechaufferVitrineNeon(haloActif);`. Sans lui, la première image prend environ une seconde (1 039 ms contre 90 ms, mesurés une fois sur le PC).
- Pour garder la vitrine derrière d'autres menus : `vitrineNeon(['menu', 'ami', 'missions'].includes(ecran))`. Atelier et boutique : jamais.
- Place de la toupie à l'écran : constante `PLACE` du module. Les cartes et le bouton doivent rester sous 64 % de la hauteur sur téléphone, et dans les 43 % de gauche sur PC.
- La plaque du nom se pose sur le pied du présentoir.
- Bouton Discord : seulement quand le serveur existe (`docs/DISCORD.md`).
- Fini quand : un seul bouton orange, toupie entière et visible à 375×812 et 1000×650.

### 3. Salon entre amis
- `index.html` : `#salonAmi`. `majSalon()` (`src/main.js`, 920) dessine 8 places au lieu des lignes `.salon-joueur`.
- Garder `#salonCode`, `[data-mode-salon]`, `#salonBots` (case habillée en interrupteur, texte « Compléter la table à 8 »), `#lancerDefi`, `#quitterSalon` (flèche en haut à gauche).
- Supprimer à l'affichage le code en double, `#salonCompo` et le long `#salonModeTexte`.
- Miniature de chaque toupie : il n'existe pas de fonction pour ça. La dessiner une fois à l'arrivée du joueur avec le moteur 3D déjà ouvert, en 240×180, puis la garder en mémoire. Jamais 8 scènes 3D en même temps.
- Invité : pas de bouton orange, mais « L'hôte lance la partie ». Le `disabled` à moins de 2 joueurs reste.
- Fini quand : 1, 4 et 8 joueurs tiennent sans défiler à 375×812.

### 4. Recherche classée
- Dépend du classé (`docs/supabase/classe.sql`, pas encore exécuté). `#recherche` et `rechercher()` : compteur « X / 8 joueurs trouvés », 8 emplacements (4 par ligne), temps écoulé, texte « Recherche d'adversaires… », Annuler, Discord.
- Ne pas afficher de minimum de joueurs, et ne jamais affirmer que les 8 sont de vrais joueurs (Louis, 24/12).
- Après 60 s, la partie non classée est proposée dans la plaque centrale.
- Partie normale : même écran, sans compteur « / 8 ».
- Fini quand : Annuler sort vraiment de la file du serveur.

### 5. Interface en partie
- `#hud` : `.haut` devient une seule plaque (`#vies`, `#manches`, `#argent`, `#quitter`). `majHud()` (`src/ui.js`, 718) : barre de vie et points d'étape à la place des emojis.
- `#btnStats`, `#btnEmote` en bas à gauche, `#accelerer` en bas à droite, 56 px. `#aide` et `#minuteur` fondus en une consigne avec une barre de temps.
- `#salon` (classement) reste sur PC seulement. `#objectif` et `#lancers` fondus en bas.
- Attention : ces boutons ne doivent pas prendre le geste de visée. Vérifier un lancer partant du bas de l'écran.
- Fini quand : un duel, une manche et un entraînement passent sur les deux formats.

### 6. Finitions
- Bilan : Prêt en orange, pleine largeur, 68 px ; Relancer en `.b2`. Écran VS : PRÊT en bas.
- Atelier, Collection, Missions, Réglages, connexion : mêmes classes, cibles portées à 44 px.
- `combo` affiche encore « /cafard » (`src/ui.js`, 226) : écrire « /gobelin ».

## Limites de la maquette
- Aucun bouton n'agit sur le jeu : ils changent seulement d'écran ou de choix.
- L'interface en partie est posée sur une image fixe. Non testée en mouvement, ni sur un vrai téléphone.
- Les joueurs du salon et de la recherche sont des exemples.
