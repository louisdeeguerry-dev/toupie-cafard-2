// La scène 3D : rendu, caméra, bureau de jeu, et la vitrine de l'atelier.
import * as THREE from 'three';
import { initAmbiance, ambianceBureau3d, animerAmbiance, DESSUS_TABLE, decorModeles, avecModeles, rendreCliquable, activerClicsDecor, cadrerAmbiance, BUREAU_BOIS_AVANT } from './ambiance3d.js';
import { decorTerrainPret } from './decorTerrains.js';
import { bureau2, pieces2, LUMIERE2, TEINTE } from './bureau2.js'; // 24/12 : nouveau bureau bois, ancien : ?bureau2=0
import { majSuivi, majSuiviDuel, pousserDuel, etatDuel } from './camSuivi.js'; // 25/12 : suivi de la toupie contre les gobelins
import { cuve2, poserCuve, avantRendu, apresRendu } from './cuve2.js'; // 24/12 : nouvelle Cuve, ancienne : ?cuve2=0
import { EFFETS_GROUPES, poserEffets } from './effetsGroupes.js'; // 30/12 : petits effets identiques en un envoi
import { RGBELoader } from '../vendor/jsm/loaders/RGBELoader.js';
import { MODE_SUR, retenirModeSur } from './compat.js';
import { avecFond, prochaineImage } from './horlogeFond.js';
import { DESK_X, ARENE_R, RAIL_R, RAIL_ANGLE_BASE, ARENE_R_BASE, ARENE_R_DUEL_NEUTRE, rayonArene, PART_CARRE } from './config.js';
import { EffectComposer } from '../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/jsm/postprocessing/OutputPass.js';

export const conteneur = document.getElementById('jeu');
export const RENDU_AVANT_FLUIDITE = !!globalThis.__RENDU_AVANT_FLUIDITE;
// Anticrénelage coûteux et peu utile sur les écrans de téléphone très denses : coupé sur les appareils tactiles à forte densité
const ECRAN_DENSE_TACTILE = (window.devicePixelRatio || 1) >= 2 && matchMedia('(pointer: coarse)').matches;
export const renderer = new THREE.WebGLRenderer({ antialias: !ECRAN_DENSE_TACTILE && !MODE_SUR, powerPreference: MODE_SUR ? 'default' : 'high-performance' });
renderer.setPixelRatio(Math.min(MODE_SUR ? 1.5 : 2, window.devicePixelRatio || 1));
renderer.debug.checkShaderErrors = false; // la vérification synchrone des shaders fige l'image à chaque compilation (saccades)
renderer.shadowMap.enabled = !MODE_SUR; // mode sûr (compat.js) : pas d'ombres
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.85; // l'HDRI de studio éclaire plus que l'ancien studio généré
if (!RENDU_AVANT_FLUIDITE) renderer.info.autoReset = false;
conteneur.appendChild(renderer.domElement);
// 5/12 : contexte 3D perdu (trop de contextes ouverts, appli en arrière-plan, pilote graphique…) : on le dit au lieu d'un écran noir
// État de la carte graphique pour l'écran de panne (programmes = shaders compilés, textures, géométries, objets dessinés)
window.__infoGpu = () => { const i = renderer.info; return `GPU : ${i.programs?.length ?? '?'} shaders · ${i.memory.textures} textures · ${i.memory.geometries} géométries · ${i.render.calls} dessins/image · ${i.render.triangles} triangles · résolution ×${renderer.getPixelRatio()} · mode sûr ${MODE_SUR ? 'oui' : 'non'}`; };
let retour = -1e9; document.addEventListener('visibilitychange', () => { if (!document.hidden) retour = performance.now(); });
renderer.domElement.addEventListener('webglcontextlost', contextePerdu);
function contextePerdu(e) {
  window.__fil?.('💥 contexte 3D perdu');
  e.preventDefault();
  // 31/12 : page cachée ou tout juste revenue : le téléphone a repris la carte graphique, ce n'est pas un manque de mémoire. On attend qu'il la rende ;
  // qualité et mode sûr n'ont pas à en souffrir. Pas rendue 6 s après le retour : vraie panne, comme avant.
  if (avecFond() && !e.suite && (document.hidden || performance.now() - retour < 3000)) {
    const verifier = () => { if (!renderer.getContext().isContextLost()) return; if (document.hidden) return attendre(); contextePerdu({ preventDefault() {}, suite: true }); };
    const attendre = () => document.addEventListener('visibilitychange', () => setTimeout(verifier, 6000), { once: true });
    if (document.hidden) attendre(); else setTimeout(verifier, 6000);
    return;
  }
  // La prochaine fois, on démarre en qualité minimale (moins de mémoire graphique)
  try { const p = JSON.parse(localStorage.getItem('tc2-parametres') || '{}'); p.cranAuto = 'minimale'; localStorage.setItem('tc2-parametres', JSON.stringify(p)); } catch { /* stockage bloqué */ }
  retenirModeSur(); // et en mode sûr (compat.js)
  setTimeout(() => { if (renderer.getContext().isContextLost()) window.__ecranPanne?.('La 3D s\'est arrêtée : le téléphone a manqué de mémoire graphique', 'memoire'); }, e.suite ? 0 : 3000);
}

