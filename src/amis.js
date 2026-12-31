// Amis par pseudo (28/12, Louis : « qu'on puisse ajouter d'autres joueurs grâce à leur pseudo ») : docs/supabase/amis.sql.
// Écran « Entre amis » : ajouter en tapant le pseudo, répondre aux demandes, inviter un ami dans le salon (il rejoint sans taper le
// code), retirer, bloquer. Joueurs avec compte ; sans compte : une ligne propose d'en créer un. Rien n'oblige à avoir des amis.
// Base sans amis.sql : tout reste caché, sans erreur. Appels : à l'ouverture de l'écran, puis sur l'accueil toutes les 20 s au plus
// (onglet visible), jamais en partie. Interrupteur : ligne SANS_AMIS ci-dessous.
import { appelServeur, appelPublic, joueurConnecte, comptesActifs, ouvrirCompte } from './comptes.js';
import { appelChat } from './groupes.js';
import { t } from './i18n.js';
const SANS_AMIS = !!globalThis.__SANS_AMIS_28_12; // globalThis.__SANS_AMIS_28_12 = true : pas d'amis (ni écran, ni invitation), noms en double et pseudos comme avant
const SANS_PRESENCE = !!globalThis.__SANS_PRESENCE_30_12; // globalThis.__SANS_PRESENCE_30_12 = true : ni statut des amis, ni case, ni appel de plus
const PERIODE = 20000, VALABLE = 600; // accueil : un appel toutes les 20 s ; une invitation vaut 10 min
const ABSENTE = new Set(['PGRST202', '42883']); // la base n'a pas (encore) amis.sql
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nom = p => `<b translate="no">${esc(p)}</b>`;

let jeu = null;            // { accueil(), salon(), rejoindre(code), aller() } donnés par main.js
let presente = null;       // la base connaît les amis ? null = pas encore demandé
let etat = null;           // dernière réponse de ami_etat (null : pas encore lue)
let invitations = [];      // [{ pseudo, code, fin (ms) }]
let messagesDe = null; // compte dont vient ce nombre (null : rien reçu encore)
let messages = 0; // 30/12 : messages d'amis non lus (docs/supabase/communaute.sql ; 0 sans ce fichier)
let demandes = 0, dernier = -1e9, enCours = false, occupe = false, avis = '';
let aLire = false, trier = true, rendu = ''; // trier : remettre les amis en ligne en tête à la prochaine lecture ; rendu : ce qui est à l'écran
let invites = new Map();   // pseudo → heure de l'invitation envoyée dans CE salon
let codeInvites = '';

// 30/12 (Louis : « voir aussi le statut en ligne ou hors ligne de nos amis ») : docs/supabase/amis-presence.sql. Les réponses du serveur portent alors
// « en_ligne » (pseudos des amis en ligne) ; sans ce fichier, rien ne s'affiche. Un appel toutes les 45 s au plus suffit pour rester « en ligne ».
const VIVANT = 45000, PERIME = 180000;
let enLigne = null, enLigneDe = null, recuLe = -1e9; // enLigne : Set de pseudos en minuscules ; null = inconnu
let ordreAmis = null; // ordre affiché, fixé à l'ouverture : une ligne ne saute pas sous le doigt
export function noterPresence(r) { // toute réponse du serveur qui la donne (amis ou chat)
  if (SANS_PRESENCE || !Array.isArray(r?.en_ligne)) return;
  enLigne = new Set(r.en_ligne.map(p => String(p).toLowerCase())); enLigneDe = joueurConnecte()?.uid ?? null; recuLe = performance.now(); peindrePresence();
}
export const estEnLigne = p => (!enLigne || enLigneDe !== (joueurConnecte()?.uid ?? null) || performance.now() - recuLe > PERIME ? null : enLigne.has(p.toLowerCase())); // true, false, ou null (inconnu : rien à l'écran)
export const amisDabord = (L, qui = x => x) => [...L.filter(x => estEnLigne(qui(x))), ...L.filter(x => !estEnLigne(qui(x)))]; // en ligne d'abord, sinon l'ordre reçu
export const presence = (p, courte) => `<span class="presence${courte ? ' courte' : ''}" data-presence="${esc(p)}"></span>`; // vide ; peindrePresence() la remplit sans refaire la liste
export function peindrePresence() {
  for (const e of document.querySelectorAll('[data-presence]')) {
    const v = estEnLigne(e.dataset.presence), x = v === null ? '' : v ? 'oui' : 'non'; if ((e.dataset.etat || '') === x) continue;
    e.dataset.etat = x; e.innerHTML = x ? `<i aria-hidden="true"></i><span>${v ? 'En ligne' : 'Hors ligne'}</span>` : ''; if (e.classList.contains('courte')) e.title = x ? (v ? 'En ligne' : 'Hors ligne') : '';
  }
}

