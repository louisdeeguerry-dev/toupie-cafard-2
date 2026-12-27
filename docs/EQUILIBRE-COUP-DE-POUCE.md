# Coup de pouce en % de l'élan du lancer (27/12, Équilibreur)

Louis : « Le coup de pouce doit être en % de l'élan de base » ; « La toupie de base doit avoir un coup de pouce moyen ».

**Retenu** : base `POUCE_MOYEN` = **30 %** de l'élan du lancer ; `POINT.pouce` 1,3 → **1,75**, soit **+5 % par point**. Jamais sous 0, sans maximum.
Ancien réglage complet : `globalThis.__POUCE_AVANT_27_12 = true`.

Mesures en vraie physique, `tests/equilibrage/pouce.mjs`, 800 à 2000 tirages par case. HYPOTHÈSE sur le joueur : geste oublié 1 fois sur 10, entre 1,5 et 5 s, erreur d'angle de 17°.

## La base (gobelins écrasés sur 10)
| | sans geste | 20 % | **30 %** | 40 % | 50 % | 70 % |
|---|---|---|---|---|---|---|
| étape 1 | 3,6 | 4,0 | **4,2** | 4,4 | 4,5 | 4,7 |
| étape 6 | 2,1 | 2,3 | **2,3** | 2,4 | 2,6 | 2,7 |
| duel contre une toupie sans geste | 50 % | 55 % | **56 %** | 56 % | 58 % | 59 % |

30 % vaut 5 à 10 points d'Élan. L'argent suit les gobelins : +18 % à l'étape 1, +14 % à l'étape 6 par rapport à une partie sans geste.

## Un point, comparé à l'Élan (qui augmente aussi le Coup de pouce)
| | sans point | +5 Pouce | +5 Élan | +20 Pouce | +20 Élan |
|---|---|---|---|---|---|
| départ, étape 1 | 4,16 | 4,58 | 4,76 | | |
| départ, étape 6 | 2,36 | 2,59 | 2,74 | 2,89 | 3,89 |
| toupie forte, étape 6 | 3,77 | 3,93 | 4,22 | 4,59 | 5,01 |

| Duel, 5 / 10 / 20 points | victoires |
|---|---|
| contre la toupie de départ | 54 / 54 / 57 % |
| contre autant d'Élan | 50 / 48 / 47 % |

Même ordre avec un joueur qui tient compte de la vitesse de sa toupie. Marge : ± 0,03 gobelin, ± 1 % en duel. À 2 et 2,7 (5,7 et 7,7 % par point), 5 points égalaient l'Élan à l'étape 6 : écarté.

## Les 8 pièces (niveau 3)
| pièce | + | − | gobelins étape 1 / 6 | duel contre la toupie de départ |
|---|---|---|---|---|
| (toupie de départ) | | | 4,2 / 2,4 | 50 % |
| Couronne moletée | Coup de pouce | Perte de vitesse | 4,5 / 2,6 | 38 % |
| Base roue libre | Coup de pouce | Inertie | 4,5 / 2,5 | 32 % |
| Dé à coudre | Coup de pouce | Équilibre | 4,4 / 2,6 | 27 % |
| Ressort poussoir | Coup de pouce | Élan | 4,1 / 2,4 | 47 % |
| Pointe à crampons | Équilibre | Coup de pouce | 4,1 / 2,4 | 58 % |
| Base savonnette | Glisse | Coup de pouce | 4,1 / 2,4 | 49 % |
| Couronne miroir | Perte de vitesse | Coup de pouce | 4,1 / 2,3 | 55 % |
| Engrenage graissé | Rotation | Coup de pouce | 4,1 / 2,3 | 51 % |
| les 4 qui accrochent | | | 4,4 / 2,6 | 19 % |
| les 4 qui glissent | | | 3,8 / 2,2 | 64 % |

- Autant de points en plus qu'en moins, comme toutes les pièces : 1,6 au niveau 1. Les malus de Coup de pouce sont limités à 0,5 (`PENTES.pouce`) : quatre pièces glissantes au
  niveau maximum laissent un petit geste, sinon une partie du malus serait gratuite. Le Ressort poussoir est limité à 0,34 par la même protection sur l'Élan.
