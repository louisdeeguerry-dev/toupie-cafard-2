// 28/12 : contrôle du réglage « un achat commun = le même % pour toutes les stats » (docs/REGLAGE-25.md). Calcul seul, sans Chrome.
// Usage : node tests/equilibrage/reglage-25.mjs [true | proche | '{"elan":[25,0.58]}'] ; sans argument : le jeu d'aujourd'hui.
const v = process.argv[2]; if (v) globalThis.__REGLAGE_25 = v === 'true' ? true : v[0] === '{' ? JSON.parse(v) : v;
const P = await import('../../src/data/pieces.js'), S = await import('../../src/stats.js'), B = await import('../../src/data/boutique.js'), { AUGMENTES } = await import('../../src/data/augmentes.js');
const V = { elan: s => s.vitesse * 100, pouce: s => s.pouce * S.elanDeBase() * 100, precision: s => s.parfait * 100, puissance: s => s.tours, tirelire: s => s.tauxInteret * 100, diametre: s => s.rayon * 200, prime: s => 1.5 + s.primePlus, lames: s => s.lames, poids: s => s.masse, glisse: s => s.perteDepl * 100, rebond: s => s.rebond * 100, equilibre: s => s.seuilChute * 100, endurance: s => s.perte * 100, inertie: s => s.inertie };
const base = S.calculer({}), nivMax = p => Object.values(P.DEPART).includes(p.id) ? 1 : P.nivMaxPiece(p), n = (x, d = 2) => x.toFixed(d).replace('.', ',');
console.log('| stat | POINT | prix | 1er lot | base → achat | gain | temps sans choc | pièces : pire / meilleur | points des pièces |\n|---|---|---|---|---|---|---|---|---|');
for (const [s, f] of Object.entries(V)) { const v0 = f(base), t = S.calculer({ [s]: 3 }); let lo = 0, hi = 0;
  for (const sl of P.SLOTS) { const e = P.PIECES.filter(p => p.slot === sl.id).map(p => P.niveauxPiece(p, nivMax(p))[s] || 0); lo += Math.min(...e); hi += Math.max(...e); }
  const a = x => f(S.calculer({ [s]: x, ...(x < 0 && s === 'precision' ? { precisionMalus: x } : {}) })) / v0;
  console.log(`| ${s} | ${n(P.POINT[s], 4)} | × ${n(P.prixPropre(s))} | ${B.paquet(B.AMELIO[s], 0).prix} 💰 | ${n(v0)} → ${n(f(t))} | ${n((f(t) / v0 - 1) * 100, 1)} % | +${n(S.tempsRotation(t) - S.tempsRotation(base))} s | × ${n(a(lo))} / × ${n(a(hi))} | ${n(lo, 1)} / ${n(hi, 1)} |`); }
const esc = S.calculer(AUGMENTES.find(a => a.id === 'escargot').fx.points), kam = S.calculer(AUGMENTES.find(a => a.id === 'kamikaze').fx.points), bl = S.calculer({ blocage: 100 });
console.log(`\nMême effet attendu quel que soit le réglage : Escargot blindé ${n(esc.vitesse * 100)} cm/s, ${n(esc.perte * 100, 3)} %/s ; Kamikaze ${n(kam.tours, 1)} tr/min, ${n(kam.perte * 100, 3)} %/s ; 100 points de Blocage ${n(bl.perte * 100, 3)} %/s.`);
