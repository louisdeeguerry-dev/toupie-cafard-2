// 27/12 (Louis : « quand j'améliore l'élan, je veux pas que le coup de pouce soit amélioré aussi ») : la poussée du Coup de pouce = part × élan DE BASE.
// Vrai jeu, réseau coupé : la vitesse AJOUTÉE par le geste est identique avec 0, 10 et 20 points d'Élan, en jauge faible, pleine et parfaite, contre les
// gobelins et en duel (les deux camps) ; seule la stat Coup de pouce la change. Usage : node tests/pouce-elan-de-base.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(path.join(process.argv[2], 'package.json'))('playwright-core'), R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function mesurer(globales) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } }); await ctx.addInitScript(v => Object.assign(globalThis, v), globales);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort(); const p = decodeURIComponent(u.pathname);
    if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 });
  const r = await pg.evaluate(async () => {
    __tc2.acceleration = 0; const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
    const ph = await I('./src/physics.js'), st = await I('./src/stats.js'), P = await I('./src/data/pieces.js'), out = [];
    const niv = Object.fromEntries(Object.values(P.DEPART).map(p => [p, 1]));
    for (const [ou, camp, duel] of [['gobelins', 'joueur', false], ['duel, joueur', 'joueur', true], ['duel, adversaire', 'adverse', true]])
      for (const pouce of [0, 10]) for (const elan of [0, 10, 20]) for (const [jauge, p] of [['faible', 0.1], ['pleine', 1], ['parfaite', 1.25]]) {
        ph.viderToupies(); ph.modeDuel(duel); const t = ph.creerToupieJeu({ ...P.DEPART }, { elan, pouce }, camp, niv, duel ? { duel: true } : {});
        ph.lancerToupie(t, 0, 0.1, 0.3, -1, p); const vx = t.vx, vz = t.vz, n = ph.coupDePouce([t], 1, 1), encore = ph.coupDePouce([t], 1, 1);
        out.push({ ou, pouce, elan, jauge, n, encore, lancer: 100 * Math.hypot(vx, vz), ajout: 100 * Math.hypot(t.vx - vx, t.vz - vz), attendu: 100 * Math.max(0, t.s.pouce) * st.calculer({}).vitesse, affiche: st.CONCRET.pouce.v(t.s) });
      }
    ph.viderToupies(); return out; });
  await ctx.close(); return r;
}
let rate = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) rate++; };
const n1 = x => x.toFixed(1), neuf = await mesurer({}), vieux = await mesurer({ __POUCE_ELAN_LANCER_27_12: true });
for (const pouce of [0, 10]) { const L = neuf.filter(x => x.pouce === pouce), a = L.map(x => x.ajout), mi = Math.min(...a), ma = Math.max(...a);
  ok(ma - mi < 1e-6, `${pouce} point de Coup de pouce : +${n1(mi)} cm/s dans les ${L.length} cas (lancers de ${n1(Math.min(...L.map(x => x.lancer)))} à ${n1(Math.max(...L.map(x => x.lancer)))} cm/s)`);
  ok(L.every(x => Math.abs(x.ajout - x.attendu) < 1e-6 && Math.abs(x.ajout - x.affiche) < 1e-6), '  égal à part × élan d\'une toupie sans point, et à la valeur affichée'); }
ok(neuf.find(x => x.pouce === 10).ajout > neuf.find(x => !x.pouce).ajout, 'la stat Coup de pouce renforce toujours le geste');
ok(neuf.every(x => x.n === 1 && x.encore === 0), 'un seul geste par lancer');
const v = (e, j) => vieux.find(x => x.ou === 'gobelins' && !x.pouce && x.elan === e && x.jauge === j).ajout;
ok(v(20, 'pleine') > 1.5 * v(0, 'pleine') && v(0, 'parfaite') > v(0, 'pleine'), `interrupteur __POUCE_ELAN_LANCER_27_12 : l'ancien calcul revient (${n1(v(0, 'pleine'))} / ${n1(v(10, 'pleine'))} / ${n1(v(20, 'pleine'))} cm/s à 0 / 10 / 20 points d'Élan ; ${n1(v(0, 'parfaite'))} au parfait)`);
const m = fs.readFileSync(path.join(R, 'src/match.js'), 'utf8').split('\n').filter(l => /vPouce0/.test(l) && !/const ratio/.test(l)); // en ligne, hôte et invité passent par coupDePouce (physics.js)
ok(!m.length, 'match.js (bots, duel en ligne) ne recalcule pas la poussée lui-même');
await nav.close(); console.log(rate ? `✘ ${rate} échec(s)` : '✔ tout est bon'); process.exit(rate ? 1 : 0);
