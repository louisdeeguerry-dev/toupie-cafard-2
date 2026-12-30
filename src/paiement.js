// 26/12/2026 : paiement en euros (Stripe Checkout), côté jeu. VENTE OUVERTE le 26/12 au soir (demande de Louis). Serveur :
// docs/supabase/achats.sql et supabase/functions/ (voir docs/ACHATS-INTEGRES.md). C'est LE SEUL interrupteur de vente.
// PAIEMENT_ACTIF = VENTE_OUVERTE ET adresse du vrai site (toupieroyale.fr ou www.toupieroyale.fr) : le lien d'essai et le PC ne vendent
// jamais. Actif : pass et boîtes en euros visibles et achetables par tous ; sinon visibles seulement avec ?achats=1 (essais), sans achat.
// Avant de passer VENTE_OUVERTE à true : node outils/achats-pret.mjs <dossier du site préparé> (pages légales remplies par
// outils/pages-legales.mjs ; refuse s'il reste un [À COMPLÉTER ou un noindex).
// Le jeu ne fait que trois choses : demander au serveur une page de paiement pour un produit (sans prix), y envoyer le joueur,
// puis lire au retour ce que le serveur a livré (fin du pass, total des boîtes payées et non remboursées). Le serveur décide de tout.
import { achatsVisibles, fixerFinServeur } from './pass.js';
import { achatsDuServeur, pageDePaiement } from './comptes.js';
import { appliquerMarche } from './marcheLivraison.js';
import { gainBoites } from './origines.js'; // 27/12 : journal de progression (boîtes payées) // 27/12 : pièces du marché noir payées

export const VENTE_OUVERTE = true;
export const SITES_DE_VENTE = ['toupieroyale.fr', 'www.toupieroyale.fr'];
export const PAIEMENT_ACTIF = VENTE_OUVERTE && SITES_DE_VENTE.includes(globalThis.location?.hostname);
// 26/12 : pas de boîtes payantes en Belgique (le pass reste vendable). Le VRAI refus est côté serveur (paiement-creer) ; ici, le jeu
// montre seulement un message à la place du bouton quand le fuseau horaire de l'appareil est celui de Bruxelles (indice, pas une preuve).
export const boitesInterditesIci = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Brussels'; } catch { return false; } };
export const paiementPret = () => PAIEMENT_ACTIF && achatsVisibles() && !globalThis.__SANS_PAIEMENT_26_12;

// 26/12 : bouton final « Commander avec obligation de paiement » + prix (Code de la consommation, L221-14 ; source :
// https://entreprendre.service-public.gouv.fr/vosdroits/F23455).
// 26/12 (Louis : pas de remboursement) : avant Stripe, une fenêtre montre le produit, le prix, « Achat définitif » et une case
// NON cochée (Code de la consommation, L221-28 13°). Case à chaque achat, jamais mémorisée. Mêmes textes et même version que le
// serveur (supabase/functions/_partage/achats.js, ACCORD), qui refuse de créer la page de paiement sans cet accord.
export const ACCORD_VERSION = '2026-12-26';
const TEXTE_DEFINITIF = 'Achat définitif : ni remboursement, ni retour en arrière. Tu reçois ton achat tout de suite.';
const TEXTE_CASE = 'Je veux recevoir mon achat tout de suite et je reconnais perdre mon droit de rétractation de 14 jours.';
// 26/12 : liens vers les pages légales (fenêtres d'achat et paramètres). Pages en français, brouillon à faire relire.
export const LIENS_LEGAUX = '<p class="liens-legaux"><a href="conditions-de-vente.html" target="_blank" rel="noopener">Conditions de vente</a> · <a href="mentions-legales.html" target="_blank" rel="noopener">Mentions légales</a> · <a href="confidentialite.html" target="_blank" rel="noopener">Confidentialité</a></p>';
const langueJeu = () => { try { return localStorage.getItem('tc2-langue') || (/^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'); } catch { return 'fr'; } };

// infos : { nom, prix, chances } tels (chances : tableau des chances réelles des boîtes, montré AVANT de payer ; 26/12) qu'affichés (prix déjà mis à la langue). Rend l'accord à envoyer au serveur, ou null (Annuler, Échap,
// clic à côté). Les touches ne vont pas à la fenêtre d'achat du dessous tant que celle-ci est ouverte.
export function demanderAccord({ nom, prix, chances = '' }) {
  return new Promise(fin => {
    const voile = document.createElement('div');
    voile.className = 'achat-voile accord-voile'; voile.id = 'accordVoile';
    voile.innerHTML = `<div class="panneau achat-paquet accord-paquet" role="dialog" aria-modal="true" aria-labelledby="accordTitre">
      <div class="grand" id="accordTitre">Avant de payer</div>
      <div class="ap-lignes"><div><span>Produit</span><b id="accordNom"></b></div><div><span>Prix</span><b id="accordPrix"></b></div></div>
      ${chances ? `<div class="chances" id="accordChances">${chances}</div>` : ''}
      <p class="accord-definitif">${TEXTE_DEFINITIF}</p>
      <label class="accord-case"><input type="checkbox" id="accordCase"><span>${TEXTE_CASE}</span></label>
      <button class="btn large" id="accordPayer" disabled><span>💶 Commander avec obligation de paiement</span><b class="accord-prix-bouton">${prix}</b></button>
      <button class="btn second large" id="accordAnnuler">Annuler</button>${LIENS_LEGAUX}</div>`;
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
// 27/12 : produit 'marche' + piece (id de la pièce de l'étal du jour) pour le marché noir (src/marcheNoir.js)
export async function payer(produit, infos, piece) {
  if (!paiementPret()) return false;
  const accord = await demanderAccord(infos);
  if (!accord) return false;
  const quitter = () => dispatchEvent(new Event('tc2-paiement')); quitter(); // 30/12 : une recherche de partie s'annule avant de quitter le jeu (src/classe.js)
  const adresse = await pageDePaiement(produit, accord, langueJeu() === 'en' ? 'en' : 'fr', piece);
  quitter(); location.href = adresse;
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
      if (ecart) { const avant = save.boites || 0; save.boites = Math.max(0, avant + ecart); save.boitesPayees = r.boites; gainBoites(save, 'payee', save.boites - avant, { total: r.boites }); }
      if (passChange) save.passVu = r.fin;
      const m = appliquerMarche(save, r.marche); // 27/12 : même principe pour les pièces du marché noir (save.marcheVu)
      if (ecart || passChange || m.change) sauver(save);
      if (ecart || passChange || m.change || i === essais - 1) return { ...r, ecart, recus: m.recus };
    }
    await new Promise(ok => setTimeout(ok, 2000));
  }
  return null;
}
