// Notes de mise à jour (27/12) : données (dates, deux langues, groupes, stats existantes, valeurs « après » = le jeu actuel)
// puis le jeu : bouton 📜 Nouveautés, point non lu, page (dernière note ouverte, date), croix, rechargement, anglais, interrupteur.
// Aucune connexion : comptes-config.js servi vide, tout ce qui n'est pas localhost est coupé.
//   node tests/notes-maj.mjs [chemin de playwright-core] [port] [dossier des captures]
import { spawnSync } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8168);
const CAPT = process.argv[4] || null;
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = [];
const ok = (c, nom, d) => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
// 29/12 : le nouveau réglage est actif partout ; les notes PLUS ANCIENNES se comparent au jeu de leur époque, relu dans un autre node avec ses trois interrupteurs.
const DORT = 'globalThis.__COUPS_AVANT_29_12 = globalThis.__DEGATS_ACHAT_AVANT_29_12 = globalThis.__PIECES_FORCE_AVANT_29_12 = true;';
const imp = f => import(pathToFileURL(path.join(R, f)).href);

// ---------- 1. Données ----------
const { NOTES, GROUPES_NOTES } = await imp('src/data/notes.js');
const st = await imp('src/stats.js');
const { AMELIO } = await imp('src/data/boutique.js');
const ids = new Set(st.STATS.map(s => s.id)), groupes = new Set(GROUPES_NOTES.map(g => g.id));
ok(NOTES.length >= 1, 'au moins une note');
ok(GROUPES_NOTES.every(g => g.icone && g.fr && g.en) && ['renforce', 'affaibli', 'modifie', 'nouveau'].every(g => groupes.has(g)), 'quatre groupes, fr et en');
const iso = /^\d{4}-\d{2}-\d{2}$/;
ok(NOTES.every(n => iso.test(n.date) && !isNaN(Date.parse(n.date + 'T00:00:00Z')) && new Date(n.date + 'T00:00:00Z').toISOString().slice(0, 10) === n.date), 'dates valides', NOTES.map(n => n.date));
ok(NOTES.every((n, i) => i === 0 || NOTES[i - 1].date >= n.date), 'la plus récente en premier');
ok(new Set(NOTES.map(n => n.id)).size === NOTES.length, 'identifiants uniques');
const lignes = NOTES.flatMap(n => n.lignes.map(x => ({ ...x, note: n.id })));
ok(NOTES.every(n => n.titre?.fr && n.titre?.en), 'titres fr et en');
ok(lignes.every(x => x.fr?.trim() && x.en?.trim() && x.fr !== x.en), 'chaque ligne en français et en anglais', lignes.filter(x => !x.fr || !x.en || x.fr === x.en));
ok(lignes.every(x => groupes.has(x.groupe)), 'groupes connus', lignes.filter(x => !groupes.has(x.groupe)));
ok(lignes.every(x => !x.stat || ids.has(x.stat)), 'stats existantes', lignes.filter(x => x.stat && !ids.has(x.stat)));
let PIECE = {}; try { ({ PIECE } = await imp('src/data/pieces.js')); } catch { /* rien */ }
ok(lignes.every(x => !x.piece || PIECE[x.piece]), 'pièces existantes', lignes.filter(x => x.piece && !PIECE[x.piece]));
ok(!lignes.some(x => /bot|triche|cheat|ordinateur|computer/i.test(x.fr + ' ' + x.en)), 'rien sur les bots ni la triche');
// Valeurs « après » de la note du 27/12 : le jeu actuel (un point, effet() de src/stats.js)
const n27 = NOTES.find(n => n.id === '2026-12-27'), L27 = s => n27.lignes.filter(x => x.stat === s).map(x => x.fr).join(' | ');
// 28/12 : ces valeurs sont celles d'AVANT l'équilibrage du 28/12, relues dans un autre node avec l'interrupteur ; la note du 28/12 est comparée au jeu actuel plus bas.
const AV = JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', `${DORT} globalThis.__EQUILIBRAGE_AVANT_28_12 = true; globalThis.__COUP_DIFFERENT_AVANT_28_12 = true; globalThis.__POUCE_AVANT_ELAN_28_12 = true; const s = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/stats.js')).href)}), b = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/data/boutique.js')).href)}); const ids = s.STATS.map(x => x.id); console.log(JSON.stringify({ eff: Object.fromEntries(ids.map(i => [i, s.effet(i, 1)])), prix: Object.fromEntries(ids.filter(i => b.AMELIO[i]).map(i => [i, [0, 1, 2].map(n => b.AMELIO[i].prix(n))])) }))`], { encoding: 'utf8' }).stdout);
const VX = JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', `${DORT}  const s = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/stats.js')).href)}), b = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/data/boutique.js')).href)}); const ids = s.STATS.map(x => x.id); console.log(JSON.stringify({ eff: Object.fromEntries(ids.map(i => [i, s.effet(i, 1)])), prix: Object.fromEntries(ids.filter(i => b.AMELIO[i]).map(i => [i, [0, 1, 2].map(n => b.AMELIO[i].prix(n))])) }))`], { encoding: 'utf8' }).stdout); // le jeu juste avant le 29/12
const eff = id => AV.eff[id];
const contient = (id, mot, val) => ok(L27(id).includes(val) && eff(id).includes(mot), `27/12 ${id} : « ${val} » = le jeu (${eff(id)})`, { note: L27(id), jeu: eff(id) });
contient('elan', '+13,5 cm/s', '+13,5 cm/s');
contient('pouce', '+10,8 %', '+10,8 %');
contient('prime', '+0,051 💰', '+0,051 💰');
contient('combo', '+0,066 💰', '+0,066 💰');
contient('lames', '+0,077 dégâts', '+0,077 dégât');
contient('arc', '0,13 dégâts', '0,13 dégât');
contient('laser', '0,1 dégâts', '0,1 dégât');
contient('amplification', '+0,23 dégât', '+0,23 dégât');
const prixS = AV.prix.souffle;
ok(prixS.join() === '12,21,33' && /4 → 12 💰.*7 → 21 💰.*11 → 33 💰/.test(L27('souffle')), `27/12 Second souffle : prix ${prixS.join(', ')}`, { prixS, note: L27('souffle') });
const dore = st.calculer({}).dorePlus;
ok(Math.abs(dore - 1.2) < 1e-9 && L27('chance').includes('+1,2 💰'), `27/12 gobelin doré : +${dore} 💰`);
const g30 = st.calculer({ glisse: 30 }).perteDepl;
ok(Math.round(g30 * 100) === 6 && L27('glisse').includes('6 %'), `27/12 Glisse à 30 points : ${Math.round(g30 * 1000) / 10} %`);

