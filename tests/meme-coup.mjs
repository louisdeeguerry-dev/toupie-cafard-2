// 28/12 (Louis : même force de coup en duel et contre les gobelins, vie des gobelins augmentée d'autant) : PREUVE D'ÉGALITÉ, en vraie physique,
// aux mêmes tirages. Pour chaque source de dégâts prise seule : mêmes coups, mêmes morts au même pas, même part de vie retirée à chaque coup, même argent ;
// et mêmes duels. Un écart = une source oubliée (config.js, RAPPORT_COUP). Ancien : globalThis.__COUP_DIFFERENT_AVANT_28_12 = true
// Lancer : node tests/meme-coup.mjs <dossier playwright-core> [--avant=<copie du jeu d'avant>] [--n=6]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), opt = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '').split('=')));
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core'), N = +(opt.n || 6);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(R, globales) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  await ctx.addInitScript(v => { const h = Math.random; globalThis.__alea = () => h(); Object.assign(globalThis, v); }, globales || {});
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    let corps = fs.readFileSync(f); if (/^\/(vendor\/three\.module|src\/(fx|decorTerrains|ambiance3d|audio|pouvoirsFx))\.js$/.test(p)) corps = corps.toString().replaceAll('Math.random()', 'globalThis.__alea()'); // les effets visuels ne prennent pas les tirages fixes
    if (p === '/vendor/three.module.js') { corps = corps.toString(); const a = /(class AnimationMixer [\s\S]*?\n\tupdate\( deltaTime \) \{)/; if (!a.test(corps)) throw new Error('AnimationMixer introuvable'); corps = corps.replace(a, '$1 return this; '); } // pas d'animation des gobelins : aucun effet sur les résultats
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: corps }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 });
  await pg.evaluate(() => { __tc2.acceleration = 0; window.requestAnimationFrame = () => 0; }); return pg;
}
// Chaque source SEULE (points), puis tout ensemble
const SOURCES = { contact: {}, Lames: { lames: 30 }, 'Lames déployables': { deploie: 12, lames: 10 }, 'Coup critique': { critique: 25 }, Poids: { poids: 25 }, Rotation: { puissance: 25 }, Élan: { elan: 25 }, 'Arc électrique': { arc: 15 }, 'Arc + Lames': { arc: 12, lames: 20 }, Laser: { laser: 15 }, 'Laser + Lames': { laser: 12, lames: 20 },
  'Traînée de feu': { feu: 20 }, 'Feu + Lames + Poids': { feu: 15, lames: 15, poids: 15 }, Amplification: { amplification: 15 }, 'Amplification + Critique': { amplification: 12, critique: 20 }, 'Toile': { toile: 12 }, Tourbillon: { tornade: 15 }, 'Second souffle': { souffle: 15 }, 'Coup de pouce': { pouce: 15 }, 'argent (Prime, Combo, Trèfle)': { prime: 8, combo: 8, chance: 8 }, Nid: { nid: 6 }, 'Lames négatives': { lames: -15 },
  'propagation (réglage forcé)': { __force: { eclair: 0.6, eclairRebonds: 3, eclairDegats: 0.5 } }, 'augmente Répulsif': { __aug: ['insecticide'] }, 'augmente Répulsif industriel': { __aug: ['insecticide-industriel'] }, 'augmentes + Critique + Arc': { critique: 15, arc: 10, __aug: ['insecticide', 'exterminateur-total'] },
  'tout ensemble': { lames: 10, critique: 10, arc: 8, laser: 8, feu: 8, amplification: 8, tornade: 5, deploie: 5, pouce: 5, souffle: 5, __aug: ['insecticide'] } };
