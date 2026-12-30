// Essai de la page Communauté (30/12/2026) : le VRAI SQL (docs/supabase/communaute.sql) tourne dans une base locale PGlite, le jeu lui parle
// à la place de Supabase. Toute adresse hors localhost est bloquée et comptée. Aucune vraie base, aucun vrai compte.
//   node outils/communaute-ecran.mjs <dossier de @electric-sql/pglite> [dossier des captures] [chemin de playwright-core]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const PGD = process.argv[2], CAP = process.argv[3] || '', PW = process.argv[4] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SQL = n => fs.readFileSync(path.join(R, 'docs/supabase', n), 'utf8');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const { PGlite } = await import(pathToFileURL(createRequire(path.join(PGD, 'package.json')).resolve('@electric-sql/pglite')).href);
let nbOk = 0, nbKo = 0; const ok = (c, nom, d) => { c ? nbOk++ : nbKo++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c || d === undefined ? '' : ' ' + JSON.stringify(d)}`); };
// ---- Base locale
const db = new PGlite(), UID = i => '00000000-0000-4000-8000-' + String(i).padStart(12, '0'), NOMS = { 1: 'Alpha', 2: 'Beta-2', 3: 'Gamma', 4: 'Delta' };
await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
for (const f of ['schema.sql', 'classe.sql', 'recherche.sql', 'amis.sql']) await db.exec(SQL(f));
for (const [i, n] of Object.entries(NOMS)) await db.query('insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)', [UID(i), n + '@example.com', JSON.stringify({ pseudo: n })]);
await db.exec(`update public.profil set cree_le = now() - interval '9 days'; insert into public.ami_lien (de, vers, accepte) values ('${UID(1)}', '${UID(2)}', true), ('${UID(4)}', '${UID(1)}', false);`);
const journal = []; let panne = false, lent = 0, file = Promise.resolve();
const base = (nom, args, uid) => (file = file.catch(() => {}).then(async () => { // un appel à la fois, comme un joueur (rôle authenticated)
  journal.push({ nom, uid, t: Date.now(), args }); if (lent) await new Promise(r => setTimeout(r, lent)); if (panne) return { erreur: { code: 'reseau', message: 'Failed to fetch (essai)' } };
  if (!/^[a-z_]+$/.test(nom)) throw new Error(nom); const c = Object.keys(args || {}), v = c.map(k => args[k]);
  try {
    return { r: await db.transaction(async tx => {
      await tx.query(`select set_config('request.jwt.claims', $1, true)`, [uid ? JSON.stringify({ sub: uid }) : '']); await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
      return Object.values((await tx.query(`select to_jsonb(public.${nom}(${c.map((k, i) => `${k} => $${i + 1}`).join(', ')}))`, v)).rows[0])[0];
    }) };
  } catch (e) { return { erreur: { code: e.code, message: e.message } }; }
}));
const regler = (c, v) => db.query('select public.commu_admin_regler($1, $2)', [c, v]);
// ---- Navigateur
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const nav = await chromium.launch({ channel: 'chrome', headless: true }), dehors = new Set(), ORIGINE = 'http://localhost:8149';
const SAUVE = { epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 3 };
async function page(i, { tel = false, langue = 'fr', ouverte = true, regles = false } = {}) {
  const ctx = await nav.newContext(tel ? { viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true } : { viewport: { width: 1000, height: 650 } });
  await ctx.exposeFunction('__base', base);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.origin !== ORIGINE) { dehors.add(u.host); return r.abort(); }
    if (u.pathname === '/src/comptes-config.js') return r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    if (u.pathname === '/src/classeFactice.js') return r.fulfill({ contentType: 'text/javascript', body: "export async function appeler(nom, args, joueur) { const x = await window.__base(nom, args, joueur?.uid || null); if (x.erreur) throw Object.assign(new Error(x.erreur.message), { code: x.erreur.code }); return x.r; }" });
    let f = path.join(R, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => r.fulfill(e ? { status: 404, body: '' } : { contentType: T[path.extname(f)] || 'application/octet-stream', body: d }).catch(() => {}));
  });
  await ctx.addInitScript(([i, noms, sauve, langue, ouverte, regles]) => {
    if (!ouverte) globalThis.__COMMUNAUTE_AVANT_30_12 = true;
    const uid = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0'), comptes = {}, sauvegardes = {};
    for (const [n, p] of Object.entries(noms)) { comptes[p + '@example.com'] = { uid: uid(n), email: p + '@example.com', pseudo: p, mdp: 'x' }; sauvegardes[uid(n)] = { donnees: sauve, version: 1 }; }
    const s = { 'tc2-comptes-factices': '1', 'tc2-factice-base': JSON.stringify({ comptes, sauvegardes }), 'tc2-langue': langue, 'toupie-cafard-2-v1': JSON.stringify(sauve), ...(regles ? { 'tc2-communaute-regles': '1' } : {}), ...(i ? { 'tc2-factice-session': JSON.stringify(uid(i)), 'toupie-cafard-2-compte': JSON.stringify({ uid: uid(i), version: 1 }) } : {}) };
    for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, [i, NOMS, SAUVE, langue, ouverte, regles]);
  const p = await ctx.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message)); p.on('dialog', d => { p.dialogue = d.message(); d.accept(); });
  await p.goto(ORIGINE + '/?local', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { for (const v of document.querySelectorAll('[id$="Voile"]:not(.cache)')) v.classList.add('cache'); document.getElementById('compte')?.classList.add('cache'); });
  return p;
}
const clic = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); e.click(); }, s);
const texte = (p, s = '#communaute') => p.evaluate(s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, s);
const attendre = (p, motif, s = '#communaute', ms = 9000) => p.waitForFunction(([m, s]) => { const e = document.querySelector(s); return e && e.getClientRects().length && new RegExp(m, 'i').test(e.innerText.replace(/\s+/g, ' ')); }, [motif, s], { timeout: ms }).then(() => true, () => false);
const photo = (p, n) => CAP && p.screenshot({ path: path.join(CAP, n + '.png') });
const onglet = (p, o) => clic(p, `#communaute [role="tab"][data-onglet="${o}"]`);
const dire = async (p, x) => { await p.waitForFunction(() => !document.getElementById('commuEnvoyer').disabled); await p.fill('#commuTexte', x); await p.press('#commuTexte', 'Enter'); };
const mesures = p => p.evaluate(() => { const vus = [...document.querySelectorAll('#communaute button, #communaute input, #boutonCommunaute')].filter(e => e.getClientRects().length).map(e => [e.id || e.textContent.trim() || e.title, e.getBoundingClientRect()]);
  return { petits: vus.filter(([, r]) => r.width < 40 || r.height < 40).map(([n, r]) => [n, r.width | 0, r.height | 0]), deborde: document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('#communaute .commu, #commuListe')].some(e => e.scrollWidth > e.clientWidth + 1) || vus.some(([, r]) => r.right > innerWidth + 1) }; });
