// 29/12 (Louis : au contact de deux toupies adverses, le calcul d'un choc élastique) : tests en vraie physique (src/physics.js), Chrome sans fenêtre, réseau bloqué.
// 1. conservation sur la ligne des centres ; 2. repères face à face ; 3. duels entiers (pas de NaN, ni collées, ni hors de l'arène) ; 4. même tirage = même duel sur deux
// pages, et l'invité voit les positions de l'hôte (vrais messages) ; 5. __CHOCS_AVANT_29_12 = mêmes duels que 433bd59, au bit près ; 6. aide en anglais.
// Lancer : node tests/chocs-elastiques.mjs <dossier de playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(path.join(process.argv[2], 'package.json'))('playwright-core'), R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
let ko = 0; const ok = (n, c, d = '') => { if (!c) ko++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${n}${d === '' ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d))}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page({ G = {}, base = false, langue = 'fr' } = {}) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort(); const p = decodeURIComponent(u.pathname);
    if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: T['.js'], body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    const f = path.join(R, p.endsWith('/') ? p + 'index.html' : p); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    let c = fs.readFileSync(f); if (base && p === '/src/physics.js') c = execFileSync('git', ['show', '433bd59:src/physics.js'], { cwd: R, maxBuffer: 1e8 });
    if (/^\/(vendor\/three\.module|src\/(fx|decorTerrains|ambiance3d|audio|pouvoirsFx))\.js$/.test(p)) c = c.toString().replaceAll('Math.random()', 'globalThis.__alea()'); // effets visuels : hors des tirages fixes
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: c }); });
  await ctx.addInitScript(({ G, langue }) => { const h = Math.random; globalThis.__alea = () => h(); Object.assign(globalThis, G); localStorage.setItem('tc2-langue', langue);
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 12 })); }, { G, langue });
  const pg = await ctx.newPage(); pg.err = []; pg.on('pageerror', e => pg.err.push(e.message)); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 90000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await pg.waitForTimeout(1500);
  await pg.evaluate(() => { __tc2.acceleration = 0; const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports; window.I = f => import(new URL(im[f] || f, location.origin + '/').href); });
  return pg;
}
const contacts = pg => pg.evaluate(async () => {
  const ph = await I('./src/physics.js'), cfg = await I('./src/config.js'), { DEPART } = await I('./src/data/pieces.js'), out = [];
  const choc = (ma, mb, va, vb, ang = 0, biais = 0) => { ph.viderToupies(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(0.35);
    const [a, b] = ['joueur', 'adverse'].map(c => ph.creerToupieJeu({ ...DEPART }, {}, c, {}, { duel: true })); const c = Math.cos(ang), s = Math.sin(ang), d = (a.s.rayon + b.s.rayon) * 0.999;
    ph.lancerToupie(a, 0, 0, 1, 0, 1); ph.lancerToupie(b, d * c, d * s, 1, 0, 1); a.s.masse = ma; b.s.masse = mb; a.s.crit = b.s.crit = 0; for (const t of [a, b]) { t.age = 5; t.dernierChoc = -9; delete t.px0; }
    a.x = a.z = 0; b.x = d * c; b.z = d * s; a.vx = va * c - biais * s; a.vz = va * s + biais * c; b.vx = vb * c + biais * s; b.vz = vb * s - biais * c;
    const n = t => t.vx * c + t.vz * s, av = [n(a), n(b)]; const w = [a.rotation, b.rotation]; ph.majToupies(1e-13, {}); const ap = [n(a), n(b)], E = v => (ma * v[0] ** 2 + mb * v[1] ** 2) / 2, Q = v => ma * v[0] + mb * v[1];
    return { ma, mb, va, vb, ap, dq: Math.abs(Q(ap) - Q(av)) / (ma + mb), de: Math.abs(E(ap) - E(av)) / (ma + mb), touche: w[0] > a.rotation && w[1] > b.rotation }; };
  for (const ma of [50, 100, 150, 200]) for (const mb of [50, 100, 150, 200]) for (const [va, vb] of [[.6, -.6], [.6, 0], [0, -.6], [1.2, .3]]) for (const [g, b] of [[0, 0], [.7, .4], [2.5, -.8]]) out.push(choc(ma, mb, va, vb, g, b));
  return { out, reperes: [50, 100, 150, 200].map(m => choc(m, 100, .6, -.6).ap[0]) };
});
// duel à tirage fixe : trajectoire entière
const duels = (pg, n) => pg.evaluate(async n => {
  const ph = await I('./src/physics.js'), cfg = await I('./src/config.js'), P = await I('./src/data/pieces.js'), st = await I('./src/stats.js'), dt = 0.008, h = Math.random, tr = [], r = { faux: [], nc: 0, dist: 0, colle: 0, tdur: 0, vmax: 0, nan: false, dehors: 0 };
  for (let k = 0; k < n; k++) { let g = 1234 + k * 77; Math.random = () => (g = g * 16807 % 2147483647) / 2147483647;
    const eq = () => Object.fromEntries(P.SLOTS.map(s => { const l = P.PIECES.filter(p => p.slot === s.id && !p.niveaux.multi); return [s.id, l[Math.random() * l.length | 0].id]; })), E = [eq(), eq()], RA = 0.35;
    ph.viderToupies(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(RA); const [a, b] = ['joueur', 'adverse'].map((c, i) => ph.creerToupieJeu(E[i], { poids: [0, 6, -2, 12][(k + i) % 4] }, c, {}, { duel: true }));
    [a, b].forEach((t, i) => { const x = (Math.random() - .5) * .3, z = cfg.railZ(x, !!i) * .92, A = Math.atan2(-z, -x) + (Math.random() - .5) * .5; ph.lancerToupie(t, x, z, Math.cos(A), Math.sin(A), 1); });
    let t = 0, suite = 0; for (; t < 60 && ph.enJeu(a) && ph.enJeu(b); t += dt) { ph.majToupies(dt, { choc() { r.nc++; } }); const d = Math.hypot(a.x - b.x, a.z - b.z) - a.s.rayon - b.s.rayon; suite = d < 1e-4 ? suite + 1 : 0; r.colle = Math.max(r.colle, suite * dt);
      for (const q of [a, b]) { if (![q.x, q.z, q.vx, q.vz, q.rotation].every(Number.isFinite)) r.nan = true; r.dehors = Math.max(r.dehors, Math.hypot(q.x, q.z) + q.s.rayon - RA); r.vmax = Math.max(r.vmax, Math.hypot(q.vx, q.vz)); } }
    r.tdur += t; tr.push(a.x, a.z, a.vx, a.vz, a.rotation, b.x, b.z, b.vx, b.vz, b.rotation, t); }
  Math.random = h; return { ...r, tr, chocsParDuel: r.nc / 2 / n, duree: r.tdur / n }; }, n);
const N = 60, neuf = await page(), autre = await page(), avant = await page({ G: { __CHOCS_AVANT_29_12: true } }), base = await page({ base: true });
const c = await contacts(neuf), max = k => Math.max(...c.out.map(x => x[k]));
ok(`conservation : ${c.out.length} chocs (50 à 200 g, vitesses égales, une arrêtée, une qui rattrape, de biais)`, max('dq') < 1e-9 && max('de') < 1e-9 && c.out.every(x => x.touche), `écart max quantité de mouvement ${max('dq').toExponential(1)}, énergie ${max('de').toExponential(1)} (par kilo-équivalent)`);
ok('repères face à face contre 100 g : 100 / 60 / 36 / 20 cm/s', c.reperes.every((v, i) => Math.abs(-100 * v - [100, 60, 36, 20][i]) < 0.01), c.reperes.map(v => (-100 * v).toFixed(2)).join(' / '));
const D = await duels(neuf, N), D2 = await duels(autre, N), A = await duels(avant, N), B = await duels(base, N);
const res = ({ tr, faux, ...x }) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(3) : v]));
ok(`${N} duels entiers : ni NaN, ni collées, ni hors de l'arène`, !D.nan && D.colle < 0.1 && D.dehors < 0.005 && D.nc > N, res(D)); console.log('      avant :', JSON.stringify(res(A)));
ok('même tirage, deux pages : mêmes duels au bit près', JSON.stringify(D.tr) === JSON.stringify(D2.tr));
ok('interrupteur : mêmes duels que 433bd59, au bit près', JSON.stringify(A.tr) === JSON.stringify(B.tr)); ok('sans interrupteur : les duels changent', JSON.stringify(D.tr) !== JSON.stringify(B.tr));
// hôte → invité, vrais messages : l'hôte joue le choc, l'invité affiche ses états
const reseau = pg => pg.evaluate(async () => {
  const ph = await I('./src/physics.js'), M = await I('./src/match.js'), { DEPART } = await I('./src/data/pieces.js'), P = __tc2.partie, attendre = ms => new Promise(r => setTimeout(r, ms)); __tc2.sansPresentation = true;
  const moi = { pseudo: 'A', equipe: { ...DEPART }, nivPieces: {}, terrain: 'aucun', bureau: 'bois', skins: [] }, env = [], et = [];
  M.demarrerAmi({ hote: true, envoyer: m => env.push(JSON.parse(JSON.stringify(m))), moi, ami: { ...moi } }); P.manche = 3; P.ami.go = true; M.commencerManche(); P.phase = 'jeu'; P.lachees = true; ph.viderToupies();
  const a = ph.creerToupieJeu({ ...DEPART }, {}, 'joueur', {}, { duel: true }), b = ph.creerToupieJeu({ ...DEPART }, {}, 'adverse', {}, { duel: true }); ph.lancerToupie(a, -.15, 0, 1, 0, 1); ph.lancerToupie(b, .15, .01, -1, 0, 1); P.mesToupies = [a]; P.sesToupies = [b]; let chocs = 0;
  for (let i = 0; i < 6; i++) { for (let k = 0; k < 12; k++) ph.majToupies(.008, { choc() { chocs++; } }); await attendre(80); env.length = 0; M.majReseauDuel(0); await attendre(80); M.majReseauDuel(0); et.push({ m: env.filter(x => x.type === 'etat').at(-1), h: [a.x, a.z, b.x, b.z], v: [a.vx, a.vz, b.vx, b.vz] }); }
  const out = [], envoi = Math.max(...et.map(({ m, h, v }) => Math.max(...m.t.flatMap((l, i) => [Math.abs(l[2] - h[2 * i]), Math.abs(l[3] - h[2 * i + 1]), Math.abs(l[8] - v[2 * i]), Math.abs(l[9] - v[2 * i + 1])])))); for (const { m, h } of et) { M.demarrerAmi({ hote: false, envoyer() {}, moi, ami: { ...moi } }); P.manche = 3; P.ami.go = true; M.commencerManche(); P.phase = 'jeu'; P.monLancer = { x: 0, z: 0, dx: 0, dz: 1, puiss: 1 };
    for (let k = 0; k < 8; k++) { M.messageAmi({ ...m, t: m.t.map(l => l.map((v, i) => i === 8 || i === 9 ? 0 : v)) /* même état répété : vitesse 0, sinon l'invité prolonge le mouvement */, h: m.h + 50 * k, j: m.j + .05 * k, fin: null }); M.majReseauDuel(.016); await attendre(50); } M.majReseauDuel(.016); const s = P.sesToupies[0], t = P.mesToupies[0]; out.push([h, s && t ? [s.x, s.z, t.x, t.z] : null]); }
  P.active = false; return { out, chocs, envoi }; });
