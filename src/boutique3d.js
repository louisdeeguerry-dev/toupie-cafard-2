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
//   jouerScene(scene ou null)               prête le magasin à une scène (l'ouverture des boîtes : src/ouverture-niche.js)
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { renderer, vitrine, vitrineCam, cadrer, resolutionBoutique, ratioNormal } from './scene.js';
import { PRODUITS, POSITION_BOUTIQUE } from './magasin3d.js';
import { creerCoffret, dessinerImage, PRIX_CUITS } from './boites3d.js';

export const COUCHE = 6; const PREPA = 7, reglages = globalThis.__BOUTIQUE_3D || {};
export const LEGER = reglages.leger ?? matchMedia('(pointer: coarse)').matches; // téléphone : images de 1024, comptoir sans reflets, pas de poussière
export const calme = matchMedia('(prefers-reduced-motion: reduce)');
// 27/12 (boutique sur téléphone, Louis : « un angle de vue plus large pour voir vraiment tout », image de meilleure qualité) :
// vue élargie jusqu'à l'enseigne, panneau en tiroir plus bas qu'on remonte du doigt, image à la résolution de l'écran et grandes images
// du magasin sur les téléphones assez puissants, avec repli automatique si l'image ralentit. __BOUTIQUE_TEL_AVANT : tout comme avant.
export const TEL_AVANT = !!globalThis.__BOUTIQUE_TEL_AVANT; // 27/12 : boutique sur téléphone. globalThis.__BOUTIQUE_TEL_AVANT = true : ancien cadrage, ancien panneau, ancienne résolution
const DPR = window.devicePixelRatio || 1, NETTE = !TEL_AVANT && matchMedia('(pointer: coarse)').matches && DPR > 1, PETIT = (navigator.deviceMemory || 8) <= 4; // petit : 4 Go de mémoire ou moins
const V = new URL(import.meta.url).searchParams.get('v') || '26-12';
// Cotes communes avec boutique.py (vue de dessus : x à droite, y vers le fond ; en 3D z = −y)
const LIGNE = -0.015, PAQUET = { x: -0.155, n: 34 }, CARTON = { x: 0.15, n: 50 }, PIGNON = { x: -0.0225, n: 19, r: 0.030 };
const MANIVELLE = { x: -0.0225, y: 0.085, r: 0.020 }, BIELLE = 0.1;
const RAIL = { l: 0.4477, r: 0.10, y: 0.30, z: 0.50, maillons: 77, boites: 7 };
const VUE = { fov: 30, elev: 0.215, demiL: 0.345, demiLTel: 0.325, bas: -0.085, haut: 0.665, hautTel: 0.33, basEtal: -0.215, hautEtal: 0.655, basTelEtal: -0.225, hautTelEtal: 0.29 };
if (!TEL_AVANT) Object.assign(VUE, { demiLTel: 0.30, hautTel: 0.70, hautTelEtal: 0.70 }); // téléphone (27/12) : de l'étal à l'enseigne // …Etal : marché noir ouvert, le tiroir sort sous le comptoir
export const NICHE = { x: 0, y: -0.024, z: -0.725 }, CLAIR = 1.5;

