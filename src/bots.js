// Les bots : ils simulent de vrais joueurs. Chacun a une toupie faite de pièces au hasard (avec niveaux de pièce),
// un niveau de jeu (habileté), une façon de dépenser son argent (style), parfois un terrain.
// Pendant que tu joues tes lancers, eux « jouent » les leurs : leur argent dépend de leur toupie, de leur habileté
// et de la résistance des cafards, et ils achètent vraiment dans la boutique (mêmes prix que toi).
import { PARTIE, CAFARDS, ECONOMIE, BOUTIQUE, EQUILIBRE_17_12, MASSE_BASE, PARFAIT_AVANT, DEGATS_BASE, COMBAT as REGLAGES_COMBAT, NID_29_12, GOBELINS_MINI, POUVOIRS_UNIQUES, ECARTS_30_12, TOILE_SANS_ROTATION } from './config.js';
import { PIECES, PIECE, nivMaxPiece, SLOTS, RARETES } from './data/pieces.js';
import { TERRAINS } from './data/terrains.js';
import { AMELIO, MANCHE_PRIORITE, paquet, paquetChance, tirerOffresPour } from './data/boutique.js';
// 18/12 (étape 4) : offre de Chance au-delà de 100 % → le bot l'évalue (et l'achète) comme la stat CIBLE tirée sur l'offre (points ×3,5,
// prix ×2,5 de cette stat), comme le joueur (match.js acheter). Ancien comportement : globalThis.__CHANCE_PLAFOND = true (l'offre n'a pas de cible).
export const offreBot = (o, achats) => (o.cible && !globalThis.__CHANCE_PLAFOND ? { id: o.cible, pq: (q => q && { ...q, idAchats: 'veine' })(paquetChance(o.cible, achats)) } /* 18/12 (Louis) : prix d'un lot commun de Chance, achats comptés pour la Chance */ : { id: o.id, pq: paquet(AMELIO[o.id], achats[o.id] || 0, o.rarete) });
import { statsToupie, tempsRotation, pvDepart, interets, interetsManche, forceFeu, usurePlusieurs, VALEURS_FIXES, coupCafard, pouvoirAvecLames } from './stats.js';
import { compositionAvant, compositionEtape, rapportMelange, TYPES, PRIME_CALEE, PART_SUPPLEMENT } from './data/cafards.js';
import { STRATEGIES, STRATEGIE, phaseDe, budgetDe, choisirAchat, piecesDe } from './strategies.js';
import { modAug, plusAug, prixAug, apresAchat, relancesGratuites, finMancheAug, reserveMission } from './augmentes.js'; // 15/12 : augmentes (aussi pour les bots)
// 7/12 (Louis) : la plupart des bots jouent une STRATÉGIE de build (src/strategies.js) ; les autres gardent un style au hasard
export const PART_BOTS_STRATEGES = 0.75;

const hasard = a => a[Math.floor(Math.random() * a.length)];
const entre = (a, b) => a + Math.random() * (b - a);

export const STYLES = {
  eco: { nom: 'économe', desc: 'Investit d\'abord dans le bureau, puis dans la toupie' },
  force: { nom: 'bagarreur', desc: 'Tout dans la toupie et le lanceur' },
  mixte: { nom: 'équilibré', desc: 'Un peu de tout' },
  specialiste: { nom: 'spécialiste', desc: 'Pousse 2 ou 3 stats à fond' },
};
const BUREAU = ['nid', 'prime', 'combo', 'chance', 'tirelire', 'veine'];
const COMBAT = ['lames', 'endurance', 'puissance', 'elan', 'inertie', 'equilibre', 'poids', 'diametre', 'critique', 'glisse', 'precision', 'blocage'];

// Une pièce au hasard, avec les mêmes chances de rareté que les boîtes mystère (un bot a ouvert des boîtes lui aussi)
function pieceAuHasard(slot) {
  const total = Object.values(RARETES).reduce((a, r) => a + r.chance, 0);
  let x = Math.random() * total * 0.9, rar = 'commune'; // un peu moins de légendaires que la moyenne
  for (const [id, r] of Object.entries(RARETES)) if ((x -= r.chance) < 0) { rar = id; break; }
  const pool = PIECES.filter(p => p.slot === slot && p.rarete === rar && !p.horsTirage); // 28/12 : pas de pièce retirée du tirage
  return pool.length ? hasard(pool) : hasard(PIECES.filter(p => p.slot === slot && !p.horsTirage));
}

