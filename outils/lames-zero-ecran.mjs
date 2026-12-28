// Essai à l'écran des Lames déployables (28/12, Développeur) : 0 % au seuil de chute. Chrome à part, sans fenêtre, faux site servi depuis ce dossier, réseau bloqué,
// sauvegarde d'essai propre à ce Chrome (jamais celle de Louis). PC (1000×650) et Pixel 7 : vraie manche de gobelins, vrai lancer, puis la rotation est amenée à
// « à fond », « mi-course » (62,5 %) et « presque tombée » (seuil + 3 %) ; à chaque fois la portée qui touche = la pointe dessinée. Captures.
// Lancement : node outils/lames-zero-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/lames-zero'] = process.argv.slice(2), { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
for (const mobile of [false, true]) {
  const Q = mobile ? 'Pixel 7' : 'PC', ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1 });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return rt.abort(); let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' }); rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  try {
    await p.addInitScript(() => { localStorage.setItem('tc2-langue', 'fr'); localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5 })); });
    await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await p.waitForTimeout(2000);
    await p.evaluate(async () => { const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports; window.__ph = await import(new URL(im['./src/physics.js'] || './src/physics.js', location.origin + '/').href); __tc2.acceleration = 1; __tc2.demarrerTest(1); __tc2.partie.moi.niveaux.deploie = 20; });
    await p.waitForTimeout(2500);
    let lancee = false; for (let i = 0; i < 40 && !lancee; i++) { lancee = await p.evaluate(() => { try { __tc2.lancerDirect(0, 0, -1, 1); } catch {} return __ph.toupies.some(t => t.camp === 'joueur' && t.lancee); }); if (!lancee) await p.waitForTimeout(400); }
    ok(`${Q} : toupie lancée avec ses lames`, lancee && await p.evaluate(() => !!__ph.toupies.find(t => t.camp === 'joueur').mesh.lamesDeployees));
    for (const [nom, part, att] of [['ouverte', 1, 1], ['mi-course', 0.625, 0.5], ['presque-tombee', 0.28, 0.04]]) {
      const m = await p.evaluate(async part => { __tc2.acceleration = 1; const t = __ph.toupies.find(t => t.camp === 'joueur'), img = () => new Promise(r => requestAnimationFrame(r));
        for (let i = 0; i < 3; i++) { t.s.seuilChute = 0.25; t.rotation = part * t.s.tours; t.x = t.z = 0; t.vx = t.vz = 0; await img(); }
        __tc2.acceleration = 0; await img(); await img(); const L = t.mesh.lamesDeployees.userData.lamesDeployees, o = __ph.ouvertureLames(t);
        return { ouverture: +o.toFixed(3), touche: +(100 * __ph.porteeLames(t)).toFixed(2), vue: +(100 * (L.cible - L.rayon)).toFixed(2), tombee: !__ph.enJeu(t) }; }, part);
      ok(`${Q}, ${nom} : ce qu'on voit = ce qui touche`, Math.abs(m.ouverture - att) < 0.02 && Math.abs(m.touche - m.vue) < 0.03 && !m.tombee, m);
      await p.screenshot({ path: path.join(SORTIE, `${mobile ? 'pixel7' : 'pc'}-${nom}.png`) });
    }
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 300)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 5)); await ctx.close();
}
await nav.close(); console.log(`${res.filter(Boolean).length}/${res.length} OK`); process.exit(res.every(Boolean) ? 0 : 1);
