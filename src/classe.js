// Parties classées dans le jeu (24/12, étape A : la RECHERCHE ; docs/supabase/classe.sql ; maquette « Recherche classée »).
// « Classée » puis Jouer : compte exigé ; classe_rejoindre, puis classe_battre toutes les 3 s ; « X / 8 joueurs trouvés », temps écoulé,
// Annuler (classe_quitter). Le minimum de joueurs n'est jamais montré, et on n'affirme jamais que les 8 places sont de vrais joueurs.
// Cas gérés : coupure réseau (on réessaie, la recherche reprend), onglet en arrière-plan (au retour : battement tout de suite, et on
// rentre de nouveau dans la file si le serveur nous en a sortis), fermeture de la page (classe_quitter, au mieux), retour sur une partie
// en cours (deja_en_partie ou partie trouvée), double onglet (un seul onglet cherche à la fois).
// Ancien classé (partie locale contre des bots, rang dans la sauvegarde) : globalThis.__CLASSE_AVANT = true
// 26/12 (étape 4, docs/supabase/recherche.sql) : recherche ACTIVE par défaut, classée (compte exigé) ET normale (file à part, SANS
// compte, aucun point de rang, jeton tiré au hasard dans ce navigateur). Même règle pour les deux : départ tout de suite à 8 vrais
// joueurs, sinon 30 s après l'arrivée du plus ancien du groupe, bots en complément. L'écran montre le temps restant sur 30 s et
// « X / 8 joueurs trouvés » (vrais joueurs seulement). Serveur injoignable : normale → partie contre des bots après l'attente ;
// classée → message clair et retour, jamais de faux match classé. Ancien (classé derrière ?classe=1, temps écoulé, réessai sans fin,
// pas de file normale) : globalThis.__RECHERCHE_AVANT = true.
import { comptesActifs, connecte, ouvrirCompte, appelServeur, appelPublic, joueurConnecte } from './comptes.js';
import { $ } from './outils.js';
import { creerSalon, rejoindreSalon, lancerPartie, fermerSalon, salon as SALON, repriseSauvee, sortDeGel, avecChoix, commencerChoix, choisirBuild, DUREE_CHOIX } from './multi.js';
import { partie } from './match.js';
import { rangDe } from './progression.js';
import { ouvrirTrouvee, fermerTrouvee, preparerSon, rendreSon, preparerTrouvee, oublierTrouvee } from './partieTrouvee.js';