const ARCHETYPES = [
  ['poids', 'inertie', 'equilibre', 'puissance'], // lourd
  ['elan', 'glisse', 'vitesse'], // rapide (Agressivité retirée le 29/11)
  ['lames', 'critique', 'feu'], // tranchant
  ['endurance', 'souffle', 'equilibre', 'inertie'], // endurant
  ['prime', 'chance', 'combo', 'nid', 'lames'], // économe
];
// 24/12 (Louis : « Oui, selon le rang ») : en CLASSÉ, les bots suivent le rang (points de rang du groupe), sans aucun bonus caché : ils visent
// mieux, possèdent de meilleures pièces et jouent plus souvent une vraie stratégie. Un réglage par rang (seuils = RANGS de progression.js),
// progression douce : on interpole entre deux rangs ; au-delà du dernier seuil, le dernier réglage. Mesures : tests/equilibrage/bots-rang.mjs
// h : habileté moyenne (chaque bot tire autour, ± 0,25 au plus) ; niv : chances des niveaux de pièces 1 à 5 ; strateges : part des bots à
// stratégie ; possede : chance d'avoir chaque pièce de sa stratégie ; choix : pièces parmi lesquelles il choisit ; terrain : part des bots à terrain.
export const REGLAGES_RANG = [
  { points: 0, h: 0.2, niv: [0.9, 0.1, 0, 0, 0], strateges: 0.05, possede: 0.35, choix: 2, terrain: 0.35 }, // Carton
  { points: 100, h: 0.3, niv: [0.7, 0.2, 0.1, 0, 0], strateges: 0.25, possede: 0.45, choix: 2, terrain: 0.35 }, // Bois
  { points: 250, h: 0.45, niv: [0.5, 0.3, 0.15, 0.05, 0], strateges: 0.52, possede: 0.5, choix: 2, terrain: 0.35 }, // Bronze
  { points: 450, h: 0.63, niv: [0.25, 0.3, 0.25, 0.15, 0.05], strateges: 0.87, possede: 0.65, choix: 3, terrain: 0.35 }, // Argent
  { points: 700, h: 0.68, niv: [0.1, 0.25, 0.3, 0.2, 0.15], strateges: 0.92, possede: 0.7, choix: 3, terrain: 0.35 }, // Or
  { points: 1000, h: 0.72, niv: [0, 0.1, 0.3, 0.3, 0.3], strateges: 0.97, possede: 0.8, choix: 4, terrain: 0.35 }, // Platine
  { points: 1400, h: 0.8, niv: [0, 0, 0.15, 0.35, 0.5], strateges: 1, possede: 0.9, choix: 4, terrain: 0.35 }, // Diamant
  { points: 1900, h: 0.87, niv: [0, 0, 0, 0.2, 0.8], strateges: 1, possede: 1, choix: 5, terrain: 0.35 }, // Maître de la Toupie
  { points: 2600, h: 0.92, niv: [0, 0, 0, 0, 1], strateges: 1, possede: 1, choix: 5, terrain: 0.35 }, // au-delà : dernier réglage
];
export function reglagesRang(points) {
  const L = REGLAGES_RANG, x = Math.max(0, +points || 0), i = L.findLastIndex(r => x >= r.points), a = L[Math.max(0, i)], b = L[Math.min(L.length - 1, i + 1)];
  const k = b.points > a.points ? (x - a.points) / (b.points - a.points) : 0, m = (u, v) => u + (v - u) * k;
  return { h: m(a.h, b.h), niv: a.niv.map((u, j) => m(u, b.niv[j])), strateges: m(a.strateges, b.strateges), possede: m(a.possede, b.possede), choix: Math.round(m(a.choix, b.choix)), terrain: m(a.terrain, b.terrain) };
}
export const ECART_RANG = 800; // essai : globalThis.__ECART_RANG (0 = bots tous au niveau du rang)
const NIV_BOTS = [0.6, 0.28, 0.12]; // sans rang : certains bots jouent leurs doublons
function niveauAuHasard(chances) { let x = Math.random(); for (let i = 0; i < chances.length - 1; i++) if ((x -= chances[i]) < 0) return i + 1; return chances.length; }

// pointsRang (partie classée) : voir REGLAGES_RANG ; sans lui (partie normale, tutoriel, simulations), rien ne change
export function creerBot(nom, pointsRang = null) {
  // bots variés : chacun a son propre niveau, autour du rang de la partie (± ECART_RANG points, le plus souvent près du milieu)
  const R = pointsRang == null ? null : reglagesRang(pointsRang + (globalThis.__ECART_RANG ?? ECART_RANG) * (Math.random() + Math.random() - 1));
  const niveauDe = id => R ? Math.min(nivMaxPiece(PIECE[id]), niveauAuHasard(R.niv)) : niveauAuHasard(NIV_BOTS);
  const equipe = {}, nivPieces = {}, arch = hasard(ARCHETYPES);
  const score = p => Object.entries(p.niveaux).reduce((a, [k, v]) => a + (arch.includes(k) ? v : 0), 0);
  for (const s of SLOTS) {
    // Comme un vrai joueur : parmi quelques pièces possédées, il équipe celle qui colle à son style
    const p = Array.from({ length: R ? R.choix : 3 }, () => pieceAuHasard(s.id)).sort((x, y) => score(y) - score(x))[0];
    equipe[s.id] = p.id;
    nivPieces[p.id] = niveauDe(p.id);
  }
  // Stratège : il prend les pièces de sa stratégie quand il les « possède » (une chance sur deux pour chacune)
  const strategie = Math.random() < (R ? R.strateges : PART_BOTS_STRATEGES) ? hasard(STRATEGIES) : null;
  if (strategie) {
    const avant = { ...equipe }; Object.assign(equipe, piecesDe(strategie, equipe, () => Math.random() < (R ? R.possede : 0.55)));
    for (const s of SLOTS) if (equipe[s.id] !== avant[s.id]) { delete nivPieces[avant[s.id]]; nivPieces[equipe[s.id]] = niveauDe(equipe[s.id]); }
  }
  const terrain = Math.random() < (R ? R.terrain : 0.35) ? hasard(TERRAINS.filter(t => t.id !== 'aucun')).id : 'aucun';
  // Habileté : la plupart des bots sont moyens, quelques-uns très bons ou très mauvais
  const hasard3 = (Math.random() + Math.random() + Math.random()) / 3; // 0 à 1, centré sur 0,5
  const habilete = R ? Math.min(0.95, Math.max(0.05, R.h + (hasard3 - 0.5) * 0.5)) : Math.min(0.95, Math.max(0.2, hasard3 * 0.9 + 0.1));
  const style = hasard(Object.keys(STYLES));
  const focus = style === 'specialiste' ? [...COMBAT].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2)) : null;
  return {
    nom, bot: true, vies: pvDepart(PARTIE.pv, equipe, nivPieces), pvMax: pvDepart(PARTIE.pv, equipe, nivPieces), equipe, nivPieces, terrain, niveaux: {}, achats: {}, elimine: false, place: 0,
    habilete, style, focus, strategie: strategie?.id || null, depense: 0, interetsTouches: 0, argent: terrain !== 'aucun' ? PARTIE.argentAvecTerrain : PARTIE.argentSansTerrain,
  };
}

