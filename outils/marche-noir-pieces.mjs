// Liste des pièces du marché noir (27/12/2026) : la table marche_pieces de docs/supabase/marche-noir.sql doit suivre
// src/data/pieces.js (toutes les pièces, sauf les pièces de départ et les mythiques, avec leur nom, leur rareté et leur niveau max).
//   node outils/marche-noir-pieces.mjs           → contrôle : échoue (code 1) si le SQL et le jeu diffèrent
//   node outils/marche-noir-pieces.mjs --ecrire  → réécrit la liste du SQL depuis le jeu (puis réinstaller le SQL)
// Le serveur ne voit QUE sa table : après un changement de pièces dans le jeu, régénérer, réinstaller marche-noir.sql.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const fichier = join(racine, 'docs', 'supabase', 'marche-noir.sql');
const { PIECES, estDepart, nivMaxPiece } = await import(pathToFileURL(join(racine, 'src', 'data', 'pieces.js')).href);
const { default: EN } = await import(pathToFileURL(join(racine, 'src', 'data', 'i18n-en.js')).href); // nom anglais = la traduction du jeu
const RARETES = ['commune', 'rare', 'epique', 'legendaire'];

export const piecesDuJeu = () => PIECES.filter(p => !estDepart(p.id) && RARETES.includes(p.rarete))
  .map(p => ({ id: p.id, nom: p.nom, nomEn: EN[p.nom] || p.nom, rarete: p.rarete, niveauMax: nivMaxPiece(p) })).sort((a, b) => a.id < b.id ? -1 : 1);
const DEBUT = '-- PIECES DEBUT (ne pas modifier à la main)\n', FIN = '-- PIECES FIN';
const q = s => `'${String(s).replace(/'/g, "''")}'`; // texte SQL : apostrophe doublée
const bloc = l => `${DEBUT}insert into marche_liste (id, nom, nom_en, rarete, niveau_max) values\n${l.map(p => `  (${q(p.id)}, ${q(p.nom)}, ${q(p.nomEn)}, ${q(p.rarete)}, ${p.niveauMax})`).join(',\n')}\n;\n`;
export function piecesDuSql(sql) {
  const a = sql.indexOf(DEBUT), b = sql.indexOf(FIN);
  if (a < 0 || b < a) throw new Error('repères PIECES DEBUT / FIN absents de marche-noir.sql');
  return [...sql.slice(a, b).matchAll(/\('([^']+)', '((?:[^']|'')+)', '((?:[^']|'')+)', '([^']+)', (\d+)\)/g)].map(m => ({ id: m[1], nom: m[2].replace(/''/g, "'"), nomEn: m[3].replace(/''/g, "'"), rarete: m[4], niveauMax: +m[5] }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const sql = readFileSync(fichier, 'utf8').replace(/\r\n/g, '\n'), jeu = piecesDuJeu();
  if (jeu.some(p => !/^[a-z0-9-]+$/.test(p.id) || !p.nom || p.nom.length > 80 || p.nomEn.length > 80)) { console.error('Identifiant ou nom de pièce inattendu'); process.exit(1); }
  if (process.argv.includes('--ecrire')) {
    const a = sql.indexOf(DEBUT), b = sql.indexOf(FIN);
    if (a < 0 || b < a) { console.error('repères absents'); process.exit(1); }
    writeFileSync(fichier, sql.slice(0, a) + bloc(jeu) + sql.slice(b));
    console.log(`marche-noir.sql : ${jeu.length} pièces écrites`);
  } else {
    const s = piecesDuSql(sql), cle = p => `${p.id}|${p.nom}|${p.nomEn}|${p.rarete}|${p.niveauMax}`;
    const A = new Set(jeu.map(cle)), B = new Set(s.map(cle));
    const manquent = [...A].filter(x => !B.has(x)), enTrop = [...B].filter(x => !A.has(x));
    const n = RARETES.map(r => `${r} ${jeu.filter(p => p.rarete === r).length}`).join(', ');
    if (manquent.length || enTrop.length) {
      console.error(`ÉCHEC : la liste du serveur diffère du jeu.\n  manquent dans le SQL : ${manquent.join(', ') || '—'}\n  en trop dans le SQL : ${enTrop.join(', ') || '—'}`);
      console.error('  → node outils/marche-noir-pieces.mjs --ecrire, puis réinstaller marche-noir.sql');
      process.exit(1);
    }
    const sansEn = jeu.filter(p => !EN[p.nom]).map(p => p.id);
    if (sansEn.length) console.log(`  (nom anglais absent de i18n-en.js, nom français gardé : ${sansEn.join(', ')})`);
    console.log(`OK : ${jeu.length} pièces identiques dans le jeu et le SQL (${n})`);
  }
}
