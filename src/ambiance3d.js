// Ambiance des bureaux (16/12, Louis : « une grosse refonte graphique des éléments de décor, le bureau, les petits objets à côté…
// que les gens se sentent bien sur le jeu »). Petits objets procéduraux posés dans la bande VISIBLE autour de l'arène
// (côtés et haut, jamais sur le rail du lanceur en bas) + particules d'ambiance animées par bureau : poussière dans la lumière,
// vapeur, bulles, braises, fumée, étincelles de sucre, étoiles. Formes provisoires : à remplacer par des modèles Blender (ETAT.md).
import * as THREE from 'three';
import { sfx } from './audio.js';
import { ARENE_R } from './config.js';
import { DecorFusionne, CALQUE_REGROUPE } from './regroupement.js';
import { initDecorTerrains, decorTerrain, decorTerrainPret, groupeTerrain, animerDecorTerrain } from './decorTerrains.js'; // 17/12 : décor Blender des terrains

import { bureau2 } from './bureau2.js'; // 24/12 : nouveau bureau bois, en essai

// 17/12 (Louis : « on voit que toutes les pièces sont au-dessus du bureau et du coup font des ombres bizarres ») : le dessus de la TABLE
// est à y = −0,04 (scene.js : table de 6 cm centrée en −0,07) ; seul le plateau de jeu monte à 0. Tout le décor posé autour se pose
// donc sur la table (avant : posé à 0, il flottait 4 cm au-dessus et son ombre tombait à côté). Ancien placement : __DECOR_FLOTTANT.
export const DESSUS_TABLE = globalThis.__DECOR_FLOTTANT ? 0 : -0.04;
export const BUREAU_BOIS_AVANT = !!globalThis.__BUREAU_BOIS_AVANT;
let sourceModeles = null; // modeleBrut (topMesh.js), donné par scene.js quand les modèles Blender sont chargés

const groupes = {}; let actif = null, scene = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const poser = (g, mesh, x, y, z, ry = 0) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh; };
// Rond doux pour les particules (dessiné une fois)
const rond = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.4, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
// Nuage de particules : n points dans une boîte, chacun avec vitesse et phase ; mouvement décrit par f(p, dt, t)
function nuage(g, n, couleur, taille, boite, { additif = true, opacite = 0.7, maj }) {
  const pos = new Float32Array(n * 3), etat = [];
  const tirer = (i, partout = true) => { const [x0, x1, y0, y1, z0, z1] = boite;
    pos[i * 3] = x0 + Math.random() * (x1 - x0); pos[i * 3 + 1] = partout ? y0 + Math.random() * (y1 - y0) : y0; pos[i * 3 + 2] = z0 + Math.random() * (z1 - z0);
    etat[i] = { v: 0.5 + Math.random(), ph: Math.random() * 7 }; };
  for (let i = 0; i < n; i++) tirer(i);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  // Points RONDS et doux (shader) : la texture ronde d'un PointsMaterial donnait des carrés sur certaines cartes graphiques
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additif ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { couleur: { value: new THREE.Color(couleur) }, opacite: { value: opacite }, taille: { value: taille * 0.9 }, echelle: { value: 400 } },
    vertexShader: 'uniform float taille, echelle; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = taille * echelle / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 couleur; uniform float opacite; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(couleur, opacite * pow(1.0 - d, 1.6)); }' });
  m.userData.points = true;
  const p = new THREE.Points(geo, m); p.frustumCulled = false; g.add(p);
  p.userData.maj = (dt, t) => { for (let i = 0; i < n; i++) { if (maj(pos, i, etat[i], dt, t, boite)) tirer(i, false); } geo.attributes.position.needsUpdate = true; };
  return p;
}
// Mouvements types
const flotte = (pos, i, e, dt, t) => { pos[i * 3] += Math.sin(t * 0.3 + e.ph) * 0.004 * dt; pos[i * 3 + 1] += Math.sin(t * 0.5 + e.ph * 2) * 0.006 * dt; pos[i * 3 + 2] += Math.cos(t * 0.27 + e.ph) * 0.004 * dt; return false; };
const monte = vitesse => (pos, i, e, dt, t, b) => { pos[i * 3 + 1] += vitesse * e.v * dt; pos[i * 3] += Math.sin(t * 2 + e.ph) * 0.02 * dt; return pos[i * 3 + 1] > b[3]; };

