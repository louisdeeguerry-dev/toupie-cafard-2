// 29/12 : partie d'essai par lien (?essai=forte-argent, src/essais.js) : une partie COMPLÈTE jouée par un robot jusqu'au bilan, sur PC et
// téléphone, et l'étanchéité : tout le stockage du navigateur comparé avant / après, aucune requête hors du jeu, lien refusé ailleurs.
//   node tests/essai-forte-argent.mjs [dossier des captures] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire('D:/Projets/power clash/Sources/node_modules/playwright-core/package.json')('playwright-core');
const CAPT = process.argv[2] || null, PORT = +(process.argv[3] || 8151), R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const servir = u => { u = decodeURIComponent(u.split('?')[0]); // jamais la vraie base : configuration vidée
  if (u === '/src/comptes-config.js') return { type: 'text/javascript', corps: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" };
  const f = path.join(R, u.endsWith('/') ? u + 'index.html' : u); try { return { type: T[path.extname(f)] || 'application/octet-stream', corps: fs.readFileSync(f) }; } catch { return null; } };
const srv = http.createServer((q, r) => { const d = servir(q.url); r.writeHead(d ? 200 : 404, { 'content-type': d?.type || 'text/plain' }); r.end(d?.corps || ''); }).listen(PORT);
const B = `http://localhost:${PORT}/`, nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
let ko = 0; const ok = (c, nom, d) => { if (!c) ko++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== undefined ? '  ' + JSON.stringify(d) : ''}`); };
const pret = p => p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 });
const stockage = async p => p.evaluate(async () => JSON.stringify({ l: Object.entries(localStorage).sort(), s: Object.entries(sessionStorage).sort(), b: (await indexedDB.databases()).map(d => d.name).sort(), c: document.cookie, sw: (await navigator.serviceWorker.getRegistrations()).length }));

for (const [cas, opt] of [['pc', { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 }], ['telephone', { ...devices['Pixel 7'] }]].filter(x => !process.env.CAS || x[0] === process.env.CAS)) {
  const ctx = await nav.newContext(opt), p = await ctx.newPage(), err = [], dehors = [], envois = [];
  p.on('pageerror', e => err.push(e.message));
  p.on('request', q => { const u = q.url(); if (!u.startsWith(B) && !/^(blob|data):/.test(u)) dehors.push(u); if (q.method() !== 'GET') envois.push(u); });
  // une vraie sauvegarde, faite par le jeu lui-même, avec des pièces, des écrous et des boîtes reconnaissables
  await p.goto(B); await pret(p);
  await p.evaluate(() => { const s = window.__tc2.save(); Object.assign(s, { tutoFait: true, tutoRecompense: true, parties: 12, ecrous: 777, boites: 5, terrains: ['trampoline'] }); s.collection['pointe-clou'] = 3; s.equipe.pointe = 'pointe-clou'; localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); });
  await p.goto(B + 'confidentialite.html'); const avant = await stockage(p); dehors.length = envois.length = 0;

  await p.goto(B + '?essai=forte-argent'); await pret(p);
  await p.waitForFunction(() => window.__tc2.partie.active && window.__tc2.partie.phase === 'jeu', null, { timeout: 90000 }).catch(() => {});
  const d = await p.evaluate(() => { const P = window.__tc2.partie, b = P.joueurs[1]; return { active: P.active, phase: P.phase, manche: P.manche, tuto: P.tuto, n: P.joueurs.length, equipe: Object.values(P.moi.equipe), moi: P.moi.niveaux, bot: b.niveaux, argent: P.argent, argentBot: b.argent, essai: { b: P.essai.budget, moi: P.essai.moi.prix, eux: P.essai.eux.prix }, strategies: P.joueurs.slice(1).map(j => j.strategie), pastille: document.getElementById('essaiPastille')?.getClientRects().length }; });
  ok(d.active && d.manche === 0 && !d.tuto && d.phase === 'jeu' && d.n === 9, `${cas} : la partie démarre seule, étape 1, 9 joueurs`, d);
  ok(!d.equipe.includes('pointe-clou'), `${cas} : ses pièces ne sont pas lues`);
  ok(d.argent === d.argentBot && d.essai.moi === 0 && d.essai.eux === 0 && !Object.values(d.moi).some(Boolean) && !Object.values(d.bot).some(Boolean) && ['base-cotte', 'couronne-moletee', 'ressort-lamelles'].every(x => d.equipe.includes(x)), `${cas} : toupie la plus forte, pièces seules, aucun achat, même argent en poche`, [d.argent, d.argentBot, d.essai.moi, d.essai.eux]);
  ok(await p.evaluate(() => window.__tc2.partie.joueurs.every(j => !Object.keys(j.achats || {}).length)), `${cas} : les lots offerts ne font pas monter les prix`);
  ok(d.pastille === 1, `${cas} : « Partie d'essai » affiché`);
  await p.evaluate(() => { window.__tc2.acceleration = 8; });
  const t0 = Date.now(); let fini = false, journal = [], duels = 0;
  while (Date.now() - t0 < 25 * 60000) {
    const e = await p.evaluate(() => { const P = window.__tc2.partie, vis = id => document.getElementById(id)?.getClientRects().length > 0;
      if (document.getElementById('essaiBilan')) return { fin: true };
      const aug = [...document.querySelectorAll('.aug-carte')].find(x => x.getClientRects().length); if (aug) { aug.click(); return {}; }
      if (vis('bilan')) { const b = [...document.querySelectorAll('#bilanContenu .offre:not([disabled])')].filter(x => x.getClientRects().length); if (b.length && Math.random() < .8) { b[Math.floor(Math.random() * b.length)].click(); return {}; }
        document.getElementById('pret')?.click(); return { m: P.manche, duels: P.essai.duels.length, pv: P.joueurs.map(j => j.vies) }; }
      const vs = document.querySelector('.vs-pret'); if (vs?.getClientRects().length) { vs.click(); return {}; }
      if (P.phase === 'jeu' && P.lancers > 0 && !P.mesToupies.some(t => t.lancee && !t.tombe)) { const c = window.__tc2.interne.cafards.filter(c => !c.mort && c.chute <= 0)[0];
        if (P.type === 'duel') window.__tc2.lancerDirect((Math.random() - .5) * .5, 0, -1, .95); else if (c) window.__tc2.lancerDirect(c.x, .0001, -1, .95); }
      return {}; });
    if (e.fin) { fini = true; break; }
    if (e.duels > duels) { duels = e.duels; journal.push(`manche ${e.m}, duel ${duels}, PV [${e.pv.join(' ')}]`); } // toi d'abord
    await p.waitForTimeout(120);
  }
  console.log('      ' + journal.join('\n      ') + ` (${Math.round((Date.now() - t0) / 1000)} s)`);
  ok(fini, `${cas} : partie jouée jusqu'au bilan`);
  if (fini) { await p.waitForTimeout(700); const b = await p.evaluate(() => { const E = window.__tc2.partie.essai, x = document.getElementById('essaiBilan'), n = x.querySelector('.panneau'), r = n.getBoundingClientRect();
      return { texte: x.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 1500), duels: E.duels.length, lignes: x.querySelectorAll('tbody tr').length, titreLibre: (() => { const q = document.getElementById('essaiTitre').getBoundingClientRect(); return [.1, .5, .9].every(k => n.contains(document.elementFromPoint(q.left + q.width * k, q.top + q.height / 2))); })(), large: n.scrollWidth <= n.clientWidth, boutons: [...x.querySelectorAll('.actions button')].every(q => { const c = q.getBoundingClientRect(); return n.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)); }), derniere: (() => { const d = x.querySelector('.essai-deux'); d.scrollTop = 1e6; const c = d.lastElementChild.getBoundingClientRect(), t = d.firstElementChild.getBoundingClientRect(), z = d.getBoundingClientRect(); d.scrollTop = 0; return Math.max(c.bottom, t.bottom) <= z.bottom + 1; })(), dedans: r.left >= 0 && r.right <= innerWidth, h: n.scrollHeight, vue: innerHeight, manches: Object.keys(E.argent).length, places: window.__tc2.partie.joueurs.map(j => j.place) }; });
    console.log('      ' + b.texte); ok(b.duels > 0 && b.lignes === b.duels && b.titreLibre && b.boutons && b.derniere && b.h <= b.vue && b.large && b.dedans && b.places.every(x => x >= 1 && x <= 9), `${cas} : bilan complet, rien ne déborde`, { ...b, texte: undefined });
    if (CAPT) await p.screenshot({ path: path.join(CAPT, `bilan-${cas}.png`), scale: 'css' }); }
  ok(!dehors.length && !envois.length, `${cas} : aucune requête hors du jeu, aucun envoi`, [...dehors, ...envois].slice(0, 5));
  ok(!err.length, `${cas} : aucune erreur`, err.slice(0, 3));
  await p.goto(B + 'confidentialite.html'); ok(await stockage(p) === avant, `${cas} : stockage du navigateur identique avant et après`);
  await p.goto(B); await pret(p); const v = await p.evaluate(() => { const s = window.__tc2.save(); return { ecrous: s.ecrous, boites: s.boites, parties: s.parties, pointe: s.equipe.pointe, essai: !!window.__ESSAI, n: window.__tc2.partie.active }; });
  ok(v.ecrous === 777 && v.boites === 5 && v.parties === 12 && v.pointe === 'pointe-clou' && !v.essai && !v.n, `${cas} : jeu normal intact sans le paramètre`, v);
  await ctx.close();
}
// Adresses : lien d'essai oui, toupieroyale.fr non ; interrupteur
for (const [url, attendu, sans] of [['https://louisdeeguerry-dev.github.io/', true], ['https://toupieroyale.fr/', false], ['https://www.toupieroyale.fr/', false], [B, false, true]]) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } }), p = await ctx.newPage();
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== new URL(url).origin) return r.abort(); const d = servir(u.pathname); return r.fulfill(d ? { status: 200, contentType: d.type, body: d.corps } : { status: 404 }); }); // rien ne part vraiment sur Internet
  if (sans) await ctx.addInitScript(() => { globalThis.__SANS_ESSAIS_29_12 = true; });
  await p.goto(url + '?essai=forte-argent'); await pret(p); await p.waitForTimeout(3000);
  const e = await p.evaluate(() => !!window.__ESSAI && !!document.getElementById('essaiPastille')); ok(e === attendu, `${url}${sans ? ' avec __SANS_ESSAIS_29_12' : ''} : essai ${attendu ? 'permis' : 'refusé'}`); await ctx.close();
}
await nav.close(); srv.close(); console.log(ko ? `${ko} ÉCHEC(S)` : 'tout est bon'); process.exit(ko ? 1 : 0);
