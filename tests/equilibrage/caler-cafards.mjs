// 16/12 : calage du modèle des bots pour la phase CAFARDS (jouerLancerBot, src/bots.js) sur la VRAIE PHYSIQUE.
// Données : tests/equilibrage/donnees/cafards-physique-16-12.json (tests/equilibrage/phys-cafards.js dans l'onglet du jeu :
// 10 stratégies × variantes de points × étapes 1, 3, 5, 7, 40 vrais lancers par case).
// 1) cafards tués : régression (moindres carrés pondérés) de log(tués) sur les grandeurs de la toupie et de l'étape ;
// 2) argent : rapport (argent avec combo) ÷ (argent sans combo) en fonction du Combo et du nombre de tués ;
//    rapport (argent sans combo) ÷ (tués × prime moyenne de l'étape) : les cafards tués sont-ils les moins payés ?
// Usage : node tests/equilibrage/caler-cafards.mjs [fichier]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url));
const { CAFARDS, DEGATS_BASE } = await import('../../src/config.js');
const { compositionEtape, TYPES } = await import('../../src/data/cafards.js');
const D = JSON.parse(fs.readFileSync(process.argv[2] || path.join(ICI, 'donnees', 'cafards-physique-16-12.json'), 'utf8'));

export const NOMS_CAF = ['1', 'coups', 'rayon', 'vitesse', 'rotation', 'tornade', 'toupies', 'capacite', 'souffle', 'masse', 'etape', 'tours'];
export function grandeursCafards(s, n, etape) {
  const comp = compositionEtape(etape);
  const vieMoy = CAFARDS.vieCafard(n, etape) * Object.entries(comp).reduce((a, [t, p]) => a + p * TYPES[t].vie, 0);
  const coups = Math.max(1, vieMoy / (DEGATS_BASE * s.lames * (1 + s.crit * (s.critMult - 1))));
  const capacite = Math.max(1, CAFARDS.capacite + Math.round(s.nid));
  return [1, Math.log(coups), Math.log(s.rayon / 0.04), Math.log(s.vitesse / 0.95), Math.log(Math.max(1, s.rot) / 22.5), Math.sqrt((s.tornade || 0) / 0.15),
    Math.log(s.toupies), Math.log(capacite / CAFARDS.capacite), s.souffle || 0, Math.log(s.masse / 20), etape - 1, Math.log(s.tours / 600)];
}
const primeMoy = e => Object.entries(compositionEtape(e)).reduce((a, [t, p]) => a + p * TYPES[t].prime, 0);

// moindres carrés pondérés (équations normales + petite régularisation)
function mco(X, y, w, lambda = 1e-3) {
  const k = X[0].length, A = Array.from({ length: k }, () => Array(k).fill(0)), b = Array(k).fill(0);
  X.forEach((x, i) => { for (let a = 0; a < k; a++) { b[a] += w[i] * x[a] * y[i]; for (let c = 0; c < k; c++) A[a][c] += w[i] * x[a] * x[c]; } });
  for (let a = 1; a < k; a++) A[a][a] += lambda * X.length;
  for (let i = 0; i < k; i++) { // Gauss-Jordan
    let p = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < k; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
  }
  return b.map((v, i) => v / A[i][i]);
}

