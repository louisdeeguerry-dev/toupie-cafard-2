// Garde-fou avant d'ouvrir les achats en euros (26/12/2026). Lancement : node outils/achats-pret.mjs [dossier du site préparé]
// Sans dossier : contrôle les pages du dépôt (qui gardent leurs trous). Avec un dossier : contrôle les pages remplies de ce dossier
// (faites par outils/pages-legales.mjs), c'est-à-dire celles qui seront publiées.
// Échoue (code 1) si VENTE_OUVERTE vaut true dans src/paiement.js alors qu'une page contrôlée contient encore « [À COMPLÉTER »
// ou garde <meta name="robots" content="noindex">. Avec VENTE_OUVERTE à false : liste ce qui reste, sans échouer.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['mentions-legales.html', 'conditions-de-vente.html', 'confidentialite.html'];
const dossier = process.argv[2] ? resolve(process.argv[2]) : racine;
console.log(`Pages contrôlées : ${dossier === racine ? 'celles du dépôt (brouillons)' : dossier}`);
const paiement = readFileSync(join(racine, 'src/paiement.js'), 'utf8');
const m = paiement.match(/^export const VENTE_OUVERTE\s*=\s*(true|false)\s*;/m);
if (!m) { console.error('✗ VENTE_OUVERTE introuvable dans src/paiement.js (attendu : export const VENTE_OUVERTE = true|false;)'); process.exit(1); }
const actif = m[1] === 'true';
let reste = 0, caches = 0;
for (const p of PAGES) {
  let texte; try { texte = readFileSync(join(dossier, p), 'utf8'); } catch { console.error(`✗ page manquante : ${p}`); process.exit(1); }
  const trous = [...texte.matchAll(/\[À COMPLÉTER : ([^\]]*)\]/g)].map(x => x[1]);
  const autres = (texte.match(/\[À COMPLÉTER/g) || []).length - trous.length;
  reste += trous.length + autres;
  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(texte); if (noindex) caches++;
  console.log(`${trous.length + autres ? '•' : '✓'} ${p} : ${trous.length + autres} à compléter${trous.length ? ` (${[...new Set(trous)].join(' ; ')})` : ''}${noindex ? ' ; noindex encore là' : ''}`);
}
console.log(`VENTE_OUVERTE = ${actif}`);
if (actif && caches) { console.error(`✗ PAS PRÊT : ${caches} page(s) encore en noindex alors que VENTE_OUVERTE vaut true (retirer la balise une fois la page relue).`); process.exit(1); }
if (actif && reste) { console.error(`✗ PAS PRÊT : ${reste} « [À COMPLÉTER » dans les pages légales alors que VENTE_OUVERTE vaut true.`); process.exit(1); }
console.log(actif ? '✓ prêt : pages légales complètes et visibles des moteurs.' : `✓ achats fermés (VENTE_OUVERTE = false) ; ${reste} trou(s) à combler avant de les ouvrir.`);
