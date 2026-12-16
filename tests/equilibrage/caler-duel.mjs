// 15/12 (grande phase d'équilibrage) : recaler le modèle rapide des duels entre bots (forceDuel / duelSimule, src/bots.js) sur la VRAIE PHYSIQUE.
// Données (tests/equilibrage/phys-augmentes.js, onglet du jeu) :
//  - donnees/points-physique-15-12.json : % de victoires d'une toupie AVEC des points contre la même SANS (toutes les stratégies)
//  - donnees/paires-physique-15-12.json : stratégie contre stratégie (45 paires)
// Modèle : ln(force) = Σ poids × grandeur (ln des tours, du temps de rotation, des lames… + pouvoirs spéciaux + toupies en plus),
// hasard log-normal d'écart-type SIGMA (fixé). On cherche les poids qui redonnent ces % (maximum de vraisemblance).
// Usage : node tests/equilibrage/caler-duel.mjs → poids à recopier dans POIDS_DUEL (src/bots.js)
import fs from 'node:fs';
const B = await import('../../src/bots.js'), SG = await import('../../src/strategies.js'), ST = await import('../../src/stats.js');
const { AUGMENTE } = await import('../../src/data/augmentes.js');
const lire = f => JSON.parse(fs.readFileSync(new URL('./donnees/' + f, import.meta.url), 'utf8'));
const PTS = lire(process.env.PTS || 'points-physique-15-12.json'), PAIRES = lire(process.env.PAIRES || 'paires-physique-15-12.json'); // 16/12 : PTS=… PAIRES=… (arène de 35 cm)
const SIGMA = +(process.env.SIGMA || 0.272), NB = 8; // 16/12 : SIGMA=… pour essayer une autre part de hasard
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const pDe = d => 0.5 * (1 + erf(d / (SIGMA * 2)));
const mk = st => { const b = B.creerBot('X'); b.equipe = SG.piecesDe(st, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(p => [p, 3])); return b; };
const S = Object.fromEntries(SG.STRATEGIES.map(s => [s.id, s]));
const X = s => B.grandeursDuel(s); // vecteur des grandeurs (même fonction que le jeu)
const pts = nom => (nom.startsWith('aug:') ? AUGMENTE[nom.slice(4)].fx.points : { [nom.replace(/-\d+$/, '')]: +(nom.match(/-(\d+)$/)?.[1] || 2) });
const data = [];
for (const [nom, p] of Object.entries(PTS)) { const l = SG.STRATEGIES.flatMap(st => Array.from({ length: NB }, () => { const b = mk(st); const x0 = X(ST.statsToupie(b.equipe, {}, b.nivPieces)), x1 = X(ST.statsToupie(b.equipe, pts(nom), b.nivPieces)); return x1.map((v, i) => v - x0[i]); }));
  const n = 130; data.push({ nom, v: p / 100 * n, n, l }); }
for (const [k, { v, n }] of Object.entries(PAIRES)) { const [a, c] = k.split('|'); const l = Array.from({ length: NB * 4 }, () => { const xa = X(ST.statsToupie(...(b => [b.equipe, {}, b.nivPieces])(mk(S[a])))), xc = X(ST.statsToupie(...(b => [b.equipe, {}, b.nivPieces])(mk(S[c])))); return xa.map((x, i) => x - xc[i]); }); data.push({ nom: k, v, n, l }); }
const pc = (d, w) => d.l.reduce((a, dx) => a + pDe(dx.reduce((t, x, i) => t + x * w[i], 0)), 0) / d.l.length;
const nll = w => -data.reduce((t, d) => { const p = Math.min(0.995, Math.max(0.005, pc(d, w))); return t + d.v * Math.log(p) + (d.n - d.v) * Math.log(1 - p); }, 0) + 0.5 * w.reduce((a, x) => a + x * x, 0) * 0.01;
const FIXE = JSON.parse(process.env.FIXE || '{}'); // 16/12 : FIXE='{"5":0.8}' : poids imposés (ex. vitesse), les autres s'ajustent autour
let w = B.POIDS_DUEL.slice(); for (const [i, v] of Object.entries(FIXE)) w[+i] = v; let e = nll(w);
const ini = e;
for (let pas = 1; pas > 0.004; pas /= 2) for (let it = 0; it < 6; it++) { let mieux = false; for (let i = 0; i < w.length; i++) if (!(i in FIXE)) for (const s of [pas, -pas]) { const f = w.slice(); f[i] += s * Math.max(0.2, Math.abs(w[i])); const ef = nll(f); if (ef < e) { w = f; e = ef; mieux = true; } } if (!mieux) break; }
console.log('vraisemblance (−log)', ini.toFixed(0), '→', e.toFixed(0));
console.log(data.map(d => `${d.nom} ${Math.round(100 * d.v / d.n)}→${Math.round(100 * pc(d, w))}`).join(' · '));
console.log('POIDS_DUEL', JSON.stringify(w.map(x => +x.toFixed(3))), '(', B.NOMS_DUEL.join(', '), ')');
