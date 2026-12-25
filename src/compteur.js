// Compteur anonyme (Louis, 25/12/2026 : « Oui, l'ajouter ») : des totaux par jour dans Supabase (table compteur_jour, fonction compter).
// Aucun identifiant envoyé : l'appareil retient seulement la date du dernier jour compté. Ne bloque jamais le jeu, échoue en silence.
import { SUPABASE_URL, SUPABASE_CLE_PUBLIQUE } from './comptes-config.js';
import { connecte } from './comptes.js';

const CLE = 'tc2-jour-compte';
const actif = () => ['toupieroyale.fr', 'www.toupieroyale.fr'].includes(location.hostname); // ni aperçu, ni local, ni tests

function envoyer(quoi) {
  try {
    fetch(`${SUPABASE_URL}/rest/v1/rpc/compter`, {
      method: 'POST', keepalive: true,
      headers: { apikey: SUPABASE_CLE_PUBLIQUE, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_quoi: quoi, p_compte: connecte() }),
    }).catch(() => {});
  } catch { /* le jeu continue */ }
}
// Au lancement d'une partie (tutoriel compris) : un joueur, une fois par jour et par appareil
export function compterJoueur() {
  if (!actif()) return;
  const jour = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
  try { if (localStorage.getItem(CLE) === jour) return; localStorage.setItem(CLE, jour); } catch { return; } // stockage bloqué : on ne compte pas, plutôt que compter plusieurs fois
  envoyer('joueur');
}
// À la fin d'une partie (hors tutoriel)
export function compterPartie() { if (actif()) envoyer('partie'); }
