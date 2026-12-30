// Parties classées ENTIÈRES jouées par le vrai jeu, sans fenêtre (25/12) : Playwright (playwright-core) + Chrome installé, sur
// localhost, avec le faux serveur du classé (src/classeFactice.js, comptes factices @example.com). Rien n'est injecté : les manches
// et les duels sont joués par la physique du jeu ; le pilote ne fait que ce que ferait un joueur pressé : cliquer Jouer, prendre
// la 1re augmente, cliquer « Prêt », mettre ⏩ ×3 ; les lancers partent tout seuls à la fin du temps (comme dans le jeu).
// Un contexte par scénario (sa propre « base » factice) ; deux joueurs = deux pages du même contexte, deux comptes (Bob dans
// sessionStorage). Le relais multijoueur est ?local (BroadcastChannel entre les pages du contexte).
// Lancement : node outils/classe-partie-auto.mjs <dossier de playwright-core> [scénarios…]   (serveur sur http://localhost:8124)
// Scénarios : solo, duo, hote-ferme, invite-ferme, avant (globalThis.__CLASSE_AVANT), gagne-seul, gagne-parti, gagne-regarde,
// boites-depart (25/12 : Alice sur PC part de 80 pts, Bob sur téléphone lit l'avertissement de départ puis quitte ; boîte du rang Bois).
// Sortie : un résumé par scénario. CAPTURES=dossier : 4 captures du scénario boites-depart.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';

const dossier = process.argv[2];
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(join(dossier, 'package.json'))('playwright-core');
const choix = process.argv.slice(3);
const URL_JEU = 'http://localhost:8124/?local&classe=1'; // classe=1 : nouveau classé (éteint par défaut)
const MAX_MS = 45 * 60000;
const t0 = Date.now(), s = () => Math.round((Date.now() - t0) / 1000);
const journal = [];
const note = (sc, txt) => { const l = `[${s()} s] ${sc} : ${txt}`; journal.push(l); console.log(l); };

const navigateur = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });

// Prépare une page : compte factice, sauvegarde (tutoriel fait, mode classée), puis recharge
async function preparer(ctx, compte, { avant = false, premier = false, vue = { width: 420, height: 760 }, base: depart = null } = {}) {
  const p = await ctx.newPage({ viewport: vue, deviceScaleFactor: 1 });
  await p.addInitScript(() => { globalThis.__CLASSE_TRACES = true; });
  p.on('pageerror', e => note(compte, 'ERREUR JS ' + e.message));
  p.on('console', m => { if (m.text().startsWith('[classe]')) note(compte, m.text()); });
  if (avant) await p.addInitScript(() => { globalThis.__CLASSE_AVANT = true; });
  await p.goto(URL_JEU, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 60000 });
  await p.evaluate(({ compte, premier, depart }) => {
    localStorage.setItem('tc2-comptes-factices', '1');
    if (premier) {
      localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: {
        'alice@example.com': { uid: 'factice-alice', email: 'alice@example.com', pseudo: 'Alice', mdp: 'x' },
        'bob@example.com': { uid: 'factice-bob', email: 'bob@example.com', pseudo: 'Bob', mdp: 'x' } }, sauvegardes: {} }));
      localStorage.setItem('tc2-factice-session', JSON.stringify('factice-alice'));
      localStorage.removeItem('tc2-factice-classe');
      if (depart) localStorage.setItem('tc2-factice-classe', JSON.stringify(depart));
    }
    if (compte === 'Bob') sessionStorage.setItem('tc2-factice-session', JSON.stringify('factice-bob'));
    const k = 'toupie-cafard-2-v1', sv = JSON.parse(localStorage.getItem(k) || '{}');
    sv.tutoFait = true; sv.mode = 'classee'; localStorage.setItem(k, JSON.stringify(sv));
    localStorage.setItem('tc2-musique', '0');
  }, { compte, premier, depart });
  await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 });
  await p.evaluate(() => { const sv = window.__tc2.save(); sv.tutoFait = true; sv.mode = 'classee'; }); // (la sauvegarde du compte a remplacé la locale)
  p.compte = compte;
  return p;
}
// Un tour de pilote : ce qu'un joueur pressé cliquerait ; renvoie l'état de la page
async function piloter(p) {
  if (p.isClosed()) return { ferme: true };
  return p.evaluate(() => {
    const vis = el => el && !el.classList.contains('cache') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const P = window.__tc2.partie, $ = id => document.getElementById(id);
    const aug = document.querySelector('.aug-carte'); if (vis(aug)) aug.click();
    if (vis($('pret'))) $('pret').click();
    const acc = $('accelerer'); if (vis(acc) && !/×3/.test(acc.textContent)) acc.click();
    const fin = $('fin'), fc = $('finClasse');
    return { phase: P.phase, type: P.type, mode: P.mode, recherche: vis($('rechercheClasse')) || vis($('barreRecherche')), etatRech: $('rechercheEtat')?.textContent,
      elimine: !!P.moi?.elimine, vies: P.moi?.vies, fin: vis(fin), finClasse: fc?.textContent || null, titreFin: vis(fin) ? $('finContenu')?.querySelector('h1')?.textContent : null,
      joueurs: P.joueurs?.length || 0, humains: (P.joueurs || []).filter(j => !j.bot).map(j => j.nom), menu: vis($('menu')) };
  }).catch(e => ({ erreur: e.message }));
}
const base = p => p.evaluate(() => JSON.parse(localStorage.getItem('tc2-factice-classe') || 'null'));
const dodo = ms => new Promise(r => setTimeout(r, ms));
const fini = e => e.ferme || (e.finClasse && /place|annulée|contest|non comptée/.test(e.finClasse) && !/compare/.test(e.finClasse));

