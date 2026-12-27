// 27/12 (Louis, par la session visibilité) : lien cadeau …/?cadeau=insta → une boîte mystère normale (save.boites, règles habituelles), une seule fois par joueur.
// save.cadeaux : codes déjà reçus (écrit en même temps que la boîte) ; save.cadeauxAAnnoncer : message pas encore montré (il attend la fin du tutoriel).
// Passage sans compte → compte : fusionCadeaux, comme fusionBoitesRang (progression.js), appelée aux mêmes endroits de comptes.js.
// Ancien comportement (lien ignoré) : globalThis.__SANS_CADEAU_LIEN = true
import * as origines from './origines.js'; // 27/12 : journal de progression
export const CADEAUX = {
  insta: { boites: 1, texte: '🎁 Cadeau Instagram : 1 boîte mystère !' }, // anglais : src/data/i18n-en.js
};
const connu = c => Object.prototype.hasOwnProperty.call(CADEAUX, c);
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
  const c = connu(code) ? CADEAUX[code] : null;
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
  if (!connu(code)) code = connu(attente) ? attente : null;
  if (!code) return null;
  if (!permis) { try { localStorage.setItem(CLE_ATTENTE, code); } catch { /* rien */ } return 'attente'; }
  if (attente) try { localStorage.removeItem(CLE_ATTENTE); } catch { /* rien */ }
  if (recevoirCadeau(save, code)) return 'donne';
  return liste(save?.cadeaux).includes(code) ? 'deja' : null;
}
// Messages en attente (rend leurs textes et les retire) ; à n'appeler qu'une fois le tutoriel fini.
export function cadeauxAAnnoncer(save) {
  const l = liste(save?.cadeauxAAnnoncer).filter(connu);
  if (save && save.cadeauxAAnnoncer) delete save.cadeauxAAnnoncer;
  return l.map(c => CADEAUX[c].texte);
}
// La copie GARDÉE d reçoit les cadeaux de o (et leurs boîtes) qu'elle n'avait pas ; jamais deux fois. true si d a changé.
export function fusionCadeaux(d, o) {
  if (!d || typeof d !== 'object' || !o || typeof o !== 'object') return false;
  const recus = liste(o.cadeaux); if (!recus.length) return false;
  d.cadeaux = liste(d.cadeaux);
  let change = false;
  for (const code of recus) if (!d.cadeaux.includes(code)) {
    d.cadeaux.push(code); d.boites = (d.boites || 0) + (connu(code) ? CADEAUX[code].boites : 0); change = true;
    if (liste(o.cadeauxAAnnoncer).includes(code)) d.cadeauxAAnnoncer = [...liste(d.cadeauxAAnnoncer), code]; // message pas encore vu : il suit
  }
  return change;
}
