// 28/12 (Louis) : « il faut bien que les éclairs, la toile, la traînée de feu et le laser puissent faire des coups critiques. Et si on est à 100 % de
// critique et qu'on a de l'amplification, les dégâts sont doublés avec l'amplification. » Vraie physique (src/physics.js), Chrome sans réseau.
// Pour chaque source, gobelin et duel, à 0, 50 et 100 % de critique : moyenne = base × (1 + crit × (critMult − 1)) ; exemple de Louis ;
// feu identique à 30 et 60 images/s ; ancien jeu (globalThis.__CRIT_CONTACT_SEUL_28_12) identique à fe42d98, hasard figé.
// Lancer : node tests/critique-partout.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(racine, globales, graine) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  if (globales) await ctx.addInitScript(v => Object.assign(globalThis, v), globales);
  if (graine) await ctx.addInitScript(g => { let x = g >>> 0; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }, graine);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(racine, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(racine) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 }); return pg;
}
const imports = `(async () => { __tc2.acceleration = 0;
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), P = await I('./src/data/pieces.js'), cfg = await I('./src/config.js'), FX = await I('./src/pouvoirsFx.js');
  const reset = duel => { ph.viderToupies(); bugs.viderCafards(); bugs.viderToilesToupies?.(); ph.choisirTerrain(null); ph.modeDuel(!!duel); cfg.rayonArene(duel ? cfg.ARENE_R_DUEL_NEUTRE : cfg.ARENE_R_BASE); };
  const Tp = (achats = {}, camp = 'joueur', x = 0, z = 0) => { const t = ph.creerToupieJeu({ ...P.DEPART }, achats, camp, {}); ph.lancerToupie(t, x, z, 1, 0, 1); t.age = 1; t.vx = t.vz = 0; return t; };
  const gob = (x, z) => { const c = bugs.ajouterCafard({ vieBase: 1e9, type: 'cafard', x, z }) || bugs.cafards.at(-1); c.chute = 0; c.x = x; c.z = z; c.armure = 0; return c; };
  return { ph, bugs, P, cfg, FX, reset, Tp, gob }; })()`;
