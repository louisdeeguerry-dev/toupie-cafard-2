// Classé masqué (25/12) : sans ?classe=1, un joueur normal (compte connecté, mode Classée choisi) ne voit ni bouton 🏅, ni
// classement, ni rang du serveur, et le jeu n'appelle AUCUNE fonction classe_* (la vraie base ne les a pas encore) : le faux
// serveur du classé (src/classeFactice.js) n'est même pas chargé. Contre-épreuve avec ?classe=1. Comptes factices seulement.
//   node tests/classe-masque.mjs [chemin de playwright-core] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8133);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium, devices } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const nav = await chromium.launch({ channel: 'chrome', headless: true });
let ok = 0, ko = 0;
const verif = (c, txt, d = '') => { if (c) ok++; else ko++; console.log((c ? 'ok    ' : 'ÉCHEC ') + txt + (c ? '' : ' ' + JSON.stringify(d))); };
async function essai(nom, { allume, mode, tel }) {
  const ctx = await nav.newContext(tel ? { ...devices['Pixel 7'] } : { viewport: { width: 1000, height: 650 } });
  const p = await ctx.newPage(); const err = [], req = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) err.push(m.text()); });
  p.on('request', q => { if (/classeFactice\.js/.test(q.url())) req.push(q.url()); });
  await p.addInitScript(mode => { if (sessionStorage.getItem('__prep')) return; sessionStorage.setItem('__prep', '1');
    localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
    localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { 'alice@example.com': { uid: 'factice-alice', email: 'alice@example.com', pseudo: 'Alice', mdp: 'x' } }, sauvegardes: {} }));
    localStorage.setItem('tc2-factice-session', JSON.stringify('factice-alice'));
    localStorage.setItem('tc2-factice-classe', JSON.stringify({ file: {}, matchs: {}, rang: { 'factice-alice': 500 }, pseudos: { 'factice-alice': 'Alice' }, meilleur: { 'factice-alice': 500 }, parties: { 'factice-alice': 3 } }));
    window.__MODE_ESSAI = mode; }, mode);
  await p.goto(`http://localhost:${PORT}/?local${allume ? '&classe=1' : ''}`);
  await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 });
  await p.evaluate(m => { const s = window.__tc2.save(); s.tutoFait = true; s.mode = m; localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); }, mode);
  await p.reload(); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 }); await p.waitForTimeout(3000);
  const vu = await p.evaluate(() => {
    const visible = e => !!e && !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
    return { mode: window.__tc2.save().mode, bouton: visible(document.getElementById('boutonLadder')), liens: [...document.querySelectorAll('[data-ladder]')].filter(visible).length,
      panneau: visible(document.getElementById('ladderVoile')), connecte: !!window.__comptes?.joueur };
  });
  await p.evaluate(() => document.getElementById('jouer').click()); await p.waitForTimeout(4000); // Jouer : recherche classée si allumé, partie normale sinon
  if (allume) verif(vu.bouton && req.length > 0 && !err.length, `${nom} : contre-épreuve, le bouton 🏅 et le faux serveur est appelé en cliquant Jouer`, { vu, req: req.length, err });
  else verif(!vu.bouton && !vu.liens && !vu.panneau && !req.length && !err.length && vu.mode === mode, `${nom} : ni bouton, ni classement, aucun appel classe_* même en cliquant Jouer, aucune erreur`, { vu, req: req.length, err });
  await ctx.close();
}
await essai('PC, mode Classée, sans ?classe=1', { allume: false, mode: 'classee' });
await essai('PC, mode Normale, sans ?classe=1', { allume: false, mode: 'normale' });
await essai('Téléphone, mode Classée, sans ?classe=1', { allume: false, mode: 'classee', tel: true });
await essai('PC, mode Classée, avec ?classe=1', { allume: true, mode: 'classee' });
await nav.close(); srv.close();
console.log(`${ok} / ${ok + ko} ok`); process.exit(ko ? 1 : 0);
