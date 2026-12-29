// Essai du marché noir « à découvrir » (27/12, demande de Louis) dans un Chrome à part, sans fenêtre : faux site servi depuis
// ce dossier, faux Supabase (étal du jour seulement), tout le reste du réseau bloqué. Aucun compte, aucun achat, aucun vrai serveur.
// Vérifie : rien ne fuit avant le clic (ni nom, rareté, couleur, image, prix, type, état, aria), découverte gardée après
// rechargement, remise à zéro au nouvel étal, fiche d'achat seulement au 2e clic (jamais le paiement), clavier, mouvement réduit,
// interrupteur __MARCHE_SANS_DECOUVERTE, pièce déjà achetée montrée découverte ; captures et vidéo dans le dossier de sortie.
// Lancement : node outils/marche-decouverte-test.mjs <dossier de playwright-core> [dossier de sortie]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/marche-decouverte'] = process.argv.slice(2);
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(process.env.MN_RACINE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ktx2': 'application/octet-stream' };
const fin = '2026-12-27T23:00:00.000Z';
const ETAL1 = { jour: '2026-12-27', fin, pieces: [
  { piece: 'ame-araignee', rarete: 'epique', centimes: 160 }, { piece: 'ame-aimant', rarete: 'rare', centimes: 110 },
  { piece: 'ame-carapace', rarete: 'legendaire', centimes: 240 }, { piece: 'base-plume', rarete: 'commune', centimes: 70 }] };
const ETAL2 = { jour: '2026-12-28', fin: '2026-12-28T23:00:00.000Z', pieces: ETAL1.pieces.slice().reverse() };
let ETAL = ETAL1;
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const res = [], appels = [];
const ok = (nom, c, d = '') => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
// deja : faux « déjà achetées aujourd'hui » (comptes.js modifié À LA VOLÉE pour l'essai, jamais sur le disque)
async function ouvrir({ mobile = false, en = false, sans = false, deja = null, calme = false, video = false } = {}) {
  const ctx = await nav.newContext({ ...(mobile ? { viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true } : { viewport: { width: 1000, height: 650 } }),
    deviceScaleFactor: 1, timezoneId: 'Europe/Paris', reducedMotion: calme ? 'reduce' : 'no-preference' });
  await ctx.route('**/*', async rt => {
    const u = new URL(rt.request().url());
    if (u.hostname === 'toupieroyale.fr') { let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
      if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
      let corps = fs.readFileSync(f);
      if (deja && p === '/src/comptes.js') corps = corps.toString().replace('export const connecte = () =>', 'export const connecte = () => !!globalThis.__ESSAI_DEJA ||')
        .replace('export async function achatsDuServeur() {', 'export async function achatsDuServeur() { if (globalThis.__ESSAI_DEJA) return { marcheJour: globalThis.__ESSAI_DEJA };');
      return rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: corps }); }
    if (u.hostname.endsWith('.supabase.co')) { appels.push(u.pathname);
      if (u.pathname === '/rest/v1/rpc/marche_du_jour') return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ETAL) });
      return rt.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"essai"}' }); }
    return rt.abort();
  });
  const p = await ctx.newPage(); const err = []; if (video) await filmer(p); p.on('pageerror', e => err.push(e.message));
  // 29/12 : la fin de la découverte (marcheNoir.js : DUREE + 60 ms) peut être RETENUE : sur un PC lent, le clic « pendant l'animation » arrivait après elle
  await p.addInitScript(() => { const vrai = window.setTimeout; window.__fins = []; window.setTimeout = (f, ms, ...a) => (window.__retenir && ms === 1060 ? (window.__fins.push(f), 0) : vrai(f, ms, ...a)); });
  await p.addInitScript(({ en, sans, deja }) => { if (sans) globalThis.__MARCHE_SANS_DECOUVERTE = true; if (deja) globalThis.__ESSAI_DEJA = deja;
    if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', en ? 'en' : 'fr');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ tutoFait: true, tutoRecompense: true })); }, { en, sans, deja });
  await p.goto('https://toupieroyale.fr/'); await allerBoutique(p);
  return { ctx, p, err };
}
async function allerBoutique(p) {
  await p.waitForFunction(() => document.getElementById('jouer'), null, { timeout: 60000 }); await p.waitForTimeout(1500);
  for (const b of await p.$$('[data-ecran="boutiqueMeta"]')) if (await b.isVisible()) { await b.click(); break; }
  await p.waitForFunction(() => document.querySelectorAll('#marchePieces .mn-piece').length === 4, null, { timeout: 20000 }); await p.waitForTimeout(800);
}
// Ce qu'on peut lire d'une case : HTML, texte, attributs, styles calculés, et l'état donné à l'étal 3D
const lire = p => p.evaluate(async () => {
  const url = performance.getEntriesByType('resource').map(r => r.name).find(n => n.includes('/src/marcheNoir.js'));
  const m = url ? await import(url) : null, { PIECE, RARETES } = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => n.includes('/src/data/pieces.js')));
  return { cases: [...document.querySelectorAll('#marchePieces .mn-piece')].map(b => ({ html: b.outerHTML, texte: b.innerText.trim(), cache: b.classList.contains('mn-cache'),
    bord: getComputedStyle(b).borderTopColor, h: Math.round(b.getBoundingClientRect().height), l: Math.round(b.getBoundingClientRect().width) })),
    etat: m?.etatMarche?.() ?? 'absent', noms: Object.values(PIECE).map(x => x.nom), rar: Object.values(RARETES).flatMap(r => [r.nom, r.couleur]), fiche: !!document.querySelector('.marche-fiche') };
});
const finie = p => p.waitForFunction(() => !document.querySelector('#marchePieces .mn-ouvre'), null, { timeout: 15000 }).catch(() => {}); // découverte terminée
const fuite = (c, l) => { const h = c.html.toLowerCase(); return [...l.noms, ...l.rar].filter(x => x && x.length > 2 && h.includes(String(x).toLowerCase()))
  .concat(['data-piece', '--rar', '<img', '€', 'achet', 'max', 'âme', 'base', 'pointe', 'lame', 'boîte', 'jeton'].filter(x => h.includes(x))); };
