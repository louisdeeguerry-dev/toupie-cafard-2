// 28/12 (Louis) : à quoi sert le Coup de pouce d'un BOT (et des joueurs simulés du banc) : contre les gobelins, passer sur le plus de gobelins possible ;
// en duel, forcer le contact si le choc l'avantage, l'éviter sinon, « selon leurs stats et les stats de la toupie adverse ».
// Fonctions PURES : aucun tirage caché, rien n'est modifié. Le hasard (oubli, erreur) vient de planPouce(h, hasard), tiré par l'appelant.
// Emploi (match.js ou banc) :
//   const plan = planPouce(habilete, Math.random);                              // une fois par lancer
//   const d = decisionPouce({ mes, cibles, duel, temps, plan });                // toutes les 0,1 s en duel (0,2 s suffisent contre les gobelins), tant que le geste n'est pas fait
//   if (d) coupDePouce(mes, d.dx, d.dz);                                        // null = il garde son geste
// mes, cibles : toupies de physics.js (seules celles debout) ou, hors duel, les gobelins de bugs.js. temps : secondes depuis le lancer.
// Terrain rond seulement : sur le terrain carré, les rebonds prévus sont approchés. Feu, Laser, Éclairs, Toile, Tourbillon et Lames déployables ne sont pas pris en compte.
import { ARENE_R, COMBAT } from './config.js';
import { degats, rotationPerdueCoup, vitesseApresGlisse, ecartAttaque, partRecue } from './combat.js';
import { ampliDuel, elanDeBase, poidsCoup } from './stats.js';

export const REGLAGE_POUCE = { pas: 1 / 30, pasGobelins: 1 / 15, horizon: 1.6, directions: 24, contactProche: 0.7, attenteChoc: 1, limiteGobelins: 6, gainGobelins: 4, suite: 2, vitesseEvite: 1, delaiSuite: 3, avance: 0, ...(globalThis.__GESTE_DUEL_AVANT_28_12 ? { surprise: 0.35, patience: 0, avantage: 1e9 } : { surprise: 0.12, patience: 4, avantage: 1.8 }), esquiveApres: !globalThis.__ESQUIVE_AVANT_28_12 && !globalThis.__GESTE_DUEL_AVANT_28_12, ...(globalThis.__REGLAGE_POUCE || {}) };

// Niveau : habilete de 0 (débutant) à 1 (fort). Oubli : la même chance qu'avant dans match.js (0,65 − 0,6 × habileté).
export function planPouce(habilete, hasard) {
  const h = Math.min(1, Math.max(0, habilete ?? 0.5));
  return { h, oublie: hasard() < 0.65 - 0.6 * h, seTrompe: hasard() < 0.4 * (1 - h), angle: (0.1 + 0.5 * (1 - h)) * (hasard() - 0.5), debut: 1 + 1.5 * (1 - h) * hasard(), vue: 0.3 + 0.5 * h };
}

const pousseeDe = t => Math.max(0, t.s.pouce || 0) * elanDeBase();
const seuil = t => (t.rotBase ?? t.rotationMax) * t.s.seuilChute;
const usure = t => Math.max(1e-4, t.s.perte * t.rotationMax); // tr/min perdus par seconde sans choc
export const tempsRestant = t => Math.max(0, t.rotation - seuil(t)) / usure(t);

// Un coup moyen de a sur b, en tr/min (critique, Blocage et charges d'Amplification en moyenne ; v = vitesse de a au contact)
export function coupMoyen(a, b, v) {
  const s = a.s, f = d => rotationPerdueCoup(b.rotationMax, d, partRecue(b.s));
  const coup = f(degats(COMBAT.K_TOUPIE, v, a.rotation, poidsCoup(s), s.lames, ecartAttaque(s, v, a.rotation, poidsCoup(s)))), charges = a.charge && s.amplification ? f(ampliDuel(a.charge * s.amplification)) : 0, crit = 1 + Math.min(1, s.crit || 0) * ((s.critMult || 2) - 1);
  return (globalThis.__CRIT_CONTACT_SEUL_28_12 ? coup * crit + charges : (coup + charges) * crit) * (1 - Math.min(1, b.s.blocage || 0)); // 28/12 : le critique double aussi l'Amplification
}
// Ce que le choc change à l'écart de temps restant (secondes ; plus de 0 = le choc m'avantage). Faire tomber l'adversaire vaut tout ; tomber aussi annule.
export function interetDuChoc(moi, lui, vMoi = Math.hypot(moi.vx, moi.vz), vLui = Math.hypot(lui.vx, lui.vz)) {
  const souffle = t => (t.s.souffle || 0) * t.rotationMax * 0.5 ** (t.souffleN || 0);
  const pMoi = coupMoyen(lui, moi, vLui) - souffle(moi), pLui = coupMoyen(moi, lui, vMoi) - souffle(lui);
  const jeTombe = moi.rotation - pMoi <= seuil(moi), ilTombe = lui.rotation - pLui <= seuil(lui);
  if (ilTombe !== jeTombe) return ilTombe ? 100 : -100;
  return pLui / usure(lui) - pMoi / usure(moi);
}

