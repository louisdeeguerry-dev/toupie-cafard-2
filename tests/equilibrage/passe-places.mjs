// 27/12 (Équilibreur, grande passe) : PLACE MOYENNE en partie entière de spécialistes (toutes les stats), nourrie par la vraie physique (docs/GRANDE-PASSE-27-12.md).
// Mesures : tests/equilibrage/pouce.mjs avec des tâches « d <stat> <n> » (contre une toupie ÉQUILIBRÉE au même nombre de points) et « g2 / g6 <stat> <n> ».
// Chaque joueur met la moitié de ses points dans SA stat, l'autre moitié répartie comme la toupie équilibrée. 8 stats tirées au hasard par partie.
// HYPOTHÈSES : les avantages s'additionnent (pas de synergie Lames × Toile, Poids × Feu…) ; visée au hasard ; pas de pièces ni d'augmentes ; Second souffle… comme mesuré.
// REGLER='equilibre,feu' [CIBLE=4.3] : cherche la force du point de ces stats qui les amène à cette place
// 27/12 : PARFAIT='{"ms":50}' : chaque joueur réussit des lancers PARFAITS selon la largeur de SA zone et l'erreur de son geste (partParfait) :
// force de duel + 2,6 écarts-types, argent de la manche × 1,25 ; ajoute la stat Précision, qui n'a besoin d'aucune mesure. « base » : zone de départ à essayer.
// PRIX='{"precision":1.5}' : prix × celui du jeu. Docs : docs/PARFAIT-COUT.md
// Usage : node passe-places.mjs <mesures.json> [parties = 20000] ; MULT='{"feu":0.8}' = force du point × 0,8 (lu sur la courbe : effet = points × POINT)
import fs from 'node:fs';
Object.assign(globalThis, JSON.parse(process.env.GLOBALES || '{}')); // avant de lire le jeu : mêmes essais de réglage que pouce.mjs
const { PARTIE, CAFARDS, ECONOMIE, COMBAT } = await import('../../src/config.js');
const { interetsManche, statsToupie } = await import('../../src/stats.js');
const { AMELIO } = await import('../../src/data/boutique.js');
const { DEPART } = await import('../../src/data/pieces.js');
const { grandeursDuel, POIDS_DUEL, SIGMA_DUEL } = await import('../../src/bots.js');
if (process.env.GRAINE) { let a = +process.env.GRAINE; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } // 27/12 (banc) : tirages fixes
const M = Object.fromEntries(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).map(x => [x.nom, x])), N = +(process.argv[3] || 20000), MULT = JSON.parse(process.env.MULT || '{}');
const ARGENT = ['nid', 'prime', 'chance', 'combo'], S = [...new Set(Object.keys(M).map(k => k.split(' ')[1]))].filter(s => s !== 'base'), DO = [5, 10, 20, 30];
import { partParfait } from './part-parfait.mjs';
const PARF = process.env.PARFAIT ? { delta: 2.6, or: COMBAT.FACTEUR_PARFAIT, ...JSON.parse(process.env.PARFAIT) } : null, PRIX = JSON.parse(process.env.PRIX || '{}');
const prixAchat = (s, n) => (AMELIO[s] || AMELIO.poids).prix(n) * (PRIX[s] || 1);
const NIV = Object.fromEntries(Object.values(DEPART).map(p => [p, 1])), EQ = ['poids', 'lames', 'elan', 'endurance', 'equilibre', 'puissance'];
const zg = pts => grandeursDuel(statsToupie(DEPART, pts, NIV)).reduce((a, x, i) => a + x * POIDS_DUEL[i], 0) / (SIGMA_DUEL * Math.SQRT2), z0 = zg({}), ECH = process.env.BAL && JSON.parse(process.env.BAL); // BAL='[[0,0],[10,1.1],…]' : force des points équilibrés MESURÉE (banc.mjs) au lieu du modèle des bots
const bal = n => { if (!ECH) return zg(Object.fromEntries(EQ.map(k => [k, n / 6]))) - z0; let i = ECH.findIndex(([x]) => x >= n); if (i < 1) i = i ? ECH.length - 1 : 1; const [a, x] = ECH[i - 1], [b, y] = ECH[i]; return x + (y - x) * (n - a) / (b - a); };
const inv = p => { let a = -5, b = 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; Phi(m) < p ? a = m : b = m; } return a; };
function Phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989423 * Math.exp(-x * x / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
const lire = (t, d) => { for (let i = 1; i < t.length; i++) if (d <= t[i][0]) { const [a, x] = t[i - 1], [b, y] = t[i]; return x + (y - x) * (d - a) / (b - a); } return t.at(-1)[1]; };
if (PARF && !S.includes('precision')) S.push('precision');
const Z = {}, OR = {}; // force de duel (écart à la toupie de départ) et argent (× toupie de départ) selon la dose
for (const s of S) { if (PARF && s === 'precision') { Z[s] = [[0, 0], [30, 0]]; OR[s] = { 2: [[0, 1], [30, 1]], 6: [[0, 1], [30, 1]] }; continue; }
  Z[s] = [[0, 0], ...DO.map(n => [n, ARGENT.includes(s) ? 0 : inv(Math.min(0.995, Math.max(0.005, M[`d ${s} ${n}`].moy))) + bal(n)])];
  OR[s] = Object.fromEntries([2, 6, 10].filter(e => M[`g${e} ${s} 10`]).map(e => [e, [[0, 1], ...DO.map(n => [n, M[`g${e} ${s} ${n}`].or / M[`g${e} base 0`].or])]])); }
const base = e => CAFARDS.primeEtape(e) * 5.6 * (1 + 0.13 * (Math.min(6, e) - 1)), orS = (s, d, e) => { const a = lire(OR[s][2], d), b = lire(OR[s][6], d); if (e > 6 && OR[s][10]) return b + (lire(OR[s][10], d) - b) * Math.min(1, (e - 6) / 4); /* 27/12 : étape 10 mesurée, l'avantage d'un gain fixe change avec les étapes */ return a + (b - a) * Math.min(1, Math.max(0, (e - 2) / 4)); };
{ const c = base(2), d = base(6); base.k = [M['g2 base 0'].or / c, M['g6 base 0'].or / d]; } // calé sur les deux étapes mesurées
const or0 = e => base(e) * (base.k[0] + (base.k[1] - base.k[0]) * Math.min(1, Math.max(0, (e - 2) / 4)));
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()), melange = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const part = {}, reussi = b => { if (!PARF) return false; const n = b.s === 'precision' ? b.a : 0;
  return Math.random() < (part[n] ??= partParfait(PARF.base != null ? PARF.base + 0.01254 * n : statsToupie(DEPART, { precision: n }, NIV).parfait, PARF.ms / 1000)); };