const REPONSES = {
  envoyee: '✅ Demande envoyée.', ami: '✅ Vous êtes amis !', deja_ami: 'Vous êtes déjà amis.', deja_envoyee: 'Demande déjà envoyée : attends sa réponse.',
  inconnu: 'Aucun joueur avec ce pseudo.', soi: 'C\'est ton pseudo !', bloque_par_toi: 'Tu as bloqué ce joueur : débloque-le d\'abord.',
  limite_jour: 'Trop d\'essais aujourd\'hui : réessaie demain.', trop_envoyees: 'Trop de demandes sans réponse : annules-en une d\'abord.',
  trop_amis: 'Ta liste d\'amis est pleine (100).', boite_pleine: 'Ce joueur a déjà trop de demandes en attente.', ami_complet: 'La liste d\'amis de ce joueur est pleine.',
  refusee: 'Demande refusée.', aucune: 'Cette demande n\'existe plus.', pas_ami: 'Vous n\'êtes plus amis.', trop_bloques: 'Tu as déjà bloqué trop de joueurs.',
};
const PANNE = 'Connexion impossible : vérifie ton réseau et réessaie.';

const recevoir = r => {
  invitations = (r?.invitations || []).map(i => ({ pseudo: i.pseudo, code: i.code, fin: Date.now() + Math.min(VALABLE, i.reste) * 1000 }));
  demandes = Array.isArray(r?.recues) ? r.recues.length : +r?.demandes || 0;
  if (r && 'messages' in r) { messages = +r.messages || 0; messagesDe = joueurConnecte()?.uid ?? null; }
  noterPresence(r);
};
const valables = () => invitations.filter(i => i.fin > Date.now());
async function lire(tout) { // tout : l'écran amis ; sinon la version courte de l'accueil
  if (presente === false) return;
  if (enCours) { if (tout) aLire = true; return; } // (la petite lecture est en route : la grande suit)
  enCours = true; dernier = performance.now();
  try {
    const r = await (tout ? appelServeur('ami_etat', {}) : appelChat('ami_nouvelles')); // (31/12 : les messages de groupe comptent dans les non lus)
    presente = true; if (tout) etat = r; recevoir(r); if (tout && trier) { trier = false; ordreAmis = Array.isArray(r.en_ligne) && !SANS_PRESENCE ? amisDabord(r.amis) : null; }
  } catch (e) { if (ABSENTE.has(e?.code)) presente = false; else if (tout) avis = PANNE; }
  finally { enCours = false; }
  if (aLire) { aLire = false; return lire(true); }
  rendre();
}
async function agir(fonction, args) {
  if (occupe) return null;
  occupe = true; avis = ''; rendre();
  let r = null;
  try { r = await appelServeur(fonction, args); avis = REPONSES[r] || ''; }
  catch (e) { if (ABSENTE.has(e?.code)) presente = false; avis = PANNE; }
  occupe = false;
  return r;
}
const relire = async () => { const a = avis; await lire(true); if (a) { avis = a; rendre(); } };

