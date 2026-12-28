// 28/12 : fiches de DESSIN des 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md). Le jeu ne les liste nulle part : ni boîtes, ni marché noir, ni collection, et leurs
// modèles ne se téléchargent pas. Pour en poser une : l'ajouter à PIECES (src/data/pieces.js, avec ses points) en reprenant id, forme et couleur d'ici ; son modèle se charge alors tout seul.
const F = (slot, nom, titre, rarete, couleur, forme = nom) => ({ id: slot + '-' + nom, slot, nom: titre, rarete, forme, couleur });
export const FICHES_24 = [
  F('base', 'tambour', 'Base tambour', 'commune', 0xb3242b),
  F('base', 'contrecoup', 'Base à contrecoup', 'rare', 0xd9981c),
  F('base', 'mercure', 'Base à mercure', 'epique', 0x24465f),
  F('base', 'bouee', 'Base bouée', 'rare', 0x2a3550),
  F('base', 'turbine', 'Base turbine', 'legendaire', 0x2ba3ad),
];
export const MODELES_24 = FICHES_24.filter(p => p.slot !== 'engrenage' && p.slot !== 'ressort').map(p => p.id); // modèles Blender (outils/blender/pieces9.py)