const cliquer = (p, i, mobile) => (mobile ? p.tap(`#marchePieces [data-case="${i}"]`) : p.click(`#marchePieces [data-case="${i}"]`));
const voir = p => p.evaluate(() => document.getElementById('carteMarche').scrollIntoView({ block: 'center' }));
// Vidéo : images de l'écran (protocole de Chrome) assemblées par FFmpeg (variable FFMPEG, sinon celui de D:\Outils\Jeux\ffmpeg)
async function filmer(p) { const c = await p.context().newCDPSession(p), im = []; p.film = { c, im };
  c.on('Page.screencastFrame', e => { im.push({ t: e.metadata.timestamp, d: e.data }); c.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 }); }
async function monter(p, nom) { const { c, im } = p.film; await c.send('Page.stopScreencast').catch(() => {}); if (im.length < 2) return ok(nom + ' : vidéo', false, im.length);
  const { execFileSync } = await import('node:child_process'), d = fs.mkdtempSync(path.join(SORTIE, 'images-')), liste = [];
  im.forEach((x, i) => { fs.writeFileSync(path.join(d, i + '.jpg'), Buffer.from(x.d, 'base64')); liste.push(`file '${i}.jpg'`, `duration ${Math.max(0.01, ((im[i + 1]?.t ?? x.t + 0.04) - x.t)).toFixed(3)}`); });
  fs.writeFileSync(path.join(d, 'liste.txt'), liste.join('\n'));
  const ff = process.env.FFMPEG || (() => { const b = 'D:/Outils/Jeux/ffmpeg'; const s = fs.readdirSync(b).find(x => fs.existsSync(path.join(b, x, 'bin/ffmpeg.exe'))); return path.join(b, s, 'bin/ffmpeg.exe'); })();
  execFileSync(ff, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(d, 'liste.txt'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30', '-pix_fmt', 'yuv420p', path.join(SORTIE, nom + '-video.mp4')]);
  fs.rmSync(d, { recursive: true, force: true }); ok(nom + ' : vidéo', true, im.length + ' images'); }
// Plus longue tâche du fil de la page : temps de CALCUL du jeu (indépendant de la charge du PC) et temps au MUR (avec les attentes : processeur occupé, carte graphique)
const tacheMax = async () => { const ev = JSON.parse((await nav.stopTracing()).toString()).traceEvents, fil = new Set(ev.filter(e => e.name === 'thread_name' && e.args.name === 'CrRendererMain').map(e => e.pid + ':' + e.tid));
  const L = ev.filter(e => e.ph === 'X' && /RunTask/.test(e.name) && e.tdur != null && fil.has(e.pid + ':' + e.tid)), max = k => Math.round(Math.max(...L.map(e => e[k])) / 1000); return { taches: L.length, calcul: max('tdur'), mur: max('dur') }; };
const essai = async (nom, f) => { try { await f(); } catch (e) { ok(nom + ' (plantage)', false, e.message.slice(0, 300)); } };

for (const mobile of [false, true]) await essai(mobile ? 'téléphone' : 'PC', async () => {
  const q = mobile ? 'tél' : 'pc'; ETAL = ETAL1; const { ctx, p, err } = await ouvrir({ mobile, en: mobile, video: true });
  let l = await lire(p);
  ok(`${q} : 4 cases cachées`, l.cases.length === 4 && l.cases.every(c => c.cache), l.cases.map(c => c.cache));
  ok(`${q} : rien ne fuit (nom, rareté, couleur, image, prix, type, état)`, l.cases.every(c => !fuite(c, l).length), l.cases.map(c => fuite(c, l)));
  ok(`${q} : « ${mobile ? 'Reveal' : 'Découvrir'} » écrit sur chaque case`, l.cases.every(c => c.texte.replace(/\s+/g, ' ').toLowerCase() === (mobile ? '? reveal' : '? découvrir')), l.cases.map(c => c.texte));
  ok(`${q} : même bordure grise partout`, new Set(l.cases.map(c => c.bord)).size === 1, l.cases.map(c => c.bord));
  ok(`${q} : l'étal 3D ne reçoit rien`, Array.isArray(l.etat) && l.etat.every(x => JSON.stringify(x) === '{"cache":true}'), l.etat);
  ok(`${q} : cibles ≥ 40 px`, l.cases.every(c => c.h >= 40 && c.l >= 40), l.cases.map(c => `${c.l}×${c.h}`));
  await voir(p); await p.waitForTimeout(400); await p.screenshot({ path: `${SORTIE}/${q}-1-cache.png` });
  p.film.im.length = 0; await p.waitForTimeout(700);
  await nav.startTracing(p, { categories: ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  await p.evaluate(() => { window.__retenir = true; });
  await cliquer(p, 2, mobile); await p.waitForTimeout(380); await p.screenshot({ path: `${SORTIE}/${q}-2-pendant.png` });
  l = await lire(p); ok(`${q} : le 1er clic découvre sans ouvrir la fiche`, !l.fiche && !l.cases[2].cache, l.cases[2].texte);
  await cliquer(p, 2, mobile); await p.waitForTimeout(150);
  { const retenue = await p.evaluate(() => window.__fins.length === 1 && !!document.querySelector('#marchePieces .mn-ouvre')); ok(`${q} : un clic pendant l'animation n'ouvre pas la fiche`, retenue && !(await lire(p)).fiche, { animationEnCours: retenue }); }
  await p.evaluate(() => { window.__retenir = false; window.__fins.splice(0).forEach(f => f()); }); await finie(p); await p.waitForTimeout(1100); await p.screenshot({ path: `${SORTIE}/${q}-3-decouvert.png` }); await p.waitForTimeout(500); await monter(p, q);
  { const m = await tacheMax(); ok(`${q} : découverte fluide (plus longue tâche : moins de 200 ms de calcul, carte + étal 3D)`, m.taches > 20 && m.calcul < 200, { 'calcul (ms)': m.calcul, 'au mur, attentes comprises (ms)': m.mur }); } // au mur : pour information, dépend de la charge du PC
  l = await lire(p);
  ok(`${q} : la pièce découverte montre rareté, nom, prix`, l.cases[2].html.includes('data-piece="ame-carapace"') && /(L[ÉE]GEND)/i.test(l.cases[2].texte) && /2,40|2\.40/.test(l.cases[2].texte) && l.cases[2].html.includes('<img'), l.cases[2].texte);
  ok(`${q} : les 3 autres restent cachées`, [0, 1, 3].every(i => l.cases[i].cache && !fuite(l.cases[i], l).length));
  ok(`${q} : l'étal 3D reçoit la seule pièce découverte`, l.etat[2]?.id === 'ame-carapace' && [0, 1, 3].every(i => l.etat[i].cache), l.etat);
  ok(`${q} : même taille cachée / découverte`, l.cases.every(c => c.h === l.cases[2].h), l.cases.map(c => c.h));
  await cliquer(p, 2, mobile); await p.waitForTimeout(600);
  ok(`${q} : le 2e clic ouvre la fiche d'achat, sans paiement`, (await lire(p)).fiche && !appels.some(a => /paiement|achat/.test(a)), appels.filter(a => !a.includes('marche_du_jour')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.reload(); await allerBoutique(p); l = await lire(p);
  ok(`${q} : découverte gardée après rechargement`, !l.cases[2].cache && [0, 1, 3].every(i => l.cases[i].cache), l.cases.map(c => c.cache));
  ETAL = ETAL2; await p.reload(); await allerBoutique(p); l = await lire(p);
  ok(`${q} : nouvel étal (autre jour) : tout redevient caché`, l.cases.every(c => c.cache), l.cases.map(c => c.cache));
  ok(`${q} : aucune erreur de page`, !err.length, err);
  await ctx.close();
});

await essai('clavier', async () => { ETAL = ETAL1; const { ctx, p, err } = await ouvrir();
  await p.focus('#marchePieces [data-case="0"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(1300); await finie(p); let l = await lire(p);
  ok('clavier : Entrée découvre, la case garde le focus', !l.cases[0].cache && !l.fiche && await p.evaluate(() => document.activeElement?.dataset.case === '0'));
  await p.keyboard.press('Enter'); await p.waitForTimeout(500); ok('clavier : 2e Entrée ouvre la fiche', (await lire(p)).fiche);
  ok('clavier : aucune erreur', !err.length, err); await ctx.close(); });

await essai('mouvement réduit', async () => { ETAL = ETAL1; const { ctx, p } = await ouvrir({ calme: true });
  const a = await p.evaluate(() => getComputedStyle(document.querySelector('.mn-cache .mn-sceau')).animationName);
  await p.evaluate(() => { const z = document.getElementById('marchePieces'); new MutationObserver(() => { const o = z.querySelector('.mn-ouvre'), n = performance.now(); if (o) window.__o ||= n; else if (window.__o) window.__f ||= n; }).observe(z, { childList: true, subtree: true }); });
  await cliquer(p, 1); await p.waitForTimeout(450); await finie(p); const l = await lire(p), duree = Math.round(await p.evaluate(() => window.__f - window.__o));
  ok('mouvement réduit : pas de signe de vie, découverte sans voile, prête vite', a === 'none' && !l.cases[1].cache && !l.cases[1].html.includes('mn-ouvre') && duree < 900, { a, duree, h: l.cases[1].html.slice(0, 90) }); await ctx.close(); });

await essai('interrupteur', async () => { ETAL = ETAL1; const { ctx, p } = await ouvrir({ sans: true }); const l = await lire(p);
  ok('__MARCHE_SANS_DECOUVERTE : tout est découvert', l.cases.every(c => !c.cache), l.cases.map(c => c.cache));
  await p.waitForFunction(() => document.querySelectorAll('#marchePieces img.mn-image').length === 4, null, { timeout: 15000 }).catch(() => {});
  // « pièce invisible » (iPhone de Louis) : part de l'image couverte par la pièce, et sa clarté moyenne (0 noir … 255 blanc)
  const v = await p.evaluate(() => Promise.all([...document.querySelectorAll('#marchePieces img.mn-image')].map(async im => { await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { n++; s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; }
    return { couvert: +(n / (d.length / 4)).toFixed(2), clarte: Math.round(s / Math.max(1, n)) }; })));
  ok('vignettes : 4 images, aucune vide', v.length === 4 && v.every(x => x.couvert > 0.05), v);
  // Vidéo de l'iPhone de Louis (images vides jusqu'au toucher) : un nouveau dessin ne recrée pas les cases, pas de filtre CSS sur l'image
  const r = await p.evaluate(async () => {
    const z = document.getElementById('marchePieces'), avant = [...z.querySelectorAll('.mn-piece, img.mn-image')];
    const m = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => n.includes('/src/marcheNoir.js')));
    await m.majMarche(); await new Promise(ok => setTimeout(ok, 300));
    return { gardes: avant.filter(e => z.contains(e)).length, total: avant.length, filtres: [...z.querySelectorAll('img.mn-image')].map(i => getComputedStyle(i).filter) };
  });
  ok('redessin : cases et images gardées (pas recréées), aucun filtre', r.gardes === r.total && r.total === 8 && r.filtres.every(f => f === 'none'), r); await ctx.close(); });

await essai('déjà achetée', async () => { ETAL = ETAL1; const { ctx, p } = await ouvrir({ deja: ['ame-aimant'] }); await p.waitForTimeout(1500); const l = await lire(p);
  ok('pièce déjà achetée aujourd\'hui : découverte, « Achetée »', !l.cases[1].cache && /Achetée/.test(l.cases[1].texte) && [0, 2, 3].every(i => l.cases[i].cache), l.cases.map(c => c.texte)); await ctx.close(); });

await nav.close();
const n = res.filter(Boolean).length; console.log(`\n${n}/${res.length} vérifications réussies`); process.exit(n === res.length ? 0 : 1);
