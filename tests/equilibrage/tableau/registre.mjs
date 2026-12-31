// registre.mjs : le grand tableau PERMANENT (Louis, 30/12). Mode d'emploi : docs/GRAND-TABLEAU-30-12.md
//   node registre.mjs ajouter <dossier/nom>          verse un résultat de lots.sh (nom-<graine>.json + nom.empreinte.json)
//   node registre.mjs lire [empreinte | tout]        tableau des valeurs du dossier (sans rien : celles de src/ en ce moment)
//   node registre.mjs ajouter-vraies <fichier.json>  totaux par stat des vraies parties (vraies-parties.json, jamais mélangés aux simulations)
//   node registre.mjs empreinte <sortie.json> [racine du jeu]   (lots.sh le fait tout seul, avant ET après la mesure)
// On ne cumule que des parties jouées avec les MÊMES valeurs et le MÊME protocole : sinon une autre série s'ouvre, l'ancienne reste.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), RACINE = path.resolve(ICI, '../../..'), DOSSIER = process.env.REGISTRE || ICI, F = path.join(DOSSIER, 'registre.json'), FV = path.join(DOSSIER, 'vraies-parties.json');
// À CHANGER À LA MAIN (tableau-2…) dès que la façon de jouer du banc change : joueur, achats, tirage des stats, règles de la partie simulée
export const PROTOCOLE = 'tableau-1 : 8 joueurs forts, moitié de l\'argent dans une stat et le reste équilibré, pièces de départ, vraie boutique et vraie physique';
// Valeurs du jeu qui n'agissent PAS dans ce banc. N'en ajouter une qu'après l'avoir vérifié dans pouce.mjs, avec la raison :
// VERSION, DISCORD : textes · ECARTS, FORCE_COUPS : comptés à part · BORD_R, PART_CARRE : terrain rebondissant, le banc joue toujours sur le terrain neutre (choisirTerrain(null))
const HORS_BANC = ['VERSION', 'DISCORD', 'ECARTS', 'FORCE_COUPS', 'BORD_R', 'PART_CARRE'];
const TRANCHES = [[1, 3], [4, 7], [8, 12], [13, 99]], ETAPES = [3, 6, 10];
const lireJson = (f, d) => { if (!fs.existsSync(f)) { if (d !== undefined) return d; throw new Error('fichier absent : ' + f); } return JSON.parse(fs.readFileSync(f, 'utf8')); };
const sceau = (x, n = 12) => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, n), fin = m => { console.error('REFUSÉ : ' + m); process.exit(1); };
const arrondi = v => typeof v === 'number' ? (Number.isFinite(v) ? +v.toPrecision(9) : String(v)) : v;
const trie = v => v === undefined || v === null ? null : typeof v === 'function' ? Array.from({ length: 20 }, (_, i) => { try { return trie(v(i + 1)); } catch { return null; } }) : Array.isArray(v) ? v.map(trie) : typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, trie(v[k])])) : arrondi(v);
const git = (r, ...a) => { try { return execFileSync('git', ['-C', r, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };

// Toutes les valeurs dont dépend le tableau, LUES dans le jeu. Le budget des pièces agit par les pièces jouées : ici celles de départ.
export async function reglages(racine = RACINE) {
  Object.assign(globalThis, JSON.parse(process.env.GLOBALES || '{}'));
  const I = f => import(pathToFileURL(path.join(racine, f)).href), C = await I('src/config.js'), P = await I('src/data/pieces.js'), S = await I('src/stats.js'), B = await I('src/data/boutique.js');
  const L = S.STATS.filter(s => !s.piece && B.AMELIO[s.id] && s.id !== 'multi').map(s => s.id).sort(), par = f => Object.fromEntries(L.map(s => [s, trie(f(s))]));
  const config = trie(Object.fromEntries(Object.entries(C).filter(([k, v]) => typeof v !== 'function' && !HORS_BANC.includes(k)))), calcul = pts => { const v = S.calculer(pts); if (v.pouces === 1) delete v.pouces; return v; }, base = calcul({}); // 1 geste par lancer : la règle de toujours, écrite dans les stats depuis le 30/12
  return { // compte pour l'empreinte
    compte: { POINT: par(s => P.POINT[s]), PRIX_PROPRE: par(s => P.prixPropre(s)), prixAchat: par(s => [0, 1, 2, 5, 10, 20].map(n => B.AMELIO[s].prix(n))), ECARTS: trie(C.ECARTS), FORCE_COUPS: C.FORCE_COUPS, ...(B.STATS_DEMI?.().size ? { DEMI_ACHATS: [...B.STATS_DEMI()].sort() } : {}) /* 31/12 : une série avec demi-achats ne se cumule pas avec les anciennes */,
      piecesJouees: trie(Object.fromEntries(Object.values(P.DEPART).map(p => [p, P.niveauxPiece(P.PIECE[p], 1)]))), depart: trie(base),
      effets: par(s => [3, 12].map(n => { const v = calcul({ [s]: n }); return Object.fromEntries(Object.keys(v).filter(k => typeof v[k] === 'number' && v[k] !== base[k]).map(k => [k, v[k]])); })), config, remplacer: process.env.REMPLACER || '' },
    info: { budgetPieces: trie(P.REGLAGE_30_12?.pieces ?? {}) } }; // écrit pour mémoire
}
async function empreinte(racine = RACINE) {
  const r = await reglages(racine), code = ['src/physics.js', 'src/combat.js', 'src/bugs.js', 'tests/equilibrage/pouce.mjs', 'tests/equilibrage/joueurs-forts.mjs', 'tests/equilibrage/tableau/taches-tableau.mjs'].map(f => path.join(racine, f)).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8').replace(/\r/g, '')).join('\n');
  return { empreinte: sceau([PROTOCOLE, r.compte]), protocole: PROTOCOLE, date: new Date().toISOString().slice(0, 10), commit: process.env.COMMIT || git(racine, 'rev-parse', '--short', 'HEAD') + (!process.env.COMMIT && git(racine, 'status', '--porcelain', '--', 'src') ? '+' : ''), code: sceau(code, 8), globales: process.env.GLOBALES || '{}', reglages: r.compte, info: r.info };
}
const plat = (o, p = '', r = {}) => { for (const [k, v] of Object.entries(o || {})) v && typeof v === 'object' ? plat(v, p + k + '.', r) : r[p + k] = v; return r; };
function differences(a, b) { const x = plat(a), y = plat(b); return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => x[k] !== y[k]).map(k => k + ' ' + (x[k] ?? '—') + ' → ' + (y[k] ?? '—')); }
const vide = () => ({ n: 0, place: 0, place2: 0, premier: 0, duels: TRANCHES.map(() => [0, 0]), argent: ETAPES.map(() => [0, 0]) }); // duels : [gagnés, joués] ; argent : [somme, joueurs]
function sommer(S, parties) {
  for (const g of parties) { for (const p of g) { const s = S[p.s] ??= vide(); s.n++; s.place += p.place; s.place2 += p.place ** 2; s.premier += +(p.place === 1); ETAPES.forEach((e, i) => { const o = p.orE[e - 1]; if (o != null) { s.argent[i][0] += o; s.argent[i][1]++; } }); }
    for (const [e, a, b, x] of g[0].rec) { const k = TRANCHES.findIndex(q => e >= q[0] && e <= q[1]); S[a].duels[k][0] += x; S[a].duels[k][1]++; S[b].duels[k][0] += 1 - x; S[b].duels[k][1]++; } }
}
function controle(parties, stats, f) { // un fichier abîmé ou d'un autre protocole n'entre pas
  if (!parties.length) fin(f + ' : aucune partie');
  for (const g of parties) if (g.length !== 8 || Math.abs(g.reduce((t, p) => t + p.place, 0) - 36) > 1e-6 || new Set(g.map(p => p.s)).size !== 8 || g.some(p => !(p.s in stats) || !Array.isArray(p.orE)) || !Array.isArray(g[0].rec)) fin(f + ' : ce n\'est pas une partie du protocole (8 stats différentes, places dont la somme fait 36)');
}
const ecrire = R => { // une ligne par lot et par stat : petit, et lisible dans git
  const l = (o, m) => Object.entries(o).map(([k, v]) => m + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
  const t = '{ "version": 1, "series": {\n' + Object.entries(R.series).map(([k, s]) => JSON.stringify(k) + ': { "protocole": ' + JSON.stringify(s.protocole) + ', "note": ' + JSON.stringify(s.note || '') + ',\n "lots": [\n' + s.lots.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n ],\n "sommes": {\n' + l(s.sommes, '  ') + '\n },\n "reglages": {\n' + l(s.reglages, '  ') + '\n },\n "info": ' + JSON.stringify(s.info) + ' }').join(',\n') + '\n} }\n';
  JSON.parse(t); fs.writeFileSync(F + '.tmp', t); fs.renameSync(F + '.tmp', F);
};
function ajouter(base) {
  base = base.replace(/\.json$/, ''); const d = path.dirname(base), nom = path.basename(base), E = lireJson(base + '.empreinte.json', null); if (!E) fin('pas de ' + nom + '.empreinte.json : réglages non prouvés, ces parties ne sont pas versées');
  if (E.empreinte !== sceau([E.protocole, E.reglages])) fin('empreinte et réglages ne vont pas ensemble'); if (E.change) fin('le jeu a été modifié PENDANT la mesure'); if (E.protocole !== PROTOCOLE) fin('autre protocole : ' + E.protocole);
  const lots = fs.readdirSync(d).map(f => [f, f.startsWith(nom + '-') && /^(\d+)\.json$/.exec(f.slice(nom.length + 1))]).filter(x => x[1]).map(([f, m]) => [f, +m[1]]).sort((a, b) => a[1] - b[1]); if (!lots.length) fin('aucun fichier ' + nom + '-<graine>.json');
  const R = lireJson(F, { version: 1, series: {} }), neuve = !R.series[E.empreinte], S = R.series[E.empreinte] ?? { protocole: E.protocole, note: E.note || '', lots: [], sommes: {}, reglages: E.reglages, info: E.info }; let ok = 0, non = 0;
  for (const [f, graine] of lots) {
    const parties = lireJson(path.join(d, f)).flatMap(r => r.parties); controle(parties, E.reglages.POINT, f); const h = parties.map(g => sceau(g, 8)), deja = new Set(S.lots.flatMap(x => x.h));
    const pourquoi = S.lots.some(x => x.graine === graine) ? 'graine ' + graine + ' déjà versée dans cette série' : new Set(h).size < h.length || h.some(x => deja.has(x)) ? 'parties identiques à des parties déjà versées' : '';
    if (pourquoi) { console.log('REFUSÉ ' + f + ' : ' + pourquoi); non++; continue; }
    sommer(S.sommes, parties); S.lots.push({ graine, parties: parties.length, date: E.date, commit: E.commit, code: E.code, h }); ok += parties.length;
  }
  if (ok) { if (neuve) { const avant = Object.values(R.series).at(-1); console.log('NOUVELLE SÉRIE ' + E.empreinte + (avant ? ' ; change par rapport à la précédente : ' + differences(avant.reglages, E.reglages).slice(0, 12).join(' ; ') : '')); } R.series[E.empreinte] = S; for (const s of Object.values(S.sommes)) for (const x of [...s.duels, ...s.argent]) x[0] = +x[0].toFixed(3); ecrire(R); }
  console.log(ok + ' parties versées, série ' + E.empreinte + ' : ' + S.lots.reduce((t, x) => t + x.parties, 0) + ' parties' + (non ? ' ; ' + non + ' lot(s) refusé(s)' : '')); if (non) process.exitCode = 1;
}
export function tableau(S) {
  const A = Object.entries(S.sommes).map(([k, s]) => { const pl = s.place / s.n, et = Math.sqrt(Math.max(0, s.place2 / s.n - pl * pl)); return { k, n: s.n, pl, et, er: 1.96 * et / Math.sqrt(s.n), un: s.premier / s.n, w: s.duels.map(([g, n]) => n ? g / n : NaN), o: s.argent.map(([t, n]) => n ? t / n : NaN) }; }).sort((a, b) => a.pl - b.pl), moy = f => A.reduce((t, a) => t + f(a), 0) / A.length;
  const parties = S.lots.reduce((t, x) => t + x.parties, 0), marge = moy(a => a.er), pour = m => Math.ceil(moy(a => (1.96 * a.et / m) ** 2) * A.length / 8); return { A, parties, marge, pour, or: ETAPES.map((_, i) => { const v = A.map(a => a.o[i]).filter(x => !isNaN(x)); return v.reduce((t, x) => t + x, 0) / v.length; }) };
}
function afficher(k, S) {
  const { A, parties, marge, pour, or } = tableau(S), p = v => isNaN(v) ? '   -' : (100 * v).toFixed(0).padStart(4);
  console.log('Série ' + k + ' : ' + parties + ' parties, graines ' + S.lots.map(x => x.graine).join(' ') + (S.note ? '\n' + S.note : '') + '\n' + S.protocole + (new Set(S.lots.map(x => x.code)).size > 1 ? '\nATTENTION : le code du banc ou de la physique a changé entre deux lots (valeurs identiques)' : ''));
  console.log('stat           place  ±     1er%  duels é1-3 4-7 8-12 13+   argent é3/é6/é10 (100 = moyenne)  joueurs'); for (const a of A) console.log(a.k.padEnd(14), a.pl.toFixed(2), a.er.toFixed(2), p(a.un), '      ', a.w.map(p).join(''), '     ', a.o.map((x, i) => p(x / or[i])).join(' '), '                  ', a.n);
  console.log('Marge moyenne ± ' + marge.toFixed(2) + ' par stat ; entre deux stats, ± ' + (marge * Math.SQRT2).toFixed(2) + ' : on ne conclut pas sur un écart plus petit.'); for (const m of [0.5, 0.3]) console.log('Pour ± ' + String(m).replace('.', ',') + ' : ' + pour(m) + ' parties en tout, soit ' + Math.max(0, pour(m) - parties) + ' de plus');
}
async function lire(k) {
  const R = lireJson(F, { series: {} });
  if (k === 'tout') { for (const [e, S] of Object.entries(R.series)) { const t = tableau(S); console.log(e, String(t.parties).padStart(5) + ' parties, ± ' + t.marge.toFixed(2), S.lots[0].date, S.note || ''); } return; }
  const E = k ? null : await empreinte(), S = R.series[k || E.empreinte]; if (S) afficher(k || E.empreinte, S); else if (k) fin('série inconnue : ' + k);
  else { console.log('AUCUNE partie avec les valeurs actuelles (' + E.empreinte + ') : lancer lots.sh.'); for (const [e, x] of Object.entries(R.series)) { const d = differences(x.reglages, E.reglages); console.log('  ' + e + ' (' + (x.note || x.lots[0].date) + ') diffère par ' + d.length + ' valeur(s) : ' + d.slice(0, 6).join(' ; ')); } }
  const V = lireJson(FV, { releves: [] }).releves; if (V.length) { console.log('\nVRAIES PARTIES (à part)'); for (const r of V) { console.log(r.periode, r.version); for (const [s, x] of Object.entries(r.stats).sort((a, b) => a[1].sommePlaces / a[1].parties - b[1].sommePlaces / b[1].parties)) console.log('  ' + s.padEnd(14), (x.sommePlaces / x.parties).toFixed(2), x.parties + ' parties'); } }
}
async function vraies(f) { // liste blanche : tout autre champ (pseudo, identifiant, date précise…) est refusé
  const N = ['parties', 'sommePlaces', 'duelsGagnes', 'duelsJoues', 'sommeArgent'], r = lireJson(f), L = Object.keys((await reglages()).compte.POINT), V = lireJson(FV); const trop = Object.keys(r).filter(k => !['periode', 'version', 'stats'].includes(k)); if (trop.length) fin('champ interdit : ' + trop.join(', '));
  if (!/^\d{4}-\d{2}$/.test(r.periode)) fin('periode attendue : AAAA-MM'); if (!/^[\w.-]{1,20}$/.test(r.version)) fin('version attendue : numéro ou commit'); for (const [s, x] of Object.entries(r.stats || fin('stats absentes'))) { if (!L.includes(s)) fin('stat inconnue : ' + s); if (!(x.parties > 0) || !(x.sommePlaces > 0)) fin(s + ' : parties et sommePlaces obligatoires'); for (const [k, v] of Object.entries(x)) if (!N.includes(k) || typeof v !== 'number' || !Number.isFinite(v)) fin(s + '.' + k + ' : seuls des totaux sont acceptés (' + N.join(', ') + ')'); }
  if (V.releves.some(x => x.periode === r.periode && x.version === r.version)) fin('relevé déjà versé pour ' + r.periode + ' ' + r.version); V.releves.push(r); fs.writeFileSync(FV, JSON.stringify(V, null, 1) + '\n'); console.log('relevé versé : ' + r.periode + ' ' + r.version);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , geste, a, b] = process.argv;
  if (geste === 'ajouter' && a) ajouter(a); else if (geste === 'lire') await lire(a); else if (geste === 'ajouter-vraies' && a) await vraies(a);
  else if (geste === 'empreinte' && a) { const E = await empreinte(b), avant = lireJson(a, null); if (process.env.NOTE) E.note = process.env.NOTE; if (process.env.DATE) E.date = process.env.DATE; if (process.env.APRES && avant) { if (avant.empreinte !== E.empreinte || avant.code !== E.code) { avant.change = true; fs.writeFileSync(a, JSON.stringify(avant)); console.log('ATTENTION : jeu modifié pendant la mesure'); } } else fs.writeFileSync(a, JSON.stringify(E)); console.log('empreinte ' + E.empreinte); }
  else { console.log('Usage : ajouter <dossier/nom> · lire [empreinte|tout] · ajouter-vraies <fichier> · empreinte <sortie> [racine]'); process.exitCode = 1; }
}