const res2 = await reseau(neuf);
// (l'invité peut voir la table tournée d'un demi-tour)
const ec = res2.out.map(([h, i]) => i ? Math.min(Math.max(...h.map((v, k) => Math.abs(v - i[k]))), Math.max(...h.map((v, k) => Math.abs(v + i[k])))) : 9); ok('l\'invité voit les positions de l\'hôte, avant et après le choc', res2.chocs >= 2 && res2.envoi < 6e-4 && Math.max(...ec) < 0.001, `message = état de l'hôte à ${res2.envoi.toExponential(1)} près ; ${res2.chocs} coups ; écarts en mm : ${ec.map(x => (1000 * x).toFixed(2)).join(' ')}`);
const en = await page({ langue: 'en' }), tx = await en.evaluate(async () => { const { t, demarrerLangue } = await I('./src/i18n.js'), { AIDE_STATS } = await I('./src/data/aide-stats.js'), { STAT } = await I('./src/stats.js'); await demarrerLangue(); const div = [...document.querySelectorAll('*')].filter(e => /elastic|élastique/.test(e.textContent) && !e.children.length).map(e => e.textContent); const w = document.createTreeWalker(document.body, 4), L = []; while (w.nextNode()) if (/billiard|billard/.test(w.currentNode.data)) L.push(w.currentNode.data.trim()); return { s: [AIDE_STATS.poids, AIDE_STATS.inertie, STAT.poids.desc].map(x => t(x)), L }; });
ok('anglais : textes du choc traduits', /billiard/.test(tx.s[0]) && /sent flying/.test(tx.s[1]) && /lighter one leaves faster/.test(tx.s[2]) && tx.L.length >= 2 && !tx.L.some(x => /billard/.test(x)), tx.L.map(x => x.slice(0, 130)));
if (process.env.TEMOIN) { await reseau(base); console.log('      témoin (433bd59), même séquence réseau : erreurs', JSON.stringify(base.err)); }
// L'essai réseau enchaîne des manches sans attendre : Three.js signale alors « isReady » (compilation d'un matériau déjà libéré). Vérifié : 433bd59 donne la même erreur (TEMOIN=1).
const connue = e => /reading 'isReady'/.test(e);
for (const [n, p] of Object.entries({ neuf, autre, avant, base, en })) { const e = p.err.filter(x => !((p === neuf || p === base) && connue(x))); ok(`aucune erreur (${n})`, !e.length, e.slice(0, 3)); }
await nav.close(); console.log(ko ? `${ko} échec(s)` : 'TOUT EST BON'); process.exit(ko ? 1 : 0);
