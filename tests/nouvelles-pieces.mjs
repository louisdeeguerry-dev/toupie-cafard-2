// 26/12 (Équilibreur) : les 8 pièces de docs/IDEES-PIECES.md , les 8 du Coup de pouce et les 7 des Lames déployables (27/12) marchent avec le reste du jeu : boîtes, bots, sauvegardes (ancienne et avec
// les nouvelles pièces), succès, missions, recherche, budget bonus = malus. Usage : node tests/nouvelles-pieces.mjs
import assert from 'node:assert/strict'; import { register } from 'node:module';
// 28/12 : skins.js importe « three » (importmap de la page) ; hors navigateur, même fichier : vendor/three.module.js
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, n) => s === 'three' ? { url: ${JSON.stringify(new URL('../vendor/three.module.js', import.meta.url).href)}, shortCircuit: true } : n(s, c);`));
const memoire = new Map();
globalThis.localStorage = { getItem: k => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
globalThis.window = globalThis; globalThis.location = { hostname: 'toupieroyale.fr' };
const P = await import('../src/data/pieces.js'), { charger, sauver } = await import('../src/save.js'), B = await import('../src/bots.js'), ST = await import('../src/stats.js');
const NEUVES = ['engrenage-briquet', 'engrenage-conique', 'ressort-dynamo', 'base-soucoupe', 'base-compte-tours', 'couronne-masselottes', 'pointe-helice', 'pointe-retournable',
  'couronne-moletee', 'base-roue-libre', 'ame-de', 'ressort-poussoir', 'pointe-crampons', 'base-savonnette', 'couronne-miroir', 'engrenage-graisse',
  'couronne-canif', 'couronne-eventail', 'couronne-faucheuse', 'ame-parapluie', 'ame-libellule', 'base-masselottes', 'base-tiroirs', ...P.IDS_28_12], CLE = 'toupie-cafard-2-v1'; // 28/12 : + les 24 nouvelles
assert.equal(P.PIECES.length, 142); assert.equal(new Set(P.PIECES.map(p => p.id)).size, 142);
// 1. budget : bonus = malus, comme les autres pièces de la même rareté
const totaux = p => Object.values(P.niveauxPiece(p, 1)).reduce((t, v) => (t[v > 0 ? 0 : 1] += Math.abs(v), t), [0, 0]);
for (const id of NEUVES) { const p = P.PIECE[id], [b, m] = totaux(p); console.log(id.padEnd(22), 'bonus', b.toFixed(2), 'malus', m.toFixed(2)); for (const s of Object.keys(p.niveaux)) assert.ok(ST.STATS.some(x => x.id === s), s); for (const st of Object.values(ST.statsToupie({ ...P.DEPART, [p.slot]: id }, {}, { [id]: 5 }))) assert.ok(typeof st !== 'number' || Number.isFinite(st), id); }
// 2. boîtes : toutes sortent
const vu = {}; for (let i = 0; i < 60000; i++) { const l = P.tirerBoite([]); if (l.type === 'piece') vu[l.piece.id] = (vu[l.piece.id] || 0) + 1; }
for (const id of NEUVES) assert.ok(vu[id] > 0, `${id} ne sort jamais`); console.log('boîtes (60 000) :', NEUVES.map(id => id + ' ' + vu[id]).join(', '));
// 3. bots : la portent sans erreur, tours complets
const porte = {}; for (let i = 0; i < 4000; i++) { const b = B.creerBot('B' + i); for (const id of Object.values(b.equipe)) { assert.ok(P.PIECE[id]); porte[id] = (porte[id] || 0) + 1; } }
console.log('bots (4 000) :', NEUVES.map(id => id + ' ' + (porte[id] || 0)).join(', '));
for (const id of NEUVES) { const b = B.creerBot('T'), c = B.creerBot('U'); b.equipe[P.PIECE[id].slot] = id; b.nivPieces = { ...b.nivPieces, [id]: 5 }; b.argent = 200; b.vies = c.vies = 100; for (let e = 1; e <= 8; e++) { B.jouerLancerBot(b, e, e); B.finMancheBot(b, e, e); B.duelSimule(b, c); } assert.ok(Number.isFinite(b.argent), id); }
// 4. sauvegardes : ancienne (95 pièces) intacte ; avec les nouvelles, gardées et équipées
const DEP = P.DEPART, anciennes = P.PIECES.filter(p => !NEUVES.includes(p.id)), base = { epoque: '2026-11-29a', tutoFait: true, tutoRecompense: true, parties: 7, victoires: 2, ecrous: 340, monnaieVerifiee: 1, xp: 120, niveau: 3, boites: 2, bureaux: ['bois'], bureau: 'bois' };
const col = Object.fromEntries(anciennes.map(p => [p.id, 3])), eq = { ...DEP, base: 'base-gyro', pointe: 'pointe-pivot' };
memoire.set(CLE, JSON.stringify({ ...base, collection: col, equipe: eq })); let s = charger(); assert.deepEqual(s.collection, col); assert.deepEqual(s.equipe, eq);
const eq2 = { ...DEP, ...Object.fromEntries(NEUVES.map(id => [P.PIECE[id].slot, id])) }, col2 = { ...col, ...Object.fromEntries(NEUVES.map(id => [id, 5])) };
memoire.set(CLE, JSON.stringify({ ...base, collection: col2, equipe: eq2 })); s = charger(); assert.deepEqual(s.collection, col2); assert.deepEqual(s.equipe, eq2); sauver(s); s = charger(); assert.deepEqual(s.equipe, eq2);
// 5. succès et missions : une nouvelle pièce compte comme les autres
const SU = await import('../src/succes.js'), MI = await import('../src/missions.js'), ID = d => SU.liste().find(x => x.id === d.id), D = await import('../src/data/succes.js');
for (const id of NEUVES) { // un joueur qui n'a QUE cette nouvelle pièce, en double et équipée : mêmes succès qu'avec une ancienne du même emplacement
  const avec = x => { const sv = { ...base, terrains: [], collection: { ...Object.fromEntries(Object.values(DEP).map(i => [i, 1])), [x]: 2 }, equipe: { ...DEP, [P.PIECE[x].slot]: x } }; SU.initSucces(sv); SU.verifier(); return sv.succes.atteints.join(); };
  assert.equal(avec(id), avec(anciennes.find(p => p.slot === P.PIECE[id].slot && !P.estDepart(p.id)).id)); }
const sm = { ...base, terrains: [], collection: { ...col }, equipe: { ...DEP } }; MI.initMissions(sm); let donnees = 0;
for (let i = 0; i < 1500; i++) for (const p of Object.keys(MI.PERIODES)) { for (const x of MI.missions(p)) MI.enregistrer(x.evt, 999); for (const x of MI.missions(p)) if (x.piece) MI.reclamer(x.id); MI.reclamerBonus(p); Object.assign(sm.missions[p], { recues: [], bonusRecu: false }); }
for (const x of Object.keys(sm.collection)) { assert.ok(P.PIECE[x]); if (NEUVES.includes(x)) donnees += sm.collection[x]; } console.log('missions : pièces neuves reçues', donnees);
for (const id of NEUVES) assert.ok(ST.piecesRecherche(P.PIECE[id].nom).some(x => (x.p || x).id === id), 'recherche ' + id);
console.log('succès liés aux pièces :', D.SUCCES.filter(d => d.etat).map(d => `${d.id} (${d.etat} ≥ ${d.obj})`).join(', '));
console.log('tout marche avec', P.PIECES.length, 'pièces');
