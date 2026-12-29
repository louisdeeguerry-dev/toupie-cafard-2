// Essais des notifications dans un vrai Chrome (27/12/2026) : node outils/notifications-navigateur.mjs [dossier-captures]
// Chrome séparé, profil vide, réseau bloqué sauf ce serveur local ; la fonction serveur « notifications » est FAUSSE (en mémoire, ici).
// Aucune vraie base, aucun vrai service d'envoi : l'abonnement auprès du service d'envoi (Google, Apple…) est simulé dans la page,
// et la notification fictive est remise au service worker par Chrome lui-même (DevTools : ServiceWorker.deliverPushMessage).
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire('D:/Projets/power clash/Sources/node_modules/playwright-core/package.json')('playwright-core');

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURES = process.argv[2] || '';
const PORT = 8142, B = 'http://localhost:' + PORT, FONCTION = '/functions/v1/notifications';
let ok = 0, ko = 0;
const verifier = (c, m) => { if (c) ok++; else { ko++; console.log('  ÉCHEC : ' + m); } };

// ---------------------------------------------------------------- serveur local (jeu + fausse fonction)
const { publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const jwk = publicKey.export({ format: 'jwk' });
const CLE_PUBLIQUE = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]).toString('base64url');
let V = null, fonction = 'presente', appels = [], lusIndex = 0, lusMain = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.glb': 'model/gltf-binary',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const serveur = http.createServer((q, r) => {
  const u = new URL(q.url, B); let p = decodeURIComponent(u.pathname);
  if (p === FONCTION) {
    if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
    let corps = ''; q.on('data', d => corps += d); q.on('end', () => {
      if (fonction === 'absente') { r.writeHead(404, { 'content-type': 'application/json' }); return r.end('{"erreur":"inconnue"}'); }
      const c = JSON.parse(corps || '{}'); appels.push(c);
      const rep = c.action === 'cle' ? { cle: CLE_PUBLIQUE } : { ok: true };
      r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(rep));
    }); return;
  }
  if (p.endsWith('/')) p += 'index.html';
  if (p === '/src/comptes-config.js') { // jamais la vraie base : adresse et clé vidées
    const t = fs.readFileSync(path.join(RACINE, p), 'utf8').replace(/(SUPABASE_URL|SUPABASE_CLE_PUBLIQUE) = '[^']*'/g, "$1 = ''");
    r.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); return r.end(t);
  }
  if (p === '/index.html') { // comme GitHub Pages (max-age=600) ; empreinte de main.js réglable pour simuler une publication
    lusIndex++; let t = fs.readFileSync(path.join(RACINE, p), 'utf8');
    if (V) t = t.replace(/src="src\/main\.js\?v=[0-9a-f]+"/, `src="src/main.js?v=${V}"`);
    r.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'max-age=600' }); return r.end(t);
  }
  if (p === '/src/main.js') lusMain.push(u.searchParams.get('v'));
  const f = path.join(RACINE, p);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': p.startsWith('/src/') ? 'no-store' : 'max-age=600' }); r.end(d); });
});
await new Promise(ok => serveur.listen(PORT, ok));

