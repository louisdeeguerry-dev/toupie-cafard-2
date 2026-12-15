// Réglage AUTOMATIQUE des augmentes (15/12, Louis : « lance une grande phase d'équilibrage »).
// Boucle : tournoi rapide en parallèle (tous les cœurs), bots qui prennent une augmente AU HASARD parmi les 3 offres
// (mesure sans biais de stratégie), puis chaque augmente reçoit une « force » k : ses bonus sont multipliés par k
// (malus, seuils de mission et Sursis/Phénix de Louis inchangés). Cible : la place moyenne de sa rareté.
// Usage : node tests/equilibrage/reglage-augmentes.mjs [tours = 6] [parties par cœur = 600]
// Sortie : tests/equilibrage/sorties/reglage-augmentes.json (forces k, fx proposés, places à chaque tour)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url));
const { AUGMENTES } = await import('../../src/data/augmentes.js');
const TOURS = +(process.argv[2] || 6), PAR = +(process.argv[3] || 600), COEURS = Math.max(1, os.cpus().length - 1);
const FIXES = new Set(['sursis', 'phenix']); // choix de Louis (15/12)
const PLUS = ['cafards', 'pvInfliges', 'revanche'], MOINS = ['prix', 'pvRecus', 'mult'];
const FIGES = ['seuil', 'perte', 'chance', 'quoi', 'manches', 'charges', 'esquive', 'sursis'];
export function echelle(fx, k, cle = '') { // applique la force k à un fx
  if (Array.isArray(fx) || typeof fx === 'boolean' || typeof fx === 'string') return fx;
  if (typeof fx === 'number') {
    if (FIGES.includes(cle)) return fx;
    if (PLUS.includes(cle)) return fx > 1 ? 1 + (fx - 1) * k : fx;
    if (MOINS.includes(cle)) return fx < 1 ? Math.max(0.05, 1 - (1 - fx) * k) : fx;
    if (cle === 'plafond') return fx / k;
    if (cle === 'polissage') return Math.min(1, fx * k);
    if (cle === 'double') return Math.min(1, fx / k); // Jumelle : part des malus de l'Engrenage double (moins = plus fort)
    return fx > 0 ? fx * k : fx; // bonus × k ; malus inchangés
  }
  return Object.fromEntries(Object.entries(fx).map(([c, v]) => [c, echelle(v, k, c)]));
}
const k = Object.fromEntries(AUGMENTES.map(a => [a.id, 1])), histo = [];
const tmp = path.join(ICI, 'sorties');
function tournoi(fxPath) {
  return Promise.all(Array.from({ length: COEURS }, (_, i) => new Promise((ok, ko) => {
    const out = path.join(tmp, `reglage-${i}.json`);
    const p = spawn(process.execPath, [path.join(ICI, 'tournoi-strategies.mjs'), String(PAR), '3', 'reel'], { env: { ...process.env, AUG_CHOIX: 'hasard', AUG_FX: fxPath, SORTIE_JSON: out }, stdio: 'ignore' });
    p.on('exit', c => (c ? ko(new Error('tournoi ' + c)) : ok(JSON.parse(fs.readFileSync(out, 'utf8')))));
  })));
}
for (let t = 0; t <= TOURS; t++) {
  const fxPath = path.join(tmp, 'reglage-fx.json');
  fs.writeFileSync(fxPath, JSON.stringify(Object.fromEntries(AUGMENTES.map(a => [a.id, echelle(a.fx, k[a.id])]))));
  const t0 = Date.now(), rs = await tournoi(fxPath), q = {};
  for (const r of rs) for (const [id, v] of Object.entries(r.parAug)) { (q[id] ||= { n: 0, places: 0, carres: 0 }); q[id].n += v.n; q[id].places += v.places; }
  const cible = {}, ligne = {};
  for (const tier of ['argent', 'or', 'prisme']) {
    const l = AUGMENTES.filter(a => a.tier === tier && q[a.id]);
    cible[tier] = l.reduce((s, a) => s + q[a.id].places, 0) / l.reduce((s, a) => s + q[a.id].n, 0);
  }
  let pire = 0;
  for (const a of AUGMENTES) {
    const v = q[a.id]; if (!v) continue;
    const place = v.places / v.n, ecart = place - cible[a.tier], se = 2.3 / Math.sqrt(v.n);
    ligne[a.id] = { place: +place.toFixed(3), n: v.n, k: +k[a.id].toFixed(3) };
    if (Math.abs(ecart) > 0.06) pire = Math.max(pire, Math.abs(ecart));
    if (t < TOURS && !FIXES.has(a.id) && Math.abs(ecart) > 1.5 * se) // trop fort (place basse) → k baisse ; trop faible → k monte
      k[a.id] *= Math.min(1.5, Math.max(0.67, Math.exp(1.3 * ecart)));
  }
  histo.push({ tour: t, cible, ligne });
  console.log(`tour ${t} (${((Date.now() - t0) / 1000).toFixed(0)} s, ${COEURS * PAR} parties) : cibles ${Object.values(cible).map(x => x.toFixed(2)).join(' / ')} · plus gros écart ${pire.toFixed(2)}`);
  fs.writeFileSync(path.join(tmp, 'reglage-augmentes.json'), JSON.stringify({ k, histo, fx: Object.fromEntries(AUGMENTES.map(a => [a.id, echelle(a.fx, k[a.id])])) }, null, 1));
}
