// Parties privées multijoueurs (2 à 8 joueurs, avec ou sans bots) — docs/ROOM-MULTI.md
// L'HÔTE du salon est le maître de la partie : il tient les vies, les éliminations, les bots (achats simulés comme en solo)
// et les paires de duels de chaque étape. Les manches contre les cafards et la boutique se jouent chez chacun.
// Duels : contre un bot (ou un fantôme), joué chez le joueur ; entre deux humains, le code du défi à 2 (match.js,
// partie.ami) : le joueur au plus petit identifiant calcule la physique. Bot contre bot : simulé par l'hôte.
// Règle de Louis : jamais personne sans adversaire → nombre impair au départ = 1 bot ajouté d'office ; en cours de
// partie, un nombre impair de survivants = un FANTÔME (copie du dernier éliminé) qui ne perd pas de vies.
import { pvDepart } from './stats.js';
import { ouvrirReseau, nouveauCode } from './enligne.js';
import { surFond } from './horlogeFond.js';
import { partie, nouvellePartie, commencerManche, decoupe, typeManche, messageAmi, afficherAttente, conclureDuelMulti, messageMelee, degatsPV, resteSimule } from './match.js';
import { creerBot, jouerLancerBot, finMancheBot, duelSimule } from './bots.js';
import { PARTIE } from './config.js';
import { NOMS_BOTS } from './data/boutique.js';
import { BOTS_VISIBLES, pseudosAdversaires, nomRecu, nomsDistincts } from './data/pseudos.js';
import { BUREAUX } from './data/bureaux.js';

export const MAX_JOUEURS = 8;
export const ecoute = { emote: null }; // 17/12 soir : émoticônes reçues (src/emotes.js)
// hoteId (16/12) : l'identifiant de l'hôte du moment ('h' au départ ; un autre joueur après une migration d'hôte)
const S = { net: null, id: null, hote: false, hoteId: 'h', code: '', joueurs: [], bots: true, mode: 'duels' /* 'duels' | 'melee' */, rappels: {}, vus: {}, lance: false, minuteur: null, M: null };
export const salon = S;
// MIGRATION D'HÔTE (16/12, Louis : « quand un joueur perd et quitte, la partie doit continuer pour les autres ») :
// l'hôte diffuse une ARCHIVE de la partie (vies, bots, étape, appariements…) à chaque étape ; s'il part (bouton, onglet
// fermé, plus de nouvelles), le joueur EN VIE au plus petit identifiant devient l'hôte et reprend depuis l'archive.
// false = ancien comportement (l'hôte éliminé arbitre en arrière-plan ; s'il ferme, tout le monde est éjecté).
export const MIGRATION_HOTE = true;
// 16/12 (test téléphone + PC par le vrai relais) : l'hôte silencieux est remplacé après 20 s hors des duels (avant : 45 s partout ;
// la passation envoyée à la fermeture de la page ne traverse pas toujours le relais). Un hôte seulement figé (téléphone en veille)
// qui revient apprend qu'il a été remplacé grâce à la GÉNÉRATION d'hôte (S.gen, +1 à chaque migration) et redevient invité.
const DELAI_HOTE_MUET = 20000;
// 16/12 : salon d'attente : un joueur dont la connexion au relais a sauté (retiré du salon) y rentre tout seul
export const RETOUR_SALON = true;
// 26/12 (Louis : l'ami a changé d'application 16 s et s'est retrouvé hors de la partie) : une coupure ne sort plus de la partie.
// Après un gel de la page (application changée, téléphone en veille), on laisse quelques secondes aux messages en retard avant
// de juger quelqu'un muet ; un hôte muet sans remplaçant = « Connexion perdue, on te reconnecte… » (90 s) au lieu d'une sortie.
// globalThis.__SANS_RETOUR_PARTIE = true : ancien comportement (essais).
const avecRetour = () => !globalThis.__SANS_RETOUR_PARTIE;
// 27/12 : page rechargée et personne ne répond (j'étais le seul humain) : je reprends ma partie seul, en hôte, avec les bots.
// globalThis.__SANS_REPRISE_SEULE = true : ancien comportement (« La partie est terminée (plus personne ne répond) »).
const avecRepriseSeule = () => !globalThis.__SANS_REPRISE_SEULE;
const GRACE_REVEIL = 8000, DELAI_COUPURE = 90000;
function reveil() { const now = performance.now(), gele = S.tic && now - S.tic > 6000; S.tic = now; if (gele) S.grace = now + GRACE_REVEIL; return avecRetour() && now < (S.grace || 0); }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sauverReprise(); if (avecRetour() && document.visibilityState === 'visible' && S.net) { S.grace = performance.now() + GRACE_REVEIL; envoyer(S.hote ? 'tous' : S.hoteId, S.hote ? { type: 'ping', hote: 1, gen: S.gen || 0 } : { type: 'ping' }); } });
// 26/12 (retour en partie, point 2) : copie locale de la partie, prise ENTRE deux manches (boutique : gains déjà comptés, manche
// suivante pas commencée). Page rechargée ou fermée : on rentre dans le salon avec le MÊME identifiant ; l'hôte rend la toupie
// (bloc « joueur cru parti ») et renvoie les vies et l'étape ; on reprend à la boutique, ou à l'étape en cours si on en a raté.
const CLE_REPRISE = 'tc2-reprise', cleReprise = () => CLE_REPRISE + (globalThis.__CLE_REPRISE || ''), DUREE_REPRISE = 50 * 60000; // __CLE_REPRISE : essais (deux joueurs dans un même navigateur)
const HORS_COPIE = new Set(['mesToupies', 'sesToupies', 'adversaire', 'prochainAdversaire', 'ami', 'multi', 'melee', 'entrainement', 'horloge', 'monLancer', 'sonLancer', 'joueurs', 'moi']);
function sauverReprise(force = false) {
  if (!avecRetour() || !S.lance || !S.net || S.spectateur || !partie.multi || !partie.moi || partie.moi.elimine) return;
  if (partie.phase === 'fin') { oublierReprise(); return; } // partie finie : un rechargement ensuite (actualisation) n'est pas une coupure
  if (!force && partie.mancheAffichee !== partie.manche - 1) return;
  try {
    const p = {}; for (const [k, v] of Object.entries(partie)) if (!HORS_COPIE.has(k) && typeof v !== 'function') p[k] = v;
    const mu = partie.multi;
    localStorage.setItem(cleReprise(), JSON.stringify({ t: Date.now(), code: S.code, id: S.id, classe: S.classe, mode: S.mode, scenario: S.scenario ?? null,
      partie: p, moi: partie.joueurs.indexOf(partie.moi), joueurs: partie.joueurs, multi: { e: mu.e || 0, conclu: mu.conclu ?? null, synchro: mu.synchro },
      gen: S.gen || 0, humains: S.joueurs, M: S.hote ? archiver().M : S.archive?.M || null })); // (27/12 : gen, humains, M : reprise seul, en hôte)
  } catch (e) { console.warn('reprise : copie impossible', e); }
}
export function repriseSauvee() {
  try { const r = JSON.parse(localStorage.getItem(cleReprise()) || 'null'); if (r && Date.now() - r.t < DUREE_REPRISE) return r; } catch { /* abîmée */ }
  oublierReprise(); return null;
}
export function oublierReprise() { try { localStorage.removeItem(cleReprise()); } catch { /* rien */ } }
// Chez l'hôte : un joueur de la partie revient (même identifiant) : vies, éliminations et étape où on en est
function envoyerReprise(id) {
  const M = S.M || {};
  triple(id, { type: 'reprise', gen: S.gen || 0, fait: M.paires ? (M.round || 0) - 1 : (M.round || 0), humains: S.joueurs,
    joueurs: partie.joueurs.map(j => ({ id: j.id, vies: j.vies, elimine: j.elimine, place: j.place, bot: j.bot, aug: j.aug })) });
}
// Chez celui qui revient : la partie est reconstruite depuis sa copie, puis remise à l'heure de l'hôte
function reprendre(de, d, hote = false) {
  const R = S.reprise; S.reprise = null; if (!R) return;
  Object.assign(S, { hoteId: de, gen: d.gen || 0, accueilli: true, joueurs: d.humains || [], mode: R.mode || 'duels', scenario: R.scenario, lance: true });
  S.vus[de] = performance.now();
  const moi = R.joueurs[R.moi];
  nouvellePartie(moi.equipe, { pseudo: moi.nom, nivPieces: moi.nivPieces, terrain: moi.terrain, bureau: moi.bureau, skins: moi.skins || {}, scenario: R.scenario });
  Object.assign(partie, R.partie);
  partie.joueurs = R.joueurs.map(j => ({ ...j, equipe: Object.freeze({ ...j.equipe }), nivPieces: Object.freeze({ ...(j.nivPieces || {}) }) }));
  partie.moi = partie.joueurs[R.moi]; partie.moi.id = S.id;
  for (const c of d.joueurs || []) {
    const j = partie.joueurs.find(x => x.id === c.id); if (!j) continue;
    Object.assign(j, { vies: c.vies, elimine: c.elimine, place: c.place, bot: j === partie.moi ? false : c.bot });
    if (c.aug && (j !== partie.moi || (c.aug.ids?.length || 0) > (j.aug?.ids?.length || 0))) j.aug = c.aug; // (augmentes pris par le bot qui me remplaçait)
  }
  partie.mode = 'ami';
  partie.multi = { id: S.id, hote: false, go: false, pret: envoyerPret, pretCafards, finDuel, melee: S.mode === 'melee', synchro: R.multi.synchro ?? -1, e: R.multi.e, conclu: R.multi.conclu, sauver: () => sauverReprise() };
  if (hote) reprendreEnHote(R);
  partie.numero = S.classe?.numero ?? null; S.rappels.demarrer?.();
  if (S.classe) S.rappels.classement?.(d.joueurs || []); // classé : places déjà connues
  if (partie.moi.elimine) { oublierReprise(); return S.rappels.reprise?.({ elimine: true }); }
  let saute = false;
  if ((d.fait || 0) > (partie.multi.e || 0)) { // des duels se sont joués sans moi : je reprends au début de l'étape suivante
    let m = partie.manche; while (decoupe(m).etape <= d.fait) { if (typeManche(m) === 'cafards') partie.lancerCafards++; m++; }
    Object.assign(partie, { manche: m, mancheAffichee: null, dernierBilan: null });
    partie.multi.e = partie.multi.conclu = d.fait; saute = true;
  }
  const b = !saute && partie.mancheAffichee === partie.manche - 1 ? partie.dernierBilan : null;
  S.rappels.reprise?.({ bilan: b });
  if (!b) setTimeout(() => commencerManche(), 600);
}
// 27/12 (chef de projet : seul humain avec des bots, page rechargée : personne ne répond, la partie était perdue) : je reprends
// ma partie depuis ma copie, comme HÔTE, avec les bots. Comme une migration : génération +1 (un autre hôte encore là : le plus
// fort garde la main, plusFort), les autres humains de la copie sont attendus (battement : partis au bout de 25 s sans nouvelles).
function reprendreSeul() {
  const R = S.reprise, ids = new Set((R.humains || []).map(h => h.id));
  reprendre(S.id, { gen: R.gen || 0, fait: R.multi.e || 0, humains: R.humains?.length ? R.humains : [{ id: S.id, profil: S.profil }],
    joueurs: R.joueurs.map(j => ({ id: j.id, vies: j.vies, elimine: j.elimine, place: j.place, bot: j.bot && !ids.has(j.id), aug: j.aug })) }, true);
}
function reprendreEnHote(R) {
  const M0 = R.M || {}, now = performance.now();
  Object.assign(S, { hote: true, hoteId: S.id, gen: (R.gen || 0) + 1, partis: {} });
  if (!S.joueurs.some(h => h.id === S.id)) S.joueurs.push({ id: S.id, profil: S.profil });
  for (const h of S.joueurs) S.vus[h.id] = now;
  for (const j of partie.joueurs) if (j.id !== S.id && !j.bot) j.distant = true;
  partie.multi.hote = true;
  S.M = { round: M0.round ?? (R.multi.e || 0), lancers: M0.lancers || 0, manche: M0.manche || 0, prets: {}, paires: null, resolus: null,
    derniers: M0.derniers || {}, rencontres: M0.rencontres || {}, dernierElimine: M0.dernierElimine || null, minuteurDuels: null, deg: M0.deg };
  clearInterval(S.minuteur); S.minuteur = setInterval(battementHote, 2000);
  triple('tous', { type: 'nouvel-hote', gen: S.gen });
  diffuserArchive();
}
const plusFort = (genA, idA, genB, idB) => genA > genB || (genA === genB && idA < idB); // entre deux hôtes : le plus récent, sinon le plus petit id
import { melanger } from './outils.js';
import { argentDuel, infliger, sauverPhenix, prendreAugmente, choisirAugmenteBot, offresAugmente, rangAugmente } from './augmentes.js'; // 15/12 : augmentes
import { tirerScenario } from './data/augmentes.js';
import { compterJoueur } from './compteur.js'; // 26/12 : compteur anonyme (partie multijoueur)
const idAuHasard = () => Math.random().toString(36).slice(2, 8);
const envoyer = (a, d) => { try { S.net?.envoyer(a, d); } catch { /* coupé */ } };
const triple = (a, d) => { envoyer(a, d); setTimeout(() => envoyer(a, d), 400); setTimeout(() => envoyer(a, d), 1200); }; // le relais peut perdre un message
// Message de contrôle vers l'hôte (prêt, résultat…) : on garde le dernier, pour le renvoyer au nouvel hôte après une migration
const versHote = d => { S.dernier = d; triple(S.hoteId, d); };

