import { marquerNouveau } from './save.js';
import * as origines from './origines.js'; // 27/12 : journal de progression
import { tirerBoite } from './data/pieces.js';
import { compter as compterSucces } from './succes.js';
import { multiplicateurPass } from './pass.js'; // 26/12 : pass de combat (récompenses ×2, date de la réclamation)
// Missions journalières, hebdomadaires et mensuelles (Louis, 30/11). Récompenses proportionnelles à l'effort demandé.
// Tout le monde a les MÊMES missions sur une période (tirées avec une graine = la date) ; elles se renouvellent seules.
// Les autres modules signalent les événements par window.__missions?.(evenement, nombre).
// Repères d'effort : une partie complète ≈ 15 min, ~120 cafards écrasés, ~5 duels, ~2 lancers PARFAIT ; 100 🔩 = 1 boîte.

export const EVENEMENTS = {
  connexion: { icone: '👋', texte: () => 'Connecte-toi aujourd\'hui' },
  top3: { icone: '🥉', texte: n => `Finis ${n > 1 ? n + ' fois ' : ''}dans le top 3 d'une partie` },
  or: { icone: '💰', texte: n => `Gagne ${n} d'or en partie` },
  partie: { icone: '🎮', texte: n => `Termine ${n} partie${n > 1 ? 's' : ''}` },
  top4: { icone: '🏅', texte: n => `Finis ${n} fois dans les 4 premiers` },
  victoire: { icone: '🏆', texte: n => `Gagne ${n} partie${n > 1 ? 's' : ''} (1re place)` },
  duel: { icone: '⚔️', texte: n => `Gagne ${n} duel${n > 1 ? 's' : ''}` },
  cafards: { icone: '🧌', texte: n => `Écrase ${n} gobelins` },
  dores: { icone: '🍀', texte: n => `Écrase ${n} gobelins dorés` },
  parfait: { icone: '🎯', texte: n => `Réussis ${n} lancers PARFAIT` },
  achats: { icone: '🛒', texte: n => `Achète ${n} améliorations en partie` },
  boites: { icone: '📦', texte: n => `Ouvre ${n} boîte${n > 1 ? 's' : ''} mystère` },
  ami: { icone: '🤝', texte: n => `Joue ${n} partie${n > 1 ? 's' : ''} entre amis` },
};

// [événement, objectif, récompense en écrous, récompense en boîtes]
// Missions du JOUR : fixes (Louis, 30/11) : se connecter, finir dans le top 3 (→ une pièce de toupie), gagner 1000 d'or.
// [événement, objectif, écrous, boîtes, pièce de toupie]
// 30/11 (Louis) : « se calmer sur les récompenses » : le jeu vise l'achat intégré de boîtes, la progression gratuite doit être LENTE
// (mais agréable). Repère : 100 🔩 = 1 boîte. Jour : 10 + 20 + 20 🔩, et TOUTES les missions du jour → 1 pièce de toupie.
// Semaine : 60 🔩 par mission. Mois : missions sans récompense propre, TOUT le mois → une boîte de 5 pièces.
// 26/12 (Louis : récompenses selon l'effort) : jour 5 + 10 + 10 🔩, et TOUTES les missions du jour → 15 🔩 (plus de pièce).
// Semaine et mois inchangés. Avant : __RECOMPENSES_AVANT_26_12. Les missions déjà tirées ne gardent pas de montant (lu ici).
const AVANT_26_12 = !!globalThis.__RECOMPENSES_AVANT_26_12;
const FIXES = { jour: AVANT_26_12 ? [['connexion', 1, 10, 0, 0], ['top3', 1, 20, 0, 0], ['or', 1000, 20, 0, 0]]
  : [['connexion', 1, 5, 0, 0], ['top3', 1, 10, 0, 0], ['or', 1000, 10, 0, 0]] };
export const BONUS = { jour: AVANT_26_12 ? { pieces: 1, texte: '🧩 1 pièce de toupie' } : { pieces: 0, ecrous: 15, texte: '15 🔩' },
  mois: { pieces: 5, texte: '📦 Boîte de 5 pièces de toupie' } };
