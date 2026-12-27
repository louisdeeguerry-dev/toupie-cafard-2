// Moteur des AUGMENTES (15/12, Louis) : le même code pour le joueur, les bots du jeu et le tournoi des bots.
// Un joueur j porte j.aug = { ids: [...], etat: {...} }. L'argent est rendu en « delta » (le joueur garde son argent dans
// partie.argent, les bots dans b.argent) : chaque fonction qui rapporte de l'argent RENVOIE la somme, l'appelant l'ajoute.
import { AUGMENTE, AUGMENTES, NB_AUGMENTES, STATS_MUTATION } from './data/augmentes.js';
import { PIECE, niveauxPiece, nivMaxPiece } from './data/pieces.js';
import { inflation } from './data/boutique.js';
import { statsToupie, PLANCHER, VALEURS_FIXES } from './stats.js';
import { COMBAT } from './config.js';

const aug = j => (j.aug ||= { ids: [], etat: {} });
const fx = j => aug(j).ids.map(id => AUGMENTE[id]?.fx).filter(Boolean);
export const augmentesDe = j => aug(j).ids.map(id => AUGMENTE[id]).filter(Boolean);
// 17/12 soir (Louis : « ce qu'elles nous ont apporté dans la partie, typiquement combien de dégâts bonus sur les cafards ») :
// e.apport[id] = { argent, degatsCafards, pvGagnes, pvEvites, pvBonus, pvPerdus, economise, points: {stat: v} }
export const apportDe = (j, id) => aug(j).etat.apport?.[id] || {};
function noter(j, id, cle, v) { if (!id || !v) return; const a = ((aug(j).etat.apport ||= {})[id] ||= {}); a[cle] = (a[cle] || 0) + v; }
function noterPoints(j, id, pts) { if (!id) return; const a = ((aug(j).etat.apport ||= {})[id] ||= {}); a.points ||= {}; for (const [s, v] of Object.entries(pts)) a.points[s] = (a.points[s] || 0) + v; }
// Partage d'un effet multiplicatif (×1,5 et ×2 → parts selon les logarithmes) entre les augmentes qui le donnent
function partager(j, cle, total, quoi) {
  const l = aug(j).ids.filter(id => AUGMENTE[id]?.fx?.[cle] != null && AUGMENTE[id].fx[cle] !== 1);
  const w = l.map(id => Math.abs(Math.log(AUGMENTE[id].fx[cle])) || 1), sw = w.reduce((a, b) => a + b, 0) || 1;
  l.forEach((id, i) => noter(j, id, quoi, total * w[i] / sw));
}
// Partage d'une somme additive (parManche, parCafard…) au prorata de la valeur de chaque augmente
function partagerSomme(j, cle, total, quoi) {
  const l = aug(j).ids.filter(id => AUGMENTE[id]?.fx?.[cle]), s = l.reduce((t, id) => t + AUGMENTE[id].fx[cle], 0) || 1;
  for (const id of l) noter(j, id, quoi, total * AUGMENTE[id].fx[cle] / s);
}
export const noterCafards = (j, bonus) => partager(j, 'cafards', bonus, 'degatsCafards'); // physics.js : dégâts bonus sur les cafards
// Achat : ce que les réductions ont fait gagner (prixSans = prix sans augmente)
export function noterEconomie(j, prixSans, prixPaye) {
  const d = prixSans - prixPaye; if (d <= 0) return;
  if (aug(j).etat.gratuits > 0) return noter(j, aug(j).ids.find(id => AUGMENTE[id]?.fx?.gratuits), 'economise', d);
  partager(j, 'prix', d, 'economise');
}
export const noterRelanceGratuite = (j, prix) => partagerSomme(j, 'relances', prix, 'economise');