let P = null, actif = false, chargement = null, survol = null, appui = null, choix = null, scene = null, avance = 0, age = 0, tRate = 5;
// 27/12 : étal du marché noir (src/etalNoir.js), chargé seulement marché ouvert et boutique ouverte. main.js donne la lecture de l'étal du jour.
let lireEtal = null, etal = null, etalDemande = false, tEtal = 0; export const brancherEtal = f => { lireEtal = f; }; export const versCarteMarche = () => etal?.versCarte(pointEtal); document.addEventListener('marche-decouvrir', () => setTimeout(() => { tEtal = 0; })); let pointEtal = null; // 27/12 : là où l'étal a été touché (la case visée se découvre)
function suivreEtal(dt) {
  if ((tEtal -= dt) > 0) return; tEtal = 0.5; const e = lireEtal?.() || null;
  if (e && !etal && !etalDemande) { etalDemande = true; import('./etalNoir.js').then(m => { etal = m; tEtal = 0; m.entrer(); }).catch(x => console.warn('étal du marché noir indisponible', x)); }
  etal?.regler(P, e);
}
const aPreparer = []; export const ajouterAPreparer = f => aPreparer.push(f); // f(P) : ajoute ses objets à P.g avant la préparation
const souris = { x: 9, y: 9, bouge: false };
// Ressort exact et stable ; z = 1 : aucun rebond, z < 1 : léger rebond. Position et vitesse restent continues quand le but change.
export class Ressort {
  constructor(x, w, z = 1) { this.x = x; this.v = 0; this.w = w; this.z = z; }
  poser(x) { this.x = x; this.v = 0; }
  vers(but, dt) { const w = calme.matches ? 30 : this.w; for (let h; dt > 1e-6; dt -= h) { h = Math.min(dt, 0.008); this.v += (w * w * (but - this.x) - 2 * this.z * w * this.v) * h; this.x += this.v * h; } return this.x; }
}
const cam = { x: new Ressort(0, 5.5), y: new Ressort(0, 5.5), z: new Ressort(0, 5.5), d: new Ressort(1, 5), az: new Ressort(0, 4.5), el: new Ressort(0.2, 4.5), ox: new Ressort(0, 5.5), oy: new Ressort(0, 5.5) }, jour = new Ressort(0, 6);
// Rend la main au navigateur dès que 5 ms sont passées (jamais pour rien) : à l'accueil on attend un moment libre ; déjà dans la boutique, on se dépêche
let repris = 0;
const libre = async () => { if (performance.now() - repris < 5) return; await new Promise(f => (actif || !globalThis.requestIdleCallback ? setTimeout(f, 0) : requestIdleCallback(() => f(), { timeout: 40 }))); repris = performance.now(); };
export const souffle = libre;

const canevas = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// La petite boîte du convoyeur : une seule image (face, côté, dessus) et un seul appel de dessin
function boite(map, l, h, p) {
  const L = 297, H = 365, zone = { f: [0, 0, 192, 260], c: [192, 0, 105, 260], d: [0, 260, 192, 105] }, geo = new THREE.BoxGeometry(l, h, p), uv = geo.attributes.uv;
  ['c', 'c', 'd', 'd', 'f', 'f'].forEach((k, i) => { const [x, y, w, e] = zone[k]; for (let j = i * 4; j < i * 4 + 4; j++) uv.setXY(j, (x + uv.getX(j) * w) / L, (y + (1 - uv.getY(j)) * e) / H); });
  geo.translate(0, h / 2, 0); geo.clearGroups(); return { geo, mat: new THREE.MeshStandardMaterial({ map, roughness: 0.38, metalness: 0.05, envMapIntensity: 0.7 }) };
}
const neon = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });

async function construire() {
  const base = 'assets/boutique/', tl = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); // décodage hors du fil principal
  const image = async n => { const t = new THREE.Texture(await tl.loadAsync(`${base}${n}${LEGER ? '-1024' : ''}.webp?v=${V}`)); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = LEGER ? 2 : 8; t.needsUpdate = true; return t; };
  const cuits = PRODUITS.paquet.prix === PRIX_CUITS.paquet && PRODUITS.carton.prix === PRIX_CUITS.carton, emballage = async (id, stock) => { // image rangée ; si un prix a changé : dessinée sur place
    const nom = stock ? 'stock' : id, t = new THREE.Texture(cuits ? await tl.loadAsync(`${base}emballage-${nom}.webp?v=${V}`) : await dessinerImage(id, LEGER ? 384 : 512, stock, libre)); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [glb, glbBoites, imMat, imVernis, imColis, gob] = await Promise.all([new GLTFLoader().loadAsync(`${base}boutique.glb?v=${V}`), new GLTFLoader().loadAsync(`${base}boites.glb?v=${V}`), image('magasin-mat'), image('magasin-vernis'), emballage('convoyeur', false).then(t => t), new GLTFLoader().loadAsync('assets/modeles/gobelin-voleur-v3.glb?v=' + V).catch(() => null)]);
  const g = new THREE.Group(); g.position.copy(POSITION_BOUTIQUE);
  const M = {}, liste = [], v = new THREE.Vector3(); for (const q of [glb, glbBoites]) { q.scene.updateMatrixWorld(true); q.scene.traverse(o => { if (o.isMesh) liste.push(o); }); }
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
  const coffrets = {}, laque = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.62, roughness: 0.27, envMapIntensity: 1.2 });
  for (const [id, pl] of [['paquet', plP], ['carton', plC]]) {
    await libre(); const c = coffrets[id] = await creerCoffret(id, M, laque, emballage, libre), m = new THREE.Mesh(c.ferme.image, c.imageMat.clone());
    m.add(new THREE.Mesh(c.ferme.metal, laque)); g.add(c.g);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(c.L * 1.35, c.P * 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false })); o.position.y = 0.0172;
    m.userData = { produit: id, dim: [c.L, c.H, c.P], ombre: o, leve: new Ressort(0, 13, 0.6), taille: new Ressort(1, 17, 0.55) }; pl.add(m, o); produits.push(m);
  }
  // Convoyeur : deux roues, la chaîne, les crochets et les boîtes livrées, tous regroupés
  const lot = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); return m; };
  const petite = boite(imColis, 0.062, 0.084, 0.034); await libre();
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
  const p = { g, mMat, mVernis, tubes, enseigne, metal, laque, jouet, lampes, plP, plC, pignon, manivelle, bielle, produits, coffrets, formes: { coffre: M.coffre.geometry }, roues, maillons, crochets, colis, demos, voleur, poussiere };
  for (const f of aPreparer) await f(p);
  g.traverse(o => { o.layers.set(COUCHE); if (o.isLight) o.layers.enable(PREPA); });

  await envoyer(g, g); return p;
}

