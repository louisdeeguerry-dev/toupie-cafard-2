// Parties classées dans le jeu (24/12, étape A : la RECHERCHE ; docs/supabase/classe.sql ; maquette « Recherche classée »).
// « Classée » puis Jouer : compte exigé ; classe_rejoindre, puis classe_battre toutes les 3 s ; « X / 8 joueurs trouvés », temps écoulé,
// Annuler (classe_quitter). Le minimum de joueurs n'est jamais montré, et on n'affirme jamais que les 8 places sont de vrais joueurs.
// Cas gérés : coupure réseau (on réessaie, la recherche reprend), onglet en arrière-plan (au retour : battement tout de suite, et on
// rentre de nouveau dans la file si le serveur nous en a sortis), fermeture de la page (classe_quitter, au mieux), retour sur une partie
// en cours (deja_en_partie ou partie trouvée), double onglet (un seul onglet cherche à la fois).
// Ancien classé (partie locale contre des bots, rang dans la sauvegarde) : globalThis.__CLASSE_AVANT = true
import { comptesActifs, connecte, ouvrirCompte, appelServeur } from './comptes.js';
import { $ } from './outils.js';

export const CLASSE_SERVEUR = !globalThis.__CLASSE_AVANT;
export const classeEnLigne = () => CLASSE_SERVEUR && comptesActifs();
const RAISON = 'Les parties classées se jouent avec un compte : ton rang est gardé sur le serveur.';
const CLE_ONGLET = 'tc2-classe-onglet', CLE_MATCH = 'tc2-classe-match';
const ID_ONGLET = Math.random().toString(36).slice(2, 10);
const BATTEMENT = 3000, ONGLET_PERIME = 9000;

let R = null; // recherche en cours : { t0, minuteur, horloge, coupe, rappels, attente }
const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrire = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* bloqué */ } };

// ---------------------------------------------------------------- Un seul onglet à la fois
function prendreOnglet() {
  const o = lire(CLE_ONGLET);
  if (o && o.id !== ID_ONGLET && Date.now() - o.t < ONGLET_PERIME) return false;
  ecrire(CLE_ONGLET, { id: ID_ONGLET, t: Date.now() }); return true;
}
const rendreOnglet = () => { if (lire(CLE_ONGLET)?.id === ID_ONGLET) ecrire(CLE_ONGLET, null); };

// ---------------------------------------------------------------- Écran
function socles(n) {
  const el = $('rechercheSocles'); if (!el || el.dataset.n === String(n)) return; // redessiné seulement quand le nombre change (sinon l'arrivée se rejoue)
  el.dataset.n = n;
  el.innerHTML = Array.from({ length: 8 }, (_, k) => k === 0
    ? '<div class="socle moi" title="Ta toupie"><img src="assets/icones-maison/128/accueil.png" alt="" draggable="false"></div>'
    : k < n ? '<div class="socle pris" title="Place prise"><img src="assets/icones-maison/128/accueil.png" alt="" draggable="false"></div>'
      : '<div class="socle vide" role="img" aria-label="Place libre"></div>').join('');
}
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function horloge() {
  if (!R) return;
  const s = Math.max(R.attente || 0, (performance.now() - R.t0) / 1000);
  $('rechercheTemps').textContent = mmss(s);
}
function etat(texte) { $('rechercheEtat').textContent = texte; }
function montrer(oui) { $('recherche').classList.toggle('cache', !oui); }

