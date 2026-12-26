// Vérifie que src/tirage-boites.js tire exactement comme demarrerOuverture() (src/ouverture3d.js) : le texte du tirage est comparé caractère par caractère.
// node outils/controle-tirage.mjs
import { readFileSync } from 'node:fs';
const lis = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\r/g, ''), corps = t => { const i = t.indexOf('  const lots = [];\n'); return t.slice(i, t.indexOf('    lots.push(lot);\n  }\n', i)); };
const a = corps(lis('ouverture3d.js')), b = corps(lis('tirage-boites.js')); console.log(a.length > 500 && a === b ? `Identique : les ${a.split('\n').length} lignes du tirage sont les mêmes, caractère pour caractère.` : 'DIFFÉRENT : le tirage du jeu a changé, recopier.'); process.exit(a === b ? 0 : 1);