// Modificateurs cumulés : produits pour les ×, sommes pour le reste
const PRODUITS = new Set(['cafards', 'prix', 'pvInfliges', 'pvRecus']);
// 27/12 (Louis : « aucune multiplication, que des additions ») : les augmentes en % deviennent des valeurs fixes qui s'ADDITIONNENT,
// chacune vaut (son ancien facteur − 1) × une référence : la valeur d'aujourd'hui pour une toupie moyenne (valeurs : Équilibreur).
//   coup : dégâts d'un coup de la toupie de base sur un gobelin (K_CAFARD_ROTATION, toutes ses parts à 1) ≈ 5,66 ;
//   prix : prix médian d'un achat de boutique (paquets 0 à 5 de chaque stat, mesuré le 27/12) = 52 💰 ;
//   pv : PV d'un duel typique (non mesuré : à régler par l'Équilibreur).
// globalThis.__MULTIPLICATIONS_27_12 = true // ancien jeu : améliorations en × et ÷ au lieu de valeurs fixes (+X), voir docs/VALEURS-FIXES.md
export const AUG_REF = { coup: COMBAT.K_CAFARD_ROTATION, prix: 52, pv: 10 };
export const plusAug = (j, cle, ref = AUG_REF[cle === 'cafards' ? 'coup' : cle === 'prix' ? 'prix' : 'pv']) => fx(j).reduce((t, f) => (f[cle] != null ? t + (f[cle] - 1) * ref : t), 0);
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
function casseRotation(j, id) {
  const f = AUGMENTE[id].fx; if (!f.double) return false;
  const v = (niveauxPiece(PIECE['engrenage-double'], 1).puissance || 0) * f.double, n = { ...(j.niveaux || {}) }; n.puissance = (n.puissance || 0) + v;
  return statsToupie(j.equipe || {}, n, j.nivPieces || {}).tours <= 600 * PLANCHER * 1.001;
}
export function choisirAugmenteBot(j, offres, rand = Math.random) {
  const g = GOUTS[j.strategie] || [];
  const poids = offres.map(id => (AUGMENTE[id].tags.some(t => g.includes(t)) ? 2 : 1));
  // 19/12 (bug des bots Hydre) : un bot ne prend pas une augmente qui ferait tomber sa rotation au plancher (Jumelle sur un Engrenage double :
  // 1 − 2 × 0,61 de tr/min). Ancien : globalThis.__HYDRE_AVANT_19_12 = true
  if (!globalThis.__HYDRE_AVANT_19_12) offres.forEach((id, i) => { if (casseRotation(j, id)) poids[i] = 0; });
  if (!poids.some(p => p > 0)) poids.fill(1);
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
  if (f.double != null) for (const [s, v] of Object.entries(niveauxPiece(PIECE['engrenage-double'], 1))) pts[s] = (pts[s] || 0) + (s === 'multi' ? v : v * f.double); // f.double = part des malus de l'Engrenage double (19/12 : Jumelle 0 = +1 toupie sans malus ; avant : `if (f.double)`)
  if (f.jumelle) pts.jumelle = (pts.jumelle || 0) + f.jumelle; // 19/12 : nombre de Jumelles (stats ÷ DIVISEUR_JUMELLE, stats.js)
  if (Object.keys(pts).length) { j.niveaux = { ...(j.niveaux || {}) }; for (const [s, v] of Object.entries(pts)) j.niveaux[s] = (j.niveaux[s] || 0) + v; noterPoints(j, id, pts); }
  if (f.pv) { j.vies += f.pv; j.pvMax = (j.pvMax || j.vies) + Math.max(0, f.pv); noter(j, id, f.pv > 0 ? 'pvGagnes' : 'pvPerdus', Math.abs(f.pv)); }
  if (f.argent) noter(j, id, 'argent', f.argent);
  if (f.polissage) for (const [p, k] of Object.entries(j.nivPieces || {})) if (PIECE[p]) for (const [s, v] of Object.entries(niveauxPiece(PIECE[p], k))) if (v < 0 && s !== 'multi') { j.niveaux = { ...(j.niveaux || {}) }; j.niveaux[s] = (j.niveaux[s] || 0) - v * f.polissage; }
  if (f.forge) j.nivPieces = Object.freeze(Object.fromEntries(Object.entries(j.nivPieces || {}).map(([p, k]) => [p, PIECE[p] ? Math.min(nivMaxPiece(PIECE[p]), k + f.forge) : k])));
  if (f.bouclier) { e.bouclier = [...(e.bouclier || []), ...Array(f.bouclier.charges).fill(f.bouclier.mult)]; (e.bouclierIds ||= []).push(...Array(f.bouclier.charges).fill(id)); }
  if (f.sursis) e.sursis = (e.sursis || 0) + 1;
  if (f.esquive) e.esquive = [...(e.esquive || []), ...f.esquive];
  if (f.phenix) { e.phenix = [...(e.phenix || []), f.phenix]; (e.phenixIds ||= []).push(id); }
  if (f.gratuits) e.gratuits = (e.gratuits || 0) + f.gratuits;
  if (f.placement) (e.placements ||= []).push({ id, reste: f.placement.manches, argent: f.placement.argent });
  if (f.mission) (e.missions ||= []).push({ id, ...f.mission, depart: { tues: j.tuesTotal || 0, victoires: j.victoires || 0, achats: e.achats || 0 }, faite: false });
  if (f.parCafard && e.tuesVus == null) e.tuesVus = j.tuesTotal || 0; // prime par cafard : compte à partir de maintenant
  if (f.mise) e.mise = { ...f.mise };
  return f.argent || 0;
}