const BUREAUX = {
  bois: g => { // bureau d'écolier : pot à crayons, carnet, gomme, post-it, plante qui ondule ; poussière dorée dans la lampe
    const pot = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 20, 1, true), mat(0x3a6b8c, { side: THREE.DoubleSide })), -0.8, 0.065, -0.38);
    const fondPot = poser(g, new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), mat(0x2b4f68)), -0.8, 0.004, -0.38);
    fondPot.rotation.x = -Math.PI / 2;
    if (!BUREAU_BOIS_AVANT) pot.attach(fondPot);
    [0xe74c3c, 0xf1c40f, 0x27ae60, 0x2980b9, 0x8e44ad].forEach((c, i) => { const cr = new THREE.Group();
      cr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.2, 6), mat(c)));
      const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.022, 6), mat(0xf3d6a4)); pointe.position.y = 0.111; cr.add(pointe);
      const mine = new THREE.Mesh(new THREE.ConeGeometry(0.0025, 0.008, 6), mat(c)); mine.position.y = 0.124; cr.add(mine);
      cr.rotation.set((Math.random() - 0.5) * 0.35, 0, (Math.random() - 0.5) * 0.35); poser(g, cr, -0.8 + Math.cos(i * 1.3) * 0.025, 0.12, -0.38 + Math.sin(i * 1.3) * 0.025);
      if (!BUREAU_BOIS_AVANT) pot.attach(cr); });
    const carnet = new THREE.Group(); // carnet : couverture, tranche de pages, élastique
    carnet.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.27), mat(0xc0392b, { roughness: 0.8 })));
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.014, 0.262), mat(0xfaf3e0, { roughness: 0.9 })); pages.position.set(0.006, 0.001, 0); carnet.add(pages);
    const elast = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.021, 0.272), mat(0x1a1a1a)); elast.position.x = 0.07; carnet.add(elast);
    poser(g, carnet, 0.8, 0.009, -0.05, 0.35);
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.035), mat(0xff8fab, { roughness: 0.9 })), 0.8, 0.01, 0.3, 0.6); // gomme
    const bleu = poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.021, 0.036), mat(0x4a90d9, { roughness: 0.9 })), 0.8, 0.0105, 0.3, 0.6); bleu.position.x += 0.04; bleu.position.z -= 0.03;
    [[0xfff176, -0.82, 0.18, 0.2], [0x81d4fa, -0.86, 0.26, -0.3]].forEach(([c, x, z, r], i) => poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.002, 0.09), mat(c, { roughness: 0.95 })), x, 0.001 + i * 0.002, z, r));
    const plante = new THREE.Group(); // plante grasse en pot de terre cuite : ses feuilles ondulent doucement
    plante.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.08, 18), mat(0xc4683a, { roughness: 0.9 })));
    const terre = new THREE.Mesh(new THREE.CircleGeometry(0.056, 18), mat(0x3b2a1e)); terre.rotation.x = -Math.PI / 2; terre.position.y = 0.038; plante.add(terre);
    for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat(i % 2 ? 0x4caf50 : 0x66bb6a, { roughness: 0.6 })); f.scale.set(0.5, 1.6, 0.25);
      const a = (i / 7) * Math.PI * 2; f.position.set(Math.cos(a) * 0.022, 0.08, Math.sin(a) * 0.022); f.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); f.userData.feuille = a; plante.add(f); }
    poser(g, plante, 0.78, 0.04, -0.42);
    placerEnPortrait(pot, 'pot');
    placerEnPortrait(carnet, 'cahier'); placerEnPortrait(plante, 'plante');
    for (const o of g.children) if (!o.userData.portrait) placerEnPortrait(o);
    poussiereBois(g);
  },
  cuisine: g => { // vapeur au-dessus de la poêle, bouilloire, torchon
    nuage(g, 40, 0xffffff, 0.06, [-1.05, -0.85, 0.06, 0.5, -0.6, -0.4], { additif: false, opacite: 0.12, maj: monte(0.08) });
    const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), mat(0xd9d9d9, { metalness: 0.8, roughness: 0.2 })));
    const bec = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.016, 0.09, 10), mat(0xd9d9d9, { metalness: 0.8, roughness: 0.2 })); bec.position.set(0.09, 0.02, 0); bec.rotation.z = -1; b.add(bec);
    const anse = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 20, Math.PI), mat(0x222222)); anse.position.y = 0.07; b.add(anse);
    poser(g, b, 0.8, 0.08, -0.2);
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.22), mat(0xe57373, { roughness: 1 })), -0.8, 0.003, 0.25, -0.3); // torchon
  },
  atelier: g => { // poussière d'atelier, clé plate, mètre ruban
    nuage(g, 50, 0xfff0d0, 0.01, [-0.9, 0.9, 0.05, 0.5, -0.8, 0.3], { opacite: 0.35, maj: flotte });
    const cle = new THREE.Group(); cle.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.025), mat(0xaab2bb, { metalness: 0.9, roughness: 0.3 })));
    const tete = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.009, 6, 12, Math.PI * 1.5), mat(0xaab2bb, { metalness: 0.9, roughness: 0.3 })); tete.rotation.x = Math.PI / 2; tete.position.x = 0.12; cle.add(tete);
    poser(g, cle, -0.8, 0.005, 0.2, 0.8);
    const metre = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20), mat(0xf1c40f, { roughness: 0.5 })), 0.8, 0.02, 0.25); void metre;
  },
  espace: g => { // étoiles qui scintillent tout autour
    nuage(g, 120, 0xcfe0ff, 0.018, [-1.6, 1.6, 0.05, 1.0, -1.8, 0.4], { opacite: 0.8, maj: (pos, i, e, dt, t) => { return false; } }).userData.scintille = true;
  },
  marin: g => { // bulles qui montent du sable
    nuage(g, 45, 0xe8fbff, 0.02, [-1.0, 1.0, 0.0, 0.8, -0.9, 0.3], { additif: false, opacite: 0.55, maj: monte(0.12) });
  },
  gateau: g => { // sucre glace qui scintille dans l'air
    nuage(g, 60, 0xffffff, 0.01, [-0.9, 0.9, 0.05, 0.5, -0.8, 0.3], { opacite: 0.6, maj: flotte }).userData.scintille = true;
  },
  volcan: g => { // braises qui montent et fumée
    nuage(g, 80, 0xff8a3a, 0.02, [-1.1, 1.1, 0.0, 0.7, -0.9, 0.2], { opacite: 1, maj: monte(0.1) });
    nuage(g, 25, 0x555050, 0.12, [-1.1, -0.8, 0.05, 0.6, -0.6, -0.2], { additif: false, opacite: 0.15, maj: monte(0.05) });
  },
};
// ---------------------------------------------------------------- 17/12 : objets modélisés dans Blender (outils/blender/decor2.py)
// [nom du modèle, x, z, rotation y (rad), animation au clic, matière du bruit] ; enfants : les crayons dans le pot, la couverture sur le cahier…
const PLACEMENTS = {
  bois: [['plante', 0.80, -0.40, 0.3, 'plante', 'plante'], ['pot', -0.80, -0.36, 0.2, 'pot', 'alu'], ['tasse', -0.90, 0.12, -0.7, 'tasse', 'ceramique'],
    ['cahier', 0.70, -0.13, 0.25, 'cahier', 'papier'], ['regle', -0.72, 0.36, 1.15, 'regle', 'plastique'], ['gomme', 0.74, 0.36, 0.5, 'saut', 'caoutchouc'],
    ['postit_bloc', -0.97, -0.12, 0.25, 'postit', 'papier'], ['taille_crayon', -0.62, -0.55, 0.9, 'saut', 'alu'], ['trombone', 0.62, 0.50, 0.4, 'saut', 'alu'],
    ['ecrou0', 0.66, -0.60, 0.2, 'saut', 'acier'], ['ecrou1', -0.98, 0.42, 0.9, 'saut', 'acier'], ['boulon0', 0.98, 0.22, 2.2, 'toupie', 'acier'], ['boulon1', -0.66, 0.54, 0.4, 'toupie', 'acier']],
  atelier: [['etau', -0.86, -0.42, 0.25, 'tremble', 'fonte'], ['cle', -0.80, 0.26, 0.8, 'saut', 'acier'], ['metre', 0.80, 0.28, -0.4, 'saut', 'plastique'],
    ['tournevis', 0.82, -0.10, 2.0, 'toupie', 'acier'], ['boulon0', 0.70, -0.52, 0.4, 'toupie', 'acier'], ['boulon1', -0.62, 0.52, 2.0, 'toupie', 'acier'],
    ['boulon2', 0.96, 0.02, 1.1, 'toupie', 'acier'], ['ecrou0', 0.62, 0.50, 0.3, 'saut', 'acier'], ['ecrou1', 0.74, -0.30, 1.2, 'saut', 'acier'],
    ['ecrou2', -0.98, 0.05, 0.5, 'saut', 'acier'], ['ecrou3', -0.68, -0.60, 0.1, 'saut', 'acier']],
};
// Le bas garde un couloir libre au centre pour le rail et le geste de placement.
const PLACEMENTS_PORTRAIT = {
  bois: {
    pot: [-0.35, -0.78, -0.3], plante: [0, -0.81, 0.45], tasse: [0.35, -0.78, 0.45],
    postit_bloc: [-0.50, -0.60, 0.2], cahier: [0.30, 0.87, -0.26], gomme: [0.48, 0.56, 0.6],
  },
  atelier: {
    etau: [-0.26, -0.81, -0.15], cle: [0.28, -0.77, -0.45], ecrou0: [0.02, -0.73, 0.2],
    metre: [0.47, 0.57, -0.4], tournevis: [0.29, 0.86, 0.9], boulon0: [0.49, -0.58, 0.3],
  },
};
// 24/12, bureau 2 : les objets forment des coins (café et crayons à gauche, croquis à droite, visserie en bas) au lieu d'être semés un à un
if (bureau2()) {
  PLACEMENTS.bois = [['pot', -0.82, -0.44, 0.2, 'pot', 'alu'], ['taille_crayon', -0.70, -0.52, 0.9, 'saut', 'alu'], ['tasse', -0.79, -0.08, -0.7, 'tasse', 'ceramique'],
    ['postit_bloc', -0.76, 0.19, 0.25, 'postit', 'papier'], ['regle', -0.74, 0.40, 1.15, 'regle', 'plastique'], ['gomme', -0.68, 0.32, 0.9, 'saut', 'caoutchouc'],
    ['plante', 0.86, -0.47, 0.3, 'plante', 'plante'], ['cahier', 0.76, -0.16, 0.25, 'cahier', 'papier'], ['trombone', 0.66, -0.37, 0.4, 'saut', 'alu'],
    ['boulon0', 0.70, 0.45, 2.2, 'toupie', 'acier'], ['ecrou0', 0.77, 0.41, 0.2, 'saut', 'acier'], ['boulon1', 0.62, 0.51, 0.9, 'toupie', 'acier'], ['ecrou1', 0.70, 0.53, 0.9, 'saut', 'acier']];
  Object.assign(PLACEMENTS_PORTRAIT.bois, { pot: [-0.40, -0.74, -0.3], plante: [-0.21, -0.86, 0.45], tasse: [0.37, -0.78, 0.45], postit_bloc: [0.17, -0.80, 0.25] });
}
let portrait = false;
function placerEnPortrait(o, nom, id = 'bois') {
  if (BUREAU_BOIS_AVANT) return;
  const place = PLACEMENTS_PORTRAIT[id][nom];
  if (!place) { o.userData.horsPortrait = true; o.visible = !portrait; return; }
  const [x, z, ry] = place;
  // Le support fixe porte l'objet animé et, pour la tasse, sa vapeur.
  const parent = o.parent, support = new THREE.Group();
  support.userData.portrait = { x, z, ry, origine: o.position.clone() };
  support.position.copy(o.position);
  parent.add(support); support.add(o); o.position.set(0, 0, 0);
  disposer(support);
}
function disposer(o) {
  const place = o.userData.portrait;
  if (place) {
    o.position.copy(place.origine);
    if (portrait) { o.position.x = place.x; o.position.z = place.z; }
    o.rotation.y = portrait ? place.ry : 0;
  }
  if (o.userData.horsPortrait) o.visible = !portrait;
}
export function cadrerAmbiance(vertical) {
  if (portrait === vertical) return;
  portrait = vertical;
  for (const id of Object.keys(PLACEMENTS_PORTRAIT)) groupes[id]?.children.forEach(disposer);
}
const cliquables = []; // { o, anim, matiere, base: {position, rotation}, t0, parent }
function cliquable(o, anim, matiere) { o.userData.clic = { anim, matiere }; cliquables.push(o); return o; }
export { cliquable as rendreCliquable };
const materiauxBois = new WeakMap();
function adoucir(m) {
  if (!materiauxBois.has(m)) {
    const copie = m.clone();
    copie.roughness = Math.max(0.38, m.roughness);
    copie.envMapIntensity = 0.50;
    if (copie.emissive && copie.emissiveIntensity > 0) copie.emissiveIntensity *= 0.55;
    materiauxBois.set(m, copie);
  }
  return materiauxBois.get(m);
}
function poserModele(scn, g, nom, x, z, ry, bois) {
  const o = scn.getObjectByName(nom); if (!o) return null;
  const c = o.clone(); c.position.set(x, 0, z); c.rotation.set(0, ry, 0);
  c.traverse(m => {
    if (!m.isMesh) return;
    m.castShadow = m.receiveShadow = true;
    if (bois) m.material = Array.isArray(m.material) ? m.material.map(adoucir) : adoucir(m.material);
  });
  g.add(c); return c;
}
function construireModeles(id, g) {
  const L = PLACEMENTS[id], scn = L && sourceModeles?.('decor-objets'); if (!scn) return false;
  const bois = id === 'bois' && !BUREAU_BOIS_AVANT;
  for (const [nom, x, z, ry, anim, matiere] of L) {
    const o = poserModele(scn, g, nom, x, z, ry, bois); if (!o) continue;
    placerEnPortrait(o, nom, id);
    cliquable(o, anim, matiere).userData.clic.modele = true;
    if (nom === 'pot') { // 5 crayons debout dans le pot, un peu penchés ; chacun se clique à part
      for (let i = 0; i < 5; i++) { const c = poserModele(scn, o, 'crayon' + i, Math.cos(i * 1.26) * 0.022, Math.sin(i * 1.26) * 0.022, i, bois);
        if (!c) continue; c.position.y = 0.008; c.rotation.set(Math.sin(i * 1.26) * 0.16, i * 0.7, -Math.cos(i * 1.26) * 0.16); cliquable(c, 'crayon', 'bois').userData.clic.modele = true; }
    }
    if (nom === 'cahier') { const c = poserModele(scn, o, 'cahier_couv', 0, 0, 0, bois); if (c) { c.position.y = 0.0142; o.userData.couverture = c; } }
    if (nom === 'postit_bloc') { const c = poserModele(scn, o, 'postit', 0, -0.038, 0, bois); if (c) { c.position.y = 0.0082; o.userData.feuille = c; } }
    if (nom === 'tasse') {
      const cx = bois ? 0 : x, cz = bois ? 0 : z;
      o.userData.vapeur = nuage(o.parent, 14, bois ? 0xfff5df : 0xffffff, 0.035, [cx - 0.02, cx + 0.02, 0.07, 0.24, cz - 0.02, cz + 0.02], { additif: false, opacite: 0.08, maj: monte(0.05) });
    }
  }
  return true;
}
// Particules seules (quand les objets viennent des modèles Blender)
function poussiereBois(g) {
  if (BUREAU_BOIS_AVANT) return nuage(g, 90, 0xffe2a8, 0.012, [-0.85, 0.85, 0.09, 0.64, -0.7, 0.4], { opacite: 0.55, maj: flotte });
  return nuage(g, 18, 0xffe2a8, 0.008, [-0.82, 0.36, 0.08, 0.38, -0.87, -0.49], { opacite: 0.24, maj: flotte });
}
const PARTICULES = {
  bois: poussiereBois,
  atelier: g => nuage(g, 50, 0xfff0d0, 0.01, [-0.9, 0.9, 0.09, 0.54, -0.8, 0.3], { opacite: 0.35, maj: flotte }),
};
export function initAmbiance(s) { scene = s; initDecorTerrains({ scene: s, nuage, cliquable, DESSUS_TABLE, flotte, monte }); }
// Appelé par scene.js (habiller) quand les modèles Blender sont prêts : on refait le décor des bureaux qui en ont
export function decorModeles(modeleBrut) {
  sourceModeles = modeleBrut;
  for (const id of Object.keys(PLACEMENTS)) if (groupes[id]) { scene?.remove(groupes[id]); delete groupes[id]; }
  for (let i = cliquables.length - 1; i >= 0; i--) if (cliquables[i].userData.clic?.modele) cliquables.splice(i, 1); // les anciens objets Blender (refaits ci-dessous)
  const id = actif; actif = null; if (id) ambianceBureau3d(id);
}
export const avecModeles = () => !!sourceModeles?.('decor-objets');
export function ambianceBureau3d(id) {
  if (!scene || id === actif) return;
  actif = id;
  if (!groupes[id] && (BUREAUX[id] || PLACEMENTS[id])) {
    const g = new THREE.Group(); g.position.y = DESSUS_TABLE;
    // 17/12 : objets Blender s'ils sont chargés (les particules du bureau restent) ; sinon les formes simples d'avant (règle 3)
    if (construireModeles(id, g)) PARTICULES[id]?.(g); else BUREAUX[id]?.(g);
    scene.add(g); groupes[id] = g;
  }
  for (const [k, g] of Object.entries(groupes)) g.visible = k === id && !decorTerrainPret(k);
  decorTerrain(id); // 17/12 : décor Blender du thème (cuisine, espace, marin, gâteau, volcan) ; l'ancien reste, masqué dès qu'il est prêt
}
let tPrec = 0, decorFusionne = null;
export function animerAmbiance(t, camera) {
  animerObjets(t, camera);
  if (!scene) return;
  const g = groupes[actif]; (decorFusionne ||= new DecorFusionne(scene)).maj(decorTerrainPret(actif) ? groupeTerrain(actif) : g?.visible ? g : null);
}
function animerObjets(t, camera) {
  const g = groupes[actif]; const dt = Math.min(0.1, Math.max(0, t - tPrec)); tPrec = t;
  animerDecorTerrain(t, dt, camera); if (g && decorTerrainPret(actif)) g.visible = false;
  if (!g || !g.visible) { animerClics(t); return; }
  g.traverse(o => {
    if (o.userData.maj) o.userData.maj(dt, t);
    if (o.userData.scintille) o.material.uniforms.opacite.value = 0.5 + 0.3 * Math.sin(t * 2.3);
    if (o.material?.userData?.points) o.material.uniforms.echelle.value = innerHeight * Math.min(2, devicePixelRatio || 1) / 2 / Math.tan(((camera?.fov || 40) * Math.PI) / 360); // taille à l'écran = taille réelle (même rendu sur PC et téléphone)
    if (typeof o.userData.feuille === 'number') o.rotation.z = -Math.cos(o.userData.feuille) * 0.5 + Math.sin(t * 1.2 + o.userData.feuille) * 0.06;
  });
  animerClics(t);
}