// Post-traitement : un halo doux (bloom) autour de ce qui brille (voyants, étincelles, néons, lueurs des pièces).
// Un seul « composeur » pour le bureau et la vitrine : on change juste la scène et la caméra à chaque image.
const composeur = new EffectComposer(renderer);
const passeRendu = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
class HaloReduit extends UnrealBloomPass {
  setSize(w, h) { super.setSize(Math.max(2, w * 0.75), Math.max(2, h * 0.75)); }
}
const BloomPass = RENDU_AVANT_FLUIDITE ? UnrealBloomPass : HaloReduit;
const halo = new BloomPass(new THREE.Vector2(256, 256), 0.45, 0.5, 0.92);
if (!RENDU_AVANT_FLUIDITE) {
  for (const cible of [halo.renderTargetBright, ...halo.renderTargetsHorizontal, ...halo.renderTargetsVertical]) cible.depthBuffer = false;
}
composeur.addPass(passeRendu); composeur.addPass(halo); composeur.addPass(new OutputPass());
// Réglages graphiques (Paramètres) : qualité d'image (résolution), ombres, halo lumineux
const graph = { halo: true };
const tailleRendu = { w: 0, h: 0, ratio: 0 };
// 27/12 (boutique sur téléphone, Louis : « image de meilleure qualité ») : la boutique, scène fixe et légère, peut se dessiner plus finement
// que le reste du jeu (resolutionBoutique) ; normal = la résolution du réglage graphique, rendue en sortant. Les parties ne changent pas.
const ratioGraph = { normal: 1, boutique: 0 };
export const ratioNormal = () => ratioGraph.normal;
export function resolutionBoutique(r) {
  ratioGraph.boutique = r || 0; const cible = ratioGraph.boutique || ratioGraph.normal;
  if (!RENDU_AVANT_FLUIDITE && renderer.getPixelRatio() !== cible) redimensionner(conteneur.clientWidth || innerWidth, conteneur.clientHeight || innerHeight, cible);
}
let decorBois = null, bureauActuel = 'bois', mtOrigine = null;
export function reglerGraphismes({ qualite = 'haute', ombres = true, halo = true } = {}) {
  if (MODE_SUR) { ombres = false; halo = false; if (qualite === 'haute') qualite = 'moyenne'; } // mode sûr : jamais d'ombres ni de halo
  const dpr = window.devicePixelRatio || 1;
  const ratio = qualite === 'basse' ? Math.min(0.75, dpr) : qualite === 'moyenne' ? Math.min(1, dpr) : Math.min(2, dpr);
  const taille = qualite === 'haute' ? 2048 : qualite === 'moyenne' ? 1024 : 512;
  const changerOmbres = renderer.shadowMap.enabled !== ombres;
  const changerTaille = lampe.shadow.mapSize.x !== taille;
  ratioGraph.normal = ratio; const ratioVoulu = ratioGraph.boutique || ratio; // boutique ouverte : elle garde sa résolution jusqu'à la sortie
  const changerRatio = renderer.getPixelRatio() !== ratioVoulu;
  if (!RENDU_AVANT_FLUIDITE && !changerOmbres && !changerTaille && !changerRatio && graph.halo === halo) return;
  if (RENDU_AVANT_FLUIDITE) renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = ombres;
  if (ombrePlateau) ombrePlateau.visible = ombres && plateau.material === placage;
  if (nappe2) nappe2.visible = ombres && plateau.material === pieces2().plateau; // bureau 2
  if (changerTaille) { lampe.shadow.mapSize.set(taille, taille); lampe.shadow.map?.dispose(); lampe.shadow.map = null; }
  if (RENDU_AVANT_FLUIDITE) scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
  graph.halo = halo;
  if (RENDU_AVANT_FLUIDITE) cadrer();
  else if (changerRatio) redimensionner(conteneur.clientWidth || innerWidth, conteneur.clientHeight || innerHeight, ratioVoulu);
}
export function rendre(sc, cam) {
  if (sc !== scene) return dessiner(sc, cam);
  avantRendu(scene); // Cuve 2 : ce qui est posé dans le bol descend sur la pente, le temps du dessin
  ombresAlternees();
  try { if (EFFETS_GROUPES) poserEffets(scene, cam); grouper?.(scene, !SHADERS_AVANT, cam); garde.actif = !SHADERS_AVANT; dessiner(sc, cam); } finally { garde.actif = false; renderer.shadowMap.autoUpdate = true; apresRendu(); }
}
let grouper = null; // toupiesGroupees.js, branché par main.js (il importe la physique, qui importe ce fichier)
export const brancherGroupeur = f => { grouper = f; };
// 30/12 : qualité moyenne ou basse (téléphone) : les ombres sont recalculées une image sur deux. Qualité haute : à chaque image, comme avant.
// Ancien fonctionnement : globalThis.__OMBRES_CHAQUE_IMAGE_AVANT = true
let tourOmbre = 0;
function ombresAlternees() {
  const sm = renderer.shadowMap; if (globalThis.__OMBRES_CHAQUE_IMAGE_AVANT || lampe.shadow.mapSize.x >= 2048 || !lampe.shadow.map) { sm.autoUpdate = true; return; }
  sm.autoUpdate = false; if (++tourOmbre % 2) sm.needsUpdate = true;
}
// 30/12 (Louis : « vraiment plus fluide ») : une matière dont le programme se compile encore n'arrête plus l'image (jusqu'à 3 s de blocage au
// passage atelier → partie) : l'objet attend quelques images, le reste du jeu continue. Compilation faite par la carte graphique, en parallèle.
// Ancien fonctionnement : globalThis.__SHADERS_BLOQUANTS_AVANT = true avant le chargement.
const SHADERS_AVANT = !!globalThis.__SHADERS_BLOQUANTS_AVANT, PAS_PRET = {};
const garde = { actif: false, attendus: 0, neufs: Infinity };
{
  const gl = renderer.getContext(), parallele = gl.getExtension('KHR_parallel_shader_compile'), lire = gl.getProgramParameter, vus = new WeakMap();
  if (!SHADERS_AVANT) {
    gl.getProgramParameter = function (p, q) {
      if (garde.actif && q === gl.ACTIVE_UNIFORMS) { // three.js demande la liste des réglages du programme : c'est là que l'image se figeait
        if (parallele) {
          const t = performance.now(), v = vus.get(p);
          if (v !== true && (v > t || !lire.call(gl, p, parallele.COMPLETION_STATUS_KHR))) { if (!(v > t)) vus.set(p, t + 25); throw PAS_PRET; }
          vus.set(p, true);
        }
        if (garde.neufs-- <= 0) throw PAS_PRET; // préchauffage : quelques programmes par image
      }
      return lire.call(gl, p, q);
    };
    const dessin = renderer.renderBufferDirect;
    renderer.renderBufferDirect = function (cam, sc, geo, mat, objet, groupe) {
      if (!garde.actif) return dessin(cam, sc, geo, mat, objet, groupe);
      if (sc && !sc.isScene) { garde.actif = false; try { return dessin(cam, sc, geo, mat, objet, groupe); } finally { garde.actif = true; } } // halo et sortie : toujours dessinés, quitte à attendre (31/12 : recompilés après une carte graphique rendue, ils arrêtaient le jeu)
      try { dessin(cam, sc, geo, mat, objet, groupe); if (sc && objet.isInstancedMesh) objet.userData.pret = true; } catch (e) { if (e !== PAS_PRET) throw e; garde.attendus++; }
    };
  }
}
// Prépare la scène de jeu pendant l'accueil : dessinée hors de l'écran, toute entière, quelques programmes neufs à la fois. Vrai quand tout est prêt.
let camChauffe = null;
export function chaufferJeu(neufs = 3) {
  if (SHADERS_AVANT) return true;
  camChauffe ||= new THREE.PerspectiveCamera(110, 1, 0.01, 20); // très large : rien n'est écarté
  camChauffe.layers.mask = camera.layers.mask; camChauffe.position.set(0, 2.2, 1.2); camChauffe.lookAt(0, 0, 0); camChauffe.updateMatrixWorld();
  garde.attendus = 0; garde.neufs = neufs; composeur.renderToScreen = false;
  try { rendre(scene, camChauffe); } finally { composeur.renderToScreen = true; garde.neufs = Infinity; }
  return !garde.attendus;
}
function dessiner(sc, cam) {
  if (!RENDU_AVANT_FLUIDITE) renderer.info.reset();
  if (!graph.halo) { renderer.render(sc, cam); return; } // sans halo : rendu direct, plus léger
  passeRendu.scene = sc; passeRendu.camera = cam;
  // La vitrine est déjà très éclairée (projecteurs) : halo plus discret et réservé aux vraies sources de lumière
  const vit = sc === vitrine;
  const boisMat = sc === scene && bureauActuel === 'bois' && !BUREAU_BOIS_AVANT;
  halo.strength = vit ? 0.12 : boisMat ? 0.18 : 0.35;
  halo.threshold = vit ? 1.35 : boisMat ? 1.3 : 1.0;
  composeur.render();
}

// 27/12 (duels fluides) : compile en arrière-plan les matériaux de ces objets (même s'ils sont cachés), avec les lumières
// et la cible du rendu de jeu ; la promesse se résout quand les shaders sont prêts (sans figer l'image).
export function compilerEnAvance(racines) {
  if (!renderer.compileAsync) return Promise.resolve();
  const lot = new THREE.Group();
  for (const r of racines) r.traverse(o => { if (o.material) { const c = o.clone(false); c.visible = true; lot.add(c); } });
  const cible = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(graph.halo ? composeur.readBuffer : null);
    return renderer.compileAsync(lot, camera, scene).catch(() => {});
  } finally { renderer.setRenderTarget(cible); }
}

// Compile les matériaux réels, par petits groupes, avec les lumières et la cible du rendu de jeu.
export async function prechaufferScene(encore, impact) {
  if (!renderer.compileAsync) return;
  const objets = [];
  const retenir = o => { if (o.material && o.layers.test(camera.layers)) objets.push(o); };
  impact?.traverseVisible(retenir);
  scene.traverseVisible(retenir);
  for (let i = 0; i < objets.length && encore(); i += 16) {
    const lot = new THREE.Group();
    for (const o of objets.slice(i, i + 16)) lot.add(o.clone(false));
    const cible = renderer.getRenderTarget();
    let compilation;
    try {
      renderer.setRenderTarget(graph.halo ? composeur.readBuffer : null);
      compilation = renderer.compileAsync(lot, camera, scene);
    } finally { renderer.setRenderTarget(cible); }
    await compilation;
    await prochaineImage();
  }
  if (encore() && graph.halo) {
    if (impact) scene.add(impact);
    composeur.renderToScreen = false;
    try { rendre(scene, camera); }
    finally { composeur.renderToScreen = true; impact?.removeFromParent(); }
  }
}

// ---------------------------------------------------------------- Le bureau
export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1d1712);
scene.fog = new THREE.Fog(0x1d1712, 2.5, 6);
export const camera = new THREE.PerspectiveCamera(42, 1, 0.01, 20);

