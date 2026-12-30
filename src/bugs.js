// Les cafards : ils tombent du ciel sur le bureau et s'y promènent. Plusieurs espèces (voir src/data/cafards.js) :
// gros, blindés, coureurs qui fuient, araignées qui tissent des toiles.
import * as THREE from 'three';
import { MODE_SUR, sansVernis } from './compat.js';
import { creerToileMesh, animerToile } from './pouvoirsFx.js';
import { RENDU_AVANT_FLUIDITE, scene } from './scene.js';
import { ARENE_R, TOILE_UNIQUE, TOILE_FREIN } from './config.js';
import { TYPES } from './data/cafards.js';
import { REGROUPER, CALQUE_REGROUPE, Essaim } from './regroupement.js';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';

// ---------------------------------------------------------------- Gobelins (ESSAI, 24/12)
// Réglage d'essai pour Louis : le DESSIN de tous les cafards devient le gobelin voleur au sac d'or (assets/modeles/gobelin-voleur.glb).
// ÉTEINT par défaut. Adresse ?gobelins=1 pour l'allumer (mémorisé dans ce navigateur), ?gobelins=0 pour revenir aux cafards.
// Rien d'autre ne change : stats, vitesses, rayons, collisions, textes, icônes, toiles. Le modèle n'est téléchargé que si le réglage est allumé ;
// s'il ne charge pas, les cafards restent. Un squelette animé par gobelin (géométrie, texture et matériau partagés), libéré à sa disparition.
const CLE_GOBELINS = 'tc2-gobelins';
// 24/12 soir (Louis : « qu'il n'y ait plus de cafards dans le jeu ») : gobelins ALLUMÉS pour tout le monde. ?gobelins=0 rend les cafards
// (mémorisé sous une NOUVELLE clé : un « 0 » laissé par l'essai dans tc2-gobelins ne bloque personne), ?gobelins=1 les gobelins ;
// interrupteur : globalThis.__CAFARDS_DESSIN = true. Ancien réglage d'essai (éteint par défaut) : globalThis.__GOBELINS_ESSAI = true
const CLE_CAFARDS = 'tc2-cafards-dessin';
function reglageGobelins() {
  if (globalThis.__CAFARDS_DESSIN) return false;
  if (!globalThis.__GOBELINS_ESSAI) try {
    const p = new URLSearchParams(location.search).get('gobelins');
    if (p === '0') localStorage.setItem(CLE_CAFARDS, '1'); else if (p === '1') localStorage.removeItem(CLE_CAFARDS);
    return localStorage.getItem(CLE_CAFARDS) !== '1';
  } catch { return true; }
  try {
    const p = new URLSearchParams(location.search).get('gobelins');
    if (p === '1' || p === '0') localStorage.setItem(CLE_GOBELINS, p);
    return localStorage.getItem(CLE_GOBELINS) === '1';
  } catch { return false; }
}
export const GOBELINS = typeof location !== 'undefined' && reglageGobelins();
// 24/12 soir : modèle v3 (peau verte, longues oreilles, sac plus petit : il dépasse de 0,56 m derrière et 0,22 m devant → dessin avancé de 0,16).
// Ancien modèle : globalThis.__GOBELIN_V1 = true (gobelin-voleur.glb, décalage 0,36)
const GOB_V1 = !!globalThis.__GOBELIN_V1, GOB_FICHIER = GOB_V1 ? 'gobelin-voleur' : 'gobelin-voleur-v3';
// 24/12 : dessin ×1,15 (Louis : « un tout petit peu plus visuel ») ; collision inchangée ; ancienne taille : globalThis.__GOBELIN_TAILLE_1
const GOB_ECHELLE = 2.4 * (globalThis.__GOBELIN_TAILLE_1 ? 1 : 1.15), GOB_AVANT = GOB_V1 ? 0.36 : 0.16; // hauteur ≈ 2,4 × rayon ; dessin avancé de 0,36 (échelle 1) : le sac est centré sur le cercle de collision
const GOB_TEINTE = { cafard: 0xffffff, gros: 0xd9b48c, blinde: 0xaab6c6, coureur: 0xffe2a6, araignee: 0x9a8cb4 };
let gobelin = null; // { racine, peau, clips } une fois chargé
const gobMats = new Map();
// Promesse attendue par main.js avant la première manche (pas de cafards qui apparaissent le temps du chargement) ; échec = cafards
export const gobelinPret = !GOBELINS ? Promise.resolve() : new GLTFLoader().loadAsync('assets/modeles/' + GOB_FICHIER + '.glb?v=' + (new URL(import.meta.url).searchParams.get('v') || '0')).then(g => {
  const peau = []; g.scene.traverse(o => { if (o.isSkinnedMesh) peau.push(o); });
  if (!peau.length || !g.animations.length) return;
  gobelin = { racine: g.scene, peau, clips: Object.fromEntries(g.animations.map(a => [a.name, a])) };
}).catch(e => console.warn('Gobelin non chargé, les cafards restent', e));
// 24/12 (étape 3) : un modèle par espèce, couleurs d'origine, chargés EN ARRIÈRE-PLAN après le voleur (ils ne retardent pas le démarrage).
// Tant qu'un modèle manque (pas encore chargé, ou en échec), le voleur teinté le remplace : jamais de cafard au milieu des gobelins.
// Décalage du dessin vers l'avant (échelle 1) propre à chaque modèle : le corps est centré sur le cercle de collision.
// Ancien rendu (le voleur teinté pour toutes les espèces) : globalThis.__GOBELIN_UN_MODELE = true
const GOB_ESPECES = { gros: ['gobelin-gros', 0.06], blinde: ['gobelin-blinde', 0.03], coureur: ['gobelin-coureur', -0.06], araignee: [globalThis.__PIEGEUR_ANNEAU_AVANT ? 'gobelin-piegeur' : 'gobelin-piegeur-dos', 0.12] }; // 26/12 (Louis) : piège replié accroché à sa dossière ; ancien anneau ouvert : globalThis.__PIEGEUR_ANNEAU_AVANT = true
const gobEspeces = {}; // type → { racine, peau, clips, avant }
// main.js l'appelle une fois le jeu prêt (les autres espèces n'arrivent qu'à l'étape 3) : rien n'est ajouté au démarrage.
let especesEnCours = null;
export const chargerGobelinsEspeces = () => especesEnCours ??= !GOBELINS || GOB_V1 || globalThis.__GOBELIN_UN_MODELE ? Promise.resolve() : gobelinPret.then(() => !gobelin ? null : Promise.all(Object.entries(GOB_ESPECES).map(([type, [fichier, avant]]) =>
  new GLTFLoader().loadAsync('assets/modeles/' + fichier + '.glb?v=' + (new URL(import.meta.url).searchParams.get('v') || '0')).then(g => {
    const peau = []; g.scene.traverse(o => { if (o.isSkinnedMesh) peau.push(o); });
    if (peau.length && g.animations.length) gobEspeces[type] = { racine: g.scene, peau, clips: Object.fromEntries(g.animations.map(a => [a.name, a])), avant };
    if (type === 'araignee' && !globalThis.__PIEGEUR_VERT_AVANT) peau.forEach(o => texPeauPiegeur(o.material.map)); // préparée ici : pas d'à-coup au premier piégeur
  }).catch(e => console.warn('Gobelin ' + type + ' non chargé, le voleur teinté le remplace', e))).concat(PIEGE_ANCIEN ? [] : [
  new GLTFLoader().loadAsync('assets/modeles/piege-sol.glb?v=' + (new URL(import.meta.url).searchParams.get('v') || '0')).then(g => {
    let m = null; g.scene.traverse(o => { if (o.isMesh && !m) m = o; }); if (m) piegeModele = { geo: m.geometry, mat: m.material };
  }).catch(e => console.warn('Piège non chargé, la toile reste', e))])));
