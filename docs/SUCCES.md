# Succès du début de jeu (proposition du 25/12/2026, Équilibreur)

Règle de Louis (25/12) : « les récompenses sont toujours aléatoires. On gagne que des boîtes. » Chaque succès donne donc des boîtes mystère ordinaires : même tirage que dans la boutique, aucune garantie d'emplacement.

**Conclusion : 1 boîte par succès, soit 16 boîtes en tout (dosage A).** Vers la 5e partie, un débutant a remplacé 5,4 emplacements sur 6 (3,3 aujourd'hui) ; 92 % en ont au moins 5. Donner plus de boîtes coûte cher pour peu de gain. Rien n'est codé dans le jeu.

> **26/12 : les succès donnent des écrous et plus de boîte** (10 à 100 selon l’effort, 505 en tout). Montants : `src/data/succes.js` et docs/RECOMPENSES.md. Les boîtes citées ci-dessous et dans tests/equilibrage/succes.mjs sont l’ancien dosage, gardé derrière `__RECOMPENSES_AVANT_26_12`.

## Les 16 succès (1 📦 chacun)

| Palier | Nom | Condition | Événement |
|---|---|---|---|
| 1. Premiers tours | Premier tour de piste | Termine 1 partie | `partie` |
| | Bing ! | Gagne 1 duel | `duel` |
| | Dans le mille | 1 lancer PARFAIT | `parfait` |
| | Panier percé | Achète 10 améliorations en partie | `achats` |
| 2. Ma première toupie | Gobe-gobelins | Écrase 150 gobelins | `cafards` |
| | Jamais deux sans trois | Termine 3 parties | `partie` |
| | Mains dans le cambouis | Équipe 3 pièces qui ne sont pas de départ | **nouveau** `equiper` |
| | Adieu, toupie de série | Possède une pièce gagnée pour les 6 emplacements | lecture de `save.collection` |
| 3. Ça tourne rond | Cinq sur cinq | Termine 5 parties | `partie` |
| | Pépites sur pattes | Écrase 3 gobelins dorés (il faut acheter de la Chance : 0 % de dorés au départ) | `dores` |
| | Double emploi | Possède une pièce en 2 exemplaires (niveau 2) | lecture de `save.collection` |
| | La cour des grands | Finis 1 fois dans les 4 premiers | `top4` |
| 4. Vieux briscard | Cogneur | Gagne 15 duels | `duel` |
| | Pilier de bureau | Termine 15 parties | `partie` |
| | Fléau des gobelins | Écrase 2 000 gobelins | `cafards` |
| | Le roi du bureau | Gagne 1 partie | `victoire` |

Aucun ne demande un ami. Les 8 premiers ne demandent pas une bonne place.

## Trois dosages mesurés

- **A, 16 boîtes** : 1 par succès.
- **B, 22 boîtes** : 2 pour Premier tour de piste, Bing !, Gobe-gobelins et Jamais deux sans trois ; 3 pour Cinq sur cinq ; 1 ailleurs.
- **C, 30 boîtes** : 3 pour ces cinq succès ; 2 pour Dans le mille, Panier percé, Mains dans le cambouis et Le roi du bureau ; 1 ailleurs.

2 000 joueurs par case. Chaque case : **pièces gagnées · emplacements remplacés sur 6 · joueurs à 5 emplacements ou plus / à 6**.

| Débutant (place moyenne 6,8) | Aujourd'hui | **A (16)** | B (22) | C (30) |
|---|---|---|---|---|
| 1 partie | 3,9 · 3,0 · 0 / 0 % | **9,5 · 4,7 · 62 / 15 %** | 11,6 · 5,1 · 78 / 30 % | 16,8 · 5,5 · 94 / 58 % |
| 3 parties | 4,0 · 3,0 · 1 / 0 % | **13,3 · 5,2 · 85 / 38 %** | 17,6 · 5,6 · 95 / 62 % | 24,7 · 5,8 · 99 / 84 % |
| 5 parties | 4,8 · 3,3 · 6 / 0 % | **15,3 · 5,4 · 92 / 49 %** | 21,6 · 5,8 · 99 / 77 % | 28,6 · 5,9 · 100 / 90 % |
| 10 parties | 7,2 · 4,2 · 35 / 4 % | **18,8 · 5,6 · 96 / 66 %** | 24,9 · 5,8 · 100 / 85 % | 31,7 · 5,9 · 100 / 94 % |
| 30 parties | 14,6 · 5,4 · 90 / 48 % | **28,8 · 5,9 · 100 / 90 %** | 34,7 · 6,0 · 100 / 95 % | 41,6 · 6,0 · 100 / 98 % |
| 100 parties | 37,6 · 6,0 · 100 / 97 % | **52,4 · 6,0 · 100 / 99 %** | 58,3 · 6,0 · 100 / 100 % | 65,1 · 6,0 · 100 / 100 % |

| Moyen (place moyenne 3,7) | Aujourd'hui | **A (16)** | B (22) | C (30) |
|---|---|---|---|---|
| 1 partie | 4,2 · 3,1 · 2 / 0 % | **11,3 · 5,0 · 74 / 25 %** | 13,8 · 5,2 · 85 / 40 % | 19,4 · 5,6 · 97 / 67 % |
| 3 parties | 6,2 · 3,9 · 22 / 2 % | **17,8 · 5,6 · 95 / 61 %** | 21,9 · 5,7 · 98 / 73 % | 29,2 · 5,9 · 100 / 90 % |
| 5 parties | 9,1 · 4,6 · 56 / 13 % | **22,2 · 5,8 · 99 / 77 %** | 28,2 · 5,9 · 100 / 87 % | 35,3 · 5,9 · 100 / 95 % |
| 10 parties | 14,3 · 5,3 · 86 / 41 % | **27,7 · 5,9 · 100 / 88 %** | 33,5 · 5,9 · 100 / 93 % | 41,0 · 6,0 · 100 / 97 % |
| 30 parties | 34,9 · 5,9 · 100 / 92 % | **50,5 · 6,0 · 100 / 99 %** | 56,2 · 6,0 · 100 / 99 % | 64,1 · 6,0 · 100 / 100 % |
| 100 parties | 103,4 · 6,0 · 100 / 100 % | **119,3 · 6,0 · 100 / 100 %** | 125,0 · 6,0 · 100 / 100 % | 133,2 · 6,0 · 100 / 100 % |

**Quel emplacement bloque ?** Joueurs ayant l'emplacement rempli après 5 parties :

| Débutant | Base | Couronne | Pointe | Âme | Engrenage | Ressort |
|---|---|---|---|---|---|---|
| Aujourd'hui | 48 % | 72 % | 76 % | 50 % | 45 % | 44 % |
| Dosage A | 88 % | 98 % | 99 % | 88 % | 84 % | 84 % |

Ce n'est pas l'âme : elle n'a pas de commune, mais beaucoup de rares et d'épiques. Ce sont l'engrenage et le ressort, qui ont peu de pièces différentes.

**Long terme.** Le rythme ne change pas après les succès : de la 30e à la 100e partie, un débutant gagne 23,6 pièces avec A et 23,0 sans ; un moyen, 68,8 et 68,5. Le coût est ponctuel : 16 boîtes = 1 600 écrous au prix de la boutique. Un débutant met aujourd'hui environ 48 parties à gagner 16 pièces (33,6 en 100 parties, hors boîtes du début).

**Limites.** Pas de physique. Hypothèses non mesurées : 3 parties par jour, 1 lancer PARFAIT par partie (débutant) ou 2 (moyen), 1 % de gobelins dorés (0 % sans Chance), écrous dépensés en paquets à 100. Le niveau du joueur ne monte pas avec ses pièces. Le compte des achats par partie n'est pas vérifié en jeu. Refaire : `node tests/equilibrage/succes.mjs 2000 debutant` (et `moyen`).

## Joueurs actuels

- **Compté d'un coup** : `save.parties` (1, 3, 5 et 15 parties), `save.victoires`, `save.meilleure` ≤ 4, `save.collection` (6 emplacements, doublon), `save.equipe` (3 pièces équipées). **Au plus 9 boîtes d'un coup.**
- **Pas gardé dans la sauvegarde** : duels, gobelins, dorés, PARFAIT, achats. Ces 7 succès partent de zéro. Reprendre le compteur des missions du mois (`save.missions.mois.prog`) monterait le maximum à 16 boîtes d'un coup : non recommandé.

## Pour le Développeur

- Écouter les mêmes événements que les missions (`enregistrer` dans `src/missions.js`) : une action compte pour les deux. Le tutoriel reste exclu, comme aujourd'hui.
- Récompense : `save.boites += 1`, rien d'autre. Compteurs et succès reçus dans la sauvegarde, jamais remis à zéro ; chaque récompense se réclame une seule fois.
- La liste de référence est `SUCCES` dans `tests/equilibrage/succes.mjs`.

## Abandonné

Première version (25/12) : 4 « pièces au choix parmi 3 » et des écrous. Refusée par Louis : récompenses toujours aléatoires, seulement des boîtes.
