// Page Communauté (30/12, Louis : « un petit onglet communauté ou amis… une messagerie avec nos amis, et un chat général dans le jeu ») :
// 3 onglets, Amis (la zone de src/amis.js, déplacée ici), Messages (amis acceptés seulement) et Chat général. Serveur : docs/supabase/communaute.sql.
// FERMÉE tant que COMMUNAUTE_OUVERTE vaut false : ni bouton, ni page, ni appel. À mettre à true une fois le SQL installé et accepté par Louis.
// Tout contrôle (longueur, liens, mots, fréquence, blocage) est fait par le serveur ; ici, seulement l'affichage, texte toujours échappé.
// Appels : seulement page ouverte et onglet visible : toutes les 5 s quand ça parle, puis 10 s, puis 30 s. La pastille de l'accueil vient de
// l'appel des amis, qui existait déjà.
// 30/12 au soir : le chat est une fenêtre à onglets transparente (Général, un onglet par ami, +), posée sur l'accueil et sur la partie, et la même dans
// la page Communauté (src/chatOnglets.js). En partie, fenêtre repliée : un seul petit appel toutes les 30 s pour la pastille.
import { appelServeur, joueurConnecte, comptesActifs, ouvrirCompte } from './comptes.js';
import { ouvrirAmis, majAmis, nouvellesAmis, fixerMessages, noterPresence, estEnLigne, amisDabord, presence, peindrePresence, silence } from './amis.js';
import { RECU, visible, sonner, eclat, bandeau, cacherBandeau } from './messageRecu.js';
import { t, langue } from './i18n.js';
import { CHAT_AVANT, marque, fermerConversation, apresFermeture, ongletVisible, obstacles, placeLibre } from './chatOnglets.js';
import { CHAT_FIXE, choix, choisir, oublierChoix, ancrer, placeChoisie, attraper, annulerGeste, gesteEnCours } from './chatPlace.js';
import { appelChat, estGroupe, groupesOuverts, sourds, nomDe, apercu, devant, oublierGroupes, boutonNouveau, vueCreer, vueGroupe, infoGroupe, REFUS_GROUPE } from './groupes.js'; // 31/12 : groupes ('#12' à la place du pseudo)
const COMMUNAUTE_OUVERTE = true; // 30/12 : « message entre amis et un chat général aussi » (Louis)
const ouverte = () => COMMUNAUTE_OUVERTE && !globalThis.__COMMUNAUTE_AVANT_30_12; // avant l'ouverture : globalThis.__COMMUNAUTE_AVANT_30_12 = true
const REGLES = 'tc2-communaute-regles', ABSENTE = new Set(['PGRST202', '42883']), GARDES = 150;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const brut = (balise, s, classe = '') => `<${balise} translate="no"${classe ? ` class="${classe}"` : ''}>${esc(s)}</${balise}>`; // texte d'un joueur : échappé, jamais traduit
const PANNE = 'Connexion impossible : vérifie ton réseau et réessaie.';
const REFUS = {
  ferme: 'C\'est fermé pour le moment.', vide: 'Écris quelque chose d\'abord.', long: 'Ton message est trop long.', lien: 'Les liens et les adresses e-mail ne sont pas autorisés.',
  coordonnees: 'Ne donne jamais de numéro de téléphone ici.', mot: 'Ce message contient un mot interdit.', pseudo: 'Ton pseudo ne permet pas d\'écrire dans le chat général.',
  vite: 'Doucement ! Attends quelques secondes.', limite_jour: 'Tu as beaucoup écrit aujourd\'hui : réessaie plus tard.', repete: 'Tu viens déjà d\'écrire ce message.',
  compte_recent: 'Ton compte est tout neuf : tu pourras écrire dans le chat général un peu plus tard.', pas_ami: 'Vous n\'êtes plus amis.', pas_membre: REFUS_GROUPE.pas_membre,
};
const QUESTION_BLOCAGE = 'bloquer ce joueur ? Tu ne verras plus ses messages. Il ne pourra plus t\'écrire, t\'inviter ni devenir ton ami, et ne sera pas prévenu.';
const MOTIFS = { insulte: 'Insulte', harcelement: 'Harcèlement', arnaque: 'Arnaque', autre: 'Autre' };
const TEXTE_REGLES = ['Respecte les autres : ni insulte, ni menace, ni moquerie.', 'Rien de choquant : ni haine, ni sexe, ni violence.', 'Ne donne jamais ton nom, ton adresse, ton téléphone ou ton école, et ne les demande pas.', 'Ni lien, ni publicité, ni vente.',
  'Un message te gêne ? 🚩 le signale, 🚫 bloque le joueur.', 'Un message peut être retiré, et un joueur privé de parole.', 'Moins de 15 ans ? Demande d\'abord l\'accord d\'un parent.'];

let branchee = false, absente = false, page = false, onglet = 'general', ami = null; // ami : conversation ouverte (pseudo)
let moi = null, fils = {}, conversations = null, ferme = {}, avis = '', enCours = false, envoi = false, signale = 0, reglesVues = false;
let jeu = {}, ecran = '', ouvert = false, contexte = '', listeALire = true, ouverts = new Set(), ordre = [], choisi = 0, aBloquer = 0, prochainPastille = 0, viser = false, versNonLu = false; // fenêtre à onglets ; ouverts : conversations ouvertes avec « + » ; choisi : message touché
let panneau = '', doute = '', amisFiges = []; // groupes : 'creer' ou 'groupe' (membres) à la place des messages ; doute : question posée ; amisFiges : la liste à cocher ne bouge pas sous le doigt
const sansPanneau = () => { panneau = doute = ''; };
let prochain = 0, activite = 0, pannes = 0, tour = 0; // tour : une réponse arrivée après un changement d'onglet est ignorée
const cle = () => (onglet === 'general' ? 'general' : ami ? 'ami:' + ami.toLowerCase() : '');
const fil = () => fils[cle()] || null;
const actif = () => page || ouvert; // le chat est à l'écran
const memeNom = (a, b) => a.toLowerCase() === b.toLowerCase();
const oublier = () => { fils = {}; oublierGroupes(); sansPanneau(); generalVu = aMontrer = null; nomAttendu = avance = false; cacherBandeau(); conversations = null; listeALire = true; ouverts = new Set(); ordre = []; ferme = {}; ami = null; brouillons = {}; if (!CHAT_AVANT && $('commuTexte')) { $('commuTexte').value = ''; cleChamp = ''; } if (!CHAT_AVANT && onglet === 'messages') onglet = 'general'; };

const compteChange = () => { const u = joueurConnecte()?.uid ?? null; if (u === moi) return false; moi = u; oublier(); return true; }; // autre compte : rien ne reste du précédent
// Ce qu'on tape appartient à SON onglet : un mot écrit pour un ami ne peut jamais partir dans le chat général, même si l'onglet change tout seul.
let brouillons = {}, cleChamp = '';
function brouillon() { const k = cle(), c = $('commuTexte'); if (CHAT_AVANT || !c || k === cleChamp) return; brouillons[cleChamp] = c.value; c.value = brouillons[k] || ''; cleChamp = k; }

