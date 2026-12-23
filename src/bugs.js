// Les cafards : ils tombent du ciel sur le bureau et s'y promènent. Plusieurs espèces (voir src/data/cafards.js) :
// gros, blindés, coureurs qui fuient, araignées qui tissent des toiles.
import * as THREE from 'three';
import { MODE_SUR, sansVernis } from './compat.js';
import { creerToileMesh, animerToile } from './pouvoirsFx.js';
import { RENDU_AVANT_FLUIDITE, scene } from './scene.js';
import { ARENE_R } from './config.js';
import { TYPES } from './data/cafards.js';
import { REGROUPER, CALQUE_REGROUPE, Essaim } from './regroupement.js';

// Option expérimentale : les mises à jour des instances ont ralenti le rendu lors du profil Chrome.
const PATTES_INSTANCIEES = globalThis.__PATTES_CAFARDS_INSTANCIEES === true && !RENDU_AVANT_FLUIDITE && !MODE_SUR;
// Tous les cafards dessinés ensemble (regroupement.js) : une seule liste de places par forme et par matière.
// Contrairement à l'essai ci-dessus (deux petites listes PAR cafard), le nombre d'envois ne dépend plus du nombre de cafards.
const ESSAIM = REGROUPER && !PATTES_INSTANCIEES && !RENDU_AVANT_FLUIDITE && !MODE_SUR;
let essaim = null;
export const cafards = [];
export const toiles = [];

// Formes simples, remplacées par le modèle détaillé (Blender : abdomen annelé, tête à mandibules, pronotum à rebord,
// patte articulée épineuse) dès qu'il est chargé — voir adopterModeleCafard
let corpsGeo = new THREE.SphereGeometry(1, 14, 10), teteGeo = corpsGeo, pronotumGeo = corpsGeo, patteArticulee = false;
let patteGeo = new THREE.CylinderGeometry(0.06, 0.04, 1, 5);
patteGeo.translate(0, -0.5, 0);
export function adopterModeleCafard(g) {
  if (!g?.abdomen) return;
  corpsGeo = g.abdomen; teteGeo = g.tete || corpsGeo; pronotumGeo = g.pronotum || corpsGeo;
  if (g.patte) { patteGeo = g.patte; patteArticulee = true; }
}
// 24/12 (Louis : « les cafards vont être transformés par des gobelins, certains poseront des pièges contre nous ») : premier gobelin (à la place
// du cafard de base) et gobelin piégeur (à la place de l'araignée : même vie, même effet, seul l'aspect change). Modèles : outils/blender/gobelins.py.
// Les autres espèces suivront une fois le style choisi. Ancien : globalThis.__CAFARDS_AVANT_GOBELINS = true
const GOBELINS = !globalThis.__CAFARDS_AVANT_GOBELINS;
let gob = null;
export function adopterModeleGobelin(g) { if (GOBELINS && g?.corps && g.jambe) gob = g; }
const matGobelin = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.62 });
const matPiege = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.42, metalness: 0.55 });
const matDore = new THREE.MeshStandardMaterial({ color: 0xffc531, roughness: 0.25, metalness: 0.9, emissive: 0x6b4a00, emissiveIntensity: 0.4 });
const matTete = new THREE.MeshStandardMaterial({ color: 0x2b170a, roughness: 0.5 });
const matPatte = new THREE.MeshStandardMaterial({ color: 0x1e1108, roughness: 0.8 });
// Carapace de cafard (dessinée une fois) : fente entre les deux élytres sur le dos, nervures en long,
// anneaux de l'abdomen sur les flancs, bords plus sombres. Vernis brillant (clearcoat) = chitine.
let texCarapace = null;
function carapace() {
  if (texCarapace) return texCarapace;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const fond = g.createLinearGradient(0, 0, 0, 256);
  fond.addColorStop(0, '#ffffff'); fond.addColorStop(0.45, '#e6e6e6'); fond.addColorStop(0.55, '#9a9a9a'); fond.addColorStop(1, '#6a6a6a');
  g.fillStyle = fond; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 5; // fente des élytres (méridien du dos)
  for (const u of [64, 192]) { g.beginPath(); g.moveTo(u, 0); g.lineTo(u, 128); g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; // nervures
  for (let u = 8; u < 256; u += 16) { g.beginPath(); g.moveTo(u, 10); g.lineTo(u, 120); g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; // anneaux de l'abdomen
  for (let v = 140; v < 250; v += 18) { g.beginPath(); g.moveTo(0, v); g.lineTo(256, v); g.stroke(); }
  texCarapace = new THREE.CanvasTexture(c); texCarapace.colorSpace = THREE.SRGBColorSpace;
  return texCarapace;
}
const matsCorps = {};
const matCorps = t => matsCorps[t] ||= sansVernis(new THREE.MeshPhysicalMaterial({
  color: TYPES[t].couleur, map: carapace(), roughness: TYPES[t].metal ? 0.25 : 0.45, metalness: TYPES[t].metal ? 0.8 : 0.1,
  clearcoat: 0.8, clearcoatRoughness: 0.25,
}));
const matPronotum = sansVernis(new THREE.MeshPhysicalMaterial({ color: 0x3a2412, roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.2 }));
// Antenne courbe (fouet), géométrie partagée, mise à l'échelle par cafard
const antenneGeo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.25, 0.35, 0.9), new THREE.Vector3(0.9, 0.1, 1.6)), 12, 0.035, 4);

