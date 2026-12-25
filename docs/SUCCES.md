# Succès du début de jeu (proposition du 25/12/2026, Équilibreur)

**Conclusion : 16 succès gagnés une seule fois, dont 4 offrent une « pièce au choix ».** Après 3 parties, un débutant a remplacé ses 6 pièces de départ dans 99 % des cas (3 emplacements sur 6 sans succès). Avec les mêmes succès mais des boîtes simples : 14 % des cas. À long terme, le rythme ne change pas. Rien n'est codé dans le jeu.

## Les 16 succès

🧩 = pièce au choix · 📦 = boîte mystère · 🔩 = écrous

| Palier | Nom | Condition | Récompense | Événement |
|---|---|---|---|---|
| 1. Premiers tours | Premier tour de piste | Termine 1 partie | 🧩 | `partie` |
| | Bing ! | Gagne 1 duel | 🧩 | `duel` |
| | Dans le mille | 1 lancer PARFAIT | 20 🔩 | `parfait` |
| | Panier percé | Achète 10 améliorations en partie | 20 🔩 | `achats` |
| 2. Ma première toupie | Gobe-gobelins | Écrase 150 gobelins | 🧩 | `cafards` |
| | Jamais deux sans trois | Termine 3 parties | 🧩 | `partie` |
| | Mains dans le cambouis | Équipe 3 pièces qui ne sont pas de départ | 20 🔩 | **nouveau** `equiper` |
| | Adieu, toupie de série | Possède une pièce gagnée pour les 6 emplacements | 1 📦 | lecture de `save.collection` |
| 3. Ça tourne rond | Cinq sur cinq | Termine 5 parties | 50 🔩 | `partie` |
| | Pépites sur pattes | Écrase 3 gobelins dorés (il faut acheter de la Chance : 0 % de dorés au départ) | 30 🔩 | `dores` |
| | Double emploi | Possède une pièce en 2 exemplaires (niveau 2) | 30 🔩 | lecture de `save.collection` |
| | La cour des grands | Finis 1 fois dans les 4 premiers | 50 🔩 | `top4` |
| 4. Vieux briscard | Cogneur | Gagne 15 duels | 1 📦 | `duel` |
| | Pilier de bureau | Termine 15 parties | 1 📦 | `partie` |
| | Fléau des gobelins | Écrase 2 000 gobelins | 50 🔩 | `cafards` |
| | Le roi du bureau | Gagne 1 partie | 1 📦 | `victoire` |

Total, une fois pour toutes : 4 🧩, 4 📦 et 270 🔩. Les 8 premiers ne demandent ni bonne place, ni ami. Aucun succès ne demande un ami.

## La pièce au choix 🧩

1. Le jeu tire un emplacement pour lequel le joueur ne possède **aucune pièce gagnée** (on regarde la collection, pas l'équipement : déséquiper une pièce ne sert à rien).
2. Il montre 3 pièces différentes de cet emplacement, communes ou rares (55 contre 30, comme une boîte). Le joueur en garde une.
3. Les 6 emplacements sont déjà remplis : la récompense devient 1 📦.

Jamais d'épique ni de légendaire. L'âme n'a pas de commune hors départ : ses 3 choix sont rares.

## Simulation avant / après

1 500 joueurs par case. **Emplacements remplacés (sur 6) / pièces gagnées.**

| Débutant (place moyenne 6,7) | 1 partie | 3 | 5 | 10 | 30 | 100 |
|---|---|---|---|---|---|---|
| Aujourd'hui | 3,0 / 4,0 | 3,0 / 4,0 | 3,4 / 4,8 | 4,2 / 7,2 | 5,4 / 14,8 | 6,0 / 38,6 |
| Succès, boîtes simples | 3,9 / 6,1 | 4,6 / 9,1 | 4,9 / 10,5 | 5,3 / 14,2 | 5,8 / 24,0 | 6,0 / 48,2 |
| **Succès, pièce au choix** | **4,8 / 6,1** | **6,0 / 10,0** | **6,0 / 11,2** | **6,0 / 14,7** | **6,0 / 24,2** | **6,0 / 48,2** |

| Moyen (place moyenne 3,7) | 1 partie | 3 | 5 | 10 | 30 | 100 |
|---|---|---|---|---|---|---|
| Aujourd'hui | 3,1 / 4,2 | 3,9 / 6,2 | 4,7 / 9,2 | 5,4 / 14,6 | 6,0 / 35,1 | 6,0 / 104,9 |
| Succès, boîtes simples | 4,3 / 7,8 | 5,2 / 13,3 | 5,5 / 17,2 | 5,8 / 23,0 | 6,0 / 45,5 | 6,0 / 115,4 |
| **Succès, pièce au choix** | **5,3 / 8,1** | **6,0 / 14,0** | **6,0 / 17,7** | **6,0 / 23,2** | **6,0 / 45,4** | **6,0 / 115,3** |

- **Toupie cohérente** : pièces allant dans le même style après 3 parties, débutant : 1,6 aujourd'hui, 2,6 avec des boîtes, 3,6 avec le choix.
- **Progression lente gardée** : de la 30e à la 100e partie, un débutant gagne 24,0 pièces avec les succès et 23,8 sans ; un moyen, 69,9 et 69,8. Les succès donnent environ 10 pièces en tout.

**Limites.** Pas de physique. Hypothèses non mesurées : 3 parties par jour, 1 lancer PARFAIT par partie (débutant) ou 2 (moyen), 1 % de gobelins dorés (0 % sans Chance ; ce succès ne vaut que 30 🔩), écrous dépensés en paquets à 100 🔩. Le niveau du joueur ne monte pas avec ses nouvelles pièces. Refaire : `node tests/equilibrage/succes.mjs 1500 debutant` (et `moyen`).

## Joueurs actuels

- **Compté d'un coup** : `save.parties` (1, 3, 5 et 15 parties), `save.victoires`, `save.meilleure` ≤ 4 (La cour des grands), `save.collection` (6 emplacements, doublon), `save.equipe` (3 pièces équipées).
- **Pas gardé dans la sauvegarde** : duels, gobelins, dorés, PARFAIT, achats. Au mieux, on part du compteur des missions du mois en cours (`save.missions.mois.prog`).
- **Gain immédiat au plus** (15 parties, 1 victoire, 6 emplacements remplis) : 5 📦 et 150 🔩, soit 6 à 7 pièces. Il lui reste ensuite 3 📦 et 120 🔩 à gagner.

## Pour le Développeur

- Écouter les mêmes événements que les missions (`enregistrer` dans `src/missions.js`) : une action compte pour les deux. Le tutoriel reste exclu, comme aujourd'hui.
- Compteurs et succès reçus dans la sauvegarde, jamais remis à zéro ; chaque récompense se réclame une seule fois.
- La liste de référence est `SUCCES` dans `tests/equilibrage/succes.mjs`.

## À décider par Louis

La liste, les noms, et le principe de la pièce au choix.
