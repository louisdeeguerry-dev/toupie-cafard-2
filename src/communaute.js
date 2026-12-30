// Page Communauté (30/12, Louis : « un petit onglet communauté ou amis… une messagerie avec nos amis, et un chat général dans le jeu ») :
// 3 onglets, Amis (la zone de src/amis.js, déplacée ici), Messages (amis acceptés seulement) et Chat général. Serveur : docs/supabase/communaute.sql.
// FERMÉE tant que COMMUNAUTE_OUVERTE vaut false : ni bouton, ni page, ni appel. À mettre à true une fois le SQL installé et accepté par Louis.
// Tout contrôle (longueur, liens, mots, fréquence, blocage) est fait par le serveur ; ici, seulement l'affichage, texte toujours échappé.
// Appels : seulement page ouverte et onglet visible : toutes les 5 s quand ça parle, puis 10 s, puis 30 s. La pastille de l'accueil vient de
// l'appel des amis, qui existait déjà. Jamais en partie.
import { appelServeur, joueurConnecte, comptesActifs, ouvrirCompte } from './comptes.js';
import { ouvrirAmis, majAmis, nouvellesAmis, fixerMessages } from './amis.js';
import { t, langue } from './i18n.js';
const COMMUNAUTE_OUVERTE = true; // 30/12 : « message entre amis et un chat général aussi » (Louis)
const ouverte = () => COMMUNAUTE_OUVERTE || !!globalThis.__COMMUNAUTE_30_12; // globalThis.__COMMUNAUTE_30_12 = true : montre la page Communauté (essais) avant sa mise en service
const REGLES = 'tc2-communaute-regles', ABSENTE = new Set(['PGRST202', '42883']), GARDES = 150;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const brut = (balise, s, classe = '') => `<${balise} translate="no"${classe ? ` class="${classe}"` : ''}>${esc(s)}</${balise}>`; // texte d'un joueur : échappé, jamais traduit
const PANNE = 'Connexion impossible : vérifie ton réseau et réessaie.';
const REFUS = {
  ferme: 'C\'est fermé pour le moment.', vide: 'Écris quelque chose d\'abord.', long: 'Ton message est trop long.', lien: 'Les liens et les adresses e-mail ne sont pas autorisés.',
  coordonnees: 'Ne donne jamais de numéro de téléphone ici.', mot: 'Ce message contient un mot interdit.', pseudo: 'Ton pseudo ne permet pas d\'écrire dans le chat général.',
  vite: 'Doucement ! Attends quelques secondes.', limite_jour: 'Tu as beaucoup écrit aujourd\'hui : réessaie plus tard.', repete: 'Tu viens déjà d\'écrire ce message.',
  compte_recent: 'Ton compte est tout neuf : tu pourras écrire dans le chat général un peu plus tard.', pas_ami: 'Vous n\'êtes plus amis.',
};
const MOTIFS = { insulte: 'Insulte', harcelement: 'Harcèlement', arnaque: 'Arnaque', autre: 'Autre' };
const TEXTE_REGLES = ['Respecte les autres : ni insulte, ni menace, ni moquerie.', 'Rien de choquant : ni haine, ni sexe, ni violence.', 'Ne donne jamais ton nom, ton adresse, ton téléphone ou ton école, et ne les demande pas.', 'Ni lien, ni publicité, ni vente.',
  'Un message te gêne ? 🚩 le signale, 🚫 bloque le joueur.', 'Un message peut être retiré, et un joueur privé de parole.', 'Moins de 15 ans ? Demande d\'abord l\'accord d\'un parent.'];

let branchee = false, absente = false, page = false, onglet = 'general', ami = null; // ami : conversation ouverte (pseudo)
let moi = null, fils = {}, conversations = null, ferme = {}, avis = '', enCours = false, envoi = false, signale = 0, reglesVues = false;
let prochain = 0, activite = 0, pannes = 0, tour = 0; // tour : une réponse arrivée après un changement d'onglet est ignorée
const cle = () => (onglet === 'general' ? 'general' : ami ? 'ami:' + ami.toLowerCase() : '');
const fil = () => fils[cle()] || null;

