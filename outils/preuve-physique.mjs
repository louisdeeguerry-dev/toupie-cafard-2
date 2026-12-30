// 30/12 : mêmes lancers = mêmes dégâts. Rejoue la même partie avec l'ancien rendu puis le nouveau, horloge simulée (8 ms par image) et
// hasard identique, et compare toupies (place, rotation, dégâts) et gobelins (place, vie) à chaque image.
// node outils/preuve-physique.mjs [charge,melee8,vrille] [graines : 1,2]
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { createRequire } from 'node:module';
const pp = createRequire('D:/Outils/Graphismes-Web/')('puppeteer-core'), R = join(import.meta.dirname, '..');
const PLANS = {
  charge: { niv: { arc: 7, feu: 7, toile: 7, amplification: 5, multi: 2, puissance: 6, endurance: 6 }, tous: true, manche: 3 },
  melee8: { niv: { arc: 2, feu: 2, toile: 2, amplification: 2, puissance: 4, endurance: 4 }, tous: true, melee: true, manche: 3 },
  vrille: { niv: { feu: 8, lames: 8, critique: 6, multi: 4, nid: 10, diametre: 3 }, manche: 1 },
};
const plans = (process.argv[2] || 'charge,melee8,vrille').split(','), graines = (process.argv[3] || '1,2').split(',').map(Number);
const AVANT = ['__SHADERS_BLOQUANTS_AVANT', '__EFFETS_UN_PAR_UN_AVANT', '__DOUBLE_PASSE_AVANT', '__QUALITE_AVANT', '__ALLEGE_AVANT', '__TOUPIES_UNE_A_UNE_AVANT', '__OMBRES_CHAQUE_IMAGE_AVANT', '__VS_LOURD_AVANT'];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/src/comptes-config.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end("export const SUPABASE_URL='',SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  try { const f = join(R, p === '/' ? 'index.html' : p), d = await readFile(f); r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); }
});
await new Promise(f => srv.listen(0, '127.0.0.1', f));
async function jouer(plan, graine, drapeaux) {
  const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, pipe: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--mute-audio'] });
  try {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 640, height: 420 });
    await p.evaluateOnNewDocument(fl => {
      for (const x of fl) globalThis[x] = true;
      localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', tutoFait: true, mode: 'bots', bureau: 'bois', terrain: 'aucun' }));
      localStorage.setItem('tc2-parametres', JSON.stringify({ qualite: 'haute', ombres: true, halo: true, secousses: true, musique: 0, effets: 0 }));
      const V = window.__V = { actif: false, t: 0, raf: [], minuteurs: [], id: 1e6 }, now = performance.now.bind(performance), dn = Date.now, raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window), ct = clearTimeout.bind(window);
      V.now = now; V.st = st;
      performance.now = () => V.actif ? V.t : now(); Date.now = () => V.actif ? 1.8e12 + V.t : dn();
      window.requestAnimationFrame = f => { if (V.actif) { V.raf.push(f); return ++V.id; } return raf(t => V.actif ? V.raf.push(f) : f(t)); };
      window.setTimeout = (f, d = 0, ...a) => { if (V.actif) { V.minuteurs.push({ id: ++V.id, t: V.t + (+d || 0), f: () => f(...a) }); return V.id; } return st(f, d, ...a); };
      const si = setInterval.bind(window); window.setInterval = (f, d, ...a) => si(() => { if (!V.actif) f(...a); }, d); // minuteries réelles arrêtées
      window.clearTimeout = i => { V.minuteurs = V.minuteurs.filter(m => m.id !== i); ct(i); };
      V.pas = async () => { V.t += 8; const m = V.minuteurs.filter(x => x.t <= V.t).sort((a, c) => a.t - c.t || a.id - c.id); V.minuteurs = V.minuteurs.filter(x => x.t > V.t); for (const x of m) { x.f(); await null; } const l = V.raf; V.raf = []; for (const f of l) f(V.t); await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); };
    }, drapeaux);
    await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.__tc2'); await new Promise(r => setTimeout(r, 9000));
    const res = await p.evaluate(async (P, graine) => {
      const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, S = await import(new URL(im['./src/scene.js'] || './src/scene.js', location.origin + '/').href);
      S.renderer.compileAsync = () => Promise.resolve();
      V: { const V = window.__V; V.t = V.now(); V.actif = true; await new Promise(r => V.st(r, 400)); V.t = 1e6; V.minuteurs = []; }
      let g = graine * 7919; const suite = () => (g = (g * 16807) % 2147483647) / 2147483647;
      Error.stackTraceLimit = 4; Math.random = () => { const l = new Error().stack.split('\n')[2] || ''; return /\/(physics|bugs|match|stats|pouvoirs|augmentes?|ia|bots?)\.js/.test(l) ? suite() : 0.5; }; // décor, sons et numéros d'objets de three.js : hors du hasard du jeu
      __tc2.sansPresentation = true;
      __tc2.demarrerTest(P.manche, a => {
        Object.assign(a.moi.niveaux, P.niv); if (P.tous) for (const j of a.joueurs) Object.assign(j.niveaux, P.niv);
        if (P.melee) { const ids = a.joueurs.map((j, i) => (j.id ??= 'j' + i)); a.melee = { N: ids.length, ids, angles: ids.map((x, i) => i * 2 * Math.PI / ids.length), moiId: ids[0], theta: 0, autorite: true, autoriteId: ids[0], envoyer() {}, rapporter() {}, e: 1 }; }
      });
      const l = [], num = o => Object.keys(o).filter(k => typeof o[k] === 'number' && k !== 'id' && k !== 'animeesAge').sort().map(k => k + '=' + o[k]).join();
      for (let i = 0; i < 1300; i++) {
        if (i === 300) { const c = __tc2.interne.cafards.filter(c => !c.mort)[0]; __tc2.lancerDirect(0, c ? c.x : 0.1, -1, 0.97); }
        await __V.pas(); const I = __tc2.interne;
        l.push(I.toupies.map(num).join('|') + '#' + I.cafards.map(num).join('|'));
      }
      const fin = __tc2.interne;
      return { l, resume: fin.toupies.map(t => (t.rotation / t.rotationMax * 100).toFixed(4) + '%' + (t.tombe ? ' tombée' : '')).join(' ') + ' · gobelins ' + fin.cafards.map(c => c.vie.toFixed(4)).join(' '), tirages: g };
    }, PLANS[plan], graine);
    return { ...res, err };
  } finally { await b.close(); }
}
let ok = true;
for (const plan of plans) for (const gr of graines) {
  const a = await jouer(plan, gr, AVANT), t = await jouer(plan, gr, plan === process.argv[4] ? AVANT : []);
  let i = a.l.findIndex((x, k) => x !== t.l[k]); const memes = i < 0 && a.tirages === t.tirages; ok &&= memes;
  console.log(`${memes ? 'IDENTIQUE' : 'DIFFÉRENT à l’image ' + i} | ${plan} graine ${gr} | ${a.l.length} images | avant : ${a.resume.slice(0, 230)}`, a.err.concat(t.err).slice(0, 2).join(' / '));
  if (!memes && i >= 0) { const x = a.l[i].split(/[,|#]/), y = t.l[i].split(/[,|#]/); console.log('   ', x.map((v, k) => v !== y[k] ? v + ' ≠ ' + y[k] : 0).filter(Boolean).slice(0, 6).join(' ; ')); }
}
srv.close(); process.exit(ok ? 0 : 1);
