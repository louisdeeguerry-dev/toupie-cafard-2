// La boutique en vraie 3D (maquette du 26/12/2026, étape 1) : un petit magasin de toupies, la nuit, noyer et néons.
// Décor fixe : outils/blender/boutique.py, lumière précalculée dans deux images (assets/boutique/). Rien ne s'éclaire en direct sauf ce qui bouge.
// Mécanique (règle 5) : une manivelle pousse une bielle, qui balance le pignon de 19 dents ; il entraîne les plateaux du petit paquet
// (34 dents) et du gros carton (50 dents), qui montrent leurs faces en restant lisibles. Au plafond, deux roues de 20 dents tirent la
// chaîne (77 maillons) qui apporte les boîtes. La niche du fond et son socle attendent l'ouverture des boîtes (étape 2).
// Pose dans le jeu, comme vitrineNeon.js : boutique3d(ecran === 'boutiqueMeta') dans allerA() ; majBoutique3d(dt, t) entre majAtelier et rendre().
// Pour l'instant, seule la page boutique-essai.html s'en sert.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { vitrine, vitrineCam, cadrer } from './scene.js';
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

let P = null, actif = false, chargement = null, entree = 0, survol = null, avance = 0;
const souris = { x: 0, y: 0, lx: 0, ly: 0 };

