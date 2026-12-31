// 27/12 (Louis : « il faut lier la valeur des stats avec leurs prix ! ») : chaque pièce donne autant de bonus que de malus EN VALEUR,
// valeur = points × prix propre de la stat (PRIX_PROPRE, src/data/pieces.js, la même table que la boutique).
// Vérifie : 1) l'équilibre au vrai prix, à tous les niveaux ; 2) qu'il se refait tout seul si on change un prix ;
// 3) l'interrupteur __PIECES_SANS_PRIX_27_12 rend les anciennes valeurs exactes (relevées sur 5613bfc).
// Lancer : node tests/pieces-prix.mjs   (node seul, sans réseau ni navigateur)
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ICI = fileURLToPath(new URL('.', import.meta.url)), PIECES_JS = pathToFileURL(ICI + '../src/data/pieces.js').href;

// ---- mode enfant : relève les pièces (avec un prix éventuellement changé dans le texte de pieces.js) et les renvoie en JSON
if (process.argv[2] === 'enfant') {
  if (process.env.PRIX_TEST) {
    const { register } = await import('node:module');
    const crochet = `export async function load(url, ctx, suivant) { const r = await suivant(url, ctx);
      if (!url.split('?')[0].endsWith('/src/data/pieces.js')) return r;
      const s = String(r.source), l = s.match(/export const PRIX_PROPRE = .*;/)[0];
      return { ...r, source: s.replace(l, 'export const PRIX_PROPRE = ' + process.env.PRIX_TEST + ';') }; }`;
    register('data:text/javascript,' + encodeURIComponent(crochet));
  }
  const P = await import(PIECES_JS), B = await import(pathToFileURL(ICI + '../src/data/boutique.js').href);
  const r = { facteurs: P.REGLAGE_30_12.pieces, prix: P.PRIX_PROPRE, meme: B.PRIX_PROPRE === P.PRIX_PROPRE, budget: P.BUDGET_POINTS, pieces: {} };
  for (const p of P.PIECES) r.pieces[p.id] = { multi: !!p.niveaux.multi, max: P.nivMaxPiece(p), niv: [1, 2, 3, 4, 5].map(k => P.niveauxPiece(p, k)) };
  console.log(JSON.stringify(r)); process.exit(0);
}

let ok = 0, ko = 0;
const verifier = (c, t) => { c ? ok++ : ko++; console.log(`${c ? 'OK  ' : 'ÉCHEC'} ${t}`); };
const releve = env => { const x = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'enfant'], { env: { ...process.env, ...env }, encoding: 'utf8' });
  if (x.status) { console.log(x.stderr); throw new Error('relevé impossible'); } return JSON.parse(x.stdout); };
const valeur = (n, prix) => { let g = 0, p = 0; for (const [s, v] of Object.entries(n)) { if (s === 'multi' || (s === 'deploie' && v < 0)) continue; /* 28/12 : malus de Lames déployables hors budget (valeurStat) */ const x = v * (prix[s] || 1); x > 0 ? g += x : p -= x; } return { g, p }; };
// Pièces qui ne sont pas à l'équilibre par construction : Multi-lancer (1 toupie de plus, malus fixés dans leur définition)
function bilan(R, prix, nom) {
  let pires = 0, nb = 0, sousBudget = 0, auBudget = 0; const faux = [];
  for (const [id, p] of Object.entries(R.pieces)) {
    if (p.multi) continue;
    for (let k = 1; k <= p.max; k++) {
      const { g, p: m } = valeur(p.niv[k - 1], prix); if (!g && !m) continue; nb++;
      const e = p.niv[k - 1].nid < 0 && m >= g && m - g <= 0.5 + 1e-6 ? 0 : Math.abs(g - m); /* 29/12 : malus de Nid arrondi au demi-gobelin de plus en moins, bonus inchangés */ pires = Math.max(pires, e); if (e > 1e-6) faux.push(`${id} niv ${k} : ${g.toFixed(3)} / ${m.toFixed(3)}`);
      if (k === 1) { if (Math.abs(g - R.budget) < 1e-6) auBudget++; else if (g < R.budget) sousBudget++; else faux.push(`${id} : bonus ${g.toFixed(3)} > budget`); }
    }
  }
  verifier(!faux.length, `${nom} : bonus = malus EN VALEUR pour ${nb} pièces × niveaux (écart max ${pires.toExponential(1)})${faux.length ? ' — ' + faux.slice(0, 5).join(' ; ') : ''}`);
  verifier(auBudget > 0 && !faux.some(f => f.includes('budget')), `${nom} : niveau 1 = ${R.budget} de bonus en valeur (${auBudget} pièces ; ${sousBudget} rabotées en dessous pour garder 1 % de la stat)`);
}

