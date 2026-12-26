// 26/12 (Équilibreur) : Traînée de feu à dégâts FIXES (docs/EQUILIBRE-ATTAQUE.md), en VRAIE PHYSIQUE. Sans affichage, réseau coupé, profil vide.
// Usage : node tests/equilibrage/feu.mjs <dossier playwright-core> preuves
//         node tests/equilibrage/feu.mjs <dossier playwright-core> toile   (une toupie traverse 1, 3 toiles ; et la pire seconde des duels)
//         node tests/equilibrage/feu.mjs <dossier playwright-core> mesures <sortie.json> [N = 400] [pages = 5] ['{"POINT":{"feu":0.3},"CHOC":{"feuRefGobelin":12},"avant":false}'] ['{"feu":[5,10,20]}']
// « preuves » : cible immobile posée sur 1, 2, 3 passages de feu ; « mesures » : les tâches de phys-attaque.js, lisibles par places-attaque.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [PW, MODE, SORTIE] = process.argv.slice(2), N = +(process.argv[5] || 400), PAGES = +(process.argv[6] || 5), VAR = JSON.parse(process.argv[7] || '{}'), DOSES = JSON.parse(process.argv[8] || '{"feu":[5,10,20]}');
const ICI = path.dirname(fileURLToPath(import.meta.url)), R = path.resolve(ICI, '../..'), { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(v = VAR) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  await ctx.addInitScript(v => { if (v.avant) globalThis.__FEU_AVANT_26_12 = true; if (v.fixe) globalThis.__FEU_FIXE_26_12 = true; if (v.toileAvant) globalThis.__TOILE_AVANT_26_12 = true; if (v.piegesAvant) globalThis.__PIEGES_AVANT_26_12 = true; if (v.POINT) globalThis.__POINT = v.POINT; }, v);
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
    return { points: JSON.stringify(pts), 'durée (s)': +s.feuDuree.toFixed(2), 'force attendue (au lancer)': +(st.forceFeu?.(s) ?? 1).toFixed(2), 'rayon (cm)': +(s.rayon * 100).toFixed(1), 'toupie %/s': [1, 2, 3].map(n => +(100 * (toupie(n) - t0)).toFixed(1)).join(' / '), 'même toupie %/s': [1, 2, 3].map(n => +(100 * (toupie(n, true) - t0)).toFixed(1)).join(' / '), 'gobelin PV/s': [0, 1, 2, 3].map(n => +gobelin(n).toFixed(1)).join(' / ') };
  };
  for (const avant of [true, false]) { const pg = await page({ ...VAR, avant }); console.log(avant ? 'AVANT' : 'APRÈS', '(1 / 2 / 3 passages ; gobelin : 0 / 1 / 2 / 3)'); const l = []; for (const p of [{ feu: 5 }, { feu: 10 }, { feu: 20 }, { feu: 10, lames: 10 }, { feu: 10, poids: 10 }, { feu: 10, poids: -5 }, { feu: 10, puissance: 10 }, { feu: 10, poids: 10, lames: 10, puissance: 10 }, { feu: 10, critique: 20 }, { feu: 10, diametre: 10 }, { feu: 0 }]) l.push(await pg.evaluate(preuve, p)); console.table(l); }
} else if (MODE === 'terrain') {
  // Toupie seule, 100 lancers : flammes posées en 5 s, surface touchée (cases de 3 cm) et force moyenne des flammes à la pose
  const pg = await page(VAR), l = []; for (const pts of [{ feu: 10, elan: -5 }, { feu: 10 }, { feu: 10, elan: 10 }, { feu: 10, elan: 20 }]) l.push(await pg.evaluate(async pts => {
    const ph = await __I('./src/physics.js'), bugs = await __I('./src/bugs.js'), P = await __I('./src/data/pieces.js'), cfg = await __I('./src/config.js'), st = await __I('./src/stats.js'), eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1])); let F = 0, C = 0, W = 0;
    for (let q = 0; q < 100; q++) { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE); const t = ph.creerToupieJeu(eq, pts, 'joueur', niv, {}), a = Math.random() * 0.7 - 0.35; ph.lancerToupie(t, 0, cfg.railZ(0, false) * 0.92, Math.sin(a), -Math.cos(a), 1); const cases = new Set();
      for (let i = 0, n = 0; i < 300; i++) { ph.majToupies(1 / 60, {}); if (t.flammeNo > n) { n = t.flammeNo; W += st.forceFeu(t.s, t.rotation); cases.add(Math.round(t.x / 0.03) + ',' + Math.round(t.z / 0.03)); } } F += t.flammeNo || 0; C += cases.size; }
    const s = st.statsToupie(eq, pts, niv); return { points: JSON.stringify(pts), 'vitesse (cm/s)': Math.round(s.vitesse * 100), 'flammes en 5 s': +(F / 100).toFixed(1), 'cases touchées': +(C / 100).toFixed(1), 'force moyenne': +(W / F).toFixed(2) }; }, pts)); console.table(l);
} else if (MODE === 'toile') {
  // Traversée : la toupie part à pleine vitesse vers la toile ; on compare avec la même course sans toile (frottement et usure retirés)
  const preuve = async ([att, def, n]) => {
    const ph = await __I('./src/physics.js'), bugs = await __I('./src/bugs.js'), P = await __I('./src/data/pieces.js'), cfg = await __I('./src/config.js'), st = await __I('./src/stats.js');
    const eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1])), dt = 1 / 60, s = st.statsToupie(eq, att, niv);
    const course = k => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_BASE); const t = ph.creerToupieJeu(eq, def, 'joueur', niv, { duel: true }); ph.lancerToupie(t, -0.2, 0, 1, 0, 1);
      for (let i = 0; i < k; i++) bugs.poserToile(-0.1 + i * 0.01, 0, s.toileR, 99, 'adverse', globalThis.__TOILE_AVANT_26_12 ? s.toile : s.toile * s.lames);
      for (let i = 0; i < 24; i++) { ph.majToupies(dt, {}); } return [Math.hypot(t.vx, t.vz), t.rotation / t.rotationMax]; };
    const a = course(0), b = course(n); return [Math.round(100 * (b[0] / a[0] - 1)), +(100 * (b[1] - a[1])).toFixed(1)];
  };
  const duels = async ([att, N]) => { // duels entiers contre une toupie sans points : toiles lancées, prises, plus gros freinage d'un coup
    const ph = await __I('./src/physics.js'), bugs = await __I('./src/bugs.js'), P = await __I('./src/data/pieces.js'), cfg = await __I('./src/config.js'), eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1])), dt = 1 / 60; let L = 0, U = 0, pire = 0;
    for (let q = 0; q < N; q++) { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE || cfg.ARENE_R_BASE);
      const g = [[att, 'joueur', false], [{}, 'adverse', true]].map(([p, camp, haut]) => { const t = ph.creerToupieJeu(eq, p, camp, niv, { duel: true }), x = (Math.random() * 1.6 - 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, a = Math.atan2(-z, -x) + Math.random() * 0.7 - 0.35; ph.lancerToupie(t, x, z, Math.cos(a), Math.sin(a), 0.75 + Math.random() * 0.25); return t; });
      const vus = new Set(), pris = new Set(); for (let i = 0; i < 18000 && g.every(ph.enJeu); i++) { const v0 = Math.hypot(g[1].vx, g[1].vz), n0 = pris.size; ph.majToupies(dt, {}); for (const w of bugs.toiles) { vus.add(w); if (w.used) pris.add(w); } if (pris.size > n0) pire = Math.max(pire, 1 - Math.hypot(g[1].vx, g[1].vz) / v0); bugs.majCafards(dt, i * dt, []); } L += vus.size; U += pris.size; }
    return [(L / N).toFixed(1), (U / N).toFixed(1), Math.round(100 * pire)];
  };
  for (const toileAvant of [true, false]) { const pg = await page(toileAvant ? { toileAvant } : VAR);
    console.log(toileAvant ? 'AVANT' : 'APRÈS', '(vitesse %, rotation en points de %)'); const l = [];
    for (const [na, att] of [['faible : Toile 5', { toile: 5 }], ['normal : Toile 10', { toile: 10 }], ['fort : Toile 20 + Lames 10', { toile: 20, lames: 10 }], ['extrême : Toile 40 + Lames 30', { toile: 40, lames: 30 }]]) { const o = { attaquant: na }; for (const [nd, def] of [['légère', { poids: -5 }], ['normale', {}], ['lourde', { poids: 10 }], ['lourde + inertie', { poids: 10, inertie: 10 }]]) { o[nd] = (await pg.evaluate(preuve, [att, def, 1])).join(' / '); if (nd === 'normale') o['3 toiles, normale'] = (await pg.evaluate(preuve, [att, def, 3])).join(' / '); } o['duel : lancées / prises / pire freinage %'] = (await pg.evaluate(duels, [att, 60])).join(' / '); l.push(o); } console.table(l); }
} else if (MODE === 'pieges') {
  // Une toupie traverse 1 puis 2 pièges de gobelin (rayon réel, même course sans piège retirée) ; course de 1,2 s
  const preuve = async ([def, n, puissance]) => {
    const ph = await __I('./src/physics.js'), bugs = await __I('./src/bugs.js'), P = await __I('./src/data/pieces.js'), cfg = await __I('./src/config.js'), eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1])), dt = 1 / 60;
    const course = k => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(0.6); const t = ph.creerToupieJeu(eq, def, 'joueur', niv, {}); ph.lancerToupie(t, -0.5, 0, 1, 0, puissance); t.vz = 0;
      for (let i = 0; i < k; i++) bugs.toiles.push({ x: -0.35 + i * 0.16, z: 0, r: 0.05, vie: 99, attente: 0 });
      let min = 9; for (let i = 0; i < 72; i++) { ph.majToupies(dt, {}); min = Math.min(min, Math.hypot(t.vx, t.vz)); } const x = t.x; bugs.toiles.length = 0; return [Math.hypot(t.vx, t.vz), t.rotation / t.rotationMax, x, min]; };
    const a = course(0), b = course(n); return Math.round(100 * (b[0] / a[0] - 1)) + ' / ' + (100 * (b[1] - a[1])).toFixed(1);
  };
  for (const piegesAvant of [true, false]) { const pg = await page(piegesAvant ? { piegesAvant } : VAR); console.log(piegesAvant ? 'AVANT' : 'APRÈS', '(vitesse %, rotation en points de %)'); const l = [];
    for (const [nom, p, n] of [['1 piège, lancer fort', 1, 1], ['2 pièges, lancer fort', 1, 2], ['1 piège, lancer mou', 0.4, 1], ['2 pièges, lancer mou', 0.4, 2]]) { const o = { course: nom }; for (const [nd, def] of [['légère', { poids: -5 }], ['normale', {}], ['lourde', { poids: 10 }], ['lourde + inertie', { poids: 10, inertie: 10 }], ['pire : −6 Poids, −8 Inertie', { poids: -6, inertie: -8 }]]) o[nd] = await pg.evaluate(preuve, [def, n, p]); l.push(o); } console.table(l); }
} else {
  const PAN = [{}, { poids: 5 }, { endurance: 2.5, rebond: 5 }, { inertie: 5, equilibre: 2.5 }], taches = [];
  for (const [s, l] of Object.entries(DOSES)) for (const d of l) { for (const e of [1, 3, 5]) taches.push(['g', e, { [s]: d }]); for (const p of PAN) taches.push(['d', { [s]: d }, p]); }
  for (const pts of VAR.duels || []) for (const p of PAN) taches.push(['d', pts, p]); // duels seuls d'une toupie à plusieurs stats
  for (const pts of VAR.combis || []) { for (const e of [1, 3, 5]) taches.push(['g', e, pts]); for (const p of PAN) taches.push(['d', pts, p]); } // duels et gobelins d'une toupie à plusieurs stats
  const src = fs.readFileSync(path.join(ICI, 'phys-attaque.js'), 'utf8'), LOT = 20, tot = {}; let lots = Math.ceil(N / LOT);
  await Promise.all(Array.from({ length: PAGES }, async () => { const pg = await page(); while (lots-- > 0) {
    await pg.evaluate(([t, n]) => { window.__taches = t; window.__N = n; window.__at = null; }, [taches, LOT]); await pg.evaluate(src); await pg.waitForFunction(() => window.__at?.fini || window.__at?.err, null, { timeout: 600000 });
    const r = await pg.evaluate(() => window.__at); if (r.err) throw r.err; for (const [k, v] of Object.entries(r.r).map(([k, v]) => [k.replace(/"/g, ''), v])) tot[k] = tot[k] ? tot[k].map((x, i) => x + v[i]) : v; } }));
  fs.writeFileSync(SORTIE, JSON.stringify(tot));
  for (const c of [...Object.entries(DOSES).flatMap(([s, l]) => l.map(d => ({ [s]: d }))), ...(VAR.combis || [])].map(p => JSON.stringify(p).replace(/"/g, ''))) { const g = e => tot[`[g,${e},${c}]`], D = PAN.map(p => tot[`[d,${c},${JSON.stringify(p).replace(/"/g, '')}]`]); console.log(c, 'duels', (100 * D.reduce((a, x) => a + x[1] / x[0], 0) / 4).toFixed(0) + ' %', '| écrasés', [1, 3, 5].map(e => (g(e)[1] / g(e)[0]).toFixed(2)).join(' '), '| argent', [1, 3, 5].map(e => (g(e)[5] / g(e)[0]).toFixed(2)).join(' ')); }
}
await nav.close();
