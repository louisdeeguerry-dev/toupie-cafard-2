// 28/12 soir (Louis : le Coup de pouce monte du même pourcentage par achat que l'Élan, « c'est juste une redirection ») : POINT.pouce 3,8 → 1,5, prix propre × 0,39.
// 1) un achat commun = +42,75 % comme l'Élan, lots 8 / 21 / 41 / 67 💰 ; 2) les pièces gardent leur effet (1,2 % au plus), bonus = malus en valeur ;
// 3) bots : achats au nouveau prix, force contre les gobelins et en duel = le nouvel effet ; 4) __POUCE_AVANT_ELAN_28_12 = la version 9689702 EXACTEMENT
// (relevé complet comparé à une copie de src/ tirée de git : 9689702 doit être dans le dépôt). Usage : node tests/pouce-elan-28-12.mjs
import { spawnSync, execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let rate = 0; const ok = (c, m, d) => { console.log((c ? '✔ ' : '✘ ') + m + (c || d === undefined ? '' : '\n    ' + JSON.stringify(d).slice(0, 400))); if (!c) rate++; };
// Relevé d'un dossier src/ : tables, pièces à chaque niveau, prix des lots, effets, augmentes, bots
const releve = (src, av) => JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', `globalThis.__DEGATS_ACHAT_AVANT_29_12 = globalThis.__PIECES_FORCE_AVANT_29_12 = globalThis.__COUPS_AVANT_29_12 = globalThis.__PIECES_PLANCHER_AVANT_29_12 = globalThis.__CRITIQUE_PRIX_AVANT_28_12 = globalThis.__FEU_PRIX_AVANT_28_12 = true; ${av ? 'globalThis.__POUCE_AVANT_ELAN_28_12 = true;' : ''}
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const u = f => ${JSON.stringify(pathToFileURL(src).href)} + '/' + f;
const P = await import(u('data/pieces.js')), S = await import(u('stats.js')), B = await import(u('data/boutique.js')), A = await import(u('data/augmentes.js')), BO = await import(u('bots.js'));
const ids = S.STATS.map(x => x.id), lots = id => { const r = []; let n = 0; for (let i = 0; i < 6; i++) { const q = B.paquet(B.AMELIO[id], n, 'commune'); if (!q) break; r.push(q.prix); n += q.achats; } return r; };
const pieces = Object.fromEntries(P.PIECES.map(p => [p.id, [1, 2, 3, 4, 5].map(k => Object.fromEntries(Object.entries(P.niveauxPiece(p, k)).map(([s, v]) => [s, v * (P.POINT[s] ?? 1)])))]));
const avecPouce = P.PIECES.filter(p => P.niveauxPiece(p, 1).pouce).map(p => p.id);
const bot = (eq, ach, niv) => { const s = S.statsToupie({ ...P.DEPART, ...eq }, ach, niv); return { pouce: s.pouce, gob: BO.gainPouce(s.pouce || 0), duel: BO.grandeursDuel(s) }; };
console.log(JSON.stringify({ POINT: P.POINT, PRIX: P.PRIX_PROPRE, BUDGET: P.BUDGET_POINTS, pieces, avecPouce,
  bilans: Object.fromEntries(avecPouce.map(id => [id, [1, 2, 3, 4, 5].map(k => P.bilanValeur(P.niveauxPiece(P.PIECE[id], k)))])),
  lots: Object.fromEntries(ids.filter(i => B.AMELIO[i] && i !== 'multi').map(i => [i, lots(i)])),
  eff: Object.fromEntries(ids.flatMap(i => [1, 3, 10].map(n => [i + n, S.calculer({ [i]: n })]))),
  aug: A.AUGMENTES.map(a => [a.id, a.fx, a.desc]), base: S.elanDeBase(),
  bots: { p3: bot({}, { pouce: 3 }, {}), p9: bot({}, { pouce: 9 }, {}), moletee: bot({ couronne: 'couronne-moletee' }, {}, { 'couronne-moletee': 5 }), crampons: bot({ pointe: 'pointe-crampons' }, {}, { 'pointe-crampons': 3 }) } }));`], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout);

// Copie de src/ de la version en ligne (9689702)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tc2-9689702-'));
execSync(`git -C "${R}" archive 9689702 src | tar -x -C "${tmp.replace(/\\/g, '/')}"`, { shell: 'bash' });
const V = releve(path.join(tmp, 'src'), false), A = releve(path.join(R, 'src'), true), N = releve(path.join(R, 'src'), false);
fs.rmSync(tmp, { recursive: true, force: true });

// 4) l'interrupteur
const diff = (a, b, ch = '') => { if (typeof a !== typeof b) return [ch]; if (a && typeof a === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diff(a[k], b?.[k], ch + '.' + k)); return Object.is(a, b) ? [] : [ch]; };
const d = diff(V, A);
ok(!d.length, `__POUCE_AVANT_ELAN_28_12 : tout est identique à 9689702 (POINT, prix, ${Object.keys(V.pieces).length} pièces × 5 niveaux, lots, effets, augmentes, bots)`, d.slice(0, 10));

// 1) l'achat commun
const cm = r => 100 * r.eff.pouce3.pouce * r.base - 100 * S0(r) * r.base, S0 = r => r.eff.pouce1.pouce - (r.eff.pouce3.pouce - r.eff.pouce1.pouce) / 2;
const pct = r => 100 * ((r.eff.pouce3.pouce - S0(r)) / S0(r)), elan = r => 100 * (r.eff.elan3.vitesse - r.eff.elan1.vitesse) * 1.5 / (r.eff.elan1.vitesse - (r.eff.elan3.vitesse - r.eff.elan1.vitesse) / 2);
ok(Math.abs(pct(V) - 108.3) < 0.01 && Math.abs(pct(N) - 42.75) < 1e-6 && Math.abs(pct(N) - elan(N)) < 1e-6, `un achat commun : +${pct(V).toFixed(1)} % → +${pct(N).toFixed(2)} % (Élan +${elan(N).toFixed(2)} %), +${cm(V).toFixed(1)} → +${cm(N).toFixed(1)} cm/s`);
ok(Math.abs(N.POINT.pouce - 3.8 * 42.75 / 108.3) < 1e-12 && N.PRIX.pouce === 0.39, `POINT.pouce ${V.POINT.pouce} → ${N.POINT.pouce.toFixed(4)}, prix propre ${V.PRIX.pouce ?? 1} → ${N.PRIX.pouce}`);
ok(N.lots.pouce.slice(0, 4).join() === '8,21,41,67' && V.lots.pouce.slice(0, 4).join() === '19,54,105,172', `lots : ${V.lots.pouce.slice(0, 4).join(' / ')} → ${N.lots.pouce.slice(0, 4).join(' / ')} 💰`);
// Rien d'autre ne change dans la boutique ni dans les effets des autres stats
const autres = Object.keys(V.lots).filter(i => i !== 'pouce' && V.lots[i].join() !== N.lots[i].join());
ok(!autres.length && diff({ ...V.POINT, pouce: 0 }, { ...N.POINT, pouce: 0 }).length === 0 && diff({ ...V.PRIX, pouce: 0 }, { ...N.PRIX, pouce: 0 }).length === 0, 'les autres stats gardent leur POINT, leur prix et leurs lots', autres);
const effAutres = Object.keys(V.eff).filter(k => !k.startsWith('pouce') && diff(V.eff[k], N.eff[k]).length);
ok(!effAutres.length, 'acheter une autre stat donne exactement le même effet qu\'avant', effAutres);

// 2) les pièces
let ecart = 0, autre = 0; const touchees = [];
for (const id in V.pieces) V.pieces[id].forEach((n, k) => { for (const s of new Set([...Object.keys(n), ...Object.keys(N.pieces[id][k])])) { const a = n[s] || 0, b = N.pieces[id][k][s] || 0; if (Math.abs(a - b) < 1e-12) continue; const e = Math.abs(b / a - 1); if (s === 'pouce' || N.avecPouce.includes(id)) { ecart = Math.max(ecart, e); if (!touchees.includes(id)) touchees.push(id); } else autre = Math.max(autre, e); } });
ok(N.avecPouce.length === 13 && ecart <= 0.0125, `${N.avecPouce.length} pièces au Coup de pouce : même effet à ${(100 * ecart).toFixed(2)} % près (${touchees.length} bougent)`);
ok(autre <= 0.0025, `autres pièces : effet bougé de ${(100 * autre).toFixed(2)} % au plus (rabot commun)`);
ok(Object.values(N.bilans).flat().every(b => Math.abs(b.gain - b.perte) < 1e-9), 'pièces au Coup de pouce : autant de bonus que de malus en valeur, aux 5 niveaux');
// augmentes : aucune ne donne de Coup de pouce (ni la Mutation, qui tire parmi d'autres stats) : textes et effets inchangés
ok(!N.aug.some(([, fx]) => JSON.stringify(fx).includes('pouce')) && !diff(V.aug, N.aug).length, 'augmentes : aucune ne touche au Coup de pouce ; toutes identiques');

// 3) bots (ils n'achètent pas le Coup de pouce de leur propre chef : ni COMBAT, ni BUREAU, ni stratégie ; s'ils l'avaient, prix et effet suivent)
ok(Math.abs(N.bots.p3.pouce - N.eff.pouce3.pouce) < 1e-12 && N.bots.p3.gob < V.bots.p3.gob && N.bots.p3.duel[15] < V.bots.p3.duel[15], `bot à 3 points achetés : part ${V.bots.p3.pouce.toFixed(3)} → ${N.bots.p3.pouce.toFixed(3)}, gobelins ×${V.bots.p3.gob.toFixed(3)} → ×${N.bots.p3.gob.toFixed(3)}, duel ${V.bots.p3.duel[15].toFixed(3)} → ${N.bots.p3.duel[15].toFixed(3)}`);
for (const k of ['moletee', 'crampons']) ok(Math.abs(N.bots[k].pouce / V.bots[k].pouce - 1) <= 0.0125 && N.bots[k].duel.every((x, i) => i === 15 || Math.abs(x - V.bots[k].duel[i]) < 0.003), `bot équipé (${k}) : Coup de pouce ${V.bots[k].pouce.toFixed(4)} → ${N.bots[k].pouce.toFixed(4)}, le reste du duel à 0,003 près`);
console.log(rate ? `✘ ${rate} échec(s)` : '✔ tout est bon'); process.exit(rate ? 1 : 0);
