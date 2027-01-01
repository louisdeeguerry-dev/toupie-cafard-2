// Essai relançable (25/12) : le tutoriel n'est jamais redemandé, sa récompense jamais perdue ni doublée, et une sauvegarde
// n'est jamais abîmée quand une copie en remplace une autre (connexion, conflit entre appareils, dans les deux choix).
// Service de comptes FACTICE : le petit serveur ci-dessous remplace src/comptes-config.js par une configuration vide (sinon,
// sur localhost, le jeu parle à la VRAIE base Supabase). Aucune donnée n'est envoyée ailleurs.
//   node tests/comptes-tutoriel.mjs [chemin de playwright-core] [port]
// Navigateur : Chrome installé (channel 'chrome'), sans fenêtre.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8131);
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
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const res = [];
const ok = (c, nom, d) => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}\n      ${JSON.stringify(d)}`); };
const MDP = 'essai-local-1';
const compte = sauvegarde => ({ comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: 'Aaa', mdp: MDP } }, sauvegardes: sauvegarde ? { 'u-a': sauvegarde } : {} });

// Une vraie sauvegarde du jeu (celle d'un premier lancement), complétée par cas
let VRAIE;
{ const ctx = await nav.newContext(); const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('tc2-comptes-factices', '1'));
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save); VRAIE = await p.evaluate(() => JSON.parse(JSON.stringify(window.__tc2.save()))); await ctx.close(); }
const sv = o => ({ ...VRAIE, tutoDuel1: false, ...o });

// Ouvre le jeu avec un stockage préparé (une seule fois) ; suite : 'connexion' (bouton de l'accueil puis formulaire) ou rien
async function ouvrir(stockage) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(s => { window.__tc2Patience = Date.now() + 60000; /* 29/12 : PC chargé, le jeu peut mettre plus de 12 s à démarrer : pas d'écran de panne (comme les autres essais) */ if (localStorage.getItem('essai')) return; localStorage.setItem('essai', '1'); localStorage.setItem('tc2-comptes-factices', '1'); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, stockage);
  await p.goto(URL); return { ctx, p, err };
}
const pret = async p => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 }); await p.waitForTimeout(1500); };
const choisir = async (p, choix) => { const s = choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs'; await p.waitForSelector(s, { state: 'visible', timeout: 45000 }); await p.click(s); };
const lire = p => p.evaluate(() => {
  const f = s => s && typeof s === 'object' ? { fait: !!s.tutoFait, d1: !!s.tutoDuel1, rec: !!s.tutoRecompense, boites: s.boites, parties: s.parties, objet: !!(s.collection && s.equipe) } : { illisible: typeof s };
  const b = JSON.parse(localStorage.getItem('tc2-factice-base')).sauvegardes['u-a'];
  let local; try { local = JSON.parse(localStorage.getItem('toupie-cafard-2-v1')); } catch { local = 'illisible'; }
  return { jeu: f(window.__tc2.save()), local: f(local), enLigne: b ? { ...f(b.donnees), v: b.version } : null };
});
async function connecter(p) {
  await p.evaluate(() => document.getElementById('compteInvite').click());
  await p.waitForSelector('#compteEmail', { state: 'visible' }); await p.evaluate(() => document.querySelector('[data-onglet="connexion"]').click());
  await p.fill('#compteEmail', 'a@example.com'); await p.fill('#compteMdp', MDP); await p.click('#compteValider');
}
// Vérifie après coup ET après un rechargement (rien ne doit bouger)
async function verifier(nom, { p, ctx, err }, attendu) {
  await p.waitForTimeout(4000); await pret(p);
  const a = await lire(p); await p.reload(); await pret(p); await p.waitForTimeout(2500); const b = await lire(p);
  const bon = s => Object.entries(attendu).every(([k, v]) => s.jeu[k] === v && s.local[k] === v && (!s.enLigne || s.enLigne[k] === v)) && s.jeu.objet && s.local.objet && s.enLigne?.objet;
  ok(bon(a) && bon(b) && !err.length, nom, { attendu, apres: a, recharge: b, erreurs: err.slice(0, 2) });
  await ctx.close();
}
const vieux = { tutoFait: false, tutoRecompense: false, boites: 1, parties: 0 };

await Promise.all([
  // --- Progression sans compte, puis connexion à un compte qui a déjà la sienne
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 4, donnees: sv(vieux) }), 'toupie-cafard-2-v1': sv({ tutoFait: true, tutoRecompense: true, boites: 4, parties: 2 }) });
    await pret(o.p); await connecter(o.p); await choisir(o.p, 'ici');
    await verifier('1 sans compte (2 parties, tutoriel fait) → compte ancien, « garder cet appareil »', o, { fait: true, rec: true, boites: 4, parties: 2 }); })(),
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 4, donnees: sv({ tutoFait: true, tutoRecompense: true, boites: 10, parties: 12 }) }), 'toupie-cafard-2-v1': sv({ tutoFait: false, tutoRecompense: false, boites: 1, parties: 2 }) });
    await pret(o.p); await connecter(o.p); await choisir(o.p, 'ici');
    await verifier('2 sans compte (2 parties, sans tutoriel) → compte avancé, « garder cet appareil » : tutoriel fait, pas de boîtes en plus', o, { fait: true, rec: true, boites: 1, parties: 2 }); })(),
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 4, donnees: sv(vieux) }), 'toupie-cafard-2-v1': sv({ tutoFait: true, tutoRecompense: true, boites: 4, parties: 2 }) });
    await pret(o.p); await connecter(o.p); await choisir(o.p, 'compte');
    await verifier('3 sans compte (tutoriel fait) → compte ancien, « garder celle du compte » : tutoriel fait, +3 boîtes', o, { fait: true, rec: true, boites: 4, parties: 0 }); })(),
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 4, donnees: sv(vieux) }), 'toupie-cafard-2-v1': sv({ tutoFait: false, tutoDuel1: true, tutoRecompense: false, boites: 1, parties: 0 }) });
    await pret(o.p); await connecter(o.p);
    await verifier('4 1er duel du tutoriel fini sans compte, connexion sans recharger → compte ancien : tutoriel fait, +3 boîtes', o, { fait: true, rec: true, boites: 4 }); })(),
  // --- Même compte, deux appareils qui ont changé tous les deux (conflit)
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 5, donnees: sv({ tutoFait: true, tutoRecompense: true, boites: 7, parties: 5 }) }), 'tc2-factice-session': '"u-a"',
      'toupie-cafard-2-compte': { uid: 'u-a', version: 4, enAttente: true }, 'toupie-cafard-2-v1': sv({ tutoFait: false, tutoRecompense: false, boites: 1, parties: 3 }) });
    await choisir(o.p, 'ici');
    await verifier('5 même compte, conflit, « garder cet appareil » (sans tutoriel ici) : tutoriel fait, ses 3 parties gardées', o, { fait: true, rec: true, boites: 1, parties: 3 }); })(),
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 5, donnees: sv({ tutoFait: false, tutoRecompense: false, boites: 2, parties: 5 }) }), 'tc2-factice-session': '"u-a"',
      'toupie-cafard-2-compte': { uid: 'u-a', version: 4, enAttente: true }, 'toupie-cafard-2-v1': sv({ tutoFait: true, tutoRecompense: true, boites: 4, parties: 3 }) });
    await choisir(o.p, 'compte');
    await verifier('6 même compte, conflit, « garder l\'autre appareil » (sans tutoriel là-bas) : tutoriel fait, pas de boîtes en plus', o, { fait: true, rec: true, boites: 2, parties: 5 }); })(),
  // --- Garde-fou : une copie locale abîmée n'est jamais envoyée
  (async () => { const o = await ouvrir({ 'tc2-factice-base': compte({ version: 4, donnees: sv({ tutoFait: true, tutoRecompense: true, boites: 9, parties: 7 }) }), 'tc2-factice-session': '"u-a"',
      'toupie-cafard-2-compte': { uid: 'u-a', version: 4, enAttente: true }, 'toupie-cafard-2-v1': JSON.stringify(JSON.stringify({ abime: true })) });
    // 01/01 : le jeu enregistre quelque chose dès qu'il est prêt (sur un PC lent, cela arrivait tout seul) ; envoi 4 s plus tard
    await pret(o.p); await o.p.evaluate(async () => { const u = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/save.js')); const m = await import(u); m.sauver(m.charger()); });
    await o.p.waitForTimeout(6000);
    const b = await o.p.evaluate(() => JSON.parse(localStorage.getItem('tc2-factice-base')).sauvegardes['u-a']);
    ok(b.donnees.parties === 7 && b.donnees.boites === 9 && b.donnees.collection, '7 copie locale abîmée, puis le jeu enregistre : la progression en ligne reste intacte', { version: b.version, parties: b.donnees.parties });
    await o.ctx.close(); })(),
]);
await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`);
process.exit(res.every(Boolean) ? 0 : 1);
