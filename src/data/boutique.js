// La boutique entre les manches : investir dans le BUREAU (plus d'argent plus tard)
// ou dans la TOUPIE / le LANCEUR (plus fort tout de suite). Mêmes améliorations que l'atelier du jeu 1.
// On n'y change PAS de pièces : la toupie choisie avant la partie reste la même jusqu'à la fin.
import { STATS } from '../stats.js';
import { PARFAIT_AVANT, RARETE_OFFRE, BOUTIQUE, tirerRarete, chanceMythique, chanceAuDela, MULT_CHANCE_AU_DELA } from '../config.js';

// Prix et plafonds des améliorations de partie. Le BUREAU (économie) est un groupe de stats comme la toupie et le lanceur
// (voir src/stats.js) : certaines pièces en donnent ou en retirent aussi.
// Les prix montent de plus en plus vite (n² ) : impossible de tout acheter d'un coup en fin de partie.
// 29/12 soir (Louis) : le Multi-lancer est TOUJOURS en vente, dans sa case à lui à gauche des 4 offres, à 600 💰 (puis ×2,5) ; il ne sort plus au hasard
// parmi les 4 offres. Ancien (offre mythique très rare, 400 💰) : globalThis.__MULTI_AVANT_29_12 = true
export const MULTI_PERMANENT = !globalThis.__MULTI_AVANT_29_12;
export const PRIX_MULTI = MULTI_PERMANENT ? 600 : 400;
const REGLES = {
  multi: { prix: n => Math.round(PRIX_MULTI * 2.5 ** n), max: Infinity }, // 5/12 (Louis) : SANS LIMITE, prix exponentiel (+1 toupie : 400, puis 1000, 2500, 6250…) ; chaque toupie garde toute sa rotation ; rareté mythique, un seul achat : une toupie de plus, c'est énorme (60 💰 avant le 28/11)
  nid: { prix: n => 5 + n * 4 + n * n }, /* 5, 10, 17, 26, 37… : chaque cafard de plus coûte plus cher */ prime: { prix: n => 4 + n * 3 + n * n }, chance: { prix: n => Math.round(1.2 * (6 + n * 4 + n * n)) }, // (30/11 : prime et chance étaient commentées par erreur)
  // Équilibrage 30/11 (1000 parties) : pouvoirs trop rentables → 25 % plus chers
  endurance: { prix: n => Math.round(1.25 * (3 + n * 2 + Math.floor((n * n) / 4))) }, // 3e passe : Endurance trop rentable
  tornade: { prix: n => Math.round(2.6 * (6 + n * 3 + Math.floor((n * n) / 2))) }, feu: { prix: n => Math.round(1.4 * (6 + n * 3 + Math.floor((n * n) / 2))) },
  souffle: { prix: n => Math.round(1.4 * (6 + n * 3 + Math.floor((n * n) / 2))) }, arc: { prix: n => Math.round(1.4 * (6 + n * 3 + Math.floor((n * n) / 2))) },
  combo: { prix: n => 4 + n * 3 + n * n },
  tirelire: { prix: n => 6 + n * 5 + n * n },
  veine: { prix: n => 4 + n * 3 + n * n }, // Chance : un investissement, rentable si on achète beaucoup ensuite
};
// 8/12 (Louis : « on ne change pas les calculs, uniquement le coût des améliorations, en valeur les unes par rapport aux autres ») :
// coefficient de prix par stat = valeur mesurée d'un paquet (Monte-Carlo, 8 bots stratèges, vraie physique) ÷ son prix, ramené à
// une moyenne géométrique de 1 (le niveau général des prix ne bouge pas). Écrit par tests/equilibrage/prix-depuis-valeurs.mjs.
// 8/12 : rebond 0,85 → 0,6, tirelire 0,6 → 0,7 ESTIMÉS après la levée des plafonds (sans simulation ; à remesurer)
// 10/12 (Louis : « très, très légèrement », test réel build Combo/Nid/Prime/Tourbillon/Second souffle, 20 cafards) : nid 1,7 → 1,6, combo 0,6 → 0,55, prime 1 → 0,95
export const PRIX_VALEUR = { arc: 0.85, blocage: 0.6, chance: 0.6, combo: 0.55, critique: 0.85, diametre: 0.75, elan: 0.85, endurance: 2.55, equilibre: 0.95, feu: 0.8, glisse: 0.65, inertie: 3.2, lames: 1.1, laser: 1.1, nid: 1.6, poids: 1.85, precision: 1.3, prime: 0.95, puissance: 2.75, rebond: 1.2, souffle: 1.7, tirelire: 0.8, toile: 0.65, tornade: 0.7, veine: 0.6 };
// 15/12 (Louis : POINTS FIXES) : chaque achat donne POINTS_ACHAT points et coûte le MÊME prix pour toutes les stats (PRIX_POINT) :
// un point vaut un point. REGLES et PRIX_VALEUR ci-dessus ne servent plus (historique), sauf le Multi-lancer (prix à part).
// 17/12 (Louis : « à chaque partie on est surpuissant » ; critique game design : le prix repartait à 4 💰 dans chacune des ~25 stats) :
// INFLATION — chaque achat (toutes stats confondues, hors Multi-lancer et Priorité) rend les suivants 2 % plus chers : tout reste
// achetable (aucun maximum), mais la puissance totale coûte de plus en plus cher. Et un lot rare compte pour plus d'achats (×1,5 / ×2 / ×3) :
// la rareté n'échappe plus à la hausse des prix. globalThis.__ANCIEN_17_12 = true → comme avant.
const EQ17 = !globalThis.__ANCIEN_17_12;
// 17/12 soir (Louis : « enlève tout de suite l'inflation, c'est nul ») : 0 (avant : 0,02, chaque achat rendait tout 2 % plus cher). Pour la remettre : globalThis.__INFLATION = 0.02
export const INFLATION = globalThis.__INFLATION ?? 0;
export function inflation(achats = {}) {
  if (!EQ17) return 1;
  let n = 0; for (const [id, k] of Object.entries(achats)) if (id !== 'multi' && id !== 'priorite') n += k || 0;
  return Math.pow(1 + INFLATION, n);
}
export const PRIX_POINT = n => Math.max(1, Math.round(1.4 * (3 + n * 2 + (n * n) / 4))); // n-ième achat de la stat : 4, 7, 11, 16, 22…
// 16/12 nuit (2e étude, 110 000 parties de toupies de base, achats au hasard, stats bannies au hasard) : un achat de Tourbillon ou de Prime
// vaut ~0,4 place de plus qu'un achat moyen, un achat de Nid ou de Chance ~0,3 de moins. Seul le PRIX de ces 4 stats en boutique change
// (le point garde le même effet partout, pièces comprises). Avant : 1 pour toutes. Ancien comportement : globalThis.__PRIX_STAT_UNIQUE = true.
export const PRIX_STAT = { tornade: 1.35, prime: 1.35, nid: 0.75, chance: 0.8 };
// 16/12 nuit, CORRIGÉ (Louis : « il faut que tout puisse être converti de l'un à l'autre ») : un point coûte le MÊME prix pour toutes les stats ;
// on règle la valeur du point dans la table POINT (src/data/pieces.js), pas le prix. PRIX_STAT ne sert plus (essai : globalThis.__PRIX_STAT = true).
// 27/12 (Louis : « on n'équilibre pas en baissant la stat, on équilibre en augmentant son coût ») : la Précision coûte 2 fois le prix des autres stats, pour le joueur
// et les bots (docs/PARFAIT-COUT.md). Ancien : globalThis.__PARFAIT_AVANT_27_12 = true
// 27/12 : même règle pour l'Amplification, × 2 (docs/AMPLIFICATION.md)
// 27/12, vague 1 (équilibrer avec des joueurs forts) : le Second souffle coûte 3 fois le prix (place 2,3 → 4,1 au banc, à effet égal ; × 2 : 3,4, encore trop fort). Avant : globalThis.__SOUFFLE_PRIX_AVANT_27_12 = true
export { PRIX_PROPRE } from './pieces.js'; // 27/12 : la table est maintenant à côté de POINT (src/data/pieces.js), lue aussi par l'équilibre des pièces
import { PRIX_PROPRE } from './pieces.js';
const prixStat = id => (globalThis.__PRIX_STAT ? PRIX_STAT[id] || 1 : 1) * (PRIX_PROPRE[id] || 1);
// Toupie et lanceur : +1 achat dans une stat
export const STAT_ACHATS = STATS.filter(s => !s.piece /* Vitalité : pièces seulement */).map(s => ({
  id: s.id, stat: true, groupe: s.groupe, nom: s.nom, icone: s.icone, desc: s.desc,
  // Pas de plafond : les prix montent (n²) et chaque niveau acheté compte autant que le premier (linéaire depuis le 5/12, stats.js).
  max: REGLES[s.id]?.max ?? Infinity,
  base: s.id === 'multi' ? REGLES.multi.prix : prixStat(s.id) === 1 ? PRIX_POINT : n => Math.max(1, Math.round(PRIX_POINT(n) * prixStat(s.id))), // 16/12 nuit : × PRIX_STAT
})).map(a => ({ ...a, prix: a.base }));
export const BUREAU = STAT_ACHATS.filter(a => a.groupe === 'bureau');

