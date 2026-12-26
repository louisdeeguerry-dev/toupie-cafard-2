# Perte de vitesse : un point retire 2 fois moins (26/12, Louis, branche `perte-vitesse`)
`POINT.endurance` 0,0865 → 0,043. Prix en boutique, base (3,33 %/s), Inertie et points des pièces inchangés. Toujours linéaire. Ancien : `globalThis.__ENDURANCE_AVANT_26_12 = true`.

| Points d'Endurance | Perte avant → après (%/s) | Duels gagnés avant → après |
|---|---|---|
| 0 | 3,33 | |
| 5 | 3,25 → 3,29 | 63 → 49 % |
| 10 | 3,17 → 3,25 | 90 → 66 % |
| 20 | 3,00 → 3,17 | 100 → 90 % |
| 50 | 2,51 → 2,92 | |
| 100 | 1,69 → 2,51 | |
| 0 % atteint à | 203 → 408 points | |

Duels en vraie physique, 300 essais par mesure, contre le panel habituel (Critique : 41 / 51 / 66 %). Gobelins écrasés : pas de différence au-delà du bruit.

## Jusqu'où monte l'Endurance en partie ? (avec l'ancienne valeur)
- Pièces : 15,5 points au mieux (3,05 %/s).
- 3 000 parties de bots : minimum 2,8 %/s à l'étape 15.
- Spécialistes (tout en Endurance, Inertie, Blocage ; 200 parties, 4 relances par passage, sans exil de stats) : minimum 2,94 %/s, 0 partie à 0 %.
- Calcul : 3 350 💰 (le plus riche des bots à l'étape 15) tout en lots légendaires d'Endurance, plus les meilleures pièces = 2,04 %/s.
- Donc 0 % n'était pas atteint par cette stat. Celle qui tombe à 0 % vite est la **Glisse** : 0 %/s dès 15 points (5 lots). Voir `notes-sessions/2026-12-26-argent-et-glisse.md`.

## Effets
- Tournoi de bots (800 parties, modèle simplifié) : Marathonien 1,60 → 2,66 ; Forteresse 3,23 → 2,70 ; Artilleur 4,43 → 3,15 ; Hydre 1,48 → 1,40.
- L'Endurance reste forte à 20 points (90 %) : à revoir dans la grande passe.
- Les malus d'Endurance des pièces et le surplus de Blocage (1 point = 1 point d'Endurance) valent aussi 2 fois moins.
- Le panel des mesures contient une toupie à 2,5 points d'Endurance : les nouvelles mesures d'attaque ne se comparent pas exactement aux anciennes.

Refaire : `node tests/equilibrage/etude-endurance.mjs 200` ; `node tests/equilibrage/feu.mjs <playwright-core> mesures … '{"endurance":[5,10,20]}'`.
