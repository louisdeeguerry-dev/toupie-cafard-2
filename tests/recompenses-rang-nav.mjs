// Récompenses de fin de mois (29/12) dans le jeu : bouton et fenêtre « Récompenses » (sans compte, sans partie classée, chaque rang,
// anglais, PC 1000×650 et téléphone 390×800), remise de décembre avec horloge simulée (page.clock) : fenêtre, écrous / boîtes ajoutés
// une seule fois, rechargement, onglet ouvert pendant minuit, premier lancement. Compte et classé factices (localStorage),
// comptes-config.js servi vide, tout ce qui n'est pas localhost est coupé : jamais la vraie base.
//   node tests/recompenses-rang-nav.mjs [chemin de playwright-core] [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const CAPT = process.argv[3] || null; if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = [];
const ok = (c, nom, d) => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
const { chromium, devices } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const CONFIG = "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;";
const TAILLES = { pc: { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 }, tel: { ...devices['Pixel 7'], viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 } };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const bloques = new Set();
const P = s => Date.parse(s);
const AVANT = P('2026-12-29T15:00:00+01:00'), APRES = P('2027-01-01T00:00:05+01:00');

// o : { taille, compte, points (classé factice), parties, langue, heure, neuf (premier lancement : aucune sauvegarde) }
async function ouvrir(o) {
  const ctx = await nav.newContext(TAILLES[o.taille || 'pc']);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') { bloques.add(u.hostname); return rt.abort('blockedbyclient'); }
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: CONFIG });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.clock.install({ time: o.heure ?? AVANT });
  if (o.drapeau) await p.addInitScript(d => { globalThis[d] = true; }, o.drapeau);
  await p.addInitScript(o => { if (sessionStorage.getItem('fait')) return; sessionStorage.setItem('fait', '1'); localStorage.clear();
    localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0'); localStorage.setItem('tc2-langue', o.langue || 'fr');
    if (o.muet) localStorage.setItem('tc2-factice-muet', o.muet);
    if (o.compte) {
      const parties = o.parties ?? 3;
      localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { 'essai@exemple.test': { uid: 'factice-essai', email: 'essai@exemple.test', pseudo: 'Essai', mdp: 'essai' } }, sauvegardes: {} }));
      localStorage.setItem('tc2-factice-session', JSON.stringify('factice-essai'));
      if (parties) localStorage.setItem('tc2-classe-points:factice-essai', String(o.cache ?? o.points ?? 0));
      localStorage.setItem('tc2-factice-classe', JSON.stringify({ file: {}, matchs: {}, rang: { 'factice-essai': o.points ?? 0, a1: 300 }, pseudos: { 'factice-essai': 'Essai', a1: 'Alpha' }, parties: { 'factice-essai': parties, a1: 3 } }));
    }
  }, o);
  await p.goto('https://localhost/'); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 });
  if (!o.neuf) {
    await p.evaluate(() => { const s = __tc2.save(); s.tutoFait = true; s.tutoRecompense = true; s.mode = 'classee'; s.ecrous = 1000; s.boites = 0; delete s.recompensesMois; localStorage.setItem('toupie-cafard-2-v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 });
  }
  await p.waitForTimeout(3500);
  return { ctx, p, err };
}
const etat = p => p.evaluate(() => {
  const lire = e => { if (!e) return null; const c = e.cloneNode(true); c.querySelectorAll('img[alt]').forEach(i => i.replaceWith(i.alt)); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const vu = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bas: Math.round(r.bottom), vu: r.width > 0 && r.height > 0 }; };
  const b = document.querySelector('#zoneRang:not(.cache) [data-recompenses]'), v = document.getElementById('recompensesVoile'), m = document.getElementById('remiseRangVoile');
  const pan = v?.querySelector('.panneau');
  const s = __tc2.save();
  const c = document.querySelector('#zoneRang:not(.cache) [data-concours]');
  return { bouton: b ? { texte: lire(b), ...vu(b) } : null, concours: c ? vu(c) : null, partout: document.querySelectorAll('[data-recompenses]').length,
    fenetre: v ? { texte: lire(pan), lignes: pan.querySelectorAll('tr').length, actuel: lire(pan.querySelector('tr.actuel td')), panneau: vu(pan), ferme: vu(v.querySelector('#recompensesOk')), croix: vu(v.querySelector('.croix-accueil')) } : null,
    remise: m ? { texte: lire(m.querySelector('.panneau')), bouton: vu(m.querySelector('#remiseRangOk')) } : null,
    ecrous: s.ecrous, boites: s.boites, mois: s.recompensesMois || null, large: innerWidth, haut: innerHeight };
});
const ouvrirFenetre = async (p, tel) => { if (tel) await p.tap('#zoneRang [data-recompenses]'); else await p.click('#zoneRang [data-recompenses]'); await p.waitForTimeout(500); return etat(p); };
const fermer = async p => { await p.click('#recompensesOk'); await p.waitForTimeout(200); };

// 1. Sans compte (PC) : bouton et fenêtre, aucun rang mis en avant
{
  const { ctx, p, err } = await ouvrir({});
  let e = await etat(p);
  // PC 1000×650 : sans les récompenses, le bouton du concours finit déjà à 654 px (4 px sous le bord, mesuré le 29/12) ; même rangée : rien de plus bas
  ok(e.bouton?.vu && /Récompenses/.test(e.bouton.texte) && e.bouton.h >= 40 && e.bouton.bas <= e.haut + 4, 'sans compte : bouton « Récompenses », 40 px, pas plus bas que le concours d\'avant', e.bouton);
  ok(e.concours?.vu && e.concours.bas <= e.haut + 4 && e.concours.h >= 40 && e.concours.y === e.bouton.y, 'bouton du concours sur la même rangée, pas plus bas qu\'avant (PC 1000×650)', e.concours);
  ok(e.partout === 1, 'un seul bouton', e.partout);
  e = await ouvrirFenetre(p);
  ok(e.fenetre?.lignes === 8 && !e.fenetre.actuel, 'fenêtre : 8 rangs, aucun mis en avant', e.fenetre);
  ok(/Carton ?🔩 30 écrous/.test(e.fenetre?.texte) && /Argent ?🎁 1 boîte mystère/.test(e.fenetre.texte) && /Platine ?🎁 3 boîtes mystère/.test(e.fenetre.texte) && /Maître de la Toupie ?🔩 600 écrous/.test(e.fenetre.texte), 'fenêtre : montants affichés', e.fenetre?.texte);
  ok(/31 décembre à 23 h 59 \(heure de Paris\)/.test(e.fenetre?.texte) && /Joue une partie classée en ligne/.test(e.fenetre.texte), 'fenêtre : date de fin et invitation à jouer', e.fenetre?.texte);
  ok(e.fenetre?.panneau.bas <= e.haut && e.fenetre.ferme.h >= 40 && e.fenetre.croix?.vu && e.fenetre.croix.h >= 40, 'fenêtre : tient dans l\'écran, bouton Fermer et croix de 40 px', e.fenetre);
  await p.click('#recompensesVoile .croix-accueil'); await p.waitForTimeout(300);
  ok(!(await etat(p)).fenetre, 'la croix ferme la fenêtre');
  await ouvrirFenetre(p);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(!(await etat(p)).fenetre, 'Échap ferme la fenêtre');
  ok(!err.length, 'aucune erreur (sans compte)', err); await ctx.close();
}
// 2. Compte sans partie classée
{
  const { ctx, p, err } = await ouvrir({ compte: true, parties: 0 });
  const e = await ouvrirFenetre(p);
  ok(e.fenetre && !e.fenetre.actuel && /Joue une partie classée/.test(e.fenetre.texte), 'compte sans partie classée : aucun rang mis en avant', e.fenetre);
  ok(!err.length, 'aucune erreur (sans partie classée)', err); await ctx.close();
}
// 3. Chaque rang (PC), puis capture PC (Diamant)
{
  const RANGS = [[0, 'Carton'], [120, 'Bois'], [260, 'Bronze'], [460, 'Argent'], [720, 'Or'], [1010, 'Platine'], [1450, 'Diamant'], [1950, 'Maître de la Toupie']];
  const { ctx, p, err } = await ouvrir({ compte: true, points: 0 });
  const vus = [];
  for (const [pts, nom] of RANGS) {
    await p.evaluate(n => { localStorage.setItem('tc2-classe-points:factice-essai', String(n)); }, pts);
    const e = await ouvrirFenetre(p); vus.push([nom, e.fenetre?.actuel]);
    if (nom === 'Diamant' && CAPT) await p.screenshot({ path: path.join(CAPT, 'recompenses-pc.png') });
    await fermer(p);
  }
  ok(vus.every(([n, a]) => a && a.includes(n)), 'chaque rang : sa ligne est mise en avant', vus);
  ok(!err.length, 'aucune erreur (chaque rang)', err); await ctx.close();
}
// 4. Téléphone 390×800 (Or), puis anglais
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 720, taille: 'tel' });
  let e = await etat(p);
  ok(e.bouton?.vu && e.bouton.x >= 0 && e.bouton.x + e.bouton.w <= e.large && e.bouton.h >= 40 && e.bouton.bas <= e.haut, 'téléphone : bouton dans l\'écran, 40 px', e.bouton);
  ok(e.concours?.vu && e.concours.x + e.concours.w <= e.large && e.concours.bas <= e.haut, 'téléphone : bouton du concours dans l\'écran', e.concours);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'zone-tel.png') });
  e = await ouvrirFenetre(p, true);
  ok(e.fenetre?.actuel?.includes('Or') && e.fenetre.panneau.x >= 0 && e.fenetre.panneau.x + e.fenetre.panneau.w <= e.large, 'téléphone : fenêtre dans la largeur, Or mis en avant', e.fenetre);
  ok(e.fenetre?.ferme.bas <= e.haut && e.fenetre.ferme.h >= 40 && e.fenetre.croix?.vu, 'téléphone : Fermer visible sans défiler, 40 px, croix', e.fenetre);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'recompenses-tel.png') });
  ok(!err.length, 'aucune erreur (téléphone)', err); await ctx.close();
}
for (const taille of ['pc', 'tel']) {
  const { ctx, p, err } = await ouvrir({ compte: true, points: 1010, langue: 'en', taille });
  let e = await etat(p);
  ok(/Rewards/.test(e.bouton?.texte) && !/Récompenses/.test(e.bouton?.texte), `anglais (${taille}) : bouton`, e.bouton);
  e = await ouvrirFenetre(p, taille === 'tel');
  const t = e.fenetre?.texte || '';
  ok(/End-of-month rewards/.test(t) && /December 31 at 23:59/.test(t) && /\(Paris time\)/.test(t) && /Cardboard ?🔩 30 nuts/.test(t) && /Platinum ?🎁 3 mystery boxes/.test(t) && /Silver ?🎁 1 mystery box/.test(t) && /◀ you/.test(t), `anglais (${taille}) : fenêtre traduite`, t);
  ok(!/écrous|boîte|Fin du mois|heure de Paris|Récompense/.test(t), `anglais (${taille}) : aucun reste de français`, t);
  ok(!err.length, `aucune erreur (anglais ${taille})`, err); await ctx.close();
}