// Priorité de terrain : achetable à tout moment (bouton à part dans la boutique), seulement si on a choisi un terrain. Points CACHÉS à l'adversaire.
export const PRIORITE = { id: 'priorite', groupe: 'terrain', nom: 'Priorité de terrain', icone: '🏟️', max: Infinity /* sans limite (29/11) */, prix: n => 2 + n * 2,
  desc: 'En duel, si l\'adversaire a aussi un terrain, celui qui a le plus de points impose le sien (égalité : bureau neutre). Tes points restent secrets.',
  fmt: n => `${n} point${n > 1 ? 's' : ''} (secret)` };
export const MANCHE_PRIORITE = 0; // achetable à tout moment (avec un terrain)

export const AMELIORATIONS = [...STAT_ACHATS, PRIORITE];
export const AMELIO = Object.fromEntries(AMELIORATIONS.map(a => [a.id, a]));

// Un achat = un PAQUET de +3 niveaux (moins de clics, effet bien visible), 15 % moins cher que 3 achats séparés.
// Le Multi-lancer et la Priorité de terrain s'achètent un par un.
export const PAQUET = 3;
// n = nombre d'achats déjà faits (le prix et le plafond portent sur les ACHATS) ; la rareté multiplie les niveaux gagnés.
export const SANS_RARETE = id => id === 'multi' || id === 'priorite';
// Le Nid s'achète par DEMI-cafard (9/12, Louis : il était trop fort) : rare +0,5 cafard, épique +1, légendaire +1,5 ; pas de Nid commun.
// 15/12 (points fixes : 1 point = 1 cafard) : il coûte le prix de ses points, comme un achat commun de n'importe quelle stat.
const UNITAIRE = ['nid'];
const MULT_NID = { rare: 0.5, epique: 1, legendaire: 1.5 };
// 5/12 (Louis, game design) : un niveau ACHETÉ vaut NIVEAU_ACHAT niveau de pièce (linéaire : chaque achat vaut pareil).
// Réglé pour qu'une toupie « cheatée » (one-shot garanti d'une toupie fragile) coûte ~2 700 💰 tout en attaque, le budget d'un
// vainqueur (tests/equilibrage/premier-coup.mjs avec des achats) ; Multi-lancer, Nid, Priorité : 1 achat = 1 (ce sont des nombres).
export const NIVEAU_ACHAT = 0.6; // (historique, avant le 15/12 : en niveaux d'effet)
// 18/12 (Louis : « celle qui achète doit être nettement plus forte que celle qui n'achète rien ») : un achat commun = 1 point (avant : 0,5).
// Les stats d'argent sont divisées par 2 dans POINT (pieces.js) : un achat d'argent rapporte autant qu'avant. Ancien : globalThis.__AVANT_K2 = true
export const POINTS_ACHAT = globalThis.__AVANT_K2 ? 0.5 : 1; // 15/12 : un achat commun = 0,5 point (lot de 3 = 1,5 point), quelle que soit la stat
// 31/12 (Louis : oui aux DEMI-ACHATS pour les stats chères) : une stat dont le 1er achat commun entier coûte plus de SEUIL_DEMI_ACHAT 💰 s'achète par
// moitié : 1,5 point × rareté pour la moitié du prix du lot entier. Deux moitiés de suite coûtent et donnent exactement un lot entier : la hausse de
// prix suit les points achetés (compteur + 1,5 par moitié), pas le nombre de clics. La liste se déduit des prix, aucun cas à part
// (au 31/12 : Lames, Inertie, Feu, Blocage, Laser, Amplification). Joueur et bots. Avant : globalThis.__ACHATS_ENTIERS_AVANT_31_12 = true (docs/LAMES-31-12.md)
export const DEMI_ACHATS = !globalThis.__ACHATS_ENTIERS_AVANT_31_12;
export const SEUIL_DEMI_ACHAT = 45;
let demis = null;
export const STATS_DEMI = () => (demis ||= new Set(DEMI_ACHATS ? STAT_ACHATS.filter(a => !SANS_RARETE(a.id) && !UNITAIRE.includes(a.id) && paquetEntier(a, 0).prix > SEUIL_DEMI_ACHAT).map(a => a.id) : []));
export const enDemi = id => STATS_DEMI().has(id);
export function paquet(a, n, rarete = 'commune', multForce = null) {
  if (!enDemi(a.id)) return paquetEntier(a, n, rarete, multForce);
  const debut = Math.floor(n / PAQUET + 1e-9) * PAQUET, q = paquetEntier(a, debut, rarete, multForce); // le lot entier où l'on se trouve
  if (!q) return null;
  const moitie = Math.floor(q.prix / 2);
  return { achats: q.achats / 2, niveaux: Math.round(q.niveaux * 50) / 100, prix: n - debut >= PAQUET / 2 - 1e-9 ? q.prix - moitie : moitie, demi: true };
}
// Le lot entier (3 achats d'un coup), sans les demi-achats
export function paquetEntier(a, n, rarete = 'commune', multForce = null) { // multForce : 18/12, Chance au-delà de 100 % (×3,5 sur une autre stat)
  if (UNITAIRE.includes(a.id)) { // Nid : ses points (0,5 / 1 / 1,5 cafard) au prix de autant d'achats communs (1, 2 ou 3)
    const pts = MULT_NID[rarete] || 1, m = Math.round(pts / 0.5); /* 18/12 : le Nid garde son prix (0,5 cafard = 1 achat), quel que soit POINTS_ACHAT */ let prix = 0;
    for (let i = 0; i < m; i++) prix += a.prix(n + i);
    return { achats: m, niveaux: pts, prix: Math.round(m > 1 ? prix * 0.85 : prix) };
  }
  const k = SANS_RARETE(a.id) ? 1 : Math.min(PAQUET, a.max - n);
  if (k <= 0) return null;
  let prix = 0;
  for (let i = 0; i < k; i++) prix += a.prix(n + i);
  const mult = multForce ?? (SANS_RARETE(a.id) ? 1 : a.id === 'nid' ? MULT_NID[rarete] || 1 : RARETE_OFFRE[rarete]?.mult || 1);
  // Plus rare = plus cher, mais pas au prorata : effet ×1,5 → prix ×1,3 ; ×2 → ×1,6 ; ×3 → ×2,2 (Louis 29/11 : Chance trop forte)
  const surcout = 1 + (mult - 1) * 0.6;
  const v = a.id === 'multi' || a.id === 'priorite' ? 1 : POINTS_ACHAT;
  // 17/12 soir (Louis : « oui, tout lot compte pour 3 achats ») : un lot rare ne fait plus avancer le compteur de sa stat plus vite qu'un commun
  // (avant, depuis le matin : ×1,5 / ×2 / ×3 achats). Ancien : globalThis.__LOT_RARE_ACHATS = true.
  return { achats: EQ17 && globalThis.__LOT_RARE_ACHATS ? Math.round(k * mult) : k, niveaux: Math.round(k * mult * v * 100) / 100, prix: Math.round((k > 1 ? prix * 0.85 : prix) * surcout) };
}

