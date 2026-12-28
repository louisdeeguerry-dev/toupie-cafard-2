// Cadeau du premier achat (27/12, Louis) : 10 boîtes ajoutées à la main dans la sauvegarde en ligne du joueur (src/cadeaux.js « premier-achat »).
// Le jeu montre une vraie fenêtre à l'accueil (jusqu'au clic « Merci ! ») ; le lien ?cadeau=premier-achat ne donne jamais rien (dépôt public).
// Reprise au lancement, conflit (deux choix), jeu déjà ouvert, lien (sans compte, connecté, hors ligne, gardé d'avant), partie, autre fenêtre, anglais.
// Comptes FACTICES seulement (src/comptes-config.js servi vide) ; tout ce qui n'est pas localhost est coupé.
//   node tests/cadeau-premier-achat.mjs [chemin de playwright-core] [port] [dossier des captures]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8167);
const CAPT = process.argv[4] || null;
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.ktx2': 'image/ktx2' };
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
const ok = (c, nom, d) => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
async function contexte(o = {}) {
  const ctx = await nav.newContext({ viewport: o.viewport || { width: 1000, height: 650 }, deviceScaleFactor: 1, ...(o.ua ? { userAgent: o.ua, isMobile: true, hasTouch: true } : {}) });
  await ctx.route('**/*', rt => (new globalThis.URL(rt.request().url()).hostname === 'localhost' ? rt.continue() : rt.abort()));
  await ctx.addInitScript(({ stockage, refuse }) => {
    if (refuse) { for (const k of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) Storage.prototype[k] = () => { throw new DOMException('refusé', 'SecurityError'); }; }
    else if (!sessionStorage.getItem('essai')) { sessionStorage.setItem('essai', '1'); localStorage.clear(); localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
      for (const [k, v] of Object.entries(stockage || {})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }
    addEventListener('DOMContentLoaded', () => { window.__bandeaux = []; let avant = false; const txt = e => [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join(''); new MutationObserver(() => { const b = document.getElementById('succesAnnonce'); if (!b) return; const texte = txt(b), c = /Cadeau Instagram|Instagram gift/.test(texte); if (c && !avant) window.__bandeaux.push({ texte, tutoFait: !!window.__tc2?.save?.()?.tutoFait }); else if (c) window.__bandeaux[window.__bandeaux.length - 1].texte = texte; avant = c; }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
    addEventListener('DOMContentLoaded', () => { window.__fenetres = 0; let f = null; new MutationObserver(() => { const e = document.getElementById('cadeauFenetre'); if (e && e !== f) window.__fenetres++; f = e; }).observe(document.body, { childList: true, subtree: true }); });
    addEventListener('DOMContentLoaded', () => { window.__arrivees = []; let el = null; new MutationObserver(() => { const b = document.getElementById('cadeauArrivee'); if (!b) { el = null; return; } if (b !== el) { el = b; window.__arrivees.push(b.textContent); } else window.__arrivees[window.__arrivees.length - 1] = b.textContent; }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
  }, { stockage: o.stockage, refuse: !!o.refuse });
  const p = await ctx.newPage(); p.setDefaultNavigationTimeout(120000); const err = []; // (PC chargé : chargements lents) p.on('pageerror', e => err.push(e.message));
  return { ctx, p, err };
}
const pret = async p => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); };
const aller = async (p, q = '') => { await p.goto(URL + q); await pret(p); await p.waitForTimeout(5000); };
const recharger = async p => { await p.reload(); await pret(p); await p.waitForTimeout(5000); };
const FR = "Merci d'être le premier joueur à avoir fait un achat sur notre jeu. Voici 10 boîtes, rien que pour toi.";
const EN = 'Thank you for being the first player to make a purchase in our game. Here are 10 boxes, just for you.';
const etat = p => p.evaluate(() => { const s = window.__tc2.save(); let b = null, local = null, attente = null;
  try { b = JSON.parse(localStorage.getItem('tc2-factice-base') || 'null')?.sauvegardes?.['u-a']; local = JSON.parse(localStorage.getItem('toupie-cafard-2-v1')); attente = localStorage.getItem('tc2-cadeau-lien-attente'); } catch { /* rien */ }
  const f = x => x && typeof x === 'object' ? { boites: x.boites, cadeaux: (x.cadeaux || []).join(), attente: (x.cadeauxAAnnoncer || []).join(), parties: x.parties } : null;
  const en = b ? (typeof b.donnees === 'string' ? JSON.parse(b.donnees) : b.donnees) : null;
  const w = document.getElementById('cadeauFenetre'), btn = document.getElementById('cadeauFenetreMerci'), r = btn?.getBoundingClientRect();
  const txt = e => e ? [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join('') : null;
  return { jeu: f(s), local: f(local), enLigne: en ? { ...f(en), v: b.version } : null, adresse: location.search, lienAttente: attente,
    fenetre: w ? { texte: txt(document.getElementById('cadeauFenetreTexte')), bouton: txt(btn), h: Math.round(r.height), w: Math.round(r.width), img: !!w.querySelector('img')?.naturalWidth } : null,
    fois: window.__fenetres || 0, annonces: (window.__bandeaux || []).length }; });
const merci = async p => { await p.click('#cadeauFenetreMerci'); await p.waitForTimeout(800); };
const attendreFenetre = p => p.waitForSelector('#cadeauFenetre', { timeout: 15000 }).catch(() => null);

let VRAIE;
{ const { ctx, p } = await contexte(); await aller(p); VRAIE = await p.evaluate(() => JSON.parse(JSON.stringify(window.__tc2.save()))); await ctx.close(); }
const sv = o => ({ ...VRAIE, tutoFait: true, tutoRecompense: true, tutoDuel1: false, boitesRang: [], cadeaux: [], ...o });
const L = sv({ boites: 1, parties: 3 }); // copie de l'appareil
const DON = o => sv({ boites: 11, parties: 3, cadeaux: ['premier-achat'], cadeauxAAnnoncer: ['premier-achat'], ...o }); // ce que le chef de projet écrit en ligne
const base = enLigne => ({ comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: 'Aaa', mdp: 'essai-local-1' } }, sauvegardes: enLigne ? { 'u-a': enLigne } : {} });
const connexion = (enLigne, local, meta) => ({ 'tc2-factice-base': base(enLigne), 'tc2-factice-session': '"u-a"', ...(meta ? { 'toupie-cafard-2-compte': meta } : {}), ...(local ? { 'toupie-cafard-2-v1': local } : {}) });
const bon = (s, n = 11) => ['jeu', 'local', 'enLigne'].every(k => s[k] && s[k].boites === n && s[k].cadeaux === 'premier-achat');
// Fin commune : fenêtre vue une fois, gardée tant qu'on n'a pas cliqué (rechargement), retirée au clic, jamais revue ; 11 boîtes partout
async function suite(nom, p, err, n = 11) {
  const a = await etat(p);
  ok(a.fenetre?.texte === FR && a.fenetre.bouton === 'Merci !' && a.fenetre.img && a.fenetre.h >= 40 && a.jeu.boites === n && a.annonces === 0, `${nom} : 10 boîtes, fenêtre avec image et « Merci ! » (bouton ${a.fenetre?.w}×${a.fenetre?.h}), pas d'annonce de 4 s`, a);
  await recharger(p); const b = await etat(p);
  ok(b.fenetre && b.jeu.boites === n && b.jeu.attente === 'premier-achat', `${nom} : rechargé avant le clic, la fenêtre revient (rien de perdu)`, b);
  await merci(p); const c = await etat(p);
  ok(!c.fenetre && c.jeu.attente === '' && c.local.attente === '' && c.jeu.boites === n, `${nom} : « Merci ! » ferme la fenêtre et la retire de la sauvegarde`, c);
  await p.waitForTimeout(6000); await recharger(p); await p.waitForTimeout(2000); const d = await etat(p);
  ok(!d.fenetre && d.fois === 0 && bon(d, n) && d.enLigne.attente === '' && !err.length, `${nom} : rechargé après le clic : plus de fenêtre, ${n} boîtes (jeu, appareil, en ligne), une seule fois`, { d, err: err.slice(0, 2) });
}

// 1. Copie en ligne plus récente (cadeau ajouté à la main), reprise au lancement
{ const { ctx, p, err } = await contexte({ stockage: connexion({ version: 5, donnees: DON() }, L, { uid: 'u-a', version: 4, enAttente: false }) });
  await aller(p); await attendreFenetre(p); await suite('1 reprise au lancement', p, err); await ctx.close(); }

// 2. Conflit au lancement (l'appareil a aussi changé) : les deux choix
for (const choix of ['compte', 'ici']) {
  const { ctx, p, err } = await contexte({ stockage: connexion({ version: 5, donnees: DON({ parties: 5 }) }, sv({ boites: 1, parties: 7 }), { uid: 'u-a', version: 4, enAttente: true }) });
  await p.goto(URL); const s = choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs';
  await p.waitForSelector(s, { state: 'visible', timeout: 30000 }); await p.waitForTimeout(2500);
  const pendant = await p.evaluate(() => !!document.getElementById('cadeauFenetre')); await p.click(s);
  await pret(p); await p.waitForTimeout(6000); await attendreFenetre(p); const a = await etat(p);
  ok(!pendant && a.jeu.parties === (choix === 'ici' ? 7 : 5), `2 conflit, garder ${choix === 'ici' ? 'cet appareil' : 'le compte'} : la bonne progression, pas de fenêtre par-dessus le choix`, { pendant, a });
  await suite(`2 conflit (${choix})`, p, err); await ctx.close(); }

// 3. Jeu déjà ouvert quand la copie en ligne change, puis conflit à l'envoi suivant : les deux choix
for (const choix of ['compte', 'ici']) {
  const { ctx, p, err } = await contexte({ stockage: connexion({ version: 4, donnees: L }, L, { uid: 'u-a', version: 4, enAttente: false }) });
  await aller(p); const avant = await etat(p);
  await p.evaluate(don => { const b = JSON.parse(localStorage.getItem('tc2-factice-base')); b.sauvegardes['u-a'] = { version: 5, donnees: don }; localStorage.setItem('tc2-factice-base', JSON.stringify(b));
    const s = window.__tc2.save(); s.parties = 7; localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s));
    const m = JSON.parse(localStorage.getItem('toupie-cafard-2-compte')); m.enAttente = true; localStorage.setItem('toupie-cafard-2-compte', JSON.stringify(m)); dispatchEvent(new Event('online')); }, DON());
  const s = choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs';
  await p.waitForSelector(s, { state: 'visible', timeout: 30000 }); await p.click(s);
  if (choix === 'compte') { await pret(p); await p.waitForTimeout(5000); } // la page se recharge sur la copie en ligne
  await attendreFenetre(p); await p.waitForTimeout(1500); const a = await etat(p);
  ok(!avant.fenetre && avant.jeu.boites === 1 && a.jeu.boites === 11 && a.local.boites === 11, `3 jeu ouvert, garder ${choix === 'ici' ? 'cet appareil' : 'le compte'} : 11 boîtes dans le jeu ouvert et sur l'appareil`, { avant, a });
  if (choix === 'ici') { /* le clic sauvegarde la partie en mémoire : c'est « la sauvegarde suivante » */ await p.click('#cadeauFenetreMerci').catch(() => {}); await p.waitForTimeout(7000); const b = await etat(p);
    ok(b.enLigne?.boites === 11 && b.enLigne.cadeaux === 'premier-achat' && b.jeu.parties === 7, '3 garder cet appareil : la copie envoyée garde les 10 boîtes (la sauvegarde suivante du jeu ne les efface pas)', b);
    await recharger(p); await p.waitForTimeout(2000); const c = await etat(p);
    ok(bon(c) && !c.fenetre && c.fois === 0 && !err.length, '3 garder cet appareil : rechargé, 11 boîtes partout, fenêtre vue une seule fois', { c, err: err.slice(0, 2) }); }
  else await suite('3 jeu ouvert (compte)', p, err);
  await ctx.close(); }

// 4. Le lien ?cadeau=premier-achat ne donne rien : sans compte, connecté, hors ligne (lien en attente), lien gardé d'avant
const rien = (a, n) => a.jeu.boites === n && !a.jeu.cadeaux && !a.jeu.attente && !a.fenetre && !a.lienAttente && a.adresse === '';
{ const { ctx, p, err } = await contexte({ stockage: { 'toupie-cafard-2-v1': L } }); await aller(p, '?cadeau=premier-achat'); const a = await etat(p); await recharger(p); const b = await etat(p);
  ok(rien(a, 1) && rien(b, 1) && !err.length, '4 lien sans compte : rien (code inconnu), adresse nettoyée', { a, b }); await ctx.close(); }
{ const { ctx, p, err } = await contexte({ stockage: connexion({ version: 4, donnees: L }, L, { uid: 'u-a', version: 4, enAttente: false }) }); await aller(p, '?cadeau=PREMIER-ACHAT'); await p.waitForTimeout(5000); const a = await etat(p);
  ok(rien(a, 1) && a.enLigne.boites === 1 && !a.enLigne.cadeaux && !err.length, '4 lien connecté (majuscules) : rien, ni ici ni en ligne', a); await ctx.close(); }
{ const { ctx, p, err } = await contexte({ stockage: { ...connexion({ version: 4, donnees: L }, L, { uid: 'u-a', version: 4, enAttente: false }), 'tc2-factice-hors-ligne': '1' } }); await aller(p, '?cadeau=premier-achat'); const a = await etat(p);
  await p.evaluate(() => localStorage.removeItem('tc2-factice-hors-ligne')); await recharger(p); await p.waitForTimeout(3000); const b = await etat(p);
  ok(rien(a, 1) && rien(b, 1) && !b.enLigne.cadeaux && !err.length, '4 lien hors ligne : pas gardé en attente, rien au retour du réseau', { a, b }); await ctx.close(); }
{ const { ctx, p, err } = await contexte({ stockage: { ...connexion({ version: 4, donnees: L }, L, { uid: 'u-a', version: 4, enAttente: false }), 'tc2-cadeau-lien-attente': 'premier-achat' } }); await aller(p); await p.waitForTimeout(3000); const a = await etat(p);
  ok(a.jeu.boites === 1 && !a.jeu.cadeaux && !a.fenetre && a.enLigne.boites === 1 && !err.length, '4 lien gardé en attente d\'avant : rien', a); await ctx.close(); }

// 5. Jamais pendant une partie ni par-dessus une autre fenêtre ; anglais ; captures PC et téléphone
{ const { ctx, p, err } = await contexte({ stockage: { 'toupie-cafard-2-v1': L } }); await aller(p);
  const ajouter = () => p.evaluate(() => { const s = window.__tc2.save(); s.boites += 10; s.cadeaux = ['premier-achat']; s.cadeauxAAnnoncer = ['premier-achat']; localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); });
  await p.evaluate(() => window.__tc2.demarrerTest(1)); await ajouter(); await p.waitForTimeout(4500); const a = await etat(p);
  ok(!a.fenetre && a.fois === 0, '5 pendant une partie : pas de fenêtre', a);
  await recharger(p); await attendreFenetre(p); const b = await etat(p); ok(!!b.fenetre, '5 retour à l\'accueil (rechargé) : la fenêtre s\'ouvre', b); await merci(p);
  await p.evaluate(() => document.getElementById('compte').classList.remove('cache')); await ajouter(); await p.waitForTimeout(4500); const c = await etat(p);
  await p.evaluate(() => document.getElementById('compte').classList.add('cache')); await attendreFenetre(p); const d = await etat(p);
  ok(!c.fenetre && !!d.fenetre && !err.length, '5 autre fenêtre ouverte : elle attend qu\'elle se ferme', { c, d }); await ctx.close(); }
for (const [nom, vp, en] of [['pc', { width: 1000, height: 650 }], ['telephone', { width: 390, height: 800 }], ['pc-en', { width: 1000, height: 650 }, true]]) {
  const { ctx, p, err } = await contexte({ viewport: vp, stockage: { 'toupie-cafard-2-v1': DON(), ...(en ? { 'tc2-langue': 'en' } : {}) } }); await aller(p); await attendreFenetre(p); await p.waitForTimeout(1500); const a = await etat(p);
  const dedans = await p.evaluate(() => { const r = document.querySelector('#cadeauFenetre .panneau').getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; });
  ok(a.fenetre?.texte === (en ? EN : FR) && a.fenetre.bouton === (en ? 'Thanks!' : 'Merci !') && a.fenetre.h >= 40 && dedans && !err.length, `5 ${nom} : texte ${en ? 'anglais' : 'français'}, bouton ${a.fenetre?.w}×${a.fenetre?.h}, fenêtre entière à l'écran`, a);
  if (CAPT) { fs.mkdirSync(CAPT, { recursive: true }); await p.screenshot({ path: path.join(CAPT, `premier-achat-${nom}.png`) }); }
  await ctx.close(); }

await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`);
process.exit(res.every(Boolean) ? 0 : 1);