// 1) au vrai prix
const R = releve({});
verifier(R.meme, 'la boutique et les pièces lisent la MÊME table PRIX_PROPRE (src/data/pieces.js)');
verifier(JSON.stringify(R.prix) === JSON.stringify({ critique: 1.5 /* 28/12 : critique partout */, pouce: 0.39 /* 28/12 soir : Coup de pouce comme l'Élan */, precision: 2.1 /* 30/12 : docs/GRAND-TABLEAU-30-12.md */, amplification: 3, puissance: 1.5, feu: 2.6 /* 28/12 */, laser: 3, poids: 1.5, lames: 4 /* 31/12 : docs/LAMES-31-12.md */, elan: 0.7, blocage: 2.5, inertie: 3.4 /* 31/12 : docs/STATS-31-12.md */, nid: 2 /* 31/12 soir (Louis) ; 2 dans les pièces : malus divisés par deux (Louis, 29/12) */, endurance: 0.5, deploie: 1.6 /* 31/12 */ }), `prix propres actuels : ${JSON.stringify(R.prix)}`);
bilan(R, Object.fromEntries([...new Set([...Object.keys(R.prix), ...Object.keys(R.facteurs)])].map(s => [s, (R.prix[s] || 1) * (R.facteurs[s] || 1)])), 'vrai prix (× poids au contact des stats d\'attaque, 30/12)');
const multi = Object.entries(R.pieces).filter(([, p]) => p.multi).map(([id]) => id);
console.log(`     exceptions voulues (Multi-lancer, effet fixe) : ${multi.join(', ')}`);

// 2) un autre prix : tout se rééquilibre seul
const PRIX2 = { precision: 2, amplification: 2, souffle: 1.5, poids: 4, critique: 0.5 };
const R2 = releve({ PRIX_TEST: JSON.stringify(PRIX2), NODE_OPTIONS: '--import data:text/javascript,globalThis.__ECARTS_AVANT_30_12=true' }); // 30/12 : la table du texte est complétée par REGLAGE_30_12.prix
verifier(JSON.stringify(R2.prix) === JSON.stringify(PRIX2) && R2.meme, 'prix changés dans le texte de pieces.js : la boutique suit');
bilan(R2, PRIX2, 'prix changés (souffle 1,5, poids 4, critique 0,5)');
const bouge = Object.keys(R.pieces).filter(id => JSON.stringify(R.pieces[id].niv[0]) !== JSON.stringify(R2.pieces[id].niv[0])).length;
verifier(bouge > 0, `${bouge} pièces ont changé de points avec les nouveaux prix`);

// 3) l'interrupteur : anciennes valeurs exactes
const R0 = releve({ NODE_OPTIONS: '--import data:text/javascript,globalThis.__PIECES_SANS_PRIX_27_12=globalThis.__PIECES_PLANCHER_AVANT_29_12=globalThis.__EQUILIBRAGE_AVANT_28_12=globalThis.__PIECES_FORCE_AVANT_28_12=globalThis.__POUCE_AVANT_ELAN_28_12=true' }); // 28/12 : avec l'ancien réglage (les trois pièces de Feu ont changé de malus ; budget 2 → 1,6 ; Coup de pouce d'avant)
const REF = JSON.parse(readFileSync(ICI + 'donnees/pieces-avant-prix-27-12.json', 'utf8'));
const diff = Object.keys(REF).filter(id => Object.entries(REF[id]).some(([s, v]) => Math.abs((R0.pieces[id]?.niv[0][s] ?? NaN) - v) > 1e-9 * Math.max(1, Math.abs(v))) || Object.keys(R0.pieces[id].niv[0]).length !== Object.keys(REF[id]).length);
const NEUVES_28_12 = Object.keys(R0.pieces).filter(id => !REF[id]).length; // 28/12 : les 24 nouvelles pièces n'ont pas de valeurs « d'avant »
verifier(!diff.length && Object.keys(REF).length + NEUVES_28_12 === Object.keys(R0.pieces).length && NEUVES_28_12 === 24, `__PIECES_SANS_PRIX_27_12 : les ${Object.keys(REF).length} pièces retrouvent leurs points du 27/12 avant le changement${diff.length ? ' — différentes : ' + diff.slice(0, 5).join(', ') : ''}`);
bilan(R0, {}, 'interrupteur (ancienne règle : 1 point = 1 point)');
const nonJustes = Object.keys(REF).filter(id => { if (R.pieces[id].multi) return false; const { g, p } = valeur(REF[id], { precision: 2, amplification: 2, souffle: 3 }); return Math.abs(g - p) > 0.005; });
console.log(`     avant le changement, ${nonJustes.length} pièces n'étaient pas justes au vrai prix (docs/PIECES-PRIX-27-12.md)`);

console.log(ko ? `\n${ko} échec(s)` : `\nTous les essais passent (${ok}).`);
process.exit(ko ? 1 : 0);
