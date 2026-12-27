// 27/12 (Louis : « rends tes mesures plus justes et plus puissantes ») : TOUTES les stats d'un coup, en vraie physique, un seul tableau. Rien dans le jeu.
// Usage : node tests/equilibrage/banc.mjs <dossier playwright-core> <dossier de sortie> [--complet] [--reference] [--stats=pouce,elan] [--pages=6] [--vite]
//   (sans --complet) RAPIDE, environ 1 minute sur un PC libre : les stats de --stats à fond, les autres en contrôle, comparées à la référence essai par essai.
//   --complet : stats × 3 niveaux de joueur, paires, montages. En arrière-plan. Relancé dans le même dossier, il reprend les étapes déjà finies.
//   --reference : enregistre le résultat complet dans donnees/banc-reference.json.   --vite : complet avec 4 fois moins d'essais (contrôle du banc).
//   GLOBALES='{"__POINT":{"pouce":3}}' essaie un réglage sans toucher à src/ (lu aussi par les calculs hors navigateur). PRIX='{"arc":1.5}' : un prix.
// Docs : docs/BANC-EQUILIBRE.md
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync, spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createHash } from 'node:crypto';
Object.assign(globalThis, JSON.parse(process.env.GLOBALES || '{}'));
const hasard = g => { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { AMELIO } = await import('../../src/data/boutique.js'), P = await import('../../src/data/pieces.js'), { STATS, statsToupie } = await import('../../src/stats.js'), { grandeursDuel, POIDS_DUEL, SIGMA_DUEL } = await import('../../src/bots.js');
const [PW, OUT] = process.argv.slice(2), opt = Object.fromEntries(process.argv.slice(4).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const ICI = path.dirname(fileURLToPath(import.meta.url)), REF = path.join(ICI, 'donnees/banc-reference.json'), PAGES = Math.min(8, +(opt.pages || 6)), QUART = opt.vite ? 0.25 : 1, nb = n => Math.max(50, Math.ceil(n * QUART / 50) * 50);
fs.mkdirSync(OUT, { recursive: true });
const D = P.DEPART, NIV = Object.fromEntries(Object.values(D).map(p => [p, 1])), EQ = ['poids', 'lames', 'elan', 'endurance', 'equilibre', 'puissance'], DOSES = [5, 10, 20, 30];
const bal = n => Object.fromEntries(EQ.map(k => [k, n / 6])), plus = (...l) => { const r = {}; for (const o of l) for (const [k, v] of Object.entries(o)) r[k] = (r[k] || 0) + v; return r; };
const ARGENT = ['nid', 'prime', 'chance', 'combo'], HORS = ['precision', 'tirelire', 'veine', 'vitalite', 'multi']; // la physique ne voit pas les 4 premières ; multi (+1 toupie par point) écrase tout : mesuré à part, à argent égal
const TOUTES = STATS.map(s => s.id).filter(s => !HORS.includes(s)), COMBAT = TOUTES.filter(s => !ARGENT.includes(s)), NOM = Object.fromEntries(STATS.map(s => [s.id, s.nom]));
// 27/12 (Louis : « il faut tout le temps équilibrer avec des joueurs forts, c'est eux qui vont exploiter les failles du jeu ») : tous les verdicts, prix, paires, montages et pièces se jugent sur REFJ. Les autres niveaux : pour information.
const REFJ = 'fort', AUTRES = ['debutant', 'moyen'];
const NIVEAUX = ['debutant', 'moyen', 'fort'], MS = { debutant: 80, moyen: 50, fort: 30 }, BORDS = [3.9, 5.1];
const Phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989423 * Math.exp(-x * x / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
const inv = p => { p = Math.min(0.995, Math.max(0.005, p)); let a = -5, b = 5; for (let i = 0; i < 45; i++) { const m = (a + b) / 2; Phi(m) < p ? a = m : b = m; } return a; }, dens = z => 0.3989423 * Math.exp(-z * z / 2);
const pct = x => (100 * x).toFixed(0), sig = (x, n = 0) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(n);

const PRIX = process.env.PRIX || '{}';
// ---------- Tâches ----------
const duel = (nom, a, b, niveau, n, plusA = {}) => ({ nom, k: 'd', n, a: { niveau, pts: a, ...plusA }, b: { niveau, pts: b } });
const gob = (nom, etape, pts, niveau, n, plusJ = {}) => ({ nom, k: 'g', etape, n, j: { niveau, pts, ...plusJ } });
const FIN = 20; // fin de partie : étape 10, avec 20 points équilibrés déjà achetés
const moment = (e, pts) => e === 10 ? plus(bal(FIN), pts) : pts;
function seules(niveau, L, { nd, ng, doses = DOSES, moments = [2, 6, 10], dosesG = doses }) {
  const T = [], q = niveau === REFJ ? '' : '@' + niveau;
  for (const e of moments) T.push(gob(`g${e} base 0${q}`, e, moment(e, {}), niveau, 2 * ng));
  for (const s of L) { if (!ARGENT.includes(s)) for (const n of doses) T.push(duel(`d ${s} ${n}${q}`, { [s]: n }, bal(n), niveau, nd)); for (const n of dosesG) for (const e of moments) T.push(gob(`g${e} ${s} ${n}${q}`, e, moment(e, { [s]: n }), niveau, ng)); }
  return T;
}
// Force des points équilibrés, mesurée : une échelle z(n) telle que Φ(z(a) − z(b)) colle au mieux à tous les duels équilibrés mesurés
const PALIERS = [0, 5, 10, 20, 30, 45, 60], DUOS = [[5, 0], [10, 0], [10, 5], [20, 5], [20, 10], [30, 10], [30, 20], [45, 20], [45, 30], [60, 30], [60, 45]];
function echelle(B) { const D = B.map(x => { const [, a, b] = x.nom.split(' '); return [+a, +b, x.moy]; }), z = PALIERS.map(n => n / 15); const cout = () => D.reduce((s, [a, b, p]) => s + (Phi(z[PALIERS.indexOf(a)] - z[PALIERS.indexOf(b)]) - p) ** 2, 0);
  for (let h = 0.4, k = 0; k < 400; k++) { let mieux = false; for (let i = 1; i < z.length; i++) for (const d of [h, -h]) { const c = cout(), v = z[i]; z[i] = Math.max(z[i - 1], Math.min(z[i + 1] ?? 99, v + d)); if (cout() < c - 1e-12) mieux = true; else z[i] = v; } if (!mieux) h /= 2; if (h < 1e-4) break; }
  return { z: PALIERS.map((n, i) => [n, +z[i].toFixed(3)]), duos: D.map(([a, b, p]) => ({ n: a, m: b, mesure: p, echelle: Phi(z[PALIERS.indexOf(a)] - z[PALIERS.indexOf(b)]) })) }; }
// ---------- Lancer la physique ----------
const VERSION = createHash('md5').update(['src/physics.js', 'src/bugs.js', 'src/combat.js', 'src/stats.js', 'src/config.js', 'src/match.js', 'src/data/pieces.js', 'src/data/cafards.js', 'tests/equilibrage/pouce.mjs'].map(x => fs.readFileSync(path.join(ICI, '../..', x))).join()).digest('hex'); // une mesure n'est reprise que si le jeu n'a pas changé
function mesurer(nom, taches, graine) {
  const sortie = path.join(OUT, nom + '.json'), cle = JSON.stringify([VERSION, taches, graine, process.env.GLOBALES || '']);
  const fc = path.join(OUT, nom + '.cle'); if (fs.existsSync(sortie) && fs.existsSync(fc) && fs.readFileSync(fc, 'utf8') === cle) { console.log(`${nom} : déjà mesuré`); return JSON.parse(fs.readFileSync(sortie)); }
  fs.writeFileSync(path.join(OUT, nom + '-taches.json'), JSON.stringify(taches)); const t0 = Date.now(), total = taches.reduce((a, t) => a + t.n, 0);
  const r = spawnSync(process.execPath, [path.join(ICI, 'pouce.mjs'), PW, path.join(OUT, nom + '-taches.json'), sortie, '50', String(Math.min(PAGES, Math.ceil(total / 100)))], { env: { ...process.env, GRAINE: String(graine), LOTS: '1' }, stdio: ['ignore', 'ignore', 'inherit'] });
  if (r.status) throw new Error(nom + ' : la mesure a échoué'); fs.writeFileSync(fc, cle);
  console.log(`${nom} : ${taches.length} cases, ${total} essais, ${((Date.now() - t0) / 1000).toFixed(0)} s`); return JSON.parse(fs.readFileSync(sortie));
}
// ---------- Places en partie entière (passe-places.mjs, tirages fixes) ----------
const enFile = (M, niveau) => { const q = niveau === REFJ ? '' : '@' + niveau, f = path.join(OUT, `places-${niveau}.json`); fs.writeFileSync(f, JSON.stringify(Object.values(M).filter(x => /^(d|g2|g6|g10) /.test(x.nom) && (q ? x.nom.endsWith(q) : !x.nom.includes('@'))).map(x => ({ nom: x.nom.replace(q, ''), moy: x.moy, or: x.or })))); return f; };
const placer = (f, niveau, n, env = {}) => new Promise((ok, non) => { let s = ''; const p = spawn(process.execPath, [path.join(ICI, 'passe-places.mjs'), f, String(n)], { env: { ...process.env, GRAINE: '7', PARFAIT: JSON.stringify({ ms: MS[niveau] }), PRIX, BAL: JSON.stringify(ECH), ...env } });
  p.stdout.on('data', x => s += x); p.stderr.on('data', x => process.stderr.write(x)); p.on('close', c => c ? non(new Error('passe-places')) : ok(Object.fromEntries(s.split('\n').filter(l => l.includes('| place')).map(l => [l.split(' ')[0], +l.match(/place ([\d.]+)/)[1]])))); });
async function enFileDe(L, k, f) { const r = []; let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < L.length) { const j = i++; r[j] = await f(L[j]); } })); return r; }
// Pour chaque stat hors de la bande : le prix (trop forte) ou la force du point (trop faible) qui la ramène au milieu
async function proposer(places, f) {
  const L = Object.entries(places).filter(([, p]) => p < BORDS[0] || p > BORDS[1]).map(([s]) => s), pas = [1.25, 1.5, 2, 2.5, 3.5], T = L.flatMap(s => pas.map(m => [s, m])), dejaPrix = JSON.parse(PRIX);
  const R = await enFileDe(T, Math.min(6, PAGES), ([s, m]) => placer(f, REFJ, 8000, places[s] < BORDS[0] ? { PRIX: JSON.stringify({ ...dejaPrix, [s]: (dejaPrix[s] || 1) * m }) } : { MULT: JSON.stringify({ [s]: m }) }));
  return Object.fromEntries(L.map(s => { const pts = [[1, places[s]], ...T.map(([t, m], i) => t === s && [m, R[i][s]]).filter(Boolean)], fort = places[s] < BORDS[0]; let v = null;
    for (let i = 1; i < pts.length && v == null; i++) { const [a, x] = pts[i - 1], [b, y] = pts[i]; if ((x - 4.5) * (y - 4.5) <= 0 && x !== y) v = a + (b - a) * (4.5 - x) / (y - x); }
    return [s, { quoi: fort ? 'prix' : 'point', mult: v && +v.toFixed(2), au: pts.at(-1)[1] }]; }));
}
// Réglage D'ENSEMBLE : on ne corrige que les verdicts SÛRS (hors de la bande au-delà de la marge, avec les deux échelles de force : mesurée et modèle des bots), tous en même temps,
// juste assez pour rentrer dans la bande. Bornes : prix × 3, point × 2,5. GARDES : réglages que Louis garde tels quels.
const GARDES = {}; // 27/12 : le Second souffle n'y est plus (Louis l'avait gardé parce qu'on le disait équilibré : il est premier chez les forts)
async function ensemble(places, bis, f, marge) {
  const deja = JSON.parse(PRIX), prix = {}, point = {}; for (const [s, x] of Object.entries(places)) { if (GARDES[s]) continue; if (Math.max(x, bis[s]) + marge < BORDS[0]) prix[s] = 1; else if (Math.min(x, bis[s]) - marge > BORDS[1]) point[s] = 1; }
  let p = places; for (let k = 0; k < 20; k++) { const pas = 0.35 / (1 + k / 10);
    for (const s in prix) prix[s] = Math.min(3, Math.max(1, prix[s] * Math.exp(pas * (4.1 - p[s])))); for (const s in point) point[s] = Math.min(2.5, Math.max(1, point[s] * Math.exp(pas * (p[s] - 4.9))));
    p = await placer(f, REFJ, k < 19 ? 6000 : 30000, { PRIX: JSON.stringify({ ...deja, ...Object.fromEntries(Object.entries(prix).map(([s, m]) => [s, (deja[s] || 1) * m])) }), MULT: JSON.stringify(point) }); }
  return { prix, point, places: p, bis };
}
// ---------- Paires ----------
function additif(L, z) { // z[a+b] ≈ effet a + effet b (moindres carrés) : chaque stat est estimée avec toutes ses paires
  const m = Object.fromEntries(L.map(s => [s, 0])); for (let k = 0; k < 200; k++) for (const s of L) { let t = 0, n = 0; for (const [p, v] of Object.entries(z)) { const [a, b] = p.split('+'); if (a === s || b === s) { t += v - m[a === s ? b : a]; n++; } } if (n) m[s] = t / n; } return m; }