const miroirs = new WeakMap();
function geometrieMiroir(geo) {
  if (!miroirs.has(geo)) {
    // L'instanciation exige un déterminant positif. On retourne la géométrie
    // et ses triangles pour conserver la même face visible et la même ombre.
    const miroir = geo.clone().scale(-1, 1, 1);
    const index = geo.index;
    const triangles = [];
    for (let i = 0; i < (index?.count ?? geo.attributes.position.count); i += 3) {
      triangles.push(index ? index.getX(i) : i, index ? index.getX(i + 2) : i + 2, index ? index.getX(i + 1) : i + 1);
    }
    miroir.setIndex(triangles);
    miroirs.set(geo, miroir);
  }
  return miroirs.get(geo);
}
function synchroniserPattes(lots) {
  for (const { mesh, pattes } of lots) {
    for (let i = 0; i < pattes.length; i++) {
      const p = pattes[i];
      p.updateMatrix();
      mesh.setMatrixAt(i, p.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
}

function mannequin(r) {
  // Un poteau en bois lesté, coiffé d'une cible rouge et blanche (immobile)
  const g = new THREE.Group(), bois = new THREE.MeshStandardMaterial({ color: 0xc8a165, roughness: 0.7 });
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.05, r * 0.35, 28), new THREE.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.6, roughness: 0.4 }));
  socle.position.y = r * 0.17;
  const poteau = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.62, r * 1.4, 24), bois);
  poteau.position.y = r * 1.05;
  g.add(socle, poteau);
  [[0.62, 0xd63a2a], [0.45, 0xf4efe6], [0.28, 0xd63a2a], [0.12, 0xf4efe6]].forEach(([k, c], i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r * k, r * k, 0.002, 28), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
    d.position.y = r * 1.76 + i * 0.0015; g.add(d);
  });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, pattes: [] };
}
// Gobelin : un corps et quatre membres qui se balancent, une seule matière. Unité du modèle = rayon de choc r.
const estGobelin = type => !!gob && (type === 'cafard' || type === 'araignee');
function gobelin(type, r, dore) {
  const g = new THREE.Group(), mat = dore ? matDore : matGobelin, piegeur = type === 'araignee', pattes = [];
  const poser = (geo, x, y, phase) => {
    const m = new THREE.Mesh(geo, mat); m.scale.setScalar(r); m.position.set(x * r, y * r, 0); g.add(m);
    if (phase != null) { m.userData = { phase }; pattes.push(m); }
  };
  poser(piegeur ? gob.corps_piegeur : gob.corps, 0, 0);
  poser(gob.jambe, -0.24, 0.55, 0); poser(gob.jambe, 0.24, 0.55, Math.PI);
  poser(gob.bras, 0.41, 1.04, 0); poser(piegeur ? gob.bras : gob.bras_gourdin, -0.41, 1.04, Math.PI);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, pattes, lots: [], gobelin: true };
}
function modele(type, r, dore) {
  if (type === 'mannequin') return mannequin(r);
  if (estGobelin(type)) return gobelin(type, r, dore);
  const g = new THREE.Group(), araignee = type === 'araignee', larve = type === 'larve';
  const corps = new THREE.Mesh(corpsGeo, dore ? matDore : matCorps(type));
  corps.scale.set(r * (araignee ? 0.8 : 0.75), r * (larve ? 0.5 : 0.38), r * (araignee ? 0.8 : type === 'coureur' ? 1.15 : 1));
  corps.position.y = r * 0.42;
  const tete = new THREE.Mesh(teteGeo, matTete);
  tete.scale.setScalar(r * 0.32);
  tete.position.set(0, r * 0.4, r * (araignee ? 0.75 : 0.95));
  g.add(corps, tete);
  if (type === 'blinde') { // plaques de carapace
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, r * 0.06, 6, 16, Math.PI), matCorps(type));
      pl.position.set(0, r * 0.45, (i - 1) * r * 0.45); pl.rotation.y = Math.PI / 2;
      g.add(pl);
    }
  }
  const pattes = [];
  const nb = larve ? 0 : araignee ? 8 : 6;
  const instancier = nb > 0 && PATTES_INSTANCIEES;
  for (let i = 0; i < nb; i++) {
    const cote = i < nb / 2 ? -1 : 1, rang = i % (nb / 2);
    const p = instancier ? new THREE.Object3D() : new THREE.Mesh(patteGeo, matPatte);
    // patte articulée : en miroir de chaque côté (le genou remonte toujours vers l'extérieur)
    p.scale.set(r * 0.5 * (patteArticulee && !instancier ? cote : 1), r * (araignee ? 1.2 : 0.7), r * 0.5);
    p.position.set(cote * r * 0.55, r * 0.4, (rang - (nb / 2 - 1) / 2) * r * 0.5);
    p.rotation.z = cote * (araignee ? 0.8 : 1.1);
    p.userData = { cote, phase: rang * 2.1 + (cote > 0 ? Math.PI : 0) };
    if (!instancier) g.add(p);
    pattes.push(p);
  }
  if (!araignee && !larve) {
    // Pronotum : le « bouclier » entre la tête et les ailes, typique du cafard
    const pr = new THREE.Mesh(pronotumGeo, dore ? matDore : matPronotum);
    pr.scale.set(r * 0.62, r * 0.26, r * 0.4);
    pr.position.set(0, r * 0.5, r * 0.62);
    g.add(pr);
    for (const c of [-1, 1]) { // antennes courbes, longues comme le corps
      const a = new THREE.Mesh(antenneGeo, matPatte);
      a.scale.set(c * r, r, r);
      a.position.set(c * r * 0.1, r * 0.45, r * 1.15);
      a.userData.antenne = c;
      g.add(a);
    }
  }
  const lots = [];
  if (instancier) {
    const milieu = patteArticulee ? nb / 2 : nb;
    for (let i = 0; i < nb; i += milieu) {
      const geo = patteArticulee && i === 0 ? geometrieMiroir(patteGeo) : patteGeo;
      const mesh = new THREE.InstancedMesh(geo, matPatte, milieu);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // Borne fixe valable pour toute la rotation d'une patte autour de son origine.
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      const rayon = geo.boundingSphere.center.length() + geo.boundingSphere.radius;
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), r * (1.2 + 1.2 * rayon));
      lots.push({ mesh, pattes: pattes.slice(i, i + milieu) });
      g.add(mesh);
    }
    synchroniserPattes(lots);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, pattes, lots };
}