// Le service worker : contrôle du fichier lui-même (aucun fetch, aucun cache)
const sw = fs.readFileSync(path.join(RACINE, 'sw-notifications.js'), 'utf8').replace(/\/\/.*$/gm, '');
verifier(!/addEventListener\(\s*['"]fetch['"]/.test(sw) && !/onfetch/.test(sw), 'le service worker écoute « fetch »');
verifier(!/caches\b|CacheStorage|importScripts/.test(sw), 'le service worker utilise un cache');
verifier((sw.match(/addEventListener\(/g) || []).length === 3, 'le service worker a autre chose que install, push, notificationclick');

// ---------------------------------------------------------------- outils de page
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const PC = { viewport: { width: 1000, height: 650 }, deviceScaleFactor: 1 };
const TEL = { ...devices['Pixel 7'], deviceScaleFactor: 1 };
const IPHONE = { ...devices['iPhone 13'], deviceScaleFactor: 1 };

// Faux abonnement du service d'envoi (le vrai demande le réseau de Google / Apple) : gardé dans localStorage d'un rechargement à l'autre
function fauxAbonnement() {
  if (!window.PushManager) return;
  const K = '__faux-abonnement';
  const fabriquer = endpoint => ({ endpoint, expirationTime: null,
    toJSON() { return { endpoint, expirationTime: null, keys: { p256dh: 'BOr0Yl1Hh6m0mWQyq1aNcr2Fh2lGmLqMXuwvB6K6pXwB2GZ6pIa5MZTnsVbJ3rq0Bn5zAk8n2dT4b6Gc7M1o6Ak', auth: 'ZmF1eC1zZWNyZXQtMTY' } }; },
    async unsubscribe() { localStorage.removeItem(K); return true; } });
  PushManager.prototype.subscribe = async function (o) {
    const k = new Uint8Array(o.applicationServerKey); window.__cleRecue = btoa(String.fromCharCode(...k)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    window.__userVisibleOnly = o.userVisibleOnly;
    const e = 'https://fcm.googleapis.com/fcm/send/essai-' + Math.random().toString(36).slice(2); localStorage.setItem(K, e); return fabriquer(e);
  };
  PushManager.prototype.getSubscription = async function () { const e = localStorage.getItem(K); return e ? fabriquer(e) : null; };
}

async function ouvrir(opt, { langue = 'fr', parties = 1, tuto = true, ancien = false, installe = false, serveurLocal = true, sans = false, sansPush = false, avant = {} } = {}) {
  const ctx = await nav.newContext(opt), p = await ctx.newPage(), erreurs = [];
  p.on('pageerror', e => erreurs.push(e.message));
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  await ctx.addInitScript(({ adr, installe, sans, sansPush, ancien }) => {
    if (ancien) globalThis.__NOTIFS_INSTALLE_SEULEMENT = true;
    if (adr) globalThis.__NOTIF_ADRESSE = adr;
    if (sans) globalThis.__SANS_NOTIFICATIONS = true;
    if (installe) Object.defineProperty(navigator, 'standalone', { get: () => true });
    if (sansPush) { delete window.PushManager; delete window.Notification; }
  }, { adr: serveurLocal ? B + FONCTION : '', installe, sans, sansPush, ancien });
  await ctx.addInitScript(fauxAbonnement);
  await p.goto(B + '/?local'); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 });
  await p.evaluate(({ langue, parties, tuto, avant }) => {
    const k = 'toupie-cafard-2-v1', sv = window.__tc2.save(); sv.tutoFait = tuto; sv.tutoRecompense = tuto; sv.parties = parties; localStorage.setItem(k, JSON.stringify(sv)); // la sauvegarde du jeu lui-même (époque, collection…)
    localStorage.setItem('tc2-musique', '0'); localStorage.setItem('tc2-langue', langue);
    for (const [c, v] of Object.entries(avant)) localStorage.setItem(c, v);
  }, { langue, parties, tuto, avant });
  await recharger(p);
  return { ctx, p, erreurs };
}
async function recharger(p) {
  await p.reload(); await p.waitForFunction(() => window.__tc2?.save && document.getElementById('jouer'), null, { timeout: 90000 });
  await p.waitForTimeout(4500); // la fenêtre attend que l'accueil soit calme
}
const etat = p => p.evaluate(async () => {
  const b = document.getElementById('pNotifications'), pr = document.getElementById('notifPropose');
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration('./') : null;
  return { bouton: b && !b.classList.contains('cache') ? b.textContent : null, propose: document.getElementById('notifFenetre')?.textContent || null, bandeau: pr && !pr.classList.contains('cache') ? pr.textContent : null,
    sw: !!reg, controle: !!navigator.serviceWorker?.controller, abonnement: localStorage.getItem('tc2-notif-abonnement'),
    refus: localStorage.getItem('tc2-notif-refus'), note: document.getElementById('notifNote')?.classList.contains('cache') === false ? document.getElementById('notifNote').textContent : null };
});
const reglages = async p => { await p.evaluate(() => window.__tc2.allerA('parametres')); await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById('pNotifications').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); };
const capture = async (p, nom) => { if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, nom + '.png') }); };
const actions = () => appels.map(a => a.action);

