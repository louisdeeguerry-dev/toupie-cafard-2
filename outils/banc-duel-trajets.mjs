// Trajets de vrais duels (src/physics.js, pas de 8 ms) pour outils/banc-duel-fluide.mjs. Usage : node outils/banc-duel-trajets.mjs <dossier de playwright-core> <sortie.json> [duels=12]
// Chrome sans fenêtre, réseau bloqué, sauvegarde factice.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(path.join(process.argv[2], 'package.json'))('playwright-core'), R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), N = +process.argv[4] || 12;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const nav = await chromium.launch({ channel: 'chrome', headless: true }), ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort(); const p = decodeURIComponent(u.pathname);
  if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: T['.js'], body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
  const f = path.join(R, p.endsWith('/') ? p + 'index.html' : p); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
  let c = fs.readFileSync(f); if (/^\/(vendor\/three\.module|src\/(fx|decorTerrains|ambiance3d|audio|pouvoirsFx))\.js$/.test(p)) c = c.toString().replaceAll('Math.random()', 'globalThis.__alea()');
  rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: c }); });
await ctx.addInitScript(() => { const h = Math.random; globalThis.__alea = () => h(); localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 12 })); });
const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 90000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await pg.waitForTimeout(1500);
const duels = await pg.evaluate(async N => {
  __tc2.acceleration = 0; const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = f => import(new URL(im[f] || f, location.origin + '/').href);
  const ph = await I('./src/physics.js'), cfg = await I('./src/config.js'), P = await I('./src/data/pieces.js'), out = [], h = Math.random, r5 = x => +x.toFixed(5);
  for (let k = 0; k < N; k++) { let g = 1234 + k * 77; Math.random = () => (g = g * 16807 % 2147483647) / 2147483647;
    const eq = () => Object.fromEntries(P.SLOTS.map(s => { const l = P.PIECES.filter(p => p.slot === s.id && !p.niveaux.multi); return [s.id, l[Math.random() * l.length | 0].id]; })), RA = 0.35;
    ph.viderToupies(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(RA); const [a, b] = ['joueur', 'adverse'].map(c => ph.creerToupieJeu(eq(), {}, c, {}, { duel: true }));
    [a, b].forEach((t, i) => { const x = (Math.random() - .5) * .3, z = cfg.railZ(x, !!i) * .92, A = Math.atan2(-z, -x) + (Math.random() - .5) * .5; ph.lancerToupie(t, x, z, Math.cos(A), Math.sin(A), 1); });
    const pas = []; for (let i = 0; i < 7500 && ph.enJeu(a) && ph.enJeu(b); i++) { let choc = 0; ph.majToupies(.008, { choc() { choc = 1; } }); pas.push([a, b].flatMap(q => [r5(q.x), r5(q.z), r5(q.vx), r5(q.vz), r5(q.rotation / q.rotationMax)]).concat(choc)); }
    out.push(pas); }
  Math.random = h; return out; }, N);
fs.writeFileSync(process.argv[3], JSON.stringify(duels)); await nav.close();
console.log(duels.map(d => `${(d.length * .008).toFixed(1)} s, ${d.filter(p => p.at(-1)).length} chocs`).join(' | ')); process.exit(0);