// Note « Équilibrage du 28 décembre » : avant = l'interrupteur, après = le jeu actuel
const n28 = NOTES.find(n => n.id === '2026-12-28-equilibrage-3'), L28 = s => n28.lignes.filter(x => x.stat === s).map(x => x.fr).join(' | ');
{ const { PRIX_PROPRE } = await import(pathToFileURL(path.join(R, 'src/data/pieces.js')).href), n = NOTES.find(x => x.id === '2026-12-29-feu-prix'); ok(n && Math.round((PRIX_PROPRE.feu / 2 - 1) * 100) === 30 && /30 %/.test(n.lignes[0].fr) && /30%/.test(n.lignes[0].en), '28/12 soir feu : prix + 30 %'); }
for (const s of ['puissance', 'feu', 'laser', 'amplification', 'precision', 'souffle']) { const a = AV.prix[s], b = s === 'feu' ? a.map(x => x * 2) : VX.prix[s], t = L28(s); // feu : × 2 le matin du 28/12, × 2,6 le soir (note à part)
  ok([0, 1, 2].every(i => t.includes(`${a[i]} → ${b[i]} 💰`)), `28/12 ${s} : prix ${a.join(', ')} → ${b.join(', ')}`, t); if (!['souffle', 'feu', 'laser', 'amplification'].includes(s)) ok(AV.eff[s] === VX.eff[s], `28/12 ${s} : effet inchangé`, [AV.eff[s], VX.eff[s]]); }
for (const [s, a, b] of [['poids', '4,4', '2,9'], ['critique', '2,2', '1,4'], ['blocage', '1,5', '1,4'], ['souffle', '0,15', '0,091']])
  ok(AV.eff[s].includes(a) && VX.eff[s].includes(b) && L28(s).includes(a) && L28(s).includes(b), `28/12 ${s} : ${a} → ${b}`, [AV.eff[s], VX.eff[s], L28(s)]);

