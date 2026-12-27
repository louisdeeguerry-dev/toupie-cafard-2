// Succès du début de jeu (25/12/2026, Louis : de quoi construire une première toupie). Données : src/data/succes.js.
// Sauvegarde (save.succes) : { c: compteurs à vie par événement, atteints: [id], recus: [id], vus: [id], retro: n }.
//   atteints : condition remplie un jour (reste acquise) ; recus : récompense réclamée (une seule fois, jamais deux) ;
//   vus : déjà annoncé (ligne du bilan) ; retro : succès déjà réussis par un joueur existant, à annoncer UNE fois.
// Les compteurs avancent avec les événements des missions (src/missions.js appelle compter) : une action compte pour les deux.
// Ancien jeu (aucun succès) : globalThis.__SUCCES_AVANT = true.
import { SUCCES, PALIERS } from './data/succes.js';
import * as origines from './origines.js'; // 27/12 : journal de progression
import { PIECES, DEPART, estDepart } from './data/pieces.js';

export const SUCCES_AVANT = !!globalThis.__SUCCES_AVANT;
export { SUCCES, PALIERS };
let save = null; const surChange = [];
const SLOTS_TOUPIE = Object.keys(DEPART);
const slotDe = id => PIECES.find(p => p.id === id)?.slot;

// Progression d'un succès « état » (lue dans la sauvegarde)
function lireEtat(s, quoi) {
  if (quoi === 'equipe') return SLOTS_TOUPIE.filter(sl => s.equipe?.[sl] && !estDepart(s.equipe[sl]) && (s.collection?.[s.equipe[sl]] || 0) > 0).length;
  if (quoi === 'emplacements') return SLOTS_TOUPIE.filter(sl => Object.entries(s.collection || {}).some(([id, n]) => n > 0 && !estDepart(id) && slotDe(id) === sl)).length;
  if (quoi === 'doublon') return Object.entries(s.collection || {}).some(([id, n]) => n >= 2 && !estDepart(id)) ? 1 : 0;
  return 0;
}
const progres = (s, d) => Math.min(d.obj, d.etat ? lireEtat(s, d.etat) : (s.succes?.c?.[d.evt] || 0));

