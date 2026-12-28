// 26/12 (Louis) : chances RÉELLES d'une boîte mystère, calculées à partir des constantes du tirage (tirerBoite, src/data/pieces.js,
// et ouvrirBoites, src/ouverture3d.js) : rien n'est recopié à la main, un changement de chance se répercute ici tout seul.
// Ordre du tirage : 1. bureau mythique (s'il en reste à gagner) ; 2. pièce mythique ; 3. rareté (RARETES) ;
// 4. lot légendaire : terrain (PART_TERRAINS, s'il en reste) ou, à parts égales, une pièce légendaire ou le coffre d'écrous.
import { RARETES, PIECES, DEPART, CHANCE_BUREAU, CHANCE_PIECE_MYTHIQUE, PART_TERRAINS, GARANTIE_LEGENDAIRE, COFFRE } from './data/pieces.js';
import { TERRAINS } from './data/terrains.js';
import { BUREAUX } from './data/bureaux.js';
import { langue } from './i18n.js';

export function chancesBoite(save = {}) {
  const bureauxRestants = BUREAUX.filter(b => !(save.bureaux || ['bois']).includes(b.id)).length;
  const terrainsRestants = TERRAINS.filter(t => t.rarete && !(save.terrains || []).includes(t.id)).length;
  const depart = new Set(Object.values(DEPART));
  const nb = r => PIECES.filter(p => p.rarete === r && !p.horsTirage && !depart.has(p.id)).length;
  const pBureau = bureauxRestants ? CHANCE_BUREAU : 0;
  const reste = 1 - pBureau;
  const pMythique = nb('mythique') ? reste * CHANCE_PIECE_MYTHIQUE : 0;
  const resteR = reste - pMythique;
  const total = Object.values(RARETES).reduce((a, r) => a + r.chance, 0);
  const raretes = Object.entries(RARETES).filter(([, r]) => r.chance > 0).map(([id, r]) => ({ id, nom: r.nom, couleur: r.couleur, p: resteR * r.chance / total, pieces: nb(id) }));
  const leg = raretes.find(r => r.id === 'legendaire')?.p || 0;
  const pTerrain = terrainsRestants ? leg * PART_TERRAINS : 0;
  const nLeg = nb('legendaire');
  const pCoffre = (leg - pTerrain) / (nLeg + 1);
  return {
    raretes, pBureau, bureauxRestants, pMythique, piecesMythiques: nb('mythique'),
    pTerrain, terrainsRestants, pPieceLegendaire: pCoffre * nLeg, pCoffre, coffre: COFFRE, garantie: GARANTIE_LEGENDAIRE,
  };
}

const pc = p => (p * 100).toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: p < 0.01 ? 2 : 1 }) + ' %';
// Tableau lisible (français ; l'anglais passe par le dictionnaire, phrase par phrase)
export function htmlChances(save) {
  const c = chancesBoite(save), ligne = (a, b, cl = '') => `<div class="ch-ligne ${cl}"><span>${a}</span><b>${b}</b></div>`;
  return `<div class="ch-titre">🎲 Chances à chaque pièce tirée (le Gros carton en tire 5)</div>`
    + c.raretes.map(r => ligne(`<i style="background:${r.couleur}"></i>${r.nom}`, pc(r.p))).join('')
    + ligne('Dont lot légendaire : terrain de duel', pc(c.pTerrain), 'ch-sous')
    + ligne('Dont lot légendaire : pièce légendaire', pc(c.pPieceLegendaire), 'ch-sous')
    + ligne(`Dont lot légendaire : coffre de ${c.coffre.ecrous} écrous`, pc(c.pCoffre), 'ch-sous')
    + ligne('Pièce mythique', pc(c.pMythique))
    + ligne('Bureau mythique', pc(c.pBureau))
    + `<div class="petit ch-note">✨ Légendaire garanti à la ${c.garantie}e boîte d'affilée sans légendaire.</div>`
    + `<div class="petit ch-note">Une pièce déjà au niveau 5 qui ressort devient un skin pour cette pièce.</div>`
    + `<div class="petit ch-note">Chances calculées pour ta collection actuelle : terrains et bureaux déjà gagnés ne ressortent pas.</div>`;
}
