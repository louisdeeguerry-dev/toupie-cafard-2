// Moteur des AUGMENTES (15/12, Louis) : le même code pour le joueur, les bots du jeu et le tournoi des bots.
// Un joueur j porte j.aug = { ids: [...], etat: {...} }. L'argent est rendu en « delta » (le joueur garde son argent dans
// partie.argent, les bots dans b.argent) : chaque fonction qui rapporte de l'argent RENVOIE la somme, l'appelant l'ajoute.
import { AUGMENTE, AUGMENTES, NB_AUGMENTES, STATS_MUTATION } from './data/augmentes.js';
import { PIECE, niveauxPiece, nivMaxPiece } from './data/pieces.js';
import { inflation } from './data/boutique.js';

const aug = j => (j.aug ||= { ids: [], etat: {} });
const fx = j => aug(j).ids.map(id => AUGMENTE[id]?.fx).filter(Boolean);
export const augmentesDe = j => aug(j).ids.map(id => AUGMENTE[id]).filter(Boolean);

// Modificateurs cumulés : produits pour les ×, sommes pour le reste
const PRODUITS = new Set(['cafards', 'prix', 'pvInfliges', 'pvRecus']);
export function modAug(j, cle) {
  let v = PRODUITS.has(cle) ? 1 : 0;
  for (const f of fx(j)) if (f[cle] != null) v = PRODUITS.has(cle) ? v * f[cle] : v + f[cle];
  return v;
}

// Les 3 propositions d'un joueur pour une rareté (jamais une augmente qu'il a déjà)
export function offresAugmente(j, tier, n = 3, rand = Math.random) {
  const pool = AUGMENTES.filter(a => a.tier === tier && !aug(j).ids.includes(a.id));
  const l = [];
  while (l.length < n && pool.length) { // tirage pondéré (poids : Phénix 0,2)
    let r = rand() * pool.reduce((t, a) => t + (a.poids ?? 1), 0), i = 0;
    while (i < pool.length - 1 && (r -= pool[i].poids ?? 1) >= 0) i++;
    l.push(pool.splice(i, 1)[0].id);
  }
  return l;
}

// Choix d'un bot : au hasard, mais 2 fois plus souvent ce qui va avec sa stratégie (argent / cafards / combat / survie)
const GOUTS = { interets: ['argent'], orpailleur: ['argent', 'cafards'], ferme: ['cafards', 'argent'], assaut: ['combat'], bolide: ['combat'],
  forteresse: ['survie', 'combat'], marathon: ['survie'], artilleur: ['combat'], hydre: ['combat', 'survie'], increvable: ['survie'] };
export function choisirAugmenteBot(j, offres, rand = Math.random) {
  const g = GOUTS[j.strategie] || [];
  const poids = offres.map(id => (AUGMENTE[id].tags.some(t => g.includes(t)) ? 2 : 1));
  let r = rand() * poids.reduce((a, b) => a + b, 0);
  for (let i = 0; i < offres.length; i++) { if ((r -= poids[i]) < 0) return offres[i]; }
  return offres[0];
}

// Prendre une augmente : effets immédiats. Renvoie l'argent gagné tout de suite.
export function prendreAugmente(j, id, rand = Math.random) {
  const a = AUGMENTE[id]; if (!a) return 0;
  const A = aug(j); A.ids.push(id);
  const f = a.fx, e = A.etat;
  const pts = { ...(f.points || {}) };
  if (f.hasard) { const s = STATS_MUTATION[Math.floor(rand() * STATS_MUTATION.length)]; pts[s] = (pts[s] || 0) + f.hasard; e.mutation = s; }
  if (f.double) for (const [s, v] of Object.entries(niveauxPiece(PIECE['engrenage-double'], 1))) pts[s] = (pts[s] || 0) + (s === 'multi' ? v : v * f.double); // f.double = part des malus de l'Engrenage double
  if (Object.keys(pts).length) { j.niveaux = { ...(j.niveaux || {}) }; for (const [s, v] of Object.entries(pts)) j.niveaux[s] = (j.niveaux[s] || 0) + v; }
  if (f.pv) { j.vies += f.pv; j.pvMax = (j.pvMax || j.vies) + Math.max(0, f.pv); }
  if (f.polissage) for (const [p, k] of Object.entries(j.nivPieces || {})) if (PIECE[p]) for (const [s, v] of Object.entries(niveauxPiece(PIECE[p], k))) if (v < 0 && s !== 'multi') { j.niveaux = { ...(j.niveaux || {}) }; j.niveaux[s] = (j.niveaux[s] || 0) - v * f.polissage; }
  if (f.forge) j.nivPieces = Object.freeze(Object.fromEntries(Object.entries(j.nivPieces || {}).map(([p, k]) => [p, PIECE[p] ? Math.min(nivMaxPiece(PIECE[p]), k + f.forge) : k])));
  if (f.bouclier) e.bouclier = [...(e.bouclier || []), ...Array(f.bouclier.charges).fill(f.bouclier.mult)];
  if (f.sursis) e.sursis = (e.sursis || 0) + 1;
  if (f.esquive) e.esquive = [...(e.esquive || []), ...f.esquive];
  if (f.phenix) e.phenix = [...(e.phenix || []), f.phenix];
  if (f.gratuits) e.gratuits = (e.gratuits || 0) + f.gratuits;
  if (f.placement) (e.placements ||= []).push({ reste: f.placement.manches, argent: f.placement.argent });
  if (f.mission) (e.missions ||= []).push({ id, ...f.mission, depart: { tues: j.tuesTotal || 0, victoires: j.victoires || 0, achats: e.achats || 0 }, faite: false });
  if (f.parCafard && e.tuesVus == null) e.tuesVus = j.tuesTotal || 0; // prime par cafard : compte à partir de maintenant
  if (f.mise) e.mise = { ...f.mise };
  return f.argent || 0;
}

