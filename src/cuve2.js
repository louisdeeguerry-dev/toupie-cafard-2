// La Cuve, version 2 (24/12, Louis : « rendre plus visuel le terrain en forme de bol »). Choisie par Louis le 24/12 : Cuve normale. Ancienne : ?cuve2=0 ou globalThis.__CUVE2 = false.
// Un vrai bol tourné, de 3,4 cm de creux. La physique ne change pas : elle reste à plat et calcule la pente vers le centre
// (1,1 m/s² par mètre). C'est la forme d'une parabole ; le creux exact serait de 1,7 cm, doublé ici pour se voir d'en haut.
// Au moment de dessiner, tout ce qui est posé sur le plateau descend sur la pente, puis reprend sa place.
import * as THREE from 'three';
import { ARENE_R, ARENE_R_BASE, RAIL_R } from './config.js';
import { rebordNoyer } from './bureau2.js';

if (globalThis.__CUVE2 === undefined) globalThis.__CUVE2 = new URLSearchParams(location.search).get('cuve2') !== '0';
export const cuve2 = () => !!globalThis.__CUVE2;

const CREUX = 0.034, R = ARENE_R_BASE;
let P = null, active = false, visee = null;
export const hauteurCuve = r => { const q = Math.min(1, r / ARENE_R); return -CREUX * (ARENE_R / R) * (1 - q * q); };
export const creuxEn = (x, z) => (active ? hauteurCuve(Math.hypot(x, z)) : 0); // hauteur où la toupie est vraiment dessinée (caméra des duels)

function construire() {
  const pts = []; for (let i = 0; i <= 28; i++) { const r = Math.max(0.0001, R * i / 28); pts.push(new THREE.Vector2(r, -CREUX * (1 - (r / R) ** 2))); }
  const g = new THREE.LatheGeometry(pts.reverse(), 96), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * R) + 0.5, p.getZ(i) / (2 * R) + 0.5);
  const map = new THREE.TextureLoader().load(`assets/bureau2/cuve.webp?v=${new URL(import.meta.url).searchParams.get('v') || '0'}`);
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4;
  const bol = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 0.5, envMapIntensity: 0.45 })); bol.receiveShadow = true;
  const N = rebordNoyer(), bord = new THREE.Mesh(N.geo, N.mat); bord.rotation.x = Math.PI / 2; bord.position.y = 0.012; bord.castShadow = bord.receiveShadow = true;
  const laiton = new THREE.Mesh(N.laiton.geometry, N.laiton.material); laiton.receiveShadow = true; bord.add(laiton);
  const groupe = new THREE.Group(); groupe.add(bol, bord);
  return groupe;
}
// Effets posés à plat et étendus (laser, éclair, toile, feu) : chaque point de leur surface descend sur la pente, dans la carte graphique.
// Un objet long ne peut pas être simplement incliné : il passerait sous le bois. Marquer aussi l'objet : userData.relief = true.
const creuxG = { value: 0 }, rayonG = { value: 1 };
export function suivreRelief(mat) {
  mat.onBeforeCompile = s => {
    s.uniforms.uCreux = creuxG; s.uniforms.uRayon = rayonG;
    s.vertexShader = 'uniform float uCreux, uRayon;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 auSol = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        auSol = instanceMatrix * auSol; // effets regroupés (effetsGroupes.js)
      #endif
      auSol = modelMatrix * auSol;
      float qr = min(1.0, length(auSol.xz) / uRayon); auSol.y -= uCreux * (1.0 - qr * qr);
      vec4 mvPosition = viewMatrix * auSol; gl_Position = projectionMatrix * mvPosition;`);
  };
  mat.customProgramCacheKey = () => 'relief';
  return mat;
}
// Appelée par decorTerrain (scene.js). rails : à rayon constant, ils descendent d'un bloc
export function poserCuve(scene, oui, rails) {
  active = oui;
  if (oui && !P) scene.add(P = construire());
  creuxG.value = oui ? CREUX * (ARENE_R / R) : 0; rayonG.value = ARENE_R;
  if (P) { P.visible = oui; P.scale.setScalar(ARENE_R / R); }
  for (const r of rails) r.position.y = oui ? hauteurCuve(RAIL_R) : 0;
}
const deplaces = [], haut = new THREE.Vector3(0, 1, 0), nor = new THREE.Vector3(), q = new THREE.Quaternion();
// Le décor est toujours exactement à l'origine ; ce qui bouge (toupie, lanceur, gobelin, tache, étincelle…) a sa propre place
export function avantRendu(scene) {
  if (!active) return;
  for (const o of scene.children) {
    if (!o.visible || o === P || o.isLight || o.userData.relief) continue;
    if (o.name === 'visee-lanceur') { plierVisee(o); continue; }
    const { x, z } = o.position, r = Math.hypot(x, z);
    if (r === 0 && !o.children.some(e => e.userData.halo)) continue; // décor ; une toupie pile au centre garde son halo, on la reconnaît à ça
    if (r > ARENE_R + 0.02) continue;
    deplaces.push(o, o.position.y, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w);
    const pente = 2 * CREUX / (ARENE_R * R); nor.set(-x * pente, 1, -z * pente).normalize();
    o.position.y += hauteurCuve(r); o.quaternion.premultiply(q.setFromUnitVectors(haut, nor));
  }
}
export function apresRendu() {
  for (let i = 0; i < deplaces.length; i += 6) { const o = deplaces[i]; o.position.y = deplaces[i + 1]; o.quaternion.set(deplaces[i + 2], deplaces[i + 3], deplaces[i + 4], deplaces[i + 5]); }
  deplaces.length = 0;
  if (visee && !active) { const a = visee.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, 0.002); a.needsUpdate = true; visee = null; }
}
const pt = new THREE.Vector3();
function plierVisee(o) { // les pointillés épousent la pente
  visee = o; o.updateMatrix(); const a = o.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) { pt.set(a.getX(i), 0, a.getZ(i)).applyMatrix4(o.matrix); a.setY(i, (0.004 + hauteurCuve(Math.hypot(pt.x, pt.z))) / o.scale.y); }
  a.needsUpdate = true; o.geometry.computeBoundingSphere();
}