const balZ = Array.from({ length: 400 }, (_, n) => bal(n)), SB = statsToupie(DEPART, {}, NIV);
export function places(mult, n) {
  const A = Object.fromEntries(S.map(s => [s, { p: 0, p2: 0, n: 0, or: 0, pts: 0, l: 0 }]));
  for (let q = 0; q < n; q++) {
    let viv = melange([...S]).slice(0, 8).map(s => ({ s, argent: PARTIE.argentSansTerrain, vies: PARTIE.pv, a: 0, b: 0, da: 0, db: 0, reste: 0 })); const js = viv;
    const dose = b => b.a * (mult[b.s] || 1) * (b.s === 'nid' ? 0.5 : 1); // un achat de Nid donne un demi-point (boutique.js, MULT_NID)
    const force = b => lire(Z[b.s], dose(b)) + balZ[Math.min(399, b.b)];
    const manche = b => { b.argent += ECONOMIE.revenuManche; for (;;) { const moi = b.da <= b.db, prix = moi ? prixAchat(b.s, b.a) : prixAchat(EQ[b.b % 6], Math.floor(b.b / 6)) /* 27/12 : la moitié équilibrée paie le prix de CHAQUE stat (avant : 6 fois celui du Poids, donc monter le Poids appauvrissait tout le monde) */; if (b.argent < prix) break; b.argent -= prix; if (moi) { b.a++; b.da += prix; } else { b.b++; b.db += prix; } }
      const [int, r] = interetsManche(b.argent, SB, ECONOMIE.interetPour, b.reste); b.reste = r; b.argent += int; };
    for (let e = 1; e <= 60 && viv.length > 1; e++) {
      for (let k = e >= PARTIE.etapeCourte ? 2 : 3; k > 0; k--) for (const b of viv) { const g = Math.max(0, or0(e) * orS(b.s, dose(b), e) * (1 + 0.42 * gauss()) * (reussi(b) ? PARF.or : 1)); b.argent += g; A[b.s].or += g; A[b.s].l++; manche(b); }
      const v = melange([...viv]); if (v.length % 2) v.push({ ...v[Math.floor(Math.random() * (v.length - 1))], fantome: true });
      for (let i = 0; i < v.length; i += 2) { const fz = b => force(b) + gauss() * Math.SQRT1_2 + (reussi(b) ? PARF.delta : 0), [g, p] = fz(v[i]) > fz(v[i + 1]) ? [v[i], v[i + 1]] : [v[i + 1], v[i]]; if (!p.fantome) p.vies -= Math.round(PARTIE.degatsMin * PARTIE.multDegats(e)); }
      for (const b of viv) manche(b);
      const m = viv.filter(b => b.vies <= 0); viv = viv.filter(b => b.vies > 0); for (const b of m) b.place = viv.length + (m.length + 1) / 2;
    }
    for (const b of viv) b.place = (viv.length + 1) / 2; for (const b of js) { const a = A[b.s]; a.n++; a.p += b.place; a.p2 += b.place ** 2; a.pts += b.a; }
  }
  return Object.fromEntries(S.map(s => { const a = A[s], p = a.p / a.n; return [s, { place: p, se: Math.sqrt((a.p2 / a.n - p * p) / a.n), or: a.or / a.n, pts: a.pts / a.n }]; }));
}
if (process.env.REGLER) { const L = process.env.REGLER.split(','), C = +(process.env.CIBLE || 4.3); for (let k = 0; k < 30; k++) { const r = places(MULT, 2500); for (const s of L) MULT[s] = Math.max(0.1, Math.min(2.4, (MULT[s] || 1) * Math.exp(0.18 * (r[s].place - C) / (1 + k / 12)))); } }
if (process.argv[1].endsWith('passe-places.mjs')) { const r = places(MULT, N); for (const s of S.sort((a, b) => r[a].place - r[b].place)) console.log(`${s.padEnd(10)} × ${(MULT[s] || 1).toFixed(2)} | place ${r[s].place.toFixed(2)} ± ${r[s].se.toFixed(2)} | argent des gobelins ${r[s].or.toFixed(0)} | points dans sa stat ${r[s].pts.toFixed(0)}`); }
