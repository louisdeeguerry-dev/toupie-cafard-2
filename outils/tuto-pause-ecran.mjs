// Essai à l'écran de la pause du Coup de pouce dans le tutoriel (28/12, Développeur). Chrome à part, sans fenêtre, faux site servi depuis ce dossier, réseau bloqué,
// sauvegarde neuve propre à ce Chrome. PC 1000×650 et Pixel 7, vrais gestes : pause ~1 s après le 1er lancer, tout est figé 10 s (usure, gobelins, minuteurs,
// caméra), trait trop court sans effet, geste réel → reprise dans la bonne direction ; fantôme = vrai trajet ; « Continuer », retournement, onglet caché, Quitter,
// rechargement, animations réduites, anglais, interrupteur. Le tutoriel jusqu'au bout : tests/tuto-complet.mjs.
// Lancement : node outils/tuto-pause-ecran.mjs <dossier de playwright-core> [dossier des captures]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [dossier, sortie = 'apercus/tuto-coup-de-pouce'] = process.argv.slice(2), { chromium, devices } = createRequire(path.join(dossier, 'package.json'))('playwright-core');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SORTIE = path.resolve(sortie); fs.mkdirSync(SORTIE, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const res = [], ok = (nom, c, d = '') => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d !== '' ? ' — ' + JSON.stringify(d) : ''}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true }), dors = ms => new Promise(r => setTimeout(r, ms));
async function essai(Q, tel, { langue = 'fr', G = {}, reduit = false } = {}, suite) {
  const ctx = await nav.newContext({ ...(tel ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } }), deviceScaleFactor: 1, reducedMotion: reduit ? 'reduce' : 'no-preference' });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'toupieroyale.fr') return rt.abort(); let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(R, p);
    if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' }); rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  try {
    await p.addInitScript(({ G, langue }) => { Object.assign(globalThis, G); localStorage.setItem('tc2-langue', langue); }, { G, langue });
    const cdp = tel ? await ctx.newCDPSession(p) : null, bout = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const trait = async (x, y, x2, y2, avant) => { const n = 8; if (tel) await bout('touchStart', x, y); else { await p.mouse.move(x, y); await p.mouse.down(); }
      for (let i = 1; i <= n; i++) { const a = x + (x2 - x) * i / n, b = y + (y2 - y) * i / n; if (tel) await bout('touchMove', a, b); else await p.mouse.move(a, b); await dors(20); } await avant?.(); if (tel) await bout('touchEnd'); else await p.mouse.up(); };
    const etat = () => p.evaluate(() => { const P = __tc2.partie, t = P.mesToupies?.[0], c = __sc.camera.position; return { pause: !!document.getElementById('pausePouce'), age: t?.age, rot: t?.rotation, x: t?.x, z: t?.z, vx: t?.vx, vz: t?.vz, tombe: t?.tombe, depuis: P.depuisLancer, jeu: P.tempsJeu, cam: [c.x, c.y, c.z], gob: __bugs.cafards.map(g => [g.x, g.z, g.vie]).flat(), guide: !!document.querySelector('#guide:not(.cache)'), fait: !!t?.pouceFait }; });
    const debut = async () => { await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 }); await dors(1500);
      await p.evaluate(async () => { const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = f => import(new URL(im[f] || f, location.origin + '/').href); window.__sc = await I('./src/scene.js'); window.__bugs = await I('./src/bugs.js'); window.__tp = await I('./src/tutoPouce.js'); document.getElementById('jouer').click(); });
      await p.waitForFunction(() => window.__lanceurEcran?.(), null, { timeout: 30000 }); await dors(1200); };
    const lancer = async (dx = 40) => { const l = await p.evaluate(() => window.__lanceurEcran()), v = p.viewportSize(); if (tel) await trait(l.x, l.y, l.x + dx, l.y); else { await p.mouse.move(l.x, l.y); await p.mouse.move(l.x + dx, l.y, { steps: 6 }); } await dors(250);
      await trait(v.width * 0.42, v.height * 0.5, v.width * 0.42 + 1, v.height * 0.5, () => dors(450)); return p.waitForFunction(() => __tc2.partie.mesToupies?.some(t => t.lancee), null, { timeout: 8000 }); };
    const attendrePause = () => p.waitForSelector('#pausePouce', { state: 'attached', timeout: 12000 }).then(() => true, () => false);
    await p.goto('https://toupieroyale.fr/'); await debut();
    await suite({ p, etat, trait, lancer, attendrePause, debut, tel, Q, photo: n => p.screenshot({ path: path.join(SORTIE, `${tel ? 'pixel7' : 'pc'}-${n}.png`) }) });
  } catch (e) { ok(`${Q} (plantage)`, false, e.message.slice(0, 400)); }
  ok(`${Q} : aucune erreur dans la page`, !err.length, err.slice(0, 3)); await ctx.close();
}
const images = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); // deux images du jeu, quelle que soit sa vitesse
const angle = (ax, az, bx, bz) => Math.acos(Math.max(-1, Math.min(1, (ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz))))) * 180 / Math.PI;
async function complet({ p, etat, trait, lancer, attendrePause, photo, Q }) {
  // 29/12 : rien ne dépend de la vitesse du PC (à 4 images/s, l'image qui suit le geste arrive après 250 ms) : on attend l'effet, les durées sont mesurées dans la page
  await p.evaluate(() => { const f = () => { const e = document.getElementById('pausePouce'), n = performance.now(); if (e) window.__debutPause ||= n; if (e?.querySelector('button')) window.__continuer = (n - __debutPause) / 1000; else requestAnimationFrame(f); }; f(); addEventListener('pointerup', () => { window.__leve = performance.now(); }, true); });
  await lancer(); ok(`${Q} : pause au 1er lancer`, await attendrePause()); await dors(100);
  const a = await etat(); ok(`${Q} : pause ~1 s après le départ, toupie debout, sans l'ancienne bulle`, a.age >= 0.35 && a.age < 1.3 && !a.tombe && !a.guide, { age: +a.age.toFixed(2) });
  for (const [n, f] of [['1-appui', 0.35], ['2-trait', 0.85], ['3-relache', 1.5], ['4-deplacement', 2.05]]) { await p.evaluate(f => { __tp._essaiPause.phase = f; }, f); await dors(50); await photo(n); }
  await dors(9000); const b = await etat();
  ok(`${Q} : tout est figé pendant ~10 s (rotation, place, élan, gobelins, minuteurs, caméra)`, ['rot', 'x', 'z', 'vx', 'vz', 'age', 'depuis', 'jeu', 'cam', 'gob'].every(k => JSON.stringify(a[k]) === JSON.stringify(b[k])), { rotation: [a.rot, b.rot], camera: Math.hypot(...a.cam.map((x, i) => x - b.cam[i])) });
  await p.waitForSelector('#pausePouce button', { timeout: 30000 }).catch(() => {}); const quand = await p.evaluate(() => window.__continuer);
  ok(`${Q} : « Continuer » vient au bout de 8 s d'horloge réelle, même sur un appareil lent`, quand > 7.9 && quand < 10.5, { secondes: +quand?.toFixed(2) });
  const c = await p.evaluate(() => { const r = document.querySelector('#pausePouce button')?.getBoundingClientRect(), d = document.querySelector('#pausePouce .pp-texte').getBoundingClientRect(); return { b: r && [r.left, r.top, r.right, r.bottom].map(Math.round), sous: r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).textContent, t: [d.left, d.top, d.right, d.bottom].map(Math.round) }; });
  ok(`${Q} : « Continuer » visible après 8 s, touchable, texte dans l'écran`, c.b && c.b[3] - c.b[1] >= 40 && c.sous === 'Continuer' && c.t[0] >= 0 && c.t[2] <= p.viewportSize().width, c); await photo('5-continuer');
  const v = p.viewportSize(), x = v.width * 0.35, y = v.height * 0.62; await trait(x, y, x + 12, y); await dors(200); await images(p); ok(`${Q} : trait trop court : la pause reste`, (await etat()).pause);
  // le sens montré est parlant partout : 40 départs (place, direction, vitesse) essayés pendant la pause, puis la toupie est remise en place
  const M = await p.evaluate(async () => { const t = __tc2.partie.mesToupies[0], g = { x: t.x, z: t.z, vx: t.vx, vz: t.vz }, L = [], image = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt((i % 8) / 8), b = i * 1.7, v = 0.1 + 0.125 * (i % 5); Object.assign(t, { x: r * Math.cos(a), z: r * Math.sin(a), vx: v * Math.cos(b), vz: v * Math.sin(b) }); __tp._essaiPause.plan = null; await image(); const P = __tp._essaiPause.plan; L.push([P.tourne * 180 / Math.PI, P.ecart * 180 / Math.PI, P.trajet]); }
    window.__vit = { vitesse: Math.hypot(g.vx, g.vz), poussee: (await import(new URL(JSON.parse(document.querySelector('script[type=importmap]').textContent).imports['./src/physics.js'] || './src/physics.js', location.origin + '/').href)).poussee(t) };
    Object.assign(t, g); __tp._essaiPause.plan = null; await image(); return L; });
  const col = k => M.map(l => l[k]).sort((x, y) => x - y).map(x => +x.toFixed(1)); ok(`${Q} : 40 départs : virage net, départ du côté du trait, trajet visible`, col(0)[0] >= 15 && col(1).at(-1) <= 75 && col(2)[0] >= 2, { faibles: M.map((l, i) => [i, ...l.map(Math.round)]).filter(l => l[1] < 15 || l[2] > 75 || l[3] < 2), 'virage min/médian (°)': [col(0)[0], col(0)[20]], 'écart max trait → départ (°)': col(1).at(-1), 'trajet min (rayons)': col(2)[0], ...await p.evaluate(() => window.__vit) });
  // secousse de caméra en cours quand la pause tombe : l'image ne tremble pas
  const S1 = await p.evaluate(async () => { __sc.secouer(0.02); const L = []; for (let i = 0; i < 20; i++) { await new Promise(r => requestAnimationFrame(r)); L.push(__sc.camera.position.x); } return Math.max(...L) - Math.min(...L); }); ok(`${Q} : secousse pendant la pause : caméra immobile`, S1 === 0, S1);
  // geste réel, le long du trait montré : direction = élan du moment + poussée ; et le fantôme avait montré ce chemin
  const plan = await p.evaluate(() => { const S = __tp._essaiPause, d = document.querySelector('.pp-trait'), P = S.plan; return { dx: P.dx, dz: P.dz, wx: P.c.wx, wz: P.c.wz, d: P.c.d, fin: P.c.pts.at(-1), n: P.c.pts.length }; });
  const pts = await p.evaluate(() => { const S = __tp._essaiPause, V = __sc.camera.position.constructor, r = document.querySelector('canvas').getBoundingClientRect(); return [S.plan.A, S.plan.B].map(([x, z]) => { const q = new V(x, 0, z).project(__sc.camera); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; }); });
  ok(`${Q} : le trait montré est dans l'écran`, pts.every(([X, Y]) => X > 0 && X < v.width && Y > c.t[3] && Y < v.height), pts.map(q => q.map(Math.round)));
  await p.evaluate(() => { const P = __tc2.partie, t = P.mesToupies[0]; window.__apres = null; const f = () => { if (t.pouceFait) { window.__apres ||= { vx: t.vx, vz: t.vz, rot: t.rotation }; } else requestAnimationFrame(f); }; f(); });
  await trait(...pts[0], ...pts[1]); await p.waitForFunction(() => window.__apres && !document.getElementById('pausePouce'), null, { timeout: 15000 }).catch(() => {}); const d = await p.evaluate(() => window.__apres), e = await etat(), bravo = await p.evaluate(() => document.getElementById('guideBravo')?.textContent);
  ok(`${Q} : geste réel → reprise, « Bien joué ! »`, !e.pause && e.fait && /Bien joué/.test(bravo || ''), { bravo });
  ok(`${Q} : la toupie part comme le fantôme l'a montré`, angle(d.vx, d.vz, plan.wx, plan.wz) < 3, { ecartDegres: +angle(d.vx, d.vz, plan.wx, plan.wz).toFixed(2), 'trait → départ (°)': +angle(plan.dx, plan.dz, plan.wx, plan.wz).toFixed(1), 'virage (°)': +angle(a.vx, a.vz, plan.wx, plan.wz).toFixed(1), 'trajet montré (cm)': +(100 * plan.d).toFixed(1) });
  await dors(120); await photo('6-reprise'); await p.waitForFunction(j => __tc2.partie.tempsJeu > j + 0.3, a.jeu, { timeout: 15000 }).catch(() => {}); const g = await etat(), reel = await p.evaluate(() => (performance.now() - __leve) / 1000);
  ok(`${Q} : le jeu a repris, minuteurs sans saut`, g.jeu > a.jeu + 0.3 && g.depuis - a.depuis < reel + 0.3, { minuteur: +(g.depuis - a.depuis).toFixed(2), 'temps réel depuis le geste': +reel.toFixed(2) }); // sans saut : la pause (plus de 10 s) n'est pas rattrapée
}
await essai('PC', false, {}, complet); await essai('Pixel 7', true, {}, complet);
await essai('Pixel 7, cas limites', true, {}, async ({ p, etat, trait, lancer, attendrePause, debut, photo, Q }) => {
  await lancer(-30); await attendrePause(); await p.setViewportSize({ width: 839, height: 412 }); await dors(3500); let e = await etat(); const v = await p.evaluate(() => { const t = __tc2.partie.mesToupies[0], V = __sc.camera.position.constructor, q = new V(t.x, 0.012, t.z).project(__sc.camera), a = document.querySelector('.pp-anneau'); return { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight, ax: +a.getAttribute('cx'), ay: +a.getAttribute('cy') }; });
  ok(`${Q} : téléphone retourné : toujours en pause, dessin sur la toupie`, e.pause && Math.hypot(v.x - v.ax, v.y - v.ay) < 2 && v.x > 0 && v.x < 839 && v.y > 0 && v.y < 412, v); await photo('7-paysage'); await p.setViewportSize({ width: 412, height: 839 }); await dors(3500);
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await dors(300); await p.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }); await dors(200);
  ok(`${Q} : onglet caché puis revenu : pause intacte`, (await etat()).pause);
  const cache = await p.evaluate(async () => { const S = __tp._essaiPause, dit = h => { if (h) Object.defineProperty(document, 'hidden', { value: true, configurable: true }); else delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); };
    dit(true); const a = S.attente; await new Promise(r => setTimeout(r, 2500)); const b = S.attente; dit(false); return b - a; });
  ok(`${Q} : le temps onglet caché ne compte pas dans les 8 s`, cache === 0, cache);
  await p.waitForSelector('#pausePouce button', { timeout: 12000 }); const r = await p.evaluate(() => { const r = document.querySelector('#pausePouce button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.touchscreen.tap(...r); await dors(500); await images(p); e = await etat();
  ok(`${Q} : « Continuer » : le jeu repart, geste encore possible, bulle d'avant`, !e.pause && !e.fait && e.guide, { guide: e.guide }); await trait(120, 520, 210, 470); await dors(200); await images(p); e = await etat(); ok(`${Q} : geste après « Continuer »`, e.fait && !e.pause);
  await p.reload(); await debut(); await lancer(); ok(`${Q} : rechargement : le tutoriel recommence avec sa pause`, await attendrePause()); await p.reload(); await debut(); await lancer(); ok(`${Q} : rechargement PENDANT la pause : rien de bloqué`, await attendrePause());
  await p.evaluate(() => document.getElementById('quitter').click()); await dors(400); ok(`${Q} : menu de pause ouvert : le dessin se cache`, await p.evaluate(() => document.getElementById('pausePouce')?.style.visibility === 'hidden'));
  const b = await p.evaluate(() => [...document.querySelectorAll('#pause button')].map(x => [x.id, x.textContent.trim()])); await p.evaluate(() => { const L = [...document.querySelectorAll('#pause button')]; (L.find(x => /quitter|abandonner/i.test(x.textContent)) || L.at(-1)).click(); }); await dors(1500);
  const f = await p.evaluate(() => ({ pause: !!document.getElementById('pausePouce'), active: __tc2.partie.active })); ok(`${Q} : Quitter pendant la pause : retour au menu, dessin retiré`, !f.pause && !f.active, { boutons: b, ...f });
});
await essai('PC, animations réduites, anglais', false, { langue: 'en', reduit: true }, async ({ p, lancer, attendrePause, photo, Q }) => {
  await lancer(); await attendrePause(); await dors(300); const L = () => p.evaluate(() => [...document.querySelectorAll('#pausePouce svg [transform], #pausePouce svg path[d]')].map(e => (e.getAttribute('transform') || '') + (e.getAttribute('d') || '')).join('|')), a = await L(); await dors(700); const b = await L();
  ok(`${Q} : dessin fixe, trait et fantôme visibles`, a === b && await p.evaluate(() => +document.querySelector('.pp-fantome').style.opacity > 0.5 && document.querySelector('.pp-trait').getAttribute('visibility') === 'visible'));
  const t = await p.evaluate(() => document.querySelector('.pp-texte').textContent); ok(`${Q} : texte traduit`, /Flick: draw a line/.test(t) && /Once per launch/.test(t), t); await photo('8-fixe-anglais');
});
await essai('PC, interrupteur', false, { G: { __TUTO_POUCE_SANS_PAUSE: true } }, async ({ p, etat, lancer, Q }) => { await lancer(); let vu = false, bulle = false; for (let i = 0; i < 25; i++) { const e = await etat(); vu ||= e.pause; bulle ||= e.guide; await dors(100); } ok(`${Q} : ancienne bulle, aucune pause`, !vu && bulle); });
await nav.close(); console.log(`${res.filter(Boolean).length}/${res.length} OK`); process.exit(res.every(Boolean) ? 0 : 1);
