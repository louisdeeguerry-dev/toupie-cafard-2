// 27/12 (Développeur) : test de la règle des Lames déployables (docs/IDEES-STATS.md), en VRAIE physique (src/physics.js), Chrome sans réseau.
// 1. portée = points × POINT × ouverture (28/12 : 0 % au seuil de chute, 100 % au lancer normal à fond ; ici 133 / 100 / 33 / 0 %) ; points négatifs → 0 ; la toupie ne grossit pas ;
//    la pointe des lames vues est à la vraie portée ;
// 2. un seul coup par passage (gobelin immobile dans la portée ; toupie qui passe, à 60 images/s et en accéléré × 8) ;
// 3. coup de lame = coup de contact normal (mêmes dégâts, même coût de rotation), sans poussée ; même chose en duel ;
// 4. interrupteur __SANS_LAMES_DEPLOYABLES : ancien jeu.
// 5. (27/12) choc de corps juste après un coup de lame : l'adversaire riposte normalement, le porteur ne refrappe pas cette cible dans
//    le délai (sa projection manque donc aussi) ; rebond et poussée normaux ; deux toupies à lames ; plusieurs toupies et mêlée.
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
  for (const [nom, p] of [['lancer parfait (rotation 125 %)', 1.25], ['lancer normal à fond (100 %)', 1], ['moitié de rotation (50 %)', null], ['rotation nulle (0 %)', 0]]) {
    reset(); const t = neuve(PTS); ph.lancerToupie(t, 0, 0, 1, 0, p ?? 1); if (p == null) t.rotation = t.s.tours / 2; if (p === 0) t.rotation = 0;
    t.mesh.racine.visible = true; ph.majLamesDeployees(t); t.mesh.racine.updateMatrixWorld(true);
    const L = t.mesh.lamesDeployees.userData.lamesDeployees, v = new THREE.Vector3(), pointes = L.lames.map(l => { l.updateMatrixWorld(true); v.set(0, 1, 0).applyMatrix4(l.matrixWorld); return Math.hypot(v.x - t.mesh.racine.position.x, v.z - t.mesh.racine.position.z); });
    out.portee.push({ cas: nom, 'rotation / tours': +(t.rotation / t.s.tours).toFixed(3), 'portée (cm)': +(100 * ph.porteeLames(t)).toFixed(2), 'attendu (cm)': +(100 * t.s.deploie * Math.max(0, ((p ?? 0.5) - 0.25) / 0.75)).toFixed(2) /* 28/12 : 0 au seuil de chute (25 %), tests/lames-zero.mjs */, 'pointe vue - bord (cm)': +(100 * (Math.max(...pointes) - t.s.rayon)).toFixed(2), 'rayon (cm)': +(100 * t.s.rayon).toFixed(2) });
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
  // 5. (27/12, correctif) choc de corps juste après un coup de lame : l'adversaire riposte normalement, le porteur ne refrappe pas
  //    cette cible dans le délai ; rebond et poussée du choc de corps normaux. Deux toupies à lames, plusieurs toupies, mêlée.
  out.riposte = [];
  const T = (pts, camp, x) => { const t = neuve(pts, camp); ph.lancerToupie(t, x, 0, 1, 0, 1); t.x = x; t.z = 0; t.vx = t.vz = 0; t.age = 1; return t; };
  const pas = (ts, place) => { const r = ts.map(t => t.rotation); place(); ph.majToupies(1 / 60, {}); return ts.map((t, i) => r[i] - t.rotation); };
  const F = x => x > 0.5 ? `frappée (−${x.toFixed(1)})` : 'rien';
  const duo = (nom, pa, pb, attente) => {
    reset(); ph.modeDuel(true); const a = T(pa, 'joueur', 0), b = T(pb, 'adverse', 0.2), min = a.s.rayon + b.s.rayon;
    const portee = Math.min(...[a, b].map(t => ph.porteeLames(t) || 1e9));
    const l = pas([a, b], () => { a.x = 0; b.x = min + 0.5 * portee; a.vx = b.vx = a.vz = b.vz = 0; });
    if (attente) { a.age += attente; b.age += attente; }
    const v0 = 0.6, c = pas([a, b], () => { a.x = 0; b.x = min - 0.002; a.vx = v0; b.vx = 0; a.vz = b.vz = 0; });
    out.riposte.push({ cas: nom, 'a au coup de lame': F(l[0]), 'b au coup de lame': F(l[1]), 'a au choc de corps': F(c[0]), 'b au choc de corps': F(c[1]), 'b.vx (rebond + projection du coup de a)': +b.vx.toFixed(3), 'poussée : b.vz': +b.vz.toFixed(4) });
  };
  duo('sans lames (référence du choc de corps)', 0, 0, 0);
  duo('a à lames, choc de corps juste après', PTS, 0, 0);
  duo('a à lames, choc de corps après le délai', PTS, 0, ph.CHOC.delai + 0.05);
  duo('deux toupies à lames, choc juste après', PTS, PTS, 0);
  { // plusieurs toupies / mêlée : a (lames) touche b à la lame, puis heurte c (autre adversaire) dans le délai : coup normal contre c
    for (const [nom, campC] of [['plusieurs toupies : c = 2e toupie de b', 'adverse'], ['mêlée : c = 3e joueur', 'autre']]) {
      reset(); ph.modeDuel(true); const a = T(PTS, 'joueur', 0), b = T(0, 'adverse', 0.3), c = T(0, campC, -0.3), min = a.s.rayon + b.s.rayon;
      const l = pas([a, b, c], () => { a.x = 0; b.x = min + 0.5 * ph.porteeLames(a); c.x = -0.3; c.z = 0.3; });
      const k = pas([a, b, c], () => { b.x = 0.4; b.z = 0.3; c.x = -(a.s.rayon + c.s.rayon - 0.002); c.z = 0; a.x = 0; a.vx = -0.6; c.vx = 0; });
      out.riposte.push({ cas: nom, 'a au coup de lame': F(l[0]), 'b au coup de lame': F(l[1]), 'a au choc de corps': `${F(k[0])} (par c)`, 'b au choc de corps': `c : ${F(k[2])}` });
    }
  }
  // 4. interrupteur
  globalThis.__SANS_LAMES_DEPLOYABLES = true; reset(); const t0 = neuve(PTS);
  out.divers['ancien jeu : portée (cm), lames visibles'] = `${100 * t0.s.deploie}, ${!!t0.mesh.lamesDeployees}`; delete globalThis.__SANS_LAMES_DEPLOYABLES;
  return out;
});
for (const k of ['portee', 'coups', 'degats', 'duel', 'riposte']) console.table(res[k]); console.log(res.divers); await nav.close();
