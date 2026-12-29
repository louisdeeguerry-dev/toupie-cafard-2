// 29/12 (Louis : « vérifier qu'aucune stat n'est différente entre les gobelins et les toupies ») : chaque source blesse autant un gobelin (en PV) qu'une toupie
// (en % de sa rotation de départ). Vraie physique, Chrome sans réseau. Avec __POUVOIRS_AVANT_29_12 ou sans le réglage du 29/12 : les anciens nombres (Arc 2, Laser 3, Feu 6).
// Lancer : node tests/memes-stats.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(racine, globales, graine) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  if (globales) await ctx.addInitScript(v => Object.assign(globalThis, v), globales);
  if (graine) await ctx.addInitScript(g => { let x = g >>> 0; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }, graine);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(racine, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(racine) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 }); return pg;
}
const imports = `(async () => { __tc2.acceleration = 0;
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), P = await I('./src/data/pieces.js'), cfg = await I('./src/config.js'), FX = await I('./src/pouvoirsFx.js');
  const reset = duel => { ph.viderToupies(); bugs.viderCafards(); bugs.viderToilesToupies?.(); ph.choisirTerrain(null); ph.modeDuel(!!duel); cfg.rayonArene(duel ? cfg.ARENE_R_DUEL_NEUTRE : cfg.ARENE_R_BASE); };
  const Tp = (achats = {}, camp = 'joueur', x = 0, z = 0) => { const t = ph.creerToupieJeu({ ...P.DEPART }, achats, camp, {}); ph.lancerToupie(t, x, z, 1, 0, 1); t.age = 1; t.vx = t.vz = 0; return t; };
  const gob = (x, z) => { const c = bugs.ajouterCafard({ vieBase: 1e9, type: 'cafard', x, z }) || bugs.cafards.at(-1); c.chute = 0; c.x = x; c.z = z; c.armure = 0; return c; };
  return { ph, bugs, P, cfg, FX, reset, Tp, gob }; })()`;
const mesurer = async src => { const { ph, reset, Tp, gob } = await eval(src), E = ph.essaiCrit, cb = {}, r = {};
  const nu = t => { t.s.crit = 0; t.s.blocage = 0; return t; }, pct = b => 100 * (b.rotationMax - b.rotation) / b.rotationMax;
  const duo = (achats, x, z, tirer, xt = x) => { const res = [];
    { reset(); const t = nu(Tp(achats)), c = gob(xt, z), v = c.vie; tirer(t, c); res.push(v - c.vie); }
    { reset(true); const t = nu(Tp(achats)), b = nu(Tp({}, 'adverse', x, z)); b.rotation = b.rotationMax; tirer(t, b); res.push(pct(b)); } return res; };
  const forte = { lames: 6, poids: 20 };
  for (const [nom, plus] of [['toupie de base', {}], ['Lames et Poids', forte]]) {
    r['Arc, ' + nom] = duo({ arc: 10, ...plus }, 0.1, 0, t => E.tirerArc(t, cb));
    r['Laser, ' + nom] = duo({ laser: 10, ...plus }, 0, 0.1, t => { t.laserDe = { x: -0.1, z: 0.1 }; t.x = 0.1; t.z = 0.1; E.nouveauSegment(t); E.lasers.at(-1).t = 0.2; t.x = t.z = 0; E.majLaser(0.001, cb); });
    const feu = (t, c) => { t.s.feu = t.s.feuDuree = 0; E.nouvelleFlamme(0.1, 0, 0.04, 99, 1, t); for (let i = 0; i < 240; i++) { t.x = -0.12; c.x = 0.1; t.z = c.z = 0; t.vx = t.vz = c.vx = c.vz = 0; const w = c.rotation; ph.majToupies(1 / 60, cb); if (w != null) c.rotation += c.rotationMax * c.s.perte / 60; } };
    r['Feu 4 s, ' + nom] = duo(plus, 0.1, 0, feu);
  }
  return r; };
// Toile : vitesse d'avant ÷ vitesse dans la toile, pour un gobelin et pour une toupie de base, à la même force. [force, gobelin, toupie]
const toile = async src => { const { ph, bugs, reset, Tp, gob } = await eval(src), r = [];
  for (const force of [0.1, 0.6, 2.4]) {
    const pas = avec => { reset(); const c = gob(0, 0); c.vitesse = 0.05; c.kx = c.kz = 0; const h = Math.random; Math.random = () => 0.5; if (avec) bugs.poserToile(0, 0, 0.05, 9, 'joueur', force); bugs.majCafards(0.01, 0, []); Math.random = h; return Math.hypot(c.x, c.z); };
    const top = avec => { reset(true); const b = Tp({}, 'adverse', 0, 0); b.vx = 0.4; if (avec) bugs.poserToile(0, 0, 0.05, 9, 'joueur', force); ph.majToupies(1e-5, {}); return Math.hypot(b.vx, b.vz); };
    r.push([force, pas(false) / pas(true), top(false) / top(true)]); } return r; };
const ok = [], v = (nom, b, d) => { ok.push(b); console.log((b ? 'OK    ' : 'ÉCHEC ') + nom + ' — ' + d); }, f = x => x.toFixed(3);
const ANCIEN = { Arc: 2 / 3.0651, Laser: 3 / 3.6782, Feu: 6 / 9.4313 };
for (const [quoi, g] of [['réglage du 29/12', { __REGLAGE_29_12: true }], ['interrupteur', { __REGLAGE_29_12: true, __POUVOIRS_AVANT_29_12: true }], ['ancien réglage', { __COUPS_AVANT_29_12: true, __DEGATS_ACHAT_AVANT_29_12: true, __PIECES_FORCE_AVANT_29_12: true }]]) {
  const pg = await page(R, g), r = await pg.evaluate(mesurer, imports);
  for (const [n, [a, b]] of Object.entries(r)) { const att = quoi === 'réglage du 29/12' ? 1 : ANCIEN[n.split(/[ ,]/)[0]]; v(quoi + ' : ' + n, a > 0 && Math.abs(b / a / att - 1) < (n[0] === 'F' ? 0.03 : 0.001), `gobelin ${f(a)} PV, toupie ${f(b)} %, rapport ${f(b / a)} (attendu ${f(att)})`); }
  if (quoi !== 'interrupteur') for (const [force, a, b] of await pg.evaluate(toile, imports)) { const u = quoi === 'réglage du 29/12', ag = u ? 1 + 5 * force : 4, at = u ? ag : 1 + 0.03 * force;
    v(`${quoi} : Toile de force ${force}`, Math.abs(a / ag - 1) < 0.01 && Math.abs(b / at - 1) < 0.01, `gobelin ralenti ÷ ${f(a)} (attendu ${f(ag)}), toupie ÷ ${f(b)} (attendu ${f(at)})`); }
  await pg.context().close(); }
await nav.close(); console.log(ok.every(Boolean) ? 'TOUT EST BON' : 'DES ÉCHECS'); process.exit(ok.every(Boolean) ? 0 : 1);
