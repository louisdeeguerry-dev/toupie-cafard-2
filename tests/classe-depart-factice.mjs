// Contrôle du faux serveur du classé (25/12) : départ = place parmi les toupies encore en vie. node tests/classe-depart-factice.mjs
// (sans navigateur : localStorage simulé, horloge pilotée ; mêmes cas que docs/supabase/classe-tests-depart.sql)
const sto = new Map();
globalThis.localStorage = { getItem: k => sto.get(k) ?? null, setItem: (k, v) => sto.set(k, String(v)), removeItem: k => sto.delete(k) };
globalThis.__FACTICE_CLASSE_SANS_VERROU = true;
let T = 1e12; Date.now = () => T;
const { appeler } = await import('../src/classeFactice.js');
const BAREME = [40, 30, 20, 10, -10, -20, -30, -40];
let ok = 0, ko = 0; const verif = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const J = n => ({ uid: 'u' + n, pseudo: 'J' + n });
// nouveau match avec n humains (places 1..n), bots ensuite ; on avance l'horloge de `apres` ms après le départ
async function match(n) {
  sto.clear(); T += 1e7;
  for (let i = 1; i <= n; i++) await appeler('classe_rejoindre', null, J(i));
  for (let k = 0; k < 4; k++) { T += 20000; for (let i = 1; i <= n; i++) await appeler('classe_battre', null, J(i)); }
  const r = await appeler('classe_battre', null, J(1)); if (r.etat !== 'partie') throw new Error('pas de partie');
  T = Date.parse(r.debut); return r; // horloge = départ du match
}
// liste où les toupies des places `elim` (ordre d'élimination) ont reçu 8, 7, 6…
const liste = elim => { const p = Array(8).fill(null); elim.forEach((pl, i) => { p[pl - 1] = 8 - i; }); return p; };
const rang = async u => (await appeler('classe_battre', null, J(u))).dernier;
const finir = async () => { T += 200000; };

// 1. Tableau : 2 humains, il reste N toupies quand le 2e part (les bots 3..8 tombent d'abord)
const tableau = [];
for (let N = 8; N >= 2; N--) {
  await match(2); T += 60000;
  const p = liste([8, 7, 6, 5, 4, 3].slice(0, 8 - N));
  await appeler('classe_battre', { p_places: p }, J(1));
  const si = (await appeler('classe_battre', { p_places: p }, J(2))).si_je_pars;
  await appeler('classe_quitter', { p_places: p }, J(2));
  // le 1 gagne
  const fin = [...p]; for (let k = 0, r = N; k < 8; k++) if (fin[k] == null && k !== 0) fin[k] = r--; fin[0] = 1;
  await finir(); await appeler('classe_rendre_resultat', { p_match: (await appeler('classe_battre', null, J(1))).match, p_places: fin }, J(1));
  T += 1000; const d = await rang(2);
  tableau.push({ N, place: d?.rang, points: d?.points, avertissement: si && `${si.place} (${si.points})` });
  verif(d?.rang === N && d?.points === BAREME[N - 1] && si?.place === N, 'tableau N=' + N + ' ' + JSON.stringify(d));
}
console.table(tableau);

// 2. Deux départs dans la même manche : il reste 6 (2 bots tombés), 3 et 2 partent ensemble → 6e puis 5e
{ await match(3); T += 60000; const p = liste([8, 7]);
  for (const u of [1, 2, 3]) await appeler('classe_battre', { p_places: p }, J(u));
  await appeler('classe_quitter', { p_places: p }, J(3)); T += 10; await appeler('classe_quitter', { p_places: p }, J(2));
  verif((await rang(3))?.parti && true, 'deux départs : 3 parti');
  const m = (await appeler('classe_battre', null, J(1))).match;
  await finir(); await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 5, 6, 4, 3, 2, 8, 7] }, J(1)); T += 1000;
  const a = await rang(3), b = await rang(2);
  verif(a?.rang === 6 && b?.rang === 5, 'deux départs : 6e et 5e, reçu ' + a?.rang + ' ' + b?.rang); }