// Compile les matières (en parallèle si le navigateur sait le faire), puis envoie formes et images à la carte graphique, un objet par moment libre
// hote : le groupe à mettre dans la vitrine le temps de la préparation ; parBloc : un seul envoi pour tout l'objet (petites pièces)
export async function envoyer(hote, racine, parBloc = false) {
  const r = globalThis.__tc2Perf?.() || {}, cran = r.qualite === 'auto' ? r.cranAuto : 'haute', halo = r.halo !== false && (cran === 'haute' || cran === 'moyenne');
  const cam0 = vitrineCam.clone(), cible = new THREE.WebGLRenderTarget(4, 4, halo ? { type: THREE.HalfFloatType } : {}), dessins = []; cam0.layers.set(PREPA); cam0.clearViewOffset();
  racine.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) dessins.push(o); });
  const pendant = f => { const av = renderer.getRenderTarget(), hook = vitrine.onBeforeRender; vitrine.onBeforeRender = () => {}; const la = hote.parent === vitrine; if (!la) vitrine.add(hote); try { renderer.setRenderTarget(halo ? cible : null); return f(); } finally { renderer.setRenderTarget(av); vitrine.onBeforeRender = hook; if (!la) hote.removeFromParent(); } };
  const images = new Set(), vues = new Set(); for (const o of dessins) for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k]?.image) images.add(m[k]);
  for (const i of images) { await libre(); renderer.initTexture(i); }
  // une matière à la fois, et seulement les nôtres (compiler toute la vitrine reprendrait aussi celles de l'accueil)
  const attentes = []; for (const o of dessins) { const m = o.material; if (vues.has(m) && !o.isInstancedMesh && !o.isSkinnedMesh) continue; vues.add(m); await libre(); attentes.push(pendant(() => renderer.compileAsync(o, cam0, vitrine)).catch(() => {})); }
  await Promise.all(attentes);
  if (halo) for (const lot of parBloc ? [dessins] : dessins.map(o => [o])) { await libre(); const caches = [], f = lot.map(o => o.frustumCulled); for (const o of lot) { o.layers.enable(PREPA); o.frustumCulled = false; for (let q = o; q; q = q.parent) if (!q.visible) { q.visible = true; caches.push(q); } }
    pendant(() => renderer.render(vitrine, cam0)); for (const q of caches) q.visible = false; lot.forEach((o, i) => { o.layers.disable(PREPA); o.frustumCulled = f[i]; }); }
  cible.dispose();
}