const canevas = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// Une boîte = une seule image (face, côté, dessus) et un seul appel de dessin
function boite(produit, l, h, p, taille) {
  const f = texture(produit, taille, Math.round(taille * h / l), 'face').image, c = texture(produit, Math.max(64, Math.round(taille * p / l)), Math.round(taille * h / l), 'cote').image, d = texture(produit, taille, Math.max(64, Math.round(taille * p / l)), 'dessus').image;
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
  const base = 'assets/boutique/', tl = new THREE.TextureLoader(), image = async n => { const t = await tl.loadAsync(`${base}${n}${LEGER ? '-1024' : ''}.webp?v=${V}`); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = LEGER ? 2 : 8; return t; };
  const [glb, imMat, imVernis, gob] = await Promise.all([new GLTFLoader().loadAsync(`${base}boutique.glb?v=${V}`), image('magasin-mat'), image('magasin-vernis'), new GLTFLoader().loadAsync('assets/modeles/gobelin-voleur-v3.glb?v=' + V).catch(() => null)]);
  const g = new THREE.Group(); g.position.copy(POSITION_BOUTIQUE);
  const M = {}; glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => { // positions rangées sur 14 bits dans le fichier : remises en mètres une fois pour toutes
    if (!o.isMesh) return; const q = o.geometry.attributes.position, p = new Float32Array(q.count * 3), v = new THREE.Vector3(); for (let i = 0; i < q.count; i++) v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld).toArray(p, 3 * i);
    o.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.geometry.computeBoundingSphere(); M[o.name] = new THREE.Mesh(o.geometry, o.material);
  });
  // Décor fixe : la lumière est déjà dans l'image
  M['decor-mat'].material = new THREE.MeshBasicMaterial({ map: imMat, color: new THREE.Color(1.5, 1.5, 1.5) });
  M['decor-vernis'].material = LEGER ? new THREE.MeshBasicMaterial({ map: imVernis, color: new THREE.Color(1.5, 1.5, 1.5) })
    : new THREE.MeshStandardMaterial({ color: 0x050308, emissiveMap: imVernis, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: 0.3, metalness: 0, envMapIntensity: 0.55 });
  const N = { cyan: neon(0x12b4ff, 2.6), rose: neon(0xff1fa8, 3.4), enseigne: neon(0xff3dbe, 4.2), led: neon(0xffb45e, 1.6), ampoule: neon(0xffdfae, 2.4) };
  for (const n of ['decor-mat', 'decor-vernis']) g.add(M[n]);
  for (const n in N) { M['neon-' + n].material = N[n]; g.add(M['neon-' + n]); }
  // Pièces mobiles : une seule matière, couleurs par sommet
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.8, roughness: 0.28, envMapIntensity: 1.25 }), jouet = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.35, envMapIntensity: 1.1 });
  const piece = (n, x, y, z = 0, m = metal) => { const o = M[n]; o.material = m; o.position.set(x, z, -y); g.add(o); return o; };
  const plP = piece('plateau-paquet', PAQUET.x, LIGNE), plC = piece('plateau-carton', CARTON.x, LIGNE), pignon = piece('pignon', PIGNON.x, LIGNE), manivelle = piece('manivelle', MANIVELLE.x, MANIVELLE.y), bielle = piece('bielle', 0, 0);
  // Les deux vedettes, posées sur leur plateau, avec une ombre peinte
  const ombre = canevas(128, 128, c => { const d = c.createRadialGradient(64, 64, 8, 64, 64, 64); d.addColorStop(0, 'rgba(6,2,12,.85)'); d.addColorStop(.55, 'rgba(6,2,12,.5)'); d.addColorStop(1, 'rgba(6,2,12,0)'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); });
  const produits = [[PRODUITS.paquet, 0.115, 0.157, 0.045, plP], [PRODUITS.carton, 0.182, 0.218, 0.095, plC]].map(([pr, l, h, p, pl], i) => {
    const b = boite(pr, l, h, p, LEGER ? 384 : 512), m = new THREE.Mesh(b.geo, b.mat), a = new THREE.Mesh(aretes(l, h, p), neon(0xffffff, 1)); a.userData.h = i * 0.4;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(l * 1.35, p * 1.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false })); o.position.y = 0.0172;
    m.add(a); m.position.y = 0.017; m.userData = { produit: pr.id, aretes: a, leve: 0 }; pl.add(m, o); return m;
  });
  // Convoyeur : deux roues, la chaîne, les crochets et les boîtes livrées
  const roues = [M['roue-chaine'], M['roue-chaine'].clone()]; roues.forEach((r, i) => { r.material = metal; r.position.set((i ? 1 : -1) * RAIL.l, RAIL.z, -RAIL.y); g.add(r); });
  const lot = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); return m; };
  const petite = boite({ ...PRODUITS.paquet, prix: '?' }, 0.062, 0.084, 0.034, 192);
  const maillons = lot(M.maillon.geometry, metal, RAIL.maillons), crochets = lot(M.crochet.geometry, metal, RAIL.boites), colis = lot(petite.geo, petite.mat, RAIL.boites);
  // Toupies de démonstration dans leur creux d'acier
  const demos = ['toupie-demo-1', 'toupie-demo-2'].map((n, i) => { const o = M[n], axe = new THREE.Group(); o.material = jouet; o.geometry.computeBoundingBox(); o.position.set(0, -o.geometry.boundingBox.min.y, 0); axe.add(o); axe.position.set((i ? 1 : -1) * 0.52, -0.0806, -0.10); g.add(axe); return { axe, o, sens: i ? -1 : 1, ph: i * 2.1 }; });
  { const o = demos[1].o.clone(), axe = new THREE.Group(); axe.add(o); axe.position.set(0, -0.0346, -0.725); axe.scale.setScalar(1.35); g.add(axe); demos.push({ axe, o, sens: 1, ph: 4 }); } // celle de la niche : elle laissera la place à la boîte à ouvrir (étape 2)
  // Le voleur, accroupi derrière le comptoir : il se redresse pour lorgner les boîtes et se cache dès qu'on en vise une
  let voleur = null;
  if (gob) { const r = gob.scene, k = 0.2; r.scale.multiplyScalar(k); /* modèle haut d’environ 1 */ const s = new THREE.Group(); s.add(r); r.position.y = -k; s.position.set(-0.31, -0.03, -0.235); s.rotation.y = 0.35; g.add(s);
    r.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); const mx = new THREE.AnimationMixer(r), clip = gob.animations.find(a => a.name === 'repos'); if (clip) mx.clipAction(clip).play(); voleur = { s, mx, h: -0.03 }; }
  // Poussière dans la lumière des suspensions
  let poussiere = null;
  if (!LEGER) { const n = 70, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = (Math.random() - .5) * 1.1; a[3 * i + 1] = Math.random() * .5; a[3 * i + 2] = .15 - Math.random() * .6; }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(a, 3)); const pt = canevas(32, 32, c => { const d = c.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, 32, 32); });
    poussiere = new THREE.Points(q, new THREE.PointsMaterial({ map: pt, size: 0.005, color: 0xffd9b0, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(poussiere); }
  // Lumière des seules pièces mobiles : les suspensions (chaud, d'en haut) et les deux néons (contre-jour)
  const chaud = new THREE.DirectionalLight(0xffe2bd, 1.6); chaud.position.set(-0.25, 0.7, 0.75); chaud.target.position.set(0, 0.1, 0);
  const rose = new THREE.DirectionalLight(0xff3dbe, 1.6); rose.position.set(0.7, 0.35, -0.5); const cyan = new THREE.DirectionalLight(0x22c8ff, 1.6); cyan.position.set(-0.7, 0.35, -0.5);
  g.add(chaud, chaud.target, rose, cyan, new THREE.HemisphereLight(0xe6d2ff, 0x4a2068, 0.9));
  g.traverse(o => o.layers.set(COUCHE)); vitrine.add(g);
  return { g, N, plP, plC, pignon, manivelle, bielle, produits, roues, maillons, crochets, colis, demos, voleur, poussiere, tEnseigne: 5 };
}

export const pret = () => (chargement ||= construire().then(p => { P = p; p.g.visible = actif; return p; }));
export function boutique3d(oui) {
  if (!!oui === actif) return; actif = !!oui;
  if (actif) { pret(); entree = 0; return; }
  if (P) P.g.visible = false; survol = null;
  if (vitrineCam.layers.mask === 1 << COUCHE) vitrineCam.layers.set(0); // l'accueil a déjà pu prendre la caméra pour sa propre vitrine
  cadrer();
}
export const boutique3dActive = () => actif && !!P;

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), un = new THREE.Vector3(1, 1, 1), HAUT = new THREE.Vector3(0, 1, 0), eul = new THREE.Euler();
// Point de la chaîne à l'abscisse s : deux brins droits et deux demi-tours
function surRail(s) {
  const { l, r } = RAIL, D = 2 * l, C = Math.PI * r, tot = 2 * (D + C); s = ((s % tot) + tot) % tot;
  if (s < D) return [-l + s, -r, 0];                                                     // brin avant, vers la droite
  if ((s -= D) < C) { const a = -Math.PI / 2 + s / r; return [l + r * Math.cos(a), r * Math.sin(a), a + Math.PI / 2]; }
  if ((s -= C) < D) return [l - s, r, Math.PI];
  s -= D; const a = Math.PI / 2 + s / r; return [-l + r * Math.cos(a), r * Math.sin(a), a + Math.PI / 2];
}
const LONGUEUR = 2 * (2 * RAIL.l + Math.PI * RAIL.r);

