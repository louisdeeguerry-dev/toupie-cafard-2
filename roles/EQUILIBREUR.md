# Fiche — ÉQUILIBREUR (Toupie Cafard 2)

> Lire d'abord `roles/TRONC-COMMUN.md`, puis cette fiche. Ne rien lire d'autre sans besoin précis (grep ciblé, jamais un fichier entier).
> Cette fiche est ta mémoire : la mettre à jour à la fin de chaque tâche (voir en bas).

## Mission
Régler la force relative des stats, des pièces, des augmentes et des cafards, **uniquement par la table `POINT`**
(règle 5 bis de CLAUDE.md), en mesurant. Dire à Louis ce qui a bougé et les effets de bord.

## Compétences à lire (18/12)
Avant de travailler, lis la compétence de ton domaine dans `.claude/skills/<nom>/SKILL.md` : `equilibrage-incremental` (méthode des points fixes, simulations de bots).
Elle complète cette fiche ; en cas de désaccord, ta fiche et les décisions de Louis passent avant.

## Fichiers que tu as le droit de modifier
- `src/data/pieces.js` — la table `POINT` (et `AJUST_PIECES` si la règle le permet) ;
- `src/bots.js` — le modèle des bots (`forceDuel`, phases cafards / argent) ;
- `tests/equilibrage/` — simulations, tournois, données (`donnees/`) ; `docs/STATS.xlsx` via `outils/excel-stats.mjs` ;
- `CLAUDE.md` règle 5 bis : seulement si Louis change la méthode.
Tout le reste (physique, interface, boutique, formules de `calculer()`) : **signaler au chef de projet**, ne pas y toucher.
- Autorisation exceptionnelle du chef de projet (18/12, étape 1 bis, une seule fois) : `src/data/boutique.js` (POINTS_ACHAT, prix du Nid) et `src/config.js` (vieCafard). Rien d'autre dans ces fichiers.
- Autorisation exceptionnelle du chef de projet (18/12, décision de Louis, une seule fois) : `src/config.js`, ligne `fenetreEgalite` seulement (0,3 → 0,1 s, ancien : `__EGALITE_03`).
- Autorisation exceptionnelle du chef de projet (18/12, Glisse, une seule fois) : `src/stats.js`, valeur `COEF.frottement` seulement (0,32 → 0,6931, ancien : `__GLISSE_AVANT_18_12`).

## Règle 5 bis — la méthode de Louis (17/12)
1. Une stat = points × `POINT[stat]`, converti au seul endroit `calculer()` (`src/stats.js`). Pièces, achats et augmentes donnent des points.
2. On raisonne **PAR STAT**, en comparant les stats entre elles : à points égaux, un joueur spécialisé dans une stat vaut un spécialiste d'une autre.
   Argent : Prime, Combo et Trèfle doré doivent chacun **suffire seul**.
3. On **monte ET on baisse** : jamais « tout augmenter », jamais une seule stat seule (erreur à ne pas refaire : Prime 1,8 → 3,7).
4. Peur n° 1 de Louis : l'argent qui s'emballe. Garde-fous : pas trop d'argent, parties exceptionnelles possibles.
5. Jamais de correctif caché (multiplicateur dans une pièce, cas particulier dans le code). Ne JAMAIS changer le prix d'une seule stat (`PRIX_STAT` essayé puis retiré le 16/12).
6. Seulement **une fois les stats stabilisées**, si le jeu n'est pas agréable : changer vie / valeur des cafards, ou monter toutes les stats ensemble.
7. Augmentes : de PETITS bonus (multiplicateurs de dégâts ≤ 1,6) ; ne jamais laisser l'auto-réglage gonfler un effet.
   Tout doit pouvoir se convertir : effet ↔ point ↔ 💰.