const hemi = new THREE.HemisphereLight(0xfff1dc, 0x2a1d14, 0.75);
scene.add(hemi);
const lampe = new THREE.DirectionalLight(0xffe2b8, 2.2);
lampe.position.set(-0.6, 1.6, 0.5);
lampe.castShadow = true;
lampe.shadow.mapSize.set(2048, 2048);
Object.assign(lampe.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.1, far: 4 }); // 17/12 : ±1 → ±1,3 (les objets du décor au bord de la table avaient une ombre coupée)
lampe.shadow.normalBias = 0.003; // 17/12 : petits objets sur la table sans « acné » d'ombre
lampe.shadow.bias = -0.0005;
scene.add(lampe);
const contre = new THREE.PointLight(0x7fa8ff, 0.6, 4);
contre.position.set(0.8, 0.6, -1);
scene.add(contre);

// Plateau en bois avec lattes (texture dessinée)
function textureBois() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  const lattes = 8;
  for (let i = 0; i < lattes; i++) {
    const h = 26 + Math.random() * 8;
    g.fillStyle = `hsl(${h}, 45%, ${30 + Math.random() * 8}%)`;
    g.fillRect(0, (i * 1024) / lattes, 1024, 1024 / lattes);
    for (let k = 0; k < 60; k++) {
      g.strokeStyle = `hsla(${h}, 40%, ${20 + Math.random() * 25}%, 0.25)`;
      g.lineWidth = 1 + Math.random() * 2;
      const y = (i * 1024) / lattes + Math.random() * (1024 / lattes);
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(300, y + Math.random() * 6 - 3, 700, y + Math.random() * 6 - 3, 1024, y);
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(0, (i * 1024) / lattes, 1024, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const bois = new THREE.MeshStandardMaterial({ map: textureBois(), roughness: 0.45, metalness: 0.05 });
// Placage dessiné une fois, avec une seule texture pour le veinage et les filets incrustés.
function marqueterie() {
  const c = document.createElement('canvas');
  const taille = 1024, centre = taille / 2;
  c.width = c.height = taille;
  const g = c.getContext('2d');
  let graine = 109;
  const tirage = () => (graine = graine * 16807 % 2147483647) / 2147483647;
  const fond = g.createLinearGradient(0, 0, taille, taille);
  fond.addColorStop(0, '#b28053'); fond.addColorStop(0.55, '#a47147'); fond.addColorStop(1, '#95613b');
  g.fillStyle = fond; g.fillRect(0, 0, taille, taille);
  for (let i = 0; i < 1450; i++) {
    const y = tirage() * taille, phase = tirage() * 6.28, amplitude = 2 + tirage() ** 3 * 24;
    g.strokeStyle = i % 4 ? '#512a16' : '#f5cb91';
    g.globalAlpha = 0.025 + tirage() ** 2 * 0.14;
    g.lineWidth = 0.6 + tirage() ** 2 * 3.2;
    g.beginPath();
    for (let x = 0; x <= taille; x += 8) {
      const noeud = Math.exp(-(((x - 380) / 200) ** 2)) * Math.sin(y / 34) * 17;
      const veine = y + amplitude * Math.sin(x / 175 + phase) + noeud;
      if (x === 0) g.moveTo(x, veine); else g.lineTo(x, veine);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  const anneau = (r, largeur, teinte) => {
    g.beginPath(); g.arc(centre, centre, r, 0, Math.PI * 2);
    g.strokeStyle = teinte; g.lineWidth = largeur; g.stroke();
  };
  // La bande sombre et les deux filets restent au bord, avec un contraste bas sous le rail.
  anneau(485, 29, 'rgba(77,41,23,.40)');
  anneau(472, 2, '#744728');
  anneau(476, 2.4, '#c49764');
  anneau(493, 2.5, '#be8c59');
  anneau(498, 3, '#78492e');
  for (let i = 0; i < 24; i++) {
    g.save(); g.translate(centre, centre); g.rotate(i * Math.PI / 12);
    g.fillStyle = '#b9895b'; g.beginPath();
    g.moveTo(479, 0); g.lineTo(485, -5); g.lineTo(491, 0); g.lineTo(485, 5);
    g.closePath(); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const placage = new THREE.MeshStandardMaterial({ roughness: 0.79, envMapIntensity: 0.38 });
const plateau = new THREE.Mesh(new THREE.CylinderGeometry(ARENE_R, ARENE_R, 0.04, 96), bois);
plateau.position.y = -0.02;
plateau.receiveShadow = true;
scene.add(plateau);

// Rebords (la toupie rebondit dessus)
const rebordMat = new THREE.MeshStandardMaterial({ color: 0x3b2516, roughness: 0.6 });
let REBORD_NEUTRE = { color: 0x3b2516, emissive: 0x000000, roughness: 0.6 }; // change avec le thème du bureau
const rebordRond = new THREE.Mesh(new THREE.TorusGeometry(ARENE_R + 0.014, 0.018, 16, 128), rebordMat);
const rebordAvant = rebordRond.geometry;
const moulure = new THREE.LatheGeometry([
  [0.596, -0.022], [0.596, -0.004], [0.599, 0.008], [0.605, 0.015],
  [0.614, 0.018], [0.623, 0.015], [0.630, 0.007], [0.632, 0],
  [0.629, -0.004], [0.632, -0.007], [0.632, -0.013], [0.626, -0.022],
].reverse().map(([r, y]) => new THREE.Vector2(r, y)), 128).rotateX(-Math.PI / 2);
rebordRond.rotation.x = Math.PI / 2;
rebordRond.position.y = 0.012;
rebordRond.castShadow = rebordRond.receiveShadow = true;
scene.add(rebordRond);
// Terrain rebondissant : plateau carré (côtés plats face aux lanceurs, demi-côté = ARENE_R),
// avec 4 bandes rebondissantes droites (comme des bandes de billard) ; voir les rebonds dans physics.js
const carre = new THREE.Group();
{
  const p = new THREE.Mesh(new THREE.BoxGeometry(2 * ARENE_R, 0.04, 2 * ARENE_R), bois);
  p.position.y = -0.019; p.receiveShadow = true;
  carre.add(p);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2 * ARENE_R + 0.064, 16), rebordMat);
    b.rotation.z = Math.PI / 2; b.rotation.y = -a + Math.PI / 2; // bande couchée, parallèle au côté
    b.position.set(Math.cos(a) * (ARENE_R + 0.014), 0.012, Math.sin(a) * (ARENE_R + 0.014));
    b.castShadow = b.receiveShadow = true;
    carre.add(b);
  }
  carre.visible = false;
  scene.add(carre);
}

// Table et sol autour
const boisTable = textureBois().clone(); boisTable.wrapS = boisTable.wrapT = THREE.RepeatWrapping; boisTable.repeat.set(2.5, 1.4); boisTable.needsUpdate = true;
const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 1.8), new THREE.MeshStandardMaterial({ color: 0x5a3c26, map: boisTable, roughness: 0.6 }));
table.position.y = -0.07;
table.receiveShadow = true;
scene.add(table);
// Ombre de contact précalculée, une seule carte au niveau de la table.
let ombrePlateau = null, nappe2 = null; // nappe2 : ombre et lumière de la table du bureau 2
function creerOmbrePlateau() {
  const t = toile(128, 128, g => {
    const d = g.createRadialGradient(64, 64, 50, 64, 64, 64);
    d.addColorStop(0, '#1b0c07b5'); d.addColorStop(0.46, '#1b0c0760');
    d.addColorStop(1, '#1b0c0700');
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(1.47, 1.47), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  o.rotation.x = -Math.PI / 2; o.position.y = -0.039;
  scene.add(o); return o;
}

// Rail du lanceur (bas du bureau) et rail adverse (haut, pour les duels)
const railMat = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 0.5, metalness: 0.3 });
// Rails en arc de cercle (le lanceur glisse dessus)
function geoRail(haut, demi = RAIL_ANGLE_BASE) {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = -demi - 0.06 + ((2 * demi + 0.12) * i) / 40;
    pts.push(new THREE.Vector3(Math.sin(a) * RAIL_ANGLE_R0, 0.003, (haut ? -1 : 1) * Math.cos(a) * RAIL_ANGLE_R0));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.004, 6, false);
}
const RAIL_ANGLE_R0 = RAIL_R; // rayon du rail à 60 cm (mis à l'échelle avec le plateau)
// Mêlée : le rail du joueur couvre sa part du bord (360° / nombre de joueurs)
let demiRail = RAIL_ANGLE_BASE;
export function majRail(demi = RAIL_ANGLE_BASE) { if (Math.abs(demi - demiRail) < 1e-6) return; demiRail = demi; railJoueur.geometry.dispose(); railJoueur.geometry = geoRail(false, Math.min(demi, Math.PI / 2 - 0.06)); }
function rail(haut) {
  const m = new THREE.Mesh(geoRail(haut), railMat);
  scene.add(m);
  return m;
}
const railJoueur = rail(false);
export const railAdverse = rail(true);
railAdverse.visible = false;

// ---------------------------------------------------------------- Décor des terrains de duel
const cuve = new THREE.Group();
for (const r of [0.12, 0.24, 0.36, 0.48]) {
  const anneau = new THREE.Mesh(new THREE.RingGeometry(r - 0.004, r, 64), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.08 + r * 0.25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  anneau.renderOrder = 1;
  anneau.rotation.x = -Math.PI / 2;
  anneau.position.y = 0.0006;
  cuve.add(anneau);
}
cuve.visible = false;
scene.add(cuve);
// En duel, l'arène est légèrement creusée (pente douce vers le centre, CHOC.cuvette dans physics.js) : des cercles très
// légers le montrent (la Cuve, très creusée, a les siens, plus marqués)
const creux = new THREE.Group();
for (const r of [0.15, 0.3, 0.45]) {
  const anneau = new THREE.Mesh(new THREE.RingGeometry(r - 0.003, r, 64), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.05 + r * 0.08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  anneau.renderOrder = 1;
  anneau.rotation.x = -Math.PI / 2;
  anneau.position.y = 0.0006;
  creux.add(anneau);
}
creux.visible = false;
scene.add(creux);
// ---------------------------------------------------------------- Habillage détaillé (modèles Blender, chargés au démarrage)
// Décor du bureau, bandes à ressorts du terrain rebondissant, coulures de colle, pente de la cuve. Sans modèles : formes simples.
const habits = { rebond: null, collant: null, cuve: null };
export function habiller({ modeleDetaille, modeleBrut }) {
  const decor = modeleBrut('decor-bureau');
  if (decor) { decor.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); decor.position.y = DESSUS_TABLE; scene.add(decor); decorBois = decor; }
  decorModeles(modeleBrut); // 17/12 : objets séparés et animés (decor-objets.glb) ; le décor v1 ci-dessus reste, masqué (__DECOR_V1)
  if (decorBois) decorBois.visible = bureauActuel === 'bois' && (!avecModeles() || !!globalThis.__DECOR_V1);
  const ga = cache.decors.atelier; if (ga) ga.visible = bureauActuel === 'atelier' && (!avecModeles() || !!globalThis.__DECOR_V1);
  const bandes = new THREE.Group();
  for (let k = 0; k < 4; k++) {
    const b = modeleDetaille('terrain-rebond', rebordMat, 0);
    if (!b) break;
    const a = (k * Math.PI) / 2; // chaque bande : ressorts tournés vers l'extérieur (ils repoussent la toupie vers le centre)
    b.position.set(Math.cos(a) * (ARENE_R + 0.014), 0, Math.sin(a) * (ARENE_R + 0.014));
    b.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
    bandes.add(b);
  }
  if (bandes.children.length) {
    carre.children.filter(o => o.geometry?.type === 'CylinderGeometry').forEach(o => { o.visible = false; });
    carre.add(bandes); habits.rebond = bandes;
  }
  habits.collant = modeleDetaille('terrain-collant', rebordMat, 0);
  habits.cuve = modeleDetaille('terrain-cuve', bois, 0);
  // Pente de la cuve : même projection du bois que le dessus du plateau (les veines continuent sans couture)
  habits.cuve?.traverse(o => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / (2 * ARENE_R) + 0.5, p.getX(i) / (2 * ARENE_R) + 0.5);
    uv.needsUpdate = true;
  });
  for (const h of [habits.collant, habits.cuve]) if (h) { h.visible = false; scene.add(h); }
  decorTerrain(dernierTerrain.id, dernierTerrain.duel);
}
const dernierTerrain = { id: null, duel: false };
export function decorTerrain(id, duel = false) {
  dernierTerrain.id = id; dernierTerrain.duel = duel;
  if (habits.collant) habits.collant.visible = id === 'collant';
  if (habits.cuve) habits.cuve.visible = id === 'cuve';
  const c = id === 'rebond' ? { color: 0x2f80ed, emissive: 0x0b3b8a, roughness: 0.3 }
    : id === 'collant' ? { color: 0x7dbb3a, emissive: 0x1f3d05, roughness: 0.1 }
    : REBORD_NEUTRE;
  rebordMat.color.setHex(c.color); rebordMat.emissive.setHex(c.emissive); rebordMat.roughness = c.roughness;
  const boisRefait = bureauActuel === 'bois' && !BUREAU_BOIS_AVANT && id !== 'rebond' && id !== 'cuve' && id !== 'collant';
  const b2 = boisRefait && bureau2() ? pieces2() : null; // bureau 2 : plateau, rebord et laiton
  if (boisRefait && !b2 && !placage.map) { placage.map = marqueterie(); placage.needsUpdate = true; }
  plateau.material = b2 ? b2.plateau : boisRefait ? placage : bois;
  rebordRond.geometry = b2 ? b2.rebord : boisRefait ? moulure : rebordAvant;
  rebordRond.material = b2 ? b2.rebordMat : rebordMat;
  if (b2) rebordRond.add(b2.laiton); else rebordRond.clear();
  cuve.visible = id === 'cuve';
  const c2 = id === 'cuve' && cuve2(); // Cuve 2 : son bol et son rebord remplacent le plateau, la pente et les cercles
  creux.visible = duel && id !== 'cuve';
  carre.visible = id === 'rebond'; plateau.visible = rebordRond.visible = id !== 'rebond';
  // Duel sur le terrain neutre : plateau, rebord, rails et creux réduits à l'échelle (la physique suit : rayonArene)
  rayonArene(duel ? ARENE_R_DUEL_NEUTRE : ARENE_R_BASE, id === 'rebond'); // 6/12 : toutes les arènes de duel à la même taille (terrains compris)
  const k = ARENE_R / ARENE_R_BASE;
  if (b2 && !nappe2) scene.add(nappe2 = b2.nappe);
  if (nappe2) nappe2.visible = !!b2 && renderer.shadowMap.enabled;
  poserCuve(scene, c2, [railJoueur, railAdverse]);
  if (c2) { plateau.visible = rebordRond.visible = cuve.visible = false; if (habits.cuve) habits.cuve.visible = false; }
  if (boisRefait && !b2 && !ombrePlateau) ombrePlateau = creerOmbrePlateau();
  if (ombrePlateau) {
    ombrePlateau.visible = boisRefait && !b2 && renderer.shadowMap.enabled;
    ombrePlateau.scale.set(k, k, 1);
  }
  plateau.scale.set(k, 1, k); rebordRond.scale.set(k, k, 1);
  const kb = id === 'rebond' ? k * PART_CARRE : k; // 30/12 : carré de même surface que le rond
  for (const o of [railJoueur, railAdverse, creux]) o.scale.set(kb, 1, kb);
  carre.scale.set(k * PART_CARRE, k, k * PART_CARRE);
  for (const o of [cuve, habits.collant, habits.cuve]) o?.scale.set(k, k, k); // 6/12 : les terrains de duel suivent la taille de l'arène
}

