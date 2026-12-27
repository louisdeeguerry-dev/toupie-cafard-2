// 27/12 (Développeur) : test de la règle des Lames déployables (docs/IDEES-STATS.md), en VRAIE physique (src/physics.js), Chrome sans réseau.
// 1. portée = points × POINT × rotation ÷ rotation d'un lancer normal à fond : 125 / 100 / 50 / 0 % ; points négatifs → 0 ; la toupie ne grossit pas ;
//    la pointe des lames vues est à la vraie portée ;
// 2. un seul coup par passage (gobelin immobile dans la portée ; toupie qui passe, à 60 images/s et en accéléré × 8) ;
// 3. coup de lame = coup de contact normal (mêmes dégâts, même coût de rotation), sans poussée ; même chose en duel ;
// 4. interrupteur __SANS_LAMES_DEPLOYABLES : ancien jeu.
// Lancer : node tests/lames-deployables.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true }), ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
  const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const STRIPE_LIENS={};export const comptesConfigures=()=>false;" });
  let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
  rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 });
const res = await pg.evaluate(async () => {
  __tc2.acceleration = 0;
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), S = await I('./src/stats.js'), THREE = await I('three'), { DEPART } = await I('./src/data/pieces.js');
  const out = { portee: [], coups: [], degats: [], duel: [], divers: {} }, PTS = 10;
  const neuve = (pts, camp = 'joueur') => ph.creerToupieJeu({ ...DEPART }, pts ? { deploie: pts } : {}, camp, {});
  const reset = () => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); };
  // 1. portée
  reset();
  for (const [nom, p] of [['lancer parfait (125 %)', 1.25], ['lancer normal à fond (100 %)', 1], ['moitié de rotation (50 %)', null], ['rotation nulle (0 %)', 0]]) {
    reset(); const t = neuve(PTS); ph.lancerToupie(t, 0, 0, 1, 0, p ?? 1); if (p == null) t.rotation = t.s.tours / 2; if (p === 0) t.rotation = 0;
    t.mesh.racine.visible = true; ph.majLamesDeployees(t); t.mesh.racine.updateMatrixWorld(true);
    const L = t.mesh.lamesDeployees.userData.lamesDeployees, v = new THREE.Vector3(), pointes = L.lames.map(l => { l.updateMatrixWorld(true); v.set(0, 1, 0).applyMatrix4(l.matrixWorld); return Math.hypot(v.x - t.mesh.racine.position.x, v.z - t.mesh.racine.position.z); });
    out.portee.push({ cas: nom, 'rotation / tours': +(t.rotation / t.s.tours).toFixed(3), 'portée (cm)': +(100 * ph.porteeLames(t)).toFixed(2), 'attendu (cm)': +(100 * t.s.deploie * (p ?? 0.5)).toFixed(2), 'pointe vue - bord (cm)': +(100 * (Math.max(...pointes) - t.s.rayon)).toFixed(2), 'rayon (cm)': +(100 * t.s.rayon).toFixed(2) });
  }
  out.divers['rayon sans lames (cm)'] = +(100 * S.calculer({}).rayon).toFixed(2);
  out.divers['portée à −5 points (cm)'] = 100 * S.calculer({ deploie: -5 }).deploie;
  out.divers['POINT : cm par point (lancer à fond)'] = +(100 * S.calculer({ deploie: 1 }).deploie).toFixed(3);
  // 2. un coup par passage + 3. dégâts identiques au contact, sans poussée
  const gob = (x, z) => { const c = bugs.ajouterCafard({ vieBase: 1e9, type: 'cafard' }) || bugs.cafards.at(-1); c.chute = 0; c.coup = 0; c.x = x; c.z = z; return c; };
  { // gobelin immobile dans la portée, toupie immobile : 3 s
    reset(); const t = neuve(PTS); ph.lancerToupie(t, 0, 0, 1, 0, 1); t.vx = t.vz = 0; const c = gob(0, 0), ecart = () => t.s.rayon + c.r * 0.85 + 0.5 * ph.porteeLames(t); let n = 0, vie = c.vie;
    for (let k = 0; k < 180; k++) { c.x = t.x + ecart(); c.z = t.z; ph.majToupies(1 / 60, {}); if (c.vie < vie) n++; vie = c.vie; t.vx = t.vz = 0; }
    out.coups.push({ cas: 'gobelin immobile dans la portée, 3 s', coups: n });
  }
  for (const [nom, dt] of [['60 images/s', 1 / 60], ['accéléré × 8', 8 / 60]]) for (const v of [1, 4]) { // toupie qui passe à côté : lames seulement
    reset(); const t = neuve(PTS); ph.lancerToupie(t, 0, 0, 1, 0, 1); const pl = ph.porteeLames(t); const c = gob(0, 0); const min = t.s.rayon + c.r * 0.85, zc = min + 0.6 * pl;
    t.x = -0.25; t.z = zc; t.vx = v; t.vz = 0; let n = 0, vie = c.vie;
    for (let k = 0; k < 600 && t.x < 0.25; k++) { c.x = 0; c.z = 0; ph.majToupies(dt, {}); t.z = zc; t.vz = 0; if (c.vie < vie) n++; vie = c.vie; }
    out.coups.push({ cas: `passage à côté, ${v} m/s, ${nom}`, coups: n });
  }
  for (const pts of [PTS, 0]) { // dégâts : même vitesse, même rotation, gobelin touché par le corps (0 point) ou par les lames (10 points)
    reset(); const t = neuve(pts); ph.lancerToupie(t, 0, 0, 1, 0, 1); t.rotation = t.s.tours * 0.8; t.vx = 0; t.vz = 1; t.x = t.z = 0;
    const c = gob(0, 0); c.x = t.s.rayon + c.r * 0.85 + (pts ? 0.5 * ph.porteeLames(t) : -0.001);
    const v0 = c.vie, r0 = t.rotation, x0 = c.x; ph.majToupies(1 / 60, {});
    out.degats.push({ cas: pts ? 'coup de lame' : 'contact du corps', 'dégâts': +(v0 - c.vie).toFixed(4), 'rotation perdue': +(r0 - t.rotation).toFixed(3), 'gobelin déplacé (mm)': +(1000 * Math.abs(c.x - x0)).toFixed(2), 'toupie vz après': +t.vz.toFixed(4) });
  }
  { reset(); const t = neuve(0); ph.lancerToupie(t, 0, 0, 1, 0, 1); t.rotation = t.s.tours * 0.8; t.vx = 0; t.vz = 1; t.x = t.z = 0; const r0 = t.rotation; ph.majToupies(1 / 60, {});
    out.degats.push({ cas: 'sans gobelin (usure seule)', 'dégâts': 0, 'rotation perdue': +(r0 - t.rotation).toFixed(3), 'gobelin déplacé (mm)': 0, 'toupie vz après': +t.vz.toFixed(4) }); }
  // duel : b (sans lames) dans la portée de a ; puis même chose au contact du corps
  for (const cas of ['lame', 'corps']) {
    reset(); ph.modeDuel(true); const a = neuve(PTS, 'joueur'), b = neuve(0, 'adverse'); ph.lancerToupie(a, 0, 0, 1, 0, 1); ph.lancerToupie(b, 0.2, 0, -1, 0, 1);
    a.x = 0; a.z = 0; a.vx = 0; a.vz = 0.5; b.vx = b.vz = 0; a.age = b.age = 1;
    const dist = cas === 'lame' ? a.s.rayon + b.s.rayon + 0.5 * ph.porteeLames(a) : a.s.rayon + b.s.rayon - 0.001; b.x = dist; b.z = 0;
    const rb = b.rotation; let n = 0, rprev = b.rotation, bvx = 0;
    ph.majToupies(1 / 60, {}); const perte1 = rb - b.rotation; bvx = b.vx; if (perte1 > 0.5) n++;
    if (cas === 'lame') for (let k = 0; k < 120; k++) { a.x = 0; a.z = 0; a.vx = 0; a.vz = 0.5; b.x = dist; b.z = 0; b.vx = b.vz = 0; rprev = b.rotation; ph.majToupies(1 / 60, {}); if (rprev - b.rotation > 0.5) n++; }
    out.duel.push({ cas: cas === 'lame' ? 'coup de lame (b dans la portée)' : 'contact du corps', 'rotation perdue par b au 1er coup': +perte1.toFixed(2), 'coups en 2 s': cas === 'lame' ? n : '—', 'b poussée (vx)': +bvx.toFixed(4) });
  }
  // 4. interrupteur
  globalThis.__SANS_LAMES_DEPLOYABLES = true; reset(); const t0 = neuve(PTS);
  out.divers['ancien jeu : portée (cm), lames visibles'] = `${100 * t0.s.deploie}, ${!!t0.mesh.lamesDeployees}`; delete globalThis.__SANS_LAMES_DEPLOYABLES;
  return out;
});
for (const k of ['portee', 'coups', 'degats', 'duel']) console.table(res[k]); console.log(res.divers); await nav.close();
