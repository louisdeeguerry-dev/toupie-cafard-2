# Consigne : mettre le Coup de pouce en ligne, avec son tutoriel et ses pièces (26/12)

**Louis, mot pour mot** : « Est-ce que le coup de pouce est en ligne? Sinon, il faut le mettre. Et bien adapter le tuto au début pour apprendre les gens à utiliser le coup de pouce. Il faudra donc créer des nouvelles pièces qui ont des malus de coup de pouce, etc. »
(Avant, le même jour : « faut créer plein de pièces qui auront ces stats à l'intérieur ».)

État vérifié : absent de `achats-ouverts` et de `gh-pages`. Il existe sur `coup-de-pouce-equilibre` (`e0c3588`) avec l'ANCIENNE règle.

## Étape 1 : la règle et le tutoriel (Développeur, après l'actualisation du jeu, avant les duels fluides)
- Règle : `2026-12-26-coup-de-pouce.md`, partie « RÈGLE PRÉCISÉE PAR LOUIS ». Le geste part au relâchement, premier point → dernier point ; les élans s'additionnent ; un seul par lancer.
- Branche `pouce-en-ligne` à partir de `actualisation`, en y fusionnant `coup-de-pouce-equilibre`.
- **Tutoriel** (`src/tutoriel.js`) : une étape où le joueur FAIT le geste, dans une manche de gobelins, juste après un lancer : « 👆 Ta toupie tourne : glisse le doigt pour lui donner un coup de pouce ! » (souris : « clique et trace un trait »).
  - Montrer le geste (doigt animé qui trace un trait), puis attendre qu'il soit fait ; un mot de réussite quand la toupie repart.
  - Dire l'essentiel, court : quand tu veux, une fois par lancer, l'élan s'ajoute à celui de la toupie.
  - Si la toupie s'arrête avant le geste : pas de blocage, l'étape revient au lancer suivant.
  - Le tutoriel garde tout le reste, ses 3 boîtes comprises.
  - Un joueur qui a déjà fini le tutoriel voit l'aide courte à son premier lancer, une seule fois.
- Texte FR et EN, PC et téléphone, captures `apercus/coup-de-pouce/`.

## Étape 2 : l'équilibre (Équilibreur, après l'étape 1)
Base, `POINT.pouce`, modèle des bots, en vraie physique avec la nouvelle règle ; toujours moins fort que l'Élan à points égaux ; utile en duel comme contre les gobelins.

## Étape 3 : les pièces (Artiste dès maintenant pour la 3D, Équilibreur pour les points)
- Environ 8 nouvelles pièces, sur tous les emplacements et de raretés différentes : certaines avec un BONUS de Coup de pouce, d'autres avec un MALUS payé par un autre avantage.
- Logique mécanique (règle 5) : on pousse la toupie du doigt. Bonus = le doigt accroche ou la toupie repart facilement (couronne moletée, anneau à crans, bague libre sur roulement, base légère). Malus = le doigt glisse ou la masse résiste (dôme poli, couronne basse et lisse, base très lourde).
- Pas de nouvelle stat. Aucune pièce réservée à l'argent réel. Les pièces existantes ne changent pas.
- **Blender seulement** : aucun crédit Meshy (pas d'accord de Louis).
- Bonus et malus chiffrés par l'Équilibreur, au même budget que les autres pièces de leur rareté ; malus : vérifier que la part ne devient jamais négative et que la fiche l'affiche clairement.

## Publication
Règle + tutoriel + équilibre partent ensemble. Les pièces suivent dès qu'elles sont prêtes : elles ne doivent pas retarder le Coup de pouce.

## Ajout de Louis (26/12, 18:25 UTC, reçu le soir)
« Le coup de pouce doit être en % de l'élan de base » ; « La toupie de base doit avoir un coup de pouce moyen ». Donc à l'étape 1 (règle) :
- force = X % de l'élan de lancer de la toupie, affiché en % ;
- toute toupie a un Coup de pouce moyen sans aucun point : le geste marche pour tout le monde dès la première partie (le tutoriel aussi) ;
- valeur provisoire à mettre dans une seule constante ; l'Équilibreur la règle (`2026-12-26-feu-perte-et-grande-passe.md`, étape 3).