// ---------------------------------------------------------------- Serveur
const appeler = (nom, args = {}) => Promise.race([appelServeur(nom, args), new Promise((_, ko) => setTimeout(() => ko(new Error('trop long')), 10000))]);
const attente = () => { const calme = performance.now() - activite; return pannes ? Math.min(30000, 5000 * 2 ** pannes) : !cle() ? 20000 : calme < 60000 ? 5000 : calme < 300000 ? 10000 : 30000; };
async function lire() {
  if (enCours || !page || !joueurConnecte() || onglet === 'amis') return;
  enCours = true; const n = tour, k = cle(), f = fil(), depuis = f && performance.now() - f.lu < 120000 ? f.dernier : 0; // plus de 2 min sans lire : tout relire (des messages ont pu être retirés entre-temps)
  try {
    const r = await (!k ? appeler('commu_conversations') : k === 'general' ? appeler('commu_general', { p_depuis: depuis }) : appeler('commu_prives', { p_ami: ami, p_depuis: depuis }));
    if (n === tour) { pannes = 0; if (avis === PANNE) avis = ''; recevoir(k, r, depuis); }
  } catch (e) {
    if (ABSENTE.has(e?.code)) { absente = true; bouton(); }
    if (n === tour) { pannes = Math.min(pannes + 1, 3); avis = PANNE; }
  } finally { enCours = false; }
  prochain = n === tour ? performance.now() + attente() : 0;
  rendre();
}
function recevoir(k, r, depuis) {
  const quoi = k === 'general' ? 'general' : 'prive';
  ferme[quoi] = !!r?.ferme; if (ferme[quoi]) return;
  if (!k) { conversations = r.amis || []; return fixerMessages(conversations.reduce((s, c) => s + (c.n || 0), 0)); }
  if (r.r === 'pas_ami') { ami = null; conversations = null; tour++; avis = REFUS.pas_ami; return; }
  const f = depuis && fils[k] ? fils[k] : (fils[k] = { messages: [], dernier: 0, max: 200, muet: 0 });
  f.lu = performance.now(); if (r.max) f.max = r.max; f.muet = r.muet ? Date.now() + r.muet * 1000 : 0;
  const nouveaux = (r.messages || []).filter(m => m.i > f.dernier);
  if (nouveaux.length) { f.messages = f.messages.concat(nouveaux).slice(-GARDES); f.dernier = nouveaux.at(-1).i; if (depuis) activite = performance.now(); }
  if (r.caches) { const c = new Set(r.caches); f.messages = f.messages.filter(m => m.m || !c.has(m.i)).map(m => (c.has(m.i) ? { ...m, t: undefined, c: 1 } : m)); }
  fixerMessages(+r.n || 0);
}
async function envoyer() {
  const champ = $('commuTexte'), texte = champ?.value.trim(), k = cle(); if (!texte || envoi || !k) return;
  envoi = true; avis = ''; activite = performance.now(); rendre();
  try {
    const r = await appeler('commu_ecrire', { p_texte: texte, p_ami: k === 'general' ? null : ami });
    if (r.r === 'ok') { if (k === cle() && $('commuTexte').value.trim() === texte) $('commuTexte').value = ''; /* (déjà en train d'écrire la suite : on la garde) */ envoi = false; const l = $('commuListe'); if (l) l.dataset.bas = '1'; await attendreLibre(); return lire(); }
    if (r.r === 'muet' && fils[k]) fils[k].muet = Date.now() + r.reste * 1000; else avis = REFUS[r.r] || PANNE;
  } catch { avis = PANNE; }
  envoi = false; rendre();
}
const attendreLibre = async () => { for (let i = 0; i < 100 && enCours; i++) await new Promise(ok => setTimeout(ok, 100)); };
const recharger = async () => { await attendreLibre(); tour++; fils = {}; conversations = null; prochain = 0; await lire(); };

