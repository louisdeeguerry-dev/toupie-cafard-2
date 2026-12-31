// Fluidité des duels EN LIGNE : deux joueurs (salon privé avec code), images affichées et messages réseau des deux côtés.
// Usage : node outils/mesure-duel-ligne.mjs <local|relais> <pc|tel> <pc|tel> [duels=5] [--sortie=fichier.json] [--racine=dossier]
//   1er format = joueur qui crée le salon, 2e = joueur qui rejoint. tel = 412×839, processeur ralenti ×4, qualité moyenne.
//   local  : ?local (BroadcastChannel, sans réseau, un seul Chrome, deux fenêtres)
//   relais : relais MQTT public du jeu (deux Chrome distincts)
//   31/12 : --pannes = 5 % de pertes par relais et un pic de 600 ms toutes les 8 s, ajoutés à la réception ; --avant=A,B = ancien envoi / ancienne lecture chez
//   ces joueurs (interrupteur) ; --racineB=dossier = une autre version du jeu chez le 2e ; --hote=A ou B = celui qui calcule le duel ;
//   --frein=12 = processeur du « tel » ralenti d'autant (4 par défaut) ; les verdicts des deux côtés sont comparés.
// Aucune requête HTTP ne sort (Supabase et compteur bloqués) ; sauvegarde en mémoire, jamais celle d'un vrai joueur.
import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
const puppeteer = createRequire(process.env.PUPPETEER || 'D:/Outils/Graphismes-Web/')('puppeteer-core');
const args = process.argv.slice(2), opt = n => args.find(a => a.startsWith('--' + n + '='))?.split('=')[1];
const [mode = 'local', fA = 'pc', fB = 'tel', nDuels = '5'] = args.filter(a => !a.startsWith('--'));
const RACINE = resolve(opt('racine') || join(dirname(fileURLToPath(import.meta.url)), '..'));
const RACINE_B = opt('racineB') ? resolve(opt('racineB')) : RACINE, PANNES = args.includes('--pannes'), AVANT = (opt('avant') || '').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const servir = RACINE => createServer(async (q, r) => {
  let f = resolve(join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(RACINE)) { r.writeHead(403); return r.end(); }
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); const d = await readFile(f); r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
});
const serveurs = [servir(RACINE), servir(RACINE_B)]; for (const s of serveurs) await new Promise(f => s.listen(0, '127.0.0.1', f));
const URLS = serveurs.map(s => `http://127.0.0.1:${s.address().port}/${mode === 'local' ? '?local' : ''}`);
const attendre = ms => new Promise(f => setTimeout(f, ms));
const FEU = { base: 'base-gyro', couronne: 'couronne-lames', pointe: 'pointe-diamant', ame: 'ame-flamme', engrenage: 'engrenage-turbo', ressort: 'ressort-catapulte' };
const ids = Object.values(FEU);
const sauve = pseudo => ({ epoque: '2026-11-29a', tutoFait: true, collection: Object.fromEntries(ids.map(i => [i, 60])), niveauxPieces: Object.fromEntries(ids.map(i => [i, 5])), equipe: FEU, parties: 12, victoires: 5, niveau: 9, ecrous: 0, boites: 0, pseudo, bureaux: ['bois'], bureau: 'bois', terrains: ['cuve'], terrain: 'aucun' });