// ---------------------------------------------------------------- Manche de cafards simulée
// 16/12 (suite de la grande phase d'équilibrage) : modèle RECALÉ SUR LA VRAIE PHYSIQUE (tests/equilibrage/phys-cafards.js : 10 stratégies
// × 9 variantes de points × étapes 1, 3, 5, 7, 40 vrais lancers par case = 14 400 lancers ; calage : tests/equilibrage/caler-cafards.mjs).
// L'ancien modèle se trompait de 1,3 cafard en moyenne (le nouveau : 0,4, l'ordre du hasard des mesures) : il ignorait le Tourbillon
// (+2 points = +65 % de cafards tués en vrai), surestimait le Nid (+4 cafards sur le bureau = +0,3 tué en vrai, pas +1,1), le Combo
// (les cafards s'enchaînent rarement en moins d'une seconde) et l'étape (plus coriaces : moins de tués). Il reste ci-dessous
// (jouerLancerBotAncien, comparaison : globalThis.__CAFARDS_ANCIEN = true).
// log(tués) = somme des grandeurs × coefficients (pour une habileté moyenne 0,55, celle du lancer « humain » des mesures)
export const NOMS_CAFARDS = ['1', 'coups', 'rayon', 'vitesse', 'rotation', 'tornade', 'toupies', 'capacite', 'souffle', 'masse', 'etape', 'tours'];
export const POIDS_CAFARDS = [1.2241, -0.0635, 0.4661, 0.0902, 0.156, 0.4236, 0.9165, 0.2495, 0.8055, -0.1736, -0.0937, 1.2665];
// 25/12 (Rotation réglée) : au-delà de 600 tr/min, tourner plus vite n'écrase que peu de gobelins en plus (vraie physique, 80 cas de toupies
// complètes + Rotation seule) : le poids 1,2665 des tours y devient 0,34. Erreur du modèle : 1,29 → 0,28 gobelin par lancer. Ancien : __ROTATION_AVANT_25_12.
const POIDS_TOURS_HAUT = globalThis.__ANCIEN_17_12 || globalThis.__ROTATION_AVANT_25_12 ? 1 : 0.34 / 1.2665;
export const COMBO_CAFARDS = 0.1284; // bonus du combo ≈ 0,128 × comboBonus × (tués − 1) × min(1, fenêtre en s), mesuré
// 26/12 : le Coup de pouce contre les gobelins. POIDS_CAFARDS a été calé AVANT que le geste existe : sans ce facteur, seuls les vrais joueurs
// en profitaient. Gobelins écrasés × GAIN_POUCE(part), geste de base compris : vraie physique, visée « humaine » (hypothèse), moyenne des étapes 1, 4
// et 7 (docs/EQUILIBRE-COUP-DE-POUCE.md). 1 avec __SANS_COUP_DE_POUCE (s.pouce = 0). Rien en duel : non modélisé (en physique, 27/12 : 5 à 20 points y gagnent 54 à 57 % contre la toupie de départ).
// 27/12 : remesuré avec la nouvelle règle (l'élan du geste s'ajoute, sans maximum), étapes 1, 4 et 7. Ancienne table avec __POUCE_AVANT_27_12.
export const GAIN_POUCE = globalThis.__POUCE_AVANT_27_12 ? [[0, 1], [0.2, 1.09], [0.35, 1.14], [0.5, 1.22], [0.7, 1.24], [1, 1.29]] : [[0, 1], [0.15, 1.04], [0.3, 1.11], [0.5, 1.19], [0.75, 1.26], [1, 1.29], [1.5, 1.38], ...(globalThis.__POUCE_AVANT_RENFORT ? [] : [[2.9, 1.54], [4.2, 1.64]])]; // 27/12 nuit : prolongée (POINT.pouce 4,5), étapes 2 et 6
export function gainPouce(part) {
  const i = GAIN_POUCE.findIndex(([p]) => p >= part); if (i <= 0) return i ? GAIN_POUCE.at(-1)[1] : 1;
  const [p0, g0] = GAIN_POUCE[i - 1], [p1, g1] = GAIN_POUCE[i]; return g0 + (g1 - g0) * (part - p0) / (p1 - p0);
}
export function grandeursCafards(s, n, etape, multCafards = 1, plusCafards = 0) { // plusCafards (27/12, valeurs fixes) : Σ (facteur − 1) des augmentes, en coups de base
  const comp = compositionAvant(etape); // 25/12 : le mélange sur lequel POIDS_CAFARDS est calé ; celui d'aujourd'hui passe par rapportMelange (jouerLancerBot)
  const vieMoy = CAFARDS.vieCafard(n, etape) * Object.entries(comp).reduce((a, [t, p]) => a + p * TYPES[t].vie, 0);
  const coups = Math.max(1, vieMoy / (VALEURS_FIXES() ? DEGATS_BASE * Math.max(0.05, s.lames + plusCafards) * (1 + s.crit * (s.critMult - 1)) /* 27/12 : +X dégâts par coup, comme physics.js */ : DEGATS_BASE * s.lames * (1 + s.crit * (s.critMult - 1)) * multCafards));
  const capacite = Math.max(GOBELINS_MINI, CAFARDS.capacite + Math.round(s.nid));
  return [1, Math.log(coups), Math.log(s.rayon / 0.04), Math.log(s.vitesse / 0.95), Math.log(Math.max(1, tempsRotation(s)) / 22.5), Math.sqrt(Math.max(0, s.tornade || 0) / 0.15),
    Math.log(s.toupies), Math.log(capacite / CAFARDS.capacite), s.souffle || 0, Math.log(s.masse / MASSE_BASE), Math.min(9, etape) - 1, Math.log(Math.max(30, s.tours) / 600) * (s.tours > 600 ? POIDS_TOURS_HAUT : 1)];
}
export function jouerLancerBot(b, n, etape) {
  if (globalThis.__CAFARDS_ANCIEN) return jouerLancerBotAncien(b, n, etape);
  const s = statsToupie(b.equipe, b.niveaux, b.nivPieces);
  const comp = compositionAvant(etape), [rTues, rOr] = rapportMelange(etape), capacite = Math.max(GOBELINS_MINI, CAFARDS.capacite + Math.round(s.nid)); // 25/12 : nouveau mélange (1 et 1 avec l'ancien)
  const attendu = Math.exp(grandeursCafards(s, n, etape, modAug(b, 'cafards'), plusAug(b, 'cafards', 1)).reduce((t, x, i) => t + x * POIDS_CAFARDS[i], 0)); // augmentes Insecticide…
  const hab = (0.6 + 0.8 * b.habilete) / (0.6 + 0.8 * 0.55), vise = STRATEGIE[b.strategie]?.vise ? 1.1 : 1;
  const tues = Math.max(0, Math.min(capacite, Math.round(attendu * gainPouce(s.pouce || 0) * gainLames(s.deploie || 0) * gainAmpli(partAmpli(s)) * rTues * hab * vise * entre(0.6, 1.4))));
  const primeMoy = Object.entries(comp).reduce((a, [t, p]) => a + p * PRIME_CALEE[t], 0);
  const primeReelle = 1 - 0.05 * (Math.min(3, etape) - 1); // mesuré : les cafards tués sont un peu moins payés que la moyenne (les gros résistent)
  const cale = primeMoy * primeReelle * (rOr / rTues), paieEspece = cale > 1 ? 1 + (cale - 1) * PART_SUPPLEMENT : cale; // 27/12 : 💰 par gobelin écrasé ÷ gobelin normal (gros gobelins moins payés)
  const bonusCombo = COMBO_CAFARDS * s.comboBonus * Math.max(0, tues - 1) * Math.min(1, s.comboFenetre);
  const gain = Math.round(VALEURS_FIXES() /* 27/12 : 💰 fixes, comme gainGobelin (stats.js) ; rang moyen dans la série − 1 = COMBO_CAFARDS × (tués − 1) × fenêtre */
    ? tues * Math.max(0, CAFARDS.prime * CAFARDS.primeEtape(etape) * paieEspece + s.primePlus + s.chanceDore * s.dorePlus + s.comboPlus * COMBO_CAFARDS * Math.max(0, tues - 1) * Math.min(1, s.comboFenetre))
    : tues * CAFARDS.prime * CAFARDS.primeEtape(etape) * paieEspece * (EQUILIBRE_17_12 && !globalThis.__ARGENT_ADDITIF ? s.prime * (1 + s.chanceDore * (CAFARDS.multDore - 1)) * (1 + bonusCombo) /* 17/12 soir (Louis) : multiplié, comme match.js */ : EQUILIBRE_17_12 ? s.prime + s.chanceDore * (CAFARDS.multDore - 1) + bonusCombo // 17/12 : additifs (comme match.js)
    : s.prime * (1 + s.chanceDore * (CAFARDS.multDore - 1) + bonusCombo)));
  b.argent += gain; b.gainsCafards = (b.gainsCafards || 0) + gain; b.tuesTotal = (b.tuesTotal || 0) + tues; b.lancers = (b.lancers || 0) + 1;
  return tues;
}
// (ancien modèle, jusqu'au 16/12) Cafards tués ≈ capacité du bureau × taux de réussite (habileté, dégâts de la toupie face à la vie des cafards)
function jouerLancerBotAncien(b, n, etape) {
  const s = statsToupie(b.equipe, b.niveaux, b.nivPieces);
  const comp = compositionEtape(etape);
  const vieMoy = CAFARDS.vieCafard(n, etape) * Object.entries(comp).reduce((a, [t, p]) => a + p * TYPES[t].vie, 0);
  const coups = Math.max(1, vieMoy / (VALEURS_FIXES() ? DEGATS_BASE * Math.max(0.05, s.lames + plusAug(b, 'cafards', 1)) * (1 + s.crit * (s.critMult - 1)) /* 27/12 : valeurs fixes */ : DEGATS_BASE * s.lames * (1 + s.crit * (s.critMult - 1)) * modAug(b, 'cafards'))); // augmentes Insecticide…
  const couverture = (s.rayon / 0.04) * Math.sqrt(s.vitesse / 0.95) * Math.min(1.3, Math.sqrt(tempsRotation(s) / 22.5));
  const taux = Math.min(0.6, Math.max(0.05, b.habilete * 0.75 * couverture / Math.pow(coups, 0.7) * entre(0.75, 1.25)));
  const capacite = Math.max(NID_29_12 ? GOBELINS_MINI : 4, CAFARDS.capacite + s.nid);
  // Un lancer ne traverse qu'une partie du bureau : plafond « géométrique » (≈ ce qu'un vrai lancer bien visé écrase),
  // sinon un gros Nid ferait tuer aux bots bien plus de cafards qu'un vrai joueur.
  // 10/12 (test réel de Louis : Nid +10, Tourbillon 2, Second souffle 1, tir au centre → 10 à 16 cafards sur 20, contre ~5 sur 10
  // pour la toupie de base) : le plafond suit la densité du bureau (Nid), l'aspiration du Tourbillon, le Second souffle et la visée
  // (stratégie qui vise les cafards) ; tous valent 1 pour une toupie sans ces stats (modèle inchangé pour elle).
  const densite = Math.sqrt(Math.max(1, capacite / CAFARDS.capacite)), aspiration = 1 + 0.5 * Math.sqrt((s.tornade || 0) / 0.15);
  const vise = STRATEGIE[b.strategie]?.vise ? 1.1 : 1;
  const plafond = 3.4 * Math.min(1.3, couverture) * s.toupies ** 0.5 * densite * aspiration * (1 + Math.min(0.3, s.souffle || 0)) * vise;
  const tues = Math.round(Math.min(capacite * taux * s.toupies ** 0.5, plafond * entre(0.8, 1.2)));
  const primeMoy = Object.entries(comp).reduce((a, [t, p]) => a + p * TYPES[t].prime, 0);
  // Combo en SÉRIE (10/12, comme rappels.tue de match.js) : un cafard tué dans la fenêtre du précédent prolonge la série ; la toupie
  // tourne ~10 s. Longueur moyenne d'une série = 1 / (1 − p), p = chance d'enchaîner ; rang moyen dans la série ≈ 0,8 × (L + 1) / 2.
  // Calé sur le test réel (Combo 8 : ~3,7 💰 par cafard à l'étape 2 ; Combo 14 : ~60 💰 par lancer). Jamais moins que l'ancien bonus.
  const p = 1 - Math.exp(-(tues / 10) * s.comboFenetre), serie = Math.min(Math.max(1, tues), 1 / Math.max(0.01, 1 - p));
  const rangSerie = Math.max(1, 0.8 * (serie + 1) / 2), x = 1 + s.comboBonus * (rangSerie - 1);
  const bonusCombo = Math.max(s.comboBonus, (globalThis.__COMBO_LOG ? (x <= 2 ? x : 2 * (1 + Math.log(x / 2))) : x) - 1); // 21/12 : linéaire comme multCombo (match.js) ; ancien : __COMBO_LOG
  const gain = Math.round(VALEURS_FIXES() ? tues * Math.max(0, CAFARDS.prime * CAFARDS.primeEtape(etape) * primeMoy + s.primePlus + s.chanceDore * s.dorePlus + s.comboPlus * Math.max(1, rangSerie - 1)) /* 27/12 : valeurs fixes */
    : tues * CAFARDS.prime * CAFARDS.primeEtape(etape) * primeMoy * s.prime * (1 + s.chanceDore * (CAFARDS.multDore - 1) + bonusCombo) /* doré et combo s'additionnent */);
  b.argent += gain; b.gainsCafards = (b.gainsCafards || 0) + gain; b.tuesTotal = (b.tuesTotal || 0) + tues; b.lancers = (b.lancers || 0) + 1;
  return tues;
}

