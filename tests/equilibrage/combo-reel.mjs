// Combo avec la VRAIE formule du jeu (match.js : chaque cafard de la série × multCombo(1 + bonus × (rang − 1))), série continue
// avec la probabilité p = 1 − exp(−(tués/10) × fenêtre) (un lancer dure ~10 s). Argent relatif d'un spécialiste Combo.
process.chdir('C:/Users/louis/Documents/toupie-cafard-2');
const R = 'file:///C:/Users/louis/Documents/toupie-cafard-2/src/';
globalThis.__POINT_TEST = null;
const { statsToupie } = await import(R + 'stats.js');
const { DEPART, POINT } = await import(R + 'data/pieces.js');
const { jouerLancerBot } = await import(R + 'bots.js');
const multCombo = x => (x <= 2 ? x : 2 * (1 + Math.log(x / 2)));
const eq = { ...DEPART }, np = Object.fromEntries(Object.values(eq).map(i => [i, 1])), N = 1500;
function moyenneMult(points) { // multiplicateur moyen d'argent par cafard dû au combo, sur les lancers d'une partie de 8 étapes
  const s = statsToupie(eq, { combo: points }, np); let somme = 0, n = 0;
  for (let i = 0; i < N; i++) { const b = { equipe: eq, nivPieces: np, niveaux: {}, argent: 0, habilete: 0.55 };
    for (let e = 1; e <= 8; e++) for (let l = 1; l <= 3; l++) { const t = jouerLancerBot(b, (e - 1) * 3 + l, e); const p = 1 - Math.exp(-(t / 10) * s.comboFenetre);
      let r = 0; for (let k = 0; k < t; k++) { r = k === 0 || Math.random() > p ? 1 : r + 1; somme += multCombo(1 + s.comboBonus * (r - 1)); n++; } } }
  return somme / n;
}
const m0 = moyenneMult(0);
for (const pts of [10, 20]) console.log(`POINT combo ${POINT.combo}, ${pts} pts → argent ×${(moyenneMult(pts) / m0).toFixed(2)}`);
// valeur de POINT pour ×2,2 à 20 points : on cherche les points k tels que ×2,2, POINT' = POINT × k / 20
let lo = 0.1, hi = 400; for (let i = 0; i < 20; i++) { const m = Math.sqrt(lo * hi); if (moyenneMult(m) / m0 < 2.2) lo = m; else hi = m; }
const k = Math.sqrt(lo * hi); console.log(`→ POINT combo pour ×2,2 à 20 pts : ${(POINT.combo * k / 20).toPrecision(3)} ; à 10 pts on aurait ×${(moyenneMult(k / 2) / m0).toFixed(2)}`);
