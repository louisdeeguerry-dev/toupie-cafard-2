// 27/12/2026 (Louis : « regarder si on peut envoyer des notifications une fois que les gens installent le jeu sur leur téléphone.
// Si c'est le cas, mets des notifications. ») : rappel « tes missions du jour sont prêtes », au plus un par jour, vers 18 h chez le
// joueur, seulement s'il n'a pas ouvert le jeu ce jour-là, et plus rien après 3 rappels sans retour (serveur : docs/NOTIFICATIONS.md).
// - Rien ne s'affiche tant que la fonction serveur « notifications » n'est pas installée (elle répond à { action: 'cle' }).
// - Jamais au premier lancement : une fenêtre à l'accueil, UNE seule réponse demandée, une fois le tutoriel (et ses 3 boîtes) ou une partie
//   finis, jeu installé ou non (29/12, Louis : « demander à la fin du tutoriel […] et si elle clique sur oui, directement les activer ») ;
//   un bouton marche / arrêt dans les Réglages ; refus = on ne redemande plus. Marche sans compte.
// - Le service worker (sw-notifications.js) n'est inscrit que si le joueur active les notifications, et retiré s'il les coupe.
// Interrupteur : globalThis.__SANS_NOTIFICATIONS = true → aucun bouton, aucun appel, aucun service worker.
import { langue } from './i18n.js';
import { SUPABASE_URL, SUPABASE_CLE_PUBLIQUE, comptesConfigures } from './comptes-config.js';
import { appareil, estInstalle } from './installer.js';
import { jetonCompte } from './comptes.js';

// 29/12 : ancien bandeau, montré seulement dans le jeu installé : globalThis.__NOTIFS_INSTALLE_SEULEMENT = true
const INSTALLE_SEULEMENT = !!globalThis.__NOTIFS_INSTALLE_SEULEMENT;
export const SANS_NOTIFICATIONS = !!globalThis.__SANS_NOTIFICATIONS;
const L = (fr, en) => (langue === 'en' ? en : fr);
const CLE = { serveur: 'tc2-notif-cle', verifie: 'tc2-notif-verifie', refus: 'tc2-notif-refus', propose: 'tc2-notif-propose', iphone: 'tc2-notif-iphone', // iphone : « Oui » déjà répondu sur un iPhone pas installé
  abonnement: 'tc2-notif-abonnement', joue: 'tc2-notif-joue' };
const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* stockage plein ou bloqué */ } };
const local = () => ['localhost', '127.0.0.1'].includes(location.hostname);
// Adresse de la fonction serveur ; en local seulement, les essais peuvent la remplacer par un faux serveur (outils/notifications-navigateur.mjs)
const adresse = () => (local() && globalThis.__NOTIF_ADRESSE) || (comptesConfigures() ? SUPABASE_URL + '/functions/v1/notifications' : '');
// Jour du joueur, comme les missions (src/missions.js : elles changent à minuit, heure locale)
export const jourLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fuseau = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };
const deB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

// Ce que l'appareil sait faire. iPhone : seulement le jeu installé sur l'écran d'accueil (iOS 16.4 et plus).
export const supporte = () => isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const iphoneNonInstalle = () => appareil === 'ios' && !estInstalle();
export const abonne = () => !!lire(CLE.abonnement);

async function appeler(corps) {
  const jeton = corps.action === 'abonner' ? await jetonCompte().catch(() => null) : null; // lié au compte seulement si connecté
  const r = await fetch(adresse(), { method: 'POST', body: JSON.stringify(corps), headers: { 'content-type': 'application/json',
    ...(SUPABASE_CLE_PUBLIQUE ? { apikey: SUPABASE_CLE_PUBLIQUE } : {}), ...(jeton ? { authorization: 'Bearer ' + jeton } : {}) } });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(j?.erreur || 'http ' + r.status), { code: j?.erreur, status: r.status });
  return j;
}

// Serveur installé ? Sa clé publique d'envoi, gardée une fois connue (elle ne change pas). Absent : on revérifie au plus une fois par jour.
let cleServeur = lire(CLE.serveur) || '';
async function serveurPret() {
  if (SANS_NOTIFICATIONS || !adresse()) return '';
  if (cleServeur) return cleServeur;
  if (lire(CLE.verifie) === jourLocal()) return '';
  ecrire(CLE.verifie, jourLocal());
  try { const c = (await appeler({ action: 'cle' }))?.cle; if (typeof c === 'string' && deB64u(c).length === 65) { cleServeur = c; ecrire(CLE.serveur, c); } }
  catch { /* fonction pas installée (404) ou réseau : le joueur ne voit rien */ }
  return cleServeur;
}

