// Anti-cache : ajoute à chaque module une empreinte de son contenu (?v=…) via la carte d'imports de index.html.
// Ainsi, dès qu'un fichier change, le navigateur télécharge la nouvelle version (plus besoin de vider le cache).
// À lancer avant chaque publication : node outils/versionner.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url)); // fileURLToPath : marche aussi sous Windows (PC de Louis)
const fichiers = [];
const parcourir = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) parcourir(p); else if (p.endsWith('.js')) fichiers.push(p); } };
parcourir(join(racine, 'src'));
parcourir(join(racine, 'vendor', 'jsm'));
// fins de ligne normalisées : même empreinte sous Windows (CRLF) et Linux (LF)
const empreinte = p => createHash('md5').update(readFileSync(p, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const imports = { three: './vendor/three.module.js?v=' + empreinte(join(racine, 'vendor', 'three.module.js')) };
for (const p of fichiers) { const r = './' + relative(racine, p).split(sep).join('/'); imports[r] = r + '?v=' + empreinte(p); }
const carte = `<script type="importmap">${JSON.stringify({ imports })}</script>`;
let html = readFileSync(join(racine, 'index.html'), 'utf8');
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, carte);
// Le numéro affiché au menu = empreinte de TOUS les modules : il change dès qu'un seul fichier change
const globale = createHash('md5').update(Object.values(imports).join('|')).digest('hex').slice(0, 8);
html = html.replace(/<script type="module" src="src\/main\.js[^"]*"><\/script>/, `<script type="module" src="src/main.js?v=${globale}"></script>`);
writeFileSync(join(racine, 'index.html'), html);
console.log(`${fichiers.length + 1} modules versionnés`);
// 17/12 : le journal des prompts (journal.html, lisible sur téléphone) est refait à chaque publication
try { await import('./journal.mjs'); } catch (e) { console.warn('journal.html non refait :', e.message); }