// Prix en boutique : réductions, achats gratuits
export const prixAug = (j, prix) => (prix == null ? prix : aug(j).etat.gratuits > 0 ? 0 : VALEURS_FIXES() ? Math.max(1, Math.round(prix * inflation(j.achats) + plusAug(j, 'prix'))) /* 27/12 : −X 💰 par achat (jamais moins de 1) */ : Math.round(prix * modAug(j, 'prix') * inflation(j.achats))); // 17/12 : × inflation (boutique.js)
export function apresAchat(j) { const e = aug(j).etat; if (e.gratuits > 0) e.gratuits--; e.achats = (e.achats || 0) + 1; }
export const relancesGratuites = j => modAug(j, 'relances');

// PV d'un duel : gagnant g (peut être null : égalité), perdant p, dégâts de base. Applique Tout ou rien, Bouée, Sursis,
// Vampire. Renvoie les PV réellement retirés au perdant (et des messages pour le bilan).
export function infliger(g, p, base) {
  const eg = g ? aug(g).etat : null, rev = g && eg.revanche ? modAug(g, 'revanche') : 1; // Revanche : armée par une défaite, servie à la victoire suivante
  if (g) eg.revanche = false;
  const mg = g ? modAug(g, 'pvInfliges') : 1, mp = modAug(p, 'pvRecus');
  let d = Math.round(base * mg * rev * mp);
  if (VALEURS_FIXES()) { // 27/12 : +X PV (Tout ou rien, Revanche…) et +X PV reçus (Parieur…) qui s'additionnent ; jamais moins de 0
    const pg = g ? plusAug(g, 'pvInfliges') : 0, pr = g && rev > 1 ? (rev - 1) * AUG_REF.pv : 0, pp = plusAug(p, 'pvRecus');
    d = Math.max(0, Math.round(base + pg + pr + pp));
    if (g && pg) partager(g, 'pvInfliges', Math.abs(pg), 'pvBonus');
    if (g && pr) partager(g, 'revanche', pr, 'pvBonus');
    if (pp > 0) partager(p, 'pvRecus', pp, 'pvPerdus');
  } else {
  if (g && mg !== 1) partager(g, 'pvInfliges', base * mp * rev * (1 - 1 / mg) * (mg > 1 ? 1 : -1), 'pvBonus'); // 17/12 soir : apport des augmentes
  if (g && rev > 1) partager(g, 'revanche', base * mp * mg * (1 - 1 / rev), 'pvBonus');
  if (mp > 1) partager(p, 'pvRecus', base * mg * rev * (1 - 1 / mp), 'pvPerdus');
  }
  const e = aug(p).etat, notes = rev > 1 ? ['revanche'] : [];
  if (g && e.mise) { d += e.mise.perte || 0; noter(p, aug(p).ids.find(id => AUGMENTE[id]?.fx?.mise), 'pvPerdus', e.mise.perte || 0); e.mise = null; notes.push('mise-perdue'); } // Mise perdue : PV en plus
  const idEsq = aug(p).ids.find(id => AUGMENTE[id]?.fx?.esquive);
  if (g && e.esquive?.length) { const m = e.esquive.shift(), d0 = d; d = Math.round(d * m); noter(p, idEsq, d < d0 ? 'pvEvites' : 'pvPerdus', Math.abs(d0 - d)); notes.push(m === 0 ? 'esquive' : 'double'); }
  else if (g && e.bouclier?.length) { const d0 = d; d = Math.round(d * e.bouclier.shift()); noter(p, (e.bouclierIds || []).shift(), 'pvEvites', d0 - d); notes.push('bouclier'); }
  if (e.sursis > 0 && p.vies - d <= 0) { e.sursis--; notes.push('sursis'); noter(p, aug(p).ids.find(id => AUGMENTE[id]?.fx?.sursis), 'pvEvites', d); d = 0; }
  const plafond = Math.min(...fx(p).map(f => f.plafond ?? Infinity)); // Sang-froid, Rempart
  if (g && d > plafond) { noter(p, aug(p).ids.find(id => AUGMENTE[id]?.fx?.plafond === plafond), 'pvEvites', d - plafond); d = plafond; notes.push('plafond'); }
  p.vies -= d;
  if (g && modAug(p, 'revanche')) e.revanche = true;
  for (const j of [g, p]) if (j) for (const id of aug(j).ids) { const f = AUGMENTE[id]?.fx; if (f?.croissance) { j.niveaux = { ...(j.niveaux || {}) }; for (const [s, v] of Object.entries(f.croissance)) j.niveaux[s] = (j.niveaux[s] || 0) + v; noterPoints(j, id, f.croissance); } } // Croissance : après chaque duel
  if (g && d > 0) { const v = modAug(g, 'vampire'); if (v) { const soin = Math.round(d * v); g.vies = Math.min(g.pvMax || g.vies + soin, g.vies + soin); if (soin) { notes.push('vampire'); partagerSomme(g, 'vampire', soin, 'pvGagnes'); } } }
  if (g) { g.victoires = (g.victoires || 0) + 1; g.serie = (g.serie || 0) + 1; }
  p.serie = 0;
  return { degats: d, notes };
}
// Résultat d'un duel pour l'argent des augmentes (Prime de victoire, Mauvais perdant) : renvoie l'argent gagné
export function argentDuel(j, gagne) {
  const e = aug(j).etat; let g = gagne === true ? modAug(j, 'duelGagne') : gagne === false ? modAug(j, 'duelPerdu') : 0;
  if (gagne === true) partagerSomme(j, 'duelGagne', g, 'argent'); else if (gagne === false) partagerSomme(j, 'duelPerdu', g, 'argent'); // 17/12 soir : apport
  if (e.mise) { if (gagne === true) { g += e.mise.gain || 0; noter(j, aug(j).ids.find(id => AUGMENTE[id]?.fx?.mise), 'argent', e.mise.gain || 0); } e.mise = null; } // Mise : gagnée au prochain duel gagné (égalité : annulée)
  return g;
}

