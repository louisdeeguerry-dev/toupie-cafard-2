# Cafards tués par lancer en vraie physique (Équilibreur, 20/12, étape 1)

Banc : `../toupie-cafard-2-etudes/2026-12-20-nid-physique/nid-onglet.js` (onglet localhost:8123). 100 lancers par étape et par profil, soit 3 000 au total.
80 % de lancers parfaits (puissance 1,25), 20 % ratés (0,4 à 0,9). Toupie de départ, vie des cafards et espèces du jeu.

**Rythme :** 4 points par étape. C'est mesuré : les bots ont 2,9 / 7 / 11 / 17 / 22 / 27 / 32 / 35 / 39 points aux étapes 1 à 9.
Les points sont répartis à parts égales sur les 26 stats achetables (sans Multi). Deux variantes donnent en plus 25 % ou 50 % des points au Nid.

| Étape | Uniforme : bureau / tués ± écart | Séries (moy. / max) | Bots | Nid 25 % : bureau / tués | Bots | Nid 50 % : bureau / tués | Séries (moy. / max) | Bots |
|---|---|---|---|---|---|---|---|---|
| 1 | 10 / 4,75 ± 1,4 | 1,33 / 6 | 3,78 | 11 / 4,94 | 3,85 | 12 / 5,66 | 1,45 / 7 | 3,89 |
| 2 | 10 / 4,91 ± 1,3 | 1,35 / 6 | 3,55 | 12 / 5,26 | 3,69 | 14 / 6,15 | 1,52 / 7 | 3,76 |
| 3 | 10 / 4,96 ± 1,5 | 1,37 / 5 | 3,32 | 13 / 6,08 | 3,49 | 16 / 6,11 | 1,51 / 7 | 3,61 |
| 4 | 11 / 4,94 ± 1,5 | 1,36 / 5 | 3,13 | 14 / 5,57 | 3,19 | 18 / 6,48 | 1,46 / 6 | 3,34 |
| 5 | 11 / 3,93 ± 1,6 | 1,19 / 4 | 2,90 | 16 / 5,51 | 3,09 | 20 / 5,78 | 1,33 / 5 | 3,13 |
| 6 | 11 / 3,21 ± 1,4 | 1,21 / 5 | 2,71 | 17 / 3,73 | 2,91 | 22 / 4,90 | 1,42 / 5 | 2,95 |
| 7 | 11 / 3,46 ± 1,4 | 1,24 / 4 | 2,50 | 18 / 4,06 | 2,72 | 25 / 5,23 | 1,48 / 6 | 2,87 |
| 8 | 11 / 3,15 ± 1,7 | 1,25 / 5 | 2,32 | 19 / 4,40 | 2,56 | 27 / 5,35 | 1,48 / 6 | 2,66 |
| 9 | 11 / 3,48 ± 1,3 | 1,19 / 3 | 2,16 | 20 / 4,53 | 2,42 | 29 / 5,62 | 1,57 / 7 | 2,50 |
| 10 | 12 / 3,89 ± 1,6 | 1,29 / 5 | 2,26 | 21 / 5,12 | 2,44 | 31 / 5,47 | 1,52 / 7 | 2,57 |

Séries de Combo : des morts espacées de moins que la fenêtre de Combo de la toupie (1,0 à 1,3 s).

## Constats
- **La vraie physique tue 3 à 6,5 cafards par lancer, jamais 15.** Même avec 31 cafards sur le bureau, on reste à 5,5. Le Nid ajoute environ +1,5 tué à l'étape 10 pour +19 cafards.
- **Les séries de Combo sont courtes :** 1,2 à 1,6 cafard en moyenne, 7 au plus. Le Combo ne trouve presque jamais de longue chaîne.
- **Le modèle des bots sous-estime les tués :** −20 à −30 % au début, −40 à −55 % à partir de l'étape 6. Il fait aussi trop peu réagir le Nid (+0,3 tué contre +1,6 en physique à l'étape 10).
- Lancer parfait ou raté : écart faible (environ 0,3 tué).
- Toupie de base, sans pièces achetées ; Combo calculé avec la vraie règle du jeu (match.js) : non vérifié dans une vraie partie complète.