const inscription = () => navigator.serviceWorker.getRegistration('./');

// Activer : à appeler DANS le toucher du joueur (iPhone l'exige pour demander la permission). Renvoie true si c'est fait.
export async function activer() {
  if (!supporte() || !cleServeur) return false;
  const permission = await Notification.requestPermission(); // en premier : rien d'autre ne doit passer avant, sinon le toucher « expire »
  if (permission !== 'granted') { ecrire(CLE.refus, '1'); return false; }
  try {
    const reg = await navigator.serviceWorker.register('sw-notifications.js', { scope: './', updateViaCache: 'none' });
    const pret = reg.active ? reg : await navigator.serviceWorker.ready;
    const sub = (await pret.pushManager.getSubscription())
      || await pret.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: deB64u(cleServeur) });
    await appeler({ action: 'abonner', abonnement: sub.toJSON(), langue, fuseau: fuseau(), jour: jourLocal() });
    ecrire(CLE.abonnement, sub.endpoint); ecrire(CLE.joue, jourLocal()); ecrire(CLE.refus, null);
    return true;
  } catch (e) { console.warn('notifications : activation impossible', e?.message); await couper(false); return false; }
}

// Désactiver : l'abonnement est effacé du serveur, et le service worker retiré (le jeu redevient exactement comme avant).
export async function desactiver() { await couper(true); }
async function couper(prevenirServeur) {
  const reg = 'serviceWorker' in navigator ? await inscription().catch(() => null) : null;
  const sub = await reg?.pushManager?.getSubscription().catch(() => null);
  const endpoint = sub?.endpoint || lire(CLE.abonnement);
  await sub?.unsubscribe().catch(() => {});
  await reg?.unregister().catch(() => {});
  ecrire(CLE.abonnement, null);
  if (prevenirServeur && endpoint) await appeler({ action: 'desabonner', endpoint }).catch(() => {}); // abonnement mort de toute façon : le serveur l'efface au prochain envoi
}

// Au lancement : « a joué aujourd'hui » (une fois par jour), et remise en ordre si le téléphone a retiré l'abonnement ou la permission.
async function auLancement() {
  if (!abonne() || !supporte()) return;
  const reg = await inscription().catch(() => null), sub = await reg?.pushManager.getSubscription().catch(() => null);
  if (Notification.permission !== 'granted' || !sub) { await couper(true); return; }
  if (sub.endpoint !== lire(CLE.abonnement)) { // adresse renouvelée par le navigateur : on remplace l'ancienne
    await appeler({ action: 'desabonner', endpoint: lire(CLE.abonnement) }).catch(() => {});
    await appeler({ action: 'abonner', abonnement: sub.toJSON(), langue, fuseau: fuseau(), jour: jourLocal() }).catch(() => {});
    ecrire(CLE.abonnement, sub.endpoint); ecrire(CLE.joue, jourLocal()); return;
  }
  if (lire(CLE.joue) === jourLocal()) return;
  try { const r = await appeler({ action: 'joue', endpoint: sub.endpoint, jour: jourLocal(), langue }); ecrire(CLE.joue, jourLocal());
    if (r?.ok === false) await appeler({ action: 'abonner', abonnement: sub.toJSON(), langue, fuseau: fuseau(), jour: jourLocal() }); } // effacé côté serveur (30 jours) : on le remet
  catch { /* réseau : on réessaiera au prochain lancement */ }
}

// ---------------------------------------------------------------- Interface
const $ = id => document.getElementById(id);
let saveDuJeu = () => null;
let accueil = { libre: () => false, allerA() {} }; // donné par main.js : l'accueil est-il visible, sans rien par-dessus ? ; changer d'écran

// Réglages : bouton marche / arrêt, et une ligne d'explication quand il ne peut pas marcher.
function majReglages() {
  const b = $('pNotifications'), note = $('notifNote');
  if (!b) return;
  const visible = !!cleServeur && (supporte() || iphoneNonInstalle());
  b.classList.toggle('cache', !visible); note?.classList.add('cache');
  if (!visible) return;
  if (iphoneNonInstalle()) b.textContent = L('🔔 Notifications : installe d\'abord le jeu', '🔔 Notifications: install the game first');
  else if (Notification.permission === 'denied') b.textContent = L('🔕 Notifications bloquées', '🔕 Notifications blocked');
  else b.textContent = abonne() ? L('🔔 Rappel des missions : activé', '🔔 Mission reminder: on') : L('🔕 Rappel des missions : désactivé', '🔕 Mission reminder: off');
}
function expliquer(html) { const note = $('notifNote'); if (!note) return; note.innerHTML = html; note.classList.remove('cache'); }