// Avant de déclarer un joueur éliminé : Phénix
export function sauverPhenix(j) {
  const e = aug(j).etat;
  if (j.vies <= 0 && e.phenix?.length) { j.vies = e.phenix.shift(); noter(j, (e.phenixIds || []).shift(), 'pvGagnes', j.vies); return true; }
  return false;
}

// Fin de manche (après revenus et intérêts) : Pluie d'or, Placements, Missions. argentFin = argent en fin de manche.
// Renvoie { argent, faites: [ids des missions réussies] }.
export function finMancheAug(j, argentFin) {
  const e = aug(j).etat; let g = modAug(j, 'parManche'); const faites = []; partagerSomme(j, 'parManche', g, 'argent');
  const pc = modAug(j, 'parCafard'); if (pc) { const v = Math.round(pc * ((j.tuesTotal || 0) - (e.tuesVus || 0))); g += v; partagerSomme(j, 'parCafard', v, 'argent'); e.tuesVus = j.tuesTotal || 0; } // prime par cafard écrasé
  const regen = modAug(j, 'regen'); if (regen && j.vies > 0) { const v0 = j.vies; j.vies = Math.min(Math.max(j.pvMax || 0, j.vies), j.vies + regen); partagerSomme(j, 'regen', j.vies - v0, 'pvGagnes'); } // Régénération (jusqu'aux PV max)
  for (const id of aug(j).ids) { const f = AUGMENTE[id]?.fx; if (f?.loterie && Math.random() < f.loterie.chance) { g += f.loterie.argent; (e.lots ||= 0); e.lots++; noter(j, id, 'argent', f.loterie.argent); } } // Loterie
  const cr = modAug(j, 'croissant'); if (cr) { e.croissant = (e.croissant || 0) + 1; const v = cr * e.croissant + (e.croissantReste || 0), ent = Math.floor(v + 1e-9); e.croissantReste = v - ent; g += ent; partagerSomme(j, 'croissant', ent, 'argent'); } // revenu qui grandit à chaque manche ; 16/12 nuit : la fraction s'accumule (0,7 💰 → 0, 1, 2, 2, 3…) ; avant : g += cr * e.croissant
  const ret = modAug(j, 'retard'); if (ret && j.vies < (j.pvMax || 100) / 2) { g += ret; partagerSomme(j, 'retard', ret, 'argent'); } // Outsider : quand on est en difficulté
  for (const pl of e.placements || []) if (pl.reste > 0 && --pl.reste === 0) { g += pl.argent; noter(j, pl.id || aug(j).ids.find(id => AUGMENTE[id]?.fx?.placement), 'argent', pl.argent); }
  for (const m of e.missions || []) {
    if (m.faite) continue;
    const ok = m.quoi === 'argent' ? argentFin + g >= m.seuil
      : m.quoi === 'tues' ? (j.tuesTotal || 0) - m.depart.tues >= m.seuil
      : m.quoi === 'victoires' ? (j.victoires || 0) - m.depart.victoires >= m.seuil
      : m.quoi === 'serie' ? (j.serie || 0) >= m.seuil
      : m.quoi === 'achats' ? (e.achats || 0) - (m.depart.achats || 0) >= m.seuil : false;
    if (!ok) continue;
    m.faite = true; faites.push(m.id); g += m.argent || 0; noter(j, m.id, 'argent', m.argent || 0); if (m.points) noterPoints(j, m.id, m.points);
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
