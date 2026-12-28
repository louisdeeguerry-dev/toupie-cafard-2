// 24/12 : le jeu comme une application. Tutoriel « 📲 Installer le jeu » (Réglages) et bouton plein écran qui suit la réalité.
// Le manifest (manifest.webmanifest) et les balises Apple sont dans index.html. Pas de service worker pour installer : il n'est pas
// exigé, et il garderait d'anciens fichiers (le jeu doit se mettre à jour dès la publication). 27/12 : le seul service worker,
// sw-notifications.js, sert aux notifications (aucun fetch, aucun cache) et n'est inscrit que si le joueur les active.
// Ancien comportement (bouton plein écran simple, pas de tutoriel) : globalThis.__INSTALLER_AVANT
import { langue } from './i18n.js';
import { comptesActifs, ouvrirCompte } from './comptes.js';
export const INSTALLER_AVANT = !!globalThis.__INSTALLER_AVANT;
// Textes en phrases entières, FR et EN (la traduction au vol du jeu découperait les phrases autour des <b>)
const L = (fr, en) => (langue === 'en' ? en : fr);

const ua = navigator.userAgent || '';
// iPad récent : il se présente comme un Mac, mais tactile
export const appareil = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
  : /Android/i.test(ua) ? 'android' : 'pc';
// Navigateurs intégrés aux applications (Discord, Instagram, TikTok, Facebook, Snapchat…) : on ne peut pas y installer le jeu
export const navigateurIntegre = /FBAN|FBAV|FB_IAB|Instagram|Discord|TikTok|musical_ly|Bytedance|Snapchat|Line\/|LinkedInApp|Twitter|GSA\//i.test(ua)
  || (appareil === 'android' && /; wv\)/.test(ua));
// Sur iPhone, seul Safari sait installer (les autres navigateurs : non vérifié sur un vrai appareil, on conseille Safari)
const safariIos = appareil === 'ios' && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) && !navigateurIntegre;

export const estInstalle = () => navigator.standalone === true
  || matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)').matches;

let invite = null; // proposition d'installation de Chrome / Edge (beforeinstallprompt), gardée pour notre bouton
const abonnes = new Set();
const prevenir = () => abonnes.forEach(f => f());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; prevenir(); });
let installe = false; // installé pendant cette visite
addEventListener('appinstalled', () => { invite = null; installe = true; prevenir(); });

// ---------- Plein écran ----------
const racine = document.documentElement;
const enPleinEcran = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export const pleinEcranPossible = () => !!(racine.requestFullscreen || racine.webkitRequestFullscreen)
  && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? false);
