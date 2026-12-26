// 25/12 (Équilibreur) : MÉLANGE DES GOBELINS par étape (docs/MELANGE-GOBELINS.md). Parties simulées SANS PHYSIQUE (1 joueur + 7 bots, normale).
// 1) part des joueurs qui jouent une manche de gobelins à chaque étape ; 2) argent des gobelins et tués par étape, mélange actuel et variantes
// (modèle recalé sur la vraie physique : melange-gobelins-phys.js, donnees/melange-gobelins-25-12.json).
// Usage : node tests/equilibrage/melange-gobelins.mjs [parties = 1500] ; SEULS=actuel,A ; PESSIMISTE=1 : le gagnant d'un duel garde 20 à 70 % de sa vie
import { PARTIE } from '../../src/config.js';
import { creerBot, jouerLancerBot, finMancheBot, duelSimule } from '../../src/bots.js';
import { STRATEGIES, piecesDe } from '../../src/strategies.js';
import { PIECE, DEPART, nivMaxPiece } from '../../src/data/pieces.js';
import { COMPOSITION, TYPES } from '../../src/data/cafards.js';
import { pvDepart } from '../../src/stats.js';
import * as AUGM from '../../src/augmentes.js';
import { tirerScenario } from '../../src/data/augmentes.js';
import { VARIANTES, FACILITE } from './melange-gobelins-tables.js';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const N = +(process.argv[2] || 1500), hasard = a => a[Math.floor(Math.random() * a.length)], melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const JOUEURS = { debutant: { h: 0.3 }, moyen: { h: 0.5, niv: 1, possede: 0.5 }, bon: { h: 0.7, niv: 3, possede: 0.8 } };
// Recalage sur la physique : le modèle des bots joue le mélange ACTUEL, puis tués et argent × rapport des mélanges (FACILITE)
let nomV = 'actuel'; const rap = (e, k) => { const g = n => Object.entries(VARIANTES[n][Math.min(VARIANTES[n].length, e) - 1]).reduce((a, [t, p]) => a + p * FACILITE[t] * (k ? TYPES[t].prime : 1), 0); return g(nomV) / g('actuel'); };
function lancer(b, l, e) { const a0 = b.argent, g0 = b.gainsCafards || 0, t = jouerLancerBot(b, l, e), g = b.argent - a0, x = g * rap(e, 1), n = Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); b.argent = a0 + n; b.gainsCafards = g0 + n; return t * rap(e, 0); }
function partie(t) {
  const js = Array.from({ length: 8 }, (_, i) => creerBot('B' + i)), moi = js[0], strat = t.niv ? hasard(STRATEGIES) : null;
  moi.equipe = strat ? piecesDe(strat, { ...DEPART }, () => Math.random() < t.possede) : { ...DEPART };
  moi.nivPieces = Object.fromEntries(Object.values(moi.equipe).map(id => [id, Math.min(nivMaxPiece(PIECE[id]), t.niv || 1)]));
  const pv = pvDepart(PARTIE.pv, moi.equipe, moi.nivPieces); Object.assign(moi, { strategie: strat?.id || null, style: 'mixte', focus: null, habilete: t.h, terrain: 'aucun', argent: PARTIE.argentSansTerrain, vies: pv, pvMax: pv });
  for (const j of js) j.aug = { ids: [], etat: {} };
  const vivants = () => js.filter(j => !j.elimine), sc = tirerScenario(), R = []; let manche = 0, l = 0, dernier = null;
  for (let e = 1; e <= 40 && vivants().length > 1 && !moi.elimine; e++) {
    const r = { tues: 0, or: 0, lancers: 0 }; R[e] = r;
    for (let k = e >= PARTIE.etapeCourte ? 2 : 3; k > 0; k--) { l++; manche++; for (const b of vivants()) { const g0 = b.gainsCafards || 0, t = (process.env.SANS_RECALAGE ? jouerLancerBot : lancer)(b, l, e); if (b === moi) { r.tues += t; r.or += b.gainsCafards - g0; r.lancers++; } finMancheBot(b, manche, e); } }
    const k = AUGM.rangAugmente(e); if (k >= 0) for (const b of vivants()) b.argent += AUGM.prendreAugmente(b, AUGM.choisirAugmenteBot(b, AUGM.offresAugmente(b, sc.suite[k])));
    const v = melanger(vivants()); if (v.length % 2) v.push({ ...(dernier || creerBot('F')), fantome: true, vies: 100 });
    for (let i = 0; i < v.length; i += 2) {
      const g = duelSimule(v[i], v[i + 1]), p = g === v[i] ? v[i + 1] : v[i], vrai = g === moi || p === moi;
      if (vrai && Math.random() < 0.15) { for (const j of [g, p]) if (!j.fantome) { AUGM.infliger(null, j, PARTIE.degatsMin); j.argent += AUGM.argentDuel(j, false); } continue; } // égalité (mesuré)
      const x = vrai ? (process.env.PESSIMISTE ? 0.2 + Math.random() * 0.5 : Math.min(0.2, -0.034 * Math.log(1 - Math.random()))) : 0.02 + Math.random() * 0.08;
      if (!p.fantome) { AUGM.infliger(g.fantome ? null : g, p, Math.round(Math.max(PARTIE.degatsMin, 100 * x) * PARTIE.multDegats(e))); p.argent += AUGM.argentDuel(p, false); }
      if (!g.fantome) g.argent += AUGM.argentDuel(g, true);
    }
    manche++; for (const b of vivants()) finMancheBot(b, manche, e);
    for (const j of vivants()) if (j.vies <= 0) AUGM.sauverPhenix(j);
    const t = vivants().filter(j => j.vies <= 0), place = vivants().length - t.length + 1; for (const j of t) { j.elimine = true; j.place = place; dernier = j; }
  }
  return { R, place: moi.place || 1 };
}
if (!isMainThread) {
  const { nom, type } = workerData; globalThis.__COMPOSITION_V1 = true; COMPOSITION.splice(0, COMPOSITION.length, ...VARIANTES[process.env.SANS_RECALAGE ? nom : 'actuel']); nomV = nom; // tables sans décalage
  const L = Array.from({ length: N }, () => partie(JOUEURS[type])), E = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const col = E.map(e => { const l = L.filter(p => p.R[e]).map(p => p.R[e]), m = k => l.reduce((a, r) => a + r[k], 0) / Math.max(1, l.reduce((a, r) => a + r.lancers, 0)); return { part: 100 * l.length / N, tues: m('tues'), or: m('or') }; });
  parentPort.postMessage({ nom, type, place: L.reduce((a, p) => a + p.place, 0) / N, total: L.reduce((a, p) => a + p.R.reduce((x, r) => x + r.or, 0), 0) / N, col });
} else {
  const T = await Promise.all(Object.keys(JOUEURS).flatMap(type => (process.env.SEULS || Object.keys(VARIANTES).join()).split(',').map(nom => new Promise((ok, ko) => new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { nom, type } }).on('message', ok).on('error', ko)))));
  for (const type of Object.keys(JOUEURS)) { console.log('\n' + type + ' (étapes 1 à 10)'); for (const t of T.filter(x => x.type === type)) { const f = (k, d) => t.col.map(c => c[k].toFixed(d)).join(' ');
    console.log(`${t.nom.padEnd(8)} place ${t.place.toFixed(2)}, or des gobelins/partie ${t.total.toFixed(0)} | atteint % : ${f('part', 0)} | tués/lancer : ${f('tues', 1)} | or/lancer : ${f('or', 1)}`); } }
}
