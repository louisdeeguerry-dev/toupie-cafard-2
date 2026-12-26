// 26/12 (Équilibreur) : les 8 pièces ajoutées le 26/12, comparées à TOUTES les pièces du même emplacement, en parties complètes de bots
// (modèle rapide du tournoi, sans physique). Un joueur testé par partie porte la pièce (ou le cumul) à la place de celles de sa stratégie ;
// toutes les pièces de la partie sont au niveau NIV. Sortie : place (4,5 = neutre), argent gagné par lancer jusqu'à l'étape 6, 1 partie sur 100.
// Usage : node tests/equilibrage/nouvelles-pieces.mjs <parties par cas et par cœur> <sortie.json> [cœurs = 8]   (NIV=1,5 ; CUMULS=1 : cumuls seuls ; SEULES='mot|mot' : cas choisis)
import { fork } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { PARTIE } = await import('../../src/config.js');
const { creerBot, jouerLancerBot, finMancheBot, duelSimule } = await import('../../src/bots.js');
const { STRATEGIES, piecesDe } = await import('../../src/strategies.js');
const { pvDepart } = await import('../../src/stats.js');
const { PIECES, PIECE } = await import('../../src/data/pieces.js');
const AUGM = await import('../../src/augmentes.js'), DAUG = await import('../../src/data/augmentes.js');
export const CUMULS = {
  'combo : pivot + chaîne + base standard': ['pointe-pivot', 'couronne-chaine', 'base-standard'], 'combo : pivot + chaîne + base tirelire': ['pointe-pivot', 'couronne-chaine', 'base-tirelire'],
  'combo : pivot + chaîne + base au trésor': ['pointe-pivot', 'couronne-chaine', 'base-tresor'], 'combo : pivot + chaîne + COMPTE-TOURS': ['pointe-pivot', 'couronne-chaine', 'base-compte-tours'],
  'arc : tesla + bobinée': ['ame-tesla', 'couronne-bobinee', 'ressort-standard'], 'arc : tesla + bobinée + DYNAMO': ['ame-tesla', 'couronne-bobinee', 'ressort-dynamo'],
  'feu : flamme + braises + silex': ['ame-flamme', 'base-braise', 'pointe-silex', 'engrenage-standard'], 'feu : flamme + braises + silex + BRIQUET': ['ame-flamme', 'base-braise', 'pointe-silex', 'engrenage-briquet'],
  'taille : cerceau + base standard': ['couronne-cerceau', 'base-standard'], 'taille : cerceau + SOUCOUPE': ['couronne-cerceau', 'base-soucoupe'],
  'tourbillon : cyclone + ailettes': ['ame-cyclone', 'couronne-ailettes', 'pointe-crayon'], 'tourbillon : cyclone + ailettes + HÉLICE': ['ame-cyclone', 'couronne-ailettes', 'pointe-helice'],
};
const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function partie(g, ids, niv, strat0) { // renvoie [place, argent par lancer (étapes 1 à 6)]
  const N = PARTIE.joueurs, J = g % N, joueurs = Array.from({ length: N }, (_, i) => {
    const st = i === J && strat0 ? STRATEGIES.find(s => s.id === strat0) : STRATEGIES[Math.floor(Math.random() * STRATEGIES.length)], b = creerBot('B' + i);
    b.equipe = piecesDe(st, b.equipe); if (i === J) for (const id of ids) b.equipe[PIECE[id].slot] = id;
    b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, niv])); b.vies = b.pvMax = pvDepart(PARTIE.pv, b.equipe, b.nivPieces);
    Object.assign(b, { strategie: st.id, argent: PARTIE.argentSansTerrain, terrain: 'aucun', habilete: 0.6, depense: 0, interetsTouches: 0 }); return b;
  }), moi = joueurs[J], vivants = () => joueurs.filter(j => !j.elimine), sc = DAUG.tirerScenario();
  let m = 0, n = 0, lan = 0, arg = 0; const tot = () => (moi.gainsCafards || 0) + (moi.interetsTouches || 0) + (moi.gainsAug || 0);
  for (let e = 1; e <= 40 && vivants().length > 1; e++) {
    const L = e >= PARTIE.etapeCourte ? 2 : 3;
    for (let l = 1; l <= L; l++) for (const b of vivants()) { jouerLancerBot(b, n + l, e); finMancheBot(b, m + l, e); } m += L; n += L; if (!moi.elimine && e <= 6) lan += L;
    if (AUGM.rangAugmente(e) >= 0) for (const b of vivants()) b.argent += AUGM.prendreAugmente(b, AUGM.choisirAugmenteBot(b, AUGM.offresAugmente(b, sc.suite[AUGM.rangAugmente(e)])));
    const v = melanger(vivants());
    for (let i = 0; i + 1 < v.length; i += 2) { const a = duelSimule(v[i], v[i + 1]), p = a === v[i] ? v[i + 1] : v[i];
      AUGM.infliger(a, p, Math.round(Math.max(PARTIE.degatsMin, 100 * (0.2 + Math.random() * 0.5)) * PARTIE.multDegats(e))); a.argent += AUGM.argentDuel(a, true); p.argent += AUGM.argentDuel(p, false); }
    m++; for (const b of vivants()) finMancheBot(b, m, e); if (e <= 6) arg = tot();
    for (const j of vivants()) if (j.vies <= 0) AUGM.sauverPhenix(j);
    const t = vivants().filter(j => j.vies <= 0), pl = vivants().length - t.length + 1; t.sort((a, b) => b.vies - a.vies).forEach((j, k) => { j.elimine = true; j.place = pl + k; });
  }
  for (const j of vivants()) j.place = 1; return [moi.place, arg / Math.max(1, lan)];
}
const NIVS = (process.env.NIV || '1,5').split(',').map(Number), CAS = [];
for (const niv of NIVS) { if (!process.env.CUMULS) for (const p of PIECES) if (p.slot !== 'ame' && p.rarete !== 'mythique') CAS.push([p.id, [p.id], niv]);
  if (!process.env.PIECES_SEULES) { for (const [k, l] of Object.entries(CUMULS)) CAS.push([k, l, niv]); for (const b of ['base-tirelire', 'base-tresor', 'base-compte-tours']) CAS.push(['Ferme à gobelins, combo + ' + b, ['pointe-pivot', 'couronne-chaine', b], niv, 'ferme']); } }
