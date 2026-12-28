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

// 28/12 (Louis) : trois débuts, comptés une seule fois par appareil (docs/supabase/compteur-debuts.sql) : 'nouveau' = le jeu s'ouvre ici pour la
// première fois, 'tutoriel' = premier tutoriel fini, 'premiere' = première vraie partie commencée. L'appareil garde chez lui ce qui est fait :
// tc2-debuts, une lettre par début (n, t, p). Rien d'autre n'est envoyé que le nom du début et « avec ou sans compte ».
const DEBUTS = 'tc2-debuts', LETTRE = { nouveau: 'n', tutoriel: 't', premiere: 'p' }, SAUVEGARDE = 'toupie-cafard-2-v1';
const debutsActifs = () => actif() && !globalThis.__SANS_COMPTEUR_26_12;
const sauvegarde = () => JSON.parse(localStorage.getItem(SAUVEGARDE));
function compterDebut(quoi, dejaFait = () => false) {
  if (!debutsActifs()) return;
  try {
    const faits = localStorage.getItem(DEBUTS); if (faits == null || faits.includes(LETTRE[quoi])) return;
    const deja = dejaFait(); localStorage.setItem(DEBUTS, faits + LETTRE[quoi]); // noté AVANT l'envoi : jamais compté deux fois
    if (!deja) envoyer(quoi);
  } catch { /* stockage bloqué ou illisible : on ne compte pas */ }
}
export const compterTutoriel = () => compterDebut('tutoriel');
export const compterPremierePartie = () => compterDebut('premiere', () => sauvegarde()?.parties > 0); // compte déjà joué ailleurs, retrouvé sur cet appareil : pas une première
// Au chargement de ce module, donc avant que main.js ne lise ou n'écrive la sauvegarde. Appareil déjà venu : jamais nouveau, et ce qui est (ou peut
// être) déjà fait ne compte plus ; s'il n'a pas fini le tutoriel, sa fin de tutoriel et sa première partie compteront.
if (debutsActifs()) try {
  if (localStorage.getItem(DEBUTS) == null) {
    const venu = [CLE, SAUVEGARDE, SAUVEGARDE + '-sans-compte'].some(k => localStorage.getItem(k) != null);
    if (!venu) { localStorage.setItem(DEBUTS, ''); compterDebut('nouveau'); }
    else {
      let s = null; try { s = sauvegarde(); } catch { /* illisible */ }
      localStorage.setItem(DEBUTS, !s || s.tutoFait || s.tutoDuel1 || s.tutoRecompense || s.parties > 0 ? 'ntp' : 'n');
    }
  }
} catch { /* stockage bloqué : on ne compte pas */ }
