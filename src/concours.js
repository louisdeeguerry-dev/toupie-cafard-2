// 27/12/2026 (Louis) : concours des 100 €. « Quand on clique sur Classée, un petit bouton annonce le 28 février et les 100 € à
// gagner. Pas de bouton sur l'accueil. » Au clic, une petite fenêtre : jours restants, le premier du classement gagne 100 €, ma
// place (lue dans le classement existant, classe_ladder : la liste elle-même n'est pas montrée ici), lien vers le règlement.
// La fin de saison (classement enregistré puis points remis à 0) se fait au serveur : docs/supabase/concours.sql.
// Sans le bouton ni la fenêtre : globalThis.__SANS_CONCOURS
import { lireLadder } from './classe.js';

export const CONCOURS = {
  prix: 100,
  fin: Date.parse('2027-03-01T00:00:00+01:00'), // premier instant hors concours : le 28 février 23 h 59 (Paris) compte encore
  reglement: 'reglement-concours.html',
};
export const concoursActif = (maintenant = Date.now()) => !globalThis.__SANS_CONCOURS && maintenant < CONCOURS.fin;
// Jours restants, arrondis au jour supérieur (le 28 février au matin : 1)
export const joursRestants = (maintenant = Date.now()) => Math.max(0, Math.ceil((CONCOURS.fin - maintenant) / 86400000));

// Bouton de la zone du rang classé (src/ui.js, zoneRangHtml)
export const boutonConcoursHtml = () => concoursActif()
  ? `<button class="zr-concours" type="button" data-concours><span>🏆</span> <span>28 février : ${CONCOURS.prix} € à gagner</span></button>` : '';

export async function ouvrirConcours() {
  document.getElementById('concoursVoile')?.remove();
  const j = joursRestants();
  const v = document.createElement('div');
  v.className = 'voile'; v.id = 'concoursVoile'; v.style.zIndex = 41;
  v.innerHTML = `<div class="panneau concours" style="width:min(420px,100%)">
    <h2>🏆 Concours : ${CONCOURS.prix} € à gagner</h2>
    <p class="cc-jours"><b>${j > 1 ? `Plus que ${j} jours` : j === 1 ? 'Dernier jour !' : 'Concours terminé'}</b></p>
    <p>Le premier du classement le 28 février à 23 h 59 (heure de Paris) gagne ${CONCOURS.prix} €.</p>
    <p class="cc-place">…</p>
    <p class="petit"><a href="${CONCOURS.reglement}" target="_blank" rel="noopener">Lire le règlement</a></p>
    <div class="actions" style="margin-top:12px"><button class="btn" id="concoursOk">Fermer</button></div></div><button class="croix-accueil" type="button" aria-label="Fermer" title="Fermer">✕</button>`;
  document.body.appendChild(v);
  v.querySelector('#concoursOk').onclick = v.querySelector('.croix-accueil').onclick = () => v.remove();
  v.onclick = e => { if (e.target === v) v.remove(); };
  const place = v.querySelector('.cc-place');
  try {
    const r = await lireLadder();
    const moi = r?.moi || (Array.isArray(r?.top) ? r.top.find(x => x.moi) : null);
    place.textContent = moi?.place ? `Ta place au classement : ${moi.place}` : 'Pas encore classé : termine une partie classée en ligne.';
  } catch (e) {
    place.textContent = String(e?.message || e).includes('non_connecte') ? 'Connecte-toi pour avoir une place au classement.' : 'Place indisponible pour le moment (pas de réseau ?).';
  }
}