// Exécuté dans la page AVANT le jeu : sauvegarde en mémoire, mouchards réseau, relevé image par image
function mouchard(s, qualite, avant, pannes) {
  if (avant) globalThis.__DUEL_FLUIDE_AVANT_31_12 = true;
  const mem = new Map([['toupie-cafard-2-v1', JSON.stringify(s)], ['tc2-musique', 'non'],
    ['tc2-parametres', JSON.stringify({ qualite, ombres: true, halo: true, secousses: true, effets: 80, musique: 0 })]]);
  Object.defineProperty(window, 'localStorage', { value: { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), clear: () => mem.clear(), key: i => [...mem.keys()][i] ?? null, get length() { return mem.size; } } });
  globalThis.__SANS_COMPTEUR_26_12 = true;
  const M = window.__m = { images: [], envois: [], recus: [], fins: {}, recos: [], relais: null, reco: 0 };
  const E = () => performance.timeOrigin + performance.now();
  const noter = (liste, brut, taille) => { try { const o = typeof brut === 'string' ? JSON.parse(brut) : brut, d = o?.d; if (d?.type === 'etat') liste.push([E(), d.h, d.j, taille || 0]); } catch { /* pas un état */ } };
  const BC = window.BroadcastChannel;
  window.BroadcastChannel = class extends BC {
    constructor(n) { super(n); this.addEventListener('message', e => noter(M.recus, e.data)); }
    postMessage(m) { noter(M.envois, m, m?.d?.type === 'etat' ? JSON.stringify(m).length : 0); super.postMessage(m); }
  };
  let lib;
  Object.defineProperty(window, 'mqtt', { configurable: true, get: () => lib, set: v => {
    lib = { ...v, connect: (url, o) => { const c = v.connect(url, o), pub = c.publish.bind(c), sur = c.on.bind(c); let libre = 0;
      const recevoir = g => (t, b) => { const m = b.toString(); if (/"type":"(etat|choc)"/.test(m) && Math.random() < 0.05) return; const n = E(), x = n % 8000, a = x < 600 ? n - x + 600 : n; libre = Math.max(libre, a); if (libre <= n) { noter(M.recus, m, b.length); g(t, b); } else setTimeout(() => { noter(M.recus, m, b.length); g(t, b); }, libre - n); };
      c.publish = (t, p, ...r) => { noter(M.envois, p, p.length); return pub(t, p, ...r); };
      if (pannes) c.on = (ev, g) => sur(ev, ev === 'message' ? recevoir(g) : g); else sur('message', (t, b) => noter(M.recus, b.toString(), b.length)); c.on('connect', () => { M.relais = url; }); c.on('reconnect', () => { M.reco++; M.recos.push([Math.round(E()), url.slice(6, 20), 'essai']); }); for (const ev of ['connect', 'close', 'offline', 'disconnect', 'error']) sur(ev, x => M.recos.push([Math.round(E()), url.slice(6, 20), ev, String(x?.message || x?.reasonCode || '').slice(0, 60)])); return c; } };
  } });
  let t0 = 0;
  const image = t => {
    requestAnimationFrame(image);
    const T = window.__tc2, p = T?.partie;
    if (!p) return;
    const duel = p.active && p.type === 'duel';
    T.acceleration = duel ? 1 : 6; // les manches de cafards sont accélérées, jamais le duel
    if (duel && p.ami && p.resultat) M.fins[p.manche] = { g: p.resultat.gagne, r: p.ami?.hote ? p.resultat.reste : p.ami?.reste ?? p.resultat.reste, h: p.ami?.hote ? 1 : 0 };
    if (p.active && p.moi) M.vies = p.joueurs.map(j => [j.nom, Math.round(j.vies * 10) / 10]);
    if (duel && (p.phase === 'jeu' || p.phase === 'presentation') && t0) {
      const A = p.ami, L = A?.lecture, tp = [];
      for (const [camp, l] of [['m', p.mesToupies], ['s', p.sesToupies]]) l.forEach((x, i) => { if (x.lancee && x.mesh?.racine?.visible) tp.push([camp + i, +x.mesh.racine.position.x.toFixed(5), +x.mesh.racine.position.z.toFixed(5), x.tombe ? 1 : 0]); });
      M.images.push({ e: E(), dt: t - t0, ph: p.phase === 'jeu' ? 1 : 0, m: p.manche, h: A ? (A.hote ? 1 : 0) : -1, t: tp, fin: p.resultat ? 1 : 0,
        ...(A && !A.hote && L?.dernier ? { cur: L.curseur, dern: L.dernier.h, delai: L.delai, gigue: L.gigue } : {}) });
    }
    t0 = t;
  };
  requestAnimationFrame(image);
  setInterval(() => { // le joueur automatique : augmente, boutique, présentation
    (document.querySelector('.aug-carte') || document.querySelector('#bilan:not(.cache) #pret') || document.querySelector('.vs-pret:not(.fait)'))?.click();
  }, 700);
}

const OPTS = ['--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--host-resolver-rules=MAP *.supabase.co 0.0.0.0'];
const lancer = () => puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, pipe: true, args: OPTS, protocolTimeout: 180000 });

