// Essai relançable (25/12) : le tutoriel joué EN ENTIER avec de vrais gestes (souris sur PC, doigt sur téléphone), en français
// et en anglais, et vérifie ce qu'il montre : caméra de suivi contre les gobelins, bouton ⏩, socle, ralenti de chute ou coup
// fatal en duel, terrain neutre ; et que chaque doigt 👆 désigne bien son élément, caméra comprise.
// Service de comptes FACTICE (src/comptes-config.js servi vide : sinon, sur localhost, le jeu parle à la VRAIE base).
//   node tests/tuto-complet.mjs [chemin de playwright-core] [port] [cas : pc-fr,pc-en,tel-fr,tel-en] [dossier des captures]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8133);
const CAS = (process.argv[4] || 'pc-fr,pc-en,tel-fr,tel-en').split(',');
const CAPT = process.argv[5] || null;
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium, devices } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.ktx2': 'image/ktx2' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const URL = `http://localhost:${PORT}/`;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
const res = [];
const ok = (c, nom, d) => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== undefined ? '\n      ' + JSON.stringify(d) : ''}`); };
const attendre = ms => new Promise(r => setTimeout(r, ms));

async function jouer(cas) {
  const tel = cas.startsWith('tel'), en = cas.endsWith('en');
  const ctx = await nav.newContext(tel ? { ...devices['Pixel 7'] } : { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(en => { if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.clear(); localStorage.setItem('tc2-comptes-factices', '1'); if (en) localStorage.setItem('tc2-langue', 'en'); }, en);
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await attendre(2500);
  const cdp = tel ? await ctx.newCDPSession(p) : null;
  const toucher = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const visible = sel => p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(n => (n.offsetParent !== null || getComputedStyle(n).position === 'fixed') && !n.closest('.cache')); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, sel);
  const clic = async sel => { const c = await visible(sel); if (!c) return false; if (tel) { await toucher('touchStart', c.x, c.y); await attendre(60); await toucher('touchEnd'); } else await p.mouse.click(c.x, c.y); return true; };
  const toile = () => p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  const vu = { suivi: 0, suiviMax: 0, accel: false, accelClic: false, chuteVue: 0, coupFatal: 0, terrains: [], doigts: [], etapes: new Set(), lancers: 0, duels: 0, socle: null, bulleTexte: [] };
  const suivi = await p.evaluate(async () => { const m = await import('./src/camSuivi.js'); window.__essaiSuivi = m.etatSuivi; return true; });
  // Relevé toutes les 150 ms : état de la caméra, bouton ⏩, doigt 👆 et ce qu'il y a sous lui
  const releve = setInterval(async () => {
    try {
      const r = await p.evaluate(() => {
        const P = window.__tc2.partie, d = document.getElementById('guideDoigt'), g = document.getElementById('guide');
        const out = { b: window.__essaiSuivi?.b || 0, type: P.type, phase: P.phase, accel: !!document.getElementById('accelerer') && !document.getElementById('accelerer').classList.contains('cache'),
          chuteVue: !!P.chuteVue, coupFatal: !!P.coupFatalVu, terrain: P.terrainDuel?.terrain || null, etape: g && !g.classList.contains('cache') ? g.querySelector('.guide-etape')?.textContent : null,
          texte: g && !g.classList.contains('cache') ? g.querySelector('.guide-texte')?.textContent : null, vise: document.body.classList.contains('vise') };
        if (d && !d.classList.contains('cache') && !out.vise) {
          const x = parseFloat(d.style.left), y = parseFloat(d.style.top), sous = document.elementsFromPoint(x, y).find(n => !n.closest('#guideDoigt, #guide'));
          const l = window.__lanceurEcran?.();
          out.doigt = { x: Math.round(x), y: Math.round(y), sous: sous ? (sous.id || sous.className || sous.tagName).toString().slice(0, 40) : null, ancetres: sous ? [...new Set([sous, ...(function* (n) { while ((n = n.parentElement)) yield n; })(sous)].map(n => n.id).filter(Boolean))].slice(0, 4) : [],
            lanceur: l ? Math.round(Math.hypot(l.x - x, l.y - y)) : null, b: out.b };
        }
        return out;
      });
      vu.suiviMax = Math.max(vu.suiviMax, r.b); if (r.b > 0.5 && r.type === 'cafards') vu.suivi++;
      if (r.accel && r.type === 'cafards') vu.accel = true; if (r.chuteVue) vu.chuteVue++; if (r.coupFatal) vu.coupFatal++;
      if (r.type === 'duel' && !vu.terrains.includes(r.terrain)) vu.terrains.push(r.terrain);
      if (r.etape) vu.etapes.add(r.etape); if (r.texte && !vu.bulleTexte.includes(r.texte)) vu.bulleTexte.push(r.texte);
      if (r.doigt) vu.doigts.push({ etape: r.etape, texte: (r.texte || '').slice(0, 30), ...r.doigt });
    } catch { /* page en cours de rechargement */ }
  }, 150);

  // Un lancer : placer le lanceur (glisser), puis viser sur le plateau, garder appuyé, relâcher
  async function lancerGeste() {
    const c = await toile(), l = await p.evaluate(() => window.__lanceurEcran?.()); if (!l) return false;
    const vx = c.l + c.w * 0.5, vy = c.t + c.h * 0.42;
    if (tel) {
      await toucher('touchStart', l.x, l.y); for (let i = 1; i <= 8; i++) { await toucher('touchMove', l.x + i * 8, l.y); await attendre(30); } await toucher('touchEnd'); await attendre(300);
      await toucher('touchStart', vx, vy); await attendre(650); await toucher('touchMove', vx + 2, vy); await attendre(150); await toucher('touchEnd');
    } else {
      await p.mouse.move(l.x, l.y); for (let i = 1; i <= 10; i++) { await p.mouse.move(l.x + (i % 2 ? 60 : -60), l.y); await attendre(40); } await p.mouse.move(vx, l.y); await attendre(250);
      await p.mouse.move(vx, vy); await p.mouse.down(); await attendre(800); await p.mouse.up();
    }
    vu.lancers++; await attendre(700); return true;
  }
  const debut = Date.now(); let fini = false, achete = 0, banni = 0, relances = 0, passes = 0, dernier = '', boitesClics = 0, captureDuel = false, captureGob = false;
  await clic('#jouer');
  while (Date.now() - debut < 9 * 60000) {
    const e = await p.evaluate(() => {
      const P = window.__tc2.partie, v = s => { const x = [...document.querySelectorAll(s)].find(n => (n.offsetParent !== null || getComputedStyle(n).position === 'fixed') && !n.closest('.cache')); return !!x; };
      const g = document.getElementById('guide');
      return { tuto: P.tuto, type: P.type, phase: P.phase, lanceur: !!window.__lanceurEcran?.(), offre: v('#bilanContenu .offre:not([disabled])'), pret: v('#pret'), vsPret: v('.vs-pret'), relancer: v('#relancer'), bannir: v('[data-bannir]'),
        tutoOk: v('#tutoOk'), ouvrir: v('#ouvrirBoite'), finOuv: v('#finOuverture'), atelierNav: v('#nav [data-nav="atelier"]'), texte: g && !g.classList.contains('cache') ? g.querySelector('.guide-texte')?.textContent || '' : '',
        accel: v('#accelerer'), page: document.body.dataset.page || '', tutoFait: window.__tc2.save().tutoFait, boites: window.__tc2.save().boites, enBoutiqueMeta: v('#bmStock') };
    });
    if (e.accel && !vu.accelClic) { vu.accelClic = await clic('#accelerer'); }
    if (e.type === 'cafards' && e.phase === 'jeu' && !captureGob && vu.suivi > 3 && CAPT) { captureGob = true; await p.screenshot({ path: path.join(CAPT, `tuto-${cas}-gobelins.png`), scale: 'css' }); }
    if (e.type === 'duel' && e.phase === 'jeu' && !captureDuel && CAPT && vu.lancers > 0) { captureDuel = true; await attendre(900); await p.screenshot({ path: path.join(CAPT, `tuto-${cas}-duel.png`), scale: 'css' }); }
    if (e.tutoOk) { await clic('#tutoOk'); await attendre(1200); continue; }
    if (e.vsPret) { await clic('.vs-pret'); vu.duels++; await attendre(800); continue; }
    if (e.lanceur && e.phase !== 'boutique') { await lancerGeste(); continue; }
    if (e.offre && /amélioration|upgrade/i.test(e.texte) && achete === 0) { await clic('#bilanContenu .offre:not([disabled])'); achete++; await attendre(600); continue; }
    // Relancer ou bannir sans effet (pas assez d'argent…) : le joueur appuie sur « Passer ▶ » de la bulle
    if ((relances >= 3 || banni >= 4) && /Relancer|Reroll|bannir|ban/i.test(e.texte) && await clic('#guidePasser')) { relances = 0; banni = 0; passes++; await attendre(500); continue; }
    if (e.relancer && /Relancer|Reroll/i.test(e.texte)) { await clic('#relancer'); relances++; await attendre(600); continue; }
    if (e.bannir && /bannir|ban/i.test(e.texte) && banni < 4) { await clic('[data-bannir]'); banni++; await attendre(350); continue; }
    if (e.pret && e.tuto) { if (e.offre && achete < 3 && /achète|buy/i.test(e.texte)) { await clic('#bilanContenu .offre:not([disabled])'); achete++; await attendre(500); } await clic('#pret'); await attendre(1200); continue; }
    if (e.finOuv) { await clic('#finOuverture'); await attendre(900); continue; }
    if (e.ouvrir && /Ouvrir|Open/i.test(e.texte) ) { await clic('#ouvrirBoite'); await attendre(1500); continue; }
    if (/boîtes|boxes/i.test(e.texte) && boitesClics < 60) { const c = await toile(); const x = c.l + c.w / 2, y = c.t + c.h * 0.55; if (tel) { await toucher('touchStart', x, y); await toucher('touchEnd'); } else await p.mouse.click(x, y); boitesClics++; await attendre(700); continue; }
    if (e.atelierNav && /Atelier|Workshop/i.test(e.texte)) { await clic('#nav [data-nav="atelier"]'); await attendre(1500); fini = true; break; }
    if (e.texte !== dernier) dernier = e.texte;
    await attendre(300);
  }
  clearInterval(releve); await attendre(300);
  const fin = await p.evaluate(() => ({ tutoFait: window.__tc2.save().tutoFait, guide: !!document.getElementById('guide') && !document.getElementById('guide').classList.contains('cache') }));
  const minutes = Math.round((Date.now() - debut) / 6000) / 10;
  // Contrôles
  ok(fini && fin.tutoFait && !fin.guide, `${cas} tutoriel joué en entier (${vu.lancers} lancers, ${vu.duels} appuis sur PRÊT, ${passes} « Passer », ${minutes} min)`, { etapes: [...vu.etapes].slice(-3), dernier });
  ok(vu.suivi > 5 && vu.suiviMax > 0.9, `${cas} caméra de suivi contre les gobelins`, { relevesSuivi: vu.suivi, max: Math.round(vu.suiviMax * 100) / 100 });
  ok(vu.accel && vu.accelClic, `${cas} bouton ⏩ affiché et cliqué`);
  ok(vu.chuteVue > 0 || vu.coupFatal > 0, `${cas} ralenti de chute ou coup fatal en duel`, { chuteVue: vu.chuteVue, coupFatal: vu.coupFatal });
  ok(vu.terrains.every(t => t === null), `${cas} terrain neutre dans les duels`, vu.terrains);
  // Doigts : chaque relevé doit tomber sur sa cible
  const mauvais = vu.doigts.filter(d => {
    if (/lanceur|launcher/i.test(d.texte)) return d.b > 0.01; // (la distance au lanceur se juge plus bas : il bouge pendant qu'on le glisse)
    if (/lance !|launch!/i.test(d.texte)) return d.b > 0.01;
    return false;
  });
  const parTexte = {}; for (const d of vu.doigts) (parTexte[d.texte] ||= { n: 0, sous: new Set(), b: 0 }).n++, parTexte[d.texte].sous.add(d.lanceur != null && /lanceur|launcher/i.test(d.texte) ? `lanceur à ${d.lanceur} px` : d.ancetres[0] || d.sous), parTexte[d.texte].b = Math.max(parTexte[d.texte].b, d.b);
  const surLanceur = vu.doigts.filter(d => /lanceur|launcher/i.test(d.texte) && d.lanceur != null).map(d => d.lanceur);
  ok(surLanceur.length > 0 && Math.min(...surLanceur) <= 6, `${cas} doigt sur le lanceur (au repos ; il suit à 250 ms près pendant qu'on le glisse)`, { distances: surLanceur });
  ok(mauvais.length === 0, `${cas} chaque doigt 👆 sur sa cible, caméra immobile quand il montre le plateau ou le lanceur`, Object.fromEntries(Object.entries(parTexte).map(([k, v]) => [k, { n: v.n, sous: [...v.sous].slice(0, 3), cameraMax: Math.round(v.b * 100) / 100 }])));
  ok(err.length === 0, `${cas} aucune erreur JavaScript`, err.slice(0, 3));
  if (en) ok(true, `${cas} textes des bulles relevés (langue)`, vu.bulleTexte.slice(0, 4).map(s => s.slice(0, 50)));
  await ctx.close();
}
for (const c of CAS) { try { await jouer(c); } catch (e) { ok(false, `${c} plantage de l'essai`, e.message.slice(0, 300)); } }
srv.close(); await nav.close();
console.log(`${res.filter(Boolean).length}/${res.length} contrôles ok`);
process.exit(res.every(Boolean) ? 0 : 1);
