// Récompenses de fin de mois selon le rang classé (29/12/2026) : essais node de src/recompensesRang.js, horloge simulée, serveur
// simulé (aucun réseau : fetch coupé), faux localStorage. Jamais la vraie base, jamais une vraie sauvegarde.
//   node tests/recompenses-rang.mjs
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';
// « three » : la copie du jeu, vendor/three.module.js (au cas où un import le demande)
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../vendor/three.module.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = [];
const ok = (c, nom, d) => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
globalThis.fetch = () => { throw new Error('réseau coupé dans les essais'); };
const stock = new Map();
globalThis.localStorage = { getItem: k => (stock.has(k) ? stock.get(k) : null), setItem: (k, v) => stock.set(k, String(v)), removeItem: k => stock.delete(k) };
const imp = f => import(pathToFileURL(path.join(R, f)).href);
const RR = await imp('src/recompensesRang.js');
const { RANGS, rangDe } = await imp('src/progression.js');

// ---------- 1. Données ----------
ok(RANGS.length === 8 && RANGS.every(r => RR.RECOMPENSES[r.nom]), 'une récompense pour chacun des 8 rangs', RANGS.map(r => r.nom));
const attendu = { 'Carton': '30 écrous', 'Bois': '50 écrous', 'Bronze': '70 écrous', 'Argent': '1 boîte mystère', 'Or': '2 boîtes mystère', 'Platine': '3 boîtes mystère', 'Diamant': '450 écrous', 'Maître de la Toupie': '600 écrous' };
ok(Object.entries(attendu).every(([k, v]) => RR.texteRecompense(RR.RECOMPENSES[k]) === v), 'montants de Louis (27/12)', Object.fromEntries(RANGS.map(r => [r.nom, RR.texteRecompense(RR.RECOMPENSES[r.nom])])));
const iso = t => new Date(t).toISOString();
ok(iso(RR.MOIS_RECOMPENSES[0].fin) === '2026-12-31T23:00:00.000Z', 'décembre finit le 31/12 à 23 h 59 59 (minuit à Paris = 23 h UTC)', iso(RR.MOIS_RECOMPENSES[0].fin));
ok(iso(RR.MOIS_RECOMPENSES[1].fin) === '2027-01-31T23:00:00.000Z', 'janvier finit le 31/01 à minuit, heure de Paris', iso(RR.MOIS_RECOMPENSES[1].fin));
const UTC = { '2027-0': '2026-12-31T23:00', '2027-1': '2027-01-31T23:00', '2027-2': '2027-02-28T23:00', '2027-3': '2027-03-31T22:00', '2027-10': '2027-10-31T23:00' };
ok(Object.entries(UTC).every(([k, v]) => { const [a, m] = k.split('-').map(Number); return iso(RR.debutMoisParis(a, m)) === v + ':00.000Z'; }), 'minuit à Paris, heure d\'été comprise (1/04 = 22 h UTC)', Object.keys(UTC).map(k => iso(RR.debutMoisParis(...k.split('-').map(Number)))));
ok(RR.MOIS_RECOMPENSES[1].fin === Date.parse('2027-02-01T00:00:00+01:00'), 'fin de janvier = fin de la saison 2027-01 du concours (concours.sql : 1/02 à 0 h, Paris, même instant que la baisse)');

// ---------- 2. Calendrier ----------
const D = RR.MOIS_RECOMPENSES[0], J = RR.MOIS_RECOMPENSES[1];
ok(RR.moisAReclamer(D.fin - 1) === null && RR.prochainMois(D.fin - 1) === D, '31/12 à 23 h 59 59 : rien à réclamer, prochain = décembre');
ok(RR.moisAReclamer(D.fin) === D, '1/01 à 0 h pile : décembre à réclamer');
ok(RR.moisAReclamer(J.fin - 1) === D && RR.moisAReclamer(J.fin) === J, 'décembre réclamable jusqu\'au 31/01 23 h 59, puis janvier');
ok(RR.moisAReclamer(J.jusqua) === null && RR.prochainMois(J.jusqua) === null, 'après février : plus rien (pas de rattrapage)');
ok(RR.boutonRecompensesHtml(D.fin - 1).includes('data-recompenses') && RR.boutonRecompensesHtml(J.fin - 1).includes('data-recompenses') && RR.boutonRecompensesHtml(J.jusqua) === '', 'bouton jusqu\'à la fin de février, puis plus de bouton');

