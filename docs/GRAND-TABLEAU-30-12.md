# Grand tableau du 30/12

Demande de Louis : un achat de Lames doit ajouter environ 2 points de dégâts ; l'argent doit perdre au début puis se rattraper. Valeurs trouvées par le chef de projet avec le tableau des 28 stats, posées et contrôlées par l'Équilibreur.
Tout l'ancien réglage : `globalThis.__ECARTS_AVANT_30_12 = true` (vérifié : identique à la version en ligne 0b6e85f, bots compris).

## Au contact
Écart de stats × 7 en attaque (avant × 2), Inertie × 8 (avant × 5). Coups × 1,15 et vie des gobelins inchangés.

| 1 achat commun, au lancer (coup de base 7,67) | avant | après | prix |
|---|---|---|---|
| Lames | + 0,44 | + 2,01 | 6 → 10 |
| Élan | + 0,84 | + 1,65 | 2 → 3 |
| Rotation | + 0,39 | + 1,35 | 5 → 6 |
| Poids | + 0,33 | + 1,17 | 6 |
| Inertie : part du coup reçue | 0,976 | 0,961 | 7 → 8 |

## Valeurs d'un point (`REGLAGE_30_12`, src/data/pieces.js)
Lames 1,33 → 1,75 ; Élan 1,28 → 0,72 ; Perte de vitesse 0,043 → 0,075 ; Prime 0,5 → 0,8 ; Trèfle 3,205 → 5,4 ; Combo 2,555 → 4,6 ; Tirelire 0,62 → 1,35 ; Arc 0,135 → 0,155 ; Laser 0,12 → 0,19 ; Feu 0,16 → 0,23 ; Toile 0,75 → 1,15 ; Lames déployables 0,25 → 0,175 ; Second souffle 0,0054 → 0,0068 ; **Coup de pouce 1,5 → 1,14**.
Prix : Inertie 2 ; Élan 0,7 ; Lames 2,6 ; Perte de vitesse 0,5 ; Rotation 1,5 ; Nid 1 ; Précision 2,1.

## Trois corrections ajoutées aux valeurs du chef
1. **Pièces.** L'écart × 7 grossissait aussi les bonus et les malus des pièces. Au niveau 5, la toupie d'attaque gagnait 96 % des parties, et celles de Feu, d'Arc ou de Précision tombaient à 0 dégât. Dans le budget des pièces SEULEMENT, un point compte maintenant pour son poids réel au contact : Lames × 2,81, Poids × 2,2, Élan × 1,7, Rotation × 2,4, Inertie × 0,9, Perte de vitesse × 1,6, Blocage × 0,6 (meilleur de trois essais, plus bas). Nid × 2 : garde les malus de gobelins divisés par deux (Louis, 29/12). La boutique et la toupie de départ ne changent pas.
2. **Coup de pouce.** L'Élan à 0,72 cassait la règle de Louis (un point d'Élan donne au moins 1,25 fois un point de Coup de pouce : 0,96) et le Coup de pouce finissait 2,95e. À 1,14 : rapport 1,26, place 3,87.

3. **Engrenage double.** Ses malus fixes (Élan, Rotation) comptaient × 7 : 3,71 → 0 dégât. Eux seuls comptent toujours × 2 (combat.js, `ecartMulti`) : 3,71 comme en ligne.

## Mesures
**Tableau des 28 stats** (pièces de départ, graines 31 à 36, 108 parties, marge ± 0,7 environ) : 27 stats entre 3,20 (Arc) et 5,36 (Tirelire) ; Lames 4,15, Inertie 3,97, Lames déployables 3,40, Coup de pouce 3,87 ; Nid 7,21 (déjà vrai en ligne).

