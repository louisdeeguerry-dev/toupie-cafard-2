// 27/12 (Équilibreur) : toupies complètes des stratégies (pièces niveau 3 + achats des bots) juste avant le duel des étapes demandées, sans élimination ni augmente.
// Sert à rejouer les duels en vraie physique (pouce.mjs, CHARGES=<fichier>). Usage : node tests/equilibrage/charges-etapes.mjs <sortie.json> [par case = 8] [étapes = 3,6,9]
import fs from 'node:fs';
const { PARTIE } = await import('../../src/config.js'), { creerBot, jouerLancerBot, finMancheBot, forceDuel, SIGMA_DUEL } = await import('../../src/bots.js'), { STRATEGIES, piecesDe } = await import('../../src/strategies.js'), { pvDepart, statsToupie } = await import('../../src/stats.js');
const [F, N = 8, E = '3,6,9'] = process.argv.slice(2), etapes = E.split(',').map(Number), charges = [], places = {};
for (const e0 of etapes) for (const st of STRATEGIES) {
  places[`${st.id} ${e0}`] = [charges.length, charges.length + +N - 1]; let dep = 0, tp = 0;
  for (let i = 0; i < N; i++) {
    const b = creerBot('B'); b.equipe = piecesDe(st, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, 3])); b.vies = b.pvMax = pvDepart(PARTIE.pv, b.equipe, b.nivPieces);
    b.strategie = st.id; b.argent = PARTIE.argentSansTerrain; b.terrain = 'aucun'; b.habilete = 0.6; b.depense = 0; b.interetsTouches = 0;
    let manche = 0, lc = 0;
    for (let e = 1; e <= e0; e++) { const n = e >= PARTIE.etapeCourte ? 2 : 3; for (let l = 1; l <= n; l++) { jouerLancerBot(b, lc + l, e); finMancheBot(b, ++manche, e); } lc += n; if (e < e0) finMancheBot(b, ++manche, e); }
    dep += b.depense; tp += statsToupie(b.equipe, b.niveaux, b.nivPieces).toupies; charges.push({ s: st.id, e: e0, eq: b.equipe, niv: b.nivPieces, pts: b.niveaux || {}, depense: b.depense, force: Math.log(forceDuel(b)) / SIGMA_DUEL });
  }
  console.log(e0, st.id.padEnd(12), 'dépensé', (dep / N).toFixed(0), 'toupies', (tp / N).toFixed(2), JSON.stringify(charges[charges.length - 1].pts));
}
fs.writeFileSync(F, JSON.stringify({ charges, places }).replace(/\},\{"s"/g, '},\n{"s"'));
