// 25/12 (Équilibreur) : PLACE MOYENNE en partie complète de 8 spécialistes (une stat d'attaque chacun), docs/EQUILIBRE-ATTAQUE.md.
// L'argent des gobelins et les duels viennent des mesures en vraie physique (phys-attaque.js), pas du modèle des bots. Tout le reste est le jeu :
// revenus, intérêts, PV, barème des duels. Toupie de départ, même habileté, pas d'augmente.
// Achats : la moitié de l'argent dans SA stat, l'autre moitié dans les stats de tenue (Endurance, Rebond, Inertie, Équilibre…, pareil pour tous :
// +0,22 de θ par point, moyenne des deux mélanges mesurés du panel, HYPOTHÈSE d'addition) ; chaque point au prix du jeu, sans attendre la bonne offre.
// STATS=a,b,c… : d'autres stats que les 8 d'attaque (il faut leurs mesures dans le fichier ; REGLER compare toujours à critique).
// PUR=1 : tout dans sa stat. VRAIE=1 : la vraie boutique (4 offres au hasard, relances), tout dans sa stat.
// Usage : node places-attaque.mjs <donnees.json> [parties = 20000] [MULT='{"laser":4}' = force du point × 4] [REGLER=1 : cherche les MULT qui égalisent]
import fs from 'node:fs';
import { PARTIE, CAFARDS } from '../../src/config.js';
import { creerBot, finMancheBot } from '../../src/bots.js';
import { interetsManche, statsToupie } from '../../src/stats.js';
import { PRIX_POINT } from '../../src/data/boutique.js';
import { ECONOMIE } from '../../src/config.js';
import { STRATEGIES, STRATEGIE } from '../../src/strategies.js';
import { DEPART } from '../../src/data/pieces.js';
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
// BRUIT=1 : chaque mesure est retirée au hasard dans sa marge d'erreur (répéter pour avoir l'incertitude sur les places)
if (process.env.BRUIT) { const z = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); for (const o of Object.values(D)) for (const [i, j] of [[1, 2], [5, 6]]) { const m = o[i] / o[0], se = Math.sqrt(Math.max(0, o[j] / o[0] - m * m) / o[0]); o[i] = Math.max(0, o[i] + o[0] * se * z()); if (i === 1 && o[8]) o[1] = Math.min(o[1], o[0]); } }
const N = +(process.argv[3] || 20000);
export const S = (process.env.STATS || 'laser,lames,critique,feu,arc,toile,tornade,puissance').split(','), PAN = ['{}', '{poids:5}', '{endurance:2.5,rebond:5}', '{inertie:5,equilibre:2.5}'];
const DOSES = Object.fromEntries(S.map(s => [s, [...new Set(Object.keys(D).map(k => k.match(new RegExp(`^\\[g,1,\\{${s}:([\\d.]+)\\}`))?.[1]).filter(Boolean).map(Number))].sort((a, b) => a - b)]));
// Force de duel θ (échelle logistique) : P(gagner) = 1 / (1 + e^(θ adverse − θ)), égalité = une demi-victoire. Panel d'abord (θ de la toupie de départ = 0)
const duel = (a, b) => D[`[d,${a},${b}]`], lg = x => 1 / (1 + Math.exp(-x));
const mv = (obs, th) => { let x = 0; for (let k = 0; k < 60; k++) { let g = 0, h = 1e-3; for (const [o, t] of obs) { const p = lg(x - t); g += o[1] - o[0] * p; h += o[0] * p * (1 - p); } x += Math.max(-1, Math.min(1, g / h)); } return Math.max(-8, Math.min(8, x)); };
const P = [0, 1, 2, 2]; for (let n = 0; n < 200; n++) for (let i = 1; i < 4; i++) P[i] = mv([0, 1, 2, 3].filter(j => j !== i).map(j => { const o = duel(PAN[Math.min(i, j)], PAN[Math.max(i, j)]); return [i < j ? o : [o[0], o[0] - o[1]], P[j]]; }));
const TH = {}, OR = {}, TU = {}, RG = {}; // par stat : valeur à chaque dose (dose 0 = toupie de départ)
const g0 = e => D[`[g,${e},{}]`], moy = (o, i) => o[i] / o[0];
for (const s of S) { TH[s] = [[0, 0], ...DOSES[s].map(d => [d, mv(PAN.map((p, i) => [duel(`{${s}:${d}}`, p), P[i]]))])];
  RG[s] = [[0, 0.02], ...DOSES[s].map(d => { const o = PAN.map(p => duel(`{${s}:${d}}`, p)); return [d, o.reduce((a, x) => a + x[7], 0) / Math.max(1, o.reduce((a, x) => a + x[8], 0))]; })];
  for (const [T, i] of [[OR, 5], [TU, 1]]) T[s] = Object.fromEntries([1, 3, 5].filter(g0).map(e => [e, [[0, moy(g0(e), i)], ...DOSES[s].filter(d => D[`[g,${e},{${s}:${d}}]`]).map(d => [d, moy(D[`[g,${e},{${s}:${d}}]`], i)])]])); }
