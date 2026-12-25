// Boîtes de rang : jamais perdues au rechargement, jamais redonnées (25/12 soir), dans le vrai jeu, avec les comptes factices et le
// faux serveur du classé (rien dans la vraie base). Un seul compte (Alice) par contexte, comme un vrai appareil.
// La boîte vient de la recherche d'une partie classée (classe_rejoindre rend le meilleur total), la recherche est aussitôt annulée.
// Lancement : node tests/boites-rang-recharge.mjs <dossier de playwright-core>   (serveur sans comptes sur http://localhost:8124)
// Contrôles : 1. rechargement immédiat ; 2. deuxième appareil plus ancien (a : sans rien de neuf, b : conflit « garder cet appareil »,
// c : conflit « garder l'autre ») ; 3. coupure de réseau juste après la boîte ; 4. boîte ouverte puis rechargement (jamais redonnée).
import { createRequire } from 'node:module';
import { join } from 'node:path';

const dossier = process.argv[2];
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(join(dossier, 'package.json'))('playwright-core');
const URL_JEU = `http://localhost:${process.env.TC2_PORT || 8124}/?local&classe=1`;
const SAVE = 'toupie-cafard-2-v1', META = 'toupie-cafard-2-compte';
let ok = 0, ko = 0;
const verif = (c, txt, detail = '') => { if (c) ok++; else ko++; console.log((c ? '  ok ' : '  ÉCHEC ') + txt + (c ? '' : ' ' + JSON.stringify(detail))); };
const dodo = ms => new Promise(r => setTimeout(r, ms));
const nav = await chromium.launch({ channel: 'chrome', headless: true });

const pret = p => p.waitForFunction(() => window.__tc2?.save && window.__comptes && document.getElementById('jouer'), null, { timeout: 60000 });
const etat = p => p.evaluate(() => ({ boites: window.__tc2.save().boites, rangs: (window.__tc2.save().boitesRang || []).join() }));
const enLigne = p => p.evaluate(() => { const b = JSON.parse(localStorage.getItem('tc2-factice-base')); const s = b.sauvegardes['factice-alice']; return s && { version: s.version, boites: s.donnees.boites, rangs: (s.donnees.boitesRang || []).join() }; });
const lsTout = p => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
const points = async (p, n) => { for (let i = 0; i < 5; i++) { await dodo(1500); await ecrirePoints(p, n); await dodo(600); if (await p.evaluate(n => JSON.parse(localStorage.getItem('tc2-factice-classe')).rang['factice-alice'] === n, n)) return; } }; // un appel du jeu encore en cours réécrit la base factice
const ecrirePoints = (p, n) => p.evaluate(async n => { // la base du faux serveur est dans IndexedDB (copie lisible dans localStorage)
  const d = await new Promise(ok => { const r = indexedDB.open('tc2-factice-classe', 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => ok(r.result); });
  const lu = await new Promise(ok => { const q = d.transaction('b').objectStore('b').get('base'); q.onsuccess = () => ok(q.result ?? null); });
  const b = lu || JSON.parse(localStorage.getItem('tc2-factice-classe')); b.meilleur ||= {};
  b.rang['factice-alice'] = n; b.meilleur['factice-alice'] = Math.max(b.meilleur['factice-alice'] || 0, n);
  await new Promise(ok => { const tx = d.transaction('b', 'readwrite'); tx.objectStore('b').put(b, 'base'); tx.oncomplete = ok; }); d.close();
  localStorage.setItem('tc2-factice-classe', JSON.stringify(b)); }, n);
async function chercher(p) { // le serveur donne le meilleur total à la recherche ; on annule aussitôt
  await p.evaluate(() => document.getElementById('jouer').click());
  await p.waitForFunction(() => !document.getElementById('rechercheClasse')?.classList.contains('cache') || document.querySelector('.recherche:not(.cache)'), null, { timeout: 15000 }).catch(() => {});
  await dodo(2500);
  if (process.env.DEBUG) console.log('   chercher', await p.evaluate(() => [document.getElementById('rechercheClasse').className, window.__tc2.save().mode, window.__tc2.save().tutoFait, !!window.__comptes?.joueur]));
  await p.evaluate(() => document.getElementById('rechercheAnnuler')?.click()); await dodo(800);
}
async function appareil(depart, conflit = false) { // un contexte = un appareil ; depart : son stockage (sinon un compte Alice neuf)
  const ctx = await nav.newContext({ viewport: { width: 1000, height: 650 } });
  await ctx.addInitScript(d => {
    if (sessionStorage.getItem('__prep')) return; sessionStorage.setItem('__prep', '1');
    if (d) { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v); return; }
    localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0');
    localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { 'alice@example.com': { uid: 'factice-alice', email: 'alice@example.com', pseudo: 'Alice', mdp: 'x' } }, sauvegardes: {} }));
    localStorage.setItem('tc2-factice-session', JSON.stringify('factice-alice'));
    localStorage.setItem('tc2-factice-classe', JSON.stringify({ file: {}, matchs: {}, rang: { 'factice-alice': 0 }, pseudos: {}, meilleur: {} }));
  }, depart || null);
  if (process.env.DEBUG) await ctx.addInitScript(() => { globalThis.__CLASSE_TRACES = true; });
  if (process.env.ANCIEN) await ctx.addInitScript(() => { globalThis.__FUSION_RANG_SANS_BOITE = true; }); // ANCIEN=1 : ancienne fusion (le contrôle 2c doit échouer)
  const p = await ctx.newPage(); if (process.env.DEBUG) p.on('console', m => console.log('   console', m.text().slice(0, 200))); p.on('pageerror', e => console.log('  ERREUR JS', e.message));
  await p.goto(URL_JEU);
  if (conflit) { await p.waitForFunction(() => !document.getElementById('compteConflit')?.classList.contains('cache'), null, { timeout: 30000 }).catch(() => {}); return { ctx, p }; } // le jeu attend le choix
  await pret(p);
  if (!depart) { await p.evaluate(() => { const s = window.__tc2.save(); s.tutoFait = true; s.mode = 'classee'; }); await p.evaluate(() => window.__tc2.save().ecrous++); }
  return { ctx, p };
}
const sauverJeu = p => p.evaluate(k => { localStorage.setItem(k, JSON.stringify(window.__tc2.save())); window.dispatchEvent(new Event('online')); }, SAVE);

