// La boutique en vraie 3D (maquette du 26/12/2026, étape 1) : un petit magasin de toupies, la nuit, noyer et néons.
// Décor fixe : outils/blender/boutique.py, lumière précalculée dans deux images (assets/boutique/). Rien ne s'éclaire en direct sauf ce qui bouge.
// Mécanique (règle 5) : une manivelle pousse une bielle, qui balance le pignon de 19 dents ; il entraîne les plateaux du petit paquet
// (34 dents) et du gros carton (50 dents), qui montrent leurs faces en restant lisibles. Au plafond, deux roues de 20 dents tirent la
// chaîne (77 maillons) qui apporte les boîtes. La niche du fond et son socle attendent l'ouverture des boîtes (étape 2).
// Fluidité (26/12, Louis : « un gros travail de fluidité ») :
// - tout est chargé, compilé et envoyé à la carte graphique pendant l'accueil, par petits morceaux (preparerBoutique3d) ;
// - boutique fermée, le magasin est retiré de la scène : aucun calcul ; ouverte, rien n'est créé pendant l'animation ;
// - tous les mouvements sont des ressorts : un nouveau clic change leur but en cours de route, sans saut.
// Pose dans le jeu (pour l'instant, seule la page boutique-essai.html s'en sert) :
//   preparerBoutique3d()                    une fois l'accueil affiché
//   boutique3d(ecran === 'boutiqueMeta')    dans allerA()
//   majBoutique3d(dt, t)                    entre majAtelier et rendre()
//   pointer(x, y), appuyer(), relacher()    depuis la souris ou le doigt (−1…1) ; survoler(id) depuis les cartes du panneau
//   choisir(id ou null)                     quand la fenêtre d'achat s'ouvre ou se ferme
//   await versOuverture(id)                 avant l'ouverture des boîtes ; passer() l'écourte
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { renderer, vitrine, vitrineCam, cadrer } from './scene.js';
import { PRODUITS, POSITION_BOUTIQUE, texture } from './magasin3d.js';

const COUCHE = 6, reglages = globalThis.__BOUTIQUE_3D || {};
export const LEGER = reglages.leger ?? matchMedia('(pointer: coarse)').matches; // téléphone : images de 1024, comptoir sans reflets, pas de poussière
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const V = new URL(import.meta.url).searchParams.get('v') || '26-12';
// Cotes communes avec boutique.py (vue de dessus : x à droite, y vers le fond ; en 3D z = −y)
const LIGNE = -0.015, PAQUET = { x: -0.155, n: 34 }, CARTON = { x: 0.15, n: 50 }, PIGNON = { x: -0.0225, n: 19, r: 0.030 };
const MANIVELLE = { x: -0.0225, y: 0.085, r: 0.020 }, BIELLE = 0.1;
const RAIL = { l: 0.4477, r: 0.10, y: 0.30, z: 0.50, maillons: 77, boites: 7 };
const VUE = { fov: 30, elev: 0.215, demiL: 0.345, demiLTel: 0.325, bas: -0.085, haut: 0.60, hautTel: 0.33 };
const NICHE = { x: 0, y: -0.024, z: -0.725 }, CLAIR = 1.5;

let P = null, actif = false, chargement = null, survol = null, appui = null, choix = null, depart = null, avance = 0, age = 0, tRate = 5;
const souris = { x: 9, y: 9, bouge: false };
// Ressort exact et stable ; z = 1 : aucun rebond, z < 1 : léger rebond. Position et vitesse restent continues quand le but change.
class Ressort {
  constructor(x, w, z = 1) { this.x = x; this.v = 0; this.w = w; this.z = z; }
  poser(x) { this.x = x; this.v = 0; }
  vers(but, dt) { const w = calme.matches ? 30 : this.w; for (let h; dt > 1e-6; dt -= h) { h = Math.min(dt, 0.008); this.v += (w * w * (but - this.x) - 2 * this.z * w * this.v) * h; this.x += this.v * h; } return this.x; }
}
const cam = { x: new Ressort(0, 5.5), y: new Ressort(0, 5.5), z: new Ressort(0, 5.5), d: new Ressort(1, 5), az: new Ressort(0, 4.5), el: new Ressort(0.2, 4.5), ox: new Ressort(0, 5.5), oy: new Ressort(0, 5.5) }, jour = new Ressort(0, 6), vol = new Ressort(0, 5.2);
// Un moment libre du navigateur ; si le joueur est déjà dans la boutique, on se dépêche
const libre = () => new Promise(f => (actif || !globalThis.requestIdleCallback ? setTimeout(f, 0) : requestIdleCallback(() => f(), { timeout: 100 })));

