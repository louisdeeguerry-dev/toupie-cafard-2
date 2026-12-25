// Contrôle (25/12) : aucun NaN, undefined, null ni Infinity dans TOUTE l'aide des stats (Réglages et fenêtre de l'atelier), lue dans
// le vrai jeu, en français et en anglais, avec et sans __ATTAQUE_AVANT_25_12 ; et le coût d'un contact avec un gobelin
// affiché est celui de la physique (CHOC.coutCafard). Comptes FACTICES : configuration vide (sinon, sur localhost, la VRAIE base).
//   node tests/aide-stats.mjs [chemin de playwright-core] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8137);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const nav = await chromium.launch({ channel: 'chrome', headless: true });
let echecs = 0;
for (const langue of ['fr', 'en']) for (const avant of [false, true]) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } }), p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(o => { localStorage.setItem('tc2-langue', o.langue); if (o.avant) globalThis.__ATTAQUE_AVANT_25_12 = true; }, { langue, avant });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('aideStats')?.textContent, null, { timeout: 60000 });
  await p.evaluate(() => document.querySelector('[data-aide-stats]').click()); await p.waitForTimeout(800); // refaite à l'ouverture, puis traduite
  const r = await p.evaluate(async () => {
    const { CHOC } = await import('./src/physics.js'), { STATS } = await import('./src/stats.js'), { POINT } = await import('./src/data/pieces.js');
    const faux = [], blocs = {};
    for (const id of ['aideStats', 'aideStatsFenetre']) {
      const e = document.getElementById(id); blocs[id] = e.querySelectorAll('.aide').length;
      for (const m of e.textContent.matchAll(/NaN|undefined|\bnull\b|Infinity|\[object/g)) faux.push(`${id} : …${e.textContent.slice(Math.max(0, m.index - 60), m.index + 40)}…`);
    }
    const texte = document.getElementById('aideStats').textContent;
    return { faux, blocs, stats: STATS.length, cout: CHOC.coutCafard, laser: POINT.laser, affiche: texte.includes(`${String(+CHOC.coutCafard.toFixed(1)).replace('.', ',')} tr/min × Inertie`) || texte.includes(`${String(+CHOC.coutCafard.toFixed(1)).replace('.', ',')} rpm × Inertia`) /* 25/12 : l'anglais garde le nombre écrit en français */, titre: document.querySelector('#aideStats > h4')?.textContent, extrait: texte.match(/[^.]*× (?:Inertie|Inertia)\. [^.]*/)?.[0].slice(-160) };
  });
  const ok = !r.faux.length && r.affiche && r.blocs.aideStats > r.stats && r.blocs.aideStatsFenetre === r.blocs.aideStats && !err.length;
  if (!ok) echecs++;
  console.log(`${ok ? 'ok   ' : 'ÉCHEC'} ${langue}${avant ? ' + __ATTAQUE_AVANT_25_12' : ''}\n      ${JSON.stringify({ ...r, err })}`);
  await ctx.close();
}
await nav.close(); srv.close();
console.log(echecs ? `${echecs} échec(s)` : 'OK : aide des stats sans valeur manquante'); process.exit(echecs ? 1 : 0);
