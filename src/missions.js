import { tirerBoite } from './data/pieces.js';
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
  cafards: { icone: '🪳', texte: n => `Écrase ${n} cafards` },
  dores: { icone: '🍀', texte: n => `Écrase ${n} cafards dorés` },
  parfait: { icone: '🎯', texte: n => `Réussis ${n} lancers PARFAIT` },
  achats: { icone: '🛒', texte: n => `Achète ${n} améliorations en partie` },
  boites: { icone: '📦', texte: n => `Ouvre ${n} boîte${n > 1 ? 's' : ''} mystère` },
  ami: { icone: '🤝', texte: n => `Joue ${n} partie${n > 1 ? 's' : ''} entre amis` },
};

// [événement, objectif, récompense en écrous, récompense en boîtes]
// Missions du JOUR : fixes (Louis, 30/11) : se connecter, finir dans le top 3 (→ une pièce de toupie), gagner 1000 d'or.
// [événement, objectif, écrous, boîtes, pièce de toupie]
const FIXES = { jour: [['connexion', 1, 50, 0, 0], ['top3', 1, 0, 0, 1], ['or', 1000, 100, 0, 0]] };
const POOLS = {
  jour: [
    ['partie', 2, 80, 0], ['cafards', 200, 60, 0], ['duel', 5, 70, 0], ['parfait', 4, 60, 0], ['top4', 1, 100, 0],
    ['achats', 15, 50, 0], ['dores', 10, 60, 0], ['boites', 1, 40, 0],
  ],
  semaine: [
    ['partie', 10, 300, 1], ['cafards', 1200, 250, 1], ['duel', 25, 300, 1], ['parfait', 20, 250, 1], ['victoire', 2, 400, 2],
    ['top4', 5, 350, 1], ['ami', 3, 300, 1], ['dores', 60, 250, 1], ['boites', 5, 200, 1],
  ],
  mois: [
    ['partie', 40, 1200, 4], ['cafards', 5000, 1000, 4], ['duel', 100, 1200, 4], ['victoire', 8, 1500, 6],
    ['parfait', 80, 1000, 4], ['top4', 20, 1300, 5], ['ami', 10, 1200, 4],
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
function tirer(pool, nb, graine) {
  let h = 2166136261; for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const a = [...pool]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const vus = new Set(), r = []; for (const m of a) { if (vus.has(m[0])) continue; vus.add(m[0]); r.push(m); if (r.length >= nb) break; }
  return r;
}

let save = null;
const surChange = [];
export function initMissions(s, rappel) {
  save = s; if (rappel) surChange.push(rappel); majPeriodes();
  if (!save.missions.jour.prog.connexion) enregistrer('connexion'); // mission « se connecter »
}
// Récompense « une pièce de toupie » : tirée comme dans une boîte, parmi les pièces de toupie (base, couronne, pointe, âme)
function pieceDeToupie() {
  for (let k = 0; k < 200; k++) {
    const lot = tirerBoite(save.terrains || []);
    if (lot.type === 'piece' && ['base', 'couronne', 'pointe', 'ame'].includes(lot.piece.slot)) { save.collection[lot.piece.id] = (save.collection[lot.piece.id] || 0) + 1; return lot.piece; }
  }
  return null;
}
// Remet à zéro une période terminée (nouvelle clé) et tire ses missions
function majPeriodes() {
  if (!save) return;
  const k = cles(); save.missions ||= {};
  for (const p of Object.keys(PERIODES)) {
    const e = save.missions[p];
    if (!e || e.cle !== k[p]) save.missions[p] = { cle: k[p], prog: {}, recues: [] };
  }
}
// Liste des missions d'une période, avec progression
export function missions(p) {
  majPeriodes();
  const e = save.missions[p];
  return (FIXES[p] || tirer(POOLS[p], PERIODES[p].nb, p + ':' + e.cle)).map(([evt, obj, ecrous, boites, piece = 0]) => {
    const id = `${p}:${evt}:${obj}`, n = Math.min(obj, e.prog[evt] || 0);
    return { id, p, evt, obj, n, ecrous, boites, piece, finie: n >= obj, recue: e.recues.includes(id), texte: EVENEMENTS[evt].texte(obj), icone: EVENEMENTS[evt].icone };
  });
}
export const aReclamer = () => Object.keys(PERIODES).reduce((t, p) => t + missions(p).filter(m => m.finie && !m.recue).length, 0);
export function enregistrer(evt, n = 1) {
  if (!save || !EVENEMENTS[evt] || !(n > 0)) return;
  majPeriodes();
  for (const p of Object.keys(PERIODES)) { const e = save.missions[p]; e.prog[evt] = (e.prog[evt] || 0) + n; }
  surChange.forEach(f => f());
}
export function reclamer(id) {
  const [p] = id.split(':'), m = missions(p).find(x => x.id === id);
  if (!m || !m.finie || m.recue) return null;
  save.missions[p].recues.push(id);
  save.ecrous += m.ecrous; save.boites += m.boites;
  if (m.piece) m.pieceGagnee = pieceDeToupie();
  surChange.forEach(f => f());
  return m;
}
window.__missions = (evt, n) => enregistrer(evt, n);