// ---------------------------------------------------------------- Écran
const bouton = (act, p, texte, classe = 'second', plus = '') => `<button type="button" class="btn ${classe}" data-ami="${act}" data-qui="${esc(p)}" ${plus}>${texte}</button>`;
const ligne = (p, boutons, note = '', statut = '') => `<div class="ami-ligne"><span class="ami-nom">${nom(p)}${statut}${note ? ` <span class="petit">${note}</span>` : ''}</span><span class="ami-boutons">${boutons}</span></div>`;
function rendre() {
  const z = $('amisZone'); if (!z) return;
  const connecte = !!joueurConnecte();
  const S = jeu.salon();
  z.classList.toggle('cache', presente !== true || (!!S && !(connecte && etat?.amis.length))); // base sans amis (ou pas encore interrogée) : rien ; salon : seulement s'il y a un ami à inviter
  pastille(); carte();
  if (presente !== true) return;
  if (!connecte) {
    rendu = ''; z.innerHTML = '<h3>👥 Mes amis</h3><p class="petit">Avec un compte, tu peux ajouter des amis par leur pseudo et les inviter à jouer.</p><button type="button" class="btn second" data-ami="compte">Créer un compte</button>';
    return;
  }
  const E = etat || { amis: [], recues: [], envoyees: [], bloques: [] };
  if (S && S.code !== codeInvites) { invites = new Map(); codeInvites = S.code; }
  const champ = $('amiPseudo'), saisi = champ?.value || '', actif = champ && document.activeElement === champ, ouvert = z.querySelector('details')?.open;
  const dedans = new Set((S?.joueurs || []).map(p => p.toLowerCase()));
  const plein = S && S.joueurs.length >= S.max;
  const ami = p => {
    if (!S) return ligne(p, (z.closest('#communaute') ? bouton('ecrire', p, '✉️ Écrire') : '') + bouton('retirer', p, 'Retirer', 'discret') + bouton('bloquer', p, 'Bloquer', 'discret'), '', presence(p));
    if (dedans.has(p.toLowerCase())) return ligne(p, '<span class="petit">✅ Dans le salon</span>', '', presence(p));
    const envoyee = Date.now() - (invites.get(p) || 0) < 30000;
    return ligne(p, bouton('inviter', p, envoyee ? '✅ Invité' : 'Inviter', 'second', envoyee || plein ? 'disabled' : ''), '', presence(p));
  };
  const rang = p => { const i = ordreAmis ? ordreAmis.indexOf(p) : -1; return i < 0 ? 1e6 : i; }, L = ordreAmis ? [...E.amis].sort((a, b) => rang(a) - rang(b)) : E.amis;
  const defile = z.querySelector('.amis-liste')?.scrollTop || 0;
  const html = `<h3>👥 Mes amis <button type="button" class="btn discret ami-relire" data-ami="relire" title="Actualiser" aria-label="Actualiser">🔄</button></h3>`
    + (S ? '' : valables().map(i => ligne(i.pseudo, bouton('rejoindre', i.pseudo, 'Rejoindre', '') + bouton('ignorer', i.pseudo, 'Ignorer', 'discret'), 't\'invite dans son salon')).join('')
      + E.recues.map(p => ligne(p, bouton('accepter', p, 'Accepter', '') + bouton('refuser', p, 'Refuser') + bouton('bloquer', p, 'Bloquer', 'discret'), 'veut être ton ami')).join('')
      + '<form class="ami-ajout" id="amiAjout"><input id="amiPseudo" maxlength="20" placeholder="Pseudo de ton ami" aria-label="Pseudo de ton ami" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn second">Ajouter</button></form>')
    + `<div class="petit ami-avis" role="status">${esc(avis)}</div>`
    + (E.amis.length ? `<div class="amis-liste">${L.map(ami).join('')}</div>` : etat ? '<p class="petit">Pas encore d\'ami : tape son pseudo exact.</p>' : '')
    + (!S && !SANS_PRESENCE && z.closest('#communaute') && typeof E.montre === 'boolean' ? `<label class="ami-montrer"><input type="checkbox" id="amiMontrer" ${E.montre ? 'checked' : ''}><span>Montrer à mes amis que je suis en ligne</span></label>` : '')
    + (S ? '' : E.envoyees.map(p => ligne(p, bouton('annuler', p, 'Annuler', 'discret'), 'n\'a pas encore répondu')).join('')
      + (E.bloques.length ? `<details ${ouvert ? 'open' : ''}><summary>Joueurs bloqués</summary>${E.bloques.map(p => ligne(p, bouton('debloquer', p, 'Débloquer', 'discret'))).join('')}</details>` : ''));
  if (html + occupe === rendu && z.childElementCount) return peindrePresence(); // rien de neuf : on ne touche pas aux boutons, un doigt est peut-être dessus
  rendu = html + occupe; z.innerHTML = html; peindrePresence();
  if (defile) z.querySelector('.amis-liste')?.scrollTo(0, defile);
  const c = $('amiPseudo'); if (c) { c.value = saisi; if (actif) c.focus(); }
  if (occupe) for (const b of z.querySelectorAll('button, #amiMontrer')) b.disabled = true;
}
function pastille() {
  const n = presente && joueurConnecte() ? demandes + valables().length : 0;
  for (const b of document.querySelectorAll('.badge-amis')) { b.textContent = n || ''; b.classList.toggle('cache', !n); }
  dispatchEvent(new CustomEvent('tc2-amis')); // 30/12 : pastille de la page Communauté (src/communaute.js)
}
export const nouvellesAmis = () => ({ demandes: presente ? demandes : 0, messages: presente ? messages : 0, de: presente ? messagesDe : null });
export const silence = () => (enLigne && presente !== false && !$('amisZone').getClientRects().length ? performance.now() - Math.max(dernier, recuLe) : 0); // hors accueil : temps depuis le dernier appel (0 : pas à nous d'appeler)
export const fixerMessages = n => { messagesDe = joueurConnecte()?.uid ?? null; if (messages !== n) { messages = n; dispatchEvent(new CustomEvent('tc2-amis')); } }; // compte plus récent, donné par la page Communauté
// Accueil : la dernière invitation reçue, en carte au-dessus du menu
function carte() {
  const i = jeu.accueil() ? valables()[0] : null; let c = $('amiInvitation');
  const cle = i ? i.pseudo + i.code : '';
  if ((c?.dataset.cle || '') === cle) return;
  c?.remove(); if (!i) return;
  c = document.createElement('div'); c.id = 'amiInvitation'; c.dataset.cle = cle; c.setAttribute('role', 'status');
  c.innerHTML = `<div>🤝 ${nom(i.pseudo)} <span>t'invite dans son salon</span></div><div class="ami-boutons">${bouton('rejoindre', i.pseudo, 'Rejoindre', '')}${bouton('ignorer', i.pseudo, 'Ignorer')}</div>`;
  c.onclick = clic; document.body.appendChild(c);
}

