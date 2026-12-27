// Journal de progression (27/12) : origine des écrous et des boîtes (src/origines.js), sans navigateur ni serveur.
// Parcours écrous gagnés → boîte achetée → boîte ouverte ; premier gagné, premier dépensé ; solde « avant le suivi » ;
// file plafonnée ; lignée et copies écartées ; envoi raté = lignes gardées ; interrupteur ; rien ne change pour le joueur.
//   node tests/suivi-boites.mjs
import { register } from 'node:module';
// « three » (importé par src/skins.js) : la copie du jeu, vendor/three.module.js
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../vendor/three.module.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const memoire = new Map();
globalThis.location = { search: '', hostname: 'localhost', pathname: '/', hash: '' }; globalThis.window = globalThis;
globalThis.localStorage = { getItem: k => (memoire.has(k) ? memoire.get(k) : null), setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
const O = await import('../src/origines.js');
const { recompenser, acheterProduit, boitesDeRang } = await import('../src/progression.js');
const { tirerLots } = await import('../src/tirage-boites.js');
const { DEPART } = await import('../src/data/pieces.js');
let echecs = 0;
const ok = (c, t) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + t); if (!c) echecs++; };
const neuve = () => ({ collection: Object.fromEntries(Object.values(DEPART).map(id => [id, 1])), equipe: { ...DEPART }, nouveau: [], boites: 1, parties: 0, victoires: 0,
  meilleure: 0, ecrous: 0, xp: 0, niveau: 1, rangPoints: 0, terrains: ['t0'], bureaux: ['bois'], boitesSansLegendaire: 0, skins: {} });
const file = () => O.file();
const vider = () => memoire.delete('toupie-cafard-2-journal');
const total = (k, champ) => file().filter(l => !k || l.k === k).reduce((t, l) => t + (+l[champ] || 0), 0);

// 1. Parcours : nouvelle partie, écrous gagnés, boîte achetée, boîte ouverte
vider();
const s = neuve(); O.demarrer(s);
ok(file()[0]?.k === 'depart' && file()[0].s === 'offerte' && file()[0].b === 1, 'partie neuve : la boîte offerte est notée « offerte »');
const gain1 = recompenser(s, 1, 'normale').ecrous, gain2 = recompenser(s, 2, 'normale').ecrous;
ok(file().filter(l => l.k === 'gain' && l.s === 'partie').length === 2 && total('gain', 'e') === gain1 + gain2, `2 parties notées (${gain1} + ${gain2} écrous)`);
s.ecrous += 0; O.gainEcrous(s, 'mission', 0);
const ecrousAvant = s.ecrous, boitesAvant = s.boites;
s.ecrous = Math.max(s.ecrous, 100); O.rapprocher(s); // de quoi payer (écart noté : endroit non noté)
const ecartE = s.ecrous - ecrousAvant;
ok(!ecartE || file().some(l => l.k === 'ecart' && l.e === ecartE && l.s === 'inconnue'), 'solde changé hors du journal : ligne « ecart », source inconnue');
ok(acheterProduit(s, { pieces: 1, prix: 100 }) && s.boites === boitesAvant + 1, 'boîte achetée 100 écrous (le jeu achète comme avant)');
const dep = file().find(l => l.k === 'depense');
const somme = Object.values(dep.d.e).reduce((t, v) => t + v, 0);
ok(dep.e === -100 && dep.b === 1 && Math.abs(somme - 100) < 0.01, `dépense notée, composition ${JSON.stringify(dep.d.e)}`);
ok(dep.d.e.partie === Math.min(100, gain1 + gain2), 'premier gagné, premier dépensé : les écrous des parties partent les premiers');
// la boîte offerte est la plus ancienne : elle s'ouvre d'abord, puis celle achetée
const l1 = tirerLots(s, 1), l2 = tirerLots(s, 1);
const ouv = file().filter(l => l.k === 'ouverture');
ok(ouv.length === 2 && ouv[0].s === 'offerte' && ouv[1].s === 'ecrous', 'ouvertures : la boîte offerte puis la boîte achetée en écrous');
ok(JSON.stringify(ouv[1].d.e) === JSON.stringify(dep.d.e), 'la boîte achetée garde les écrous qui l\'ont payée');
const id2 = l2[0].piece?.id || l2[0].terrain?.id || l2[0].bureau?.id || l2[0].coffre;
ok(ouv[1].d.contenu && Object.keys(ouv[1].d.contenu).length > 0, `contenu de la boîte noté (${JSON.stringify(ouv[1].d.contenu)}, tirage ${l2[0].type} ${id2 ?? ''})`);
ok(file().every(l => l.id && l.j === s.origines.j && l.n > 0 && l.a && l.t), 'chaque ligne : identifiant, lignée, numéro, appareil, heure');
ok(new Set(file().map(l => l.id)).size === file().length, 'identifiants tous différents');
ok(Math.abs(s.origines.vuE - s.ecrous) < 0.01 && s.origines.vuB === s.boites, 'le journal explique exactement le solde (écrous et boîtes)');
O.rapprocher(s); ok(!file().some((l, i, f) => i === f.length - 1 && l.k === 'ecart'), 'rien d\'inexpliqué : pas de ligne « ecart » de plus');