// ---------------------------------------------------------------- Salon
// Composition au lancement : avec l'option bots, on complète jusqu'à 8 ; sinon, 1 bot seulement si le nombre est impair
export function compo() {
  const h = S.joueurs.length;
  if (S.mode === 'melee') return { humains: h, bots: S.bots ? MAX_JOUEURS - h : 0, force: false }; // Mêlée (8/12) : bots au choix, jusqu'à 8 dans l'arène
  const b = S.bots ? MAX_JOUEURS - h : h % 2;
  return { humains: h, bots: b, force: !S.bots && b > 0 };
}
function diffuserSalon() { envoyer('tous', { type: 'salon', joueurs: S.joueurs, bots: S.bots, mode: S.mode, code: S.code }); S.rappels.salon?.(); }
export function choisirMode(m) { if (!S.hote || S.lance) return; S.mode = m === 'melee' ? 'melee' : 'duels'; diffuserSalon(); }

// 24/12 : partie classée (src/classe.js) : classe = { code, places : [{ place, pseudo, points, bot }] (les 8 places du match), graine }
// 30/12 : JOUEUR EN RETARD dans une partie trouvée (téléphone lent, page figée au départ). Avant : l'hôte partait sans lui au bout de 20 s et
// l'ordinateur jouait à sa place ; lui restait bloqué sur « Connexion à l'arène… ». Maintenant il prend sa place, tant que la partie a moins
// de 45 s et qu'aucun duel n'a eu lieu. globalThis.__SANS_RETARD_30_12 = true : ancien comportement.
const avecRetard = () => !globalThis.__SANS_RETARD_30_12;
const RETARD_MAX = 45000;
export const sortDeGel = () => avecRetard() && S.tic && performance.now() - S.tic > 5000; // l'hôte se réveille (battement toutes les 2 s) : les messages lus maintenant sont vieux
// Chez l'hôte : vrai si le joueur a reçu le départ
function entrerEnRetard(id, profil) {
  if (S.joueurs.some(h => h.id === id) && S.liste?.some(j => j.id === id)) { envoyer(id, { type: 'depart', liste: S.liste, mode: S.mode, scenario: S.scenario }); return true; } // demande répétée, lue après le départ
  const i = S.classe && S.M && !S.M.round && !S.M.paires && S.liste && performance.now() - S.tDepart < RETARD_MAX ? S.liste.findIndex(j => j.bot && j.pm === profil?.placeMatch && !S.classe.places.find(p => p.place === j.pm)?.bot) : -1;
  if (i < 0) return false;
  const p = { ...profil, pseudo: nomRecu(profil.pseudo) }, j = { ...p, id, nom: S.liste[i].nom, pm: S.liste[i].pm };
  S.liste[i] = j; S.joueurs.push({ id, profil: p });
  prendrePlace(j); triple('tous', { type: 'entre', j });
  envoyer(id, { type: 'depart', liste: S.liste, mode: S.mode, scenario: S.scenario });
  diffuserArchive(); return true;
}
// Chez tous : l'ordinateur qui tenait la place laisse la main (même objet : l'affichage et l'adversaire annoncé suivent)
function prendrePlace(d) {
  const j = partie.joueurs?.find(x => x.pm === d.pm && x.bot); if (!j || d.id === S.id) return;
  for (const c of ['habilete', 'style', 'focus', 'argent']) delete j[c];
  Object.assign(j, joueurDistant(d));
  if (!S.joueurs.some(h => h.id === d.id)) S.joueurs.push({ id: d.id, profil: d });
  S.rappels.entre?.(j.nom);
}
// Un autre salon est ouvert sous mon identifiant (l'hôte prévu est arrivé après qu'on l'a remplacé) : un seul reste
function doubleHote(d) {
  if (!avecRetard() || !S.classe || !S.hote || S.id !== 'h' || !['ping', 'salon'].includes(d?.type)) return;
  const moi = S.profilHote?.placeMatch ?? 9, lui = d.pl ?? (d.type === 'salon' ? d.joueurs?.find(j => j.id === 'h')?.profil?.placeMatch : 9) ?? 9;
  if (!S.lance && (d.l || lui < moi)) { // je cède, sans « fermer » : mes invités parlent déjà au même identifiant, l'autre les accueille
    const r = S.rappels; clearInterval(S.minuteur); S.net?.fermer(); S.net = null; r.cede?.(lui); return;
  }
  if (d.type === 'salon' || (!d.l && S.lance)) envoyer('tous', battement()); // il doit savoir que je suis là
}
const battement = () => MIGRATION_HOTE ? { type: 'ping', hote: 1, gen: S.gen || 0, ...(avecRetard() ? { v: 1 } : {}), ...(S.classe && S.id === 'h' ? { l: S.lance ? 1 : 0, pl: S.profilHote?.placeMatch } : {}) } : { type: 'ping' };

