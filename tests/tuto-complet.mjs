// Essai relançable (25/12) : le tutoriel joué EN ENTIER avec de vrais gestes (souris sur PC, doigt sur téléphone), en français
// et en anglais, et vérifie ce qu'il montre : caméra de suivi contre les gobelins, bouton ⏩, socle, ralenti de chute ou coup
// fatal en duel, terrain neutre ; et que chaque doigt 👆 désigne bien son élément, caméra comprise.
// Service de comptes FACTICE (src/comptes-config.js servi vide : sinon, sur localhost, le jeu parle à la VRAIE base).
//   node tests/tuto-complet.mjs [chemin de playwright-core] [port] [cas : pc-fr,pc-en,tel-fr,tel-en,pc-fr-sobre,pc-fr-deux] [dossier des captures]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8133);
const CAS = (process.argv[4] || 'pc-fr,pc-en,tel-fr,tel-en,pc-fr-sobre,pc-fr-deux').split(',');
const CAPT = process.argv[5] || null;
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium, devices } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.ktx2': 'image/ktx2' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  if (u === '/faux-notifications') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('{"cle":"BOr0Yl1Hh6m0mWQyq1aNcr2Fh2lGmLqMXuwvB6K6pXwB2GZ6pIa5MZTnsVbJ3rq0Bn5zAk8n2dT4b6Gc7M1o6Ak"}'); } // cas -notif : fausse fonction serveur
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
  // cas : pc|tel - fr|en [-sobre : ancien tutoriel __TUTO_SOBRE_AVANT] [-deux : ancien déroulé à 2 duels, __TUTO_DEUX_COMBATS (avant le 27/12)] [-perdu | -nul : duel forcé perdu ou nul]
  // [-refait : tutoriel déjà fait et récompense reçue, refait depuis les Réglages] [-recharge : page rechargée sur l'écran de fin (tutoDuel1 posé)] ; étape « Relancer » : pc-en sans argent (mis à 0), tel-fr bulle fermée
  // d'un toucher puis « Prêt » (argent assez), tel-en bulle fermée d'un toucher ET sans argent
  const tel = cas.startsWith('tel'), en = cas.includes('-en'), sobre = cas.includes('sobre'), deux = cas.includes('deux'), perdu = cas.includes('perdu'), nul = cas.includes('nul'), refait = cas.includes('refait'), recharge = cas.includes('recharge'), pauvre = cas === 'pc-en' || cas === 'tel-en', ferme = cas === 'tel-fr' || cas === 'tel-en';
  const ctx = await nav.newContext(tel ? { ...devices['Pixel 7'] } : { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  if (sobre) await p.addInitScript(() => { globalThis.__TUTO_SOBRE_AVANT = true; });
  const notif = cas.includes('notif'); // 29/12 : [-notif] : la question des notifications ne vient qu'après les boîtes, au retour à l'accueil
  if (notif) await p.addInitScript(a => { globalThis.__NOTIF_ADRESSE = a; }, URL + 'faux-notifications');
  if (deux) await p.addInitScript(() => { globalThis.__TUTO_DEUX_COMBATS = true; });
  await p.addInitScript(en => { if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.clear(); localStorage.setItem('tc2-comptes-factices', '1'); if (en) localStorage.setItem('tc2-langue', 'en'); }, en);
  const cadeau = cas.includes('cadeau'); // 27/12 : [-cadeau] : page ouverte par le lien cadeau (?cadeau=insta) : le tutoriel doit se dérouler pareil, la boîte en plus
  if (cadeau) await p.addInitScript(() => { addEventListener('DOMContentLoaded', () => { window.__bandeaux = []; let avant = false; const txt = e => [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join(''); new MutationObserver(() => { const b = document.getElementById('succesAnnonce'); if (!b) return; const texte = txt(b), c = /Cadeau Instagram|Instagram gift/.test(texte); if (c && !avant) window.__bandeaux.push({ texte, tutoFait: !!window.__tc2?.save?.()?.tutoFait }); else if (c) window.__bandeaux[window.__bandeaux.length - 1].texte = texte; avant = c; }).observe(document.body, { childList: true, subtree: true, characterData: true }); }); });
  await p.goto(URL + (cadeau ? '?cadeau=insta' : '')); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await attendre(2500);
  const cadeauDebut = cadeau ? await p.evaluate(() => ({ boites: window.__tc2.save().boites, cadeaux: window.__tc2.save().cadeaux, adresse: location.search })) : null;
  const cdp = tel ? await ctx.newCDPSession(p) : null;
  const toucher = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const visible = sel => p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(n => (n.offsetParent !== null || getComputedStyle(n).position === 'fixed') && !n.closest('.cache')); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, sel);
  const clic = async sel => { const c = await visible(sel); if (!c) return false; if (tel) { await toucher('touchStart', c.x, c.y); await attendre(60); await toucher('touchEnd'); } else await p.mouse.click(c.x, c.y); return true; };
  const toile = () => p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  const vu = { lancersGob: 0, manches: new Set(), nbDuelsMax: 0, finTexte: null, finDuel: null, seg: 0, segApres: 0, duelToupies: 0, offresPouvoir: null, augChoisie: null, botsAug: null, relanceSeule: null, bulleFermee: false, suivi: 0, suiviMax: 0, accel: false, accelClic: false, chuteVue: 0, coupFatal: 0, terrains: [], doigts: [], etapes: new Set(), lancers: 0, duels: 0, socle: null, bulleTexte: [] };
  const suivi = await p.evaluate(async () => { const m = await import('./src/camSuivi.js'); window.__essaiSuivi = m.etatSuivi; return true; });
  // Relevé toutes les 150 ms : état de la caméra, bouton ⏩, doigt 👆 et ce qu'il y a sous lui
  const releve = setInterval(async () => {
    try {
      const r = await p.evaluate(() => {
        const P = window.__tc2.partie, d = document.getElementById('guideDoigt'), g = document.getElementById('guide');
        const out = { notif: !!document.getElementById('notifFenetre'), b: window.__essaiSuivi?.b || 0, type: P.type, phase: P.phase, accel: !!document.getElementById('accelerer') && !document.getElementById('accelerer').classList.contains('cache'),
          chuteVue: !!P.chuteVue, coupFatal: !!P.coupFatalVu, terrain: P.terrainDuel?.terrain || null, etape: g && !g.classList.contains('cache') ? g.querySelector('.guide-etape')?.textContent : null,
          texte: g && !g.classList.contains('cache') ? g.querySelector('.guide-texte')?.textContent : null, vise: document.body.classList.contains('vise') };
        // lignes de laser posées (t.laserDe change à chaque ligne, physics.js) et toupies lancées en duel (Jumelle)
        const mt = P.mesToupies || []; window.__essaiLaser ||= new WeakMap(); out.seg = 0;
        for (const t of mt) { const v = window.__essaiLaser.get(t); if (v && v !== t.laserDe) out.seg++; window.__essaiLaser.set(t, t.laserDe); }
        out.nbDuels = P.nbDuels || 0; out.manche = P.manche; out.res = P.type === 'duel' && P.resultat ? String(P.resultat.gagne) : null; out.duelToupies = P.type === 'duel' ? mt.filter(t => t.lancee).length : 0;
        if (d && !d.classList.contains('cache') && !out.vise) {
          const x = parseFloat(d.style.left), y = parseFloat(d.style.top), sous = document.elementsFromPoint(x, y).find(n => !n.closest('#guideDoigt, #guide'));
          const l = window.__lanceurEcran?.();
          out.doigt = { x: Math.round(x), y: Math.round(y), sous: sous ? (sous.id || sous.className || sous.tagName).toString().slice(0, 40) : null, ancetres: sous ? [...new Set([sous, ...(function* (n) { while ((n = n.parentElement)) yield n; })(sous)].map(n => n.id).filter(Boolean))].slice(0, 4) : [],
            lanceur: l ? Math.round(Math.hypot(l.x - x, l.y - y)) : null, b: out.b };
        }
        return out;
      });
      if (r.notif) vu.notif = true; if (r.type === 'cafards') vu.manches.add(r.manche); if (r.res) vu.resultat = r.res; vu.nbDuelsMax = Math.max(vu.nbDuelsMax, r.nbDuels);
      vu.seg += r.seg; if (r.type === 'duel' && r.nbDuels === 2) vu.segDuel2 = (vu.segDuel2 || 0) + r.seg; if (r.nbDuels >= 1 && !(r.type === 'duel' && r.nbDuels === 1)) vu.segApres += r.seg; if (r.nbDuels === 2) vu.duelToupies = Math.max(vu.duelToupies, r.duelToupies);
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
    vu.lancers++; if (await p.evaluate(() => window.__tc2.partie.type) === 'cafards') vu.lancersGob++; await attendre(700); return true;
  }
  const debut = Date.now(); let fini = false, achete = 0, banni = 0, relances = 0, passes = 0, dernier = '', boitesClics = 0, captureDuel = false, captureGob = false;
  if (refait) { await p.evaluate(() => { const s = window.__tc2.save(); Object.assign(s, { tutoFait: true, tutoDuel1: true, tutoRecompense: true, boites: 0 }); document.getElementById('refaireTuto').click(); }); await attendre(1500); }
  else await clic('#jouer');
  while (Date.now() - debut < 9 * 60000) {
    const e = await p.evaluate(() => {
      const P = window.__tc2.partie, v = s => { const x = [...document.querySelectorAll(s)].find(n => (n.offsetParent !== null || getComputedStyle(n).position === 'fixed') && !n.closest('.cache')); return !!x; };
      const g = document.getElementById('guide');
      return { tuto: P.tuto, type: P.type, phase: P.phase, lanceur: !!window.__lanceurEcran?.(), offre: v('#bilanContenu .offre:not([disabled])'), pret: v('#pret'), vsPret: v('.vs-pret'), relancer: v('#relancer'), bannir: v('[data-bannir]'),
        tutoOk: v('#tutoOk'), ouvrir: v('#ouvrirBoite'), finOuv: v('#finOuverture'), atelierNav: v('#nav [data-nav="atelier"]'), texte: g && !g.classList.contains('cache') ? g.querySelector('.guide-texte')?.textContent || '' : '',
        aug: v('.aug-carte'), pouvoirEnVente: [...document.querySelectorAll('#bilanContenu .offre')].filter(o => ['laser', 'feu', 'arc', 'toile', 'tornade'].includes(o.dataset.a)).map(o => ({ id: o.dataset.a, r: o.dataset.r, payable: !o.disabled })), argent: P.argent,
        accel: v('#accelerer'), page: document.body.dataset.page || '', tutoFait: window.__tc2.save().tutoFait, boites: window.__tc2.save().boites, enBoutiqueMeta: v('#bmStock') };
    });
    // 28/12 : pause du Coup de pouce au 1er lancer : vrai geste (sauf tel-en : « Continuer », après 8 s)
    if (await p.evaluate(() => !!document.getElementById('pausePouce'))) {
      if (cas === 'tel-en') { if (await clic('#pausePouce button')) vu.pause = 'continuer'; }
      else { const c = await toile(), x = c.l + c.w * 0.4, y = c.t + c.h * 0.6; await attendre(1200);
        if (tel) { await toucher('touchStart', x, y); for (let i = 1; i <= 6; i++) { await toucher('touchMove', x + i * 14, y - i * 6); await attendre(25); } await toucher('touchEnd'); }
        else { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 90, y - 40, { steps: 6 }); await p.mouse.up(); }
        await attendre(300); if (await p.waitForFunction(() => !document.getElementById('pausePouce'), null, { timeout: 5000 }).then(() => true, () => false)) vu.pause = 'geste'; } // PC lent : la pause se retire à l'image suivante
      vu.pauses = (vu.pauses || 0) + (vu.pause ? 1 : 0); await attendre(300); continue; }
    if (e.accel && !vu.accelClic) { vu.accelClic = await clic('#accelerer'); }
    if (e.type === 'cafards' && e.phase === 'jeu' && !captureGob && vu.suivi > 3 && CAPT) { captureGob = true; await p.screenshot({ path: path.join(CAPT, `tuto-${cas}-gobelins.png`), scale: 'css' }); }
    if (e.type === 'duel' && e.phase === 'jeu' && !captureDuel && CAPT && vu.lancers > 0) { captureDuel = true; await attendre(900); await p.screenshot({ path: path.join(CAPT, `tuto-${cas}-duel.png`), scale: 'css' }); }
    if (e.tutoOk) { if (vu.finTexte == null) { await attendre(500); vu.finTexte = await p.evaluate(() => document.getElementById('tutoFin')?.innerText || ''); vu.finDuel = vu.nbDuelsMax;
        vu.finApres = Math.round((Date.now() - debut) / 1000); if (CAPT) await p.screenshot({ path: path.join(CAPT, `tuto-${cas}-fin.png`), scale: 'css' }); }
      if (recharge) { vu.avantRecharge = await p.evaluate(() => { const s = window.__tc2.save(); return { tutoDuel1: s.tutoDuel1, tutoFait: s.tutoFait, boites: s.boites }; });
        const lire = () => p.evaluate(() => { const s = window.__tc2.save(); return { tutoFait: s.tutoFait, recompense: s.tutoRecompense, boites: s.boites, guide: !!document.querySelector('#guide:not(.cache)'), tuto: !!window.__tc2.partie.tuto && window.__tc2.partie.active }; });
        await p.reload(); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await attendre(2000); vu.recharge1 = await lire();
        await p.reload(); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await attendre(2000); vu.recharge2 = await lire(); fini = true; break; }
      await clic('#tutoOk'); if (refait) { await attendre(1500); fini = true; break; } await attendre(1200); continue; }
    if (e.aug) { vu.augOffres = await p.evaluate(() => window.__tc2.partie.offreAug?.offres); await clic('.aug-carte[data-aug="jumelle"]'); await attendre(800);
      vu.augChoisie = await p.evaluate(() => ({ moi: window.__tc2.partie.moi.aug.ids, bots: window.__tc2.partie.joueurs.filter(j => j.bot).map(j => j.aug.ids.length) })); continue; }
    if (e.pret && /pouvoir|power/i.test(e.texte)) { vu.offresPouvoir = { offres: e.pouvoirEnVente, argent: e.argent };
      vu.pouvoirAchete = await clic('#bilanContenu .offre[data-tuto="pouvoir"]:not([disabled])') && await p.evaluate(() => window.__tc2.partie.pouvoirTuto); await attendre(600); await clic('#pret'); await attendre(1200); continue; }
    if (ferme && !vu.bulleFermee && /Relancer|Reroll/i.test(e.texte)) { await clic('#guide'); vu.bulleFermee = true; await attendre(500);
      if (pauvre) { await p.evaluate(() => { window.__tc2.partie.argent = 0; }); await attendre(900); vu.relanceSeule = await p.evaluate(() => /bannir|ban/i.test(document.querySelector('#guide .guide-texte')?.textContent || '')); }
      continue; }
    // assez d'argent pour relancer quand on ferme la bulle sans payer (tel-fr) : le cas « elle passe toute seule » ne doit pas cacher celui-ci
    if (ferme && !pauvre && e.offre && /amélioration|upgrade/i.test(e.texte)) await p.evaluate(() => { window.__tc2.partie.argent += 40; });
    if (pauvre && vu.relanceSeule === null && /Relancer|Reroll/i.test(e.texte)) { await p.evaluate(() => { window.__tc2.partie.argent = 0; }); await attendre(900);
      const t = await p.evaluate(() => ({ t: document.querySelector('#guide .guide-texte')?.textContent || '', imp: window.__relanceImpossible?.(), a: window.__tc2.partie.argent })); vu.relanceInfo = t; vu.relanceSeule = !/Relancer|Reroll/i.test(t.t); continue; }
    // duel forcé perdu (ma toupie s'arrête) ou nul (les deux en même temps), une fois les deux toupies lancées
    if ((perdu || nul) && !vu.force && e.type === 'duel' && e.phase === 'jeu') vu.force = await p.evaluate(nul => { const P = window.__tc2.partie; if (P.resultat || !P.mesToupies?.some(t => t.lancee) || !P.sesToupies?.some(t => t.lancee)) return false;
      for (const t of [...P.mesToupies, ...(nul ? P.sesToupies : [])]) t.rotation = 0; return true; }, nul);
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
  const fin = await p.evaluate(() => ({ boites: window.__tc2.save().boites, partieOuverte: !!window.__tc2.partie.active, tutoPartie: !!window.__tc2.partie.tuto, reprise: localStorage.getItem('tc2-reprise'), tutoFait: window.__tc2.save().tutoFait, guide: !!document.getElementById('guide') && !document.getElementById('guide').classList.contains('cache') }));
  const minutes = Math.round((Date.now() - debut) / 6000) / 10;
  // Contrôles
  if (notif) { await attendre(2500); const avant = vu.notif || await p.evaluate(() => !!document.getElementById('notifFenetre')); await p.evaluate(() => window.__tc2.allerA('menu')); await attendre(4000);
    const apres = await p.evaluate(() => document.getElementById('notifFenetre')?.innerText || null); ok(!avant && !!apres, `${cas} notifications : rien pendant le tutoriel ni les boîtes, question au retour à l'accueil`, { avant, apres, boites: fin.boites }); }
  ok(fini && fin.tutoFait && !fin.guide, `${cas} tutoriel joué en entier (${vu.lancers} lancers, ${vu.duels} appuis sur PRÊT, ${passes} « Passer », ${minutes} min)`, { etapes: [...vu.etapes].slice(-3), dernier });
  if (!deux) ok(!fin.partieOuverte && fin.reprise == null, `${cas} partie du tutoriel fermée : rien à reprendre`, { partieOuverte: fin.partieOuverte, tuto: fin.tutoPartie, reprise: fin.reprise });
  if (refait) ok(fin.boites === 0 && /déjà été reçue|already been received/.test(vu.finTexte || ''), `${cas} tutoriel refait : récompense pas redonnée`, { boites: fin.boites, texte: vu.finTexte });
  ok(vu.pauses === 1, `${cas} pause du Coup de pouce : une seule fois, finie par « ${vu.pause} »`, vu.pauses);
  if (cadeau) { await attendre(3000); const c = await p.evaluate(() => ({ bandeaux: window.__bandeaux || [], cadeaux: window.__tc2.save().cadeaux, attente: window.__tc2.save().cadeauxAAnnoncer, boites: window.__tc2.save().boites }));
    const msg = c.bandeaux.filter(b => /Cadeau Instagram|Instagram gift/.test(b.texte));
    ok(cadeauDebut.boites === 2 && cadeauDebut.cadeaux?.join() === 'insta' && cadeauDebut.adresse === '', `${cas} lien cadeau : boîte enregistrée dès l'arrivée (1 + 1), adresse nettoyée`, cadeauDebut);
    ok(msg.length >= 1 && msg.every(b => b.tutoFait) && msg.length === 1 && msg[0].texte.startsWith('🎁') && !c.attente && c.cadeaux?.join() === 'insta', `${cas} message du cadeau seulement après le tutoriel, une fois`, { messages: msg, attente: c.attente });
    ok(fin.boites === c.boites, `${cas} boîtes restantes après le tutoriel (il ouvre celles qu'il montre) : ${fin.boites}, sauvegarde à jour`, { fin: fin.boites }); }
  if (recharge) ok(vu.avantRecharge?.tutoDuel1 && vu.recharge1?.tutoFait && vu.recharge1.boites === vu.avantRecharge.boites && vu.recharge2?.boites === vu.avantRecharge.boites && !vu.recharge1.guide && !vu.recharge1.tuto,
    `${cas} page rechargée sur l'écran de fin : tutoriel fait, 3 paquets une seule fois`, { avant: vu.avantRecharge, recharge1: vu.recharge1, recharge2: vu.recharge2 });
  ok(vu.suivi > 5 && vu.suiviMax > 0.9, `${cas} caméra de suivi contre les gobelins`, { relevesSuivi: vu.suivi, max: Math.round(vu.suiviMax * 100) / 100 });
  if (sobre) ok(!vu.accel && !vu.chuteVue && !vu.coupFatal, `${cas} ancien tutoriel : ni ⏩, ni ralenti de chute, ni coup fatal`, { chuteVue: vu.chuteVue, coupFatal: vu.coupFatal });
  else {
  ok(vu.accel && vu.accelClic, `${cas} bouton ⏩ affiché et cliqué`);
  ok(vu.chuteVue > 0 || vu.coupFatal > 0, `${cas} ralenti de chute ou coup fatal en duel`, { chuteVue: vu.chuteVue, coupFatal: vu.coupFatal });
  ok(vu.terrains.every(t => t === null), `${cas} terrain neutre dans les duels`, vu.terrains);
  }
  // 27/12 (Louis) : UN seul duel, puis l'écran de fin « Tu es prêt à jouer ! » ; ni boutique d'après-duel, ni pouvoir, ni augmente
  if (!deux) {
    ok(vu.nbDuelsMax === 1 && vu.finDuel === 1, `${cas} un seul duel, puis directement l'écran de fin`, { appuisPret: vu.duels, duelsJoues: vu.nbDuelsMax, duelsAvantFin: vu.finDuel, manchesGobelins: [...vu.manches] });
    ok(vu.offresPouvoir === null && vu.augOffres === undefined, `${cas} plus d'étape du pouvoir ni de la Jumelle`, { pouvoir: vu.offresPouvoir, aug: vu.augOffres });
    if (perdu || nul) ok(vu.force && vu.resultat === (nul ? 'null' : 'false') && vu.finDuel === 1, `${cas} duel ${nul ? 'nul' : 'perdu'} : écran de fin quand même`, { force: vu.force, resultat: vu.resultat });
    ok(vu.lancersGob === 3, `${cas} 3 lancers contre les gobelins avant le duel`, { lancersGobelins: vu.lancersGob, lancers: vu.lancers });
    const attendu = en ? /You're ready to play!/ : /Tu es prêt à jouer !/;
    ok(attendu.test(vu.finTexte || '') && (!en || !/\b(Tu|tu|les|des|paquets|récompense|Aller)\b/.test(vu.finTexte)), `${cas} écran de fin « ${en ? "You're ready to play!" : 'Tu es prêt à jouer !'} »${en ? ' tout en anglais' : ''}`, vu.finTexte);
  }
  if (!sobre && deux) {
    ok(vu.offresPouvoir?.offres.some(o => o.payable) && vu.pouvoirAchete, `${cas} boutique d'après le 1er duel : un pouvoir en vente, payable, acheté`, vu.offresPouvoir);
    ok(vu.pouvoirAchete === "laser" && (vu.segDuel2 || 0) > 0, `${cas} un seul achat de Laser suffit : lignes de laser dans le duel qui suit`, { pouvoir: vu.pouvoirAchete, lignesApresAchat: vu.segApres, dans2eDuel: vu.segDuel2 || 0, lignesEnTout: vu.seg });
    ok(vu.augChoisie?.moi.includes('jumelle') && vu.augChoisie.bots.every(n => n === 0) && vu.augOffres?.length === 3, `${cas} un choix d'augmente (Jumelle parmi 3), aucune pour les bots`, { offres: vu.augOffres, ...vu.augChoisie });
    ok(vu.duelToupies >= 2, `${cas} Jumelle : 2 toupies lancées dans le 2e duel`, vu.duelToupies);
  }
  if (pauvre) ok(vu.relanceSeule === true || (vu.relanceSeule === null && fini), /* (null : déjà sans argent, l'étape est passée seule avant d'être vue) */ `${cas} « Relancer » sans argent${ferme ? ', bulle fermée' : ''} : l'étape passe toute seule`, vu.relanceInfo);
  if (ferme && !pauvre) ok(vu.bulleFermee && fini, `${cas} bulle fermée d'un toucher à « Relancer », puis « Prêt » : le tutoriel continue jusqu'au bout`);
  if (en) ok(vu.bulleTexte.length > 5 && vu.bulleTexte.every(s => !/\b(le|la|les|des|ton|ta|tes|Clique|Touche|toupie)\b/.test(s)), `${cas} bulles en anglais`, vu.bulleTexte.filter(s => /\b(le|la|les|des|ton|ta|tes|Clique|Touche|toupie)\b/.test(s)).slice(0, 3));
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
  await ctx.close();
}
for (const c of CAS) { try { await jouer(c); } catch (e) { ok(false, `${c} plantage de l'essai`, e.message.slice(0, 300)); } }
srv.close(); await nav.close();
console.log(`${res.filter(Boolean).length}/${res.length} contrôles ok`);
process.exit(res.every(Boolean) ? 0 : 1);