// 5. Remise de décembre : après minuit, une seule fois, rechargement
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 1450, heure: APRES });
  await p.waitForTimeout(2500);
  let e = await etat(p);
  ok(e.remise && /Fin de décembre/.test(e.remise.texte) && /Tu as fini 💎? ?Diamant|Tu as fini .*Diamant/.test(e.remise.texte) && /450 écrous/.test(e.remise.texte), 'remise : fenêtre « Fin de décembre · Diamant · 450 écrous »', e.remise);
  ok(e.ecrous === 1450 && e.mois?.['2026-12'] === 'Diamant', 'remise : +450 écrous, mois noté', e);
  ok(e.remise?.bouton?.h >= 40, 'remise : bouton de 40 px au moins', e.remise);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'remise-pc.png') });
  await p.click('#remiseRangOk'); await p.waitForTimeout(300);
  ok(!(await etat(p)).remise, 'remise : fermée par le bouton');
  await p.reload(); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 }); await p.waitForTimeout(5000);
  e = await etat(p);
  ok(!e.remise && e.ecrous === 1450, 'rechargement : pas de deuxième remise', e);
  e = await ouvrirFenetre(p);
  ok(/31 janvier à 23 h 59/.test(e.fenetre?.texte || '') && /Récompense de décembre reçue|Ton rang/.test(e.fenetre?.texte || ''), 'après la fin de décembre : la fenêtre passe à janvier', e.fenetre?.texte);
  const j = await p.evaluate(() => JSON.stringify(__tc2.save().origines || {}));
  ok(/rang_mois/.test(j), 'journal : ligne « rang_mois »');
  ok(!err.length, 'aucune erreur (remise)', err); await ctx.close();
}
// Or : 2 boîtes ; jamais joué en classée : rien
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 720, heure: APRES, taille: 'tel' });
  await p.waitForTimeout(2500);
  const e = await etat(p);
  ok(e.remise && /2 boîtes mystère/.test(e.remise.texte) && e.boites === 2 && e.ecrous === 1000, 'téléphone, Or : 2 boîtes ajoutées, écrous inchangés', e);
  ok(e.remise?.bouton?.bas <= e.haut, 'téléphone : bouton de la remise visible', e.remise);
  ok(!err.length, 'aucune erreur (Or)', err); await ctx.close();
}
{
  const { ctx, p, err } = await ouvrir({ compte: true, parties: 0, heure: APRES });
  await p.waitForTimeout(2500);
  const e = await etat(p);
  ok(!e.remise && e.ecrous === 1000 && e.boites === 0 && e.mois?.['2026-12'] === '', 'jamais joué en classée : rien donné, mois marqué', e);
  ok(!err.length, 'aucune erreur (sans partie)', err); await ctx.close();
}
// 6. Onglet ouvert pendant minuit : points de minuit, partie « gagnée » juste après ignorée
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 1390, heure: P('2026-12-31T23:59:45+01:00') });
  let e = await etat(p);
  ok(!e.remise && !e.mois, 'avant minuit : rien', e);
  await p.clock.runFor(20000); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = JSON.parse(localStorage.getItem('tc2-factice-classe')); b.rang['factice-essai'] = 1440; localStorage.setItem('tc2-factice-classe', JSON.stringify(b)); });
  await p.clock.runFor(3000); await p.waitForTimeout(1500);
  e = await etat(p);
  const inst = await p.evaluate(() => localStorage.getItem('tc2-recompense-instant:factice-essai'));
  ok(/"points":1390/.test(inst || '') && /2026-12/.test(inst || ''), 'minuit : points notés à l\'instant de la fin (1390)', inst);
  ok(e.remise && /Platine/.test(e.remise.texte) && e.boites === 3 && e.mois?.['2026-12'] === 'Platine', 'onglet ouvert à minuit : Platine (rang de minuit), 3 boîtes', e);
  ok(!err.length, 'aucune erreur (minuit)', err); await ctx.close();
}
// 6 bis. Remise pendant qu'une autre fenêtre est ouverte : gain donné, message gardé puis montré une fois à la fermeture
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 1450, heure: P('2026-12-31T23:59:45+01:00') });
  await p.click('#zoneRang [data-concours]'); await p.waitForTimeout(300);
  await p.clock.runFor(20000); await p.waitForTimeout(2500);
  let e = await etat(p);
  ok(e.ecrous === 1450 && !e.remise && await p.evaluate(() => !!document.getElementById('concoursVoile')), 'remise pendant la fenêtre du concours : 450 écrous donnés, message gardé', e);
  await p.click('#concoursOk'); await p.waitForTimeout(2500);
  e = await etat(p);
  ok(e.remise && /Diamant/.test(e.remise.texte), 'fenêtre fermée : le message apparaît', e.remise);
  await p.click('#remiseRangOk'); await p.waitForTimeout(4000);
  e = await etat(p);
  ok(!e.remise && e.ecrous === 1450, 'message montré une seule fois, gain une seule fois', e);
  ok(!err.length, 'aucune erreur (autre fenêtre)', err); await ctx.close();
}
// 6 ter. Serveur muet : la recherche classée part quand même (au bout de 6 s), points d'avant la partie notés ; récompense ensuite avec eux
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 1440, cache: 1390, heure: APRES, muet: 'classe_ladder' });
  let e = await etat(p);
  ok(!e.remise && !e.mois, 'serveur muet : pas de remise pour l\'instant', e);
  await p.click('#jouer'); await p.waitForTimeout(1500);
  const avant = await p.evaluate(() => !document.getElementById('rechercheClasse')?.classList.contains('cache'));
  await p.waitForTimeout(6500);
  const apres = await p.evaluate(() => ({ recherche: !document.getElementById('rechercheClasse')?.classList.contains('cache'), inst: localStorage.getItem('tc2-recompense-instant:factice-essai') }));
  ok(!avant && apres.recherche, 'recherche classée : attend la vérification, puis part au bout de 6 s malgré le serveur muet', { avant, apres });
  ok(/"points":1390/.test(apres.inst || ''), 'points connus avant la partie notés pour décembre (1390)', apres.inst);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'muet-recherche.png') });
  await p.evaluate(() => localStorage.removeItem('tc2-factice-muet'));
  await p.reload(); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 120000 }); await p.waitForTimeout(5000);
  e = await etat(p);
  // (les boîtes de rang atteint, autre récompense, arrivent aussi au rechargement : on compte celles du mois au journal)
  const j = await p.evaluate(() => ({ rangMois: (JSON.stringify(__tc2.save().origines || {}).match(/rang_mois/g) || []).length, boitesRang: __tc2.save().boitesRang }));
  ok(e.mois?.['2026-12'] === 'Platine' && e.remise && /Platine/.test(e.remise.texte) && /3 boîtes mystère/.test(e.remise.texte) && j.rangMois === 1 && e.boites === 3 + (j.boitesRang?.length || 0), 'serveur revenu (1440) : récompense avec les points d\'avant la partie (Platine, 3 boîtes, une seule ligne au journal)', { e, j });
  ok(!err.length, 'aucune erreur (serveur muet)', err); await ctx.close();
}
// 7. Premier lancement (aucune sauvegarde), après minuit : aucune fenêtre de remise, aucune erreur
{
  const { ctx, p, err } = await ouvrir({ neuf: true, heure: APRES });
  const e = await etat(p);
  ok(!e.remise && !e.mois, 'premier lancement : pas de remise', e);
  ok(!err.length, 'aucune erreur (premier lancement)', err); await ctx.close();
}
// 8. Interrupteur : ni bouton ni remise
{
  const { ctx, p, err } = await ouvrir({ compte: true, points: 1450, heure: APRES, drapeau: '__SANS_RECOMPENSES_RANG' });
  await p.waitForTimeout(2500);
  const e = await etat(p);
  ok(!e.bouton && !e.partout && !e.remise && e.ecrous === 1000 && !e.mois, '__SANS_RECOMPENSES_RANG : ni bouton ni remise', e);
  ok(!err.length, 'aucune erreur (interrupteur)', err); await ctx.close();
}

await nav.close();
ok(!bloques.size || [...bloques].every(h => h !== 'localhost'), 'rien n\'est sorti vers l\'extérieur (adresses coupées : ' + ([...bloques].join(', ') || 'aucune') + ')');
const n = res.filter(Boolean).length;
console.log(`\n${n}/${res.length} réussis`);
process.exit(n === res.length ? 0 : 1);
