// Regroupement des dessins (23/12, Louis : « rendre le jeu beaucoup plus fluide sans changer la qualité »).
// La carte graphique reçoit les MÊMES triangles et les MÊMES matières, mais en quelques gros envois au lieu de centaines de petits
// (chaque envoi coûte du temps processeur, deux fois avec les ombres). Trois outils :
// - fusionnerRigide : pièces fixes d'une toupie ou du lanceur (les pièces mobiles restent à part) ;
// - DecorFusionne : objets du décor ; un objet qui bouge (clic, animation) reprend tout seul son propre dessin ;
// - Essaim : objets identiques en grand nombre (cafards), un seul envoi par forme et par matière.
// Ancien rendu : globalThis.__SANS_REGROUPEMENT = true avant le chargement.
import * as THREE from 'three';

export const REGROUPER = !globalThis.__SANS_REGROUPEMENT;
// Calque des originaux regroupés : la caméra ne les dessine pas, mais ils gardent leur place, leurs animations et leurs clics
export const CALQUE_REGROUPE = 30;

const IGNORES = new Set(['uuid', 'id', 'name', 'version', '_listeners', 'userData', 'needsUpdate']);
const valeur = v => v == null || typeof v !== 'object' ? String(v) : v.isTexture ? v.uuid : v.isColor ? `${v.r},${v.g},${v.b}` : JSON.stringify(v);
// Deux matières au réglage identique peuvent partager un dessin
export function cleMatiere(m) {
  let s = m.type;
  for (const k of Object.keys(m)) if (!IGNORES.has(k) && typeof m[k] !== 'function') s += `|${k}=${valeur(m[k])}`;
  return s + JSON.stringify(m.userData);
}
const fusionnable = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.material.transparent
  && !o.material.isShaderMaterial && !o.geometry.morphAttributes.position && !o.customDepthMaterial
  && o.geometry.drawRange.start === 0 && o.geometry.drawRange.count === Infinity && Object.keys(o.geometry.attributes).every(a => ['position', 'normal', 'uv', 'uv1', 'color', 'tangent'].includes(a))
  && !(o.material.vertexColors && !o.geometry.attributes.color) && !o.geometry.attributes.tangent;

const v = new THREE.Vector3(), n3 = new THREE.Matrix3();
// Réunit des maillages (même matière) en une géométrie, chacun placé par sa matrice ; renvoie aussi la plage d'indices de chacun
function reunir(maillages, matrices, nc) { // nc : composantes de couleur par sommet (0, 3 ou 4)
  let nv = 0, ni = 0;
  for (const o of maillages) { nv += o.geometry.attributes.position.count; ni += o.geometry.index?.count ?? o.geometry.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = nc ? new Float32Array(nv * nc) : null;
  const ind = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), plages = [];
  let dv = 0, di = 0;
  maillages.forEach((o, k) => {
    const { position: P, normal: N, uv: U, color: C } = o.geometry.attributes, I = o.geometry.index, M = matrices[k], miroir = M.determinant() < 0;
    n3.getNormalMatrix(M);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(pos, (dv + i) * 3);
      if (N) v.fromBufferAttribute(N, i).applyNormalMatrix(n3).toArray(nor, (dv + i) * 3);
      if (U) { uv[(dv + i) * 2] = U.getX(i); uv[(dv + i) * 2 + 1] = U.getY(i); }
      for (let j = 0; j < nc; j++) col[(dv + i) * nc + j] = C.getComponent(i, j);
    }
    const c = I?.count ?? P.count;
    for (let i = 0; i < c; i++) { const j = miroir ? i - (i % 3) + (2 - (i % 3)) : i; ind[di + i] = dv + (I ? I.getX(j) : j); } // pièce en miroir : triangles retournés, même face visible
    plages.push([di, c]); dv += P.count; di += c;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) g.setAttribute('color', new THREE.BufferAttribute(col, nc));
  g.setIndex(new THREE.BufferAttribute(ind, 1));
  return { geo: g, plages };
}
const cleObjet = o => `${o.castShadow}|${o.receiveShadow}|${o.renderOrder}|${!!o.geometry.attributes.normal}|${!!o.geometry.attributes.uv}|${o.geometry.attributes.color?.itemSize || 0}|${cleMatiere(o.material)}`;

