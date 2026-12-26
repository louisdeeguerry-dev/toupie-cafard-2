// Garde-fou avant d'ouvrir les achats en euros (26/12/2026). Lancement : node outils/achats-pret.mjs
// Échoue (code 1) si PAIEMENT_ACTIF vaut true dans src/paiement.js alors qu'une page légale contient encore « [À COMPLÉTER ».
// Échoue aussi si une page garde <meta name="robots" content="noindex"> (mis tant que les pages sont des brouillons).
// Avec PAIEMENT_ACTIF à false : liste ce qui reste à compléter, sans échouer.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['mentions-legales.html', 'conditions-de-vente.html', 'confidentialite.html'];
const paiement = readFileSync(join(racine, 'src/paiement.js'), 'utf8');
const m = paiement.match(/^export const PAIEMENT_ACTIF\s*=\s*(true|false)\s*;/m);
if (!m) { console.error('✗ PAIEMENT_ACTIF introuvable dans src/paiement.js (attendu : export const PAIEMENT_ACTIF = true|false;)'); process.exit(1); }
const actif = m[1] === 'true';
let reste = 0, caches = 0;
for (const p of PAGES) {
  let texte; try { texte = readFileSync(join(racine, p), 'utf8'); } catch { console.error(`✗ page manquante : ${p}`); process.exit(1); }
  const trous = [...texte.matchAll(/\[À COMPLÉTER : ([^\]]*)\]/g)].map(x => x[1]);
  const autres = (texte.match(/\[À COMPLÉTER/g) || []).length - trous.length;
  reste += trous.length + autres;
  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(texte); if (noindex) caches++;
  console.log(`${trous.length + autres ? '•' : '✓'} ${p} : ${trous.length + autres} à compléter${trous.length ? ` (${[...new Set(trous)].join(' ; ')})` : ''}${noindex ? ' ; noindex encore là' : ''}`);
}
console.log(`PAIEMENT_ACTIF = ${actif}`);
if (actif && caches) { console.error(`✗ PAS PRÊT : ${caches} page(s) encore en noindex alors que PAIEMENT_ACTIF vaut true (retirer la balise une fois la page relue).`); process.exit(1); }
if (actif && reste) { console.error(`✗ PAS PRÊT : ${reste} « [À COMPLÉTER » dans les pages légales alors que PAIEMENT_ACTIF vaut true.`); process.exit(1); }
console.log(actif ? '✓ prêt : pages légales complètes et visibles des moteurs.' : `✓ achats fermés (PAIEMENT_ACTIF = false) ; ${reste} trou(s) à combler avant de les ouvrir.`);
