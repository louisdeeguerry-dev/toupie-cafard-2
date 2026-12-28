// Lien cadeau Instagram (27/12) : …/?cadeau=insta → une boîte mystère normale, une seule fois par joueur (src/cadeaux.js).
// Nouveau joueur (message après le tutoriel, même rechargé), joueur existant (message tout de suite), lien rouvert, code inconnu,
// seul « cadeau » retiré de l'adresse (?ami= gardé), anglais, agent utilisateur d'Instagram avec stockage local refusé ;
// sans compte → nouveau compte / compte existant (avec et sans cadeau), boîte déjà ouverte, plusieurs connexions,
// lien ouvert avec un compte connecté quand la copie en ligne est plus récente (avec et sans conflit).
// Comptes FACTICES seulement (src/comptes-config.js servi vide) ; tout ce qui n'est pas localhost est coupé.
//   node tests/cadeau-instagram.mjs [chemin de playwright-core] [port] [dossier des captures]   (CADEAU_GROUPE : voir plus bas)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8162);
const CAPT = process.argv[4] || null;
// 27/12 : les 10 groupes de cas tournent en 4 lots parallèles (un Chrome et un port chacun : PORT à PORT + 3) ; aucun cas retiré.
// Un seul groupe : CADEAU_GROUPE=3 (ou 1,5) ; tout à la suite dans un seul Chrome, comme avant : CADEAU_GROUPE=tous
const GROUPE = process.env.CADEAU_GROUPE || null, G = n => GROUPE === 'tous' || GROUPE.split(',').map(Number).includes(n);
if (!GROUPE) {
  const { spawn } = await import('node:child_process'); const t0 = Date.now();
  const LOTS = [[5, 1], [9, 3, 4], [10, 2], [6, 7, 8]]; // équilibrés au nombre de chargements de page (environ 17 chacun)
  const lancer = (g, port) => new Promise(fin => { const d0 = Date.now();
    const e = spawn(process.execPath, [fileURLToPath(import.meta.url), PW, String(port), CAPT || ''], { env: { ...process.env, CADEAU_GROUPE: g.join(',') } });
    let t = ''; e.stdout.on('data', d => t += d); e.stderr.on('data', d => t += d); e.on('close', code => fin({ g, code, t, s: (Date.now() - d0) / 1000 }));
  });
  const lots = await Promise.all(LOTS.map((g, i) => lancer(g, PORT + i)));
  // PC chargé (4 Chrome à la fois) : un lot qui échoue est refait SEUL, une fois ; les deux sorties sont affichées
  for (const [i, l] of lots.entries()) if (l.code !== 0) { const r = await lancer(l.g, PORT); r.avant = l; lots[i] = r; }
  let bons = 0, tous = 0;
  for (const l of lots) { if (l.avant) { console.log(`--- groupes ${l.g.join(', ')} en parallèle (${l.avant.s.toFixed(0)} s, code ${l.avant.code}) :`); process.stdout.write(l.avant.t.split('\n').filter(x => !x.startsWith('ok   ')).join('\n')); console.log(`--- groupes ${l.g.join(', ')} refaits seuls (échec sous charge) :`); }
    else console.log(`--- groupes ${l.g.join(', ')} (${l.s.toFixed(0)} s, code ${l.code})`);
    process.stdout.write(l.t); bons += (l.t.match(/^ok   /gm) || []).length; tous += (l.t.match(/^(ok   |ÉCHEC)/gm) || []).length; }
  const refaits = lots.filter(l => l.avant).map(l => l.g.join(','));
  console.log(`${bons} / ${tous} ok (4 lots en parallèle, ${((Date.now() - t0) / 1000).toFixed(0)} s${refaits.length ? ` ; refaits seuls : ${refaits.join(' / ')}` : ''})`);
  process.exit(lots.every(l => l.code === 0) && bons === tous ? 0 : 1);
}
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
const MSG = /Cadeau Instagram|Instagram gift/;
const UA_INSTA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0.0.22.109 (iPhone14,5; iOS 17_5; fr_FR; fr; scale=3.00; 1170x2532)';

