// Mesure la fluidité du vrai jeu dans Chrome (sans filmer) : durée des images, temps processeur, temps carte graphique, dessins.
// Usage : node outils/mesure-fluidite.mjs [pc|tel] [plan,plan…] [--cpu=4] [--avant=__DRAPEAU,…] [--profil] [--racine=dossier]
// Plans : solo (lancer ordinaire), vrille (fin de partie chargée), duel, charge (duel Éclair + Feu + Toile + Amplification), melee8 (8 toupies dans l'arène), menu, jouer (atelier → partie → lancer)
// 30/12 : 1 % des images les pires, images de plus de 50 ms, carte graphique réellement utilisée, charge du PC ; --longs : qui bloque (appels WebGL de plus de 6 ms et leur origine)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
const puppeteer = createRequire(process.env.PUPPETEER || 'D:/Outils/Graphismes-Web/')('puppeteer-core');
const args = process.argv.slice(2), opt = n => args.find(a => a.startsWith('--' + n + '='))?.split('=')[1];
const [ecran = 'pc', plans = 'solo,vrille,duel,menu'] = args.filter(a => !a.startsWith('--'));
const RACINE = resolve(opt('racine') || join(dirname(fileURLToPath(import.meta.url)), '..'));
const CPU = +(opt('cpu') || (ecran === 'tel' ? 4 : 1)), DRAPEAUX = (opt('avant') || '').split(',').filter(Boolean);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const serveur = createServer(async (q, r) => {
  let f = resolve(join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (/\/src\/comptes-config\.js$/.test(new URL(q.url, 'http://x').pathname)) { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end("export const SUPABASE_URL = '', SUPABASE_CLE_PUBLIQUE = ''; export const comptesConfigures = () => false;"); } // mesure hors ligne : ni compte, ni serveur
  if (!f.startsWith(RACINE)) { r.writeHead(403); return r.end(); }
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); const d = await readFile(f); r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise(f => serveur.listen(0, '127.0.0.1', f));
const FEU = { base: 'base-gyro', couronne: 'couronne-lames', pointe: 'pointe-diamant', ame: 'ame-flamme', engrenage: 'engrenage-turbo', ressort: 'ressort-catapulte' };
const ids = Object.values(FEU);
const SAUVE = { epoque: '2026-11-29a', tutoFait: true, mode: 'bots', collection: Object.fromEntries(ids.map(i => [i, 60])), niveauxPieces: Object.fromEntries(ids.map(i => [i, 5])), equipe: FEU, parties: 12, victoires: 5, niveau: 9, ecrous: 1240, boites: 12, pseudo: 'Toi', bureaux: ['bois'], bureau: 'bois', terrains: ['cuve'], terrain: 'aucun' };
const PLANS = {
  solo: { niv: { feu: 3, nid: 4 }, manche: 1, duree: 9 },
  vrille: { niv: { feu: 8, lames: 8, critique: 6, multi: 4, nid: 10, diametre: 3 }, manche: 1, duree: 10 },
  duel: { niv: { feu: 1 }, manche: 3, duree: 10 },
  charge: { niv: { arc: 7, feu: 7, toile: 7, amplification: 5, multi: 2, puissance: 6, endurance: 6 }, aussiAdverse: true, manche: 3, duree: 10 },
  melee8: { niv: { arc: 2, feu: 2, toile: 2, amplification: 2, puissance: 4, endurance: 4 }, melee: true, manche: 3, duree: 10 },
  menu: { duree: 5 },
  vs: { duree: 5, vs: true }, // écran de présentation du duel, sans appuyer sur PRÊT
  jouer: { duree: 17, jouer: true }, // le vrai chemin : bouton Jouer, recherche, première manche, lancer
};
let c0 = null; // charge moyenne du PC depuis le dernier appel
const charge = () => { const t = cpus().reduce((a, c) => { const s = Object.values(c.times).reduce((x, y) => x + y, 0); return [a[0] + s, a[1] + c.times.idle]; }, [0, 0]), p = c0; c0 = t; return p ? Math.round(100 - 100 * (t[1] - p[1]) / Math.max(1, t[0] - p[0])) : null; };
charge();
const tel = ecran === 'tel', attendre = ms => new Promise(f => setTimeout(f, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, pipe: true,
  defaultViewport: tel ? { width: 412, height: 839, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true } : { width: 1920, height: 1080, deviceScaleFactor: 1 },
  args: ['--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-renderer-backgrounding', '--window-size=1920,1200'] });
{ const p = await b.newPage(), g = await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); return c ? c.getParameter(c.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || c.RENDERER) : 'aucun WebGL2'; }); if (!args.includes('--json') || /swiftshader|basic render|llvmpipe|aucun/i.test(g)) console.log('Rendu 3D :', g); await p.close(); }
for (const nom of plans.split(',')) {
  const P = PLANS[nom], p = await b.newPage(), erreurs = [];
  p.on('pageerror', e => erreurs.push(e.message));
  await p.evaluateOnNewDocument((s, d, haute, longs) => {
    localStorage.clear(); localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); localStorage.setItem('tc2-musique', 'non');
    localStorage.setItem('tc2-parametres', JSON.stringify({ qualite: haute, ombres: true, halo: true, secousses: true, effets: 80, musique: 0 }));
    for (const x of d) globalThis[x] = true;
    // Hasard rejouable : les mêmes cafards d'une mesure à l'autre
    let g = 12345; Math.random = () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const M = window.__mesure = { actif: false, longs: [], img: [], js: [], gpu: [], dessins: [] };
    const raf = window.requestAnimationFrame.bind(window); let dernier = 0, somme = 0, cadre = 0, gl = null, ext = null, attente = [], enCours = null, n = 0;
    const obtenir = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = obtenir.call(this, t, ...a); if (/webgl2/.test(t) && c && !c.__vu && this.isConnected !== undefined) { c.__vu = 1; if (longs) for (const k of ['getProgramParameter', 'linkProgram', 'getProgramInfoLog', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'bufferData', 'generateMipmap', 'getUniformLocation', 'getActiveUniform', 'readPixels', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'clear', 'finish', 'getError', 'checkFramebufferStatus']) { const o = c[k]; c[k] = function (...x) { const d = performance.now(), v = o.apply(this, x), e = performance.now() - d; if (M.actif && e > 6) M.longs.push([k, Math.round(e), M.img.length, new Error().stack.split('\n').slice(2, 40).map(l => l.trim().replace(/^at /, '').replace(/\(?http.*\/([^/?]+)(\?[^:]*)?:(\d+):\d+\)?/, '$1:$3')).filter(l => !/three\.module/.test(l)).join(' < '), performance.now() - M.debut | 0]); return v; }; } for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = c[k]; c[k] = function (...x) { n++; if (M.actif && !gl) { gl = c; ext = c.getExtension('EXT_disjoint_timer_query_webgl2'); } return o.apply(this, x); }; } } return c; };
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
  }, SAUVE, DRAPEAUX, opt('qualite') || (tel ? 'moyenne' : 'haute'), args.includes('--longs'));
  if (opt('graine')) await p.evaluateOnNewDocument(g => { Math.random = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }; }, +opt('graine')); // même bureau, mêmes équipements d'un passage à l'autre
  await p.goto(`http://127.0.0.1:${serveur.address().port}/`, { waitUntil: 'load' }); await p.waitForFunction('window.__tc2'); await attendre(+(opt('attente') || 4) * 1000);
  const cdp = await p.createCDPSession(); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  if (P.niv) { await p.evaluate((q, m, adv, melee) => { __tc2.sansPresentation = true; __tc2.demarrerTest(m, a => {
    if (!adv && !melee) return;
    Object.assign(a.moi.niveaux, q); for (const j of a.joueurs) Object.assign(j.niveaux, q);
    if (melee) { const ids = a.joueurs.map((j, i) => (j.id ??= 'j' + i)); a.melee = { N: ids.length, ids, angles: ids.map((x, i) => i * 2 * Math.PI / ids.length), moiId: ids[0], theta: 0, autorite: true, autoriteId: ids[0], envoyer() {}, rapporter() {}, e: 1 }; }
  }); Object.assign(__tc2.partie.moi.niveaux, q); }, P.niv, P.manche, P.aussiAdverse, P.melee); await attendre(2500); }
  if (P.vs) { await p.evaluate(() => { __tc2.sansPresentation = false; __tc2.demarrerTest(3); }); await p.waitForFunction("document.getElementById('vsEcran')", { timeout: 20000 }); await attendre(1200); }
  if (args.includes('--profil')) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
  if (opt('trace')) await p.tracing.start({ path: opt('trace') + '-' + nom + '.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'gpu', 'viz'] });
  // temps vraiment passé par le processeur sur la page (threadTicks) : presque insensible aux autres programmes du PC. À lire avec --cpu=1.
  await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const cpuFil = async () => { const { metrics } = await cdp.send('Performance.getMetrics'); return 1000 * metrics.find(x => x.name === 'TaskDuration').value; }, cpu0 = await cpuFil();
  await p.evaluate(() => { __mesure.chauffe = JSON.stringify(__tc2.chauffe || null); __mesure.actif = true; __mesure.debut = performance.now(); Error.stackTraceLimit = 40; });
  if (P.jouer) { await p.evaluate(() => { __tc2.sansPresentation = true; document.getElementById('jouer').click(); });
    await p.waitForFunction("__tc2.partie.phase === 'jeu' && __tc2.interne.cafards.length", { timeout: 20000 }); await attendre(2500); await p.evaluate(() => { __mesure.debutLancer = __mesure.img.length; }); }
  if (P.niv || P.jouer) { await attendre(1000); await p.evaluate(() => { __mesure.debutLancer = __mesure.img.length; const c = __tc2.interne.cafards.filter(c => !c.mort)[0]; __tc2.lancerDirect(0, c ? c.x : 0.1, -1, 0.97); }); }
  await attendre((P.duree - 1) * 1000);
  if (opt('trace')) await p.tracing.stop();
  const cpu1 = await cpuFil();
  const M = await p.evaluate(() => { __mesure.actif = false; const i = __tc2.interne; return { ...__mesure, caf: i.cafards.length, tou: i.toupies.length, info: window.__infoGpu() }; });
  if (args.includes('--profil')) {
    const { profile } = await cdp.send('Profiler.stop'), soi = new Map(), par = new Map(profile.nodes.map(x => [x.id, x]));
    profile.samples.forEach((id, i) => { const c = par.get(id).callFrame, k = `${c.functionName || '(anonyme)'} ${c.url.split('/').pop().split('?')[0]}:${c.lineNumber + 1}`; soi.set(k, (soi.get(k) || 0) + profile.timeDeltas[i]); });
    const tot = [...soi.values()].reduce((a, x) => a + x, 0);
    const pere = new Map(); for (const x of profile.nodes) for (const c of x.children || []) pere.set(c, x.id);
    const inc = new Map(), pile = new Map(), nomDe = x => `${x.callFrame.functionName || '(anonyme)'} ${x.callFrame.url.split('/').pop().split('?')[0]}`;
    for (const x of profile.nodes) { const s = new Set(); for (let i = x.id; i; i = pere.get(i)) s.add(nomDe(par.get(i))); pile.set(x.id, s); }
    profile.samples.forEach((id, i) => { for (const k of pile.get(id)) inc.set(k, (inc.get(k) || 0) + profile.timeDeltas[i]); });
    const nbImg = M.img.length; console.log('   -- inclusif, ms par image'); console.log([...inc].filter(([k]) => !/three.module|^\(root|^\(prog/.test(k) || /render |renderShadow|updateMatrixWorld|projectObject/.test(k)).sort((a, x) => x[1] - a[1]).slice(0, 45).map(([k, v]) => `   ${(v / 1000 / nbImg).toFixed(2)} ${k}`).join('\n'));
    console.log([...soi].sort((a, x) => x[1] - a[1]).slice(0, 28).map(([k, v]) => `   ${(100 * v / tot).toFixed(1)} %  ${k}`).join('\n'));
  }
  const q = (l, k) => { const s = [...l].sort((a, x) => a - x); return s.length ? s[Math.min(s.length - 1, Math.floor(k * s.length))].toFixed(1) : '-'; };
  if (!args.includes('--json')) console.log('   chauffe avant de cliquer :', M.chauffe, '\n   images les plus longues (n° : ms, dont JS) :', M.img.map((x, i) => [x, i]).sort((a, x) => x[0] - a[0]).slice(0, 8).map(([x, i]) => `${i < M.debutLancer ? 'avant' : 'après'} lancer ${i} : ${x.toFixed(0)} (${M.js[i].toFixed(0)})`).join(' · '));
  const total = M.img.reduce((a, x) => a + x, 0);
  const pires = [...M.img].sort((a, x) => x - a).slice(0, Math.max(1, Math.ceil(M.img.length / 100))), pire = 1000 * pires.length / pires.reduce((a, x) => a + x, 0);
  if (args.includes('--longs')) console.log(M.longs.map(l => '   ' + l.join(' | ')).join('\n'));
  if (args.includes('--json')) console.log('JSON ' + JSON.stringify({ ecran, nom, cpuFil: (cpu1 - cpu0) / M.img.length, racine: RACINE, avant: DRAPEAUX, charge: charge(), ips: 1000 * M.img.length / total, pire, sup50: M.img.filter(x => x > 50).length, js: +q(M.js, .5), js95: +q(M.js, .95), gpu: +q(M.gpu, .5), gpu95: +q(M.gpu, .95), max: +q(M.img, 1), dessins: +q(M.dessins, .5) }));
  else console.log(`${ecran} ${nom.padEnd(7)} ${(1000 * M.img.length / total).toFixed(1)} i/s (1 % pires : ${pire.toFixed(1)} i/s ; ${M.img.filter(x => x > 50).length} images > 50 ms ; PC chargé à ${charge()} %) | image méd ${q(M.img, .5)} p95 ${q(M.img, .95)} p99 ${q(M.img, .99)} max ${q(M.img, 1)} ms | >20 ms : ${(100 * M.img.filter(x => x > 20).length / M.img.length).toFixed(1)} % | JS méd ${q(M.js, .5)} p95 ${q(M.js, .95)} max ${q(M.js, 1)} | GPU méd ${q(M.gpu, .5)} p95 ${q(M.gpu, .95)} | dessins ${q(M.dessins, .5)} (max ${q(M.dessins, 1)}) | ${M.caf} cafards ${M.tou} toupies | ${M.info}`, erreurs.slice(0, 2).join(' / '));
  if (opt('eval')) console.log(await p.evaluate(await readFile(opt('eval'), 'utf8')));
  if (opt('capture')) await p.screenshot({ path: `${opt('capture')}-${ecran}-${nom}.png` });
  await p.close();
}
await b.close(); serveur.close();
