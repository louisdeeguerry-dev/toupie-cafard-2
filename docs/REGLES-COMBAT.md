# Règles de combat données par Louis (19/12/2026), texte intégral

TOUPIE KAFAR 2 — RÈGLES DE COMBAT
Unités : rotation en tr/min, déplacement en cm/s, diamètre en cm.
Dans les formules, 10 % = 0,10. dt est le temps écoulé en secondes.

1. LANCER
facteur = 1,25 si parfait, sinon 1
rotation_lancer = rotation_base × facteur
vitesse_lancer = élan × facteur
Ces deux valeurs restent les références jusqu'à la fin du lancer.

2. PERTES PASSIVES
rotation = max(0, rotation − rotation_lancer × taux_perte_rotation × dt)
vitesse = max(0, vitesse − vitesse_lancer × taux_glisse × dt)
Les pertes par seconde restent fixes, même après un choc ou un rebond.

3. ÉQUILIBRE
seuil = rotation_base × taux_équilibre
La toupie tombe dès que rotation ≤ seuil, y compris après un impact.
Le lancer parfait ne change jamais le seuil.

4. GABARIT ET ATTAQUE
Diamètre et masse sont des valeurs, pas des pourcentages.
Pour un collider circulaire : rayon = diamètre / 2.
dégâts = K × vitesse_attaquant_avant_choc × masse_attaquant × (1 + bonus_lames)
K est un coefficient de réglage. Pas de bonus de dégâts distinct au lancer parfait.
Contre un cafard : dégâts infligés en PV.
Contre une toupie : 10 dégâts correspondent à 10 % avant inertie.
rotation_perdue = rotation_lancer_cible × (dégâts / 100) × (1 − inertie_cible)
Calcule les deux coups avec l'état avant le choc, puis applique-les ensemble.

5. CHOC CONTRE UN MUR
rotation_perdue = rotation_lancer × taux_fixe_mur × (1 − inertie)
vitesse_après = vitesse_avant × taux_rebond
La perte de rotation ne dépend pas de la vitesse d'impact. Le rebond change
la direction et conserve une fraction de la vitesse de déplacement.
Applique chaque choc une seule fois, pas à chaque image de contact.
Le taux de perte au mur, le rebond et K restent configurables.

