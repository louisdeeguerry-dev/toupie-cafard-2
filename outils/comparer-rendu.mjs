// Compare, pixel par pixel, le rendu 3D avec et sans une option (par défaut : le regroupement des dessins, src/regroupement.js).
// Temps et hasard rejoués à l'identique : toute différence vient du rendu.  node outils/comparer-rendu.mjs [bureau,…] [--avant=__DRAPEAU] [--tel] [--sortie=dossier]
import { createServer } from 'node:http';
import { readFile, stat, writeFile, mkdir } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const puppeteer = createRequire(process.env.PUPPETEER || 'D:/Outils/Graphismes-Web/')('puppeteer-core');
const args = process.argv.slice(2), opt = n => args.find(a => a.startsWith('--' + n + '='))?.split('=')[1];
const bureaux = (args.find(a => !a.startsWith('--')) || 'bois').split(','), drapeau = opt('avant') || '__SANS_REGROUPEMENT', tel = args.includes('--tel'), sortie = opt('sortie');
const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.svg': 'image/svg+xml' };
const serveur = createServer(async (q, r) => {
  let f = resolve(join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!f.startsWith(RACINE)) { r.writeHead(403); return r.end(); }
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); const d = await readFile(f); r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); }
});
await new Promise(f => serveur.listen(0, '127.0.0.1', f));
if (sortie) await mkdir(sortie, { recursive: true });
const FEU = { base: 'base-gyro', couronne: 'couronne-lames', pointe: 'pointe-diamant', ame: 'ame-flamme', engrenage: 'engrenage-turbo', ressort: 'ressort-catapulte' }, ids = Object.values(FEU);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, pipe: true,
  defaultViewport: tel ? { width: 412, height: 839, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true } : { width: 1280, height: 800, deviceScaleFactor: 1 },
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
async function jouer(bureau, sans) {
  const p = await b.newPage();
  await p.evaluateOnNewDocument((s, d) => {
    localStorage.clear(); localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); localStorage.setItem('tc2-musique', 'non');
    localStorage.setItem('tc2-parametres', JSON.stringify({ qualite: 'haute', ombres: true, halo: true, secousses: false, effets: 0, musique: 0 }));
    if (d) globalThis[d] = true;
    Object.defineProperty(document, 'hidden', { get: () => false }); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); // deux onglets à la fois
    // Les identifiants internes de Three.js ne doivent pas décaler le hasard du jeu
    let g = 7; const vrai = Math.random; window.__graine = n => { g = n; };
    Math.random = () => { if (/generateUUID/.test(new Error().stack)) return vrai(); g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const raf = window.requestAnimationFrame.bind(window), maintenant = performance.now.bind(performance); let manuel = true, h = 1000, file = [];
    performance.now = () => (manuel ? h : maintenant());
    window.requestAnimationFrame = f => (manuel ? (file.push(f), 0) : raf(t => (manuel ? file.push(f) : f(t))));
    const obtenir = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, o, ...a) { return obtenir.call(this, t, /webgl/.test(t) ? { ...o, preserveDrawingBuffer: true } : o, ...a); };
    // Minuteries du jeu : au temps simulé elles aussi (les bots tirent au hasard dans des minuteries)
    const vraiT = window.setTimeout.bind(window); let minut = [], nT = 1e6; window.__pause = ms => new Promise(f => vraiT(f, ms));
    window.setTimeout = (f, d = 0, ...a) => { if (typeof f !== 'function') return vraiT(f, d); minut.push({ id: ++nT, q: h + Math.max(1, d), f: () => f(...a) }); return nT; };
    const annuler = window.clearTimeout.bind(window); window.clearTimeout = id => { minut = minut.filter(m => m.id !== id); annuler(id); };
    window.requestIdleCallback = f => { vraiT(() => f({ didTimeout: false, timeRemaining: () => 10 }), 5); return 0; };
    const echeances = () => { const l = minut.filter(m => m.q <= h).sort((x, y) => x.q - y.q || x.id - y.id); minut = minut.filter(m => m.q > h); for (const m of l) m.f(); };
    window.__images = n => { for (let i = 0; i < n; i++) { h += 1000 / 60; echeances(); const l = file; file = []; for (const f of l) f(h); } };
  }, { epoque: '2026-11-29a', tutoFait: true, collection: Object.fromEntries(ids.map(i => [i, 60])), niveauxPieces: Object.fromEntries(ids.map(i => [i, 5])), equipe: FEU, parties: 12, victoires: 5, niveau: 9, ecrous: 0, boites: 0, pseudo: 'Toi', bureaux: [bureau], bureau, terrains: [], terrain: 'aucun' }, sans ? drapeau : null);
  await p.goto(`http://127.0.0.1:${serveur.address().port}/`, { waitUntil: 'networkidle0' }); await p.waitForFunction('window.__tc2', { polling: 50 });
  // Toujours le même nombre d'images, étalées pour laisser les modèles et le décor du bureau se charger
  const etaler = n => p.evaluate(async k => { for (let i = 0; i < k; i++) { __images(1); await __pause(25); } }, n);
  await etaler(40); await p.evaluate(() => { __tc2.sansPresentation = true; __graine(5); __tc2.demarrerTest(1); }); await etaler(80);
  if (args.includes('--pieces')) { // toutes les pièces de toupie, l'une après l'autre (niveau 5), en gros plan
    await etaler(200);
    const v = await p.evaluate(async skins => {
      const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, mod = n => import(new URL(im[Object.keys(im).find(x => x.endsWith('/' + n))], location.href).href);
      const { PIECES } = await mod('pieces.js'), { camera, scene, rendre } = await mod('scene.js'), L = n => PIECES.filter(q => q.slot === n).map(q => q.id), P = ['pointe', 'base', 'couronne', 'ame'].map(L), R = [], N = Math.max(...P.map(l => l.length));
      const sv = __tc2.save(), eq = sv.equipe; for (const q of PIECES) sv.niveauxPieces[q.id] = 5;
      if (skins) PIECES.forEach((q, i) => { const f = 'GLNCHOBX'[i % 8]; sv.skins[q.id] = [f]; sv.skinsChoisis[q.id] = f; });
      for (let i = 0; i < N; i++) {
        [eq.pointe, eq.base, eq.couronne, eq.ame] = P.map(l => l[i % l.length]);
        __graine(i + 1); __tc2.demarrerTest(1); __images(30); __tc2.lancerDirect(0, 0.05, -1, 0.97); __images(25);
        const t = __tc2.interne.toupies.find(x => x.lancee); if (!t) { R.push([JSON.stringify(eq), null]); continue; }
        camera.clearViewOffset(); camera.position.set(t.x + 0.05, 0.16, t.z + 0.13); camera.lookAt(t.x, 0.03, t.z); camera.updateMatrixWorld(); rendre(scene, camera);
        R.push([[eq.pointe, eq.base, eq.couronne, eq.ame].join(' '), document.querySelector('#jeu canvas').toDataURL('image/png')]);
      }
      return R;
    }, args.includes('--skins'));
    await p.close(); return v;
  }
  const vues = await p.evaluate(async () => {
    __graine(99); __tc2.demarrerTest(1); Object.assign(__tc2.partie.moi.niveaux, { feu: 4, lames: 4, multi: 2, nid: 6 });
    const R = [], photo = () => R.push(document.querySelector('#jeu canvas').toDataURL('image/png'));
    __images(120); photo(); __tc2.lancerDirect(0, 0.05, -1, 0.97); __images(45); photo(); __images(60); photo(); return R;
  });
  await p.close(); return vues;
}
const juge = await b.newPage();
for (const bureau of bureaux) {
  const [a, z] = await Promise.all([jouer(bureau, true), jouer(bureau, false)]);
  for (let i = 0; i < a.length; i++) {
    const nom = Array.isArray(a[i]) ? a[i][0] : ['avant lancer', 'lancer', 'lancer +1 s'][i]; if (Array.isArray(a[i])) { a[i] = a[i][1]; z[i] = z[i][1]; if (!a[i] || !z[i]) { console.log(nom, 'toupie absente'); continue; } }
    const r = await juge.evaluate(async (x, y) => {
      const lire = async u => { const m = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(m.width, m.height), g = c.getContext('2d'); g.drawImage(m, 0, 0); return g.getImageData(0, 0, m.width, m.height).data; };
      const A = await lire(x), B = await lire(y); let max = 0, n1 = 0, n8 = 0, s = 0; for (let k = 0; k < A.length; k += 4) { const d = Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2])); s += d; if (d > max) max = d; if (d > 2) n1++; if (d > 16) n8++; }
      const n = A.length / 4; return { moyen: s / n, max, plus2: 100 * n1 / n, plus16: 100 * n8 / n };
    }, a[i], z[i]);
    console.log(`${tel ? 'tel' : 'pc'} ${bureau.padEnd(8)} ${nom.padEnd(12)} écart moyen ${r.moyen.toFixed(4)}/255 · max ${r.max} · pixels > 2 : ${r.plus2.toFixed(3)} % · > 16 : ${r.plus16.toFixed(3)} %`);
    if (sortie) for (const [q, u] of [['sans', a[i]], ['avec', z[i]]]) await writeFile(join(sortie, `${bureau}-${i}-${q}.png`), Buffer.from(u.split(',')[1], 'base64'));
  }
}
await b.close(); serveur.close();