// ---------------------------------------------------------------- 1. Serveur pas installé : le joueur ne voit rien
console.log('1. serveur absent');
for (const [nom, o] of [['sans adresse', { serveurLocal: false }], ['fonction 404', {}]]) {
  appels = []; fonction = nom === 'fonction 404' ? 'absente' : 'presente';
  const { ctx, p, erreurs } = await ouvrir(TEL, { installe: true, ...o });
  const e = await etat(p);
  verifier(!e.bouton && !e.propose && !e.sw, nom + ' : quelque chose s\'affiche ' + JSON.stringify(e));
  verifier(erreurs.length === 0, nom + ' : erreurs ' + erreurs.join(' | '));
  if (nom === 'sans adresse') verifier(appels.length === 0, 'sans adresse : appel au serveur');
  else { verifier(appels.length === 0, '404 : appels comptés alors que la fonction n\'existe pas'); await recharger(p);
    verifier(lusIndex > 0, ''); const n = appels.length; verifier(n === 0, '404 : revérifié plus d\'une fois par jour'); }
  await ctx.close();
}
fonction = 'presente';

// ---------------------------------------------------------------- 2. Interrupteur __SANS_NOTIFICATIONS
console.log('2. interrupteur');
{ appels = []; const { ctx, p } = await ouvrir(TEL, { installe: true, sans: true });
  const e = await etat(p); verifier(!e.bouton && !e.propose && !e.sw && appels.length === 0, '__SANS_NOTIFICATIONS : ' + JSON.stringify(e)); await ctx.close(); }

// ---------------------------------------------------------------- 3. Jamais au premier lancement / pas installé
console.log('3. quand proposer');
{ appels = []; const { ctx, p } = await ouvrir(TEL, { installe: true, parties: 0, tuto: false });
  let e = await etat(p); verifier(!e.propose, 'proposé sans aucune partie finie'); verifier(!!e.bouton, 'bouton des Réglages absent (téléphone, serveur présent)');
  await ctx.close(); }
{ const { ctx, p } = await ouvrir(TEL, { parties: 0, tuto: false }); // tutoriel pas fait
  let e = await etat(p); verifier(!e.propose, 'proposé avant la fin du tutoriel');
  // Tutoriel tout juste fini : écran de fin, 3 boîtes, puis accueil (le vrai tutoriel : tests/tuto-complet.mjs, cas tel-fr-notif)
  await p.evaluate(() => { const s = window.__tc2.save(); s.tutoFait = true; s.boites = 3; });
  await p.waitForTimeout(3500); e = await etat(p); verifier(!e.propose, 'proposé avant l\'ouverture des 3 boîtes');
  await p.evaluate(() => { window.__tc2.allerA('boutiqueMeta'); window.__tc2.save().boites = 0; });
  await p.waitForTimeout(3500); e = await etat(p); verifier(!e.propose, 'proposé dans la boutique');
  await p.evaluate(() => window.__tc2.allerA('menu'));
  await p.waitForTimeout(3500); e = await etat(p); verifier(!!e.propose, 'pas proposé au retour à l\'accueil après le tutoriel'); await ctx.close(); }
{ const { ctx, p } = await ouvrir(TEL, { parties: 3 }); // rattrapage, pas installé ; pas de réponse : la question reste, puis « non » : plus jamais
  let e = await etat(p); verifier(!!e.propose, 'rattrapage : pas proposé dans le navigateur');
  await recharger(p); e = await etat(p); verifier(!!e.propose, 'page rechargée sans répondre : question perdue');
  verifier(!e.sw && !actions().includes('abonner'), 'quelque chose d\'activé avant la réponse'); await ctx.close(); }
{ const { ctx, p } = await ouvrir(TEL, { parties: 3, avant: { 'tc2-notif-propose': '1' } }); // question déjà vue (ancien bandeau)
  const e = await etat(p); verifier(!e.propose, 'redemandé à un joueur déjà interrogé'); await ctx.close(); }
{ const { ctx, p } = await ouvrir(TEL, { parties: 3, avant: { 'tc2-notif-propose': '' } }); // ne recouvre rien
  await p.evaluate(() => { document.getElementById('notifFenetre')?.remove(); const v = document.createElement('div'); v.className = 'voile'; v.id = 'autre'; document.body.append(v); });
  await p.waitForTimeout(3500); let e = await etat(p); verifier(!e.propose, 'proposé par-dessus une autre fenêtre');
  await p.evaluate(() => { document.getElementById('autre').remove(); window.__tc2.demarrerTest(1); });
  await p.waitForTimeout(3500); e = await etat(p); verifier(!e.propose, 'proposé pendant une partie'); await ctx.close(); }
