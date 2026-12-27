// Concours des 100 € (27/12) : bouton de l'écran Classée et sa fenêtre (jours restants, 100 €, ma place, règlement), sans compte,
// en anglais, mode normal (pas de bouton), interrupteur __SANS_CONCOURS, dates (fin, jours restants).
// 28/12 : saisons mensuelles : date de la prochaine fin (heure d'été comprise), phrase « Nouvelle saison » une fois, points relus. Compte et classé factices
// (localStorage), comptes-config.js servi vide, tout ce qui n'est pas localhost est coupé. Le serveur : outils/concours-pglite.mjs.
//   node tests/concours.mjs [chemin de playwright-core] [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const CAPT = process.argv[3] || null; if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = [];
const ok = (c, nom, d) => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
const { chromium, devices } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.ktx2': 'image/ktx2' };
const CONFIG = "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;";
const TAILLES = { pc: { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 }, tel: { ...devices['Pixel 7'], viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 } };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const bloques = new Set();

// o : { taille, compte (connecté), langue, mode, drapeau, avant : { saison, points, cache } (saison vue la dernière fois) }
async function ouvrir(o) {
  const ctx = await nav.newContext(TAILLES[o.taille || 'pc']);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') { bloques.add(u.hostname); return rt.abort('blockedbyclient'); }
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: CONFIG });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  if (o.drapeau) await p.addInitScript(d => { globalThis[d] = true; }, o.drapeau);
  await p.addInitScript(o => { if (sessionStorage.getItem('fait')) return; sessionStorage.setItem('fait', '1'); localStorage.clear();
    localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0'); localStorage.setItem('tc2-langue', o.langue || 'fr');
    if (o.compte) {
      localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { 'essai@exemple.test': { uid: 'factice-essai', email: 'essai@exemple.test', pseudo: 'Essai', mdp: 'essai' } }, sauvegardes: {} }));
      localStorage.setItem('tc2-factice-session', JSON.stringify('factice-essai')); localStorage.setItem('tc2-classe-points:factice-essai', String(o.avant?.cache ?? 135));
      if (o.avant) localStorage.setItem('tc2-classe-saison:factice-essai', JSON.stringify({ saison: o.avant.saison, points: o.avant.points }));
      localStorage.setItem('tc2-factice-classe', JSON.stringify({ file: {}, matchs: {}, rang: { 'factice-essai': 135, a1: 300, a2: 200 }, pseudos: { 'factice-essai': 'Essai', a1: 'Alpha', a2: 'Beta' }, parties: { 'factice-essai': 2, a1: 3, a2: 2 } }));
    }
  }, o);
  await p.goto('https://localhost/'); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 });
  await p.evaluate(mode => { const s = __tc2.save(); s.tutoFait = true; s.tutoRecompense = true; s.mode = mode; localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); }, o.mode || 'classee');
  await p.reload(); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 }); await p.waitForTimeout(3000);
  return { ctx, p, err };
}
const etat = p => p.evaluate(() => {
  const lire = e => { if (!e) return null; const c = e.cloneNode(true); c.querySelectorAll('img[alt]').forEach(i => i.replaceWith(i.alt)); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const vu = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vu: r.width > 0 && r.height > 0 }; };
  const b = document.querySelector('#zoneRang:not(.cache) [data-concours]'), v = document.getElementById('concoursVoile');
  return { zone: lire(document.getElementById('zoneRang')), bouton: b ? { texte: lire(b), ...vu(b) } : null, partout: document.querySelectorAll('[data-concours]').length,
    fenetre: v ? { texte: lire(v.querySelector('.panneau')), lien: v.querySelector('a')?.getAttribute('href'), croix: vu(v.querySelector('.croix-accueil')), place: lire(v.querySelector('.cc-place')) } : null,
    voilesOuverts: document.querySelectorAll('.voile:not(.cache)').length, ladder: !!document.getElementById('ladderVoile'), large: innerWidth };
});