// ---------------------------------------------------------------- Message d'un ami reçu : son et effet (src/messageRecu.js)
// Aucun appel en plus : on compare le nombre de non lus de deux réponses. Le premier nombre reçu pour un compte (anciens messages) ne dit rien.
let base = { uid: null, n: 0 }, aMontrer = null, nomAttendu = false, avance = false, generalVu = null, lusAmi = 0, neufs = [];
const lit = () => actif() && onglet === 'messages' && !!ami; // conversation ouverte : ses messages arrivent par elle, déjà lus
function compter(n, c = null) { // c : la conversation qui vient de grossir, si la réponse la donne
  const uid = joueurConnecte()?.uid ?? null; if (!RECU || !uid) return; n -= sourds(); // groupe au son coupé : compté dans la pastille, sans son
  const plus = base.uid === uid && n > base.n; base = { uid, n };
  if (plus) recu(c?.p, c && !c.m ? apercu(c) : '');
  else nommer(c);
}
function nommer(c) { if (!nomAttendu || !c) return; nomAttendu = false; if (visible($('chatTabs'))) setTimeout(() => eclat(ongletAmi(c.p))); } // on sait maintenant qui a écrit : son onglet s'allume
function recu(p, texte, lu = false) {
  if (!jeu.pris?.()) sonner();
  aMontrer = { p, texte: texte || '', lu }; if (!p && !lu) { nomAttendu = true; if (actif() && onglet !== 'amis') { listeALire = avance = true; prochain = 0; } } // la liste, qui dit QUI, est lue tout de suite ; la lecture suivante attend le double
  setTimeout(montrer);
}
const ongletAmi = p => [...$('chatTabs').querySelectorAll('.ct-nom[data-qui]')].find(e => memeNom(e.dataset.qui, p))?.parentElement;
function montrer() { // l'effet, là où le joueur peut le voir ; sinon il attend (« Partie trouvée », ouverture de boîte, fenêtre de paiement…)
  if (!aMontrer || jeu.pris?.() || jeu.libre?.() === false) return; const { p, texte, lu } = aMontrer;
  if (!joueurConnecte() || (!lu && !nouvellesAmis().messages)) { aMontrer = null; return; } // lu entre-temps
  if (visible($('chatTabs'))) { aMontrer = null; if (!lu) eclat((p && ongletAmi(p)) || $('commuTitre')); return; }
  if (page) { aMontrer = null; return eclat(document.querySelector('#communaute [data-onglet="chat"]')); }
  if (visible($('chatBulle'))) { aMontrer = null; return eclat($('chatBulle'), 'bulle'); }
  const pause = visible($('pause')); if (contexte === 'partie' && !pause) return; // pendant un lancer ou un duel : jamais de bandeau
  if ([...document.querySelectorAll('.voile, .achat-voile, [aria-modal="true"]')].some(e => e.id !== 'pause' && visible(e))) return;
  aMontrer = null;
  bandeau(nomDe(p), texte, () => {
    if (contexte) { document.body.classList.toggle('chat-sur-pause', pause); if (!ouvert) deplier(); if (p && (!ami || !memeNom(ami, p))) ouvrirConversation(p); poserFenetre(); return; }
    jeu.aller?.(); if (p) ouvrirConversation(p); });
}
function general(f) { if (RECU && f && onglet === 'general' && visible($('commuListe'))) generalVu = f.dernier; }
const pointGeneral = () => RECU && onglet !== 'general' && generalVu !== null && !!fils.general?.messages.some(m => !m.m && !m.c && m.i > generalVu);
// En lisant un ami, une lecture sur trois au plus (et 45 s au moins) est donnée au chat général, À LA PLACE de celle de l'ami : le point sur son onglet
function tourGeneral() {
  if (!RECU || !lit() || !fil() || ferme.general || lusAmi < 2 || performance.now() - (fils.general?.lu ?? -1e9) < 45000) return false;
  lusAmi = 0; return true;
}

// ---------------------------------------------------------------- Serveur
const appeler = (nom, args = {}) => Promise.race([appelChat(nom, args), new Promise((_, ko) => setTimeout(() => ko(new Error('trop long')), 10000))]);
const attente = () => { const calme = performance.now() - activite; return pannes ? Math.min(30000, 5000 * 2 ** pannes) : !cle() ? 20000 : calme < 60000 ? 5000 : calme < 300000 ? 10000 : 30000; };
async function lire() {
  if (enCours || !actif() || !joueurConnecte() || onglet === 'amis') return;
  // Fenêtre à onglets : la liste des conversations est relue quand le nombre de non lus a changé, À LA PLACE d'une lecture du fil (pas d'appel en plus)
  enCours = true; const n = tour, k = !CHAT_AVANT && listeALire && (fil() || ferme.general) ? '' : !CHAT_AVANT && tourGeneral() ? 'general' : cle(), f = fils[k] || null, depuis = f && performance.now() - f.lu < 120000 ? f.dernier : 0; // plus de 2 min sans lire : tout relire (des messages ont pu être retirés entre-temps)
  try {
    const r = await (!k ? appeler('commu_conversations') : k === 'general' ? appeler('commu_general', { p_depuis: depuis }) : appeler('commu_prives', { p_ami: ami, p_depuis: depuis })); if (k.startsWith('ami:')) lusAmi++;
    if (n === tour) { pannes = 0; if (avis === PANNE) avis = ''; recevoir(k, r, depuis); }
  } catch (e) {
    if (ABSENTE.has(e?.code)) { absente = true; bouton(); }
    if (n === tour) { pannes = Math.min(pannes + 1, 3); avis = PANNE; }
  } finally { enCours = false; }
  prochain = n === tour && (CHAT_AVANT || conversations || pannes || absente) && (!cle() || fil() || pannes || Object.values(ferme).some(Boolean)) ? performance.now() + attente() * (avance && !listeALire ? 2 : 1) : 0; if (!listeALire) avance = false; // 0 : il manque encore le fil ou la liste, tout de suite
  rendre();
}
function recevoir(k, r, depuis) {
  noterPresence(r);
  const quoi = k === 'general' ? 'general' : 'prive';
  ferme[quoi] = !!r?.ferme; if (ferme[quoi]) { if (!k) { conversations = []; listeALire = false; } return; }
  if (!k) { const avant = conversations; conversations = r.amis || []; listeALire = false;
    const total = conversations.reduce((s, c) => s + (c.n || 0), 0); const c = conversations.find(c => (c.n || 0) > (avant?.find(a => memeNom(a.p, c.p))?.n || 0) && !c.s && !(lit() && memeNom(c.p, ami))); if (lit()) nommer(c); else compter(total, c);
    if (versNonLu) { versNonLu = false; const c = conversations.find(c => c.n); if (c) ouvrirConversation(c.p); } return fixerMessages(total); }
  if (r.r === 'pas_ami' || r.r === 'pas_membre') { sansPanneau(); ouverts.delete(ami.toLowerCase()); ami = null; conversations = null; listeALire = true; tour++; avis = REFUS[r.r]; return; }
  const f = depuis && fils[k] ? fils[k] : (fils[k] = { messages: [], dernier: 0, max: 200, muet: 0 });
  f.lu = performance.now(); if (r.max) f.max = r.max; f.muet = r.muet ? Date.now() + r.muet * 1000 : 0;
  const nouveaux = (r.messages || []).filter(m => m.i > f.dernier);
  if (nouveaux.length) { f.messages = f.messages.concat(nouveaux).slice(-GARDES); f.dernier = nouveaux.at(-1).i; if (depuis && k === cle()) activite = performance.now();
    const deLui = RECU && depuis && quoi === 'prive' ? nouveaux.filter(m => !m.m && !m.c) : [];
    if (deLui.length) { if (visible($('commuListe'))) { neufs = deLui.map(m => m.i); setTimeout(() => { for (const e of $('commuListe').querySelectorAll('.cm')) if (neufs.includes(+e.dataset.m)) eclat(e, 'ligne'); neufs = []; }); } else if (!infoGroupe(ami)?.s) recu(ami, apercu({ d: deLui.at(-1).p, t: deLui.at(-1).t }), true); } }
  if (k === 'general' && generalVu === null) generalVu = f.dernier;
  if (r.caches) { const c = new Set(r.caches); f.messages = f.messages.filter(m => m.m || !c.has(m.i)).map(m => (c.has(m.i) ? { ...m, t: undefined, c: 1 } : m)); }
  if (!CHAT_AVANT && conversations) {
    if (quoi === 'prive') { const c = conversations.find(c => memeNom(c.p, ami)); if (c) c.n = 0; }
    if ((+r.n || 0) !== conversations.reduce((s, c) => s + (c.n || 0), 0)) listeALire = true;
  }
  compter(+r.n || 0); fixerMessages(+r.n || 0);
}
async function envoyer() {
  const champ = $('commuTexte'), texte = champ?.value.trim(), k = cle(); if (!texte || envoi || !k || (!CHAT_AVANT && k !== cleChamp)) return;
  envoi = true; avis = ''; activite = performance.now(); rendre();
  try {
    const r = await appeler('commu_ecrire', { p_texte: texte, p_ami: k === 'general' ? null : ami });
    if (r.r === 'ok') { if (k !== 'general') ouverts.add(k.slice(4)); if (k === cle() && $('commuTexte').value.trim() === texte) $('commuTexte').value = ''; else if (brouillons[k]?.trim() === texte) delete brouillons[k]; /* (déjà en train d'écrire la suite : on la garde) */ envoi = false; const l = $('commuListe'); if (l) l.dataset.bas = '1'; await attendreLibre(); return lire(); }
    if (r.r === 'muet' && fils[k]) fils[k].muet = Date.now() + r.reste * 1000; else avis = REFUS[r.r] || PANNE;
  } catch { avis = PANNE; }
  envoi = false; rendre();
}
const attendreLibre = async () => { for (let i = 0; i < 100 && enCours; i++) await new Promise(ok => setTimeout(ok, 100)); };
const recharger = async () => { await attendreLibre(); tour++; fils = {}; conversations = null; listeALire = true; prochain = 0; await lire(); };

