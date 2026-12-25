// Parties classées dans le jeu (24/12, étape A : la RECHERCHE ; docs/supabase/classe.sql ; maquette « Recherche classée »).
// « Classée » puis Jouer : compte exigé ; classe_rejoindre, puis classe_battre toutes les 3 s ; « X / 8 joueurs trouvés », temps écoulé,
// Annuler (classe_quitter). Le minimum de joueurs n'est jamais montré, et on n'affirme jamais que les 8 places sont de vrais joueurs.
// Cas gérés : coupure réseau (on réessaie, la recherche reprend), onglet en arrière-plan (au retour : battement tout de suite, et on
// rentre de nouveau dans la file si le serveur nous en a sortis), fermeture de la page (classe_quitter, au mieux), retour sur une partie
// en cours (deja_en_partie ou partie trouvée), double onglet (un seul onglet cherche à la fois).
// Ancien classé (partie locale contre des bots, rang dans la sauvegarde) : globalThis.__CLASSE_AVANT = true
import { comptesActifs, connecte, ouvrirCompte, appelServeur, joueurConnecte } from './comptes.js';
import { $ } from './outils.js';
import { creerSalon, rejoindreSalon, lancerPartie, fermerSalon, salon as SALON } from './multi.js';
import { partie } from './match.js';
import { rangDe } from './progression.js';

// 25/12 (chef de projet) : ÉTEINT par défaut jusqu'à l'essai réel avec Louis : l'ancien classé reste celui de tous ; le nouveau
// s'allume avec ?classe=1 dans l'adresse (gardé pour la session de l'onglet). Éteint : aucun appel classe_* au serveur.
const ALLUME = (() => { try { if (new URLSearchParams(location.search).get('classe') === '1') sessionStorage.setItem('tc2-classe-1', '1'); return sessionStorage.getItem('tc2-classe-1') === '1'; } catch { return false; } })();
export const CLASSE_SERVEUR = !globalThis.__CLASSE_AVANT && ALLUME;
export const classeEnLigne = () => CLASSE_SERVEUR && comptesActifs();
const RAISON = 'Les parties classées se jouent avec un compte : ton rang est gardé sur le serveur.';
const CLE_ONGLET = 'tc2-classe-onglet', CLE_MATCH = 'tc2-classe-match', CLE_POINTS = 'tc2-classe-points';
// Points de rang gardés par le serveur (dernier chiffre reçu) : affichés à l'accueil ; null = jamais joué de partie classée en ligne
const clePoints = () => CLE_POINTS + ':' + (joueurConnecte()?.uid || '');
// 25/12 (Louis : « ajoute un ladder aussi dans l'onglet classé ») : les 100 meilleurs + ma place (docs/supabase/classe.sql, classe_ladder)
export const lireLadder = () => appelServeur('classe_ladder');
export const pointsServeur = () => { const p = lire(clePoints()); return Number.isFinite(p) ? p : null; };
// 25/12 : meilleur total du serveur (boîtes de rang) : main.js donne les boîtes des rangs atteints (progression.js boitesDeRang)
// (fn renvoie les rangs dont la boîte vient d'être donnée : le bilan les montre, une fois)
let surMeilleur = null, boitesAMontrer = [];
export const quandMeilleur = fn => { surMeilleur = fn; };
function noterPoints(r) {
  if (r.mes_points != null) ecrire(clePoints(), r.mes_points);
  if (r.mon_meilleur != null) try { const n = surMeilleur?.(r.mon_meilleur); if (n?.length) { boitesAMontrer.push(...n); if (M?.fin) afficherResultat(); } } catch (e) { console.error(e); }
}
const ID_ONGLET = Math.random().toString(36).slice(2, 10);
const cleOnglet = () => CLE_ONGLET + ':' + (joueurConnecte()?.uid || ''); // un verrou par compte
const BATTEMENT = 3000, ONGLET_PERIME = 9000;

let R = null; // recherche en cours : { t0, minuteur, horloge, coupe, rappels, attente }
const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrire = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* bloqué */ } };