// Joue jusqu'au bilan de chaque page (ou jusqu'à sa fermeture) ; evenement(e, p) : décisions du scénario
async function jouer(nom, pages, evenement = () => {}) {
  const vu = new Map();
  for (const p of pages) { await p.click('#jouer'); note(nom, `${p.compte} clique Jouer`); await dodo(1500); }
  const debut = Date.now();
  while (Date.now() - debut < MAX_MS) {
    let tous = true;
    for (const p of pages) {
      const e = await piloter(p);
      const cle = JSON.stringify([e.recherche, e.phase === 'jeu' || e.phase === 'presentation' ? 'jeu' : e.phase, e.type, e.elimine, e.fin, e.finClasse]);
      if (vu.get(p) !== cle) { vu.set(p, cle); note(nom, `${p.compte} : ${e.ferme ? 'page fermée' : e.recherche ? 'recherche (' + e.etatRech + ')' : `${e.type || ''} ${e.phase || ''}${e.elimine ? ' ÉLIMINÉ' : ''}${e.fin ? ' BILAN « ' + e.titreFin + ' » ' + (e.finClasse || '') : ''}`}`); }
      if (e.joueurs && !p.vuJoueurs) { p.vuJoueurs = true; note(nom, `${p.compte} : partie à ${e.joueurs} toupies, humains ${e.humains.join(', ')}`); }
      if (e.finClasse && /compare/.test(e.finClasse)) { p.attente ??= Date.now(); if (Date.now() - p.attente > 120000 && !p.releve) { p.releve = true; note(nom, `${p.compte} attend le serveur depuis 2 min : ` + JSON.stringify(resume(await base(p)))); } }
      await evenement(e, p);
      if (!fini(e)) tous = false;
    }
    if (tous) break;
    await dodo(1000);
  }
}

async function scenario(nom, f) {
  const ctx = await navigateur.newContext();
  try { const r = await f(ctx); note(nom, 'FIN ' + JSON.stringify(r)); return [nom, r]; }
  catch (e) { note(nom, 'ÉCHEC ' + e.message); return [nom, { echec: e.message }]; }
  finally { await ctx.close().catch(() => {}); }
}
// Ce que le faux serveur a reçu et décidé
const resume = b => b && Object.values(b.matchs).map(m => ({ etat: m.etat, humains: m.humains, pointsBots: m.pointsBots,
  votes: Object.fromEntries(Object.entries(m.votes).map(([k, v]) => [k, { places: v.p.join(','), fin: v.fin }])),
  joueurs: m.joueurs.filter(j => !j.bot).map(j => ({ place: j.place, qui: j.uid, rang: j.rang, points: j.points, abandon: !!j.abandon, sorti: !!j.sorti })) }));

