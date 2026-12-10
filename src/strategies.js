// Stratégies de bots par build (7/12, Louis : « imagine des stratégies pour chaque toupie : celle qui fait de l'intérêt n'achète
// rien sauf de la Tirelire, et dépense quand ses PV sont en danger, mais pas trop pour garder ses intérêts ; une toupie agressive
// cherche à l'être dès le début pour garder un top 4 ou top 6… Grâce à ça, on pourra équilibrer les toupies entre elles »).
// Les stratégies (données) : src/data/strategies.js, écrites d'après docs/STRATEGIES-BOTS.md (game designer + stratège).
// Ce moteur est PUR (ni DOM ni Three.js) : il sert aux bots du jeu (bots.js), au Monte-Carlo (tests/monte-carlo.js) et au
// tournoi rapide en Node (tests/equilibrage/tournoi-strategies.mjs).
import { STRATEGIES } from './data/strategies.js';
import { PIECE, SLOTS } from './data/pieces.js';

export { STRATEGIES };
export const STRATEGIE = Object.fromEntries(STRATEGIES.map(s => [s.id, s]));

// Une condition de phase : toutes les clés présentes doivent être vraies (ctx : { argent, pv, etape })
const CONDITIONS = {
  pvSous: (v, c) => c.pv < v, pvAuMoins: (v, c) => c.pv >= v,
  etapeAuMoins: (v, c) => c.etape >= v, etapeAuPlus: (v, c) => c.etape <= v,
  argentAuMoins: (v, c) => c.argent >= v, argentSous: (v, c) => c.argent < v,
};
export function phaseDe(strat, ctx) {
  const ok = p => Object.entries(p.si || {}).every(([k, v]) => !CONDITIONS[k] || CONDITIONS[k](v, ctx));
  return strat.phases.find(ok) || strat.phases[strat.phases.length - 1];
}

// Argent qu'on s'autorise à dépenser cette manche. « interetsMax » (8/12, intérêts sans plafond) : garder une part de l'argent qui
// suit le taux d'intérêts de la toupie (5 % → 40 % gardés, 10 % et plus → 80 %)
export function budgetDe(phase, ctx) {
  if (ctx.argent < (phase.seuil || 0)) return 0;
  const garde = phase.garde === 'interetsMax' ? ctx.argent * Math.min(0.8, 8 * (ctx.tauxInteret || 0)) : phase.garde || 0;
  return Math.max(0, Math.floor((ctx.argent - garde) * (phase.partMax ?? 1)));
}

// Pièces d'une stratégie : pour chaque emplacement, la 1re pièce de sa liste qui existe (et qui est « possédée » si on donne
// une fonction possede(id)) ; sinon on garde la pièce de base donnée.
export function piecesDe(strat, base = {}, possede = () => true) {
  const equipe = { ...base };
  for (const s of SLOTS) {
    const id = (strat.pieces?.[s.id] || []).find(id => PIECE[id] && PIECE[id].slot === s.id && possede(id));
    if (id) equipe[s.id] = id;
  }
  return equipe;
}

// Choisit les achats d'une manche. offres : [{ id, prix, niveaux }] (déjà tirées) ; renvoie l'offre à acheter, ou null.
// Les achats suivent l'ordre de priorité de la phase ; à priorité égale, la meilleure affaire (niveaux par 💰).
// phase.max (10/12) : { stat: niveaux } au-delà desquels la phase n'achète plus cette stat (ex. Combo : les premiers paquets se
// remboursent en quelques lancers, les derniers jamais dans une partie de ~12 étapes) ; niveaux = niveaux déjà achetés.
export function choisirAchat(phase, offres, depenseMax, niveaux = {}) {
  const rang = id => { const i = phase.achats.indexOf(id); return i < 0 ? Infinity : i; };
  const plein = id => phase.max?.[id] != null && (niveaux[id] || 0) >= phase.max[id];
  const ok = offres.filter(o => o.prix <= depenseMax && rang(o.id) < Infinity && !plein(o.id));
  ok.sort((a, b) => rang(a.id) - rang(b.id) || b.niveaux / b.prix - a.niveaux / a.prix);
  return ok[0] || null;
}
