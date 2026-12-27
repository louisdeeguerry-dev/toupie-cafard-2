// 27/12/2026 (Louis) : concours des 100 €. « Quand on clique sur Classée, un petit bouton annonce le 28 février et les 100 € à
// gagner. Pas de bouton sur l'accueil. » Au clic, une petite fenêtre : jours restants, le premier du classement gagne 100 €, ma
// place (lue dans le classement existant, classe_ladder : la liste elle-même n'est pas montrée ici), lien vers le règlement.
// 28/12 (Louis) : une fin de saison chaque fin de mois (dernier jour, 23 h 59, heure de Paris ; première le 31 janvier 2027) :
// classement enregistré puis chacun garde la moitié de ses points, au serveur (docs/supabase/concours.sql). Les 100 € : fin du
// 28 février 2027 seulement. Ici : date de la prochaine fin (zone du rang) et, au premier passage dans Classée après une fin,
// « Nouvelle saison : tu étais X, tu repars Y » (points relus au serveur, une fois).
// Sans le bouton, la fenêtre, la date ni la phrase : globalThis.__SANS_CONCOURS
import { lireLadder, pointsServeur, notePointsServeur } from './classe.js';
import { joueurConnecte } from './comptes.js';
import { rangDe } from './progression.js';

export const CONCOURS = {
  prix: 100,
  fin: Date.parse('2027-03-01T00:00:00+01:00'), // premier instant hors concours : le 28 février 23 h 59 (Paris) compte encore
  reglement: 'reglement-concours.html',
};
export const concoursActif = (maintenant = Date.now()) => !globalThis.__SANS_CONCOURS && maintenant < CONCOURS.fin;
// Jours restants, arrondis au jour supérieur (le 28 février au matin : 1)
export const joursRestants = (maintenant = Date.now()) => Math.max(0, Math.ceil((CONCOURS.fin - maintenant) / 86400000));

// ---------------------------------------------------------------- Saisons mensuelles (heure de Paris)
const PARIS = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });
const enParis = t => { const o = {}; for (const x of PARIS.formatToParts(t)) if (x.type !== 'literal') o[x.type] = +x.value; return o; };
// Le 1er du mois m (0 à 11, peut déborder) de l'année a à 0 h, heure de Paris (heure d'été comprise)
export function debutMoisParis(a, m) {
  const y = a + Math.floor(m / 12), mm = ((m % 12) + 12) % 12;
  for (const h of [1, 2]) { const t = Date.UTC(y, mm, 1, -h), p = enParis(t); if (p.year === y && p.month === mm + 1 && p.day === 1 && p.hour === 0) return t; }
  return Date.UTC(y, mm, 1, -1);
}
export const PREMIERE_FIN = debutMoisParis(2027, 1); // le 31 janvier 2027 à 23 h 59 compte encore
// Premier instant de la saison suivante (le 1er du mois suivant à 0 h, Paris), au plus tôt le 1er février 2027
export function finSaison(maintenant = Date.now()) { if (maintenant < PREMIERE_FIN) return PREMIERE_FIN; const p = enParis(maintenant); return debutMoisParis(p.year, p.month); }
// Saison en cours, 'AAAA-MM' (comme concours_saison.id au serveur)
export function saisonId(maintenant = Date.now()) { const p = enParis(finSaison(maintenant) - 3600000); return p.year + '-' + String(p.month).padStart(2, '0'); }
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function texteFinSaison(maintenant = Date.now()) { const p = enParis(finSaison(maintenant) - 3600000); return `Fin de saison : ${p.day} ${MOIS[p.month - 1]}`; }
export const finSaisonHtml = () => globalThis.__SANS_CONCOURS ? '' : `<div class="zr-fin">${texteFinSaison()}</div>`;

// Nouvelle saison : points gardés par compte ({ saison, points }) pour savoir d'où il repart
const CLE_SAISON = 'tc2-classe-saison';
const lireJ = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrireJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bloqué */ } };
let phrase = null, enCours = false;
export const phraseSaisonHtml = () => !phrase ? '' : `<div class="zr-saison"><span>Nouvelle saison : tu étais</span> <b>${phrase.a.icone} <span>${phrase.a.nom}</span></b><span>, tu repars</span> <b>${phrase.b.icone} <span>${phrase.b.nom}</span></b></div>`;
// Au passage dans Classée (src/ui.js, majZoneRang). Saison changée : points relus au serveur (le dernier chiffre gardé dans le jeu
// est celui d'avant la baisse), phrase une fois. Serveur pas encore fermé (mêmes points) ou hors ligne : réessayé au passage suivant.
export async function verifierSaison(apres) {
  const uid = joueurConnecte()?.uid; if (!uid || enCours || globalThis.__SANS_CONCOURS) return;
  const cle = CLE_SAISON + ':' + uid, s = saisonId(), m = lireJ(cle), p = pointsServeur();
  if (!m?.saison || m.saison === s) { if (p != null && (m?.saison !== s || m.points !== p)) ecrireJ(cle, { saison: s, points: p }); return; }
  enCours = true;
  try {
    const r = await lireLadder();
    const moi = r?.moi || (Array.isArray(r?.top) ? r.top.find(x => x.moi) : null);
    const n = Number.isFinite(moi?.points) ? moi.points : null;
    if (n == null) { ecrireJ(cle, { saison: s, points: p ?? 0 }); return; } // pas classé : rien à dire
    if (n === m.points && m.points > 0) return; // baisse pas encore faite au serveur
    notePointsServeur(n);
    ecrireJ(cle, { saison: s, points: n });
    if (m.points > 0) phrase = { a: rangDe(m.points), b: rangDe(n) };
    apres?.();
  } catch { /* hors ligne : réessayé au prochain passage */ } finally { enCours = false; }
}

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
