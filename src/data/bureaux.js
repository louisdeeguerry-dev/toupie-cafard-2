// Thèmes de bureau (purement visuels, aucune stat) : le décor autour de l'arène pendant les parties.
// En duel, on joue chez l'hôte (tiré au hasard, comme dans TFT) : on voit SON bureau. L'arène (terrain) reste celle
// décidée par la priorité de terrain. Tout est procédural (textures dessinées, formes simples) : rien de lourd à charger,
// et seul l'identifiant du thème circule en ligne.
// Règle de lisibilité (agent critique, 28/11) : le plateau reste uni et contrasté, les cafards sombres restent visibles.
export const BUREAUX = [
  { id: 'bois', nom: 'Bureau en bois', icone: '🪵', desc: 'Le bureau d\'origine : tasse, pot à crayons, cahier.' },
  { id: 'cuisine', nom: 'Plan de travail', icone: '🍳', desc: 'Marbre blanc, poêle et planche à découper : les gobelins sortent de l\'évier.' },
  { id: 'atelier', nom: 'Établi', icone: '🔧', desc: 'Tôle d\'acier rayée, étau et boulons.' },
  { id: 'espace', nom: 'Station spatiale', icone: '🚀', desc: 'Plateau de vaisseau au milieu des étoiles, astéroïdes et planète à anneaux.', delire: true },
  { id: 'marin', nom: 'Fond marin', icone: '🐙', desc: 'Sable, coquillages, ancre et bulles : le duel se joue sous la mer.', delire: true },
  { id: 'gateau', nom: 'Gâteau géant', icone: '🎂', desc: 'Glaçage rose, bougies et cerises géantes.', delire: true },
  { id: 'volcan', nom: 'Volcan', icone: '🌋', desc: 'Basalte, roches fumantes et ciel de lave.', delire: true },
];
export const BUREAU = Object.fromEntries(BUREAUX.map(b => [b.id, b]));