export async function basculerPleinEcran() {
  try {
    if (enPleinEcran()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (racine.requestFullscreen) await racine.requestFullscreen({ navigationUI: 'hide' });
    else racine.webkitRequestFullscreen();
    return true;
  } catch { return false; }
}

// ---------- Petits dessins (un par étape) ----------
// Un téléphone (ou un écran) schématique ; le point lumineux montre où toucher.
function dessin(sym, ou, ecran = false) {
  const pos = { haut: [ecran ? 104 : 46, 18], bas: [ecran ? 60 : 30, ecran ? 62 : 82], centre: [ecran ? 60 : 30, ecran ? 38 : 48] }[ou];
  const cadre = ecran
    ? '<rect x="4" y="6" width="112" height="66" rx="6" class="i-cadre"/><rect x="10" y="12" width="100" height="12" rx="3" class="i-barre"/>'
    : '<rect x="6" y="2" width="48" height="92" rx="9" class="i-cadre"/><rect x="12" y="10" width="36" height="10" rx="3" class="i-barre"/><rect x="12" y="76" width="36" height="12" rx="3" class="i-barre"/>';
  // le symbole est posé en HTML par-dessus (src/icones.js change les emoji en images, impossible dans un <text> SVG)
  const W = ecran ? 120 : 60, H = ecran ? 78 : 96;
  return `<span class="i-dessin${ecran ? ' i-ecran' : ''}" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}">${cadre}`
    + `<circle cx="${pos[0]}" cy="${pos[1]}" r="11" class="i-point"/></svg><span class="i-sym" style="left:${(100 * pos[0] / W).toFixed(1)}%;top:${(100 * pos[1] / H).toFixed(1)}%">${sym}</span></span>`;
}
// Symboles dessinés à la main (pas de police d'emoji pour ceux-ci) : partager d'Apple, menu à trois points, ajouter
const PARTAGER = '⇪', MENU = '⋮', AJOUTER = '⊕';

const ETAPES = {
  ios: [
    [dessin('🧭', 'centre'), L('Ouvre le jeu dans <b>Safari</b> (pas dans Discord, Instagram ou TikTok).', 'Open the game in <b>Safari</b> (not inside Discord, Instagram or TikTok).')],
    [dessin(PARTAGER, 'bas'), L('Touche <b>Partager</b> (le carré avec une flèche vers le haut), en bas ou en haut selon ta barre. Sinon, ouvre d\'abord le menu <b>⋯</b> de la page.', 'Tap <b>Share</b> (the square with an up arrow), at the bottom or top depending on your bar. If you don\'t see it, open the page\'s <b>⋯</b> menu first.')],
    [dessin(AJOUTER, 'centre'), L('Choisis <b>Sur l\'écran d\'accueil</b> (fais défiler la liste si besoin). Si l\'option propose « Ouvrir comme app web », laisse-la activée.', 'Choose <b>Add to Home Screen</b> (scroll the list if needed). If it offers “Open as Web App”, leave it on.')],
    [dessin('✓', 'haut'), L('Touche <b>Ajouter</b>, puis lance le jeu depuis sa nouvelle icône : il s\'ouvre sans barre d\'adresse.', 'Tap <b>Add</b>, then start the game from its new icon: it opens without the address bar.')],
  ],
  android: [
    [dessin('🌐', 'centre'), L('Ouvre le jeu dans <b>Chrome</b> (pas dans Discord, Instagram ou TikTok).', 'Open the game in <b>Chrome</b> (not inside Discord, Instagram or TikTok).')],
    [dessin(MENU, 'haut'), L('Touche le menu <b>⋮</b>, en haut à droite.', 'Tap the <b>⋮</b> menu, top right.')],
    [dessin(AJOUTER, 'centre'), L('Choisis <b>Installer l\'application</b> (ou <b>Ajouter à l\'écran d\'accueil</b>).', 'Choose <b>Install app</b> (or <b>Add to Home screen</b>).')],
    [dessin('✓', 'bas'), L('Confirme <b>Installer</b>, puis lance le jeu depuis sa nouvelle icône : il s\'ouvre en plein écran.', 'Confirm <b>Install</b>, then start the game from its new icon: it opens full screen.')],
  ],
  pc: [
    [dessin('🌐', 'centre', true), L('Ouvre le jeu dans <b>Chrome</b> ou <b>Edge</b>.', 'Open the game in <b>Chrome</b> or <b>Edge</b>.')],
    [dessin(AJOUTER, 'haut', true), L('Clique l\'icône <b>Installer</b> au bout de la barre d\'adresse, ou le menu <b>⋮</b> / <b>⋯</b> puis <b>Installer Toupie Royale</b>.', 'Click the <b>Install</b> icon at the end of the address bar, or the <b>⋮</b> / <b>⋯</b> menu then <b>Install Toupie Royale</b>.')],
    [dessin('✓', 'centre', true), L('Le jeu s\'ouvre dans sa propre fenêtre et reste dans tes applications. Touche <b>F11</b> pour le plein écran.', 'The game opens in its own window and stays in your apps. Press <b>F11</b> for full screen.')],
  ],
};
const NOMS = { ios: '📱 iPhone / iPad', android: '🤖 Android', pc: L('💻 Ordinateur', '💻 Computer') };

export function initInstaller() {
  const $ = id => document.getElementById(id);
  const btnPlein = $('pPleinEcran'), btnInst = $('pInstaller'), panneau = $('installerPanneau');
  if (!btnPlein) return;
  if (INSTALLER_AVANT) {
    btnInst?.classList.add('cache');
    btnPlein.onclick = () => { document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.().catch(() => {}); };
    return;
  }
  let vu = appareil;
  const ouvrir = () => { panneau.classList.remove('cache'); dessiner(); panneau.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); };
  function dessiner() {
    const onglets = Object.keys(NOMS).map(k => `<button type="button" class="btn discret${k === vu ? ' actif' : ''}" data-app="${k}">${NOMS[k]}</button>`).join('');
    let haut = '';
    if (navigateurIntegre) haut += '<p class="installer-alerte">' + L('⚠️ Tu es dans le navigateur d\'une application (Discord, Instagram, TikTok…) : il ne sait pas installer le jeu. Ouvre ce lien dans <b>', '⚠️ You are in an app\'s built-in browser (Discord, Instagram, TikTok…): it can\'t install the game. Open this link in <b>') + (appareil === 'ios' ? 'Safari' : 'Chrome') + L('</b> (menu ⋯ ou ⋮, « Ouvrir dans le navigateur »).', '</b> (⋯ or ⋮ menu, “Open in browser”).') + '</p>';
    else if (appareil === 'ios' && !safariIos && vu === 'ios') haut += L('<p class="installer-alerte">⚠️ Sur iPhone, ouvre ce lien dans <b>Safari</b> pour installer le jeu.</p>', '<p class="installer-alerte">⚠️ On iPhone, open this link in <b>Safari</b> to install the game.</p>');
    // iPhone : l'application installée a son propre stockage, séparé de Safari (voulu par WebKit,
    // https://bugs.webkit.org/show_bug.cgi?id=181849) : sans compte, on y retrouve un jeu vierge
    if (vu === 'ios' && comptesActifs()) {
      const connecte = !document.getElementById('compteReglages')?.classList.contains('cache');
      haut += connecte
        ? '<p class="installer-alerte">' + L('🔑 Dans l\'application, connecte-toi avec le <b>même compte</b> : tu y retrouveras ta progression.', '🔑 In the app, sign in with the <b>same account</b>: your progress will be there.') + '</p>'
        : '<p class="installer-alerte">' + L('🔑 Crée d\'abord ton compte : tu retrouveras ta progression dans l\'application (sur iPhone, elle ne voit pas ce que Safari a gardé).', '🔑 Create your account first: you\'ll find your progress in the app (on iPhone, it can\'t see what Safari saved).')
          + '<br><button type="button" class="btn" id="installerCompte">' + L('👤 Créer mon compte', '👤 Create my account') + '</button></p>';
    }
    if (invite && vu === appareil) haut += '<button type="button" class="btn" id="installerMaintenant">' + L('📲 Installer maintenant', '📲 Install now') + '</button>';
    const etapes = ETAPES[vu].map(([d, txt], i) => `<li>${d}<span><b class="installer-num">${i + 1}</b> ${txt}</span></li>`).join('');
    panneau.innerHTML = `<div class="installer-onglets">${onglets}</div>${haut}<ol class="installer-etapes">${etapes}</ol>`;
    panneau.querySelectorAll('[data-app]').forEach(b => { b.onclick = () => { vu = b.dataset.app; dessiner(); }; });
    const cpt = $('installerCompte');
    if (cpt) cpt.onclick = async () => { await ouvrirCompte(); dessiner(); };
    const maint = $('installerMaintenant');
    if (maint) maint.onclick = async () => { const p = invite; invite = null; await p.prompt(); try { await p.userChoice; } catch { /* rien */ } maj(); };
  }
  function maj() {
    const deja = estInstalle();
    btnInst.classList.toggle('cache', deja); // déjà installé : rien à expliquer
    if (deja) panneau.classList.add('cache'); else if (!panneau.classList.contains('cache')) dessiner();
    btnPlein.textContent = enPleinEcran() ? L('⛶ Quitter le plein écran', '⛶ Exit full screen') : L('⛶ Plein écran', '⛶ Fullscreen');
    // jeu installé en plein écran (Android) : le bouton ne servirait à rien
    btnPlein.classList.toggle('cache', matchMedia('(display-mode: fullscreen)').matches && !enPleinEcran());
  }
  btnInst.onclick = () => (panneau.classList.contains('cache') ? ouvrir() : panneau.classList.add('cache'));
  // 28/12 (Louis : « mettre la possibilité d'installer le jeu sur ordinateur ») : bouton à l'accueil, sur ordinateur seulement, tant que le jeu n'est pas installé.
  // Un clic ouvre la demande d'installation de Chrome / Edge ; sinon les étapes, dans les Paramètres. Sans lui : globalThis.__SANS_INSTALLER_ACCUEIL = true
  const accueil = $('installerAccueil');
  if (accueil && appareil === 'pc' && !navigateurIntegre && !globalThis.__SANS_INSTALLER_ACCUEIL) {
    const majAccueil = () => accueil.classList.toggle('cache', installe || estInstalle());
    accueil.onclick = async () => {
      if (invite) { const p = invite; invite = null; await p.prompt(); try { await p.userChoice; } catch { /* rien */ } maj(); return; }
      document.querySelector('[data-ecran="parametres"]')?.click(); vu = 'pc'; setTimeout(ouvrir, 60);
    };
    matchMedia('(display-mode: standalone)').addEventListener?.('change', majAccueil);
    abonnes.add(majAccueil); majAccueil();
  }
  // Plein écran impossible (iPhone, navigateur intégré) : on explique comment installer le jeu, seule façon d'enlever la barre
  btnPlein.onclick = async () => { if (!pleinEcranPossible() || !(await basculerPleinEcran())) { if (!estInstalle()) ouvrir(); } maj(); };
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, maj);
  matchMedia('(display-mode: standalone)').addEventListener?.('change', maj);
  abonnes.add(maj);
  maj();
}

// ---------- Hauteur de l'écran sur téléphone ----------
// iPhone : le clavier (connexion) fait glisser la page ; une fois fermé, on la remet en place.
document.addEventListener('focusout', e => {
  if (!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
  setTimeout(() => { if (!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) scrollTo(0, 0); }, 120);
});
// iPhone : Safari ignore user-scalable=no ; on bloque le zoom à deux doigts (le jeu se joue au doigt sur la 3D)
if (!INSTALLER_AVANT) document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
// Repère pour le CSS : jeu lancé depuis son icône (sans barre d'adresse)
if (!INSTALLER_AVANT && estInstalle()) racine.classList.add('app-installee');
