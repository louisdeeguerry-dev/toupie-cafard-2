// Demi-achats des stats chères (31/12) : node tests/demi-achats.mjs
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const url = pathToFileURL(path.resolve('src/data/boutique.js')).href;
const lire = avant => JSON.parse(spawnSync(process.execPath, [...process.execArgv, '--input-type=module', '-e', `${avant ? 'globalThis.__ACHATS_ENTIERS_AVANT_31_12 = true;' : ''}
const B = await import(${JSON.stringify(url)}), r = {};
for (const a of B.STAT_ACHATS) for (const rar of ['commune', 'rare', 'epique', 'legendaire']) { let n = 0; const l = []; for (let i = 0; i < 12; i++) { const q = B.paquet(a, n, rar); l.push([q.prix, q.niveaux, q.achats]); n += q.achats; } r[a.id + ' ' + rar] = l; }
console.log(JSON.stringify({ r, demis: [...B.STATS_DEMI()].sort(), chance: B.paquetChance('lames', {}), relance: B.paquet(B.AMELIO.lames, 3).prix }));`], { encoding: 'utf8' }).stdout.trim().split('\n').pop());
const av = lire(true), ap = lire(false); let rates = 0;
const ok = (nom, bon, info = '') => { if (!bon) rates++; console.log(`${bon ? '✅' : '❌'} ${nom} ${info}`); };
ok('les 6 stats chères, et elles seules', ap.demis.join() === 'amplification,blocage,feu,inertie,lames,laser', ap.demis.join(', '));
ok('interrupteur : aucune moitié', av.demis.length === 0);
const somme = (l, k) => l.reduce((x, y) => x + y[k], 0), faux = [];
for (const [cle, l] of Object.entries(ap.r)) {
  const e = av.r[cle];
  if (!ap.demis.includes(cle.split(' ')[0])) { if (JSON.stringify(l) !== JSON.stringify(e)) faux.push(cle); continue; }
  for (let i = 0; i < 6; i++) for (const k of [0, 1, 2]) if (Math.abs(somme(l.slice(2 * i, 2 * i + 2), k) - e[i][k]) > 1e-9) faux.push(`${cle} lot ${i + 1}`);
  for (let i = 0; i < 6; i++) if (Math.abs(l[2 * i][0] - l[2 * i + 1][0]) > 1) faux.push(`${cle} moitiés inégales`);
}
ok('deux moitiés = un lot entier (prix, points, compteur), 6 lots × 4 raretés ; autres stats inchangées', !faux.length, faux.slice(0, 5).join(' | '));
ok('un demi-achat commun donne 1,5 point', ap.r['lames commune'][0][1] === 1.5);
ok('partie commencée avant la mise à jour (compteur à 3) : la moitié du 2e lot', ap.relance === Math.floor(av.r['lames commune'][1][0] / 2), `${ap.relance} 💰`);
ok('Chance au-delà de 100 % : inchangée', JSON.stringify(ap.chance) === JSON.stringify(av.chance), JSON.stringify(ap.chance));
process.exit(rates ? 1 : 0);
