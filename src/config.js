// Réglages généraux de la partie. Tout ce qui sert à l'équilibrage est ici, pour pouvoir l'ajuster sans toucher au moteur.

export const VERSION = '0.1.0-proto';

// Le plateau est ROND (contre les cafards comme en duel) — en mètres
// Rayon du plateau : 60 cm contre les cafards ; en DUEL sur le terrain neutre, un peu plus petit (plus de contacts, Louis 29/11).
// Les autres terrains de duel gardent 60 cm. ARENE_R / RAIL_R / RAIL_XMAX sont des liaisons vivantes : rayonArene() les change.
// 17/12 (Louis : « le poids de base de la toupie : 100 g au lieu de 20 g ; les chiffres de l'atelier ne sont pas parlants ») : poids de la
// toupie de base. Tous les calculs utilisent poids ÷ MASSE_BASE : l'équilibrage ne change pas. Ancien : globalThis.__MASSE_20 = true (20 g).
export const MASSE_BASE = globalThis.__MASSE_20 ? 20 : 100;
// 18/12 (étape 4 bis) : formule d'un coup sur un cafard, partagée par physics.js (le jeu) et stats.js (l'affichage « en jeu ») — valeurs inchangées
// 28/12 (Louis) : MÊME FORCE DE COUP partout. Une toupie frappait un gobelin avec 5,655 et une toupie avec 40/6 = 6,667 (18 % de plus). Un seul coefficient,
// 40/6 ; tout ce qui blesse un gobelin ET la vie des gobelins montent du même rapport (× 1,1789) : autant de coups pour en battre un qu'avant, duels inchangés.
// Preuve : tests/meme-coup.mjs ; docs/MEME-COUP-28-12.md. Ancien jeu exact : globalThis.__COUP_DIFFERENT_AVANT_28_12 = true
const COUP_GOBELIN_AVANT = 2.6 * 1.45 * 1.5, COUP = 40 / 6;
// 29/12 (Louis : « que les différences de stats se ressentent un petit peu plus ») : tous les coups × 1,15, contre les gobelins comme contre les toupies ; la vie des gobelins ne bouge pas.
// Va avec les dégâts par achat (POINT, pieces.js) : ils baissaient seuls les gobelins tués. docs/REGLAGE-29-12.md. Avant : globalThis.__COUPS_AVANT_29_12 = true
// 29/12 (Louis : « lors des contacts, la différence de stats soit un petit peu plus marquante, c'est tout ») : docs/ECARTS-DUEL-29-12.md. Seulement avec les réglages du 29/12.
// attaque : dans un coup, ce que la toupie a en plus ou en moins de la toupie de base (Lames, Poids, Élan, Rotation) compte × attaque ; toupie de base inchangée, contre un gobelin aussi (combat.js, ecartAttaque)
// defense : l'effet de l'Inertie sur les chocs, contre un gobelin comme contre une toupie, × defense (combat.js, partRecue) ; ni l'usure ni les murs. Avant : globalThis.__ECARTS_AVANT_29_12 = true
// 30/12 (Louis : un achat commun de Lames doit ajouter environ 2 points de dégâts à un coup ; il en ajoutait 0,44) : attaque 2 → 7, defense 5 → 8, et les valeurs et prix
// de 17 stats recalés autour (REGLAGE_30_12, data/pieces.js). docs/GRAND-TABLEAU-30-12.md. TOUT le réglage d'avant, bots compris : globalThis.__ECARTS_AVANT_30_12 = true
export const ECARTS_30_12 = !['__ECARTS_AVANT_30_12', '__ECARTS_AVANT_29_12', '__COUPS_AVANT_29_12', '__DEGATS_ACHAT_AVANT_29_12', '__EQUILIBRAGE_AVANT_28_12', '__ANCIEN_17_12'].some(k => globalThis[k]);
export const ECARTS = globalThis.__ECARTS_AVANT_29_12 || globalThis.__COUPS_AVANT_29_12 ? { attaque: 1, defense: 1 } : { ...(ECARTS_30_12 ? { attaque: 7, defense: 8 } : { attaque: 2, defense: 5 }), ...globalThis.__ECARTS };
// 29/12 (Louis : « le blocage, il empêche que le contact avec le gobelin nous fasse perdre de la vitesse ») : même chance et même effet qu'en duel, la rotation
// perdue au contact est annulée (la toupie rebondit et frappe normalement). Seulement avec les réglages du 29/12. Avant : globalThis.__BLOCAGE_DUEL_SEUL = true
// 29/12 (Louis : « un gobelin en moins, ça devrait déjà être un gros désavantage […] au minimum 5 gobelins sur le terrain ») : un gobelin de Nid vaut DEUX fois plus
// (PRIX_PROPRE.nid = 2, data/pieces.js) : le malus de Nid d'une pièce retire deux fois moins de gobelins pour les mêmes bonus. Avant : globalThis.__NID_AVANT_29_12 = true
export const NID_29_12 = !globalThis.__NID_AVANT_29_12 && !globalThis.__COUPS_AVANT_29_12;
export const GOBELINS_MINI = NID_29_12 ? 5 : 1; // gobelins sur le bureau au début d'un lancer, quel que soit le Nid
export const BLOCAGE_GOBELINS = ECARTS.defense !== 1 && !globalThis.__BLOCAGE_DUEL_SEUL;
export const FORCE_COUPS = globalThis.__COUPS_AVANT_29_12 ? 1 : 1.15;
export const MEME_COUP = !globalThis.__COUP_DIFFERENT_AVANT_28_12;
export const RAPPORT_COUP = MEME_COUP ? COUP / COUP_GOBELIN_AVANT : 1;
export const DEGATS_BASE = 2.6 * RAPPORT_COUP; // 3,065 : base de l'Arc et du Laser contre un gobelin (2,6 avant le 28/12)
// 29/12 (Louis : « vérifier qu'aucune stat n'est différente entre les gobelins et les toupies ») : UN seul nombre par pouvoir, en dégâts : autant de PV à un gobelin que de % de
// rotation de départ à une toupie, comme un coup de contact. C'est le nombre des gobelins (inchangé pour eux) ; en duel, avant : Arc 2, Laser 3, Feu 6 par seconde. docs/MEMES-STATS-29-12.md
// Seulement avec les réglages du 29/12. Avant : globalThis.__POUVOIRS_AVANT_29_12 = true
export const POUVOIRS_UNIQUES = !globalThis.__POUVOIRS_AVANT_29_12 && !globalThis.__COUPS_AVANT_29_12;
// 29/12 (Louis : « vérifier qu'aucune stat n'est différente entre les gobelins et les toupies ») : une Toile ralentit un gobelin et une toupie par la MÊME formule,
// vitesse ÷ (1 + TOILE_FREIN × force) ; un gobelin compte comme une toupie de base (100 g, sans Inertie). 5 : au premier achat (3 points, force 0,60) le gobelin avance
// 4 fois moins vite, comme avant. Avant (gobelin toujours ÷ 4, toupie 0,03) : globalThis.__TOILE_AVANT_29_12 = true. Seulement avec les réglages du 29/12. docs/MEMES-STATS-29-12.md
export const TOILE_UNIQUE = !globalThis.__TOILE_AVANT_29_12 && !globalThis.__COUPS_AVANT_29_12 && !globalThis.__TOILE_AVANT_26_12;
export const TOILE_FREIN = 5;
// 30/12 (Louis : « Toile d'araignée, ça ne freine les toupies qu'en vitesse de déplacement, plus en vitesse de rotation ») : une toile lancée ne prend plus de rotation.
// Avant (− 1,3 % de la rotation de départ × la force) : globalThis.__TOILE_ROTATION_30_12 = true. Les pièges des gobelins ne changent pas.
export const TOILE_SANS_ROTATION = !globalThis.__TOILE_ROTATION_30_12 && !globalThis.__TOILE_AVANT_26_12;
export const LASER_BASE = 1.2 * DEGATS_BASE; // 3,679 : une ligne aussi longue que le rayon de l'arène, pour un Laser de 1
export const ROTATION_CAFARD = 400; // tr/min pour lesquels un coup sur un cafard vaut ×1 (5/12)
// 18/12 (Louis, étape 5 : « la Glisse peut être inférieure à 0 % : plus la toupie se déplace, plus elle gagne de la vitesse ») : un frottement
// NÉGATIF accélère la toupie ; garde-fou : sa vitesse de déplacement ne dépasse pas VITESSE_MAX_GLISSE (m/s, ≈ 1,6 × la vitesse de lancer de
// base 0,95) : 1,2 cm par sous-pas de 8 ms, bien moins qu'un rayon de toupie (4,6 cm) → ni traversée des bords ni chocs manqués.
// Ancien comportement (Glisse bloquée à 0 % de perte) : globalThis.__GLISSE_PLANCHER_0 = true
export const VITESSE_MAX_GLISSE = 1.5;
// 19/12 : RÈGLES DE COMBAT de Louis (docs/REGLES-COMBAT.md, src/combat.js). Constantes réglables, choisies pour donner le MÊME résultat
// qu'avant dans le cas de référence (toupie de base, 600 tr/min, lancée à fond à 0,95 m/s, 1er choc) :
// - K_CAFARD : avant, 2,6 × élan 1,45 × rotation 600/400 = 5,66 PV ; règle : K × 0,95 × 1 × 1 → K = 5,95
// - K_TOUPIE : avant, 40 × v × (600/600) tr/min ; règle : 600 × (K × v)/100 → K = 40/6 = 6,67
// - TAUX_MUR : 2 % de la rotation (comme BORDS.neutreRotation au lancer), × q de la stat Rebond (physics.js) ;
//   le taux de rebond = vitesse gardée au bord, s.vitesseBord (stat Rebond, base REBOND_BASE = 0,75).
// Ancien comportement : globalThis.__COMBAT_AVANT_19_12 = true
export const HAUSSE_PRIME_ROUND = globalThis.__HAUSSE_PRIME_ROUND ?? 1.1; // 19/12 : argent des cafards × 1,1 à chaque étape (CAFARDS.primeEtape) — remplacé le soir même par le logarithme, ci-dessous
// 19/12 soir (Louis : « en logarithme, dégressif ») : × (1 + A × ln(étape)), A = 0,1 / ln 2 pour garder +10 % à l'étape 2 (×1,16 à l'étape 3, ×1,33 à la 10, ×1,46 à la 25).
// ×1,1 cumulé : globalThis.__PRIME_EXPONENTIELLE = true ; 1 partout : globalThis.__PRIME_FIXE_17_12 = true
export const PRIME_LOG_A = globalThis.__PRIME_LOG_A ?? 0.1 / Math.LN2;
// - K_CAFARD_ROTATION (19/12 soir, Louis : contre un cafard, c'est le bord qui tourne qui frappe) : coup = K × (rotation ÷ rotation de lancer) × masse × lames ;
//   au lancer le rapport vaut 1, donc K = l'ancien 1er coup de la toupie de base (2,6 × 1,45 × 1,5 = 5,66 PV). Coup selon la vitesse (K_CAFARD) : globalThis.__COUP_CAFARD_VITESSE = true
// - V_REF, ROT_REF (21/12, formule unique de Louis) : vitesse de lancer (0,95 m/s) et rotation de lancer (600 tr/min) d'une toupie de BASE lancée à fond
// 27/12 (Louis : « lancer parfait, tu le laisses à 25 %. Par contre, […] il faut que la barre soit plus fine. Et […] que son coût en argent dans la boutique coûte
// plus cher ») : zone PARFAIT de départ = 5 % de la jauge (avant : 10 %). 1 point acheté l'élargit toujours de 1,25 % de la jauge ; un malus de PIÈCE en retire
// moitié moins (MALUS_ZONE), sinon 1 toupie de bot de haut niveau sur 5 n'avait plus de zone. Prix : PRIX_PROPRE (data/pieces.js, à côté de la table POINT). Docs : docs/PARFAIT-COUT.md
// Ancien (10 %, malus entiers, prix commun, bots) : globalThis.__PARFAIT_AVANT_27_12 = true
export const PARFAIT_AVANT = !!globalThis.__PARFAIT_AVANT_27_12;
export const ZONE_PARFAIT = PARFAIT_AVANT ? 0.1 : 0.05, MALUS_ZONE = PARFAIT_AVANT ? 1 : 0.5;
export const COMBAT = { FACTEUR_PARFAIT: globalThis.__PARFAIT_25_AVANT_29_12 ? 1.25 : 1.1 /* 29/12 (Louis : « On va le passer à 10 % en plus ») */, K_CAFARD: 5.95 * RAPPORT_COUP, K_TOUPIE: COUP * FORCE_COUPS, TAUX_MUR: 0.02, K_CAFARD_ROTATION: (MEME_COUP ? COUP : COUP_GOBELIN_AVANT) * FORCE_COUPS /* 28/12 : le même coup que K_TOUPIE */, V_REF: 0.95, ROT_REF: 600 };
// 19/12 (Louis : « on a 2 toupies, mais toutes les stats sont divisées par 1,2 ») : diviseur de l'augmente Jumelle (stats.js, diviserJumelle).
// Comportement d'avant (Jumelle sans aucun malus) : globalThis.__JUMELLE_SANS_DIVISEUR = true
// 19/12 (Louis : « calcule le diviseur qui équilibre au mieux », arrondi à 0,05) : tournoi 3 000 parties, place de ceux qui prennent la Jumelle
// (cible = moyenne des Prismes 4,5) : 1,05 → 2,3-2,4 · 1,06 → 3,3 · 1,07 → 4,9 · 1,08 → 6,4 · 1,1 → 7,4-7,5 · 1,2 → 7,6 ; 1,05 = le plus proche au pas de 0,05 (essai 1 : 1,2)
// 19/12 (décision de Louis) : 1,05 → 1,07 (place 4,9, proche de la moyenne des Prismes)
export const DIVISEUR_JUMELLE = globalThis.__DIVISEUR_JUMELLE ?? 1.07;
export const jumelleDivise = () => !globalThis.__JUMELLE_MALUS && !globalThis.__JUMELLE_SANS_DIVISEUR;
export const glisseNegative = () => !globalThis.__GLISSE_PLANCHER_0;
export const elanCoup = (vitesse, masse) => 1 + 0.45 * (vitesse / 0.95) * (masse / MASSE_BASE); // force d'impact (vitesse en m/s × poids)
// 30/12 (Louis : arène de 1,10 m → 1,00 m de diamètre, gobelins et duels) ; la toupie de base garde sa taille (Louis : plus de contacts et de rebonds) ; chaque point de Diamètre et la portée des Lames déployables (pieces.js) baissent du même rapport. Avant, pour le tout : globalThis.__ARENE_110_30_12 = true
export const ARENE_R_BASE = globalThis.__ARENE_06_21_12 ? 0.6 : !globalThis.__ARENE_110_30_12 ? 0.5 : 0.55 /* 21/12 (Louis : « Oui, 0,55 m ») : bureau ET duel 0,6 → 0,55 m ; ancien 0,6 : globalThis.__ARENE_06_21_12 = true */, ARENE_R_DUEL_NEUTRE = globalThis.__ARENE_DUEL ?? (globalThis.__ARENE_DUEL_035 ? 0.35 : ARENE_R_BASE); /* 20/12 (Louis : « la taille du terrain contre les cafards doit être la même qu'en défi ») : duel = bureau, 0,6 m ; ancien 0,35 : globalThis.__ARENE_DUEL_035 = true. */ /* 16/12 (Louis : éviter l'adversaire est trop facile, l'endurance qui fuit trop avantagée) : 0,4 → 0,35 — vraie physique, 600 duels : sans contact 18,7 → 15,8 %, la toupie d'endurance qui évite gagne 44 → 38 % (tests/equilibrage/phys-arene.js ; la cuvette, elle, supprimait TOUS les duels sans contact) */ // rayon de TOUTES les arènes de duel (6/12, Louis : plus petite = plus de contacts : 0,55 → 0,4, 2 → 3 contacts par duel) // 300 duels simulés : sans contact 30 % → 21 %
export let ARENE_R = ARENE_R_BASE;
export let RAIL_R = ARENE_R - 0.07; // le lanceur glisse sur un arc, près du bord
export const RAIL_ANGLE_BASE = (50 * Math.PI) / 180;
export let RAIL_ANGLE = RAIL_ANGLE_BASE; // en Mêlée : chacun sa part du bord (360° / nombre de joueurs) → angleRail() // l'arc va de −50° à +50° autour du bas (et du haut pour l'adversaire)
export let RAIL_XMAX = RAIL_R * Math.sin(RAIL_ANGLE);
export function angleRail(a) { RAIL_ANGLE = a; RAIL_XMAX = RAIL_R * Math.sin(Math.min(a, Math.PI / 2)); }
// 30/12 (Louis : « réduire la taille du bord trampoline pour qu'elle ait la même surface que le terrain de base ») : le plateau carré avait un demi-côté = rayon du rond,
// donc 27 % de surface en plus. Demi-côté = rayon × √π ÷ 2 (0,886) : même surface ; les lanceurs avancent d'autant. Avant : globalThis.__CARRE_AVANT_30_12 = true
export const PART_CARRE = globalThis.__CARRE_AVANT_30_12 ? 1 : Math.sqrt(Math.PI) / 2;
export let BORD_R = ARENE_R; // du centre au bord le plus proche (rond : le rayon ; carré : le demi-côté)
export function rayonArene(r, carre = false) { ARENE_R = r; BORD_R = r * (carre ? PART_CARRE : 1); RAIL_R = BORD_R * (0.53 / 0.6); RAIL_XMAX = RAIL_R * Math.sin(RAIL_ANGLE); } // tout à l'échelle
// Position du rail pour une abscisse x (bas = côté joueur, z positif ; haut = côté adversaire)
export const railZ = (x, haut = false) => (haut ? -1 : 1) * Math.sqrt(Math.max(0, RAIL_R * RAIL_R - x * x));
// Anciennes dimensions (cadrage de la caméra)
export const DESK_X = ARENE_R_BASE;