export const preparerBoutique3d = () => (chargement ||= construire().then(p => { P = p; if (actif && !retenu) entrer(); return p; }).catch(e => { chargement = null; throw e; }));
// ---------------------------------------------------------------- netteté sur téléphone (27/12)
// Entrée : résolution de l'écran (plafond 3, ou 2 si 4 Go de mémoire ou moins) au lieu de celle du réglage graphique (1 en « moyenne »).
// Une fois l'image stable et fluide : grandes images du magasin (2048 au lieu de 1024), chargées après coup, sans bloquer l'entrée.
// Si l'image ralentit (moyenne au-dessus de 22 ms) : on rend d'abord les grandes images, puis la résolution baisse par paliers jusqu'au
// réglage normal ; le plafond atteint reste retenu pour les prochaines entrées.
const net = { r: 0, plafond: Math.min(DPR, PETIT ? 2 : 3), n: 0, somme: 0, avant: 0, grandes: null, essai: false, lent: false };
export const boutiqueNette = () => net.r > 0;
export const netteteBoutique = () => ({ r: net.r, plafond: net.plafond, grandes: !!net.grandes, essai: net.essai });
function netEntrer() { if (!NETTE) return; net.n = net.somme = net.avant = 0; net.r = net.plafond > ratioNormal() + 0.05 ? net.plafond : 0; resolutionBoutique(net.r); }
function netSortir() { if (!net.r) return; net.r = 0; resolutionBoutique(0); }
function netSuivre() {
  if (!net.r) return; const m = performance.now(), ecart = m - net.avant; net.avant = m;
  if (age < 1.2 || ecart > 250) { net.n = net.somme = 0; return; } // entrée de la caméra, onglet caché
  net.somme += ecart; if (++net.n < 45) return; const moy = net.somme / net.n; net.n = net.somme = 0;
  if (moy > 22) {
    if (net.grandes) return petitesImages();
    net.plafond = Math.round(net.r * 0.75 * 100) / 100; net.r = net.plafond > ratioNormal() + 0.05 ? net.plafond : 0; resolutionBoutique(net.r); return;
  }
  if (moy < 18 && !net.essai && !PETIT && age > 2.5) grandesImages();
}
const cartesMagasin = () => [[P.mMat, 'map'], [P.mVernis, P.mVernis.map ? 'map' : 'emissiveMap']];
async function grandesImages() {
  net.essai = true; const tl = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const ims = await Promise.all(['magasin-mat', 'magasin-vernis'].map(n => tl.loadAsync(`assets/boutique/${n}.webp?v=${V}`))).catch(() => null);
  if (!ims || !net.r || !P) return ims?.forEach(i => i.close?.());
  net.grandes = cartesMagasin().map(([m, k], i) => { const a = m[k], t = new THREE.Texture(ims[i]); t.colorSpace = a.colorSpace; t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; m[k] = t; renderer.initTexture(t); a.dispose(); return a; }); // a : la petite, gardée pour un repli
}
function petitesImages() { if (!net.grandes) return; cartesMagasin().forEach(([m, k], i) => { const g = m[k]; m[k] = net.grandes[i]; g.dispose(); g.image.close?.(); }); net.grandes = null; }

function entrer() {
  netEntrer(); deplierTiroir(false); tEtal = 0; suivreEtal(0); etal?.entrer(); vitrine.add(P.g); age = 0; mesurer(); choix = scene = survol = appui = null; jour.poser(0); const b = butCamera(); // les lampes s'allument pendant que la caméra entre
  viserCentre(); cam.ox.poser(centre.x); cam.oy.poser(centre.y); cam.x.poser(b.x); cam.y.poser(b.y + 0.02); cam.z.poser(b.z); cam.d.poser(b.d * (calme.matches ? 1 : 1.32)); cam.az.poser(calme.matches ? 0 : -0.24); cam.el.poser(b.el + (calme.matches ? 0 : 0.12));
  for (const m of P.produits) m.visible = m.userData.ombre.visible = true;
}
export function boutique3d(oui) {
  if (!!oui === actif) return; actif = !!oui;
  if (actif) { preparerBoutique3d(); if (P && !retenu) entrer(); return; }
  P?.g.removeFromParent(); scene?.quitter?.(); scene = null; survol = appui = choix = null; netSortir(); deplierTiroir(false);
  if (vitrineCam.layers.mask === 1 << COUCHE) vitrineCam.layers.set(0); // l'accueil a déjà pu prendre la caméra pour sa propre vitrine
  cadrer();
}
export const boutique3dActive = () => actif && !!P && !retenu;
// L'ancienne ouverture est à l'écran (magasin pas encore prêt) : le magasin attend qu'elle soit finie pour entrer
let retenu = false; export function retenir(oui) { if (retenu === oui) return; retenu = oui; if (!oui && actif && P) entrer(); }

