// Analyse de tests/monte-carlo.js : place moyenne par pièce et par stat la plus achetée (4,5 = neutre sur 8 joueurs),
// et durée des duels (objectif de Louis : 10 à 15 s).
const fs = require('fs');
const parties = JSON.parse(fs.readFileSync(process.argv[2] || 'monte-carlo.json', 'utf8'));
const joueurs = parties.flatMap(p => p.joueurs);
const moy = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const table = (titre, groupes, min = 8) => {
  const l = Object.entries(groupes).filter(([, v]) => v.length >= min).map(([k, v]) => [k, moy(v), v.length]).sort((a, b) => a[1] - b[1]);
  console.log(`\n## ${titre} (place moyenne, 4,5 = neutre ; plus bas = plus fort)`);
  for (const [k, m, n] of l) console.log(`${m < 3.8 ? '🔺' : m > 5.2 ? '🔻' : '  '} ${k.padEnd(22)} ${m.toFixed(2)}  (${n})`);
};
const parPiece = {}, parStat = {};
for (const j of joueurs) {
  for (const id of Object.values(j.equipe)) (parPiece[id] ||= []).push(j.place);
  const top = Object.entries(j.depense).sort((a, b) => b[1] - a[1])[0];
  if (top) (parStat[top[0]] ||= []).push(j.place);
}
console.log(`${parties.length} parties, ${joueurs.length} joueurs`);
table('Pièces', parPiece);
table('Stat la plus achetée', parStat);
const d = parties.flatMap(p => p.durees).sort((a, b) => a - b);
const pc = f => Math.round((100 * d.filter(f).length) / (d.length || 1));
console.log(`\n## Duels (${d.length}) : moyenne ${moy(d).toFixed(1)} s · médiane ${d[Math.floor(d.length / 2)]} s · `
  + `< 5 s : ${pc(x => x < 5)} % · 5-10 s : ${pc(x => x >= 5 && x < 10)} % · 10-15 s : ${pc(x => x >= 10 && x <= 15)} % · > 15 s : ${pc(x => x > 15)} % · au chrono (25 s) : ${pc(x => x >= 25)} %`);
const t = joueurs.reduce((a, j) => a + j.tues, 0) / joueurs.reduce((a, j) => a + j.lancers, 0);
console.log(`Cafards écrasés par lancer : ${t.toFixed(2)}`);
