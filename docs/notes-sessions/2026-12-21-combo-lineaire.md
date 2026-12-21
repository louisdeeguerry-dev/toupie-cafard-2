# Combo linéaire (fc5c00e) : tournoi de contrôle et calcul (Équilibreur, 21/12) — mesure seulement

## Constat préalable : le tournoi ne peut presque pas voir ce changement
Le modèle des bots actuel (`jouerLancerBot`, src/bots.js:102) calcule déjà le Combo de façon **linéaire** : 0,128 × comboBonus × (tués − 1). `multCombo` n'y figure pas. L'interrupteur `__COMBO_LOG` ne change que l'ancien modèle `jouerLancerBotAncien` (ligne 132), qui ne sert qu'avec `__CAFARDS_ANCIEN`. Dans le tournoi, « avant » et « après » ne diffèrent donc que par le hasard.

## Tournoi, 3 000 parties par mode (avant = `__COMBO_LOG`)
| | Parties longues, avant | Parties longues, après | Parties réelles, avant | Parties réelles, après |
|---|---|---|---|---|
| 1er | Marathonien 2,64 (33 %) | Marathonien 2,61 (33 %) | Increvable 3,33 (23 %) | Increvable 3,25 (23 %) |
| Ferme à cafards | 2,83 (45 %) | 2,92 (42 %) | 5,38 (3 %) | 5,41 (4 %) |
| Orpailleur (style Combo : Prime, Combo, Chance) | 7,29 (0 %) | 7,32 (1 %) | 5,21 (1 %) | 5,22 (1 %) |
| Revenu par manche au round 10 : médiane / 90 % / max | 24 / 40 / 181 | 24 / 39 / 147 | 21 / 31 / 43 | 18 / 28 / 40 |

Tous les écarts restent dans le bruit (places ±0,1 ; le maximum varie beaucoup d'un tirage à l'autre). Aucun style ne s'effondre ni ne domine du fait du changement. La Ferme gagne toujours 42-45 % des parties longues, mais c'était déjà le cas avant.

## Calcul à cafards tués imposés (vraie règle de match.js, toupie de départ, +10 points de Combo)
+10 Combo : bonus par rang de série 0,06 → 0,50, fenêtre 1,0 → 3,2 s. On compte l'argent d'un lancer en « cafards de base ».

| Tués par lancer | Une seule série : log → linéaire | Séries de 2 (réaliste, voir plus bas) : log → linéaire |
|---|---|---|
| 3 | ×1,41 → ×1,41 | ×1,14 → ×1,14 |
| 5 | ×1,74 → ×1,78 | ×1,17 → ×1,17 |
| 8 | ×2,05 → ×2,26 | ×1,21 → ×1,21 |

Le linéaire ne change rien tant que le multiplicateur de série reste sous ×2, ce qui demande une longue série. Il ajoute **+10 % à 8 tués dans une seule série**.

## À quel point les bots le sous-estiment
- **Tués :** les bots en comptent 2,2 à 3,9 par lancer, contre 2,5 à 4,5 en vraie physique sans Flair (mesure du 20/12).
- **Séries :** en vrai, elles font 1,3 à 1,5 cafard en moyenne et 7 au plus (fenêtre 1,0-1,3 s). Avec ces séries, le linéaire ne change presque rien en jeu.
- **Joueur très Combo :** avec +10 points, sa fenêtre de 3,2 s allonge les séries. Il peut dépasser ×2, et c'est seulement là que le linéaire compte (jusqu'à +10 %). **Non mesuré en vraie physique** pour une fenêtre de 3,2 s.