// ---------------------------------------------------------------- Affichage
const heure = s => { const d = new Date(s * 1000), l = langue === 'en' ? 'en-GB' : 'fr-FR'; return (d.toDateString() === new Date().toDateString() ? '' : d.toLocaleDateString(l, { day: 'numeric', month: 'short' }) + ' ') + d.toLocaleTimeString(l, { hour: '2-digit', minute: '2-digit' }); };
const ligne = m => `<div class="cm${m.m ? ' moi' : ''}${choisi === m.i ? ' choisi' : ''}" data-m="${+m.i}"><div class="cm-corps"><div class="cm-tete">${m.m ? '<b>Toi</b>' : brut('b', m.p ?? ami)}<time translate="no">${esc(heure(m.h))}</time></div>${m.c ? '<i class="petit">Message retiré : il ne respectait pas les règles.</i>' : brut('div', m.t, 'cm-texte')}</div>`
  + (m.m ? '' : `<div class="cm-actes"><button type="button" data-commu="signaler" data-i="${+m.i}" title="Signaler" aria-label="Signaler">🚩</button><button type="button" data-commu="bloquer" data-i="${+m.i}" title="Bloquer" aria-label="Bloquer">🚫</button></div>`)
  + (signale === m.i ? `<div class="cm-motifs"><span>Pourquoi ?</span>${Object.entries(MOTIFS).map(([c, x]) => `<button type="button" class="btn second" data-commu="motif" data-motif="${c}" data-i="${+m.i}">${x}</button>`).join('')}<button type="button" class="btn discret" data-commu="signaler" data-i="${+m.i}">Annuler</button></div>` : '')
  + (aBloquer === m.i ? `<div class="cm-motifs"><span>${brut('b', m.p ?? ami)} : <span>${QUESTION_BLOCAGE}</span></span><button type="button" class="btn second" data-commu="bloquer-oui" data-i="${+m.i}">🚫 Bloquer</button><button type="button" class="btn discret" data-commu="bloquer" data-i="${+m.i}">Annuler</button></div>` : '') + '</div>';