// ---------------------------------------------------------------- gestes
export const pointer = (x, y) => { souris.x = x; souris.y = y; souris.bouge = true; };
const vuChoix = { id: null, t: -1e9 }; export const dernierChoix = () => choix || (performance.now() - vuChoix.t < 400 ? vuChoix.id : null); // le produit qu'on vient d'acheter, même si sa fenêtre vient de se fermer
export const survoler = id => { survol = id; };
export const appuyer = id => { if (!boutique3dActive() || scene?.maitre) return null; if (id === undefined) { viser(); id = survol; } return appui = id; };
export const relacher = doigt => { appui = null; if (doigt) { survol = null; souris.x = souris.y = 9; souris.bouge = false; } };
export const choisir = id => {
  if (id || choix) { vuChoix.id = id || choix; vuChoix.t = performance.now(); } if (scene?.maitre) return; choix = id; if (!id) return;
  const r = document.getElementById('achatPaquet')?.getBoundingClientRect(); // la boîte choisie se place dans la zone que la fenêtre laisse libre
  if (r?.width) { place.fx = place.pc ? (r.right + place.W) / 2 : place.W / 2; place.fy = place.pc ? place.H / 2 : Math.max(70, r.top * 0.55); }
};
// Une scène emprunte le magasin : { maj(dt, t), maitre (vrai tant qu'elle tient la caméra), camera(but, place), centre(centre, place), jour, lampe, tube, niche (0…1 : place prise dans la niche), finie, quitter() }
export function jouerScene(s) { scene = s; if (s) { survol = appui = choix = null; } }
export const produitDe = id => P.produits.find(q => q.userData.produit === id);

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
function viser() { souris.bouge = false; touches.length = 0; ray.setFromCamera(ndc.set(souris.x, souris.y), vitrineCam); ray.intersectObjects(P.produits, false, touches); const z = etal?.zone(); if (z) ray.intersectObject(z, false, touches); survol = touches[0]?.object.userData.produit || null; pointEtal = survol === 'marche' ? touches.find(h => h.object === z)?.point.clone() || null : null; }

