// Sauvegarde de la progression hors partie : collection de pièces, toupie équipée, boîtes à ouvrir.
// localStorage peut être indisponible (navigation privée…) : le jeu fonctionne quand même, sans mémoire.
import { DEPART, PIECE, nivMaxPiece } from './data/pieces.js';

const KEY = 'toupie-cafard-2-v1';
export const CLE_SAUVEGARDE = KEY; // 23/12 : lue aussi par src/comptes.js (copie locale de la sauvegarde en ligne)
// 23/12 (comptes) : prévenus après chaque sauvegarde (et remise à zéro), pour l'envoi en ligne regroupé
const ecouteurs = [];
export const surSauvegarde = fn => ecouteurs.push(fn);
const prevenir = () => { for (const fn of ecouteurs) try { fn(); } catch { /* rien */ } };
// REMISE À ZÉRO générale (demande de Louis, 28/11) : toute sauvegarde d'une autre « époque » est effacée au chargement →
// chacun retrouve un jeu vierge (ni écrous, ni pièces gagnées, tutoriel à faire). Les réglages d'image et de son sont gardés.
// Pour une nouvelle remise à zéro plus tard : changer cette valeur.
export const EPOQUE = '2026-11-29a'; // 4e remise à zéro (Louis reteste le tutoriel sur téléphone)

function neuf() {
  return {
    collection: Object.fromEntries(Object.values(DEPART).map(id => [id, 1])),
    equipe: { ...DEPART },
    nouveau: [], // 13/12 (Louis) : pièces obtenues pas encore vues dans l'atelier (point rouge)
    boites: 1, // une boîte mystère offerte au premier lancement
    parties: 0,
    victoires: 0,
    meilleure: 0,
    ecrous: 0, // monnaie (achète des boîtes mystère)
    xp: 0,
    niveau: 1,
    rangPoints: 0, // parties classées
    meilleurRang: 0,
    mode: 'normale',
    niveauxPieces: {}, // niveau choisi pour chaque pièce (doublons)
    terrain: 'aucun', // terrain de duel choisi
    terrains: [], // terrains de duel trouvés dans les boîtes mystère
    epoque: EPOQUE,
    boitesSansLegendaire: 0, // compteur de la garantie (légendaire assuré à la 30e boîte)
    skins: {}, // skins gagnés : id de pièce → [familles] (doublon d'une pièce déjà au niveau 5)
    skinsChoisis: {}, // skin porté par pièce (propre à chaque build) : id de pièce → famille
    bureaux: ['bois'], // bureaux gagnés (le bois au départ, les autres dans les boîtes mystère)
    bureau: 'bois',
    builds: null, // 4 emplacements de build (rempli par verifierBuilds)
    buildActif: 0,
  };
}

// 23/12 (Louis, sortie publique : « le mode test et le fait qu'on puisse ajouter des boulons, ça dégage ») : le mode test et le bouton
// « +10 000 🔩 » n'existent plus qu'en local (localhost, 127.0.0.1), pour nos tests ; en ligne, rien ne les rallume.
export const CLE_AVANT_TEST = 'toupie-cafard-2-avant-test';
export const estLocal = () => { try { return ['localhost', '127.0.0.1'].includes(location.hostname); } catch { return false; } };
// En ligne, un joueur resté en mode test retrouve sa vraie sauvegarde (mise de côté par le mode test), puis la clé est effacée.
// Sauvegarde de côté illisible : on n'efface rien. Une sauvegarde d'une ancienne époque est ensuite traitée comme avant (jeu vierge).
function sortirDuModeTest() {
  if (estLocal()) return;
  try {
    const brut = localStorage.getItem(CLE_AVANT_TEST); if (brut == null) return;
    let vraie; try { vraie = JSON.parse(brut); } catch { return; }
    if (!vraie || typeof vraie !== 'object' || !vraie.collection || !vraie.equipe) return;
    localStorage.setItem(KEY, brut); localStorage.removeItem(CLE_AVANT_TEST);
  } catch { /* stockage bloqué */ }
}

export function charger() {
  sortirDuModeTest();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.epoque !== EPOQUE) { // ancienne époque : jeu vierge (et l'ancienne sauvegarde de côté du mode test aussi)
      try { localStorage.removeItem(KEY); localStorage.removeItem('toupie-cafard-2-avant-test'); } catch { /* rien */ }
      return verifierBuilds(neuf());
    }
    if (s && s.collection && s.equipe) {
      // On retire ce qui n'existe plus dans le catalogue (pièce renommée/supprimée)
      for (const id of Object.keys(s.collection)) if (!PIECE[id]) delete s.collection[id];
      for (const id of Object.values(DEPART)) s.collection[id] = s.collection[id] || 1; // nouveaux emplacements (lanceur)
      s.equipe = { ...DEPART, ...s.equipe };
      for (const [slot, id] of Object.entries(s.equipe)) if (!PIECE[id] || !s.collection[id] || PIECE[id].slot !== slot) s.equipe[slot] = DEPART[slot];
      const r = { ...neuf(), ...s };
      if (r.terrain !== 'aucun' && !r.terrains.includes(r.terrain)) r.terrain = 'aucun'; // terrain non possédé
      if (!Array.isArray(r.nouveau)) r.nouveau = []; else r.nouveau = r.nouveau.filter(id => PIECE[id]);
      if (!Array.isArray(r.bureaux)) r.bureaux = ['bois']; // les bureaux se gagnent désormais (29/11)
      if (!r.bureaux.includes(r.bureau)) r.bureau = 'bois';
      return verifierBuilds(r);
    }
  } catch { /* sauvegarde illisible ou stockage bloqué */ }
  return verifierBuilds(neuf());
}

