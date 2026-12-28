// 28/12 : IDÉES de pièces (docs/NOUVELLES-PIECES-28-12.md), rien n'est dans le jeu. Passe les idées dans la VRAIE règle de budget de src/data/pieces.js (prix, plafonds de malus),
// sans modifier le fichier, puis vérifie : bonus = malus en valeur, pièces actuelles inchangées, pas de copie, cumul maximum de chaque stat avant et après.
// Usage : node tests/equilibrage/idees-pieces.mjs   (node seul, quelques secondes)
import { register } from 'node:module';
import { STATS } from '../../src/stats.js';
export const IDEES = [ // points voulus au niveau 1 ; hors = malus en plus, NON compté dans l'équilibre (stat à 0 au départ)
  ['couronne-cloche', 'Couronne cloche', 'rare', { amplification: .534, lames: -.9, endurance: -.7 }],
  ['couronne-percuteurs', 'Couronne à percuteurs', 'legendaire', { amplification: .334, critique: .6, inertie: -.9, precision: -.28 }],
  ['couronne-emaillee', 'Couronne émaillée', 'commune', { blocage: 1.1, glisse: .5, pouce: -.19, lames: -.71, rebond: -.7 }],
  ['couronne-cerclee', 'Couronne cerclée', 'commune', { inertie: .9, rebond: .7, lames: -.9, endurance: -.7 }, { deploie: -.5 }],
  ['couronne-rateau', 'Couronne râteau', 'rare', { prime: .9, diametre: .7, endurance: -.9, inertie: -.7 }],
  ['base-tambour', 'Base tambour', 'commune', { amplification: .3, diametre: .7, poids: -1.6 }],
  ['base-contrecoup', 'Base à contrecoup', 'rare', { amplification: .3, poids: .7, endurance: -.8, rebond: -.8 }],
  ['base-mercure', 'Base à mercure', 'epique', { equilibre: .9, poids: .7, pouce: -.19, endurance: -.7, rebond: -.71 }],
  ['base-bouee', 'Base bouée', 'rare', { rebond: 1.1, diametre: .5, poids: -1, lames: -.6 }, { deploie: -.5 }],
  ['base-turbine', 'Base turbine', 'legendaire', { tornade: .7, endurance: .9, poids: -.9, equilibre: -.7 }],
  ['pointe-givre', 'Pointe de givre', 'rare', { glisse: .9, endurance: .7, pouce: -.19, equilibre: -.7, inertie: -.71 }],
  ['pointe-champignon', 'Pointe champignon', 'commune', { poids: .9, equilibre: .7, pouce: -.19, glisse: -.6, lames: -.81 }],
  ['pointe-brosse', 'Pointe brosse', 'rare', { combo: 1, tornade: .6, glisse: -.5, equilibre: -1.1 }],
  ['pointe-tungstene', 'Pointe en tungstène', 'epique', { poids: .8, critique: .8, glisse: -.4, endurance: -1.2 }],
  ['ame-diapason', 'Âme diapason', 'epique', { amplification: .35, rebond: .55, equilibre: -.9, inertie: -.7 }],
  ['ame-barillet', 'Âme barillet', 'epique', { amplification: .3, elan: .7, endurance: -.9, precision: -.28 }],
  ['ame-filet', 'Âme filet', 'rare', { toile: .9, inertie: .7, endurance: -.9, lames: -.7 }, { deploie: -.5 }],
  ['ame-soufflet', 'Âme soufflet', 'epique', { souffle: .9, glisse: .7, poids: -.8, inertie: -.8 }],
  ['ame-echappement', 'Âme à échappement', 'legendaire', { endurance: .8, precision: .32, lames: -.9, equilibre: -.7 }],
  ['engrenage-helicoidal', 'Engrenage hélicoïdal', 'rare', { precision: .4, puissance: .2, pouce: -.19, equilibre: -1.41 }],
  ['engrenage-planetaire', 'Engrenage planétaire', 'epique', { puissance: .2, equilibre: 1, precision: -.56, elan: -.19 }],
  ['engrenage-bois', 'Engrenage en bois', 'commune', { elan: .8, rebond: .8, puissance: -.37, inertie: -.49 }],
  ['ressort-lamelles', 'Ressort à lamelles', 'rare', { equilibre: .9, elan: .5, puissance: -.37, precision: -.12 }],
  ['ressort-air', 'Ressort à air', 'epique', { elan: .8, glisse: .8, puissance: -.37, equilibre: -.49 }],
];
const base = await import('../../src/data/pieces.js');
const crochet = `export async function load(u, c, s) { const r = await s(u, c); if (!u.endsWith('/src/data/pieces.js?idees')) return r;
  let t = String(r.source).replace(/\\r\\n/g, '\\n'); const a = '{\\n  const libres = PIECES.filter', b = 'const TARDIVES = new Set(['; if (t.split(a).length !== 2 || t.split(b).length !== 2) throw new Error('repère perdu dans pieces.js');
  t = t.replace(a, 'for (const [id, nom, rarete, pts] of ' + ${JSON.stringify(JSON.stringify(IDEES))} + ') PIECES.push({ id, slot: id.split("-")[0], nom, rarete, desc: "", idee: true, niveaux: Object.fromEntries(Object.entries(pts).map(([s, v]) => [s, v * (POINT[s] ?? 1)])) });\\n' + a)
    .replace(b, b + '...PIECES.filter(p => p.idee).map(p => p.id), '); return { ...r, source: t }; }`;