async function page(navigateur, format, pseudo, nouvelleFenetre, i = 0) {
  const p = nouvelleFenetre ? await navigateur.newPage({ type: 'window' }) : await navigateur.newPage(), erreurs = [];
  const tel = format === 'tel';
  await p.setViewport(tel ? { width: 412, height: 839, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true } : { width: 1280, height: 800, deviceScaleFactor: 1 });
  p.on('pageerror', e => erreurs.push(e.message));
  await p.setRequestInterception(true);
  p.on('request', q => { const u = q.url(); if (u.startsWith('http://127.0.0.1') || u.startsWith('data:') || u.startsWith('blob:')) q.continue(); else q.abort(); });
  if (tel) await p.emulateCPUThrottling(+opt('frein') || 4);
  await p.evaluateOnNewDocument(mouchard, sauve(pseudo), tel ? 'moyenne' : 'haute', AVANT.includes('AB'[i]), PANNES);
  p.erreurs = erreurs; p.format = format;
  await p.goto(URLS[i], { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction('window.__tc2', { timeout: 120000 }); await attendre(3000);
  return p;
}
const clic = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const texte = (p, sel) => p.evaluate(s => document.querySelector(s)?.textContent || '', sel);
const duelsFinis = p => p.evaluate(() => new Set(window.__m.images.filter(i => i.fin).map(i => i.m)).size);

const charge = () => { const a = cpus().reduce((s, c) => { const t = c.times; s.i += t.idle; s.t += t.user + t.nice + t.sys + t.idle + t.irq; return s; }, { i: 0, t: 0 }); return a; };
const parties = [], charges = [];
let total = 0, essais = 0;
while (total < +nDuels && essais < 3) {
  essais++;
  const navs = [await lancer()]; if (mode !== 'local') navs.push(await lancer());
  let a, b;
  try {
    a = await page(navs[0], fA, 'Mesure A', false); b = await page(navs[mode === 'local' ? 0 : 1], fB, 'Mesure B', mode === 'local', 1);
    await clic(a, '#creerDefi');
    await a.waitForFunction(() => /^[A-Z0-9]{4,6}$/.test(document.getElementById('codeTexte').textContent.trim()), { timeout: 40000 });
    const code = (await texte(a, '#codeTexte')).trim();
    await b.evaluate(c => { document.getElementById('codeAmi').value = c; document.getElementById('rejoindreDefi').click(); }, code);
    await a.waitForFunction(() => !document.getElementById('lancerDefi').disabled, { timeout: 40000 });
    await a.evaluate(() => { const c = document.getElementById('salonBots'); if (c.checked) { c.checked = false; c.dispatchEvent(new Event('change')); } });
    if (opt('hote')) { // l'hôte d'un duel est le plus petit identifiant (« h » pour le créateur, au hasard pour l'autre) : on recommence jusqu'à avoir le bon
      const j = await a.evaluate(async () => { const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, k = Object.keys(im).find(x => x.endsWith('/multi.js')); const m = await import(new URL(im[k] || '/src/multi.js', location.origin + '/').href); return m.salon.joueurs.find(x => x.id !== 'h')?.id; });
      if (('h' < j) !== (opt('hote') === 'A')) { essais--; for (const n of navs) await n.close(); continue; }
    }
    await attendre(1500); await clic(a, '#lancerDefi');
    const t0 = Date.now(); let avant = charge(), vus = 0, dernierProgres = Date.now();
    while (Date.now() - t0 < 12 * 60000) {
      await attendre(10000);
      const n = Math.min(await duelsFinis(a), await duelsFinis(b)), c = charge();
      charges.push(Math.round(100 * (1 - (c.i - avant.i) / (c.t - avant.t)))); avant = c;
      if (n > vus) { vus = n; dernierProgres = Date.now(); console.log(`  ${mode} ${fA}/${fB} : ${total + n} duel(s)`); }
      const fini = await a.evaluate(() => !window.__tc2.partie.active || window.__tc2.partie.moi?.elimine);
      if (total + n >= +nDuels || fini || Date.now() - dernierProgres > 4 * 60000) break;
    }
  } catch (e) {
    console.log('  erreur :', e.message.slice(0, 200));
    for (const p of [a, b]) if (p) console.log('  état :', await p.evaluate(() => `${document.querySelector('#statutAmi,.statut')?.textContent || ''} | ${window.__tc2?.partie?.phase} ${window.__tc2?.partie?.type}`).catch(() => '?'));
  }
  if (a && b) {
    const d = await Promise.all([a, b].map(async p => ({ format: p.format, erreurs: p.erreurs.slice(0, 5), ...JSON.parse(await p.evaluate(() => JSON.stringify(window.__m))) })));
    const n = new Set(d[0].images.filter(i => i.fin).map(i => i.m)).size;
    total += n; parties.push(d);
    for (const m of Object.keys(d[0].fins)) { const x = d[0].fins[m], y = d[1].fins[m]; if (!y) { console.log('  duel', m, ': fin vue d\'un seul côté'); continue; }
      const ok = (x.g == null ? y.g == null : x.g === !y.g) && Math.abs((x.r || 0) - (y.r || 0)) < 1e-6 && x.h + y.h === 1; console.log(`  duel ${m} : ${ok ? 'même verdict, un seul hôte' : 'DIFFÉRENT ' + JSON.stringify([x, y])}`); }
    for (const x of d) if (x.reco) console.log('  reconnexions', x.format, JSON.stringify(x.recos.map(r => [((r[0] - x.recos[0][0]) / 1000).toFixed(1) + ' s', ...r.slice(1)])));
    console.log('  PV vus par A', JSON.stringify(d[0].vies), '; par B', JSON.stringify(d[1].vies), '; erreurs', JSON.stringify([...d[0].erreurs, ...d[1].erreurs]));
  }
  for (const n of navs) await n.close();
}
serveurs.forEach(s => s.close());
const sortie = opt('sortie') || `mesure-duel-${mode}-${fA}-${fB}.json`;
await writeFile(sortie, JSON.stringify({ mode, fA, fB, charges, parties }));
console.log(`fini : ${total} duel(s) → ${sortie} ; charge PC (%) médiane ${[...charges].sort((x, y) => x - y)[charges.length >> 1]}, max ${Math.max(...charges)}`);
process.exit(0);