export async function creerSalon(profil, rappels, classe = null) {
  fermerSalon();
  Object.assign(S, { classe, spectateur: false, id: 'h', hote: true, hoteId: 'h', code: classe?.code || nouveauCode(), joueurs: [{ id: 'h', profil }], profilHote: profil, liste: null, rappels, vus: {}, lance: false, bots: true, mode: 'duels', archive: null, dernier: null, partisVus: {}, gen: 0 });
  S.net = await ouvrirReseau(S.code, S.id, { message: recevoir, double: doubleHote, bascule: () => envoyer('tous', S.hote ? battement() : { type: 'ping' }), statut: rappels.statut });
  rappels.code?.(S.code); S.tic = performance.now(); S.grace = 0;
  S.minuteur = setInterval(battementHote, 2000);
  diffuserSalon();
}
export async function rejoindreSalon(code, profil, rappels, classe = null) {
  fermerSalon();
  const rep = avecRetour() ? repriseSauvee() : null, reprise = rep && rep.code === code.trim().toUpperCase() ? rep : null; // 26/12 : je reviens dans ma partie
  Object.assign(S, { reprise, classe, spectateur: false, id: reprise ? reprise.id : idAuHasard(), hote: false, code: code.trim().toUpperCase(), joueurs: [], liste: null, rappels, vus: { h: performance.now() }, lance: false, accueilli: false, hoteId: 'h', archive: null, dernier: null, partisVus: {}, gen: 0, profil });
  S.net = await ouvrirReseau(S.code, S.id, { message: recevoir, bascule: () => envoyer('tous', S.hote ? battement() : { type: 'ping' }), statut: rappels.statut });
  if (avecRetard()) { S.tic = performance.now(); S.grace = 0; } // 30/12 : figé avant le premier battement : c'est moi qui dormais, pas l'hôte qui est muet
  const debut = performance.now(), net = S.net; let coups = 0, t0 = debut;
  const frapper = () => {
    if (S.accueilli || !S.net || (avecRetard() && S.net !== net)) return;
    if (avecRetard()) t0 = performance.now() - 1500 * coups++; // 30/12 : page figée : on compte les essais faits, pas le temps du gel (les réponses attendent encore d'être lues)
    if (performance.now() - t0 > (classe ? 12000 : 15000) && S.reprise) { if (avecRepriseSeule()) return reprendreSeul(); oublierReprise(); S.reprise = null; fermerSalon(); rappels.erreur?.('La partie est terminée (plus personne ne répond).'); return; } // (classé : classe.js essaie ensuite le salon normal ; 27/12 : je reprends seul, en hôte)
    if (performance.now() - t0 > (classe ? 12000 : 15000)) { rappels.erreur?.('Aucun salon avec ce code (vérifie le code, et que ton ami est toujours dans son salon).'); fermerSalon(); return; }
    if (S.reprise) envoyer('tous', { type: 'entrer', profil, reprise: 1 }); else envoyer('h', { type: 'entrer', profil }); setTimeout(frapper, 1500); // (l'hôte a pu changer : à tous)
  };
  S.frapper = () => { coups = 0; frapper(); };
  frapper();
  S.minuteur = setInterval(battementInvite, 2000);
}
export function fermerSalon() {
  if (S.net) { envoyer(S.hote ? 'tous' : (S.hoteId || 'h'), { type: S.hote ? 'fermer' : 'quitter' }); const n = S.net; setTimeout(() => { try { n.fermer(); } catch { /* rien */ } }, 300); }
  clearInterval(S.minuteur); finirChoix(); S.monChoix = null; S.net = null; S.lance = false; S.M = null;
  if (partie.multi) partie.multi = null;
}
export function choisirBots(oui) { if (!S.hote) return; S.bots = !!oui; diffuserSalon(); }

// Battements de cœur : l'hôte voit qui est parti (12 s sans nouvelles) ; les invités voient si l'hôte est parti
function battementHote() {
  sauverReprise();
  envoyer('tous', battement());
  if (reveil()) return; // 26/12 : je sors d'un gel : les autres n'ont pas pu me joindre, je ne juge pas tout de suite
  const now = performance.now();
  // Délai avant de déclarer un joueur parti : 25 s (45 s pendant les duels, où le relais est très chargé)
  const delai = S.M?.paires ? 45000 : 25000;
  for (const j of [...S.joueurs]) if (j.id !== S.id && now - (S.vus[j.id] || now) > delai) joueurParti(j.id); // (avant : j.id !== 'h')
}
// 30/12 : bloqué sur « En attente des autres joueurs… » : l'ordre de l'hôte s'est perdu (envoyé 3 fois en 1,2 s, une coupure de relais dure plus). On
// redit où on en est toutes les 4 s ; l'hôte répond. Seulement à un hôte qui sait le lire (v) : chez un ancien, cela repousserait son délai de 40 s.
function redemander() {
  if (!avecRetard() || !S.hoteNeuf || !S.lance || !S.dernier || S.spectateur || partie.phase !== 'attente') { S.tAttente = 0; return; }
  const t = performance.now(); if (S.attendu !== S.dernier || !S.tAttente) { S.attendu = S.dernier; S.tAttente = t; return; }
  if (t - S.tAttente > 3500) { S.tAttente = t; envoyer(S.hoteId, S.dernier); }
}
// 31/12 : page cachée depuis longtemps : ses minuteurs passent à 1 par minute, les autres me croiraient parti ; l'horloge d'arrière-plan prend le relais
surFond(n => { if (S.net && S.minuteur && n - (S.tic || 0) > 2500) (S.hote ? battementHote : battementInvite)(); });
function battementInvite() {
  sauverReprise(); redemander();
  envoyer(S.hoteId, { type: 'ping' });
  const enDuel = partie.type === 'duel' && ['attente', 'presentation', 'jeu'].includes(partie.phase); // relais très chargé : on garde 45 s
  const delai = MIGRATION_HOTE && S.lance && partie.multi && !enDuel ? DELAI_HOTE_MUET : 45000;
  if (reveil()) return; // 26/12 : je sors d'un gel
  const muet = performance.now() - (S.vus[S.hoteId] || 0);
  if (S.choix && !S.lance && muet > HOTE_MUET_CHOIX) { const r = S.rappels; fermerSalon(); return r.erreur?.('L\'hôte a fermé le salon.'); } // 31/12 : la place suivante accueille
  if (S.accueilli && muet > delai) {
    if (MIGRATION_HOTE && S.lance && partie.multi && migrer(S.hoteId)) return; // l'hôte ne répond plus : un autre joueur prend le relais
    // 26/12 : en partie, on reste et on réessaie (c'est peut-être MA connexion qui a sauté) ; abandon au bout de 90 s de silence
    if (avecRetour() && S.lance && partie.multi && muet < DELAI_COUPURE) { S.coupure = 1; S.rappels.coupure?.(true); return; }
    const r = S.rappels, coupure = S.lance && avecRetour(); fermerSalon(); r.hoteParti?.(coupure ? 'coupure' : undefined);
  }
}
function joueurParti(id) {
  const parti = S.joueurs.find(j => j.id === id);
  if (parti && S.lance) (S.partis ||= {})[id] = parti; // s'il revient (simple coupure), il reprend sa place
  S.joueurs = S.joueurs.filter(j => j.id !== id);
  if (!S.lance) { diffuserSalon(); return; }
  // En partie : il est remplacé par un bot qui garde son build et ses vies
  const j = partie.joueurs?.find(x => x.id === id);
  if (MIGRATION_HOTE && j && !j.bot && j.elimine) { j.bot = true; diffuserArchive(); return; } // un éliminé qui ferme : rien à remplacer, la partie continue sans bruit
  if (j && !j.bot) {
    const b = creerBot(j.nom);
    Object.assign(j, { bot: true, distant: false, habilete: b.habilete, style: b.style, focus: b.focus, argent: 10 });
    envoyer('tous', { type: 'parti', id, nom: j.nom });
    S.rappels.parti?.(j.nom);
    if (MIGRATION_HOTE) { forfait(id); resoudreBotsContreBots(); diffuserArchive(); }
    verifierPrets();
  }
}

