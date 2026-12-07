// Mélange prudent des valeurs de stats (8/12) : nouvelle mesure (bruitée, ±0,25 place par point de grille) et VALEUR_STATS actuel.
// La nouvelle mesure est d'abord remise à l'échelle de l'ancienne (même moyenne géométrique : seules les valeurs RELATIVES
// comptent, normaliserNiveaux ne regarde que des rapports), puis C = moyenne géométrique (ancienne, nouvelle) : une passe ne
// déplace une valeur que de la moitié du chemin (en log). Plancher 0,05 de part et d'autre.
// Usage : node tests/equilibrage/melanger-valeurs.mjs nouvelles.json sortie.json
import fs from 'fs';
const N = JSON.parse(fs.readFileSync(process.argv[2]));
const { VALEUR_STATS: V } = await import('../../src/data/pieces.js');
const P = 0.05, ids = Object.keys(V).filter(s => N[s]);
const lg = f => ids.reduce((t, s) => t + Math.log(Math.max(P, f(s))), 0) / ids.length;
const ech = Math.exp(lg(s => V[s]) - lg(s => N[s].C));
const out = {};
for (const s of Object.keys(V)) {
  const nv = N[s] ? Math.max(P, N[s].C) * ech : V[s];
  out[s] = { C: +Math.sqrt(Math.max(P, V[s]) * nv).toFixed(4) };
  console.log(`${s.padEnd(12)} ancien ${V[s].toFixed(3)}  mesuré ${nv.toFixed(3)}  → ${out[s].C.toFixed(3)}`);
}
fs.writeFileSync(process.argv[3], JSON.stringify(out));
