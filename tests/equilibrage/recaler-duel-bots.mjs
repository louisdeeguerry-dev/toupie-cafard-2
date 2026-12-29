// 25/12 (Équilibreur) : recale POIDS_DUEL (src/bots.js) sur la vraie physique. Deux jeux de mesures :
// donnees/duels-strategies-25-12.json (toupies complètes des 10 stratégies, 2 850 essais par paire) et donnees/attaque-apres-25-12.json (une stat contre
// un panel). Affiche aussi l'écart sur des achats jamais vus par le réglage. Usage : node tests/equilibrage/recaler-duel-bots.mjs
import fs from 'node:fs';
globalThis.__DUEL_BOTS_AVANT_29_12 = true; globalThis.__PASSE_AVANT_27_12 = true; globalThis.__ENDURANCE_AVANT_26_12 = true; globalThis.__TOILE_AVANT_26_12 = true; globalThis.__FEU_AVANT_26_12 = true; // les mesures datent d'avant le feu à dégâts fixes
globalThis.__ROTATION_AVANT_25_12 = true; // les achats et les pièces des mesures datent d'avant la Rotation à 0,8 (la physique, elle, ne dépend que des effets)
globalThis.__POINT = { arc: 0.16 }; // les mesures ont été faites avec la Tesla à 0,16 (0,18 aujourd'hui) ; les poids portent sur l'effet, pas sur les points
const B = await import('../../src/bots.js'), { statsToupie } = await import('../../src/stats.js'), { DEPART } = await import('../../src/data/pieces.js');
const lire = f => JSON.parse(fs.readFileSync(new URL('donnees/' + f, import.meta.url), 'utf8')), { charges, duels } = lire('duels-strategies-25-12.json');
const Phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989423 * Math.exp(-x * x / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
const modele = (W, g) => Phi(g.reduce((t, x, k) => t + x * W[k], 0) / (B.SIGMA_DUEL * Math.SQRT2)), ecart = (a, b) => a.map((x, i) => x - b[i]);
const G = charges.map(c => B.grandeursDuel(statsToupie(c.eq, c.pts, c.niv)));
const D = Object.entries(duels).map(([k, [n, x]]) => { const [i, j] = JSON.parse(k); return { i, j, g: ecart(G[i], G[j]), p: x / n }; });
const niv = Object.fromEntries(Object.values(DEPART).map(p => [p, 1])), pts = t => Object.fromEntries([...t.matchAll(/(\w+):([\d.]+)/g)].map(m => [m[1], +m[2]])), gr = t => B.grandeursDuel(statsToupie(DEPART, pts(t), niv));
const S = Object.entries(lire('attaque-apres-25-12.json')).flatMap(([k, o]) => { const m = k.match(/^\[d,(\{.*?\}),(\{.*?\})\]$/); return m && Math.max(...Object.values(pts(m[1]))) <= 25 ? [{ g: ecart(gr(m[1]), gr(m[2])), p: o[1] / o[0] }] : []; });
const S2 = lire('duels-specialistes-27-12.json'); // 27/12 : chaque stat à 5, 10, 20 et 30 points contre une toupie équilibrée au même nombre de points (Coup de pouce compris)
const moy = (W, l) => 100 * l.reduce((t, x) => t + Math.abs(modele(W, x.g) - x.p), 0) / l.length, carre = (W, l) => 360 * l.reduce((t, x) => t + (modele(W, x.g) - x.p) ** 2, 0) / l.length;
const W0 = [...B.POIDS_DUEL], ech = W0.map(x => Math.max(0.1, Math.abs(x)));
function regler(l) {
  const W = [...W0], cout = () => carre(W, l) + carre(W, S) + carre(W, S2) + 0.1 * W.reduce((t, x, k) => t + ((x - W0[k]) / ech[k]) ** 2, 0); let c = cout();
  for (let q = 0.3; q > 0.003; q *= 0.6) for (let it = 0; it < 8; it++) for (let k = 0; k < W.length; k++) for (const s of [1, -1]) { const o = W[k]; W[k] = o + s * q * ech[k]; const d = cout(); if (d < c) c = d; else W[k] = o; }
  return W;
}
console.log(`poids du jeu : écart ${moy(W0, D).toFixed(1)} points (stratégies), ${moy(W0, S).toFixed(1)} (une stat), ${moy(W0, S2).toFixed(1)} (spécialistes 27/12)`);
for (const r of [0, 1]) { const W = regler(D.filter(x => x.i % 2 === r && x.j % 2 === r)); console.log(`réglé sur une moitié des achats → sur l'autre : ${moy(W, D.filter(x => x.i % 2 !== r && x.j % 2 !== r)).toFixed(1)} points`); }
const W = regler(D); console.log(`recalé : ${moy(W, D).toFixed(1)} et ${moy(W, S).toFixed(1)} et ${moy(W, S2).toFixed(1)} points`); console.log(B.NOMS_DUEL.map((n, i) => `${n} ${W[i].toFixed(3)}`).join(', '));
