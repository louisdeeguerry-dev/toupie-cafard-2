// Essai relançable (25/12) : l'écran de recherche de partie est entièrement traduit en anglais.
//   node tests/recherche-anglais.mjs [chemin de playwright-core] [port]
// Le même écran est joué en français puis en anglais (modes normal et classé, bots visibles ou non) ; chaque texte affiché en
// français doit être différent en anglais (sauf les noms des joueurs). Service de comptes FACTICE (config vide).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8136);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const NOMS = ['Zork', 'Bliq', 'Prut', 'Vaxo'];
async function textes(langue) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(l => { localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-langue', l); }, langue);
  await p.goto(`http://localhost:${PORT}/`); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 60000 }); await p.waitForTimeout(800);
  const vus = await p.evaluate(async noms => {
    const UI = await import('./src/ui.js'), vus = new Set(), el = document.getElementById('recherche');
    const lire = () => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (t && !n.parentElement.closest('.cache')) vus.add(t); } };
    const mo = new MutationObserver(() => setTimeout(lire, 0)); mo.observe(el, { childList: true, subtree: true, characterData: true });
    for (const bots of [false, true]) for (const mode of ['normale', 'classee']) {
      globalThis.__BOTS_VISIBLES = bots;
      await new Promise(res => UI.rechercher(noms, mode, res)); await new Promise(r => setTimeout(r, 100)); lire();
    }
    mo.disconnect(); return [...vus];
  }, NOMS);
  await ctx.close(); return { vus, err };
}
const fr = await textes('fr'), en = await textes('en');
const res = [], ok = (c, n, d) => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${n}${d ? '\n      ' + JSON.stringify(d) : ''}`); };
ok(!fr.err.length && !en.err.length, 'aucune erreur', [...fr.err, ...en.err]);
const reste = en.vus.filter(t => fr.vus.includes(t) && /[A-Za-zÀ-ÿ]{2}/.test(t.replace(new RegExp(NOMS.join('|'), 'g'), '')));
ok(fr.vus.length >= 6, `${fr.vus.length} textes vus en français`, fr.vus);
ok(!reste.length, 'tous traduits en anglais', { reste, en: en.vus });
ok(!en.vus.some(t => /toi\b|trouvés|recherche|verrouillée|Partie/.test(t)), 'aucun mot français', en.vus);
console.log(`${res.filter(Boolean).length} / ${res.length} ok`);
await nav.close(); srv.close(); process.exit(res.every(Boolean) ? 0 : 1);
