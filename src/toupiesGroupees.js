// 30/12 (duels lents au format téléphone) : les pièces identiques des toupies présentes (Multi-lancer, mêlée, facettes d'une même couronne)
// partent à la carte graphique en UN envoi. Mêmes formes, mêmes matières, mêmes places. Une pièce seule garde son propre dessin, et une
// pièce n'entre dans un lot que lorsque le programme du lot est prêt : rien ne disparaît. Ancien dessin : globalThis.__TOUPIES_UNE_A_UNE_AVANT = true
import * as THREE from 'three';
import { CALQUE_REGROUPE, REGROUPER, cleMatiere } from './regroupement.js';
import { toupies } from './physics.js';

export const TOUPIES_GROUPEES = REGROUPER && !globalThis.__TOUPIES_UNE_A_UNE_AVANT;
const lots = new Map(), listes = new WeakMap(), cles = new WeakMap(), LOTS_MAX = 120, MINIMUM = 4; // 31/12, mesuré : par 2 ou 3 (duel simple), le regroupement coûte autant qu'il rapporte
let tour = 0;
const cle = m => { let c = cles.get(m); if (c === undefined) cles.set(m, c = cleMatiere(m)); return c; };
// Exclus : matières animées, dessin particulier, plusieurs matières, lueurs (halo, aura : couleur ou opacité propre à chaque toupie)
const groupable = o => { const m = o.material; return o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(m) && !m.isShaderMaterial && !m.userData.pulse
  && !Object.hasOwn(m, 'onBeforeCompile') && !o.userData.halo && !o.userData.aura && !o.userData.ampliFx && !o.customDepthMaterial && !o.geometry.morphAttributes.position; };
function pieces(t) {
  let l = listes.get(t);
  if (l && l.racine === t.mesh.racine && tour - l.tour < 60) return l;
  const sortis = new Set(l?.objets.map(p => p.o)), objets = [];
  t.mesh.racine.traverse(o => { if (groupable(o)) { sortis.delete(o); objets.push({ o, cle: `${o.geometry.id}|${+o.castShadow}${+o.receiveShadow}|${o.renderOrder}|${cle(o.material)}` }); } });
  for (const o of sortis) o.layers.set(0); // pièce changée de matière ou retirée : elle reprend son dessin
  listes.set(t, l = { racine: t.mesh.racine, tour, objets }); return l;
}
function creer(scene, o, max) {
  const src = o.material, u = src.userData; let m;
  src.userData = {}; try { m = new src.constructor().copy(src); } finally { src.userData = u; } // copie : une même matière dessinée des deux façons changerait de programme à chaque image
  m.userData = u;
  const mesh = new THREE.InstancedMesh(o.geometry, m, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceMatrix.array.fill(0); mesh.castShadow = o.castShadow; mesh.receiveShadow = o.receiveShadow; mesh.renderOrder = o.renderOrder;
  mesh.onBeforeShadow = o.onBeforeShadow; mesh.onAfterShadow = o.onAfterShadow; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false;
  scene.add(mesh); return mesh;
}
const vu = (o, racine) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === racine) return true; } return false; };
// Juste avant le dessin (scene.js). garde : vrai si le dessin signale les programmes prêts (mesh.userData.pret)
const oeil = new THREE.Vector3(), loin = o => { const e = o.matrixWorld.elements; return (e[12] - oeil.x) ** 2 + (e[13] - oeil.y) ** 2 + (e[14] - oeil.z) ** 2; };
export function grouperToupies(scene, garde, cam) {
  oeil.setFromMatrixPosition(cam.matrixWorld);
  tour++; let neuf = tour % 2 === 0; // au plus un lot créé toutes les deux images : sa préparation ne se voit pas
  for (const l of lots.values()) l.membres.length = 0;
  for (const t of toupies) {
    const r = t.mesh.racine; if (r.parent !== scene || !r.visible) continue;
    r.updateMatrixWorld();
    for (const p of pieces(t).objets) { if (!vu(p.o, r)) continue; let l = lots.get(p.cle); if (!l) lots.set(p.cle, l = { membres: [], mesh: null, vu: 0 }); l.membres.push(p.o); }
  }
  for (const [k, l] of lots) {
    const n = l.membres.length;
    if (n < MINIMUM) {
      for (const o of l.membres) o.layers.set(0);
      if (l.mesh) { l.mesh.visible = false; if (!n && lots.size > LOTS_MAX && tour - l.vu > 600) { l.mesh.removeFromParent(); l.mesh.material.dispose(); l.mesh.dispose(); lots.delete(k); } }
      else if (!n) lots.delete(k);
      continue;
    }
    l.vu = tour;
    if (!l.mesh || l.mesh.instanceMatrix.count < n) {
      if (!neuf) { for (const o of l.membres) o.layers.set(0); if (l.mesh) l.mesh.visible = false; continue; }
      neuf = false;
      const a = l.mesh; l.mesh = creer(scene, l.membres[0], Math.max(n, a ? a.instanceMatrix.count * 2 : 8)); if (a) { a.removeFromParent(); a.material.dispose(); a.dispose(); } }
    const m = l.mesh, pret = !garde || m.userData.pret; // pas prêt : dessiné réduit à un point, les originaux restent affichés
    m.visible = true; m.count = pret ? n : 1;
    // verre et points lumineux : du plus loin au plus près, et le lot se range à la distance de sa pièce la plus proche (même ordre qu'avant)
    if (m.material.transparent) { l.membres.sort((a, b) => loin(b) - loin(a)); m.position.setFromMatrixPosition(l.membres[n - 1].matrixWorld); m.updateMatrix(); m.matrixWorldNeedsUpdate = true; }
    const T = m.instanceMatrix.array, { x, y, z } = m.position;
    if (pret) { for (let i = 0; i < n; i++) { const o = l.membres[i]; o.matrixWorld.toArray(T, i * 16); T[i * 16 + 12] -= x; T[i * 16 + 13] -= y; T[i * 16 + 14] -= z; o.layers.set(CALQUE_REGROUPE); } }
    else for (const o of l.membres) o.layers.set(0);
    m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true;
  }
}
export const lotsToupies = () => [...lots.values()].map(l => ({ n: l.membres.length, pret: !!l.mesh?.userData.pret }));
