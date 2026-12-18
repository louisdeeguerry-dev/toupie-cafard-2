// 18/12 (étape 6) : la recherche de l'atelier (clic sur une stat) ne propose que des pièces qui ont cette stat, et n'en oublie aucune.
// Règle choisie : une pièce qui a la stat en MALUS est proposée aussi (après les bonus, comme l'annonce l'atelier) ; une stat à 0 non.
// Lancer : node tests/recherche-atelier.mjs  (code de sortie 1 si une erreur)
import { PIECES, niveauxPiece } from '../src/data/pieces.js';
import { STATS, piecesRecherche, statsRecherche } from '../src/stats.js';

let erreurs = 0;
const ko = m => { erreurs++; console.log('✗ ' + m); };
for (const st of STATS) {
  const trouvees = piecesRecherche(st.nom), ids = new Set(trouvees.map(r => r.p.id));
  const sr = statsRecherche(st.nom);
  if (sr.length !== 1 || sr[0].id !== st.id) ko(`${st.nom} : la recherche vise ${sr.map(s => s.id).join('+')} au lieu de ${st.id}`);
  for (const r of trouvees) if (!niveauxPiece(r.p, 1)[st.id]) ko(`${st.nom} : « ${r.p.nom} » proposée sans cette stat`);
  const attendues = PIECES.filter(p => niveauxPiece(p, 1)[st.id]);
  for (const p of attendues) if (!ids.has(p.id)) ko(`${st.nom} : « ${p.nom} » oubliée (${niveauxPiece(p, 1)[st.id]})`);
  const malus = attendues.filter(p => niveauxPiece(p, 1)[st.id] < 0).length;
  console.log(`${st.nom.padEnd(18)} ${String(trouvees.length).padStart(3)} pièces (${malus} en malus)`);
}
console.log(erreurs ? `\n${erreurs} erreur(s)` : `\nOK : ${STATS.length} filtres de stat, ${PIECES.length} pièces vérifiées`);
process.exit(erreurs ? 1 : 0);