const regles = () => `<div class="commu-regles"><h3>📜 Règles de la Communauté</h3><ul>${TEXTE_REGLES.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
const accepte = () => { try { return localStorage.getItem(REGLES) === '1'; } catch { return reglesVues; } };
const poses = {};
const poser = (id, html) => { // rien de neuf : on ne touche pas à l'écran (défilement, lecteur d'écran) ; un message de plus : on l'ajoute, sans refaire la liste
  const z = $(id), avant = poses[id] ?? ''; if (avant === html) return false;
  if (avant && html.startsWith(avant)) z.insertAdjacentHTML('beforeend', html.slice(avant.length)); else z.innerHTML = html;
  poses[id] = html; return true;
};
// Barre d'onglets : Général (sans croix), un onglet par ami avec qui on a parlé (croix), +
function barre(libre) {
  const uid = joueurConnecte()?.uid, bas = p => p.toLowerCase(), A = libre && !ferme.prive ? (conversations || []).filter(c => ouverts.has(bas(c.p)) || (ami && memeNom(c.p, ami)) || ongletVisible(c, marque(uid, c.p))) : [];
  if (libre && ami && !conversations) A.push({ p: ami });
  ordre = ordre.filter(p => A.some(c => bas(c.p) === p)); for (const c of A) if (!ordre.includes(bas(c.p))) ordre.push(bas(c.p)); // un onglet ne change jamais de place sous le doigt
  const tab = (on, attrs, dedans) => `<button type="button" class="ct-nom" role="tab" aria-selected="${on}" ${attrs}>${dedans}</button>`, G = onglet === 'general';
  const change = poser('chatTabs', `<span class="ct${G ? ' on' : ''}">${tab(G, 'data-onglet="general"', `<span>Général</span>${pointGeneral() ? '<i class="ct-point" title="Nouveaux messages"></i>' : ''}`)}</span>` + ordre.map(p => { const c = A.find(c => bas(c.p) === p), on = !!ami && bas(ami) === p && !G, n = on ? 0 : c.n || 0;
    return `<span class="ct${on ? ' on' : ''}">${tab(on, `data-commu="ouvrir" data-qui="${esc(c.p)}"`, `${devant(c.p)}${brut('span', nomDe(c.p), 'ct-pseudo')}${n ? `<i class="badge">${+n}</i>` : ''}`)}<button type="button" class="ct-croix" data-commu="fermer" data-qui="${esc(c.p)}" title="Fermer la conversation" aria-label="Fermer la conversation">✕</button></span>`; }).join(''));
  $('chatGroupe').classList.toggle('cache', !libre || !estGroupe(ami) || G); $('chatGroupe').setAttribute('aria-pressed', panneau === 'groupe');
  const plus = $('chatPlus'); plus.classList.toggle('cache', !libre || !!ferme.prive); plus.classList.toggle('on', onglet === 'messages' && !ami);
  if (change) $('chatTabs').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (change) debordement();
}
function rendre() {
  brouillon(); general(fils.general);
  if (!CHAT_AVANT) bulle();
  if (!actif()) return;
  peindre('panneau', panneau ? 1 : 0, poserFenetre);
  const connecte = !!joueurConnecte(), N = nouvellesAmis();
  for (const b of document.querySelectorAll('#communaute .salon-mode [data-onglet]')) {
    const o = b.dataset.onglet, n = o === 'amis' ? N.demandes : o === 'messages' || o === 'chat' ? N.messages : 0, on = o === onglet || (o === 'chat' && onglet !== 'amis');
    b.classList.toggle('on', on); b.setAttribute('aria-selected', on); const p = b.querySelector('.badge'); if (p) { p.textContent = n || ''; p.classList.toggle('cache', !n); }
  }
  const zone = $('amisZone'), ici = page && onglet === 'amis' && connecte;
  $('commuAmis').classList.toggle('cache', !ici); if (ici && zone.parentElement !== $('commuAmis')) $('commuAmis').append(zone);
  $('commuFil').classList.toggle('cache', ici);
  if (ici) return;
  const liste = $('commuListe'), f = fil(), quoi = onglet === 'general' ? 'general' : 'prive', libre = connecte && !absente && !ferme[quoi];
  if (!CHAT_AVANT) barre(connecte && !absente);
  else poser('commuTitre', libre && ami && onglet === 'messages' ? `<button type="button" class="btn second" data-commu="retour">← Messages</button>${brut('b', ami)}` : '');
  const enBas = liste.dataset.bas === '1' || liste.scrollHeight - liste.scrollTop - liste.clientHeight < 60;
  let h = '';
  if (!connecte && !CHAT_AVANT && contexte === 'partie') h = '<div class="commu-vide"><p>Pour parler aux autres joueurs, connecte-toi depuis l\'accueil après la partie.</p></div>'; // jamais de compte à créer en pleine partie
  else if (!connecte) h = '<div class="commu-vide"><p><b>Un compte gratuit suffit pour parler aux autres joueurs.</b></p><p class="petit">Les autres ne voient que ton pseudo. Sans compte, tout le reste du jeu marche pareil.</p><button type="button" class="btn" data-commu="compte">Créer un compte</button><button type="button" class="btn second" data-commu="connexion">J\'ai déjà un compte</button></div>';
  else if (absente || ferme[quoi]) h = `<p class="commu-vide">${REFUS.ferme}</p>`;
  else if (panneau) h = panneau === 'creer' ? vueCreer(amisFiges) : vueGroupe(ami, amisFiges, joueurConnecte()?.pseudo, doute);
  else if (!cle()) h = !conversations ? '<p class="commu-vide">Chargement…</p>' : !conversations.length ? '<div class="commu-vide"><p>Ajoute un ami pour lui écrire.</p>' + (page ? '<button type="button" class="btn second" data-onglet="amis">👥 Amis</button>' : '') + '</div>'
    : (groupesOuverts() && conversations.some(c => !estGroupe(c.p)) ? boutonNouveau() : '') + rangees().map(c => `<button type="button" class="commu-conv" data-commu="ouvrir" data-qui="${esc(c.p)}"><span>${devant(c.p)}${brut('b', nomDe(c.p))}${c.n ? `<i class="badge">${+c.n}</i>` : ''}${c.h ? `<time translate="no">${esc(heure(c.h))}</time>` : ''}</span>${c.t ? brut('span', (c.m ? '↪ ' : '') + apercu(c), 'petit') : '<span class="petit">Pas encore de message.</span>'}</button>`).join('');
  else h = !f ? '<p class="commu-vide">Chargement…</p>' : !montres(f).length ? `<p class="commu-vide">${onglet === 'general' ? 'Personne n\'a écrit récemment. Lance la conversation !' : 'Pas encore de message.'}</p>`   : montres(f).map(ligne).join('');
  const change = poser('commuListe', h), k = cle(); peindrePresence();
  if (panneau) { if (liste.dataset.cle !== 'panneau') liste.scrollTop = 0; liste.dataset.cle = 'panneau'; }
  else if (k && change && (enBas || liste.dataset.cle !== k)) liste.scrollTop = liste.scrollHeight;
  else if (!k && liste.dataset.cle !== k) liste.scrollTop = 0;
  if (!panneau && (f || !k)) { liste.dataset.cle = k; delete liste.dataset.bas; }
  auBas();
  if ((signale || aBloquer || choisi) && change) document.querySelector('.cm-motifs')?.scrollIntoView({ block: 'nearest' });
  // Bas de page : règles à accepter une fois, privé de parole, ou saisie
  const ecrire = libre && !!k && !!f && !panneau, muet = ecrire && f.muet > Date.now(), regle = ecrire && !muet && !accepte();
  const min = muet ? Math.ceil((f.muet - Date.now()) / 60000) : 0;
  poser('commuPied', regle ? `${regles()}<button type="button" class="btn" data-commu="accepter">J'ai compris</button>` : muet ? `<p class="commu-muet">${min > 120 ? `Tu ne peux pas écrire pendant encore ${Math.ceil(min / 60)} h.` : `Tu ne peux pas écrire pendant encore ${min} min.`}</p>` : '');
  $('commuSaisie').classList.toggle('cache', !ecrire || muet || regle); $('commuFil').classList.toggle('a-lire', regle);
  if (f) $('commuTexte').maxLength = f.max;
  viserChamp();
  $('commuEnvoyer').disabled = envoi;
  if ($('commuAvis').textContent !== t(avis)) $('commuAvis').textContent = avis;
}
let ordrePlus = null; // liste du « + » : en ligne d'abord, ordre fixé à l'ouverture (une ligne ne saute pas sous le doigt)
function rangees() {
  const G = conversations.filter(c => estGroupe(c.p)), L = conversations.filter(c => !estGroupe(c.p)); // les groupes d'abord
  if (!ordrePlus && estEnLigne('') === null) return conversations; if (!ordrePlus) ordrePlus = amisDabord(L, c => c.p).map(c => c.p);
  const rang = c => { const i = ordrePlus.indexOf(c.p); return i < 0 ? 1e6 : i; }; return [...G, ...L.sort((a, b) => rang(a) - rang(b))];
}
const montres = f => { if (CHAT_AVANT || onglet === 'general' || !ami) return f.messages; const m = marque(joueurConnecte()?.uid, ami); return m ? f.messages.filter(x => apresFermeture(x, m)) : f.messages; }; // conversation fermée puis rouverte : ce qui précède la croix reste caché
function auBas() { // « Nouveaux messages » : seulement si l'on a remonté la liste et qu'un message est arrivé dessous
  const l = $('commuListe'), f = fil(); if (f && l.scrollHeight - l.scrollTop - l.clientHeight < 60) f.vu = f.dernier;
  $('commuBas').classList.toggle('cache', !f || !!panneau || f.dernier <= (f.vu ?? f.dernier));
}
function bouton() { // accueil : bouton et pastille (demandes d'ami + messages non lus)
  const b = $('boutonCommunaute'); if (!b) return;
  b.classList.toggle('cache', absente); const N = nouvellesAmis(), n = joueurConnecte() ? N.demandes + (CHAT_AVANT ? N.messages : 0) : 0, p = b.querySelector('.badge');
  p.textContent = n || ''; p.classList.toggle('cache', !n); placer();
}
// Accueil : première place libre en haut à gauche (sous la barre, à droite ou au-dessous de « Garder ma progression » et du rang)
function placer() {
  const b = $('boutonCommunaute'); if (!b?.offsetParent) return;
  premierePlace(b, CHAT_AVANT ? 0 : 52, '#mesCartons'); /* 💬 juste à côté ; « Mes cartons » (src/mesCartons.js) se range après */
  if (!CHAT_AVANT) bulle();
}
export function premierePlace(b, plus = 0, sauf = '') { // plus : largeur à garder libre à droite ; sauf : bouton qui ne compte pas
  const m = $('menu'); if (!b?.offsetParent || !document.documentElement.classList.contains('ui2')) return;
  const O = b.offsetParent.getBoundingClientRect(), w = b.offsetWidth + plus, h = b.offsetHeight, vu = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' ? e.id === 'boutonCommunaute' && !CHAT_AVANT ? { left: r.left, right: r.right + 52, top: r.top, bottom: r.bottom } /* avec sa bulle 💬 */ : r : null; };
  const R = [...m.querySelectorAll('button, a, #zoneRang' + (sauf ? '' : ', .nom-accueil')), ...document.querySelectorAll('#navProfil, #barreHaut, #nav .nav-onglets')].filter(e => e !== b && !b.contains(e) && !(sauf && e.matches(sauf))).map(vu).filter(Boolean);
  const gauche = Math.max(innerWidth > 720 ? 102 : 14, 0), y0 = 64, places = [[gauche, y0]];
  for (const r of R) if (r.left < innerWidth / 2 && r.top < innerHeight / 2) places.push([r.right + 8, r.top], [gauche, r.bottom + 8]);
  const libre = places.filter(([x, y]) => y >= y0 - 1 && x >= gauche && x + w <= innerWidth - 8 && y + h < innerHeight * .6 && !R.some(r => x < r.right + 4 && x + w > r.left - 4 && y < r.bottom + 4 && y + h > r.top - 4)).sort((a, c) => a[1] - c[1] || a[0] - c[0])[0];
  const [x, y] = libre || [gauche, y0]; b.style.left = Math.round(x - O.left) + 'px'; b.style.top = Math.round(y - O.top) + 'px';
}