- Couronne moletée : la fiche de l'Artiste proposait Glisse −. Ce malus affaiblissait la Base soucoupe et la Pointe hélice (plafond commun). Remplacé par la Perte de vitesse, l'inverse de la Couronne miroir. Les 103 anciennes pièces n'ont pas changé.

## Bots
`GAIN_POUCE` (gobelins × gain, étapes 1, 4 et 7) : 1,04 à 15 %, 1,11 à 30 %, 1,19 à 50 %, 1,26 à 75 %, 1,29 à 100 %, 1,38 à 150 %. Le modèle ne compte toujours rien en duel.

## Traverser un gobelin : OUI, sur un appareil lent ou en accéléré
`tests/pouce-traverse-gobelins.mjs` : part des passages sans aucun coup, en plein milieu du gobelin / au bord (90 % de la largeur de contact).
| vitesse | 60 images/s | 30 images/s | 20 images/s | accéléré × 8 |
|---|---|---|---|---|
| 1 m/s | 0 / 0 % | 0 / 0 % | 0 / 0 % | 0 / 40 % |
| 2 m/s | 0 / 0 % | 0 / 0 % | 0 / 17 % | 42 / 70 % |
| 3 m/s | 0 / 0 % | 0 / 18 % | 0 / 47 % | 62 / 78 % |
| 4 m/s | 0 / 0 % | 0 / 40 % | 25 / 60 % | 72 / 85 % |
| 5 m/s | 0 / 2 % | 8 / 52 % | 38 / 68 % | 77 / 88 % |

Lancer de base 0,95 m/s ; avec 20 points d'Élan 3,0 m/s, et 4,0 avec le Coup de pouce. Le défaut existe aussi sans le Coup de pouce. L'anti-traversée du 27/12 (src/physics.js) ne protège que les
chocs entre toupies. À corriger par le Développeur ; mes mesures sont à 60 images/s sans accéléré, donc sans ce défaut.

## Non vérifié
Vraie visée des joueurs, partie jouée à la main, duel en ligne, parties entières de bots avec ces pièces.

---

# Ancienne règle (26/12, remplacée le 27/12) : vitesse remplacée, plafond 100 %

**Retenu** : BASE_POUCE 0,5 → **0,2** ; POINT.pouce 1 → **1,3** ; PENTE_POUCE inchangée (0,05). 1 point = +3,7 % de la vitesse du lancer (avant : +2,85 %).
Part : 0,20 sans point, 0,35 à 4 points, 0,50 à 8 points, 1 (maximum) vers 22 points.

**Pourquoi** : le gain en gobelins plafonne vers une part de 0,5. En partant de 0,5, les points n'ajoutaient presque rien.