// 3. Départ avant toute élimination → 8e ; 4. départ dans les 60 premières secondes (liste vide) → 8e
for (const tot of [false, true]) {
  await match(2); T += tot ? 30000 : 60000; // tôt : 30 s après le départ
  await appeler('classe_quitter', { p_places: Array(8).fill(null) }, J(2));
  const m = (await appeler('classe_battre', null, J(1))).match; T += 300000;
  await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 8, 7, 6, 5, 4, 3, 2] }, J(1)); T += 1000;
  verif((await rang(2))?.rang === 8, (tot ? 'départ tôt' : 'avant élimination') + ' → 8e'); }

// 5. Listes contradictoires : 1 sait 3 éliminés, 2 (en retard) n'en sait que 2 ; 3 part → la moins favorable (6e, pas 5e)
{ await match(3); T += 60000;
  await appeler('classe_battre', { p_places: liste([8, 7, 6]) }, J(1));
  await appeler('classe_battre', { p_places: liste([8, 7]) }, J(2));
  await appeler('classe_quitter', { p_places: liste([8, 7, 6]) }, J(3));
  const m = (await appeler('classe_battre', null, J(1))).match; await finir();
  await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 2, 5, 3, 4, 6, 8, 7] }, J(1));
  await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 2, 5, 3, 4, 6, 8, 7] }, J(2)); T += 1000;
  verif((await rang(3))?.rang === 6, 'contradictoires → 6e, reçu ' + (await rang(3))?.rang); }

// 6. Le nombre ne remonte jamais : 3 part (liste vide → 8e), puis 2 part avec une liste où rien n'est tombé → 7e (pas 8e)
{ await match(3); T += 60000;
  await appeler('classe_quitter', { p_places: Array(8).fill(null) }, J(3)); T += 10;
  await appeler('classe_quitter', { p_places: Array(8).fill(null) }, J(2));
  const m = (await appeler('classe_battre', null, J(1))).match; await finir();
  await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 7, 8, 6, 5, 4, 3, 2] }, J(1)); T += 1000;
  verif((await rang(3))?.rang === 8 && (await rang(2))?.rang === 7, 'ne remonte pas : 8e puis 7e'); }

// 7. Absent (déconnexion) : 2 a battu avec 3 éliminés puis disparaît 90 s → 5e (sa dernière liste)
{ await match(2); T += 60000; const p = liste([8, 7, 6]);
  await appeler('classe_battre', { p_places: p }, J(1)); await appeler('classe_battre', { p_places: p }, J(2));
  T += 95000; await appeler('classe_battre', { p_places: p }, J(1));
  const m = (await appeler('classe_battre', null, J(1))).match; T += 100000;
  await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 2, 5, 4, 3, 8, 7, 6] }, J(1)); T += 1000;
  verif((await rang(2))?.rang === 5, 'absent → 5e, reçu ' + (await rang(2))?.rang); }

// 8. Partie seul : il reste 3 toupies → 3e, +20 ; 9. listes trop tôt ignorées (élimination annoncée à 30 s)
{ await match(1); T += 60000; const p = liste([8, 7, 6, 5, 4]);
  const si = (await appeler('classe_battre', { p_places: p }, J(1))).si_je_pars;
  await appeler('classe_quitter', { p_places: p }, J(1)); T += 300000;
  const d = await rang(1); verif(d?.rang === 3 && d?.points === 20 && si?.place === 3, 'seul → 3e +20 ' + JSON.stringify(d)); }
{ await match(1); T += 30000;
  await appeler('classe_battre', { p_places: liste([8, 7, 6, 5, 4]) }, J(1));
  await appeler('classe_quitter', null, J(1)); T += 300000;
  verif((await rang(1))?.rang === 8, 'liste trop tôt ignorée → 8e'); }

// 10. Ancien comportement (interrupteur) : parti = dernière place
{ globalThis.__CLASSE_DEPART_AVANT = true; await match(2); T += 60000; const p = liste([8, 7, 6]);
  await appeler('classe_quitter', { p_places: p }, J(2));
  const m = (await appeler('classe_battre', null, J(1))).match; await finir();
  await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 8, 4, 3, 2, 7, 6, 5] }, J(1)); T += 1000;
  verif((await rang(2))?.rang === 8, 'interrupteur : 8e'); delete globalThis.__CLASSE_DEPART_AVANT; }

console.log(`${ok} / ${ok + ko} contrôles réussis`);
process.exit(ko ? 1 : 0);
