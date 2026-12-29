// 29/12 (Louis) : le Blocage annule la rotation perdue au contact d'un gobelin, avec la même chance qu'en duel. Réglage du 29/12 seulement.
// Lancer : node tests/blocage-gobelins.mjs <dossier playwright-core>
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
const mesurer = async src => { const { ph, reset, Tp, gob } = await eval(src); const r = {};
  { let x = 12345; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
  const perte = (blocage, avec) => { let s = 0, vie = 0; const n = blocage === 0.5 ? 3000 : 40;
    for (let i = 0; i < n; i++) { reset(); const t = Tp(); t.s.crit = 0; t.s.blocage = blocage; t.vx = 0.5; const c = avec ? gob(0.03, 0) : null, v = t.rotation, p = c?.vie; ph.majToupies(1 / 60, {}); s += v - t.rotation; if (c) vie += p - c.vie; }
    return [s / n, vie / n]; };
  const seul = perte(0, false)[0]; for (const b of [0, 0.5, 1]) { const [p, v] = perte(b, true); r[b] = { perte: p - seul, coup: v }; } return r; };
let mal = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ÉCHEC ') + m); if (!c) mal++; }, pres = (a, b, e) => Math.abs(a - b) <= e;
const [neuf, ancien] = await Promise.all([page(R, { __REGLAGE_29_12: true, __SANS_COMPTEUR_26_12: true }), page(R, { __COUPS_AVANT_29_12: true, __DEGATS_ACHAT_AVANT_29_12: true, __PIECES_FORCE_AVANT_29_12: true, __SANS_COMPTEUR_26_12: true })]);
const n = await neuf.evaluate(mesurer, imports), a = await ancien.evaluate(mesurer, imports); console.log(JSON.stringify({ n, a }));
ok(n[0].perte > 1, 'sans Blocage : un contact coûte ' + n[0].perte.toFixed(2) + ' tr/min');
ok(pres(n[0.5].perte / n[0].perte, 0.5, 0.04), '50 % de Blocage : moitié de la perte');
ok(pres(n[1].perte, 0, 1e-6), '100 % de Blocage : aucune rotation perdue');
ok(n[1].coup >= n[0].coup && n[1].coup < n[0].coup * 1.01, 'le coup donné ne change pas (à moins de 1 % : la rotation gardée frappe un rien plus fort)');
ok(pres(a[1].perte, a[0].perte, 1e-6), 'vraies parties (réglage absent) : rien ne change');
await nav.close(); console.log(mal ? mal + ' échec(s)' : 'TOUT EST BON'); process.exit(mal ? 1 : 0);
