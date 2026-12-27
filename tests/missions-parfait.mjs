// 27/12 (Louis) : missions de lancers parfaits à 15 par semaine et 60 par mois ; une récompense déjà prise à l'ancien objectif ne se reprend pas.
// Usage : node tests/missions-parfait.mjs [avant]
import assert from 'node:assert/strict';
const memoire = new Map();
globalThis.localStorage = { getItem: k => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
globalThis.window = globalThis; globalThis.location = { hostname: 'localhost' };
const AVANT = process.argv[2] === 'avant'; if (AVANT) globalThis.__MISSIONS_PARFAIT_AVANT_27_12 = true;
const V = Date; let decal = 0; globalThis.Date = class extends V { constructor(...a) { a.length ? super(...a) : super(V.now() + decal); } static now() { return V.now() + decal; } };
const M = await import('../src/missions.js');
const save = { missions: {}, ecrous: 0, collection: {}, terrains: [] }; M.initMissions(save);
for (const [p, obj, ancien, pas] of [['semaine', 15, 20, 7], ['mois', 60, 80, 31]]) {
  let m = null; for (let k = 0; k < 60 && !m; k++) { decal = k * pas * 864e5; m = M.missions(p).find(x => x.evt === 'parfait'); }
  assert.ok(m, `mission ${p} jamais tirée`); assert.equal(m.obj, AVANT ? ancien : obj); assert.ok(m.texte.includes(String(m.obj)));
  M.enregistrer('parfait', m.obj - 1); assert.equal(M.missions(p).find(x => x.evt === 'parfait').finie, false);
  M.enregistrer('parfait', 1); assert.equal(M.missions(p).find(x => x.evt === 'parfait').finie, true);
  if (!AVANT) { save.missions[p].recues.push(`${p}:parfait:${ancien}`); const e = save.ecrous, x = M.missions(p).find(y => y.evt === 'parfait'); assert.equal(x.recue, true); assert.equal(M.reclamer(x.id), null); assert.equal(save.ecrous, e); }
  console.log(`${p} : ${m.texte} : ok`);
}
console.log('missions de parfaits : tout est bon');