// ---------------------------------------------------------------- Gestes
async function clic(e) {
  const o = e.target.closest('[data-onglet]'); if (o) return changer(o.dataset.onglet);
  const b = e.target.closest('[data-commu]'); if (b?.disabled) return;
  if (!b) { const l = !CHAT_AVANT && !page && e.target.closest('.cm:not(.moi)'); if (l && !e.target.closest('.cm-motifs') && !String(getSelection())) { choisi = choisi === +l.dataset.m ? 0 : +l.dataset.m; signale = aBloquer = 0; rendre(); } return; } // fenêtre : toucher un message montre Signaler et Bloquer
  const act = b.dataset.commu, i = +b.dataset.i, m = fil()?.messages.find(x => x.i === i); activite = performance.now();
  if (act === 'compte') return ouvrirCompte('inscription'); if (act === 'connexion') return ouvrirCompte('connexion');
  if (act === 'ouvrir') return ouvrirConversation(b.dataset.qui);
  if (act === 'retour' || act === 'plus') return changer('messages');
  if (act.startsWith('grp-')) return clicGroupe(act.slice(4), b.dataset.qui);
  if (act === 'replier') return replier();
  if (act === 'reglages') return reglages($('chatReglages').classList.contains('cache'));
  if (act === 'txt') { choisir(situationJoueur(), { txt: +b.dataset.t }); return appliquerReglages(); }
  if (act === 'remise') { oublierChoix(situationJoueur()); return poserFenetre(); }
  if (act === 'fermer') return fermerOnglet(b.dataset.qui);
  if (act === 'accepter') { reglesVues = true; try { localStorage.setItem(REGLES, '1'); } catch { /* cette fois seulement */ } rendre(); return $('commuTexte').focus(); }
  if (act === 'bas') { $('commuListe').scrollTop = $('commuListe').scrollHeight; return auBas(); }
  if (act === 'signaler') { signale = signale === i ? 0 : i; aBloquer = 0; return rendre(); }
  if (act === 'bloquer' && m && !CHAT_AVANT) { aBloquer = aBloquer === i ? 0 : i; signale = 0; return rendre(); } // jamais de confirm() : il figerait la partie
  if (act === 'motif' && m) {
    const k = cle(); signale = 0; avis = '';
    try {
      const r = await appeler('commu_signaler', { p_genre: k === 'general' ? 'general' : estGroupe(ami) ? 'groupe' : 'prive', p_id: i, p_motif: b.dataset.motif });
      if (r === 'limite_jour') avis = 'Tu as déjà beaucoup signalé aujourd\'hui : bloque plutôt ce joueur.';
      else { if (fils[k]) fils[k].messages = fils[k].messages.filter(x => x.i !== i); avis = '✅ Merci, c\'est signalé. Tu ne verras plus ce message.'; }
    } catch { avis = PANNE; }
    return rendre();
  }
  if ((act === 'bloquer' || act === 'bloquer-oui') && m) {
    const p = m.p ?? ami; aBloquer = 0; if (CHAT_AVANT && !confirm(p + ' : ' + t(QUESTION_BLOCAGE))) return;
    let r = null; try { r = await appeler('ami_bloquer', { p_pseudo: p, p_bloquer: true }); } catch { /* panne */ }
    if (r !== 'ok') { avis = r === 'trop_bloques' ? 'Tu as déjà bloqué trop de joueurs.' : PANNE; return rendre(); }
    ouverts.delete(p.toLowerCase()); if (onglet === 'messages' && !estGroupe(ami)) { // (dans un groupe, on y reste : ses messages disparaissent)
      ami = null; if (!CHAT_AVANT) onglet = 'general'; } await recharger(); avis = '🚫 Joueur bloqué. Pour le débloquer : onglet Amis.'; return rendre();
  }
}
function changer(o) {
  if (o === 'chat') { if (onglet !== 'amis') return; o = 'general'; }
  versNonLu = false; onglet = o; ami = null; sansPanneau(); ordrePlus = null; tour++; avis = ''; signale = choisi = aBloquer = 0; prochain = 0; activite = performance.now();
  if (o === 'messages') { listeALire = true; if (CHAT_AVANT) conversations = null; } $('commuListe').dataset.cle = '…';
  rendre(); if (o === 'amis') ouvrirAmis(); else lire();
}
function ouvrirConversation(p) { versNonLu = false; sansPanneau(); onglet = 'messages'; ami = p; ouverts.add(p.toLowerCase()); tour++; avis = ''; signale = choisi = aBloquer = 0; prochain = 0; activite = performance.now(); if (estGroupe(p) && conversations) listeALire = false; rendre(); lire(); } // (groupe : ses messages d'abord ; la liste est relue ensuite si le nombre de non lus ne colle pas)

// ---------------------------------------------------------------- Groupes (src/groupes.js)
const relireListe = async () => { await attendreLibre(); listeALire = true; prochain = 0; await lire(); if (!listeALire && estGroupe(ami)) prochain = 0; }; // puis les messages tout de suite, sans attendre les 5 s
let occupeGroupe = false;
async function agirGroupe(nom, args) { // rend la réponse si c'est « ok », sinon dit pourquoi
  if (occupeGroupe) return null; occupeGroupe = true; avis = '';
  try { const r = await appeler(nom, args), x = r?.r ?? r; if (x === 'ok') return r; avis = REFUS_GROUPE[x] || PANNE; if (x === 'pas_membre') { sansPanneau(); prochain = 0; } }
  catch { avis = PANNE; } finally { occupeGroupe = false; }
  rendre(); return null;
}
async function clicGroupe(act, qui) {
  const g = estGroupe(ami) ? +ami.slice(1) : 0; avis = '';
  if (act === 'nouveau' || act === 'membres') { amisFiges = (conversations || []).filter(c => !estGroupe(c.p)).map(c => c.p); amisFiges = amisDabord(amisFiges); doute = ''; panneau = act === 'nouveau' ? 'creer' : panneau ? '' : 'groupe'; signale = aBloquer = choisi = 0; rendre(); if (panneau === 'groupe') return relireListe(); return; }
  if (act === 'fermer') { sansPanneau(); return rendre(); }
  if (act === 'non' || act === 'quitter' || act === 'retirer') { doute = act === 'non' ? '' : act === 'quitter' ? act : qui; rendre(); return $('commuListe').querySelector('.grp-sur')?.scrollIntoView({ block: 'nearest' }); }
  if (!g) return;
  if (act === 'son') { const s = !infoGroupe(ami)?.s; if (await agirGroupe('groupe_sourdine', { p_g: g, p_oui: s })) { base = { uid: null, n: 0 }; await relireListe(); } return; } // le compte repart de zéro : remettre le son ne sonne pas pour d'anciens messages
  if (act === 'ajouter') { if (await agirGroupe('groupe_ajouter', { p_g: g, p_ami: qui })) await relireListe(); return; }
  if (act === 'retirer-oui') { if (await agirGroupe('groupe_retirer', { p_g: g, p_pseudo: qui })) { doute = ''; await relireListe(); } return; }
  if (act === 'quitter-oui' && await agirGroupe('groupe_retirer', { p_g: g, p_pseudo: null })) { const k = cle(); ouverts.delete(ami); delete brouillons[k]; onglet = 'general'; ami = null; sansPanneau(); await recharger(); avis = 'Tu as quitté le groupe.'; rendre(); }
}
async function formulaireGroupe(e) {
  const F = e.target.closest('[data-grp]'); if (!F) return; e.preventDefault(); const nom = F.elements.nom.value.trim();
  if (F.dataset.grp === 'nommer') { if (estGroupe(ami) && await agirGroupe('groupe_nommer', { p_g: +ami.slice(1), p_nom: nom })) { avis = '✅ Nom changé.'; await relireListe(); } return; }
  const amis = [...F.querySelectorAll('[name="ami"]:checked')].map(x => x.value), r = amis.length > 7 ? (avis = REFUS_GROUPE.plein, rendre()) : await agirGroupe('groupe_creer', { p_nom: nom, p_amis: amis });
  if (r) { await relireListe(); ouvrirConversation('#' + r.g); }
}