export function majBoutique3d(dt, t) {
  if (!actif || !P) return;
  P.g.visible = true; vitrineCam.layers.set(COUCHE); dt = Math.min(dt, 0.05); entree = Math.min(1, entree + dt / 1.1);
  // 1. Manivelle → bielle → pignon → plateaux (angles exacts : quadrilatère articulé, puis rapports de dents)
  const a = t * 0.75, qx = MANIVELLE.x + MANIVELLE.r * Math.cos(a), qy = MANIVELLE.y + MANIVELLE.r * Math.sin(a), dx = qx - PIGNON.x, dy = qy - LIGNE, d = Math.hypot(dx, dy);
  const b = Math.atan2(dy, dx) - Math.acos(THREE.MathUtils.clamp((d * d + PIGNON.r ** 2 - BIELLE ** 2) / (2 * d * PIGNON.r), -1, 1));
  const ax = PIGNON.x + PIGNON.r * Math.cos(b), ay = LIGNE + PIGNON.r * Math.sin(b);
  P.manivelle.rotation.y = a; P.pignon.rotation.y = b; P.bielle.position.set(qx, 0, -qy); P.bielle.rotation.y = Math.atan2(ay - qy, ax - qx);
  P.plP.rotation.y = -b * PIGNON.n / PAQUET.n; P.plC.rotation.y = -b * PIGNON.n / CARTON.n + Math.PI / CARTON.n;
  // 2. Vedettes : celle qu'on vise se soulève et grossit un peu
  const k = 1 - Math.exp(-9 * dt);
  P.produits.forEach((m, i) => { const u = m.userData; u.leve += ((survol === u.produit ? 1 : 0) - u.leve) * k; m.position.y = 0.017 + u.leve * (0.014 + Math.sin(t * 4) * 0.003); m.scale.setScalar(1 + 0.07 * u.leve); if (i) m.rotation.y = -Math.PI / CARTON.n; u.aretes.material.color.setHSL((t * 0.08 + u.aretes.userData.h) % 1, 1, 0.6).multiplyScalar(1.3 + 1.6 * u.leve); });
  // 3. Convoyeur : la chaîne avance de r·angle, exactement comme les dents des roues
  avance += 0.035 * dt; P.roues.forEach((r, i) => { r.rotation.y = avance / RAIL.r; });
  for (let i = 0; i < RAIL.maillons; i++) { const [x, y, r] = surRail(avance + (i + .5) * LONGUEUR / RAIL.maillons); m4.compose(v3.set(x, RAIL.z, -(RAIL.y + y)), q4.setFromAxisAngle(HAUT, r), un); P.maillons.setMatrixAt(i, m4); }
  for (let i = 0; i < RAIL.boites; i++) { const [x, y, r] = surRail(avance + (i * 11 + .5) * LONGUEUR / RAIL.maillons), z = -(RAIL.y + y);
    m4.compose(v3.set(x, RAIL.z, z), q4.setFromAxisAngle(HAUT, r), un); P.crochets.setMatrixAt(i, m4);
    const bal = Math.sin(t * 2.6 + i * 1.7) * 0.035; q4.setFromEuler(eul.set(bal * .5, r, bal, 'YXZ')); v3.set(0, -0.084, 0).applyQuaternion(q4).add(un.clone().set(x, RAIL.z - 0.032, z)); m4.compose(v3, q4, un); P.colis.setMatrixAt(i, m4); }
  P.maillons.instanceMatrix.needsUpdate = P.crochets.instanceMatrix.needsUpdate = P.colis.instanceMatrix.needsUpdate = true;
  // 4. Toupies : rotation propre et précession autour du point de contact
  for (const x of P.demos) { const pr = x.sens * t * 1.1 + x.ph; x.axe.rotation.set(Math.cos(pr) * 0.07, 0, Math.sin(pr) * 0.07); x.o.rotation.y += x.sens * 13 * dt; }
  // 5. Voleur
  if (P.voleur) { const c = (t % 13) / 13, veut = survol ? -0.05 : c > .25 && c < .75 ? 0.125 : c > .16 && c <= .25 ? 0.035 : -0.05; P.voleur.h += (veut - P.voleur.h) * (1 - Math.exp(-(survol ? 14 : 4) * dt)); P.voleur.s.position.y = P.voleur.h; P.voleur.s.rotation.y = 0.35 + Math.sin(t * 1.3) * 0.25; P.voleur.s.visible = P.voleur.h > -0.045; if (P.voleur.s.visible) P.voleur.mx.update(dt); }
  // 6. Enseigne : un raté de néon de temps en temps
  P.tEnseigne -= dt; if (P.tEnseigne < -0.5) P.tEnseigne = 6 + Math.random() * 7; const rate = P.tEnseigne < 0 && Math.sin(P.tEnseigne * 70) > 0.2 && !calme.matches; P.N.enseigne.color.set(0xff3dbe).multiplyScalar(rate ? 0.9 : 4.2);
  if (P.poussiere) { const q = P.poussiere.geometry.attributes.position; for (let i = 0; i < q.count; i++) { let y = q.getY(i) + dt * 0.006; if (y > .5) y = 0; q.setXYZ(i, q.getX(i) + Math.sin(t * .4 + i) * dt * .006, y, q.getZ(i)); } q.needsUpdate = true; }
  P.g.updateMatrixWorld(true);
  cameraBoutique(dt, t);
}

