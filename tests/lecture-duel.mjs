import assert from 'node:assert/strict';
import { creerLectureDuel, recevoirInstantane, lireInstantanes, echantillonToupie } from '../src/lecture-duel.js';

const etat = (h, j = h / 1000, fin = null) =>
  ({ h, j, fin, t: [['joueur', 0, j, 0, 0.8, 0, 0, 0, 1, 0]] });
const tempsPerturbe = h => (h - Math.max(0, Math.min(750, h - 4000)) * 0.9) / 1000;

function profil(intervalle, reseauPerturbe) {
  let seed = 1912;
  const tirage = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const paquets = [];
  for (let h = 0, i = 0; h <= 12000; h += intervalle, i++) {
    if (reseauPerturbe && (i % 19 === 9 || i % 19 === 10)) continue;
    if (reseauPerturbe && h >= 4200 && h < 4500) continue;
    const gigue = reseauPerturbe ? tirage() * 62 + (i % 11 === 4 ? 145 : 0) : 0;
    paquets.push({ m: reseauPerturbe ? etat(h, tempsPerturbe(h)) : etat(h), arrivee: h + 18 + gigue });
  }
  paquets.sort((a, b) => a.arrivee - b.arrivee);
  if (reseauPerturbe) assert(paquets.some(({ m }, i) => i > 0 && m.h < paquets[i - 1].m.h));
  return paquets;
}

function mesurer(intervalle, paquets, ancienne, perturbe) {
  const L = creerLectureDuel(intervalle, ancienne, null, 0, false), retards = [], pose = {};
  let i = 0, figees = 0, reculs = 0, avantX, avantCible, sauts = 0, erreurRalenti = 0;
  for (let maintenant = 0; maintenant <= 12000; maintenant += 1000 / 60) {
    while (paquets[i]?.arrivee <= maintenant) {
      const { m, arrivee } = paquets[i++];
      recevoirInstantane(L, m, arrivee);
    }
    const l = lireInstantanes(L, maintenant);
    if (!l || maintenant < 1000) continue;
    const { x } = echantillonToupie(l.s0.m.t[0], l.s1.m.t[0], l, pose, ancienne);
    if (!ancienne && avantCible != null) assert(l.cible >= avantCible);
    if (avantX != null) {
      if (Math.abs(x - avantX) < 1e-8) figees++;
      if (x + 1e-8 < avantX) reculs++;
      if (Math.abs(x - avantX) > 0.035) sauts++;
    }
    avantX = x;
    avantCible = l.cible;
    if (l.cible >= 4000 && l.cible <= 4750 && perturbe) {
      erreurRalenti = Math.max(erreurRalenti, Math.abs(tempsPerturbe(l.cible - (ancienne ? 18 : 0)) - x));
    }
    if (!perturbe || maintenant > 5400 || maintenant < 4000) retards.push(maintenant - x * 1000 - (perturbe && maintenant > 5400 ? 675 : 0));
  }
  retards.sort((a, b) => a - b);
  const quantile = p => Math.round(retards[Math.floor(p * retards.length)]);
  return { medianeMs: quantile(0.5), p95Ms: quantile(0.95), figees, reculs, sauts, erreurRalentiMm: Math.round(erreurRalenti * 1000) };
}

for (const intervalle of [50, 100]) {
  for (const perturbe of [false, true]) {
    const paquets = profil(intervalle, perturbe);
    const avant = mesurer(intervalle, paquets, true, perturbe), apres = mesurer(intervalle, paquets, false, perturbe);
    console.log(`${intervalle} ms, ${perturbe ? 'gigue + pertes + désordre' : 'stable'}`, { avant, apres });
    if (perturbe) {
      assert(apres.reculs < avant.reculs);
      assert(apres.sauts < avant.sauts);
      assert(apres.erreurRalentiMm < avant.erreurRalentiMm);
    } else {
      assert.equal(apres.figees, 0);
      assert(apres.medianeMs < avant.medianeMs);
    }
  }
}

