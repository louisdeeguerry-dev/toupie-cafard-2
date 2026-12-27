# Pièces liées au prix des stats (27/12)

Louis : « il faut lier la valeur des stats avec leurs prix ! ». Une pièce donne autant de bonus que de malus **en valeur**,
valeur = points × prix propre de la stat (`PRIX_PROPRE`, src/data/pieces.js, à côté de la table POINT ; la boutique lit la même table).
Prix actuels : Précision × 2, Amplification × 2, Second souffle × 3, toutes les autres × 1. Budget inchangé : 1,6 de bonus et 1,6 de malus
en valeur au niveau 1. Changer un prix dans `PRIX_PROPRE` rééquilibre toutes les pièces au prochain chargement.

- Code : `valeurStat(s, L) = L × prixPropre(s)` (src/data/pieces.js) ; budget, rabot, arrondi du Nid et normaliserNiveaux passent tous par elle.
- Ancien comportement : `globalThis.__PIECES_SANS_PRIX_27_12 = true` (1 point = 1 point).
- Exception voulue : Engrenage double (Multi-lancer, malus fixés à la main).
- Test : `node tests/pieces-prix.mjs`.

## Les 32 pièces qui changent (niveau 1)

Colonnes « valeur » = somme des bonus / somme des malus, en points × prix. Écart > 0 : la pièce donnait trop ; < 0 : pas assez.

