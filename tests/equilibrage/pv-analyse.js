// Durée des parties (étapes) et place des joueurs « économie » (dépensent surtout en argent) selon le système de vie
const f = process.argv[2], P = JSON.parse(require('fs').readFileSync(f, 'utf8'));
const moy = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const ECO = ['prime', 'chance', 'combo', 'nid', 'tirelire', 'veine'];
const restes = P.flatMap(p => p.restes || []).filter(x => x > 0);
const eco = [], combat = [];
for (const p of P) for (const j of p.joueurs) { const d = Object.entries(j.depense), tot = d.reduce((a, [, v]) => a + v, 0), e = d.filter(([k]) => ECO.includes(k)).reduce((a, [, v]) => a + v, 0); if (tot) (e / tot > 0.5 ? eco : combat).push(j.place); }
console.log(f, '| étapes par partie', moy(P.map(p => p.etapes)).toFixed(1), '| % restant au gagnant : moyenne', (100 * moy(restes)).toFixed(0), 'médiane', (100 * restes.sort((a, b) => a - b)[restes.length >> 1]).toFixed(0), '| place des joueurs ÉCONOMIE', moy(eco).toFixed(2), `(${eco.length})`, '| COMBAT', moy(combat).toFixed(2));