const canevas = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// Une boîte = une seule image (face, côté, dessus) et un seul appel de dessin
async function boite(produit, l, h, p, taille) { // dessinée face par face, pour ne jamais retenir l'image à l'écran
  const f = texture(produit, taille, Math.round(taille * h / l), 'face').image; await libre(); const c = texture(produit, Math.max(64, Math.round(taille * p / l)), Math.round(taille * h / l), 'cote').image; await libre(); const d = texture(produit, taille, Math.max(64, Math.round(taille * p / l)), 'dessus').image; await libre();
  const L = f.width + c.width, H = f.height + d.height, map = canevas(L, H, g => { g.drawImage(f, 0, 0); g.drawImage(c, f.width, 0); g.drawImage(d, 0, f.height); });
  const geo = new THREE.BoxGeometry(l, h, p), uv = geo.attributes.uv, zone = { f: [0, 0, f.width, f.height], c: [f.width, 0, c.width, c.height], d: [0, f.height, d.width, d.height] };
  ['c', 'c', 'd', 'd', 'f', 'f'].forEach((k, i) => { const [x, y, w, e] = zone[k]; for (let j = i * 4; j < i * 4 + 4; j++) uv.setXY(j, (x + uv.getX(j) * w) / L, 1 - (y + (1 - uv.getY(j)) * e) / H); });
  geo.translate(0, h / 2, 0); geo.clearGroups();
  return { geo, mat: new THREE.MeshStandardMaterial({ map, roughness: 0.38, metalness: 0.05, envMapIntensity: 0.7 }) };
}
// Arêtes au néon d'une boîte : douze fines baguettes réunies
function aretes(l, h, p, e = 0.0016) {
  const pos = [], ind = [], bloc = (cx, cy, cz, a, b, c) => { const g = new THREE.BoxGeometry(a, b, c).translate(cx, cy, cz), o = pos.length / 3; pos.push(...g.attributes.position.array); ind.push(...Array.from(g.index.array, i => i + o)); g.dispose(); };
  for (const s of [-1, 1]) for (const q of [-1, 1]) { bloc(s * l / 2, h / 2, q * p / 2, e, h, e); bloc(0, s > 0 ? h : 0, q * p / 2, l, e, e); bloc(q * l / 2, s > 0 ? h : 0, 0, e, e, p); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); return g;
}
const neon = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });

