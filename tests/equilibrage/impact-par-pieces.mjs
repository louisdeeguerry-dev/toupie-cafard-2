// Recalage de la VALEUR DES STATS (IMPACT) d'après le test « une seule pièce changée » (Louis, 4/12) :
// si toutes les pièces qui ont des Lames en bonus sont trop fortes, c'est que 1 niveau de Lames vaut plus que son prix :
// on augmente IMPACT.lames, donc TOUTES ces pièces reçoivent moins de Lames. Jamais de correction pièce par pièce.
// Pour chaque pièce p (écart d = place témoin − place de p ; d > 0 = trop forte) et chaque stat s de p (part w de ses points) :
// stat en bonus d'une pièce trop forte → plus chère ; stat en malus d'une pièce trop forte → moins chère (et inversement).
// Usage : node tests/equilibrage/impact-par-pieces.mjs sorties/une.txt [η = 0.3] [--ecrire]
import fs from 'fs';
import { PIECE, IMPACT, POIDS_EQUILIBRAGE } from '../../src/data/pieces.js';
const txt = fs.readFileSync(process.argv[2], 'utf8'), ETA = +(process.argv[3] || 0.3);
const mes = Object.fromEntries([...txt.matchAll(/^(\S+)\s+([\d.]+)\s+[\d.]+/gm)].map(m => [m[1], +m[2]]));
const temoin = mes['TOUT-DE-BASE'], somme = {}, poids = {};
for (const [id, place] of Object.entries(mes)) {
  const p = PIECE[id]; if (!p) continue;
  const n = p.niveauxBudget || p.niveaux, d = temoin - place;
  const pts = Object.entries(n).map(([s, v]) => [s, v, Math.abs(v) * (POIDS_EQUILIBRAGE?.[s] || 1) * IMPACT[s]]);
  const tot = pts.reduce((a, x) => a + x[2], 0) || 1;
  for (const [s, v, q] of pts) { const w = q / tot; somme[s] = (somme[s] || 0) + d * Math.sign(v) * w; poids[s] = (poids[s] || 0) + w; }
}
const nouv = { ...IMPACT };
for (const s of Object.keys(somme)) {
  const g = Math.max(-0.5, Math.min(0.5, ETA * somme[s] / Math.max(1, poids[s])));
  nouv[s] = Math.max(0.05, +(IMPACT[s] * Math.exp(g)).toFixed(2));
}
for (const s of Object.keys(somme).sort((a, b) => somme[b] / poids[b] - somme[a] / poids[a]))
  console.log(`${s.padEnd(12)} signal ${(somme[s] / poids[s]).toFixed(2).padStart(6)} (pièces ${poids[s].toFixed(1)})  ${IMPACT[s]} → ${nouv[s]}`);
if (process.argv.includes('--ecrire')) {
  const f = new URL('../../src/data/pieces.js', import.meta.url), src = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, src.replace(/^export const IMPACT = \{[^}]*\}/m, 'export const IMPACT = ' + JSON.stringify(nouv).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ')));
  console.log('IMPACT écrit dans src/data/pieces.js');
}