// Fin de manche : revenu + intérêts, puis achats selon le style
// 17/12 (Louis) : comme le joueur, les intérêts se touchent APRÈS les achats (au « Prêt »), sur l'argent gardé
export function finMancheBot(b, manche, etape) {
  const r = finMancheBotAchats(b, manche, etape);
  if (ECONOMIE.interetsAuPret) {
    const [int, reste] = interetsManche(b.argent, statsToupie(b.equipe, b.niveaux, b.nivPieces), ECONOMIE.interetPour, b.resteInterets); b.resteInterets = reste;
    b.argent += int; b.interetsTouches = (b.interetsTouches || 0) + int;
  }
  return r;
}
function finMancheBotAchats(b, manche, etape) {
  const s = statsToupie(b.equipe, b.niveaux, b.nivPieces);
  const [int, reste] = ECONOMIE.interetsAuPret ? [0, b.resteInterets] : interetsManche(b.argent, s, ECONOMIE.interetPour, b.resteInterets); b.resteInterets = reste;
  b.argent += ECONOMIE.revenuManche + int; b.interetsTouches = (b.interetsTouches || 0) + int;
  if (b.aug) { const fa = finMancheAug(b, b.argent); b.argent += fa.argent; b.gainsAug = (b.gainsAug || 0) + fa.argent; } // augmentes : Pluie d'or, placements, missions
  if (b.strategie && STRATEGIE[b.strategie]) return achatsStrategie(b, etape, s);
  const voulu = () => {
    if (b.style === 'eco') return etape < 3 ? BUREAU : COMBAT;
    if (b.style === 'force') return COMBAT;
    if (b.style === 'specialiste') return Math.random() < 0.75 ? b.focus : COMBAT;
    return Math.random() < 0.45 ? BUREAU : COMBAT;
  };
  const garde = Math.max(reserveMission(b), b.style === 'eco' && etape < 3 ? 10 : 0); // l'économe garde de quoi toucher des intérêts ; 16/12 nuit : mission d'argent en cours → il garde son seuil
  // Même boutique que le joueur : 4 offres au hasard (raretés selon sa Chance), relance après chaque achat,
  // relances payantes (prix croissant) quand rien ne lui convient
  const tirer = () => tirerOffresPour(b.achats, statsToupie(b.equipe, b.niveaux, b.nivPieces).veine);
  let offres = tirer(), relances = 0;
  for (let essais = 0; essais < 30; essais++) {
    const voulus = voulu();
    const ok = offres.map(x => offreBot(x, b.achats)).map(({ id, pq: q }) => ({ o: { id }, pq: q && { ...q, prix: prixAug(b, q.prix) } }))
      .filter(({ o, pq }) => pq && voulus.includes(o.id) && b.argent - pq.prix >= garde);
    if (ok.length) {
      const { o, pq } = ok.sort((x, y) => y.pq.niveaux / y.pq.prix - x.pq.niveaux / x.pq.prix)[0]; // la meilleure affaire
      b.argent -= pq.prix; b.depense = (b.depense || 0) + pq.prix;
      b.niveaux[o.id] = (b.niveaux[o.id] || 0) + pq.niveaux;
      { const ia = pq.idAchats || o.id; b.achats[ia] = (b.achats[ia] || 0) + pq.achats; } apresAchat(b);
      offres = tirer();
      continue;
    }
    const prixR = relances < relancesGratuites(b) ? 0 : BOUTIQUE.relance(relances - relancesGratuites(b));
    if (relances < 4 + relancesGratuites(b) && b.argent - prixR >= garde + 6) { b.argent -= prixR; relances++; offres = tirer(); continue; }
    break;
  }
  // Priorité de terrain, en secret, à partir de la 3e manche
  if (b.terrain !== 'aucun' && manche >= MANCHE_PRIORITE && b.argent >= 4 && Math.random() < 0.4) {
    const n = b.niveaux.priorite || 0, prix = AMELIO.priorite.prix(n);
    if (b.argent >= prix) { b.argent -= prix; b.niveaux.priorite = n + 1; }
  }
}