register('data:text/javascript,' + encodeURIComponent(crochet)); const P = await import('../../src/data/pieces.js?idees');
const nom = s => STATS.find(x => x.id === s).nom, fx = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ','), pts = (p, k = 1) => P.niveauxPiece(p, k), neuves = P.PIECES.filter(p => p.idee); let faux = 0; const non = t => { faux++; console.log('ÉCHEC', t); };
for (const p of base.PIECES) if (JSON.stringify(base.niveauxPiece(p, 5)) !== JSON.stringify(pts(P.PIECE[p.id], 5))) non('pièce actuelle changée : ' + p.id);
const cos = (a, b) => { const k = new Set([...Object.keys(a), ...Object.keys(b)]); let x = 0, y = 0, z = 0; for (const s of k) { const u = P.valeurStat(s, a[s] || 0), v = P.valeurStat(s, b[s] || 0); x += u * v; y += u * u; z += v * v; } return x / (Math.sqrt(y * z) || 1); };
for (const p of neuves) { const n = pts(p), { gain, perte } = P.bilanValeur(n), hors = IDEES.find(i => i[0] === p.id)[4] || {};
  if (Math.abs(gain - perte) > 1e-6) non(p.id + ' déséquilibrée'); if (gain > P.BUDGET_POINTS + 1e-6) non(p.id + ' au-dessus du budget'); if (base.PIECE[p.id]) non('id déjà pris ' + p.id); if (base.PIECES.some(q => q.nom === p.nom)) non('nom déjà pris ' + p.nom);
  const pr = P.PIECES.filter(q => q !== p && Object.keys(q.niveaux).length).map(q => [cos(n, pts(q)), q.nom, q.slot === p.slot]).sort((a, b) => b[0] - a[0])[0]; if (pr[0] > .85) non(p.nom + ' trop proche de ' + pr[1] + ' ' + pr[0].toFixed(2));
  const L = s => Object.entries(n).filter(([, v]) => s * v > .004).map(([t, v]) => `${nom(t)} ${fx(v)}`).join(', ');
  console.log(`${p.nom} | ${p.slot} | ${P.RARETES[p.rarete].nom} | ${L(1)} | ${L(-1)}${Object.entries(hors).map(([t, v]) => ` (en plus : ${nom(t)} ${fx(v)})`).join('')} | ${gain.toFixed(2)} | proche : ${pr[1]} ${pr[0].toFixed(2)}`); }
const slots = [...new Set(base.PIECES.map(p => p.slot))], cumul = (l, s) => slots.reduce((t, sl) => t + Math.max(0, ...l.filter(p => p.slot === sl && !p.niveaux.multi).map(p => pts(p, 5)[s] || 0)), 0);
console.log('\nCumul maximum (niveau 5, une pièce par emplacement), avant → après :'); for (const s of STATS) { const a = cumul(P.PIECES.filter(p => !p.idee), s.id), b = cumul(P.PIECES, s.id); if (b > a + .005) console.log(`  ${s.nom} : ${a.toFixed(2)} → ${b.toFixed(2)} points`); }
console.log(faux ? faux + ' ÉCHEC(S)' : `\nOK : ${neuves.length} idées équilibrées, ${base.PIECES.length} pièces actuelles inchangées`); process.exit(faux ? 1 : 0);
