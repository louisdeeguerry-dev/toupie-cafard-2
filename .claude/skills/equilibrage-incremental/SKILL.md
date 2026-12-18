---
name: equilibrage-incremental
description: Équilibrer un jeu incrémental ou d'économie (Toupie Cafard) avec la méthode des points fixes (table POINT : effet ↔ point ↔ 💰) et des simulations de milliers de parties de bots. À utiliser pour régler une stat, un prix, une courbe, une amélioration, ou quand une stratégie passive semble gagner.
---

# Équilibrage d'un jeu incrémental, méthode de Louis

Règle absolue : changer **seulement** ce que Louis demande. Ne jamais toucher un autre paramètre « au passage ».

## Principe : des points fixes

- Chaque stat est **convertible** : effet ↔ point ↔ 💰. Une table `POINT` donne, pour chaque stat, ce que vaut **un point** en effet. Un point a **un seul prix** en 💰, le même pour toutes les stats.
- Équilibrer = **changer ce que vaut un point** dans la table `POINT` (la valeur d'effet d'un point), pas bricoler des prix ou des formules isolés. Si une stat est trop forte, un point de cette stat donne moins d'effet ; si elle est trop faible, il en donne plus.
- Conséquence : toutes les stats se comparent sur la même échelle, et un réglage reste lisible (« 1 point de X = tant »).
- Les chiffres **affichés au joueur = les chiffres du calcul**. Une seule source de vérité (la table et les formules du code) ; l'interface lit le calcul, elle ne réécrit pas de valeurs. Vérifier à chaque changement qu'un nombre affiché est bien celui qui est utilisé.

## Méthode de mesure : simulations de bots

1. **Isoler le modèle** : le calcul du jeu doit pouvoir tourner sans l'interface (Node, sans navigateur) avec un générateur aléatoire à graine, donc reproductible. Si le jeu n'est que dans le navigateur, on peut aussi lancer des simulations dans plusieurs onglets.
2. **Des bots avec des stratégies explicites** : un bot par façon de jouer (tout dans une stat, mixte, passif/inactif, actif optimal, aléatoire, « joueur moyen »). Chaque bot choisit ses achats avec une règle simple et écrite.
3. **Des milliers de parties par bot et par configuration** (Monte-Carlo) ; relever moyenne, médiane, écart, pires et meilleurs cas, taux de victoire, temps pour atteindre chaque étape. Un seul résultat ne prouve rien : le hasard peut tromper.
4. **Changer une seule chose à la fois**, relancer, comparer au point de départ (même graine, même nombre de parties).
5. **Tableau de sortie** (un fichier Excel/CSV est pratique) : stat, bot, résultat, écart par rapport à la cible. Noter ce qui a été mesuré et ce qui ne l'a pas été (« non vérifié »).

## Critères à vérifier à chaque passe

1. **Aucune stratégie passive ne doit battre le jeu actif.** Un bot qui n'agit pas, ou qui ne fait que cumuler, doit finir nettement derrière un bot qui joue vraiment. Sinon le jeu récompense l'attente.
2. **Aucune stat dominante** : tous les bots « une seule stat » doivent rester en dessous d'un bot mixte raisonnable, et aucune stat ne doit être ignorée par tous les bons bots (stat inutile) ni choisie par tous (stat obligatoire).
3. **Valeurs aberrantes** : comparer chaque stat aux autres et à sa cible. Une stat sans cible écrite n'est pas jugée : la noter comme telle.
4. **Courbe de progression** : le temps entre deux étapes ne doit ni exploser, ni tomber à zéro ; pas de mur brutal ni de palier gratuit. Vérifier début, milieu et fin de partie séparément.
5. **Économie** : repérer les sources (gain) et les puits (dépense). Une source sans puits fait gonfler les nombres ; un puits sans source bloque le joueur. Le prix croît-il plus vite que le gain (voulu) ou l'inverse (cassé) ?
6. **Stratégies dégénérées** : chercher activement un bot « tricheur » (boucle d'achat/vente, cumul d'effets, cas limites, valeur 0 ou très grande).
7. **Tailles et valeurs limites** : au minimum et au maximum de chaque paramètre, le jeu reste cohérent (pas de division par zéro, pas de dépassement).

## Si la donnée manque

Ne jamais déclarer « équilibré » sans mesure. Le verdict honnête est « non évalué, pas de donnée ». Absence de donnée ≠ bon résultat.

## Gabarit de rapport

- Données et fichiers lus ; version du jeu ; graine et nombre de parties.
- Verdict : non évalué / sain / points d'attention / problèmes graves (le pire constat décide).
- Valeurs aberrantes ; stratégies dégénérées ; progression ; recommandations classées ; valeurs à surveiller.
- Pour chaque changement proposé : quelle ligne de la table `POINT`, ancienne valeur, nouvelle valeur, effet mesuré.
- Ne rien appliquer sans l'accord de Louis ; sur une demande précise, ne modifier que cela.

## Pièges connus (à confirmer sur le projet)

- Les fichiers du PC peuvent être en fins de ligne CRLF : éditer sans casser les fins de ligne.
- Vérifier qu'une affirmation chiffrée donnée à Louis vient du code et d'une mesure ; sinon écrire « non vérifié ».

## Source

Méthode de Louis (points fixes, table POINT, simulations de bots, notes de projet du 15–17/12/2026) ; structure du rapport et critères d'analyse inspirés de la commande `/balance-check` de [Donchitos/Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT, « Copyright (c) 2026 Donchitos », LICENSE lu le 18/12/2026 ; fichier `.claude/skills/balance-check/SKILL.md` lu via résumé, rien recopié). Texte écrit pour ce dépôt. Date : 18/12/2026.
