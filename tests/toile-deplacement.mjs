// 30/12 (Louis : « toile d'araignée, ça ne freine les toupies qu'en vitesse de déplacement, plus en vitesse de rotation »). Vraie physique, Chrome sans réseau.
// Lancer : node tests/toile-deplacement.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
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
let ko = 0; const ok = (c, n, d = '') => { console.log((c ? 'ok    ' : 'ÉCHEC ') + n + ' ' + d); if (!c) ko++; };
const essai = async src => { const { ph, bugs, reset, Tp, gob } = await eval(src); const r = {};
  const pas = (avec, camp) => { reset(true); const a = Tp({}, 'joueur', -0.2, 0), b = Tp({}, 'adverse', 0.15, 0); b.vx = 0.4; b.vz = 0; const rot0 = b.rotation;
    if (avec) bugs.poserToile(0.15, 0, 0.05, 6, camp, 0.6); ph.majToupies(1 / 60, {}); return { v: Math.hypot(b.vx, b.vz), perdu: (rot0 - b.rotation) / b.rotationMax, prise: !!bugs.toiles.at(-1)?.used }; };
  r.sans = pas(false); r.toile = pas(true, 'joueur');
  reset(false); const t = Tp({}, 'joueur', 0.1, 0); t.vx = 0.4; const r0 = t.rotation; bugs.poserToile(0.1, 0, 0.05, 6, null, 1); const w = bugs.toiles.at(-1); if (w) w.attente = 0; ph.majToupies(1 / 60, {}); r.piege = { v: Math.hypot(t.vx, t.vz), perdu: (r0 - t.rotation) / t.rotationMax, camp: w?.camp ?? null };
  return r; };
const neuf = await page(R, { __SANS_COMPTEUR_26_12: true }), vieux = await page(R, { __SANS_COMPTEUR_26_12: true, __TOILE_ROTATION_30_12: true });
const N = await neuf.evaluate(essai, imports), V = await vieux.evaluate(essai, imports); console.log(JSON.stringify({ N, V }));
const pr = (a, b) => Math.abs(a - b) < 1e-6;
ok(N.toile.prise && V.toile.prise, 'la toile attrape bien la toupie adverse');
ok(pr(N.toile.perdu, N.sans.perdu), 'nouvelle règle : aucune rotation perdue à cause de la toile', (100 * (N.toile.perdu - N.sans.perdu)).toFixed(3) + ' %');
ok(pr(V.toile.perdu - V.sans.perdu, 0.013 * 0.6), 'avant : 1,3 % × la force', (100 * (V.toile.perdu - V.sans.perdu)).toFixed(3) + ' %');
ok(N.toile.v < N.sans.v / 3 && pr(N.toile.v, V.toile.v), 'le frein du déplacement est le même qu\'avant', `${N.sans.v.toFixed(3)} → ${N.toile.v.toFixed(3)}`);
ok(pr(N.piege.perdu, V.piege.perdu) && pr(N.piege.v, V.piege.v), 'pièges des gobelins inchangés', (100 * N.piege.perdu).toFixed(2) + ' %');
const D = await neuf.evaluate(async s => { const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href), a = await I('./src/data/aide-stats.js'); return JSON.stringify(a.AIDE_STATS.toile); });
ok(/sans perdre de rotation/.test(D) && !/perd un peu de rotation/.test(D), 'aide du jeu à jour');
await nav.close(); console.log(ko ? ko + ' échec(s)' : 'tout est bon'); process.exit(ko ? 1 : 0);