| Pièce | Valeur avant (bonus / malus) | Écart avant | Valeur après | Points avant | Points après |
|---|---|---|---|---|---|
| Âme sangsue | 4,80 / 1,60 | +3,20 | 1,60 / 1,60 | souffle +1,60, lames -0,63, rebond -0,97 | souffle +0,53, lames -0,63, rebond -0,97 |
| Âme de phénix | 4,80 / 1,60 | +3,20 | 1,60 / 1,60 | souffle +1,60, vitalite +0,00, prime -1,19, tirelire -0,32, elan -0,09 | souffle +0,53, vitalite +0,00, prime -1,19, tirelire -0,32, elan -0,09 |
| Œil de lynx | 2,54 / 1,60 | +0,94 | 1,60 / 1,60 | precision +0,94, critique +0,66, poids -0,90, lames -0,70 | precision +0,59, critique +0,41, poids -0,90, lames -0,70 |
| Base à pendule | 1,38 / 0,46 | +0,92 | 0,46 / 0,46 | souffle +0,46, equilibre +0,00, puissance -0,37, combo -0,10 | souffle +0,15, equilibre +0,00, puissance -0,37, combo -0,10 |
| Pointe crayon | 2,34 / 1,60 | +0,74 | 1,60 / 1,60 | precision +0,74, critique +0,86, endurance -1,57, glisse -0,03 | precision +0,51, critique +0,59, endurance -1,57, glisse -0,03 |
| Âme boussole | 2,23 / 1,57 | +0,66 | 1,57 / 1,57 | veine +0,91, precision +0,66, combo -0,10, rebond -1,47 | veine +0,64, precision +0,47, combo -0,10, rebond -1,47 |
| Engrenage horloger | 1,13 / 0,57 | +0,57 | 0,57 / 0,57 | precision +0,57, puissance -0,37, elan -0,20 | precision +0,28, puissance -0,37, elan -0,20 |
| Ressort de matelas | 1,13 / 0,57 | +0,57 | 0,57 / 0,57 | precision +0,57, elan -0,20, puissance -0,37 | precision +0,28, elan -0,20, puissance -0,37 |
| Engrenage fin | 0,73 / 0,37 | +0,37 | 0,37 / 0,37 | precision +0,37, puissance -0,37 | precision +0,18, puissance -0,37 |
| Engrenage conique | 0,78 / 0,57 | +0,21 | 0,57 / 0,57 | equilibre +0,35, precision +0,21, puissance -0,37, elan -0,20 | equilibre +0,26, precision +0,15, puissance -0,37, elan -0,20 |
| Noyau de météorite | 1,60 / 1,67 | -0,07 | 1,60 / 1,60 | poids +0,80, lames +0,49, puissance +0,31, equilibre -0,17, endurance -1,36, precision -0,07 | poids +0,80, lames +0,49, puissance +0,31, equilibre -0,16, endurance -1,30, precision -0,07 |
| Base en plomb | 1,60 / 1,82 | -0,22 | 1,60 / 1,60 | poids +0,19, inertie +1,41, elan -0,14, precision -0,22, rebond -1,24 | poids +0,19, inertie +1,41, elan -0,13, precision -0,19, rebond -1,09 |
| Anneau d'inertie | 1,60 / 1,91 | -0,31 | 1,60 / 1,60 | inertie +1,16, endurance +0,37, poids +0,06, lames -0,51, precision -0,31, rebond -0,78 | inertie +1,16, endurance +0,37, poids +0,06, lames -0,43, precision -0,26, rebond -0,65 |
| Ressort catapulte | 0,68 / 0,99 | -0,31 | 0,89 / 0,89 | elan +0,68, puissance -0,37, precision -0,31 | elan +0,89, puissance -0,37, precision -0,26 |
| Couronne bouclier | 1,60 / 1,91 | -0,31 | 1,60 / 1,60 | inertie +1,55, diametre +0,01, blocage +0,04, lames -1,29, precision -0,31 | inertie +1,55, diametre +0,01, blocage +0,04, lames -1,08, precision -0,26 |
| Base aimantée | 1,60 / 1,94 | -0,34 | 1,60 / 1,60 | equilibre +1,60, rebond -1,26, precision -0,34 | equilibre +1,60, rebond -1,04, precision -0,28 |
| Âme aimant | 1,60 / 2,04 | -0,44 | 1,60 / 1,60 | poids +0,24, inertie +1,36, precision -0,44, combo -0,06, rebond -1,10 | poids +0,24, inertie +1,36, precision -0,34, combo -0,05, rebond -0,86 |
| Pointe à bille folle | 1,60 / 2,07 | -0,47 | 1,60 / 1,60 | combo +0,05, chance +0,02, endurance +1,53, equilibre -1,13, precision -0,47 | combo +0,05, chance +0,02, endurance +1,53, equilibre -0,87, precision -0,36 |
| Filière d'araignée | 1,49 / 1,99 | -0,50 | 1,60 / 1,60 | toile +0,21, endurance +1,28, precision -0,50, lames -1,00 | toile +0,22, endurance +1,38, precision -0,44, lames -0,72 |
| Pointe à ressort | 1,53 / 2,02 | -0,50 | 1,60 / 1,60 | rebond +1,44, elan +0,09, equilibre -1,03, precision -0,50 | rebond +1,51, elan +0,09, equilibre -0,76, precision -0,42 |
| Pointe pièce d'or | 1,53 / 2,02 | -0,50 | 1,60 / 1,60 | tirelire +1,43, glisse +0,10, equilibre -1,03, precision -0,50 | tirelire +1,49, glisse +0,11, equilibre -0,76, precision -0,42 |
| Ressort en titane | 0,86 / 1,36 | -0,50 | 1,20 / 1,20 | elan +0,86, puissance -0,37, precision -0,50 | elan +1,20, puissance -0,37, precision -0,42 |
| Ressort spirale | 0,86 / 1,36 | -0,50 | 1,36 / 1,36 | elan +0,16, rebond +0,70, precision -0,50, puissance -0,37 | elan +0,25, rebond +1,11, precision -0,53, puissance -0,30 |
| Âme ressort | 1,22 / 1,71 | -0,50 | 1,53 / 1,53 | rebond +1,22, precision -0,50, lames -0,72 | rebond +1,53, precision -0,53, lames -0,47 |
| Pointe pivot | 1,37 / 1,87 | -0,50 | 1,60 / 1,60 | combo +1,37, equilibre -0,87, precision -0,50 | combo +1,60, equilibre -0,60, precision -0,50 |
| Grand engrenage | 0,69 / 1,19 | -0,50 | 1,23 / 1,23 | puissance +0,69, elan -0,20, precision -0,50 | puissance +1,23, elan -0,20, precision -0,52 |
| Engrenage turbo | 0,69 / 1,19 | -0,50 | 1,26 / 1,26 | puissance +0,69, elan -0,20, precision -0,50 | puissance +1,26, elan -0,20, precision -0,53 |
| Ressort souple | 0,69 / 1,19 | -0,50 | 1,26 / 1,26 | puissance +0,69, elan -0,20, precision -0,50 | puissance +1,26, elan -0,20, precision -0,53 |
| Engrenage briquet | 0,69 / 1,19 | -0,50 | 1,26 / 1,26 | feu +0,52, critique +0,17, precision -0,50, elan -0,20 | feu +0,94, critique +0,31, precision -0,53, elan -0,20 |
| Engrenage rouillé | 0,50 / 0,99 | -0,50 | 1,06 / 1,06 | puissance +0,35, elan +0,15, precision -0,50 | puissance +0,75, elan +0,31, precision -0,53 |
| Ressort à double détente | 1,21 / 1,70 | -0,50 | 1,52 / 1,52 | elan +0,35, puissance +0,85, precision -0,50, equilibre -0,71 | elan +0,45, puissance +1,07, precision -0,53, equilibre -0,46 |
| Âme parapluie | 1,56 / 2,06 | -0,50 | 1,60 / 1,60 | deploie +1,56, equilibre -1,07, precision -0,50 | deploie +1,60, equilibre -0,80, precision -0,40 |

Les pièces sous 1,6 (Ressorts, Engrenages…) ont un malus raboté (règle du 8/12 : le pire assortiment garde au moins 1 % de la stat), et perdent autant de bonus en valeur, comme avant.
Les 10 trop fortes perdent du bonus de Second souffle ou de Précision ; les 22 trop faibles gagnent du bonus (leur malus de Précision comptait moitié trop peu).