// ---------------------------------------------------------------- Fenêtre transparente (accueil et partie)
async function fermerOnglet(p) { // la croix : l'onglet s'en va, et revient avec le prochain message envoyé ou reçu
  const uid = joueurConnecte()?.uid, k = 'ami:' + p.toLowerCase(), c = conversations?.find(c => memeNom(c.p, p)), f = fils[k], dernier = f?.messages.at(-1); if (!uid) return;
  const m = { i: f?.dernier || 0, h: Math.max(dernier?.h || 0, f ? 0 : c?.h || 0, marque(uid, p)?.h || 0), n: f ? 0 : c?.n || 0 };
  fermerConversation(uid, p, m); ouverts.delete(p.toLowerCase()); delete fils[k];
  if (ami && memeNom(ami, p)) changer('general'); else rendre();
  if (m.n) try { // fermé sans l'avoir ouvert : les messages non lus sont marqués lus (sinon la pastille resterait allumée pour un onglet absent)
    const r = await appeler('commu_prives', { p_ami: p, p_depuis: Number.MAX_SAFE_INTEGER });
    if (r && !r.r && !r.ferme) { fermerConversation(uid, p, { ...m, n: 0 }); if (c) c.n = 0; listeALire = true; fixerMessages(+r.n || 0); }
  } catch { /* réseau coupé : au prochain message */ }
}
function replier() { if (!ouvert) return; document.body.classList.remove('chat-sur-pause'); ouvert = viser = false; tour++; signale = choisi = aBloquer = 0; $('commuTexte').blur(); reglages(false); clavier(); poserFenetre(); bulle(); }
function deplier(ecrire) {
  if (ouvert || page || !contexte) return;
  compteChange(); ouvert = true; prochain = 0; activite = performance.now(); if (onglet === 'amis') onglet = 'general'; listeALire = true; poserFenetre();
  const c = nouvellesAmis().messages && conversations?.find(c => c.n); if (c) ouvrirConversation(c.p); else { versNonLu = !!nouvellesAmis().messages; rendre(); lire(); }
  viser = !!ecrire; viserChamp();
}
function viserChamp() { // Entrée : écrire tout de suite, dès que la saisie est là
  if (!viser || !$('commuTexte').offsetParent) return; viser = false; $('commuTexte').focus({ preventScroll: true });
}
const elements = () => [$('chatFen'), $('chatBulle')];
let place = null, placeBulle = null; // place de la fenêtre par situation : elle ne bouge que si elle gêne
const situation = () => contexte + (contexte === 'partie' ? (jeu.lancer?.() ? ':jeu' : ':autre') : '');
// Place choisie par le joueur (src/chatPlace.js) : une pour l'accueil, une pour la partie, et chacune en portrait et en paysage
let sens = '', largeur = 0;
function situationJoueur() { // le clavier du téléphone raccourcit parfois l'écran : ce n'est pas une rotation
  if (!sens || innerWidth !== largeur || document.activeElement !== $('commuTexte')) { sens = innerHeight >= innerWidth ? 'portrait' : 'paysage'; largeur = innerWidth; }
  return contexte + ':' + sens;
}
const mien = quoi => (CHAT_FIXE || !contexte ? null : placeChoisie(choix(situationJoueur())[quoi], quoi === 'bulle' ? 44 : 0));
let situationGeste = '';
const FOND = 42, TEXTES = ['Petit texte', 'Texte moyen', 'Grand texte']; // transparence du fond (%) et tailles du texte
function appliquerReglages() {
  if (CHAT_FIXE || !contexte) return; const c = choix(situationJoueur()), fond = Number.isFinite(c.fond) ? Math.max(0, Math.min(90, c.fond)) : FOND, txt = [0, 1, 2].includes(c.txt) ? c.txt : 1;
  peindre('fond', fond, () => { $('chatFen').style.setProperty('--fond', (100 - fond) / 100); $('chatFond').value = fond; $('chatFondVal').textContent = fond + ' %'; });
  peindre('txt', txt, () => { $('chatFen').dataset.txt = txt; for (const b of $('chatReglages').querySelectorAll('[data-t]')) { b.classList.toggle('on', +b.dataset.t === txt); b.setAttribute('aria-pressed', +b.dataset.t === txt); } });
}
function reglages(oui) { if (CHAT_FIXE) return; $('chatFen').classList.toggle('regler', oui); $('chatReglages').classList.toggle('cache', !oui); $('chatReglage').setAttribute('aria-expanded', oui); if (oui) $('commuTexte').blur(); else if (cle()) $('commuListe').scrollTop = $('commuListe').scrollHeight; }
const formes = n => { const F = $('chatFen'); F.classList.toggle('etroite', n.w < 300); F.classList.toggle('basse', n.h < 170); };
function debordement() { if (!CHAT_FIXE && ouvert) { const T = $('chatTabs'); T.classList.toggle('deborde', T.scrollWidth > T.clientWidth + 1); } }
function poserFenetre() { // bulle ou fenêtre : au bon endroit pour la situation (accueil, partie, page)
  const F = $('chatFen'), B = $('chatBulle'), fil = $('commuFil'); if (!F) return;
  const maison = page ? $('communaute').querySelector('.commu') : F; if (fil.parentElement !== maison) maison.append(fil);
  F.classList.toggle('cache', page || !ouvert); B.classList.toggle('cache', page || ouvert || !contexte || absente);
  if (gesteEnCours() || situationGeste) { if (page || !contexte || situationGeste !== situationJoueur() + ouvert) { annulerGeste(); situationGeste = ''; } else return; } // le joueur la tient
  if (page || !contexte) return;
  const partie = contexte === 'partie', tel = innerWidth <= 720, S = situation(), enJeu = S === 'partie:jeu', b = $('boutonCommunaute')?.getBoundingClientRect();
  F.classList.toggle('en-partie', partie); B.classList.toggle('en-partie', partie);
  const mB = mien('bulle'), mF = mien('fen'); F.classList.toggle('a-moi', !!mF); B.classList.toggle('a-moi', !!mB); appliquerReglages();
  const R = enJeu || (ouvert ? mF : mB) ? [] : obstacles(elements()), taille = B.offsetWidth || 44;
  // En plein lancer, places fixes : sous la jauge et le chrono, loin du lanceur et du Coup de pouce. Ailleurs : la place libre la plus proche.
  const prefB = partie ? { x: tel ? 62 : 72, y: innerHeight - (tel ? 64 : 18) - 44 } : b?.width ? { x: b.right + 8, y: b.top } : { x: tel ? 14 : 102, y: 70 };
  placeBulle = mB || placeLibre([[taille, 44]], prefB, R) || { ...prefB }; B.style.left = placeBulle.x + 'px'; B.style.top = placeBulle.y + 'px';
  const auClavier = document.body.classList.contains('commu-clavier'); if (!ouvert || (CHAT_FIXE && auClavier)) return;
  const w = tel ? innerWidth - 12 : Math.round(Math.min(360, Math.max(280, innerWidth * .26))), h = partie ? (tel ? 190 : 250) : tel ? 300 : 320, l = Math.max(230, w - 60);
  const pref = partie ? { x: tel ? 6 : 12, y: tel ? 138 : 132 } : { x: tel ? 6 : 102, y: 116 };
  place = mF || placeLibre([[w, h], [w, 200], [l, 250], [l, 190], [w, 136], [230, 190], [w, 112]], pref, R) || { ...pref, w, h: Math.min(h, innerHeight - pref.y - 6) };
  F.classList.toggle('grp-ouvert', !!panneau); if (panneau) { const h = Math.max(place.h, Math.min(430, innerHeight - 16)); place = { ...place, h, h0: place.h, y: Math.max(8, Math.min(place.y, innerHeight - h - 8)) }; } // groupes : plus haute le temps du panneau (h0 : sa vraie hauteur)
  const L = $('commuListe'), enBas = L.scrollHeight - L.scrollTop - L.clientHeight < 60;
  Object.assign(F.style, { left: place.x + 'px', top: place.y + 'px', width: place.w + 'px', height: place.h + 'px' }); if (!CHAT_FIXE) { formes(place); debordement(); if (auClavier) caler(); } if (enBas && cle()) L.scrollTop = L.scrollHeight;
}
const peint = {}; const peindre = (k, v, f) => { if (peint[k] !== v) { peint[k] = v; f(v); } }; // une écriture à l'écran seulement si la valeur change
export function bulle() { // 💬 : pastille = messages non lus
  const n = joueurConnecte() ? nouvellesAmis().messages : 0, B = $('chatBulle'); if (!B) return;
  peindre('n', n, () => { const p = B.querySelector('.badge'); p.textContent = n || ''; p.classList.toggle('cache', !n); });
  if (contexte !== 'partie' && !page && placeBulle && !ouvert && !gesteEnCours() && !mien('bulle')) { const b = $('boutonCommunaute')?.getBoundingClientRect(); if (b?.width && Math.abs(b.right + 8 - placeBulle.x) + Math.abs(b.top - placeBulle.y) > 1) poserFenetre(); }
}
let signature = '';
function suivreJeu() { // 2 fois par seconde : où en est-on, et la fenêtre gêne-t-elle un bouton ?
  const c = !jeu.libre?.() ? '' : jeu.enPartie?.() ? 'partie' : ecran === 'menu' ? 'accueil' : ecran === 'ami' && !globalThis.__SANS_CHAT_DEFI_30_12 ? 'defi' : '';
  if (c !== contexte) { const partie = c === 'partie'; contexte = c; if (partie || !c) ouvert = false; signature = ''; prochainPastille = performance.now() + 5000; } // une partie commence : repliée
  if (page) return;
  if (!contexte) { peindre('rien', signature = 'rien', poserFenetre); return; } peint.rien = 0;
  const S = situation(); let s = S + innerWidth + 'x' + innerHeight + ouvert;
  if (S !== 'partie:jeu' && !mien(ouvert ? 'fen' : 'bulle')) { const R = obstacles(elements()), P = ouvert ? place : placeBulle; s += P && R.some(r => P.x < r.right + 2 && P.x + (P.w || 44) > r.left - 2 && P.y < r.bottom + 2 && P.y + (P.h || 44) > r.top - 2) ? 'gene' + R.length : ''; }
  if (s !== signature) { signature = s; poserFenetre(); rendre(); }
}
async function lirePastille() { // en partie, fenêtre repliée : la pastille seulement (le petit appel de l'accueil, moins souvent)
  prochainPastille = performance.now() + 30000;
  const liste = RECU && !ferme.prive && !(conversations && !conversations.length); // la liste donne aussi le pseudo et le début du message, pour le même nombre d'appels
  try { const r = await appeler(liste ? 'commu_conversations' : 'ami_nouvelles'); if (liste) { if (!actif()) recevoir('', r); return; } noterPresence(r); if (r && 'messages' in r) { if (r.messages !== nouvellesAmis().messages) listeALire = true; fixerMessages(+r.messages || 0); } } catch (e) { if (ABSENTE.has(e?.code)) prochainPastille = Infinity; }
}
function touches(e) { // PC : Entrée ouvre (en partie), Échap replie ; ce qu'on tape dans la fenêtre ne va jamais au jeu
  const dedans = $('chatFen').contains(e.target);
  if (e.key === 'Escape' && ouvert && !page && e.type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); return replier(); }
  if (dedans) return e.stopImmediatePropagation();
  if (e.key !== 'Enter' || e.type !== 'keydown' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || contexte !== 'partie' || !joueurConnecte() || absente || e.target.closest?.('input, textarea, select') || jeu.fenetre?.()) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (ouvert) { reglages(false); $('commuTexte').focus({ preventScroll: true }); } else deplier(true);
}
function caler() { // clavier ouvert : à la place choisie si elle est visible en entier, sinon juste au-dessus du clavier
  const v = window.visualViewport, z = $('chatFen'), bas = v.offsetTop + v.height, m = !!mien('fen'); let y = place?.y, h = place?.h;
  if (!m || !(y >= v.offsetTop && y + h <= bas)) { h = Math.min(m || h > 160 ? h : 190, v.height - 12); y = bas - h - 6; }
  z.style.height = h + 'px'; z.style.top = y + 'px';
}
function gestes() { // déplacer par la barre du haut ou le 💬, étirer par le coin
  const F = $('chatFen'), B = $('chatBulle'), T = $('chatTabs'), auClavier = () => document.body.classList.contains('commu-clavier'), bas = () => { const v = window.visualViewport; return v && auClavier() ? v.offsetTop + v.height : innerHeight; };
  let suivreBas = false; const debut = el => () => { situationGeste = situationJoueur() + ouvert; el.classList.add('a-moi'); const L = $('commuListe'); suivreBas = L.scrollHeight - L.scrollTop - L.clientHeight < 60; };
  const fin = quoi => r => { const s = situationJoueur(), bon = situationGeste === s + ouvert; situationGeste = ''; if (bon) choisir(s, { [quoi]: ancrer(r) }); poserFenetre(); };
  attraper($('commuTitre'), { el: F, bas, debut: debut(F), defile: e => T.classList.contains('deborde') && T.contains(e.target), fin: r => fin('fen')({ ...r, w: place.w, h: place.h0 ?? place.h }) }); // (clavier ouvert : la hauteur affichée peut être réduite, on garde la vraie)
  attraper($('chatPoignee'), { el: F, bas, etirer: true, debut: debut(F), pendant: r => { formes(r); if (suivreBas) $('commuListe').scrollTop = 1e7; }, fin: fin('fen') });
  attraper(B, { el: B, bas, debut: debut(B), fin: fin('bulle') });
  T.addEventListener('wheel', e => { if (T.classList.contains('deborde')) T.scrollLeft += e.deltaY || e.deltaX; }, { passive: true });
  $('chatFond').addEventListener('input', e => { choisir(situationJoueur(), { fond: +e.target.value }); appliquerReglages(); });
}

