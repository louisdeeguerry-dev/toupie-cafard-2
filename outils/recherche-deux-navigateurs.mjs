// Recherche de joueurs (26/12, étape 4) : DEUX NAVIGATEURS SÉPARÉS (deux contextes Playwright : stockage, onglets et
// cookies à part, comme deux appareils) trouvent la MÊME partie et se battent, en normale (sans compte) puis en classée
// (deux comptes factices, un par navigateur). Le jeu n'est pas modifié ; seul le banc d'essai remplace ce qui est
// « en ligne » par un équivalent local :
//  - le serveur : src/classeFactice.js (même logique que docs/supabase/recherche.sql) tourne ICI, dans Node, partagé par les
//    deux navigateurs (leur classeFactice.js est remplacé par un relais vers Node) ;
//  - le relais multijoueur MQTT : un petit relais en mémoire ici (window.mqtt remplacé ; aucun accès à internet).
// Réseau extérieur bloqué, profils vides : jamais la sauvegarde de Louis ni la vraie base.
// Lancement : node outils/recherche-deux-navigateurs.mjs <dossier de playwright-core> [normale|classee|hors-ligne…]
// CAPTURES=dossier : captures PC (1000×650, navigateur A) et téléphone (412×915, navigateur B).
import { createRequire } from 'node:module';
import { join, extname, dirname } from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import http from 'node:http';

const dossier = process.argv[2];
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(join(dossier, 'package.json'))('playwright-core');
const choix = process.argv.slice(3).length ? process.argv.slice(3) : ['normale', 'classee'];
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8126, URL_JEU = `http://localhost:${PORT}/`;
const MAX_MS = 9 * 60000;
const t0 = Date.now(), s = () => Math.round((Date.now() - t0) / 1000);
const note = (sc, txt) => console.log(`[${s()} s] ${sc} : ${txt}`);
const dodo = ms => new Promise(r => setTimeout(r, ms));

