// 29/12 (Louis : « valeur du cumul pièces pouvant descendre sous 0 ») : pire assemblage, stat par stat, budgets 2,452 / 3,07 / 3,68 (et avec le rabot d'avant).
// 1. en calcul : la dette (pièces −5 + achats 3 = −2) pour TOUTES les stats, les bornes physiques, les coups jamais négatifs ;
// 2. si on donne le dossier de playwright-core : vraie physique dans un Chrome sans fenêtre (un lancer contre des gobelins et un duel par pire assemblage, avec
//    Engrenage double (Hydre) + Jumelle + Escargot blindé) : aucun NaN, aucune erreur ; puis atelier et boutique avec des stats négatives, captures PC et Pixel 7.
// Lancer : node tests/pieces-sous-zero.mjs [dossier de playwright-core] [dossier des captures]    (aucun réseau, aucune vraie sauvegarde ; ECRAN_SEUL=1 saute la physique)
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const [mode, sortie = 'apercus/pieces-sous-zero'] = process.argv.slice(2), MOI = fileURLToPath(import.meta.url), R = path.resolve(path.dirname(MOI), '..');
const BUDGETS = [2.452272, 3.07, 3.68], AUG = { jumelle: 1, multi: 1, inertie: 1, endurance: 0.5, elan: -1 }; // Jumelle + Escargot blindé (src/data/augmentes.js) + un Multi-lancer
function pires(P, S) { // le pire assemblage de chaque stat (niveau 5), sans puis avec l'Engrenage double
  const r = []; for (const st of S.STATS) for (const hydre of [false, true]) { const eq = { ...P.DEPART }; let t = 0;
    for (const sl of P.SLOTS) { let m = 0; for (const p of P.PIECES) { if (p.slot !== sl.id) continue; const v = P.niveauxPiece(p, 5)[st.id] || 0; if (v < m) { m = v; eq[sl.id] = p.id; } } t += m; }
    if (!t) continue; if (hydre) eq.engrenage = 'engrenage-double'; r.push({ stat: st.id, hydre, eq, niv: Object.fromEntries(Object.values(eq).map(id => [id, 5])) }); }
  return r; }
