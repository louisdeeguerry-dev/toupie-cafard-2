// PREMIER COUP le plus violent possible (5/12, Louis) : la toupie la plus offensive de l'atelier (pièces au niveau 5, sans achats :
// Lames, Poids, Élan, Rotation au maximum) frappe la toupie la plus fragile (le moins d'Inertie, de Rotation et d'Équilibre).
// Formule du jeu (physics.js, frapperToupie), inchangée : Δω = K × vitesse d'impact × poids ÷ 20 g × Lames × tr/min ÷ 600 × Inertie de la cible.
// Vitesse d'impact = vitesses de lancer additionnées (face à face, lancers PARFAITS ×1,25) + parRotation × tr/min moyens ÷ 600.
// Vie perdue = Δω ÷ (tr/min de départ de la cible × (1 − seuil de chute)), comme la barre du duel. Objectif de Louis : ≤ ~60 %.
// Usage : node tests/equilibrage/premier-coup.mjs [nombre de niveaux ACHETÉS par stat d'attaque = 0]
if (process.env.PENTE) globalThis.__PENTE_GLOBALE = +process.env.PENTE; // essai d'une pente globale sans toucher au code
const { PIECES, SLOTS, niveauxPiece, nivMaxPiece } = await import('../../src/data/pieces.js');
const { calculer } = await import('../../src/stats.js');
const { COMBAT } = await import('../../src/config.js');
import { readFileSync } from 'fs';
// physics.js charge Three.js : on lit seulement ses réglages K et parRotation dans le fichier
const src = readFileSync(new URL('../../src/physics.js', import.meta.url), 'utf8');
const CHOC = { K: +src.match(/\bK: ([\d.]+)/)[1], parRotation: +src.match(/parRotation: ([\d.]+)/)[1] };

const { NIVEAU_ACHAT } = await import('../../src/data/boutique.js');
const ACHATS = +(process.argv[2] || 0) * NIVEAU_ACHAT, P = COMBAT.FACTEUR_PARFAIT; // achats → niveaux ; lancer parfait
const parSlot = SLOTS.map(sl => PIECES.filter(p => p.slot === sl.id).map(p => ({ p, n: niveauxPiece(p, nivMaxPiece(p)) })));
const somme = choix => { const t = {}; for (const { n } of choix) for (const [s, v] of Object.entries(n)) t[s] = (t[s] || 0) + v; return t; };
const avecAchats = (niv, stats) => { const r = { ...niv }; for (const s of stats) r[s] = (r[s] || 0) + ACHATS; return r; };
const base = calculer({});
const vI = (a, d) => a.vitesse * P + d.vitesse * P + CHOC.parRotation * (a.tours * P + d.tours * P) / 1200;
const coup = (a, d) => CHOC.K * vI(a, d) * (a.masse / 20) * a.lames * (a.tours * P / 600) * d.inertie;
const vie = (a, d) => coup(a, d) / (d.tours * P * (1 - d.seuilChute));
let meilA = null, meilD = null, sa = -1, sd = -1;
(function rec(i, choix) {
  if (i === parSlot.length) {
    const niv = somme(choix);
    const a = calculer(avecAchats(niv, ['lames', 'poids', 'elan', 'puissance'])), d = calculer(niv);
    const x = coup(a, base); if (x > sa) { sa = x; meilA = choix.map(c => c.p.id); }
    const y = vie(base, d); if (y > sd && !choix.some(c => c.p.niveaux.multi)) { sd = y; meilD = choix.map(c => c.p.id); } // (lanceur double à part : ses toupies sont fragiles exprès, il en a 2)
    return;
  }
  for (const c of parSlot[i]) rec(i + 1, [...choix, c]);
})(0, []);
const statsDe = ids => calculer(somme(ids.map(id => parSlot.flat().find(c => c.p.id === id))));
const A = calculer(avecAchats(somme(meilA.map(id => parSlot.flat().find(c => c.p.id === id))), ['lames', 'poids', 'elan', 'puissance'])), D = statsDe(meilD);
const pc = x => Math.round(x * 100) + ' %';
console.log(`Attaquant : ${meilA.join(', ')}${ACHATS ? ` (+${process.argv[2]} achats = +${ACHATS} niveaux en Lames, Poids, Élan, Rotation)` : ''}`);
console.log(`  ${Math.round(A.tours * P)} tr/min, ${A.vitesse * P >= 1 ? (A.vitesse * P).toFixed(2) : (A.vitesse * P).toFixed(2)} m/s, ${A.masse.toFixed(0)} g, Lames ×${A.lames.toFixed(2)}`);
console.log(`Cible : ${meilD.join(', ')}`);
console.log(`  ${Math.round(D.tours * P)} tr/min, seuil ${pc(D.seuilChute)}, Inertie ×${D.inertie.toFixed(2)} aux coups reçus`);
console.log(`Toupie de base contre toupie de base : ${pc(vie(base, base))} de vie au 1er coup`);
const dbl = calculer(niveauxPiece(PIECES.find(p => p.niveaux.multi), 1));
console.log(`Toupie de base contre une toupie du lanceur double : ${pc(vie(base, dbl))} · attaquant le plus fort contre elle : ${pc(vie(A, dbl))}`);
console.log(`PIRE 1er coup : ${pc(vie(A, D))} de vie (×2 avec un critique : ${pc(2 * vie(A, D))})`);
