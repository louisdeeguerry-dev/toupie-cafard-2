# Étape 1 bis (18/12) — vie des cafards et poids des améliorations (Équilibreur)

Mesuré, **rien appliqué** : tout passe par `config.js` / `boutique.js` (hors de ma fiche), et la partie POINT n'a de sens qu'avec `POINTS_ACHAT`.
Tournoi Node 2 000 parties (modèle des bots) + duels en **vraie physique** (300 par case) : A (pièces Increvable, achète) contre D (mêmes pièces, aucun achat), points réels relevés aux étapes 3 et 6.

## Ce qui ne marche pas
- Monter la table POINT seule : les pièces montent aussi, l'écart acheteur / non-acheteur bouge peu (61 → 69 % à l'é3) et l'argent s'emballe (B 1 974 → 10 128 💰 à l'é10).
- Cause : à l'é3, A n'a acheté que ~1,5 point de combat, réparti sur 8 stats (0,2 chacune). **Un achat donne trop peu.**

## Solution proposée (k = 2)
1. `src/data/boutique.js:80` `POINTS_ACHAT = 0.5` → **1** (Développeur). Ligne 83 (Nid) : garder `pts / 0.5`, sinon le Nid devient moins cher (gratuit à k = 3).
2. `src/data/pieces.js` table POINT, stats d'argent ÷2 (même argent par achat) : prime 1 → **0,5**, combo 5,11 → **2,555**, chance 6,41 → **3,205**, tirelire 1,24 → **0,62**, veine 2 → **1**. Les pièces d'argent baissent de moitié (moins d'argent passif). À appliquer en même temps que 1, derrière un interrupteur.
3. Vie des cafards (`src/config.js:79`) : renfort 0,45 → **0,2** et ×1,03 → **×1,025** par lancer. Vie é1 4,1 → 2,8 · é3 3,8 → 3,0 · é6 6,3 → 4,8 · é10 11,4 → 8,3.
   Effet sur les places des bots : nul (±0,1). Effet sur les cafards tués en vraie physique : **non vérifié**.
4. Nuls : ils viennent de la fenêtre d'égalité (`config.js:55`, 0,3 s). Deux toupies identiques : 42 % de nuls ; 20 % à 0,1 s ; 9 % à 0,03 s. **Aucun réglage de points ne rend le nul « presque impossible »** : c'est une décision de Louis sur cette règle.

| | actuel | k = 2 | k = 3 |
|---|---|---|---|
| Duel bots A vs D é3 / é6 | 62 / 73 % | 71 / 88 % | 80 / 94 % |
| **Physique é3** (victoire / nul / défaite) | 40 / 36 / 24 | 47 / 29 / 24 | 60 / 23 / 17 |
| **Physique é6** | 48 / 33 / 19 | 65 / 19 / 15 | 69 / 22 / 10 |
| Physique é3, fenêtre 0,1 s | 49 / 18 / 33 | 59 / 13 / 29 | — |
| Place A · B Tirelire · C sans achat (jeu) | 4,40 · 3,48 · 6,75 | 4,55 · 3,47 · 7,15 | 4,48 · 3,94 · 7,30 |
| Idem (PV « réels ») | 3,70 · 5,95 · 4,68 | 3,55 · 6,05 · 5,22 | 3,71 · 5,85 · 5,56 |
| Poche de B é6 / é10 | 559 / 1 846 | 356 / 673 | 300 / 427 |
| Revenu par manche é10 (médian / 90 %) | 9 / 44 | 9 / 33 | 10 / 32 |

Styles : à k = 2, Ferme (2,87) ≈ Increvable (2,94) en tête des parties longues. À k = 3, la Ferme domine (2,29) → **k = 2 recommandé**.
Hydre baisse (5,5 → 6,2 : elle achète surtout des toupies, que la mesure ne change pas).

Script et sorties : `D:\Projets\toupie-cafard-2-etudes\2026-12-18-tirelire-vs-forte\` (copie de `src` avec `POINTS_ACHAT` réglable : `v/`).