if (mode === 'enfant') {
  globalThis.__BUDGET_POINTS = +process.argv[3]; if (process.argv[4] === 'avant') globalThis.__PIECES_PLANCHER_AVANT_29_12 = true;
  const P = await import('../src/data/pieces.js'), S = await import('../src/stats.js'), C = await import('../src/combat.js'), avant = P.PIECES_PLANCHER; let n = 0, sous = 0, coups = 0;
  const fini = (o, q) => { for (const [k, v] of Object.entries(o)) if (typeof v === 'number') assert.ok(!Number.isNaN(v) && Math.abs(v) < 1e6, `${q} : ${k} = ${v}`); };
  for (const { stat, hydre, eq, niv } of pires(P, S)) {
    const q = `${stat}${hydre ? ' + Engrenage double' : ''}`, l0 = S.niveauxToupie(eq, {}, niv); n++;
    for (const st of S.STATS) { const l3 = S.niveauxToupie(eq, { [st.id]: 3 }, niv); assert.ok(Math.abs((l3[st.id] || 0) - (l0[st.id] || 0) - 3) < 1e-9, `${q} : dette de ${st.id}`); }
    if ((l0[stat] || 0) < 0) sous++;
    for (const ach of [{}, AUG]) { const s = S.statsToupie(eq, ach, niv); fini(s, q);
      if (!avant) { for (const [k, [lo, hi]] of Object.entries(S.BORNES_PHYSIQUES)) assert.ok(s[k] >= lo && s[k] <= hi, `${q} : ${k} = ${s[k]} hors bornes`); assert.ok(s.masse > 0 && s.rayon > 0 && s.vitesse > 0 && s.tours > 0); }
      for (const v of [0, 0.5, 2]) for (const w of [0, 300, 900]) { const d = C.degats(1, v, w, S.poidsCoup(s), s.lames); assert.ok(d >= 0, q + ' : coup négatif'); coups++; } assert.ok(S.coupCafard(s) >= 0 && S.forceFeu(s, 0) >= 0); }
    for (const st of S.STATS) { const b = S.bornerPhysique(S.calculer(l0)), t = st.fmt(b); assert.ok(!/NaN|undefined|Infinity|\+−|\+-|--/.test(t), `${q} : texte de ${st.id} « ${t} »`); assert.ok(S.detteStat(st.id, l0) >= 0); }
  }
  if (!avant) { // −5 + 3 = −2, stat par stat ; poids et lames négatifs retirent des dégâts
    assert.ok(C.degats(1, 1, 600, -0.13, 1) < C.degats(1, 1, 600, 0, 1) && C.degats(1, 1, 600, 1, -0.5) < C.degats(1, 1, 600, 1, 0)); assert.equal(C.degats(1, 0, 0, -1, -1), 0);
    const x = { poids: -40 }, s = S.bornerPhysique(S.calculer(x)); assert.ok(S.poidsCoup(s) < 0 && s.masse > 0, 'poids sous 0 : retire des dégâts, masse physique positive');
    const dette = S.detteStat('puissance', { puissance: -60 }); assert.ok(dette > 0 && S.bornerPhysique(S.calculer({ puissance: -60 + dette + 0.1 })).tours > S.bornerPhysique(S.calculer({ puissance: -60 })).tours, 'la dette remboursée, la stat remonte');
  }
  console.log(`${avant ? 'rabot d’avant' : 'sans rabot  '} budget ${P.BUDGET_POINTS} : ${n} pires assemblages, ${sous} totaux négatifs, ${coups} coups ≥ 0`); process.exit(0);
}
let echecs = 0;
for (const b of BUDGETS) for (const a of ['', 'avant']) { const x = spawnSync(process.execPath, [MOI, 'enfant', b, a], { encoding: 'utf8' }); if (x.status) { echecs++; console.log('ÉCHEC', b, a, x.stderr.split('\n').find(l => /Error/.test(l))); } else console.log('ok', x.stdout.trim()); }
if (!mode) process.exit(echecs ? 1 : 0);