// Achats d'un bot stratège : la phase de sa stratégie (selon ses PV, l'étape, son argent) dit quoi acheter, combien garder
// pour les intérêts, quelle part dépenser et combien de relances (src/strategies.js)
function achatsStrategie(b, etape, s) {
  const strat = STRATEGIE[b.strategie];
  const ctx = { argent: b.argent, pv: b.vies, etape, tauxInteret: s.tauxInteret };
  const phase = phaseDe(strat, ctx);
  let budget = Math.min(budgetDe(phase, ctx), b.argent - reserveMission(b)), relances = 0; // 16/12 nuit : mission d'argent en cours → il garde son seuil (avant : budgetDe(phase, ctx))
  const tirer = () => tirerOffresPour(b.achats, statsToupie(b.equipe, b.niveaux, b.nivPieces).veine)
    .map(o => { const { id, pq } = offreBot(o, b.achats); return pq && { id, prix: prixAug(b, pq.prix), niveaux: pq.niveaux, pq }; }).filter(Boolean);
  let offres = tirer();
  for (let k = 0; k < 30; k++) {
    const o = choisirAchat(phase, offres, Math.min(budget, b.argent), b.niveaux);
    if (o) {
      b.argent -= o.prix; budget -= o.prix; b.depense = (b.depense || 0) + o.prix;
      b.niveaux[o.id] = (b.niveaux[o.id] || 0) + o.pq.niveaux; { const ia = o.pq.idAchats || o.id; b.achats[ia] = (b.achats[ia] || 0) + o.pq.achats; } apresAchat(b);
      offres = tirer(); continue;
    }
    const prixR = relances < relancesGratuites(b) ? 0 : BOUTIQUE.relance(relances - relancesGratuites(b));
    if (relances < (phase.relances || 0) + relancesGratuites(b) && prixR <= budget) { b.argent -= prixR; budget -= prixR; b.depense = (b.depense || 0) + prixR; relances++; offres = tirer(); continue; }
    break;
  }
}

