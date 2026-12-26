// Fusion du site et du classé (25/12) : quand une copie en remplace une autre, le tutoriel (fusionTuto) ET les boîtes de rang
// du classé (fusionBoitesRang) survivent tous les deux, dans les deux chemins de comptes.js : prendre (la copie en ligne est
// gardée) et garderIci (la copie de l'appareil est gardée). Vérifié après coup, après rechargement, et dans la copie en ligne.
// Comptes FACTICES seulement : le petit serveur ci-dessous sert une configuration vide (jamais la vraie base Supabase).
//   node tests/fusion-tuto-rang.mjs [chemin de playwright-core] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8132);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const URL = `http://localhost:${PORT}/`;
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const res = [];
const ok = (c, nom, d) => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
const compte = sauvegarde => ({ comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: 'Aaa', mdp: 'essai-local-1' } }, sauvegardes: sauvegarde ? { 'u-a': sauvegarde } : {} });

let VRAIE; // une vraie sauvegarde de premier lancement, complétée par cas
{ const ctx = await nav.newContext(); const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('tc2-comptes-factices', '1'));
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save); VRAIE = await p.evaluate(() => JSON.parse(JSON.stringify(window.__tc2.save()))); await ctx.close(); }
const sv = o => ({ ...VRAIE, tutoDuel1: false, boitesRang: [], ...o });
const neuf = { tutoFait: false, tutoRecompense: false };
const fait = { tutoFait: true, tutoRecompense: true };

async function ouvrir(stockage) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(s => { if (localStorage.getItem('essai')) return; localStorage.setItem('essai', '1'); localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, stockage);
  await p.goto(URL); return { ctx, p, err };
}
const pret = async p => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 }); await p.waitForTimeout(1500); };
const choisir = async (p, choix) => { const s = choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs'; await p.waitForSelector(s, { state: 'visible', timeout: 15000 }); await p.click(s); };
const lire = p => p.evaluate(() => {
  const f = s => s && typeof s === 'object' ? { fait: !!s.tutoFait, rec: !!s.tutoRecompense, boites: s.boites, parties: s.parties, rangs: (s.boitesRang || []).join(), objet: !!(s.collection && s.equipe) } : { illisible: typeof s };
  const b = JSON.parse(localStorage.getItem('tc2-factice-base')).sauvegardes['u-a'];
  let local; try { local = JSON.parse(localStorage.getItem('toupie-cafard-2-v1')); } catch { local = 'illisible'; }
  return { jeu: f(window.__tc2.save()), local: f(local), enLigne: b ? { ...f(b.donnees), v: b.version } : null };
});
async function verifier(nom, { p, ctx, err }, attendu) { // après coup ET après rechargement : jeu, copie locale et copie en ligne
  await p.waitForTimeout(5000); await pret(p);
  const a = await lire(p); await p.reload(); await pret(p); await p.waitForTimeout(2500); const b = await lire(p);
  const bon = s => ['jeu', 'local', 'enLigne'].every(c => s[c]?.objet && Object.entries(attendu).every(([k, v]) => s[c][k] === v));
  ok(bon(a) && bon(b) && !err.length, nom, { attendu, apres: a, recharge: b, erreurs: err.slice(0, 2) });
  await ctx.close();
}
const meme = (enLigne, local, m) => ({ 'tc2-factice-base': compte(enLigne), 'tc2-factice-session': '"u-a"', 'toupie-cafard-2-compte': m, 'toupie-cafard-2-v1': local });

await Promise.all([
  // garderIci : la copie de l'appareil est gardée, l'autre (en ligne) avait le tutoriel et la boîte Bois
  (async () => { const o = await ouvrir(meme({ version: 5, donnees: sv({ ...fait, boitesRang: ['Bois'], boites: 6, parties: 5 }) }, sv({ ...neuf, boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: true }));
    await choisir(o.p, 'ici');
    await verifier('1 conflit, « garder cet appareil » : tutoriel fait ET rang Bois noté (+1 boîte), parties de l\'appareil', o, { fait: true, rec: true, rangs: 'Bois', boites: 2, parties: 3 }); })(),
  // prendre (conflit) : la copie en ligne est gardée, celle de l'appareil avait le tutoriel et la boîte Bronze
  (async () => { const o = await ouvrir(meme({ version: 5, donnees: sv({ ...neuf, boites: 2, parties: 5 }) }, sv({ ...fait, boitesRang: ['Bois', 'Bronze'], boites: 4, parties: 3 }), { uid: 'u-a', version: 4, enAttente: true }));
    await choisir(o.p, 'compte');
    await verifier('2 conflit, « garder l\'autre appareil » : tutoriel fait ET rangs Bois, Bronze notés (+2 boîtes), parties de l\'autre', o, { fait: true, rec: true, rangs: 'Bois,Bronze', boites: 4, parties: 5 }); })(),
  // prendre (sans conflit) : l'autre appareil est plus récent, rien en attente ici
  (async () => { const o = await ouvrir(meme({ version: 6, donnees: sv({ ...neuf, boitesRang: ['Bois'], boites: 3, parties: 8 }) }, sv({ ...fait, boitesRang: ['Bois', 'Argent'], boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: false }));
    await pret(o.p);
    await verifier('3 autre appareil plus récent : tutoriel fait ET rang Argent ajouté (+1 boîte, Bois pas en double)', o, { fait: true, rec: true, rangs: 'Bois,Argent', boites: 4, parties: 8 }); })(),
  // aucun rang nulle part : rien ne change côté boîtes (contrôle témoin)
  (async () => { const o = await ouvrir(meme({ version: 5, donnees: sv({ ...fait, boites: 6, parties: 5 }) }, sv({ ...neuf, boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: true }));
    await choisir(o.p, 'ici');
    await verifier('4 témoin sans rang : tutoriel fait, aucune boîte de rang ajoutée', o, { fait: true, rec: true, rangs: '', boites: 1, parties: 3 }); })(),
]);
await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`);
process.exit(res.every(Boolean) ? 0 : 1);