// 27/12 (Louis, barre PARFAIT plus fine) : lancers parfaits 20 → 15 par semaine, 80 → 60 par mois. Une récompense déjà prise à l'ancien objectif reste prise
// (AVANT_PARFAIT). Ancien : globalThis.__MISSIONS_PARFAIT_AVANT_27_12 = true
const PARFAIT_MISSIONS = globalThis.__MISSIONS_PARFAIT_AVANT_27_12 ? { semaine: 20, mois: 80 } : { semaine: 15, mois: 60 };
const AVANT_PARFAIT = { 'semaine:parfait:15': 'semaine:parfait:20', 'mois:parfait:60': 'mois:parfait:80' };
const POOLS = {
  jour: [
    ['partie', 2, 80, 0], ['cafards', 200, 60, 0], ['duel', 5, 70, 0], ['parfait', 4, 60, 0], ['top4', 1, 100, 0],
    ['achats', 15, 50, 0], ['dores', 10, 60, 0], ['boites', 1, 40, 0],
  ],
  semaine: [
    ['partie', 10, 60, 0], ['cafards', 1200, 60, 0], ['duel', 25, 60, 0], ['parfait', PARFAIT_MISSIONS.semaine, 60, 0], ['victoire', 2, 60, 0],
    ['top4', 5, 60, 0], ['ami', 3, 60, 0], ['dores', 60, 60, 0], ['boites', 5, 60, 0],
  ],
  mois: [
    ['partie', 40, 0, 0], ['cafards', 5000, 0, 0], ['duel', 100, 0, 0], ['victoire', 8, 0, 0],
    ['parfait', PARFAIT_MISSIONS.mois, 0, 0], ['top4', 20, 0, 0], ['ami', 10, 0, 0],
  ],
};
export const PERIODES = { jour: { nom: 'Du jour', nb: 3 }, semaine: { nom: 'De la semaine', nb: 3 }, mois: { nom: 'Du mois', nb: 3 } };

// Clés de période (heure locale) : jour 2026-11-30 ; semaine ISO 2026-S49 ; mois 2026-11
const pad = n => String(n).padStart(2, '0');
function cles(d = new Date()) {
  const jour = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), j = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - j);
  const an = t.getUTCFullYear(), sem = Math.ceil(((t - Date.UTC(an, 0, 1)) / 86400000 + 1) / 7);
  return { jour, semaine: `${an}-S${pad(sem)}`, mois: `${d.getFullYear()}-${pad(d.getMonth() + 1)}` };
}
// Fin de la période (pour afficher le temps restant)
export function finPeriode(p, d = new Date()) {
  if (p === 'jour') return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  if (p === 'semaine') { const j = d.getDay() || 7; return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 8 - j); }
  return new Date(d.getFullYear(), d.getMonth() + 1, 1);
}
// Tirage déterministe (même graine = mêmes missions pour tout le monde)
// 26/12 (Louis : « On ne doit pas imposer aux gens de jouer des amis s'ils n'ont pas d'amis ») : la mission « entre amis » est sautée au choix,
// le mélange ne change pas (seule cette mission est remplacée par la suivante du tirage). Avec elle : globalThis.__MISSION_AMI_AVANT_26_12 = true
const SANS = globalThis.__MISSION_AMI_AVANT_26_12 ? {} : { ami: true };
function tirer(pool, nb, graine) {
  let h = 2166136261; for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const a = [...pool]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const vus = new Set(), r = []; for (const m of a) { if (vus.has(m[0]) || SANS[m[0]]) continue; vus.add(m[0]); r.push(m); if (r.length >= nb) break; }
  return r;
}

