// Effets : textes flottants (HTML au-dessus de la 3D) et taches d'insectes écrasés.
import * as THREE from 'three';
import { camera, renderer, scene } from './scene.js';
import { EFFETS_GROUPES, Lot } from './effetsGroupes.js'; // 30/12 : traînées et étincelles en un seul envoi par forme

const calque = document.getElementById('popups');
const v = new THREE.Vector3();
// Taille du canvas mise en cache (relue seulement au redimensionnement) : la relire pour chaque barre de vie, entre deux
// écritures de style, forçait le navigateur à recalculer la mise en page des dizaines de fois par image (saccades)
let rectCache = null;
const rectToile = () => (rectCache ||= renderer.domElement.getBoundingClientRect());
addEventListener('resize', () => { rectCache = null; });
addEventListener('orientationchange', () => { rectCache = null; });
const textes = [];

export function popup(texte, x, z, classe = '') {
  const el = document.createElement('div');
  el.className = 'pop ' + classe;
  el.textContent = texte;
  calque.appendChild(el);
  textes.push({ el, x: x + (Math.random() - 0.5) * 0.04, z: z + (Math.random() - 0.5) * 0.03, t: 0 });
}

// Pièce qui s'envole du cafard écrasé jusqu'au compteur d'argent (en haut à droite), qui « pulse » à l'arrivée
export function pieceVolante(x, z, n = 1) {
  const cible = document.getElementById('argent');
  if (!cible || document.hidden) return;
  const rect = rectToile(), r = cible.getBoundingClientRect();
  v.set(x, 0.05, z).project(camera);
  const derriere = v.z > 1; // 25/12, caméra de suivi : gobelin écrasé derrière la caméra, la pièce part du bas de l'écran
  const x0 = (derriere ? 0.5 : v.x * 0.5 + 0.5) * rect.width, y0 = (derriere ? 1 : -v.y * 0.5 + 0.5) * rect.height;
  for (let i = 0; i < Math.min(4, n); i++) {
    const el = document.createElement('div');
    el.className = 'piece-volante'; el.textContent = '🪙';
    calque.appendChild(el);
    const dx = (Math.random() - 0.5) * 40, haut = -30 - Math.random() * 30;
    const a = el.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${x0 + dx}px, ${y0 + haut}px) scale(1.1)`, opacity: 1, offset: 0.25 },
      { transform: `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) scale(.7)`, opacity: 1 },
    ], { duration: 650 + i * 90, easing: 'cubic-bezier(.5,0,.8,.4)' });
    a.onfinish = () => { el.remove(); cible.classList.remove('pulse'); void cible.offsetWidth; cible.classList.add('pulse'); };
  }
}

const tacheGeo = new THREE.CircleGeometry(1, 16);
const taches = [], reserveTaches = [];
const FX_AVANT = !!globalThis.__PERF_SOLO_AVANT;
function maillageTache() {
  const m = new THREE.Mesh(tacheGeo, new THREE.MeshStandardMaterial({ color: 0x3a2a12, roughness: 0.3, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
function retirerTache(m) {
  m.removeFromParent();
  if (!FX_AVANT && reserveTaches.length < 8) reserveTaches.push(m);
  else m.material.dispose();
}
export function tache(x, z, r, couleur = 0x3a2a12) {
  const m = reserveTaches.pop() || maillageTache();
  m.material.color.setHex(couleur); m.material.opacity = 0.85;
  m.position.set(x, 0.0008, z); m.renderOrder = 2 + Math.min(taches.length, 150) * 0.001; // pas d'empilement en y (z-fighting) : ordre de dessin
  m.scale.set(r * (1 + Math.random() * 0.4), r * (1 + Math.random() * 0.4), 1);
  scene.add(m);
  taches.push({ m, t: 0 });
}

export function viderTaches() {
  for (const s of taches) retirerTache(s.m);
  taches.length = 0;
}

export function majFx(dt) {
  const rect = rectToile();
  for (let i = textes.length - 1; i >= 0; i--) {
    const p = textes[i];
    p.t += dt;
    v.set(p.x, 0.06 + p.t * 0.08, p.z).project(camera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * rect.width}px, ${(-v.y * 0.5 + 0.5) * rect.height}px) translate(-50%, -50%)`;
    p.el.style.opacity = v.z > 1 ? '0' : String(Math.max(0, 1 - Math.max(0, p.t - 0.5) / 0.5)); // derrière la caméra : caché
    if (p.t > 1) { p.el.remove(); textes.splice(i, 1); }
  }
  for (let i = taches.length - 1; i >= 0; i--) {
    const s = taches[i];
    s.t += dt;
    if (s.t > 8) { s.m.material.opacity = Math.max(0, 0.85 - (s.t - 8) / 2); }
    if (s.t > 10) { retirerTache(s.m); taches.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- Barres de vie (cafards) et de rotation (toupies)
const calqueBarres = document.getElementById('barres');
const BARRES_AVANT = !!globalThis.__PERF_SOLO_AVANT;
const reserve = [];
const positionsBarres = new WeakMap();
let utilisees = 0, barresAffichees = 0;
function barre() {
  let b = reserve[utilisees];
  if (!b) {
    b = document.createElement('div');
    b.className = 'barre-vie';
    b.innerHTML = '<i></i><span></span>';
    calqueBarres.appendChild(b);
    reserve.push(b);
  }
  utilisees++;
  if (BARRES_AVANT || b.style.display === 'none') b.style.display = '';
  return b;
}
function placer(b, x, y, z, frac, classe, texte = '') {
  const rect = rectToile();
  v.set(x, y, z).project(camera); if (v.z > 1) v.set(9, 9, 0); // derrière la caméra : hors de l'écran
  // On n'écrit dans la page que ce qui a changé (moins de recalculs de style)
  const cl = 'barre-vie ' + classe, l = Math.max(0, Math.min(100, frac * 100)).toFixed(0) + '%';
  if (b.className !== cl) b.className = cl;
  const position = `translate(${((v.x * 0.5 + 0.5) * rect.width).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * rect.height).toFixed(1)}px) translate(-50%, -100%)`;
  if (BARRES_AVANT || positionsBarres.get(b) !== position) {
    b.style.transform = position;
    if (!BARRES_AVANT) positionsBarres.set(b, position);
  }
  if (b.firstChild.style.width !== l) b.firstChild.style.width = l;
  if (b.lastChild.textContent !== texte) b.lastChild.textContent = texte;
}
// cafards : barre seulement s'ils sont blessés ; toupies : barre de rotation (la toupie s'arrête quand elle tombe sous son seuil)
// Sans argument (retour au menu) : toutes les barres sont cachées
export function majBarres(cafards = [], toupies = []) {
  utilisees = 0;
  for (const c of cafards) {
    if (c.mort || c.chute > 0 || c.vie >= c.vieMax || c.t?.fixe) continue;
    placer(barre(), c.x, c.r * 1.6 + 0.01, c.z, c.vie / c.vieMax, 'cafard');
  }
  for (const t of toupies) {
    if (!t.lancee || t.tombe) continue;
    // Barre : 100 % = rotation de départ, 0 % = seuil de chute. Texte = le MÊME % que la barre et que les PV infligés (restePct, match.js).
    // 7/12 (Louis : « il restait 30 %, j'ai enlevé 43 PV ») : le texte montrait les points AU-DESSUS du seuil, sans diviser par
    // (1 − seuil) : avec un seuil de 30 %, « 30 % » affichés = 43 % de vie réelle = 43 PV. Maintenant texte = barre = PV.
    const frac = (t.rotation / t.rotationMax - t.s.seuilChute) / (1 - t.s.seuilChute);
    placer(barre(), t.x, 0.075, t.z, frac, (t.camp === 'joueur' ? 'toupie moi' : 'toupie adv') + (t.montrePct ? ' zoom' : frac < 0.25 ? ' alerte' : ''), !t.fige && frac < 0.5 ? `${Math.round(100 * Math.max(0, Math.min(1, frac)))} %` : ''); // le % seulement quand ça devient serré
  }
  const avant = BARRES_AVANT ? reserve.length : barresAffichees;
  for (let i = utilisees; i < avant; i++) reserve[i].style.display = 'none';
  barresAffichees = utilisees;
}

// ---------------------------------------------------------------- Étincelles (chocs entre toupies, cafards écrasés)
const etincelleGeo = new THREE.SphereGeometry(1, 6, 4);
const etincelles = [], reserveEtincelles = [];
const lotEtincelles = EFFETS_GROUPES && new Lot(etincelleGeo, { blending: THREE.AdditiveBlending });
export function preparerImpact() {
  // Le premier écrasement récupère ce maillage et le programme déjà associé à son matériau.
  const spot = reserveTaches.at(-1) || maillageTache();
  if (!reserveTaches.length) reserveTaches.push(spot);
  const groupe = new THREE.Group();
  spot.position.set(0, 0, 0); spot.scale.setScalar(0.02);
  groupe.position.y = -0.25;
  groupe.add(spot);
  return groupe;
}
export function etincelles_(x, z, n = 10, couleur = 0xffd27a, force = 1) {
  for (let i = 0; i < n; i++) {
    // réserve : les étincelles éteintes sont réutilisées (créer/détruire des matériaux à chaque choc coûte cher)
    const m = reserveEtincelles.pop() || new THREE.Mesh(etincelleGeo, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.material.color.setHex(couleur); m.material.opacity = 1; m.visible = true;
    m.scale.setScalar(0.0025 + Math.random() * 0.002);
    m.position.set(x, 0.02, z);
    scene.add(m); if (lotEtincelles) lotEtincelles.suivre(m);
    const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random() * 0.6) * force;
    etincelles.push({ m, vx: Math.cos(a) * v, vy: 0.2 + Math.random() * 0.5 * force, vz: Math.sin(a) * v, t: 0, vie: 0.25 + Math.random() * 0.25 });
  }
}
export { etincelles_ as etincelles };

// ---------------------------------------------------------------- Étincelles des chocs entre toupies (26/12, Louis : « petites étincelles »)
// Traits lumineux courts, étirés dans le sens de leur vitesse : au point de contact, chaque toupie frotte l'autre et projette
// ses étincelles le long de SA surface (tangente au contact, une moitié de chaque côté), puis elles retombent et s'éteignent.
// Un seul dessin pour tous les traits (InstancedMesh, réserve fixe) + un très bref éclair. Hasard à part (jamais Math.random,
// que la physique utilise pour les critiques et le blocage) : l'effet ne change rien au duel. Ancien rendu : __ETINCELLES_AVANT.
const MAX_TRAITS = 96, MAX_ECLAIRS = 6;
let graineEtinc = 0x9e3779b9;
const hasardEtinc = () => { graineEtinc = (graineEtinc + 0x6d2b79f5) >>> 0; let t = graineEtinc; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const moinsAnimeFx = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
// Couleur du bout de la traînée (la tête est presque blanche) ; en refroidissant, elle vire au rouge sombre
const COUL_TRAIT = { normal: new THREE.Color(0xff9442), crit: new THREE.Color(0xffd868), bouclier: new THREE.Color(0x44c8ff) };
const COUL_FROIDE = new THREE.Color(0xb3260a);
let derniereMaj = 0;
let traitsM = null, eclairsM = null;
const traits = [], eclairs = [];
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const AXE_X = new THREE.Vector3(1, 0, 0);
function preparerTraits() {
  if (traitsM) return;
  // Mélange normal (pas additif : orange sur bois clair disparaissait) ; tête blanche, queue de la couleur du choc (couleurs de sommets
  // × couleur de l'instance : la tête vaut 3, ce qui sature en blanc)
  const geo = new THREE.BoxGeometry(1, 1, 1), pos = geo.attributes.position, cs = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const h = pos.getX(i) > 0 ? 3 : 1; cs[i * 3] = cs[i * 3 + 1] = cs[i * 3 + 2] = h; }
  geo.setAttribute('color', new THREE.BufferAttribute(cs, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false, toneMapped: false });
  traitsM = new THREE.InstancedMesh(geo, mat, MAX_TRAITS);
  traitsM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); traitsM.frustumCulled = false; traitsM.count = 0; traitsM.renderOrder = 5;
  traitsM.setColorAt(0, _c.set(0)); traitsM.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,0.55)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  eclairsM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }), MAX_ECLAIRS);
  eclairsM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); eclairsM.frustumCulled = false; eclairsM.count = 0; eclairsM.renderOrder = 5;
  eclairsM.setColorAt(0, _c.set(0)); eclairsM.instanceColor.setUsage(THREE.DynamicDrawUsage);
  scene.add(traitsM, eclairsM);
}
// Un choc entre deux toupies : (x, z) point de contact, (nx, nz) direction a → b, pct = % de rotation perdue, sorte = normal | crit | bouclier
export function etincellesChoc(x, z, nx, nz, pct = 0, sorte = 'normal') {
  preparerTraits();
  const suivi = (globalThis.__tc2Etincelles ??= { chocs: 0, traits: 0, actifs: 0 }); suivi.chocs++; suivi.sorte = sorte; // (pour les tests)
  const d = Math.hypot(nx, nz) || 1; nx /= d; nz /= d;
  const doux = !!moinsAnimeFx?.matches, leger = reglageFx.trainees < 1;
  let n = pct < 1 ? 3 + Math.floor(hasardEtinc() * 3) : Math.min(18, 5 + Math.round(pct * 0.7)); // effleurement : 3 à 5 ; gros coup : plus, plafonné
  if (sorte === 'crit') n += 4; else if (sorte === 'bouclier') n = 6;
  if (leger || doux) n = Math.max(2, Math.round(n / 2));
  const force = Math.min(1.6, 0.7 + pct / 20) * (doux ? 0.6 : 1), coul = COUL_TRAIT[sorte] || COUL_TRAIT.normal;
  const tx = nz, tz = -nx; // tangente au contact (sens de rotation de la surface)
  for (let i = 0; i < n; i++) {
    if (traits.length >= MAX_TRAITS) traits.shift(); // réserve pleine : la plus vieille s'éteint
    const cote = i % 2 ? 1 : -1, ecart = (hasardEtinc() - 0.5) * 1.4, v = (0.7 + hasardEtinc() * 0.8) * force;
    const dx = cote * tx + ecart * nx * cote, dz = cote * tz + ecart * nz * cote, l = Math.hypot(dx, dz) || 1;
    suivi.traits++;
    traits.push({ x, y: 0.03, z, vx: (dx / l) * v, vy: (0.25 + hasardEtinc() * 0.5) * force, vz: (dz / l) * v, t: 0, vie: 0.36 + hasardEtinc() * 0.4, c: coul }); // départ au bord des toupies
  }
  if (!doux) { if (eclairs.length >= MAX_ECLAIRS) eclairs.shift(); eclairs.push({ x, z, t: 0, vie: 0.09, taille: 0.035 + Math.min(pct, 20) * 0.0012 + (sorte === 'crit' ? 0.012 : 0), c: coul }); }
}
function majTraits(dtJeu) {
  if (!traitsM) return;
  // Temps réel (plafonné) : elles volent aussi pendant l'arrêt sur image et le ralenti des gros chocs, sans y toucher
  const mtn = performance.now(), dt = Math.max(dtJeu, Math.min(0.05, derniereMaj ? (mtn - derniereMaj) / 1000 : 0)); derniereMaj = mtn;
  // Épaisseur minimale à l'écran (~2,5 px) : visibles caméra éloignée et sur téléphone
  const px = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov || 45) / 2) / Math.max(200, (globalThis.__ALLEGE_AVANT ? renderer.domElement.clientHeight : renderer.domElement.height / renderer.getPixelRatio()) || 650);
  for (let i = traits.length - 1; i >= 0; i--) {
    const e = traits[i]; e.t += dt;
    if (e.t >= e.vie) { traits.splice(i, 1); continue; }
    e.vy -= 2.2 * dt; e.vx *= 1 - 3 * dt; e.vz *= 1 - 3 * dt; // elles retombent et freinent dans l'air
    e.x += e.vx * dt; e.z += e.vz * dt; e.y = Math.max(0.003, e.y + e.vy * dt);
  }
  for (let i = 0; i < traits.length; i++) {
    const e = traits[i], k = 1 - e.t / e.vie, vit = Math.hypot(e.vx, e.vy, e.vz) || 1e-6;
    _v.set(e.vx / vit, e.vy / vit, e.vz / vit); _q.setFromUnitVectors(AXE_X, _v);
    const dist = camera.position.distanceTo(_p.set(e.x, e.y, e.z)), ep = Math.max(0.0034, 2.6 * px * dist) * (0.55 + 0.45 * k);
    const long = Math.max(Math.min(0.065, Math.max(0.022, vit * 0.06)), 9 * px * dist) * (0.45 + 0.55 * k);
    _p.set(e.x - _v.x * long / 2, e.y - _v.y * long / 2, e.z - _v.z * long / 2); _s.set(long, ep, ep);
    traitsM.setMatrixAt(i, _m4.compose(_p, _q, _s));
    traitsM.setColorAt(i, _c.copy(e.c).lerp(COUL_FROIDE, Math.max(0, 0.75 - k))); // elle refroidit (rouge) et rétrécit en fin de vie
  }
  if (globalThis.__tc2Etincelles) globalThis.__tc2Etincelles.actifs = traits.length;
  traitsM.count = traits.length; traitsM.instanceMatrix.needsUpdate = true; traitsM.instanceColor.needsUpdate = true;
  for (let i = eclairs.length - 1; i >= 0; i--) { eclairs[i].t += dt; if (eclairs[i].t >= eclairs[i].vie) eclairs.splice(i, 1); }
  for (let i = 0; i < eclairs.length; i++) {
    const e = eclairs[i], k = 1 - e.t / e.vie;
    _p.set(e.x, 0.03, e.z); _s.setScalar(e.taille * (0.7 + 0.3 * k));
    eclairsM.setMatrixAt(i, _m4.compose(_p, camera.quaternion, _s));
    eclairsM.setColorAt(i, _c.copy(e.c).lerp(COUL_BLANC, 0.5).multiplyScalar(k));
  }
  eclairsM.count = eclairs.length; eclairsM.instanceMatrix.needsUpdate = true; eclairsM.instanceColor.needsUpdate = true;
}
const COUL_BLANC = new THREE.Color(0xffffff);
// Créés dès le chargement : Three.js tire au hasard (Math.random) l'identifiant de chaque objet neuf ; au premier choc, ces tirages
// décaleraient le hasard du duel (critiques, blocage).
if (typeof document !== 'undefined') preparerTraits();
export function majEtincelles(dt) {
  majTraits(dt);
  for (let i = etincelles.length - 1; i >= 0; i--) {
    const e = etincelles[i];
    e.t += dt; e.vy -= 2.5 * dt;
    e.m.position.x += e.vx * dt; e.m.position.y = Math.max(0.002, e.m.position.y + e.vy * dt); e.m.position.z += e.vz * dt;
    e.m.material.opacity = 1 - e.t / e.vie;
    if (e.t > e.vie) { e.m.visible = false; e.m.removeFromParent(); reserveEtincelles.push(e.m); etincelles.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- Arrêt sur image et ralenti
// geler(ms) : le jeu se fige un instant (sensation d'impact). ralentir(facteur, s) : ralenti (coup final).
export const temps = { gel: 0, ralenti: 1, ralentiT: 0 };
export function geler(ms) { temps.gel = Math.max(temps.gel, ms / 1000); }
export function ralentir(facteur, duree) { temps.ralenti = facteur; temps.ralentiT = duree; }
// Renvoie le facteur à appliquer au temps de jeu pour cette image (dtReel en secondes)
export function facteurTemps(dtReel) {
  if (temps.gel > 0) { temps.gel -= dtReel; return 0; }
  if (temps.ralentiT > 0) { temps.ralentiT -= dtReel; return temps.ralenti; }
  return 1;
}

// ---------------------------------------------------------------- Traînées des skins mythiques (pool, très léger)
const geoTrainee = { etoile: new THREE.OctahedronGeometry(1, 0), braise: new THREE.SphereGeometry(1, 5, 3), point: new THREE.SphereGeometry(1, 5, 3), carre: new THREE.BoxGeometry(1, 1, 1) };
const trainees = [], reserveTrainees = [];
const lotsTrainee = EFFETS_GROUPES && Object.fromEntries(Object.entries(geoTrainee).map(([f, g]) => [f, new Lot(g, { blending: THREE.AdditiveBlending })]));
export const reglageFx = { trainees: 1 }; // 0 = coupées, 0,5 = allégées (qualité basse)
export function trainee(x, z, effet, taille = 1) {
  if (!effet || !reglageFx.trainees || (reglageFx.trainees < 1 && Math.random() > reglageFx.trainees)) return;
  const forme = effet.forme;
  let m = reserveTrainees.find(r => r.userData.forme === forme);
  if (m) reserveTrainees.splice(reserveTrainees.indexOf(m), 1);
  else { m = new THREE.Mesh(geoTrainee[forme], new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.userData.forme = forme; }
  m.material.color.setHex(effet.couleurs[Math.floor(Math.random() * effet.couleurs.length)]);
  m.material.opacity = 0.9; m.visible = true;
  const s = (forme === 'carre' ? 0.008 : 0.0065) * taille * (0.7 + Math.random() * 0.6);
  m.scale.setScalar(s); m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
  m.position.set(x + (Math.random() - 0.5) * 0.02, 0.006 + Math.random() * 0.01, z + (Math.random() - 0.5) * 0.02);
  scene.add(m); if (lotsTrainee) lotsTrainee[forme].suivre(m);
  trainees.push({ m, t: 0, vie: 0.45 + Math.random() * 0.3, monte: effet.monte, s, forme });
}
// Gerbe d'impact aux couleurs de la famille (en plus des étincelles normales)
export function gerbe(x, z, effet, n = 8) {
  if (!effet) return;
  for (let i = 0; i < n; i++) etincelles_(x, z, 1, effet.couleurs[i % effet.couleurs.length], 1.1);
}
export function majTrainees(dt) {
  for (let i = trainees.length - 1; i >= 0; i--) {
    const e = trainees[i];
    e.t += dt;
    const k = e.t / e.vie;
    e.m.position.y += e.monte * dt;
    e.m.material.opacity = 0.9 * (1 - k);
    e.m.scale.setScalar(e.s * (e.forme === 'braise' ? 1 - k * 0.6 : 1 + k * 0.3));
    if (e.forme === 'carre' && Math.random() < 0.15) e.m.visible = !e.m.visible; // le glitch clignote
    if (e.t > e.vie) { e.m.visible = false; e.m.removeFromParent(); reserveTrainees.push(e.m); trainees.splice(i, 1); }
  }
}