if (process.env.SEULES) CAS.splice(0, CAS.length, ...CAS.filter(c => new RegExp(process.env.SEULES).test(c[0])));
if (process.send) process.on('message', ({ par }) => { const R = {}; for (let g = 0; g < par; g++) for (const [k, l, niv, s] of CAS) (R[niv + '|' + k] ||= []).push(partie(g, l, niv, s).map(x => +x.toFixed(1))); process.send(R, () => process.exit(0)); });
else {
  const PAR = +(process.argv[2] || 100), C = +(process.argv[4] || 8), tous = await Promise.all(Array.from({ length: C }, () => new Promise((ok, ko) => { const w = fork(fileURLToPath(import.meta.url)); w.on('message', ok); w.on('error', ko); w.send({ par: PAR }); }))), S = {};
  for (const k of Object.keys(tous[0])) { const l = tous.flatMap(t => t[k]), n = l.length, P = l.map(x => x[0]), A = l.map(x => x[1]).sort((a, b) => a - b), my = a => a.reduce((x, y) => x + y, 0) / n;
    S[k] = { n, place: +my(P).toFixed(3), err: +(2.29 / Math.sqrt(n)).toFixed(3), top1: +(100 * P.filter(x => x === 1).length / n).toFixed(1), argent: +my(A).toFixed(1), argentMed: A[n >> 1], argent99: A[Math.floor(n * 0.99)] }; }
  fs.writeFileSync(process.argv[3], JSON.stringify(S, null, 1)); console.log(Object.keys(S).length, 'cas,', S[Object.keys(S)[0]].n, 'parties par cas');
}