let save = null;
const surChange = [];
export function initMissions(s, rappel) {
  save = s; if (rappel) surChange.push(rappel); majPeriodes();
  if (!save.missions.jour.prog.connexion) enregistrer('connexion'); // mission « se connecter »
}
// Récompense « une pièce de toupie » : tirée comme dans une boîte, parmi les pièces de toupie (base, couronne, pointe, âme)
let sourcePiece = 'mission';
function pieceDeToupie() {
  for (let k = 0; k < 200; k++) {
    const lot = tirerBoite(save.terrains || []);
    if (lot.type === 'piece' && ['base', 'couronne', 'pointe', 'ame'].includes(lot.piece.slot)) { save.collection[lot.piece.id] = (save.collection[lot.piece.id] || 0) + 1; marquerNouveau(save, lot.piece.id); origines.piece(save, sourcePiece, lot.piece.id); return lot.piece; }
  }
  return null;
}
// Remet à zéro une période terminée (nouvelle clé) et tire ses missions
function majPeriodes() {
  if (!save) return;
  const k = cles(); save.missions ||= {};
  for (const p of Object.keys(PERIODES)) {
    const e = save.missions[p];
    if (!e || e.cle !== k[p]) save.missions[p] = { cle: k[p], prog: {}, recues: [], bonusRecu: false };
  }
}
// Liste des missions d'une période, avec progression
export function missions(p) {
  if (!save) return []; // 26/12 : appelé avant initMissions (succès validé au démarrage) → rien, au lieu de bloquer le jeu
  majPeriodes();
  const e = save.missions[p], x = multiplicateurPass(); // 26/12 : ×2 avec le pass de combat, au moment où l'on regarde / réclame
  return (FIXES[p] || tirer(POOLS[p], PERIODES[p].nb, p + ':' + e.cle)).map(([evt, obj, ecrous, boites, piece = 0]) => {
    const id = `${p}:${evt}:${obj}`, n = Math.min(obj, e.prog[evt] || 0);
    return { id, p, evt, obj, n, ecrous: ecrous * x, boites: boites * x, piece: piece * x, x2: x > 1, finie: n >= obj, recue: e.recues.includes(id) || e.recues.includes(AVANT_PARFAIT[id]), texte: EVENEMENTS[evt].texte(obj), icone: EVENEMENTS[evt].icone };
  });
}
// Bonus de période : TOUTES les missions de la période finies → récompense en plus (une seule fois)
export function bonus(p) {
  const b = BONUS[p]; if (!b || !save) return null;
  const l = missions(p), e = save.missions[p], x = multiplicateurPass(), pieces = b.pieces * x, ecrous = (b.ecrous || 0) * x; // 26/12 : bonus du jour en écrous, ×2 aussi avec le pass
  return { ...b, pieces, ecrous, x2: x > 1, texte: x > 1 ? (p === 'mois' ? `📦 Boîte de ${pieces} pièces de toupie` : ecrous ? `${ecrous} 🔩` : `🧩 ${pieces} pièces de toupie`) : b.texte, n: l.filter(m => m.finie).length, obj: l.length, dispo: l.every(m => m.finie) && !e.bonusRecu, recu: !!e.bonusRecu };
}
export function reclamerBonus(p) {
  const b = bonus(p); if (!b?.dispo) return null;
  save.missions[p].bonusRecu = true;
  sourcePiece = 'bonus'; const gagnees = []; for (let i = 0; i < b.pieces; i++) { const x = pieceDeToupie(); if (x) gagnees.push(x); } sourcePiece = 'mission';
  if (b.ecrous) { save.ecrous += b.ecrous; gagnees.ecrous = b.ecrous; origines.gainEcrous(save, 'bonus', b.ecrous, { periode: p }); } // 26/12 : bonus du jour en écrous
  surChange.forEach(f => f());
  return gagnees;
}
// 28/12 (Louis : « il y a toujours le 1, on ne peut pas l'enlever ») : la pastille ne compte que ce qu'on peut RÉCLAMER. Une mission du mois réussie n'a rien à
// prendre elle-même (elle compte pour la boîte du mois) : pas de pastille. Ancien compte : globalThis.__PASTILLE_MISSIONS_AVANT_28_12 = true
const aPrendre = m => m.finie && !m.recue && (!!globalThis.__PASTILLE_MISSIONS_AVANT_28_12 || !!(m.ecrous || m.boites || m.piece));
export const aReclamerPeriode = p => missions(p).filter(aPrendre).length + (bonus(p)?.dispo ? 1 : 0);
export const aReclamer = () => Object.keys(PERIODES).reduce((t, p) => t + aReclamerPeriode(p), 0);
export function enregistrer(evt, n = 1) {
  if (!save || !EVENEMENTS[evt] || !(n > 0)) return;
  majPeriodes();
  for (const p of Object.keys(PERIODES)) { const e = save.missions[p]; e.prog[evt] = (e.prog[evt] || 0) + n; }
  compterSucces(evt, n); // 25/12 : une action compte aussi pour les succès (src/succes.js)
  surChange.forEach(f => f());
}
export function reclamer(id) {
  const [p] = id.split(':'), m = missions(p).find(x => x.id === id);
  if (!m || !m.finie || m.recue) return null;
  save.missions[p].recues.push(id);
  save.ecrous += m.ecrous; save.boites += m.boites;
  origines.gainEcrous(save, 'mission', m.ecrous, { mission: id }); origines.gainBoites(save, 'mission', m.boites, { mission: id });
  if (m.piece) m.pieceGagnee = pieceDeToupie();
  surChange.forEach(f => f());
  return m;
}
window.__missions = (evt, n) => enregistrer(evt, n);