// Un point au hasard dans le plateau rond (pas collé au bord ni sur le lanceur)
function pointAuHasard() {
  const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * (ARENE_R - 0.1);
  const x = Math.cos(a) * d, z = Math.sin(a) * d;
  return z > ARENE_R - 0.2 ? { x, z: z - 0.15 } : { x, z };
}

// vieBase : vie d'un cafard normal pour cette vague (les espèces multiplient)
export function ajouterCafard({ vieBase, type = 'cafard', dore = false, delai = 0, x, z }) {
  const t = TYPES[type];
  const r = (0.021 + Math.random() * 0.005) * t.taille;
  const { g, pattes, lots, gobelin } = modele(type, r, dore);
  const c = {
    type, t,
    ...(x != null ? { x, z } : pointAuHasard()),
    r, vie: vieBase * t.vie, vieMax: vieBase * t.vie, dore,
    armure: (t.armure || 0) * vieBase, // dégâts retirés à chaque coup
    masse: t.masse || 1,
    dir: Math.random() * Math.PI * 2,
    vitesse: (0.035 + Math.random() * 0.03) * t.vitesse,
    chute: x != null ? 0 : 0.5 + delai, // tombe du ciel (sauf les larves, pondues sur place)
    kx: 0, kz: 0, coup: 0, flash: 0, mort: 0,
    ponteT: 0, pontes: 0, toileT: 1 + Math.random() * 2, vieBase,
    g, pattes, lots, gobelin, corpsX: g.children[0]?.scale.x, pose: 0,
  };
  g.position.set(c.x, c.chute, c.z);
  g.traverse(o => { o.renderOrder = 7; }); // dessiné APRÈS les toiles (3/12 : les fils passaient par-dessus le corps des cafards)
  if (ESSAIM && type !== 'mannequin') {
    c.essaim = []; g.traverse(o => { if (o.isMesh) { o.layers.set(CALQUE_REGROUPE); c.essaim.push(o); } });
    g.matrixWorldAutoUpdate = false; // places calculées une fois par image, dans preparerRenduCafards
  }
  scene.add(g);
  cafards.push(c);
  return c;
}

