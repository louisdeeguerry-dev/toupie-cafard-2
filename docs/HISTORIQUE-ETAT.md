# Historique des « Reprise rapide » d'ETAT.md (archivé, ne pas lire au démarrage)


---
## Archivé le 4/12

## ⚡ Reprise rapide (3/12) — à lire en premier dans une nouvelle session
- **Règles de jeu récentes** :
  - toupie IDENTIQUE contre les cafards et en duel (plus aucun réglage propre au duel) ;
  - plus aucun min ni max dans les dégâts ;
  - PV = % au-dessus du seuil ÷ √(nombre de toupies), ×2 dès l'étape 6, égalité 5 PV, 100 PV ;
  - Blocage en % ;
  - lanceur double = toupies entières et lanceur très affaibli ;
  - Tesla et toile : cadence = rotation × déplacement, force = poids.
- **Transparence** : toutes les formules sont générées depuis les vrais réglages (`aideCalculs` dans src/data/aide-stats.js). Toute nouvelle règle doit y être ajoutée.
- **Outils d'équilibrage** : tests/equilibrage/README.md (simulations, matrice des styles, lanceurs, double, Excel, test multijoueur).
- **En cours au 3/12** : rééquilibrage après les deux changements « toupie identique en duel » et « aucun min/max ». Les duels sont plus courts ; les styles d'attaque et d'endurance sont à vérifier avec la matrice et 800 parties.
- **Fait le 3/12** :
  - **écran VS avant chaque duel** (`src/presentation.js`, appelé par `commencerManche` dans match.js, phase `'presentation'`, puis `ui.presentation` dans main.js) :
    - 3,2 s, moitiés feu et acier, toupie, lanceur et pseudo ;
    - rotation au doigt, bouton Passer ;
    - portrait : moitiés en haut et en bas ;
    - désactivable dans les tests avec `__tc2.sansPresentation` ;
  - `#duelHud` : barre de % de chaque camp en duel ;
  - panneau 📊 : infobulle instantanée, valeurs sous les barres, bloc « ⏱️ En direct » et section Adversaire ;
  - menu ⋯ (Reprendre, Paramètres, Quitter) et bouton ⏩ accélérer ;
  - Âme dragon : son propre visuel (forme `dragon` dans topMesh.js, dragon enroulé sur des pièces d'or) ;
  - plus de coup glissant ; l'angle d'impact compte (face à face > même sens) ;
  - le poids en défense ne change que la projection, pas la rotation perdue.
- **Règle du budget des pièces (3/12, Louis)** : chaque pièce fait perdre exactement autant de POINTS qu'elle en fait gagner (points = niveaux × `IMPACT` dans pieces.js).
  - `AJUST_PIECES` n'est plus appliqué (obsolète) : on équilibre uniquement par la valeur en points des stats.
  - Test : `node tests/equilibrage/budget-pieces.mjs` (1,5 million de combinaisons, à relancer après chaque nouvelle pièce).
  - `IMPACT` a été recalé en 2 passes de régression sur 600 parties. Écart-type des places entre pièces : 0,59 → 0,47 → 0,38.
  - Restent hors norme : âme cyclone 3,39 et âme avare 3,52 (trop fortes) ; base noyau 5,32 et pointe foreuse 5,68 (trop faibles).
- **Grande série du 3/12 (après la règle du budget)** :
  - 1000 parties (`sorties/grand3-*.txt`) : pièces de 3,23 à 5,56, écart-type 0,385 ; duels de 9 s en moyenne (31 % durent moins de 5 s) ; 16 étapes par partie ; lanceurs de 4,23 à 5,03 (ressort double détente le plus faible).
  - Matrice des styles (`sorties/matrice-budget.log`) : très déséquilibrée.
    - Styles d'attaque battus et morts en 1 à 3 s : Laser 3 %, Feu 8 %, Rebond 13 %, Critique 14 %, Rapide 16 %, Attaque lourde 19 %.
    - Styles stables dominants : Équilibrée 69 %, Endurance 57 %, Tank 56 %, Blocage 52 %.
    - Les styles de la matrice n'utilisent pas les pièces : c'est la PHYSIQUE DES DUELS qui avantage la stabilité.
  - Les pièces les plus faibles (pointe foreuse, base noyau, base alu, pointe clou) sont aussi des pièces d'attaque : même cause.
  - **Fait le 3/12, même session** : physique des duels.
    - Bug corrigé : les Lames émoussées multipliaient les dégâts jusqu'à ×20 000.
    - Recul et renvoi divisés par 2 ; Feu (0,009) et Laser (0,025) plus forts contre les toupies.
    - `COEF` dans stats.js : Endurance 0,1/niv, Équilibre 0,03/niv, usure de base 8 %/s (avant 12 %).
    - Dégâts par choc `parImpact` 0,08, `coupDoux` 0,06 ; 1,2 💰 par cafard (avant 1,5).
    - `IMPACT` recalé 4 fois.
  - **Bilan (grand7, 800 parties)** :
    - duels de 14,4 s en moyenne (11 % < 5 s, 5 % au chrono) ;
    - pièces de 3,33 à 5,52, écart-type 0,337 ; lanceur double 4,75 ;
    - 3,6 cafards par lancer.
  - **Reste (matrice-final)** : les styles PURS d'endurance et de défense dominent (Endurance 80 %, Lance-toile 76 %, Tank 74 %) ; l'attaque pure est entre 26 et 34 %.
    - Cause : le Tank paie avec des Lames et de l'Élan, qui ne lui servent pas en duel ; l'attaque paie avec de l'Endurance et de l'Équilibre et tombe seule.
    - En partie complète, c'est compensé (pièces de tank faibles contre les cafards).
    - Piste : un vrai triangle Attaque > Endurance > Défense > Attaque (par ex. les dégâts de l'attaquant croissent avec la légèreté de la cible).
- **Fait le 3/12 (fin de session)** :
  - **85 pièces** (16 nouvelles) : chaque stat rare (Feu, Souffle, Tourbillon, Arc, Toile, Laser, Veine, Tirelire, Nid, Vitalité…) est donnée par 2 à 4 pièces. S'y ajoutent la Couronne à roulement et 19 pièces aux malus remélangés : une pièce lourde ne perd plus d'office de l'Élan ou de la Glisse.
  - **Blender** (`env/bin/python outils/blender/ames2.py`, bpy dans `env/`, à réinstaller dans chaque nouvelle session : `python3 -m venv env && env/bin/pip install bpy`) : Âme dragon, gland, phénix, boussole, ruche.
  - **Textures** (topMesh.js) : 512 px, 8 nouvelles matières (écailles, carbone, mailles, gravure, cuivre, cristal, caoutchouc, bois), une matière par pièce (`MOTIF_PIECE`), finition selon la rareté (`finition`).
  - **Atelier** : recherche de pièces par stat (champ 🔎 ou clic sur une barre de stat).
  - **Physique** :
    - pas de triangle de styles (décision de Louis) ; la Glisse n'influe pas sur l'endurance (`frictionRotation` 0) ;
    - projection revenue à 0,008 et 2 % de rotation par contact au bord, comme avant (Louis : trop de projection, toupies trampoline) ;
    - PLUS DE FATIGUE ni de MORT SUBITE (Louis : on ne nerfe pas les toupies) : le temps accélère après 8 s, jusqu'à ×8 ; filet de sécurité à 120 s de jeu ;
    - aucun plancher ni plafond artificiel (Combo, bords, trampoline) ;
    - renvoi du blocage 0,5, Tesla 0,02 contre les toupies, usure de base 6,5 %/s.
  - **Équilibrage jugé au classement** (`tests/equilibrage/places.py`) : 7 passes sur `IMPACT`. Écart-type des places entre pièces : 0,42 avant la 7e passe ; duels de 13,6 s en moyenne (14 % < 5 s).
  - **Âme dragon v3** (critique d'un agent + référence de Louis) : crâne en coin, gueule ouverte, couronne de pics, pattes sur le trésor.
- **4/12** :
  - **toutes les stats sont dégressives** (bonus : 1 + ln(1 + a·L) ; pouvoirs, Vitalité, Veine, Tirelire, Combo, Nid : D(L) = ln(1 + 0,06·L) ÷ 0,06), annoté dans « Explication des stats » ;
  - **identité visuelle** : `SIG` dans topMesh.js, une signature par pièce qui partageait une forme. Plus 4 âmes à forme propre (trèfle, bourse, patte, pot), des effets animés (`userData.pulse`, `balancier`, `ondule`, `bat`), des âmes ×1,3 et des corrections tirées de la critique d'un agent ;
  - **récap « moments forts »** en fin de partie (`partie.forts`) ;
  - **dégâts en PV** ×1,25 avant l'étape 6, ×2,5 ensuite ; 1,5 💰 par cafard ; 8e passe sur `IMPACT`.
  - Vérification (800 parties) : duels de 15,7 s (5 % < 5 s) ; écart-type des places entre pièces 0,43 ; 3,6 cafards par lancer.
    ⚠️ La simulation n'applique pas le multiplicateur d'étape des PV (`MULT_ETAPE` n'est pas utilisé dans tests/monte-carlo.js) : ses 18,4 étapes par partie surestiment la vraie durée. À corriger dans l'outil.
  - Propositions de l'agent game design laissées à la décision de Louis : parties plus courtes (cycle, PV), récompense minimale, série quotidienne, pitié visible, défi de build, pièce du jour.
  - Dégressivité : les malus et les achats sont dégressifs ; les bonus des pièces sont linéaires pour 18 stats (réponse donnée à Louis).
  - Page d'aperçu 3D locale : `_ames.html?t=pièce+pièce,…` (ignorée par git).
- **📌 À FAIRE PLUS TARD (Louis, 4/12)** :
  - Refaire l'**Âme dragon** sur le PC de Louis, avec Blender. La version en ligne est la v3 (« crâne en coin, gueule ouverte… ») ; la v5 a été annulée à sa demande. Retours déjà recueillis : agents critiques (tête trop fine en lame, gueule à ouvrir à 40°, couronne de 5 à 7 pics, cou plus épais) et photo de référence de Louis (buste de dragon : gueule ouverte, couronne de pics, arcades lourdes, cou en S).
  - Refaire le **physique de la Couronne tirelire** (aujourd'hui un simple anneau de céramique rose à fentes) et de la **Pointe pièce d'or** (aujourd'hui un cône beige et une pièce sur la tranche), qui sont provisoires.
- **À vérifier ensuite** :
  - un 3e grand test (`VISER=1 PREC=0.7`, 1000 parties) après les derniers IMPACT et AJUST ;
  - la matrice des styles : avant ces changements, Endurance/Tesla étaient vers 80 % et Feu/Rapide vers 10 %.
- **Chantiers ouverts** :
  - duel JcJ pré-calculé puis rejoué (docs/DUEL-REJOUE.md) ;
  - cause exacte du NaN avec le fantôme en multijoueur (`globalThis.__nanInfo`) ;
  - vérifier les pièces de toupie après la refonte Élan/Puissance ;
  - simulation à 2 toupies réelles pour l'engrenage double.

---
## Archivé le 17/12 (rangement : sections du 4/12 au 11/12 sorties d'ETAT.md)

## 🆕 11/12 — Danse des toupies seulement à basse vitesse
- Louis : « à bonne vitesse, avec son inertie, une toupie ne danse pas ; c'est quand elle n'a plus trop de vitesse qu'elle se met à danser ». `src/physics.js` : dérive (`CHOC.danseSeuil`) 20 % → **10 %** de la marge avant la chute (≈ 40 % → 33 % de rotation pour un seuil de 25 %), un peu plus forte au bout (`danseForce` 1,5) ; inclinaison affichée : 0 tant qu'il reste plus de 20 % de marge (`penchSeuil`), puis au carré jusqu'au même maximum qu'avant (avant : elle penchait dès le lancer). Mesuré en jeu : droite jusqu'à 38 % de rotation, 4-6° dans les 2-3 dernières secondes. Le Monte-Carlo n'a pas été refait (la dérive est plus courte : un peu moins de contacts en fin de duel).
- Blender (demande « ouvre Blender et fais ce qu'on avait dit ») : déjà fait le 10/12 au soir (commit bfaa586, section ci-dessous).

## ✅ 16/12 — Grande phase d'équilibrage (Louis) — rapport : docs/EQUILIBRAGE-16-12.md
- **Modèle de duel des bots recalé sur la vraie physique** (`forceDuel` : 15 grandeurs dont les pouvoirs, `POIDS_DUEL`, 78 mesures, `tests/equilibrage/caler-duel.mjs`). L'ancien ignorait les pouvoirs et sous-estimait Endurance / Inertie (tous les tournois d'avant étaient faussés côté duels).
- **Pouvoirs proportionnels aux points** (plus de base offerte dès 0,01 point ; `REF_POUVOIR` dans src/stats.js, même effet qu'avant au niveau 3 d'une pièce typique).
- **Table POINT** des stats de duel réglée automatiquement (`regler-point.mjs`) : souffle 0,27→0,0406, laser 0,78→0,224, endurance 0,28→0,137, inertie 0,15→0,0905, arc, feu, toile, équilibre, blocage, rebond. Budget ✅.
- Engrenage double Rotation −2,8 → −3,2. Augmentes réglées automatiquement (`reglage-augmentes.mjs`, 16 500 parties/tour) : Argent 4,24-4,53, Or 4,23-4,59, Prisme 3,88-4,82.
- Physique : Increvable 95 % → meilleur 71 % de duels gagnés ; écart-type 27 → 16. **Reste** : stratégies d'argent faibles (Banquier 6,43) → valider la phase cafards du modèle contre la physique.
- **UI (Louis : moins d'infos)** : intérêts dans une bulle au survol / toucher de l'argent ; cartes sans « commune » ni « lot de points » ni « il manque » ; notes d'augmentes en icônes ; « Prochain » court ; bandeau de lancer sans « N cafards sur le bureau ».
- Doc des augmentes : `node outils/doc-augmentes.mjs` (données : tests/equilibrage/donnees/).

## ✅ 15/12 — +24 augmentes plus variées (Louis) → 70 en tout (24 Argent, 23 Or, 23 Prisme)
- Nouveaux effets dans `src/augmentes.js` (joueur ET bots) : `parCafard`, `regen`, `revanche` (armée par une défaite), `loterie`, `mise` (prochain duel), `croissance` (points après chaque duel), `croissant` (revenu qui grandit), `retard` (Outsider), `plafond` (dégâts max d'un duel perdu), mission `achats` ; compromis en points (bonus + malus). En multijoueur, l'argent des duels des bots de l'hôte compte aussi maintenant.
- Tournoi 3 500 parties : Argent 4,06-4,65, Or 3,96-4,64, Prisme 3,72 (Phénix, rare)-4,97. Détail : docs/AUGMENTES.md.

## ✅ 15/12 — Sursis commune + Phénix le plus rare (Louis)
- **Sursis** passe en 🥈 Argent : le prochain duel perdu ne coûte aucun PV, mais le duel perdu d'après coûte double (fx `esquive: [0, 2]`) ; place 4,40 (pile dans la moyenne).
- **Phénix** (5 PV) reste en 💎 Prisme avec `poids` 0,2 : proposé 5 fois moins que les autres Prismes (tirage pondéré dans `offresAugmente`) ; place 3,91.

## ✅ 15/12 — Phénix 10 → 5 PV (Louis) : tournoi 2 500 parties, Phénix 3,69 → 3,82, Sursis 3,60 (le duel de plus compte plus que les PV rendus).

## ✅ 15/12 — AUGMENTES (Louis : « comme dans TFT ») — docs/AUGMENTES.md
- Avant les duels 1, 2 et 3 : choix d'1 augmente sur 3, **même rareté pour tous** (scénario de partie : 27 suites Argent/Or/Prisme, lettres A → Ω, tirées 50/35/15 %), 1 relance gratuite, 20 s (le temps de boutique attend). 46 augmentes (15 Argent, 15 Or, 16 Prisme) : argent, missions (dont « 100 💰 → +90 💰 », l'exemple de Louis), stats en points, PV, boutique, Sursis (l'idée de Louis : annule les dégâts d'un duel qui ferait tomber à 0), Phénix, Insecticide (cafards seulement), Jumelle…
- Code : données `src/data/augmentes.js`, moteur commun joueur / bots / tournoi `src/augmentes.js` ; branché dans match.js (solo, amis), multi.js (l'hôte tire le scénario, envoie/reçoit l'état des augmentes avec « pret » / « classement »), bots.js, physics.js (frapperCafard), ui.js (écran de choix dans le bilan, mes augmentes dans la boutique), i18n EN.
- Mesure du moment : joueurs en vie aux duels 1-9 = 8 · 8 · 7,3 · 6,1 · 4,9 · 3,7 · 2,3 · 0,8 · 0,1 → 3 augmentes aux duels 1-3. Tournoi (`AUG=0` pour couper) : Argent 4,16-4,56, Or 4,16-4,60, Prisme 3,44-4,98 ; **Sursis et Phénix encore trop forts**. Forges retirées (inutiles avec les points fixes) → Polissage.
- Pas encore testé en VRAIE partie jouée (le volet navigateur était caché) : écran testé en direct (choix, relance, boutique, PC + téléphone), effets testés un par un. Aussi corrigé : `partie.nbDuels` remis à 0 à chaque partie.

## ✅ 15/12 — Hydre (Engrenage double) rééquilibrée (Louis : « oui, l'Hydre »)
- **Cause n° 1 = le modèle rapide des duels de bots** (`forceDuel`, bots.js — sert AUSSI aux duels bot contre bot dans le vrai jeu) : 2 toupies = force × 0,7 × 2 = ×1,4, ce qui donnait 2 à 11 % de victoires à la double contre la même toupie simple. Vraie physique (navigateur, builds au hasard niveau 3, égalités exclues) : 37-44 % (sans / avec achats) ; 2 toupies pleines contre 1 : 95-97 %. → `DUEL_MULTI = 2,1` par toupie en plus (le plus proche des deux cas). Hydre 7,31 → 6,08.
- **Cause n° 2 = malus un peu trop lourds** : Engrenage double Rotation −3,15 → **−2,8** (Élan −4,25 inchangé). Essais : −2,6 → 3,80 ; −2,2 → 2,36 (trop forte). Vraie physique avec −2,8 : la double gagne 52 % (sans achats) / 56 % (avec achats) de ses duels contre la même toupie simple.
- Tournoi 1 000 parties : Orpailleur 3,84 · Assaut 4,03 · Forteresse 4,08 · Ferme 4,26 · Bolide 4,56 · Marathonien 4,59 · **Hydre 4,63** · Increvable 4,80 · Artilleur 4,84 · Banquier 5,37 (un peu faible, à surveiller). Test du budget ✅.

## ✅ 15/12 — Table POINT ajustée : Inertie 0,23 → 0,15 (Louis : « équilibrer Forteresse et Banquier »)
- Tournoi 1 000 parties (reel) : Orpailleur 3,52 · Forteresse 3,74 (avant 3,35) · Assaut 3,89 · Ferme 3,90 · Bolide 4,25 · Marathonien 4,36 · Increvable 4,46 · Artilleur 4,63 · Banquier 4,95 (avant 5,33) · Hydre 7,31 (cassée depuis avant, à traiter à part).
- Nouveau : `POINT='{"stat":valeur}'` pour essayer une table dans le tournoi sans modifier le jeu (crochet de test `globalThis.__POINT`, comme `__PENTE_GLOBALE`).

## ✅ 15/12 — POINTS FIXES (Louis : « passe aux points fixes, comme je l'avais dit au départ ») — docs/POINTS-FIXES.md
- **Un seul référentiel : le point.** 1 point de Poids = 1 g ; chaque stat a un effet FIXE par point : table `POINT` (src/data/pieces.js, en niveaux d'effet des formules). Conversion à UN seul endroit : `calculer()` (src/stats.js) ; pièces, achats, affichage, bots : tout est en points.
- **Pièces** : exactement autant de points en + qu'en − : `BUDGET_POINTS` 0,8 au niveau 1 (2,4 au niveau 5) ; recettes converties en points (proportions de valeur gardées). Exceptions voulues par Louis : Engrenage double (fixe), Nid au demi-cafard, rabot 1 % (la pièce rabotée perd autant de bonus).
- **Boutique** : 1 achat commun = `POINTS_ACHAT` 0,5 point, MÊME prix pour toutes les stats (`PRIX_POINT` : 4, 7, 11, 16…) ; Nid = ses points au prix d'autant d'achats ; Multi à part. `PRIX_VALEUR`, `REGLES`, `VALEUR_STATS`, `IMPACT` gardés pour l'historique, plus utilisés.
- **Équilibrer = changer une valeur de `POINT`** (ce que vaut 1 point d'une stat), jamais une règle. Table de départ : valeurs mesurées du 11/12 (1 point ≈ autant qu'1 g de Poids).
- Tests : `budget-pieces.mjs` ✅ (8,5 M combinaisons, bilan 0, ≥ 1 % partout). Tournoi 400 parties (reel) avant → après : places 3,43-4,86 → 3,35-5,33 ; Forteresse plus forte (3,35, 29 % de top 1), Banquier plus faible (5,33) ; Hydre déjà cassée avant (7,1 → 7,3).
- Aide du jeu (formules, Lames, Glisse, Rebond, Trèfle, Arc, Toile, intro de l'atelier) en points ; traduction anglaise des phrases changées.

## ✅ 15/12 — Corrections de l'audit faites (Louis : « oui, corrige »)
- Chance 🎲 : plus de plafond à 25 niveaux ni de plancher à 15 % (`poidsRaretes`, `chanceMythique`, src/config.js). Valeurs IDENTIQUES jusqu'à 14 niveaux ; au-delà, la part d'offres communes continue de baisser jusqu'à 0 vers 17 niveaux (probabilité : au-delà de 100 % = toujours). `VALEUR_STATS.veine` avait été mesurée avec le plafond (effet seulement au-delà de 14 niveaux).
- Bureau : au moins 1 cafard (Nid ≥ −9) au lieu de 4 (`capacite()`, src/match.js, et tests/monte-carlo.js).
- Textes : Lames « +2,85 % par niveau » (calculé depuis PENTE_GLOBALE, aide : ×1,29 à +10, ×1,8 à +28) ; Précision « lancer PARFAIT : +25 % de Rotation et d'Élan » (+ traduction anglaise) ; commentaire obsolète des achats dégressifs corrigé.
- ⚠️ Le 11/12 à 22:31, 5 fichiers (bots, config, aide-stats, match, stats) avaient été remplis de zéros sur le PC (écriture coupée) : restaurés depuis git le 15/12, rien de publié n'était abîmé.
- Reste en attente de Louis : choix « valeur mesurée » ou « points fixes » (partie 4 du PDF), pistes JcJ (partie 5).

## 🔎 11/12 — Audit des calculs (docs/AUDIT-CALCULS-11-12.pdf)
- Formules validées intactes (linéaires, dégâts en tr/min, usure linéaire, pas de fatigue ni de mort subite).
- **Écarts trouvés, NON corrigés (attendre son feu vert)** : Chance 🎲 plafonnée à 25 niveaux + plancher 0,15 des raretés (`poidsRaretes`, `chanceMythique` dans src/config.js, depuis le 26/11) ; minimum de 4 cafards (`capacite()`, src/match.js) alors que le Nid descend à −9 ; textes faux : Lames « +5 %/niveau » (réel +2,85 % par niveau de pièce) et Précision « +8 % » (réel +25 %, `BONUS_PARFAIT`).
- **Question posée à Louis** : garder le budget des pièces en VALEUR mesurée (places, `VALEUR_STATS`) ou passer à SES points fixes (1 point = un effet fixe par stat, même nombre de points en + et en − par pièce, même prix par point) — recommandation : points fixes, avec une table de conversion remplie depuis les mesures actuelles.
- Piste JcJ : journal de partie anonyme (Supabase/Firebase), puis adversaires « fantômes » (toupies réelles des joueurs), saisons et seuils (> 55 % de top 4 = trop fort).
- Session locale « PC de Louis ↔ téléphone » (Remote Control) : Louis pilote ce PC (Blender compris) depuis l'appli Claude de son téléphone.

## ✅ 10/12 (soir, PC de Louis) — Blender : les 9 pièces spécialisées + le ressort spirale refaits
- Script : `outils/blender/pieces5.py` (Blender 5.3 en ligne de commande : `blender -b -P outils/blender/pieces5.py -- [fonctions]`, sans argument = les 10). Un .glb par id dans `assets/modeles/`, branchés par id dans `MODELES_DISPO` (src/topMesh.js). Forme = stat (règle 5) :
  - `couronne-amulettes` (Veine) : jonc torsadé + 6 grosses breloques porte-bonheur (trèfle, fer à cheval, œil nazar, cœur, sapèque, dé) ;
  - `couronne-rempart` (Blocage) : rempart de 16 plaques rivetées, merlons réguliers, écussons dorés, corniche ;
  - `couronne-cerceau` (Diamètre) : grand cerceau tenu par 16 rayons tendus en cône (tendeurs dorés) ;
  - `pointe-pivot` (Combo) : cardan à 2 anneaux orthogonaux autour d'une rotule, flèche courbe « vire sec » sur la platine ;
  - `pointe-rubis` (Endurance) : gros rubis taillé serti de 4 griffes, rubis percé d'horlogerie, côtes de Genève ;
  - `pointe-chercheuse` (Agressivité) : torpille à bec d'aigle, 4 ailettes, lentille chercheuse lumineuse ;
  - `ame-pepite` (Chance) : pépite d'or anguleuse, prismes de quartz, grains d'or ;
  - `ame-enclume` (Poids) : enclume classique (bigorne, taille pincée), marteau couché, fer chauffé au rouge ;
  - `ame-araignee` (Toile) : araignée mécanique sur sa toile (12 rayons + spirale), pattes posées sur la toile.
- 3 passes (v1 → critique → v2 → agent critique noté sur 10 → v3 sur les plus faibles : chercheuse, pivot, enclume, amulettes, pépite, rempart, cerceau, rubis, araignée, ressort).
- **Ressort spirale** : nouveau look = ressort en VOLUTE (ruban d'acier enroulé en cône, 6 spires qui rentrent les unes dans les autres, coupelle dorée côté butée, queue recourbée côté pied), logé dans la place libre du manche (z 34-74 mm, rayon intérieur ≥ 7,3 mm, au-dessus des voyants et du pignon du pied). **Vérifié sans AUCUNE collision** avec les 7 engrenages, au repos et ressort comprimé : `tests/ressort-collisions.html` (chaque sommet du ressort testé contre toutes les autres pièces du lanceur ; `?ressort=id1,id2` pour d'autres ressorts — l'ancien `ressort-standard` traverse le boîtier au repos, c'est son look d'origine).
- Repli sans modèle (src/lanceurMesh.js) : même volute en ruban procédural (`ruban(..., { avance, depart })`).

## 🆕 10/12 (suite) — Bots : la Ferme joue vraiment l'argent
- **Modèle des lancers de bots** (`jouerLancerBot`, bots.js), calé sur le test réel de Louis : le plafond de cafards écrasés suit maintenant la densité du bureau (√(capacité/10), Nid), l'aspiration du Tourbillon (1 + 0,5 √(tornade/0,15)), le Second souffle (+souffle, max +30 %) et la visée (`vise: true` dans la stratégie : ×1,1) ; le Combo compte en SÉRIE (chance d'enchaîner p = 1 − e^(−tués/10 × fenêtre), rang moyen 0,8 (L+1)/2, même formule dégressive que match.js), jamais moins que l'ancien bonus. Toupie sans ces stats : modèle inchangé. Avant, un bot plafonnait à ~3,4-4,4 cafards par lancer quel que soit son Nid, et son Combo valait une série de 2.
- **Moteur** (src/strategies.js) : `phase.max` = { stat: niveaux } au-delà desquels la phase n'achète plus la stat (les premiers paquets se remboursent, les derniers non) ; tests/monte-carlo.js passe aussi les niveaux.
- **Ferme à cafards réécrite** : étapes 1-2 Lames (≤ 3,6) + Nid (≤ 4) + Combo (≤ 3,6) + Tourbillon (≤ 1,8) + Prime (≤ 1,8) ; étapes 3-6 Nid ≤ 6, Combo ≤ 5,4, Tourbillon ≤ 3,6, Prime ≤ 3,6, Second souffle ≤ 1,8, Lames ≤ 7,2 ; puis combat (60 % du surplus) ; vise les cafards ; pièces Ruche (Nid) puis Cyclone (Tourbillon), pointe bille folle puis pivot.
- **Tournoi rapide** (`tournoi-strategies.mjs 600 3 reel`, nouvelles colonnes 💰/lancer et cafards/lancer) : Ferme 22,4 → **29 💰/lancer** (+29 %), 4,1 → 5,0 cafards/lancer, victoires 22 % → 21-23 %, place 3,55 → 3,9 (pas dominante). Essai écarté : pointe pivot (100 % Combo) en 1er choix → 40 💰/lancer mais 30 % de victoires.
- ⚠️ **Mode `jeu`** (parties longues, 25 étapes) : Banquier 1er à 74 % avec ~7 300 💰 d'intérêts : les intérêts de base à 5 % SANS plafond (8/12) se composent. À revoir (plafond, ou taux dégressif) — pas touché ici.

## 🆕 10/12 — Test réel « build argent » de Louis + retouche très légère des prix d'argent
- Test en vraie physique dans le jeu (`__tc2.demarrerTest(0)`, niveaux réglés dans `partie.moi.niveaux`, même lancer droit au centre, puissance 0,95). Build de Louis : Nid +10 (20 cafards), Tourbillon 2, Second souffle 1, Prime 3, Combo 8, + Lames 15 / Puissance 8 pour écraser un cafard d'un coup. 💰 par lancer (hors intérêts) :
  - toupie de base : 7, 6, 6 (étape 1) ; 13, 4 (étape 2) ;
  - dégâts seuls (Lames 15, Puissance 8) : 11, 5, 6 ; 16, 13 ;
  - **build de Louis, Combo 8** : 21 (10 cafards), 19, 45 ; 68, 38, 37 (étape 2) ; 44, 56 (étape 3) → **~48 💰/lancer à l'étape 2, ~145 par étape**, 10 à 16 cafards écrasés sur 20 (la toupie tourne ~10 s), combo max 4 à 10 ;
  - Combo 14 : 42, 41 (étape 1) ; 44, 79, 57 (étape 2) → ~60 💰/lancer.
- Coût en boutique (paquets communs) : partie argent du build ≈ 1 913 💰 (Nid +10 : 876, Combo 8 : 707, Tourbillon 165, Prime 105, Souffle 60) ; Combo 14 seul : 2 673 💰 (prix au carré : les derniers niveaux ne se remboursent jamais dans une partie de ~12 étapes). Les premiers paquets sont très rentables (Combo 13, Nid 9 puis 17, Prime 22).
- Constat : l'argent marche bien quand on JOUE pour (×3 par rapport aux dégâts seuls) ; les bots ne savent pas le faire (src/data/strategies.js : ils n'achètent pas Nid + Combo + Tourbillon ensemble et ne visent pas). À revoir côté stratégies, pas côté prix.
- Retouche (Louis : « très, très légèrement ») : PRIX_VALEUR nid 1,7 → 1,6, combo 0,6 → 0,55, prime 1 → 0,95 ; partie argent du build 1 913 → 1 800 💰. Tournoi rapide (300 parties, reel) : inchangé au bruit près.
- À noter : les intérêts de base sont maintenant 5 % de l'argent gardé SANS plafond (8/12) : avec ce build, +20 💰/manche vers 400 💰 gardés (intérêts composés) — à surveiller avec le thésauriseur.

## 🆕 9/12 — Inertie rétablie, toupies rapides, grande passe d'équilibrage
- Inertie = % de réduction des dégâts reçus de la toupie adverse (l'essai « inverse des Lames » est annulé).
- `CHOC.vitessePropre` 0,8 (physics.js) : chaque toupie frappe surtout avec SA vitesse d'approche (avant, foncer faisait autant mal à soi qu'à l'autre : Élan 0 % de victoires contre la base).
- `tests/equilibrage/grande-passe.sh N1 N2` : MC stratèges + grille → courbes → VALEUR_STATS (pieces.js) → PRIX_VALEUR (boutique.js) → budget, 1er coup → validation. ~1 h 15 pour 2 400 + 800 parties. Log : `tests/equilibrage/sorties/grande-passe.txt`.
- Passe 1 (validation, place moyenne) : Bolide 2,60, Increvable 2,91, Marathonien 3,97, Artilleur 4,01, Assaut 4,10, Banquier 4,68, Hydre 5,00, Ferme 5,32, Orpailleur 5,93, Forteresse 6,48 (avant : 2,59 → 7,13). Duels 15,1 s, 11,3 étapes. Passe 2.
- Passe 2 (1 600 + 800 parties) : Increvable 2,51, Bolide 3,24, Marathonien 3,29, Assaut 4,11, Hydre 4,61, Artilleur 4,70, Banquier 4,83, Ferme 5,44, Forteresse 6,01, Orpailleur 6,25. Duels 15,8 s. Restent faibles : Orpailleur, Forteresse, Ferme (à revoir côté stratégie/pièces : âme fer, pointe foreuse, base écailles, base trésor), pas par les prix.
- Pièces revues (10/12, 800 parties) : Increvable 2,66, Bolide 3,03, Marathonien 3,40, Assaut 3,98, Hydre 4,45, Artilleur 4,59, Banquier 4,87, Forteresse 5,67 (6,01), Ferme 5,81 (5,44), Orpailleur 6,54 (6,25). Les malus déplacés vers l'Élan (stat peu chère) réduisent aussi le budget des gains : Ferme et Orpailleur ne remontent pas. Piste suivante : leurs STRATÉGIES (Orpailleur vise top 6 et garde son argent pour le Multi-lancer ; parties de ~11 étapes trop courtes pour rentabiliser).
- Stratégies Ferme/Orpailleur réécrites (dégâts d'abord, 10/12, 800 parties) : Ferme 5,81 → 5,44 (derniers 23 % → 11 %, victoires 1,7 %), Orpailleur 6,54 → 6,39 (0 victoire, 28 % derniers) ; Banquier 5,42 (bruit ±0,3 entre deux validations). Ils survivent mieux mais ne gagnent jamais : leurs pièces (fer à cheval surtout) manquent de force en duel final.
- Budget commun 0,5 (10/12, 800 parties) : Increvable 1,92 (39 % de victoires), **Marathonien 2,28 (56 %)**, Artilleur 4,09, Assaut 4,61, Forteresse 4,67, Bolide 4,73, Hydre 4,85, Banquier 5,05, Ferme 6,17, Orpailleur 6,62 ; parties plus longues (14,3 étapes, duels 18,5 s). Pièces plus petites → les achats d'Endurance/Inertie dominent. Grande passe n°3 lancée pour recaler valeurs et prix.
- Essais (10/12, 800 parties chacun) : prix ×3,5 (Endurance 2,55, Rotation 2,75, Inertie 3,2, publiés) → Increvable 1,74 (50 %), Marathonien 2,51 ; + K 48 (non publié) → Increvable 1,82 (56 %), Marathonien 3,13, duels 16,3 s. Cause probable : Vitalité sous-évaluée (0,086) → Base cœur +13 niveaux (+15 PV) ; Increvable = Base cœur + Âme phénix. Piste : VALEUR_STATS.vitalite ~0,3.
- Vitalité 0,3 (11/12, 800 parties) : Increvable 2,19 (34 %, contre 50 %), Marathonien 2,63 (42 %), Artilleur 4,38, Foreuse/Forteresse 4,30, Ferme 4,53 (29 % de victoires !), Assaut 4,87, Bolide 4,95, Banquier 5,34, Hydre 5,43, Orpailleur 6,38. Écart-type 0,94 (1,17 avant). Reste : Marathonien/Increvable encore devant, Orpailleur dernier.

## 🆕 Topo pour la session Cloud (8/12) — grande passe d'équilibrage + fin de duel
> **Monte-Carlo en vraie physique SANS Python sur le PC** : la fonction de `tests/monte-carlo.js` est copiée dans `tests/equilibrage/sorties/mc-fn.js` (imports en `/src/...`), lancée en boucle dans 5-6 onglets du navigateur par `mc-boucle.js` (GRILLE + stratégies) ou `mc-boucle-strat.js` (stratégies seules), résultats compacts dans `window.__rows` puis agrégés (`{change:{k:[n,Σplace,Σplace²]}, strat:{k:[n,Σplace,top1,top4,étapes]}}`). ~1 000 parties ≈ 2 h. Ces fichiers sont ignorés par git (sorties/).
- **Mesure** (1 067 parties, 8 bots stratèges, grille de stats, prix du 7/12) : témoin 4,71. Valeur C (places par niveau, forme 4 ln(1+L/4)) : Inertie 0,55, Endurance 0,41, Puissance 0,32, Souffle 0,29, Poids 0,26, Tornade 0,20, Précision 0,16, Feu 0,15 ; tout l'argent (Prime, Tirelire, Veine, Chance, Combo, Nid) ≈ 0 à ce bruit (±0,25 place par point). Stratégies (8 premières seulement, bug de rotation corrigé depuis) : **Marathonien 1,87 (63 % de top 1)**, Artilleur 3,15, Forteresse 3,22, Bolide 3,87, Assaut 5,13, Orpailleur 5,65, Ferme 5,70, Banquier 7,41.
- **Appliqué (Louis : « on change uniquement le prix des améliorations, en valeur les unes par rapport aux autres »)** : `PRIX_VALEUR` (boutique.js, écrit par `tests/equilibrage/prix-depuis-valeurs.mjs courbes.json --ecrire`) = coefficient sur la courbe de prix de chaque stat, (valeur d'un paquet ÷ prix)^0,6, moyenne géométrique 1, borné 0,6-2. Endurance, Inertie, Puissance, Poids ×2 ; Précision ×1,7 ; Souffle ×1,4 ; Nid ×1,2 ; Équilibre ×1,15 ; Feu ×0,95 ; la plupart ×0,85 ; Tornade ×0,8 ; Arc, Toile ×0,7 ; Prime, Combo, Veine ×0,65 ; Blocage, Chance, Tirelire ×0,6. La fréquence des offres garde le prix de BASE (`a.base`).
- **VALEUR_STATS** (pièces) : moyenne géométrique ancienne × nouvelle remise à l'échelle (`melanger-valeurs.mjs`) : une passe ne fait que la moitié du chemin (bruit). `budget-pieces.mjs` OK ; pire 1er coup 235 %.
- **Contrôle après** (135 parties en vraie physique, stratégies seules, 10 stratégies, nouveaux prix + VALEUR_STATS) : Increvable 2,59, **Marathonien 2,96 (43 % de top 1, contre 63 %)**, Bolide 3,56, Hydre 3,67, Artilleur 3,92, Assaut 4,45, Forteresse 5,21, Ferme 5,79, Orpailleur 5,86, **Banquier 7,13**. Mieux mais encore très étalé : les stratégies d'argent restent faibles (≈ 12 étapes par partie, l'argent n'a pas le temps de rapporter). Prochaine passe : itérer `prix-depuis-valeurs.mjs` (EXPO 0,6 → 1) ou revoir les stratégies Banquier/Orpailleur/Ferme ; le bug de rotation (seules les 8 premières stratégies jouaient dans mc-fn.js, n=1) est corrigé dans la copie navigateur, à reporter dans `tests/monte-carlo.js` si besoin.
- **Fin de duel, corrigé après essai** : le duel pouvait être en accéléré ×8 au moment de la chute (ralenti invisible) → retour à ×1 dès la 1re chute (match.js) ; le % suit la toupie gagnante sans sortir de l'écran (il était coupé en haut).
- **Bug Nid** : le ×0,85 du 7/12 faisait 1 Nid acheté → 0 cafard ; retiré (le Nid s'équilibre par son prix).
- **Intérêts décimaux** : `interetMax` à 0,1 près, la fraction se cumule d'une manche à l'autre (`interetsManche`, stats.js ; `resteInterets` dans la partie et chez les bots).
- **Atelier** : chaque pièce s'affiche à son niveau max possédé (`niveauxAuMax`, save.js, à chaque ouverture).
- **Cafards** : vitesse ×2 automatique à 1,5 s, ×3 à 4 s (`PARTIE.accelCafards`).
- **Fin de duel** : ralenti ×0,25 pendant 1,5 s + zoom serré sur la toupie qui tombe (`ralentiChute`, `partie.chuteVue`) ; puis % au-dessus de la toupie gagnante, explication, 14 gouttes drainées vers la ligne de l'adversaire (`drainer`, main.js).
- **Âme du dragon v9** : socle fantasy (runes qui pulsent en jeu via `userData.pulse`, cristaux, anneau d'or), trésor refait, ailes hors du trésor.
- **Idées pour récompenser l'early-game à 8 (proposées à Louis, PAS codées)** — 2 agents critiques. Cause principale selon le joueur critique : entre bots, `resteSimule` = 2-10 % → parties de ~25 étapes où l'économie (Orpailleur, Ferme) rattrape tout. Pistes : dégâts réalistes entre bots (`0,15 + 0,5 × (1 − force perdant/force gagnant)`, borné 0,1-0,7) ; égalité = minimum × multiplicateur d'étape ; or de victoire + séries (`bonusSerie [0,1,1,2,3]`) ; pillage (10 % de l'argent gardé du perdant, max 5) ; minimum 4 + étape. Plus de PV aux cafards : effet faible au modèle. Le tournoi passe aussi le n° du lancer dans l'étape au lieu du compteur global (à vérifier).

## 🆕 8/12 — plafonds levés + équilibrage ESTIMÉ (sans simulation)
- Plus aucun maximum : barres qui débordent, Rebond, Second souffle ÷2 à chaque coup mais 1er gain sans maximum et rotation au-delà du départ, Tirelire option A (5 %/manche × Tirelire, sans plafond), zone PARFAIT, toiles et projection ;  trampoline = accélère toujours, bord normal = 100 % vers 58 niveaux de Rebond (`PENTE_VITESSE_BORD` 0,01).
- Valeurs estimées : `VALEUR_STATS` tirelire 0,191 → 0,23, rebond 0,136 → 0,09 ; `PRIX_VALEUR` tirelire 0,6 → 0,7, rebond 0,85 → 0,6. budget-pieces OK, pire 1er coup 238 %. Revenu de base −10 % (intérêts 5 % au lieu de 3 💰 fixes).
- Plancher des stats : 1 % (8/12, Louis) — protection des pièces avec `STAT_MINI` 0,01 (pieces.js) : le pire assortiment garde au moins 1 % de chaque stat, aucune stat négative ; pire 1er coup 214 %.
- Pièces (8/12) : rabot ciblé des malus extrêmes + ampleur minimale 0,55 place (`AMPLEUR_MINI`, `p.ampleur`, pieces.js) ; 8 pièces avec un 2e malus (Rebond, Précision ou Rotation) ; effet médian 0,78 place, minimum 0,30 (Engrenage rouillé, puis Grand engrenage, Turbo, Ressort souple 0,43 : malus déjà au plancher) ; pire 1er coup 317 %.
- Nid (9/12) : demi-cafards (boutique rare 0,5 / épique 1 / légendaire 1,5), valeur 0,45 ; boutique : même taux par rareté pour toutes les stats, Multi mythique 0,5 % ; vie des cafards ×2,35/×1,9/×1,45 aux étapes 1-3 ; argent de départ 15 💰.
- **À faire en priorité** : vraie passe Monte-Carlo (chaine-valeurs.sh + prix-depuis-valeurs.mjs) pour confirmer ces estimations, et thésauriseur (`THESAURISE=1`) avec la nouvelle Tirelire.

## 🆕 Topo pour la session Cloud (7/12) — tout ce que Louis a fait changer sur son PC
> Session PC du 7/12, commits c28fff8 → d1a3b15, tous publiés (main + gh-pages). Le PC n'a ni Python ni Playwright : **toutes les mesures Monte-Carlo sont pour toi.**

### 🆕 Suite du 7/12 (soir) — à lire d'abord
- **Stratégies de bots par build** (Louis : « une stratégie pour chaque toupie, puis équilibrer les toupies entre elles ») : 10 archétypes (Banquier, Ferme à cafards, Orpailleur, Assaut, Bolide, Forteresse, Marathonien, Artilleur, Hydre, Increvable) écrits par un agent game designer + stratège dans `docs/STRATEGIES-BOTS.md` (place visée, signes trop fort / trop faible, leviers, qui bat qui), données dans `src/data/strategies.js`, moteur pur `src/strategies.js` (phases : conditions PV / étape / argent → achats par priorité, argent gardé, part du surplus, relances). 75 % des bots du jeu en ont une (`PART_BOTS_STRATEGES`, bots.js).
- **Tournoi rapide** `node tests/equilibrage/tournoi-strategies.mjs [parties] [niveau pièces] [jeu|reel]` (modèle SANS physique de bots.js). Résultat (300 parties, pièces niv 3) : en parties longues (`jeu`, PV entre bots 2-10 %), **Orpailleur 1er à 88 %** (il thésaurise puis achète le Multi-lancer : 2,3 toupies en fin de partie), Ferme 2e (3,0) ; en parties courtes (`reel`, 20-70 %), Forteresse et Increvable devant, Banquier dernier (6,35). ⚠️ `forceDuel` ignore Critique, Blocage, Élan, Rebond, Précision et les pouvoirs : Artilleur, Bolide, Increvable paraissent faibles à tort.
- **Force des pièces** `FORCE_PIECES` 0,45 → **0,6** (Louis : « les pièces ne changent pas assez les stats »). `budget-pieces.mjs` OK (aucune combinaison ne gagne de stats, aucune stat sous 20 %) ; pire 1er coup 163 % → **231 %** (`premier-coup.mjs`) : duels plus tranchés, à surveiller dans la passe Monte-Carlo. Tournoi : classement inchangé.
- **Nerfs appliqués** : Tirelire `TIRELIRE_PAR_NIVEAU` 0,35 → **0,25** ; Nid ×0,85 (et arrondi vers 0 : un malus −5,4 fait −5, plus −6) ; Combo pente 0,035 → 0,03 (stats.js).
- **Fin de duel** : le duel se FIGE à la 1re chute (rotations gelées), zoom sur la toupie qui tombe (1,1 s), bandeau « TA TOUPIE GAGNE » (1,4 s), puis les PV ; compte à rebours 3-2-1 « COMBAT ! » entre deux humains (`COMPTE_A_REBOURS_HUMAIN`, presentation.js). Le 21 % / 29 % de Louis = bug de jauge déjà corrigé (01d792a).
- **Lisibilité** : décimales partout (`nb()` dans stats.js : 1,2 g → 1,4 g), cartes de pièce = stats seules + ℹ️ pour la description, offres de boutique en une ligne « avant → après ». Petits outils communs dans `src/outils.js`.
- **Âme du dragon v7** (`outils/blender/dragon5.py`) : toute la chair (corps, cou, crâne, mâchoire, joues, bras, pattes) fondue en UNE surface par remaillage voxel (plus aucun creux), UV recalculés le long de la colonne ; tête retravaillée en 3 passes avec un agent critique (ressemblance 5 → 7/10).

### ⚠️ À FAIRE en Cloud, par ordre de priorité
0. **Tournoi des stratégies en vraie physique** : `STRATEGIES=1 node tests/monte-carlo.js …` (chaque joueur reçoit une stratégie de `src/data/strategies.js`), comparer avec `tournoi-strategies.mjs`, puis équilibrer d'après `docs/STRATEGIES-BOTS.md` (constats de l'agent : Prime + Tirelire sur la même pièce trop forts, la boutique pousse tout le monde vers Rotation + Inertie car toutes les stats coûtent pareil, Chance faible, Multi-lancer décisif en fin de partie). Simplification connue : entre bots, `resteSimule` = 2-10 % (presque toujours le minimum de 5 PV).
1. **Remesurer `VALEUR_STATS` à PENTE 0,57** (elles datent de 0,475) : `tests/equilibrage/chaine-valeurs.sh` (Monte-Carlo), puis `budget-pieces.mjs`.
2. **Dans la même passe, la grosse passe d'équilibrage de l'argent** (demande de Louis) : **tirelire** (0,371, mesuré avec l'ANCIENNE Tirelire exponentielle → maintenant trop cher), **prime** (0,481), **nid** (0,326). Le Nid est la meilleure stat d'argent au modèle (estimation haute) : vérifier qu'il ne l'est pas en vrai.
3. **Test du thésauriseur** (Louis : « les bots gardent leur argent, ne dépensent qu'à partir de 1000 💰, et alors 50 % ; avec toutes les meilleures pièces Tirelire ») : `THESAURISE=1 node tests/monte-carlo.js …` (le joueur 0 prend pointe-piece, base-coffre, couronne-tirelire, ame-dragon et thésaurise ; sortie : `thes`, `interets`, `argentMax`). Relever sa place moyenne avec `SEUIL=1000`, puis `SEUIL=55` et `SEUIL=100` (`PART=0.5`) : la Tirelire actuelle ne doit plus jamais être la meilleure stratégie.
4. Vérifier que les **bots** (`bots.js`, même `interets()`) gardent un rythme de partie normal avec la nouvelle Tirelire.

### Règles changées (décisions de Louis)
- **Tirelire nerfée** : intérêts = +1 💰 par tranche de 5 💰 gardés, **toujours plafonnés** ; la Tirelire **monte le plafond** au lieu de le supprimer : `interetMax = round(3 × (1 + 0,25 × PENTE × Tirelire))` (0,35 jusqu au 7/12 soir) (3 sans Tirelire, 6 avec Âme dragon niv 5, 11 avec les 4 meilleures pièces niv 5). `tauxInteret` supprimé partout (stats.js, ui.js, aide-stats.js, config.js). Pourquoi : l'ancien « plus de plafond, × taux par tranche » faisait des intérêts composés. Sans écraser un cafard, en 45 manches : Âme dragon niv 1 = 406 000 💰 avant → 272 💰 maintenant (départ : 230). Thésauriseur (ancienne règle) : 6 831 💰 dépensés à la manche 20 contre 237 pour un joueur normal (×29) ; règle actuelle : n'atteint jamais 1000 💰.
- **Minimum de PV remis** (retiré le 3/12) : défaite = % de vie restant au gagnant, **au moins 5 PV**, puis × 2 dès l'étape 6 ; égalité 5 PV. `degatsPV` (match.js), textes de l'aide et du prochain duel, ligne « X % → minimum 5 PV » de fin de duel (`animerPV`, main.js) ; `tests/monte-carlo.js` aligné. La règle « aucun min ni max dans les dégâts » plus bas ne vaut plus pour les PV.
- **Améliorations ×3** (×2,5 trop faible) : `PENTE_GLOBALE` 0,475 → **0,57** (niveau acheté 0,6 inchangé). Pire 1er coup 131 % → 163 %, base contre base 23 % ; `budget-pieces.mjs` OK.

### Bugs corrigés
- **Jauge du duel** (Louis : « il restait ~30 %, j'ai enlevé 43 PV ») : le nombre écrit sur la jauge (sous 50 %) oubliait de diviser par (1 − seuil de chute). Seuil 30 % : « 30 % » affichés = 43 % réels = 43 PV. `src/fx.js` : nombre = largeur de la barre = PV retirés (`restePct`, match.js). Les dégâts étaient justes.
- **Plateau figé pendant les attentes multijoueur** (capture de Louis : lasers et toile sur « En attente des autres joueurs (1/2 prêts) ») : rien ne vieillit pendant une attente, et l'attente avant un lancer contre les cafards ne vidait pas le plateau. `plateauVide()` (match.js), appelée dans les 3 attentes (cafards multi, duel multi, duel ami) : toupies, lasers, flammes, effets, toiles des toupies (`viderToilesToupies`, bugs.js ; celles des araignées restent) et lasers reçus de l'ami (`A.lasers`, jamais vidés avant). Pas testé à deux vrais joueurs.
- **Bandeau « MODE TEST »** fixé à l'écran retiré (PC et téléphone) ; le mode test reste visible dans ⚙️ Réglages.

### Outils ajoutés (`tests/equilibrage/`, Node seul, sans physique)
- `argent-passif.mjs [manches]` : argent gagné sans jouer (aucun cafard, aucun achat), par build.
- `argent-actif.mjs [manches] [cafards/lancer] [réserve]` : +3/+6/+12 niveaux de Prime, Nid, Tirelire. Résultat (24 manches, 4 cafards/lancer, 30 💰 gardés), +3 niveaux : Prime +14 %, Nid +20 % (borne haute), Tirelire +12 % (avant : +36 %).
- `argent-thesaurise.mjs [manches] [seuil] [part] [cafards/lancer]` (`ANCIEN=1` = ancienne Tirelire).
- `tests/equilibre.mjs` : 392 erreurs avant comme après (ancien budget linéaire, remplacé par `budget-pieces.mjs`) : obsolète.

## Topo pour la session Cloud (6/12, soir) — fait sur le PC de Louis avec Blender 5.3
- **4 pièces refaites dans Blender** (la liste « À FAIRE PLUS TARD » ci-dessous est soldée) :
  - **Âme dragon v4** (`ame_dragon` dans `outils/blender/ames2.py` ; l'ancienne est gardée en `ame_dragon_v3`) : tête refaite en volumes déformés — crâne en coin massif (4,2 mm de large derrière), arcades lourdes qui débordent, mâchoire articulée ouverte à 40°, gorge sombre, langue (rôle `rubis`), 9 crocs du haut et 8 du bas (2 crocs géants), yeux rôle `oeil` (lumineux), couronne de 7 pics en éventail, cornes rabattues, éperons de joue, barbe ; cou en S plus épais (1,7 → 1,35 mm). Corps, trésor, ailes et pattes : ceux de la v3. Nouvel outil `pique(nom, a, b, r)`.
  - **Base plume** (`base_plume`, `outils/blender/pieces4.py` → `assets/modeles/base-plume.glb`) : construite comme un volant de badminton — moyeu d'alu percé, axe fin, 16 vraies plumes en tuiles (étendard bombé avec UV u = le long / v = en travers, rachis blanc, quelques barbes séparées), fil rouge + fil sombre, jante fine et 5 rayons de carbone. Nouvelle texture **`plume`** dans `topMesh.js` (barbes en chevrons) ; matériau mat, doux, double face.
  - **Couronne tirelire** (`couronne_tirelire` → `couronne-tirelire.glb`) : anneau de céramique rose dodu, 6 fentes cerclées d'or (3 pièces moletées à moitié glissées), filet doré à l'équateur, 6 fleurs d'émail peintes, 2 bouchons dessous ; matériau céramique vernie + `craquelure`.
  - **Pointe pièce d'or** (`pointe_piece` → `pointe-piece.glb`) : pièce debout sur sa tranche (90 stries fines, listel, grènetis, cafard frappé sur chaque face), pincée entre deux mâchoires d'acier serrées par 2 vis dorées, sous un collier sombre.
- **Code** (`src/topMesh.js`) : `MODELES_DISPO` + `pointe-piece`, `base-plume`, `couronne-tirelire` ; `nomModele(slot, p)` : une pièce dont l'**id** a son propre .glb le prend à la place du modèle de sa forme (base-plume ≠ base-legere) ; les signatures `SIG['base-plume']` et `SIG['pointe-piece']` ne servent plus que de repli si le modèle n'est pas chargé.
- **Outils ajoutés** : `outils/serveur-local.js` (serveur statique Node, port 8123 : le PC de Louis n'a pas Python) ; dans `pieces4.py`, mode **`apercu`** = rendu de contrôle EEVEE des .glb avec rôles colorés (`APERCU_FOCUS="crane,machoire"` pour un gros plan, `APERCU_VUES="90:15;0:10"`).
- **Commandes sur le PC de Louis** (Blender complet, pas le module bpy) :
  `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P outils/blender/pieces4.py -- base_plume couronne_tirelire pointe_piece`
  `… -b -P outils/blender/ames2.py -- ame_dragon` · aperçu : `… -b -P outils/blender/pieces4.py -- apercu <dossier> ame-dragon base-plume`
  (dans le cloud : `env/bin/python outils/blender/pieces4.py base_plume …` marche aussi, les deux scripts lisent les arguments après `--` ou directement).
- **`outils/versionner.mjs` corrigé** : il plantait sous Windows (chemin `/C:/…`, barres obliques inverses dans la carte d'imports) ; les empreintes ignorent maintenant les fins de ligne (CRLF/LF), donc PC et cloud donnent les mêmes `?v=`.
- Poids : base-plume 409 Ko, couronne-tirelire 326 Ko, pointe-piece 334 Ko, ame-dragon 463 Ko (de l'ordre de base-tirelire, 413 Ko).
- ⚠️ **Refonte graphique en cours dans une autre session** (pièces toutes uniques, boîtes, sortie de pièce) : ces 4 pièces sont déjà faites, ne pas les refaire ; si elle touche `topMesh.js`, garder `nomModele` et les 3 nouvelles entrées de `MODELES_DISPO`.


## ⚡ Reprise rapide (4/12) — à lire en premier dans une nouvelle session
- **✅ FAIT (6/12, refonte graphique)** : toutes les pièces ont une silhouette propre. Celles qui partageaient un modèle sont dessinées dans `src/piecesUniques.js` (24 pièces : elles remplacent la forme partagée ET la signature `SIG` ; plume, tirelire et pièce d'or restent les modèles Blender de Louis) ; engrenages rouillé/horloger et ressorts matelas/spirale/titane par id dans `src/lanceurMesh.js` (`ROUES[id]`, `ruban`). Contrôle visuel : `tests/galerie.html?ids=a,b` (serveur 8123). Boîtes mystère (`src/ouverture3d.js`, emballages `src/magasin3d.js`) : holo, néons, ruban ; ruban qui se dénoue et retombe (`denouer`), ouverture en suspense selon la rareté puis éclat (`definirEclat`, `definirFin` dans main.js). Effets en duel entre joueurs vérifiés chez l'invité (laser, Tesla, toile ; compteur `globalThis.__fxRecus`) ; éclairs élargis. Aucune stat n'a de maximum (8/12) : barres qui débordent (`echelle` dans ui.js), Rebond sans plafond ; Tirelire sans plafond (option A : 5 %/manche × Tirelire, `TAUX_INTERET`), Second souffle ÷2 à chaque coup (1er gain sans maximum) ; Monte-Carlo à refaire. Skin (doublon niveau 5) : roue des familles `roueSkin` (main.js). Test : `__tc2.ouvrirBoites(5)`, `__tc2.cliquerBoites()`. Atelier : vue éclatée cadrée par projection exacte dans la zone libre (`cadrerBoite`, atelier3d.js).
- **Règles décidées par Louis (toujours valables)** :
  - toupie IDENTIQUE contre les cafards et en duel ; aucune règle propre au duel ;
  - aucun min ni max dans les dégâts ; **aucune fatigue, aucune mort subite, aucun plafond artificiel** (seules limites naturelles : Blocage 60 %, au moins 1 cafard…) ; un lancer ou un duel long passe **en accéléré** (après 8 s, jusqu'à ×8) ;
  - **toutes les stats sont dégressives** : bonus 1 + ln(1 + a·L), malus ÷ (1 + a·|L|) ; pouvoirs, Vitalité, Veine, Tirelire, Combo, Nid : D(L) = ln(1 + 0,06·L) ÷ 0,06 ;
  - **pas de triangle de styles** : chaque style peut gagner contre tous s'il est bien joué ;
  - **la Glisse n'influe pas sur l'endurance** ; le poids ne change pas l'usure de rotation (seulement la projection) ;
  - projection 0,008 et 2 % de rotation par contact au bord, comme avant ; bords : un trampoline fait toujours ACCÉLÉRER la toupie (+5 % par bande de base, plus avec le Rebond) ; un bord normal la ralentit, sauf avec énormément de Rebond (vitesse gardée 75 % × (1 + 0,01 × pente × L), 100 % vers 58 niveaux) (8/12) ;
  - **MODÈLE « TOURS PAR MINUTE » (codé le 4/12)** : vie = tr/min ; perte de vitesse LINÉAIRE en % de la vitesse de départ par seconde (`COEF.perte` 3,33 %/s, ÷ Endurance ÷ Inertie), indépendante des tr/min ; chute sous Équilibre × départ ; Endurance AFFICHÉE = (tr/min ÷ départ − seuil) ÷ perte (`tempsRotation`, stats.js) ; contact réciproque : Δω = `CHOC.K` (40) × vitesse d'impact (rapprochement + 0,15 × frottement des rotations) × poids ÷ 20 g × Lames (+5 %/niv, dégressif) × tr/min de l'attaquant ÷ 600 × Inertie de la cible ; Critique, Blocage (sans renvoi), pouvoirs gardés ; plus aucun adoucissement, garde, perçage, recul ni renvoi (`frapperToupie`, physics.js). Libellés : « Endurance » → « Perte de vitesse », « Puissance » → « Rotation » (identifiants internes inchangés, pas de migration). Détail : docs/DEGATS-SIMPLES.md
  - **règle du budget** : chaque pièce perd autant de points qu'elle en gagne (`IMPACT` dans pieces.js ; test `node tests/equilibrage/budget-pieces.mjs`, ~5 millions de combinaisons) ; équilibrage **jugé au classement en fin de partie** (`tests/equilibrage/places.py`), pas sur les duels gagnés ;
  - PV : 100 ; perte = % au-dessus du seuil ÷ √(nombre de toupies) × 1,25 (× 2,5 dès l'étape 6) ; égalité 5 PV ; 1,5 💰 par cafard ; récompenses lentes (fin de partie ≤ 80 🔩).
- **Transparence** : toutes les formules sont générées depuis les vrais réglages (`aideCalculs` dans src/data/aide-stats.js). Toute nouvelle règle doit y être ajoutée.
- **État au 4/12** :
  - **87 pièces**, chacune avec une identité visuelle propre (`SIG` dans topMesh.js : signatures, effets animés `pulse`/`balancier`/`ondule`/`bat`) ; matières dessinées en 512 px (`MOTIF_PIECE`), finition selon la rareté ;
  - âmes modélisées dans Blender : `outils/blender/ames2.py` (bpy : `python3 -m venv env && env/bin/pip install bpy`, à réinstaller dans chaque nouvelle session cloud) ;
  - atelier : recherche par stat (champ 🔎 ou clic sur une barre), filtrée sur l'emplacement ouvert, sinon groupée par type de pièce ;
  - fin de partie : récap « moments forts » ; avant un duel : écran VS (bouton PRÊT, 6 s max) ; panneau 📊 en deux colonnes en duel ;
  - dernière vérification (4/12, modèle tr/min, K = 40) : duels de 16,3 s en moyenne (médiane 15,7 s, 9 % < 5 s, 6 % > 30 s), écart-type des places entre pièces 0,46 (400 parties) ; IMPACT : 14e passe (pieces.js) ; régression : `node tests/equilibrage/regression-impact.mjs sortie.json` ; engrenage double toujours dernier (5,85)
  - Excel du budget : `docs/budget-pieces.xlsx` (que vaut 1 point, détail pièce par pièce) ; le script qui le génère était dans le scratchpad : à recréer si besoin.
- **📊 Équilibrage du 6/12 (300 parties)** : pente globale 0,475 (améliorations ×2,5), niveau acheté 0,6, arène de duel 0,4 (`ARENE_R_DUEL_NEUTRE`, tous terrains), creux `CHOC.cuvette` = 0 (pente 1 testée : 6,6 contacts) ; écart-type des places 0,444 ; duels 17,9 s ; 3,5 contacts par duel, 5 % sans contact ; 15,9 étapes ; lanceur double 4,34e contre 4,57e (241 tr/min, 0,55 m/s) ; PV = % du gagnant, × 2 dès l'étape 6.
- **📊 Équilibrage du 5/12 (soir, 300 parties)** : écart-type des places 0,448 ; 13 étapes par partie ; duels 20,9 s (aucun sous 10 s) ; lanceur double 4,01e contre 4,71e ; PV d'un duel = % de vie du gagnant, sans multiplicateur (Louis, 5/12 ; le ×4/×8 testé est retiré) → parties ~26 étapes en simulation, à raccourcir autrement (PV de départ ?) ; pièces encore à part : âme phénix (2,95e), base pendule (3,04e), couronne tirelire (5,49e).
- **✅ FAIT (5/12, soir) — RÈGLES NETTOYÉES** : tout est LINÉAIRE et sans plafond (docs/DESIGN-STATS.md : règles + cibles de game design) ; `PENTE_GLOBALE` 0,19 et `NIVEAU_ACHAT` 0,5 ; pire 1er coup 60 % (test `tests/equilibrage/premier-coup.mjs`) ; code nettoyé (physics.js : bloc de règles unique ; stats.js : une ligne par stat ; pieces.js sans historique ni correctifs). L'ancienne règle « toutes les stats dégressives » (plus haut) est **obsolète**.
- **✅ FAIT (5/12, lanceur double)** : simulateur à vraies toupies multiples (`DOUBLE=0.5 PARFAIT=0.8`, `tests/equilibrage/double-analyse.py`) ; IMPACT.multi 0,3 → 0,5 : lanceur double 4,53e contre 4,48e (avant 3,70 contre 5,35) ; dégâts sur les cafards × tr/min ÷ 400 ; danse seulement dans les derniers 20 % (`CHOC.danseSeuil`) ; Multi-lancer sans limite (400 × 2,5^achats). **À faire** : écart-type des places 0,61 après ces changements → refaire une passe d'équilibrage des pièces.
- **✅ FAIT (5/12, suite)** : jauge visible dans le tutoriel ; Rebond de base 75 % (`REBOND_BASE`, stats.js) ; écran de panne au démarrage (`__ecranPanne`, index.html) + contexte 3D perdu ; écran VS libère son contexte WebGL ; toupies de duel pré-chargées pendant l'écran VS (`prechargerDuel`, match.js), arrêt sur image seulement pour les gros coups (pire image au lâcher ~550 → ~95 ms). **Pixel 10 Pro de l'ami (puce PowerVR)** : mode sûr automatique (`src/compat.js`, `?sur` / `?complet`) + page `diag.html` (attendre sa capture) ; avant :  : contexte 3D perdu par manque de mémoire graphique → un seul contexte pour l'écran VS, inspecteur créé à la demande, qualité basse d'office si ≤ 4 Go, qualité minimale après une perte de contexte (à confirmer par l'ami). **À suivre** ; l'équilibrage n'a pas été refait après le changement de Rebond.
- **✅ FAIT (5/12)** : tutoriel — bulles fermées au toucher, lancer expliqué en 2 étapes (placer le lanceur, puis viser sur le plateau ; doigt 👆 sur le lanceur via `window.__lanceurEcran`), écran VS « préparation du combat » ajouté aux duels du tutoriel (30 s max).
- **✅ FAIT (4/12)** : modèle « tours par minute » codé, équilibré et publié (voir plus haut). **Pistes** : engrenage double encore trop faible (simulation à 2 toupies réelles), plomb/écailles/âme ressort un peu faibles ; mettre `docs/budget-pieces.xlsx` à jour.
- **⚖️ ÉQUILIBRAGE (4/12, soir)** : la valeur de chaque stat est MESURÉE (`VALEUR_STATS` dans src/data/pieces.js), jamais corrigée pièce par pièce, et les formules ne changent plus.
  - **Mesure** : mode GRILLE de tests/monte-carlo.js (toupie de départ + une seule stat à ±3, ±6, +12 niveaux) → `tests/equilibrage/courbes-stats.py`.
  - **Budget des pièces** : chaque pièce gagne autant de places qu'elle en perd, au niveau 5 ; prix bonus = prix malus = le plus grand des deux (sinon deux pièces opposées battaient la base) ; plancher 0,05.
  - **Corrections** : `tests/equilibrage/impact-par-pieces.mjs` (signal des pièces trop fortes ou trop faibles → valeur des stats).
  - **Validation** : UNE=1 + `une-piece.py` ; écart-type des places des pièces 0,94 → ~0,6-0,7. Grosse simulation aléatoire (2000 parties, niveau 5) : écart-type 0,37 (avant ~0,45), duels 16,3 s, 6,6 % < 5 s ; Âme de miel neutre (4,50).
  - **Restent hors norme** : Âme ressort et Base en plomb (faibles), Âme cyclone (forte). La Glisse en bonus nuit (mesure), et le Blocage et l'Élan valent presque rien dans la simulation.
  - **Valeur de base** : perte de vitesse de déplacement 0,5 (−39 %/s). Blocage sans plafond (1 − 1/(1 + ln(1 + 0,03 L))). Cadence des éclairs et des toiles linéaire avec la vitesse de déplacement.
  - **5/12** :
    - perte de vitesse de déplacement revenue à 0,32 (27 %/s) ;
    - Glisse découplée de la danse aléatoire (`COEF.deriveGlisse` = 0) : elle faisait perdre des places, elle en fait maintenant gagner ;
    - Âme ressort (Rebond, avec Lames − et Équilibre −) et Base en plomb (Poids et Inertie, avec Rebond −, Glisse − et Élan −) repensées ;
    - 2 passes de correction de la valeur des stats : plateau à 0,68 en test « une pièce » (bruit ≈ 0,2).
    - 5 pièces RECOMPOSÉES (mode VARIANTES, 20 puis 6 compositions testées), écart à la toupie de base :
      - Base en plomb (Élan −, Précision −) : +0,03 ;
      - Couronne à ailettes (Inertie −1) : −0,15 ;
      - Ressort spirale (Précision −) : +0,2 ;
      - Âme ressort (Précision −, Lames −) : +0,5 ;
      - Âme cyclone (Perte de vitesse +1,6) : interpolée entre −1,0 et +0,6, à confirmer.
  - **Parties exceptionnelles (5/12)** : les 2 % de joueurs les plus riches finissent 1,4e de moyenne (68 % de victoires), mais perdent autant de duels que la moyenne (3,8) ; seuls 5 % des gagnants ne perdent aucun duel. Piste (à valider par Louis, c'est une valeur mathématique) : moins de dégressivité des achats (`DEGRESSIF_ACHAT` 0,06).
  - **Chaîne complète** : `tests/equilibrage/chaine-valeurs.sh`. ⚠️ monte-carlo.js ne simule qu'UNE toupie pour l'engrenage double.
- **📌 À FAIRE PLUS TARD (Louis, 4/12)** — ✅ **les 4 points sont FAITS le 6/12** (voir « Topo pour la session Cloud » en haut) :
  - refaire l'**Âme dragon** sur le PC de Louis avec Blender (version en ligne : v3 ; v5 annulée). Retours déjà recueillis : agents critiques (tête trop fine, gueule à ouvrir à 40°, couronne de 5 à 7 pics, cou plus épais) et photo de référence de Louis (buste de dragon : gueule ouverte, couronne de pics, arcades lourdes, cou en S) ;
  - ~~refaire la Base plume, la Couronne tirelire et la Pointe pièce d'or~~ (fait le 6/12 : volant de badminton ; tirelire à têtes de cochon ; pièce debout dans une fourche).
- **Propositions en attente de Louis** (agent game design) : parties plus courtes (cycle, PV), récompense minimale garantie, série quotidienne, pitié visible, mission « défi de build », pièce du jour.
- **Outils** : tests/equilibrage/README.md. ⚠️ `tests/monte-carlo.js` n'applique pas le multiplicateur d'étape des PV (`MULT_ETAPE` inutilisé) : sa durée de partie (18 étapes) est surestimée, à corriger.
- **Chantiers ouverts** :
  - duel JcJ pré-calculé puis rejoué (docs/DUEL-REJOUE.md) ;
  - cause exacte du NaN avec le fantôme en multijoueur (`globalThis.__nanInfo`) ;
  - simulation à 2 toupies réelles pour l'engrenage double.
- L'historique détaillé des réglages des 1er au 4/12 est archivé dans `docs/HISTORIQUE-ETAT.md` (ne pas le lire au démarrage).