// ---------------------------------------------------------------- Messages
function recevoir(de, d) {
  S.vus[de] = performance.now();
  if (S.reprise && !S.lance && !S.hote) { if (d.type === 'reprise') reprendre(de, d); return; } // 26/12 : je reviens : rien d'autre avant l'état de la partie
  if (d.type === 'ping' && d.hote && de === S.hoteId) { S.hoteNeuf = !!d.v; if (avecRetard() && d.l && !S.lance && !S.hote && S.accueilli && !S.reprise && S.profil) envoyer(de, { type: 'entrer', profil: S.profil }); } // 30/12 : la partie est partie et je n'ai pas reçu le départ
  if (S.coupure && de === S.hoteId) { S.coupure = 0; S.rappels.coupure?.(false); } // 26/12 : l'hôte répond de nouveau
  if (S.spectateur) { // 24/12 : classé, éliminé qui écoute la fin : seulement le classement, le nouvel hôte et la fermeture
    if (d.type === 'nouvel-hote') S.hoteId = de;
    else if (d.type === 'classement' && de === S.hoteId) recevoirClassement(d);
    else if (d.type === 'fermer' && de === S.hoteId) { const rp = S.rappels; fermerSalon(); rp.hoteParti?.(); }
    return;
  }
  if (d.type === 'emote') { ecoute.emote?.(de, d.e); return; } // 17/12 soir : émoticône d'un joueur
  // Migration d'hôte : archive de la partie, passation, annonce du nouvel hôte
  if (MIGRATION_HOTE && S.lance) {
    if (d.type === 'archive') { if (de === S.hoteId && !S.hote) S.archive = d; return; }
    if (d.type === 'cede') { if (d.archive && !S.hote) S.archive = d.archive; return passation(de, d.a); }
    if (d.type === 'nouvel-hote') return accueillirHote(de, d.gen || 0);
    if (d.type === 'ping' && d.hote) return pingHote(de, d.gen || 0);
    if (d.type === 'fermer' && de === S.hoteId && !S.hote && partie.multi) { if (migrer(de)) return; }
    // Restes de l'ancien hôte (envoi triple) : ignorés
    if (!S.hote && de !== S.hoteId && ['duels', 'classement', 'melee', 'pcgo', 'prets', 'fermer'].includes(d.type)) return;
  }
  // Synchro des lancers contre les cafards (2/12, Louis) : personne ne relance tant que tout le monde n'a pas fini sa boutique
  if (d.type === 'pc') { if (S.hote) recevoirPretCafards(de, d.k); return; }
  if (d.type === 'pcgo') { allerCafards(d.k); return; }
  // Un joueur cru parti donne signe de vie : il reprend la main sur sa toupie (le bot qui le remplaçait s'efface)
  if (S.hote && S.lance && S.partis?.[de]) {
    S.joueurs.push(S.partis[de]); delete S.partis[de];
    const j = partie.joueurs?.find(x => x.id === de);
    if (j && j.bot && !j.elimine) { j.bot = false; j.distant = true; envoyer('tous', { type: 'revenu', id: de, nom: j.nom }); S.rappels.revenu?.(j.nom); }
    // 16/12 : il a pu rater le classement pendant sa coupure (il resterait bloqué sur « les autres duels se terminent ») : on le lui renvoie
    if (MIGRATION_HOTE && S.M?.dernierClassement && !d.reprise) triple(de, S.M.dernierClassement); // (retour après rechargement : l'état part avec « reprise »)
  }
  if (S.hote) {
    if (d.type === 'entrer') {
      if (S.lance && avecRetour() && d.reprise && de !== S.id && partie.joueurs?.some(j => j.id === de)) return envoyerReprise(de); // 26/12 : il revient dans sa partie
      if (S.lance && avecRetard() && !d.reprise && de !== S.id && entrerEnRetard(de, d.profil)) return;
      if (S.lance) return d.reprise ? undefined : envoyer(de, { type: 'refus', raison: 'La partie a déjà commencé.' });
      const deja = S.joueurs.find(j => j.id === de);
      if (!deja && S.joueurs.length >= MAX_JOUEURS) return envoyer(de, { type: 'refus', raison: 'Le salon est complet (8 joueurs).' });
      const profil = d.profil && typeof d.profil === 'object' ? { ...d.profil, pseudo: nomRecu(d.profil.pseudo) } : { pseudo: 'Joueur' }; // 25/12 : nom non fiable, 20 caractères
      if (avecRetard() && S.classe && !deja) S.joueurs = S.joueurs.filter(j => j.id === S.id || j.profil?.placeMatch !== profil.placeMatch);
      if (deja) deja.profil = profil; else S.joueurs.push({ id: de, profil });
      envoyer(de, { type: 'salon', joueurs: S.joueurs, bots: S.bots, mode: S.mode, code: S.code });
      return diffuserSalon();
    }
    if (d.type === 'choisi') return recevoirChoisi(de, d); // 31/12
    if (d.type === 'quitter') return joueurParti(de);
    // Ping d'un inconnu dans le salon d'attente (retiré après une coupure) : on lui renvoie le salon, il y rentrera tout seul
    if (RETOUR_SALON && d.type === 'ping' && !S.lance && !S.joueurs.some(j => j.id === de)) return envoyer(de, { type: 'salon', joueurs: S.joueurs, bots: S.bots, mode: S.mode, code: S.code });
    if (avecRetard() && S.classe && S.lance && d.type === 'ping' && !S.joueurs.some(j => j.id === de) && !partie.joueurs?.some(j => j.id === de)) return envoyer(de, { type: 'salon', joueurs: S.joueurs, bots: S.bots, mode: S.mode, code: S.code }); // 30/12 : en retard : il demandera à entrer
    if (d.type === 'pret') return recevoirPret(de, d);
    if (avecRetard() && d.type === 'resultat' && S.M?.dernierClassement && S.M.dernierClassement.e >= d.e) return envoyer(de, S.M.dernierClassement); // il a raté le classement
    if (d.type === 'resultat') return d.e === S.M?.round && recevoirResultat(de, d.adv, d.gagne, d.reste);
    if (d.type === 'm-resultat') return recevoirMeleeResultat(d);
  } else {
    if (d.type === 'salon') {
      if (avecRetard() && S.lance) return;
      if (avecRetard() && !S.accueilli && !d.joueurs.some(j => j.id === S.id)) return; // 30/12 : annonce faite avant qu'il ait lu ma demande : je continue de frapper
      if (RETOUR_SALON && S.accueilli && !S.lance && S.profil && !d.joueurs.some(j => j.id === S.id)) envoyer(S.hoteId, { type: 'entrer', profil: S.profil }); // on m'a retiré : je rentre
      S.accueilli = true; S.joueurs = d.joueurs; S.bots = d.bots; S.mode = d.mode || 'duels'; return S.rappels.salon?.(); }
    if (d.type === 'choix') return void (de === S.hoteId && recevoirChoix(d)); // 31/12
    if (d.type === 'melee') return recevoirMelee(d);
    if (d.type === 'refus' && S.lance && avecRetard()) return; // 30/12 : réponse à une vieille demande : je suis déjà dans la partie
    if (d.type === 'entre') return void (de === S.hoteId && S.lance && avecRetard() && prendrePlace(d.j));
    if (d.type === 'refus') { const r = S.rappels; fermerSalon(); return r.erreur?.(d.raison); }
    if (d.type === 'fermer') { const r = S.rappels; fermerSalon(); return S.lance ? r.hoteParti?.() : r.erreur?.('L\'hôte a fermé le salon.'); }
    if (d.type === 'depart') { S.mode = d.mode || S.mode; return demarrer(d.liste, d.scenario); }
    if (d.type === 'duels') return recevoirDuels(d);
    if (d.type === 'classement') return recevoirClassement(d);
    if (d.type === 'prets') return afficherAttente(`⏳ En attente des autres joueurs (${d.n}/${d.total} prêts)…`);
    if (d.type === 'revenu') { delete S.partisVus?.[d.id]; const j = partie.joueurs?.find(x => x.id === d.id); if (j) { j.bot = false; j.distant = true; } return S.rappels.revenu?.(d.nom); }
    if (d.type === 'parti' && d.id === S.id && avecRetour()) return envoyer(S.hoteId, { type: 'ping' }); // 26/12 : on m'a cru parti (gel) : je suis là, l'hôte me rend ma toupie
    if (d.type === 'parti') { (S.partisVus ||= {})[d.id] = true; S.rappels.parti?.(d.nom); if (MIGRATION_HOTE) adversaireParti(d.id); else if (partie.ami?.joueur?.id === d.id && partie.phase === 'jeu') finDuel(true); return; }
  }
  if (d.type === 'm-lancer' || d.type === 'm-etat' || d.type === 'm-fin' || d.type === 'm-pouce') return messageMelee(de, d); // Mêlée (26/12 : + Coup de pouce)
  // Duel entre deux humains : les messages du code « défi à 2 » (lancer, état, chocs, fin)
  if (partie.ami && partie.ami.joueur?.id === de) messageAmi(d);
}

// ---------------------------------------------------------------- Choix du build (31/12, Louis)
// Tout le monde est dans le salon d'une partie trouvée : 20 s pour choisir son build, le même compte à rebours chez tous (celui de l'hôte, redit
// chaque seconde). Tous validés : départ tout de suite ; temps écoulé : chacun part avec le build équipé. L'équipement n'est figé qu'au départ (demarrer).
// Un joueur en ancienne version (profil sans « cb ») ne peut rien choisir : il ne fait attendre personne. Ancien fonctionnement : globalThis.__SANS_CHOIX_BUILD_31_12 = true
export const avecChoix = () => !globalThis.__SANS_CHOIX_BUILD_31_12;
export const DUREE_CHOIX = 20000;
const HOTE_MUET_CHOIX = 12000, FIN_CHOIX = 300; // un hôte muet pendant le choix est remplacé vite ; FIN_CHOIX : le dernier build touché a le temps d'arriver
export function commencerChoix(reste = DUREE_CHOIX) {
  if (!S.hote || S.lance || S.choix || !S.classe) return;
  const t = performance.now(), auto = {};
  for (const p of S.classe.places) auto[p.place] = t + 2500 + Math.random() ** 1.3 * 11000; // places sans joueur qui choisit : validées à des moments différents
  S.choix = { fin: t + reste, n: 0, total: S.classe.places.length, tic: t, dit: 0, auto, oui: {}, k: {}, minuteur: setInterval(tourChoix, 250) };
  tourChoix();
}
function tourChoix() {
  const C = S.choix, t = performance.now(); if (!C?.auto || S.lance) return;
  if (sortDeGelChoix(C, t)) { C.prudent = t + 2500; C.fin = Math.max(C.fin, t + 6000); } // l'hôte était figé : quelqu'un a peut-être pris sa place, les autres ont le temps de revenir
  C.tic = t;
  const la = new Map(S.joueurs.map(j => [j.profil?.placeMatch, j])), seules = []; let n = 0, attend = 0;
  for (const p of S.classe.places) {
    const j = la.get(p.place);
    if (j && (j.id === S.id || j.profil?.cb)) { if (C.oui[j.id]) n++; else attend++; } else if (t >= C.auto[p.place]) n++; else seules.push(p.place);
  }
  if (!attend && !C.presse) { C.presse = true; for (const p of seules) C.auto[p] = Math.min(C.auto[p], t + 300 + Math.random() * 2500); } // tous les joueurs ont validé : on n'attend plus longtemps
  const change = n !== C.n; C.n = n;
  if (change || t - C.dit > 1000) { C.dit = t; envoyer('tous', { type: 'choix', n, total: C.total, reste: Math.max(0, Math.round(C.fin - t)), k: C.k }); }
  S.rappels.choix?.(C);
  if (S.choix === C && !(C.prudent > t) && (n >= C.total || t >= C.fin + FIN_CHOIX)) lancerPartie();
}
const sortDeGelChoix = (C, t) => avecRetard() && t - C.tic > 5000;
surFond(n => { if (S.choix?.auto && n - S.choix.tic > 240) tourChoix(); });
function finirChoix() { clearInterval(S.choix?.minuteur); S.choix = null; }
// Mon build (à chaque changement) et si je l'ai validé
let numeroChoix = 0;
export function choisirBuild(profil, ok) {
  if (S.lance || !S.net) return;
  if (S.hote) { const j = S.joueurs.find(x => x.id === S.id); if (j) j.profil = profil; S.profilHote = profil; if (S.choix) { S.choix.oui[S.id] = !!ok; tourChoix(); } return; }
  S.profil = profil; S.monChoix = { type: 'choisi', k: ++numeroChoix, ok: ok ? 1 : 0, profil }; envoyer(S.hoteId, S.monChoix);
}
function recevoirChoisi(de, d) { // chez l'hôte
  const C = S.choix, j = S.joueurs.find(x => x.id === de);
  if (!C || S.lance || !j || !(d.k > (C.k[de] || 0))) return;
  C.k[de] = d.k; C.oui[de] = !!d.ok;
  if (d.profil && typeof d.profil === 'object') j.profil = { ...d.profil, pseudo: j.profil.pseudo, placeMatch: j.profil.placeMatch }; // nom et place : ceux de son entrée
  tourChoix();
}
function recevoirChoix(d) { // chez l'invité
  if (S.lance || !S.accueilli || !avecChoix()) return;
  const fin = performance.now() + (+d.reste || 0), C = S.choix ||= { fin };
  if (Math.abs(fin - C.fin) > 500) C.fin = fin;
  C.n = +d.n || 0; C.total = +d.total || 8;
  if (S.monChoix && d.k?.[S.id] !== S.monChoix.k) envoyer(S.hoteId, S.monChoix); // pas encore arrivé chez l'hôte
  S.rappels.choix?.(C);
}

