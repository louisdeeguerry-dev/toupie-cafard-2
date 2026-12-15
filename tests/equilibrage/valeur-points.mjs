// 15/12 (grande phase d'équilibrage) : VALEUR D'UN POINT de chaque stat, en parties complètes (tournoi rapide, tous les cœurs,
// modèle de duel recalé sur la physique). Le joueur 0 de chaque partie a +P points d'une stat ; valeur = 4,5 − sa place moyenne.
// Avec des points fixes, chaque stat devrait valoir pareil : on propose POINT[stat] × (valeur visée ÷ valeur mesurée).
// Usage : node tests/equilibrage/valeur-points.mjs [parties par cœur = 1000] [points = 2]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), SORT = path.join(ICI, 'sorties');
const { POINT } = await import('../../src/data/pieces.js');
const PAR = +(process.argv[2] || 1000), P = +(process.argv[3] || 2), COEURS = Math.max(1, os.cpus().length - 1);
const STATS = process.env.STATS ? process.env.STATS.split(',') : Object.keys(POINT).filter(s => s !== 'multi'); // STATS=a,b : seulement celles-là
function lot(bonus, env = {}) {
  return Promise.all(Array.from({ length: COEURS }, (_, i) => new Promise((ok, ko) => {
    const out = path.join(SORT, `valeur-${i}.json`);
    const p = spawn(process.execPath, [path.join(ICI, 'tournoi-strategies.mjs'), String(PAR), '3', 'reel'], { env: { ...process.env, ...env, BONUS_J0: JSON.stringify(bonus), SORTIE_JSON: out }, stdio: 'ignore' });
    p.on('exit', c => (c ? ko(new Error('tournoi ' + c)) : ok(JSON.parse(fs.readFileSync(out, 'utf8')).J0)));
  }))).then(l => l.reduce((a, j) => ({ n: a.n + j.n, places: a.places + j.places }), { n: 0, places: 0 }));
}
const base = process.env.BASE ? { n: 1, places: +process.env.BASE } : await lot({}), placeBase = base.places / base.n; // BASE=4.537 : place sans bonus déjà mesurée
console.log(`sans bonus : place ${placeBase.toFixed(3)} (${base.n} parties)`);
const val = {};
for (const s of STATS) { const r = await lot({ [s]: P }); val[s] = placeBase - r.places / r.n; console.log(`${s.padEnd(10)} +${P} points : ${val[s] >= 0 ? '+' : ''}${val[s].toFixed(3)} place`); }
const tri = Object.values(val).sort((a, b) => a - b), mediane = tri[Math.floor(tri.length / 2)];
fs.writeFileSync(path.join(SORT, 'valeur-points.json'), JSON.stringify({ P, placeBase, val, mediane }, null, 1));
console.log('médiane', mediane.toFixed(3));
