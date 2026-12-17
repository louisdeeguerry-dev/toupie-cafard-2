// Spécialistes : toupie de départ + K points dans UNE stat ; argent gagné sur une partie de cafards (sans duel, sans achats),
// intérêts de la Tirelire au Prêt sur l'argent gardé. Modèle des bots du jeu (bots.js : jouerLancerBot).
process.chdir('C:/Users/louis/Documents/toupie-cafard-2');
const R = 'file:///C:/Users/louis/Documents/toupie-cafard-2/src/';
const { STATS, statsToupie, interetsManche } = await import(R + 'stats.js');
const { DEPART, POINT } = await import(R + 'data/pieces.js');
const { jouerLancerBot } = await import(R + 'bots.js');
const { PARTIE, ECONOMIE } = await import(R + 'config.js');
const ETAPES = +(process.env.ETAPES || 8), N = +(process.env.N || 1500), LANCERS = 3;
const equipe = { ...DEPART }, nivPieces = Object.fromEntries(Object.values(equipe).map(id => [id, 1]));
function partie(niveaux) {
  const b = { equipe, nivPieces, niveaux, argent: 0, habilete: 0.55, strategie: null, resteInterets: 0 };
  let tues = 0;
  for (let e = 1; e <= ETAPES; e++) {
    for (let l = 1; l <= LANCERS; l++) tues += jouerLancerBot(b, (e - 1) * LANCERS + l, e);
    const [int, reste] = interetsManche(b.argent, statsToupie(equipe, niveaux, nivPieces), 5, b.resteInterets); b.resteInterets = reste; b.argent += int + ECONOMIE.revenuManche;
  }
  return [b.argent, tues];
}
const moy = niv => { let a = 0, t = 0; for (let i = 0; i < N; i++) { const [x, y] = partie(niv); a += x; t += y; } return [a / N, t / N]; };
const [a0, t0] = moy({});
console.log(`Base : ${a0.toFixed(0)} 💰, ${t0.toFixed(1)} cafards sur ${ETAPES} étapes`);
const ks = (process.env.K || '10,20').split(',').map(Number);
const lignes = [];
for (const s of STATS) {
  const r = ks.map(k => { const [a, t] = moy({ [s.id]: k }); return [a / a0, t / t0]; });
  lignes.push([s.id, ...r]);
}
lignes.sort((x, y) => y[ks.length][0] - x[ks.length][0]);
console.log('stat'.padEnd(12) + ks.map(k => `| ${k} pts : 💰 ×  cafards ×`).join(' '));
for (const [id, ...r] of lignes) console.log(id.padEnd(12) + r.map(([a, t]) => `| ${a.toFixed(2).padStart(13)}  ${t.toFixed(2).padStart(9)}`).join(' '));
