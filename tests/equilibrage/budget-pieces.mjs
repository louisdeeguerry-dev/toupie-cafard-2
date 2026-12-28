// Test du BUDGET des pièces (3/12, Louis) : quelle que soit la combinaison de l'atelier, on ne gagne jamais de stats.
// Chaque stat vaut un nombre de POINTS par niveau (IMPACT dans src/data/pieces.js : 1 niveau de Poids = 1,6 point,
// 1 niveau d'Élan = 1,3 point…). Chaque pièce doit faire PERDRE exactement autant de points qu'elle en fait GAGNER.
// Les niveaux de toutes les pièces s'additionnent AVANT d'être convertis en grammes, tours/min, % : deux pièces aux
// effets opposés s'annulent donc exactement (−5 g puis +5 g = 0 g), et aucune toupie ne peut battre la toupie de base
// sur toutes les stats à la fois : il y a toujours un compromis.
// Vérifie :
//  1. chaque pièce, à chaque niveau (1 à 5) : points gagnés = points perdus (à 0,1 % près) ;
//  2. aucun malus sur une stat « à 0 par défaut » (Critique, Feu, Arc…) : on ne peut pas perdre ce qu'on n'a pas (malus gratuit) ;
//  3. planchers (Nid ≥ −9) : même en cumulant les pires malus au niveau 5, on reste au-dessus, sinon une partie du malus serait gratuite ;
//  4. TOUTES les combinaisons de l'atelier (1 pièce par emplacement) au niveau 1, puis 200 000 combinaisons à niveaux au hasard :
//     bilan en points = 0, et aucune ne domine la toupie de base (toutes les stats ≥ base et au moins une au-dessus).
// Usage : node tests/equilibrage/budget-pieces.mjs
import { PIECES, SLOTS, niveauxPiece, nivMaxPiece, PENTES, PENTE_GLOBALE, POINT, PIECES_PLANCHER } from '../../src/data/pieces.js';
// 15/12 (Louis : POINTS FIXES) : tout est en points, un point vaut un point. Seule exception : l'Engrenage double (+1 toupie, malus
// FIXÉS, 5/12) : son point de Multi-lancer vaut exactement ses malus.
// 4/12 : avec les COURBES de valeur mesurées (VALEUR_STATS), l'égalité gain = perte se vérifie au niveau 5 (niveau de jeu),
// en places ; les combinaisons ne s'additionnent plus exactement (courbes dégressives) : leur bilan est seulement affiché.
import { STAT, calculer } from '../../src/stats.js';
// le test porte sur le budget théorique des pièces (niveauxBudget)
for (const p of PIECES) if (p.niveauxBudget) p.niveaux = { ...p.niveauxBudget };

const EPS = 1e-6;
const DOUBLE = PIECES.find(p => p.niveaux.multi), W_MULTI = -Object.entries(niveauxPiece(DOUBLE, 1)).reduce((t, [st, v]) => t + (st !== 'multi' && v < 0 ? v : 0), 0);
const poids = s => s === 'multi' ? W_MULTI : 1;
const points = n => { let g = 0, p = 0; for (const [s, v] of Object.entries(n)) v > 0 ? (g += v * poids(s)) : (p -= v * poids(s)); return { g, p }; };
let erreurs = 0;
const ko = msg => { erreurs++; console.log('❌', msg); };

