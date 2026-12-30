// Couronne à deux réacteurs et arène carrée réduite, en vraie page (30/12). Chrome à part, réseau bloqué, sauvegarde d'essai.
// node outils/double-pouce-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(path.join(process.argv[2], 'package.json'))('playwright-core'), CAP = process.argv[3];
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); if (CAP) fs.mkdirSync(CAP, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let ko = 0; const ok = (nom, c, d = '') => { if (!c) ko++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
try { for (const mobile of [false, true]) {
  const ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1 }), ou = mobile ? 'téléphone' : 'PC';
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return rt.abort();
    let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    return !f.startsWith(R) || !fs.existsSync(f) ? rt.fulfill({ status: 404, body: '' }) : rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { globalThis.__SANS_COMPTEUR_26_12 = true; localStorage.setItem('tc2-langue', 'fr'); localStorage.setItem('tc2-aide-pouce-27-12', '1');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: ['rebond'], terrain: 'rebond', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0,
      collection: { 'couronne-reacteurs': 1 }, equipe: { base: 'base-standard', couronne: 'couronne-reacteurs', pointe: 'pointe-standard', ame: 'ame-vide', engrenage: 'engrenage-standard', ressort: 'ressort-standard' }, niveauxPieces: {} })); });
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2500);
  // un vrai duel sur l'arène carrée
  const g = await p.evaluate(async () => {
    const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, imp = f => import(new URL(im['./src/' + f] || './src/' + f, location.origin + '/').href);
    const M = await imp('match.js'), C = await imp('config.js'); window.__M = M; const P = window.__tc2.partie;
    window.__tc2.demarrerTest(3); await new Promise(r => setTimeout(r, 2500));
    P.joueurs.forEach((j, i) => { j.terrain = i ? 'aucun' : 'rebond'; if (i) j.niveaux = {}; }); window.__tc2.sansPresentation = true; M.commencerManche(); await new Promise(r => setTimeout(r, 1500));
    return { type: P.type, R: C.ARENE_R, B: C.BORD_R, rail: C.RAIL_R };
  });
  const surface = 4 * g.B * g.B / (Math.PI * g.R * g.R);
  ok(`${ou} : carré et rond de même surface`, Math.abs(surface - 1) < 1e-6, { ...g, surface });
  for (let i = 0; i < 60 && !await p.evaluate(() => { const P = window.__tc2.partie; if (P.phase === 'jeu' && !P.monLancer && !P.lachees) try { window.__tc2.lancerDirect(0.02, 0.4, -1, 0.9); } catch {} return !!P.lachees; }); i++) await p.waitForTimeout(250);
  await p.waitForTimeout(150);
  const lire = () => p.evaluate(() => { const P = window.__tc2.partie, t = P.mesToupies[0]; return { texte: document.getElementById('pouceRepere').textContent, pouces: t?.s.pouces, r: +(100 * t?.s.rayon).toFixed(2), v: t && [t.vx, t.vz], faits: t?.poucesFaits, etat: window.__pouceEtat() }; });
  const a = await lire(); if (CAP) await p.screenshot({ path: path.join(CAP, `duel-${mobile ? 'tel' : 'pc'}.png`) });
  const geste = () => p.evaluate(() => { const t = window.__tc2.partie.mesToupies[0], v = [t.vx, t.vz], r = window.__M.utiliserPouce(1, 0); return { r, dv: +(t.vx - v[0]).toFixed(3) }; });
  const g1 = await geste(); await p.waitForTimeout(120); const b = await lire(), g2 = await geste(); await p.waitForTimeout(120); const c = await lire(), g3 = await geste();
  ok(`${ou} : repère ×2, ×1, utilisé`, /×2/.test(a.texte) && /×1/.test(b.texte) && /utilisé/.test(c.texte), [a.texte, b.texte, c.texte]);
  ok(`${ou} : 2 gestes acceptés, le 3e refusé, même élan`, g1.r && g2.r && !g3.r && g1.dv > 0.2 && Math.abs(g1.dv - g2.dv) < 1e-3, [g1, g2, g3]);
  ok(`${ou} : toupie rétrécie`, a.r < 3.6, a.r);
  let hors = 0; for (let i = 0; i < 30; i++) { hors = Math.max(hors, await p.evaluate(B => Math.max(0, ...window.__tc2.partie.mesToupies.concat(window.__tc2.partie.sesToupies).filter(t => !t.tombe).map(t => Math.max(Math.abs(t.x), Math.abs(t.z)) + t.s.rayon - B)), g.B)); await p.waitForTimeout(100); }
  ok(`${ou} : aucune toupie hors du carré`, hors < 0.003, hors);
  ok(`${ou} : aucune erreur`, !err.length, err.slice(0, 3)); await ctx.close();
} } finally { await nav.close(); }
console.log(ko ? `${ko} ÉCHEC(S)` : 'TOUT BON'); process.exitCode = ko ? 1 : 0;
