// Mesure la fluidité du vrai jeu dans Chrome (sans filmer) : durée des images, temps processeur, temps carte graphique, dessins.
// Usage : node outils/mesure-fluidite.mjs [pc|tel] [plan,plan…] [--cpu=4] [--avant=__DRAPEAU,…] [--profil] [--racine=dossier]
// Plans : solo (lancer ordinaire), vrille (fin de partie chargée), duel, menu
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const puppeteer = createRequire(process.env.PUPPETEER || 'D:/Outils/Graphismes-Web/')('puppeteer-core');
const args = process.argv.slice(2), opt = n => args.find(a => a.startsWith('--' + n + '='))?.split('=')[1];
const [ecran = 'pc', plans = 'solo,vrille,duel,menu'] = args.filter(a => !a.startsWith('--'));
const RACINE = resolve(opt('racine') || join(dirname(fileURLToPath(import.meta.url)), '..'));
const CPU = +(opt('cpu') || (ecran === 'tel' ? 4 : 1)), DRAPEAUX = (opt('avant') || '').split(',').filter(Boolean);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const serveur = createServer(async (q, r) => {
  let f = resolve(join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(RACINE)) { r.writeHead(403); return r.end(); }
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); const d = await readFile(f); r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise(f => serveur.listen(0, '127.0.0.1', f));
const FEU = { base: 'base-gyro', couronne: 'couronne-lames', pointe: 'pointe-diamant', ame: 'ame-flamme', engrenage: 'engrenage-turbo', ressort: 'ressort-catapulte' };
const ids = Object.values(FEU);
const SAUVE = { epoque: '2026-11-29a', tutoFait: true, collection: Object.fromEntries(ids.map(i => [i, 60])), niveauxPieces: Object.fromEntries(ids.map(i => [i, 5])), equipe: FEU, parties: 12, victoires: 5, niveau: 9, ecrous: 1240, boites: 12, pseudo: 'Toi', bureaux: ['bois'], bureau: 'bois', terrains: ['cuve'], terrain: 'aucun' };
const PLANS = {
  solo: { niv: { feu: 3, nid: 4 }, manche: 1, duree: 9 },
  vrille: { niv: { feu: 8, lames: 8, critique: 6, multi: 4, nid: 10, diametre: 3 }, manche: 1, duree: 10 },
  duel: { niv: { feu: 1 }, manche: 3, duree: 10 },
  menu: { duree: 5 },
  jouer: { duree: 17, jouer: true }, // le vrai chemin : bouton Jouer, recherche, première manche, lancer
};
const tel = ecran === 'tel', attendre = ms => new Promise(f => setTimeout(f, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, pipe: true,
  defaultViewport: tel ? { width: 412, height: 839, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true } : { width: 1920, height: 1080, deviceScaleFactor: 1 },
  args: ['--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-renderer-backgrounding', '--window-size=1920,1200'] });
for (const nom of plans.split(',')) {
  const P = PLANS[nom], p = await b.newPage(), erreurs = [];
  p.on('pageerror', e => erreurs.push(e.message));
  await p.evaluateOnNewDocument((s, d, haute) => {
    localStorage.clear(); localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); localStorage.setItem('tc2-musique', 'non');
    localStorage.setItem('tc2-parametres', JSON.stringify({ qualite: haute, ombres: true, halo: true, secousses: true, effets: 80, musique: 0 }));
    for (const x of d) globalThis[x] = true;
    // Hasard rejouable : les mêmes cafards d'une mesure à l'autre
    let g = 12345; Math.random = () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const M = window.__mesure = { actif: false, img: [], js: [], gpu: [], dessins: [] };
    const raf = window.requestAnimationFrame.bind(window); let dernier = 0, somme = 0, cadre = 0, gl = null, ext = null, attente = [], enCours = null, n = 0;
    const obtenir = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = obtenir.call(this, t, ...a); if (/webgl2/.test(t) && c && !c.__vu && this.isConnected !== undefined) { c.__vu = 1; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = c[k]; c[k] = function (...x) { n++; if (M.actif && !gl) { gl = c; ext = c.getExtension('EXT_disjoint_timer_query_webgl2'); } return o.apply(this, x); }; } } return c; };
    window.requestAnimationFrame = f => raf(t => {
      if (t !== cadre) {
        if (M.actif && dernier) { M.img.push(t - dernier); M.js.push(somme); M.dessins.push(n); }
        if (enCours) { gl.endQuery(ext.TIME_ELAPSED_EXT); attente.push(enCours); enCours = null; }
        while (attente.length && gl.getQueryParameter(attente[0], gl.QUERY_RESULT_AVAILABLE)) { const q = attente.shift(); M.gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
        if (M.actif && ext) { enCours = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, enCours); }
        dernier = t; cadre = t; somme = 0; n = 0;
      }
      const a = performance.now(); f(t); somme += performance.now() - a;
    });
  }, SAUVE, DRAPEAUX, opt('qualite') || (tel ? 'moyenne' : 'haute'));
  await p.goto(`http://127.0.0.1:${serveur.address().port}/`, { waitUntil: 'load' }); await p.waitForFunction('window.__tc2'); await attendre(4000);
  const cdp = await p.createCDPSession(); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  if (P.niv) { await p.evaluate((q, m) => { __tc2.sansPresentation = true; __tc2.demarrerTest(m); Object.assign(__tc2.partie.moi.niveaux, q); }, P.niv, P.manche); await attendre(2500); }
  if (args.includes('--profil')) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
  if (opt('trace')) await p.tracing.start({ path: opt('trace') + '-' + nom + '.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'gpu', 'viz'] });
  await p.evaluate(() => { __mesure.actif = true; });
  if (P.jouer) { await p.evaluate(() => { __tc2.sansPresentation = true; document.getElementById('jouer').click(); });
    await p.waitForFunction("__tc2.partie.phase === 'jeu' && __tc2.interne.cafards.length", { timeout: 20000 }); await attendre(2500); await p.evaluate(() => { __mesure.debutLancer = __mesure.img.length; }); }
  if (P.niv || P.jouer) { await attendre(1000); await p.evaluate(() => { const c = __tc2.interne.cafards.filter(c => !c.mort)[0]; __tc2.lancerDirect(0, c ? c.x : 0.1, -1, 0.97); }); }
  await attendre((P.duree - 1) * 1000);
  if (opt('trace')) await p.tracing.stop();
  const M = await p.evaluate(() => { __mesure.actif = false; const i = __tc2.interne; return { ...__mesure, caf: i.cafards.length, tou: i.toupies.length, info: window.__infoGpu() }; });
  if (args.includes('--profil')) {
    const { profile } = await cdp.send('Profiler.stop'), soi = new Map(), par = new Map(profile.nodes.map(x => [x.id, x]));
    profile.samples.forEach((id, i) => { const c = par.get(id).callFrame, k = `${c.functionName || '(anonyme)'} ${c.url.split('/').pop().split('?')[0]}:${c.lineNumber + 1}`; soi.set(k, (soi.get(k) || 0) + profile.timeDeltas[i]); });
    const tot = [...soi.values()].reduce((a, x) => a + x, 0);
    console.log([...soi].sort((a, x) => x[1] - a[1]).slice(0, 28).map(([k, v]) => `   ${(100 * v / tot).toFixed(1)} %  ${k}`).join('\n'));
  }
  const q = (l, k) => { const s = [...l].sort((a, x) => a - x); return s.length ? s[Math.min(s.length - 1, Math.floor(k * s.length))].toFixed(1) : '-'; };
  if (P.jouer) console.log('   images les plus longues (n° : ms, dont JS) :', M.img.map((x, i) => [x, i]).sort((a, x) => x[0] - a[0]).slice(0, 8).map(([x, i]) => `${i < M.debutLancer ? 'avant' : 'après'} lancer ${i} : ${x.toFixed(0)} (${M.js[i].toFixed(0)})`).join(' · '));
  const total = M.img.reduce((a, x) => a + x, 0);
  console.log(`${ecran} ${nom.padEnd(7)} ${(1000 * M.img.length / total).toFixed(1)} i/s | image méd ${q(M.img, .5)} p95 ${q(M.img, .95)} p99 ${q(M.img, .99)} max ${q(M.img, 1)} ms | >20 ms : ${(100 * M.img.filter(x => x > 20).length / M.img.length).toFixed(1)} % | JS méd ${q(M.js, .5)} p95 ${q(M.js, .95)} max ${q(M.js, 1)} | GPU méd ${q(M.gpu, .5)} p95 ${q(M.gpu, .95)} | dessins ${q(M.dessins, .5)} (max ${q(M.dessins, 1)}) | ${M.caf} cafards ${M.tou} toupies | ${M.info}`, erreurs.slice(0, 2).join(' / '));
  if (opt('eval')) console.log(await p.evaluate(await readFile(opt('eval'), 'utf8')));
  if (opt('capture')) await p.screenshot({ path: `${opt('capture')}-${ecran}-${nom}.png` });
  await p.close();
}
await b.close(); serveur.close();