// ---------------------------------------------------------------- Gestes
async function clic(e) {
  const b = e.target.closest('[data-ami]'); if (!b || b.disabled) return;
  const p = b.dataset.qui, act = b.dataset.ami;
  if (act === 'compte') return ouvrirCompte('inscription');
  if (act === 'ecrire') return dispatchEvent(new CustomEvent('tc2-amis', { detail: { ecrire: p } }));
  if (act === 'relire') { avis = ''; trier = true; return lire(true); }
  if (act === 'rejoindre' || act === 'ignorer') {
    const i = valables().find(x => x.pseudo === p);
    invitations = invitations.filter(x => x.pseudo !== p); avis = ''; rendre();
    appelServeur('ami_invitation_finie', { p_pseudo: p }).catch(() => {}); // sinon elle expire toute seule
    if (act === 'rejoindre' && i) { jeu.aller(); jeu.rejoindre(i.code); }
    return;
  }
  if (act === 'inviter') {
    const S = jeu.salon(); if (!S) return;
    const r = await agir('ami_inviter', { p_pseudo: p, p_code: S.code });
    if (r === 'ok') { invites.set(p, Date.now()); setTimeout(rendre, 30500); if (!jeu.salon()) salonFerme(); }
    return r === 'pas_ami' ? relire() : rendre();
  }
  if (act === 'retirer' && !confirm(p + ' : ' + t('retirer cet ami ?'))) return;
  if (act === 'bloquer' && !confirm(p + ' : ' + t('bloquer ce joueur ? Il ne pourra plus t\'inviter ni devenir ton ami, et ne sera pas prévenu.'))) return;
  const [f, a] = { accepter: ['ami_repondre', { p_accepter: true }], refuser: ['ami_repondre', { p_accepter: false }], retirer: ['ami_retirer', {}], annuler: ['ami_retirer', {}],
    bloquer: ['ami_bloquer', { p_bloquer: true }], debloquer: ['ami_bloquer', { p_bloquer: false }] }[act] || [];
  if (f && await agir(f, { p_pseudo: p, ...a }) != null) return relire();
  rendre();
}
async function montrer(e) { // case « Montrer à mes amis que je suis en ligne »
  if (e.target.id !== 'amiMontrer' || !etat) return;
  const r = await agir('ami_presence_regler', { p_montrer: e.target.checked });
  if (typeof r === 'boolean') etat.montre = r; else rendu = ''; // panne : la case revient
  rendre();
}
async function ajouter(e) {
  if (e.target.id !== 'amiAjout') return;
  e.preventDefault();
  const p = $('amiPseudo').value.trim(); if (!p) return;
  const r = await agir('ami_demander', { p_pseudo: p });
  if (r === 'envoyee' || r === 'ami') $('amiPseudo').value = '';
  return r == null ? rendre() : relire();
}

