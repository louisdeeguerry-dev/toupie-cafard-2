// Tournoi RAPIDE des stratégies de bots (7/12, Louis : « des stratégies pour chaque toupie, puis équilibrer les toupies entre elles »).
// Des parties complètes à 8 bots, chacun avec une stratégie de src/data/strategies.js (pièces de la stratégie, niveau de pièce
// NIV), jouées avec le modèle SANS PHYSIQUE des bots du jeu (bots.js : jouerLancerBot, finMancheBot, duelSimule).
// Sortie : place moyenne, % de top 1 / top 4, argent dépensé et intérêts touchés, par stratégie (cible équilibrée : 4,5).
// ⚠️ Modèle de duel simplifié (forceDuel) : pour l'équilibrage final, refaire avec la vraie physique (tests/monte-carlo.js
// STRATEGIES=1, session Cloud). Ce tournoi sert à repérer vite ce qui est trop fort ou trop faible.
// Usage : node tests/equilibrage/tournoi-strategies.mjs [parties = 400] [niveau des pièces = 3] [reste = jeu|reel]
//   reste = jeu  : PV perdus entre bots comme dans le jeu (resteSimule : 2 à 10 % → souvent le minimum de 5 PV)
//   reste = reel : 20 à 70 % (ordre de grandeur des vrais duels joués)
if (process.env.PENTE) globalThis.__PENTE_GLOBALE = +process.env.PENTE;
if (process.env.POINT) globalThis.__POINT = JSON.parse(process.env.POINT); // 15/12 : essayer une table POINT sans toucher au fichier
const { PARTIE } = await import('../../src/config.js');
const { creerBot, jouerLancerBot, finMancheBot, duelSimule } = await import('../../src/bots.js');
const { STRATEGIES, piecesDe } = await import('../../src/strategies.js');
const { pvDepart, statsToupie } = await import('../../src/stats.js');
const N = +(process.argv[2] || 400), NIV = +(process.argv[3] || 3), RESTE = process.argv[4] || 'jeu';
const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reste = () => (RESTE === 'reel' ? 0.2 + Math.random() * 0.5 : 0.02 + Math.random() * 0.08);
const degats = (r, e) => Math.round(Math.max(PARTIE.degatsMin, 100 * r) * PARTIE.multDegats(e));
const lancersEtape = e => (e >= PARTIE.etapeCourte ? 2 : 3);

const res = Object.fromEntries(STRATEGIES.map(s => [s.id, { parties: 0, places: 0, top1: 0, top4: 0, depense: 0, interets: 0, etapeSortie: 0, toupies: 0, gains: 0, tues: 0, lancers: 0 }]));
for (let g = 0; g < N; g++) {
  // 8 bots, stratégies tirées au hasard (chacune joue à peu près autant de parties)
  const joueurs = Array.from({ length: PARTIE.joueurs }, (_, i) => {
    const strat = STRATEGIES[(g * PARTIE.joueurs + i) % STRATEGIES.length];
    const b = creerBot('B' + i);
    b.equipe = piecesDe(strat, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, NIV]));
    b.vies = b.pvMax = pvDepart(PARTIE.pv, b.equipe, b.nivPieces);
    b.strategie = strat.id; b.argent = PARTIE.argentSansTerrain; b.terrain = 'aucun'; b.habilete = 0.6; b.depense = 0; b.interetsTouches = 0;
    return b;
  });
  const vivants = () => joueurs.filter(j => !j.elimine);
  let manche = 0, e = 1;
  for (; e <= 40 && vivants().length > 1; e++) {
    for (let l = 1; l <= lancersEtape(e); l++) { for (const b of vivants()) { jouerLancerBot(b, l, e); finMancheBot(b, ++manche, e); } }
    const v = melanger(vivants());
    for (let i = 0; i + 1 < v.length; i += 2) (duelSimule(v[i], v[i + 1]) === v[i] ? v[i + 1] : v[i]).vies -= degats(reste(), e);
    if (v.length % 2) v[v.length - 1].vies -= 0; // exempt
    for (const b of vivants()) finMancheBot(b, ++manche, e);
    const tombes = vivants().filter(j => j.vies <= 0);
    const place = vivants().length - tombes.length + 1;
    // à égalité de chute : le plus de PV négatifs perd la meilleure place
    tombes.sort((a, b) => b.vies - a.vies).forEach((j, k) => { j.elimine = true; j.place = place + k; j.etapeSortie = e; });
  }
  for (const j of vivants()) { j.place = 1; j.etapeSortie = e; }
  for (const j of joueurs) { const r = res[j.strategie]; r.parties++; r.places += j.place; r.top1 += j.place === 1; r.top4 += j.place <= 4; r.depense += j.depense; r.interets += j.interetsTouches; r.etapeSortie += j.etapeSortie; r.toupies += statsToupie(j.equipe, j.niveaux, j.nivPieces).toupies; r.gains += j.gainsCafards || 0; r.tues += j.tuesTotal || 0; r.lancers += j.lancers || 0; }
}
console.log(`${N} parties à ${PARTIE.joueurs} bots · pièces niveau ${NIV} · PV entre bots : ${RESTE === 'reel' ? '20-70 % (réaliste)' : '2-10 % (comme le jeu)'} · cible équilibrée : place 4,5`);
console.log('Stratégie            place  top1   top4   💰 dépensés  intérêts  étape de sortie  toupies (fin)  💰/lancer  cafards/lancer');
for (const s of [...STRATEGIES].sort((a, b) => res[a.id].places / res[a.id].parties - res[b.id].places / res[b.id].parties)) {
  const r = res[s.id], n = r.parties || 1;
  console.log(`${(s.nom + ' (' + s.id + ')').padEnd(20).slice(0, 20)} ${(r.places / n).toFixed(2).padStart(5)} ${(100 * r.top1 / n).toFixed(0).padStart(4)} % ${(100 * r.top4 / n).toFixed(0).padStart(4)} %  ${(r.depense / n).toFixed(0).padStart(10)}  ${(r.interets / n).toFixed(0).padStart(8)}  ${(r.etapeSortie / n).toFixed(1).padStart(8)}  ${(r.toupies / n).toFixed(2).padStart(12)}  ${(r.gains / Math.max(1, r.lancers)).toFixed(1).padStart(9)}  ${(r.tues / Math.max(1, r.lancers)).toFixed(1).padStart(14)}`);
}