// ---------------------------------------------------------------- Départ
export function lancerPartie() {
  if (!S.hote || S.lance || S.joueurs.length < (S.classe ? 1 : 2)) return;
  if (S.classe) return lancerClasse();
  const { bots } = compo();
  // 24/12 : pseudos inventés, jamais celui d'un joueur présent ; l'hôte les envoie à tous avec la liste (même nom partout)
  const noms = BOTS_VISIBLES ? melanger(NOMS_BOTS.filter(n => !S.joueurs.some(j => j.profil.pseudo === n)))
    : pseudosAdversaires(bots, { exclus: S.joueurs.map(j => j.profil?.pseudo) });
  const liste = S.joueurs.map(j => ({ id: j.id, ...j.profil, nom: j.profil.pseudo || 'Joueur' }));
  for (let k = 0; k < bots; k++) {
    const b = creerBot(noms[k] || (BOTS_VISIBLES ? 'Bot ' : 'Pivot') + (k + 1));
    liste.push({ ...b, id: 'b' + k, bureau: BUREAUX[Math.floor(Math.random() * BUREAUX.length)].id, skins: [] });
  }
  distinguer(liste);
  const scenario = tirerScenario().lettre; // augmentes : l'hôte tire les raretés, les mêmes pour tous
  triple('tous', { type: 'depart', liste, mode: S.mode, scenario });
  demarrer(liste, scenario);
}
// 28/12 : noms identiques distingués par l'hôte, avant l'envoi de la liste : les mêmes noms chez tout le monde
function distinguer(liste) { const n = nomsDistincts(liste.map(j => j.nom)); liste.forEach((j, k) => { j.nom = n[k]; }); }
// 24/12 : partie classée : la liste suit les 8 places du match (champ pm) ; un joueur du match absent du salon et les places sans
// joueur sont tenus par des bots (creerBot(nom, points de rang)) ; pseudos des places sans joueur tirés avec la graine du match
// (identifiant) : la même liste chez tout le monde, même après une migration d'hôte
function lancerClasse() {
  const C = S.classe, presents = new Map(S.joueurs.map(j => [j.profil?.placeMatch, j]));
  const libres = C.places.filter(p => p.bot).length;
  const noms = pseudosAdversaires(libres, { exclus: C.places.map(p => p.pseudo), graine: C.graine });
  let k = 0;
  const liste = C.places.map(p => {
    const h = presents.get(p.place);
    if (h) return { id: h.id, ...h.profil, nom: (!globalThis.__SANS_AMIS_28_12 && p.pseudo) || h.profil.pseudo || 'Joueur', pm: p.place }; // 28/12 : le nom vérifié par le serveur, pas celui annoncé par le joueur
    const b = creerBot(p.bot ? noms[k++] : (p.pseudo || 'Joueur'), p.points ?? null);
    return { ...b, id: 'b' + p.place, pm: p.place, bureau: BUREAUX[Math.floor(Math.random() * BUREAUX.length)].id, skins: [] };
  });
  distinguer(liste);
  const scenario = tirerScenario().lettre;
  triple('tous', { type: 'depart', liste, mode: 'duels', scenario });
  demarrer(liste, scenario);
}
const joueurDistant = j => ({
  ...j, bot: !!j.bot, distant: !j.bot, vies: pvDepart(PARTIE.pv, j.equipe, j.nivPieces || {}), pvMax: pvDepart(PARTIE.pv, j.equipe, j.nivPieces || {}), niveaux: {}, achats: {}, elimine: false, place: 0,
  equipe: Object.freeze({ ...j.equipe }), nivPieces: Object.freeze({ ...(j.nivPieces || {}) }),
});
function demarrer(liste, scenario = null) {
  if (S.lance) return;
  const moi = liste.find(j => j.id === S.id);
  if (!moi && avecRetard()) { if (S.accueilli) { S.accueilli = false; S.frapper?.(); } return; } // 30/12 : parti sans moi : je demande ma place
  finirChoix(); S.lance = true; S.scenario = scenario; S.accueilli = true; S.liste = liste; S.tDepart = performance.now();
  if (!globalThis.__SANS_COMPTEUR_26_12) compterJoueur();
  nouvellePartie(moi.equipe, { pseudo: moi.nom, nivPieces: moi.nivPieces, terrain: moi.terrain, bureau: moi.bureau, skins: moi.skins || {}, scenario });
  partie.moi.id = S.id;
  partie.joueurs = liste.map(j => j.id === S.id ? partie.moi : joueurDistant(j));
  partie.mode = 'ami';
  partie.multi = { id: S.id, hote: S.hote, go: false, pret: envoyerPret, pretCafards, finDuel, melee: S.mode === 'melee', synchro: -1, sauver: () => sauverReprise() };
  if (S.hote) S.M = { round: 0, lancers: 0, manche: 0, prets: {}, paires: null, resolus: null, derniers: {}, dernierElimine: null, minuteurDuels: null };
  diffuserArchive(); // migration d'hôte : une première copie de l'état, dès le départ
  sauverReprise(true); // 26/12 : copie locale (retour après une page rechargée)
  partie.numero = S.classe?.numero ?? null; S.rappels.demarrer?.();
  setTimeout(() => commencerManche(), 600);
}

// ---------------------------------------------------------------- Avant chaque duel : tout le monde doit être prêt
function pretCafards(k) {
  S.dernier = { type: 'pc', k }; if (S.hote) recevoirPretCafards(S.id, k); else versHote({ type: 'pc', k }); // (avant : triple('h', …))
}
function recevoirPretCafards(id, k) {
  const M = S.M; if (!M) return;
  // 16/12 : manche déjà partie (un joueur revient d'une coupure, ou renvoi après migration) : on lui redonne le départ
  if (MIGRATION_HOTE && M.pcFait != null && k <= M.pcFait) { if (id === S.id) allerCafards(k); else envoyer(id, { type: 'pcgo', k }); return; } // (son « pc » arrive 3 fois : 3 réponses)
  (M.pc ||= {})[k] ||= {}; const redit = avecRetard() && M.pc[k][id]; M.pc[k][id] = true;
  const attendus = humainsVivants(), n = attendus.filter(j => M.pc[k][j.id]).length;
  envoyer('tous', { type: 'prets', n, total: attendus.length });
  const go = () => { if (M.pcFait === k) return; M.pcFait = k; clearTimeout(M.pcMinuteur); triple('tous', { type: 'pcgo', k }); allerCafards(k); };
  if (n >= attendus.length) return go();
  if (redit && M.pcMinuteur) return; // (redemandé : le délai court déjà)
  clearTimeout(M.pcMinuteur); M.pcMinuteur = setTimeout(go, 40000); // filet : un joueur qui ne répond plus ne bloque pas les autres plus de 40 s
}
function allerCafards(k) {
  if (!partie.multi || partie.multi.synchro >= k) return;
  partie.multi.synchro = k;
  if (partie.phase === 'attente' && partie.manche === k) commencerManche();
}
function envoyerPret() {
  const d = { type: 'pret', niveaux: partie.moi.niveaux, aug: partie.moi.aug, r: (partie.multi.e || 0) + 1 }; // r : le duel attendu (les doublons d'un tour passé sont ignorés)
  S.dernier = d; if (S.hote) recevoirPret(S.id, d); else versHote(d); // (avant : recevoirPret('h', d) / triple('h', d))
}
const humainsVivants = () => partie.joueurs.filter(j => !j.bot && !j.elimine);
function recevoirPret(id, d) {
  // 16/12 : un « prêt » en retard (joueur revenu d'une coupure, qui a raté une étape) est accepté : il jouera le prochain duel
  if (avecRetard() && id !== S.id && S.M && d.r && d.r <= S.M.round) { // 30/12 : il attend un duel déjà lancé, ou déjà fini : il a raté l'ordre
    if (S.M.paires) { if (d.r === S.M.round && S.M.msgDuels?.e === d.r) envoyer(id, S.M.msgDuels); return; }
    if (S.M.dernierClassement?.e >= d.r) { envoyer(id, S.M.dernierClassement); return; }
  }
  const M = S.M; if (!M || M.paires || (d.r && (MIGRATION_HOTE ? d.r > M.round + 1 : d.r !== M.round + 1))) return;
  const j = partie.joueurs.find(x => x.id === id);
  if (j && id !== S.id) { j.niveaux = d.niveaux || {}; if (d.aug) j.aug = d.aug; }
  M.prets[id] = true;
  verifierPrets();
}
function verifierPrets() {
  const M = S.M; if (!M || M.paires) return;
  const attendus = humainsVivants(), n = attendus.filter(j => M.prets[j.id]).length;
  envoyer('tous', { type: 'prets', n, total: attendus.length });
  if (partie.multi && !partie.moi.elimine) afficherAttente(`⏳ En attente des autres joueurs (${n}/${attendus.length} prêts)…`);
  if (n >= attendus.length) lancerDuels();
}