const lignes = [];
for (const [nom, l] of Object.entries(D.lignes)) for (const e of Object.keys(l).filter(k => /^\d+$/.test(k))) {
  const c = l[e], n = 3 * e - 1;
  lignes.push({ nom, e: +e, n, s: l.stats, tues: c.phys.tues, gain: c.phys.gain, g0: c.phys.g0, tirs: c.phys.tirs, mTues: c.modele.tues, mGain: c.modele.gain });
}
const X = lignes.map(r => grandeursCafards(r.s, r.n, r.e)), y = lignes.map(r => Math.log(Math.max(0.2, r.tues))), w = lignes.map(r => r.tirs * Math.min(1, r.tues / 2));
const coef = mco(X, y, w);
const pred = X.map(x => Math.exp(x.reduce((a, v, i) => a + v * coef[i], 0)));
const err = (a, b) => Math.sqrt(a.reduce((t, v, i) => t + (v - b[i]) ** 2, 0) / a.length);
console.log('Cafards tués : coefficients');
NOMS_CAF.forEach((nm, i) => console.log('  ' + nm.padEnd(10), coef[i].toFixed(3)));
console.log(`écart quadratique (tués) : nouveau ${err(pred, lignes.map(r => r.tues)).toFixed(2)} · ancien modèle ${err(lignes.map(r => r.mTues), lignes.map(r => r.tues)).toFixed(2)}`);
// argent : effet du combo et prime réelle des cafards tués
const rc = lignes.filter(r => r.g0 > 0).map(r => ({ r, k: r.gain / r.g0 - 1, x: r.s.comboBonus * Math.max(0, r.tues - 1) * Math.min(1, r.s.comboFenetre / 1) }));
const kCombo = rc.reduce((a, o) => a + o.k * o.x, 0) / rc.reduce((a, o) => a + o.x * o.x, 0);
const rp = {}; for (const r of lignes.filter(r => r.tues > 0)) { const base = r.tues * CAFARDS.prime * CAFARDS.primeEtape(r.e) * primeMoy(r.e) * r.s.prime * (1 + r.s.chanceDore * (CAFARDS.multDore - 1)); (rp[r.e] ||= []).push([r.g0, base]); }
const primeReelle = Object.fromEntries(Object.entries(rp).map(([e, v]) => [e, +(v.reduce((a, x) => a + x[0], 0) / v.reduce((a, x) => a + x[1], 0)).toFixed(3)]));
console.log('combo : bonus ≈ ' + kCombo.toFixed(3) + ' × comboBonus × (tués − 1) × min(1, fenêtre)');
console.log('prime réelle des cafards tués ÷ prime moyenne de l\'étape :', JSON.stringify(primeReelle));
const gainPred = lignes.map((r, i) => pred[i] * CAFARDS.prime * CAFARDS.primeEtape(r.e) * primeMoy(r.e) * (primeReelle[r.e] || 1) * r.s.prime * (1 + r.s.chanceDore * (CAFARDS.multDore - 1)) * (1 + kCombo * r.s.comboBonus * Math.max(0, pred[i] - 1) * Math.min(1, r.s.comboFenetre)));
console.log(`écart quadratique (argent) : nouveau ${err(gainPred, lignes.map(r => r.gain)).toFixed(2)} · ancien modèle ${err(lignes.map(r => r.mGain), lignes.map(r => r.gain)).toFixed(2)}`);
// par variante : physique / nouveau / ancien (moyenne sur stratégies et étapes)
const parVar = {};
lignes.forEach((r, i) => { const v = r.nom.split('+')[1] || 'base'; const o = parVar[v] ||= { p: 0, n: 0, a: 0, gp: 0, gn: 0, ga: 0, k: 0 }; o.p += r.tues; o.n += pred[i]; o.a += r.mTues; o.gp += r.gain; o.gn += gainPred[i]; o.ga += r.mGain; o.k++; });
console.log('variante      tués phys / nouveau / ancien      argent phys / nouveau / ancien');
for (const [v, o] of Object.entries(parVar)) console.log('  ' + v.padEnd(10), [o.p, o.n, o.a].map(x => (x / o.k).toFixed(2)).join(' / ').padEnd(26), [o.gp, o.gn, o.ga].map(x => (x / o.k).toFixed(1)).join(' / '));
fs.writeFileSync(path.join(ICI, 'sorties', 'caler-cafards.json'), JSON.stringify({ coef: Object.fromEntries(NOMS_CAF.map((n, i) => [n, +coef[i].toFixed(4)])), kCombo: +kCombo.toFixed(4), primeReelle }, null, 1));
