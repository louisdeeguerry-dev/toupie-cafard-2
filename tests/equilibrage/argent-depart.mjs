// Argent de DÉPART (9/12, Louis : « passer le début à 15 ou 20 pour que le terrain ait un vrai coût, sans trop renforcer la Tirelire »).
// Modèle simple, sans physique (comme argent-actif.mjs) : pour chaque argent de départ D, on mesure
//  1) le poids de D dans l'argent disponible avant le 1er duel (3 manches contre les cafards) et en nombre d'achats de base ;
//  2) l'argent gagné en plus grâce à D par un joueur NORMAL (réserve gardée 30 💰) et par un THÉSAURISEUR (garde tout, n'écrase rien),
//     sans Tirelire et avec la toupie 100 % Tirelire niveau 5 (le pire cas pour la Tirelire).
// Usage : node tests/equilibrage/argent-depart.mjs [manches = 30]
const { calculer, niveauxToupie, interets } = await import('../../src/stats.js');
const { ECONOMIE, PARTIE, CAFARDS } = await import('../../src/config.js');
const { PIECES } = await import('../../src/data/pieces.js');
const M = +(process.argv[2] || 30), K = 4, GARDE = 30;
const DEPART = { pointe: 'pointe-standard', base: 'base-standard', couronne: 'couronne-standard', ame: 'ame-vide' };
const meilleure = slot => PIECES.filter(p => p.slot === slot).sort((a, b) => (b.niveaux.tirelire || 0) - (a.niveaux.tirelire || 0))[0].id;
const max = Object.fromEntries(['pointe', 'base', 'couronne', 'ame'].map(s => [s, meilleure(s)]));
const S = { sans: calculer(niveauxToupie(DEPART, {}, {})), tirelire: calculer(niveauxToupie(max, {}, Object.fromEntries(Object.values(max).map(id => [id, 5])))) };
const etapes = []; for (let e = 1; etapes.length < M; e++) for (let i = 0; i < (e >= PARTIE.etapeCourte ? 2 : 3); i++) etapes.push(e);
const gainCafards = (m, s) => K * CAFARDS.prime * CAFARDS.primeEtape(etapes[m]) * s.prime;
function normal(D, s) { let a = D, tot = 0; for (let m = 0; m < M; m++) { const g = gainCafards(m, s) + ECONOMIE.revenuManche + interets(a, s); tot += g; a = Math.min(a + g, Math.max(GARDE, a)); } return tot; }
function thesauriseur(D, s) { let a = D; for (let m = 0; m < M; m++) a += ECONOMIE.revenuManche + interets(a, s); return a; }
const avantDuel = D => D + [0, 1, 2].reduce((t, m) => t + gainCafards(m, S.sans) + ECONOMIE.revenuManche, 0);
const ACHAT = 3; // prix d'un niveau de stat de base au 1er achat (boutique.js : 3 + 2n + n²/4)
console.log(`Argent de départ actuel : ${PARTIE.argentSansTerrain} 💰 (terrain : ${PARTIE.argentAvecTerrain} 💰) · ${M} manches · ${K} cafards par lancer\n`);
console.log('Départ | % de l\'argent avant le 1er duel | achats de base | joueur normal : 💰 en plus (sans Tirelire / Tirelire niv 5) | thésauriseur sans jouer : total (sans / Tirelire niv 5)');
const ref = { n0: normal(0, S.sans), n5: normal(0, S.tirelire) };
for (const D of [8, 12, 15, 18, 20, 25]) {
  console.log(`${String(D).padStart(5)}  | ${(100 * D / avantDuel(D)).toFixed(0).padStart(4)} %` +
    `                         | ${(D / ACHAT).toFixed(1).padStart(4)}` +
    `           | +${Math.round(normal(D, S.sans) - ref.n0)} / +${Math.round(normal(D, S.tirelire) - ref.n5)}` +
    `                                   | ${Math.round(thesauriseur(D, S.sans))} / ${Math.round(thesauriseur(D, S.tirelire))}`);
}
