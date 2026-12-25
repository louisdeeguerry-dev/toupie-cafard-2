// Contrôle des boîtes de rang du classé (25/12) : une boîte par rang atteint, une seule fois. node tests/boites-rang.mjs
// (sans navigateur : progression.js boitesDeRang / fusionBoitesRang, et le meilleur total du faux serveur src/classeFactice.js)
const sto = new Map();
globalThis.localStorage = { getItem: k => sto.get(k) ?? null, setItem: (k, v) => sto.set(k, String(v)), removeItem: k => sto.delete(k) };
globalThis.__FACTICE_CLASSE_SANS_VERROU = true;
let T = 1e12; Date.now = () => T;
const { boitesDeRang, fusionBoitesRang } = await import('../src/progression.js');
const { appeler } = await import('../src/classeFactice.js');
let ok = 0, ko = 0; const verif = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const noms = l => l.map(r => r.nom).join(',');

// 1. Les boîtes suivent le meilleur total, une seule fois par rang
const s = { boites: 0 };
verif(boitesDeRang(s, 0).length === 0 && s.boites === 0, 'Carton (0 pt) : pas de boîte');
verif(noms(boitesDeRang(s, 260)) === 'Bois,Bronze' && s.boites === 2, '260 pts : Bois et Bronze, 2 boîtes');
verif(boitesDeRang(s, 260).length === 0 && s.boites === 2, 'même total : rien de plus');
verif(boitesDeRang(s, 120).length === 0 && s.boites === 2, 'redescendu à 120 : rien (Bois déjà reçu)');
verif(noms(boitesDeRang(s, 5000)) === 'Argent,Or,Platine,Diamant,Maître de la Toupie' && s.boites === 7, 'Maître : les 5 autres, 7 boîtes en tout');
verif(boitesDeRang(s, 5000).length === 0 && s.boites === 7, 'jamais plus de 7');
verif(boitesDeRang(s, null).length === 0 && boitesDeRang(s, NaN).length === 0, 'pas de total (hors ligne) : rien');

// 2. Fusion de deux sauvegardes : union, jamais deux fois la même boîte
const a = { boites: 0, boitesRang: ['Bois'] }, b = { boites: 0, boitesRang: ['Bois', 'Bronze'] };
verif(fusionBoitesRang(a, b) === true && a.boitesRang.join() === 'Bois,Bronze', 'fusion : la gardée note Bronze');
verif(a.boites === 1, 'fusion : la gardée reçoit la boîte Bronze qu\'elle n\'avait pas (jamais perdue)');
verif(fusionBoitesRang(a, b) === false && a.boites === 1, 'deuxième fusion : rien ne change');
verif(boitesDeRang(a, 300).length === 0 && a.boites === 1, 'après fusion : Bronze n\'est pas redonnée');
const c = { boites: 0 };
verif(fusionBoitesRang(c, { boitesRang: ['Or'] }) && c.boitesRang.join() === 'Or' && c.boites === 1 && fusionBoitesRang(c, {}) === false && fusionBoitesRang(c, null) === false, 'ancienne sauvegarde sans liste : acceptée');

// 3. Faux serveur : mon_meilleur monte, ne redescend jamais
const J = n => ({ uid: 'u' + n, pseudo: 'J' + n });
async function match() {
  T += 1e7;
  for (const i of [1, 2]) await appeler('classe_rejoindre', null, J(i));
  for (let k = 0; k < 4; k++) { T += 20000; for (const i of [1, 2]) await appeler('classe_battre', null, J(i)); }
  const r = await appeler('classe_battre', null, J(1)); if (r.etat !== 'partie') throw new Error('pas de partie');
  T = Date.parse(r.debut) + 200000; return r.match;
}
const etat = async () => appeler('classe_battre', null, J(1));
let m = await match();
await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 2, 3, 4, 5, 6, 7, 8] }, J(1)); T += 1000;
await appeler('classe_rendre_resultat', { p_match: m, p_places: [1, 2, 3, 4, 5, 6, 7, 8] }, J(2)); T += 1000;
let e = await etat();
verif(e.mes_points === 40 && e.mon_meilleur === 40, `1er : 40 pts, meilleur 40 (${e.mes_points}, ${e.mon_meilleur})`);
m = await match();
await appeler('classe_rendre_resultat', { p_match: m, p_places: [8, 1, 2, 3, 4, 5, 6, 7] }, J(1)); T += 1000;
await appeler('classe_rendre_resultat', { p_match: m, p_places: [8, 1, 2, 3, 4, 5, 6, 7] }, J(2)); T += 1000;
e = await etat();
verif(e.mes_points === 0 && e.mon_meilleur === 40, `8e : 0 pt, le meilleur reste 40 (${e.mes_points}, ${e.mon_meilleur})`);

// 4. Interrupteur : l'ancien jeu ne donne aucune boîte de rang
globalThis.__BOITES_RANG_AVANT = true;
const { boitesDeRang: avant } = await import('../src/progression.js?avant');
verif(avant({ boites: 0 }, 5000).length === 0, 'interrupteur __BOITES_RANG_AVANT : aucune boîte');

console.log(`${ok} / ${ok + ko} contrôles réussis`);
process.exit(ko ? 1 : 0);