// ---------------------------------------------------------------- Toiles d'araignée
const toileGeo = new THREE.CircleGeometry(1, 10);
const toileMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee, transparent: true, opacity: 0.35, depthWrite: false, wireframe: true });
// Piège à mâchoires du gobelin piégeur : MÊME zone, même durée et même ralentissement que la toile d'araignée qu'il remplace.
// Les mâchoires claquent quand une toupie entre dans la zone (w.contact, physics.js) et se rouvrent quand elle en sort.
function poserPiege(c) {
  const g = new THREE.Group(), pieces = [gob.piege_socle, gob.piege_machoire, gob.piege_machoire].map(geo => { const m = new THREE.Mesh(geo, matPiege); m.castShadow = m.receiveShadow = true; g.add(m); return m; });
  pieces[1].position.y = pieces[2].position.y = 0.07;
  g.position.set(c.x, 0.001, c.z); g.rotation.y = Math.random() * Math.PI * 2; g.scale.setScalar(0.001);
  if (ESSAIM) { for (const m of pieces) m.layers.set(CALQUE_REGROUPE); g.matrixWorldAutoUpdate = false; }
  scene.add(g);
  c.pose = 0.45; // il se baisse pour l'armer
  toiles.push({ x: c.x, z: c.z, r: 0.05, vie: 8, m: g, piege: pieces, ferme: 0, contact: 0, age: 0 });
}
function animerPiege(w, dt) {
  w.age += dt; w.contact = Math.max(0, w.contact - dt);
  w.ferme = w.contact > 0 ? Math.min(1, w.ferme + dt / 0.07) : Math.max(0, w.ferme - dt / 0.5);
  // toupie au milieu : les mâchoires butent sous sa couronne ; toupie sur le bord : elles se referment presque
  if (w.contact > 0) w.butee = 0.3 + 0.75 * Math.max(0, Math.min(1, (w.dist - 0.045) / 0.025));
  const angle = w.ferme * (w.butee || 0);
  w.piege[1].rotation.x = angle; w.piege[2].rotation.set(-angle, Math.PI, 0, 'XYZ');
  const k = Math.min(1, w.age / 0.25, Math.max(0.001, w.vie / 0.3)); // apparaît, puis se replie à la fin
  w.m.scale.setScalar(w.r * k); w.m.position.y = 0.001 + (w.contact > 0 ? 0.0012 * Math.random() : 0);
}
function retirerToile(w) { if (!w.piege) w.m.material.dispose(); w.m.removeFromParent(); }
function tisser(c) {
  if (c.gobelin) return poserPiege(c);
  const m = creerToileMesh(null); // toile d'araignée (cafard) : grise
  m.position.set(c.x, 0.002, c.z);
  toiles.push({ x: c.x, z: c.z, r: 0.05, vie: 8, m });
}
// Toile LANCÉE par une toupie (stat Lance-toile, 29/11) : un piège posé au sol, qui n'englue que les ennemis de son camp
const toileMatJoueur = new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.55, depthWrite: false, wireframe: true });
export function poserToile(x, z, r, vie, camp, force) {
  const m = creerToileMesh(camp); // bleu ciel = la mienne (sans effet sur moi), rouge = celle de l'adversaire (piège)
  m.position.set(x, 0.0025, z);
  toiles.push({ x, z, r, vie, camp, force, m, max: 0.95 });
}

// Toiles posées par les TOUPIES (pas celles des araignées, qui restent avec leurs cafards) : retirées pendant les attentes
// (7/12, Louis : en multijoueur, lasers et toiles du lancer précédent restaient figés sur le plateau « En attente des autres joueurs »)
export function viderToilesToupies() {
  for (let i = toiles.length - 1; i >= 0; i--) if (toiles[i].camp) { retirerToile(toiles[i]); toiles.splice(i, 1); }
}
function retirerCafard(c) {
  c.g.removeFromParent();
  for (const lot of c.lots || []) lot.mesh.dispose();
}
export function viderCafards() {
  for (const c of cafards) retirerCafard(c);
  cafards.length = 0;
  for (const w of toiles) retirerToile(w);
  toiles.length = 0;
}

export const vivants = () => cafards.filter(c => !c.mort && c.chute <= 0);