// ---------------------------------------------------------------- Un seul onglet à la fois
function prendreOnglet() {
  const o = lire(cleOnglet());
  if (o && o.id !== ID_ONGLET && Date.now() - o.t < ONGLET_PERIME) return false;
  ecrire(cleOnglet(), { id: ID_ONGLET, t: Date.now() }); return true;
}
const rendreOnglet = () => { if (lire(cleOnglet())?.id === ID_ONGLET) ecrire(cleOnglet(), null); };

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
function montrer(oui) { $('rechercheClasse').classList.toggle('cache', !oui); }

// ---------------------------------------------------------------- Recherche
// rappels.trouve(etat) : partie trouvée (étape B) ; rappels.ferme() : retour à l'accueil
export async function rechercher(rappels = {}) {
  if (R) return;
  if (!connecte()) { await ouvrirCompte(null, RAISON); return; } // succès : la page se recharge sur le compte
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
    ecrire(cleOnglet(), { id: ID_ONGLET, t: Date.now() });
    if (r0.coupe) { r0.coupe = false; etat('Recherche d\'adversaires…'); }
    maj(r);
  } catch (e) {
    if (R !== r0) return;
    if (/deja_en_partie/.test(e?.message)) return reprise();
    r0.coupe = true; etat('Connexion perdue… nouvelle tentative.');
  } finally { r0.enCours = false; }
}
const dejaJouee = r => r?.etat === 'partie' && r.mon_envoi?.[r.moi - 1] != null; // partie finie chez moi, résultat pas encore décidé
function maj(r) {
  noterPoints(r);
  if (dejaJouee(r)) return; // (le serveur la renvoie avant la file jusqu'à sa décision : on garde le dernier compte affiché)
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
  try { const r = await appelServeur('classe_battre'); if (r.etat === 'partie' && !dejaJouee(r)) return trouve(r); } catch { /* réseau */ }
  etat('Connexion perdue… nouvelle tentative.');
}
function arreter() {
  if (!R) return;
  clearInterval(R.minuteur); clearInterval(R.horloge);
  if (!R.bloque) rendreOnglet();
  R = null;
}
export async function annulerRecherche() {
  if (!R) { montrer(false); return; } // écran resté ouvert sur un message (partie commencée sans moi)
  const bloque = R.bloque, rap = R.rappels; arreter(); montrer(false);
  if (!bloque) appelServeur('classe_quitter').catch(() => {}); // le serveur nous oublie aussi tout seul après 30 s sans battement
  rap.ferme?.();
}

// Au démarrage du jeu : une partie classée trouvée récemment est peut-être encore en cours (page rechargée, fermée, coupure)
export async function partieEnCours() {
  if (!classeEnLigne() || !connecte()) return null;
  const m = lire(CLE_MATCH); if (!m || Date.now() - m.t > 50 * 60000) { ecrire(CLE_MATCH, null); return null; }
  try { const r = await appelServeur('classe_battre'); if (r.etat === 'partie' && !dejaJouee(r)) return r; } catch { return null; }
  ecrire(CLE_MATCH, null); return null;
}
export const oublierMatch = () => ecrire(CLE_MATCH, null);

export function initClasse() {
  $('rechercheAnnuler')?.addEventListener('click', annulerRecherche);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && R && !R.bloque) appel('classe_battre'); });
  addEventListener('pagehide', () => { if (R && !R.bloque) { appelServeur('classe_quitter').catch(() => {}); rendreOnglet(); } });
  addEventListener('storage', e => { if (e.key === cleOnglet() && R?.bloque && !e.newValue) { const rap = R.rappels; arreter(); montrer(false); rechercher(rap); } }); // l'autre onglet a fini : on peut chercher ici
}