// ---------- 3. Remise de décembre (sans serveur nouveau : classe_ladder lu avant de rejouer) ----------
const neuf = () => ({ ecrous: 100, boites: 0 });
const lireAvec = (moi, extra = {}) => ({ ladder: async () => ({ top: [], moi }), mois: async () => { throw Object.assign(new Error('Could not find the function public.recompense_rang_mois'), { code: 'PGRST202' }); }, ...extra });
let sauve = 0; const sauver = () => { sauve++; };
let s = neuf();
let r = await RR.verifierRecompense({ save: s, uid: 'u1', lire: lireAvec({ points: 1450 }), sauver, maintenant: D.fin - 1000 });
ok(r === null && s.ecrous === 100 && !s.recompensesMois, 'avant minuit : rien');
r = await RR.verifierRecompense({ save: s, uid: 'u1', lire: lireAvec({ points: 1450 }), sauver, maintenant: D.fin + 5000 });
ok(r?.donne?.rang === 'Diamant' && s.ecrous === 550 && s.recompensesMois['2026-12'] === 'Diamant' && sauve === 1, 'après minuit : Diamant → +450 écrous, noté et sauvé', { r, s });
r = await RR.verifierRecompense({ save: s, uid: 'u1', lire: lireAvec({ points: 1950 }), sauver, maintenant: D.fin + 99000 });
ok(r === null && s.ecrous === 550 && sauve === 1, 'une seule fois par mois : deuxième vérification sans effet');
s = neuf(); r = await RR.verifierRecompense({ save: s, uid: 'u1', permis: false, lire: lireAvec({ points: 800 }), sauver, maintenant: D.fin + 1 });
ok(r === null && !s.recompensesMois, 'pas encore synchronisé (permis = false) : on attend');
r = await RR.verifierRecompense({ save: s, uid: null, lire: lireAvec({ points: 800 }), sauver, maintenant: D.fin + 1 });
ok(r === null && !s.recompensesMois, 'sans compte : rien');
r = await RR.verifierRecompense({ save: s, uid: 'u2', lire: lireAvec({ points: 800 }), sauver, maintenant: D.fin + 1 });
ok(r?.donne?.rang === 'Or' && s.boites === 2 && s.ecrous === 100, 'Or → 2 boîtes mystère (écrous inchangés)', s);
s = neuf(); r = await RR.verifierRecompense({ save: s, uid: 'u3', lire: lireAvec(null), sauver, maintenant: D.fin + 1 });
ok(r?.aucun && s.recompensesMois['2026-12'] === '' && s.ecrous === 100 && s.boites === 0, 'jamais joué en classée (moi absent) : rien donné, mois marqué');
s = neuf(); r = await RR.verifierRecompense({ save: s, uid: 'u4', lire: { ladder: async () => { throw new Error('reseau'); } }, sauver, maintenant: D.fin + 1 });
ok(r === null && !s.recompensesMois, 'hors connexion : rien noté, réessayé plus tard');
r = await RR.verifierRecompense({ save: s, uid: 'u4', lire: lireAvec({ points: 0 }), sauver, maintenant: D.fin + 1 });
ok(r?.donne?.rang === 'Carton' && s.ecrous === 130, 'de retour en ligne : Carton → +30 écrous');
ok(Object.entries({ 0: 'Carton', 99: 'Carton', 100: 'Bois', 250: 'Bronze', 449: 'Bronze', 450: 'Argent', 700: 'Or', 1000: 'Platine', 1399: 'Platine', 1400: 'Diamant', 1900: 'Maître de la Toupie', 5000: 'Maître de la Toupie' }).every(([p, n]) => rangDe(+p).nom === n), 'seuils des rangs (RANGS)');

