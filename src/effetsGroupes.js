// 30/12 (Louis : « que ça soit vraiment plus fluide ») : les petits effets identiques (flammes, toiles, étincelles, traînées, éclairs)
// partent à la carte graphique en UN envoi par sorte, au lieu d'un envoi par flamme ou par segment (un éclair en demandait plus de 100).
// Même forme, même couleur, même opacité, même place : seul le nombre d'envois change. La logique du jeu ne passe pas par ici.
// Ancien rendu : globalThis.__EFFETS_UN_PAR_UN_AVANT = true avant le chargement.
import * as THREE from 'three';
import { suivreRelief } from './cuve2.js';
import { CALQUE_REGROUPE } from './regroupement.js';

export const EFFETS_GROUPES = !globalThis.__EFFETS_UN_PAR_UN_AVANT;
const lots = [], vue = new THREE.Vector3(), coul = new THREE.Color();

export class Lot {
  // tri : du plus loin au plus près (couleurs différentes qui se superposent) ; relief : suit la pente de la Cuve
  constructor(geo, matiere, { ordre = 0, relief = false, tri = false } = {}) {
    this.geo = geo; this.tri = tri; this.suivis = new Set(); this.sources = []; this.n = 0;
    const m = this.mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, forceSinglePass: true, ...matiere });
    if (relief) suivreRelief(m);
    const avant = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      avant?.call(m, s, r);
      s.vertexShader = 'attribute float opaciteLot; varying float vOpaciteLot;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOpaciteLot = opaciteLot;');
      s.fragmentShader = 'varying float vOpaciteLot;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vOpaciteLot;');
    };
    m.customProgramCacheKey = () => (relief ? 'lot-relief' : 'lot');
    this.ordre = ordre; this.creer(64); lots.push(this);
  }
  creer(max) {
    const vieux = this.mesh, g = new THREE.BufferGeometry(), dyn = a => a.setUsage(THREE.DynamicDrawUsage);
    g.index = this.geo.index; for (const k in this.geo.attributes) g.setAttribute(k, this.geo.attributes[k]);
    g.setAttribute('opaciteLot', this.opa = dyn(new THREE.InstancedBufferAttribute(new Float32Array(max), 1)));
    const m = this.mesh = new THREE.InstancedMesh(g, this.mat, max);
    dyn(m.instanceMatrix); m.instanceColor = dyn(new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3));
    m.count = 0; m.frustumCulled = false; m.renderOrder = this.ordre; m.matrixAutoUpdate = false;
    if (vieux) { m.instanceMatrix.array.set(vieux.instanceMatrix.array); m.instanceColor.array.set(vieux.instanceColor.array); this.opa.array.set(vieux.geometry.attributes.opaciteLot.array); vieux.parent?.add(m); vieux.removeFromParent(); vieux.dispose(); }
    this.max = max;
  }
  suivre(o) { o.layers.set(CALQUE_REGROUPE); o.matrixAutoUpdate = false; this.suivis.add(o); } // la caméra ne dessine plus l'original : le lot le fait à sa place
  poser(matrice, couleur, opacite) {
    if (opacite <= 0) return;
    if (this.n >= this.max) this.creer(this.max * 2);
    const i = this.n++; matrice.toArray(this.mesh.instanceMatrix.array, i * 16); couleur.toArray(this.mesh.instanceColor.array, i * 3); this.opa.array[i] = opacite;
  }
  maj(camera) {
    this.n = 0; let l = this.suivis;
    if (this.tri && l.size > 1) l = [...l].sort((a, b) => vue.copy(b.position).applyMatrix4(camera.matrixWorldInverse).z < vue.copy(a.position).applyMatrix4(camera.matrixWorldInverse).z ? 1 : -1);
    for (const o of l) {
      if (!o.parent) { this.suivis.delete(o); continue; }
      if (!o.visible) continue;
      o.updateMatrix(); this.poser(o.matrix, o.material.color, o.material.opacity);
    }
    for (const f of this.sources) f(this);
    const m = this.mesh; m.count = this.n;
    if (this.n) for (const a of [m.instanceMatrix, m.instanceColor, this.opa]) { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, this.n * a.itemSize); a.needsUpdate = true; }
  }
}
// Appelée juste avant le dessin de la scène de jeu (scene.js), quand tout est à sa place
export function poserEffets(scene, camera) {
  for (const l of lots) { if (!l.mesh.parent) scene.add(l.mesh); l.maj(camera); }
}
// Segments à plat (éclairs) : une matrice et une couleur calculées une fois, l'opacité change à chaque image
export function segment(x, y, z, angle, sx, sz, couleur, o) {
  const m = new THREE.Matrix4().makeRotationY(angle).scale(vue.set(sx, 1, sz)); m.setPosition(x, y, z);
  return { m, c: coul.setHex(couleur).clone(), o };
}
