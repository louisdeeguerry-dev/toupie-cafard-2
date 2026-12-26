// 26/12 (Équilibreur) : Traînée de feu à dégâts FIXES (docs/EQUILIBRE-ATTAQUE.md), en VRAIE PHYSIQUE. Sans affichage, réseau coupé, profil vide.
// Usage : node tests/equilibrage/feu.mjs <dossier playwright-core> preuves
//         node tests/equilibrage/feu.mjs <dossier playwright-core> mesures <sortie.json> [N = 400] [pages = 5] ['{"POINT":{"feu":0.3},"CHOC":{"feuFixeGobelin":12},"avant":false}'] ['{"feu":[5,10,20]}']
// « preuves » : cible immobile posée sur 1, 2, 3 passages de feu ; « mesures » : les tâches de phys-attaque.js, lisibles par places-attaque.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [PW, MODE, SORTIE] = process.argv.slice(2), N = +(process.argv[5] || 400), PAGES = +(process.argv[6] || 5), VAR = JSON.parse(process.argv[7] || '{}'), DOSES = JSON.parse(process.argv[8] || '{"feu":[5,10,20]}');
const ICI = path.dirname(fileURLToPath(import.meta.url)), R = path.resolve(ICI, '../..'), { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(v = VAR) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  await ctx.addInitScript(v => { if (v.avant) globalThis.__FEU_AVANT_26_12 = true; if (v.POINT) globalThis.__POINT = v.POINT; }, v);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 });
  await pg.evaluate(async v => { __tc2.acceleration = 0; const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, I = window.__I = p => import(new URL(im[p] || p, location.origin + '/').href); Object.assign((await I('./src/physics.js')).CHOC, v.CHOC || {}); }, v);
  return pg;
}
if (MODE === 'preuves') {
  const preuve = async pts => {
    const ph = await __I('./src/physics.js'), bugs = await __I('./src/bugs.js'), P = await __I('./src/data/pieces.js'), cfg = await __I('./src/config.js'), st = await __I('./src/stats.js');
    const eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1])), dt = 1 / 60, vider = () => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); };
    ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_BASE);
    const trace = (n, meme) => { vider(); let t; for (let k = 0; k < n; k++) { if (!meme || !t) t = ph.creerToupieJeu(eq, pts, 'joueur', niv, { duel: true }); const a = k * Math.PI / 3; ph.lancerToupie(t, -0.15 * Math.cos(a), -0.15 * Math.sin(a), Math.cos(a), Math.sin(a), 1); for (let i = 0; i < 200 && (t.x * Math.cos(a) + t.z * Math.sin(a)) < 0.13; i++) ph.majToupies(dt, {}); if (!meme || k === n - 1) ph.retirerToupie(t); } }; // meme : la MÊME toupie repasse
    const toupie = (n, meme) => { trace(n, meme); const c = ph.creerToupieJeu(eq, {}, 'adverse', niv, { duel: true }); ph.lancerToupie(c, 0, 0, 1, 0, 1); const r0 = c.rotation; for (let i = 0; i < 6; i++) { c.x = c.z = c.vx = c.vz = 0; ph.majToupies(dt, {}); } return (r0 - c.rotation) / c.rotationMax / (6 * dt); };
    const gobelin = n => { trace(n); bugs.ajouterCafard({ vieBase: 1e6, type: 'cafard', dore: false, delai: 0 }); const c = bugs.cafards[0]; c.chute = 0; c.x = c.z = 0; c.armure = 0; const v0 = c.vie; for (let i = 0; i < 6; i++) { c.x = c.z = 0; ph.majToupies(dt, {}); } return (v0 - c.vie + (c.brule || 0)) / (6 * dt); };
    const t0 = toupie(0), s = st.statsToupie(eq, pts, niv);
    return { points: JSON.stringify(pts), 'durée (s)': +s.feuDuree.toFixed(2), 'rayon (cm)': +(s.rayon * 100).toFixed(1), 'toupie %/s': [1, 2, 3].map(n => +(100 * (toupie(n) - t0)).toFixed(1)).join(' / '), 'même toupie %/s': [1, 2, 3].map(n => +(100 * (toupie(n, true) - t0)).toFixed(1)).join(' / '), 'gobelin PV/s': [0, 1, 2, 3].map(n => +gobelin(n).toFixed(1)).join(' / ') };
  };
  for (const avant of [true, false]) { const pg = await page({ ...VAR, avant }); console.log(avant ? 'AVANT' : 'APRÈS', '(1 / 2 / 3 passages ; gobelin : 0 / 1 / 2 / 3)'); const l = []; for (const p of [{ feu: 5 }, { feu: 10 }, { feu: 20 }, { feu: 10, lames: 10 }, { feu: 10, critique: 20 }, { feu: 10, diametre: -1 }, { feu: 10, diametre: 10 }, { feu: 0 }]) l.push(await pg.evaluate(preuve, p)); console.table(l); }
} else {
  const PAN = [{}, { poids: 5 }, { endurance: 2.5, rebond: 5 }, { inertie: 5, equilibre: 2.5 }], taches = [];
  for (const [s, l] of Object.entries(DOSES)) for (const d of l) { for (const e of [1, 3, 5]) taches.push(['g', e, { [s]: d }]); for (const p of PAN) taches.push(['d', { [s]: d }, p]); }
  const src = fs.readFileSync(path.join(ICI, 'phys-attaque.js'), 'utf8'), LOT = 20, tot = {}; let lots = Math.ceil(N / LOT);
  await Promise.all(Array.from({ length: PAGES }, async () => { const pg = await page(); while (lots-- > 0) {
    await pg.evaluate(([t, n]) => { window.__taches = t; window.__N = n; window.__at = null; }, [taches, LOT]); await pg.evaluate(src); await pg.waitForFunction(() => window.__at?.fini || window.__at?.err, null, { timeout: 600000 });
    const r = await pg.evaluate(() => window.__at); if (r.err) throw r.err; for (const [k, v] of Object.entries(r.r).map(([k, v]) => [k.replace(/"/g, ''), v])) tot[k] = tot[k] ? tot[k].map((x, i) => x + v[i]) : v; } }));
  fs.writeFileSync(SORTIE, JSON.stringify(tot));
  for (const [s, l] of Object.entries(DOSES)) for (const d of l) { const g = e => tot[`[g,${e},{${s}:${d}}]`], D = PAN.map(p => tot[`[d,{${s}:${d}},${JSON.stringify(p).replace(/"/g, '')}]`]); console.log(`${s} ${d}`, 'duels', (100 * D.reduce((a, x) => a + x[1] / x[0], 0) / 4).toFixed(0) + ' %', '| écrasés', [1, 3, 5].map(e => (g(e)[1] / g(e)[0]).toFixed(2)).join(' '), '| argent', [1, 3, 5].map(e => (g(e)[5] / g(e)[0]).toFixed(2)).join(' ')); }
}
await nav.close();
