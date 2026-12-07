// Argent gagné EN JOUANT (7/12, Louis : « grosse phase d'équilibrage sur les toupies qui génèrent de l'argent : prime, tirelire, nid »).
// Modèle simple, sans physique : chaque manche contre les cafards, la toupie écrase K cafards (4 par défaut, la moyenne mesurée
// au Monte-Carlo du 3/12) ; le Nid ajoute des cafards et on suppose les écrasements PROPORTIONNELS au nombre de cafards
// (borne haute : en vrai un peu moins). Le joueur garde GARDE 💰 en réserve (il dépense le reste) : c'est ce qui nourrit la Tirelire.
// Compare, pour +L niveaux d'UNE stat (L = 3, 6, 12, comme les courbes de valeur), l'argent gagné en plus jusqu'à la manche M.
// Usage : node tests/equilibrage/argent-actif.mjs [manches = 24] [cafards par lancer = 4] [réserve gardée = 30]
// Les vraies valeurs (VALEUR_STATS) restent à mesurer au Monte-Carlo (session Cloud) : ce script sert à comparer les 3 stats entre elles.
if (process.env.PENTE) globalThis.__PENTE_GLOBALE = +process.env.PENTE;
const { calculer, interets } = await import('../../src/stats.js');
const { ECONOMIE, PARTIE, CAFARDS } = await import('../../src/config.js');
const { VALEUR_STATS, PENTE_GLOBALE } = await import('../../src/data/pieces.js');
const M = +(process.argv[2] || 24), K = +(process.argv[3] || 4), GARDE = +(process.argv[4] || 30);
// Étape de chaque manche contre les cafards : 3 manches puis duel ; 2 à partir de l'étape courte
const etapes = []; for (let e = 1; etapes.length < M; e++) for (let i = 0; i < (e >= PARTIE.etapeCourte ? 2 : 3); i++) etapes.push(e);
function partie(niv) {
  const s = calculer(niv); let a = PARTIE.argentSansTerrain, gagne = 0;
  for (let m = 0; m < M; m++) {
    const kills = K * (CAFARDS.capacite + s.nid) / CAFARDS.capacite;
    const g = kills * CAFARDS.prime * CAFARDS.primeEtape(etapes[m]) * s.prime + ECONOMIE.revenuManche + interets(a, s, ECONOMIE.interetPour);
    gagne += g; a = Math.min(a + g, Math.max(GARDE, a)); // dépense tout ce qui dépasse la réserve
  }
  return gagne;
}
const base = partie({});
console.log(`PENTE ${PENTE_GLOBALE} · ${M} manches (étapes 1 à ${etapes[M - 1]}) · ${K} cafards écrasés par lancer · réserve ${GARDE} 💰`);
console.log(`Toupie de départ : ${Math.round(base)} 💰 gagnés (${(base / M).toFixed(1)} 💰 par manche)\n`);
console.log('Stat       +L niv   💰 en plus   💰/manche   % en plus   VALEUR_STATS (places par niveau, mesurée)');
for (const st of ['prime', 'nid', 'tirelire']) for (const L of [3, 6, 12]) {
  const d = partie({ [st]: L }) - base, v = VALEUR_STATS?.[st];
  console.log(`${st.padEnd(10)} +${String(L).padEnd(6)} ${String(Math.round(d)).padStart(10)}   ${(d / M).toFixed(2).padStart(9)}   ${(100 * d / base).toFixed(1).padStart(8)} %   ${L === 3 ? (typeof v === 'number' ? v : JSON.stringify(v)) : ''}`);
}