// La partie
export const PARTIE = {
  joueurs: 8, // toi + 7 bots (matchmaking complété par des bots)
  vies: 5, // (ancien système, plus utilisé : voir pv)
  // POINTS DE VIE en % (Louis, 30/11) : un duel perdu fait perdre le % de rotation qui reste aux toupies gagnantes (additionné
  // si elles sont plusieurs : leur moyenne), au moins degatsMin, puis ×2 à partir de l'étape 6 ; égalité : les deux perdent degatsMin.
  pv: 100, degatsMin: globalThis.__PERTE_MIN_ESSAI ?? 5 /* 29/12 : autre valeur dans la partie d'essai seulement (?perte=10, index.html) */, multDegats: e => (e >= 6 ? 2 : 1), // 5/12 (Louis) : X % de vie restante au gagnant = X PV, × 2 à partir de l'étape 6 ; 7/12 (Louis) : minimum 5 PV remis
  // Une étape = 3 LANCERS contre les cafards (un lancer par manche, boutique entre chaque), puis 1 duel.
  cycle: ['cafards', 'cafards', 'cafards', 'duel'],
  // À partir de l'étape 8, l'économie est en place : plus que 2 lancers contre les cafards avant le duel (Louis, 28/11)
  etapeCourte: 8,
  // Un duel perdu coûte 1 vie, 2 vies à partir de l'étape 6, 3 à partir de l'étape 10 (Louis, 27-28/11 : parties trop longues)
  degatsDuel: e => (e >= 6 ? 2 : 1), // 5/12 (Louis) : ×2 à partir de l’étape 6, pas d’autre multiplicateur (avant : ×3 dès l’étape 10)
  // Argent de départ : choisir un terrain de duel coûte tout l'argent de départ.
  // 9/12 (Louis : « perdre 8, ce n'est pas un problème ») : 8 → 15 (38 % de l'argent avant le 1er duel, ~5 achats de base ; Tirelire :
  // +37 % seulement dans le pire cas — toupie 100 % Tirelire niv 5 qui garde tout sans jouer ; 20 ferait +63 %). tests/equilibrage/argent-depart.mjs
  argentSansTerrain: 15,
  argentAvecTerrain: 0,
  // Temps limités (le jeu sera en ligne : personne ne doit attendre)
  tempsLancer: 15, // s pour lancer (cafards) ; au-delà, la toupie part toute seule
  tempsLancerDuel: 7, // s pour lancer en duel : les deux lancers partent ENSEMBLE quand les deux joueurs ont lancé
  accelererApres: 8, // 3/12 (Louis : agréable, pas trop long, sans brider les toupies) : // s après le lancer : si une toupie tourne encore, le temps accélère…
  accelerationMax: 8, // …progressivement, jusqu'à ×8
  accelCafards: !globalThis.__ANCIEN_17_12 && !globalThis.__ARRET_300S ? [[1.5, 2], [4, 3], [30, 10], [60, 100]] /* 17/12 soir (Louis) : quand le lancer devient trop long, ×10 dès 30 s puis ×100 dès 60 s (la rampe passe déjà par ×5 vers 15 s) */ : [[1.5, 2], [4, 3]], // 8/12 (Louis : beaucoup de joueurs attendent les autres) : contre les cafards, ×2 dès 1,5 s après le lancer, ×3 dès 4 s (puis la rampe jusqu'à ×8)
  tempsBoutique: 25, // s pour faire ses achats entre deux manches ; au-delà, on passe à la suite
  dureeMaxDuel: 300, // garde-fou anti-bug seulement (s de jeu) : sans contact, toute toupie tombe au bout de (100 % − seuil) ÷ perte par seconde
  // 7/12 (Louis : « gros zoom sur la toupie qui tombe, animation épique, toupie winner, puis les dégâts ») : fin de duel en 3 temps
  ralentiChute: 0.22, dureeRalentiChute: 2300, /* 14/12 : 1500 → 2300 ms, la chute et sa cause se voient avant le verdict */ // 8/12 (Louis : « un slow-mo au moment où la toupie tombe ») : à la 1re chute, le temps passe à ×0,25 pendant 1,5 s (réelles), caméra collée à la toupie qui tombe
  finChute: 600, // ms : 1) après le verdict, gros plan sur la toupie qui finit de tomber (1100 avant le 8/12 : le ralenti la montre déjà)
  finVainqueur: 1700, /* 14/12 : 1400 → 1700, le verdict seul à l'écran */ // ms : 2) gros plan sur la gagnante, « VICTOIRE » épique ; 3) puis les PV (animerPV, main.js : ~5,6 s)
  dureeFinDuel: 8600, // ms : les 3 temps en tout, avant le bilan (5600 avant le 7/12, 8100 avant le 8/12 : le % s'affiche sur la toupie gagnante puis se draine vers la vie du perdant)
  fenetreEgalite: globalThis.__EGALITE_03 ? 0.3 : 0.1, // s : deux toupies qui tombent à moins de 0,1 s d'écart = égalité (les deux joueurs perdent leurs vies). 18/12, décision de Louis : 0,3 → 0,1 (nul presque impossible). Ancien : globalThis.__EGALITE_03 = true
};