## Étape 2 — Combo, Prime et Trèfle avec les morts réelles
L'argent est recalculé sur les instants de mort mesurés, avec la vraie règle de match.js : chaîne remise à zéro au-delà de la fenêtre, `multCombo` dégressif au-delà de ×2, dorés et Prime multipliés. Les points de Combo allongent aussi la fenêtre : les chaînes sont refaites pour chaque réglage.
Le tableau donne le multiplicateur de l'argent par lancer par rapport au profil sans ces points.

| Profil (tués par lancer) | 💰 par lancer | +6 Combo | +6 Prime | +6 Trèfle | +12 Combo | +12 Prime / Trèfle | +12 mélange |
|---|---|---|---|---|---|---|---|
| Uniforme é5 (3,9), petit Nid | 21 | ×1,13 | ×1,20 | ×1,20 | ×1,37 | ×1,40 | ×1,38 |
| Uniforme é10 (3,9), petit Nid | 32 | ×1,21 | ×1,20 | ×1,20 | ×1,49 | ×1,39 | ×1,43 |
| Nid 50 % é5 (5,8), 20 cafards | 31 | ×1,21 | ×1,20 | ×1,20 | ×1,64 | ×1,41 | ×1,44 |
| Nid 50 % é10 (5,5), 31 cafards | 46 | ×1,35 | ×1,20 | ×1,20 | ×1,87 | ×1,40 | ×1,57 |

**Verdict : le Combo n'est pas trop faible.** À +6 points, il vaut autant que la Prime et le Trèfle (un peu moins au début avec un petit Nid, plus avec un Nid rempli). Au-delà, il les dépasse : sa fenêtre s'allonge et les chaînes aussi. C'est exactement ce que décrit Louis. **Aucun changement de POINT.**
Garde-fou : avec un petit Nid, +12 points d'argent donnent ×1,38 à ×1,49, soit 32 → 48 💰 par lancer à l'étape 10. L'argent ne s'emballe pas.
Mon verdict « moitié moins » venait du **modèle des bots** : il compte peu de morts, et son Combo linéaire (`COMBO_CAFARDS`, avec la fenêtre plafonnée à 1 s) n'a pas la règle des chaînes. Les tournois sous-estiment donc le Combo et le Nid. Recaler `jouerLancerBot` sur ces mesures relève du modèle des bots, pas de la table POINT : à décider.

## Étape 3 — Le Nid est-il trop bon marché ? (200 lancers par case, profil uniforme)
| Étape | Sans Nid en plus | +3 Nid | +6 Nid | +12 Nid | +3 / +6 / +12 Prime |
|---|---|---|---|---|---|
| 5 | 11 cafards, 4,04 tués, 22 💰 | 14 caf, 4,92 tués, **×1,26** | 17 caf, 5,58 tués, **×1,38** | 23 caf, 6,64 tués, **×1,73** | ×1,10 / ×1,20 / ×1,40 |
| 10 | 12 cafards, 3,52 tués, 29 💰 | 15 caf, 4,42 tués, **×1,26** | 18 caf, 4,99 tués, **×1,47** | 24 caf, 5,79 tués, **×1,75** | ×1,10 / ×1,20 / ×1,39 |

**Oui :** un point de Nid coûte le même prix qu'un point de Prime (`PRIX_POINT`, prix qui monte avec le nombre d'achats de la stat), mais il rapporte **2 à 2,6 fois plus d'argent** sur les premiers points (×1,26 contre ×1,10). Il reste nettement devant à 12 points. Il nourrit aussi le Combo : plus de morts, donc des chaînes plus longues.

**Propositions, rien n'est appliqué :**
1. **Par la table POINT (règle 5 bis) :** POINT.nid 1 → 0,4 (1 achat = 0,4 cafard ; +3 points ≈ +1,2 cafard ≈ ×1,10 comme la Prime). Défaut : la capacité est arrondie (`Math.round(s.nid)`), donc le bureau gagne 1 cafard tous les 2 à 3 achats (paliers visibles).
2. **Par le prix (ce que dit Louis, « pas assez cher ») :** prix du Nid ×2 à ×2,5 (mécanisme `PRIX_STAT` déjà présent, éteint). Défaut : contraire au principe « on règle le point, pas le prix ».
Dans les deux cas, il faut d'abord recaler le modèle des bots (morts et effet du Nid). Sinon les tournois, qui voient déjà le Nid faible (+0,18 à +0,26 place pour 3 points), le jugeraient encore plus faible.