export function majBoutique3d(dt, t) {
  if (!boutique3dActive()) return;
  netSuivre(); vitrineCam.layers.set(COUCHE); dt = Math.min(Math.max(dt, 0), 0.05); age += dt;
  // 1. Manivelle → bielle → pignon → plateaux (angles exacts : quadrilatère articulé, puis rapports de dents)
  const a = t * 0.75, qx = MANIVELLE.x + MANIVELLE.r * Math.cos(a), qy = MANIVELLE.y + MANIVELLE.r * Math.sin(a), dx = qx - PIGNON.x, dy = qy - LIGNE, d = Math.hypot(dx, dy);
  const b = Math.atan2(dy, dx) - Math.acos(THREE.MathUtils.clamp((d * d + PIGNON.r ** 2 - BIELLE ** 2) / (2 * d * PIGNON.r), -1, 1)), ax = PIGNON.x + PIGNON.r * Math.cos(b), ay = LIGNE + PIGNON.r * Math.sin(b);
  P.manivelle.rotation.y = a; P.pignon.rotation.y = b; P.bielle.position.set(qx, 0, -qy); P.bielle.rotation.y = Math.atan2(ay - qy, ax - qx);
  P.plP.rotation.y = -b * PIGNON.n / PAQUET.n; P.plC.rotation.y = -b * PIGNON.n / CARTON.n + Math.PI / CARTON.n;
  // 2. Vedettes : appui = la boîte s'enfonce tout de suite ; survol ou choix = elle se soulève et s'éclaire
  const S0 = scene?.maitre; // pendant une ouverture, le comptoir se vide pour laisser voir la niche ; il est regarni à la fin
  for (let i = 0; i < 2; i++) { const m = P.produits[i], u = m.userData, vise = !scene?.maitre && (survol === u.produit || choix === u.produit), presse = appui === u.produit, l = u.leve.vers(presse ? 0 : vise ? 1 : 0, dt);
    m.position.y = 0.017 + Math.max(0, l) * 0.015; m.scale.setScalar(Math.max(0.001, u.taille.vers(S0 ? 0 : presse ? 0.92 : vise ? 1.07 : 1, dt))); u.ombre.scale.setScalar(Math.max(0.001, Math.min(1, u.taille.x))); if (i) m.rotation.y = -Math.PI / CARTON.n; m.material.emissiveIntensity = (0.12 + 0.3 * Math.max(0, l) + (presse ? 0.35 : 0)) * jour.x; }
  // 3. Convoyeur : la chaîne avance de r·angle, exactement comme les dents des roues
  avance += 0.035 * dt;
  for (let i = 0; i < 2; i++) P.roues.setMatrixAt(i, m4.compose(v3.set((i ? 1 : -1) * RAIL.l, RAIL.z, -RAIL.y), q4.setFromAxisAngle(HAUT, avance / RAIL.r), un));
  for (let i = 0; i < RAIL.maillons; i++) { surRail(avance + (i + .5) * LONGUEUR / RAIL.maillons); P.maillons.setMatrixAt(i, m4.compose(v3.set(pt[0], RAIL.z, -(RAIL.y + pt[1])), q4.setFromAxisAngle(HAUT, pt[2]), un)); }
  for (let i = 0; i < RAIL.boites; i++) { surRail(avance + (i * 11 + .5) * LONGUEUR / RAIL.maillons); const z = -(RAIL.y + pt[1]), bal = Math.sin(t * 2.6 + i * 1.7) * 0.035;
    P.crochets.setMatrixAt(i, m4.compose(v3.set(pt[0], RAIL.z, z), q4.setFromAxisAngle(HAUT, pt[2]), un));
    q4.setFromEuler(eul.set(bal * .5, pt[2], bal, 'YXZ')); v3.set(0, -0.084, 0).applyQuaternion(q4).add(v3b.set(pt[0], RAIL.z - 0.032, z)); P.colis.setMatrixAt(i, m4.compose(v3, q4, un)); }
  P.roues.instanceMatrix.needsUpdate = P.maillons.instanceMatrix.needsUpdate = P.crochets.instanceMatrix.needsUpdate = P.colis.instanceMatrix.needsUpdate = true;
  // 4. Scène en cours (ouverture des boîtes)
  if (scene) { scene.maj(dt, t); if (scene.finie) scene = null; }
  const S = scene, e = S ? S.niche : 0;

  // 5. Toupies : rotation propre et précession ; celle de la niche s'efface devant la boîte
  for (let i = 0; i < 3; i++) { const x = P.demos[i], pr = x.sens * t * 1.1 + x.ph; x.axe.rotation.set(Math.cos(pr) * 0.07, 0, Math.sin(pr) * 0.07); x.o.rotation.y += x.sens * 13 * dt; if (i === 2) { const s = x.ech * Math.max(0, 1 - e * 2.5); x.axe.visible = s > 0.01; if (x.axe.visible) x.axe.scale.setScalar(s); } }
  // 6. Voleur : se cache vite, ressort lentement
  if (P.voleur) { const q = P.voleur, c = (t % 13) / 13, etalVu = survol === 'marche' && !choix && !S, cache = !etalVu && (survol || choix || S); q.h.w = cache ? 15 : etalVu ? 9 : 4.5; const h = q.h.vers(cache ? -0.05 : etalVu ? 0.125 : c > .25 && c < .75 ? 0.125 : c > .16 && c <= .25 ? 0.035 : -0.05, dt); q.s.visible = h > -0.045; if (q.s.visible) { q.s.position.y = h; q.s.rotation.y = 0.35 + Math.sin(t * 1.3) * 0.25; q.mx.update(dt); } }
  // 7. Lumières : le magasin s'allume en entrant (lampes, tubes, puis enseigne), et baisse pendant le trajet vers la niche
  const j = Math.max(0, jour.vers(S ? S.jour : 1, dt)), lj = S ? S.lampe : j; P.mMat.color.setScalar(CLAIR * j); if (LEGER) P.mVernis.color.setScalar(CLAIR * j); else P.mVernis.emissiveIntensity = CLAIR * j;
  for (let i = 0; i < 4; i++) P.lampes[i].l.intensity = P.lampes[i].i * lj; P.metal.envMapIntensity = 1.25 * j; P.laque.envMapIntensity = 1.2 * lj; P.jouet.envMapIntensity = 1.1 * j;
  P.tubes.color.setScalar(calme.matches || age > 0.42 ? (S ? S.tube : Math.max(j, 0.35)) : age < 0.16 ? 0.05 : age < 0.22 ? 0.8 : age < 0.28 ? 0.1 : 0.7);
  tRate -= dt; if (tRate < -0.5) tRate = 6 + Math.random() * 7; const rate = !calme.matches && (age < 0.45 || (age < 0.75 && Math.sin(age * 60) > 0) || (tRate < 0 && Math.sin(tRate * 70) > 0.2)); P.enseigne.color.copy(P.enseigne.userData.c).multiplyScalar(rate ? 0.2 : Math.max(j, 0.35));
  if (P.poussiere) { const q = P.poussiere.geometry.attributes.position, A = q.array; for (let i = 0; i < A.length; i += 3) { A[i] += Math.sin(t * .4 + i) * dt * .006; A[i + 1] += dt * 0.006; if (A[i + 1] > .5) A[i + 1] = 0; } q.needsUpdate = true; }
  suivreEtal(dt); etal?.maj(dt, t, S ? S.tube : j, survol === 'marche', appui === 'marche'); // 27/12 : marché noir
  P.g.updateMatrixWorld(true); camera(dt, t); if (souris.bouge && !S?.maitre) viser(); // après la caméra : l’atelier la bouge aussi
}

