// Bureau en bois, version 2 (24/12, Louis : « quelque chose de plus esthétique pour le bureau »). Choisi par Louis le 24/12 : bureau normal. Ancien : ?bureau2=0 ou globalThis.__BUREAU2 = false.
// Plateau de merisier (7 lames collées, frise de noyer), rebord de noyer en 12 douelles tenues par des clés de laiton vissées,
// table de noyer. Textures calculées par outils/bureau2/textures.mjs. Apparence seulement : rayon et physique inchangés.
import * as THREE from 'three';
import { ARENE_R_BASE } from './config.js';

if (globalThis.__BUREAU2 === undefined) globalThis.__BUREAU2 = new URLSearchParams(location.search).get('bureau2') !== '0';
export const bureau2 = () => !!globalThis.__BUREAU2;

const R = ARENE_R_BASE, HAUT = 0.012; // HAUT : hauteur du mesh « rebordRond » dans scene.js
const V = new URL(import.meta.url).searchParams.get('v') || '0';
const image = (nom, couleur = true, repete = false) => {
  const t = new THREE.TextureLoader().load(`assets/bureau2/${nom}.webp?v=${V}`);
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
};

// Coupe du rebord, du dedans vers le dehors : [écart au bord de l'arène, hauteur]. Il repose sur la table (−0,04)
// et sa face intérieure est exactement là où la toupie rebondit (rayon de l'arène).
const COUPE = [[0, -0.002], [0, 0.012], [0.002, 0.019], [0.007, 0.0245], [0.016, 0.027], [0.030, 0.027], [0.042, 0.024], [0.050, 0.017], [0.053, 0.008], [0.053, -0.028], [0.050, -0.040]];
const DEMI = Math.PI / 12; // les joints sont décalés d'une demi-douelle : aucun sous le lanceur
function rebord() {
  const n = 144, L = [0];
  for (let i = 1; i < COUPE.length; i++) L.push(L[i - 1] + Math.hypot(COUPE[i][0] - COUPE[i - 1][0], COUPE[i][1] - COUPE[i - 1][1]));
  const g = new THREE.LatheGeometry(COUPE.map(([e, y]) => new THREE.Vector2(R + e, y - HAUT)).reverse(), n), uv = g.attributes.uv, m = COUPE.length;
  for (let i = 0; i < uv.count; i++) uv.setY(i, L[m - 1 - (i % m)] / L[m - 1]);
  return g.rotateY(DEMI).rotateX(-Math.PI / 2);
}
// Laiton : un filet incrusté tout autour et, à chaque joint, une clé vissée qui tient les deux douelles. Une seule géométrie.
function laiton() {
  const pieces = [new THREE.LatheGeometry([[0.0195, 0.0266], [0.0204, 0.0278], [0.0246, 0.0278], [0.0255, 0.0266]].map(([e, y]) => new THREE.Vector2(R + e, y)).reverse(), 144)];
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + DEMI, poser = (g, t) => pieces.push(g.translate(t, 0, R + 0.036).rotateY(a));
    poser(new THREE.BoxGeometry(0.034, 0.003, 0.010).rotateX(0.24).translate(0, 0.0262, 0), 0);
    for (const s of [-1, 1]) poser(new THREE.CylinderGeometry(0.0030, 0.0034, 0.0022, 10).rotateX(0.24).translate(0, 0.0284, 0), s * 0.011);
  }
  const pos = [], nor = [];
  for (const p of pieces) { const q = p.index ? p.toNonIndexed() : p; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g.translate(0, -HAUT, 0).rotateX(-Math.PI / 2);
}
// Nappe posée sur la table : ombre de contact du rebord, halo chaud de la lampe, coins plus sombres. Une seule image.
function nappe() {
  const c = document.createElement('canvas'), N = 512, D = 4.6, px = v => v / D * N; c.width = c.height = N;
  const g = c.getContext('2d'), rond = (x, z, r, arrets) => {
    const d = g.createRadialGradient(N / 2 + px(x), N / 2 + px(z), 0, N / 2 + px(x), N / 2 + px(z), px(r));
    for (const [p, k] of arrets) d.addColorStop(p, k); g.fillStyle = d; g.fillRect(0, 0, N, N);
  };
  rond(-0.25, -0.2, 1.1, [[0, 'rgba(255,186,104,.17)'], [0.6, 'rgba(255,176,96,.10)'], [1, 'rgba(255,170,90,0)']]);
  rond(-0.2, -0.1, 2.1, [[0, 'rgba(20,8,3,0)'], [0.38, 'rgba(20,8,3,0)'], [0.75, 'rgba(20,8,3,.42)'], [1, 'rgba(20,8,3,.62)']]);
  rond(0.012, 0.016, 0.72, [[0, 'rgba(18,7,3,.8)'], [0.83, 'rgba(18,7,3,.8)'], [0.88, 'rgba(18,7,3,.42)'], [1, 'rgba(18,7,3,0)']]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(D, D), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  o.rotation.x = -Math.PI / 2; o.position.y = -0.039;
  return o;
}
// Teintes réglées à la mesure : gobelins, piège, toupie et viseur ressortent au moins autant que sur l'ancien bureau
export const TEINTE = { plateau: new THREE.Color(0.88, 0.76, 0.65), table: new THREE.Color(0.5, 0.49, 0.5) };
// Rebord seul (aussi utilisé par la Cuve, src/cuve2.js) : géométrie, noyer, laiton
let N = null;
export function rebordNoyer() {
  if (N) return N;
  const bandeau = image('rebord'); bandeau.flipY = false; bandeau.wrapS = THREE.RepeatWrapping;
  const cuivre = new THREE.Mesh(laiton(), new THREE.MeshStandardMaterial({ color: 0xc9973f, metalness: 0.9, roughness: 0.36, envMapIntensity: 0.8 }));
  cuivre.receiveShadow = true;
  return N = { geo: rebord(), mat: new THREE.MeshStandardMaterial({ map: bandeau, roughness: 0.48, envMapIntensity: 0.55 }), laiton: cuivre };
}
let P = null;
export function pieces2() { // construit une seule fois, et seulement si le nouveau bureau est affiché
  if (P) return P;
  const bord = rebordNoyer();
  return P = {
    plateau: new THREE.MeshStandardMaterial({ map: image('plateau'), roughnessMap: image('plateau-vernis', false), roughness: 1, color: TEINTE.plateau, envMapIntensity: 0.4 }),
    rebord: bord.geo, rebordMat: bord.mat, laiton: bord.laiton, table: image('table', true, true), nappe: nappe(),
  };
}
export const LUMIERE2 = { lampe: 0xffd6a0, force: 2.25, contre: 0.3, position: [-1.02, 1.42, -0.52] };
