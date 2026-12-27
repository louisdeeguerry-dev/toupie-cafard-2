// L'étal du marché noir (27/12/2026, demande de Louis) : une trappe sous le comptoir de la boutique 3D, d'où sort un tiroir de contrebande.
// Il montre les 4 vraies pièces du jour, celles que donne src/marcheNoir.js (etatMarche) : rien n'est tiré ni décidé ici.
// 27/12 (Louis) : une pièce pas encore découverte n'arrive ici que comme { cache: true } : un sac de toile gris, tous pareils, réglette grise.
// Toucher un sac le découvre (avec la case de la carte) ; il est remplacé sur place par la pièce, qui jaillit, sans refermer le tiroir.
// Mécanique (règle 5) : la trappe se déroule sous le comptoir, le tiroir coulisse sur ses glissières ; il se referme pour changer de pièces.
// Fluidité : ce module et ses fichiers (assets/boutique/etal.*) ne sont demandés qu'à la première ouverture de la boutique, marché ouvert
// (import() dans boutique3d.js) ; lumière précalculée (outils/blender/etal.py) ;
// chaque pièce est fondue en un seul objet, couleurs par sommet, avec la matière des toupies du magasin (P.jouet) : 4 dessins et aucune
// matière nouvelle à compiler (avec leurs vraies matières, la carte graphique se bloquait 480 ms à l'entrée).
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { PIECE, RARETES } from './data/pieces.js';
import { chargerModeles, creerPieceToupie } from './topMesh.js';
import { creerPieceLanceur } from './lanceurMesh.js';
import { LEGER, COUCHE, CLAIR, calme, Ressort, envoyer, souffle } from './boutique3d.js';

const V = new URL(import.meta.url).searchParams.get('v') || '27-12', base = 'assets/boutique/etal';
// Cotes de etal.py (en 3D : y en haut, z vers le client)
const CASES = [-0.1635, -0.0545, 0.0545, 0.1635], FOND = { y: -0.111, z: 0.2, incl: 0.7437 }, BORD = { y: -0.1484, z: 0.2585 };
const HAUT = -0.056, COURSE = 0.118, LANTERNE = [-0.243, -0.124, 0.212], TAILLE = 0.088;
let E = null, montage = null, cle = '', jeton = 0, prochain = null, delai = 0, vu = null, cles = [];
const deroule = new Ressort(0, 9), sorti = new Ressort(0, 7, 0.8), chaleur = new Ressort(0, 12);