// ---------------------------------------------------------------- Affichage
const heure = s => { const d = new Date(s * 1000), l = langue === 'en' ? 'en-GB' : 'fr-FR'; return (d.toDateString() === new Date().toDateString() ? '' : d.toLocaleDateString(l, { day: 'numeric', month: 'short' }) + ' ') + d.toLocaleTimeString(l, { hour: '2-digit', minute: '2-digit' }); };
const ligne = m => `<div class="cm${m.m ? ' moi' : ''}"><div class="cm-corps"><div class="cm-tete">${m.m ? '<b>Toi</b>' : brut('b', m.p ?? ami)}<time translate="no">${esc(heure(m.h))}</time></div>${m.c ? '<i class="petit">Message retiré : il ne respectait pas les règles.</i>' : brut('div', m.t, 'cm-texte')}</div>`
  + (m.m ? '' : `<div class="cm-actes"><button type="button" data-commu="signaler" data-i="${+m.i}" title="Signaler" aria-label="Signaler">🚩</button><button type="button" data-commu="bloquer" data-i="${+m.i}" title="Bloquer" aria-label="Bloquer">🚫</button></div>`)
  + (signale === m.i ? `<div class="cm-motifs"><span>Pourquoi ?</span>${Object.entries(MOTIFS).map(([c, x]) => `<button type="button" class="btn second" data-commu="motif" data-motif="${c}" data-i="${+m.i}">${x}</button>`).join('')}<button type="button" class="btn discret" data-commu="signaler" data-i="${+m.i}">Annuler</button></div>` : '') + '</div>';