// ---- Trajets prévus : glisse et rebonds sur le bord rond, comme physics.js (sans la danse de fin de course)
const mobile = (t, dx = 0, dz = 0) => ({ x: t.x, z: t.z, vx: t.vx + dx, vz: t.vz + dz, r: t.s.rayon, lim: ARENE_R - t.s.rayon, t, bord: t.s.vitesseBord ?? 0.75, vl: t.vitLancer ?? t.s.vitesse });
function avancer(m, dt) {
  const v = Math.sqrt(m.vx * m.vx + m.vz * m.vz); if (v > 0) { const k = vitesseApresGlisse(v, m.vl, m.t.s.perteDepl ?? 0, dt) / v; m.vx *= k; m.vz *= k; }
  m.x += m.vx * dt; m.z += m.vz * dt; const d = Math.sqrt(m.x * m.x + m.z * m.z);
  if (d > m.lim) { const nx = m.x / d, nz = m.z / d, vn = m.vx * nx + m.vz * nz; m.x = nx * m.lim; m.z = nz * m.lim; if (vn > 0) { m.vx = (m.vx - 2 * vn * nx) * m.bord; m.vz = (m.vz - 2 * vn * nz) * m.bord; return 1; } }
  return 0;
}
// Vitesse qui lui restera dans quelques secondes, glisse et bords compris (une toupie rapide perd vite son élan contre les bords)
const vitessePlusTard = t => { const m = mobile(t); for (let T = 0; T < REGLAGE_POUCE.delaiSuite; T += REGLAGE_POUCE.pas) avancer(m, REGLAGE_POUCE.pas); return Math.hypot(m.vx, m.vz); };
// Premier contact prévu si je pousse de (dx, dz) (m/s) : { tc, moi, lui, vMoi, vLui, ecart (plus petite distance bord à bord), murs }
export function prevoirContact(mes, cibles, dx = 0, dz = 0, horizon = REGLAGE_POUCE.horizon) {
  const A = mes.map(t => mobile(t, dx, dz)), B = cibles.map(t => mobile(t)), dt = REGLAGE_POUCE.pas; let ecart = Infinity, murs = 0;
  for (let T = 0; T <= horizon; T += dt) {
    for (const a of A) for (const b of B) {
      const d = Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r; if (d < ecart) ecart = d;
      if (d <= 0 && (b.vx - a.vx) * (b.x - a.x) + (b.vz - a.vz) * (b.z - a.z) < 0) return { tc: T, moi: a.t, lui: b.t, vMoi: Math.hypot(a.vx, a.vz), vLui: Math.hypot(b.vx, b.vz), ecart, murs };
    }
    for (const a of A) murs += avancer(a, dt); for (const b of B) avancer(b, dt);
  }
  return { tc: Infinity, ecart, murs };
}
const directions = () => Array.from({ length: REGLAGE_POUCE.directions }, (_, i) => { const a = 2 * Math.PI * i / REGLAGE_POUCE.directions; return [Math.cos(a), Math.sin(a)]; });
const geste = ([x, z], but, plan) => { const c = Math.cos(plan.angle || 0), s = Math.sin(plan.angle || 0); return { dx: x * c - z * s, dz: x * s + z * c, but }; };