// 25/12 (chef de projet) : ÉTEINT par défaut jusqu'à l'essai réel avec Louis : l'ancien classé reste celui de tous ; le nouveau
// s'allume avec ?classe=1 dans l'adresse (gardé pour la session de l'onglet). Éteint : aucun appel classe_* au serveur.
const ALLUME = (() => { try { if (new URLSearchParams(location.search).get('classe') === '1') sessionStorage.setItem('tc2-classe-1', '1'); return sessionStorage.getItem('tc2-classe-1') === '1'; } catch { return false; } })();
const RECHERCHE_AVANT = !!globalThis.__RECHERCHE_AVANT;
export const CLASSE_SERVEUR = !globalThis.__CLASSE_AVANT && (ALLUME || !RECHERCHE_AVANT);
export const classeEnLigne = () => CLASSE_SERVEUR && comptesActifs();
export const normaleEnLigne = () => !RECHERCHE_AVANT && comptesActifs(); // 26/12 : file normale (sans compte)
const ATTENTE_MAX = 30, INJOIGNABLE = 12000; // s : départ au plus tard ; ms sans réponse du serveur : classée abandonnée
// 30/12 (docs/supabase/partie-trouvee.sql) : « Partie trouvée », Accepter ou Refuser. ..._chercher remplace ..._rejoindre, puis ..._repondre.
// Le serveur tire l'heure du départ : ici, seulement le temps écoulé. Serveur sans ces fonctions : ancienne recherche, jusqu'au rechargement.
// Avant : globalThis.__SANS_ACCEPTER_30_12 = true
const ACCEPTER = !RECHERCHE_AVANT && !globalThis.__SANS_ACCEPTER_30_12, SANS_SERVEUR = 10000, DELAI_APPEL = 8000;
// 30/12 (Louis) : la recherche continue dans tous les menus : petite barre (#barreRecherche) au lieu de l'écran plein, qui ne sert plus qu'à la
// connexion à l'arène. Même interrupteur.
const BARRE = ACCEPTER;
let ancienServeur = false, refusEnCours = null;
const fonctionAbsente = e => /PGRST202|42883|fonction_inconnue/.test(`${e?.code || ''} ${e?.message || ''}`);
const avecDelai = p => Promise.race([p, new Promise((_, non) => setTimeout(() => non(new Error('delai')), DELAI_APPEL))]);
const INJOIGNABLE_TEXTE = 'Serveur injoignable : pas de partie classée pour l\'instant. Réessaie plus tard.';
// Jeton de la file normale : tiré une fois dans ce navigateur, jamais montré (le serveur ne le renvoie pas)
function jetonNormale() {
  let j = null; try { j = localStorage.getItem('tc2-normale-jeton'); } catch { /* bloqué */ }
  if (!/^[a-z0-9]{24,64}$/.test(j || '')) { j = Array.from(crypto.getRandomValues(new Uint8Array(32)), x => (x % 36).toString(36)).join(''); try { localStorage.setItem('tc2-normale-jeton', j); } catch { /* bloqué */ } }
  return j;
}
const RAISON = 'Les parties classées se jouent avec un compte : ton rang est gardé sur le serveur.';
const CLE_ONGLET = 'tc2-classe-onglet', CLE_MATCH = 'tc2-classe-match', CLE_POINTS = 'tc2-classe-points';
// Points de rang gardés par le serveur (dernier chiffre reçu) : affichés à l'accueil ; null = jamais joué de partie classée en ligne
const clePoints = () => CLE_POINTS + ':' + (joueurConnecte()?.uid || '');
// 25/12 (Louis : « ajoute un ladder aussi dans l'onglet classé ») : les 100 meilleurs + ma place (docs/supabase/classe.sql, classe_ladder)
export const lireLadder = () => appelServeur('classe_ladder');
export const pointsServeur = () => { const p = lire(clePoints()); return Number.isFinite(p) ? p : null; };
// 28/12 : points relus au serveur (classe_ladder) après une fin de saison : le cache local ne garde pas les anciens points
export const notePointsServeur = p => { if (Number.isFinite(p)) ecrire(clePoints(), p); };
// 25/12 : meilleur total du serveur (boîtes de rang) : main.js donne les boîtes des rangs atteints (progression.js boitesDeRang)
// (fn renvoie les rangs dont la boîte vient d'être donnée : le bilan les montre, une fois)
let surMeilleur = null, boitesAMontrer = [];
export const quandMeilleur = fn => { surMeilleur = fn; };
// 27/12 : résultat du serveur pour mes statistiques du classé (main.js : progression.js compterClassee, une fois par match)
let surResultat = null;
export const quandResultat = fn => { surResultat = fn; };
const signalerResultat = d => { try { if (d?.match != null) surResultat?.(d); } catch (e) { console.error(e); } };
function noterPoints(r) {
  if (r.mes_points != null) ecrire(clePoints(), r.mes_points);
  if (r.mon_meilleur != null) try { const n = surMeilleur?.(r.mon_meilleur); if (n?.length) { boitesAMontrer.push(...n); if (M?.fin) afficherResultat(); } } catch (e) { console.error(e); }
}
const ID_ONGLET = Math.random().toString(36).slice(2, 10);
const cleOnglet = () => CLE_ONGLET + ':' + (R?.mode === 'normale' ? 'normale' : joueurConnecte()?.uid || ''); // un verrou par compte (26/12 : un pour la normale)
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
  if (BARRE) $('barreTemps').textContent = mmss((performance.now() - R.t0) / 1000);
  if (RECHERCHE_AVANT) { $('rechercheTemps').textContent = mmss(Math.max(R.attente || 0, (performance.now() - R.t0) / 1000)); return; }
  if (R.accepter) return horlogeAccepter();
  // 26/12 : temps restant sur 30 s (attente du plus ancien du groupe, donnée par le serveur, puis l'horloge d'ici entre deux battements)
  const reste = ATTENTE_MAX - (R.attente || 0) - (performance.now() - (R.tAttente ?? R.t0)) / 1000;
  $('rechercheTemps').textContent = mmss(Math.max(0, Math.ceil(reste)));
  if (R.mode === 'normale' && (reste <= 0 && (R.coupe || !R.joint) || reste <= -10)) return horsLigne(); // serveur injoignable : les bots
  if (R.mode === 'classee' && !R.bloque && performance.now() - (R.vuServeur ?? R.t0) > INJOIGNABLE) return injoignable();
}
// 30/12 : temps écoulé ; une proposition en cours n'est jamais coupée par une panne avant sa fin
function horlogeAccepter() {
  const t = performance.now(), muet = t - (R.vuServeur ?? R.t0);
  $('rechercheTemps').textContent = mmss((t - R.t0) / 1000);
  if (R.prop) { // plus de nouvelles du serveur à la fin des 10 s : sans réponse de ma part, retour à l'accueil (il m'a sorti)
    if (t < R.propFin + 3000 || muet < 3000) return;
    if (R.oui !== R.prop) return sorti();
    R.prop = null; fermerTrouvee();
  }
  if (R.mode === 'normale' && (R.coupe || !R.joint) && t - R.t0 > ATTENTE_MAX * 1000 && muet > SANS_SERVEUR) return horsLigne();
  if (R.mode === 'classee' && muet > INJOIGNABLE) return injoignable();
}
// Pas de réponse à temps : fin de la recherche, on reste sur la page (le serveur m'a déjà sorti de la recherche)
function sorti() { const rap = R.rappels; arreter(); montrer(false); rap.ferme?.(); rap.sorti?.('Tu n\'as pas répondu à temps', 'Relance une partie quand tu es prêt'); }
// Normale sans serveur : la partie contre des bots, après la même attente (jamais présentée comme des joueurs trouvés)
function horsLigne() { const rap = R.rappels; arreter(); montrer(false); rap.horsLigne?.(); }
// Classée sans serveur : message et retour, aucune partie
function injoignable() {
  const rap = R.rappels; arreter(); if (BARRE) { montrer(false); rap.sorti?.(INJOIGNABLE_TEXTE); return; } etat(INJOIGNABLE_TEXTE); $('rechercheTemps').textContent = '—';
  setTimeout(() => { if (!R && !M && !$('rechercheClasse').classList.contains('cache') && $('rechercheEtat').textContent === INJOIGNABLE_TEXTE) { montrer(false); rap.ferme?.(); } }, 5000);
}
// Appels de la recherche : classe_* (compte) ou normale_* (sans compte, jeton + pseudo)
function appelRecherche(quoi) {
  if (R?.accepter && quoi === 'rejoindre') return chercher();
  if (R?.mode !== 'normale') return appelServeur('classe_' + quoi);
  return appelPublic('normale_' + quoi, quoi === 'rejoindre' ? { p_jeton: jetonNormale(), p_pseudo: R.pseudo || 'Joueur' } : { p_jeton: jetonNormale() }, quoi === 'rejoindre' && !globalThis.__SANS_AMIS_28_12); // 28/12 : avec mon compte, pour garder mon pseudo
}
async function chercher() {
  const r0 = R;
  try { return await avecDelai(r0.mode === 'normale' ? appelPublic('normale_chercher', { p_jeton: jetonNormale(), p_pseudo: r0.pseudo || 'Joueur' }, !globalThis.__SANS_AMIS_28_12) : appelServeur('classe_chercher')); }
  catch (e) {
    if (!fonctionAbsente(e)) throw e;
    ancienServeur = true; r0.accepter = false; oublierTrouvee(); if (R !== r0) throw e;
    return appelRecherche('rejoindre');
  }
}
// Réponse à CETTE proposition (le serveur ignore une réponse en double ou en retard)
const envoyerReponse = (mode, id, oui) => avecDelai(mode === 'normale' ? appelPublic('normale_repondre', { p_jeton: jetonNormale(), p_proposition: id, p_oui: oui }) : appelServeur('classe_repondre', { p_proposition: id, p_oui: oui }));
function repondre(oui) {
  const r0 = R; if (!r0?.prop) return; const id = r0.prop;
  if (oui) { r0.oui = id; r0.recu = false; accepter(r0, id); return; }
  const essai = n => envoyerReponse(r0.mode, id, false).catch(() => n < 3 ? new Promise(ok => setTimeout(ok, 1000)).then(() => essai(n + 1)) : null);
  const p = refusEnCours = essai(0).finally(() => { if (refusEnCours === p) refusEnCours = null; });
  arreter(); montrer(false); r0.rappels.ferme?.();
}
async function accepter(r0, id) { // réseau coupé : on réessaie jusqu'à ce que le serveur l'ait
  while (R === r0 && r0.prop === id && !r0.recu) {
    const n = r0.seq = (r0.seq || 0) + 1;
    try { const r = await envoyerReponse(r0.mode, id, true); if (R !== r0) return; r0.recu = true; recevoir(r0, r, n); }
    catch { await new Promise(ok => setTimeout(ok, 700)); }
  }
}
// Réponse du serveur, dans l'ordre des demandes (une réponse lente ne ramène pas en arrière)
function recevoir(r0, r, n) {
  if (R !== r0 || n < (r0.vu || 0)) return;
  r0.vu = n; r0.joint = true; r0.vuServeur = performance.now(); ecrire(cleOnglet(), { id: ID_ONGLET, t: Date.now() });
  if (r0.coupe) { r0.coupe = false; etat('Recherche d\'adversaires…'); }
  if (r.etat === 'aucun') { if (r.rate || (r0.prop && r0.oui !== r0.prop)) return sorti(); r0.prop = null; fermerTrouvee(); appel('rejoindre'); return; } // (oublié par le serveur : on rentre de nouveau)
  if (r.etat === 'trouvee') {
    noterPoints(r); r0.prop = r.proposition; r0.propFin = performance.now() + r.reste * 1000; r0.rappel = 1;
    $('annulerRechercheNon')?.click(); // « annuler la recherche ? » n'a plus lieu d'être
    ouvrirTrouvee({ ...r, repondu: r.repondu || r0.oui === r.proposition }, { toupie: maToupie(r0), repondre }); return;
  }
  r0.rappel = r.etat === 'file' ? r.rappel ?? 3 : 3;
  if (r.etat === 'file' && r0.prop) { r0.prop = null; fermerTrouvee(); etat('Un joueur n\'a pas accepté. La recherche continue.'); preparer(r0); }
  maj(r);
}
function etat(texte) { $('rechercheEtat').textContent = texte; if (BARRE) $('barreEtat').textContent = texte === 'Recherche d\'adversaires…' ? '' : texte; }
function montrer(oui) {
  if (!BARRE) { $('rechercheClasse').classList.toggle('cache', !oui); return; }
  const barre = !!oui && !!R; $('barreRecherche').classList.toggle('cache', !barre); document.body.classList.toggle('en-recherche', barre);
  $('rechercheClasse').classList.toggle('cache', !oui || barre); // l'écran plein : connexion à l'arène seulement
  dispatchEvent(new Event('resize')); // la scène 3D, la barre du haut et le chat se recalent
}
// L'animation se prépare d'avance avec la toupie équipée ; changée dans l'atelier : préparée de nouveau
const maToupie = r => typeof r.rappels.toupie === 'function' ? r.rappels.toupie() : r.rappels.toupie;
const preparer = r0 => { if (R === r0 && r0.accepter && !r0.prop) preparerTrouvee(maToupie(r0)); };
let aRefaire = 0;
export function toupieChangee() { const r0 = R; clearTimeout(aRefaire); if (r0?.accepter) aRefaire = setTimeout(() => preparer(r0), 1200); }
export const rechercheEnCours = () => R?.mode || null;
function titre(mode) { if (BARRE) $('barreMode').textContent = mode === 'normale' ? 'Partie normale' : 'Partie classée'; const el = $('rechercheClasse')?.querySelector('.recherche-titre'); if (el) el.textContent = mode === 'normale' ? 'Partie normale' : 'Partie classée'; }

