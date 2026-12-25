// Contrôle (25/12) : chaque morceau de texte des bulles du tutoriel (src/tutoriel.js : souris et toucher, tutoriel actuel et
// ancien __TUTO_SOBRE_AVANT) a sa traduction dans src/data/i18n-en.js. Échoue s'il en manque une.
//   node tests/tuto-anglais.mjs
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DICO = (await import(pathToFileURL(path.join(R, 'src/data/i18n-en.js')).href)).default;
const NUM = /[−+-]?\d+(?:[  \u202f]\d{3})*(?:[.,]\d+)?/g; // comme src/i18n.js
const connu = s => DICO[s] != null || DICO[s.replace(NUM, '{n}')] != null;
const morceaux = new Set(['Passer ▶', 'Tutoriel · 1/12']); // (bouton et compteur de la bulle)
let n = 0;
for (const tactile of [false, true]) for (const sobre of [false, true]) {
  globalThis.window = { matchMedia: () => ({ matches: tactile }) }; globalThis.__TUTO_SOBRE_AVANT = sobre;
  const m = await import(pathToFileURL(path.join(R, 'src/tutoriel.js')).href + `?t=${tactile}&s=${sobre}`);
  for (const t of m._textes()) { n++; for (const p of t.split(/<[^>]+>/)) { const s = p.replace(/\\'/g, "'").trim(); if (s && /[A-Za-zÀ-ÿ]/.test(s)) morceaux.add(s); } }
}
const manque = [...morceaux].filter(s => !connu(s));
for (const s of manque) console.log('MANQUE  ' + JSON.stringify(s));
console.log(`${n} bulles, ${morceaux.size} morceaux de texte, ${manque.length} sans traduction`);
process.exit(manque.length ? 1 : 0);