// ---------------------------------------------------------------- Caméra adaptée à l'écran
// Caméra : position de base (tout le bureau) ; en duel elle se rapproche des toupies ; secousse sur les gros chocs
const base = { pos: new THREE.Vector3(), cible: new THREE.Vector3(0, 0, 0.07) };
const cam = { pos: new THREE.Vector3(), cible: new THREE.Vector3(0, 0, 0.07), secousse: 0 };
export function secouer(force) { if (window.__tc2Secousses === false) return; cam.secousse = Math.max(cam.secousse, force); pousserDuel(force); } // désactivable (Paramètres)
// suivi : null (vue normale) ou { x, z, ecart } (milieu des toupies et distance entre elles)
const posVue = new THREE.Vector3(), cibleVue = new THREE.Vector3();
// duel : toutes les toupies debout d'un duel lancé (majSuiviDuel, camSuivi.js), sinon null
// gobelins : mes toupies en jeu pendant une manche contre les gobelins (caméra de suivi, camSuivi.js), sinon null
export function majCamera(dt, suivi, viseeDuel = false, gobelins = null, duel = null, grosDuel = false) {
  // 6/12 : arène de duel plus petite → la caméra se rapproche d'autant (kz = taille de l'arène ÷ celle du bureau)
  const kz = Math.min(1, 0.25 + 0.75 * ARENE_R / ARENE_R_BASE);
  const cadrage = viseeDuel && camera.aspect < 1 ? kz * 0.92 : kz;
  let pos = cadrage < 1 ? base.cible.clone().lerp(base.pos, cadrage) : base.pos, cible = base.cible;
  if (suivi) {
    const d = suivi.zoom ? (typeof suivi.zoom === 'number' ? suivi.zoom : 0.24) : Math.min(kz, Math.max(0.42, 0.42 + suivi.ecart * 0.9)); // zoom : fin de duel, gros plan sur le % du gagnant
    cible = suivi.zoom ? new THREE.Vector3(suivi.x, 0.018, suivi.z) : new THREE.Vector3(suivi.x * 0.85, 0, suivi.z * 0.85); // zoom : pile sur le gagnant (14/12 : visé à mi-hauteur de la toupie, pas à sa pointe)
    pos = cible.clone().add(new THREE.Vector3(0, base.pos.y, base.pos.z - 0.02).normalize().multiplyScalar(base.pos.length() * d));
  }
  const k = 1 - Math.exp(-(suivi?.zoom ? 7 : 3) * dt); // zoom de fin de duel : rapide (≈ 0,4 s)
  cam.pos.lerp(pos, k); cam.cible.lerp(cible, suivi?.zoom ? 1 - Math.exp(-14 * dt) : k); // 14/12 : en gros plan, la visée suit la toupie sans traîner
  // 14/12 (Louis : « les zooms ne sont pas centrés ») : en gros plan, l'image est recentrée sur la zone LIBRE de l'écran
  // (sous la barre du duel, à gauche du tableau des joueurs) au lieu du centre de la fenêtre
  { const vise = suivi?.zoom && suivi.decal ? suivi.decal : { x: 0, y: viseeDuel && camera.aspect >= 1 ? -64 : 0 }; cam.decal ||= { x: 0, y: 0 };
    cam.decal.x += (vise.x - cam.decal.x) * k; cam.decal.y += (vise.y - cam.decal.y) * k;
    const w = globalThis.__PERF_SOLO_AVANT ? renderer.domElement.clientWidth : tailleRendu.w || conteneur.clientWidth;
    const h = globalThis.__PERF_SOLO_AVANT ? renderer.domElement.clientHeight : tailleRendu.h || conteneur.clientHeight;
    if (Math.abs(cam.decal.x) + Math.abs(cam.decal.y) > 0.5 && w && h) { camera.setViewOffset(w, h, cam.decal.x, cam.decal.y, w, h); cam.decale = true; }
    else if (cam.decale) { camera.clearViewOffset(); cam.decale = false; } }
  posVue.copy(cam.pos); cibleVue.copy(cam.cible);
  majSuivi(dt, gobelins, camera, posVue, cibleVue);
  majSuiviDuel(dt, duel, camera, posVue, cibleVue, tailleRendu.w || conteneur.clientWidth, tailleRendu.h || conteneur.clientHeight, cam.decale ? cam.decal : { x: 0, y: 0 }, ARENE_R, grosDuel);
  fondDuel();
  camera.position.copy(posVue);
  if (cam.secousse > 0 && dt > 0) { // (dt = 0 : jeu figé, pause du tutoriel ; sinon la secousse ne s'éteindrait jamais)
    const force = cam.secousse * (etatDuel.b > 0 ? Math.min(1, etatDuel.d / 2) : 1); // de près, la même secousse se verrait trois fois plus
    camera.position.x += (Math.random() - 0.5) * force;
    camera.position.y += (Math.random() - 0.5) * force;
    cam.secousse = Math.max(0, cam.secousse - dt * 0.06);
  }
  camera.lookAt(cibleVue);
  if (!globalThis.__PERF_SOLO_AVANT) camera.updateMatrixWorld();
}