// ---- 1. Match fini puis rechargement immédiat
console.log('1. Rechargement immédiat');
const A = await appareil();
await sauverJeu(A.p); await dodo(6000); // première sauvegarde envoyée
const avantBoite = await lsTout(A.p), b0 = (await etat(A.p)).boites;
await points(A.p, 120); await chercher(A.p);
let e = await etat(A.p); verif(e.boites === b0 + 1 && e.rangs === 'Bois', 'la recherche donne la boîte Bois', e);
await A.p.reload(); await pret(A.p); // avant l'envoi (4 s)
e = await etat(A.p); verif(e.boites === b0 + 1 && e.rangs === 'Bois', 'rechargé aussitôt : la boîte est toujours là', e);
await dodo(6000); let L = await enLigne(A.p); verif(L?.rangs === 'Bois' && L.boites === b0 + 1, 'puis envoyée en ligne', L);
await chercher(A.p); e = await etat(A.p); verif(e.boites === b0 + 1, 'nouvelle recherche : pas de 2e boîte Bois', e);
const apresBoite = await lsTout(A.p);

// ---- 2. Deuxième appareil avec une sauvegarde plus ancienne
console.log('2. Deuxième appareil plus ancien');
const ancien = (pend) => ({ ...apresBoite, [SAVE]: avantBoite[SAVE], [META]: JSON.stringify({ ...JSON.parse(avantBoite[META]), enAttente: pend }) });
let B = await appareil(ancien(false)); // a : rien de neuf sur l'appareil 2 → il prend la version en ligne
e = await etat(B.p); verif(e.boites === b0 + 1 && e.rangs === 'Bois', 'a. appareil 2 sans changement : il reprend la boîte', e);
await chercher(B.p); e = await etat(B.p); verif(e.boites === b0 + 1, 'a. et ne la redonne pas', e); await B.ctx.close();
for (const [choix, txt] of [['conflitGarderIci', 'b. conflit, « garder cet appareil »'], ['conflitGarderAilleurs', 'c. conflit, « garder l\'autre »']]) {
  const d = ancien(true); const s = JSON.parse(d[SAVE]); s.ecrous += 5; d[SAVE] = JSON.stringify(s); // l'appareil 2 a joué de son côté
  B = await appareil(d, true);
  const vu = await B.p.evaluate(() => !document.getElementById('compteConflit')?.classList.contains('cache'));
  await B.p.evaluate(id => document.getElementById(id)?.click(), choix); await pret(B.p); await dodo(3000);
  e = await etat(B.p); verif(vu && e.boites === b0 + 1 && e.rangs === 'Bois', txt + ' : une boîte Bois, ni perdue ni en double', { vu, ...e });
  await B.p.reload(); await pret(B.p); await dodo(1000); e = await etat(B.p); verif(e.boites === b0 + 1 && e.rangs === 'Bois', txt + ' : toujours après rechargement', e);
  await chercher(B.p); e = await etat(B.p); verif(e.boites === b0 + 1, txt + ' : pas redonnée', e);
  await B.ctx.close();
}

// ---- 3. Coupure de réseau juste après la boîte
console.log('3. Coupure de réseau');
await points(A.p, 260);
await chercher(A.p);
e = await etat(A.p); verif(e.boites === b0 + 2 && e.rangs === 'Bois,Bronze', 'la recherche donne la boîte Bronze', e);
await A.p.evaluate(() => localStorage.setItem('tc2-factice-hors-ligne', '1'));
await A.p.reload(); await pret(A.p); await dodo(1000);
e = await etat(A.p); verif(e.boites === b0 + 2 && e.rangs === 'Bois,Bronze', 'rechargé hors ligne : la boîte Bronze reste', e);
await A.p.evaluate(() => { localStorage.removeItem('tc2-factice-hors-ligne'); window.dispatchEvent(new Event('online')); }); await dodo(3000);
L = await enLigne(A.p); verif(L?.rangs === 'Bois,Bronze' && L.boites === b0 + 2, 'réseau revenu : envoyée en ligne', L);

// ---- 4. Boîte ouverte puis rechargement : jamais redonnée
console.log('4. Boîte ouverte puis rechargement');
await A.p.evaluate(k => { const s = window.__tc2.save(); s.boites -= 2; localStorage.setItem(k, JSON.stringify(s)); }, SAVE); // ouverture simulée (comme ouverture3d.js : boites--)
await A.p.reload(); await pret(A.p);
e = await etat(A.p); verif(e.boites === b0 && e.rangs === 'Bois,Bronze', 'ouvertes puis rechargé : les rangs restent notés', e);
await chercher(A.p); e = await etat(A.p); verif(e.boites === b0, 'nouvelle recherche : rien de redonné', e);

await nav.close();
console.log(`${ok} / ${ok + ko} contrôles réussis`); process.exit(ko ? 1 : 0);