// Première fois (nouveau joueur ou joueur existant) : compteurs repris de ce que la sauvegarde contient, rien d'autre
// (pas les missions du mois) ; les succès ainsi déjà réussis sont annoncés une seule fois, calmement.
function creer(s) {
  const c = {};
  if (s.parties > 0) c.partie = s.parties;
  if (s.victoires > 0) c.victoire = s.victoires;
  if (s.meilleure > 0 && s.meilleure <= 4) c.top4 = 1;
  s.succes = { c, atteints: [], recus: [], vus: [], retro: 0 };
  const a = verifierSans(s);
  s.succes.vus = [...s.succes.atteints]; s.succes.retro = a.length;
}
function verifierSans(s) {
  const nouveaux = [];
  for (const d of SUCCES) if (!s.succes.atteints.includes(d.id) && progres(s, d) >= d.obj) { s.succes.atteints.push(d.id); nouveaux.push(d.id); }
  return nouveaux;
}
export function initSucces(s, rappel) {
  if (SUCCES_AVANT) return;
  save = s; if (rappel) surChange.push(rappel);
  if (!save.succes || typeof save.succes !== 'object') creer(save);
  const g = save.succes; g.c ||= {}; g.atteints ||= []; g.recus ||= []; g.vus ||= [];
  verifier();
}
// Remet à jour les succès « état » (pièces, équipement) ; renvoie les nouveaux
export function verifier() {
  if (SUCCES_AVANT || !save?.succes) return [];
  const n = verifierSans(save);
  if (n.length) surChange.forEach(f => f());
  return n;
}
export function compter(evt, n = 1) {
  if (SUCCES_AVANT || !save?.succes || !(n > 0)) return;
  if (!SUCCES.some(d => d.evt === evt)) return;
  save.succes.c[evt] = (save.succes.c[evt] || 0) + n;
  verifier();
}
export function liste() {
  if (SUCCES_AVANT || !save?.succes) return [];
  const g = save.succes;
  return SUCCES.map(d => ({ ...d, n: progres(save, d), atteint: g.atteints.includes(d.id), recu: g.recus.includes(d.id) }));
}
export const aReclamerSucces = () => liste().filter(d => d.atteint && !d.recu).length;
// Les deux premiers paliers sont finis (onglet Succès plus en premier, plaque de l'accueil cachée)
export const debutFini = () => liste().filter(d => d.palier <= 2).every(d => d.atteint);
// Prochain succès des paliers 1 et 2 pour la plaque de l'accueil : le plus avancé (en proportion) parmi ceux pas atteints.
// tous (25/12, plaque dans la barre du haut) : tous les paliers, le plus bas d'abord, puis le plus avancé
export function prochain(tous = false) {
  const l = liste().filter(d => (tous || d.palier <= 2) && !d.atteint);
  return l.sort((a, b) => (tous ? a.palier - b.palier : 0) || b.n / b.obj - a.n / a.obj)[0] || null;
}
// Réclamer : une seule fois (un double clic ne donne rien de plus)
export function reclamerSucces(id) {
  if (SUCCES_AVANT || !save?.succes) return null;
  const d = SUCCES.find(x => x.id === id), g = save.succes;
  if (!d || !g.atteints.includes(id) || g.recus.includes(id)) return null;
  g.recus.push(id); save.boites = (save.boites || 0) + (d.boites || 0); save.ecrous = (save.ecrous || 0) + (d.ecrous || 0); // 26/12 : des écrous
  origines.gainBoites(save, 'succes', d.boites || 0, { succes: id }); origines.gainEcrous(save, 'succes', d.ecrous || 0, { succes: id });
  surChange.forEach(f => f());
  return d;
}
// Succès atteints pas encore annoncés (ligne du bilan) ; les marque vus
export function aAnnoncer() {
  if (SUCCES_AVANT || !save?.succes) return [];
  const g = save.succes, l = g.atteints.filter(id => !g.vus.includes(id));
  g.vus.push(...l);
  return l.map(id => SUCCES.find(d => d.id === id)).filter(Boolean);
}
// Annonce unique des succès déjà réussis par un joueur existant
export function retroAAnnoncer() {
  if (SUCCES_AVANT || !save?.succes?.retro) return 0;
  const n = save.succes.retro; save.succes.retro = 0; return n;
}

// Connexion (src/comptes.js, fusionTuto) : la copie gardée d reprend les succès de la copie remplacée o.
// Compteurs : le plus grand ; atteints et reçus : réunis (une boîte n'est jamais donnée deux fois).
// donnerBoites : o est la progression SANS compte de cet appareil, remplacée par celle du compte : les récompenses (écrous
// depuis le 26/12, boîtes avant) des succès qu'elle avait réclamés et que le compte n'a pas sont données au compte (sinon perdues). Entre deux copies du même compte : pas de boîtes.
export function fusionSucces(d, o, donnerBoites = false) {
  if (SUCCES_AVANT || !o?.succes || typeof o.succes !== 'object') return false;
  const a = o.succes;
  if (!d.succes || typeof d.succes !== 'object') creer(d); // copie gardée sans succès : d'abord les siens (ses parties…)
  const g = d.succes; g.c ||= {}; g.atteints ||= []; g.recus ||= []; g.vus ||= [];
  const avant = JSON.stringify(g);
  for (const [k, v] of Object.entries(a.c || {})) if (+v > (g.c[k] || 0)) g.c[k] = +v;
  for (const id of a.atteints || []) if (!g.atteints.includes(id)) g.atteints.push(id);
  for (const id of a.vus || []) if (!g.vus.includes(id)) g.vus.push(id);
  for (const id of a.recus || []) if (!g.recus.includes(id)) {
    g.recus.push(id);
    const s = SUCCES.find(x => x.id === id); if (donnerBoites && s) { d.boites = (d.boites || 0) + (s.boites || 0); d.ecrous = (d.ecrous || 0) + (s.ecrous || 0); }
  }
  return JSON.stringify(g) !== avant;
}