// Clavier du téléphone : la page se cale sur la partie visible de l'écran, la saisie reste juste au-dessus du clavier
function clavier() {
  const v = window.visualViewport, z = page || CHAT_AVANT ? $('communaute') : $('chatFen'); if (!v || !z) return;
  const oui = actif() && document.activeElement === $('commuTexte') && innerHeight - v.height > 120, l = $('commuListe'), bas = l.scrollHeight - l.scrollTop - l.clientHeight < 60;
  const avant = document.body.classList.contains('commu-clavier'); document.body.classList.toggle('commu-clavier', oui);
  if (z.id === 'chatFen') { // la fenêtre se pose juste au-dessus du clavier, puis revient à sa place
    if (oui && !CHAT_FIXE) { if (!gesteEnCours()) caler(); } else if (oui) { const h = Math.min(place?.h > 160 ? place.h : 190, v.height - 12); z.style.height = h + 'px'; z.style.top = v.offsetTop + v.height - h - 6 + 'px'; } else if (avant) poserFenetre();
    if (bas) l.scrollTop = l.scrollHeight; return;
  }
  z.style.top = oui ? v.offsetTop + 'px' : ''; z.style.height = oui ? v.height + 'px' : ''; if (bas) l.scrollTop = l.scrollHeight;
}

