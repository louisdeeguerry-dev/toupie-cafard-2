const P = require(process.argv[2]); const acc = {}, comb = {};
for (const g of P) for (const j of g.joueurs) { const e = j.equipe.engrenage, r = j.equipe.ressort;
  for (const k of [e, r]) (acc[k] ||= []).push(j.place); (comb[e + ' + ' + r] ||= []).push(j.place); }
const m = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log('PIÈCES'); Object.entries(acc).map(([k, v]) => [k, m(v), v.length]).sort((a, b) => a[1] - b[1]).forEach(([k, v, n]) => console.log(' ', k.padEnd(20), v.toFixed(2), n));
const c = Object.entries(comb).filter(([, v]) => v.length >= 40).map(([k, v]) => [k, m(v)]).sort((a, b) => a[1] - b[1]);
console.log('COMBINAISONS (meilleures / pires)'); [...c.slice(0, 5), ['…', 0], ...c.slice(-4)].forEach(([k, v]) => console.log(' ', k.padEnd(40), v ? v.toFixed(2) : ''));