const canevas = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const jetons = {}; // médaille posée sur la case : ✓ (déjà achetée) ou MAX (niveau maximum), sans mot à traduire
function medaille(etat) {
  if (!jetons[etat]) { const vert = etat === 'deja', map = canevas(128, (g, n) => {
    g.fillStyle = vert ? '#1fa84f' : '#e9b949'; g.fillRect(0, 0, n, n); g.strokeStyle = vert ? '#e8fff0' : '#5a3608'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.stroke();
    if (vert) { g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(36, 66); g.lineTo(56, 87); g.lineTo(93, 43); g.stroke(); }
    else { g.fillStyle = '#4a2b04'; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAX', 64, 67); } });
    jetons[etat] = { geo: new THREE.CylinderGeometry(0.018, 0.018, 0.004, 32).rotateY(Math.PI / 2), mat: new THREE.MeshBasicMaterial({ map }) }; }
  return new THREE.Mesh(jetons[etat].geo, jetons[etat].mat);
}

function monter(P) {
  return montage ||= (async () => {
    const [glb, map] = await Promise.all([new GLTFLoader().loadAsync(`${base}.glb?v=${V}`),
      new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).loadAsync(`${base}${LEGER ? '-512' : ''}.webp?v=${V}`)]);
    const t = new THREE.Texture(map); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = LEGER ? 2 : 8; t.needsUpdate = true;
    const mat = new THREE.MeshBasicMaterial({ map: t }), feu = new THREE.MeshBasicMaterial({ toneMapped: false }), M = {}; // mêmes programmes que le décor et les néons du magasin
    glb.scene.updateMatrixWorld(true); glb.scene.traverse(o => { if (o.isMesh) M[o.name] = o; });
    const g = new THREE.Group(), trappe = new THREE.Group(), tiroir = new THREE.Group(); g.visible = false; g.position.y = HAUT; g.add(trappe, tiroir); P.g.add(g);
    for (const [n, ou, m] of [['etal-trappe', trappe, mat], ['etal-tiroir', tiroir, mat], ['etal-flamme', trappe, feu]]) { const o = M[n]; o.material = m; ou.add(o); o.position.y -= HAUT; }
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: canevas(128, (x, n) => { const d = x.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,190,100,.9)'); d.addColorStop(.25, 'rgba(255,140,50,.35)'); d.addColorStop(1, 'rgba(255,110,30,0)'); x.fillStyle = d; x.fillRect(0, 0, n, n); }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
    halo.position.set(LANTERNE[0], LANTERNE[1] - HAUT, LANTERNE[2] + 0.012); trappe.add(halo);
    // Réglettes à la couleur de la rareté, au pied de chaque case : un seul dessin pour les quatre
    const rg = new THREE.BoxGeometry(0.092, 0.0034, 0.004), n = rg.attributes.position.count, pos = new Float32Array(n * 12), ind = [];
    CASES.forEach((x, i) => { for (let k = 0; k < n; k++) { const q = rg.attributes.position; pos.set([q.getX(k) + x, q.getY(k) + BORD.y - HAUT, q.getZ(k) + BORD.z], 3 * (i * n + k)); } for (const k of rg.index.array) ind.push(k + i * n); });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 12).fill(1), 3)); geo.setIndex(ind);
    const reglettes = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); tiroir.add(reglettes);
    g.traverse(o => o.layers.set(COUCHE)); await envoyer(P.g, g);
    const zone = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.15, 0.13)); zone.visible = false; zone.position.set(0, -0.124 - HAUT, 0.205); zone.layers.set(COUCHE); zone.userData.produit = 'marche'; g.add(zone); // ce qu'on touche (jamais dessinée)
    return E = { P, g, trappe, tiroir, mat, feu, halo, reglettes, zone, pieces: null, coul: [], pops: [] };
  })().catch(e => { montage = null; throw e; });
}

