// 26/12/2026 : paiement en euros (Stripe Checkout, MODE TEST), côté jeu. ÉTEINT : PAIEMENT_ACTIF = false tant que Louis n'a pas
// installé docs/supabase/achats.sql et déployé supabase/functions/ (voir docs/ACHATS-INTEGRES.md). Même allumé, rien sans ?achats=1.
// Le jeu ne fait que trois choses : demander au serveur une page de paiement pour un produit (sans prix), y envoyer le joueur,
// puis lire au retour ce que le serveur a livré (fin du pass, total des boîtes payées et non remboursées). Le serveur décide de tout.
import { achatsVisibles, fixerFinServeur } from './pass.js';
import { achatsDuServeur, pageDePaiement } from './comptes.js';

export const PAIEMENT_ACTIF = false;
export const paiementPret = () => PAIEMENT_ACTIF && achatsVisibles() && !globalThis.__SANS_PAIEMENT_26_12;

// produit : 'pass', 'petite' ou 'grosse'. Envoie le joueur sur la page de paiement Stripe (le retour se fait avec ?achats=1&paiement=…).
export async function payer(produit) {
  if (!paiementPret()) return false;
  location.href = await pageDePaiement(produit);
  return true;
}

// Lit ce que le serveur a livré et l'applique à la sauvegarde. Le serveur donne le TOTAL des boîtes payées et non remboursées ;
// la sauvegarde garde le total déjà compté (save.boitesPayees) et n'applique que la différence : relire ne donne rien de plus,
// une réponse perdue se rattrape à la lecture suivante, un remboursement retire les boîtes. Au retour d'un paiement réussi, le
// webhook peut arriver quelques secondes après le joueur : on relit jusqu'à 5 fois (toutes les 2 s) tant que rien n'est arrivé.
export async function lireLivraisons(save, sauver, { essais = new URLSearchParams(location.search).get('paiement') === 'ok' ? 5 : 1 } = {}) {
  if (!paiementPret()) return null;
  for (let i = 0; i < essais; i++) {
    let r; try { r = await achatsDuServeur(); } catch { r = null; }
    if (r) {
      fixerFinServeur(r.fin);
      // Changement = différence avec ce que la sauvegarde a déjà vu (boîtes ET fin du pass) : si le webhook est passé avant le
      // retour du joueur, la première lecture suffit ; sinon on relit jusqu'à ce qu'il arrive.
      const ecart = r.boites - (save.boitesPayees || 0), passChange = r.fin !== (save.passVu || 0);
      if (ecart) { save.boites = Math.max(0, (save.boites || 0) + ecart); save.boitesPayees = r.boites; }
      if (passChange) save.passVu = r.fin;
      if (ecart || passChange) sauver(save);
      if (ecart || passChange || i === essais - 1) return { ...r, ecart };
    }
    await new Promise(ok => setTimeout(ok, 2000));
  }
  return null;
}
