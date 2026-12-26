// Essai relançable (25/12) : succès du début de jeu (src/succes.js). Service de comptes FACTICE : le petit serveur
// ci-dessous remplace src/comptes-config.js par une configuration vide (sinon, sur localhost, le jeu parle à la VRAIE base).
//   node tests/succes.mjs [chemin de playwright-core] [port]
// Vrais clics (Playwright, Chrome installé, sans fenêtre) : onglet Succès, Réclamer (double clic, des écrous depuis le 26/12), plaque de
// l'accueil (375×812 et 1000×650), joueur existant (annonce unique), connexion d'un joueur sans compte (succès et
// compteurs suivis, aucune récompense donnée deux fois), conflit entre deux appareils du même compte.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8132);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const URL = `http://localhost:${PORT}/`;
const CAP = process.env.CAPTURES || '';
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const res = [];
const ok = (c, nom, d) => { res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}\n      ${JSON.stringify(d)}`); };
const MDP = 'essai-local-1';
const base = sauvegarde => ({ comptes: { 'a@example.com': { uid: 'u-a', email: 'a@example.com', pseudo: 'Aaa', mdp: MDP } }, sauvegardes: sauvegarde ? { 'u-a': sauvegarde } : {} });

// Une vraie sauvegarde du jeu (premier lancement), complétée par cas
let VRAIE;
{ const ctx = await nav.newContext(); const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('tc2-comptes-factices', '1'));
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save); VRAIE = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__tc2.save())); delete s.succes; return s; }); await ctx.close(); }
const sv = o => ({ ...VRAIE, tutoFait: true, tutoRecompense: true, ...o });
const PIECES6 = { 'base-braise': 1, 'couronne-pics': 1, 'pointe-crayon': 2, 'engrenage-rouille': 1 }; // complétées plus bas (âme, ressort)

async function ouvrir(stockage, vue = { width: 390, height: 844 }) {
  const ctx = await nav.newContext({ viewport: vue, deviceScaleFactor: 1 }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(s => { if (localStorage.getItem('essai')) return; localStorage.setItem('essai', '1'); localStorage.setItem('tc2-comptes-factices', '1'); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, stockage);
  // 25/12 : un observateur posé AVANT le chargement note chaque bannière de succès (texte, début, fin, vraiment à l'écran),
  // même si la page de test reprend la main après sa disparition (machine chargée : la bannière ne dure que 5 s)
  await p.addInitScript(() => { window.__annonces = []; let cur = null;
    new MutationObserver(() => { const a = document.getElementById('succesAnnonce'), v = !!a?.classList.contains('visible');
      if (v && !cur) { cur = { texte: a.innerText.replace(/\s+/g, ' ').trim(), debut: performance.now(), fin: null, vue: null }; window.__annonces.push(cur); const x = cur;
        setTimeout(() => { const r = a.getBoundingClientRect(), c = getComputedStyle(a); // (la bannière laisse passer les clics : pas de elementFromPoint)
          x.vue = a.classList.contains('visible') && r.top >= 0 && r.bottom <= innerHeight && r.width > 0 && r.left >= 0 && r.right <= innerWidth && c.visibility === 'visible' && c.display !== 'none' && +c.opacity > 0.9; }, 700); }
      if (!v && cur) { cur.fin = performance.now(); cur = null; } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  await p.goto(URL); return { ctx, p, err };
}
const pret = async p => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 }); await p.waitForTimeout(1500); };
const etat = p => p.evaluate(() => { const s = window.__tc2.save(); const b = JSON.parse(localStorage.getItem('tc2-factice-base') || '{}').sauvegardes?.['u-a'];
  const f = x => x && { c: x.succes?.c, atteints: [...(x.succes?.atteints || [])].sort(), recus: [...(x.succes?.recus || [])].sort(), boites: x.boites, ecrous: x.ecrous };
  return { jeu: f(s), enLigne: b ? { ...f(b.donnees), v: b.version } : null }; });

// Pièces gagnées pour les emplacements (ids réels lus dans le jeu)
const { p: p0, ctx: c0 } = await ouvrir({});
await pret(p0);
const GAGNEES = await p0.evaluate(async () => { const { PIECES, DEPART, estDepart } = await import('./src/data/pieces.js');
  return Object.fromEntries(Object.keys(DEPART).map(sl => [sl, PIECES.find(x => x.slot === sl && !estDepart(x.id) && !x.mythique && x.rarete !== 'mythique')?.id])); });
await c0.close();
const collection6 = { ...VRAIE.collection, ...Object.fromEntries(Object.values(GAGNEES).map((id, i) => [id, i === 0 ? 2 : 1])) };
const equipe3 = { ...VRAIE.equipe, base: GAGNEES.base, couronne: GAGNEES.couronne, pointe: GAGNEES.pointe };

await Promise.all([
  // 1. Joueur existant : succès rétroactifs (ce que la sauvegarde contient), une seule annonce
  (async () => {
    const o = await ouvrir({ 'toupie-cafard-2-v1': sv({ parties: 16, victoires: 1, meilleure: 1, boites: 2, collection: collection6, equipe: equipe3 }) });
    // (25/12 : l'observateur d'ouvrir() a noté la bannière ; on attend qu'elle soit finie, 30 s au plus. Avant : on regardait
    // la page au moment où pret() rendait la main, et sur une machine chargée la bannière de 5 s était déjà repartie)
    await pret(o.p); await o.p.waitForFunction(() => window.__annonces.some(x => /\d+ succès déjà réussis/.test(x.texte) && x.fin != null && x.vue != null), null, { timeout: 30000 }).catch(() => {});
    const a = await o.p.evaluate(() => ({ atteints: [...window.__tc2.save().succes.atteints].sort(), retro: window.__tc2.save().succes.retro, annonces: window.__annonces.filter(x => /succès déjà réussis/.test(x.texte)).map(x => ({ texte: x.texte.match(/\d+ succès déjà réussis/)?.[0], vue: x.vue, duree: x.fin == null ? null : Math.round(x.fin - x.debut) })), voiles: [...document.querySelectorAll('.voile')].filter(v => !v.classList.contains('cache') && v.offsetParent).length }));
    const attendus = ['doublon', 'emplacements6', 'equipe3', 'partie1', 'partie15', 'partie3', 'partie5', 'top4', 'victoire1'];
    ok(JSON.stringify(a.atteints) === JSON.stringify(attendus) && a.retro === 0 && a.voiles === 0
      && a.annonces.length === 1 && a.annonces[0].texte === '9 succès déjà réussis' && a.annonces[0].vue === true && a.annonces[0].duree >= 4500, // une seule, vue à l'écran, ~5 s
      '1 joueur existant (16 parties, 1 victoire, 6 emplacements, doublon, 3 pièces équipées) : 9 succès, une bannière, aucune fenêtre', a);
    await o.p.reload(); await pret(o.p); await o.p.waitForTimeout(3500);
    const b = await o.p.evaluate(() => document.getElementById('succesAnnonce')?.classList.contains('visible') || window.__annonces.some(x => /succès déjà réussis/.test(x.texte)) || null);
    ok(b === null, '1b rechargé : l\'annonce ne revient pas', { bandeau: b });
    // Missions : onglet Succès en premier, pastille, Réclamer (double clic), Ouvrir → boutique
    await o.p.evaluate(() => document.querySelector('[data-ecran="missions"]').click()); await o.p.waitForTimeout(500);
    const onglets = await o.p.evaluate(() => [...document.querySelectorAll('#missionsOnglets [data-periode]')].map(b => b.dataset.periode));
    const pastille = await o.p.evaluate(() => document.querySelector('.badge-missions')?.textContent);
    ok(onglets[0] === 'succes' && +pastille >= 9, '1c Missions : onglet Succès en premier (paliers 1-2 pas finis), pastille', { onglets, pastille });
    const avant = await o.p.evaluate(() => ({ boites: window.__tc2.save().boites, ecrous: window.__tc2.save().ecrous || 0 }));
    await o.p.dblclick('[data-succes="partie1"]'); await o.p.waitForTimeout(400);
    const apres = await o.p.evaluate(() => ({ boites: window.__tc2.save().boites, ecrous: window.__tc2.save().ecrous, ouvrir: !!document.querySelector('[data-ouvrir-boite]'), recus: window.__tc2.save().succes.recus }));
    ok(apres.ecrous === avant.ecrous + 10 && apres.boites === avant.boites && apres.recus.length === 1, '1d double clic sur Réclamer « Premier tour de piste » : +10 🔩 une seule fois, aucune boîte (26/12)', { avant, ...apres });
    if (CAP) await o.p.screenshot({ path: CAP + '-missions-tel.png' });
    ok(!apres.ouvrir, '1e pas de bouton « Ouvrir » (aucune boîte à ouvrir)', { ouvrir: apres.ouvrir });
    await o.p.reload(); await pret(o.p);
    const r = await o.p.evaluate(() => ({ boites: window.__tc2.save().boites, ecrous: window.__tc2.save().ecrous, recus: window.__tc2.save().succes.recus }));
    ok(r.ecrous === avant.ecrous + 10 && r.boites === avant.boites && r.recus.length === 1, '1f rechargé : les écrous ne sont pas redonnés', r);
    await o.ctx.close();
  })(),
  // 2. Plaque de l'accueil : 375×812 et 1000×650, sans toucher la toupie ni « Garder ma progression »
  ...[[{ width: 375, height: 812 }, 'tel'], [{ width: 1000, height: 650 }, 'pc']].map(([vue, nom]) => (async () => {
    const o = await ouvrir({ 'toupie-cafard-2-v1': sv({ parties: 0 }) }, vue);
    await pret(o.p); await o.p.waitForTimeout(1500);
    const g = await o.p.evaluate(() => { const r = e => e && !e.classList.contains('cache') && e.offsetParent ? e.getBoundingClientRect() : null;
      const pl = r(document.getElementById('succesPlaque')), ci = r(document.getElementById('compteInvite')), cv = r(document.querySelector('canvas'));
      const touche = (a, b) => a && b && !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
      const autres = [...document.querySelectorAll('#menu button, #menu .dock-accueil')].filter(e => e.id !== 'succesPlaque' && r(e)).filter(e => touche(pl, r(e))).map(e => e.id || e.className);
      return { plaque: pl && { x: Math.round(pl.left), y: Math.round(pl.top), l: Math.round(pl.width), h: Math.round(pl.height), dans: pl.right <= innerWidth && pl.bottom <= innerHeight }, texte: document.getElementById('succesPlaque').innerText, compte: !!ci, chevauche: autres }; });
    ok(g.plaque && g.plaque.h >= 44 && g.plaque.dans && !g.chevauche.length && /0 \/ 1/.test(g.texte), `2 plaque de l'accueil ${vue.width}×${vue.height} : visible, 44 px, ne touche aucun bouton`, g);
    if (CAP) await o.p.screenshot({ path: `${CAP}-accueil-${nom}.png` });
    await o.ctx.close();
  })()),
  // 3. Sans compte (succès, compteurs, 1 boîte réclamée) → connexion à un compte ancien sans succès : tout suit, la boîte
  //    réclamée sans compte est donnée au compte, une seule fois (aussi après rechargement)
  (async () => {
    const local = sv({ boites: 3, ecrous: 50, parties: 0, succes: { c: { partie: 1, cafards: 120, duel: 1 }, atteints: ['partie1', 'duel1'], recus: ['partie1'], vus: ['partie1', 'duel1'], retro: 0 } });
    const o = await ouvrir({ 'tc2-factice-base': base({ version: 4, donnees: sv({ boites: 5, ecrous: 200, parties: 0 }) }), 'toupie-cafard-2-v1': local });
    await pret(o.p);
    await o.p.evaluate(() => document.getElementById('compteInvite').click()); await o.p.waitForSelector('#compteEmail', { state: 'visible' });
    await o.p.evaluate(() => document.querySelector('[data-onglet="connexion"]').click());
    await o.p.fill('#compteEmail', 'a@example.com'); await o.p.fill('#compteMdp', MDP); await o.p.click('#compteValider');
    await o.p.waitForTimeout(5000); await pret(o.p);
    const a = await etat(o.p); await o.p.reload(); await pret(o.p); await o.p.waitForTimeout(2000); const b = await etat(o.p);
    const bon = s => s.jeu.boites === 5 && s.enLigne.boites === 5 && s.jeu.ecrous === 210 && s.enLigne.ecrous === 210 && s.jeu.c.cafards === 120 && s.jeu.c.duel === 1 && s.jeu.atteints.includes('duel1') && s.jeu.recus.join() === 'partie1' && s.enLigne.recus.join() === 'partie1';
    ok(bon(a) && bon(b) && !o.err.length, '3 sans compte → compte ancien : compteurs et succès suivis, les 10 🔩 réclamés sans compte passent au compte (200 + 10), une seule fois', { apres: a, recharge: b, err: o.err });
    // le succès « Bing ! » (atteint, pas réclamé) se réclame une fois dans le compte
    await o.p.evaluate(() => document.querySelector('[data-ecran="missions"]').click()); await o.p.waitForTimeout(400);
    await o.p.evaluate(() => document.querySelector('[data-periode="succes"]')?.click()); await o.p.waitForTimeout(300);
    await o.p.dblclick('[data-succes="duel1"]'); await o.p.waitForTimeout(2500);
    const c = await etat(o.p);
    ok(c.jeu.ecrous === 220 && c.jeu.boites === 5 && c.jeu.recus.join() === 'duel1,partie1', '3b dans le compte, « Bing ! » réclamé (double clic) : +10 🔩', c);
    await o.ctx.close();
  })(),
  // 4. Sans compte → compte qui a DÉJÀ réclamé la même boîte : rien en plus
  (async () => {
    const local = sv({ boites: 3, ecrous: 50, parties: 0, succes: { c: { partie: 1 }, atteints: ['partie1'], recus: ['partie1'], vus: ['partie1'], retro: 0 } });
    const o = await ouvrir({ 'tc2-factice-base': base({ version: 4, donnees: sv({ boites: 5, ecrous: 200, parties: 2, succes: { c: { partie: 2 }, atteints: ['partie1'], recus: ['partie1'], vus: ['partie1'], retro: 0 } }) }), 'toupie-cafard-2-v1': local });
    await pret(o.p);
    await o.p.evaluate(() => document.getElementById('compteInvite').click()); await o.p.waitForSelector('#compteEmail', { state: 'visible' });
    await o.p.evaluate(() => document.querySelector('[data-onglet="connexion"]').click());
    await o.p.fill('#compteEmail', 'a@example.com'); await o.p.fill('#compteMdp', MDP); await o.p.click('#compteValider');
    await o.p.waitForTimeout(5000); await pret(o.p);
    const a = await etat(o.p);
    ok(a.jeu.boites === 5 && a.jeu.ecrous === 200 && a.jeu.recus.join() === 'partie1' && a.jeu.c.partie === 2, '4 sans compte → compte qui a déjà réclamé « Premier tour de piste » : rien en plus', a);
    await o.ctx.close();
  })(),
  // 5. Même compte, deux appareils (conflit) : succès réunis, aucune boîte ajoutée
  ...['ici', 'compte'].map(choix => (async () => {
    const ici = sv({ boites: 2, ecrous: 30, parties: 3, succes: { c: { partie: 3, cafards: 40 }, atteints: ['partie1', 'partie3'], recus: ['partie1'], vus: ['partie1', 'partie3'], retro: 0 } });
    const la = sv({ boites: 4, ecrous: 70, parties: 2, succes: { c: { partie: 2, duel: 1 }, atteints: ['partie1', 'duel1'], recus: ['duel1'], vus: ['partie1', 'duel1'], retro: 0 } });
    const o = await ouvrir({ 'tc2-factice-base': base({ version: 5, donnees: la }), 'tc2-factice-session': '"u-a"', 'toupie-cafard-2-compte': { uid: 'u-a', version: 4, enAttente: true }, 'toupie-cafard-2-v1': ici });
    await o.p.waitForSelector(choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs', { state: 'visible', timeout: 20000 });
    await o.p.click(choix === 'ici' ? '#conflitGarderIci' : '#conflitGarderAilleurs');
    await o.p.waitForTimeout(4000); await pret(o.p);
    const a = await etat(o.p);
    const boites = choix === 'ici' ? 2 : 4, ecrous = choix === 'ici' ? 30 : 70;
    ok(a.jeu.boites === boites && a.jeu.ecrous === ecrous && a.jeu.recus.join() === 'duel1,partie1' && a.jeu.atteints.join() === 'duel1,partie1,partie3' && a.jeu.c.partie === 3 && a.jeu.c.duel === 1,
      `5 même compte, conflit, « ${choix === 'ici' ? 'garder cet appareil' : 'garder l\'autre'} » : succès réunis, ${boites} boîtes et ${ecrous} 🔩 (rien d'ajouté)`, a);
    await o.ctx.close();
  })()),
]);
await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`);
process.exit(res.every(Boolean) ? 0 : 1);
