// Essai relançable (25/12) : « Mot aux développeurs » (Réglages, src/comptes.js). Service de comptes FACTICE : le petit serveur
// ci-dessous sert une configuration vide (sinon, sur localhost, le jeu parle à la VRAIE base) ; aucun appel à Supabase.
//   node tests/mot-dev.mjs [chemin de playwright-core] [port]
// Vrais clics (souris PC 1000×650, doigt téléphone 412×839 puis clavier ouvert 412×480) : bouton caché par défaut, compte créé
// par l'écran, compteur, Envoyer, « Merci », limite de 3 par jour, double clic, panne réseau (texte gardé), sans compte,
// anglais, __MOT_DEV_AVANT.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2] || 'D:/Projets/power clash/Sources/node_modules/playwright-core';
const PORT = +(process.argv[3] || 8134);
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
const res = []; const ok = (nom, c, d) => { c = !!c; res.push(c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${d === undefined ? '' : '\n      ' + JSON.stringify(d)}`); };
const dodo = ms => new Promise(r => setTimeout(r, ms));
const vue = (p, id) => p.evaluate(id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect();
  return { vis: !e.closest('.cache') && r.width > 0, w: Math.round(r.width), h: Math.round(r.height), haut: Math.round(r.top), bas: Math.round(r.bottom), H: innerHeight, txt: e.textContent.trim(), dis: !!e.disabled }; }, id);
const messages = p => p.evaluate(() => JSON.parse(localStorage.getItem('tc2-factice-messages') || '[]'));

async function ouvrir(ctxOpt, { essai = true, langue = null, avant = false } = {}) {
  const ctx = await nav.newContext({ deviceScaleFactor: 1, ...ctxOpt }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(o => { if (o.avant) globalThis.__MOT_DEV_AVANT = true; if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1');
    localStorage.setItem('tc2-comptes-factices', '1'); if (o.essai) localStorage.setItem('tc2-mot-dev-essai', '1'); if (o.langue) localStorage.setItem('tc2-langue', o.langue); }, { essai, langue, avant });
  await p.goto(URL); await p.waitForFunction(() => window.__tc2?.save);
  return { ctx, p, err, appuyer: ctxOpt.hasTouch ? s => p.tap(s) : s => p.click(s) };
}
// (le bouton du menu ouvre ou referme les Réglages : on clique jusqu'à les voir, deux fois au plus)
const reglages = async o => { for (let k = 0; k < 2; k++) { if (await o.p.evaluate(() => document.getElementById('versionJeu').getClientRects().length > 0)) return; await o.p.evaluate(() => document.querySelector('[data-ecran="parametres"]').click()); await dodo(400); } };
async function creerCompte(o, email) {
  await o.p.evaluate(() => document.getElementById('compteInvite').click()); await o.p.waitForSelector('#compteEmail', { state: 'visible' });
  await o.p.evaluate(() => document.querySelector('.compte-onglet[data-onglet="inscription"]').click());
  await o.p.fill('#comptePseudo', 'Mot' + Math.random().toString(36).slice(2, 7)); await o.p.fill('#compteEmail', email); await o.p.fill('#compteMdp', 'essai-local-1');
  // compte créé : le jeu se recharge sur la sauvegarde du compte (ouvrirCompte)
  await Promise.all([o.p.waitForNavigation({ timeout: 15000 }), o.p.click('#compteValider')]); await o.p.waitForFunction(() => window.__tc2?.save); await dodo(500);
}
async function ecrire(o, texte) { await o.appuyer('#motDevTexte'); await o.p.fill('#motDevTexte', ''); await o.p.keyboard.type(texte); }

// 1. PC, souris : compte créé par l'écran, envoi, limite, double clic, panne
{ const o = await ouvrir({ viewport: { width: 1000, height: 650 } });
  await reglages(o);
  ok('1a sans compte : bouton visible (essai allumé), 44 px', (await vue(o.p, 'motDevBouton')).vis && (await vue(o.p, 'motDevBouton')).h >= 44, await vue(o.p, 'motDevBouton'));
  await o.appuyer('#motDevBouton');
  ok('1b sans compte : on propose de créer un compte, pas de zone de texte', (await vue(o.p, 'motDevCreer')).vis && !(await vue(o.p, 'motDevTexte')).vis);
  await o.appuyer('#motDevCreer'); await dodo(300);
  ok('1c « Créer un compte » ouvre l\'écran de compte', (await vue(o.p, 'comptePseudo')).vis && !(await vue(o.p, 'motDev')).vis);
  await o.p.click('#comptePlusTard');
  await creerCompte(o, 'mot-dev-pc@example.com');
  await reglages(o); if (CAP) await o.p.screenshot({ path: `${CAP}-apres-compte.png` }); await o.appuyer('#motDevBouton'); await dodo(200);
  const f0 = await o.p.evaluate(() => document.activeElement?.id);
  ok('1d connecté : zone de texte, focus dedans, compteur 0 / 1 000, Envoyer grisé', f0 === 'motDevTexte' && (await vue(o.p, 'motDevCompteur')).txt.replace(/\s/g, ' ') === '0 / 1 000' && (await vue(o.p, 'motDevEnvoyer')).dis,
     { f0, compteur: (await vue(o.p, 'motDevCompteur')).txt });
  ok('1e « N\'écris pas d\'informations personnelles. » affiché', (await vue(o.p, 'motDevPrive')).txt === 'N\'écris pas d\'informations personnelles.');
  await ecrire(o, '  abc ');
  ok('1f 3 caractères : Envoyer grisé', (await vue(o.p, 'motDevEnvoyer')).dis, (await vue(o.p, 'motDevCompteur')).txt);
  await ecrire(o, 'Super jeu, merci !');
  ok('1g texte valable : compteur 18 / 1 000, Envoyer actif', !(await vue(o.p, 'motDevEnvoyer')).dis && (await vue(o.p, 'motDevCompteur')).txt.startsWith('18'), (await vue(o.p, 'motDevCompteur')).txt);
  if (CAP) await o.p.screenshot({ path: `${CAP}-pc.png` });
  await o.p.dblclick('#motDevEnvoyer'); await o.p.waitForFunction(() => /Merci/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  let m = await messages(o.p);
  ok('1h double clic : UN message, « Merci, c\'est envoyé ! », zone vidée', m.length === 1 && (await vue(o.p, 'motDevEtat')).txt === 'Merci, c\'est envoyé !' && (await o.p.inputValue('#motDevTexte')) === '', { m: m.length, etat: (await vue(o.p, 'motDevEtat')).txt });
  ok('1i enregistré : joueur, texte, version, langue, date ; rien d\'autre', JSON.stringify(Object.keys(m[0]).sort()) === '["cree_le","joueur","langue","texte","version"]' && m[0].texte === 'Super jeu, merci !' && m[0].langue === 'fr', m[0]);
  await o.p.evaluate(() => localStorage.setItem('tc2-factice-hors-ligne', '1'));
  await ecrire(o, 'Message pendant une panne'); await o.p.click('#motDevEnvoyer'); await o.p.waitForFunction(() => /impossible/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  ok('1j panne réseau : message d\'erreur, texte gardé', (await o.p.inputValue('#motDevTexte')) === 'Message pendant une panne' && /impossible/.test((await vue(o.p, 'motDevEtat')).txt), (await vue(o.p, 'motDevEtat')).txt);
  await o.p.evaluate(() => localStorage.removeItem('tc2-factice-hors-ligne'));
  await o.p.click('#motDevEnvoyer'); await o.p.waitForFunction(() => /Merci/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  ok('1k réseau revenu : le même texte part', (await messages(o.p)).at(-1)?.texte === 'Message pendant une panne');
  await o.p.evaluate(() => localStorage.setItem('tc2-factice-sans-messages', '1'));
  await ecrire(o, 'Base sans la fonction'); await o.p.click('#motDevEnvoyer'); await o.p.waitForFunction(() => /pas encore ouverts/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  ok('1k bis base sans envoyer_message (PGRST202) : message clair, texte gardé, rien d\'enregistré', (await o.p.inputValue('#motDevTexte')) === 'Base sans la fonction' && /pas encore ouverts/.test((await vue(o.p, 'motDevEtat')).txt) && (await messages(o.p)).length === 2, (await vue(o.p, 'motDevEtat')).txt);
  await o.p.evaluate(() => localStorage.removeItem('tc2-factice-sans-messages'));
  await ecrire(o, 'Troisième message'); await o.p.click('#motDevEnvoyer'); await dodo(600);
  await ecrire(o, 'Quatrième message'); await o.p.click('#motDevEnvoyer'); await o.p.waitForFunction(() => /3 messages/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  ok('1l 4e message du jour : « limite », texte gardé, toujours 3 messages', (await messages(o.p)).length === 3 && (await o.p.inputValue('#motDevTexte')) === 'Quatrième message', (await vue(o.p, 'motDevEtat')).txt);
  await o.p.click('#motDevFermer');
  ok('1m Fermer ferme la fenêtre', !(await vue(o.p, 'motDev')).vis);
  await o.p.click('#motDevBouton');
  ok('1n rouverte : le texte non envoyé est toujours là (page ouverte)', (await o.p.inputValue('#motDevTexte')) === 'Quatrième message');
  ok('1o aucune erreur JS', !o.err.length, o.err);
  await o.ctx.close(); }

// 2. Téléphone, doigt, puis clavier ouvert (fenêtre réduite) : Envoyer reste visible
{ const o = await ouvrir({ viewport: { width: 412, height: 839 }, hasTouch: true, isMobile: true });
  await creerCompte(o, 'mot-dev-tel@example.com');
  await reglages(o); await o.appuyer('#motDevBouton');
  const b = await vue(o.p, 'motDevBouton'), e = await vue(o.p, 'motDevEnvoyer'), z = await vue(o.p, 'motDevTexte');
  ok('2a téléphone : Envoyer et Fermer de 44 px au moins, zone de texte large', e.h >= 44 && (await vue(o.p, 'motDevFermer')).h >= 44 && z.w >= 300, { e, z: z.w });
  await ecrire(o, 'Depuis mon téléphone, bravo');
  await o.p.setViewportSize({ width: 412, height: 480 }); await dodo(700); // clavier ouvert : il reste ~480 px
  const e2 = await vue(o.p, 'motDevEnvoyer');
  ok('2b clavier ouvert (412×480) : Envoyer reste à l\'écran', e2.haut >= 0 && e2.bas <= e2.H, e2);
  if (CAP) await o.p.screenshot({ path: `${CAP}-tel-clavier.png` });
  await o.appuyer('#motDevEnvoyer'); await o.p.waitForFunction(() => /Merci/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  ok('2c envoyé au doigt', (await messages(o.p)).length === 1 && (await vue(o.p, 'motDevEtat')).txt === 'Merci, c\'est envoyé !');
  await o.p.setViewportSize({ width: 412, height: 839 }); await dodo(300);
  if (CAP) await o.p.screenshot({ path: `${CAP}-tel.png` });
  ok('2d aucune erreur JS', !o.err.length, o.err);
  await o.ctx.close(); }

// 3. Anglais
{ const o = await ouvrir({ viewport: { width: 1000, height: 650 } }, { langue: 'en' });
  await creerCompte(o, 'mot-dev-en@example.com');
  await reglages(o); await o.appuyer('#motDevBouton');
  const txt = await o.p.evaluate(() => ['motDevBouton', 'motDevTitre', 'motDevPrive', 'motDevEnvoyer', 'motDevCompteur'].map(id => document.getElementById(id).textContent.trim()));
  ok('3a anglais : bouton, titre, avertissement, Send, compteur 0 / 1,000', /Note to the developers/.test(txt[0]) && /Note to the developers/.test(txt[1]) && txt[2] === 'Don\'t write any personal information.' && txt[3] === 'Send' && txt[4] === '0 / 1,000', txt);
  await ecrire(o, 'Great game!'); await o.p.click('#motDevEnvoyer'); await o.p.waitForFunction(() => /Thanks/.test(document.getElementById('motDevEtat').textContent), null, { timeout: 5000 }).catch(() => {});
  ok('3b « Thanks, it\'s sent! », langue en enregistrée', (await vue(o.p, 'motDevEtat')).txt === 'Thanks, it\'s sent!' && (await messages(o.p))[0]?.langue === 'en', (await vue(o.p, 'motDevEtat')).txt);
  await o.ctx.close(); }

// 4. Sans l'essai : constante MOT_DEV_ACTIF = true depuis le 25/12, bouton visible ; __MOT_DEV_AVANT l'éteint
{ const o = await ouvrir({ viewport: { width: 1000, height: 650 } }, { essai: false }); await reglages(o);
  ok('4a constante allumée (sans l\'essai) : bouton visible', (await vue(o.p, 'motDevBouton')).vis); await o.ctx.close(); }
{ const o = await ouvrir({ viewport: { width: 1000, height: 650 } }, { avant: true }); await reglages(o);
  ok('4b __MOT_DEV_AVANT : bouton caché', !(await vue(o.p, 'motDevBouton')).vis); await o.ctx.close(); }

await nav.close(); srv.close();
console.log(`${res.filter(Boolean).length} / ${res.length} ok`); process.exit(res.every(Boolean) ? 0 : 1);
