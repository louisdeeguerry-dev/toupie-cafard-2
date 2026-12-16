// 16/12 (Louis : « si c'est une pièce de toupie qui est trop forte, on change un peu la pièce ») : VALEUR DE CHAQUE PIÈCE en parties
// complètes (tournoi rapide, tous les cœurs). Le joueur testé (il change à chaque partie) porte la pièce, au niveau 3, à la place de
// celle de sa stratégie ; valeur = place sans la pièce − place avec (> 0 : la pièce l'aide). Avec les points fixes, une pièce équilibrée
// vaut à peu près ce que vaut la pièce qu'elle remplace : on regarde surtout les extrêmes.
// Usage : node tests/equilibrage/valeur-pieces.mjs [parties par cœur = 350]  (PIECES=a,b : seulement celles-là) → sorties/valeur-pieces.json
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), SORT = path.join(ICI, 'sorties');
const { PIECES } = await import('../../src/data/pieces.js');
const PAR = +(process.argv[2] || 350), COEURS = Math.max(1, os.cpus().length - 1);
const LISTE = process.env.PIECES ? process.env.PIECES.split(',') : PIECES.filter(p => p.rarete !== 'mythique').map(p => p.id);
function lot(env = {}) {
  return Promise.all(Array.from({ length: COEURS }, (_, i) => new Promise((ok, ko) => {
    const out = path.join(SORT, `piece-${i}.json`);
    const p = spawn(process.execPath, [path.join(ICI, 'tournoi-strategies.mjs'), String(PAR), '3', 'reel'], { env: { ...process.env, ...env, BONUS_J0: '{}', SORTIE_JSON: out }, stdio: 'ignore' });
    p.on('exit', c => (c ? ko(new Error('tournoi ' + c)) : ok(JSON.parse(fs.readFileSync(out, 'utf8')).J0)));
  }))).then(l => l.reduce((a, j) => ({ n: a.n + j.n, places: a.places + j.places }), { n: 0, places: 0 }));
}
const base = await lot(), placeBase = base.places / base.n;
console.log(`sans pièce imposée : place ${placeBase.toFixed(3)} (${base.n} parties)`);
const val = {};
for (const id of LISTE) {
  const r = await lot({ PIECE_J0: id }); val[id] = +(placeBase - r.places / r.n).toFixed(3);
  console.log(`${id.padEnd(24)} ${val[id] >= 0 ? '+' : ''}${val[id].toFixed(3)} place`);
  fs.writeFileSync(path.join(SORT, 'valeur-pieces.json'), JSON.stringify({ placeBase, parPiece: base.n, val }, null, 1));
}