const regles = () => `<div class="commu-regles"><h3>📜 Règles de la Communauté</h3><ul>${TEXTE_REGLES.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
const accepte = () => { try { return localStorage.getItem(REGLES) === '1'; } catch { return reglesVues; } };
const poser = (id, html) => { const z = $(id); if (z.dataset.html !== html) { z.innerHTML = html; z.dataset.html = html; return true; } return false; }; // rien de neuf : on ne touche pas à l'écran (défilement, lecteur d'écran)
function rendre() {
  if (!page) return;
  const connecte = !!joueurConnecte(), N = nouvellesAmis();
  for (const b of document.querySelectorAll('#communaute [data-onglet]')) {
    const o = b.dataset.onglet, n = o === 'amis' ? N.demandes : o === 'messages' ? N.messages : 0;
    b.classList.toggle('on', o === onglet); b.setAttribute('aria-selected', o === onglet); const p = b.querySelector('.badge'); if (p) { p.textContent = n || ''; p.classList.toggle('cache', !n); }
  }
  const zone = $('amisZone'), ici = onglet === 'amis' && connecte;
  $('commuAmis').classList.toggle('cache', !ici); if (ici && zone.parentElement !== $('commuAmis')) $('commuAmis').append(zone);
  $('commuFil').classList.toggle('cache', ici);
  if (ici) return;
  const liste = $('commuListe'), f = fil(), quoi = onglet === 'general' ? 'general' : 'prive', libre = connecte && !absente && !ferme[quoi];
  poser('commuTitre', libre && ami && onglet === 'messages' ? `<button type="button" class="btn second" data-commu="retour">← Messages</button>${brut('b', ami)}` : '');
  const enBas = liste.dataset.bas === '1' || liste.scrollHeight - liste.scrollTop - liste.clientHeight < 60;
  let h = '';
  if (!connecte) h = '<div class="commu-vide"><p><b>Un compte gratuit suffit pour parler aux autres joueurs.</b></p><p class="petit">Les autres ne voient que ton pseudo. Sans compte, tout le reste du jeu marche pareil.</p><button type="button" class="btn" data-commu="compte">Créer un compte</button><button type="button" class="btn second" data-commu="connexion">J\'ai déjà un compte</button></div>';
  else if (absente || ferme[quoi]) h = `<p class="commu-vide">${REFUS.ferme}</p>`;
  else if (!cle()) h = !conversations ? '<p class="commu-vide">Chargement…</p>' : !conversations.length ? '<div class="commu-vide"><p>Ajoute un ami pour lui écrire.</p><button type="button" class="btn second" data-onglet="amis">👥 Amis</button></div>'
    : conversations.map(c => `<button type="button" class="commu-conv" data-commu="ouvrir" data-qui="${esc(c.p)}"><span>${brut('b', c.p)}${c.n ? `<i class="badge">${+c.n}</i>` : ''}${c.h ? `<time translate="no">${esc(heure(c.h))}</time>` : ''}</span>${c.t ? brut('span', (c.m ? '↪ ' : '') + c.t, 'petit') : '<span class="petit">Pas encore de message.</span>'}</button>`).join('');
  else h = !f ? '<p class="commu-vide">Chargement…</p>' : !f.messages.length ? `<p class="commu-vide">${onglet === 'general' ? 'Personne n\'a écrit récemment. Lance la conversation !' : 'Pas encore de message.'}</p>` : f.messages.map(ligne).join('');
  const change = poser('commuListe', h), k = cle();
  if (k && change && (enBas || liste.dataset.cle !== k)) liste.scrollTop = liste.scrollHeight;
  else if (!k && liste.dataset.cle !== k) liste.scrollTop = 0;
  if (f || !k) { liste.dataset.cle = k; delete liste.dataset.bas; }
  auBas();
  if (signale && change) document.querySelector('.cm-motifs')?.scrollIntoView({ block: 'nearest' });
  // Bas de page : règles à accepter une fois, privé de parole, ou saisie
  const ecrire = libre && !!k && !!f, muet = ecrire && f.muet > Date.now(), regle = ecrire && !muet && !accepte();
  const min = muet ? Math.ceil((f.muet - Date.now()) / 60000) : 0;
  poser('commuPied', regle ? `${regles()}<button type="button" class="btn" data-commu="accepter">J'ai compris</button>` : muet ? `<p class="commu-muet">${min > 120 ? `Tu ne peux pas écrire pendant encore ${Math.ceil(min / 60)} h.` : `Tu ne peux pas écrire pendant encore ${min} min.`}</p>` : '');
  $('commuSaisie').classList.toggle('cache', !ecrire || muet || regle);
  if (f) $('commuTexte').maxLength = f.max;
  $('commuEnvoyer').disabled = envoi;
  if ($('commuAvis').textContent !== t(avis)) $('commuAvis').textContent = avis;
}
function auBas() { // « Nouveaux messages » : seulement si l'on a remonté la liste et qu'un message est arrivé dessous
  const l = $('commuListe'), f = fil(); if (f && l.scrollHeight - l.scrollTop - l.clientHeight < 60) f.vu = f.dernier;
  $('commuBas').classList.toggle('cache', !f || f.dernier <= (f.vu ?? f.dernier));
}
function bouton() { // accueil : bouton et pastille (demandes d'ami + messages non lus)
  const b = $('boutonCommunaute'); if (!b) return;
  b.classList.toggle('cache', absente); const N = nouvellesAmis(), n = joueurConnecte() ? N.demandes + N.messages : 0, p = b.querySelector('.badge');
  p.textContent = n || ''; p.classList.toggle('cache', !n); placer();
}
// Accueil : première place libre en haut à gauche (sous la barre, à droite ou au-dessous de « Garder ma progression » et du rang)
function placer() {
  const b = $('boutonCommunaute'), m = $('menu'); if (!b?.offsetParent || !document.documentElement.classList.contains('ui2')) return;
  const O = b.offsetParent.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, vu = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
  const R = [...m.querySelectorAll('button, a, #zoneRang'), ...document.querySelectorAll('#navProfil, #barreHaut, #nav .nav-onglets')].filter(e => e !== b && !b.contains(e)).map(vu).filter(Boolean);
  const gauche = Math.max(innerWidth > 720 ? 102 : 14, 0), y0 = 64, places = [[gauche, y0]];
  for (const r of R) if (r.left < innerWidth / 2 && r.top < innerHeight / 2) places.push([r.right + 8, r.top], [gauche, r.bottom + 8]);
  const libre = places.filter(([x, y]) => y >= y0 - 1 && x >= gauche && x + w <= innerWidth - 8 && y + h < innerHeight * .6 && !R.some(r => x < r.right + 4 && x + w > r.left - 4 && y < r.bottom + 4 && y + h > r.top - 4)).sort((a, c) => a[1] - c[1] || a[0] - c[0])[0];
  const [x, y] = libre || [gauche, y0]; b.style.left = Math.round(x - O.left) + 'px'; b.style.top = Math.round(y - O.top) + 'px';
}

