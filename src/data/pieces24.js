// 28/12 : fiches de DESSIN des 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md). Le jeu ne les liste nulle part : ni boîtes, ni marché noir, ni collection, et leurs
// modèles ne se téléchargent pas. Pour en poser une : l'ajouter à PIECES (src/data/pieces.js, avec ses points) en reprenant id, forme et couleur d'ici ; son modèle se charge alors tout seul.
const F = (slot, nom, titre, rarete, couleur, forme = nom) => ({ id: slot + '-' + nom, slot, nom: titre, rarete, forme, couleur });
export const FICHES_24 = [
  F('base', 'tambour', 'Base tambour', 'commune', 0xb3242b),
  F('base', 'contrecoup', 'Base à contrecoup', 'rare', 0xd9981c),
  F('base', 'mercure', 'Base à mercure', 'epique', 0x24465f),
  F('base', 'bouee', 'Base bouée', 'rare', 0x2a3550),
  F('base', 'turbine', 'Base turbine', 'legendaire', 0x2ba3ad),
  F('couronne', 'cloche', 'Couronne cloche', 'rare', 0xb8742c),
  F('couronne', 'percuteurs', 'Couronne à percuteurs', 'legendaire', 0x4a5a9c),
  F('couronne', 'emaillee', 'Couronne émaillée', 'commune', 0x1746b5),
  F('couronne', 'cerclee', 'Couronne cerclée', 'commune', 0xc4ced8),
  F('couronne', 'rateau', 'Couronne râteau', 'rare', 0x4f8a3c),
  F('pointe', 'givre', 'Pointe de givre', 'rare', 0xa9dcf7),
  F('pointe', 'champignon', 'Pointe champignon', 'commune', 0xb9c0c8),
  F('pointe', 'brosse', 'Pointe brosse', 'rare', 0xb4702e),
  F('pointe', 'tungstene', 'Pointe en tungstène', 'epique', 0x5a5470),
  F('ame', 'diapason', 'Âme diapason', 'epique', 0x5b9be6),
  F('ame', 'barillet', 'Âme barillet', 'epique', 0xcf9a3a),
  F('ame', 'filet', 'Âme filet', 'rare', 0x2f9a78),
  F('ame', 'soufflet', 'Âme soufflet', 'epique', 0xc0703a),
  F('ame', 'echappement', 'Âme à échappement', 'legendaire', 0x35508f),
  F('engrenage', 'helicoidal', 'Engrenage hélicoïdal', 'rare', 0x4fa3a0),
  F('engrenage', 'planetaire', 'Engrenage planétaire', 'epique', 0x7a6fd0),
  F('engrenage', 'bois', 'Engrenage en bois', 'commune', 0xc08a4a),
  F('ressort', 'lamelles', 'Ressort à lamelles', 'rare', 0x3f6fae),
  F('ressort', 'air', 'Ressort à air', 'epique', 0x35b6c9),
];
export const MODELES_24 = FICHES_24.filter(p => p.slot !== 'engrenage' && p.slot !== 'ressort').map(p => p.id); // modèles Blender (outils/blender/pieces9.py)