// ---------------------------------------------------------------- Branchements (main.js)
export function pageCommunaute(e) { // un écran s'ouvre
  ecran = e; if (!branchee) return;
  const avant = page; page = ecran === 'communaute'; if (page) ouvert = false;
  if (!CHAT_AVANT) { if (avant && !page && onglet === 'amis') onglet = 'general'; suivreJeu(); poserFenetre(); }
  if (!page) { if (avant) { tour++; clavier(); } if ($('amisZone').parentElement === $('commuAmis')) { $('amisPlace').after($('amisZone')); majAmis(); } return bouton(); } // la zone des amis retourne dans « Entre amis »
  compteChange();
  if (!CHAT_AVANT) { const c = nouvellesAmis().messages && conversations?.find(c => c.n); if (c) return ouvrirConversation(c.p); const non = nouvellesAmis().messages && !nouvellesAmis().demandes; changer(non ? 'messages' : 'amis'); versNonLu = !!non; return; } // le chat a sa bulle : la page s'ouvre sur les amis, sauf message non lu
  changer(nouvellesAmis().messages ? 'messages' : nouvellesAmis().demandes ? 'amis' : onglet);
}
export function brancherCommunaute(j = {}) { // rend true si la page existe
  jeu = j;
  if (!ouverte() || !comptesActifs() || !$('amisZone')) return false;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'boutonCommunaute'; b.className = 'btn second'; b.dataset.ecran = 'communaute'; b.title = 'Communauté';
  b.innerHTML = `<span>${CHAT_AVANT ? '💬' : '👥'}</span>` + ' <span class="lib">Communauté</span><b class="badge cache"></b>'; $('compteInvite').before(b);
  const z = document.createElement('div'); z.id = 'communaute'; z.className = 'ecran menus cache';
  z.innerHTML = `<div class="menu-centre panneau commu"><h2>💬 Communauté</h2><div class="salon-mode" role="tablist">${(CHAT_AVANT ? [['amis', '👥 Amis'], ['messages', '✉️ Messages'], ['general', '🌍 Chat général']] : [['amis', '👥 Amis'], ['chat', '💬 Chat']]).map(([o, x]) => `<button type="button" class="chip-skin" role="tab" data-onglet="${o}"><span>${x}</span><b class="badge cache"></b></button>`).join('')}</div>
    <div id="commuAmis" class="cache"></div>
    <div id="commuFil"><div id="commuTitre">${CHAT_AVANT ? '' : '<div id="chatTabs" role="tablist"></div><button type="button" id="chatPlus" data-commu="plus" title="Écrire à un ami" aria-label="Écrire à un ami">＋</button><button type="button" id="chatGroupe" class="cache" data-commu="grp-membres" title="Membres du groupe" aria-label="Membres du groupe">👥</button><button type="button" id="chatReplier" data-commu="replier" title="Replier le chat" aria-label="Replier le chat">▾</button>'}</div><div id="commuListe" tabindex="0" role="log" aria-label="Messages"></div><button type="button" id="commuBas" class="btn second cache" data-commu="bas">↓ Nouveaux messages</button>
      <div id="commuAvis" class="petit" role="status"></div><div id="commuPied"></div>
      <form id="commuSaisie" class="cache"><input id="commuTexte" type="text" enterkeyhint="send" autocomplete="off" placeholder="Ton message" aria-label="Ton message"><button class="btn" id="commuEnvoyer">Envoyer</button></form></div></div>`;
  $('ami').after(z);
  if (!CHAT_AVANT) {
    const F = document.createElement('div'), B = document.createElement('button'); F.id = 'chatFen'; F.className = 'cache'; F.setAttribute('role', 'dialog'); F.setAttribute('aria-label', 'Chat');
    B.type = 'button'; B.id = 'chatBulle'; B.className = 'cache'; B.title = 'Chat'; B.setAttribute('aria-label', 'Chat'); B.innerHTML = '<span>💬</span><b class="badge cache"></b>';
    if (!CHAT_FIXE) { F.classList.add('libre'); B.classList.add('libre'); F.innerHTML = `<div id="chatReglages" class="cache" role="group" aria-label="Réglages du chat"><label for="chatFond"><span>Transparence du fond</span> <b id="chatFondVal" translate="no"></b></label><input type="range" id="chatFond" min="0" max="90" step="2">
      <span>Taille du texte</span><div class="cr-tailles">${TEXTES.map((x, i) => `<button type="button" class="btn second" data-commu="txt" data-t="${i}" title="${x}" aria-label="${x}">A</button>`).join('')}</div><button type="button" class="btn second" data-commu="remise">Remettre comme avant</button></div>
      <button type="button" id="chatReglage" data-commu="reglages" title="Réglages du chat" aria-label="Réglages du chat" aria-expanded="false">⚙️</button><div id="chatPoignee" title="Changer la taille"></div>`; }
    if (!CHAT_FIXE) { B.title = 'Chat (glisser pour déplacer)'; const prise = document.createElement('div'); prise.id = 'chatPrise'; prise.title = 'Glisser pour déplacer'; $('chatReplier').before(prise); } // poignée visible
    document.body.append(F, B); if (!CHAT_FIXE) gestes(); F.addEventListener('click', clic); B.addEventListener('click', () => deplier()); for (const x of ['keydown', 'keyup', 'keypress']) addEventListener(x, touches, true);
    for (const x of ['pointerdown', 'wheel', 'contextmenu']) F.addEventListener(x, e => e.stopPropagation(), { passive: true }); // un doigt dans la fenêtre ne va jamais au jeu
  }
  const place = document.createElement('i'); place.id = 'amisPlace'; place.hidden = true; $('amisZone').before(place);
  z.addEventListener('click', clic); $('commuSaisie').addEventListener('submit', e => { e.preventDefault(); envoyer(); }); $('commuListe').addEventListener('submit', formulaireGroupe);
  $('commuTexte').addEventListener('input', () => { activite = performance.now(); if (avis) { avis = ''; $('commuAvis').textContent = ''; } });
  for (const x of ['focus', 'blur']) $('commuTexte').addEventListener(x, () => setTimeout(clavier, 0));
  $('commuListe').addEventListener('scroll', auBas, { passive: true });
  window.visualViewport?.addEventListener('resize', clavier); window.visualViewport?.addEventListener('scroll', clavier);
  addEventListener('tc2-amis', e => { const N = nouvellesAmis(); if (N.de && N.de === joueurConnecte()?.uid && !lit()) compter(N.messages); if (contexte !== 'partie') bouton(); if (e.detail?.ecrire && page) ouvrirConversation(e.detail.ecrire); else rendre(); });
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (!CHAT_AVANT) { suivreJeu(); if (contexte === 'partie' && !ouvert && !absente && joueurConnecte() && performance.now() >= prochainPastille) lirePastille();
      else if (RECU && !contexte && !page && !absente && joueurConnecte() && silence() > 44000 && performance.now() >= prochainPastille) lirePastille(); // atelier, boutique… : à la place du petit appel des 45 s (src/amis.js)
      if (aMontrer) montrer(); if (!visible($('pause'))) document.body.classList.remove('chat-sur-pause'); }
    if (!actif()) return;
    if (compteChange()) return changer(onglet);
    if (performance.now() >= prochain) lire();
  }, 500);
  branchee = true; addEventListener('resize', placer); if (!CHAT_FIXE) addEventListener('resize', () => { if (!page && contexte) { signature = ''; suivreJeu(); } }); // écran tourné : ramenée aussitôt dans le cadre
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(placer); for (const e of [b, $('compteInvite'), $('zoneRang'), $('navProfil'), $('menu')]) if (e) ro.observe(e); }
  bouton(); return true;
}
