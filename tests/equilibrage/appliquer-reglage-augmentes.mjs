// 16/12 : reporte dans src/data/augmentes.js les forces k trouvées par reglage-augmentes.mjs (sorties/reglage-augmentes.json) :
// valeurs ARRONDIES (argent au 5, points au 0,5, multiplicateurs au 0,05) et nombres des descriptions mis à jour.
// Liste ce qui n'a pas pu être fait automatiquement (à faire à la main).  Usage : node tests/equilibrage/appliquer-reglage-augmentes.mjs [seuil = 0.06]
import fs from 'node:fs';
import { echelle } from './reglage-augmentes-echelle.mjs';
const { AUGMENTES } = await import('../../src/data/augmentes.js');
const { k } = JSON.parse(fs.readFileSync(new URL('./sorties/reglage-augmentes.json', import.meta.url), 'utf8'));
const SEUIL = +(process.argv[2] || 0.06), F = new URL('../../src/data/augmentes.js', import.meta.url);
let src = fs.readFileSync(F, 'utf8'); const crlf = src.includes('\r\n'); src = src.replace(/\r\n/g, '\n');
const fr = x => String(+x.toFixed(2)).replace('.', ',');
function arrondi(cle, v, ancien) {
  if (typeof v !== 'number' || v === ancien) return v;
  if (['cafards', 'pvInfliges', 'revanche', 'prix', 'pvRecus', 'mult', 'vampire', 'polissage', 'double'].includes(cle)) return Math.round(v * 20) / 20;
  if (Math.abs(ancien) >= 20) return Math.round(v / 5) * 5;
  if (Number.isInteger(ancien) && Math.abs(ancien) >= 3) return Math.round(v);
  return Math.round(v * 2) / 2 || 0.5;
}
const parcourir = (n, a, cle, chg) => (typeof n === 'number' ? (() => { const r = arrondi(cle, n, a); if (r !== a) chg.push([cle, a, r]); return r; })()
  : n && typeof n === 'object' && !Array.isArray(n) ? Object.fromEntries(Object.entries(n).map(([c, v]) => [c, parcourir(v, a[c], c, chg)])) : n);
const fmt = (cle, v) => (['prix', 'pvRecus', 'mult'].includes(cle) && v < 1 ? [String(Math.round((1 - v) * 100)) + ' %'] : ['pvInfliges', 'revanche'].includes(cle) && v < 2.5 ? [String(Math.round((v - 1) * 100)) + ' %', fr(v)] : [fr(v), String(v)]);
const aMain = [], faits = [];
for (const a of AUGMENTES) {
  if (!k[a.id] || Math.abs(k[a.id] - 1) < SEUIL) continue;
  const kk = Math.min(2, Math.max(0.5, k[a.id])); // plafonné : au-delà, l'augmente ne répond pas au réglage (à revoir à la main)
  const chg = [], fx = parcourir(echelle(a.fx, kk), a.fx, '', chg);
  if (!chg.length) continue;
  // ligne de l'augmente dans le fichier
  const re = new RegExp(`  A\\('${a.tier}', '${a.id}',[^\\n]*`), m = src.match(re);
  if (!m) { aMain.push(a.id + ' (ligne introuvable)'); continue; }
  let ligne = m[0], desc = a.desc, ok = true;
  const lit = o => JSON.stringify(o).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,/g, ', ').replace(/\{/g, '{ ').replace(/\}/g, ' }');
  // nombres de la description : chaque ancien nombre (tel qu'affiché) devient le nouveau, partout (refusé si un même ancien nombre devient deux nouveaux)
  const nombre = (cle, v) => (['prix', 'pvRecus', 'mult'].includes(cle) && v < 1 ? fr((1 - v) * 100) : ['pvInfliges', 'revanche'].includes(cle) && v < 2.5 ? fr((v - 1) * 100) : fr(v));
  const map = new Map();
  for (const [cle, av, ap] of chg) { const o = nombre(cle, av), n = nombre(cle, ap); if (map.has(o) && map.get(o) !== n) ok = false; map.set(o, n); }
  for (const [o, n] of map) { const re = new RegExp('(?<![\\d,])' + o.replace(',', ',') + '(?![\\d]|,\\d)', 'g'); if (!re.test(desc)) ok = false; desc = desc.replace(re, n); }
  if (!ok) { aMain.push(`${a.id} : ${chg.map(c => c.join(' ')).join(', ')}`); continue; }
  const descEchap = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  if (!ligne.includes(descEchap(a.desc))) { aMain.push(a.id + ' (description introuvable)'); continue; }
  // remplace le fx (2e objet de la ligne, après les tags) par le nouveau, et la description
  const debutFx = ligne.indexOf('], {') + 3; let p = 0, fin = debutFx;
  for (; fin < ligne.length; fin++) { if (ligne[fin] === '{') p++; if (ligne[fin] === '}' && --p === 0) break; }
  const nouvelle = ligne.slice(0, debutFx) + lit(fx) + ligne.slice(fin + 1).replace(descEchap(a.desc), descEchap(desc));
  src = src.replace(ligne, nouvelle.replace(/(\)\s*,)(\s*(?:\/\/.*)?)$/, `$1 // 16/12 réglage auto ×${Math.min(2, Math.max(0.5, k[a.id])).toFixed(2)}$2`));
  faits.push(`${a.id} ×${Math.min(2, Math.max(0.5, k[a.id])).toFixed(2)} : ${chg.map(([c, x, y]) => `${c} ${fr(x)}→${fr(y)}`).join(', ')}`);
}
fs.writeFileSync(F, crlf ? src.replace(/\n/g, '\r\n') : src);
console.log('appliqué :\n  ' + faits.join('\n  ') + '\nà faire à la main :\n  ' + (aMain.join('\n  ') || '—'));
