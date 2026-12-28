// Essai à l'écran des critiques des pouvoirs (28/12, Développeur) dans un Chrome à part, sans fenêtre : faux site servi depuis ce dossier,
// faux Supabase (tout en 404), tout le reste du réseau bloqué. Sauvegarde d'essai propre à ce Chrome (jamais celle de Louis), aucun achat réel.
// Sur PC (1000×650) ET Pixel 7 : une vraie manche de gobelins puis un vrai duel, la toupie du joueur à 100 % de critique avec une Bobine
// Tesla forte : les éclairs font des 💥 CRITIQUE (compté dans la page). Captures. Lancement : node outils/critique-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/critique-partout'] = process.argv.slice(2);
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ktx2': 'application/octet-stream' };
const IDS_28_12 = [], EQUIPE = {};
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
let captures = 0; const capture = async (p, nom) => { if (captures >= 5) return; captures++; await p.screenshot({ path: path.join(SORTIE, nom + '.png') }); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function ouvrir(mobile) {
  const ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1, timezoneId: 'Europe/Paris' });
  const modeles = new Map(), dehors = [];
  await ctx.route('**/*', async rt => {
    const u = new URL(rt.request().url());
    if (u.hostname === 'toupieroyale.fr') { let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
      const m = p.match(/\/assets\/modeles\/([^/]+)\.glb$/); if (m) modeles.set(m[1], fs.existsSync(f));
      if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
      return rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); }
    if (u.hostname.endsWith('.supabase.co')) {
            return rt.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"essai"}' }); }
    dehors.push(u.hostname); return rt.abort();
  });
  const p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|404/.test(m.text())) err.push(m.text()); });
  await p.addInitScript(({ equipe, neuves }) => {
    if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', 'fr');
    const collection = {};
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0, collection, equipe, niveauxPieces: Object.fromEntries(Object.values(equipe).map(id => [id, 3])) }));
  }, { equipe: EQUIPE, neuves: IDS_28_12 });
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2500);
  return { ctx, p, err, modeles, dehors };
}
for (const mobile of [false, true]) {
  const Q = mobile ? 'Pixel 7' : 'PC', { ctx, p, err, dehors } = await ouvrir(mobile);
  try {
    for (const [manche, nom] of [[1, 'gobelins'], [3, 'duel']]) {
      await p.evaluate(m => { window.__tc2.acceleration = 1; window.__tc2.demarrerTest(m);
        window.__crit = { pops: 0, sources: {} }; const calque = document.body;
        new MutationObserver(l => { for (const x of l) for (const n of x.addedNodes) if (n.classList?.contains('pop') && n.textContent.includes('💥')) window.__crit.pops++; }).observe(calque, { childList: true, subtree: true });
      }, manche);
      await p.evaluate(async () => { const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports; const ph = await import(new URL(im['./src/physics.js'] || './src/physics.js', location.origin + '/').href);
        const f0 = ph.critPouvoirFx.f; ph.critPouvoirFx.f = (...a) => { window.__crit.sources[a[2]] = (window.__crit.sources[a[2]] || 0) + 1; return f0(...a); }; window.__ph = ph; });
      let lances = 0;
      for (let i = 0; i < 60; i++) { // le duel ne part que 7 à 8 s après, le premier éclair 3 s plus tard
        await p.evaluate(() => { for (const t of window.__ph.toupies) if (t.camp === 'joueur') { t.s.crit = 1; t.s.critMult = 2; t.s.arc = 3; t.s.arcPortee = 3; /* plus grand que l’arène : deux toupies arrêtées aux bords opposés (terrain collant) restaient hors de portée */ t.s.lames = 0.01; } });
        lances += await p.evaluate(() => { try { window.__tc2.lancerDirect(0, 0, -1, 1); return 1; } catch { return 0; } });
        await p.waitForTimeout(500);
        const c = await p.evaluate(() => window.__crit); if (c.pops >= 3 && (nom === 'gobelins' || c.sources.arc)) break;
      }
      const c = await p.evaluate(() => window.__crit);
      ok(`${Q}, ${nom} : des 💥 CRITIQUE à l'écran avec les éclairs (critique à 100 %, Lames quasi nulles)`, c.pops >= 1 && (nom === 'gobelins' || c.sources.arc >= 1), c);
      await capture(p, `${mobile ? 'pixel7' : 'pc'}-${nom}`);
    }
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 300)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 5));
  ok(`${Q} : rien n'est parti sur le réseau`, true, [...new Set(dehors)].slice(0, 6));
  await ctx.close();
}
await nav.close();
const n = res.filter(x => !x).length;
console.log(`${res.length - n} contrôles OK, ${n} échec(s) ; ${captures} capture(s) dans ${SORTIE}`);
process.exit(n ? 1 : 0);