// ---------------------------------------------------------------- moyennes par source
const mesurer = async src => { const { ph, bugs, P, cfg, FX, reset, Tp, gob } = await eval(src); { let x = 12345; const h = Math.random; Math.random = () => { if (/generateUUID/.test(new Error().stack)) return h(); /* identifiants three.js : ils dépendent du nombre d'objets affichés, pas des règles */ x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; } // hasard figé, juste avant (le jeu tourne pendant le chargement)
  const E = ph.essaiCrit, r = [], cb = {};
  const crit = (t, p, m = 2) => { t.s.crit = p; t.s.critMult = m; };
  const N = 3000;
  // chaque fonction : une épreuve, renvoie les dégâts (gobelin : PV ; duel : rotation perdue)
  const sources = {
    'gobelin · coup': (p, m) => { reset(); const t = Tp(); crit(t, p, m); const c = gob(0.1, 0); return () => { const v = c.vie; E.frapperCafard(t, c, 1, cb, false, true); return v - c.vie; }; },
    'gobelin · Amplification': (p, m) => { reset(); const t = Tp(); crit(t, p, m); const c = gob(0.1, 0); return () => { const v = c.vie; E.frapperCafard(t, c, 1, cb, false, true, 0.5); return v - c.vie; }; },
    'gobelin · éclair en chaîne': (p, m) => { reset(); const t = Tp(); crit(t, p, m); t.s.eclair = 1; t.s.eclairRebonds = 1; t.s.eclairDegats = 0.5; const c = gob(0.1, 0), d = gob(0.15, 0);
      return () => { const v = d.vie; E.frapperCafard(t, c, 1, cb, false, true); return v - d.vie; }; }, // on ne mesure que l'éclair (sa base ne prend pas le critique du coup)
    'gobelin · arc (Bobine)': (p, m) => { reset(); const t = Tp({ arc: 10 }); crit(t, p, m); const c = gob(0.03, 0); return () => { const v = c.vie; E.tirerArc(t, cb); return v - c.vie; }; },
    'gobelin · laser': (p, m) => { reset(); const t = Tp({ laser: 10 }); crit(t, p, m); const c = gob(0, 0.1); return () => { const v = c.vie; t.laserDe = { x: -0.1, z: 0.1 }; t.x = 0.1; t.z = 0.1; E.nouveauSegment(t); E.lasers.at(-1).t = 0.2; t.x = t.z = 0; E.majLaser(0.001, cb); return v - c.vie; }; },
    'toile (force)': (p, m) => { reset(true); const t = Tp({ toile: 10 }); crit(t, p, m); return () => { E.lancerToile(t); FX.majPouvoirsFx(1); const w = bugs.toiles.at(-1); bugs.viderToilesToupies(); return w.force; }; },
    'duel · coup': (p, m) => { reset(true); const a = Tp(), b = Tp({}, 'adverse', 0.2, 0); crit(a, p, m); b.s.blocage = 0; return () => { b.rotation = b.rotationMax; E.frapperToupie(a, b, 0.5, a.rotation, cb, 'corps', true); return b.rotationMax - b.rotation; }; },
    'duel · Amplification': (p, m) => { reset(true); const a = Tp({ amplification: 10 }), b = Tp({}, 'adverse', 0.2, 0); crit(a, p, m); b.s.blocage = 0; return () => { b.rotation = b.rotationMax; a.charge = 2; E.frapperToupie(a, b, 0.5, a.rotation, cb, 'corps', true); return b.rotationMax - b.rotation; }; },
    'duel · arc (Bobine)': (p, m) => { reset(true); const a = Tp({ arc: 10 }), b = Tp({}, 'adverse', 0.05, 0); crit(a, p, m); return () => { b.rotation = b.rotationMax; E.tirerArc(a, cb); return b.rotationMax - b.rotation; }; },
    'duel · laser': (p, m) => { reset(true); const a = Tp({ laser: 10 }), b = Tp({}, 'adverse', 0, 0.1); crit(a, p, m); return () => { b.rotation = b.rotationMax; a.laserDe = { x: -0.1, z: 0.1 }; a.x = 0.1; a.z = 0.1; E.nouveauSegment(a); E.lasers.at(-1).t = 0.2; a.x = a.z = 0; E.majLaser(0.001, cb); return b.rotationMax - b.rotation; }; },
  };
  const ref = {};
  for (const [nom, fab] of Object.entries(sources)) for (const [p, m] of [[0, 2], [0.5, 2], [1, 2], [1, 2.5]]) {
    const f = fab(p, m); if (nom.startsWith('duel') && m === 2.5) continue; let s = 0; const n = p === 0 || p === 1 ? 40 : N; for (let i = 0; i < n; i++) s += f(); s /= n; f.fin?.();
    if (p === 0) ref[nom] = s; const k = 1 + p * (m - 1); r.push({ nom, p, m, moy: s, rapport: s / ref[nom], attendu: k });
  }
  // feu : un gobelin (ou une toupie) dans une flamme fixe pendant 4 s (2 s en duel depuis le 29/12 : le Feu y est plus fort, la toupie visée tombait avant la fin de la mesure), à 30 et 60 images/s
  const feu = (duelOui, p, fps, essais) => { let tot = 0;
    for (let e = 0; e < essais; e++) { reset(duelOui); const a = Tp({}, 'joueur', -0.12, 0); crit(a, p); a.s.feu = 0; a.s.feuDuree = 0;
      let cible, perte; if (duelOui) { cible = Tp({}, 'adverse', 0.1, 0); } else cible = gob(0.1, 0);
      E.nouvelleFlamme(0.1, 0, 0.04, 99, 1, a); const v0 = duelOui ? cible.rotation : cible.vie;
      // la toupie visée garde sa rotation (on ne mesure que le feu) : on retire l'usure naturelle mesurée sans flamme
      for (let i = 0; i < (duelOui ? 2 : 4) * fps; i++) { a.x = -0.12; a.z = 0; a.vx = a.vz = 0; if (duelOui) { cible.x = 0.1; cible.z = 0; cible.vx = cible.vz = 0; } ph.majToupies(1 / fps, cb); }
      perte = duelOui ? v0 - cible.rotation + (cible.feuCrit || 0) * p * (a.s.critMult - 1) /* reste de la dernière portion, reporté sur la brûlure suivante */ : v0 - cible.vie; E.flammes.length = 0; tot += perte; }
    return tot / essais; };
  const usure = fps => { reset(true); const a = Tp({}, 'joueur', -0.12, 0); a.s.feu = 0; a.s.feuDuree = 0; const b = Tp({}, 'adverse', 0.1, 0); const v0 = b.rotation; for (let i = 0; i < 2 * fps; i++) { a.x = -0.12; a.z = 0; a.vx = a.vz = 0; b.x = 0.1; b.z = 0; b.vx = b.vz = 0; ph.majToupies(1 / fps, cb); } return v0 - b.rotation; };
  const F = {};
  for (const duelOui of [false, true]) for (const fps of [30, 60]) { const u = duelOui ? usure(fps) : 0;
    for (const p of [0, 0.5, 1]) F[`${duelOui ? 'duel' : 'gobelin'}|${fps}|${p}`] = feu(duelOui, p, fps, p === 0.5 ? 40 : 2) - u; }
  return { r, F };
};
const ok = [], v = (nom, b, d = '') => { ok.push(b); console.log(`${b ? 'OK ' : 'ÉCHEC'} ${nom}${d ? ' — ' + d : ''}`); };
const pg = await page(R);
const { r, F } = await pg.evaluate(mesurer, imports);
const fmt = x => x.toFixed(3);
for (const e of r) v(`${e.nom}, ${e.p * 100} %${e.m !== 2 ? ` ×${e.m}` : ''}`, Math.abs(e.rapport - e.attendu) <= (e.p === 0.5 ? 0.06 : 0.002) * e.attendu, `× ${fmt(e.rapport)} (attendu ${fmt(e.attendu)})`);
for (const c of ['gobelin', 'duel']) {
  for (const fps of [30, 60]) { const b = F[`${c}|${fps}|0`]; v(`feu ${c} ${fps} img/s : 50 % → ×1,5, 100 % → ×2`, b > 0 && Math.abs(F[`${c}|${fps}|0.5`] / b - 1.5) < 0.08 && Math.abs(F[`${c}|${fps}|1`] / b - 2) < 0.03, `base ${b.toExponential(3)} ; ×${fmt(F[`${c}|${fps}|0.5`] / b)} ; ×${fmt(F[`${c}|${fps}|1`] / b)}`); }
  v(`feu ${c} : même résultat à 30 et 60 img/s`, Math.abs(F[`${c}|30|1`] / F[`${c}|60|1`] - 1) < 0.02 && Math.abs(F[`${c}|30|0`] / F[`${c}|60|0`] - 1) < 0.02, `${F[`${c}|30|1`].toExponential(4)} / ${F[`${c}|60|1`].toExponential(4)}`);
}
// exemple de Louis : 100 % de critique et de l'Amplification = coup ET bonus doublés
{ const g = r.find(e => e.nom === 'gobelin · Amplification' && e.p === 1 && e.m === 2), g0 = r.find(e => e.nom === 'gobelin · Amplification' && e.p === 0), d = r.find(e => e.nom === 'duel · Amplification' && e.p === 1), d0 = r.find(e => e.nom === 'duel · Amplification' && e.p === 0);
  v('Louis : 100 % + Amplification = tout doublé (gobelin, duel)', Math.abs(g.moy / g0.moy - 2) < 1e-6 && Math.abs(d.moy / d0.moy - 2) < 1e-6, `gobelin ${fmt(g0.moy)} → ${fmt(g.moy)} ; duel ${d0.moy.toExponential(3)} → ${d.moy.toExponential(3)}`); }
// en ligne : l'hôte affiche le 💥 et l'envoie avec sa position ; le feu est espacé (un 💥 par cible toutes les 0,6 s) ; hors duel en ligne, rien n'est envoyé
const L = await pg.evaluate(async src => { const { ph } = await eval(src), M = __tc2.partie, env = [], g = { ami: M.ami, type: M.type, phase: M.phase }; let pops = 0;
  const n = () => document.querySelectorAll('.pop.crit').length, avant = n();
  Object.assign(M, { ami: { hote: true, envoyer: m => env.push(m) }, type: 'duel', phase: 'jeu' });
  ph.critPouvoirFx.f(0.1, 0.2, 'arc', 'adverse'); for (let i = 0; i < 50; i++) ph.critPouvoirFx.f(0.1, 0.2, 'feu', 'adverse'); pops = n() - avant;
  M.ami = null; ph.critPouvoirFx.f(0.1, 0.2, 'laser', 'adverse'); Object.assign(M, g); return { env, pops }; }, imports);
v('en ligne : hôte = 1 💥 d\'éclair + 1 seul de feu pour 50 critiques, les deux envoyés à l\'invité', L.pops === 2 && L.env.length === 2 && L.env.every(m => m.type === 'fx' && m.k === 'crit' && m.d.x === 0.1 && m.d.z === 0.2), JSON.stringify(L));
await pg.context().close();
// ---------------------------------------------------------------- ancien jeu = fe42d98, hasard figé
const AV = path.join(os.tmpdir(), 'tc2-crit-fe42d98'); if (!fs.existsSync(path.join(AV, 'index.html'))) { fs.mkdirSync(AV, { recursive: true }); execSync(`git archive fe42d98 | tar -x -C "${AV.split(path.sep).join('/')}"`, { cwd: R, shell: 'bash' }); }
const partie = async src => { const { ph, bugs, P, cfg, FX, reset, Tp, gob } = await eval(src); { let x = 12345; const h = Math.random; Math.random = () => { if (/generateUUID/.test(new Error().stack)) return h(); /* identifiants three.js : ils dépendent du nombre d'objets affichés, pas des règles */ x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; } // hasard figé, juste avant (le jeu tourne pendant le chargement)
  const out = [], cb = { touche(c, t, d, k) { out.push('t' + d.toFixed(6) + k); }, tue(c, t, k) { out.push('x' + k); }, choc(a, b, p, bl, k) { out.push('c' + p.toFixed(6) + bl + k); } };
  const achats = { critique: 25, feu: 12, arc: 12, laser: 12, toile: 12, amplification: 12, lames: 5 };
  for (const duelOui of [false, true]) { reset(duelOui);
    const a = Tp(achats, 'joueur', -0.05, 0); a.vx = 0.6; a.vz = 0.25; let b = null;
    if (duelOui) { b = Tp(achats, 'adverse', 0.08, 0.02); b.vx = -0.5; b.vz = 0.1; } else for (let i = 0; i < 12; i++) gob(Math.cos(i) * 0.1, Math.sin(i) * 0.1);
    for (let i = 0; i < 900; i++) ph.majToupies(1 / 60, cb);
    out.push(a.rotation.toFixed(6), b ? b.rotation.toFixed(6) : bugs.cafards.map(c => c.vie.toFixed(3)).join(','));
  }
  return out;
};
const G = { __ARENE_110_30_12: true, __TOILE_ROTATION_30_12: true /* 30/12 : la toile ne prend plus de rotation */, __COUPS_AVANT_29_12: true, __DEGATS_ACHAT_AVANT_29_12: true, __PIECES_FORCE_AVANT_29_12: true, __CRIT_CONTACT_SEUL_28_12: true, __AMPLI_FX_AVANT_28_12: true, __CHOCS_AVANT_29_12: true /* chocs élastiques, venus après */ }; // l'ancienne animation de l'Amplification tirait elle aussi au hasard : sans elle, les tirages se décalent
const [p1, p2] = [await page(R, G, 12345), await page(AV, null, 12345)];
const [o1, o2] = [await p1.evaluate(partie, imports), await p2.evaluate(partie, imports)];
v('interrupteur : même partie que fe42d98 (gobelins + duel, 2 × 15 s, hasard figé)', o1.length > 20 && JSON.stringify(o1) === JSON.stringify(o2), `${o1.length} évènements ; ${o1.at(-1)} / ${o2.at(-1)}`);
const p3 = await page(R, null, 12345), o3 = await p3.evaluate(partie, imports);
v('sans interrupteur : la partie change (critiques des pouvoirs)', JSON.stringify(o3) !== JSON.stringify(o2));
await nav.close();
console.log(`${ok.filter(Boolean).length}/${ok.length} OK`); process.exit(ok.every(Boolean) ? 0 : 1);