// ---------------------------------------------------------------- Gestes
async function clic(e) {
  const o = e.target.closest('[data-onglet]'); if (o) return changer(o.dataset.onglet);
  const b = e.target.closest('[data-commu]'); if (!b || b.disabled) return;
  const act = b.dataset.commu, i = +b.dataset.i, m = fil()?.messages.find(x => x.i === i); activite = performance.now();
  if (act === 'compte') return ouvrirCompte('inscription'); if (act === 'connexion') return ouvrirCompte('connexion');
  if (act === 'ouvrir') return ouvrirConversation(b.dataset.qui);
  if (act === 'retour') return changer('messages');
  if (act === 'accepter') { reglesVues = true; try { localStorage.setItem(REGLES, '1'); } catch { /* cette fois seulement */ } rendre(); return $('commuTexte').focus(); }
  if (act === 'bas') { $('commuListe').scrollTop = $('commuListe').scrollHeight; return auBas(); }
  if (act === 'signaler') { signale = signale === i ? 0 : i; return rendre(); }
  if (act === 'motif' && m) {
    const k = cle(); signale = 0; avis = '';
    try {
      const r = await appeler('commu_signaler', { p_genre: k === 'general' ? 'general' : 'prive', p_id: i, p_motif: b.dataset.motif });
      if (r === 'limite_jour') avis = 'Tu as déjà beaucoup signalé aujourd\'hui : bloque plutôt ce joueur.';
      else { if (fils[k]) fils[k].messages = fils[k].messages.filter(x => x.i !== i); avis = '✅ Merci, c\'est signalé. Tu ne verras plus ce message.'; }
    } catch { avis = PANNE; }
    return rendre();
  }
  if (act === 'bloquer' && m) {
    const p = m.p ?? ami; if (!confirm(p + ' : ' + t('bloquer ce joueur ? Tu ne verras plus ses messages. Il ne pourra plus t\'écrire, t\'inviter ni devenir ton ami, et ne sera pas prévenu.'))) return;
    let r = null; try { r = await appeler('ami_bloquer', { p_pseudo: p, p_bloquer: true }); } catch { /* panne */ }
    if (r !== 'ok') { avis = r === 'trop_bloques' ? 'Tu as déjà bloqué trop de joueurs.' : PANNE; return rendre(); }
    if (onglet === 'messages') ami = null; await recharger(); avis = '🚫 Joueur bloqué. Pour le débloquer : onglet Amis.'; return rendre();
  }
}
function changer(o) {
  onglet = o; ami = null; tour++; avis = ''; signale = 0; prochain = 0; activite = performance.now();
  if (o === 'messages') conversations = null; $('commuListe').dataset.cle = '…';
  rendre(); if (o === 'amis') ouvrirAmis(); else lire();
}
function ouvrirConversation(p) { onglet = 'messages'; ami = p; tour++; avis = ''; signale = 0; prochain = 0; activite = performance.now(); rendre(); lire(); }

// Clavier du téléphone : la page se cale sur la partie visible de l'écran, la saisie reste juste au-dessus du clavier
function clavier() {
  const v = window.visualViewport, z = $('communaute'); if (!v || !z) return;
  const oui = page && document.activeElement === $('commuTexte') && innerHeight - v.height > 120, l = $('commuListe'), bas = l.scrollHeight - l.scrollTop - l.clientHeight < 60;
  document.body.classList.toggle('commu-clavier', oui); z.style.top = oui ? v.offsetTop + 'px' : ''; z.style.height = oui ? v.height + 'px' : ''; if (bas) l.scrollTop = l.scrollHeight;
}