// Scénarios « un humain gagne » (chef de projet, 25/12) : réglage DANS LE PILOTE seulement (rien dans le jeu, pas de
// classement injecté) : la toupie d'Alice ne perd jamais ses vies, les bots n'en gardent qu'une (ils tombent au 1er duel
// perdu, contre Alice ou entre eux), Bob n'en garde qu'une (éliminé tôt).
// (l'hôte tient les vies de tous : réglé sur sa page, par nom ; partie.moi aussi pour l'affichage)
const forcer = (p, q) => p.isClosed() ? null : p.evaluate(q => { const P = window.__tc2.partie; if (!P?.joueurs?.length || !P.multi) return; // (partie multijoueur : partie.mode n'est pas « classee »)
  for (const j of [...P.joueurs, P.moi]) { if (!j || j.elimine) continue;
    if (q.fort?.includes(j.nom) || (j === P.moi && q.moi === 'fort')) j.vies = Math.max(j.vies, 400);
    else if ((q.faible?.includes(j.nom) || (j.bot && q.bots)) && j.vies > 1) j.vies = 1; }
  // en plus, un bot perd sa dernière vie à chaque manche de duel (sinon, avec le lancer automatique, Alice perd ses duels et les derniers bots ne tombent jamais)
  if (q.bots && P.type === 'duel' && P.multi && window.__piloteManche !== P.multi.e) { const b = P.joueurs.find(j => j.bot && !j.elimine && j.vies > 0); if (b) { b.vies = 0; window.__piloteManche = P.multi.e; } } }, q).catch(() => null);