// ---------------------------------------------------------------- Recherche
// rappels.trouve(etat) : partie trouvée (étape B) ; rappels.ferme() : retour à l'accueil
// 26/12 : rappels.mode 'normale' (sans compte ; rappels.pseudo, rappels.horsLigne) ou 'classee' (par défaut)
export async function rechercher(rappels = {}) {
  if (R) return;
  const mode = !RECHERCHE_AVANT && rappels.mode === 'normale' ? 'normale' : 'classee';
  if (mode === 'classee' && !connecte()) { await ouvrirCompte(null, RAISON); return; } // succès : la page se recharge sur le compte
  R = { mode }; // (pour le verrou d'onglet de la bonne file)
  if (!prendreOnglet()) { titre(mode); montrer(true); socles(1); $('rechercheN').textContent = '1 / 8'; etat('La recherche est déjà ouverte dans un autre onglet.'); $('rechercheTemps').textContent = $('barreTemps').textContent = '—'; R = { mode, t0: performance.now(), rappels, bloque: true }; return; }
  R = { mode, pseudo: rappels.pseudo, t0: performance.now(), rappels, attente: 0, coupe: false };
  titre(mode); montrer(true); socles(1); $('rechercheN').textContent = '1 / 8'; etat('Recherche d\'adversaires…');
  R.accepter = ACCEPTER && !ancienServeur; if (R.accepter) preparerSon();
  preparer(R);
  R.horloge = setInterval(horloge, 250); horloge();
  const r0 = R;
  if (refusEnCours) { await refusEnCours; if (R !== r0) return; } // mon refus d'abord, sinon le serveur me redonnerait la même partie
  await appel('rejoindre');
  if (R && !R.horloge) return; // (arrêtée pendant l'appel)
  if (R && R !== r0) return;
  if (R?.accepter) { const suite = () => { if (R === r0) r0.minuteur = setTimeout(() => appel('battre').then(suite), Math.max(0.3, Math.min(3, r0.coupe ? 1 : r0.rappel ?? 3)) * 1000); }; suite(); return; }
  if (R) R.minuteur = setInterval(() => appel('battre'), BATTEMENT);
}
async function appel(quoi) {
  if (quoi.startsWith('classe_')) quoi = quoi.slice(7); // (anciens appels : appel('classe_battre'))
  const r0 = R; if (!r0 || r0.bloque || r0.enCours) return;
  r0.enCours = true;
  try {
    if (r0.accepter) { const n = r0.seq = (r0.seq || 0) + 1, r = await (quoi === 'rejoindre' ? appelRecherche(quoi) : avecDelai(appelRecherche(quoi))); if (R !== r0) return; if (r0.accepter) return void setTimeout(() => recevoir(r0, r, n)); r0.joint = true; r0.vuServeur = performance.now(); return maj(r); }
    let r = await appelRecherche(quoi);
    if (R !== r0) return; // annulée entre-temps
    if (r.etat === 'aucun' && quoi === 'battre') r = await appelRecherche('rejoindre'); // sorti de la file (onglet en veille, coupure)
    if (R !== r0) return;
    r0.joint = true; r0.vuServeur = performance.now();
    ecrire(cleOnglet(), { id: ID_ONGLET, t: Date.now() });
    if (r0.coupe) { r0.coupe = false; etat('Recherche d\'adversaires…'); }
    maj(r);
  } catch (e) {
    if (R !== r0) return;
    if (r0.mode === 'classee' && /deja_en_partie/.test(e?.message)) return reprise();
    r0.coupe = true;
    if (!RECHERCHE_AVANT && r0.mode === 'classee' && !r0.joint) return injoignable(); // classée : premier appel sans réponse → pas de partie
    etat('Connexion perdue… nouvelle tentative.');
  } finally { r0.enCours = false; }
}
const dejaJouee = r => r?.etat === 'partie' && r.mon_envoi?.[r.moi - 1] != null; // partie finie chez moi, résultat pas encore décidé
function maj(r) {
  noterPoints(r);
  if (dejaJouee(r)) return; // (le serveur la renvoie avant la file jusqu'à sa décision : on garde le dernier compte affiché)
  if (r.etat === 'partie') return trouve(r);
  if (r.etat !== 'file') return;
  const n = Math.max(1, Math.min(8, r.joueurs | 0));
  R.attente = r.attente || 0; R.tAttente = performance.now();
  $('rechercheN').textContent = `${n} / 8`; socles(n);
}
function trouve(r) {
  const rap = R.rappels, normale = R.mode === 'normale'; arreter();
  if (normale) r = { ...r, normale: true }; // (26/12 : partie normale : aucun suivi au serveur)
  else ecrire(CLE_MATCH, { match: r.match, t: Date.now() });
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
  clearInterval(R.minuteur); clearInterval(R.horloge); clearTimeout(aRefaire); fermerTrouvee(); oublierTrouvee(); $('annulerRechercheNon')?.click(); rendreSon();
  if (!R.bloque) rendreOnglet();
  R = null;
}
export async function annulerRecherche() {
  if (!R) { montrer(false); return; } // écran resté ouvert sur un message (partie commencée sans moi)
  const bloque = R.bloque, rap = R.rappels, quitter = !bloque && appelRecherche('quitter'); arreter(); montrer(false);
  if (quitter) quitter.catch(() => {}); // le serveur nous oublie aussi tout seul après 30 s sans battement
  rap.ferme?.();
}

