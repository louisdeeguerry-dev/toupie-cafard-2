// 25/12 (Équilibreur) : SUCCÈS du début (docs/SUCCES.md) : pièces et emplacements remplacés après N parties, sans succès et avec 3 dosages
// de boîtes. Parties simulées SANS PHYSIQUE (mêmes modèles que bots-rang.mjs : 1 joueur + 7 bots, partie normale).
// Hypothèses : 3 parties par jour, missions du jour et de la semaine jouées, écrous dépensés en paquets à 100 dès que possible ;
// lancers PARFAIT : 1 par partie (débutant), 2 (moyen), repère de missions.js ; gobelins dorés : 1 % des tués (0 % sans Chance). Usage : node tests/equilibrage/succes.mjs [joueurs = 2000] [debutant|moyen]
import { PARTIE } from '../../src/config.js';
import { creerBot, jouerLancerBot, finMancheBot, duelSimule } from '../../src/bots.js';
import { STRATEGIES, piecesDe } from '../../src/strategies.js';
import { PIECES, SLOTS, DEPART, RARETES, tirerBoite, GARANTIE_LEGENDAIRE } from '../../src/data/pieces.js';
import { recompenser } from '../../src/progression.js';
import { pvDepart } from '../../src/stats.js';
const N = +(process.argv[2] || 2000), ALEA = Math.random, hasard = a => a[Math.floor(ALEA() * a.length)];
const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(ALEA() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// ---- 1. Ce que rapporte une partie (place, gobelins, duels gagnés, achats, or)
function partie(type) {
  const js = Array.from({ length: PARTIE.joueurs }, (_, i) => creerBot('B' + i)), moi = js[0], strat = type === 'moyen' ? hasard(STRATEGIES) : null;
  moi.equipe = strat ? piecesDe(strat, { ...DEPART }, () => ALEA() < 0.5) : { ...DEPART };
  moi.nivPieces = Object.fromEntries(Object.values(moi.equipe).map(id => [id, 1]));
  Object.assign(moi, { strategie: strat?.id || null, style: 'mixte', focus: null, habilete: type === 'moyen' ? 0.5 : 0.3, terrain: 'aucun', argent: PARTIE.argentSansTerrain, vies: pvDepart(PARTIE.pv, moi.equipe, moi.nivPieces) });
  let manche = 0, l = 0, duels = 0, tues = 0, achats = 0; const vivants = () => js.filter(j => !j.elimine);
  const fin = (b, e) => { const a = Object.values(b.achats || {}).reduce((x, y) => x + y, 0); finMancheBot(b, manche, e); if (b === moi) achats += Object.values(b.achats || {}).reduce((x, y) => x + y, 0) - a; };
  for (let e = 1; e <= 40 && vivants().length > 1 && !moi.elimine; e++) {
    for (let k = e >= PARTIE.etapeCourte ? 2 : 3; k > 0; k--) { l++; manche++; for (const b of vivants()) { const t = jouerLancerBot(b, l, e); if (b === moi) tues += t; fin(b, e); } }
    const v = melanger(vivants()); if (v.length % 2) v.push({ ...creerBot('F'), fantome: true, vies: 1e9 });
    for (let i = 0; i < v.length; i += 2) {
      const g = duelSimule(v[i], v[i + 1]), p = g === v[i] ? v[i + 1] : v[i], vrai = g === moi || p === moi, r = vrai ? Math.min(0.2, -0.034 * Math.log(1 - ALEA())) : 0.02 + ALEA() * 0.08;
      if (vrai && ALEA() < 0.15) { g.vies -= PARTIE.degatsMin; p.vies -= PARTIE.degatsMin; continue; } // égalité
      if (g === moi) duels++; p.vies -= Math.round(Math.max(PARTIE.degatsMin, 100 * r) * PARTIE.multDegats(e));
    }
    manche++; for (const b of vivants()) fin(b, e);
    const t = vivants().filter(j => j.vies <= 0).sort((a, b) => b.vies - a.vies), place = vivants().length - t.length + 1; t.forEach((j, i) => { j.elimine = true; j.place = place + i; });
  }
  return { place: moi.place || 1, tues, duels, achats, or: moi.gainsCafards || 0 };
}
// ---- 2. Les succès : [nom, événement, objectif, boîtes]. Louis (25/12) : « les récompenses sont toujours aléatoires, on gagne que des boîtes »
// États : tenue = emplacements avec une pièce gagnée, equiper = pièces équipées hors départ, doublon = une pièce en 2 exemplaires
export const SUCCES = [
  ['Premier tour de piste', 'partie', 1, 1], ['Bing !', 'duel', 1, 1], ['Dans le mille', 'parfait', 1, 1], ['Panier percé', 'achats', 10, 1],
  ['Gobe-gobelins', 'cafards', 150, 1], ['Jamais deux sans trois', 'partie', 3, 1], ['Mains dans le cambouis', 'equiper', 3, 1], ['Adieu, toupie de série', 'tenue', 6, 1],
  ['Cinq sur cinq', 'partie', 5, 1], ['Pépites sur pattes', 'dores', 3, 1], ['Double emploi', 'doublon', 1, 1], ['La cour des grands', 'top4', 1, 1],
  ['Cogneur', 'duel', 15, 1], ['Pilier de bureau', 'partie', 15, 1], ['Fléau des gobelins', 'cafards', 2000, 1], ['Le roi du bureau', 'victoire', 1, 1],
];
// Dosages comparés : boîtes par succès, dans l'ordre de la table
const DOSAGES = { sans: null, 'A (16)': SUCCES.map(() => 1), 'B (22)': [2, 2, 1, 1, 2, 2, 1, 1, 3, 1, 1, 1, 1, 1, 1, 1], 'C (30)': [3, 3, 2, 2, 3, 3, 2, 1, 3, 1, 1, 1, 1, 1, 1, 2] };
const SEM = [['partie', 10], ['cafards', 1200], ['duel', 25], ['parfait', 20], ['victoire', 2], ['top4', 5], ['ami', 3], ['dores', 60], ['boites', 5]];
const STYLES = [['lames', 'critique', 'elan', 'arc'], ['puissance', 'lames', 'elan'], ['inertie', 'poids', 'blocage', 'equilibre'], ['endurance', 'souffle', 'equilibre', 'inertie'], ['prime', 'chance', 'combo', 'nid', 'tirelire']];
const score = (p, st) => Object.entries(p.niveaux).reduce((a, [k, v]) => a + (st.includes(k) ? v : 0), 0), depart = new Set(Object.values(DEPART)), PID = Object.fromEntries(PIECES.map(p => [p.id, p]));
function suite(type, mode, parties, marques) {
  const s = { ecrous: 0, xp: 0, niveau: 1, rangPoints: 0, parties: 0, victoires: 0, boites: 4, col: {}, terrains: [], sans: 0 }, n = {}, faits = new Set(), res = {}; let offertes = 0;
  const ajoute = (e, k) => { n[e] = (n[e] || 0) + k; jour[e] = (jour[e] || 0) + k; sem[e] = (sem[e] || 0) + k; }; let jour = {}, sem = {}, semaine = melanger([...SEM]).slice(0, 3);
  const libres = () => SLOTS.filter(x => !Object.keys(s.col).some(id => PID[id].slot === x.id)), prend = id => { s.col[id] = (s.col[id] || 0) + 1; };
  const meilleur = () => Math.max(...STYLES.map(st => coherence(st))), coherence = st => SLOTS.filter(x => Object.keys(s.col).some(id => PID[id].slot === x.id && score(PID[id], st) > 0)).length;
  const ouvrir = () => { while (s.boites > 0 || s.ecrous >= 100) { if (s.boites > 0) s.boites--; else s.ecrous -= 100; const lot = tirerBoite(s.terrains, { garantie: s.sans >= GARANTIE_LEGENDAIRE - 1 }); s.sans = lot.rarete === 'legendaire' ? 0 : s.sans + 1; ajoute('boites', 1);
    if (lot.type === 'piece') prend(lot.piece.id); else if (lot.type === 'terrain') s.terrains.push(lot.terrain.id); else s.ecrous += lot.coffre.ecrous; } };
  const succes = () => { const D = DOSAGES[mode]; if (!D) return; for (let encore = true; encore;) { encore = false; const occ = 6 - libres().length; n.tenue = occ; n.equiper = occ; n.doublon = Object.values(s.col).some(v => v > 1) ? 1 : 0;
    for (const [k, [nom, e, obj]] of SUCCES.entries()) if (!faits.has(nom) && (n[e] || 0) >= obj) { faits.add(nom); encore = true; s.boites += D[k]; offertes += D[k]; ouvrir(); } } };
  ouvrir(); succes();
  for (let g = 1; g <= parties; g++) {
    if (g % 3 === 1) { jour = {}; s.ecrous += 10; } if (g % 21 === 1) { sem = {}; semaine = melanger([...SEM]).slice(0, 3); }
    const p = hasard(BANQUE[type]), avant = { j: { ...jour }, s: { ...sem } }; ajoute('partie', 1); ajoute('cafards', p.tues); ajoute('duel', p.duels); ajoute('achats', p.achats); ajoute('or', p.or); ajoute('dores', Math.round(p.tues * 0.01)); ajoute('parfait', type === 'moyen' ? 2 : 1);
    if (p.place <= 4) ajoute('top4', 1); if (p.place <= 3) ajoute('top3', 1); if (p.place === 1) ajoute('victoire', 1);
    s.boites += 0; recompenser(s, p.place, 'normale');
    if ((avant.j.or || 0) < 1000 && jour.or >= 1000) s.ecrous += 20; if (!avant.j.top3 && jour.top3) s.ecrous += 20;
    if (jour.or >= 1000 && jour.top3 && !jour.bonus) { jour.bonus = 1; let lot; do lot = tirerBoite(s.terrains); while (lot.type !== 'piece' || !['base', 'couronne', 'pointe', 'ame'].includes(lot.piece.slot)); prend(lot.piece.id); } // pieceDeToupie (missions.js)
    for (const [e, o] of semaine) if ((avant.s[e] || 0) < o && (sem[e] || 0) >= o) s.ecrous += 60;
    ouvrir(); succes(); ouvrir();
    if (marques.includes(g)) res[g] = { pieces: Object.values(s.col).reduce((a, b) => a + b, 0), empl: 6 - libres().length, coh: meilleur(), faits: faits.size, offertes, slots: Object.fromEntries(SLOTS.map(x => [x.id, !libres().includes(x)])) };
  }
  return res;
}
const BANQUE = {}, M = [1, 3, 5, 10, 30, 100];
for (const type of process.argv[3] ? [process.argv[3]] : ['debutant', 'moyen']) {
  BANQUE[type] = Array.from({ length: 1500 }, () => partie(type)); const moy = k => (BANQUE[type].reduce((a, p) => a + p[k], 0) / 1500).toFixed(1);
  console.log(`\n${type} : place ${moy('place')}, gobelins ${moy('tues')}, duels gagnés ${moy('duels')}, achats ${moy('achats')}, or ${moy('or')} par partie ; top 4 : ${(BANQUE[type].filter(p => p.place <= 4).length / 15).toFixed(0)} %`);
  for (const mode of Object.keys(DOSAGES)) {
    const L = Array.from({ length: N }, () => suite(type, mode, 100, M)), f = (g, k) => (L.reduce((a, r) => a + r[g][k], 0) / N).toFixed(1), pc = (g, t) => (100 * L.filter(r => t(r[g])).length / N).toFixed(0);
    console.log(`-- ${mode}\n` + M.map(g => `${g} p. : ${f(g, 'pieces')} pièces, ${f(g, 'empl')}/6, 5+ : ${pc(g, r => r.empl >= 5)} %, 6 : ${pc(g, r => r.empl === 6)} %, boîtes offertes ${f(g, 'offertes')}, ${f(g, 'faits')} succès`).join('\n')
      + '\nemplacements remplis à 5 p. : ' + SLOTS.map(x => `${x.id} ${pc(5, r => r.slots[x.id])} %`).join(', '));
  }
}
