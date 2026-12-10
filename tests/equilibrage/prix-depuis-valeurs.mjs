// Prix des améliorations d'après la VALEUR mesurée de chaque stat (8/12, Louis : « on ne change pas les calculs, on change
// uniquement le coût des améliorations, en valeur les unes par rapport aux autres : 1 g vaut 1 point, 10 % de dégâts vaut
// 1 point… »). Pour chaque stat : valeur d'un paquet acheté (C × G(niveaux du paquet), C = courbes.json mesuré en vraie physique
// avec des bots stratèges) ÷ son prix actuel (1er paquet). On multiplie le prix par un coefficient pour que TOUTES les stats
// aient le même rapport valeur / prix (moyenne géométrique des coefficients = 1 : le niveau général des prix ne bouge pas).
// Garde-fous : coefficient entre 0,6 et 2 (correction en puissance EXPO = 0,6) ; la forme de chaque courbe de prix (n²…) est gardée.
// Usage : node tests/equilibrage/prix-depuis-valeurs.mjs courbes.json [--ecrire]   (--ecrire : met PRIX_VALEUR dans boutique.js)
import fs from 'fs';
const C = JSON.parse(fs.readFileSync(process.argv[2]));
const B = await import('../../src/data/boutique.js');
const G = L => 4 * Math.log(1 + Math.abs(L) / 4);
// EXPO < 1 : correction partielle (bruit de mesure ±0,25 place par point, et les prix actuels portent déjà des passes d'équilibrage)
const PLANCHER = 0.05, KMIN = 0.6, KMAX = +(process.argv.find(a => a.startsWith("--kmax="))?.slice(7) ?? 2), EXPO = +(process.argv.find(a => a.startsWith("--expo="))?.slice(7) ?? 0.6);
const lignes = [];
for (const a of B.STAT_ACHATS) {
  if (a.id === 'multi' || !C[a.id]) continue; // Multi-lancer : prix exponentiel à part, pas dans la grille
  const base = a.base || a.prix;
  const pq = B.paquet({ ...a, prix: base }, 0); // 1er paquet, commun, au prix de BASE (sans l'ancien coefficient)
  const v = Math.max(PLANCHER, C[a.id].C) * G(pq.niveaux);
  lignes.push({ id: a.id, prix: pq.prix, niveaux: pq.niveaux, valeur: v, ratio: v / pq.prix });
}
const gm = Math.exp(lignes.reduce((t, l) => t + Math.log(l.ratio), 0) / lignes.length);
for (const l of lignes) l.k = Math.round(20 * Math.min(KMAX, Math.max(KMIN, (l.ratio / gm) ** EXPO))) / 20;
console.log('stat         1er paquet  niveaux  valeur(places)  coef prix  → nouveau 1er paquet');
for (const l of lignes.sort((a, b) => b.k - a.k))
  console.log(`${l.id.padEnd(12)} ${String(l.prix).padStart(6)} 💰  ${String(l.niveaux).padStart(6)}  ${l.valeur.toFixed(3).padStart(10)}      ×${l.k.toFixed(2)}     ${Math.round(l.prix * l.k)} 💰`);
if (process.argv.includes('--ecrire')) {
  const f = new URL('../../src/data/boutique.js', import.meta.url), src = fs.readFileSync(f, 'utf8');
  const txt = '{ ' + lignes.sort((a, b) => a.id.localeCompare(b.id)).map(l => `${l.id}: ${l.k}`).join(', ') + ' }';
  if (!/^export const PRIX_VALEUR = [^;]*;/m.test(src)) throw new Error('PRIX_VALEUR introuvable dans boutique.js');
  fs.writeFileSync(f, src.replace(/^export const PRIX_VALEUR = [^;]*;/m, `export const PRIX_VALEUR = ${txt};`));
  console.log('PRIX_VALEUR écrit :', txt);
}
