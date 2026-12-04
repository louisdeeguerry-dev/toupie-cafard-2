// Écrit les courbes de valeur mesurées (courbes-stats.py) dans src/data/pieces.js (VALEUR_STATS).
// Une stat dont la valeur mesurée est nulle ou négative (bruit, ou stat que le robot exploite mal) reçoit un plancher.
import fs from 'fs';
const c = JSON.parse(fs.readFileSync(process.argv[2]));
const f = new URL('../../src/data/pieces.js', import.meta.url), src = fs.readFileSync(f, 'utf8');
const txt = '{ ' + Object.entries(c).map(([s, v]) => `${s}: { A: ${Math.max(0.01, v.A)}${v.B != null ? `, B: ${Math.max(0.01, v.B)}` : ''} }`).join(', ') + ' }';
if (!/^export const VALEUR_STATS = [^;]*;/m.test(src)) throw new Error('VALEUR_STATS introuvable');
fs.writeFileSync(f, src.replace(/^export const VALEUR_STATS = [^;]*;/m, `export const VALEUR_STATS = ${txt};`));
console.log('VALEUR_STATS écrit :', txt);