// ================================================================ ÉTAPE B : LA PARTIE (24/12)
// Le code du match ouvre le salon multijoueur (multi.js) ; hôte = le joueur présent à la plus petite place (place 1 d'abord).
// Hôte absent (12 s sans réponse) : la place suivante devient l'hôte, et ainsi de suite (le même calcul chez tous) ; l'hôte qui part
// en cours de partie : migration d'hôte de multi.js. Les places sans joueur et les joueurs absents : bots creerBot(nom, points).
// Battement toutes les 10 s ; envoi des places à mon élimination (ou à la fin si je gagne), complément quand toutes les places sont
// connues (l'invité éliminé reste à l'écoute en arrière-plan). Bilan : place et points donnés par le SERVEUR, après sa décision.
const ATTENTE_JOUEURS = 20000, BATTEMENT_PARTIE = 10000;
// 25/12 : départ = place parmi les toupies encore en vie : chaque battement et le départ envoient les places déjà connues
const DEPART_LISTE = !globalThis.__CLASSE_DEPART_AVANT;
let M = null; // match en cours : { r, places, pmDe, envoi, fin, minuteur, resultat, rappels }
export const matchClasse = () => M;
const codeSalon = code => 'C' + String(code).slice(0, 15).toUpperCase(); // code du relais tiré du code secret du match

