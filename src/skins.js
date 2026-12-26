// Skins MYTHIQUES : 8 familles × 56 pièces, purement visuels (aucune stat). Ils changent la matière, jamais la silhouette :
// une couronne à lames garde ses lames, une pointe reste une pointe (lisibilité et règle 5).
// 8 familles (idées de l'agent créatif, docs/IDEES-SKINS-BUREAUX.md) : un matériau partagé par famille et par teinte,
// textures dessinées une seule fois → léger sur téléphone.
import * as THREE from 'three';
import { sansVernis } from './compat.js';

export const FAMILLES = {
  G: { nom: 'Galaxie', icone: '🌌' }, L: { nom: 'Lave', icone: '🌋' }, N: { nom: 'Néon', icone: '💡' }, C: { nom: 'Cristal', icone: '💎' },
  H: { nom: 'Holographique', icone: '🌈' }, O: { nom: 'Or massif', icone: '👑' }, B: { nom: 'Bois sculpté', icone: '🪵' }, X: { nom: 'Glitch', icone: '👾' },
};
// pièce → [nom du skin, famille]
const T = {
  'base-standard': ['Galette Cosmique', 'G'], 'base-plomb': ['Plomb d\'Alchimiste', 'O'], 'base-alu': ['Dentelle Givrée', 'C'], 'base-gyro': ['Gyro Hypnotik', 'H'],
  'base-noyau': ['Cœur de Comète', 'L'], 'base-plume': ['Plume de Phénix', 'L'], 'base-tirelire': ['Tirelire Jackpot', 'O'], 'base-aimantee': ['Pôle Nord Disco', 'N'],
  'base-ressorts': ['Matelas Quantique', 'X'], 'base-tresor': ['Coffre du Dragon', 'O'],
  'couronne-standard': ['Couronne Saturne', 'G'], 'couronne-large': ['Large d\'Andromède', 'G'], 'couronne-dents': ['Dents de Volcan', 'L'], 'couronne-bouclier': ['Aegis Prismatique', 'H'],
  'couronne-lames': ['Lames de Rasoir Néon', 'N'], 'couronne-inertie': ['Anneau Trou Noir', 'G'], 'couronne-epines': ['Ronces Sylvestres', 'B'], 'couronne-crocs': ['Crocs de Givre', 'C'],
  'couronne-chaine': ['Chaîne Cyber', 'N'], 'couronne-prisme': ['Prisme Quantique', 'H'], 'ame-tesla': ['Tempête Néon', 'N'], 'ame-filiere': ['Soie de Givre', 'C'], 'couronne-or': ['Couronne du Roi Radin', 'O'],
  'pointe-standard': ['Épine Stellaire', 'G'], 'pointe-ventouse': ['Ventouse Slime', 'N'], 'pointe-clou': ['Clou de Cercueil', 'X'], 'pointe-foreuse': ['Foreuse Magma', 'L'],
  'pointe-diamant': ['Diamant Éternel', 'C'], 'pointe-bille': ['Bille Planète', 'G'], 'pointe-patin': ['Patin Banquise', 'C'], 'pointe-caoutchouc': ['Gomme Arc-en-ciel', 'H'], 'pointe-crayon': ['Crayon Sculpté', 'B'],
  'ame-vide': ['Vide Intersidéral', 'G'], 'ame-oeil': ['Œil du Cyclope', 'N'], 'ame-aimant': ['Aimant Galactik', 'H'], 'ame-ressort': ['Ressort Hologramme', 'H'],
  'ame-flamme': ['Flamme Éternelle', 'L'], 'ame-sangsue': ['Sangsue Cristal', 'C'], 'ame-cyclone': ['Cyclone Nébuleuse', 'G'], 'ame-fer': ['Fer d\'Or Porte-bonheur', 'O'],
  'ame-carapace': ['Scarabée Doré', 'O'], 'ame-avare': ['Âme du Grippe-Sou', 'O'], 'ame-miel': ['Miel d\'Ambre', 'C'], 'ame-trefle': ['Trèfle Glitché', 'X'], 'ame-meute': ['Meute Fantôme', 'N'],
  'engrenage-standard': ['Rouage Étoilé', 'G'], 'engrenage-fin': ['Fin Cristallin', 'C'], 'engrenage-grand': ['Grand Rouage Solaire', 'O'], 'engrenage-turbo': ['Turbo Néon', 'N'],
  'engrenage-double': ['Double Hélice Holo', 'H'], 'engrenage-rouille': ['Rouille Radioactive', 'X'], 'engrenage-horloger': ['Horloger du Temps', 'B'],
  'ressort-standard': ['Spirale Comète', 'G'], 'ressort-souple': ['Ressort Gelée', 'H'], 'ressort-renforce': ['Ressort Forgé', 'L'], 'ressort-catapulte': ['Catapulte Pharaon', 'O'],
  'ressort-detente': ['Détente Foudre', 'N'], 'ressort-matelas': ['Matelas Royal', 'B'], 'ressort-titane': ['Titane Prisme', 'H'],
  // 17/12 soir (Louis : « plein de pièces n'ont pas de skin ») : les 36 pièces ajoutées depuis reçoivent leur skin signature (et donc les 8 familles)
  'couronne-broyeuse': ['Broyeuse Magmatique', 'L'], 'base-lestee': ['Lest de Neutronium', 'G'], 'pointe-friction': ['Friction Plasma', 'N'], 'ame-epouvantail': ['Épouvantail de Paille', 'B'],
  'ame-dragon': ['Dragon de Braise', 'L'], 'couronne-galet': ['Galet de Rivière Glacée', 'C'], 'couronne-roulement': ['Roulement Chromé Holo', 'H'], 'base-ecailles': ['Écailles de Wyverne', 'L'],
  'ame-coeur': ['Cœur de Rubis', 'C'], 'couronne-amulettes': ['Amulettes du Pharaon', 'O'], 'ame-pepite': ['Pépite du Chercheur d\'Or', 'O'], 'couronne-rempart': ['Rempart de Chêne', 'B'],
  'pointe-pivot': ['Pivot Pixel', 'X'], 'couronne-cerceau': ['Cerceau des Anneaux', 'G'], 'pointe-rubis': ['Rubis Arc-en-ciel', 'H'], 'ame-enclume': ['Enclume du Forgeron', 'L'],
  'ame-araignee': ['Araignée Néon', 'N'], 'base-coeur': ['Cœur de Réserve Doré', 'O'], 'base-braise': ['Braises Éternelles', 'L'], 'base-cotte': ['Cotte de Mailles Glitch', 'X'],
  'base-pendule': ['Pendule Hypnotique', 'H'], 'base-coffre': ['Coffre du Banquier', 'O'], 'couronne-bobinee': ['Bobine Tesla', 'N'], 'couronne-ailettes': ['Ailettes Comète', 'G'],
  'couronne-tisseuse': ['Toile d\'Étoiles', 'G'], 'pointe-silex': ['Silex Préhistorique', 'B'], 'pointe-ressort': ['Ressort Bug', 'X'], 'pointe-cristal': ['Cristal de Glace', 'C'],
  'pointe-bille-folle': ['Bille Folle Disco', 'N'], 'ame-ecureuil': ['Gland Sculpté', 'B'], 'ame-phenix': ['Phénix Renaissant', 'L'], 'ame-boussole': ['Boussole Stellaire', 'G'],
  'ame-ruche': ['Ruche de Miel d\'Ambre', 'O'], 'ressort-spirale': ['Spirale Glitchée', 'X'], 'couronne-tirelire': ['Tirelire Holo', 'H'], 'pointe-piece': ['Pièce du Trésor', 'O'],
  // 26/12 : les 8 pièces de docs/IDEES-PIECES.md
  'base-soucoupe': ['Soucoupe Volante', 'G'], 'base-compte-tours': ['Compteur Fou', 'X'], 'couronne-masselottes': ['Masselottes du Banquier', 'O'], 'pointe-helice': ['Hélice de Glace', 'C'],
  'pointe-retournable': ['Culbuto Sculpté', 'B'], 'engrenage-briquet': ['Briquet Infernal', 'L'], 'engrenage-conique': ['Cônes Prismatiques', 'H'], 'ressort-dynamo': ['Dynamo Néon', 'N'],
};
export const SKINS = Object.fromEntries(Object.entries(T).map(([id, [nom, famille]]) => [id, { id, nom, famille }]));
// Chaque pièce peut porter un skin de CHACUNE des 8 familles (29/11, Louis) : le nom « signature » ci-dessus est celui de sa
// famille d'origine ; les autres s'appellent « Famille » tout court. Un skin ne se gagne qu'avec une pièce au niveau 5 (doublon).
export const NB_SKINS = Object.keys(SKINS).length * Object.keys(FAMILLES).length;
export const nomSkin = (id, f) => f === SKINS[id]?.famille ? SKINS[id].nom : `${FAMILLES[f]?.nom || ''}`;
// Famille du skin porté par la pièce `id`. skins = { idPièce: famille } (format actuel), ou ancien format (tableau / Set d'ids)
export function familleSkin(skins, id) {
  if (!id || !SKINS[id] || !skins) return null;
  if (skins instanceof Map) return skins.get(id) || null;
  if (Array.isArray(skins)) return skins.includes(id) ? SKINS[id].famille : null;
  if (skins instanceof Set) return skins.has(id) ? SKINS[id].famille : null;
  return FAMILLES[skins[id]] ? skins[id] : null;
}