const complet = v => v && !v.places.split(',').some(x => x === '');
const capt = async (p, nom) => { if (process.env.CAPTURES && !p.isClosed()) await p.screenshot({ path: join(process.env.CAPTURES, nom + '.png') }).catch(() => {}); };
const S = {
  'boites-depart': () => scenario('boites-depart', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true, vue: { width: 1000, height: 650 }, base: { file: {}, matchs: {}, rang: { 'factice-alice': 80 }, meilleur: { 'factice-alice': 80 }, pseudos: {} } });
    const b = await preparer(ctx, 'Bob', { vue: { width: 412, height: 915 } });
    const boitesAvant = await a.evaluate(() => window.__tc2.save().boites || 0);
    const r = { boitesAvant };
    await jouer('boites-depart', [a, b], async (e, p) => {
      if (p === a) await forcer(p, { moi: 'fort', fort: ['Alice'], bots: true });
      if (p === b && !b.isClosed() && !r.avert && e.type === 'cafards' && e.phase === 'jeu' && !e.elimine && Date.now() - (b.t0 ??= Date.now()) > 60000) {
        r.avert = await b.evaluate(async () => { document.getElementById('quitter').click(); await new Promise(o => setTimeout(o, 2500));
          return document.getElementById('pauseTexte').textContent; });
        note('boites-depart', 'Bob ouvre le menu ⋯ : « ' + r.avert + ' »'); await capt(b, 'tel-avertissement');
        await b.click('#pauseQuitter'); note('boites-depart', 'Bob QUITTE'); await dodo(4000); await b.close();
      }
    });
    await dodo(3000);
    r.finClasse = await a.evaluate(() => document.getElementById('finClasse')?.innerHTML);
    r.apres = await a.evaluate(() => ({ boites: window.__tc2.save().boites, boitesRang: window.__tc2.save().boitesRang }));
    await capt(a, 'pc-bilan');
    await a.evaluate(() => document.querySelector('#finClasse [data-rangs]')?.click()); await dodo(800);
    r.tableau = await a.evaluate(() => document.querySelector('#rangsVoile')?.innerText);
    await capt(a, 'pc-rangs');
    const t = await ctx.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }); // téléphone : le même compte, le tableau des rangs
    await t.goto(URL_JEU, { waitUntil: 'load' }); await t.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 60000 });
    await dodo(8000); // l'accueil interroge le serveur : aucune boîte en plus (déjà reçue)
    r.telephone = await t.evaluate(() => ({ boites: window.__tc2.save().boites, boitesRang: window.__tc2.save().boitesRang }));
    await t.evaluate(() => { const el = document.createElement('button'); el.dataset.rangs = ''; document.body.appendChild(el); el.click(); el.remove(); }); await dodo(800);
    r.tableauTel = await t.evaluate(() => document.querySelector('#rangsVoile')?.innerText);
    await capt(t, 'tel-rangs');
    r.serveur = resume(await base(a));
    return r;
  }),
  'gagne-seul': () => scenario('gagne-seul', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true });
    await jouer('gagne-seul', [a], (e, p) => forcer(p, { moi: 'fort', fort: ['Alice'], bots: true }));
    const r = resume(await base(a)), v = r?.[0]?.votes?.[1];
    note('gagne-seul', `ENVOI : ${v?.places} (fin ${v?.fin}) → ${complet(v) ? '8 places' : 'INCOMPLET'}`);
    return r;
  }),
  'gagne-parti': () => scenario('gagne-parti', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true }), b = await preparer(ctx, 'Bob');
    await jouer('gagne-parti', [a, b], async (e, p) => {
      await (p === a ? forcer(p, { moi: 'fort', fort: ['Alice'], faible: ['Bob'], bots: true }) : null);
      if (p === b && !b.isClosed() && e.elimine) { note('gagne-parti', 'Bob éliminé : FERME LA PAGE'); await dodo(3000); await b.close(); }
    });
    await dodo(5000);
    const r = resume(await base(a)), v = r?.[0]?.votes || {};
    note('gagne-parti', `ENVOIS : Alice ${v[1]?.places} (fin ${v[1]?.fin}) / Bob ${v[2]?.places} (fin ${v[2]?.fin}) → Alice ${complet(v[1]) ? '8 places' : 'INCOMPLET'}`);
    return r;
  }),
  'gagne-regarde': () => scenario('gagne-regarde', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true }), b = await preparer(ctx, 'Bob');
    await jouer('gagne-regarde', [a, b], (e, p) => (p === a ? forcer(p, { moi: 'fort', fort: ['Alice'], faible: ['Bob'], bots: true }) : null));
    const r = resume(await base(a)), v = r?.[0]?.votes || {}, A = v[1]?.places, B = v[2]?.places;
    note('gagne-regarde', `ENVOIS : Alice ${A} (fin ${v[1]?.fin}) / Bob ${B} (fin ${v[2]?.fin}) → ${complet(v[1]) && A === B ? 'CONCORDENT sur les 8 places' : 'DIFFÉRENTS ou incomplets'}`);
    return r;
  }),
  solo: () => scenario('solo', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true });
    await jouer('solo', [a]);
    return resume(await base(a));
  }),
  duo: () => scenario('duo', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true }), b = await preparer(ctx, 'Bob');
    await jouer('duo', [a, b]);
    const r = resume(await base(a));
    const v = r?.[0]?.votes || {}, A = v[1]?.places, B = v[2]?.places;
    note('duo', `ENVOIS : Alice ${A} (fin ${v[1]?.fin}) / Bob ${B} (fin ${v[2]?.fin}) → ${A && A === B ? 'CONCORDENT sur les 8 places' : 'DIFFÉRENTS'}`);
    return r;
  }),
  'hote-ferme': () => scenario('hote-ferme', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true }), b = await preparer(ctx, 'Bob');
    let duels = 0;
    await jouer('hote-ferme', [a, b], async (e, p) => {
      if (p === a && !a.isClosed() && e.type === 'duel' && e.phase === 'jeu' && !p.enDuel) { p.enDuel = true; duels++; }
      if (p === a && e.type !== 'duel') p.enDuel = false;
      if (p === a && !a.isClosed() && duels >= 1 && e.type === 'cafards' && !e.elimine) { note('hote-ferme', 'Alice (hôte) FERME LA PAGE en plein match'); await a.close(); }
    });
    await dodo(100000); // le faux serveur la compte absente après 90 s
    return resume(await base(b).catch(() => null));
  }),
  'invite-ferme': () => scenario('invite-ferme', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true }), b = await preparer(ctx, 'Bob');
    await jouer('invite-ferme', [a, b], async (e, p) => {
      if (p === b && !b.isClosed() && e.elimine) { note('invite-ferme', 'Bob (invité) éliminé : FERME LA PAGE'); await dodo(3000); await b.close(); }
    });
    return resume(await base(a));
  }),
  avant: () => scenario('avant', async ctx => {
    const a = await preparer(ctx, 'Alice', { premier: true, avant: true });
    await a.click('#jouer'); await dodo(8000);
    const e = await piloter(a);
    return { recherche: e.recherche, mode: e.mode, phase: e.phase, type: e.type, joueurs: e.joueurs, attendu: 'ancien classé : partie locale tout de suite, sans recherche' };
  }),
};
const res = await Promise.all((choix.length ? choix : Object.keys(S)).map(n => S[n]()));
writeFileSync(process.env.SORTIE || 'classe-partie-auto.json', JSON.stringify({ resultats: Object.fromEntries(res), journal }, null, 1));
await navigateur.close();
console.log('TERMINÉ en', s(), 's');