// 2. Joueur actuel : son solde devient « avant le suivi »
vider();
const a = { ...neuve(), ecrous: 50000, boites: 40, parties: 300 }; O.demarrer(a);
ok(file().length === 1 && file()[0].k === 'depart' && file()[0].s === 'avant' && file()[0].e === 50000 && file()[0].b === 40, 'sauvegarde existante : 50 000 écrous et 40 boîtes « avant le suivi »');
O.demarrer(a); ok(file().length === 1, 'deuxième chargement : rien de plus');
ok(acheterProduit(a, { pieces: 5, prix: 450 }) && file()[1].d.e.avant === 450, 'achat payé par les écrous « avant le suivi »');
tirerLots(a, 1); ok(file()[2].s === 'avant', 'boîte ouverte : une des 40 boîtes d\'avant (les plus anciennes d\'abord)');
boitesDeRang(a, 999999); ok(file().filter(l => l.k === 'boite' && l.s === 'rang').length === 7, 'boîtes de rang : 7 lignes « rang »');

// 3. Rien ne change pour le joueur : mêmes soldes avec et sans suivi
const comparer = coupe => { globalThis.__SANS_SUIVI_BOITES = coupe; vider(); const x = neuve(); O.demarrer(x); for (let i = 1; i <= 8; i++) recompenser(x, i, 'normale');
  acheterProduit(x, { pieces: 1, prix: 100 }); globalThis.__SANS_SUIVI_BOITES = false; return { e: x.ecrous, b: x.boites, xp: x.xp, n: x.niveau, o: !!x.origines, f: file().length }; };
const avec = comparer(false), sans = comparer(true);
ok(avec.e === sans.e && avec.b === sans.b && avec.xp === sans.xp && avec.n === sans.n, `mêmes soldes avec et sans suivi (${avec.e} écrous, ${avec.b} boîtes)`);
ok(!sans.o && sans.f === 0 && avec.f > 0, 'interrupteur __SANS_SUIVI_BOITES : rien dans la sauvegarde, rien dans la file');

// 4. Lots plafonnés, file plafonnée
vider();
const p = neuve(); O.demarrer(p);
for (let i = 0; i < 300; i++) { p.ecrous += 5; O.gainEcrous(p, i % 2 ? 'partie' : 'mission', 5); p.boites++; O.gainBoites(p, i % 3 ? 'niveau' : 'succes', 1); }
ok(p.origines.e.length <= 30 && p.origines.b.length <= 30, `lots plafonnés (${p.origines.e.length} lots d'écrous, ${p.origines.b.length} de boîtes)`);
ok(JSON.stringify(p.origines).length < 6000, `taille dans la sauvegarde : ${JSON.stringify(p.origines).length} octets`);
for (let i = 0; i < 2500; i++) { p.ecrous += 5; O.gainEcrous(p, 'partie', 5); }
const f = file(), res = f.filter(l => l.k === 'resume');
ok(f.length <= 2000 && res.length > 0, `file plafonnée : ${f.length} lignes dont ${res.length} de résumé`);
ok(Math.abs(f.reduce((t, l) => t + (+l.e || 0), 0) - p.ecrous) < 0.01, 'résumés compris, la file explique toujours le solde d\'écrous');

// 5. Envoi : raté = lignes gardées ; réussi = file vidée ; serveur sans la fonction = plus d'essai
vider();
const e = neuve(); O.demarrer(e); recompenser(e, 1, 'normale');
const n0 = file().length;
let r = await O.envoyerJournal(async () => { throw Object.assign(new Error('réseau'), { code: 'reseau' }); });
ok(r === false && file().length === n0, 'envoi raté (réseau) : lignes gardées, le jeu continue');
ok(await O.envoyerJournal(async () => { throw new Error('jamais appelé'); }) === false && file().length === n0, 'réseau en panne : pas de nouvel essai tout de suite');
const O2 = await import('../src/origines.js?b');
let recues = [];
r = await O2.envoyerJournal(async l => { recues = l; });
ok(r === true && recues.length === n0 && O2.file().length === 0, `envoi réussi : ${recues.length} lignes parties, file vidée`);
const O3 = await import('../src/origines.js?c');
e.ecrous += 5; O3.gainEcrous(e, 'partie', 5);
let appels = 0;
await O3.envoyerJournal(async () => { appels++; throw Object.assign(new Error('Could not find the function public.suivi_boites_envoyer'), { code: 'PGRST202' }); });
await O3.envoyerJournal(async () => { appels++; });
ok(appels === 1 && O3.file().length === 1, 'partie serveur pas installée : un seul essai par session, lignes gardées');

// 6. Deux appareils : lignée, copie écartée
vider();
const A = neuve(); O.demarrer(A); recompenser(A, 1, 'normale');
const B = structuredClone(A); O.nouvelleLignee(B); // B reprend la copie de A
ok(B.origines.j !== A.origines.j && B.origines.anc[0].j === A.origines.j, 'copie reprise sur un autre appareil : nouvelle lignée, l\'ancienne en mémoire');
const nPoint = B.origines.anc[0].n;
recompenser(A, 2, 'normale'); recompenser(B, 3, 'normale'); // chacun joue de son côté
const K = structuredClone(B); O.nouvelleLignee(K); O.ecarter(K, [JSON.stringify(A)]); // A garde la copie de B (conflit)
const ec = file().find(l => l.k === 'ecarte');
ok(ec && ec.d.j === A.origines.j && ec.d.apres === nPoint, `conflit : la copie de A est écartée après la ligne ${nPoint} (le début reste compté)`);
const sansCompte = neuve(); O.demarrer(sansCompte);
O.ecarter(K, [sansCompte]);
ok(file().filter(l => l.k === 'ecarte').pop().d.apres === 0, 'progression sans compte remplacée : écartée en entier');

console.log(echecs ? `${echecs} ÉCHEC(S)` : 'Tous les essais passent');
process.exit(echecs ? 1 : 0);
