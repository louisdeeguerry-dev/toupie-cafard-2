# Même force de coup en duel et contre les gobelins (28/12)

**Décision de Louis** : supprimer l'écart de 18 % entre un coup sur une toupie (40 ÷ 6 = 6,667) et un coup sur un gobelin (5,655), et monter la vie
des gobelins d'autant. Un point ajoute le même nombre de dégâts partout ; la difficulté ne bouge pas.

Rapport exact : 6,667 ÷ 5,655 = **1,1789** (`RAPPORT_COUP`, src/config.js). Ancien jeu exact : `globalThis.__COUP_DIFFERENT_AVANT_28_12 = true`.

## Ce qui change

| Valeur | Avant | Après | Où |
|---|---|---|---|
| Coup sur un gobelin (toupie de base) | 5,655 | 6,667 | config.js, `COMBAT.K_CAFARD_ROTATION` |
| Vie d'un gobelin, 1re manche | 3 | 3,537 | config.js, `VIE_20_12.depart` |
| Vie d'un gobelin, 10e manche | 3,91 | 4,61 | suit (toujours +3 % par manche) |
| Base de l'Arc et du Laser | 2,6 | 3,065 | config.js, `DEGATS_BASE` |
| Arc électrique, par point | 0,121 | 0,143 | suit |
| Laser, par point | 0,100 | 0,118 | suit |
| Traînée de feu et brûlure, par seconde (force 1) | 8 | 9,43 | stats.js, `FEU_REF.gobelin` |
| Paquet de brûlure | 0,5 | 0,589 | physics.js, `PAQUET_FEU` |
| Amplification, par point | 0,226 | 0,266 | pieces.js, table `POINT` |
| Lames, par point, sur un gobelin | 0,044 | 0,052 | suit (0,052 en duel, inchangé) |
| Augmentes de dégâts (`AUG_REF.coup`) | 5,655 | 6,667 | suit |

Suivent sans réglage : critique, propagation, armure et vie des types spéciaux (multiples de la vie de base), bots (`DEGATS_BASE`).
Rien à changer : Nid (un nombre de gobelins), argent (ne dépend ni de la vie ni des dégâts), toiles et pièges (aucun dégât aux gobelins).
En duel, rien ne bouge : l'Amplification y valait déjà 0,266.

## Preuve

- `tests/meme-coup.mjs` : 27 cas (chaque source seule, augmentes, propagation forcée, tout ensemble), manches 1, 4 et 8, vraie physique, mêmes tirages,
  contre la copie du jeu d'avant. Mêmes coups, mêmes morts, même argent, mêmes duels ; écart sur la part de vie enlevée < 3e-15 (arrondi de calcul).
  L'interrupteur rend l'ancien jeu à 0 près. Quatre oublis volontaires (brûlure, Amplification, augmentes, base Arc/Laser) sont tous détectés.
- 800 parties entre bots (deux graines) : sorties identiques au caractère près.
- 400 parties entières à 8 joueurs (vraie physique, vraie boutique, 13 réglages de joueurs) et une bibliothèque de 224 parties : résultats identiques au bit près
  (places, argent, achats, durée).
- Les premiers passages donnaient 3 parties différentes sur 400. Cause : le banc. Les éclairs lumineux de l'Amplification (physics.js, `A.prochain`) suivent l'horloge
  réelle et prenaient 5 tirages chacun dans la suite fixe ; le même jeu, rejoué, différait de lui-même. Effet visuel, antérieur à ce changement : jeu non modifié.

## Partie en ligne

Le salon n'envoie que des POINTS (`niveaux`) et des vies de joueurs, jamais des dégâts ni la vie d'un gobelin (src/multi.js). Chaque écran calcule la vie des
gobelins avec `CAFARDS.vieCafard` : l'invité a donc la même que l'hôte. (Lecture du code ; pas d'essai à deux navigateurs.)