async function construire() {
  const base = 'assets/boutique/', tl = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); // décodage hors du fil principal
  const image = async n => { const t = new THREE.Texture(await tl.loadAsync(`${base}${n}${LEGER ? '-1024' : ''}.webp?v=${V}`)); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = LEGER ? 2 : 8; t.needsUpdate = true; return t; };
  const [glb, imMat, imVernis, gob] = await Promise.all([new GLTFLoader().loadAsync(`${base}boutique.glb?v=${V}`), image('magasin-mat'), image('magasin-vernis'), new GLTFLoader().loadAsync('assets/modeles/gobelin-voleur-v3.glb?v=' + V).catch(() => null)]);
  const g = new THREE.Group(); g.position.copy(POSITION_BOUTIQUE);
  const M = {}, liste = [], v = new THREE.Vector3(); glb.scene.updateMatrixWorld(true); glb.scene.traverse(o => { if (o.isMesh) liste.push(o); });
  for (const o of liste) { // positions rangées sur 14 bits dans le fichier : remises en mètres une fois pour toutes
    await libre(); const q = o.geometry.attributes.position, p = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld).toArray(p, 3 * i);
    o.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); M[o.name] = new THREE.Mesh(o.geometry, o.material);
  }
  await libre();
  // Décor fixe : la lumière est déjà dans l'image. Les tubes, les lampes et les réglettes ne font qu'un seul maillage.
  const mMat = new THREE.MeshBasicMaterial({ map: imMat }), mVernis = LEGER ? new THREE.MeshBasicMaterial({ map: imVernis }) : new THREE.MeshStandardMaterial({ color: 0x050308, emissiveMap: imVernis, emissive: 0xffffff, roughness: 0.3, metalness: 0, envMapIntensity: 0.55 });
  const tubes = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), enseigne = neon(0xff3dbe, 4.2); enseigne.userData.c = enseigne.color.clone();
  { const pos = [], col = [], ind = [], x = new THREE.Color(); for (const [n, c, k] of [['cyan', 0x12b4ff, 2.6], ['rose', 0xff1fa8, 3.4], ['led', 0xffb45e, 1.6], ['ampoule', 0xffdfae, 2.4]]) { const q = M['neon-' + n].geometry, o = pos.length / 3, a = q.attributes.position; x.set(c).multiplyScalar(k); for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), a.getZ(i)); col.push(x.r, x.g, x.b); } for (const i of q.index.array) ind.push(i + o); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.setIndex(ind); M.tubes = new THREE.Mesh(q); }
  for (const [n, m] of [['decor-mat', mMat], ['decor-vernis', mVernis], ['tubes', tubes], ['neon-enseigne', enseigne]]) { M[n].material = m; M[n].matrixAutoUpdate = false; g.add(M[n]); }
  // Pièces mobiles : une seule matière, couleurs par sommet
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.8, roughness: 0.28, envMapIntensity: 1.25 }), jouet = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.35, envMapIntensity: 1.1 });
  const piece = (n, x, y) => { const o = M[n]; o.material = metal; o.position.set(x, 0, -y); g.add(o); return o; };
  const plP = piece('plateau-paquet', PAQUET.x, LIGNE), plC = piece('plateau-carton', CARTON.x, LIGNE), pignon = piece('pignon', PIGNON.x, LIGNE), manivelle = piece('manivelle', MANIVELLE.x, MANIVELLE.y), bielle = piece('bielle', 0, 0);
  // Les deux vedettes, posées sur leur plateau, avec une ombre peinte
  const ombre = canevas(128, 128, c => { const d = c.createRadialGradient(64, 64, 8, 64, 64, 64); d.addColorStop(0, 'rgba(6,2,12,.85)'); d.addColorStop(.55, 'rgba(6,2,12,.5)'); d.addColorStop(1, 'rgba(6,2,12,0)'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); });
  const produits = [];
  for (const [pr, l, h, p, pl] of [[PRODUITS.paquet, 0.115, 0.157, 0.045, plP], [PRODUITS.carton, 0.182, 0.218, 0.095, plC]]) {
    await libre(); const b = await boite(pr, l, h, p, LEGER ? 384 : 512), m = new THREE.Mesh(b.geo, b.mat), a = new THREE.Mesh(aretes(l, h, p), neon(0xffffff, 1)); await libre();
    const o = new THREE.Mesh(new THREE.PlaneGeometry(l * 1.35, p * 1.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false })); o.position.y = 0.0172;
    const vole = new THREE.Mesh(b.geo, b.mat); vole.add(new THREE.Mesh(a.geometry, a.material)); vole.visible = false; g.add(vole); // la même boîte, pour le trajet vers la niche
    m.add(a); m.userData = { produit: pr.id, aretes: a, ombre: o, vole, h: produits.length * 0.4, leve: new Ressort(0, 13, 0.6), taille: new Ressort(1, 17, 0.55) }; pl.add(m, o); produits.push(m);
  }
  // Convoyeur : deux roues, la chaîne, les crochets et les boîtes livrées, tous regroupés
  const lot = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); return m; };
  const petite = await boite({ ...PRODUITS.paquet, prix: '?' }, 0.062, 0.084, 0.034, 192); await libre();
  const roues = lot(M['roue-chaine'].geometry, metal, 2), maillons = lot(M.maillon.geometry, metal, RAIL.maillons), crochets = lot(M.crochet.geometry, metal, RAIL.boites), colis = lot(petite.geo, petite.mat, RAIL.boites);
  // Toupies : deux sur les guéridons, une dans la niche (elle laisse sa place à la boîte à ouvrir)
  const demos = [[-0.52, -0.0806, -0.10, 0, 1, 1], [0.52, -0.0806, -0.10, 1, -1, 1], [NICHE.x, -0.0346, NICHE.z, 1, 1, 1.35]].map(([x, y, z, i, sens, ech], k) => { const geo = M['toupie-demo-' + (i + 1)].geometry; const o = new THREE.Mesh(geo, jouet), axe = new THREE.Group(); o.position.y = -geo.boundingBox.min.y; axe.add(o); axe.position.set(x, y, z); axe.scale.setScalar(ech); g.add(axe); return { axe, o, sens, ech, ph: k * 2.1 }; });
  // Le voleur, accroupi derrière le comptoir : il se redresse pour lorgner les boîtes et se cache dès qu'on en vise une
  let voleur = null;
  if (gob) { const r = gob.scene, k = 0.2, s = new THREE.Group(); r.scale.multiplyScalar(k); r.position.y = -k; s.add(r); s.position.set(-0.31, -0.05, -0.235); g.add(s);
    r.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); const mx = new THREE.AnimationMixer(r), clip = gob.animations.find(a => a.name === 'repos'); if (clip) mx.clipAction(clip).play(); voleur = { s, mx, h: new Ressort(-0.05, 5) }; }
  let poussiere = null;
  if (!LEGER) { const n = 70, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = (Math.random() - .5) * 1.1; a[3 * i + 1] = Math.random() * .5; a[3 * i + 2] = .15 - Math.random() * .6; }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(a, 3)); const pt = canevas(32, 32, c => { const d = c.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, 32, 32); });
    poussiere = new THREE.Points(q, new THREE.PointsMaterial({ map: pt, size: 0.005, color: 0xffd9b0, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); poussiere.frustumCulled = false; g.add(poussiere); }
  // Lumière des seules pièces mobiles : les suspensions (chaud, d'en haut) et les deux néons (contre-jour)
  const chaud = new THREE.DirectionalLight(0xffe2bd, 1.6), rose = new THREE.DirectionalLight(0xff3dbe, 1.6), cyan = new THREE.DirectionalLight(0x22c8ff, 1.6), ciel = new THREE.HemisphereLight(0xe6d2ff, 0x4a2068, 0.9);
  chaud.position.set(-0.25, 0.7, 0.75); chaud.target.position.set(0, 0.1, 0); rose.position.set(0.7, 0.35, -0.5); cyan.position.set(-0.7, 0.35, -0.5); g.add(chaud, chaud.target, rose, cyan, ciel);
  const lampes = [chaud, rose, cyan, ciel].map(l => ({ l, i: l.intensity }));
  g.traverse(o => o.layers.set(COUCHE));
  const p = { g, mMat, mVernis, tubes, enseigne, metal, jouet, lampes, plP, plC, pignon, manivelle, bielle, produits, roues, maillons, crochets, colis, demos, voleur, poussiere };
  await envoyer(p); return p;
}

