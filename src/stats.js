// Les stats de la toupie : TOUTES celles de Toupie contre Cafards (jeu 1), avec les mêmes noms et la même
// logique (des niveaux qui se convertissent en valeurs réelles : secondes, cm, grammes, tr/min…).
// Les pièces donnent des niveaux (+ ou −), la boutique en partie en ajoute.
import { PENTE_GLOBALE, PIECE, PIECES, SLOTS, niveauxPiece, NIVEAU_PIECE_MAX, POINT, PORTEE_TOURBILLON, PIECES_PLANCHER } from './data/pieces.js';
import { ecartAttaque, partRecue } from './combat.js';
import { ECARTS, ECARTS_30_12, TOILE_UNIQUE, TOILE_FREIN, TOILE_SANS_ROTATION, POUVOIRS_UNIQUES, LASER_BASE, probaMieux, poidsRaretes, DECALAGE_CHANCE, CAFARDS, MASSE_BASE, pctChance, MULT_CHANCE_AU_DELA, DEGATS_BASE, ROTATION_CAFARD, elanCoup, VITESSE_MAX_GLISSE, glisseNegative, DIVISEUR_JUMELLE, PALIERS_PRIME, HAUSSE_APRES_PALIERS, jumelleDivise, PARFAIT_AVANT, ZONE_PARFAIT, MALUS_ZONE, COMBAT, RAPPORT_COUP, MEME_COUP, BLOCAGE_GOBELINS, GOBELINS_MINI } from './config.js';
// 26/12 (Coup de pouce) : réglé par l'Équilibreur (docs/EQUILIBRE-COUP-DE-POUCE.md ; avant : base 0,5). Tout le monde a le geste (base) ; la stat le rend plus fort.
// Base basse exprès : le gain en gobelins plafonne vers une part de 0,5 ; en partant de 0,5, les points n'ajoutaient presque rien.
// À points égaux, il doit rendre moins de vitesse que l'Élan (mesure : tests/pouce-vs-elan.mjs).
// 27/12 (Louis : « Le coup de pouce doit être en % de l'élan de base » ; « La toupie de base doit avoir un coup de pouce moyen ») :
// le geste AJOUTE part × élan de base (plus bas) ; toute toupie a la part MOYENNE sans aucun point, les points la montent ou la baissent
// en linéaire, jamais sous 0 (plus de plafond à 100 %). POUCE_MOYEN : réglé en vraie physique (docs/EQUILIBRE-COUP-DE-POUCE.md).
// Ancienne règle (base 0,2, plafond 100 %, vitesse remplacée) : globalThis.__POUCE_AVANT_27_12 = true
export const POUCE_MOYEN = 0.3; // 27/12 : 30 % de l'élan de base (le changer = changer aussi PENTES.pouce, src/data/pieces.js)
const avantPouce = () => !!globalThis.__POUCE_AVANT_27_12;
// 27/12 soir (Louis : « quand j'améliore l'élan, je veux pas que le coup de pouce soit amélioré aussi ») : la poussée = part × ÉLAN DE BASE,
// celui d'une toupie sans aucun point : ni l'Élan, ni la jauge, ni le parfait ne la changent.
// Coup de pouce calculé sur l'élan du LANCER, donc renforcé par l'Élan et le parfait (avant le 27/12 au soir) : globalThis.__POUCE_ELAN_LANCER_27_12 = true
export const pouceSurLancer = () => avantPouce() || !!globalThis.__POUCE_ELAN_LANCER_27_12;
let elanBase = 0;
export const elanDeBase = () => elanBase ||= calculer({}).vitesse; // calculé une fois, jamais recopié
export const BASE_POUCE = avantPouce() ? 0.2 : POUCE_MOYEN, PENTE_POUCE = 0.05;
const apresBord = () => globalThis.__AMPLI_UNE_CHARGE ? 'au prochain coup après un bord' : 'par bord touché, au prochain coup'; // 27/12 soir : Amplification (charges cumulées)

export const GROUPES = [
  { id: 'toupie', nom: 'Toupie', icone: '🌀' },
  { id: 'lanceur', nom: 'Lanceur', icone: '🚀' },
  { id: 'bureau', nom: 'Bureau (économie)', icone: '🪑' },
];