const couples = L => L.flatMap((a, i) => L.slice(i + 1).map(b => [a, b]));
function paires() {
  const td = ([a, b], n) => duel(`p ${a}+${b}`, plus(bal(10), { [a]: 10, [b]: 10 }), bal(30), REFJ, n), tg = ([a, b], n) => gob(`pg ${a}+${b}`, 6, { [a]: 10, [b]: 10 }, REFJ, n);
  const tri = mesurer('paires-tri', [...couples(COMBAT).map(c => td(c, nb(300))), ...couples(TOUTES).map(c => tg(c, nb(100)))], 1), res = {};
  for (const [k, pre, L] of [['duel', 'p ', COMBAT], ['gobelins', 'pg ', TOUTES]]) {
    const z = {}; for (const x of tri) if (x.nom.startsWith(pre)) z[x.nom.slice(pre.length)] = k === 'duel' ? inv(x.moy) : Math.log(Math.max(0.01, x.or)); const m = additif(L, z), prev = p => p.split('+').reduce((a, s) => a + m[s], 0);
    const ecart = Object.entries(z).map(([p, v]) => [p, v - prev(p), v]), choix = new Set([...ecart.sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]), ...ecart.sort((a, b) => b[2] - a[2]).slice(0, 8).map(x => x[0])]);
    res[k] = { m, z, prev, choix: [...choix] };
  }
  const fin = mesurer('paires-fines', [...res.duel.choix.map(p => td(p.split('+'), nb(2000))), ...res.gobelins.choix.map(p => tg(p.split('+'), nb(1000)))], 2), F = Object.fromEntries(fin.map(x => [x.nom, x])); // autres tirages : sinon le tri choisit la chance
  const T = []; for (const p of res.duel.choix) { const x = F['p ' + p], q = Phi(res.duel.prev(p)); T.push({ k: 'duel', p, moy: x.moy, prevu: q, exces: x.moy - q, err: 1.96 * Math.hypot(x.err, 0.012) }); }
  const T2 = []; for (const p of res.gobelins.choix) { const x = F['pg ' + p], q = Math.exp(res.gobelins.prev(p)); T2.push({ k: 'gobelins', p, moy: x.or, prevu: q, exces: x.or / q - 1, err: 1.96 * Math.hypot(x.err2 / x.or, 0.03) }); }
  const z = res.duel.z, ec = Object.entries(z).map(([p, v]) => Math.abs(Phi(v) - Phi(res.duel.prev(p)))), bruit = 0.8 * 0.5 / Math.sqrt(nb(300));
  return { duel: T.sort((a, b) => b.exces - a.exces), gobelins: T2.sort((a, b) => b.exces - a.exces), additif: ec.reduce((a, b) => a + b, 0) / ec.length, bruit, effets: res.duel.m };
}
// ---------- Montages : pièces au hasard (bonus = malus), 30 points dans 2 à 4 stats ----------
function montages() {
  const h = hasard(2712), tire = l => l[Math.floor(h() * l.length)], parSlot = Object.fromEntries(Object.entries(D).map(([k, id]) => [k, P.PIECES.filter(p => p.slot === P.PIECE[id].slot && p.id !== id && !P.niveauxPiece(p, 3).multi)])), M = [];
  for (let i = 0; i < nb(400); i++) { const eq = { ...D }; for (const k of Object.keys(D)) if (parSlot[k].length) eq[k] = tire(parSlot[k]).id; const S = new Set(); while (S.size < 2 + Math.floor(h() * 3)) S.add(tire(COMBAT)); M.push({ eq, niv: Object.fromEntries(Object.values(eq).map(p => [p, Object.values(D).includes(p) ? 1 : 3])), pts: Object.fromEntries([...S].map(s => [s, 30 / S.size])) }); }
  const j = m => ({ eq: m.eq, niv: m.niv }), sans = {}, r = mesurer('montages', M.flatMap((m, i) => [duel(`mp ${i}`, m.pts, m.pts, REFJ, 50, j(m)), duel(`mt ${i}`, m.pts, bal(30), REFJ, 50, j(m))]), 3); for (const x of r) sans[x.nom] = x;
  // effet de chaque pièce : moindres carrés amortis sur « avec ses pièces contre les mêmes points sans pièce »
  const eff = {}, cles = [...new Set(M.flatMap(m => Object.values(m.eq)))], y = M.map((_, i) => inv(Math.min(0.98, Math.max(0.02, sans[`mp ${i}`].moy)))); for (const c of cles) eff[c] = 0; const ou = Object.fromEntries(cles.map(c => [c, M.flatMap((m, i) => Object.values(m.eq).includes(c) ? [i] : [])]));
  for (let k = 0; k < 150; k++) for (const c of cles) { let t = 0; for (const i of ou[c]) t += y[i] - Object.values(M[i].eq).reduce((a, p) => a + (p === c ? 0 : eff[p]), 0); eff[c] = t / (ou[c].length + 2); }
  const sd = Math.sqrt(M.reduce((a, m, i) => a + (y[i] - Object.values(m.eq).reduce((b, p) => b + eff[p], 0)) ** 2, 0) / Math.max(1, M.length - cles.length * 0.7)); const ext = cles.filter(c => !Object.values(D).includes(c) && ou[c].length >= 4).sort((a, b) => eff[b] - eff[a]), sus = [...ext.slice(0, 8), ...ext.slice(-8)];
  const demi = [...M.keys()].sort((a, b) => sans[`mt ${b}`].moy - sans[`mt ${a}`].moy).slice(0, 25), moit = mesurer('montages-demi', demi.map(i => duel(`mt ${i}`, M[i].pts, bal(30), REFJ, nb(400), j(M[i]))), 4), top = moit.sort((a, b) => b.moy - a.moy).slice(0, 8).map(x => +x.nom.slice(3));
  const pts = bal(20), fin = mesurer('montages-fin', [...top.map(i => duel(`mt ${i}`, M[i].pts, bal(30), REFJ, nb(1500), j(M[i]))), ...top.map(i => duel(`mn ${i}`, M[i].pts, bal(30), REFJ, nb(1500))), ...sus.map(c => { const k = Object.keys(D).find(k => P.PIECE[D[k]].slot === P.PIECE[c].slot), eq = { ...D, [k]: c }; return duel(`piece ${c}`, pts, pts, REFJ, nb(1500), { eq, niv: { ...NIV, [c]: 3 } }); })], 5), F = Object.fromEntries(fin.map(x => [x.nom, x]));
  return { tops: top.map(i => ({ pts: M[i].pts, eq: M[i].eq, moy: F[`mt ${i}`].moy, sans: F[`mn ${i}`].moy, err: 1.96 * F[`mt ${i}`].err })), pieces: sus.map(c => ({ c, tri: Phi(eff[c]) - 0.5, moy: F[`piece ${c}`].moy, err: 1.96 * F[`piece ${c}`].err })).sort((a, b) => b.moy - a.moy), sd };
}
// ---------- Modèle rapide contre vraie physique ----------
const zm = pts => grandeursDuel(statsToupie(D, pts, NIV)).reduce((a, x, i) => a + x * POIDS_DUEL[i], 0) / (SIGMA_DUEL * Math.SQRT2);
function controle(M) {
  const L = Object.values(M).filter(x => /^d \S+ \d+$/.test(x.nom)).map(x => { const [, s, n] = x.nom.split(' '), q = Phi(zm({ [s]: +n }) - zm(bal(+n))); return { s, n: +n, mesure: x.moy, modele: q, e: Math.abs(x.moy - q) }; });
  const parStat = {}; for (const x of L) (parStat[x.s] ||= []).push(x.e); const e = Object.fromEntries(Object.entries(parStat).map(([s, l]) => [s, l.reduce((a, b) => a + b, 0) / l.length]));
  return { moyen: L.reduce((a, x) => a + x.e, 0) / Math.max(1, L.length), parStat: e };
}
// ---------- Comparaison avec la référence, essai par essai ----------
function comparer(M, ref) {
  const R = []; for (const x of Object.values(M)) { const y = ref.cases[x.nom]; if (!y?.lots || !x.lots) continue; const n = Math.min(x.lots.length, y.lots.length), c = x.k === 'g' ? 1 : 0, d = []; for (let i = 0; i < n; i++) if (x.lots[i] && y.lots[i]) d.push(x.lots[i][c] - y.lots[i][c]); if (d.length < 1) continue;
    const m = d.reduce((a, b) => a + b, 0) / d.length, se = d.length > 1 ? Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / (d.length - 1) / d.length) : Infinity, ech = c ? y.or : 1; R.push({ nom: x.nom, d: m / ech, se: se / ech, change: d.some(v => v !== 0), n: d.length * 50 }); } return R; }

