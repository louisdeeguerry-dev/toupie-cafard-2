// 28/12 (Louis) : 1) la pastille des missions ne compte que ce qu'on peut RÉCLAMER (une mission du mois réussie n'a rien à prendre : elle compte pour le bonus) ;
// 2) bouton « Installer le jeu » de l'accueil, sur ordinateur seulement. Chrome à part, sans fenêtre, réseau coupé, sauvegarde d'essai.
// Lancer : node tests/missions-installer.mjs <dossier playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie] = process.argv.slice(2), { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); if (sortie) fs.mkdirSync(sortie, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
let ko = 0; const ok = (n, c, d = '') => { if (!c) ko++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${n}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function cas(nom, opt, globales = {}) {
  const ctx = await nav.newContext({ ...opt, deviceScaleFactor: 1, timezoneId: 'Europe/Paris' });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return u.hostname.endsWith('.supabase.co') ? rt.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"essai"}' }) : rt.abort();
    let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p); return f.startsWith(R) && fs.existsSync(f) ? rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : rt.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(g => { Object.assign(globalThis, g); if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.setItem('tc2-langue', 'fr');
    localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ epoque: '2026-11-29a', monnaieVerifiee: 1, ecrous: 340, bureaux: ['bois'], terrains: [], terrain: 'aucun', tutoFait: true, tutoRecompense: true, parties: 12, victoires: 5, xp: 300, niveau: 5, boites: 0, collection: {}, equipe: {}, niveauxPieces: {} })); }, globales);
  await p.goto('https://toupieroyale.fr/'); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer') && window.__missions, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  return { ctx, p, err, photo: async n => sortie && p.screenshot({ path: path.join(sortie, `${nom}-${n}.png`) }) };
}
const pastilles = p => p.evaluate(() => ({ menu: [...document.querySelectorAll('.badge-missions')].map(b => b.textContent).join('|'), mois: document.querySelector('[data-periode="mois"] .badge')?.textContent || '', semaine: document.querySelector('[data-periode="semaine"] .badge')?.textContent || '', jour: document.querySelector('[data-periode="jour"] .badge')?.textContent || '' }));
// Finit la mission n° i du mois sans rien finir d'autre à réclamer : on écrit seulement dans la progression du mois
const finirMois = (p, combien) => p.evaluate(async k => { const url = performance.getEntriesByType('resource').map(r => r.name).find(n => /\/src\/missions\.js/.test(n)); const M = await import(url), s = window.__tc2.save(); M.missions('mois').slice(0, k).forEach(m => { s.missions.mois.prog[m.evt] = m.obj; }); window.__tc2.majAccueil(); return M.aReclamer(); }, combien);
const PC = { viewport: { width: 1280, height: 720 } }, TEL = devices['Pixel 7'];
await Promise.all([['pc', PC], ['tel', TEL]].map(async ([nom, opt]) => {
  const { ctx, p, err, photo } = await cas(nom, opt);
  try {
    // Succès et missions du jour déjà gagnés par la sauvegarde d'essai : on part de ce qu'il y a
    const base = await finirMois(p, 0), b0 = await pastilles(p);
    const un = await finirMois(p, 1), b1 = await pastilles(p);
    ok(`${nom} : une mission du mois réussie n'ajoute aucune pastille`, un === base && b1.mois === '' && b1.menu === b0.menu, { avant: b0, apres: b1 });
    await p.evaluate(() => { window.__tc2.allerA('missions'); }); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('[data-periode="mois"]').click()); await p.waitForTimeout(300);
    ok(`${nom} : elle est affichée « Réussie » et dit à quoi elle sert`, await p.evaluate(() => /Réussie/.test(document.getElementById('missionsListe').textContent) && /bonus/.test(document.getElementById('missionsListe').textContent)));
    await photo('mois');
    const tout = await finirMois(p, 3), b3 = await pastilles(p);
    ok(`${nom} : les 3 du mois réussies = 1 seule pastille, pour la boîte`, tout === base + 1 && b3.mois === '1', b3);
    await p.evaluate(() => document.querySelector('[data-bonus="mois"]').click()); await p.waitForTimeout(300);
    ok(`${nom} : la boîte réclamée, la pastille part`, (await pastilles(p)).mois === '');
    // semaine : une vraie récompense à prendre compte toujours
    await p.evaluate(async () => { const url = performance.getEntriesByType('resource').map(r => r.name).find(n => /\/src\/missions\.js/.test(n)); const M = await import(url), s = window.__tc2.save(), m = M.missions('semaine')[0]; s.missions.semaine.prog[m.evt] = m.obj; window.__tc2.majAccueil(); document.querySelector('[data-periode="semaine"]').click(); });
    ok(`${nom} : une mission de la semaine réussie garde sa pastille`, (await pastilles(p)).semaine === '1');
    await p.evaluate(() => document.querySelector('[data-reclamer]').click()); await p.waitForTimeout(300);
    ok(`${nom} : réclamée, la pastille part`, (await pastilles(p)).semaine === '');
    // Installer
    await p.evaluate(() => window.__tc2.allerA('menu')); await p.waitForTimeout(700);
    const vis = await p.evaluate(() => { const b = document.getElementById('installerAccueil'); if (!b) return null; const r = b.getBoundingClientRect(); const c = r.width ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null; return { l: r.width, h: r.height, x: r.x, y: r.y, dessus: !!c && b.contains(c) }; });
    if (nom === 'pc') {
      ok('pc : bouton Installer visible et cliquable à l\'accueil', vis && vis.l > 40 && vis.h >= 40 && vis.dessus, vis); await photo('accueil');
      await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { window.__demande = (window.__demande || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); dispatchEvent(e); });
      await p.click('#installerAccueil'); await p.waitForTimeout(300);
      ok('pc : un clic ouvre la demande d\'installation du navigateur', await p.evaluate(() => window.__demande === 1));
      await p.click('#installerAccueil'); await p.waitForTimeout(600);
      ok('pc : sans demande possible, il montre les étapes', await p.evaluate(() => document.body.dataset.page === 'parametres' && !document.getElementById('installerPanneau').classList.contains('cache'))); await photo('etapes');
      await p.evaluate(() => { window.__tc2.allerA('menu'); dispatchEvent(new Event('appinstalled')); }); await p.waitForTimeout(300);
      ok('pc : une fois installé, le bouton disparaît', await p.evaluate(() => !document.getElementById('installerAccueil').getBoundingClientRect().width));
    } else ok('tel : pas de bouton en plus à l\'accueil', !vis || !vis.l);
    ok(`${nom} : aucune erreur`, !err.length, err);
  } catch (e) { ok(`${nom} : essai interrompu`, false, e.message.slice(0, 300)); } finally { await ctx.close(); }
}));
await nav.close(); console.log(ko ? `${ko} échec(s)` : 'tout est bon'); process.exit(ko ? 1 : 0);