// Onglet resté ouvert pendant minuit : points notés à l'instant de la fin (une partie gagnée après ne compte pas)
s = neuf(); ok(RR.noterInstant('u5', '2026-12', 1390) && !RR.noterInstant('u5', '2026-12', 1500), 'instantané de minuit noté une seule fois');
r = await RR.verifierRecompense({ save: s, uid: 'u5', lire: lireAvec({ points: 1440 }), sauver, maintenant: D.fin + 3600000 });
ok(r?.donne?.rang === 'Platine' && s.boites === 3, 'jeu ouvert à minuit puis partie gagnée à 0 h 30 : rang de minuit (Platine), pas Diamant', s);
ok(RR.lireInstant('u6', '2026-12') === null && RR.lireInstant('u5', '2027-01') === null, 'instantané propre à chaque compte et à chaque mois');
// Deux vérifications en même temps (rafraîchissement + bouton Jouer) : une seule remise
s = neuf(); let appels = 0;
const lent = { ladder: () => new Promise(ok2 => { appels++; setTimeout(() => ok2({ moi: { points: 260 } }), 30); }) };
const [a1, a2] = await Promise.all([RR.verifierRecompense({ save: s, uid: 'u7', lire: lent, sauver, maintenant: D.fin + 1 }), RR.verifierRecompense({ save: s, uid: 'u7', lire: lent, sauver, maintenant: D.fin + 1 })]);
ok(appels === 1 && s.ecrous === 170 && a1 === a2, 'deux vérifications simultanées : un seul appel, une seule remise (Bronze +70)', { appels, s });
// Interrupteur
globalThis.__SANS_RECOMPENSES_RANG = true; s = neuf();
r = await RR.verifierRecompense({ save: s, uid: 'u8', lire: lireAvec({ points: 2000 }), sauver, maintenant: D.fin + 1 });
ok(r === null && !s.recompensesMois && RR.boutonRecompensesHtml(D.fin - 1) === '', '__SANS_RECOMPENSES_RANG : ni remise ni bouton');
delete globalThis.__SANS_RECOMPENSES_RANG;

// Serveur muet : la vérification se termine quand même (délai), rien n'est noté ; points d'avant la partie notés, récompense ensuite
globalThis.__DELAI_RECOMPENSE_RANG = 60; s = neuf();
const muet = { ladder: () => new Promise(() => {}) };
const t0 = Date.now(); r = await RR.verifierRecompense({ save: s, uid: 'm1', lire: muet, sauver, maintenant: D.fin + 1 });
ok(r === null && !s.recompensesMois && RR.enCours() === null && Date.now() - t0 < 2000, 'serveur muet : vérification terminée par le délai, rien noté, une autre pourra partir');
ok(RR.noterAvantPartie(s, 'm1', 1390, D.fin + 1) && RR.lireInstant('m1', '2026-12') === 1390, 'avant la partie : points connus (1390) notés pour décembre');
r = await RR.verifierRecompense({ save: s, uid: 'm1', lire: lireAvec({ points: 1440 }), sauver, maintenant: D.fin + 99999 });
ok(r?.donne?.rang === 'Platine', 'serveur revenu, partie gagnée entre-temps (1440) : récompense avec les points d\'avant (Platine)', r);
ok(!RR.noterAvantPartie(s, 'm1', 1500, D.fin + 1), 'mois déjà traité : rien noté');
ok(!RR.noterAvantPartie(neuf(), 'm2', 1500, D.fin - 1) && !RR.noterAvantPartie(neuf(), 'm2', 1500, J.fin + 1), 'avant minuit ou en janvier (le serveur fait foi) : rien noté');
ok(RR.noterInstant('m3', '2026-12', 1000) && !RR.noterAvantPartie(neuf(), 'm3', 1500, D.fin + 1) && RR.lireInstant('m3', '2026-12') === 1000, 'les points de minuit ne sont jamais remplacés');
delete globalThis.__DELAI_RECOMPENSE_RANG;