// Couleur d'une matière à cette distance : sa teinte et sa lueur ; le verre clair n'est pas dessiné (il cacherait l'intérieur). Les images des 118 pièces ne sont que des
// gris (mesuré : 116 à 255) : un coefficient les remplace, car les relire bloquait le jeu 440 ms.
const VELOURS = new THREE.Color(0x12503c);
function teinte(m) {
  const c = new THREE.Color(1, 1, 1); if (m.color) c.copy(m.color); if (m.map) c.multiplyScalar(0.5);
  if (m.emissive) c.add(new THREE.Color().copy(m.emissive).multiplyScalar(0.5 * Math.min(1, m.emissiveIntensity ?? 1)));
  return m.transparent && m.opacity < 1 ? c.lerp(VELOURS, 1 - Math.max(0.35, m.opacity)) : c;
}
// Toutes les parties visibles d'une pièce en une seule forme (positions, normales, couleurs)
function fondre(m, k) {
  const lots = [], mi = new THREE.Matrix4(); let n = 0; m.updateMatrixWorld(true);
  m.traverseVisible(o => { if (!o.isMesh) return; const g = o.geometry, tous = [].concat(o.material), groupes = tous.length > 1 && g.groups.length ? g.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
    for (const q of groupes) { const a = tous[q.materialIndex || 0]; if (!a || a.visible === false || (a.transparent && a.opacity < 0.5)) continue; const fin = Math.min(g.index ? g.index.count : g.attributes.position.count, q.start + q.count), t = Math.min(fin, g.drawRange.start + g.drawRange.count), double = a.side === THREE.DoubleSide;
      for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) { const w = o.matrixWorld.clone(); if (o.isInstancedMesh) { o.getMatrixAt(i, mi); w.multiply(mi); } lots.push({ g, w, a, d: q.start, t, double }); n += (t - q.start) * (double ? 2 : 1); } } });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), nm = new THREE.Matrix3(); let e = 0;
  for (const { g, w, a, d, t, double } of lots) {
    const c = teinte(a), I = g.index?.array, p = g.attributes.position, q = g.attributes.normal, v = g.attributes.color && a.vertexColors ? g.attributes.color : null, W = w.elements, M = nm.getNormalMatrix(w).elements;
    for (let sens = 1; sens >= (double ? -1 : 1); sens -= 2) for (let k0 = d; k0 < t; k0++) {
      const b = sens > 0 ? k0 : k0 - (k0 - d) % 3 + 2 - (k0 - d) % 3, i = I ? I[b] : b, x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = q ? q.getX(i) * sens : 0, ny = q ? q.getY(i) * sens : sens, nz = q ? q.getZ(i) * sens : 0;
      P[e] = W[0] * x + W[4] * y + W[8] * z + W[12]; P[e + 1] = W[1] * x + W[5] * y + W[9] * z + W[13]; P[e + 2] = W[2] * x + W[6] * y + W[10] * z + W[14];
      const X = M[0] * nx + M[3] * ny + M[6] * nz, Y = M[1] * nx + M[4] * ny + M[7] * nz, Z = M[2] * nx + M[5] * ny + M[8] * nz, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); N[e] = X * l; N[e + 1] = Y * l; N[e + 2] = Z * l;
      C[e] = c.r * k * (v ? v.getX(i) : 1); C[e + 1] = c.g * k * (v ? v.getY(i) : 1); C[e + 2] = c.b * k * (v ? v.getZ(i) : 1); e += 3;
    }
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('color', new THREE.BufferAttribute(C, 3)); r.computeBoundingBox(); return r;
}
// Le sac d'une pièce cachée : toile grise nouée en haut (même forme pour toutes : rien ne dépasse, ni taille ni silhouette)
let SAC = null;
function sac() {
  if (SAC) return SAC;
  const g = new THREE.SphereGeometry(0.5, 28, 18), p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let k = 0; k < n; k++) {
    v.fromBufferAttribute(p, k); const a = Math.atan2(v.z, v.x), h = v.y + 0.5, pli = 1 + 0.07 * Math.sin(a * 7 + h * 5) * Math.min(1, h * 2);
    const col = h < 0.62 ? 1 : h < 0.8 ? 1 - 0.78 * ((h - 0.62) / 0.18) ** 0.7 : 0.22 + 1.6 * (h - 0.8); // ventre, col serré par le lien, toile qui s'évase au-dessus
    p.setXYZ(k, v.x * pli * col, (h < 0.5 ? v.y * 0.78 : v.y) - 0.06, v.z * pli * col);
    const lien = h > 0.74 && h < 0.8, t = lien ? 0.12 : 0.2 + 0.04 * Math.sin(a * 7 + h * 5); C.set(lien ? [t * 0.9, t * 0.7, t * 0.5] : [t, t * 1.02, t * 1.04], 3 * k);
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); g.computeBoundingBox();
  const d = new THREE.Vector3(); g.boundingBox.getSize(d); g.translate(0, -g.boundingBox.min.y, 0); g.scale(TAILLE * 0.95 / d.y, TAILLE * 0.95 / d.y, TAILLE * 0.95 / d.y); g.computeBoundingSphere();
  return SAC = g;
}
// Une pièce couchée sur le velours : sa face la plus large vers le client, à la même taille que ses voisines
function poser(P, x, i) {
  if (x.cache) { const g = new THREE.Group(), o = new THREE.Mesh(sac(), P.jouet); o.position.set(0, 0.0026, 0.01); o.rotation.x = -FOND.incl * 0.75; g.add(o); g.position.set(CASES[i], FOND.y - HAUT, FOND.z); g.rotation.x = FOND.incl; g.traverse(q => q.layers.set(COUCHE)); return g; }
  const p = PIECE[x.id], m = p.slot === 'engrenage' || p.slot === 'ressort' ? creerPieceLanceur(p.id) : creerPieceToupie(p.id, x.niveau), g = new THREE.Group();
  const geo = fondre(m, x.etat ? 0.2 : 1), d = new THREE.Vector3(), c = new THREE.Vector3(); geo.boundingBox.getSize(d); // éteinte si elle n'est plus à vendre pour ce joueur
  if (p.slot === 'pointe') geo.rotateX(-Math.PI / 2); else if (d.x < 0.8 * Math.min(d.y, d.z)) geo.rotateZ(Math.PI / 2); else if (d.y > 1.2 * Math.max(d.x, d.z) || d.z < 0.8 * Math.min(d.x, d.y)) geo.rotateX(-Math.PI / 2);
  if (p.slot === 'base') geo.rotateX(-0.6); // calée : on voit son flanc, le dessus d'une base n'est qu'un disque plat
  geo.computeBoundingBox(); geo.boundingBox.getSize(d); geo.boundingBox.getCenter(c); geo.translate(-c.x, -geo.boundingBox.min.y, -c.z); const pt = p.slot !== 'base' && d.y > 0.6 * Math.max(d.x, d.z), k = TAILLE * (pt ? 0.8 : 1) / Math.max(d.x, d.y, d.z, 1e-3); geo.scale(k, k, k); geo.translate(0, 0.0026, pt ? 0.012 : 0); geo.computeBoundingSphere(); // posée sur le présentoir
  const o = new THREE.Mesh(geo, P.jouet); o.userData.fondue = true; g.add(o); g.position.set(CASES[i], FOND.y - HAUT, FOND.z); g.rotation.x = FOND.incl;
  if (x.etat) { const j = medaille(x.etat); j.position.set(0.032, 0.036, 0.034); g.add(j); }
  g.traverse(q => q.layers.set(COUCHE)); return g;
}