// 1 + 2
for (const pc of PIECES) {
  for (let k = 1; k <= nivMaxPiece(pc); k++) {
    const { g, p } = points(niveauxPiece(pc, k));
    if (Math.abs(g - p) > 0.001 * Math.max(g, p)) ko(`${pc.id} niv ${k} : gagne ${g.toFixed(3)} pts, perd ${p.toFixed(3)} pts`);
  }
  for (const [s, v] of Object.entries(pc.niveaux)) if (v < 0 && STAT[s]?.special) ko(`${pc.id} : malus sur « ${STAT[s].nom} », stat à 0 par défaut (malus gratuit)`);
}
// 3
const PLANCHERS = { nid: -9 };
for (const [s, min] of Object.entries(PLANCHERS)) {
  const pire = SLOTS.reduce((a, sl) => a + Math.min(0, ...PIECES.filter(p => p.slot === sl.id).map(p => niveauxPiece(p, nivMaxPiece(p))[s] || 0)), 0);
  if (pire < min - EPS) ko(`${s} : les pires malus cumulés font ${pire.toFixed(2)}, sous le plancher ${min} (malus en partie gratuit)`);
  else console.log(`✔ ${s} : pires malus cumulés ${pire.toFixed(2)} ≥ plancher ${min}`);
}
// 3 bis (8/12, Louis : minimum 1 %) : même avec le PIRE assortiment, aucune stat ne tombe sous 1 % (× (1 + a·L) ≥ 0,01), jamais négative
{ const champ = { diametre: 'rayon', poids: 'masse', lames: 'lames', puissance: 'tours', elan: 'vitesse', prime: 'prime', pouce: 'pouce' }, base = calculer({});
  // 17/12 (essai __DIAMETRE_SURFACE) : le diamètre grandit en SURFACE (rayon × √(1 + a·L)) : on compare le carré du rapport des rayons
  const carre = st => st === 'diametre' && !globalThis.__ANCIEN_17_12 && globalThis.__DIAMETRE_SURFACE ? 2 : 1;
  for (const [st, c] of Object.entries(champ)) if (Math.abs((calculer({ [st]: 1 / (POINT[st] ?? 1) })[c] / base[c]) ** carre(st) - 1 - PENTES[st] * PENTE_GLOBALE) > 1e-9) ko(`PENTES.${st} (${PENTES[st]}) ≠ pente réelle de stats.js`);
  if (!PIECES_PLANCHER) console.log('✔ 29/12 : le cumul des pièces peut passer sous 0 (bornes de la physique : tests/pieces-sous-zero.mjs)');
  else for (const [st, a] of Object.entries(PENTES)) {
    const pire = SLOTS.reduce((t, sl) => t + Math.min(0, ...PIECES.filter(p => p.slot === sl.id).map(p => niveauxPiece(p, nivMaxPiece(p))[st] || 0)), 0);
    const x = 1 + a * PENTE_GLOBALE * (POINT[st] ?? 1) * pire; if (x < 0.01 - 1e-9) ko(`${st} : le pire assortiment donne × ${x.toFixed(3)} (sous 1 %)`);
  }
  if (PIECES_PLANCHER) console.log('✔ aucune stat ne tombe sous 1 % avec le pire assortiment (jamais négative)'); }
// 4
const parSlot = SLOTS.map(sl => PIECES.filter(p => p.slot === sl.id));
const stats = [...new Set(PIECES.flatMap(p => Object.keys(p.niveaux)))];
let combis = 0, pireBilan = 0, dominees = 0, exemple = null;
function verifier(choix, niv) {
  const tot = Object.fromEntries(stats.map(s => [s, 0]));
  choix.forEach((p, i) => { for (const [s, v] of Object.entries(niveauxPiece(p, niv[i]))) tot[s] += v; });
  const { g, p } = points(tot);
  pireBilan = Math.max(pireBilan, g - p);
  const vals = Object.values(tot);
  if (vals.every(v => v >= -EPS) && vals.some(v => v > 1e-4)) { dominees++; exemple ||= choix.map((p, i) => `${p.id} niv ${niv[i]}`).join(' + '); }
  combis++;
}
const un = parSlot.map(() => 1);
(function rec(i, choix) { if (i === parSlot.length) return verifier(choix, un); for (const p of parSlot[i]) rec(i + 1, [...choix, p]); })(0, []);
const nbN1 = combis;
for (let t = 0; t < 200000; t++) {
  const choix = parSlot.map(l => l[Math.floor(Math.random() * l.length)]);
  verifier(choix, choix.map(p => 1 + Math.floor(Math.random() * nivMaxPiece(p))));
}
console.log(`✔ ${nbN1.toLocaleString('fr-FR')} combinaisons au niveau 1 + 200 000 à niveaux au hasard`);
console.log(`  plus gros bilan positif : ${pireBilan.toExponential(2)} point (0 = parfait)`);
if (pireBilan > 1e-6) ko(`une combinaison gagne ${pireBilan.toFixed(4)} point`);
if (dominees) ko(`${dominees} combinaisons meilleures que la toupie de base sur toutes les stats, ex. : ${exemple}`);
console.log(erreurs ? `\n${erreurs} problème(s)` : '\n✅ Aucune combinaison ne gagne de stats : chaque pièce est un vrai compromis.');
process.exit(erreurs ? 1 : 0);