// Les offres de la boutique (joueur ET bots, mêmes règles) : 4 stats au hasard parmi celles pas encore au plafond,
// chacune avec une rareté tirée selon la Chance.
// bannies : stats exilées par le joueur pour toute la partie (elles ne sortent plus jamais en offre)
export function tirerOffresPour(achats = {}, veine = 0, bannies = []) {
  const dispo = STAT_ACHATS.filter(a => (achats[a.id] || 0) < a.max && !bannies.includes(a.id));
  const multiDispo = !MULTI_PERMANENT && dispo.some(a => a.id === 'multi');
  // 9/12 (Louis) : à rareté égale, TOUTES les stats ont le même taux d'apparition (avant : les pouvoirs ×0,6, et le Nid jamais commun
  // était retiré en rare ou mieux, donc sortait ~4× plus souvent que les autres stats rares)
  const poids = () => 1;
  const offres = [], exclus = new Set();
  while (offres.length < BOUTIQUE.offres && offres.length < dispo.length) {
    // Multi-lancer : seulement en rareté MYTHIQUE, très rare (la Chance 🎲 aide), un seul achat par partie
    if (multiDispo && !offres.some(o => o.id === 'multi') && Math.random() < chanceMythique(veine)) { offres.push({ id: 'multi', rarete: 'mythique' }); continue; }
    const l = dispo.filter(a => a.id !== 'multi' && !offres.some(o => o.id === a.id) && !exclus.has(a.id));
    if (!l.length) break;
    let r = Math.random() * l.reduce((x, a) => x + poids(a), 0), choisi = l[0];
    for (const a of l) if ((r -= poids(a)) < 0) { choisi = a; break; }
    const rarete = SANS_RARETE(choisi.id) ? 'commune' : tirerRarete(veine);
    if (choisi.id === 'nid' && rarete === 'commune') { exclus.add('nid'); continue; } // pas de Nid commun : il passe son tour, on tire une AUTRE offre (le Nid rare garde le taux des autres stats rares)
    offres.push({ id: choisi.id, rarete });
  }
  // 18/12 (Louis, étape 4) : Chance à 100 % → l'offre de Chance porte sa stat CIBLE, tirée dès l'affichage (le joueur voit ce qu'il achète)
  if (chanceAuDela(veine)) for (const o of offres) if (o.id === 'veine') o.cible = cibleChance(achats, bannies);
  return offres;
}
// Stat qui reçoit les points d'un achat de Chance au-delà de 100 % : n'importe quelle stat achetable sauf la Chance, le Multi-lancer et la
// Priorité (des nombres, pas des stats) ; ni bannie, ni au plafond. null si aucune (offre normale). 18/12 (Louis) : le Nid peut être tiré
// (ancien, Nid exclu : globalThis.__CHANCE_PLAFOND remet tout l'ancien fonctionnement).
export const STATS_CIBLE_CHANCE = () => STAT_ACHATS.filter(a => !['veine', 'multi', 'priorite', ...(globalThis.__CHANCE_PLAFOND ? ['nid'] : [])].includes(a.id));
export function cibleChance(achats = {}, bannies = []) {
  const l = STATS_CIBLE_CHANCE().filter(a => (achats[a.id] || 0) < a.max && !bannies.includes(a.id));
  return l.length ? l[Math.floor(Math.random() * l.length)].id : null;
}
// Lot d'un achat de Chance au-delà de 100 % (18/12, corrigé par Louis) : il COÛTE un lot commun de Chance (même courbe : le nombre d'achats
// de Chance fait monter le prix, pas de surcoût ×2,5) et il est COMPTÉ pour la Chance (achats → Chance : le prix de la stat cible ne bouge pas).
// Il DONNE à la stat cible ce que donneraient ces k achats dans cette stat, ×3,5 : k × 3,5 points. Nid (Louis, 18/12) : même rapport que le
// légendaire (×3 → +1,5 cafard), donc ×3,5 → 0,5 × 3,5 = +1,75 cafard pour un lot de 3 (5,25 avant cette correction : trop fort).
export function paquetChance(cible, achats = {}) {
  const v = AMELIO.veine, n = achats.veine || 0, pv = paquet(v, n, 'commune');
  if (!pv || !AMELIO[cible]) return null;
  const k = Math.min(PAQUET, v.max - n), parAchat = cible === 'nid' ? 0.5 / PAQUET : POINTS_ACHAT;
  return { achats: pv.achats, niveaux: Math.round(k * MULT_CHANCE_AU_DELA * parAchat * 100) / 100, prix: pv.prix };
}
// Ancien (étape 4, avant la correction) : lot légendaire ×3,5 de la stat cible, à son prix ×2,5, compté pour elle
export const paquetChanceAvant = (cible, achats = {}) => paquet(AMELIO[cible], achats[cible] || 0, 'legendaire', MULT_CHANCE_AU_DELA);

export const NOMS_BOTS = [
  'Cafouillette', 'TourneVite', 'Sir Spinzalot', 'Mamie Toupie', 'Gobelin Runner' /* 24/12 : ex-Blatte Runner */, 'Gyro Gearloose',
  'Pointe Sèche', 'La Foreuse', 'Kiki Couronne', 'Toupinator', 'Dame Vrille', 'Croque-Gobelin',
  'Rotor', 'Ptit Clou', 'Vortex', 'Bzzt', 'Tornadine', 'Capitaine Pivot',
];