// Au démarrage du jeu : une partie classée trouvée récemment est peut-être encore en cours (page rechargée, fermée, coupure)
export async function partieEnCours() {
  if (!classeEnLigne() || !connecte()) return null;
  const m = lire(CLE_MATCH); if (!m || Date.now() - m.t > 50 * 60000) { ecrire(CLE_MATCH, null); return null; }
  try { const r = await appelServeur('classe_battre'); if (r.etat === 'partie' && !dejaJouee(r)) return r; if (r.etat === 'aucun' && r.dernier) signalerResultat(r.dernier); } catch { return null; } // 27/12 : résultat arrivé page fermée
  ecrire(CLE_MATCH, null); return null;
}
export const oublierMatch = () => ecrire(CLE_MATCH, null);

export function initClasse() {
  $('rechercheAnnuler')?.addEventListener('click', annulerRecherche); $('barreAnnuler')?.addEventListener('click', annulerRecherche);
  addEventListener('tc2-paiement', () => { if (R) annulerRecherche(); }); // départ vers la page de paiement : on quitte la recherche avant
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && R && !R.bloque) appel('battre'); });
  addEventListener('pagehide', () => { if (R && !R.bloque) { appelRecherche('quitter').catch(() => {}); rendreOnglet(); } });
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
let M = null; // match en cours : { r, places, pmDe, envoi, fin, minuteur, resultat, rappels, normale }
export const matchClasse = () => (M?.normale ? null : M);
export const suiviEnCours = () => !!(M || R); // 26/12 (actualisation du jeu) : recherche ouverte, ou match encore suivi (résultat de la Classée pas encore reçu)
export const matchNormale = () => (M?.normale ? M : null); // 26/12 : partie normale trouvée par la recherche (aucun suivi au serveur)
const codeSalon = (code, normale) => (normale ? 'N' : 'C') + String(code).slice(0, 15).toUpperCase(); // code du relais tiré du code secret du match