// 1. Dates (fonctions du module, dans la page)
{
  const { ctx, p, err } = await ouvrir({ compte: true });
  const d = await p.evaluate(async () => { const m = await import('/src/concours.js'); const P = s => Date.parse(s);
    return { fin: new Date(m.CONCOURS.fin).toISOString(), prix: m.CONCOURS.prix,
      j27: m.joursRestants(P('2026-12-27T12:00:00+01:00')), j28matin: m.joursRestants(P('2027-02-28T08:00:00+01:00')), j27f: m.joursRestants(P('2027-02-27T08:00:00+01:00')),
      actif2359: m.concoursActif(P('2027-02-28T23:59:59+01:00')), actifFin: m.concoursActif(P('2027-03-01T00:00:00+01:00')) }; });
  ok(d.fin === '2027-02-28T23:00:00.000Z' && d.prix === 100, 'fin = 1er mars 0 h à Paris, prix 100 €', d);
  ok(d.j27 === 64 && d.j28matin === 1 && d.j27f === 2, 'jours restants (arrondis au-dessus) : 64 le 27/12 à midi (63,5), 2 le 27/02, 1 le 28/02', d);
  ok(d.actif2359 && !d.actifFin, 'actif jusqu\'au 28/02 23 h 59 59, fini le 1er mars à 0 h', d);
  const S = await p.evaluate(async () => { const m = await import('/src/concours.js'); const P = s => Date.parse(s);
    const f = s => { const t = P(s); return [new Date(m.finSaison(t)).toISOString(), m.saisonId(t), m.texteFinSaison(t)].join(' | '); };
    return [f('2026-12-27T12:00:00+01:00'), f('2027-01-31T23:59:59+01:00'), f('2027-02-01T00:00:00+01:00'), f('2027-02-28T23:59:59+01:00'),
      f('2027-03-31T23:59:59+02:00'), f('2027-04-01T00:00:00+02:00'), f('2027-10-31T23:59:59+01:00'), f('2027-12-15T12:00:00+01:00')]; });
  const SA = ['2027-01-31T23:00:00.000Z | 2027-01 | Fin de saison : 31 janvier', '2027-01-31T23:00:00.000Z | 2027-01 | Fin de saison : 31 janvier',
    '2027-02-28T23:00:00.000Z | 2027-02 | Fin de saison : 28 février', '2027-02-28T23:00:00.000Z | 2027-02 | Fin de saison : 28 février',
    '2027-03-31T22:00:00.000Z | 2027-03 | Fin de saison : 31 mars', '2027-04-30T22:00:00.000Z | 2027-04 | Fin de saison : 30 avril',
    '2027-10-31T23:00:00.000Z | 2027-10 | Fin de saison : 31 octobre', '2027-12-31T23:00:00.000Z | 2027-12 | Fin de saison : 31 décembre'];
  ok(JSON.stringify(S) === JSON.stringify(SA), 'saisons : fin = dernier jour du mois 23 h 59 59 à Paris (heure d\'été), id AAAA-MM, première le 31 janvier', S);
  const z0 = await etat(p);
  ok(/Fin de saison : 31 janvier/.test(z0.zone) && !/Nouvelle saison/.test(z0.zone), 'zone du rang : date de la prochaine fin de saison, pas de phrase', z0.zone);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('tc2-classe-saison:factice-essai')))).saison === '2027-01', 'première visite : saison notée, sans phrase');

  // 2. Connecté, écran Classée (PC)
  let e = await etat(p);
  ok(e.bouton?.vu && /28 février : 100 € à gagner/.test(e.bouton.texte), 'bouton dans la zone du rang', e.bouton);
  ok(e.bouton?.h >= 40, 'bouton : au moins 40 px de haut', e.bouton);
  ok(e.partout === 1, 'un seul bouton concours dans la page', e.partout);
  await p.click('#zoneRang [data-concours]'); await p.waitForTimeout(800);
  e = await etat(p);
  ok(e.fenetre && /Concours : 100 € à gagner/.test(e.fenetre.texte) && /Plus que \d+ jours/.test(e.fenetre.texte), 'fenêtre : titre et jours restants', e.fenetre);
  ok(/Le premier du classement le 28 février à 23 h 59 \(heure de Paris\) gagne 100 €/.test(e.fenetre?.texte), 'fenêtre : le premier gagne 100 €', e.fenetre);
  ok(e.fenetre?.place === 'Ta place au classement : 3', 'fenêtre : ma place (3e, lue au classement)', e.fenetre?.place);
  ok(e.fenetre?.lien === 'reglement-concours.html', 'fenêtre : lien vers le règlement', e.fenetre?.lien);
  ok(!e.ladder && !/Alpha|Beta/.test(e.fenetre?.texte), 'la liste du classement n\'est pas montrée', e);
  ok(e.fenetre?.croix?.vu, 'croix de fermeture visible', e.fenetre?.croix);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'fenetre-pc.png') });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(!(await etat(p)).fenetre, 'Échap ferme la fenêtre');
  await p.click('#zoneRang [data-concours]'); await p.waitForTimeout(500); await p.click('#concoursVoile .croix-accueil'); await p.waitForTimeout(300);
  ok(!(await etat(p)).fenetre, 'la croix ferme la fenêtre');
  await p.click('#zoneRang [data-concours]'); await p.waitForTimeout(500); await p.click('#concoursOk'); await p.waitForTimeout(300);
  ok(!(await etat(p)).fenetre, 'Fermer ferme la fenêtre');
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'bouton-pc.png') });
  ok(!err.length, 'aucune erreur (PC connecté)', err); await ctx.close();
}
// 3. Téléphone
{
  const { ctx, p, err } = await ouvrir({ compte: true, taille: 'tel' });
  let e = await etat(p);
  ok(e.bouton?.vu && e.bouton.x >= 0 && e.bouton.x + e.bouton.w <= e.large && e.bouton.h >= 40, 'téléphone : bouton visible, dans l\'écran, 40 px', e.bouton);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'bouton-tel.png') });
  await p.tap('#zoneRang [data-concours]'); await p.waitForTimeout(800);
  e = await etat(p);
  ok(e.fenetre?.place === 'Ta place au classement : 3' && e.fenetre?.croix?.vu, 'téléphone : fenêtre, ma place, croix', e.fenetre);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'fenetre-tel.png') });
  ok(!err.length, 'aucune erreur (téléphone)', err); await ctx.close();
}
// 3 bis. Nouvelle saison (fin de mois passée) : ancien rang 1400 (Diamant) gardé dans le jeu, le serveur dit 135 (Bois) après la baisse
for (const taille of ['pc', 'tel']) {
  const { ctx, p, err } = await ouvrir({ compte: true, taille, avant: { saison: '2026-12', points: 1400, cache: 1400 } });
  await p.waitForTimeout(1500);
  let e = await etat(p);
  ok(/Nouvelle saison : tu étais .*Diamant, tu repars .*Bois/.test(e.zone), taille + ' : phrase « Nouvelle saison : tu étais Diamant, tu repars Bois »', e.zone);
  const cache = await p.evaluate(() => [localStorage.getItem('tc2-classe-points:factice-essai'), JSON.parse(localStorage.getItem('tc2-classe-saison:factice-essai'))]);
  ok(cache[0] === '135' && cache[1]?.saison === '2027-01' && cache[1]?.points === 135, taille + ' : points du jeu remplacés par ceux du serveur (1400 ne remonte pas)', cache);
  ok(!/1400/.test(e.zone) && /Bois/.test(e.zone), taille + ' : la zone montre le rang d\'après la baisse', e.zone);
  const atteint = await p.evaluate(() => { const b = document.querySelector('#zoneRang [data-concours]'); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('[data-concours]') != null; });
  ok(atteint, taille + ' : avec la phrase, le bouton des 100 € reste atteignable (défilement)', atteint);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'saison-' + taille + '.png') });
  await p.reload(); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 }); await p.waitForTimeout(2500);
  e = await etat(p);
  ok(!/Nouvelle saison/.test(e.zone), taille + ' : la phrase ne revient pas au passage suivant', e.zone);
  ok(!err.length, 'aucune erreur (nouvelle saison, ' + taille + ')', err); await ctx.close();
}
// 3 ter. Fin de mois passée mais serveur pas encore fermé (mêmes points) : pas de phrase, réessayé plus tard
{
  const { ctx, p, err } = await ouvrir({ compte: true, avant: { saison: '2026-12', points: 135, cache: 135 } });
  await p.waitForTimeout(1500);
  const e = await etat(p), m = await p.evaluate(() => JSON.parse(localStorage.getItem('tc2-classe-saison:factice-essai')));
  ok(!/Nouvelle saison/.test(e.zone) && m.saison === '2026-12', 'baisse pas encore faite au serveur : pas de phrase, saison pas marquée vue', { zone: e.zone, m });
  ok(!err.length, 'aucune erreur (baisse pas faite)', err); await ctx.close();
}
// 4. Sans compte
{
  const { ctx, p, err } = await ouvrir({ compte: false });
  let e = await etat(p);
  ok(e.bouton?.vu && /Connecte-toi pour avoir un rang classé/.test(e.zone), 'sans compte : bouton présent aussi', e);
  await p.click('#zoneRang [data-concours]'); await p.waitForTimeout(800);
  e = await etat(p);
  ok(e.fenetre?.place === 'Connecte-toi pour avoir une place au classement.', 'sans compte : la fenêtre dit de se connecter', e.fenetre);
  ok(!err.length, 'aucune erreur (sans compte)', err); await ctx.close();
}
// 5. Anglais
{
  const { ctx, p, err } = await ouvrir({ compte: true, langue: 'en' });
  let e = await etat(p);
  ok(/February 28: €100 to win/.test(e.bouton?.texte), 'anglais : bouton', e.bouton);
  ok(/Season ends: January 31/.test(e.zone), 'anglais : fin de saison', e.zone);
  await p.click('#zoneRang [data-concours]'); await p.waitForTimeout(800);
  e = await etat(p);
  ok(/Contest: €100 to win/.test(e.fenetre?.texte) && /\d+ days left/.test(e.fenetre?.texte) && /wins €100/.test(e.fenetre?.texte) && /Read the rules/.test(e.fenetre?.texte)
     && e.fenetre?.place === 'Your place in the leaderboard: 3', 'anglais : fenêtre', e.fenetre);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'fenetre-pc-en.png') });
  ok(!err.length, 'aucune erreur (anglais)', err); await ctx.close();
}
// 6. Mode normal : pas de bouton (pas de bouton sur l'accueil)
{
  const { ctx, p, err } = await ouvrir({ compte: true, mode: 'normale' });
  const e = await etat(p);
  ok(!e.bouton && !(await p.evaluate(() => [...document.querySelectorAll('[data-concours]')].some(b => b.getClientRects().length))), 'mode normal : aucun bouton concours visible', e);
  ok(!err.length, 'aucune erreur (mode normal)', err); await ctx.close();
}
// 7. Interrupteur
{
  const { ctx, p, err } = await ouvrir({ compte: true, drapeau: '__SANS_CONCOURS' });
  const e = await etat(p);
  ok(!e.bouton && e.partout === 0 && /Rangs/.test(e.zone || '') && !/Fin de saison/.test(e.zone || ''), '__SANS_CONCOURS : zone du rang sans bouton ni date', e);
  ok(!err.length, 'aucune erreur (interrupteur)', err); await ctx.close();
}
ok(!bloques.size || [...bloques].every(h => h !== 'localhost'), `réseau : seulement localhost (coupés : ${[...bloques].join(', ') || 'aucun'})`);
await nav.close();
console.log(`${res.filter(Boolean).length}/${res.length} contrôles ok`);
process.exit(res.every(Boolean) ? 0 : 1);