// Décalage horizontal de la vitrine (part de la largeur) : à l'accueil, la toupie se place dans la moitié gauche de l'écran
export const decalageVitrine = { x: 0 };
export function placerVitrine(x) { decalageVitrine.x = x; cadrer(); }
function redimensionner(w, h, ratio) {
  if (RENDU_AVANT_FLUIDITE) {
    renderer.setSize(w, h, false);
    composeur.setPixelRatio(ratio); composeur.setSize(w, h);
    halo.resolution.set(w / 2, h / 2);
    return;
  }
  const ratioChange = tailleRendu.ratio !== ratio;
  const tailleChange = tailleRendu.w !== w || tailleRendu.h !== h;
  if (!ratioChange && !tailleChange) return;
  renderer.setDrawingBufferSize(w, h, ratio);
  if (ratioChange) composeur.setPixelRatio(ratio);
  if (tailleChange) composeur.setSize(w, h);
  Object.assign(tailleRendu, { w, h, ratio });
}
export function cadrer() {
  const w = conteneur.clientWidth || window.innerWidth, h = conteneur.clientHeight || window.innerHeight;
  redimensionner(w, h, renderer.getPixelRatio());
  camera.aspect = w / h;
  const portrait = w / h < 1;
  camera.fov = portrait ? 58 : 40;
  // En portrait, on recule assez pour que tout le bureau tienne en largeur
  const demiLargeurVue = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * (w / h));
  const distLargeur = (DESK_X + 0.08) / Math.tan(demiLargeurVue) / 1.06;
  // Portrait (téléphone) : vue plus plongeante, le plateau rond remplit toute la largeur de l'écran
  const dist = portrait ? distLargeur * 1.02 : 1.68;
  cadrerAmbiance(portrait);
  profondeurTable(portrait, dist);
  if (portrait) base.pos.set(0, dist * 0.96, dist * 0.28); else base.pos.set(0, dist * 0.86, dist * 0.62);
  if (!cam.pos.lengthSq()) cam.pos.copy(base.pos);
  camera.position.copy(cam.pos);
  camera.lookAt(cam.cible);
  camera.updateProjectionMatrix();
  vitrineCam.aspect = w / h;
  // La toupie s'affiche à côté du panneau de l'atelier (à droite en paysage, en bas en portrait)
  vitrineCam.fov = portrait ? 52 : 35;
  if (w > 720) vitrineCam.setViewOffset(w, h, Math.min(40, w * 0.03) + w * decalageVitrine.x, 0, w, h); // entre les deux panneaux (accueil : toupie à gauche)
  else vitrineCam.setViewOffset(w, h, 0, h * (0.11 + decalageVitrine.x * 0.6), w, h); // accueil : la toupie remonte au-dessus de la carte // téléphone : toupie entre le bandeau de stats (haut) et le panneau (bas)
  vitrineCam.updateProjectionMatrix();
}

