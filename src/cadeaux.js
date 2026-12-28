// 27/12 (Louis, par la session visibilité) : lien cadeau …/?cadeau=insta → une boîte mystère normale (save.boites, règles habituelles), une seule fois par joueur.
// save.cadeaux : codes déjà reçus (écrit en même temps que la boîte) ; save.cadeauxAAnnoncer : message pas encore montré (il attend la fin du tutoriel).
// Passage sans compte → compte : fusionCadeaux, comme fusionBoitesRang (progression.js), appelée aux mêmes endroits de comptes.js.
// Ancien comportement (lien ignoré) : globalThis.__SANS_CADEAU_LIEN = true
import * as origines from './origines.js'; // 27/12 : journal de progression
export const CADEAUX = {
  insta: { boites: 1, texte: '🎁 Cadeau Instagram : 1 boîte mystère !' }, // anglais : src/data/i18n-en.js
  // 27/12 (Louis) : cadeau du premier acheteur, ajouté à la main dans SA sauvegarde en ligne (boites, cadeaux, cadeauxAAnnoncer).
  // reserve : le dépôt est public, donc ?cadeau=premier-achat ne donne RIEN (ni tout de suite, ni par le lien gardé en attente).
  // fenetre : vraie fenêtre à l'accueil (main.js fenetreCadeau), retirée de la sauvegarde seulement au clic « Merci ! ».
  'premier-achat': { boites: 10, reserve: true, fenetre: true, texte: 'Merci d\'être le premier joueur à avoir fait un achat sur notre jeu. Voici 10 boîtes, rien que pour toi.' },
  // 28/12 (Louis) : 20 pièces offertes à la main à un joueur (1 pièce par boîte) ; reserve : aucun lien ne le donne.
  'cadeau-20': { boites: 20, reserve: true, fenetre: true, texte: 'Un cadeau pour toi : 20 boîtes mystère !' },
};
// 28/12 : cadeau fait à la main, pour n'importe quel nombre de boîtes (1 à 50) sans republier le jeu : code « lot-<nombre>-<repère> » (lot-20-a…).
// Toujours réservé (aucun lien) et en fenêtre. Un code inconnu du jeu ouvert chez le joueur serait noté reçu avec 0 boîte (vécu deux fois le 28/12).
const LOT = /^lot-([1-9]|[1-4][0-9]|50)-[a-z0-9]{1,12}$/;
export function cadeau(c) {
  if (typeof c !== 'string') return null;
  if (Object.prototype.hasOwnProperty.call(CADEAUX, c)) return CADEAUX[c];
  const m = LOT.exec(c), n = m ? +m[1] : 0;
  return m ? { boites: n, reserve: true, fenetre: true, texte: n > 1 ? `Un cadeau pour toi : ${n} boîtes mystère !` : 'Un cadeau pour toi : 1 boîte mystère !' } : null;
}
const connu = c => !!cadeau(c);
const parLien = c => connu(c) && !cadeau(c).reserve; // seuls ces codes s'obtiennent par ?cadeau= (fusion et annonces connaissent aussi les réservés)
const liste = v => (Array.isArray(v) ? v.filter(c => typeof c === 'string') : []);
// Lit ?cadeau= dans l'adresse ; seul ce paramètre est retiré (les autres, ?ami= compris, restent). Rend le code lu (connu ou non) ou null.
export function codeDuLien(loc = location, hist = history) {
  let p; try { p = new URLSearchParams(loc.search); } catch { return null; }
  if (!p.has('cadeau')) return null;
  const code = (p.get('cadeau') || '').trim().toLowerCase(); p.delete('cadeau');
  try { const q = p.toString(); hist.replaceState(hist.state, '', loc.pathname + (q ? '?' + q : '') + loc.hash); } catch { /* adresse figée : sans gravité */ }
  return code;
}
// Donne le cadeau à save s'il est connu et pas encore reçu. Rend le cadeau donné, sinon null (code inconnu : ignoré, sans erreur).
export function recevoirCadeau(save, code) {
  const c = parLien(code) ? CADEAUX[code] : null;
  if (!c || !save || globalThis.__SANS_CADEAU_LIEN) return null;
  save.cadeaux = liste(save.cadeaux);
  if (save.cadeaux.includes(code)) return null;
  save.cadeaux.push(code); save.boites = (save.boites || 0) + c.boites; origines.gainBoites(save, 'cadeau', c.boites, { cadeau: code });
  save.cadeauxAAnnoncer = [...liste(save.cadeauxAAnnoncer), code];
  return c;
}
// 27/12 (Louis) : un compte = un cadeau. Compte connecté : rien n'est donné avant la 1re synchronisation (copie locale peut-être en retard) ;
// hors ligne, le lien est gardé sur CE navigateur (jamais dans la sauvegarde) et traité au prochain lancement synchronisé.
const CLE_ATTENTE = 'tc2-cadeau-lien-attente';
export const TEXTE_ARRIVEE = 'Ta boîte mystère est enregistrée : à ouvrir après le tutoriel'; // nouveau joueur, dès l'arrivée
export const TEXTE_DEJA = 'Cadeau déjà reçu';
// Lien de ce lancement (ou gardé en attente) : 'donne' (boîte enregistrée), 'deja', 'attente' (pas encore synchronisé) ou null
export function traiterLien(save, permis = true, code = codeDuLien()) {
  if (globalThis.__SANS_CADEAU_LIEN) return null;
  let attente = null; try { attente = localStorage.getItem(CLE_ATTENTE); } catch { /* stockage refusé */ }
  if (!parLien(code)) code = parLien(attente) ? attente : null;
  if (!code) return null;
  if (!permis) { try { localStorage.setItem(CLE_ATTENTE, code); } catch { /* rien */ } return 'attente'; }
  if (attente) try { localStorage.removeItem(CLE_ATTENTE); } catch { /* rien */ }
  if (recevoirCadeau(save, code)) return 'donne';
  return liste(save?.cadeaux).includes(code) ? 'deja' : null;
}
// Messages en attente (rend leurs textes et les retire) ; à n'appeler qu'une fois le tutoriel fini.
// Les cadeaux « fenetre » restent en attente : fenetreAAnnoncer / fenetreVue (retirés seulement au clic du joueur).
export function cadeauxAAnnoncer(save) {
  const l = liste(save?.cadeauxAAnnoncer).filter(connu), garde = l.filter(c => cadeau(c).fenetre);
  if (save && save.cadeauxAAnnoncer) { if (garde.length) save.cadeauxAAnnoncer = garde; else delete save.cadeauxAAnnoncer; }
  return l.filter(c => !cadeau(c).fenetre).map(c => cadeau(c).texte);
}
// Premier cadeau « fenetre » pas encore vu (code), sinon null ; rien n'est retiré.
export const fenetreAAnnoncer = save => liste(save?.cadeauxAAnnoncer).find(c => connu(c) && cadeau(c).fenetre) || null;
// Le joueur a cliqué « Merci ! » : ce message est retiré (true si save a changé).
export function fenetreVue(save, code) {
  const l = liste(save?.cadeauxAAnnoncer); if (!l.includes(code)) return false;
  const reste = l.filter(c => c !== code); if (reste.length) save.cadeauxAAnnoncer = reste; else delete save.cadeauxAAnnoncer;
  return true;
}
// La copie GARDÉE d reçoit les cadeaux de o (et leurs boîtes) qu'elle n'avait pas ; jamais deux fois. true si d a changé.
export function fusionCadeaux(d, o) {
  if (!d || typeof d !== 'object' || !o || typeof o !== 'object') return false;
  const recus = liste(o.cadeaux); if (!recus.length) return false;
  d.cadeaux = liste(d.cadeaux);
  let change = false;
  for (const code of recus) if (!d.cadeaux.includes(code)) {
    d.cadeaux.push(code); d.boites = (d.boites || 0) + (cadeau(code)?.boites || 0); change = true;
    if (liste(o.cadeauxAAnnoncer).includes(code)) d.cadeauxAAnnoncer = [...liste(d.cadeauxAAnnoncer), code]; // message pas encore vu : il suit
  }
  return change;
}