// ---- En duel. intention : 'forcer' ou 'eviter' impose le choix (mesures du banc)
export function decisionDuel(mes, cibles, temps, plan, intention) {
  const R = plan.reglage ? { ...REGLAGE_POUCE, ...plan.reglage } : REGLAGE_POUCE; // plan.reglage : essais du banc, un camp à la fois
  if (!mes.length || !cibles.length) return null;
  const a = Math.min(...mes.map(pousseeDe)); if (a < 1e-6) return null;
  const venir = prevoirContact(mes, cibles), moi = venir.moi || mes[0], lui = venir.lui || cibles.reduce((p, c) => Math.hypot(c.x - moi.x, c.z - moi.z) < Math.hypot(p.x - moi.x, p.z - moi.z) ? c : p);
  const subi = interetDuChoc(moi, lui, venir.vMoi, venir.vLui); // le choc tel qu'il vient
  const pousse = interetDuChoc(moi, lui, Math.hypot(moi.vx, moi.vz) + a); // le choc si je mets mon geste dedans
  // Une toupie poussée va plus vite : d'autres chocs suivront. Ils comptent aussi (suite = combien), à la vitesse qui restera
  // à chacune (delaiSuite) : sans cela, un instant favorable (l'autre ralentie par un bord) suffisait à la jeter dans des chocs qui la font perdre.
  // Coup fatal possible : inutile de risquer un choc si l'autre tombera avant moi de toute façon.
  let forcer = pousse >= 100 ? tempsRestant(moi) < tempsRestant(lui) + REGLAGE_POUCE.avance : pousse + REGLAGE_POUCE.suite * interetDuChoc(moi, lui, vitessePlusTard(moi), vitessePlusTard(lui)) > 0; if (plan.seTrompe) forcer = !forcer; if (intention) forcer = intention === 'forcer';
  if (forcer) {
    // Le second à pousser gagne (mesuré : 94 % contre un adversaire sans geste, 24 % contre un adversaire qui répond, à 9 points contre 0). Donc :
    // - tant que l'autre a son geste, pousser au dernier moment (surprise : choc dans moins de 0,12 s, trop tard pour qu'il réponde), et pas avant
    //   patience secondes : il attend que l'autre se découvre ;
    // - poussée au moins avantage fois plus forte que la sienne : inutile d'attendre, et il l'ajoute même à un choc qui vient tout seul ;
    // - sinon, si l'autre a déjà poussé et que le choc vient tout seul, il garde son geste pour le suivant.
    // Avant (surprise 0,35 s, sans patience) : globalThis.__GESTE_DUEL_AVANT_28_12. Mesures : docs/DECISION-POUCE.md.
    const repond = cibles.some(t => !t.pouceFait && pousseeDe(t) > 1e-6), plusFort = a > R.avantage * Math.max(...cibles.map(pousseeDe)), delai = repond ? R.surprise : R.contactProche;
    if (repond && !plusFort && temps < R.patience) return null;
    if (!repond && !plusFort && venir.tc < R.attenteChoc) return null;
    let best = null; for (const u of directions()) { const c = prevoirContact(mes, cibles, u[0] * a, u[1] * a, delai); if (c.tc === Infinity) continue; const n = interetDuChoc(c.moi, c.lui, c.vMoi, c.vLui) - 0.5 * c.tc; if (!best || n > best.n) best = { n, u }; }
    return best && geste(best.u, 'forcer', plan);
  }
  if (!intention && !plan.seTrompe && subi > 0) return null;
  if (venir.tc > plan.vue) return null; // rien ne vient : il garde son geste
  // Le second à jouer gagne aussi en esquivant : tant que l'autre a son geste, il garde le sien (sinon il se retrouve sans réponse). Avant : globalThis.__ESQUIVE_AVANT_28_12. Mesures : docs/DECISION-POUCE.md.
  if (REGLAGE_POUCE.esquiveApres && !intention && !plan.seTrompe && cibles.some(t => !t.pouceFait && pousseeDe(t) > 1e-6)) return null;
  let best = null; for (const u of directions()) { const c = prevoirContact(mes, cibles, u[0] * a, u[1] * a), n = (c.tc === Infinity ? 10 + Math.min(0.3, c.ecart) : c.tc) - 0.05 * c.murs - REGLAGE_POUCE.vitesseEvite * Math.hypot(moi.vx + u[0] * a, moi.vz + u[1] * a); if (!best || n > best.n) best = { n, u, tc: c.tc }; }
  return best.tc > venir.tc + 0.3 && best.n > venir.tc - REGLAGE_POUCE.vitesseEvite * Math.hypot(moi.vx, moi.vz) ? geste(best.u, 'eviter', plan) : null; // inévitable : il ne gâche pas son geste
}

// ---- Contre les gobelins : la direction qui passe sur le plus de gobelins (les premiers touchés comptent un peu plus)
export function gobelinsTouches(mes, gobelins, dx = 0, dz = 0) {
  const dt = REGLAGE_POUCE.pasGobelins, G = gobelins.map(g => ({ x: g.x, z: g.z, vx: Math.cos(g.dir || 0) * (g.vitesse || 0), vz: Math.sin(g.dir || 0) * (g.vitesse || 0), r: g.r || 0.02, vu: false })); let n = 0;
  for (const t of mes) { const m = mobile(t, dx, dz); for (let T = 0; T <= REGLAGE_POUCE.horizon; T += dt) { avancer(m, dt); for (const g of G) if (!g.vu) { const x = m.x - g.x - g.vx * T, z = m.z - g.z - g.vz * T, r = m.r + g.r; if (x * x + z * z < r * r) { g.vu = true; n += 1 - 0.2 * T; } } } }
  return n;
}
export function decisionGobelins(mes, gobelins, temps, plan) {
  if (!mes.length || !gobelins.length) return null;
  const a = Math.min(...mes.map(pousseeDe)); if (a < 1e-6) return null;
  const seul = gobelinsTouches(mes, gobelins), tard = temps >= REGLAGE_POUCE.limiteGobelins; if (!tard && gobelins.length - seul < REGLAGE_POUCE.gainGobelins) return null; // pas assez de gobelins pour que ça vaille le geste
  let best = null; for (const u of directions()) { const n = gobelinsTouches(mes, gobelins, u[0] * a, u[1] * a); if (!best || n > best.n) best = { n, u }; }
  return best.n > 0 && (tard || best.n - seul >= REGLAGE_POUCE.gainGobelins) ? geste(best.u, 'gobelins', plan) : null;
}

export function decisionPouce({ mes, cibles, duel, temps, plan, intention }) {
  if (plan.oublie || temps < plan.debut) return null;
  const libres = mes.filter(t => !t.pouceFait && !t.fige);
  return duel ? decisionDuel(libres, cibles, temps, plan, intention) : decisionGobelins(libres, cibles, temps, plan);
}
