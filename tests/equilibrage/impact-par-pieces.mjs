// Recalage de la VALEUR DES STATS (IMPACT) d'après le test « une seule pièce changée » (Louis, 4/12) :
// si toutes les pièces qui ont des Lames en bonus sont trop fortes, c'est que 1 niveau de Lames vaut plus que son prix :
// on augmente IMPACT.lames, donc TOUTES ces pièces reçoivent moins de Lames. Jamais de correction pièce par pièce.
// Pour chaque pièce p (écart d = place témoin − place de p ; d > 0 = trop forte) et chaque stat s de p (part w de ses points) :
// stat en bonus d'une pièce trop forte → plus chère ; stat en malus d'une pièce trop forte → moins chère (et inversement).
// Usage : node tests/equilibrage/impact-par-pieces.mjs sorties/une.txt [η = 0.3] [--ecrire]
import fs from 'fs';
import { PIECE, IMPACT, POIDS_EQUILIBRAGE, VALEUR_STATS, valeurStat, multiplicateurNiveau, FORCE_PIECES } from '../../src/data/pieces.js';
// 4/12 : si VALEUR_STATS (courbes mesurées) est rempli, c'est lui qu'on corrige (même principe), sinon IMPACT.
const V = VALEUR_STATS ? { ...VALEUR_STATS } : null;
const txt = fs.readFileSync(process.argv[2], 'utf8'), ETA = +(process.argv[3] || 0.3);
const mes = Object.fromEntries([...txt.matchAll(/^(\S+)\s+([\d.]+)\s+[\d.]+/gm)].map(m => [m[1], +m[2]]));
const temoin = mes['TOUT-DE-BASE'], somme = {}, poids = {};
for (const [id, place] of Object.entries(mes)) {
  const p = PIECE[id]; if (!p) continue;
  const n = p.niveauxBudget || p.niveaux, d = temoin - place;
  const pts = Object.entries(n).map(([s, v]) => [s, v, V ? Math.abs(valeurStat(s, v * multiplicateurNiveau(5) * FORCE_PIECES)) : Math.abs(v) * (POIDS_EQUILIBRAGE?.[s] || 1) * IMPACT[s]]);
  const tot = pts.reduce((a, x) => a + x[2], 0) || 1;
  for (const [s, v, q] of pts) { const w = q / tot; somme[s] = (somme[s] || 0) + d * Math.sign(v) * w; poids[s] = (poids[s] || 0) + w; }
}
const BASE = V || IMPACT, nouv = { ...BASE };
for (const s of Object.keys(somme)) {
  const g = Math.max(-0.5, Math.min(0.5, ETA * somme[s] / Math.max(1, poids[s])));
  if (BASE[s] == null) continue;
  const e = Math.exp(g), r = x => Math.max(0.05, +(x * e).toFixed(3));
  nouv[s] = typeof BASE[s] === 'object' ? { A: r(BASE[s].A), B: r(BASE[s].B ?? BASE[s].A) } : r(BASE[s]);
}
for (const s of Object.keys(somme).sort((a, b) => somme[b] / poids[b] - somme[a] / poids[a]))
  console.log(`${s.padEnd(12)} signal ${(somme[s] / poids[s]).toFixed(2).padStart(6)} (pièces ${poids[s].toFixed(1)})  ${JSON.stringify(BASE[s])} → ${JSON.stringify(nouv[s])}`);
if (process.argv.includes('--ecrire')) {
  const f = new URL('../../src/data/pieces.js', import.meta.url), src = fs.readFileSync(f, 'utf8');
  const obj = JSON.stringify(nouv).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ').replace(/\{/g, '{ ').replace(/\}/g, ' }');
  fs.writeFileSync(f, V ? src.replace(/^export const VALEUR_STATS = [^;]*;/m, `export const VALEUR_STATS = ${obj};`) : src.replace(/^export const IMPACT = \{[^}]*\}/m, 'export const IMPACT = ' + obj));
  console.log('IMPACT écrit dans src/data/pieces.js');
}