// ---------------------------------------------------------------- Duels
// Lancer d'un bot face à toi : plus il est habile, plus il vise juste et lance fort (et touche parfois PARFAIT)
export function lancerDuelBot(b, cible) {
  const bruit = (1 - b.habilete) * 0.5;
  // Les bons bots anticipent : ils visent là où ta toupie VA être
  const avance = 0.15 + 0.35 * b.habilete;
  const tx = (cible ? cible.x + cible.vx * avance : 0) + (Math.random() - 0.5) * bruit;
  const tz = (cible ? cible.z + cible.vz * avance : 0.1) + (Math.random() - 0.5) * bruit;
  // 27/12 : sa part de parfaits suit la largeur de SA zone, comme pour un joueur (0,8 × habileté² pour une zone de 10 %, la largeur de départ d'avant) :
  // moitié moins à 5 %, plus s'il achète de la Précision. Avant : la même part quelle que soit la zone.
  const zone = PARFAIT_AVANT ? 0.1 : Math.max(0, statsToupie(b.equipe, b.niveaux, b.nivPieces).parfait);
  const parfait = Math.random() < b.habilete * b.habilete * 0.8 * (zone / 0.1);
  const puiss = parfait ? REGLAGES_COMBAT.FACTEUR_PARFAIT : Math.min(1, Math.max(0.3, 0.45 + 0.5 * b.habilete + (Math.random() - 0.5) * bruit));
  return { tx, tz, puiss };
}

