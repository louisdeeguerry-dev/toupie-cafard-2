# Stratégies des bots : un plan de jeu expert par archétype de toupie (7/12)

> But : donner à chaque build de toupie la stratégie d'un **joueur qui veut gagner**, pour que les bots (et le Monte-Carlo) jouent
> chaque toupie à son meilleur. On pourra alors comparer les archétypes **entre eux, chacun bien joué**, et équilibrer pièces et
> constantes. Bloc JSON lisible par une machine en fin de fichier (§ 6).
> Chiffres calculés le 7/12 avec le code du dépôt (`PENTE_GLOBALE` 0,57, `FORCE_PIECES` 0,45, pièces normalisées par `VALEUR_STATS`).
> « niv 5 » = pièce jouée au niveau 5 (les bots jouent surtout niv 1 à 3 : effets ÷ 3 à ÷ 1,5).

---

## 0. Repères chiffrés : ce que valent les choses

**Revenus** (toupie de départ, environ 4 cafards par lancer, `tests/equilibrage/argent-actif.mjs`) : environ 15 💰 par manche contre les cafards,
dont 2 de revenu et 3 d'intérêts. Les intérêts et le revenu tombent aussi après la manche de duel. Une étape rapporte environ 45 💰
(3 lancers + duel), un peu moins à partir de l'étape 8 (2 lancers), mais `primeEtape` (+20 % par étape) fait monter la prime des cafards.

**Intérêts** : +1 💰 par tranche de 5 💰 gardés, plafond `round(3 × (1 + 0,35 × 0,57 × Tirelire))`.
- Sans Tirelire, garder **15 💰 rapporte 3 💰 par manche** : 20 % par manche, rentabilisé en 5 manches. **C'est la meilleure affaire du jeu.**
  Tout joueur expert garde 15 💰 dès qu'il n'est plus en danger.
- Au-delà du plafond, l'argent gardé ne rapporte **rien** (depuis le 7/12). Garder 300 💰 ne sert qu'à deux choses : payer une offre
  chère (Multi-lancer à 400 💰) ou se payer une grosse remontée quand les PV baissent.
- Plafonds atteignables (niv 5) : Couronne tirelire seule → 6 (garder 30) ; pointe-piece + couronne-tirelire + ame-avare → **9 (garder 45)** ;
  avec ame-dragon et base-coffre → 11 (garder 55).

**Boutique** : un achat = paquet de +3 achats = **1,8 niveau** (offre commune). Prix des paquets successifs d'une même stat :