// ---- Serveur du jeu (fichiers du dépôt ; comptes-config vide : service factice)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const RELAIS_FACTICE = 'export async function appeler(nom, args, joueur) { const r = await window.__serveurTest(nom, args ?? null, joueur ?? null); if (r && r.__erreur) throw Object.assign(new Error(r.__erreur), { code: r.code }); return r; }';
const serveur = http.createServer(async (q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  if (p === '/src/comptes-config.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  if (p === '/src/classeFactice.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(RELAIS_FACTICE); }
  try { const d = await readFile(join(RACINE, p)); r.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => serveur.listen(PORT, ok));

// ---- Le faux serveur, dans Node (un seul pour les deux navigateurs)
const memoire = new Map();
globalThis.localStorage = { getItem: k => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
globalThis.__FACTICE_CLASSE_SANS_VERROU = true;
const F = await import(pathToFileURL(join(RACINE, 'src/classeFactice.js')).href);
let horsLigne = false;
const appelsVus = [];
async function serveurTest(nom, args, joueur) {
  appelsVus.push(nom);
  if (horsLigne) return { __erreur: 'Failed to fetch (banc : serveur coupé)', code: 'reseau' };
  try { return await F.appeler(nom, args, joueur); } catch (e) { return { __erreur: e.message, code: e.code }; }
}

// ---- Relais MQTT en mémoire (sujets exacts, comme le jeu les utilise)
const abonnes = new Map(); // sujet -> Set de [page, idClient]
function publier(sujet, msg) { for (const [page, id] of abonnes.get(sujet) || []) if (!page.isClosed()) page.evaluate(([id, sujet, msg]) => window.__mqttRecu?.(id, sujet, msg), [id, sujet, msg]).catch(() => {}); }
const MQTT_FAUX = () => {
  const clients = new Map(); let n = 0;
  window.__mqttRecu = (id, sujet, msg) => { const c = clients.get(id); if (c && !c.fini) for (const f of c.ecoute.message) f(sujet, msg); };
  window.mqtt = { connect() {
    const id = 'c' + (++n), ecoute = { connect: [], message: [], reconnect: [] };
    const c = { fini: false, ecoute,
      on(ev, f) { (ecoute[ev] ||= []).push(f); return c; },
      once(ev, f) { const g = (...a) => { ecoute[ev] = ecoute[ev].filter(x => x !== g); f(...a); }; return c.on(ev, g); },
      subscribe(s) { for (const x of [].concat(s)) window.__mqttAbonner(id, x); return c; },
      publish(s, m) { if (!c.fini) window.__mqttPublier(s, String(m)); return c; },
      end() { c.fini = true; window.__mqttFin(id); } };
    clients.set(id, c); setTimeout(() => ecoute.connect.forEach(f => f()), 30);
    return c;
  } };
};

const navigateur = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });

// Un navigateur séparé : contexte neuf, réseau extérieur bloqué, sauvegarde neuve (tutoriel fait, mode choisi), compte éventuel
async function navigateurSepare(nom, { mode, compte = null, vue }) {
  const ctx = await navigateur.newContext({ viewport: vue, deviceScaleFactor: 1, ...(vue.width < 600 ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route(u => !u.href.startsWith(URL_JEU), r => r.abort());
  const p = await ctx.newPage();
  p.nom = nom; p.erreurs = [];
  p.on('pageerror', e => { p.erreurs.push(e.message); note(nom, 'ERREUR JS ' + e.message); });
  p.on('console', m => { if (m.type() === 'error') { p.erreurs.push(m.text()); note(nom, 'console.error ' + m.text().slice(0, 160)); } });
  await p.exposeBinding('__serveurTest', (_, nom, args, joueur) => serveurTest(nom, args, joueur));
  await p.exposeBinding('__mqttAbonner', (_, id, sujet) => { if (!abonnes.has(sujet)) abonnes.set(sujet, new Set()); abonnes.get(sujet).add([p, id]); });
  await p.exposeBinding('__mqttPublier', (_, sujet, msg) => publier(sujet, msg));
  await p.exposeBinding('__mqttFin', (_, id) => { for (const set of abonnes.values()) for (const x of set) if (x[0] === p && x[1] === id) set.delete(x); });
  await p.addInitScript(MQTT_FAUX);
  await p.addInitScript(({ mode, compte }) => {
    if (sessionStorage.getItem('banc-pret')) return; sessionStorage.setItem('banc-pret', '1');
    localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
    if (compte) {
      localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { [compte.email]: { uid: compte.uid, email: compte.email, pseudo: compte.pseudo, mdp: 'x' } }, sauvegardes: {} }));
      localStorage.setItem('tc2-factice-session', JSON.stringify(compte.uid));
    }
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ tutoFait: true, mode }));
  }, { mode, compte });
  await p.goto(URL_JEU, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 });
  await p.evaluate(mode => { const sv = window.__tc2.save(); sv.tutoFait = true; sv.mode = mode; }, mode);
  p.ctx = ctx;
  return p;
}
async function etat(p) {
  if (p.isClosed()) return { ferme: true };
  return p.evaluate(() => {
    const vis = el => el && !el.classList.contains('cache') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const P = window.__tc2.partie, $ = id => document.getElementById(id);
    const aug = document.querySelector('.aug-carte'); if (vis(aug)) aug.click();
    if (vis($('pret'))) $('pret').click();
    const acc = $('accelerer'); if (vis(acc) && !/×3/.test(acc.textContent)) acc.click();
    const rc = vis($('barreRecherche')) ? $('barreRecherche') : $('rechercheClasse'); // 30/12 : petite barre
    return { phase: P.phase, type: P.type, recherche: vis(rc), titreRech: rc?.querySelector('.recherche-titre')?.textContent, etatRech: $('rechercheEtat')?.textContent,
      temps: $('rechercheTemps')?.textContent, n: $('rechercheN')?.textContent, multi: !!P.multi, elimine: !!P.moi?.elimine,
      adversaire: P.type === 'duel' ? P.adversaire?.nom ?? null : null, moi: P.moi?.nom, fin: vis($('fin')), finClasse: vis($('finClasse')) ? $('finClasse').textContent : null,
      titreFin: vis($('fin')) ? $('finContenu')?.querySelector('h1')?.textContent : null, place: P.moi?.place ?? null,
      joueurs: (P.joueurs || []).map(j => ({ nom: j.nom, bot: !!j.bot })), menu: vis($('menu')) };
  }).catch(e => ({ erreur: e.message }));
}
// Les bots tombent vite (une vie, et un bot perd à chaque manche de duel) : les deux vrais joueurs finissent face à face.
// Réglé sur la page de l'hôte (il tient les vies de tous) ; rien dans le jeu.
const presser = p => p.isClosed() ? null : p.evaluate(() => { const P = window.__tc2.partie; if (!P?.joueurs?.length || !P.multi) return;
  for (const j of P.joueurs) if (j.bot && !j.elimine && j.vies > 1) j.vies = 1;
  if (P.type === 'duel' && window.__bancManche !== P.multi.e) { const b = P.joueurs.find(j => j.bot && !j.elimine && j.vies > 0); if (b) { b.vies = 0; window.__bancManche = P.multi.e; } } }).catch(() => null);
const capt = async (p, nom) => { if (process.env.CAPTURES && !p.isClosed()) await p.screenshot({ path: join(process.env.CAPTURES, nom + '.png') }).catch(() => {}); };

