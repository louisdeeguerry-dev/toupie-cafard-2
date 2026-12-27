// Mesure de la boutique 3D sur téléphone (27/12, demande de Louis : vue plus large, image plus nette) dans un Chrome à part, sans
// fenêtre : faux site servi depuis ce dossier, faux Supabase (étal du jour seulement), tout le reste du réseau bloqué. Aucun compte,
// aucun achat, aucun vrai serveur. Relève, pour chaque taille d'écran : temps par image, premier affichage de la boutique, mémoire des
// textures du magasin, poids téléchargé, résolution du rendu ; vérifie ce que la vue montre (enseigne, arche, gobelin, boîtes, étal)
// et que les prix restent lisibles et atteignables ; capture de chaque écran dans le dossier de sortie.
// Lancement : node outils/boutique-telephone-mesure.mjs <dossier de playwright-core> [dossier de sortie] [étiquette] [écrans] [avant]
//   écrans : liste séparée par des virgules parmi 390x844, 402x874, 360x640, 412x915, pc ; avant = 1 : pose __BOUTIQUE_TEL_AVANT
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/boutique-telephone', etiquette = 'apres', ecransTxt = '390x844,402x874,360x640,412x915,pc', avant = '0'] = process.argv.slice(2);
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(process.env.MN_RACINE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.hdr': 'application/octet-stream', '.ktx2': 'image/ktx2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const ETAL = { jour: '2026-12-27', fin: '2026-12-27T23:00:00.000Z', pieces: [
  { piece: 'ame-araignee', rarete: 'epique', centimes: 160 }, { piece: 'ame-aimant', rarete: 'rare', centimes: 110 },
  { piece: 'ame-carapace', rarete: 'legendaire', centimes: 240 }, { piece: 'base-plume', rarete: 'commune', centimes: 70 }] };
// iPhone 14/15 (390×844, ×3), iPhone 16 Pro (402×874, ×3), petit Android (360×640, ×2), grand Android (412×915, ×2,625) ; encoche : 47 px en haut, 34 en bas
const ECRANS = { '390x844': { w: 390, h: 844, dpr: 3, haut: 47, bas: 34 }, '402x874': { w: 402, h: 874, dpr: 3, haut: 62, bas: 34 },
  '360x640': { w: 360, h: 640, dpr: 2, haut: 24, bas: 0 }, '412x915': { w: 412, h: 915, dpr: 2.625, haut: 32, bas: 24 }, pc: { w: 1000, h: 650, dpr: 1 } };
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const res = [], resultats = {};
const ok = (nom, c, d = '') => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
async function mesurer(nom) {
  const e = ECRANS[nom], tel = nom !== 'pc';
  const ctx = await nav.newContext({ viewport: { width: e.w, height: e.h }, deviceScaleFactor: e.dpr, isMobile: tel, hasTouch: tel, timezoneId: 'Europe/Paris' });
  let octets = 0; const fichiers = [];
  await ctx.route('**/*', async rt => {
    const u = new URL(rt.request().url());
    if (u.hostname === 'toupieroyale.fr') { let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
      if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
      let corps = fs.readFileSync(f);
      // encoche simulée : env(safe-area-inset-*) n'existe pas dans Chrome sans fenêtre, on la remplace par des marges fixes (essai seulement)
      if (tel && e.haut && /\.(css|html)$/.test(p)) corps = Buffer.from(corps.toString().replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, `${e.haut}px`).replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, `${e.bas}px`));
      octets += corps.length; fichiers.push([p, corps.length]);
      return rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: corps }); }
    if (u.hostname.endsWith('.supabase.co')) {
      if (u.pathname === '/rest/v1/rpc/marche_du_jour') return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ETAL) });
      return rt.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"essai"}' }); }
    return rt.abort();
  });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', x => err.push(x.message));
  await p.addInitScript(({ avant }) => { if (avant) globalThis.__BOUTIQUE_TEL_AVANT = true;
    if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', 'fr');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ tutoFait: true, tutoRecompense: true, boites: 1 })); }, { avant: avant === '1' });
  await p.goto('https://toupieroyale.fr/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => document.getElementById('jouer') && window.__tc2?.boutique3d, null, { timeout: 60000 }); // préchargement fini (le magasin se prépare pendant l'accueil) : réseau calme 2 s, au plus 60 s
  for (let i = 0, o = -1, calme = 0; i < 120 && calme < 4; i++) { await p.waitForTimeout(500); calme = octets === o ? calme + 1 : 0; o = octets; }
  const avantBoutique = octets, fichiersAvant = fichiers.length;
  const t0 = await p.evaluate(() => performance.now());
  await p.evaluate(() => [...document.querySelectorAll('[data-ecran="boutiqueMeta"]')].find(b => b.offsetParent)?.click());
  // premier affichage : la boutique 3D active et deux images dessinées
  const premier = await p.evaluate(async t0 => { const att = () => new Promise(r => requestAnimationFrame(r));
    for (let i = 0; i < 1200 && !window.__tc2.boutique3d().active; i++) await att(); await att(); await att(); return Math.round(performance.now() - t0); }, t0);
  await p.waitForFunction(() => document.querySelectorAll('#marchePieces .mn-piece').length === 4, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(3500); // caméra posée, étal affiché
  // temps par image (3 s) : intervalle entre deux images et temps passé à dessiner (rendu attendu jusqu'à la fin par readPixels)
  const images = await p.evaluate(async () => { const iv = []; let a = performance.now();
    await new Promise(r => { const f = () => { const b = performance.now(); iv.push(b - a); a = b; if (iv.length < 180) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
    iv.sort((x, y) => x - y); return { mediane: +iv[iv.length >> 1].toFixed(1), p90: +iv[Math.floor(iv.length * 0.9)].toFixed(1) }; });
  const etat = await p.evaluate(async () => {
    const u = n => performance.getEntriesByType('resource').map(r => r.name).find(x => x.includes(n));
    const S = await import(u('/src/scene.js')), B = await import(u('/src/boutique3d.js'));
    const r = S.renderer, gl = r.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
    // mémoire des textures du magasin : toutes les images de la vitrine (avec leurs mipmaps)
    const vues = new Set(); let octets = 0, grande = 0;
    S.vitrine.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && !vues.has(t)) { vues.add(t);
      const im = t.image, w = im?.width || 0, h = im?.height || 0; octets += w * h * 4 * (t.generateMipmaps !== false ? 4 / 3 : 1); grande = Math.max(grande, w, h); } } });
    const c = r.domElement, q = B.netteteBoutique?.() || null;
    return { gpu: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?', ratio: r.getPixelRatio(), tampon: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      ecran: [c.clientWidth, c.clientHeight], dpr: devicePixelRatio, textures: vues.size, texturesMo: +(octets / 1048576).toFixed(1), grande, qualite: q,
      anisotropie: Math.max(0, ...[...vues].map(t => t.anisotropy || 0)), cran: window.__tc2Perf?.().cranAuto };
  });
  // ce que la vue montre : on projette les repères du magasin à l'écran et on regarde s'ils tombent dans la zone 3D libre
  const vue = await p.evaluate(async () => {
    const u = n => performance.getEntriesByType('resource').map(r => r.name).find(x => x.includes(n));
    const B = await import(u('/src/boutique3d.js')), S = await import(u('/src/scene.js')), T = await import(u('/vendor/three.module.js') || u('three'));
    const P = B.etatBoutique3d(), cam = S.vitrineCam, W = innerWidth, H = innerHeight, panneau = document.querySelector('#boutiqueMeta .panneau')?.getBoundingClientRect();
    // rectangle à l'écran (px CSS) de la boîte englobante d'un objet
    const rect = o => { if (!o) return null; o.updateWorldMatrix(true, true); const b = new T.Box3().setFromObject(o), v = new T.Vector3(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return [x0, y0, x1, y1].map(Math.round); };
    const parMat = m => { const g = new T.Group(); let o = null; P.g.traverse(q => { if (q.isMesh && q.material === m && !o) o = q; }); return o; };
    const zone = (() => { let o = null; P.g.traverse(q => { if (q.userData?.produit === 'marche') o = q; }); return o; })();
    const haut = Math.max(0, document.querySelector('.bt-sonde-encoche')?.offsetHeight || 0), bas = panneau ? Math.round(panneau.top) : H;
    const reperes = { enseigne: rect(parMat(P.enseigne)), paquet: rect(B.produitDe('paquet')), carton: rect(B.produitDe('carton')), gobelin: rect(P.voleur?.s), etal: rect(zone) };
    // au moins 75 % de la hauteur (et toute la largeur) entre l'encoche et le haut du panneau
    const dedans = r => r && r[0] >= -2 && r[2] <= W + 2 && (Math.min(r[3], bas) - Math.max(r[1], haut)) >= 0.75 * (r[3] - r[1]);
    const prix = [...document.querySelectorAll('#boutiqueMeta .panneau button')].filter(b => b.offsetParent && /€|écrou|manque|Acheter|Ouvrir/i.test(b.innerText)).map(b => b.getBoundingClientRect()).filter(r => r.width && r.top >= (panneau?.top || 0) && r.bottom <= (panneau?.bottom || H));
    return { reperes, vus: Object.fromEntries(Object.entries(reperes).map(([k, r]) => [k, dedans(r)])), encoche: haut, panneauHaut: bas, H, prixVisibles: prix.length,
      cibleMin: prix.length ? Math.round(Math.min(...prix.map(r => r.height))) : null, net: B.netteteBoutique?.() };
  });
  await p.screenshot({ path: path.join(SORTIE, `boutique-${etiquette}-${nom}.png`), scale: 'css' });
  const telecharge = octets - avantBoutique, fichiersBoutique = fichiers.slice(fichiersAvant).filter(([f]) => /\.(webp|glb|png|jpg|ktx2|hdr)$/.test(f));
  resultats[nom] = { premierAffichageMs: premier, image: images, ...etat, telechargeBoutiqueKo: Math.round(telecharge / 1024), totalKo: Math.round(octets / 1024),
    imagesBoutique: fichiersBoutique.length, vue, erreurs: err };
  ok(`${nom} boutique affichée sans erreur`, etat && !err.length, err.slice(0, 2));
  if (tel) ok(`${nom} vue : enseigne, boîtes et étal visibles à 75 % au moins`, avant === '1' || ['enseigne', 'paquet', 'carton', 'etal'].every(k => vue.vus[k]), vue.vus);
  ok(`${nom} prix visibles et atteignables (au moins 2, 28 px mini)`, vue.prixVisibles >= 2 && vue.cibleMin >= 28, [vue.prixVisibles, vue.cibleMin]);
  if (tel && avant !== '1') { // la poignée déplie puis replie le panneau ; cible d'au moins 40 px
    const h = () => p.evaluate(() => { const e = document.querySelector('#boutiqueMeta .panneau'); return [Math.round(e.getBoundingClientRect().height), e.classList.contains('bt-deplie')]; });
    const poignee = await p.evaluate(() => Math.round(document.querySelector('.bt-poignee')?.getBoundingClientRect().height || 0));
    const h0 = await h(); await p.click('.bt-poignee'); await p.waitForTimeout(500); const h1 = await h(); await p.click('.bt-poignee'); await p.waitForTimeout(500); const h2 = await h();
    ok(`${nom} poignée (${poignee} px) : déplie puis replie`, poignee >= 40 && h1[1] && h1[0] > h0[0] + 80 && !h2[1] && Math.abs(h2[0] - h0[0]) < 4, [h0, h1, h2]);
  }
  await ctx.close();
}
for (const n of ecransTxt.split(',')) { try { await mesurer(n); } catch (e) { ok(`${n} plantage`, false, String(e.message).slice(0, 200)); } }
fs.writeFileSync(path.join(SORTIE, `mesure-${etiquette}.json`), JSON.stringify(resultats, null, 1));
for (const [n, r] of Object.entries(resultats)) console.log(`${n} : ${r.image.mediane} ms/image (90 % < ${r.image.p90}), 1er affichage ${r.premierAffichageMs} ms, rendu ×${r.ratio} ${r.tampon.join('×')}, textures ${r.texturesMo} Mo (${r.textures}, max ${r.grande} px, aniso ${r.anisotropie}), téléchargé à l'entrée ${r.telechargeBoutiqueKo} Ko (total ${r.totalKo} Ko), cran ${r.cran}, GPU ${String(r.gpu).slice(0, 60)}`);
console.log(`${res.filter(Boolean).length}/${res.length} contrôles ok`);
await nav.close();