// Caméra : le comptoir au centre de la place laissée libre par le panneau ; elle avance à l'entrée et suit à peine la souris
function cameraBoutique(dt, t) {
  const W = innerWidth, H = innerHeight, pc = W > 720, r = document.querySelector('#boutiqueMeta .panneau')?.getBoundingClientRect(), ok = r && r.width;
  const x0 = pc && ok ? r.right + 12 : 0, x1 = W, y0 = pc ? 72 : 6, y1 = !pc && ok ? Math.min(H, r.top + 10) : H - 6;
  const fx = (x1 - x0) / W, fy = Math.max(.15, (y1 - y0) / H), demi = Math.tan(THREE.MathUtils.degToRad(VUE.fov / 2)), haut = pc ? VUE.haut : VUE.hautTel;
  const large = (pc ? VUE.demiL : VUE.demiLTel) / (demi * (W / H) * fx), hauteur = (haut - VUE.bas) / 2 / (demi * fy), D = Math.max(large, hauteur) + 0.13;
  const e = 1 - (1 - entree) ** 3, k = 1 - Math.exp(-3 * dt); souris.lx += (souris.x - souris.lx) * k; souris.ly += (souris.y - souris.ly) * k;
  const az = calme.matches ? 0 : souris.lx * 0.10 + Math.sin(t * 0.25) * 0.025 - (1 - e) * 0.35, el = VUE.elev - (calme.matches ? 0 : souris.ly * 0.04) + (1 - e) * 0.18, dist = D * (1 + (1 - e) * 0.45);
  v3.set(POSITION_BOUTIQUE.x, POSITION_BOUTIQUE.y + (haut + VUE.bas) / 2 - 0.02, POSITION_BOUTIQUE.z);
  vitrineCam.fov = VUE.fov; vitrineCam.aspect = W / H; vitrineCam.position.set(v3.x + Math.sin(az) * Math.cos(el) * dist, v3.y + Math.sin(el) * dist, v3.z + Math.cos(az) * Math.cos(el) * dist); vitrineCam.lookAt(v3);
  vitrineCam.setViewOffset(W, H, W / 2 - (x0 + x1) / 2, H / 2 - (y0 + y1) / 2, W, H); vitrineCam.updateMatrixWorld();
}

const ray = new THREE.Raycaster(); ray.layers.set(COUCHE);
export function viser(ndc) { // produit sous le pointeur (−1…1), ou null
  if (!boutique3dActive()) return null; ray.setFromCamera(ndc, vitrineCam); survol = ray.intersectObjects(P.produits, false)[0]?.object.userData.produit || null; return survol;
}
export function pointer(x, y) { souris.x = x; souris.y = y; }
export const etatBoutique3d = () => P;
