# Dégâts « naturels » et simples (vision de Louis, 4/12) — prochain chantier

## Ce que veut Louis
- Aucun calcul superflu qui bride ou adoucit : pas de coups adoucis, pas de fatigue, pas de mort subite, pas de plafond.
- La toupie fait ce que ses stats disent : si elle doit tourner 50 s, elle tourne 50 s.
- Parties « folkloriques » possibles : on peut pousser un style à fond. Une toupie de pur dégât qui ne tourne qu'1 s peut gagner en un coup si elle touche, mais seulement après s'être beaucoup améliorée pendant la partie (pas de base).
- L'équilibre vient des stats et du budget des pièces, pas de règles ajoutées.
- Constat de Louis : les Lames sont trop fortes. Mesure : Lames +1 → ×1,14 ; +10 → ×1,92 ; +28 (build d'attaque) → ×2,65 ; −20 (build de défense) → ×0,25. L'écart attaque/défense est donc d'environ ×10, avant même l'Inertie et l'Endurance.

## Modèle proposé (à valider par Louis)
1. **Vie = rotation en %** (100 % au lancer).
2. **Usure linéaire** : la toupie perd chaque seconde 100 % ÷ (sa durée de rotation). La durée vient de l'Endurance (et de la Puissance). Exemple : une durée de 100 s fait perdre 1 % par seconde. Elle tombe sous son seuil d'Équilibre.
3. **Vitesse d'impact** = vitesse de rapprochement le long de la ligne des centres + frottement des rotations.
   - Face à face, les vitesses s'additionnent.
   - **Une toupie qui en rattrape une autre** frappe avec la DIFFÉRENCE des vitesses.
   - De biais, seule la part qui pousse vers l'autre compte.
4. **Dégâts de A sur B (en %)** = K × vitesse d'impact × (poids de A ÷ 20 g) × (rotation de A ÷ rotation de base) × tranchant de A ÷ défense de B.
   - Tout est proportionnel : pas de racine carrée, pas d'adoucissement, pas de « garde d'Endurance », pas de perçage, pas de recul ni de renvoi artificiels.
5. **Lames** : environ +5 % de dégâts par niveau (dégressif), au lieu de +15 %.
6. **Défense de B** : son Inertie seulement (÷ (1 + ln(1 + a·L))) ; le Blocage reste une chance d'annuler le coup.
7. **Critique, Feu, Arc, Laser, Toile** : restent des stats (ils s'ajoutent aux dégâts).
8. **Équilibrage** : un seul réglage global K (et la valeur en points des stats, `IMPACT`), recalé en simulation (`tests/equilibrage/places.py`).

## À retirer de physics.js (frapperToupie)
- `partRelative` / `ref` mélangé, `vitesseExpo` (racine carrée), `coupDoux` (déjà 0), `enduranceChoc` / `percageExpo` (garde), `recul`, `renvoiDefense`, `blindage`, la base `CHOC.base` de 1 %, à remplacer par le frottement des rotations.

## Questions ouvertes pour Louis
- Le poids de la CIBLE doit-il réduire les dégâts reçus ? Le 29/11, Louis avait dit : non, il ne change que la projection.
- La vitesse de rotation de l'attaquant doit-elle multiplier ses dégâts (proposé : oui, ce que Louis vient de demander) ?