TESTS REPÈRES (valeurs d'exemple, pas réglages définitifs)
- Base 1 000, perte 2 %/s, équilibre 10 % : seuil à 100.
  Sans choc : chute à 45 s en normal, à 46 s en parfait.
- Élan 100, glisse 10 %/s : 100 → 90 → 80 en normal.
  En parfait : 125 → 112,5 → 100.
- Coup de 10 dégâts sur une cible lancée à 1 250 : −125 tr/min
  sans inertie, −62,5 tr/min avec 50 % d'inertie.
- Mur, rebond à 75 %, arrivée à 100 cm/s : départ à 75 cm/s.

---
## Dans le code (19/12, Développeur)
- Formules : `src/combat.js` ; branchées dans `src/physics.js` ; constantes `COMBAT` dans `src/config.js` (FACTEUR_PARFAIT 1,25, K_CAFARD 5,95, K_TOUPIE 6,67, TAUX_MUR 0,02 × q de la stat Rebond ; taux de rebond = `s.vitesseBord`, stat Rebond, base 0,75).
- Tests repères : `node tests/regles-combat.mjs` ; vraie physique : `tests/regles-combat-physique.js` (onglet du jeu).
- Ancien comportement : `globalThis.__COMBAT_AVANT_19_12 = true`.
- Correspondances : « lames » du jeu = 1 + bonus de lames ; « inertie » du jeu (`s.inertie`, part des dégâts reçus) = 1 − inertie des règles ; masse ÷ masse de base.
- Gardé (les règles n'en parlent pas) : la jauge de puissance du lanceur (base = rotation et vitesse données par la jauge) ; critiques, blocage, Second souffle ; projection (retirée le 29/12 : choc parfaitement élastique entre toupies adverses, ancien : `globalThis.__CHOCS_AVANT_29_12 = true`) ; coût en rotation d'un coup sur un cafard ; bords collant et rebondissant ; Glisse négative (accélère jusqu'à 1,5 m/s).

## Ajout du 19/12 (Louis) : coup sur un cafard selon la rotation
Contre un **cafard seulement**, c'est le bord qui tourne qui frappe, comme une meule :
`dégâts_cafard = K_CAFARD_ROTATION × (rotation ÷ rotation_lancer) × masse × (1 + lames)`.
Une toupie arrêtée qui tourne encore blesse le cafard qui la touche. Entre toupies, la règle 4 ne change pas (vitesse avant le choc).
- K_CAFARD_ROTATION = 5,66 : au lancer le rapport vaut 1, donc le 1er coup d'une toupie de base reste l'ancien (2,6 × 1,45 × 1,5).
- Le lancer parfait ne donne pas de bonus de coup en plus (le rapport vaut 1 au lancer, parfait ou non) ; il garde son ×1,25 de rotation, donc il frappe plus longtemps.
- Cadence : un coup par cafard au contact, puis un toutes les 0,12 s tant qu'il reste collé (`c.coup`, déjà en place).
- Test repère : à mi-rotation, un coup = 50 % du coup au lancer.
- Ancien (coup selon la vitesse) : `globalThis.__COUP_CAFARD_VITESSE = true`.

## Ajout du 20/12 (Louis) : la Glisse retire un pourcentage de la vitesse actuelle
« Chaque seconde on perd de la vitesse par rapport à la vitesse qu'on avait, dégressif, et ça ne s'arrête jamais. »
La règle 2 change **pour la vitesse seulement** (la rotation reste une perte fixe) :
`vitesse = vitesse × (1 − taux_glisse)^dt`, soit v(t) = v0 × (1 − taux)^t (forme exacte, la même quel que soit le pas).
- Taux 10 %/s : 100 → 90 → 81 (parfait : 125 → 112,5 → 101,25). La toupie ralentit de moins en moins et ne s'arrête jamais d'elle-même.
- Glisse négative : la vitesse monte en proportion, jusqu'au plafond de 1,5 m/s.
- Même taux qu'avant (`s.perteDepl`, base 50 %/s). Perte fixe du 19/12 : `globalThis.__GLISSE_LINEAIRE_19_12 = true`.
- Complément de Louis (20/12) : « 50 %, c'est trop, il faut 33 % » : la toupie de base perd 33 % de sa vitesse du moment par seconde (×0,67 après 1 s ; COEF.frottement = −ln 0,67 = 0,4005). Base 50 %/s : `globalThis.__GLISSE_BASE_50 = true`.

## Ajout du 21/12 (Louis) : règle 4, une formule de dégâts UNIQUE (toupies et cafards)
Louis : « dégâts = poids + vitesse de rotation + vitesse de déplacement », les Lames étant un 4e terme de la somme. Chaque stat ajoute sa part, séparément : il n'en manque jamais une qui annule le coup. Pas de vitesse du bord : le diamètre ne joue pas sur les dégâts.
`dégâts = K × (v ÷ V_REF + rotation ÷ ROT_REF + masse + lames) ÷ 4` (`degats`, src/combat.js)
- v = vitesse de déplacement de l'attaquant au contact (en duel : avant le choc) ; V_REF = 0,95 m/s, la vitesse de lancer d'une toupie de base.
- rotation = rotation actuelle de l'attaquant (en duel : avant le choc) ; ROT_REF = 600 tr/min, la rotation de lancer d'une toupie de BASE (une constante : la Puissance compte).
- masse = masse ÷ 100 g ; lames = Lames du jeu (1 + bonus) ; v ÷ V_REF et rotation ÷ ROT_REF jamais sous 0.
- Toupie de base lancée : (1 + 1 + 1 + 1) ÷ 4 = 1, donc les K ne changent pas : K_TOUPIE = 40/6 en duel (% de la rotation de lancer de la cible), K_CAFARD_ROTATION = 5,66 PV contre un cafard (celui qui servait déjà ; K_CAFARD 5,95 ne sert qu'avec `__COUP_CAFARD_VITESSE`).
- Crit, blocage, mur, part reçue, Inertie, armure des cafards : inchangés.
- Tests repères : base lancée → K ; arrêtée et sans rotation, poids et lames de base → K ÷ 2 ; Louis 1 (v ×1,5, masse 0,5, lames 1,5) → 1,125 K ; Louis 2 (v ×1,5, masse 2, lames 0,6) → 1,275 K ; Louis 3 à l'arrêt (masse 1,8, lames 1,4, rotation de base) → 1,05 K.
- Anciennes règles (degatsCoup en duel, degatsCafardRotation contre les cafards) : `globalThis.__DEGATS_AVANT_21_12 = true`.