// Pièces rigides d'un modèle : fusionnées par matière à l'intérieur de chaque partie mobile. mobile(o) = vrai si le code du jeu
// fait bouger o ; garder(o) = vrai si sa matière est réglée à part. Les fusions sont retenues : 5 toupies identiques = 1 calcul.
const memoire = new Map(), MEMOIRE_MAX = 60;
const empreinte = o => (o.geometry.parameters && !o.geometry.parameters.shapes && !o.geometry.parameters.path ? o.geometry.type + JSON.stringify(o.geometry.parameters) + [...o.geometry.attributes.position.array.slice(0, 9)].map(x => x.toFixed(6)) + (o.geometry.attributes.color ? 'c' : '') : o.geometry.uuid);
export function fusionnerRigide(racine, mobile = () => false, garder = () => false) {
  if (!REGROUPER) return;
  const cadres = [racine];
  racine.traverse(o => { if (o !== racine && mobile(o)) cadres.push(o); });
  racine.updateMatrixWorld(true);
  const inv = new THREE.Matrix4();
  for (const cadre of cadres) {
    const lots = new Map();
    const visiter = o => {
      for (const e of o.children) if (e.visible && !cadres.includes(e)) visiter(e);
      if (o !== cadre && fusionnable(o) && !garder(o) && !o.children.length) { const k = cleObjet(o); (lots.get(k) || lots.set(k, []).get(k)).push(o); }
    };
    visiter(cadre); inv.copy(cadre.matrixWorld).invert();
    for (const lot of lots.values()) {
      if (lot.length < 2) continue;
      const mats = lot.map(o => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)), m0 = lot[0];
      const f = new THREE.Mesh(fusion('', lot, mats, m0.geometry.attributes.color?.itemSize || 0), m0.material);
      f.castShadow = m0.castShadow; f.receiveShadow = m0.receiveShadow; f.renderOrder = m0.renderOrder;
      f.userData.geoPartagee = true; f.userData.matPartage = !!m0.userData.matPartage; f.userData.skin = m0.userData.skin;
      for (const o of lot) {
        if (!o.userData.geoPartagee) o.geometry.dispose();
        if (!o.userData.matPartage && o.material !== f.material) o.material.dispose();
        o.removeFromParent();
      }
      cadre.add(f);
    }
    ombreCommune(cadre, cadres, inv);
  }
}
// L'ombre ne dépend que de la forme : toutes les pièces d'une même partie rigide projettent la leur en un seul dessin.
// Ce maillage n'existe que pour la carte d'ombres (aucun triangle dans l'image elle-même).
const matOmbre = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide].map(side => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side }));
function ombreCommune(cadre, cadres, inv) {
  const lots = [[], [], []];
  const visiter = o => { for (const e of o.children) if (e.visible && !cadres.includes(e)) {
    visiter(e);
    const m = e.material;
    if (e.isMesh && e.castShadow && !e.isInstancedMesh && !e.isSkinnedMesh && !Array.isArray(m) && m.visible && m.shadowSide == null && !m.alphaTest && !m.alphaMap && !m.displacementMap && !e.customDepthMaterial) lots[m.side].push(e);
  } };
  visiter(cadre); cadre.updateMatrixWorld(true);
  lots.forEach((lot, side) => {
    if (lot.length < 2) return;
    const mats = lot.map(o => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const f = new THREE.Mesh(fusion('ombre', lot, mats, 0), matOmbre[side]);
    f.geometry.setDrawRange(0, 0);
    f.onBeforeShadow = () => f.geometry.setDrawRange(0, Infinity); f.onAfterShadow = () => f.geometry.setDrawRange(0, 0);
    f.castShadow = true; f.userData.geoPartagee = f.userData.matPartage = true;
    for (const o of lot) o.castShadow = false;
    cadre.add(f);
  });
}
// Fusion retenue d'une fois sur l'autre
function fusion(genre, lot, mats, nc) {
  const cle = genre + lot.map((o, i) => empreinte(o) + mats[i].elements.map(x => x.toFixed(6)).join()).join(';');
  let geo = memoire.get(cle);
  if (!geo) {
    geo = reunir(lot, mats, nc).geo;
    if (memoire.size >= MEMOIRE_MAX) { const vieux = memoire.keys().next().value; memoire.get(vieux).dispose(); memoire.delete(vieux); } // dispose ne libère que la copie de la carte : elle est renvoyée si besoin
  } else memoire.delete(cle);
  memoire.set(cle, geo);
  return geo;
}

// Décor : tout ce qui n'a pas bougé depuis quelques images est dessiné d'un bloc. On surveille la place, la visibilité et la
// matière de chaque objet ; au premier mouvement il quitte le bloc pour de bon et se dessine seul.
const ATTENTE = 20; // images immobiles avant de fusionner
export class DecorFusionne {
  constructor(scene) { this.scene = scene; this.suivis = []; this.blocs = []; this.groupe = null; this.calme = 0; this.nb = -1; }
  vider() {
    for (const s of this.suivis) if (s.bloc) { s.o.layers.set(0); s.bloc = null; }
    for (const b of this.blocs) { b.mesh.removeFromParent(); b.mesh.geometry.dispose(); }
    this.blocs = [];
  }
  suivre(groupe) {
    this.vider(); this.groupe = groupe; this.calme = 0; this.fait = false; this.suivis = [];
    groupe?.traverse(o => { if (fusionnable(o)) this.suivis.push({ o, m: new THREE.Matrix4(), mat: null, eclat: 0, forme: 0, vu: null, seul: false, bloc: null, plage: null }); });
  }
  visible(o) { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === this.scene) return true; } return false; }
  sortir(s) {
    const { mesh } = s.bloc, [d, c] = s.plage, I = mesh.geometry.index;
    I.array.fill(0, d, d + c); I.needsUpdate = true; // triangles vides : l'objet disparaît du bloc
    // le bloc empruntait sa matière à cet objet : il passe à celle d'un objet resté en place
    if (mesh.material === s.o.material) mesh.material = this.suivis.find(x => x.bloc === s.bloc && x.o.material !== s.o.material)?.o.material || mesh.material;
    s.o.layers.set(0); s.bloc = null; s.seul = true;
  }
  // À appeler une fois par image, avant le rendu
  maj(groupe) {
    if (!REGROUPER) return;
    if (groupe !== this.groupe) this.suivre(groupe);
    if (!groupe) return;
    groupe.updateMatrixWorld();
    let bouge = 0, sortis = 0;
    for (const s of this.suivis) {
      if (s.seul) continue;
      const vu = this.visible(s.o), ecl = s.o.material.emissiveIntensity, forme = s.o.geometry.attributes.position.version;
      if (vu === s.vu && s.mat === s.o.material && s.eclat === ecl && s.forme === forme && s.m.equals(s.o.matrixWorld)) continue;
      const premier = s.vu === null;
      s.vu = vu; s.mat = s.o.material; s.eclat = ecl; s.forme = forme; s.m.copy(s.o.matrixWorld);
      if (s.bloc) { this.sortir(s); if (++sortis > 6) return this.suivre(groupe); /* écran tourné : tout a changé de place, on recommence */ } else if (!premier) s.bouges = (s.bouges || 0) + 1;
      if (s.bouges > 3) s.seul = true; else bouge++; // animé en permanence : toujours seul
    }
    if (bouge && !this.blocs.length) this.fait = false; // rien n'était réuni : on réessaiera une fois le calme revenu
    if (this.fait) return;
    this.calme = bouge ? 0 : this.calme + 1;
    if (this.calme < ATTENTE) return;
    this.fait = true;
    const lots = new Map();
    for (const s of this.suivis) if (!s.seul && s.vu) { const k = cleObjet(s.o); (lots.get(k) || lots.set(k, []).get(k)).push(s); }
    for (const lot of lots.values()) {
      if (lot.length < 2) continue;
      const { geo, plages } = reunir(lot.map(s => s.o), lot.map(s => s.m), lot[0].o.geometry.attributes.color?.itemSize || 0), m0 = lot[0].o;
      const mesh = new THREE.Mesh(geo, m0.material);
      mesh.castShadow = m0.castShadow; mesh.receiveShadow = m0.receiveShadow; mesh.renderOrder = m0.renderOrder; mesh.matrixAutoUpdate = false;
      this.scene.add(mesh); const bloc = { mesh }; this.blocs.push(bloc);
      lot.forEach((s, i) => { s.bloc = bloc; s.plage = plages[i]; s.o.layers.set(CALQUE_REGROUPE); });
    }
  }
}

