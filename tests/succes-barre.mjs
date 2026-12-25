// Essai relançable (25/12) : le succès en cours est dans la barre du haut (à côté du profil), pas sur l'accueil.
//   node tests/succes-barre.mjs [chemin de playwright-core] [port] [dossier des images]
// Service de comptes FACTICE (src/comptes-config.js remplacé par une configuration vide). Pour chaque écran (360×640, 375×812 avec
// les marges de l'iPhone, paysage téléphone, 1000×650, 1920×1080), FR et EN, avec ou sans compte, nom de succès le plus long, pseudo
// de 16 lettres, gros nombres, tous les succès finis : rien ne recouvre la toupie, le profil, le pseudo ni les réglages ; zone de
// toucher ≥ 40 px ; aria-label complet ; au toucher : Missions → Succès.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8134), CAP = process.argv[4] || '';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium, devices } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  const mq = /[?&]marges=([\d,]+)/.exec(q.url); // marges de l'iPhone : env(safe-area-inset-*) remplacé par des valeurs fixes
  if (mq && f.endsWith('index.html')) { const [t, b, l, rr] = mq[1].split(',').map(Number); return fs.readFile(f, 'utf8', (e, d) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(d.replace(/env\(safe-area-inset-(top|bottom|left|right)\)/g, (_, c) => ({ top: t, bottom: b, left: l, right: rr })[c] + 'px')); }); }
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const URL = `http://localhost:${PORT}/`;
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const res = []; const ok = (c, nom, d) => { res.push(c); if (!c || process.env.TOUT) console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}\n      ${JSON.stringify(d)}`); };
const AVANT = !!process.env.AVANT;

let VRAIE;
{ const ctx = await nav.newContext(); const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('tc2-comptes-factices', '1'));
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save); VRAIE = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__tc2.save())); delete s.succes; return s; }); await ctx.close(); }

const ECRANS = {
  '360x640': { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true },
  '375x812-iphone': { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, marges: { t: 47, b: 34, l: 0, r: 0 } },
  'paysage': { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, marges: { t: 0, b: 21, l: 47, r: 47 } },
  '1000x650': { viewport: { width: 1000, height: 650 } },
  '1920x1080': { viewport: { width: 1920, height: 1080 } },
};
async function ouvrir(ecran, o) {
  const e = ECRANS[ecran];
  const ctx = await nav.newContext({ viewport: e.viewport, deviceScaleFactor: 1, hasTouch: !!e.hasTouch, isMobile: !!e.isMobile, locale: o.en ? 'en-US' : 'fr-FR' });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', x => err.push(x.message));
  const save = { ...VRAIE, tutoFait: true, tutoRecompense: true, ...(o.save || {}) };
  await p.addInitScript(({ save, o, m, avant }) => {
    if (avant) globalThis.__SUCCES_BARRE_AVANT = true;
    if (localStorage.getItem('essai')) return; localStorage.setItem('essai', '1'); localStorage.setItem('tc2-comptes-factices', '1');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(save));
    if (o.en) localStorage.setItem('tc2-langue', 'en');
    if (o.compte) { localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: o.pseudo || 'Aaa', mdp: 'essai-local-1' } }, sauvegardes: {} })); localStorage.setItem('tc2-factice-session', JSON.stringify('u-a')); }
  }, { save, o, m: e.marges, avant: AVANT });
  await p.goto(e.marges ? URL + `?marges=${e.marges.t},${e.marges.b},${e.marges.l},${e.marges.r}` : URL);
  await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 });
  await p.waitForTimeout(1800);
  return { ctx, p, err };
}
// Mesures : rectangles visibles de la plaque, du profil, des réglages, du pseudo, de #compteInvite, #entrainement ; toupie = projection
// de son objet 3D sur l'écran (repli : centre de l'écran)
const mesurer = p => p.evaluate(() => {
  const r = el => { if (!el) return null; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.classList.contains('cache')) return null; const b = el.getBoundingClientRect(); return b.width && b.height ? { x: b.x, y: b.y, w: b.width, h: b.height } : null; };
  const pl = document.getElementById('succesPlaque');
  return { plaque: r(pl), texte: pl?.innerText || '', aria: pl?.getAttribute('aria-label') || '', profil: [...document.querySelectorAll('#navProfil span')].map(r).filter(Boolean),
    reglages: r(document.querySelector('#nav [data-nav="parametres"]')), pseudo: r(document.querySelector('#menu .nom-accueil')), invite: r(document.getElementById('compteInvite')),
    entrainement: r(document.getElementById('entrainement')), dock: r(document.querySelector('#menu .dock-accueil')), jouerHaut: r(document.getElementById('navJouer')), onglets: [...document.querySelectorAll('#nav .nav-onglets button')].map(r).filter(Boolean), toupie: window.__tc2?.ecranToupie?.() || null,
    deborde: pl ? pl.scrollWidth > pl.clientWidth + 1 : false, vw: innerWidth, vh: innerHeight };
});
const coupe = (a, b) => a && b && a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
const dedans = (a, m) => a && a.x >= -0.5 && a.y >= -0.5 && a.x + a.w <= m.vw + 0.5 && a.y + a.h <= m.vh + 0.5;

const LONG = 'zzzzzzzzzzzzzzzz'; // pseudo de 16 lettres
const GROS = { niveau: 99, ecrous: 9876543, boites: 999 };
const CAS = [
  { nom: 'fr-sans-compte', o: {} },
  { nom: 'en-compte-long-gros', o: { en: true, compte: true, pseudo: LONG, save: GROS } },
  { nom: 'fr-compte-gros-nom-long', o: { compte: true, pseudo: LONG, save: GROS }, plusLong: true },
  { nom: 'fr-tous-finis', o: { save: GROS }, finis: true },
];
const images = [];
for (const ecran of Object.keys(ECRANS)) for (const c of CAS) {
  const { ctx, p, err } = await ouvrir(ecran, c.o);
  // nom de succès le plus long / tous finis : réglés dans le jeu
  await p.evaluate(async ({ plusLong, finis }) => {
    const S = await import('./src/succes.js'); const s = window.__tc2.save();
    if (finis) { s.succes = s.succes || {}; s.succes.atteints = S.SUCCES.map(x => x.id); s.succes.recus = S.SUCCES.map(x => x.id); }
    if (plusLong) { const l = [...S.SUCCES].sort((a, b) => b.nom.length - a.nom.length)[0]; window.__succesForce = l.id; }
    window.__tc2.majAccueil?.();
  }, { plusLong: !!c.plusLong, finis: !!c.finis });
  await p.waitForTimeout(400);
  const m = await mesurer(p);
  const tag = `${ecran} ${c.nom}`;
  ok(!err.length, `${tag} : aucune erreur`, err);
  ok(AVANT || !coupe(m.invite, m.toupie), `${tag} : « Garder ma progression » ne descend pas sur la toupie`, { invite: m.invite, toupie: m.toupie });
  for (const [n, el] of [['compteInvite', m.invite], ['entrainement', m.entrainement]]) if (el && m.toupie) { const dx = Math.min(el.x + el.w, m.toupie.x + m.toupie.w) - Math.max(el.x, m.toupie.x), dy = Math.min(el.y + el.h, m.toupie.y + m.toupie.h) - Math.max(el.y, m.toupie.y); if (dx > 0 && dy > 0) console.log(`info  ${tag} : #${n} recouvre la toupie (${Math.round(dx)} × ${Math.round(dy)} px)`); }
  if (c.finis) ok(!m.plaque, `${tag} : tous les succès finis : rien à montrer`, m.texte);
  else {
    ok(!!m.plaque, `${tag} : plaque visible`, m.texte);
    ok(m.plaque && m.plaque.h >= 40 && m.plaque.w >= 40, `${tag} : zone de toucher ≥ 40 px`, m.plaque);
    ok(dedans(m.plaque, m), `${tag} : entière à l'écran`, m.plaque);
    ok(!m.profil.some(x => coupe(x, m.plaque)) && !coupe(m.reglages, m.plaque) && !coupe(m.pseudo, m.plaque) && !coupe(m.dock, m.plaque) && !coupe(m.jouerHaut, m.plaque), `${tag} : ne recouvre ni profil, ni réglages, ni pseudo, ni boutons`, m);
    ok(![m.plaque, ...m.profil].some(a => m.onglets.some(o => coupe(a, o))), `${tag} : ni la plaque ni le profil sur les onglets (barre de gauche ou du bas)`, m.onglets);
    ok(!m.toupie || !coupe(m.toupie, m.plaque), `${tag} : ne recouvre pas la toupie`, { toupie: m.toupie, plaque: m.plaque });
    ok(m.profil.every(x => dedans(x, m)), `${tag} : profil entier (niveau, écrous, boîtes)`, m.profil);
    ok(/\d+\s*\/\s*\d+/.test(m.texte) || /🏆/.test(m.texte), `${tag} : icône et avancement`, m.texte);
    ok(m.aria.length > m.texte.length || /[a-zà-ü]{4}/i.test(m.aria), `${tag} : aria-label complet`, m.aria);
    if (/1920|1000/.test(ecran)) ok(!m.deborde && m.texte.replace(/[^a-zà-üA-Z]/g, '').length >= 3, `${tag} : nom affiché sur PC`, m.texte);
    if (c.o.en) ok(!/Succès|réclamer/.test(m.texte + m.aria), `${tag} : en anglais`, m.texte + ' | ' + m.aria);
  }
  if (CAP && (['375x812-iphone fr-compte-gros-nom-long', 'paysage fr-sans-compte', '1000x650 en-compte-long-gros', '360x640 fr-sans-compte'].includes(tag))) { const f = path.join(CAP, tag.replace(/ /g, '_') + (AVANT ? '-avant' : '') + '.png'); await p.screenshot({ path: f }); images.push(f); }
  if (!c.finis && ecran === '375x812-iphone' && c.nom === 'fr-sans-compte') {
    await p.tap('#succesPlaque'); await p.waitForTimeout(600);
    const v = await p.evaluate(() => ({ page: document.body.dataset.page, onglet: document.querySelector('#missions .on, [data-periode].on')?.textContent || '', succes: !!document.querySelector('.mission.succes') }));
    ok(v.page === 'missions' && v.succes, `${tag} : au toucher, Missions → Succès`, v);
  }
  await ctx.close();
}
console.log(`${res.filter(Boolean).length} / ${res.length} ok`); if (images.length) console.log('images :', images.join(' '));
await nav.close(); srv.close(); process.exit(res.every(Boolean) ? 0 : 1);