// ---------------------------------------------------------------- Textures (dessinées une fois)
const al = (() => { let s = 3; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
function toile(dessin, n = 256) {
  const c = document.createElement('canvas'); c.width = c.height = n; dessin(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const TEX = {};
const tex = {
  galaxie: () => toile((g, n) => { const d = g.createLinearGradient(0, 0, n, n); d.addColorStop(0, '#120a3a'); d.addColorStop(0.5, '#3b1470'); d.addColorStop(1, '#0a2a5a'); g.fillStyle = d; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 6; i++) { const r = g.createRadialGradient(al() * n, al() * n, 0, al() * n, al() * n, 60); r.addColorStop(0, 'rgba(255,90,214,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); }
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + al() * 0.6})`; g.fillRect(al() * n, al() * n, al() < 0.1 ? 2 : 1, al() < 0.1 ? 2 : 1); } }),
  lave: () => toile((g, n) => { g.fillStyle = '#1b1210'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgb(255,${90 + al() * 120},20)`; g.lineWidth = 1 + al() * 3; g.beginPath(); let x = al() * n, y = al() * n; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (al() - 0.5) * 60; y += (al() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }),
  glitch: () => toile((g, n) => { for (let y = 0; y < n; y += 8) for (let x = 0; x < n; x += 8) { const c = al(); g.fillStyle = c < 0.33 ? '#ff2bd6' : c < 0.66 ? '#22f0ff' : c < 0.9 ? '#141414' : '#f5ff3b'; g.fillRect(x, y, 8, 8); }
    for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, al() * n, n, 2); } }),
  boisSculpte: () => toile((g, n) => { g.fillStyle = '#7a4a24'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${40 + al() * 40},${20 + al() * 20},10,.5)`; g.lineWidth = 1 + al() * 2; g.beginPath(); const y = al() * n; g.moveTo(0, y); g.bezierCurveTo(n * 0.3, y + (al() - 0.5) * 30, n * 0.7, y + (al() - 0.5) * 30, n, y); g.stroke(); }
    for (let i = 0; i < 10; i++) { g.strokeStyle = 'rgba(255,220,150,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(al() * n, al() * n, 8 + al() * 14, 0, Math.PI * 1.3); g.stroke(); } }),
};
const texture = nom => (TEX[nom] ||= tex[nom]());

// ---------------------------------------------------------------- Matériaux (un par famille et par teinte)
const MATS = {};
function materiau(famille, couleur, id = '') {
  const teinte = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7) / 360; // teinte stable par pièce (néon)
  const cle = famille + couleur + (famille === 'N' ? id : '');
  if (MATS[cle]) return MATS[cle];
  const c = new THREE.Color(couleur);
  let m;
  switch (famille) {
    case 'G': m = new THREE.MeshPhysicalMaterial({ map: texture('galaxie'), emissiveMap: texture('galaxie'), emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.2, clearcoat: 1 }); break;
    case 'L': m = new THREE.MeshStandardMaterial({ map: texture('lave'), emissiveMap: texture('lave'), emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.8 }); m.userData.pulse = true; break;
    case 'N': m = new THREE.MeshStandardMaterial({ color: 0x1a1a22, emissive: new THREE.Color().setHSL(teinte, 1, 0.5), emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.4 }); break; // néon : teinte vive propre à la pièce
    case 'C': m = new THREE.MeshPhysicalMaterial({ color: 0xbff4ff, roughness: 0.04, metalness: 0.1, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, flatShading: true, emissive: 0x3aa8d8, emissiveIntensity: 0.45 }); break;
    case 'H': m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.55, iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessRange: [100, 900], clearcoat: 1, emissive: 0x402a60, emissiveIntensity: 0.4 }); break;
    case 'O': m = new THREE.MeshPhysicalMaterial({ color: 0xffc531, roughness: 0.28, metalness: 0.85, clearcoat: 1, emissive: 0x8a5a00, emissiveIntensity: 0.55 }); break;
    case 'B': m = new THREE.MeshPhysicalMaterial({ map: texture('boisSculpte'), bumpMap: texture('boisSculpte'), bumpScale: 0.002, roughness: 0.45, clearcoat: 0.8 }); break;
    case 'X': m = new THREE.MeshStandardMaterial({ map: texture('glitch'), emissiveMap: texture('glitch'), emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.5 }); m.userData.glitch = true; break;
  }
  return (MATS[cle] = sansVernis(m)); // mode sûr (compat.js)
}

// Applique le skin de la pièce `id` à son groupe 3D : seules les matières propres à la pièce changent (corps, lueurs),
// pas les vis ni les pierres (matériaux partagés) → la pièce reste reconnaissable
export function habillerSkin(groupe, id, couleur = 0xffffff, famille = SKINS[id]?.famille) {
  if (!SKINS[id] || !groupe || !FAMILLES[famille]) return;
  const m = materiau(famille, couleur, id);
  groupe.traverse(o => {
    if (!o.isMesh || o.userData.matPartage || o.userData.skin) return;
    o.material?.dispose?.();
    o.material = m; o.userData.matPartage = true; o.userData.skin = true; // matériau partagé : ne pas le détruire avec la toupie
  });
}

// Animation des familles vivantes : la lave palpite, le glitch saute, la galaxie dérive
export function majSkins(t) {
  if (TEX.galaxie) TEX.galaxie.offset.x = (t * 0.02) % 1;
  for (const m of Object.values(MATS)) {
    if (m.userData.pulse) m.emissiveIntensity = 0.8 + 0.4 * Math.sin(t * 3);
  }
  if (TEX.glitch) { const pas = Math.floor(t * 4); TEX.glitch.offset.set(((pas * 37) % 10) / 10, ((pas * 13) % 10) / 10); }
}

// ---------------------------------------------------------------- Traînées, gerbes et effet de set (aucune stat)
// Couleurs de chaque famille (traînée, gerbe d'impact, aura) ; forme des particules : « carre » pour le glitch
export const EFFETS = {
  G: { couleurs: [0xffffff, 0xb388ff, 0x6ec6ff], forme: 'etoile', monte: 0.05 },
  L: { couleurs: [0xff6a1a, 0xffb020, 0xff3d00], forme: 'braise', monte: 0.18 },
  N: { couleurs: [0x22f0ff, 0xff2bd6, 0x7cff4f], forme: 'point', monte: 0 },
  C: { couleurs: [0xbff4ff, 0xffffff, 0x8fd8ff], forme: 'etoile', monte: 0.03 },
  H: { couleurs: [0xff5ad6, 0x5ae0ff, 0xfff35a, 0x7cff8a], forme: 'point', monte: 0.02 },
  O: { couleurs: [0xffd700, 0xffc531, 0xfff1a8], forme: 'etoile', monte: 0.06 },
  B: { couleurs: [0xb07a45, 0x8a5a2b, 0xe0b07a], forme: 'braise', monte: -0.05 },
  X: { couleurs: [0xff2bd6, 0x22f0ff, 0xf5ff3b], forme: 'carre', monte: 0 },
};
const ORDRE_TRAINEE = ['couronne', 'base', 'pointe', 'ame']; // la couronne (ce qui frappe) donne sa couleur en priorité
// Famille de la traînée d'une toupie (ou null si elle ne porte aucun skin)
// (chaque effet connaît sa famille : sons)
for (const [f, e] of Object.entries(EFFETS)) e.famille = f;
export function familleTrainee(equipe, skins) {
  for (const slot of ORDRE_TRAINEE) { const f = familleSkin(skins, equipe[slot]); if (f) return f; }
  return null;
}
// Set complet : les 4 pièces de la toupie portent un skin de la MÊME famille → aura et effet de victoire
export function familleSet(equipe, skins) {
  const f = ORDRE_TRAINEE.map(slot => familleSkin(skins, equipe[slot]));
  return f[0] && f.every(x => x === f[0]) ? f[0] : null;
}
