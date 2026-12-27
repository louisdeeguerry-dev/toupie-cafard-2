# Outils d'équilibrage (simulations)
Lancer d'abord un serveur à la racine du projet : `python3 -m http.server 8123` (port 8126 pour les tests d'interface).
Les résultats vont dans `tests/equilibrage/sorties/` (ignoré par git), ou dans le dossier `SORTIE=...`.

| Outil | Ce qu'il mesure | Commande |
|---|---|---|
| **`banc.mjs`** (27/12) | **Tout d'un coup, à utiliser en premier** : stats, 3 niveaux de joueur, paires, montages, comparaison à la référence (docs/BANC-EQUILIBRE.md) | `node tests/equilibrage/banc.mjs <playwright-core> <dossier> --stats=pouce` (rapide) ou `--complet` |
| `../monte-carlo.js` | Parties complètes à 8 joueurs | `DEG_MIN=5 PV=100 node tests/monte-carlo.js 800 8 sortie.json` |
| ↳ options | `LANCEUR=1` : toupie standard, lanceurs aléatoires ; `PREC=0.7` : joueur précis à 70 % ; `ARC=1` : force et vitesse des tirs Tesla et toile | |
| `places.py` | **Critère principal (Louis, 3/12)** : place en fin de partie par pièce (moyenne, % de 1res et de 8es places, écart-type). Une pièce « toujours 3e » est trop forte ; une pièce « 1re ou 8e » est un pari intéressant | `python3 tests/equilibrage/places.py sortie.json` |
| `balayage-parties.sh` | Compare des réglages CHOC sur des parties complètes, jugés au classement | `N=300 tests/equilibrage/balayage-parties.sh '{"murVref":1}' '{...}'` |
| `budget-pieces.mjs` | Règle du budget (Louis, 3/12) : chaque pièce perd autant de points qu'elle en gagne ; aucune des 1,5 million de combinaisons de l'atelier ne bat la toupie de base | `node tests/equilibrage/budget-pieces.mjs` (10 s, code de sortie 1 en cas d'échec) |
| `../monte-carlo-analyse.js` | Place moyenne par pièce et par stat (4,5 = neutre ; plus bas = plus fort) | `node tests/monte-carlo-analyse.js sortie.json` |
| `pv-analyse.js` | Étapes par partie, % restant au gagnant, joueurs économie vs combat | `node tests/equilibrage/pv-analyse.js sortie.json` |
| `lanceur-analyse.js` | Classement des engrenages, des ressorts et des combinaisons | `node tests/equilibrage/lanceur-analyse.js sortie.json` |
| `matrice.js` | Matrice des 12 STYLES de combat, duel par duel | `node tests/equilibrage/matrice.js 50 '{}' sorties/matrice.json` (2e argument : réglages CHOC à tester) |
| `double.js` | Engrenage double contre lanceur simple | `AFF=1 PART=1 node tests/equilibrage/double.js 80` |
| `styles-json.mjs` puis `excel.py` | Régénère `docs/equilibrage-combats.xlsx` depuis `sorties/matrice-final.json` | `node tests/equilibrage/styles-json.mjs && python3 tests/equilibrage/excel.py docs/equilibrage-combats.xlsx` |
| `multi4b.js` | Partie multijoueur à 4 onglets (`?local`) avec un joueur éliminé | `node tests/equilibrage/multi4b.js` |
| `anim4.js` | Captures de l'animation de fin de duel | `node tests/equilibrage/anim4.js prefixe pc\|tel` |

Repères : une simulation de 800 parties prend environ 10 min ; la matrice à 40-60 duels par case, 8 à 15 min. Les résultats varient d'environ ±5 points d'une série à l'autre.
