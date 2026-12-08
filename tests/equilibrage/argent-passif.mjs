// Argent gagné SANS JOUER (7/12, Louis : « on génère beaucoup trop d'argent sans jouer ») : un joueur qui n'écrase aucun cafard,
// n'achète rien et garde tout. Seuls revenus : revenu de manche + intérêts (Tirelire). Compare plusieurs toupies à argent.
// Usage : node tests/equilibrage/argent-passif.mjs [manches = 30]
// (PENTE=0.475 node … pour essayer une autre pente globale)
if (process.env.PENTE) globalThis.__PENTE_GLOBALE = +process.env.PENTE;
const { calculer, niveauxToupie, interets } = await import('../../src/stats.js');
const { ECONOMIE, PARTIE } = await import('../../src/config.js');
const { PIECES } = await import('../../src/data/pieces.js');
const manches = +(process.argv[2] || 30);
const depart = PARTIE.argentSansTerrain ?? 0;
const DEPART = { pointe: 'pointe-standard', base: 'base-standard', couronne: 'couronne-standard', ame: 'ame-vide' };
// Meilleure pièce Tirelire de chaque emplacement de toupie
const meilleure = slot => PIECES.filter(p => p.slot === slot).sort((a, b) => (b.niveaux.tirelire || 0) - (a.niveaux.tirelire || 0))[0];
const max = Object.fromEntries(['pointe', 'base', 'couronne', 'ame'].map(s => [s, meilleure(s).id]));
const BUILDS = {
  'Départ (aucune Tirelire)': [DEPART, {}],
  'Âme dragon niv 1': [{ ...DEPART, ame: 'ame-dragon' }, { 'ame-dragon': 1 }],
  'Âme dragon niv 5': [{ ...DEPART, ame: 'ame-dragon' }, { 'ame-dragon': 5 }],
  'Toupie 100 % Tirelire niv 1': [max, {}],
  'Toupie 100 % Tirelire niv 5': [max, Object.fromEntries(Object.values(max).map(id => [id, 5]))],
};
console.log(`Départ ${depart} 💰, revenu de manche ${ECONOMIE.revenuManche} 💰, ${manches} manches, AUCUN cafard, aucun achat`);
console.log('Toupie 100 % Tirelire =', Object.values(max).join(', '));
for (const [nom, [eq, niv]] of Object.entries(BUILDS)) {
  const s = calculer(niveauxToupie(eq, {}, niv));
  let a = depart; const jalons = {};
  for (let m = 1; m <= manches; m++) { a += ECONOMIE.revenuManche + interets(a, s, ECONOMIE.interetPour); if ([6, 12, 18, 24, 30, 45].includes(m)) jalons[m] = a; }
  const L = niveauxToupie(eq, {}, niv).tirelire || 0;
  console.log(`${nom.padEnd(30)} Tirelire ${L.toFixed(2).padStart(5)} · taux ${(s.tauxInteret * 100).toFixed(1)} % · ` +
    Object.entries(jalons).map(([m, v]) => `m${m} ${v >= 1e6 ? v.toExponential(1) : Math.round(v)}`).join(' · '));
}
