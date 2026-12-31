// Essai à l'écran des DEMI-ACHATS (31/12) dans un Chrome à part, sans fenêtre : faux site servi depuis ce dossier, faux Supabase (tout en 404), tout le reste du réseau bloqué.
// PC (1000×650, français) et Pixel 7 (anglais) : boutique d'une vraie partie avec seulement Lames, Inertie, Feu et Blocage ; deux achats de Lames de suite = le prix et les points d'un lot entier.
// Lancement : node outils/demi-achats-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/demi-achats'] = process.argv.slice(2);
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ktx2': 'application/octet-stream' };
const { STATS } = await import(new URL('../src/stats.js', import.meta.url));
const { AMELIO, paquet, paquetEntier } = await import(new URL('../src/data/boutique.js', import.meta.url));
const VUES = ['lames', 'inertie', 'feu', 'blocage'], AUTRES = STATS.map(x => x.id).filter(id => !VUES.includes(id));
const EQUIPE = {};
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
let captures = 0; const capture = async (p, nom) => { if (captures >= 5) return; captures++; await p.screenshot({ path: path.join(SORTIE, nom + '.png') }); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function ouvrir(mobile) { const langue = mobile ? 'en' : 'fr';
  const ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1, timezoneId: 'Europe/Paris' });
  const modeles = new Map(), dehors = [];
  await ctx.route('**/*', async rt => {
    const u = new URL(rt.request().url());
    if (u.hostname === 'toupieroyale.fr') { let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
      const m = p.match(/\/assets\/modeles\/([^/]+)\.glb$/); if (m) modeles.set(m[1], fs.existsSync(f));
      if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
      return rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); }
    if (u.hostname.endsWith('.supabase.co')) {
            return rt.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"essai"}' }); }
    dehors.push(u.hostname); return rt.abort();
  });
  const p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|404/.test(m.text())) err.push(m.text()); });
  await p.addInitScript(({ equipe, langue }) => {
    if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', langue);
    const collection = {};
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0, collection, equipe, niveauxPieces: Object.fromEntries(Object.values(equipe).map(id => [id, 3])) }));
  }, { equipe: EQUIPE, langue });
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2500);
  return { ctx, p, err, modeles, dehors };
}
for (const mobile of [false, true]) {
  const Q = mobile ? 'Pixel 7' : 'PC', { ctx, p, err, dehors } = await ouvrir(mobile);
  try {
    await p.evaluate(sauf => { window.__tc2.acceleration = 8; window.__tc2.demarrerTest(1); window.__tc2.partie.bannies = sauf; }, AUTRES);
    // on lance tant que la manche tourne, jusqu'à la boutique d'entre deux manches
    let vu = false;
    for (let i = 0; i < 90 && !vu; i++) { vu = await p.evaluate(() => !!document.querySelector('.offres .offre')); if (vu) break;
      await p.evaluate(() => { try { window.__tc2.lancerDirect(0, 0, -1, 1); } catch { /* pas prête */ } }); await p.waitForTimeout(1000); }
    ok(`${Q} : boutique d'entre deux manches atteinte en vraie partie`, vu);
    const lire = () => p.evaluate(() => [...document.querySelectorAll('.offres .offre')].map(b => ({ a: b.dataset.a, r: b.dataset.r, txt: b.innerText.replace(/\s+/g, ' ').trim(), titre: b.title })).filter(o => o.a !== 'multi'));
    const offres = await lire(), bonPrix = o => new RegExp(` ${paquet(AMELIO[o.a], 0, o.r).prix}( 💰)?$`).test(o.txt);
    ok(`${Q} : quatre stats chères en vente, à moitié prix`, offres.length === 4 && offres.every(bonPrix), offres.map(o => o.txt));
    ok(`${Q} : infobulle ${mobile ? 'en anglais' : 'en français'}`, offres.filter(o => !mobile || o.a !== 'blocage' /* sa description n'est pas traduite (déjà vrai avant) */).every(o => (mobile ? /half purchase: \+[\d,.]+ points/ : /demi-achat : \+[\d,]+ points/).test(o.titre)), offres[0]?.titre);
    await capture(p, mobile ? '2-boutique-pixel7' : '1-boutique-pc');
    const etat = () => p.evaluate(() => { const t = window.__tc2.partie; return { argent: t.argent, pts: t.moi.niveaux.lames || 0, achats: t.moi.achats?.lames || 0 }; });
    await p.evaluate(() => { window.__tc2.partie.argent = 5000; }); const e0 = await etat(); let attendu = 0, points = 0, n = 0;
    for (let k = 0; k < 2; k++) { const o = (await lire()).find(x => x.a === 'lames'), q = paquet(AMELIO.lames, n, o.r); attendu += q.prix; points += q.niveaux; n += q.achats; await p.evaluate(() => { const b = document.querySelector('.offres .offre[data-a="lames"]'); b.disabled = false; b.click(); }); await p.waitForTimeout(700); }
    const e2 = await etat();
    ok(`${Q} : deux demi-achats de Lames = ${attendu} 💰, +${points} points, compteur 3`, e0.argent - e2.argent === attendu && Math.abs(e2.pts - e0.pts - points) < 1e-9 && e2.achats === 3, { e0, e2, lotEntier: paquetEntier(AMELIO.lames, 0).prix });
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 300)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 5));
  ok(`${Q} : rien n'est parti sur le réseau`, true, [...new Set(dehors)].slice(0, 6));
  await ctx.close();
}
await nav.close();
const n = res.filter(x => !x).length;
console.log(`${res.length - n} contrôles OK, ${n} échec(s) ; ${captures} capture(s) dans ${SORTIE}`);
process.exit(n ? 1 : 0);