// ---------------------------------------------------------------- Branchements (main.js)
export function salonFerme() { // j'ai quitté le salon, ou la partie commence : mes invitations ne mènent plus nulle part
  if (SANS_AMIS || !invites.size) return;
  invites = new Map(); codeInvites = '';
  appelServeur('ami_invitation_finie', {}).catch(() => {});
}
export const majAmis = () => { if (!SANS_AMIS && jeu) rendre(); }; // le salon a changé
export async function ouvrirAmis() { // l'écran « Entre amis » s'ouvre
  if (SANS_AMIS || !jeu || !comptesActifs() || presente === false) return;
  avis = ''; trier = true;
  if (joueurConnecte()) return lire(true);
  if (presente == null) { // sans compte : la base a-t-elle les amis ? Elle refuse (42501) = oui ; fonction absente = non
    try { await appelPublic('ami_nouvelles'); } catch (e) { if (e?.code === '42501') presente = true; else if (ABSENTE.has(e?.code)) presente = false; }
  }
  rendre();
}
export function brancherAmis(j) {
  if (SANS_AMIS || !comptesActifs() || !$('amisZone')) return;
  jeu = j;
  $('amisZone').addEventListener('click', clic); $('amisZone').addEventListener('submit', ajouter); $('amisZone').addEventListener('change', montrer);
  const tour = () => {
    const accueil = jeu.accueil();
    if (!accueil && $('amiInvitation')) carte();
    if (document.visibilityState !== 'visible' || !joueurConnecte()) return;
    if (enLigne) peindrePresence(); // (trop vieux : effacé)
    // Ailleurs que sur l'accueil, seulement si la base connaît la présence : la liste d'amis affichée reste à jour (20 s, comme l'accueil) ; atelier, boutique,
    // salon ou partie : un appel si le chat n'en a fait aucun depuis 45 s, sinon le joueur paraîtrait hors ligne.
    if (!accueil) { const t = Math.max(dernier, recuLe); if (enLigne && presente !== false && performance.now() - t >= ($('amisZone').getClientRects().length ? PERIODE : VIVANT)) lire(false); return; }
    if (presente !== false && performance.now() - dernier >= PERIODE) lire(false); else if (invitations.length) rendre(); // (une invitation a pu expirer)
  };
  setInterval(tour, 2000); addEventListener('tc2-page', () => setTimeout(tour, 0)); document.addEventListener('visibilitychange', tour);
}
