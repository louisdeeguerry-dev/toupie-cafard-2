// 28/12 : les 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md) dans le jeu, sans navigateur. Usage : node tests/pieces-28-12.mjs
// Contrôle : liste et raretés, 118 pièces d'avant comme sans les 24 (quelques-unes à peine freinées), aucune en baisse face au budget 1,6, bonus = malus (malus de Lames déployables hors budget), stats jamais sous 0,
// textes anglais, sauvegarde avec une pièce inconnue (version plus récente) gardée, interrupteur __SANS_PIECES_28_12 (relancé à part :
// plus de tirage, ni boîtes, ni bots, ni comptage ; celles déjà possédées restent), et, quand la branche de l'Artiste est fusionnée,
// id, nom, rareté, forme et couleur identiques à src/data/pieces24.js.
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const SANS = process.argv.includes('--sans');
if (SANS) globalThis.__SANS_PIECES_28_12 = true;
const memoire = new Map();
globalThis.localStorage = { getItem: k => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
globalThis.window = globalThis; globalThis.location = { hostname: 'toupieroyale.fr' };
const P = await import('../src/data/pieces.js'), ST = await import('../src/stats.js'), B = await import('../src/bots.js'), { chancesBoite } = await import('../src/chances.js');
const { charger, sauver } = await import('../src/save.js'), CLE = 'toupie-cafard-2-v1';
const NEUVES = P.IDS_28_12, neuve = new Set(NEUVES);
const base = { epoque: '2026-11-29a', tutoFait: true, tutoRecompense: true, parties: 7, victoires: 2, ecrous: 340, monnaieVerifiee: 1, xp: 120, niveau: 3, boites: 2, bureaux: ['bois'], terrains: [], terrain: 'aucun' };
const departs = () => Object.fromEntries(Object.values(P.DEPART).map(i => [i, 1]));

if (SANS) {
  assert.ok(NEUVES.every(id => P.PIECE[id].horsTirage), 'toutes marquées hors tirage');
  const vu = new Set(); for (let i = 0; i < 80000; i++) { const l = P.tirerBoite([]); if (l.type === 'piece') vu.add(l.piece.id); for (const g of [true]) { const x = P.tirerBoite([], { garantie: g }); if (x.type === 'piece') vu.add(x.piece.id); } }
  assert.ok(![...vu].some(id => neuve.has(id)), 'une pièce retirée sort encore des boîtes');
  for (let i = 0; i < 3000; i++) for (const id of Object.values(B.creerBot('B' + i).equipe)) assert.ok(!neuve.has(id), 'un bot porte ' + id);
  const c = chancesBoite({}), avant = P.PIECES.filter(p => !neuve.has(p.id) && !P.estDepart(p.id));
  for (const r of c.raretes) assert.equal(r.pieces, avant.filter(p => p.rarete === r.id).length, 'chances ' + r.id);
  // déjà possédées : gardées, équipables, visibles pour leur propriétaire seulement
  const col = { ...departs(), 'base-tambour': 2, 'ame-filet': 1 }, eq = { ...P.DEPART, base: 'base-tambour', ame: 'ame-filet' };
  memoire.set(CLE, JSON.stringify({ ...base, collection: col, equipe: eq })); const s = charger();
  assert.deepEqual(s.collection, col); assert.deepEqual(s.equipe, eq);
  assert.ok(P.pieceVisible(P.PIECE['base-tambour'], s) && !P.pieceVisible(P.PIECE['base-turbine'], s) && P.pieceVisible(P.PIECE['base-standard'], s));
  console.log(`interrupteur : 0 pièce neuve en ${vu.size} pièces vues dans 160 000 boîtes, ni chez 3 000 bots ; 2 possédées gardées et équipées`);
  process.exit(0);
}

// 1. la liste du document
assert.equal(NEUVES.length, 24); assert.equal(P.PIECES.length, 142); assert.equal(new Set(P.PIECES.map(p => p.id)).size, 142); assert.equal(new Set(P.PIECES.map(p => p.nom)).size, 142);
const n1 = id => P.niveauxPiece(P.PIECE[id], 1), compte = f => NEUVES.filter(id => f(n1(id))).length;
assert.deepEqual(['commune', 'rare', 'epique', 'legendaire'].map(r => NEUVES.filter(id => P.PIECE[id].rarete === r).length), [5, 9, 7, 3]);
assert.equal(compte(n => n.amplification > 0), 6); assert.equal(compte(n => n.pouce < 0), 5); assert.equal(compte(n => n.deploie < 0), 3);
assert.ok(NEUVES.every(id => !P.PIECE[id].horsTirage && P.PIECE[id].desc && P.PIECE[id].forme && Number.isInteger(P.PIECE[id].couleur)));
// 2. les 118 pièces d'avant : mêmes valeurs qu'un jeu sans les 24 (le même fichier, sans la ligne qui les ajoute)
register('data:text/javascript,' + encodeURIComponent(`export async function load(u, c, s) { const r = await s(u, c); if (!u.endsWith('/src/data/pieces.js?sans24')) return r;
  const a = 'of PIECES_28_12) PIECES.push(', t = String(r.source); if (t.split(a).length !== 2) throw new Error('repère perdu'); return { ...r, source: t.replace(a, 'of []) PIECES.push(') }; }`));
const V = await import('../src/data/pieces.js?sans24'); assert.equal(V.PIECES.length, 118);
// 28/12 soir (budget 1,6 → 2,452272, personne ne baisse) : pour tenir le plancher, une passe compte les pièces des passes suivantes à leur valeur
// au budget 1,6 ; les 24 freinent donc un peu la hausse de quelques anciennes pièces (jamais sous leur valeur au budget 1,6). Au budget 1,6 : identiques.
const freinees = [];
for (const p of V.PIECES) for (const k of [1, 3, 5]) { const a = P.niveauxPiece(P.PIECE[p.id], k), b = V.niveauxPiece(p, k); if (JSON.stringify(a) === JSON.stringify(b)) continue;
  const ga = P.bilanValeur(a).gain, gb = V.bilanValeur(b).gain; assert.ok(P.BUDGET_POINTS > 1.6 && ga < gb + 1e-9 && ga > gb * 0.98, p.id + ' niveau ' + k); if (k === 1 && ga < gb - 1e-9) freinees.push(p.id); /* les autres : même force, malus répartis un peu autrement */ }
assert.ok(freinees.length <= 10, 'trop de pièces freinées par les 24 : ' + freinees.join(' '));
if (P.BUDGET_POINTS > 1.6) { globalThis.__PIECES_FORCE_AVANT_28_12 = true; const A = await import('../src/data/pieces.js?avant'); delete globalThis.__PIECES_FORCE_AVANT_28_12;
  for (const p of A.PIECES) for (const k of [1, 5]) { const ga = P.bilanValeur(P.niveauxPiece(P.PIECE[p.id], k)).gain, g16 = A.bilanValeur(A.niveauxPiece(p, k)).gain; assert.ok(ga >= g16 - 1e-9 && (p.niveaux.nid || ga <= g16 * P.BUDGET_POINTS / 1.6 + 1e-9), 'baisse ou dépasse +53 % : ' + p.id + ' ' + k); } // Nid : arrondi au demi-cafard par niveau (niveauxPiece)
  assert.deepEqual(P.RABOT_28_12.impossibles, [], 'plancher impossible'); }
// 3. bonus = malus en valeur (prix des stats) à tous les niveaux, malus de Lames déployables à part ; stats jamais sous 0 au pire niveau
for (const id of NEUVES) for (let k = 1; k <= 5; k++) { const { gain, perte } = P.bilanValeur(P.niveauxPiece(P.PIECE[id], k)); assert.ok(Math.abs(gain - perte) < 1e-9 && gain <= P.BUDGET_POINTS * P.multiplicateurNiveau(k) + 1e-9, id + ' ' + k); }
for (const id of ['base-bouee', 'couronne-cerclee', 'ame-filet']) { assert.ok(Math.abs(n1(id).deploie + 0.5 * P.BUDGET_POINTS / 1.6) < 1e-12, id); /* 28/12 soir : suit le budget (−0,5 à 1,6, −0,625 à 2) */ const s = ST.statsToupie({ ...P.DEPART, [P.PIECE[id].slot]: id }, {}, { [id]: 5 }); assert.equal(s.deploie, 0, id + ' portée'); }
for (const id of NEUVES) { const s = ST.statsToupie({ ...P.DEPART, [P.PIECE[id].slot]: id }, {}, { [id]: 5 }); for (const [k, v] of Object.entries(s)) if (typeof v === 'number') assert.ok(Number.isFinite(v), id + ' ' + k); assert.ok(s.pouce >= 0, id + ' pouce'); }
// 4. textes anglais : nom et description
const EN = (await import('../src/data/i18n-en.js')).default;
for (const id of NEUVES) { const p = P.PIECE[id]; assert.ok(EN[p.nom], 'anglais ' + p.nom); assert.ok(EN[p.desc], 'anglais ' + id + ' (description)'); }
// 5. boîtes et bots : elles sortent ; chances : comptées
const vu = {}; for (let i = 0; i < 80000; i++) { const l = P.tirerBoite([]); if (l.type === 'piece') vu[l.piece.id] = 1; } assert.ok(NEUVES.every(id => vu[id]), 'une pièce neuve ne sort jamais');
const c = chancesBoite({}); for (const r of c.raretes) assert.equal(r.pieces, P.PIECES.filter(p => p.rarete === r.id && !P.estDepart(p.id)).length);
// 6. sauvegarde : une pièce d'une version plus récente (inconnue ici) est gardée, jamais équipée ; une neuve équipée le reste
const col = { ...departs(), 'piece-du-futur': 3, 'pointe-givre': 2 }, eq = { ...P.DEPART, pointe: 'pointe-givre', couronne: 'piece-du-futur' };
memoire.set(CLE, JSON.stringify({ ...base, collection: col, equipe: eq })); let s = charger();
assert.equal(s.collection['piece-du-futur'], 3); assert.equal(s.equipe.couronne, P.DEPART.couronne); assert.equal(s.equipe.pointe, 'pointe-givre');
sauver(s); s = charger(); assert.equal(s.collection['piece-du-futur'], 3); assert.ok(!('piece-du-futur' in (s.niveauxPieces || {})));
// 7. après la fusion de la branche de l'Artiste : mêmes id, noms, raretés, formes et couleurs que ses fiches de dessin
const fiches = fileURLToPath(new URL('../src/data/pieces24.js', import.meta.url));
if (existsSync(fiches)) { const { FICHES_24 } = await import('../src/data/pieces24.js'); assert.equal(FICHES_24.length, 24, 'fiches de l\'Artiste incomplètes');
  for (const f of FICHES_24) { const p = P.PIECE[f.id]; assert.ok(p, f.id); for (const k of ['slot', 'nom', 'rarete', 'forme', 'couleur']) assert.equal(p[k], f[k], f.id + ' ' + k); } console.log('fiches de l\'Artiste : identiques'); }
else console.log('(src/data/pieces24.js absent : fiches de l\'Artiste non comparées, à refaire après la fusion)');
// 8. l'interrupteur, dans un node à part (il se lit au chargement des modules)
process.stdout.write(execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--sans']).toString());
console.log(`OK : 24 pièces neuves, 118 pièces d'avant comme sans les 24 (${freinees.length} à peine freinées), aucune en baisse face au budget 1,6, budget, anglais, boîtes, sauvegarde, interrupteur`);