// ---------------------------------------------------------------- Recherche
// rappels.trouve(etat) : partie trouvée (étape B) ; rappels.ferme() : retour à l'accueil
export async function rechercher(rappels = {}) {
  if (R) return;
  if (!connecte()) { await ouvrirCompte(RAISON); return; } // succès : la page se recharge sur le compte
  if (!prendreOnglet()) { montrer(true); socles(1); $('rechercheN').textContent = '1 / 8'; etat('La recherche est déjà ouverte dans un autre onglet.'); $('rechercheTemps').textContent = '—'; R = { t0: performance.now(), rappels, bloque: true }; return; }
  R = { t0: performance.now(), rappels, attente: 0, coupe: false };
  montrer(true); socles(1); $('rechercheN').textContent = '1 / 8'; etat('Recherche d\'adversaires…');
  R.horloge = setInterval(horloge, 250); horloge();
  await appel('classe_rejoindre');
  if (R) R.minuteur = setInterval(() => appel('classe_battre'), BATTEMENT);
}
async function appel(nom) {
  const r0 = R; if (!r0 || r0.bloque || r0.enCours) return;
  r0.enCours = true;
  try {
    let r = await appelServeur(nom);
    if (R !== r0) return; // annulée entre-temps
    if (r.etat === 'aucun' && nom === 'classe_battre') r = await appelServeur('classe_rejoindre'); // sorti de la file (onglet en veille, coupure)
    if (R !== r0) return;
    ecrire(CLE_ONGLET, { id: ID_ONGLET, t: Date.now() });
    if (r0.coupe) { r0.coupe = false; etat('Recherche d\'adversaires…'); }
    maj(r);
  } catch (e) {
    if (R !== r0) return;
    if (/deja_en_partie/.test(e?.message)) return reprise();
    r0.coupe = true; etat('Connexion perdue… nouvelle tentative.');
  } finally { r0.enCours = false; }
}
function maj(r) {
  if (r.etat === 'partie') return trouve(r);
  if (r.etat !== 'file') return;
  const n = Math.max(1, Math.min(8, r.joueurs | 0));
  R.attente = r.attente || 0;
  $('rechercheN').textContent = `${n} / 8`; socles(n);
}
function trouve(r) {
  const rap = R.rappels; arreter();
  ecrire(CLE_MATCH, { match: r.match, t: Date.now() });
  montrer(false);
  rap.trouve?.(r);
}
// Déjà dans une partie classée en cours (autre onglet fermé, rechargement, retour après une coupure) : on la reprend
async function reprise() {
  try { const r = await appelServeur('classe_battre'); if (r.etat === 'partie') return trouve(r); } catch { /* réseau */ }
  etat('Connexion perdue… nouvelle tentative.');
}
function arreter() {
  if (!R) return;
  clearInterval(R.minuteur); clearInterval(R.horloge);
  if (!R.bloque) rendreOnglet();
  R = null;
}
export async function annulerRecherche() {
  if (!R) return;
  const bloque = R.bloque, rap = R.rappels; arreter(); montrer(false);
  if (!bloque) appelServeur('classe_quitter').catch(() => {}); // le serveur nous oublie aussi tout seul après 30 s sans battement
  rap.ferme?.();
}

// Au démarrage du jeu : une partie classée trouvée récemment est peut-être encore en cours (page rechargée, fermée, coupure)
export async function partieEnCours() {
  if (!classeEnLigne() || !connecte()) return null;
  const m = lire(CLE_MATCH); if (!m || Date.now() - m.t > 50 * 60000) { ecrire(CLE_MATCH, null); return null; }
  try { const r = await appelServeur('classe_battre'); if (r.etat === 'partie') return r; } catch { return null; }
  ecrire(CLE_MATCH, null); return null;
}
export const oublierMatch = () => ecrire(CLE_MATCH, null);

export function initClasse() {
  $('rechercheAnnuler')?.addEventListener('click', annulerRecherche);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && R && !R.bloque) appel('classe_battre'); });
  addEventListener('pagehide', () => { if (R && !R.bloque) { appelServeur('classe_quitter').catch(() => {}); rendreOnglet(); } });
  addEventListener('storage', e => { if (e.key === CLE_ONGLET && R?.bloque && !e.newValue) { const rap = R.rappels; arreter(); montrer(false); rechercher(rap); } }); // l'autre onglet a fini : on peut chercher ici
}
