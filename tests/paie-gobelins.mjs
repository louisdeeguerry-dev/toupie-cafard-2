// 27/12 (Équilibreur) : ce que paie VRAIMENT chaque gobelin, arrondis compris (payer, src/data/cafards.js), étapes 1 à 20, sans Prime et avec.
// Un gros gobelin (gros, blindé, coureur, piégeur) doit toujours payer strictement plus qu'un gobelin normal de la même étape (même doré, même Combo),
// et le total versé doit rester exact (écart : les centimes du dernier gobelin). Usage : node tests/paie-gobelins.mjs [avant]
if (process.argv[2] === 'avant') globalThis.__GROS_GOBELINS_AVANT_27_12 = true;
const { CAFARDS } = await import('../src/config.js'), { TYPES, compositionEtape, payer } = await import('../src/data/cafards.js'), { statsToupie } = await import('../src/stats.js'), { DEPART, PIECES } = await import('../src/data/pieces.js');
const prime = (eq, pts, n) => Math.max(0, /* 30/12 : le jeu ne paie jamais moins de 0 (gainGobelin) */ statsToupie(eq, pts, Object.fromEntries(Object.values(eq).map(p => [p, n]))).prime);
let pire = { ...DEPART }, best = { ...DEPART }; // pièces : la plus petite et la plus grande Prime possibles
for (const slot of Object.keys(DEPART)) for (const p of PIECES.filter(p => p.slot === slot)) { if (prime({ ...pire, [slot]: p.id }, {}, 5) < prime(pire, {}, 5)) pire = { ...pire, [slot]: p.id }; if (prime({ ...best, [slot]: p.id }, {}, 5) > prime(best, {}, 5)) best = { ...best, [slot]: p.id }; }
const cas = { 'sans Prime': [prime(DEPART, {}, 1)], 'avec Prime': [3, 6, 10, 20, 40].map(n => prime(DEPART, { prime: n }, 1)), 'pièces extrêmes': [prime(pire, {}, 5), prime(best, {}, 5)], 'toutes les Primes de ×0,7 à ×4': Array.from({ length: 331 }, (_, i) => 0.7 + i / 100) };
let rate = 0; console.log('Prime la plus basse avec des pièces : ×' + cas['pièces extrêmes'][0].toFixed(2));
for (const [nom, primes] of Object.entries(cas)) for (let e = 1; e <= 20; e++) { const vus = {}, sansFixe = {}; let ecart = 0, mauvais = 0;
  for (const p of primes) for (const m of [1, CAFARDS.multDore, 1.3, 1.7]) { const v = {}, w = {}, comp = Object.entries(compositionEtape(e)); let r = 0, r0 = 0, du = 0, paye = 0; // m : doré ou Combo, le même pour tous
    for (let i = 0; i < 2000; i++) { let q = Math.random(), t = comp.at(-1)[0]; for (const [k, x] of comp) if ((q -= x) < 0) { t = k; break; }
      const b = CAFARDS.prime * CAFARDS.primeEtape(e) * TYPES[t].prime * p * m, [g, n] = payer(r, b, TYPES[t].prime); r = n; du += b; paye += g; const s = Math.floor(r0 + b); r0 += b - s; for (const [o, y] of [[v, g], [w, s]]) { o[t] ||= [1e9, -1e9]; o[t] = [Math.min(o[t][0], y), Math.max(o[t][1], y)]; } }
    ecart = Math.max(ecart, Math.abs(du - paye)); const ko = o => Object.keys(o).some(t => t !== 'cafard' && o[t][0] <= o.cafard[1]); if (ko(v)) mauvais++; if (ko(w)) sansFixe.n = (sansFixe.n || 0) + 1; if (m === 1 && primes.length === 1) Object.assign(vus, v); }
  const total = primes.length * 4; if (mauvais) rate++;
  if (nom !== 'toutes les Primes de ×0,7 à ×4' ? e <= 6 || e === 20 || mauvais : [3, 4, 5, 6, 20].includes(e) || mauvais) console.log(`${nom} | étape ${e} | ${primes.length === 1 ? Object.entries(vus).map(([t, [a, b]]) => `${t} ${a} à ${b}`).join(', ') + ' | ' : ''}égalités : ${mauvais} cas sur ${total} (arrondi simple : ${sansFixe.n || 0}) | écart total ≤ ${ecart.toFixed(1)} 💰`); }
console.log(rate ? `✘ ${rate} étapes en défaut` : '✔ chaque gros gobelin paie toujours plus qu\'un gobelin normal'); process.exit(rate ? 1 : 0);