// 28/12 soir : même coup partout. Lames en dégâts de duel ; Arc, Feu, Laser et Amplification comparés À LA VIE d'un gobelin (l'unité a changé)
const releve = pre => JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', `${DORT} ${pre}; const s = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/stats.js')).href)}), c = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/config.js')).href)}); const p = (i, n = 1) => s.calculer({ [i]: n }), v = c.CAFARDS.vieCafard(1, 1); console.log(JSON.stringify({ v, k: c.COMBAT.K_CAFARD_ROTATION, lames: s.plusCoupLames(p('lames')).duel, arc: c.DEGATS_BASE * p('arc').arc / v, laser: c.DEGATS_BASE * p('laser').laser / v, feu: s.FEU_REF.gobelin / v, amplification: p('amplification').amplification / v }))`], { encoding: 'utf8' }).stdout);
const RA = releve('globalThis.__EQUILIBRAGE_AVANT_28_12 = true; globalThis.__COUP_DIFFERENT_AVANT_28_12 = true'), RN = releve('');
ok(Math.abs(RA.lames - 0.09) < 0.001 && Math.abs(RN.lames - 0.052) < 0.001 && L28('lames').includes('+0,09 → +0,052'), '28/12 lames : 0,09 → 0,052 en duel', [RA.lames, RN.lames]);
ok(Math.abs(RN.arc / RA.arc - 0.9) < 0.001 && L28('arc').includes('−10 %'), '28/12 arc : −10 % par rapport à la vie des gobelins', RN.arc / RA.arc);
for (const s of ['feu', 'laser', 'amplification']) ok(Math.abs(RN[s] / RA[s] - 1) < 1e-9, `28/12 ${s} : effet inchangé par rapport à la vie des gobelins`, RN[s] / RA[s]);
ok(Math.round((RN.k / RA.k - 1) * 100) === 18 && Math.abs(RN.v / RA.v - RN.k / RA.k) < 1e-9 && RA.v === 3 && Math.round(RN.v * 10) === 35 && n28.lignes.some(x => x.groupe === 'modifie' && /18 %/.test(x.fr) && /3 → 3,5 PV/.test(x.fr)), '28/12 même coup : +18 %, vie 3 → 3,5 PV', [RA, RN]);

