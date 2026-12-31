// Banc commun des essais d'écran de la Communauté : vrai SQL dans une base locale PGlite, Chrome sans fenêtre, tout ce qui sort de localhost bloqué.
// Sert à outils/communaute-ecran.mjs et outils/chat-onglets-ecran.mjs (mêmes arguments).
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const PGD = process.argv[2]; export const CAP = process.argv[3] || ''; const PW = process.argv[4] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); export const SQL = n => fs.readFileSync(path.join(R, 'docs/supabase', n), 'utf8');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const { PGlite } = await import(pathToFileURL(createRequire(path.join(PGD, 'package.json')).resolve('@electric-sql/pglite')).href);
let nbOk = 0, nbKo = 0; export const ok = (c, nom, d) => { c ? nbOk++ : nbKo++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c || d === undefined ? '' : ' ' + JSON.stringify(d)}`); };
// ---- Base locale
export const db = new PGlite(), UID = i => '00000000-0000-4000-8000-' + String(i).padStart(12, '0'), NOMS = { 1: 'Alpha', 2: 'Beta-2', 3: 'Gamma', 4: 'Delta' };
await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
for (const f of ['schema.sql', 'classe.sql', 'recherche.sql', 'amis.sql']) await db.exec(SQL(f));
for (const [i, n] of Object.entries(NOMS)) await db.query('insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)', [UID(i), n + '@example.com', JSON.stringify({ pseudo: n })]);
await db.exec(`update public.profil set cree_le = now() - interval '9 days'; insert into public.ami_lien (de, vers, accepte) values ('${UID(1)}', '${UID(2)}', true), ('${UID(4)}', '${UID(1)}', false);`);
export const journal = [], reseau = { panne: false, lent: 0 }; let file = Promise.resolve();
const base = (nom, args, uid) => (file = file.catch(() => {}).then(async () => { // un appel à la fois, comme un joueur (rôle authenticated)
  journal.push({ nom, uid, t: Date.now(), args }); if (reseau.lent) await new Promise(r => setTimeout(r, reseau.lent)); if (reseau.panne) return { erreur: { code: 'reseau', message: 'Failed to fetch (essai)' } };
  if (!/^[a-z_]+$/.test(nom)) throw new Error(nom); const c = Object.keys(args || {}), v = c.map(k => args[k]);
  try {
    return { r: await db.transaction(async tx => {
      await tx.query(`select set_config('request.jwt.claims', $1, true)`, [uid ? JSON.stringify({ sub: uid }) : '']); await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
      return Object.values((await tx.query(`select to_jsonb(public.${nom}(${c.map((k, i) => `${k} => $${i + 1}`).join(', ')}))`, v)).rows[0])[0];
    }) };
  } catch (e) { return { erreur: { code: e.code, message: e.message } }; }
}));
export const regler = (c, v) => db.query('select public.commu_admin_regler($1, $2)', [c, v]);
// ---- Navigateur
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
export const nav = await chromium.launch({ channel: 'chrome', headless: true, ...(process.env.TC2_VEILLE ? { ignoreDefaultArgs: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] } : {}) }), dehors = new Set(), ORIGINE = 'http://localhost:8149';
const SAUVE = { epoque: '2026-11-29a', monnaieVerifiee: 1, tutoFait: true, tutoRecompense: true, parties: 3 };
export async function page(i, { tel = false, langue = 'fr', ouverte = true, regles = false, avant = false, fixe = false, init = null, adresse = '/?local', racine = null } = {}) {
  const ctx = await nav.newContext(tel ? { viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true } : { viewport: { width: 1000, height: 650 } });
  await ctx.exposeFunction('__base', base);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.origin !== ORIGINE) { dehors.add(u.host); return r.abort(); }
    if (u.pathname === '/src/comptes-config.js') return r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    if (u.pathname === '/src/classeFactice.js') return r.fulfill({ contentType: 'text/javascript', body: "export async function appeler(nom, args, joueur) { const x = await window.__base(nom, args, joueur?.uid || null); if (x.erreur) throw Object.assign(new Error(x.erreur.message), { code: x.erreur.code }); return x.r; }" });
    let f = path.join(R, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
    if (racine) { const g = path.join(racine, path.relative(R, f)); if (fs.existsSync(g)) f = g; } // une autre version du jeu, ce qui lui manque pris ici
    fs.readFile(f, (e, d) => r.fulfill(e ? { status: 404, body: '' } : { contentType: T[path.extname(f)] || 'application/octet-stream', body: d }).catch(() => {}));
  });
  if (init) await ctx.addInitScript(init);
  await ctx.addInitScript(([i, noms, sauve, langue, ouverte, regles, avant, fixe]) => {
    if (fixe) globalThis.__CHAT_FIXE_30_12 = true;
    if (avant) globalThis.__CHAT_AVANT_30_12 = true;
    if (!ouverte) globalThis.__COMMUNAUTE_AVANT_30_12 = true;
    const uid = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0'), comptes = {}, sauvegardes = {};
    for (const [n, p] of Object.entries(noms)) { comptes[p + '@example.com'] = { uid: uid(n), email: p + '@example.com', pseudo: p, mdp: 'x' }; sauvegardes[uid(n)] = { donnees: sauve, version: 1 }; }
    const s = { 'tc2-comptes-factices': '1', 'tc2-factice-base': JSON.stringify({ comptes, sauvegardes }), 'tc2-langue': langue, 'toupie-cafard-2-v1': JSON.stringify(sauve), ...(regles ? { 'tc2-communaute-regles': '1' } : {}), ...(i ? { 'tc2-factice-session': JSON.stringify(uid(i)), 'toupie-cafard-2-compte': JSON.stringify({ uid: uid(i), version: 1 }) } : {}) };
    for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, [i, NOMS, SAUVE, langue, ouverte, regles, avant, fixe]);
  const p = await ctx.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message)); p.on('dialog', d => { p.dialogue = d.message(); d.accept(); });
  await p.goto(ORIGINE + adresse, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { for (const v of document.querySelectorAll('[id$="Voile"]:not(.cache)')) v.classList.add('cache'); document.getElementById('compte')?.classList.add('cache'); });
  return p;
}
export const clic = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); e.click(); }, s);
export const texte = (p, s = '#communaute') => p.evaluate(s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, s);
export const attendre = (p, motif, s = '#communaute', ms = 9000) => p.waitForFunction(([m, s]) => { const e = document.querySelector(s); return e && e.getClientRects().length && new RegExp(m, 'i').test(e.innerText.replace(/\s+/g, ' ')); }, [motif, s], { timeout: ms }).then(() => true, () => false);
export const photo = (p, n) => CAP && p.screenshot({ path: path.join(CAP, n + '.png') });
export const onglet = async (p, o) => { await clic(p, `#communaute .salon-mode [data-onglet="${o === 'amis' ? o : 'chat'}"]`); if (o !== 'amis') await clic(p, o === 'general' ? '#chatTabs [data-onglet="general"]' : '#chatPlus'); }; // 'messages' : la liste d'amis du « + »
export const dire = async (p, x) => { await p.waitForFunction(() => !document.getElementById('commuEnvoyer').disabled); await p.fill('#commuTexte', x); await p.press('#commuTexte', 'Enter'); };
export const mesures = p => p.evaluate(() => { const vus = [...document.querySelectorAll('#communaute button, #communaute input, #boutonCommunaute')].filter(e => e.getClientRects().length).map(e => [e.id || e.textContent.trim() || e.title, e.getBoundingClientRect()]);
  return { petits: vus.filter(([, r]) => r.width < 40 || r.height < 40).map(([n, r]) => [n, r.width | 0, r.height | 0]), deborde: document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('#communaute .commu, #commuListe')].some(e => e.scrollWidth > e.clientWidth + 1) || vus.some(([, r]) => r.right > innerWidth + 1) }; });
export const recouvre = p => p.evaluate(() => { const b = document.getElementById('boutonCommunaute').getBoundingClientRect(); return [...document.querySelectorAll('#menu button, #menu a, #zoneRang, #navProfil, #nav .nav-onglets button')].filter(e => e.id !== 'boutonCommunaute' && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; }).map(e => e.id || e.className); });
export const deja = async sql => Object.values((await db.query(sql)).rows[0])[0];
export const calmer = () => db.exec(`update public.commu_message set cree_le = cree_le - interval '2 minutes'; update public.commu_prive set cree_le = cree_le - interval '2 minutes'`);
export async function finir() { await nav.close(); console.log(`${nbOk}/${nbOk + nbKo} contrôles ok`); process.exit(nbKo ? 1 : 0); }
export const arret = e => { nbKo++; console.log('ARRÊT', e.stack.slice(0, 700)); };