async function toucherReglages() {
  const b = $('pNotifications');
  if (iphoneNonInstalle()) { // Safari sur iPhone : pas de notifications hors du jeu installé → tutoriel « Installer le jeu »
    if ($('installerPanneau')?.classList.contains('cache')) $('pInstaller')?.click();
    expliquer(L('Sur iPhone, les notifications ne marchent que dans le jeu <b>installé sur l\'écran d\'accueil</b> (iOS 16.4 ou plus). Installe-le, ouvre-le depuis son icône, puis reviens ici.',
      'On iPhone, notifications only work in the game <b>installed on the Home Screen</b> (iOS 16.4 or later). Install it, open it from its icon, then come back here.'));
    return;
  }
  if (Notification.permission === 'denied') {
    expliquer(L('Les notifications du jeu sont bloquées dans les réglages de ton téléphone ou de ton navigateur. Autorise-les là-bas, puis reviens ici.',
      'The game\'s notifications are blocked in your phone or browser settings. Allow them there, then come back here.'));
    return;
  }
  b.disabled = true; let msg = null;
  try {
    if (abonne()) await desactiver();
    else if (!(await activer())) msg = (Notification.permission === 'denied'
      ? L('Notifications refusées : le jeu ne te demandera plus rien.', 'Notifications declined: the game won\'t ask again.')
      : L('Impossible d\'activer les notifications pour l\'instant. Réessaie plus tard.', 'Couldn\'t turn notifications on right now. Try again later.'));
  } finally { b.disabled = false; majReglages(); if (msg) expliquer(msg); } // après majReglages, qui masque l'explication
}

// 29/12 : la question à tous les joueurs, dans une vraie fenêtre. La réponse (pas l'affichage) est retenue : une page rechargée avant de
// répondre ne fait pas perdre la question. Bandeau ignoré avant le 29/12 (CLE.propose) : question déjà vue, on ne la repose pas.
let tutoAuDepart = true, minuterie = null, stable = 0;
function aDemander() {
  if (SANS_NOTIFICATIONS || !cleServeur || abonne() || lire(CLE.refus) || lire(CLE.propose)) return false;
  if (iphoneNonInstalle()) return !lire(CLE.iphone);
  return supporte() && Notification.permission === 'default';
}
function momentVenu() {
  const s = saveDuJeu(); if (!s || !(s.tutoFait || +s.parties >= 1)) return false;
  if (!tutoAuDepart && s.boites > 0 && !(+s.parties >= 1)) return false; // tutoriel fini à l'instant : d'abord ses 3 boîtes
  return accueil.libre();
}
function surveiller() {
  if (INSTALLE_SEULEMENT || minuterie) return;
  minuterie = setInterval(() => {
    if (!aDemander()) { clearInterval(minuterie); minuterie = null; return; }
    stable = momentVenu() ? stable + 1 : 0;
    if (stable >= 2) { stable = 0; demander(); } // l'accueil est calme depuis 1 s
  }, 1000);
}
function demander() {
  if ($('notifFenetre')) return;
  const iphone = iphoneNonInstalle(), v = document.createElement('div');
  v.id = 'notifFenetre'; v.className = 'voile'; v.setAttribute('translate', 'no'); // déjà dans la bonne langue
  v.innerHTML = '<div class="panneau notif-fenetre" role="dialog" aria-modal="true" aria-labelledby="notifTitre" tabindex="-1"><div class="notif-cloche" aria-hidden="true">🔔</div>'
    + '<h2 id="notifTitre">' + L('Un rappel pour tes missions du jour ?', 'A reminder for your daily missions?') + '</h2>'
    + '<p id="notifTexte">' + L('Au plus <b>un par jour</b>, vers 18 h, et seulement si tu n\'as pas encore joué.', 'At most <b>once a day</b>, around 6 pm, and only if you haven\'t played yet.') + '</p>'
    + (iphone ? '<p>' + L('Sur iPhone, il faut d\'abord <b>installer le jeu</b> sur l\'écran d\'accueil. « Oui » te montre comment.', 'On iPhone, you first need to <b>install the game</b> on the Home Screen. “Yes” shows you how.') + '</p>' : '')
    + '<div class="notif-choix"><button type="button" class="btn" id="notifFOui">' + L('Oui', 'Yes') + '</button>'
    + '<button type="button" class="btn second" id="notifFNon">' + L('Non merci', 'No thanks') + '</button></div></div>';
  document.body.appendChild(v); v.firstChild.focus({ preventScroll: true });
  const oui = $('notifFOui'), non = $('notifFNon'), fermer = () => { v.remove(); majReglages(); };
  const dire = html => { if (!v.isConnected) return; $('notifTexte').innerHTML = html; v.setAttribute('aria-live', 'polite'); };
  non.onclick = () => { ecrire(CLE.refus, '1'); ecrire(CLE.propose, '1'); fermer(); };
  oui.onclick = async () => {
    if (iphone) { ecrire(CLE.iphone, '1'); fermer(); accueil.allerA('parametres'); toucherReglages(); return; } // installé, la question revient une fois
    oui.disabled = true;
    const reponse = activer(); // DANS le toucher : la demande du navigateur s'ouvre tout de suite
    ecrire(CLE.propose, '1');
    if (Notification.permission === 'default') dire(L('Ton navigateur te demande la permission : choisis <b>Autoriser</b>.', 'Your browser is asking for permission: choose <b>Allow</b>.'));
    non.textContent = L('Fermer', 'Close'); non.onclick = fermer; // demande discrète ou ignorée : on n'est jamais bloqué
    const fait = await reponse; majReglages(); if (!v.isConnected) return;
    oui.remove(); non.textContent = 'OK';
    $('notifTitre').textContent = fait ? L('C\'est activé !', 'It\'s on!') : L('Pas de rappel', 'No reminder');
    dire(fait ? L('Pour les couper : ⚙️ Réglages.', 'To turn them off: ⚙️ Settings.')
      : Notification.permission === 'granted' ? L('Impossible de les activer pour l\'instant. Tu peux réessayer dans ⚙️ Réglages.', 'Couldn\'t turn them on right now. You can try again in ⚙️ Settings.')
        : L('Ton navigateur ne les a pas autorisées. On ne te le redemandera plus. Si tu changes d\'avis : ⚙️ Réglages.', 'Your browser didn\'t allow them. We won\'t ask again. If you change your mind: ⚙️ Settings.'));
    if (fait) setTimeout(fermer, 3000);
  };
}