const jouer = async ([pts0, graine]) => {
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const [ph, bugs, S, cfg, CAF, P, AU] = await Promise.all(['physics', 'bugs', 'stats', 'config', 'data/cafards', 'data/pieces', 'augmentes'].map(x => I(`./src/${x}.js`)));
  const { __force, __aug, ...pts } = pts0, hasard = Math.random, dt = 1 / 60; let g = graine; const semer = x => { g = x >>> 0; }; Math.random = () => { g = (g + 0x6D2B79F5) >>> 0; let t = g; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const joueur = { aug: { ids: __aug || [], etat: {} } }, arme = t => { Object.assign(t.s, __force || {}); t.s.multCafards = AU.modAug(joueur, 'cafards'); t.s.plusCafards = AU.plusAug(joueur, 'cafards'); return t; };
  const out = { gob: [], duel: [] };
  for (const e of [1, 4, 8]) { // gobelins : 2 lancers de suite sur les mêmes gobelins (les blessés restent)
    semer(graine * 1000 + e); ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
    const s = S.statsToupie({ ...P.DEPART }, pts, {}), vieBase = cfg.CAFARDS.vieCafard(1, e), num = new Map(), L = []; let T = 0, or = 0, rang = 0, der = -99, pas = 0;
    CAF.especesVague(Math.max(1, cfg.CAFARDS.capacite + Math.round(s.nid)), e).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: Math.random() < s.chanceDore, delai: i * 0.05 })); for (let k = 0; k < 60; k++) { bugs.majCafards(dt, T, []); T += dt; } bugs.cafards.forEach((c, i) => num.set(c, i));
    for (let l = 0; l < 2; l++) { ph.viderToupies(); const t = arme(ph.creerToupieJeu({ ...P.DEPART }, pts, 'joueur', {}, {})), a = Math.random() * 6.283, x = -Math.cos(a) * cfg.ARENE_R * 0.6, z = -Math.sin(a) * cfg.ARENE_R * 0.6; ph.lancerToupie(t, x, z, Math.cos(a + 0.2), Math.sin(a + 0.2), 1);
      const cb = { touche(c, q, d, crit) { L.push([pas, num.get(c), c.vie / c.vieMax, d / c.vieMax, crit ? 1 : 0]); }, tue(c, q, crit) { rang = T - der < s.comboFenetre ? rang + 1 : 1; der = T; const v = S.gainGobelin(cfg.CAFARDS.prime * cfg.CAFARDS.primeEtape(e) * (c.t.prime || 1), s, c.dore, rang); or += v; L.push([pas, num.get(c), -1, c.vie / c.vieMax, crit ? 1 : 0]); } };
      for (let k = 0; k < 1500 && ph.enJeu(t); k++) { pas++; if (k === 120) ph.coupDePouce([t], Math.cos(a + 2), Math.sin(a + 2)); bugs.majCafards(dt, T, [t]); ph.majToupies(dt, cb); T += dt; } L.push([pas, -1, t.rotation / 600, or, 0]); }
    out.gob.push({ L, or, vie: bugs.cafards.map(c => c.vie / c.vieMax) });
  }
  { // duel contre une toupie de base
    semer(graine * 1000 + 77); ph.viderToupies(); bugs.viderCafards(); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE); const R = cfg.ARENE_R, a = arme(ph.creerToupieJeu({ ...P.DEPART }, pts, 'joueur', {}, {})), b = ph.creerToupieJeu({ ...P.DEPART }, { lames: 5, amplification: 5 }, 'adverse', {}, {}); ph.lancerToupie(a, -R * 0.6, 0, 1, 0.15, 1); ph.lancerToupie(b, R * 0.6, 0, -1, 0.1, 1);
    let k = 0; for (; k < 3000 && ph.enJeu(a) && ph.enJeu(b); k++) { ph.majToupies(dt, { choc() {} }); if (k % 30 === 0) out.duel.push([a.rotation, b.rotation]); } out.duel.push([k, ph.enJeu(a) ? 1 : 0], [a.rotation, b.rotation]);
  }
  Math.random = hasard; return out;
};
const cas = Object.entries(SOURCES).flatMap(([nom, pts]) => Array.from({ length: N }, (_, i) => ({ nom, a: [pts, i + 1] })));
const passe = async (R, globales, extra) => { const err = [], P = await Promise.all([0, 1].map(() => page(R, { ...globales, ...extra }))), res = []; for (let k = 0; k < 2; k++) for (const pg of P) { await pg.evaluate(jouer, [SOURCES['tout ensemble'], 99]); await pg.evaluate(jouer, [{ toile: 10, nid: 10, laser: 10, feu: 10 }, 98]); await pg.waitForTimeout(1500); } /* échauffement : les modèles chargés et les objets créés une seule fois ne décalent plus les tirages */ P.forEach(p => p.on('pageerror', e => err.push(e.message))); await Promise.all(P.map(async (pg, j) => { for (let k = j; k < cas.length; k += P.length) { res[k] = await pg.evaluate(jouer, cas[k].a); } })); for (const p of P) await p.context().close(); if (err.length) throw new Error(err[0]); return res; };
// écart le plus grand entre deux relevés ; Infinity si la suite des coups n'est pas la même
const ecart = (x, y) => { if (typeof x === 'number') return Math.abs(x - y) || 0; const k = Object.keys(x); if (k.length !== Object.keys(y).length) return Infinity; let m = 0; for (const c of k) m = Math.max(m, ecart(x[c], y[c])); return m; };
let ok = true; const ANC = { __COUP_DIFFERENT_AVANT_28_12: true };
for (const [titre, extra] of [['jeu d\'aujourd\'hui', {}], ...(opt.anciens ? [['ancien feu', { __FEU_AVANT_26_12: true }], ['anciennes multiplications', { __MULTIPLICATIONS_27_12: true }], ['anciens dégâts du 20/12', { __DEGATS_AVANT_21_12: true }], ['anciens combats du 18/12', { __COMBAT_AVANT_19_12: true }]] : [])]) {
  const n = await passe(ICI, {}, extra), a = await passe(ICI, ANC, extra), orig = opt.avant ? await passe(path.resolve(opt.avant), {}, extra) : null;
  console.log(`— ${titre} : ${N} tirages par source, étapes 1, 4 et 8, 2 lancers, + 1 duel${orig ? ' ; interrupteur comparé au jeu d\'avant' : ''}`);
  for (const nom of Object.keys(SOURCES)) { const K = cas.map((c, i) => (c.nom === nom ? i : -1)).filter(i => i >= 0), eg = Math.max(...K.map(i => ecart(n[i].gob, a[i].gob))), ed = Math.max(...K.map(i => ecart(n[i].duel, a[i].duel))), eo = orig ? Math.max(...K.map(i => ecart(a[i], orig[i]))) : 0, coups = K.reduce((s, i) => s + n[i].gob.reduce((q, r) => q + r.L.filter(l => l[1] >= 0).length, 0), 0), morts = K.reduce((s, i) => s + n[i].gob.reduce((q, r) => q + r.L.filter(l => l[2] === -1).length, 0), 0), or = r => K.reduce((s, i) => s + r[i].gob.reduce((q, x) => q + x.or, 0), 0);
    const b = eg < 1e-9 && ed < 1e-6 && eo === 0 && morts > 0; ok &&= b; console.log(`  ${b ? '✔' : '✘'} ${nom} : ${coups} coups, ${morts} morts, ${or(n).toFixed(2)} 💰 (avant ${or(a).toFixed(2)}) ; écart gobelins ${eg.toExponential(1)}, duel ${ed.toExponential(1)}${orig ? `, interrupteur ${eo}` : ''}`); }
}
console.log(ok ? 'TOUT EST BON' : 'ÉCHEC'); await nav.close(); process.exit(ok ? 0 : 1);