// ---------------------------------------------------------------- caméra
// Place libre à l'écran (à droite du panneau sur PC, au-dessus sur téléphone) : relue seulement quand elle change, pas à chaque image
const place = { W: 1, H: 1, fx: 0, fy: 0, x0: 0, x1: 1, y0: 0, y1: 1, pc: true };
function mesurer() {
  const W = innerWidth, H = innerHeight, pc = W > 720, r = document.querySelector('#boutiqueMeta .panneau')?.getBoundingClientRect(), ok = r && r.width;
  // téléphone (27/12) : la 3D va de l'encoche au haut du tiroir REPLIÉ (le déplier couvre le comptoir sans bouger la caméra)
  const haut = !pc && tiroir.sondes ? tiroir.sondes.encoche.offsetHeight + 8 : 6, bord = !pc && ok ? (tiroir.sondes ? r.bottom - tiroir.sondes.replie.offsetHeight : r.top) : 0;
  Object.assign(place, { W, H, pc, x0: pc && ok ? r.right + 12 : 0, x1: W, y0: pc ? 72 : haut, y1: !pc && ok ? Math.min(H, bord + 10) : H - 6 });
}
// Le tiroir du téléphone : replié, il montre l'en-tête et les deux boîtes avec leurs prix ; on le remonte du doigt (poignée, ou en
// faisant défiler son contenu) ; on le redescend par la poignée ou en tirant vers le bas quand il est tout en haut. Sans effet sur PC (CSS).
const tiroir = { sondes: null, el: null, y: 0, haut: false };
export function deplierTiroir(oui) { const e = tiroir.el; if (!e || e.classList.contains('bt-deplie') === !!oui) return; e.classList.toggle('bt-deplie', !!oui); e.querySelector('.bt-poignee')?.setAttribute('aria-expanded', String(!!oui)); if (!oui) e.scrollTop = 0; }
{ const e = document.querySelector('#boutiqueMeta .panneau'), ecran = document.getElementById('boutiqueMeta');
  if (e && ecran && !TEL_AVANT) {
    tiroir.el = e; e.classList.add('bt-tiroir'); ecran.classList.add('bt-vue');
    const p = document.createElement('button'); p.type = 'button'; p.className = 'bt-poignee'; p.setAttribute('aria-label', 'Agrandir ou réduire le panneau'); p.setAttribute('aria-expanded', 'false'); e.prepend(p);
    tiroir.sondes = {}; for (const k of ['replie', 'encoche']) { const d = document.createElement('div'); d.className = 'bt-sonde-' + k; d.setAttribute('aria-hidden', 'true'); ecran.append(d); tiroir.sondes[k] = d; }
    p.addEventListener('pointerdown', ev => { tiroir.y = ev.clientY; });
    p.addEventListener('pointerup', ev => { const dy = ev.clientY - tiroir.y; deplierTiroir(Math.abs(dy) < 12 ? !e.classList.contains('bt-deplie') : dy < 0); });
    e.addEventListener('scroll', () => { if (e.scrollTop > 24) deplierTiroir(true); }, { passive: true });
    e.addEventListener('touchstart', ev => { tiroir.y = ev.touches[0].clientY; tiroir.haut = e.scrollTop <= 0; }, { passive: true });
    e.addEventListener('touchmove', ev => { if (tiroir.haut && ev.touches[0].clientY - tiroir.y > 50 && e.scrollTop <= 0) deplierTiroir(false); }, { passive: true });
  } }
