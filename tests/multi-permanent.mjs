// 29/12 : Multi-lancer toujours en vente (600 💰, puis ×2,5), à gauche des 4 offres, plein tarif malgré les réductions.
//   node tests/multi-permanent.mjs <playwright-core> [dossier des captures] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(process.argv[2] + '/package.json')('playwright-core');
const CAPT = process.argv[3] || null, PORT = +(process.argv[4] || 8198), R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), B = `http://localhost:${PORT}/`;
if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u.endsWith('/') ? u + 'index.html' : u);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(PORT);
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
let ko = 0; const ok = (c, nom, d) => { if (!c) ko++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== undefined ? '  ' + JSON.stringify(d) : ''}`); };
const etat = p => p.evaluate(() => { const r = e => { const x = e?.getBoundingClientRect(); return x && { x: Math.round(x.x), y: Math.round(x.y), l: Math.round(x.width), h: Math.round(x.height), d: Math.round(x.right), b: Math.round(x.bottom) }; };
  const m = document.querySelector('.offre-multi .offre'), P = window.__tc2.partie, z = document.getElementById('bilanContenu');
  return { m: r(m), prix: m?.querySelector('.px')?.textContent, bloque: m?.disabled, bannir: !!document.querySelector('.offre-multi .bannir'), texte: m?.innerText.replace(/\s+/g, ' '), offres: [...document.querySelectorAll('.offres .offre')].map(r), ids: P.offres.map(o => o.id), argent: P.argent, multi: P.moi.niveaux.multi || 0, gratuits: P.moi.aug?.etat.gratuits, deborde: z.scrollWidth > z.clientWidth + 1 }; });
async function cas(nom, opt, { init = null, url = '?essai=attaque' } = {}) {
  const ctx = await nav.newContext(opt), p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await ctx.route(u => u.origin !== new URL(B).origin, r => r.abort()); if (init) await ctx.addInitScript(init);
  await p.goto(B + url); await p.waitForFunction(() => window.__tc2?.partie?.active && window.__tc2.partie.phase === 'jeu', null, { timeout: 90000 });
  // jouer un lancer pour arriver à la vraie boutique
  const fin = Date.now() + 120000;
  while (Date.now() < fin && !await p.evaluate(() => { const v = e => e && e.getClientRects().length; if (v(document.querySelector('.aug-carte'))) document.querySelector('.aug-carte').click(); if (v(document.querySelector('.offres'))) return true;
    const P = window.__tc2.partie, c = window.__tc2.interne.cafards.find(c => !c.mort); if (P.phase === 'jeu' && P.lancers > 0 && !P.mesToupies.some(t => t.lancee && !t.tombe) && c) window.__tc2.lancerDirect(c.x, .0001, -1, .95); return false; })) await p.waitForTimeout(150);
  const redessiner = a => p.evaluate(a => { const P = window.__tc2.partie; P.argent = a + 0; P.relances = 0; const n = document.getElementById('relancer'); P.argent = a + window.__prixR; n.disabled = false; n.click(); }, a);
  await p.evaluate(() => { window.__prixR = +document.getElementById('relancer').textContent.match(/\d+/)[0]; });
  return { ctx, p, err, redessiner };
}
const PC = { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 }, TEL = { ...devices['Pixel 7'] };
const faire = async (nom, opt) => { const { ctx, p, err, redessiner } = await cas(nom, opt), tel = nom === 'téléphone';
  await redessiner(599); let e = await etat(p); ok(e.m && parseInt(e.prix) === 600 && e.bloque && e.argent === 599, `${nom} : en vente à 600 💰, bloqué avec 599`, [e.prix, e.argent, e.bloque]);
  ok(e.offres.length === 4 && !e.ids.includes('multi') && !e.bannir, `${nom} : 4 offres en plus, pas de bannissement`, e.ids);
  ok(tel ? e.m.y >= Math.max(...e.offres.map(o => o.b)) - 1 && e.m.h >= 40 : e.m.d <= Math.min(...e.offres.map(o => o.x)), `${nom} : ${tel ? 'sous les 4 offres' : 'à gauche des 4 offres'}`, e.m); ok(!e.deborde, `${nom} : rien ne déborde`);
  await redessiner(900); if (CAPT) await p.screenshot({ path: path.join(CAPT, tel ? 'tel.png' : 'pc.png'), scale: 'css' });
  if (!tel) { await p.keyboard.press('5'); await p.waitForTimeout(100); ok((await etat(p)).multi === 0, 'PC : aucune touche ne l\'achète par erreur'); }
  // réductions : −20 % et « Tout gratuit »
  await p.evaluate(() => { const j = window.__tc2.partie.moi; j.aug ||= { ids: [], etat: {} }; j.aug.ids.push('marche-noir'); j.aug.etat.gratuits = 1; }); await p.evaluate(() => { window.__prixR = 0; }); await redessiner(900); e = await etat(p);
  ok(parseInt(e.prix) === 600, `${nom} : 600 💰 malgré −20 % et Tout gratuit`, e.prix);
  await p.evaluate(() => document.querySelector('.offre-multi .offre').click()); await p.waitForTimeout(200); e = await etat(p);
  ok(e.multi === 1 && e.argent === 300 && e.gratuits === 1 && parseInt(e.prix) === 1500, `${nom} : acheté 600, une toupie de plus, la suivante à 1500, achat gratuit gardé`, [e.multi, e.argent, e.gratuits, e.prix]);
  await p.evaluate(() => document.getElementById('pret').click());
  const n = await p.waitForFunction(() => { const v = e => e && e.getClientRects().length; if (v(document.querySelector('.aug-carte'))) document.querySelector('.aug-carte').click(); const vs = document.querySelector('.vs-pret'); if (v(vs)) vs.click(); const P = window.__tc2.partie; return P.phase === 'jeu' && P.mesToupies.length >= 2 && P.mesToupies.length; }, null, { timeout: 40000 }).then(h => h.jsonValue(), () => 0);
  ok(n === 2, `${nom} : manche suivante, 2 toupies sur le lanceur`, n); ok(!err.length, `${nom} : aucune erreur`, err); await ctx.close(); };
const avant = async () => { const { ctx, p } = await cas('avant', PC, { init: () => { globalThis.__MULTI_AVANT_29_12 = true; } }); const x = await p.evaluate(() => [!!document.querySelector('.offre-multi'), window.__tc2.partie.offres.length]); ok(!x[0] && x[1] === 4, 'interrupteur : ancienne boutique', x); await ctx.close(); };
await Promise.all([faire('PC', PC), faire('téléphone', TEL), avant()]);
await nav.close(); srv.close(); console.log(ko ? `${ko} ÉCHEC(S)` : 'tout est bon'); process.exit(ko ? 1 : 0);