// Un envoi des poses à la carte par image, après tous les sous-pas du jeu.
export function preparerRenduCafards() {
  if (ESSAIM) {
    essaim ||= new Essaim(scene, geometrieMiroir, 7);
    essaim.debut();
    for (const c of cafards) if (c.essaim) { c.g.updateMatrixWorld(); for (const o of c.essaim) essaim.ajouter(o); }
    for (const w of toiles) if (w.piege) { w.m.updateMatrixWorld(); for (const o of w.piege) essaim.ajouter(o); }
    essaim.fin();
  }
  if (!PATTES_INSTANCIEES) return;
  for (const c of cafards) if (c.pattesModifiees) {
    synchroniserPattes(c.lots);
    c.pattesModifiees = false;
  }
}

// menaces : positions des toupies en jeu (les coureurs les fuient)
export function majCafards(dt, t, menaces = []) {
  for (let i = cafards.length - 1; i >= 0; i--) {
    const c = cafards[i];
    if (c.mort) { // aplati puis disparaît
      c.mort += dt;
      c.g.scale.y = Math.max(0.05, 1 - c.mort * 8);
      if (c.mort > 0.4) { retirerCafard(c); cafards.splice(i, 1); }
      continue;
    }
    if (c.chute > 0) {
      c.chute = Math.max(0, c.chute - dt * 1.4);
      c.g.position.set(c.x, Math.min(c.chute, 0.5), c.z);
      continue;
    }
    c.coup = Math.max(0, c.coup - dt);
    if (c.t.fixe) { c.kx = c.kz = 0; c.g.position.set(c.x, 0, c.z); continue; } // mannequin : ne bouge jamais
    c.dir += (Math.random() - 0.5) * 3 * dt;
    // Coureur : fuit la toupie la plus proche
    if (c.t.fuite) for (const m of menaces) {
      const d = Math.hypot(c.x - m.x, c.z - m.z);
      if (d < 0.12) { c.dir = Math.atan2(c.x - m.x, c.z - m.z) + (Math.random() - 0.5) * 0.6; break; }
    }
    // Araignée : tisse une toile de temps en temps
    if (c.t.toile && (c.toileT -= dt) <= 0) { c.toileT = 3.5 + Math.random() * 2; tisser(c); }
    let vx = Math.sin(c.dir) * c.vitesse + c.kx, vz = Math.cos(c.dir) * c.vitesse + c.kz;
    // Toile lancée par une toupie : le cafard s'y englue (il avance 4× moins vite)
    for (const w of toiles) if (w.camp && w.vie > 0 && Math.hypot(c.x - w.x, c.z - w.z) < w.r) { vx *= 0.25; vz *= 0.25; break; }
    c.kx *= Math.exp(-5 * dt); c.kz *= Math.exp(-5 * dt);
    c.x += vx * dt; c.z += vz * dt;
    const dc = Math.hypot(c.x, c.z), lim = ARENE_R - c.r;
    if (dc > lim) { // bord rond : il repart vers l'intérieur
      c.x *= lim / dc; c.z *= lim / dc;
      c.dir = Math.atan2(-c.x, -c.z) + (Math.random() - 0.5) * 1.2;
      c.kx *= -0.5; c.kz *= -0.5;
    }
    c.g.position.set(c.x, 0, c.z);
    c.g.rotation.y = c.dir;
    for (const p of c.pattes) p.rotation.x = Math.sin(t * (c.t.fuite ? 40 : 22) + p.userData.phase) * 0.5;
    if (c.lots?.length) c.pattesModifiees = true;
    c.flash = Math.max(0, c.flash - dt * 6);
    c.g.children[0].scale.x = c.corpsX * (1 + c.flash * 0.25);
    if (c.gobelin) { // il trottine en se dandinant ; le piégeur se baisse quand il pose
      const pas = t * (c.t.fuite ? 40 : 22) + c.r * 1e4;
      c.pose = Math.max(0, c.pose - dt);
      c.g.position.y = Math.abs(Math.sin(pas)) * c.r * 0.09; c.g.rotation.z = Math.sin(pas) * 0.07;
      c.g.scale.y = 1 - 0.35 * Math.sin(Math.PI * c.pose / 0.45);
    }
  }
  for (let i = toiles.length - 1; i >= 0; i--) {
    const w = toiles[i];
    w.vie -= dt;
    if (w.piege) animerPiege(w, dt);
    else if (animerToile(w, dt)) w.vie = 0; // déploiement, frémissement, capture
    else if (!w.prise) w.m.material.opacity = Math.min(w.max || 0.6, w.vie * 0.3);
    if (w.vie <= 0) { retirerToile(w); toiles.splice(i, 1); }
  }
}