// Compile les matières (en parallèle si le navigateur sait le faire), puis envoie formes et images à la carte graphique, un objet par moment libre
async function envoyer(p) {
  const r = globalThis.__tc2Perf?.() || {}, cran = r.qualite === 'auto' ? r.cranAuto : 'haute', halo = r.halo !== false && (cran === 'haute' || cran === 'moyenne');
  const cam0 = vitrineCam.clone(), cible = halo ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : new THREE.WebGLRenderTarget(4, 4), dessins = []; cam0.layers.set(COUCHE);
  p.g.traverse(o => { if (o.isMesh || o.isPoints) dessins.push({ o, v: o.visible, f: o.frustumCulled }); });
  const pendant = f => { const av = renderer.getRenderTarget(), hook = vitrine.onBeforeRender; vitrine.onBeforeRender = () => {}; vitrine.add(p.g); try { renderer.setRenderTarget(halo ? cible : null); return f(); } finally { renderer.setRenderTarget(av); vitrine.onBeforeRender = hook; if (!actif || !P) p.g.removeFromParent(); } };
  const images = new Set(); for (const d of dessins) for (const m of [].concat(d.o.material)) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k]) images.add(m[k]);
  for (const i of images) { await libre(); renderer.initTexture(i); }
  await libre(); for (const d of dessins) d.o.visible = true;
  const vues = new Set(); // une matière à la fois, et seulement les nôtres (compiler toute la vitrine reprendrait aussi celles de l'accueil)
  for (const d of dessins) { if (vues.has(d.o.material) && !d.o.isInstancedMesh && !d.o.isSkinnedMesh) continue; vues.add(d.o.material); await libre(); await pendant(() => renderer.compileAsync(d.o, cam0, vitrine)).catch(() => {}); }
  for (const d of dessins) d.o.layers.disable(COUCHE);
  if (halo) for (const d of dessins) { await libre(); d.o.layers.enable(COUCHE); d.o.frustumCulled = false; const parents = []; for (let q = d.o.parent; q && q !== p.g; q = q.parent) if (!q.visible) { q.visible = true; parents.push(q); } pendant(() => renderer.render(vitrine, cam0)); parents.forEach(q => { q.visible = false; }); d.o.layers.disable(COUCHE); }
  for (const d of dessins) { d.o.layers.enable(COUCHE); d.o.visible = d.v; d.o.frustumCulled = d.f; }
  cible.dispose();
}

