// Le tirage des boîtes, copié MOT POUR MOT de demarrerOuverture() (src/ouverture3d.js) : mêmes chances, même garantie, mêmes gains.
// À l'intégration, le Développeur peut le SORTIR de ouverture3d.js pour n'en garder qu'un seul exemplaire (contrôle : outils/controle-tirage.mjs).
import { marquerNouveau } from './save.js';
import * as origines from './origines.js'; // 27/12 : journal de progression (origine et contenu de chaque boîte ouverte)
import { SKINS, FAMILLES } from './skins.js';
import { BUREAUX } from './data/bureaux.js';
import { tirerBoite, GARANTIE_LEGENDAIRE, CHANCE_BUREAU, nivMaxPiece } from './data/pieces.js';

export function tirerLots(save, n) {
  const lots = [];
  for (let i = 0; i < n && save.boites > 0; i++) {
    save.boites--;
    // Bureau mythique : très rare (CHANCE_BUREAU), parmi ceux qu'on n'a pas encore
    const sansBureau = BUREAUX.filter(b => !(save.bureaux ||= ['bois']).includes(b.id));
    if (sansBureau.length && Math.random() < CHANCE_BUREAU) {
      const bureau = sansBureau[Math.floor(Math.random() * sansBureau.length)];
      save.bureaux.push(bureau.id); lots.push({ type: 'bureau', bureau, rarete: 'mythique' }); origines.ouverture(save, lots[lots.length - 1]); continue;
    }
    let lot = tirerBoite(save.terrains, { garantie: save.boitesSansLegendaire >= GARANTIE_LEGENDAIRE - 1 });
    // Skin (Louis, 29/11) : un DOUBLON d'une pièce déjà au niveau 5 (5 exemplaires) devient un skin aléatoire de cette pièce
    if (lot.type === 'piece' && (save.collection[lot.piece.id] || 0) >= nivMaxPiece(lot.piece) && SKINS[lot.piece.id]) {
      const id = lot.piece.id, a = ((save.skins ||= {})[id] ||= []), libres = Object.keys(FAMILLES).filter(f => !a.includes(f));
      if (libres.length) {
        const famille = libres[Math.floor(Math.random() * libres.length)];
        const deja = [...a]; // familles déjà possédées (grisées sur la roue du skin, main.js)
        a.push(famille); (save.skinsChoisis ||= {})[id] ??= famille; // porté tout de suite s'il n'en portait aucun
        save.boitesSansLegendaire = lot.rarete === 'legendaire' ? 0 : save.boitesSansLegendaire + 1;
        lots.push({ type: 'skin', piece: lot.piece, famille, deja, rarete: 'mythique' }); origines.ouverture(save, lots[lots.length - 1]); continue;
      }
    }
    save.boitesSansLegendaire = lot.rarete === 'legendaire' ? 0 : save.boitesSansLegendaire + 1;
    if (lot.type === 'piece') { lot.neuve = !save.collection[lot.piece.id]; save.collection[lot.piece.id] = (save.collection[lot.piece.id] || 0) + 1; lot.exemplaires = save.collection[lot.piece.id]; marquerNouveau(save, lot.piece.id); }
    if (lot.type === 'terrain') save.terrains.push(lot.terrain.id);
    if (lot.type === 'coffre') save.ecrous += lot.coffre.ecrous;
    lots.push(lot);
    origines.ouverture(save, lot); if (lot.type === 'coffre') origines.gainEcrous(save, 'coffre', lot.coffre.ecrous);
  }
  return lots;
}
