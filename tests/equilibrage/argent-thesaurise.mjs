// Tirelire « à fond » (7/12, Louis) : toupie faite des MEILLEURES pièces Tirelire, et un joueur qui THÉSAURISE : il n'achète
// rien tant qu'il n'a pas SEUIL 💰 (1000), puis ne dépense que PART (50 %) de son argent à chaque manche. C'est le cas où la
// Tirelire rapporte le plus : avant le 7/12 (intérêts sans plafond) c'était exponentiel.
// Modèle sans physique : K cafards écrasés par lancer (4), prime × bonus d'étape ; le Nid des pièces compte.
// Usage : node tests/equilibrage/argent-thesaurise.mjs [manches = 30] [seuil = 1000] [part dépensée = 0.5] [cafards/lancer = 4]
// ANCIEN=1 node … : même calcul avec l'ancienne Tirelire (× taux par tranche, sans plafond) pour comparer.
if (process.env.PENTE) globalThis.__PENTE_GLOBALE = +process.env.PENTE;
const { calculer, niveauxToupie, interets, TIRELIRE_PAR_NIVEAU } = await import('../../src/stats.js');
const { ECONOMIE, PARTIE, CAFARDS } = await import('../../src/config.js');
const { PIECES, PENTE_GLOBALE } = await import('../../src/data/pieces.js');
const M = +(process.argv[2] || 30), SEUIL = +(process.argv[3] || 1000), PART = +(process.argv[4] || 0.5), K = +(process.argv[5] || 4);
const etapes = []; for (let e = 1; etapes.length < M; e++) for (let i = 0; i < (e >= PARTIE.etapeCourte ? 2 : 3); i++) etapes.push(e);
const ancien = (a, s, L) => { const T = Math.floor(Math.max(0, a) / ECONOMIE.interetPour); return L > 0 ? Math.floor((1 + TIRELIRE_PAR_NIVEAU * PENTE_GLOBALE * L) * T) : Math.min(T, 3); };
const DEPART = { pointe: 'pointe-standard', base: 'base-standard', couronne: 'couronne-standard', ame: 'ame-vide' };
const meilleure = slot => PIECES.filter(p => p.slot === slot).sort((a, b) => (b.niveaux.tirelire || 0) - (a.niveaux.tirelire || 0))[0];
const max = Object.fromEntries(['pointe', 'base', 'couronne', 'ame'].map(s => [s, meilleure(s).id]));
const BUILDS = {
  'Départ, dépense tout': [DEPART, {}, false],
  'Départ, thésaurise': [DEPART, {}, true],
  'Tirelire niv 1, thésaurise': [max, {}, true],
  'Tirelire niv 5, thésaurise': [max, Object.fromEntries(Object.values(max).map(id => [id, 5])), true],
};
console.log(`PENTE ${PENTE_GLOBALE} · ${M} manches · ${K} cafards/lancer · thésaurise : rien avant ${SEUIL} 💰, puis ${PART * 100} % dépensés · ${process.env.ANCIEN ? 'ANCIENNE Tirelire (sans plafond)' : 'Tirelire actuelle (plafonnée)'}`);
console.log('Meilleures pièces Tirelire :', Object.values(max).join(', '));
for (const [nom, [eq, niv, thes]] of Object.entries(BUILDS)) {
  const N = niveauxToupie(eq, {}, niv), s = calculer(N), L = N.tirelire || 0;
  let a = PARTIE.argentSansTerrain, depense = 0, interetsTot = 0; const j = [];
  for (let m = 0; m < M; m++) {
    const i = process.env.ANCIEN ? ancien(a, s, L) : interets(a, s, ECONOMIE.interetPour);
    a += K * (CAFARDS.capacite + s.nid) / CAFARDS.capacite * CAFARDS.prime * CAFARDS.primeEtape(etapes[m]) * s.prime + ECONOMIE.revenuManche + i;
    interetsTot += i;
    const d = !thes ? a : a >= SEUIL ? a * PART : 0; a -= d; depense += d;
    if ([10, 20, 30, 45].includes(m + 1)) j.push(`m${m + 1} dépensé ${depense >= 1e6 ? depense.toExponential(1) : Math.round(depense)}`);
  }
  console.log(`${nom.padEnd(28)} Tirelire ${L.toFixed(1).padStart(4)} · intérêts ${interetsTot >= 1e6 ? interetsTot.toExponential(1) : Math.round(interetsTot)} · ${j.join(' · ')}`);
}
