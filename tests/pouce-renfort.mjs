// 27/12 nuit (Louis : « renforce le coup de pouce ») : POINT.pouce 4,5 (3,8 depuis le réglage du soir, docs/REGLAGES-27-12.md), départ inchangé à 30 %, jamais de poussée sous 0, même avec les pires pièces.
// Usage : node tests/pouce-renfort.mjs (sans navigateur ; se relance seul avec l'interrupteur __POUCE_AVANT_RENFORT)
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
if (process.argv[2] === 'avant') globalThis.__POUCE_AVANT_RENFORT = true;
const P = await import('../src/data/pieces.js'), st = await import('../src/stats.js'), B = await import('../src/bots.js');
let rate = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) rate++; }, part = n => st.calculer({ pouce: n }).pouce;
ok(Math.abs(part(0) - 0.3) < 1e-9, `départ : ${(100 * part(0)).toFixed(0)} % de l'élan de base`);
if (process.argv[2] === 'avant') ok(Math.abs(part(10) - 0.79875) < 1e-6, `interrupteur : 10 points = ${(100 * part(10)).toFixed(0)} %`);
else {
  ok(Math.abs(part(10) - (0.3 + 0.5 * P.PENTE_GLOBALE * P.POINT.pouce)) < 1e-6, `10 points = ${(100 * part(10)).toFixed(0)} % (+${(10 * (part(10) - part(0))).toFixed(1)} % par point)`);
  const pires = {}; for (const p of P.PIECES) for (const n of [1, 2, 3, 4, 5]) { const v = P.niveauxPiece(p, n).pouce || 0; pires[p.slot] = Math.min(pires[p.slot] ?? 0, v); }
  const total = Object.values(pires).reduce((a, b) => a + b, 0);
  ok(part(total) >= 0 /* 29/12 : le cumul des pièces peut annuler la poussée (jamais négative) */, `les pires pièces ensemble (${total.toFixed(2)} point) : ${(100 * part(total)).toFixed(1)} %, jamais sous 0`);
  ok(part(-50) === 0, 'très loin sous 0 point : 0, jamais négatif');
  for (const p of P.PIECES.filter(p => p.niveaux.pouce)) { const s = Object.entries(P.niveauxPiece(p, 3)).reduce((a, [k, L]) => a + P.valeurStat(k, L), 0); /* 28/12 : points comptés au prix de leur stat */ if (Math.abs(s) > 1e-6) ok(false, `${p.nom} : ${s} point de différence entre bonus et malus`); }
  ok(true, 'les 8 pièces : autant de points en plus qu\'en moins');
  let croit = true; for (let x = 0; x < 5; x += 0.1) if (B.gainPouce(x + 0.1) < B.gainPouce(x)) croit = false; ok(croit, 'bots : le gain contre les gobelins monte toujours avec le Coup de pouce');
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'avant'], { encoding: 'utf8' }); process.stdout.write(r.stdout); if (r.status) rate++;
}
if (process.argv[2] !== 'avant') console.log(rate ? `✘ ${rate} échec(s)` : '✔ tout est bon'); process.exit(rate ? 1 : 0);