// etal : null (fermé) ou [{ id, rarete, niveau, etat: null | 'deja' | 'max' }]. Appelé deux fois par seconde au plus ; ne fait rien si rien n'a changé.
const couleur = x => (x.cache ? new THREE.Color(0x5a6064) : new THREE.Color(RARETES[x.rarete]?.couleur || '#ffffff').multiplyScalar(x.etat ? 0.25 : 1.7));
export function regler(P, etal) {
  const k = etal ? JSON.stringify(etal) : ''; if (k === cle) return; const avant = cles; cle = k; vu = etal; cles = (etal || []).slice(0, 4).map(x => JSON.stringify(x));
  // 27/12 : seules des pièces cachées viennent d'être découvertes (même étal, tiroir posé) : on les remplace sur place, sans refermer le tiroir
  const seules = E?.pieces && !prochain && avant.length === cles.length && cles.every((c, i) => c === avant[i] || JSON.parse(avant[i]).cache);
  const moi = ++jeton; prochain = null; if (!etal) return;
  if (seules) { const casesE = E.pieces; (async () => {
    for (const [i, x] of etal.slice(0, 4).entries()) { if (cles[i] === avant[i]) continue; await chargerModeles(); if (moi !== jeton || E.pieces !== casesE) return;
      const q = poser(P, x, i); q.scale.setScalar(0.001); casesE.add(q); await envoyer(P.g, q, true); if (moi !== jeton || E.pieces !== casesE) { q.removeFromParent(); return; }
      const v = casesE.userData.cases[i]; v?.removeFromParent(); casesE.userData.cases[i] = q; E.coul[i] = couleur(x); E.pops.push({ q, i, t: 0, fort: ['epique', 'legendaire', 'mythique'].includes(x.rarete) }); }
  })().catch(e => { if (moi === jeton) { cle = '?'; console.warn('étal du marché noir indisponible', e); } }); return; }
  (async () => {
    await monter(P); await chargerModeles(); if (moi !== jeton) return;
    const g = new THREE.Group(), coul = []; g.visible = false; g.userData.cases = []; E.tiroir.add(g);
    for (const [i, x] of etal.slice(0, 4).entries()) { await souffle(); if (moi !== jeton) { g.removeFromParent(); return; } const q = poser(P, x, i); g.add(q); g.userData.cases[i] = q; await envoyer(P.g, q, true); coul[i] = couleur(x); }
    if (moi !== jeton) g.removeFromParent(); else prochain = { g, coul };
  })().catch(e => { if (moi === jeton) { cle = '?'; console.warn('étal du marché noir indisponible', e); } }); // la carte du panneau suffit
}
export const place = () => (cle && E && (prochain || E.pieces) ? 1 : 0); // la caméra laisse la place à l'étal
export const zone = () => (E?.g.visible && sorti.x > 0.5 ? E.zone : null);
export function entrer() { deroule.poser(0); sorti.poser(0); delai = calme.matches ? 0 : 0.45; }

