// Essai en vraie page des trois débuts du compteur anonyme (28/12, Développeur) dans un Chrome à part, sans fenêtre : faux site servi depuis ce
// dossier, TOUT le réseau intercepté (aucun appel ne sort), sauvegardes d'essai propres à ce Chrome. Le faux serveur refuse les appels (400), comme avant le SQL.
// Lancement : node outils/compteur-debuts-ecran.mjs <dossier de playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const dossier = process.argv[2]; if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const KEY = 'toupie-cafard-2-v1', SAUV = o => JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 10, bureaux: ['bois'], terrains: [], terrain: 'aucun', mode: 'bots', boites: 0, parties: 0, collection: {}, equipe: {}, niveauxPieces: {}, ...o });
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function ouvrir({ hote = 'toupieroyale.fr', stock = {}, avant = '' } = {}) {
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 }, serviceWorkers: 'block' }), envois = [], err = [];
  await ctx.route('**/*', rt => {
    const q = rt.request(), u = new URL(q.url());
    if (u.pathname.endsWith('/rpc/compter')) { if (q.method() === 'POST') envois.push(q.postData()); return rt.fulfill({ status: 400, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"message":"quoi_inconnu"}' }); }
    if (u.hostname !== hote) return rt.abort();
    let p = decodeURIComponent(u.pathname); if (p === '/vide') return rt.fulfill({ status: 200, contentType: 'text/html', body: '' }); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(f); if (p === '/src/main.js') body += '\nwindow.__finTuto = finTutoriel;'; // sonde : la vraie fonction de fin du tutoriel
    return rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body });
  });
  const p = await ctx.newPage(); p.on('pageerror', e => err.push(e.message));
  await p.goto(`https://${hote}/vide`); await p.evaluate(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, stock);
  if (avant) await p.addInitScript(avant);
  const charger = async () => { await p.goto(`https://${hote}/`); await p.waitForFunction(() => window.__tc2?.save && window.__finTuto, null, { timeout: 60000 }); await p.waitForTimeout(700); };
  await charger();
  return { p, err, envois, charger, quoi: () => envois.map(e => JSON.parse(e).p_quoi).join(' '), marque: () => p.evaluate(() => localStorage.getItem('tc2-debuts')),
    jouer: async () => { await p.evaluate(() => document.getElementById('jouer').click()); await p.waitForFunction(() => window.__tc2.partie.active, null, { timeout: 20000 }); await p.waitForTimeout(300); return p.evaluate(() => !!window.__tc2.partie.tuto); },
    finir: async () => { await p.evaluate(() => window.__finTuto()); await p.waitForTimeout(300); }, fermer: () => ctx.close() };
}
const essai = async (nom, o, f) => { let j; try { j = await ouvrir(o); await f(j); ok(`${nom} : aucune erreur dans la page`, !j.err.length, j.err.slice(0, 3)); } catch (e) { ok(`${nom} (plantage)`, false, e.message.slice(0, 300)); } await j?.fermer(); };

await essai('appareil neuf', {}, async j => {
  ok('neuf : « nouveau » dès l\'ouverture', j.quoi() === 'nouveau', j.quoi()); await j.charger(); ok('rechargé : rien de plus', j.quoi() === 'nouveau');
  ok('JOUER lance le tutoriel : « joueur », pas de première partie', await j.jouer() && j.quoi() === 'nouveau joueur', j.quoi());
  await j.finir(); ok('fin du tutoriel comptée', j.quoi() === 'nouveau joueur tutoriel', j.quoi());
  await j.finir(); ok('tutoriel refait : pas recompté', j.quoi() === 'nouveau joueur tutoriel');
  await j.charger();
  await j.p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.mode = 'bots'; localStorage.setItem(k, JSON.stringify(s)); }, KEY); await j.charger();
  ok('première vraie partie comptée', !await j.jouer() && j.quoi() === 'nouveau joueur tutoriel premiere', j.quoi());
  await j.charger(); await j.jouer(); ok('deuxième partie : rien de plus', j.quoi() === 'nouveau joueur tutoriel premiere', await j.marque());
  ok('rien d\'autre envoyé que p_quoi et p_compte', j.envois.every(e => { const o = JSON.parse(e); return Object.keys(o).join() === 'p_quoi,p_compte' && o.p_compte === false; }), j.envois);
});
await essai('déjà venu, a déjà joué', { stock: { [KEY]: SAUV({ tutoFait: true, tutoRecompense: true, parties: 5 }), 'tc2-jour-compte': '2026-12-20' } }, async j => { await j.jouer(); await j.finir(); ok('déjà venu, a joué : seulement « joueur »', j.quoi() === 'joueur', [j.quoi(), await j.marque()]); });
await essai('déjà venu, tutoriel pas fini', { stock: { [KEY]: SAUV({}) } }, async j => { const t = await j.jouer(); await j.finir(); ok('déjà venu sans tutoriel : pas nouveau, sa fin de tutoriel compte', t && j.quoi() === 'joueur tutoriel', [j.quoi(), await j.marque()]); });
await essai('jour compté, sauvegarde absente', { stock: { 'tc2-jour-compte': '2026-12-20' } }, async j => { await j.finir(); ok('jour compté sans sauvegarde : rien', j.quoi() === '', await j.marque()); });
await essai('neuf, compte déjà joué ailleurs', { stock: { 'tc2-debuts': 'n', [KEY]: SAUV({ tutoFait: true, tutoRecompense: true, parties: 8 }) } }, async j => { await j.jouer(); ok('partie d\'un joueur déjà habitué : pas une première', j.quoi() === 'joueur', await j.marque()); });
await essai('fermé après le 1er duel du tutoriel', { stock: { 'tc2-debuts': 'n', [KEY]: SAUV({ tutoDuel1: true }) } }, async j => ok('tutoriel considéré comme fait à la réouverture : compté', j.quoi() === 'tutoriel', await j.marque()));
await essai('défi entre amis', { stock: { 'tc2-debuts': 'nt', 'tc2-jour-compte': new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }), [KEY]: SAUV({ tutoFait: true, tutoRecompense: true }) } }, async j => {
  await j.p.evaluate(async () => { const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, M = await import(new URL(im['./src/match.js'] || './src/match.js', location.origin + '/').href), s = window.__tc2.save();
    const o = { pseudo: 'Essai', equipe: { ...s.equipe }, nivPieces: {}, terrain: 'aucun', bureau: 'bois', skins: [] }; M.demarrerAmi({ hote: true, envoyer() {}, moi: o, ami: { ...o, pseudo: 'Ami' } }); });
  await j.p.waitForTimeout(300); ok('défi entre amis : première partie comptée', j.quoi() === 'premiere', j.quoi()); });
await essai('stockage bloqué', { avant: "Storage.prototype.setItem = () => { throw new Error('bloqué'); };" }, async j => { await j.jouer(); await j.finir(); ok('stockage bloqué : rien de compté', j.quoi() === '', j.quoi()); });
await essai('interrupteur', { avant: 'globalThis.__SANS_COMPTEUR_26_12 = true;' }, async j => { await j.jouer(); await j.finir(); ok('__SANS_COMPTEUR_26_12 : rien envoyé, rien noté', j.quoi() === '' && await j.marque() === null); });
await essai('autre domaine', { hote: 'apercu.toupieroyale.fr' }, async j => { await j.jouer(); await j.finir(); ok('autre domaine : rien envoyé, rien noté', j.quoi() === '' && await j.marque() === null); });
await nav.close(); const n = res.filter(x => !x).length; console.log(`${res.length - n} contrôles OK, ${n} échec(s)`); process.exit(n ? 1 : 0);