// ---------------------------------------------------------------- La vitrine de l'atelier
export const vitrine = new THREE.Scene();
vitrine.background = new THREE.Color(0x15110e);
export const vitrineCam = new THREE.PerspectiveCamera(35, 1, 0.01, 10);
vitrineCam.position.set(0, 0.1, 0.4);
vitrineCam.lookAt(0, 0.035, 0);
vitrine.add(new THREE.HemisphereLight(0xffffff, 0x302018, 0.55)); // éclairage adouci (28/11) : les détails des pièces ne sont plus « brûlés »
const spot = new THREE.SpotLight(0xffe7c4, 2.6, 2, 0.6, 0.6); // plus doux et plus diffus : le plateau ne sature plus
spot.position.set(0.15, 0.5, 0.25);
spot.castShadow = true; spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.002; // sans biais : taches d'acné d'ombre sur le plateau de la vitrine
// 1/01 (Louis : ombre du lanceur trouée) : la caméra d'ombre ignorait tout ce qui est à moins de 50 cm de la lampe (valeur par défaut), donc le haut du lanceur.
// Elle voit maintenant dès 5 cm ; le biais est réduit d'autant pour garder le même décalage en vrai, et la carte passe de 512 à 1024 (bords moins en escalier).
if (!globalThis.__OMBRE_ATELIER_AVANT_01_01) { spot.shadow.camera.near = 0.05; spot.shadow.bias = -0.00003; spot.shadow.mapSize.set(1024, 1024); }
vitrine.add(spot);
const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.078, 0.02, 48), new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.35, metalness: 0.1 }));
socle.position.y = -0.01;
socle.receiveShadow = true;
vitrine.add(socle);
const liseré = new THREE.DirectionalLight(0x9cc4ff, 1.4);
liseré.position.set(-0.3, 0.2, -0.4);
vitrine.add(liseré);
export const supportVitrine = new THREE.Group();
vitrine.add(supportVitrine);

window.addEventListener('resize', cadrer);
cadrer();

// ---------------------------------------------------------------- Reflets : un « studio » flou (plafonnier, néons chaud et froid)
// sert de carte d'environnement à tous les matériaux : les métaux (engrenages, ressorts, toupies) brillent enfin
function studio() {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), boite = new THREE.BoxGeometry(1, 1, 1);
  s.background = new THREE.Color(0x120c09);
  const panneau = (c, i, pos, taille) => {
    const m = new THREE.Mesh(boite, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) }));
    m.position.set(...pos); m.scale.set(...taille); s.add(m);
  };
  panneau(0xfff1dc, 2.2, [0, 5, 0], [5, 0.1, 3]); // plafonnier
  panneau(0xffa860, 1.6, [-5, 1.5, 1], [0.1, 2, 4]); // néon chaud
  panneau(0x80aaff, 1.3, [5, 1.5, -1], [0.1, 2, 3]); // néon froid
  panneau(0xffffff, 0.7, [0, 1, 5], [3, 1.5, 0.1]); // fenêtre devant
  panneau(0x3a281c, 1, [0, -2, 0], [12, 0.1, 12]); // sol
  panneau(0xffffff, 3, [-2.5, 3.5, 0], [0.12, 0.1, 4]); // deux bandes de lumière (boîtes à lumière de studio) : elles
  panneau(0xffffff, 3, [2.5, 3.5, 0], [0.12, 0.1, 4]); //   dessinent des reflets nets sur les métaux arrondis
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose(); boite.dispose();
  return tex;
}
// Mode sûr : pas de carte d'environnement calculée (PMREM), on éclaire plus fort à la place
const reflets = MODE_SUR ? null : studio();
scene.environment = reflets;
vitrine.environment = reflets;
if (MODE_SUR) { hemi.intensity = 1.6; scene.add(new THREE.AmbientLight(0xffffff, 0.6)); vitrine.add(new THREE.AmbientLight(0xffffff, 0.8)); }
// Éclairage HDRI : photo à 360° d'un vrai studio (Poly Haven « Studio Small 09 », CC0) pour des reflets réalistes sur les
// métaux et les vernis. Chargée en arrière-plan ; si elle manque, le studio généré ci-dessus reste en place.
const V_HDRI = new URL(import.meta.url).searchParams.get('v') || '0';
const lumiereStudio = () => new RGBELoader().loadAsync(`assets/hdri/studio_small_09_1k.hdr?v=${V_HDRI}`).then(tex => {
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(tex).texture;
  scene.environment = env; vitrine.environment = env;
  tex.dispose(); pm.dispose();
}).catch(() => { /* pas d'HDRI : studio généré */ });
if (!MODE_SUR) lumiereStudio();
// 31/12 : carte graphique rendue : les textures reviennent seules, pas les reflets calculés (tout serait noir) : on les refait
renderer.domElement.addEventListener('webglcontextrestored', () => { if (MODE_SUR || !avecFond()) return; scene.environment = vitrine.environment = studio(); lumiereStudio(); });