Banc : `tests/equilibrage/pouce.mjs`, vraie physique, 2000 lancers ou duels par case, visée « humaine » (HYPOTHÈSE, voir l'en-tête du banc).
Étape 1 = toupie de départ ; étapes 4 et 7 = 20 toupies de stratégies chacune.

## Gobelins par lancer / argent par lancer (± 0,035 gobelin)
| | étape 1 | étape 4 | étape 7 |
|---|---|---|---|
| sans geste | 3,61 / 5,57 | 2,81 / 14,8 | 2,81 / 22,0 |
| AVANT geste de base | 4,54 / 7,00 | 3,37 / 18,0 | 3,36 / 27,1 |
| AVANT +4 Pouce ; +4 Élan | 4,59 ; 4,89 | 3,35 ; 3,72 | 3,48 ; 3,76 |
| AVANT +8 Pouce ; +8 Élan | 4,59 ; 5,17 | 3,37 ; 4,07 | 3,53 ; 4,12 |
| APRÈS geste de base | 3,94 / 6,08 | 3,04 / 16,3 | 3,05 / 24,5 |
| APRÈS +4 Pouce ; +4 Élan | 4,16 ; 4,31 | 3,17 ; 3,35 | 3,19 ; 3,47 |
| APRÈS +8 Pouce ; +8 Élan | 4,52 ; 4,75 | 3,30 ; 3,80 | 3,34 ; 3,77 |
| APRÈS +16 Pouce ; +16 Élan | 4,58 ; 5,36 | 3,40 ; 4,42 | 3,53 ; 4,51 |

La série AVANT a eu son propre témoin sans geste (étape 4 : 2,70 ; étape 7 : 2,86), même hasard.
Visée du robot (gobelin le plus proche, ± 9°), geste de base : 4,12 / 3,06 / 3,13. À l'ancien réglage, une direction au hasard donnait déjà environ +15 % à l'étape 1 :
les +26 % ne venaient donc pas de la visée parfaite. Au-delà de 8 points, le gain est faible.

## Mélanges (gobelins, étape 1 ; étape 4)
| mélange | résultat | à comparer à |
|---|---|---|
| 8 Pouce + 8 Élan | 5,15 ; 4,07 | 16 Élan : 5,36 ; 4,42 |
| 8 Pouce + 8 Glisse | 5,06 ; 3,69 | 16 Glisse : 6,27 ; 4,12 |
| 2 toupies + 8 Pouce | 6,81 ; 5,43 | 2 toupies + 8 Élan : 7,05 ; 6,07 |

Aucun de ces mélanges ne dépasse la stat seule. Étape 7 non mesurée.

## Duels, victoires du Pouce à points égaux (± 1 %)
| contre | 4 points, avant → après | 8 points, avant → après |
|---|---|---|
| rien (geste de base seul) | non mesuré → 42 % | non mesuré → 46 % |
| Élan | 46 → 44 % | 52 → 49 % |
| Lames | 35 → 29 % | 27 → 17 % |
| Glisse | non mesuré → 49 % | non mesuré → 67 % |
| Critique | non mesuré → 36 % | non mesuré → 27 % |
| Endurance | non mesuré → 18 % | non mesuré → 9 % |

Les points de Pouce font donc un peu PERDRE en duel (2 toupies + 8 Pouce contre 2 toupies : 37 %). L'Élan aussi (8 points contre rien : 47 %). Cause non cherchée.

## Bots
- Le commentaire « déjà dans les mesures du modèle » était faux : POIDS_CAFARDS date des 16 et 25/12, le geste du 26/12. POUCE_VITESSE est remplacé par
  GAIN_POUCE : gobelins × 1,09 au geste de base, 1,14 à 4 points, 1,22 à 8, jusqu'à 1,29. Mesuré : 1,09 ; 1,14 ; 1,21.
- Tournoi (4000 parties, niveau 3) : l'ordre des stratégies bouge de 0,07 place au plus. Revenu médian par manche, sans geste → après : étape 1, 7 → 8 ; étape 4, 15 → 17 ; étape 7, 23 → 25.
- 8 points OFFERTS au départ (8800 parties, ± 0,035 place) : Pouce +0,13 ; Élan +0,08 ; Glisse +0,02 ; Prime +0,23 ; Tourbillon +0,29 ; Lames +0,60 ; Endurance +1,50.
  Ce modèle donne à l'Élan environ +6 % de gobelins à 8 points, contre +21 à +25 % en physique : il ne permet PAS de classer Pouce et Élan. Les poids n'ont pas été touchés.
- 8 bots sur 8 ont fait le geste : hasard. La chance est 0,35 + 0,6 × habileté (68 % en moyenne sur 100 000 bots), donc 8 sur 8 arrive dans 4,6 % des cas. L'habileté est bien lue.

## Non vérifié
Visée de vrais joueurs ; une stratégie spécialisée Pouce qui achète ses points en partie ; le ressenti en jeu.

## 27/12 soir : la poussée dépend de l'élan DE BASE, plus de l'élan du lancer
Louis : « quand j'améliore l'élan, je veux pas que le coup de pouce soit amélioré aussi. » Les sections ci-dessus décrivent la règle d'avant.
Poussée = part × élan d'une toupie sans aucun point (`elanDeBase()`, stats.js : 95 cm/s, calculé). Une seule fonction, `poussee` (physics.js), sert au geste du joueur, aux bots, au duel en ligne et aux bancs de mesure. `POUCE_MOYEN` (30 %) et `POINT.pouce` (1,75) inchangés. Ancien : `globalThis.__POUCE_ELAN_LANCER_27_12 = true`.

| poussée (cm/s) | 0 point d'Élan | 10 | 20 | lancer parfait |
|---|---|---|---|---|
| avant | 28,5 | 59,9 | 91,2 | 35,6 |
| après | 28,5 | 28,5 | 28,5 | 28,5 |

Avec 10 points de Coup de pouce : 75,9 cm/s partout. Test : `node tests/pouce-elan-de-base.mjs <playwright-core>`.

**Gobelins écrasés à argent égal** (400 lancers par case, ± 0,07)
| | étape 2, 800 💰 | étape 2, 1 500 💰 | étape 6, 800 💰 | étape 6, 1 500 💰 |
|---|---|---|---|---|
| Coup de pouce seul | 4,95 → 4,92 | 5,00 → 5,23 | 2,77 → 2,81 | 2,94 → 2,97 |
| Élan seul | 5,21 → 4,84 | 5,67 → 5,08 | 3,54 → 3,29 | 3,84 → 3,53 |
| Élan + Coup de pouce | 5,78 → 5,22 | 5,84 → 5,63 | 3,88 → 3,46 | 4,14 → 3,73 |

**Duels à argent égal** : moitié du budget dans la stat, moitié équilibrée, contre une toupie équilibrée (1 500 duels, ± 1,1 %)
| | 300 💰 | 800 💰 | 1 500 💰 |
|---|---|---|---|
| Coup de pouce | 32 → 34 % | 29 → 31 % | 29 → 24 % |
| Élan | 34 → 34 % | 36 → 32 % | 31 → 31 % |
| Élan + Coup de pouce | 37 → 36 % | 36 → 32 % | 39 → 31 % |

Tout dans une seule stat : 0,5 à 14 % de victoires, avant comme après (contre une toupie équilibrée, ces stats seules perdent toujours).

**Place moyenne simulée** (`passe-places.mjs`, 4,5 = milieu, les stats vont de 3,1 à 7,1) : Coup de pouce 5,92 → **5,74** ; Élan 4,87 → **5,18**. Les autres stats ne bougent pas (moins de 0,1).
Le Coup de pouce ne perd rien, mais il était et reste sous la moyenne : 4e en partant du bas, devant Tourbillon, Diamètre et Glisse.
**Proposé, PAS appliqué** : `POINT.pouce` × 1,67 (2,9, soit +8,3 % par point) l'amène à 5,2, au niveau de l'Élan ; × 2,19 (3,8, +10,9 % par point) au milieu, 4,5. Lu sur la courbe mesurée, à vérifier en physique avant d'appliquer.

**Bots** : `GAIN_POUCE` inchangé : sa table dépend de la part seule et a été mesurée à l'élan de base, elle est donc plus juste qu'avant.
Non vérifié : partie en ligne à deux appareils (seulement le code commun), vraie visée des joueurs, places des autres stats remesurées en physique avec la nouvelle règle.

## 27/12 nuit : le Coup de pouce renforcé, POINT.pouce 1,75 → 4,5
Louis : « si l'équilibreur te dit renforce le coup de pouce, renforce-le ». 1 point = **+12,8 %** de l'élan de base (avant +5 %). Les 30 % de départ restent. Ancien : `globalThis.__POUCE_AVANT_RENFORT = true`.

**Pourquoi 4,5 et pas 2,9** : 2,9 l'amenait au niveau de l'Élan, lui-même sous le milieu. La cible est le milieu des stats (place 4,5).
| POINT.pouce | 1,75 | 2,9 | **4,5** | 4,8 |
|---|---|---|---|---|
| place moyenne simulée (Élan : 5,2) | 5,74 | 5,38 | **4,65** | 4,30 |

**Mesuré à 4,5** (1 000 essais par case : ± 1,6 % en duel, environ ± 0,05 gobelin)
| points | 0 | 5 | 10 | 20 | 30 |
|---|---|---|---|---|---|
| gobelins étape 2 | 4,20 | 4,76 | 5,09 | 5,56 | 5,71 |
| gobelins étape 6 | 2,45 | 2,79 | 2,95 | 3,58 | 3,92 |
| duel contre une toupie équilibrée | | 42 % | 39 % | 36 % | 36 % |

Il gagne sa place contre les gobelins ; en duel il reste faible.

**Élan + Coup de pouce** (mesuré à 4,8, donc un peu au-dessus du réglage retenu)
| 20 points | étape 2 | étape 6 | duel |
|---|---|---|---|
| Élan seul | 5,07 | 3,53 | 23 % |
| Coup de pouce seul | 5,57 | 3,64 | 38 % |
| moitié-moitié | 5,77 | 3,54 | 29 % |

Pas d'emballement : le mélange ne dépasse nettement aucune des deux stats seules.

**Les 8 pièces, niveau 3** (1 200 essais, avant → après)
| pièce | duel contre la toupie de départ | étape 2 | étape 6 |
|---|---|---|---|
| (toupie de départ) | 49 → 49 % | 4,21 → 4,16 | 2,40 → 2,44 |
| Couronne moletée | 40 → 45 % | 4,49 → 4,72 | 2,61 → 2,70 |
| Base roue libre | 45 → 50 % | 4,52 → 4,56 | 2,53 → 2,72 |
| Dé à coudre | 38 → 46 % | 4,56 → 4,51 | 2,63 → 2,66 |
| Ressort poussoir | 49 → 50 % | 4,16 → 4,37 | 2,44 → 2,45 |
| Pointe à crampons | 54 → 51 % | 4,10 → 3,92 | 2,40 → 2,34 |
| Base savonnette | 51 → 51 % | 4,17 → 4,10 | 2,36 → 2,42 |
| Couronne miroir | 52 → 53 % | 4,19 → 4,06 | 2,41 → 2,39 |
| Engrenage graissé | 52 → 51 % | 4,11 → 4,16 | 2,37 → 2,42 |
| les 4 qui accrochent | 33 → 48 % | 4,62 → 5,12 | 2,71 → 3,00 |
| les 4 qui glissent | 54 → 50 % | 3,87 → 3,83 | 2,21 → 2,19 |

- **Malus** : un point pèse 2,6 fois plus, et la poussée ne peut pas descendre sous 0. La protection automatique (`PENTES.pouce`) réduit donc le malus ET le bonus des 4 pièces qui glissent, de 0,50 à 0,19 point au niveau 1. Le malus en cm/s ne change pas, mais leur bonus est 2,6 fois plus petit : elles deviennent presque neutres. Les 4 ensemble au niveau maximum gardent 0,3 % de poussée, jamais négatif.
- Les autres pièces ne changent pas (même empreinte avant et après).

**Bots** : `GAIN_POUCE` prolongée jusqu'à 420 % (étapes 2 et 6) ; elle s'arrêtait à 150 %. En duel, leur modèle sous-estime les gros Coups de pouce : 27 % au lieu de 36 % à 20 points, 17 au lieu de 36 % à 30. Pas corrigé.
**Traverser un gobelin** : 0 % jusqu'à 8 m/s, même en accéléré × 8.
Non vérifié : vraie visée des joueurs, partie en ligne à deux appareils. Données : `donnees/pouce-renfort-27-12.json` ; test : `node tests/pouce-renfort.mjs`.

## 27/12 soir : POINT.pouce 4,5 → 3,8, POINT.elan 1,93 → 2,5
Un point d'Élan donne plus d'élan (+14,3 %) qu'un point de Coup de pouce (+10,8 %). Mesures : docs/REGLAGES-27-12.md.