export function jouerMatch(r, { profil, rappels }) {
  if (M?.r.match === r.match) return;
  finirSuivi(); fermerSalon();
  M = { r, envoi: null, complet: false, fin: false, resultat: null, rappels, essai: 0, debut: Date.now(), normale: !!r.normale };
  if (!M.normale) ecrire(CLE_MATCH, { match: r.match, t: Date.now() });
  // Les 8 places : bots du serveur (pseudo tiré avec la graine) ou joueurs (absents/partis : bot qui garde leur pseudo)
  const pointsBots = r.points_bots ?? 0; // force des bots fixée par le serveur au départ (moyenne des vrais joueurs) : la même chez tous
  M.places = r.joueurs.map(j => ({ place: j.place, bot: !!j.bot, pseudo: j.pseudo, parti: !!j.parti, points: M.normale ? null : j.points ?? pointsBots })); // (normale : bots ordinaires)
  M.ordre = r.joueurs.filter(j => !j.bot && !j.parti).map(j => j.place).sort((a, b) => a - b);
  M.profil = { ...profil, pseudo: (M.normale ? r.joueurs.find(j => j.place === r.moi)?.pseudo : joueurConnecte()?.pseudo) || profil.pseudo, placeMatch: r.moi, ...(avecChoix() ? { cb: 1 } : {}) }; // pseudo que le serveur connaît
  if (!M.normale) M.minuteur = setInterval(battreMatch, BATTEMENT_PARTIE);
  montrer(true); socles(1); $('rechercheN').parentElement.classList.add('cache'); $('rechercheAnnuler').classList.add('cache');
  etat(r.numero ? 'Connexion à l\'arène…' : 'Partie trouvée ! Connexion à l\'arène…'); $('rechercheTemps').textContent = '…';
  essayerHote(0);
  if (!globalThis.__SANS_RETARD_30_12) { const m = M; let n = 0; const t = setInterval(() => { // 30/12 : jamais bloqué sans fin sur la connexion (secondes comptées, page figée exclue)
    if (M !== m || SALON.lance) return clearInterval(t);
    if (SALON.choix) return; // 31/12 : on choisit son build : personne n'est bloqué
    if (++n >= 75) { clearInterval(t); horsMatch('Impossible de rejoindre les autres joueurs. Relance une recherche.', !globalThis.__SANS_RETOUR_PARTIE); }
  }, 1000); }
}
// « Il manque encore 1 joueur » : ne compte que de vrais joueurs attendus (jamais les places de l'ordinateur présentées comme des joueurs connectés)
function connectes(m) {
  const la = new Set(SALON.joueurs.map(j => j.profil?.placeMatch)), manque = m.ordre.filter(p => p !== m.r.moi && !la.has(p)).length;
  etat(manque ? `Il manque encore ${manque} joueur${manque > 1 ? 's' : ''}` : 'Tout le monde est là !');
}
// 31/12 (Louis) : tout le monde est là : le choix du build, puis la partie (avant : départ immédiat). Hôte remplacé pendant le choix : le temps qui restait
function partir(m) { if (avecChoix()) commencerChoix(m.finChoix ? Math.max(8000, Math.min(DUREE_CHOIX, m.finChoix - performance.now())) : DUREE_CHOIX); else lancerPartie(); }
export function choisirMonBuild(profil, ok) {
  const m = M; if (!m || SALON.lance) return;
  m.profil = { ...m.profil, ...profil, pseudo: m.profil.pseudo, placeMatch: m.profil.placeMatch }; m.valide = ok; choisirBuild(m.profil, ok);
}
function rappelsMatch() {
  const base = M.rappels, m = M;
  return { ...base,
    erreur: t => { if (M !== m) return; if (/déjà commencé/.test(t)) return horsMatch('La partie a commencé sans toi.', !globalThis.__SANS_RETOUR_PARTIE); essayerHote(m.essai + 1); },
    salon: () => { if (M === m && !SALON.lance && !globalThis.__SANS_RETARD_30_12) connectes(m);
      if (M === m && SALON.hote && !SALON.lance && sortDeGel()) { m.prudent = performance.now() + 2500; setTimeout(() => { if (M === m) rappelsMatch().salon(); }, 2600); return; } // 30/12 : figé : quelqu'un a peut-être ouvert le salon à ma place
      if (M === m && SALON.hote && !SALON.lance && SALON.joueurs.length >= m.attendus && !(m.prudent > performance.now())) partir(m); },
    choix: c => {
      if (M !== m || SALON.lance) return; m.finChoix = c.fin;
      if (m.choixDit !== c) { m.choixDit = c; montrer(false); if (m.valide != null) choisirBuild(m.profil, m.valide); } // salon rouvert par un autre hôte : il apprend ce que j'avais déjà choisi
      base.choix?.(c);
    },
    entre: () => { if (M === m) noterPlaces(); }, // 30/12 : un joueur en retard a pris sa place
    cede: place => { if (M !== m) return; trace('un autre salon est ouvert : je le rejoins', place); const i = m.ordre.indexOf(place); essayerHote(i >= 0 && place !== m.r.moi ? i : 0, true); },
    demarrer: () => { if (M !== m) return; montrer(false); $('rechercheN').parentElement.classList.remove('cache'); $('rechercheAnnuler').classList.remove('cache'); noterPlaces(); base.demarrer?.(); },
    classement: joueurs => { if (M === m) recevoirPlaces(joueurs); },
    hoteParti: raison => { trace('hôte parti / salon fermé', raison || ''); if (M !== m) return; if (raison === 'coupure') m.coupure = true; if (SALON.spectateur || m.fin) { if (m.envoi && !m.complet) sortirMatch(); return; } base.hoteParti?.(); },
  };
}
async function essayerHote(i, inviter = false) {
  const m = M; try { await ouvrirSalon(i, inviter); }
  catch (e) { // aucun relais : on réessaie (la limite de 75 s arrête)
    if (globalThis.__SANS_RETARD_30_12) throw e; trace('relais', e.message);
    if (M === m && m) { fermerSalon(); setTimeout(() => { if (M === m && !SALON.lance) essayerHote(i, inviter); }, 2000); }
  }
}
async function ouvrirSalon(i, inviter) { // inviter : rejoindre même si c'était à moi d'accueillir
  const m = M; if (!m) return;
  m.essai = i;
  const cand = m.ordre[i];
  const rep = i === 0 && !globalThis.__SANS_RETOUR_PARTIE ? repriseSauvee() : null; // 26/12 : page rechargée : je rentre d'abord dans MA partie (même hôte ou non)
  if (rep && rep.code === codeSalon(m.r.code, m.normale)) return rejoindreSalon(rep.code, m.profil, rappelsMatch(), { code: rep.code, places: m.places, graine: m.r.match, normale: m.normale, numero: m.r.numero });
  if (!inviter && (cand == null || cand === m.r.moi)) { // à moi d'accueillir (personne avant moi n'a répondu)
    m.attendus = globalThis.__SANS_RETARD_30_12 ? m.ordre.length - i : m.ordre.length; // 30/12 : même l'hôte prévu, s'il arrive encore
    await creerSalon(m.profil, rappelsMatch(), { code: codeSalon(m.r.code, m.normale), places: m.places, graine: m.r.match, normale: m.normale, numero: m.r.numero }); // (normale : pas d'écoute après élimination)
    if (globalThis.__SANS_RETARD_30_12) setTimeout(() => { if (M === m && SALON.hote && !SALON.lance) partir(m); }, ATTENTE_JOUEURS);
    else { let n = 0; const net = SALON.net, t = setInterval(() => { // 30/12 : par secondes comptées : une page figée ne consomme pas l'attente
      if (M !== m || SALON.net !== net || SALON.lance) return clearInterval(t);
      if (++n >= (m.finChoix ? 4 /* 31/12 : hôte perdu pendant le choix : tous l'ont vu en même temps */ : i ? 13 : ATTENTE_JOUEURS / 1000) /* à la place d'un autre : 12 s sont déjà passées */ && !(m.prudent > performance.now())) { clearInterval(t); partir(m); }
    }, 1000); }
    rappelsMatch().salon();
  } else await rejoindreSalon(codeSalon(m.r.code, m.normale), m.profil, rappelsMatch(), { code: codeSalon(m.r.code, m.normale), places: m.places, graine: m.r.match, normale: m.normale, numero: m.r.numero });
}
// Place dans le match (1 à 8) de chaque toupie de la partie
function noterPlaces() { M.pmDe = new Map((partie.joueurs || []).map(j => [j.id, j === partie.moi ? M.r.moi : j.pm])); }
function recevoirPlaces(joueurs) {
  if (M.normale) return; // 26/12 : partie normale : rien à rendre au serveur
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
  const m = M; if (!m || m.normale) return;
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
  M.resultat = d; signalerResultat(d); afficherResultat();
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
export function finMaPartie() { if (M && !M.normale) { M.fin = true; dernierResultat = null; boitesAMontrer = []; afficherResultat(); battreMatch(); } }
// Je ne complèterai plus mon envoi (plus d'écoute) : « sorti » pour le serveur, qui garde ma place et ne m'attend plus
const trace = (...a) => { if (globalThis.__CLASSE_TRACES) console.info('[classe]', ...a); }; // essais (outils/classe-partie-auto.mjs)
function sortirMatch() { const m = M; trace('sortir ?', !!m, m?.sorti, !!m?.envoi, m?.complet); if (!m || m.sorti || !m.envoi || m.complet) return; m.sorti = true; appelServeur('classe_quitter').catch(() => { m.sorti = false; }); }
// Retour à l'accueil après ma partie : si je n'écoute pas la fin en arrière-plan (hôte qui cède, salon fermé), je sors
export function apresRetour(q) { if (M?.normale) { M = null; return; } if (M?.fin && q !== 'spectateur') sortirMatch(); } // (26/12 : normale : rien à suivre)
// Quitter AVANT la fin (Abandonner) : le serveur me compte parti (dernières places)
export function quitterMatch() {
  const m = M; if (m?.normale) { M = null; return; } // 26/12 : normale : on part, rien au serveur
  if (!m || m.fin) return;
  if (m.coupure && !globalThis.__SANS_RETOUR_PARTIE) { trace('coupure : pas de classe_quitter'); clearInterval(m.minuteur); M = null; return; } // 26/12 : une coupure n'est pas un départ
  appelServeur('classe_quitter', DEPART_LISTE && m.vus ? { p_places: m.vus } : undefined).catch(() => {});
  clearInterval(m.minuteur); oublierMatch(); M = null;
}
// « Si tu quittes maintenant, tu finis 3e (+20 points) » : place donnée par le serveur (null : inconnue ou ma partie est finie)
export function siJePars() { const m = M; return DEPART_LISTE && m && !m.fin ? m.siJePars ?? null : null; }
export async function majDepart() { await battreMatch(); return siJePars(); }
// coupure (26/12) : refus « déjà commencé » après une page rechargée (application changée sur Android…) : ce n'est pas un départ,
// pas de classe_quitter, et la partie reste notée pour y revenir
function horsMatch(texte, coupure = false) {
  const m = M; if (!m) return;
  trace('hors du match', texte, coupure ? '(coupure : pas de classe_quitter)' : '');
  clearInterval(m.minuteur); if (!m.normale && !coupure) oublierMatch(); M = null; fermerSalon();
  if (m.finChoix) { m.rappels.finChoix?.(); montrer(true); } // 31/12 : le message est sur l'écran de recherche
  etat(texte); $('rechercheTemps').textContent = '—';
  $('rechercheAnnuler').classList.remove('cache'); $('rechercheN').parentElement.classList.remove('cache');
  if (!m.normale && !coupure) appelServeur('classe_quitter').catch(() => {});
}