// ---------- 4. Janvier : rang lu au serveur (classement enregistré AVANT la baisse de moitié) ----------
s = neuf(); s.recompensesMois = { '2026-12': 'Or' };
r = await RR.verifierRecompense({ save: s, uid: 'u1', lire: lireAvec({ points: 950 }), sauver, maintenant: J.fin + 1 });
ok(r === null && !('2027-01' in s.recompensesMois), 'fonction SQL pas installée (PGRST202) : rien donné, on attend, sans erreur');
r = await RR.verifierRecompense({ save: s, uid: 'u1', lire: lireAvec(null, { mois: async () => ({ clos: false }) }), sauver, maintenant: J.fin + 1 });
ok(r === null && !('2027-01' in s.recompensesMois), 'mois pas encore fermé au serveur (horloge du téléphone en avance) : on attend');
let demande = null;
r = await RR.verifierRecompense({ save: s, uid: 'u1', lire: lireAvec({ points: 950 }, { mois: async id => { demande = id; return { clos: true, points: 1900 }; } }), sauver, maintenant: J.fin + 1 });
ok(demande === '2027-01' && r?.donne?.rang === 'Maître de la Toupie' && s.ecrous === 700, 'janvier : 1900 avant la baisse (950 après) → Maître de la Toupie +600, pas Platine', { demande, s });
s = neuf(); r = await RR.verifierRecompense({ save: s, uid: 'u2', lire: lireAvec(null, { mois: async () => ({ clos: true, points: null }) }), sauver, maintenant: J.fin + 1 });
ok(r?.aucun && s.recompensesMois['2027-01'] === '' && s.ecrous === 100, 'janvier sans partie classée : rien donné, mois marqué');
s = neuf(); r = await RR.verifierRecompense({ save: s, uid: 'u2', lire: lireAvec(null, { mois: async () => { throw Object.assign(new Error('reseau'), { code: 'reseau' }); } }), sauver, maintenant: J.fin + 1 });
ok(r === null && !s.recompensesMois, 'janvier hors connexion : réessayé plus tard');
// Pas de rattrapage : décembre non réclamé avant le 1/02 est perdu
s = neuf(); r = await RR.verifierRecompense({ save: s, uid: 'u9', lire: lireAvec({ points: 1500 }, { mois: async () => ({ clos: true, points: 300 }) }), sauver, maintenant: J.fin + 1 });
ok(r?.donne?.mois === '2027-01' && r?.donne?.rang === 'Bronze' && !('2026-12' in s.recompensesMois), 'après le 31/01 : seulement janvier, pas de rattrapage de décembre');

// ---------- 5. Deux appareils : fusion sans doublon ----------
const a = neuf(), b = neuf();
RR.donner(a, '2026-12', 'Diamant');
ok(a.ecrous === 550, 'appareil A : Diamant reçu');
ok(RR.fusionRecompensesMois(b, a) && b.ecrous === 550 && b.recompensesMois['2026-12'] === 'Diamant', 'copie B (sans la remise) fusionnée : la remise est reportée une fois', b);
ok(!RR.fusionRecompensesMois(b, a) && b.ecrous === 550, 'fusion rejouée : rien de plus');
const c = neuf(); RR.donner(c, '2026-12', 'Bois');
ok(!RR.fusionRecompensesMois(c, a) && c.ecrous === 150, 'chaque appareil a déjà reçu décembre : jamais deux fois');
ok(!RR.fusionRecompensesMois(neuf(), { recompensesMois: { '2026-12': 'Inventé', '1999-01': 'Diamant', '2027-01': 5 } }), 'fusion : rang inconnu, mois inconnu ou mauvais type ignorés');
r = await RR.verifierRecompense({ save: b, uid: 'u1', lire: lireAvec({ points: 1950 }), sauver, maintenant: D.fin + 1 });
ok(r === null && b.ecrous === 550, 'après fusion : l\'autre appareil ne redonne pas décembre');

// ---------- 6. Journal des boîtes : source « rang_mois » (jamais « rang ») ----------
const j = neuf(); const oriG = await imp('src/origines.js'); oriG.demarrer(j);
RR.donner(j, '2026-12', 'Platine');
const txt = JSON.stringify(j.origines || {});
ok(txt.includes('rang_mois') && !/"s":"rang"/.test(txt), 'journal : boîtes notées « rang_mois » (le suivi ne les confond pas avec les boîtes de rang atteint)', txt.slice(0, 300));
const k = neuf(); oriG.demarrer(k); RR.fusionRecompensesMois(k, { recompensesMois: { '2026-12': 'Platine' } });
ok(k.boites === 3 && !JSON.stringify(k.origines || {}).includes('rang_mois'), 'fusion : pas de deuxième ligne au journal (rapprochée comme « fusion »)');

// ---------- 7. Minuteur de minuit ----------
let horloge = D.fin - 50, vu = null;
const stop = RR.programmerFin(m => { vu = m.id; }, () => horloge);
await new Promise(ok2 => setTimeout(ok2, 20)); ok(vu === null, 'minuteur : rien avant minuit');
horloge = D.fin + 1; await new Promise(ok2 => setTimeout(ok2, 80)); stop();
ok(vu === '2026-12', 'minuteur : déclenché à minuit pour décembre');

const n = res.filter(Boolean).length;
console.log(`\n${n}/${res.length} réussis`);
process.exit(n === res.length ? 0 : 1);