export const preparerBoutique3d = () => (chargement ||= construire().then(p => { P = p; if (actif) entrer(); return p; }).catch(e => { chargement = null; throw e; }));
function entrer() {
  vitrine.add(P.g); age = 0; mesurer(); choix = depart = survol = appui = null; jour.poser(0); vol.poser(0); const b = butCamera(); // les lampes s'allument pendant que la caméra entre
  viserCentre(); cam.ox.poser(centre.x); cam.oy.poser(centre.y); cam.x.poser(b.x); cam.y.poser(b.y + 0.02); cam.z.poser(b.z); cam.d.poser(b.d * (calme.matches ? 1 : 1.32)); cam.az.poser(calme.matches ? 0 : -0.24); cam.el.poser(b.el + (calme.matches ? 0 : 0.12));
  for (const m of P.produits) { m.visible = m.userData.ombre.visible = true; m.userData.vole.visible = false; }
}
export function boutique3d(oui) {
  if (!!oui === actif) return; actif = !!oui;
  if (actif) { preparerBoutique3d(); if (P) entrer(); return; }
  P?.g.removeFromParent(); passer(); depart = null; survol = appui = choix = null;
  if (vitrineCam.layers.mask === 1 << COUCHE) vitrineCam.layers.set(0); // l'accueil a déjà pu prendre la caméra pour sa propre vitrine
  cadrer();
}
export const boutique3dActive = () => actif && !!P;

// ---------------------------------------------------------------- gestes
export const pointer = (x, y) => { souris.x = x; souris.y = y; souris.bouge = true; };
export const survoler = id => { survol = id; };
export const appuyer = id => { if (!boutique3dActive() || depart) return null; if (id === undefined) { viser(); id = survol; } return appui = id; };
export const relacher = doigt => { appui = null; if (doigt) { survol = null; souris.x = souris.y = 9; souris.bouge = false; } };
export const choisir = id => {
  if (depart) return; choix = id; if (!id) return;
  const r = document.getElementById('achatPaquet')?.getBoundingClientRect(); // la boîte choisie se place dans la zone que la fenêtre laisse libre
  if (r?.width) { place.fx = place.pc ? (r.right + place.W) / 2 : place.W / 2; place.fy = place.pc ? place.H / 2 : Math.max(70, r.top * 0.55); }
};
export function passer() { const f = depart?.fin; if (f) { depart.fin = null; f(); } }
// La boîte choisie quitte son plateau (ou le convoyeur, si elle vient du stock) et va se poser dans la niche ; la caméra la suit
export function versOuverture(id) {
  if (!boutique3dActive() || calme.matches) return Promise.resolve(); if (depart) { passer(); return Promise.resolve(); }
  const m = P.produits.find(q => q.userData.produit === id) || P.produits[0], stock = !id, o = m.userData.vole; vol.poser(0); appui = survol = choix = null;
  depart = { o, x: 0, y: 0, z: 0, r: 0, s: 1, fin: null };
  if (stock) { depart.x = 0; depart.y = 0.38; depart.z = -0.20; depart.s = 0.54; } else { v3.setFromMatrixPosition(m.matrixWorld).sub(P.g.position); depart.x = v3.x; depart.y = v3.y; depart.z = v3.z; depart.r = m.parent.rotation.y + m.rotation.y; m.visible = m.userData.ombre.visible = false; }
  return new Promise(f => { depart.fin = f; });
}

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), un = new THREE.Vector3(1, 1, 1), HAUT = new THREE.Vector3(0, 1, 0), eul = new THREE.Euler(), ndc = new THREE.Vector2(), touches = [];
const pt = [0, 0, 0], mettre = (x, y, r) => { pt[0] = x; pt[1] = y; pt[2] = r; };
// Point de la chaîne à l'abscisse s : deux brins droits et deux demi-tours
function surRail(s) { // résultat dans pt : aucun tableau créé
  const { l, r } = RAIL, D = 2 * l, C = Math.PI * r, tot = 2 * (D + C); s = ((s % tot) + tot) % tot;
  if (s < D) return mettre(-l + s, -r, 0);                                                     // brin avant, vers la droite
  if ((s -= D) < C) { const a = -Math.PI / 2 + s / r; return mettre(l + r * Math.cos(a), r * Math.sin(a), a + Math.PI / 2); }
  if ((s -= C) < D) return mettre(l - s, r, Math.PI);
  s -= D; const a = Math.PI / 2 + s / r; return mettre(-l + r * Math.cos(a), r * Math.sin(a), a + Math.PI / 2);
}
const LONGUEUR = 2 * (2 * RAIL.l + Math.PI * RAIL.r);

