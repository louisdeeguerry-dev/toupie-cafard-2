// Recalage de IMPACT (valeur en points d'un niveau de chaque stat, src/data/pieces.js) d'après le CLASSEMENT final (4/12).
// Régression linéaire (ridge) : place ≈ a + Σ niveaux de la stat × β. Un niveau qui fait gagner des places a β < 0 :
// sa valeur réelle est −β. IMPACT proposé = (1 − η) × IMPACT actuel + η × c × (−β), c gardant la même échelle moyenne.
// Si IMPACT est juste, chaque pièce (bonus = malus en points) a une place moyenne prévue de 4,5.
// Usage : node tests/equilibrage/regression-impact.mjs sortie.json [η = 0.5]
import fs from 'fs';
import { PIECE, niveauxPiece, IMPACT } from '../../src/data/pieces.js';
import { achatsDegressifs } from '../../src/stats.js';

const d = JSON.parse(fs.readFileSync(process.argv[2]));
const ETA = +(process.argv[3] || 0.5);
const lignes = [];
for (const g of d) for (const j of g.joueurs) {
  const x = {};
  for (const id of Object.values(j.equipe)) for (const [s, v] of Object.entries(niveauxPiece(PIECE[id], 5))) x[s] = (x[s] || 0) + v;
  for (const [s, n] of Object.entries(j.niveaux || {})) x[s] = (x[s] || 0) + achatsDegressifs(n);
  lignes.push({ x, y: j.place });
}
const stats = Object.keys(IMPACT).filter(s => lignes.filter(l => Math.abs(l.x[s] || 0) > 1e-9).length >= 30);
const k = stats.length + 1, A = Array.from({ length: k }, () => new Float64Array(k)), b = new Float64Array(k);
for (const { x, y } of lignes) {
  const v = [1, ...stats.map(s => x[s] || 0)];
  for (let i = 0; i < k; i++) { b[i] += v[i] * y; for (let m = 0; m < k; m++) A[i][m] += v[i] * v[m]; }
}
for (let i = 1; i < k; i++) A[i][i] += 2; // ridge léger
// Gauss
const M = A.map((r, i) => [...r, b[i]]);
for (let c = 0; c < k; c++) {
  let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
  [M[c], M[p]] = [M[p], M[c]];
  for (let r = 0; r < k; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let m = c; m <= k; m++) M[r][m] -= f * M[c][m]; }
}
const beta = Object.fromEntries(stats.map((s, i) => [s, M[i + 1][k] / M[i + 1][i + 1]]));
const val = Object.fromEntries(stats.map(s => [s, -beta[s]]));
const pos = stats.filter(s => val[s] > 0);
const c = pos.reduce((a, s) => a + IMPACT[s], 0) / pos.reduce((a, s) => a + val[s], 0);
const nouv = { ...IMPACT };
for (const s of stats) nouv[s] = +Math.max(0.1, (1 - ETA) * IMPACT[s] + ETA * c * val[s]).toFixed(2);
console.log(`${lignes.length} joueurs, ${stats.length} stats estimées`);
for (const s of stats.sort((a, b) => val[b] - val[a])) console.log(`${s.padEnd(12)} valeur/niv ${val[s].toFixed(4).padStart(8)} → ${(c * val[s]).toFixed(2).padStart(6)} pts (actuel ${IMPACT[s]}, proposé ${nouv[s]})`);
console.log('IMPACT proposé :', JSON.stringify(nouv));