const lire = (t, d) => { for (let i = 1; i < t.length; i++) if (d <= t[i][0]) { const [a, x] = t[i - 1], [b, y] = t[i]; return x + (y - x) * (d - a) / (b - a); } return t[t.length - 1][1]; };
// étapes 1, 3 et 5 mesurées depuis le mélange du 25/12 (3 gros dès l'étape 3) ; sans mesure à l'étape 3 (ancien mélange) : comme l'étape 1
const parEtape = (T, d, e) => { const a = lire(e >= 3 && T[3] ? T[3] : T[1], d); if (e <= 3) return a; const b = lire(T[5], d); return e === 4 ? (a + b) / 2 : b; };
for (const s of S) { const st = { id: 'pur-' + s, nom: s, objectif: 'top4', pieces: {}, phases: [{ si: {}, achats: [s], garde: 0, partMax: 1, seuil: 0, relances: 4 }] }; STRATEGIES.push(st); STRATEGIE[st.id] = st; }
const NIV1 = Object.fromEntries(Object.values(DEPART).map(p => [p, 1])), SB = statsToupie({ ...DEPART }, {}, NIV1);
function manche(b, m, e) {
  if (process.env.VRAIE) return finMancheBot(b, m, e);
  b.argent += ECONOMIE.revenuManche; const pas = k => { const n = k === 's' ? b.niveaux[b.s] || 0 : Math.floor((b.tenue || 0) / 7), prix = PRIX_POINT(n); if (b.argent < prix) return false; b.argent -= prix; b.dep[k] += prix; if (k === 's') b.niveaux[b.s] = n + 1; else b.tenue = (b.tenue || 0) + 1; return true; };
  while (pas(process.env.PUR || b.dep.s <= b.dep.t ? 's' : 't'));
  const [int, reste] = interetsManche(b.argent, SB, ECONOMIE.interetPour, b.resteInterets); b.resteInterets = reste; b.argent += int;
}
const force = b => lire(TH[b.s], b.dose()) + 0.22 * (b.tenue || 0);
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function places(mult, n) {
  const A = Object.fromEntries(S.map(s => [s, { p: 0, p2: 0, or: 0, t: 0, l: 0, pts5: 0, pts10: 0, v: 0, d: 0 }]));
  for (let q = 0; q < n; q++) {
    const js = S.map(s => { const b = creerBot(s); Object.assign(b, { s, equipe: { ...DEPART }, nivPieces: Object.fromEntries(Object.values(DEPART).map(p => [p, 1])), strategie: 'pur-' + s, terrain: 'aucun', argent: PARTIE.argentSansTerrain, vies: PARTIE.pv, elimine: false, dep: { s: 0, t: 0 }, dose: () => (b.niveaux[s] || 0) * (mult[s] || 1) }); return b; }), dose = b => (b.niveaux[b.s] || 0) * (mult[b.s] || 1);
    let m = 0, viv = js; for (let e = 1; e <= 60 && viv.length > 1; e++) {
      for (let k = e >= PARTIE.etapeCourte ? 2 : 3; k > 0; k--) { m++; for (const b of viv) { const g = Math.max(0, Math.round(CAFARDS.primeEtape(e) * parEtape(OR[b.s], dose(b), e) * (1 + 0.42 * gauss()))); b.argent += g; A[b.s].or += g; A[b.s].t += parEtape(TU[b.s], dose(b), e); A[b.s].l++; manche(b, m, e); } }
      if (e === 5) for (const b of viv) { A[b.s].pts5 += b.niveaux[b.s] || 0; }
      const v = melanger([...viv]); if (v.length % 2) { const o = v[Math.floor(Math.random() * (v.length - 1))]; v.push({ ...o, fantome: true }); }
      for (let i = 0; i < v.length; i += 2) { const x = v[i], y = v[i + 1], dt = force(x) - force(y), eg = Math.random() < 0.45 * Math.exp(-Math.abs(dt)); // égalités : 43 % entre toupies pareilles, de moins en moins avec l'écart (mesuré)
        let pg = lg(dt); if (eg) { for (const j of [x, y]) if (!j.fantome) { j.vies -= PARTIE.degatsMin; A[j.s].d++; A[j.s].v += 0.5; } continue; }
        const te = 0.45 * Math.exp(-Math.abs(dt)); pg = Math.max(0, Math.min(1, (pg - te / 2) / (1 - te)));
        const [g, p] = Math.random() < pg ? [x, y] : [y, x]; if (!g.fantome) { A[g.s].v++; A[g.s].d++; } if (!p.fantome) { A[p.s].d++; p.vies -= Math.round(Math.max(PARTIE.degatsMin, 100 * lire(RG[g.s], dose(g))) * PARTIE.multDegats(e)); } }
      m++; for (const b of viv) manche(b, m, e);
      const morts = viv.filter(b => b.vies <= 0); viv = viv.filter(b => b.vies > 0); for (const b of morts) { b.place = viv.length + (morts.length + 1) / 2; } }
    for (const b of viv) b.place = (viv.length + 1) / 2; for (const b of js) { const a = A[b.s]; a.fin = (a.fin || 0) + (b.niveaux[b.s] || 0); a.p += b.place; a.p2 += b.place ** 2; }
  }
  return Object.fromEntries(S.map(s => { const a = A[s], p = a.p / n; return [s, { place: p, se: Math.sqrt((a.p2 / n - p * p) / n), or: a.or / n, tues: a.t / a.l, pts5: a.pts5 / n, fin: a.fin / n, duels: a.v / a.d }]; }));
}
const affiche = (r, mult) => { for (const s of S) console.log(`${s.padEnd(10)} × ${(mult[s] || 1).toFixed(2)} | place ${r[s].place.toFixed(2)} ±${r[s].se.toFixed(2)} | duels ${(100 * r[s].duels).toFixed(0)} % | or gobelins ${r[s].or.toFixed(0)} | écrasés/lancer ${r[s].tues.toFixed(2)} | points à l'étape 5 : ${r[s].pts5.toFixed(1)}, à la fin ${r[s].fin.toFixed(1)}`); };
console.log('θ du panel', P.map(x => x.toFixed(2)).join(' '));
for (const s of S) console.log(s.padEnd(10), 'θ', TH[s].map(([d, x]) => d + ':' + x.toFixed(2)).join(' '), '| or é1', OR[s][1].map(x => x[1].toFixed(1)).join(' '), '| é5', OR[s][5].map(x => x[1].toFixed(1)).join(' '));
let mult = JSON.parse(process.env.MULT || '{}'); affiche(places(mult, N), mult);
if (process.env.REGLER) { for (const s of S) mult[s] ??= 1; const max = Object.fromEntries(S.map(s => [s, DOSES[s].at(-1) / 10])); for (let k = 0; k < 25; k++) { const r = places(mult, 3000); for (const s of S) if (s !== 'critique') mult[s] = Math.max(0.03, Math.min(max[s], (mult[s] || 1) * Math.exp(0.22 * (r[s].place - r.critique.place) / (1 + k / 10)))); const g = Math.exp(S.reduce((a, s) => a + Math.log(mult[s]), 0) / S.length); if (process.env.MOYENNE) for (const s of S) mult[s] /= g; } console.log('\nRéglé :', JSON.stringify(Object.fromEntries(S.map(s => [s, +mult[s].toFixed(3)])))); affiche(places(mult, N), mult); }