// L'hôte forme les paires de l'étape ; les bots ont joué leurs lancers entre-temps (comme en solo)
function lancerDuels() {
  const M = S.M;
  M.round++; M.prets = {};
  const e = M.round, lancers = e >= PARTIE.etapeCourte ? 2 : 3;
  const vivants = partie.joueurs.filter(j => !j.elimine);
  for (const b of vivants.filter(j => j.bot)) for (let r = 0; r < lancers; r++) { M.lancers++; jouerLancerBot(b, M.lancers, e); finMancheBot(b, ++M.manche, e); }
  { const k = rangAugmente(e), sc = partie.scenarioAug; // augmentes des bots (l'hôte les fait choisir), même rareté que les joueurs
    if (k >= 0 && sc) for (const b of vivants.filter(j => j.bot && (j.aug?.ids.length || 0) <= k)) b.argent = (b.argent || 0) + prendreAugmente(b, choisirAugmenteBot(b, offresAugmente(b, sc.suite[k]))); }
  if (S.mode === 'melee') return lancerMelee(vivants, e);
  // Paires (2/12, Louis) : les joueurs EN VIE s'affrontent en priorité, et ceux qui se sont le MOINS rencontrés passent d'abord
  // (comme un tournoi « toutes rondes » : tout le monde finit par rencontrer tout le monde). On garde le meilleur de 60 tirages.
  M.rencontres ||= {};
  const vus = (a, b) => M.rencontres[a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id] || 0;
  const cout = o => { let c = 0; for (let i = 0; i + 1 < o.length; i += 2) c += vus(o[i], o[i + 1]) * 10 + (M.derniers[o[i].id] === o[i + 1].id ? 5 : 0); return c; };
  let ordre = melanger([...vivants]), meilleur = cout(ordre);
  for (let essai = 0; essai < 60 && meilleur > 0; essai++) { const o = melanger([...vivants]), c = cout(o); if (c < meilleur) { ordre = o; meilleur = c; } }
  if (ordre.length % 2) { // nombre impair : un fantôme (le dernier éliminé), sinon un bot
    const f = M.dernierElimine ? { ...M.dernierElimine, nom: M.dernierElimine.nom + ' 👻' } : creerBot('Fantôme');
    ordre.push(Object.assign(f, { id: 'fantome', bot: true, fantome: true, elimine: false, vies: PARTIE.pv, bureau: f.bureau || 'bois' }));
  }
  M.paires = []; M.resolus = {}; M.fantome = ordre.find(j => j.fantome) || null;
  const deg = PARTIE.degatsDuel(e), infos = {};
  for (let i = 0; i < ordre.length; i += 2) {
    const a = ordre[i], b = ordre[i + 1], cle = a.id + '|' + b.id;
    M.paires.push([a, b]); M.derniers[a.id] = b.id; M.derniers[b.id] = a.id;
    { const k = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; M.rencontres[k] = (M.rencontres[k] || 0) + 1; }
    for (const j of [a, b]) infos[j.id] = { nom: j.nom, bot: !!j.bot, fantome: !!j.fantome, equipe: j.equipe, nivPieces: j.nivPieces, niveaux: j.niveaux,
      bureau: j.bureau, skins: j.skins, animPV: j.animPV, terrain: j.terrain, habilete: j.habilete, style: j.style, vies: j.vies };
    if (a.bot && b.bot) { const g = duelSimule(a, b); appliquer(a, b, g === a ? true : false, degatsPV(resteSimule(), e)); M.resolus[cle] = true; }
  }
  M.deg = deg;
  const msg = { type: 'duels', e, paires: M.paires.map(([a, b]) => [a.id, b.id]), infos };
  M.msgDuels = msg; triple('tous', msg);
  recevoirDuels(msg);
  clearTimeout(M.minuteurDuels);
  M.minuteurDuels = setTimeout(() => { // filet de sécurité : un duel sans verdict après 70 s est simulé
    for (const [a, b] of M.paires) { const cle = a.id + '|' + b.id; if (!M.resolus[cle]) { M.resolus[cle] = true; appliquer(a, b, duelSimule(a, b) === a, degatsPV(resteSimule(), M.round)); } }
    finirRound();
  }, 70000);
  diffuserArchive(); // AVANT les verdicts : le nouvel hôte rejoue les résultats que les joueurs lui renvoient
  if (Object.keys(M.resolus).length === M.paires.length) finirRound();
}
// Vies : le perdant perd « deg » (égalité : les deux) ; un fantôme ne perd jamais rien
function appliquer(a, b, gagneA, deg) { // 15/12 : augmentes des deux joueurs (Tout ou rien, Bouée, Sursis, Vampire)
  if (gagneA !== false && !b.fantome) infliger(gagneA === true && !a.fantome ? a : null, b, deg);
  if (gagneA !== true && !a.fantome) infliger(gagneA === false && !b.fantome ? b : null, a, deg);
  for (const [j, gg] of [[a, gagneA], [b, gagneA == null ? null : !gagneA]]) if (j.bot && !j.fantome) j.argent = (j.argent || 0) + argentDuel(j, gg); // les humains comptent le leur
}

// Chaque joueur reçoit les paires et joue SON duel
function recevoirDuels(m) {
  if (!partie.multi || partie.moi.elimine || m.e <= (partie.multi.e || 0)) return; // doublon (envoi triple) ou tour passé
  const p = m.paires.find(x => x.includes(S.id));
  if (!p) return;
  const autreId = p[0] === S.id ? p[1] : p[0], info = m.infos[autreId];
  for (const [id, inf] of Object.entries(m.infos)) { const j = partie.joueurs.find(x => x.id === id); if (j && id !== S.id) Object.assign(j, { niveaux: inf.niveaux || {}, vies: inf.vies }); }
  let adv = partie.joueurs.find(x => x.id === autreId);
  if (!adv) adv = { ...info, id: autreId, elimine: false, achats: {}, place: 0 }; // fantôme : pas dans le classement
  partie.multi.adv = adv; partie.multi.e = m.e; partie.multi.viesAvant = partie.moi.vies;
  if (info.bot) { partie.ami = null; partie.prochainAdversaire = adv; }
  else partie.ami = { hote: S.id < autreId, envoyer: d => envoyer(autreId, d), joueur: adv, dernierEnvoi: 0, fantomes: new Map(), etat: null, moiPret: false, luiPret: false, go: true, multi: true };
  partie.multi.go = true;
  commencerManche();
}

// Fin de MON duel (gagne vu de moi ; null = égalité) : on l'annonce à l'hôte, puis on attend le classement
function finDuel(gagne) {
  const mu = partie.multi; if (!mu || mu.attente || mu.conclu === mu.e) return;
  const reste = partie.ami ? (partie.ami.hote ? partie.resultat?.reste : partie.ami.reste) : partie.resultat?.reste;
  mu.attente = { gagne, adversaire: mu.adv?.nom, contacts: partie.contacts, duree: partie.chrono, degats: degatsPV(gagne == null ? null : reste, mu.e || 1) };
  partie.phase = 'attente';
  afficherAttente('⏳ Les autres duels se terminent…');
  const d = { type: 'resultat', adv: mu.adv?.id, gagne, e: mu.e, reste: gagne == null ? null : reste || 0 };
  S.dernier = d; if (S.hote) recevoirResultat(S.id, d.adv, gagne, d.reste); else versHote(d); // (avant : triple('h', d))
}
function recevoirResultat(de, advId, gagne, reste = 0) {
  const M = S.M; if (!M?.paires) return;
  const paire = M.paires.find(([a, b]) => (a.id === de && b.id === advId) || (b.id === de && a.id === advId));
  if (!paire) return;
  const cle = paire[0].id + '|' + paire[1].id;
  if (M.resolus[cle]) return; // l'autre joueur l'a déjà annoncé
  M.resolus[cle] = true;
  const gagneA = gagne == null ? null : paire[0].id === de ? gagne : !gagne;
  appliquer(paire[0], paire[1], gagneA, degatsPV(gagne == null ? null : reste, M.round));
  if (Object.keys(M.resolus).length === M.paires.length) finirRound();
}
// Toutes les paires ont un verdict : éliminations, places, achats des bots, puis classement envoyé à tous
function finirRound() {
  const M = S.M; if (!M?.paires) return;
  clearTimeout(M.minuteurDuels);
  M.paires = null;
  const vivants = partie.joueurs.filter(j => !j.elimine);
  for (const j of vivants) if (j.vies <= 0) sauverPhenix(j); // augmente Phénix
  const tombes = vivants.filter(j => j.vies <= 0), place = vivants.length - tombes.length + 1;
  for (const j of tombes) { j.elimine = true; j.place = place; j.vies = 0; M.dernierElimine = { ...j }; }
  for (const b of partie.joueurs.filter(j => j.bot && !j.elimine)) finMancheBot(b, ++M.manche, M.round);
  if (partie.joueurs.filter(j => !j.elimine).length === 1) partie.joueurs.find(j => !j.elimine).place = 1;
  const msg = { type: 'classement', e: M.round, joueurs: partie.joueurs.map(j => ({ id: j.id, vies: j.vies, elimine: j.elimine, place: j.place, bot: j.bot, aug: j.bot ? undefined : j.aug })) };
  triple('tous', msg);
  M.dernierClassement = msg; // pour un joueur qui revient après une coupure
  diffuserArchive();
  recevoirClassement(msg);
}
function recevoirClassement(m) {
  if (S.classe && S.dernierVuClasse !== m.e) { S.dernierVuClasse = m.e; S.rappels.classement?.(m.joueurs); } // 24/12 : places pour le serveur (src/classe.js)
  if (S.spectateur || !partie.multi) return;
  if (partie.multi.dernierClassement === JSON.stringify(m)) return; // doublons (envoi triple)
  partie.multi.dernierClassement = JSON.stringify(m);
  const viesLocales = partie.moi.vies; // (avant ce classement)
  for (const c of m.joueurs) { const j = partie.joueurs.find(x => x.id === c.id); if (j) Object.assign(j, { vies: c.vies, elimine: c.elimine, place: c.place, bot: c.bot }, c.aug ? { aug: c.aug } : {}); } // aug : Sursis, Bouée… consommés chez l'hôte
  // 16/12 : classement arrivé pendant MON écran VS (adversaire parti : forfait) : on conclut juste après l'écran, sinon sa fin
  // relancerait le duel par-dessus le bilan (et plantait : partie.adversaire déjà vidé)
  if (MIGRATION_HOTE && partie.phase === 'presentation' && m.e === partie.multi.e) {
    const mu = partie.multi; setTimeout(() => { if (partie.multi === mu) { mu.dernierClassement = null; recevoirClassement(m); } }, 500); return;
  }
  let a = partie.multi.attente;
  // Classement arrivé avant la fin de MON duel (l'hôte l'a tranché, ex. après une coupure) : on conclut quand même
  if (!a && m.e === partie.multi.e && partie.type === 'duel' && partie.phase !== 'bilan' && partie.multi.conclu !== m.e) {
    const moi = m.joueurs.find(x => x.id === S.id);
    a = { gagne: moi && moi.vies < partie.multi.viesAvant ? false : true, adversaire: partie.multi.adv?.nom, contacts: partie.contacts, duree: partie.chrono };
  }
  // 16/12 : j'attendais le duel d'une étape jouée sans moi (coupure : simulée avec un bot à ma place) : je passe au bilan de cette étape
  if (!a && MIGRATION_HOTE && m.e > (partie.multi.e || 0) && partie.type === 'duel' && partie.phase === 'attente' && !partie.multi.go && partie.multi.conclu !== m.e) {
    partie.multi.e = m.e; partie.multi.adv = { nom: BOTS_VISIBLES ? '🤖' : '???' }; partie.multi.viesAvant = viesLocales;
    a = { gagne: partie.moi.vies >= viesLocales, adversaire: BOTS_VISIBLES ? '🤖' : '???', contacts: 0, duree: 0 };
  }
  if (!a) return;
  partie.multi.conclu = m.e;
  partie.multi.attente = null; partie.ami = null; partie.multi.go = false; partie.melee = null;
  conclureDuelMulti({ type: 'duel', gagne: a.gagne, adversaire: a.adversaire, degats: a.degats ?? Math.abs((partie.multi.viesAvant ?? partie.moi.vies) - partie.moi.vies), contacts: a.contacts, duree: a.duree });
}