// Beaucoup d'objets identiques : une liste de places par (forme, matière), envoyée une fois par image
const MIROIR = new THREE.Matrix4().makeScale(-1, 1, 1), tmp = new THREE.Matrix4();
export class Essaim {
  constructor(scene, miroirDe, ordre = 0) { this.scene = scene; this.miroirDe = miroirDe; this.ordre = ordre; this.lots = new Map(); }
  debut() { for (const l of this.lots.values()) l.n = 0; }
  // Range un maillage (matrice déjà à jour)
  ajouter(o) {
    const miroir = o.matrixWorld.determinant() < 0, geo = miroir ? this.miroirDe(o.geometry) : o.geometry, cle = geo.id + '/' + o.material.id;
    let l = this.lots.get(cle);
    if (!l) this.lots.set(cle, l = { n: 0, mesh: this.creer(geo, o.material, 32) });
    if (l.n >= l.mesh.instanceMatrix.count) { const a = l.mesh; l.mesh = this.creer(geo, o.material, a.instanceMatrix.count * 2); l.mesh.instanceMatrix.array.set(a.instanceMatrix.array); a.removeFromParent(); a.dispose(); }
    l.mesh.setMatrixAt(l.n++, miroir ? tmp.multiplyMatrices(o.matrixWorld, MIROIR) : o.matrixWorld);
  }
  creer(geo, mat, nb) {
    const m = new THREE.InstancedMesh(geo, mat, nb);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = true; m.frustumCulled = false; m.renderOrder = this.ordre; m.matrixAutoUpdate = false; m.count = 0; m.visible = false;
    this.scene.add(m); return m;
  }
  fin() {
    for (const l of this.lots.values()) {
      const { mesh } = l, i = mesh.instanceMatrix;
      mesh.visible = l.n > 0; mesh.count = l.n;
      if (l.n) { i.clearUpdateRanges(); i.addUpdateRange(0, l.n * 16); i.needsUpdate = true; }
    }
  }
}
