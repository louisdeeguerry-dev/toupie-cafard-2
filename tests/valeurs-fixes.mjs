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
  amplification: [s => s.amplification, 'dégâts ajoutés au coup après un bord (gobelin)'], // 27/12
};
const FEU_LAMES = s => st.forceFeu(s, 600); // les Lames comptent aussi dans le Feu
const AUTRES = { puissance: 12, poids: 8, lames: 10, prime: 15, combo: 9, chance: 20, elan: 6, amplification: 7 };
let rate = 0;
const verifier = (nom, f, pts, autres) => {
  const base = { ...autres }, plus = { ...autres };
  base[nom] = (autres[nom] || 0) + pts; plus[nom] = base[nom] + 1;
  return f(st.calculer(plus)) - f(st.calculer(base));
};
for (const [nom, [f, unite]] of Object.entries({ ...MESURES, 'lames (Feu)': [FEU_LAMES, 'force du Feu'], 'amplification (duel)': [s => st.ampliDuel(s.amplification), 'dégâts de duel ajoutés au coup après un bord'] })) {
  const id = nom.split(' ')[0], cas = [];
  for (const [pts, autres] of [[0, {}], [30, {}], [0, Object.fromEntries(Object.entries(AUTRES).filter(([k]) => k !== id))], [30, Object.fromEntries(Object.entries(AUTRES).filter(([k]) => k !== id))]]) cas.push(verifier(id, f, pts, autres));
  const ok = cas.every(x => Math.abs(x - cas[0]) < 1e-9);
  if (!ok) rate++;
  console.log(`${ok ? '✔' : '✘'} ${nom} : 1 point = ${cas.map(x => x.toFixed(4)).join(' / ')} ${unite} (0 pt, 30 pts, autres stats montées à 0 et 30 pts)`);
}
// 27/12 (Louis : « c'est 5, 7, 9, 11, pas 5, 7, 10, 14 ») : TOUTES les stats de STATS, chaque valeur de calculer() qu'elle change :
// même pas de 0 à 1, de 10 à 11 et de 30 à 31 points. Une stat peut rester en %, si chaque point ajoute le même pas.
// Exceptions (écrites ici, pas cachées) :
const EXCEPTIONS = {
  'glisse.frottement': 'frottement = −ln(1 − perteDepl), tiré de la perte de déplacement, elle en ligne droite',
  'feu.feu': 'interrupteur 0/1 (la toupie a-t-elle le Feu) ; la force du Feu est mesurée plus haut',
  'vitalite.pvBonus': 'PV arrondis à l\'entier (écart d\'au plus 1 PV)',
  'chance.chanceDore': 'chance plafonnée à 100 % (gobelins dorés)',
  'chance.doreSurplus': 'surplus au-delà de 100 % de chance (il ne commence qu\'au plafond)',
  'chance.prime': 'le surplus de chance passe en Prime au-delà du plafond',
  'chance.primePlus': 'idem, surplus au-delà du plafond',
};
const pas = (id, p) => { const a = st.calculer({ [id]: p }), b = st.calculer({ [id]: p + 1 }), o = {}; for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = b[k] - a[k]; return o; };
let lineaires = 0, excuses = 0;
for (const S of st.STATS) {
  const [x, y, z] = [0, 10, 30].map(p => pas(S.id, p));
  for (const k in x) {
    const v = [x[k], y[k], z[k]];
    if (v.every(t => Math.abs(t) < 1e-12)) continue;
    if (v.every(t => Math.abs(t - v[0]) <= 1e-9 * Math.max(1, Math.abs(v[0])))) { lineaires++; continue; }
    const cle = `${S.id}.${k}`, montre = v.map(t => +t.toPrecision(3)).join(' / ');
    if (EXCEPTIONS[cle]) { excuses++; console.log(`  (exception) ${cle} : ${montre} — ${EXCEPTIONS[cle]}`); }
    else { rate++; console.log(`✘ ${cle} : 1 point = ${montre} (0→1, 10→11, 30→31)`); }
  }
}
console.log(`✔ ${lineaires} valeurs de ${st.STATS.length} stats en ligne droite ; ${excuses} exceptions écrites`);
// L'ancien jeu (interrupteur) reste multiplicatif : la même mesure y change avec les points
globalThis.__MULTIPLICATIONS_27_12 = true;
const ancien = [0, 30].map(p => st.calculer({ prime: p + 1 }).prime - st.calculer({ prime: p }).prime);
console.log(`(ancien jeu, __MULTIPLICATIONS_27_12 : 1 point de Prime = ×${ancien.map(x => x.toFixed(4)).join(' puis ×')})`);
delete globalThis.__MULTIPLICATIONS_27_12;
console.log(rate ? `✘ ${rate} stats dont l'effet d'un point change` : '✔ un point ajoute toujours la même valeur');
process.exit(rate ? 1 : 0);
