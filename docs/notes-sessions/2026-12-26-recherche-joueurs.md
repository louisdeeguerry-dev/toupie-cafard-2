# Étape 4 : vraie recherche de joueurs, 30 secondes (brief du chef de projet au Développeur)

**Demande de Louis (26/12)** : « Il faut vraiment que ce soit un matchmaking qui attend pendant 30 secondes, que les joueurs puissent se connecter à la même session et qu'ils puissent jouer contre. […] Dès qu'on clique sur jouer en partie classée, la partie se lance avec des bots. […] Il faudrait faire pareil pour les parties normales. »

## Pourquoi ça ne marche pas aujourd'hui (lu dans le code)
- La vraie recherche classée existe sur `classe-site` (`bd008df`, worktree `D:\Projets\toupie-cafard-2-classe-site`), mais elle n'est pas dans la version en ligne, où `src/main.js` fait `onJouer: () => demarrer()` : bots tout de suite.
- Même sur `classe-site` elle est éteinte sans `?classe=1` (`src/classe.js`, `ALLUME`).
- Les parties normales n'ont aucune file sur le serveur.

## À faire
1. Branche `recherche-joueurs`, depuis la dernière version publiée (étincelles comprises). Y fusionner `origin/classe-site`. Conflits prévus : PROMPTS.md, docs/INTERRUPTEURS.md, index.html, journal.html, roles/DEVELOPPEUR.md, src/comptes.js, src/data/i18n-en.js, src/main.js. Garder les deux côtés.
2. **Classée** : la recherche en ligne devient le comportement normal, sans `?classe=1`. Compte exigé (déjà fait).
3. **Normale** : même recherche, même écran, file SÉPARÉE de la classée, aucun point de rang. Jouable SANS compte (décision de Louis du 24/12 : « on joue tout de suite »). Pas d'écart de rang à respecter.
4. **Règle d'attente, la même pour les deux** : départ tout de suite à 8 ; sinon départ 30 s après l'arrivée du plus ancien du groupe, avec tous ceux qui cherchent ; des bots complètent jusqu'à 8. En classée, l'écart de rang n'a plus de limite à 30 s. Aujourd'hui `classe_apparier()` attend 60 s à moins de 3 joueurs, et `classe_fenetre()` s'ouvre à 60 s.
5. L'écran montre le temps qui reste sur 30 s et « X / 8 joueurs trouvés » (vrais joueurs seulement). Annuler marche toujours.
6. Serveur injoignable : en normale, partie contre des bots après l'attente ; en classée, message clair et retour, jamais un faux match classé.
7. Le tutoriel et les parties entre amis ne changent pas. Le mode « Entraînement contre des bots » est l'étape 5 : ne pas le commencer.

## Règles
- Le jeu n'affirme jamais que les bots sont de vrais joueurs, et ne montre jamais un minimum de joueurs.
- SQL : fichier de migration à part, qui s'ajoute à `docs/supabase/classe.sql` déjà installé. **Ne rien installer sur la vraie base** : le chef de projet s'en charge avec l'accord de Louis. Fonctions ouvertes sans compte : réduites au minimum, file limitée en taille, aucun accès aux rangs ni aux profils.
- Ancien fonctionnement gardé derrière `globalThis.__RECHERCHE_AVANT`.
- Ne pas publier. `node outils/versionner.mjs`, commit, push de la branche.

## Preuves attendues
- PGlite (`D:/Outils/pglite`) : 8 joueurs = départ immédiat ; 2 joueurs = départ ensemble à 30 s ; 1 joueur = départ à 30 s ; normale et classée jamais mélangées ; une normale ne change aucun rang ; droits du rôle anonyme.
- Deux navigateurs séparés sur le serveur factice : les deux joueurs arrivent dans la MÊME partie et se battent, en normale puis en classée, avec une place finale cohérente chez les deux.
- Une capture PC et une capture téléphone de l'écran de recherche, dans `D:\Projets\toupie-cafard-2\apercus\recherche\`.
- Rapport ≤ 300 mots ; dire ce qui n'est pas vérifié.