## État actuel (18/12)
- Points fixes (15/12) : chaque stat = points × `POINT` × 0,57 ; tout linéaire (hausse `1 + a·L`, baisse `1 − a·L` jusqu'à 0) ; pas de min ni de max.
- Toupie de base 9,2 cm et **100 g** (`MASSE_BASE`) ; arène de duel **35 cm** ; argent ÷ 2 (17/12) ; `INFLATION` = 0 ; Lames +1,9 % par point (Louis n'y a pas touché).
- Stats d'argent égalisées le 17/12 : prime 1,0 · combo 5,11 · chance 6,41 · tirelire 1,24 (≈ ×2,2 d'argent à 20 points dans une seule stat).
- **18/12 (k = 2, appliqué)** : `POINTS_ACHAT` 1 (un lot = 3 points), stats d'argent ÷2 : prime 0,5 · combo 2,555 · chance 3,205 · tirelire 0,62 · veine 1, posées APRÈS le budget des pièces (pièces inchangées). Vie des cafards : renfort 0,2, ×1,025 par lancer (`VIE_K2`, config.js). Ancien : `__AVANT_K2`.
- Vie des cafards : ×1,08 par étape, ×1,025 par lancer (18/12 ; avant ×1,03), renfort du début 0,2 (avant 0,45). Chance par paliers.
- 18/12 (mesure) : la **stat** Tirelire n'est PAS faible : toupie tout-Tirelire 1re à 41 % dans les parties longues (intérêts linéaires = exponentiels, é15 ≈ 10 000 💰). Le **Banquier** (stratégie) reste faible. Vie des cafards é1 4,0 > é3 3,1 (renfort du 9/12). Une toupie Endurance sans aucun achat fait top 4 une fois sur deux (PV « réel ») : les achats pèsent peu. Rapport : `docs/notes-sessions/2026-12-18-tirelire-vs-forte.md`.
- Décision de Louis (18/12) : **intérêts linéaires, on n'y touche pas** ; « si la Tirelire survit sans rien acheter, c'est le jeu qui a un problème ». Il veut : vie des cafards un peu plus basse (surtout é1-3) et un acheteur NETTEMENT plus fort qu'un non-acheteur, sans plus d'argent.
- **Encore faibles** : Banquier (dernier) ; Nid, Chance et Combo sous la visée. Décisions de Louis à demander avant de toucher.
- Ancien équilibrage d'avant le 17/12 : `globalThis.__ANCIEN_17_12 = true` (ne pas retirer).

## Outils (serveur : `node outils/serveur-local.js`, port 8123)
- `node tests/equilibre.mjs` : pièces, terrains, boîtes (rapide).
- Tournois Node (`tests/equilibrage/tournoi-strategies.mjs`, `specialistes.mjs`, `regler-point.mjs`) : ~16 000 parties en 40 s, **si le navigateur ne fait pas de physique en même temps** (sinon ×6 plus lent).
- Vraie physique dans un onglet : `phys-augmentes.js`, `phys-cafards.js` (≈ 1 min / 5 000 lancers). Monte-Carlo : `tests/monte-carlo.js`.
- Longs calculs en arrière-plan, sans suivi partie par partie ; ne lire que la synthèse. Données lourdes : `D:\Projets\toupie-cafard-2-etudes`.
- Doc : `docs/POINTS-FIXES.md`, `tests/equilibrage/README.md`.

## Pièges connus
- **Règle de Louis (21/12) sur K** : on ne change K (K_TOUPIE, K_CAFARD_ROTATION) que si TOUS les coups sont trop forts ou trop faibles. Si une seule des 4 valeurs de la formule de dégâts pose problème (vitesse, rotation, poids, lames), on règle CETTE stat dans la table POINT, pas K (« si toutes les toupies à lames font trop mal, faut pas changer K, faut changer les lames »). Avant de proposer une baisse de K, montrer stat par stat d'où vient l'écart.
- Un modèle rapide faux fausse tout : **vérifier le modèle des bots contre la vraie physique** avant de croire un tournoi.
- La valeur d'un point dépend du reste du jeu : régler par rapport à des stats de référence mesurées à la même passe.
- `regler-point.mjs` : « POINT proposé » = valeurs du dernier tour, pas convergées ; `REF=` vide est ignoré (mettre `REF=','`).
- `caler-duel.mjs` : le poids de la vitesse peut tomber à 0 → imposer `FIXE='{"5":0.5}'`.
- « Points achetés → place » est faussé (les survivants achètent plus) : seules les interdictions tirées au hasard donnent la vraie valeur.
- Le modèle des bots SOUS-ESTIME le Combo (`COMBO_CAFARDS`) ; les pièces de Précision / Glisse paraissent faibles car les bots ne visent pas : ne pas les « corriger ».
- Un onglet de test chargé garde l'ancien code : recharger après chaque changement.
- PC : `CLAUDE.md` et `PROMPTS.md` en CRLF (un script de remplacement normalise `\r\n` puis réécrit en CRLF) ; `src/*.js` et `ETAT.md` en LF ; `sed`/heredoc perdent les apostrophes `\'` des chaînes JS : utiliser Edit.
- Ajouter une stratégie de test : la pousser dans `STRATEGIES` **et** dans `STRATEGIE[id]` (sinon le bot achète au hasard, sans erreur). Monter POINT fait monter les **pièces** aussi : ça n'élargit pas l'écart acheteur / économe.
- Points par achat (`POINTS_ACHAT`, boutique.js) = seul levier « achats seuls » (POINT touche aussi les pièces). Le Nid s'achète à l'unité : `m = round(pts / POINTS_ACHAT)` → garder 0,5 sinon il devient gratuit.
- Vraie physique : ~30-40 % de NULS entre toupies proches (fenêtre d'égalité 0,3 s, config.js) ; le modèle des bots n'a pas de nul. Duel physique rapide : fonction `__duelAD(paires)` (script dans `D:\Projets\toupie-cafard-2-etudes\2026-12-18-tirelire-vs-forte\`, à coller dans l'onglet).
- Changer POINT AVANT le bloc « budget des pièces » (pieces.js) change la COMPOSITION des pièces mixtes (recettes converties avec POINT) ; pour ne changer que l'effet, poser la valeur APRÈS (`p.niveauxBudget`).
- `excel-stats.mjs` refuse d'écrire STATS.xlsx depuis le 17/12 soir (13 écarts à −60 points, formules en retard sur stats.js) : à réparer avant de compter dessus. exceljs : `npm install exceljs@4` dans un dossier du scratchpad.
- Excel : `EXCELJS=<dossier> node outils/excel-stats.mjs` (exceljs n'est pas dans le dépôt ; ni Python ni LibreOffice sur le PC).

## Ta mémoire — fin de chaque tâche
Mettre à jour cette fiche : « État actuel » (nouvelles valeurs POINT, ce qui reste faible), nouvelles décisions de Louis, nouveaux pièges.
Une ligne datée par changement, pas de roman. Puis le dire au chef de projet.

## Journal des tâches
- 18/12 : fiche créée (aucun équilibrage fait par cette session).
- 18/12 : étape 1 (Tirelire vs toupie forte vs Endurance sans achat) : mesure seule, rien modifié. Piste recommandée : couper l'exponentielle des intérêts (décision de Louis). Script réutilisable (profils en JSON, env EXTRA / POINT_MULT / VIE_DEBUT / ILOG) : `D:\Projets\toupie-cafard-2-etudes\2026-12-18-tirelire-vs-forte\tournoi.mjs`.
- 18/12 : étape 1 bis (vie des cafards + poids des achats) : mesure, rien appliqué (hors fiche). Proposé : POINTS_ACHAT 0,5 → 1 + stats d'argent ÷2 dans POINT, renfort de vie 0,45 → 0,2 et ×1,025 par lancer. Rapport `docs/notes-sessions/2026-12-18-etape1bis-vie-et-achats.md`. Copie de src avec POINTS_ACHAT réglable (`v/`, env PA_K / ARGENT_DIV / VIE / SNAP) dans le même dossier d'études.
- 18/12 : étape 1 bis appliquée (k = 2, __AVANT_K2) ; vérifié tournoi, physique é6 (65/20/16 %), boutique PC + téléphone.
- 18/12 : étape 4 (bots) : Chance au-delà de 100 % apprise aux bots (offreBot) ; aucun bot n'y arrive en tournoi (places inchangées).
- 18/12 : étape 4 quater : offreBot suit la règle corrigée (prix d'un lot de Chance, achats comptés pour la Chance).
- 18/12 : étape 7 (parties exceptionnelles) : analyse seule. Définition : meneur ≥ 2× force médiane (é10 jeu / é6 réel). Actuel 4,6 / 0,8 % ; jackpot 2 % → 7,5 / 2,2 %. Piège : forceDuel NaN si Tours ≤ 0 (Hydre ~0,6 %). Copie instrumentée : toupie-cafard-2-etudes/2026-12-18-parties-exceptionnelles.
- 18/12 : Glisse de base 50 %/s, 0 % en 5 lots (POINT.glisse 1,17 après le budget). Physique : toupie de base 3,55 cafards/lancer (4,16), bord 59 % (89 %). Tournoi inchangé (le modèle des bots voit peu la Glisse).
- 19/12 : terrain pour les règles de combat : mesuré, rien appliqué. Aucun réglage de terrain (taille, cuvette, rail, cafards) ne dépasse 2,6 cafards/lancer (cible 4) : avec Glisse 50 %/s linéaire la toupie s'arrête en 2 s et ses coups valent K × vitesse. Script : toupie-cafard-2-etudes/2026-12-19-terrain.
- 20/12 : vie des cafards = 3 × 1,08^(étape − 1) (VIE_20_12, ancien : __VIE_AVANT_19_12 ; essai : __VIE_HAUSSE). Physique toupie de base : é1 2,67, é3 2,57, é6 1,41 cafards/lancer (loin de 4). Tournoi inchangé.
- 20/12 : hausse de vie choisie = 3 %/round (Louis a délégué le choix). Au-delà de 4 %, acheter des Lames ne fait plus tuer plus que la toupie de base (é6). Piège : les Lames pèsent peu contre les cafards (+12 à +20 % de cafards tués avec 15 à 27 points).
- 20/12 : POINT.glisse gardé à 1,17 (0 % pile à 5 lots) : le nombre de lots pour 0 % ne dépend PAS de la base (baisse = 1 − 0,057 × L). Avec Glisse dégressive + base 33 % : toupie de base 4,19 cafards/lancer à é1.
- 20/12 : argent des cafards par paliers après chaque duel (PALIERS_PRIME, ×2,81 à é9 ; ancien : __PRIME_LOG_20_12 ; essai : __PALIERS_PRIME). Un duel par étape (pas toutes les 3). Effet : la Ferme à cafards domine les parties longues (2,00) → à rééquilibrer (POINT nid/prime) si Louis le demande.
- 20/12 : Ferme à cafards ramenée par POINT.tornade 0,2 → 0,07 (ancien : __TORNADE_AVANT_20_12) : 2,00 → 3,05 en parties longues. Outil utile : valeur-points.mjs (parties réelles en dur ; pour les longues, copie temporaire avec MODE). Combo faible par forme (pas par point), Banquier/Orpailleur au fond pour une raison de stratégie, pas de POINT.
- 20/12 : banc de vraie physique ../toupie-cafard-2-etudes/2026-12-20-nid-physique/nid-onglet.js (window.__nid(profils, étapes, n) ; profil = part de Nid ou {stat: points en plus} ; morts horodatées → argent recalculé avec la vraie règle des chaînes). Résultats : 3 à 6,5 tués par lancer, bots −20 à −55 % ; Combo pas trop faible ; Nid 2 à 2,6× plus rentable que la Prime par point (propositions envoyées, rien appliqué).
- 20/12 : Flair retiré → tués −30 % (2,5 à 4,5 par lancer). POINT.nid 1 → 0,5 (ancien : __NID_AVANT_20_12) : Nid = Prime à ±10 % en physique.
- ⚠️ PIÈGE (20/12, erreur 80582bb) : comparer les stats À PRIX ÉGAL (en achats), JAMAIS à points égaux. Un achat ne donne pas toujours 1 point : le Nid donne 0,5 point par achat (MULT_NID, boutique.js:75-85), les raretés multiplient. Vérifier ce que donne UN achat avant de régler POINT. 80582bb (Nid 0,5) annulé : POINT.nid = 1, le 0,5 derrière __NID_05_20_12.
- 24/12 : bots du CLASSÉ selon le rang : `creerBot(nom, pointsRang)` + table REGLAGES_RANG (src/bots.js), sans rang = identique (0 écart / 20 000 graines). Simulation sans physique (3 joueurs + 5 bots, 800 parties) : débutant +1,2 pt/partie à Carton ; l'équilibre (0 pt) tombe vers Argent-Or (moyen), Platine (bon), au-delà de Maître (expert). Outil : `tests/equilibrage/bots-rang.mjs` (REGLAGES pour essayer une table). Le terrain n'a pas d'effet dans duelSimule : part gardée à 35 % à tous les rangs.
- 24/12 (suite, Louis : « pas des bots plus simples que les vrais joueurs ») : table REGLAGES_RANG relevée + bots variés (ECART_RANG 800). ⚠️ PIÈGE : la simulation supposait que le gagnant d'un vrai duel garde 20 à 70 % de sa vie ; mesuré en physique : 3,4 % en moyenne, 99 % des duels sous 14 %, 15 % d'égalités (`phys-reste-duel.js`). Toujours contrôler avec un « jumeau » (joueur tiré comme les bots) : il doit finir vers 4,5 (avant 6,95 ; maintenant 4,1). L'habileté du modèle est juste en physique (h 0,3 contre 0,7 : 80 % / 80 %) ; les écarts extrêmes sont un peu exagérés (94 % contre 80 %).
- 25/12, stats d'attaque (docs/EQUILIBRE-ATTAQUE.md, branche `equilibre-attaque`) : POINT laser 0,18, lames 2,1, feu 1,1, arc 0,18, toile 0,9 ; POIDS_DUEL recalé (`recaler-duel-bots.mjs`). Ne jamais recaler un poids seul : vérifier contre des duels de stratégies complètes. À trancher : Tourbillon (rien en duel), Rotation (malus des pièces), Hydre et Marathonien trop forts en physique.
- `excel-stats.mjs` réparé le 25/12, marche sans exceljs (`outils/mini-xlsx.mjs`).
- 25/12, mélange des gobelins B appliqué (branche `gobelins-plus-tot`) : `COMPOSITION_25_12` ; POIDS_CAFARDS reste calé sur l'ancien mélange (`compositionAvant`), corrigé par `rapportMelange(étape)`. Une prochaine recalibration doit mettre les deux à jour ensemble.
- 25/12 : « NaN tr/min » dans l'aide des stats corrigé (`CHOC.coutCafard`, physics.js, à la demande du chef de projet). Après tout changement de l'aide ou de POINT : `node tests/aide-stats.mjs` (branche `aide-nan`).
- 25/12 : succès du début (proposition, rien de codé) : `docs/SUCCES.md`, simulation `tests/equilibrage/succes.mjs`. Une pièce au choix pour un emplacement vide remplit la toupie en 3 parties (99 %) ; autant de boîtes simples : 14 %.
- 25/12 (suite, Louis : « on gagne que des boîtes », récompenses toujours aléatoires) : pièce au choix et écrous abandonnés. Conseillé : 1 boîte par succès (16). Débutant à 5 parties : 5,4/6. L'emplacement qui bloque est le lanceur (engrenage, ressort : peu de pièces), pas l'âme.
- 25/12 : mélange des gobelins (proposition, rien de codé) : `docs/MELANGE-GOBELINS.md`, outils `tests/equilibrage/melange-gobelins*.{mjs,js}`. Conseil : variante A, piégeur dès l'étape 3, primes inchangées. ⚠️ PIÈGE : `jouerLancerBot` ignore fuite, armure et pièges : changer le mélange sans le recaler donne aux bots jusqu'à +33 % d'or par lancer (étape 3), alors que la physique donne à peu près 0.
- 25/12 : Laser (proposition, rien de codé) : `docs/LASER.md`, banc `tests/equilibrage/phys-pouvoirs.js` (une stat seule, gobelins et duels). POINT.laser × 4 conseillé. ⚠️ PIÈGE : le modèle de duel des bots (`POIDS_DUEL`, 16/12) surestime le Laser (91 % à 10 points, 63 % en physique) : ne plus régler POINT avec lui sans le recaler. Arc 98 % à 10 points : trop fort.
- 25/12 (suite, Louis : « un tout petit peu plus tôt ») : 2e partie de `docs/MELANGE-GOBELINS.md`. Conseil : tout une étape plus tôt + 1 piégeur dès l'étape 4 (or −1 à −3 %, primes inchangées). Remplace le conseil « variante A ».
- 25/12, Rotation (branche `equilibre-rotation`, docs/EQUILIBRE-ATTAQUE.md) : POINT.puissance 0,8, posé AVANT le budget des pièces (sinon les malus donnent des tours négatifs). Après un POINT changé, comparer aussi les gobelins des bots à la physique (`phys-attaque.js`, tâche `c`) : leur modèle extrapolait les tours et gonflait l'argent du tournoi. Reste : Hydre sous-estimée par ce modèle (2,1 contre 4,4), augmentes de Rotation × 4, stats de tenue inégales.
- 25/12, Tourbillon : frein REFUSÉ, élan volé REFUSÉ (les deux réglages) ; ne plus les proposer. Stat contre les gobelins, jamais offensive en duel. Décision de Louis : attirer les gobelins un tout petit peu plus fort, pas plus loin → `CHOC.tornadeCafard` 1,2 (branche `equilibre-tourbillon-gobelins`, docs/EQUILIBRE-ATTAQUE.md). Argent du spécialiste ≈ 729 💰, au-dessus des autres (575-695) : à surveiller. Ne pas nommer les choix par des lettres pour Louis : une seule valeur, en mots simples.
- 26/12, 8 nouvelles pièces (branche `nouvelles-pieces`) : mesure par pièce et par cumul = `tests/equilibrage/nouvelles-pieces.mjs` (parties de bots) + vraie physique ; compatibilité = `tests/nouvelles-pieces.mjs`. Seule la Pointe hélice a été corrigée (Tourbillon 1,46 → 0,55, Équilibre 0 → 0,91) ; elle reste la pointe qui rapporte le plus chez les bots (+8 % sur la meilleure ancienne au niveau 5). La Vitalité ne compte pas dans le duel de la physique : juger une pièce de Vitalité à la place en partie. Une pièce de lanceur avec un malus plus fort que les autres change les points des pièces existantes : toujours recomparer les 95.
- 26/12, Traînée de feu (branche `feu-fixe`, docs/EQUILIBRE-ATTAQUE.md) : dégâts FIXES voulus par Louis (6 PV/s, 8 %/s, par passage) ; seul `POINT.feu` (0,2 s par point) règle la stat. La durée pèse bien plus que les dégâts : 0,3 s par point donnait la place 1,1, 0,15 s la place 6. Banc = `tests/equilibrage/feu.mjs` (preuves, mesures).
- 26/12, toile et pièges (branche `toile-pieges`, docs/EQUILIBRE-ATTAQUE.md) : une seule formule (`freiner`, physics.js), vitesse ÷ (1 + réglage × force × Inertie ÷ poids). L'arrêt net venait des PIÈGES (−100 % de vitesse), pas des toiles (−26 % au pire). Le poids de base est 100 g. Bancs : `tests/equilibrage/feu.mjs` modes `toile` et `pieges`.
- 26/12, Coup de pouce (branche `coup-de-pouce-equilibre`, docs/EQUILIBRE-COUP-DE-POUCE.md) : BASE_POUCE 0,2, POINT.pouce 1,3 ; le gain en gobelins plafonne vers une part de 0,5. Banc physique = `tests/equilibrage/pouce.mjs`. Bots : `GAIN_POUCE` (bots.js), à remesurer si base ou pente change. Reste : 4 à 8 points de Pouce font un peu perdre en duel (42-46 % contre rien) ; le modèle des bots sous-estime beaucoup l'Élan contre les gobelins (+6 % au lieu de +21 à +25 % à 8 points).
- 26/12, argent (branche `argent-glisse`, docs/ARGENT-GOBELINS.md) : paliers gelés à ×2,55 dès l'étape 6. La source de l'emballement = paliers × espèces (×4,5 à l'étape 6, automatique), puis Prime × dorés × Combo. Banc = `tests/equilibrage/argent-parties.mjs` (parties entières en vraie physique, option `vise` = bon joueur). Proposé, pas appliqué : supplément des espèces ÷ 2.
- 26/12, Glisse (branche `argent-glisse`, docs/EQUILIBRE-GLISSE.md) : POINT.glisse 1,17 → 0,585 (0 % à 30 points). Banc = `tests/equilibrage/glisse.mjs`. PIÈGE : forcer `__POINT` change aussi le budget des pièces (calculé avant) ; pour mesurer des PIÈCES, passer par l'interrupteur. Ne jamais modifier src/ pendant qu'une série enchaînée tourne : chaque lancement relit le code.
- 26/12 : Traînée de feu proportionnelle (branche `feu-proportionnel`) : force = poids ÷ 100 g × rotation à la pose ÷ 600 tr/min × Lames (`forceFeu`), référence 8 PV/s et 11 %/s, `POINT.feu` 0,19. Place 3,93 (Critique 4,03). Reste fort à 20 points sur toupie lourde (94 % des duels, Laser 88).
- 26/12 : Perte de vitesse (branche `perte-vitesse`) : `POINT.endurance` 0,0865 → 0,043. L'Endurance gagnait 90 % des duels à 10 points, 66 % maintenant. 0 % n'était jamais atteint en partie par cette stat : c'est la Glisse (0 % à 15 points). docs/EQUILIBRE-ENDURANCE.md
- 27/12, Coup de pouce en % (branche `pouce-valeurs`, docs/EQUILIBRE-COUP-DE-POUCE.md) : base 30 %, POINT.pouce 1,75 (+5 % par point), 8 pièces (111 en tout). PIÈGES : un malus ajouté à une pièce peut affaiblir d'AUTRES pièces (plafond commun, PENTES) : comparer toutes les pièces avant / après. Une mesure de pièce sans effet = vérifier que le banc compte les points des pièces. Effacer les anciens fichiers du scratchpad avant d'attendre un résultat.
- 27/12, grande passe (branche `grande-passe`, docs/GRANDE-PASSE-27-12.md) : 12 stats réglées, duels à points égaux contre une toupie ÉQUILIBRÉE (`pouce.mjs`, `GLOBALES=` pour essayer un réglage), places = `passe-places.mjs`. PIÈGES : une stat moyenne seule peut être énorme avec Poids + Lames + Rotation (Éclairs 95 %, Feu 93 %) : toujours mesurer aussi les combinaisons. Un gain par lancer se multiplie sur une partie (geste : +15 % par lancer, +46 % sur la partie) : juger l'argent en parties entières. Tout baisser vers l'égalité parfaite rend les stats de duel inutiles : garder le milieu du tableau comme repère.
- 27/12, Hydre et Feu : l'Hydre gagne 86 à 99 % de ses duels en VRAIE physique (le modèle des bots a raison). Règle éteinte `__USURE_PLUSIEURS` : +10 % d'usure par toupie en plus → 51 %. Un duel se joue surtout au temps de rotation : 10 % d'usure = 45 points de %. Le Feu dépend d'un délai (l'adversaire arrive dans les flammes après 1 s ou plus) : `POINT.feu` seul déplace la pente sans l'aplatir ; essai éteint `__FEU_DOUX`. `pouce.mjs` : CHARGES= (toupies complètes de `charges-etapes.mjs`) et REMPLACER= (essayer une règle sans toucher au jeu).
- 27/12 : Feu doux ALLUMÉ (`POINT.feu` 0,16, `FEU_REF.toupie` 0,06) ; avant : `__FEU_FORT_27_12`. `__USURE_PLUSIEURS` reste éteint, Louis décidera.
- 27/12, Lames déployables (branche `lames-valeurs`, docs/LAMES-DEPLOYABLES-VALEURS.md) : `POINT.deploie` 0,25 cm (place 4,1 en partie). La règle livrée annule la riposte (83 % de duels dès 0,05 cm) : à corriger dans physics.js avant de publier. Parfait : 99 % de duels à toupie égale, vaut ~30 points ; proposé : +10 %. `pouce.mjs` : `parfait`, `bonusParfait` (le jeu applique toujours FACTEUR_PARFAIT : le changer par `REMPLACER`). Équilibrer en duel ne suffit pas : toujours vérifier la place avec `passe-places.mjs`.
- 27/12, parfait (branche `parfait-cout`, docs/PARFAIT-COUT.md) : Louis refuse de baisser le +25 %, on règle par le COÛT. Zone 5 %, Précision × 2 (`PRIX_PROPRE`), malus de pièce moitié (`precisionMalus`), bots selon leur zone. Outils : `part-parfait.mjs` (part de parfaits), `passe-places.mjs` avec `PARFAIT='{"ms":50}'` et `PRIX=`. PIÈGE : une base plus fine RENFORCE la Précision à prix égal (les adversaires font moins de parfaits).
- 27/12, gros gobelins (branche `gros-gobelins-argent`, docs/ARGENT-GOBELINS.md) : supplément des espèces ÷ 2, arrondi garanti par `payer` (test : `tests/paie-gobelins.mjs`). −20 % à toupie égale mais −31 à −37 % sur une partie (moins d'achats → moins d'écrasés). Bots : `PRIME_CALEE` = primes du calage, ne pas y toucher ; seul `PART_SUPPLEMENT` suit. Outil : `mes.or1` de pouce.mjs = argent sans supplément, donc avant et après dans la même mesure.
