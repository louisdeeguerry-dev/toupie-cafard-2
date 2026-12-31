// lire-demi.mjs <préfixe des résultats>… : par façon de dépenser, place, victoires, argent resté en poche, points gagnés ; par stat chère, la manche du 1er achat (médiane) et l'argent touché à ce moment-là.
import fs from 'node:fs'; import path from 'node:path';
const m = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), med = a => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : NaN);
for (const v of process.argv.slice(2)) {
  const d = path.dirname(v), b = path.basename(v), F = fs.readdirSync(d).filter(f => f.startsWith(b + '-') && /^\d+\.json$/.test(f.slice(b.length + 1))), G = F.flatMap(f => JSON.parse(fs.readFileSync(path.join(d, f)))).flatMap(r => r.parties), P = G.flat();
  console.log(`== ${b} : ${G.length} parties, durée ${m(G.map(g => Math.max(...g.map(p => p.e || 0)))).toFixed(2)} étapes`);
  const noms = [...new Set(P.map(p => p.fav ?? p.nom))]; if (noms.length < 12) for (const n of noms) { const L = P.filter(p => (p.fav ?? p.nom) === n), s = m(L.map(p => (p.place - m(L.map(q => q.place))) ** 2)) ** 0.5 / L.length ** 0.5; console.log(String(n).padEnd(15), m(L.map(p => p.place)).toFixed(2), '±', (2 * s).toFixed(2), ' 1er', (100 * m(L.map(p => +(p.place === 1)))).toFixed(0) + ' %', ' reste', m(L.map(p => p.reste)).toFixed(0), ' dépensé', m(L.map(p => Object.values(p.dep).reduce((x, y) => x + y, 0))).toFixed(0)); }
  for (const s of ['lames', 'inertie', 'feu', 'blocage', 'laser', 'amplification', 'poids', 'puissance', 'elan']) { const L = P.filter(p => p.prem?.[s]).map(p => p.prem[s]); console.log('  1er achat', s.padEnd(13), 'manche', String(med(L.map(x => x[1]))).padEnd(4), 'argent gagné', med(L.map(x => x[2])), ` (${L.length} joueurs)`); }
}
