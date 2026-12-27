// 26/12 (Louis) : le Coup de pouce doit rendre MOINS que l'Élan à points égaux. Mesure en vraie physique (src/physics.js, vrais gobelins),
// sans affichage : pour chaque cas, N lancers contre les gobelins (étape 1, équipe de départ), geste fait comme un bot du jeu (1 à 3 s,
// vers le gobelin le plus proche ; 27/12 : sans attendre qu'elle ralentisse, l'élan s'ajoute). On relève les gobelins écrasés par lancer et la distance parcourue.
// Cas : sans le Coup de pouce (__SANS_COUP_DE_POUCE), geste de base, +P points de Coup de pouce, +P points d'Élan (sans geste en plus).
// Lancer : node tests/pouce-vs-elan.mjs <dossier playwright-core> [N = 300] [P = 4]   (le jeu est servi depuis ce dossier, réseau coupé)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const PW = process.argv[2], N = +(process.argv[3] || 300), P = +(process.argv[4] || 4), R = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await nav.newContext({ viewport: { width: 400, height: 300 } });
await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
  const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
  let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
  rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
const pg = await ctx.newPage(); await pg.goto('https://localhost/'); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 60000 });
const res = await pg.evaluate(async ({ N, P }) => {
  __tc2.acceleration = 0;
  const ph = await import('./src/physics.js'), bugs = await import('./src/bugs.js'), cfg = await import('./src/config.js'), cd = await import('./src/data/cafards.js');
  const { DEPART } = await import('./src/data/pieces.js'), dt = 1 / 60, rnd = (a, b) => a + Math.random() * (b - a);
  function lancerCas(niveaux, geste) {
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
    const t = ph.creerToupieJeu({ ...DEPART }, niveaux, 'joueur', {});
    cd.especesVague(10, 1).forEach(type => bugs.ajouterCafard({ vieBase: cfg.CAFARDS.vieCafard(1, 1), type }));
    for (let k = 0; k < 30; k++) bugs.majCafards(dt, k * dt, []);
    const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, false) * 0.92, a = Math.atan2(-z, -x) + rnd(-0.35, 0.35);
    ph.lancerToupie(t, x, z, Math.cos(a), Math.sin(a), rnd(0.75, 1));
    let tues = 0, temps = 0, dist = 0, tg = 1 + Math.random() * 2, fait = !geste;
    const cb = { tue: () => tues++ };
    while (temps < 30 && ph.enJeu(t) && bugs.cafards.some(c => !c.mort)) {
      if (!fait && temps >= tg && (!globalThis.__POUCE_AVANT_27_12 || Math.hypot(t.vx, t.vz) / t.vPouce0 <= Math.min(1, t.s.pouce) * 0.9 || temps >= tg + 4)) {
        fait = true; let b = null, bd = Infinity; for (const c of bugs.cafards) if (!c.mort) { const d = Math.hypot(c.x - t.x, c.z - t.z); if (d < bd) { bd = d; b = c; } }
        if (b) { const g = Math.atan2(b.z - t.z, b.x - t.x) + 0.3 * (Math.random() - 0.5); ph.coupDePouce([t], Math.cos(g), Math.sin(g)); }
      }
      ph.majToupies(dt, cb); bugs.majCafards(dt, temps, [t]); dist += Math.hypot(t.vx, t.vz) * dt; temps += dt;
    }
    return { tues, dist, pouce: t.s.pouce, v: t.s.vitesse };
  }
  const cas = [['sans Coup de pouce', {}, false, true], ['geste de base', {}, true, false], [`+${P} Coup de pouce`, { pouce: P }, true, false], [`+${P} Élan (geste de base)`, { elan: P }, true, false], [`+${P} Élan sans geste`, { elan: P }, false, true]];
  const out = [];
  for (const [nom, niv, geste, sans] of cas) {
    globalThis.__SANS_COUP_DE_POUCE = sans; let tu = 0, di = 0, s = null;
    for (let i = 0; i < N; i++) { const r = lancerCas(niv, geste); tu += r.tues; di += r.dist; s = r; }
    out.push({ nom, tues: +(tu / N).toFixed(2), distance_m: +(di / N).toFixed(2), part: +s.pouce.toFixed(3), vitesse: +s.v.toFixed(3) });
  }
  globalThis.__SANS_COUP_DE_POUCE = false;
  return out;
}, { N, P });
console.table(res);
await nav.close();
