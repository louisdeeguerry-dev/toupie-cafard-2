// 2/01 : cosmétiques (animations de fin de duel). Liste, possession, choix, fusion entre appareils. Aucun avantage en jeu.
// COSMETIQUES_OUVERTS : LE réglage. false = onglet caché en ligne et animation d'origine pour tous ; en local, tout est ouvert pour les essais.
// Comme avant : globalThis.__COSMETIQUES_AVANT_02_01 = true. L'animation d'origine (« gouttes ») est gratuite et toujours possédée.
import { achat } from './origines.js';
export const COSMETIQUES_OUVERTS = false;
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(globalThis.location?.hostname);
export const cosmetiquesOuverts = () => !globalThis.__COSMETIQUES_AVANT_02_01 && (COSMETIQUES_OUVERTS || LOCAL);
export const DEFAUT = 'gouttes';
export const ANIMATIONS = [{ id: DEFAUT, nom: 'Gouttes' }, { id: 'boulets', nom: 'Boulets d\'acier' }, { id: 'laser', nom: 'Laser' }, { id: 'foudre', nom: 'Foudre' }, { id: 'marteau', nom: 'Marteau' }];
const connue = id => typeof id === 'string' && ANIMATIONS.some(a => a.id === id), liste = x => (Array.isArray(x) ? x.filter(i => typeof i === 'string') : []);
export const possede = (save, id) => id === DEFAUT || liste(save?.cosmetiques).includes(id);
export const equipee = save => cosmetiquesOuverts() && connue(save?.animPV) && possede(save, save.animPV) ? save.animPV : DEFAUT;
export function equiper(save, id) { if (!connue(id) || !possede(save, id)) return false; save.animPV = id; return true; }
// Celle d'un autre joueur, reçue avec ses infos : inconnue, absente, ancienne version ou adversaire géré par le jeu → origine
export const animationDe = j => cosmetiquesOuverts() && j && !j.bot && connue(j.animPV) ? j.animPV : DEFAUT;
// Deux copies d'un même compte : rien de possédé ne se perd ; le choix de la copie gardée reste (un identifiant inconnu aussi : version plus récente)
export function fusionCosmetiques(d, o) {
  if (!d || typeof d !== 'object' || !o || typeof o !== 'object') return false;
  const a = liste(d.cosmetiques), plus = liste(o.cosmetiques).filter(i => !a.includes(i)); let change = false;
  if (plus.length) { d.cosmetiques = [...a, ...new Set(plus)]; change = true; }
  if (!d.animPV && typeof o.animPV === 'string' && o.animPV) { d.animPV = o.animPV; change = true; }
  return change;
}
// Achat en écrous : PRÊT MAIS FERMÉ (aucun prix décidé, aucun bouton ne l'appelle). La dépense passe par le journal (source « cosmetique »).
const ACHAT_OUVERT = false;
export function acheterCosmetique(save, id, prix, ouvert = ACHAT_OUVERT) { // ouvert : pour l'essai seulement
  if (!ouvert || !connue(id) || possede(save, id) || !(Number.isInteger(prix) && prix > 0) || !(save.ecrous >= prix)) return false;
  save.ecrous -= prix; save.cosmetiques = [...liste(save.cosmetiques), id]; achat(save, 'cosmetique', prix, 0);
  return true;
}