// Note « Coup de pouce » (28/12 soir) : un achat commun (3 points) en cm/s et prix des 4 premiers lots, avant (interrupteur) → après (le jeu)
{
  const mesure = av => JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', `${DORT} ${av ? 'globalThis.__POUCE_AVANT_ELAN_28_12 = true;' : ''} const s = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/stats.js')).href)}), b = await import(${JSON.stringify(pathToFileURL(path.join(R, 'src/data/boutique.js')).href)}); const cm = c => 100 * c.pouce * s.elanDeBase(); let n = 0; const lots = []; for (let i = 0; i < 4; i++) { lots.push(b.paquet(b.AMELIO.pouce, n, 'commune').prix); n += 3; } console.log(JSON.stringify({ cm: cm(s.calculer({ pouce: 3 })) - cm(s.calculer({})), pct: 100 * (s.calculer({ pouce: 3 }).pouce / s.calculer({}).pouce - 1), elan: 100 * (s.calculer({ elan: 3 }).vitesse / s.calculer({}).vitesse - 1), lots }))`], { encoding: 'utf8' }).stdout);
  const a = mesure(true), b = mesure(false), t = NOTES.find(n => n.id === '2026-12-29-pouce-elan')?.lignes.find(x => x.stat === 'pouce')?.fr || '', v = x => x.toFixed(1).replace('.', ',');
  ok(NOTES.some(n => n.id === '2026-12-29-pouce-elan'), 'note du Coup de pouce présente');
  ok(t.includes(`+${v(b.cm)} cm/s au lieu de +${v(a.cm)}`) && t.includes(`+${Math.round(b.pct)} % au lieu de +${Math.round(a.pct)} %`) && Math.abs(b.pct - b.elan) < 1e-6, `Coup de pouce : +${v(a.cm)} → +${v(b.cm)} cm/s par achat (${Math.round(a.pct)} → ${Math.round(b.pct)} %, Élan ${Math.round(b.elan)} %)`, { a, b, t });
  ok(a.lots.every((x, i) => t.includes(`${x} → ${b.lots[i]} 💰`)), `Coup de pouce : lots ${a.lots.join(' / ')} → ${b.lots.join(' / ')} 💰`, { a, b, t });
}

// ---------- 2. Le jeu ----------
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/src/comptes-config.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end("export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;"); }
  let f = path.join(R, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); });
}).listen(PORT);
const URL = `http://localhost:${PORT}/`;
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function contexte(o = {}) {
  const ctx = await nav.newContext({ viewport: o.viewport || { width: 1000, height: 650 }, deviceScaleFactor: 1, ...(o.ua ? { userAgent: o.ua, isMobile: true, hasTouch: true } : {}) });
  await ctx.route('**/*', rt => (new globalThis.URL(rt.request().url()).hostname === 'localhost' ? rt.continue() : rt.abort()));
  await ctx.addInitScript(({ stockage, init }) => {
    if (!sessionStorage.getItem('essai')) { sessionStorage.setItem('essai', '1'); localStorage.clear(); localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
      for (const [k, v] of Object.entries(stockage || {})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }
    if (init) globalThis[init] = true;
    addEventListener('DOMContentLoaded', () => { window.__ouvertures = 0; let v = null; new MutationObserver(() => { const e = document.getElementById('notesVoile'); if (e && e !== v) window.__ouvertures++; v = e; }).observe(document.body, { childList: true }); });
  }, { stockage: o.stockage, init: o.init || null });
  const p = await ctx.newPage(); p.setDefaultNavigationTimeout(120000); const err = []; p.on('pageerror', e => err.push(e.message));
  return { ctx, p, err };
}
const pret = async p => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); };
const aller = async p => { await p.goto(URL); await pret(p); await p.waitForTimeout(4000); };
const etat = p => p.evaluate(() => {
  const b = document.getElementById('boutonNotes'), pt = document.getElementById('pointNotes'), v = document.getElementById('notesVoile');
  const r = e => { if (!e) return null; const x = e.getBoundingClientRect(); return { w: Math.round(x.width), h: Math.round(x.height), vu: x.width > 0 && x.height > 0 && getComputedStyle(e).visibility !== 'hidden' }; };
  const d = v ? [...v.querySelectorAll('details.note-maj')] : [];
  const txt = e => [...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeName === 'IMG' ? n.alt : txt(n)).join(''); // émojis remplacés par des images
  return { bouton: b ? { ...r(b), texte: txt(b).trim(), libre: (() => { const x = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2)); })(),
      chevauche: ['entrainement', 'boutonLadder', 'discordAccueil', 'jouer', 'reglages'].filter(id => { const o = document.getElementById(id)?.getBoundingClientRect(), x = b.getBoundingClientRect(); return o && o.width && !(o.right <= x.left || o.left >= x.right || o.bottom <= x.top || o.top >= x.bottom); }) } : null, point: !!pt && !pt.classList.contains('cache') && r(pt)?.vu,
    voile: v ? { titre: txt(v.querySelector('h2')), notes: d.map(x => ({ open: x.open, date: x.querySelector('.note-date')?.textContent, titre: x.querySelector('summary b')?.textContent })),
      groupes: [...(d[0]?.querySelectorAll('.note-groupe h4') || [])].map(txt), lignes: d[0]?.querySelectorAll('li').length || 0,
      croix: r(v.querySelector('.croix-accueil')), fermer: r(v.querySelector('#notesOk')), premiere: txt(d[0]?.querySelector('li')) } : null,
    lue: localStorage.getItem('tc2-notes-maj-lue'), ouvertures: window.__ouvertures };
});
let VRAIE;
{ const { ctx, p } = await contexte(); await aller(p); VRAIE = await p.evaluate(() => JSON.parse(JSON.stringify(window.__tc2.save()))); await ctx.close(); }
const SAVE = { 'toupie-cafard-2-v1': { ...VRAIE, tutoFait: true, tutoRecompense: true, parties: 5 } };
const n0 = NOTES[0];
// 28/12 : groupes et première ligne attendus d'après la dernière note (elle n'a pas toujours les quatre groupes)
const groupes0 = GROUPES_NOTES.filter(g => n0.lignes.some(x => x.groupe === g.id)), attendus = l => groupes0.map(g => g.icone + ' ' + g[l]).join('|');

