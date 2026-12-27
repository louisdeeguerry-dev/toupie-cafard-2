// 27/12 (Louis : « aucune multiplication, que des additions ») : l'effet d'UN point d'une stat convertie en valeur fixe est le même
// à 0 point et à 30 points, et ne bouge pas quand on monte d'autres stats. Usage : node tests/valeurs-fixes.mjs
const st = await import('../src/stats.js'), { MASSE_BASE } = await import('../src/config.js');
const fe = s => s.masse / MASSE_BASE / 1.72; // forceElectrique (physics.js, CHOC.masseRef)
// stat achetée → [ce qu'elle change, unité]
const MESURES = {
  prime: [s => s.primePlus, '💰 par gobelin'],
  combo: [s => s.comboPlus, '💰 par gobelin enchaîné'],
  lames: [s => st.pouvoirAvecLames(0.66, s, 'arc', 1) + st.pouvoirAvecLames(0.38, s, 'laser') + st.pouvoirAvecLames(0.6, s, 'toile'), 'force d\'Arc + Laser + Toile'],
  poids: [s => st.forceFeu(s, 600), 'force du Feu'],
};
const FEU_LAMES = s => st.forceFeu(s, 600); // les Lames comptent aussi dans le Feu
const AUTRES = { puissance: 12, poids: 8, lames: 10, prime: 15, combo: 9, chance: 20, elan: 6 };
let rate = 0;
const verifier = (nom, f, pts, autres) => {
  const base = { ...autres }, plus = { ...autres };
  base[nom] = (autres[nom] || 0) + pts; plus[nom] = base[nom] + 1;
  return f(st.calculer(plus)) - f(st.calculer(base));
};
for (const [nom, [f, unite]] of Object.entries({ ...MESURES, 'lames (Feu)': [FEU_LAMES, 'force du Feu'] })) {
  const id = nom.split(' ')[0], cas = [];
  for (const [pts, autres] of [[0, {}], [30, {}], [0, Object.fromEntries(Object.entries(AUTRES).filter(([k]) => k !== id))], [30, Object.fromEntries(Object.entries(AUTRES).filter(([k]) => k !== id))]]) cas.push(verifier(id, f, pts, autres));
  const ok = cas.every(x => Math.abs(x - cas[0]) < 1e-9);
  if (!ok) rate++;
  console.log(`${ok ? '✔' : '✘'} ${nom} : 1 point = ${cas.map(x => x.toFixed(4)).join(' / ')} ${unite} (0 pt, 30 pts, autres stats montées à 0 et 30 pts)`);
}
// L'ancien jeu (interrupteur) reste multiplicatif : la même mesure y change avec les points
globalThis.__MULTIPLICATIONS_27_12 = true;
const ancien = [0, 30].map(p => st.calculer({ prime: p + 1 }).prime - st.calculer({ prime: p }).prime);
console.log(`(ancien jeu, __MULTIPLICATIONS_27_12 : 1 point de Prime = ×${ancien.map(x => x.toFixed(4)).join(' puis ×')})`);
delete globalThis.__MULTIPLICATIONS_27_12;
console.log(rate ? `✘ ${rate} stats dont l'effet d'un point change` : '✔ un point ajoute toujours la même valeur');
process.exit(rate ? 1 : 0);
