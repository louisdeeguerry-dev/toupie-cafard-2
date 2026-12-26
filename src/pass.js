// Pass de combat 30 jours (Louis, 26/12 : 4,99 €, toutes les récompenses des missions doublées). CACHÉ et SANS PAIEMENT pour l'instant :
// - visible avec ?achats=1 dans l'adresse, ou pour tous quand PAIEMENT_ACTIF (src/paiement.js) est à true ; le bouton d'achat est inactif (« Bientôt ») ;
// - activable pour les essais UNIQUEMENT en local (localhost, 127.0.0.1), jamais par la sauvegarde : la date d'essai est gardée
//   à part (clé tc2-pass-essai) et ignorée sur le site public, donc modifier sa sauvegarde n'active rien.
// Plus tard, le serveur dira « ce compte a le pass jusqu'à telle date » : brancher sa réponse dans finPass() et nulle part ailleurs
// (voir docs/ACHATS-INTEGRES.md).
import { langue } from './i18n.js';
import { PAIEMENT_ACTIF } from './paiement.js'; // 26/12 : LE seul interrupteur de vente (reste à false dans le dépôt)
export const PASS = { jours: 30, prix: '4,99 €', multiplicateur: 2 };
// 26/12 : prix affiché selon la langue (« 4,99 € » en français, « 4.99 € » ailleurs, que le dictionnaire anglais tourne en « €4.99 »)
//   seul = prix affiché sans texte autour (le dictionnaire ne traduit pas un texte sans lettres) : « €4.99 » directement
export const prixLocal = (s, seul = false) => {
  if (langue === 'fr') return s;
  const p = String(s).replace(/(\d),(\d)/g, '$1.$2');
  return seul ? p.replace(/^([\d.]+)\s*€$/, '€$1') : p;
};
const CLE_ESSAI = 'tc2-pass-essai';
const JOUR = 86400000;

// 26/12 : vente ouverte (PAIEMENT_ACTIF : VENTE_OUVERTE et adresse du vrai site) : pass et boîtes en euros visibles pour tous ; sinon seulement avec ?achats=1 (essais).
export const achatsVisibles = () => { if (PAIEMENT_ACTIF) return true; try { return new URLSearchParams(location.search).get('achats') === '1'; } catch { return false; } };
export const enLocal = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

// 26/12 (Louis) : les deux boîtes vendues aussi en euros (Petit paquet 1,00 €, Gros carton 4,00 €), cachées comme le pass.
// UN interrupteur les masque sans toucher au pass (vente interdite dans certains pays, ou aux mineurs) : globalThis.__SANS_LOTS_EUROS_26_12 = true
export const lotsEurosVisibles = () => achatsVisibles() && !globalThis.__SANS_LOTS_EUROS_26_12;

let finServeur = 0; // date de fin donnée par le serveur (ms) : rien tant que le serveur n'existe pas
// 26/12 : rempli par src/paiement.js (fonction SQL ma_fin_de_pass, docs/supabase/achats.sql), seulement quand le paiement est branché
export function fixerFinServeur(ms) { finServeur = Number.isFinite(+ms) && +ms > 0 ? +ms : 0; }
// LE SEUL endroit qui lit la date de fin du pass (0 = pas de pass). Tant que le pass est caché, il ne compte qu'avec ?achats=1.
export function finPass() {
  if (globalThis.__SANS_PASS_26_12 || !achatsVisibles()) return 0; // sans pass du tout : globalThis.__SANS_PASS_26_12 = true
  if (finServeur) return finServeur;
  if (!enLocal()) return 0; // site public : seul le serveur pourra activer le pass
  try { return +localStorage.getItem(CLE_ESSAI) || 0; } catch { return 0; }
}
export const passActif = (maintenant = Date.now()) => finPass() > maintenant;
export const multiplicateurPass = (maintenant = Date.now()) => (passActif(maintenant) ? PASS.multiplicateur : 1);
export const joursRestants = (maintenant = Date.now()) => Math.max(0, Math.ceil((finPass() - maintenant) / JOUR));

// Essais en local seulement : active (ou fait expirer avec jours ≤ 0) le pass pendant `jours` jours à partir de maintenant
export function activerPassEssai(jours = PASS.jours) {
  if (!enLocal()) return false;
  try { localStorage.setItem(CLE_ESSAI, String(Date.now() + jours * JOUR)); } catch { return false; }
  return true;
}
export function retirerPassEssai() { try { localStorage.removeItem(CLE_ESSAI); } catch { /* rien */ } }
