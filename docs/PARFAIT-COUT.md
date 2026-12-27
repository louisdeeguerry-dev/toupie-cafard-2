# Lancer parfait : zone plus fine, Précision plus chère (27/12)
Décision de Louis : le parfait garde ses +25 %, la zone devient plus fine et la Précision coûte plus cher. Branche `parfait-cout`.
Ancien comportement complet : `globalThis.__PARFAIT_AVANT_27_12 = true`.

## Ce qui change
| | Avant | Après | Où |
|---|---|---|---|
| Zone de départ | 10 % de la jauge | **5 %** | `ZONE_PARFAIT`, src/config.js |
| 1 point acheté (ou bonus de pièce) | +1,25 % de la jauge | pareil | src/stats.js |
| 1 point de malus de pièce | −1,25 % | **−0,63 %** (moitié) | `MALUS_ZONE`, src/config.js |
| Prix de la Précision | comme les autres | **× 2** | `PRIX_PROPRE`, src/data/boutique.js |
| Part de parfaits d'un bot | 0,8 × habileté² | 0,8 × habileté² × (sa zone ÷ 10 %) | src/bots.js |

## Part de parfaits (HYPOTHÈSE : aucune donnée de vrais joueurs ; tests/equilibrage/part-parfait.mjs)
| Erreur du geste | 0 point | 6 points | 12 points |
|---|---|---|---|
| 30 ms | 52 → 30 % | 76 → 62 % | 90 → 82 % |
| 50 ms | 34 → 19 % | 53 → 41 % | 69 → 59 % |
| 80 ms | 22 → 12 % | 36 → 27 % | 48 → 40 % |

Pourquoi pas moins de 5 % : au milieu de la jauge, l'aiguille avance de 4,8 % par image à 60 images par seconde ; une zone plus fine serait parfois sautée sans être vue. Largeur à l'écran : 16 px sur PC, 14 px sur Pixel 7.

## Prix cumulé (lots communs)
| Points | 3 | 6 | 9 | 12 |
|---|---|---|---|---|
| Avant | 19 | 73 | 178 | 350 |
| Après | 37 | 146 | 357 | 700 |

## Duels à argent égal (vraie physique, 600 duels, ± 2)
Le joueur Précision met la moitié de son argent dans la Précision, le reste dans une toupie équilibrée ; l'autre met tout dans la toupie équilibrée. L'argent en plus gagné sur les gobelins est compté.

| Argent dépensé | 200 | 400 | 800 | 1 500 |
|---|---|---|---|---|
| 50 ms, avant | 59 % | 49 % | 54 % | 60 % |
| 50 ms, **après** | 43 % | 44 % | 57 % | 54 % |
| 30 ms, avant → après | | 47 → 55 % | 50 → 60 % | |
| 80 ms, avant → après | | 40 → 32 % | 53 → 48 % | |

Plus le geste est sûr, plus la Précision rapporte ; une zone fine creuse cet écart. Un parfait rapporte aussi × 1,1 à 1,4 d'argent selon l'étape.

Place en partie simulée (`passe-places.mjs`, 8 joueurs, 4,5 = milieu), avant → après : 30 ms 2,5 → 2,0 ; **50 ms 2,7 → 3,0** ; 80 ms 3,5 → 4,0. Les autres stats de duel vont de 2,6 à 5,0. Avec un prix × 3, à 50 ms : 3,4.

## Pièces et malus
22 pièces sur 118 retirent de la Précision (au plus 1,5 point au niveau 5), 7 en ajoutent. Leurs points ne changent pas. Seules, aucune ne supprime la zone.

| Toupies sans aucune zone | Avant (10 %) | 5 %, malus entiers | 5 %, malus moitié (retenu) |
|---|---|---|---|
| Pièces au hasard, niveau 3 | 0 % | 0,1 % | 0 % |
| Pièces au hasard, niveau 5 | 0 % | 6 % | 0 % |
| Bots à 1 000 points de rang | 0 % | 3 % | 0 % |
| Bots à 3 000 points de rang | 0 % | 19 % | 0 % |

Le pire assemblage (−7,9 points) garde 0,05 % de zone : presque rien, comme avant (0,1 %).

## Bots
Part de parfaits en duel contre un joueur, avant → après (sans achat, malus de leurs pièces compris) : rang 0 : 10 → 5 % ; 1 000 points : 43 → 18 % ; 3 000 points : 65 → 25 %. Les meilleurs bots deviennent donc plus faciles, comme un joueur qui porterait les mêmes pièces.

## À savoir
- Chance au-delà de 100 % : si elle tire la Précision, le lot se paie au prix de la Chance (règle du 18/12), donc sans le × 2. Non touché.
- Les duels de bots entre eux ne comptent pas les parfaits (déjà le cas avant) : un bot qui achète de la Précision paie maintenant deux fois plus pour rien dans ces duels-là.
- Missions « lancers PARFAIT » (20 par semaine, 80 par mois) : environ deux fois plus longues sans Précision. Proposition, non appliquée : 10 et 40.

## Non vérifié
Partie à la main, duel en ligne, vraie part de parfaits des joueurs, téléphone lent (30 images par seconde).