// 24/12 (Louis, trèfle doré : « soit c'est le gobelin qui devient en or ») : gobelin doré TOUT EN OR, pour toutes les espèces et tous les modèles.
// La texture est passée en niveaux de gris (relief et visage gardés, plus de vert qui vire au kaki) puis colorée or, métal + léger éclat propre.
// Ancien doré (texture teintée en or) : globalThis.__GOBELIN_DORE_TEINTE
const grisDeTexture = new Map();
function texGrise(map) {
  if (!map?.image) return null;
  if (!grisDeTexture.has(map)) {
    const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2], v = Math.min(255, 120 + l * 0.75); p[i] = p[i + 1] = p[i + 2] = v; }
    g.putImageData(d, 0, 0); const tx = new THREE.CanvasTexture(c);
    tx.flipY = map.flipY; tx.colorSpace = map.colorSpace; tx.wrapS = map.wrapS; tx.wrapT = map.wrapT; tx.channel = map.channel;
    grisDeTexture.set(map, tx);
  }
  return grisDeTexture.get(map);
}
// 25/12 : peau du gobelin piégeur (il se confondait avec le gros). Changer de couleur = changer cette seule valeur.
// Seul le vert de la texture est recoloré : le piège, le cuir et les boucles gardent leurs couleurs. Ancienne peau verte : globalThis.__PIEGEUR_VERT_AVANT = true
const PEAU_PIEGEUR = 0xff2f92; // rose vif : un rose clair (0xff6fb5) se perd sur le glaçage du bureau Gâteau
const peauxPiegeur = new Map();
function texPeauPiegeur(map) {
  if (!map?.image) return map;
  if (!peauxPiegeur.has(map)) {
    const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    const R = PEAU_PIEGEUR >> 16, V = PEAU_PIEGEUR >> 8 & 255, B = PEAU_PIEGEUR & 255;
    for (let i = 0; i < p.length; i += 4) {
      const vert = Math.min(1, Math.max(0, (p[i + 1] - Math.max(p[i], p[i + 2]) - 8) / 32)); if (!vert) continue; // 0 : pas de la peau ; 1 : peau
      const l = Math.min(1.25, p[i + 1] / 215); // ombres et reliefs d'origine
      p[i] += (R * l - p[i]) * vert; p[i + 1] += (V * l - p[i + 1]) * vert; p[i + 2] += (B * l - p[i + 2]) * vert;
    }
    g.putImageData(d, 0, 0); const tx = new THREE.CanvasTexture(c);
    tx.flipY = map.flipY; tx.colorSpace = map.colorSpace; tx.wrapS = map.wrapS; tx.wrapT = map.wrapT; tx.channel = map.channel;
    peauxPiegeur.set(map, tx);
  }
  return peauxPiegeur.get(map);
}
function matGobelin(base, type, dore, propre) {
  const cle = dore ? 'dore:' + (base.map?.uuid ?? base.uuid) : propre ? 'propre:' + base.uuid : type;
  if (!gobMats.has(cle)) {
    const m = base.clone();
    // 24/12 soir : teinte d'espèce adoucie de moitié vers le blanc (elle multiplie la texture et ternissait la peau verte) ; ancienne : globalThis.__GOBELIN_TEINTE_FORTE
    m.color = new THREE.Color(dore ? 0xffcf40 : propre ? 0xffffff : GOB_TEINTE[type] ?? 0xffffff);
    if (!dore && !globalThis.__GOBELIN_TEINTE_FORTE) m.color.lerp(new THREE.Color(0xffffff), 0.5);
    if (dore && globalThis.__GOBELIN_DORE_TEINTE) { m.metalness = 0.6; m.roughness = 0.35; }
    else if (dore) {
      const gris = texGrise(base.map); m.map = gris; m.color = new THREE.Color(0xffc430); m.metalness = 0.75; m.roughness = 0.28;
      m.emissive = new THREE.Color(0xa06a00); m.emissiveMap = gris; m.emissiveIntensity = 1;
    }
    if (type === 'araignee' && !dore && !globalThis.__PIEGEUR_VERT_AVANT) m.map = texPeauPiegeur(base.map);
    gobMats.set(cle, m);
  }
  return gobMats.get(cle);
}
// Copie d'un modèle à squelette (même principe que SkeletonUtils.clone de Three.js) : chaque copie a SES os et son squelette
function clonerAvecOs(racine) {
  const copie = racine.clone(true), noms = new Map();
  copie.traverse(o => { if (o.isBone) noms.set(o.name, o); });
  const origines = []; racine.traverse(o => { if (o.isSkinnedMesh) origines.push(o); });
  let i = 0;
  copie.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const src = origines[i++];
    o.bind(new THREE.Skeleton(src.skeleton.bones.map(b => noms.get(b.name)), src.skeleton.boneInverses), src.bindMatrix);
  });
  return copie;
}
let haloGeo, haloMat;
function haloDore(r) {
  if (!haloMat) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    d.addColorStop(0, 'rgba(255,220,90,1)'); d.addColorStop(0.45, 'rgba(255,190,40,0.55)'); d.addColorStop(1, 'rgba(255,170,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
    haloGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    haloMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  }
  const m = new THREE.Mesh(haloGeo, haloMat); m.scale.setScalar(r * 3.4); m.position.y = 0.0015; m.renderOrder = 1; return m;
}
function modeleGobelin(type, r, dore) {
  const modele = gobEspeces[type] || gobelin, propre = modele !== gobelin || type === 'cafard'; // propre : couleurs d'origine du modèle de l'espèce
  const g = new THREE.Group(), corps = clonerAvecOs(modele.racine), s = r * GOB_ECHELLE;
  corps.scale.setScalar(s); corps.position.z = (modele.avant ?? GOB_AVANT) * s;
  corps.traverse(o => { if (o.isSkinnedMesh) { o.material = matGobelin(o.material, type, dore, propre); o.castShadow = true; } });
  g.add(corps);
  if (dore && !globalThis.__GOBELIN_DORE_TEINTE) g.add(haloDore(r)); // 24/12 : léger éclat doré au sol (un disque additif partagé)
  const mixer = new THREE.AnimationMixer(corps), actions = {};
  for (const [nom, clip] of Object.entries(modele.clips)) {
    const a = actions[nom] = mixer.clipAction(clip);
    if (['atterrissage', 'coup', 'mort', 'pose-piege'].includes(nom)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
  }
  const gob = { mixer, actions, corps, s, en: null, ponctuel: null, sac: corps.getObjectByName('Sac') }; // sac : l'os du piège (ou du sac d'or) dans le dos
  mixer.addEventListener('finished', e => { if (e.action === gob.ponctuel && gob.en !== 'mort') { gob.ponctuel = null; e.action.fadeOut(0.15); actions[gob.boucle]?.reset().fadeIn(0.15).play(); } });
  return { g, pattes: [], lots: [], gob };
}
// Animation en boucle (marche, course, repos, chute) ou ponctuelle (atterrissage, coup, mort, pose-piege), avec un fondu court
function jouerGobelin(gob, nom, vitesse = 1) {
  const a = gob.actions[nom]; if (!a) return;
  const ponctuel = a.loop === THREE.LoopOnce;
  if (ponctuel) {
    if (gob.en === 'mort') return;
    if (gob.ponctuel && gob.ponctuel !== a) gob.ponctuel.fadeOut(0.1);
    if (gob.boucle) gob.actions[gob.boucle].fadeOut(0.1);
    gob.ponctuel = a; a.reset().setEffectiveTimeScale(vitesse).fadeIn(0.08).play();
    if (nom === 'mort') gob.en = 'mort';
    return;
  }
  if (gob.boucle === nom) { a.setEffectiveTimeScale(vitesse); return; }
  if (!gob.ponctuel) { if (gob.boucle) gob.actions[gob.boucle].fadeOut(0.2); a.reset().fadeIn(0.2).play(); }
  a.setEffectiveTimeScale(vitesse); gob.boucle = nom;
}
function libererGobelin(gob) {
  gob.mixer.stopAllAction(); gob.mixer.uncacheRoot(gob.corps);
  gob.corps.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); });
}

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
function modele(type, r, dore) {
  if (type === 'mannequin') return mannequin(r);
  if (gobelin && !globalThis.__SANS_GOBELINS) return modeleGobelin(type, r, dore);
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
  const { g, pattes, lots, gob } = modele(type, r, dore);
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
    ponteT: 0, pontes: 0, toileT: PIEGE.premier[0] + Math.random() * PIEGE.premier[1], vieBase,
    g, pattes, lots, gob,
  };
  if (gob) jouerGobelin(gob, c.chute > 0 ? 'chute' : 'marche');
  g.position.set(c.x, c.chute, c.z);
  g.traverse(o => { o.renderOrder = 7; }); // dessiné APRÈS les toiles (3/12 : les fils passaient par-dessus le corps des cafards)
  if (ESSAIM && !gob && type !== 'mannequin') { // pas les gobelins : un squelette animé ne se regroupe pas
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
// 24/12 (Louis : « une petite animation qui montre quand est-ce que les gobelins posent un piège », « que les pièges restent plus longtemps »,
// « que les gobelins posent moins souvent des pièges ») : délais mesurés par l'Équilibreur ; rayon, freinage et perte de rotation inchangés.
// Le piégeur joue « pose-piege » (il continue d'avancer : son déplacement réel ne change pas), le piège quitte son dos (os « Sac ») et touche
// le sol au milieu du geste, s'ouvre en 0,3 s (il n'agit qu'ouvert), clignote sa dernière seconde, et ses mâchoires claquent au contact d'une toupie.
// Anciennes valeurs et ancien dessin (toile grise, posée tout de suite) : globalThis.__PIEGE_ANCIEN = true
const PIEGE_ANCIEN = !!globalThis.__PIEGE_ANCIEN;
const PIEGE = PIEGE_ANCIEN ? { premier: [1, 2], ensuite: [3.5, 2], vie: 8, lacher: 0, ouverture: 0 }
  : { premier: [3, 3], ensuite: [9, 3], vie: 14, lacher: 0.5, ouverture: 0.3 };
let piegeModele = null; // { geo, mat } de assets/modeles/piege-sol.glb (rayon 1), partagés par tous les pièges
const disqueGeo = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), disqueMat = new THREE.MeshBasicMaterial({ color: 0x140c06, transparent: true, opacity: 0.5, depthWrite: false });
const anneauGeo = new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2);
function poserPiege(c) {
  if (c.gob) jouerGobelin(c.gob, 'pose-piege', PIEGE_ANCIEN ? 1.5 : 1);
  if (PIEGE.lacher) c.lacher = PIEGE.lacher; else tisser(c);
}
function tisser(c) {
  const w = { x: c.x, z: c.z, r: 0.05, vie: PIEGE.vie, attente: PIEGE.ouverture };
  if (!PIEGE_ANCIEN && piegeModele) {
    const g = new THREE.Group(), p = new THREE.Mesh(piegeModele.geo, piegeModele.mat), d = new THREE.Mesh(disqueGeo, disqueMat);
    d.scale.setScalar(1.05); d.position.y = 0.004; d.renderOrder = 4; p.renderOrder = 6; p.castShadow = false;
    const poussiere = new THREE.Mesh(anneauGeo, new THREE.MeshBasicMaterial({ color: 0xd9c7a0, transparent: true, opacity: 0.8, depthWrite: false }));
    poussiere.position.y = 0.01; poussiere.renderOrder = 5;
    g.add(d, p, poussiere); g.position.set(c.x, 0.0015, c.z); g.rotation.y = Math.random() * Math.PI * 2; g.scale.setScalar(0.001);
    scene.add(g); Object.assign(w, { m: g, piege: p, poussiere });
  } else { w.m = creerToileMesh(null); w.m.position.set(c.x, 0.002, c.z); } // toile d'araignée (cafard) : grise
  if (c.gob?.sac && !PIEGE_ANCIEN) c.sacT = 2.5; // le piège a quitté son dos ; il en reprend un 2,5 s plus tard
  toiles.push(w);
}
function animerPiege(w, dt, menaces) {
  w.age = (w.age || 0) + dt;
  const k = Math.min(1, w.age / PIEGE.ouverture);
  w.m.scale.setScalar(w.r * Math.max(0.01, backOutPiege(k)));
  if (w.poussiere) { // petit nuage de poussière à l'ouverture
    const q = Math.min(1, w.age / 0.5); w.poussiere.scale.setScalar(1 + q * 0.9); w.poussiere.material.opacity = 0.8 * (1 - q);
    if (q >= 1) { w.poussiere.material.dispose(); w.poussiere.removeFromParent(); w.poussiere = null; }
  }
  if (w.attente <= 0) for (const m of menaces) if (Math.hypot(m.x - w.x, m.z - w.z) < w.r + 0.02) { if (!(w.mord > 0)) w.mord = 0.3; break; }
  if (w.mord > 0) { w.mord = Math.max(0, w.mord - dt); const s = Math.sin((1 - w.mord / 0.3) * Math.PI); w.piege.scale.set(1 + 0.12 * s, 1 - 0.55 * s, 1 + 0.12 * s); } // les mâchoires claquent (sans effet de plus)
  w.m.visible = w.vie > 1 || Math.floor(w.vie * 8) % 2 === 0; // dernière seconde : il clignote
}
const backOutPiege = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
function retirerToile(w) { if (w.piege) { w.poussiere?.material.dispose(); w.m.removeFromParent(); } else { w.m.material.dispose(); w.m.removeFromParent(); } }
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
  for (let i = toiles.length - 1; i >= 0; i--) if (toiles[i].camp) { toiles[i].m.material.dispose(); toiles[i].m.removeFromParent(); toiles.splice(i, 1); }
}
function retirerCafard(c) {
  c.g.removeFromParent();
  if (c.gob) libererGobelin(c.gob);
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
// 30/12 : un gobelin et un piège hors du jeu, pour préparer leurs matières pendant l'accueil (main.js, chaufferPendantAccueil)
export function figurantsCafards() {
  const g = new THREE.Group(), { g: corps, gob } = modele('cafard', 0.022, false);
  if (gob) jouerGobelin(gob, 'marche');
  g.add(corps);
  if (piegeModele) g.add(new THREE.Mesh(piegeModele.geo, piegeModele.mat));
  g.scale.setScalar(0.5); return g;
}
export function preparerRenduCafards() {
  if (ESSAIM) {
    essaim ||= new Essaim(scene, geometrieMiroir, 7);
    essaim.debut();
    for (const c of cafards) if (c.essaim) { c.g.updateMatrixWorld(); for (const o of c.essaim) essaim.ajouter(o); }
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
    if (c.gob) { // gobelin : son animation (la mort dure 0,4 s comme l'écrasement du cafard : animation de 0,75 s accélérée)
      if (c.mort && c.gob.en !== 'mort') jouerGobelin(c.gob, 'mort', 0.75 / 0.4);
      else if (!c.mort && c.chute <= 0 && c.gob.boucle === 'chute') jouerGobelin(c.gob, 'atterrissage', 1.5), jouerGobelin(c.gob, c.t.fuite ? 'course' : 'marche');
      else if (!c.mort && c.flash > (c.gob.flash ?? 0) + 0.5) jouerGobelin(c.gob, 'coup', 1.3);
      if (!c.mort && c.chute <= 0) jouerGobelin(c.gob, c.t.fuite ? 'course' : 'marche', c.t.fuite ? c.vitesse / 0.12 : Math.min(2.5, Math.max(0.6, c.vitesse / 0.05)));
      c.gob.flash = c.flash;
      c.gob.mixer.update(dt);
      if (c.gob.sac && c.sacT > 0) { c.sacT -= dt; c.gob.sac.scale.setScalar(c.sacT > 0.5 ? 0.001 : Math.max(0.001, 1 - c.sacT / 0.5)); } // après le mixer (qui ne touche pas cet os)
    }
    if (c.mort) { // aplati puis disparaît
      c.mort += dt;
      if (!c.gob) c.g.scale.y = Math.max(0.05, 1 - c.mort * 8);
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
    if (c.t.toile && (c.toileT -= dt) <= 0) { c.toileT = PIEGE.ensuite[0] + Math.random() * PIEGE.ensuite[1]; poserPiege(c); }
    if (c.lacher > 0 && (c.lacher -= dt) <= 0) { c.lacher = 0; tisser(c); } // le piège touche le sol au milieu du geste
    let vx = Math.sin(c.dir) * c.vitesse + c.kx, vz = Math.cos(c.dir) * c.vitesse + c.kz;
    // Toile lancée par une toupie : le cafard s'y englue (il avance 4× moins vite ; 29/12 : selon la force de la toile, comme une toupie, config.js)
    for (const w of toiles) if (w.camp && w.vie > 0 && Math.hypot(c.x - w.x, c.z - w.z) < w.r) { const k = TOILE_UNIQUE && w.force > 0 ? 1 / (1 + TOILE_FREIN * w.force) : 0.25; vx *= k; vz *= k; break; }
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
    if (c.gob) c.gob.corps.scale.setScalar(c.gob.s * (1 + c.flash * 0.12)); // touché : il gonfle un instant, comme le cafard
    else c.g.children[0].scale.x = c.r * 0.75 * (1 + c.flash * 0.25);
  }
  for (let i = toiles.length - 1; i >= 0; i--) {
    const w = toiles[i];
    w.vie -= dt; if (w.attente > 0) w.attente -= dt;
    if (w.piege) animerPiege(w, dt, menaces);
    else if (animerToile(w, dt)) w.vie = 0; // déploiement, frémissement, capture
    else if (!w.prise) w.m.material.opacity = Math.min(w.max || 0.6, w.vie * 0.3);
    if (w.vie <= 0) { retirerToile(w); toiles.splice(i, 1); }
  }
}
