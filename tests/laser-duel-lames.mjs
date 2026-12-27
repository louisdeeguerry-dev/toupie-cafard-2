// 27/12 (Louis : « Oui, comme les gobelins ») : en duel, les Lames renforcent le laser (part fixe des Lames, pouvoirAvecLames), en VRAIE physique
// (src/physics.js, majLaser), Chrome sans réseau. À 0 Lames : même perte qu'avant ; 10 et 20 Lames : même pas à chaque point ; une ligne cassée = un seul calcul ;
// modèle des bots (grandeursDuel) ; aide fr / en ; ancien : globalThis.__LASER_SANS_LAMES_DUEL = true.
// Lancer : node tests/laser-duel-lames.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(globales) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } }); if (globales) await ctx.addInitScript(v => Object.assign(globalThis, v), globales);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 }); return pg;
}
const mesurer = () => (async () => {
  __tc2.acceleration = 0;
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), S = await I('./src/stats.js'), P = await I('./src/data/pieces.js'), cfg = await I('./src/config.js'), A = await I('./src/data/aide-stats.js'), EN = await I('./src/data/i18n-en.js'), BO = await I('./src/bots.js');
  const r = { ok: [], }, v = (nom, ok, d = '') => r.ok.push([nom, !!ok, d]), proche = (a, b, e = 0.002) => Math.abs(a - b) <= e * Math.max(1e-9, Math.abs(b));
  const ancien = !!globalThis.__LASER_SANS_LAMES_DUEL, LASER = 10;
  let graine = 1; const hasard = Math.random; Math.random = () => { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; }; // même hasard à chaque essai
  let casses = 0; ph.relaisFx.f = (k, d) => { if (k === 'lc' && d.eclate) casses++; };
  // Un essai : A (Laser 10, Lames L) touche un bord, sa ligne se tend ; B (sans points) attend dessus (ou à côté : témoin). Rend la rotation perdue par B.
  const essai = (L, surLaLigne) => {
    graine = 1; casses = 0; ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE); const R = cfg.ARENE_R;
    const a = ph.creerToupieJeu({ ...P.DEPART }, { laser: LASER, ...(L ? { lames: L } : {}) }, 'joueur', {}), b = ph.creerToupieJeu({ ...P.DEPART }, {}, 'adverse', {});
    ph.lancerToupie(a, 0, 0, 1, 0, 1); ph.lancerToupie(b, R * 0.1, surLaLigne ? 0 : R * 0.45, 1, 0, 1); a.age = b.age = 1;
    a.x = R - a.s.rayon - 0.001; a.z = 0; a.vx = 1; a.vz = 0; a.laserDe = { x: -R * 0.6, z: 0 }; b.vx = b.vz = 0;
    ph.majToupies(1 / 60, {}); // le bord : une ligne de -0,6 R au bord
    a.x = 0; a.z = -R * 0.7; a.vx = a.vz = 0; b.x = R * 0.1; b.z = surLaLigne ? 0 : R * 0.45; b.vx = b.vz = 0;
    const r0 = b.rotation; for (let i = 0; i < 20; i++) ph.majToupies(1 / 60, {});
    const r1 = b.rotation, c1 = casses; for (let i = 0; i < 20; i++) ph.majToupies(1 / 60, {});
    return { perte: r0 - r1, suite: r1 - b.rotation, casses: c1, cassesApres: casses - c1, rotMax: b.rotationMax, s: a.s };
  };
  const perte = L => { const x = essai(L, true), t = essai(L, false); return { net: x.perte - t.perte, suite: x.suite - t.suite, casses: x.casses, apres: x.cassesApres, temoinCasse: t.casses, rotMax: x.rotMax, s: x.s }; };
  const p0 = perte(0), p10 = perte(10), p20 = perte(20), f = p => ancien ? p.s.laser : S.pouvoirAvecLames(p.s.laser, p.s, 'laser');
  v('la ligne est cassée une seule fois (un seul calcul), le témoin ne la casse pas', [p0, p10, p20].every(p => p.casses === 1 && p.apres === 0 && p.temoinCasse === 0 && Math.abs(p.suite) < 1e-9), [p0, p10, p20].map(p => p.casses + '/' + p.apres).join(' '));
  v('la perte suit la force du laser (Lames comprises)', [p10, p20].every(p => proche(p.net / f(p), p0.net / f(p0), 0.001)), [p0, p10, p20].map(p => (p.net / f(p)).toFixed(3)).join(' / '));
  if (ancien) v('ancien : les Lames ne changent rien en duel', proche(p10.net, p0.net, 0.001) && proche(p20.net, p0.net, 0.001), `${p0.net.toFixed(3)} / ${p10.net.toFixed(3)} / ${p20.net.toFixed(3)}`);
  else {
    v('les Lames renforcent le laser en duel', p10.net > p0.net * 1.01 && p20.net > p10.net * 1.01, `${p0.net.toFixed(3)} / ${p10.net.toFixed(3)} / ${p20.net.toFixed(3)} tr/min`);
    const pas1 = (p10.net - p0.net) / (p10.s.lames - p0.s.lames), pas2 = (p20.net - p10.net) / (p20.s.lames - p10.s.lames);
    v('même pas à chaque point de Lames (0 → 10 → 20)', proche(pas1, pas2, 0.01), `${pas1.toFixed(3)} et ${pas2.toFixed(3)} tr/min par unité de Lames`);
  }
  r.perte0 = p0.net; r.lames = [p0.s.lames, p10.s.lames, p20.s.lames];
  // modèle des bots : la grandeur « laser » du duel suit la même règle
  const iL = BO.NOMS_DUEL.indexOf('laser'), g = L => BO.grandeursDuel(S.calculer({ laser: LASER, ...(L ? { lames: L } : {}) }))[iL];
  if (ancien) v('bots, ancien : laser seul', g(0) === g(20) && g(0) === S.calculer({ laser: LASER }).laser);
  else v('bots : Lames comprises, même pas, rien à 0 Lames', proche(g(0), S.calculer({ laser: LASER }).laser, 1e-9) && proche(g(10) - g(0), g(20) - g(10), 0.01) && g(20) > g(0) && BO.grandeursDuel(S.calculer({ lames: 20 }))[iL] === 0, `${g(0).toFixed(3)} / ${g(10).toFixed(3)} / ${g(20).toFixed(3)}`);
  r.grandeur0 = g(0);
  // aide (fr) et anglais
  const aide = A.aideCalculs({ MASSE_BASE: cfg.MASSE_BASE, PENTE_GLOBALE: P.PENTE_GLOBALE, POINT: P.POINT, REF_POUVOIR: S.REF_POUVOIR, CHOC: ph.CHOC, BORDS: ph.BORDS, PARTIE: cfg.PARTIE, CAFARDS: cfg.CAFARDS, ECONOMIE: cfg.ECONOMIE, TOURS_ECLAIR: S.TOURS_ECLAIR, TOURS_TOILE: S.TOURS_TOILE, PV_PAR_VITALITE: S.PV_PAR_VITALITE, TIRELIRE_PAR_NIVEAU: S.TIRELIRE_PAR_NIVEAU, COEF: S.COEF, BASE_POUCE: S.BASE_POUCE, PENTE_POUCE: S.PENTE_POUCE });
  const ligne = (aide.match(/<b>Laser<\/b>([^<]*)<br>/) || [])[1]?.trim() || '';
  v(ancien ? 'aide, ancien : sans les Lames' : 'aide : la ligne Laser des duels parle des Lames', ancien ? !ligne.includes('Lames') : ligne.includes('Lames') && ligne.includes('comme contre les gobelins'), ligne.slice(-90));
  const dic = Object.values(EN).find(o => o && typeof o === 'object' && Object.keys(o).length > 500), num = /[−+-]?\d+(?:[ \u00a0\u202f]\d{3})*(?:[.,]\d+)?/g;
  if (!ancien) v('anglais : la ligne Laser est traduite', ligne.replace(num, '{n}') in dic, dic[ligne.replace(num, '{n}')]?.slice(-70));
  Math.random = hasard; return r;
})();
const res = [];
for (const [nom, g] of [['jeu', null], ['ancien (__LASER_SANS_LAMES_DUEL)', { __LASER_SANS_LAMES_DUEL: true }]]) {
  const pg = await page(g), e = []; pg.on('pageerror', x => e.push(x.message)); const r = await pg.evaluate(mesurer); r.ok.push(['aucune erreur', e.length === 0, e[0] || '']); res.push([nom, r]); await pg.context().close();
}
let ok = true;
for (const [nom, r] of res) { console.log(`— ${nom} (Lames ${r.lames.map(x => x.toFixed(2)).join(' / ')})`); for (const [n, b, d] of r.ok) { ok &&= b; console.log(`  ${b ? '✔' : '✘'} ${n}${d ? ' — ' + d : ''}`); } }
v2: { const [a, b] = [res[0][1], res[1][1]]; const m = Math.abs(a.perte0 - b.perte0) <= 1e-9 && a.grandeur0 === b.grandeur0; ok &&= m; console.log(`${m ? '✔' : '✘'} à 0 Lames : même perte qu'avant (${a.perte0.toFixed(4)} et ${b.perte0.toFixed(4)} tr/min) et même grandeur des bots`); }
console.log(ok ? 'TOUT EST BON' : 'ÉCHEC'); await nav.close(); process.exit(ok ? 0 : 1);