| Stats | 1er | 2e | 3e | Effet du 1er paquet sur une toupie de départ |
|---|---|---|---|---|
| puissance (Rotation) | 14 | 38 | 75 | **+117 tr/min (+19,5 %)** : plus de vie ET plus de dégâts |
| inertie | 14 | 38 | 75 | −11 % de perte au choc ET −11 % de perte par seconde |
| poids, lames, équilibre, diamètre, élan, glisse, précision, rebond | 14 | 38 | 75 | lames +5 % ; poids +3 g ; équilibre : seuil 25 → 24,3 % ; élan +10 cm/s |
| endurance | 17 | 48 | 94 | +2,3 s de rotation |
| critique, blocage, laser, toile | 25 | 66 | 132 | critique +6 % ; blocage ≈ 3 % ; laser/toile : **le pouvoir entier** si on ne l'avait pas |
| feu, arc, souffle | 35 | 93 | 184 | feu, arc : **le pouvoir entier** si on ne l'avait pas |
| tornade | 64 | 173 | 343 | idem, très cher |
| prime, combo, veine | 22 | 83 | 190 | prime +12,3 % par cafard ; combo +2 % par cafard en chaîne |
| tirelire | 32 | 109 | 231 | **+1 💰 de plafond** (et il faut garder 5 💰 de plus) |
| chance | 36 | 118 | 256 | 0 → 4 % de cafards dorés (≈ +3 % de revenu) : **un piège** |
| nid (à l'unité, rare/épique/légendaire) | 5 (+1), 8 (+2), 11 (+3) | 10 | 17 | +1 à +3 cafards sur le bureau |
| multi (mythique, 1,5 % par offre) | 400 | 1000 | 2500 | une toupie entière de plus |

Relances : 1, 2, 3, 5, 8 💰 (remises à zéro chaque manche). 3 relances = 6 💰 pour voir 12 offres de plus : **relancer est bon marché**,
un build ciblé doit relancer 1 à 2 fois dès qu'il a 20 💰 de trop.

**Ce qui découle de ces prix** (force de duel du modèle des bots, `forceDuel`) : un paquet de Rotation à 14 💰 donne ×1,195 ; d'Inertie ×1,12 ;
d'Endurance ×1,05 ; de Poids ×1,04 ; de Lames ×1,025 ; d'Équilibre ×1,005. **À prix égal, la Rotation vaut 8 fois les Lames.**
Tout joueur expert achète donc Rotation puis Inertie, quel que soit son build (voir § 4, constat n° 2).

**Duels** : défaite = % de vie restant au gagnant, au moins 5 PV, ×2 à partir de l'étape 6. Une défaite en début de partie coûte
souvent 20 à 40 PV, une défaite à partir de l'étape 6 coûte 40 à 80 PV. **Il faut être solide AVANT l'étape 6** : c'est la date
limite de toutes les stratégies d'économie.

---

## 1. Règles communes du joueur expert (tous archétypes)

1. **Réserve de base : 15 💰** (le plafond d'intérêts sans Tirelire) dès l'étape 2, sauf en danger de mort. Avec de la Tirelire, la réserve est
   `5 × plafond` (`"garde": "interetsMax"` dans le JSON).
2. **Premier paquet de chaque stat utile d'abord** (14 💰) : les 2e et 3e paquets coûtent 38 et 75 💰. On étale ses achats sur 3 ou 4 stats
   au lieu d'en pousser une seule, sauf pour réparer un gros malus (Rotation de l'engrenage double).
3. **Ordre par défaut des achats de combat** : puissance > inertie > endurance > (lames si on tue mal les cafards) > poids > blocage/critique.
4. **Bascules de PV** : sous 30 PV, on dépense tout en survie (inertie, puissance, endurance, blocage). À partir de l'étape 6, les dégâts
   doublent : on dépense le surplus dès 50 à 65 PV.
5. **Relances** : 1 à 2 par manche quand on a au moins 20 💰 au-dessus de sa réserve et que les 4 offres ne contiennent rien de sa liste.
6. **Bannissement (1 par partie)** : bannir tôt une stat qu'on n'achètera jamais et qui sort souvent (poids d'offre 1 = prix de départ < 6 💰),
   par exemple `glisse` ou `precision` (inutile pour les bots), pour que ses offres voulues sortent plus souvent.
7. **Ressort** : le format JSON n'a pas d'entrée `ressort` ; chaque archétype indique ci-dessous le ressort conseillé.

---

## 2. Les 10 archétypes

Pièces : par ordre de préférence. Les valeurs sont celles du niveau 5 après normalisation (`niveauxPiece`).

### 2.1 Banquier (`interets`) : la toupie qui vit des intérêts — objectif top 4

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-piece` | Tirelire 2,4 (seule pointe Tirelire) |
| base | `base-tirelire`, `base-coeur`, `base-coffre` | Prime 6 (×1,41 par cafard). `base-coffre` n'apporte que 0,8 Tirelire, **0 💰 de plafond après l'arrondi** : à éviter |
| couronne | `couronne-tirelire`, `couronne-or` | Tirelire 5,4 : seule, elle double le plafond (3 → 6) |
| âme | `ame-avare`, `ame-ecureuil`, `ame-dragon` | Avare : Prime 3,5 + Tirelire 1,7. **Dragon = piège** : Nid −5,4 arrondi à **−6 cafards** (4 sur le bureau) pour +2 de plafond |
| engrenage / ressort | `engrenage-rouille` / `ressort-standard` | Rotation et Élan presque gratuits (le malus de Précision ne gêne que la jauge) |

Résultat (niv 5) : **plafond 9 (garder 45 💰), Prime ×1,74**, mais perte au choc ×1,69, 13 s de rotation au lieu de 22,5. Revenu
≈ ×2 de la toupie de départ ; en duel, la toupie la plus fragile du jeu au départ.

**Plan de jeu** (c'est l'idée de Louis, adaptée au plafond du 7/12) :
- **Étapes 1-2** : monter la réserve à 45 💰 le plus vite possible. N'acheter que `prime` (22) et **un seul** paquet de `tirelire` (32 : +1 💰 par manche
  pendant 45 manches). Le 2e paquet de Tirelire (109 💰) ne se rembourse jamais : jamais.
- **Étapes 3-5** : garder 45 💰 ; dépenser seulement **35 % du surplus** (puissance, inertie, endurance) et laisser grossir un trésor de guerre.
  Le trésor ne rapporte rien en lui-même : il sert d'**assurance-vie** (on le dépense quand les PV baissent) et de **cagnotte Multi-lancer**.
- **Trésor ≥ 450 💰** (vers l'étape 8 si tout va bien) : on n'achète plus que le Multi-lancer s'il sort (3 relances par manche pour le chercher).
- **Bascules** : PV < 50 avant l'étape 6 → on dépense 60 % du surplus, réserve 45 gardée ; à partir de l'étape 6 et PV < 65 → tout le surplus,
  réserve gardée ; PV < 30 → on descend la réserve à 20 💰 et on achète toute la survie possible, 2 relances.
- **Forces** : à partir de l'étape 6, il a ≈ 300 💰 d'avance et rachète ses malus (4 paquets d'inertie et de rotation). Bat l'Orpailleur
  et la Ferme sur la durée. **Faiblesses** : Assaut et Bolide le tuent avant l'étape 5 ; tout duel perdu tôt coûte 30-40 PV.

**Game design.** Bien équilibré : place moyenne ~4,5 avec **beaucoup d'écart** (soit 1er-2e, soit éliminé avant l'étape 7).
- Trop fort si : top 1 > 20 %, ou argent total dépensé > 1,6 × la moyenne de la table, ou place moyenne < 4.
- Trop faible si : éliminé avant l'étape 6 dans plus de 50 % des parties.
- Leviers : `TIRELIRE_PAR_NIVEAU` (0,35 → 0,2 : plafond 9 → 7) ; remplacer `Math.round` par `Math.floor` dans `interetMax` ;
  **ne plus mettre Prime ET Tirelire sur la même pièce** (`ame-avare`, `couronne-tirelire`) ; `couronne-tirelire` Tirelire 4 → 3 ;
  rendre `base-coffre` utile (Tirelire au moins 2 au niv 5) ; arrondir le Nid négatif vers 0 (`ame-dragon`, `ame-epouvantail`).
- **Mon avis franc : trop fort quand il est bien joué** (garder exactement 45, pas plus), et sous-estimé par les mesures actuelles (§ 4).

### 2.2 Ferme à cafards (`ferme`) : Nid + Prime + Combo, puis tout en combat — objectif top 1

> **10/12 (Louis : « les bots doivent jouer l'argent »)** : version réécrite dans `src/data/strategies.js` : Nid + Combo + Tourbillon + Prime + Second souffle ENSEMBLE, premiers paquets seulement (`max` par phase), Lames pour écraser d'un coup, et elle vise les cafards (`vise`). Le modèle des lancers de bots (`jouerLancerBot`) compte maintenant Nid, Tourbillon, Second souffle et les séries de Combo. Le plan ci-dessous est l'ancienne version.

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-bille-folle`, `pointe-patin` | Combo 5,4 + Chance 2,7 |
| base | `base-tirelire`, `base-tresor` | Prime 6 ; trésor : Chance + Prime + Combo |
| couronne | `couronne-chaine`, `couronne-ailettes`, `couronne-large` | Combo 6,8 + Diamètre 2,7 (touche plus de cafards) ; ailettes : petit Tourbillon |
| âme | `ame-ruche`, `ame-miel`, `ame-cyclone`, `ame-meute` | Ruche : **Nid +4** (la seule source de Nid des pièces, toutes des âmes) |
| engrenage / ressort | `engrenage-rouille` / `ressort-renforce` | un peu d'Élan : la toupie traverse plus de bureau |

Résultat (niv 5) : 14 cafards sur le bureau, Prime ×1,30, combo +35 % par cafard en chaîne ; plafond d'intérêts **2** (la Ruche coûte de la Tirelire).

**Plan de jeu** : investir tôt, encaisser au milieu, gagner à la fin.
- **Étapes 1-3** : `nid` à chaque offre (5, 8 ou 11 💰 pour +1/+2/+3 cafards : rentabilisé en 4 à 5 lancers), 1er paquet de `prime` et de `combo`,
  `lames` si on tue moins de 3 cafards par lancer, `diametre`. Garder la réserve d'intérêts (10 💰). 1 relance.
- **Étapes 4-6** : bascule progressive : `puissance` d'abord, encore du `nid` s'il sort pas cher, `inertie`, `lames`.
- **Étapes 7+** : tout en combat (puissance, inertie, endurance, lames, poids, critique), 2 relances : c'est là que la ferme doit être la plus riche de la table.
- **Bascules** : PV < 30 → tout en survie, réserve 0 ; étape ≥ 6 et PV < 50 → survie, réserve gardée.
- **Forces** : revenus les plus réguliers (pas besoin de garder 45 💰 comme le Banquier) ; bat Forteresse et Marathon (qui tuent peu de cafards).
  **Faiblesses** : toupie moyenne en duel au début (Combo, Prime n'aident pas en duel) ; Assaut la punit aux étapes 1-3.

**Game design.** Cible ~4,3 (le scaler doit être un peu au-dessus, il prend des risques au début).
- Trop fort si : > 5,5 cafards écrasés par lancer à l'étape 5+, ou revenu > 1,5 × la moyenne, ou top 1 > 20 %.
- Trop faible si : il n'atteint pas l'étape 6 avec plus de 50 PV une fois sur deux.
- Leviers : prix du Nid (`5 + 4n + n²` → `8 + 5n + n²`) ; Nid épique et légendaire moins fréquents ; `primeEtape` (0,2 → 0,15 par étape) ;
  pente du Combo (0,583) ; `multCombo` (dégressif au-delà de ×2).
- Avis : d'accord avec Louis, **fort sans être trop fort**. Le Nid est très bon marché en boutique, mais les cafards en plus ne meurent
  que si la toupie passe dessus (limite géométrique) : à vérifier au Monte-Carlo en vraie physique.

### 2.3 Orpailleur (`orpailleur`) : Chance + Veine, cagnotte pour le Multi-lancer — objectif top 6

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-bille-folle` | Combo + Chance |
| base | `base-tresor`, `base-tirelire` | Chance 5,4, Prime 4,1, Combo 2,7 |
| couronne | `couronne-or`, `couronne-tirelire` | Chance 5,8, Prime 2,3 |
| âme | `ame-fer`, `ame-boussole`, `ame-trefle` | Veine 6,8 : 55 % d'offres rares ou mieux (24 % sans) et **Multi-lancer 2,7 × plus fréquent** (4,1 % par offre ≈ 15 % par boutique) |
| engrenage / ressort | `engrenage-rouille` / `ressort-standard` | |

Résultat (niv 5) : 14 % de cafards dorés, Prime ×1,43, Veine 6,8 ; fragile (Équilibre −6,8 au total).

**Plan de jeu** : un joueur de casino. Il vit des offres rares (paquets ×1,5 à ×3 pour ×1,3 à ×2,2 du prix : 15 à 27 % moins cher par niveau)
et attend **le Multi-lancer**.
- **Étapes 1-2** : `prime`, `combo`, au plus un paquet de `veine` ; réserve 15. **Jamais `chance` en boutique** (36 💰 pour +3 % de revenu).
- **Étapes 3+** : combat à 50 % du surplus (puissance, inertie, endurance, lames), le reste en cagnotte.
- **Cagnotte ≥ 420 💰** : n'acheter que le Multi-lancer, 4 relances par manche pour le faire sortir.
- **Bascules** : PV < 30 → réserve 15, tout en survie ; étape ≥ 6 et PV < 50 → surplus en survie.
- **Forces** : si le Multi-lancer tombe avant l'étape 8, deux toupies entières : il peut finir 1er. **Faiblesses** : tout le reste du temps,
  une toupie fragile qui gagne un peu plus d'argent qu'une autre.

**Game design.** Cible ~4,8 (archétype de variance : beaucoup de 7e-8e, quelques 1ers).
- Trop fort si : Multi-lancer acheté dans plus de 30 % des parties.
- Trop faible si : place moyenne > 5,5 (c'est ce que j'attends aujourd'hui).
- Leviers : `CAFARDS.multDore` (1,8 → 2,5), `chanceDore` (0,015 par niveau → 0,03), prix de `chance` (enlever le ×1,2) ;
  `chanceMythique` (0,25 par niveau de Veine) ; `VALEUR_STATS.chance` et `.veine` sont au plancher (0,05) : leurs pièces ont donc des malus minuscules,
  c'est la preuve que ces stats ne servent presque à rien.
- **Avis : trop faible.** La Chance est la stat d'argent la plus faible ; la Veine n'a de sens qu'avec le Multi-lancer.

### 2.4 Assaut (`assaut`) : très agressif au début, garde le top 4 — objectif top 4

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-crayon`, `pointe-silex`, `pointe-clou` | Critique 3,6 (+ Précision : lancers PARFAIT) |
| base | `base-noyau`, `base-braise`, `base-ecailles` | Poids 1,8, Lames 1,5, Rotation 1,1 |
| couronne | `couronne-lames`, `couronne-dents`, `couronne-epines` | **Lames 10,8 + Critique 5,4** |
| âme | `ame-meute`, `ame-trefle`, `ame-epouvantail`, `ame-oeil` | Meute : Critique 2,7 **et** Combo 6,8 (il garde ses revenus) ; Épouvantail : Endurance mais −7 cafards |
| engrenage / ressort | `engrenage-rouille`, `engrenage-turbo` / `ressort-titane` | |

Résultat (niv 5) : 722 tr/min, Lames ×1,35, 37 % de critiques, mais seuil de chute 31 % et 14 s de rotation (Équilibre −11).

**Plan de jeu** : gagner les 5 premiers duels pendant que les autres investissent, prendre l'avance en PV, puis tenir.
- **Étape 1** : réserve 0, tout en `puissance`, `lames`, `critique`, `poids`. 1 relance.
- **Étapes 2-5** : même liste (+ `inertie`), mais garder 15 💰 (les intérêts de base paient un paquet toutes les 5 manches).
- **Étapes 6+** : les dégâts doublent et les économes arrivent : `puissance`, `inertie`, `endurance` d'abord, puis `lames`, `critique`. 2 relances.
- **Bascules** : PV < 30 → tout en survie (inertie, puissance, endurance, blocage), réserve 0 ; étape ≥ 6 et PV < 55 → survie avec réserve 0.
- **Forces** : punit Banquier, Ferme, Orpailleur, Marathon au début. **Faiblesses** : Forteresse (il s'use en la frappant) ; s'essouffle quand
  les cafards deviennent durs (peu de revenus à partir de l'étape 7) ; seuil de chute haut.

**Game design.** Cible ~4,5 : environ 70 % de duels gagnés aux étapes 1-5, puis 40 %.
- Trop fort si : il gagne plus de 75 % de ses duels jusqu'à l'étape 5 ET finit top 4 plus de 60 % du temps.
- Trop faible si : il arrive à l'étape 6 avec moins de PV que la moyenne (il n'a pas d'autre plan).
- Leviers : `couronne-lames` (Lames 8 et Critique 4 de base), critique (0,06 par niveau), `CHOC.coupMax`, `PARTIE.multDegats`
  (×2 dès l'étape 6 : le passer à l'étape 5 nerfe l'Assaut, à l'étape 7 le renforce).
- Avis : correct. Les Lames ont dominé plusieurs séries (28/11) ; à surveiller avec la pente 0,57.

### 2.5 Bolide (`bolide`) : Élan + Rebond, coups de bélier et terrain rebondissant — objectif top 6

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-clou`, `pointe-ressort`, `pointe-patin` | Élan 8,1 + Glisse 6,8 |
| base | `base-alu`, `base-ressorts`, `base-plume` | Élan 5,4 + Glisse 4,1, presque sans malus |
| couronne | `couronne-dents`, `couronne-lames`, `couronne-epines` | il faut des dents pour que la vitesse fasse mal |
| âme | `ame-ressort`, `ame-meute` | Rebond 10,8 : garde sa vitesse aux bords |
| engrenage / ressort | `engrenage-rouille` / **`ressort-catapulte`** (Élan 10,8), `ressort-titane` | |

Résultat (niv 5, avec catapulte) : 2,27 m/s au lancer (×2,4), Lames ×1,13.

**Plan de jeu** : écraser beaucoup de cafards (il couvre tout le bureau) et frapper fort au premier contact ; prendre un terrain rebondissant si possible.
- **Étapes 1-4** : `lames`, `puissance`, `poids`, `elan`, `critique` ; réserve 15 ; 1 relance.
- **Étapes 5+** : `puissance`, `inertie`, `lames`, `endurance`, `rebond`.
- **Bascules** : PV < 30 → inertie, puissance, endurance, poids, réserve 0.
- **Forces** : bon revenu (couverture du bureau) ; contre Marathon et Artilleur (il arrive avant que les pouvoirs chargent).
  **Faiblesses** : Forteresse et Hydre (lourdes) ; sans terrain rebondissant, l'Élan pur a toujours été faible en duel (4 à 15 % au simulateur).

**Game design.** Cible ~4,8 (dépend du terrain).
- Trop fort si : > 60 % de victoires sur terrain rebondissant ou des « tués en un coup » qui réapparaissent.
- Trop faible si : place moyenne > 5,5 sans terrain (c'est ce que j'attends).
- Leviers : rôle de l'Élan en duel (`CHOC.parVitesse`, `charge`, `elanEndurance`) ; `VALEUR_STATS.elan` et `.glisse` sont au plancher (0,05) :
  `base-alu` donne 5,4 Élan pour presque rien, ce qui prouve que l'Élan ne gagne pas de places.
- **Avis : trop faible sans terrain.** Donner à l'Élan un vrai effet de duel plutôt que de baisser ses malus.

### 2.6 Forteresse (`forteresse`) : Poids, Inertie, Équilibre, Blocage — objectif top 4

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-foreuse`, `pointe-ventouse`, `pointe-caoutchouc` | Équilibre 4,7 + Inertie 1,3 |
| base | `base-ecailles`, `base-gyro`, `base-lestee`, `base-plomb` | Blocage 1,7 + Poids ; gyro : Équilibre 3,6 |
| couronne | `couronne-roulement`, `couronne-bouclier`, `couronne-galet`, `couronne-inertie` | **Inertie 4,2** (−22 % de perte au choc ET moins de perte par seconde) |
| âme | `ame-carapace`, `ame-aimant`, `ame-coeur` | Blocage 2,4 |
| engrenage / ressort | `engrenage-rouille` / `ressort-standard` | |

Résultat (niv 5) : perte au choc ×0,70, seuil de chute 23 %, 22,5 s ; **Lames ×0,73** : elle tue mal les cafards.

**Plan de jeu** : laisser les attaquants s'user contre elle, et compenser son manque d'argent.
- **Étapes 1-3** : `puissance`, `lames` (sinon elle ne gagne rien contre les cafards), `inertie`, `diametre` ; réserve 15.
- **Étapes 4+** : `puissance`, `inertie`, `endurance`, `poids`, `blocage`, `equilibre` ; 1 relance.
- **Bascules** : PV < 30 → tout en survie, réserve 0.
- **Forces** : bat Assaut, Bolide, Hydre lente ; perd peu de PV quand elle perd (le gagnant est entamé). **Faiblesses** : Marathon (elle frotte et s'use) ;
  revenus faibles toute la partie.

**Game design.** Cible ~4,5 : elle gagne en fin de partie ce qu'elle perd en argent.
- Trop fort si : moins de 30 % de duels perdus après l'étape 6.
- Trop faible si : place moyenne > 5,2 (manque d'argent).
- Leviers : malus de Lames des couronnes de défense (−6,8 sur bouclier, galet, roulement) ; Blocage (0,03 × 0,57 = 1,7 % par niveau) ; `CHOC.renvoiDefense`, `usurePoids`.
- Avis : équilibrée, peut-être un peu pauvre.

### 2.7 Marathon (`marathon`) : Endurance, Second souffle, Lance-toile — objectif top 4

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-diamant`, `pointe-bille`, `pointe-friction` | Endurance 4,7 + Glisse 3,1 |
| base | `base-plume`, `base-pendule`, `base-gyro` | Élan 2,2 + Endurance 1,5 |
| couronne | `couronne-roulement`, `couronne-inertie`, `couronne-tisseuse` | L'Inertie baisse AUSSI la perte par seconde |
| âme | `ame-filiere`, `ame-sangsue`, `ame-phenix` | Toile 7 + Endurance 2,3 : faite pour tenir le centre |
| engrenage / ressort | `engrenage-rouille` / `ressort-standard` | |

Résultat (niv 5) : **37,5 s de rotation** (22,5 au départ), toile ; Lames ×0,58, 13 g.

**Plan de jeu** : tourner plus longtemps que tout le monde ; les toiles freinent l'adversaire.
- **Étapes 1-3** : `lames`, `puissance`, `endurance`, `diametre` (il faut tuer des cafards) ; réserve 15.
- **Étapes 4+** : `puissance`, `endurance`, `inertie`, `souffle`, `equilibre`, `toile` ; 1 relance.
- **Bascules** : PV < 30 → inertie, puissance, endurance, souffle, réserve 0.
- **Forces** : bat Forteresse, Artilleur, Hydre. **Faiblesses** : Assaut et Bolide (légère, elle encaisse mal) ; pauvre.

**Game design.** Cible ~4,5.
- Trop fort si : duels qui finissent au chrono, ou plus de 60 % de victoires contre tous les styles sauf Attaque.
- Trop faible si : moins de 2,5 cafards par lancer et place > 5.
- Leviers : `COEF.endurance` (0,1), `pointe-diamant` (déjà « trop forte » le 29/11), double effet de l'Inertie sur la perte par seconde, `TOURS_TOILE`.
- Avis : plutôt fort en duel, compensé par l'argent ; `couronne-roulement` est la meilleure couronne de duel du jeu.

### 2.8 Artilleur (`artilleur`) : Feu, Éclairs, Laser — objectif top 4

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-cristal`, `pointe-silex` | Laser 5,4 ; silex : Feu + Critique |
| base | `base-braise`, `base-standard` | Feu 1,5 |
| couronne | `couronne-prisme`, `couronne-bobinee` | Laser 8,1 |
| âme | `ame-tesla`, `ame-flamme`, `ame-cyclone` | Arc 8,1 : éclairs d'autant plus fréquents que la toupie tourne vite |
| engrenage / ressort | `engrenage-rouille`, `engrenage-turbo` / `ressort-standard` | la Rotation charge la bobine |

Résultat (niv 5) : arc 1,06 coup par éclair, laser 0,73, feu 0,41 ; corps de toupie presque standard.

**Plan de jeu** : des dégâts à distance contre les cafards ET les toupies. Point clé : **la base d'un pouvoir (feu 0,33, arc 0,6, laser 0,35, toile 0,5)
arrive dès le premier niveau** ; un 1er paquet d'un pouvoir qu'on n'a pas (25 à 35 💰) vaut bien plus qu'un 2e paquet d'un pouvoir qu'on a.
- **Étapes 1-3** : `puissance`, puis le **1er paquet** de `laser` ou de `feu` s'il manque, `lames` ; réserve 15.
- **Étapes 4+** : `puissance`, `inertie`, `arc`, `endurance`, `laser`, `feu` ; 1 relance.
- **Bascules** : PV < 30 → inertie, puissance, endurance, réserve 0.
- **Forces** : bon revenu (le feu et le laser tuent des cafards sans contact) ; bat Forteresse (dégâts sans choc). **Faiblesses** : Bolide (frappe avant la charge),
  Marathon (les éclairs ne suffisent pas à le faire tomber).

**Game design.** Cible ~4,5.
- Trop fort si : un pouvoir acheté en boutique par presque tous les autres archétypes (signe que la base du pouvoir est trop généreuse).
- Trop faible si : place > 5 alors qu'il tue autant de cafards que la moyenne.
- Leviers : bases des pouvoirs dans `calculer` (0,33 / 0,6 / 0,35 / 0,5), `TOURS_ECLAIR`, prix des pouvoirs en boutique.
- Avis : je soupçonne que **les premiers paquets de pouvoirs sont trop rentables pour tout le monde** (25 💰 pour un laser entier).

### 2.9 Hydre (`hydre`) : Engrenage double — objectif top 1

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-diamant`, `pointe-foreuse` | deux toupies lentes doivent durer |
| base | `base-alu`, `base-gyro` | Élan 5,4 : répare en partie l'Élan du lanceur double |
| couronne | `couronne-roulement`, `couronne-inertie` | |
| âme | `ame-carapace`, `ame-coeur`, `ame-phenix` | |
| engrenage / ressort | **`engrenage-double`** (mythique), sinon `engrenage-rouille` / **`ressort-catapulte`** | |

Résultat : 2 toupies à 241 tr/min et 0,34 m/s (avec base-alu et catapulte : bien mieux).

**Plan de jeu** : tout dans la Rotation. Les stats sont linéaires (`1 + a·L`) : sur une toupie à −5,5 niveaux de Rotation, un paquet à 14 💰 fait
**+48 %** (241 → 358 tr/min, sur les DEUX toupies), contre +19,5 % pour une toupie normale. 3 paquets (127 💰) : 594 tr/min, deux toupies entières.
- **Étapes 1-2** : réserve 0, `puissance`, `elan`, `inertie`, 2 relances pour trouver la Rotation.
- **Étapes 3+** : réserve 15, `puissance`, `inertie`, `endurance`, `elan`, `poids` ; 2 relances.
- **Bascules** : PV < 30 → puissance, inertie, endurance, réserve 0.
- **Forces** : une fois la Rotation rachetée, bat tout le monde au nombre ; deux fois plus de cafards touchés. **Faiblesses** : très faible aux étapes 1-2 si la Rotation ne sort pas ;
  Forteresse (trop lourde pour deux toupies lentes).

**Game design.** Cible ~4,5 (pièce mythique : elle peut être un peu au-dessus, jamais à 3).
- Trop fort si : place moyenne < 3,8 avec cette stratégie (c'est ce que j'attends) ; le Monte-Carlo à achats au hasard (4,34e le 6/12) ne le voit pas.
- Trop faible si : > 5 malgré 3 paquets de Rotation avant l'étape 4.
- Leviers : appliquer le malus du lanceur double en **multiplicateur fixe** (×0,4 de rotation après achats) au lieu de niveaux négatifs ;
  `POIDS_EQUILIBRAGE.multi` ; prix de la Rotation pour un lanceur multiple.

### 2.10 Increvable (`increvable`) : Vitalité, Second souffle, Blocage — objectif top 6

| Emplacement | Pièces | Pourquoi |
|---|---|---|
| pointe | `pointe-diamant`, `pointe-foreuse` | |
| base | `base-coeur`, `base-cotte`, `base-pendule` | **+12 PV** au départ |
| couronne | `couronne-roulement`, `couronne-bouclier`, `couronne-inertie` | |
| âme | `ame-phenix`, `ame-coeur`, `ame-carapace` | Souffle 3 + Vitalité 3 ; cœur : +6 PV |
| engrenage / ressort | `engrenage-rouille` / `ressort-standard` | |

Résultat (niv 5) : **116 PV**, 32 s de rotation, Second souffle ; Prime ×0,79 et plafond d'intérêts 2 (le Phénix brûle l'or), Lames ×0,62.

**Plan de jeu** : ne jamais mourir tôt, laisser les autres s'entretuer, ramasser les places.
- **Étapes 1-3** : `lames`, `puissance`, `inertie` (il faut quelques cafards) ; réserve 10 ; pas de relance (pauvre).
- **Étapes 4+** : `puissance`, `inertie`, `endurance`, `blocage`, `souffle` ; 1 relance.
- **Bascules** : PV < 35 → tout en survie, réserve 0, 2 relances.
- **Forces** : survit aux mauvais débuts ; bat Assaut et Bolide à l'usure. **Faiblesses** : le plus pauvre du jeu ; ne gagne presque jamais 1er.

**Game design.** Cible ~4,5, avec peu d'écart (beaucoup de 3e-5e).
- Trop fort si : place moyenne < 4 (l'âme phénix était 2,95e le 5/12, la base pendule 3,04e).
- Trop faible si : > 5 avec moins de 2 cafards par lancer.
- Leviers : `PV_PAR_VITALITE` (2 → 1,5), Vitalité de `base-coeur` (8) et `ame-phenix` (3), Second souffle en duel (`CHOC.souffleDuel`).

---

## 3. Qui bat qui (attendu, à mesurer)

| Archétype | Bat (en duel, ou à l'argent) | Perd contre | Son meilleur moment |
|---|---|---|---|
| Banquier | Ferme, Orpailleur (à l'argent, sur la durée) | Assaut, Bolide, Forteresse au début | étapes 7+ |
| Ferme | Forteresse, Marathon, Increvable (à l'argent) | Assaut, Bolide aux étapes 1-3 | étapes 6+ |
| Orpailleur | personne sans Multi-lancer | presque tout le monde | quand le Multi-lancer tombe |
| Assaut | Banquier, Ferme, Orpailleur, Marathon | Forteresse, Increvable | étapes 1-5 |
| Bolide | Banquier, Marathon, Artilleur | Forteresse, Hydre | étapes 1-4, terrain rebondissant |
| Forteresse | Assaut, Bolide, Hydre | Marathon, Artilleur | étapes 4+ |
| Marathon | Forteresse, Artilleur, Hydre | Assaut, Bolide | étapes 4+ |
| Artilleur | Forteresse | Bolide, Marathon | étapes 3-7 |
| Hydre | tout le monde une fois la Rotation rachetée | Forteresse, Marathon ; tout le monde aux étapes 1-2 | étapes 4+ |
| Increvable | Assaut, Bolide (à l'usure) | personne franchement, mais gagne peu | étapes 6+ (survie) |

En fin de partie (étape 8+), l'argent accumulé compte plus que le style : Banquier et Ferme doivent remonter, Assaut et Bolide redescendre.
Un jeu bien équilibré montre **cette courbe** : places moyennes proches (4 à 5) mais trajectoires de PV très différentes.

---

## 4. Ce qui me semble déjà trop fort ou trop faible (d'après le code)

1. **L'argent est mal mesuré, donc les pièces d'argent sont trop généreuses.** `VALEUR_STATS` (tirelire 0,371, prime 0,481) vient du Monte-Carlo
   où chaque joueur **achète au hasard tant qu'il peut payer** (`tests/monte-carlo.js`) : il ne garde jamais de réserve, donc la Tirelire n'y vaut presque
   rien, et la normalisation donne aux pièces Tirelire des malus trop petits (`couronne-tirelire` seule : plafond 3 → 6 pour −3,6 Lames et −1,6 Inertie).
   Le Banquier bien joué (garder exactement 45 💰) a un revenu ≈ ×2 de la toupie de départ (plafond 9 + Prime ×1,74). Il faut **remesurer la valeur de la
   Tirelire et de la Prime avec la stratégie `interets` du § 6**, pas avec le joueur aléatoire. La Prime est en plus multipliée par `primeEtape`
   (+20 % par étape) : sa valeur grandit toute la partie. → Louis a raison : Tirelire et Prime sont trop fortes ; Nid et Combo sont dans la norme.
2. **La boutique pousse tout le monde vers Rotation + Inertie.** Les stats de combat coûtent toutes `3 + 2n + n²/4`, alors que leurs valeurs mesurées
   vont de 0,05 (élan, glisse) à 0,83 (puissance, inertie). Un paquet de Rotation à 14 💰 fait ×1,195 en duel, un paquet de Lames ×1,025.
   Toutes les stratégies du § 2 achètent donc Rotation en premier : les builds se ressemblent en fin de partie. Et comme les stats sont linéaires,
   **acheter répare plus vite un gros malus** (+48 % de Rotation par paquet pour l'engrenage double) : l'Hydre bien jouée devrait être trop forte.
   Levier : prix par stat proportionnel à `VALEUR_STATS` (Rotation et Inertie ×2, Élan, Glisse, Précision, Équilibre ×0,5).
3. **Les bots ne voient pas la moitié des stats.** `forceDuel` (duels bot contre bot) ignore Critique, Blocage, Élan, Rebond, Précision et tous les pouvoirs ;
   `jouerLancerBot` plafonne les cafards à ≈ 3,4 × couverture (le Nid n'y sert presque à rien) et ignore Feu, Laser, Tourbillon. Artilleur, Bolide,
   Increvable (Blocage) et Ferme (Nid) paraîtront **faibles à tort** si on mesure ces stratégies avec les duels simulés de `bots.js`.
   Il faut les mesurer dans `tests/monte-carlo.js` (vraie physique), ou enrichir `forceDuel`.

Autres constats :
- **Chance (Trèfle doré) : trop faible** ; l'acheter en boutique est un piège (36 💰 pour ≈ +3 % de revenu). `VALEUR_STATS.chance` et `.veine` au plancher.
- **Élan : trop faible en duel**, d'où des pièces d'Élan presque sans malus (`base-alu`, `pointe-clou`).
- **Arrondi du Nid** : `Math.floor` arrondit −5,4 à −6 (Âme dragon : 4 cafards sur le bureau) mais +2,1 à +2. Les malus de Nid sont plus durs qu'affichés
  dans le budget. Arrondir vers 0, ou au plus proche.
- **`base-coffre`** : 0,8 Tirelire au niv 5 = 0 💰 de plafond en plus (arrondi). Pièce morte pour le Banquier.
- **Intérêts de base** : garder 15 💰 rapporte 20 % par manche ; c'est voulu (comme TFT), mais cela rend la réserve obligatoire pour tout le monde.

---

## 5. Notes pour coder les bots stratèges

- Une stratégie = pièces (on prend la 1re qu'on possède par emplacement) + phases (la 1re dont toutes les conditions sont vraies s'applique).
- `"garde": "interetsMax"` = `5 × interetMax` de la toupie à ce moment (la Tirelire achetée compte). Les intérêts sont calculés sur l'argent APRÈS
  les gains du lancer suivant : `5 × plafond` est donc un peu plus que nécessaire, mais c'est sûr (et juste avant un duel, il n'y a pas de gains).
- `partMax` s'applique à l'argent au-dessus de la réserve ; un achat dont le prix dépasse cette part n'est pas fait (c'est ce qui permet au Banquier
  de laisser grossir son trésor).
- `multi` en tête d'une liste = « si le Multi-lancer sort et que je peux le payer, je le prends » ; la phase `argentAuMoins` qui le contient ne contient
  **que** `multi`, pour que le trésor ne parte pas dans autre chose en attendant.
- Ajouter une clé `ressort` au format serait utile (Bolide et Hydre en dépendent) : en attendant, les ressorts conseillés sont dans le § 2.
- Mesure : 8 bots stratèges (un archétype chacun, tirés au hasard) par partie, pièces au même niveau, dans `tests/monte-carlo.js` ; relever place moyenne,
  % de top 1 / top 4, PV à l'étape 6, argent total gagné et dépensé. Cible : toutes les places moyennes entre 4,0 et 5,0.

---

## 6. Les stratégies (JSON)

```json
[
  {
    "id": "interets",
    "nom": "Banquier",
    "objectif": "top4",
    "pieces": {
      "pointe": ["pointe-piece"],
      "base": ["base-tirelire", "base-coeur", "base-coffre"],
      "couronne": ["couronne-tirelire", "couronne-or"],
      "ame": ["ame-avare", "ame-ecureuil", "ame-dragon"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["puissance", "inertie", "endurance", "blocage"], "garde": 20, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuMoins": 6, "pvSous": 65 }, "achats": ["puissance", "inertie", "endurance", "poids"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": { "pvSous": 50 }, "achats": ["puissance", "inertie", "endurance"], "garde": "interetsMax", "partMax": 0.6, "seuil": 0, "relances": 0 },
      { "si": { "argentAuMoins": 450 }, "achats": ["multi"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 3 },
      { "si": { "etapeAuPlus": 2 }, "achats": ["prime", "tirelire"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 0 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "prime"], "garde": "interetsMax", "partMax": 0.35, "seuil": 0, "relances": 0 }
    ]
  },
  {
    "id": "ferme",
    "nom": "Ferme à cafards",
    "objectif": "top1",
    "pieces": {
      "pointe": ["pointe-bille-folle", "pointe-patin"],
      "base": ["base-tirelire", "base-tresor"],
      "couronne": ["couronne-chaine", "couronne-ailettes", "couronne-large"],
      "ame": ["ame-ruche", "ame-miel", "ame-cyclone", "ame-meute"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["puissance", "inertie", "endurance", "lames"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuMoins": 6, "pvSous": 50 }, "achats": ["puissance", "inertie", "endurance", "lames"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 3 }, "achats": ["nid", "prime", "combo", "lames", "diametre"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": { "etapeAuPlus": 6 }, "achats": ["puissance", "nid", "inertie", "lames", "endurance"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "lames", "poids", "critique"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 2 }
    ]
  },
  {
    "id": "orpailleur",
    "nom": "Orpailleur",
    "objectif": "top6",
    "pieces": {
      "pointe": ["pointe-bille-folle"],
      "base": ["base-tresor", "base-tirelire"],
      "couronne": ["couronne-or", "couronne-tirelire"],
      "ame": ["ame-fer", "ame-boussole", "ame-trefle"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["puissance", "inertie", "endurance"], "garde": 15, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuMoins": 6, "pvSous": 50 }, "achats": ["puissance", "inertie", "endurance"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": { "argentAuMoins": 420 }, "achats": ["multi"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 4 },
      { "si": { "etapeAuPlus": 2 }, "achats": ["prime", "combo", "veine"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 0 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "lames"], "garde": "interetsMax", "partMax": 0.5, "seuil": 0, "relances": 1 }
    ]
  },
  {
    "id": "assaut",
    "nom": "Assaut",
    "objectif": "top4",
    "pieces": {
      "pointe": ["pointe-crayon", "pointe-silex", "pointe-clou"],
      "base": ["base-noyau", "base-braise", "base-ecailles"],
      "couronne": ["couronne-lames", "couronne-dents", "couronne-epines"],
      "ame": ["ame-meute", "ame-trefle", "ame-epouvantail", "ame-oeil"],
      "engrenage": ["engrenage-rouille", "engrenage-turbo"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["inertie", "puissance", "endurance", "blocage"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuMoins": 6, "pvSous": 55 }, "achats": ["inertie", "puissance", "endurance", "blocage"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 1 }, "achats": ["puissance", "lames", "critique", "poids"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": { "etapeAuPlus": 5 }, "achats": ["puissance", "lames", "critique", "poids", "inertie"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "lames", "critique"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 2 }
    ]
  },
  {
    "id": "bolide",
    "nom": "Bolide",
    "objectif": "top6",
    "pieces": {
      "pointe": ["pointe-clou", "pointe-ressort", "pointe-patin"],
      "base": ["base-alu", "base-ressorts", "base-plume"],
      "couronne": ["couronne-dents", "couronne-lames", "couronne-epines"],
      "ame": ["ame-ressort", "ame-meute"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["inertie", "puissance", "endurance", "poids"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 4 }, "achats": ["lames", "puissance", "poids", "elan", "critique"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": {}, "achats": ["puissance", "inertie", "lames", "endurance", "rebond"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 }
    ]
  },
  {
    "id": "forteresse",
    "nom": "Forteresse",
    "objectif": "top4",
    "pieces": {
      "pointe": ["pointe-foreuse", "pointe-ventouse", "pointe-caoutchouc"],
      "base": ["base-ecailles", "base-gyro", "base-lestee", "base-plomb"],
      "couronne": ["couronne-roulement", "couronne-bouclier", "couronne-galet", "couronne-inertie"],
      "ame": ["ame-carapace", "ame-aimant", "ame-coeur"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["inertie", "puissance", "endurance", "blocage"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 3 }, "achats": ["puissance", "lames", "inertie", "diametre"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "poids", "blocage", "equilibre"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 }
    ]
  },
  {
    "id": "marathon",
    "nom": "Marathonien",
    "objectif": "top4",
    "pieces": {
      "pointe": ["pointe-diamant", "pointe-bille", "pointe-friction"],
      "base": ["base-plume", "base-pendule", "base-gyro"],
      "couronne": ["couronne-roulement", "couronne-inertie", "couronne-tisseuse"],
      "ame": ["ame-filiere", "ame-sangsue", "ame-phenix"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["inertie", "puissance", "endurance", "souffle"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 3 }, "achats": ["lames", "puissance", "endurance", "diametre"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": {}, "achats": ["puissance", "endurance", "inertie", "souffle", "equilibre", "toile"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 }
    ]
  },
  {
    "id": "artilleur",
    "nom": "Artilleur",
    "objectif": "top4",
    "pieces": {
      "pointe": ["pointe-cristal", "pointe-silex"],
      "base": ["base-braise", "base-standard"],
      "couronne": ["couronne-prisme", "couronne-bobinee"],
      "ame": ["ame-tesla", "ame-flamme", "ame-cyclone"],
      "engrenage": ["engrenage-rouille", "engrenage-turbo"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["inertie", "puissance", "endurance"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 3 }, "achats": ["puissance", "laser", "feu", "lames"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 },
      { "si": {}, "achats": ["puissance", "inertie", "arc", "endurance", "laser", "feu"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 }
    ]
  },
  {
    "id": "hydre",
    "nom": "Hydre",
    "objectif": "top1",
    "pieces": {
      "pointe": ["pointe-diamant", "pointe-foreuse"],
      "base": ["base-alu", "base-gyro"],
      "couronne": ["couronne-roulement", "couronne-inertie"],
      "ame": ["ame-carapace", "ame-coeur", "ame-phenix"],
      "engrenage": ["engrenage-double", "engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 30 }, "achats": ["puissance", "inertie", "endurance"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 2 }, "achats": ["puissance", "elan", "inertie"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "elan", "poids"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 2 }
    ]
  },
  {
    "id": "increvable",
    "nom": "Increvable",
    "objectif": "top6",
    "pieces": {
      "pointe": ["pointe-diamant", "pointe-foreuse"],
      "base": ["base-coeur", "base-cotte", "base-pendule"],
      "couronne": ["couronne-roulement", "couronne-bouclier", "couronne-inertie"],
      "ame": ["ame-phenix", "ame-coeur", "ame-carapace"],
      "engrenage": ["engrenage-rouille"]
    },
    "phases": [
      { "si": { "pvSous": 35 }, "achats": ["inertie", "puissance", "endurance", "blocage", "souffle"], "garde": 0, "partMax": 1, "seuil": 0, "relances": 2 },
      { "si": { "etapeAuPlus": 3 }, "achats": ["lames", "puissance", "inertie"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 0 },
      { "si": {}, "achats": ["puissance", "inertie", "endurance", "blocage", "souffle"], "garde": "interetsMax", "partMax": 1, "seuil": 0, "relances": 1 }
    ]
  }
]
```
