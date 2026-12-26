# Consigne URGENTE : Traînée de feu à dégâts fixes (26/12, Équilibreur)

**Louis, mot pour mot** : « Il faut en priorité, et changer ça tout de suite, les dégâts de la traînée de feu. Les dégâts de la traînée de feu sont fixes, les améliorations augmentent le temps que le feu reste sur le terrain. Les cumuls de feu peuvent se faire. Si je passe 2 fois au même endroit avec traînée de feu, si quelqu'un passe là-dessus et qu'il y a 2 traînées de feu, il va prendre 2 fois les dégâts, mais c'est tout. Les dégâts sont fixes. »

## Aujourd'hui (lu dans `5d8d6ec`)
- physics.js:411 : force d'une flamme = `s.feu * DEGATS_BASE * s.lames` : les dégâts montent avec les points de Feu ET avec les Lames.
- stats.js:218-219 : `feu: pouvoir('feu', 0.33, 0.1 * PENTE_GLOBALE, P('feu'))`, `feuDuree: 1 + 0.08 * PENTE_GLOBALE * P('feu')`.
- physics.js:490-507 : chaque flamme qui touche la cible ajoute ses dégâts. Une flamme tous les 3 cm, rayon `r * 0.9` : UN SEUL passage pose donc plusieurs flammes qui se chevauchent, et brûle déjà plusieurs fois. Plus la toupie est large (Diamètre), plus ça multiplie.

## Règle à coder
1. **Dégâts fixes par seconde et par passage** : une constante unique contre les gobelins, une contre les toupies. Ni Feu, ni Lames, ni Diamètre, ni aucune autre amélioration du poseur ne les augmente. (Vérifier aussi Critique et les augmentes.)
2. **Les points de Feu augmentent seulement la durée** des flammes au sol, de façon linéaire, par `POINT.feu` (règle 5 bis). Sans point de Feu : pas de flammes, comme aujourd'hui.
3. **Cumul par passage** : 1 passage = 1 × les dégâts, même si plusieurs flammes de ce passage se chevauchent ; 2 passages au même endroit = 2 × ; 3 = 3 × ; aucun autre bonus. Idée : numéroter les flammes de chaque toupie et compter, parmi celles qui touchent la cible, les groupes de numéros qui se suivent. Deux toupies d'un même joueur (Jumelle) = deux passages.
4. Inchangé : ses propres flammes ne brûlent pas une toupie ; largeur et aspect des flammes ; tout le reste du jeu.

## Équilibrage, dans la foulée
- Choisir la valeur fixe et `POINT.feu` pour que le Feu soit au niveau des autres stats d'attaque (référence Critique, méthode de `docs/EQUILIBRE-ATTAQUE.md`), en duel et contre les gobelins. Ne toucher à AUCUNE autre stat.
- Modèle des bots : `grandeursDuel` lit `s.feu` (bots.js:269) ; il doit suivre la durée. Vérifier que les autres poids ne bougent pas.
- Textes à corriger, FR et EN : stats.js:76-77, 356, 419, 431 ; ui.js:225 ; aide-stats.js:20 et 83. L'essentiel à dire : dégâts fixes, chaque point allonge la durée, deux traînées = deux fois les dégâts. `STATS.xlsx` à jour.
- Interrupteur `globalThis.__FEU_AVANT_26_12` (docs/INTERRUPTEURS.md).

## Preuves attendues (scripts d'environ 1 minute, en parallèle)
- Cible immobile, en vraie physique : 1, 2 et 3 passages → 1 ×, 2 ×, 3 × (gobelin et toupie adverse), à petit et à grand diamètre.
- Mêmes dégâts par seconde avec 1 et 10 points de Feu, et avec 0 et 10 points de Lames ; durée mesurée qui monte en ligne droite.
- Comparaison avant / après face aux autres stats d'attaque.
