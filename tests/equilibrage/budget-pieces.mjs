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
import { PIECES, SLOTS, niveauxPiece, poidsStat, nivMaxPiece, VALEUR_STATS, bilanValeur, PENTES, PENTE_GLOBALE } from '../../src/data/pieces.js';
// 4/12 : avec les COURBES de valeur mesurées (VALEUR_STATS), l'égalité gain = perte se vérifie au niveau 5 (niveau de jeu),
// en places ; les combinaisons ne s'additionnent plus exactement (courbes dégressives) : leur bilan est seulement affiché.
import { STAT, calculer } from '../../src/stats.js';
// le test porte sur le budget théorique des pièces (niveauxBudget)
for (const p of PIECES) if (p.niveauxBudget) p.niveaux = { ...p.niveauxBudget };

const EPS = 1e-6;
const points = n => { let g = 0, p = 0; for (const [s, v] of Object.entries(n)) v > 0 ? (g += v * poidsStat(s)) : (p -= v * poidsStat(s)); return { g, p }; };
let erreurs = 0;
const ko = msg => { erreurs++; console.log('❌', msg); };

// 1 + 2
for (const pc of PIECES) {
  for (let k = VALEUR_STATS && !pc.niveaux.multi ? nivMaxPiece(pc) : 1; k <= nivMaxPiece(pc); k++) {
    const { g, p } = VALEUR_STATS && !pc.niveaux.multi ? (b => ({ g: b.gain, p: b.perte }))(bilanValeur(niveauxPiece(pc, k))) : points(niveauxPiece(pc, k));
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
// 3 bis (8/12, protection des 20 % retirée) : pentes de stats.js vérifiées ; avec le PIRE assortiment, les stats PHYSIQUES restent > 0
// (malus en division) ; Précision, Prime, Combo, Tirelire peuvent devenir négatives (voulu par Louis)
{ const champ = { diametre: 'rayon', poids: 'masse', lames: 'lames', puissance: 'tours', elan: 'vitesse', prime: 'prime' }, base = calculer({});
  for (const [st, c] of Object.entries(champ)) if (Math.abs(calculer({ [st]: 1 })[c] / base[c] - 1 - PENTES[st] * PENTE_GLOBALE) > 1e-9) ko(`PENTES.${st} (${PENTES[st]}) ≠ pente réelle de stats.js`);
  const pire = {}; for (const st of Object.keys(PENTES).concat(['precision'])) pire[st] = SLOTS.reduce((t, sl) => t + Math.min(0, ...PIECES.filter(p => p.slot === sl.id).map(p => niveauxPiece(p, nivMaxPiece(p))[st] || 0)), 0);
  const c = calculer(pire);
  for (const k of ['rayon', 'masse', 'lames', 'tours', 'vitesse', 'perte', 'frottement', 'seuilChute', 'inertie', 'rebond']) if (!(c[k] > 0) || !isFinite(c[k])) ko(`${k} : ${c[k]} avec le pire assortiment (doit rester > 0)`);
  console.log(`✔ pire assortiment : stats physiques > 0 (masse ${c.masse.toFixed(1)} g, ${Math.round(c.tours)} tr/min, vitesse ${c.vitesse.toFixed(2)} m/s) ; négatives possibles : zone PARFAIT ${(c.parfait * 100).toFixed(1)} %, prime ×${c.prime.toFixed(2)}, intérêts ${(c.tauxInteret * 100).toFixed(1)} %`); }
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
if (pireBilan > 1e-6 && !VALEUR_STATS) ko(`une combinaison gagne ${pireBilan.toFixed(4)} point`);
if (dominees) ko(`${dominees} combinaisons meilleures que la toupie de base sur toutes les stats, ex. : ${exemple}`);
console.log(erreurs ? `\n${erreurs} problème(s)` : '\n✅ Aucune combinaison ne gagne de stats : chaque pièce est un vrai compromis.');
process.exit(erreurs ? 1 : 0);