// Prix en boutique : réductions, achats gratuits
export const prixAug = (j, prix) => (prix == null ? prix : aug(j).etat.gratuits > 0 ? 0 : Math.round(prix * modAug(j, 'prix') * inflation(j.achats))); // 17/12 : × inflation (boutique.js)
export function apresAchat(j) { const e = aug(j).etat; if (e.gratuits > 0) e.gratuits--; e.achats = (e.achats || 0) + 1; }
export const relancesGratuites = j => modAug(j, 'relances');

// PV d'un duel : gagnant g (peut être null : égalité), perdant p, dégâts de base. Applique Tout ou rien, Bouée, Sursis,
// Vampire. Renvoie les PV réellement retirés au perdant (et des messages pour le bilan).
export function infliger(g, p, base) {
  const eg = g ? aug(g).etat : null, rev = g && eg.revanche ? modAug(g, 'revanche') : 1; // Revanche : armée par une défaite, servie à la victoire suivante
  if (g) eg.revanche = false;
  let d = Math.round(base * (g ? modAug(g, 'pvInfliges') : 1) * rev * modAug(p, 'pvRecus'));
  const e = aug(p).etat, notes = rev > 1 ? ['revanche'] : [];
  if (g && e.mise) { d += e.mise.perte || 0; e.mise = null; notes.push('mise-perdue'); } // Mise perdue : PV en plus
  if (g && e.esquive?.length) { const m = e.esquive.shift(); d = Math.round(d * m); notes.push(m === 0 ? 'esquive' : 'double'); }
  else if (g && e.bouclier?.length) { d = Math.round(d * e.bouclier.shift()); notes.push('bouclier'); }
  if (e.sursis > 0 && p.vies - d <= 0) { e.sursis--; notes.push('sursis'); d = 0; }
  const plafond = Math.min(...fx(p).map(f => f.plafond ?? Infinity)); // Sang-froid, Rempart
  if (g && d > plafond) { d = plafond; notes.push('plafond'); }
  p.vies -= d;
  if (g && modAug(p, 'revanche')) e.revanche = true;
  for (const j of [g, p]) if (j) for (const f of fx(j)) if (f.croissance) { j.niveaux = { ...(j.niveaux || {}) }; for (const [s, v] of Object.entries(f.croissance)) j.niveaux[s] = (j.niveaux[s] || 0) + v; } // Croissance : après chaque duel
  if (g && d > 0) { const v = modAug(g, 'vampire'); if (v) { const soin = Math.round(d * v); g.vies = Math.min(g.pvMax || g.vies + soin, g.vies + soin); if (soin) notes.push('vampire'); } }
  if (g) { g.victoires = (g.victoires || 0) + 1; g.serie = (g.serie || 0) + 1; }
  p.serie = 0;
  return { degats: d, notes };
}
// Résultat d'un duel pour l'argent des augmentes (Prime de victoire, Mauvais perdant) : renvoie l'argent gagné
export function argentDuel(j, gagne) {
  const e = aug(j).etat; let g = gagne === true ? modAug(j, 'duelGagne') : gagne === false ? modAug(j, 'duelPerdu') : 0;
  if (e.mise) { if (gagne === true) g += e.mise.gain || 0; e.mise = null; } // Mise : gagnée au prochain duel gagné (égalité : annulée)
  return g;
}

// Avant de déclarer un joueur éliminé : Phénix
export function sauverPhenix(j) {
  const e = aug(j).etat;
  if (j.vies <= 0 && e.phenix?.length) { j.vies = e.phenix.shift(); return true; }
  return false;
}