const recouvre = p => p.evaluate(() => { const b = document.getElementById('boutonCommunaute').getBoundingClientRect(); return [...document.querySelectorAll('#menu button, #menu a, #zoneRang, #navProfil, #nav .nav-onglets button')].filter(e => e.id !== 'boutonCommunaute' && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; }).map(e => e.id || e.className); });
const deja = async sql => Object.values((await db.query(sql)).rows[0])[0];
const calmer = () => db.exec(`update public.commu_message set cree_le = cree_le - interval '2 minutes'; update public.commu_prive set cree_le = cree_le - interval '2 minutes'`);
try {
  // 1. Interrupteur fermé : jeu publié inchangé
  { const p = await page(1, { ouverte: false }); await p.waitForTimeout(1500); ok(await p.evaluate(() => !document.getElementById('boutonCommunaute') && !document.getElementById('communaute')) && !journal.some(x => x.nom.startsWith('commu')) && !p.err.length, '1 fermée : ni bouton, ni page, ni appel', p.err); await p.context().close(); }
  // 2. Serveur sans le SQL
  { const p = await page(1); await clic(p, '#boutonCommunaute'); await onglet(p, 'general'); ok(await attendre(p, 'fermé pour le moment') && !p.err.length, '2 base sans communaute.sql : « fermé », sans erreur', [await texte(p), p.err]); await clic(p, '#croixAccueil'); ok(!(await p.isVisible('#boutonCommunaute')), '3 et le bouton disparaît de l\'accueil'); await p.context().close(); }
  await db.exec(SQL('communaute.sql'));
  { const p = await page(1); await clic(p, '#boutonCommunaute'); await onglet(p, 'general'); ok(await attendre(p, 'fermé pour le moment'), '4 SQL installé sans réglages : fermé'); await p.context().close(); }
  for (const [c, v] of Object.entries({ longueur: 80, ecart_s: 0, par_minute: 100, par_jour: 1000, age_compte_min: 10, masque_apres: 2, age_signaleur_min: 10, signalements_jour: 10, garde_general_h: 48, garde_prive_j: 10, garde_signalement_j: 20, ouvert_general: 1, ouvert_prive: 1 })) await regler(c, v);
  await db.query(`select public.commu_admin_mot('zutalors')`);
  // 3. Sans compte
  { const p = await page(0, { tel: true }); ok(await p.isVisible('#boutonCommunaute') && !(await recouvre(p)).length, '5 sans compte, téléphone : bouton visible, ne recouvre rien', await recouvre(p)); await photo(p, 'tel-accueil-sans-compte');
    const n = journal.length; await clic(p, '#boutonCommunaute'); ok(await attendre(p, 'Un compte gratuit suffit.*Créer un compte'), '6 invitation à créer un compte', await texte(p)); ok(!(await p.isVisible('#commuTexte')) && !journal.slice(n).some(x => x.nom.startsWith('commu')), '7 pas de saisie, aucun appel');
    await clic(p, '[data-commu="compte"]'); ok(await p.waitForSelector('#comptePseudo', { state: 'visible', timeout: 5000 }).then(() => true, () => false), '8 le bouton ouvre l\'inscription'); await p.context().close();
    const q = await page(0); ok(!(await recouvre(q)).length, '9 sans compte, PC : ne recouvre rien', await recouvre(q)); await q.context().close(); }
  // 4. Chat général, PC et téléphone
  const A = await page(1), B = await page(2, { tel: true, regles: true });
  ok(await attendre(A, '^1$', '#boutonCommunaute .badge', 24000), '10 pastille de l\'accueil : une demande d\'ami', await texte(A, '#boutonCommunaute')); ok(!(await recouvre(A)).length && !(await recouvre(B)).length, '11 bouton : ne recouvre rien (PC, téléphone)', [await recouvre(A), await recouvre(B)]); await photo(A, 'pc-accueil');
  await clic(A, '#boutonCommunaute'); ok(await attendre(A, 'Delta veut être ton ami'), '12 la demande s\'ouvre dans l\'onglet Amis', await texte(A)); await photo(A, 'pc-amis');
  await onglet(A, 'general'); ok(await attendre(A, 'Personne n.a écrit récemment'), '13 chat vide : dit tel quel, aucun faux message', await texte(A));
  ok(await attendre(A, 'Règles de la Communauté.*J.ai compris') && !(await A.isVisible('#commuTexte')), '14 règles à lire avant la première fois'); await photo(A, 'pc-regles'); await clic(A, '[data-commu="accepter"]'); ok(await A.isVisible('#commuTexte'), '15 puis la saisie');
  await clic(B, '#boutonCommunaute'); await onglet(B, 'general'); await attendre(B, 'Personne');
  await dire(A, 'Salut <img src=x onerror=window.__pirate=1> tout le monde'); ok(await attendre(B, 'Alpha .*Salut <img src=x onerror=window.__pirate=1> tout le monde'), '16 reçu sur le téléphone, balise montrée comme du texte', await texte(B));
  ok(await B.evaluate(() => !window.__pirate && !document.querySelector('#commuListe img[src="x"]')), '17 rien d\'exécuté'); ok(await A.inputValue('#commuTexte') === '', '18 saisie vidée');
  for (const [x, m] of [['va sur site.com', 'liens'], ['zut4lors', 'mot interdit'], ['06 12 34 56 78', 'téléphone']]) { await dire(A, x); ok(await attendre(A, m, '#commuAvis') && await A.inputValue('#commuTexte') === x, `19 refusé et texte gardé : ${m}`, await texte(A, '#commuAvis')); }
  ok(await deja('select count(*)::int from public.commu_message') === 1, '20 aucun message refusé dans la base');
  await dire(B, 'Bonjour Alpha, prêt pour un duel ce soir ?'); await attendre(A, 'prêt pour un duel'); for (const x of ['Oui ! 20 h ?', 'Bien joué pour ton rang']) { await dire(A, x); await attendre(B, x.slice(0, 5)); }
  await attendre(B, 'Bien joué'); lent = 1500; await A.fill('#commuTexte', 'premier'); await A.press('#commuTexte', 'Enter'); await A.fill('#commuTexte', 'la suite'); await attendre(A, 'Toi .*premier'); lent = 0; ok(await A.inputValue('#commuTexte') === 'la suite', '21a ce qu\'on tape pendant l\'envoi est gardé'); await A.fill('#commuTexte', '');
  ok((await A.evaluate(() => [...document.querySelectorAll('.cm:not(.moi)')].every(c => c.querySelector('[data-commu="signaler"]') && c.querySelector('[data-commu="bloquer"]')) && !document.querySelector('.cm.moi .cm-actes'))), '21 Signaler et Bloquer sur chaque message des autres');
  for (const [p, n] of [[A, 'PC'], [B, 'téléphone']]) { const m = await mesures(p); ok(!m.petits.length && !m.deborde, `22 ${n} : cibles d'au moins 40 px, rien ne déborde`, m); } await A.waitForFunction(() => !document.getElementById('commuEnvoyer').disabled); await photo(A, 'pc-chat'); await photo(B, 'tel-chat');
  ok(!(await A.evaluate(() => document.body.innerHTML.includes('example.com'))) && !journal.some(x => JSON.stringify(x.args).includes('@')), '23 aucun e-mail à l\'écran ni dans les appels');
  // 5. Clavier du téléphone (simulé : la partie visible de l'écran rétrécit)
  await B.focus('#commuTexte'); await B.evaluate(() => { const v = window.visualViewport; Object.defineProperty(v, 'height', { value: 480, configurable: true }); Object.defineProperty(v, 'offsetTop', { value: 0, configurable: true }); v.dispatchEvent(new Event('resize')); });
  const s = await B.evaluate(() => { const r = document.getElementById('commuTexte').getBoundingClientRect(), l = document.getElementById('commuListe').getBoundingClientRect(); return { bas: r.bottom, haut: r.top, liste: l.height }; }); ok(s.bas <= 480 && s.haut > 300 && s.liste > 150, '24 clavier ouvert : saisie visible juste au-dessus, messages encore lisibles', s); await photo(B, 'tel-clavier');
  await B.evaluate(() => { delete window.visualViewport.height; delete window.visualViewport.offsetTop; document.getElementById('commuTexte').blur(); }); await B.waitForTimeout(200); ok(await B.evaluate(() => !document.body.classList.contains('commu-clavier') && getComputedStyle(document.getElementById('nav')).display !== 'none'), '25 clavier fermé : page normale');
  // 6. Défilement
  await db.exec(`insert into public.commu_message (de, texte) select '${UID(3)}', 'message n° ' || i from generate_series(1, 30) i`); await attendre(A, 'message n° 30'); ok(await A.evaluate(() => { const l = document.getElementById('commuListe'); return l.scrollHeight - l.scrollTop - l.clientHeight < 3; }), '26 la liste suit les nouveaux messages');
  await A.evaluate(() => { document.getElementById('commuListe').scrollTop = 0; }); await A.waitForTimeout(100); await db.exec(`insert into public.commu_message (de, texte) values ('${UID(3)}', 'le dernier')`); ok(await attendre(A, 'Nouveaux messages', '#commuBas', 9000) && await A.evaluate(() => document.getElementById('commuListe').scrollTop < 5), '27 remonté : on ne bouge pas, « Nouveaux messages » apparaît'); await clic(A, '#commuBas'); ok(!(await A.isVisible('#commuBas')), '28 et ramène en bas');
  // 7. Signaler, masquer pour tous, bloquer
  const num = await deja(`select id::int from public.commu_message where texte = 'le dernier'`); await attendre(B, 'le dernier');
  await clic(B, `[data-commu="signaler"][data-i="${num}"]`); ok(await attendre(B, 'Pourquoi \\?.*Harcèlement'), '29 motif demandé'); ok(!(await mesures(B)).petits.length, '30 motifs : 40 px'); await photo(B, 'tel-signaler');
  await clic(B, `[data-commu="motif"][data-motif="insulte"][data-i="${num}"]`); ok(await attendre(B, 'Merci, c.est signalé', '#commuAvis') && !/le dernier/.test(await texte(B, '#commuListe')), '31 signalé : caché chez moi'); ok(/le dernier/.test(await texte(A, '#commuListe')), '32 encore visible chez les autres');
  await db.query(`insert into public.commu_signalement (genre, message, par, auteur, texte, motif) values ('general', $1, $2, $3, 'x', 'autre')`, [num, UID(4), UID(3)]); await db.query(`update public.commu_message set cache_le = now() where id = $1`, [num]);
  ok(await A.waitForFunction(() => !/le dernier/.test(document.getElementById('commuListe').innerText), null, { timeout: 12000 }).then(() => true, () => false), '33 masqué par le serveur : disparaît des écrans ouverts');
  await clic(A, '.cm:not(.moi) [data-commu="bloquer"][data-i="' + await deja(`select max(id)::int from public.commu_message where de = '${UID(3)}' and cache_le is null`) + '"]'); ok(await attendre(A, 'Joueur bloqué', '#commuAvis') && /Gamma : bloquer ce joueur/.test(A.dialogue || '') && !/Gamma/.test(await texte(A, '#commuListe')) && /Beta-2/.test(await texte(A, '#commuListe')), '34 bloqué après confirmation : ses messages partent, les autres restent', [A.dialogue, await texte(A, '#commuAvis')]);
  // 8. Messages entre amis
  await clic(B, '#croixAccueil'); await onglet(A, 'messages'); ok(await attendre(A, 'Beta-2 Pas encore de message'), '35 mes amis dans Messages', await texte(A)); await clic(A, '.commu-conv'); await attendre(A, '← Messages Beta-2 Pas encore'); await dire(A, 'Coucou en privé'); ok(await attendre(A, 'Toi .*Coucou en privé'), '36 envoyé', await texte(A));
  ok(await attendre(B, '^1$', '#boutonCommunaute .badge', 24000), '37 pastille « 1 » sur l\'accueil de l\'ami'); await photo(B, 'tel-accueil'); await clic(B, '#boutonCommunaute'); ok(await attendre(B, 'Alpha 1 .*Coucou en privé'), '38 la page s\'ouvre sur Messages, non lu marqué', await texte(B)); await photo(B, 'tel-messages');
  await clic(B, '.commu-conv'); await attendre(B, 'Alpha .*Coucou'); await dire(B, 'Salut !'); ok(await attendre(A, 'Beta-2 .*Salut !'), '39 réponse reçue'); await clic(B, '#croixAccueil'); ok(!(await B.isVisible('#boutonCommunaute .badge')), '40 lu : plus de pastille'); await photo(A, 'pc-prive');
  await onglet(A, 'amis'); await attendre(A, 'Beta-2 .*Écrire'); await clic(A, '[data-ami="ecrire"]'); ok(await attendre(A, '← Messages Beta-2'), '41 « Écrire » depuis la liste d\'amis');
  await clic(A, '#croixAccueil'); await clic(A, '#menu .carte-ami'); ok(await attendre(A, 'Mes amis.*Beta-2', '#amisZone') && await A.evaluate(() => !!document.querySelector('#ami #amisZone') && !document.querySelector('#amisZone [data-ami="ecrire"]')), '42 « Entre amis » garde sa liste d\'amis, comme avant', await texte(A, '#ami')); await clic(A, '#croixAccueil');
  // 9. Muet, réseau coupé, cadence
  await db.query(`select public.commu_admin_muet('Beta-2', 3)`); await clic(B, '#boutonCommunaute'); await onglet(B, 'general'); ok(await attendre(B, 'Tu ne peux pas écrire pendant encore 3 h') && !(await B.isVisible('#commuTexte')), '43 muet : dit combien de temps, pas de saisie', await texte(B)); await db.query(`select public.commu_admin_parole('Beta-2')`);
  await clic(A, '#boutonCommunaute'); await onglet(A, 'general'); await attendre(A, 'Bien joué'); panne = true; await dire(A, 'message pendant la panne'); ok(await attendre(A, 'Connexion impossible', '#commuAvis') && await A.inputValue('#commuTexte') === 'message pendant la panne' && /Bien joué/.test(await texte(A, '#commuListe')), '44 réseau coupé : prévenu, texte et messages gardés', await texte(A)); await photo(A, 'pc-reseau-coupe');
  await A.waitForTimeout(12000); panne = false; ok(await A.waitForFunction(() => !document.getElementById('commuAvis').textContent, null, { timeout: 45000 }).then(() => true, () => false), '45 réseau revenu : repart tout seul'); await A.press('#commuTexte', 'Enter'); ok(await attendre(A, 'Toi .*message pendant la panne'), '46 et le message part');
  const compter = async (p, i, ms) => { const t0 = Date.now(); await p.waitForTimeout(ms); return journal.filter(x => x.uid === UID(i) && x.t >= t0); };
  let j = await compter(A, 1, 20000); ok(j.length >= 3 && j.length <= 5 && j.every(x => x.nom === 'commu_general'), '47 page ouverte : un appel toutes les 5 s', j.map(x => x.nom)); await clic(A, '#croixAccueil'); await A.waitForTimeout(500); j = await compter(A, 1, 25000); ok(j.length <= 2 && j.every(x => x.nom === 'ami_nouvelles'), '48 accueil : seulement l\'appel qui existait déjà', j.map(x => x.nom));
  ok(!A.err.length && !B.err.length, '49 aucune erreur dans les pages', [A.err, B.err]); await A.context().close(); await B.context().close();
  // 10. Anglais
  await calmer(); const E = await page(4, { langue: 'en', tel: true }); await clic(E, '#boutonCommunaute'); await onglet(E, 'general'); await attendre(E, 'Got it'); const en = await texte(E); ok(/Community/.test(en) && /Community rules/.test(en) && !/Règles|Signaler|Toi\b/.test(en) && /Bien joué pour ton rang/.test(en), '50 anglais ; les messages des joueurs ne sont pas traduits', en); await photo(E, 'tel-anglais'); ok(!E.err.length, '51 aucune erreur', E.err); await E.context().close();
  ok(![...dehors].some(h => /supabase|stripe/.test(h)), '52 aucun appel à la vraie base', [...dehors]);
} catch (e) { nbKo++; console.log('ARRÊT', e.stack.slice(0, 700)); }
await nav.close(); console.log(`${nbOk}/${nbOk + nbKo} contrôles ok`); process.exit(nbKo ? 1 : 0);