// a. Français, PC : point, rien ne s'ouvre seul, ouverture, dernière note ouverte, date, croix, lu, rechargement
{
  const { ctx, p, err } = await contexte({ stockage: SAVE });
  await aller(p);
  let e = await etat(p);
  ok(e.bouton?.vu && /Nouveautés/.test(e.bouton.texte) && e.bouton.h >= 40 && e.bouton.libre && !e.bouton.chevauche.length, 'PC : bouton 📜 Nouveautés visible, ≥ 40 px', e.bouton);
  ok(e.point === true && !e.voile && e.ouvertures === 0, 'PC : point non lu, aucune fenêtre ouverte toute seule', e);
  if (CAPT) { fs.mkdirSync(CAPT, { recursive: true }); await p.screenshot({ path: path.join(CAPT, 'accueil-pc.png') }); }
  await p.click('#boutonNotes'); await p.waitForTimeout(500);
  e = await etat(p);
  ok(e.voile?.titre === '📜 Nouveautés' && e.voile.notes[0]?.open && e.voile.notes.slice(1).every(x => !x.open), 'PC : page ouverte, dernière note dépliée, les autres repliées', e.voile);
  ok(e.voile?.notes[0]?.date === '27 décembre 2026' || n0.date !== '2026-12-27', 'PC : date en français', e.voile?.notes[0]);
  ok(e.voile?.groupes.join('|') === attendus('fr') && e.voile.lignes === n0.lignes.length, 'PC : les groupes de la note, toutes les lignes', e.voile);
  ok(e.voile?.croix?.vu && e.voile.croix.h >= 40 && e.voile.fermer?.h >= 40, 'PC : croix et Fermer ≥ 40 px', e.voile);
  ok(e.point === false && e.lue === n0.id, 'PC : lue, point éteint', e);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'notes-pc.png') });
  await p.click('#notesVoile .croix-accueil'); await p.waitForTimeout(300);
  e = await etat(p); ok(!e.voile, 'PC : la croix ferme la page');
  await p.reload(); await pret(p); await p.waitForTimeout(3000);
  e = await etat(p); ok(e.point === false && !e.voile, 'PC : après rechargement, point toujours éteint', e);
  ok(!err.length, 'PC : aucune erreur', err);
  await ctx.close();
}
// b. Note déjà lue mais plus ancienne : le point revient
{
  const { ctx, p } = await contexte({ stockage: { ...SAVE, 'tc2-notes-maj-lue': '2000-01-01' } });
  await aller(p); let e = await etat(p); ok(e.point === true, 'ancienne note lue : le point revient pour la nouvelle', e);
  await p.evaluate(() => document.getElementById('boutonLadder')?.classList.remove('cache')); await p.waitForTimeout(400); // joueur classé : 🏅 apparaît
  e = await etat(p); ok(e.bouton.libre && !e.bouton.chevauche.length, 'PC, 🏅 visible : le rond 📜 descend dessous', e.bouton); await ctx.close();
}
// c. Anglais, téléphone
{
  const { ctx, p, err } = await contexte({ stockage: { ...SAVE, 'tc2-langue': 'en' }, viewport: { width: 412, height: 839 }, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' });
  await aller(p);
  let e = await etat(p);
  ok(e.bouton?.vu && /What's new/.test(e.bouton.texte) && e.bouton.h >= 40 && e.bouton.libre && !e.bouton.chevauche.length, 'téléphone EN : bouton « What\'s new » ≥ 40 px', e.bouton);
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'accueil-telephone-en.png') });
  await p.click('#boutonNotes'); await p.waitForTimeout(500);
  e = await etat(p);
  ok(e.voile?.titre === "📜 What's new" && e.voile.notes[0]?.titre === n0.titre.en && e.voile.premiere === n0.lignes.find(x => x.groupe === groupes0[0].id)?.en, 'téléphone EN : page en anglais', e.voile);
  ok(e.voile?.notes[0]?.date === '27 December 2026' || n0.date !== '2026-12-27', 'téléphone EN : date en anglais', e.voile?.notes[0]);
  ok(e.voile?.groupes.join('|') === attendus('en'), 'téléphone EN : groupes en anglais', e.voile?.groupes);
  ok(e.voile?.croix?.h >= 40 && e.voile.fermer?.h >= 40, 'téléphone : croix et Close ≥ 40 px', e.voile);
  const deborde = await p.evaluate(() => { const x = document.querySelector('.notes-panneau').getBoundingClientRect(); return x.left < 0 || x.right > innerWidth + 1; });
  ok(!deborde, 'téléphone : la page tient dans la largeur');
  if (CAPT) await p.screenshot({ path: path.join(CAPT, 'notes-telephone-en.png') });
  await p.click('#notesOk'); await p.waitForTimeout(300); e = await etat(p); ok(!e.voile && e.point === false, 'téléphone : Close ferme, point éteint');
  ok(!err.length, 'téléphone : aucune erreur', err);
  await ctx.close();
}
// d. Français, téléphone (capture)
if (CAPT) {
  const { ctx, p } = await contexte({ stockage: SAVE, viewport: { width: 412, height: 839 }, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' });
  await aller(p); await p.click('#boutonNotes'); await p.waitForTimeout(500); await p.screenshot({ path: path.join(CAPT, 'notes-telephone.png') }); await ctx.close();
}
// e. Interrupteur
{
  const { ctx, p, err } = await contexte({ stockage: SAVE, init: '__SANS_NOTES_MAJ' });
  await aller(p); const e = await etat(p); ok(!e.bouton && !e.voile && !err.length, '__SANS_NOTES_MAJ : aucun bouton, aucune page', { e, err }); await ctx.close();
}
await nav.close(); srv.close();
const n = res.filter(Boolean).length; console.log(`\n${n}/${res.length} réussis`); process.exit(n === res.length ? 0 : 1);