export function jouerMatch(r, { profil, rappels }) {
  if (M?.r.match === r.match) return;
  finirSuivi(); fermerSalon();
  M = { r, envoi: null, complet: false, fin: false, resultat: null, rappels, essai: 0, debut: Date.now() };
  ecrire(CLE_MATCH, { match: r.match, t: Date.now() });
  // Les 8 places : bots du serveur (pseudo tiré avec la graine) ou joueurs (absents/partis : bot qui garde leur pseudo)
  const pointsBots = r.points_bots ?? 0; // force des bots fixée par le serveur au départ (moyenne des vrais joueurs) : la même chez tous
  M.places = r.joueurs.map(j => ({ place: j.place, bot: !!j.bot, pseudo: j.pseudo, parti: !!j.parti, points: j.points ?? pointsBots }));
  M.ordre = r.joueurs.filter(j => !j.bot && !j.parti).map(j => j.place).sort((a, b) => a - b);
  M.profil = { ...profil, pseudo: joueurConnecte()?.pseudo || profil.pseudo, placeMatch: r.moi }; // pseudo du compte (celui que le serveur connaît)
  M.minuteur = setInterval(battreMatch, BATTEMENT_PARTIE);
  montrer(true); socles(1); $('rechercheN').parentElement.classList.add('cache'); $('rechercheAnnuler').classList.add('cache');
  etat('Partie trouvée ! Connexion à l\'arène…'); $('rechercheTemps').textContent = '…';
  essayerHote(0);
}
function rappelsMatch() {
  const base = M.rappels, m = M;
  return { ...base,
    erreur: t => { if (M !== m) return; if (/déjà commencé/.test(t)) return horsMatch('La partie a commencé sans toi.'); essayerHote(m.essai + 1); },
    salon: () => { if (M === m && SALON.hote && !SALON.lance && SALON.joueurs.length >= m.attendus) lancerPartie(); },
    demarrer: () => { if (M !== m) return; montrer(false); $('rechercheN').parentElement.classList.remove('cache'); $('rechercheAnnuler').classList.remove('cache'); noterPlaces(); base.demarrer?.(); },
    classement: joueurs => { if (M === m) recevoirPlaces(joueurs); },
    hoteParti: () => { trace('hôte parti / salon fermé'); if (M !== m) return; if (SALON.spectateur || m.fin) { if (m.envoi && !m.complet) sortirMatch(); return; } base.hoteParti?.(); },
  };
}
async function essayerHote(i) {
  const m = M; if (!m) return;
  m.essai = i;
  const cand = m.ordre[i];
  if (cand == null || cand === m.r.moi) { // à moi d'accueillir (personne avant moi n'a répondu)
    m.attendus = m.ordre.length - i;
    await creerSalon(m.profil, rappelsMatch(), { code: codeSalon(m.r.code), places: m.places, graine: m.r.match });
    setTimeout(() => { if (M === m && SALON.hote && !SALON.lance) lancerPartie(); }, ATTENTE_JOUEURS);
    rappelsMatch().salon();
  } else await rejoindreSalon(codeSalon(m.r.code), m.profil, rappelsMatch(), { code: codeSalon(m.r.code), places: m.places, graine: m.r.match });
}
// Place dans le match (1 à 8) de chaque toupie de la partie
function noterPlaces() { M.pmDe = new Map((partie.joueurs || []).map(j => [j.id, j === partie.moi ? M.r.moi : j.pm])); }
function recevoirPlaces(joueurs) {
  if (!M.pmDe) noterPlaces();
  const p = Array(8).fill(null);
  for (const j of joueurs) { const pm = M.pmDe.get(j.id); if (pm && j.place > 0) p[pm - 1] = j.place; }
  const complet = p.every(x => x != null);
  trace('places reçues', p.join(','), 'humains en jeu :', joueurs.filter(j => !j.bot && !j.elimine).length);
  if (DEPART_LISTE && String(p) !== String(M.vus)) { M.vus = p; if (p[M.r.moi - 1] == null) battreMatch(); } // une élimination : le serveur la sait tout de suite
  if (p[M.r.moi - 1] == null) return; // je joue encore
  if (!M.envoi) { M.envoi = p; M.complet = complet; envoyerPlaces(p); }
  else if (complet && !M.complet) { M.complet = true; envoyerPlaces(p); }
  if (complet && SALON.spectateur) fermerSalon(); // l'éliminé qui écoutait : fini
  // 25/12 (partie entière jouée) : plus aucun humain en jeu, seuls des bots restent : personne ne verra la fin, pas de complément
  // possible ; le serveur attend le complément d'un éliminé tant qu'il n'est pas « sorti » (classe_quitter après son envoi)
  if (!complet && !joueurs.some(j => !j.bot && !j.elimine)) sortirMatch();
}
async function envoyerPlaces(p, essai = 0) {
  const m = M; if (!m) return;
  trace('envoi', p.join(','));
  try { await appelServeur('classe_rendre_resultat', { p_match: m.r.match, p_places: p }); }
  catch (e) {
    const c = String(e?.message || '');
    if (/trop_tot/.test(c)) return setTimeout(() => envoyerPlaces(p, essai), 8000); // partie seul contre les bots : pas avant 45 s
    if (/deja_rendu|places_changees|match_termine|abandonne|pas_dans_ce_match|places_invalides/.test(c)) return console.warn('classé : envoi refusé', c);
    if (essai < 6) setTimeout(() => envoyerPlaces(p, essai + 1), 4000 * (essai + 1)); // réseau
  }
}
async function battreMatch() {
  const m = M; if (!m) return;
  try {
    const r = await appelServeur('classe_battre', DEPART_LISTE && m.vus ? { p_places: m.vus } : undefined);
    if (M !== m) return;
    if (r.etat === 'partie' && r.match === m.r.match) m.siJePars = r.si_je_pars ?? null;
    noterPoints(r);
    if (m.sorti && r.etat === 'partie' && r.match === m.r.match) { m.sorti = false; sortirMatch(); } // ma sortie n'a pas été prise (réseau) : on la redemande
    if (r.etat === 'aucun' && r.dernier?.match === m.r.match && ['fini', 'conteste', 'annule'].includes(r.dernier.etat)) resultat(r.dernier); // (en cours : il attend)
    else if (r.etat === 'aucun' && !r.dernier && Date.now() - m.debut > 50 * 60000) resultat({ etat: 'annule' }); // plus aucune trace du match (sorti : « aucun » sans dernier tant qu'il n'est pas décidé)
  } catch { /* réseau : au prochain battement */ }
}
function resultat(d) {
  M.resultat = d; afficherResultat();
  if (SALON.spectateur) fermerSalon();
  finirSuivi();
}
// Bilan (écran de fin) : ligne « en attente » puis place et points du serveur
export function afficherResultat() {
  const el = $('finClasse'), m = M, d = m?.resultat ?? dernierResultat;
  if (!el) return;
  if (!d) { el.innerHTML = '⏳ Résultat classé : le serveur compare les résultats des joueurs…'; return; }
  if (d.etat === 'fini' && d.rang != null) {
    const pts = d.points ?? 0, p = pointsServeur(), rg = p != null ? rangDe(p) : null;
    const avant = p != null ? rangDe(Math.max(0, p - pts)) : null, change = rg && avant && avant !== rg; // 25/12 : changement de rang animé
    el.innerHTML = `🏆 Classé : <b>${d.rang}${d.rang === 1 ? 're' : 'e'} place</b> · <b>${pts >= 0 ? '+' : ''}${pts} pts</b>${rg ? ` → ${change ? `<span class="rang-change ${pts > 0 ? 'monte' : 'descend'}">${avant.icone} ${avant.nom} ${pts > 0 ? '⬆' : '⬇'} ${rg.icone} <b>${rg.nom}</b></span>` : `${rg.icone} ${rg.nom}`} (${p} pts)` : ''}`
      + boitesAMontrer.map(r => `<div class="boite-rang">📦 Boîte du rang <b>${r.icone} ${r.nom}</b> reçue : à ouvrir dans la boutique</div>`).join('')
      + '<div><button class="lien-rangs" data-rangs>Voir les rangs ▸</button></div>';
  } else if (d.etat === 'conteste') el.innerHTML = '⚖️ Résultats différents entre les joueurs : partie non comptée.';
  else if (d.etat === 'fini' && d.compte === false) el.innerHTML = 'Partie classée non comptée.';
  else el.innerHTML = 'Partie classée annulée : ton rang ne change pas.';
}
let dernierResultat = null;
function finirSuivi() {
  if (!M) return;
  dernierResultat = M.resultat; clearInterval(M.minuteur);
  if (M.resultat) { oublierMatch(); M = null; }
}
// Ma partie est finie (écran de fin) : le suivi continue jusqu'au résultat du serveur
export function finMaPartie() { if (M) { M.fin = true; dernierResultat = null; boitesAMontrer = []; afficherResultat(); battreMatch(); } }
// Je ne complèterai plus mon envoi (plus d'écoute) : « sorti » pour le serveur, qui garde ma place et ne m'attend plus
const trace = (...a) => { if (globalThis.__CLASSE_TRACES) console.info('[classe]', ...a); }; // essais (outils/classe-partie-auto.mjs)
function sortirMatch() { const m = M; trace('sortir ?', !!m, m?.sorti, !!m?.envoi, m?.complet); if (!m || m.sorti || !m.envoi || m.complet) return; m.sorti = true; appelServeur('classe_quitter').catch(() => { m.sorti = false; }); }
// Retour à l'accueil après ma partie : si je n'écoute pas la fin en arrière-plan (hôte qui cède, salon fermé), je sors
export function apresRetour(q) { if (M?.fin && q !== 'spectateur') sortirMatch(); }
// Quitter AVANT la fin (Abandonner) : le serveur me compte parti (dernières places)
export function quitterMatch() {
  const m = M; if (!m || m.fin) return;
  appelServeur('classe_quitter', DEPART_LISTE && m.vus ? { p_places: m.vus } : undefined).catch(() => {});
  clearInterval(m.minuteur); oublierMatch(); M = null;
}
// « Si tu quittes maintenant, tu finis 3e (+20 points) » : place donnée par le serveur (null : inconnue ou ma partie est finie)
export function siJePars() { const m = M; return DEPART_LISTE && m && !m.fin ? m.siJePars ?? null : null; }
export async function majDepart() { await battreMatch(); return siJePars(); }
function horsMatch(texte) {
  const m = M; if (!m) return;
  clearInterval(m.minuteur); oublierMatch(); M = null; fermerSalon();
  etat(texte); $('rechercheTemps').textContent = '—';
  $('rechercheAnnuler').classList.remove('cache'); $('rechercheN').parentElement.classList.remove('cache');
  appelServeur('classe_quitter').catch(() => {});
}