for (const installe of [false, true]) { const { ctx, p } = await ouvrir(TEL, { parties: 3, installe, ancien: true }); // ancien jeu
  const e = await etat(p); verifier(!e.propose && !!e.bandeau === installe, 'interrupteur ancien, installé=' + installe + ' : ' + JSON.stringify(e)); await ctx.close(); }

// ---------------------------------------------------------------- 4. Téléphone installé : proposition, oui, notification, toucher, désactivation
console.log('4. téléphone : oui, notification, toucher, arrêt');
{ appels = []; const { ctx, p, erreurs } = await ouvrir(TEL, { installe: true, parties: 1 });
  let e = await etat(p);
  verifier(e.propose && /missions du jour/.test(e.propose), 'proposition absente ' + JSON.stringify(e));
  verifier(!e.sw, 'service worker inscrit avant le oui');
  await capture(p, 'proposition-telephone');
  const taille = await p.evaluate(() => [...document.querySelectorAll('#notifFenetre .btn')].map(b => Math.round(b.getBoundingClientRect().height)));
  verifier(taille.length === 2 && taille[0] === taille[1], 'Oui et Non merci pas de la même hauteur : ' + taille);
  verifier(taille.every(h => h >= 40), 'boutons de la proposition < 40 px : ' + taille);
  await ctx.grantPermissions(['notifications'], { origin: B });
  await p.click('#notifFOui'); await p.waitForTimeout(1500);
  e = await etat(p); verifier(/C'est activé/.test(e.propose || ''), 'pas de « C\'est activé » : ' + e.propose);
  await p.waitForTimeout(3000); e = await etat(p);
  verifier(e.sw && e.abonnement && !e.propose, 'pas abonné après « Oui » ' + JSON.stringify(e));
  const ab = appels.find(a => a.action === 'abonner');
  verifier(ab && ab.langue === 'fr' && ab.fuseau && /^\d{4}-\d\d-\d\d$/.test(ab.jour) && ab.abonnement?.keys?.p256dh, 'abonnement envoyé incomplet ' + JSON.stringify(ab));
  verifier(await p.evaluate(k => window.__cleRecue === k && window.__userVisibleOnly === true, CLE_PUBLIQUE), 'clé du serveur pas transmise au service d\'envoi');
  // La proposition ne revient jamais
  await recharger(p); e = await etat(p); verifier(!e.propose && e.controle, 'après rechargement : ' + JSON.stringify(e));
  verifier(!actions().slice(2).includes('joue'), '« joue » renvoyé le jour même');
  // Notification fictive remise par Chrome au service worker
  const cdp = await ctx.newCDPSession(p); const regs = [];
  cdp.on('ServiceWorker.workerRegistrationUpdated', ev => regs.push(...ev.registrations));
  await cdp.send('ServiceWorker.enable'); await p.waitForTimeout(500);
  const reg = regs.find(r => r.scopeURL === B + '/');
  verifier(!!reg, 'inscription du service worker introuvable');
  const msg = { type: 'missions', titre: 'Toupie Royale', corps: '🎯 Tes missions du jour sont prêtes ! Viens les faire.', langue: 'fr' };
  // Chrome sans écran n'affiche ni ne garde les notifications (getNotifications() vide) : on note ce que le service worker
  // demande d'afficher, et toute erreur d'affichage.
  const worker = ctx.serviceWorkers().find(w => w.url().startsWith(B)) || await ctx.waitForEvent('serviceworker');
  await worker.evaluate(() => { self.__vues = []; const o = self.registration.showNotification.bind(self.registration); self.registration.showNotification = (t, op) => { self.__vues.push({ t, c: op.body, tag: op.tag, url: op.data?.url, icone: op.icon }); return o(t, op).catch(e => { self.__vues.push({ err: e.message }); }); }; });
  const vues = () => worker.evaluate(() => self.__vues.splice(0));
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: B, registrationId: reg.registrationId, data: JSON.stringify(msg) });
  await p.waitForTimeout(800);
  const notes = await vues();
  verifier(notes.length === 1 && notes[0].c === msg.corps && notes[0].tag === 'missions' && notes[0].url === B + '/' && /icone-192\.png$/.test(notes[0].icone), 'notification reçue : ' + JSON.stringify(notes));
  // Une 2e le même jour remplace la 1re (même tag), jamais d'empilement ; un message illisible donne le texte de secours
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: B, registrationId: reg.registrationId, data: 'pas du json' }); await p.waitForTimeout(800);
  const notes2 = await vues();
  verifier(notes2.length === 1 && notes2[0].tag === 'missions' && /missions du jour sont prêtes/.test(notes2[0].c), 'message illisible : ' + JSON.stringify(notes2));
  // Toucher : Chrome sans écran ne sait pas « toucher » une notification ; on rejoue l'événement dans le service worker,
  // en notant ce qu'il fait (jeu ouvert → mis au premier plan ; jeu fermé → ouvert à l'adresse du jeu)
  const toucher = ouvert => worker.evaluate(async ouvert => {
    const fait = []; const promesses = [];
    let fermee = false; const n = { tag: 'missions', data: { url: self.registration.scope }, close: () => { fermee = true; } };
    const ev = new Event('notificationclick'); ev.notification = n; // un vrai NotificationEvent exige une notification affichée
    ev.waitUntil = pr => promesses.push(pr);
    const avant = { matchAll: clients.matchAll, openWindow: clients.openWindow };
    if (!ouvert) clients.matchAll = async () => [];
    clients.openWindow = async u => { fait.push('ouvre ' + u); return null; };
    WindowClient.prototype.focus = async function () { fait.push('premier plan ' + this.url); return this; };
    self.dispatchEvent(ev); await Promise.all(promesses);
    Object.assign(clients, avant);
    return { fait, fermee };
  }, ouvert);
  const t1 = await toucher(true);
  verifier(t1.fait.length === 1 && t1.fait[0].startsWith('premier plan ' + B + '/') && t1.fermee, 'toucher, jeu ouvert : ' + JSON.stringify(t1));
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: B, registrationId: reg.registrationId, data: JSON.stringify(msg) }); await p.waitForTimeout(800); await vues();
  const t2 = await toucher(false);
  verifier(t2.fait[0] === 'ouvre ' + B + '/', 'toucher, jeu fermé : ' + JSON.stringify(t2));
  // Lendemain : « joue » envoyé une fois au lancement
  await p.evaluate(() => localStorage.setItem('tc2-notif-joue', '2000-01-01')); appels = [];
  await recharger(p); verifier(actions().filter(a => a === 'joue').length === 1, 'lendemain : joue = ' + actions());
  verifier(appels.find(a => a.action === 'joue')?.endpoint === (await etat(p)).abonnement, 'joue sans la bonne adresse');
  // Réglages : bouton activé, puis arrêt
  await reglages(p); e = await etat(p); verifier(/activé/.test(e.bouton || ''), 'Réglages : ' + e.bouton);
  await capture(p, 'reglages-telephone-active');
  appels = []; await p.click('#pNotifications'); await p.waitForTimeout(1200);
  e = await etat(p);
  verifier(/désactivé/.test(e.bouton || '') && !e.sw && !e.abonnement, 'arrêt : ' + JSON.stringify(e));
  verifier(actions().includes('desabonner'), 'arrêt : serveur pas prévenu');
  // Rallumer depuis les Réglages (permission déjà donnée)
  appels = []; await p.click('#pNotifications'); await p.waitForTimeout(1500);
  e = await etat(p); verifier(/activé/.test(e.bouton || '') && e.sw && actions().includes('abonner'), 'rallumage : ' + JSON.stringify(e));
  // Permission retirée dans le téléphone : au lancement suivant, tout est effacé (serveur compris)
  await ctx.clearPermissions(); appels = []; await recharger(p);
  e = await etat(p); verifier(!e.abonnement && !e.sw && actions().includes('desabonner'), 'permission retirée : ' + JSON.stringify(e));
  verifier(erreurs.length === 0, 'erreurs : ' + erreurs.join(' | '));
  await ctx.close(); }

