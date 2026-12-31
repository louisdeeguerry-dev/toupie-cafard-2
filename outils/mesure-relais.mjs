// Trajet des messages par les deux relais publics du jeu, à plusieurs cadences alternées. Usage : node outils/mesure-relais.mjs <sortie.json> [secondes par passage=30] [tours=2]
// Messages d'essai de la taille d'un état de duel, sur un sujet au hasard ; aucun joueur concerné.
import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis.self = globalThis; globalThis.document = { title: 'essai' }; vm.runInThisContext(fs.readFileSync(path.join(R, 'vendor/mqtt.min.js'), 'utf8')); const mqtt = globalThis.mqtt; // (la bibliothèque du jeu, telle quelle)
const URLS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], S = +process.argv[3] || 30, TOURS = +process.argv[4] || 2, sujet = 'toupiecafard2m/ESSAI' + Math.random().toString(36).slice(2, 9) + '/x';
const attendre = ms => new Promise(f => setTimeout(f, ms)), q = (l, p) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const lien = u => new Promise((ok, ko) => { const c = mqtt.connect(u, { connectTimeout: 8000, reconnectPeriod: 0, clean: true, keepalive: 20, timerVariant: 'native' }); c.once('connect', () => ok(c)); c.once('error', ko); setTimeout(() => ko(new Error('muet ' + u)), 9000); });
const em = await Promise.all(URLS.map(lien)), re = await Promise.all(URLS.map(lien)), recus = [new Map(), new Map()];
re.forEach((c, i) => { c.subscribe(sujet); c.on('message', (t, b) => { const m = JSON.parse(b.toString()); if (!recus[i].has(m.n)) recus[i].set(m.n, performance.now()); }); }); await attendre(1500);
let n = 0; const traces = [], res = {};
for (let t = 0; t < TOURS; t++) for (const [cad, taille] of [[10, 300], [20, 700], [30, 700], [15, 700]]) {
  const envois = [], t0 = performance.now(); let k = 0;
  while (performance.now() - t0 < S * 1000) { const du = t0 + k++ * 1000 / cad; if (du > performance.now()) await attendre(du - performance.now()); const id = n++; envois.push([id, performance.now()]); const m = JSON.stringify({ n: id, x: 'x'.repeat(taille) }); em.forEach(c => c.publish(sujet, m, { qos: 0 })); }
  await attendre(2500);
  const lat = envois.map(([id, e]) => recus.map(r => r.has(id) ? r.get(id) - e : null)); traces.push({ cad, taille, lat }); ((res[cad] ||= [])).push(...lat);
}
[...em, ...re].forEach(c => c.end(true)); fs.writeFileSync(process.argv[2], JSON.stringify(traces));
for (const [cad, l] of Object.entries(res)) for (const [nom, f] of [['emqx', x => x[0]], ['hivemq', x => x[1]], ['le 1er des deux', x => x[0] == null ? x[1] : x[1] == null ? x[0] : Math.min(...x)]]) {
  const v = l.map(f), r = v.filter(x => x != null); console.log(`${cad}/s ${nom.padEnd(16)} perdus ${(100 * (1 - r.length / v.length)).toFixed(1)} % ; médiane ${q(r, .5).toFixed(0)}, 95 % ${q(r, .95).toFixed(0)}, 99 % ${q(r, .99).toFixed(0)}, max ${q(r, 1).toFixed(0)} ms`); }
process.exit(0);