// ---------------------------------------------------------------- Thèmes du bureau (src/data/bureaux.js), purement visuels
const texBois = bois.map;
const toile = (l, h, dessin) => { const c = document.createElement('canvas'); c.width = l; c.height = h; dessin(c.getContext('2d'), l, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const hasard = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
// Plateaux : une texture dessinée par thème (plutôt unie : les cafards restent lisibles)
const PLATEAUX = {
  cuisine: () => toile(1024, 1024, (g, l) => { g.fillStyle = '#e9e6e1'; g.fillRect(0, 0, l, l);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(120,120,130,${0.1 + hasard() * 0.25})`; g.lineWidth = 1 + hasard() * 3; g.beginPath(); let x = hasard() * l, y = hasard() * l; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (hasard() - 0.3) * 180; y += (hasard() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } }),
  atelier: () => toile(1024, 1024, (g, l) => { g.fillStyle = '#7d848c'; g.fillRect(0, 0, l, l);
    for (let y = 0; y < l; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < l; x += 64) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 8, y + 26, 30, 7); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 8, y + 33, 30, 3); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,40,20,${hasard() * 0.15})`; g.beginPath(); g.arc(hasard() * l, hasard() * l, 2 + hasard() * 14, 0, 7); g.fill(); } }),
  espace: () => toile(1024, 1024, (g, l) => { g.fillStyle = '#3a4250'; g.fillRect(0, 0, l, l);
    g.strokeStyle = '#1e242e'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, l); g.moveTo(0, i * 128); g.lineTo(l, i * 128); g.stroke(); }
    g.strokeStyle = '#38d9ff'; g.lineWidth = 3; g.globalAlpha = 0.7; g.beginPath(); g.arc(l / 2, l / 2, l * 0.42, 0, 7); g.stroke(); g.beginPath(); g.arc(l / 2, l / 2, l * 0.2, 0, 7); g.stroke(); g.globalAlpha = 1;
    for (let i = 0; i < 64; i++) { g.fillStyle = '#9aa3b0'; g.beginPath(); g.arc((i % 8) * 128 + 10, Math.floor(i / 8) * 128 + 10, 4, 0, 7); g.fill(); } }),
  marin: () => toile(1024, 1024, (g, l) => { g.fillStyle = '#d9c38f'; g.fillRect(0, 0, l, l);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${hasard() < 0.5 ? '120,95,50' : '255,245,210'},${hasard() * 0.35})`; g.fillRect(hasard() * l, hasard() * l, 2, 2); }
    g.strokeStyle = 'rgba(150,120,70,.35)'; g.lineWidth = 5; for (let y = 30; y < l; y += 70) { g.beginPath(); for (let x = 0; x <= l; x += 16) g.lineTo(x, y + Math.sin(x / 60 + y) * 10); g.stroke(); } }),
  gateau: () => toile(1024, 1024, (g, l) => { g.fillStyle = '#f6b3c8'; g.fillRect(0, 0, l, l);
    const c = ['#ff4f81', '#ffd23f', '#4fc3f7', '#7ae582', '#ffffff', '#b388ff'];
    for (let i = 0; i < 260; i++) { g.save(); g.translate(hasard() * l, hasard() * l); g.rotate(hasard() * 7); g.fillStyle = c[i % c.length]; g.fillRect(-9, -3, 18, 6); g.restore(); } }),
  volcan: () => toile(1024, 1024, (g, l) => { g.fillStyle = '#3a3634'; g.fillRect(0, 0, l, l);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(255,${80 + hasard() * 80},20,${0.25 + hasard() * 0.3})`; g.lineWidth = 1 + hasard() * 2; g.beginPath(); let x = hasard() * l, y = hasard() * l; g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (hasard() - 0.5) * 90; y += (hasard() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } }),
};
// Fonds : dégradés dessinés (derrière tout le reste)
const fondDegrade = (haut, bas, extra) => toile(512, 512, (g, l, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, haut); d.addColorStop(1, bas); g.fillStyle = d; g.fillRect(0, 0, l, h); extra?.(g, l, h); });
// Le fond de la pièce, vu seulement par la caméra basse des duels (bois et établi n'avaient que du noir) : lampes floues au loin, sombre à l'horizon comme la brume
const fondPiece = (haut, lueur) => fondDegrade(haut, '#1d1712', (g, l, h) => {
  const halo = (x, y, r, a) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${lueur},${a})`); d.addColorStop(0.7, `rgba(${lueur},${a * 0.55})`); d.addColorStop(1, `rgba(${lueur},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  halo(l * 0.3, h * 0.16, 230, 0.34); halo(l * 0.85, h * 0.28, 160, 0.2);
  for (let i = 0; i < 26; i++) halo(hasard() * l, h * (0.06 + hasard() * 0.34), 7 + hasard() * 17, 0.1 + hasard() * 0.22);
});
const FONDS_BAS = { bois: () => fondPiece('#3a2516', '255,190,110'), atelier: () => fondPiece('#3b332b', '255,214,160') };
let fondHaut = null; // fond normal, rendu quand la caméra remonte
function fondDuel() {
  const bas = etatDuel.b > 0.1 && FONDS_BAS[bureauActuel] ? (cache.fonds['bas-' + bureauActuel] ||= FONDS_BAS[bureauActuel]()) : null;
  if (bas && scene.background !== bas) { fondHaut = scene.background; scene.background = bas; }
  else if (!bas && fondHaut) { if (scene.background === cache.fonds['bas-bois'] || scene.background === cache.fonds['bas-atelier']) scene.background = fondHaut; fondHaut = null; }
  // le fond défile quand la caméra tourne (sinon il semble collé à l'écran), et celui de la pièce n'est pas étiré sur un écran étroit
  const x = scene.background; if (!x?.isTexture || (etatDuel.b === 0 && !x.offset.x)) return;
  if (x.wrapS !== THREE.MirroredRepeatWrapping) { x.wrapS = THREE.MirroredRepeatWrapping; x.needsUpdate = true; }
  if (x === bas) x.repeat.set(Math.min(1, camera.aspect), Math.min(1, 1 / camera.aspect));
  x.offset.set(-etatDuel.y * etatDuel.b * x.repeat.x / (2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect)), x === bas ? 1 - x.repeat.y : 0);
}
const FONDS = {
  cuisine: () => fondDegrade('#c9d6dc', '#7f8d93', (g, l) => { g.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < l; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 300); g.moveTo(0, i); g.lineTo(l, i); g.stroke(); } }),
  atelier: () => fondDegrade('#4a4038', '#1c1714'),
  espace: () => fondDegrade('#05030f', '#14082b', (g, l, h) => { for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${hasard()})`; g.fillRect(hasard() * l, hasard() * h, hasard() < 0.1 ? 2 : 1, hasard() < 0.1 ? 2 : 1); }
    const n = g.createRadialGradient(l * 0.7, h * 0.3, 0, l * 0.7, h * 0.3, 200); n.addColorStop(0, 'rgba(180,80,255,.35)'); n.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = n; g.fillRect(0, 0, l, h); }),
  marin: () => fondDegrade('#1a7fa8', '#04263b', (g, l, h) => { for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(220,250,255,.5)'; g.beginPath(); g.arc(hasard() * l, hasard() * h, 2 + hasard() * 7, 0, 7); g.stroke(); }
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); const x = hasard() * l; g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 160, h); g.lineTo(x + 80, h); g.fill(); } }),
  gateau: () => fondDegrade('#ffe1ec', '#ffb3cf', (g, l, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(hasard() * l, hasard() * h, 3 + hasard() * 10, 0, 7); g.fill(); } }),
  volcan: () => fondDegrade('#2a0805', '#ff5a1a', (g, l, h) => { for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,${120 + hasard() * 100},40,${hasard()})`; g.fillRect(hasard() * l, hasard() * h, 2, 2); } }),
};
// Thèmes : couleurs (fond / brouillard), lumières, rebord neutre, matière du plateau
const THEMES = {
  bois: { fond: 0x1d1712, hemi: [0xfff1dc, 0x2a1d14], lampe: 0xffe2b8, rebord: 0x3b2516, plateau: { roughness: 0.45, metalness: 0.05 } },
  cuisine: { fond: 0x8a979c, hemi: [0xffffff, 0x50585c], lampe: 0xffffff, rebord: 0x9aa3a8, teinte: 0xb4b4b4, table: 0x5b6266, plateau: { roughness: 0.25, metalness: 0.0 } },
  atelier: { fond: 0x2a231e, hemi: [0xffe9c9, 0x262220], lampe: 0xfff0d0, rebord: 0x2b2f35, table: 0x4a3a2c, plateau: { roughness: 0.5, metalness: 0.6 } },
  espace: { fond: 0x0b0618, hemi: [0x9ab8ff, 0x14082b], lampe: 0xd6e4ff, rebord: 0x2a3140, table: null, plateau: { roughness: 0.4, metalness: 0.7 } },
  marin: { fond: 0x0b4a68, hemi: [0x9fe8ff, 0x0a3346], lampe: 0xc8f4ff, rebord: 0x8a6d3b, table: 0xb89a66 /* 17/12 : sable clair (avant 0x7a6a48 : on aurait dit du bois) */, plateau: { roughness: 0.9, metalness: 0.0 } },
  gateau: { fond: 0xffc2d8, hemi: [0xffffff, 0xd98aa6], lampe: 0xfff4e8, rebord: 0xffffff, teinte: 0xd6d6d6, table: 0x6b3a22, plateau: { roughness: 0.35, metalness: 0.0 } },
  volcan: { fond: 0x3a0c06, hemi: [0xffb27a, 0x2a0805], lampe: 0xffa060, rebord: 0x1f1b1a, table: 0x3a2a24, plateau: { roughness: 0.85, metalness: 0.1 } },
};
// Objets de décor (formes simples), autour de l'arène, loin du rail du lanceur (bas de l'écran)
const m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
const poser = (g, mesh, x, y, z) => { mesh.position.set(x, y, z); mesh.castShadow = true; g.add(mesh); return mesh; };
const DECORS = {
  cuisine: g => { const poele = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.05, 40), m(0x2a2a2e, { metalness: 0.7 })), -0.95, 0.02, -0.5);
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.05), m(0x1a1a1a)), -0.95, 0.03, -0.5).position.x = -0.6;
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.3), m(0xb07a45)), 0.95, 0.015, -0.55).rotation.y = 0.4;
    poser(g, new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), m(0xd62828, { roughness: 0.3 })), 0.85, 0.07, -0.95); void poele; },
  atelier: g => { poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.18), m(0x2f5fa8, { metalness: 0.5 })), -0.95, 0.09, -0.6);
    for (let i = 0; i < 6; i++) poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 6), m(0xb5bcc4, { metalness: 0.9, roughness: 0.3 })), 0.75 + hasard() * 0.3, 0.012, -0.6 + hasard() * 0.4);
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.5), m(0xc0392b)), 1.0, 0.02, 0.0).rotation.y = 0.3; },
  espace: g => { const planete = poser(g, new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 20), m(0xe07b39, { roughness: 0.8 })), 1.4, 0.4, -1.6);
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 48), m(0xf2d0a0, { side: THREE.DoubleSide, transparent: true, opacity: 0.7 })); anneau.rotation.x = 1.2; planete.add(anneau);
    for (let i = 0; i < 9; i++) { const a = poser(g, new THREE.Mesh(new THREE.IcosahedronGeometry(0.04 + hasard() * 0.07, 0), m(0x6d6a66, { flatShading: true })), (hasard() - 0.5) * 2.6, 0.1 + hasard() * 0.4, -0.8 - hasard() * 0.8); a.userData.tourne = 0.3 + hasard(); }
    const antenne = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 8), m(0xcfd6e0, { metalness: 0.9 })), -0.9, 0.2, -0.7);
    poser(g, new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3355 })), -0.9, 0.42, -0.7); void antenne; },
  marin: g => { for (let i = 0; i < 6; i++) { const c = poser(g, new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 9), m([0xffc8a8, 0xfff0e0, 0xf7a1c4][i % 3], { roughness: 0.4 })), (hasard() - 0.5) * 2.2, 0.03, -0.75 - hasard() * 0.5); c.rotation.z = 1.3; }
    const ancre = new THREE.Group(); ancre.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 8), m(0x3d4248, { metalness: 0.6 })));
    const crochet = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.015, 8, 24, Math.PI), m(0x3d4248, { metalness: 0.6 })); crochet.rotation.z = Math.PI; crochet.position.y = -0.15; ancre.add(crochet);
    ancre.rotation.z = 0.5; poser(g, ancre, 1.0, 0.18, -0.7);
    for (let i = 0; i < 5; i++) { const a = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.3 + hasard() * 0.3, 6), m(0x2e8b57)), -1.0 + hasard() * 0.3, 0.15, -0.6 - hasard() * 0.4); a.userData.ondule = hasard() * 6; } },
  gateau: g => { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI + Math.PI * 1.1; const x = Math.cos(a) * 0.95, z = Math.sin(a) * 0.75 - 0.2;
      poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 10), m([0xff4f81, 0x4fc3f7, 0xffd23f][i % 3])), x, 0.11, z);
      poser(g, new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb020 })), x, 0.24, z).scale.y = 1.6; }
    for (let i = 0; i < 3; i++) poser(g, new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), m(0xb3001b, { roughness: 0.2 })), -0.9 + i * 0.9, 0.07, -1.0); },
  volcan: g => { for (let i = 0; i < 7; i++) poser(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + hasard() * 0.12, 0), m(0x2b2725, { flatShading: true, emissive: 0x401000, emissiveIntensity: 0.6 })), (hasard() - 0.5) * 2.4, 0.05, -0.75 - hasard() * 0.6);
    const lave = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.015, 24), new THREE.MeshBasicMaterial({ color: 0xff6a1a })), -1.0, 0.005, -0.4); lave.userData.lave = true; },
};
const cache = { plateaux: {}, fonds: {}, decors: {} };
const MATIERE_DECOR = { cuisine: 'fonte', atelier: 'acier', espace: 'pierre', marin: 'ceramique', gateau: 'soie', volcan: 'pierre' }; // bruit au clic (audio.js)
export const bureauCourant = () => bureauActuel; // 16/12 : pour le fond sonore du bureau (audio.js)
function profondeurTable(portrait, dist) {
  const prolongee = portrait && (bureauActuel === 'bois' || bureauActuel === 'atelier') && !BUREAU_BOIS_AVANT;
  table.scale.z = prolongee ? Math.max(1.7, dist * 1.85 / 1.8) : 1;
  const b2 = bureauActuel === 'bois' && !BUREAU_BOIS_AVANT && bureau2(); // bureau 2 : la table dépasse l'écran, plus de bande noire en haut
  if (b2 && !prolongee) table.scale.z = 1.7;
  table.scale.x = b2 ? 1.4 : 1;
  if (b2) pieces2().table.repeat.set(2.5 * table.scale.x, 1.4 * table.scale.z);
  boisTable.repeat.y = 1.4 * table.scale.z;
}
export function appliquerBureau(id = 'bois') {
  if (!THEMES[id]) id = 'bois';
  bureauActuel = id;
  const T = THEMES[id];
  if (id === 'bois') { scene.background = new THREE.Color(T.fond); bois.map = texBois; }
  else { scene.background = (cache.fonds[id] ||= FONDS[id]()); bois.map = (cache.plateaux[id] ||= PLATEAUX[id]()); }
  bois.color.setHex(T.teinte || 0xffffff); Object.assign(bois, T.plateau); bois.needsUpdate = true;
  // La table sous l'arène : même matière que le plateau, plus sombre (contraste) ; dans l'espace, pas de table du tout
  const mt = table.material; mtOrigine ||= { map: mt.map, color: mt.color.getHex() };
  table.visible = T.table !== null;
  if (id === 'bois') { mt.map = mtOrigine.map; mt.color.setHex(mtOrigine.color); }
  else if (T.table !== null) { mt.map = bois.map; mt.color.setHex(T.table); }
  const b2 = id === 'bois' && !BUREAU_BOIS_AVANT && bureau2(); // bureau 2 : table de noyer
  if (b2) { mt.map = pieces2().table; mt.color.copy(TEINTE.table); }
  mt.needsUpdate = true;
  profondeurTable(camera.aspect < 1, base.pos.length());
  scene.fog.color.setHex(T.fond);
  hemi.color.setHex(T.hemi[0]); hemi.groundColor.setHex(T.hemi[1]); lampe.color.setHex(T.lampe);
  const refait = id === 'bois' && !BUREAU_BOIS_AVANT;
  lampe.position.set(refait ? -1.02 : -0.6, refait ? 1.32 : 1.6, refait ? -0.56 : 0.5);
  lampe.intensity = refait ? 1.95 : 2.2;
  contre.intensity = refait ? 0.22 : 0.6;
  if (b2) { lampe.position.set(...LUMIERE2.position); lampe.color.setHex(LUMIERE2.lampe); lampe.intensity = LUMIERE2.force; contre.intensity = LUMIERE2.contre; }
  REBORD_NEUTRE = { color: refait ? 0x56331f : T.rebord, emissive: 0x000000, roughness: refait ? 0.75 : 0.6 };
  const v1 = !avecModeles() || !!globalThis.__DECOR_V1; // 17/12 : avec les objets Blender v2, le décor v1 (bois) et les formes de l'établi sont masqués
  if (decorBois) decorBois.visible = id === 'bois' && v1;
  for (const [k, g] of Object.entries(cache.decors)) g.visible = k === id && (k !== 'atelier' || v1);
  if (id !== 'bois' && !cache.decors[id]) {
    const g = new THREE.Group(); g.position.y = DESSUS_TABLE; DECORS[id](g); scene.add(g); cache.decors[id] = g; // 17/12 : posé sur la table (avant : 4 cm au-dessus)
    g.visible = id !== 'atelier' || v1;
    for (const o of g.children) rendreCliquable(o, o.userData.tourne ? 'toupie' : o.userData.ondule !== undefined || o.userData.lave ? 'tremble' : 'saut', MATIERE_DECOR[id] || 'bois'); // tout se clique
  }
  decorTerrain(dernierTerrain.id, dernierTerrain.duel); // le rebord neutre prend la couleur du thème
  initAmbiance(scene); ambianceBureau3d(id); // 16/12 : petits objets et particules d'ambiance du bureau
}
// Petites animations du décor (astéroïdes qui tournent, algues qui ondulent, lave qui palpite)
export function animerBureau(t) {
  animerAmbiance(t, camera);
  const g = cache.decors[bureauActuel];
  if (!g) return;
  if (decorTerrainPret(bureauActuel)) { g.visible = false; return; } // 17/12 : le décor Blender du thème le remplace (décorTerrains.js)
  for (const o of g.children) {
    if (o.userData.tourne) { o.rotation.x = t * o.userData.tourne; o.rotation.y = t * o.userData.tourne * 0.7; }
    if (o.userData.ondule !== undefined) o.rotation.z = Math.sin(t * 1.5 + o.userData.ondule) * 0.15;
    if (o.userData.lave) o.material.color.setHSL(0.05, 1, 0.5 + 0.08 * Math.sin(t * 3));
  }
}
// Aperçu dans l'atelier : le fond et la matière du plateau du thème (la vitrine a sa propre arène)
export function texturesBureau(id) {
  if (!THEMES[id] || id === 'bois') return { fond: null, plateau: null };
  return { fond: (cache.fonds[id] ||= FONDS[id]()), plateau: (cache.plateaux[id] ||= PLATEAUX[id]()), reglages: THEMES[id].plateau };
}
activerClicsDecor(renderer.domElement, camera); // 17/12 : cliquer sur un objet du bureau l'anime (ambiance3d.js)