// Fin de manche (après revenus et intérêts) : Pluie d'or, Placements, Missions. argentFin = argent en fin de manche.
// Renvoie { argent, faites: [ids des missions réussies] }.
export function finMancheAug(j, argentFin) {
  const e = aug(j).etat; let g = modAug(j, 'parManche'); const faites = [];
  const pc = modAug(j, 'parCafard'); if (pc) { g += Math.round(pc * ((j.tuesTotal || 0) - (e.tuesVus || 0))); e.tuesVus = j.tuesTotal || 0; } // prime par cafard écrasé
  const regen = modAug(j, 'regen'); if (regen && j.vies > 0) j.vies = Math.min(Math.max(j.pvMax || 0, j.vies), j.vies + regen); // Régénération (jusqu'aux PV max)
  for (const f of fx(j)) if (f.loterie && Math.random() < f.loterie.chance) { g += f.loterie.argent; (e.lots ||= 0); e.lots++; } // Loterie
  const cr = modAug(j, 'croissant'); if (cr) { e.croissant = (e.croissant || 0) + 1; const v = cr * e.croissant + (e.croissantReste || 0), ent = Math.floor(v + 1e-9); e.croissantReste = v - ent; g += ent; } // revenu qui grandit à chaque manche ; 16/12 nuit : la fraction s'accumule (0,7 💰 → 0, 1, 2, 2, 3…) ; avant : g += cr * e.croissant
  const ret = modAug(j, 'retard'); if (ret && j.vies < (j.pvMax || 100) / 2) g += ret; // Outsider : quand on est en difficulté
  for (const pl of e.placements || []) if (pl.reste > 0 && --pl.reste === 0) g += pl.argent;
  for (const m of e.missions || []) {
    if (m.faite) continue;
    const ok = m.quoi === 'argent' ? argentFin + g >= m.seuil
      : m.quoi === 'tues' ? (j.tuesTotal || 0) - m.depart.tues >= m.seuil
      : m.quoi === 'victoires' ? (j.victoires || 0) - m.depart.victoires >= m.seuil
      : m.quoi === 'serie' ? (j.serie || 0) >= m.seuil
      : m.quoi === 'achats' ? (e.achats || 0) - (m.depart.achats || 0) >= m.seuil : false;
    if (!ok) continue;
    m.faite = true; faites.push(m.id); g += m.argent || 0;
    if (m.pv) { j.vies += m.pv; j.pvMax = (j.pvMax || 0) + m.pv; }
    if (m.points) { j.niveaux = { ...(j.niveaux || {}) }; for (const [s, v] of Object.entries(m.points)) j.niveaux[s] = (j.niveaux[s] || 0) + v; }
  }
  return { argent: g, faites };
}
// 16/12 nuit (Louis : « les bots qui tombent sur une mission « finir avec X 💰 » doivent la valider ») : argent à GARDER après les
// achats pour réussir la mission d'argent en cours (la plus haute si plusieurs) ; 0 sans mission d'argent ou une fois faite.
export const reserveMission = j => Math.max(0, ...(aug(j).etat.missions || []).filter(m => !m.faite && m.quoi === 'argent').map(m => m.seuil));
// Une augmente est proposée avant les duels 1 à NB_AUGMENTES : numéro du duel qui vient (1, 2, 3…) → rang de l'augmente (0, 1, 2) ou -1
export const rangAugmente = duelQuiVient => (duelQuiVient >= 1 && duelQuiVient <= NB_AUGMENTES ? duelQuiVient - 1 : -1);
// Texte d'état d'une augmente (missions en cours, charges restantes) pour l'interface
export function etatAugmente(j, id) {
  const e = aug(j).etat, f = AUGMENTE[id]?.fx || {};
  const m = (e.missions || []).find(x => x.id === id);
  if (m) {
    if (m.faite) return '✅ réussie';
    const fait = m.quoi === 'tues' ? (j.tuesTotal || 0) - m.depart.tues : m.quoi === 'victoires' ? (j.victoires || 0) - m.depart.victoires : m.quoi === 'serie' ? j.serie || 0 : m.quoi === 'achats' ? (e.achats || 0) - (m.depart.achats || 0) : null;
    return fait == null ? `objectif : ${m.seuil} 💰` : `${Math.min(fait, m.seuil)}/${m.seuil}`;
  }
  if (f.sursis) return e.sursis > 0 ? 'prêt' : 'utilisé';
  if (f.esquive) return e.esquive?.length === 2 ? 'prêt' : e.esquive?.length === 1 ? 'prochain ×2' : 'terminé';
  if (f.phenix) return e.phenix?.length ? 'prêt' : 'utilisé';
  if (f.bouclier) return `${e.bouclier?.length || 0} restant${(e.bouclier?.length || 0) > 1 ? 's' : ''}`;
  if (f.gratuits) return `${e.gratuits || 0} achat${(e.gratuits || 0) > 1 ? 's' : ''} gratuit${(e.gratuits || 0) > 1 ? 's' : ''}`;
  if (f.placement) { const p = (e.placements || [])[0]; return p && p.reste > 0 ? `dans ${p.reste} manche${p.reste > 1 ? 's' : ''}` : 'touché'; }
  if (f.hasard && e.mutation) return `→ ${e.mutation}`;
  if (f.mise) return e.mise ? 'en jeu' : 'jouée';
  if (f.revanche) return e.revanche ? 'prête' : '';
  if (f.croissant) return `+${String(Math.round(f.croissant * ((e.croissant || 0) + 1) * 10) / 10).replace('.', ',')} 💰 à la prochaine manche`; // 16/12 nuit : arrondi au dixième (0,7 💰 par manche)
  if (f.loterie) return e.lots ? `${e.lots} gagné${e.lots > 1 ? 's' : ''}` : '';
  return '';
}