// Duel entre deux bots (simulé) : stats de combat de la toupie (rotation, endurance, lames, inertie, poids)
// × habileté × hasard. Les stats du Bureau ne comptent pas.
// 15/12 (Hydre dernière du tournoi rapide) : force d'un groupe de N toupies = force d'une × DUEL_MULTI^(N−1), calé sur la VRAIE physique
// (duels dans le navigateur, builds au hasard niveau 3, égalités exclues) : Engrenage double contre la même toupie simple 37-44 % sans
// achats, 44 % avec achats ; 2 toupies pleines contre 1 : 95-97 %. L'ancien 0,7 × N (= 1,4 pour 2) donnait 2 % et 11 % au double.
// 2,1 = l'écart le plus petit sur les deux cas mesurés (modèle : 25 % et 53 %, 2 pleines 100 %).
export const DUEL_MULTI = 2.1;
// 15/12 (grande phase d'équilibrage) : RECALÉ SUR LA VRAIE PHYSIQUE (tests/equilibrage/caler-duel.mjs). L'ancien modèle ignorait les
// pouvoirs spéciaux et sous-estimait tout ce qui fait TENIR la toupie (+2 points d'Endurance : 80 % de victoires en vrai, 53 % dans l'ancien).
// Grandeurs du duel (ln des grandeurs physiques + pouvoirs spéciaux) et leurs poids, calés par tests/equilibrage/caler-duel.mjs
export const NOMS_DUEL = ['tours', 'rotation', 'lames', 'masse', 'inertie', 'vitesse', 'rebond', 'feu', 'arc', 'laser', 'toile', 'souffle', 'blocage', 'critique', 'toupies', 'pouce'];
// 26/12 : le feu a des dégâts fixes, sa force en duel suit la DURÉE des flammes. Calé sur la physique (donnees/feu-fixe-26-12.json : +0,22 à 2 s, +0,47 à 4 s,
// divisé par le poids du feu, 0,034) ; les poids de POIDS_DUEL ne changent pas.
const FEU_DUREE_DUEL = 3.3;
// 28/12 : les pouvoirs et l'Amplification font aussi des critiques (physics.js) : en moyenne × (1 + crit × (critMult − 1)). Avant : __CRIT_CONTACT_SEUL_28_12
const critPouvoirs = s => globalThis.__CRIT_CONTACT_SEUL_28_12 ? 1 : 1 + (s.crit || 0) * ((s.critMult || 2) - 1); // Ancien (version en ligne fe42d98, critique sur le seul coup de contact) : globalThis.__CRIT_CONTACT_SEUL_28_12 = true
export function grandeursDuel(s) {
  const kc = critPouvoirs(s);
  return [Math.log(s.tours / 600), Math.log(tempsRotation(s) / 22.5), Math.log(Math.max(0.05, s.lames)) /* 29/12 : Lames parfois négatives */, Math.log(s.masse / MASSE_BASE), -Math.log(s.inertie), Math.log(s.vitesse), Math.log(s.rebond),
    (globalThis.__FEU_AVANT_26_12 ? s.feu || 0 : FEU_DUREE_DUEL * (s.feuDuree || 0) * forceFeu(s) * kc) /* 27/12 : Feu doux, force 0,06 : même poids, vérifié en physique (50 / 66 / 66 / 72 % à 10 / 14 / 20 / 30 points) ; 28/12 : × critique (pas l'ancien feu) */, (s.arc || 0) * kc, (globalThis.__LASER_SANS_LAMES_DUEL ? s.laser || 0 : pouvoirAvecLames(s.laser || 0, s, 'laser')) * kc /* 27/12 : comme en physique, les Lames renforcent le laser en duel */, (s.toile || 0) * (globalThis.__TOILE_AVANT_26_12 ? 1 : s.lames) * kc /* 26/12 : la force d'une toile suit aussi les Lames */, s.souffle || 0, s.blocage || 0, s.crit || 0, (s.toupies || 1) - 1,
    globalThis.__POUCE_AVANT_27_12 ? 0 : Math.sqrt(Math.max(0, s.pouce || 0))]; // 27/12 : le Coup de pouce en duel, qui plafonne (racine de la part de l'élan)
}
// 78 mesures (33 « avec / sans points » + 45 paires de stratégies) : +2 points de Second souffle gagnent 91 % des duels, Laser 77 %, Endurance 80 %…
// 16/12 (arène de duel 40 → 35 cm) : recalé sur 33 mesures +points (1 600 duels) et 45 paires (5 800 duels) en vraie physique à 35 cm
// (tests/equilibrage/donnees/*-16-12-arene35.json ; node tests/equilibrage/caler-duel.mjs avec PTS=… PAIRES=…). Avant (40 cm) :
// [1.968, 7.468, 1.588, 1.109, 2.04, 0.442, 1.862, 0.27, 0.219, 0.813, 0.22, 9.666, 0.934, 0.16, 1.896]
// Vitesse imposée à 0,5 (FIXE) : même vraisemblance (6 413 contre 6 410) mais l'Élan retrouve sa valeur physique (+2 points : 61 % contre 59 % mesuré ;
// le calage libre donnait −0,009, soit 50 %, et le réglage des pièces aurait puni toutes les pièces d'Élan). Calage libre : [2.109, 7.122, 1.579, 0.912, 3.126, -0.009, 5.033, 0.304, 0.151, 1.319, 0.116, 14.907, 1.834, 1.351, 2.13]
// 25/12 : TOUS les poids recalés sur la physique d'aujourd'hui (docs/EQUILIBRE-ATTAQUE.md) : 720 duels entre stratégies complètes × 2 850 essais + stats
// seules contre un panel. Écart moyen avec la physique : 6 points de % (ancien : 48 ; il donnait 3 % de victoires à l'Hydre, la physique 87 à 93 %).
// Refaire : tests/equilibrage/recaler-duel-bots.mjs. Ancien (16/12) : globalThis.__ATTAQUE_AVANT_25_12 = true
export const POIDS_DUEL = globalThis.__ATTAQUE_AVANT_25_12 ? [1.86, 10.123, 2.808, 1.191, 5.609, 0.5, 7.408, 0.453, 0.129, 2.291, 0.122, 22.344, 4.565, 1.52, 2.13, 0]
  : globalThis.__DUEL_BOTS_AVANT_27_12 ? [0.369, 10.993, 0.452, 0.661, 2.769, 0.004, 2.986, 0.034, 0.273, 0.485, 0.094, 12.214, 0.446, 0.609, 1.242, 0.13] // 27/12 : Coup de pouce 0,13 (mesuré : 5 / 10 / 20 points gagnent 55 / 55 / 57 % contre la toupie de départ, docs/EQUILIBRE-COUP-DE-POUCE.md)
  // 29/12 : recalé sur le réglage du 29/12 (9 000 duels en vraie physique entre toupies de joueurs forts tirées au hasard, docs/MEMES-STATS-29-12.md) : bon favori 42,5 → 70,1 % sur 500 paires jamais vues par le calage. L'Endurance (« rotation ») ne prédit plus la victoire : les coups décident. Le poids des toupies en plus n'est pas remesuré.
  // 30/12 : recalé sur l'écart de stats × 7 (docs/GRAND-TABLEAU-30-12.md), 9 000 duels en vraie physique : bon favori 53,7 → 73,2 % sur 500 paires jamais vues par le calage. Avant : __DUEL_BOTS_AVANT_30_12
  : ECARTS_30_12 && POUVOIRS_UNIQUES && !globalThis.__DUEL_BOTS_AVANT_30_12 && !globalThis.__DUEL_BOTS_AVANT_29_12 ? [0.52, 0.594, 1.577, 1.043, 5.026, 0.425, 1.382, 0.017, 0.065, 0, TOILE_SANS_ROTATION ? 0 : 0.033 /* 31/12 : la toile ne prend plus de rotation ; en vraie physique elle ne change plus rien en duel, à force 0, ×1, ×2 ou ×4 (28 à 31 % de victoires partout) */, 7.804, 0.113, 0, 1.049, 0]
  : POUVOIRS_UNIQUES && !globalThis.__DUEL_BOTS_AVANT_29_12 ? [0.099, 0, 0.319, 0.321, 6.802, 0.125, 1.091, 0.019, 0.097, 0.674, 0.066, 2.61, 1.085, 0.878, 1.049, 0.189]
  : [0.187, 10.155, 0.459, 0.627, 2.508, 0, 2.423, 0.048, 0.222, 0.478, 0.091, 13.432, 0.904, 0.747, 1.049, 0.1]; // 27/12, grande passe : recalé avec 76 duels de spécialistes de plus (chaque stat à 5, 10, 20 et 30 points) : écart 9,5 → 6,5 points de %, stratégies complètes 6,2 → 6,0. L'ancien ne voyait pas assez le Critique, le Feu et le Blocage à forte dose