// ---------------------------------------------------------------- 5. Refus
console.log('5. refus');
{ appels = []; const { ctx, p } = await ouvrir(TEL, { installe: true, parties: 2 });
  let e = await etat(p); verifier(!!e.propose, 'pas de proposition (refus)');
  await p.click('#notifFNon'); await p.waitForTimeout(300);
  e = await etat(p); verifier(!e.propose && e.refus === '1' && !e.sw && !actions().includes('abonner'), 'refus : ' + JSON.stringify(e));
  await recharger(p); e = await etat(p); verifier(!e.propose, 'redemandé après refus');
  verifier(/désactivé/.test(e.bouton || ''), 'bouton des Réglages après refus : ' + e.bouton);
  await ctx.close(); }
// Refus dans la fenêtre du navigateur (permission refusée) : on ne redemande plus, explication dans les Réglages
{ const { ctx, p } = await ouvrir(TEL, { installe: true, parties: 2 });
  await p.evaluate(() => { Notification.requestPermission = async () => 'denied'; });
  await p.click('#notifFOui'); await p.waitForTimeout(500);
  let e = await etat(p); verifier(e.refus === '1' && !e.sw && /ne les a pas autorisées/.test(e.propose || ''), 'permission refusée : ' + JSON.stringify(e));
  await p.click('#notifFNon'); await recharger(p); e = await etat(p); verifier(!e.propose, 'redemandé après le refus du navigateur');
  await p.evaluate(() => { Notification.requestPermission = async () => 'denied'; });
  await reglages(p); await p.click('#pNotifications'); await p.waitForTimeout(400);
  e = await etat(p); verifier(!!e.note && !e.sw, 'pas d\'explication après refus : ' + JSON.stringify(e));
  await ctx.close(); }