async function scenario(nom, { mode, comptes = [null, null], ecart = 1500 }) {
  const a = await navigateurSepare('A', { mode, compte: comptes[0], vue: { width: 1000, height: 650 } });
  const b = await navigateurSepare('B', { mode, compte: comptes[1], vue: { width: 412, height: 915 } });
  const r = { mode, vus: {}, adversaires: { A: new Set(), B: new Set() }, recherche: {} };
  try {
    await a.click('#jouer'); note(nom, 'A clique Jouer'); await dodo(ecart);
    await b.click('#jouer'); note(nom, 'B clique Jouer');
    await dodo(1200); await capt(a, `${nom}-recherche-pc`); await capt(b, `${nom}-recherche-tel`);
    const vu = new Map(), debut = Date.now();
    while (Date.now() - debut < MAX_MS) {
      let tous = true;
      for (const p of [a, b]) {
        const e = await etat(p);
        if (e.recherche && !r.recherche[p.nom]) r.recherche[p.nom] = { titre: e.titreRech, n: e.n, temps: e.temps };
        if (e.recherche) r.recherche[p.nom].dernier = { n: e.n, temps: e.temps, etat: e.etatRech };
        if (e.joueurs?.length && !r.vus[p.nom] && e.multi) { r.vus[p.nom] = e.joueurs; note(nom, `${p.nom} (${e.moi}) en partie : ${e.joueurs.map(j => j.nom + (j.bot ? '' : '★')).join(', ')}`); await capt(p, `${nom}-partie-${p === a ? 'pc' : 'tel'}`); }
        if (e.adversaire) r.adversaires[p.nom].add(e.adversaire);
        const cle = JSON.stringify([e.recherche && e.etatRech, e.type, e.phase === 'jeu' || e.phase === 'presentation' ? 'jeu' : e.phase, e.elimine, e.fin, e.finClasse, e.adversaire]);
        if (vu.get(p) !== cle) { vu.set(p, cle); note(nom, `${p.nom} : ${e.ferme ? 'fermé' : e.recherche ? `recherche « ${e.titreRech} » ${e.n} ${e.temps} (${e.etatRech})` : `${e.type || ''} ${e.phase || ''}${e.adversaire ? ' contre ' + e.adversaire : ''}${e.elimine ? ' ÉLIMINÉ' : ''}${e.fin ? ` BILAN « ${e.titreFin} » place ${e.place}` : ''} ${e.finClasse || ''}`}`); }
        await presser(p);
        const fini = e.ferme || (e.fin && (mode !== 'classee' || (e.finClasse && !/compare/.test(e.finClasse))));
        if (e.fin && !r['fin' + p.nom]) { r['fin' + p.nom] = { titre: e.titreFin, place: e.place, classe: e.finClasse }; await capt(p, `${nom}-bilan-${p === a ? 'pc' : 'tel'}`); }
        if (fini) r['fin' + p.nom] = { titre: e.titreFin, place: e.place, classe: e.finClasse };
        if (!fini) tous = false;
      }
      if (tous) break;
      await dodo(1000);
    }
  } finally {
    r.erreurs = { A: a.erreurs.slice(0, 5), B: b.erreurs.slice(0, 5) };
    await a.ctx.close().catch(() => {}); await b.ctx.close().catch(() => {});
  }
  const nomsA = (r.vus.A || []).map(j => j.nom).join(','), nomsB = (r.vus.B || []).map(j => j.nom).join(',');
  const humains = l => (l || []).filter(j => !j.bot).map(j => j.nom);
  const bilan = { memePartie: !!nomsA && nomsA === nomsB, humainsA: humains(r.vus.A), humainsB: humains(r.vus.B), toupies: (r.vus.A || []).length,
    adversairesA: [...r.adversaires.A], adversairesB: [...r.adversaires.B], recherche: r.recherche, finA: r.finA, finB: r.finB, erreurs: r.erreurs };
  bilan.seBattent = humains(r.vus.B).some(n => bilan.adversairesA.includes(n)) || humains(r.vus.A).some(n => bilan.adversairesB.includes(n));
  note(nom, 'BILAN ' + JSON.stringify(bilan));
  return bilan;
}

const SC = {
  normale: () => scenario('normale', { mode: 'normale' }),
  classee: () => { localStorage.setItem('tc2-factice-classe-decision', '4000'); return scenario('classee', { mode: 'classee', comptes: [
    { uid: 'factice-alice', email: 'alice@example.com', pseudo: 'Alice' }, { uid: 'factice-bob', email: 'bob@example.com', pseudo: 'Bob' }] }); },
  // Serveur coupé : normale → partie contre des bots après l'attente ; classée → message, aucune partie
  'hors-ligne': async () => {
    horsLigne = true;
    const out = {};
    for (const [mode, compte] of [['normale', null], ['classee', { uid: 'factice-carl', email: 'carl@example.com', pseudo: 'Carl' }]]) {
      const p = await navigateurSepare('H', { mode, compte, vue: { width: 1000, height: 650 } });
      await p.click('#jouer'); const vus = []; let dernier = '';
      for (let i = 0; i < 40; i++) { const e = await etat(p); const t = e.recherche ? `recherche ${e.temps} ${e.etatRech}` : `${e.type || '-'} ${e.phase || '-'} multi=${e.multi} toupies=${e.joueurs?.length} menu=${e.menu}`; if (t !== dernier) { vus.push(`${i} s ${t}`); dernier = t; } if (mode === 'classee' && i === 14) await capt(p, 'hors-ligne-classee-pc'); await dodo(1000); }
      out[mode] = { vus, erreurs: p.erreurs.slice(0, 5) }; note('hors-ligne', mode + ' ' + JSON.stringify(out[mode]));
      await p.ctx.close();
    }
    horsLigne = false;
    return out;
  },
};
const res = {};
for (const c of choix) res[c] = await SC[c]();
console.log('RÉSUMÉ ' + JSON.stringify(res));
await navigateur.close(); serveur.close();