// special : pouvoir à 0 par défaut (affiché « — » tant qu'on ne l'a pas)
// Bobine Tesla : nombre de tours de toupie pour charger un éclair (600 tr/min à vitesse moyenne → 1 éclair / 3 s)
export const TOURS_ECLAIR = 1800;
// Lance-toile : nombre de tours pour tisser et lancer une toile (600 tr/min à vitesse moyenne → 1 toile / 4 s)
export const TOURS_TOILE = 2400;
// Vitalité (30/11, Louis) : PV de départ en plus, apportés seulement par des pièces
// Rebond (30/11, Louis) : la stat CONSERVE LA ROTATION aux bords. Perte par choc contre un bord : 2 % de base
// 5/12 (Louis : « on finit souvent collé contre un mur ») : Rebond de base 60 % → 75 % de vitesse gardée au bord
export const REBOND_BASE = 0.75;
// 8/12 (Louis) : sur un bord NORMAL, la toupie peut théoriquement accélérer (vitesse gardée > 100 %), mais il faut énormément de Rebond :
// pente 4× plus faible que celle de la rotation → 100 % vers 58 niveaux de Rebond (pente globale 0,57). Les bords trampoline, eux, accélèrent toujours.
export const PENTE_VITESSE_BORD = 0.01;
const BORDS_TRAMPOLINE = 0.05; // = BORDS.trampolineGain (physics.js) : gain de vitesse par bande trampoline au Rebond de base
export const perteBord = s => 0.02 * (1 - s.rebond) / (1 - REBOND_BASE); // rotation perdue par bord (physics.js : BORDS.neutreRotation × q), linéaire
export const PV_PAR_VITALITE = 2; // (30/11 : 3, puis 0,8 avec 40 PV ; 2 avec 100 PV)
// Tirelire : historique — 7/12 intérêts plafonnés (fin des 406 000 💰 sans jouer) ; 8/12 (Louis) : plus aucun plafond, option A (taux bas × argent gardé).
export const TIRELIRE_PAR_NIVEAU = 0.25; // 7/12 : 0,35 → 0,25 (Louis : la génération d'argent reste trop forte ; tournoi des stratégies) // 0,25 → 0,35 (30/11, Louis : encore un peu faible) ; s'applique au plafond depuis le 7/12
// 8/12 (Louis : aucune stat n'a de maximum, option A) : intérêts = argent gardé × taux, SANS plafond ; taux de base bas (5 %/manche),
// la Tirelire le monte de façon linéaire. Les intérêts se cumulent (on garde plus → on gagne plus) : c'est le prix de la Tirelire qui équilibre.
export const TAUX_INTERET = 0.05;
// 16/12 nuit (Louis : « on génère 200 000 💰 par manche, on n'a même pas le temps de dépenser : pas de jouabilité ») : SEULS les
// PLAFOND_INTERETS premiers 💰 gardés rapportent (le TAUX, lui, reste sans maximum : la Tirelire le monte toujours). Sans ça, l'argent
// gardé grandissait de façon EXPONENTIELLE (taux 15-30 %/manche avec Tirelire/Banque centrale → ×200 à ×20 000 sur une partie).
// globalThis.__INTERETS_SANS_PLAFOND = true : ancien calcul (8/12, option A).
export const PLAFOND_INTERETS = 100;
// 17/12 (Louis : pas de maximum) : plus de plafond à 100 💰, mais une croissance LOGARITHMIQUE : 100 💰 gardés comptent pour 69,
// 1 000 pour 240, 10 000 pour 461 : l'emballement exponentiel ne peut pas revenir.
export function interets(argent, s) { // intérêts « exacts » de la manche (décimaux : la fraction est reportée, voir interetsManche)
  // 17/12 soir (Louis) : « intérêts linéaires, aucun adoucissement caché » : argent gardé × taux. Ancienne courbe logarithmique : globalThis.__INTERETS_LOG = true.
  if (EQUILIBRE_17_12 && !globalThis.__INTERETS_LOG) return Math.max(0, argent) * s.tauxInteret;
  if (EQUILIBRE_17_12 && !globalThis.__INTERETS_SANS_PLAFOND) return 100 * Math.log(1 + Math.max(0, argent) / 100) * s.tauxInteret;
  return Math.max(0, globalThis.__INTERETS_SANS_PLAFOND ? argent : Math.min(argent, PLAFOND_INTERETS)) * s.tauxInteret;
}
// Ce qui est VERSÉ (entier) et le reste à reporter : [versé, nouveau reste]
export function interetsManche(argent, s, pour = 5, reste = 0) {
  const x = interets(argent, s, pour) + (reste || 0), verse = Math.floor(x + 1e-9);
  return [verse, x - verse];
}
export const STATS = [
  { id: 'endurance', groupe: 'toupie', nom: 'Perte de vitesse', icone: '🔋', desc: 'Des niveaux en plus = MOINS de perte de vitesse (% de la vitesse de départ perdu chaque seconde sans contact). Endurance affichée = temps restant avant la chute = (% de vitesse restant − seuil) ÷ % de perte par seconde, quelle que soit la vitesse en tr/min.',
    fmt: s => `ralentit de ${pctPerte(s)} % de sa vitesse de départ par seconde (tient ${nb(tempsRotation(s))} s sans choc)` },
  { id: 'diametre', groupe: 'toupie', nom: 'Diamètre', icone: '📏', desc: 'Une toupie plus large touche plus de gobelins.',
    fmt: s => `${nb((s.rayon * 200))} cm` },
  { id: 'poids', groupe: 'toupie', nom: 'Poids', icone: '🪨', desc: 'Attaque : avec de la vitesse (force d\'impact = vitesse × poids). ' + (globalThis.__CHOCS_AVANT_29_12 ? 'Touchée, une toupie lourde est moins projetée ; une légère part loin et gagne de l\'élan.' : 'Quand deux toupies se cognent de face, la plus légère repart plus vite, la plus lourde moins vite.'),
    fmt: s => `${nb(s.masse)} g` },
  { id: 'glisse', groupe: 'toupie', nom: 'Glisse', icone: '⛸️', desc: 'Part de la vitesse de DÉPLACEMENT perdue chaque seconde (frottement de la pointe sur le plateau). Une toupie qui glisse mal perd vite son élan ; une toupie qui glisse très bien le garde (sans jamais atteindre 0 % de perte). Les chocs, les bords trampoline et l\'Élan peuvent lui redonner de la vitesse.',
    fmt: s => s.perteDepl < 0 ? `perd −${nb(-s.perteDepl * 100)} % de sa vitesse de déplacement par seconde : la toupie ACCÉLÈRE en glissant (+${nb(-s.perteDepl * 100)} %/s, jusqu'à ${nb(VITESSE_MAX_GLISSE * 100)} cm/s)`
      : `perd ${nb(s.perteDepl * 100)} % de sa vitesse de déplacement par seconde` },
  { id: 'lames', groupe: 'toupie', nom: 'Lames', icone: '⚔️', desc: !globalThis.__MULTIPLICATIONS_27_12 ? MEME_COUP ? `Plus de dégâts par contact (+${String(Math.round(ECARTS.attaque * COMBAT.K_TOUPIE * 0.05 * PENTE_GLOBALE * POINT.lames / 4 * 100) / 100).replace('.', ',')} dégâts par coup et par point, contre un gobelin comme en duel, toujours).` /* 28/12 : un seul nombre */ : `Plus de dégâts par contact (+${String(Math.round(COMBAT.K_CAFARD_ROTATION * 0.05 * PENTE_GLOBALE * POINT.lames / 4 * 100) / 100).replace('.', ',')} dégâts par coup et par point sur un gobelin, +${String(Math.round(COMBAT.K_TOUPIE * 0.05 * PENTE_GLOBALE * POINT.lames / 4 * 100) / 100).replace('.', ',')} en duel, toujours).` /* 27/12 : vrai gain d'un coup (somme) */
    : `Plus de dégâts par contact (+${String(Math.round(5 * PENTE_GLOBALE * POINT.lames * 10) / 10).replace('.', ',')} % par point, toujours), sur les gobelins comme sur les toupies.`,
    fmt: s => VALEURS_FIXES() ? MEME_COUP ? `${sg(plusCoupLames(s).duel)} dégâts par coup` : `${sg(plusCoupLames(s).gobelin)} dégâts par coup sur un gobelin (${sg(plusCoupLames(s).duel)} en duel)` /* 27/12 */ : s.lames >= 1 ? `+${nb((s.lames - 1) * 100)} % de dégâts` : `−${nb((1 - s.lames) * 100)} % de dégâts` },
  { id: 'inertie', groupe: 'toupie', nom: 'Inertie', icone: '🛞', desc: 'Perd moins de tr/min dans les chocs (gobelins et toupies adverses) : la seule défense contre les coups. Baisse aussi le % de perte de vitesse par seconde.',
    fmt: s => Math.abs(partRecue(s) - 1) < 0.005 ? 'aucune réduction des dégâts reçus' : s.inertie < 1 ? `réduit de ${nb((1 - partRecue(s)) * 100)} % les dégâts reçus de la toupie adverse (et ${ECARTS.defense === 1 ? '' : 'un peu '}sa perte de vitesse)` : `augmente de ${nb((partRecue(s) - 1) * 100)} % les dégâts reçus` },
  { id: 'equilibre', groupe: 'toupie', nom: 'Équilibre', icone: '⚖️', desc: 'Seuil de chute : la toupie tombe quand sa vitesse passe sous ce % de sa vitesse de départ. Plus il est bas, plus elle tient longtemps.',
    fmt: s => `ne tombe qu'en dessous de ${nb(s.seuilChute * 100)} % de sa vitesse de départ (${nb(s.seuilChute * s.tours)} tr/min) : plus c'est bas, mieux c'est` },
  { id: 'rebond', groupe: 'toupie', nom: 'Rebond', icone: '🏓', desc: 'Contre un bord, la toupie garde plus de sa vitesse de ROTATION (chaque choc coûte moins) et un peu plus de sa vitesse de DÉPLACEMENT. Bord normal : 75 % gardée de base ; repartir plus vite qu\'on n\'est arrivé demande énormément de Rebond. Trampoline : la toupie ACCÉLÈRE à chaque bande (+5 % de base, plus avec du Rebond, sans maximum). Collant : elle s\'englue moins.',
    fmt: s => `${perteBord(s) >= 0 ? `−${nb(100 * perteBord(s))} % de rotation par bord` : `+${nb(-100 * perteBord(s))} % de rotation regagnée par bord`} · bord normal : ${nb(s.vitesseBord * 100)} % de vitesse gardée · trampoline : +${nb(100 * BORDS_TRAMPOLINE * Math.max(0, 2 - (1 - s.rebond) / (1 - REBOND_BASE)))} %` },
  /* Agressivité RETIRÉE (Louis, 29/11 : impossible à équilibrer, la toupie poursuivait et détruisait tous les cafards).
  { id: 'agressivite', groupe: 'toupie', nom: 'Agressivité', icone: '😠', special: true, desc: 'La toupie se dirige vers les cafards et les toupies proches. En duel, elle force ses virages pour foncer sur l\'adversaire : elle s\'use plus vite toute seule.',
    fmt: s => s.attraction ? `attraction ${s.attraction.toFixed(2)}, +${Math.round(40 * s.attraction)} % d'usure en duel` : '—' }, */
  { id: 'critique', groupe: 'toupie', nom: 'Coup critique', icone: '💥', special: true, desc: 'Chance d\'infliger un coup ×2, contre les gobelins comme contre les toupies. Au-delà de 100 % (tous les coups sont critiques), le SURPLUS devient des dégâts critiques : 120 % = coups ×2,2 (chaque niveau vaut exactement autant avant et après 100 %).',
    fmt: s => s.crit ? `${nb(s.crit * 100)} % de chance${s.critMult > 2 ? `, coups ×${nb(s.critMult, 2)}` : ''}` : '—' },
  { id: 'blocage', groupe: 'toupie', nom: 'Blocage', icone: '🛡️', special: true, desc: 'Chance d\'ANNULER complètement un coup reçu en duel (« 🛡️ Bloqué »). Linéaire : chaque niveau ajoute le même %. Au-delà de 100 % (tous les coups bloqués), le SURPLUS devient de l\'Endurance (moins de perte de vitesse), point pour point. Les pouvoirs (Feu, Laser, Arc, Toile) ne sont pas des coups : le Blocage ne les arrête pas.',
    fmt: s => s.blocage ? `${s.blocage < 1 ? nb(Math.min(99.9, s.blocage * 100)) : 100} % des ${BLOCAGE_GOBELINS ? 'chocs bloqués' : 'coups bloqués en duel'}${s.blocageSurplus > 0 ? ` (surplus ${nb(s.blocageSurplus * 100)} % → ${s.souffleBlocage ? `+${nb(s.souffleBlocage * 100)} % de Second souffle` : `+${nb(s.enduranceBlocage / POINT.endurance)} point${s.enduranceBlocage / POINT.endurance >= 2 ? 's' : ''} d'Endurance`})` : ''}` : '—' },
  { id: 'feu', groupe: 'toupie', nom: 'Traînée de feu', icone: '🔥', special: true, desc: globalThis.__FEU_AVANT_26_12 ? 'Enflamme le plateau sur son passage : les gobelins qui marchent dans les flammes brûlent.' : globalThis.__FEU_FIXE_26_12 ? 'Enflamme le plateau sur son passage. Dégâts fixes : chaque point allonge la durée des flammes. Deux traînées au même endroit = deux fois les dégâts.' : 'Enflamme le plateau sur son passage. Les flammes brûlent plus fort si la toupie est lourde, tourne vite et a beaucoup de Lames ; chaque point allonge leur durée. Deux traînées au même endroit = deux fois les dégâts.',
    fmt: s => s.feu ? !globalThis.__FEU_AVANT_26_12 ? globalThis.__FEU_FIXE_26_12 ? `flammes pendant ${nb(s.feuDuree)} s` : `brûle un gobelin de ${nb(FEU_REF.gobelin * forceFeu(s), 1)} dégâts par seconde, flammes pendant ${nb(s.feuDuree)} s` : `brûle de ${nb(s.feu * 100)} % d'un coup par seconde, pendant ${nb(s.feuDuree)} s` : '—' },
  { id: 'arc', groupe: 'toupie', nom: 'Arc électrique', icone: '⚡', special: true, desc: `Bobine Tesla : chaque tour de la toupie charge la bobine. Un éclair tous les ${TOURS_ECLAIR} « tours » : à 600 tr/min et à vitesse moyenne (24 cm/s), un éclair toutes les 3 s ; à 1200 tr/min, toutes les 1,5 s. Plus la toupie se déplace vite, plus elle tire souvent (linéaire, sans plafond : à l'arrêt deux fois moins, à 73 cm/s deux fois plus). L\'éclair frappe l\'ennemi le plus proche à distance, avec la force d\'un coup de la toupie.`,
    fmt: s => s.arc ? `1 éclair tous les ${TOURS_ECLAIR.toLocaleString('fr-FR')} tours, ${VALEURS_FIXES() ? `${nb(DEGATS_BASE * pouvoirAvecLames(s.arc, s, 'arc', s.masse / MASSE_BASE / 1.72, 1 / 1.72))} dégâts` /* 27/12 : valeur fixe, Lames et poids compris */ : `${nb(s.arc * 100)} % des dégâts d'un coup`}, portée ${nb(s.arcPortee * 100)} cm` : '—' },
  { id: 'toile', groupe: 'toupie', nom: 'Lance-toile', icone: '🕸️', special: true, desc: `Filière d'araignée : chaque tour de la toupie tire du fil. Une toile tous les ${TOURS_TOILE} « tours » (à 600 tr/min et vitesse moyenne : toutes les 4 s ; plus la toupie se déplace vite, plus elle en lance, linéairement), lancée vers l'ennemi le plus proche. C'est un piège au sol : ${globalThis.__TOILE_AVANT_26_12 ? 'la toupie adverse qui passe dessus est freinée et perd de la rotation' : TOILE_SANS_ROTATION ? 'la toupie adverse qui passe dessus se déplace moins vite, sans perdre de rotation (plus selon tes Lames, moins si elle est lourde ou a de l\'Inertie)' : 'la toupie adverse qui passe dessus est ralentie et perd un peu de rotation (plus selon tes Lames, moins si elle est lourde ou a de l\'Inertie)'} ; un gobelin s'y englue. Idéal pour une toupie d'endurance qui reste au centre.`,
    fmt: s => s.toile ? `1 toile tous les ${TOURS_TOILE.toLocaleString('fr-FR')} tours : freine avec une force ×${nb(globalThis.__TOILE_AVANT_26_12 ? s.toile : pouvoirAvecLames(s.toile, s, 'toile'))}, ${nb(s.toileR * 200)} cm de large, dure ${nb(s.toileDuree)} s` : '—' },
  { id: 'laser', groupe: 'toupie', nom: 'Laser', icone: '🔴', special: true, desc: 'Un rayon part du lanceur et suit la toupie : à chaque rebond sur un mur, une ligne de laser se tend (départ → mur, mur → mur). Le premier gobelin ou la première toupie adverse qui la traverse la casse et prend de gros dégâts.',
    fmt: s => s.laser ? `${VALEURS_FIXES() ? `${nb((POUVOIRS_UNIQUES ? LASER_BASE : DEGATS_BASE) * pouvoirAvecLames(s.laser, s, 'laser'))} dégâts` /* 27/12 ; 29/12 : le vrai nombre (× 1,2), pour une ligne longue comme le rayon de l'arène */ : `${nb(s.laser * 100)} % des dégâts d'un coup`} par ligne traversée, lignes qui durent ${nb(s.laserDuree)} s` : '—' },
  { id: 'souffle', groupe: 'toupie', nom: 'Second souffle', icone: '🌬️', special: true, desc: 'Chaque gobelin écrasé redonne de la rotation, divisée par 2 à chaque fois (ex. 120 %, puis 60 %, 30 %…). Le premier gain monte sans maximum avec la stat, et la rotation peut dépasser celle du départ. En duel : pareil à chaque coup porté.',
    fmt: s => s.souffle ? `+${nb(s.souffle * 100)} % de rotation au 1er gobelin ou coup, puis moitié moins à chaque fois (${nb(2 * s.souffle * 100)} % au total)` : '—' },
  { id: 'tornade', groupe: 'toupie', nom: 'Tourbillon', icone: '🌪️', special: true, desc: 'La toupie aspire les gobelins proches vers elle.',
    fmt: s => s.tornade ? `aspire jusqu'à ${nb((s.tornadeRayon - 0.046) * 100)} cm autour de la toupie` : '—' },
  // 27/12 (docs/IDEES-STATS.md) : Lames déployables. Les points ne donnent QUE de la portée (s.deploie, en m, après un lancer normal à fond),
  // × ouverture du moment : 100 % au lancer normal à fond, 0 % quand elle tombe (physics.js, ouvertureLames). Ancien jeu sans elles : globalThis.__SANS_LAMES_DEPLOYABLES = true
  { id: 'deploie', groupe: 'toupie', nom: 'Lames déployables', icone: '🗡️', special: true, desc: 'Des lames sur pivots, rangées dans la toupie : la force centrifuge les ouvre quand elle tourne vite, un ressort les referme quand elle ralentit. Elles touchent plus loin, c\'est tout : un coup de lame est un contact normal.',
    fmt: s => s.deploie ? `touchent jusqu'à ${nb(s.deploie * 100)} cm au-delà du bord (lancer normal à fond)` : '—' },
  // 27/12 soir : charges cumulées, la valeur affichée est celle d'UNE charge (un bord) ; ancienne règle (une seule charge) : globalThis.__AMPLI_UNE_CHARGE
  // 27/12 (Louis) : Amplification (docs/IDEES-STATS.md). s.amplification = part de dégâts en plus du prochain coup après un bord. Ancien jeu sans elle : globalThis.__SANS_AMPLIFICATION = true
  ...(globalThis.__SANS_AMPLIFICATION ? [] : [{ id: 'amplification', groupe: 'toupie', nom: 'Amplification', icone: '🔆', special: true, desc: globalThis.__AMPLI_UNE_CHARGE ? 'Toucher un bord du terrain charge la toupie : elle s\'allume, et son prochain coup fait plus de dégâts. Une seule charge à la fois : plusieurs bords de suite ne donnent rien de plus.' : 'Chaque bord du terrain touché charge la toupie, et les charges s\'additionnent tant qu\'elle ne touche personne : elle brille de plus en plus fort. Son prochain coup fait plus de dégâts pour chaque charge, puis toutes les charges retombent à zéro.', // 27/12 soir : charges cumulées
    fmt: s => !s.amplification ? '—' : globalThis.__MULTIPLICATIONS_27_12 ? `+${nb(s.amplification * 100)} % de dégâts ${apresBord()}` : `+${nb(s.amplification)} ${motDegat(s.amplification)} ${apresBord()}${MEME_COUP ? '' : ` (+${nb(ampliDuel(s.amplification))} en duel)`}` /* 27/12 : valeurs fixes */ }]),
  { id: 'puissance', groupe: 'lanceur', nom: 'Rotation', icone: '🚀', desc: 'Vitesse de départ (tr/min) : c\'est la vie de la toupie. Plus elle tourne vite, plus elle encaisse de coups (comptés en tr/min) et plus ses coups font mal (dégâts × tr/min actuels). Elle ne change pas la durée sans choc.',
    fmt: s => `${Math.round(s.tours).toLocaleString('fr-FR')} tr/min` },
  { id: 'elan', groupe: 'lanceur', nom: 'Élan', icone: '💨', desc: 'La toupie part plus vite et plus loin. En duel, elle s\'use aussi un peu moins.',
    fmt: s => `${nb(s.vitesse * 100)} cm/s` },
  { id: 'pouce', groupe: 'lanceur', nom: 'Coup de pouce', icone: '👆', desc: avantPouce() ? 'Une fois par lancer, glisse le doigt ou la souris pendant que ta toupie tourne : elle repart dans cette direction, à une part de la vitesse de son lancer (jamais plus vite que son lancer, jamais freinée). Contre les gobelins et en duel, sur tes toupies seulement.' : 'Une fois par lancer, trace un trait du doigt ou de la souris pendant que ta toupie tourne : au relâchement, elle reçoit un élan dans ce sens, qui s\'ajoute au sien. Sa force est un pourcentage de l\'élan ' + (pouceSurLancer() ? 'de son lancer' : 'de base : ton Élan ne la change pas') + '. Contre les gobelins et en duel, sur tes toupies seulement.',
    fmt: s => s.pouce > 0 ? (avantPouce() ? `relance à ${nb(s.pouce * 100)} % de la vitesse du lancer` : `${nb(s.pouce * 100)} % de l'élan ${pouceSurLancer() ? 'du lancer' : 'de base'}`) : '—' },
  { id: 'pouces', groupe: 'lanceur', nom: 'Coups par lancer', icone: '✌️', piece: true, special: true, desc: 'Nombre de Coups de pouce par lancer : 1 pour tout le monde, 2 avec la Couronne à deux réacteurs (pièce mythique). Ne s\'achète pas en boutique.',
    fmt: s => `${s.pouces || 1} Coup${s.pouces > 1 ? 's' : ''} de pouce par lancer` },
  { id: 'precision', groupe: 'lanceur', nom: 'Précision', icone: '🎯', desc: 'Zone « PARFAIT » de la jauge plus large (lancer PARFAIT : +' + (globalThis.__PARFAIT_25_AVANT_29_12 ? 25 : 10) + ' % de Rotation et d\'Élan).',
    fmt: s => s.parfait > 0 ? `zone de ${nb(s.parfait * 100)} %` : `aucun lancer PARFAIT, vise le trait bleu (${nb(s.parfait * 100)} % : rachète de la Précision pour la retrouver)` },
  { id: 'multi', groupe: 'lanceur', nom: 'Multi-lancer', icone: '🌀', special: true, desc: 'Lance plusieurs toupies d\'un coup : l\'Engrenage double en ajoute une, et chaque achat en boutique aussi (sans limite, toujours en vente, prix 600 💰 puis ×2,5 à chaque fois). Chacune garde toute sa rotation et toutes ses stats.',
    fmt: s => s.toupies > 1 ? `${s.toupies} toupies par lancer, chacune à pleine vitesse` : '1 toupie par lancer' },
  // Bureau (économie, repris de l'atelier du jeu 1) : améliorables en partie, et donnés ou retirés par certaines pièces
  { id: 'nid', groupe: 'bureau', nom: 'Nid', icone: '🪺', desc: 'Plus de gobelins sur le bureau à chaque lancer (donc plus d\'argent… s\'ils meurent). Par DEMI-gobelin : +0,5 = un gobelin de plus un lancer sur deux. Boutique : rare +0,5, épique +1, légendaire +1,5.',
    fmt: s => !s.nid ? '10 gobelins sur le bureau' : 10 + s.nid <= GOBELINS_MINI ? `${GOBELINS_MINI} gobelin${GOBELINS_MINI > 1 ? 's' : ''} sur le bureau` : s.nid % 1 ? `${nb(10 + s.nid)} gobelins sur le bureau (${Math.floor(10 + s.nid)} et ${Math.ceil(10 + s.nid)}, un lancer sur deux)` : `${10 + s.nid} gobelins sur le bureau` },
  { id: 'prime', groupe: 'bureau', nom: 'Prime', icone: '💰', desc: 'Chaque gobelin écrasé rapporte plus.',
    fmt: s => VALEURS_FIXES() ? `${sg(s.primePlus)} 💰 par gobelin` /* 27/12 : valeurs fixes */ : s.prime >= 1 ? `+${nb((s.prime - 1) * 100)} % d'argent par gobelin` : `−${nb((1 - s.prime) * 100)} % d'argent par gobelin` },
  { id: 'chance', groupe: 'bureau', nom: 'Trèfle doré', icone: '🍀', special: true, desc: 'Des gobelins dorés qui rapportent 4 fois plus.',
    fmt: s => VALEURS_FIXES() ? (s.chanceDore ? (s.doreSurplus ? `${nb(s.chanceDore * 100)} % de gobelins dorés (+${nb(s.dorePlus)} 💰 chacun ; surplus : +${nb(CAFARDS.prime * ARGENT_FIXE.dore * s.doreSurplus)} 💰 par gobelin)` : `${nb(s.chanceDore * 100)} % de gobelins dorés (+${nb(s.dorePlus)} 💰 chacun)`) : '—') /* 27/12 */ : s.chanceDore ? `${nb(s.chanceDore * 100)} % de gobelins dorés${s.doreSurplus ? ` (surplus : +${nb(s.doreSurplus * (CAFARDS.multDore - 1) / CAFARDS.multDore * 100)} % de Prime)` : ''}` : '—' },
  { id: 'combo', groupe: 'bureau', nom: 'Combo', icone: '🔗', desc: 'Bonus quand on écrase plusieurs gobelins à la suite.',
    fmt: s => VALEURS_FIXES() ? `+${nb(s.comboPlus)} 💰 par gobelin de la série (${nb(s.comboFenetre)} s pour enchaîner)` /* 27/12 */ : `+${nb(s.comboBonus * 100)} % par gobelin de la série (${nb(s.comboFenetre)} s pour enchaîner)` },
  { id: 'vitalite', groupe: 'lanceur', nom: 'Vitalité', icone: '❤️', piece: true, desc: `PV en plus au début de la partie (1 PV par point). Ne s'obtient que par des pièces (Âme cœur, Base cœur de réserve), pas en boutique.`,
    fmt: s => s.pvBonus ? `+${s.pvBonus} PV au départ` : '—' },
  { id: 'tirelire', groupe: 'bureau', nom: 'Tirelire', icone: '🐷', desc: 'Intérêts sur l\'argent gardé entre les manches : 5 % de ce que tu gardes à chaque manche (seuls les 100 premiers 💰 comptent), et chaque niveau de Tirelire monte ce taux, sans maximum. La fraction s\'accumule de manche en manche.',
    fmt: s => `${nb(s.tauxInteret * 100)} % d'intérêts par manche sur l'argent gardé (100 💰 gardés → ${nb(100 * s.tauxInteret)} 💰)` },
  { id: 'veine', groupe: 'bureau', nom: 'Chance', icone: '🎲', desc: 'Les améliorations de la boutique sortent plus souvent rares, épiques ou légendaires : effet ×1,5, ×2 ou ×3, pour un prix ×1,3, ×1,6 ou ×2,2.',
    fmt: s => { const w = poidsRaretes(s.veine), t = w.reduce((a, b) => a + b, 0), p = i => nb(w[i] / t * 100); return `${nb(s.veine * DECALAGE_CHANCE / 3 * 100)} % de Chance (100 % = que des légendaires) · ${p(0)} % communes · ${p(1)} % rares · ${p(2)} % épiques · ${p(3)} % légendaires`; } }, // 17/12 soir (Louis : « à 100 % de Chance, 100 % de légendaires ») : Chance % = décalage de rareté ÷ 3 paliers (30 de veine = 100 %) ; 17/12 soir (Louis : pas de plafond à l'affichage) : toute la répartition ; avant : % d'offres rares ou mieux
];
export const STAT = Object.fromEntries(STATS.map(s => [s.id, s]));

// Niveaux → valeurs réelles (mêmes formules que le jeu 1, recalées pour des parties courtes).
// Symétrie : +L niveaux multiplient par (1 + a×L), −L niveaux divisent par le même nombre. Un malus ne pèse donc
// jamais plus lourd que le bonus équivalent (important pour l'équilibre des pièces et de leurs niveaux).
// 5/12 (Louis) : PLUS AUCUNE DÉGRESSIVITÉ. Chaque niveau vaut toujours la même chose : × (1 + a·L), bonus comme malus (linéaire strict).
// Une stat ne doit jamais tomber à 0 : c'est le BUDGET des pièces qui le garantit (tests/equilibrage/budget-pieces.mjs), pas un plancher.
// (avant : bonus 1 + ln(1 + a·L), malus ÷ (1 + a·|L|))
// 16/12 : PLANCHER — une stat ne descend jamais sous 1 % de sa base. Le budget des pièces le garantissait pour les pièces, mais pas les malus
// d'augmentes : Hydre (Engrenage double) + Jumelle (ses malus une 2e fois) + Escargot blindé = −90 tours de rotation et vitesse négative.
export const PLANCHER = 0.01;
const f = (a, L) => globalThis.__PLANCHER_1PC ? Math.max(PLANCHER, 1 + a * PENTE_GLOBALE * L) : 1 + a * PENTE_GLOBALE * L; // 17/12 soir (Louis) : plus de plancher à 1 % (ancien : globalThis.__PLANCHER_1PC = true)
// ================================================================ 17/12 (Louis : « pas de maximum, pas de minimum, mais les extrêmes très durs à atteindre »)
// EQUILIBRE_17_12 = false (ou globalThis.__ANCIEN_17_12 = true) : formules d'avant.
// 1) Ce qui doit BAISSER (perte de vitesse, frottement, seuil de chute, dégâts reçus) baisse LINÉAIREMENT, comme toutes les autres stats
//    (17/12, 2e avis de Louis : « tout le temps la même baisse ; une stat ne doit pas être calculée différemment ») : chaque point retire
//    la MÊME quantité, jusqu'à 0 (une toupie qui ne perd plus rien : possible, mais il faut énormément de points, voir POINT.glisse).
//    Même effet qu'avant pour le 1er point. (1er essai du 17/12, multiplicatif : base × e^(−a·L), globalThis.__BAISSE_MULT = true)
// 2) Les PROBABILITÉS (critique, blocage, cafards dorés) : p = 1 − e^(−x), x = l'ancienne valeur linéaire. Proche de l'ancienne au début
//    (10 % → 9,5 % ; 30 % → 26 %), puis de plus en plus dure à monter : 100 % n'est jamais atteint d'un coup (99 % demande 4,6 fois les points de « 100 % » avant).
// 3) Ce qui AUGMENTE (dégâts, Prime, Combo, diamètre…) reste LINÉAIRE par rapport à la base (1 + a × points).
export const EQUILIBRE_17_12 = !globalThis.__ANCIEN_17_12;
// 19/12 (bug des bots Hydre) : la ROTATION ne descend jamais sous 1 % de sa base (6 tr/min). Une rotation nulle ou négative est impossible
// (dégâts négatifs, force de duel = NaN) ; Engrenage double + Jumelle (augmente : 100 % de ses malus une 2e fois) = 1 − 2 × 0,61 → −130 tr/min.
// Seule la Rotation est bornée, et seulement là (aucun autre cas normal n'y arrive). Ancien (sans plancher) : globalThis.__HYDRE_AVANT_19_12 = true
// 19/12 soir (Louis, règles de combat) : plancher RETIRÉ ; une rotation de base ≤ 0 tombe dès le lancer (seuil = base × Équilibre, physics.js).
// Remettre le plancher de 1 % : globalThis.__PLANCHER_ROTATION = true
const plancherTours = x => globalThis.__PLANCHER_ROTATION && !globalThis.__HYDRE_AVANT_19_12 ? Math.max(PLANCHER, x) : x;
// 18/12 (étape 5) : la Glisse seule continue sous 0 (même pente linéaire) → frottement négatif = la toupie accélère en glissant
const glisseNeg = () => EQUILIBRE_17_12 && !globalThis.__BAISSE_MULT && glisseNegative();
const baisseGlisse = L => glisseNeg() ? 1 - COEF.glisse * PENTE_GLOBALE * L : baisse(COEF.glisse, L);
const baisse = (a, L) => !EQUILIBRE_17_12 ? 1 / f(a, L) : globalThis.__BAISSE_MULT ? Math.exp(-a * PENTE_GLOBALE * L) : Math.max(0, 1 - a * PENTE_GLOBALE * L); // multiplicateur d'une stat qui baisse (jamais négatif : 0 = plus aucune perte)
// 17/12 (3e avis de Louis : « vérifie que toutes les stats sont bien linéaires ») : les probabilités redeviennent LINÉAIRES (chaque point ajoute
// le même %), 100 % est une limite naturelle et le SURPLUS se convertit comme le 16/12 (Blocage → Endurance, dorés → Prime). La rareté des
// extrêmes vient du prix (inflation) et de la valeur d'un point, pas de la formule. Essai 1 − e^(−x) : globalThis.__PROBA_EXP = true.
const PROBA_EXP = EQUILIBRE_17_12 && !!globalThis.__PROBA_EXP;
const proba = x => PROBA_EXP ? 1 - Math.exp(-Math.max(0, x)) : Math.min(1, x);
// Textes du jeu qui vont avec (17/12) ; les anciens restent dans STATS pour EQUILIBRE_17_12 = false
if (EQUILIBRE_17_12) {
  if (PROBA_EXP) STAT.critique.desc = 'Chance d\'infliger un coup ×2, contre les gobelins comme contre les toupies. Plus tu en as, plus le point suivant est dur à gagner : la chance s\'approche de 100 % sans jamais l\'atteindre (un critique sur deux demande deux fois plus de points qu\'avant). Au-delà de ce qui valait « 100 % » avant, les critiques deviennent aussi plus forts (×2,2, ×2,5…).';
  if (PROBA_EXP) STAT.blocage.desc = 'Chance d\'ANNULER complètement un coup reçu en duel (« 🛡️ Bloqué »). Plus tu en as, plus le point suivant est dur à gagner : la chance s\'approche de 100 % sans jamais l\'atteindre. Les pouvoirs (Feu, Laser, Arc, Toile) ne sont pas des coups : le Blocage ne les arrête pas.';
  if (BLOCAGE_GOBELINS) STAT.blocage.desc = STAT.blocage.desc.replace("Chance d'ANNULER complètement un coup reçu en duel (« 🛡️ Bloqué »).", "Chance d'ANNULER la vitesse de rotation perdue dans un choc, contre une toupie (« 🛡️ Bloqué ») comme contre un gobelin.");
  STAT.chance.desc = PROBA_EXP ? 'Des gobelins dorés qui rapportent plus (+80 % de la prime de base, qui s\'ajoute à la Prime et au Combo). La part de dorés s\'approche de 100 % sans jamais l\'atteindre.'
    : 'Des gobelins dorés qui rapportent plus (+80 % de la prime de base, qui s\'ajoute à la Prime et au Combo). Chaque point ajoute le même % de dorés ; au-delà de 100 %, le surplus devient de la Prime.';
  if (!PROBA_EXP && globalThis.__CRIT_X2) STAT.critique.desc = 'Chance d\'infliger un coup ×2, contre les gobelins comme contre les toupies. Un critique fait toujours ×2 : à 100 %, tous les coups sont critiques et un point de plus n\'a plus d\'effet.'; // 18/12 (étape 4) : l'ancien texte (surplus → ×2,2) n'était plus vrai depuis le 17/12 soir
  if (!globalThis.__CRIT_CONTACT_SEUL_28_12) { // 28/12 (Louis) : les pouvoirs font aussi des critiques ; l'Amplification est comptée avant le critique
    STAT.critique.desc += ' Les éclairs, le laser, la traînée de feu et, en duel, la toile (plus forte) peuvent aussi faire des critiques, avec la même chance.';
    if (STAT.amplification) STAT.amplification.desc += ' Un coup critique double aussi ces dégâts en plus.';
  }
  STAT.tirelire.desc = 'Intérêts touchés en appuyant sur Prêt, sur l\'argent qu\'il te reste APRÈS tes achats : 5 % par manche, et chaque niveau de Tirelire monte ce taux, sans maximum. Sans plafond non plus sur l\'argent gardé, mais chaque 💰 gardé rapporte un peu moins que le précédent (100 💰 gardés comptent pour 69, 1 000 pour 240). La fraction s\'accumule de manche en manche.';
  STAT.endurance.desc += ' Chaque point retire la même quantité : avec énormément de points (une partie exceptionnelle), une toupie peut ne plus rien perdre.';
  STAT.tirelire.fmt = s => `${nb(s.tauxInteret * 100)} % d'intérêts par manche (100 💰 gardés → ${nb(interets(100, s))} 💰, 1 000 → ${nb(interets(1000, s))} 💰)`;
  { const f0 = STAT.endurance.fmt; STAT.endurance.fmt = s => s.perte <= 0 ? 'ne ralentit plus du tout sans choc (0 % par seconde)' : f0(s); }
  STAT.glisse.desc = STAT.glisse.desc.replace(' (sans jamais atteindre 0 % de perte)', glisseNeg()
    ? ` (chaque point retire la même part du frottement ; sous 0 % la perte devient NÉGATIVE : −5 %/s = la toupie accélère de 5 % par seconde en glissant, jusqu'à ${Math.round(VITESSE_MAX_GLISSE * 100)} cm/s)`
    : ' (chaque point retire la même part du frottement, jusqu\'à 0 : la toupie ne ralentit plus en glissant)');
  if (globalThis.__DIAMETRE_SURFACE) STAT.diametre.desc = 'Une toupie plus large touche plus de gobelins. Chaque point ajoute la même SURFACE : le diamètre grandit de moins en moins vite.';
} // PENTE_GLOBALE : src/data/pieces.js ; (avant le 16/12 : sans plancher)

// Coefficients par niveau réglables par les outils d'équilibrage (tests/equilibrage/matrice.js : clé COEF du JSON CHOC)
// 4/12 (modèle « tours par minute », Louis, avec sa correction) : perte = part de la vitesse de DÉPART perdue chaque seconde sans
// contact (linéaire), indépendante des tr/min : durée sans choc = (100 % − Équilibre) ÷ perte. L'Endurance des pièces ET l'Inertie la baissent.
// equilibre : seuil de chute. (avant : usure exponentielle de 6,5 %/s)
export const COEF = { glisse: 0.1, frottement: globalThis.__GLISSE_AVANT_18_12 ? 0.32 : globalThis.__GLISSE_BASE_50 ? 0.6931 : -Math.log(0.67) /* 20/12 (Louis : « 50 %, c'est trop, il faut 33 % ») : base 33 %/s du moment = ×0,67 après 1 s, −ln 0,67 = 0,4005 ; 50 %/s : __GLISSE_BASE_50 */ /* 18/12 (Louis : « Glisse de base très faible ») : perte de base 27,4 → 50 %/s = 1 − e^(−0,6931) ; ancien : __GLISSE_AVANT_18_12 */, deriveGlisse: 0, /* 5/12 : la Glisse n'agit plus sur la danse aléatoire (elle faisait perdre des places : test GRILLE) */ /* 4/12 : Glisse réglable (à recaler par l'équilibrage) */ endurance: 0.1, equilibre: 0.03, perte: 0.0333 };
// Stats d'une toupie à partir de ses niveaux (pièces + achats additionnés). 5/12 : UNE règle pour tout, LINÉAIRE et sans plafond :
// stat = base × (1 + a × PENTE_GLOBALE × niveaux) (un malus = niveaux négatifs ; les pièces sont limitées pour qu'aucune stat ne tombe à 0),
// ou base ÷ (…) pour ce qui doit baisser (perte de vitesse, frottement, seuil de chute, dégâts reçus). Probabilités : a × niveaux
// (au-delà de 100 % : toujours ; le critique devient plus fort). (8/12 : un bord peut relancer une toupie — toujours en trampoline, très difficilement sur un bord normal.)
// 8/12 (Louis) : Blocage au-delà de 100 % → le surplus devient du Second souffle. Taux de conversion « à valeur égale » : un niveau de
// Blocage en trop rend autant de places qu'il en vaut (VALEUR_STATS), converti en niveaux de Souffle (1er gain : 0,025 × pente par niveau).
// 15/12 (points fixes) : 1 point de Blocage en trop = 1 point de Second souffle.
export const CONVERSION_BLOCAGE_SOUFFLE = () => (POINT.souffle / POINT.blocage) * (0.025 / 0.03);
// 15/12 (grande phase d'équilibrage, points fixes) : les POUVOIRS (feu, arc, toile, laser, second souffle, tourbillon) avaient une base
// « offerte » dès la plus petite fraction de point (ex. Second souffle : 6 % d'office) : +2 points de Second souffle valaient 1,6 place
// (tournoi recalé sur la physique), 6 fois plus que les autres stats, et la table POINT ne pouvait pas le corriger.
// Maintenant l'effet est PROPORTIONNEL aux points ; il est le même qu'avant pour une pièce typique au niveau 3 (REF_POUVOIR = son niveau d'effet).
export const REF_POUVOIR = { feu: 0.97, arc: 1.12, toile: 2.25, laser: 1.2, souffle: 0.39, tornade: 1.0, chance: 5.1 /* 16/12 : Âme pépite niveau 3 */ };
// Traînée de feu : dégâts par seconde ET par passage, pour une force de 1. gobelin : points de vie ; toupie : part de sa rotation de départ.
// 26/12 soir (Louis : « des dégâts en fonction du poids de la toupie, de sa rotation et de ses lames ») : force = (poids ÷ 100 g) × (rotation ÷ 600 tr/min,
// au moment où la flamme est posée) × Lames ; linéaire dans chacun. Réglés en vraie physique, docs/EQUILIBRE-ATTAQUE.md.
// Règle précédente (dégâts fixes : force toujours 1) : globalThis.__FEU_FIXE_26_12 = true
// 27/12, FEU DOUX (docs/GRANDE-PASSE-27-12.md) : 0,06 contre une toupie (avant : 0,11), et 1 point = 0,16 s (0,12, pieces.js) : 49 % de duels à 10 points (38), 66 % à 20 (74). La règle ne change pas. Ancien : globalThis.__FEU_FORT_27_12 = true
// 28/12 : gobelin 8 → 9,43 (même coup partout, config.js) ; toupie inchangé
export const FEU_REF = globalThis.__FEU_FIXE_26_12 ? { gobelin: 6 * RAPPORT_COUP, toupie: 0.08 } : globalThis.__FEU_FORT_27_12 || globalThis.__PASSE_AVANT_27_12 ? { gobelin: 8 * RAPPORT_COUP, toupie: 0.11 } : { gobelin: 8 * RAPPORT_COUP, toupie: POUVOIRS_UNIQUES ? 8 * RAPPORT_COUP / 100 : 0.06 }; // 29/12 : le même nombre partout (POUVOIRS_UNIQUES, config.js)
// 27/12 (essai, ÉTEINT : Louis décidera) : à plusieurs toupies, chaque toupie EN PLUS fait perdre la vitesse de rotation 10 % plus vite à toutes (en ligne droite).
// Engrenage double et Multi-lancer ; pas la Jumelle, qui divise déjà les stats. Mesures : docs/GRANDE-PASSE-27-12.md. Allumer : globalThis.__USURE_PLUSIEURS = true (ou une autre part, ex. 0.08)
export const usurePlusieurs = enPlus => { const u = globalThis.__USURE_PLUSIEURS; return u ? 1 + (u === true ? 0.1 : +u) * Math.round(Math.max(0, enPlus)) : 1; };
export const poidsCoup = s => (s.masseCoup ?? s.masse) / MASSE_BASE; // 29/12 : la part du Poids dans un coup, sans la borne physique : sous 0, elle retire des dégâts
export const forceFeu = (s, rotation = s.tours) => globalThis.__FEU_FIXE_26_12 ? 1
  // 27/12 (valeurs fixes) : SOMME des trois parts (poids, rotation, Lames) au lieu de leur produit : chacune ajoute ce qu'elle a en plus (ou en moins)
  // que la toupie de base ; même force pour elle (1) et même effet d'un premier point. Ancien produit : __MULTIPLICATIONS_27_12
  : VALEURS_FIXES() ? Math.max(0, poidsCoup(s) + Math.max(0, rotation) / 600 + s.lames - 2)
  : (s.masse / MASSE_BASE) * (Math.max(0, rotation) / 600) * s.lames;
// 27/12 (Louis : « aucune multiplication, que des additions » ; docs/VALEURS-FIXES.md) : chaque amélioration AJOUTE une valeur fixe.
// Ancien jeu entier (multiplications) : globalThis.__MULTIPLICATIONS_27_12 = true
export const VALEURS_FIXES = () => !globalThis.__MULTIPLICATIONS_27_12;
// 27/12 : un coup est une SOMME (combat.js, degats : K × (vitesse + rotation + poids + lames) ÷ 4) : les Lames y ajoutent K × (lames − 1) ÷ 4
// 27/12 : Amplification en dégâts fixes. s.amplification est compté contre un gobelin ; en duel, même part du coup (rapport des deux coefficients, comme les Lames) ; 28/12 : rapport = 1, le même nombre partout
export const ampliDuel = x => x * COMBAT.K_TOUPIE / COMBAT.K_CAFARD_ROTATION;
const motDegat = x => Math.abs(x) >= 2 ? 'dégâts' : 'dégât';
export const plusCoupLames = s => ({ gobelin: ECARTS.attaque * COMBAT.K_CAFARD_ROTATION * (s.lames - 1) / 4, duel: ECARTS.attaque * COMBAT.K_TOUPIE * (s.lames - 1) / 4 });
// 27/12 : Glisse en ligne droite. Base 33 %/s ; pas = la baisse que donnait le 1er point de l'ancienne formule (≈ 0,90 point de % par point)
export const PERTE_DEPL_BASE = () => 1 - Math.exp(-COEF.frottement);
export const PAS_GLISSE = () => (Math.exp(-COEF.frottement * (1 - COEF.glisse * PENTE_GLOBALE * POINT.glisse)) - Math.exp(-COEF.frottement)) / POINT.glisse;
// Argent d'un gobelin = sa valeur de base (étape et espèce comprises, inchangée) + Prime (+X 💰) + doré (+X 💰) + Combo (+X 💰 par gobelin
// déjà enchaîné dans la série). Valeurs de départ = l'effet d'avant pour un gobelin normal à l'étape 1 (CAFARDS.prime = 1,5 💰).
export const ARGENT_FIXE = { prime: 0.12 /* × CAFARDS.prime par niveau d'effet */, dore: 0.8 /* × CAFARDS.prime : +1,2 💰 */, combo: 1 /* × CAFARDS.prime × comboBonus */ };
export const gainGobelin = (base, s, dore, rang) => Math.max(0, base + s.primePlus + (dore ? s.dorePlus : 0) + s.comboPlus * Math.max(0, rang - 1));
const pouvoir = (id, base, pente, v) => (globalThis.__POUVOIRS_ANCIENS ? (v ? base + pente * v : 0) : (base / REF_POUVOIR[id] + pente) * v); // (ancien : base dès > 0)
// 27/12 (valeurs fixes) : Arc, Laser et Toile = leur valeur + la PART FIXE des Lames (et du poids pour l'Arc), au lieu de × Lames (× poids) :
// chaque point de Lames ajoute (Lames − 1) × la valeur du pouvoir d'une pièce typique (niveau 3, REF_POUVOIR) : même effet qu'avant pour elle.
// fe = poids ÷ poids de référence de l'Arc (physics.js, forceElectrique) ; fe0 = celui de la toupie de base (1 ÷ 1,72) : elle garde
// v × fe0 comme avant, et chaque gramme au-dessus (ou au-dessous) ajoute (ou retire) une part fixe. Ancien (× Lames × poids) : __MULTIPLICATIONS_27_12
export const LAMES_POUVOIR = { arc: pouvoir('arc', 0.6, 0.1 * PENTE_GLOBALE, REF_POUVOIR.arc), toile: pouvoir('toile', 0.5, 0.08 * PENTE_GLOBALE, REF_POUVOIR.toile), laser: pouvoir('laser', 0.35, 0.05 * PENTE_GLOBALE, REF_POUVOIR.laser) };
export const pouvoirAvecLames = (v, s, id, fe = 1, fe0 = 1) => VALEURS_FIXES() ? (v > 0 ? Math.max(0, v * fe0 + LAMES_POUVOIR[id] * (s.lames - 1 + fe - fe0)) : 0) : v * s.lames * fe;
export function calculer(niv) {
  // 15/12 (Louis : POINTS FIXES) : niv est en POINTS ; 1 point = POINT[id] niveaux d'effet des formules ci-dessous (src/data/pieces.js)
  const L = id => (niv[id] || 0) * (POINT[id] ?? 1), P = id => Math.max(0, L(id));
  const blocageBrut = 0.03 * PENTE_GLOBALE * P('blocage'), blocageSurplus = PROBA_EXP ? 0 : Math.max(0, blocageBrut - 1), souffleBlocage = globalThis.__BLOCAGE_SOUFFLE ? blocageSurplus * CONVERSION_BLOCAGE_SOUFFLE() : 0;
  // 16/12 nuit (Louis : « au-delà de 100 % de Blocage, que ça diminue la perte de vitesse ») : le surplus devient de l'ENDURANCE, point pour
  // point (1 point de Blocage en trop = 1 point d'Endurance). Avant (8/12) : du Second souffle (globalThis.__BLOCAGE_SOUFFLE = true).
  const enduranceBlocage = globalThis.__BLOCAGE_SOUFFLE ? 0 : (blocageSurplus / (0.03 * PENTE_GLOBALE)) * (POINT.endurance / POINT.blocage); // en niveaux d'effet d'Endurance
  // 27/12 (Louis : « tout doit être linéaire ») : la perte de déplacement baisse du MÊME pas à chaque point de Glisse (33 %, 32,1 %,
  // 31,2 %…), au lieu de 1 − e^(−k × (1 − c L)) qui accélérait (−0,90 au 1er point, −1,34 au 30e). Le frottement de la physique en découle.
  const glisseFixe = VALEURS_FIXES() && EQUILIBRE_17_12 && !globalThis.__BAISSE_MULT;
  const perteDeplFixe = glisseFixe ? Math.min(0.99, (glisseNeg() ? x => x : x => Math.max(0, x))(PERTE_DEPL_BASE() - PAS_GLISSE() * L('glisse'))) : null;
  // 27/12 : Endurance et Inertie s'ADDITIONNENT dans la perte de vitesse (avant : leurs baisses se multipliaient entre elles)
  const baissePerte = glisseFixe ? Math.max(0, 1 - COEF.endurance * PENTE_GLOBALE * (L('endurance') + enduranceBlocage) - 0.12 * PENTE_GLOBALE * L('inertie'))
    : baisse(COEF.endurance, L('endurance') + enduranceBlocage) * baisse(0.12, L('inertie'));
  // 16/12 nuit (Louis : « on est trop rapidement à 100 % ; au-delà, que ça ajoute de la Prime ») : au-delà de 100 % de dorés, le surplus
  // devient de la Prime (même argent qu'un doré de plus : chaque % au-dessus de 100 vaut +(multDore − 1)/multDore % de Prime).
  const doreBrut = pouvoir('chance', 0.025, 0.015 * PENTE_GLOBALE, P('chance')), doreSurplus = PROBA_EXP ? 0 : Math.max(0, doreBrut - 1);
  const souffleNiv = pouvoir('souffle', 0.06, 0.025 * PENTE_GLOBALE, P('souffle'));
  return diviserJumelle(niv.jumelle, {
    // 17/12 (Louis : « des toupies de 3 fois l'arène ») : chaque point ajoute la même SURFACE (rayon × √…) : 5 / 10 / 20 points →
    // 14 / 18 / 23 cm (avant : 22 / 34 / 59 cm, rayon × (1 + 0,27 par point))
    // 17/12, 3e avis (tout LINÉAIRE) : rayon × (1 + a·L) comme avant, mais 1 point vaut 2,7 au lieu de 6 (pieces.js) : +12 % par point,
    // le même effet que la version « en surface » à 2 points (mesurée équilibrée contre les cafards). Essai en surface : globalThis.__DIAMETRE_SURFACE = true.
    rayon: (globalThis.__DIAMETRE_AVANT_21_12 ? 0.046 : 0.0529 /* 21/12 (Louis, option B) : rayon de base ×1,15 ; ancien 0,046 : __DIAMETRE_AVANT_21_12 */) * (EQUILIBRE_17_12 && globalThis.__DIAMETRE_SURFACE ? Math.sqrt(f(0.08, L('diametre'))) : f(0.08, L('diametre'))),
    masse: MASSE_BASE * f(0.15, L('poids')),
    inertie: baisse(0.12, L('inertie')), // (avant le 17/12 : 1 / f(0.12, L('inertie')))
    perte: usurePlusieurs(L('multi') - (niv.jumelle || 0)) * COEF.perte * baissePerte, // 27/12 : somme (ancien produit : __MULTIPLICATIONS_27_12) ; + surplus de Blocage (16/12 nuit) ; avant le 17/12 : ÷ f(…)
    frottement: glisseFixe ? -Math.log(1 - perteDeplFixe) : COEF.frottement * baisseGlisse(L('glisse')), // 27/12 : tiré de perteDepl (en ligne droite) ; 18/12 (étape 5) : peut être négatif (ancien plancher 0 : __GLISSE_PLANCHER_0)
    derive: 0.14 * f(COEF.deriveGlisse, L('glisse')),
    perteDepl: glisseFixe ? perteDeplFixe : 1 - Math.exp(-COEF.frottement * baisseGlisse(L('glisse'))), // 27/12 : 33 % − pas × points ; négatif = vitesse gagnée par seconde
    lames: f(0.05, L('lames')),
    seuilChute: 0.25 * baisse(COEF.equilibre, L('equilibre')),
    rebond: REBOND_BASE * f(0.04, L('rebond')), // protège la ROTATION au bord (q dans physics.js) ; sans maximum (8/12)
    vitesseBord: REBOND_BASE * f(PENTE_VITESSE_BORD, L('rebond')), // 8/12 (Louis) : vitesse gardée sur un bord NORMAL, 100 % très dur à atteindre
    blocage: proba(blocageBrut), blocageSurplus, souffleBlocage, enduranceBlocage, // au-delà de 100 % : tout est bloqué, le surplus va à l'Endurance (avant : Second souffle)
    crit: proba(0.06 * PENTE_GLOBALE * P('critique')), // 17/12 : 1 − e^(−x) (avant : x, « au-delà de 100 % : toujours »)
    // 18/12 (Louis, étape 4 ter : « chaque % de crit au-dessus de 100 devient des % de dégâts critiques ») : x = 0,06 × pente × points (la chance
    // linéaire, x × 100 %) ; au-delà de x = 1 (100 % affiché), coups × (1 + x) : 120 % → ×2,2, 150 % → ×2,5 ; un point vaut autant avant et après.
    // Toujours ×2 (17/12 soir → 18/12) : globalThis.__CRIT_X2 = true
    critMult: EQUILIBRE_17_12 && globalThis.__CRIT_X2 && !globalThis.__CRIT_MULT ? 2 : Math.max(2, 1 + 0.06 * PENTE_GLOBALE * P('critique')), // 17/12 soir (Louis) : un coup critique fait TOUJOURS ×2 (ancien : globalThis.__CRIT_MULT = true)
    // 26/12 (Louis) : les dégâts du feu ne dépendent pas des points de Feu (voir forceFeu) ; les points n'allongent que la durée, en ligne droite
    // (1 point = POINT.feu secondes). feu = 1 : la toupie laisse des flammes. Avant : globalThis.__FEU_AVANT_26_12
    feu: globalThis.__FEU_AVANT_26_12 ? pouvoir('feu', 0.33, 0.1 * PENTE_GLOBALE, P('feu')) : P('feu') > 0 ? 1 : 0,
    feuDuree: globalThis.__FEU_AVANT_26_12 ? 1 + 0.08 * PENTE_GLOBALE * P('feu') : P('feu'),
    arc: pouvoir('arc', 0.6, 0.1 * PENTE_GLOBALE, P('arc')),
    arcPortee: 0.22 + 0.015 * PENTE_GLOBALE * P('arc'),
    toile: pouvoir('toile', 0.5, 0.08 * PENTE_GLOBALE, P('toile')),
    toileR: 0.035 + 0.003 * PENTE_GLOBALE * P('toile'), toileDuree: 6 + PENTE_GLOBALE * P('toile'), toilePortee: 0.25,
    laser: pouvoir('laser', 0.35, 0.05 * PENTE_GLOBALE, P('laser')),
    laserDuree: 12 + PENTE_GLOBALE * P('laser'),
    souffle: souffleNiv + souffleBlocage,
    tornade: pouvoir('tornade', 0.12, 0.03 * PENTE_GLOBALE, P('tornade')),
    tornadeRayon: 0.1 + 0.012 * PENTE_GLOBALE * Math.max(0, niv.tornade || 0) * PORTEE_TOURBILLON, // 31/12 : plus fort, jamais plus loin (le point de force a monté, pas celui de portée)
    deploie: globalThis.__SANS_LAMES_DEPLOYABLES ? 0 : 0.01 * P('deploie'), // 27/12 : portée des Lames déployables (m) au lancer normal à fond ; jamais sous 0
    amplification: globalThis.__SANS_AMPLIFICATION ? 0 : globalThis.__MULTIPLICATIONS_27_12 ? 0.04 * Math.max(0, niv.amplification || 0) /* ancien : 1 point = +4 % du coup */ : P('amplification'), // 27/12 (valeurs fixes) : dégâts AJOUTÉS (contre un gobelin) au coup qui suit un bord ; jamais sous 0
    tours: 600 * plancherTours(f(0.19, L('puissance'))),
    vitesse: 0.95 * f(0.1, L('elan')),
    ...(niv.multiElan || niv.multiPuissance ? { malusMulti: { vitesse: 0.95 * (1 - f(0.1, (niv.multiElan || 0) * POINT.elan)), tours: 600 * (1 - f(0.19, (niv.multiPuissance || 0) * POINT.puissance)) } } : {}), // 30/12 : malus fixe de l'Engrenage double (combat.js, ecartMulti)
    // 26/12 (Louis : Coup de pouce) : part de la vitesse du lancer rendue par le geste = base + pente × points (au plus 100 %).
    // La force de la stat se règle par POINT.pouce (src/data/pieces.js). Ancien jeu sans le geste : globalThis.__SANS_COUP_DE_POUCE = true
    pouce: globalThis.__SANS_COUP_DE_POUCE ? 0 : Math.max(0, Math.min(avantPouce() ? 1 : Infinity, BASE_POUCE + PENTE_POUCE * PENTE_GLOBALE * L('pouce'))),
    // 27/12 : zone fine (config.js). Un point élargit la zone d'autant qu'avant (2 % × PENTE × POINT) ; les malus des pièces (precisionMalus, niveauxToupie) comptent
    // pour moitié : même le pire assemblage garde une zone. Sans ce détail (fiche d'une pièce), un total négatif est un malus.
    parfait: PARFAIT_AVANT ? 0.1 * f(0.2, L('precision')) : ZONE_PARFAIT + 0.1 * 0.2 * PENTE_GLOBALE * (L('precision') - (1 - MALUS_ZONE) * (niv.precisionMalus ?? Math.min(0, niv.precision || 0)) * POINT.precision),
    toupies: 1 + Math.round(Math.max(0, L('multi'))),
    pouces: globalThis.__SANS_DOUBLE_POUCE ? 1 : 1 + Math.round(Math.max(0, L('pouces'))), // 30/12 : Coups de pouce par lancer
    nid: (n => globalThis.__NID_PLANCHER ? Math.max(-9, n) : n)(Math.trunc(2 * L('nid') + Math.sign(L('nid')) * 1e-6) / 2), // 17/12 soir (Louis) : plus de plancher à −9 (ancien : globalThis.__NID_PLANCHER = true) // 9/12 : au DEMI-cafard près (vers 0) : 0,5 = +1 cafard un lancer sur deux ; // arrondi vers 0 (un malus −5,4 = −5, plus −6) ; 8/12 : le ×0,85 du 7/12 est retiré (1 Nid acheté = 1 niveau → 0,85 → 0 cafard !) : le Nid s'équilibre par son prix
    prime: f(0.12, L('prime')) * (1 + doreSurplus * (CAFARDS.multDore - 1) / CAFARDS.multDore), // + le surplus de dorés au-delà de 100 % (avant : f(0.12, L('prime')))
    chanceDore: proba(doreBrut), doreSurplus, // (avant le 16/12 nuit : sans plafond, le surplus au-delà de 100 % ne servait à rien) // 16/12 : proportionnel aux points comme les pouvoirs (avant : 2,5 % offerts dès le moindre point : P ? 0,025 + 0,015 × PENTE × P : 0) ; même effet pour l'Âme pépite niveau 3
    comboFenetre: f(0.15, L('combo')),
    comboBonus: 0.06 * f(0.03 / 0.06, L('combo')), // 7/12 : pente 0,035 → 0,03 (Louis : Combo un peu fort)
    // 27/12 (valeurs fixes) : en 💰 ajoutés à chaque gobelin. Prime : +X 💰 par point ; surplus de Chance au-delà de 100 % = autant de dorés en plus.
    primePlus: CAFARDS.prime * (ARGENT_FIXE.prime * PENTE_GLOBALE * L('prime') + doreSurplus * ARGENT_FIXE.dore),
    dorePlus: CAFARDS.prime * ARGENT_FIXE.dore,
    comboPlus: CAFARDS.prime * ARGENT_FIXE.combo * 0.06 * f(0.03 / 0.06, L('combo')),
    tauxInteret: TAUX_INTERET * f(TIRELIRE_PAR_NIVEAU, L('tirelire')), // 8/12 : taux d'intérêts par manche, sans plafond
    pvBonus: Math.round(PV_PAR_VITALITE * PENTE_GLOBALE * P('vitalite')),
    veine: P('veine'),
  });
}
// 19/12 (Louis : « on a 2 toupies, mais toutes les stats sont divisées par 1,2 ») : avec n Jumelles, chaque stat devient d = DIVISEUR_JUMELLE^n
// fois moins bonne (la Jumelle ne se prend qu'une fois). Une valeur principale par stat :
// - plus haut = mieux : ÷ d (diamètre → rayon, poids → masse, lames, rebond, rotation → tours, élan → vitesse, précision → zone parfaite,
//   prime, combo → bonus du combo, tirelire → taux, pouvoirs feu/arc/toile/laser/souffle/tornade, Chance) ;
// - probabilités (critique, blocage, cafards dorés) : la proba finale ÷ d (le multiplicateur de critique au-delà de 100 % ne change pas) ;
// - plus bas = mieux (dégâts reçus = inertie, perte de vitesse = endurance, seuil de chute = équilibre, frottement = glisse) : × d,
//   ou ÷ d si la valeur est négative (une glisse qui accélère accélère moins) ;
// - comptes (Nid en cafards, PV de Vitalité) : bonus ÷ d, malus × d (Nid au demi-cafard près, vers 0 ; PV arrondis).
// Inchangés : nombre de toupies, effets secondaires (dérive, vitesse gardée au bord, durées/portées des pouvoirs, fenêtre du combo).
function diviserJumelle(n, s) {
  if (!n || !jumelleDivise()) return s;
  const d = DIVISEUR_JUMELLE ** n, moins = x => x / d, pire = x => (x >= 0 ? x * d : x / d), compte = x => (x >= 0 ? x / d : x * d);
  for (const k of ['rayon', 'masse', 'lames', 'rebond', 'tours', 'vitesse', 'parfait', 'prime', 'comboBonus', 'tauxInteret', ...(globalThis.__FEU_AVANT_26_12 ? ['feu'] : []), 'arc', 'toile', 'laser', 'souffle', 'tornade', 'crit', 'blocage', 'chanceDore', 'veine', 'pouce', 'deploie', 'amplification']) s[k] = moins(s[k]);
  for (const k of ['inertie', 'perte', 'seuilChute', 'frottement']) s[k] = pire(s[k]);
  s.perteDepl = 1 - Math.exp(-s.frottement);
  s.nid = Math.trunc(2 * compte(s.nid) + Math.sign(s.nid) * 1e-6) / 2;
  s.primePlus = compte(s.primePlus); s.comboPlus = compte(s.comboPlus); // 27/12 : 💰 fixes (un malus reste un malus)
  s.pvBonus = Math.round(compte(s.pvBonus));
  return s;
}

// ENDURANCE CALCULÉE (4/12, Louis) : temps restant avant la chute = (tr/min actuels ÷ départ − seuil) ÷ % de perte par seconde.
// Indépendante de la vitesse de rotation. Sans argument : au départ. w : rotation actuelle ; w0 : rotation de départ.
export function tempsRotation(s, w = s.tours, w0 = s.tours) { return Math.max(0, w / w0 - s.seuilChute) / Math.max(s.perte, 1e-4); } // 17/12 : perte 0 possible → au plus 10 000 s (pas d'infini)
const pctPerteAncien = s => String(Math.round(s.perte * 1000) / 10).replace('.', ','); // « 3,3 » (%/s)
export const pctPerte = s => String(Math.round(s.perte * 10000) / 100).replace('.', ','); // 17/12 (Louis : « bloqué à 3 % ») : 2 décimales, chaque achat se voit (« 3,02 »)

// Niveaux d'une toupie = somme des niveaux de ses pièces (selon le niveau de chaque pièce) + améliorations achetées en partie
// nivPieces : { idPiece: niveau de la pièce (1 par défaut) }
// Achats LINÉAIRES depuis le 5/12 : chaque niveau acheté vaut autant que le premier (NIVEAU_ACHAT, boutique.js) ; seul le prix monte.
// (historique, 29/11 : achats dégressifs ln(1 + 0,06 n) / 0,06 — retiré.)
export function niveauxToupie(equipe, achats = {}, nivPieces = {}) {
  const n = {};
  for (const id of Object.values(equipe)) {
    if (!PIECE[id]) continue;
    for (const [k, v] of Object.entries(niveauxPiece(PIECE[id], nivPieces[id] || 1))) { n[k] = (n[k] || 0) + v; if (k === 'precision' && !PARFAIT_AVANT) n.precisionMalus = (n.precisionMalus || 0) + Math.min(0, v); /* 27/12 : part des malus (calculer) */ if (ECARTS_30_12 && PIECE[id].niveaux.multi && k === 'elan') n.multiElan = v; if (ECARTS_30_12 && PIECE[id].niveaux.multi && k === 'puissance') n.multiPuissance = v; /* 30/12 : combat.js, ecartMulti */ }
  }
  if (!PARFAIT_AVANT) n.precisionMalus ??= 0; // sans malus de pièce, un total négatif vient d'ailleurs : compté entier
  for (const st of STATS) if (achats[st.id]) n[st.id] = (n[st.id] || 0) + achats[st.id]; // Multi-lancer : 1 achat = 1 toupie de plus, sans dégressivité
  if (achats.jumelle) n.jumelle = achats.jumelle; // 19/12 : augmente Jumelle (stats ÷ DIVISEUR_JUMELLE dans calculer)
  return n;
}

// Bornes de chaque stat sur TOUS les assortiments possibles (une pièce par emplacement, niveaux 1 à max).
// Les niveaux s'additionnent emplacement par emplacement : le pire (meilleur) assortiment = la somme des pires (meilleures)
// contributions de chaque emplacement. Les barres vont de 1 % (pire assortiment) à 100 % (meilleur assortiment au niveau max).
export const BORNES = (() => {
  const b = {};
  for (const st of STATS) {
    let lo = 0, hi = 0;
    for (const slot of SLOTS) {
      let mn = Infinity, mx = -Infinity;
      for (const p of PIECES.filter(x => x.slot === slot.id && (!x.niveaux.pouces || st.id === 'pouces')))  // 30/12 : les malus énormes de la Couronne à deux réacteurs ne changent pas l'échelle des barres
        for (let k = 1; k <= NIVEAU_PIECE_MAX; k++) { const v = niveauxPiece(p, k)[st.id] || 0; mn = Math.min(mn, v); mx = Math.max(mx, v); }
      if (mn !== Infinity) { lo += mn; hi += mx; }
    }
    if (lo === hi) hi = lo + 10; // 26/12 : stat sans pièce (Coup de pouce) : barre de 0 à 10 points achetés (sinon elle ne bougeait jamais)
    b[st.id] = { min: lo, max: hi };
  }
  return b;
})();

// 29/12 (Louis : le cumul des pièces peut descendre sous 0) : calculer() reste en ligne droite, même sous 0 (les points sont une dette que les achats remboursent) ;
// la toupie, elle, garde un corps possible. Bornes posées ICI seulement : statsToupie est ce que lisent la physique, les bots, la jauge et l'argent ; l'atelier et la
// boutique affichent la même valeur. Pas de borne aux Lames : négatives, elles retirent des dégâts (combat.js), comme le Poids sous 0 (masseCoup, le poids sans borne).
// Avec le rabot d'avant (globalThis.__PIECES_PLANCHER_AVANT_29_12), aucune borne : rien ne change.
export const BORNES_PHYSIQUES = {
  rayon: [0.02, Infinity], // 4 cm de diamètre
  masse: [0.2 * MASSE_BASE, Infinity], // 20 g : plus légère, un choc la projetterait à plusieurs mètres par seconde (÷ masse)
  tours: [600 * PLANCHER, Infinity], vitesse: [0.95 * PLANCHER, Infinity], // 1 % de la base, le minimum que le rabot garantissait
  parfait: [0, Infinity], seuilChute: [0, 0.9], rebond: [0.05, Infinity], vitesseBord: [0.05, Infinity], // un bord ne renvoie jamais la toupie à travers lui
  nid: [-9, Infinity], comboFenetre: [0.1, Infinity], comboPlus: [0, Infinity], comboBonus: [0, Infinity], tauxInteret: [0, Infinity],
};
export function bornerPhysique(s) {
  s.masseCoup = s.masse;
  if (!PIECES_PLANCHER) for (const [k, [lo, hi]] of Object.entries(BORNES_PHYSIQUES)) s[k] = Math.min(hi, Math.max(lo, s[k]));
  return s;
}
export function statsToupie(equipe, achats = {}, nivPieces = {}) { return bornerPhysique(calculer(niveauxToupie(equipe, achats, nivPieces))); }
// Points qui manquent pour que la stat remonte, quand elle est au minimum et que son total est négatif (0 sinon) ; niv : points de la toupie entière
const CHAMP_DETTE = { diametre: 'rayon', poids: 'masse', puissance: 'tours', elan: 'vitesse', precision: 'parfait', critique: 'crit', chance: 'chanceDore', feu: 'feuDuree' }; // (les autres stats bornées portent leur propre nom)
export function detteStat(id, niv) {
  const n = niv[id] || 0, c = CHAMP_DETTE[id] || id;
  if (!(n < 0)) return 0;
  const v = x => bornerPhysique(calculer({ ...niv, [id]: x }))[c], v0 = v(n);
  if (v0 === undefined || v(n - 0.5) !== v0) return 0; // pas au minimum : un point de moins baisserait encore la stat
  let lo = n, hi = 1; // (à +1 point, toute stat a bougé)
  for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; v(m) === v0 ? (lo = m) : (hi = m); }
  return hi - n;
}

export function passifToupie(equipe) { return PIECE[equipe.ame]?.passif || null; }

// Puissance globale (pour simuler les duels entre bots) : somme pondérée des niveaux
export function puissance(equipe, achats = {}, nivPieces = {}) {
  const n = niveauxToupie(equipe, achats, nivPieces);
  return 40 + Object.entries(n).reduce((a, [k, v]) => k === 'precisionMalus' || k === 'multiElan' || k === 'multiPuissance' ? a : a + v * (STAT[k]?.special ? 1.3 : 1), 0);
}

// Effet d'un nombre de niveaux sur une stat, en unités réelles et signé (« +7 % de chance », « −5 g »)
// 7/12 (Louis : « on passe de 1 g à 1 g alors que dans le code on passe de 1,2 g à 1,4 g ; afficher le maximum d'infos ») :
// TOUS les nombres avec leurs décimales (virgule française) : 2 chiffres significatifs sous 10 (0,042 ; 0,6 → 0,6 ; 3,4), 1 décimale
// jusqu'à 100, aucune au-delà ; jamais « +0 » pour un vrai effet. min : décimales minimum (ex. 1 pour « tombe sous 25,4 % »).
export const nb = (x, min = 0) => {
  const ax = Math.abs(x);
  const d = Math.max(min, ax < 1e-9 ? 0 : ax < 10 ? Math.min(3, 1 - Math.floor(Math.log10(ax))) : ax < 100 ? 1 : 0);
  let s = x.toFixed(d); if (d > min) s = s.replace(new RegExp(`0{1,${d - min}}$`), '').replace(/\.$/, '');
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
  return s.replace('-', '−').replace('.', ',');
};
const sg = x => (x >= 0 ? '+' : '') + nb(x);
export function effet(id, n) {
  const a = calculer({}), b = calculer({ [id]: n });
  switch (id) {
    case 'endurance': return `${sg((b.perte - a.perte) * 100)} %/s de perte de vitesse (${sg(tempsRotation(b) - tempsRotation(a))} s de rotation)`;
    case 'diametre': return `${sg((b.rayon - a.rayon) * 200)} cm de diamètre`;
    case 'poids': return `${sg(b.masse - a.masse)} g`;
    case 'glisse': return `perd ${nb(Math.abs(b.perteDepl - a.perteDepl) * 100)} % ${b.perteDepl <= a.perteDepl ? 'de moins' : 'de plus'} de vitesse de déplacement par seconde`;
    case 'lames': return VALEURS_FIXES() ? `${sg(plusCoupLames(b).gobelin - plusCoupLames(a).gobelin)} dégâts par coup${MEME_COUP ? '' : ' sur un gobelin'}` /* 27/12 */ : `${sg((b.lames / a.lames - 1) * 100)} % de dégâts`;
    case 'inertie': return b.inertie <= a.inertie ? `−${nb((partRecue(a) - partRecue(b)) * 100)} % de dégâts reçus` : `+${nb((partRecue(b) - partRecue(a)) * 100)} % de dégâts reçus`;
    case 'equilibre': { // 21/12 : assez de décimales pour que l'écart se voie (plus de « 25,0 % (au lieu de 25,0 %) ») ; écart nul : ligne masquée (null)
      let d = 1; while (!globalThis.__FICHE_PIECE_AVANT && d < 4 && (b.seuilChute * 100).toFixed(d) === (a.seuilChute * 100).toFixed(d)) d++;
      if (!globalThis.__FICHE_PIECE_AVANT && (b.seuilChute * 100).toFixed(d) === (a.seuilChute * 100).toFixed(d)) return null;
      return `tombe sous ${nb(b.seuilChute * 100, d)} % (au lieu de ${nb(a.seuilChute * 100, d)} %)`; }
    case 'rebond': return `${sg(100 * (perteBord(a) - perteBord(b)))} % de rotation en moins perdue par bord, ${sg((b.vitesseBord - a.vitesseBord) * 100)} % de vitesse gardée (bord normal)`;
    case 'agressivite': return `${sg(b.attraction)} d'attraction vers les cibles`;
    // (2/12, Louis) on affiche des NIVEAUX : les % ne s'additionnent pas (3 pièces à « 26 + 23 + 19 % » ≠ 68 %)
    case 'blocage': return `${sg(b.blocage * 100)} % de coups bloqués`;
    case 'critique': return `${sg(b.crit * 100)} % de chance de critique`;
    case 'puissance': return `${sg(b.tours - a.tours)} tr/min`;
    case 'elan': return `${sg((b.vitesse - a.vitesse) * 100)} cm/s au lancer`;
    case 'pouce': return avantPouce() ? `${sg((b.pouce - a.pouce) * 100)} % de la vitesse du lancer au Coup de pouce` : `${sg((b.pouce - a.pouce) * 100)} % de l'élan ${pouceSurLancer() ? 'du lancer' : 'de base'} au Coup de pouce`;
    case 'deploie': return `${sg((b.deploie - a.deploie) * 100)} cm de portée des lames (lancer normal à fond)`;
    case 'amplification': { const d = b.amplification - a.amplification; return globalThis.__MULTIPLICATIONS_27_12 ? `${sg(d * 100)} % de dégâts ${apresBord()}` : `${sg(d)} ${motDegat(d)} ${apresBord()}`; } // 27/12 : valeurs fixes
    case 'precision': return `${sg((b.parfait - a.parfait) * 100)} % de zone PARFAIT${b.parfait <= 0 ? ' (toujours aucun lancer parfait)' : a.parfait <= 0 ? ' (le lancer parfait revient !)' : ''}`;
    case 'pouces': return `${sg(b.pouces - a.pouces)} Coup de pouce par lancer`;
    case 'multi': { const d = b.toupies - a.toupies; return `${sg(d)} toupie${Math.abs(d) > 1 ? 's' : ''} par lancer`; }
    case 'nid': { const d = b.nid - a.nid; // 21/12 : un demi-cafard = 1 cafard de plus un lancer sur deux (capacite, match.js)
      if (globalThis.__FICHE_PIECE_AVANT || d % 1 === 0) return `${sg(d)} gobelin${Math.abs(d) > 1 ? 's' : ''} sur le bureau`;
      const e = Math.trunc(d), u = Math.sign(d);
      return e ? `${sg(e)} gobelin${Math.abs(e) > 1 ? 's' : ''} sur le bureau, ${sg(e + u)} un lancer sur deux` : `${sg(u)} gobelin sur le bureau un lancer sur deux`; }
    case 'prime': return VALEURS_FIXES() ? `${sg(b.primePlus)} 💰 par gobelin` /* 27/12 */ : `${sg((b.prime - 1) * 100)} % d'argent par gobelin`;
    case 'chance': return `${nb(b.chanceDore * 100)} % de gobelins dorés`;
    case 'combo': return VALEURS_FIXES() ? `${sg(b.comboPlus - a.comboPlus)} 💰 par gobelin en combo` /* 27/12 */ : `${sg((b.comboBonus - a.comboBonus) * 100)} % par gobelin en combo`;
    case 'vitalite': return `${sg(b.pvBonus - a.pvBonus)} PV au départ`;
    case 'tirelire': return `${sg((b.tauxInteret - a.tauxInteret) * 100)} % d'intérêts par manche`;
    case 'veine': return `${sg((probaMieux(b.veine) - probaMieux(a.veine)) * 100)} % d'offres rares ou mieux`;
    default: return STAT[id]?.fmt(b) ?? '—'; // pouvoirs (feu, souffle, éclairs, tourbillon) : la valeur obtenue
  }
}

// Style de duel d'une toupie (comme en compétition, docs/DUELS-STYLES.md) : d'après la somme des niveaux de chaque famille
// de stats. Affiché au bilan pour l'adversaire suivant : on peut s'adapter (contre une Attaque, Poids/Inertie…).
export const STYLES = {
  attaque: { nom: 'Attaque', icone: '⚔️', contre: 'Défense (Poids, Inertie)' },
  defense: { nom: 'Défense', icone: '🛡️', contre: 'Endurance (Endurance, Glisse)' },
  endurance: { nom: 'Endurance', icone: '🔋', contre: 'Attaque (Lames, Élan)' },
  equilibre: { nom: 'Équilibre', icone: '⚖️', contre: 'ce qui te réussit' },
};
export function styleToupie(niv) {
  const S = l => l.reduce((a, id) => a + Math.max(0, niv[id] || 0), 0);
  const sc = { attaque: S(['lames', 'elan', 'agressivite', 'critique']), defense: S(['poids', 'inertie', 'equilibre', 'diametre']), endurance: S(['endurance', 'glisse', 'souffle']) };
  const [[a, va], [, vb]] = Object.entries(sc).sort((x, y) => y[1] - x[1]);
  return va < 3 || va < vb * 1.3 ? 'equilibre' : a;
}

// PV de départ d'un joueur : le total commun + la Vitalité de ses pièces
export const pvDepart = (base, equipe, nivPieces = {}) => base + statsToupie(equipe, {}, nivPieces).pvBonus;

// 18/12 (Louis, étape 4 : « une fois que les stats arrivent à 100 %, qu'est-ce qu'elles deviennent ? ») : ce que fait un point de plus quand
// la stat est au bout (100 % de chance, ou plus aucune perte). Lu dans calculer() ci-dessus (règle 7) ; null si la stat n'est pas au bout.
// Sert à l'aide de chaque stat et aux offres de la boutique.
export const AU_DELA_100 = {
  critique: () => globalThis.__CRIT_X2 ? 'tous tes coups sont déjà critiques (×2) : un point de plus n\'a AUCUN effet (le critique reste ×2)'
    : 'tous tes coups sont déjà critiques : chaque % de Critique au-dessus de 100 devient des % de dégâts critiques (120 % → coups ×2,2, 150 % → ×2,5)',
  blocage: () => globalThis.__BLOCAGE_SOUFFLE ? 'tous les coups sont déjà bloqués : chaque point de plus devient du Second souffle' : 'tous les coups sont déjà bloqués : chaque point de plus devient 1 point d\'Endurance (moins de perte de vitesse)',
  chance: () => 'tous les gobelins sont déjà dorés : chaque point de plus devient de la Prime (autant d\'argent qu\'un doré de plus)',
  veine: () => globalThis.__CHANCE_PLAFOND ? 'que des offres légendaires : un point de plus ne fait plus monter que la chance d\'offre mythique (Multi-lancer)'
    : `que des offres légendaires : chaque offre de Chance donne désormais ses points ×${nb(MULT_CHANCE_AU_DELA, 1)} à une AUTRE stat tirée au hasard (écrite sur l'offre), au prix d'un achat de Chance : l'achat compte pour la Chance, le prix de la stat tirée ne monte pas`,
  endurance: () => 'la toupie ne perd déjà plus de vitesse sans choc : un point de plus n\'a aucun effet',
  glisse: () => 'la pointe ne frotte déjà plus : un point de plus n\'a aucun effet',
  inertie: () => 'les chocs ne coûtent déjà plus rien : un point de plus n\'a aucun effet',
  equilibre: () => 'la toupie ne tombe déjà plus d\'elle-même (seuil 0 %) : un point de plus n\'a aucun effet',
};
const AU_BOUT = { critique: s => s.crit >= 1, blocage: s => s.blocage >= 1, chance: s => s.chanceDore >= 1, veine: s => pctChance(s.veine) >= 1 - 1e-9,
  endurance: s => s.perte <= 0, glisse: s => !glisseNeg() && s.frottement <= 0, inertie: s => s.inertie <= 0, equilibre: s => s.seuilChute <= 0 };
export const auDela100 = (id, s) => AU_BOUT[id]?.(s) ? AU_DELA_100[id]() : null;

// 18/12 (Louis, étape 4 bis : « 3,2 % → 3,1 % de perte : à quoi ça correspond en secondes, dans le jeu ? ») : ce que la valeur d'une stat
// CHANGE EN JEU, calculé avec les formules du jeu (tempsRotation, coup de physics.js, argent de match.js) pour une toupie donnée.
// v : la valeur concrète (nombre) ; f : comment l'écrire ; q : ce que c'est. Absentes : stats déjà en unités de jeu (cm, g, tr/min, cm/s,
// PV, cafards, 💰) ou sans traduction honnête (Précision : dépend du joueur ; Arc et Laser : de la vitesse et de la longueur ; Combo : déjà en s).
// Ancien affichage (sans ces lignes) : globalThis.__AIDE_STATS_AVANT = true
const sec = x => x >= 9999 ? 'sans fin' : `${nb(x, 1)} s`, trmin = x => `${nb(Math.round(x))} tr/min`;
export const coupCafard = s => VALEURS_FIXES() && !globalThis.__DEGATS_AVANT_21_12 ? COMBAT.K_CAFARD_ROTATION * Math.max(0, Math.max(0, s.vitesse / COMBAT.V_REF) + Math.max(0, s.tours / COMBAT.ROT_REF) + poidsCoup(s) + s.lames + ecartAttaque(s, s.vitesse, s.tours, poidsCoup(s))) / 4 /* 27/12 : le vrai coup (combat.js, degats), une somme */ : DEGATS_BASE * s.lames * elanCoup(s.vitesse, s.masse) * s.tours / ROTATION_CAFARD; // 1er coup (vitesse et rotation du lancer), sans critique ni hasard (×0,9 à ×1,1)
export const CONCRET = {
  endurance: { v: s => tempsRotation(s), f: sec, q: 'de rotation sans choc' },
  equilibre: { v: s => tempsRotation(s), f: sec, q: 'de rotation sans choc' },
  inertie: { v: s => 100 * partRecue(s), f: trmin, q: 'perdus pour un choc qui coûterait 100 tr/min', qc: 'perdus / choc de 100' },
  // 18/12 (étape 5) : Glisse négative → valeur NÉGATIVE = −(secondes pour passer de la vitesse de lancer au plafond VITESSE_MAX_GLISSE)
  glisse: { v: s => s.frottement > 0 ? 100 * s.vitesse / s.frottement : s.frottement < 0 ? -Math.max(0, Math.log(VITESSE_MAX_GLISSE / s.vitesse)) / -s.frottement : Infinity,
    f: x => Number.isFinite(x) && x >= 0 ? `${nb(x)} cm` : x < 0 ? `accélère : ${nb(VITESSE_MAX_GLISSE * 100)} cm/s en ${nb(-x)} s` : 'sans fin',
    qx: (x, court) => x < 0 ? (court ? '' : 'après le lancer, sans bord ni choc : elle glisse sans fin') : null, q: 'glissés après le lancer, sans bord ni choc', qc: 'glissés après le lancer' },
  rebond: { v: s => perteBord(s) * s.tours, f: x => x >= 0 ? trmin(x) : `+${trmin(-x)}`, q: 'perdus à chaque bord (au départ)' },
  lames: { v: coupCafard, f: x => `${nb(x, 1)} dégâts`, q: () => `au 1er coup sur un gobelin (1re manche : ${nb(CAFARDS.vieCafard(1, 1), 1)} PV)`, qc: 'au 1er coup sur un gobelin' },
  critique: { v: s => 1 + s.crit * (s.critMult - 1), f: x => `×${nb(x, 2)}`, q: 'de dégâts en moyenne' },
  blocage: { v: s => 100 * s.blocage, f: x => `${nb(x, 1)} sur 100`, q: BLOCAGE_GOBELINS ? 'chocs bloqués' : 'coups reçus bloqués en duel' },
  chance: { v: s => 100 * s.chanceDore, f: x => `${nb(x, 1)} sur 100`, q: 'gobelins dorés' },
  prime: { v: s => VALEURS_FIXES() ? CAFARDS.prime + s.primePlus /* 27/12 */ : CAFARDS.prime * s.prime, f: x => `${nb(x, 2)} 💰`, q: globalThis.__PRIME_FIXE_17_12 ? 'par gobelin (sans doré ni combo)' : globalThis.__PRIME_EXPONENTIELLE ? 'par gobelin à l\'étape 1 (sans doré ni combo ; +10 % par étape)' : globalThis.__PRIME_LOG_20_12 ? 'par gobelin à l\'étape 1 (sans doré ni combo ; puis de plus en plus lentement, ×1,33 à l\'étape 10)' : `par gobelin à l'étape 1 (sans doré ni combo ; ×${nb(CAFARDS.primeEtape(PALIERS_PRIME.length + 1), 2)} ${HAUSSE_APRES_PALIERS ? `à l'étape ${PALIERS_PRIME.length + 1}, puis +${nb(100 * HAUSSE_APRES_PALIERS, 0)} % par étape` : `à partir de l'étape ${PALIERS_PRIME.length + 1}`})` }, // 19/12 : hausse par étape
  souffle: { v: s => s.souffle * s.tours, f: x => `+${trmin(x)}`, q: 'rendus par le 1er gobelin' },
  feu: globalThis.__FEU_AVANT_26_12 ? { v: s => s.feu * DEGATS_BASE * s.lames, f: x => `${nb(x, 1)} dégâts/s`, q: 'à un gobelin dans les flammes' }
    : { v: s => s.feuDuree, f: x => `${nb(x, 1)} s`, q: 'de flammes au sol derrière elle' },
  deploie: { v: s => 100 * s.deploie, f: x => `${nb(x)} cm`, q: globalThis.__LAMES_ZERO_AVANT_28_12 ? 'de portée des lames au-delà du bord (lancer normal à fond ; ×1,25 au parfait, moins quand elle ralentit)' : 'de portée des lames au-delà du bord (lancer normal à fond ; plus au parfait, 0 quand elle tombe)', qc: 'de portée des lames' },
  amplification: globalThis.__MULTIPLICATIONS_27_12 ? { v: s => 100 * s.amplification, f: x => `+${nb(x)} %`, q: 'de dégâts ' + apresBord(), qc: globalThis.__AMPLI_UNE_CHARGE ? 'au coup après un bord' : 'par bord, au coup suivant' }
    : { v: s => s.amplification, f: x => `+${nb(x)} ${motDegat(x)}`, q: apresBord() + (MEME_COUP ? '' : ' (contre un gobelin)'), qc: globalThis.__AMPLI_UNE_CHARGE ? 'au coup après un bord' : 'par bord, au coup suivant' }, // 27/12 : valeurs fixes
  pouce: { v: s => 100 * s.pouce * (pouceSurLancer() ? s.vitesse : elanDeBase()), f: x => `${avantPouce() ? '' : '+'}${nb(x)} cm/s`, q: () => avantPouce() ? 'rendus par le Coup de pouce (lancer à pleine jauge)' : pouceSurLancer() ? 'ajoutés par le Coup de pouce (lancer à pleine jauge)' : 'ajoutés par le Coup de pouce', qc: 'au Coup de pouce' },
};
const quoi = c => typeof c.q === 'function' ? c.q() : c.q;
// 21/12 (Louis : « bien mettre les informations dans le jeu ») : fiche d'une pièce (inspection). Ancien affichage : globalThis.__FICHE_PIECE_AVANT
// Effet d'une pièce, ou null si tous ses nombres sont nuls une fois arrondis (ligne masquée plutôt que « +0 »).
export const effetVisible = (id, v) => {
  const t = effet(id, v); if (globalThis.__FICHE_PIECE_AVANT) return t;
  return t != null && (t.match(/\d+(?:[.,]\d+)?/g) || ['1']).some(x => +x.replace(',', '.') !== 0) ? t : null;
};
// Ce que fait un pouvoir CONTRE LES CAFARDS (s = stats de la toupie avec la pièce). Cadences à 600 tr/min et vitesse moyenne (×1, physics.js) ;
// force de l'éclair et taille de la toile : poids moyen des tireurs (÷ CHOC.masseRef, physics.js : ×1 en moyenne).
export const POUVOIR_CAFARDS = {
  feu: s => !globalThis.__FEU_AVANT_26_12 ? `${nb(FEU_REF.gobelin * forceFeu(s), 1)} dégâts par seconde à un gobelin dans les flammes, à chaque passage (flammes de ${nb(s.feuDuree)} s)` : `${nb(s.feu * DEGATS_BASE * s.lames, 1)} dégâts par seconde à un gobelin dans les flammes (flammes de ${nb(s.feuDuree)} s)`,
  arc: s => `un éclair de ${nb(DEGATS_BASE * pouvoirAvecLames(s.arc, s, 'arc', s.masse / MASSE_BASE / 1.72 /* CHOC.masseRef */, 1 / 1.72), 1)} dégâts environ toutes les ${nb(TOURS_ECLAIR / s.tours, 1)} s, sur le gobelin le plus proche à ${nb(s.arcPortee * 100)} cm`,
  laser: s => `jusqu'à ${nb(DEGATS_BASE * pouvoirAvecLames(s.laser, s, 'laser') * 2 * 1.2, 1)} dégâts au gobelin qui coupe une ligne tendue d'un bord à l'autre`, // longueur × CHOC.laserLong (2) × 1,2 (physics.js)
  toile: s => `une toile environ toutes les ${nb(TOURS_TOILE / s.tours, 1)} s, qui reste ${nb(s.toileDuree)} s : un gobelin pris dedans avance ${nb(TOILE_UNIQUE ? 1 + TOILE_FREIN * pouvoirAvecLames(s.toile, s, 'toile') : 4, 1)} fois moins vite`,
  tornade: s => `aspire les gobelins jusqu'à ${nb((s.tornadeRayon - 0.046) * 100)} cm autour de la toupie`,
  souffle: s => `+${trmin(s.souffle * s.tours)} rendus par le 1er gobelin écrasé`,
};
export const pouvoirCafards = (id, s) => !globalThis.__FICHE_PIECE_AVANT && POUVOIR_CAFARDS[id] && s[id] > 0 ? POUVOIR_CAFARDS[id](s) : null;
// Texte « en jeu » d'une toupie (aide) ; et avant → après (offre de boutique). null si la stat n'en a pas.
export const concret = (id, s) => { const c = !globalThis.__AIDE_STATS_AVANT && CONCRET[id]; if (!c) return null; const v = c.v(s); return `${c.f(v)} ${c.qx?.(v) ?? quoi(c)}`.trim(); };
export const concretAvantApres = (id, a, b, court = false) => { const c = !globalThis.__AIDE_STATS_AVANT && CONCRET[id]; if (!c) return null; // court : texte bref (offre)
  const x = c.f(c.v(a)), y = c.f(c.v(b)); return x === y ? null : `${x} → ${y} ${c.qx?.(c.v(b), court) ?? (court && c.qc ? c.qc : quoi(c))}`.trim(); };

// 18/12 (Louis, étape 6 : « quand on clique sur Chance, ça propose des pièces qui n'ont pas de Chance ») : recherche de l'atelier.
// Bug : la recherche comparait aussi les IDENTIFIANTS (« chance » = id du Trèfle doré, alors que la stat nommée « Chance » est veine) et
// gardait les pièces dont le NOM contient le mot. Maintenant : un nom de stat exact (clic sur une stat) → cette stat seule ; sinon un
// identifiant exact ; sinon les stats dont le nom contient le texte. Une pièce est proposée si elle a la stat (bonus ou malus, jamais 0) ;
// par son nom seulement quand le texte n'est pas une stat. Ancien : globalThis.__RECHERCHE_AVANT = true (ui.js).
const sansAccentR = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function statsRecherche(texte) {
  const q = sansAccentR(texte);
  if (!q) return [];
  const nom = STATS.filter(st => sansAccentR(st.nom) === q);
  if (nom.length) return nom;
  const id = STATS.filter(st => st.id === q);
  return id.length ? id : STATS.filter(st => sansAccentR(st.nom).includes(q));
}
export function piecesRecherche(texte, pieces = PIECES) {
  const q = sansAccentR(texte), stats = statsRecherche(texte), ids = new Set(stats.map(st => st.id));
  const estStat = stats.some(st => sansAccentR(st.nom) === q || st.id === q);
  return pieces.map(p => {
    const n = niveauxPiece(p, 1), cles = Object.keys(n).filter(k => ids.has(k) && n[k]);
    if (cles.length) { const cle = cles.reduce((a, b) => n[b] > n[a] ? b : a); return { p, v: n[cle], st: STAT[cle] }; }
    return q && !estStat && sansAccentR(p.nom).includes(q) ? { p, v: 0, st: null } : null;
  }).filter(Boolean);
}
