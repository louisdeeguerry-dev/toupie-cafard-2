// 27/12 (Louis) : missions de lancers parfaits à 15 par semaine et 60 par mois ; une récompense déjà prise à l'ancien objectif ne se reprend pas.
// 28/12 : date fixée (avant, l'essai dépendait du jour : les lancers comptés pour la semaine tombaient dans le mois de la mission du mois
// et la finissaient trop tôt) ; la mission du mois est cherchée dans un mois qui suit celui de la semaine. Le jeu n'est pas touché.
// Usage : node tests/missions-parfait.mjs [avant]
import assert from 'node:assert/strict';
const memoire = new Map();
globalThis.localStorage = { getItem: k => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
globalThis.window = globalThis; globalThis.location = { hostname: 'localhost' };
const AVANT = process.argv[2] === 'avant'; if (AVANT) globalThis.__MISSIONS_PARFAIT_AVANT_27_12 = true;
const V = Date, DEPART = V.parse('2027-01-04T12:00:00+01:00'); let decal = 0, base = 0; // DEPART : un lundi, date fixe
globalThis.Date = class extends V { constructor(...a) { a.length ? super(...a) : super(DEPART + decal); } static now() { return DEPART + decal; } };
const M = await import('../src/missions.js');
const save = { missions: {}, ecrous: 0, collection: {}, terrains: [] }; M.initMissions(save);
for (const [p, obj, ancien, pas] of [['semaine', 15, 20, 7], ['mois', 60, 80, 31]]) {
  let m = null; for (let k = 0; k < 60 && !m; k++) { decal = base + k * pas * 864e5; m = M.missions(p).find(x => x.evt === 'parfait'); }
  base = decal + 32 * 864e5; // la période suivante commence dans un autre mois : les lancers déjà comptés n'y sont pas
  assert.ok(m, `mission ${p} jamais tirée`); assert.equal(m.obj, AVANT ? ancien : obj); assert.ok(m.texte.includes(String(m.obj)));
  M.enregistrer('parfait', m.obj - 1); assert.equal(M.missions(p).find(x => x.evt === 'parfait').finie, false);
  M.enregistrer('parfait', 1); assert.equal(M.missions(p).find(x => x.evt === 'parfait').finie, true);
  if (!AVANT) { save.missions[p].recues.push(`${p}:parfait:${ancien}`); const e = save.ecrous, x = M.missions(p).find(y => y.evt === 'parfait'); assert.equal(x.recue, true); assert.equal(M.reclamer(x.id), null); assert.equal(save.ecrous, e); }
  console.log(`${p} : ${m.texte} : ok`);
}
console.log('missions de parfaits : tout est bon');