addEventListener('resize', () => { if (boutique3dActive()) mesurer(); });
{ const e = document.querySelector('#boutiqueMeta .panneau'); if (e && globalThis.ResizeObserver) new ResizeObserver(() => { if (boutique3dActive()) mesurer(); }).observe(e); }
const but = { x: 0, y: 0, z: 0, d: 1, el: 0 };
function butCamera() {
  const { W, H, pc } = place, fx = (place.x1 - place.x0) / W, fy = Math.max(.15, (place.y1 - place.y0) / H), demi = Math.tan(THREE.MathUtils.degToRad(VUE.fov / 2)), e = etal?.place() || 0, bas = e ? (pc ? VUE.basEtal : VUE.basTelEtal) : VUE.bas, haut = pc ? (e ? VUE.hautEtal : VUE.haut) : e ? VUE.hautTelEtal : VUE.hautTel;
  but.d = Math.max((pc ? VUE.demiL : VUE.demiLTel) / (demi * (W / H) * fx), (haut - bas) / 2 / (demi * fy)) + 0.13; but.x = but.z = 0; but.y = (haut + bas) / 2 - 0.02; but.el = VUE.elev;
  if (scene?.maitre) scene.camera(but, place, demi);
  else { const id = choix || (survol === 'marche' ? null : survol), f = choix ? 1 : survol ? 0.10 : 0; if (id) { const c = id === 'carton'; but.x += ((c ? CARTON.x : PAQUET.x) - but.x) * f; but.y += ((c ? 0.12 : 0.09) - but.y) * f; but.d *= 1 - f * 0.30; } }
  return but;
}
const centre = { x: 0, y: 0 }; // point de l'écran où se place le sujet
function viserCentre() {
  if (scene?.maitre) scene.centre(centre, place);
  else if (choix && place.fx) { centre.x = place.fx; centre.y = place.fy; }
  else { centre.x = (place.x0 + place.x1) / 2; centre.y = (place.y0 + place.y1) / 2; }
}
function camera(dt, t) {
  viserCentre(); const ox = cam.ox.vers(centre.x, dt), oy = cam.oy.vers(centre.y, dt);
  const b = butCamera(), vie = calme.matches || scene?.maitre ? 0 : 1, sx = Math.abs(souris.x) > 1 ? 0 : souris.x, sy = Math.abs(souris.y) > 1 ? 0 : souris.y;
  const x = POSITION_BOUTIQUE.x + cam.x.vers(b.x, dt), y = POSITION_BOUTIQUE.y + cam.y.vers(b.y, dt), z = POSITION_BOUTIQUE.z + cam.z.vers(b.z, dt), d = cam.d.vers(b.d, dt), az = cam.az.vers(vie * (sx * 0.10 + Math.sin(t * 0.25) * 0.025), dt), el = cam.el.vers(b.el - vie * sy * 0.04, dt), { W, H } = place;
  vitrineCam.fov = VUE.fov; vitrineCam.aspect = W / H; vitrineCam.position.set(x + Math.sin(az) * Math.cos(el) * d, y + Math.sin(el) * d, z + Math.cos(az) * Math.cos(el) * d); vitrineCam.lookAt(v3.set(x, y, z)); if (scene?.maitre && scene.tremble) { vitrineCam.position.x += Math.sin(t * 71) * scene.tremble; vitrineCam.position.y += Math.sin(t * 57 + 1) * scene.tremble; }
  vitrineCam.setViewOffset(W, H, W / 2 - ox, H / 2 - oy, W, H); vitrineCam.updateMatrixWorld();
}
export const etatBoutique3d = () => P;
export const mouvement = () => ({ survol, appui, choix, scene: !!scene?.maitre, cam: vitrineCam.position.toArray(), jour: jour.x });