const { chromium, devices } = createRequire(path.join(mode, 'package.json'))('playwright-core'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const ok = (nom, c, d = '') => { if (!c) echecs++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const EQ = { base: 'base-pendule', couronne: 'couronne-large', pointe: 'pointe-caoutchouc', ame: 'ame-flamme', engrenage: 'engrenage-double', ressort: 'ressort-poussoir' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function ouvrir({ mobile = false, langue = 'fr', budget, equipe = null }) {
  const ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1 });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return rt.abort(); let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    if (p.endsWith('/src/comptes-config.js')) return rt.fulfill({ status: 200, contentType: T['.js'], body: fs.readFileSync(f, 'utf8').replace(/https:\/\/[a-z0-9]+\.supabase\.co/g, '') });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(({ langue, budget, equipe }) => { globalThis.__BUDGET_POINTS = budget; localStorage.setItem('tc2-langue', langue);
    const e = equipe && { equipe, collection: Object.fromEntries(Object.values(equipe).map(id => [id, 30])), niveauxPieces: Object.fromEntries(Object.values(equipe).map(id => [id, 5])) };
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, ...e })); }, { langue, budget, equipe });
  await p.goto('https://toupieroyale.fr/', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await p.waitForTimeout(2000);
  return { ctx, p, err };
}
// vraie physique
for (const budget of process.env.ECRAN_SEUL ? [] : BUDGETS) { const { ctx, p, err } = await ouvrir({ budget });
  try { const r = await p.evaluate(async ({ AUG, src }) => {
    const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, M = f => import(new URL(im[f] || f, location.origin + '/').href);
    const [ph, bugs, st, cfg, P, CAF] = await Promise.all(['./src/physics.js', './src/bugs.js', './src/stats.js', './src/config.js', './src/data/pieces.js', './src/data/cafards.js'].map(M)); __tc2.acceleration = 0;
    const pires = (0, eval)('(' + src + ')')(P, st), dt = 0.008, mauvais = [], total = { lancers: 0, duels: 0, pas: 0, chocs: 0, tues: 0, vmax: 0 };
    const voir = (l, q) => { total.pas++; for (const t of l) { for (const k of ['x', 'z', 'vx', 'vz', 'rotation']) if (!Number.isFinite(t[k])) { mauvais.push(q + ' ' + k); return false; } if (t.rotation < 0 && ph.enJeu(t)) mauvais.push(q + ' rotation < 0'); total.vmax = Math.max(total.vmax, Math.hypot(t.vx, t.vz)); } return true; };
    const tas = (o, camp, ach, duel) => Array.from({ length: st.statsToupie(o.eq, ach, o.niv).toupies }, () => ph.creerToupieJeu(o.eq, ach, camp, o.niv, { duel }));
    const lance = (g, haut) => { const x = 0.1, z = cfg.railZ(x, haut) * 0.92, a = Math.atan2(-z, -x); g.forEach((t, i) => ph.lancerToupie(t, x + (i - (g.length - 1) / 2) * 0.03, z, Math.cos(a + i * 0.2), Math.sin(a + i * 0.2), 1)); };
    const neutre = { eq: { ...P.DEPART }, niv: {} };
    for (const o of pires) for (const ach of [{}, AUG]) { const q = o.stat + (o.hydre ? '+double' : '') + (ach.jumelle ? '+augmentes' : '');
      ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
      const s = st.statsToupie(o.eq, ach, o.niv); CAF.especesVague(Math.max(1, cfg.CAFARDS.capacite + Math.round(s.nid)), 3).forEach((type, i) => bugs.ajouterCafard({ vieBase: 5, type, dore: false, delai: i * 0.05 }));
      const g = tas(o, 'joueur', ach, false); let t = 0; for (; t < 1; t += dt) bugs.majCafards(dt, t, []); lance(g, false); total.lancers++;
      for (const f = t + 12; t < f && g.some(ph.enJeu); t += dt) { bugs.majCafards(dt, t, g.filter(ph.enJeu)); ph.majToupies(dt, { tue() { total.tues++; } }); if (!voir(g, q)) break; }
      for (const autre of [neutre, o]) { ph.viderToupies(); bugs.viderCafards(); ph.modeDuel(true); cfg.rayonArene(0.35); const a = tas(o, 'joueur', ach, true), b = tas(autre, 'adverse', {}, true); lance(a, false); lance(b, true); total.duels++;
        for (let u = 0; u < 15 && a.some(ph.enJeu) && b.some(ph.enJeu); u += dt) { ph.majToupies(dt, { choc() { total.chocs++; } }); if (!voir([...a, ...b], 'duel ' + q)) break; } }
      await new Promise(r => setTimeout(r, 0)); }
    return { mauvais: [...new Set(mauvais)].slice(0, 10), total }; }, { AUG, src: pires.toString() });
    ok(`physique, budget ${budget} : ni NaN ni rotation négative`, !r.mauvais.length && r.total.duels > 100 && r.total.chocs > 50, r); } catch (e) { ok(`physique ${budget} (plantage)`, false, e.message.slice(0, 400)); }
  ok(`physique ${budget} : aucune erreur dans la page`, !err.length, err.slice(0, 4)); await ctx.close(); }
