// Accueil B, « la vitrine » (24/12, choisi par Louis) : la toupie du joueur tourne sur sa pointe, posée dans la coupelle d'acier
// d'un présentoir de noyer cerclé de deux tubes néon (cyan, magenta), devant un fond violet.
// Mécanique : la coupelle est au bout d'une tige qui se règle en hauteur, selon la longueur de la pointe. Rien ne flotte.
// Le décor vit sur sa propre couche de caméra : les autres écrans (atelier, boutique, ouverture) ne sont ni masqués ni modifiés.
//
// Pose (main.js), deux appels :
//   vitrineNeon(ecran === 'menu');            // dans allerA(), après placerVitrine(…)
//   await prechaufferVitrineNeon(haloActif);  // facultatif, pendant le chargement : évite un à-coup à la première image
//   majVitrineNeon(dt, t);                    // dans boucle(), entre majAtelier(dt, t) et rendre(vitrine, vitrineCam)
import * as THREE from 'three';
import { renderer, vitrine, vitrineCam, supportVitrine, cadrer } from './scene.js';

const COUCHE = 5, CYAN = 0x22e4ff, MAGENTA = 0xff3dd8;
const R_TOUPIE = 0.0585; // rayon de la toupie standard dans la vitrine : le présentoir est à l'échelle 1 pour elle
const RP = 0.0715; // rayon du présentoir
// Où placer la toupie dans l'écran (fractions) : centre x, centre y, et largeur du présentoir
const PLACE = { portrait: { x: 0.5, y: 0.335, l: 0.94 }, paysage: { x: 0.705, y: 0.46, l: 0.52, h: 1.02 } };

let P = null, actif = false, toupie = null, mesure = null, echelle = 1, haut = 0.012;
const dessiner = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d'), l, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
const plat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, ...o });
const tour = (pts, mat, n = 96) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n), mat);

