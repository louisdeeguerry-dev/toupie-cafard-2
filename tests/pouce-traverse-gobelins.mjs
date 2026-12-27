// 27/12 (Équilibreur) : une toupie très rapide (Élan + Coup de pouce) traverse-t-elle un gobelin sans le toucher ? VRAIE physique (src/physics.js).
// Une toupie est posée devant un gobelin immobile et part vers lui à la vitesse v, à 0, 50 ou 90 % de la largeur de contact. On compte les passages
// sans aucun coup, selon la durée d'une image : 60 images/s, 30, 20 (la plus lente que le jeu accepte), et l'accéléré × 8 (0,133 s de jeu par image).
// Lancer : node tests/pouce-traverse-gobelins.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true }), ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
  const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
  let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
  rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 });
const res = await pg.evaluate(async () => {
  __tc2.acceleration = 0;
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), { DEPART } = await I('./src/data/pieces.js'), out = [];
  for (const [nom, dt] of [['60 images/s', 1 / 60], ['30 images/s', 1 / 30], ['20 images/s', 0.05], ['accéléré × 8', 8 / 60]]) for (const v of [1, 2, 3, 4, 5, 6, 8]) {
    const l = { image: nom, 'vitesse m/s': v };
    for (const cote of [0, 0.5, 0.9]) { let rate = 0; const N = 60;
      for (let i = 0; i < N; i++) {
        ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false);
        const t = ph.creerToupieJeu({ ...DEPART }, {}, 'joueur', {}); ph.lancerToupie(t, 0, 0, 1, 0, 1);
        const c = bugs.ajouterCafard({ vieBase: 1e9, type: 'cafard' }) || bugs.cafards.at(-1); c.chute = 0; c.coup = 0;
        const min = t.s.rayon + c.r * 0.85, z = cote * min; c.x = 0; c.z = z; const vie = c.vie;
        t.x = -min - 0.005 - (i / N) * v * dt; t.z = 0; t.vx = v; t.vz = 0;
        // on s'arrête juste après être passé, avant tout bord (rayon du plateau : 0,55 m)
        for (let k = 0; k < 400 && t.x < min && c.vie === vie; k++) { c.x = 0; c.z = z; ph.majToupies(dt, {}); if (t.vx <= 0) break; }
        if (c.vie === vie) rate++;
      }
      l[`raté à ${cote * 100} %`] = Math.round(100 * rate / N) + ' %'; }
    out.push(l);
  }
  return out;
});
console.table(res); await nav.close();