export const SIGMA_DUEL = 0.272;
// 27/12 : Lames déployables (s.deploie en m, portée au lancer normal à fond), calé sur la vraie physique, riposte gardée (docs/LAMES-DEPLOYABLES-VALEURS.md)
export const LAMES_DUEL = 4.8; // force × exp(4,8 × portée). Compromis : 3,7 colle contre une toupie sans points (53 / 60 / 75 / 85 % à 5 / 10 / 20 / 30 points), mais sous-estime contre une toupie équilibrée au même nombre de points (42 / 43 / 54 / 63 %)
// 27/12 : Amplification (s.amplification = part de dégâts en plus du coup qui suit un bord), calé sur la vraie physique (docs/AMPLIFICATION.md) :
// duel : force × exp(0,6 × bonus) (mesuré 0,51 à 0,77 de 15 % à 150 %) ; gobelins : presque rien (+10 % à l'étape 6 avec 30 points, 0 à l'étape 2)
export const AMPLI_DUEL = 0.6;
export const gainAmpli = bonus => 1 + 0.04 * bonus;
// 27/12 (valeurs fixes) : le jeu AJOUTE s.amplification dégâts au coup ; les bots en prennent la part du coup de leur toupie (même effet, mêmes calages)
// 27/12 soir : les charges se cumulent (une par vrai rebond) ; nombre moyen de charges dépensées par coup, mesuré en vraie physique (lancers de bot, 300 par cas) :
// gobelins 1,04 (étape 1) et 1,03 (étape 4) ; duel 1,01 (normal), 1,61 (rebondissant), 1,01 (cuve), aucune sur le collant -> 1,07 sur les quatre terrains
export const CHARGES_GOBELINS = 1.03, CHARGES_DUEL = 1.07;
const chargesMoy = duel => globalThis.__AMPLI_UNE_CHARGE ? 1 : duel ? CHARGES_DUEL : CHARGES_GOBELINS;
export const partAmpli = (s, duel = false) => chargesMoy(duel) * (globalThis.__MULTIPLICATIONS_27_12 ? s.amplification || 0 : (s.amplification || 0) / Math.max(0.1, coupCafard(s))); // 28/12 : (coup + charges) × critique garde cette part ; le critique du coup est déjà compté ailleurs
export const gainLames = portee => (1 + 15 * portee) ** 0.8; // gobelins écrasés : × 1,25 / 1,40 / 1,83 / 2,12 (moyenne des étapes 2, 4 et 6)
export function forceDuel(j) {
  const s = statsToupie(j.equipe, j.niveaux, j.nivPieces);
  if (globalThis.__DUEL_ANCIEN) return forceDuelAncien(s); // tests seulement : comparer avec l'ancien modèle
  // 27/12 : usure à plusieurs (essai éteint, stats.js) : en vraie physique elle pèse un tiers de moins que ce que dit la durée de rotation seule
  // (Hydre : 95 % de duels sans la règle, 62 % avec 8 %, 51 % avec 10 %)
  const usure = globalThis.__USURE_PLUSIEURS ? 3.55 * Math.log(usurePlusieurs(s.toupies - 1 - (j.niveaux?.jumelle || 0))) : 0;
  return Math.exp(grandeursDuel(s).reduce((t, x, i) => t + x * POIDS_DUEL[i], usure + LAMES_DUEL * (s.deploie || 0) + AMPLI_DUEL * partAmpli(s, true)));
}
// (obsolète 15/12, gardé pour comparer) ancien modèle : hasard uniforme 0,7-1,3
function forceDuelAncien(s) {
  return (s.tours / 600) * Math.sqrt(tempsRotation(s) / 22.5) * Math.sqrt(Math.max(0.05, s.lames)) * Math.pow(s.masse / MASSE_BASE, 0.3) / Math.sqrt(s.inertie)
    * Math.pow(DUEL_MULTI, s.toupies - 1);
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export function duelSimule(a, b) {
  const f = j => forceDuel(j) * (0.6 + 0.8 * j.habilete) * (globalThis.__DUEL_ANCIEN ? entre(0.7, 1.3) : Math.exp(SIGMA_DUEL * gauss()));
  return f(a) >= f(b) ? a : b;
}

