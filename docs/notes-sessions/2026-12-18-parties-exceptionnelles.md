# Étape 7 — Parties exceptionnelles (Équilibreur, 18/12) — analyse, rien appliqué

**Méthode** : tournoi de bots, 1 500 parties × 2 modes par variante, sur une copie instrumentée
(`toupie-cafard-2-etudes/2026-12-18-parties-exceptionnelles/`). **Exceptionnelle** = à l'étape 10 (mode jeu) ou 6 (réel), le meneur a
**≥ 2× la force de duel médiane** de la table (≈ 96 % de duels gagnés contre le médian). Non vérifié en vraie physique.

## 1. Aujourd'hui
- Meneur ÷ médian : 1,34 en médiane, 1,76 pour les 10 % de parties les plus inégales (jeu) ; 1,17 et 1,49 (réel).
- **Parties exceptionnelles : 4,6 % (jeu), 0,8 % (réel).** Revenus du meneur ≥ 2× : 15 %, mais c'est surtout le Banquier (de la stratégie).
- **Cause** : les offres rares. Les meneurs ont acheté 2× plus de rares, 2,7× plus d'épiques et 5× plus de légendaires que la moyenne.
- **Aucun rôle** : le Multi-lancer (3 % des meneurs, 12 % des bots). La Chance au-delà de 100 %, la Glisse négative et le Critique au-delà de 100 % ne sont jamais atteints par les bots.
- **⚠️ Défaut du vrai code** : environ 0,6 % des bots Hydre ont des Tours ≤ 0. Leur `forceDuel` n'est pas un nombre : ils perdent tous leurs duels simulés. Non corrigé.

## 2. Mécanismes testés
| Mécanisme | jeu é10 | réel é6 | Argent 99 % |
|---|---|---|---|
| Actuel | 4,6 % | 0,8 % | 191 |
| A. Raretés 70/20/7/3 (au lieu de 76/18/5/1) | 4,4 % | 1,0 % | 192 |
| **B. Jackpot 2 %** | **7,5 %** | **2,2 %** | 185 |
| B'. Jackpot 4 % | 9,3 % | 3,5 % | 190 |
| C. Paliers +3 points tous les 9 | 6,9 % | 0,7 % | 191 |

- **B, recommandé** : à chaque tirage de la boutique, 2 % de chances qu'une offre de combat devienne « jackpot » : lot ×6 (18 points) au prix ×1,6.
  - Les stats d'argent sont exclues : l'argent ne bouge pas.
  - Le meneur peut aller jusqu'à 4,6× la force médiane (3,2× aujourd'hui), et l'ordre des styles reste le même.
- **C** : récompense la spécialisation (le Banquier passe de 5,76 à 5,13). C'est plutôt de la stratégie, sans effet en parties courtes.
- **A** : inutile seul, le légendaire ×3 est trop petit.
- **Synergies de pièces** : non mesurables, le modèle des bots n'a pas de familles de pièces.

## 3. Pour Louis
- B à 2-4 %, éventuellement avec C. Ce sont des règles d'offre, sans changer la table POINT.
- Le Testeur pourrait vérifier en vraie physique la sensation d'un jackpot.