export function maj(dt, t, jour, vise, presse) {
  if (!E) return; delai -= dt;
  const ouvert = !!cle && !!(prochain || E.pieces) && delai <= 0, d = deroule.vers(ouvert || sorti.x > 0.03 ? 1 : 0, dt), fermeture = !!prochain && !!E.pieces;
  if (prochain && (!E.pieces || sorti.x < 0.02)) { if (E.pieces) { E.pieces.removeFromParent(); E.pieces.traverse(o => { if (o.userData.fondue) o.geometry.dispose(); }); } E.pieces = prochain.g; E.pieces.visible = true; const c = E.reglettes.geometry.attributes.color, n = c.count / 4; prochain.coul.forEach((q, i) => { for (let k = i * n; k < (i + 1) * n; k++) c.setXYZ(k, q.r, q.g, q.b); }); c.needsUpdate = true; E.coul = prochain.coul; E.pops.length = 0; prochain = null; }
  // 27/12 : une pièce découverte jaillit de son sac (0,55 s) ; sa réglette s'allume fort puis se pose à la couleur de la rareté
  for (const p of E.pops) { p.t += calme.matches ? 9 : dt; const u = Math.min(1, p.t / 0.55), k = u < 1 ? 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 : 1; p.q.scale.setScalar(Math.max(0.001, k));
    const c = E.reglettes.geometry.attributes.color, n = c.count / 4, f = Math.max(0, 1 - p.t / 0.9) * (p.fort ? 3 : 1.6) + 1, q = E.coul[p.i]; if (q) { for (let j = p.i * n; j < (p.i + 1) * n; j++) c.setXYZ(j, q.r * f, q.g * f, q.b * f); c.needsUpdate = true; } }
  if (E.pops.length) E.pops = E.pops.filter(p => p.t < 0.9);
  const s = sorti.vers(ouvert && !fermeture && d > 0.9 ? (presse ? 0.94 : vise ? 1.05 : 1) : 0, dt), chaud = chaleur.vers(vise ? 1 : 0, dt);
  E.g.visible = d > 0.01; if (!E.g.visible) return;
  E.trappe.scale.y = Math.min(1, Math.max(0.001, d)); E.tiroir.visible = d > 0.9; E.tiroir.position.z = (s - 1) * COURSE;
  const vent = calme.matches ? 0 : Math.sin(t * 9.1) * 0.5 + Math.sin(t * 14.7 + 1) * 0.3 + Math.sin(t * 3.3) * 0.2; // la flamme vacille
  E.mat.color.setScalar(CLAIR * jour * (1.1 + 0.18 * chaud + 0.035 * vent)); E.feu.color.setRGB(4.2, 2.1, 0.6).multiplyScalar(jour * (1 + 0.15 * vent));
  E.halo.material.opacity = jour * (0.5 + 0.12 * vent + 0.25 * chaud); E.halo.scale.setScalar(0.2 + 0.012 * vent);
}

// Toucher l'étal : le sac visé se découvre (27/12), et le panneau descend jusqu'à la carte du marché noir, qui s'éclaire un instant
export function versCarte(point) {
  if (point && E && vu) { const l = E.tiroir.worldToLocal(point.clone()); let i = -1, d = 0.06; CASES.forEach((x, j) => { if (Math.abs(l.x - x) < d) { d = Math.abs(l.x - x); i = j; } });
    if (i >= 0 && vu[i]?.cache) document.dispatchEvent(new CustomEvent('marche-decouvrir', { detail: i })); }
  const c = document.getElementById('carteMarche'); if (!c || c.classList.contains('cache')) return;
  let p = c.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
  p?.scrollBy({ top: c.getBoundingClientRect().top - p.getBoundingClientRect().top - 8, behavior: calme.matches ? 'auto' : 'smooth' });
  c.classList.remove('mn-appel'); void c.offsetWidth; c.classList.add('mn-appel');
}
