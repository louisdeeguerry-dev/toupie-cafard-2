// 24/12 (Équilibreur) : force des bots selon le rang en CLASSÉ (creerBot(nom, pointsRang), REGLAGES_RANG de src/bots.js).
// Parties simulées SANS PHYSIQUE (jouerLancerBot, finMancheBot, duelSimule, augmentes), 8 places : V joueurs du même type (3 = le minimum
// du classé) + des bots. Un « joueur » est un bot aux réglages imposés (JOUEURS) : ordre de grandeur, pas un vrai humain.
// Duels d'un joueur (mesuré en vraie physique le 24/12, 1 600 duels) : 15 % d'égalités, le gagnant garde 3,4 % en moyenne (99 % des duels : moins
// de 14 %) ; l'ancienne hypothèse (20 à 70 %, RESTE_ANCIEN=1) faisait finir 6,95e un joueur IDENTIQUE aux bots. Entre bots : 2 à 10 % (resteSimule).
// Usage : node tests/equilibrage/bots-rang.mjs [parties par case = 400] [avant|apres|les-deux] [V = 3]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PARTIE } from '../../src/config.js';
import { creerBot, jouerLancerBot, finMancheBot, duelSimule, REGLAGES_RANG } from '../../src/bots.js';
import { STRATEGIES, piecesDe } from '../../src/strategies.js';
import { PIECE, DEPART, nivMaxPiece } from '../../src/data/pieces.js';
import { pvDepart } from '../../src/stats.js';
import { RANGS } from '../../src/progression.js';
import * as AUGM from '../../src/augmentes.js';
import { tirerScenario } from '../../src/data/augmentes.js';
const P = process.env, N = +(process.argv[2] || 400), QUOI = process.argv[3] || 'les-deux', V = +(process.argv[4] || 3);
if (P.REGLAGES) { const L = JSON.parse(P.REGLAGES); REGLAGES_RANG.splice(0, REGLAGES_RANG.length, ...L); } // essayer une table sans toucher au code
const POINTS = [40, 30, 20, 10, -10, -20, -30, -40]; // POINTS_RANG (progression.js, non exporté)
const hasard = a => a[Math.floor(Math.random() * a.length)], melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const JOUEURS = {
  debutant: { h: 0.3, niv: 0 }, // pièces de départ, achats au hasard
  moyen: { h: 0.5, niv: 1, possede: 0.5 }, // une stratégie, la moitié de ses pièces, niveau 1
  bon: { h: 0.7, niv: 3, possede: 0.8 },
  expert: { h: 0.9, niv: 5, possede: 1 }, // toutes les pièces de sa stratégie au niveau max
  jumeau: null, // un joueur tiré exactement comme les bots du rang : doit finir vers 4,5 (contrôle de la simulation)
};
function joueur(type) {
  const t = JOUEURS[type], b = creerBot(type), strat = t.niv ? hasard(STRATEGIES) : null;
  b.equipe = strat ? piecesDe(strat, b.equipe, () => Math.random() < t.possede) : { ...DEPART };
  b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, Math.min(nivMaxPiece(PIECE[id]), t.niv || 1)]));
  return Object.assign(b, { type, strategie: strat?.id || null, style: 'mixte', focus: null, habilete: t.h, terrain: 'aucun', argent: PARTIE.argentSansTerrain, vies: pvDepart(PARTIE.pv, b.equipe, b.nivPieces), pvMax: pvDepart(PARTIE.pv, b.equipe, b.nivPieces) });
}
const degats = (r, e) => Math.round(Math.max(PARTIE.degatsMin, 100 * r) * PARTIE.multDegats(e));
export function partie(type, rang) {
  const js = Array.from({ length: PARTIE.joueurs }, (_, i) => i < V ? (JOUEURS[type] ? joueur(type) : Object.assign(creerBot('J', rang), { type })) : creerBot('B' + i, rang));
  for (const j of js) j.aug = { ids: [], etat: {} };
  const vivants = () => js.filter(j => !j.elimine), sc = tirerScenario(); let manche = 0, lancers = 0, dernier = null, e = 1;
  for (; e <= 40 && vivants().length > 1; e++) {
    for (let l = e >= PARTIE.etapeCourte ? 2 : 3; l > 0; l--) { lancers++; manche++; for (const b of vivants()) { jouerLancerBot(b, lancers, e); finMancheBot(b, manche, e); } }
    const k = AUGM.rangAugmente(e); if (k >= 0) for (const b of vivants()) b.argent += AUGM.prendreAugmente(b, AUGM.choisirAugmenteBot(b, AUGM.offresAugmente(b, sc.suite[k])));
    const v = melanger(vivants()), fantome = v.length % 2 ? { ...(dernier || creerBot('F', rang)), fantome: true, vies: 100 } : null; if (fantome) v.push(fantome);
    for (let i = 0; i < v.length; i += 2) {
      const g = duelSimule(v[i], v[i + 1]), p = g === v[i] ? v[i + 1] : v[i], vrai = g.type || p.type, r = vrai && !P.RESTE_ANCIEN ? Math.min(0.2, -0.034 * Math.log(1 - Math.random())) : vrai ? 0.2 + Math.random() * 0.5 : 0.02 + Math.random() * 0.08;
      if (vrai && !P.RESTE_ANCIEN && Math.random() < 0.15) { for (const j of [g, p]) if (!j.fantome) { AUGM.infliger(null, j, PARTIE.degatsMin); j.argent += AUGM.argentDuel(j, false); } continue; }
      if (!p.fantome) { AUGM.infliger(g.fantome ? null : g, p, degats(r, e)); p.argent += AUGM.argentDuel(p, false); }
      if (!g.fantome) g.argent += AUGM.argentDuel(g, true);
    }
    manche++; for (const b of vivants()) finMancheBot(b, manche, e);
    for (const j of vivants()) if (j.vies <= 0) AUGM.sauverPhenix(j);
    const t = vivants().filter(j => j.vies <= 0), place = vivants().length - t.length + 1;
    t.sort((a, b) => b.vies - a.vies).forEach((j, i) => { j.elimine = true; j.place = place + i; dernier = j; });
  }
  vivants().forEach((j, i) => { j.place = i + 1; });
  return js.slice(0, V).map(j => j.place);
}
export function mesurer(type, rang, n = N) {
  const M = []; let un = 0, pl = 0; for (let g = 0; g < n; g++) { const L = partie(type, rang); M.push(L.reduce((a, p) => a + POINTS[p - 1], 0) / V); pl += L.reduce((a, p) => a + p, 0) / V; un += L.filter(p => p === 1).length / V; }
  const m = M.reduce((a, b) => a + b, 0) / n; return { place: pl / n, pts: m, es: Math.sqrt(M.reduce((a, x) => a + (x - m) ** 2, 0) / n / n), un: 100 * un / n };
}
// Une ligne par rang, un fil de calcul par ligne (12 à la fois au plus)
if (P.ECART) globalThis.__ECART_RANG = +P.ECART;
if (!isMainThread) {
  parentPort.postMessage(workerData.nom.padEnd(20) + Object.keys(JOUEURS).map(t => { const r = mesurer(t, workerData.rang); return `${t} ${r.place.toFixed(2)} / ${(r.pts >= 0 ? '+' : '') + r.pts.toFixed(1)} ±${r.es.toFixed(1)} / ${r.un.toFixed(0)} %`; }).join(' | '));
} else {
  console.log(`${N} parties par case · ${V} joueur(s) du même type + ${8 - V} bots · place moyenne / points par partie (± 1 erreur type) / % de 1res places`);
  const L = [...(QUOI !== 'apres' ? [['AVANT (tous rangs)', null]] : []), ...(QUOI !== 'avant' ? REGLAGES_RANG.filter(r => !P.SEULS || P.SEULS.split(',').includes('' + r.points)).map(r => [RANGS.find(q => q.min === r.points)?.nom || r.points + ' points', r.points]) : [])];
  const sorties = await Promise.all(L.map(([nom, rang]) => new Promise((ok, ko) => new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { nom, rang } }).on('message', ok).on('error', ko))));
  console.log(sorties.join('\n'));
}