// Ancien bandeau (globalThis.__NOTIFS_INSTALLE_SEULEMENT) : une seule fois dans la vie du jeu, jeu installé.
export async function proposer() {
  if (!INSTALLE_SEULEMENT) { surveiller(); return false; }
  const boite = $('notifPropose');
  if (!boite || SANS_NOTIFICATIONS || !supporte() || !estInstalle() || abonne() || lire(CLE.refus) || lire(CLE.propose)) return false;
  if (!(+saveDuJeu()?.parties >= 1) || Notification.permission !== 'default') return false;
  if (!(await serveurPret())) return false;
  if ($('menu')?.classList.contains('cache') === true || boite.dataset.ouverte) return false;
  ecrire(CLE.propose, '1');
  boite.innerHTML = '<p>' + L('🔔 Un petit rappel quand tes <b>missions du jour</b> sont prêtes ? Au plus un par jour, vers 18 h, et seulement si tu n\'as pas encore joué.',
    '🔔 A short reminder when your <b>daily missions</b> are ready? At most once a day, around 6 pm, only if you haven\'t played yet.')
    + '</p><div class="notif-choix"><button type="button" class="btn" id="notifOui">' + L('Oui', 'Yes') + '</button>'
    + '<button type="button" class="btn second" id="notifNon">' + L('Non merci', 'No thanks') + '</button></div>';
  boite.dataset.ouverte = '1'; boite.classList.remove('cache');
  const fermer = () => { boite.classList.add('cache'); delete boite.dataset.ouverte; majReglages(); };
  $('notifOui').onclick = async () => { $('notifOui').disabled = true; await activer(); fermer(); };
  $('notifNon').onclick = () => { ecrire(CLE.refus, '1'); fermer(); };
  return true;
}

// Appelée une fois au démarrage (src/main.js). lireSave : renvoie la sauvegarde du jeu (pour « au moins une partie finie »).
export async function initNotifications(lireSave, ecran) {
  saveDuJeu = lireSave; if (ecran) accueil = ecran; tutoAuDepart = !!lireSave()?.tutoFait;
  const b = $('pNotifications');
  if (SANS_NOTIFICATIONS) { b?.classList.add('cache'); return; }
  if (b) b.onclick = toucherReglages;
  if (!(supporte() || iphoneNonInstalle())) return; // appareil sans notifications : bouton absent, aucun appel
  await serveurPret();
  majReglages();
  if (!cleServeur) return;
  await auLancement().catch(() => {});
  majReglages();
  matchMedia('(display-mode: standalone)').addEventListener?.('change', majReglages);
}