// Quitter la partie en cours. Un invité qui part est remplacé par un bot (chez l'hôte). L'HÔTE qui part alors que
// d'autres joueurs sont encore en vie : sa toupie devient un bot, et le jeu continue d'arbitrer en arrière-plan.
// 16/12 (MIGRATION_HOTE) : l'hôte qui part CÈDE sa place (archive + nom du successeur) au joueur en vie au plus petit
// identifiant, puis se déconnecte pour de bon. Sa toupie, si elle est encore en vie, devient un bot.
export function quitterPartie(volontaire = true) {
  if (volontaire) oublierReprise(); else sauverReprise(); // 26/12 : page fermée ou rechargée : la copie reste pour revenir
  if (!S.net) return;
  if (S.classe && !S.classe.normale && !S.hote && partie.moi?.elimine && S.lance) { S.spectateur = true; partie.multi = null; return 'spectateur'; } // 24/12 : il écoute la fin en arrière-plan (src/classe.js ferme)
  const autres = S.lance && partie.joueurs?.some(j => !j.bot && !j.elimine && j.id !== S.id);
  if (MIGRATION_HOTE && S.hote && autres) return ceder();
  if (S.hote && autres) { // ancien comportement (MIGRATION_HOTE = false)
    const moi = partie.joueurs.find(j => j.id === S.id);
    if (moi && !moi.elimine) { const b = creerBot(moi.nom); Object.assign(moi, { bot: true, habilete: b.habilete, style: b.style, focus: b.focus, argent: 10 }); }
    partie.multi = null;
    verifierPrets();
    return 'hote-actif';
  }
  fermerSalon();
}

// ---------------------------------------------------------------- Migration d'hôte (16/12)
const cloner = o => { try { return o == null ? o : JSON.parse(JSON.stringify(o)); } catch { return null; } };
// Ce que l'hôte garde de SA toupie dans l'archive (partie.moi porte aussi l'état local du jeu, inutile aux autres)
const CHAMPS_MOI = ['id', 'nom', 'pseudo', 'bot', 'vies', 'pvMax', 'niveaux', 'achats', 'aug', 'elimine', 'place', 'equipe', 'nivPieces', 'terrain', 'bureau', 'skins', 'animPV',
  'habilete', 'style', 'focus', 'strategie', 'argent', 'depense', 'interetsTouches', 'resteInterets', 'gainsAug'];