// ================================================================ 17/12 : chaque objet du décor s'anime quand on clique dessus
// (Louis : « si je clique sur les crayons, ça les fait bouger ; si je clique sur la gomme, ça la fait bouger aussi »)
const enCours = new Map(); // objet → { anim, t0, base }
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
const amorti = (u, f, k = 5) => Math.exp(-k * u) * Math.sin(u * f); // oscillation qui s'éteint
const DUREES = { saut: 0.9, toupie: 1.4, crayon: 1.1, pot: 1.0, tasse: 1.2, cahier: 1.8, regle: 1.2, postit: 1.4, plante: 1.4, tremble: 0.8 };
function lancerAnim(o, retard = 0) {
  const c = o.userData.clic; if (!c) return;
  if (enCours.has(o)) return; // déjà en mouvement
  c.surClic?.(); // 17/12 : effet propre à l'objet (jet de vapeur, éruption, coffre qui s'ouvre…)
  if (c.anim) enCours.set(o, { anim: c.anim, t0: performance.now() / 1000 + retard, base: { p: o.position.clone(), r: o.rotation.clone(), e: o.scale.x } /* 17/12 : échelle de départ (objets réduits des terrains) */, sens: Math.random() < 0.5 ? -1 : 1 });
  const pan = Math.max(-1, Math.min(1, o.getWorldPosition(new THREE.Vector3()).x));
  sfx.decor?.(c.matiere, 0.6, pan, retard);
  if (c.anim === 'pot') o.children.forEach((e, i) => e.userData.clic?.anim === 'crayon' && lancerAnim(e, 0.06 + i * 0.07));
  if (c.anim === 'tasse' && o.userData.vapeur) o.userData.vapeur.userData.bouffee = performance.now() / 1000;
}
function animerClics() {
  const t = performance.now() / 1000;
  for (const [o, a] of enCours) {
    const u = (t - a.t0) / (DUREES[a.anim] || 1); if (u < 0) continue;
    const { p, r } = a.base, s = a.sens, E = a.base.e ?? 1;
    if (u >= 1) { o.position.copy(p); o.rotation.copy(r); if (o.userData.couverture) o.userData.couverture.rotation.z = 0; if (o.userData.feuille) o.userData.feuille.rotation.x = 0; o.scale.setScalar(E); enCours.delete(o); continue; }
    o.position.copy(p); o.rotation.copy(r); o.scale.setScalar(E);
    switch (a.anim) {
      case 'saut': // petit bond avec une pirouette, écrasement à l'atterrissage
        o.position.y = p.y + 0.05 * Math.sin(Math.PI * Math.min(1, u / 0.6)) * (u < 0.6 ? 1 : 0); o.rotation.y = r.y + s * Math.PI * 2 * ease(Math.min(1, u / 0.6));
        if (u > 0.6) { const w = (u - 0.6) / 0.4; o.scale.set(E * (1 + 0.12 * amorti(w, 14, 4)), E * (1 - 0.18 * amorti(w, 14, 4)), E * (1 + 0.12 * amorti(w, 14, 4))); } break;
      case 'toupie': // boulon / tournevis couché : il tourne sur lui-même comme une toupie, puis ralentit
        o.rotation.y = r.y + s * 6 * Math.PI * (1 - (1 - u) ** 2); o.position.y = p.y + 0.006 * Math.abs(Math.sin(u * 30)) * (1 - u); break;
      case 'crayon': // le crayon jaillit du pot en tournoyant puis retombe dedans
        o.position.y = p.y + 0.11 * Math.sin(Math.PI * Math.min(1, u / 0.75)) * (u < 0.75 ? 1 : 0) + (u >= 0.75 ? 0.006 * amorti((u - 0.75) / 0.25, 20, 3) : 0);
        o.rotation.y = r.y + s * Math.PI * 4 * ease(Math.min(1, u / 0.75)); break;
      case 'pot': o.rotation.z = r.z + 0.12 * amorti(u, 22); o.rotation.x = r.x + 0.06 * amorti(u, 18); break;
      case 'tasse': o.rotation.z = r.z + 0.07 * amorti(u, 26, 4); o.rotation.x = r.x + 0.05 * amorti(u, 21, 4); o.position.y = p.y + 0.008 * Math.max(0, Math.sin(u * 30)) * (1 - u); break;
      case 'cahier': // la couverture s'ouvre (au-delà de la verticale) puis se referme
        if (o.userData.couverture) o.userData.couverture.rotation.z = 2.2 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7;
        if (u > 0.9) o.position.y = p.y + 0.003 * amorti((u - 0.9) * 10, 10); break;
      case 'regle': o.rotation.y = r.y + s * Math.PI * 2 * ease(u); o.position.y = p.y + 0.012 * Math.sin(Math.PI * u); break;
      case 'postit': if (o.userData.feuille) o.userData.feuille.rotation.x = -1.1 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - 0.3 * u) - 0.15 * amorti(u, 30); break;
      case 'plante': o.rotation.z = r.z + 0.09 * amorti(u, 24, 3); o.rotation.x = r.x + 0.07 * amorti(u, 19, 3); o.scale.set(E, E * (1 + 0.06 * amorti(u, 30, 4)), E); break;
      case 'tremble': o.position.x = p.x + 0.004 * amorti(u, 60, 4); o.rotation.y = r.y + 0.03 * amorti(u, 50, 4); break;
    }
  }
  // bouffée de vapeur au-dessus de la tasse
  for (const o of cliquables) { const v = o.userData.vapeur; if (!v) continue; const b = v.userData.bouffee ? Math.max(0, 1 - (t - v.userData.bouffee) / 1.5) : 0; v.material.uniforms.opacite.value = 0.08 + 0.22 * b; }
}
// Clic sur le décor : rayon depuis la caméra, objets visibles du bureau actif ; le clic ne part PAS au lanceur quand il touche un objet
const rayon = new THREE.Raycaster(); rayon.layers.enable(CALQUE_REGROUPE); // les objets fusionnés restent cliquables
const souris = new THREE.Vector2();
const planArene = new THREE.Plane(new THREE.Vector3(0, 1, 0)), pointArene = new THREE.Vector3();
let cameraClic = null;
export function activerClicsDecor(canvas, camera) {
  cameraClic = camera;
  const viser = e => { const rc = canvas.getBoundingClientRect(); souris.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); rayon.setFromCamera(souris, cameraClic);
    if (PLACEMENTS_PORTRAIT[actif] && !BUREAU_BOIS_AVANT && rayon.ray.intersectPlane(planArene, pointArene) && pointArene.lengthSq() <= ARENE_R ** 2) return null;
    const vis = cliquables.filter(o => { let p = o; while (p && p.visible) { if (p === scene) return true; p = p.parent; } return false; });
    const h = rayon.intersectObjects(vis, true)[0]; if (!h) return null;
    let o = h.object; while (o && !o.userData.clic) o = o.parent; return o; };
  addEventListener('pointerdown', e => { if (e.target !== canvas || e.button > 0) return; const o = viser(e); if (!o) return; lancerAnim(o); e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true });
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; canvas.style.cursor = viser(e) ? 'pointer' : ''; });
}
