// Le lanceur : il suit la souris le long du bord bas du bureau. On clique : il se fige.
// Tant qu'on reste appuyé, on oriente la direction (et la jauge de puissance oscille). On relâche : la toupie part.
import * as THREE from 'three';
import { scene, camera, renderer } from './scene.js';
import { RAIL_XMAX, railZ } from './config.js';
import { creerLanceur, libererLanceur, animerLanceur } from './lanceurMesh.js';

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hit = new THREE.Vector3();
const jauge = document.getElementById('jauge'), jaugeRemplie = jauge.querySelector('.remplie'), zoneEl = jauge.querySelector('.zone');

export const lanceur = {
  actif: false,
  etat: 'libre', // libre | place (au doigt : on fait glisser le lanceur, sans tirer) | charge
  x: 0,
  dir: new THREE.Vector2(0, -1),
  t: 0,
  onLancer: null,
  zoneParfait: 0.1, // largeur de la zone PARFAIT (stat Précision)
  zoneCentre: 0.5, // position de la zone PARFAIT sur la jauge : tirée au hasard à chaque lancer (30/11)
};

// ---------------------------------------------------------------- Modèle 3D (src/lanceurMesh.js : engrenage et ressort du joueur)
const corps = new THREE.Group();
scene.add(corps);
let modele = null;
export function modeleLanceur(equipe) {
  if (modele) libererLanceur(modele);
  modele = creerLanceur(equipe);
  modele.racine.scale.setScalar(1.15);
  corps.add(modele.racine);
}
modeleLanceur({});

// Ligne de visée (pointillés au sol)
const pts = [];
for (let i = 0; i < 24; i++) pts.push(new THREE.Vector3(0, 0.002, -i * 0.025), new THREE.Vector3(0, 0.002, -i * 0.025 - 0.012));
const visee = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.8 }));
scene.add(visee);

// ---------------------------------------------------------------- Entrées
function versBureau(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(plan, hit) ? hit : null;
}
// Au doigt : bande de placement du lanceur, du rail jusqu'en bas de l'écran (en mètres de bureau au-dessus du rail)
const ZONE_PLACEMENT = 0.1;
const borneX = x => Math.max(-RAIL_XMAX, Math.min(RAIL_XMAX, x));
// Point de départ de la toupie : un peu à l'intérieur du rail, vers le centre
const depart = x => { const z = railZ(x), d = Math.hypot(x, z), k = (d - 0.04) / d; return { x: x * k, z: z * k }; };

function viser(h) {
  let dx = h.x - lanceur.x, dz = h.z - railZ(lanceur.x);
  if (Math.hypot(dx, dz) < 0.03) return; // trop près : on garde la visée
  if (dz > -0.02) { dx = -dx; dz = -dz; } // derrière le lanceur : lance-pierre (on tire vers soi)
  if (dz > -0.02) dz = -0.02;
  lanceur.dir.set(dx, dz).normalize();
}

const canvas = renderer.domElement;
let dejaBouge = 0; // souris : distance parcourue par le lanceur (tutoriel : « lanceur placé »)
// Position du lanceur à l'écran (doigt 👆 du tutoriel)
const _v = new THREE.Vector3();
window.__lanceurEcran = () => { if (!lanceur.actif) return null; corps.getWorldPosition(_v); _v.project(camera); const r = canvas.getBoundingClientRect();
  return { x: r.left + (_v.x + 1) / 2 * r.width, y: r.top + (1 - _v.y) / 2 * r.height }; };