// Les cafards. Avant CHAQUE lancer, le bureau est rempli jusqu'à sa capacité (10 + Nid) : les survivants restent
// (avec leurs blessures), on complète avec des nouveaux. n = numéro du lancer contre les cafards (1, 2, 3…),
// etape = 1 + nombre de duels passés. Après chaque duel, les cafards ÉVOLUENT (voir src/data/cafards.js).
// 17/12 (Louis : « les augmentes ont beaucoup augmenté la progression, il faut que les cafards soient plus durs à tuer ») :
// globalThis.__ANCIEN_17_12 = true → cafards, Chance et Multi-lancer d'avant.
export const EQUILIBRE_17_12 = !globalThis.__ANCIEN_17_12;
// 18/12 (Louis : « baisser un peu la progression de la vie des cafards, surtout au début ») : renfort du début 0,45 → 0,2 et ×1,03 → ×1,025 par lancer
// (vie é1 4,1 → 2,8 · é3 3,8 → 3,0 · é10 11,4 → 8,3). Ancien : globalThis.__AVANT_K2 = true
export const VIE_K2 = globalThis.__AVANT_K2 ? { renfort: 0.45, lancer: 1.03 } : { renfort: 0.2, lancer: 1.025 };
export const VIE_20_12 = { depart: 3 * RAPPORT_COUP /* 28/12 : 3 → 3,537 (même coup partout) */, hausse: +(globalThis.__VIE_HAUSSE ?? 0.03) }; // 20/12 : vie des cafards (voir CAFARDS.vieCafard) ; hausse = % par round (Louis : 8 % « beaucoup trop » → 3 % en attendant sa valeur)
// 20/12 : argent des cafards par paliers, un facteur après chaque duel contre un joueur (voir CAFARDS.primeEtape) ; produit ×2,81 après 8 duels (étape 9), puis plus rien
export const PALIERS_PRIME = globalThis.__PALIERS_PRIME ?? (globalThis.__PALIERS_AVANT_26_12 ? [1.35, 1.3, 1.2, 1.12, 1.08, 1.05, 1.03, 1.02] : [1.35, 1.3, 1.2, 1.12, 1.08]);
// 26/12 (Louis : « à partir du moment où on est à l'étape 6, donc que les dégâts x2 sont lancés, les cafards ne gagnent plus de pourcent d'argent ») :
// cinq paliers seulement, ×2,55 à partir de l'étape 6. Avant (huit paliers, ×2,81 à l'étape 9) : globalThis.__PALIERS_AVANT_26_12 = true
// 29/12 (Louis : « juste 1%. Après l'étape 6. ») : après le dernier palier, chaque étape ajoute 1 % de l'argent de l'étape 6, toujours la même somme (en ligne droite) :
// gobelin normal 3,82 💰 à l'étape 6, 4,36 à l'étape 20. Avant (plus aucune hausse) : globalThis.__ARGENT_FIXE_ETAPE_6 = true
export const HAUSSE_APRES_PALIERS = globalThis.__ARGENT_FIXE_ETAPE_6 || globalThis.__PALIERS_AVANT_26_12 ? 0 : 0.01;
export const REGLAGE_17_12 = { vieEtape: 1.08, /* 17/12 soir (Louis : « par rapport à hier soir, la vie des cafards monte trop, un petit peu plus doux, rien d'autre ») : on repart de la formule d'hier soir (1,12 par étape) adoucie à 1,08 ; les essais du jour (1,03, puis vie linéaire par manche) sont annulés */ /* 17/12, 3e avis de Louis (vraie partie) : un peu moins dur, 1,2 → 1,12 ; 4e avis (« c'est peut-être mes choix ») : mesuré en vraie physique, à 1,12 même une toupie de base équilibrée tombe de 33 % à 16 % de cafards tués entre l'étape 3 et 11 ; à 1,03 elle reste stable (~27 %) et la toupie argent tue moins (8–12 %) mais gagne autant ou plus : 1,12 → 1,03 (sans le creux de l'étape 4 d'avant) */ primeEtape: 0.15, vieDepart: 4.3, vieManche: 0.055, /* 17/12 soir (Louis : « à la limite d'un peu trop dur », adoucir un tout petit peu) : 4,5 et 0,06 → 4,3 et 0,055 (−4 à −9 %) ; 1er essai 0,08 avec Lames +8 % */ ...(globalThis.__REGLAGE_17_12 || {}) }; // réglables par les tests
export const CAFARDS = {
  capacite: 10, // cafards sur le bureau au début de chaque lancer (+ Nid)
  multDore: 1.8, // un cafard doré (stat Chance 🍀) rapporte +80 % ; depuis le 29/11 ce bonus S'AJOUTE à celui du Combo (il se multipliait)
  // +12 % de vie par étape jusqu'à l'étape 3, puis +6 % (les parties durent maintenant 7 étapes et plus)
  // 9/12 (Louis : au début, tout mourait en un coup, une toupie à argent + Engrenage double faisait ~70 💰 au 1er tour) : renfort du DÉBUT
  // ×2,35 à l'étape 1, ×1,9 à l'étape 2, ×1,45 à l'étape 3, puis comme avant. Un coup au lancer d'une toupie de base (~5,6) tue encore
  // un cafard de l'étape 1 (4 PV), mais en cours de lancer (~2,5-3) il en faut 2 ; une toupie lente et faible (lanceur double) en faut 3.
  // 17/12 : après l'étape 3, +15 % de vie par étape (avant : +6 %) : les joueurs grandissent bien plus vite depuis les augmentes
  // 17/12 : plus de creux à l'étape 4 (le renfort de début s'arrêtait d'un coup : 3,1 → 2,6 PV) : à partir de l'étape 3, × vieEtape par étape
  // 17/12, 5e avis de Louis : « la toupie de base, avec un lancer parfait, tue les cafards du début ; puis il faut un peu d'amélioration en
  // dégâts pour tuer en un coup ceux du round 2, etc. » → vie LINÉAIRE par manche (lancer n) : 4,5 à la 1re manche (le 1er coup d'un lancer
  // parfait de la toupie de base fait 4,9 à 5,9, médiane 5,5 : mesuré), +8 % de la vie de départ par manche ; 1 point de Lames = +8 % de
  // dégâts (POINT.lames, pieces.js) : un point de Lames rattrape une manche. Les espèces (gros ×2,2, blindé…) gardent leur multiplicateur.
  // Ancien calcul (étapes ×1,03 puis ×1,12, et ×1,03 par lancer) : globalThis.__VIE_ETAPES = true.
  // 20/12 (Louis) : vie = VIE_20_12.depart × (1 + VIE_20_12.hausse)^(étape − 1) : 3 PV au round 1, puis le même petit % à chaque round,
  // sans palier ni hausse par lancer (la vie est la même pendant tout un round). Ancienne courbe : globalThis.__VIE_AVANT_19_12 = true
  vieCafard: (n, etape) => EQUILIBRE_17_12 && !globalThis.__VIE_AVANT_19_12 && !globalThis.__VIE_LINEAIRE ? VIE_20_12.depart * Math.pow(1 + VIE_20_12.hausse, etape - 1) : EQUILIBRE_17_12 && globalThis.__VIE_LINEAIRE /* essai du 17/12 (vie linéaire par manche), annulé le soir */ ? RAPPORT_COUP * REGLAGE_17_12.vieDepart * (1 + REGLAGE_17_12.vieManche * (n - 1)) : EQUILIBRE_17_12 ? RAPPORT_COUP * 1.7 * (etape < 3 ? (1 + VIE_K2.renfort * (4 - etape)) * Math.pow(1.12, etape - 1) : (1 + VIE_K2.renfort) * 1.12 * 1.12 * Math.pow(REGLAGE_17_12.vieEtape, etape - 3)) * Math.pow(VIE_K2.lancer, n - 1) :
    RAPPORT_COUP * 1.7 * (etape < 4 ? 1 + 0.45 * (4 - etape) : 1) * Math.pow(1.03, n - 1) * Math.pow(1.12, Math.min(etape, 3) - 1) * Math.pow(EQUILIBRE_17_12 ? REGLAGE_17_12.vieEtape : 1.06, Math.max(0, etape - 3)),
  prime: 1.5, // 4/12 : revenu à 1,5 (bonus dégressifs : 3,2 cafards par lancer, comme avant) ; 3/12 : 1,5 → 1,2 (les toupies tournent plus longtemps : 3,2 → 4,0 cafards par lancer, même argent qu'avant) — 💰 par cafard normal (les autres espèces rapportent plus ; les centimes sont gardés)
  // 17/12 soir (Louis) : « un cafard de base qui donne 1 gold en donne 1 à la vague 30 » : plus de hausse de l'argent par étape (l'argent monte avec les espèces plus grosses). Ancien : globalThis.__PRIME_ETAPE = true
  // 19/12 (Louis : « augmenter l'argent que rapportent les cafards de 10 % à chaque round ») : × HAUSSE_PRIME_ROUND^(étape − 1), cumulé
  // (le round = l'étape affichée au joueur). Ancien (1 partout, 17/12) : globalThis.__PRIME_FIXE_17_12 = true
  // 20/12 (Louis : « après chaque duel contre un joueur, l'argent des cafards est multiplié d'un coup, de moins en moins ») : × PALIERS_PRIME[k] après
  // le k-ième duel. Un duel clôt chaque étape (PARTIE.cycle) : avant l'étape e, e − 1 duels ont été joués (joueur et bots). Ancien (logarithme) : globalThis.__PRIME_LOG_20_12 = true
  primeEtape: etape => EQUILIBRE_17_12 && !globalThis.__PRIME_ETAPE && !globalThis.__PRIME_FIXE_17_12 && !globalThis.__PRIME_EXPONENTIELLE && !globalThis.__PRIME_LOG_20_12 ? PALIERS_PRIME.slice(0, Math.max(0, etape - 1)).reduce((m, a) => m * a, 1) * (1 + HAUSSE_APRES_PALIERS * Math.max(0, etape - 1 - PALIERS_PRIME.length)) : EQUILIBRE_17_12 && !globalThis.__PRIME_ETAPE ? (globalThis.__PRIME_FIXE_17_12 ? 1 : globalThis.__PRIME_EXPONENTIELLE ? HAUSSE_PRIME_ROUND ** (etape - 1) : 1 + PRIME_LOG_A * Math.log(Math.max(1, etape))) : 1 + (EQUILIBRE_17_12 ? REGLAGE_17_12.primeEtape : 0.2) * (etape - 1), // 17/12 : +15 % par étape (avant : +20 %, l'argent s'emballait) // les cafards évolués rapportent plus : investir dans la toupie reste rentable
};