## Étape A (20/12, après le retrait du Flair, commit 0f6ea39) — les mesures ci-dessus, faites AVEC le Flair, ne valent plus
Mêmes conditions : 3 000 lancers (500 par case), 80 % parfaits, +4 points par étape.

| Profil, étape | Bureau | Tués avec Flair | **Tués sans Flair** | Séries (moy. / max) sans | 💰 par lancer sans | +6 Combo / Prime / Trèfle | +12 Combo / Prime / Trèfle |
|---|---|---|---|---|---|---|---|
| Uniforme é1 | 10 | 4,75 | **3,26 ± 1,3** | 1,42 / 6 | 5,1 | ×1,18 / 1,20 / 1,21 | ×1,41 / 1,41 / 1,41 |
| Uniforme é5 | 11 | 3,93 | **2,45 ± 1,3** | 1,29 / 5 | 12,7 | ×1,12 / 1,20 / 1,20 | ×1,29 / 1,40 / 1,40 |
| Uniforme é10 | 12 | 3,89 | **2,68 ± 1,4** | 1,31 / 5 | 21,9 | ×1,16 / 1,19 / 1,20 | ×1,35 / 1,39 / 1,39 |
| Nid 50 % é1 | 12 | 5,66 | **3,60 ± 1,5** | 1,47 / 6 | 5,6 | ×1,20 / 1,20 / 1,21 | ×1,45 / 1,41 / 1,41 |
| Nid 50 % é5 | 20 | 5,78 | **3,60 ± 1,6** | 1,41 / 6 | 18,0 | ×1,18 / 1,20 / 1,20 | ×1,42 / 1,41 / 1,41 |
| Nid 50 % é10 | 31 | 5,47 | **4,49 ± 1,9** | 1,48 / 7 | 36,8 | ×1,26 / 1,20 / 1,20 | ×1,62 / 1,40 / 1,40 |

Sans Flair, on tue environ 30 % de cafards en moins (2,5 à 4,5 par lancer). Les séries de Combo restent courtes (1,3 à 1,5).
**Le Combo reste au niveau de la Prime et du Trèfle :** un peu en dessous avec un petit Nid (×1,12 à ×1,18 contre ×1,20), au-dessus avec un Nid rempli (×1,26, et ×1,62 à +12). Rien n'est changé.

