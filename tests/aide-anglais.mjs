// Contrôle (25/12) : en anglais, plus aucun texte resté en français à l'écran d'accueil (tous les panneaux de la page, l'aide
// détaillée des stats ouverte) : un texte est signalé s'il est IDENTIQUE à un texte de la même page en français et qu'il a l'air
// français. Vérifie aussi les avertissements quand on quitte une partie (menu ⋯). Comptes FACTICES : configuration vide.
//   node tests/aide-anglais.mjs [chemin de playwright-core] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8138);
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
const SAUF = new Set(['Français']); // nom d'une langue : reste dans sa langue
async function textes(l) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } }), p = await ctx.newPage();
  await p.addInitScript(x => localStorage.setItem('tc2-langue', x), l);
  await p.goto(`http://localhost:${PORT}/`); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('aideStats')?.textContent, null, { timeout: 60000 });
  await p.evaluate(() => document.querySelector('[data-aide-stats]').click()); await p.waitForTimeout(1500);
  const r = await lire(p);
  return { ctx, p, r };
}
const lire = p => p.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const s = n.textContent.trim(); if (s.length < 3 || n.parentElement.closest('script,style,[translate="no"]')) continue;
    out.push([n.parentElement.closest('[id]')?.id || '?', s]); }
  return out; });
// Une partie jouée (accélérée) : textes lus en manche, au bilan (boutique de la partie comprise), puis à l'écran de fin (vies mises à 0)
async function partie(l) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } }), p = await ctx.newPage();
  await p.addInitScript(x => { localStorage.setItem('tc2-langue', x); Math.random = (() => { let g = 7; return () => (g = (g * 16807) % 2147483647) / 2147483647; })(); }, l);
  await p.goto(`http://localhost:${PORT}/`); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 60000 }); await p.waitForTimeout(1000);
  await p.evaluate(() => { const s = __tc2.save(); s.tutoFait = true; s.mode = 'normale'; __tc2.sansConfirmation = true; document.getElementById('jouer').click(); });
  const vis = id => p.evaluate(i => !document.getElementById(i)?.classList.contains('cache'), id);
  const res = {}; await p.waitForFunction(() => __tc2.partie.phase === 'jeu', null, { timeout: 30000 }); await p.waitForTimeout(1500); res.partie = await lire(p);
  await p.evaluate(() => { __tc2.acceleration = 50; });
  for (let i = 0; i < 400 && !res.fin; i++) { await p.waitForTimeout(250);
    if (await vis('fin')) { await p.waitForTimeout(1500); res.fin = await lire(p); break; }
    if (await vis('bilan')) { if (!res.bilan) { await p.waitForTimeout(1500); res.bilan = await lire(p); }
      await p.evaluate(() => { __tc2.partie.moi.vies = 0; document.getElementById('pret')?.click(); }); continue; }
    await p.evaluate(() => { const P = __tc2.partie; if (P.phase === 'jeu' && P.lancers > 0 && !P.mesToupies.some(t => t.lancee && !t.tombe)) __tc2.lancerDirect(0, 0, -1, 0.95); if (P.phase === 'jeu' && P.bilanPret) P.moi.vies = 0; }); }
  await ctx.close(); return res;
}
const fr = await textes('fr'); await fr.ctx.close();
const en = await textes('en');
const pFr = await partie('fr'), pEn = await partie('en');
for (const m of ['partie', 'bilan', 'fin']) { console.log(`${m} : ${pEn[m]?.length ?? 'NON ATTEINT'} textes en anglais`); if (!pEn[m] || !pFr[m]) { console.log('ÉCRAN NON ATTEINT', m); process.exitCode = 1; } else en.r.push(...pEn[m]); }
const dejaFr = new Set([fr.r, pFr.partie, pFr.bilan, pFr.fin].flatMap(x => (x || []).map(y => y[1])));
const FR = /[éèêàçùœ]|\b(le|la|les|des|du|une|est|et|qui|pour|avec|sans|plus|chaque|dans|sur|elle|il|au|aux|de|tu|ton|ta|tes|un|ou|ne|pas|ce|se)\b/i;
const PSEUDO = /^[\p{L}]+[._]?\d*$/u; // pseudos des bots (ex. « noé.67 ») : jamais traduits
const restes = [...new Map(en.r.filter(([, s]) => dejaFr.has(s) && FR.test(s) && !SAUF.has(s) && !(s.includes('.') && PSEUDO.test(s))).map(([z, s]) => [s, z])).entries()];
for (const [s, z] of restes) console.log('EN FRANÇAIS', z, JSON.stringify(s.slice(0, 120)));
// Avertissements du menu ⋯ (textes posés par src/main.js) : traduits par l'observateur comme en partie
const QUITTER = ['⏸️ Menu', 'Abandonner la partie ?', 'Quitter le défi ?', '🏳️ Quitter la partie', 'Si tu quittes : elle sera perdue, sans récompense.',
  "Si tu quittes : ton ami sera prévenu et la partie s'arrêtera pour vous deux.", 'Si tu quittes maintenant, tu finis 1re (+12 points).', 'Si tu quittes maintenant, tu finis 3e (−4 points).'];
const q = await en.p.evaluate(async l => { const d = document.createElement('div'); d.className = 'cache'; document.body.appendChild(d);
  const res = []; for (const s of l) { d.textContent = s; await new Promise(r => setTimeout(r, 30)); res.push([s, d.textContent]); } d.remove(); return res; }, QUITTER);
const qRates = q.filter(([a, b]) => a === b); for (const [a] of qRates) console.log('QUITTER NON TRADUIT', JSON.stringify(a));
console.log(`${en.r.length} textes lus en anglais, ${restes.length} encore en français ; quitter : ${q.length - qRates.length}/${q.length} traduits`);
console.log(q.map(([, b]) => '  ' + b).join('\n'));
await nav.close(); srv.close();
process.exit(restes.length || qRates.length || process.exitCode ? 1 : 0);