canvas.addEventListener('pointermove', e => {
  const h = versBureau(e);
  if (!h) return;
  if (lanceur.etat === 'libre' && e.pointerType === 'mouse') { const x0 = lanceur.x; lanceur.x = borneX(h.x); if (lanceur.actif) { dejaBouge += Math.abs(lanceur.x - x0); if (dejaBouge > 0.12) { dejaBouge = -1e9; window.__tuto?.('place'); } } }
  else if (lanceur.etat === 'place') lanceur.x = borneX(h.x);
  else if (lanceur.etat === 'charge') viser(h);
});
canvas.addEventListener('pointerdown', e => {
  if (!lanceur.actif || e.button > 0) return;
  const h = versBureau(e);
  canvas.setPointerCapture?.(e.pointerId);
  // Au doigt, en 2 temps : 1) on pose le doigt sur la bande du bas (sur le rail ou en dessous) et on le fait glisser :
  // le lanceur suit, rien ne part ; 2) on touche le plateau plus haut : on vise vers le doigt, la jauge oscille, on lève = tir.
  if (e.pointerType !== 'mouse' && h && h.z > railZ(h.x) - ZONE_PLACEMENT) {
    lanceur.etat = 'place';
    lanceur.x = borneX(h.x);
    return;
  }
  lanceur.etat = 'charge';
  lanceur.t = 0;
  nouvelleZone();
  lanceur.dir.set(0, -1);
  if (h && e.pointerType !== 'mouse') viser(h);
});
function relacher() {
  if (lanceur.etat === 'place') { lanceur.etat = 'libre'; window.__tuto?.('place'); return; } // lanceur placé : on attend le tir
  if (lanceur.etat !== 'charge') return;
  lanceur.etat = 'libre';
  if (!lanceur.actif) return;
  const parfait = dansZone();
  const p = depart(lanceur.x);
  lanceur.onLancer?.({ x: p.x, z: p.z, dx: lanceur.dir.x, dz: lanceur.dir.y, puissance: puissanceJauge(), parfait });
}
canvas.addEventListener('pointerup', relacher);
canvas.addEventListener('pointercancel', () => { lanceur.etat = 'libre'; });

// Zone PARFAIT (Louis, 30/11) : placée au hasard sur la jauge à chaque lancer. Dedans : +25 % de Puissance et d'Élan.
// Dehors : plus on en est loin, moins le lancer est puissant (de 100 % au bord de la zone à 35 % au plus loin).
export const BONUS_PARFAIT = 1.25;
// 8/12 (Louis) : Précision NÉGATIVE = aucune zone PARFAIT tant que le joueur n'a pas racheté assez de Précision ;
// plus de largeur maximale à 90 % : une zone plus large que la jauge = tous les lancers sont parfaits.
const largeurZone = () => Math.max(0, Math.min(1, lanceur.zoneParfait));
export function nouvelleZone() { const z = largeurZone(); lanceur.zoneCentre = z / 2 + Math.random() * (1 - z); }
const dansZone = (g = valeurJauge()) => largeurZone() > 0 && Math.abs(g - lanceur.zoneCentre) <= largeurZone() / 2;
export function puissanceJauge(g = valeurJauge()) {
  if (dansZone(g)) return BONUS_PARFAIT;
  const d = Math.abs(g - lanceur.zoneCentre) - largeurZone() / 2; // distance au bord de la zone (0 à ~1)
  return Math.max(0.35, 1 - 1.3 * d);
}
export function valeurJauge() { return 0.5 - 0.5 * Math.cos((lanceur.t / 1.1) * Math.PI * 2); }

// Pour les tests automatiques et les bots : lancer sans souris
export function lancerDirect(x, dx, dz, puissance) {
  lanceur.x = borneX(x);
  lanceur.dir.set(dx, dz).normalize();
  const p = depart(lanceur.x);
  lanceur.onLancer?.({ x: p.x, z: p.z, dx: lanceur.dir.x, dz: lanceur.dir.y, puissance, parfait: false });
}

export function majLanceur(dt) {
  corps.visible = lanceur.actif;
  visee.visible = lanceur.actif;
  jauge.classList.toggle('visible', lanceur.actif && lanceur.etat === 'charge');
  document.body.classList.toggle('vise', lanceur.actif && lanceur.etat === 'charge'); // 5/12 : la bulle du tutoriel s'efface pendant la visée (elle cachait la jauge)
  if (!lanceur.actif) return;
  if (lanceur.etat === 'charge') lanceur.t += dt;
  corps.position.set(lanceur.x, 0, railZ(lanceur.x));
  corps.rotation.y = Math.atan2(-lanceur.dir.x, -lanceur.dir.y);
  visee.position.copy(corps.position);
  visee.rotation.y = corps.rotation.y;
  const g = lanceur.etat === 'charge' ? valeurJauge() : 0.35;
  visee.scale.z = 0.4 + g * 0.9;
  visee.material.opacity = lanceur.etat === 'charge' ? 0.95 : 0.4;
  if (modele) animerLanceur(modele, dt, lanceur.etat === 'charge' ? valeurJauge() : 0, lanceur.etat === 'charge');
  jaugeRemplie.style.width = (valeurJauge() * 100).toFixed(1) + '%';
  jauge.classList.toggle('parfait', dansZone());
  const zl = largeurZone();
  zoneEl.style.left = ((lanceur.zoneCentre - zl / 2) * 100).toFixed(1) + '%'; zoneEl.style.width = (zl * 100).toFixed(1) + '%';
}
