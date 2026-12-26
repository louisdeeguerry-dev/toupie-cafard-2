// Contrôle du faux serveur de la recherche (26/12, étape 4) : node tests/recherche-factice.mjs
// (sans navigateur : localStorage simulé, horloge pilotée ; mêmes cas que docs/supabase/recherche-tests.sql)
const sto = new Map();
globalThis.localStorage = { getItem: k => sto.get(k) ?? null, setItem: (k, v) => sto.set(k, String(v)), removeItem: k => sto.delete(k) };
globalThis.__FACTICE_CLASSE_SANS_VERROU = true;
let T = 1e12; Date.now = () => T;
const { appeler } = await import('../src/classeFactice.js');
let ok = 0, ko = 0; const verif = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const jet = i => 'essai' + String(i).padStart(27, '0');
const N = (fn, i) => appeler('normale_' + fn, { p_jeton: jet(i), p_pseudo: 'Anonyme ' + i }, null);
const J = n => ({ uid: 'u' + n, pseudo: 'J' + n });
const C = (fn, i) => appeler('classe_' + fn, null, J(i));
const bots = r => r.joueurs.filter(j => j.bot).length;

// Normale : 8 tout de suite
let r; for (let i = 1; i <= 7; i++) r = await N('rejoindre', i);
verif(r.etat === 'file' && r.joueurs === 7, 'N1a 7 / 8');
r = await N('rejoindre', 8); verif(r.etat === 'partie' && r.moi === 8 && bots(r) === 0, 'N1b 8e : départ immédiat');
const m1 = r.match; for (let i = 1; i <= 8; i++) { r = await N('battre', i); verif(r.match === m1 && r.moi === i, 'N1c même match ' + i); }
// 2 joueurs à 30 s
T += 1e6; await N('rejoindre', 21); T += 10000; r = await N('rejoindre', 22);
verif(r.etat === 'file' && r.joueurs === 2 && r.attente === 10, 'N2a 2 / 8, attente du plus ancien');
T += 19000; await N('battre', 21); r = await N('battre', 22); verif(r.etat === 'file' && r.attente === 29, 'N2b 29 s : file');
T += 1000; const a = await N('battre', 21); r = await N('battre', 22);
verif(a.etat === 'partie' && r.match === a.match && a.moi === 1 && r.moi === 2 && bots(a) === 6, 'N2c 30 s : même match, 6 bots');
// seul à 30 s
T += 1e6; await N('rejoindre', 31); T += 29000; r = await N('battre', 31); verif(r.etat === 'file', 'N3a 29 s');
T += 1000; r = await N('battre', 31); verif(r.etat === 'partie' && bots(r) === 7, 'N3b 30 s seul : 7 bots');
// annuler, jeton, pas de compte demandé
await N('rejoindre', 41); r = await N('quitter', 41); verif(r.etat === 'aucun', 'N4a annuler');
verif(await appeler('normale_rejoindre', { p_jeton: 'court' }, null).then(() => false, e => e.message === 'jeton_invalide'), 'N4b jeton refusé');
verif(await C('rejoindre', 1).then(() => true, () => false) && await appeler('classe_rejoindre', null, null).then(() => false, e => e.message === 'non_connecte'), 'N4c classé : compte exigé');
// Classée : 8 tout de suite ; 2 à 30 s ; aucun mélange
sto.clear(); T += 1e6;
for (let i = 1; i <= 7; i++) r = await C('rejoindre', i); verif(r.etat === 'file' && r.joueurs === 7, 'C1a 7 / 8');
r = await C('rejoindre', 8); verif(r.etat === 'partie' && bots(r) === 0, 'C1b 8e : départ immédiat');
T += 1e6; await N('rejoindre', 50); await C('rejoindre', 11); T += 5000; r = await C('rejoindre', 12); verif(r.etat === 'file' && r.attente === 5 && r.joueurs === 2, 'C2a attente du plus ancien');

T += 24000; await C('battre', 11); r = await C('battre', 12); verif(r.etat === 'file', 'C2b 29 s');
T += 1000; await N('battre', 50); const c = await C('battre', 11); r = await C('battre', 12);
verif(c.etat === 'partie' && c.match === r.match && bots(c) === 6, 'C2c 30 s : même match, 6 bots (ancien seuil : 60 s)');
const nn = await N('battre', 50); verif(nn.etat === 'partie' && bots(nn) === 7 && nn.match !== c.match, 'S1 la normale part seule, jamais avec les classés');
verif(!('mes_points' in nn) && !('points_bots' in nn), 'S2 aucun rang dans la normale');
// Ancien comportement
globalThis.__RECHERCHE_AVANT = true; sto.clear(); T += 1e6;
await C('rejoindre', 1); await C('rejoindre', 2); T += 30000; r = await C('battre', 1); verif(r.etat === 'file', 'A1 __RECHERCHE_AVANT : à 2, on attend 60 s');
T += 30000; r = await C('battre', 1); verif(r.etat === 'partie', 'A2 __RECHERCHE_AVANT : départ à 60 s');
console.log(ok, 'ok,', ko, 'échec(s)'); process.exit(ko ? 1 : 0);