function construire() {
  const g = new THREE.Group(), socle = new THREE.Group(); g.add(socle);
  // Fond : halo violet centré derrière la toupie, pour que même une toupie noire s'y découpe
  const fond = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ depthWrite: false, toneMapped: false, map: dessiner(512, 512, (c, l) => {
    const d = c.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2);
    for (const [k, v] of [[0, '#8a49c0'], [0.07, '#74399f'], [0.16, '#4c2272'], [0.30, '#2a123f'], [0.55, '#160a22'], [1, '#0f0718']]) d.addColorStop(k, v);
    c.fillStyle = d; c.fillRect(0, 0, l, l);
    const im = c.getImageData(0, 0, l, l); // grain très léger : pas de bandes visibles dans le dégradé
    for (let i = 0; i < im.data.length; i += 4) { const b = (Math.random() - 0.5) * 3; im.data[i] += b; im.data[i + 1] += b; im.data[i + 2] += b; }
    c.putImageData(im, 0, 0);
  }) }));
  fond.renderOrder = -10; g.add(fond);
  // Présentoir : disque de noyer, jante d'acier sombre creusée de deux gorges où sont logés les tubes, pied qui descend dans l'ombre
  const noyer = new THREE.TextureLoader().load(`assets/bureau2/table.webp?v=${new URL(import.meta.url).searchParams.get('v') || '0'}`);
  noyer.colorSpace = THREE.SRGBColorSpace; noyer.wrapS = noyer.wrapT = THREE.RepeatWrapping; noyer.repeat.set(0.3, 0.3); noyer.anisotropy = 4;
  const bois = new THREE.Mesh(new THREE.CircleGeometry(0.0585, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: noyer, color: 0xffe2cc, roughness: 0.42, envMapIntensity: 0.7 }));
  bois.receiveShadow = true;
  const acier = new THREE.MeshStandardMaterial({ color: 0x5a4a78, metalness: 0.85, roughness: 0.38, envMapIntensity: 0.9 });
  const jante = tour([[0.0585, 0], [0.0592, 0.0006], [0.0604, 0.0006], [0.0610, -0.0006], [0.0632, -0.0006], [0.0638, 0.0004], [0.0650, 0.0004], [0.0656, -0.0012], [0.0680, -0.0012], [0.0686, -0.0002], [0.0705, -0.0008], [RP, -0.0028], [RP, -0.0095], [0.069, -0.0115], [0.050, -0.0135], [0.026, -0.0175], [0.015, -0.026], [0.0105, -0.040], [0.0095, -0.060], [0.0095, -0.40]].reverse(), acier);
  jante.receiveShadow = true;
  socle.add(bois, jante);
  // Tubes : couleurs franches, car le rendu avec halo les éclaircit ; puis leur lueur peinte sur le présentoir (une seule image)
  for (const [r, y, c] of [[0.0621, 0.0004, 0x00b4ff], [0.0668, -0.0002, 0xff00b0]]) {
    const tube = new THREE.Mesh(new THREE.TorusGeometry(r, 0.00095, 8, 120).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.9), toneMapped: false }));
    tube.position.y = y; socle.add(tube);
  }
  const D = 0.2, px = r => r / D * 512, lueur = new THREE.Mesh(new THREE.PlaneGeometry(D, D).rotateX(-Math.PI / 2), plat(dessiner(512, 512, (c, l) => {
    c.globalCompositeOperation = 'lighter';
    for (const [r, e, k, rgb] of [[0.0621, 0.016, 0.42, '34,228,255'], [0.0668, 0.026, 0.5, '255,61,216']]) {
      const d = c.createRadialGradient(l / 2, l / 2, Math.max(0, px(r - e)), l / 2, l / 2, px(r + e));
      d.addColorStop(0, `rgba(${rgb},0)`); d.addColorStop(0.3, `rgba(${rgb},${k * 0.16})`); d.addColorStop(0.43, `rgba(${rgb},${k})`); d.addColorStop(0.5, `rgba(${rgb},${k * 0.12})`); d.addColorStop(0.57, `rgba(${rgb},${k})`); d.addColorStop(0.7, `rgba(${rgb},${k * 0.2})`); d.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = d; c.fillRect(0, 0, l, l);
    }
  }), { blending: THREE.AdditiveBlending }));
  lueur.position.y = 0.0016; lueur.renderOrder = 2; socle.add(lueur);
  // Ombre de contact peinte : la toupie reste posée même quand les ombres sont coupées dans les réglages
  const ombre = new THREE.Mesh(new THREE.PlaneGeometry(0.104, 0.104).rotateX(-Math.PI / 2), plat(dessiner(128, 128, c => {
    const d = c.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(10,3,14,.72)'); d.addColorStop(0.5, 'rgba(10,3,14,.42)'); d.addColorStop(1, 'rgba(10,3,14,0)'); c.fillStyle = d; c.fillRect(0, 0, 128, 128);
  })));
  ombre.position.y = 0.0004; ombre.renderOrder = 1; socle.add(ombre);
  // Coupelle : une tige réglable et sa bague de serrage en laiton ; la pointe repose au fond du creux
  const poli = new THREE.MeshStandardMaterial({ color: 0xd9dce6, metalness: 0.95, roughness: 0.2 }), laiton = new THREE.MeshStandardMaterial({ color: 0xd2a04a, metalness: 0.9, roughness: 0.3 });
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 1, 24).translate(0, -0.5, 0), poli);
  const coupelle = tour([[0, 0], [0.0025, 0.0004], [0.0050, 0.0018], [0.0066, 0.0030], [0.0072, 0.0028], [0.0066, 0.0002], [0.0042, -0.0022]].reverse(), poli, 40);
  const bague = tour([[0.0044, 0.0052], [0.0084, 0.0052], [0.0094, 0.0042], [0.0094, 0.0012], [0.0112, 0]].reverse(), laiton, 40);
  for (const o of [tige, coupelle, bague]) o.castShadow = o.receiveShadow = true;
  g.add(tige, coupelle, bague);
  // Lumière : une clé blanche et chaude de face, deux contre-jours aux couleurs des tubes qui dessinent les bords du métal
  const cle = new THREE.SpotLight(0xfff0dd, 3.0, 2, 0.42, 0.7); cle.position.set(-0.16, 0.46, 0.34); cle.target.position.set(0, 0.03, 0);
  cle.castShadow = true; cle.shadow.mapSize.set(1024, 1024); cle.shadow.camera.near = 0.2; cle.shadow.camera.far = 1; cle.shadow.bias = -0.0004; cle.shadow.normalBias = 0.0015;
  const froid = new THREE.DirectionalLight(CYAN, 2.6); froid.position.set(-0.5, 0.16, -0.34);
  const rose = new THREE.DirectionalLight(MAGENTA, 2.6); rose.position.set(0.5, 0.16, -0.34);
  g.add(cle, cle.target, froid, rose, new THREE.HemisphereLight(0xe9d8ff, 0x3a1450, 0.9));
  g.traverse(o => o.layers.set(COUCHE));
  vitrine.add(g);
  return { g, socle, fond, tige, coupelle, ombre };
}

// Rayon, bas de la pointe et milieu de la toupie : mesurés une fois par toupie (sommets réels, pas de boîte englobante)
function mesurer(racine) {
  const rotor = racine.children[0]?.children[0]; if (!rotor?.children.length) return null;
  const v = new THREE.Vector3(), inv = new THREE.Matrix4(), s = racine.scale.x;
  let r = 0.02, h = 0, bas = Infinity, corps = Infinity;
  racine.updateMatrixWorld(true); inv.copy(rotor.matrixWorld).invert();
  rotor.children.forEach((piece, i) => piece.traverse(m => {
    const a = m.isMesh && m.geometry.attributes.position; if (!a) return;
    const pas = Math.max(1, Math.floor(a.count / 1500));
    for (let j = 0; j < a.count; j += i ? pas : 1) { v.fromBufferAttribute(a, j).applyMatrix4(m.matrixWorld).applyMatrix4(inv); r = Math.max(r, Math.hypot(v.x, v.z)); h = Math.max(h, v.y); if (i) corps = Math.min(corps, v.y); else bas = Math.min(bas, v.y); }
  }));
  return { r: r * s, h: h * s, bas: (bas === Infinity ? 0 : bas), corps: corps * s, s };
}

