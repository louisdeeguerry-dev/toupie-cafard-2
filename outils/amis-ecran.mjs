// Essai écran des amis par pseudo (28/12/2026) : deux comptes FACTICES dans deux onglets, aucun appel au vrai serveur (toute adresse
// hors localhost est bloquée et comptée). PC (1000 × 650) invite, téléphone (Pixel 7) rejoint sans taper le code.
//   node outils/amis-ecran.mjs [dossier des captures] [chemin de playwright-core]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const CAP = process.argv[2] || '', PW = process.argv[3] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const nav = await chromium.launch({ channel: 'chrome', headless: true }), dehors = new Set(), URL0 = 'http://localhost:8147/';
let nbOk = 0, nbKo = 0; const ok = (c, nom, d) => { c ? nbOk++ : nbKo++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c || d === undefined ? '' : ' ' + JSON.stringify(d)}`); };
const base = { comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: 'Alpha', mdp: 'x' }, 'b@example.com': { uid: 'u-b', email: 'b@example.com', pseudo: 'Beta-2', mdp: 'x' }, 'c@example.com': { uid: 'u-c', email: 'c@example.com', pseudo: 'Gamma', mdp: 'x' } }, sauvegardes: {} };
const SAUVE = { epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 3 };
async function contexte(stock = {}) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.origin !== 'http://localhost:8147') { dehors.add(u.host); return r.abort(); }
    if (u.pathname === '/src/comptes-config.js') return r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => r.fulfill(e ? { status: 404, body: '' } : { contentType: T[path.extname(f)] || 'application/octet-stream', body: d }).catch(() => {}));
  });
  const s = { 'tc2-comptes-factices': '1', 'tc2-factice-base': JSON.stringify({ ...base, sauvegardes: { 'u-a': { donnees: SAUVE, version: 1 } } }), 'tc2-langue': 'fr', ...stock };
  await ctx.addInitScript(s => { if (localStorage.getItem('essai')) return; localStorage.setItem('essai', '1'); for (const [k, v] of Object.entries(s)) if (k !== 'sauve') localStorage.setItem(k, v);
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s.sauve)); }, { ...s, sauve: SAUVE });
  return ctx;
}
async function onglet(ctx, uid, { tel = false, avant = null, langue = null } = {}) {
  const p = await ctx.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message)); p.on('dialog', d => { p.dialogue = d.message(); d.accept(); });
  // la session de l'onglet prime ; celle du navigateur fait comprendre au jeu qu'un compte est connecté (sauvegarde factice commune)
  if (uid) await p.addInitScript(u => { sessionStorage.setItem('tc2-factice-session', JSON.stringify(u)); if (!localStorage.getItem('tc2-factice-session')) { localStorage.setItem('tc2-factice-session', '"u-a"'); localStorage.setItem('toupie-cafard-2-compte', '{"uid":"u-a","version":1}'); } }, uid);
  if (avant) await p.addInitScript(avant);
  if (langue) await p.addInitScript(l => { localStorage.setItem('tc2-langue', l); }, langue);
  if (tel) { const c = await ctx.newCDPSession(p); await p.setViewportSize({ width: 412, height: 839 }); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); }
  await p.goto(URL0 + '?local', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { window.__tc2.save().tutoFait = true; for (const v of document.querySelectorAll('[id$="Voile"]:not(.cache)')) v.classList.add('cache'); document.getElementById('compte')?.classList.add('cache'); });
  return p;
}
const clic = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); e.click(); }, s);
const texte = (p, s = '#amisZone') => p.evaluate(s => { const e = document.querySelector(s); return e && !e.classList.contains('cache') ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, s);
const attendre = (p, motif, s = '#amisZone', ms = 6000) => p.waitForFunction(([m, s]) => { const e = document.querySelector(s); return e && !e.classList.contains('cache') && new RegExp(m, 'i').test(e.innerText.replace(/\s+/g, ' ')); }, [motif, s], { timeout: ms }).then(() => true, () => false);
const ami = p => clic(p, '#menu .carte-ami');
const photo = (p, n) => CAP && p.screenshot({ path: path.join(CAP, n + '.png') });
const petits = p => p.evaluate(() => [...document.querySelectorAll('#amisZone button, #amisZone input, #amisZone summary, #amiInvitation button')].filter(e => e.offsetParent !== null || e.closest('#amiInvitation')).map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim() || e.id, Math.round(r.width), Math.round(r.height)]; }).filter(x => x[1] < 40 || x[2] < 40));
const deborde = p => p.evaluate(() => { const z = document.querySelector('#amisZone'); return z.scrollWidth > z.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth; });
const appels = p => p.evaluate(() => JSON.parse(localStorage.getItem('tc2-factice-amis-appels') || '[]'));
try {
  const ctx = await contexte();
  const A = await onglet(ctx, 'u-a'), B = await onglet(ctx, 'u-b', { tel: true });
  // 1. Demande
  await ami(A); ok(await attendre(A, 'Pas encore d.ami'), '1 écran amis visible, liste vide', await texte(A));
  const demander = async (p, qui) => { await p.fill('#amiPseudo', qui); await p.press('#amiPseudo', 'Enter'); };
  await demander(A, 'personne'); ok(await attendre(A, 'Aucun joueur avec ce pseudo'), '2 pseudo inconnu', await texte(A));
  await demander(A, 'ALPHA'); ok(await attendre(A, 'C.est ton pseudo'), '3 mon propre pseudo');
  await demander(A, 'beta-2'); ok(await attendre(A, 'Demande envoyée') && /Beta-2 n.a pas encore répondu/.test(await texte(A)), '4 demande envoyée, sans tenir compte des majuscules', await texte(A));
  // 2. Accueil de B (téléphone) : pastille, puis réponse
  ok(await attendre(B, '^1$', '#menu .badge-amis', 24000), '5 pastille « 1 » sur l\'accueil du téléphone'); await photo(B, 'tel-1-accueil-pastille');
  await ami(B); ok(await attendre(B, 'Alpha veut être ton ami'), '6 demande reçue', await texte(B));
  await B.evaluate(() => document.getElementById('amisZone').scrollIntoView({ block: 'end' })); await photo(B, 'tel-2-demande');
  ok(!(await petits(B)).length && !(await deborde(B)), '7 téléphone : cibles d\'au moins 40 px, rien ne déborde', await petits(B));
  await clic(B, '[data-ami="accepter"]'); ok(await attendre(B, 'Vous êtes amis') && /Alpha Retirer Bloquer/i.test(await texte(B)), '8 acceptée', await texte(B));
  await clic(A, '[data-ami="relire"]'); ok(await attendre(A, 'Beta-2 Retirer Bloquer'), '9 ami chez Alpha aussi', await texte(A)); await photo(A, 'pc-1-amis');
  ok(!(await petits(A)).length && !(await deborde(A)), '10 PC : cibles d\'au moins 40 px, rien ne déborde', await petits(A));
  // 3. Salon : inviter, voir sur l'accueil, rejoindre sans code
  await B.evaluate(() => document.querySelector('#nav [data-nav="menu"]').click());
  await clic(A, '#creerDefi'); ok(await attendre(A, 'Beta-2 Inviter'), '11 bouton « Inviter » dans le salon', [await texte(A), await texte(A, '#ami'), A.err]);
  await clic(A, '[data-ami="inviter"]'); ok(await attendre(A, 'Beta-2 (✅ )?Invité'), '12 invité', await texte(A)); await photo(A, 'pc-2-salon-inviter');
  ok(await attendre(B, 'Alpha t.invite dans son salon', '#amiInvitation', 24000), '13 invitation affichée dans le jeu'); await photo(B, 'tel-3-invitation');
  ok(!(await petits(B)).length, '14 boutons de l\'invitation d\'au moins 40 px', await petits(B));
  await clic(B, '#amiInvitation [data-ami="rejoindre"]');
  ok(await attendre(A, 'Beta-2 (✅ )?Dans le salon', '#amisZone', 15000), '15 il a rejoint sans taper le code', await texte(A));
  ok(/Alpha.*Beta-2.*\(toi\)/i.test(await texte(B, '#salonJoueurs')), '16 salon des deux côtés', await texte(B, '#salonJoueurs')); await photo(B, 'tel-4-salon');
  ok(await B.waitForFunction(() => JSON.parse(localStorage.getItem('tc2-factice-amis')).invitations.length === 0, null, { timeout: 3000 }).then(() => true, () => false) /* le faux serveur répond après 0,12 s */, '17 invitation effacée une fois prise');
  // 4. Partie lancée : plus aucun appel
  await clic(A, '#lancerDefi'); await A.waitForFunction(() => window.__tc2.partie?.joueurs?.length === 8, null, { timeout: 20000 }); await A.waitForTimeout(1500);
  const n0 = (await appels(A)).filter(x => /nouvelles|etat/.test(x.nom)).length; await A.waitForTimeout(25000);
  const parJoueur = {}; for (const x of (await appels(A)).filter(x => /nouvelles|etat/.test(x.nom)).slice(n0)) (parJoueur[x.qui] ||= []).push(x.nom); // (A et B partagent le journal du faux serveur)
  ok(Object.values(parJoueur).every(l => l.length <= 1 && l[0] === 'ami_nouvelles'), '18 en partie : au plus un appel par joueur en 25 s (pastille du chat, toutes les 30 s depuis le 30/12 au soir)', parJoueur); console.log('      ', JSON.stringify(parJoueur));
  ok(!A.err.length && !B.err.length, '19 aucune erreur dans les pages', [A.err, B.err]); await A.close(); await B.close();
  // 5. Bloquer, débloquer ; cadence de l'accueil
  const C = await onglet(ctx, 'u-b'); await ami(C); await attendre(C, 'Alpha Retirer'); await clic(C, '[data-ami="bloquer"]');
  ok(await attendre(C, 'Joueurs bloqués') && /Alpha : bloquer ce joueur/.test(C.dialogue || ''), '20 bloquer demande confirmation', [await texte(C), C.dialogue]);
  await C.evaluate(() => { document.querySelector('#amisZone details').open = true; }); await photo(C, 'pc-3-bloque');
  await clic(C, '[data-ami="debloquer"]'); await C.waitForTimeout(800); ok(!/bloqués/i.test(await texte(C)), '21 débloqué', await texte(C));
  await C.evaluate(() => document.querySelector('#nav [data-nav="menu"]').click()); await C.waitForTimeout(500);
  const t0 = Date.now(); await C.waitForTimeout(45000);
  const tours = (await appels(C)).filter(x => x.nom === 'ami_nouvelles' && x.t >= t0).map(x => x.t);
  ok(tours.length >= 1 && tours.length <= 3 && tours.every((x, k) => !k || x - tours[k - 1] >= 19900), '22 accueil : au plus un appel toutes les 20 s', tours.map(x => x - t0));
  ok(!C.err.length, '23 aucune erreur', C.err); await C.close();
  // 6. Anglais
  const D = await onglet(ctx, 'u-c', { langue: 'en', tel: true }); await ami(D); await demander(D, 'Alpha'); await attendre(D, 'Request sent');
  const en = await texte(D), ph = await D.getAttribute('#amiPseudo', 'placeholder');
  ok(/My friends/i.test(en) && /Request sent/.test(en) && /Alpha hasn.t answered yet Cancel/i.test(en) && ph === "Your friend's username", '24 anglais', [en, ph]); await photo(D, 'tel-5-anglais'); await D.close(); await ctx.close();
  // 7. Base sans amis.sql : tout caché, avec et sans compte ; interrupteur ; sans compte avec la base à jour
  for (const [n, uid, stock, avant, attendu] of [['25 base sans amis, avec compte : caché', 'u-a', { 'tc2-factice-sans-amis': '1' }, null, null], ['26 base sans amis, sans compte : caché', null, { 'tc2-factice-sans-amis': '1' }, null, null],
    ['27 interrupteur __SANS_AMIS_28_12 : caché, aucun appel', 'u-a', {}, () => { globalThis.__SANS_AMIS_28_12 = true; }, null], ['28 sans compte : une ligne propose d\'en créer un', null, {}, null, /Avec un compte.*Créer un compte/i]]) {
    const c = await contexte(stock), p = await onglet(c, uid, { avant }); await ami(p); await p.waitForTimeout(1500); const x = await texte(p);
    ok((attendu ? attendu.test(x || '') : x === null) && !p.err.length && (n[1] !== '7' || !(await appels(p)).length), n, [x, p.err]);
    if (n.startsWith('28')) {
      await photo(p, 'pc-4-sans-compte'); await clic(p, '[data-ami="compte"]'); await p.waitForSelector('#comptePseudo', { state: 'visible' });
      await p.fill('#comptePseudo', 'joueur1234'); await p.fill('#compteEmail', 'z@example.com'); await p.fill('#compteMdp', 'essai-local-1'); await p.click('#compteValider');
      ok(/réservé aux joueurs sans compte/.test(await texte(p, '#compteErreur')), '29 inscription « joueur1234 » refusée', await texte(p, '#compteErreur'));
      // 8. File normale : un pseudo de compte pris par quelqu'un d'autre ; noms en double
      const r = await p.evaluate(async () => { const M = await import('/src/classeFactice.js'), N = await import('/src/data/pseudos.js'), j = 'a'.repeat(30), lire = () => JSON.parse(localStorage.getItem('tc2-factice-classe')).normale.file[j].pseudo;
        const r = []; for (const [nom, q] of [['alpha', null], ['Alpha', { uid: 'u-b' }], ['Alpha', { uid: 'u-a' }], ['Joueur1234', null]]) { await M.appeler('normale_rejoindre', { p_jeton: j, p_pseudo: nom }, q); r.push(lire()); }
        return [r, N.nomsDistincts(['Joueur12', 'Zoé', 'joueur12', 'Joueur12', 'Joueur12 (2)'])]; });
      ok(JSON.stringify(r[0]) === '["Joueur","Joueur","Alpha","Joueur1234"]', '30 file normale : le pseudo d\'un compte n\'est qu\'à lui', r[0]);
      ok(new Set(r[1].map(x => x.toLowerCase())).size === 5 && r[1][0] === 'Joueur12', '31 noms en double distingués', r[1]);
    }
    await c.close();
  }
  // 9. Deux joueurs sans compte du même nom dans un vrai salon
  const c = await contexte({ 'tc2-nom-appareil': 'Joueur4321' }), H = await onglet(c, null), G = await onglet(c, null);
  await ami(H); await clic(H, '#creerDefi'); await H.waitForFunction(() => document.getElementById('codeTexte').textContent.length === 5); const code = await H.textContent('#codeTexte');
  await ami(G); await G.fill('#codeAmi', code); await clic(G, '#rejoindreDefi');
  ok(await attendre(H, 'Joueur4321 \\(2\\)', '#salonJoueurs', 10000) && await attendre(G, 'Joueur4321 \\(2\\)', '#salonJoueurs', 5000), '32 salon : « Joueur4321 » et « Joueur4321 (2) »', await texte(H, '#salonJoueurs'));
  await clic(H, '#lancerDefi'); for (const p of [H, G]) await p.waitForFunction(() => window.__tc2.partie?.joueurs?.length === 8, null, { timeout: 20000 });
  const noms = await Promise.all([H, G].map(p => p.evaluate(() => window.__tc2.partie.joueurs.map(j => j.nom || j.pseudo))));
  ok(JSON.stringify(noms[0]) === JSON.stringify(noms[1]) && noms[0][1] === 'Joueur4321 (2)', '33 mêmes noms chez les deux en partie', noms); await c.close();
  // 10. Le vrai chemin réseau, adresse inventée et interceptée (rien ne sort du PC) : jeton joint, jeton refusé, réponses de la base
  {
    const c = await nav.newContext(), p = await c.newPage(), recus = []; let mode = 'ok';
    await c.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.host === 'faux.invalid') {
        if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
        const a = r.request().headers().authorization || null; recus.push(a);
        const rep = (status, o) => r.fulfill({ status, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(o) });
        if (mode === 'expire' && a) return rep(401, { code: 'PGRST303', message: 'JWT expired' });
        if (mode === 'refuse') return rep(401, { code: '42501', message: 'permission denied' });
        if (mode === 'absente') return rep(404, { code: 'PGRST202', message: 'absente' });
        return rep(200, { etat: 'attente' });
      }
      if (u.pathname === '/vide') return r.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
      if (u.pathname === '/src/comptes-config.js') return r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL='https://faux.invalid';export const SUPABASE_CLE_PUBLIQUE='x';export const comptesConfigures=()=>true;" });
      if (u.pathname === '/src/comptes.js') return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(R, 'src/comptes.js'), 'utf8') + "\nexport const essaiJeton = j => { joueur = j ? { uid: 'u' } : null; service = j ? { jeton: async () => j } : null; };" });
      fs.readFile(path.join(R, u.pathname), (e, d) => r.fulfill(e ? { status: 404, body: '' } : { contentType: 'text/javascript', body: d }));
    });
    await p.goto(URL0 + 'vide');
    const appel = (m, jeton, avec) => { mode = m; recus.length = 0; return p.evaluate(async ([j, avec]) => { const C = await import('/src/comptes.js'); C.essaiJeton(j); try { return await C.appelPublic('normale_rejoindre', {}, avec); } catch (e) { return e.code; } }, [jeton, avec]).then(r => JSON.stringify([r, recus])); };
    const V = '{"etat":"attente"}';
    for (const [n, x, attendu] of [['34 file normale avec compte : jeton joint', await appel('ok', 'J', true), `[${V},["Bearer J"]]`], ['35 sans compte : aucun jeton', await appel('ok', null, true), `[${V},[null]]`],
      ['36 autres appels : jamais de jeton', await appel('ok', 'J', false), `[${V},[null]]`], ['37 jeton expiré : repris sans compte', await appel('expire', 'J', true), `[${V},["Bearer J",null]]`],
      ['38 base à jour, sans compte : refus reconnu', await appel('refuse', null, false), '["42501",[null]]'], ['39 fonctions absentes reconnues', await appel('absente', null, false), '["PGRST202",[null]]']]) ok(x === attendu, n, x);
    await c.close();
  }
} catch (e) { nbKo++; console.log('ÉCHEC essai interrompu :', e.message.slice(0, 400)); }
await nav.close();
ok(true, 'adresses extérieures bloquées : ' + ([...dehors].join(', ') || 'aucune'));
console.log(`${nbOk - 1} contrôles ok, ${nbKo} en échec`); process.exit(nbKo ? 1 : 0);