// ---------------------------------------------------------------- 6. Anglais
console.log('6. anglais');
{ appels = []; const { ctx, p } = await ouvrir(TEL, { installe: true, parties: 1, langue: 'en' });
  let e = await etat(p); verifier(/daily missions/.test(e.propose || ''), 'proposition en anglais : ' + e.propose);
  await ctx.grantPermissions(['notifications'], { origin: B }); await p.click('#notifFOui'); await p.waitForTimeout(4800);
  verifier(appels.find(a => a.action === 'abonner')?.langue === 'en', 'langue envoyée ≠ en');
  await reglages(p); e = await etat(p); verifier(/reminder: on/.test(e.bouton || ''), 'bouton en anglais : ' + e.bouton);
  await ctx.close(); }

// ---------------------------------------------------------------- 7. iPhone pas installé : renvoi au tutoriel
console.log('7. iPhone non installé');
{ const { ctx, p, erreurs } = await ouvrir(IPHONE, { installe: false, parties: 4 });
  let e = await etat(p); verifier(/installer le jeu/.test(e.propose || ''), 'iPhone non installé : ' + e.propose);
  await p.click('#notifFOui'); await p.waitForTimeout(700); e = await etat(p);
  verifier(!e.propose && !e.sw && /écran d'accueil/.test(e.note || '') && await p.evaluate(() => document.getElementById('installerPanneau').getClientRects().length > 0), 'iPhone, « Oui » : tutoriel pas ouvert ' + JSON.stringify(e));
  await recharger(p); e = await etat(p); verifier(!e.propose, 'iPhone : redemandé sans être installé');
  await reglages(p); e = await etat(p); verifier(/installe d'abord/.test(e.bouton || ''), 'iPhone : ' + e.bouton);
  await p.click('#pNotifications'); await p.waitForTimeout(500);
  e = await etat(p); const panneau = await p.evaluate(() => !document.getElementById('installerPanneau').classList.contains('cache'));
  verifier(panneau && /écran d'accueil/.test(e.note || '') && !e.sw, 'iPhone : tutoriel pas ouvert ' + JSON.stringify(e));
  await p.evaluate(() => document.getElementById('pNotifications').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200);
  await capture(p, 'iphone-non-installe');
  verifier(erreurs.length === 0, 'iPhone : erreurs ' + erreurs.join(' | '));
  await ctx.close(); }
{ const { ctx, p } = await ouvrir(IPHONE, { installe: true, parties: 4, avant: { 'tc2-notif-iphone': '1' } }); // installé ensuite : la vraie question, une fois
  let e = await etat(p); verifier(e.propose && !/installer le jeu/.test(e.propose), 'iPhone installé : ' + e.propose);
  await p.click('#notifFNon'); await recharger(p); e = await etat(p); verifier(!e.propose, 'iPhone installé : redemandé'); await ctx.close(); }

// ---------------------------------------------------------------- 8. Appareil sans notifications
console.log('8. sans notifications');
{ appels = []; const { ctx, p, erreurs } = await ouvrir(TEL, { installe: true, parties: 2, sansPush: true });
  const e = await etat(p); verifier(!e.bouton && !e.propose && appels.length === 0, 'sans notifications : ' + JSON.stringify(e));
  verifier(erreurs.length === 0, 'sans notifications : erreurs ' + erreurs.join(' | '));
  await ctx.close(); }

// ---------------------------------------------------------------- 9. PC : fenêtre, oui, puis bouton dans les Réglages
console.log('9. PC');
{ appels = []; const { ctx, p, erreurs } = await ouvrir(PC, { parties: 5 });
  let e = await etat(p); verifier(!!e.propose && !e.sw, 'PC : ' + JSON.stringify(e));
  await capture(p, 'proposition-pc');
  await ctx.grantPermissions(['notifications'], { origin: B });
  await p.click('#notifFOui'); await p.waitForTimeout(4800); await recharger(p);
  e = await etat(p); verifier(!e.propose && !!e.abonnement, 'PC, déjà abonné : ' + JSON.stringify(e));
  await reglages(p); e = await etat(p); verifier(/activé/.test(e.bouton || '') && e.sw, 'PC activation : ' + JSON.stringify(e));
  await capture(p, 'reglages-pc-active');
  verifier(erreurs.length === 0, 'PC : erreurs ' + erreurs.join(' | '));
  await ctx.close(); }

// ---------------------------------------------------------------- 10. Actualisation et empreintes ?v= : comme avant, service worker inscrit
console.log('10. nouvelle version vue tout de suite');
for (const avecSw of [false, true]) {
  V = null; const { ctx, p } = await ouvrir(TEL, { installe: true, parties: 1, avant: { 'tc2-notif-refus': avecSw ? '' : '1', 'tc2-notif-propose': '1' } });
  if (avecSw) { await ctx.grantPermissions(['notifications'], { origin: B }); await reglages(p); await p.click('#pNotifications'); await p.waitForTimeout(1500); await recharger(p); }
  const e = await etat(p); verifier(e.controle === avecSw, (avecSw ? 'avec' : 'sans') + ' service worker : contrôle = ' + e.controle);
  const avant = await p.evaluate(() => new URL(document.querySelector('script[type="module"][src*="src/main.js"]').src).searchParams.get('v'));
  V = 'f00dcafe'; lusMain = []; const lus = lusIndex;
  const vue = await p.evaluate(async () => { const m = await import(document.querySelector('script[type="module"][src*="src/main.js"]').src.replace(/main\.js\?v=.*/, 'actualisation.js'));
    return { auto: await m.nouvelleVersionAuto(), enLigne: await m.versionEnLigne() }; });
  verifier(vue.auto === 'f00dcafe' && vue.enLigne === 'f00dcafe', (avecSw ? 'avec' : 'sans') + ' SW : nouvelle version pas vue ' + JSON.stringify(vue));
  await recharger(p);
  const apres = await p.evaluate(() => new URL(document.querySelector('script[type="module"][src*="src/main.js"]').src).searchParams.get('v'));
  verifier(apres === 'f00dcafe' && avant !== apres && lusMain.includes('f00dcafe') && lusIndex > lus, (avecSw ? 'avec' : 'sans') + ' SW : après rechargement v=' + apres + ' main lus ' + lusMain);
  console.log('  ' + (avecSw ? 'avec' : 'sans') + ' service worker : ' + avant + ' → ' + apres + ' (index relu, main.js?v=' + lusMain.join(',') + ')');
  await ctx.close();
}
V = null;

await nav.close(); serveur.close();
console.log(`${ok} contrôles réussis, ${ko} échecs`);
process.exit(ko ? 1 : 0);