// ---------------------------------------------------------------- Branchements (main.js)
export function pageCommunaute(ecran) { // un écran s'ouvre
  if (!branchee) return;
  const avant = page; page = ecran === 'communaute';
  if (!page) { if (avant) { tour++; clavier(); } if ($('amisZone').parentElement === $('commuAmis')) { $('amisPlace').after($('amisZone')); majAmis(); } return bouton(); } // la zone des amis retourne dans « Entre amis »
  if (joueurConnecte()?.uid !== moi) { moi = joueurConnecte()?.uid ?? null; fils = {}; conversations = null; ferme = {}; ami = null; }
  changer(nouvellesAmis().messages ? 'messages' : nouvellesAmis().demandes ? 'amis' : onglet);
}
export function brancherCommunaute() { // rend true si la page existe
  if (!ouverte() || !comptesActifs() || !$('amisZone')) return false;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'boutonCommunaute'; b.className = 'btn second'; b.dataset.ecran = 'communaute'; b.title = 'Communauté';
  b.innerHTML = '<span>💬</span> <span class="lib">Communauté</span><b class="badge cache"></b>'; $('compteInvite').before(b);
  const z = document.createElement('div'); z.id = 'communaute'; z.className = 'ecran menus cache';
  z.innerHTML = `<div class="menu-centre panneau commu"><h2>💬 Communauté</h2><div class="salon-mode" role="tablist">${[['amis', '👥 Amis'], ['messages', '✉️ Messages'], ['general', '🌍 Chat général']].map(([o, x]) => `<button type="button" class="chip-skin" role="tab" data-onglet="${o}"><span>${x}</span><b class="badge cache"></b></button>`).join('')}</div>
    <div id="commuAmis" class="cache"></div>
    <div id="commuFil"><div id="commuTitre"></div><div id="commuListe" tabindex="0" role="log" aria-label="Messages"></div><button type="button" id="commuBas" class="btn second cache" data-commu="bas">↓ Nouveaux messages</button>
      <div id="commuAvis" class="petit" role="status"></div><div id="commuPied"></div>
      <form id="commuSaisie" class="cache"><input id="commuTexte" type="text" enterkeyhint="send" autocomplete="off" placeholder="Ton message" aria-label="Ton message"><button class="btn" id="commuEnvoyer">Envoyer</button></form></div></div>`;
  $('ami').after(z);
  const place = document.createElement('i'); place.id = 'amisPlace'; place.hidden = true; $('amisZone').before(place);
  z.addEventListener('click', clic); $('commuSaisie').addEventListener('submit', e => { e.preventDefault(); envoyer(); });
  $('commuTexte').addEventListener('input', () => { activite = performance.now(); if (avis) { avis = ''; $('commuAvis').textContent = ''; } });
  for (const x of ['focus', 'blur']) $('commuTexte').addEventListener(x, () => setTimeout(clavier, 0));
  $('commuListe').addEventListener('scroll', auBas, { passive: true });
  window.visualViewport?.addEventListener('resize', clavier); window.visualViewport?.addEventListener('scroll', clavier);
  addEventListener('tc2-amis', e => { bouton(); if (e.detail?.ecrire && page) ouvrirConversation(e.detail.ecrire); else rendre(); });
  setInterval(() => {
    if (!page || document.visibilityState !== 'visible') return;
    if ((joueurConnecte()?.uid ?? null) !== moi) { moi = joueurConnecte()?.uid ?? null; fils = {}; conversations = null; ferme = {}; return changer(onglet); }
    if (performance.now() >= prochain) lire();
  }, 500);
  branchee = true; addEventListener('resize', placer);
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(placer); for (const e of [b, $('compteInvite'), $('zoneRang'), $('navProfil'), $('menu')]) if (e) ro.observe(e); }
  bouton(); return true;
}
