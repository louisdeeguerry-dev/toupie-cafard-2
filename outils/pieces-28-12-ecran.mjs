// Essai à l'écran des 24 nouvelles pièces (28/12, Développeur) dans un Chrome à part, sans fenêtre : faux site servi depuis ce dossier,
// faux Supabase (étal du jour seulement), tout le reste du réseau bloqué. Sauvegarde d'essai propre à ce Chrome (jamais celle de Louis), aucun achat.
// Vérifie, sur PC (1000×650) ET Pixel 7 : atelier (modèles 3D des pièces neuves chargés, sans erreur), collection (noms, compteur x / 142),
// ouverture de boîtes (une pièce neuve sort), marché noir (étal de pièces neuves), vraie partie avec des pièces neuves équipées.
// Cinq captures au plus. Lancement : node outils/pieces-28-12-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/pieces-24/jeu'] = process.argv.slice(2);
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ktx2': 'application/octet-stream' };
const { IDS_28_12, PIECE } = await import(new URL('../src/data/pieces.js', import.meta.url));
const NEUVES = new Set(IDS_28_12);
const EQUIPE = { base: 'base-mercure', couronne: 'couronne-emaillee', pointe: 'pointe-givre', ame: 'ame-diapason', engrenage: 'engrenage-planetaire', ressort: 'ressort-air' };
const ETAL = { jour: '2026-12-28', fin: '2026-12-28T23:00:00.000Z', pieces: [
  { piece: 'base-turbine', rarete: 'legendaire', centimes: 240 }, { piece: 'couronne-cloche', rarete: 'rare', centimes: 110 },
  { piece: 'pointe-tungstene', rarete: 'epique', centimes: 160 }, { piece: 'couronne-cerclee', rarete: 'commune', centimes: 70 }] };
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
      if (u.pathname === '/rest/v1/rpc/marche_du_jour') return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ETAL) });
      return rt.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"essai"}' }); }
    dehors.push(u.hostname); return rt.abort();
  });
  const p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|404/.test(m.text())) err.push(m.text()); });
  await p.addInitScript(({ equipe, neuves }) => {
    if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', 'fr');
    const collection = Object.fromEntries([...Object.values(equipe).map(id => [id, 3]), ...neuves.slice(0, 4).map(id => [id, 1])]);
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0, collection, equipe, niveauxPieces: Object.fromEntries(Object.values(equipe).map(id => [id, 3])) }));
  }, { equipe: EQUIPE, neuves: IDS_28_12.filter(id => !Object.values(EQUIPE).includes(id)) });
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2500);
  return { ctx, p, err, modeles, dehors };
}
const nom = id => PIECE[id].nom;
for (const mobile of [false, true]) {
  const Q = mobile ? 'Pixel 7' : 'PC', { ctx, p, err, modeles, dehors } = await ouvrir(mobile);
  try {
    const eq = await p.evaluate(() => ({ ...window.__tc2.save().equipe }));
    ok(`${Q} : équipe d'essai gardée au chargement (6 pièces neuves)`, Object.values(eq).every(id => id.includes('-')) && JSON.stringify(eq) === JSON.stringify({ ...eq, ...EQUIPE }), eq);
    // 1. atelier
    await p.evaluate(() => window.__tc2.allerA('atelier')); await p.waitForTimeout(3500);
    const attendus = ['base-mercure', 'couronne-emaillee', 'pointe-givre', 'ame-diapason'];
    ok(`${Q} atelier : modèles 3D des pièces neuves servis`, attendus.every(id => modeles.get(id) === true), Object.fromEntries(attendus.map(id => [id, modeles.get(id)])));
    const toupie = await p.evaluate(() => window.__tc2.ecranToupie());
    ok(`${Q} atelier : la toupie est à l'écran`, toupie && toupie.w > 40 && toupie.h > 40, toupie);
    const txtA = await p.evaluate(() => document.getElementById('atelier')?.textContent || ''); // téléphone : la liste du montage est dans un onglet replié (textContent)
    ok(`${Q} atelier : noms des pièces neuves affichés`, ['base-mercure', 'pointe-givre'].some(id => txtA.includes(nom(id))), txtA.slice(0, 200));
    if (!mobile) await capture(p, '1-atelier-pc');
    // 2. collection
    await p.evaluate(() => window.__tc2.allerA('collection')); await p.waitForTimeout(1500);
    const txtC = await p.evaluate(() => document.getElementById('collection')?.innerText || '');
    ok(`${Q} collection : compteur sur 142`, /\b\d+\s*\/\s*142\b/.test(txtC), (txtC.match(/\d+\s*\/\s*\d+/g) || []).slice(0, 4));
    ok(`${Q} collection : pièces neuves possédées listées`, Object.values(EQUIPE).every(id => txtC.includes(nom(id))));
    if (mobile) await capture(p, '2-collection-pixel7');
    // 3. ouverture de boîtes : jusqu'à ce qu'une pièce neuve sorte
    let sortie = null;
    for (let essai = 0; essai < 12 && !sortie; essai++) {
      const avant = await p.evaluate(() => ({ ...window.__tc2.save().collection }));
      await p.evaluate(() => window.__tc2.ouvrirBoites(5)); await p.waitForTimeout(600);
      for (let c = 0; c < 4; c++) { await p.evaluate(() => window.__tc2.cliquerBoites()); await p.waitForTimeout(350); }
      await p.waitForTimeout(1800);
      const apres = await p.evaluate(() => ({ ...window.__tc2.save().collection }));
      sortie = Object.keys(apres).find(id => NEUVES.has(id) && (apres[id] || 0) > (avant[id] || 0)) || null;
      if (sortie && !mobile) await capture(p, '3-boite-pc');
      for (let c = 0; c < 12; c++) { const fini = await p.evaluate(() => !window.__tc2.boutique3d().ouverture); if (fini) break; await p.evaluate(() => window.__tc2.cliquerBoites()); await p.waitForTimeout(500); }
    }
    ok(`${Q} boîtes : une pièce neuve sort et rejoint la collection`, !!sortie, sortie);
    // 4. marché noir
    await p.evaluate(() => window.__tc2.allerA('boutiqueMeta'));
    const etal = await p.waitForFunction(() => document.querySelectorAll('#marchePieces .mn-piece').length === 4, null, { timeout: 20000 }).then(() => true, () => false);
    ok(`${Q} marché noir : les 4 pièces neuves de l'étal sont montrées`, etal);
    if (etal) {
      await p.evaluate(() => document.getElementById('carteMarche')?.scrollIntoView({ block: 'center' }));
      for (let i = 0; i < 4; i++) { const s = `#marchePieces [data-case="${i}"]`; if (await p.$(s)) { mobile ? await p.tap(s) : await p.click(s); await p.waitForTimeout(400); const f = await p.$('.marche-fiche'); if (f) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); } } }
      const txtM = await p.evaluate(() => document.getElementById('marchePieces')?.innerText || '');
      ok(`${Q} marché noir : noms découverts`, ETAL.pieces.filter(x => txtM.includes(nom(x.piece))).length >= 3, txtM.replace(/\s+/g, ' ').slice(0, 220));
      if (mobile) await capture(p, '4-marche-pixel7');
    }
    // 5. vraie partie avec les pièces neuves
    await p.evaluate(() => { window.__tc2.acceleration = 3; window.__tc2.demarrerTest(3); });
    await p.waitForTimeout(9000);
    const part = await p.evaluate(() => { const t = window.__tc2.partie; return { manche: t.manche, phase: t.phase, equipe: t.joueurs?.[0]?.equipe || t.equipe || null }; });
    ok(`${Q} partie : la manche tourne`, part.manche >= 3 && !!part.phase, part);
    if (!mobile) await capture(p, '5-partie-pc');
    await p.waitForTimeout(8000);
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 300)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 5));
  ok(`${Q} : rien n'est parti sur le réseau`, true, [...new Set(dehors)].slice(0, 6));
  await ctx.close();
}
await nav.close();
const n = res.filter(x => !x).length;
console.log(`${res.length - n} contrôles OK, ${n} échec(s) ; ${captures} capture(s) dans ${SORTIE}`);
process.exit(n ? 1 : 0);
