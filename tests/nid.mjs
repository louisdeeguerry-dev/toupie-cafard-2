// 29/12 (Louis) : Nid deux fois plus cher, malus de Nid deux fois moins nombreux pour les MÊMES bonus, jamais moins de 5 gobelins ; vraies parties inchangées.
// Lancer : node tests/nid.mjs (sans navigateur ; three par le même chargeur que les autres tests node)
import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ICI = fileURLToPath(new URL('.', import.meta.url));
if (process.argv[2]) {
  Object.assign(globalThis, JSON.parse(process.argv[2]));
  const I = f => import(pathToFileURL(ICI + '../src/' + f).href);
  const P = await I('data/pieces.js'), B = await I('data/boutique.js'), C = await I('config.js');
  const r = { mini: C.GOBELINS_MINI, prix: [], pieces: {} }; let n = 0;
  for (let i = 0; i < 4; i++) { const q = B.paquet(B.AMELIO.nid, n, 'rare'); r.prix.push(q.prix); n += q.achats; }
  for (const p of P.PIECES) r.pieces[p.id] = [1, 2, 3, 4, 5].map(k => P.niveauxPiece(p, k));
  console.log(JSON.stringify(r)); process.exit(0);
}
const lire = g => JSON.parse(spawnSync(process.execPath, [fileURLToPath(import.meta.url), JSON.stringify(g)], { encoding: 'utf8', env: process.env, maxBuffer: 1e8 }).stdout);
let ko = 0; const v = (c, t) => { c || ko++; console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${t}`); };
const vrai = { __COUPS_AVANT_29_12: true, __DEGATS_ACHAT_AVANT_29_12: true, __PIECES_FORCE_AVANT_29_12: true };
const A30 = { __ECARTS_AVANT_30_12: true } /* 30/12 : la boutique revend le Nid à son ancien prix, les pièces gardent le malus divisé par deux (vérifié plus bas) */, n = lire(A30), a = lire({ ...A30, __NID_AVANT_29_12: true }), m = lire({}), j = lire(vrai), ja = lire({ ...vrai, __NID_AVANT_29_12: true });
v(n.mini === 5 && a.mini === 1, 'au moins 5 gobelins (avant : 1)');
v(n.prix.every((x, i) => Math.abs(x - 2 * a.prix[i]) <= 1), `prix du Nid doublé : ${a.prix} → ${n.prix}`);
let malus = 0, autres = 0;
for (const id in n.pieces) n.pieces[id].forEach((x, k) => {
  const y = a.pieces[id][k];
  if (y.nid < 0) { malus++; const memes = Object.keys(y).every(s => s === 'nid' || Math.abs(x[s] - y[s]) < 1e-9);
    if (!memes || x.nid < -5 || Math.abs(x.nid - y.nid / 2) > 0.25 + 1e-9) v(false, `${id} niveau ${k + 1} : ${JSON.stringify(y)} → ${JSON.stringify(x)}`); }
  else if (!y.nid) { if (JSON.stringify(x) !== JSON.stringify(y)) v(false, `${id} a changé`); else autres++; }
});
v(malus === 10, `malus de Nid divisé par deux, mêmes bonus (${malus} pièces × niveaux) ; ${autres} autres inchangées`);
v(m.mini === 5 && Object.values(m.pieces).every(p => p.every(x => !(x.nid < -5))), '30/12 : aucune pièce ne retire plus de gobelins que le minimum de 5 ne le permet');
v(JSON.stringify(j) === JSON.stringify(ja), 'vraies parties (réglage absent) : rien ne change');
console.log(ko ? `${ko} échec(s)` : 'TOUT EST BON'); process.exit(ko ? 1 : 0);