// À appeler (facultatif) pendant l'écran de chargement : prépare le décor et la toupie sans figer la première image
export async function prechaufferVitrineNeon(halo = true) {
  P ||= construire();
  if (!renderer.compileAsync) return;
  const cam = vitrineCam.clone(), avant = renderer.getRenderTarget(), cible = halo ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null;
  cam.layers.set(COUCHE); supportVitrine.traverse(o => o.layers.enable(COUCHE));
  let c; const lot = new THREE.Group();
  for (const g of [P.g, supportVitrine]) g.traverseVisible(o => { if (o.isMesh) { const k = o.clone(false); lot.add(k); } });
  try { renderer.setRenderTarget(cible); c = renderer.compileAsync(lot, cam, vitrine); } finally { renderer.setRenderTarget(avant); }
  await c; cible?.dispose();
}

export function vitrineNeon(oui) {
  if (!!oui === actif) return;
  actif = !!oui;
  if (actif) { P ||= construire(); toupie = null; vitrineCam.layers.set(COUCHE); return; }
  vitrineCam.layers.set(0);
  if (toupie) { toupie.children[0].rotation.set(0, 0, 0); toupie.children[0].position.set(0, 0, 0); toupie = null; }
  cadrer(); // l'atelier retrouve son objectif et son décalage
}

const dir = new THREE.Vector3(), cible = new THREE.Vector3(), base = new THREE.Vector3(), ELEV = 0.33;
export function majVitrineNeon(dt, t) {
  if (!actif) return;
  const T = supportVitrine.children.find(o => o.visible && o.children[0]?.children[0]?.children.length === 4);
  if (T && T !== toupie) { // toupie changée, ou refaite quand ses modèles détaillés arrivent
    const m = mesurer(T); if (m) { const premiere = !mesure; mesure = m; toupie = T; T.traverse(o => o.layers.enable(COUCHE)); if (premiere) echelle = THREE.MathUtils.clamp(m.r / R_TOUPIE, 0.9, 1.5); }
  }
  if (!mesure || !toupie) return;
  const k = 1 - Math.exp(-6 * dt);
  echelle += (THREE.MathUtils.clamp(mesure.r / R_TOUPIE, 0.9, 1.5) - echelle) * k;
  P.socle.scale.setScalar(echelle);
  // Hauteur de la coupelle : assez haute pour voir la pointe, et pour que rien ne frotte sur le présentoir
  const bas = mesure.bas * mesure.s; haut += (Math.max(0.011, 0.010 - (mesure.corps - bas)) - haut) * k;
  P.coupelle.position.y = haut; P.tige.position.y = haut; P.tige.scale.y = haut + 0.01;
  toupie.position.set(0, haut - bas, 0);
  // Précession lente : l'axe penche un peu et tourne autour du point de contact, comme une vraie toupie lancée
  const inc = toupie.children[0], p = 0.030, a = t * 0.9;
  inc.rotation.set(Math.cos(a) * p, 0, Math.sin(a) * p);
  base.set(0, mesure.bas, 0); inc.position.copy(base).sub(base.clone().applyEuler(inc.rotation));
  toupie.children[0].children[0].rotation.y += dt * 1.6; // s'ajoute à la rotation de l'atelier
  // Caméra : le présentoir garde la même largeur à l'écran, une grande toupie paraît seulement un peu plus grande
  const w = innerWidth, h = innerHeight, C = w > 720 && w > h ? PLACE.paysage : PLACE.portrait, asp = w / h;
  const demi = Math.tan(THREE.MathUtils.degToRad(13)), large = 2 * RP * echelle ** 0.75;
  let d = large / (2 * demi * asp * C.l); d = Math.max(d, 0.20 * echelle ** 0.75 / (2 * demi * (C.h || 1))); d += RP * echelle * 0.9;
  cible.set(0, haut + mesure.h * 0.36, 0); dir.set(0, Math.sin(ELEV), Math.cos(ELEV));
  if (vitrineCam.fov !== 26) vitrineCam.fov = 26;
  vitrineCam.position.copy(cible).addScaledVector(dir, d); vitrineCam.lookAt(cible);
  vitrineCam.setViewOffset(w, h, (0.5 - C.x) * w, (0.5 - C.y) * h, w, h);
  P.fond.position.copy(cible).addScaledVector(dir, -1.2); P.fond.quaternion.copy(vitrineCam.quaternion);
}
