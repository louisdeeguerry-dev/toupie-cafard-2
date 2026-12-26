// 26/12 (Équilibreur, Louis : « la perte de vitesse atteint trop rapidement 0 % ») : jusqu'où montent les points d'Endurance en partie complète ?
// Parties à 8 bots (vraie boutique, revenus et duels du modèle des bots) ; 3 des 8 sont des spécialistes de la tenue, avec les meilleures pièces pour ça.
// Usage : [POINT='{"endurance":0.05}'] [ARGENT=3 : revenus des gobelins × 3 pour les spécialistes] node tests/equilibrage/etude-endurance.mjs [parties = 1000]
if (process.env.POINT) globalThis.__POINT = JSON.parse(process.env.POINT);
const { PARTIE } = await import('../../src/config.js'), { creerBot, jouerLancerBot, finMancheBot, duelSimule } = await import('../../src/bots.js'), { STRATEGIES, STRATEGIE, piecesDe } = await import('../../src/strategies.js');
const { statsToupie, niveauxToupie, pvDepart, calculer } = await import('../../src/stats.js'), { PIECES, SLOTS, niveauxPiece, NIVEAU_PIECE_MAX, POINT } = await import('../../src/data/pieces.js'), AUGM = await import('../../src/augmentes.js');
const N = +(process.argv[2] || 1000), ARGENT = +(process.env.ARGENT || 1), NIV = NIVEAU_PIECE_MAX;
const perte = p => 100 * calculer(p).perte, zero = id => { let n = 1; while (n < 5000 && perte({ [id]: n }) > 0) n++; return n; };
console.log('POINT.endurance', POINT.endurance, '| perte à 0/5/10/20/50/100/200 points :', [0, 5, 10, 20, 50, 100, 200].map(n => perte({ endurance: n }).toFixed(2)).join(' '), '| 0 % à', zero('endurance'), 'points d\'Endurance,', zero('inertie'), 'd\'Inertie');
const SPE = { endurance: ['endurance'], 'endurance + inertie': ['endurance', 'inertie'], 'endurance + inertie + blocage': ['endurance', 'inertie', 'blocage'] };
for (const [nom, achats] of Object.entries(SPE)) { const st = { id: 'spe-' + nom, nom, objectif: 'top4', pieces: {}, phases: [{ si: {}, achats, garde: 0, partMax: 1, seuil: 0, relances: 4 }] }; STRATEGIE[st.id] = st; }
const POIDS = { endurance: 1, inertie: 0.64, blocage: 0.05 }, note = (p, l) => { const n = niveauxPiece(p, NIV); return l.reduce((a, s) => a + (n[s] || 0) * POIDS[s], 0); };
const pieces = l => Object.fromEntries(SLOTS.map(sl => [sl.id, PIECES.filter(p => p.slot === sl.id).sort((a, b) => note(b, l) - note(a, l))[0].id]));
for (const [nom, l] of Object.entries(SPE)) { const e = pieces(l), n = niveauxToupie(e, {}, Object.fromEntries(Object.values(e).map(p => [p, NIV]))); console.log('pièces', nom, ':', l.map(s => `${s} ${(n[s] || 0).toFixed(1)}`).join(', '), `→ ${perte(n).toFixed(2)} %/s`); }
const lancers = e => (e >= PARTIE.etapeCourte ? 2 : 3), R = {}, melanger = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
for (let g = 0; g < N; g++) {
  const js = Array.from({ length: PARTIE.joueurs }, (_, i) => { const b = creerBot('B' + i), nom = Object.keys(SPE)[i], s = STRATEGIES[(g * 5 + i) % STRATEGIES.length]; b.equipe = nom ? pieces(SPE[nom]) : piecesDe(s, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, NIV])); b.vies = b.pvMax = pvDepart(PARTIE.pv, b.equipe, b.nivPieces); Object.assign(b, { strategie: nom ? 'spe-' + nom : s.id, spe: nom, argent: PARTIE.argentSansTerrain, terrain: 'aucun', habilete: 0.6, depense: 0, interetsTouches: 0 }); return b; });
  let m = 0, L = 0; const viv = () => js.filter(j => !j.elimine);
  for (let e = 1; e <= 40 && viv().length > 1; e++) {
    for (let l = 1; l <= lancers(e); l++) for (const b of viv()) { const a = b.argent; jouerLancerBot(b, L + l, e); if (b.spe) b.argent += (ARGENT - 1) * Math.max(0, b.argent - a); finMancheBot(b, ++m, e); } L += lancers(e);
    const v = melanger(viv()); for (let i = 0; i + 1 < v.length; i += 2) { const x = duelSimule(v[i], v[i + 1]), p = x === v[i] ? v[i + 1] : v[i]; AUGM.infliger(x, p, Math.round(Math.max(PARTIE.degatsMin, 2 + Math.random() * 8) * PARTIE.multDegats(e))); }
    for (const b of viv()) { finMancheBot(b, ++m, e); if (b.spe) { const n = niveauxToupie(b.equipe, b.niveaux, b.nivPieces); (R[b.spe] ||= []).push({ e, fin: 0, p: perte(n), n: SPE[b.spe].map(s => n[s] || 0), d: b.depense, g }); } }
    for (const j of viv()) if (j.vies <= 0) j.elimine = true;
  }
}
const q = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(p * l.length))];
for (const [nom, l] of Object.entries(R)) { console.log(`\n${nom} : étape | perte %/s médiane / 1 sur 100 / minimum | points médiane → maximum | 💰 dépensés médiane → max`);
  for (const e of [3, 5, 10, 15, 20, 30]) { const x = l.filter(r => r.e === e); if (x.length < 5) continue; const p = x.map(r => r.p); console.log(`  ${String(e).padStart(2)} (${x.length}) | ${[0.5, 0.01, 0].map(k => q(p, k).toFixed(2)).join(' / ')} | ${SPE[nom].map((s, i) => { const y = x.map(r => r.n[i]); return `${s} ${q(y, 0.5).toFixed(0)} → ${q(y, 1).toFixed(0)}`; }).join(', ')} | ${q(x.map(r => r.d), 0.5)} → ${q(x.map(r => r.d), 1)}`); }
  const parPartie = {}; for (const r of l) parPartie[r.g] = Math.min(parPartie[r.g] ?? 9, r.p); console.log('  parties où la perte tombe à 0 % :', (100 * Object.values(parPartie).filter(x => x <= 0).length / N).toFixed(1), '%'); }
