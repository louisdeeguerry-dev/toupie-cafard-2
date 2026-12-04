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

---

## ✅ MODÈLE VALIDÉ PAR LOUIS (4/12, soir) : tout en tours par minute
Il remplace les points 1, 2, 4 et 6 ci-dessus. Les points 3 (vitesse d'impact, rattrapage), 5 (Lames à environ +5 %/niveau) et 7 (Critique, Feu, Arc, Laser, Toile) restent valables.

1. **La vie d'une toupie, c'est sa vitesse de rotation en tr/min** (affichée telle quelle).
   - Au lancer, elle part à ω₀, donnée par la Puissance et le lanceur.
2. **Endurance = perte de tr/min par seconde, sans contact.** La perte est linéaire, sans fatigue.
3. **Équilibre = seuil de chute** : la toupie tombe quand ω < Équilibre × ω₀.
   - Exemple : avec 20 % d'Équilibre et un départ à 1000 tr/min, elle tombe à 200 tr/min.
4. **Vitesse et durée sont liées naturellement** : durée sans choc = ω₀ × (1 − Équilibre) ÷ perte par seconde.
   - Une toupie très rapide mais peu endurante ne tombe donc pas en 1 s : elle a beaucoup de tours à perdre.
5. **Contact : chaque toupie perd un nombre de tr/min.**
   - Δω de B = K × vitesse d'impact × poids de A × tranchant de A (Lames) × facteur de rotation de A ÷ Inertie de B.
   - Le coup est réciproque : A perd aussi, selon le poids, les Lames et la rotation de B, et sa propre Inertie.
   - Exemple de Louis : deux toupies à 1000 tr/min se touchent ; en sortant du choc, l'une est à 500 et l'autre à 700-800, parce qu'elle a plus d'Inertie, plus de Lames, etc.
   - L'Inertie de la cible (son moment d'inertie : masse × rayon²) est la seule défense. Le Blocage reste une chance d'annuler le coup.
   - Une toupie à l'arrêt, ou qui va dans le même sens que l'autre, inflige quand même des dégâts par le frottement des rotations (voir point 3).
6. **Cafards** : leurs morsures retirent aussi des tr/min.
7. **Rien d'autre** : pas d'adoucissement, de plafond, de garde ni de recul artificiel. Équilibrage par K et `IMPACT` seulement (places.py et budget-pieces.mjs).

### À faire à l'implémentation
- physics.js : remplacer `rot` en % par `w` en tr/min. Brancher l'usure linéaire, le seuil d'Équilibre et le Δω au contact dans `frapperToupie`.
- stats.js : convertir Puissance → ω₀, Endurance → perte par seconde, Inertie → résistance au Δω.
- HUD et atelier : afficher les tr/min et la durée sans choc.
- aide-stats.js : réécrire les textes Endurance, Équilibre, Inertie, Lames et Puissance.
- Recaler K et `IMPACT` en Monte-Carlo, puis faire un smoke test PC et téléphone, versionner et publier.

### Précision de Louis (4/12, suite) : l'Endurance devient une valeur calculée
- Trois stats de base gouvernent la rotation sans contact :
  - **Rotation (RPM de départ)** : par exemple 1000 RPM ;
  - **Perte de vitesse** : RPM perdus par seconde, par exemple 100 RPM/s, donc arrêt théorique en 10 s ;
  - **Équilibre** : seuil de chute en % de la vitesse de départ, par exemple 10 % de 1000, donc chute à 100 RPM.
- **L'Endurance n'est plus une stat fixe.** C'est le résultat affiché : temps restant = (vitesse actuelle − seuil de chute) ÷ perte par seconde. Elle est recalculée en continu, contacts compris.
  - Exemple : 1000 RPM, 100 RPM/s et un seuil de 10 % donnent (1000 − 100) ÷ 100 = 9 s.
- **Contact** : chacune perd des RPM et en fait perdre à l'autre selon les stats des deux : Lames, poids, vitesse de déplacement (vitesse d'impact, rattrapage compris), vitesse de rotation actuelle et Inertie.
- Implémentation :
  - le bonus « Endurance » des pièces devient une **baisse de la perte de vitesse** ;
  - l'atelier et le HUD affichent les RPM de départ, la perte par seconde, le seuil, et l'Endurance calculée (en s) ;
  - l'aide des stats est à réécrire en ce sens.

### Correction de Louis (4/12, pendant l'implémentation) : la vitesse ne change pas l'endurance
- La perte de vitesse est un **% de la vitesse de DÉPART par seconde**, linéaire. Exemple : 1 000 000 tr/min et 50 %/s → 2 s.
- Durée sans choc = (100 % − Équilibre) ÷ % de perte par seconde, **indépendante des tr/min**.
- Le bonus Endurance des pièces réduit ce % ; **l'Inertie le réduit aussi**.
- Les tr/min servent au combat : une toupie qui tourne vite frappe plus fort, et les pertes au contact se comptent en tr/min.
- Affichage : % de perte par seconde, seuil d'Équilibre, Endurance calculée en secondes.
- **Implémenté** (4/12) : `perte` dans stats.js (3,33 %/s de base ÷ Endurance ÷ Inertie), `tempsRotation` dans stats.js, usure dans physics.js.
