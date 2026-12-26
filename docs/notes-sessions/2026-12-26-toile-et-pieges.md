# Consigne : toile d'araignée et pièges des gobelins moins forts (26/12, Équilibreur)

**Louis, mot pour mot** :
- Toile : « il faut que le ralentissement il soit proportionnel au dégât de la toupie. Là, c'est trop fort. Dès qu'on rentre dedans, ça nous stoppe direct. […] selon nos stats de poids... d'inertie et encore les stats qui pourraient jouer dedans, on est plus ou moins ralenti. Forcément, une toupie lourde qui traverse une toile, bon bah elle est un peu moins ralentie. Encore une fois, dans les calculs que tu vas ajouter, il faut que tout soit linéaire. Je veux pas que tu ajoutes de nouvelles stats. Il faut juste que ça soit calculé en rapport de la toupie adverse ou de notre toupie avec les pièges des gobelins. »
- Pièges : « les pièges des gobelins sont un peu trop forts. Dès qu'on rentre dedans, ça stoppe net la toupie. Il faut que ça ralentisse, mais pas non plus que ça la stoppe net et que ça la fasse ralentir autant en termes de rotation. »

## Aujourd'hui (src/physics.js, boucle `for (const w of toiles)`)
- Toile lancée : `k = 1 - CHOC.toileFrein * w.force / (w.force + m)` sur la vitesse, puis `rotation -= rotationMax * CHOC.toileRotation * w.force`. `toileFrein` 0,28 ; `toileRotation` 0,013 ; `m = masse / MASSE_BASE`. Formule non linéaire, sans les dégâts du poseur ni l'inertie.
- Piège de gobelin (`src/bugs.js:385-405`) : `k = exp(-6 dt / m)` sur la vitesse, rotation −12 %/s : la toupie s'arrête presque dedans.

## À faire, une chose après l'autre, deux commits
1. **Toile** : ralentissement proportionnel aux dégâts de la toupie qui l'a posée (et à ses points de Toile), réduit en proportion par le poids et l'inertie de celle qui la traverse. Tout linéaire, une seule formule claire à expliquer à Louis en une phrase. Jamais d'arrêt net, même au pire cas : le mesurer.
2. **Pièges** : ils ralentissent sans stopper et coûtent nettement moins de rotation ; même logique de poids et d'inertie, linéaire. Pas de plafond caché.
- Pas de nouvelle stat, aucune autre stat touchée. Équilibre par `POINT.toile` : la Toile reste au niveau des autres stats d'attaque (référence Critique).
- Modèle des bots, textes FR et EN, `STATS.xlsx`, interrupteurs `__TOILE_AVANT_26_12` et `__PIEGES_AVANT_26_12`.

## Preuves
Vitesse et rotation avant → après une traversée : toupie légère, normale, lourde ; attaquant faible, normal, fort ; piège seul puis deux pièges d'affilée. Tableau avant / après. Duels face aux autres stats d'attaque.
Branche `toile-pieges`, worktree `D:\Projets\tc2-toile-pieges`, à partir de `feu-fixe` `f1cf0bb`.
