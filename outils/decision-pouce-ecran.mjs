// Essai en vraie page du Coup de pouce décidé par les bots (28/12, Développeur) dans un Chrome à part, sans fenêtre : faux site servi depuis ce dossier,
// tout le réseau bloqué, sauvegarde d'essai propre à ce Chrome (jamais celle de Louis). Duels, mêlée à 8 (une vraie, 7 bots), puis l'ancien geste.
// Des sondes sont ajoutées aux fichiers SERVIS (jamais au dépôt) : décisions, gestes reçus par chaque toupie, durée de pouceBots à chaque image.
// Lancement : node outils/decision-pouce-ecran.mjs <dossier de playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const dossier = process.argv[2]; if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const changer = (s, a, b, n) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(`sonde : « ${a} » trouvé ${k} fois au lieu de ${n}`); return s.replaceAll(a, b); };
const SONDES = {
  '/src/decisionPouce.js': s => changer(s, 'export function decisionPouce(', 'export function decisionPouce(o) { const d = decisionVraie(o); (window.__dec ||= []).push(d?.but || null); return d; }\nfunction decisionVraie(', 1),
  '/src/physics.js': s => changer(s, '    t.pouceFait = true;', '    t.pouceFait = true; (window.__gestes ||= []).push(t);', 1),
  '/src/match.js': s => changer(s, '  pouceBots(dt);', '  { const t0 = performance.now(), n0 = window.__dec?.length || 0; pouceBots(dt); (window.__couts ||= []).push([performance.now() - t0, (window.__dec?.length || 0) - n0]); }', 2),
};
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function ouvrir({ mobile = false, avant = false } = {}) {
  const ctx = await nav.newContext({ ...(mobile ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1 });
  await ctx.route('**/*', rt => {
    const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return rt.abort();
    let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    return rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: SONDES[p] ? SONDES[p](fs.readFileSync(f, 'utf8')) : fs.readFileSync(f) });
  });
  const p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|404/.test(m.text())) err.push(m.text()); });
  await p.addInitScript(avant => { if (avant) globalThis.__DECISION_POUCE_AVANT_28_12 = true; localStorage.setItem('tc2-langue', 'fr');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0, collection: {}, equipe: {}, niveauxPieces: {} })); }, avant);
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await p.waitForTimeout(2000);
  return { ctx, p, err };
}
// Toupies contrastées : lourdes et frappeuses contre endurantes, tous les bots à la même habileté
const preparer = (p, { melee, habilete, moi }) => p.evaluate(async ({ melee, habilete, moi }) => {
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, M = await import(new URL(im['./src/match.js'] || './src/match.js', location.origin + '/').href);
  window.__dec = []; window.__gestes = []; window.__couts = []; const P = window.__tc2.partie; window.__tc2.acceleration = 1;
  const LOURD = { poids: 20, lames: 10 }, ENDURANT = { endurance: 20, equilibre: 10 };
  window.__tc2.demarrerTest(3); await new Promise(r => setTimeout(r, 2500)); // laisse Three.js finir de compiler : relancer une manche avant donne une erreur « isReady » (déjà vrai avant ce travail)
  window.__dec = []; window.__gestes = []; window.__couts = [];
  P.joueurs.forEach((j, i) => { j.id = i ? 'b' + i : 'h'; j.niveaux = { ...((moi === 'lourd') === !i || (melee && i % 2) ? LOURD : ENDURANT) }; if (i) j.habilete = habilete; });
  if (melee) { const ids = P.joueurs.map(j => j.id), N = ids.length, angles = ids.map((_, k) => 2 * Math.PI * k / N);
    P.multi = { id: 'h', hote: true, go: true, e: 1, finDuel() {}, pret() {} }; P.ami = null;
    P.melee = { ids, N, e: 1, moiId: 'h', theta: 0, angles, autorite: true, autoriteId: 'h', envoyer() {}, rapporter() {} }; }
  M.commencerManche(); return P.joueurs.length;
}, { melee, habilete, moi });
async function jouer(p, o, max = 14000) {
  const N = await preparer(p, o), t0 = Date.now();
  let l = 0; while (Date.now() - t0 < 15000) { l = await p.evaluate(() => { const P = window.__tc2.partie; if (!P.monLancer) try { window.__tc2.lancerDirect(0.02, 0, -1, 0.9); } catch {} return P.lachees; }); if (l) break; await p.waitForTimeout(200); }
  const t1 = Date.now(); while (Date.now() - t1 < max && !await p.evaluate(() => !!(window.__tc2.partie.resultat || window.__tc2.partie.melee?.fin || (!window.__tc2.partie.melee && window.__gestes.length)))) await p.waitForTimeout(300);
  await p.waitForTimeout(1500); // un second geste se verrait
  return p.evaluate(N => { const G = window.__gestes, C = window.__couts, avec = C.filter(c => c[1]).map(c => c[0]).sort((a, b) => a - b), moy = L => L.length ? +(L.reduce((a, b) => a + b, 0) / L.length).toFixed(3) : 0;
    const compte = b => window.__dec.filter(d => d === b).length;
    return { N, parties: !!window.__tc2.partie.lachees, appels: window.__dec.length, forcer: compte('forcer'), eviter: compte('eviter'), gestes: G.length, doubles: G.length - new Set(G).size, images: C.length, moyenne: moy(C.map(c => c[0])), quandDecide: moy(avec), p95: +(avec[Math.floor(avec.length * 0.95)] || 0).toFixed(2), max: +(avec.at(-1) || 0).toFixed(2), maxDecisionsParImage: Math.max(0, ...C.map(c => c[1])) }; }, N);
}
try {
  let { ctx, p, err } = await ouvrir();
  const D = []; const som = (L, c) => L.reduce((a, x) => a + x[c], 0), vus = L => som(L, 'forcer') && som(L, 'eviter');
  for (let i = 0; i < 6 && !(i > 1 && vus(D)); i++) D.push(await jouer(p, { habilete: 1, moi: i % 2 ? 'endurant' : 'lourd' }));
  ok('duels : les toupies sont parties', D.every(d => d.parties));
  ok('duels : au moins un « forcer » et un « éviter »', som(D, 'forcer') && som(D, 'eviter'), D.map(d => [d.forcer, d.eviter, d.appels]));
  ok('duels : autant de gestes que de décisions, aucun deux fois', !som(D, 'doubles') && som(D, 'gestes') >= som(D, 'forcer') + som(D, 'eviter') && D.every(d => d.forcer + d.eviter <= 1), D.map(d => d.gestes));
  console.log('      coût en duel (ms)', JSON.stringify(D.map(d => ({ moyenne: d.moyenne, quandDecide: d.quandDecide, max: d.max }))));
  const M = []; for (let i = 0; i < 3 && !vus(M); i++) M.push(await jouer(p, { melee: true, habilete: 1, moi: 'lourd' }));
  ok('mêlée : 8 toupies parties', M.every(m => m.parties && m.N === 8));
  ok('mêlée : au moins un « forcer » et un « éviter »', som(M, 'forcer') && som(M, 'eviter')); ok('mêlée : aucun geste deux fois', !som(M, 'doubles') && som(M, 'gestes') > 0);
  console.log('      mêlée PC', JSON.stringify(M)); ok('duels et mêlée : aucune erreur dans la page', !err.length, err.slice(0, 5)); await ctx.close();
  ({ ctx, p, err } = await ouvrir({ mobile: true })); await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const t = await jouer(p, { melee: true, habilete: 1, moi: 'lourd' }); ok('mêlée, Pixel 7 au processeur 4 fois plus lent : parties, aucun double, aucune erreur', t.parties && !t.doubles && !err.length, t); await ctx.close();
  ({ ctx, p, err } = await ouvrir({ avant: true })); const A = []; for (let i = 0; i < 2; i++) A.push(await jouer(p, { habilete: 1, moi: 'lourd' }, 6000));
  ok('interrupteur : ancien geste (des gestes, aucune décision, aucune erreur)', som(A, 'gestes') > 0 && !som(A, 'appels') && !som(A, 'doubles') && !err.length, A.map(a => [a.gestes, a.appels])); await ctx.close();
} catch (e) { ok('plantage', false, e.message.slice(0, 400)); }
await nav.close();
const n = res.filter(x => !x).length; console.log(`${res.length - n} contrôles OK, ${n} échec(s)`); process.exit(n ? 1 : 0);
