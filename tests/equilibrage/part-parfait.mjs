// 27/12 (Équilibreur) : part de lancers PARFAITS selon la largeur de la zone et l'erreur du geste (docs/PARFAIT-COUT.md).
// HYPOTHÈSE, aucune donnée de vrais joueurs : le joueur vise le milieu de la zone, relâche avec une erreur de temps gaussienne (écart-type
// 0,03 / 0,05 / 0,08 s), et le jeu lit la jauge à 60 images par seconde. Jauge : valeurJauge(), src/launcher.js (aller-retour en 1,1 s).
// Usage : node tests/equilibrage/part-parfait.mjs = tableau avant / après
const PERIODE = 1.1, IMG = 1 / 60, jauge = t => 0.5 - 0.5 * Math.cos((t / PERIODE) * Math.PI * 2);
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export function partParfait(zone, erreur, essais = 60000) {
  if (zone <= 0) return 0; if (zone >= 1) return 1;
  let ok = 0;
  for (let i = 0; i < essais; i++) {
    const c = zone / 2 + Math.random() * (1 - zone), t = (Math.acos(1 - 2 * c) / (2 * Math.PI)) * PERIODE + PERIODE + erreur * gauss(), ph = Math.random() * IMG;
    if (Math.abs(jauge(Math.floor((t - ph) / IMG) * IMG + ph + IMG / 2) - c) <= zone / 2) ok++;
  }
  return ok / essais;
}
if (process.argv[1]?.endsWith('part-parfait.mjs')) for (const [nom, base] of [['avant (10 %)', 0.1], ['après (5 %)', 0.05]]) for (const ms of [30, 50, 80])
  console.log(`${nom} | erreur ${ms} ms |`, [0, 6, 12].map(p => `${p} points : ${Math.round(100 * partParfait(base + 0.01254 * p, ms / 1000, 400000))} %`).join(' · '));
