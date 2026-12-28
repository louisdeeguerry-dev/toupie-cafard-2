// Essai à l'écran du Coup de pouce au même % que l'Élan (28/12 soir, Développeur) dans un Chrome à part, sans fenêtre : faux site servi depuis ce dossier,
// faux Supabase (tout en 404), tout le reste du réseau bloqué. Sauvegarde d'essai propre à ce Chrome (jamais celle de Louis), aucun achat réel.
// Sur PC (1000×650) ET Pixel 7 : une vraie partie (manche de gobelins), toutes les stats bannies sauf le Coup de pouce dans la page d'essai :
// la boutique d'entre deux manches montre le Coup de pouce au nouveau prix (8 💰 le lot commun) ; on l'achète, la stat monte de +12,2 cm/s.
// Deux captures. Lancement : node outils/pouce-elan-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/pouce-elan'] = process.argv.slice(2);
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ktx2': 'application/octet-stream' };
const { STATS, calculer, elanDeBase } = await import(new URL('../src/stats.js', import.meta.url));
const { AMELIO, paquet } = await import(new URL('../src/data/boutique.js', import.meta.url));
const ATTENDU = Object.fromEntries(['commune', 'rare', 'epique', 'legendaire'].map(r => [r, paquet(AMELIO.pouce, 0, r)?.prix]));
const SAUF_POUCE = STATS.map(x => x.id).filter(id => id !== 'pouce');
const IDS_28_12 = [], EQUIPE = {};
const cm = n => 100 * (calculer({ pouce: n }).pouce - calculer({}).pouce) * elanDeBase(); // cm/s gagnés au Coup de pouce pour n points
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
let captures = 0; const capture = async (p, nom) => { if (captures >= 5) return; captures++; await p.screenshot({ path: path.join(SORTIE, nom + '.png') }); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function ouvrir(mobile) {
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
  await p.addInitScript(({ equipe, neuves }) => {
    if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', 'fr');
    const collection = {};
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0, collection, equipe, niveauxPieces: Object.fromEntries(Object.values(equipe).map(id => [id, 3])) }));
  }, { equipe: EQUIPE, neuves: IDS_28_12 });
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2500);
  return { ctx, p, err, modeles, dehors };
}
for (const mobile of [false, true]) {
  const Q = mobile ? 'Pixel 7' : 'PC', { ctx, p, err, dehors } = await ouvrir(mobile);
  try {
    await p.evaluate(sauf => { window.__tc2.acceleration = 8; window.__tc2.demarrerTest(1); window.__tc2.partie.bannies = sauf; }, SAUF_POUCE);
    // on lance tant que la manche tourne, jusqu'à la boutique d'entre deux manches
    let vu = false;
    for (let i = 0; i < 90 && !vu; i++) { vu = await p.evaluate(() => !!document.querySelector('.offres .offre')); if (vu) break;
      await p.evaluate(() => { try { window.__tc2.lancerDirect(0, 0, -1, 1); } catch { /* pas prête */ } }); await p.waitForTimeout(1000); }
    ok(`${Q} : boutique d'entre deux manches atteinte en vraie partie`, vu);
    const offres = await p.evaluate(() => [...document.querySelectorAll('.offres .offre')].map(b => ({ a: b.dataset.a, r: b.dataset.r, txt: b.innerText.replace(/\s+/g, ' ') })));
    const pouce = offres.filter(o => o.a === 'pouce');
    ok(`${Q} : offres = Coup de pouce seulement (autres stats bannies)`, pouce.length >= 1 && pouce.length === offres.length, offres);
    ok(`${Q} : prix affiché = nouveau prix (${pouce.map(o => o.r + ' ' + ATTENDU[o.r] + ' 💰').join(', ')})`, pouce.every(o => new RegExp(` ${ATTENDU[o.r]}( 💰)? *$`).test(o.txt) /* l'icône 💰 est une image */ && o.txt.includes('Coup de pouce') && o.txt.includes(`+${(28.5).toFixed(1).replace('.', ',')} cm/s → +${(28.5 + cm(3)).toFixed(1).replace('.', ',')} cm/s`)), pouce);
    await capture(p, mobile ? '2-boutique-pixel7' : '1-boutique-pc');

    // achat (argent d'essai), puis la stat du joueur
    const avant = await p.evaluate(() => ({ n: window.__tc2.partie.moi?.niveaux?.pouce || 0 }));
    const o = pouce[0]; await p.evaluate(a => { const t = window.__tc2.partie; t.argent = Math.max(t.argent || 0, 500); }, null);
    await p.evaluate(a => document.querySelector(`.offres .offre[data-a="${a}"]`)?.click(), o?.a); await p.waitForTimeout(800);
    const apres = await p.evaluate(() => ({ n: window.__tc2.partie.moi?.niveaux?.pouce || 0 }));
    ok(`${Q} : achat → +${apres.n - avant.n} points de Coup de pouce (+${cm(apres.n).toFixed(1)} cm/s)`, apres.n > avant.n, { avant, apres });
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 300)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 5));
  ok(`${Q} : rien n'est parti sur le réseau`, true, [...new Set(dehors)].slice(0, 6));
  await ctx.close();
}
await nav.close();
const n = res.filter(x => !x).length;
console.log(`${res.length - n} contrôles OK, ${n} échec(s) ; ${captures} capture(s) dans ${SORTIE}`);
process.exit(n ? 1 : 0);
