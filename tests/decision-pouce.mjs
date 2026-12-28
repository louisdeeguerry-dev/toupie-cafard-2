// node tests/decision-pouce.mjs : la décision du Coup de pouce (src/decisionPouce.js) est pure, a un sens, et ne coûte presque rien à calculer
globalThis.__POINT = { pouce: 1.5 };
import assert from 'node:assert/strict';
const { statsToupie } = await import('../src/stats.js'), { DEPART } = await import('../src/data/pieces.js'), D = await import('../src/decisionPouce.js');
const N = Object.fromEntries(Object.values(DEPART).map(p => [p, 1]));
const top = (pts, x, z, vx, vz, o = {}) => { const s = statsToupie(DEPART, pts, N); return { s, x, z, vx, vz, rotation: s.tours * 0.8, rotationMax: s.tours, rotBase: s.tours, vitLancer: 0.8, ...o }; };
const plan = { h: 1, oublie: false, seTrompe: false, angle: 0, debut: 0, vue: 0.8 }, dec = (mes, cibles, o = {}) => D.decisionPouce({ mes, cibles, duel: true, temps: 2, plan, ...o });
const LOURD = { poids: 20, lames: 10 }, ENDURANT = { endurance: 20, equilibre: 10 };
// le lourd force contre l'endurant : il pousse vers lui ; l'endurant évite le lourd qui arrive : il ne pousse pas vers lui
let d = dec([top(LOURD, -0.08, 0, 0, 0.1)], [top(ENDURANT, 0.08, 0, 0, 0.1, { pouceFait: true })]); assert.equal(d?.but, 'forcer'); assert.ok(d.dx > 0.5);
assert.equal(dec([top(ENDURANT, 0.1, 0, 0, 0)], [top(LOURD, -0.25, 0, 0.6, 0)]), null); // 28/12 : l'autre a encore son geste, il garde le sien
d = dec([top(ENDURANT, 0.1, 0, 0, 0)], [top(LOURD, -0.25, 0, 0.6, 0, { pouceFait: true })]); assert.equal(d?.but, 'eviter');
assert.ok(D.prevoirContact([top(ENDURANT, 0.1, 0, 0, 0)], [top(LOURD, -0.25, 0, 0.6, 0)], d.dx * 0.3, d.dz * 0.3).tc > D.prevoirContact([top(ENDURANT, 0.1, 0, 0, 0)], [top(LOURD, -0.25, 0, 0.6, 0)]).tc);
assert.equal(dec([top(ENDURANT, 0.4, 0, 0, 0)], [top(LOURD, -0.4, 0, 0, 0)]), null); // rien ne vient : il garde son geste
assert.equal(dec([top(LOURD, -0.2, 0, 0, 0, { pouceFait: true })], [top(ENDURANT, 0.1, 0, 0, 0)]), null); // un seul geste par lancer
assert.equal(dec([top(LOURD, -0.2, 0, 0, 0)], [top(ENDURANT, 0.1, 0, 0, 0)], { plan: { ...plan, oublie: true } }), null);
// gobelins : vers le groupe, pas vers le plus proche
const g = (x, z) => ({ x, z, r: 0.02, dir: 0, vitesse: 0 }), gob = [g(-0.12, 0), ...[0.2, 0.25, 0.3, 0.35, 0.4].map(x => g(x, 0.01))];
d = dec([top({}, 0, 0, 0, 0)], gob, { duel: false, temps: 7 }); assert.equal(d?.but, 'gobelins'); assert.ok(d.dx > 0.9);
// pure : aucun tirage caché, rien de modifié, même réponse deux fois
const hasard = Math.random; Math.random = () => { throw new Error('tirage caché'); };
const A = [top(LOURD, -0.2, 0.1, 0.2, 0.3)], B = [top(ENDURANT, 0.1, 0, 0.1, 0.3)], avant = JSON.stringify([A, B]); assert.deepEqual(dec(A, B), dec(A, B)); assert.equal(JSON.stringify([A, B]), avant);
dec(A, gob, { duel: false, temps: 7 }); Math.random = hasard;
// coût
const foule = Array.from({ length: 60 }, (_, i) => g(0.45 * Math.cos(i), 0.4 * Math.sin(i * 1.7))), cinq = [0, 1, 2, 3, 4].map(i => top({}, 0.1 * i - 0.2, 0, 0.2, 0.1 * i)), t = (f, n = 100) => { f(); const t0 = performance.now(); for (let i = 0; i < n; i++) f(); return ((performance.now() - t0) / n).toFixed(2); };
console.log('✅ décision du Coup de pouce ; calcul le plus lourd (5 toupies) :', t(() => dec(cinq, foule, { duel: false, temps: 7 })), 'ms contre 60 gobelins,', t(() => dec(cinq, cinq.map(x => ({ ...x, z: 0.3 })))), 'ms en duel');
process.exit(0);
