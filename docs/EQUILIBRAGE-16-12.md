# Grande phase d'équilibrage — 15-16/12 (Louis : « lance une grande phase d'équilibrage »)

## 1. Le modèle des bots se trompait sur les duels (découverte principale)
Les duels **entre bots** (et tous nos tournois d'équilibrage) utilisent un modèle rapide (`forceDuel`, src/bots.js), pas la physique.
Mesuré en **vraie physique** (onglet du jeu, `tests/equilibrage/phys-augmentes.js`) : une toupie avec +2 points d'une stat contre la même sans.

| +2 points de… | vraie physique | ancien modèle | nouveau modèle |
|---|---|---|---|
| Second souffle | **91 %** | 50 % | 92 % |
| Endurance | 80 % | 53 % | 73 % |
| Inertie | 77 % | 53 % | 69 % |
| Laser | 77 % | 49 % | 77 % |
| Équilibre | 75 % | 52 % | 64 % |
| Rotation | 67 % | 61 % | 64 % |
| Lames | 61 % | 57 % | 63 % |
| Kamikaze (augmente) | 27 % | 69 % | 16 % |

L'ancien modèle ignorait les pouvoirs (feu, arc, laser, toile, souffle, blocage) et sous-estimait tout ce qui fait **tenir** la toupie.
Nouveau modèle : 15 grandeurs (dont les pouvoirs et le nombre de toupies), poids calés sur **78 mesures** (33 « avec / sans points » +
45 duels stratégie contre stratégie) par `tests/equilibrage/caler-duel.mjs`. Hasard log-normal.

## 2. Les pouvoirs avaient une base « offerte »
Feu, Arc, Toile, Laser, Second souffle, Tourbillon donnaient un gros effet dès **la plus petite fraction de point**
(Second souffle : 6 % de rotation rendue d'office). Contraire aux points fixes (« 1 point = 1 point ») : la table POINT ne pouvait pas le corriger.
→ effet **proportionnel aux points**, identique à avant pour une pièce typique au niveau 3 (`REF_POUVOIR`, src/stats.js).
Ce qui change en jeu : un petit achat (0,5 point) ou une augmente ne débloque plus d'un coup un gros pouvoir.

## 3. Table POINT réglée automatiquement (stats de duel)
`tests/equilibrage/regler-point.mjs` : valeur de +2 points de chaque stat en parties complètes (7 700 parties par stat et par passe,
tous les cœurs), visée = valeur des stats d'attaque de référence (Rotation, Lames, Élan, Poids, non touchées), 4 passes.

| stat | ancien POINT | nouveau | valeur avant → après (places pour +2 points) |
|---|---|---|---|
| Second souffle | 0,27 | 0,0406 | 1,76 → 0,65 |
| Laser | 0,78 | 0,224 | 0,95 → 0,61 |
| Endurance | 0,28 | 0,137 | 0,56 → 0,63 |
| Inertie | 0,15 | 0,0905 | 0,49 → 0,64 |
| Arc | 0,89 | 0,459 | 0,60 → 0,64 |
| Feu | 0,91 | 0,565 | 0,50 → 0,62 |
| Toile | 1,8 | 1,04 | 0,52 → 0,65 |
| Équilibre | 1,7 | 1,37 | 0,36 → 0,59 |
| Blocage | 2,3 | 3,51 | 0,22 → 0,61 |
| Rebond | 1,2 | 1,38 | 0,29 → 0,59 |
(Les valeurs « après » sont plus hautes en général : quand le Second souffle ne décide plus tout, chaque point compte davantage.)
Budget des pièces : ✅ (8,5 millions de combinaisons). **Stats d'argent / de cafards non réglées** : le modèle des bots pour la phase cafards
n'est pas validé contre la physique (Prime, Chance, Combo, Tirelire y valent presque 0 — sans doute faux).

## 4. Hydre
Engrenage double : Rotation −2,8 → −3,2 (Hydre 2,56 → 4,07 au tournoi).

## 5. Augmentes : réglage automatique
`tests/equilibrage/reglage-augmentes.mjs` (8 tours × 16 500 parties ; bots qui choisissent AU HASARD pour mesurer sans biais),
force ×0,5 à ×2 par augmente, report automatique des valeurs ET des nombres des descriptions (`appliquer-reglage-augmentes.mjs`).
Contrôle : **Argent 4,24-4,53 · Or 4,23-4,59 · Prisme 3,88 (Phénix, rare exprès)-4,82**. Détail : docs/AUGMENTES.md.
- Faibles par nature : **Vengeance, Tout-ou-rien, Revanche** — à 8 joueurs, faire perdre des PV à UN adversaire aide surtout les 6 autres.

## 6. Résultat
| | avant | après |
|---|---|---|
| Vraie physique, % de duels gagnés contre les autres stratégies (le plus fort / le plus faible) | Increvable 95 % / Banquier 15 % (écart-type 27) | Marathonien 71 % / Banquier 17 % (écart-type 16) |
| Tournoi (modèle juste), place moyenne des stratégies | 1,88 → 6,58 | 3,27 → 6,43 |

## Reste à faire
- **Stratégies d'argent faibles** (Banquier 6,43, Assaut 5,33) : il faut d'abord valider la phase cafards / argent du modèle des bots
  contre la vraie physique (comme les duels ici), puis régler Prime, Chance, Combo, Tirelire, Veine.