const ray = new THREE.Raycaster(); ray.layers.set(COUCHE);
function viser() { souris.bouge = false; touches.length = 0; ray.setFromCamera(ndc.set(souris.x, souris.y), vitrineCam); ray.intersectObjects(P.produits, false, touches); survol = touches[0]?.object.userData.produit || null; }

export function majBoutique3d(dt, t) {
  if (!actif || !P) return;
  vitrineCam.layers.set(COUCHE); dt = Math.min(Math.max(dt, 0), 0.05); age += dt;
  // 1. Manivelle → bielle → pignon → plateaux (angles exacts : quadrilatère articulé, puis rapports de dents)
  const a = t * 0.75, qx = MANIVELLE.x + MANIVELLE.r * Math.cos(a), qy = MANIVELLE.y + MANIVELLE.r * Math.sin(a), dx = qx - PIGNON.x, dy = qy - LIGNE, d = Math.hypot(dx, dy);
  const b = Math.atan2(dy, dx) - Math.acos(THREE.MathUtils.clamp((d * d + PIGNON.r ** 2 - BIELLE ** 2) / (2 * d * PIGNON.r), -1, 1)), ax = PIGNON.x + PIGNON.r * Math.cos(b), ay = LIGNE + PIGNON.r * Math.sin(b);
  P.manivelle.rotation.y = a; P.pignon.rotation.y = b; P.bielle.position.set(qx, 0, -qy); P.bielle.rotation.y = Math.atan2(ay - qy, ax - qx);
  P.plP.rotation.y = -b * PIGNON.n / PAQUET.n; P.plC.rotation.y = -b * PIGNON.n / CARTON.n + Math.PI / CARTON.n;
  // 2. Vedettes : appui = la boîte s'enfonce tout de suite ; survol ou choix = elle se soulève et ses arêtes s'illuminent
  for (let i = 0; i < 2; i++) { const m = P.produits[i], u = m.userData, vise = !depart && (survol === u.produit || choix === u.produit), presse = appui === u.produit, l = u.leve.vers(presse ? 0 : vise ? 1 : 0, dt);
    m.position.y = 0.017 + Math.max(0, l) * 0.015; m.scale.setScalar(u.taille.vers(presse ? 0.92 : vise ? 1.07 : 1, dt)); if (i) m.rotation.y = -Math.PI / CARTON.n; u.aretes.material.color.setHSL((t * 0.08 + u.h) % 1, 1, 0.6).multiplyScalar((1.3 + 1.6 * Math.max(0, l) + (presse ? 1.5 : 0)) * jour.x); }
  // 3. Convoyeur : la chaîne avance de r·angle, exactement comme les dents des roues
  avance += 0.035 * dt;
  for (let i = 0; i < 2; i++) P.roues.setMatrixAt(i, m4.compose(v3.set((i ? 1 : -1) * RAIL.l, RAIL.z, -RAIL.y), q4.setFromAxisAngle(HAUT, avance / RAIL.r), un));
  for (let i = 0; i < RAIL.maillons; i++) { surRail(avance + (i + .5) * LONGUEUR / RAIL.maillons); P.maillons.setMatrixAt(i, m4.compose(v3.set(pt[0], RAIL.z, -(RAIL.y + pt[1])), q4.setFromAxisAngle(HAUT, pt[2]), un)); }
  for (let i = 0; i < RAIL.boites; i++) { surRail(avance + (i * 11 + .5) * LONGUEUR / RAIL.maillons); const z = -(RAIL.y + pt[1]), bal = Math.sin(t * 2.6 + i * 1.7) * 0.035;
    P.crochets.setMatrixAt(i, m4.compose(v3.set(pt[0], RAIL.z, z), q4.setFromAxisAngle(HAUT, pt[2]), un));
    q4.setFromEuler(eul.set(bal * .5, pt[2], bal, 'YXZ')); v3.set(0, -0.084, 0).applyQuaternion(q4).add(v3b.set(pt[0], RAIL.z - 0.032, z)); P.colis.setMatrixAt(i, m4.compose(v3, q4, un)); }
  P.roues.instanceMatrix.needsUpdate = P.maillons.instanceMatrix.needsUpdate = P.crochets.instanceMatrix.needsUpdate = P.colis.instanceMatrix.needsUpdate = true;
  // 4. Trajet vers la niche
  let e = 0;
  if (depart) { e = vol.vers(1, dt); const o = depart.o, k = Math.min(1, e), s = depart.s + (1 - depart.s) * k; o.visible = true; o.position.set(depart.x + (NICHE.x - depart.x) * k, depart.y + (NICHE.y - depart.y) * k + Math.sin(Math.PI * k) * 0.13, depart.z + (NICHE.z - depart.z) * k); o.rotation.y = depart.r * (1 - k) + Math.PI * 2 * k; o.scale.setScalar(s); if (e > 0.985) passer(); }
  // 5. Toupies : rotation propre et précession ; celle de la niche s'efface devant la boîte
  for (let i = 0; i < 3; i++) { const x = P.demos[i], pr = x.sens * t * 1.1 + x.ph; x.axe.rotation.set(Math.cos(pr) * 0.07, 0, Math.sin(pr) * 0.07); x.o.rotation.y += x.sens * 13 * dt; if (i === 2) { const s = x.ech * Math.max(0, 1 - e * 2.5); x.axe.visible = s > 0.01; if (x.axe.visible) x.axe.scale.setScalar(s); } }
  // 6. Voleur : se cache vite, ressort lentement
  if (P.voleur) { const q = P.voleur, c = (t % 13) / 13, cache = survol || choix || depart; q.h.w = cache ? 15 : 4.5; const h = q.h.vers(cache ? -0.05 : c > .25 && c < .75 ? 0.125 : c > .16 && c <= .25 ? 0.035 : -0.05, dt); q.s.visible = h > -0.045; if (q.s.visible) { q.s.position.y = h; q.s.rotation.y = 0.35 + Math.sin(t * 1.3) * 0.25; q.mx.update(dt); } }
  // 7. Lumières : le magasin s'allume en entrant (lampes, tubes, puis enseigne), et baisse pendant le trajet vers la niche
  const j = Math.max(0, jour.vers(depart ? 1 - 0.75 * Math.max(0, (e - 0.55) / 0.45) : 1, dt)); P.mMat.color.setScalar(CLAIR * j); if (LEGER) P.mVernis.color.setScalar(CLAIR * j); else P.mVernis.emissiveIntensity = CLAIR * j;
  for (let i = 0; i < 4; i++) P.lampes[i].l.intensity = P.lampes[i].i * j; P.metal.envMapIntensity = 1.25 * j; P.jouet.envMapIntensity = 1.1 * j;
  P.tubes.color.setScalar(calme.matches || age > 0.42 ? Math.max(j, 0.35) : age < 0.16 ? 0.05 : age < 0.22 ? 0.8 : age < 0.28 ? 0.1 : 0.7);
  tRate -= dt; if (tRate < -0.5) tRate = 6 + Math.random() * 7; const rate = !calme.matches && (age < 0.45 || (age < 0.75 && Math.sin(age * 60) > 0) || (tRate < 0 && Math.sin(tRate * 70) > 0.2)); P.enseigne.color.copy(P.enseigne.userData.c).multiplyScalar(rate ? 0.2 : Math.max(j, 0.35));
  if (P.poussiere) { const q = P.poussiere.geometry.attributes.position, A = q.array; for (let i = 0; i < A.length; i += 3) { A[i] += Math.sin(t * .4 + i) * dt * .006; A[i + 1] += dt * 0.006; if (A[i + 1] > .5) A[i + 1] = 0; } q.needsUpdate = true; }
  P.g.updateMatrixWorld(true); camera(dt, t); if (souris.bouge && !depart) viser(); // après la caméra : l’atelier la bouge aussi
}