// Boutique : nombre d'offres tirées au hasard à chaque manche (0 = tout afficher) et prix pour relancer
// La relance coûte de plus en plus cher dans une même boutique (2, 3, 5, 7, 10…), puis redevient à 2 à la manche suivante.
// Relance : 1, 2, 3, 5, 8, 13… 💰 (suite de Fibonacci) ; elle repart à zéro à chaque manche
const fibo = n => { let a = 1, b = 2; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
export const BOUTIQUE = { offres: 4, relance: fibo };

// Rareté des offres de la boutique : plus de niveaux gagnés (effet ×1,5 / ×2 / ×3) pour un prix ×1,3 / ×1,6 / ×2,2 (boutique.js).
// La stat « Chance » (🎲) rend les raretés hautes plus fréquentes.
export const RARETES_OFFRE = [
  { id: 'commune', nom: 'Commune', mult: 1, poids: 76, couleur: '#b2bec3' },
  { id: 'rare', nom: 'Rare', mult: 1.5, poids: 18, couleur: '#3fa7ff' },
  { id: 'epique', nom: 'Épique', mult: 2, poids: 5, couleur: '#b36bff' },
  { id: 'legendaire', nom: 'Légendaire', mult: 3, poids: 1, couleur: '#ffb52e' },
];
// Mythique : réservée au Multi-lancer (une toupie de plus, c'est énorme) ; jamais tirée pour les autres offres (poids 0)
RARETES_OFFRE.push({ id: 'mythique', nom: 'Mythique', mult: 1, poids: 0, couleur: '#ff4fd8' });
export const RARETE_OFFRE = Object.fromEntries(RARETES_OFFRE.map(r => [r.id, r]));
// Chance qu'une offre de la boutique soit le Multi-lancer mythique : 0,5 % par offre, ×(1 + 0,25 par niveau de Chance 🎲)
export const chanceMythique = (veine = 0) => 0.005 * (1 + (RARETE_PALIERS ? 0.08 /* même effet par point qu'avec POINT.veine = 2 */ : EQUILIBRE_17_12 ? 0.05 : 0.25) * Math.max(0, veine)); // 17/12 (Louis : « trop rapidement 5 toupies par joueur ») : la Chance 🎲 aide 5 fois moins (avant : +25 % par niveau) // 15/12 (audit, Louis) : plus de plafond à 25 niveaux // 9/12 (Louis : le mythique doit être plus rare que le légendaire) : 1,5 % → 0,5 % par offre
// Chaque niveau de Chance : les raretés hautes pèsent plus, la commune moins, LINÉAIREMENT (mêmes valeurs qu'avant jusqu'à 14 niveaux).
// 15/12 (audit, Louis : aucune stat n'a de maximum) : plus de plafond à 25 niveaux ni de plancher à 15 % ; comme toute probabilité,
// au-delà de 100 % c'est « toujours » : vers 17 niveaux, plus aucune offre commune.
const BONUS_CHANCE = [-0.06, 0.15, 0.3, 0.5, 0];
// 17/12 soir (Louis : « si quelqu'un investit énormément dans la Chance, il n'a que des légendaires, mais très très improbable ;
// pas de plafond à 100 % ») : modèle par PALIERS. Chaque offre a un « palier » (commune 0-1, rare 1-2, épique 2-3, légendaire 3+, tiré
// selon les poids 76/18/5/1) ; la Chance le DÉCALE vers le haut de DECALAGE_CHANCE × veine (linéaire). Décalage 1 : plus aucune commune ;
// 2 : plus que des épiques et légendaires ; 3 : 100 % légendaires. La force d'un point se règle dans la table POINT (POINT.veine,
// src/data/pieces.js), qui s'applique aussi aux pièces. Ancien modèle (poids qui grossissent) : globalThis.__RARETE_POIDS = true.
const RARETE_PALIERS = EQUILIBRE_17_12 && !globalThis.__RARETE_POIDS;
export const DECALAGE_CHANCE = 0.1;
// 18/12 (Louis, étape 4) : la Chance 🎲 à 100 % (décalage de 3 paliers = que des légendaires). Au-delà, un achat de Chance ne monte plus
// la Chance : il donne ses points × MULT_CHANCE_AU_DELA (×3,5, un peu mieux que le légendaire ×3) à une AUTRE stat tirée au hasard,
// montrée sur l'offre, au prix d'un achat de Chance et compté pour la Chance (18/12, Louis : le prix de la stat tirée ne monte pas). Ancien comportement (la Chance monte toujours) : globalThis.__CHANCE_PLAFOND = true
export const MULT_CHANCE_AU_DELA = 3.5;
export const pctChance = veine => Math.max(0, veine) * DECALAGE_CHANCE / 3; // 1 = 100 % (veine = stat calculée, en niveaux d'effet)
export const chanceAuDela = veine => !globalThis.__CHANCE_PLAFOND && pctChance(veine) >= 1 - 1e-9;
function raretesPaliers(x) {
  const P = RARETES_OFFRE.slice(0, 4).map(r => r.poids), tot = P.reduce((a, b) => a + b, 0), r = [0, 0, 0, 0, 0];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { // palier i (largeur 1) décalé de x, recoupé avec le palier j (le légendaire va jusqu'à l'infini)
    const a = i + x, b = i + 1 + x, hi = j === 3 ? Infinity : j + 1;
    r[j] += (P[i] / tot) * Math.max(0, Math.min(b, hi) - Math.max(a, j));
  }
  return r; // probabilités (commune, rare, épique, légendaire, mythique = 0)
}
export function poidsRaretes(veine = 0) {
  const L = Math.max(0, veine);
  if (RARETE_PALIERS) return raretesPaliers(DECALAGE_CHANCE * L);
  // 17/12 : la Commune baisse de façon MULTIPLICATIVE (× e^(−0,06 L)) : il en reste toujours (avant : 0 dès 17 niveaux)
  if (EQUILIBRE_17_12) return RARETES_OFFRE.map((r, i) => r.poids * (i === 0 ? Math.exp(BONUS_CHANCE[0] * L) : Math.max(0, 1 + BONUS_CHANCE[i] * L)));
  return RARETES_OFFRE.map((r, i) => r.poids * Math.max(0, 1 + BONUS_CHANCE[i] * L));
}
export function tirerRarete(veine = 0) {
  const w = poidsRaretes(veine), tot = w.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot;
  for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return RARETES_OFFRE[i].id;
  return 'commune';
}
// Probabilité d'avoir mieux que commune (affichée dans la stat Chance)
export const probaMieux = veine => { const w = poidsRaretes(veine); return 1 - w[0] / w.reduce((a, b) => a + b, 0); };

// Économie entre les manches
export const ECONOMIE = {
  revenuManche: globalThis.__REVENU_MANCHE ? 2 : 0, // 💰 donnés à chaque fin de manche ; 17/12 soir (Louis) : supprimé (avant : 2 → globalThis.__REVENU_MANCHE = true)
  // 17/12 (Louis) : les intérêts de la Tirelire se touchent en appuyant sur PRÊT, sur l'argent qui reste APRÈS les achats
  // (false = ancien : à la fin de la manche, sur l'argent avant la boutique)
  interetsAuPret: true,
  interetPour: 5, // (obsolète depuis le 8/12 : intérêts = argent gardé × taux, sans plafond, voir interets() dans stats.js)
  // Un duel ne rapporte ni ne coûte d'argent : il ne fait perdre que des vies.
};

// 26/12 : invitation permanente du serveur Discord (seul endroit où l'écrire)
export const DISCORD = 'https://discord.gg/Wjb8jkzSrG';