**Argent contre attaque** (graines 31 à 34, 40 parties, rejoué avec le Coup de pouce à 1,14 : mêmes chiffres, aucun plan n'en achète) : « argent 3 étapes puis attaque » gagne 32 % de ses duels aux étapes 1 à 3, puis 65, 76, 75 et 69 % ; place 1,59 contre 1,76 pour l'attaque pure. Tout-argent jusqu'au bout : 7,67.

**Duels à argent égal** (60 / 130 / 300 💰, victoires ; mesuré avant la baisse du Coup de pouce) : Lames 73 / 76 / 80 ; Élan 63 / 63 / 59 ; Poids 55 / 59 / 64 ; Rotation 51 / 55 / 60 ; Inertie 22 / 14 / 10.

**Montages avec les pièces niveau 5** : 48 parties par montage et par graine, contre 7 joueurs forts qui mettent la moitié de leur argent dans une stat, avec ses pièces au niveau maximum. Place moyenne (marge ± 0,5 environ).

| Montage | En ligne, graine 10 | Maintenant, graine 10 | Maintenant, graine 9 |
|---|---|---|---|
| Attaque | 1,39 | 1,97 | 1,94 |
| Élan | 1,28 | 2,38 | 1,76 |
| Inertie | 3,46 | 3,21 | 3,67 |
| Arc | 3,48 | 3,34 | 3,80 |
| Lames | 3,17 | 3,49 | 3,44 |
| Perte de vitesse | 5,77 | 3,93 | 3,90 |
| Laser | 4,22 | 4,19 | 4,41 |
| Pièces de départ | 4,56 | 4,29 | 4,55 |
| Poids | 4,38 | 4,32 | 4,22 |
| Feu | 4,48 | 4,66 | 4,61 |
| Prime | 6,35 | 4,74 | 4,86 |
| Blocage | 5,35 | 5,23 | 4,92 |
| Rotation | 1,92 | 5,27 | 4,89 |

But : entre 2,5 et 6. Restent au-dessus : Attaque et Élan.
Essais (graine 9) : 1 = réglage gardé. 2 (Poids 1,9, Inertie 0,75, Rotation 2,2, Élan 2, Perte de vitesse 1,8, Blocage 0,45) : Attaque 1,56, Inertie 2,14. 3 (1,6 ; 0,6 ; 2 ; 2,4 ; 2,1 ; 0,35) : Inertie 1,64, Feu 7,03.

**Abus.** Morts en un seul coup : 4 sur 5 200 duels (15 en ligne). Coup le plus fort (pièces niveau 5, 600 💰) : 38,5 ; avec un achat légendaire de Lames dès l'étape 1 : 29,9 (pièces niveau 5), 19,1 (niveau 1). Un critique double ces nombres. Part minimale reçue avec tout en Inertie : 0,62 à 600 💰.

**Bots.** Estimation des duels recalée sur 9 000 duels : bon favori 53,7 → 73,2 % (500 paires jamais vues). Avec le budget final des pièces : 71,7 %, estimation inchangée.

## Reste connu
- Engrenage double : 1re place dans 100 % des parties, en ligne comme maintenant : 2 montages (équilibré et Lames) × 48 parties × 2 réglages, Engrenage double (un seul niveau) + pièces de DÉPART, contre 7 joueurs forts aux pièces de niveau maximum. Laissé tel quel.
- Attaque (1,97) et Élan (1,8 à 2,4) avec leurs pièces restent un peu trop forts, moins qu'en ligne.
- Inertie perd ses duels à argent égal avec les pièces de départ.
- Le pire assemblage de pièces possible (niveau 1) fait 0 dégât au lancer (0,6 en ligne). Sur 4 000 toupies au hasard : aucune sous 2.

Outils : `tests/equilibrage/tableau/` (lots.sh, essai.sh).

## Le tableau permanent : mode d'emploi
Règle de Louis (30/12) : s'en servir le plus souvent possible et l'alimenter à chaque mesure, pour qu'il soit de plus en plus précis.
Outil : `tests/equilibrage/tableau/registre.mjs`. Données : `registre.json` (des sommes, pas les parties).

1. **Avant tout réglage, lire** : `node tests/equilibrage/tableau/registre.mjs lire` (valeurs actuelles du jeu) ; `lire tout` donne la liste des séries, `lire <empreinte>` une ancienne.
2. **Mesurer** : `PW=… SORTIE=D:/Claude/Travail/tableau bash tests/equilibrage/tableau/lots.sh <nom> tableau 18 '{}' <graines>`, avec des graines JAMAIS utilisées (`lire` les liste ; prochaine : 37).
3. **Alimenter** : `lots.sh` verse tout seul une mesure faite avec les vraies valeurs. Un essai (GLOBALES, REMPLACER) n'entre pas ; à la main : `registre.mjs ajouter <dossier/nom>`, il va dans sa propre série.

**Ne jamais mélanger.** Chaque mesure porte une empreinte des réglages lus dans le jeu : POINT, PRIX_PROPRE, prix en boutique, ECARTS, FORCE_COUPS, économie et le reste de config.js, effet de chaque stat, pièces jouées, et le protocole. Une valeur change = nouvelle série, l'ancienne reste comme historique. Refusés : graine déjà versée, parties identiques, mesure sans empreinte, jeu modifié pendant la mesure.
- Le budget des pièces n'est compté que par les pièces JOUÉES : le tableau joue avec les pièces de départ, qui n'ont aucun bonus. Changer ce budget n'ouvre donc pas de série (il est noté pour mémoire).
- L'empreinte ne voit pas un changement de FORMULE dans la physique : `lire` affiche alors « ATTENTION : le code a changé » ; si la règle change vraiment les parties, passer le PROTOCOLE à `tableau-2` dans registre.mjs.
- Le tableau ne voit ni les pièces (finir par les montages niveau 5), ni les terrains (toujours le terrain neutre).

**Marge.** 683 parties (graines 31 à 46) : ± 0,30 par stat, ± 0,42 entre deux stats ; on ne conclut pas sur un écart plus petit. L'objectif de ± 0,3 est atteint. Les pièces × 2,5 ne changent pas l'empreinte : ce banc joue avec les pièces de départ.
Preuve des 108 parties : jeu reconstruit tel qu'à la mesure, même empreinte que 355d452 et a368e0e. Série d'historique : 108 parties, mêmes graines, Coup de pouce à 1,5. Non versés, réglages non prouvés : les `g-*` du chef (dont g-c8).

**Vraies parties** : `vraies-parties.json`, à part, jamais additionné aux simulations. `registre.mjs ajouter-vraies <fichier>` n'accepte que des totaux par stat : `{ "periode": "AAAA-MM", "version": "…", "stats": { "lames": { "parties": 0, "sommePlaces": 0, "duelsGagnes": 0, "duelsJoues": 0, "sommeArgent": 0 } } }`. Tout autre champ est refusé : rien de personnel dans le dépôt.

Essai de l'outil : `node tests/registre-tableau.mjs`.

## Le deuxième tableau : achats libres (`tableau-2`, 30/12)

Demande de Louis : partir des toupies de base, regarder ce que chaque joueur a acheté et sa place finale. Outil : `tests/equilibrage/tableau/libres.mjs` (tirage, empreinte, registre, lecture). Données : `registre-2.json`, une ligne par joueur, **jamais additionnée** au premier tableau.

- **Le premier tableau** met la moitié de l'argent dans UNE stat pendant toute la partie : il classe des spécialistes. **Le deuxième** classe une stat selon la **dose** (1-2 lots, 3-5, 6 et plus) et l'**étape** où on commence (1, 4 ou 8).
- 8 joueurs forts, pièces de départ. Chacun tire AVANT la partie 0 à 3 stats visées (dose et étape de départ) et 3 à 6 stats de combat. Tant qu'une dose n'est pas atteinte, la moitié de l'argent est pour elle. 3 augmentes, choisies selon son plan.
- On compare selon le plan **prévu**, pas selon les achats faits : un joueur déjà gagnant achète plus, ses achats seraient donc flatteurs. « Dose tenue » dit quelle part du plan a vraiment été achetée.
- Les stats visées ensemble sont séparées par moindres carrés. **4,5 = joueur qui met tout dans le combat de base** ; plus petit = meilleur.
- Un plan qui commence à l'étape 4 ou 8 n'est comparé qu'aux joueurs encore en vie à cette étape.
- Nid, Coup de pouce, Chance, Trèfle doré et leurs mélanges sont tirés plus souvent (soupçons de Louis) : les marges y sont plus petites.

`node libres.mjs taches <sortie> <parties> <graine>` · `empreinte <sortie>` · `ajouter <dossier/nom>` · `lire <fichiers…>`

## 31/12, arène de 1 m
Tableau unique des 28 stats, avant et après réglage : [STATS-31-12.md](STATS-31-12.md). Pour juger une stat trop forte, la comparer aux six stats de combat (4,09), pas à 4,50.

## 31/12, attaque contre défense
La défense perd par ses duels, pas par l'argent ; aucun prix ni ECARTS.defense ne donne l'égalité. Rien n'est changé : [ATTAQUE-DEFENSE-31-12.md](ATTAQUE-DEFENSE-31-12.md).

## 31/12, une stat à la fois à argent égal (registre-3.json)
Méthode à préférer pour juger un prix : même base pour tous, une part FIXE de l'argent dans une stat. Tableau des 28 stats, contre-mesure des prix du matin et essai de formule : [UNE-STAT-31-12.md](UNE-STAT-31-12.md). `node une-stat.mjs registre` relit les séries.

31/12 soir : prix des Lames et demi-achats, [LAMES-31-12.md](LAMES-31-12.md). Une série avec demi-achats a sa propre empreinte (`DEMI_ACHATS`).

01/01 : joueurs « Chance tôt » et « nettoie tout », registre-4.json, [CHANCE-NID-01-01.md](CHANCE-NID-01-01.md).
