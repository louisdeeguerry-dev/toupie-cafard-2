# Idées de nouvelles stats (agent, 28/11)

## Laser (idée de Louis) — choisi : segments éphémères + énergie
Le laser part du lanceur et suit la toupie : un segment tous les ~9 cm parcourus, au plus 6 + 1/niveau (max 14),
durée 5 s (fondu la dernière seconde). Cafard : dégât une seule fois par segment (les gros sont seulement ralentis).
Toupie adverse : rotation perdue une fois par segment, délai de 1 s par cible. Le laser draine un peu la rotation de
sa toupie par segment actif. Style Endurance/contrôle de zone ; faible contre l'Attaque (traverse vite).
Pièce : couronne « Prisme miroir » (épique) : cône de verre à facettes + miroir qui renvoie le rayon du lanceur au sol.

## Autres idées
1. (rejeté par Louis : ralentir les cafards n'est pas intéressant) Colle : flaque gluante au sol (cafards ralentis, toupies −20 % de vitesse) — Endurance — malus Glisse.
2. (rejeté : sans effet sur les cafards) Riposte : renvoie 15 % des dégâts de choc subis — Défense — plafonnée.
3. RETENU (28/11) → stat « Arc électrique » + âme « Bobine Tesla » : la toupie se charge en tournant et lance un éclair à distance. Arcs électriques : arc vers 1-3 cafards à chaque écrasement — Attaque — plafond de sauts (éclairs du jeu 1).
4. Surrégime : 2 s à +40 % de vitesse toutes les 10 s puis 2 s à −30 % — Attaque.
5. (rejeté : l'argent est gagné dès qu'on tue) Aimant à pièces : rayon de ramassage +30 % — économie — malus Précision.
6. (rejeté : étourdir ne sert à rien) Onde sismique : rebond lourd = onde qui étourdit 0,5 s — Puissance — limite par cible.
Pièces proposées : pointe « Goutte gluante » (Colle), ressort « Contre-rotatif » (Riposte), engrenage « Bobine Tesla » (Arcs).

---

# Nouvelles stats et nouveaux fonctionnements (Équilibreur, 26/12)

**Propositions seulement : rien n'est codé, Louis choisit.** Tous les chiffres sont des points de départ **non vérifiés**.
Pour chaque stat, l'effet serait « points × `POINT[stat]` », converti dans `calculer()` comme les autres, avec un malus en face sur la pièce.

## Classement par intérêt

| Rang | Idée | Type | Gobelins | Duel | Travail |
|---|---|---|---|---|---|
| **1** | **Fléau** : une boule au bout d'une chaîne | stat | oui | oui | moyen |
| 2 | **Coup de pouce** : relancer sa toupie d'un geste | fonctionnement | oui | non au début | moyen |
| 3 | **Ricochet** : le mur charge le coup suivant | stat | oui | oui | petit |
| 4 | **Plateau surprise** : un obstacle différent à chaque étape | fonctionnement | oui | oui | gros |
| 5 | **Quilles** : le gobelin tué renverse les autres | stat | oui | un peu | moyen |
| 6 | **Aiguisage** : plus elle tourne longtemps, plus elle coupe | stat | oui | oui | petit |
| 7 | **Chef des gobelins** : un gros adversaire par étape | fonctionnement | oui | indirect | gros |
| 8 | **Relais** : ses propres toupies s'entraident | fonctionnement | oui | oui | petit |

**À faire en premier : le Fléau.** C'est la seule idée qui change à la fois l'allure de la toupie et sa façon de frapper, qui sert
partout, et qui se comprend sans texte : elle tourne vite, la boule s'écarte ; elle ralentit, la boule retombe.

## Les 4 nouvelles stats

### Fléau
- **DÉCISION DE LOUIS (26/12) : le Fléau devient les « Lames déployables »** (« des lames qui se déploient plus on tourne vite »). Remplace la boule et la chaîne ci-dessous.
  - **Le joueur voit** : des lames repliées dans la toupie sortent quand elle tourne vite et rentrent quand elle ralentit.
  - **Règle (précisée par Louis le 26/12 : « ne pas ajouter de dégâts », « la stat, c'est uniquement les lames qui se déplient »)** : les points donnent SEULEMENT de la portée,
    qui suit la rotation du moment. Une lame qui touche donne un coup normal de la toupie (stat Lames, critique…), ni bonus ni réduction, avec le délai et le coût en rotation d'un contact normal.
    Gobelins et duel ; jamais un frein, pas de bousculade à distance.
  - **RÈGLE DU DÉPLOIEMENT, précisée par Louis (26/12 au soir)** : « une sorte de diamètre, mais proportionnel à la vitesse de la toupie » ; « à 1500 tours, on vient de lancer, le déploiement est à 100 %, et en fonction de la perte de vitesse, le déploiement réduit » ; « un lancer parfait déploiera encore plus ».
    - Portée ajoutée = points × `POINT` × (rotation du moment ÷ rotation d'un lancer normal à fond de CETTE toupie). Linéaire.
    - Donc 100 % après un lancer normal à fond, 50 % à mi-rotation, 125 % après un PARFAIT (il donne +25 % de rotation) ; moins de 100 % après un lancer mou.
    - C'est un pourcentage, pas un nombre de tours : ajouter des points de Rotation ne déploie pas plus (lecture de « je ne veux pas que ça soit une stat par rapport à la vitesse », dite à Louis). L'Endurance, elle, garde les lames ouvertes plus longtemps.
    - **Parfait** : à compter dans l'équilibrage (part réelle de lancers parfaits, avec et sans Précision). Louis demande de « voir si on ne doit pas réduire un petit peu le parfait » : mesurer, puis lui proposer un chiffre AVANT de toucher au +25 %.
  - **Équilibrage** : par la portée par point (table `POINT`) seulement : le prix d'un achat est le même pour toutes les stats (règle des points fixes, 15/12). À points égaux, aussi forte que les autres stats. Comparer surtout au Diamètre et à Lames + Rotation.
  - **Mécanique** : lames sur pivots, ouvertes par la force centrifuge, refermées par un ressort ; réparties tout autour, donc plus de défaut d'Équilibre obligatoire.
  - **Différence avec la stat Lames** : Lames = plus de dégâts au contact ; Lames déployables = toucher plus loin tant que ça tourne vite.
  - **Risque** : trop fort avec beaucoup de Rotation : à mesurer avant de publier. Ce qu'on voit doit être la vraie portée.
- **Le joueur voit** : une boule tourne autour de la toupie au bout d'une chaîne et cogne ce qui passe à côté.
- **Règle** : portée de la boule = 4 cm × (rotation du moment ÷ rotation au lancer). Elle donne une part du coup normal de la toupie
  (la part vient des points), une fois par cible toutes les 0,5 s. Chaque coup de boule coûte à la toupie la même part du coût d'un contact normal.
- **Gobelins** : touche ceux que la toupie frôle. **Duel** : touche l'adversaire un peu avant le contact ; il perd de la rotation comme
  pour tout coup (Inertie et Blocage comptent), jamais de vitesse de déplacement : ce n'est pas un frein.
- **Pièce** : une « Couronne fléau ». La force centrifuge tend la chaîne : la portée suit vraiment la rotation. Malus logique : Équilibre (masse d'un seul côté).
- **Différence** : le Diamètre grossit la toupie en permanence, donc elle est aussi plus facile à toucher ; ici la portée fond avec la rotation.
- **Risque** : trop fort avec beaucoup de Rotation ; plus de gobelins tués = plus d'argent. Régler la part, pas la portée. La Couronne à chaîne
  existe déjà : il faut une forme bien différente. **Travail : moyen.**

### Ricochet
- **DÉCISION DE LOUIS (27/12) : OUI, sous le nom « Amplification »** (il propose « chargement ou amplification ») : « à chaque fois qu'elle touche un bord du terrain, elle prend un boost de dégâts pour son prochain coup ». Attention demandée par Louis : une toupie avec beaucoup d'Élan, peu de perte de vitesse et des bords rebondissants touche beaucoup de murs ; l'équilibrer sur ce cas-là.
- **Le joueur voit** : la toupie tape le bord, s'allume, et son coup suivant est plus gros.
- **Règle** : après un choc contre un mur, le prochain coup donné dans les 2 s est augmenté de X % (X vient des points). Un seul coup, sans cumul.
- **Gobelins** : le 1er gobelin après le mur prend plus. **Duel** : pareil sur l'adversaire ; viser le mur d'abord devient un vrai choix.
- **Pièce** : une « Base à butoirs », avec des blocs de caoutchouc écrasés par le mur qui se détendent au choc suivant. Malus : Glisse.
- **Différence** : le Rebond fait perdre moins au mur ; le Ricochet n'économise rien, il fait frapper plus fort après.
- **Risque** : trop fort avec les Bords rebondissants, peut-être inutile dans la Cuve (à mesurer sur chaque terrain). **Travail : petit.**

### Quilles
- **REFUSÉ PAR LOUIS (27/12)** : le Poids projette déjà l'adversaire, et certaines toupies légères VEULENT être projetées (elles gagnent de la vitesse, donc plus de laser, etc.). Ne pas punir le fait d'être projeté. Ne plus proposer.
- **Le joueur voit** : le gobelin tué s'envole et renverse ceux qui sont derrière.
- **Règle** : un gobelin tué part dans le sens du coup, sur 15 cm au plus ; le premier gobelin touché perd X % de la vie maximale du mort. Un
  gobelin tué ainsi ne repart pas : pas de réaction en chaîne.
- **Gobelins** : très utile quand ils sont groupés. **Duel** : un adversaire projeté dans un mur par ton coup y perd X % de rotation en plus
  que la perte normale du mur.
- **Pièce** : une « Couronne à palettes » inclinées, qui pousse au lieu de couper. Malus : Lames.
- **Différence** : le Poids repousse déjà les gobelins, mais ceux-ci ne se blessent pas entre eux.
- **Risque** : c'est l'idée la plus risquée pour **l'argent** (plus de tués, plus de Combo). Utilité faible en duel. **Travail : moyen.**

### Aiguisage
- **Le joueur voit** : des étincelles, puis des lames de plus en plus brillantes au fil du lancer.
- **Règle** : +X % de dégâts par seconde passée à tourner, avec un arrêt à 20 s. Remis à zéro à chaque lancer.
- **Gobelins** : aide à finir les derniers. **Duel** : dangereuse si le combat dure, faible au début ; il faut la battre vite.
- **Pièce** : une « Base à meule » : une pierre retenue par le frottement aiguise la couronne qui tourne. Malus : Perte de vitesse (la pierre frotte).
- **Différence** : les Lames donnent le même bonus du début à la fin ; ici il faut survivre pour en profiter.
- **Risque** : trop fort avec les toupies d'endurance ; peut allonger les duels. **Travail : petit.**

## Les 4 nouveaux fonctionnements

### Coup de pouce
- **Le joueur voit** : une fois par lancer, il glisse le doigt (ou la souris) et sa toupie repart dans cette direction. Aujourd'hui, il ne fait plus que regarder après le tir.
- **Règle** : un seul geste par lancer, toupie debout. La direction change ; la vitesse remonte à X % de l'élan de départ si elle est plus
  basse. La rotation ne change pas.
- **Gobelins** : sauve un lancer raté, vise un groupe. **Duel** : non au début, car les duels en ligne sont prévus sans aucune action pendant le combat (`docs/DUEL-REJOUE.md`).
- **Table POINT** : X = une valeur de base + une nouvelle stat « Poussée ». **Pièce** : un « Engrenage à rappel », un deuxième cran qui libère un reste d'énergie.
- **Différence** : l'Élan agit seulement au départ, l'Agressivité dirige toute seule ; ici, c'est le joueur qui décide.
- **Risque** : plus de gobelins tués pour tout le monde, donc argent à remesurer ; les bots doivent savoir s'en servir. **Travail : moyen.**

### Plateau surprise
- **Le joueur voit** : à chaque étape, un élément se pose sur le plateau, annoncé dès la boutique : champignon qui renvoie, plaque tournante ou tremplin.
- **Règle** : un seul élément par étape, tiré au sort, **le même pour tous**, gobelins et duel. Le champignon renvoie comme un bord ; la plaque dévie ; le tremplin fait passer au-dessus des gobelins.
- **Gobelins et duel** : on adapte ses achats (Rebond, Glisse, Poids) à ce qui arrive.
- **Table POINT** : l'élément n'a pas de puissance cachée, ses effets passent par les stats existantes de la toupie. **Pièce** : aucune, c'est le plateau.
- **Différence** : les terrains actuels appartiennent à un joueur et ne servent qu'en duel.
- **Risque** : peut avantager une stat par hasard ; à combiner avec les terrains de duel. **Travail : gros** (modèles, physique, bots).

### Chef des gobelins
- **Le joueur voit** : au dernier lancer de l'étape, un grand gobelin à trois plaques d'armure, qui tombent une par une.
- **Règle** : il remplace plusieurs gobelins, avec autant de vie et d'argent qu'eux au total. Un coup casse au plus une plaque. Le battre donne une relance gratuite en boutique, **pas d'argent en plus**.
- **Gobelins** : un moment fort par étape. **Duel** : seulement la relance, donc un meilleur choix avant le combat.
- **Table POINT** : aucun effet nouveau sur la toupie, toutes les stats de dégâts comptent. **Pièce** : aucune.
- **Différence** : le blindé a une armure permanente ; ici elle se casse.
- **Risque** : injuste pour les petites toupies ; moins de gobelins = moins de Combo. **Travail : gros** (modèle, animations ; crédits Meshy possibles, avec l'accord de Louis).

### Relais
- **Le joueur voit** : deux de ses propres toupies se touchent, un éclair vert, et la plus fatiguée repart.
- **Règle** : une fois par lancer, au premier contact, la plus rapide donne X % de sa rotation à l'autre, sans jamais passer elle-même sous la moyenne des deux. Rien n'est créé.
- **Gobelins et duel** : garde deux toupies debout plus longtemps. Rien n'est pris à l'adversaire.
- **Table POINT** : X = nouvelle stat « Relais ». **Pièce** : une « Couronne d'engrenage », dont les dents entraînent celles de la toupie sœur. Malus : Rebond.
- **Différence** : aujourd'hui, ses propres toupies se bousculent sans autre effet.
- **Risque** : inutile sans Multi-lancer, déjà puissant et cher. C'est pourquoi l'idée est dernière. **Travail : petit.**

## Refus de Louis respectés
Aucun frein ni vol d'élan à l'adversaire, pas de Jackpot, Tourbillon inchangé, aucune idée qui verse de l'argent directement, aucune pièce
réservée à l'argent réel, un seul geste du doigt au maximum.