// ---------------------------------------------------------------- caméra
// Place libre à l'écran (à droite du panneau sur PC, au-dessus sur téléphone) : relue seulement quand elle change, pas à chaque image
const place = { W: 1, H: 1, fx: 0, fy: 0, x0: 0, x1: 1, y0: 0, y1: 1, pc: true };
function mesurer() {
  const W = innerWidth, H = innerHeight, pc = W > 720, r = document.querySelector('#boutiqueMeta .panneau')?.getBoundingClientRect(), ok = r && r.width;
  Object.assign(place, { W, H, pc, x0: pc && ok ? r.right + 12 : 0, x1: W, y0: pc ? 72 : 6, y1: !pc && ok ? Math.min(H, r.top + 10) : H - 6 });
}
addEventListener('resize', () => { if (boutique3dActive()) mesurer(); });
{ const e = document.querySelector('#boutiqueMeta .panneau'); if (e && globalThis.ResizeObserver) new ResizeObserver(() => { if (boutique3dActive()) mesurer(); }).observe(e); }
const but = { x: 0, y: 0, z: 0, d: 1, el: 0 };
function butCamera() {
  const { W, H, pc } = place, fx = (place.x1 - place.x0) / W, fy = Math.max(.15, (place.y1 - place.y0) / H), demi = Math.tan(THREE.MathUtils.degToRad(VUE.fov / 2)), haut = pc ? VUE.haut : VUE.hautTel;
  but.d = Math.max((pc ? VUE.demiL : VUE.demiLTel) / (demi * (W / H) * fx), (haut - VUE.bas) / 2 / (demi * fy)) + 0.13; but.x = but.z = 0; but.y = (haut + VUE.bas) / 2 - 0.02; but.el = VUE.elev;
  if (depart) { but.x = NICHE.x; but.y = NICHE.y + 0.11; but.z = NICHE.z; but.d = Math.max(0.62, but.d * 0.42); but.el = 0.16; }
  else { const id = choix || survol, f = choix ? 1 : survol ? 0.10 : 0; if (id) { const c = id === 'carton'; but.x += ((c ? CARTON.x : PAQUET.x) - but.x) * f; but.y += ((c ? 0.12 : 0.09) - but.y) * f; but.d *= 1 - f * 0.30; } }
  return but;
}
const centre = { x: 0, y: 0 }; // point de l'écran où se place le sujet
function viserCentre() {
  if (depart) { centre.x = place.pc ? place.W / 2 + 40 : place.W / 2; centre.y = place.H * (place.pc ? 0.52 : 0.44); }
  else if (choix && place.fx) { centre.x = place.fx; centre.y = place.fy; }
  else { centre.x = (place.x0 + place.x1) / 2; centre.y = (place.y0 + place.y1) / 2; }
}
function camera(dt, t) {
  viserCentre(); const ox = cam.ox.vers(centre.x, dt), oy = cam.oy.vers(centre.y, dt);
  const b = butCamera(), vie = calme.matches || depart ? 0 : 1, sx = Math.abs(souris.x) > 1 ? 0 : souris.x, sy = Math.abs(souris.y) > 1 ? 0 : souris.y;
  const x = POSITION_BOUTIQUE.x + cam.x.vers(b.x, dt), y = POSITION_BOUTIQUE.y + cam.y.vers(b.y, dt), z = POSITION_BOUTIQUE.z + cam.z.vers(b.z, dt), d = cam.d.vers(b.d, dt), az = cam.az.vers(vie * (sx * 0.10 + Math.sin(t * 0.25) * 0.025), dt), el = cam.el.vers(b.el - vie * sy * 0.04, dt), { W, H } = place;
  vitrineCam.fov = VUE.fov; vitrineCam.aspect = W / H; vitrineCam.position.set(x + Math.sin(az) * Math.cos(el) * d, y + Math.sin(el) * d, z + Math.cos(az) * Math.cos(el) * d); vitrineCam.lookAt(v3.set(x, y, z));
  vitrineCam.setViewOffset(W, H, W / 2 - ox, H / 2 - oy, W, H); vitrineCam.updateMatrixWorld();
}
export const etatBoutique3d = () => P;
export const mouvement = () => ({ survol, appui, choix, depart: !!depart, vol: vol.x, cam: vitrineCam.position.toArray(), jour: jour.x });
