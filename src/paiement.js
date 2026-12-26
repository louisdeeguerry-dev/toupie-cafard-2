// 26/12/2026 : paiement en euros (Stripe Checkout, MODE TEST), côté jeu. ÉTEINT : PAIEMENT_ACTIF = false tant que Louis n'a pas
// installé docs/supabase/achats.sql et déployé supabase/functions/ (voir docs/ACHATS-INTEGRES.md). Même allumé, rien sans ?achats=1.
// Le jeu ne fait que trois choses : demander au serveur une page de paiement pour un produit (sans prix), y envoyer le joueur,
// puis lire au retour ce que le serveur a livré (fin du pass, total des boîtes payées et non remboursées). Le serveur décide de tout.
import { achatsVisibles, fixerFinServeur } from './pass.js';
import { achatsDuServeur, pageDePaiement } from './comptes.js';

export const PAIEMENT_ACTIF = false;
export const paiementPret = () => PAIEMENT_ACTIF && achatsVisibles() && !globalThis.__SANS_PAIEMENT_26_12;

// 26/12 (Louis : pas de remboursement) : avant Stripe, une fenêtre montre le produit, le prix, « Achat définitif » et une case
// NON cochée (Code de la consommation, L221-28 13°). Case à chaque achat, jamais mémorisée. Mêmes textes et même version que le
// serveur (supabase/functions/_partage/achats.js, ACCORD), qui refuse de créer la page de paiement sans cet accord.
export const ACCORD_VERSION = '2026-12-26';
const TEXTE_DEFINITIF = 'Achat définitif : ni remboursement, ni retour en arrière. Tu reçois ton achat tout de suite.';
const TEXTE_CASE = 'Je veux recevoir mon achat tout de suite et je reconnais perdre mon droit de rétractation de 14 jours.';
const langueJeu = () => { try { return localStorage.getItem('tc2-langue') || (/^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'); } catch { return 'fr'; } };

// infos : { nom, prix } tels qu'affichés (prix déjà mis à la langue). Rend l'accord à envoyer au serveur, ou null (Annuler, Échap,
// clic à côté). Les touches ne vont pas à la fenêtre d'achat du dessous tant que celle-ci est ouverte.
export function demanderAccord({ nom, prix }) {
  return new Promise(fin => {
    const voile = document.createElement('div');
    voile.className = 'achat-voile accord-voile'; voile.id = 'accordVoile';
    voile.innerHTML = `<div class="panneau achat-paquet accord-paquet" role="dialog" aria-modal="true" aria-labelledby="accordTitre">
      <div class="grand" id="accordTitre">Avant de payer</div>
      <div class="ap-lignes"><div><span>Produit</span><b id="accordNom"></b></div><div><span>Prix</span><b id="accordPrix"></b></div></div>
      <p class="accord-definitif">${TEXTE_DEFINITIF}</p>
      <label class="accord-case"><input type="checkbox" id="accordCase"><span>${TEXTE_CASE}</span></label>
      <button class="btn large" id="accordPayer" disabled>💶 Payer ${prix}</button>
      <button class="btn second large" id="accordAnnuler">Annuler</button></div>`;
    voile.querySelector('#accordNom').textContent = nom; voile.querySelector('#accordPrix').textContent = prix;
    const caseA = voile.querySelector('#accordCase'), bouton = voile.querySelector('#accordPayer');
    const finir = accord => { removeEventListener('keydown', touche, true); voile.remove(); fin(accord); };
    function touche(e) { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); finir(null); } }
    caseA.checked = false;
    caseA.onchange = () => { bouton.disabled = !caseA.checked; };
    bouton.onclick = () => { if (caseA.checked) finir({ immediat: true, renonce: true, version: ACCORD_VERSION }); };
    voile.querySelector('#accordAnnuler').onclick = () => finir(null);
    voile.onclick = e => { if (e.target === voile) finir(null); };
    addEventListener('keydown', touche, true);
    document.body.appendChild(voile); caseA.focus();
  });
}

// produit : 'pass', 'petite' ou 'grosse' ; infos : { nom, prix } pour la fenêtre d'accord. Sans accord : rien ne part (false).
// Avec : envoie le joueur sur la page de paiement Stripe (le retour se fait avec ?achats=1&paiement=…).
export async function payer(produit, infos) {
  if (!paiementPret()) return false;
  const accord = await demanderAccord(infos);
  if (!accord) return false;
  location.href = await pageDePaiement(produit, accord, langueJeu() === 'en' ? 'en' : 'fr');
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