## Étape B (20/12) — POINT.nid 1 → 0,5 (ancien : `__NID_AVANT_20_12`)
Sans Flair, 300 lancers par case : chaque cafard de plus rapporte environ +6,5 % d'argent par lancer. +3 / +6 / +12 points de Prime (×1,10 / ×1,20 / ×1,40) valent donc environ 1,5 / 3 / 6 cafards, d'où **1 point = 0,5 cafard**.
Contrôle avec le code publié, 400 lancers par case (Nid / Prime = multiplicateur de l'argent par lancer) :

| Étape | +3 Nid / Prime | +6 Nid / Prime | +12 Nid / Prime |
|---|---|---|---|
| Avant (POINT.nid 1, sans Flair) é5 | ×1,16 / ×1,10 | ×1,45 / ×1,20 | ×1,77 / ×1,40 |
| Avant é10 | ×1,28 / ×1,10 | ×1,39 / ×1,20 | ×1,77 / ×1,39 |
| **Après (0,5) é5** | ×1,12 / ×1,10 | ×1,20 / ×1,20 | ×1,49 / ×1,40 |
| **Après é10** | ×1,03 / ×1,10 | ×1,30 / ×1,20 | ×1,38 / ×1,39 |

Écart Nid / Prime : −6 % à +9 %. Il vient surtout de l'arrondi de la capacité, qui gagne 1 cafard tous les 2 achats.
Seul `nid` change dans `calculer()`, à 3 points partout. Le budget des pièces est identique ; leur Nid est divisé par 2.

## ⚠️ Correction (20/12 soir) — les étapes 3 et B se trompaient : à prix égal, le Nid était déjà équilibré
J'ai comparé le Nid et la Prime **à points égaux**, alors qu'il fallait les comparer **à prix égal (en achats)**. Une offre de Nid donne 0,5 / 1 / 1,5 point (rare / épique / légendaire, `MULT_NID`, src/data/boutique.js:75) pour le prix de 1 / 2 / 3 achats (ligne 85). **Un achat de Nid vaut 0,5 point**, contre 1 pour la Prime.
- 3 achats de Nid donnent 1,5 cafard, soit environ +10 % d'argent par lancer (1 cafard ≈ +6,5 %) ; 3 achats de Prime donnent ×1,10. **Les deux s'équilibrent.**
- 12 achats de Nid donnent 6 cafards, soit ×1,38 à ×1,42 (contrôle de l'étape B) ; 12 achats de Prime donnent ×1,40.
- POINT.nid 0,5 (80582bb) divisait donc le Nid par 2 à tort, et l'offre rare affichait +0 cafard. **Annulé : POINT.nid revient à 1** (le 0,5 reste derrière `__NID_05_20_12`).

## Étape 3 (20/12 soir) — ce que vaut une pièce aujourd'hui (mesure et propositions, RIEN d'appliqué)
Mesure (`niveauxPiece`, 88 pièces sans Multi, dont 23 avec un bonus d'argent) : une pièce donne en moyenne **0,79 point de bonus au niveau 1 et 2,38 au niveau 5**, et autant de malus (BUDGET_POINTS 0,8 × 1 à 3 selon le niveau).

| | Niveau 1 | Niveau 5 |
|---|---|---|
| En points (inchangé depuis le 15/12) | 0,79 | 2,38 |
| En achats **avant k = 2** (un achat = 0,5 point) | 1,6 | 4,8 |
| En achats **aujourd'hui** (un achat = 1 point) | **0,8** | **2,4** |

En plus, l'effet d'argent des 23 pièces d'argent est divisé par 2 : la division des stats d'argent vient après le budget des pièces. Le Tourbillon (0,07) divise par 2,9 celui des pièces à Tourbillon.
Bilan : depuis 8ac6906, une pièce vaut moitié moins d'achats, et une pièce d'argent environ un quart de ce qu'elle valait.

**Propositions mesurées** (tournoi, 3 000 parties par mode, places) :

| | Parties longues : 1er / dernier | Parties réelles : 1er / dernier | Remarque |
|---|---|---|---|
| Aujourd'hui | Marathonien 2,54 / Orpailleur 7,28 | Increvable 3,28 / Banquier 6,17 | |
| P1 : BUDGET_POINTS 0,8 → 1,6 (1,53 point de bonus au niveau 1 après le rabot des malus) | Marathonien 2,50 / Orpailleur 7,23 | **Increvable 2,77** / **Banquier 6,73** | les pièces retrouvent leur valeur en achats, mais l'écart entre styles grandit |
| P2 : P1 + division des stats d'argent AVANT le budget | **Marathonien 2,31 (43 %)** / Orpailleur 7,32 | **Increvable 2,56 (31 %)** / Banquier 6,65 | les styles défensifs prennent le large |

P1 rend aux pièces leur poids d'avant le 18/12, mais il favorise les builds défensifs (Increvable) et creuse le retard du Banquier. P2 accentue encore cet effet.
Avec l'un ou l'autre, il faudrait ensuite une passe POINT sur les stats défensives (Endurance, Inertie, Vitalité), à valider par Louis. **Non mesuré en vraie physique :** BUDGET_POINTS est fixé au chargement du jeu, il faudrait un interrupteur pour tester dans l'onglet.

**Informations qui manquent sur les fiches des pièces** (ce qui s'affiche aujourd'hui : une ligne d'effet par stat, `modsHtml` / `effet`, ui.js:152) :
1. Aucun repère de valeur : rien ne dit que la pièce vaut environ 0,8 achat au niveau 1 et 2,4 au niveau 5.
2. Des effets arrondis à rien : « ⚖️ tombe sous 25,0 % (au lieu de 25,0 %) », « 🔋 +0,006 %/s ». La ligne s'affiche, mais l'effet est invisible.
3. Pas d'effet concret en jeu avec SA toupie (secondes de rotation, cafards tués, 💰 par lancer), alors que la boutique l'a déjà (`concretAvantApres`).
4. Pas d'aperçu du niveau suivant ni du niveau 5.
5. Nid +0,5 cafard sans l'explication « +1 cafard un lancer sur deux », que donne pourtant la boutique.
6. Pouvoirs (ex. Âme cyclone « aspire jusqu'à 5,4 cm ») : pas ce que cela change contre les cafards.
Le code d'affichage relève du Développeur.