// ---------------------------------------------------------------- Emplacements de build
// 4 builds nommés (toupie + lanceur + niveaux des pièces + terrain). L'équipement « actif » reste save.equipe /
// save.niveauxPieces / save.terrain (tout le jeu s'en sert) : changer de build recopie le build choisi dedans.
export const NB_BUILDS = 4, MAX_BUILDS = 12; // 4 au départ ; on peut en créer jusqu'à 12 et en supprimer (au moins 1)
const copieBuild = s => ({ equipe: { ...s.equipe }, niveauxPieces: { ...s.niveauxPieces }, terrain: s.terrain, skinsChoisis: { ...(s.skinsChoisis || {}) } }); // skins portés : propres à chaque build
const buildNeuf = i => ({ nom: `Build ${i + 1}`, equipe: { ...DEPART }, niveauxPieces: {}, terrain: 'aucun' });
export function verifierBuilds(s) {
  if (!Array.isArray(s.builds) || !s.builds.length) s.builds = Array.from({ length: NB_BUILDS }, (_, i) => (i === (s.buildActif || 0) ? { nom: `Build ${i + 1}`, ...copieBuild(s) } : buildNeuf(i)));
  for (let i = 0; i < s.builds.length; i++) {
    const b = s.builds[i] ||= buildNeuf(i);
    b.nom = String(b.nom || `Build ${i + 1}`).slice(0, 20);
    b.equipe = { ...DEPART, ...b.equipe };
    for (const [slot, id] of Object.entries(b.equipe)) if (!PIECE[id] || !s.collection[id] || PIECE[id].slot !== slot) b.equipe[slot] = DEPART[slot];
    b.niveauxPieces ||= {};
    if (b.terrain !== 'aucun' && !(s.terrains || []).includes(b.terrain)) b.terrain = 'aucun';
  }
  s.builds.length = Math.min(MAX_BUILDS, s.builds.length);
  s.buildActif = Math.max(0, Math.min(s.builds.length - 1, s.buildActif || 0));
  niveauxAuMax(s);
  return s;
}
// 8/12 (Louis) : chaque pièce se montre et se joue d'office à son NIVEAU MAX (exemplaires possédés) : au chargement et à chaque
// entrée dans l'atelier ; cliquer un niveau plus bas reste possible (pour voir ses stats ou le jouer), jusqu'à la prochaine entrée.
export function niveauxAuMax(s) {
  const max = id => Math.min(nivMaxPiece(PIECE[id]), s.collection?.[id] || 0);
  for (const n of [s.niveauxPieces ||= {}, ...(s.builds || []).map(b => (b.niveauxPieces ||= {}))])
    for (const id of Object.keys(s.collection || {})) if (PIECE[id] && max(id) > 0) n[id] = max(id);
}
// Recopie l'équipement actif dans son emplacement (appelé à chaque sauvegarde)
function noterBuild(s) {
  if (!s.builds) verifierBuilds(s);
  if (!s.builds[s.buildActif]) return;
  Object.assign(s.builds[s.buildActif], copieBuild(s));
}
export function creerBuild(s) {
  if (s.builds.length >= MAX_BUILDS) return false;
  noterBuild(s);
  let n = s.builds.length + 1;
  while (s.builds.some(b => b.nom === `Build ${n}`)) n++;
  s.builds.push({ ...buildNeuf(0), nom: `Build ${n}` });
  return true;
}
export function supprimerBuild(s, i) {
  if (s.builds.length <= 1) return false;
  noterBuild(s);
  s.builds.splice(i, 1);
  const actif = s.buildActif === i ? Math.min(i, s.builds.length - 1) : s.buildActif - (i < s.buildActif ? 1 : 0);
  s.buildActif = -1; // l'ancien actif n'existe plus : on charge le nouveau sans le recopier
  chargerBuild(s, actif);
  return true;
}
export function changerBuild(s, i) {
  noterBuild(s);
  verifierBuilds(s);
  chargerBuild(s, i);
}
function chargerBuild(s, i) {
  const b = s.builds[i];
  s.buildActif = i;
  // Remplacement EN PLACE : l'atelier garde des références vers ces objets
  for (const k of Object.keys(s.equipe)) delete s.equipe[k];
  Object.assign(s.equipe, b.equipe);
  for (const k of Object.keys(s.niveauxPieces)) delete s.niveauxPieces[k];
  Object.assign(s.niveauxPieces, b.niveauxPieces);
  s.terrain = b.terrain;
  s.skinsChoisis = { ...(b.skinsChoisis || {}) };
}

export function sauver(s) {
  if (s?.equipe) noterBuild(s);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* stockage bloqué : tant pis */ }
  prevenir();
}

export function reinitialiser() {
  try { localStorage.removeItem(KEY); } catch { /* rien */ }
  prevenir();
  return neuf();
}

// 13/12 (Louis) : une pièce obtenue (nouvelle ou doublon) reste « à voir » (point rouge dans l'atelier) jusqu'à ce qu'on l'y regarde
export function marquerNouveau(s, id) { if (!s.nouveau) s.nouveau = []; if (!s.nouveau.includes(id)) s.nouveau.push(id); }