// Argent par rapport à la toupie sans point, essai par essai (mêmes tirages) : [écart, marge à 95 %]
function rapport(x, b) { if (!x || !b) return null; if (!x.lots || !b.lots) return [x.or / b.or - 1, 1.96 * x.err2 / b.or * 1.2]; const n = Math.min(x.lots.length, b.lots.length), d = []; let t = 0; for (let i = 0; i < n; i++) { d.push(x.lots[i][1] - b.lots[i][1]); t += b.lots[i][1]; } const m = d.reduce((a, c) => a + c, 0) / n; return [m * n / t, n > 2 ? 1.96 * Math.sqrt(d.reduce((a, c) => a + (c - m) ** 2, 0) / (n - 1) / n) * n / t : 1.96 * x.err2 / b.or * 1.2]; }
// ---------- Programme ----------
const t0 = Date.now(), lue = fs.existsSync(REF) ? JSON.parse(fs.readFileSync(REF)) : null, ref = lue?.joueur === REFJ ? lue : null, L = opt.stats ? opt.stats.split(',') : [], out = []; const dire = s => { out.push(s); };
if (lue && !ref) console.log('La référence enregistrée a été mesurée avec un autre joueur : elle est ignorée (relancer --complet --reference).');
for (const s of L) if (!TOUTES.includes(s) && !HORS.includes(s)) throw new Error('stat inconnue : ' + s);
const tB = DUOS.map(([a, b]) => duel(`bal ${a} ${b}`, bal(a), bal(b), REFJ, nb(1000)));
// +1 toupie (Multi-lancer) contre le même argent en points équilibrés
const prixCumul = n => { let t = 0; for (let k = 0; k < n; k++) t += AMELIO[EQ[k % 6]].prix(Math.floor(k / 6)); /* 27/12 : le prix de chaque stat, plus celui du Poids pour les six */ return t; }, coutMulti = [1, 2].map(m => Array.from({ length: m }, (_, i) => AMELIO.multi.prix(i)).reduce((a, b) => a + b, 0)), memes = coutMulti.map(c => { let n = 0; while (prixCumul(n + 1) <= c) n++; return n; });
const tM = memes.map((n, i) => duel(`multi ${i + 1} ${n}`, { multi: i + 1 }, bal(n), REFJ, nb(500)));
let T; if (opt.complet) T = [...tB, ...tM, ...seules(REFJ, TOUTES, { nd: nb(800), ng: nb(300) }), ...AUTRES.flatMap(v => seules(v, TOUTES, { nd: nb(300), ng: nb(150) } /* 27/12 : étape 10 aussi, un gain fixe pèse moins quand le gobelin paie plus */))];
else { const vus = L.filter(s => TOUTES.includes(s)); T = [...seules(REFJ, vus, { nd: 250, ng: 100 }), ...seules(REFJ, TOUTES.filter(s => !vus.includes(s)), { nd: 50, ng: 50, doses: [10], moments: [6] }).filter(t => !vus.length || !t.nom.includes(' base '))]; }
let ECH = ref?.echelle?.z; const M = Object.fromEntries(mesurer(opt.complet ? 'stats' : 'rapide', T, 1).map(x => [x.nom, x]));
const ECHELLE = opt.complet ? echelle(Object.values(M).filter(x => x.nom.startsWith('bal '))) : ref?.echelle; ECH = ECHELLE?.z;
if (ref && !opt.complet) { const C = comparer(M, ref), b = C.filter(x => x.change), net = b.filter(x => Math.abs(x.d) > 3 * x.se && Math.abs(x.d) > 0.02 || (x.se === Infinity && Math.abs(x.d) > 0.12)); // comparées aux mêmes essais
  dire(`## Comparaison avec la référence du ${ref.date} (mêmes tirages)`); dire(`Cases identiques à l'essai près : ${C.length - b.length} sur ${C.length}. Écarts nets : ${net.length || 'aucun'}.`);
  if (net.length) { dire('| case | écart | ± 95 % |'); dire('|---|---|---|'); for (const x of net.sort((a, b) => Math.abs(b.d) - Math.abs(a.d))) dire(`| ${x.nom} | ${sig(100 * x.d, 1)} ${x.nom[0] === 'd' ? 'points de duel' : '% d\'argent'} | ${x.se === Infinity ? '?' : (196 * x.se).toFixed(1)} |`); }
  const touchees = new Set(b.map(x => x.nom.split(' ')[1]).filter(s => s !== 'base' && !L.includes(s))); dire(touchees.size ? `**Ce changement touche aussi** : ${[...touchees].map(s => NOM[s] || s).join(', ')} (au moins un essai différent).` : 'Aucune autre stat n\'est touchée.');
}
const complete = { ...(ref && !opt.complet ? ref.cases : {}), ...M }; for (const [k, x] of Object.entries(M)) if (ref && !opt.complet && x.n < (ref.cases[k]?.n || 0) && !L.includes(k.split(' ')[1])) complete[k] = ref.cases[k]; for (const k in complete) complete[k] = { nom: k, ...complete[k] };
const pret = opt.complet || ref, places = {}, fichiers = {}; if (pret) for (const v of opt.complet ? NIVEAUX : [REFJ]) { fichiers[v] = enFile(complete, v); places[v] = await placer(fichiers[v], v, opt.complet ? 30000 : 15000); }
// Marge des places : le même calcul sur chaque moitié des tirages ; l'écart entre les deux moitiés donne l'incertitude
let margePlace = null; if (opt.complet) { const h = await Promise.all([0, 1].map(m => { const f = path.join(OUT, `places-moitie-${m}.json`); fs.writeFileSync(f, JSON.stringify(Object.values(M).filter(x => /^(d|g2|g6|g10) \S+ \d+$/.test(x.nom)).map(x => { const l = x.lots.filter((_, i) => i % 2 === m), moy = c => l.reduce((a, b) => a + b[c], 0) / l.length; return { nom: x.nom, moy: moy(0), or: moy(1) }; }))); return placer(f, REFJ, 20000); })); const e = Object.keys(h[0]).map(s => h[0][s] - h[1][s]); margePlace = 1.96 * Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length) / 2; }
const props = pret ? await proposer(opt.complet || !L.length ? places[REFJ] : Object.fromEntries(L.filter(s => places[REFJ][s] != null).map(s => [s, places[REFJ][s]])), fichiers[REFJ]) : {};
const ENS = opt.complet ? await ensemble(places[REFJ], await placer(fichiers[REFJ], REFJ, 30000, { BAL: '' }), fichiers[REFJ], margePlace) : null;
const K = controle(M);
if (pret) {
  dire(`\n## Toutes les stats (place moyenne en partie entière : milieu 4,5, juste entre ${BORDS.join(' et ').replace(/\./g, ',')} ; plus petit = plus fort)${margePlace ? `. Marge typique d'une place : ± ${margePlace.toFixed(1)}` : ''}`);
  dire('| stat | place du joueur FORT (débutant / moyen, pour information) | duel % à 5 / 10 / 20 / 30 (±) | argent des gobelins à 10 points, début / milieu / fin (±) | verdict | valeur proposée |'); dire('|---|---|---|---|---|---|');
  for (const s of [...Object.keys(places[REFJ])].sort((a, b) => places[REFJ][a] - places[REFJ][b])) { const p = places[REFJ][s], pd = places.debutant?.[s], pm = places.moyen?.[s], cd = DOSES.map(n => complete[`d ${s} ${n}`]), cg = [2, 6, 10].map(e => rapport(complete[`g${e} ${s} 10`], complete[`g${e} base 0`])), pr = props[s];
    const mg = margePlace || ref?.margePlace || 0, v = [p + mg < BORDS[0] ? '**trop forte**' : p < BORDS[0] ? 'limite (plutôt forte)' : p - mg > BORDS[1] ? '**trop faible**' : p > BORDS[1] ? 'limite (plutôt faible)' : 'juste']; const hors = x => x < BORDS[0] ? 'trop forte' : x > BORDS[1] ? 'trop faible' : 'juste'; if (pd != null) for (const [n, x] of [['débutant', pd], ['moyen', pm]]) if (hors(x) !== hors(p) && Math.abs(x - p) > 0.4) v.push(`${hors(x)} pour un joueur ${n}`); if (K.parStat[s] > 0.1) v.push('modèle des bots faux');
    const actuel = pr?.quoi === 'prix' ? 1 : P.POINT[s];
    dire(`| ${NOM[s] || s} | **${p.toFixed(1)}**${pd != null ? ` (${pd.toFixed(1)} / ${pm.toFixed(1)})` : ''} | ${cd[0] ? cd.map(x => pct(x.moy)).join(' / ') + ` (± ${(196 * Math.max(...cd.map(x => x.err))).toFixed(0)})` : '–'} | ${cg[0] ? cg.map(x => x ? sig(100 * x[0]) + ' %' : '–').join(' / ') + ` (± ${(100 * Math.max(...cg.filter(Boolean).map(x => x[1] || 0))).toFixed(0)})` : '–'} | ${v.join(' ; ')} | ${!pr ? '' : pr.mult ? pr.quoi === 'prix' ? `prix × ${pr.mult} (par rapport à aujourd'hui)` : `POINT ${+actuel.toPrecision(3)} → ${+(actuel * pr.mult).toPrecision(3)}` : `${pr.quoi} × 3,5 ne suffit pas (place ${pr.au.toFixed(1)})`} |`); }
}
if (ENS) { dire('\n## Réglage d\'ensemble proposé (verdicts sûrs seulement, corrigés en même temps, juste assez pour rentrer dans la bande)'); dire('| stat | place (autre échelle) | proposé | place prévue |'); dire('|---|---|---|---|'); const rang = Object.keys(places[REFJ]).sort((a, b) => places[REFJ][a] - places[REFJ][b]), hors = x => x < BORDS[0] || x > BORDS[1];
  for (const s of rang) { const m = ENS.prix[s], n = ENS.point[s]; if (!m && !n) continue; const x = ENS.places[s], pire = n && x > places[REFJ][s] - 0.2; dire(`| ${NOM[s]} | ${places[REFJ][s].toFixed(1)} (${ENS.bis[s].toFixed(1)}) | ${pire ? 'aucune valeur : plus de points ne l\'aide pas' : m ? `prix × ${m.toFixed(2)}` : `POINT ${+P.POINT[s].toPrecision(3)} → ${+(P.POINT[s] * n).toPrecision(3)}`}${!pire && (m > 2.95 || n > 2.45) ? ' (butée)' : ''} | ${x.toFixed(1)}${hors(x) ? ' **encore hors de la bande : c\'est la règle qui coince, pas la valeur**' : ''} |`); }
  if (Object.keys(ENS.point).length) dire('\n**Les POINT ci-dessus sont lus sur la courbe des doses : à confirmer par un passage rapide** (`--stats=…` avec `GLOBALES`) avant de les appliquer. Un prix, lui, ne change pas la physique.');
  const doute = rang.filter(s => hors(places[REFJ][s]) && !ENS.prix[s] && !ENS.point[s]); dire(`\nHors de la bande mais **pas sûr** (dans la marge, ou l'autre échelle dit le contraire), ou gardé par Louis : ${doute.map(s => `${NOM[s]} (${places[REFJ][s].toFixed(1)} / ${ENS.bis[s].toFixed(1)}${GARDES[s] ? ', ' + GARDES[s] : ''} → ${ENS.places[s].toFixed(1)} après le réglage)`).join(', ') || 'aucune'}.`); }
dire(`\n## Modèle rapide des bots contre la vraie physique`); dire(`Écart moyen en duel : ${(100 * K.moyen).toFixed(1)} points.${K.moyen > 0.08 ? ' **Trop grand : ne pas conclure avec le modèle des bots.**' : ''} Stats où il se trompe de plus de 10 points : ${Object.entries(K.parStat).filter(([, e]) => e > 0.1).sort((a, b) => b[1] - a[1]).map(([s, e]) => `${NOM[s]} (${(100 * e).toFixed(0)})`).join(', ') || 'aucune'}.`);
if (ECHELLE) { const e = Math.max(...ECHELLE.duos.map(x => Math.abs(x.mesure - x.echelle))); dire(`Force des points équilibrés, mesurée (les places s'en servent, plus le modèle des bots) : ${ECHELLE.duos.map(x => `${x.n} contre ${x.m} : ${pct(x.mesure)} % (échelle ${pct(x.echelle)})`).join(' ; ')}.${e > 0.08 ? ' **Écart de plus de 8 points : lire les places comme un ordre, pas comme un chiffre exact.**' : ` Écart le plus grand : ${(100 * e).toFixed(0)} points.`}`); }
if (opt.complet) dire(`Multi-lancer, à argent égal contre des points équilibrés : ${tM.map(t => `+${t.nom.split(' ')[1]} toupie (${coutMulti[t.nom.split(' ')[1] - 1]} 💰, soit ${t.nom.split(' ')[2]} points) ${pct(M[t.nom].moy)} %`).join(' ; ')}.`);
let PA = null, MO = null; if (opt.complet) { PA = paires();
  dire(`\n## Paires (duel : 10 points équilibrés + 10 + 10 contre 30 équilibrés ; gobelins : étape 6, 10 + 10)`); dire(`Écart moyen à l'addition en duel : ${(100 * PA.additif).toFixed(1)} points, dont ${(100 * PA.bruit).toFixed(1)} de hasard.`);
  dire('| les 10 pires paires en duel | mesuré | prévu par l\'addition | en trop (± 95 %) |'); dire('|---|---|---|---|'); for (const x of PA.duel.slice(0, 10)) dire(`| ${x.p.split('+').map(s => NOM[s]).join(' + ')} | ${pct(x.moy)} % | ${pct(x.prevu)} % | ${sig(100 * x.exces)} (± ${(100 * x.err).toFixed(0)})${x.exces > x.err && x.exces > 0.05 ? ' **nette**' : ''} |`);
  dire('\n| les plus fortes en duel | mesuré |'); dire('|---|---|'); for (const x of [...PA.duel].sort((a, b) => b.moy - a.moy).slice(0, 6)) dire(`| ${x.p.split('+').map(s => NOM[s]).join(' + ')} | ${pct(x.moy)} % |`);
  dire('\n| les 10 pires paires en argent | mesuré | prévu | en trop (± 95 %) |'); dire('|---|---|---|---|'); for (const x of PA.gobelins.slice(0, 10)) dire(`| ${x.p.split('+').map(s => NOM[s]).join(' + ')} | ${x.moy.toFixed(1)} | ${x.prevu.toFixed(1)} | ${sig(100 * x.exces)} % (± ${(100 * x.err).toFixed(0)})${x.exces > x.err && x.exces > 0.08 ? ' **nette**' : ''} |`);
  MO = montages(); dire('\n## Vraies toupies (pièces niveau 3 au hasard, 30 points dans 2 à 4 stats)'); dire('| les 8 montages les plus forts | contre 30 points équilibrés (±) | mêmes points sans pièce |'); dire('|---|---|---|');
  for (const m of MO.tops.sort((a, b) => b.moy - a.moy)) dire(`| ${Object.entries(m.pts).map(([s, n]) => `${NOM[s]} ${n.toFixed(0)}`).join(' + ')} · ${Object.values(m.eq).filter(p => !Object.values(D).includes(p)).map(p => P.PIECE[p].nom).join(', ')} | ${pct(m.moy)} % (± ${(100 * m.err).toFixed(0)}) | ${pct(m.sans)} % |`);
  dire('\n| pièces extrêmes au tri, remesurées seules (20 points équilibrés, avec contre sans) | victoires (±) |'); dire('|---|---|'); for (const x of MO.pieces) dire(`| ${P.PIECE[x.c].nom} | ${pct(x.moy)} % (± ${(100 * x.err).toFixed(0)}) |`);
  if (ref) { const C = comparer(M, ref).filter(x => x.change && Math.abs(x.d) > 3 * x.se && Math.abs(x.d) > 0.02), dp = Object.keys(places[REFJ]).filter(s => ref.places?.[REFJ]?.[s] && Math.abs(places[REFJ][s] - ref.places[REFJ][s]) > 0.25); dire(`\n## Par rapport à la référence du ${ref.date}`); dire(C.length || dp.length ? `Ce changement a déplacé : ${dp.map(s => `${NOM[s]} (place ${ref.places[REFJ][s].toFixed(1)} → ${places[REFJ][s].toFixed(1)})`).join(', ') || 'aucune place'} ; ${C.length} cases nettement différentes.` : 'Rien n\'a bougé.'); }
}
const minutes = ((Date.now() - t0) / 60000).toFixed(1); out.unshift(`# Banc d'équilibrage (${opt.complet ? 'complet' : 'rapide'}, ${minutes} min)${process.env.GLOBALES ? ` · essai ${process.env.GLOBALES}` : ''}`);
fs.writeFileSync(path.join(OUT, 'rapport.md'), out.join('\n') + '\n'); console.log(out.join('\n'));
const resultat = { joueur: REFJ, ensemble: ENS, margePlace, date: new Date().toISOString().slice(0, 10), point: P.POINT, places, props, paires: PA && { duel: PA.duel, gobelins: PA.gobelins, additif: PA.additif, effets: PA.effets }, montages: MO, controle: K, echelle: ECHELLE, cases: Object.fromEntries(Object.values(M).map(x => [x.nom, { k: x.k, n: x.n, moy: x.moy, err: x.err, or: x.or, err2: x.err2, lots: x.lots }])) };
fs.writeFileSync(path.join(OUT, 'resultat.json'), JSON.stringify(resultat)); if (opt.reference) { fs.writeFileSync(REF, JSON.stringify(resultat).replace(/\},"/g, '},\n"') + '\n'); console.log('référence enregistrée'); }
