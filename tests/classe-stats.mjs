// Statistiques du classé à l'accueil (27/12) : résultats du faux serveur (src/classeFactice.js) comptés par progression.js compterClassee.
// Places 1, 3, 8 → 33 % victoires, 67 % défaites, place moyenne 4 ; même résultat reçu deux fois = compté une fois ; match annulé,
// contesté ou non compté = rien ; ancienne sauvegarde sans classeStats = aucune erreur. node tests/classe-stats.mjs
const sto = new Map();
globalThis.localStorage = { getItem: k => sto.get(k) ?? null, setItem: (k, v) => sto.set(k, String(v)), removeItem: k => sto.delete(k) };
globalThis.__FACTICE_CLASSE_SANS_VERROU = true;
let T = 1e12; Date.now = () => T;
const { appeler } = await import('../src/classeFactice.js');
const { compterClassee, statsClassee } = await import('../src/progression.js');
let ok = 0, ko = 0; const verif = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const J = n => ({ uid: 'u' + n, pseudo: 'J' + n });
async function match(n) {
  sto.clear(); T += 1e7;
  for (let i = 1; i <= n; i++) await appeler('classe_rejoindre', null, J(i));
  for (let k = 0; k < 4; k++) { T += 20000; for (let i = 1; i <= n; i++) await appeler('classe_battre', null, J(i)); }
  const r = await appeler('classe_battre', null, J(1)); if (r.etat !== 'partie') throw new Error('pas de partie');
  T = Date.parse(r.debut); return r;
}
const liste = elim => { const p = Array(8).fill(null); elim.forEach((pl, i) => { p[pl - 1] = 8 - i; }); return p; };
// 2 humains (places 1 et 2 au départ) ; `part` quitte quand il reste N toupies, l'autre gagne et rend le résultat ; renvoie le « dernier » de `moi`
async function jouer(part, N, moi) {
  const reste = part === 1 ? 2 : 1, m = await match(2); T += 60000;
  const p = liste([8, 7, 6, 5, 4, 3].slice(0, 8 - N));
  await appeler('classe_battre', { p_places: p }, J(1)); await appeler('classe_battre', { p_places: p }, J(2));
  await appeler('classe_quitter', { p_places: p }, J(part));
  const fin = [...p]; for (let k = 0, r = N; k < 8; k++) if (fin[k] == null && k !== reste - 1) fin[k] = r--; fin[reste - 1] = 1;
  T += 200000; await appeler('classe_rendre_resultat', { p_match: m.match, p_places: fin }, J(reste));
  T += 1000; return (await appeler('classe_battre', null, J(moi))).dernier;
}
const save = {}; // ancienne sauvegarde : pas de classeStats
verif(statsClassee(save) === null, 'aucune partie : pas de pourcentage');
const d1 = await jouer(1, 2, 2), d3 = await jouer(2, 3, 2), d8 = await jouer(2, 8, 2);
verif(d1?.rang === 1 && d3?.rang === 3 && d8?.rang === 8, 'places du serveur ' + JSON.stringify([d1, d3, d8]));
verif(compterClassee(save, d1) && compterClassee(save, d3) && compterClassee(save, d8), 'trois résultats comptés');
verif(!compterClassee(save, d3) && !compterClassee(save, { ...d8 }), 'même résultat reçu deux fois : compté une fois');
const s = statsClassee(save);
verif(s.parties === 3 && s.victoires === 33 && s.defaites === 67 && s.place === 4, 'stats ' + JSON.stringify(s));
// match annulé (45 min sans résultat) : le serveur le donne en « annule » : rien
await match(2); T += 46 * 60000; const da = (await appeler('classe_battre', null, J(1))).dernier;
verif(da?.etat === 'annule' && !compterClassee(save, da), 'match annulé non compté ' + JSON.stringify(da));
verif(!compterClassee(save, { ...d1, match: 'x1', etat: 'conteste' }) && !compterClassee(save, { ...d1, match: 'x2', compte: false }) && !compterClassee(save, null), 'contesté / non compté / vide');
verif(JSON.stringify(statsClassee(save)) === JSON.stringify(s), 'stats inchangées');
console.log(JSON.stringify(s));
console.log(`${ok} réussis, ${ko} échoués`); if (ko) process.exit(1);