const resumeMoi = j => ({ ...cloner(Object.fromEntries(CHAMPS_MOI.filter(k => k in j).map(k => [k, j[k]]))), distant: !j.bot });
const resume = j => j === partie.moi ? resumeMoi(j) : cloner(j);
function archiver() {
  const M = S.M || {};
  return { type: 'archive', e: M.round || 0, joueurs: partie.joueurs.map(resume), humains: S.joueurs, partis: S.partis || {},
    M: { round: M.round || 0, lancers: M.lancers || 0, manche: M.manche || 0, rencontres: M.rencontres || {}, derniers: M.derniers || {},
      dernierElimine: M.dernierElimine ? (M.dernierElimine.id === S.id ? resumeMoi(M.dernierElimine) : cloner(M.dernierElimine)) : null,
      paires: M.paires && !M.melee ? M.paires.map(([a, b]) => [a.id, b.id]) : null, resolus: M.resolus || {}, fantome: cloner(M.fantome),
      deg: M.deg, melee: !!(M.paires && M.melee), meleeFaite: !!M.meleeFaite, meleeIds: M.meleeIds || null } };
}
// À chaque étape (départ, paires formées, classement, joueur parti) : tout le monde garde une copie de l'état de la partie
function diffuserArchive() { if (MIGRATION_HOTE && S.hote && S.lance && S.M) triple('tous', archiver()); }
// Successeur : le joueur humain EN VIE au plus petit identifiant (le même calcul chez tout le monde)
function successeur(ancien) {
  return (partie.joueurs || []).filter(j => !j.bot && !j.elimine && !j.fantome && j.id && j.id !== ancien && !S.partisVus?.[j.id]).map(j => j.id).sort()[0] || null;
}
function ceder() {
  const moi = partie.joueurs.find(j => j.id === S.id);
  if (moi && !moi.elimine) { const b = creerBot(moi.nom); Object.assign(moi, { bot: true, distant: false, habilete: b.habilete, style: b.style, focus: b.focus, argent: 10 }); }
  else if (moi) moi.bot = true;
  const msg = { type: 'cede', a: successeur(S.id), archive: archiver() }, n = S.net;
  const env = () => { try { n.envoyer('tous', msg); } catch { /* coupé */ } };
  env(); setTimeout(env, 400); setTimeout(env, 1200); setTimeout(() => { try { n.fermer(); } catch { /* rien */ } }, 1800);
  clearInterval(S.minuteur); clearTimeout(S.M?.minuteurDuels); clearTimeout(S.M?.pcMinuteur);
  Object.assign(S, { net: null, lance: false, M: null, hote: false });
  partie.multi = null;
  return 'cede';
}
// Renvoie au nouvel hôte le dernier message de contrôle (prêt, résultat…) : ce que l'ancien hôte a pu ne jamais traiter
function renvoyer() {
  const d = S.dernier; if (!d) return;
  if (!S.hote) return triple(S.hoteId, d);
  if (d.type === 'pc') recevoirPretCafards(S.id, d.k);
  else if (d.type === 'pret') recevoirPret(S.id, d);
  else if (d.type === 'resultat') { if (d.e === S.M?.round) recevoirResultat(S.id, d.adv, d.gagne, d.reste); }
  else if (d.type === 'm-resultat') recevoirMeleeResultat(d);
}
// L'hôte est parti sans rien dire (onglet fermé, plus de nouvelles) : true si la partie continue avec un autre hôte
function migrer(ancien) {
  const succ = successeur(ancien); if (!succ) return false;
  (S.partisVus ||= {})[ancien] = true;
  if (succ === S.id) devenirHote(ancien);
  else { S.hoteId = succ; S.gen = (S.gen || 0) + 1; S.vus[succ] = performance.now(); renvoyer(); annoncerHote(succ); }
  return true;
}
// L'hôte a cédé sa place à « a »
function passation(ancien, a) {
  if (ancien !== S.hoteId || !partie.multi) return; // doublon (envoi triple), ou déjà migré
  (S.partisVus ||= {})[ancien] = true;
  if (!a || !partie.joueurs.some(j => j.id === a && !j.elimine)) a = successeur(ancien);
  if (!a) { const r = S.rappels; fermerSalon(); return r.hoteParti?.(); }
  if (a === S.id) return devenirHote(ancien);
  S.hoteId = a; S.gen = (S.gen || 0) + 1; S.vus[a] = performance.now(); renvoyer(); annoncerHote(a);
}
const annoncerHote = id => S.rappels.nouvelHote?.(partie.joueurs?.find(j => j.id === id)?.nom || 'Un joueur', false); // bandeau « 👑 X arbitre la partie »
// Battement d'un hôte (16/12) : deux hôtes à la fois (l'ancien n'était que figé, ou deux successeurs) → le plus récent garde la main
function pingHote(de, gen) {
  if (de === S.id) return;
  if (S.hote) { if (plusFort(gen, de, S.gen || 0, S.id)) redevenirInvite(de, gen); else envoyer('tous', { type: 'nouvel-hote', gen: S.gen || 0 }); return; }
  if (de === S.hoteId) { if (gen > (S.gen || 0)) S.gen = gen; return; }
  if (plusFort(gen, de, S.gen || 0, S.hoteId)) accueillirHote(de, gen); // un hôte plus récent que le mien (j'ai raté son annonce)
}
// Un joueur annonce qu'il est le nouvel hôte
function accueillirHote(de, gen = 0) {
  if (de === S.id) return;
  if (S.hote) { if (plusFort(gen, de, S.gen || 0, S.id)) redevenirInvite(de, gen); else triple('tous', { type: 'nouvel-hote', gen: S.gen || 0 }); return; } // (avant : de < S.id)
  if (de !== S.hoteId && !plusFort(gen, de, S.gen || 0, S.hoteId)) return; // annonce d'un hôte dépassé
  const nouveau = de !== S.hoteId;
  S.hoteId = de; S.gen = Math.max(S.gen || 0, gen); S.vus[de] = performance.now();
  renvoyer();
  if (nouveau) S.rappels.nouvelHote?.(partie.joueurs?.find(j => j.id === de)?.nom || 'Un joueur', false);
}
function redevenirInvite(hote, gen = S.gen) {
  clearTimeout(S.M?.minuteurDuels); clearTimeout(S.M?.pcMinuteur); clearInterval(S.minuteur);
  Object.assign(S, { hote: false, hoteId: hote, M: null, accueilli: true, gen }); S.vus[hote] = performance.now();
  annoncerHote(hote);
  if (partie.multi) partie.multi.hote = false;
  S.minuteur = setInterval(battementInvite, 2000);
  renvoyer();
}
// Ce joueur devient l'hôte : il reprend l'état de la partie depuis la dernière archive de l'ancien hôte
function devenirHote(ancien) {
  const A = S.archive, M0 = A?.M || {}, now = performance.now();
  S.hote = true; S.hoteId = S.id; S.gen = (S.gen || 0) + 1;
  if (partie.multi) partie.multi.hote = true;
  if (A) for (const a of A.joueurs) {
    if (!a || a.id === S.id) continue;
    const j = partie.joueurs.find(x => x.id === a.id);
    if (j) Object.assign(j, a, { equipe: Object.freeze({ ...a.equipe }), nivPieces: Object.freeze({ ...(a.nivPieces || {}) }) }); else partie.joueurs.push(a);
  }
  for (const j of partie.joueurs) if (j.id !== S.id && !j.bot) j.distant = true;
  if (A?.humains?.length) S.joueurs = A.humains; // (sinon : la liste du salon)
  if (!S.joueurs.some(h => h.id === ancien)) S.joueurs.push({ id: ancien, profil: {} });
  S.partis = A?.partis || {};
  for (const h of S.joueurs) S.vus[h.id] = now;
  const parId = id => partie.joueurs.find(j => j.id === id) || (id === 'fantome' ? M0.fantome : null);
  S.M = { round: M0.round ?? (partie.multi?.e || 0), lancers: M0.lancers || 0, manche: M0.manche || 0, prets: {}, paires: null, resolus: null,
    derniers: M0.derniers || {}, rencontres: M0.rencontres || {}, dernierElimine: M0.dernierElimine || null, minuteurDuels: null, deg: M0.deg };
  const M = S.M;
  if (M0.paires) { M.paires = M0.paires.map(([a, b]) => [parId(a), parId(b)]).filter(([a, b]) => a && b); M.resolus = { ...M0.resolus }; M.fantome = M0.fantome || null; }
  else if (M0.melee && !M0.meleeFaite) { M.paires = [[{ id: 'melee' }, { id: 'melee' }]]; M.resolus = {}; M.melee = true; M.meleeFaite = false; M.meleeIds = M0.meleeIds; }
  clearInterval(S.minuteur); S.minuteur = setInterval(battementHote, 2000);
  triple('tous', { type: 'nouvel-hote', gen: S.gen });
  S.rappels.nouvelHote?.(partie.moi.nom, true);
  joueurParti(ancien); // l'ancien hôte : remplacé par un bot (ou rien s'il était éliminé) ; prévient tout le monde
  adversaireParti(ancien); // mon duel contre l'ancien hôte (deux humains) : il a abandonné, je gagne
  if (M.paires) {
    resoudreBotsContreBots();
    armerFilet();
    if (M.paires && Object.keys(M.resolus).length >= M.paires.length && !M.melee) return finirRound();
  }
  renvoyer();
  diffuserArchive();
}
// Mon adversaire humain est parti : je gagne (finDuel), tout de suite ou dès la fin de l'écran VS (le duel démarrerait sans lui)
function adversaireParti(id) {
  const A = partie.ami; if (!A || A.joueur?.id !== id) return;
  if (partie.phase === 'jeu') return finDuel(true);
  if (partie.phase !== 'presentation') return;
  let k = 0; const t = setInterval(() => { if (partie.ami !== A || ++k > 20) return clearInterval(t); if (partie.phase === 'jeu') { clearInterval(t); finDuel(true); } }, 500);
}
// Paires devenues « bot contre bot » (un joueur parti) : simulées tout de suite par l'hôte
function resoudreBotsContreBots() {
  const M = S.M; if (!M?.paires || M.melee) return;
  for (const [a, b] of M.paires) { const cle = a.id + '|' + b.id; if (!M.resolus[cle] && a.bot && b.bot) { M.resolus[cle] = true; appliquer(a, b, duelSimule(a, b) === a, degatsPV(resteSimule(), M.round)); } }
  if (Object.keys(M.resolus).length >= M.paires.length) finirRound();
}
// Un joueur part en plein duel contre un HUMAIN (défi à 2 : son adversaire ne peut plus jouer, la physique est peut-être
// chez celui qui est parti) : victoire par forfait tout de suite, au lieu d'attendre le filet de 70 s. Le classement qui suit
// conclut le duel chez l'adversaire (recevoirClassement : « classement arrivé avant la fin de MON duel »).
function forfait(id) {
  const M = S.M; if (!M?.paires || M.melee) return;
  for (const [a, b] of M.paires) {
    const cle = a.id + '|' + b.id; if (M.resolus[cle] || (a.id !== id && b.id !== id)) continue;
    const autre = a.id === id ? b : a; if (autre.bot) continue; // contre un bot : resoudreBotsContreBots s'en charge
    M.resolus[cle] = true; appliquer(a, b, autre === a, degatsPV(resteSimule(), M.round));
  }
  if (Object.keys(M.resolus).length >= M.paires.length) finirRound();
}
// Filet de sécurité de l'étape (le même qu'à la formation des paires) : réarmé par le nouvel hôte
function armerFilet() {
  const M = S.M; if (!M?.paires) return;
  clearTimeout(M.minuteurDuels);
  M.minuteurDuels = setTimeout(() => {
    if (M.melee) { const ids = M.meleeIds || partie.joueurs.filter(j => !j.elimine).map(j => j.id); if (!M.meleeFaite) recevoirMeleeResultat({ e: M.round, reste: resteSimule(), perdants: melanger([...ids]).slice(0, Math.floor(ids.length / 2)) }); return; }
    for (const [a, b] of M.paires || []) { const cle = a.id + '|' + b.id; if (!M.resolus[cle]) { M.resolus[cle] = true; appliquer(a, b, duelSimule(a, b) === a, degatsPV(resteSimule(), M.round)); } }
    finirRound();
  }, 70000);
}
// Onglet fermé en pleine partie : l'hôte cède sa place, un invité prévient l'hôte (au lieu d'attendre 25-45 s de silence)
if (typeof window !== 'undefined') window.addEventListener('pagehide', e => { if (MIGRATION_HOTE && S.net && S.lance && !(e.persisted && avecRetour())) quitterPartie(false); }); // (26/12 : page seulement mise de côté : on ne quitte pas)

// ---------------------------------------------------------------- Mêlée : tous les survivants dans la même arène
// L'arbitre (physique) est l'hôte s'il est encore en jeu, sinon le premier survivant humain. Chacun reçoit sa part du bord.
function lancerMelee(vivants, e) {
  const M = S.M;
  const ids = vivants.map(j => j.id).sort((a, b) => (a === 'h' ? -1 : b === 'h' ? 1 : a < b ? -1 : 1));
  const arbitre = ids.find(id => { const j = partie.joueurs.find(x => x.id === id); return j && !j.bot; }) || ids[0];
  M.paires = [[{ id: 'melee' }, { id: 'melee' }]]; M.resolus = {}; M.melee = true; M.meleeFaite = false; M.deg = PARTIE.degatsDuel(e); M.meleeIds = ids;
  const infos = {};
  for (const j of vivants) infos[j.id] = { niveaux: j.niveaux, vies: j.vies };
  const msg = { type: 'melee', e, ids, autorite: arbitre, infos };
  triple('tous', msg);
  recevoirMelee(msg);
  clearTimeout(M.minuteurDuels);
  M.minuteurDuels = setTimeout(() => { // filet de sécurité : sans verdict après 70 s, une moitié tirée au sort perd
    if (!M.meleeFaite) recevoirMeleeResultat({ e: M.round, reste: resteSimule(), perdants: melanger([...ids]).slice(0, Math.floor(ids.length / 2)) });
  }, 70000);
  diffuserArchive();
}
function recevoirMelee(m) {
  if (!partie.multi || partie.moi.elimine || m.e <= (partie.multi.e || 0) || !m.ids.includes(S.id)) return;
  for (const [id, inf] of Object.entries(m.infos)) { const j = partie.joueurs.find(x => x.id === id); if (j && id !== S.id) Object.assign(j, { niveaux: inf.niveaux || {}, vies: inf.vies }); }
  const N = m.ids.length, ia = m.ids.indexOf(m.autorite), angles = m.ids.map((_, k) => (2 * Math.PI * (k - ia)) / N);
  partie.multi.e = m.e; partie.multi.viesAvant = partie.moi.vies; partie.multi.adv = { nom: `Mêlée à ${N}` };
  partie.ami = null;
  partie.melee = { ids: m.ids, N, e: m.e, moiId: S.id, theta: angles[m.ids.indexOf(S.id)], angles, autorite: S.id === m.autorite, autoriteId: m.autorite,
    envoyer: (a, d) => envoyer(a, d), rapporter: d => { const m = { type: 'm-resultat', e: d.e, perdants: d.perdants, reste: d.reste }; S.dernier = m; if (S.hote) recevoirMeleeResultat(d); else versHote(m); } };
  partie.multi.go = true;
  commencerManche();
}
function recevoirMeleeResultat(d) {
  const M = S.M;
  if (!M?.melee || M.meleeFaite || d.e !== M.round) return;
  M.meleeFaite = true;
  const deg = degatsPV(d.reste, M.round); // le % qui reste au vainqueur de la mêlée
  for (const id of d.perdants) { const j = partie.joueurs.find(x => x.id === id); if (j) j.vies -= deg; }
  finirRound();
}
