// Essai relançable (25/12) : bouton afficher / masquer le mot de passe de l'écran de compte (#compteVoirMdp).
// Service de comptes FACTICE (configuration vide servie ci-dessous) : aucun appel à la vraie base.
//   node tests/voir-mdp.mjs [chemin de playwright-core] [port]
// Vrais clics (souris sur PC 1000×650, doigt sur téléphone) : bascule, curseur gardé, formulaire non envoyé, étiquette
// lecteur d'écran FR/EN, cible 44 px, remis en masqué à la fermeture et avant l'envoi réel (enregistrement du navigateur).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8133);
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
const URL = `http://localhost:${PORT}/`;
const CAP = process.env.CAPTURES || '';
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const res = []; const ok = (nom, c, d) => { c = !!c; res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d === undefined ? '' : '\n      ' + JSON.stringify(d)}`); };
// 29/12 : le rechargement voulu après l'inscription peut couper une lecture (page lente) : on relit une fois la page revenue
const relire = async (p, f) => { for (let n = 0; ; n++) try { return await f(); } catch (e) { if (n > 4 || !/context was destroyed|navigation/i.test(e.message)) throw e; await p.waitForLoadState('load').catch(() => {}); await p.waitForTimeout(500); } };
const etat = p => p.evaluate(() => { const i = document.getElementById('compteMdp'), b = document.getElementById('compteVoirMdp'), r = b.getBoundingClientRect(), ri = i.getBoundingClientRect();
  return { type: i.type, focus: document.activeElement === i, sel: [i.selectionStart, i.selectionEnd], pressed: b.getAttribute('aria-pressed'), label: b.getAttribute('aria-label'), bType: b.type,
    w: Math.round(r.width), h: Math.round(r.height), dedans: r.left >= ri.left - 1 && r.right <= ri.right + 1, ouvert: !document.getElementById('compte').classList.contains('cache'), err: document.getElementById('compteErreur').textContent }; });

async function cas(nom, ctxOpt, langue) {
  const ctx = await nav.newContext(ctxOpt); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(l => { if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-comptes-factices', '1'); if (l) localStorage.setItem('tc2-langue', l); }, langue);
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save);
  // envois du formulaire : type du champ au moment de l'envoi (le navigateur n'enregistre qu'un champ password)
  await p.evaluate(() => { document.getElementById('compteForm').addEventListener('submit', () => sessionStorage.setItem('envois', JSON.stringify([...JSON.parse(sessionStorage.getItem('envois') || '[]'), document.getElementById('compteMdp').type])), true); });
  const ouvrir = async () => { await p.evaluate(() => document.getElementById('compteInvite').click()); await p.waitForSelector('#compteMdp', { state: 'visible' }); };
  const appuyer = ctxOpt.hasTouch ? () => p.tap('#compteVoirMdp') : () => p.click('#compteVoirMdp');
  await ouvrir();
  const e0 = await etat(p);
  ok(`${nom} : masqué à l'ouverture, cible ${e0.w}×${e0.h}, dans le champ, type button`, e0.type === 'password' && e0.w >= 44 && e0.h >= 44 && e0.dedans && e0.bType === 'button' && e0.pressed === 'false', e0);
  await p.click('#compteMdp'); await p.keyboard.type('abcdef12'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
  await appuyer(); const e1 = await etat(p);
  ok(`${nom} : affiché, curseur gardé (6), formulaire non envoyé`, e1.type === 'text' && e1.focus && e1.sel[0] === 6 && e1.pressed === 'true' && e1.ouvert && !e1.err && (await p.evaluate(() => JSON.parse(sessionStorage.getItem('envois') || '[]').length)) === 0, e1);
  ok(`${nom} : étiquette lecteur d'écran`, langue === 'en' ? e0.label === 'Show password' && e1.label === 'Hide password' : e0.label === 'Afficher le mot de passe' && e1.label === 'Masquer le mot de passe', [e0.label, e1.label]);
  if (CAP) await p.screenshot({ path: `${CAP}-${nom.replace(/\W+/g, '-')}.png` });
  await p.keyboard.type('X'); const v = await p.inputValue('#compteMdp');
  ok(`${nom} : la frappe continue au bon endroit`, v === 'abcdefX12', v);
  await appuyer(); const e2 = await etat(p);
  ok(`${nom} : re-masqué, curseur gardé`, e2.type === 'password' && e2.focus && e2.sel[0] === 7, e2);
  // fermeture (« Plus tard ») puis réouverture : masqué
  await appuyer(); await p.click('#comptePlusTard'); await ouvrir(); const e3 = await etat(p);
  ok(`${nom} : remis en masqué après fermeture`, e3.type === 'password' && e3.pressed === 'false', e3);
  // inscription (faux compte local) avec mot de passe affiché : masqué au moment de l'envoi réel
  await p.evaluate(() => document.querySelector('.compte-onglet[data-onglet="inscription"]').click());
  await p.fill('#comptePseudo', 'Essai' + (langue || 'fr')); await p.fill('#compteEmail', `voir-${nom.replace(/\W/g, '')}@example.com`); await p.fill('#compteMdp', 'essai-local-1');
  await appuyer(); ok(`${nom} : affiché avant envoi`, (await etat(p)).type === 'text');
  await p.click('#compteValider'); await p.waitForFunction(() => document.getElementById('compte').classList.contains('cache'), null, { timeout: 15000 }).catch(() => {});
  const e4 = await relire(p, () => etat(p)), envois = await relire(p, () => p.evaluate(() => JSON.parse(sessionStorage.getItem('envois') || '[]'))) /* 29/12 : gardé en session, la page se recharge après l'inscription */;
  ok(`${nom} : inscription faite, envoi réel avec un champ password, puis masqué`, !e4.ouvert && envois.at(-1) === 'password' && e4.type === 'password', { e4, envois });
  ok(`${nom} : aucune erreur JS`, !err.length, err);
  await ctx.close();
}
await cas('PC souris', { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 });
await cas('Téléphone doigt', { viewport: { width: 412, height: 839 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
await cas('PC anglais', { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 }, 'en');
// ancien comportement
{ const ctx = await nav.newContext(); const p = await ctx.newPage(); await p.addInitScript(() => { localStorage.setItem('tc2-comptes-factices', '1'); globalThis.__MDP_SANS_VOIR = true; });
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save); await p.evaluate(() => document.getElementById('compteInvite').click()); await p.waitForSelector('#compteMdp', { state: 'visible' });
  ok('__MDP_SANS_VOIR : pas de bouton', !(await p.isVisible('#compteVoirMdp'))); await ctx.close(); }
await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`); process.exit(res.every(Boolean) ? 0 : 1);