async function contexte(o = {}) {
  const ctx = await nav.newContext({ viewport: o.viewport || { width: 1000, height: 650 }, deviceScaleFactor: 1, ...(o.ua ? { userAgent: o.ua, isMobile: true, hasTouch: true } : {}) });
  await ctx.route('**/*', rt => (new globalThis.URL(rt.request().url()).hostname === 'localhost' ? rt.continue() : rt.abort()));
  await ctx.addInitScript(({ stockage, refuse }) => {
    if (refuse) { for (const k of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) Storage.prototype[k] = () => { throw new DOMException('refusé', 'SecurityError'); }; }
    else if (!sessionStorage.getItem('essai')) { sessionStorage.setItem('essai', '1'); localStorage.clear(); localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
      for (const [k, v] of Object.entries(stockage || {})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }
    addEventListener('DOMContentLoaded', () => { window.__bandeaux = []; let avant = false; const txt = e => [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join(''); new MutationObserver(() => { const b = document.getElementById('succesAnnonce'); if (!b) return; const texte = txt(b), c = /Cadeau Instagram|Instagram gift/.test(texte); if (c && !avant) window.__bandeaux.push({ texte, tutoFait: !!window.__tc2?.save?.()?.tutoFait }); else if (c) window.__bandeaux[window.__bandeaux.length - 1].texte = texte; avant = c; }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
    addEventListener('DOMContentLoaded', () => { window.__arrivees = []; let el = null; new MutationObserver(() => { const b = document.getElementById('cadeauArrivee'); if (!b) { el = null; return; } if (b !== el) { el = b; window.__arrivees.push(b.textContent); } else window.__arrivees[window.__arrivees.length - 1] = b.textContent; }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
  }, { stockage: o.stockage, refuse: !!o.refuse });
  const p = await ctx.newPage(); p.setDefaultNavigationTimeout(120000); const err = []; // (PC chargé : chargements lents) p.on('pageerror', e => err.push(e.message));
  return { ctx, p, err };
}
const pret = async p => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); };
const aller = async (p, q = '') => { await p.goto(URL + q); await pret(p); await p.waitForTimeout(6500); }; // (le message part 1,5 s après le chargement)
const etat = p => p.evaluate(() => { const s = window.__tc2.save(); let b = null; try { b = JSON.parse(localStorage.getItem('tc2-factice-base') || 'null')?.sauvegardes?.['u-a']; } catch { /* stockage refusé */ }
  let local = null; try { local = JSON.parse(localStorage.getItem('toupie-cafard-2-v1')); } catch { /* idem */ }
  const f = x => x && typeof x === 'object' ? { boites: x.boites, cadeaux: (x.cadeaux || []).join(), attente: (x.cadeauxAAnnoncer || []).join(), fait: !!x.tutoFait, parties: x.parties } : null;
  const en = b ? (typeof b.donnees === 'string' ? JSON.parse(b.donnees) : b.donnees) : null;
  return { jeu: f(s), local: f(local), enLigne: en ? { ...f(en), v: b.version } : null, adresse: location.search, messages: (window.__bandeaux || []).filter(x => /Cadeau Instagram|Instagram gift/.test(x.texte)).map(x => x.texte), arrivees: window.__arrivees || [] }; });

let VRAIE; // une vraie sauvegarde de premier lancement
{ const { ctx, p } = await contexte(); await aller(p); VRAIE = await p.evaluate(() => JSON.parse(JSON.stringify(window.__tc2.save()))); await ctx.close(); }
const sv = o => ({ ...VRAIE, tutoDuel1: false, boitesRang: [], cadeaux: [], ...o });
const neuf = { tutoFait: false, tutoRecompense: false, parties: 0 }, fait = { tutoFait: true, tutoRecompense: true };

// 1. Nouveau joueur, lien avec ?ami= : boîte tout de suite, message après le tutoriel ; lien rouvert et rechargé : rien de plus
if (G(1)) { const { ctx, p, err } = await contexte(); await aller(p, '?cadeau=insta&ami=ABCD'); const a = await etat(p);
  ok(a.jeu.boites === VRAIE.boites + 1 && a.jeu.cadeaux === 'insta' && a.local?.cadeaux === 'insta' && a.local.boites === a.jeu.boites, '1 nouveau joueur : la boîte est enregistrée tout de suite', a);
  ok(a.adresse === '?ami=ABCD', '1 seul « cadeau » est retiré de l\'adresse (?ami= gardé)', a.adresse);
  ok(!a.messages.length && a.jeu.attente === 'insta', '1 tutoriel pas fini : pas de message, il attend', a);
  await aller(p, '?cadeau=insta'); const b = await etat(p); await p.reload(); await pret(p); await p.waitForTimeout(5000); const c = await etat(p);
  ok(b.jeu.boites === a.jeu.boites && c.jeu.boites === a.jeu.boites && !b.messages.length && !c.messages.length && c.jeu.attente === 'insta', '1 lien rouvert puis rechargé : pas de 2e boîte, le message attend toujours', { b, c });
  // fin du tutoriel simulée (le vrai tutoriel joué en entier : tests/tuto-complet.mjs, cas -cadeau)
  await p.evaluate(() => { const s = window.__tc2.save(); s.tutoFait = true; s.tutoRecompense = true; window.__tutoFini(); }); await p.waitForTimeout(2500); const d = await etat(p);
  await p.reload(); await pret(p); await p.waitForTimeout(5000); const e = await etat(p);
  ok(d.messages.length === 1 && !d.jeu.attente && !e.messages.length, '1 tutoriel fini : le message une fois, plus jamais ensuite', { d, e });
  ok(!err.length, '1 aucune erreur', err.slice(0, 2)); await ctx.close(); }

// 2. Joueur existant : message tout de suite (captures PC et téléphone), lien rouvert : rien ; anglais
if (G(2)) for (const [nom, vp, en] of [['pc', { width: 1280, height: 800 }], ['telephone', { width: 375, height: 812 }], ['pc-en', { width: 1280, height: 800 }, true]]) {
  const { ctx, p, err } = await contexte({ viewport: vp, stockage: { 'toupie-cafard-2-v1': sv({ ...fait, boites: 0, parties: 5 }), ...(en ? { 'tc2-langue': 'en' } : {}) } });
  await p.goto(URL + '?cadeau=insta'); await pret(p); await p.waitForFunction(() => document.getElementById('succesAnnonce')?.classList.contains('visible'), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(500);
  const vu = await p.evaluate(() => { const b = document.getElementById('succesAnnonce') || document.createElement('div'); const txt = e => [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join(''); return { visible: b.classList.contains('visible'), texte: txt(b) }; });
  if (CAPT && !en) { fs.mkdirSync(CAPT, { recursive: true }); await p.screenshot({ path: path.join(CAPT, `cadeau-${nom}.png`) }); }
  await p.waitForTimeout(4000); const a = await etat(p);
  const m = vu.visible ? vu.texte : a.messages[0] || ''; // (sous charge, le message peut être déjà reparti : la liste des messages arrivés le garde)
  ok(a.messages.length === 1 && (en ? m.startsWith('🎁 Instagram gift: 1 mystery box!') : m.startsWith('🎁 Cadeau Instagram : 1 boîte mystère !')) && a.jeu.boites === 1 && a.jeu.cadeaux === 'insta' && !a.jeu.attente, `2 ${nom} joueur existant : 1 boîte, message « ${vu.texte} »`, { vu, a });
  await aller(p, '?cadeau=insta'); const b = await etat(p);
  ok(b.jeu.boites === 1 && !b.messages.length && !err.length, `2 ${nom} lien rouvert : ni boîte ni message de plus, aucune erreur`, { b, err: err.slice(0, 2) });
  await ctx.close();
}

// 3. Code inconnu : ignoré, sans erreur ; les autres paramètres restent
if (G(3)) { const { ctx, p, err } = await contexte({ stockage: { 'toupie-cafard-2-v1': sv({ ...fait, boites: 2, parties: 5 }) } }); await aller(p, '?x=1&cadeau=zzz'); const a = await etat(p);
  ok(a.jeu.boites === 2 && !a.jeu.cadeaux && !a.messages.length && a.adresse === '?x=1' && !err.length, '3 code inconnu : rien donné, aucune erreur, ?x=1 gardé', { a, err }); await ctx.close(); }

// 4. Agent utilisateur d'Instagram, stockage local refusé : la boîte en mémoire, aucune erreur (la vraie application n'est PAS testée)
if (G(4)) { const { ctx, p, err } = await contexte({ ua: UA_INSTA, refuse: true, viewport: { width: 375, height: 812 } }); await aller(p, '?cadeau=insta');
  const a = await p.evaluate(() => ({ boites: window.__tc2.save().boites, cadeaux: (window.__tc2.save().cadeaux || []).join(), adresse: location.search, ua: navigator.userAgent.includes('Instagram') }));
  ok(a.ua && a.boites === VRAIE.boites + 1 && a.cadeaux === 'insta' && a.adresse === '' && !err.length, '4 Instagram, stockage refusé : boîte donnée en mémoire, aucune erreur', { a, err: err.slice(0, 2) }); await ctx.close(); }

// 5. Comptes : sans compte (cadeau reçu) → connexion ; puis rechargements (plusieurs connexions) : ni perte ni double
const base = enLigne => ({ comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: 'Aaa', mdp: 'essai-local-1' } }, sauvegardes: enLigne ? { 'u-a': enLigne } : {} });
const connexion = (enLigne, local, meta) => ({ 'tc2-factice-base': base(enLigne), 'tc2-factice-session': '"u-a"', ...(meta ? { 'toupie-cafard-2-compte': meta } : {}), ...(local ? { 'toupie-cafard-2-v1': local } : {}) });
const avecCadeau = o => sv({ cadeaux: ['insta'], ...o });
async function cas(nom, stockage, attendu, { q = '', choix = null } = {}) {
  const { ctx, p, err } = await contexte({ stockage }); await p.goto(URL + q);
  if (choix) { const s = choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs'; await p.waitForSelector(s, { state: 'visible', timeout: 20000 }); await p.click(s); }
  await pret(p); await p.waitForTimeout(6000); const a = await etat(p);
  await p.reload(); await pret(p); await p.waitForTimeout(4000); const b = await etat(p);
  await p.goto(URL + '?cadeau=insta'); await pret(p); await p.waitForTimeout(4000); const c = await etat(p); // lien rouvert, compte connecté
  const bon = s => ['jeu', 'local', 'enLigne'].every(k => s[k] && s[k].boites === attendu.boites && s[k].cadeaux === 'insta');
  ok(bon(a) && bon(b) && bon(c) && !err.length, `${nom} → ${attendu.boites} boîtes, cadeau noté partout, après rechargement et lien rouvert`, { a, b, c, err: err.slice(0, 2) });
  await ctx.close(); return { a, b, c };
}
if (G(5)) await cas('5a sans compte → nouveau compte', connexion(null, avecCadeau({ ...neuf, boites: 2 })), { boites: 2 });
if (G(5)) { const r = await cas('5b sans compte → compte existant SANS cadeau (+1)', connexion({ version: 3, donnees: sv({ ...fait, boites: 3, parties: 5 }) }, avecCadeau({ ...neuf, boites: 2, cadeauxAAnnoncer: ['insta'] })), { boites: 4 });
  ok(r.a.messages.length === 1 && !r.b.messages.length, '5b le message pas encore vu suit le compte (tutoriel fait) : une fois', r.a.messages); }
if (G(5)) await cas('5c sans compte → compte existant AVEC cadeau (rien de plus)', connexion({ version: 3, donnees: avecCadeau({ ...fait, boites: 3, parties: 5 }) }, avecCadeau({ ...neuf, boites: 2 })), { boites: 3 });
if (G(5)) await cas('5d boîte déjà ouverte sans compte → compte existant (+1)', connexion({ version: 3, donnees: sv({ ...fait, boites: 3, parties: 5 }) }, avecCadeau({ ...fait, boites: 0, parties: 0 })), { boites: 4 });
// 6. Lien ouvert avec un compte connecté, l'autre appareil plus récent (rien en attente ici) : la copie en ligne est prise, PUIS le cadeau
if (G(6)) await cas('6a compte connecté, copie en ligne plus récente, lien', connexion({ version: 6, donnees: sv({ ...fait, boites: 2, parties: 8 }) }, sv({ ...fait, boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: false }), { boites: 3 }, { q: '?cadeau=insta' });
// 6b/6c : cadeau reçu ici mais pas encore envoyé, et l'autre appareil a joué : « déjà reçu » gardé, dans les deux choix
const conflit = () => connexion({ version: 6, donnees: sv({ ...fait, boites: 2, parties: 8 }) }, avecCadeau({ ...fait, boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: true });
if (G(6)) await cas('6b conflit, « garder l\'autre appareil » : le cadeau d\'ici le suit (+1)', conflit(), { boites: 3 }, { choix: 'compte' });
if (G(6)) await cas('6c conflit, « garder cet appareil »', conflit(), { boites: 1 }, { choix: 'ici' });

// 7. Bandeau d'arrivée (nouveau joueur, boîte enregistrée) : court, sans clic, ne cache aucun bouton ; retiré dès que le tutoriel démarre
const bandeau = p => p.evaluate(() => { const b = document.getElementById('cadeauArrivee'); if (!b) return null; const r = b.getBoundingClientRect();
  const sous = [...document.querySelectorAll('button, a, [role=button], .bulle, #tutoBulle, [class*=bulle]')].filter(e => { const q = e.getBoundingClientRect(); return e.checkVisibility?.() !== false && q.width && q.height && getComputedStyle(e).visibility !== 'hidden' && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).map(e => e.id || e.className || e.tagName);
  const txt = e => [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join('');
  return { texte: txt(b), visible: b.classList.contains('visible'), clic: getComputedStyle(b).pointerEvents, sous }; });
if (G(7)) for (const [nom, vp, en] of [['pc', { width: 1280, height: 800 }], ['telephone', { width: 375, height: 812 }], ['pc-en', { width: 1280, height: 800 }, true]]) {
  const { ctx, p, err } = await contexte({ viewport: vp, stockage: en ? { 'tc2-langue': 'en' } : {} });
  await p.goto(URL + '?cadeau=insta'); await pret(p); await p.waitForFunction(() => document.getElementById('cadeauArrivee')?.classList.contains('visible'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  const a = await bandeau(p); if (CAPT && !en) await p.screenshot({ path: path.join(CAPT, `arrivee-${nom}.png`) });
  await p.waitForTimeout(5000); const b = await bandeau(p);
  ok(a && a.visible && a.texte === (en ? '🎁 Your mystery box is saved: open it after the tutorial' : '🎁 Ta boîte mystère est enregistrée : à ouvrir après le tutoriel') && a.clic === 'none' && !a.sous.length && !b && !err.length, `7 ${nom} nouveau joueur : bandeau « ${a?.texte} », sans clic, rien dessous, parti tout seul`, { a, b, err: err.slice(0, 2) });
  await ctx.close();
}
if (G(7)) { const { ctx, p } = await contexte(); await p.goto(URL + '?cadeau=insta'); await pret(p); await p.waitForFunction(() => document.getElementById('cadeauArrivee'), null, { timeout: 15000 }).catch(() => {});
  await p.click('#jouer'); await p.waitForTimeout(800); const a = await bandeau(p); ok(!a, '7 le tutoriel démarre : bandeau retiré tout de suite (aucune bulle cachée)', a); await ctx.close(); }
if (G(7)) for (const [nom, o] of [['joueur existant (message complet à la place)', { stockage: { 'toupie-cafard-2-v1': sv({ ...fait, boites: 0, parties: 5 }) } }], ['code inconnu', { q: '?cadeau=zzz' }], ['lien coupé (__SANS_CADEAU_LIEN)', { coupe: true }]]) {
  const { ctx, p } = await contexte(o); if (o.coupe) await ctx.addInitScript(() => { globalThis.__SANS_CADEAU_LIEN = true; });
  await aller(p, o.q || '?cadeau=insta'); const a = await etat(p); ok(!a.arrivees.length, `7 ${nom} : pas de bandeau d'arrivée`, a); await ctx.close(); }

// 8. Cadeau déjà reçu (même appareil, lien rouvert) : petit message, sans boîte ni blocage ; anglais
if (G(8)) for (const en of [false, true]) {
  const { ctx, p, err } = await contexte({ stockage: { 'toupie-cafard-2-v1': avecCadeau({ ...fait, boites: 2, parties: 5 }), ...(en ? { 'tc2-langue': 'en' } : {}) } }); await aller(p, '?cadeau=insta'); const a = await etat(p);
  ok(a.jeu.boites === 2 && a.arrivees.length === 1 && a.arrivees[0] === (en ? 'Gift already received' : 'Cadeau déjà reçu') && !a.messages.length && !err.length, `8 déjà reçu (${en ? 'en' : 'fr'}) : « ${a.arrivees[0]} », aucune boîte`, a);
  await p.click('#jouer'); await p.waitForTimeout(1500); ok(!err.length && !(await bandeau(p)), '8 le jeu reste utilisable : Jouer marche, bandeau retiré, aucune erreur', err.slice(0, 2)); await ctx.close(); }

// 9. Même compte sur un autre appareil ou navigateur, et hors ligne : un compte = un cadeau
if (G(9)) await cas('9a autre appareil (copie locale en retard, sans cadeau) ; le compte l\'a déjà', connexion({ version: 6, donnees: avecCadeau({ ...fait, boites: 2, parties: 8 }) }, sv({ ...fait, boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: false }), { boites: 2 }, { q: '?cadeau=insta' });
if (G(9)) await cas('9b navigateur vierge, compte connecté qui l\'a déjà', connexion({ version: 6, donnees: avecCadeau({ ...fait, boites: 2, parties: 8 }) }, null), { boites: 2 }, { q: '?cadeau=insta' });
async function horsLigne(nom, enLigne, attendu) {
  const { ctx, p, err } = await contexte({ stockage: { ...connexion({ version: 6, donnees: enLigne }, sv({ ...fait, boites: 1, parties: 3 }), { uid: 'u-a', version: 4, enAttente: false }), 'tc2-factice-hors-ligne': '1' } });
  await aller(p, '?cadeau=insta'); const a = await etat(p);
  await p.evaluate(() => localStorage.removeItem('tc2-factice-hors-ligne')); await p.reload(); await pret(p); await p.waitForTimeout(6000); const b = await etat(p);
  await p.reload(); await pret(p); await p.waitForTimeout(4000); const c = await etat(p);
  ok(a.jeu.boites === 1 && !a.jeu.cadeaux && !a.arrivees.length && b.jeu.boites === attendu && c.jeu.boites === attendu && c.enLigne?.boites === attendu && c.jeu.cadeaux === 'insta' && !err.length, `${nom} : hors ligne rien, au retour du réseau ${attendu} boîtes, une seule fois`, { a, b, c, err: err.slice(0, 2) });
  await ctx.close(); return b; }
if (G(9)) { const b = await horsLigne('9c hors ligne, le compte l\'a déjà', avecCadeau({ ...fait, boites: 2, parties: 8 }), 2); ok(b.arrivees[0] === 'Cadeau déjà reçu', '9c au retour : « Cadeau déjà reçu »', b.arrivees); }
if (G(9)) await horsLigne('9d hors ligne, le compte ne l\'a pas', sv({ ...fait, boites: 2, parties: 8 }), 3);

// 10. Lien ouvert sans compte ici (boîte fermée ou déjà ouverte), puis connexion à un compte qui l'a DÉJÀ : les deux choix
// (marque : parties 7 = progression de l'appareil, 5 = celle du compte ; la boîte ouverte est représentée par boites 0)
const dejaCompte = local => connexion({ version: 3, donnees: avecCadeau({ ...fait, boites: 3, parties: 5 }) }, avecCadeau({ ...fait, parties: 7, ...local }));
if (G(10)) for (const [ouverte, boitesIci] of [[false, 1], [true, 0]]) {
  const tag = ouverte ? 'boîte déjà ouverte' : 'boîte fermée';
  const r1 = await cas(`10 ${tag}, « garder mon compte »`, dejaCompte({ boites: boitesIci }), { boites: 3 }, { choix: 'compte' });
  ok(r1.a.jeu.parties === 5 && r1.c.jeu.parties === 5, `10 ${tag}, « garder mon compte » : la progression de l'appareil (et le contenu de sa boîte) ne passe pas`, r1.a.jeu);
  const r2 = await cas(`10 ${tag}, « garder cet appareil »`, dejaCompte({ boites: boitesIci }), { boites: boitesIci }, { choix: 'ici' });
  ok(r2.a.jeu.parties === 7, `10 ${tag}, « garder cet appareil » : la progression de l'appareil remplace celle du compte (un seul cadeau dedans)`, r2.a.jeu);
}

await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`);
process.exit(res.every(Boolean) ? 0 : 1);