// atelier, boutique, partie et duel à l'écran
const ABSURDE = /NaN|undefined|Infinity|\+−|−−/;
for (const [mobile, langue] of [[false, 'fr'], [true, 'fr'], [true, 'en']]) { const Q = `${mobile ? 'Pixel 7' : 'PC'} ${langue}`, { ctx, p, err } = await ouvrir({ mobile, langue, budget: 3.68, equipe: EQ });
  try { await p.evaluate(() => __tc2.allerA('atelier')); await p.waitForTimeout(3000);
    await p.evaluate(() => [...document.querySelectorAll('#atelier button')].find(b => /^(Ouvrir|Open)/.test(b.innerText.trim()))?.click()); await p.waitForTimeout(2500);
    if (mobile) await p.evaluate(() => document.querySelector('#atelier .sb')?.scrollIntoView({ block: 'center' }));
    const l = await p.evaluate(() => [...document.querySelectorAll('#atelier .sb[data-stat]')].map(e => ({ id: e.dataset.stat, neg: e.classList.contains('negatif'), txt: e.innerText.replace(/\s+/g, ' '), info: e.dataset.info })));
    const neg = l.filter(x => /total : −/.test(x.info)); ok(`${Q} atelier : vrais totaux négatifs, sans texte absurde`, neg.length > 3 && !l.some(x => ABSURDE.test(x.txt + x.info)), neg.map(x => x.txt + ' | ' + x.info.split('\n').slice(0, 2).join(' / ').slice(0, 150)));
    const e = p.locator('#atelier .sb[data-info*="total : −"]:visible').first(); if (await e.count()) { mobile ? await e.tap() : await e.hover(); await p.waitForTimeout(400); }
    const bulle = await p.evaluate(() => document.getElementById('infobulle').innerText); ok(`${Q} atelier : infobulle avec le vrai total`, /total ?: −\d/.test(bulle), bulle.slice(0, 200) || 'aucune infobulle ouverte'); if (langue === 'fr' || mobile) await p.screenshot({ path: path.join(SORTIE, `atelier-${mobile ? 'pixel7' : 'pc'}${langue === 'en' ? '-en' : ''}.png`) });
    await p.evaluate(() => { __tc2.demarrerTest(1); __tc2.acceleration = 8; const o = ['puissance', 'elan', 'poids', 'precision'].map(id => ({ id, rarete: 'commune' })); Object.defineProperty(__tc2.partie, 'offres', { configurable: true, get: () => o, set() {} }); });
    let bout = false; for (let i = 0; i < 120 && !bout; i++) { await p.evaluate(() => { try { __tc2.lancerDirect(0, 0, -1, 1); } catch { /* pas encore prêt */ } }); await p.waitForTimeout(700); bout = await p.evaluate(() => !!document.querySelector('#bilanContenu .offre')); }
    ok(`${Q} : une manche entière, puis la boutique`, bout);
    if (bout) { const r = await p.evaluate(() => [...document.querySelectorAll('#bilanContenu .offre')].map(x => x.innerText.replace(/\s+/g, ' '))); await p.screenshot({ path: path.join(SORTIE, `boutique-${mobile ? 'pixel7' : 'pc'}${langue === 'en' ? '-en' : ''}.png`) }); await p.evaluate(() => { delete __tc2.partie.offres; }); ok(`${Q} boutique : offres sans texte absurde`, r.length && !r.some(x => ABSURDE.test(x)), r); }
    await p.evaluate(() => { __tc2.demarrerTest(3); __tc2.acceleration = 6; }); for (let i = 0; i < 25; i++) { await p.evaluate(() => { try { __tc2.lancerDirect(0, 0, -1, 1); } catch { /* pas encore prêt */ } }); await p.waitForTimeout(700); }
    ok(`${Q} : duel joué`, await p.evaluate(() => __tc2.partie.manche >= 3), await p.evaluate(() => ({ manche: __tc2.partie.manche, phase: __tc2.partie.phase })));
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 300)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 4)); await ctx.close(); }
await nav.close(); console.log(echecs ? `${echecs} échec(s)` : 'tout est bon'); process.exit(echecs ? 1 : 0);
