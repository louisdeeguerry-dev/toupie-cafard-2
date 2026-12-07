// Valeur de chaque stat mesurée en vraie physique avec des BOTS STRATÈGES (8/12, Louis : « relance une grande phase
// d'équilibrage avec des bots qui jouent leur stratégie, et refais la valeur des stats, sans changer les calculs »).
// Remplace courbes-stats.py (pas de Python sur le PC). Entrée : agrégat { change: [n, somme places, somme carrés] } produit
// par la boucle Monte-Carlo GRILLE + STRATEGIES (dans le navigateur ou tests/monte-carlo.js), plus { strat: [...] }.
// Sortie : tableau lisible, et JSON { stat: { C, n } } (même format que courbes-stats.py, pour ecrire-valeurs.mjs).
// Usage : node tests/equilibrage/valeurs-depuis-agregat.mjs agregat.json [courbes.json]
import fs from 'fs';
const A = JSON.parse(fs.readFileSync(process.argv[2]));
const moy = ([n, s]) => s / n, et = ([n, s, q]) => Math.sqrt(Math.max(0, q / n - (s / n) ** 2) / n);
const tem = moy(A.change['TOUT-DE-BASE']), parties = Math.round(Object.values(A.change).reduce((t, v) => t + v[0], 0) / 8);
console.log(`${parties} parties · témoin (toupie de départ) ${tem.toFixed(2)} ± ${et(A.change['TOUT-DE-BASE']).toFixed(2)}`);
const pts = {};
for (const [k, v] of Object.entries(A.change)) {
  if (k === 'TOUT-DE-BASE' || !k.includes(' ')) continue;
  const [s, L] = k.split(' ');
  (pts[s] ||= []).push({ L: +L, v: tem - moy(v), n: v[0], e: et(v) });
}
const G = L => Math.sign(L) * 4 * Math.log(1 + Math.abs(L) / 4); // même forme que valeurStat (src/data/pieces.js)
const out = {};
for (const [s, l] of Object.entries(pts).sort()) {
  const C = l.reduce((t, p) => t + p.n * p.v * G(p.L), 0) / Math.max(1e-9, l.reduce((t, p) => t + p.n * G(p.L) ** 2, 0));
  out[s] = { C: +C.toFixed(4), n: l.reduce((t, p) => t + p.n, 0) };
  console.log(`${s.padEnd(12)} ${l.sort((a, b) => a.L - b.L).map(p => `${p.L > 0 ? '+' : ''}${p.L}:${p.v >= 0 ? '+' : ''}${p.v.toFixed(2)}±${p.e.toFixed(2)}`).join('  ')}   → C ${C >= 0 ? '+' : ''}${C.toFixed(3)}`);
}
if (A.strat) {
  console.log('\nStratégie (place moyenne, % top 1, % top 4, étapes) — cible 4,5');
  for (const [s, v] of Object.entries(A.strat).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0]))
    console.log(`${s.padEnd(12)} ${(v[1] / v[0]).toFixed(2)}  ${(100 * v[2] / v[0]).toFixed(0).padStart(3)} %  ${(100 * v[3] / v[0]).toFixed(0).padStart(3)} %  ${(v[4] / v[0]).toFixed(1)}`);
}
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 0));
