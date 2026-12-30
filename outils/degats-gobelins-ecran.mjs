// 30/12 : dégâts affichés sur les gobelins, en vraie page (Chrome à part, réseau bloqué, sauvegarde d'essai). node outils/degats-gobelins-ecran.mjs <playwright-core> [dossier de captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie] = process.argv.slice(2), { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); let echecs = 0;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const ok = (n, c, d = '') => { if (!c) echecs++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${n} ${JSON.stringify(d)}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
for (const [nom, mobile, avant] of [['pc', false, false], ['tel', true, false], ['avant', false, true]]) {
  const ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1 });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return rt.abort();
    let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    return !f.startsWith(R) || !fs.existsSync(f) ? rt.fulfill({ status: 404, body: '' }) : rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(avant => { if (avant) globalThis.__SANS_DEGATS_GOBELINS = true; localStorage.setItem('tc2-langue', 'fr');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 900 }));
    window.__pops = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.classList?.contains('pop') && window.__pops.push([n.className, n.textContent])))).observe(document, { childList: true, subtree: true }); }, avant);
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2000);
  await p.evaluate(() => { window.__tc2.sansPresentation = true; window.__tc2.demarrerTest(1); }); await p.waitForTimeout(3000);
  await p.evaluate(() => { const m = window.__tc2.partie.moi; m.niveaux = { ...m.niveaux, arc: 9, critique: 60 }; });
  const etat = await p.evaluate(() => ({ type: window.__tc2.partie.type, phase: window.__tc2.partie.phase, cles: Object.keys(window.__tc2).slice(0, 60) }));
  const v = p.viewportSize(), c = { x: v.width / 2, y: v.height * 0.72 };
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x, c.y + 60, { steps: 6 }); await p.mouse.move(c.x, c.y - 220, { steps: 6 }); await p.mouse.up();
  for (let i = 0; i < 80 && !(await p.evaluate(() => window.__pops.some(x => /degat-gobelin|argent|crit/.test(x[0])))); i++) await p.waitForTimeout(150);
  if (sortie) { fs.mkdirSync(sortie, { recursive: true }); await p.screenshot({ path: path.join(sortie, nom + '.jpg'), type: 'jpeg', quality: 80 }); }
  await p.waitForTimeout(7000); const pops = await p.evaluate(() => window.__pops), d = pops.filter(x => /degat-gobelin/.test(x[0]));
  ok(nom + ' : manche de gobelins jouée', pops.length > 0, etat);
  ok(nom + (avant ? ' : aucun nombre (interrupteur)' : ' : dégâts affichés'), avant ? !d.length : d.length > 0 && d.every(x => /\d,\d$/.test(x[1])), pops.slice(0, 14));
  ok(nom + ' : aucune erreur', !err.length, err); await ctx.close();
}
await nav.close(); process.exit(echecs ? 1 : 0);