// Le dernier couple horloge réelle / horloge de jeu pilote le ralenti à sec.
const ralenti = creerLectureDuel(50, false, null, 0, false);
recevoirInstantane(ralenti, etat(0, 1), 18);
recevoirInstantane(ralenti, etat(50, 1.01), 68);
const sec = lireInstantanes(ralenti, 300);
assert(Math.abs(sec.extra - 0.024) < 1e-9);
assert.equal(sec.cible, 170);
assert.equal(lireInstantanes(ralenti, 1500).cible, sec.cible);
recevoirInstantane(ralenti, etat(1500, 1.01), 1518);
assert.equal(lireInstantanes(ralenti, 1800).extra, 0, 'gel signalé par le temps de jeu');
const verdict = { gagneHote: true, reste: 0.37 };
recevoirInstantane(ralenti, etat(1700, 1.07, verdict), 1718);
const fin = lireInstantanes(ralenti, 1820);
assert.equal(fin.extra, 0);
assert.equal(fin.s1.m.fin, verdict);
assert.equal(echantillonToupie(fin.s0.m.t[0], fin.s1.m.t[0], fin, {}).x, 1.07);
assert(!recevoirInstantane(ralenti, etat(1600, 1.06), 1850), 'un ancien état ne remplace pas le verdict');
assert(!recevoirInstantane(ralenti, etat(1700, 1.07), 1855), 'un doublon ne remplace pas le verdict');
const nouvelle = creerLectureDuel(50, false, ralenti, 8000, false);
assert(!recevoirInstantane(nouvelle, etat(1750, 1.08, verdict), 8002));
assert(recevoirInstantane(nouvelle, etat(8020, 1.08), 8038));
assert.equal(nouvelle.dernier.m.fin, null);
recevoirInstantane(nouvelle, etat(8070, 1.48), 8088);
assert(Math.abs(lireInstantanes(nouvelle, 8500).extra - 0.96) < 1e-9, 'accélération hôte ×8');
nouvelle.fini = true;
assert.equal(lireInstantanes(nouvelle, 8516).extra, 0, 'verdict direct : aucune extrapolation');
console.log('Ralenti, gel, coupure, reprise, verdict et changement de manche vérifiés.');

// 31/12 : lecture fluide. Une toupie tourne en rond (0,5 m/s) ; 7 % de pertes et un pic de 600 ms ; avec ou sans positions intermédiaires (ancien hôte).
const rond = h => { const w = 2.5, r = 0.2, a = w * h / 1000; return [r * Math.cos(a), r * Math.sin(a), -r * w * Math.sin(a), r * w * Math.cos(a)]; };
const etatRond = (h, inter, fin = null) => { const [x, z, vx, vz] = rond(h);
  return { h, j: h / 1000, fin, t: [['joueur', 0, x, z, 0.8, 0, 0, 0, vx, vz]], ...(inter ? { p: [132, 99, 66, 33].filter(d => h - d > 0).map(d => { const p = rond(h - d); return [d, d, Math.round(p[0] * 1e4), Math.round(p[1] * 1e4), Math.round(p[2] * 1e3), Math.round(p[3] * 1e3)]; }) } : {}) }; };
for (const [nom, pas, inter] of [['nouvel hôte', 50, true], ['ancien hôte', 100, false]]) {
  let g = 77; const r = () => (g = g * 16807 % 2147483647) / 2147483647, paquets = [], L = creerLectureDuel(100, false, null, 0, true), pose = {};
  for (let h = 0; h <= 12000; h += pas) { const perdu = r() < 0.07, t = h + 40 + 15 * r(); if (!perdu) paquets.push({ t: h >= 6000 && h < 6600 ? 6640 : t, m: etatRond(h, inter, h === 12000 ? { gagneHote: true, reste: 0.2 } : null) }); }
  let i = 0, avant = null, cible = -Infinity, pire = 0, ecart = 0;
  for (let t = 0; t < 12600; t += 16.7) { while (paquets[i]?.t <= t) recevoirInstantane(L, paquets[i++].m, t); const l = lireInstantanes(L, t); if (!l) continue;
    assert(l.cible >= cible, 'le temps affiché ne recule jamais'); cible = l.cible;
    echantillonToupie(l.s0.m.t[0], l.s1.m.t[0], l, pose); if (t < 600) { avant = [pose.x, pose.z]; continue; }
    pire = Math.max(pire, Math.hypot(pose.x - avant[0], pose.z - avant[1])); avant = [pose.x, pose.z]; if (t < 5900 || t > 8500) { const v = rond(l.cible); ecart = Math.max(ecart, Math.hypot(pose.x - v[0], pose.z - v[1])); } }
  assert(pire < 0.0167 * 0.5 * 1.8, `${nom} : aucun saut (pas le plus grand ${(pire * 100).toFixed(2)} cm, normal 0,84)`); assert(ecart < 0.02, `${nom} : écart ${ecart}`);
  assert.equal(L.dernier.m.fin.gagneHote, true); assert(Math.abs(cible - 12000) < 1, 'la fin est atteinte');
  assert(!recevoirInstantane(L, etatRond(12000, inter), 13000), 'un doublon ne remplace pas le verdict');
  console.log(`Lecture fluide, ${nom} : plus grand pas ${(pire * 100).toFixed(2)} cm (normal 0,84), écart à la vraie position hors coupure ${(ecart * 1000).toFixed(1)} mm au plus.`);
}
{ // messages abîmés : ignorés sans erreur
  const L = creerLectureDuel(100, false, null, 0, true); recevoirInstantane(L, etatRond(50, true), 90);
  for (const p of [[[33]], [[-5, 1, 0, 0, 0, 0]], 'x', null, [null, 4], [[33, 33, 'a', 0, 0, 0]], [[33, 33, 0, 0, 0, 0, 1]]]) recevoirInstantane(L, { ...etatRond(L.dernier.h + 50), p }, L.dernier.h + 90);
  assert(L.tampon.every(e => Number.isFinite(e.h) && e.m.t.every(v => Number.isFinite(v[2])))); assert(lireInstantanes(L, 400));
}
